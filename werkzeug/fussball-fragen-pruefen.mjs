#!/usr/bin/env node
/**
 * TAUGT DER FUSSBALL-FRAGENKATALOG? - src/daten/quiz/fussball.json ohne Browser.
 *
 * Aufruf: node werkzeug/fussball-fragen-pruefen.mjs [datei.json]
 *
 * Geprueft wird, worauf sich das Quiz und ein Kind verlassen muessen: Jede
 * Frage hat genau eine richtige und zwei andere Antworten, nichts doppelt,
 * kurz genug fuer eine Zeile in grosser Schrift, mit Quelle und Pruefdatum.
 * Dazu der Hausstil (keine Klammern, keine Gedankenstriche), weil die Texte
 * ohne Nacharbeit vor Kindern stehen. Freigegeben wird nicht hier, sondern
 * vom Betreiber (docs/quiz-fragen.md). Zuletzt: Liest das Spiel jede Frage?
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DATEI = process.argv[2] ?? fileURLToPath(new URL("../src/daten/quiz/fussball.json", import.meta.url));

const THEMEN = ["jugend", "regeln", "wm", "heimat"];
// Klasse je Jugend: Vorschule 0, Klasse 1-2 F, 3-4 E, 5-6 als 5 (Plan "Alter: Klasse statt Geburtsdatum")
const JUGEND_KLASSEN = { G: [0, 0], F: [1, 2], E: [3, 4], D: [5, 5] };
const FREIGABE = ["offen", "frei"];
const FELDER = ["id", "fach", "thema", "jugend", "klassen", "frage", "richtig", "falsch", "erklaerung", "bild", "quelle", "geprueft", "ablauf", "freigabe"];
const PFLICHT = ["id", "fach", "thema", "klassen", "frage", "richtig", "falsch", "erklaerung", "quelle", "geprueft", "freigabe"];
// Laengen: eine Zeile Frage, Antworten auf einem grossen Knopf, ein kurzer Satz "So geht's"
const MAX = { frage: 100, antwort: 50, erklaerung: 160 };

let rot = 0;
const fehler = (text) => { rot++; console.log(`  ROT    ${text}`); };

let fragen;
try {
  fragen = JSON.parse(readFileSync(DATEI, "utf8"));
} catch (e) {
  console.log(`  ROT    ${DATEI} nicht lesbar: ${e.message}`);
  process.exit(1);
}
if (!Array.isArray(fragen)) { console.log("  ROT    Datei ist kein Array"); process.exit(1); }

const istDatum = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().startsWith(s);
const norm = (s) => s.toLocaleLowerCase("de").replace(/\s+/g, " ").trim();
const istText = (s) => typeof s === "string" && s.length > 0 && s === s.trim() && !/\s{2,}/.test(s);
// Hausstil (gemeinsame Gestaltungsregeln): keine Erklaerung in Klammern, keine Gedankenstriche
const stilFehler = (s) => (/[()]/.test(s) ? "Klammer" : /[\u2013\u2014]/.test(s) || / - /.test(s) ? "Gedankenstrich" : null);

const ids = new Set();
const fragenText = new Map();
const zahl = {};

for (const [i, f] of fragen.entries()) {
  const wo = `#${i} ${f?.id ?? "(ohne id)"}`;
  if (typeof f !== "object" || f === null || Array.isArray(f)) { fehler(`${wo}: kein Objekt`); continue; }

  for (const k of Object.keys(f)) if (!FELDER.includes(k)) fehler(`${wo}: unbekanntes Feld "${k}"`);
  for (const k of PFLICHT) if (f[k] === undefined) fehler(`${wo}: Pflichtfeld "${k}" fehlt`);

  if (f.fach !== "fussball") fehler(`${wo}: fach muss "fussball" sein`);
  if (!THEMEN.includes(f.thema)) fehler(`${wo}: thema "${f.thema}" unbekannt`);

  if (typeof f.id !== "string" || !new RegExp(`^fb-${f.thema}-\\d{3}$`).test(f.id)) fehler(`${wo}: id passt nicht zu fb-${f.thema}-NNN`);
  if (ids.has(f.id)) fehler(`${wo}: id doppelt`);
  ids.add(f.id);

  // Klassen
  const k = f.klassen;
  const kOk = Array.isArray(k) && k.length === 2 && k.every((x) => Number.isInteger(x) && x >= 0 && x <= 5) && k[0] <= k[1];
  if (!kOk) fehler(`${wo}: klassen muss [kleinste, groesste] mit 0..5 sein`);
  // Vorschule und G-Jugend bekommen nur Mathe (Betreiber 30.12.2026, ADR 0087): Fussball
  // beginnt bei Klasse 1, und keine Frage ist fuer die G-Jugend gedacht.
  else if (k[0] < 1) fehler(`${wo}: klassen beginnt bei ${k[0]}; Fussball gibt es erst ab Klasse 1`);

  // Jugend: nur und immer bei thema jugend, und die Klassen muessen dazu passen
  if (f.thema === "jugend") {
    const jg = f.jugend;
    if (!Array.isArray(jg) || jg.length === 0 || !jg.every((x) => x in JUGEND_KLASSEN) || new Set(jg).size !== jg.length) {
      fehler(`${wo}: jugend muss eine Liste aus G, F, E, D ohne Doppelte sein`);
    } else if (jg.includes("G")) {
      fehler(`${wo}: G-Jugend bekommt nur Mathe, "G" gehoert nicht in jugend`);
    } else if (kOk) {
      const lo = Math.min(...jg.map((x) => JUGEND_KLASSEN[x][0]));
      const hi = Math.max(...jg.map((x) => JUGEND_KLASSEN[x][1]));
      if (k[1] < lo || k[0] > hi) fehler(`${wo}: klassen [${k}] liegen ausserhalb der Jugend ${jg.join("/")}`);
    }
    for (const x of jg ?? []) zahl["jugend " + x] = (zahl["jugend " + x] ?? 0) + 1;
  } else if (f.jugend !== undefined) {
    fehler(`${wo}: jugend gibt es nur bei thema jugend`);
  }

  // Texte
  for (const feld of ["frage", "richtig", "erklaerung"]) if (!istText(f[feld])) fehler(`${wo}: ${feld} leer oder mit Leerraum am Rand`);
  const falsch = f.falsch;
  if (!Array.isArray(falsch) || falsch.length !== 2 || !falsch.every(istText)) fehler(`${wo}: falsch muss genau zwei Texte haben`);
  if (istText(f.frage)) {
    if (f.frage.length > MAX.frage) fehler(`${wo}: frage zu lang (${f.frage.length} > ${MAX.frage})`);
    if (!/[?…]$/.test(f.frage)) fehler(`${wo}: frage endet nicht mit ? oder …`);
    const n = norm(f.frage);
    if (fragenText.has(n)) fehler(`${wo}: gleiche Frage wie ${fragenText.get(n)}`);
    fragenText.set(n, f.id);
  }
  if (istText(f.erklaerung)) {
    if (f.erklaerung.length > MAX.erklaerung) fehler(`${wo}: erklaerung zu lang (${f.erklaerung.length} > ${MAX.erklaerung})`);
    if (!/[.!]$/.test(f.erklaerung)) fehler(`${wo}: erklaerung endet nicht mit Punkt`);
  }
  const antworten = [f.richtig, ...(Array.isArray(falsch) ? falsch : [])].filter(istText);
  for (const a of antworten) if (a.length > MAX.antwort) fehler(`${wo}: Antwort zu lang (${a.length} > ${MAX.antwort}): ${a}`);
  if (new Set(antworten.map(norm)).size !== antworten.length) fehler(`${wo}: Antworten doppelt`);
  for (const [feld, s] of [["frage", f.frage], ["erklaerung", f.erklaerung], ...antworten.map((a) => ["Antwort", a])]) {
    const st = typeof s === "string" ? stilFehler(s) : null;
    if (st) fehler(`${wo}: ${st} in ${feld}: ${s}`);
  }

  // Bild-Schluessel, Quelle, Daten, Freigabe
  if (f.bild !== undefined && !/^bild-[a-z0-9]+(-[a-z0-9]+)*$/.test(f.bild)) fehler(`${wo}: bild "${f.bild}" ist kein Schluessel wie bild-eckfahne`);
  try {
    const u = new URL(f.quelle);
    if (u.protocol !== "https:" || !u.hostname.includes(".")) throw new Error("kein https");
  } catch { fehler(`${wo}: quelle ist keine https-URL`); }
  if (!istDatum(f.geprueft)) fehler(`${wo}: geprueft ist kein Datum JJJJ-MM-TT`);
  if (f.ablauf !== undefined) {
    if (!istDatum(f.ablauf)) fehler(`${wo}: ablauf ist kein Datum JJJJ-MM-TT`);
    else if (istDatum(f.geprueft) && f.ablauf <= f.geprueft) fehler(`${wo}: ablauf liegt nicht nach geprueft`);
  }
  if (!FREIGABE.includes(f.freigabe)) fehler(`${wo}: freigabe "${f.freigabe}" unbekannt (${FREIGABE.join(", ")})`);

  zahl[f.thema] = (zahl[f.thema] ?? 0) + 1;
}

// Was hier gruen ist, muss das Spiel auch stellen koennen: Seine Lesefunktion
// (src/logik/quiz-fussball.ts, ADR 0087) laesst kaputte Eintraege still weg.
// Weicht sie von dieser Pruefung ab, fehlten Fragen, ohne dass es jemand merkt.
const { katalogLesen } = await import("../src/logik/quiz-fussball.ts");
const gelesen = katalogLesen(fragen);
if (gelesen.fehler.length) for (const z of gelesen.fehler) fehler(`das Spiel liest nicht: ${z}`);
else if (gelesen.fragen.length !== fragen.length) fehler(`das Spiel liest ${gelesen.fragen.length} von ${fragen.length} Fragen`);

const offen = fragen.filter((f) => f?.freigabe === "offen").length;
console.log(`\n  ${fragen.length} Fragen, davon ${offen} noch nicht freigegeben`);
console.log("  " + Object.entries(zahl).map(([k, v]) => `${k}: ${v}`).join(", "));
console.log(rot ? `\n  ${rot} Fehler\n` : "\n  GRUEN  Schema, IDs, Antworten, Laengen, Quellen, Daten\n");
process.exit(rot ? 1 : 0);
