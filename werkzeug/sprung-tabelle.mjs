#!/usr/bin/env node
/**
 * DIE SPRUNG-TABELLE erzeugen oder pruefen (ADR 0094).
 *
 * Aufruf: node werkzeug/sprung-tabelle.mjs [--schreiben]
 *
 * src/logik/sprung-huelle.ts rechnet jede Sprungweite Schritt fuer Schritt und
 * fuer jede Phase des Anlaufs nach. Das ist genau, aber langsam: alle Hoehen
 * eines Levels kosten im Browser bei gebremster CPU Sekunden. Die Regeln des
 * Levelmakers lesen darum aus src/logik/sprung-tabelle.ts - der groessten
 * Luecke je Spielpixel Hoehenunterschied, von 20 Kacheln Fall bis zur
 * Sprunghoehe.
 *
 * Ohne Schalter rechnet das Werkzeug die Tabelle neu und vergleicht sie mit
 * der Datei (CI): Wer an werte.ts dreht, merkt hier, dass die Tabelle veraltet
 * ist. Mit --schreiben schreibt es sie neu.
 *
 * Exit 0 gruen (oder geschrieben), 1 veraltet.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { KACHEL } from "../src/logik/werte.ts";
import { sprungHoehe, sprungWeite } from "../src/logik/sprung-huelle.ts";

const DATEI = new URL("../src/logik/sprung-tabelle.ts", import.meta.url);
const VON = -20 * KACHEL;
const t0 = performance.now();
const hoehe = { anlauf: Math.round(sprungHoehe(true) * KACHEL), stand: Math.round(sprungHoehe(false) * KACHEL) };
const reihe = (anlauf) => {
  const aus = [];
  for (let px = VON; px <= hoehe[anlauf ? "anlauf" : "stand"]; px++) aus.push(Math.round(sprungWeite(px / KACHEL, anlauf) * KACHEL));
  return aus;
};
const anlauf = reihe(true), stand = reihe(false);
const ms = performance.now() - t0;

const zeilen = (werte) => {
  const aus = [];
  for (let i = 0; i < werte.length; i += 24) aus.push(`    ${werte.slice(i, i + 24).join(", ")},`);
  return aus.join("\n");
};
const text = `/**
 * DIE SPRUNG-TABELLE - erzeugt von werkzeug/sprung-tabelle.mjs, nicht von Hand aendern.
 *
 * Die groesste Luecke (Spielpixel), ueber die ein Wolf allein auf eine Flaeche
 * kommt, die \`dy\` Spielpixel hoeher liegt (negativ: tiefer) - in JEDER Phase des
 * Anlaufs (sprung-huelle.ts). Eintrag i gilt fuer dy = VON + i. Die CI rechnet
 * die Tabelle neu und vergleicht: Aendert sich ein Wert in werte.ts, ist sie rot,
 * bis sie neu geschrieben ist.
 */
import { KACHEL } from "./werte.ts";

export const SPRUNG_TABELLE = {
  /** dy des ersten Eintrags (Spielpixel). */
  VON: ${VON},
  /** Sprunghoehe (Spielpixel): hoeher kommt er allein nicht. */
  HOEHE: { anlauf: ${hoehe.anlauf}, stand: ${hoehe.stand} },
  anlauf: [
${zeilen(anlauf)}
  ],
  stand: [
${zeilen(stand)}
  ],
} as const;

/**
 * Die groesste Luecke in Kacheln fuer \`dy\` Kacheln Hoehenunterschied (nach oben positiv),
 * -1 wenn er nicht hinaufkommt. Tiefer als 20 Kacheln gilt der Wert fuer 20 - er springt
 * dort weiter, die Tabelle sagt also eher zu wenig als zu viel.
 */
export function tabellenWeite(dy: number, anlauf = true): number {
  const px = Math.round(dy * KACHEL);
  const reihe = anlauf ? SPRUNG_TABELLE.anlauf : SPRUNG_TABELLE.stand;
  const i = Math.max(0, px - SPRUNG_TABELLE.VON);
  const w = reihe[i];
  return w === undefined || w < 0 ? -1 : w / KACHEL;
}

/** Die Sprunghoehe in Kacheln. */
export const tabellenHoehe = (anlauf = true): number =>
  (anlauf ? SPRUNG_TABELLE.HOEHE.anlauf : SPRUNG_TABELLE.HOEHE.stand) / KACHEL;
`;

if (process.argv.includes("--schreiben")) {
  writeFileSync(DATEI, text);
  console.log(`Geschrieben: src/logik/sprung-tabelle.ts, ${anlauf.length} + ${stand.length} Eintraege (${ms.toFixed(0)} ms gerechnet)`);
  process.exit(0);
}
let alt = "";
try { alt = readFileSync(DATEI, "utf8"); } catch { /* fehlt: unten rot */ }
if (alt.replace(/\r\n/g, "\n") === text) {
  console.log(`GRUEN: Die Sprung-Tabelle passt zu werte.ts (${anlauf.length} + ${stand.length} Hoehen, ${ms.toFixed(0)} ms gerechnet).`);
  process.exit(0);
}
console.log("ROT: src/logik/sprung-tabelle.ts passt nicht zur Rechnung - node werkzeug/sprung-tabelle.mjs --schreiben");
process.exit(1);
