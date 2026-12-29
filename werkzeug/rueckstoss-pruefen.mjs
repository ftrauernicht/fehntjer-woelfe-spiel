#!/usr/bin/env node
/**
 * RUECKSTOSS-PRUEFUNG - stoesst ein Treffer den Wolf ueber die Kante ins Wasser?
 *
 * Aufruf (Spielserver mit eigenem Port, wie die Bestwege):
 *   SPIEL_URL=http://localhost:5216/ node werkzeug/rueckstoss-pruefen.mjs [--port 9861] [--sichtbar]
 *
 * Feste Tastenfolgen in Level 1 ("Durchs Fehn"), vom Levelanfang, Startwert 7,
 * verwundbar. Der Bot entscheidet nichts. Geprueft wird die Regel aus
 * ADR 0073: Der Rueckstoss eines Treffers endet an der Kante.
 *
 * DIE STELLE. Drei von vier Testspielern der zweiten Runde scheiterten immer
 * gleich: ueber den ersten Kanal (15-24), am Ufer landen, stehen bleiben -
 * und der erste Ball des Fuchses oben auf der Moortreppe (32,9) rollt die
 * Stufen herunter, trifft, und der Stoss wirft den Wolf zurueck ins Wasser.
 * "Aus!", zurueck an den Start.
 *
 *   ufer      Landen bei 24,18, stehen bleiben. Treffer in Bild 273.
 *             Vor ADR 0073: im Wasser in Bild 285. Jetzt: steht am Ufer.
 *   landung   Der Ball trifft im Aufkommen, noch in der Luft (Bild 268).
 *             Vor ADR 0073: im Wasser in Bild 282. Jetzt: steht am Ufer.
 *   stoss     Getroffen mitten auf dem Ufer (24,8, Bild 254): Der Stoss traegt
 *             weiter rund 0,8 Kacheln zurueck, wie vorher - bis an die Kante.
 *   karten    Wer stehen bleibt, kassiert weiter drei Treffer und sieht Rot.
 *             Die Fuechse bleiben gefaehrlich, nur das Wasser ist aus dem Spiel.
 *
 * Die Bildnummern stehen fest: Startwert, Level und Tasten sind gleich, also
 * ist es derselbe Lauf. Weicht eine ab, hat sich vor der Stelle etwas am
 * Spiel geaendert - dann die Folge neu ausmessen, nicht die Grenzen weiten.
 * Zum Schluss laeuft "ufer" ein zweites Mal und muss bitgleich sein.
 */
import { messChrome } from "./mess-chrome.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9861));
const SICHTBAR = process.argv.includes("--sichtbar");
const STARTWERT = 7;

/**
 * BIS ZUM LETZTEN TRITT IM KANAL, Bild 1-138. Ein Stueck des gelernten
 * Bestwegs (probe/probe-archiv-durchkommer.json):
 *   1-6     stehen
 *   7-49    Sprung vom Start, landen bei 8
 *   50-84   den ersten Ball wegtreten (Bild 60), weiterlaufen
 *   85-138  ueber Dalben und Buelte, im Sprung auf den Pfahl (21,5)
 */
const KANAL = [
  { t: "", n: 6 }, { t: "RJ", n: 21 }, { t: "R", n: 22 }, { t: "RS", n: 35 },
  { t: "RJ", n: 13 }, { t: "RS", n: 17 }, { t: "R", n: 1 }, { t: "RJ", n: 11 },
  { t: "R", n: 12 },
];

const FAELLE = {
  // 139-152 vom Pfahl aufs Ufer, bei 24,18 loslassen, dann stehen (153-402).
  ufer: [...KANAL, { t: "RS", n: 14 }, { t: "", n: 250 }],
  // Auf dem Pfahl kurz halten, dann hinueber - der Ball kommt im Aufkommen.
  landung: [...KANAL.slice(0, -1), { t: "R", n: 4 }, { t: "", n: 102 }, { t: "RJ", n: 14 },
            { t: "R", n: 10 }, { t: "", n: 120 }],
  // Bis an die Stufe laufen (24,8), dann stehen.
  stoss: [...KANAL, { t: "RS", n: 19 }, { t: "", n: 200 }],
  // Wie "ufer", aber 13 Sekunden stehen bleiben.
  karten: [...KANAL, { t: "RS", n: 14 }, { t: "", n: 800 }],
};

