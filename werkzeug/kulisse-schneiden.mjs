/**
 * KULISSENBOGEN ZERSCHNEIDEN.
 *
 * Ein erzeugter Bogen traegt mehrere Gegenstaende auf glattem Grau, getrennt
 * und ohne Beruehrung - genau dafuer ist der Prompt gebaut (siehe
 * kunst/vorlage/kulisse.md). Also laesst sich das ohne Handarbeit trennen:
 *
 *   1. Grund freistellen - vom Bildrand aus ueber alles laufen, was der
 *      Eckfarbe aehnelt. Dasselbe Verfahren wie bei der Figur
 *      (freistellen.mjs). Der weisse Sticker-Rand ueberlebt, weil Weiss
 *      weit genug von Grau entfernt ist.
 *   2. Zusammenhaengende Flaechen finden. Jede ist ein Gegenstand.
 *   3. Zeilenweise ordnen, benennen, einzeln ablegen.
 *
 * Benannt wird aus kunst/vorlage/regeln-kulisse.mjs. Stimmt die Zahl nicht,
 * wird das gemeldet und NICHT geraten - ein falsch benanntes Teil faellt
 * erst im Level auf.
 *
 *   node werkzeug/kulisse-schneiden.mjs
 *   node werkzeug/kulisse-schneiden.mjs --nur boden
 */
import { mkdir, readdir, writeFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { argv } from "node:process";
import { grundFreistellen } from "./freistellen.mjs";
import { TEILE, HOEHE_IN_KACHELN, LOECHER, NUR_EIGENES } from "../kunst/vorlage/regeln-kulisse.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url);
const QUELLE = new URL("kunst/vorlage/kulisse/", ORT);
const ZIEL = new URL("kunst/kulisse-teile/", ORT);
// fileURLToPath statt pathname: gilt unter Windows UND Linux (Bau im Container, ADR 0054).
const pfad = (u) => fileURLToPath(u);

const wert = (name, vorgabe) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : vorgabe;
};
const nur = argv.filter((a, i) => argv[i - 1] === "--nur");
const toleranz = Number(wert("toleranz", "34"));
/** Kleiner als das ist kein Gegenstand, sondern ein Krümel. */
const MINDEST = Number(wert("mindest", "1500"));

/**
 * Eingeschlossenes Bogengrau durchsichtig machen (LOECHER). Die Farbe kommt
 * aus der Ecke des Bogens; Kruemel unter LOCH_MINDEST sind Schattierung im
 * Teil und bleiben.
 */
const LOCH_TOLERANZ = 14, LOCH_MINDEST = 250;
async function loecherOeffnen(data, w, h, original) {
  const roh = await sharp(original).ensureAlpha().raw().toBuffer();
  const grund = [roh[0], roh[1], roh[2]];
  const grau = (p) => data[p * 4 + 3] > 24
    && grund.every((g, i) => Math.abs(data[p * 4 + i] - g) <= LOCH_TOLERANZ);
  const gesehen = new Uint8Array(w * h);
  let zahl = 0;
  for (let start = 0; start < w * h; start++) {
    if (gesehen[start] || !grau(start)) continue;
    const flaeche = [start];
    gesehen[start] = 1;
    for (let i = 0; i < flaeche.length; i++) {
      const p = flaeche[i], x = p % w;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w])
        if (q >= 0 && q < w * h && !gesehen[q] && grau(q)) { gesehen[q] = 1; flaeche.push(q); }
    }
    if (flaeche.length < LOCH_MINDEST) continue;
    for (const p of flaeche) data[p * 4 + 3] = 0;
    zahl++;
  }
  return zahl;
}

/** Zusammenhaengende undurchsichtige Flaechen, 8er-Nachbarschaft. */
function flaechenFinden(data, w, h) {
  const marke = new Int32Array(w * h).fill(-1);
  const flaechen = [];
  const voll = (p) => data[p * 4 + 3] > 24;
  for (let start = 0; start < w * h; start++) {
    if (marke[start] >= 0 || !voll(start)) continue;
    const nr = flaechen.length;
    const f = { nr, x0: w, y0: h, x1: -1, y1: -1, pixel: 0 };
    const stapel = [start];
    marke[start] = nr;
    while (stapel.length) {
      const p = stapel.pop();
      const x = p % w, y = (p / w) | 0;
      f.pixel++;
      if (x < f.x0) f.x0 = x;
      if (x > f.x1) f.x1 = x;
      if (y < f.y0) f.y0 = y;
      if (y > f.y1) f.y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx;
        if (marke[q] >= 0 || !voll(q)) continue;
        marke[q] = nr; stapel.push(q);
      }
    }
    flaechen.push(f);
  }
  return { marke, flaechen };
}

