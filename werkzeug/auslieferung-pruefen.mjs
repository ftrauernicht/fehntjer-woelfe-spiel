#!/usr/bin/env node
/**
 * Prueft das GEBAUTE Spiel so, wie der Betrieb es ausliefert (ADR 0054): die Dateien
 * aus ausgabe/spiel hinter dem echten deploy/Caddyfile (Spiel-Host), der
 * Abgleich-Dienst auf einem ZWEITEN Host mit CORS, dazu eine Vereinsseite, die
 * das Spiel als iframe einbettet, und eine fremde Seite, die es nicht darf.
 * Alles auf 127.0.0.1/localhost, mit einem kopflosen Chrome.
 *
 *   Phase 1 (ohne Dienst):  npx vite build
 *                           node werkzeug/auslieferung-pruefen.mjs --phase 1
 *   Phase 2 (mit Dienst):   VITE_ABGLEICH_DIENST=http://127.0.0.1:5291 npx vite build
 *                           node werkzeug/auslieferung-pruefen.mjs --phase 2
 *   (Der Atlas muss schon gebaut sein; npm run spiel:bauen hat das erledigt.)
 *
 * Umgebung: CADDY_PFAD (Caddy, eine Datei: https://github.com/caddyserver/caddy/releases),
 * CHROME_PFAD, --port fuer Chrome (9817). Braucht die Pruefabhaengigkeiten des
 * Dienstes (npm install in server/).
 *
 * Geprueft: Kopfzeilen (CSP, Zwischenspeicher, Kompression, Manifest); das Spiel
 * laeuft unter der CSP ohne Verstoss; Phase 1 fragt NIE ein Netz, Phase 2 gleicht
 * ueber den anderen Host ab; die CSP wirkt (ein eingeschleustes Skript wird
 * geblockt); die Druckseite erbt sie und sieht trotzdem richtig aus; die Kamera
 * geht; eingebettet geht Vollbild mit allow="fullscreen" und fehlt still ohne;
 * eine fremde Seite darf das Spiel nicht einbetten; der Service Worker kommt mit
 * no-cache und laeuft unter der CSP (ADR 0079).
 */
import { spawn } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { createServer as netzServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsWert } from "./mess-chrome.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { anlegen, leer, INDEX_SCHLUESSEL } from "../src/logik/profile.ts";
import { linkBauen } from "../src/logik/kopplung.ts";
import { qrCode, qrSvg } from "../src/logik/qr.ts";
import { karteSeite } from "../src/spiel/karte-druck.ts";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SPIEL = join(WURZEL, "ausgabe", "spiel");
const CADDY = process.env.CADDY_PFAD ?? "caddy";
const CHROME = process.env.CHROME_PFAD ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const arg = (name, vor) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : vor; };
const CDP_PORT = Number(arg("--port", 9817));
const PHASE = Number(arg("--phase", 2));
/** Fest, weil der Bau die Adresse enthaelt. */
const DIENST = "http://127.0.0.1:5291";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
/**
 * Eine Zeile je Pruefung. Im Text stehen auch Kopfzeilen, Adressen und Fehler
 * aus Server und Seite; ein Zeilenumbruch darin koennte eine eigene "gruen"-Zeile
 * vortaeuschen. Darum wird er zu " | ", und ein einzelnes CR faellt weg.
 */
