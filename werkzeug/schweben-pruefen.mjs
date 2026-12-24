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
 *   1. Jedes Level aus level-liste.ts nach der Regel - levelPlatzieren() ueber die Leveldaten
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
import { ALLE_LEVEL as LEVEL_LISTE } from "../src/logik/level-liste.ts";

const ort = (pfad) => new URL(`../${pfad}`, import.meta.url);
const TEILE_DATEI = "ausgabe/atlas/kulisse-teile.json";

console.log(`Schweben-Pruefung - ${LEVEL_LISTE.length} Level (mindestens ${MINDEST_AUFLAGE * 100} % `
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

const befundeJe = new Map();
let teile;
try {
  teile = JSON.parse(readFileSync(ort(TEILE_DATEI), "utf8")).teile;
  for (const l of LEVEL_LISTE) befundeJe.set(l, befundeLevel(l.daten, teile));
} catch (e) {
  console.log(`\nNICHT PRUEFBAR: ${e instanceof Error ? e.message : e}`);
  process.exit(2);
}

/** Der Eintrag in den Leveldaten, so wie man ihn dort sucht. */
function eintrag(L, b) {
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
const wo = (L, b) => {
  const e = eintrag(L, b);
  return `${b.tabelle}[${b.nr}], x ${+b.x.toFixed(3)}`
    + (e === undefined ? "" : `, Eintrag ${JSON.stringify(e)}`);
};

/**
 * Wo das Teil in der Naehe stehen KOENNTE - gerechnet, nicht geraten. Ob es
 * dort auch hingehoert (nicht ins Nachbarteil), sieht nur, wer das Level baut.
 */
function plaetze(L, b) {
  const tabelle = L[b.tabelle], e = eintrag(L, b);
  if (!Array.isArray(tabelle) || !Array.isArray(e) || !["SCHMUCK", "DINGE", "BAELLE"].includes(b.tabelle)) return null;
  const gut = [];
  for (let i = 1; i <= 60 && gut.length < 3; i++) for (const d of [i, -i]) {
    const x = +(e[0] + d * 0.05).toFixed(2);
    const probe = { ...L, [b.tabelle]: tabelle.map((q, n) => (n === b.nr ? [x, ...q.slice(1)] : q)) };
    if (!sperrend(befundeLevel(probe, teile)).some((q) => q.tabelle === b.tabelle && q.nr === b.nr)) gut.push(x);
  }
  return gut.slice(0, 3).join(" oder ").replaceAll(".", ",") || null;
}

// --- 1. Die Level --------------------------------------------------------
console.log("\n1. Jedes Level nach der Regel");
let verstossZahl = 0, ausnahmeZahl = 0;
for (const [l, befunde] of befundeJe) {
  const L = l.daten;
  const verstoesse = sperrend(befunde);
  const ausnahmen = befunde.filter((b) => b.verstoss && b.ausnahme);
  const mitfahrer = befunde.filter((b) => b.faehrtMit);
  verstossZahl += verstoesse.length; ausnahmeZahl += ausnahmen.length;
  // Eine verwaiste Ausnahme kommt als Befund mit, ist aber kein Teil im Level.
  const teileZahl = befunde.filter((b) => b.tabelle !== "AUSNAHMEN").length;
  console.log(`   level-${l.name}.ts: ${teileZahl} Teile - `
    + `${zaehl(verstoesse.length, "Verstoss", "Verstoesse")}, `
    + `${zaehl(ausnahmen.length, "bekannte Ausnahme", "bekannte Ausnahmen")}, `
    + `${zaehl(mitfahrer.length, "faehrt", "fahren")} mit`);
  for (const b of verstoesse) {
    console.log(`   VERSTOSS  ${wo(L, b)}`);
    console.log(`             ${b.verstoss}`);
    const p = plaetze(L, b);
    if (p) console.log(`             steht bei x ${p}`);
  }
  for (const b of ausnahmen) {
    console.log(`   AUSNAHME  ${wo(L, b)}`);
    console.log(`             ${b.verstoss}`);
    console.log(`             haelt nicht an, weil: ${b.ausnahme}`);
  }
  for (const b of mitfahrer) console.log(`   FAEHRT    ${wo(L, b)} - ${b.faehrtMit}`);
}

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
if (!verstossZahl && !roteFaelle.length) {
  // Still gruen waere gelogen, solange eine Ausnahme steht.
  const rest = ausnahmeZahl
    ? ` - ausser ${zaehl(ausnahmeZahl, "bekannter Ausnahme", "bekannten Ausnahmen")} (oben)` : "";
  console.log(`\nGRUEN in ${sekunden} s: nichts schwebt${rest}.`);
  process.exit(0);
}
console.log(`\nROT in ${sekunden} s: ${zaehl(verstossZahl, "Verstoss", "Verstoesse")} in den Leveln, `
  + `${zaehl(roteFaelle.length, "roter Fall", "rote Faelle")} - der Bau haelt hier an.`);
if (verstossZahl) {
  console.log(`  Verschoben wird im Level (src/logik/level-<name>.ts), nicht in der Regel. Bleibt ein`
    + ` Verstoss mit Absicht stehen,\n  gehoert er mit Tabelle, genauem x und Grund in`
    + ` AUSNAHMEN - eine Ausnahme ohne Verstoss gehoert weg.`);
}
if (roteFaelle.length) {
  console.log(`  Ein roter Fall heisst: Die Regel in src/logik/auflage.ts rechnet anders als`
    + ` festgelegt (ADR 0030).`);
}
process.exit(1);
