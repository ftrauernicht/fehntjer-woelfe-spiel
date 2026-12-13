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
 * Die Regeln stehen NICHT hier, sondern bei der Vorlage - jede Pose braucht
 * eigene. Siehe kunst/vorlage/regeln-*.mjs.
 *
 *   node werkzeug/zerschneiden.mjs <svg> <regeln.mjs> [zielverzeichnis]
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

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

export async function zerschneiden(quelle, REGELN, ziel = "kunst/teile") {
  const svg = await readFile(quelle, "utf8");
  const kopfzeile = svg.match(/<svg[^>]*>/)[0];
  const breite = Number(kopfzeile.match(/width="(\d+)/)?.[1] ?? 430);
  const hoehe = Number(kopfzeile.match(/height="(\d+)/)?.[1] ?? 660);
  BILD.breite = breite; BILD.hoehe = hoehe; BILD.flaeche = breite * hoehe;

  // vtracer schreibt zu jeder Farbflaeche auch leere Platzhalter
  // (<path d="" .../>). Sie tragen keine Geometrie. Sie hier abzuziehen
  // ist kein Verlust - wohl aber eine Meldung wert, sonst wirkt es, als
  // gingen Pfade verloren. Genau so sah es beim ersten Lauf aus.
  const alle = [...svg.matchAll(/<path\b[^>]*\/?>/g)].map((m) => m[0]);
  const pfade = alle.filter((p) => /\sd="[^"]+"/.test(p));
  const leer = alle.length - pfade.length;
  let winzig = 0;
  const nach = new Map(REGELN.map((r) => [r.teil, []]));

  for (const p of pfade) {
    const d = p.match(/\sd="([^"]+)"/)?.[1];
    if (!d) continue;
    const t = p.match(/transform="translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/);
    const g = begrenzung(d, t ? { x: Number(t[1]), y: Number(t[2]) } : { x: 0, y: 0 });
    if (!Number.isFinite(g.mx)) continue;
    // Die Fuellfarbe mitgeben: Manche Teile lassen sich nur an ihr
    // erkennen. Der Trikotstreifen etwa hat seinen Mittelpunkt im
    // Armbereich, ist aber am Rot zweifelsfrei Stoff und nicht Fell.
    const fuellung = p.match(/fill="([^"]+)"/)?.[1] ?? "";
    // Splitter unter ~3 px tragen nichts bei, wandern aber beim Drehen als
    // Staub durchs Bild. teile-pruefen.mjs hatte sie in Schwanz und Kopf
    // gefunden, weit ausserhalb der jeweiligen Masse.
    /**
     * Splitter verwerfen - zwei Formen, nicht eine.
     *
     * Punkte: unter 3 px in beiden Richtungen. Entstehen beim Nachzeichnen
     * aus Bildrauschen und treiben danach als Staub neben der Figur.
     *
     * NADELN: unter 2 px in EINER Richtung, egal wie lang. Die hat die
     * alte Regel durchgelassen, weil sie beide Seiten verlangte - ein
     * Pfad von 1x16 px kam durch und erschien als feiner heller Strich
     * neben der Figur. Eine Linie von einem Pixel Breite ist nie
     * Zeichnung, immer ein Rest der Palettenreduktion.
     */
    const pb = g.xMax - g.xMin, ph = g.yMax - g.yMin;
    if ((pb < 3 && ph < 3) || pb < 2 || ph < 2) { winzig++; continue; }
    const regel = REGELN.find((r) => r.pruef(g.mx, g.my, g, fuellung));
    nach.get(regel.teil).push({ roh: p, g });
  }

  const ZIEL = ORT + ziel;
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
  const marke = ziel.split("/").pop();
  await writeFile(`${ORT}ausgabe/zuordnung-${marke}.png`,
    new Resvg(pruefSvg, { fitTo: { mode: "width", value: breite } }).render().asPng());

  return { pfade: pfade.length - winzig, leer, winzig, buch };
}

if (process.argv[1] && import.meta.url.endsWith("zerschneiden.mjs")) {
  // Aufruf: node werkzeug/zerschneiden.mjs <svg> <regeln.mjs> [zielverzeichnis]
  const quelle = process.argv[2] ?? ORT + "kunst/vorlage/anstoss-frei.svg";
  const regelDatei = process.argv[3] ?? ORT + "kunst/vorlage/regeln-anstoss.mjs";
  const ziel = process.argv[4] ?? "kunst/teile";
  const { REGELN } = await import(pathToFileURL(regelDatei).href);
  zerschneiden(quelle, REGELN, ziel)
    .then(({ pfade, leer, winzig, buch }) => {
      console.log(`ok: ${pfade} Pfade verteilt`
        + (leer ? `  (${leer} leere Platzhalter` : "")
        + (winzig ? `${leer ? ", " : "  ("}${winzig} Splitter` : "")
        + (leer || winzig ? " uebersprungen)" : ""));
      for (const [teil, wert] of Object.entries(buch)) {
        const text = !wert ? "   leer"
          : String(wert.pfade).padStart(4) + " Pfade" + (wert.verworfen ? "  (verworfen)" : "");
        console.log(`    ${teil.padEnd(12)} ${text}`);
      }
      console.log(`    ausgabe/zuordnung-${ziel.split("/").pop()}.png  Pruefansicht ansehen`);
    })
    .catch((e) => { console.error(e); process.exit(1); });
}
