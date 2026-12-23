/**
 * DER KUTTERHAFEN - gemalt aus der Leveltabelle, in Weltkoordinaten.
 *
 *   node kunst/hafen-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/ die Lagen aus src/logik/hafen-zier.ts (hinten,
 * boden) und die Bordwand des aufgeslippten Kutters. Vorbild ist ein
 * Sielhafen wie Greetsiel, neu gezeichnet: Giebelhaeuser mit dem Giebel zum
 * Wasser, Kutter, eine Halle, das alte Sieltor. Kein Schiffsname, keine
 * Kennung, kein echter Stand.
 *
 * Schwarzer Strich und weisser Saum heissen "darauf kann man stehen"
 * (ADR 0038) - also nur dort, wo das Level einen Boden hat (EINWEG).
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { eck, fest, kasten, kreis, linie, MUSTER } from "./formen.mjs";
import { DICKE, F, K, reihe, streifen, text, X } from "./markt-bauten.mjs";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { hatHafen, rumpfDeck } from "../src/logik/hafen.ts";
import { HAFEN_BODEN, HAFEN_ZIER, hafenZierStuecke } from "../src/logik/hafen-zier.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
await mkdir(ZIEL, { recursive: true });
const bild = (name, x, o, b, h, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="${x} ${o} ${b} ${h}">${MUSTER}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));

/** Hafenfarben. Rumpffarben erfunden, wie sie an der Kueste oft sind: dunkelgruen, blau, rot. */
const H = { klinker: "#a85a48", klinkerHell: "#bf7a62", klinkerTief: "#8e4a3b", fuge: "#e8dccb", tuer: "#3f6b4f", tuerBlau: "#3b6690", dach: "#5b4744",
  gruen: "#2f5a45", blau: "#2c5577", rot: "#b23a2c", unterwasser: "#8f3a32", haus: "#f2efe6", stahl: "#c9962f", stahlTief: "#9c7426", zink: "#a9b4ba", zinkTief: "#8a959b",
  holz: "#9a7b58", holzTief: "#7a5f43", teer: "#3d3a38", netz: "#4f7f86" };

// --- Bausteine -------------------------------------------------------------------
/** Weisses Sprossenfenster, wie an der Kueste: Rahmen, vier Scheiben, gruene Laeden. */
const fenster = (x, y, b = 30, h = 40, laeden = false) => (laeden ? kasten(H.tuer, x - 13, y, 11, h, 1) + kasten(H.tuer, x + b + 2, y, 11, h, 1) : "")
  + kasten(H.haus, x - 3, y - 3, b + 6, h + 6, 1) + kasten(F.glas, x, y, b, h) + kasten(H.haus, x + b / 2 - 1.5, y, 3, h) + kasten(H.haus, x, y + h * 0.45, b, 3);
const mauer = (x0, x1, y0, y1, farbe = H.klinker) => kasten(farbe, x0, y0, x1 - x0, y1 - y0) + kasten("url(#ziegel)", x0, y0, x1 - x0, y1 - y0);
const tuer = (x, G, farbe = H.tuer) => kasten(H.haus, x - 4, G - 74, 40, 74, 2) + kasten(farbe, x, G - 70, 32, 70, 1) + kasten(H.haus, x + 3, G - 64, 26, 12) + kreis(F.gelb, x + 25, G - 34, 2.6);
/** Fensterreihen zwischen zwei Hoehen. */
const fensterreihen = (x0, x1, y0, y1, laeden = false) => { let s = ""; const n = Math.max(1, Math.floor((x1 - x0 - 20) / 62)), w = (x1 - x0) / n;
  for (let y = y0 + 22; y + 46 < y1; y += 82) s += reihe(n, (i) => fenster(x0 + i * w + w / 2 - 15, y, 30, 42, laeden && i % 2 === 0));
  return s; };
