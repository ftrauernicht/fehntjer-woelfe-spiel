#!/usr/bin/env node
/**
 * BESTWEGE AUF DEN NEUEN SPRUNG UMSTELLEN (ADR 0082) - ohne neu zu lernen.
 *
 * Aufruf (Spielserver mit eigenem Port):
 *   SPIEL_URL=http://localhost:5216/ node werkzeug/sprung-umstellen.mjs <level> <durchkommer|sammler|zuzweit>
 *        [--port 9293] [--schreiben]
 *
 * Seit Regelfassung 2 springt der Wolf nur bei einem neuen Druck. Ein Weg, der
 * nach Fassung 1 gelernt ist, haelt Springen manchmal ueber eine Landung hinaus
 * und verlaesst sich darauf, dass der Wolf beim Aufsetzen gleich wieder springt.
 * Nach Fassung 2 stuende er dort.
 *
 * Statt den Weg neu zu lernen, wird er so umgeschrieben, dass er nach Fassung 2
 * Bild fuer Bild dasselbe Spiel ergibt:
 *
 *   1. Den alten Weg nach Fassung 1 abspielen und je Wolf jedes Bild merken, in
 *      dem ein Sprung losgeht.
 *   2. Fuer jeden solchen Sprung das letzte Bild mit gedrueckter Taste davor
 *      suchen (dort beginnt nach Fassung 1 sein Puffer). Ist das kein neuer
 *      Druck, wird das Bild davor losgelassen. Dann ist es einer, und der Puffer
 *      laeuft nach Fassung 2 genau so lange wie nach Fassung 1.
 *   3. Beweis: den neuen Weg nach Fassung 2 abspielen. Zwischensummen alle 60
 *      Bilder, Endsumme, Ereignisbuch, Ende und Bildzahl muessen mit dem alten
 *      Weg nach Fassung 1 uebereinstimmen. Sonst wird nichts geschrieben.
 *
 * Das losgelassene Bild aendert nur dann etwas, wenn der Wolf darin steigt: Dann
 * kuerzt es den Sprung. Das faengt Schritt 3 ab.
 *
 * Nicht jeder Sprung laesst sich so umstellen: Geht er los, waehrend der Wolf
 * noch steigt (an einer Kante im Steigen), kuerzt jedes losgelassene Bild davor
 * den Sprung um ein, zwei Pixel. Mit --gleichwertig gilt dann auch ein Weg, der
 * im selben Bild genauso endet (Ende, Punkte, Baelle, Platin, Stuerze) - die
 * Zwischensummen weichen ab, er ist ein anderer, gleich guter Weg.
 *
 * Mit --schreiben: Im Archiv bekommt der Zielweg (ohne Ziel: der Weg zum
 * Bestwert) einen neuen Weg mit der umgestellten Folge; alles andere bleibt.
 * Die uebrigen Zellen prueft der Lerner bei seiner naechsten Sitzung selbst
 * nach. Eine Folge zu zweit (probe/<level>-zuzweit.json) bekommt die neue Folge.
 *
 * --zellen haengt dazu jede Zelle, deren Folge ein Anfang des alten Wegs ist,
 * an den neuen Weg, soweit er Bild fuer Bild gleich ist - auch wenn der alte
 * Weg nicht mehr ans Ziel kommt. Fuer ein Archiv, das ab einer Stelle neu
 * gelernt werden muss: Bis dorthin traegt es dann nach der neuen Regel.
 *
 * Exit 0: gleich (und geschrieben), 1: nicht gleich, 2: Aufruf.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { folgenAufloesen, ORT } from "./lern-level.mjs";

const ARG = process.argv.slice(2);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const FREI = ARG.filter((a, i) => !a.startsWith("--") && ARG[i - 1] !== "--port");
const [LEVEL, ART] = FREI;
const PORT = Number(schalter("--port", 9293));
const SCHREIBEN = ARG.includes("--schreiben");
const ZELLEN = ARG.includes("--zellen");
if (!LEVEL || !["durchkommer", "sammler", "zuzweit"].includes(ART)) {
  console.error("Aufruf: sprung-umstellen.mjs <level> <durchkommer|sammler|zuzweit> [--port n] [--schreiben]");
  process.exit(2);
}
const ZUZWEIT = ART === "zuzweit";
const DATEI = join(ORT, "probe", ZUZWEIT ? `${LEVEL}-zuzweit.json` : `${LEVEL}-archiv-${ART}.json`);
const roh = readFileSync(DATEI, "utf8");
const daten = JSON.parse(roh);

/** Was umgestellt wird, und mit welchen Schaltern es nachgespielt wird - wie beim Pruefen. */
let folge, optionen, wo;
if (ZUZWEIT) {
  folge = daten.folge;
  optionen = { startwert: daten.startwert, abbrechenBeiTod: false, abbrechenBeiZiel: true };
  wo = "Folge zu zweit";
} else {
  const a = folgenAufloesen(JSON.parse(roh));
  if (a.startKachel != null) { console.error("Nur Wege vom Levelanfang."); process.exit(2); }
  const zelle = a.ziel ? null : a.bestwert?.zelle;
  folge = a.ziel ? a.ziel.folge : a.zellen[zelle]?.folge;
  if (!folge) { console.error("Kein Weg im Archiv."); process.exit(2); }
  // Wie bestwegPruefen im Lerner (__lerner.nachspielen).
  optionen = { startwert: a.startwert, persona: ART, verwundbar: true, abbrechenBeiTod: true };
  wo = a.ziel ? `Zielweg (${a.ziel.bilder} Bilder)` : `Weg zum Bestwert ${zelle}`;
}

