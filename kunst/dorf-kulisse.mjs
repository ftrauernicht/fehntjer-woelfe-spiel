/**
 * HAEUSER, FEHN-MARKT UND PFLASTER - gezeichnet aus den Leveltabellen.
 *
 *   node kunst/dorf-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt fuer jedes Level mit HAEUSER zwei Lagen nach ausgabe/atlas/, in
 * Stuecken von BREIT Punkten: `hinten` (alles hinter dem Wolf) und `boden`
 * (Pflaster und Fliesen auf dem Gelaende). Gezeichnet wird in
 * WELTKOORDINATEN: Ein Dach liegt genau dort, wo EINWEG den Boden hat, und
 * zieht mit um, wenn das Level sich aendert.
 *
 * EINE REGEL: Schwarzer Strich und weisser Saum heissen "darauf kann man
 * stehen" (ADR 0038). Waende, Fenster, Regalware und Vorgaerten haben beides
 * nicht.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { pflasterBis, ZIER } from "../src/logik/dorf.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
const K = 48, DICKE = 14;
const X = (k) => +(k * K).toFixed(1);

// Spielhaeuser kraeftiger, Zierhaeuser blasser - beide ohne Strich.
const F = { wand: "#bd7a68", wandTief: "#a96857", dach: "#8c5348", dachHell: "#9c6054", weiss: "#f1f1ea", glas: "#a9cbd6", glasTief: "#86adba",
  blassWand: "#d0a294", blassDach: "#b58a7f", holz: "#a58a6c", holzTief: "#86704f", gruen: "#4f7a5c", hecke: "#7fa877", blatt: "#94b98a",
  rot: "#b5412f", creme: "#efe9da", cremeTief: "#e0d7c2", grau: "#a9b0b5", grauTief: "#858d93", dunkel: "#4c4a4d" };

let saat = 7;
const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
const kasten = (farbe, x, y, b, h, r = 0) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${b.toFixed(1)}" height="${h.toFixed(1)}" rx="${r}" fill="${farbe}"/>`;
const eck = (farbe, ...p) => `<polygon points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="${farbe}"/>`;
const linie = (farbe, d, ...p) => `<polyline points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${farbe}" stroke-width="${d}" stroke-linecap="round" stroke-linejoin="round"/>`;
const kreis = (farbe, x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${farbe}"/>`;
const text = (x, y, g, t, farbe = F.weiss, mehr = "") => `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${g}" text-anchor="middle" fill="${farbe}" ${mehr}>${t}</text>`;
/** Betretbar: Saum, Strich, Fuellung. `obenauf` liegt innen darauf. */
const fest = (farbe, x, y, b, h, obenauf = "", r = 3) =>
  `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="#fefefe" stroke="#fefefe" stroke-width="8"/>`
  + `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${farbe}" stroke="#000" stroke-width="2.6"/>${obenauf}`;

const MUSTER = `<defs>
 <pattern id="ziegel" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0,8 H24 M0,16 H24 M6,0 V8 M18,8 V16" stroke="#8d4f40" stroke-opacity="0.28" stroke-width="1.2" fill="none"/></pattern>
 <pattern id="pfannen" width="18" height="14" patternUnits="userSpaceOnUse"><path d="M0,0 q9,11 18,0 M-9,7 q9,11 18,0 M9,7 q9,11 18,0" stroke="#5f332b" stroke-opacity="0.3" stroke-width="1.4" fill="none"/></pattern>
 <pattern id="klinker" width="32" height="20" patternUnits="userSpaceOnUse"><rect width="32" height="20" fill="#a9503e"/><rect x="1" y="1" width="14" height="8" fill="#b85c48"/><rect x="17" y="1" width="14" height="8" fill="#a24a39"/><rect x="-7" y="11" width="14" height="8" fill="#ad5542"/><rect x="9" y="11" width="14" height="8" fill="#bd6450"/><rect x="25" y="11" width="14" height="8" fill="#ad5542"/></pattern>
 <pattern id="fliesen" width="48" height="24" patternUnits="userSpaceOnUse"><rect width="48" height="24" fill="#d9d4c6"/><rect x="1" y="1" width="46" height="22" fill="#e9e5d9"/></pattern>
</defs>`;

