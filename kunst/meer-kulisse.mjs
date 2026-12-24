/**
 * DAS TIMMELER MEER - gemalt aus der Leveltabelle, in Weltkoordinaten.
 *
 *   node kunst/meer-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/ die Lagen aus src/logik/meer-zier.ts (hinten,
 * boden) und die Front des Bootshauses. Vorbild sind Hafenbecken, Strand und
 * Ferienhaus-Halbinsel am Timmeler Meer (wissen/2026-12-24-timmeler-meer.md),
 * neu gezeichnet: kein Lokal-, Campingplatz-, Verleih- oder Bootsname, keine
 * Kennung am Boot, kein Haus, das einem echten nachgebaut ist.
 *
 * Schwarzer Strich und weisser Saum heissen "darauf kann man stehen"
 * (ADR 0038) - also nur dort, wo das Level einen Boden hat (EINWEG).
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { eck, fest, kasten, kreis, linie, MUSTER } from "./formen.mjs";
import { DICKE, F, K, reihe, text, X } from "./markt-bauten.mjs";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { hatMeer } from "../src/logik/meer.ts";
import { MEER_SAND, MEER_ZIER, meerZierStuecke } from "../src/logik/meer-zier.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
await mkdir(ZIEL, { recursive: true });
const bild = (name, x, o, b, h, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="${x} ${o} ${b} ${h}">${MUSTER}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));

/** Seefarben. Persenning blau, dunkelgruen, weinrot wie im Hafenbecken; Daecher rot und orange wie auf der Halbinsel. */
const M = { klinker: "#a85a48", klinkerHell: "#bf7a62", fuge: "#e8dccb", holz: "#9a7b58", holzTief: "#7a5f43", holzHell: "#b99a72", teer: "#3d3a38",
  weiss: "#f2efe6", rumpf: "#f4f2ea", streifen: "#2c5577", blau: "#2c5577", gruen: "#2f5a45", weinrot: "#7d2a35", rot: "#b5412f", orange: "#cf7a3b",
  pfanneRot: "#b8493a", pfanneOrange: "#d07a42", laterne: "#2f5a45", gras: "#7ea36a", busch: "#5f8a52", buschTief: "#4b7343", sand: "#e9dcb8", sandTief: "#d3c399",
  boje: "#e4572e", gelb: "#e2b844", huette: "#a8382c", glas: "#a9cbd6", seerose: "#4f7f4a" };

// --- Bausteine -------------------------------------------------------------------
const fenster = (x, y, b = 30, h = 34) => kasten(M.weiss, x - 3, y - 3, b + 6, h + 6, 1) + kasten(M.glas, x, y, b, h) + kasten(M.weiss, x + b / 2 - 1.5, y, 3, h);
const mauer = (x0, x1, y0, y1, farbe = M.klinker) => kasten(farbe, x0, y0, x1 - x0, y1 - y0) + kasten("url(#ziegel)", x0, y0, x1 - x0, y1 - y0);
const tuer = (x, G, farbe = M.gruen) => kasten(M.weiss, x - 4, G - 74, 40, 74, 2) + kasten(farbe, x, G - 70, 32, 70, 1) + kreis(M.gelb, x + 25, G - 34, 2.6);
const pfosten = (x, y0, y1, farbe = M.holzTief, d = 10) => kasten(farbe, x - d / 2, y0, d, y1 - y0, 2);
/** Holzbohlen, auf denen man steht: Saum, Strich, Fugen. */
const bohlen = (a, b, y, farbe = M.holz) => fest(farbe, a, y, b - a, DICKE, reihe(Math.floor((b - a) / 30), (i) => `<path d="M${a + 30 + i * 30},${y + 1} v${DICKE - 2}" stroke="${M.holzTief}" stroke-width="1.6"/>`));
/** Gruene Laterne mit Bogen, wie am Hafenbecken (und in Ostgrossefehn). */
const laterne = (x, G) => kasten(M.laterne, x - 3, G - 118, 6, 118, 2) + linie(M.laterne, 5, [x, G - 112], [x + 10, G - 126], [x + 24, G - 122]) + eck(M.laterne, [x + 16, G - 122], [x + 32, G - 122], [x + 28, G - 112], [x + 20, G - 112]) + kreis("#fff3c4", x + 24, G - 110, 4);
/** Weisse Rettungsleiter vom Steg ins Wasser. */
const leiter = (x, G) => [x, x + 22].map((p) => kasten(M.weiss, p, G - 4, 4, 52, 1)).join("") + reihe(3, (i) => kasten(M.weiss, x, G + 8 + i * 14, 26, 3));
const seerosen = (x, w) => reihe(3, (i) => `<ellipse cx="${x + i * 26}" cy="${w - 1}" rx="${10 + (i % 2) * 4}" ry="4" fill="${M.seerose}"/>`) + kreis("#f3f4ef", x + 26, w - 4, 4);
const busch = (x, G, r = 30) => kreis(M.buschTief, x - r * 0.6, G - r * 0.6, r * 0.8) + kreis(M.busch, x, G - r, r) + kreis(M.busch, x + r * 0.7, G - r * 0.55, r * 0.75);
const tafel = (x, G, z1, z2) => [x - 90, x + 84].map((p) => kasten(M.holzTief, p, G - 140, 6, 140)).join("") + kasten("#f4f1e8", x - 120, G - 220, 240, 84, 6)
  + text(x, G - 186, 20, z1, M.blau) + text(x, G - 158, 20, z2, M.blau);

