/**
 * IM MOOR - gemalt aus der Leveltabelle, in Weltkoordinaten (Level 8, ADR 0093).
 *
 *   node kunst/moor-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/ die Lagen aus src/logik/moor-zier.ts (hinten,
 * boden). Vorbild ist das Hochmoor am Ewigen Meer bei Eversmeer mit Bohlenweg
 * und Aussichtsplattform, dazu der alte Handtorfstich
 * (wissen/2026-12-30-ewiges-meer.md), neu gezeichnet: keine Tafel mit Namen,
 * kein Betrieb, keine Schrift ausser den Warnschildern.
 *
 * Schwarzer Strich und weisser Saum heissen "darauf kann man stehen"
 * (ADR 0038) - also nur dort, wo das Level einen Boden hat (EINWEG). Birken,
 * Torfstapel im Hintergrund, Tiere und Schilder haben keinen.
 * Kein Tier kommt zu Schaden: Froesche sitzen auf den Bulten, Kraniche ziehen hoch
 * oben vorbei (am See selbst sind sie nicht belegt, als Zugvoegel schon).
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { eck, fest, kasten, kreis, linie, MUSTER } from "./formen.mjs";
import { DICKE, K, reihe, text, X } from "./markt-bauten.mjs";
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { hatMoor, LORE_BREIT } from "../src/logik/moor.ts";
import { MOOR_ZIER, moorZierStuecke } from "../src/logik/moor-zier.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
await mkdir(ZIEL, { recursive: true });
const bild = (name, x, o, b, h, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="${x} ${o} ${b} ${h}">${MUSTER}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));

/** Moorfarben: Holz vom Bohlenweg grau verwittert, Torf dunkelbraun, Birken weiss, Heide rosa. */
const M = { holz: "#9a8a74", holzTief: "#75674f", holzHell: "#b5a68c", torf: "#5b3b26", torfHell: "#7a5339", torfTief: "#3f2819",
  birke: "#eef1ef", birkeStrich: "#3f3d3a", laub: "#7f9f55", laubTief: "#66853f", kiefer: "#4f6b43", heide: "#b77c9a", heideTief: "#8f5a78",
  gras: "#9aa85a", wolle: "#fbfaf4", moos: "#8fae4a", moosRot: "#b4513f", rot: "#bf0b02", weiss: "#f4f3ee", grau: "#8a9099",
  kranich: "#9aa2a6", kranichTief: "#5d6468", frosch: "#8a6a43", froschBlau: "#6f9fc8", tau: "#c8433a", wasser: "#4a3424" };

// --- Bausteine -------------------------------------------------------------------
const pfosten = (x, y0, y1, farbe = M.holzTief, d = 9) => kasten(farbe, x - d / 2, y0, d, y1 - y0, 2);
/** Bretter, auf denen man steht: Saum, Strich, Fugen quer. */
const bohlen = (a, b, y, farbe = M.holz) => fest(farbe, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 26), (i) => `<path d="M${a + 26 + i * 26},${y + 1} v${DICKE - 2}" stroke="${M.holzTief}" stroke-width="1.6"/>`));
/** Gelaender: ein Handlauf auf Pfosten. Man steht nicht darauf - ohne Saum. */
const gelaender = (a, b, y, h = 46) => kasten(M.holzTief, a, y - h, b - a, 6, 2) + reihe(Math.floor((b - a) / 60) + 1, (i) => kasten(M.holzTief, Math.min(b - 6, a + i * 60), y - h, 6, h, 1));
/** Moorbirke vorn: weisser Stamm mit schwarzen Querstreifen, lockere Krone, leicht schief. */
const birke = (x, G, h = 240, nr = 0) => { const s = (nr % 3 - 1) * 10;
  return linie(M.birke, 14, [x, G], [x + s, G - h * 0.7]) + reihe(7, (i) => kasten(M.birkeStrich, x + s * (0.1 + i * 0.1) - 6, G - 24 - i * h * 0.09, 9, 3, 1))
    + reihe(7, (i) => kreis(i % 2 ? M.laub : M.laubTief, x + s + ((i * 37) % 70) - 35, G - h * 0.72 - ((i * 23) % 60), 24 + (i % 3) * 6)); };
