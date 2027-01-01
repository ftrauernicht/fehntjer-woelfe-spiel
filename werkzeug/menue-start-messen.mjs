#!/usr/bin/env node
/**
 * WIE SCHNELL STEHT DAS ERSTE MENUEBILD? (ADR 0100)
 *
 * Das Menue setzt zwei Marken in die Leistungsmessung des Browsers:
 *   menue-erstes-bild  das erste gezeichnete Bild des Menues nach dem Laden der Seite
 *   menue-look         alle Profil-Woelfe tragen ihren Look (nur, wenn einer einen hat)
 * Dieses Werkzeug laedt die Seite mehrmals neu und nennt beide Zeiten ab Beginn
 * der Navigation - im Entwicklungsserver wie im gebauten Spiel (`vite preview`),
 * das keinen Messhaken hat.
 *
 *   node werkzeug/menue-start-messen.mjs --url http://localhost:5199/ [--port 9922] [--runden 6]
 *        [--handy]       844 x 390, Finger, vierfach gebremste CPU
 *        [--ohne-look]   Profile ohne Fanshop-Artikel (zum Vergleich)
 *        [--zwei]        zwei Profile: Das Menue beginnt mit „Wer spielt?“
 *
 * Der erste Lauf ist kalt (leerer Zwischenspeicher), die weiteren warm; genannt
 * werden der kalte Lauf und der Median der warmen.
 */
import { spawn } from "node:child_process";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { LOOK_BRAUN, LOOK_GRUEN, profileMitLook, speicherSetzen } from "./look-profile.mjs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const hat = (n) => process.argv.includes(n);
const URL_ = arg("--url", process.env.SPIEL_URL ?? "http://localhost:5180/"), PORT = Number(arg("--port", 9922));
const RUNDEN = Number(arg("--runden", 6)), HANDY = hat("--handy");
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const CHROME = process.env.CHROME_PFAD ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");

const profil = wegwerfProfil(`start-${PORT}`);
const kind = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil.pfad}`,
  "--no-first-run", "--no-default-browser-check", "--window-size=1280,800", ...(process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean),
  "about:blank"], { stdio: "ignore" });
profil.mitBrowser(kind);
const zu = () => { try { kind.kill(); } catch { /* weg */ } if (process.platform === "win32") spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }); };
process.on("exit", zu);

let ziel = null;
for (let i = 0; i < 80 && !ziel; i++) {
  await schlaf(250);
  try { ziel = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* noch nicht */ }
}
if (!ziel) { console.error("Chrome kam nicht hoch."); process.exit(1); }
const ws = new WebSocket(ziel.webSocketDebuggerUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
let nr = 0; const offen = new Map();
ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const werten = async (ausdruck) => (await cdp("Runtime.evaluate", { expression: ausdruck, returnByValue: true, awaitPromise: true })).result?.result?.value;

if (HANDY) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 2, mobile: true,
    screenOrientation: { type: "landscapePrimary", angle: 90 } });
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await cdp("Emulation.setCPUThrottlingRate", { rate: 4 });
}
await cdp("Page.enable");
await cdp("Page.navigate", { url: URL_ });
await schlaf(1500);
const looks = hat("--ohne-look") ? [null, null] : [LOOK_GRUEN, LOOK_BRAUN];
const { speicher } = profileMitLook(hat("--zwei") ? looks : looks.slice(0, 1));
await werten(speicherSetzen(speicher));
await cdp("Network.enable");
await cdp("Network.clearBrowserCache");

const marke = (n) => `(performance.getEntriesByName(${JSON.stringify(n)})[0]?.startTime ?? null)`;
const zeiten = [];
for (let r = 0; r < RUNDEN; r++) {
  await cdp("Page.reload", { ignoreCache: r === 0 });
  await schlaf(200);
  let erstes = null, look = null, erstesDa = null;
  const bis = Date.now() + 30_000;
  while (Date.now() < bis) {
    const z = await werten(`[${marke("menue-erstes-bild")}, ${marke("menue-look")}]`).catch(() => null);
    if (z) [erstes, look] = z;
    // Ohne Look (oder in einem Bau ohne die Marke) gibt es "menue-look" nie: nach dem ersten Bild hoechstens 8 s warten.
    if (erstes !== null && (look !== null || hat("--ohne-look") || performance.now() - (erstesDa ??= performance.now()) > 8000)) break;
    await schlaf(50);
  }
  zeiten.push({ erstes, look });
  console.log(`  ${r === 0 ? "kalt" : "warm"} ${String(r + 1).padStart(2)}: erstes Menuebild ${erstes === null ? "-" : erstes.toFixed(0)} ms`
    + `, Look ${look === null ? "-" : look.toFixed(0)} ms`);
  await schlaf(800);
}
const median = (l) => { const s = l.filter((x) => x !== null).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
const warm = zeiten.slice(1);
const fmt = (x) => (x === null ? "-" : `${x.toFixed(0)} ms`);
console.log(`\n${HANDY ? "Handy (844 x 390, CPU / 4)" : "Rechner (1280 x 800)"}${hat("--zwei") ? ", zwei Profile" : ""}${hat("--ohne-look") ? ", ohne Look" : ""}:`
  + ` erstes Menuebild kalt ${fmt(zeiten[0].erstes)}, warm (Median) ${fmt(median(warm.map((z) => z.erstes)))};`
  + ` Look kalt ${fmt(zeiten[0].look)}, warm ${fmt(median(warm.map((z) => z.look)))}`);
ws.close();
zu();
await profil.wegraeumen();
process.exit(0);
