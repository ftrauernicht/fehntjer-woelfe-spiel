/**
 * SODE UND LORE IM MOOR - gezeichnet, nicht generiert (Level 8, ADR 0093).
 *
 *   node kunst/moor.mjs     schreibt kunst/kulisse-teile/<name>.png
 *   danach: npm run kulisse
 *
 * Masse in Spielpixeln; die Hoehe steht noch einmal in HOEHE_IN_KACHELN
 * (regeln-kulisse.mjs). Getragen wird auf der OBERKANTE des Bilds.
 *
 * Die Sode muss weich aussehen und anders als die festen Bulten der ersten
 * Level: ein buckliges Polster aus Torfmoos, gruen mit roten Flecken,
 * darunter nasser, dunkler Torf, der im Wasser verschwindet. Die Lore ist eine
 * gruene Kastenlore der Moorbahn mit zwei Achsen fuer das schmale Feldbahngleis.
 * Kein Name, keine Nummer.
 */
import { teil, EISEN } from "./zeichnen.mjs";

const TORF = "#5b3b26", TORF_HELL = "#74503a", MOOS = "#8fae4a", MOOS_HELL = "#b5cc63", MOOS_ROT = "#b4513f";
const strich = (p, farbe = "#000", d = 2) => `<path d="${p}" stroke="${farbe}" stroke-width="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const kreis = (x, y, r, farbe) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}"/>`;

// Die Sode: 96 breit. Oben ein buckliges Moospolster, die Trittflaeche liegt bei 16 (OBERKANTE in
// regeln-kulisse.mjs). An beiden Enden steht ein Grasbueschel hoch: So sieht man die Sode auch, wenn
// das Wasser schon an ihr hochsteht, und das Wackeln faellt auf. Mitten auf dem Polster waechst
// nichts, sonst stuende der Wolf im Bild auf den Halmen.
const GRAS = "#6f8a3a";
const bueschel = (x, r) => [-6, -2, 2, 6].map((d, i) => strich(`M${x + d * 0.6},${22} Q${x + d * 0.8 + r},${12} ${x + d * 1.4 + r * 2},${2 + (i % 2) * 3}`, GRAS, 2.4)).join("");
await teil("moorsode", 96, 60, [
  // Der Torf darunter: unten rund, als steckte er tief im Moor.
  { p: "M10,30 Q7,46 16,55 Q48,60 80,55 Q89,46 86,30 Z", farbe: TORF },
  // Das Polster: Buckel an Buckel, damit man sieht, dass es weich ist.
  { p: "M6,32 Q4,23 13,22 Q18,18 25,21 Q32,17 40,20 Q48,17 56,20 Q64,17 71,21 Q78,18 83,22 Q92,23 90,32 Q48,39 6,32 Z", farbe: MOOS },
], bueschel(16, -1) + bueschel(80, 1)
  + strich("M16,43 Q32,47 48,44 Q64,41 80,45", TORF_HELL, 2.2) + strich("M22,51 Q44,54 70,51", TORF_HELL, 1.8)
  // Helle Moosspitzen und rote Flecken: Torfmoos ist nie nur gruen.
  + [[14, 26], [27, 24], [44, 24], [60, 24], [74, 25], [84, 28], [35, 29], [67, 29]].map(([x, y]) => kreis(x, y, 2.6, MOOS_HELL)).join("")
  + [[20, 28], [52, 28], [79, 30], [38, 24], [64, 27]].map(([x, y]) => kreis(x, y, 2.2, MOOS_ROT)).join(""));

// Die Lore: 154 breit, Oberkante bei 3, Raeder unten auf dem Gleis bei 56. Eine Kastenlore aus gruenem
// Stahlblech wie in den Torfwerken (wissen/2026-12-30-ewiges-meer.md): Getreten wird auf den Rand des
// Kastens.
const GRUEN_LORE = "#3f7a4a", GRUEN_TIEF = "#2c5a36";
await teil("moorlore", 154, 56, [
  // Der Kasten, unten etwas schmaler.
  { p: "M5,8 H149 L142,36 H12 Z", farbe: GRUEN_LORE },
  // Achslager.
  { x: 26, y: 32, b: 24, h: 9, farbe: EISEN, r: 2 }, { x: 104, y: 32, b: 24, h: 9, farbe: EISEN, r: 2 },
  // Zwei Achsen: von der Seite sieht man je ein Rad.
  { p: "M27,44 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z", farbe: "#59616a" },
  { p: "M105,44 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z", farbe: "#59616a" },
  // Der Rand obenauf, darauf steht man.
  { x: 2, y: 3, b: 150, h: 8, farbe: GRUEN_TIEF, r: 2 },
], [32, 56, 80, 104, 128].map((x) => strich(`M${x},12 V34`, GRUEN_TIEF, 2.2)).join("")
  + kreis(38, 44, 4, "#c9d0d3") + kreis(116, 44, 4, "#c9d0d3")
  // Kupplungen an beiden Enden.
  + strich("M1,24 H9 M145,24 H153", EISEN, 3.4));

console.log("Sode und Lore gezeichnet - jetzt npm run kulisse");
