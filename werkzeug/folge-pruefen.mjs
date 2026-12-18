#!/usr/bin/env node
/**
 * FOLGE-PRUEFUNG - wirkt jede Taste, und ist dieselbe Folge derselbe Lauf?
 *
 * Aufruf:
 *   node werkzeug/folge-pruefen.mjs [--port 9432] [--startwert 7] [--sichtbar]
 *
 * Zwei Fragen, beide an `botFolge` (src/spiel/bot-folge.ts):
 *
 * 1. TASTEN. Eine kurze Folge am Levelanfang - stehen, rechts, springen,
 *    ducken, schiessen, links - und je Abschnitt eine Abfrage des Zustands,
 *    nicht ein Blick: Ort, am Boden, geduckt, Schuss laeuft. Eine Taste, die
 *    nichts bewirkt, faellt hier auf, auch wenn der Lauf "irgendwie" aussieht.
 *
 * 2. GLEICHLAUF. Dieselbe Folge dreimal schnell und einmal mit Zeichnen
 *    (`echtzeit`, das nimmt game.step statt sys.step) - Pruefsummen alle 30
 *    Bilder muessen gleich sein. Dazu ein langer Lauf ueber das Feld mit den
 *    Fuechsen, verwundbar, ebenfalls dreimal: Ohne Gegnertreffer bewiese er
 *    fuer die Gegnerstellen nichts, darum werden sie mitgezaehlt. Das
 *    Ereignisbuch muss dabei ebenfalls gleich sein.
 *
 * 3. VORLAUF. botFolge setzt wie botLauf neun Bilder ohne Taste vor Bild 1.
 *    Nur rechts halten muss darum in beiden dieselbe Welt ergeben: gleiche
 *    Pruefsumme nach 60 Bildern, gleicher Tod (im Kanal bei 15) mit
 *    derselben Bildnummer im Ereignisbuch.
 */
import { messChrome } from "./mess-chrome.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9432));
const STARTWERT = Number(schalter("--startwert", 7));
const SICHTBAR = process.argv.includes("--sichtbar");

/** Abschnitte mit dem, was danach gelten muss. */
const TEILE = [
  { t: "", n: 12, was: "stehen" },
  { t: "R", n: 40, was: "rechts" },
  { t: "RJ", n: 14, was: "springen" },
  { t: "R", n: 20, was: "rechts (Flug)" },
  { t: "", n: 40, was: "auslaufen" },
  { t: "D", n: 30, was: "ducken" },
  { t: "", n: 12, was: "aufstehen" },
  { t: "S", n: 6, was: "schiessen" },
  { t: "", n: 30, was: "warten" },
  { t: "L", n: 40, was: "links" },
];
const FOLGE = TEILE.map(({ t, n }) => ({ t, n }));

// Feld mit Fuechsen: ab der zweiten Eckfahne rechts, alle 50 Bilder ein Sprung.
const FELD = [];
for (let i = 0; i < 48; i++) FELD.push({ t: "R", n: 32 }, { t: "RJ", n: 18 });

const { werten, schliessen } = await messChrome({ port: PORT, sichtbar: SICHTBAR });
const lauf = (start, folge, opt) => werten(`(async () => {
  const s = globalThis.messhaken.scene.getScene("probe");
  return await s.botFolge(${JSON.stringify(start)}, ${JSON.stringify(folge)},
                          ${JSON.stringify(opt)});
})()`, 600_000);

let fehler = 0;
const pruefe = (ok, text) => {
  console.log(`  ${ok ? "ok    " : "FEHLER"} ${text}`);
  if (!ok) fehler++;
};

