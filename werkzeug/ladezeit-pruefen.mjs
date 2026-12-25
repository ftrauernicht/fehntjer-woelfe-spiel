#!/usr/bin/env node
/**
 * WIE SCHNELL IST DAS SPIEL DA? - gemessen in einem frischen, kopflosen Chrome
 * mit gedrosseltem Netz (ADR 0056).
 *
 *   node werkzeug/ladezeit-pruefen.mjs                         ausgabe/spiel, beide Netze
 *   node werkzeug/ladezeit-pruefen.mjs --wurzel <ordner>       ein anderer Bau (z. B. der alte)
 *   node werkzeug/ladezeit-pruefen.mjs --url https://games.fehntjer-woelfe.de/   die echte Seite
 *   node werkzeug/ladezeit-pruefen.mjs --netz slow4g --laeufe 3 --port 9881 --json ergebnis.json
 *
 * Ein Bau wird von einem kleinen Server hier ausgeliefert, der sich verhaelt
 * wie deploy/Caddyfile: gzip fuer Text, ETag und 304, `immutable` unter
 * assets/, sonst `no-cache`. Gegen die echte Seite nur wenige Laeufe - sie ist
 * kein Lastziel.
 *
 * Gemessen wird ab dem Absenden der Seitenanfrage:
 *   anzeige   das erste Bild, auf dem etwas zu sehen ist (nicht nur Flaeche)
 *   menue     das Hauptmenue steht und nimmt Tasten an
 *   level     Level 1 laeuft: einmal ueber das Menue (Enter auf "Los!", sofort
 *             als das Menue stand), einmal direkt mit ?level=probe
 *   bytes     uebertragen (mit Kopfzeilen, nach Kompression) bis dahin
 *   wieder    zweiter Besuch im selben Browser: was noch einmal ueber die
 *             Leitung geht, und wann das Menue steht
 *
 * WOHER DAS SPIEL ES SAGT: Es setzt `data-spiel` an <html> (laedt, menue,
 * auswahl, level, fanshop). Ein Bau ohne diese Marke (der Stand vor ADR 0056)
 * wird an den Bildern erkannt: Chrome schickt jedes neue Bild (Screencast), und
 * das erste mit mehr als einer Handvoll Farben ist "anzeige" - vorher gab es
 * nichts als Himmelblau, also ist es dort zugleich das Menue bzw. das Level.
 *
 * Die Netze wie in den Chrome-Werkzeugen, Durchsatz und Laufzeit je Richtung:
 *   slow4g  1,6 Mbit/s runter, 0,75 Mbit/s hoch, 150 ms
 *   fast4g  9 Mbit/s runter, 1,5 Mbit/s hoch, 60 ms
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { jsWert } from "./mess-chrome.mjs";
import { anlegen, leer, INDEX_SCHLUESSEL } from "../src/logik/profile.ts";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const arg = (name, vor) => { const i = process.argv.indexOf(name); return i >= 0 ? process.argv[i + 1] : vor; };
const URL_FREMD = arg("--url", null);
const BAU = resolve(arg("--wurzel", join(WURZEL, "ausgabe", "spiel")));
const CDP_PORT = Number(arg("--port", 9880));
const LAEUFE = Number(arg("--laeufe", 1));
const NETZE = {
  slow4g: { latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8 },
  fast4g: { latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 },
};
const netzWahl = arg("--netz", "alle");
const NETZ_LISTE = netzWahl === "alle" ? Object.keys(NETZE) : netzWahl.split(",");
const CHROME = process.env.CHROME_PFAD ?? (process.platform === "win32"
  ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "google-chrome");
const FRIST = 120_000;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------------------------------------- der Server */

const TEXT = new Set([".html", ".js", ".json", ".css", ".webmanifest", ".svg", ".txt"]);
const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json",
  ".css": "text/css", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".ico": "image/x-icon" };

