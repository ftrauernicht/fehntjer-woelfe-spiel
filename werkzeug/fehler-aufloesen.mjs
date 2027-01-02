#!/usr/bin/env node
/**
 * FEHLERSTELLE AUFLOESEN (ADR 0088): aus "index-Ab12.js:1:84213" wird
 * "src/spiel/wolf-look.ts:79 in karteLaden".
 *
 *   node werkzeug/fehler-aufloesen.mjs "<Fehlercode oder Stellen>" [--karten <ordner>] [--json]
 *
 * Nimmt alles, was "<datei>.js:<zeile>:<spalte>" enthaelt: den Fehlercode unter
 * "Noch mal versuchen" (abfotografiert oder abgeschrieben), die Felder `stelle`
 * und `stapel` aus GET /fehler/uebersicht, oder einzelne Stellen. Jede Stelle
 * wird mit der Quellkarte desselben Baus aufgeloest.
 *
 * Die Karten: Vorgabe ausgabe/quellkarten (lokaler Bau, werkzeug/quellkarten-vite.mjs).
 * Fuer den Betrieb das Artefakt "quellkarten-<tag>" des Image-Laufs
 * (images.yml) herunterladen und mit --karten darauf zeigen, oder das Image
 * auspacken (ADR 0108):
 *   c=$(docker create ghcr.io/ftrauernicht/fehntjer-woelfe-quellkarten:<tag> nichts)
 *   docker cp "$c:/assets" karten/assets && docker rm "$c"
 * Der Dateiname im Code traegt einen Fingerabdruck: Passt keine Karte, ist es ein
 * anderer Bau. Im Betrieb zeigt der Leitstand die Stellen schon aufgeloest.
 *
 * Die Lesung selbst steht in server/quellkarten.mjs; der Leitstand nutzt dieselbe.
 * Exit 0: alles aufgeloest; 1: mindestens eine Stelle nicht; 2: falsch aufgerufen.
 */
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { aufloesen as kartenAufloesen, stellenIn } from "../server/quellkarten.mjs";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
export { stellenIn };

/** Loest eine Stelle auf (server/quellkarten.mjs); null-sicher wie bisher, mit Hinweis auf den Ordner. */
export function aufloesen(stelle, kartenOrdner = join(WURZEL, "ausgabe", "quellkarten")) {
  const r = kartenAufloesen(stelle, kartenOrdner);
  return r.fehler && !existsSync(kartenOrdner) ? { ...r, fehler: `${r.fehler} (kein Ordner ${kartenOrdner})` } : r;
}

const selbst = (p) => resolve(p).toLowerCase();
if (process.argv[1] && selbst(fileURLToPath(import.meta.url)) === selbst(process.argv[1])) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--karten");
  const ordner = i >= 0 ? resolve(args[i + 1] ?? "") : join(WURZEL, "ausgabe", "quellkarten");
  const json = args.includes("--json");
  const text = args.filter((a, j) => a !== "--json" && (i < 0 || (j !== i && j !== i + 1))).join(" ");
  const stellen = stellenIn(text);
  if (!stellen.length) {
    console.error("Keine Stelle gefunden. Aufruf: node werkzeug/fehler-aufloesen.mjs \"index-Ab12.js:1:84213\" [--karten <ordner>] [--json]");
    process.exit(2);
  }
  const ergebnis = stellen.map((s) => aufloesen(s, ordner));
  if (json) console.log(JSON.stringify(ergebnis, null, 2));
  else for (const e of ergebnis) {
    const von = `${e.datei}:${e.zeile}:${e.spalte}`;
    if (e.fehler) console.log(`${von}\n  ?  ${e.fehler}`);
    else console.log(`${von}\n  -> ${e.quelle}:${e.quellZeile}:${e.quellSpalte}${e.funktion ? `  in ${e.funktion}` : ""}${e.auszug ? `\n     ${e.auszug}` : ""}`);
  }
  process.exit(ergebnis.some((e) => e.fehler) ? 1 : 0);
}
