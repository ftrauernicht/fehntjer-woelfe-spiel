/**
 * KULISSEN-ATLAS BAUEN - aus geschnittenen Teilen werden Spieltexturen.
 *
 * Das Gegenstueck zu atlas.mjs, nur fuer Dinge statt fuer die Figur. Gleiche
 * Ausgabe, gleiche Trennung: eine Datei im TexturePacker-Format fuer Phaser,
 * eine frameworkfreie fuer die Spiellogik (ADR 0006).
 *
 * Hier faellt die Entscheidung, die ein Bildmodell nicht treffen kann: WIE
 * GROSS ist ein Teil im Spiel. Die Antwort steht in regeln-kulisse.mjs, in
 * Kacheln, und ist gegen die Figur gesetzt - der Wolf ist zwei Kacheln hoch.
 *
 *   npm run kulisse
 */
import { mkdir, writeFile, readdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { HOEHE_IN_KACHELN, TEILE, ROLLE, KANTE, SPIEGELN, TRAGEND } from "../kunst/vorlage/regeln-kulisse.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
const pfad = (u) => decodeURIComponent(u.pathname).replace(/^\//, "");
const QUELLE = new URL("kunst/kulisse-teile/", ORT);
const ZIEL = new URL("ausgabe/atlas/", ORT);

const KACHEL = 48;
/** Wie beim Wolf: doppelt rendern, halb anzeigen. @see werkzeug/atlas.mjs */
const ZOOM = 2;

/**
 * Wo hoert die TRAGENDE Flaeche auf?
 *
 * Eine Plattform bringt ihre Pfosten mit. Wuerde der Koerper das ganze Bild
 * umfassen, stiesse der Wolf an einen Pfosten wie an eine Wand. Gesucht ist
 * also die Hoehe des Bretts.
 *
 * Gemessen wird von UNTEN. Der erste Versuch lief von oben nach unten und
 * brach bei fast jedem Teil nach wenigen Pixeln ab: Ein gewachsener Umriss
 * - Grasbueschel, Torfsodenkante, Moosrand - ist oben immer ausgefranst,
 * und jede Schwelle, die das verzeiht, verzeiht auch einen Pfosten.
 *
 * Von unten gelesen ist die Sache eindeutig: Pfosten sind SCHMAL. Solange
 * eine Zeile weniger als 55 % der breitesten Zeile fuellt, ist sie Pfosten;
 * sobald sie breiter wird, faengt das Brett an.
 *
 * Teile ohne Pfosten - Torfsoden, Boden, Baumstumpf - kommen damit auf ihre
 * volle Hoehe heraus, und genau das ist richtig: Sie tragen ueberall.
 */
function tragendeHoehe(data, w, h) {
  const breiten = [];
  for (let y = 0; y < h; y++) {
    let voll = 0;
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 24) voll++;
    breiten.push(voll);
  }
  const breiteste = Math.max(...breiten);
  let pfosten = 0;
  for (let y = h - 1; y >= 0 && breiten[y] < breiteste * 0.55; y--) pfosten++;
  return h - pfosten;
}

await mkdir(pfad(ZIEL), { recursive: true });
const vorhanden = new Set((await readdir(pfad(QUELLE))).map(d => d.replace(/\.png$/, "")));
const namen = Object.values(TEILE).flat().filter(n => vorhanden.has(n));

const teile = [];
for (const name of namen) {
  const datei = pfad(new URL(`${name}.png`, QUELLE));
  const roh = await sharp(datei).metadata();
  const k = KANTE[name] ?? { links: 0, rechts: 0 };
  const beschnitten = await sharp(datei)
    .extract({ left: k.links, top: 0, width: roh.width - k.links - k.rechts, height: roh.height })
    .toBuffer();
  const m = await sharp(beschnitten).metadata();

  const hoehe = Math.round((HOEHE_IN_KACHELN[name] ?? 1) * KACHEL * ZOOM);
  const breite = Math.round(m.width * hoehe / m.height);
  const bild = await sharp(beschnitten).resize(breite, hoehe).png().toBuffer();
  const { data } = await sharp(bild).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  teile.push({ name, bild, breite, hoehe,
    rolle: ROLLE[name] ?? "schmuck",
    // Von Hand gesetzte Werte schlagen die Messung (TRAGEND, in Spielpixeln).
    tragend: TRAGEND[name] !== undefined
      ? TRAGEND[name] * ZOOM
      : tragendeHoehe(data, breite, hoehe) });
}

// Einfaches Regalpacken: nach Hoehe sortiert, Zeile fuer Zeile.
const MAX = 4096, LUFT = 2;
const sortiert = [...teile].sort((a, b) => b.hoehe - a.hoehe);
let x = 0, y = 0, zeilenhoehe = 0, blattB = 0;
for (const t of sortiert) {
  if (x + t.breite + LUFT > MAX) { x = 0; y += zeilenhoehe + LUFT; zeilenhoehe = 0; }
  t.x = x; t.y = y;
  x += t.breite + LUFT;
  zeilenhoehe = Math.max(zeilenhoehe, t.hoehe);
  blattB = Math.max(blattB, x);
}
const blattH = y + zeilenhoehe;

await sharp({ create: { width: blattB, height: blattH, channels: 4,
                        background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(sortiert.map(t => ({ input: t.bild, left: t.x, top: t.y })))
  .png({ compressionLevel: 9 }).toFile(pfad(new URL("kulisse.png", ZIEL)));

const rahmen = {};
for (const t of teile) rahmen[t.name] = {
  frame: { x: t.x, y: t.y, w: t.breite, h: t.hoehe },
  rotated: false, trimmed: false,
  spriteSourceSize: { x: 0, y: 0, w: t.breite, h: t.hoehe },
  sourceSize: { w: t.breite, h: t.hoehe },
};
await writeFile(pfad(new URL("kulisse.json", ZIEL)), JSON.stringify({
  frames: rahmen,
  meta: { app: "werkzeug/kulisse-bauen.mjs", image: "kulisse.png", format: "RGBA8888",
          size: { w: blattB, h: blattH }, scale: "1" } }, null, 1) + "\n");

const spiel = {};
for (const t of teile) spiel[t.name] = {
  rolle: t.rolle,
  breite: Math.round(t.breite / ZOOM), hoehe: Math.round(t.hoehe / ZOOM),
  tragend: Math.round(t.tragend / ZOOM),
};
await writeFile(pfad(new URL("kulisse-teile.json", ZIEL)), JSON.stringify({
  hinweis: "Erzeugt von werkzeug/kulisse-bauen.mjs. Quelle: kunst/kulisse-teile/ und regeln-kulisse.mjs.",
  kachel: KACHEL, zoom: ZOOM, teile: spiel }, null, 1) + "\n");

// --- Nahtprobe. Ein Stueck, das aneinandergereiht wird, muss das AUSHALTEN;
//     ob es das tut, sieht man nicht am Einzelstueck, sondern nur an vieren.
for (const t of teile.filter(t => SPIEGELN.has(t.name))) {
  const kopien = [];
  for (let i = 0; i < 4; i++) {
    const b = i % 2 ? await sharp(t.bild).flop().toBuffer() : t.bild;
    kopien.push({ input: b, left: i * t.breite, top: 0 });
  }
  const datei = pfad(new URL(`../kulisse-naht-${t.name}.png`, ZIEL));
  await sharp({ create: { width: t.breite * 4, height: t.hoehe, channels: 4,
                          background: { r: 140, g: 197, b: 232, alpha: 1 } } })
    .composite(kopien).png().toFile(datei);
  console.log(`  Nahtprobe: ausgabe/kulisse-naht-${t.name}.png`);
}

console.log(`\n  Kulisse: ${teile.length} Teile, Blatt ${blattB}x${blattH} px\n`);
console.log(`    Teil                Rolle       Spielgroesse   traegt oben`);
for (const t of teile)
  console.log(`    ${t.name.padEnd(18)} ${t.rolle.padEnd(10)} `
    + `${String(Math.round(t.breite / ZOOM)).padStart(4)}x${String(Math.round(t.hoehe / ZOOM)).padStart(3)} px`
    + `     ${String(Math.round(t.tragend / ZOOM)).padStart(3)} px`);
console.log(`\n  ausgabe/atlas/kulisse.png + kulisse.json + kulisse-teile.json\n`);
