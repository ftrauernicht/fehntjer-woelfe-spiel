#!/usr/bin/env node
/**
 * SCHWEBT ETWAS? - die Bauprobe, ohne Browser (ADR 0030, Plan R7).
 *
 * Aufruf: node werkzeug/schweben-pruefen.mjs     (oder: npm run schweben)
 *
 * Haengt in `npm run spiel:bauen` vor dem Atlas und vor Vite: Was hier rot
 * ist, wird nicht gebaut. Zwei Teile, beide aus derselben Rechnung, nach
 * der die Szene platziert (src/logik/auflage.ts):
 *
 *   1. Das Level nach der Regel - levelPlatzieren() ueber die Leveldaten
 *      und die gemessenen Teilmasse aus ausgabe/atlas/kulisse-teile.json.
 *      Jeder Verstoss haelt an, mit Tabelle, Eintrag, x und Grund. Bekannte
 *      Ausnahmen (AUSNAHMEN in den Leveldaten) und Baelle, die auf Klappe
 *      oder Kahn mitfahren, stehen in jeder Ausgabe, halten aber nicht an.
 *      Eine Ausnahme ohne Verstoss haelt an: Sonst ueberlebt sie die Sache,
 *      fuer die sie galt, und deckt spaeter einen neuen Fehler am selben x.
 *   2. Die festen Faelle der Regel (werkzeug/auflage-faelle.mjs). Ohne sie
 *      koennte jemand die Regel selbst lockern - 80 % auf 50 %, eine Kerbe
 *      nicht mehr zaehlen -, und Teil 1 bliebe gruen, weil er nur prueft,
 *      ob das Level der Regel genuegt, nicht ob die Regel noch die ist.
 *
 * Was dies NICHT prueft: das gerenderte Bild. Ob die Zahlen in
 * kulisse-teile.json zum Bild passen, sagt nur werkzeug/schweben-messen.mjs
 * im laufenden Spiel (langsam, mit Browser, darum nicht im Bau) - nach
 * jeder Aenderung an Kulissenbildern oder an kulisse-bauen.mjs.
 *
 * Exit 0 gruen, 1 Verstoss oder roter Fall, 2 nicht pruefbar (Daten fehlen).
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { befundeLevel, sperrend, HOECHSTE_LUFT, MINDEST_AUFLAGE } from "../src/logik/auflage.ts";
import * as L from "../src/logik/level-probe.ts";

const LEVEL_DATEI = "src/logik/level-probe.ts";
const ort = (pfad) => new URL(`../${pfad}`, import.meta.url);
const TEILE_DATEI = "ausgabe/atlas/kulisse-teile.json";

console.log(`Schweben-Pruefung - ${LEVEL_DATEI} (mindestens ${MINDEST_AUFLAGE * 100} % `
  + `des Fusses tragen, hoechstens ${HOECHSTE_LUFT} px Luft)`);

if (!existsSync(ort(TEILE_DATEI))) {
  console.log(`\nNICHT PRUEFBAR: ${TEILE_DATEI} fehlt - erst \`npm run kulisse\`.`);
  process.exit(2);
}
/*
 * Allein aufgerufen prueft dies, was zuletzt gebaut wurde. Sind die Regeln
 * der Kulisse seitdem neuer, waere ein Gruen eines gegen alte Fussmasse -
 * das soll man sehen. Kein Abbruch: Im Bau laeuft `kulisse` direkt davor.
 */
const teileZeit = statSync(ort(TEILE_DATEI)).mtimeMs;
for (const quelle of ["kunst/vorlage/regeln-kulisse.mjs", "werkzeug/kulisse-bauen.mjs"]) {
  if (statSync(ort(quelle)).mtimeMs > teileZeit)
    console.log(`  ACHTUNG: ${quelle} ist neuer als ${TEILE_DATEI} - geprueft werden die `
      + `alten Masse. Erst \`npm run kulisse\`.`);
}

let befunde;
try {
  const teile = JSON.parse(readFileSync(ort(TEILE_DATEI), "utf8")).teile;
  befunde = befundeLevel(L, teile);
} catch (e) {
  console.log(`\nNICHT PRUEFBAR: ${e instanceof Error ? e.message : e}`);
  process.exit(2);
}

