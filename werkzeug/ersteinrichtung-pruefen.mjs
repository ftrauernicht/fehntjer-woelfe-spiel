#!/usr/bin/env node
/**
 * DIE ERSTEINRICHTUNG (ADR 0092) - im gebauten Spiel und im Entwicklungsserver.
 *
 *   npm run spiel:bauen                    (oder npx vite build mit fertigem Atlas)
 *   node werkzeug/ersteinrichtung-pruefen.mjs [--port 9241] [--dienst-port 5391] [--fotos <ordner>]
 *
 * Braucht den Bau in ausgabe/spiel, den Atlas und die Abhaengigkeiten des Dienstes
 * (npm ci in server/). Startet selbst, raeumt selbst ab:
 *
 *   1. Der GEBAUTE Stand (ausgabe/spiel, eigener kleiner Server, je Geraet ein frischer
 *      Browser-Kontext). Ohne Messhaken: Den Schritt nennt `data-einrichtung` an <html>,
 *      bedient wird mit der Tastatur, wie ein Kind mit Tastatur es taete.
 *        a  erster Start: die Einrichtung erscheint (Name), noch kein Profil gespeichert
 *        b  Neuladen beim Namen: wieder die Einrichtung, weiter kein Profil
 *        c  Enter: Profil angelegt, "Gib das Gerät kurz deinen Eltern"; Neuladen jetzt: Menue
 *        d  "Später": Standardwerte bleiben, "Los geht's" startet Level 1, danach keine Einrichtung
 *        e  ein Geraet mit Profil sieht sie nie
 *   2. Der Entwicklungsserver mit Dienstadresse (Abgleich-Dienst auf PGlite) und `?einrichtung`,
 *      mit Messhaken und der Maus, auf 1280 x 800 und 844 x 390:
 *        a  jede Seite der Einrichtung ohne Ueberlauf (Texte in der Tafel, nichts ueberlappt)
 *        b  der Wolf gruesst (Jubelbild, kleine Huepfer)
 *        c  Elternschranke falsch und richtig; Online ueber den vorhandenen Schalter an,
 *           Klasse gesetzt, Fehlerberichte aus; ohne Netz der Hinweis beim Online-Schalter;
 *           nach "Fertig" die Frage "Eltern-PIN festlegen?", "Später" (und Esc) ohne PIN weiter
 *        d  "Schon auf einem anderen Gerät gespielt?" fuehrt durch Schranke und Schalter
 *           in die Kopplung; mit den acht Bildern eines anderen Geraets ist das Profil da
 *        e  Neuladen nach dem Namen: Menue; Geraet mit Profil: Menue; ohne `?einrichtung`
 *           im Entwicklungsserver das Menue wie vorher (die anderen Pruefungen bauen darauf)
 *      und auf 390 x 844 hochkant (ADR 0107): die Elternseiten in der Spalte mit Lupe, kein
 *      Dreh-Hinweis, kleinste Schrift mindestens 12 Bildpunkte, nichts ausserhalb der Spalte, der
 *      Finger trifft durch die Lupe; ebenso die uebrigen Seiten unter "Für Erwachsene" (Profile mit
 *      Rueckfragenummer, Karte und Loeschen, Bonus-Quiz, Fehlerberichte, Spenden, der Kasten "Als App"
 *      mit Family Link); dazu die Eltern-PIN (ADR 0106): im Schritt der Einrichtung
 *      "Festlegen", falsch, richtig,
 *      Wartezeit nach drei falschen, "PIN vergessen?" mit Loeschen nach 24 Stunden
 *
 * In der CI mit CHROME_SCHALTER="--disable-gpu --disable-software-rasterizer": Canvas statt
 * WebGL und die groessere Schrift des Linux-Runners. Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createServer as netzServer } from "node:net";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsWert } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { lesen as einstellungenLesen, VOR } from "../src/logik/einstellungen.ts";
import { anlegen, INDEX_SCHLUESSEL, leer, schluessel } from "../src/logik/profile.ts";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const CDP_PORT = Number(arg("--port", 9241)), DIENST_PORT = Number(arg("--dienst-port", 5391)), FOTOS = arg("--fotos", null);
const BAU = join(WURZEL, "ausgabe", "spiel");
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };
const freierPort = () => new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const bis = async (frage, frist = 15000) => { const ab = Date.now(); while (Date.now() - ab < frist) { if (await frage().catch(() => false)) return true; await schlaf(150); } return false; };
const EINST = "fehntjer-woelfe:einstellungen";
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

if (!existsSync(join(BAU, "index.html"))) {
  console.log(`  ROT    kein Bau in ${BAU} - erst npm run spiel:bauen`);
  process.exit(1);
}

const aufraeumen = [];
const ende = async () => { for (const f of aufraeumen.splice(0)) await Promise.resolve().then(f).catch(() => {}); };
process.on("SIGINT", () => { void ende().then(() => process.exit(1)); });

try {
  // --- Server: der Bau wie hinter Caddy, der Dienst auf PGlite, Chrome ---------------------------
  const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp",
    ".png": "image/png", ".webmanifest": "application/manifest+json", ".css": "text/css", ".svg": "image/svg+xml" };
  const spielPort = await freierPort();
  const spielServer = createServer((q, a) => {
    const pfad = decodeURIComponent(new URL(q.url, "http://x").pathname).slice(1) || "index.html";
    let inhalt;
    try { if (pfad.includes("..")) throw new Error("ausserhalb"); inhalt = readFileSync(join(BAU, pfad)); } catch { a.writeHead(404); a.end(); return; }
    a.writeHead(200, { "content-type": ART[extname(pfad)] ?? "application/octet-stream", "cache-control": "no-cache" });
    a.end(inhalt);
  });
  await new Promise((r) => spielServer.listen(spielPort, "127.0.0.1", r));
  aufraeumen.push(() => new Promise((r) => { spielServer.closeAllConnections(); spielServer.close(r); }));
  const SPIEL = `http://127.0.0.1:${spielPort}/`;

  const db = await pglite();
  const dienst = await dienstStarten({ port: DIENST_PORT, datenbank: db });
  aufraeumen.push(() => dienst.schliessen(1000), () => db.schliessen());
  const DIENST = `http://127.0.0.1:${DIENST_PORT}`;

  const profil = wegwerfProfil("ersteinrichtung-pruefen");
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
  const offen = new Map();
  ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
  const cdp = (method, params = {}, sessionId) => new Promise((r, f) => {
    const i = ++nr;
    offen.set(i, (n) => (n.error ? f(new Error(`${method}: ${n.error.message}`)) : r(n.result)));
    ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });

  const PROFIL = anlegen(leer(), { id: "pruefung01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
  /** Ein frisches Geraet: eigener Browser-Kontext, leerer Speicher. `profil`: mit einem Profil vorab, `online`: Online an. */
  async function geraet({ breite = 1280, hoehe = 800, mobil = false, url, profil: mitProfil = false, online = false, hochkant = false }) {
    const { browserContextId } = await cdp("Target.createBrowserContext", {});
    const { targetId } = await cdp("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
    const s = (m, p) => cdp(m, p, sessionId);
    await s("Page.enable"); await s("Runtime.enable"); await s("Network.enable");
    await s("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: 1, mobile: mobil,
      screenOrientation: hochkant ? { type: "portraitPrimary", angle: 0 } : { type: "landscapePrimary", angle: mobil ? 90 : 0 } });
    if (mitProfil || online) await s("Page.addScriptToEvaluateOnNewDocument", { source: `(() => {
      if (location.protocol !== "http:" || localStorage.getItem("pruefung-vorab")) return;
      localStorage.setItem("pruefung-vorab", "1");
      if (${mitProfil}) localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(PROFIL))});
      if (${online}) localStorage.setItem(${jsWert(EINST)}, ${jsWert(JSON.stringify({ ...VOR, online: true }))});
      // Online an heisst seit ADR 0109: mit Einwilligung in der Fassung dieses Baus (sonst ruht es).
      if (${online}) localStorage.setItem("fehntjer-woelfe:einwilligung", JSON.stringify({ fassung: 1, zeit: Date.now() }));
    })();` });
    await s("Page.navigate", { url });
    const werten = async (ausdruck) => {
      const a = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
      if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description ?? "Fehler in der Seite");
      return a.result?.value;
    };
    const taste = async (code, key, kc) => {
      await s("Input.dispatchKeyEvent", { type: "keyDown", code, key, windowsVirtualKeyCode: kc, ...(key.length === 1 ? { text: key } : {}) });
      await schlaf(70);
      await s("Input.dispatchKeyEvent", { type: "keyUp", code, key, windowsVirtualKeyCode: kc });
      await schlaf(160);
    };
    const neuLaden = async () => { await werten(`void (globalThis.alteSeite = true)`); await s("Page.reload", {}); await bis(() => werten(`!globalThis.alteSeite`), 20000); };
    const foto = async (datei) => {
      if (!FOTOS) return;
      await schlaf(450);
      const { data } = await s("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(FOTOS, `${datei}.png`), Buffer.from(data, "base64"));
    };
    const zu = () => cdp("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
    return { s, werten, taste, neuLaden, foto, zu, mobil, name: `${breite}x${hoehe}` };
  }
  const schritt = (g) => g.werten(`document.documentElement.dataset.einrichtung ?? null`);
  const zustand = (g) => g.werten(`document.documentElement.dataset.spiel ?? null`);
  const profileDa = (g) => g.werten(`JSON.parse(localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)}) ?? "null")?.liste?.length ?? 0`);
  const ENTER = ["Enter", "Enter", 13], LINKS = ["ArrowLeft", "ArrowLeft", 37], ESC = ["Escape", "Escape", 27];
  /** Hat diese Seite das Blatt mit dem Winken geholt? Im Bau heisst es wolf-winken-<Fingerabdruck>.webp. */
  const WINKEN_GELADEN = `performance.getEntriesByType("resource").some((e) => /wolf-winken[^/]*\\.webp/.test(e.name))`;

  // --- 1. Der gebaute Stand -------------------------------------------------------------------
  console.log("1. Im gebauten Spiel (ausgabe/spiel)");
  {
    const g = await geraet({ url: SPIEL });
    pruefe(await bis(async () => (await schritt(g)) === "name", 60000), "a  erster Start: die Einrichtung erscheint (data-einrichtung=name)");
    pruefe((await profileDa(g)) === 0, "   noch kein Profil gespeichert");
    // Das Blatt kommt nach, waehrend die Seite schon steht (der erste Start wartet nicht darauf).
    pruefe(await bis(async () => await g.werten(WINKEN_GELADEN), 15000), "   das Blatt mit dem Winken kommt nach (wolf-winken)");
    await g.foto("bau-1-name-1280x800");
    await g.neuLaden();
    pruefe(await bis(async () => (await schritt(g)) === "name", 40000) && (await profileDa(g)) === 0,
      "b  Neuladen beim Namen: wieder die Einrichtung, weiter kein Profil");
    await schlaf(600);
    await g.taste(...ENTER);
    pruefe(await bis(async () => (await schritt(g)) === "hand", 5000), "c  Enter („Das bin ich!“ ist vorgewaehlt): „Gib das Gerät kurz deinen Eltern“");
    pruefe((await profileDa(g)) === 1, "   das Profil ist angelegt");
    await g.foto("bau-2-hand-1280x800");
    await g.neuLaden();
    pruefe(await bis(async () => (await zustand(g)) === "menue", 40000), "   Neuladen jetzt: das Menue ...");
    await schlaf(1500);
    pruefe((await schritt(g)) === null, "   ... ohne Einrichtung");
    pruefe(!(await g.werten(WINKEN_GELADEN)), "   ... und ohne das Blatt mit dem Winken (nur ein neues Geraet laedt es)");
    await g.zu();
  }
  {
    const g = await geraet({ url: SPIEL });
    await bis(async () => (await schritt(g)) === "name", 60000);
    await schlaf(600);
    await g.taste(...ENTER);
    await bis(async () => (await schritt(g)) === "hand", 5000);
    await g.taste(...LINKS);
    await g.taste(...ENTER);
    pruefe(await bis(async () => (await schritt(g)) === "los", 5000), "d  Pfeil links, Enter: „Später“, dann „Alles fertig!“");
    const e = await g.werten(`localStorage.getItem(${jsWert(EINST)})`);
    const st = e === null ? VOR : einstellungenLesen(e);
    pruefe(st.online === VOR.online && st.fehlerberichte === VOR.fehlerberichte && st.quiz === VOR.quiz,
      `   Standardwerte: Online ${st.online ? "an" : "aus"}, Fehlerberichte ${st.fehlerberichte ? "an" : "aus"}, Quiz ${st.quiz ? "an" : "aus"}`);
    const id = await g.werten(`JSON.parse(localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})).liste[0].id`);
    const quiz = await g.werten(`localStorage.getItem(${jsWert(schluessel(id, "quiz"))})`);
    pruefe(quiz === null || JSON.parse(quiz).klasse == null, "   keine Klasse gesetzt (das Quiz fragt dann die Eltern)");
    await g.foto("bau-3-los-1280x800");
    await g.taste(...ENTER);
    pruefe(await bis(async () => (await zustand(g)) === "level", 40000), "   „Los geht's!“ startet Level 1");
    await g.werten(`void (globalThis.alteSeite = true)`);
    await g.s("Page.navigate", { url: SPIEL });
    pruefe(await bis(async () => !(await g.werten(`!!globalThis.alteSeite`)) && (await zustand(g)) === "menue", 40000), "   neuer Start: das Menue ...");
    await schlaf(1500);
    pruefe((await schritt(g)) === null, "   ... ohne Einrichtung");
    await g.zu();
  }
  {
    const g = await geraet({ url: SPIEL, profil: true });
    pruefe(await bis(async () => (await zustand(g)) === "menue", 60000), "e  Geraet mit Profil: das Menue ...");
    await schlaf(1500);
    pruefe((await schritt(g)) === null, "   ... ohne Einrichtung");
    await g.zu();
  }
  {
    const g = await geraet({ url: SPIEL, breite: 844, hoehe: 390, mobil: true });
    pruefe(await bis(async () => (await schritt(g)) === "name", 60000), "   844 x 390: die Einrichtung erscheint auch am Handy quer");
    await g.foto("bau-1-name-844x390");
    await g.zu();
  }

  /**
   * Die volle Seite: ohne Netz (der laengste Online-Satz) und mit Zeile "Als App". Chromes
   * Meldung "installierbar" kommt kopflos nicht verlaesslich; sie wird nachgestellt wie in
   * app-pruefen.mjs. Danach bleibt die Zeile da, das stoert die weiteren Schritte nicht.
   */
  async function alleVier(g, n) {
    await g.werten(`(() => { const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = () => Promise.resolve();
      Object.defineProperty(e, "userChoice", { get: () => Promise.resolve({ outcome: "dismissed" }) });
      dispatchEvent(e); })()`);
    await g.werten(`void ${M}.zeigen("einrichtungeltern")`);
    const namen = await g.namen();
    pruefe(namen.includes("app") && namen.includes("online-an") && namen.includes("klasse") && namen.includes("fehler-an"),
      `${n}: alle vier Zeilen, mit „Als App“ (${namen.join(", ")})`);
    await g.passt("die Seite fuer Erwachsene mit vier Zeilen ohne Netz");
    await g.foto(`dev-3f-eltern-vier-zeilen-${n}`);
    // Family Link (ADR 0105): Die Seite bleibt, wie sie ist; auf Android hat der Kasten hinter „Installieren“
    // denselben Knopf „Family Link“ wie unter „Für Erwachsene“.
    await g.mod("app", "x.appZurProbe({ android: true })");
    await g.auf("app");
    const kasten = () => g.werten(`(() => { const k = document.getElementById("app-dialog"); if (!k) return null; const t = k.querySelector(".tafel"), r = t.getBoundingClientRect();
      return { ansicht: k.dataset.ansicht, text: t.innerText, knoepfe: [...k.querySelectorAll("button")].map((b) => b.dataset.app),
        passt: t.scrollHeight <= t.clientHeight + 1 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5 }; })()`);
    let k = await kasten();
    pruefe(!!k && k.knoepfe.includes("familylink"), `${n}: „Installieren“ oeffnet den Kasten, auf Android mit „Family Link“ (${k?.knoepfe?.join(", ")})`);
    await g.werten(`document.querySelector('#app-dialog [data-app="familylink"]')?.click()`);
    k = await kasten();
    pruefe(k?.ansicht === "familylink" && k.text.includes("Nur genehmigte Websites erlauben") && k.text.includes("games.fehntjer-woelfe.de") && k.passt,
      `${n}: dahinter der Hinweis zu Family Link, er passt ganz auf den Schirm`);
    // Ohne Netz und ohne Service Worker (Entwicklungsserver) fehlt im Bild das Symbol des Spiels; im Bau liegt es im Zwischenspeicher.
    await g.foto(`dev-3g-family-link-${n}`);
    await g.taste(...ESC);
    pruefe((await kasten())?.ansicht === "frage", `${n}: Esc im Hinweis fuehrt zur Frage zurueck`);
    await g.taste(...ESC);
    pruefe((await kasten()) === null && (await g.seite()) === "einrichtungeltern", `${n}: Esc schliesst; die Elternseite der Einrichtung steht wieder`);
    await g.mod("app", "x.appZurProbe({})");
  }

  // --- 2. Entwicklungsserver mit Dienst und ?einrichtung --------------------------------------------
  // Der Dienst hinter /api, wie lokal (vite.config.ts): gleiche Herkunft, kein CORS noetig.
  console.log("2. Im Entwicklungsserver (Dienstadresse, ?einrichtung)");
  const vitePort = await freierPort();
  const vite = spawn(process.execPath, [join(WURZEL, "node_modules", "vite", "bin", "vite.js"), "--port", String(vitePort), "--strictPort", "--host", "127.0.0.1"],
    { cwd: WURZEL, env: { ...process.env, VITE_ABGLEICH_DIENST: "/api", ABGLEICH_ZIEL: DIENST }, stdio: "ignore" });
  aufraeumen.unshift(() => { try { vite.kill(); } catch { /* weg */ } if (WINDOWS) spawn("taskkill", ["/PID", String(vite.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); });
  if (!(await bis(() => fetch(`http://127.0.0.1:${vitePort}/`).then((r) => r.ok), 40000))) throw new Error("Vite kam nicht hoch");
  const DEV = `http://127.0.0.1:${vitePort}/`, MIT = `${DEV}?einrichtung=1`;
  const M = `messhaken.scene.getScene("menue")`;
  const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;

  /** Ein Geraet am Entwicklungsserver, mit den Helfern fuer das Menue. */
  async function devGeraet(wahl) {
    const g = await geraet(wahl);
    const steht = () => g.werten(`!!globalThis.messhaken && messhaken.scene.isActive("menue") && ${M}.knoepfe.length > 0`);
    Object.assign(g, {
      steht: () => bis(steht, 60000),
      seite: () => g.werten(`${M}.seite`),
      namen: () => g.werten(`${M}.knoepfe.map((k) => k.name)`),
      gewaehlt: () => g.werten(`${M}.knoepfe[${M}.wahl]?.name`),
      text: (w) => g.werten(`${M}.ebene.list.some((o) => typeof o.text === "string" && o.text.includes(${jsWert(w)}))`),
      async auf(name) {
        const p = await g.werten(`(() => { const k = ${M}.knoepfe.find((k) => k.name === ${jsWert(name)}); if (!k) return null;
          const r = messhaken.canvas.getBoundingClientRect(), c = ${M}.cameras.main;
          return { x: r.left + (k.x - c.scrollX) * r.width / messhaken.scale.width, y: r.top + k.y * r.height / messhaken.scale.height }; })()`);
        if (!p) { pruefe(false, `${g.name}: Knopf „${name}“ fehlt (Seite ${await g.seite()}: ${(await g.namen()).join(", ")})`); return; }
        for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) { await g.s("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(60); }
        await schlaf(250);
      },
      async schranke(richtig = true) {
        const zahl = richtig ? String((await g.werten(`${M}.aufgabe`)).zahl) : "1111";
        for (const z of zahl) await g.taste(`Digit${z}`, z, 48 + Number(z));
        await g.taste(...ENTER);
      },
      /** Was nicht passt (Regeln wie in fehlerbericht-pruefen.mjs). Leer heisst gut. */
      ueberlauf: () => g.werten(`(() => { const m = ${M}, raus = [];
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
        // Hochkant mit Lupe (ADR 0107) ragt der Canvas links und rechts mit Absicht hinaus; die Spalte der Tafel muss ins Fenster.
        const lupe = !!document.documentElement.dataset.lupe, f = m.tafelMass, k = c.width / messhaken.scale.width;
        if (lupe && f && (c.left + f.links * k < -1 || c.left + f.rechts * k > innerWidth + 1)) raus.push("die Spalte ragt aus dem Fenster");
        if ((!lupe && c.right > innerWidth + 1) || c.bottom > innerHeight + 1 || c.top < -1 || document.scrollingElement.scrollWidth > innerWidth + 1) raus.push("das Spielbild ragt aus dem Fenster");
        return raus; })()`),
      async passt(was) {
        await schlaf(300);
        const f = await g.ueberlauf();
        pruefe(f.length === 0, `${g.name}: ${was} ohne Ueberlauf${f.length ? ": " + f.join("; ") : ""}`);
      },
      mod: (datei, rumpf) => g.werten(`${MODUL(datei)}.then((x) => ${rumpf})`),
    });
    return g;
  }

  for (const [breite, hoehe, mobil] of [[1280, 800, false], [844, 390, true]]) {
    const g = await devGeraet({ breite, hoehe, mobil, url: MIT });
    const n = g.name;
    if (!pruefe(await g.steht(), `${n}: das Menue steht`)) { await g.zu(); continue; }
    pruefe((await g.seite()) === "einrichtung" && await g.text("Hallo! Wie heißt dein Wolf?") && (await g.gewaehlt()) === "fertig",
      `${n}: „Hallo! Wie heißt dein Wolf?“, vorgewaehlt „Das bin ich!“`);
    const namen = await g.namen();
    pruefe(["schonda", "wuerfeln", "fertig", "farbe-0", "farbe-7"].every((k) => namen.includes(k)) && !namen.includes("zurueck"),
      `${n}: Farben, „Neu würfeln“, „Das bin ich!“ und „Schon auf einem anderen Gerät gespielt?“, kein Zurueck`);
    await g.passt("„Hallo! Wie heißt dein Wolf?“");
    await g.foto(`dev-1-name-${n}`);
    if (!mobil) {
      // Der Wolf winkt (Animation "winken" aus dem Blatt wolf-winken). Gemessen ab einem frischen
      // Aufbau der Seite: erst das Standbild, dann wechselnde Bilder des Winkens, kein Jubelbild mehr.
      await g.werten(`void ${M}.zeigen("einrichtung")`);
      const bilder = new Set(), fremd = new Set();
      for (let i = 0; i < 16; i++) {
        for (const o of await g.werten(`${M}.ebene.list.filter((o) => o.texture?.key === "wolf-winken" || o.texture?.key === "wolf-titel").map((o) => o.texture.key + ":" + o.frame.name)`)) {
          if (o.startsWith("wolf-winken:winken-")) bilder.add(o); else fremd.add(o);
        }
        await schlaf(70);
      }
      pruefe(bilder.size >= 6 && !fremd.size, `der Wolf winkt (${bilder.size} Bilder des Winkens${fremd.size ? `, dazu ${[...fremd].join(", ")}` : ""})`);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtung", "Esc beim Namen: bleibt (davor gibt es nichts)");
      // Fuer Eltern schon vor dem ersten Wolf: das „i“ mit Impressum (Testrunde 01.01.2027), Esc zurueck zum Namen.
      await g.auf("ueber");
      pruefe((await g.seite()) === "ueber" && (await profileDa(g)) === 0, "„i“ auf dem Namensbild: „Über das Spiel“, noch kein Profil");
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtung" && (await g.gewaehlt()) === "ueber", "Esc dort: zurueck zum Namen, die Wahl auf dem „i“");
      const vorher = await g.werten(`${M}.entwurf.name + " " + ${M}.entwurf.zahl`);
      await g.auf("wuerfeln");
      pruefe((await g.seite()) === "einrichtung" && (await g.werten(`${M}.entwurf.name + " " + ${M}.entwurf.zahl`)) !== vorher, "„Neu würfeln“: ein anderer Name, Seite bleibt");
    }
    await g.auf("fertig");
    pruefe((await g.seite()) === "einrichtunghand" && (await profileDa(g)) === 1, `${n}: „Das bin ich!“ legt das Profil an, dann „Gib das Gerät kurz deinen Eltern“`);
    const satz = await g.werten(`${M}.ebene.list.find((o) => o.name === "eltern-satz")?.text ?? ""`);
    pruefe(/Online/.test(satz) && /Klasse/.test(satz) && /Fehlerberichte/.test(satz) && !/Dienst|Server|https?:|[()]/.test(satz),
      `${n}: ein Satz fuer Eltern, worum es geht, ohne Fachwoerter („${satz}“)`);
    await g.passt("„Gib das Gerät kurz deinen Eltern“");
    await g.foto(`dev-2-hand-${n}`);

    if (!mobil) {
      await g.auf("weiter");
      pruefe((await g.seite()) === "schranke", "„Weiter“ fuehrt zur Elternschranke");
      await g.schranke(false);
      pruefe((await g.seite()) === "einrichtunghand" && await g.text("Das war leider nicht richtig."), "falsch: zurueck, mit „Das war leider nicht richtig.“");
      await g.passt("„Gib das Gerät …“ nach falscher Zahl");
      await g.foto(`dev-2b-hand-falsch-${n}`);
      await g.auf("weiter");
      await g.schranke(true);
      pruefe((await g.seite()) === "einrichtungeltern", "richtig: die Seite fuer Erwachsene");
      const zeilen = await g.namen();
      pruefe(["online-an", "online-aus", "klasse", "fehler-an", "fehler-aus", "fertig"].every((k) => zeilen.includes(k)) && (await g.gewaehlt()) === "fertig",
        `Online, Klasse und Fehlerberichte je mit Schalter, vorgewaehlt „Fertig“ (${zeilen.join(", ")})`);
      pruefe(await g.text("✓ Aus") && await g.text("✓ An") && await g.text("Wählen"), "zuerst: Online aus, Fehlerberichte an, Klasse offen");
      await g.passt("die Seite fuer Erwachsene");
      await g.foto(`dev-3-eltern-${n}`);
      await g.auf("online-an");
      pruefe((await g.seite()) === "onlinepin" && await g.text("Empfohlen: Eltern-PIN festlegen"),
        "Online „An“ ohne Eltern-PIN: erst die Empfehlung, eine festzulegen (ADR 0106, 0109)");
      await g.passt("die Empfehlung zur Eltern-PIN");
      await g.foto(`dev-3a-onlinepin-${n}`);
      await g.auf("ohne-pin");
      pruefe((await g.seite()) === "onlineschalter" && await g.text("Online einschalten?"),
        "„Ohne PIN weiter“ fuehrt auf den vorhandenen Schalter „Online“ (ADR 0066), der die Einwilligung ist (ADR 0109)");
      await g.passt("der Schalter „Online“ (Einwilligung)");
      await g.foto(`dev-3b-onlineschalter-${n}`);
      await g.auf("online-an");
      const e1 = einstellungenLesen(await g.werten(`localStorage.getItem(${jsWert(EINST)})`));
      pruefe((await g.seite()) === "einrichtungeltern" && e1.online === true && (await g.gewaehlt()) === "online-an",
        "dort „An“: Online ist an, zurueck auf der Seite fuer Erwachsene, die Wahl auf „✓ An“");
      await g.auf("klasse");
      pruefe((await g.seite()) === "klasse" && await g.text("Klasse für "), "„Wählen“ fuehrt zur Klassenwahl, oben fuer wen");
      await g.passt("die Klassenwahl");
      await g.foto(`dev-3c-klasse-${n}`);
      await g.auf("klasse-3");
      const klasse = await g.mod("quiz-ablage", "x.quizStand().klasse");
      pruefe((await g.seite()) === "einrichtungeltern" && klasse === 3 && await g.text("Klasse 3"), "Klasse 3: gemerkt, zurueck, „Klasse 3“ steht da");
      await g.auf("fehler-aus");
      const e2 = einstellungenLesen(await g.werten(`localStorage.getItem(${jsWert(EINST)})`));
      pruefe(e2.fehlerberichte === false && e2.online === true, "Fehlerberichte „Aus“: gemerkt, Online bleibt an");
      await g.passt("die Seite fuer Erwachsene, alles gesetzt");
      await g.foto(`dev-3d-eltern-gesetzt-${n}`);
      // Ohne Netz: der Schalter bleibt, mit einem Satz dazu.
      await g.s("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await g.werten(`void ${M}.zeigen("einrichtungeltern")`);
      const ohneNetz = await g.werten(`${M}.ebene.list.find((o) => o.name === "satz-online")?.text ?? ""`);
      pruefe(/kein Internet/.test(ohneNetz) && (await g.namen()).includes("online-an"), `ohne Netz: Hinweis beim Online-Schalter („${ohneNetz}“)`);
      await g.passt("die Seite fuer Erwachsene ohne Netz");
      await g.foto(`dev-3e-eltern-ohne-netz-${n}`);
      await alleVier(g, n);
      await g.s("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await g.werten(`void ${M}.zeigen("einrichtungeltern")`);
      await g.auf("fertig");
      // Die Eltern-PIN wird aktiv angeboten (ADR 0106, Nachtrag): ein eigener kurzer Schritt, solange es keine gibt.
      const pinKnoepfe = await g.namen();
      pruefe((await g.seite()) === "einrichtungpin" && (await schritt(g)) === "pin" && await g.text("Eltern-PIN festlegen?")
        && ["spaeter", "festlegen"].every((k) => pinKnoepfe.includes(k)) && (await g.gewaehlt()) === "festlegen",
        "„Fertig“ ohne PIN: „Eltern-PIN festlegen?“ mit „Später“ und „Festlegen“, vorgewaehlt „Festlegen“");
      await g.passt("„Eltern-PIN festlegen?“");
      await g.foto(`dev-3h-pin-frage-${n}`);
      await g.auf("spaeter");
      pruefe((await g.seite()) === "einrichtunglos" && (await g.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:eltern-pin") ?? "null")?.pin ?? null`)) === null, "„Später“: ohne PIN weiter");
      pruefe((await g.seite()) === "einrichtunglos" && (await g.gewaehlt()) === "los" && await g.text("Alles fertig!") && (await g.namen()).includes("menue"),
        "dann „Alles fertig!“, vorgewaehlt „Los geht's!“, daneben „Zum Menü“");
      pruefe(await g.werten(`${M}.ebene.list.some((o) => o.texture?.key === "wolf-winken" && o.anims?.currentAnim?.key === "wolf-winken:winken")`), "   dort winkt der Wolf noch einmal");
      // Das Blatt gibt es nur im Standard-Look. Traegt das Profil einen anderen (etwa von einem anderen Geraet
      // geholt), steht der Wolf - in seinem Look, wie jeder Profil-Wolf im Menue (ADR 0100).
      await g.mod("fanshop-ablage", `x.fanshopMerken({ ...x.fanshopStand(), besitz: { kappe: 25 }, angelegt: { kopf: { id: "kappe", zeit: Date.now() } } })`);
      await g.werten(`void ${M}.zeigen("einrichtunglos")`);
      const wolfBilder = () => g.werten(`${M}.ebene.list.filter((o) => o.active && o.texture?.key?.startsWith("wolf")).map((o) => o.texture.key + ":" + o.frame.name).join(",")`);
      await bis(async () => (await g.werten(`${M}.woelfe.fertig()`)) && /^wolf~[^,]*~wolf-titel:idle-00$/.test(await wolfBilder()), 8000);
      const imLook = await wolfBilder();
      pruefe(/^wolf~[^,]*~wolf-titel:idle-00$/.test(imLook), `   mit Kappe: kein Winken, der Wolf steht im eigenen Look (${imLook})`);
      await g.mod("fanshop-ablage", `x.fanshopMerken({ ...x.fanshopStand(), besitz: {}, angelegt: {} })`);
      await g.werten(`void ${M}.zeigen("einrichtunglos")`);
      await g.passt("„Alles fertig!“");
      await g.foto(`dev-4-los-${n}`);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "start", "Esc dort: ins Menue statt ins Level");
      await g.neuLaden();
      pruefe(await g.steht() && (await g.seite()) === "start", "Neuladen: das Menue, keine Einrichtung mehr");
    } else {
      // Am Handy quer: dieselben Seiten, nur angesehen und vermessen.
      await g.werten(`void ${M}.zeigen("einrichtunghand", { falsch: true })`);
      await g.passt("„Gib das Gerät …“ nach falscher Zahl");
      await g.werten(`void ${M}.zeigen("einrichtungeltern")`);
      await g.passt("die Seite fuer Erwachsene");
      await g.foto(`dev-3-eltern-${n}`);
      await g.s("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await alleVier(g, n);
      await g.s("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      await g.werten(`void ${M}.zeigen("klasse")`);
      await g.passt("die Klassenwahl");
      await g.werten(`void ${M}.zeigen("einrichtungeltern")`);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtungpin", `${n}: Esc auf der Seite fuer Erwachsene heisst „Fertig“: die Frage nach der Eltern-PIN`);
      await g.passt("„Eltern-PIN festlegen?“");
      await g.foto(`dev-3h-pin-frage-${n}`);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtunglos" && (await g.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:eltern-pin") ?? "null")?.pin ?? null`)) === null, `${n}: Esc dort heisst „Später“: ohne PIN weiter`);
      await g.werten(`void ${M}.zeigen("einrichtunghand")`);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtunglos", `${n}: Esc auf „Gib das Gerät …“ heisst „Später“`);
      await g.passt("„Alles fertig!“");
      await g.foto(`dev-4-los-${n}`);
      await g.neuLaden();
      pruefe(await g.steht() && (await g.seite()) === "start" && (await profileDa(g)) === 1, `${n}: Neuladen nach dem Namen: Menue mit dem Profil, keine Einrichtung`);
      await g.werten(`void ${M}.zeigen("einrichtunglos")`);
      await g.auf("los");
      pruefe(await bis(() => g.werten(`messhaken.scene.isActive("probe")`), 20000), `${n}: „Los geht's!“ startet Level 1`);
    }
    await g.zu();
  }

  console.log("2c. Die Elternseiten hochkant am Handy (ADR 0107)");
  {
    const g = await devGeraet({ breite: 390, hoehe: 844, mobil: true, hochkant: true, url: MIT });
    const n = `${g.name} hochkant`;
    const lupe = () => g.werten(`document.documentElement.dataset.lupe ?? null`);
    const drehen = () => g.werten(`getComputedStyle(document.getElementById("drehen")).display`);
    const schrift = () => g.werten(`(() => { const m = ${M}, k = messhaken.canvas.getBoundingClientRect().height / messhaken.scale.height;
      const t = m.ebene.list.filter((o) => typeof o.text === "string" && o.text && o.visible && o !== m.tastenZeile);
      return Math.min(...t.map((o) => parseFloat(o.style.fontSize) * o.scaleY * k)); })()`);
    const seiteAnsehen = async (was, datei) => {
      pruefe((await lupe()) === "an" && (await drehen()) === "none", `${n}: ${was}: die Spalte fuellt das Handy, kein „Quer halten“`);
      const px = await schrift();
      pruefe(px >= 12, `${n}: ${was}: die kleinste Schrift ist ${px.toFixed(1)} Bildpunkte hoch (mindestens 12)`);
      await g.passt(was);
      await g.foto(datei);
    };
    if (pruefe(await g.steht(), `${n}: das Menue steht`)) {
      pruefe((await lupe()) === null, `${n}: beim Namen (fuer das Kind) keine Lupe`);
      await g.taste(...ENTER);
      pruefe((await g.seite()) === "einrichtunghand", `${n}: Enter legt das Profil an, dann „Gib das Gerät kurz deinen Eltern“`);
      await seiteAnsehen("„Gib das Gerät kurz deinen Eltern“", "hoch-1-hand");
      await g.auf("weiter");
      pruefe((await g.seite()) === "schranke", `${n}: „Weiter“ mit dem Finger trifft durch die Lupe und fuehrt zur Schranke`);
      await seiteAnsehen("die Elternschranke", "hoch-2-schranke");
      const zahl = String((await g.werten(`${M}.aufgabe`)).zahl);
      for (const z of zahl) await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
      pruefe((await g.seite()) === "einrichtungeltern", `${n}: die Zahl mit dem Finger auf den Ziffern: die Seite fuer Erwachsene`);
      await seiteAnsehen("die Seite fuer Erwachsene", "hoch-3-eltern");
      await g.auf("online-an");
      pruefe((await g.seite()) === "onlinepin", `${n}: „An“ ohne Eltern-PIN: erst die Empfehlung (ADR 0109)`);
      await seiteAnsehen("die Empfehlung zur Eltern-PIN", "hoch-3b-onlinepin");
      await g.auf("ohne-pin");
      pruefe((await g.seite()) === "onlineschalter", `${n}: „Ohne PIN weiter“ fuehrt zum Schalter „Online“`);
      await seiteAnsehen("der Schalter „Online“", "hoch-4-online");
      await g.auf("mehr");
      await seiteAnsehen("„Mehr zu Online“, Blatt 1", "hoch-5-mehr-1");
      for (let i = 2; i < 6 && (await g.namen()).includes("blatt-vor"); i++) {
        await g.auf("blatt-vor");
        await seiteAnsehen(`„Mehr zu Online“, Blatt ${i}`, `hoch-5-mehr-${i}`);
      }
      await g.taste(...ESC);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtungeltern", `${n}: Esc, Esc: zurueck auf der Seite fuer Erwachsene`);
      await g.auf("klasse");
      await seiteAnsehen("die Klassenwahl", "hoch-6-klasse");
      await g.auf("klasse-2");
      await g.auf("fertig");
      pruefe((await g.seite()) === "einrichtungpin" && (await g.gewaehlt()) === "festlegen", `${n}: „Fertig“: „Eltern-PIN festlegen?“ (ADR 0106, Nachtrag)`);
      await seiteAnsehen("„Eltern-PIN festlegen?“", "hoch-7-pin-frage");
      await g.auf("festlegen");
      pruefe((await g.seite()) === "pinneu", `${n}: „Festlegen“ fuehrt zu den Ziffern`);
      await seiteAnsehen("eine neue PIN", "hoch-8-pin-neu");
      await g.taste(...ESC);
      pruefe((await g.seite()) === "einrichtungpin" && (await g.gewaehlt()) === "festlegen", `${n}: Esc bei den Ziffern: zurueck zur Frage`);
      await g.auf("festlegen");
      for (const runde of [0, 1]) { for (const z of "0472") await g.auf(`ziffer-${z}`); await g.auf("pruefen"); if (!runde) await schlaf(100); }
      const pin = await g.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:eltern-pin") ?? "null")?.pin ?? null`);
      pruefe((await g.seite()) === "einrichtungpin" && pin === "0472" && await g.text("Eltern-PIN festgelegt") && (await g.gewaehlt()) === "weiter",
        `${n}: zweimal 0472 getippt: gespeichert (${pin}), zurueck im Schritt mit „Weiter“`);
      await seiteAnsehen("„Eltern-PIN festgelegt“", "hoch-9-pin-gesetzt");
      await g.auf("weiter");
      pruefe((await g.seite()) === "einrichtunglos" && (await lupe()) === null, `${n}: „Weiter“: „Alles fertig!“ fuer das Kind, ohne Lupe`);
      // Die Schranke fragt jetzt die PIN: falsch, dann richtig.
      await g.werten(`void ${M}.zeigen("einstellungen")`);
      await g.auf("erwachsene");
      pruefe((await g.seite()) === "schranke" && await g.text("Eltern-PIN eingeben:") && !(await g.werten(`${M}.ebene.list.some((o) => o.name === "zahlwort")`)),
        `${n}: mit PIN fragt die Schranke die PIN, keine Zahl als Wort`);
      await seiteAnsehen("die Schranke mit PIN", "hoch-10-schranke-pin");
      for (const z of "1111") await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
      pruefe((await g.seite()) === "einstellungen" && await g.text("Das war leider nicht richtig."), `${n}: falsche PIN: zurueck, mit Hinweis`);
      await g.auf("erwachsene");
      for (const z of "0472") await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
      pruefe((await g.seite()) === "erwachsene", `${n}: richtige PIN: „Für Erwachsene“`);
      await seiteAnsehen("„Für Erwachsene“ unter dem Zahnrad", "hoch-10b-erwachsene");
      await g.auf("pin");
      pruefe((await g.seite()) === "pin" && await g.text("Eine PIN ist festgelegt."), `${n}: dort „Eltern-PIN“: festgelegt, mit „PIN ändern“ und „PIN löschen“`);
      await seiteAnsehen("die Eltern-PIN unter „Für Erwachsene“", "hoch-10d-pin");
      await g.taste(...ESC);
      pruefe((await g.seite()) === "erwachsene", `${n}: Esc: zurueck zu „Für Erwachsene“`);
      await g.auf("levelmaker-eltern");
      pruefe((await g.seite()) === "levelmakereltern" && (await g.namen()).includes("online-einschalten")
        && await g.text("Bauen geht nur mit „Online“, und „Online“ ist aus."), `${n}: Levelmaker fuer Eltern: ohne „Online“ der Satz und „Online einschalten“`);
      await seiteAnsehen("die Elternseite des Levelmakers", "hoch-10c-levelmaker-eltern");
      // Die uebrigen Seiten unter „Für Erwachsene“ (ADR 0107): Profile mit Rueckfragenummer, Karte und Loeschen,
      // Bonus-Quiz, Fehlerberichte und der Kasten „Als App“ mit Family Link - alle mit dem Finger durch die Lupe.
      await g.mod("online", "x.onlineSchalten(true)");
      await g.mod("profil-ablage", `x.profilAnlegen({ name: "Mutiger Wolf", zahl: 12, farbe: 1, code: ["ball", "stern", "boot"] })`);
      const [erstes, zweites] = await g.mod("profil-ablage", "x.profile().liste.map((p) => p.id)");
      await g.werten(`void ${M}.zeigen("erwachsene")`);
      await g.auf("profile");
      pruefe((await g.seite()) === "verwalten", `${n}: „Profile“: „Profile verwalten“`);
      await seiteAnsehen("„Profile verwalten“", "hoch-13-verwalten");
      await g.auf(`profil-${zweites}`);
      const profilKnoepfe = await g.namen();
      pruefe((await g.seite()) === "elternprofil" && ["karte", "rueckfrage", "code-weg", "loeschen", "zurueck"].every((k) => profilKnoepfe.includes(k)),
        `${n}: ein Profil mit Geheimbildern und „Online“: Karte, Rückfragenummer, Geheimbilder aus, Löschen (${profilKnoepfe.join(", ")})`);
      await seiteAnsehen("ein Profil", "hoch-14-profil");
      await g.auf("rueckfrage");
      const nummer = await g.werten(`${M}.ebene.list.find((o) => o.name === "rueckfrage-nummer")?.text ?? ""`);
      pruefe((await g.seite()) === "rueckfrage" && /^\d{3} \d{3} \d{3}$/.test(nummer) && (await g.gewaehlt()) === "zurueck",
        `${n}: „Rückfragenummer“: ${nummer}, vorgewaehlt „Zurück“`);
      await seiteAnsehen("die Rückfragenummer", "hoch-15-rueckfrage");
      await g.taste(...ESC);
      await g.auf("karte");
      pruefe(await bis(() => g.werten(`${M}.seite === "karte" && typeof ${M}.karte === "object" && !!${M}.karte`), 15000)
        && (await g.namen()).includes("drucken"), `${n}: „Karte zum Weiterspielen“: acht Bilder, QR-Code, „Drucken“`);
      await seiteAnsehen("die Karte zum Weiterspielen", "hoch-16-karte");
      await g.auf("erneuern");
      pruefe((await g.seite()) === "erneuern" && (await g.gewaehlt()) === "nein", `${n}: „Neue Karte“ fragt nach, „Nein“ vorgewaehlt`);
      await seiteAnsehen("„Neue Karte erstellen?“", "hoch-17-erneuern");
      await g.auf("nein");
      pruefe((await g.seite()) === "karte", `${n}: „Nein“: zurueck zur Karte`);
      await g.taste(...ESC);
      await g.auf("loeschen");
      pruefe((await g.seite()) === "loeschen" && (await g.gewaehlt()) === "nein", `${n}: „Löschen“ fragt nach, „Nein“ vorgewaehlt`);
      await seiteAnsehen("„… löschen?“", "hoch-18-loeschen");
      await g.auf("nein");
      pruefe((await g.seite()) === "elternprofil" && (await g.mod("profil-ablage", "x.profile().liste.length")) === 2, `${n}: „Nein“: nichts geloescht`);
      await g.taste(...ESC);
      await g.taste(...ESC);
      pruefe((await g.seite()) === "erwachsene", `${n}: Esc, Esc: zurueck zu „Für Erwachsene“`);
      await g.auf("quiz");
      pruefe((await g.seite()) === "quiz" && (await g.namen()).filter((k) => k.startsWith("qprofil-")).length === 2, `${n}: „Bonus-Quiz“: je Profil ein Knopf`);
      await seiteAnsehen("das Bonus-Quiz", "hoch-19-quiz");
      await g.auf(`qprofil-${erstes}`);
      pruefe((await g.seite()) === "quizprofil", `${n}: ein Profil im Bonus-Quiz: Klasse, Jugend, Fragen, Woche`);
      await seiteAnsehen("ein Profil im Bonus-Quiz", "hoch-20-quizprofil");
      await g.auf("q-klasse-0");
      pruefe((await g.mod("quiz-ablage", `x.quizStandVon(${jsWert(erstes)}).klasse`)) === 0 && (await g.gewaehlt()) === "q-klasse-0"
        && await g.werten(`${M}.ebene.list.some((o) => o.name === "nur-mathe")`), `${n}: „Vorschule“ gemerkt, „Nur Mathe“ steht da`);
      await seiteAnsehen("ein Profil im Bonus-Quiz, Vorschule", "hoch-20b-quizprofil-vorschule");
      await g.taste(...ESC);
      await g.taste(...ESC);
      await g.auf("fehlerberichte");
      pruefe((await g.seite()) === "fehlerberichte", `${n}: „Fehlerberichte“`);
      await seiteAnsehen("die Fehlerberichte", "hoch-21-fehlerberichte");
      await g.auf("fehler-aus");
      pruefe(einstellungenLesen(await g.werten(`localStorage.getItem(${jsWert(EINST)})`)).fehlerberichte === false && (await g.gewaehlt()) === "fehler-aus",
        `${n}: „Aus“ mit dem Finger: gemerkt, die Wahl bleibt darauf`);
      await g.auf("fehler-an");
      await g.taste(...ESC);
      // Die Spenden (hinter der Schranke, aus „Über das Spiel“): alle drei Wege untereinander.
      await g.mod("fuer-eltern", `x.fuerElternZurProbe({ spenden: { entwicklung: "https://example.org/entwicklung", verein: "https://example.org/verein" } })`);
      await g.werten(`void ${M}.zeigen("spenden")`);
      const spendenKnoepfe = await g.namen();
      pruefe(["spende-entwicklung", "spende-verein", "spende-quellcode", "zurueck"].every((k) => spendenKnoepfe.includes(k)), `${n}: die Spenden mit drei Wegen (${spendenKnoepfe.join(", ")})`);
      await seiteAnsehen("die Spenden", "hoch-21b-spenden");
      await g.mod("fuer-eltern", `x.fuerElternZurProbe({ spenden: {} })`);
      await g.werten(`void ${M}.zeigen("erwachsene")`);
      // Der Kasten „Als App“ ist HTML ueber dem Spiel: ganz im Fenster, kein „Quer halten“, Schrift mindestens 12 Bildpunkte.
      await g.mod("app", "x.appZurProbe({ android: true })");
      await g.auf("app");
      const kasten = () => g.werten(`(() => { const k = document.getElementById("app-dialog"); if (!k) return null; const t = k.querySelector(".tafel"), r = t.getBoundingClientRect();
        return { ansicht: k.dataset.ansicht, knoepfe: [...k.querySelectorAll("button")].map((b) => b.dataset.app),
          klein: Math.min(...[...t.querySelectorAll("p,li,h2,h3,button")].map((e) => parseFloat(getComputedStyle(e).fontSize))),
          passt: t.scrollHeight <= t.clientHeight + 1 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5 }; })()`);
      for (const [was, datei] of [["der Kasten „Als App“", "hoch-22-app"], ["der Hinweis zu Family Link", "hoch-23-family-link"]]) {
        const k = await kasten();
        pruefe(!!k && k.passt && k.klein >= 12 && (await drehen()) === "none",
          `${n}: ${was}: ganz im Fenster, kein „Quer halten“, kleinste Schrift ${k?.klein} Bildpunkte (${k?.knoepfe?.join(", ")})`);
        await g.foto(datei);
        if (datei === "hoch-22-app") await g.werten(`document.querySelector('#app-dialog [data-app="familylink"]')?.click()`);
      }
      await g.taste(...ESC);
      await g.taste(...ESC);
      pruefe((await kasten()) === null && (await g.seite()) === "erwachsene", `${n}: Esc, Esc: der Kasten ist zu, „Für Erwachsene“ steht wieder`);
      // Vom Startbildschirm aus (fuer das Kind, ohne Lupe) gilt dasselbe, solange der Kasten steht; danach kommt „Quer halten“ zurueck.
      // (Ob „Quer halten“ ohne Kasten erscheint, haengt am Finger: pointer:coarse. Verglichen wird darum mit vorher.)
      await g.werten(`void ${M}.zeigen("start")`);
      const ohneKasten = await drehen();
      await g.mod("app-dialog", `x.appDialog(${M})`);
      pruefe((await kasten())?.passt && (await lupe()) === null && (await drehen()) === "none"
        && (await g.werten(`document.documentElement.dataset.appDialog ?? null`)) === "an", `${n}: der Kasten vom Startbildschirm: kein „Quer halten“`);
      await g.taste(...ESC);
      pruefe((await kasten()) === null && (await g.werten(`document.documentElement.dataset.appDialog ?? null`)) === null && (await drehen()) === ohneKasten,
        `${n}: Kasten zu: der Startbildschirm wie vorher (Dreh-Hinweis: ${ohneKasten})`);
      await g.mod("app", "x.appZurProbe({})");
      await g.mod("online", "x.onlineSchalten(false)");
      // Drei falsche: Wartezeit, auch die richtige zaehlt dann nicht.
      await g.werten(`void ${M}.zeigen("einstellungen")`);
      for (let i = 0; i < 3; i++) { await g.auf("erwachsene"); for (const z of "9999") await g.auf(`ziffer-${z}`); await g.auf("pruefen"); }
      await g.auf("erwachsene");
      const info = await g.werten(`${M}.ebene.list.find((o) => o.name === "pin-info")?.text ?? ""`);
      pruefe(/Neuer Versuch ab \d{1,2}:\d{2} Uhr/.test(info), `${n}: nach drei falschen: „${info}“`);
      await seiteAnsehen("die Schranke mit Wartezeit", "hoch-11-schranke-wartezeit");
      for (const z of "0472") await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
      pruefe((await g.seite()) === "schranke", `${n}: waehrend der Wartezeit bleibt auch die richtige PIN vor der Tuer`);
      // PIN vergessen: die Zahl-Aufgabe, dann gilt die PIN noch 24 Stunden.
      await g.werten(`localStorage.setItem("fehntjer-woelfe:eltern-pin", JSON.stringify({ ...JSON.parse(localStorage.getItem("fehntjer-woelfe:eltern-pin")), fehler: 0, gesperrtBis: 0 }))`);
      await g.werten(`void ${M}.zeigen("einstellungen")`);
      await g.auf("erwachsene");
      await g.auf("vergessen");
      pruefe((await g.seite()) === "schranke" && await g.werten(`${M}.ebene.list.some((o) => o.name === "zahlwort")`), `${n}: „PIN vergessen?“: die Zahl-Aufgabe`);
      const z2 = String((await g.werten(`${M}.aufgabe`)).zahl);
      for (const z of z2) await g.auf(`ziffer-${z}`);
      await g.auf("pruefen");
      const weg = await g.werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:eltern-pin"))?.wegAb ?? 0`);
      pruefe((await g.seite()) === "pinvergessen" && weg > Date.now() + 23 * 3600e3, `${n}: geloest: die PIN ist in 24 Stunden weg, das steht da`);
      await seiteAnsehen("PIN vergessen", "hoch-12-pin-vergessen");
    }
    await g.zu();
  }

  console.log("2d. „Schon auf einem anderen Gerät gespielt?“");
  {
    // Das andere Geraet: ein Profil mit Online, das sich einen Kurzcode holt.
    const a = await devGeraet({ url: DEV, profil: true, online: true });
    await a.steht();
    const karte = await a.mod("abgleich-ablage", `x.kopplungHolen("pruefung01")`);
    pruefe(typeof karte === "object" && karte?.code?.length === 8, `das andere Geraet hat eine Karte mit acht Bildern (${JSON.stringify(karte)?.slice(0, 80)})`);
    const b = await devGeraet({ url: MIT });
    await b.steht();
    await b.auf("schonda");
    pruefe((await b.seite()) === "schonda" && await b.text("Das muss hier erst ein Erwachsener einschalten."), "fuehrt zu „Wolf von einem anderen Gerät“; Online ist noch aus");
    await b.foto("dev-5-schonda-aus-1280x800");
    await b.taste(...ESC);
    pruefe((await b.seite()) === "einrichtung" && (await b.gewaehlt()) === "schonda", "Esc: zurueck zum Namen, die Wahl auf dem Knopf");
    await b.auf("schonda");
    await b.auf("erwachsene");
    await b.schranke(true);
    pruefe((await b.seite()) === "onlinepin", "„Für Erwachsene“ und Schranke: ohne Eltern-PIN erst die Empfehlung (ADR 0109)");
    await b.auf("ohne-pin");
    pruefe((await b.seite()) === "onlineschalter", "„Ohne PIN weiter“: der vorhandene Schalter „Online“");
    await b.auf("online-an");
    pruefe((await b.seite()) === "schonda" && (await b.namen()).filter((k) => k.startsWith("zeichen-")).length === 17, "eingeschaltet: die Bilder zum Eintippen");
    if (typeof karte === "object" && karte) for (const z of karte.code) await b.auf(`zeichen-${z}`);
    pruefe(await bis(async () => (await b.seite()) === "start", 15000), "acht Bilder: das Menue, die Einrichtung ist erledigt");
    pruefe((await b.mod("profil-ablage", "x.aktiv().id")) === "pruefung01", "es spielt das Profil vom anderen Geraet");
    await b.neuLaden();
    pruefe(await b.steht() && (await b.seite()) === "start", "Neuladen: Menue, keine Einrichtung");
    await a.zu(); await b.zu();
  }

  console.log("2e. Wer die Einrichtung nicht sieht");
  {
    const g = await devGeraet({ url: MIT, profil: true });
    pruefe(await g.steht() && (await g.seite()) === "start", "ein Geraet mit Profil: Menue, auch mit ?einrichtung");
    await g.zu();
    const h = await devGeraet({ url: DEV });
    pruefe(await h.steht() && (await h.seite()) === "start" && (await profileDa(h)) === 0,
      "Entwicklungsserver ohne ?einrichtung: das Menue wie vorher, ohne Profil (die anderen Pruefungen bauen darauf)");
    await h.zu();
  }
} catch (f) {
  pruefe(false, `Abbruch: ${f.stack ?? f}`);
} finally {
  await ende();
}

console.log(`\nersteinrichtung-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
process.exit(rot ? 1 : 0);
