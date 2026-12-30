/**
 * BOSSELN IM WINTER - gemalt aus der Leveltabelle, in Weltkoordinaten.
 *
 *   node kunst/bosseln-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/ die Lagen aus src/logik/bosseln-zier.ts
 * (hinten, boden). Vorbild sind die Klinkerstrassen an den Fehnkanaelen in
 * Grossefehn im Winter (wissen/2026-12-30-bosseln-im-fehn.md), neu
 * gezeichnet: kein Haus, das einem echten nachgebaut ist, kein Vereins-,
 * Hof- oder Firmenname, keine Schrift ausser den Warnschildern.
 *
 * Schwarzer Strich und weisser Saum heissen "darauf kann man stehen"
 * (ADR 0038) - also nur dort, wo das Level einen Boden hat (EINWEG, Strasse).
 * Menschen, Schilder und Baeume haben keinen.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { eck, fest, kasten, kreis, linie, MUSTER } from "./formen.mjs";
import { DICKE, K, reihe, text, X } from "./markt-bauten.mjs";
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { hatBosseln } from "../src/logik/bosseln.ts";
import { STRASSE_BREIT } from "../src/logik/dorf.ts";
import { BOSSELN_ZIER, bosselnZierStuecke } from "../src/logik/bosseln-zier.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
await mkdir(ZIEL, { recursive: true });
const bild = (name, x, o, b, h, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="${x} ${o} ${b} ${h}">${MUSTER}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));

/** Winterfarben: roter Klinker, weisse Sprossenfenster, gruene Tueren, dunkle Pfannen unter Schnee. */
const M = { klinker: "#a85a48", klinkerHell: "#b9705b", fuge: "#e8dccb", weiss: "#f4f3ee", glas: "#a9c4d2", gruen: "#2f5a45", blau: "#2c5577",
  gelaender: "#24493a", pfanne: "#7a3f35", pfanneTief: "#5f3029", schnee: "#f3f7f9", schneeSchatten: "#d6e3ea", holz: "#9a7b58", holzTief: "#7a5f43", holzHell: "#b99a72",
  reif: "#eef4f7", hecke: "#5f7f63", heckeTief: "#4b6a52", stamm: "#6f5f52", birke: "#eef1ef", gelb: "#e2b844", rot: "#bf0b02",
  weste: "#f2d81e", reflex: "#d4dbe0",
  jacke: ["#2f5a45", "#7d2a35", "#2c5577", "#8a9099", "#c46a2b"], haut: "#f0c9a8", hose: "#4a4e57", stiefel: "#3d3a38", muetze: ["#bf0b02", "#e2b844", "#f4f3ee", "#2c5577"] };

// --- Bausteine -------------------------------------------------------------------
/** Weisses Sprossenfenster mit Schnee auf der Fensterbank. */
const fenster = (x, y, b = 34, h = 40) => kasten(M.weiss, x - 3, y - 3, b + 6, h + 6, 1) + kasten(M.glas, x, y, b, h) + kasten(M.weiss, x + b / 2 - 1.5, y, 3, h)
  + kasten(M.weiss, x, y + h / 2 - 1.5, b, 3) + kasten(M.schnee, x - 5, y + h + 2, b + 10, 4, 2);
const mauer = (x0, x1, y0, y1, farbe = M.klinker) => kasten(farbe, x0, y0, x1 - x0, y1 - y0) + kasten("url(#ziegel)", x0, y0, x1 - x0, y1 - y0);
const tuer = (x, G, farbe = M.gruen) => kasten(M.weiss, x - 4, G - 78, 40, 78, 2) + kasten(farbe, x, G - 74, 32, 74, 1) + kasten(M.weiss, x + 6, G - 66, 20, 12, 1) + kreis(M.gelb, x + 25, G - 36, 2.6);
/** Schnee auf einer Flaeche, auf der man steht: Saum und Strich wie jeder Boden, oben weiss. */
const schneeboden = (a, b, y, farbe) => fest(farbe, a, y, b - a, DICKE, kasten(M.schnee, a + 1.5, y + 1.5, b - a - 3, 6, 3), 3);
/** Hecke mit Raureif: dunkelgruen, oben weiss bestaeubt. */
const hecke = (x0, x1, G, h = 46) => kasten(M.heckeTief, x0, G - h, x1 - x0, h, 12) + kasten(M.hecke, x0 + 4, G - h + 4, x1 - x0 - 8, h - 10, 10)
  + reihe(Math.floor((x1 - x0) / 14), (i) => kreis(M.reif, x0 + 8 + i * 14, G - h + 3 + (i % 2) * 2, 4));