// --- Folge <-> Tasten je Bild und Spieler ----------------------------------------------
const bilderAus = (f) => {
  const aus = [];
  for (const { t, n } of f) {
    const [eins, zwei = ""] = t.split("|");
    for (let i = 0; i < n; i++) aus.push([eins, zwei]);
  }
  return aus;
};
const folgeAus = (bilder) => {
  const aus = [];
  for (const [eins, zwei] of bilder) {
    const sortiert = (t) => t;   // Reihenfolge wie vorgefunden; nur J kommt dazu oder weg
    const t = zwei ? `${sortiert(eins)}|${zwei}` : sortiert(eins);
    const l = aus.at(-1);
    if (l && l.t === t) l.n++; else aus.push({ t, n: 1 });
  }
  return aus;
};
const ohneJ = (t) => t.replace("J", "");

/** Wie archivText im Lerner: oben je Schluessel eine Zeile, Zellen und Wege je eine Zeile. */
const archivText = (o) => "{\n " + Object.entries(o).map(([k, v]) => {
  if ((k === "zellen" || k === "wege") && v && typeof v === "object") return `${JSON.stringify(k)}: {\n` + Object.entries(v)
    .map(([zk, z]) => `  ${JSON.stringify(zk)}: ${JSON.stringify(z)}`).join(",\n") + "\n }";
  if (Array.isArray(v) && v.length && typeof v[0] === "object")
    return `${JSON.stringify(k)}: [\n` + v.map((e) => "  " + JSON.stringify(e)).join(",\n") + "\n ]";
  return `${JSON.stringify(k)}: ${JSON.stringify(v)}`;
}).join(",\n ") + "\n}\n";

const url = new URL(process.env.SPIEL_URL ?? "http://localhost:5180/");
url.searchParams.set("level", LEVEL);
if (ZUZWEIT) url.searchParams.set("spieler", "2");
const { werten, schliessen } = await messChrome({ url: url.href, level: LEVEL, port: PORT });
const S = `messhaken.scene.getScene("probe")`;

/**
 * DIE ALTE SPRUNGREGEL, SONST WIE HEUTE. Die Wege im Repo sind mit der alten
 * Sprungregel aufgenommen, die Folgen zu zweit aber schon mit der Blase von heute
 * (koerperNachziehen, ebenfalls Fassung 2). Verglichen wird darum mit genau dem
 * Spiel, in dem sie aufgenommen wurden: nur der Sprung nach Fassung 1.
 */
const ALT = { sprung: 1, blase: 2 };

/** Abspielen nach Fassung `regel` (Zahl oder ALT); mit `spruenge` je Bild die Woelfe, deren Sprung darin losging. */
const lauf = (f, regel, spruenge = false, pruefAlle = 60) => werten(`(async () => {
  const s = ${S};
  for (let i = 0; i < 300 && s.woelfe.length !== ${ZUZWEIT ? 2 : 1}; i++) await new Promise((r) => setTimeout(r, 50));
  const ab = [[], []], vy = [[], []];
  const e = await s.botFolge(null, ${jsWert(f)}, { ...${jsWert(optionen)}, pruefAlle: ${pruefAlle},
    ...(${spruenge} ? { zellenAlle: 1, beiZelle: (bild) => s.woelfe.forEach((z, nr) => { if (z.seitAbsprung === 0) ab[nr].push(bild);
      vy[nr].push(+z.wolf.body.velocity.y.toFixed(1)); }) } : {}) },
    ${jsWert(regel)});
  return { ende: e.ende, bilder: e.bilder, x: e.x, endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen,
           ereignisse: e.ereignisse, ab, vy,
           wert: { gefuellt: s.gefuellt, getreten: s.getreten, platin: s.platinMoeglich, stuerze: s.stuerze } };
})()`, 900_000);
/** Gleich viel wert: dasselbe Ende im selben Bild, dieselben Punkte, Baelle, Stuerze. */
const wert = (e) => `${e.ende}|${e.bilder}|${JSON.stringify(e.wert)}`;
const GLEICHWERTIG = ARG.includes("--gleichwertig");
const sig = (e) => `${e.ende}|${e.bilder}|${e.pruefsummen.join(",")}|${e.endPruefsumme}|${JSON.stringify(e.ereignisse)}`;

