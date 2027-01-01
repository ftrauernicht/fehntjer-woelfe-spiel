#!/usr/bin/env node
/**
 * FEHLERBERICHTE (ADR 0088) - von der Regel bis in die Datenbank des Dienstes.
 *
 *   node werkzeug/fehlerbericht-pruefen.mjs [--port 9201] [--dienst-port 5390] [--fotos <ordner>]
 *
 * Braucht den Atlas (ausgabe/atlas) und die Abhaengigkeiten des Dienstes
 * (npm ci in server/). Baut selbst, startet selbst, raeumt selbst ab:
 *
 *   1. Die Regel ohne Browser (logik/fehlerbericht.ts): Saeubern, Stellen,
 *      Browser, Pruefen im Dienst, Schluessel, Tagesgrenze, der Schalter.
 *   2. Ein Bau MIT Dienstadresse (wie im Betrieb) nach ausgabe/spiel-fehlerprobe:
 *      keine Quellkarte darin und kein Verweis auf eine, keine in der Liste des
 *      Service Workers; die Karten liegen daneben. Ebenso fuer ausgabe/spiel,
 *      wenn es diesen Bau gibt.
 *   3. Der Abgleich-Dienst auf PGlite (--dienst-port, die Adresse steht im Bau),
 *      das Spiel von einem eigenen kleinen Server wie Caddy (404 fuer alles,
 *      was nicht im Bau liegt), kopfloses Chrome:
 *        a  Absturz beim Start (wie am 30.12.2026): genau EIN Bericht kommt an,
 *           mit den erwarteten Feldern und ohne Profil-ID, Namen, Adresse der
 *           Seite oder Abfrage; ohne Cookie und Referrer. Die Stelle laesst sich
 *           mit fehler-aufloesen.mjs auf eine Quelldatei zurueckfuehren.
 *        b  Fehler mitten im Level (Pause oeffnen wirft): Level und "allein" stehen drin.
 *        c  Schalter aus: kein Bericht, keine Anfrage.
 *        d  Tagesgrenze erreicht: kein Bericht.
 *        e  Direktstart mit ?level=: kein Bericht.
 *        f  Die Quellkarten sind beim Spiel-Server nicht abrufbar.
 *   4. Der Schalter unter "Für Erwachsene" im Entwicklungsserver (ebenfalls mit
 *      Dienstadresse): sechs Zeilen (mit "Levelmaker", den es fuer alle gibt,
 *      ADR 0104) ohne Ueberlauf auf 1280 x 800 und 844 x 390,
 *      die Seite "Fehlerberichte" mit "✓ An" zuerst, "Aus" mit der Maus gemerkt.
 *
 * In der CI mit CHROME_SCHALTER="--disable-gpu --disable-software-rasterizer":
 * Canvas statt WebGL und die groessere Schrift des Linux-Runners.
 * Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createServer as netzServer } from "node:net";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsWert } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { swLesen } from "./app-vite.mjs";
import { quellkartenOrdner } from "./quellkarten-vite.mjs";
import { aufloesen, stellenIn } from "./fehler-aufloesen.mjs";
import {
  berichtPruefen, browserAus, schluesselText, stapelLesen, stelleText, tagVon, textSaeubern, zaehlerLesen, zaehlerWeiter, TAGES_GRENZE,
} from "../src/logik/fehlerbericht.ts";
import { lesen as einstellungenLesen, VOR } from "../src/logik/einstellungen.ts";
import { anlegen, INDEX_SCHLUESSEL, leer } from "../src/logik/profile.ts";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const CDP_PORT = Number(arg("--port", 9201)), DIENST_PORT = Number(arg("--dienst-port", 5390)), FOTOS = arg("--fotos", null);
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const BAU = join(WURZEL, "ausgabe", "spiel-fehlerprobe");
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const freierPort = () => new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const bis = async (frage, frist = 15000) => { const ab = Date.now(); while (Date.now() - ab < frist) { if (await frage().catch(() => false)) return true; await schlaf(200); } return false; };
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${String(text).replace(/\r?\n\s*/g, " | ")}`); return ok; };

// --- 1. Die Regel ---------------------------------------------------------------------------
console.log("1. Die Regel");
{
  const t = textSaeubern("TypeError: x bei https://games.example/a?level=probe&wer=Robert in C:\\Nutzer\\Kind\\spiel.js und /home/a/b.js, Flinker Wolf 7 (k3x9q2m7a0bc) \"Mutiger Otter\" reading 'name'",
    ["Flinker Wolf 7", "Flinker Wolf"]);
  pruefe(!/https?:|Robert|level=|Nutzer|home|Flinker|k3x9q2m7a0bc|Mutiger/.test(t) && t.includes("reading 'name'") && t.startsWith("TypeError: x bei"),
    `Text ohne Adresse, Abfrage, Pfade, Profilnamen, Kennung und Zitat; kurze Feldnamen bleiben (${t})`);
  pruefe(textSaeubern("Error: " + "a ".repeat(200)).length === 160 && textSaeubern("Erste Zeile\n  at x (y.js:1:2)") === "Erste Zeile",
    "hoechstens 160 Zeichen, nur die erste Zeile");
  pruefe(stelleText("http://127.0.0.1:5390/assets/index-Ab_12.js?x=1#y", 4001, 7854) === "index-Ab_12.js:4001:7854" && stelleText("<anonymous>", 1, 2) === "",
    "Stelle: nur Dateiname und Position, ohne Ordner und Abfrage");
  const chrome = "TypeError: x\n    at e.karteLaden (http://h/assets/index-Ab12.js:4001:7854)\n    at http://h/assets/index-Ab12.js:4001:9000\n    at <anonymous>:3:9";
  const firefox = "karteLaden@http://h/assets/index-Ab12.js:4001:7854\n@http://h/assets/index-Ab12.js:4001:9000\n";
  pruefe(gleich(stapelLesen(chrome), ["index-Ab12.js:4001:7854", "index-Ab12.js:4001:9000"]) && gleich(stapelLesen(firefox), ["index-Ab12.js:4001:7854", "index-Ab12.js:4001:9000"])
    && stapelLesen(Array(9).fill("    at f (http://h/a.js:1:1)").join("\n")).length === 5,
    "Stapel aus Chrome und Firefox: nur Datei und Stelle, hoechstens fuenf");
  const ua = {
    webview: "Mozilla/5.0 (Linux; Android 11; SM-T580 Build/RQ3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.200 Safari/537.36",
    firefox: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
    safari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1",
    samsung: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Safari/537.36",
  };
  pruefe(gleich(browserAus(ua.webview), { browser: "Chrome", version: 131, webview: true }) && gleich(browserAus(ua.firefox), { browser: "Firefox", version: 133, webview: false })
    && gleich(browserAus(ua.safari), { browser: "Safari", version: 18, webview: false }) && browserAus(ua.samsung).browser === "Samsung",
    "Browserfamilie und Hauptversion, WebView erkannt");
  const roh = { v: 1, art: "fehler", text: "Error: x https://a.example/?id=1", stelle: "index-A.js:1:2", stapel: ["index-A.js:1:2", "../../etc/passwd:1:1", 7],
    szene: "menue", zustand: "laedt", level: "probe", modus: "allein", stand: "2026-12-30", bau: "0.0.1-abc", zeichner: "WebGL2", textur: 4096,
    speicher: 32, browser: "Chrome", version: 159, webview: false, profil: "k3x9q2m7a0bc", name: "Flinker Wolf", url: "https://x/?y" };
  const b = berichtPruefen(roh);
  pruefe(!!b && !("profil" in b) && !("name" in b) && !("url" in b) && b.text === "Error: x …" && gleich(b.stapel, ["index-A.js:1:2"]) && b.speicher === 8,
    "Pruefen im Dienst: unbekannte Felder fallen weg, der Text wird noch einmal gesaeubert, Unsinn im Stapel faellt weg, Speicher gekappt");
  pruefe(berichtPruefen({ ...roh, v: 2 }) === null && berichtPruefen({ ...roh, art: "x" }) === null && berichtPruefen({ ...roh, text: "" }) === null && berichtPruefen([]) === null,
    "ohne Fassung 1, bekannte Art und Text ist es kein Bericht");
  pruefe(schluesselText({ text: "Fehler bei 12", stelle: "a.js:1:2", stand: "2026-12-30" }) === schluesselText({ text: "fehler bei 13", stelle: "a.js:1:2", stand: "2026-12-30" })
    && schluesselText({ text: "x", stelle: "a.js:1:2", stand: "2026-12-30" }) !== schluesselText({ text: "x", stelle: "a.js:1:3", stand: "2026-12-30" }),
    "Schluessel: Zahlen und Gross/klein egal, andere Stelle anderer Eintrag");
  const heute = "2026-12-30";
  let z = zaehlerLesen(null, heute), n = 0;
  while ((z = zaehlerWeiter(z) ?? z) && n < 10) { n++; if (z.n >= TAGES_GRENZE) break; }
  pruefe(TAGES_GRENZE === 5 && zaehlerWeiter({ tag: heute, n: 5 }) === null && zaehlerLesen('{"tag":"2026-12-29","n":5}', heute).n === 0
    && zaehlerLesen("kaputt", heute).n === 0 && tagVon(new Date(2026, 11, 30, 23, 59)) === heute,
    "Tagesgrenze 5, am naechsten Tag wieder 0, Kaputtes heisst 0");
  pruefe(VOR.fehlerberichte === true && einstellungenLesen('{"version":1}').fehlerberichte === true && einstellungenLesen('{"version":1,"fehlerberichte":false}').fehlerberichte === false,
    "der Schalter: zuerst an, auch ohne das Feld (aeltere Fassung); aus bleibt aus");
}

// --- 2. Der Bau -----------------------------------------------------------------------------
console.log("2. Bau mit Dienstadresse, Quellkarten daneben");
const DIENST = `http://127.0.0.1:${DIENST_PORT}`;
{
  const bau = spawn(process.execPath, [join(WURZEL, "node_modules", "vite", "bin", "vite.js"), "build", "--outDir", BAU, "--emptyOutDir", "--logLevel", "warn"],
    { cwd: WURZEL, env: { ...process.env, VITE_ABGLEICH_DIENST: DIENST }, stdio: ["ignore", "inherit", "inherit"] });
  const code = await new Promise((r) => bau.on("exit", r));
  if (!pruefe(code === 0 && existsSync(join(BAU, "index.html")), `vite build mit VITE_ABGLEICH_DIENST=${DIENST} nach ausgabe/spiel-fehlerprobe`)) process.exit(1);
}
function bauPruefen(ordner, name) {
  if (!existsSync(join(ordner, "index.html"))) return;
  const alle = [];
  const gehen = (o) => { for (const e of readdirSync(o, { withFileTypes: true })) { if (e.isDirectory()) gehen(join(o, e.name)); else alle.push(join(o, e.name)); } };
  gehen(ordner);
  const js = alle.filter((d) => d.endsWith(".js"));
  pruefe(!alle.some((d) => d.endsWith(".map")), `${name}: keine Quellkarte im Bau`);
  pruefe(js.length > 0 && js.every((d) => !/\/\/# sourceMappingURL=/.test(readFileSync(d, "utf8"))), `${name}: kein Verweis auf eine Quellkarte im Code (${js.length} Dateien)`);
  const sw = swLesen(readFileSync(join(ordner, "sw.js"), "utf8"));
  pruefe(!!sw && !sw.vorab.some((d) => d.endsWith(".map")), `${name}: keine Quellkarte in der Liste des Service Workers`);
  const karten = quellkartenOrdner(ordner);
  const kartenDa = existsSync(join(karten, "assets")) ? readdirSync(join(karten, "assets")).filter((d) => d.endsWith(".map")) : [];
  pruefe(kartenDa.length > 0 && js.filter((d) => d.includes(`${"assets"}`)).every((d) => kartenDa.includes(`${d.split(/[\\/]/).pop()}.map`)),
    `${name}: zu jeder Code-Datei die Karte daneben (${kartenDa.join(", ")})`);
}
bauPruefen(BAU, "spiel-fehlerprobe");
bauPruefen(join(WURZEL, "ausgabe", "spiel"), "ausgabe/spiel");

// --- 3. Im Browser --------------------------------------------------------------------------
const aufraeumen = [];
const ende = async () => { for (const f of aufraeumen.splice(0)) await Promise.resolve().then(f).catch(() => {}); };
process.on("SIGINT", () => { void ende().then(() => process.exit(1)); });

try {
  // Der Dienst, wie im Betrieb, nur auf PGlite im Speicher.
  const db = await pglite();
  const dienst = await dienstStarten({ port: DIENST_PORT, datenbank: db });
  aufraeumen.push(() => dienst.schliessen(1000), () => db.schliessen());
  const berichte = async () => (await db.abfrage("SELECT * FROM fehler_bericht ORDER BY erstes")).rows.map((z) => ({ ...z, beispiel: JSON.parse(z.beispiel) }));
  const leeren = () => db.abfrage("DELETE FROM fehler_bericht");

  // Das Spiel wie hinter Caddy: nur was im Bau liegt, sonst 404.
  const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".webmanifest": "application/manifest+json", ".css": "text/css" };
  const spielPort = await freierPort();
  const spielServer = createServer((q, a) => {
    const pfad = decodeURIComponent(new URL(q.url, "http://x").pathname).slice(1) || "index.html";
    const datei = join(BAU, pfad);
    // Gleich lesen statt vorher pruefen (CodeQL js/file-system-race): Fehlt die Datei oder ist es ein Ordner, wirft readFileSync.
    let inhalt;
    try { if (pfad.includes("..")) throw new Error("ausserhalb"); inhalt = readFileSync(datei); } catch { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": ART[extname(pfad)] ?? "application/octet-stream", "cache-control": "no-cache", "referrer-policy": "no-referrer" });
    a.end(inhalt);
  });
  await new Promise((r) => spielServer.listen(spielPort, "127.0.0.1", r));
  aufraeumen.push(() => new Promise((r) => { spielServer.closeAllConnections(); spielServer.close(r); }));
  const SPIEL = `http://127.0.0.1:${spielPort}/`;

  const profil = wegwerfProfil("fehlerbericht-pruefen");
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profil.pfad}`, "--no-first-run",
    "--no-default-browser-check", ...CHROME_SCHALTER, "about:blank"], { stdio: "ignore", detached: !WINDOWS });
  profil.mitBrowser(chrome);
  aufraeumen.push(() => {
    try { chrome.kill(); } catch { /* weg */ }
    if (WINDOWS) spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
    else try { process.kill(-chrome.pid, "SIGKILL"); } catch { /* weg */ }
    return profil.wegraeumen();
  });
  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    await schlaf(250);
    try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { /* noch nicht */ }
  }
  if (!wsUrl) throw new Error(`Chrome kam nicht hoch (${CHROME})`);
  const ws = new WebSocket(wsUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  aufraeumen.unshift(() => ws.close());
  let nr = 0;
  const offen = new Map(), anfragen = new Map(), extra = new Map();
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
    // Was die Seite an /fehler schickt, roh und mit Kopfzeilen - nicht erst, was der Dienst daraus macht.
    if (n.method === "Network.requestWillBeSent" && n.sessionId && /\/fehler$/.test(new URL(n.params.request.url).pathname))
      anfragen.get(n.sessionId)?.push({ url: n.params.request.url, kopf: n.params.request.headers, koerper: n.params.request.postData ?? null, id: n.params.requestId,
        alleKoepfe: extra.get(n.params.requestId) });
    // Die vollen Kopfzeilen kommen in eigener Meldung - mal vor, mal nach requestWillBeSent. Beide Reihenfolgen abdecken.
    if (n.method === "Network.requestWillBeSentExtraInfo" && n.sessionId) {
      extra.set(n.params.requestId, n.params.headers);
      for (const a of anfragen.get(n.sessionId) ?? []) if (a.id === n.params.requestId) a.alleKoepfe = n.params.headers;
    }
  };
  const cdp = (method, params = {}, sessionId) => new Promise((r, f) => {
    const i = ++nr;
    offen.set(i, (n) => (n.error ? f(new Error(`${method}: ${n.error.message}`)) : r(n.result)));
    ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  const PROFIL = anlegen(leer(), { id: "pruefung01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
  const HEUTE = tagVon(new Date());
  /**
   * Ein frisches Geraet (eigener Browser-Kontext, leerer Speicher). `absturz`: die erste Schrift
   * wirft, sobald der Balken auf 100 % steht - wie am 30.12.2026, die Meldung mit Name, Adresse und
   * Pfad darin, damit das Saeubern zeigen muss, was es kann. `wirf`: dasselbe spaeter, auf Zuruf.
   */
  async function geraet({ breite = 1280, hoehe = 800, mobil = false, absturz = false, einstellungen = null, zaehler = null, url = SPIEL } = {}) {
    const { browserContextId } = await cdp("Target.createBrowserContext", {});
    const { targetId } = await cdp("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
    anfragen.set(sessionId, []);
    const s = (m, p) => cdp(m, p, sessionId);
    await s("Page.enable"); await s("Runtime.enable"); await s("Network.enable");
    await s("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: 1, mobile: mobil,
      screenOrientation: { type: "landscapePrimary", angle: mobil ? 90 : 0 } });
    await s("Page.addScriptToEvaluateOnNewDocument", { source: `(() => {
      if (location.protocol !== "http:") return;
      if (!localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) {
        localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(PROFIL))});
        if (${jsWert(einstellungen)}) localStorage.setItem("fehntjer-woelfe:einstellungen", ${jsWert(JSON.stringify(einstellungen))});
        if (${jsWert(zaehler)}) localStorage.setItem("fehntjer-woelfe:fehlerberichte", ${jsWert(JSON.stringify(zaehler))});
      }
      const MELDUNG = "Probe: Absturz bei Flinker Wolf 7 https://boese.example/x?profil=pruefung01 in C:\\\\Nutzer\\\\Kind\\\\spiel.js";
      const messen = CanvasRenderingContext2D.prototype.measureText;
      CanvasRenderingContext2D.prototype.measureText = function (...a) {
        const start = ${absturz} && document.documentElement.dataset.spiel === "laedt" && document.querySelector("#laden [data-prozent]")?.textContent === "100 %";
        if (start || window.__wirf) { window.__wirf = false; throw new TypeError(MELDUNG); }
        return messen.apply(this, a);
      };
    })();` });
    await s("Page.navigate", { url });
    const werten = async (ausdruck) => {
      const a = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
      if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description ?? "Fehler in der Seite");
      return a.result?.value;
    };
    const taste = async (code, key, kc) => {
      await s("Input.dispatchKeyEvent", { type: "keyDown", code, key, windowsVirtualKeyCode: kc });
      await schlaf(80);
      await s("Input.dispatchKeyEvent", { type: "keyUp", code, key, windowsVirtualKeyCode: kc });
    };
    const zu = () => cdp("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
    return { s, werten, taste, zu, anfragen: () => anfragen.get(sessionId) };
  }
  const startfehler = (g) => g.werten(`document.documentElement.dataset.startfehler ?? null`);
  const VERBOTEN = /pruefung01|Flinker|Robert|boese\.example|Nutzer|wer=|https?:\/\/127\.0\.0\.1:\d+\/\?|[?&]profil=/;

  // a. Absturz beim Start
  console.log("3a. Absturz beim Start: genau ein Bericht");
  await leeren();
  {
    const g = await geraet({ absturz: true, url: `${SPIEL}?wer=Robert&profil=pruefung01` });
    const da = await bis(async () => !!(await startfehler(g)), 40000);
    pruefe(da, `der Fehlerzustand steht (${await startfehler(g)})`);
    const kam = await bis(async () => (await berichte()).length > 0, 10000);
    await schlaf(3000);   // kommt noch einer hinterher?
    const b = await berichte(), a = g.anfragen();
    pruefe(kam && b.length === 1 && b[0].anzahl === 1 && a.length === 1, `genau eine Meldung kommt beim Dienst an (${b.length} Eintraege, Anzahl ${b[0]?.anzahl}, ${a.length} Anfragen)`);
    const roh = a[0]?.koerper ?? "", f = (() => { try { return JSON.parse(roh); } catch { return {}; } })();
    pruefe(gleich(Object.keys(f).sort(), ["art", "bau", "browser", "level", "modus", "speicher", "stand", "stapel", "stelle", "szene", "text", "textur", "v", "version", "webview", "zeichner", "zustand"]),
      `gesendet werden genau die erlaubten Felder (${Object.keys(f).join(", ")})`);
    pruefe(!VERBOTEN.test(roh), `im gesendeten Text keine Profil-ID, kein Name, keine Abfrage, keine Adresse, kein Pfad (${f.text})`);
    pruefe(f.art === "fehler" && /^TypeError: Probe: Absturz bei … … in …$/.test(f.text) && /^index-[\w-]+\.js:\d+:\d+$/.test(f.stelle) && f.stapel?.length > 0
      && f.szene === "menue" && f.zustand === "laedt" && f.level === null && f.modus === null && /^\d{4}-\d{2}-\d{2}$/.test(f.stand) && /^0\.0\.\d+-[0-9a-f]{12}$/.test(f.bau)
      && /^(WebGL[12]|Canvas)$/.test(f.zeichner) && f.browser === "Chrome" && f.version > 100 && f.webview === false,
      `die Felder: ${f.art}, ${f.stelle}, ${f.szene}/${f.zustand}, Stand ${f.stand}, ${f.zeichner} ${f.textur ?? ""}, ${f.browser} ${f.version}, Speicher ${f.speicher}`);
    // Kurz auf die vollen Kopfzeilen warten, sie koennen der Anfrage nachlaufen.
    for (let i = 0; i < 20 && a[0] && !a[0].alleKoepfe; i++) await new Promise((r) => setTimeout(r, 100));
    const kopf = Object.fromEntries(Object.entries(a[0]?.alleKoepfe ?? a[0]?.kopf ?? {}).map(([k, v]) => [k.toLowerCase(), v]));
    pruefe(!("cookie" in kopf) && !("referer" in kopf) && /^text\/plain/.test(kopf["content-type"] ?? "") && a[0]?.url === `${DIENST}/fehler`,
      `ohne Cookie und Referrer, als text/plain an ${DIENST}/fehler (Koepfe: ${Object.keys(kopf).sort().join(", ")}; content-type ${kopf["content-type"] ?? "-"}; an ${a[0]?.url ?? "-"})`);
    pruefe(gleich(JSON.parse(await g.werten(`localStorage.getItem("fehntjer-woelfe:fehlerberichte")`)), { tag: HEUTE, n: 1 })
      && !JSON.stringify(await g.werten(`localStorage.getItem("fehntjer-woelfe:fehlerberichte")`)).includes("pruefung01"),
      "der Tageszaehler steht unter eigenem Schluessel: nur Tag und Zahl");
    const gespeichert = JSON.stringify(b[0] ?? {});
    pruefe(!VERBOTEN.test(gespeichert) && !/127\.0\.0\.1|::1/.test(gespeichert), "in der Datenbank ebenso nichts davon, und keine IP");
    const aufgeloest = f.stelle ? aufloesen(stellenIn(f.stelle)[0], quellkartenOrdner(BAU)) : { fehler: "keine Stelle" };
    pruefe(!aufgeloest.fehler && /^(src|node_modules)\//.test(aufgeloest.quelle ?? ""),
      `fehler-aufloesen fuehrt die Stelle auf die Quelle zurueck: ${f.stelle} -> ${aufgeloest.quelle}:${aufgeloest.quellZeile}${aufgeloest.funktion ? ` in ${aufgeloest.funktion}` : ""}${aufgeloest.fehler ?? ""}`);
    await g.zu();
  }

  // b. Mitten im Level
  console.log("3b. Fehler mitten im Level");
  await leeren();
  {
    const g = await geraet();
    pruefe(await bis(async () => (await g.werten(`document.documentElement.dataset.spiel`)) === "menue", 40000), "ohne Absturz: das Menue steht");
    await schlaf(800);
    await g.taste("Enter", "Enter", 13);
    pruefe(await bis(async () => (await g.werten(`document.documentElement.dataset.spiel`)) === "level", 40000), "Enter auf „Los!“: das erste Level laeuft");
    await schlaf(1500);
    await g.werten(`void (window.__wirf = true)`);
    await g.taste("Escape", "Escape", 27);
    const kam = await bis(async () => (await berichte()).length > 0, 10000);
    const b = (await berichte())[0]?.beispiel ?? {};
    pruefe(kam && b.zustand === "level" && b.level === "probe" && b.modus === "allein" && b.szene === "level",
      `ein Bericht mit Level und Spielart (${b.szene}/${b.zustand}, ${b.level}, ${b.modus}): ${b.text}`);
    await g.zu();
  }

  // c./d./e. Was nichts senden darf
  const nichts = async (titel, wahl) => {
    await leeren();
    const g = await geraet({ absturz: true, ...wahl });
    const da = await bis(async () => !!(await startfehler(g)), 40000);
    await schlaf(3000);
    const n = (await berichte()).length, a = g.anfragen().length;
    pruefe(da && n === 0 && a === 0, `${titel}: der Fehlerzustand steht, aber kein Bericht (${n}) und keine Anfrage (${a})`);
    return g;
  };
  console.log("3c. Schalter aus");
  await (await nichts("Fehlerberichte aus", { einstellungen: { version: 1, fehlerberichte: false } })).zu();
  console.log("3d. Tagesgrenze");
  {
    const g = await nichts(`schon ${TAGES_GRENZE} heute`, { zaehler: { tag: HEUTE, n: TAGES_GRENZE } });
    pruefe(gleich(JSON.parse(await g.werten(`localStorage.getItem("fehntjer-woelfe:fehlerberichte")`)), { tag: HEUTE, n: TAGES_GRENZE }), "der Zaehler bleibt stehen");
    await g.zu();
  }
  {
    await leeren();
    const g = await geraet({ absturz: true, zaehler: { tag: "2020-01-01", n: TAGES_GRENZE } });
    await bis(async () => !!(await startfehler(g)), 40000);
    pruefe(await bis(async () => (await berichte()).length === 1, 10000), "ein voller Zaehler von einem anderen Tag haelt nicht auf");
    await g.zu();
  }
  console.log("3e. Direktstart mit ?level=");
  await (await nichts("?level=probe", { url: `${SPIEL}?level=probe` })).zu();

  console.log("3f. Quellkarten beim Spiel-Server");
  {
    const js = readdirSync(join(BAU, "assets")).filter((d) => d.endsWith(".js"));
    const antworten = await Promise.all(js.map((d) => fetch(`${SPIEL}assets/${d}.map`).then(async (r) => ({ status: r.status, text: await r.text() }))));
    pruefe(antworten.every((r) => r.status === 404 && !r.text.includes("\"mappings\"")), `nicht abrufbar: ${js.map((d) => `assets/${d}.map`).join(", ")} -> ${antworten.map((r) => r.status).join(", ")}`);
  }

  // --- 4. Der Schalter unter "Für Erwachsene" (Entwicklungsserver, damit die Szene erreichbar ist) ---
  console.log("4. Der Schalter unter „Für Erwachsene“");
  const vitePort = await freierPort();
  const vite = spawn(process.execPath, [join(WURZEL, "node_modules", "vite", "bin", "vite.js"), "--port", String(vitePort), "--strictPort", "--host", "127.0.0.1"],
    { cwd: WURZEL, env: { ...process.env, VITE_ABGLEICH_DIENST: DIENST }, stdio: "ignore" });
  aufraeumen.unshift(() => { try { vite.kill(); } catch { /* weg */ } if (WINDOWS) spawn("taskkill", ["/PID", String(vite.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); });
  if (!(await bis(() => fetch(`http://127.0.0.1:${vitePort}/`).then((r) => r.ok), 40000))) throw new Error("Vite kam nicht hoch");
  for (const [breite, hoehe, mobil, name] of [[1280, 800, false, "1280x800"], [844, 390, true, "844x390"]]) {
    const g = await geraet({ breite, hoehe, mobil, url: `http://127.0.0.1:${vitePort}/` });
    const M = `messhaken.scene.getScene("menue")`;
    if (!pruefe(await bis(() => g.werten(`!!globalThis.messhaken && messhaken.scene.isActive("menue") && ${M}.knoepfe.length > 0`), 60000), `${name}: das Menue steht`)) { await g.zu(); continue; }
    const foto = async (datei) => {
      if (!FOTOS) return;
      mkdirSync(FOTOS, { recursive: true });
      const { data } = await g.s("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(FOTOS, `${datei}.png`), Buffer.from(data, "base64"));
    };
    /**
     * Was nicht passt: ein Text ausserhalb der Tafel (1000 x 556 um 640, 372), zwei Texte oder ein
     * Text und ein fremder Knopf, die sich ueberlappen, ein Wort breiter als sein Knopf. Leer heisst gut.
     */
    const ueberlauf = () => g.werten(`(() => { const m = ${M}, raus = [];
      // Die Tastenzeile unten steht mit Absicht unter der Tafel.
      const texte = m.ebene.list.filter((o) => typeof o.text === "string" && o.text && o.visible && o !== m.tastenZeile), b = (o) => o.getBounds();
      const ueber = (p, q) => p.x < q.x + q.width - 1 && q.x < p.x + p.width - 1 && p.y < q.y + q.height - 1 && q.y < p.y + p.height - 1;
      for (const t of texte) { const r = b(t), f = m.tafelMass ?? { links: 140, rechts: 1140, oben: 94, unten: 650 }; if (r.x < f.links || r.right > f.rechts || r.y < f.oben || r.bottom > f.unten) raus.push("ausserhalb: " + t.text); }
      texte.forEach((t, i) => texte.slice(i + 1).forEach((u) => { if (ueber(b(t), b(u))) raus.push("Text auf Text: " + t.text + " / " + u.text); }));
      for (const k of m.knoepfe) { const r = k.rahmen.getBounds();
        for (const t of texte) { const tb = b(t), drin = Math.abs(t.x - k.rahmen.x) < r.width / 2 && Math.abs(t.y - k.rahmen.y) < r.height / 2;
          if (drin && tb.width > r.width - 12) raus.push("zu breit fuer " + k.name + ": " + t.text);
          if (!drin && ueber(tb, r)) raus.push("Text auf Knopf " + k.name + ": " + t.text); } }
      m.knoepfe.forEach((k, i) => m.knoepfe.slice(i + 1).forEach((l) => { if (ueber(k.rahmen.getBounds(), l.rahmen.getBounds())) raus.push("Knopf auf Knopf: " + k.name + " / " + l.name); }));
      const c = messhaken.canvas.getBoundingClientRect();
      if (c.right > innerWidth + 1 || c.bottom > innerHeight + 1 || document.scrollingElement.scrollWidth > innerWidth + 1) raus.push("das Spielbild ragt aus dem Fenster");
      return raus; })()`);
    await g.werten(`void ${M}.zeigen("erwachsene")`);
    await schlaf(400);
    const namen = await g.werten(`${M}.knoepfe.map((k) => k.name)`);
    // Sieben Zeilen: Profile, Online, Eltern-PIN (ADR 0106), App, Bonus-Quiz, Fehlerberichte und Levelmaker (fuer alle, ADR 0104).
    pruefe(namen.includes("fehlerberichte") && namen.includes("levelmaker-eltern") && namen.includes("pin") && namen.filter((n) => n !== "zurueck").length === 7,
      `${name}: „Für Erwachsene“ mit sieben Zeilen, darunter „Eltern-PIN“, „Fehlerberichte“ und „Levelmaker“ (${namen.join(", ")})`);
    let fehler = await ueberlauf();
    pruefe(fehler.length === 0, `${name}: „Für Erwachsene“ ohne Ueberlauf${fehler.length ? ": " + fehler.join("; ") : ""}`);
    await foto(`fehlerberichte-erwachsene-${name}`);
    await g.werten(`void ${M}.zeigen("fehlerberichte")`);
    await schlaf(400);
    const gewaehlt = () => g.werten(`${M}.knoepfe[${M}.wahl]?.name`);
    const steht = (w) => g.werten(`${M}.ebene.list.some((o) => o.text === ${jsWert(w)})`);
    pruefe((await gewaehlt()) === "fehler-an" && await steht("✓ An") && await steht("Aus") && await steht("Fehlerberichte senden"),
      `${name}: „Fehlerberichte senden“, zuerst „✓ An“, die Wahl darauf`);
    const satz = await g.werten(`${M}.ebene.list.find((o) => o.name === "fehler-satz")?.text ?? ""`);
    pruefe(satz.split(/[.!?](\s|$)/).filter((x) => x && x.trim()).length <= 2 && !/Dienst|Treff|bgleich|https?:|[()]/.test(satz) && /Namen/.test(satz),
      `${name}: ein kurzer Satz fuer Eltern, ohne Fachwoerter und Klammern („${satz}“)`);
    fehler = await ueberlauf();
    pruefe(fehler.length === 0, `${name}: „Fehlerberichte“ ohne Ueberlauf${fehler.length ? ": " + fehler.join("; ") : ""}`);
    await foto(`fehlerberichte-an-${name}`);
    if (!mobil) {
      // Mit der Maus auf "Aus", wie ein Erwachsener: Das Spielbild ist 1280 x 720, umgerechnet auf die Seite.
      const p = await g.werten(`(() => { const k = ${M}.knoepfe.find((k) => k.name === "fehler-aus"), r = messhaken.canvas.getBoundingClientRect();
        return { x: r.left + k.x * r.width / 1280, y: r.top + k.y * r.height / 720 }; })()`);
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) { await g.s("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(70); }
      await schlaf(300);
      const e = JSON.parse(await g.werten(`localStorage.getItem("fehntjer-woelfe:einstellungen")`) ?? "{}");
      pruefe(e.fehlerberichte === false && (await gewaehlt()) === "fehler-aus" && await steht("✓ Aus"), "„Aus“ mit der Maus: gemerkt, „✓ Aus“ rot gefuellt, die Wahl darauf");
      await foto("fehlerberichte-aus-1280x800");
      await g.taste("Escape", "Escape", 27);
      await schlaf(300);
      pruefe((await g.werten(`${M}.seite`)) === "erwachsene" && (await gewaehlt()) === "fehlerberichte", "Esc: zurueck zu „Für Erwachsene“, die Wahl auf „Fehlerberichte“");
    }
    await g.zu();
  }
} catch (f) {
  pruefe(false, `Abbruch: ${f.stack ?? f}`);
} finally {
  await ende();
}

console.log(`\nfehlerbericht-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
process.exit(rot ? 1 : 0);