const { werten, schliessen } = await messChrome({ level: "probe", port: PORT, sichtbar: SICHTBAR });
const lauf = (folge) => werten(`(async () => {
  const s = globalThis.messhaken.scene.getScene("probe");
  const e = await s.botFolge(null, ${JSON.stringify(folge)},
    { startwert: ${STARTWERT}, verwundbar: true, abbrechenBeiTod: true, spur: true, pruefAlle: 60 });
  return { ende: e.ende, bilder: e.bilder, x: e.x, y: e.y, spur: e.spur,
           ereignisse: e.ereignisse, pruefsummen: e.pruefsummen, endPruefsumme: e.endPruefsumme };
})()`, 600_000);

let fehler = 0;
const pruefe = (ok, text) => {
  console.log(`  ${ok ? "ok    " : "FEHLER"} ${text}`);
  if (!ok) fehler++;
};
const buch = (e) => e.ereignisse.filter((x) => x.art === "treffer" || x.art === "tod")
  .map((x) => `${x.bild}: ${x.art}:${x.grund} @${x.x}`).join(", ") || "nichts";
const art = (e, a) => e.ereignisse.filter((x) => x.art === a);
/** Das Ufer zwischen Kanal 1 und Moortreppe: Gelaende 24-26,2, auf Zeile 13. */
const amUfer = (p) => p.b && p.x >= 23.5 && p.x <= 26.2 && Math.abs(p.y - 13) < 0.05;

try {
  console.log(`Level 1, Startwert ${STARTWERT}, vom Levelanfang`);

  const ufer = await lauf(FAELLE.ufer);
  console.log(`ufer: Ende ${ufer.ende}, ${ufer.bilder} Bilder, x ${ufer.x.toFixed(2)} - ${buch(ufer)}`);
  const t1 = art(ufer, "treffer");
  pruefe(t1.length === 1 && t1[0].bild === 273 && t1[0].grund === "ball-flach",
         `ein flacher Ball trifft am Ufer in Bild 273 (${t1.map((t) => t.bild).join(",") || "keiner"})`);
  pruefe(!art(ufer, "tod").length && ufer.ende === "fertig", "kein Aus - die Folge laeuft zu Ende");
  pruefe(amUfer(ufer.spur.at(-1)), `steht danach am Ufer (x ${ufer.spur.at(-1).x.toFixed(2)})`);

  const landung = await lauf(FAELLE.landung);
  console.log(`landung: Ende ${landung.ende}, ${landung.bilder} Bilder - ${buch(landung)}`);
  const t2 = art(landung, "treffer");
  pruefe(t2.length === 1 && t2[0].bild === 268 && !landung.spur[267].b,
         `Treffer in der Luft beim Aufkommen in Bild 268 (${t2.map((t) => t.bild).join(",") || "keiner"})`);
  pruefe(!art(landung, "tod").length && amUfer(landung.spur.at(-1)),
         `kein Aus, steht danach am Ufer (x ${landung.spur.at(-1).x.toFixed(2)})`);

  const stoss = await lauf(FAELLE.stoss);
  console.log(`stoss: Ende ${stoss.ende}, ${stoss.bilder} Bilder - ${buch(stoss)}`);
  const t3 = art(stoss, "treffer");
  const vor = stoss.spur[(t3[0]?.bild ?? 1) - 1], nach = stoss.spur[(t3[0]?.bild ?? 1) + 59];
  pruefe(t3.length === 1 && t3[0].bild === 254, `Treffer mitten auf dem Ufer in Bild 254 bei x ${vor?.x.toFixed(2)}`);
  pruefe(vor && nach && vor.x - nach.x > 0.6 && amUfer(nach),
         `der Stoss traegt weiter: ${vor && nach ? (vor.x - nach.x).toFixed(2) : "?"} Kacheln zurueck, bis x ${nach?.x.toFixed(2)}`);

  const karten = await lauf(FAELLE.karten);
  console.log(`karten: Ende ${karten.ende}, ${karten.bilder} Bilder - ${buch(karten)}`);
  const tod = art(karten, "tod");
  pruefe(art(karten, "treffer").length === 3 && tod.length === 1 && tod[0].grund === "gegner",
         "wer stehen bleibt, sieht nach drei Treffern Rot (Platzverweis), nicht das Wasser");

  const nochmal = await lauf(FAELLE.ufer);
  const sig = (e) => `${e.pruefsummen.join(",")}|${e.endPruefsumme}|${JSON.stringify(e.ereignisse)}`;
  pruefe(sig(nochmal) === sig(ufer), `ufer ein zweites Mal: bitgleich (Ende ${ufer.endPruefsumme})`);
} finally {
  await schliessen();
}
console.log(fehler ? `FEHLER: ${fehler} Pruefung(en) nicht bestanden.` : "ALLES GRUEN.");
process.exit(fehler ? 1 : 0);
