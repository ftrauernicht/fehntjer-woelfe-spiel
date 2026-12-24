/**
 * GLEICH RECHNEN - Winkelfunktionen, die in jedem Browser dieselben Bits liefern.
 *
 * ECMAScript legt nur `+ - * /` und `Math.sqrt` genau fest (IEEE 754, zur
 * naechsten Zahl gerundet). `Math.sin`, `cos`, `atan2`, `acos`, `hypot`, `pow`,
 * `exp`, `log` usw. sind "implementation-approximated": Jeder Browser darf im
 * letzten Bit anders runden. Gemessen am 24.12.2026 (wissen/2026-12-24-gleiches-rechnen.md):
 * Chrome 159 rundet sin, cos, atan2, asin und acos KORREKT (das Ergebnis ist
 * die naechste Zahl zum wahren Wert; atan bis auf 2^-27 <= |x| < 2^-26), Node 25
 * und Firefox 162 rechnen nach fdlibm und liegen in 2 bis 18 von 100 Faellen
 * ein Bit daneben. Rechnen zwei
 * Browser im Gleichschritt aus denselben Tasten dasselbe Spiel, laeuft ein
 * einziges anderes Bit nach ein paar Sekunden auseinander.
 *
 * Darum rechnet dieses Modul KORREKT GERUNDET, und zwar nur mit `+ - * /`,
 * `Math.sqrt`, `Math.abs`, Vergleichen und BigInt - alles genau festgelegt.
 * Korrekt gerundet ist das einzige Ergebnis, auf das sich alle einigen
 * koennen: Es stimmt mit dem heutigen Chrome Bit fuer Bit ueberein (also
 * bleiben alle aufgenommenen Wege gueltig), und es haengt an keiner
 * Bibliothek, die sich mit dem naechsten Browser aendert.
 *
 * VERFAHREN (wie CORE-MATH, nur einfacher):
 *  1. Schnell: Bereichsreduktion und Reihe in doppelter Doppelgenauigkeit
 *     (ein Wert als Summe zweier Zahlen, rund 106 Bit). Der Fehler ist kleiner
 *     als 2^-90 vom Ergebnis.
 *  2. Rundungsprobe: Runden die untere und die obere Fehlergrenze auf dieselbe
 *     Zahl, ist sie das korrekt gerundete Ergebnis.
 *  3. Sonst (selten, in den Spiellaeufen nie, und fuer riesige Winkel) genau mit
 *     ganzen Zahlen (BigInt) und so vielen Bits, bis die Rundung feststeht.
 *
 * `hypot` ist die Ausnahme: Chrome rundet es NICHT korrekt, sondern rechnet es
 * nach eigenem Verfahren aus Grundrechenarten. Das wird hier nachgebaut.
 *
 * Genauigkeit und Gleichheit prueft werkzeug/gleich-rechnen-pruefen.mjs (gegen
 * eine BigInt-Referenz und gegen Math.* in Node, Chrome und Firefox).
 * Nur fuer den Spielablauf noetig; reine Anzeige darf weiter `Math.*` nehmen.
 * `--regel` dort meldet neue Aufrufe in src/logik und den Ablaufteilen der Szene.
 * Entscheidung: decisions/0050-gleich-rechnen-korrekt-gerundet.md.
 */

/**
 * Wie oft was gerufen wurde, und wie oft der langsame genaue Weg noetig war.
 * Fuer werkzeug/gleichlauf-browser.mjs: Es zeigt, dass ein Lauf die Funktionen
 * wirklich durchlaeuft. Gehoert nicht zum Spielstand.
 */
export const zaehler = { sin: 0, cos: 0, atan: 0, atan2: 0, asin: 0, acos: 0, hypot: 0, genau: 0, kreis: 0 };

// --- Bitworte einer Zahl --------------------------------------------------------

