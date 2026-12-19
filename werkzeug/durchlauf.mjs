/**
 * DURCHLAUF - kommt eine durchgehende Folge bis ans Ende?
 *
 * Der Entwurfsbericht misst jede Luecke FUER SICH. Das beantwortet nicht,
 * ob ein Lauf vom Anfang bis zum Stadion traegt: Unterwegs liegen Baelle,
 * Gegner, der fahrende Kahn und die Klappe, und ein Stolperer verschiebt
 * alles Weitere.
 *
 * Darum haengen die Ausloeser hier an STELLEN, nicht an Zeiten - und
 * gelernt wird vorwaerts: Was bis Luecke k traegt, bleibt stehen; gesucht
 * wird nur an der Stelle, an der es gerade bricht. Jede Generation
 * beginnt also nicht von vorn, sondern dort, wo die vorige endete.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const ARG = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const LEVEL = ARG[0] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
const GENERATIONEN = Number(ARG[1] ?? 12);
const SICHTBAR = !process.argv.includes("--kopflos");
const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9360));
const START = Number(schalter("--start", 2));
const HALTEN = 0.22;

const pfad = `probe/${SZENE}-abschnitte.json`;
if (!existsSync(pfad)) {
  console.error(`Kein Entwurfsbericht: ${pfad} fehlt. Erst level-bericht.mjs fahren.`);
  process.exit(1);
}
const bericht = JSON.parse(readFileSync(pfad, "utf8"));

/**
 * Nur Luecken, die einen Sprung BRAUCHEN, bekommen eine Marke. Wo blosses
 * Laufen hinuebertraegt, waere ein Sprung nicht harmlos, sondern ein
 * Risiko: Er kann ueber den naechsten Tritt hinaustragen.
 */
const stellen = (bericht.luecken ?? [])
  .filter((l) => l.geht && (l.spruenge ?? 0) >= 1)
  .map((l) => ({ von: l.von, bis: l.bis, spruenge: l.spruenge,
                 urteil: l.urteil }))
  .sort((a, b) => a.von - b.von);

console.log(`${stellen.length} Luecken brauchen einen Sprung, `
  + `${(bericht.luecken ?? []).length - stellen.length} nicht.`);

const { werten, schliessen } = await messChrome({ level: LEVEL, port: PORT, sichtbar: SICHTBAR });

/**
 * AUF DIE SZENE WARTEN, NICHT AUF DIE UHR.
 *
 * `scene.restart()` und dann 260 ms warten ging elfmal gut und beim
 * zwoelften Mal nicht: `Cannot read properties of undefined (reading
 * 'setVelocity')` - die Szene war noch im Aufbau, den Wolf gab es noch
 * nicht. Eine feste Wartezeit ist eine Wette auf die Rechnerlast. Gewartet
 * wird jetzt, bis der Wolf samt Koerper WIRKLICH da ist.
 */
/**
 * Das Gelaende einmal lesen, um einen sicheren Suchstart zu finden.
 */
const koerper = await werten(`(() => {
  const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
  const K = 48; const aus = [];
  for (const b of s.physics.world.staticBodies) {
    if (!b.enable) continue;
    aus.push({ von: +(b.x / K).toFixed(2), bis: +((b.x + b.width) / K).toFixed(2),
               oben: +(b.y / K).toFixed(2) });
  }
  return aus.sort((a, b) => a.von - b.von);
})()`);

/**
 * EIN SICHERER STARTPUNKT EIN STUECK VOR DER BRUCHSTELLE.
 *
 * Gesucht wird der Tritt, auf dem man mit Anlauf stehen kann - breit genug
 * und weit genug vor der Stelle, aber nicht so weit, dass der halbe Level
 * noch einmal abgespielt wird.
 */
const startVor = (x, abstand = 10) => {
  const ziel = x - abstand;
  const passend = koerper.filter((b) => b.bis - b.von >= 2 && b.von <= ziel
                                     && b.bis > ziel + 0.5);
  const b = passend[passend.length - 1];
  return b ? +Math.max(b.von + 0.6, Math.min(ziel, b.bis - 0.6)).toFixed(2) : START;
};

