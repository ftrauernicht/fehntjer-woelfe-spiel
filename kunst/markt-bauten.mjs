/**
 * BAUTEN DES GALLIMARKTS - ein Zeichner je Ding, in Weltkoordinaten.
 * Zusammengesetzt werden sie in kunst/markt-kulisse.mjs.
 *
 * Schwarzer Strich und weisser Saum heissen "darauf kann man stehen"
 * (ADR 0038). Kein echter Name: Fahrgeschaefte, Buden und die drei Herolde
 * sind erfunden. Vorbild fuer Rathaus und Waage ist Leer, neu gezeichnet.
 */
import { eck, fest, kasten, kreis, linie } from "./formen.mjs";

export const K = 48, DICKE = 14;
export const X = (k) => +(k * K).toFixed(1);
export const F = { ziegel: "#b56f5c", ziegelTief: "#a05e4d", sand: "#e6dcc6", sandTief: "#cfc3a8", dach: "#7d4a41", schiefer: "#6f8288", glas: "#a9cbd6", weiss: "#f1f1ea",
  holz: "#a58a6c", holzTief: "#86704f", rot: "#b5412f", blau: "#4f7fae", gelb: "#e2b844", gruen: "#4f7a5c", lila: "#7c6296", grau: "#a9b0b5", grauTief: "#858d93", dunkel: "#4c4a4d", nacht: "#2b2742" };
export const text = (x, y, g, t, farbe = F.weiss) => `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-weight="bold" font-size="${g}" text-anchor="middle" fill="${farbe}">${t}</text>`;
export const reihe = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join("");

// --- Bausteine -----------------------------------------------------------------
const fenster = (x, y, b, h) => kasten(F.sand, x - 4, y - 4, b + 8, h + 8, 1) + kasten(F.glas, x, y, b, h) + kasten(F.weiss, x + b / 2 - 1.5, y, 3, h) + kasten(F.weiss, x, y + h * 0.38, b, 3);
const bogenfenster = (x, y, b, h) => `<path d="M${x - 4},${y + h + 4} v${-h} a${b / 2 + 4},${b / 2 + 4} 0 0 1 ${b + 8},0 v${h} Z" fill="${F.sand}"/><path d="M${x},${y + h} v${-h + 2} a${b / 2},${b / 2} 0 0 1 ${b},0 v${h - 2} Z" fill="${F.glas}"/>` + kasten(F.weiss, x + b / 2 - 1.5, y - b / 2 + 3, 3, h + b / 2 - 3);
const mauer = (x0, x1, y0, G, farbe = F.ziegel) => kasten(farbe, x0, y0, x1 - x0, G - y0) + kasten("url(#ziegel)", x0, y0, x1 - x0, G - y0);
/** Helle Sandsteinbaender, wie sie Bauten dieser Zeit haben. */
const baender = (x0, x1, ...ys) => ys.map((y) => kasten(F.sand, x0, y, x1 - x0, 7)).join("");
const ecksteine = (x, y0, G) => reihe(Math.floor((G - y0) / 34), (i) => kasten(F.sand, x - (i % 2 ? 7 : 11), y0 + i * 34, i % 2 ? 14 : 22, 17));
export const streifen = (x0, x1, y, h, farbe) => { const n = Math.round((x1 - x0) / 26), w = (x1 - x0) / n;
  return reihe(n, (i) => `<path d="M${x0 + i * w},${y} h${w} v${h} a${w / 2},9 0 0 1 ${-w},0 Z" fill="${i % 2 ? F.weiss : farbe}"/>`); };
const haengt = (x0, y0, x1, y1, tief) => (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * tief * t * (1 - t)];
const punkte = (n, P) => Array.from({ length: n + 1 }, (_, i) => P(i / n));
/** Wimpelkette von A nach B, sie haengt durch. */
export const wimpel = (x0, y0, x1, y1, tief = 34) => { const n = Math.round((x1 - x0) / 34), P = haengt(x0, y0, x1, y1, tief);
  return linie("#8b8577", 1.8, ...punkte(n, P)) + reihe(n, (i) => { const [x, y] = P((i + 0.5) / n); return eck(["#c1584a", F.weiss, "#6d93b8", "#e2bf62"][i % 4], [x - 9, y], [x + 9, y], [x, y + 20]); }); };