const F = new Float64Array(1);
const I = new Int32Array(F.buffer);
/** Welches der beiden 32-Bit-Worte das obere ist (fast ueberall little-endian). */
const HOCH = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1 ? 1 : 0, TIEF = 1 - HOCH;
const ausWorten = (h: number, l: number): number => { I[HOCH] = h | 0; I[TIEF] = l | 0; return F[0]!; };
/** Exponent von |x| (normale Zahlen), wie in IEEE 754 abgelegt, ohne Versatz. */
const exponent = (x: number): number => { F[0] = x; return ((I[HOCH]! >>> 20) & 0x7ff) - 1023; };
/** 2^e fuer -1022 <= e <= 1023, aus den Bitworten gebaut (`2 ** e` ist nicht genau festgelegt). */
const zwei = (e: number): number => ausWorten((e + 1023) << 20, 0);

/** pi/2 in vier Teilen (fdlibm e_rem_pio2.c): die ersten drei mit 33 Bit, damit n * Teil exakt bleibt. */
const PIO2_1 = ausWorten(0x3FF921FB, 0x54400000), PIO2_2 = ausWorten(0x3DD0B461, 0x1A600000),
  PIO2_3 = ausWorten(0x3BA3198A, 0x2E000000), PIO2_3T = ausWorten(0x397B839A, 0x252049C1),
  INVPIO2 = ausWorten(0x3FE45F30, 0x6DC9C883);
/** Die Zahl, die pi/2 am naechsten ist (= Math.PI / 2), und ebenso pi. */
const PI_O_2 = ausWorten(0x3FF921FB, 0x54442D18), PI = ausWorten(0x400921FB, 0x54442D18);
const PI_O_4 = PI / 4;

/** Bogenmass eines Grads, gerundet wie `Math.PI / 180` - eine Division, genau festgelegt. */
export const GRAD = PI / 180;

// --- Doppelte Doppelgenauigkeit -------------------------------------------------
// Ein Wert ist H + L mit |L| <= ulp(H)/2. Die Hilfen schreiben ihr Ergebnis nach
// H und L, statt Felder anzulegen: Sie laufen mehrmals je Takt.

let H = 0, L = 0;

/** a + b = H + L genau (Knuth). */
function summe2(a: number, b: number): void {
  const s = a + b, bb = s - a;
  L = (a - (s - bb)) + (b - bb); H = s;
}
/** Wie summe2, wenn |a| >= |b|. */
function summe2schnell(a: number, b: number): void {
  const s = a + b;
  L = b - (s - a); H = s;
}
const TEILER = 134217729;   // 2^27 + 1
/** a * b = H + L genau (Dekker, ohne FMA - die gibt es in JavaScript nicht). */
function produkt2(a: number, b: number): void {
  const p = a * b;
  let t = TEILER * a;
  const ah = t - (t - a), al = a - ah;
  t = TEILER * b;
  const bh = t - (t - b), bl = b - bh;
  L = ((ah * bh - p) + ah * bl + al * bh) + al * bl; H = p;
}
function mal(ah: number, al: number, bh: number, bl: number): void {
  produkt2(ah, bh);
  summe2schnell(H, L + (ah * bl + al * bh));
}
function plus(ah: number, al: number, bh: number, bl: number): void {
  summe2(ah, bh);
  const s = H, e = L;
  summe2(al, bl);
  const t = H, u = L;
  summe2schnell(s, e + t);
  summe2schnell(H, L + u);
}
function durch(ah: number, al: number, bh: number, bl: number): void {
  const q = ah / bh;
  produkt2(q, bh);
  const r = (((ah - H) - L) + al) - q * bl;
  summe2schnell(q, r / bh);
}
function wurzel(ah: number, al: number): void {
  const s = Math.sqrt(ah);
  produkt2(s, s);
  summe2schnell(s, (((ah - H) - L) + al) / (2 * s));
}

/**
 * Die Rundungsprobe. Der wahre Wert liegt in [h + l - fehler, h + l + fehler].
 * Runden beide Enden gleich, ist das die korrekt gerundete Zahl (Runden ist
 * monoton). Sonst NaN: dann muss genauer gerechnet werden.
 */