/** Wie deploy/Caddyfile: Kompression fuer Text, ETag, assets/ ein Jahr, sonst nachfragen. */
function serverStarten(ordner) {
  const vorrat = new Map();
  const s = createServer((req, res) => {
    const pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let datei = normalize(join(ordner, pfad.endsWith("/") ? pfad + "index.html" : pfad));
    if (!datei.startsWith(ordner)) { res.writeHead(403).end(); return; }
    let eintrag = vorrat.get(datei);
    if (!eintrag) {
      let roh;
      // Direkt lesen statt vorher nachsehen: Fehlt sie oder ist es ein Ordner, gibt es 404.
      try { roh = readFileSync(datei); } catch { res.writeHead(404).end(); return; }
      const etag = `"${createHash("sha1").update(roh).digest("hex").slice(0, 16)}"`;
      eintrag = { roh, etag, gz: TEXT.has(extname(datei)) && roh.length > 512 ? gzipSync(roh, { level: 6 }) : null };
      vorrat.set(datei, eintrag);
    }
    const kopf = {
      "Content-Type": ART[extname(datei)] ?? "application/octet-stream",
      "Cache-Control": pfad.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      ETag: eintrag.etag, Vary: "Accept-Encoding",
    };
    if (req.headers["if-none-match"] === eintrag.etag) { res.writeHead(304, kopf).end(); return; }
    const gz = eintrag.gz && /\bgzip\b/.test(req.headers["accept-encoding"] ?? "");
    const koerper = gz ? eintrag.gz : eintrag.roh;
    res.writeHead(200, { ...kopf, ...(gz ? { "Content-Encoding": "gzip" } : {}), "Content-Length": koerper.length });
    res.end(req.method === "HEAD" ? undefined : koerper);
  });
  return new Promise((r) => s.listen(0, "127.0.0.1", () => r({ url: `http://127.0.0.1:${s.address().port}/`, zu: () => s.close() })));
}

/* ---------------------------------------------------------- der Browser */