/** Kahler Baum vorn am Weg: Stamm, Aeste, ein bisschen Reif auf den Astgabeln. */
const baum = (x, G, h = 300) => { let s = kasten(M.stamm, x - 9, G - h * 0.55, 18, h * 0.55, 6);
  for (const [w, a, l] of [[-1, 0.5, 0.5], [1, 0.56, 0.46], [-0.6, 0.68, 0.42], [0.7, 0.74, 0.4], [0.1, 0.62, 0.5]]) {
    const ay = G - h * a, ex = x + w * h * 0.32, ey = ay - l * h * 0.45;
    s += linie(M.stamm, 7, [x, ay + 10], [ex, ey]) + linie(M.stamm, 3, [(x + ex) / 2, (ay + ey) / 2], [(x + ex) / 2 + w * 34, (ay + ey) / 2 - 40]) + kreis(M.reif, ex, ey, 4);
  }
  return s; };
const birke = (x, G, h = 260) => kasten(M.birke, x - 7, G - h, 14, h, 5) + reihe(7, (i) => kasten("#4b4a48", x - 7 + (i % 2) * 5, G - h + 26 + i * 32, 8, 3, 1))
  + reihe(6, (i) => { const r = i % 2 ? 1 : -1, y0 = G - h + 30 + i * 22; return linie("#8f857a", 2, [x, y0], [x + r * 46, y0 - 26], [x + r * 62, y0 + 30]); });
/**
 * Bogenlaterne wie an der Kanalstrasse in Ostgrossefehn (Street View 2022): dunkelgruener
 * Mast, oben ein Bogen zur Strasse hin, darunter die Leuchte. Auf dem Bogen liegt Schnee.
 */
const laterne = (x, G) => kasten("#2f4a3c", x - 3, G - 196, 6, 196, 2)
  + `<path d="M${x} ${G - 194} q 0 -22 22 -22 q 16 0 16 18" fill="none" stroke="#2f4a3c" stroke-width="5" stroke-linecap="round"/>`
  + eck("#2f4a3c", [x + 28, G - 200], [x + 48, G - 200], [x + 43, G - 190], [x + 33, G - 190]) + kasten("#fff1c4", x + 32, G - 190, 12, 6, 2)
  + `<path d="M${x + 2} ${G - 214} q 4 -6 20 -6" fill="none" stroke="${M.schnee}" stroke-width="3" stroke-linecap="round"/>`;
/**
 * Gelaender an der Kante zum Wasser wie in der Ortsmitte von Ostgrossefehn:
 * dunkelgruene Eisenpfosten mit weisser Kappe, dazwischen zwei gruene Stangen.
 * Von `a` bis `b` (Weltpunkte), am Ende `b` der letzte Pfosten an der Kante.
 */
const gelaender = (a, b, G) => { const n = Math.max(1, Math.round(Math.abs(b - a) / 46)), d = (b - a) / n;
  return linie(M.gelaender, 5, [a, G - 50], [b, G - 50]) + linie(M.gelaender, 4, [a, G - 26], [b, G - 26])
    + reihe(n + 1, (i) => kasten(M.gelaender, a + i * d - 4, G - 58, 8, 58, 2) + kreis(M.weiss, a + i * d, G - 61, 6) + kreis(M.schnee, a + i * d - 1, G - 64, 3)); };
