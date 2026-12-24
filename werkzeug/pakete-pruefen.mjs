#!/usr/bin/env node
/**
 * PASSEN DIE KULISSENPAKETE ZU DEN LEVELN? (ADR 0056, kunst/kulisse-pakete.mjs)
 *
 * Startet Menue und jedes Level im Entwicklungsserver, so wie ein Kind es
 * startet - also NUR mit den Paketen, die dieses Level laedt - und fragt das
 * Spiel, welche Kulissenteile es beim Aufbau gezeigt hat und ob eines davon
 * in keinem geladenen Paket stak (`kulisseFehlt`, spiel/laden.ts).
 *
 *   SPIEL_URL=http://localhost:5219/ node werkzeug/pakete-pruefen.mjs [--port 9882]
 *
 * Was waehrend des Spiels dazukommt (ein Fuchs, der getroffen wird), prueft
 * die Bestweg-Pruefung: Der Lerner meldet dort jedes fehlende Teil.
 * Exit 1, wenn etwas fehlt. Daneben steht, was ein Paket mitbringt, das das
 * Level beim Aufbau nicht zeigte - Hinweise, wo es schlanker ginge.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { messChrome } from "./mess-chrome.mjs";
import { ALLE_LEVEL, KOOP_LEVEL } from "../src/logik/level-liste.ts";

const arg = (name, vor) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : vor; };
const PORT = Number(arg("--port", 9882));
const URL_SPIEL = process.env.SPIEL_URL ?? "http://localhost:5180/";
const ATLAS = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));
const inPaket = (p) => { try { return Object.keys(JSON.parse(readFileSync(`${ATLAS}kulisse-${p}.json`, "utf8")).frames); } catch { return []; } };

let rot = 0;
for (const level of [null, ...ALLE_LEVEL.map((l) => l.name)]) {
  // Koop-Level gibt es nur zu zweit.
  const url = KOOP_LEVEL.some((l) => l.name === level) ? `${URL_SPIEL}?spieler=2` : URL_SPIEL;
  const b = await messChrome({ url, level, port: PORT });
  try {
    await new Promise((r) => setTimeout(r, 1500));
    const r = await b.werten(`({ fehlt: globalThis.kulisseFehlt ?? null, benutzt: [...(globalThis.kulisseBenutzt ?? [])],
      seiten: messhaken.textures.get("kulisse").source.length })`);
    const pakete = level === null ? ["menue"] : ["menue", "gemein", ...(inPaket(level).length ? [level] : [])];
    const geladen = pakete.flatMap(inPaket);
    const ungenutzt = geladen.filter((n) => !r.benutzt.includes(n));
    const name = level ?? "Menue";
    if (r.fehlt === null) { console.log(`  ${name.padEnd(11)} ROT: keine Meldung - laeuft der Entwicklungsbau?`); rot++; continue; }
    if (r.fehlt.length) rot++;
    console.log(`  ${name.padEnd(11)} ${r.fehlt.length ? "ROT  " : "gruen"}  ${pakete.join("+")} (${r.seiten} Seiten), `
      + `${r.benutzt.length} Teile gezeigt${r.fehlt.length ? `, FEHLT: ${r.fehlt.join(", ")}` : ""}`);
    if (ungenutzt.length) console.log(`              beim Aufbau nicht gezeigt: ${ungenutzt.join(" ")}`);
  } finally { b.schliessen(); await new Promise((r) => setTimeout(r, 1500)); }
}
process.exit(rot ? 1 : 0);
