#!/usr/bin/env node
/**
 * DIE AUFLAGE-PRUEFUNG DES PROBELEVELS - aus den Daten, ohne Browser.
 *
 * Aufruf: node werkzeug/auflage-vorab.mjs [--alle]
 *
 * Wendet levelPlatzieren() aus src/logik/auflage.ts auf die Leveldaten an -
 * dieselbe Rechnung, nach der die Szene platziert. Was hier rot ist, zeigt
 * die Szene im Entwicklungsbau als roten Rahmen.
 *
 * Das ist NICHT die Bildmessung (werkzeug/schweben-messen.mjs): Die misst im
 * gerenderten Bild. Hier zaehlen die gemessenen Fusswerte und Narben aus
 * kulisse-teile.json - Spalte fuer Spalte, aber am Bild des Atlas, nicht am
 * Bildschirm.
 *
 * Den Bau haelt werkzeug/schweben-pruefen.mjs an - dieselbe Rechnung, nur
 * knapper, und dazu die festen Faelle der Regel. Dies hier ist die Liste
 * zum Nachsehen: mit --alle jedes Teil samt Hoehe und Unterlage.
 *
 * Bekannte Ausnahmen (AUSNAHMEN in den Leveldaten) und Baelle, die auf
 * Klappe oder Kahn mitfahren (R6), werden immer mit aufgezaehlt, halten
 * den Lauf aber nicht an. Exit 1 bei einem Verstoss.
 */
import { readFileSync } from "node:fs";
import { befundeLevel, sperrend } from "../src/logik/auflage.ts";

/** Welches Level: --level <name>, sonst das erste. */
const LEVEL_NAME = process.argv.includes("--level") ? process.argv[process.argv.indexOf("--level") + 1] : "probe";
const L = await import(new URL(`../src/logik/level-${LEVEL_NAME}.ts`, import.meta.url));

const ALLE = process.argv.includes("--alle");
const teile = JSON.parse(readFileSync(
  new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;

const befunde = befundeLevel(L, teile);
const verstoesse = sperrend(befunde);
const ausnahmen = befunde.filter((b) => b.verstoss && b.ausnahme);
const mitfahrer = befunde.filter((b) => b.faehrtMit);
console.log(`Auflage fuer das Level "${LEVEL_NAME}": ${befunde.length} Teile geprueft, `
  + `${verstoesse.length} Verstoesse, ${ausnahmen.length} bekannte Ausnahmen, `
  + `${mitfahrer.length} fahren mit.`);
const z = (n) => n === null ? "-" : n.toFixed(1);
for (const tabelle of ["SCHMUCK", "DINGE", "BAELLE", "POKALE", "RETTUNG", "NIEDRIG", "STADION", "AUSNAHMEN"]) {
  const alle = befunde.filter((b) => b.tabelle === tabelle);
  if (!alle.length) continue;
  const hier = ALLE ? alle : alle.filter((b) => b.verstoss || b.faehrtMit);
  console.log(`\n${tabelle}: ${alle.filter((b) => b.verstoss && !b.ausnahme).length} Verstoesse, `
    + `${alle.filter((b) => b.ausnahme).length} Ausnahmen, ${alle.length} Teile`);
  for (const b of hier) {
    const e = b.ergebnis;
    const marke = b.faehrtMit ? "FAEHRT" : !b.verstoss ? "ok" : b.ausnahme ? "AUSNAHME" : "!!";
    console.log(`  ${marke.padEnd(8)} [${b.nr}] ${b.name} x ${+b.x.toFixed(3)} (${b.auflage}`
      + `${b.wahl ? `, ${b.wahl}` : ""}) Unterkante ${z(b.y)}`
      + (e.unterlage ? `  ${Math.round(e.getragenAnteil * 100)} % auf ${e.unterlage}` : "")
      + (e.steckt ? `  steckt ${e.steckt.px} px im ${e.steckt.in}` : ""));
    if (b.verstoss) console.log(`           ${b.verstoss}`);
    if (b.ausnahme) console.log(`           Ausnahme: ${b.ausnahme}`);
    if (b.faehrtMit) console.log(`           ${b.faehrtMit}`);
  }
}
process.exit(verstoesse.length ? 1 : 0);