/** Ein dreieckiges Warnschild an einem Pfahl, mit kurzem Wort darunter. */
const warnschild = (x, G, innen, wort) => kasten("#8a9099", x - 3, G - 170, 6, 170) + eck(M.rot, [x, G - 252], [x - 46, G - 172], [x + 46, G - 172]) + eck(M.weiss, [x, G - 236], [x - 32, G - 180], [x + 32, G - 180])
  + innen(x, G - 194) + kasten(M.weiss, x - 64, G - 166, 128, 34, 5) + `<rect x="${x - 64}" y="${G - 166}" width="128" height="34" rx="5" fill="none" stroke="${M.rot}" stroke-width="3"/>` + text(x, G - 141, 22, wort, "#18181b");
/** Im Schild: eine Schneeflocke (Glatteis). */
const flocke = (x, y) => reihe(3, (i) => `<g transform="rotate(${i * 60} ${x} ${y})">${linie("#18181b", 3, [x, y - 16], [x, y + 16])}${linie("#18181b", 2, [x - 5, y - 11], [x, y - 7], [x + 5, y - 11])}${linie("#18181b", 2, [x - 5, y + 11], [x, y + 7], [x + 5, y + 11])}</g>`);
/** Im Schild: ein Werfer mit Kugel (Boesseln). */
const werfer = (x, y) => kreis("#18181b", x - 8, y - 16, 5) + linie("#18181b", 4, [x - 8, y - 10], [x - 2, y + 6]) + linie("#18181b", 3, [x - 6, y - 6], [x + 10, y]) + linie("#18181b", 3, [x - 2, y + 6], [x - 12, y + 18])
  + linie("#18181b", 3, [x - 2, y + 6], [x + 8, y + 18]) + kreis("#18181b", x + 16, y + 14, 5);
/**
 * Ein Mensch der Gruppe, von der Seite: Winterjacke, Muetze, Schal, darueber die
 * gelbe Warnweste mit Reflexstreifen - Pflicht beim Boesseln auf der Strasse.
 * Ohne Strich: Er traegt nichts.
 */
const mensch = (x, G, nr, blick = 1, haelt = "") => { const j = M.jacke[nr % M.jacke.length], m = M.muetze[nr % M.muetze.length], h = 150 + (nr % 3) * 10;
  return `<g transform="translate(${x} ${G}) scale(${blick} 1)">` + kasten(M.stiefel, -16, -14, 14, 14, 3) + kasten(M.stiefel, 4, -14, 14, 14, 3)
    + kasten(M.hose, -14, -h * 0.45, 12, h * 0.45 - 10, 4) + kasten(M.hose, 4, -h * 0.45, 12, h * 0.45 - 10, 4)
    + kasten(j, -22, -h * 0.82, 46, h * 0.42, 14) + kasten(M.weste, -20, -h * 0.8, 40, h * 0.39, 11)
    + kasten(M.reflex, -20, -h * 0.63, 40, 5) + kasten(M.reflex, -20, -h * 0.51, 40, 5)
    + kasten(j, 14, -h * 0.74, 12, h * 0.3, 6) + kasten(M.weiss, -2, -h * 0.82, 2, h * 0.4)
    + kreis(M.haut, 2, -h * 0.9, 15) + kreis("#2b2b2b", 9, -h * 0.91, 2) + linie("#a0523f", 2, [5, -h * 0.86], [11, -h * 0.86])
    + `<path d="M-14,${-h * 0.92} q16,-26 32,0 Z" fill="${m}"/>` + kreis(M.weiss, 2, -h * 0.99, 5) + kasten(M.rot, -10, -h * 0.82, 26, 7, 3) + haelt + "</g>"; };
const tasse = (x, y) => kasten(M.weiss, x, y - 12, 12, 12, 2) + `<path d="M${x + 12},${y - 10} q6,2 0,7" stroke="${M.weiss}" stroke-width="2.5" fill="none"/>`;
/** Ostfriesische Teekanne, weiss mit blauem Muster. */
const teekanne = (x, y) => `<ellipse cx="${x}" cy="${y - 18}" rx="20" ry="18" fill="${M.weiss}"/>` + kasten(M.weiss, x - 8, y - 42, 16, 8, 3) + kreis(M.blau, x, y - 44, 4)
  + `<path d="M${x + 18},${y - 22} q16,-6 18,-20" stroke="${M.weiss}" stroke-width="6" fill="none" stroke-linecap="round"/>` + `<path d="M${x - 18},${y - 26} q-14,6 -2,16" stroke="${M.weiss}" stroke-width="5" fill="none"/>`
  + reihe(3, (i) => kreis(M.blau, x - 10 + i * 10, y - 18, 3.2)) + `<path d="M${x - 14},${y - 10} q14,6 28,0" stroke="${M.blau}" stroke-width="2" fill="none"/>`;