const fenster = (x, y, b, h) => kasten(F.weiss, x, y, b, h, 2) + kasten(F.glas, x + 4, y + 4, b - 8, h - 8) + kasten(F.weiss, x + b / 2 - 1.5, y, 3, h) + kasten(F.weiss, x, y + h * 0.4, b, 3)
  + kasten(F.weiss, x - 3, y + h - 1, b + 6, 4, 1);
const tuer = (x, G, b = 40, farbe = F.gruen) => kasten(F.weiss, x - 4, G - 88, b + 8, 88, 2) + kasten(farbe, x, G - 84, b, 84) + kasten(F.glas, x + 8, G - 76, b - 16, 26) + kreis(F.weiss, x + b - 7, G - 38, 2.5);
/** Wand von x0 bis x1, oben y0, mit Ziegelfugen. */
const wand = (x0, x1, y0, G, farbe = F.wand) => kasten(farbe, x0, y0, x1 - x0, G - y0) + kasten("url(#ziegel)", x0, y0, x1 - x0, G - y0) + kasten("#00000018", x0, G - 12, x1 - x0, 12);
/** Walmdach: First f0-f1 auf `oben`, Traufe t0-t1 auf `unten`. */
const walm = (f0, f1, oben, t0, t1, unten, farbe = F.dach) => { const p = [[f0, oben], [f1, oben], [t1, unten], [t0, unten]];
  return eck(farbe, ...p) + eck("url(#pfannen)", ...p) + kasten(F.weiss, t0 + 3, unten - 2, t1 - t0 - 6, 6, 2); };
const hecke = (x, b, G) => Array.from({ length: Math.ceil(b / 22) }, (_, i) => kreis(i % 2 ? F.hecke : F.blatt, x + 11 + i * 22, G - 17 - (i * 5) % 7, 15)).join("") + kasten(F.hecke, x, G - 17, b, 17);
const blumen = (x, b, G) => Array.from({ length: Math.floor(b / 13) }, (_, i) => linie(F.hecke, 2, [x + i * 13 + 5, G], [x + i * 13 + 5, G - 13 - (i * 7) % 6])
  + kreis(["#d98a8a", "#e8c877", F.weiss, "#b99acb"][i % 4], x + i * 13 + 5, G - 15 - (i * 7) % 6, 4)).join("");
const zaun = (x, n, G) => kasten(F.weiss, x, G - 27, n * 16, 3) + kasten(F.weiss, x, G - 13, n * 16, 3) + Array.from({ length: n }, (_, i) => kasten(F.weiss, x + i * 16 + 4, G - 34, 7, 34, 3)).join("");
/** Gruene Laterne mit Bogen, wie sie in Ostgrossefehn am Kanal stehen. */
const laterne = (x, G) => linie(F.gruen, 6, [x, G], [x, G - 168]) + kasten(F.gruen, x - 6, G - 34, 12, 34, 2)
  + `<path d="M${x},${G - 160} q0,-34 26,-34 q22,0 22,18" fill="none" stroke="${F.gruen}" stroke-width="4.5"/>` + eck(F.gruen, [x + 36, G - 166], [x + 43, G - 178], [x + 53, G - 178], [x + 60, G - 166])
  + eck("#f4e7b4", [x + 38, G - 165], [x + 58, G - 165], [x + 54, G - 148], [x + 42, G - 148]);
const poller = (x, G) => kasten(F.holzTief, x - 5, G - 40, 10, 40, 2) + kasten(F.weiss, x - 5, G - 42, 10, 11, 2);
const fahrrad = (x, G) => [0, 44].map((d) => `<circle cx="${x + d}" cy="${G - 15}" r="14" fill="none" stroke="${F.dunkel}" stroke-width="2.6"/>`).join("")
  + linie(F.rot, 3.4, [x, G - 15], [x + 13, G - 37], [x + 36, G - 37], [x + 21, G - 15], [x, G - 15]) + linie(F.rot, 3.4, [x + 44, G - 15], [x + 35, G - 46]) + linie(F.dunkel, 3.4, [x + 30, G - 47], [x + 39, G - 46]) + linie(F.dunkel, 4, [x + 8, G - 41], [x + 18, G - 41]);

