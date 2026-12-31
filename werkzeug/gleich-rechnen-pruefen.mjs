#!/usr/bin/env node
/**
 * GLEICH RECHNEN PRUEFEN - stimmt src/logik/gleich-rechnen.ts, und wo weicht es ab?
 *
 * Aufruf:
 *   node werkzeug/gleich-rechnen-pruefen.mjs [--n 200000] [--saat 1]
 *   SPIEL_URL=http://localhost:5214/ node werkzeug/gleich-rechnen-pruefen.mjs --chrome|--firefox [--port 9841]
 *   node werkzeug/gleich-rechnen-pruefen.mjs --regel
 *
 * 1. KONSTANTEN: Jede Konstante steht im Modul als Hexwort. Hier steht sie
 *    noch einmal als Dezimalzahl aus fdlibm - beide muessen dieselbe Zahl sein.
 *    Ein Tippfehler im Hexwort faellt so auf, bevor er rechnet.
 * 2. STICHPROBE gegen Math.* (in Node, mit --chrome im echten Chrome): wie viele
 *    Ergebnisse bitgleich sind und wie weit die anderen weg liegen, in ulp
 *    (Abstand in darstellbaren Zahlen). Der Ersatz ist "fertig", wenn er unter
 *    1 ulp bleibt; bitgleich mit Chrome muss er nur auf den Eingaben sein, die
 *    im Spiel wirklich vorkommen (das pruefen die Bestwege).
 * 3. REGEL (--regel): meldet Math.sin/cos/tan/atan/atan2/asin/acos/pow/exp/log/
 *    hypot/cbrt/... und `**` in src/logik und in den Ablaufteilen der Szene.
 *    Reine Anzeige steht in der Ausnahmeliste unten, mit Grund. Exit 1 bei Fund.
 *
 * Hintergrund: wissen/2026-12-24-gleiches-rechnen.md, ADR 0050.
 */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import * as G from "../src/logik/gleich-rechnen.ts";

const ARG = process.argv.slice(2);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const hat = (n) => ARG.includes(n);

// ------------------------------------------------------------- Regel --

/**
 * Wo der Spielablauf gerechnet wird. src/logik ganz; aus src/spiel die
 * Dateien, die im Takt rechnen. Was dort nur zeichnet, steht in AUSNAHMEN.
 */
const ABLAUF = ["src/logik", "src/spiel/szene-probe.ts", "src/spiel/gleich-physik.ts", "src/spiel/dorf.ts", "src/spiel/markt.ts",
  "src/spiel/hafen.ts", "src/spiel/meer.ts", "src/spiel/bosseln.ts", "src/spiel/moor.ts", "src/spiel/moorwasser.ts", "src/spiel/spielstand.ts", "src/spiel/bot-folge.ts", "src/spiel/koop-stellen.ts", "src/spiel/koop-bauten.ts"];
