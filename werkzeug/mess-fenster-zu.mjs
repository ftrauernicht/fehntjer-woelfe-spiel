#!/usr/bin/env node
/**
 * ALLE MESSFENSTER SCHLIESSEN - und die Profilordner dazu.
 *
 * Notbremse fuer den Fall, dass ein Treiber hart abgebrochen wurde und
 * seine Chrome-Instanzen stehengeblieben sind. Trifft NUR Instanzen mit
 * einem Profil namens wolf-probe-* und laesst das eigene Chrome in Ruhe.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Eine Zeile je Befehl - eine umgebrochene Pipe ist in PowerShell ein
// Syntaxfehler ("Ein leeres Pipeelement ist nicht zulaessig").
const ps = [
  "$p = @(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\""
    + " | Where-Object { $_.CommandLine -like '*wolf-probe-*' })",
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
  if (!n.startsWith("wolf-probe-")) continue;
  try { rmSync(join(tmpdir(), n), { recursive: true, force: true }); ordner++; }
  catch { /* laeuft noch, beim naechsten Mal */ }
}
console.log(`${ordner} Profilordner geloescht.`);