/** Zierhaus am Strassenrand: blass, niedrig, mit Vorgarten. */
const zierhaus = (x0, b, G, art = 0) => { const x1 = x0 + b, t = G - 122;
  let s = wand(x0, x1, t, G, F.blassWand) + walm(x0 + 46, x1 - 46, t - 84, x0 - 14, x1 + 14, t + 4, F.blassDach) + kasten(F.blassWand, x0 + b * 0.68, t - 104, 22, 40) + kasten(F.weiss, x0 + b * 0.68 - 3, t - 107, 28, 6);
  const m = x0 + b / 2 - 20; s += tuer(m, G, 40, art % 2 ? "#5b7f96" : F.gruen);
  for (let x = x0 + 24; x + 46 < x1 - 12; x += 78) if (x + 50 < m - 4 || x > m + 48) s += fenster(x, G - 90, 44, 50);
  return s + (art % 2 ? zaun(x0 + 8, 7, G) + blumen(x0 + 10, 100, G) + hecke(x1 - 120, 112, G) : hecke(x0 + 4, 120, G) + blumen(x1 - 120, 110, G)); };

// --- Was betretbar ist: ein Zeichner je Name in EINWEG ------------------------
const EINWEG = {
  wartehaus: (a, b, y, G) => kasten(F.glas + "90", a + 14, y + 12, b - a - 28, G - y - 26) + [a + 12, (a + b) / 2, b - 12].map((x) => kasten(F.gruen, x - 3, y + 10, 6, G - y - 10)).join("")
    + kasten(F.holz, a + 30, G - 34, b - a - 60, 8, 2) + [a + 44, b - 50].map((x) => kasten(F.holzTief, x, G - 26, 6, 26)).join("")
    + linie(F.grauTief, 4, [b + 20, G], [b + 20, G - 128]) + kreis(F.gruen, b + 20, G - 134, 17) + kreis("#f2d567", b + 20, G - 134, 14) + text(b + 20, G - 127, 20, "H", F.gruen)
    + fest(F.gruen, a, y, b - a, DICKE),
  rah: (a, b, y) => `<path d="M${a + 8},${y + 10} H${b - 8} q6,16 -8,22 H${a + 16} q-14,-6 -8,-22 Z" fill="${F.cremeTief}"/>` + Array.from({ length: Math.floor((b - a - 30) / 26) }, (_, i) => linie(F.holzTief, 2, [a + 26 + i * 26, y + 10], [a + 24 + i * 26, y + 31])).join("")
    + fest("#a08d76", a, y, b - a, DICKE, "", 7),
  korb: (a, b, y) => eck(F.holzTief, [a + 8, y + 12], [b - 8, y + 12], [b - 34, y + 46], [a + 34, y + 46]) + [0.2, 0.4, 0.6, 0.8].map((t) => linie(F.holz, 3, [a + 8 + (b - a - 16) * t, y + 14], [a + 34 + (b - a - 68) * t, y + 45])).join("")
    + fest("#a08d76", a, y, b - a, DICKE, `<path d="M${a + 4},${y + 9} H${b - 4}" stroke="#7c6a56" stroke-width="3"/>`),
  dach: (a, b, y) => fest("#a4503f", a, y, b - a, DICKE, Array.from({ length: Math.floor((b - a) / 24) }, (_, i) => `<path d="M${a + 24 + i * 24},${y + 1} v${DICKE - 2}" stroke="#000" stroke-width="1.6"/>`).join(""), 6),
  markise: (a, b, y) => { const n = Math.round((b - a) / 24), w = (b - a) / n;
    return Array.from({ length: n }, (_, i) => `<path d="M${a + i * w},${y + 6} h${w} v34 a${w / 2},10 0 0 1 ${-w},0 Z" fill="${i % 2 ? F.weiss : "#c1584a"}"/>`).join("") + fest("#a8342a", a, y, b - a, DICKE); },
  boden: (a, b, y) => [a + 30, b - 40].map((x) => eck(F.holzTief, [x, y + 12], [x + 10, y + 12], [x + 10, y + 46])).join("") + fest("#a08d76", a, y, b - a, DICKE, Array.from({ length: Math.floor((b - a) / 40) }, (_, i) => `<path d="M${a + 40 + i * 40},${y + 1} v${DICKE - 2}" stroke="#5d4d3b" stroke-width="1.6"/>`).join("")),
  ampel: (a, b, y, G) => kasten(F.grauTief, a - 96, y + 1, 12, G - y - 1, 3) + kasten(F.grauTief, a - 96, y + 2, 100, 9, 3) + [0.3, 0.72].map((t) => { const x = a + (b - a) * t;
    return kasten(F.dunkel, x - 13, y + 10, 26, 68, 5) + kreis("#d4574a", x, y + 24, 8) + kreis("#d9b95a", x, y + 44, 8) + kreis("#6fae74", x, y + 64, 8); }).join("") + fest("#9aa3a8", a, y, b - a, DICKE),
  regal: (a, b, y, G, nr) => { let s = "";
    // Ein Regal steht auf dem Boden: Pfosten, darunter Faecher mit blasser Ware.
    for (let f = y + DICKE, n = 0; f < G - 20; f += 66, n++) { const h = Math.min(66, G - f);
      s += kasten("#d3c9b2", a + 6, f, b - a - 12, h);
      if (h > 40) s += ware(a + 12, b - 12, f + h - 6, nr * 3 + n);
      s += kasten("#b3a88f", a + 4, f + h - 6, b - a - 8, 6); }
    return s + [a + 4, b - 11].map((x) => kasten("#9a9079", x, y + 8, 7, G - y - 8)).join("") + fest("#8a9099", a, y, b - a, DICKE, `<path d="M${a + 5},${y + 10} H${b - 5}" stroke="#b5412f" stroke-width="4"/>`); },
  luke: (a, b, y) => [a + 26, b - 32].map((x) => kasten(F.holzTief, x, y - 108, 6, 108)).join("") + [1, 2, 3, 4].map((i) => kasten(F.holz, a + 26, y - i * 22, b - a - 52, 5)).join("") + linie(F.grauTief, 3, [a + 12, y + 4], [a + 12, y - 106]) + linie(F.grauTief, 3, [b - 12, y + 4], [b - 12, y - 106])
    + fest("#a08d76", a, y, b - a, DICKE),
  marktdach: (a, b, y) => fest("#d9dcd8", a, y, b - a, DICKE, `<path d="M${a + 4},${y + 9} H${b - 4}" stroke="#b5412f" stroke-width="5"/>`),
};
/** Ware im Fach: Dosen, Schachteln, Flaschen - blass, damit nichts davon wie Beute aussieht. */
function ware(a, b, y, art) {
  const farben = [["#d8b3a5", "#c7d0c0", "#e3d4ae"], ["#b9ccd3", "#d9c4b4", "#e6ddc9"], ["#c9d3b4", "#e0c5b8", "#cfc6da"]][art % 3];
  let s = "";
  for (let x = a, i = 0; x < b - 18; i++) { const w = 13 + (i * 7 + art * 5) % 12, h = 24 + (i * 11 + art * 7) % 18;
    s += kasten(farben[(i >> 1) % 3], x, y - h, w, h, art % 2 ? 5 : 2) + kasten("#ffffff70", x + 2, y - h * 0.62, w - 4, h * 0.26); x += w + 4; }
  return s;
}

