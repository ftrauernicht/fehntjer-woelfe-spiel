/**
 * Zerlegt eine nachgezeichnete Figur in bewegliche Koerperteile.
 *
 *   node werkzeug/zerschneiden.mjs [quelle.svg]
 *
 * Jeder Pfad wird anhand seines Mittelpunkts einem Koerperteil zugeordnet.
 * Das ist grob und trifft nicht jeden Pfad richtig - deshalb erzeugt das
 * Werkzeug zusaetzlich eine Pruefansicht, in der jedes Teil eingefaerbt ist.
 * Fehlzuordnungen sieht man dort sofort, statt sie zu glauben.
 *
 * Ergebnis:
 *   kunst/teile/<teil>.svg    jedes Teil einzeln, gleicher Bildausschnitt
 *   kunst/teile/teile.json    Begrenzungen und Drehpunkte
 *   ausgabe/zuordnung.png     Pruefansicht, eingefaerbt
 *
 * Reihenfolge der Regeln ist Vorrang: Die erste passende gewinnt.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * Zuordnungsregeln fuer kunst/vorlage/spieler-frei.svg (430x660).
 * Hier wird geschraubt, wenn die Pruefansicht Fehler zeigt - nicht im Code.
 * Reihenfolge zaehlt.
 */
export const REGELN = [
  // Die weisse Sticker-Huelle ist ein einziger Pfad ueber die ganze Figur.
  // Fuer ein Rig ist sie wertlos - jedes Teil braucht spaeter seinen eigenen
  // Rand - und sie wuerde beim Faerben alles zudecken. Deshalb zuerst raus.
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) => (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.flaeche },
  { teil: "ball",       farbe: "#FFFFFF", pruef: (x, y) => x > 300 && y > 380 && y < 510 },
  { teil: "arm-hinten", farbe: "#E85D75", pruef: (x, y) => x < 150 && y < 430 },
  { teil: "schwanz",    farbe: "#4EA8DE", pruef: (x, y) => x < 172 && y >= 400 },
  { teil: "kopf",       farbe: "#F2A65A", pruef: (x, y) => y < 345 },
  { teil: "arm-vorn",   farbe: "#7B6CD9", pruef: (x, y) => x > 308 && y < 545 },
  { teil: "bein-vorn",  farbe: "#56C271", pruef: (x, y) => y >= 525 && x >= 247 },
  { teil: "bein-hinten", farbe: "#2E8B57", pruef: (x, y) => y >= 525 },
  { teil: "rumpf",      farbe: "#D9B44A", pruef: () => true },
];

/** Bildmass, fuer flaechenbezogene Regeln. Wird beim Einlesen gesetzt. */
const BILD = { breite: 430, hoehe: 660, flaeche: 430 * 660 };

/**
 * Grobe Begrenzung eines Pfades: alle Zahlenpaare als Punkte lesen.
 *
 * Achtung: vtracer setzt jeden Pfad auf M0 0 und schiebt ihn per
 * transform="translate(x,y)" an seinen Platz. Ohne diese Verschiebung
 * liegen alle Pfade scheinbar im selben Eck - genau dieser Fehler hat beim
 * ersten Lauf saemtliche 291 Pfade demselben Koerperteil zugeordnet.
 */
export function begrenzung(d, versatz = { x: 0, y: 0 }) {
  const zahlen = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let xMin = Infinity, yMin = Infinity, xMax = -Infinity, yMax = -Infinity;
  for (let i = 0; i + 1 < zahlen.length; i += 2) {
    const x = zahlen[i], y = zahlen[i + 1];
    if (x < xMin) xMin = x; if (x > xMax) xMax = x;
    if (y < yMin) yMin = y; if (y > yMax) yMax = y;
  }
  xMin += versatz.x; xMax += versatz.x;
  yMin += versatz.y; yMax += versatz.y;
  return { xMin, yMin, xMax, yMax, mx: (xMin + xMax) / 2, my: (yMin + yMax) / 2 };
}

