#!/usr/bin/env node
/**
 * STIMMEN DIE AUSGELIEFERTEN BILDER MIT DEN GEBAUTEN UEBEREIN? (ADR 0056)
 *
 * Gebaut wird weiter als PNG (die Werkzeuge lesen es), ausgeliefert als WebP.
 * Hier steht, was dabei verloren geht:
 *
 *   verlustfrei   jedes WebP mit PNG-Zwilling (Wolf, Fanshop-Karten, Hintergruende):
 *                 muss BIT FUER BIT gleich sein, auch die Farbe unter durchsichtigen
 *                 Pixeln (die liest der Fanshop beim Umfaerben).
 *   kulisse       die Kulissenpakete (WebP, Qualitaet KULISSE_QUALITAET) gegen die
 *                 Teile aus kulisse.png: PSNR und groesste Abweichung je Teil, dazu
 *                 je Teil ein Vergleichsbild in voller Groesse
 *                 ausgabe/vergleich-kulisse/<paket>-<teil>.png:
 *                 links PNG, Mitte WebP, rechts der Unterschied mal 8.
 *
 * Exit 1, wenn ein verlustfreies Bild abweicht. Die Vergleichsbilder ansehen -
 * EINZELN und gross; die Zahlen sagen nur, wo man zuerst hinschaut.
 *
 *   node werkzeug/bilder-vergleichen.mjs [--ohne-bilder]
 */
import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ATLAS = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));
const AUS = fileURLToPath(new URL("../ausgabe/vergleich-kulisse/", import.meta.url));
const MIT_BILDERN = !process.argv.includes("--ohne-bilder");
const roh = async (datei) => sharp(datei).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

let rot = 0;

// --- verlustfrei --------------------------------------------------------------
const zwillinge = readdirSync(ATLAS).filter((d) => d.endsWith(".webp") && readdirSync(ATLAS).includes(d.replace(/\.webp$/, ".png"))
  && !d.startsWith("kulisse-"));
/**
 * Der Wolf und seine Fanshop-Karten muessen auch unter Alpha 0 gleich sein. Bei
 * neun Zierbildern laesst libwebp dort trotz exact andere Farben stehen
 * (gemessen am 24.12.2026) - unsichtbar, denn Phaser laedt vorgemischt und
 * multipliziert sie mit 0. Fuer sie zaehlt, was man sieht.
 */
const STRENG = (d) => /^wolf/.test(d);
let gleich = 0, sichtbarGleich = 0;
for (const d of zwillinge) {
  const [a, b] = await Promise.all([roh(join(ATLAS, d.replace(/\.webp$/, ".png"))), roh(join(ATLAS, d))]);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height) { console.log(`  ROT    ${d}: andere Groesse`); rot++; continue; }
  if (a.data.equals(b.data)) { gleich++; continue; }
  let sichtbar = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if (a.data[i + 3] !== b.data[i + 3]) sichtbar++;
    else if (a.data[i + 3] > 0 && (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2])) sichtbar++;
  }
  if (sichtbar === 0 && !STRENG(d)) { sichtbarGleich++; continue; }
  console.log(`  ROT    ${d}: ${sichtbar} sichtbare Pixel anders${STRENG(d) ? " (oder unter Alpha 0 - beim Wolf zaehlt auch das)" : ""}`); rot++;
}
console.log(`verlustfrei: ${gleich} von ${zwillinge.length} WebP bitgleich mit ihrem PNG (RGBA, auch unter Alpha 0), `
  + `${sichtbarGleich} in jedem sichtbaren Pixel gleich`);

// --- kulisse --------------------------------------------------------------------
const ganz = JSON.parse(readFileSync(join(ATLAS, "kulisse.json"), "utf8")).frames;
const quelle = await roh(join(ATLAS, "kulisse.png"));
const ausschnitt = (bild, f) => {
  const { width: B } = bild.info; const out = Buffer.alloc(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) bild.data.copy(out, y * f.w * 4, ((f.y + y) * B + f.x) * 4, ((f.y + y) * B + f.x + f.w) * 4);
  return out;
};
/** Vorgemischt verglichen: Unter durchsichtigen Pixeln darf die Farbe frei sein, man sieht sie nie. */
function messen(a, b) {
  let summe = 0, groesste = 0, n = 0;
  for (let i = 0; i < a.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      const d = Math.abs((a[i + k] * a[i + 3]) / 255 - (b[i + k] * b[i + 3]) / 255);
      summe += d * d; groesste = Math.max(groesste, d); n++;
    }
    const d = Math.abs(a[i + 3] - b[i + 3]); summe += d * d; groesste = Math.max(groesste, d); n++;
  }
  const mse = summe / n;
  return { psnr: mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse), groesste: Math.round(groesste) };
}

if (MIT_BILDERN) { rmSync(AUS, { recursive: true, force: true }); mkdirSync(AUS, { recursive: true }); }
const zeilen = [];
for (const d of readdirSync(ATLAS).filter((x) => /^kulisse-.+\.json$/.test(x) && x !== "kulisse-teile.json")) {
  const paket = d.slice(8, -5);
  const j = JSON.parse(readFileSync(join(ATLAS, d), "utf8"));
  const blatt = await roh(join(ATLAS, j.meta.image));
  for (const [teil, { frame: f }] of Object.entries(j.frames)) {
    const a = ausschnitt(quelle, ganz[teil].frame), b = ausschnitt(blatt, f);
    zeilen.push({ paket, teil, ...messen(a, b), px: f.w * f.h });
    if (!MIT_BILDERN) continue;
    const diff = Buffer.alloc(a.length);
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.max(...[0, 1, 2, 3].map((k) => Math.abs(a[i + k] - b[i + k]))) * 8;
      diff[i] = diff[i + 1] = diff[i + 2] = Math.min(255, d); diff[i + 3] = 255;
    }
    const opt = { raw: { width: f.w, height: f.h, channels: 4 } };
    await sharp({ create: { width: f.w * 3 + 16, height: f.h, channels: 4, background: { r: 143, g: 197, b: 232, alpha: 1 } } })
      .composite([{ input: a, ...opt, left: 0, top: 0 }, { input: b, ...opt, left: f.w + 8, top: 0 }, { input: diff, ...opt, left: 2 * f.w + 16, top: 0 }])
      .png().toFile(join(AUS, `${paket}-${teil}.png`));
  }
}
zeilen.sort((x, y) => x.psnr - y.psnr);
console.log(`kulisse: ${zeilen.length} Teile, vorgemischt verglichen (PSNR dB, groesste Abweichung 0-255). Die zehn schwaechsten:`);
for (const z of zeilen.slice(0, 10)) console.log(`  ${`${z.paket}/${z.teil}`.padEnd(30)} ${z.psnr.toFixed(1).padStart(5)} dB  max ${String(z.groesste).padStart(3)}`);
const mittel = zeilen.reduce((s, z) => s + z.psnr * z.px, 0) / zeilen.reduce((s, z) => s + z.px, 0);
console.log(`  flaechengewichtet im Mittel ${mittel.toFixed(1)} dB${MIT_BILDERN ? `; Vergleichsbilder in ${AUS}` : ""}`);
process.exit(rot ? 1 : 0);
