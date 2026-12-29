#!/usr/bin/env node
/**
 * WEGWERF-ORDNER FUER BROWSERPROFILE - anlegen, nach dem Lauf sicher loeschen,
 * und was frueher liegen blieb, beim naechsten Start wegraeumen.
 *
 * Warum es das an einer Stelle gibt: Jedes Pruef- und Messwerkzeug startet ein
 * eigenes Chrome mit frischem Profil unter os.tmpdir() (je um 76 MB). Geloescht
 * wurde mit rmSync gleich nach kind.kill() oder per setTimeout im exit-Handler.
 * Unter Windows haelt Chrome die Dateien dann noch: rmSync scheitert mit
 * EPERM/EBUSY, der Fehler wurde verschluckt. Ein setTimeout im exit-Handler
 * laeuft nie, und ein hart beendeter Prozess fuehrt gar keinen Handler aus. So
 * lagen am 29.12.2026 knapp 2000 Profile (rund 140 GB) im Temp-Ordner, und die
 * Platte war voll.
 *
 * Darum hier:
 *   - wegwerfProfil(art) legt <tmpdir>/wolf-<art>-XXXXXX an.
 *   - .mitBrowser(kind) merkt sich den Prozess, der den Ordner benutzt.
 *   - .wegraeumen() wartet auf das Ende dieses Prozesses und loescht dann mit
 *     Wiederholungen (der Browser hat Kindprozesse, die einen Moment laenger leben).
 *   - Beim Prozessende (exit) wird alles, was noch da ist, synchron geloescht;
 *     ein noch laufender Browser wird vorher beendet. rmSync wartet zwischen
 *     seinen Wiederholungen nicht (Node 25, gemessen), darum eine eigene Schleife.
 *   - Beim ersten Anlegen im Prozess laufen im Hintergrund die Altlasten weg:
 *     wolf-*-Ordner in tmpdir(), aelter als zwei Stunden, deren Browser nicht
 *     mehr laeuft. Nie etwas ohne das Praefix, nie einem Verweis folgen.
 *
 * Von Hand (z. B. nach einem Absturz):
 *   node werkzeug/wegwerf-profil.mjs [--minuten 120] [--nur wolf-probe-926] [--zeigen]
 *     --minuten  ab welchem Alter ein Ordner als Altlast gilt (Vorgabe 120)
 *     --nur      nur Ordner, deren Name so anfaengt (muss mit wolf- beginnen)
 *     --zeigen   nichts loeschen, nur zaehlen
 */