export async function zerschneiden(quelle) {
  const svg = await readFile(quelle, "utf8");
  const kopfzeile = svg.match(/<svg[^>]*>/)[0];
  const breite = Number(kopfzeile.match(/width="(\d+)/)?.[1] ?? 430);
  const hoehe = Number(kopfzeile.match(/height="(\d+)/)?.[1] ?? 660);
  BILD.breite = breite; BILD.hoehe = hoehe; BILD.flaeche = breite * hoehe;

  const pfade = [...svg.matchAll(/<path\b[^>]*\/?>/g)].map((m) => m[0]);
  const nach = new Map(REGELN.map((r) => [r.teil, []]));

  for (const p of pfade) {
    const d = p.match(/\sd="([^"]+)"/)?.[1];
    if (!d) continue;
    const t = p.match(/transform="translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/);
    const g = begrenzung(d, t ? { x: Number(t[1]), y: Number(t[2]) } : { x: 0, y: 0 });
    if (!Number.isFinite(g.mx)) continue;
    const regel = REGELN.find((r) => r.pruef(g.mx, g.my, g));
    nach.get(regel.teil).push({ roh: p, g });
  }

  const ZIEL = ORT + "kunst/teile";
  await mkdir(ZIEL, { recursive: true });
  await mkdir(ORT + "ausgabe", { recursive: true });

  const huelle = (inhalt) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
    + `viewBox="0 0 ${breite} ${hoehe}">${inhalt}</svg>`;

  const buch = {};
  for (const regel of REGELN) {
    const stuecke = nach.get(regel.teil);
    if (regel.verwerfen) {
      buch[regel.teil] = { pfade: stuecke.length, verworfen: true };
      continue;
    }
    if (!stuecke.length) { buch[regel.teil] = null; continue; }
    await writeFile(`${ZIEL}/${regel.teil}.svg`,
      huelle(stuecke.map((s) => s.roh).join("")), "utf8");
    buch[regel.teil] = {
      pfade: stuecke.length,
      begrenzung: {
        x: Math.min(...stuecke.map((s) => s.g.xMin)),
        y: Math.min(...stuecke.map((s) => s.g.yMin)),
        bis_x: Math.max(...stuecke.map((s) => s.g.xMax)),
        bis_y: Math.max(...stuecke.map((s) => s.g.yMax)),
      },
    };
  }
  await writeFile(`${ZIEL}/teile.json`,
    JSON.stringify({ quelle: quelle.split("/").pop(), breite, hoehe, teile: buch }, null, 2),
    "utf8");

  // Pruefansicht: jedes Teil in seiner Kennfarbe, Kontur weg.
  const gefaerbt = REGELN.filter((r) => !r.verwerfen).map((regel) =>
    nach.get(regel.teil)
      .map((s) => s.roh.replace(/fill="[^"]*"/, `fill="${regel.farbe}"`))
      .join("")).join("");
  const pruefSvg = huelle(
    `<rect width="${breite}" height="${hoehe}" fill="#1b1d21"/>${gefaerbt}`);
  await writeFile(`${ORT}ausgabe/zuordnung.png`,
    new Resvg(pruefSvg, { fitTo: { mode: "width", value: breite } }).render().asPng());

  return { pfade: pfade.length, buch };
}

if (process.argv[1] && import.meta.url.endsWith("zerschneiden.mjs")) {
  const quelle = process.argv[2] ?? ORT + "kunst/vorlage/spieler-frei.svg";
  zerschneiden(quelle)
    .then(({ pfade, buch }) => {
      console.log(`ok: ${pfade} Pfade verteilt`);
      for (const [teil, wert] of Object.entries(buch)) {
        const text = !wert ? "   leer"
          : String(wert.pfade).padStart(4) + " Pfade" + (wert.verworfen ? "  (verworfen)" : "");
        console.log(`    ${teil.padEnd(12)} ${text}`);
      }
      console.log("    ausgabe/zuordnung.png  Pruefansicht ansehen");
    })
    .catch((e) => { console.error(e); process.exit(1); });
}
