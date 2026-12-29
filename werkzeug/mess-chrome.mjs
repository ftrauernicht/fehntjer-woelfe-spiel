#!/usr/bin/env node
/**
 * EINE CHROME-INSTANZ ZUM MESSEN - die sich selbst wieder abraeumt.
 *
 * Jedes Messwerkzeug hat sich vorher seine eigene Instanz gesucht oder auf
 * eine vom Treiber offengelassene gehofft. Dabei blieben Fenster stehen,
 * und nach ein paar Laeufen wusste niemand mehr, welches wozu gehoerte.
 * Darum hier an einer Stelle: starten, benutzen, schliessen - und das
 * Schliessen auch bei Abbruch.
 *
 * Standard ist KOPFLOS. Wer zusehen will, setzt sichtbar: true.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";

/**
 * WO CHROME LIEGT. Unter Windows wie immer; unter Linux (die CI auf GitHub)
 * und macOS der uebliche Ort. CHROME_PFAD schlaegt alles.
 */
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD
  ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium",
       "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
/** Zusaetzliche Schalter, durch Leerzeichen getrennt - lokal leer. */
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * WELCHES SPIEL? Standard ist der Entwicklungsserver auf 5180. Ein paralleler
 * Arbeitszweig hat seinen EIGENEN Vite auf eigenem Port - sonst spielt ein
 * HMR-Neuladen aus einem Zweig in die Messung eines anderen hinein.
 */
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";

/**
 * EIN WERT ALS JAVASCRIPT-TEXT, sicher zum Einsetzen in einen Ausdruck, den
 * die Seite ausfuehrt (CDP `Runtime.evaluate`, `addScriptToEvaluateOnNewDocument`).
 *
 * `JSON.stringify` allein liefert gueltiges JSON, aber nicht immer sicheren
 * Code: `</script>` in einem String beendet ein umgebendes Skript-Element,
 * und U+2028/U+2029 waren in aelteren Engines Zeilenenden mitten im String.
 * Darum werden diese Zeichen und die Steuerzeichen danach als \u-Folge
 * geschrieben - wie im CodeQL-Hilfetext zu js/bad-code-sanitization. Der
 * Wert in der Seite bleibt derselbe: Ausserhalb von Strings kommen diese
 * Zeichen in JSON nicht vor, und in einem String bedeutet "\u003C" dasselbe
 * wie "<". Der Backslash bleibt, wie er ist; JSON.stringify hat ihn schon
 * richtig maskiert.
 */
const UNSICHER = {
  "<": "\\u003C", ">": "\\u003E", "/": "\\u002F",
  "\b": "\\b", "\f": "\\f", "\n": "\\n", "\r": "\\r", "\t": "\\t", "\0": "\\u0000",
  "\u2028": "\\u2028", "\u2029": "\\u2029",
};
export function jsWert(wert) {
  const json = JSON.stringify(wert);
  // undefined (und Funktionen) haben kein JSON; im Ausdruck heisst das undefined.
  if (json === undefined) return "undefined";
  return json.replace(/[<>/\b\f\n\r\t\0\u2028\u2029]/g, (z) => UNSICHER[z]);
}

/** Das Level in die Adresse: Ohne `?level=` (level: null) zeigt das Spiel sein Hauptmenue. */
export function mitLevel(url, level = "probe") {
  const u = new URL(url);
  if (level !== null && !u.searchParams.has("level")) u.searchParams.set("level", level);
  return u.href;
}