const SCHEIN = ["#ffdf85", "#ffab7a", "#a6dcff", "#ffdf85", "#c3f0a4"];
export const SCHEINE = `<defs>${SCHEIN.map((c, i) => `<radialGradient id="s${i}"><stop offset="0" stop-color="${c}" stop-opacity="0.85"/><stop offset="0.35" stop-color="${c}" stop-opacity="0.3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}</defs>`;
export const schein = (x, y, r, f = 0) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#s${f})"/>` + kreis("#fff8dc", x, y, Math.min(5, r / 4));
/** Lampenkette: tagsueber matte Birnen, abends kommt im Bild "licht" der Schein dazu. */
export const kette = (x0, y0, x1, y1, tief = 30) => { const p = punkte(Math.round((x1 - x0) / 40), haengt(x0, y0, x1, y1, tief)), f = ["#f6d77a", "#f0a37c", "#a9d3e6", "#f6d77a", "#b7dba0"];
  return { hinten: linie("#6f6a60", 1.8, ...p) + p.map(([x, y], i) => kreis(f[i % 5], x, y + 5, 5)).join(""), licht: p.map(([x, y], i) => schein(x, y + 5, 24, i % 5)).join("") }; };
export const mast = (x, G, h) => kasten(F.holzTief, x - 4, G - h, 8, h, 2) + kreis(F.gelb, x, G - h - 4, 6);

// --- Viehmarkt -------------------------------------------------------------------
export const kuh = (x, G, s = 1) => `<g transform="translate(${x} ${G}) scale(${s} 1)"><rect x="-44" y="-58" width="84" height="36" rx="13" fill="#e8ebe6"/>` + [-36, -24, 20, 31].map((d) => kasten("#d6dbd6", d, -26, 8, 26, 2)).join("")
  + `<path d="M34,-56 q20,-16 30,-2 l6,16 q-2,10 -14,8 l-18,-6 Z" fill="#e8ebe6"/><path d="M58,-34 l12,-6 q4,10 -8,12 Z" fill="#dcb0a4"/><path d="M42,-62 l-8,-8 M54,-64 l3,-9" stroke="#b7ad98" stroke-width="4" stroke-linecap="round"/><g fill="#6d6a6c"><ellipse cx="-22" cy="-46" rx="14" ry="10"/><ellipse cx="12" cy="-38" rx="12" ry="9"/><circle cx="56" cy="-52" r="2.4"/></g><path d="M-43,-52 q-10,10 -6,28" stroke="#d6dbd6" stroke-width="4" fill="none"/></g>`;
export const gatter = (x, b, G) => { const n = Math.round(b / 46), w = b / n; return [16, 34, 52].map((y) => kasten("#b9a688", x, G - y, b, 6, 2)).join("") + reihe(n + 1, (i) => kasten("#a08a69", x + i * w - 4, G - 64, 9, 64, 2)); };

// --- Leute -------------------------------------------------------------------------
/** Eine Person als ruhige Figur: von weitem erkennbar, ohne Gesicht. */
const person = (x, G, h, rock, hose, hut = "") => kasten(hose, x - 8, G - h * 0.42, 7, h * 0.42, 2) + kasten(hose, x + 1, G - h * 0.42, 7, h * 0.42, 2) + eck(rock, [x - 10, G - h * 0.78], [x + 10, G - h * 0.78], [x + 13, G - h * 0.34], [x - 13, G - h * 0.34])
  + kreis("#dcb59b", x, G - h * 0.87, +(h * 0.1).toFixed(1)) + hut;
/** Die drei Herolde: Ausrufer mit Rolle, Trommler, Hellebardentraeger. */
const herolde = (x, G) => { const h = 74, k = G - h * 0.93, hut = (p, f) => eck(F.dunkel, [p - 13, k], [p + 13, k], [p + 8, k - 8], [p - 8, k - 8]) + linie(f, 3, [p + 4, k - 7], [p + 14, k - 18]);
  return person(x, G, h, F.rot, F.sand, hut(x, F.weiss)) + kasten(F.weiss, x + 8, G - 52, 12, 24, 2) + linie("#dcb59b", 4, [x + 8, G - 54], [x + 15, G - 42])
    + person(x + 52, G, h, F.blau, F.sand, hut(x + 52, F.gelb)) + kasten(F.gelb, x + 41, G - 40, 24, 18, 3) + kasten(F.weiss, x + 41, G - 42, 24, 5, 2) + linie(F.holzTief, 3, [x + 42, G - 54], [x + 50, G - 43]) + linie(F.holzTief, 3, [x + 64, G - 54], [x + 56, G - 43])
    + person(x - 52, G, h, F.gruen, F.sand, hut(x - 52, F.rot)) + linie(F.holzTief, 4, [x - 70, G], [x - 70, G - 108]) + eck(F.grau, [x - 70, G - 128], [x - 65, G - 106], [x - 75, G - 106]) + eck(F.grau, [x - 72, G - 110], [x - 88, G - 106], [x - 72, G - 94]); };
