/**
 * DIE TEILE DES DORFS - gezeichnet, nicht generiert.
 *
 *   node kunst/dorf.mjs      schreibt kunst/kulisse-teile/<name>.png
 *   danach: npm run kulisse
 *
 * ERSTE FASSUNG: einfache Formen in den richtigen Massen, damit man das Level
 * spielen kann. Masse in Spielpixeln; die Hoehe steht noch einmal in
 * HOEHE_IN_KACHELN (regeln-kulisse.mjs).
 */
import { balken, bolzen, teil, EISEN, GRAU, HOLZ, HOLZ_DUNKEL, SCHATTEN, WEISS } from "./zeichnen.mjs";

const ROT = "#b5412f", GRUEN = "#3f6b4a", HEU = "#dcb65a", HEU_DUNKEL = "#b98f38", GLAS = "#bcdcea", TEER = "#2f2b2a";
const kreis = (x, y, r, farbe) => ({ p: `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`, farbe });
const rad = (x, y, r) => [kreis(x, y, r, TEER), kreis(x, y, r * 0.5, GRAU)];
const kasten = (x, y, b, h, farbe, r = 2) => ({ x, y, b, h, farbe, r });
const schrift = (x, y, g, text, farbe = "#18181b") =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${g}" text-anchor="middle" fill="${farbe}">${text}</text>`;

// Der Rumpf der Tjalk: flaches Deck, runder Bug und rundes Heck, Schwert an der Seite.
await teil("tjalk", 720, 110, [
  { p: "M6,7 H714 V40 Q706,88 640,105 H76 Q14,88 6,40 Z", farbe: TEER },
  kasten(6, 7, 708, 14, HOLZ), kasten(10, 25, 700, 9, GRUEN),
  { p: "M300,30 q58,-8 66,30 q-4,38 -40,40 q-30,-6 -26,-70 Z", farbe: HOLZ_DUNKEL }], bolzen(318, 40, 4));
// Der Heuwagen. Der Trecker steht rechts davor.
await teil("heuwagen", 312, 140, [
  ...rad(58, 114, 21), ...rad(254, 114, 21), balken(296, 104, 308, 104, 7, EISEN, EISEN),
  kasten(8, 84, 292, 16, HOLZ), kasten(8, 5, 292, 79, HEU, 8)],
  `<path d="M14,32 H294 M14,58 H294 M82,10 V80 M154,10 V80 M226,10 V80" stroke="${HEU_DUNKEL}" stroke-width="2.5"/>`);
await teil("trecker", 200, 150, [
  kasten(86, 56, 100, 48, GRUEN, 6), kasten(150, 22, 9, 36, EISEN), kasten(26, 8, 72, 60, GLAS, 5), kasten(20, 5, 84, 10, GRUEN),
  kasten(18, 64, 76, 40, GRUEN, 4), ...rad(48, 104, 41), ...rad(160, 122, 23)]);
await teil("einkaufswagen", 144, 72, [
  ...rad(30, 61, 7), ...rad(112, 61, 7), balken(16, 50, 128, 50, 6, GRAU, EISEN),
  { p: "M6,5 H138 L124,46 H22 Z", farbe: "#d5dade" }],
  `<path d="M12,17 H134 M17,29 H130 M34,7 L42,44 M62,7 V44 M90,7 V44 M116,7 L108,44" stroke="${GRAU}" stroke-width="2"/>`);
await teil("kasse", 240, 77, [
  kasten(7, 14, 226, 58, WEISS), kasten(7, 50, 226, 10, ROT), kasten(5, 5, 230, 11, TEER, 5)],
  `<path d="M52,10 l8,-3 v6 Z M122,10 l8,-3 v6 Z M192,10 l8,-3 v6 Z" fill="#fff"/>`);
await teil("tee", 44, 48, [kasten(7, 7, 30, 36, "#a8342a", 3), kasten(11, 16, 22, 15, WEISS, 1)], schrift(22, 27, 10, "TEE"));
await teil("kluntje", 44, 48, [{ p: "M8,18 L20,6 L37,13 L38,32 L24,43 L7,35 Z", farbe: "#f4f7f9" }],
  `<path d="M8,18 L22,23 L37,13 M22,23 L24,43" stroke="${GRAU}" stroke-width="1.6" fill="none"/>`);
await teil("sahne", 40, 48, [{ p: "M9,18 Q9,10 15,8 V5 H25 V8 Q31,10 31,18 V43 H9 Z", farbe: WEISS }, kasten(13, 5, 14, 5, "#3b78b5", 1)],
  `<path d="M13,28 H27" stroke="#3b78b5" stroke-width="5"/>`);
await teil("bosselkugel", 40, 40, [kreis(20, 20, 15, "#7a4a2a")],
  `<path d="M9,14 Q20,24 31,14 M12,28 Q20,20 28,28" stroke="#4e2d18" stroke-width="2.2" fill="none"/>`);
// Der Lieferwagen von vorn. Erfundener Laden (ADR 0003).
await teil("lieferwagen", 130, 144, [
  ...[[14, 112], [96, 112]].map(([x, y]) => kasten(x, y, 20, 27, TEER, 4)),
  { p: "M14,14 Q14,6 24,6 H106 Q116,6 116,14 L124,74 V122 H6 V74 Z", farbe: ROT },
  { p: "M22,26 H108 L113,68 H17 Z", farbe: GLAS }, kasten(34, 92, 62, 14, EISEN), kreis(20, 94, 8, "#fff3c0"), kreis(110, 94, 8, "#fff3c0")],
  schrift(65, 21, 12, "FEHN-MARKT", "#fff"));
console.log("zehn Teile gezeichnet - jetzt npm run kulisse");
