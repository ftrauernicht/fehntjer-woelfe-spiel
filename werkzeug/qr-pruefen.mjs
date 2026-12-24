#!/usr/bin/env node
/**
 * Prueft den selbst gebauten QR-Code (src/logik/qr.ts, ADR 0052).
 *
 *   node werkzeug/qr-pruefen.mjs           Pruefung, Ausgabe GRUEN/ROT
 *   node werkzeug/qr-pruefen.mjs --bild    legt ausgabe/qr-probe.svg ab (zum Scannen mit dem Handy)
 *
 * Kein fremder Leser steht zur Verfuegung (kein Paket, und Chrome kennt den
 * BarcodeDetector unter Windows nicht). Darum ein EIGENER Leser, der nicht
 * den Code des Schreibers benutzt, sondern die Norm von der anderen Seite
 * liest: Formatbits aus beiden Kopien gegen alle 32 gueltigen Woerter,
 * Finder- und Taktmuster, Maske zurueck, Zickzack, Bloecke entschraenkt,
 * Reed-Solomon-Syndrome muessen null sein, dann Modus, Laenge, Bytes,
 * Fuellbytes. Dazu feste Werte aus der Literatur (Korrekturbytes des
 * bekannten "HELLO WORLD"-Beispiels 1-M, Formatbits der Stufe M).
 *
 * Ein letzter Beweis bleibt der Blick durch eine echte Kamera: --bild.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { qrCode, qrSvg, korrektur, formatBits, QR_HOECHSTENS } from "../src/logik/qr.ts";

let fehler = 0;
const pruefe = (ok, text) => { if (!ok) { fehler++; console.log(`  ROT   ${text}`); } };

// --- feste Werte ---------------------------------------------------------------
{
  // thonky.com, "Error Correction Coding": HELLO WORLD, Version 1, Stufe M.
  const daten = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  const soll = [196, 35, 39, 119, 235, 215, 231, 226, 93, 23];
  pruefe(korrektur(daten, 10).join() === soll.join(), `Korrekturbytes HELLO WORLD 1-M: ${korrektur(daten, 10)}`);
  // Formatbits Stufe M, Masken 0..7 (Tabelle der Norm).
  const tabelle = ["101010000010010", "101000100100101", "101111001111100", "101101101001011",
                   "100010111111001", "100000011001110", "100111110010111", "100101010100000"];
  tabelle.forEach((t, k) => pruefe(formatBits(k).toString(2).padStart(15, "0") === t, `Formatbits M/${k}`));
}

// --- ein unabhaengiger Leser -------------------------------------------------------
const BLOECKE = { 1: [1, 16, 10], 2: [1, 28, 16], 3: [1, 44, 26], 4: [2, 32, 18], 5: [2, 43, 24], 6: [4, 27, 16] };

function gf() {
  const exp = [], log = [];
  let x = 1;
  for (let i = 0; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  const mal = (a, b) => (a && b ? exp[(log[a] + log[b]) % 255] : 0);
  return { exp, mal };
}
const G = gf();

function gueltigeFormate() {
  const alle = [];
  for (let d = 0; d < 32; d++) {
    let r = d << 10;
    for (let i = 14; i >= 10; i--) if (r & (1 << i)) r ^= 0x537 << (i - 10);
    alle.push({ d, wort: ((d << 10) | r) ^ 0x5412 });
  }
  return alle;
}
const FORMATE = gueltigeFormate();

function lesen(module) {
  const n = module.length, v = (n - 17) / 4;
  const an = (x, y) => module[y][x];
  if (!BLOECKE[v]) throw new Error(`Groesse ${n} passt zu keiner Version 1..6`);

  // Finder samt Trenner, Taktlinien.
  for (const [fx, fy] of [[0, 0], [n - 7, 0], [0, n - 7]])
    for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
      const px = fx + x, py = fy + y;
      if (px < 0 || py < 0 || px >= n || py >= n) continue;
      const rand = x === -1 || y === -1 || x === 7 || y === 7;
      const ring = Math.min(x, y, 6 - x, 6 - y);
      const soll = !rand && (ring === 0 || ring >= 2);
      if (an(px, py) !== soll) throw new Error(`Finder bei ${px},${py}`);
    }
  for (let i = 8; i < n - 8; i++) if (an(i, 6) !== (i % 2 === 0) || an(6, i) !== (i % 2 === 0)) throw new Error(`Takt bei ${i}`);
  if (!an(8, n - 8)) throw new Error("dunkles Modul fehlt");

  // Formatbits, beide Kopien. Bit 14 ist das hoechste.
  let a = 0, b = 0;
  const kopie1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  kopie1.forEach(([x, y], i) => { if (an(x, y)) a |= 1 << i; });
  for (let i = 0; i < 8; i++) if (an(n - 1 - i, 8)) b |= 1 << i;
  for (let i = 8; i < 15; i++) if (an(8, n - 15 + i)) b |= 1 << i;
  if (a !== b) throw new Error("Formatkopien verschieden");
  const f = FORMATE.find((e) => e.wort === a);
  if (!f) throw new Error(`Formatwort ${a.toString(2)} ungueltig`);
  if (f.d >> 3 !== 0) throw new Error("Stufe ist nicht M");
  const maske = f.d & 7;

  // Was nicht Daten ist.
  const fest = (x, y) => {
    if ((x < 9 && y < 9) || (x >= n - 8 && y < 9) || (x < 9 && y >= n - 8)) return true;
    if (x === 6 || y === 6) return true;
    if (v >= 2) { const m = 4 * v + 10; if (Math.abs(x - m) <= 2 && Math.abs(y - m) <= 2) return true; }
    return false;
  };
  if (v >= 2) {
    const m = 4 * v + 10;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++)
      if (an(m + x, m + y) !== (Math.max(Math.abs(x), Math.abs(y)) !== 1)) throw new Error("Ausrichtungsmuster");
  }
  const maskiert = [
    (i, j) => (i + j) % 2 === 0, (i) => i % 2 === 0, (_, j) => j % 3 === 0, (i, j) => (i + j) % 3 === 0,
    (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0, (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
    (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0, (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
  ][maske];   // i = Zeile, j = Spalte, wie in der Norm

  const bits = [];
  let hoch = true;
  for (let x = n - 1; x > 0; x -= 2) {
    if (x === 6) x--;
    for (let s = 0; s < n; s++) {
      const y = hoch ? n - 1 - s : s;
      for (const xx of [x, x - 1]) if (!fest(xx, y)) bits.push(an(xx, y) !== maskiert(y, xx) ? 1 : 0);
    }
    hoch = !hoch;
  }
  const [anzahl, jeBlock, ecc] = BLOECKE[v];
  const woerter = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) woerter.push(bits.slice(i, i + 8).reduce((s, x) => s * 2 + x, 0));
  const gesamt = anzahl * (jeBlock + ecc);
  if (woerter.length < gesamt) throw new Error("zu wenige Codewoerter");

  const bloecke = Array.from({ length: anzahl }, () => []);
  let k = 0;
  for (let i = 0; i < jeBlock; i++) for (let b2 = 0; b2 < anzahl; b2++) bloecke[b2].push(woerter[k++]);
  for (let i = 0; i < ecc; i++) for (let b2 = 0; b2 < anzahl; b2++) bloecke[b2].push(woerter[k++]);
  for (const block of bloecke)
    for (let i = 0; i < ecc; i++) {
      let s = 0;
      for (const c of block) s = G.mal(s, G.exp[i]) ^ c;
      if (s !== 0) throw new Error(`Syndrom ${i} ist ${s}`);
    }

  const daten = bloecke.flatMap((bl) => bl.slice(0, jeBlock));
  const db = daten.flatMap((w) => [7, 6, 5, 4, 3, 2, 1, 0].map((i) => (w >> i) & 1));
  const zahl = (von, l) => db.slice(von, von + l).reduce((s, x) => s * 2 + x, 0);
  if (zahl(0, 4) !== 4) throw new Error("nicht Byte-Modus");
  const laenge = zahl(4, 8), bytes = [];
  for (let i = 0; i < laenge; i++) bytes.push(zahl(12 + 8 * i, 8));
  const ende = 12 + 8 * laenge;
  if (db.slice(ende, Math.min(ende + 4, db.length)).some((x) => x)) throw new Error("Endzeichen fehlt");
  const voll = Math.ceil((ende + 4) / 8);
  for (let i = voll, w = 0; i < daten.length; i++, w++) if (daten[i] !== (w % 2 ? 0x11 : 0xec)) throw new Error("Fuellbytes");
  return { version: v, maske, text: new TextDecoder().decode(new Uint8Array(bytes)) };
}

// --- viele Texte schreiben und lesen ----------------------------------------------------
const proben = [
  "", "a", "HELLO WORLD", "https://spiel.fehntjer-woelfe.de/#koppeln=k3x9q2m7a0bc.abcdefghijklmnopqrstuvwxyz",
  "Wölfe über Ostfriesland – äöüß", "x".repeat(QR_HOECHSTENS),
];
for (let l = 1; l <= QR_HOECHSTENS; l += 7) proben.push(Array.from({ length: l }, (_, i) => String.fromCharCode(33 + ((i * 37 + l) % 90))).join(""));
const versionen = new Set(), masken = new Set();
for (const t of proben) {
  const qr = qrCode(t);
  if (!qr) { pruefe(false, `kein Code fuer ${t.length} Zeichen`); continue; }
  try {
    const r = lesen(qr.module);
    pruefe(r.text === t, `Text zurueck: ${JSON.stringify(t).slice(0, 40)} -> ${JSON.stringify(r.text).slice(0, 40)}`);
    pruefe(r.version === qr.version && r.maske === qr.maske, `Version/Maske ${qr.version}/${qr.maske} gelesen ${r.version}/${r.maske}`);
    versionen.add(qr.version); masken.add(qr.maske);
  } catch (e) { pruefe(false, `${JSON.stringify(t).slice(0, 40)} (V${qr.version}, Maske ${qr.maske}): ${e.message}`); }
}
pruefe(versionen.size === 6, `alle sechs Versionen benutzt: ${[...versionen].sort()}`);
pruefe(masken.size >= 4, `mehrere Masken gewaehlt: ${[...masken].sort()}`);
pruefe(qrCode("x".repeat(QR_HOECHSTENS + 1)) === null, "zu langer Text ergibt null");

// Der Leser muss Fehler auch FINDEN: ein Datenmodul gekippt -> Syndrom.
{
  const qr = qrCode("https://beispiel.invalid/#koppeln=abcdefghij.abcdefghijklmnopqrstuvwxyz");
  const kaputt = qr.module.map((z) => [...z]);
  kaputt[qr.groesse - 1][qr.groesse - 1] = !kaputt[qr.groesse - 1][qr.groesse - 1];
  let gemerkt = false;
  try { lesen(kaputt); } catch { gemerkt = true; }
  pruefe(gemerkt, "Leser bemerkt ein gekipptes Modul");
}

if (process.argv.includes("--bild")) {
  mkdirSync(new URL("../ausgabe/", import.meta.url), { recursive: true });
  const text = "https://spiel.fehntjer-woelfe.de/#koppeln=k3x9q2m7a0bc.abcdefghijklmnopqrstuvwxyz";
  writeFileSync(new URL("../ausgabe/qr-probe.svg", import.meta.url), qrSvg(qrCode(text), 10));
  console.log(`  ausgabe/qr-probe.svg: "${text}"`);
}

console.log(fehler ? `qr-pruefen: ROT (${fehler} Fehler)` : `qr-pruefen: GRUEN (${proben.length} Texte geschrieben und gelesen)`);
process.exit(fehler ? 1 : 0);