import { execFileSync, spawnSync } from "node:child_process";
import { closeSync, lstatSync, mkdtempSync, openSync, readdirSync, readlinkSync, rmSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const WINDOWS = process.platform === "win32";
export const PRAEFIX = "wolf-";
/** Nur solche Namen werden je angefasst: Praefix, danach Buchstaben, Ziffern, - und _. */
const NAME = /^wolf-[A-Za-z0-9_-]+$/;
/** Ab diesem Alter (Aenderungszeit des Ordners) gilt ein Ordner als Altlast. */
export const ALTLAST_AB_MS = 2 * 60 * 60 * 1000;
/** Fehler, bei denen sich ein zweiter Versuch lohnt: Datei noch offen, Ordner noch nicht leer. */
const NOCHMAL = new Set(["EBUSY", "EPERM", "EACCES", "ENOTEMPTY", "EMFILE", "ENFILE"]);
/**
 * Sperren, an denen man einen laufenden Browser erkennt.
 * Windows: Chrome haelt "lockfile", Firefox "parent.lock" offen und gesperrt,
 * solange er laeuft; Chrome loescht die Datei beim Schliessen (auch bei hartem
 * Ende, das Schliessen macht dann das System). Linux/macOS: "SingletonLock"
 * (Chrome) und "lock" (Firefox) sind Verweise auf "<rechner>-<pid>" bzw. "<ip>:+<pid>".
 */
const SPERRDATEIEN = ["lockfile", "parent.lock"];
const SPERRVERWEISE = ["SingletonLock", "lock"];

const schlafSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Pfad -> { pfad, kind, weg } fuer alles, was dieser Prozess angelegt und noch nicht geloescht hat. */
const offen = new Map();
let altlastenGestartet = false;
let exitHandler = false;

/**
 * Legt einen frischen Ordner <tmpdir>/wolf-<art>-XXXXXX an.
 * `art`: kurz, nur Buchstaben, Ziffern, - und _ (z. B. `probe-${port}`).
 * `behalten`: beim Prozessende NICHT loeschen (zum Nachsehen). Die
 * Altlastenrunde nimmt ihn trotzdem, sobald er zwei Stunden alt ist.
 */
export function wegwerfProfil(art, { behalten = false } = {}) {
  if (!/^[A-Za-z0-9_-]+$/.test(String(art))) throw new Error(`wegwerfProfil: ungueltige Art "${art}"`);
  if (!altlastenGestartet) {
    altlastenGestartet = true;
    // Im Hintergrund: 500 alte Profile zu loeschen dauert Minuten, das Werkzeug soll nicht warten.
    // Bricht der Prozess vorher ab, macht der naechste Start weiter.
    altlastenWegraeumen().then((e) => {
      if (e.geloescht.length) console.error(`(${e.geloescht.length} alte Wegwerf-Ordner aus dem Temp-Ordner geloescht)`);
    }, () => { /* naechstes Mal */ });
  }
  const pfad = mkdtempSync(join(tmpdir(), `${PRAEFIX}${art}-`));
  const eintrag = { pfad, kind: null, weg: null };
  if (!behalten) {
    offen.set(pfad, eintrag);
    if (!exitHandler) { exitHandler = true; process.on("exit", allesSofortWegraeumen); }
  }
  return {
    pfad,
    /** Der Prozess (ChildProcess), der den Ordner benutzt. Gibt das Profil zurueck. */
    mitBrowser(kind) { eintrag.kind = kind; return this; },
    /**
     * Loescht den Ordner, sobald der Browser beendet ist (beenden muss ihn der
     * Aufrufer, wie bisher). Wartet hoechstens zehn Sekunden auf das Ende, dann
     * hoechstens rund neun Sekunden auf freie Dateien. Gelingt es nicht, bleibt
     * der Ordner fuer den exit-Handler und die naechste Altlastenrunde.
     * Erfuellt sich mit true, wenn der Ordner weg ist.
     */
    wegraeumen: () => wegraeumen(eintrag),
  };
}

function laeuftNoch(kind) {
  return !!kind && kind.exitCode === null && kind.signalCode === null;
}

function wegraeumen(e) {
  if (e.weg) return e.weg;
  e.weg = (async () => {
    if (!offen.has(e.pfad)) return true;        // schon vom exit-Handler erledigt
    if (laeuftNoch(e.kind)) {
      await new Promise((r) => {
        const uhr = setTimeout(r, 10_000);
        e.kind.once("exit", () => { clearTimeout(uhr); r(); });
      });
    }
    try {
      // Lineare Wartezeit 100, 200, ... ms: zusammen gut neun Sekunden. Unter Last lebte ein
      // beendetes Chrome am 29.12.2026 laenger als fuenf Sekunden weiter.
      await rm(e.pfad, { recursive: true, force: true, maxRetries: 13, retryDelay: 100 });
      offen.delete(e.pfad);
      return true;
    } catch { return false; }
  })();
  return e.weg;
}

/** Beendet einen Browser samt Kindprozessen, synchron (fuer den exit-Handler). */
function baumBeenden(kind) {
  if (!kind?.pid) return;
  // Erst der Baum, dann der Starter: Ist der Starter zuerst weg, findet taskkill /T die Kinder nicht mehr.
  if (WINDOWS) spawnSync("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore", timeout: 5000 });
  else try { process.kill(-kind.pid, "SIGKILL"); } catch { /* keine eigene Gruppe oder schon weg */ }
  try { kind.kill("SIGKILL"); } catch { /* schon weg */ }
}

/**
 * Loescht einen Ordner synchron und versucht es, solange die Dateien noch
 * gehalten werden, hoechstens etwa `fristMs` lang. Gibt true zurueck, wenn er weg ist.
 */
export function ordnerSofortLoeschen(pfad, fristMs = 10_000) {
  const bis = Date.now() + fristMs;
  for (let n = 1; ; n++) {
    try { rmSync(pfad, { recursive: true, force: true }); return true; }
    catch (f) {
      if (!NOCHMAL.has(f.code) || Date.now() >= bis) return false;
      schlafSync(Math.min(50 * n, 500));
    }
  }
}

function allesSofortWegraeumen() {
  for (const e of offen.values()) {
    if (laeuftNoch(e.kind)) baumBeenden(e.kind);
    if (ordnerSofortLoeschen(e.pfad)) offen.delete(e.pfad);
    else console.error(`Wegwerf-Ordner ${basename(e.pfad)} bleibt liegen; der naechste Start eines Werkzeugs raeumt ihn weg.`);
  }
}

function pidLebt(pid) {
  try { process.kill(pid, 0); return true; } catch (f) { return f.code === "EPERM"; }
}

/**
 * Die Befehlszeilen aller Prozesse (Linux/macOS, `ps`), um zu sehen, ob noch
 * ein Browser mit diesem Ordner laeuft. Unter Windows undefined: Dort kostet
 * die Abfrage (PowerShell/WMI) drei bis fuenf Sekunden, und die Sperrdatei
 * sagt dasselbe. null heisst: nicht feststellbar - dann wird nichts geloescht.
 */