const kiefer = (x, G, h = 260) => linie("#6b5a48", 12, [x, G], [x + 12, G - h * 0.55], [x - 6, G - h * 0.82])
  + `<ellipse cx="${x - 4}" cy="${G - h * 0.86}" rx="70" ry="26" fill="${M.kiefer}"/>` + `<ellipse cx="${x + 30}" cy="${G - h * 0.7}" rx="44" ry="18" fill="${M.kiefer}"/>`;
const wollgras = (x, G, n = 5) => reihe(n, (i) => { const dx = i * 9 - n * 4, hoch = 34 + (i * 13) % 20;
  return linie("#5f6e35", 2, [x + dx, G], [x + dx + 3, G - hoch]) + kreis(M.wolle, x + dx + 3, G - hoch - 5, 6) + kreis(M.wolle, x + dx + 6, G - hoch - 2, 4); });
const heide = (x, G, b = 90) => `<ellipse cx="${x}" cy="${G - 8}" rx="${b / 2}" ry="16" fill="${M.heideTief}"/>`
  + reihe(Math.floor(b / 10), (i) => kreis(i % 2 ? M.heide : "#cf98b4", x - b / 2 + 6 + i * 10, G - 16 - (i % 3) * 4, 4));
/** Sonnentau: eine kleine rote Rosette mit Tropfen an den Haerchen. Steht vorn am Wasser. */
const sonnentau = (x, G) => reihe(6, (i) => { const dx = [-12, -7, -2, 3, 8, 13][i], dy = [4, 9, 11, 11, 9, 4][i];
  return linie("#9d3a2f", 2, [x, G], [x + dx, G - dy]) + kreis(M.tau, x + dx, G - dy, 3) + kreis("#fff6dc", x + dx + 1, G - dy - 3, 1.4); });
/** Ein Torfhaufen zum Trocknen: grobe Soden, zur Kuppel geschichtet, mit Luecken. Steht hinten, traegt nichts. */
const torfhaufen = (x, G, b = 70) => reihe(4, (r) => reihe(Math.max(1, 4 - r), (i) => kasten(r % 2 ? M.torfHell : M.torf, x + r * 9 + i * (b - r * 18) / Math.max(1, 4 - r), G - 14 - r * 13, (b - r * 18) / Math.max(1, 4 - r) - 3, 12, 2)));
/** Kraniche im Flug, als Keil hoch oben: nur Umrisse. */
const kranichFlug = (x, y, s = 1) => `<path d="M${x - 22 * s},${y} q${11 * s},${-8 * s} ${22 * s},0 q${11 * s},${-8 * s} ${22 * s},0" fill="none" stroke="#6d7478" stroke-width="${3 * s}" stroke-linecap="round"/>`;
const keil = (x, y) => reihe(7, (i) => { const r = Math.ceil(i / 2) * (i % 2 ? 1 : -1); return kranichFlug(x + Math.abs(r) * 52, y + r * 26, 0.9); });
/** Ein Moorfrosch auf einer Bulte, im Fruehjahr blau: ruhig sitzend, freundlich. */
const frosch = (x, G, blau = false) => { const f = blau ? M.froschBlau : M.frosch;
  return `<ellipse cx="${x}" cy="${G - 12}" rx="15" ry="10" fill="${f}"/>` + `<ellipse cx="${x - 10}" cy="${G - 4}" rx="9" ry="4" fill="${f}"/>` + `<ellipse cx="${x + 10}" cy="${G - 4}" rx="9" ry="4" fill="${f}"/>`
    + kreis(f, x - 6, G - 21, 5) + kreis(f, x + 6, G - 21, 5) + kreis("#fff", x - 6, G - 22, 3) + kreis("#fff", x + 6, G - 22, 3) + kreis("#222", x - 5.5, G - 22, 1.5) + kreis("#222", x + 6.5, G - 22, 1.5)
    + `<path d="M${x - 7},${G - 13} q7,4 14,0" stroke="#3b2a1c" stroke-width="1.6" fill="none"/>`; };