async function chromeStarten(port) {
  // Der Browser des vorigen Laufs braucht nach taskkill einen Moment, bis der Port frei ist.
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${port}/json/version`, { signal: AbortSignal.timeout(500) }); await schlaf(300); } catch { break; }
  }
  const profil = mkdtempSync(join(tmpdir(), `wolf-ladezeit-${port}-`));
  const kind = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profil}`,
    "--no-first-run", "--no-default-browser-check", "--window-size=1280,720",
    "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank"], { stdio: "ignore" });
  const zu = () => {
    try { kind.kill(); } catch { /* egal */ }
    if (process.platform === "win32") spawn("taskkill", ["/PID", String(kind.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
    setTimeout(() => { try { rmSync(profil, { recursive: true, force: true }); } catch { /* egal */ } }, 600);
  };
  process.on("exit", zu);
  let ziel = null;
  for (let i = 0; i < 80 && !ziel; i++) {
    await schlaf(200);
    try { ziel = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* noch nicht */ }
  }
  if (!ziel) { zu(); throw new Error(`Chrome auf ${port} kam nicht hoch`); }
  const ws = new WebSocket(ziel.webSocketDebuggerUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0; const offen = new Map(); const hoerer = [];
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } else if (n.method) for (const h of hoerer) h(n);
  };
  const cdp = (method, params = {}) => new Promise((r, f) => {
    const i = ++nr; offen.set(i, (x) => (x.error ? f(new Error(`${method}: ${x.error.message}`)) : r(x.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  return { cdp, auf: (h) => hoerer.push(h), zu: () => { ws.close(); zu(); } };
}

/* ---------------------------------------------------------- ein Lauf */

/**
 * Wie unruhig ein Bild ist: Streuung der Helligkeit in 160 x 90. Eine leere
 * Flaeche (about:blank, der himmelblaue Canvas vor dem Menue) liegt bei 0-2,
 * die Ladeanzeige mit Schrift bei ~20, das Menue darueber.
 */
async function farben(jpegBase64) {
  const { data, info } = await sharp(Buffer.from(jpegBase64, "base64")).resize(160, 90, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const h = [];
  for (let i = 0; i < data.length; i += info.channels) h.push(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  const m = h.reduce((a, b) => a + b, 0) / h.length;
  return Math.round(Math.sqrt(h.reduce((a, b) => a + (b - m) ** 2, 0) / h.length));
}

const LEER = 4;
/**
 * Das erste Bild mit Inhalt. Beim zweiten Besuch erst NACH einer leeren
 * Flaeche - davor steht noch die alte Seite; der erste kommt von about:blank.
 */
const erstesMitInhalt = (bilder, frisch) => {
  const leer = frisch ? 0 : bilder.findIndex((x) => x.farben <= LEER);
  return leer < 0 ? undefined : bilder.slice(leer).find((x) => x.farben > LEER);
};

/**
 * Ein Besuch. `ablauf`: "menue" (Seite ohne Angabe, dann Enter auf "Los!"),
 * "level" (?level=probe). `zweiter`: im selben Browser noch einmal laden.
 */
async function lauf(basis, netz, ablauf) {
  const b = await chromeStarten(CDP_PORT);
  try {
    const { cdp } = b;
    const anfragen = new Map(); const bilder = []; let start = null; let marken = [];
    b.auf((n) => {
      const p = n.params;
      if (n.method === "Network.requestWillBeSent") {
        if (start === null && p.type === "Document") start = p.wallTime * 1000;
        anfragen.set(p.requestId, { url: p.request.url, ab: p.timestamp });
      } else if (n.method === "Network.responseReceived") {
        const a = anfragen.get(p.requestId); if (a) { a.status = p.response.status; a.zwischenspeicher = p.response.fromDiskCache || p.response.fromMemoryCache; }
      } else if (n.method === "Network.loadingFinished") {
        const a = anfragen.get(p.requestId); if (a) { a.bytes = p.encodedDataLength; a.fertig = p.timestamp; }
      } else if (n.method === "Page.screencastFrame") {
        bilder.push({ t: p.metadata.timestamp * 1000, daten: p.data });
        cdp("Page.screencastFrameAck", { sessionId: p.sessionId }).catch(() => {});
      }
    });
    await cdp("Network.enable");
    await cdp("Page.enable");
    await cdp("Network.emulateNetworkConditions", { offline: false, ...NETZE[netz] });
    // Ein Profil und Abgleich aus: So zeigt "Los!" gleich das Level statt der Namenswahl,
    // und das Spiel fragt kein Netz ausser seinen eigenen Dateien.
    const profile = anlegen(leer(), { id: "ladezeit01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `
      try { if (!localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) {
        localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(profile))});
        localStorage.setItem("fehntjer-woelfe:einstellungen", ${jsWert(JSON.stringify({ version: 1, landschaft: true, touch: "auto", abgleich: false }))});
      } } catch {}
      // Abgefragt statt beobachtet: Beim Einspielen dieses Skripts gibt es <html> noch nicht.
      window.__marken = []; let __zuletzt;
      setInterval(() => { const z = document.documentElement?.dataset.spiel;
        if (z && z !== __zuletzt) { __zuletzt = z; window.__marken.push([z, Date.now()]); } }, 15);` });
    await cdp("Page.startScreencast", { format: "jpeg", quality: 40, maxWidth: 640, maxHeight: 360, everyNthFrame: 1 });

    const besuch = async (url, mitEnter, frisch) => {
      anfragen.clear(); bilder.length = 0; start = null;
      const t0 = Date.now();
      await cdp("Page.navigate", { url });
      const werte = async (ausdruck) => (await cdp("Runtime.evaluate", { expression: ausdruck, returnByValue: true })).result?.value;
      const markeBei = async (name) => { marken = (await werte("window.__marken").catch(() => [])) ?? []; return marken.find((m) => m[0] === name)?.[1] ?? null; };
      const ziel = mitEnter === null ? "level" : "menue";
      let ende = null;
      while (Date.now() - t0 < FRIST) {
        await schlaf(100);
        ende = await markeBei(ziel);
        if (ende) break;
        // Ohne Marke (alter Bau): das erste Bild mit Inhalt, plus einen Moment fuer Tasten.
        if (bilder.length && !(await werte("document.documentElement.dataset.spiel"))) {
          for (const bild of bilder) if (bild.farben === undefined) bild.farben = await farben(bild.daten);
          const erstes = erstesMitInhalt(bilder, frisch);
          if (erstes) { ende = erstes.t; break; }
        }
      }
      let levelZeit = null;
      if (mitEnter && ende) {
        await schlaf(200);
        for (const typ of ["keyDown", "keyUp"])
          await cdp("Input.dispatchKeyEvent", { type: typ, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
        const ab = Date.now();
        while (Date.now() - ab < FRIST) { await schlaf(100); levelZeit = await markeBei("level"); if (levelZeit) break; }
      }
      await schlaf(300);
      for (const bild of bilder) if (bild.farben === undefined) bild.farben = await farben(bild.daten);
      const erstesBild = erstesMitInhalt(bilder, frisch)?.t ?? null;
      const laedtMarke = marken.find((m) => m[0] === "laedt")?.[1] ?? null;
      const s = start ?? t0;
      // Die Netzzeiten sind Monotonzeit; ueber die erste Anfrage auf Wanduhr gebracht.
      const liste = [...anfragen.values()];
      const mono0 = Math.min(...liste.map((a) => a.ab));
      const bytesBis = (t) => liste.filter((a) => a.fertig !== undefined && s + (a.fertig - mono0) * 1000 <= t + 50).reduce((n, a) => n + (a.bytes ?? 0), 0);
      const fcp = await werte(`performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null`);
      if (process.env.LADEZEIT_BILDER) {
        mkdirSync(process.env.LADEZEIT_BILDER, { recursive: true });
        for (const x of bilder.slice(0, 40)) writeFileSync(join(process.env.LADEZEIT_BILDER, `${ziel}-${String(Math.round(x.t - s)).padStart(5, "0")}-${x.farben}.jpg`), Buffer.from(x.daten, "base64"));
      }
      // Was zuerst zu sehen ist: das erste Bild mit Inhalt (Ladeanzeige oder Menue).
      // Nicht FCP: Das kopflose Chrome meldet es fuer die Ladeanzeige erst nach ~1 s,
      // obwohl sie im Bildstrom schon nach 0,2 s steht (nachgesehen, ADR 0056).
      const anzeige = Math.min(...[erstesBild === null ? null : erstesBild - s, ende === null ? null : ende - s].filter((x) => x !== null));
      return {
        fcp: fcp === null ? null : Math.round(fcp),
        anzeige: Math.round(anzeige),
        anzeigeArt: laedtMarke !== null && (ende === null || anzeige < ende - s - 50) ? "Ladeanzeige" : "erstes Bild mit Inhalt",
        [ziel]: ende === null ? null : Math.round(ende - s),
        ...(ziel === "menue" ? { menueBytes: ende === null ? null : bytesBis(ende) } : { levelBytes: ende === null ? null : bytesBis(ende) }),
        ...(levelZeit ? { levelUeberMenue: Math.round(levelZeit - s), levelUeberMenueBytes: bytesBis(levelZeit) } : {}),
        markenDa: marken.length > 0,
        anfragen: liste.length,
        bytesGesamt: liste.reduce((n, a) => n + (a.bytes ?? 0), 0),
        groesste: liste.filter((a) => a.bytes).sort((x, y) => y.bytes - x.bytes).slice(0, 4)
          .map((a) => `${new URL(a.url).pathname.split("/").pop()} ${(a.bytes / 1024).toFixed(0)} KB`),
      };
    };

    if (ablauf === "level") return { erster: await besuch(new URL("?level=probe", basis).href, null, true) };
    const erster = await besuch(basis, true, true);
    const zweiter = await besuch(basis, false, false);
    return { erster, zweiter };
  } finally { b.zu(); await schlaf(800); }
}

/* ---------------------------------------------------------- Ablauf */

const server = URL_FREMD ? null : await serverStarten(BAU);
const basis = URL_FREMD ?? server.url;
console.log(`Ladezeit: ${URL_FREMD ?? BAU}  (${LAEUFE} Lauf/Laeufe je Netz)\n`);
const ergebnis = {};
const median = (xs) => { const v = xs.filter((x) => typeof x === "number").sort((a, b) => a - b); return v.length ? v[Math.floor((v.length - 1) / 2)] : null; };
const sek = (ms) => (ms === null || ms === undefined ? "  -  " : `${(ms / 1000).toFixed(2)} s`);
const mb = (b) => (b === null || b === undefined ? "  -  " : `${(b / 1024 / 1024).toFixed(2)} MB`);
for (const netz of NETZ_LISTE) {
  const menue = [], level = [];
  for (let i = 0; i < LAEUFE; i++) { menue.push(await lauf(basis, netz, "menue")); level.push(await lauf(basis, netz, "level")); }
  const m = (f, wo = menue, w = "erster") => median(wo.map((x) => x[w]?.[f]));
  const r = {
    anzeige: m("anzeige"), anzeigeArt: menue[0].erster.anzeigeArt, fcp: m("fcp"),
    menue: m("menue"), menueBytes: m("menueBytes"),
    levelUeberMenue: m("levelUeberMenue"), levelUeberMenueBytes: m("levelUeberMenueBytes"),
    levelDirekt: m("level", level), levelDirektBytes: m("levelBytes", level),
    wiederMenue: m("menue", menue, "zweiter"), wiederBytes: m("menueBytes", menue, "zweiter"),
    markenDa: menue[0].erster.markenDa, groesste: menue[0].erster.groesste, anfragen: menue[0].erster.anfragen,
  };
  ergebnis[netz] = r;
  console.log(`  ${netz}`);
  console.log(`    erste Anzeige        ${sek(r.anzeige)}   (${r.anzeigeArt}; FCP ${sek(r.fcp)})`);
  console.log(`    Menue bedienbar      ${sek(r.menue)}   ${mb(r.menueBytes)}${r.markenDa ? "" : "   (am Bild erkannt)"}`);
  console.log(`    Level 1 ueber Menue  ${sek(r.levelUeberMenue)}   ${mb(r.levelUeberMenueBytes)}`);
  console.log(`    Level 1 direkt       ${sek(r.levelDirekt)}   ${mb(r.levelDirektBytes)}`);
  console.log(`    zweiter Besuch       ${sek(r.wiederMenue)}   ${mb(r.wiederBytes)} ueber die Leitung`);
  console.log(`    groesste Dateien     ${r.groesste.join(", ")}  (${r.anfragen} Anfragen)\n`);
}
const json = arg("--json", null);
if (json) writeFileSync(json, JSON.stringify({ quelle: URL_FREMD ?? BAU, zeit: new Date().toISOString(), ergebnis }, null, 1) + "\n");
server?.zu();
process.exit(0);
