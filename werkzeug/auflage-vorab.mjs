#!/usr/bin/env node
/**
 * VORAB-BEFUND: Welche Teile des Probelevels verstossen gegen die Auflage-
 * Regel, gerechnet aus den Daten - ohne Browser, ohne Bild.
 *
 * Aufruf: node werkzeug/auflage-vorab.mjs [--alle]
 *
 * Das ist NICHT die Bestandsaufnahme B0: Die misst im gerenderten Bild,
 * wo die unterste deckende Reihe wirklich sitzt. Hier zaehlt das Bild nur
 * mit seinem Rahmen, solange der Atlasbau `fussUnten`/`fussVon`/`fussBis`
 * nicht liefert - ein Teil mit durchsichtigem Rand unter dem Fuss faellt
 * hier also NICHT auf (U3).
 *
 * Die Auflage-Art gehoert nach R1 in kunst/vorlage/regeln-kulisse.mjs und
 * kommt dann ueber kulisse-teile.json herein. Solange sie dort fehlt, gilt
 * die VORLAEUFIGE Tabelle unten - nach R1 im Plan, die Eintauchtiefen aus
 * den heutigen Standzeilen abgelesen (z. B. Pfahl 13,6 im Kanal = 0,6
 * Kacheln unter dem Spiegel). Damit prueft dieser Lauf fuer `steckt` nur,
 * ob die Daten in sich einig sind, nicht ob die Tiefe gut aussieht.
 */
import { readFileSync } from "node:fs";
import { befundeLevel } from "../src/logik/auflage.ts";
import * as L from "../src/logik/level-probe.ts";

const ALLE = process.argv.includes("--alle");
const atlas = JSON.parse(readFileSync(
  new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;

const VORLAEUFIG = {
  "pokal-bronze": { auflage: "frei" }, "pokal-silber": { auflage: "frei" },
  "pokal-gold": { auflage: "frei" },
  seerose: { auflage: "schwimmt" },
  pfahl: { auflage: "steckt", eintauchen: 28.8 },
  dalben: { auflage: "steckt", eintauchen: 28.8 },
  "buelte-klein": { auflage: "steckt", eintauchen: 24 },
  "buelte-gross": { auflage: "steckt", eintauchen: 24 },
  torfsode: { auflage: "steckt", eintauchen: 14.4 },
  "bohlen-kurz": { auflage: "steckt", eintauchen: 9.6 },
};
const teile = {};
let ausAtlas = 0;
for (const [name, t] of Object.entries(atlas)) {
  if (t.auflage) { teile[name] = t; ausAtlas++; continue; }
  teile[name] = { ...t, ...(VORLAEUFIG[name] ?? {}) };
}

const befunde = befundeLevel(L, teile);
const verstoesse = befunde.filter((b) => b.verstoss);
console.log(`Auflage-Vorab fuer das Probelevel: ${befunde.length} Teile geprueft, `
  + `${verstoesse.length} Verstoesse.`);
console.log(ausAtlas
  ? `  Auflage-Art aus kulisse-teile.json fuer ${ausAtlas} Teile, sonst vorlaeufig.`
  : "  Auflage-Art VORLAEUFIG (kulisse-teile.json hat noch keine), Fuss = ganze Bildbreite.");
for (const tabelle of ["SCHMUCK", "DINGE", "BAELLE", "POKALE", "RETTUNG", "STADION"]) {
  const alle = befunde.filter((b) => b.tabelle === tabelle);
  const hier = ALLE ? alle : alle.filter((b) => b.verstoss);
  console.log(`\n${tabelle}: ${alle.filter((b) => b.verstoss).length} von ${alle.length}`);
  for (const b of hier) {
    const z = (n) => n === null ? "-" : n.toFixed(1);
    console.log(`  ${b.verstoss ? "!!" : "ok"} [${b.nr}] ${b.name} x ${b.x} z ${b.zeile} `
      + `(${b.auflage}${b.wahl ? `, ${b.wahl}` : ""}) heute ${z(b.heuteY)} Regel ${z(b.regelY)}`);
    if (b.verstoss) console.log(`       ${b.verstoss}`);
  }
}
process.exit(verstoesse.length ? 1 : 0);
