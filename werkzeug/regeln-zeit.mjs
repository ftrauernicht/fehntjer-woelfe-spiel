#!/usr/bin/env node
/**
 * WIE LANGE BRAUCHEN DIE REGELN DES LEVELMAKERS? - im Browser, CPU gebremst (ADR 0094).
 *
 * Aufruf (Entwicklungsserver mit eigenem Port):
 *   SPIEL_URL=http://localhost:5342/ node werkzeug/regeln-zeit.mjs [--port 9273] [--bremse 6] [--grenze 50]
 *
 * Der Levelmaker prueft beim Bauen im Browser: bauplanLesen (der strenge Leser)
 * und marktRegeln (Regeln, Auflage, Erreichbarkeit). Das muss auf einem alten
 * Tablet so schnell gehen, dass niemand wartet. Gemessen wird am dichtesten
 * Level, das der Levelmaker zulaesst (bauplan-beispiele.mjs: 450 Kacheln), bei
 * gebremster CPU (Chrome-Emulation, wie im Leistungsreiter der Entwicklertools).
 *
 * Ausgegeben werden der erste Lauf (kalt, mit Uebersetzen) und der Median aus
 * 15 weiteren. Rot, wenn der Median ueber --grenze Millisekunden liegt.
 *
 * Exit 0 gruen, 1 rot.
 */
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { dichterBauplan } from "./bauplan-beispiele.mjs";

const schalter = (n, vor) => { const i = process.argv.indexOf(n); return i < 0 ? vor : Number(process.argv[i + 1] ?? vor); };
const PORT = schalter("--port", 9273), BREMSE = schalter("--bremse", 6), GRENZE = schalter("--grenze", 50);

const { werten, schliessen, ws } = await messChrome({ level: null, port: PORT });
let m;
try {
  ws.send(JSON.stringify({ id: 99999, method: "Emulation.setCPUThrottlingRate", params: { rate: BREMSE } }));
  m = await werten(`(async () => {
    const { bauplanLesen } = await import("/logik/bauplan.ts");
    const { marktRegeln } = await import("/logik/bauregeln.ts");
    const teile = (await (await fetch("/kulisse-teile.json")).json()).teile;
    const text = JSON.stringify(${jsWert(dichterBauplan())});
    const lauf = () => {
      const t0 = performance.now();
      const r = bauplanLesen(text);
      const t1 = performance.now();
      if (!r.ok) throw new Error("Bauplan abgelehnt: " + JSON.stringify(r.fehler));
      const befunde = marktRegeln(r.bauplan, teile);
      const t2 = performance.now();
      return { lesen: t1 - t0, regeln: t2 - t1, rot: befunde.filter((b) => !b.ok && b.stufe === "regel").length };
    };
    const erst = lauf();
    const reihe = [];
    for (let i = 0; i < 15; i++) reihe.push(lauf());
    const median = (f) => reihe.map(f).sort((a, b) => a - b)[7];
    return { erst, lesen: median((r) => r.lesen), regeln: median((r) => r.regeln), summe: median((r) => r.lesen + r.regeln),
             rot: erst.rot, zeichen: text.length };
  })()`);
} finally {
  await schliessen();
}
const f = (n) => n.toFixed(1);
console.log(`Dichtes Level, 450 Kacheln (${m.zeichen} Zeichen), CPU ${BREMSE}x gebremst:`);
console.log(`  erster Lauf: lesen ${f(m.erst.lesen)} ms + Regeln ${f(m.erst.regeln)} ms = ${f(m.erst.lesen + m.erst.regeln)} ms`);
console.log(`  Median aus 15: lesen ${f(m.lesen)} ms + Regeln ${f(m.regeln)} ms = ${f(m.summe)} ms`);
const ok = m.summe <= GRENZE && m.rot === 0;
console.log(ok ? `GRUEN: unter ${GRENZE} ms.` : `ROT: ${m.rot ? `${m.rot} rote Befunde im Beispiel` : `ueber ${GRENZE} ms`}.`);
process.exit(ok ? 0 : 1);
