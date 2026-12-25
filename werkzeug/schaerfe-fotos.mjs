#!/usr/bin/env node
/**
 * BILDSCHIRMFOTOS IN ECHTER GERAETEAUFLOESUNG (ADR 0057).
 *
 * Ob das Spiel scharf aussieht, sieht man nur auf einem Bildschirm mit mehr
 * Bildpunkten als Spielpixeln - auf einem normalen Fenster sind vorher und
 * nachher gleich. Darum hier ein kopfloses Chrome mit devicePixelRatio 2 auf
 * 1280 x 720 (also 2560 x 1440 Bildpunkte, wie ein 1440p-Monitor oder ein
 * Tablet), ein angelegtes Profil, und drei Stellen:
 *
 *   menue    Hauptmenue mit Profilschild und den Kacheln mit den kleinen Woelfen
 *   auswahl  die Levelauswahl (Pfeil rechts, Enter)
 *   level    das erste Level, der Wolf am Start
 *
 * Dazu Ausschnitte in voller Aufloesung (ausschnitt-*.png), damit man sie
 * einzeln und gross ansieht - ein Kontaktbogen versteckt genau das, worum es
 * geht. Ohne Spielhaken: geht gegen den Entwicklungsserver wie gegen den Bau.
 *
 *   node werkzeug/schaerfe-fotos.mjs --url http://localhost:5219/ --aus ausgabe/schaerfe/nachher
 *   Optionen: --dpr 2  --port 9887
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { jsWert } from "./mess-chrome.mjs";
import { anlegen, leer, INDEX_SCHLUESSEL } from "../src/logik/profile.ts";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
const URL_SPIEL = arg("url", "http://localhost:5219/");
const AUS = arg("aus", "ausgabe/schaerfe");
const DPR = Number(arg("dpr", "2"));
const PORT = Number(arg("port", "9887"));
const CHROME = process.env.CHROME_PFAD ?? (process.platform === "win32"
  ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "google-chrome");
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ausschnitte in Spielpixeln (1280 x 720), mal DPR. */
const AUSSCHNITTE = {
  menue: { profil: [0, 0, 420, 140], kacheln: [250, 175, 780, 435] },
  auswahl: { kacheln: [80, 120, 1120, 440] },
  level: { wolf: [0, 360, 640, 360] },
};

const profil = mkdtempSync(join(tmpdir(), `wolf-schaerfe-${PORT}-`));
const kind = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profil}`,
  "--no-first-run", "--no-default-browser-check", "--window-size=1280,720", `--force-device-scale-factor=${DPR}`,
  "about:blank"], { stdio: "ignore" });
const zu = () => {
  try { kind.kill(); } catch { /* egal */ }
  if (process.platform === "win32") spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
  setTimeout(() => { try { rmSync(profil, { recursive: true, force: true }); } catch { /* egal */ } }, 600);
};
process.on("exit", zu);

let ziel = null;
for (let i = 0; i < 80 && !ziel; i++) {
  await schlaf(200);
  try { ziel = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* noch nicht */ }
}
if (!ziel) throw new Error(`Chrome auf ${PORT} kam nicht hoch`);
const ws = new WebSocket(ziel.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let nr = 0; const offen = new Map();
// Nur Antworten auf eigene Anfragen: die Nummer muss eine offene sein, und sie wird danach geloescht.
ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const werten = async (a) => (await cdp("Runtime.evaluate", { expression: a, returnByValue: true })).result?.result?.value;
const taste = async (key, code, vk) => { for (const type of ["keyDown", "keyUp"]) await cdp("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk }); };

await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 720, deviceScaleFactor: DPR, mobile: false });
const p = anlegen(leer(), { id: "schaerfe01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `try { if (!localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) {
  localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(p))});
  localStorage.setItem("fehntjer-woelfe:einstellungen", ${jsWert(JSON.stringify({ version: 1, landschaft: true, touch: "auto", abgleich: false }))});
} } catch {}` });

/** Bis die Szene steht: neuer Bau meldet data-spiel, alter nicht - dann reicht Geduld. */
async function warten(zustand, mindestens) {
  const ab = Date.now();
  while (Date.now() - ab < 60_000) {
    const z = await werten("document.documentElement.dataset.spiel");
    if (z === zustand || (z === undefined && Date.now() - ab > mindestens)) break;
    await schlaf(200);
  }
  await schlaf(1500);   // Einblenden, Tageslauf, erste Bewegung
}

mkdirSync(AUS, { recursive: true });
async function foto(name) {
  const b = Buffer.from((await cdp("Page.captureScreenshot", { format: "png" })).result.data, "base64");
  writeFileSync(join(AUS, `${name}.png`), b);
  const leinwand = await werten(`(() => { const c = document.querySelector("canvas"); return c && [c.width, c.height]; })()`);
  console.log(`${name}.png  ${(await sharp(b).metadata()).width} Bildpunkte breit, Canvas-Puffer ${leinwand?.join(" x ")}`);
  for (const [teil, [x, y, w, h]] of Object.entries(AUSSCHNITTE[name] ?? {})) {
    await sharp(b).extract({ left: x * DPR, top: y * DPR, width: w * DPR, height: h * DPR }).toFile(join(AUS, `ausschnitt-${name}-${teil}.png`));
  }
}

try {
  await cdp("Page.navigate", { url: URL_SPIEL });
  await warten("menue", 15_000);
  await foto("menue");
  await taste("ArrowRight", "ArrowRight", 39); await schlaf(300);
  await taste("Enter", "Enter", 13);
  await warten("auswahl", 6_000);
  await foto("auswahl");
  await cdp("Page.navigate", { url: new URL("?level=probe", URL_SPIEL).href });
  await warten("level", 15_000);
  await foto("level");
} finally { ws.close(); zu(); }
process.exit(0);