/** Der Bollerwagen der Gruppe: Holzkasten, vier Raeder, Deichsel; obenauf Tee, Tassen und das Glas mit Kluntje. */
const bollerwagen = (x, G) => { const o = G - 70;
  return linie(M.holzTief, 5, [x - 10, o + 40], [x - 70, o + 14]) + kasten(M.holzTief, x - 80, o + 8, 16, 10, 4)
    + kasten(M.holz, x, o, 170, 46, 4) + reihe(4, (i) => kasten(M.holzTief, x + 6 + i * 42, o + 4, 3, 38)) + kasten(M.holzHell, x, o, 170, 8, 3)
    + [x + 30, x + 140].map((c) => kreis("#3d3a38", c, G - 18, 18) + kreis("#9aa3a8", c, G - 18, 7)).join("")
    + teekanne(x + 40, o) + tasse(x + 70, o) + tasse(x + 88, o) + kasten("#e9f1f4", x + 110, o - 30, 26, 30, 4) + reihe(4, (i) => kasten(M.weiss, x + 113 + (i % 2) * 10, o - 26 + Math.floor(i / 2) * 10, 8, 8, 1))
    + kasten(M.blau, x + 108, o - 34, 30, 6, 2) + kasten("#c94b3b", x + 145, o - 18, 20, 18, 3) + kasten(M.gelb, x + 145, o - 22, 20, 5, 2); };
/** Dampf ueber der Kanne. */
const dampf = (x, y) => reihe(3, (i) => `<path d="M${x + i * 9 - 9},${y} q-6,-12 2,-24 q8,-12 0,-26" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`);