/** Giebel: Dreieck, mit hellem Fugenstrich und Ankern; spitz oder getreppt. */
const giebel = (x0, x1, y, hoch, farbe, treppe = false) => { const m = (x0 + x1) / 2;
  if (!treppe) return eck(farbe, [x0, y], [m, y - hoch], [x1, y]) + eck("url(#ziegel)", [x0, y], [m, y - hoch], [x1, y]) + linie(H.fuge, 3, [x0 + 4, y - 2], [m, y - hoch + 4], [x1 - 4, y - 2])
    + kreis(H.haus, m, y - hoch * 0.42, 11) + kasten(F.glas, m - 7, y - hoch * 0.42 - 7, 14, 14, 7);
  const n = 4, s = (x1 - x0) / (2 * n + 1), h = hoch / n; let out = "";
  for (let i = 0; i < n; i++) out += mauer(x0 + i * s, x1 - i * s, y - (i + 1) * h, y - i * h + 1, farbe) + kasten(H.fuge, x0 + i * s, y - (i + 1) * h, s * 0.9, 5) + kasten(H.fuge, x1 - (i + 1) * s * 0.9 - i * s * 0.1, y - (i + 1) * h, s * 0.9, 5);
  return out + fenster(m - 14, y - hoch * 0.62, 28, 34); };
/** Ein Giebelhaus von x0 bis x1, Traufe bei `oben`, Giebel `hoch` darueber, Tuer unten. */
const haus = (x0, x1, oben, G, { farbe = H.klinker, hoch = 120, treppe = false, laeden = true, tuerX = null, tuerFarbe = H.tuer } = {}) =>
  giebel(x0, x1, oben, hoch, farbe, treppe) + mauer(x0, x1, oben, G, farbe) + kasten(H.fuge, x0, oben - 3, x1 - x0, 6)
  + fensterreihen(x0, x1, oben, G - 86, laeden) + tuer(tuerX ?? (x0 + x1) / 2 - 16, G, tuerFarbe);
/** Gesims, auf dem man steht: hell, mit Strich und Saum. */
const gesims = (a, b, y, farbe = H.fuge) => fest(farbe, a, y, b - a, DICKE, `<path d="M${a + 5},${y + 9} H${b - 5}" stroke="#b9ad98" stroke-width="3"/>`);
const poller = (x, G) => kasten(H.teer, x - 9, G - 26, 18, 26, 3) + kasten(H.teer, x - 13, G - 30, 26, 8, 4);
const kisten = (x, G, n = 3) => reihe(n, (i) => kasten(["#3b78b5", "#e2b844", "#3b78b5"][i % 3], x + (i % 2) * 6 + Math.floor(i / 2) * 50, G - 28 - (i % 2) * 28, 46, 26, 2) + kasten("#ffffff55", x + (i % 2) * 6 + Math.floor(i / 2) * 50 + 4, G - 22 - (i % 2) * 28, 38, 3));
const rettungsring = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#e4572e" stroke-width="9"/>` + [0, 90, 180, 270].map((w) => `<path d="M${x + 17 * Math.cos(w * Math.PI / 180)},${y + 17 * Math.sin(w * Math.PI / 180)}" stroke="#fff" stroke-width="9" stroke-linecap="butt"/>`).join("")
  + [45, 135, 225, 315].map((w) => kasten(H.haus, x + 17 * Math.cos(w * Math.PI / 180) - 5, y + 17 * Math.sin(w * Math.PI / 180) - 5, 10, 10, 2)).join("");

/** Ein Kutterrumpf im Wasser, Deck bei y. Bug rechts. */
const rumpf = (a, b, y, G, farbe) => eck(farbe, [a - 6, y + 2], [b + 22, y - 10], [b - 8, G + 46], [a + 20, G + 46]) + eck(H.unterwasser, [a + 12, G + 26], [b - 2, G + 26], [b - 8, G + 46], [a + 20, G + 46])
  + linie(H.haus, 4, [a - 2, y + 12], [b + 16, y + 2]) + reihe(Math.floor((b - a) / 70), (i) => kreis("#2a2a2a", a + 40 + i * 70, y + 34, 5)) + rettungsring(b - 40, y + 40);
