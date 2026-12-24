#!/usr/bin/env node
/**
 * IST DER WIND FAIR? - ohne Browser, aus den Leveldaten (ADR 0051).
 *
 * Aufruf: node werkzeug/wind-pruefen.mjs     (laeuft in `npm run level:pruefen` mit)
 *
 * Fuer jedes Level mit WINDE:
 *
 *   1. Die Ankuendigung dauert mindestens eine Sekunde, die Boee steigt nicht
 *      schneller an, als WIND_STEIGT sagt, und die Kraft kommt nie vor dem
 *      Zeichen (in Schritten von 1/60 s nachgerechnet).
 *   2. Vor jeder Strecke ueber Wasser steht eine Fahne, die ihren Wind zeigt
 *      (FAHNEN, hoechstens WIND_VORLAUF Kacheln davor oder in den ersten vier).
 *   3. Warten geht immer: Jede Wasserluecke, ueber die man MUSS, ist bei Flaute
 *      zu schaffen - hoechstens 5 Kacheln von Tritt zu Tritt. In einer Strecke
 *      mit Gegenwind auch dann noch, wenn man mitten in die Boee springt.
 *      Tritte sind Gelaende, Einwegboeden nah am Wasser und Boote (ueber ihren
 *      ganzen Fahrweg).
 *   4. Kein Gegner an einem Windsprung: Kein Revier reicht naeher als zwei
 *      Kacheln an eine Wasserkante in einer Windstrecke.
 *
 * Exit 0 gruen, 1 rot.
 */
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { WIND_STEIGT, WIND_TEMPO, WIND_VORLAUF, windLage } from "../src/logik/wind.ts";

/** Weiteste Pflichtluecke bei Flaute (Kacheln), wie im Entwurf: hoechstens 5 weit. */
const PFLICHT = 5;
/** So viel kuerzer wird ein voller Sprung (0,72 s) mit voller Gegenboee. */
const GEGEN = WIND_TEMPO * 0.72;
/** Der weiteste Sprung ohne Wind (werte.ts: 6,4 Kacheln bei vollem Lauf), mit etwas Luft fuer Menschen. */
const WEIT = 6.4 - 0.4;
/** Tritte ueber dem Wasser zaehlen, wenn sie hoechstens so hoch liegen (Zeile) - hoeher ist ein Umweg nach oben. */
const NAH = 11.5;

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

for (const { name, daten: L } of LEVEL_LISTE) {
  if (!L.WINDE?.length) continue;
  console.log(`Wind in "${name}":`);

  // 1. Takt: Zeichen vor Kraft, sanfter Anstieg.
  for (const [i, e] of L.WINDE.entries()) {
    const takt = e.takt ?? [2.4, 1.2, 1.6];
    let ok = takt[1] >= 1, steil = 0, letzte = 0;
    for (let t = 0; t < 30; t += 1 / 60) {
      const w = windLage(e, t);
      if (w.kraft > 0 && w.zeichen < 0.99 && w.kraft > w.zeichen + 1e-9) ok = false;
      steil = Math.max(steil, (w.kraft - letzte) * 60);
      letzte = w.kraft;
    }
    pruefe(ok && steil <= 1 / WIND_STEIGT + 1e-6, `Strecke ${i + 1} (${e.von}-${e.bis}): ${takt[1]} s Ankuendigung, Kraft nie vor dem Zeichen, Anstieg ${steil.toFixed(1)}/s`);
  }

  // Tritte nah am Wasser: Gelaende, flache Einwegboeden, Boote ueber ihren Fahrweg.
  const tritte = [
    ...L.GELAENDE.map(([v, b]) => [v, b]),
    ...(L.EINWEG ?? []).filter(([, , z]) => z >= NAH).map(([v, b]) => [v, b]),
    ...(L.TRETBOOTE ?? []).map((e) => [e.von, e.bis + 3]),
    ...(L.JOLLEN ?? []).map((e) => [e.von, e.bis + e.breit]),
  ].sort((a, b) => a[0] - b[0]);
  const imWasser = (x) => L.KANAL.some(([v, b]) => x > v && x < b);

  for (const e of L.WINDE) {
    const ueberWasser = L.KANAL.some(([v, b]) => v < e.bis && b > e.von);
    // 2. Eine Fahne davor.
    if (ueberWasser) {
      const f = (L.FAHNEN ?? []).find(([x]) => x >= e.von - WIND_VORLAUF && x <= e.von + 4);
      pruefe(!!f, `Strecke ${e.von}-${e.bis} ueber Wasser: ${f ? `Fahne bei ${f[0]}` : "keine Fahne davor"}`);
    }
    // 3. Luecken zwischen den Tritten.
    let bis = -Infinity, groesste = 0, wo = null;
    for (const [v, b] of tritte) {
      if (b < e.von - 6 || v > e.bis + 6) { bis = Math.max(bis, b); continue; }
      const mitte = (v + bis) / 2;
      if (bis > -Infinity && v - bis > groesste && imWasser(mitte) && mitte >= e.von && mitte <= e.bis) { groesste = v - bis; wo = bis; }
      bis = Math.max(bis, b);
    }
    const gegen = e.richtung !== 1;
    const grenze = gegen ? Math.min(PFLICHT, WEIT - GEGEN) : PFLICHT;
    pruefe(groesste <= grenze + 1e-9, `Strecke ${e.von}-${e.bis}: groesste Wasserluecke ${groesste.toFixed(1)} Kacheln${wo !== null ? ` ab ${wo}` : ""}`
      + ` (erlaubt ${grenze.toFixed(1)}${gegen ? ", auch mitten in der Gegenboee" : ", auch bei Flaute"})`);
    // 4. Kein Gegner an einer Wasserkante in der Strecke.
    const kanten = L.KANAL.flatMap(([v, b]) => [v, b]).filter((x) => x >= e.von && x <= e.bis);
    const nah = [...L.FUECHSE, ...L.KEILER].filter(([, , v, b]) => kanten.some((k) => k > v - 2 && k < b + 2));
    pruefe(!nah.length, `Strecke ${e.von}-${e.bis}: ${nah.length ? `Gegner an der Kante: ${nah.map((g) => g[0]).join(", ")}` : "kein Gegner an einer Wasserkante"}`);
  }
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Der Wind ist fair.");
process.exit(rot ? 1 : 0);
