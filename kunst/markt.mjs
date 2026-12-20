/**
 * DIE FAHRENDEN TEILE DES GALLIMARKTS - gezeichnet, nicht generiert.
 *
 *   node kunst/markt.mjs     schreibt kunst/kulisse-teile/<name>.png
 *   danach: npm run kulisse
 *
 * Masse in Spielpixeln; die Hoehe steht noch einmal in HOEHE_IN_KACHELN
 * (regeln-kulisse.mjs). Getragen wird auf der OBERKANTE des Bilds, darum ist
 * alles, was darueber ragt (Gondeldach, Lenkstange), ein eigenes Teil.
 */
import { bolzen, teil, GRAU, HOLZ, HOLZ_DUNKEL, WEISS } from "./zeichnen.mjs";

const ROT = "#b5412f", BLAU = "#3b78b5", GELB = "#e2b844", GUMMI = "#2f2b2a";
const kasten = (x, y, b, h, farbe, r = 2) => ({ x, y, b, h, farbe, r });

await teil("gondel", 120, 48, [{ p: "M5,5 H115 V13 Q110,42 84,43 H36 Q10,42 5,13 Z", farbe: ROT }, kasten(5, 5, 110, 9, WEISS)],
  `<path d="M24,27 H96" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/>`);
await teil("gondeldach", 120, 34, [{ p: "M60,5 Q104,9 114,28 H6 Q16,9 60,5 Z", farbe: GELB }],
  `<path d="M60,6 Q44,12 40,27 M60,6 Q76,12 80,27" stroke="#8a6a1c" stroke-width="2" fill="none"/>`);
await teil("autoscooter", 120, 62, [
  { p: "M12,44 V16 Q12,5 24,5 H96 Q108,5 110,20 L113,44 Z", farbe: BLAU }, kasten(5, 40, 110, 16, GUMMI, 8)],
  `<path d="M22,14 H98" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/><circle cx="102" cy="29" r="4.5" fill="#fff3c0"/>` + bolzen(20, 48) + bolzen(100, 48));
await teil("baumstamm", 136, 46, [{ p: "M12,5 H124 Q131,6 131,22 Q131,40 120,41 H16 Q5,40 5,22 Q5,6 12,5 Z", farbe: HOLZ }],
  `<path d="M16,17 H92 M34,28 H118 M18,35 H70" stroke="${HOLZ_DUNKEL}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="120" cy="23" rx="7" ry="13" fill="#c9b596" stroke="${HOLZ_DUNKEL}" stroke-width="2"/>`);
await teil("waagplatte", 144, 24, [kasten(5, 5, 134, 14, GRAU, 4)], bolzen(16, 12) + bolzen(128, 12));
await teil("waagschale", 144, 40, [{ p: "M5,5 H139 L122,35 H22 Z", farbe: GELB }], `<path d="M18,14 H126" stroke="#8a6a1c" stroke-width="2.5"/>`);
await teil("dose", 30, 36, [kasten(5, 5, 20, 26, GRAU, 3)], `<path d="M6,13 H24 V24 H6 Z" fill="${ROT}"/>`);
console.log("sieben Teile gezeichnet - jetzt npm run kulisse");