const blase = (x, y, b, t, u) => `<path d="M${x - b / 2 + 12},${y} h${b - 24} q12,0 12,12 v32 q0,12 -12,12 h${-b / 2 + 22} l-10,16 l-10,-16 h${-b / 2 + 22} q-12,0 -12,-12 v-32 q0,-12 12,-12 Z" fill="#fbfaf4"/>` + text(x, y + 25, 19, t, F.dunkel) + text(x, y + 46, 15, u, F.dunkel);

// --- Buden ---------------------------------------------------------------------------
/** Ein Marktstand, blass und niedrig: Kulisse, nichts zum Draufspringen. */
export const stand = (x, b, G, name, farbe) => kasten("#ece4d2", x + 8, G - 128, b - 16, 128) + kasten("#d8cdb5", x + 8, G - 52, b - 16, 52) + kasten("#c7b897", x + 2, G - 56, b - 4, 8, 2)
  + reihe(Math.floor((b - 40) / 24), (i) => kreis(["#cf9d74", "#d9bd85", "#c2a08f"][i % 3], x + 30 + i * 24, G - 64, 8)) + kasten(farbe, x, G - 166, b, 34, 4) + text(x + b / 2, G - 142, 19, name, "#fbf6ea") + streifen(x - 4, x + b + 4, G - 134, 18, farbe);
