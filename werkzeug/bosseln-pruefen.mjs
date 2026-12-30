#!/usr/bin/env node
/**
 * SIND EIS UND KUGEL FAIR? - ohne Browser, aus den Leveldaten (ADR 0090).
 *
 * Aufruf: node werkzeug/bosseln-pruefen.mjs     (laeuft in `npm run level:pruefen` mit)
 *
 * Fuer jedes Level mit EIS oder WUERFE (Saison und Testbuehnen):
 *
 *   1. Eis liegt auf Gelaende und endet mindestens RAND Kacheln vor jedem
 *      Wasser: Der Rutschweg aus vollem Lauf (werte.ts) passt dazwischen, mit
 *      einer Kachel Luft. Wer auf Eis ausrutscht, rutscht auf festen Boden.
 *   2. Kein Fuchs und kein Keiler hat sein Revier auf Eis.
 *   3. Jede Kugelbahn liegt ganz auf einem Gelaendelauf ihrer Zeile, ohne
 *      Wasser, und haelt zwei Kacheln Abstand zu jeder Wasserkante.
 *   4. Der Takt einer Bahn laesst Ausholen, Rollen und Liegen ganz zu: Es
 *      rollt immer nur eine Kugel, und das Ausholen ist nie kuerzer als
 *      0,8 s - so lange sieht man sie kommen.
 *   5. Kein Gegner hat sein Revier in einer Kugelbahn: Die Kugel rollte
 *      sonst durch ihn hindurch, und ein Kind laese Fuchs und Kugel als eines.
 *   6. In Schritten von 1/60 s nachgerechnet: Die Kugel startet am Wurf, wird
 *      nie schneller, bleibt bei `bis` liegen und springt nie zurueck.
 *   7. Keine Kugel rollt ueber eine Querstrasse (QUERUNGEN), und kein Eis
 *      liegt naeher als RAND an einer: Wer ausrutscht, rutscht nicht vor ein
 *      Auto. Wer am Bordstein hinter einem Werfer wartet, steht dort, wo
 *      keine Kugel hinkommt.
 *   8. Mit der Auto-Rechnung aus logik/dorf.ts nachgespielt: Wer am
 *      Zebrastreifen wartet, fuer den haelt das Auto - und solange rollt an
 *      der Bahn davor keine Kugel. Ohne Wartenden wirft der Werfer wieder.
 *
 * Exit 0 gruen, 1 rot.
 */
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { wurfLage, wurfDauer, wurfFaelltAus, strasseDerBahn, AN_DER_STRASSE } from "../src/logik/bosseln.ts";
import { autoSchritt, dorfStart, STRASSE_BREIT, WARTEN_BIS } from "../src/logik/dorf.ts";
import { BOSSEL_RADIUS } from "../src/logik/werte.ts";
import { BREMSUNG, EIS_BREMSE, KACHEL, BOSSEL_AUSHOLEN, RENN_TEMPO } from "../src/logik/werte.ts";

/** Rutschweg aus vollem Lauf auf Eis, in Kacheln, plus eine Kachel Luft. */
const RUTSCH = RENN_TEMPO * RENN_TEMPO / (2 * BREMSUNG * EIS_BREMSE) / KACHEL;
const RAND = Math.ceil(RUTSCH + 1);

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

