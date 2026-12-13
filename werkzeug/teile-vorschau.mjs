/**
 * Rendert die zusammengesetzte Teile-Figur in mehreren Posen.
 *
 *   node werkzeug/teile-vorschau.mjs [--gelenke]
 *
 * Ergebnis in ausgabe/:
 *   teile-einzel/<pose>.png   jede Pose in voller Groesse - fuer die Abnahme
 *   teile-posen.png           alle Posen nebeneinander
 *
 * Mit --gelenke werden die Drehpunkte eingezeichnet. Das ist der schnellste
 * Weg zu sehen, ob ein Gelenk am falschen Fleck sitzt: Dreht ein Teil um
 * einen Punkt ausserhalb seines Ansatzes, wandert es sichtbar weg.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { teileLaden, figurSvg, PROBEPOSEN } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const AUS = ORT + "ausgabe";

const BREITE = 430, HOEHE = 660;

async function main() {
  const zeigeGelenke = process.argv.includes("--gelenke");
  await mkdir(`${AUS}/teile-einzel`, { recursive: true });
  const teile = await teileLaden();

  const bilder = [];
  for (const [name, pose] of Object.entries(PROBEPOSEN)) {
    const svg = figurSvg(teile, pose, { breite: BREITE, hoehe: HOEHE, zeigeGelenke });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();
    await writeFile(`${AUS}/teile-einzel/${name}.png`, png);
    bilder.push({ name, png });
  }

  await sharp({
    create: {
      width: BREITE * bilder.length, height: HOEHE, channels: 4,
      background: { r: 243, g: 244, b: 246, alpha: 1 },
    },
  })
    .composite(bilder.map((b, i) => ({ input: b.png, left: i * BREITE, top: 0 })))
    .png()
    .toFile(`${AUS}/teile-posen.png`);

  console.log(`ok: ${bilder.length} Posen (${bilder.map((b) => b.name).join(", ")})`);
  console.log(`    ausgabe/teile-einzel/   Abnahme in voller Groesse`);
  console.log(`    ausgabe/teile-posen.png alle nebeneinander`);
  if (!zeigeGelenke) console.log(`    Tipp: --gelenke zeichnet die Drehpunkte ein`);
}

main().catch((e) => { console.error(e); process.exit(1); });
