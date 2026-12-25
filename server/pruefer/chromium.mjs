/**
 * EIN KOPFLOSES CHROMIUM FUER DEN PRUEF-ARBEITER (ADR 0060) - ohne Abhaengigkeit.
 *
 * Gesprochen wird das DevTools-Protokoll (CDP) ueber den WebSocket, den Node
 * selbst mitbringt. Mehr als "Seite oeffnen, Ausdruck auswerten, schliessen"
 * braucht der Arbeiter nicht; dafuer waere Puppeteer eine grosse Abhaengigkeit
 * mit eigenem Browser-Download.
 *
 * Jede Instanz hat ein frisches Profil in einem Temp-Ordner, der beim
 * Schliessen geloescht wird, und einen eigenen Debug-Port. Wo Chromium liegt:
 * CHROMIUM_PFAD, sonst die ueblichen Orte (Container: /usr/bin/chromium).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const WINDOWS = process.platform === "win32";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

export function chromiumPfad(e = process.env) {
  if (e.CHROMIUM_PFAD) return e.CHROMIUM_PFAD;
  const orte = WINDOWS
    ? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"]
    : ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable",
       "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  return orte.find((p) => existsSync(p)) ?? "chromium";
}

/**
 * Startet Chromium mit `url` und gibt `werten(ausdruck, fristMs)` und
 * `schliessen()` zurueck. `bereit`: ein Ausdruck, der true liefern muss, bevor
 * die Seite als geladen gilt.
 */
export async function chromiumStarten({ url, port, bereit = "true", startFristMs = 60_000, schalter = [] }) {
  const profil = mkdtempSync(join(tmpdir(), `wolf-pruefer-${port}-`));
  const kind = spawn(chromiumPfad(), [
    "--headless=new", `--remote-debugging-port=${port}`, "--remote-debugging-address=127.0.0.1",
    `--user-data-dir=${profil}`, "--no-first-run", "--no-default-browser-check",
    "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding", "--disable-extensions", "--mute-audio", "--window-size=640,480",
    ...schalter, url,
  ], { stdio: "ignore", detached: !WINDOWS });
  let fehlerBeimStart = null;
  kind.on("error", (f) => { fehlerBeimStart = f; });

  let zu = false;
  const schliessen = () => {
    if (zu) return;
    zu = true;
    try { ws?.close(); } catch { /* egal */ }
    try { kind.kill(); } catch { /* egal */ }
    if (WINDOWS) {
      try { spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); } catch { /* egal */ }
    } else {
      try { process.kill(-kind.pid, "SIGKILL"); } catch { /* schon weg */ }
    }
    setTimeout(() => { try { rmSync(profil, { recursive: true, force: true }); } catch { /* egal */ } }, 500);
  };

  let ziel = null, ws = null;
  const bis = Date.now() + startFristMs;
  while (!ziel && Date.now() < bis) {
    if (fehlerBeimStart) { schliessen(); throw new Error(`Chromium startet nicht: ${fehlerBeimStart.message}`); }
    await schlaf(200);
    try {
      const l = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1000) })).json();
      ziel = l.find((t) => t.type === "page" && t.webSocketDebuggerUrl && t.url !== "about:blank");
    } catch { /* noch nicht da */ }
  }
  if (!ziel) { schliessen(); throw new Error(`Chromium auf Port ${port} kam nicht hoch.`); }

  ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = () => f(new Error("CDP-Verbindung scheitert")); });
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
  schliessen();
  throw new Error("Die Pruefseite kam nicht hoch.");
}
