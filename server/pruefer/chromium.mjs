/**
 * EIN KOPFLOSES CHROMIUM FUER DEN PRUEF-ARBEITER (ADR 0060) - ohne Abhaengigkeit.
 *
 * Gesprochen wird das DevTools-Protokoll (CDP) ueber den WebSocket, den Node
 * selbst mitbringt. Mehr als "Seite oeffnen, Ausdruck auswerten, schliessen"
 * braucht der Arbeiter nicht; dafuer waere Puppeteer eine grosse Abhaengigkeit
 * mit eigenem Browser-Download.
 *
 * Jede Instanz hat einen frischen Wegwerf-Ordner unter os.tmpdir(), der beim
 * Schliessen geloescht wird, und einen eigenen Debug-Port. Wo Chromium liegt:
 * CHROMIUM_PFAD, sonst die ueblichen Orte (Container: /usr/bin/chromium).
 *
 * Warum der Wegwerf-Ordner mehr ist als das Profil (ADR 0080): Chromium
 * schreibt nicht nur ins Profil, sondern auch nach $HOME (~/.config, ~/.cache,
 * ~/.local, ~/.pki) und startet einen Absturzmelder (crashpad), der eine
 * eigene Ablage braucht. Im Container ohne beschreibbares HOME (read_only,
 * fremde User-ID, HOME=/) brach Chromium darum gleich nach dem Start ab, und
 * der Arbeiter sah nur "kam nicht hoch". Darum bekommt das Kind hier selbst
 * HOME und XDG_* im Wegwerf-Ordner, egal was der Betrieb setzt, und der
 * Absturzmelder bleibt aus. Bricht der Start trotzdem ab, steht in der
 * Fehlermeldung, was Chromium auf stderr gesagt hat.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WINDOWS = process.platform === "win32";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** So viel von stderr wird aufgehoben (der Anfang erklaert einen Startabbruch; danach kommt nur Rauschen). */
const STDERR_HOECHSTENS = 8192;
/** So viele Zeilen davon kommen in die Fehlermeldung. */
const STDERR_ZEILEN = 8;

export function chromiumPfad(e = process.env) {
  if (e.CHROMIUM_PFAD) return e.CHROMIUM_PFAD;
  const orte = WINDOWS
    ? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"]
    : ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
       "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return orte.find((p) => existsSync(p)) ?? "chromium";
}

/**
 * Der Browser kam nicht hoch - weder ein Lauf noch die Seite sind daran
 * schuld. Der Arbeiter unterscheidet daran "Arbeiter kaputt" von "Lauf
 * ungueltig" (ADR 0080). `zeilen`: die ersten Zeilen von stderr.
 */
export class StartFehler extends Error {
  constructor(text, zeilen = []) {
    super(zeilen.length ? `${text} Chromium sagt: ${zeilen.join(" | ")}` : text);
    this.name = "StartFehler";
    this.start = true;
    /** Ohne die Zeilen von stderr - zum Vergleichen, ob es derselbe Fehler ist. */
    this.kurz = text;
    this.zeilen = zeilen;
  }
}

/** Ist der Port auf 127.0.0.1 frei? (kurz selbst belegen und wieder loslassen) */
const portFrei = (port) => new Promise((r) => {
  const s = createServer();
  s.once("error", () => r(false));
  s.listen(port, "127.0.0.1", () => s.close(() => r(true)));
});

/**
 * Wartet, bis der Debug-Port frei ist. Nach einem Neustart (Frist um, Absturz)
 * kann der alte Browser ihn noch einen Moment halten; der neue bekaeme dann
 * keinen Debug-Port und stuende ohne Verbindung da.
 */
async function aufPortWarten(port, fristMs = 10_000) {
  for (const bis = Date.now() + fristMs; Date.now() < bis; await schlaf(200)) if (await portFrei(port)) return;
  throw new StartFehler(`Port ${port} ist belegt - laeuft dort noch ein alter Browser oder ein anderes Programm?`);
}

/** Die ersten nicht leeren Zeilen, je hoechstens 200 Zeichen. */
const ersteZeilen = (text) => text.split(/\r?\n/).map((z) => z.trim()).filter(Boolean)
  .slice(0, STDERR_ZEILEN).map((z) => (z.length > 200 ? `${z.slice(0, 200)}…` : z));

/**
 * Startet Chromium mit `url` und gibt `werten(ausdruck, fristMs)` und
 * `schliessen()` zurueck. `bereit`: ein Ausdruck, der true liefern muss, bevor
 * die Seite als geladen gilt. Scheitert der Start, wirft es einen StartFehler.
 * `schliessen()` gibt ein Versprechen, das sich erfuellt, wenn der Browser
 * weg ist (hoechstens fuenf Sekunden) und sein Wegwerf-Ordner geloescht.
 */