function prozessListe() {
  if (WINDOWS) return undefined;
  try {
    return execFileSync("ps", ["-A", "-ww", "-o", "args="],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  } catch { return null; }
}

/** Laeuft noch ein Browser (oder sonst ein Prozess) mit diesem Ordner? Im Zweifel ja. */
function ordnerBelegt(pfad, prozesse) {
  if (prozesse === null) return true;
  if (typeof prozesse === "string" && prozesse.includes(basename(pfad))) return true;
  let unter = [];
  try { unter = readdirSync(pfad, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(pfad, d.name)); }
  catch { return true; }
  // Die Ebene darunter auch: Der Pruef-Arbeiter legt das Profil in <ordner>/profil an.
  for (const d of [pfad, ...unter]) {
    // Nur unter Windows sagt das Oeffnen etwas: Dort ist die Sperre verbindlich, unter Linux/macOS
    // nur beratend (dafuer gibt es dort ps und die Verweise). "r+" legt nichts an; der Modus
    // 0o600 gilt nur fuer eine neue Datei und steht fuer die CodeQL-Regel insecure-temporary-file da.
    if (WINDOWS) for (const s of SPERRDATEIEN) {
      try { closeSync(openSync(join(d, s), "r+", 0o600)); }
      catch (f) { if (f.code !== "ENOENT" && f.code !== "ENOTDIR") return true; }
    }
    for (const s of SPERRVERWEISE) {
      let ziel;
      try { ziel = readlinkSync(join(d, s)); } catch { continue; }
      const pid = Number(/(\d+)$/.exec(ziel)?.[1]);
      if (pid > 0 && pidLebt(pid)) return true;
    }
  }
  return false;
}

/** Ein echter Ordner (kein Verweis, keine Junction) direkt in `basis` mit gueltigem Namen? */
function echterOrdner(basis, name) {
  if (!NAME.test(name)) return null;
  const pfad = join(basis, name);
  if (resolve(dirname(pfad)) !== resolve(basis)) return null;
  try {
    const st = lstatSync(pfad);
    return st.isDirectory() && !st.isSymbolicLink() ? st : null;
  } catch { return null; }
}

/**
 * Sucht Altlasten: wolf-*-Ordner direkt in `basis`, aelter als `alterMs`,
 * die kein laufender Prozess mehr benutzt und die nicht von diesem Prozess
 * stammen. Loescht nichts. `nur`: zusaetzliches Namenspraefix (beginnt mit wolf-).
 */
export function altlastenFinden({ alterMs = ALTLAST_AB_MS, basis = tmpdir(), nur = PRAEFIX, jetzt = Date.now() } = {}) {
  if (!String(nur).startsWith(PRAEFIX)) throw new Error(`--nur muss mit ${PRAEFIX} beginnen`);
  const e = { alt: [], belegt: [], jung: 0, gesamt: 0 };
  let namen;
  try { namen = readdirSync(basis); } catch { return e; }
  const kandidaten = [];
  for (const name of namen) {
    if (!name.startsWith(nur)) continue;
    const st = echterOrdner(basis, name);
    if (!st) continue;
    const pfad = join(basis, name);
    if (offen.has(pfad)) continue;
    e.gesamt++;
    if (jetzt - st.mtimeMs < alterMs) { e.jung++; continue; }
    kandidaten.push(pfad);
  }
  if (!kandidaten.length) return e;
  const prozesse = prozessListe();
  for (const pfad of kandidaten) (ordnerBelegt(pfad, prozesse) ? e.belegt : e.alt).push(pfad);
  return e;
}

/**
 * Loescht die Altlasten (siehe altlastenFinden), einen Ordner nach dem anderen.
 * Erfuellt sich mit { geloescht, gescheitert, belegt, jung, gesamt }.
 */
export async function altlastenWegraeumen(wahl = {}) {
  const f = altlastenFinden(wahl);
  const e = { geloescht: [], gescheitert: [], belegt: f.belegt, jung: f.jung, gesamt: f.gesamt };
  for (const pfad of f.alt) {
    // Kurz vor dem Loeschen noch einmal: immer noch ein echter Ordner mit gueltigem Namen?
    if (!echterOrdner(dirname(pfad), basename(pfad))) continue;
    try { await rm(pfad, { recursive: true, force: true, maxRetries: 2, retryDelay: 100 }); e.geloescht.push(pfad); }
    catch { e.gescheitert.push(pfad); }
  }
  return e;
}

// --- Von Hand --------------------------------------------------------------
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (n, s) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : s; };
  const minuten = Number(arg("--minuten", "120"));
  if (!(minuten >= 0)) { console.error("--minuten braucht eine Zahl >= 0"); process.exit(2); }
  const wahl = { alterMs: minuten * 60_000, nur: arg("--nur", PRAEFIX) };
  if (process.argv.includes("--zeigen")) {
    const f = altlastenFinden(wahl);
    console.log(`${f.gesamt} Ordner ${wahl.nur}* in ${tmpdir()}: ${f.alt.length} Altlasten, `
      + `${f.belegt.length} belegt (Browser laeuft), ${f.jung} juenger als ${minuten} min.`);
  } else {
    const e = await altlastenWegraeumen(wahl);
    console.log(`${e.gesamt} Ordner ${wahl.nur}* in ${tmpdir()}: ${e.geloescht.length} geloescht, `
      + `${e.gescheitert.length} nicht loeschbar, ${e.belegt.length} belegt (Browser laeuft), `
      + `${e.jung} juenger als ${minuten} min.`);
  }
}
