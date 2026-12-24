#!/usr/bin/env node
/**
 * DAS VORSCHAUBILD FUER GITHUB (Social Preview, 1280x640).
 *
 *   node werkzeug/vorschau-bild.mjs [--pose jubel] [--zeit 0.5]
 *   -> docs/social-preview.png
 *
 * Hochgeladen wird es NICHT automatisch: GitHub hat dafuer keine
 * Schnittstelle. Von Hand unter Settings -> General -> Social preview.
 *
 * ## Woher das Layout stammt
 *
 * Dieselbe Karte wie bei den anderen oeffentlichen Repos des Eigentuemers
 * (ausgemessen in fehntjer-woelfe/scripts/social-banner.mjs, siehe
 * wissen/2026-12-24-stil-der-oeffentlichen-repos.md): Papiergrund, Titel in
 * Serifenschrift, kurzer Akzentbalken, Beschreibung, Metazeile, Haarlinie,
 * Fusszeile mit Name und Rolle. Zwei Abweichungen, beide gewollt:
 *
 *   - Akzent und Schrift in den Vereinsfarben (Vereinsrot statt Terrakotta,
 *     Tiefschwarz statt Braunschwarz) - das Spiel traegt die Marke.
 *   - Rechts steht der Wolf. Er kommt aus demselben Rig wie Atlas und
 *     App-Symbol (kunst/figur-teile.mjs), nicht aus einem Bildgenerator
 *     (ADR 0001) - und darum mit blauen Augen und Pfoten, wie er sein muss.
 *
 * ## Schriften
 *
 * Source Serif 4 und Source Sans 3 (SIL Open Font License 1.1), dieselben
 * Dateien und Pruefsummen wie im Website-Repo. Sie werden beim ersten Lauf
 * von Google Fonts geholt und in ausgabe/.schriften/ abgelegt (nicht
 * eingecheckt). Passt eine Pruefsumme nicht, bricht der Lauf ab: ein Bild aus
 * unbekannten Bytes waere schlimmer als keins.
 */
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { poseBei } from "../kunst/animation.mjs";

const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const SCHRIFTEN = join(WURZEL, "ausgabe", ".schriften");
const ZIEL = join(WURZEL, "docs", "social-preview.png");

const arg = (name, vor) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : vor; };
const POSE = arg("--pose", "idle");
const ZEIT = Number(arg("--zeit", 0));
if (!ANIMATIONEN[POSE]) { console.error(`Keine Animation "${POSE}". Da sind: ${Object.keys(ANIMATIONEN).join(", ")}`); process.exit(2); }

const BILD = {
  titel: "fehntjer-woelfe-spiel",
  beschreibung: "Jump’n’Run im Browser mit dem Maskottchen der Fehntjer Wölfe",
  meta: ["Phaser 4", "TypeScript strict", "offline zuerst", "ohne Werbung"],
  name: "Frank Trauernicht",
  rolle: "Senior Software Engineer",
};

/** Masse aus der Vorlage; der Titel ist kleiner, weil rechts der Wolf steht. */
const L = {
  breite: 1280, hoehe: 640, links: 90, rechts: 1190,
  grund: "#fbf8f3", tinte: "#18181b", leise: "#6d6152", linie: "#e6dccd",
  akzent: "#bf0b02",
  titelGrundlinie: 235, titelGroesse: 72,
  balkenY: 267, balkenB: 65, balkenH: 5,
  textGrundlinie: 345, textGroesse: 30, textZeile: 40, textBreite: 700,
  metaGrundlinie: 385, metaGroesse: 20,
  linieY: 548, fussGrundlinie: 601, fussGroesse: 26, rolleGroesse: 21,
  /** Der Wolf steht auf der Haarlinie, rechtsbuendig am Rand. */
  wolfHoehe: 470, wolfFussY: 556,
};

/** Reihenfolge zaehlt: resvg nimmt sonst die zuerst geladene Familie fuer alles (im Website-Repo nachgemessen). */
const SCHRIFT_DATEIEN = [
  { name: "SourceSans3-Regular.ttf",
    url: "https://fonts.gstatic.com/s/sourcesans3/v20/nwpBtKy2OAdR1K-IwhWudF-R9QMylBJAV3Bo8Ky462EK9C4.ttf",
    sha256: "e9b8d60552f5d7f73db07edd970b6b5fe314675419679bc6b217a4a07162eb7d" },
  { name: "SourceSerif4-Regular.ttf",
    url: "https://fonts.gstatic.com/s/sourceserif4/v15/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjihdqnhtdCw.ttf",
    sha256: "f157efa574855765c1eeb036dbd07724e27823fe82797dc1d0239dc2b24ddace" },
  { name: "SourceSerif4-Bold.ttf",
    url: "https://fonts.gstatic.com/s/sourceserif4/v15/vEFy2_tTDB4M7-auWDN0ahZJW3IX2ih5nk3AucvUHf6OAVIJmeUDygwjivBtnhtdCw.ttf",
    sha256: "2c0a2d73b0a1cef20ace0239e60ca5529f5e272cf522b67272ce02f7557a501d" },
];