/** Eine Bulte weiter hinten im Moor: Grasbueschel auf Torf, blasser als die Soden vorn und ohne Saum - man
 *  soll sie nicht fuer einen Tritt halten. Ihr Fuss steckt im Wasser (das Wasser liegt davor). */
const bulte = (x, G) => `<ellipse cx="${x}" cy="${G - 4}" rx="26" ry="10" fill="#8a7663"/>` + reihe(7, (i) => linie("#aab37f", 2.4, [x - 18 + i * 6, G - 10], [x - 21 + i * 7, G - 26 - (i % 3) * 5]));
/** Eine Reihe alter schwarzer Pfaehle im See, schief und verschieden hoch. */
const pfaehle = (x, w, n = 7) => reihe(n, (i) => { const h = 16 + (i * 11) % 18, d = ((i * 7) % 5 - 2) * 1.5;
  return linie("#2b2624", 7, [x + i * 26, w + 14], [x + i * 26 + d, w - h]); });
/** Eine abgebrochene Torfscholle, die im See treibt, mit zwei jungen Birken darauf. */
const scholle = (x, w) => `<ellipse cx="${x}" cy="${w + 4}" rx="58" ry="11" fill="#5d4532"/>` + `<ellipse cx="${x}" cy="${w}" rx="54" ry="7" fill="#b3a35c"/>`
  + linie("#eef1ef", 4, [x - 14, w], [x - 16, w - 52]) + kreis("#93ac6a", x - 16, w - 60, 15) + kreis("#7f9f55", x - 6, w - 50, 11)
  + linie("#eef1ef", 3, [x + 18, w], [x + 20, w - 36]) + kreis("#93ac6a", x + 20, w - 42, 11);
/** Brustwehr aus senkrechten Latten mit Handlauf, wie an der Plattform am See. Man steht nicht darauf. */
const latten = (a, b, y, h = 48) => kasten(M.holzTief, a, y - h, b - a, 6, 2) + reihe(Math.floor((b - a) / 12), (i) => kasten(M.holz, a + 3 + i * 12, y - h + 4, 6, h - 4, 1));
/** Das feste Fernglas auf einem Pfosten: tuerkis, mit Gittertritt davor. */
const fernglas = (x, y) => kasten(M.grau, x - 3, y - 58, 6, 58) + kasten("#2fa3a0", x - 16, y - 74, 32, 16, 5) + kreis("#1d6d6b", x + 14, y - 66, 6) + kreis("#1d6d6b", x - 14, y - 66, 4)
  + kasten("#6c7278", x - 18, y - 6, 36, 6, 1);
/** Eine schraege Tafel auf der Bruestung, ohne Schrift: ein Bild vom See mit einem Vogel. */
const tafel = (x, y) => eck(M.holzTief, [x - 30, y - 48], [x + 30, y - 48], [x + 26, y - 70], [x - 26, y - 70]) + eck("#e8efe9", [x - 26, y - 51], [x + 26, y - 51], [x + 23, y - 67], [x - 23, y - 67])
  + kasten("#6e8fa0", x - 22, y - 60, 44, 6) + kranichFlug(x, y - 62, 0.35);
/** Ein dreieckiges Warnschild an einem Pfahl, mit kurzem Wort darunter. */
const warnschild = (x, G, innen, wort) => kasten(M.grau, x - 3, G - 170, 6, 170) + eck(M.rot, [x, G - 252], [x - 46, G - 172], [x + 46, G - 172]) + eck(M.weiss, [x, G - 236], [x - 32, G - 180], [x + 32, G - 180])
  + innen(x, G - 194) + kasten(M.weiss, x - 70, G - 166, 140, 34, 5) + `<rect x="${x - 70}" y="${G - 166}" width="140" height="34" rx="5" fill="none" stroke="${M.rot}" stroke-width="3"/>` + text(x, G - 141, 22, wort, "#18181b");
