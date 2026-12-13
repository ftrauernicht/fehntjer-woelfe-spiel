/**
 * Rendert die zusammengesetzte Teile-Figur in mehreren Posen.
 *
 *   node werkzeug/teile-vorschau.mjs [regeln.mjs] [teileordner] [--gelenke]
 *
 * Ergebnis in ausgabe/:
 *   teile-einzel/<pose>.png   jede Pose in voller Groesse - fuer die Abnahme
 *   teile-posen.png           alle Posen nebeneinander
 *
 * Mit --gelenke werden die Drehpunkte eingezeichnet. Das ist der schnellste
 * Weg zu sehen, ob ein Gelenk am falschen Fleck sitzt: Dreht ein Teil um
 * einen Punkt ausserhalb seines Ansatzes, wandert es sichtbar weg.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { teileLaden, figurSvg, PROBEPOSEN } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const AUS = ORT + "ausgabe";

// Vorgabe: die Anstoss-Vorlage. Andere Vorlage = anderes Regel-/Gelenkmodul.
const VORGABE = {
  bau: "kunst/vorlage/regeln-anstoss.mjs",
  teile: "teile-anstoss",
};

async function main() {
  const zeigeGelenke = process.argv.includes("--gelenke");
  // Randbreite einstellbar: --rand 0 zeigt die nackten Teile, und nur so
  // laesst sich beurteilen, ob die Gelenkteilung stimmt.
  const randArg = process.argv.find((a) => a.startsWith("--rand="));
  const rand = randArg ? Number(randArg.split("=")[1]) : 9;
  const argumente = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const bauDatei = ORT + (argumente[0] ?? VORGABE.bau);
  const teileOrdner = argumente[1] ?? VORGABE.teile;

  const bau = await import(pathToFileURL(bauDatei).href);
  const BREITE = bau.BILD.breite, HOEHE = bau.BILD.hoehe;

  /**
   * Zeichenflaeche aus den Teilen messen statt vorgeben.
   *
   * Gemessen wird durch Rendern, nicht durch Rechnen: Ein uebernommenes
   * Teil steckt in einer <g transform>-Huelle, und die Begrenzung von Hand
   * nachzurechnen hiesse, einen SVG-Transformationsstapel nachzubauen.
   * Der Deckkanal des gerenderten Teils sagt es genauer.
   */
  const rahmenMessen = async (verzeichnis, namen, luft) => {
    let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
    for (const name of namen) {
      const datei = `${ORT}${verzeichnis.replace(/^(\.\/)?kunst\//, "kunst/")}/${name}.svg`;
      let roh;
      try { roh = await readFile(datei, "utf8"); } catch { continue; }
      const png = new Resvg(roh, { fitTo: { mode: "original" } }).render();
      const { data, info } = await sharp(png.asPng()).ensureAlpha().raw()
        .toBuffer({ resolveWithObject: true });
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          if (data[(y * info.width + x) * 4 + 3] > 8) {
            if (x < xi) xi = x; if (x > xa) xa = x;
            if (y < yi) yi = y; if (y > ya) ya = y;
          }
        }
      }
    }
    if (!Number.isFinite(xi)) return null;
    return {
      x: Math.floor(xi - luft), y: Math.floor(yi - luft),
      breite: Math.ceil(xa - xi + 2 * luft), hoehe: Math.ceil(ya - yi + 2 * luft),
    };
  };

  await mkdir(`${AUS}/teile-einzel`, { recursive: true });
  const teile = await teileLaden(teileOrdner, bau.REIHENFOLGE);

  // Luft fuer Bewegung: Beim Drehen schwingen Gliedmassen ueber die
  // Ruhebegrenzung hinaus, und der Sticker-Rand braucht seine halbe Breite.
  const rahmen = (await rahmenMessen(teileOrdner, bau.REIHENFOLGE, 75))
    ?? { x: 0, y: 0, breite: BREITE, hoehe: HOEHE };

  const bilder = [];
  for (const [name, pose] of Object.entries(PROBEPOSEN)) {
    const svg = figurSvg(teile, pose, bau,
      { breite: BREITE, hoehe: HOEHE, zeigeGelenke, rand, rahmen });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: rahmen.breite } })
      .render().asPng();
    await writeFile(`${AUS}/teile-einzel/${name}.png`, png);
    bilder.push({ name, png });
  }

  await sharp({
    create: {
      width: rahmen.breite * bilder.length, height: rahmen.hoehe, channels: 4,
      background: { r: 243, g: 244, b: 246, alpha: 1 },
    },
  })
    .composite(bilder.map((b, i) => ({ input: b.png, left: i * rahmen.breite, top: 0 })))
    .png()
    .toFile(`${AUS}/teile-posen.png`);

  console.log(`ok: ${bilder.length} Posen (${bilder.map((b) => b.name).join(", ")})`);
  console.log(`    ausgabe/teile-einzel/   Abnahme in voller Groesse`);
  console.log(`    ausgabe/teile-posen.png alle nebeneinander`);
  if (!zeigeGelenke) console.log(`    Tipp: --gelenke zeichnet die Drehpunkte ein`);
}

main().catch((e) => { console.error(e); process.exit(1); });
