#!/usr/bin/env node
/**
 * DIE SEITE DES LEITSTANDS IM BROWSER (ADR 0096) - kopfloses Chrome ueber CDP,
 * mit dem virtuellen Authenticator von Chrome als Passkey.
 *
 *   node werkzeug/leitstand-seite-pruefen.mjs [--port 9301] [--dienst-port 5363] [--fotos <ordner>]
 *
 * Startet den Leitstand selbst (PGlite mit erfundenen Profilen) unter
 * http://localhost:<dienst-port> - localhost gilt dem Browser als sicherer Ort,
 * darum gehen dort Passkeys und das Cookie __Host-leitstand mit Secure genau wie
 * im Betrieb unter https. Dann, je fuer Handy (390 x 844) und Desktop (1280 x 800):
 * einrichten mit Code, alle Bereiche ansehen, abmelden, mit dem Passkey wieder
 * anmelden. Geprueft wird jedes Mal: keine Verletzung der CSP, kein Fehler in der
 * Konsole, nichts breiter als der Bildschirm, das Cookie fuer Skripte unsichtbar.
 * Stufe 2: Punkte gutschreiben, umbenennen und zuruecknehmen, ein Level setzen und
 * ueber die Liste der Eingriffe zuruecknehmen, einen Lauf der Bestenliste aendern und
 * die Korrektur zuruecknehmen - jeder Dialog mit Grund, jeder Eingriff im Protokoll.
 * Markt-Moderation (ADR 0101): gemeldete Level, Skizze, zurueckholen und zuruecknehmen,
 * Erbauer sperren und entsperren, endgueltig loeschen nur mit eingetipptem Namen.
 *
 * --fotos: Bildschirmfotos jeder Ansicht (ganze Seite) in diesen Ordner.
 * Chrome: CHROME_PFAD oder CHROMIUM_PFAD, sonst die ueblichen Orte (google-chrome zuerst).
 * In der CI mit CHROME_SCHALTER="--disable-gpu --disable-software-rasterizer".
 * Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { einrichten, pglite } from "../server/datenbank.mjs";
import { leitstandStarten } from "../server/leitstand-dienst.mjs";
import { codeErzeugen } from "../server/leitstand/anmeldung.mjs";
import { schemaEinrichten } from "../server/leitstand/schema.mjs";
import { LEVEL_LISTE, KOOP_LEVEL } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import { jsWert } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { levelEinstellen } from "./markt-beispiel.mjs";
import { marktTitel } from "../server/leitstand/markt-bild.mjs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const CDP_PORT = Number(arg("--port", 9301)), DIENST_PORT = Number(arg("--dienst-port", 5363));
const FOTOS = arg("--fotos", null) ? resolve(arg("--fotos")) : null;
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD ?? process.env.CHROMIUM_PFAD ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

// --- Leitstand mit erfundenen Daten -----------------------------------------------------------
const db = await pglite();
await einrichten(db);
await schemaEinrichten(db, { dienstRolle: null });
const jetzt = Date.now(), TAG = 86400_000;
const NAMEN = ["Flinker Wolf", "Schlaue Moewe", "Mutiger Otter", "Kleiner Fuchs", "Wilder Wolf", "Frecher Dachs", "Stiller Reiher", "Schneller Hase",
  "Tapferer Biber", "Lustige Robbe", "Starker Wolf", "Wache Eule", "Treuer Wolf", "Kluge Krabbe"];
const RAENGE = ["bronze", "silber", "gold", "platin"];
const ids = [];
for (let i = 0; i < NAMEN.length; i++) {
  const id = `seite${String(i).padStart(2, "0")}abc`;
  ids.push(id);
  const level = {};
  LEVEL_LISTE.forEach((l, k) => { if (k <= (i % 8)) level[l.name] = { rang: RAENGE[(i + k) % 4], baelle: 2 + ((i * 3 + k) % 6), zeit: 55 + ((i * 7 + k * 11) % 80) }; });
  const dinge = ["hat:trikot-blau:40", ...(i % 2 ? ["hat:schuhe-gelb:20"] : []), ...(i % 3 === 0 ? ["ziel:probe:4"] : []),
    `trage:trikot:${jetzt - i}:trikot-blau`];
  const stand = { profil: { id, name: NAMEN[i], zahl: 3 + i * 5, farbe: i % 8, code: i % 4 === 0 ? ["wolf", "ball", "stern"] : null },
    teile: { erfolge: { version: 1, level }, fanshop: { version: 1, dinge }, ...(i < 6 ? { zusammen: { version: 1, level: { [KOOP_LEVEL[0].name]: { rang: "silber", baelle: 4, zeit: 120 } } } } : {}) } };
  await db.abfrage("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, 'h', $2, $3)", [id, JSON.stringify(stand), jetzt - (i % 9) * 2 * TAG - i * 3600_000]);
}
const S1 = levelPruefsumme(LEVEL_LISTE[0].daten);
for (let i = 0; i < 6; i++) {
  await db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert, rang, baelle, zeit_ms, grund, vorab_rang, vorab_baelle, vorab_zeit_ms)
    VALUES ($1, $2, $3, 'allein', $4, $5, $6, $6, $7, $8, $9, $10, $7, $8, $9)`,
  [ids[i], LEVEL_LISTE[0].name, i === 5 ? "alte-fassung" : S1, ["eingetragen", "eingetragen", "pruefen", "eingetragen", "abgelehnt", "ueberholt"][i], `kennung${i}`,
    jetzt - i * 5 * 3600_000, i === 2 ? null : 4 - (i % 3), 5 - (i % 3), 58_000 + i * 2100, i === 4 ? "Lauf weicht ab" : null]);
}
const fehlerZeile = (k, n, alter, b) => db.abfrage(`INSERT INTO fehler_bericht (schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
  [k.repeat(64 / k.length), n, jetzt - alter, jetzt - alter / 4, JSON.stringify(b), JSON.stringify({ "Chrome 140": n - 1, "Safari 18": 1 }), JSON.stringify({ WebGL2: n })]);
await fehlerZeile("a1", 4, 3 * 3600_000, { text: "TypeError: Cannot read properties of undefined (reading 'x')", stelle: "index-Ab12.js:4001:7854",
  stapel: ["index-Ab12.js:4001:7854", "index-Ab12.js:3990:120"], stand: "2026-12-30", bau: "0.0.1-abc", art: "fehler", szene: "spiel", zustand: "laeuft", level: "hafen", modus: "allein", speicher: 4 });
await fehlerZeile("b2", 17, 5 * TAG, { text: "Unhandled rejection: AbortError", stelle: "index-Ab12.js:120:44", stand: "2026-12-28", art: "versprechen", szene: "menue" });
await fehlerZeile("c3", 2, 12 * TAG, { text: "WebGL: CONTEXT_LOST_WEBGL", stelle: "", stand: "2026-12-20", art: "fehler", szene: "spiel", level: "meer" });

// Ein Verlauf der aktiven Profile (sonst gaebe es den Balken erst ab dem zweiten Tag), mit einem Tag unter 5.
for (let t = 1; t <= 20; t++) {
  const tag = new Date(jetzt - t * TAG).toISOString().slice(0, 10);
  for (const [k, w] of [["tag", t === 6 ? 3 : 5 + ((t * 7) % 9)], ["woche", 9], ["monat", 14], ["gesamt", 14]])
    await db.abfrage("INSERT INTO leitstand.stat_tag (tag, art, schluessel, wert) VALUES ($1, 'aktiv', $2, $3)", [tag, k, w]);
}
// Markt (ADR 0101): je Geraet ein gemeldetes, ausgeblendetes Level (zurueckholen, Erbauer sperren) und eins zum Loeschen.
const MARKT = {};
const melden = async (id, von, gruende) => {
  for (const [k, g] of gruende.entries())
    await db.abfrage("INSERT INTO markt_meldung (level_id, profil, grund, zeit) VALUES ($1, $2, $3, $4)", [id, ids[von + k], g, jetzt - (k + 1) * 3600_000]);
  await db.abfrage("UPDATE markt_level SET meldungen = $2 WHERE id = $1", [id, gruende.length]);
};
for (const [geraet, p, name, loeschName, q] of [["handy", 0, [1, 2], [2, 3], 1], ["desktop", 2, [3, 4], [4, 5], 6]]) {
  const gemeldet = await levelEinstellen(db, ids[p], { name, status: "ausgeblendet", zeit: jetzt - 2 * TAG, versatz: p });
  await melden(gemeldet, 8, ["gemein", "gemein", "bild"]);
  const weg = await levelEinstellen(db, ids[q], { name: loeschName, zeit: jetzt - TAG });
  await melden(weg, 11, ["nicht-schaffbar"]);
  MARKT[geraet] = { gemeldet: marktTitel(...name), weg: marktTitel(...loeschName), erbauer: `${NAMEN[p]} ${3 + p * 5}` };
}
// Zu zweit gebaut (ADR 0102): ein zweiter Erbauer am dritten Level.
const zuZweit = await levelEinstellen(db, ids[7], { name: [5, 6], zeit: jetzt - 3 * TAG });
await db.abfrage("UPDATE markt_level SET miterbauer = $2 WHERE id = $1", [zuZweit, ids[5]]);
const ZU_ZWEIT = { titel: marktTitel(5, 6), zweiter: `${NAMEN[5]} ${3 + 5 * 5}` };
// Stufe 3 (ADR 0103): anonyme Zaehler fuer die Waermekarte, mit Zellen unter 5; Raeume im Treff; eine Rueckfragenummer.
const { tagVon, abschnitteFuer } = await import("../src/logik/statistik.ts");
const { rueckfrageAus, rueckfrageText } = await import("../src/logik/rueckfrage.ts");
for (const [k, l] of LEVEL_LISTE.entries()) {
  const summe = levelPruefsumme(l.daten), n = abschnitteFuer(l.daten.LEVEL_BREITE);
  for (let t = 1; t <= 6; t++) {
    const tag = tagVon(jetzt - t * TAG), meldungen = k === 7 ? 0 : 2 + k;
    if (!meldungen) continue;
    await db.abfrage("INSERT INTO stat_level VALUES ($1, $2, 'allein', $3, $4, $5, $6)", [tag, l.name, summe, 10 + k * 7, Math.max(1, 9 - k), meldungen]);
    for (let a = 0; a < n; a += 1 + (k % 3)) {
      const spitze = Math.round(n * (0.3 + 0.08 * k)), anzahl = Math.max(1, 14 - Math.abs(a - spitze) * 2 + ((a * 7 + k) % 4));
      // Jeder elfte Abschnitt nur an einem Tag von einem Geraet: unter 5, schraffiert.
      if (a % 11 === 5 && t > 1) continue;
      await db.abfrage("INSERT INTO stat_tod VALUES ($1, $2, 'allein', $3, $4, $5, $6)", [tag, l.name, summe, a, anzahl, a % 11 === 5 ? 1 : meldungen]);
    }
  }
}
for (let t = 1; t <= 6; t++) {
  const tag = tagVon(jetzt - t * TAG);
  await db.abfrage("INSERT INTO stat_level VALUES ($1, $2, 'zusammen', $3, 6, 2, 3)", [tag, KOOP_LEVEL[0].name, levelPruefsumme(KOOP_LEVEL[0].daten)]);
  await db.abfrage("INSERT INTO stat_bau VALUES ($1, '0.9.0-1a2b3c4d5e6f', 12)", [tag]);
  if (t === 6) await db.abfrage("INSERT INTO stat_bau VALUES ($1, '0.8.9-0f1e2d3c4b5a', 3)", [tag]);
  await db.abfrage("INSERT INTO leitstand.stat_treff VALUES ($1, 1000, $2, $3)", [tag, t === 3 ? 4 : 6 + t, t === 3 ? 2 : 3 + (t % 3)]);
}
// Wochensummen (ADR 0103, Nachtrag): aeltere Wochen fuer den Zeitraum "2 Jahre", einige unter 5, einige ganz ohne Meldung.
{
  const { wocheVon } = await import("../src/logik/statistik.ts");
  const w0 = Date.parse(`${wocheVon(tagVon(jetzt))}T00:00:00Z`);
  for (let k = 14; k < 104; k++) {
    if (k % 9 === 4) continue;
    const w = tagVon(w0 - k * 7 * TAG), m = k % 13 === 7 ? 3 : 6 + ((k * 5) % 17);
    for (const [i, l] of LEVEL_LISTE.slice(0, 3).entries()) {
      const summe = levelPruefsumme(l.daten), an = m * (3 + i + (k % 4));
      await db.abfrage("INSERT INTO stat_level_woche VALUES ($1, $2, 'allein', $3, $4, $5, $6)", [w, l.name, summe, an, Math.round(an * (0.35 + 0.1 * i)), m]);
      await db.abfrage("INSERT INTO stat_tod_woche VALUES ($1, $2, 'allein', $3, $4, $5, $6)", [w, l.name, summe, 3 + i * 4, m + (k % 5), m]);
    }
    await db.abfrage("INSERT INTO stat_bau_woche VALUES ($1, $2, $3)", [w, k > 60 ? "0.8.0-9a8b7c6d5e4f" : "0.9.0-1a2b3c4d5e6f", m]);
    await db.abfrage("INSERT INTO leitstand.stat_treff_woche VALUES ($1, $2, $3)", [w, k % 11 === 3 ? 4 : 8 + (k % 13), k % 11 === 3 ? 1 : 3 + (k % 6)]);
  }
}
const RUECKFRAGE = rueckfrageAus(48_291_730, jetzt);
{
  const z = (await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [ids[1]])).rows[0];
  const st = JSON.parse(z.stand);
  st.teile.rueckfrage = RUECKFRAGE;
  await db.abfrage("UPDATE abgleich_profil SET stand = $2 WHERE id = $1", [ids[1], JSON.stringify(st)]);
}
const HERKUNFT = `http://localhost:${DIENST_PORT}`;
// Die Pruefung klickt schneller als ein Mensch: je Geraet weit ueber 120 Anfragen in der Minute. Die Bremse
// selbst prueft leitstand-pruefen.mjs; hier darf sie erst spaeter greifen.
const ls = await leitstandStarten({ datenbank: db, herkunft: HERKUNFT, port: DIENST_PORT, host: "127.0.0.1", grenzen: { jeMinute: 600 } });
const aufraeumen = [() => ls.schliessen(), () => db.schliessen()];

// --- Chrome ---------------------------------------------------------------------------------
const profil = wegwerfProfil("leitstand-seite");
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profil.pfad}`, "--no-first-run",
  "--no-default-browser-check", "--lang=de-DE", ...CHROME_SCHALTER, "about:blank"], { stdio: "ignore", detached: !WINDOWS, env: { ...process.env, LANG: "de_DE.UTF-8", TZ: "Europe/Berlin" } });
profil.mitBrowser(chrome);
aufraeumen.push(() => {
  try { chrome.kill(); } catch { /* weg */ }
  if (WINDOWS) spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
  else try { process.kill(-chrome.pid, "SIGKILL"); } catch { /* weg */ }
  return profil.wegraeumen();
});
const ende = async (code) => { for (const a of aufraeumen) await Promise.resolve().then(a).catch(() => {}); process.exit(code); };