const herz = (x, y) => `<path d="M${x},${y + 26} C${x - 44},${y - 4} ${x - 22},${y - 32} ${x},${y - 12} C${x + 22},${y - 32} ${x + 44},${y - 4} ${x},${y + 26} Z" fill="#8a5535"/><path d="M${x},${y + 18} C${x - 32},${y - 4} ${x - 18},${y - 24} ${x},${y - 5} C${x + 18},${y - 24} ${x + 32},${y - 4} ${x},${y + 18} Z" fill="none" stroke="#fbf3e2" stroke-width="3"/>`;
const stern = (x, y, m = 1) => eck(F.gelb, ...Array.from({ length: 10 }, (_, i) => { const r = (i % 2 ? 13 : 31) * m, w = Math.PI * i / 5 - Math.PI / 2; return [x + r * Math.cos(w), y + r * Math.sin(w)]; }));
const kringel = (x, y) => kreis("#b9783f", x, y, 27) + kreis("#e9b9c2", x, y - 1, 22) + kreis(F.sand, x, y, 9) + [[-14, -8], [4, -17], [15, 3], [-8, 14], [8, 13]].map(([dx, dy], i) => kasten([F.weiss, F.blau, F.gelb][i % 3], x + dx - 3, y + dy - 1, 6, 3, 1)).join("");
const spiegel = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="31" fill="${F.gelb}"/><ellipse cx="${x}" cy="${y}" rx="18" ry="25" fill="${F.glas}"/>` + linie(F.weiss, 4, [x - 8, y + 8], [x + 6, y - 12]);
const BUDEN = [["SPIEGELHAUS", "#4f7fae", "#6b97c1", spiegel], ["BERLINER", "#b4576a", "#c77384", kringel], ["LOSBUDE", "#4f7a5c", "#6a9576", stern], ["LEBKUCHEN", "#a8503c", "#be6a55", herz]];
const birnen = (a, b, y) => reihe(Math.floor((b - a) / 24), (i) => kreis("#ffe9a8", a + 12 + i * 24, y + 7, 3.2));
/** Bude mit hoher Schaufront: unten Tresen unter Markise, oben das Schild. */
const bude = (a, b, y, G, nr) => { const [name, farbe, zweit, bildchen] = BUDEN[nr % 4], m = (a + b) / 2, t = G - 178, sy = y + 34 + Math.max(0, (t - y - 170) / 4);
  let s = kasten(farbe, a + 8, y + 8, b - a - 16, t - y);
  for (let r = 0; y + 60 + r * 44 < t; r++) for (let x = a + 34; x < b - 24; x += 44) { const q = y + 44 + r * 44; s += eck(zweit, [x, q - 16], [x + 12, q], [x, q + 16], [x - 12, q]); }
  s += kasten(F.sand, a + 18, sy, b - a - 36, 62, 8) + kasten(farbe, a + 24, sy + 6, b - a - 48, 50, 5) + text(m, sy + 41, Math.min(29, (b - a - 64) / name.length * 1.42), name, "#fff8e2");
  if (t - sy > 170) s += kreis(F.sand, m, sy + 118, 42) + bildchen(m, sy + 118);
  s += [a + 8, b - 14].map((x) => kasten(F.sand, x, y + 8, 6, G - y - 8)).join("") + reihe(Math.floor((t - y - 20) / 34), (i) => kreis("#f6d77a", a + 11, y + 30 + i * 34, 4.5) + kreis("#f6d77a", b - 11, y + 30 + i * 34, 4.5));
  s += kasten("#f0e5cb", a + 14, t, b - a - 28, G - t) + kasten(zweit, a + 10, G - 60, b - a - 20, 60) + kasten(F.sand, a + 4, G - 66, b - a - 8, 9, 2) + streifen(a + 2, b - 2, t - 4, 26, farbe);
  s += reihe(Math.floor((b - a - 50) / 30), (i) => (i % 2 ? kasten("#d8a25c", a + 32 + i * 30, G - 84, 18, 18, 4) : kreis("#c98a55", a + 40 + i * 30, G - 76, 10)));
  return s + fest(farbe, a, y, b - a, DICKE, birnen(a, b, y)); };
export const dosenbude = (a, b, G) => { const o = G - 232;
  return kasten("#efe3c8", a + 8, o + 40, b - a - 16, G - o - 40) + kasten("#c9b48d", a + 8, G - 34, b - a - 16, 34)
    + [0, 1].map((e) => kasten("#b39c74", a + 20, o + 112 + e * 46, b - a - 40, 7) + reihe(Math.floor((b - a - 60) / 40), (i) => kasten(["#cc9999", "#9bb3c4", "#d9c084"][(i + e) % 3], a + 34 + i * 40, o + 88 + e * 46, 20, 24, 8))).join("")
    + kasten(F.rot, a, o, b - a, 42, 6) + text((a + b) / 2, o + 31, 27, "DOSENWERFEN", "#fff3cf") + streifen(a - 4, b + 4, o + 42, 20, F.rot); };

// --- Was betretbar ist: ein Zeichner je Name in EINWEG ---------------------------
/** Wagen fuer Vieh: Lattenwand, Raeder, Rampe. Der hohe hat zwei Etagen. */
const viehwagen = (a, b, y, G) => { const u = G - 34; let s = kasten("#8d9a8a", a + 8, y + 8, b - a - 16, u - y - 8, 4);
  for (let l = y + 30, i = 0; l < u - 30; l += 62, i++) s += kasten("#5d6660", a + 26, l, b - a - 52, 34, 3) + reihe(Math.floor((b - a - 60) / 42), (n) => kasten("#a5b1a2", a + 44 + n * 42, l - 2, 9, 38)) + kasten("#aebaab", a + 12, l + 44, b - a - 24, 5);
  return s + eck(F.holzTief, [a + 10, u], [a + 10, u + 8], [a - 54, G], [a - 66, G]) + kasten("#59616a", a + 4, u - 4, b - a - 8, 12, 3) + [a + 52, a + 98, b - 60].map((x) => kreis("#3d3b3c", x, G - 22, 22) + kreis(F.grau, x, G - 22, 9)).join("")
    + fest("#9aa59a", a, y, b - a, DICKE, `<path d="M${a + 5},${y + 9} H${b - 5}" stroke="#6f7a70" stroke-width="3"/>`); };
const pfannendach = (...p) => eck(F.dach, ...p) + eck("url(#pfannen)", ...p);
const gesims = (a, b, y) => fest(F.sand, a, y, b - a, DICKE, `<path d="M${a + 5},${y + 9} H${b - 5}" stroke="${F.sandTief}" stroke-width="3"/>`);

export const EINWEG = {
  viehwagen,
  /** Die Waage: Backstein, helle Eckquader, Walmdach mit Laterne. */
  waagedach: (a, b, y, G) => { const m = (a + b) / 2; return pfannendach([a - 6, y + 4], [a + 62, y - 104], [b - 62, y - 104], [b + 6, y + 4])
      + kasten(F.sand, m - 24, y - 154, 48, 54, 2) + kasten(F.glas, m - 14, y - 144, 28, 36) + `<path d="M${m - 32},${y - 152} q32,-44 64,0 Z" fill="${F.schiefer}"/>` + linie(F.schiefer, 4, [m, y - 170], [m, y - 196]) + kreis(F.gelb, m, y - 198, 5)
      + mauer(a + 8, b - 8, y + 10, G) + ecksteine(a + 18, y + 16, G) + ecksteine(b - 18, y + 16, G) + baender(a + 8, b - 8, y + 168, G - 14)
      + [a + 46, m - 24, b - 94].map((x) => bogenfenster(x, y + 62, 48, 78)).join("") + `<path d="M${m - 40},${G} v-70 a40,40 0 0 1 80,0 v70 Z" fill="${F.sand}"/><path d="M${m - 31},${G} v-68 a31,31 0 0 1 62,0 v68 Z" fill="${F.gruen}"/>` + kasten("#3f6249", m - 1.5, G - 96, 3, 96)
      + kasten(F.sand, m - 84, y + 184, 168, 36, 4) + text(m, y + 210, 23, "DIE WAAGE", F.ziegelTief) + fenster(a + 36, G - 92, 42, 52) + fenster(b - 78, G - 92, 42, 52) + gesims(a, b, y); },
  balkon: (a, b, y) => [a + 34, b - 48].map((x) => eck(F.sandTief, [x, y + 12], [x + 16, y + 12], [x + 8, y + 46])).join("") + kasten(F.sand, a + 6, y - 46, b - a - 12, 6, 2) + reihe(Math.floor((b - a - 20) / 22), (i) => kasten(F.sandTief, a + 14 + i * 22, y - 42, 7, 42, 3)) + gesims(a, b, y),
  turm: gesims,
  rathausdach: (a, b, y) => fest("#8a5046", a, y, b - a, DICKE, reihe(Math.floor((b - a) / 24), (i) => `<path d="M${a + 24 + i * 24},${y + 1} v${DICKE - 2}" stroke="#000" stroke-width="1.6"/>`), 5),
  scooterdach: (a, b, y, G, nr) => { const t = ["AUTO", "SCOOTER", "EINSTEIGEN!"][nr % 3], m = (a + b) / 2, h = 62;
    return [a + 14, b - 24].map((x) => kasten(F.grauTief, x, y + 10, 10, G - y - 10) + reihe(Math.floor((G - y - 110) / 46), (i) => kreis("#f6d77a", x + 5, y + 92 + i * 46, 4))).join("")
      + kasten("#3f5f94", a + 4, y + 8, b - a - 8, h, 8) + kasten(F.rot, a + 4, y + h - 2, b - a - 8, 10, 3) + text(m, y + 50, Math.min(36, (b - a - 30) / t.length * 1.4), t, "#fff3cf") + fest(F.rot, a, y, b - a, DICKE, birnen(a, b, y)); },
  bude,
  kartenhaus: (a, b, y, G) => { const m = (a + b) / 2; return kasten(F.lila, a + 12, y + 8, b - a - 24, G - y - 8) + kasten(F.nacht, m - 34, y + 46, 68, 44, 22) + kasten(F.gelb, m - 42, y + 88, 84, 8, 2) + text(m, G - 12, 21, "KASSE", "#f0e5cb") + streifen(a + 4, b - 4, y + 10, 18, F.lila) + fest(F.lila, a, y, b - a, DICKE); },
  /** Nur Dach und was dahinter aufragt; die Front liegt im eigenen Bild davor. */
  geisterbahn: (a, b, y) => { const turm = (x, w, h) => kasten("#5d5273", x, y - h, w, h + 6) + reihe(4, (i) => kasten("#5d5273", x + i * w / 3.5, y - h - 14, w / 7, 16)) + `<path d="M${x + w / 2 - 12},${y - h + 64} v-22 a12,14 0 0 1 24,0 v22 Z" fill="#e8cf6d"/>`;
    return turm(a + 150, 96, 128) + turm(b - 320, 120, 168) + eck("#4b4160", [a + 480, y + 4], [a + 560, y - 92], [a + 640, y + 4]) + fest("#6d5f86", a, y, b - a, DICKE, reihe(Math.floor((b - a) / 40), (i) => `<path d="M${a + 40 + i * 40},${y + 1} v${DICKE - 2}" stroke="#3d3552" stroke-width="1.8"/>`)); },
  /** Holzgeruest ueber der Wildwasserbahn. */
  aussicht: (a, b, y, G) => { let s = ""; const l = a + 22, r = b - 30;
    for (let f = y + 12, i = 0; f < G - 20; f += 112, i++) { const u = Math.min(G, f + 112); s += linie("#b5a48c", 5, i % 2 ? [l, f] : [r, f], i % 2 ? [r, u] : [l, u]) + kasten("#b5a48c", l, u - 6, r - l, 6); }
    return s + [l - 5, r - 5].map((x) => kasten(F.holzTief, x, y + 10, 11, G - y - 10)).join("") + linie("#8b8577", 3, [a + 10, y - 40], [b - 10, y - 40]) + reihe(6, (i) => kasten("#8b8577", a + 12 + i * (b - a - 28) / 5, y - 42, 5, 44))
      + fest("#a08d76", a, y, b - a, DICKE, reihe(Math.floor((b - a) / 40), (i) => `<path d="M${a + 40 + i * 40},${y + 1} v${DICKE - 2}" stroke="#5d4d3b" stroke-width="1.6"/>`)); },
};

/** Das Rathaus hinter Balkon, Turm und Dach: Backstein, Baender, Treppengiebel, Haube. Gibt [von, bis, svg]. */
export function rathaus(L, G) {
  const [bal, tur, dac] = ["balkon", "turm", "rathausdach"].map((n) => L.EINWEG.find((e) => e[3] === n)); if (!bal || !tur || !dac) return null;
  const a = X(bal[0] - 1.2), t0 = X(tur[0]) + 10, t1 = X(tur[1]) - 10, b = X(dac[1]) - 4, ty = X(tur[2]), dy = X(dac[2]), by = X(bal[2]), tr = X(5.4), tm = (t0 + t1) / 2, gm = (a + t0) / 2;
  let s = pfannendach([t1 - 20, dy + 6], [t1 - 20, dy - 92], [b - 70, dy - 92], [b + 8, dy + 6]) + mauer(t1 - 4, b, dy + 8, G) + baender(t1, b, dy + 112, G - 14)
    + reihe(3, (i) => fenster(t1 + 34 + i * 92, dy + 38, 46, 58) + bogenfenster(t1 + 34 + i * 92, dy + 160, 46, 62));
  // Linker Fluegel mit Treppengiebel und Balkontuer.
  s += mauer(a, t0 + 4, tr, G) + reihe(5, (i) => mauer(a + 30 + i * 30, t0 - 30 - i * 30, tr - 34 * (i + 1), tr - 34 * i + 2) + kasten(F.sand, a + 26 + i * 30, tr - 34 * (i + 1) - 5, t0 - a - 52 - i * 60, 7)) + kreis(F.sand, gm, tr - 60, 26) + kreis(F.glas, gm, tr - 60, 19);
  s += baender(a, t0, tr + 2, by + 24, G - 14) + [a + 34, t0 - 78].map((x) => fenster(x, by - 84, 44, 60)).join("") + kasten(F.sand, gm - 30, by - 92, 60, 92, 2) + kasten(F.gruen, gm - 24, by - 86, 23, 86) + kasten(F.gruen, gm + 1, by - 86, 23, 86);
  // Portal mit Treppe, davor die Herolde.
  s += `<path d="M${gm - 48},${G} v-92 a48,48 0 0 1 96,0 v92 Z" fill="${F.sand}"/><path d="M${gm - 38},${G} v-90 a38,38 0 0 1 76,0 v90 Z" fill="#6a4a3c"/>` + [a + 34, t0 - 78].map((x) => bogenfenster(x, by + 84, 44, 64)).join("") + reihe(3, (i) => kasten(i % 2 ? F.sandTief : F.sand, gm - 118 + i * 14, G - 10 * (i + 1), 236 - i * 28, 10)) + herolde(gm, G - 30);
  // Turm mit Uhr (neun Uhr: vorher wird nicht gehandelt); darueber Laterne und Haube.
  const w = t1 - t0;
  s += mauer(t0, t1, ty + 8, G, F.ziegelTief) + ecksteine(t0 + 8, ty + 18, G) + ecksteine(t1 - 8, ty + 18, G) + baender(t0, t1, ty + 22, ty + 150, ty + 266) + kreis(F.sand, tm, ty + 88, 42) + kreis("#fbfaf4", tm, ty + 88, 34) + linie(F.dunkel, 4, [tm, ty + 88], [tm - 20, ty + 88]) + linie(F.dunkel, 3, [tm, ty + 88], [tm, ty + 62]) + kreis(F.dunkel, tm, ty + 88, 4)
    + bogenfenster(tm - 22, ty + 196, 44, 54) + bogenfenster(tm - 22, G - 84, 44, 62) + kasten(F.sand, t0 + 22, ty - 108, w - 44, 110) + [tm - 46, tm + 16].map((x) => bogenfenster(x, ty - 72, 30, 56)).join("")
    + `<path d="M${t0 + 8},${ty - 106} q${w * 0.2},-20 ${w * 0.28},-74 h${w * 0.34} q${w * 0.08},54 ${w * 0.28},74 Z" fill="${F.schiefer}"/>` + kasten(F.sand, tm - 20, ty - 212, 40, 34) + eck(F.schiefer, [tm - 28, ty - 210], [tm + 28, ty - 210], [tm, ty - 290]) + linie(F.schiefer, 4, [tm, ty - 286], [tm, ty - 322]) + eck(F.rot, [tm, ty - 322], [tm + 26, ty - 314], [tm, ty - 306]);
  return [a - 30, b + 30, s + blase(gm, G - 204, 206, "„Radeau, Radeau!“", "Der Markt ist eröffnet")];
}

/** Halle des Autoscooters hinter den Wagen. */
export const scooterhalle = (a, b, o, G) => kasten("#5b6ea0", a, o, b - a, G - o) + kasten("#7c8fbd", a, o, b - a, 10) + reihe(Math.floor((b - a) / 150), (i) => stern(a + 80 + i * 150, o + 62, 0.8)) + kasten("#3e4a6c", a, G - 16, b - a, 16);

/** Wildwasserbahn: Holzstuetzen, Rinne, Wasser. Der Stamm schwimmt darin (src/spiel/markt.ts). */
export function wildwasser(bahn, G) {
  const p = bahn.weg.map(([x, y]) => [X(x) + 68, X(y) + 34]), von = p[0][0] - 96, bis = p.at(-1)[0] + 96;
  const bei = (x) => { const i = Math.max(1, p.findIndex((q) => q[0] >= x)), [u, v] = [p[i - 1], p[i]]; return u[1] + (v[1] - u[1]) * (x - u[0]) / (v[0] - u[0]); };
  let s = "";
  for (let x = p[0][0] + 130; x < p.at(-1)[0] - 60; x += 130) { const y = bei(x) + 20, n = Math.min(p.at(-1)[0] - 1, x + 130); if (G - y > 34) s += kasten("#a08d76", x - 6, y, 12, G - y) + (G - y > 150 && G - bei(n) > 150 ? linie("#b5a48c", 5, [x, y + 20], [n, Math.min(G, bei(n) + 130)]) : ""); }
  const rinne = [[von, p[0][1]], ...p, [bis, p.at(-1)[1]]];
  s += linie("#86704f", 34, ...rinne) + linie("#a58a6c", 26, ...rinne) + linie("#7fb5d1", 15, ...rinne) + linie("#cfe6ef", 3, ...rinne.map(([x, y]) => [x, y - 5]));
  const u = p[4], sx = p[0][0] + 250; s += reihe(9, (i) => kreis("#e8f4f8", u[0] - 40 + i * 22, u[1] - 14 - [0, 10, 18, 24, 26, 20, 14, 8, 0][i], 9 + (i % 3) * 3));
  return [von - 20, bis + 20, s + kasten(F.holzTief, sx - 4, G - 92, 8, 92) + kasten("#4f7fae", sx - 96, G - 134, 192, 48, 8) + text(sx, G - 102, 25, "WILDWASSER", "#fff8e2")];
}

/** Front der Geisterbahn, deckt alles zu: vorn Bretter vor der Tuer. Hinten steht sie offen. */
export function fassade(a, b, y, G) { const m = (a + b) / 2, tor = a + 190;
  const geist = (x, q, g) => `<g transform="translate(${x} ${q}) scale(${g})"><path d="M-30,40 v-46 a30,32 0 0 1 60,0 v46 l-10,-9 l-10,9 l-10,-9 l-10,9 l-10,-9 Z" fill="#e9ecf2"/><circle cx="-10" cy="-8" r="5" fill="#2b2438"/><circle cx="11" cy="-8" r="5" fill="#2b2438"/><ellipse cx="0" cy="10" rx="5" ry="7" fill="#2b2438"/></g>`;
  const maus = (x, q, g) => `<path transform="translate(${x} ${q}) scale(${g})" d="M0,6 q-6,-8 -14,-4 q-10,-14 -26,-10 q8,6 4,16 q10,-4 14,4 q8,-4 12,4 h20 q4,-8 12,-4 q4,-8 14,-4 q-4,-10 4,-16 q-16,-4 -26,10 q-8,-4 -14,4 Z" fill="#2b2438"/>`;
  let s = kasten("#4b4160", a, y, b - a, G - y);
  for (let r = 0; y + r * 34 < G; r++) s += reihe(Math.ceil((b - a) / 64) + 1, (i) => kasten(r % 2 === i % 2 ? "#544a6b" : "#463c5a", a + i * 64 - (r % 2 ? 30 : 0), y + r * 34 + 2, 60, 30, 3));
  s += `<path d="M${tor - 78},${G} v-120 a78,78 0 0 1 156,0 v120 Z" fill="#2b2438"/>` + [[-84, -138, 80, -112], [-84, -30, 80, -14]].map(([p, q, r, t]) => linie("#8d7557", 20, [tor + p, G + q], [tor + r, G + t])).join("");
  s += kasten("#e9dfc6", tor - 78, G - 88, 156, 34, 3) + text(tor, G - 65, 17, "heute geschlossen", "#5a3b34");
  s += kasten("#2b2438", m - 190, y + 34, 400, 78, 10) + text(m + 10, y + 89, 47, "GEISTERBAHN", "#c9e27a");
  return s + geist(m - 110, G - 74, 1.15) + geist(m + 60, G - 66, 1.4) + geist(m + 190, G - 90, 0.95) + maus(m + 330, y + 70, 1.3) + maus(m + 250, y + 130, 0.9) + maus(m - 260, y + 60, 1) + maus(tor, y + 40, 1.2)
    // Der Notausgang (MAUERN, level-gallimarkt.ts): ein niedriges Loch ganz vorn, so hoch wie der Spalt.
    + kasten("#120f1c", a, G - 82, 48, 82) + kasten("#3f9a5a", a + 6, G - 124, 100, 30, 4) + text(a + 56, G - 103, 15, "NOTAUSGANG", "#f4f7ef")
    + [a + 330, m + 290, b - 130].map((x) => `<path d="M${x - 18},${G - 130} v-26 a18,20 0 0 1 36,0 v26 Z" fill="#e8cf6d"/>` + linie("#4b4160", 4, [x, G - 130], [x, G - 176])).join("") + linie("#2b2438", 8, [b - 4, y], [b - 4, G]) + kasten("#000", a, G - 1, b - a, 3.5); }

/** Altes Segelschiff am Kai, m ist die Groesse. */
export const segler = (x, G, m = 1, farbe = "#8c7358") => `<g transform="translate(${x} ${G + 14}) scale(${m})">` + eck(farbe, [-190, -50], [-158, 0], [150, 0], [204, -62]) + linie("#e6dcc6", 6, [-190, -52], [40, -42], [204, -64]) + linie("#77624a", 9, [-20, -44], [-20, -330]) + linie("#77624a", 6, [-20, -74], [140, -96])
  + `<path d="M-14,-300 L92,-176 L138,-100 L-14,-80 Z" fill="#b87a63"/>` + linie("#8b8577", 2, [-20, -322], [-186, -54]) + linie("#8b8577", 2, [-20, -322], [200, -66]) + kasten("#e6dcc6", 66, -84, 62, 32, 4) + kasten(F.glas, 76, -76, 16, 12, 2) + kasten(F.glas, 102, -76, 16, 12, 2) + eck(F.rot, [-20, -332], [14, -324], [-20, -316]) + "</g>";