export async function chromiumStarten({ url, port, bereit = "true", startFristMs = 60_000, schalter = [], pfad = chromiumPfad() }) {
  await aufPortWarten(port);
  const ordner = mkdtempSync(join(tmpdir(), `wolf-pruefer-${port}-`));
  const profil = join(ordner, "profil"), heim = join(ordner, "heim"), absturz = join(ordner, "absturz");
  const xdg = { XDG_CONFIG_HOME: join(heim, ".config"), XDG_CACHE_HOME: join(heim, ".cache"),
                XDG_DATA_HOME: join(heim, ".local", "share"), XDG_STATE_HOME: join(heim, ".local", "state") };
  for (const d of [profil, absturz, ...Object.values(xdg)]) mkdirSync(d, { recursive: true });
  // Muss dem Nutzer allein gehoeren, sonst verwerfen ihn manche Bibliotheken (dbus, dconf).
  const laufzeit = join(ordner, "laufzeit");
  mkdirSync(laufzeit, { mode: 0o700 });
  const umgebung = { ...process.env, HOME: heim, ...xdg, XDG_RUNTIME_DIR: laufzeit };

  let fehlerBeimStart = null, beendet = null, stderr = "";
  let kind;
  try {
    kind = spawn(pfad, [
      "--headless=new", `--remote-debugging-port=${port}`, "--remote-debugging-address=127.0.0.1",
      `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check",
      "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding", "--disable-extensions", "--mute-audio", "--window-size=640,480",
      // Kein Absturzmelder: Er braucht eine eigene beschreibbare Ablage und meldet ohnehin nirgendwohin.
      "--disable-breakpad", "--disable-crash-reporter", `--crash-dumps-dir=${absturz}`,
      ...schalter, url,
    ], { stdio: ["ignore", "ignore", "pipe"], detached: !WINDOWS, env: umgebung });
  } catch (f) {
    rmSync(ordner, { recursive: true, force: true });
    throw new StartFehler(`Chromium startet nicht (${pfad}): ${f.message}.`);
  }
  kind.on("error", (f) => { fehlerBeimStart = f; });
  kind.on("exit", (code, signal) => { beendet = { code, signal }; });
  // Immer lesen, sonst blockiert Chromium, wenn die Leitung voll ist; aufheben nur den Anfang.
  kind.stderr.on("data", (b) => { if (stderr.length < STDERR_HOECHSTENS) stderr += b.toString(); });
  kind.stderr.on("error", () => {});

  let zu = null;
  const schliessen = () => {
    if (zu) return zu;
    // Erst loeschen, wenn der Browser weg ist, und mit Wiederholungen: Unter Windows halten seine
    // Kindprozesse die Dateien noch einen Moment (rmSync gleich nach kill() scheiterte still).
    // Im Versprechen, damit ein Aufrufer, der danach endet, das Loeschen nicht abschneidet.
    zu = Promise.race([new Promise((r) => { if (beendet) r(); else kind.once("exit", () => r()); }), schlaf(5000)])
      .then(() => rm(ordner, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => { /* egal */ }));
    try { ws?.close(); } catch { /* egal */ }
    try { kind.kill(); } catch { /* egal */ }
    if (WINDOWS) {
      try { spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); } catch { /* egal */ }
    } else {
      try { process.kill(-kind.pid, "SIGKILL"); } catch { /* schon weg */ }
    }
    try { kind.stderr.destroy(); } catch { /* egal */ }
    return zu;
  };
  const scheitern = (text) => { schliessen(); return new StartFehler(text, ersteZeilen(stderr)); };

  let ziel = null, ws = null;
  const bis = Date.now() + startFristMs;
  while (!ziel && Date.now() < bis) {
    if (fehlerBeimStart) throw scheitern(`Chromium startet nicht (${pfad}): ${fehlerBeimStart.message}.`);
    // Beendet mit Fehler, bevor der Debug-Port da ist: nicht die ganze Frist warten.
    if (beendet && (beendet.code !== 0 || beendet.signal)) {
      await schlaf(100);   // die letzten Zeilen von stderr noch abholen
      throw scheitern(`Chromium hat sich gleich wieder beendet (${beendet.signal ?? `Code ${beendet.code}`}).`);
    }
    await schlaf(200);
    try {
      const l = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1000) })).json();
      ziel = l.find((t) => t.type === "page" && t.webSocketDebuggerUrl && t.url !== "about:blank");
    } catch { /* noch nicht da */ }
  }
  if (!ziel) throw scheitern(`Chromium auf Port ${port} kam nicht hoch.`);

  ws = new WebSocket(ziel.webSocketDebuggerUrl);
  try {
    await new Promise((r, f) => { ws.onopen = r; ws.onerror = () => f(new Error("CDP-Verbindung scheitert")); });
  } catch (f) { throw scheitern(f.message); }
  let nr = 0;
  const offen = new Map();
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
  };
  ws.onclose = () => { for (const [, r] of offen) r({ error: { message: "Chromium ist weg" } }); offen.clear(); };

  const werten = (ausdruck, fristMs = 120_000) => new Promise((r, f) => {
    const i = ++nr;
    const uhr = setTimeout(() => { offen.delete(i); f(new Error(`Zeitlimit (${fristMs} ms)`)); }, fristMs + 1000);
    offen.set(i, (x) => {
      clearTimeout(uhr);
      const e = x.result?.exceptionDetails;
      if (x.error) f(new Error(x.error.message));
      else if (e) f(new Error(e.exception?.description ?? e.text ?? "Fehler in der Seite"));
      else r(x.result?.result?.value);
    });
    ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate",
      params: { expression: ausdruck, awaitPromise: true, returnByValue: true, timeout: fristMs } }));
  });

  while (Date.now() < bis) {
    try { if (await werten(bereit, 5000)) return { werten, schliessen, pid: kind.pid }; } catch { /* noch nicht */ }
    await schlaf(250);
  }
  throw scheitern("Die Pruefseite kam nicht hoch.");
}