const SCHIFFSFARBE = [H.gruen, H.blau, H.rot, H.gruen];

// --- Was auf einem Einwegboden steht. (a, b, y) in Weltpunkten. ---------------------
const EINWEG = {
  /** Fischmarkt: blau-weiss gestreifte Markise auf zwei Pfosten, darunter ein Tresen mit Kisten. */
  markise: (a, b, y, G, nr) => { const f = ["#3b6fa8", "#b5412f", "#3f7a5c"][nr % 3];
    return [a + 8, b - 16].map((x) => kasten(H.holzTief, x, y + 12, 8, G - y - 12, 2)).join("") + kasten("#e9e2d0", a + 18, G - 58, b - a - 36, 58, 2) + kasten("#c7bba0", a + 12, G - 62, b - a - 24, 8, 2)
      + kisten(a + 26, G - 62, 2) + streifen(a - 2, b + 2, y + 12, 20, f) + fest(f, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 26), (i) => i % 2 ? `<rect x="${a + i * 26}" y="${y + 1.3}" width="26" height="${DICKE - 2.6}" fill="#fff"/>` : "")); },
  balkon: (a, b, y) => [a + 24, b - 40].map((x) => eck(H.fuge, [x, y + 12], [x + 16, y + 12], [x + 8, y + 44])).join("") + kasten(H.haus, a + 4, y - 44, b - a - 8, 6, 2)
    + reihe(Math.floor((b - a - 16) / 20), (i) => kasten(H.haus, a + 12 + i * 20, y - 40, 5, 40, 2)) + gesims(a, b, y),
  /** Ladeluke im Giebel: Gesims darunter, Balken mit Rolle darueber. */
  // Ladeluke unter einem Satteldach. Der Kranbalken kommt AUS der Gaube unter dem First heraus und
  // hat eine Strebe darunter - frei daneben hing er lose (Rueckmeldung 23.12.2026).
  gaube: (a, b, y) => eck(H.dach, [a + 10, y - 92], [(a + b) / 2, y - 122], [b - 10, y - 92]) + kasten(H.holzTief, a + 18, y - 94, b - a - 36, 94, 2)
    + kasten(H.tuer, a + 26, y - 62, (b - a - 52) / 2 - 2, 62) + kasten(H.tuer, (a + b) / 2 + 2, y - 62, (b - a - 52) / 2 - 2, 62)
    + linie(H.holzTief, 9, [b - 40, y - 80], [b + 26, y - 80]) + linie(H.holzTief, 6, [b - 18, y - 48], [b + 8, y - 80])
    + kreis(H.teer, b + 20, y - 76, 6) + linie("#59616a", 2, [b + 20, y - 72], [b + 20, y - 30]) + gesims(a, b, y),
  giebel: (a, b, y) => gesims(a, b, y),
  /** Mastkorb: runder Korb um den Mast. */
  mastkorb: (a, b, y, G) => linie(H.holz, 10, [(a + b) / 2, G - 10], [(a + b) / 2, y - 90]) + eck(H.holzTief, [a + 4, y + 12], [b - 4, y + 12], [b - 14, y + 34], [a + 14, y + 34])
    + linie(H.haus, 3, [a + 6, y - 22], [b - 6, y - 22]) + [a + 8, b - 12].map((x) => kasten(H.haus, x, y - 22, 4, 22)).join("") + fest(H.holz, a, y, b - a, DICKE),
  steuerhaus: (a, b, y, G, nr) => { const u = Math.min(G, y + 140);
    return kasten(H.haus, a + 6, y + 8, b - a - 12, u - y - 8, 3) + reihe(3, (i) => kasten(F.glas, a + 16 + i * (b - a - 30) / 3, y + 24, (b - a - 30) / 3 - 8, 30, 2))
      + kasten(SCHIFFSFARBE[nr % 4], a + 6, y + 64, b - a - 12, 8) + linie("#59616a", 3, [b - 20, y], [b - 20, y - 46]) + kreis(F.rot, b - 20, y - 48, 4) + fest(H.haus, a, y, b - a, DICKE, "", 4); },
  deck: (a, b, y, G, nr) => rumpf(a, b, y, G, SCHIFFSFARBE[nr % 4]) + fest(H.holz, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 30), (i) => `<path d="M${a + 30 + i * 30},${y + 1} v${DICKE - 2}" stroke="${H.holzTief}" stroke-width="1.6"/>`)),
  /** Laufsteg am zweiten Kran: Stahltraeger auf zwei Gitterbeinen. */
  kranbahn: (a, b, y, G) => { let s = ""; for (const x of [a + 10, b - 30]) { s += kasten(H.stahl, x, y + 12, 20, G - y - 12) + kasten(H.stahlTief, x, y + 12, 4, G - y - 12);
      for (let q = y + 30; q < G - 30; q += 48) s += linie(H.stahlTief, 3, [x, q], [x + 20, q + 24], [x, q + 48]); }
    return s + reihe(Math.floor((b - a) / 32), (i) => linie(H.stahlTief, 3, [a + i * 32, y + 14], [a + i * 32 + 16, y + 34], [a + i * 32 + 32, y + 14])) + kasten(H.stahl, a, y + 30, b - a, 6)
      + fest(H.stahl, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 26), (i) => i % 2 ? `<rect x="${a + i * 26}" y="${y + 1.3}" width="13" height="${DICKE - 2.6}" fill="#2b2b2b" opacity="0.55"/>` : "")); },
  /** Die Fischhalle: Wellblech, grosses Tor, das Schild. */
  hallendach: (a, b, y, G) => { const m = (a + b) / 2;
    return kasten(H.zink, a - 30, y + 8, b - a + 60, G - y - 8) + reihe(Math.floor((b - a + 60) / 14), (i) => kasten(H.zinkTief, a - 26 + i * 14, y + 10, 4, G - y - 10))
      + kasten("#6b7479", m - 110, G - 170, 220, 170, 2) + reihe(6, (i) => kasten("#7e878c", m - 104, G - 164 + i * 28, 208, 22, 2)) + kasten("#f4f1e8", m - 150, y + 40, 300, 50, 4) + text(m, y + 76, 32, "FISCHHALLE", "#2c5577")
      + fenster(a, y + 120, 44, 50) + fenster(b - 44, y + 120, 44, 50) + fest(H.zinkTief, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 18), (i) => `<path d="M${a + 9 + i * 18},${y + 2} v${DICKE - 4}" stroke="#6d777c" stroke-width="2"/>`)); },
  /** Kuehllaster: Ladeflaeche oben, Fahrerhaus rechts. */
  lastwagen: (a, b, y, G) => kasten("#e9ecef", a + 6, y + 8, b - a - 12, G - y - 52, 4) + kasten("#3b78b5", a + 6, y + 60, b - a - 12, 22) + text((a + b) / 2, y + 77, 18, "FRISCHER FISCH", "#fff")
    + kasten("#3b78b5", b - 2, G - 120, 66, 82, 8) + kasten(F.glas, b + 20, G - 112, 38, 34, 4) + kasten("#59616a", a, G - 46, b - a + 66, 12, 3)
    + [a + 50, a + 108, b + 34].map((x) => kreis("#2b2b2b", x, G - 22, 22) + kreis(F.grau, x, G - 22, 9)).join("") + fest("#e9ecef", a, y, b - a, DICKE, "", 4),
  koje: (a, b, y, G) => [a + 6, b - 14].map((x) => kasten(H.holzTief, x, y + 10, 8, G - y - 10)).join("") + kasten("#c9b48f", a + 10, y - 16, b - a - 20, 16, 6) + fest(H.holz, a, y, b - a, DICKE),
  ponton: (a, b, y) => kasten("#59616a", a + 10, y + 12, b - a - 20, 18, 4) + [a + 30, b - 30].map((x) => kasten("#d7dde0", x - 14, y + 2, 28, 30, 3)).join("") + fest("#a9b0b5", a, y, b - a, DICKE, "", 3),
  /** Das alte Sieltor: Backsteinpfeiler mit Bogen, oben der Laufgang. */
  sieltor: (a, b, y, G) => { const m = (a + b) / 2;
    return mauer(a, b, y + 10, G + 30, H.klinkerTief) + `<path d="M${m - 52},${G + 30} v-90 a52,52 0 0 1 104,0 v90 Z" fill="#2f3438"/>` + kasten(H.holzTief, m - 46, G - 120, 92, 150) + reihe(5, (i) => kasten(H.holz, m - 42, G - 116 + i * 30, 84, 24))
      + kasten(H.fuge, a, y + 46, b - a, 8) + kasten("#f4f1e8", m - 60, y + 66, 120, 34, 3) + text(m, y + 90, 19, "ALTES SIEL", H.klinkerTief)
      + linie(H.teer, 3, [a + 6, y - 30], [b - 6, y - 30]) + reihe(5, (i) => kasten(H.teer, a + 8 + i * (b - a - 20) / 4, y - 30, 4, 30)) + gesims(a, b, y, "#c9b79a"); },
};

