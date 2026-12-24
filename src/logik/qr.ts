/**
 * QR-CODE FUER DIE SPIELERKARTE - klein und selbst gebaut (ADR 0052).
 *
 * Kein Paket: Fuer einen Link von gut 80 Zeichen reicht ein schmaler
 * Ausschnitt der Norm (ISO/IEC 18004): nur Byte-Modus, nur Fehlerkorrektur M
 * (15 % duerfen fehlen - genug fuer eine geknickte Karte), nur Version 1
 * bis 6 (bis 106 Bytes). Damit entfallen die Versionsinformation (erst ab 7)
 * und alle ungleich langen Bloecke. Die Maske wird nach den vier
 * Strafregeln der Norm gewaehlt.
 *
 * Geprueft von werkzeug/qr-pruefen.mjs mit einem eigenen Leser, der
 * Formatbits, Maske, Reed-Solomon-Syndrome und Inhalt nachrechnet.
 */

/** Je Version: Datenbytes je Block, Bloecke, Korrekturbytes je Block (Stufe M). */
const VERSIONEN: ReadonlyArray<{ daten: number; bloecke: number; ecc: number }> = [
  { daten: 16, bloecke: 1, ecc: 10 },   // 1
  { daten: 28, bloecke: 1, ecc: 16 },   // 2
  { daten: 44, bloecke: 1, ecc: 26 },   // 3
  { daten: 32, bloecke: 2, ecc: 18 },   // 4
  { daten: 43, bloecke: 2, ecc: 24 },   // 5
  { daten: 27, bloecke: 4, ecc: 16 },   // 6
];
export const QR_HOECHSTENS = 106;

// --- RECHNEN IM KOERPER GF(256), Polynom x^8 + x^4 + x^3 + x^2 + 1 ----------

const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ (x & 0x80 ? 0x11d : 0); }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]!;
}
export const gfMal = (a: number, b: number): number => (a === 0 || b === 0 ? 0 : EXP[LOG[a]! + LOG[b]!]!);
export const gfHoch = (i: number): number => EXP[i % 255]!;

/** Die Korrekturbytes: Rest von daten(x) * x^n geteilt durch (x - a^0) ... (x - a^(n-1)). */
export function korrektur(daten: readonly number[], n: number): number[] {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const neu = new Array<number>(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) { neu[j] = neu[j]! ^ g[j]!; neu[j + 1] = neu[j + 1]! ^ gfMal(g[j]!, gfHoch(i)); }
    g = neu;
  }
  const rest = new Array<number>(n).fill(0);
  for (const b of daten) {
    const f = b ^ rest.shift()!;
    rest.push(0);
    for (let j = 0; j < n; j++) rest[j] = rest[j]! ^ gfMal(g[j + 1]!, f);
  }
  return rest;
}

// --- DER CODE ------------------------------------------------------------------

/** 15 Formatbits: Stufe M (00), Maske, BCH(15,5), mit 0x5412 vermischt. */
export function formatBits(maske: number): number {
  const d = (0 << 3) | maske;
  let r = d;
  for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  return ((d << 10) | (r & 0x3ff)) ^ 0x5412;
}

const MASKEN: ReadonlyArray<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

export interface Qr {
  readonly version: number;
  readonly maske: number;
  readonly groesse: number;
  /** [y][x], true = dunkel. Ohne Ruhezone: Die zeichnet, wer den Code anzeigt (4 Module). */
  readonly module: readonly (readonly boolean[])[];
}