// --- Was auf einem Einwegboden steht. (a, b, y) in Weltpunkten, W = Wasserspiegel. ---
const EINWEG = {
  /** Flaches Hafenhaus aus rotem Klinker; auf dem Dach steht man. */
  hafenhaus: (a, b, y, G) => mauer(a + 6, b - 6, y + 8, G) + reihe(3, (i) => fenster(a + 40 + i * 120, y + 46)) + tuer(b - 70, G) + kasten(M.fuge, a + 6, y + 10, b - a - 12, 5) + fest(M.teer, a, y, b - a, DICKE, "", 2),
  /** Die kleine rote Holzhuette daneben. */
  huette: (a, b, y, G) => kasten(M.huette, a + 8, y + 8, b - a - 16, G - y - 8) + reihe(Math.floor((b - a - 16) / 16), (i) => kasten("#00000022", a + 14 + i * 16, y + 10, 2, G - y - 12))
    + kasten(M.weiss, a + 26, y + 40, 40, 34, 2) + kasten(M.glas, a + 30, y + 44, 32, 26) + kasten(M.weiss, b - 52, G - 72, 34, 72, 2) + kasten("#7c2a20", b - 48, G - 68, 26, 68) + fest(M.teer, a, y, b - a, DICKE, "", 2),
  /** Steg auf Pfaehlen, mit Laterne und Leiter. */
  steg: (a, b, y, G, nr) => reihe(Math.floor((b - a) / 70) + 1, (i) => pfosten(Math.min(b - 10, a + 10 + i * 70), y + 8, y + 70)) + (nr % 2 === 0 ? laterne(a + 40, y) : leiter(b - 40, y)) + bohlen(a, b, y),
  /** Motorboot mit Persenning: Kajuetdach oben, Rumpf ins Wasser, Bug rechts. */
  motorboot: (a, b, y, G, nr) => { const f = [M.blau, M.gruen, M.weinrot][nr % 3], unten = G + 40, k = Math.min(44, (G - y) * 0.45);
    return eck(M.rumpf, [a - 30, y + k], [b + 50, y + k - 8], [b + 10, unten], [a - 10, unten]) + linie(M.streifen, 6, [a - 26, y + k + 14], [b + 40, y + k + 6])
      + kasten(f, a + 4, y + 8, b - a - 8, k - 4, 6) + reihe(Math.floor((b - a - 30) / 34), (i) => kasten(M.glas, a + 16 + i * 34, y + 16, 24, Math.max(8, k - 22), 3))
      + kreis("#e9e6dc", a - 6, y + k + 26, 7) + kreis("#e9e6dc", b + 12, y + k + 22, 7) + fest(f, a, y, b - a, DICKE, "", 6); },
  /** Kletterturm am Spielplatz. */
  turm: (a, b, y, G) => pfosten(a + 10, y + 8, G, M.holzTief, 12) + pfosten(b - 10, y + 8, G, M.holzTief, 12) + linie("#c9b48f", 3, [a + 14, y + 30], [b - 14, y + 70], [a + 14, y + 110])
    + bohlen(a, b, y, M.holzHell),
  /** Hochsitz der Badeaufsicht: weiss, rote Rettungsboje. Die gruene Badeflagge steht am Steg. */
  hochsitz: (a, b, y, G) => linie(M.weiss, 10, [a + 14, G], [a + 26, y + 10]) + linie(M.weiss, 10, [b - 14, G], [b - 26, y + 10]) + reihe(7, (i) => kasten(M.weiss, a + 18, y + 30 + i * 36, b - a - 36, 5))
    + kasten(M.weiss, a + 6, y - 34, 6, 34) + kasten(M.weiss, b - 12, y - 34, 6, 34) + kasten(M.weiss, a + 6, y - 36, b - a - 12, 6)
    + `<circle cx="${(a + b) / 2}" cy="${y + 60}" r="15" fill="none" stroke="${M.boje}" stroke-width="8"/>` + fest(M.rot, a, y, b - a, DICKE),
  /** Strandsauna aus Holz, mit Ofenrohr. */
  sauna: (a, b, y, G) => kasten(M.holz, a + 10, y + 8, b - a - 20, G - y - 8) + reihe(Math.floor((G - y) / 18), (i) => kasten(M.holzTief, a + 10, y + 16 + i * 18, b - a - 20, 2))
    + kasten(M.holzTief, a + 30, G - 76, 36, 76, 2) + kasten(M.glas, b - 70, y + 34, 40, 26, 3) + kasten("#59616a", b - 40, y - 46, 10, 46) + fest(M.holzTief, a, y, b - a, DICKE),
  /** Strandkiosk mit gestreifter Markise, ohne Schrift. */
  kiosk: (a, b, y, G) => kasten("#f4f1e8", a + 10, y + 8, b - a - 20, G - y - 8, 3) + kasten(M.glas, a + 30, y + 40, b - a - 60, 54, 3)
    + reihe(Math.floor((b - a) / 26), (i) => kasten(i % 2 ? "#fff" : M.blau, a + i * 26, y + 14, 26, 20)) + kasten("#d9cfb9", a + 4, G - 60, b - a - 8, 10, 2) + fest(M.blau, a, y, b - a, DICKE),
  /** Die kleine weisse Badeinsel auf Schwimmkoerpern. */
  badeinsel: (a, b, y, G) => reihe(3, (i) => kasten("#d7dde0", a + 14 + i * (b - a - 56) / 2, y + 10, 28, 40, 6)) + leiter(a + 6, y) + fest(M.weiss, a, y, b - a, DICKE, "", 3),
  /** Sprungturm auf der Badeinsel. */
  sprungturm: (a, b, y) => pfosten(a + 10, y + 8, y + 104, "#d7dde0", 8) + pfosten(b - 10, y + 8, y + 104, "#d7dde0", 8) + reihe(4, (i) => kasten("#d7dde0", a + 10, y + 24 + i * 20, b - a - 20, 3))
    + fest(M.blau, a, y, b - a, DICKE),
  /** Pergola mit Rosen im Garten. */
  pergola: (a, b, y, G) => pfosten(a + 8, y + 8, G, M.weiss, 8) + pfosten(b - 8, y + 8, G, M.weiss, 8) + reihe(5, (i) => kreis(i % 2 ? "#d65a6e" : M.busch, a + 10 + i * (b - a - 20) / 4, y + 22 + (i % 2) * 10, 9))
    + fest(M.weiss, a, y, b - a, DICKE),
  /** Ferienhaus: niedrige Klinkerwand, rotes oder oranges Ziegeldach, oben flach genug zum Laufen. */
  dach: (a, b, y, G, nr) => { const f = nr % 2 ? M.pfanneOrange : M.pfanneRot, t = y + 44;
    return mauer(a + 4, b - 4, t, G, nr % 3 === 1 ? M.klinkerHell : M.klinker) + reihe(Math.floor((b - a - 60) / 90), (i) => fenster(a + 40 + i * 90, t + 30, 34, 40)) + tuer(b - 64, G, nr % 2 ? M.blau : M.gruen)
      + eck(f, [a - 26, t + 4], [a + 6, y], [b - 6, y], [b + 26, t + 4]) + eck("url(#pfannen)", [a - 26, t + 4], [a + 6, y], [b - 6, y], [b + 26, t + 4])
      + kasten(M.weiss, a - 28, t + 2, b - a + 56, 5, 2) + fest(f, a, y, b - a, DICKE, "", 3); },
  /** Ruderboot am Privatsteg, eine Ducht zum Draufspringen. */
  ruderboot: (a, b, y, G) => eck(M.gruen, [a - 14, y + 2], [b + 18, y - 4], [b - 4, G + 26], [a + 6, G + 26]) + linie(M.holz, 4, [b - 20, y - 10], [b + 30, y + 40]) + fest(M.holzHell, a, y, b - a, DICKE),
  /** Aussichtsplattform am Schilf: vier Pfosten, Gelaender hinten. */
  aussicht: (a, b, y, G) => pfosten(a + 12, y + 8, G, M.holzTief, 12) + pfosten(b - 12, y + 8, G, M.holzTief, 12) + linie(M.holzTief, 4, [a + 12, y + 30], [b - 12, y + 150], [a + 12, y + 270])
    + kasten(M.holzTief, a + 2, y - 40, 6, 40) + kasten(M.holzTief, b - 8, y - 40, 6, 40) + kasten(M.holzTief, a + 2, y - 42, b - a - 4, 6) + bohlen(a, b, y),
};

