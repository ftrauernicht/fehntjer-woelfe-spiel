#!/usr/bin/env node
/**
 * Prueft werkzeug/wegwerf-profil.mjs ohne Browser - schnell genug fuer jeden CI-Lauf,
 * unter Windows, Linux und macOS:
 *
 *   node werkzeug/wegwerf-profil-pruefen.mjs
 *
 *   1. Altlasten: Was alt, mit Praefix, ein echter Ordner und nicht belegt ist,
 *      geht weg. Juenger, ohne Praefix, Verweis/Junction, Datei, belegt (Sperre
 *      eines laufenden Prozesses, unter Linux/macOS auch die Befehlszeile)
 *      bleiben. Eine Junction IM alten Ordner wird entfernt, ihr Ziel nicht.
 *   2. wegraeumen() wartet auf das Ende des Prozesses, der im Ordner steht
 *      (unter Windows haelt schon das Arbeitsverzeichnis den Ordner fest).
 *   3. Prozessende mit process.exit: Der exit-Handler beendet den noch
 *      laufenden Prozess und loescht den Ordner.
 *   4. Hart beendet (SIGKILL / taskkill /F): Der Ordner bleibt, die naechste
 *      Altlastenrunde nimmt ihn mit.
 *
 * Statt eines Browsers stehen hier kleine Node- bzw. PowerShell-Prozesse; das
 * Zusammenspiel mit Chrome selbst zeigen die Pruefungen, die Chrome starten.
 * Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import { basename, join } from "node:path";
import { altlastenFinden, altlastenWegraeumen, wegwerfProfil } from "./wegwerf-profil.mjs";

const WINDOWS = process.platform === "win32";
let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const DREI_STUNDEN = 3 * 60 * 60 * 1000;
const altMachen = (p) => { const t = new Date(Date.now() - DREI_STUNDEN); utimesSync(p, t, t); };
const ordner = (p, mitDatei = true) => { mkdirSync(p, { recursive: true }); if (mitDatei) writeFileSync(join(p, "inhalt.txt"), "x"); return p; };
const verweis = (ziel, pfad) => symlinkSync(ziel, pfad, WINDOWS ? "junction" : "dir");
const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (f) { return f.code === "EPERM"; } };
const ende = (kind) => new Promise((r) => { if (kind.exitCode !== null || kind.signalCode !== null) r(); else kind.once("exit", r); });
/** Ein Node-Prozess, der nur wartet; `args` landen in seiner Befehlszeile. */
const warter = (args = [], wahl = {}) => spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)", ...args], { stdio: "ignore", ...wahl });

