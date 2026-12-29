#!/usr/bin/env node
/**
 * ALLE MESSFENSTER SCHLIESSEN - und die Profilordner dazu.
 *
 * Notbremse fuer den Fall, dass ein Treiber hart abgebrochen wurde und
 * seine Chrome-Instanzen stehengeblieben sind. Trifft NUR Instanzen mit
 * einem Profil namens wolf-probe-* und laesst das eigene Chrome in Ruhe.
 */
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ordnerSofortLoeschen } from "./wegwerf-profil.mjs";

/**
 * NUR DIE EIGENEN - wenn mehrere Arbeitsstraenge gleichzeitig messen.
 *
 * Ohne Angabe schliesst das Werkzeug ALLE Messfenster, auch die eines
 * anderen Arbeitszweigs mitten in dessen Messung. Mit `--ports 9410-9419` (oder
 * einer Liste `--ports 9410,9411`) nur die mit diesen Debug-Ports. Das
 * Profil eines Messfensters heisst wolf-probe-<port>-..., daran werden sie
 * erkannt.
 */
const iP = process.argv.indexOf("--ports");
const PORTS = iP < 0 ? null : (() => {
  const t = String(process.argv[iP + 1] ?? "");
  const m = t.match(/^(\d+)-(\d+)$/);
  if (m) { const a = []; for (let p = +m[1]; p <= +m[2]; p++) a.push(p); return a; }
  return t.split(",").map(Number).filter((n) => n > 0);
})();
if (PORTS && !PORTS.length) { console.error("--ports ohne gueltige Ports"); process.exit(2); }
const muster = PORTS ? PORTS.map((p) => `wolf-probe-${p}-`) : ["wolf-probe-"];

// Eine Zeile je Befehl - eine umgebrochene Pipe ist in PowerShell ein
// Syntaxfehler ("Ein leeres Pipeelement ist nicht zulaessig").
const ps = [
  "$p = @(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\""
    + " | Where-Object { $c = $_.CommandLine; "
    + muster.map((m) => `$c -like '*${m}*'`).join(" -or ") + " })",
  "$p.Count",
  "$p | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }",
].join("; ");

let zahl = "0";
try {
  zahl = execFileSync("powershell", ["-NoProfile", "-Command", ps],
                      { encoding: "utf8" }).trim().split(/\s+/)[0] ?? "0";
} catch (f) { console.error(`Konnte nicht nachsehen: ${f.message}`); }
console.log(`${zahl} Chrome-Prozesse aus Messlaeufen beendet.`);

let ordner = 0;
for (const n of readdirSync(tmpdir())) {
  if (!muster.some((m) => n.startsWith(m))) continue;
  // Gerade beendetes Chrome haelt seine Dateien noch einen Moment (unter Last auch mehr als
  // fuenf Sekunden, gemessen am 29.12.2026): mit Wiederholungen loeschen.
  if (ordnerSofortLoeschen(join(tmpdir(), n), 20_000)) ordner++;
}
console.log(`${ordner} Profilordner geloescht.`);