const summe = (b) => createHash("sha256").update(b).digest("hex");

async function schriftenBereit() {
  await mkdir(SCHRIFTEN, { recursive: true });
  for (const { name, url, sha256 } of SCHRIFT_DATEIEN) {
    const datei = join(SCHRIFTEN, name);
    try { if (summe(await readFile(datei)) === sha256) continue; } catch { /* noch nicht da */ }
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Schrift ${name} nicht ladbar: HTTP ${r.status}`);
    const bytes = Buffer.from(await r.arrayBuffer());
    if (summe(bytes) !== sha256)
      throw new Error(`Schrift ${name}: Pruefsumme weicht ab (erwartet ${sha256}, erhalten ${summe(bytes)})`);
    // Erst daneben schreiben, dann umbenennen: kein halber Download im Zwischenspeicher.
    await writeFile(`${datei}.${process.pid}.teil`, bytes);
    await rename(`${datei}.${process.pid}.teil`, datei);
  }
  return SCHRIFT_DATEIEN.map(({ name }) => join(SCHRIFTEN, name));
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Grober Umbruch ueber die mittlere Zeichenbreite - das Ergebnis wird ohnehin angesehen. */
function umbrechen(text, groesse, breite) {
  const max = Math.floor(breite / (groesse * 0.5));
  const zeilen = []; let z = "";
  for (const w of text.split(" ")) {
    const neu = z ? `${z} ${w}` : w;
    if (neu.length > max && z) { zeilen.push(z); z = w; } else z = neu;
  }
  if (z) zeilen.push(z);
  return zeilen;
}

function kartenSvg() {
  const zeilen = umbrechen(BILD.beschreibung, L.textGroesse, L.textBreite);
  const versatz = (zeilen.length - 1) * L.textZeile;
  const text = zeilen.map((z, i) => `<text x="${L.links}" y="${L.textGrundlinie + i * L.textZeile}" `
    + `font-family="Source Sans 3" font-size="${L.textGroesse}" fill="${L.tinte}">${esc(z)}</text>`).join("\n  ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L.breite}" height="${L.hoehe}" viewBox="0 0 ${L.breite} ${L.hoehe}">
  <rect width="${L.breite}" height="${L.hoehe}" fill="${L.grund}"/>
  <text x="${L.links}" y="${L.titelGrundlinie}" font-family="Source Serif 4" font-size="${L.titelGroesse}" fill="${L.tinte}">${esc(BILD.titel)}</text>
  <rect x="${L.links}" y="${L.balkenY}" width="${L.balkenB}" height="${L.balkenH}" fill="${L.akzent}"/>
  ${text}
  <text x="${L.links}" y="${L.metaGrundlinie + versatz}" font-family="Source Sans 3" font-size="${L.metaGroesse}" fill="${L.leise}">${esc(BILD.meta.join("   ·   "))}</text>
  <rect x="${L.links}" y="${L.linieY}" width="${L.rechts - L.links}" height="1" fill="${L.linie}"/>
  <text x="${L.links}" y="${L.fussGrundlinie}" font-family="Source Serif 4" font-weight="700" font-size="${L.fussGroesse}" fill="${L.tinte}">${esc(BILD.name)}</text>
  <text x="${L.rechts}" y="${L.fussGrundlinie}" text-anchor="end" font-family="Source Sans 3" font-size="${L.rolleGroesse}" fill="${L.leise}">${esc(BILD.rolle)}</text>
</svg>`;
}

/** Derselbe Ausschnitt wie im Atlas (werkzeug/atlas.mjs) und im App-Symbol. */
const AUSSCHNITT = { x: -40, y: -71, breite: 666, hoehe: 899 };

async function wolfPng() {
  const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
  const anim = ANIMATIONEN[POSE];
  const svg = figurSvg(teile, poseBei(anim, ZEIT * anim.dauer), BAU, {
    breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe, hintergrund: "none", rahmen: AUSSCHNITT,
  });
  // Doppelt so gross gerendert und dann verkleinert, wie beim Symbol: so bleibt die Kante sauber.
  const roh = new Resvg(svg, { fitTo: { mode: "height", value: L.wolfHoehe * 2 } }).render().asPng();
  return sharp(roh).trim().resize({ height: L.wolfHoehe }).png().toBuffer({ resolveWithObject: true });
}

const schriften = await schriftenBereit();
const karte = new Resvg(kartenSvg(), {
  fitTo: { mode: "width", value: L.breite }, font: { fontFiles: schriften, loadSystemFonts: false },
}).render().asPng();
const { data: wolf, info } = await wolfPng();
await mkdir(join(WURZEL, "docs"), { recursive: true });
await sharp(karte)
  .composite([{ input: wolf, left: L.rechts - info.width, top: L.wolfFussY - info.height }])
  .png({ compressionLevel: 9 }).toFile(ZIEL);
console.log(`${L.breite}x${L.hoehe}, Wolf "${POSE}" bei ${ZEIT} (${info.width}x${info.height}) -> docs/social-preview.png`);
console.log("Hochladen von Hand: Settings -> General -> Social preview");
