#!/usr/bin/env node
/**
 * FEHLERSTELLE AUFLOESEN (ADR 0088): aus "index-Ab12.js:1:84213" wird
 * "src/spiel/wolf-look.ts:79 in karteLaden".
 *
 *   node werkzeug/fehler-aufloesen.mjs "<Fehlercode oder Stellen>" [--karten <ordner>] [--json]
 *
 * Nimmt alles, was "<datei>.js:<zeile>:<spalte>" enthaelt: den Fehlercode unter
 * "Noch mal versuchen" (abfotografiert oder abgeschrieben), die Felder `stelle`
 * und `stapel` aus GET /fehler/uebersicht, oder einzelne Stellen. Jede Stelle
 * wird mit der Quellkarte desselben Baus aufgeloest.
 *
 * Die Karten: Vorgabe ausgabe/quellkarten (lokaler Bau, werkzeug/quellkarten-vite.mjs).
 * Fuer den Betrieb das Artefakt "quellkarten-<commit>" des Image-Laufs
 * (images.yml) herunterladen und mit --karten darauf zeigen. Der Dateiname im
 * Code traegt einen Fingerabdruck: Passt keine Karte, ist es ein anderer Bau.
 *
 * Ohne Abhaengigkeiten: Node bringt die Quellkarten-Lesung mit (node:module, SourceMap).
 * Exit 0: alles aufgeloest; 1: mindestens eine Stelle nicht; 2: falsch aufgerufen.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const STELLE = /([\w.-]+\.m?js):(\d+):(\d+)/g;

/** Alle Stellen in einem Text, in der Reihenfolge, ohne Doppelte. */
export function stellenIn(text) {
  const raus = [];
  for (const m of String(text).matchAll(STELLE)) {
    const s = { datei: m[1], zeile: Number(m[2]), spalte: Number(m[3]) };
    if (!raus.some((r) => r.datei === s.datei && r.zeile === s.zeile && r.spalte === s.spalte)) raus.push(s);
  }
  return raus;
}

/** Die Karte zu einer Datei: <karten>/assets/<datei>.map oder <karten>/<datei>.map, sonst irgendwo darunter. */
function karteFinden(karten, datei) {
  for (const p of [join(karten, "assets", `${datei}.map`), join(karten, `${datei}.map`)]) if (existsSync(p)) return p;
  const suchen = (o) => {
    for (const e of readdirSync(o, { withFileTypes: true })) {
      if (e.isDirectory()) { const t = suchen(join(o, e.name)); if (t) return t; }
      else if (e.name === `${datei}.map`) return join(o, e.name);
    }
    return null;
  };
  return existsSync(karten) ? suchen(karten) : null;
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
/** Loest eine Stelle auf; null, wenn es keine Karte gibt oder die Stelle nicht darin vorkommt. */
export function aufloesen(stelle, kartenOrdner = join(WURZEL, "ausgabe", "quellkarten")) {
  const pfad = karteFinden(kartenOrdner, stelle.datei);
  if (!pfad) return { ...stelle, fehler: `keine Quellkarte fuer ${stelle.datei} unter ${kartenOrdner}` };
  if (!karten.has(pfad)) {
    const roh = JSON.parse(readFileSync(pfad, "utf8"));
    karten.set(pfad, { roh, karte: new SourceMap(roh) });
  }
  const { roh, karte } = karten.get(pfad);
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

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--karten");
  const ordner = i >= 0 ? resolve(args[i + 1] ?? "") : join(WURZEL, "ausgabe", "quellkarten");
  const json = args.includes("--json");
  const text = args.filter((a, j) => a !== "--json" && (i < 0 || (j !== i && j !== i + 1))).join(" ");
  const stellen = stellenIn(text);
  if (!stellen.length) {
    console.error("Keine Stelle gefunden. Aufruf: node werkzeug/fehler-aufloesen.mjs \"index-Ab12.js:1:84213\" [--karten <ordner>] [--json]");
    process.exit(2);
  }
  const ergebnis = stellen.map((s) => aufloesen(s, ordner));
  if (json) console.log(JSON.stringify(ergebnis, null, 2));
  else for (const e of ergebnis) {
    const von = `${e.datei}:${e.zeile}:${e.spalte}`;
    if (e.fehler) console.log(`${von}\n  ?  ${e.fehler}`);
    else console.log(`${von}\n  -> ${e.quelle}:${e.quellZeile}:${e.quellSpalte}${e.funktion ? `  in ${e.funktion}` : ""}${e.auszug ? `\n     ${e.auszug}` : ""}`);
  }
  process.exit(ergebnis.some((e) => e.fehler) ? 1 : 0);
}
