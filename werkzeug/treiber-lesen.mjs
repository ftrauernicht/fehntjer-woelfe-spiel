#!/usr/bin/env node
/**
 * ERGEBNISSE DES TREIBERS ALS TABELLE.
 *
 * Der Treiber schreibt rohes JSON. Zum Lesen will man Reihen, nicht Klammern -
 * und zwar mit ALLEN vier Stellschrauben, damit man sieht, welche Achse
 * gewirkt hat und welche nur danebenstand.
 */
import { readFileSync } from "node:fs";

const datei = process.argv[2] ?? "ausgabe/treiber-ergebnisse.json";
const alles = JSON.parse(readFileSync(datei, "utf8"));

for (const { ergebnis: e, fehler } of alles) {
  if (fehler) { console.log(`FEHLER: ${fehler}\n`); continue; }
  console.log(`## ${e.name}   (${e.geschafftGesamt}/${e.versucheGesamt}`
    + `, Takt ${e.takt}x, ${e.gueltig ? "gueltig" : "UNGUELTIG"})`);
  console.log(`   ${e.urteil}`);
  console.log("   halten  absprung  reaktion  zittern   geschafft  Quote");
  for (const r of e.reihen) {
    const balken = "#".repeat(Math.round(r.quote * 10)).padEnd(10, ".");
    console.log(`   ${String(r.haltedauer).padEnd(7)} ${String(r.absprungVor).padEnd(9)}`
      + ` ${String(r.reaktion ?? "-").padEnd(9)} ${String(r.zittern ?? "-").padEnd(8)}`
      + ` ${String(r.geschafft + "/" + r.versuche).padEnd(10)} ${balken} ${r.quote}`);
  }
  console.log("");
}