/**
 * Die Haeuser der Kaje, hinter Balkonen, Luken und Giebelstufen. Jedes Haus
 * nennt nur seine Flucht; wo man steht, legt das Level fest (EINWEG).
 */
const HAEUSER = [
  // [von, bis, Traufe (Zeile), Giebelhoehe (Punkte), Farbe, Treppengiebel]
  [58.6, 66, 8, 110, H.klinkerHell], [66, 74.4, 7, 140, H.klinker], [74.4, 88.3, 5.2, 170, H.klinkerTief], [88.5, 95, 5, 130, H.klinker],
  [95.3, 101, 2.6, 150, H.klinkerHell, true], [111, 118.3, 4, 150, H.klinkerHell], [118.5, 127.4, 5, 170, H.klinker], [128.3, 134.8, 2.8, 120, H.klinkerTief, true],
  [134.8, 142.5, 6.4, 120, H.klinkerHell], [142.5, 150, 7.5, 110, H.klinker],
  // Hinter der Halle und am Slip
  [300, 312, 7, 130, H.klinkerHell], [314, 326, 6.2, 150, H.klinker], [326, 335.5, 7.4, 110, H.klinkerTief],
];

/** Fischbrötchen-Kiosk: kleines Haus mit Schild und Theke (Theke bei der Zeile der Bude). */
const kiosk = (x, zeile, G) => { const a = x - X(1.9), b = x + X(1.9), t = X(zeile) + 30;
  return kasten("#f4f1e8", a, t - 150, b - a, G - t + 150, 4) + kasten("#3b6fa8", a - 8, t - 170, b - a + 16, 26, 3) + streifen(a - 8, b + 8, t - 146, 18, "#3b6fa8")
    + kasten(F.glas, a + 16, t - 110, b - a - 32, 70, 3) + text(x, t - 152, 17, "FISCHBRÖTCHEN", "#fff") + kasten("#c7bba0", a - 6, t, b - a + 12, 12, 3) + kasten("#e0d6be", a + 6, t + 12, b - a - 12, G - t - 12); };