function gerundet(h: number, l: number, fehler: number): number {
  const a = h + (l + fehler), b = h + (l - fehler);
  return a === b ? a : NaN;
}
/** Zugesicherter Fehler der schnellen Wege: 2^-90 vom Ergebnis, mit 2^10 Spielraum. */
const SCHRANKE = zwei(-80);

// --- Genau mit ganzen Zahlen (BigInt) -------------------------------------------
// Festkomma: Ein BigInt V steht fuer V * 2^-P. Langsam, aber jede Operation ist
// ganzzahlig und damit ueberall gleich. Dient fuer die Tabellen (einmal) und fuer
// die seltenen Faelle, in denen die Rundungsprobe nicht entscheidet.

/** atan(1/q) * 2^p, abgerundet. */
function atanKehrwertFest(q: bigint, p: bigint): bigint {
  const q2 = q * q;
  let glied = (1n << p) / q, s = glied, n = 1n, plusMinus = -1n;
  while (glied !== 0n) { glied /= q2; n += 2n; s += plusMinus * (glied / n); plusMinus = -plusMinus; }
  return s;
}
let piBits = 0n, piFest = 0n;
/** pi * 2^p (Machin: pi = 16 atan(1/5) - 4 atan(1/239)), auf 2^-p genau. */
function piBei(p: bigint): bigint {
  if (p > piBits) {
    const mit = p + 64n;
    piFest = 16n * atanKehrwertFest(5n, mit) - 4n * atanKehrwertFest(239n, mit);
    piBits = mit;
  }
  return piFest >> (piBits - p);
}
/** x * 2^p, auf ganze Zahl abgeschnitten (exakt, solange x * 2^p ganz ist). */
function festAus(x: number, p: bigint): bigint {
  F[0] = x;
  const h = I[HOCH]!, e = (h >>> 20) & 0x7ff;
  let m = (BigInt(h & 0xfffff) << 32n) | BigInt(I[TIEF]! >>> 0);
  if (e) m |= 1n << 52n;
  const s = BigInt((e || 1) - 1075) + p;
  const v = s >= 0n ? m << s : m >> -s;
  return h < 0 ? -v : v;
}
/** Festkomma -> Zahl, korrekt gerundet (Number(BigInt) rundet genau, mal 2^-p ist exakt). */
const zahlAus = (v: bigint, p: number): number => Number(v) * zwei(-p);
const festMal = (a: bigint, b: bigint, p: bigint) => (a * b) >> p;
function wurzelFest(v: bigint, p: bigint): bigint {
  if (v <= 0n) return 0n;
  const n = v << p;
  let x = 1n << ((BigInt(n.toString(2).length) >> 1n) + 1n);
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
}
/** sin oder cos von r (|r| <= pi/4 + etwas) als Reihe. */
function reiheFest(r: bigint, p: bigint, sinus: boolean): bigint {
  const r2 = festMal(r, r, p);
  let glied = sinus ? r : 1n << p, s = glied, n = sinus ? 1n : 0n;
  while (glied !== 0n) { glied = -festMal(glied, r2, p) / ((n + 1n) * (n + 2n)); n += 2n; s += glied; }
  return s;
}
/** atan(v) fuer beliebiges v >= 0 (Festkomma). */
function atanFest(v: bigint, p: bigint): bigint {
  const eins = 1n << p;
  let kehr = false;
  if (v > eins) { v = (eins << p) / v; kehr = true; }
  let halb = 0n;   // atan(v) = 2 atan(v / (1 + sqrt(1 + v^2)))
  while (v > eins >> 3n) { v = (v << p) / (eins + wurzelFest(eins + festMal(v, v, p), p)); halb++; }
  const v2 = festMal(v, v, p);
  let glied = v, s = v, n = 1n;
  while (glied !== 0n) { glied = -festMal(glied, v2, p); n += 2n; s += glied / n; }
  s <<= halb;
  return kehr ? (piBei(p) >> 1n) - s : s;
}

type Genau = (p: bigint) => bigint;
/**
 * Ziv: mit p Bits rechnen, +-2^24 Einheiten Fehler annehmen (weit mehr, als
 * die Reihen verlieren), runden. Entscheidet es nicht, mit doppelt so vielen.
 */