let wsUrl = null;
for (let i = 0; i < 80 && !wsUrl; i++) {
  await schlaf(250);
  try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { /* noch nicht */ }
}
if (!wsUrl) { console.error(`Chrome kam nicht hoch (${CHROME})`); await ende(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
aufraeumen.unshift(() => ws.close());
let nr = 0;
const offen = new Map(), meldungen = new Map();
ws.onmessage = (e) => {
  const n = JSON.parse(e.data);
  if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
  const m = n.sessionId && meldungen.get(n.sessionId);
  if (!m) return;
  if (n.method === "Runtime.exceptionThrown") m.push(`Ausnahme: ${n.params.exceptionDetails.exception?.description ?? n.params.exceptionDetails.text}`);
  if (n.method === "Runtime.consoleAPICalled" && (n.params.type === "error" || n.params.type === "warning")) m.push(`Konsole: ${n.params.args.map((a) => a.value ?? a.description).join(" ")}`);
  if (n.method === "Log.entryAdded" && (n.params.entry.level === "error" || /Content Security Policy|Trusted Type/i.test(n.params.entry.text))) m.push(`Log: ${n.params.entry.text}`);
};
const cdp = (method, params = {}, sessionId) => new Promise((r, f) => {
  const i = ++nr;
  offen.set(i, (n) => (n.error ? f(new Error(`${method}: ${n.error.message}`)) : r(n.result)));
  ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
});

async function geraet(name, { breite, hoehe, mobil, hell = false }) {
  const { browserContextId } = await cdp("Target.createBrowserContext", {});
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank", browserContextId });
  const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
  meldungen.set(sessionId, []);
  const s = (m, p) => cdp(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable"); await s("Log.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: mobil ? 2 : 1, mobile: mobil });
  if (mobil) await s("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await s("Emulation.setTimezoneOverride", { timezoneId: "Europe/Berlin" });
  // Handy dunkel, Desktop hell: so ist jedes Farbschema einmal auf den Fotos.
  await s("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: hell ? "light" : "dark" }] });
  await s("Emulation.setLocaleOverride", { locale: "de-DE" }).catch(() => {});
  // Verletzungen der CSP sammeln - eingeschleust ueber CDP, darum selbst nicht von der CSP betroffen.
  await s("Page.addScriptToEvaluateOnNewDocument", { source: `window.__csp = []; document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(e.violatedDirective + " " + e.blockedURI));` });
  await s("WebAuthn.enable", { enableUI: false });
  const { authenticatorId } = await s("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true,
    hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  const werten = async (ausdruck) => {
    const a = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true, userGesture: true });
    if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description ?? "Fehler in der Seite");
    return a.result?.value;
  };
  const bis = async (ausdruck, frist = 10_000) => {
    const ab = Date.now();
    while (Date.now() - ab < frist) { if (await werten(ausdruck).catch(() => false)) return true; await schlaf(100); }
    return false;
  };
  // Werte in den Ausdruecken ueber jsWert, wie in den anderen Pruefern (CodeQL js/bad-code-sanitization).
  /** Wartet, bis die Ansicht mit dieser Ueberschrift fertig geladen ist. */
  const ansicht = (titel) => bis(`(() => { const h = document.querySelector("#inhalt h1, #inhalt h2"); return !!h && ${jsWert(titel)}.split("|").some((t) => h.textContent.includes(t)) && !document.querySelector("#inhalt").textContent.includes("Lädt …"); })()`);
  const klick = (selektor, text = null) => werten(`(() => { const e = [...document.querySelectorAll(${jsWert(selektor)})].find((x) => ${text === null ? "true" : `x.textContent.includes(${jsWert(text)})`}); if (!e) throw new Error("nicht gefunden: " + ${jsWert(`${selektor} ${text ?? ""}`)}); e.click(); return true; })()`);
  const fuellen = (selektor, wert) => werten(`(() => { const e = document.querySelector(${jsWert(selektor)}); e.value = ${jsWert(wert)}; e.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
  const nr = { n: 0 };
  /** Prueft die Ansicht und macht ein Foto. */
  const ansehen = async (was, { ganz = true } = {}) => {
    await schlaf(150);
    const breiteDa = await werten("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)");
    // Die Skizze eines Marktlevels ist absichtlich breiter und laesst sich in ihrem Rahmen wischen.
    const zuBreit = await werten(`[...document.querySelectorAll("#inhalt *, .kopf *, .leiste *, dialog[open] *, #hinweis-leiste *")].filter((e) => { if (e.closest(".skizze") && !e.classList.contains("skizze")) return false; const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 0.5 || r.left < -0.5); }).slice(0, 3).map((e) => e.tagName + "." + e.className + ": " + e.textContent.slice(0, 40))`);
    pruefe(breiteDa <= breite && zuBreit.length === 0, `${name} ${was}: nichts breiter als ${breite} px${zuBreit.length ? ` (${zuBreit.join(" | ")})` : ""}`);
    const csp = await werten("window.__csp"), m = meldungen.get(sessionId);
    pruefe(csp.length === 0 && m.length === 0, `${name} ${was}: keine CSP-Verletzung, kein Fehler in der Konsole${csp.length || m.length ? ` (${[...csp, ...m].join(" | ")})` : ""}`);
    m.length = 0;
    if (FOTOS && !ganz) {
      // Ein offener Dialog: nur der Bildschirm, so wie man ihn sieht.
      const { data } = await s("Page.captureScreenshot", { format: "png" });
      const datei = join(FOTOS, `${name}-${String(++nr.n).padStart(2, "0")}-${was.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`);
      writeFileSync(datei, Buffer.from(data, "base64"));
      console.log(`         Foto: ${datei}`);
    } else if (FOTOS) {
      // Die ganze Seite: Bildschirm kurz so hoch wie der Inhalt, damit die feste Leiste unten
      // bleibt und nicht mitten im Inhalt steht (wie bei captureBeyondViewport).
      const hoch = await werten("Math.ceil(Math.max(document.documentElement.scrollHeight, innerHeight))");
      const masse = { width: breite, deviceScaleFactor: mobil ? 2 : 1, mobile: mobil };
      await s("Emulation.setDeviceMetricsOverride", { ...masse, height: hoch });
      await schlaf(150);
      const { data } = await s("Page.captureScreenshot", { format: "png" });
      await s("Emulation.setDeviceMetricsOverride", { ...masse, height: hoehe });
      const datei = join(FOTOS, `${name}-${String(++nr.n).padStart(2, "0")}-${was.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`);
      writeFileSync(datei, Buffer.from(data, "base64"));
      console.log(`         Foto: ${datei}`);
    }
  };
  /** Nach einem absichtlich falschen Schritt: genau die erwartete Ablehnung in der Konsole, sonst nichts. */
  const nurAbgelehnt = () => {
    const m = meldungen.get(sessionId), ok = m.length > 0 && m.every((x) => /status of 401/.test(x));
    m.length = 0;
    return ok;
  };
  const zu = () => cdp("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
  const passkeys = async () => (await s("WebAuthn.getCredentials", { authenticatorId })).credentials;
  return { s, werten, bis, ansicht, klick, fuellen, ansehen, zu, passkeys, nurAbgelehnt };
}

async function durchgang(name, groesse, { erster }) {
  console.log(`\n${name} (${groesse.breite} x ${groesse.hoehe})`);
  const g = await geraet(name, groesse);
  await g.s("Page.navigate", { url: HERKUNFT + "/" });
  pruefe(await g.ansicht("Anmelden"), `${name}: die Seite startet mit der Anmeldung`);
  pruefe(await g.werten(`getComputedStyle(document.getElementById("leiste")).display === "none" && !document.getElementById("inhalt").textContent.includes("null")`),
    `${name}: vor der Anmeldung keine Leiste, kein Platzhaltertext`);
  if (erster) {
    pruefe(await g.werten(`document.body.textContent.includes("Noch kein Passkey")`), `${name}: noch kein Passkey - nur Einrichten mit Code`);
    await g.ansehen("anmelden-leer");
  }
  await g.klick("button", erster ? "Einrichten mit Code" : "Einrichtungscode");
  pruefe(await g.ansicht("Passkey einrichten"), `${name}: Einrichten mit Code`);
  await g.fuellen("#code", "FALS-CHER0-CODE");
  await g.fuellen("#bezeichnung", name === "handy" ? "Handy" : "Laptop");
  await g.klick("button[type=submit]");
  pruefe(await g.bis(`document.querySelector(".meldung.fehler")?.textContent.includes("gilt nicht")`), `${name}: falscher Code wird abgelehnt`);
  pruefe(g.nurAbgelehnt(), `${name}: in der Konsole nur die erwartete Antwort 401`);
  const code = await codeErzeugen(db);
  await g.fuellen("#code", code);
  if (erster) await g.ansehen("einrichten");
  await g.klick("button[type=submit]");
  pruefe(await g.ansicht("Übersicht"), `${name}: Passkey angelegt, angemeldet, Übersicht`);
  pruefe((await g.passkeys()).length === 1 && (await g.passkeys())[0].isResidentCredential, `${name}: der Authenticator hat einen auffindbaren Passkey`);
  pruefe(await g.werten("document.cookie") === "", `${name}: das Sitzungscookie ist fuer Skripte unsichtbar (HttpOnly)`);
  const kekse = (await g.s("Network.getCookies", { urls: [HERKUNFT] }).catch(() => ({ cookies: [] }))).cookies;
  const keks = kekse.find((k) => k.name === "__Host-leitstand");
  pruefe(!!keks && keks.secure && keks.httpOnly && keks.sameSite === "Strict" && keks.path === "/", `${name}: Cookie __Host-leitstand, Secure, HttpOnly, SameSite=Strict`);
  pruefe(await g.werten(`document.querySelectorAll("#inhalt .unter").length > 0`), `${name}: Werte unter 5 erscheinen als "< 5"`);
  pruefe(await g.werten(`document.querySelectorAll("svg.verlauf rect").length === 21`), `${name}: Verlauf der aktiven Profile, 21 Tage`);
  await g.ansehen("uebersicht");

  await g.werten(`location.hash = "#/statistik"`);
  pruefe(await g.ansicht("Statistik"), `${name}: Statistik`);
  pruefe(await g.bis(`document.querySelectorAll("#zaehler svg.waerme").length === ${LEVEL_LISTE.length}`),
    `${name}: anonyme Zaehler - je Level ein Streifen der Waermekarte (${LEVEL_LISTE.length})`);
  pruefe(await g.werten(`document.querySelectorAll("#zaehler svg.waerme rect[fill='url(#schraffur)']").length > ${abschnitteFuer(LEVEL_LISTE[7].daten.LEVEL_BREITE)}`
    + ` && !document.querySelector("#zaehler").textContent.includes("null")`
    + ` && [...document.querySelectorAll("#zaehler .waerme-zeile")].some((z) => z.textContent.includes("unter 5 Meldungen"))`),
    `${name}: Abschnitte und Level unter 5 schraffiert bzw. ausgeblendet`);
  pruefe(await g.werten(`[...document.querySelectorAll("#zaehler table td")].some((td) => /^\\d+ %$/.test(td.textContent))`), `${name}: Abbruch je Level in Prozent`);
  pruefe(await g.werten(`document.querySelectorAll("#zaehler svg.verlauf rect").length === 12 && document.querySelector("#zaehler").textContent.includes("0.9.0-1a2b3c4d5e6f")`
    + ` && !document.querySelector("#zaehler").textContent.includes("0.8.9-0f1e2d3c4b5a")`), `${name}: Treff je Tag (6 Tage), Spielversionen ab 5 Meldungen`);
  // Fast live (ADR 0103, Nachtrag): der Stand mit Uhrzeit, und neu laden ohne den Zeitraum zu wechseln.
  pruefe(await g.werten(`/^Stand \\d{2}\\.\\d{2}\\.\\d{4}, \\d{2}:\\d{2}$/.test(document.querySelector("#zaehler-stand")?.textContent ?? "")`
    + ` && document.querySelector("#zaehler").textContent.includes("heute bis zum Stand")`), `${name}: anonyme Zaehler mit Stand (Uhrzeit), heute mitgezaehlt`);
  await g.klick("#zaehler button", "Neu laden");
  pruefe(await g.bis(`document.querySelectorAll("#zaehler svg.waerme").length === ${LEVEL_LISTE.length} && !!document.querySelector("#zaehler-stand")`
    + ` && document.querySelector("#zaehler button[aria-pressed=true]")?.textContent === "7 Tage"`), `${name}: „Neu laden“ liest neu, der Zeitraum bleibt`);
  await g.ansehen("statistik");
  await g.klick("#zaehler button", "Zu zweit");
  pruefe(await g.bis(`document.querySelectorAll("#zaehler svg.waerme").length === ${KOOP_LEVEL.length}`
    + ` && [...document.querySelectorAll("#zaehler .waerme-zeile")].filter((z) => !z.textContent.includes("unter 5 Meldungen")).length === 1`),
    `${name}: zu zweit - die Koop-Level, eines mit Meldungen, Saison-Level ohne Meldungen zu zweit nicht`);
  await g.klick("#zaehler button", "30 Tage");
  pruefe(await g.bis(`document.querySelector("#zaehler button[aria-pressed=true]")?.textContent === "30 Tage"`), `${name}: Zeitraum 30 Tage`);
  await g.klick("#zaehler button", "Allein");
  await g.klick("#zaehler button", "2 Jahre");
  pruefe(await g.bis(`document.querySelector("#zaehler button[aria-pressed=true]")?.textContent === "2 Jahre"`
    + ` && !!document.querySelector("#zaehler svg[aria-label='Anläufe und im Ziel je Woche']")`), `${name}: Zeitraum 2 Jahre`);
  pruefe(await g.werten(`(() => { const v = document.querySelector("#zaehler svg[aria-label='Anläufe und im Ziel je Woche']");
      const titel = [...v.querySelectorAll("title")].map((t) => t.textContent);
      return titel.some((t) => /^KW \\d+\\/\\d{4} \\(ab [0-9.]+\\): \\d+ Meldungen, \\d+ Anläufe, \\d+ im Ziel$/.test(t))
        && titel.some((t) => t.endsWith(": unter 5 Meldungen")) && v.querySelectorAll("rect[fill='#8a909955']").length > 0
        && titel.some((t) => t.endsWith(": keine Meldungen")) === false; })()`),
    `${name}: 2 Jahre - Verlauf je Woche mit Anläufen und im Ziel, Wochen unter 5 grau ohne Zahl`);
  pruefe(await g.werten(`(() => { const z = document.querySelector("#zaehler"), t = z.textContent;
      return t.includes("Verlauf je Woche") && t.includes("Treff: Räume je Woche") && /Seit KW \\d+\\/\\d{4}/.test(t) && !t.includes("null") && !t.includes("undefined")
        && z.querySelectorAll("svg.waerme").length === ${LEVEL_LISTE.length} && t.includes("0.8.0-9a8b7c6d5e4f")
        && [...z.querySelectorAll("svg[aria-label='Räume im Treff je Woche'] title")].some((x) => /^KW \\d+\\/\\d{4}: unter 5 geöffnet/.test(x.textContent)); })()`),
    `${name}: 2 Jahre - Treff je Woche (unter 5 ohne Zahl), Wärmekarte und Versionen über die zwei Jahre`);
  await g.ansehen("statistik-2-jahre");

  await g.werten(`location.hash = "#/profile"`);
  pruefe(await g.ansicht("Profile"), `${name}: Profile`);
  await g.fuellen("#suche-name", "wolf");
  await g.klick("button[type=submit]");
  pruefe(await g.bis(`document.querySelectorAll("button.zeile").length === 4`), `${name}: Suche "wolf" findet vier Profile`);
  await g.ansehen("profile-suche");
  await g.fuellen("#suche-rueckfrage", rueckfrageText(RUECKFRAGE.nummer));
  await g.klick("button[type=submit]", "Nummer suchen");
  pruefe(await g.bis(`[...document.querySelectorAll("button.zeile")].some((b) => b.textContent.includes(${jsWert(`${NAMEN[1]} 8`)}))`),
    `${name}: die Rueckfragenummer findet das Profil`);
  await g.ansehen("rueckfrage-suche");
  await g.klick("button.zeile", "Flinker Wolf");
  pruefe(await g.ansicht("Flinker Wolf 3"), `${name}: Profil Flinker Wolf 3`);
  pruefe(await g.werten(`!location.hash.includes("seite")`), `${name}: die Profil-ID steht nicht in der Adresse`);
  await g.ansehen("profil");

  // Stufe 2: Eingriffe am Profil.
  const offen = `!!document.querySelector("dialog[open]")`;
  const absenden = async (grund) => {
    await g.fuellen("#eingriff-grund", grund);
    pruefe(await g.werten(`!document.querySelector("dialog[open] button[type=submit]").disabled`), `${name}: mit Grund laesst sich absenden`);
  };
  const kontostand = () => g.werten(`[...document.querySelectorAll("#inhalt tr")].find((t) => t.textContent.includes("Kontostand"))?.textContent.replace(/[^0-9]/g, "")`);
  const vorher = Number(await kontostand());
  await g.klick("button", "Punkte ändern");
  pruefe(await g.bis(offen), `${name}: Dialog "Punkte ändern"`);
  await g.fuellen("#punkte-wert", "50");
  pruefe(await g.werten(`document.querySelector("dialog[open] button[type=submit]").disabled`), `${name}: ohne Grund laesst sich nicht absenden`);
  await absenden("Gutschrift nach Rückmeldung der Eltern");
  const danach = Number(await g.werten(`[...document.querySelectorAll("dialog[open] .vorschau tr")].find((t) => t.textContent.includes("Kontostand")).lastElementChild.textContent.replace(/[^0-9]/g, "")`));
  await g.ansehen("punkte-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && !!document.getElementById("hinweis-leiste") && document.querySelector("#inhalt").textContent.includes("Vom Betreiber")`),
    `${name}: Gutschrift gespeichert, Leiste mit "Rückgängig"`);
  const nachher = Number(await kontostand());
  pruefe(nachher === danach && nachher > vorher && await g.werten(`document.querySelector("#inhalt").textContent.includes("noch nicht auf dem Gerät")`),
    `${name}: Kontostand ${vorher} -> ${nachher}, wie die Vorschau sagte; "noch nicht auf dem Gerät"`);
  await g.ansehen("profil-gutschrift");

  const titel = name === "handy" ? "Sturmwolf" : "Nebelwolf";
  await g.klick("button", "Umbenennen");
  pruefe(await g.bis(offen) && await g.werten(`document.querySelector("dialog[open]").textContent.includes("Keine echten Vor- oder Nachnamen")`), `${name}: Umbenennen mit Hinweis auf Klarnamen`);
  await g.fuellen("#name-neu", "Mia Muster<");
  await g.fuellen("#eingriff-grund", "Wunsch der Eltern");
  pruefe(await g.werten(`document.querySelector("dialog[open] button[type=submit]").disabled`), `${name}: ein Name mit "<" laesst sich nicht absenden`);
  await g.fuellen("#name-neu", titel);
  await absenden("Wunsch der Eltern");
  await g.ansehen("name-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.ansicht(titel), `${name}: umbenannt in ${titel}`);
  await g.klick("#hinweis-leiste button");
  pruefe(await g.bis(offen) && await g.werten(`document.querySelector("dialog[open] h2").textContent === "Zurücknehmen"`), `${name}: "Rückgängig" fragt nach einem Grund`);
  await absenden("Versehen");
  await g.ansehen("zuruecknehmen-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.ansicht("Flinker Wolf 3"), `${name}: zurueckgenommen, der gewuerfelte Name gilt wieder`);

  await g.klick("#inhalt td button.verweis");
  pruefe(await g.bis(offen), `${name}: Dialog fuer ein Level`);
  await g.fuellen("#level-rang", "platin");
  await g.fuellen("#level-baelle", "7");
  await g.fuellen("#level-zeit", "48.5");
  await absenden("Fortschritt vom alten Tablet");
  await g.ansehen("level-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && [...document.querySelectorAll("#inhalt .marke-klein")].some((m) => m.textContent === "gesetzt")`), `${name}: Level gesetzt, als "gesetzt" markiert`);
  await g.ansehen("profil-level");
  await g.werten(`(() => { const li = [...document.querySelectorAll("#inhalt ul.liste li")].find((x) => x.textContent.includes("Platin")); li.querySelector("button").click(); return true; })()`);
  pruefe(await g.bis(offen), `${name}: "Rückgängig" in der Liste der Eingriffe`);
  await absenden("doch nicht");
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ![...document.querySelectorAll("#inhalt .marke-klein")].some((m) => m.textContent === "gesetzt")`), `${name}: Level wieder wie gespielt`);

  await g.werten(`location.hash = "#/bestenliste"`);
  pruefe(await g.bis(`document.querySelectorAll("#inhalt ol.liste > li").length === 6`), `${name}: Bestenliste mit allen sechs Laeufen`);
  await g.ansehen("bestenliste");
  await g.klick("#inhalt ol.liste button", "Werte ändern");
  pruefe(await g.bis(offen), `${name}: Dialog "Werte ändern"`);
  await g.fuellen("#lauf-baelle", "1");
  await absenden("Lauf mit Fehler im Level, nachgemessen");
  await g.ansehen("lauf-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && [...document.querySelectorAll("#inhalt .marke-klein")].some((m) => m.textContent === "korrigiert") && document.querySelector("#inhalt").textContent.includes("Korrektur: Lauf mit Fehler")`),
    `${name}: Lauf korrigiert, mit Grund`);
  await g.ansehen("bestenliste-korrigiert");
  await g.klick("#inhalt ol.liste button", "Korrektur zurücknehmen");
  pruefe(await g.bis(offen), `${name}: Korrektur zuruecknehmen`);
  await absenden("Originalwert war richtig");
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ![...document.querySelectorAll("#inhalt .marke-klein")].some((m) => m.textContent === "korrigiert")`), `${name}: Originalwert wieder da`);

  // Markt-Moderation (ADR 0101).
  const M = MARKT[name], text = (t) => `document.querySelector("#inhalt").textContent.includes(${jsWert(t)})`;
  await g.werten(`location.hash = "#/start"`);
  pruefe(await g.ansicht("Übersicht") && await g.bis(text("Erbauer gesperrt")), `${name}: Übersicht mit der Karte „Markt“`);
  await g.klick("button", "Gemeldete ansehen");
  pruefe(await g.ansicht("Markt") && await g.bis(`document.querySelectorAll("#inhalt button.zeile").length >= 2 && ${text(M.gemeldet)}`),
    `${name}: Liste der gemeldeten Level, meiste Meldungen zuerst`);
  pruefe(await g.werten(`document.querySelector("#inhalt button.zeile").textContent.includes("3 Meldungen offen")`), `${name}: oben das Level mit drei Meldungen`);
  await g.ansehen("markt-liste");
  await g.klick("#inhalt button.zeile", M.gemeldet);
  pruefe(await g.ansicht(M.gemeldet), `${name}: Level „${M.gemeldet}“`);
  pruefe(await g.werten(`document.querySelectorAll("svg.skizze-bild rect").length > 5 && document.querySelectorAll("svg.skizze-bild circle").length >= 10`),
    `${name}: Skizze als SVG (Flaechen, Baelle, Gegner)`);
  pruefe(await g.werten(`${text("Gemein gebaut")} && ${text(M.erbauer)} && !${text(ids[8])}`), `${name}: Gruende der Meldungen und der Erbauer, aber nicht, wer gemeldet hat`);
  await g.ansehen("markt-level");
  await g.klick("#inhalt button", "Zurückholen");
  pruefe(await g.bis(offen) && await g.werten(`document.querySelector("dialog[open]").textContent.includes("drei neuen Meldungen")`), `${name}: Dialog „Zurückholen“ mit Hinweis`);
  await absenden("Level geprüft, ist in Ordnung");
  await g.ansehen("markt-zurueckholen-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && !!document.getElementById("hinweis-leiste") && ${text("im Markt zu sehen")} && !${text("nicht im Markt zu sehen")}`),
    `${name}: zurückgeholt, wieder im Markt, Leiste mit „Rückgängig“`);
  await g.klick("#hinweis-leiste button");
  pruefe(await g.bis(offen), `${name}: „Rückgängig“ fragt nach einem Grund`);
  await absenden("doch noch einmal ansehen");
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ${text("nicht im Markt zu sehen")} && ${text("ausgeblendet")}`), `${name}: zurückgenommen, wieder ausgeblendet`);
  await g.klick("#inhalt button", "Erbauer sperren");
  pruefe(await g.bis(offen) && await g.werten(`document.querySelector("dialog[open]").textContent.includes("Gerade kannst du keine Level")`),
    `${name}: Dialog „Erbauer sperren“ nennt den Satz, den das Kind sieht`);
  await absenden("wiederholt unpassende Bilder");
  await g.ansehen("markt-sperren-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ${text("Erbauer entsperren")} && ${text("gesperrt seit")}`), `${name}: Erbauer gesperrt`);
  await g.ansehen("markt-erbauer-gesperrt");
  await g.klick("#inhalt button", "Profil öffnen");
  pruefe(await g.ansicht(M.erbauer) && await g.bis(`${text("Für den Markt sperren") } || ${text("Erbauer entsperren")}`), `${name}: das Profil zeigt die Sperre im Markt`);
  await g.klick("#inhalt button", "Erbauer entsperren");
  pruefe(await g.bis(offen), `${name}: entsperren vom Profil aus`);
  await absenden("Rücksprache mit den Eltern");
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ${text("Für den Markt sperren")} && ${text("nicht gesperrt")}`), `${name}: entsperrt`);
  await g.klick("#leiste button", "Markt");
  pruefe(await g.ansicht("Markt") && await g.bis(text(M.weg)), `${name}: über die Leiste zurück zur Liste (auch wenn der Anker schon dort steht)`);
  await g.klick("#inhalt button.zeile", M.weg);
  pruefe(await g.ansicht(M.weg), `${name}: Level „${M.weg}“`);
  await g.klick("#inhalt button", "Endgültig löschen");
  pruefe(await g.bis(offen), `${name}: Dialog „Endgültig löschen“`);
  await g.fuellen("#loeschen-name", "falscher Name");
  await g.fuellen("#eingriff-grund", "Level mit beleidigendem Namen");
  pruefe(await g.werten(`document.querySelector("dialog[open] button[type=submit]").disabled`), `${name}: mit falschem Namen laesst sich nicht loeschen`);
  await g.fuellen("#loeschen-name", M.weg.toLowerCase());
  await absenden("Level mit beleidigendem Namen");
  await g.ansehen("markt-loeschen-dialog", { ganz: false });
  await g.klick("dialog[open] button[type=submit]");
  pruefe(await g.bis(`!${offen} && ${text("ist gelöscht")} && !document.querySelector("#inhalt button.zeile")?.textContent.includes(${jsWert(M.weg)})`),
    `${name}: geloescht, zurück in der Liste`);
  await g.ansehen("markt-nach-loeschen");
  // Zu zweit gebaut: beide Erbauer, den zweiten sperrt ein eigener Knopf.
  await g.klick("#leiste button", "Markt");
  await g.bis(`!!document.getElementById("markt-auswahl")`);
  await g.werten(`(() => { const w = document.getElementById("markt-auswahl"); w.value = "alle"; w.dispatchEvent(new Event("change")); })()`);
  pruefe(await g.bis(`[...document.querySelectorAll("#inhalt button.zeile")].some((z) => z.textContent.includes(${jsWert(ZU_ZWEIT.titel)}) && z.textContent.includes(" und "))`),
    `${name}: in der Liste ein zu zweit gebautes Level mit beiden Erbauern`);
  await g.klick("#inhalt button.zeile", ZU_ZWEIT.titel);
  pruefe(await g.ansicht(ZU_ZWEIT.titel) && await g.bis(`${text("zu zweit gebaut")} && ${text("Zweiter Erbauer: " + ZU_ZWEIT.zweiter)} && ${text("Zweiten Erbauer sperren")}`),
    `${name}: das Level zeigt beide Erbauer, mit eigenem Knopf für den zweiten`);
  await g.ansehen("markt-zu-zweit");

  await g.werten(`location.hash = "#/mehr"`);
  pruefe(await g.ansicht("Mehr"), `${name}: Mehr`);
  await g.ansehen("mehr");
  await g.klick("button.zeile", "Fehlerberichte");
  pruefe(await g.bis(`document.querySelectorAll("button.zeile").length === 3`), `${name}: drei Fehlerberichte`);
  await g.ansehen("fehler");
  await g.klick("button.zeile", "TypeError");
  pruefe(await g.ansicht("Fehlerbericht"), `${name}: ein Fehlerbericht`);
  await g.ansehen("fehlerbericht");
  await g.werten(`location.hash = "#/protokoll"`);
  pruefe(await g.bis(`document.querySelector("#inhalt").textContent.includes("Profil angesehen")`), `${name}: Protokoll zeigt "Profil angesehen"`);
  pruefe(await g.werten(`document.querySelector("#inhalt").textContent.includes("Gutschrift nach Rückmeldung der Eltern")`), `${name}: Protokoll zeigt den Grund des Eingriffs`);
  await g.ansehen("protokoll");
  await g.werten(`location.hash = "#/passkeys"`);
  pruefe(await g.ansicht("Passkeys"), `${name}: Passkeys`);
  await g.ansehen("passkeys");

  await g.werten(`location.hash = "#/mehr"`);
  await g.ansicht("Mehr");
  await g.klick("button", "Abmelden");
  pruefe(await g.ansicht("Anmelden") && await g.werten(`document.body.textContent.includes("Abgemeldet")`), `${name}: abgemeldet`);
  if (!erster) await g.ansehen("anmelden");
  await g.klick("button", "Mit Passkey anmelden");
  pruefe(await g.ansicht("Übersicht|Mehr|Statistik"), `${name}: mit dem Passkey wieder angemeldet (ohne Benutzernamen)`);
  await g.zu();
}

try {
  await durchgang("handy", { breite: 390, hoehe: 844, mobil: true }, { erster: true });
  await durchgang("desktop", { breite: 1280, hoehe: 800, mobil: false, hell: true }, { erster: false });
  const p = (await db.abfrage("SELECT aktion, count(*)::int AS n FROM leitstand.protokoll GROUP BY aktion")).rows;
  const n = Object.fromEntries(p.map((z) => [z.aktion, z.n]));
  pruefe(n["passkey-angelegt"] === 2 && n.anmeldung >= 4 && n["profil-angesehen"] >= 2 && n.abmeldung === 2 && n["eingriff-punkte"] === 2 && n["eingriff-name"] === 2
    && n["eingriff-level"] === 2 && n["bestenliste-geaendert"] === 2 && n["markt-zurueckholen"] === 2 && n["erbauer-sperren"] === 2
    && n["erbauer-entsperren"] === 2 && n["markt-loeschen"] === 2 && n.zurueckgenommen === 8, `Protokoll danach: ${JSON.stringify(n)}`);
  const m = (await db.abfrage("SELECT count(*)::int AS level, (SELECT count(*)::int FROM markt_sperre) AS sperren, count(*) FILTER (WHERE status = 'ausgeblendet')::int AS aus FROM markt_level")).rows[0];
  pruefe(m.level === 3 && m.sperren === 0 && m.aus === 2, `Markt danach: zwei Level geloescht, keine Sperre, die gemeldeten wieder ausgeblendet (${JSON.stringify(m)})`);
  const k = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE korrigiert OR baelle = 1")).rows[0].n;
  pruefe(k === 0, "die korrigierten Laeufe haben nach dem Zuruecknehmen wieder ihre Originalwerte");
} catch (f) {
  pruefe(false, `Abbruch: ${f.message}`);
}
console.log(`\nleitstand-seite-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
await ende(rot ? 1 : 0);
