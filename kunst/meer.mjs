/**
 * DIE BOOTE AM TIMMELER MEER - gezeichnet, nicht generiert.
 *
 *   node kunst/meer.mjs     schreibt kunst/kulisse-teile/<name>.png
 *   danach: npm run kulisse
 *
 * Masse in Spielpixeln; die Hoehe steht noch einmal in HOEHE_IN_KACHELN
 * (regeln-kulisse.mjs). Getragen wird auf der OBERKANTE des Bilds, darum sind
 * Mast, Segel und Wimpel der Jolle kein Teil davon: Die zeichnet das Spiel
 * dazu und laesst sie im Wind stehen (src/spiel/meer.ts). Kein Bootsname,
 * keine Kennung, kein Verleih.
 */
import { teil, HOLZ, HOLZ_DUNKEL, WEISS } from "./zeichnen.mjs";

const GELB = "#f0c437", ROT = "#bf3b2c", TUERKIS = "#3d8f8c";
const kasten = (x, y, b, h, farbe, r = 2) => ({ x, y, b, h, farbe, r });
const strich = (p, farbe = "#000", d = 2) => `<path d="${p}" stroke="${farbe}" stroke-width="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

// Das Tretboot: flaches Deck, darunter zwei Schwimmer und der Radkasten.
await teil("tretboot", 144, 64, [
  { p: "M10,14 H134 Q132,40 118,56 H26 Q12,40 10,14 Z", farbe: WEISS },
  { p: "M50,14 H94 V34 Q72,50 50,34 Z", farbe: TUERKIS },
  kasten(5, 5, 134, 11, GELB, 4)],
  strich("M22,40 H122", "#c9d0d3", 4) + strich("M60,22 L84,32 M84,22 L60,32", "#1f5a58", 2.4));

// Die Segeljolle: Holzdeck, weisser Rumpf mit rotem Streifen, Bug rechts.
await teil("jolle", 288, 66, [
  { p: "M8,14 H284 Q270,40 236,60 H44 Q16,44 8,14 Z", farbe: WEISS },
  { p: "M14,30 H276 L268,40 H22 Z", farbe: ROT },
  kasten(5, 5, 278, 11, HOLZ, 3)],
  [40, 80, 120, 160, 200, 240].map((x) => strich(`M${x},7 V14`, HOLZ_DUNKEL, 1.6)).join("") + strich("M60,50 H220", "#c9d0d3", 3)
);

console.log("zwei Boote gezeichnet - jetzt npm run kulisse");
