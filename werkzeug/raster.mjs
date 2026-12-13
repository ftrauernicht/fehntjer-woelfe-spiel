/**
 * Legt ein beschriftetes Koordinatenraster ueber ein Bild.
 *
 * Schnittregeln und Gelenke werden in Bildkoordinaten angegeben. Die zu
 * schaetzen kostet Durchlaeufe; sie abzulesen kostet einen Blick. Genau
 * dieses Schaetzen hat bei den Gliedmassen vier falsche Vorzeichen erzeugt.
 *
 * Aufruf: node werkzeug/raster.mjs <bild> [schritt]
 */
import { createRequire } from "node:module";
import { basename, extname } from "node:path";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const [, , quelle, schrittArg] = process.argv;
if (!quelle) { console.error("Aufruf: node werkzeug/raster.mjs <bild> [schritt]"); process.exit(1); }
const schritt = Number(schrittArg ?? 50);

const bild = sharp(quelle);
const { width: w, height: h } = await bild.metadata();

const teile = [`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`];
for (let x = schritt; x < w; x += schritt) {
  const dick = x % (schritt * 2) === 0;
  teile.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#FF00FF" `
    + `stroke-width="${dick ? 1.2 : 0.5}" opacity="${dick ? 0.75 : 0.4}"/>`);
  if (dick) teile.push(`<text x="${x + 2}" y="12" font-family="monospace" `
    + `font-size="11" fill="#FF00FF">${x}</text>`);
}
for (let y = schritt; y < h; y += schritt) {
  const dick = y % (schritt * 2) === 0;
  teile.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#00AAAA" `
    + `stroke-width="${dick ? 1.2 : 0.5}" opacity="${dick ? 0.75 : 0.4}"/>`);
  if (dick) teile.push(`<text x="2" y="${y - 2}" font-family="monospace" `
    + `font-size="11" fill="#008888">${y}</text>`);
}
teile.push("</svg>");

const ziel = `ausgabe/raster-${basename(quelle, extname(quelle))}.png`;
await sharp({ create: { width: w, height: h, channels: 4,
    background: { r: 255, g: 255, b: 255, alpha: 1 } } })
  .composite([{ input: await bild.png().toBuffer() },
              { input: Buffer.from(teile.join("")) }])
  .png().toFile(ziel);
console.log(`ok: ${ziel}  ${w}x${h}, Raster alle ${schritt} px`);
