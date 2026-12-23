/**
 * DIE TEILE DES HAFENS - gezeichnet, nicht generiert.
 *
 *   node kunst/hafen.mjs     schreibt kunst/kulisse-teile/<name>.png
 *   danach: npm run kulisse
 *
 * Masse in Spielpixeln; die Hoehe steht noch einmal in HOEHE_IN_KACHELN
 * (regeln-kulisse.mjs). Getragen wird auf der OBERKANTE des Bilds, darum sind
 * Masten, Seile und Fahnen kein Teil dieser Bilder.
 */
import { bolzen, teil, GRAU, HOLZ, HOLZ_DUNKEL, WEISS } from "./zeichnen.mjs";

const ROT = "#b5412f", BLAU = "#2f6690", GELB = "#e2b844", NETZ = "#4f7f86", HAUT = "#eac3a2", SCHWARZ = "#232326";
const kasten = (x, y, b, h, farbe, r = 2) => ({ x, y, b, h, farbe, r });
const strich = (p, farbe = "#000", d = 2) => `<path d="${p}" stroke="${farbe}" stroke-width="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const maschen = (x0, x1, y0, y1) => { let p = "";
  for (let x = x0; x <= x1; x += 12) p += `M${x},${y0} L${x - 6},${y1} M${x - 6},${y0} L${x},${y1} `; return strich(p, "#2e5358", 1.6); };

// Die Baumkurre: ein Stahlrohr mit Kufen, darunter das geraffte Netz.
await teil("kurre", 148, 92, [
  { p: "M22,18 H126 Q122,62 96,80 Q74,90 52,80 Q26,62 22,18 Z", farbe: NETZ },
  { p: "M8,16 H24 V40 Q16,48 8,40 Z", farbe: GRAU }, { p: "M124,16 H140 V40 Q132,48 124,40 Z", farbe: GRAU }, kasten(5, 5, 138, 14, GRAU, 6)],
  maschen(44, 110, 24, 60));
// Krabbenkisten am Haken.
await teil("krankiste", 144, 62, [kasten(5, 5, 134, 10, HOLZ), kasten(12, 15, 58, 42, BLAU, 3), kasten(74, 15, 58, 42, BLAU, 3)],
  strich("M20,28 H62 M20,42 H62 M82,28 H124 M82,42 H124", "#1d4566", 4));
await teil("fischkisten", 120, 78, [kasten(5, 41, 54, 32, BLAU, 3), kasten(61, 41, 54, 32, BLAU, 3), kasten(5, 5, 110, 8, HOLZ), kasten(8, 12, 50, 29, GELB, 3), kasten(62, 12, 50, 29, BLAU, 3)],
  strich("M14,24 H52 M14,54 H50 M70,54 H106 M70,24 H104", "#00000055", 4));
// Der grosse Kutter fuer die Ausfahrt: Rumpf, Steuerhaus, Ausguck, Kiste an Deck.
await teil("korso-rumpf", 768, 150, [
  { p: "M8,14 H760 Q744,84 700,145 H60 Q18,84 8,14 Z", farbe: BLAU }, { p: "M26,62 H748 L744,78 H32 Z", farbe: WEISS }, kasten(5, 5, 758, 13, HOLZ)],
  [60, 180, 300, 420, 540, 660].map((x) => `<circle cx="${x}" cy="40" r="9" fill="${SCHWARZ}" stroke="${WEISS}" stroke-width="3"/>`).join("") + strich("M40,108 H724", ROT, 12));
await teil("korso-haus", 192, 136, [kasten(14, 16, 164, 115, WEISS, 3), kasten(5, 5, 182, 14, ROT, 4)],
  [26, 76, 126].map((x) => `<rect x="${x}" y="32" width="40" height="34" rx="4" fill="#bfe0ea" stroke="#000" stroke-width="2.4"/>`).join("") + strich("M18,90 H174", "#c9d0d3", 5));
await teil("korso-ausguck", 108, 40, [{ p: "M12,14 H96 L86,35 H22 Z", farbe: HOLZ }, kasten(5, 5, 98, 11, HOLZ)], strich("M30,18 V32 M54,18 V32 M78,18 V32", HOLZ_DUNKEL, 2.4));
await teil("korso-kiste", 120, 78, [kasten(8, 14, 104, 59, HOLZ), kasten(5, 5, 110, 12, GRAU, 3)], strich("M10,32 H110 M10,52 H110", HOLZ_DUNKEL, 2.4) + bolzen(20, 42) + bolzen(100, 42));
// Broetchen, Winde, Tiere, Fischer.
await teil("broetchen", 66, 36, [{ p: "M12,21 H54 Q57,31 46,31 H20 Q9,31 12,21 Z", farbe: "#d9a55c" }, { p: "M8,20 Q22,15 34,20 Q44,16 52,20 L61,12 L60,28 L50,24 Q30,27 8,20 Z", farbe: "#b9c9d1" },
  { p: "M12,18 Q10,5 33,5 Q55,5 53,18 Q33,14 12,18 Z", farbe: "#e2b06a" }], strich("M22,10 L27,13 M32,8 L37,11 M42,10 L46,13", "#a8743a", 1.8) + strich("M14,22 Q18,25 22,22 T30,22 T38,22", "#6f9a4a", 2.6));
await teil("winde", 58, 46, [kasten(10, 28, 38, 13, GRAU), kasten(16, 8, 26, 22, ROT, 10)], strich("M22,10 V28 M29,9 V29 M36,10 V28", "#7c2a1d", 2) + bolzen(29, 19, 4));
const moewe = (fluegel) => [{ p: "M14,38 L5,31 L8,43 Z", farbe: WEISS }, { p: "M10,38 Q22,27 44,29 Q52,21 61,24 Q68,27 66,35 Q60,45 40,47 Q20,48 10,38 Z", farbe: WEISS }, { p: "M65,29 L78,33 L65,36 Z", farbe: GELB }, { p: fluegel, farbe: "#aeb9bf" }];
const auge = `<circle cx="60" cy="30" r="2.6" fill="#000"/>`;
await teil("moewe-auf", 84, 54, moewe("M26,34 Q18,14 24,5 Q40,10 48,32 Z"), auge);
await teil("moewe-ab", 84, 72, moewe("M26,34 Q20,54 28,66 Q42,56 48,35 Z"), auge);
// Katze, Fischer und Seehund sind erzeugt (Bogen hafen-figuren), nicht mehr hier gezeichnet: Neben
// Fuchs und Keiler sahen die gezeichneten fremd aus (Rueckmeldung 23.12.2026).
console.log("dreizehn Teile gezeichnet - jetzt npm run kulisse");