const einzeilig = (text) => String(text).replace(/\r?\n\s*/g, " | ").replace(/\n|\r/g, "");
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${einzeilig(text)}`); };
const freierPort = () => new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const bis = async (frage, frist = 15000) => { const ab = Date.now(); while (Date.now() - ab < frist) { if (await frage().catch(() => false)) return true; await schlaf(200); } return false; };

const aufraeumen = [];
try {
  console.log(`Auslieferung wie im Betrieb, Phase ${PHASE} (ADR 0054)`);

  // --- 1. Der Bau ----------------------------------------------------------
  const js = readdirSync(join(SPIEL, "assets")).filter((d) => d.endsWith(".js"));
  const code = js.map((d) => readFileSync(join(SPIEL, "assets", d), "utf8")).join("\n");
  pruefe(code.includes(DIENST) === (PHASE === 2),
    PHASE === 2 ? `der Bau kennt den Dienst (${DIENST})` : "der Bau kennt keinen Dienst");
  pruefe(!/onclick=|new Function\(|\beval\(/.test(code), "kein eval, kein new Function, kein onclick im Bau (sonst braeuchte die CSP Ausnahmen)");

  // --- 2. Drei Hosts: Spiel (Caddy), Dienst, Vereinsseite und eine fremde Seite ------------
  const vereinPort = await freierPort(), fremdPort = await freierPort(), caddyPort = await freierPort();
  const SPIEL_URL = `http://127.0.0.1:${caddyPort}/`;
  const VEREIN = `http://localhost:${vereinPort}`, FREMD = `http://localhost:${fremdPort}`;

  const db = await pglite();
  aufraeumen.push(() => db.schliessen());
  const dienst = await dienstStarten({ port: 5291, datenbank: db, herkunft: `${new URL(SPIEL_URL).origin},${VEREIN}` });
  aufraeumen.push(() => dienst.schliessen(1000));

  const xdg = mkdtempSync(join(tmpdir(), "caddy-pruefen-"));
  const caddy = spawn(CADDY, ["run", "--config", join(WURZEL, "deploy", "Caddyfile"), "--adapter", "caddyfile"], {
    env: { ...process.env, SPIEL_PORT: String(caddyPort), SPIEL_WURZEL: SPIEL, XDG_CONFIG_HOME: xdg, XDG_DATA_HOME: xdg,
      // Wie im Betrieb: Phase 1 leer (nur 'self'), Phase 2 der Dienst.
      SPIEL_DIENST: PHASE === 2 ? DIENST : "", SPIEL_EINBETTEN: VEREIN },
    stdio: ["ignore", "ignore", "pipe"],
  });
  let caddyFehler = "";
  caddy.stderr.on("data", (c) => { caddyFehler += c; });
  caddy.on("error", (f) => { caddyFehler += f.message; });
  aufraeumen.push(() => { caddy.kill(); rmSync(xdg, { recursive: true, force: true }); });
  if (!(await bis(() => fetch(SPIEL_URL).then((r) => r.ok), 10000))) throw new Error(`Caddy kam nicht hoch (CADDY_PFAD?): ${caddyFehler.slice(-400)}`);

  /** Eine Seite, die das Spiel zweimal einbettet: mit und ohne Erlaubnis fuer Vollbild. */
  const einbetten = (url) => `<!doctype html><meta charset="utf-8"><title>Einbettung</title>
    <iframe id="mit" src="${url}?mit" allow="fullscreen; camera" style="position:absolute;left:0;top:0;width:640px;height:360px;border:0"></iframe>
    <iframe id="ohne" src="${url}?ohne" style="position:absolute;left:0;top:380px;width:640px;height:360px;border:0"></iframe>`;
  for (const port of [vereinPort, fremdPort]) {
    const s = createServer((_, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(einbetten(SPIEL_URL)); });
    await new Promise((r) => s.listen(port, "127.0.0.1", r));
    aufraeumen.push(() => new Promise((r) => { s.closeAllConnections(); s.close(r); }));
  }

  // --- 3. Kopfzeilen -------------------------------------------------------------
  const kopf = async (pfad, mehr = {}) => (await fetch(SPIEL_URL + pfad, { headers: mehr })).headers;
  const start = await kopf("");
  const CSP = start.get("content-security-policy") ?? "";
  pruefe(/script-src 'self';/.test(CSP) && /object-src 'none'/.test(CSP), "index.html mit CSP: Skripte nur aus Dateien");
  pruefe(PHASE === 2 ? new RegExp(`connect-src 'self' ${DIENST} data: blob:;`).test(CSP) : /connect-src 'self'\s+data: blob:;/.test(CSP),
    PHASE === 2 ? "Verbindungen nur zum eigenen Host und zum Dienst (connect-src)" : "Phase 1, SPIEL_DIENST leer: Verbindungen nur zum eigenen Host");
  pruefe(CSP.endsWith(`frame-ancestors 'self' ${VEREIN}`), "einbetten duerfen nur das Spiel selbst und die Vereinsseite (frame-ancestors)");
  pruefe(start.get("cache-control") === "no-cache", "index.html: no-cache (jedes Mal nachfragen)");
  pruefe((start.get("permissions-policy") ?? "").includes("camera=(self)"), "Kamera nur fuer das Spiel selbst (Permissions-Policy)");
  pruefe(!start.get("x-frame-options"), "kein X-Frame-Options (es wuerde die Einbettung verbieten; frame-ancestors regelt sie)");
  const asset = await kopf(`assets/${js[0]}`, { "accept-encoding": "gzip, zstd" });
  pruefe(asset.get("cache-control") === "public, max-age=31536000, immutable", "gehashte Dateien unter assets/: ein Jahr, immutable");
  pruefe(/gzip|zstd/.test(asset.get("content-encoding") ?? ""), `komprimiert (${asset.get("content-encoding")})`);
  // Atlas und Kulisse tragen seit ADR 0056 einen Fingerabdruck im Namen wie der Code.
  const dateien = readdirSync(join(SPIEL, "assets"));
  const atlasJson = dateien.find((d) => /^wolf-[0-9a-f]{10}\.json$/.test(d));
  const atlasBild = dateien.find((d) => /^wolf-[0-9a-f]{10}\.webp$/.test(d));
  const atlasKopf = atlasJson ? await kopf(`assets/${atlasJson}`, { "accept-encoding": "gzip, zstd" }) : null;
  pruefe(atlasKopf?.get("cache-control") === "public, max-age=31536000, immutable" && /gzip|zstd/.test(atlasKopf.get("content-encoding") ?? ""),
    `Atlas-JSON mit Fingerabdruck (${atlasJson}): immutable und komprimiert`);
  pruefe(atlasBild !== undefined && (await kopf(`assets/${atlasBild}`)).get("content-type") === "image/webp", `Wolf als WebP (${atlasBild})`);
  pruefe(!dateien.some((d) => /^(kulisse|wolf)\.png$/.test(d)) && (await fetch(SPIEL_URL + "kulisse.png")).status === 404,
    "die Werkzeugblaetter kulisse.png und wolf.png werden nicht ausgeliefert");
  pruefe((await kopf("manifest.webmanifest")).get("content-type")?.startsWith("application/manifest+json"), "Manifest mit richtigem Typ");
  pruefe(!start.get("server"), "kein Server-Kopf");
  // Der Service Worker (ADR 0079): Er muss jedes Mal nachgefragt werden, sonst haengt ein alter Stand fest.
  const sw = await kopf("sw.js");
  pruefe(sw.get("cache-control") === "no-cache" && /javascript/.test(sw.get("content-type") ?? ""),
    `sw.js: no-cache und als Skript (${sw.get("cache-control")}, ${sw.get("content-type")})`);

  // --- 4. Chrome ----------------------------------------------------------------
  const profilOrdner = mkdtempSync(join(tmpdir(), "auslieferung-chrome-"));
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profilOrdner}`,
    "--no-first-run", "--no-default-browser-check", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
    "--window-size=1280,800", "about:blank"], { stdio: "ignore" });
  aufraeumen.push(() => {
    try { spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }); } catch { chrome.kill(); }
    setTimeout(() => rmSync(profilOrdner, { recursive: true, force: true }), 500);
  });
  let ziel = null;
  for (let i = 0; i < 80 && !ziel; i++) {
    await schlaf(250);
    try { ziel = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* noch nicht */ }
  }
  if (!ziel) throw new Error("Chrome kam nicht hoch");
  const ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0;
  const offen = new Map(), ausnahmen = [], anfragen = [], rahmen = new Map(), protokoll = [];
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
    if (n.method === "Runtime.exceptionThrown") ausnahmen.push(`${n.sessionId ? "iframe: " : ""}${n.params.exceptionDetails.exception?.description ?? n.params.exceptionDetails.text}`);
    if (n.method === "Log.entryAdded") protokoll.push(n.params.entry.text);
    if (n.method === "Network.requestWillBeSent" && !n.sessionId) anfragen.push({ methode: n.params.request.method, url: n.params.request.url, art: n.params.type });
    if (n.method === "Target.attachedToTarget") {
      rahmen.set(n.params.sessionId, { id: n.params.targetInfo.targetId, url: n.params.targetInfo.url });
      void cdp("Runtime.enable", {}, n.params.sessionId);
      void cdp("Runtime.runIfWaitingForDebugger", {}, n.params.sessionId);
    }
    if (n.method === "Target.detachedFromTarget") rahmen.delete(n.params.sessionId);
    // Beim Anhaengen steht die Adresse oft noch nicht fest; sie kommt nach.
    if (n.method === "Target.targetInfoChanged") for (const [s, z] of rahmen) if (z.id === n.params.targetInfo.targetId) z.url = n.params.targetInfo.url;
  };
  const cdp = (method, params = {}, sessionId) => new Promise((r) => {
    const i = ++nr; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const werten = async (ausdruck, { geste = false, sitzung } = {}) => {
    const a = await cdp("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true, userGesture: geste }, sitzung);
    if (a.result?.exceptionDetails) throw new Error(a.result.exceptionDetails.exception?.description ?? "Fehler in der Seite");
    return a.result?.result?.value;
  };
  await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Network.enable"); await cdp("Log.enable");
  // iframes anderer Hosts laufen in eigenen Prozessen; so kommt man an sie heran.
  await cdp("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: false, flatten: true });

  // Ein Profil und der Schalter "Weiterspielen" an, bevor das Spiel startet -
  // in Phase 1 darf trotzdem nichts das Geraet verlassen.
  const profile = anlegen(leer(), { id: "pruefung01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
  const einstellungen = { version: 1, landschaft: true, touch: "auto", abgleich: true };
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
    window.__csp = [];
    addEventListener("securitypolicyviolation", (e) => window.__csp.push(e.effectiveDirective + " " + e.blockedURI));
    if (location.origin === ${jsWert(new URL(SPIEL_URL).origin)} && !localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) {
      localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(profile))});
      localStorage.setItem("fehntjer-woelfe:einstellungen", ${jsWert(JSON.stringify(einstellungen))});
    }` });
  await cdp("Page.navigate", { url: SPIEL_URL });
  pruefe(await bis(() => werten(`!!document.querySelector("canvas")`)), "das Spiel startet unter der CSP");

  const beimDienst = () => db.abfrage("SELECT count(*)::int AS n FROM abgleich_profil WHERE id = 'pruefung01'").then((r) => r.rows[0].n === 1);
  if (PHASE === 2) {
    pruefe(await bis(beimDienst), "Phase 2: das Spiel gleicht mit dem Dienst auf dem anderen Host ab (CORS, connect-src)");
  } else {
    await schlaf(5000);
    const fremd = anfragen.filter((a) => !a.url.startsWith(SPIEL_URL) && !a.url.startsWith("data:") && !a.url.startsWith("blob:"));
    pruefe(fremd.length === 0 && anfragen.every((a) => a.methode === "GET") && !(await beimDienst()),
      `Phase 1: kein Abgleich, keine Anfrage ausser den eigenen Dateien, obwohl der Schalter an ist (${anfragen.length} GET, fremd: ${fremd.map((a) => a.url).join(" ") || "keine"})`);
  }
  await schlaf(1000);
  pruefe((await werten("window.__csp")).length === 0 && ausnahmen.length === 0,
    `kein CSP-Verstoss, kein Fehler im Spiel (${[...await werten("window.__csp"), ...ausnahmen].join(" | ") || "keiner"})`);

  // Der Service Worker meldet sich unter der CSP an und legt den Vorrat an (ADR 0079).
  pruefe(await bis(() => werten(`navigator.serviceWorker.getRegistration().then(async (r) => !!r?.active && !!navigator.serviceWorker.controller
    && (await caches.keys()).some((k) => k.startsWith("fw-")))`), 30000) && (await werten("window.__csp")).length === 0,
    "der Service Worker laeuft unter der CSP, ist Herr der Seite und hat seinen Vorrat (fw-…)");

  // Wirkt die CSP? Ein eingeschleustes Skript muss geblockt werden.
  pruefe(await werten(`(async () => { const s = document.createElement("script"); s.textContent = "window.__boese = 1";
    document.head.append(s); await new Promise((r) => setTimeout(r, 100)); return window.__boese === undefined && window.__csp.some((v) => v.startsWith("script-src")); })()`),
    "die CSP wirkt: ein eingeschleustes Skript laeuft nicht");

  // Die Druckseite: echtes HTML aus src/spiel/karte-druck.ts, in ein Fenster wie beim Tippen auf "Drucken".
  // Als Spielbild ein echtes PNG aus dem Bau (im Spiel kommt es aus renderer.snapshotArea).
  const PNG = `data:image/png;base64,${readFileSync(join(SPIEL, "symbol-192.png")).toString("base64")}`;
  const html = karteSeite({ name: "Flinker Wolf 7", bild: PNG, bis: "14:32",
    qrSvg: qrSvg(qrCode(linkBauen(SPIEL_URL, "pruefung01", "abcdefghijklmnopqrstuvwxyz")), 4) });
  pruefe(!/\son[a-z]+=/i.test(html) && !/<script/i.test(html), "die Druckseite hat kein Skript in sich (kein onclick)");
  const druck = await werten(`(async () => {
    const f = window.open("");
    if (!f) return { offen: false };
    f.document.open(); f.document.write(${jsWert(html)}); f.document.close();
    const verstoss = [];
    f.document.addEventListener("securitypolicyviolation", (e) => verstoss.push(e.effectiveDirective));
    const img = f.document.querySelector("img.bild");
    await new Promise((r) => (img.complete ? r() : img.addEventListener("load", r, { once: true })));
    const s = f.document.createElement("script"); s.textContent = "window.__boese = 1"; f.document.head.append(s);
    await new Promise((r) => setTimeout(r, 100));
    const e = { offen: true, gestrichelt: f.getComputedStyle(f.document.querySelector(".karte")).borderTopStyle,
      bild: img.naturalWidth, qr: !!f.document.querySelector(".qr svg"), knopf: !!f.document.getElementById("drucken"),
      geerbt: f.__boese === undefined && verstoss.includes("script-src-elem") };
    f.close();
    return e;
  })()`, { geste: true });
  pruefe(druck.offen && druck.gestrichelt === "dashed" && druck.bild === 192 && druck.qr && druck.knopf,
    `Druckseite unter der CSP: Stil, Spielbild (data:), QR (SVG), Knopf (${JSON.stringify(druck)})`);
  pruefe(druck.geerbt, "das Druckfenster erbt die CSP (ein Skript darin wird geblockt)");

  // Die Kamera, wie beim Lesen der Spielerkarte.
  const kamera = await werten(`(async () => {
    const strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.srcObject = strom;
    document.body.append(v); await v.play(); await new Promise((r) => setTimeout(r, 300));
    const b = v.videoWidth; strom.getTracks().forEach((t) => t.stop()); v.remove(); return b;
  })()`, { geste: true }).catch((f) => f.message);
  pruefe(typeof kamera === "number" && kamera > 0, `die Kamera liefert ein Bild (Breite ${kamera})`);
  const nachher = (await werten("window.__csp")).filter((v) => !v.startsWith("script-src"));
  pruefe(nachher.length === 0, `auch danach kein weiterer Verstoss (${nachher.join(" | ") || "keiner"})`);

  // --- 5. Eingebettet auf der Vereinsseite ----------------------------------------------
  await cdp("Target.setDiscoverTargets", { discover: true });
  const sitzung = (wo) => [...rahmen].find(([, z]) => z.url.includes(`?${wo}`))?.[0] ?? "keine";
  ausnahmen.length = 0;
  await cdp("Page.navigate", { url: VEREIN });
  const laeuftIn = (wo) => werten(`!!document.querySelector("canvas")`, { sitzung: sitzung(wo) });
  pruefe(await bis(async () => (await laeuftIn("mit")) && (await laeuftIn("ohne"))),
    `die Vereinsseite darf das Spiel einbetten (zweimal; Rahmen: ${[...rahmen.values()].map((z) => z.url).join(" ")})`);
  await schlaf(1500);
  pruefe(await werten("document.fullscreenEnabled", { sitzung: sitzung("mit") }) === true
    && await werten("document.fullscreenEnabled", { sitzung: sitzung("ohne") }) === false,
    "Vollbild moeglich mit allow=\"fullscreen\", sonst nicht (dann zeigt das Menue keinen Knopf dafuer)");
  /** Ein Finger tippt mitten in einen der beiden Rahmen: so loest das Spiel Vollbild aus (vollbild.ts). */
  const tippen = async (y) => {
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 320, y }] });
    await schlaf(60);
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await schlaf(700);
  };
  await tippen(560);
  pruefe(await werten("!!document.fullscreenElement", { sitzung: sitzung("ohne") }) === false
    && await werten("!!document.fullscreenElement") === false && ausnahmen.length === 0,
    `ohne Erlaubnis: der erste Fingertipp laesst Vollbild still weg, kein Fehler (${ausnahmen.join(" | ") || "keiner"})`);
  await tippen(180);
  pruefe(await werten("!!document.fullscreenElement", { sitzung: sitzung("mit") }) === true,
    "mit allow=\"fullscreen\": der erste Fingertipp bringt das eingebettete Spiel ins Vollbild");
  pruefe(ausnahmen.length === 0, `eingebettet kein Fehler im Spiel (${ausnahmen.join(" | ") || "keiner"})`);

  // --- 6. Eine fremde Seite darf nicht einbetten ------------------------------------------------
  protokoll.length = 0;
  await cdp("Page.navigate", { url: FREMD });
  await schlaf(3000);
  const verweigert = protokoll.filter((t) => /frame-ancestors/.test(t)).length;
  const zuSehen = [];
  for (const [s] of rahmen) zuSehen.push(await werten(`!!document.querySelector("canvas")`, { sitzung: s }).catch(() => false));
  pruefe(!zuSehen.some(Boolean) && verweigert === 2,
    `eine fremde Seite bekommt das Spiel nicht in ihre iframes (frame-ancestors, ${verweigert} von 2 verweigert)`);
  ws.close();
} catch (f) {
  rot++;
  console.log(`  ROT    ${f.stack ?? f}`);
} finally {
  for (const a of aufraeumen.reverse()) { try { await a(); } catch { /* weiter */ } }
}
console.log(`\nauslieferung-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
process.exit(rot ? 1 : 0);
