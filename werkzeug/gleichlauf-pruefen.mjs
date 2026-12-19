#!/usr/bin/env node
/**
 * GLEICHLAUF - ist derselbe Lauf wirklich derselbe Lauf?
 *
 * Aufruf:
 *   node werkzeug/gleichlauf-pruefen.mjs [szene] [--laeufe 3] [--start 2]
 *        [--sekunden 40] [--startwert 7] [--port 9370] [--sichtbar]
 *        [--ohne-ankuendigung]
 *
 * Alles, was der Lerner tut, steht auf dieser einen Annahme: Gleiche Tasten
 * ab gleichem Anfang ergeben den gleichen Lauf. Ohne sie ist ein Archiv
 * wertlos - ein gespeicherter Weg fuehrte beim naechsten Mal woanders hin -
 * und jeder Vergleich vorher/nachher misst Rauschen.
 *
 * Darum wird hier nicht nur verglichen, wo der Wolf ankommt, sondern alle
 * 60 Bilder eine Pruefsumme ueber die GANZE Welt: Wolf, Fuechse, Keiler,
 * Baelle, Kahn, Klappe, Uhr, Zufall. Die erste abweichende Summe sagt, ab
 * wann zwei Laeufe auseinandergehen.
 *
 * Der Lauf ist VERWUNDBAR, denn genau dort lag bisher der Zufall: ob ein
 * Fuchs flach schiesst oder flankt. Eine Pruefung ohne Gegnertreffer
 * beweist dafuer nichts - darum meldet sie, wie viele Treffer es gab.
 *
 * `--ohne-ankuendigung` faehrt den alten Weg: Neustart, dann warten, bis
 * der Wolf da ist, dann losfahren - waehrenddessen tickt die
 * Browserschleife. Damit laesst sich zeigen, was vorher rauschte.
 */
import { readFileSync, existsSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const ARG = process.argv.slice(2);
const pos = [];
for (let i = 0; i < ARG.length; i++) {
  if (ARG[i].startsWith("--")) {
    if (!["--sichtbar", "--ohne-ankuendigung"].includes(ARG[i])) i++;
  } else pos.push(ARG[i]);
}
const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const LEVEL = pos[0] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
const LAEUFE = Number(schalter("--laeufe", 3));
const START = Number(schalter("--start", 2));
const SEKUNDEN = Number(schalter("--sekunden", 40));
const STARTWERT = Number(schalter("--startwert", 7));
const PORT = Number(schalter("--port", 9370));
const SICHTBAR = process.argv.includes("--sichtbar");
const ANKUENDIGEN = !process.argv.includes("--ohne-ankuendigung");

// Die Marken des besten bekannten Durchlaufs - sie fuehren am weitesten in
// das Level und damit an die meisten Gegner. Ohne sie: nur rechts halten.
const stand = `probe/${SZENE}-durchlauf.json`;
const marken = existsSync(stand)
  ? (JSON.parse(readFileSync(stand, "utf8")).bestes?.marken ?? []) : [];

console.log(`Gleichlauf ${SZENE}: ${LAEUFE} Laeufe ab Kachel ${START}, `
  + `${SEKUNDEN} s, ${marken.length} Marken, verwundbar, `
  + (ANKUENDIGEN ? `Startwert ${STARTWERT}` : "OHNE Ankuendigung (alter Weg)"));

const { werten, schliessen } = await messChrome({ level: LEVEL, port: PORT, sichtbar: SICHTBAR });
const laeufe = [];
try {
  for (let n = 1; n <= LAEUFE; n++) {
    const e = await werten(`(async () => {
      const hol = () => globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
      const s = hol();
      ${ANKUENDIGEN ? `s.messungAnkuendigen(${STARTWERT});` : ""}
      s.pruefsummenAlle(60);
      s.scene.restart();
      for (let i = 0; i < 200; i++) {
        await new Promise(r => setTimeout(r, 20));
        const t = hol();
        if (t && t.wolf && t.wolf.body) break;
      }
      const s2 = hol();
      if (!s2 || !s2.wolf || !s2.wolf.body) throw new Error("Szene kam nach 4 s nicht hoch");
      ${ANKUENDIGEN ? "" : "await new Promise(r => setTimeout(r, 150 + Math.random() * 200));"}
      return await s2.botLauf(${START}, ${JSON.stringify(marken)}, ${SEKUNDEN});
    })()`, 300_000);
    const p = e.pruefsummen ?? [];
    console.log(`  Lauf ${n}: ${String(e.ende).padEnd(9)} weitestens ${e.weitestens}, `
      + `${e.treffer} Treffer, ${p.length} Pruefsummen, letzte ${p[p.length - 1] ?? "-"}`);
    laeufe.push(e);
  }
} finally {
  await schliessen();
}

const a = laeufe[0].pruefsummen ?? [];
let gleich = true;
for (let n = 1; n < laeufe.length; n++) {
  const b = laeufe[n].pruefsummen ?? [];
  const bis = Math.max(a.length, b.length);
  let ab = -1;
  for (let i = 0; i < bis; i++) if (a[i] !== b[i]) { ab = i; break; }
  if (ab >= 0) {
    gleich = false;
    console.log(`  Lauf ${n + 1} weicht von Lauf 1 ab ab Pruefsumme ${ab + 1} `
      + `(nach ${((ab + 1) * 60 / 60).toFixed(0)} s Spielzeit).`);
  }
}
const treffer = laeufe.reduce((s, e) => s + (e.treffer ?? 0), 0);
console.log(gleich
  ? `GLEICH: alle ${LAEUFE} Laeufe identisch, ${a.length} Pruefsummen je Lauf.`
  : "UNGLEICH: Die Laeufe gehen auseinander.");
if (!treffer) console.log("ACHTUNG: kein einziger Gegnertreffer - ueber Gegnerstellen sagt "
  + "diese Pruefung nichts. Laenger fahren oder anderen Start waehlen.");
process.exit(gleich ? 0 : 1);