async function einStart({ url = SPIEL_URL, level = process.env.LEVEL ?? "probe",
                                   port = 9340, sichtbar = false, schalter = [] } = {}) {
  /**
   * SITZT DA SCHON JEMAND? Dann nicht danebensetzen.
   *
   * Chrome kann den Debug-Port nicht belegen, wenn ihn ein anderes Chrome
   * schon haelt - aber /json/list antwortet dann vom ALTEN. Ein
   * abgewuergter Lauf hinterliess so ein Fenster, dessen Seite
   * Quelländerungen per HMR halb eingespielt bekommen hatte. Der neue
   * Prozess haengte sich daran und mass einen anderen Level: derselbe
   * Markensatz kam einmal bis 131,1 und einmal bis 78,6. Ohne diese
   * Pruefung waere stundenlang die Physik verdaechtigt worden.
   */
  try {
    const r = await fetch(`http://127.0.0.1:${port}/json/version`,
                          { signal: AbortSignal.timeout(1200) });
    if (r.ok) throw new Error(
      `Auf Port ${port} laeuft schon ein Chrome. Ein neues koennte den Port `
      + `nicht belegen und wuerde sich an das alte haengen - dessen Seite `
      + `kann durch HMR veraendert sein. Erst 'node werkzeug/mess-fenster-zu.mjs' `
      + `oder einen anderen --port waehlen.`);
  } catch (e) {
    if (String(e.message).startsWith("Auf Port")) throw e;
    /* nichts da - gut so */
  }

  const profil = wegwerfProfil(`probe-${port}`);
  const kind = spawn(CHROME, [
    ...(sichtbar ? [] : ["--headless=new"]),
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profil.pfad}`,
    "--no-first-run", "--no-default-browser-check",
    "--disable-background-timer-throttling",
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    "--window-size=640,480",
    ...CHROME_SCHALTER,
    // Nur fuer diesen einen Browser, etwa --disable-gpu fuer ein Geraet mit schwacher Grafik.
    ...schalter,
    mitLevel(url, level),
  ], { stdio: "ignore", detached: !WINDOWS });
  // Ein fehlendes Programm meldet spawn als Ereignis; unbehandelt beendet es den Prozess.
  kind.on("error", (f) => console.error(`Chrome laesst sich nicht starten (${CHROME}): ${f.message}`));
  profil.mitBrowser(kind);

  let zu = null;
  const schliessen = () => {
    if (zu) return zu;
    /**
     * DEN GANZEN BAUM, nicht nur den Starter. Chrome startet Kindprozesse;
     * `kind.kill()` erwischt nur den, der sie gestartet hat, und der
     * eigentliche Browser lebt weiter - genau so blieb das Fenster auf
     * Port 9362 stehen.
     */
    try { kind.kill(); } catch { /* egal */ }
    if (WINDOWS) {
      try {
        spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"],
              { stdio: "ignore", shell: false }).on("error", () => { /* egal */ });
      } catch { /* egal */ }
    } else {
      // Ausserhalb von Windows laeuft Chrome in eigener Prozessgruppe (detached):
      // Ein Signal an die Gruppe erreicht auch die Kindprozesse.
      try { process.kill(-kind.pid, "SIGKILL"); } catch { /* schon weg */ }
    }
    // Loescht, sobald Chrome weg ist; beim Prozessende uebernimmt wegwerf-profil.mjs.
    zu = profil.wegraeumen();
    return zu;
  };
  for (const z of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"])
    process.on(z, () => { schliessen(); process.exit(0); });
  process.on("exit", schliessen);

  let ziel = null;
  for (let i = 0; i < 80 && !ziel; i++) {
    await schlaf(250);
    try {
      const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      ziel = l.find((t) => t.type === "page" && t.webSocketDebuggerUrl
                        && t.url !== "about:blank");
    } catch { /* noch nicht da */ }
  }
  if (!ziel) { schliessen(); throw new Error(`Chrome auf ${port} kam nicht hoch.`); }

  const ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0; const offen = new Map();
  ws.onmessage = (e) => { const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };

  const werten = (ausdruck, frist = 900_000) => new Promise((r, f) => {
    const i = ++nr;
    offen.set(i, (x) => { const e = x.result?.exceptionDetails;
      if (e) f(new Error(e.exception?.description ?? e.text ?? "Fehler in der Seite"));
      else r(x.result?.result?.value); });
    ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate",
      params: { expression: ausdruck, awaitPromise: true,
                returnByValue: true, timeout: frist } }));
  });

  // Warten, bis das Spiel wirklich steht - nicht nur die Seite geladen ist.
  // Jede Frage hat eine Frist: Eine haengende Seite antwortet nie.
  const bis = Date.now() + START_FRIST;
  while (Date.now() < bis) {
    const da = await Promise.race([schlaf(bis - Date.now()).then(() => false), werten(`(() => { const g = globalThis.messhaken;
      if (!g) return false; if (${level === null}) return g.scene.isActive("menue") || g.scene.isActive("auswahl");
      const s = g.scene.getScene("probe");
      return !!(s && s.wolf && typeof s.botKampagne === "function"); })()`)]);
    if (da) return { werten, schliessen, ws };
    await schlaf(250);
  }
  schliessen();
  throw new Error("Das Spiel kam nicht hoch.");
}

/**
 * In der Seite ausgefuehrt: Das Spiel rechnet weiter, zeichnet aber nichts.
 * `MIT_BILD` nimmt es zurueck. Dass es dasselbe Spiel bleibt, prueft
 * zeichnen-pruefen.mjs. Gemessen am 19.12.2026 mit sechs Arbeitern, je zwei
 * Laeufe: 36,1 statt 27,4 Versuche je Sekunde.
 */
export const OHNE_BILD = `(() => { const g = globalThis.messhaken, nichts = () => {};
  g.scene.render = nichts; g.renderer.preRender = nichts; g.renderer.postRender = nichts; })();`;
export const MIT_BILD = `(() => { const g = globalThis.messhaken;
  delete g.scene.render; delete g.renderer.preRender; delete g.renderer.postRender; })();`;

/** So lange darf ein Browser brauchen, bis das Spiel steht. */
const START_FRIST = 30_000;

/**
 * Startet ein Mess-Chrome und wartet, bis das Spiel steht. Kommt es nicht
 * hoch, wird der Browser geschlossen und frisch gestartet, hoechstens dreimal.
 *
 * Am 19.12.2026 blieben beim gleichzeitigen Start von sechs Browsern zwei
 * haengen: Die Seite war da, antwortete aber auf nichts. Der Lerner wartete
 * fuenf Minuten ohne ein Wort, und haette es bis zum Morgen getan.
 */
export async function messChrome(wahl = {}) {
  for (let n = 1; ; n++) {
    try { return await einStart(wahl); }
    catch (f) {
      if (n === 3 || !String(f.message).includes("kam nicht hoch")) throw f;
      console.log(`[${wahl.port ?? "Chrome"}] Start ${n}: ${f.message} Neuer Browser.`);
      await schlaf(3000);   // taskkill braucht einen Moment, bis der Port frei ist
    }
  }
}