// --- Haeuser: ein Zeichner je Name in HAEUSER -----------------------------------
const HAUS = {
  mast: (a, b, y, G) => { const m = (a + b) / 2, deck = G - 48;
    return kasten(F.holzTief, m - 8, y, 16, deck - y, 4) + kasten(F.holz, m - 5, y, 5, deck - y)
      // Rahen ragen vom Mast bis unter die Bretter, Wanten laufen vom Korb zum Deck.
      + linie(F.holzTief, 7, [m - 196, X(8.9) + 7], [m, X(8.9) + 2]) + linie(F.holzTief, 7, [m, X(6.3) + 2], [m + 162, X(6.3) + 7])
      + [[-560, 0.3], [-420, 0.3], [130, 0.2]].map(([d]) => linie("#8b8577", 1.8, [m, y + 30], [m + d, deck])).join(""); },
  teeladen: (a, b, y, G) => { const m = X(98), t = X(10.3);
    return wand(m, b - 6, t + 8, G, F.wandTief) + wand(a + 10, m + 4, y + 6, G)
      + kasten(F.weiss, m + 26, G - 92, b - m - 108, 70, 3) + kasten(F.glas, m + 32, G - 86, b - m - 120, 58) + kanne(m + 66, G - 30) + kanne(m + 116, G - 30, 0.8) + tuer(b - 66, G, 40, "#5b7f96")
      + kasten("#8f3d30", a + 34, y + 44, m - a - 64, 44, 5) + text((a + 34 + m - 30) / 2, y + 75, 27, "TEELADEN") + fenster(a + 36, y + 122, 54, 72) + fenster(a + 112, y + 122, 54, 72) + fenster(a + 188, y + 122, 44, 72)
      + blumen(a + 30, 220, G); },
  hofladen: (a, b, y, G) => { const t = X(9.6), g1 = X(208.5), g2 = X(212), h1 = X(215);
    return wand(a, X(213), t, G) + walm(g1, g2, y + 4, a - 14, X(213.4), t + 4) + wand(h1 - 18, b + 6, t, G, F.wandTief) + walm(h1, b, y + 4, h1 - 34, b + 22, t + 4, F.dachHell)
      // Heuboden: offene Luke hinter dem Brett, darueber der Kranbalken.
      + eck(F.wand, [a + 18, t], [a + 18, X(7.3) - 104], [a + 144, X(7.3) - 196], [a + 270, X(7.3) - 104], [a + 270, t]) + eck("url(#ziegel)", [a + 18, t], [a + 18, X(7.3) - 104], [a + 144, X(7.3) - 196], [a + 270, X(7.3) - 104], [a + 270, t])
      + linie(F.dachHell, 13, [a - 2, X(7.3) - 92], [a + 144, X(7.3) - 200], [a + 290, X(7.3) - 92])
      + kasten(F.dunkel, a + 46, X(7.3) - 92, 196, 96, 4) + `<path d="M${a + 60},${X(7.3)} q36,-58 84,-40 q52,-12 84,40 Z" fill="#d9bd74"/>` + kasten(F.holzTief, a + 30, X(7.3) - 104, 228, 12, 3)
      + kasten(F.holzTief, a + 60, G - 118, 120, 118) + kasten(F.holz, a + 66, G - 112, 52, 112) + kasten(F.holz, a + 122, G - 112, 52, 112) + [a + 66, a + 122].map((x) => linie(F.holzTief, 4, [x + 4, G - 8], [x + 48, G - 106])).join("")
      + kasten(F.gruen, a + 226, G - 160, 190, 42, 5) + text(a + 321, G - 130, 26, "HOFLADEN") + fenster(a + 230, G - 100, 54, 58) + fenster(a + 306, G - 100, 54, 58) + fenster(a + 382, G - 100, 54, 58)
      + tuer(h1 + 150, G) + fenster(h1 + 26, G - 100, 50, 58) + fenster(h1 + 226, G - 100, 50, 58) + kisten(h1 + 30, G) + hecke(h1 + 214, 110, G); },
  haus: (a, b, y, G) => { const t = X(10); return wand(a - 2, b + 2, t, G) + walm(a, b, y + 4, a - 26, b + 26, t + 4) + tuer((a + b) / 2 - 20, G, 40, "#5b7f96") + fenster(a + 22, G - 96, 52, 56) + fenster(b - 74, G - 96, 52, 56) + blumen(a + 6, 96, G) + blumen(b - 100, 96, G); },
  "fehn-markt": (a, b, y, G) => markt(a, b, y, G),
};
const kanne = (x, y, m = 1) => `<g transform="translate(${x} ${y}) scale(${m})"><path d="M-20,0 q-8,-26 8,-32 h24 q16,6 8,32 Z M-18,-22 q-16,0 -18,-16 l8,-2 q2,10 12,10 Z M28,-26 q16,2 10,14 q-4,8 -14,6" fill="#f7f3e6" stroke="#b9a98a" stroke-width="2"/><circle cx="8" cy="-36" r="4" fill="#b5412f"/><circle cx="4" cy="-16" r="6" fill="#d98a8a"/></g>`;
const kisten = (x, G) => [["#d98f5a", 0], ["#b9c777", 56]].map(([f, d]) => Array.from({ length: 5 }, (_, i) => kreis(f, x + d + 8 + i * 9, G - 32 - (i % 2) * 4, 6)).join("") + kasten(F.holz, x + d, G - 30, 50, 30, 2) + kasten(F.holzTief, x + d, G - 17, 50, 3)).join("");