/** Im Schild: ein Polster, das einsinkt - Wellenlinie und Blasen. */
const weich = (x, y) => kasten("#18181b", x - 16, y - 6, 32, 9, 4) + `<path d="M${x - 24},${y + 8} q6,-4 12,0 q6,4 12,0 q6,-4 12,0 q6,4 12,0" fill="none" stroke="#18181b" stroke-width="2.5"/>`
  + kreis("#18181b", x - 12, y + 16, 2.6) + kreis("#18181b", x + 10, y + 15, 2) + linie("#18181b", 2.5, [x, y - 20], [x, y - 10]) + linie("#18181b", 2.5, [x - 4, y - 14], [x, y - 10], [x + 4, y - 14]);
/** Im Schild: eine Lore auf dem Gleis. */
const lore = (x, y) => kasten("#18181b", x - 18, y - 8, 36, 12, 2) + kreis("#18181b", x - 10, y + 8, 5) + kreis("#18181b", x + 10, y + 8, 5) + linie("#18181b", 2, [x - 24, y + 14], [x + 24, y + 14]);

// --- Was auf einem Einwegboden steht. (a, b, y) in Weltpunkten, G = Boden. ---
const EINWEG = {
  /** Bohlenweg: Bretter auf Pfaehlen, die ins Moorwasser gehen. Buendig mit dem Ufer. */
  bohlenweg: (a, b, y) => reihe(Math.floor((b - a) / 70) + 1, (i) => pfosten(Math.min(b - 8, a + 8 + i * 70), y + 6, y + 64)) + bohlen(a, b, y),
  /** Beobachtungsstand: Plattform auf vier Beinen, Leiter, kleines Pultdach. */
  hochsitz: (a, b, y, G) => pfosten(a + 12, y, G, M.holzTief, 10) + pfosten(b - 12, y, G, M.holzTief, 10) + linie(M.holzTief, 5, [a + 14, G - 20], [b - 14, y + 30]) + linie(M.holzTief, 5, [b - 14, G - 20], [a + 14, y + 30])
    + [a - 30, a - 10].map((p) => linie(M.holz, 4, [p, G], [p + 16, y + 8])).join("") + reihe(5, (i) => linie(M.holz, 3, [a - 30 + i * 3.2, G - 20 - i * ((G - y - 30) / 5)], [a - 10 + i * 3.2, G - 20 - i * ((G - y - 30) / 5)]))
    + pfosten(a + 8, y - 110, y, M.holzTief, 7) + pfosten(b - 8, y - 92, y, M.holzTief, 7) + eck(M.holzTief, [a - 10, y - 108], [b + 10, y - 88], [b + 10, y - 80], [a - 10, y - 100])
    + gelaender(a, b, y, 38) + bohlen(a, b, y),
  /** Treppe zur Aussichtsplattform: zwei Wangen, Stufen. Oben ein Absatz zum Stehen. */
  treppe: (a, b, y, G) => linie(M.holzTief, 8, [a - 50, G], [a + 6, y + 6]) + linie(M.holzTief, 8, [a - 30, G], [a + 26, y + 6])
    + reihe(4, (i) => kasten(M.holz, a - 46 + i * 13, G - 12 - i * ((G - y) / 4.4), 30, 5, 1)) + pfosten(a + 10, y, G) + pfosten(b - 8, y, G) + bohlen(a, b, y),
  /** Die Aussichtsplattform am See mit Lattenbruestung, Tafel und tuerkisem Fernglas. Am Ewigen Meer liegt sie
   *  auf Steghoehe; im Spiel steht sie auf Pfaehlen, damit es eine zweite Ebene gibt und darunter ein Versteck. */
  plattform: (a, b, y, G) => reihe(Math.floor((b - a) / 110) + 1, (i) => pfosten(Math.min(b - 10, a + 10 + i * 110), y, G + 10, M.holzTief, 12))
    + reihe(Math.floor((b - a) / 110), (i) => linie(M.holzTief, 5, [a + 10 + i * 110, y + 20], [a + 120 + i * 110, y + 90]))
    + latten(a, a + 170, y) + latten(b - 150, b, y) + tafel(a + 85, y) + fernglas(a + 300, y) + bohlen(a, b, y),
  /** Das kleine Dach ueber der Plattform: Pfosten, Pultdach. Oben darf man stehen - da liegt das Gold. */
  dach: (a, b, y) => pfosten(a + 14, y, y + 125, M.holzTief, 9) + pfosten(b - 14, y, y + 125, M.holzTief, 9) + eck(M.holzTief, [a - 26, y + 22], [a, y], [b, y], [b + 26, y + 22])
    + fest("#7a6a55", a - 4, y, b - a + 8, DICKE, reihe(Math.floor((b - a) / 18), (i) => `<path d="M${a + 6 + i * 18},${y + 2} v${DICKE - 4}" stroke="#5f523f" stroke-width="1.4"/>`), 3),
};