try {
  // --- 1. Tasten
  console.log(`Tasten: Folge ab Kachel 2, Startwert ${STARTWERT}`);
  const e = await lauf(2, FOLGE, { startwert: STARTWERT, spur: true, pruefAlle: 30 });
  const sp = e.spur;
  let ab = 0;
  const abschnitt = {};
  for (const t of TEILE) {
    abschnitt[t.was] = { von: ab, bis: ab + t.n, punkte: sp.slice(ab, ab + t.n),
                         davor: sp[ab - 1] ?? sp[0] };
    ab += t.n;
  }
  const A = (w) => abschnitt[w];
  const dx = (w) => { const a = A(w); return a.punkte[a.punkte.length - 1].x - a.davor.x; };
  pruefe(Math.abs(dx("stehen")) < 0.05, `stehen: dx ${dx("stehen").toFixed(2)} Kacheln`);
  pruefe(dx("rechts") > 1, `R: dx ${dx("rechts").toFixed(2)} Kacheln nach rechts`);
  const sprung = [...A("springen").punkte, ...A("rechts (Flug)").punkte];
  const hoch = A("springen").davor.y - Math.min(...sprung.map((p) => p.y));
  pruefe(sprung.some((p) => !p.b) && hoch > 1,
         `J: in der Luft, ${hoch.toFixed(2)} Kacheln hoch`);
  const gelandet = A("auslaufen").punkte.at(-1);
  pruefe(gelandet.b, `gelandet bei x ${gelandet.x.toFixed(2)}`);
  const geduckt = A("ducken").punkte.filter((p) => p.d).length;
  pruefe(geduckt >= A("ducken").punkte.length - 1,
         `D: geduckt in ${geduckt} von ${A("ducken").punkte.length} Bildern`);
  pruefe(!A("aufstehen").punkte.at(-1).d, "nach D: wieder aufgestanden");
  const schuss = [...A("schiessen").punkte, ...A("warten").punkte].filter((p) => p.s).length;
  pruefe(schuss > 0 && !A("stehen").punkte.some((p) => p.s),
         `S: Schuss lief ${schuss} Bilder (vorher nie)`);
  pruefe(dx("links") < -1, `L: dx ${dx("links").toFixed(2)} Kacheln nach links`);
  console.log(`  Ende ${e.ende}, ${e.bilder} Bilder, x ${e.x}, Zelle ${e.zelle}, `
    + `${e.zellen.length} Zellen gemeldet`);

  // --- 2. Gleichlauf
  console.log(`Gleichlauf: dieselbe Folge 3x schnell, 1x gezeichnet`);
  const summen = [e.pruefsummen.join(",") + "|" + e.endPruefsumme];
  for (let n = 2; n <= 3; n++) {
    const w = await lauf(2, FOLGE, { startwert: STARTWERT, pruefAlle: 30 });
    summen.push(w.pruefsummen.join(",") + "|" + w.endPruefsumme);
  }
  const z = await lauf(2, FOLGE, { startwert: STARTWERT, pruefAlle: 30, echtzeit: true, tempo: 4 });
  summen.push(z.pruefsummen.join(",") + "|" + z.endPruefsumme);
  console.log(`  Endpruefsummen: ${summen.map((s) => s.split("|")[1]).join(" ")}`);
  pruefe(summen.every((s) => s === summen[0]),
         `alle 4 Laeufe gleich (${e.pruefsummen.length} Zwischensummen je Lauf)`);

  console.log(`Gleichlauf mit Gegnern: ab Kachel 114, ${FELD.length / 2} Spruenge, verwundbar, 3x`);
  const feld = [];
  const buchKurz = (b) => {
    const z = {};
    for (const e of b) z[`${e.art}:${e.grund}`] = (z[`${e.art}:${e.grund}`] ?? 0) + 1;
    return Object.entries(z).map(([k, v]) => `${k} ${v}`).join(", ") || "leer";
  };
  for (let n = 1; n <= 3; n++) {
    const w = await lauf(114, FELD, { startwert: STARTWERT, pruefAlle: 60,
                                      abbrechenBeiTod: false });
    console.log(`  Lauf ${n}: ${w.ende}, ${w.bilder} Bilder, x ${w.x}, ${w.treffer} Treffer, `
      + `${w.tode} Tode, Ende ${w.endPruefsumme}\n    Buch: ${buchKurz(w.ereignisse)}`
      + (w.warnungen ? `\n    Warnung: ${w.warnungen.join(" / ")}` : ""));
    feld.push(w);
  }
  const fs = feld.map((w) => w.pruefsummen.join(",") + "|" + w.endPruefsumme
                            + "|" + JSON.stringify(w.ereignisse));
  pruefe(fs.every((s) => s === fs[0]), `alle 3 Laeufe gleich (${feld[0].pruefsummen.length} `
    + `Zwischensummen, ${feld[0].ereignisse.length} Ereignisse)`);
  pruefe(feld[0].treffer > 0, `mit Gegnertreffern (${feld[0].treffer})`);
  pruefe(feld[0].ereignisse.some((e) => e.art === "treffer")
         && feld[0].ereignisse.every((e) => e.bild >= 1 && e.bild <= feld[0].bilder),
         "Buch nennt die Treffer, Bildnummern ab 1 wie die Folge");

  // --- 3. Vorlauf wie botLauf
  console.log("Vorlauf: botFolge(2, R x 120) gegen botLauf(2, keine Marken, 2 s)");
  const bf = await lauf(2, [{ t: "R", n: 120 }], { startwert: STARTWERT, zellenAlle: 0,
                                                    pruefAlle: 60 });
  const bl = await werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene("probe");
    s.messungAnkuendigen(${STARTWERT}); s.scene.restart();
    for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 20));
      const t = globalThis.messhaken.scene.getScene("probe");
      if (t.wolf && t.wolf.body && t.uhr === 0) break; }
    s.pruefsummenAlle(60);
    const e = await s.botLauf(2, [], 2);
    s.pruefsummenAlle(0);
    // NICHT danach selbst rechnen: Das Wecken der Schleife am Ende jedes
    // Messlaufs rechnet sofort ein Bild nach Browseruhr (Phaser wake -> tick).
    // Verglichen wird die Summe, die der Lauf nach Bild 60 selbst nahm.
    return { ...e, summe: e.pruefsummen[0] };
  })()`, 600_000);
  const tod = (e) => JSON.stringify(e.ereignisse.filter((x) => x.art === "tod"));
  console.log(`  botFolge ${bf.ende}, x ${bf.x}, Summe@60 ${bf.pruefsummen[0]}, ${tod(bf)}`);
  console.log(`  botLauf  ${bl.ende}, x ${bl.weitestens}, Summe@60 ${bl.summe}, ${tod(bl)}`);
  pruefe(bf.ende === bl.ende && bf.x === bl.weitestens && bf.pruefsummen[0] === bl.summe
         && tod(bf) === tod(bl),
         "botFolge und botLauf kommen gleich an (Ort und ganze Welt)");
} finally {
  await schliessen();
}
console.log(fehler ? `FEHLER: ${fehler} Pruefung(en) nicht bestanden.` : "ALLES GRUEN.");
process.exit(fehler ? 1 : 0);
