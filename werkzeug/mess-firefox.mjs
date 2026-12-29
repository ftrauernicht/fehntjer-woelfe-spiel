#!/usr/bin/env node
/**
 * EIN FIREFOX ZUM MESSEN - wie mess-chrome.mjs, fuer den Vergleich zwischen Browsern.
 *
 * Kopflos, mit FRISCHEM Profil in %TEMP% (nach dem Lauf geloescht). Das
 * vorhandene Browserprofil wird nie angefasst: --profile zeigt auf den eigenen
 * leeren Ordner, --no-remote trennt ihn von einem offenen Firefox.
 * Gesteuert ueber WebDriver BiDi (seit Firefox 129 eingebaut,
 * --remote-debugging-port) - ohne zusaetzliches Paket, mit dem WebSocket von Node.
 *
 * Gibt dasselbe wie messChrome zurueck: werten(ausdruck), schliessen().
 * Ein Ausdruck muss etwas liefern, das BiDi als Wert schickt (Zahl, Text,
 * Wahrheitswert) - Objekte am besten als JSON-Text.
 */
import { spawn } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { mitLevel } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";

const FIREFOX = process.env.FIREFOX_PFAD ?? "C:/Program Files/Mozilla Firefox/firefox.exe";
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Ein kopfloses Firefox mit frischem Profil, gesteuert ueber WebDriver BiDi.
 * Gibt dasselbe wie messChrome zurueck: werten(ausdruck), schliessen().
 */
export async function messFirefox({ url = SPIEL_URL, level = "probe", port = 9844 } = {}) {
  if (!existsSync(FIREFOX)) throw new Error(`Firefox nicht gefunden (${FIREFOX}); FIREFOX_PFAD setzen.`);
  const profil = wegwerfProfil(`firefox-${port}`);
  // Ohne Erststart-Seiten, Berichte und Aktualisierung - der Ordner ist nach dem Lauf weg.
  writeFileSync(join(profil.pfad, "user.js"), [
    'user_pref("browser.shell.checkDefaultBrowser", false);',
    'user_pref("browser.startup.homepage_override.mstone", "ignore");',
    'user_pref("datareporting.policy.dataSubmissionEnabled", false);',
    'user_pref("toolkit.telemetry.reportingpolicy.firstRun", false);',
    'user_pref("app.update.disabledForTesting", true);',
    'user_pref("browser.aboutwelcome.enabled", false);',
  ].join("\n"));
  const kind = spawn(FIREFOX, ["--headless", "--no-remote", "--profile", profil.pfad,
    "--remote-debugging-port", String(port), "about:blank"], { stdio: "ignore" });
  profil.mitBrowser(kind);
  let zu = false;
  const schliessen = () => {
    if (zu) return; zu = true;
    try { spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* egal */ }
    profil.wegraeumen();   // sobald Firefox weg ist; beim Prozessende uebernimmt wegwerf-profil.mjs
  };
  process.on("exit", schliessen);

  let ws = null;
  for (let i = 0; i < 80 && !ws; i++) {
    await schlaf(250);
    try {
      const w = new WebSocket(`ws://127.0.0.1:${port}/session`);
      await new Promise((r, f) => { w.onopen = r; w.onerror = f; });
      ws = w;
    } catch { /* noch nicht da */ }
  }
  if (!ws) { schliessen(); throw new Error(`Firefox auf ${port} kam nicht hoch.`); }
  let nr = 0;
  const offen = new Map();
  ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
  const senden = (method, params) => new Promise((r, f) => {
    const id = ++nr;
    offen.set(id, (n) => n.type === "error" ? f(new Error(`${method}: ${n.error} ${n.message}`)) : r(n.result));
    ws.send(JSON.stringify({ id, method, params }));
  });
  await senden("session.new", { capabilities: {} });
  const { contexts } = await senden("browsingContext.getTree", {});
  const context = contexts[0].context;
  await senden("browsingContext.navigate", { context, url: mitLevel(url, level), wait: "complete" });
  const werten = async (text) => {
    const r = await senden("script.evaluate", { expression: text, target: { context }, awaitPromise: true });
    if (r.type === "exception") throw new Error(r.exceptionDetails?.text ?? "Fehler in der Seite");
    return r.result?.value;
  };
  const bis = Date.now() + 60_000;
  while (Date.now() < bis) {
    const da = await werten(`(() => { const g = globalThis.messhaken; const s = g && g.scene.getScene("probe");
      return !!(s && s.wolf && typeof s.botFolge === "function"); })()`).catch(() => false);
    if (da) return { werten, schliessen };
    await schlaf(250);
  }
  schliessen();
  throw new Error("Das Spiel kam in Firefox nicht hoch.");
}