function zivRunden(f: Genau): number {
  zaehler.genau++;
  let v = 0n, p = 200;
  for (; p <= 800; p *= 2) {
    v = f(BigInt(p));
    const a = zahlAus(v - (1n << 24n), p), b = zahlAus(v + (1n << 24n), p);
    if (a === b) return a;
  }
  return zahlAus(v, p / 2);
}

function sinCosGenau(x: number, sinus: boolean): number {
  return zivRunden((p) => {
    // Genug Bits fuer pi, dass auch x = 2^1023 noch auf 2^-p genau reduziert wird.
    const gross = BigInt(Math.max(0, exponent(x))) + 8n;
    const q = p + gross, X = festAus(x, q), h = piBei(q + gross) >> (gross + 1n);
    let n = X / h;
    let r = X - n * h;
    if (2n * r > h) { r -= h; n += 1n; } else if (2n * r < -h) { r += h; n -= 1n; }
    r >>= gross;
    const lage = Number(((n % 4n) + 4n) % 4n) + (sinus ? 0 : 1);
    const w = reiheFest(r, p, lage % 2 === 0);
    return lage % 4 < 2 ? w : -w;
  });
}

/** atan(y / x) in ihrem Viertel, fuer endliche x, y (x = 0 nicht). */
function atan2Genau(y: number, x: number): number {
  return zivRunden((p) => {
    const ey = exponent(y), ex = exponent(x);
    // Quotient y/x als Festkomma: beide auf ganze Zahlen bringen.
    const s = BigInt(Math.max(0, 1074 - Math.min(ey, ex)) + 60);
    const Y = festAus(Math.abs(y), s), X = festAus(Math.abs(x), s);
    let a = atanFest((Y << p) / X, p);
    if (x < 0) a = piBei(p) - a;
    return y < 0 ? -a : a;
  });
}

// --- Tabellen (einmal, beim ersten Gebrauch, aus BigInt) ------------------------

/** Je Eintrag zwei Zahlen: hoch, tief. */
let SIN_K: Float64Array, COS_K: Float64Array, ATAN_K: Float64Array, ATAN_TAB: Float64Array;
let PI_T = 0, PI_O_2_T = 0;
let bereit = false;
function vorbereiten(): void {
  const p = 300n;
  const paar = (v: bigint, ziel: Float64Array, i: number) => {
    const hoch = Number(v);
    ziel[2 * i] = hoch * zwei(-300); ziel[2 * i + 1] = Number(v - BigInt(hoch)) * zwei(-300);
  };
  // sin: (-1)^k / (2k+1)!, cos: (-1)^k / (2k)!, atan: (-1)^k / (2k+1); k = 0..15
  SIN_K = new Float64Array(32); COS_K = new Float64Array(32); ATAN_K = new Float64Array(32);
  let fak = 1n;
  for (let k = 0; k < 16; k++) {
    const vz = k % 2 ? -1n : 1n;
    if (k > 0) fak *= BigInt(2 * k - 1) * BigInt(2 * k);
    paar(vz * (1n << p) / fak, COS_K, k);
    paar(vz * (1n << p) / (fak * BigInt(2 * k + 1)), SIN_K, k);
    paar(vz * (1n << p) / BigInt(2 * k + 1), ATAN_K, k);
  }
  // atan(i/16), i = 0..16
  ATAN_TAB = new Float64Array(34);
  for (let i = 0; i <= 16; i++) paar(atanFest((BigInt(i) << p) / 16n, p), ATAN_TAB, i);
  const pi = piBei(p), piHoch = Number(pi);
  PI_T = Number(pi - BigInt(piHoch)) * zwei(-300);
  PI_O_2_T = PI_T / 2;
  bereit = true;
}

// --- sin und cos ----------------------------------------------------------------

/** Unterhalb davon ist sin(x) = x und cos(x) = 1, korrekt gerundet. */
const WINZIG_SIN = zwei(-26), WINZIG_COS = zwei(-27);
/** Bis hierher schnelle Reduktion (fdlibm "medium": n < 2^20, n * Teil bleibt exakt). */
const REDUKTION_BIS = zwei(19) * PI_O_2;