/** Hinweistafel auf zwei Beinen. */
const tafel = (x, G, z1, z2) => [x - 90, x + 84].map((p) => kasten(H.holzTief, p, G - 140, 6, 140)).join("") + kasten("#f4f1e8", x - 120, G - 220, 240, 84, 6) + kasten("none", x - 116, G - 216, 232, 76, 4)
  + text(x, G - 186, 20, z1, "#2c5577") + text(x, G - 158, 20, z2, "#2c5577");

for (const { name, daten: L } of LEVEL_LISTE) {
  if (!hatHafen(L)) continue;
  const G = X(L.BODEN_ZEILE), lage = { hinten: [], boden: [] };
  const hinten = (von, bis, s) => lage.hinten.push([X(von), X(bis), s]);

  // Deich mit Gras hinter dem Sieltor, Poller an der Kante.
  // Die Halme stehen AUF der Kante, nicht auf fester Hoehe: Wo der Deich abfaellt, schwebten sie sonst
  // in der Luft (Rueckmeldung 23.12.2026). kante() folgt denselben zwei Kurven wie der Umriss.
  const kurve = (p, q, r, t) => (1 - t) ** 2 * p + 2 * (1 - t) * t * q + t * t * r;
  const kante = (x) => { let best = [1e9, 0];
    for (const [a, c, e] of [[[-1, 150], [10, 190], [20, 176]], [[20, 176], [30, 162], [44, 120]]])
      for (let t = 0; t <= 1; t += 0.01) { const kx = kurve(a[0], c[0], e[0], t); if (Math.abs(kx - x) < best[0]) best = [Math.abs(kx - x), kurve(a[1], c[1], e[1], t)]; }
    return G - best[1]; };
  hinten(-1, 44, `<path d="M${X(-1)},${G} L${X(-1)},${G - 150} Q${X(10)},${G - 190} ${X(20)},${G - 176} T${X(44)},${G - 120} L${X(44)},${G} Z" fill="#8fb27a"/>` + reihe(8, (i) => { const x = 2 + i * 5, y = kante(x + 0.5) + 14 + (i % 3) * 6; return linie("#7ea36a", 3, [X(x), y], [X(x + 1), y - 8]); }));
  for (const x of [8, 57, 101.4, 109.4, 149.4, 203.4, 218.6, 233.4, 335.4]) hinten(x - 1, x + 1, poller(X(x), G));
  for (const [a, b, o, h, f, t] of HAEUSER) hinten(a - 1, b + 1, haus(X(a), X(b), X(o), G, { farbe: f, hoch: h, treppe: t, tuerFarbe: Math.round(a) % 2 ? H.tuer : H.tuerBlau }));
  for (const [x, zeile] of L.BUDEN ?? []) hinten(x - 3, x + 3, kiosk(X(x), zeile, G));
  hinten(18, 25, tafel(X(21.2), G, "Die Möwe kommt nur,", "wenn du wegschaust!"));
  // Vor dem Kutter: wie der Pokal aus dem Netz kommt (Rueckmeldung 23.12.2026 - das war nicht klar).
  hinten(257, 264, tafel(X(260.4), G, "Ball an die Winde,", "dann fällt der Pokal!"));
  // Ein Kutter im Hafenbecken unter dem Mastkorb der Kaje.
  hinten(100, 111, rumpf(X(101.6), X(108.6), G - 16, G, H.blau) + kasten(H.holz, X(101.6), G - 16, X(7), 10));
  hinten(370, 380, rumpf(X(371.6), X(377.4), G - 16, G, H.rot) + kasten(H.holz, X(371.6), G - 16, X(5.8), 10));
  for (const [x, n] of [[244, 3], [312, 4], [328, 2]]) hinten(x - 1, x + 4, kisten(X(x), G, n));

  const jeName = {};
  // Die Innenwand des Laderaums ZUERST: Danach gemalt deckte sie die Koje zu, auf der man wieder
  // hinausklettert - von drinnen war nicht zu sehen, wohin (Rueckmeldung 23.12.2026).
  for (const r of L.RUEMPFE ?? [])
    hinten(r.von - 2, r.bis + 3, eck(H.holzTief, [X(r.von + 3), G], [X(r.von + 5), G - 40], [X(r.bis - 5), G - 40], [X(r.bis - 3), G]) + kasten("#3a2f28", X(r.von), X(r.oben) + 10, X(r.bis - r.von), G - X(r.oben) - 10));
  for (const [a, b, o, was] of L.EINWEG ?? []) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`);
    const nr = jeName[was] = (jeName[was] ?? -1) + 1; lage.hinten.push([X(a) - 200, X(b) + 200, EINWEG[was](X(a), X(b), X(o), G, nr)]); }
  // Das Deck des aufgeslippten Kutters, links und rechts der Luke.
  for (const r of L.RUEMPFE ?? []) {
    for (const [von, bis] of rumpfDeck(r)) hinten(von, bis, fest(H.holz, X(von), X(r.oben), X(bis - von), DICKE, reihe(Math.floor(X(bis - von) / 30), (i) => `<path d="M${X(von) + 30 + i * 30},${X(r.oben) + 1} v${DICKE - 2}" stroke="${H.holzTief}" stroke-width="1.6"/>`)));
  }

  // Boden: Klinker auf der Kaje, Bohlen auf dem Steg, mit hellen Kanten zum Wasser.
  for (const [a, b] of L.GELAENDE) for (const [von, bis, art] of HAFEN_BODEN) {
    const x0 = X(Math.max(a, von)) + 5, x1 = X(Math.min(b, bis)) - 5;
    if (x1 <= x0 || (art === "klinker" && HAFEN_BODEN.some(([u, v, k]) => k !== "klinker" && u <= a && b <= v))) continue;
    const muster = art === "klinker" ? "url(#klinker)" : H.holz;
    lage.boden.push([x0 - 8, x1 + 8, fest(muster, x0, G - 0.5, x1 - x0, 27, art === "bohlen" ? reihe(Math.floor((x1 - x0) / 34), (i) => `<path d="M${x0 + 34 + i * 34},${G + 1} v24" stroke="${H.holzTief}" stroke-width="2"/>`) : "", 2)]);
  }

  const auftraege = [], n = hafenZierStuecke(L.LEVEL_BREITE, K), B = HAFEN_ZIER.BREIT;
  for (const { lage: l, oben, hoch } of HAFEN_ZIER.LAGEN) for (let i = 0; i < n; i++)
    auftraege.push(bild(`zier-${name}-${l}-${i}`, i * B, oben, B, hoch, lage[l].filter(([u, v]) => v > i * B - 60 && u < (i + 1) * B + 60).map((e) => e[2]).join("")));
  // Die Bordwand vor dem Laderaum: eigenes Bild, im Spiel wird sie durchsichtig, wenn man drin ist.
  for (const [i, r] of (L.RUEMPFE ?? []).entries()) { const x0 = X(r.von), y = X(r.oben) + DICKE, b = X(r.bis - r.von);
    auftraege.push(bild(`zier-${name}-rumpf-${i}`, x0, y, b, G - y + 3, eck(H.gruen, [x0, y], [x0 + b, y], [x0 + b - 30, G + 3], [x0 + 40, G + 3]) + eck(H.unterwasser, [x0 + 20, G - 40], [x0 + b - 20, G - 40], [x0 + b - 30, G + 3], [x0 + 40, G + 3])
      + linie(H.haus, 5, [x0 + 4, y + 14], [x0 + b - 4, y + 14]) + reihe(Math.floor(b / 80), (j) => kreis("#1f2a24", x0 + 50 + j * 80, y + 46, 7)) + rettungsring(x0 + b - 60, y + 60)
      + kasten("#f4f1e8", x0 + b / 2 - 150, y + 70, 300, 36, 4) + text(x0 + b / 2, y + 96, 20, "AUFGESLIPPTER KUTTER", H.gruen)
      + eck(H.holzTief, [x0 + 60, G + 3], [x0 + 90, G - 34], [x0 + b - 90, G - 34], [x0 + b - 60, G + 3]))); }
  await Promise.all(auftraege);
  console.log(`Hafenkulisse "${name}": ${lage.hinten.length} Teile hinten, ${auftraege.length} Bilder`);
}