/**
 * Zeilenweise ordnen.
 *
 * Nach der Mitte sortieren und immer dann eine neue Zeile beginnen, wenn ein
 * Gegenstand tiefer anfaengt als der bisherige aufhoert. Sortieren allein
 * nach y waere falsch - ein hohes Tor und ein niedriger Zaun stehen
 * nebeneinander, haben aber ganz verschiedene Oberkanten.
 */
function zeilenweise(flaechen) {
  const nachMitte = [...flaechen].sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
  const zeilen = [];
  for (const f of nachMitte) {
    const mitte = (f.y0 + f.y1) / 2;
    const zeile = zeilen.find(z => mitte >= z.oben && mitte <= z.unten);
    if (zeile) {
      zeile.teile.push(f);
      zeile.oben = Math.min(zeile.oben, f.y0);
      zeile.unten = Math.max(zeile.unten, f.y1);
    } else zeilen.push({ oben: f.y0, unten: f.y1, teile: [f] });
  }
  return zeilen.sort((a, b) => a.oben - b.oben)
    .flatMap(z => z.teile.sort((a, b) => a.x0 - b.x0));
}

await mkdir(pfad(ZIEL), { recursive: true });
const bogen = (await readdir(pfad(QUELLE))).filter(d => d.endsWith(".png"))
  .map(d => d.replace(/\.png$/, ""))
  .filter(n => nur.length === 0 || nur.includes(n));

console.log(`\n  ${bogen.length} Bogen\n`);
let gesamt = 0, fehler = 0;

for (const name of bogen) {
  const frei = pfad(new URL(`${name}--frei.png`, ZIEL));
  await grundFreistellen(pfad(new URL(`${name}.png`, QUELLE)), frei, toleranz);
  const { data, info } = await sharp(frei).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  await rm(frei);
  if (LOECHER.has(name)) console.log(`  ${name}: `
    + `${await loecherOeffnen(data, info.width, info.height, pfad(new URL(`${name}.png`, QUELLE)))} Oeffnungen frei`);

  const { marke, flaechen } = flaechenFinden(data, info.width, info.height);
  const gross = flaechen.filter(f => f.pixel >= MINDEST);
  const geordnet = zeilenweise(gross);
  const namen = TEILE[name];

  if (!namen) { console.log(`  ${name}: KEIN EINTRAG in regeln-kulisse.mjs`); fehler++; continue; }
  if (namen.length !== geordnet.length) {
    console.log(`  ${name}: ${geordnet.length} Teile gefunden, ${namen.length} erwartet `
      + `(${namen.join(", ")})`);
    console.log(`      gefunden: ${geordnet.map(f => `${f.x1 - f.x0 + 1}x${f.y1 - f.y0 + 1}`).join("  ")}`);
    fehler++; continue;
  }

  console.log(`  ${name}`);
  for (const [i, f] of geordnet.entries()) {
    const teil = namen[i];
    const b = f.x1 - f.x0 + 1, h = f.y1 - f.y0 + 1;
    // Nur den Ausschnitt nehmen; was von Nachbarn hineinragt, gibt es nicht -
    // die Gegenstaende beruehren sich nach Bauart des Prompts nicht.
    // Wo doch etwas hineinragt (NUR_EIGENES), bleibt nur, was zu diesem Teil gehoert.
    const eigen = NUR_EIGENES.has(name) ? Buffer.from(data) : data;
    if (eigen !== data) for (let p = 0; p < marke.length; p++) if (marke[p] !== f.nr) eigen[p * 4 + 3] = 0;
    const bild = await sharp(eigen, { raw: { width: info.width, height: info.height, channels: 4 } })
      .extract({ left: f.x0, top: f.y0, width: b, height: h }).png().toBuffer();
    await writeFile(pfad(new URL(`${teil}.png`, ZIEL)), bild);
    const kacheln = HOEHE_IN_KACHELN[teil];
    console.log(`      ${teil.padEnd(18)} ${String(b).padStart(4)}x${String(h).padStart(4)} px`
      + (kacheln ? `   -> ${kacheln} Kachel${kacheln === 1 ? "" : "n"} = ${Math.round(kacheln * 48)} px`
                 : "   -> Hoehe noch offen"));
    gesamt++;
  }
}
console.log(`\n  ${gesamt} Teile in kunst/kulisse-teile/${fehler ? `, ${fehler} Bogen offen` : ""}\n`);