/** null: Der Text ist zu lang fuer Version 6. */
export function qrCode(text: string): Qr | null {
  const bytes = [...new TextEncoder().encode(text)];
  const vi = VERSIONEN.findIndex((v) => v.daten * v.bloecke * 8 >= 4 + 8 + bytes.length * 8);
  if (vi < 0) return null;
  const version = vi + 1, v = VERSIONEN[vi]!, groesse = 17 + 4 * version;
  const kapazitaet = v.daten * v.bloecke;

  // Bitstrom: Modus 0100, Laenge in 8 Bit, Bytes, Ende, Fuellbytes.
  const bits: number[] = [];
  const schreib = (wert: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((wert >>> i) & 1); };
  schreib(0b0100, 4); schreib(bytes.length, 8);
  for (const b of bytes) schreib(b, 8);
  schreib(0, Math.min(4, kapazitaet * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const daten: number[] = [];
  for (let i = 0; i < bits.length; i += 8) daten.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  for (let f = 0; daten.length < kapazitaet; f++) daten.push(f % 2 ? 0x11 : 0xec);

  // Bloecke, je Block die Korrektur, dann spaltenweise verschraenkt.
  const bloecke = Array.from({ length: v.bloecke }, (_, b) => daten.slice(b * v.daten, (b + 1) * v.daten));
  const kor = bloecke.map((b) => korrektur(b, v.ecc));
  const folge: number[] = [];
  for (let i = 0; i < v.daten; i++) for (const b of bloecke) folge.push(b[i]!);
  for (let i = 0; i < v.ecc; i++) for (const k of kor) folge.push(k[i]!);

  // Feste Muster: Finder, Trenner, Taktlinien, Ausrichtung, Formatplatz, dunkles Modul.
  const m: boolean[][] = Array.from({ length: groesse }, () => new Array<boolean>(groesse).fill(false));
  const fest: boolean[][] = Array.from({ length: groesse }, () => new Array<boolean>(groesse).fill(false));
  const setze = (x: number, y: number, d: boolean) => { if (x >= 0 && y >= 0 && x < groesse && y < groesse) { m[y]![x] = d; fest[y]![x] = true; } };
  for (const [fx, fy] of [[3, 3], [groesse - 4, 3], [3, groesse - 4]] as const)
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const r = Math.max(Math.abs(dx), Math.abs(dy));
      setze(fx + dx, fy + dy, r !== 2 && r !== 4);
    }
  for (let i = 8; i < groesse - 8; i++) { setze(i, 6, i % 2 === 0); setze(6, i, i % 2 === 0); }
  if (version >= 2) {
    const a = 4 * version + 10;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setze(a + dx, a + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const format = (f: number) => {
    const bit = (i: number) => ((f >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) setze(8, i, bit(i));
    setze(8, 7, bit(6)); setze(8, 8, bit(7)); setze(7, 8, bit(8));
    for (let i = 9; i < 15; i++) setze(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) setze(groesse - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) setze(8, groesse - 15 + i, bit(i));
    setze(8, groesse - 8, true);
  };
  format(0);   // reserviert den Platz; die echten Bits kommen mit der Maske

  // Daten im Zickzack: Spaltenpaare von rechts, abwechselnd hoch und runter, Spalte 6 ausgelassen.
  let i = 0;
  for (let rechts = groesse - 1; rechts >= 1; rechts -= 2) {
    if (rechts === 6) rechts = 5;
    const hoch = ((rechts + 1) & 2) === 0;
    for (let s = 0; s < groesse; s++) for (let j = 0; j < 2; j++) {
      const x = rechts - j, y = hoch ? groesse - 1 - s : s;
      if (fest[y]![x]) continue;
      m[y]![x] = i < folge.length * 8 && ((folge[i >>> 3]! >>> (7 - (i & 7))) & 1) === 1;
      i++;
    }
  }

  // Jede Maske probieren, die mit der kleinsten Strafe nehmen.
  let best: boolean[][] = m, bestMaske = 0, bestStrafe = Infinity;
  for (let k = 0; k < 8; k++) {
    const kopie = m.map((z, y) => z.map((d, x) => (fest[y]![x] ? d : d !== MASKEN[k]!(x, y))));
    const alt = m.map((z) => [...z]);
    for (let y = 0; y < groesse; y++) m[y] = kopie[y]!;
    format(formatBits(k));
    const s = strafe(m);
    if (s < bestStrafe) { bestStrafe = s; bestMaske = k; best = m.map((z) => [...z]); }
    for (let y = 0; y < groesse; y++) m[y] = alt[y]!;
  }
  return { version, maske: bestMaske, groesse, module: best };
}

/** Die vier Strafregeln der Norm: lange Laeufe, 2x2-Bloecke, finderaehnliche Muster, Dunkelanteil. */
function strafe(m: readonly (readonly boolean[])[]): number {
  const n = m.length;
  let s = 0, dunkel = 0;
  const linie = (get: (i: number) => boolean) => {
    let lauf = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && get(i) === get(i - 1)) lauf++;
      else { if (lauf >= 5) s += 3 + lauf - 5; lauf = 1; }
    }
    const muster = [true, false, true, true, true, false, true];
    for (let i = 0; i + 7 <= n; i++) {
      if (!muster.every((d, k) => get(i + k) === d)) continue;
      const hell = (von: number, bis: number) => { for (let k = von; k < bis; k++) if (k >= 0 && k < n && get(k)) return false; return true; };
      if (hell(i - 4, i) || hell(i + 7, i + 11)) s += 40;
    }
  };
  for (let y = 0; y < n; y++) linie((x) => m[y]![x]!);
  for (let x = 0; x < n; x++) linie((y) => m[y]![x]!);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (m[y]![x]) dunkel++;
    if (x + 1 < n && y + 1 < n) {
      const d = m[y]![x];
      if (m[y]![x + 1] === d && m[y + 1]![x] === d && m[y + 1]![x + 1] === d) s += 3;
    }
  }
  return s + 10 * (Math.ceil(Math.abs(dunkel * 20 - n * n * 10) / (n * n)) - 1);
}

/** Als SVG, mit Ruhezone von 4 Modulen - fuer die Druckansicht. */
export function qrSvg(qr: Qr, modulPx = 6): string {
  const rand = 4, n = qr.groesse + 2 * rand, wege: string[] = [];
  for (let y = 0; y < qr.groesse; y++) for (let x = 0; x < qr.groesse; x++)
    if (qr.module[y]![x]) wege.push(`M${x + rand} ${y + rand}h1v1h-1z`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * modulPx}" height="${n * modulPx}" shape-rendering="crispEdges">`
    + `<rect width="${n}" height="${n}" fill="#fff"/><path d="${wege.join("")}" fill="#000"/></svg>`;
}
