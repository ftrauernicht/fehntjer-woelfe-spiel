/**
 * QUELLKARTEN LESEN (ADR 0088, im Leitstand ab Stufe 2 von ADR 0096): aus
 * "index-Ab12.js:1:84213" wird "src/spiel/wolf-look.ts:79 in karteLaden".
 *
 * Geteilt von werkzeug/fehler-aufloesen.mjs (Kommandozeile) und dem Leitstand, der die
 * Stellen eines Fehlerberichts gleich aufgeloest zeigt. Die Karten liegen in einem Ordner,
 * gern mit einem Unterordner je Bau (Inhalt des Images "fehntjer-woelfe-quellkarten:<tag>"
 * oder des Artefakts "quellkarten-<tag>" aus images.yml, ADR 0108): Der Dateiname im Code
 * traegt einen Fingerabdruck, also findet jede Stelle die Karte genau ihres Baus, auch wenn
 * Karten mehrerer Baue nebeneinander liegen. Im Betrieb: <ordner>/<tag>/assets/*.js.map.
 *
 * Ohne Abhaengigkeiten: Node bringt die Quellkarten-Lesung mit (node:module, SourceMap).
 */
import { closeSync, existsSync, fstatSync, openSync, readdirSync, readFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { join } from "node:path";

const STELLE = /([\w.-]+\.m?js):(\d+):(\d+)/g;
/** Grenzen, damit ein grosser Ordner den Dienst nicht aufhaelt. */
const HOECHSTENS = { dateien: 20_000, tiefe: 4, karteBytes: 64 * 1024 * 1024, kartenImSpeicher: 24 };

/** Alle Stellen in einem Text, in der Reihenfolge, ohne Doppelte. */
export function stellenIn(text) {
  const raus = [];
  for (const m of String(text).matchAll(STELLE)) {
    const s = { datei: m[1], zeile: Number(m[2]), spalte: Number(m[3]) };
    if (!raus.some((r) => r.datei === s.datei && r.zeile === s.zeile && r.spalte === s.spalte)) raus.push(s);
  }
  return raus;
}

/** Verzeichnis: Dateiname der Karte -> Pfad. Je Ordner einmal gebaut, nach `frischMs` neu. */
const verzeichnisse = new Map();
function verzeichnis(ordner, frischMs) {
  const v = verzeichnisse.get(ordner);
  if (v && Date.now() - v.zeit < frischMs) return v.karten;
  const karten = new Map();
  let n = 0;
  const lesen = (o, tiefe) => {
    if (tiefe > HOECHSTENS.tiefe) return;
    let eintraege;
    try { eintraege = readdirSync(o, { withFileTypes: true }); } catch { return; }
    for (const e of eintraege) {
      if (++n > HOECHSTENS.dateien) return;
      if (e.isDirectory()) lesen(join(o, e.name), tiefe + 1);
      else if (e.isFile() && e.name.endsWith(".js.map") && !karten.has(e.name)) karten.set(e.name, join(o, e.name));
    }
  };
  if (existsSync(ordner)) lesen(ordner, 0);
  verzeichnisse.set(ordner, { zeit: Date.now(), karten });
  return karten;
}

/**
 * Was im Ordner liegt, fuer die Startzeile des Leitstands: Zahl der verschiedenen Karten
 * und der Baue (Unterordner der obersten Ebene; Karten direkt im Ordner zaehlen als ein
 * Bau). Ohne Pfade - die Zeile steht im Log.
 */
export function kartenStand(ordner) {
  const karten = verzeichnis(ordner, 0);
  let baue = 0;
  try {
    const oben = readdirSync(ordner, { withFileTypes: true });
    baue = oben.filter((e) => e.isDirectory()).length + (oben.some((e) => e.isFile() && e.name.endsWith(".js.map")) ? 1 : 0);
  } catch { /* fehlt oder nicht lesbar: 0 */ }
  return { karten: karten.size, baue: karten.size ? baue : 0 };
}

/** "../../src/spiel/wolf-look.ts" -> "src/spiel/wolf-look.ts"; Pakete als "node_modules/phaser/...". */
const quelleKurz = (q) => {
  const t = String(q).replaceAll("\\", "/").replace(/^(?:\.\.\/)+/, "").replace(/^\/@fs\//, "");
  const nm = t.lastIndexOf("node_modules/");
  return nm >= 0 ? t.slice(nm) : t;
};

/**
 * Die Funktion um eine Zeile, aus dem Quelltext in der Karte: die naechste Zeile
 * darueber, die eine Funktion oder Methode beginnt. Eine Naeherung - sie liest
 * kein TypeScript, aber im Stil dieses Repos trifft sie.
 */
function funktionUm(zeilen, zeile) {
  const KOPF = [
    /\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*[(<]/,
    /^\s*(?:export\s+)?(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*(?::[^=]+)?=>/,
    /^\s*(?:public |private |protected |static |async |override )*([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*(?::\s*[^{]+)?\{\s*$/,
  ];
  for (let i = Math.min(zeile - 1, zeilen.length - 1); i >= 0; i--) {
    for (const re of KOPF) {
      const m = re.exec(zeilen[i]);
      if (m && !["if", "for", "while", "switch", "catch", "return"].includes(m[1])) return m[1];
    }
  }
  return null;
}

const karten = new Map();
function karteLaden(pfad) {
  if (karten.has(pfad)) { const k = karten.get(pfad); karten.delete(pfad); karten.set(pfad, k); return k; }
  // Groesse und Inhalt aus derselben geoeffneten Datei (kein Wechsel zwischen Pruefen und Lesen).
  const fd = openSync(pfad, "r");
  let text;
  try {
    if (fstatSync(fd).size > HOECHSTENS.karteBytes) throw new Error("Quellkarte zu gross");
    text = readFileSync(fd, "utf8");
  } finally { closeSync(fd); }
  const roh = JSON.parse(text);
  const k = { roh, karte: new SourceMap(roh) };
  karten.set(pfad, k);
  // Die zuletzt gebrauchten behalten, die anderen gehen.
  while (karten.size > HOECHSTENS.kartenImSpeicher) karten.delete(karten.keys().next().value);
  return k;
}

/**
 * Loest eine Stelle auf. Ohne Karte oder ausserhalb von ihr: dieselbe Stelle mit `fehler`
 * (ein fester Text ohne Pfad - er erscheint auch im Leitstand). `frischMs`: wie lange das
 * Verzeichnis des Ordners gilt (die Kommandozeile liest jedes Mal neu).
 */
export function aufloesen(stelle, kartenOrdner, { frischMs = 0 } = {}) {
  const pfad = verzeichnis(kartenOrdner, frischMs).get(`${stelle.datei}.map`);
  if (!pfad) return { ...stelle, fehler: "keine Quellkarte für diesen Bau" };
  let roh, karte;
  try { ({ roh, karte } = karteLaden(pfad)); } catch { return { ...stelle, fehler: "Quellkarte nicht lesbar" }; }
  const o = karte.findOrigin(stelle.zeile, stelle.spalte);
  if (!o || !o.fileName) return { ...stelle, fehler: "Stelle nicht in der Karte (anderer Bau?)" };
  const i = roh.sources.findIndex((q) => q === o.fileName || o.fileName.endsWith(String(q).replace(/^(?:\.\.\/)+/, "")));
  const text = i >= 0 ? roh.sourcesContent?.[i] : null;
  const zeilen = text ? text.split(/\r?\n/) : [];
  return {
    ...stelle, quelle: quelleKurz(i >= 0 ? roh.sources[i] : o.fileName), quellZeile: o.lineNumber, quellSpalte: o.columnNumber,
    name: o.name || null, funktion: zeilen.length ? funktionUm(zeilen, o.lineNumber) : null,
    auszug: zeilen[o.lineNumber - 1]?.trim().slice(0, 140) ?? null,
  };
}