for (const { name, daten: L } of ALLE_LEVEL) {
  if (!L.EIS?.length && !L.WUERFE?.length) continue;
  const strassen = (L.QUERUNGEN ?? []).map((q) => [q.x, q.x + STRASSE_BREIT]);
  console.log(`Eis und Kugel in "${name}" (Rutschweg ${RUTSCH.toFixed(1)} Kacheln, Rand ${RAND}):`);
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

  for (const [i, e] of (L.WUERFE ?? []).entries()) {
    const zeile = e.zeile ?? L.BODEN_ZEILE, a = Math.min(e.wurf, e.bis) - 1, b = Math.max(e.wurf, e.bis) + 1;
    const g = lauf(a, b, zeile), naechste = Math.min(...kanten.map((k) => (k <= a ? a - k : k >= b ? k - b : 0)), Infinity);
    pruefe(!!g && naechste >= 2, `Bahn ${i + 1} (${e.wurf} -> ${e.bis}): ${g ? "auf einem Gelaendelauf" : "NICHT auf einem Lauf"}, Wasser ${naechste === Infinity ? "keins" : `${naechste} Kacheln`} entfernt`);
    const dauer = wurfDauer(e);
    pruefe(e.takt >= dauer - 1e-9 && BOSSEL_AUSHOLEN >= 0.8, `Bahn ${i + 1}: Takt ${e.takt} s, ein Wurf dauert ${dauer.toFixed(2)} s, ausholen ${BOSSEL_AUSHOLEN} s`);
    const drin = gegner.filter(([, , v, w]) => v < b && w > a);
    pruefe(!drin.length, `Bahn ${i + 1}: ${drin.length ? `Gegner in der Bahn: ${drin.map((x) => x[0]).join(", ")}` : "kein Gegner in der Bahn"}`);
    let ok = true, letzt = null;
    for (let t = 0; t < e.takt * 3; t += 1 / 60) {
      const l = wurfLage(e, t);
      if (l.phase === "rollt") {
        if (letzt && letzt.phase === "rollt" && letzt.wurfNr === l.wurfNr && (l.tempo > letzt.tempo + 1e-9 || (l.x - letzt.x) * l.richtung < -1e-9)) ok = false;
        if ((l.x - e.wurf) * l.richtung < -1e-9 || (e.bis - l.x) * l.richtung < -1e-9) ok = false;
      }
      if (l.phase === "liegt" && Math.abs(l.x - e.bis) > 1e-9) ok = false;
      letzt = l;
    }
    pruefe(ok, `Bahn ${i + 1}: rollt vom Wurf zum Ziel, wird nie schneller, liegt am Ende still`);
    const quer = strassen.filter(([v, w]) => v < b && w > a);
    pruefe(!quer.length, `Bahn ${i + 1}: ${quer.length ? `rollt ueber die Strasse bei ${quer.map((q) => q[0]).join(", ")}` : "rollt ueber keine Strasse"}`);

    const s = strasseDerBahn(e, L.QUERUNGEN ?? []);
    if (s < 0) continue;
    const q = L.QUERUNGEN[s], r = e.bis >= e.wurf ? 1 : -1;
    // Der Bordstein-Streifen, in dem das Auto fuer einen Wartenden haelt: Dort darf die Kugel nie hin.
    const warten = r < 0 ? [q.x - WARTEN_BIS, q.x] : [q.x + STRASSE_BREIT, q.x + STRASSE_BREIT + WARTEN_BIS];
    const reicht = r < 0 ? e.wurf + BOSSEL_RADIUS + 0.28 : e.wurf - BOSSEL_RADIUS - 0.28;
    pruefe(r < 0 ? warten[0] >= reicht : warten[1] <= reicht,
      `Bahn ${i + 1}: Wer am Bordstein der Strasse ${q.x} wartet (${warten[0].toFixed(1)}-${warten[1].toFixed(1)}), ist hinter dem Abwurf sicher`);
    // Nachgespielt: erst wartet niemand, dann einer am Bordstein, dann geht er hinueber.
    const auto = dorfStart({ QUERUNGEN: [q] }).autos[0], mitte = (warten[0] + warten[1]) / 2, dt = 1 / 60;
    let aus = -1, vorher = null, wuerfeDanach = 0, wurfBeimHalten = 0, gehalten = 0;
    const lang = q.takt ?? 5.2;
    for (let t = 0; t < 6 * lang; t += dt) {
      const wartet = t >= 2 * lang && t < 4 * lang, wolf = wartet ? mitte : -999;
      autoSchritt(auto, q, dt, wolf, wartet);
      const l = wurfLage(e, t);
      if (wurfFaelltAus(l, auto)) aus = l.wurfNr;
      // Ein Wurf geht los: Die Kugel rollt, im Bild davor noch nicht.
      const los = l.phase === "rollt" && aus !== l.wurfNr && !(vorher?.phase === "rollt" && vorher.wurfNr === l.wurfNr);
      if (los && auto.haelt) wurfBeimHalten++;
      if (los && t >= 4 * lang + 1) wuerfeDanach++;
      if (wartet && auto.haelt) gehalten += dt;
      vorher = l;
    }
    pruefe(gehalten > lang * 0.5 && wurfBeimHalten === 0,
      `Bahn ${i + 1}: Wer am Zebrastreifen wartet, fuer den haelt das Auto (${gehalten.toFixed(1)} s), und solange geht kein Wurf los`);
    pruefe(wuerfeDanach > 0, `Bahn ${i + 1}: Ist er hinueber, wird wieder geworfen (${wuerfeDanach} Wuerfe danach)`);
    pruefe(AN_DER_STRASSE >= Math.abs(r < 0 ? q.x - e.wurf : e.wurf - q.x - STRASSE_BREIT),
      `Bahn ${i + 1}: Der Werfer steht an der Strasse (${Math.abs(r < 0 ? q.x - e.wurf : e.wurf - q.x - STRASSE_BREIT).toFixed(1)} Kacheln, hoechstens ${AN_DER_STRASSE})`);
  }

  for (const [v, w] of strassen) {
    const eis = (L.EIS ?? []).filter(([a, b]) => a < w + RAND && b > v - RAND);
    pruefe(!eis.length, `Strasse ${v}: ${eis.length ? `Eis naeher als ${RAND} Kacheln: ${eis.map((x) => x.join("-")).join(", ")}` : `kein Eis naeher als ${RAND} Kacheln`}`);
  }
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Eis und Kugel sind fair.");
process.exit(rot ? 1 : 0);