for (const { name, daten: L } of LEVEL_LISTE) {
  if (!hatMeer(L)) continue;
  const G = X(L.BODEN_ZEILE), Wsp = G + 16, lage = { hinten: [], boden: [] };
  const hinten = (von, bis, s) => lage.hinten.push([X(von), X(bis), s]);

  // Der Gittermast der Stromleitung am Hundestrand, die Seile haengen ueber den See.
  const mx = X(241), oben = -320;
  let gitter = linie("#8c969c", 7, [mx - 70, G], [mx - 16, oben + 60]) + linie("#8c969c", 7, [mx + 70, G], [mx + 16, oben + 60]);
  for (let yy = G - 40, i = 0; yy > oben + 80; yy -= 70, i++) { const w = 70 - (G - yy) / (G - oben) * 54;
    gitter += linie("#8c969c", 3, [mx - w, yy], [mx + w - 8, yy - 70]) + linie("#8c969c", 3, [mx + w, yy], [mx - w + 8, yy - 70]); }
  for (const arm of [oben + 70, oben + 170]) gitter += linie("#8c969c", 6, [mx - 120, arm], [mx + 120, arm]) + [-110, 110].map((d) => linie("#59616a", 2, [mx + d, arm + 4], [mx + d + Math.sign(d) * 600, arm + 140], [mx + d + Math.sign(d) * 1400, arm + 40])).join("");
  lage.hinten.push([mx - 1600, mx + 1600, gitter]);

  // Wiese am Hafenhaus: Wohnmobile, der grosse Baum, das Schild vor der ersten Boee.
  hinten(0, 10, kasten("#f1f1ea", X(0.6), G - 96, 150, 76, 14) + kasten(M.glas, X(0.6) + 110, G - 86, 34, 28, 6) + kreis("#2b2b2b", X(0.6) + 36, G - 18, 14) + kreis("#2b2b2b", X(0.6) + 116, G - 18, 14) + kasten(M.streifen, X(0.6), G - 54, 150, 6));
  hinten(29, 34, kasten("#6f5a46", X(31.4) - 16, G - 240, 32, 240, 6) + kreis("#5c8a4e", X(31.4), G - 300, 110) + kreis("#6e9a5c", X(31.4) - 70, G - 250, 80) + kreis("#6e9a5c", X(31.4) + 80, G - 260, 84));
  hinten(2, 9, tafel(X(5.4), G, "Fahnen hoch?", "Gleich kommt Wind!"));
  // Seerosen im Hafenbecken, Bojen und Fontaene vor dem Strand, Schilf an den Ufern.
  for (const x of [41, 51, 60, 75, 85]) hinten(x - 1, x + 3, seerosen(X(x), Wsp));
  hinten(150, 178, linie("#f3f4ef", 2, [X(158), Wsp - 4], [X(178), Wsp - 4]) + reihe(9, (i) => kreis(i % 2 ? M.gelb : M.boje, X(158.5 + i * 2.3), Wsp - 6, 7)));
  hinten(160, 166, reihe(9, (i) => linie("#e9f2f4", 4, [X(163), Wsp - 2], [X(163) + (i - 4) * 14, Wsp - 90 - (i % 3) * 16])) + kasten("#c9d0d3", X(163) - 14, Wsp - 10, 28, 10, 4));
  for (const [x, b] of [[96, 2], [143, 1], [184, 2], [196, 1], [289, 1], [311, 1], [392, 3]]) hinten(x - 3, x + 4, busch(X(x), G, 26 + b * 6));
  // Spielplatz und Strand.
  hinten(92, 101, linie("#c94b3b", 8, [X(95), G], [X(97), G - 110], [X(99.5), G]) + linie("#c94b3b", 4, [X(97), G - 110], [X(97), G - 40]) + kasten(M.holzTief, X(97) - 20, G - 40, 40, 6));
  // Landzunge am Hundestrand: Zaun und Schild.
  hinten(232, 248, reihe(9, (i) => kasten("#b9a688", X(233 + i * 1.8), G - 54, 6, 54)) + kasten("#b9a688", X(233), G - 46, X(14.4), 5) + kasten("#b9a688", X(233), G - 24, X(14.4), 5)
    + kasten(M.holzTief, X(246.5) - 3, G - 130, 6, 130) + kasten("#f4f1e8", X(246.5) - 60, G - 160, 120, 40, 5) + text(X(246.5), G - 133, 18, "Hundestrand", M.blau));
  // Halbinsel: Hecken zwischen den Gaerten, Schild am Schilf.
  for (const x of [312, 336, 341, 366]) hinten(x - 2, x + 2, busch(X(x) + (x % 2 ? 30 : -30), G, 24));
  hinten(400, 410, kasten(M.holzTief, X(402) - 3, G - 120, 6, 120) + kasten("#3f6b4f", X(402) - 74, G - 154, 148, 42, 5) + text(X(402), G - 126, 16, "Naturschutzgebiet", "#f4f1e8"));
  // Das Bootshaus von hinten: dunkel, drinnen ein Kanu.
  for (const b of L.BOOTSHAEUSER ?? []) hinten(b.von - 1, b.bis + 1, kasten("#3a2f28", X(b.von), X(b.oben), X(b.bis - b.von), G - X(b.oben)) + eck("#2f5a45", [X(b.von) + 30, G - 30], [X(b.bis) - 20, G - 34], [X(b.bis) - 40, G - 16], [X(b.von) + 50, G - 14]));

  const jeName = {};
  // Boote zuerst: Sie liegen neben dem Steg im Wasser, nicht auf seinen Bohlen.
  const zuerst = (art) => (["motorboot", "ruderboot", "badeinsel"].includes(art) ? 0 : 1);
  for (const [a, b, o, was] of [...(L.EINWEG ?? [])].sort((p, q) => zuerst(p[3]) - zuerst(q[3]))) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`);
    const nr = jeName[was] = (jeName[was] ?? -1) + 1; lage.hinten.push([X(a) - 200, X(b) + 200, EINWEG[was](X(a), X(b), X(o), G, nr)]); }

  // Boden: Sand am Strand und am Hundestrand.
  for (const [a, b] of L.GELAENDE) for (const [von, bis] of MEER_SAND) {
    const x0 = X(Math.max(a, von)) + 5, x1 = X(Math.min(b, bis)) - 5;
    if (x1 <= x0) continue;
    lage.boden.push([x0 - 8, x1 + 8, fest(M.sand, x0, G - 0.5, x1 - x0, 27, reihe(Math.floor((x1 - x0) / 40), (i) => kreis(M.sandTief, x0 + 20 + i * 40, G + 10 + (i % 3) * 5, 2.2)), 2)]);
  }

  const auftraege = [], n = meerZierStuecke(L.LEVEL_BREITE, K), B = MEER_ZIER.BREIT;
  for (const { lage: l, oben: o, hoch } of MEER_ZIER.LAGEN) for (let i = 0; i < n; i++)
    auftraege.push(bild(`zier-${name}-${l}-${i}`, i * B, o, B, hoch, lage[l].filter(([u, v]) => v > i * B - 60 && u < (i + 1) * B + 60).map((e) => e[2]).join("")));
  // Die Front des Bootshauses: eigenes Bild vor dem Wolf, im Spiel wird es durchsichtig, wenn man drin ist.
  // Links steht das Tor offen - darin sieht man einen Ball liegen.
  for (const [i, b] of (L.BOOTSHAEUSER ?? []).entries()) { const x0 = X(b.von) - 24, y0 = X(b.oben) - 70, w = X(b.bis - b.von) + 48, h = G - y0 + 6;
    const a = X(b.von), e = X(b.bis), t = X(b.tuer), o = X(b.oben);
    // Flach gedeckt: Ein Giebel stuende vor dem Wolf, der oben laeuft.
    auftraege.push(bild(`zier-${name}-bootshaus-${i}`, x0, y0, w, h, `<path d="M${a},${o + 6} H${e} V${G} H${a + 130} V${t} H${a} Z" fill="${M.holzTief}"/>` + reihe(Math.floor((e - a) / 18), (j) => kasten("#00000022", a + 6 + j * 18, o + 8, 2, G - o - 8))
      + kasten(M.weiss, a, t - 6, 136, 6) + kasten(M.weiss, a + 128, t, 6, G - t) + kasten(M.glas, e - 70, o + 26, 40, 30, 3) + fest("#5b4744", a, o, e - a, DICKE, "", 2))); }
  await Promise.all(auftraege);
  console.log(`Meerkulisse "${name}": ${lage.hinten.length} Teile hinten, ${auftraege.length} Bilder`);
}