let code = 1;
try {
  console.log(`${LEVEL}/${ART}: ${wo}, ${folge.length} Abschnitte`);
  const alt = await lauf(folge, ALT, true);
  console.log(`  alt nach alter Sprungregel: Ende ${alt.ende}, ${alt.bilder} Bilder, x ${alt.x}, `
    + `Absprunge ${alt.ab[0].length}${ZUZWEIT ? ` + ${alt.ab[1].length}` : ""}`);
  const vorher2 = await lauf(folge, 2);
  console.log(`  alt nach Fassung 2: Ende ${vorher2.ende}, ${vorher2.bilder} Bilder, x ${vorher2.x}`
    + ` - ${sig(vorher2) === sig(alt) ? "schon gleich" : "anders"}`);

  const bilder = bilderAus(folge);
  let geaendert = 0, unmoeglich = 0;
  for (const nr of ZUZWEIT ? [0, 1] : [0]) {
    const J = (b) => b >= 1 && b <= bilder.length && bilder[b - 1][nr].includes("J");
    for (const b of alt.ab[nr]) {
      let j = b;
      while (j >= 1 && !J(j)) j--;
      if (j < 1) { unmoeglich++; continue; }          // ein Sprung ohne Taste? Dann stimmt etwas anderes nicht
      // Bild 0 gilt als gehalten (create(): sprungGehalten = true), ein Druck in Bild 1 ist nie neu.
      if (j === 1) { unmoeglich++; continue; }
      // Gibt es schon einen neuen Druck, der hoechstens 7 Bilder (0,117 s, Puffer 0,12 s) zurueckliegt?
      let e = b;
      while (e >= 1 && !(J(e) && !(e === 1 || J(e - 1)))) e--;
      if (e >= 1 && b - e <= 7) continue;
      /*
       * WO DER NEUE DRUCK HINKOMMT. Geaendert wird ein Bild, in dem der Wolf
       * faellt: Losgelassen kuerzt nur, wer steigt, und gedrueckt verhindert nur
       * dort ein Kuerzen. Darum moeglichst kurz vor dem Sprung, wo er aufsetzt:
       *   - Taste bis kurz vor dem Sprung gehalten (j >= b - 2): das Bild vor j los.
       *   - Sonst lag die Taste schon frueher los, und der Puffer stammt aus dem
       *     Steigen: Ein kurzer Druck im Bild vor dem Sprung (b - 1) ist ein neuer.
       *     Nicht im Bild des Sprungs selbst - dort kuerzt die alte Folge den eben
       *     begonnenen Sprung, weil die Taste los ist.
       */
      // Gedrueckt nur, wenn das Bild davor los ist - sonst waere es kein neuer Druck.
      const r = j >= b - 2 ? j - 1 : b - 1;
      if (r === j - 1) bilder[r - 1][nr] = ohneJ(bilder[r - 1][nr]);
      else bilder[r - 1][nr] += "J";
      geaendert++;
      if (ARG.includes("--erklaeren"))
        console.log(`    Wolf ${nr + 1}: Sprung in Bild ${b}, Taste zuletzt ${j}, Bild ${r} ${r === j - 1 ? "los" : "gedrueckt"}, vy danach ${alt.vy[nr][r - 1]}`);
    }
  }
  const neu = folgeAus(bilder);
  console.log(`  umgestellt: ${geaendert} Bilder${unmoeglich ? `, ${unmoeglich} Spruenge nicht umstellbar` : ""}, `
    + `${neu.length} Abschnitte`);
  const nachher = await lauf(neu, 2);
  const gleich = sig(nachher) === sig(alt);
  console.log(`  neu nach Fassung 2: Ende ${nachher.ende}, ${nachher.bilder} Bilder, x ${nachher.x} - `
    + (gleich ? "GLEICH wie alt nach alter Sprungregel" : "VERSCHIEDEN"));
  const gleichviel = !gleich && wert(nachher) === wert(alt);
  if (gleichviel) console.log(`    aber gleichwertig: ${wert(alt)}`);
  if (!gleich) {
    const i = alt.pruefsummen.findIndex((p, k) => p !== nachher.pruefsummen[k]);
    console.log(`    erste abweichende Zwischensumme: Bild ${(i + 1) * 60}`);
    if (ARG.includes("--erklaeren")) {
      const [a1, n1] = [await lauf(folge, ALT, true, 1), await lauf(neu, 2, true, 1)];
      const d = a1.pruefsummen.findIndex((p, k) => p !== n1.pruefsummen[k]) + 1;
      const alteB = bilderAus(folge);
      console.log(`    erstes abweichendes Bild: ${d}`);
      for (let b = Math.max(1, d - 12); b <= d + 2; b++)
        console.log(`      ${b}: alt ${JSON.stringify(alteB[b - 1])} neu ${JSON.stringify(bilder[b - 1])} vy alt ${a1.vy[0][b - 1]} neu ${n1.vy[0][b - 1]}`
          + `${a1.ab[0].includes(b) ? " SPRUNG alt" : ""}${n1.ab[0].includes(b) ? " SPRUNG neu" : ""}`);
    }
  }
  // Ein Zielweg, der schon nach Fassung 1 nicht mehr ans Ziel kommt, ist nicht umzustellen, sondern neu zu lernen.
  const kaputt = (ZUZWEIT || daten.ziel) && alt.ende !== "geschafft";
  if (kaputt) console.log("  Der alte Weg kommt schon nach der alten Sprungregel nicht ans Ziel - neu lernen, nicht umstellen.");
  const zielSchreiben = (gleich || (GLEICHWERTIG && gleichviel)) && !kaputt;
  // Bis wohin der neue Weg Bild fuer Bild der alte ist: bis zur letzten gleichen Zwischensumme.
  const ersteAnders = alt.pruefsummen.findIndex((p, k) => p !== nachher.pruefsummen[k]);
  const exaktBis = gleich ? Infinity : Math.max(0, ersteAnders) * 60;
  if (SCHREIBEN && !ZUZWEIT && (zielSchreiben || ZELLEN)) {
    const o = JSON.parse(roh);
    o.wege ??= {};
    const id = Math.max(0, ...Object.keys(o.wege).map(Number)) + 1;
    o.wege[id] = { von: null, ab: 0, rest: neu };
    // Ein Ziel oder eine Zelle traegt entweder einen Weg (weg + bilder) oder, in aelteren Archiven, die Folge selbst.
    const umhaengen = (z) => { if (z.folge) delete z.folge; z.weg = id; };
    if (zielSchreiben) umhaengen(daten.ziel ? o.ziel : o.zellen[daten.bestwert.zelle]);
    /*
     * --zellen: Auch jede Zelle, deren Folge ein Anfang des alten Wegs ist und die
     * vor der ersten Abweichung liegt, haengt am neuen Weg. Dann traegt die
     * Hauptstrasse eines Archivs, das neu gelernt werden muss, nach der neuen Regel.
     */
    if (ZELLEN) {
      const a = folgenAufloesen(JSON.parse(roh));
      const alteBilder = bilderAus(folge);
      let umgehaengt = 0;
      for (const [k, z] of Object.entries(a.zellen)) {
        if (z.bilder > exaktBis || z.bilder > alteBilder.length) continue;
        const zb = bilderAus(z.folge);
        if (zb.length === z.bilder && zb.every((b, i) => b[0] === alteBilder[i][0] && b[1] === alteBilder[i][1])) {
          umhaengen(o.zellen[k]); umgehaengt++;
        }
      }
      console.log(`  ${umgehaengt} Zellen bis Bild ${exaktBis === Infinity ? "Ende" : exaktBis} am neuen Weg`);
    }
    // In der Schreibweise, in der das Archiv kam: eine Zeile je Zelle wie der Lerner, oder alles in einer.
    const text = roh.startsWith("{\n") ? archivText(o) : JSON.stringify(o) + (roh.endsWith("\n") ? "\n" : "");
    // Gegenprobe: Liest sich das Archiv, und ist der Weg der neue?
    const a2 = folgenAufloesen(JSON.parse(text));
    if (zielSchreiben) {
      const f2 = a2.ziel ? a2.ziel.folge : a2.zellen[daten.bestwert.zelle].folge;
      if (JSON.stringify(f2) !== JSON.stringify(neu)) throw new Error("Archiv nach dem Schreiben nicht wie erwartet");
    }
    writeFileSync(DATEI, text);
    console.log(`  geschrieben: ${DATEI}${zielSchreiben ? "" : " (nur Zellen, nicht der Zielweg)"}`);
  } else if (SCHREIBEN && ZUZWEIT && zielSchreiben) {
    writeFileSync(DATEI, JSON.stringify({ ...daten, folge: neu }, null, 0).replace(/\},\{/g, "},\n{") + "\n");
    console.log(`  geschrieben: ${DATEI}`);
  }
  code = (gleich || (GLEICHWERTIG && gleichviel)) && !kaputt ? 0 : 1;
} finally {
  await schliessen();
}
process.exit(code);