/**
 * x = n * pi/2 + (H + L). Gibt n zurueck. Fehler: hoechstens 2^-100 |r| + 2^-125.
 * x - n*PIO2_1 ist exakt (Sterbenz), n mal jeder der ersten drei Teile auch.
 */
function reduzieren(x: number): number {
  const ax = Math.abs(x), nb = (ax * INVPIO2 + 0.5) | 0, n = x < 0 ? -nb : nb;
  const a = x - n * PIO2_1;
  summe2(a, -n * PIO2_2);
  const s1 = H, e1 = L;
  summe2(s1, -n * PIO2_3);
  const s2 = H, e2 = L;
  produkt2(n, PIO2_3T);
  const t = ((e1 + e2) - H) - L;
  summe2(s2, t);
  return n;
}

/** sin(rh + rl) fuer |r| <= pi/4 + etwas, nach H, L. */
function sinKern(rh: number, rl: number): void {
  mal(rh, rl, rh, rl);
  const zh = H, zl = L;
  let t = SIN_K[30]!;
  for (let k = 14; k >= 6; k--) t = SIN_K[2 * k]! + zh * t;
  let ah = t, al = 0;
  for (let k = 5; k >= 1; k--) { mal(zh, zl, ah, al); plus(SIN_K[2 * k]!, SIN_K[2 * k + 1]!, H, L); ah = H; al = L; }
  mal(zh, zl, ah, al);
  mal(rh, rl, H, L);
  plus(rh, rl, H, L);
}
/** cos(rh + rl), nach H, L. */
function cosKern(rh: number, rl: number): void {
  mal(rh, rl, rh, rl);
  const zh = H, zl = L;
  let t = COS_K[30]!;
  for (let k = 14; k >= 6; k--) t = COS_K[2 * k]! + zh * t;
  let ah = t, al = 0;
  for (let k = 5; k >= 1; k--) { mal(zh, zl, ah, al); plus(COS_K[2 * k]!, COS_K[2 * k + 1]!, H, L); ah = H; al = L; }
  mal(zh, zl, ah, al);
  plus(1, 0, H, L);
}

function sinCos(x: number, sinus: boolean): number {
  const ax = Math.abs(x);
  if (ax !== ax || ax === Infinity) return NaN;
  if (sinus ? ax < WINZIG_SIN : ax < WINZIG_COS) return sinus ? x : 1;
  if (ax >= REDUKTION_BIS) return sinCosGenau(x, sinus);
  if (!bereit) vorbereiten();
  let n = 0, rh = x, rl = 0;
  if (ax > PI_O_4) { n = reduzieren(x); rh = H; rl = L; }
  const lage = (n + (sinus ? 0 : 1)) & 3;
  if (lage & 1) cosKern(rh, rl); else sinKern(rh, rl);
  let h = H, l = L;
  if (lage & 2) { h = -h; l = -l; }
  const fehler = Math.abs(h) * SCHRANKE + (n === 0 ? 0 : Math.abs(rh) * zwei(-96) + zwei(-120));
  const w = gerundet(h, l, fehler);
  return w === w ? w : sinCosGenau(x, sinus);
}

/** Sinus, Bogenmass, korrekt gerundet. */
export const sin = (x: number): number => { zaehler.sin++; return sinCos(x, true); };
/** Kosinus, Bogenmass, korrekt gerundet. */
export const cos = (x: number): number => { zaehler.cos++; return sinCos(x, false); };

// --- atan, atan2, asin, acos ----------------------------------------------------

/**
 * atan((nh + nl) / (dh + dl)) fuer Zaehler >= 0, Nenner > 0, nach H, L.
 * Liegt der Bruch ueber 1, wird mit dem Kehrwert gerechnet: atan(u) = pi/2 - atan(1/u).
 * Dann u = c + Rest mit c = i/16 aus der Tabelle: atan(u) = atan(c) + atan(v),
 * v = (u - c) / (1 + u c), |v| <= 1/32 - dafuer reichen elf Glieder der Reihe.
 */
