/**
 * DER GEGNERBALL - gezeichnet, nicht generiert.
 *
 *   node kunst/gegnerball.mjs     schreibt kunst/kulisse-teile/ball-gegner.png
 *   danach: npm run kulisse
 *
 * Der erzeugte Gegnerball hatte ein trauriges Gesicht. Kinder fanden das
 * verwirrend: Ein Ball, der traurig guckt, ist kein Gegner, sondern einer, der
 * einem leid tut (Rueckmeldung vom 23.12.2026). Darum ein Ball wie der eigene,
 * nur dunkel: schiefergrau mit dunkelblauen Flecken, ohne Gesicht. Groesse und
 * Sticker-Rand wie beim erzeugten, damit HOEHE_IN_KACHELN und der Kreiskoerper
 * gleich bleiben.
 */
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const B = 790, H = 786, M = [B / 2, H / 2], R = 352;
const GRAU = "#6b7684", GRAU_HELL = "#8590a0", BLAU = "#22406e", STRICH = "#18181b";

const [mx, my] = M;
const ecken = (x, y, r, w) => Array.from({ length: 5 }, (_, i) => {
  const a = ((w + i * 72 - 90) * Math.PI) / 180; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const pkt = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;
// Ein Fleck in der Mitte, fuenf rundherum, am Rand angeschnitten - wie ein echter Ball.
const mitte = ecken(mx, my, 92, 0);
const aussen = Array.from({ length: 5 }, (_, i) => {
  const a = ((i * 72 - 90) * Math.PI) / 180; return ecken(mx + 262 * Math.cos(a), my + 262 * Math.sin(a), 96, i * 72 + 36); });
const naehte = [];
for (let i = 0; i < 5; i++) {
  // Von jeder Ecke des Mittelflecks zur naechsten Ecke des Flecks dahinter.
  const nah = (liste, p) => liste.reduce((q, r) => Math.hypot(r[0] - p[0], r[1] - p[1]) < Math.hypot(q[0] - p[0], q[1] - p[1]) ? r : q);
  naehte.push(`M${pkt(mitte[i])} L${pkt(nah(aussen[i], mitte[i]))}`);
  // Zwischen zwei Nachbarflecken: die beiden naechsten Ecken verbinden, von der Mitte der Naht zum Rand.
  const [p, q] = aussen[i].flatMap((u) => aussen[(i + 1) % 5].map((v) => [u, v])).reduce((x, y) =>
    Math.hypot(y[0][0] - y[1][0], y[0][1] - y[1][1]) < Math.hypot(x[0][0] - x[1][0], x[0][1] - x[1][1]) ? y : x);
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w = Math.atan2(m[1] - my, m[0] - mx);
  naehte.push(`M${pkt(p)} L${pkt(q)} M${pkt(m)} L${pkt([mx + (R + 10) * Math.cos(w), my + (R + 10) * Math.sin(w)])}`);
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}">
  <defs><clipPath id="ball"><circle cx="${mx}" cy="${my}" r="${R}"/></clipPath>
    <radialGradient id="licht" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff" stop-opacity="0.18"/><stop offset="0.6" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.28"/></radialGradient></defs>
  <circle cx="${mx}" cy="${my}" r="${R + 36}" fill="#ffffff"/>
  <circle cx="${mx}" cy="${my}" r="${R}" fill="${GRAU}"/>
  <g clip-path="url(#ball)">
    ${[mitte, ...aussen].map((e) => `<polygon points="${e.map(pkt).join(" ")}" fill="${BLAU}" stroke="${STRICH}" stroke-width="9" stroke-linejoin="round"/>`).join("\n    ")}
    <path d="${naehte.join(" ")}" stroke="${STRICH}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="${mx}" cy="${my}" r="${R}" fill="url(#licht)"/>
    <ellipse cx="${mx - 205}" cy="${my - 120}" rx="34" ry="20" transform="rotate(-40 ${mx - 205} ${my - 120})" fill="${GRAU_HELL}" opacity="0.9"/>
  </g>
  <circle cx="${mx}" cy="${my}" r="${R}" fill="none" stroke="${STRICH}" stroke-width="14"/>
</svg>`;

const ziel = fileURLToPath(new URL("kulisse-teile/ball-gegner.png", import.meta.url));
await sharp(Buffer.from(svg)).png().toFile(ziel);
console.log(`  ball-gegner ${B}x${H} -> ${ziel}`);
