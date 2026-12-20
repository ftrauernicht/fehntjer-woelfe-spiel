/**
 * DER GALLIMARKT - gemalt aus der Leveltabelle, in Weltkoordinaten.
 *
 *   node kunst/markt-kulisse.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/ die Lagen aus src/logik/markt-zier.ts (hinten,
 * boden, licht) und die Front der Geisterbahn. Was ein Ding ist, steht in
 * kunst/markt-bauten.mjs; hier steht, wo es steht.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { fest, kasten, linie, MUSTER } from "./formen.mjs";
import { dosenbude, EINWEG, F, fassade, gatter, kette, kuh, K, DICKE, mast, rathaus, reihe, SCHEINE, schein, scooterhalle, segler, stand, text, wildwasser, wimpel, X } from "./markt-bauten.mjs";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { hatMarkt } from "../src/logik/markt.ts";
import { MARKT_PFLASTER, MARKT_ZIER, zierStuecke } from "../src/logik/markt-zier.ts";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
const HOCH = 262;                              // so hoch haengen Wimpel und Lampen
await mkdir(ZIEL, { recursive: true });
const bild = (name, x, o, b, h, svg) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="${x} ${o} ${b} ${h}">${MUSTER}${SCHEINE}${svg}</svg>`))
  .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`${name}.png`, ZIEL)));

for (const { name, daten: L } of LEVEL_LISTE) {
  if (!hatMarkt(L)) continue;
  const G = X(L.BODEN_ZEILE), lage = { hinten: [], boden: [], licht: [] };
  const hinten = (von, bis, s) => lage.hinten.push([X(von), X(bis), s]), licht = (von, bis, s) => lage.licht.push([X(von), X(bis), s]);

  // Viehmarkt am Morgen: Gatter mit Kuehen dahinter, Banner, Wimpel.
  for (const [x, n] of [[11.4, 5.6], [25.6, 4], [39.5, 8]]) hinten(x - 1, x + n + 1, reihe(Math.floor(n / 2.6), (i) => kuh(X(x + 1.2 + i * 2.75), G - 6)) + gatter(X(x), X(n), G));
  hinten(2, 12, mast(X(3.2), G, HOCH) + mast(X(10.4), G, HOCH) + kasten("#5c7f5f", X(3.4), G - 242, X(6.8), 56, 4) + text(X(6.8), G - 204, 33, "VIEHMARKT", "#fbf6ea"));
  for (const [a, b] of [[10.4, 25.2], [25.2, 39], [39, 49.4]]) hinten(a, b + 1, mast(X(b), G, HOCH) + wimpel(X(a), G - HOCH, X(b), G - HOCH));
  // Staende und Rathaus.
  for (const [x, b, n, f] of [[73, 4, "HONIG", "#b8894a"], [141.2, 4.6, "KÄSE", "#b8894a"], [201.5, 5, "MANDELN", "#b4576a"], [207.4, 5, "ZUCKERWATTE", "#7c6296"], [360.9, 4.7, "FISCHBRÖTCHEN", "#4f7fae"]]) hinten(x - 1, x + b + 1, stand(X(x), X(b), G, n, f));
  const r = rathaus(L, G); if (r) lage.hinten.push(r);

  // Fahrgeschaefte: was davon stillsteht.
  // Das Schild steht VOR der Waage: Dahinter verdeckt es der Pfosten.
  for (const w of L.WAAGEN ?? []) { const m = X(w.schale[0] - 2.6);
    hinten(w.schale[0] - 6, w.schale[0], [m - 70, m + 64].map((x) => kasten(F.holzTief, x, G - 70, 6, 70)).join("") + kasten(F.sand, m - 112, G - 138, 224, 76, 6) + text(m, G - 106, 19, `${w.braucht} Bälle in die Schale,`, F.dunkel) + text(m, G - 80, 19, "dann auf die Platte!", F.dunkel)); }
  for (const d of L.DOSEN ?? []) hinten(d.von - 3, d.bis + 3, dosenbude(X(d.von - 2.4), X(d.bis + 2.4), G));
  if (L.SCOOTER?.length) { const a = L.SCOOTER[0].von - 1, b = L.SCOOTER.at(-1).bis + 4; hinten(a - 1, b + 1, scooterhalle(X(a), X(b), X(10.3), G)); }
  for (const e of L.RAEDER ?? []) hinten(e.x - 8, e.x + 8, kasten("#8d7a94", X(e.x) - 210, G - 18, 420, 18, 3) + [-80, 74].map((d) => kasten(F.grauTief, X(e.x) + d, G - 54, 6, 38)).join("") + kasten(F.rot, X(e.x) - 92, G - 96, 184, 44, 8) + text(X(e.x), G - 66, 25, "RIESENRAD", "#fff3cf"));
  for (const b of L.BAHNEN ?? []) { lage.hinten.push(wildwasser(b, G)); for (const [x, y] of b.weg) licht(x - 1, x + 4, schein(X(x) + 68, X(y) + 34, 44, 2)); }

  // Hafen: Schiffe liegen hinter dem Wasser, mit Lampen in den Wanten.
  for (const [a, b] of L.KANAL.slice(2)) for (let x = a + 5, i = 0; x < b - 2; x += 10.5, i++) { const m = i % 2 ? 0.78 : 0.95, px = X(x);
    hinten(x - 5, x + 5, segler(px, G, m, i % 2 ? "#6f7f86" : "#8c7358"));
    licht(x - 5, x + 5, schein(px - 20 * m, G + 14 - 334 * m, 46) + schein(px + 96 * m, G + 14 - 70 * m, 40, 1) + reihe(8, (j) => schein(px + (-170 + j * 20) * m, G + 14 - (76 + j * 33) * m, 15, j % 5))); }

  const jeName = {};
  for (const [a, b, o, was] of L.EINWEG ?? []) { if (!EINWEG[was]) throw new Error(`Kein Zeichner fuer den Einwegboden "${was}"`);
    const nr = jeName[was] = (jeName[was] ?? -1) + 1; lage.hinten.push([X(a) - 90, X(b) + 30, EINWEG[was](X(a), X(b), X(o), G, nr)]);
    if (was === "aussicht") licht(a - 1, b + 1, reihe(6, (i) => schein(X(a) + 14 + i * (X(b - a) - 28) / 5, X(o) - 44, 26, i % 5))); }

  // Lampenketten ueber Bleiche, Steg und Stadionweg.
  for (const [a, b] of [[199, 212], [297.4, 304.4], [346.6, 365.4], [389.6, 398.4], [424.8, 446]]) { const n = Math.max(1, Math.round((b - a) / 10)), w = (b - a) / n;
    for (let i = 0; i < n; i++) { const x = a + i * w, k = kette(X(x), G - HOCH, X(x + w), G - HOCH); hinten(x - 1, x + w + 1, k.hinten + mast(X(x), G, HOCH) + (i === n - 1 ? mast(X(x + w), G, HOCH) : "")); licht(x - 1, x + w + 1, k.licht); } }

  // Pflaster mit Kanten zum Wasser; wo keines liegt, waechst Gras.
  for (const [a, b] of L.GELAENDE) { if (a < MARKT_PFLASTER[0] || b > MARKT_PFLASTER[1]) continue;
    const x0 = X(a) + 5, x1 = X(b) - 5;
    for (const x of [x0 + 1, x1 - 1]) lage.boden.push([x - 8, x + 8, linie("#fefefe", 8, [x, G + 20], [x, 760]) + linie("#000", 3, [x, G + 20], [x, 760])]);
    lage.boden.push([x0 - 8, x1 + 8, fest("url(#klinker)", x0, G - 0.5, x1 - x0, 27, "", 2)]); }

  const auftraege = [], n = zierStuecke(L.LEVEL_BREITE, K), B = MARKT_ZIER.BREIT;
  for (const { lage: l, oben, hoch, ab } of MARKT_ZIER.LAGEN) for (let i = ab; i < n; i++)
    auftraege.push(bild(`zier-${name}-${l}-${i}`, i * B, oben, B, hoch, lage[l].filter(([u, v]) => v > i * B - 60 && u < (i + 1) * B + 60).map((e) => e[2]).join("")));
  for (const [i, [a, b, o]] of (L.DUNKEL ?? []).entries()) { const x0 = X(a) - K, y = X(o) + DICKE; auftraege.push(bild(`zier-${name}-fassade-${i}`, x0, y, X(b) - x0, G - y + 3, fassade(x0, X(b), y, G))); }
  await Promise.all(auftraege);
  console.log(`Marktkulisse "${name}": ${lage.hinten.length} Teile hinten, ${lage.licht.length} Lichter, ${auftraege.length} Bilder`);
}