/** Der Fehn-Markt: aufgeschnitten, man laeuft durch. Ein hoher Mittelteil traegt das Dach. */
function markt(a, b, y, G) {
  const niedrig = X(2.2), l = X(345), r = X(370), ein = X(317), aus = X(398);
  let s = kasten(F.creme, l, y + 8, r - l, G - y) + kasten(F.creme, a, niedrig, b - a, G - niedrig);
  // Aussen Klinker mit Schild, innen Wandfarbe mit rotem Band.
  s += kasten(F.rot, a, niedrig, l - a, 16) + kasten(F.rot, r, niedrig, b - r, 16) + kasten(F.cremeTief, ein, X(3.1), aus - ein, 5);
  s += wand(a, ein, niedrig + 16, G) + wand(aus, b, niedrig + 16, G);
  for (const [x0, x1, was] of [[a, ein, "FEHN-MARKT"], [aus, b, "BIS BALD!"]]) { const m = (x0 + x1) / 2;
    s += kasten(F.rot, x0 + 10, X(5), x1 - x0 - 20, 58, 6) + text(m, X(5) + 40, 30, was) + kasten(F.weiss, m - 74, X(8.2), 148, G - X(8.2), 3) + kasten(F.glas, m - 68, X(8.2) + 6, 66, G - X(8.2) - 6) + kasten(F.glas, m + 2, X(8.2) + 6, 66, G - X(8.2) - 6); }
  // Oberlicht im hohen Teil.
  for (let x = l + 40; x < r - 90; x += 112) s += kasten(F.glas, x, y + 34, 84, 46, 3);
  // Wandregale, Schilder, Lampen: alles blass.
  const bogen = [["OBST &amp; GEMÜSE", 323], ["BROT", 333], ["TEE &amp; KAFFEE", 342.4], ["ZUCKER", 362.5], ["MOLKEREI", 369], ["KASSEN", 384]];
  for (let x = ein + 18, i = 0; x < X(371); x += 168, i++) { s += kasten("#e2dac7", x, X(9.4), 150, G - X(9.4));
    for (const f of [10.6, 11.8, 12.9]) s += ware(x + 6, x + 148, X(f), i + f | 0) + kasten("#cfc5ae", x, X(f), 150, 4); }
  for (const [t, x] of bogen) { const w = t.replace("&amp;", "&").length * 12 + 34; s += linie(F.grau, 2, [X(x) - w / 3, X(3.1)], [X(x) - w / 3, X(3.7)]) + linie(F.grau, 2, [X(x) + w / 3, X(3.1)], [X(x) + w / 3, X(3.7)]) + kasten("#c9786a", X(x) - w / 2, X(3.7), w, 30, 4) + text(X(x), X(3.7) + 22, 18, t, "#fbf6ea"); }
  for (let x = 320; x < 397; x += 6.5) if (x < 344 || x > 371) s += kasten(F.weiss, X(x), X(3.1) + 4, 110, 8, 4);
  // Kassenzone: Nummern ueber den Baendern, Fenster nach draussen.
  for (const [i, x] of [374, 381.5, 390.35].entries()) s += kasten(F.grau, X(x) + 200, X(7.4), 5, G - X(7.4)) + kasten("#c9786a", X(x) + 180, X(6.6), 44, 40, 6) + text(X(x) + 202, X(6.6) + 29, 26, String(i + 1), "#fbf6ea");
  for (const x of [372.4, 378.8, 386.6, 394.4]) s += kasten(F.weiss, X(x), X(8.6), 108, 130, 3) + kasten(F.glas, X(x) + 5, X(8.6) + 5, 98, 120);
  return s;
}

