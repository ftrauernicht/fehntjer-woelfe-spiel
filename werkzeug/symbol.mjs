/**
 * Das App-Symbol fuer den Home-Bildschirm und das Manifest dazu.
 *
 * Der Wolf in Ruhestellung, aus demselben Rig wie der Atlas (kunst/figur-teile.mjs),
 * nur in der Groesse des Symbols gerendert statt hochgezogen - so bleibt er scharf.
 * Grund ist Vereinsrot. Ergebnis landet neben dem Atlas in ausgabe/atlas/, das
 * Vite als oeffentliches Verzeichnis ausliefert:
 *
 *   symbol-180.png   apple-touch-icon (iPhone, iPad)
 *   symbol-192.png   Android
 *   symbol-512.png   Android, Startbild
 *   manifest.webmanifest
 *   link-vorschau.png  Bild fuer geteilte Links (og:image), eingecheckt unter docs/,
 *                      gemacht mit werkzeug/link-vorschau.mjs; hier nur hineinkopiert
 *
 * Aufruf: node werkzeug/symbol.mjs (laeuft mit `npm run atlas` mit).
 */
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { poseBei } from "../kunst/animation.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

// fileURLToPath statt pathname: gilt unter Windows UND Linux (Bau im Container, ADR 0054).
const ZIEL = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));
/** Derselbe Ausschnitt wie im Atlas (werkzeug/atlas.mjs). */
const AUSSCHNITT = { x: -40, y: -71, breite: 666, hoehe: 899 };
const VEREINSROT = "#BF0B02";
/** So viel der Kante nimmt der Wolf ein: Android schneidet Symbole rund oder abgerundet zu. */
const FUELLE = 0.74;

const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
const svg = figurSvg(teile, poseBei(ANIMATIONEN.idle, 0), BAU, {
  breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe, hintergrund: "none", rahmen: AUSSCHNITT,
});
await mkdir(ZIEL, { recursive: true });

for (const kante of [180, 192, 512]) {
  const roh = new Resvg(svg, { fitTo: { mode: "height", value: kante * 2 } }).render().asPng();
  const wolf = await sharp(roh).trim().resize({ height: Math.round(kante * FUELLE) }).toBuffer();
  await sharp({ create: { width: kante, height: kante, channels: 4, background: VEREINSROT } })
    .composite([{ input: wolf, gravity: "center" }]).png().toFile(`${ZIEL}symbol-${kante}.png`);
}

// Pfade relativ zum Manifest, damit das Spiel auch in einem Unterordner laeuft (base "./").
// `id`: woran der Browser die installierte App wiedererkennt (ADR 0079), fest statt aus start_url abgeleitet.
const manifest = {
  id: "./",
  name: "Fehntjer Wölfe",
  short_name: "Wölfe",
  lang: "de",
  start_url: "./",
  scope: "./",
  display: "fullscreen",
  orientation: "landscape",
  background_color: "#10243a",
  theme_color: VEREINSROT,
  icons: [
    { src: "symbol-192.png", sizes: "192x192", type: "image/png" },
    { src: "symbol-512.png", sizes: "512x512", type: "image/png" },
  ],
};
await writeFile(`${ZIEL}manifest.webmanifest`, JSON.stringify(manifest, null, 2) + "\n");
await copyFile(fileURLToPath(new URL("../docs/link-vorschau.png", import.meta.url)), `${ZIEL}link-vorschau.png`);
console.log("symbol: 3 Bilder, manifest.webmanifest und link-vorschau.png in ausgabe/atlas/");
