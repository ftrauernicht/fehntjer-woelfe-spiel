/**
 * ZEICHENHELFER fuer Teile, die gezeichnet statt generiert werden
 * (kunst/bruecke.mjs, kunst/dorf.mjs): schwarzer Umriss, weisser Stickersaum.
 * Alle Koordinaten in SPIELPIXELN, gerastert mit MASS.
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";

export const MASS = 4, UMRISS = 2.6, SAUM = 8.6;
export const WEISS = "#f3f4ef", SCHATTEN = "#c9d0d3", GRAU = "#9aa3a8", HOLZ = "#a08d76", HOLZ_DUNKEL = "#7c6a56", EISEN = "#59616a";
const ZIEL = new URL("./kulisse-teile/", import.meta.url);

/** Formen mit Umriss und Stickersaum: erst alle Saeume, dann je Form Umriss und Fuellung. */
export function teil(name, breite, hoehe, formen, obenauf = "") {
  const weg = (f) => (f.p ? `<path d="${f.p}" ` : `<rect x="${f.x}" y="${f.y}" width="${f.b}" height="${f.h}" rx="${f.r ?? 1.2}" `)
    + (f.dreh ? `transform="rotate(${f.dreh})" ` : "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${breite * MASS}" height="${hoehe * MASS}" viewBox="0 0 ${breite} ${hoehe}">`
    + formen.map((f) => `${weg(f)}fill="#fefefe" stroke="#fefefe" stroke-width="${SAUM}" stroke-linejoin="round"/>`).join("")
    + formen.map((f) => `${weg(f)}fill="${f.farbe}" stroke="#000" stroke-width="${UMRISS}" stroke-linejoin="round"/>` + (f.licht ?? "")).join("")
    + obenauf + `</svg>`;
  return sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));
}
/** Ein Balken von A nach B, d dick, mit Schattenkante unten. */
export function balken(ax, ay, bx, by, d, farbe = WEISS, schatten = SCHATTEN) {
  const l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l * d / 2, ny = (bx - ax) / l * d / 2;
  const P = (x, y) => `${x.toFixed(2)},${y.toFixed(2)}`;
  const s = ny >= 0 ? 1 : -1;
  return { p: `M${P(ax + nx, ay + ny)} L${P(bx + nx, by + ny)} L${P(bx - nx, by - ny)} L${P(ax - nx, ay - ny)} Z`, farbe,
    licht: `<path d="M${P(ax + s * nx * 0.55, ay + s * ny * 0.55)} L${P(bx + s * nx * 0.55, by + s * ny * 0.55)}" stroke="${schatten}" stroke-width="${d * 0.28}"/>` };
}
export const bolzen = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${EISEN}" stroke="#000" stroke-width="1.2"/>`;