/** Der Eintrag in den Leveldaten, so wie man ihn dort sucht. */
function eintrag(b) {
  switch (b.tabelle) {
    case "SCHMUCK": case "DINGE": case "BAELLE": case "POKALE": case "RETTUNG":
      return L[b.tabelle][b.nr];
    // Ein Pfosten hat keinen eigenen Eintrag - er gehoert zum Steg darueber.
    case "NIEDRIG": return L.NIEDRIG.find(([von, bis]) => b.x >= von && b.x <= bis);
    case "STADION": return L.STADION;
    // Bei einer verwaisten Ausnahme steht die Tabelle, fuer die sie galt, im Namen.
    case "AUSNAHMEN": return (L.AUSNAHMEN ?? []).find((a) => a.tabelle === b.name && a.x === b.x);
    default: return undefined;
  }
}
/** "1 Verstoss", "2 Verstoesse" - die Zeile wird gelesen, nicht geparst. */
const zaehl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;
const wo = (b) => {
  const e = eintrag(b);
  return `${b.tabelle}[${b.nr}], x ${+b.x.toFixed(3)}`
    + (e === undefined ? "" : `, Eintrag ${JSON.stringify(e)}`);
};

// --- 1. Das Level --------------------------------------------------------
const verstoesse = sperrend(befunde);
const ausnahmen = befunde.filter((b) => b.verstoss && b.ausnahme);
const mitfahrer = befunde.filter((b) => b.faehrtMit);
// Eine verwaiste Ausnahme kommt als Befund mit, ist aber kein Teil im Level.
const teileZahl = befunde.filter((b) => b.tabelle !== "AUSNAHMEN").length;
console.log(`\n1. Level nach der Regel: ${teileZahl} Teile - `
  + `${zaehl(verstoesse.length, "Verstoss", "Verstoesse")}, `
  + `${zaehl(ausnahmen.length, "bekannte Ausnahme", "bekannte Ausnahmen")}, `
  + `${zaehl(mitfahrer.length, "faehrt", "fahren")} mit`);
for (const b of verstoesse) {
  console.log(`   VERSTOSS  ${wo(b)}`);
  console.log(`             ${b.verstoss}`);
}
for (const b of ausnahmen) {
  console.log(`   AUSNAHME  ${wo(b)}`);
  console.log(`             ${b.verstoss}`);
  console.log(`             haelt nicht an, weil: ${b.ausnahme}`);
}
for (const b of mitfahrer) console.log(`   FAEHRT    ${wo(b)} - ${b.faehrtMit}`);

// --- 2. Die Regel selbst -------------------------------------------------
// Erst hier geladen: Das Modul liest kulisse-teile.json schon beim Import.
const { faelleRechnen } = await import("./auflage-faelle.mjs");
const faelle = faelleRechnen();
const roteFaelle = faelle.filter((f) => f.fehler.length);
console.log(`\n2. Feste Faelle der Regel (werkzeug/auflage-faelle.mjs): `
  + `${faelle.length - roteFaelle.length} von ${faelle.length} gruen`);
for (const f of roteFaelle) {
  console.log(`   ROT       ${f.name}`);
  if (f.grund) console.log(`             -> ${f.grund}`);
  for (const x of f.fehler) console.log(`             !! ${x}`);
}

const sekunden = process.uptime().toFixed(1).replace(".", ",");
if (!verstoesse.length && !roteFaelle.length) {
  // Still gruen waere gelogen, solange eine Ausnahme steht.
  const rest = ausnahmen.length
    ? ` - ausser ${zaehl(ausnahmen.length, "bekannter Ausnahme", "bekannten Ausnahmen")} (oben)` : "";
  console.log(`\nGRUEN in ${sekunden} s: nichts schwebt${rest}.`);
  process.exit(0);
}
console.log(`\nROT in ${sekunden} s: ${zaehl(verstoesse.length, "Verstoss", "Verstoesse")} im Level, `
  + `${zaehl(roteFaelle.length, "roter Fall", "rote Faelle")} - der Bau haelt hier an.`);
if (verstoesse.length) {
  console.log(`  Verschoben wird im Level (${LEVEL_DATEI}), nicht in der Regel. Bleibt ein`
    + ` Verstoss mit Absicht stehen,\n  gehoert er mit Tabelle, genauem x und Grund in`
    + ` AUSNAHMEN - eine Ausnahme ohne Verstoss gehoert weg.`);
}
if (roteFaelle.length) {
  console.log(`  Ein roter Fall heisst: Die Regel in src/logik/auflage.ts rechnet anders als`
    + ` festgelegt (ADR 0030).`);
}
process.exit(1);