// --- Was auf einem Einwegboden steht. (a, b, y) in Weltpunkten, G = Boden. ---
const EINWEG = {
  /** Fehnhaus: niedrige Klinkerwand, weisse Fenster, Pfannendach unter Schnee; auf dem First steht man. */
  fehnhaus: (a, b, y, G, nr) => { const t = y + 44;
    return mauer(a + 4, b - 4, t, G, nr % 2 ? M.klinkerHell : M.klinker) + reihe(Math.floor((b - a - 70) / 90), (i) => fenster(a + 38 + i * 90, t + 30)) + tuer(b - 66, G, nr % 3 === 1 ? M.blau : M.gruen)
      + eck(M.pfanne, [a - 26, t + 4], [a + 6, y], [b - 6, y], [b + 26, t + 4]) + eck("url(#pfannen)", [a - 26, t + 4], [a + 6, y], [b - 6, y], [b + 26, t + 4])
      + eck(M.schnee, [a - 14, t - 6], [a + 6, y + 4], [b - 6, y + 4], [b + 14, t - 6]) + kasten(M.weiss, a - 28, t + 2, b - a + 56, 5, 2) + schneeboden(a, b, y, M.pfanne); },
  /** Schornstein auf dem Dach: oben eine schmale Stelle zum Stehen. */
  schornstein: (a, b, y) => mauer(a + 10, b - 10, y + 8, y + 140) + kasten(M.pfanneTief, a + 4, y + 8, b - a - 8, 10, 2) + schneeboden(a, b, y, M.klinker),
  /** Die Scheune eines Gulfhofs: hohes Dach, grosses Holztor. */
  scheune: (a, b, y, G) => { const t = y + 70;
    return mauer(a + 6, b - 6, t, G) + kasten(M.gruen, (a + b) / 2 - 60, G - 150, 120, 150, 3) + linie(M.weiss, 5, [(a + b) / 2 - 60, G - 150], [(a + b) / 2 + 60, G], [(a + b) / 2 + 60, G - 150], [(a + b) / 2 - 60, G])
      + eck(M.pfanne, [a - 40, t + 4], [a + 10, y], [b - 10, y], [b + 40, t + 4]) + eck("url(#pfannen)", [a - 40, t + 4], [a + 10, y], [b - 10, y], [b + 40, t + 4])
      + eck(M.schnee, [a - 22, t - 10], [a + 10, y + 4], [b - 10, y + 4], [b + 22, t - 10]) + schneeboden(a, b, y, M.pfanne); },
  /** Taubenschlag auf der Scheune: Holzkasten auf zwei Pfosten. */
  taubenschlag: (a, b, y) => kasten(M.holzTief, a + 20, y + 40, 8, 90) + kasten(M.holzTief, b - 28, y + 40, 8, 90) + kasten(M.weiss, a + 8, y + 10, b - a - 16, 34, 3)
    + reihe(2, (i) => `<path d="M${a + 30 + i * 46},${y + 40} v-12 a8,8 0 0 1 16,0 v12 Z" fill="#3a2f28"/>`) + schneeboden(a, b, y, M.holz),
  /** Gartenhaus aus Holz, das Dach traegt. */
  gartenhaus: (a, b, y, G) => kasten(M.holz, a + 8, y + 8, b - a - 16, G - y - 8) + reihe(Math.floor((b - a - 16) / 16), (i) => kasten("#00000022", a + 14 + i * 16, y + 10, 2, G - y - 12))
    + kasten(M.weiss, a + 26, y + 40, 40, 34, 2) + kasten(M.glas, a + 30, y + 44, 32, 26) + kasten(M.gruen, b - 52, G - 72, 32, 72, 2) + schneeboden(a, b, y, M.holzTief),
  /** Brennholz unter einem kleinen Dach: Scheite gestapelt, oben das Brett. */
  holzstapel: (a, b, y, G) => kasten(M.holzTief, a + 6, y + 6, 8, G - y - 6) + kasten(M.holzTief, b - 14, y + 6, 8, G - y - 6)
    + reihe(Math.floor((G - y - 30) / 22), (r) => reihe(Math.floor((b - a - 30) / 22), (i) => kreis(r % 2 ? "#c49a6c" : "#b58a5c", a + 26 + i * 22 + (r % 2) * 11, G - 12 - r * 22, 10) + kreis("#8f6a45", a + 26 + i * 22 + (r % 2) * 11, G - 12 - r * 22, 4)))
    + schneeboden(a - 6, b + 6, y, M.holzTief),
  /** Der Teetisch neben dem Bollerwagen: Klapptisch mit Tischdecke. */
  kiste: (a, b, y, G) => linie(M.holzTief, 5, [a + 10, G], [b - 10, y + 10]) + linie(M.holzTief, 5, [b - 10, G], [a + 10, y + 10])
    + kasten("#f4f3ee", a, y + 4, b - a, 24, 3) + reihe(Math.floor((b - a) / 16), (i) => kasten(M.rot, a + i * 16, y + 4, 8, 24)) + fest("#f4f3ee", a, y, b - a, DICKE, "", 3),
};