await mkdir(ZIEL, { recursive: true });
const bild = (name, x, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ZIER.BREIT}" height="${ZIER.HOCH}" viewBox="${x} ${ZIER.OBEN} ${ZIER.BREIT} ${ZIER.HOCH}">${MUSTER}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));
for (const { name, daten: L } of LEVEL_LISTE) {
  if (!L.HAEUSER?.length) continue;
  const G = X(L.BODEN_ZEILE), hinten = [], boden = [];
  const land = (x0, x1) => L.GELAENDE.some(([a, b]) => x0 >= a && x1 <= b);
  const strassen = (L.QUERUNGEN ?? []).map((q) => [q.x - 0.5, q.x + 6.5]);
  const belegt = [...strassen, ...L.HAEUSER.filter((h) => h[1] - h[0] > 2).map((h) => [h[0] - 1, h[1] + 1]), ...L.EINWEG.filter((e) => e[3] === "wartehaus").map((e) => [e[0] - 0.5, e[1] + 1]),
    [L.STADION.x - 8, 1e9], ...L.KLAPPEN.map((k) => [k.x - 4, k.x + 9])];
  const frei = (x0, x1) => land(x0, x1) && !belegt.some(([a, b]) => x1 > a && x0 < b);
  // Zierhaeuser in jede Luecke, die eins fasst; Laternen und Poller dazwischen.
  let art = 0;
  for (let x = 1; x < L.LEVEL_BREITE; x += 0.5) {
    const b = [8.2, 6.6, 9.4][art % 3];
    if (!frei(x - 0.4, x + b + 0.4)) { continue; }
    hinten.push([X(x) - 20, X(x + b) + 20, zierhaus(X(x), X(b), G, art++)]); belegt.push([x - 0.4, x + b + 0.4]);
    x += b + 2.4 + (art % 2) * 1.4;
  }
  for (let x = 2.5, letzte = -20; x < L.LEVEL_BREITE; x += 0.5) if (x - letzte > 13 && frei(x - 0.3, x + 1.4)) { hinten.push([X(x) - 10, X(x) + 70, laterne(X(x), G)]); belegt.push([x - 0.3, x + 1.4]); letzte = x; }
  for (const [a, b] of L.KANAL) for (const x of [a - 0.5, b + 0.5]) if (!L.KLAPPEN.some((k) => Math.abs(k.x - x) < 2 || Math.abs(k.x + 8 - x) < 2)) hinten.push([X(x) - 10, X(x) + 10, poller(X(x), G)]);
  const rad = L.HAEUSER.find((h) => h[3] === "fehn-markt"); if (rad) hinten.push([X(rad[0]) - 190, X(rad[0]), fahrrad(X(rad[0]) - 170, G) + fahrrad(X(rad[0]) - 90, G)]);

  for (const [a, b, o, was] of L.HAEUSER) { if (!HAUS[was]) throw new Error(`Kein Zeichner fuer das Haus "${was}"`); hinten.push([X(a) - 600, X(b) + 200, HAUS[was](X(a), X(b), X(o), G)]); }
  for (const [i, [a, b, o, was]] of L.EINWEG.entries()) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`); hinten.push([X(a) - 110, X(b) + 60, EINWEG[was](X(a), X(b), X(o), G, i)]); }

  // Pflaster auf dem Gelaende, Fliesen im Markt, Rasen am Stadion.
  const innen = L.HAEUSER.filter((h) => h[3] === "fehn-markt").map((h) => [h[0], h[1]]), rasen = pflasterBis(L);
  for (const [a, b] of L.GELAENDE) {
    const kanten = [a, b, ...innen.flat(), rasen].filter((x) => x >= a && x <= b).sort((p, q) => p - q);
    for (let i = 1; i < kanten.length; i++) { const [p, q] = [kanten[i - 1], kanten[i]]; if (q - p < 0.1 || p >= rasen) continue;
      const fliese = innen.some(([u, v]) => p >= u && q <= v), x0 = X(p) + (p === a ? 5 : 0), x1 = X(q) - (q === b ? 5 : 0);
      // Wo das Land am Wasser endet, braucht auch die Erde ihren Rand.
      for (const [ist, x] of [[p === a, x0 + 1], [q === b, x1 - 1]]) if (ist)
        boden.push([x - 8, x + 8, linie("#fefefe", 8, [x, G + 20], [x, 740]) + linie("#000", 3, [x, G + 20], [x, 740])]);
      boden.push([x0 - 8, x1 + 8, fest(fliese ? "url(#fliesen)" : "url(#klinker)", x0, G - 0.5, x1 - x0, 27, "", 2)]); }
  }
  const stuecke = Math.ceil(L.LEVEL_BREITE * K / ZIER.BREIT), auftraege = [];
  for (const [lage, liste] of [["hinten", hinten], ["boden", boden]])
    for (let i = 0; i < stuecke; i++) { const x = i * ZIER.BREIT;
      auftraege.push(bild(`zier-${name}-${lage}-${i}`, x, liste.filter(([u, v]) => v > x && u < x + ZIER.BREIT).map((e) => e[2]).join(""))); }
  await Promise.all(auftraege);
  console.log(`Dorfkulisse "${name}": ${hinten.length} Teile hinten, ${boden.length} Boeden, ${auftraege.length} Bilder`);
}