/** Datei + Zeilenmuster -> warum es bleiben darf. */
const AUSNAHMEN = [
  ["src/logik/gleich-rechnen.ts", /./, "der Ersatz selbst (nennt Math.* nur im Kommentar)"],
  ["src/logik/zufall.ts", /Math\.random/, "freier Startwert beim Spielen; gemessen wird mit festem"],
  ["src/logik/bot.ts", /Math\.random/, "Zufall des Bots, nicht des Spiels"],
  ["src/spiel/hafen.ts", /1 - Math\.cos\(t \* Math\.PI \/ 2\)/, "Flugbahn der Beute im Schnabel - nur Bild"],
  ["src/spiel/hafen.ts", /Math\.sin\(uhr \* 13\)/, "Fluegelschlag der Moewe - nur Bild"],
  ["src/spiel/koop-bauten.ts", /Math\.sin\(\(uhr \* SCHLAEGE/, "Fluegelschlag der Kiebitze - nur Bild, nicht im Spielstand"],
  ["src/spiel/markt.ts", /fillCircle|lineBetween\(cx \+ Math\.cos/, "Lichter am Riesenrad - nur Bild"],
  ["src/logik/levelmaker-teile.ts", /teil\(T, "gondel", k\(e\.x \+ Math\.cos\(w\)/, "Gondeln des Riesenrads im Bild des Levelmakers - nur Bild, nie im Spielablauf"],
];
const VERBOTEN = /Math\.(sin|cos|tan|asin|acos|atan|atan2|sinh|cosh|tanh|asinh|acosh|atanh|pow|exp|expm1|log|log2|log10|log1p|hypot|cbrt)\b|[\w)\]]\s*\*\*\s*[\w(]|Phaser\.Math\.(Angle|Rotate|SinCosTableGenerator|Interpolation)/;

function regelPruefen() {
  const dateien = [];
  for (const p of ABLAUF) {
    if (p.endsWith(".ts")) dateien.push(p);
    else for (const d of readdirSync(new URL(`../${p}`, import.meta.url))) if (d.endsWith(".ts")) dateien.push(`${p}/${d}`);
  }
  const funde = [];
  for (const d of dateien) {
    // Auch an \r trennen: Unter Windows checkt Git mit CRLF aus, und "." trifft kein \r -
    // dann blieben Kommentare am Zeilenende stehen und galten als Aufruf.
    const zeilen = readFileSync(new URL(`../${d}`, import.meta.url), "utf8").split(/\r?\n/);
    for (const [i, z] of zeilen.entries()) {
      const code = z.replace(/\/\/.*$/, "").replace(/^\s*\*.*$/, "").replace(/\/\*.*?\*\//g, "");
      if (!VERBOTEN.test(code)) continue;
      if (AUSNAHMEN.some(([f, m]) => f === d && m.test(z))) continue;
      funde.push(`${d}:${i + 1}: ${z.trim()}`);
    }
  }
  if (funde.length) {
    console.log(`REGEL: ${funde.length} Aufruf(e) ohne festgelegte Rundung im Spielablauf.`);
    for (const f of funde) console.log("  " + f);
    console.log("Ersatz: src/logik/gleich-rechnen.ts. Reine Anzeige? Dann in AUSNAHMEN "
      + "(werkzeug/gleich-rechnen-pruefen.mjs) mit Grund eintragen.");
    return false;
  }
  console.log(`REGEL: gruen - ${dateien.length} Dateien ohne Math.sin/cos/atan2/pow/... im Ablauf.`);
  return phaserPruefen();
}

/**
 * PHASER: Was die Arcade-Physik an Funktionen ohne festgelegte Rundung ruft,
 * stand am 24.12.2026 so da (Phaser 4.3.0) und ist in
 * wissen/2026-12-24-gleiches-rechnen.md einzeln eingeordnet. Nur
 * separateCircle wirkt im Spiel - sie ist in src/spiel/gleich-physik.ts
 * nachgebaut. Aendert Phaser eine dieser Stellen, muss jemand neu hinsehen.
 */
const PHASER_STAND = {
  "src/physics/arcade/ArcadePhysics.js": "Math.atan2 2, DegToRad 1, setToPolar 4",
  "src/physics/arcade/Body.js": "Math.atan2 1, RadToDeg 1",
  "src/physics/arcade/World.js": "AngleBetweenPoints 1, Math.cos 1, Math.pow 4, Math.sin 1",
  "src/structs/RTree.js": "Math.exp 1, Math.log 3, Math.pow 1",
};
const SEPARATE_CIRCLE = "131bd3d885bfe59a0a7c8f626a2d4a96";
function phaserPruefen() {
  const wurzel = new URL("../node_modules/phaser/", import.meta.url);
  const muster = /Math\.(sin|cos|tan|asin|acos|atan|atan2|pow|exp|log|log2|log10|hypot|cbrt)\(|AngleBetween[A-Za-z]*\(|RadToDeg\(|DegToRad\(|setToPolar\(/g;
  const fehler = [];
  const dateien = [...readdirSync(new URL("src/physics/arcade/", wurzel)).filter((d) => d.endsWith(".js"))
    .map((d) => `src/physics/arcade/${d}`), "src/structs/RTree.js"];
  for (const d of dateien) {
    const z = {};
    for (const m of readFileSync(new URL(d, wurzel), "utf8").matchAll(muster)) { const k = m[0].slice(0, -1); z[k] = (z[k] ?? 0) + 1; }
    const ist = Object.keys(z).sort().map((k) => `${k} ${z[k]}`).join(", ");
    const soll = PHASER_STAND[d] ? PHASER_STAND[d].split(", ").sort().join(", ") : "";
    if (ist !== soll) fehler.push(`${d}: ${ist || "nichts"} (bekannt: ${soll || "nichts"})`);
  }
  for (const d of ["src/physics/arcade/World.js", "dist/phaser.esm.js"]) {
    const t = readFileSync(new URL(d, wurzel), "utf8").replace(/\r\n/g, "\n");
    const a = t.indexOf("    separateCircle: function (body1, body2, overlapOnly)");
    const b = t.indexOf("\n    },\n", a);
    const h = a < 0 ? "fehlt" : createHash("md5").update(t.slice(a, b + 7)).digest("hex");
    if (h !== SEPARATE_CIRCLE) fehler.push(`${d}: separateCircle hat sich geaendert - src/spiel/gleich-physik.ts nachziehen`);
  }
  if (fehler.length) {
    console.log("PHASER: anders als beim Einordnen (wissen/2026-12-24-gleiches-rechnen.md):");
    for (const f of fehler) console.log("  " + f);
    return false;
  }
  console.log("PHASER: Arcade-Physik wie eingeordnet, separateCircle unveraendert nachgebaut.");
  return true;
}

if (hat("--regel")) process.exit(regelPruefen() ? 0 : 1);

// -------------------------------------------------------- Konstanten --

/** Die Teile von pi/2 aus fdlibm 5.3, als Dezimalzahl - das Modul nennt sie als Hexwort. */
const DEZIMAL = {
  PIO2_1: 1.57079632673412561417e+00, PIO2_2: 6.07710050630396597660e-11, PIO2_3: 2.02226624871116645580e-21,
  PIO2_3T: 8.47842766036889956997e-32, INVPIO2: 6.36619772367581382433e-01,
  PI_O_2: 1.57079632679489655800e+00, PI: 3.14159265358979311600e+00,
};

function konstantenPruefen() {
  const quelle = readFileSync(new URL("../src/logik/gleich-rechnen.ts", import.meta.url), "utf8");
  const f = new Float64Array(1), u = new Uint32Array(f.buffer);
  const gefunden = new Map();
  for (const m of quelle.matchAll(/(\w+) = ausWorten\((0x[0-9A-Fa-f]+), (0x[0-9A-Fa-f]+)\)/g))
    gefunden.set(m[1], [Number(m[2]), Number(m[3])]);
  const fehler = [];
  for (const [name, d] of Object.entries(DEZIMAL)) {
    const w = gefunden.get(name);
    f[0] = d;
    if (!w) fehler.push(`${name}: fehlt im Modul`);
    else if (u[1] !== w[0] || u[0] !== w[1]) fehler.push(`${name}: Hexwort passt nicht zur Dezimalzahl`);
  }
  // Und die drei, die als Zahl gebraucht werden, muessen Math.PI-genau sein.
  if (DEZIMAL.PI !== Math.PI || DEZIMAL.PI_O_2 !== Math.PI / 2) fehler.push("PI ist nicht Math.PI");
  console.log(fehler.length ? `KONSTANTEN: ${fehler.length} falsch\n  ${fehler.join("\n  ")}`
    : `KONSTANTEN: alle ${Object.keys(DEZIMAL).length} gleich (Hexwort = Dezimalzahl aus fdlibm).`);
  return !fehler.length;
}

// ---------------------------------------------------------- Referenz --

/**
 * Unabhaengige Referenz, absichtlich anders gebaut als das Modul: nur BigInt,
 * 400 Nachkommabits, pi aus Machin, sin/cos/atan als Reihe. Langsam, dafuer
 * ohne jede Fliesskommarechnung bis zum letzten Runden.
 */
const RP = 400n, EINS = 1n << RP;
const atanKehr = (q, bits) => { const q2 = q * q; let g = (1n << bits) / q, s = g, n = 1n, v = -1n;
  while (g) { g /= q2; n += 2n; s += v * (g / n); v = -v; } return s; };
const PI_GROSS_BITS = RP + 1200n;
const PI_GROSS = 16n * atanKehr(5n, PI_GROSS_BITS + 16n) - 4n * atanKehr(239n, PI_GROSS_BITS + 16n) >> 16n;
const PI_R = PI_GROSS >> 1200n;
const fz = new Float64Array(1), uz = new BigUint64Array(fz.buffer);
/** x * 2^(RP + mehr), exakt (fuer |x| >= 2^-RP). */
function exakt(x, mehr = 0n) {
  fz[0] = x; const b = uz[0], e = Number((b >> 52n) & 0x7ffn);
  let m = b & ((1n << 52n) - 1n); if (e) m |= 1n << 52n;
  const s = BigInt((e || 1) - 1075) + RP + mehr;
  const v = s >= 0n ? m << s : m >> -s; return b >> 63n ? -v : v;
}
const rund = (v) => Number(v) * 2 ** -Number(RP);
const mf = (a, b) => (a * b) >> RP;
function reihe(r, sinus) { const r2 = mf(r, r); let t = sinus ? r : EINS, s = t, n = sinus ? 1n : 0n;
  while (t) { t = -mf(t, r2) / ((n + 1n) * (n + 2n)); n += 2n; s += t; } return s; }
function sinCosRef(x, sinus) {
  const X = exakt(x, 1200n), h = PI_GROSS >> 1n;
  let n = X / h, r = X - n * h;
  if (2n * r > h) { r -= h; n++; } else if (2n * r < -h) { r += h; n--; }
  r >>= 1200n;
  const lage = Number(((n % 4n) + 4n) % 4n) + (sinus ? 0 : 1);
  const w = reihe(r, lage % 2 === 0); return rund(lage % 4 < 2 ? w : -w);
}
function wurzelR(v) { if (v <= 0n) return 0n; const n = v << RP; let x = 1n << (BigInt(n.toString(2).length) / 2n + 1n);
  for (;;) { const y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }
function atanR(X) {
  const neg = X < 0n; if (neg) X = -X; let inv = false;
  if (X > EINS) { X = (EINS << RP) / X; inv = true; }
  let k = 0n; while (X > EINS / 8n) { X = (X << RP) / (EINS + wurzelR(EINS + mf(X, X))); k++; }
  const x2 = mf(X, X); let p = X, s = X, n = 1n; while (p) { p = -mf(p, x2); n += 2n; s += p / n; }
  s <<= k; if (inv) s = PI_R / 2n - s; return neg ? -s : s;
}
const REF = {
  sin: (x) => sinCosRef(x, true), cos: (x) => sinCosRef(x, false),
  atan: (x) => rund(atanR(exakt(x))),
  atan2: (y, x) => { const Y = exakt(y, 1200n), X = exakt(x, 1200n);
    let a = atanR((Y << RP) / X); if (x < 0) a += y >= 0 ? PI_R : -PI_R; return rund(a); },
  asin: (x) => { const X = exakt(x); return rund(atanR((X << RP) / wurzelR(EINS - mf(X, X)))); },
  acos: (x) => { const X = exakt(x); const a = atanR((wurzelR(EINS - mf(X, X)) << RP) / (X < 0n ? -X : X));
    return rund(X < 0n ? PI_R - a : a); },
};

// --------------------------------------------------------- Stichprobe --

/**
 * Laeuft in Node UND im Browser (als Quelltext hineingereicht): darum ohne
 * Bezug nach aussen. `g` ist das Modul, `M` das Math des Laufzeitsystems.
 */
function stichprobe(g, M, n, saat, proben) {
  let a = saat >>> 0;
  const zufall = () => {   // mulberry32, wie src/logik/zufall.ts
    a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const f = new Float64Array(1), b = new BigInt64Array(f.buffer);
  const ordnung = (x) => { f[0] = x; const v = b[0]; return v < 0n ? -(v & 0x7fffffffffffffffn) : v; };
  const gleich = (x, y) => Object.is(x, y) || (x !== x && y !== y);
  const ulp = (x, y) => gleich(x, y) ? 0 : Math.abs(Number(ordnung(x) - ordnung(y)));
  const bereich = (von, bis) => () => von + (bis - von) * zufall();
  // Eingaben nur aus genau festgelegten Rechnungen - `2 ** x` waere es nicht, und dann
  // bekaeme jeder Browser andere Eingaben.
  const zweiHoch = (k) => { b[0] = BigInt(k + 1023) << 52n; return f[0]; };
  const logBereich = (e0, e1) => () => (zufall() < 0.5 ? -1 : 1) * (1 + zufall()) * zweiHoch(Math.floor(e0 + (e1 - e0) * zufall()));
  // Schwere Faelle: knapp neben Vielfachen von pi/2 (Ausloeschung bei der Reduktion)
  // und knapp unter 1 (asin/acos mit sehr kleiner Gegenkathete).
  const nahePiHalbe = () => Math.round(zufall() * 2000 - 1000) * (Math.PI / 2) + (zufall() - 0.5) * zweiHoch(-20 - Math.floor(30 * zufall()));
  const naheEins = () => (zufall() < 0.5 ? -1 : 1) * (1 - (1 + zufall()) * zweiHoch(-2 - Math.floor(50 * zufall())));
  const faelle = [
    ["sin", "[-pi/4, pi/4]", [bereich(-Math.PI / 4, Math.PI / 4)]],
    ["sin", "[-10, 10]", [bereich(-10, 10)]],
    ["sin", "[-2000, 2000]", [bereich(-2000, 2000)]],
    ["sin", "2^-30..2^19", [logBereich(-30, 19)]],
    ["sin", "2^19..2^1000", [logBereich(19, 1000)]],
    ["sin", "nahe k*pi/2", [nahePiHalbe]],
    ["cos", "[-pi/4, pi/4]", [bereich(-Math.PI / 4, Math.PI / 4)]],
    ["cos", "[-10, 10]", [bereich(-10, 10)]],
    ["cos", "[-2000, 2000]", [bereich(-2000, 2000)]],
    ["cos", "2^-30..2^19", [logBereich(-30, 19)]],
    ["cos", "2^19..2^1000", [logBereich(19, 1000)]],
    ["cos", "nahe k*pi/2", [nahePiHalbe]],
    ["atan", "2^-40..2^70", [logBereich(-40, 70)]],
    ["atan2", "[-1000, 1000]^2", [bereich(-1000, 1000), bereich(-1000, 1000)]],
    ["atan2", "2^-60..2^60", [logBereich(-60, 60), logBereich(-60, 60)]],
    ["atan2", "2^-150..2^150", [logBereich(-150, 150), logBereich(-150, 150)]],
    ["acos", "[-1, 1]", [bereich(-1, 1)]],
    ["acos", "nahe +-1", [naheEins]],
    ["asin", "[-1, 1]", [bereich(-1, 1)]],
    ["asin", "nahe +-1", [naheEins]],
    ["hypot", "[-1000, 1000]^2", [bereich(-1000, 1000), bereich(-1000, 1000)]],
    ["hypot", "2^-500..2^500", [logBereich(-500, 500), logBereich(-500, 500)]],
  ];
  const aus = [];
  const hw = new Int32Array(f.buffer);
  for (const [name, wo, erzeuger] of faelle) {
    let bitgleich = 0, maxUlp = 0, h = 0x811c9dc5;
    const anders = [], probe = [];
    const m = wo.startsWith("2^19..") ? n >> 4 : n;   // die riesigen gehen den langsamen Weg
    const t0 = performance.now();
    for (let i = 0; i < m; i++) {
      const args = erzeuger.map((e) => e());
      const x = g[name](...args), y = M[name](...args);
      f[0] = x; h = Math.imul(h ^ hw[0], 0x01000193); h = Math.imul(h ^ hw[1], 0x01000193);
      if (i < proben) probe.push([args, x, y]);
      if (gleich(x, y)) { bitgleich++; continue; }
      maxUlp = Math.max(maxUlp, ulp(x, y));
      if (anders.length < proben) anders.push([args, x, y]);
    }
    const ns = (performance.now() - t0) * 1e6 / m;
    aus.push({ name, wo, n: m, bitgleich, maxUlp, anders, probe, ns, summe: (h >>> 0).toString(16).padStart(8, "0") });
  }
  // Sonderwerte: muessen genau wie Math.* sein (die legt ECMAScript fest).
  const sonder = [0, -0, 1, -1, Infinity, -Infinity, NaN];
  const sonderFalsch = [];
  for (const name of ["sin", "cos", "atan", "acos", "asin"])
    for (const x of sonder) if (!gleich(g[name](x), M[name](x))) sonderFalsch.push([name, [x], g[name](x), M[name](x)]);
  for (const name of ["atan2", "hypot"])
    for (const x of sonder) for (const y of sonder)
      if (!gleich(g[name](x, y), M[name](x, y))) sonderFalsch.push([name, [x, y], g[name](x, y), M[name](x, y)]);
  return { faelle: aus, sonderFalsch };
}

/**
 * Wer hat recht? Fuer die Stichprobe (die ersten `proben` je Fall) und fuer
 * jedes abweichende Paar: Referenz rechnen. hypot hat keine (Chrome rundet es
 * nicht korrekt - verglichen wird dort nur Bit fuer Bit).
 */
function ausgeben(wo, r) {
  // hypot muss nur mit V8 (Chrome, Node) bitgleich sein - nachgebaut ist dessen Verfahren.
  const v8 = /Chrome|^Node/.test(wo);
  console.log(`\nSTICHPROBE in ${wo}:`);
  console.log("  Funktion  Bereich            Anzahl  bitgleich mit Math   max.   korrekt gerundet    ns je   Summe unserer");
  console.log("                                                                     unser    Math      Aufruf  Ergebnisse");
  let ok = true;
  for (const f of r.faelle) {
    let unser = "-", math = "-";
    const ref = REF[f.name];
    if (ref) {
      const alle = [...f.probe, ...f.anders];
      let u = 0, m = 0;
      for (const [args, x, y] of alle) { const t = ref(...args); if (Object.is(t, x)) u++; if (Object.is(t, y)) m++; }
      unser = `${u}/${alle.length}`; math = `${m}/${alle.length}`;
      if (u !== alle.length) ok = false;
    } else if (v8 && f.bitgleich !== f.n) ok = false;
    console.log(`  ${f.name.padEnd(8)}  ${f.wo.padEnd(17)} ${String(f.n).padStart(7)}  `
      + `${(100 * f.bitgleich / f.n).toFixed(3).padStart(8)} %  ${String(f.maxUlp).padStart(3)} ulp  `
      + `${unser.padStart(9)} ${math.padStart(9)}  ${f.ns.toFixed(0).padStart(6)}  ${f.summe}`);
  }
  for (const [name, args, x, y] of r.sonderFalsch) {
    console.log(`  SONDERWERT ${name}(${args.join(", ")}): unser ${x}, Math ${y}`);
    ok = false;
  }
  if (!r.sonderFalsch.length) console.log("  Sonderwerte (0, -0, +-1, +-Unendlich, NaN): alle wie Math.*");
  let h = 0x811c9dc5;
  for (const f of r.faelle) for (const c of f.summe) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  console.log(`  Summe ueber alle Faelle: ${(h >>> 0).toString(16).padStart(8, "0")} (gleich in jedem Browser = gleiche Bits; haengt an --n und --saat)`);
  console.log(ok ? `  GRUEN: alles korrekt gerundet${v8 ? " (hypot: bitgleich mit V8)" : ""}` : "  ROT: siehe oben");
  return ok;
}

const N = Number(schalter("--n", 200000)), SAAT = Number(schalter("--saat", 1)), PROBEN = Number(schalter("--proben", 300));
let ok = konstantenPruefen();
if (hat("--chrome") || hat("--firefox")) {
  const c = hat("--firefox")
    ? await (await import("./mess-firefox.mjs")).messFirefox({ port: Number(schalter("--port", 9844)) })
    : await (await import("./mess-chrome.mjs")).messChrome({ port: Number(schalter("--port", 9841)), level: "probe" });
  try {
    const r = JSON.parse(await c.werten(`(async () => { const g = await import("/logik/gleich-rechnen.ts");
      return JSON.stringify((${stichprobe.toString()})(g, Math, ${N}, ${SAAT}, ${PROBEN})); })()`, 900_000));
    const v = await c.werten("navigator.userAgent");
    ok = ausgeben(v, r) && ok;
  } finally { await c.schliessen(); }
} else {
  ok = ausgeben(`Node ${process.version}`, stichprobe(G, Math, N, SAAT, PROBEN)) && ok;
}
ok = regelPruefen() && ok;
process.exit(ok ? 0 : 1);
