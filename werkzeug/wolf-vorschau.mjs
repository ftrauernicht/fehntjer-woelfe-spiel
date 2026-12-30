/**
 * Rendert den Laufzyklus und die Einzelposen zur Begutachtung.
 *
 *   node werkzeug/wolf-vorschau.mjs [bilderzahl]
 *
 * Erzeugt in ausgabe/:
 *   einzel/lauf-00.png ...   jedes Bild in voller Groesse - fuer die Abnahme
 *   lauf-streifen.png        alle Bilder nebeneinander - fuer den Rhythmus
 *   lauf.webp                bewegt, damit man das Zappeln sieht
 *   posen.png                Stehen, Absprung, Steigen, Scheitel, Fallen
 *
 * Die Trennung ist Absicht: Der Markenleitfaden verlangt die Abnahme am
 * EINZELBILD in voller Groesse. Ein Streifen taugt fuer den Rhythmus, nicht
 * fuer die Frage, ob der Wolf drei Ohren hat.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { wolfSvg } from "../kunst/wolf.mjs";
import { laufBilder, stehPose, sprungPose } from "../kunst/laufzyklus.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const AUS = ORT + "ausgabe";

const BREITE = 400;   // Vorschaugroesse. Die Figur ist Vektor - das ist frei.
const HOEHE = 480;

const png = (svg) =>
  new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();

const malen = (pose) => png(wolfSvg(pose, { breite: BREITE, hoehe: HOEHE }));

/** Legt Bilder nebeneinander, mit hellem Grund und Trennlinien. */
async function streifen(bilder, datei, spalten = bilder.length) {
  const zeilen = Math.ceil(bilder.length / spalten);
  const b = BREITE, h = HOEHE;
  const teile = bilder.map((buf, i) => ({
    input: buf,
    left: (i % spalten) * b,
    top: Math.floor(i / spalten) * h,
  }));
  await sharp({
    create: {
      width: b * spalten, height: h * zeilen, channels: 4,
      background: { r: 243, g: 244, b: 246, alpha: 1 },
    },
  }).composite(teile).png().toFile(datei);
}

async function main() {
  const anzahl = Number(process.argv[2] ?? 8);
  await mkdir(AUS + "/einzel", { recursive: true });

  // --- Laufzyklus ---
  const posen = laufBilder(anzahl);
  const bilder = posen.map(malen);

  for (const [i, buf] of bilder.entries()) {
    await writeFile(`${AUS}/einzel/lauf-${String(i).padStart(2, "0")}.png`, buf);
  }
  await streifen(bilder, `${AUS}/lauf-streifen.png`);

  // Bewegt: senkrecht stapeln, dann als Rohdaten mit Seitenhoehe ausgeben.
  // sharp erkennt Einzelbilder nur an pageHeight - ein PNG-Puffer traegt
  // diese Angabe nicht, deshalb der Umweg ueber raw(). Bei sharp 0.35 steht
  // pageHeight IN raw; daneben wird es still uebergangen, und heraus kam ein
  // einziges langes Bild statt einer Bewegung.
  try {
    const stapel = await sharp({
      create: { width: BREITE, height: HOEHE * bilder.length, channels: 4,
                background: { r: 243, g: 244, b: 246, alpha: 255 } },
    })
      .composite(bilder.map((input, i) => ({ input, left: 0, top: i * HOEHE })))
      .raw()
      .toBuffer();

    await sharp(stapel, {
      raw: { width: BREITE, height: HOEHE * bilder.length, channels: 4, pageHeight: HOEHE },
    })
      .webp({ loop: 0, delay: Math.round(620 / anzahl), quality: 92 })
      .toFile(`${AUS}/lauf.webp`);
  } catch (e) {
    // Die Bewegtvorschau ist Komfort. Die Abnahme passiert an den
    // Einzelbildern - ein Fehler hier darf den Lauf nicht abbrechen.
    console.warn(`  (keine Bewegtvorschau: ${e.message})`);
  }

  // --- Einzelposen ---
  const einzel = [
    ["stehen", stehPose(0)],
    ["absprung", sprungPose("absprung")],
    ["steigen", sprungPose("steigen")],
    ["scheitel", sprungPose("scheitel")],
    ["fallen", sprungPose("fallen")],
  ];
  const einzelBilder = [];
  for (const [name, pose] of einzel) {
    const buf = malen(pose);
    await writeFile(`${AUS}/einzel/${name}.png`, buf);
    einzelBilder.push(buf);
  }
  await streifen(einzelBilder, `${AUS}/posen.png`);

  console.log(`ok: ${anzahl} Laufbilder, ${einzel.length} Einzelposen`);
  console.log(`    ausgabe/einzel/           Abnahme in voller Groesse`);
  console.log(`    ausgabe/lauf-streifen.png Rhythmus`);
  console.log(`    ausgabe/lauf.webp         Bewegung`);
}

main().catch((e) => { console.error(e); process.exit(1); });