function atanBruch(nh: number, nl: number, dh: number, dl: number): void {
  const kehr = nh > dh || (nh === dh && nl > dl);
  if (kehr) durch(dh, dl, nh, nl); else durch(nh, nl, dh, dl);
  const uh = H, ul = L;
  const i = (uh * 16 + 0.5) | 0, c = i / 16;
  summe2(uh, -c);
  summe2(H, L + ul);
  const zh0 = H, zl0 = L;
  produkt2(uh, c);
  const ph = H, pl = L + ul * c;
  summe2(1, ph);
  summe2schnell(H, L + pl);
  durch(zh0, zl0, H, L);
  const vh = H, vl = L;
  mal(vh, vl, vh, vl);
  const zh = H, zl = L;
  let t = ATAN_K[2 * 11]!;
  for (let k = 10; k >= 4; k--) t = ATAN_K[2 * k]! + zh * t;
  let ah = t, al = 0;
  for (let k = 3; k >= 1; k--) { mal(zh, zl, ah, al); plus(ATAN_K[2 * k]!, ATAN_K[2 * k + 1]!, H, L); ah = H; al = L; }
  mal(zh, zl, ah, al);
  mal(vh, vl, H, L);
  plus(vh, vl, H, L);
  if (i > 0) plus(ATAN_TAB[2 * i]!, ATAN_TAB[2 * i + 1]!, H, L);
  if (kehr) plus(PI_O_2, PI_O_2_T, -H, -L);
}

/** Ergebnis von atanBruch fuer das richtige Viertel: x < 0 -> pi - Winkel; dann Vorzeichen. */
function viertel(links: boolean, negativ: boolean): void {
  if (links) plus(PI, PI_T, -H, -L);
  if (negativ) { H = -H; L = -L; }
}

/** Arkustangens, korrekt gerundet. */
export function atan(x: number): number {
  zaehler.atan++;
  const ax = Math.abs(x);
  if (ax !== ax) return NaN;
  if (ax < WINZIG_COS) return x;
  if (ax >= zwei(66)) return x < 0 ? -PI_O_2 : PI_O_2;
  if (!bereit) vorbereiten();
  atanBruch(ax, 0, 1, 0);
  viertel(false, x < 0);
  const w = gerundet(H, L, Math.abs(H) * SCHRANKE);
  return w === w ? w : atan2Genau(x, 1);
}

/** 2^e als Faktor in zwei Schritten - 2^e allein kann ausserhalb der Zahlen liegen. */
const skalieren = (v: number, e: number): number => v * zwei(e >> 1) * zwei(e - (e >> 1));

/** Winkel des Punkts (x, y), wie `Math.atan2(y, x)`, korrekt gerundet. */
export function atan2(y: number, x: number): number {
  zaehler.atan2++;
  if (x !== x || y !== y) return NaN;
  const ax = Math.abs(x), ay = Math.abs(y), links = x < 0 || Object.is(x, -0);
  // Sonderwerte wie ECMAScript (und fdlibm e_atan2.c) sie festlegen.
  if (ay === 0) return links ? (Object.is(y, -0) ? -PI : PI) : y;
  if (ax === 0) return y < 0 ? -PI_O_2 : PI_O_2;
  if (ax === Infinity) {
    const w = ay === Infinity ? (links ? 3 * PI_O_4 : PI_O_4) : (links ? PI : 0);
    return y < 0 ? -w : w;
  }
  if (ay === Infinity) return y < 0 ? -PI_O_2 : PI_O_2;
  const k = exponent(ay) - exponent(ax);
  // |y/x| > 2^60: korrekt gerundet ist es +-pi/2, auch links. |y/x| < 2^-60:
  // rechts y/x selbst (atan(t) = t - t^3/3 rueckt nie ueber eine Rundungsgrenze),
  // links +-pi. Siehe wissen/2026-12-24-gleiches-rechnen.md.
  if (k > 60) return y < 0 ? -PI_O_2 : PI_O_2;
  if (k < -61) return links ? (y < 0 ? -PI : PI) : y / x;
  if (!bereit) vorbereiten();
  // Beide mit derselben Zweierpotenz nach [1, 2) bzw. in die Naehe: exakt.
  const e = -exponent(ax);
  atanBruch(skalieren(ay, e), 0, skalieren(ax, e), 0);
  viertel(links, y < 0);
  const w = gerundet(H, L, Math.abs(H) * SCHRANKE);
  return w === w ? w : atan2Genau(y, x);
}