const kinder = [];
try {
  // --- 1. Altlasten ------------------------------------------------------------------
  abschnitt("1. Altlasten");
  // Ein eigener Grundordner: Die Faelle hier liegen nicht direkt in tmpdir() und stoeren niemanden.
  const basis = wegwerfProfil("wegwerf-pruefen").pfad;
  const p = (n) => join(basis, n);
  const ziel1 = ordner(p("ziel-aussen")), ziel2 = ordner(p("ziel-innen"));
  altMachen(ordner(p("wolf-alt-1")));
  ordner(p("wolf-alt-1/unter"));
  altMachen(p("wolf-alt-1"));
  ordner(p("wolf-jung-1"));
  altMachen(ordner(p("andere-alt")));
  altMachen(ordner(p("wolf-a.b")));
  writeFileSync(p("wolf-datei"), "x"); altMachen(p("wolf-datei"));
  verweis(ziel1, p("wolf-verweis-1"));
  ordner(p("wolf-alt-2")); verweis(ziel2, p("wolf-alt-2/drin")); altMachen(p("wolf-alt-2"));

  // Belegt: ein laufender Prozess haelt die Sperre wie ein Browser.
  ordner(p("wolf-belegt-1"));
  if (WINDOWS) {
    // Wie Chrome: "lockfile" offen, ohne dass andere es zum Schreiben oeffnen duerfen.
    const sperre = p("wolf-belegt-1/lockfile").replace(/'/g, "''");
    const k = spawn("powershell", ["-NoProfile", "-Command",
      `$f = [System.IO.File]::Open('${sperre}', 'OpenOrCreate', 'ReadWrite', 'None'); Start-Sleep 120`], { stdio: "ignore" });
    kinder.push(k);
    let gesperrt = false;
    for (let i = 0; i < 100 && !gesperrt; i++) {
      await schlaf(100);
      try { closeSync(openSync(p("wolf-belegt-1/lockfile"), "r+")); } catch (f) { gesperrt = f.code === "EBUSY" || f.code === "EPERM"; }
    }
    pruefe(gesperrt, "Sperrdatei wird gehalten (Vorbereitung)");
  } else {
    // Wie Chrome unter Linux: SingletonLock -> "<rechner>-<pid>" eines lebenden Prozesses.
    const k = warter(); kinder.push(k);
    symlinkSync(`${hostname()}-${k.pid}`, p("wolf-belegt-1/SingletonLock"));
    // Nur ueber die Befehlszeile erkennbar (ohne Sperre).
    ordner(p("wolf-belegt-2"));
    kinder.push(warter([p("wolf-belegt-2")]));
    // Eine Sperre, deren Prozess nicht mehr lebt, haelt nichts fest.
    const tot = warter(); await schlaf(200); tot.kill("SIGKILL"); await ende(tot);
    ordner(p("wolf-alt-3")); symlinkSync(`${hostname()}-${tot.pid}`, p("wolf-alt-3/SingletonLock"));
    altMachen(p("wolf-belegt-2")); altMachen(p("wolf-alt-3"));
    await schlaf(300);   // bis der Warter in der Prozessliste steht
  }
  altMachen(p("wolf-belegt-1"));

  const f = altlastenFinden({ basis });
  const namen = (l) => l.map((x) => basename(x)).sort().join(",");
  const erwartetAlt = WINDOWS ? "wolf-alt-1,wolf-alt-2" : "wolf-alt-1,wolf-alt-2,wolf-alt-3";
  const erwartetBelegt = WINDOWS ? "wolf-belegt-1" : "wolf-belegt-1,wolf-belegt-2";
  pruefe(namen(f.alt) === erwartetAlt, `als Altlast erkannt: ${namen(f.alt)}`);
  pruefe(namen(f.belegt) === erwartetBelegt, `belegt, bleibt: ${namen(f.belegt)}`);
  pruefe(f.jung === 1, `juenger als zwei Stunden, bleibt: ${f.jung}`);
  pruefe(namen(altlastenFinden({ basis, nur: "wolf-alt-1" }).alt) === "wolf-alt-1", "--nur grenzt auf ein Praefix ein");
  let abgelehnt = false;
  try { altlastenFinden({ basis, nur: "andere" }); } catch { abgelehnt = true; }
  pruefe(abgelehnt, "--nur ohne wolf- wird abgelehnt");
  pruefe(altlastenFinden({ basis, alterMs: 10 * DREI_STUNDEN }).alt.length === 0, "mit groesserem Alter keine Altlast");

  const e = await altlastenWegraeumen({ basis });
  pruefe(namen(e.geloescht) === erwartetAlt && !e.gescheitert.length, `geloescht: ${namen(e.geloescht)}`);
  pruefe(!existsSync(p("wolf-alt-1")) && !existsSync(p("wolf-alt-2")), "alte Ordner sind weg");
  pruefe(existsSync(p("wolf-jung-1/inhalt.txt")) && existsSync(p("wolf-belegt-1")), "junger und belegter Ordner bleiben");
  pruefe(existsSync(p("andere-alt/inhalt.txt")) && existsSync(p("wolf-a.b/inhalt.txt")) && existsSync(p("wolf-datei")),
    "ohne Praefix, mit fremdem Zeichen im Namen, Datei: bleiben");
  pruefe(existsSync(p("wolf-verweis-1")) && existsSync(join(ziel1, "inhalt.txt")), "Verweis bleibt, sein Ziel auch");
  pruefe(existsSync(join(ziel2, "inhalt.txt")), "Verweis im alten Ordner: entfernt, sein Ziel nicht angefasst");

  // --- 2. wegraeumen() wartet auf den Prozess ---------------------------------------
  abschnitt("2. Wegraeumen nach dem Ende des Prozesses");
  {
    const pr = wegwerfProfil("wegwerf-pruefen-kind");
    const k = warter([], { cwd: pr.pfad }); pr.mitBrowser(k); kinder.push(k);
    writeFileSync(join(pr.pfad, "datei"), "x");
    await schlaf(300);
    k.kill();
    const t0 = Date.now();
    const weg = await pr.wegraeumen();
    pruefe(weg && !existsSync(pr.pfad), `Ordner weg, nachdem der Prozess endete (${Date.now() - t0} ms)`);
    pruefe((await pr.wegraeumen()) === true, "zweites wegraeumen() schadet nicht");
  }

  // --- 3. und 4. In einem eigenen Prozess ----------------------------------------------
  const hilfe = new URL("./wegwerf-profil.mjs", import.meta.url).href;
  /** Ein Kindprozess legt ein Profil an, startet darin einen Warter und meldet beides. */
  const unterlauf = (danach) => {
    const code = `
      import { spawn } from "node:child_process";
      import { wegwerfProfil } from ${JSON.stringify(hilfe)};
      const pr = wegwerfProfil("wegwerf-pruefen-lauf");
      const k = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { cwd: pr.pfad, stdio: "ignore" });
      pr.mitBrowser(k);
      setTimeout(() => { console.log(JSON.stringify({ pfad: pr.pfad, pid: k.pid })); ${danach} }, 300);`;
    const kind = spawn(process.execPath, ["--input-type=module", "-e", code], { stdio: ["ignore", "pipe", "inherit"] });
    kinder.push(kind);
    return new Promise((r, f) => {
      let aus = "";
      kind.stdout.on("data", (b) => {
        aus += b;
        const z = aus.split("\n")[0];
        if (aus.includes("\n")) { try { r({ kind, ...JSON.parse(z) }); } catch (x) { f(x); } }
      });
      kind.once("exit", () => { if (!aus.includes("\n")) f(new Error(`Unterlauf endete ohne Meldung: ${aus}`)); });
    });
  };

  abschnitt("3. Prozessende mit process.exit");
  {
    const u = await unterlauf("process.exit(0);");
    await ende(u.kind);
    // Unter Linux kann der beendete Prozess einen Moment als Zombie stehen, bis ihn init abholt.
    for (let i = 0; i < 50 && lebt(u.pid); i++) await schlaf(100);
    pruefe(!existsSync(u.pfad), "exit-Handler hat den Ordner geloescht");
    pruefe(!lebt(u.pid), "und den noch laufenden Prozess darin beendet");
  }

  abschnitt("4. Hart beendet");
  {
    const u = await unterlauf("");
    if (WINDOWS) spawn("taskkill", ["/PID", String(u.kind.pid), "/T", "/F"], { stdio: "ignore" });
    else { u.kind.kill("SIGKILL"); try { process.kill(u.pid, "SIGKILL"); } catch { /* schon weg */ } }
    await ende(u.kind);
    for (let i = 0; i < 50 && lebt(u.pid); i++) await schlaf(100);
    pruefe(existsSync(u.pfad), "nach hartem Ende bleibt der Ordner liegen (kein Handler lief)");
    const nur = basename(u.pfad);
    pruefe(altlastenFinden({ nur }).jung === 1, "beim naechsten Start: mit zwei Stunden noch zu jung");
    const r = await altlastenWegraeumen({ nur, alterMs: 0 });
    pruefe(r.geloescht.length === 1 && !existsSync(u.pfad), "mit kleinerem Alter (hier 0) weggeraeumt");
  }
} catch (f) {
  rot++;
  console.error(f);
} finally {
  for (const k of kinder) { try { k.kill("SIGKILL"); } catch { /* weg */ } }
}

console.log(`\n${gruen} gruen, ${rot} rot`);
// Ueber exitCode statt process.exit(): erst wenn die Warter weg sind, laeuft der exit-Handler
// mit freien Dateien. Er loescht auch den Grundordner aus Abschnitt 1.
process.exitCode = rot ? 1 : 0;