for (const { name, daten: L } of ALLE_LEVEL) {
  if (!hatMoor(L)) continue;
  const G = X(L.BODEN_ZEILE), lage = { hinten: [], boden: [] };
  const hinten = (von, bis, s) => lage.hinten.push([X(von), X(bis), s]);
  const boden = (von, bis, s) => lage.boden.push([X(von), X(bis), s]);
  const breit = L.LEVEL_BREITE;
  const einweg = L.EINWEG ?? [];
  const frei = (x, r = 2) => L.GELAENDE.some(([a, b, z]) => z === L.BODEN_ZEILE && x - r >= a && x + r <= b)
    && !einweg.some(([a, b]) => x + r > a - 1 && x - r < b + 1) && !(L.DINGE ?? []).some(([d]) => x + r > d - 1 && x - r < d + 5);
  const imMoor = (x) => L.KANAL.some(([a, b]) => x > a && x < b);

  // Das Ewige Meer hinter dem Ufer-Abschnitt: weit, dunkel, mit fernem Ufer und Kranichen davor.
  const see = L.EINWEG?.find((e) => e[3] === "plattform");
  if (see) {
    const a = X(see[0] - 30), b = X(see[0] + 75), w = G - 70;
    hinten(see[0] - 30, see[0] + 75, `<defs><linearGradient id="see" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb0b6"/><stop offset="0.5" stop-color="#6d6a5e"/><stop offset="1" stop-color="#4a3c2e"/></linearGradient></defs>`
      + `<path d="M${a},${w} Q${a + 200},${w - 14} ${a + 600},${w - 10} T${b},${w} V${G} H${a} Z" fill="url(#see)"/>`
      + `<path d="M${a},${w} Q${a + 200},${w - 14} ${a + 600},${w - 10} T${b},${w}" fill="none" stroke="#8da07c" stroke-width="7"/>`
      + reihe(40, (i) => { const x = a + 60 + (i * 211) % (b - a - 120), yy = w + 10 + (i * 13) % 50; return `<path d="M${x},${yy} q8,-3 16,0" stroke="#e2e8e4" stroke-width="2" fill="none" opacity="0.7"/>`; })
      + pfaehle(X(see[0] - 14), w + 20) + pfaehle(X(see[0] + 36), w + 26, 9) + scholle(X(see[0] + 52), w + 34) + scholle(X(see[0] - 22), w + 30)
      + keil(X(see[0] + 6), G - 470));
  }

  // Am Rand und auf den Bulten: Birken und Kiefern, Heide, Wollgras.
  for (let x = 8; x < breit - 20; x += 23) if (frei(x, 3)) hinten(x - 3, x + 3, (x % 3 ? birke(X(x), G, 230 + (x % 5) * 22, x) : kiefer(X(x), G, 250 + (x % 4) * 18)));
  for (let x = 4; x < breit - 16; x += 7) if (frei(x, 1.5)) hinten(x - 2, x + 2, x % 2 ? heide(X(x), G, 80 + (x % 3) * 20) : wollgras(X(x), G, 4 + (x % 3)));
  // Torfstapel zum Trocknen am Moorrand und an der Verladestelle.
  for (const x of [26, 52, 90, 216, 258, 296, 414]) if (frei(x, 1)) hinten(x - 2, x + 2, torfhaufen(X(x) - 35, G));
  // Im Moor: ein paar Bulten weiter hinten, auf jeder zweiten sitzt ein Frosch; Wollgras dazwischen.
  for (const [a, b] of L.KANAL) for (let x = a + 2.4; x < b - 1.5; x += 7.5) {
    const nr = Math.round(x * 10);
    hinten(x - 1, x + 1, bulte(X(x), G + 24) + (nr % 2 === 0 ? frosch(X(x) + 2, G + 8, nr % 4 === 0) : wollgras(X(x) + 4, G + 14, 3)));
  }
  // Schilder: "Weich!" vor der ersten Sodenreihe jedes Abschnitts, "Moorbahn" vor jeder Lore.
  const sodenStellen = L.KANAL.filter(([a, b]) => (L.SODEN ?? []).some(([x]) => x >= a && x < b));
  for (const [i, [a]] of sodenStellen.entries()) if (i === 0 || a - sodenStellen[i - 1][1] > 60) if (frei(a - 4, 1)) hinten(a - 7, a - 1, warnschild(X(a - 4), G, weich, "Weich!"));
  for (const e of L.LOREN ?? []) hinten(e.von - 9, e.von - 1, warnschild(X(e.von - 5), G, lore, "Moorbahn"));

  const jeName = {};
  for (const [a, b, o, was] of einweg) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`);
    const nr = jeName[was] = (jeName[was] ?? -1) + 1; lage.hinten.push([X(a) - 200, X(b) + 200, EINWEG[was](X(a), X(b), X(o), G, nr)]); }

  // Boden: dunkler Torf an der Kante, mit den Spuren des Torfspatens an den Torfbaenken; vorn Sonnentau am Wasser.
  for (const [a, b, zeile] of L.GELAENDE) {
    const x0 = X(a) + 6, x1 = X(b) - 6, y = X(zeile);
    if (x1 - x0 < 40) continue;
    if (zeile !== L.BODEN_ZEILE) {
      // Die Torfbank: senkrecht abgestochene Wand mit den Bahnen des Spatens.
      boden(a, b, reihe(Math.floor((x1 - x0) / 34), (i) => kasten(i % 2 ? M.torfHell : M.torf, x0 + i * 34, y + 30, 30, G - y - 30, 2)));
      continue;
    }
    boden(a, b, reihe(Math.floor((x1 - x0) / 11), (i) => kreis(i % 3 ? M.moos : M.moosRot, x0 + 6 + i * 11, y + 6 + (i * 7) % 8, 2.2)));
  }
  for (const [a, b] of L.KANAL) for (const x of [a - 0.9, b + 0.4]) if (!imMoor(x)) boden(x - 1, x + 1, sonnentau(X(x), G + 2));

  const auftraege = [], n = moorZierStuecke(breit, K), B = MOOR_ZIER.BREIT;
  for (const { lage: l, oben: o, hoch } of MOOR_ZIER.LAGEN) for (let i = 0; i < n; i++)
    auftraege.push(bild(`zier-${name}-${l}-${i}`, i * B, o, B, hoch, lage[l].filter(([u, v]) => v > i * B - 60 && u < (i + 1) * B + 60).map((e) => e[2]).join("")));
  await Promise.all(auftraege);
  console.log(`Moorkulisse "${name}": ${lage.hinten.length} Teile hinten, ${auftraege.length} Bilder, Lore ${LORE_BREIT} Kacheln`);
}