/** sqrt(1 - x^2) nach H, L, fuer |x| < 1. */
function gegenkathete(ax: number): void {
  if (ax >= 0.5) {
    const d = 1 - ax;                 // exakt (Sterbenz)
    summe2(1, ax);
    mal(d, 0, H, L);
  } else {
    produkt2(ax, ax);
    const pl = L;
    summe2(1, -H);
    summe2schnell(H, L - pl);
  }
  wurzel(H, L);
}

/** Arkussinus, korrekt gerundet. */
export function asin(x: number): number {
  zaehler.asin++;
  const ax = Math.abs(x);
  if (!(ax <= 1)) return NaN;
  if (ax === 1) return x < 0 ? -PI_O_2 : PI_O_2;
  if (ax < WINZIG_SIN) return x;
  if (!bereit) vorbereiten();
  gegenkathete(ax);
  atanBruch(ax, 0, H, L);
  viertel(false, x < 0);
  const w = gerundet(H, L, Math.abs(H) * SCHRANKE);
  if (w === w) return w;
  return zivRunden((p) => {
    const X = festAus(ax, p), eins = 1n << p;
    const a = atanFest((X << p) / wurzelFest(eins - festMal(X, X, p), p), p);
    return x < 0 ? -a : a;
  });
}

/** Arkuskosinus, korrekt gerundet. */
export function acos(x: number): number {
  zaehler.acos++;
  const ax = Math.abs(x);
  if (!(ax <= 1)) return NaN;
  if (x === 1) return 0;
  if (x === -1) return PI;
  if (x === 0) return PI_O_2;
  if (!bereit) vorbereiten();
  gegenkathete(ax);
  atanBruch(H, L, ax, 0);
  viertel(x < 0, false);
  const w = gerundet(H, L, Math.abs(H) * SCHRANKE);
  if (w === w) return w;
  return zivRunden((p) => {
    const X = festAus(ax, p), eins = 1n << p;
    const a = atanFest((wurzelFest(eins - festMal(X, X, p), p) << p) / X, p);
    return x < 0 ? piBei(p) - a : a;
  });
}

// --- hypot ----------------------------------------------------------------------

/**
 * Laenge von (x, y), wie `Math.hypot(x, y)` in Chrome: auf die groessere Zahl
 * normiert, Kahan-Summe, Wurzel (V8, builtins/math.tq). Nur Grundrechenarten -
 * also ueberall gleich. `Math.sqrt(x * x + y * y)` waere es auch, rundet aber
 * anders als Chrome und haette jeden aufgenommenen Weg verschoben.
 */
export function hypot(x: number, y: number): number {
  zaehler.hypot++;
  const ax = Math.abs(x), ay = Math.abs(y);
  if (ax === Infinity || ay === Infinity) return Infinity;
  if (ax !== ax || ay !== ay) return NaN;
  const max = ax > ay ? ax : ay;
  if (max === 0) return 0;
  // Zwei Schritte der Schleife aus V8, ausgeschrieben. Nach dem ersten ist
  // der Ausgleich (s - 0) - s = 0, darum bleibt vom zweiten nur die Summe.
  const nx = ax / max, ny = ay / max;
  return Math.sqrt(nx * nx + ny * ny) * max;
}

/** Nur fuer die Pruefung: die langsamen genauen Wege direkt. */
export const genau = {
  sin: (x: number) => sinCosGenau(x, true),
  cos: (x: number) => sinCosGenau(x, false),
  atan2: atan2Genau,
};