const lauf = (marken, sekunden = 60, abKachel = START) => werten(`(async () => {
  const hol = () => globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
  hol().messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
  hol().scene.restart();
  for (let i = 0; i < 200; i++) {
    await new Promise(r => setTimeout(r, 20));
    const s = hol();
    if (s && s.wolf && s.wolf.body) break;
  }
  const s2 = hol();
  if (!s2 || !s2.wolf || !s2.wolf.body)
    throw new Error("Szene kam nach 4 s nicht hoch");
  return await s2.botLauf(${abKachel}, ${JSON.stringify(marken)}, ${sekunden});
})()`, 180_000);

try {
  /**
   * WEITERMACHEN STATT VON VORN - mit --weiter.
   *
   * Elf Generationen hatten den Lauf von Kachel 25 auf 131 gebracht, als
   * ein Absturz dazwischenkam. Diese Arbeit noch einmal zu machen waere
   * genau das, was dieses Werkzeug anderen ersparen soll. Der beste
   * Markensatz steht nach jeder Generation auf der Platte; von dort wird
   * aufgenommen.
   */
  const alterStand = `probe/${SZENE}-durchlauf.json`;
  let marken;
  if (process.argv.includes("--weiter") && existsSync(alterStand)) {
    const a = JSON.parse(readFileSync(alterStand, "utf8"));
    marken = (a.bestes?.marken ?? []).map((m) => ({ ...m, von: m.beiX }));
    console.log(`Weiter beim Stand von ${a.stand}: Kachel `
      + `${a.bestes?.weitestens} (${a.bestes?.ende}), ${marken.length} Marken.`);
  } else {
    // --- Generation 1: eine halbe Kachel vor der Kante, ueberall gleich.
    marken = stellen.map((st) => ({ beiX: +(st.von - 0.5).toFixed(2),
                                    halten: HALTEN, von: st.von }));
  }
  const bauen = (m) => m.map((x) => ({ beiX: x.beiX, halten: x.halten,
                                       art: x.art ?? "springen" }));

  let bestes = null;
  const verlauf = [];
  /**
   * NACH JEDER GENERATION SICHERN, nicht erst am Ende.
   *
   * Denselben Fehler hatte der Bot-Treiber schon: Das Ergebnis kam erst
   * zum Schluss, und wer zwischendurch zusehen wollte, hatte nichts. Der
   * Stand gehoert nach jeder Generation auf die Platte, damit
   * durchlauf-zeigen.mjs ihn aufgreifen kann, WAEHREND gesucht wird.
   */
  const sichern = () => writeFileSync(`probe/${SZENE}-durchlauf.json`,
    JSON.stringify({ szene: SZENE, stand: new Date().toISOString().slice(0, 10),
                     start: START, laeuft: true, bestes, verlauf }, null, 2));
  for (let g = 1; g <= GENERATIONEN; g++) {
    const t0 = Date.now();
    const e = await lauf(bauen(marken));
    const s = Math.round((Date.now() - t0) / 1000);
    const weit = e.weitestens ?? 0;
    console.log(`Gen ${String(g).padStart(2)}: ${String(e.ende).padEnd(10)} `
      + `weitestens ${String(weit).padEnd(7)} `
      + `(fester Boden zuletzt ${e.letzterBoden}, ${e.gegriffen} Marken) [${s} s]`);
    verlauf.push({ gen: g, ende: e.ende, weitestens: weit,
                   letzterBoden: e.letzterBoden, marken: bauen(marken) });
    if (!bestes || weit > bestes.weitestens) bestes = { ...e, marken: bauen(marken) };
    sichern();
    if (e.ende === "geschafft") break;

    /**
     * WO ES BRICHT, DORT WIRD GESUCHT - und zwar an der STELLE, nicht an
     * der naechsten bekannten Luecke.
     *
     * Der erste Versuch suchte in der Liste der Luecken nach der naechsten
     * Marke. Er blieb bei 25,1 stecken - an der Moortreppe, einer STUFE
     * nach oben - und suchte daraufhin bei Luecke 73,77, also 48 Kacheln
     * weiter. Der Entwurfsbericht kennt nur Luecken, also fehlende Boeden;
     * eine Stufe, ein Ball oder ein Gegner stehen dort nicht drin, halten
     * aber genauso auf. Darum wird die Marke jetzt DORT angelegt, wo der
     * Lauf endete, ganz gleich was dort liegt.
     */
    const stop = e.letzterBoden ?? weit;
    let hier = marken.find((m) => m.beiX > stop - 2.5 && m.beiX <= stop + 0.5);
    const istNeu = !hier;
    if (!hier) { hier = { beiX: +(stop - 0.5).toFixed(2), halten: HALTEN, von: stop }; marken.push(hier); }
    process.stdout.write(`   ${istNeu ? "neue Marke" : "verschiebe Marke"} `
      + `bei ${stop} `);
    /**
     * ZWEI WEGE, nicht einer: springen oder ducken.
     *
     * Ein Tritt ueber dem Boden laesst sich ueberspringen ODER
     * unterlaufen. Geduckt wird laenger gehalten, weil man die ganze
     * Strecke darunter geduckt bleiben muss, nicht nur einen Augenblick.
     */
    const kand = [];
    for (let d = -2.4; d <= 0.4001; d += 0.15) {
      for (const h of [HALTEN, 0.34])
        kand.push({ beiX: +(stop + d).toFixed(2), halten: h, art: "springen" });
      for (const h of [0.8, 1.6])
        kand.push({ beiX: +(stop + d).toFixed(2), halten: h, art: "hocken" });
    }
    /**
     * LOKAL SUCHEN, GANZ BESTAETIGEN.
     *
     * Jeden der rund 40 Ansaetze vom Levelanfang abzuspielen kostete bei
     * Kachel 131 schon sechs Sekunden je Versuch - vier Minuten je
     * Generation, und mit jedem Fortschritt mehr. Gesucht wird darum von
     * einem sicheren Tritt zehn Kacheln vor der Stelle.
     *
     * Das ist eine NAEHERUNG und wird auch so behandelt: Baelle, Gegner
     * und der Kahn stehen bei einem Kurzstart anders als nach dem vollen
     * Anlauf. Darum gilt ein Treffer erst, wenn ihn der naechste
     * Gesamtlauf am Anfang der naechsten Generation bestaetigt - und
     * genau der laeuft ohnehin.
     */
    /**
     * TRAEGT DER KURZSTART UEBERHAUPT BIS HIERHER?
     *
     * Der erste Anlauf suchte ab 125,6 und meldete "keine Verbesserung" -
     * dabei kam er von dort aus nicht einmal bis zur Bruchstelle 135,6.
     * Das Urteil war also keines ueber das Level, sondern ueber meinen
     * Kurzstart. Wer von einem Punkt misst, der nicht traegt, misst
     * nichts: derselbe Fehler wie beim Lueckenbericht, nur eine Ebene
     * hoeher. Also erst pruefen, dann suchen - und sonst den vollen
     * Anlauf nehmen.
     */
    let abHier = startVor(stop);
    for (const abstand of [10, 20, 35]) {
      abHier = startVor(stop, abstand);
      const pr = await lauf(bauen(marken), 60, abHier);
      if ((pr.weitestens ?? 0) >= stop - 0.3) break;
      abHier = START;
    }
    process.stdout.write(abHier === START ? "(Suche vom Anfang) "
                                          : `(Suche ab ${abHier}) `);
    let beste = null;
    for (const k of kand) {
      const probe = marken.map((m) => m === hier ? { ...m, ...k } : m);
      const r = await lauf(bauen(probe), 60, abHier);
      const w = r.weitestens ?? 0;
      if (!beste || w > beste.w) beste = { k, w, ende: r.ende };
      if (r.ende === "geschafft") break;
    }
    console.log(`-> ${beste.k.art} bei ${beste.k.beiX}, halten `
      + `${beste.k.halten} kommt bis ${beste.w} (${beste.ende})`);
    if (beste.w <= stop + 0.2) {
      console.log(`   KEINE VERBESSERUNG bei ${stop} - hier bleibt er haengen. `
        + `${kand.length} Ansaetze versucht.`);
      if (istNeu) marken = marken.filter((m) => m !== hier);
      break;
    }
    marken = marken.map((m) => m === hier ? { ...m, ...beste.k } : m);
  }

  writeFileSync(`probe/${SZENE}-durchlauf.json`, JSON.stringify({
    szene: SZENE, stand: new Date().toISOString().slice(0, 10), start: START,
    laeuft: false, bestes, verlauf,
  }, null, 2));
  console.log(`\nWeitestens: ${bestes?.weitestens} (${bestes?.ende}). `
    + `Geschrieben nach probe/${SZENE}-durchlauf.json.`);
} finally {
  await schliessen();
}