for (const { name, daten: L } of ALLE_LEVEL) {
  if (!hatBosseln(L)) continue;
  const G = X(L.BODEN_ZEILE), lage = { hinten: [], boden: [] };
  const hinten = (von, bis, s) => lage.hinten.push([X(von), X(bis), s]);
  const breit = L.LEVEL_BREITE;

  // Hecken, Baeume, Laternen in festem Abstand - nur wo Land ist, kein Haus steht und keine Strasse quert.
  const frei = (x, r = 2) => L.GELAENDE.some(([a, b]) => x - r >= a && x + r <= b) && !(L.EINWEG ?? []).some(([a, b]) => x + r > a - 1 && x - r < b + 1)
    && !(L.QUERUNGEN ?? []).some((q) => x + r > q.x - 1 && x - r < q.x + STRASSE_BREIT + 1);
  for (let x = 6; x < breit - 20; x += 9) if (frei(x, 3)) hinten(x - 3, x + 3, hecke(X(x - 2.2), X(x + 2.2), G, 40 + (x % 3) * 6));
  for (let x = 24; x < breit - 20; x += 37) if (frei(x, 2)) hinten(x - 3, x + 3, x % 2 ? baum(X(x), G, 280 + (x % 5) * 20) : birke(X(x), G, 240 + (x % 4) * 18));
  for (let x = 30; x < breit - 20; x += 46) if (frei(x, 1)) hinten(x - 1, x + 1, laterne(X(x), G));

  // An jedem Kanal auf beiden Ufern ein Stueck Gelaender, bis an die Kante.
  for (const [a, b] of L.KANAL) {
    hinten(a - 3, a, gelaender(X(a - 2.6), X(a) - 4, G));
    hinten(b, b + 3, gelaender(X(b + 2.6), X(b) + 4, G));
  }

  // Schilder: Glatteis vor dem ersten Eis jedes Abschnitts, "Boesseln!" vor der ersten Bahn.
  const vorEis = (L.EIS ?? []).filter(([von], i, alle) => i === 0 || von - alle[i - 1][1] > 30).map(([von]) => von - 3.5);
  for (const x of vorEis) hinten(x - 2, x + 2, warnschild(X(x), G, flocke, "Glatt!"));
  const ersteBahn = (L.WUERFE ?? []).map((e) => Math.min(e.wurf, e.bis)).sort((p, q) => p - q)[0];
  if (ersteBahn !== undefined) hinten(ersteBahn - 18, ersteBahn - 10, warnschild(X(ersteBahn - 14), G, werfer, "Boßeln!"));

  // Am Ziel: der Bollerwagen mit Tee und Kluntje, dahinter die Gruppe mit Tassen.
  if (L.BOLLERWAGEN !== undefined) {
    const x = X(L.BOLLERWAGEN);
    hinten(L.BOLLERWAGEN - 6, L.BOLLERWAGEN + 8, mensch(x - 80, G, 0, 1, tasse(16, -95)) + mensch(x + 230, G, 1, -1, tasse(16, -95)) + mensch(x + 290, G, 3, -1)
      + bollerwagen(x, G) + dampf(x + 40, G - 116));
  }

  const jeName = {};
  for (const [a, b, o, was] of L.EINWEG ?? []) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`);
    const nr = jeName[was] = (jeName[was] ?? -1) + 1; lage.hinten.push([X(a) - 200, X(b) + 200, EINWEG[was](X(a), X(b), X(o), G, nr)]); }

  // Boden: die Klinkerstrasse mit Raureif in den Fugen, an beiden Enden ein Stueck Bankett.
  for (const [a, b, zeile] of L.GELAENDE) {
    const x0 = X(a) + 6, x1 = X(b) - 6, y = X(zeile);
    if (x1 - x0 < 40) continue;
    lage.boden.push([x0 - 8, x1 + 8, fest("url(#klinker)", x0, y - 0.5, x1 - x0, 24, reihe(Math.floor((x1 - x0) / 23), (i) => kreis(M.reif, x0 + 12 + i * 23, y + 4 + (i % 3) * 6, 1.8)), 2)
      + kasten(M.reif, x0 + 2, y + 1, x1 - x0 - 4, 3, 1)
      // Darunter Raureif auf dem Gras der Boeschung: blass ueberstaeubt, mit Reifkoernern.
      + `<rect x="${x0 - 4}" y="${y + 24}" width="${x1 - x0 + 8}" height="30" fill="#eef4f7" opacity="0.55"/>`
      + reihe(Math.floor((x1 - x0) / 9), (i) => kreis("#ffffff", x0 + 4 + i * 9, y + 28 + (i * 7) % 20, 1.6))]);
  }

  const auftraege = [], n = bosselnZierStuecke(breit, K), B = BOSSELN_ZIER.BREIT;
  for (const { lage: l, oben: o, hoch } of BOSSELN_ZIER.LAGEN) for (let i = 0; i < n; i++)
    auftraege.push(bild(`zier-${name}-${l}-${i}`, i * B, o, B, hoch, lage[l].filter(([u, v]) => v > i * B - 60 && u < (i + 1) * B + 60).map((e) => e[2]).join("")));
  await Promise.all(auftraege);
  console.log(`Bosselkulisse "${name}": ${lage.hinten.length} Teile hinten, ${auftraege.length} Bilder`);
}
