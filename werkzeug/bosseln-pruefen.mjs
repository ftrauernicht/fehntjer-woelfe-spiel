#!/usr/bin/env node
/**
 * SIND EIS UND KLOOT FAIR? - ohne Browser, aus den Leveldaten (ADR 0090).
 *
 * Aufruf: node werkzeug/bosseln-pruefen.mjs     (laeuft in `npm run level:pruefen` mit)
 *
 * Fuer jedes Level mit EIS oder KLOOTS (Saison und Testbuehnen):
 *
 *   1. Eis liegt auf Gelaende und endet mindestens RAND Kacheln vor jedem
 *      Wasser: Der Rutschweg aus vollem Lauf (werte.ts) passt dazwischen, mit
 *      einer Kachel Luft. Wer auf Eis ausrutscht, rutscht auf festen Boden.
 *   2. Kein Fuchs und kein Keiler hat sein Revier auf Eis.
 *   3. Jede Kloot-Bahn liegt ganz auf einem Gelaendelauf ihrer Zeile, ohne
 *      Wasser, und haelt zwei Kacheln Abstand zu jeder Wasserkante.
 *   4. Der Takt einer Bahn laesst Ausholen, Rollen und Liegen ganz zu: Es
 *      rollt immer nur eine Kloot, und das Ausholen ist nie kuerzer als
 *      0,8 s - so lange sieht man sie kommen.
 *   5. Kein Gegner hat sein Revier in einer Kloot-Bahn: Die Kloot rollte
 *      sonst durch ihn hindurch, und ein Kind laese Fuchs und Kloot als eines.
 *   6. In Schritten von 1/60 s nachgerechnet: Die Kloot startet am Wurf, wird
 *      nie schneller, bleibt bei `bis` liegen und springt nie zurueck.
 *
 * Exit 0 gruen, 1 rot.
 */
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { klootLage, klootWurfDauer } from "../src/logik/bosseln.ts";
import { BREMSUNG, EIS_BREMSE, KACHEL, KLOOT_AUSHOLEN, RENN_TEMPO } from "../src/logik/werte.ts";

/** Rutschweg aus vollem Lauf auf Eis, in Kacheln, plus eine Kachel Luft. */
const RUTSCH = RENN_TEMPO * RENN_TEMPO / (2 * BREMSUNG * EIS_BREMSE) / KACHEL;
const RAND = Math.ceil(RUTSCH + 1);

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

for (const { name, daten: L } of ALLE_LEVEL) {
  if (!L.EIS?.length && !L.KLOOTS?.length) continue;
  console.log(`Eis und Kloot in "${name}" (Rutschweg ${RUTSCH.toFixed(1)} Kacheln, Rand ${RAND}):`);
  const kanten = L.KANAL.flatMap(([v, b]) => [v, b]);
  const lauf = (von, bis, zeile) => L.GELAENDE.find(([a, b, z]) => z === zeile && von >= a && bis <= b);
  const gegner = [...L.FUECHSE, ...L.KEILER];

  for (const [von, bis, zeile = L.BODEN_ZEILE] of L.EIS ?? []) {
    const g = lauf(von, bis, zeile);
    const naechste = Math.min(...kanten.map((k) => (k <= von ? von - k : k >= bis ? k - bis : 0)), Infinity);
    pruefe(!!g && naechste >= RAND, `Eis ${von}-${bis}: ${g ? "auf Gelaende" : "NICHT auf Gelaende"}, naechstes Wasser ${naechste === Infinity ? "keins" : `${naechste} Kacheln`} (mindestens ${RAND})`);
    const drauf = gegner.filter(([, , v, b]) => v < bis && b > von);
    pruefe(!drauf.length, `Eis ${von}-${bis}: ${drauf.length ? `Gegner auf dem Eis: ${drauf.map((x) => x[0]).join(", ")}` : "kein Gegner darauf"}`);
  }

  for (const [i, e] of (L.KLOOTS ?? []).entries()) {
    const zeile = e.zeile ?? L.BODEN_ZEILE, a = Math.min(e.wurf, e.bis) - 1, b = Math.max(e.wurf, e.bis) + 1;
    const g = lauf(a, b, zeile), naechste = Math.min(...kanten.map((k) => (k <= a ? a - k : k >= b ? k - b : 0)), Infinity);
    pruefe(!!g && naechste >= 2, `Bahn ${i + 1} (${e.wurf} -> ${e.bis}): ${g ? "auf einem Gelaendelauf" : "NICHT auf einem Lauf"}, Wasser ${naechste === Infinity ? "keins" : `${naechste} Kacheln`} entfernt`);
    const dauer = klootWurfDauer(e);
    pruefe(e.takt >= dauer - 1e-9 && KLOOT_AUSHOLEN >= 0.8, `Bahn ${i + 1}: Takt ${e.takt} s, ein Wurf dauert ${dauer.toFixed(2)} s, ausholen ${KLOOT_AUSHOLEN} s`);
    const drin = gegner.filter(([, , v, w]) => v < b && w > a);
    pruefe(!drin.length, `Bahn ${i + 1}: ${drin.length ? `Gegner in der Bahn: ${drin.map((x) => x[0]).join(", ")}` : "kein Gegner in der Bahn"}`);
    let ok = true, letzt = null;
    for (let t = 0; t < e.takt * 3; t += 1 / 60) {
      const l = klootLage(e, t);
      if (l.phase === "rollt") {
        if (letzt && letzt.phase === "rollt" && letzt.wurfNr === l.wurfNr && (l.tempo > letzt.tempo + 1e-9 || (l.x - letzt.x) * l.richtung < -1e-9)) ok = false;
        if ((l.x - e.wurf) * l.richtung < -1e-9 || (e.bis - l.x) * l.richtung < -1e-9) ok = false;
      }
      if (l.phase === "liegt" && Math.abs(l.x - e.bis) > 1e-9) ok = false;
      letzt = l;
    }
    pruefe(ok, `Bahn ${i + 1}: rollt vom Wurf zum Ziel, wird nie schneller, liegt am Ende still`);
  }
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Eis und Kloot sind fair.");
process.exit(rot ? 1 : 0);
