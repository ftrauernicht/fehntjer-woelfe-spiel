#!/usr/bin/env node
/**
 * WIE FLUESSIG LAEUFT ONLINE ZU ZWEIT? - Messung Bild fuer Bild (ADR 0077).
 *
 *   cd treff && npm ci && cd ..
 *   VITE_TREFF_DIENST=ws://127.0.0.1:8815 npx vite --port 5315 --strictPort
 *   SPIEL_URL=http://localhost:5315/ node werkzeug/fern-fluessig-messen.mjs [--nur ideal,mobil,allein]
 *       [--port 9381] [--sekunden 20] [--drossel 4] [--geraet handy|tablet] [--ohne-gpu] [--ohne-webgl]
 *       [--zeichnen 1] [--bilder <ordner>] [--json <datei>]
 *
 * Wie werkzeug/fern-pruefen.mjs: ein Treff (TREFF_PORT, hier 8815), davor je Browser
 * ein Stoerer, der jedes Stueck um Laufzeit und Schwankung verzoegert und ab und zu
 * staut. Zwei kopflose Chrome spielen die feste Folge der Schleuse zu zweit
 * (probe/schleuse-zuzweit.json) im echten Tempo. Der Gast ist "das Handy": Chrome
 * rechnet dort mit `Emulation.setCPUThrottlingRate` um --drossel langsamer (Standard 4).
 *
 * In der Seite wird jedes GEZEICHNETE Bild mitgeschrieben: Zeit, wie viele
 * Rechenschritte seit dem letzten Bild liefen (0: Standbild, 2: Sprung), die
 * Bildmitte der Kamera und die Lage beider Woelfe, so wie sie gezeichnet wurden
 * (nach der Glaettung, vor dem Zuruecksetzen). Daraus:
 *
 *   Bilder/s, Bildzeit-Streuung   wie gleichmaessig der Browser zeichnet
 *   Standbilder                   Anteil Bilder ohne Rechenschritt, waehrend sich etwas bewegt
 *   Doppelschritte                Anteil Bilder mit zwei oder mehr Schritten
 *   Ruck (px)                     Abweichung jeder Bewegung von der gleichmaessigen, quadratisch gemittelt
 *   groesster Sprung (px)         die groesste Bewegung in einem Bild, auf dem Bildschirm
 *
 * Laeufe (alle, oder die mit --nur):
 *   ideal    ohne Verzoegerung, ohne Drossel
 *   handy    ohne Verzoegerung, das Handy gedrosselt
 *   wlan     beide 40 ms Laufzeit, 20 ms Schwankung; das Handy gedrosselt
 *   mobil    Handy 90 ms Laufzeit, 60 ms Schwankung, alle 4 s ein Stau von 250 ms;
 *            der andere 20/10 ms; das Handy gedrosselt
 *   allein   ein Browser, gedrosselt, Wieke allein, rechts laufen und springen (Phasers Schleife)
 *   lokal    ein Browser, gedrosselt, Schleuse zu zweit an einem Geraet (Koop-Kamera, Phasers
 *            Schleife); Spieler 1 laeuft und springt, Spieler 2 steht
 *
 * --geraet: wie das langsame Geraet aussieht.
 *   handy    844 x 390 CSS-Pixel, Dichte 3, Touch, Drossel 4 (ein Handy quer)
 *   tablet   1280 x 800 CSS-Pixel, Dichte 1,5, Touch, Drossel 6, navigator.deviceMemory 2
 *            (ein altes Android-Tablet, 8 x Cortex-A53, Mali-T830, 1920 x 1200 Bildpunkte, 2 GB)
 * --speicher <GB>: navigator.deviceMemory des langsamen Geraets (aufloesung.ts zeichnet bis 2 GB mit 1).
 * --ohne-gpu: dieser Browser zeichnet ohne Grafikkarte (--disable-gpu; WebGL dann in Software),
 *   wie eine schwache Grafik. --ohne-webgl: gar kein WebGL, Phaser nimmt dann Canvas.
 * --zeichnen <f>: haengt ?zeichnen=<f> an die Adresse (Zeichenfaktor fest, ADR 0063).
 * --bilder <ordner>: je Lauf 90 Bilder in Folge aus dem Handy (Screencast) als JPEG.
 * --json <datei>: alle Messreihen roh, fuer Grafiken.
 *
 * Kein Gruen oder Rot: Das ist eine Messung, keine Pruefung. Exit 0, ausser es geht etwas kaputt.
 */
import { createServer, connect } from "node:net";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { treffStarten } from "../treff/treff.mjs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9381));
const TREFF_PORT = Number(process.env.TREFF_PORT ?? 8815);
const NUR = arg("--nur", null)?.split(",") ?? null;
const SEKUNDEN = Number(arg("--sekunden", 20));
const GERAET = arg("--geraet", "handy");
const PROFILE = {
  handy: { width: 844, height: 390, deviceScaleFactor: 3, drossel: 4 },
  tablet: { width: 1280, height: 800, deviceScaleFactor: 1.5, drossel: 6, speicher: 2 },
};
const PROFIL = PROFILE[GERAET];
if (!PROFIL) throw new Error(`--geraet ${GERAET}: nur ${Object.keys(PROFILE).join(", ")}`);
const DROSSEL = Number(arg("--drossel", PROFIL.drossel));
const SPEICHER = arg("--speicher", PROFIL.speicher ?? null);
const SCHALTER = [...(process.argv.includes("--ohne-gpu") ? ["--disable-gpu"] : []),
                  ...(process.argv.includes("--ohne-webgl") ? ["--disable-webgl", "--disable-3d-apis"] : [])];
const ZEICHNEN = arg("--zeichnen", null);
const BILDER = arg("--bilder", null);
const JSON_AUS = arg("--json", null);
const SPIEL_URL = (() => {
  const u = new URL(process.env.SPIEL_URL ?? "http://localhost:5315/");
  if (ZEICHNEN) u.searchParams.set("zeichnen", ZEICHNEN);
  return u.href;
})();
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const H = "globalThis.fernhaken";

// --- DER STOERER (wie in fern-pruefen.mjs) --------------------------------------------------------

function zufallAus(s) {
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

async function stoerer(saat) {
  const z = zufallAus(saat);
  let wahl = { laufzeit: 0, schwankung: 0, stau: null };
  const offen = new Set();
  const server = createServer((client) => {
    const treff = connect(TREFF_PORT, "127.0.0.1");
    const paar = { client, treff };
    offen.add(paar);
    // Nagle aus, wie beim echten Treff (ws setzt noDelay): Sonst misst man den Durchreicher.
    client.setNoDelay(true); treff.setNoDelay(true);
    const weiter = (von, nach) => {
      let zuletzt = 0;
      von.on("data", (stueck) => {
        const jetzt = Date.now();
        let t = jetzt + wahl.laufzeit / 2 + z() * wahl.schwankung;
        if (wahl.stau && jetzt % wahl.stau.alle < wahl.stau.dauer) t += wahl.stau.dauer - (jetzt % wahl.stau.alle);
        t = Math.max(t, zuletzt);
        zuletzt = t;
        setTimeout(() => { if (!nach.destroyed) nach.write(stueck); }, t - jetzt);
      });
    };
    weiter(client, treff); weiter(treff, client);
    const zu = () => { offen.delete(paar); client.destroy(); treff.destroy(); };
    client.on("close", zu); treff.on("close", zu); client.on("error", zu); treff.on("error", zu);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return {
    port: server.address().port,
    stellen: (w) => { wahl = { laufzeit: 0, schwankung: 0, stau: null, ...w }; },
    schliessen: () => new Promise((r) => { for (const p of offen) { p.client.destroy(); p.treff.destroy(); } server.close(() => r()); }),
  };
}

// --- CDP NEBEN mess-chrome ----------------------------------------------------------------------

/** Eigene CDP-Befehle ueber die Leitung von messChrome (eigene Nummern, eigene Zuhoerer). */
function cdpAn(g) {
  let nr = 1_000_000;
  const offen = new Map(), hoerer = new Map();
  g.ws.addEventListener("message", (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n.result); offen.delete(n.id); }
    else if (n.method && hoerer.has(n.method)) hoerer.get(n.method)(n.params);
  });
  return {
    senden: (method, params = {}) => new Promise((r) => { const i = ++nr; offen.set(i, r); g.ws.send(JSON.stringify({ id: i, method, params })); }),
    hoeren: (method, tun) => { if (tun) hoerer.set(method, tun); else hoerer.delete(method); },
  };
}

/** Ein Handy quer: 844 x 390 CSS-Pixel, dreifache Dichte, Touch. */
/**
 * Das langsame Geraet: Bildschirm und Touch schon vor dem Laden (das Spiel waehlt seine Breite
 * und die Touch-Knoepfe beim Start), die Drossel erst, wenn es spielt - sonst dauert das Laden ewig.
 */
const skripte = new Map();
async function geraet(cdp, an) {
  if (skripte.has(cdp)) { await cdp.senden("Page.removeScriptToEvaluateOnNewDocument", { identifier: skripte.get(cdp) }); skripte.delete(cdp); }
  if (an && SPEICHER !== null) {
    // Ohne Page.enable nimmt Chrome das Skript an (mit Nummer), fuehrt es aber nie aus: Bis zum
    // 29.12.2026 lief darum jede Messung mit dem echten Speicher (32 GB), auch mit --speicher.
    await cdp.senden("Page.enable");
    const r = await cdp.senden("Page.addScriptToEvaluateOnNewDocument", {
      source: `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => ${Number(SPEICHER)}, configurable: true });` });
    skripte.set(cdp, r.identifier);
  }
  if (an) {
    const { width, height, deviceScaleFactor } = PROFIL;
    await cdp.senden("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: true });
    await cdp.senden("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  } else {
    await cdp.senden("Emulation.clearDeviceMetricsOverride");
    await cdp.senden("Emulation.setTouchEmulationEnabled", { enabled: false });
    await cdp.senden("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
}
const drosseln = (cdp) => cdp.senden("Emulation.setCPUThrottlingRate", { rate: DROSSEL });

// --- DIE AUFNAHME IN DER SEITE ---------------------------------------------------------------------

/**
 * Je gezeichnetem Bild eine Zeile: [Zeit, Schritte, Kamera x, Kamera y, Zoom, ms Rechnen, ms Zeichnen,
 * Wolf1 x, y, Wolf2 x, y]. Die Zeit ist die des Browserbilds (requestAnimationFrame), nach der
 * auch das Spiel rechnet und schiebt - nicht die nach dem Zeichnen: Auf dem gedrosselten Handy
 * liegen dazwischen je nach Zahl der Schritte bis zu 30 ms, und eine richtig nach der Zeit
 * geschobene Figur saehe in der Messung dann ruckelig aus.
 * Die Woelfe werden in "prerender" der Szene gelesen - nach spiel/fluessig.ts und der Koop-Kamera,
 * also so, wie sie gleich gezeichnet werden; die Kamera nach dem Zeichnen, wenn ihr Ausschnitt steht.
 */
const AUFNAHME_AN = `(() => {
  const g = globalThis.messhaken, s = g.scene.getScene("probe");
  globalThis.__fluessig?.ab?.();
  const A = globalThis.__fluessig = { log: [], schritte: 0, rechnen: 0, zeichnen: 0, bildT: null };
  const raf = globalThis.__rafEcht ??= globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = (cb) => raf.call(globalThis, (ts) => { globalThis.__fluessig.bildT = ts; cb(ts); });
  const lageLesen = () => (s.woelfe && s.woelfe.length ? s.woelfe.map((z) => z.wolf) : [s.wolf]).flatMap((w) => [w.x, w.y]);
  let lage = null;
  const schritt = () => { A.schritte++; };
  const vor = () => { lage = lageLesen(); };
  const nach = () => {
    const k = s.koopKamera ? s.koopKamera.welt : s.cameras.main, v = k.worldView;
    A.log.push([A.bildT ?? performance.now(), A.schritte, v.x + v.width / 2, v.y + v.height / 2, k.zoom, A.rechnen, A.zeichnen, ...(lage ?? lageLesen())]);
    A.schritte = 0; A.rechnen = 0; A.zeichnen = 0; lage = null;
  };
  // Wie lange Rechnen (Szene, ein Schritt) und Zeichnen (alle Szenen) dauern, je Bild aufsummiert.
  const step = s.sys.step, render = g.scene.render;
  s.sys.step = function (...a) { const t = performance.now(); try { return step.apply(this, a); } finally { A.rechnen += performance.now() - t; } };
  g.scene.render = function (...a) { const t = performance.now(); try { return render.apply(this, a); } finally { A.zeichnen += performance.now() - t; } };
  s.physics.world.on("worldstep", schritt);
  s.events.on("prerender", vor);
  g.events.on("postrender", nach);
  A.ab = () => { s.physics.world.off("worldstep", schritt); s.events.off("prerender", vor); g.events.off("postrender", nach);
    s.sys.step = step; g.scene.render = render; globalThis.requestAnimationFrame = raf; };
  return true;
})()`;
/** Bildpunkte je Spielpixel, wie gerade gezeichnet (spiel/aufloesung.ts, ADR 0063). */
const ZEICHENFAKTOR = `(() => { const g = globalThis.messhaken; return Math.round(100 * g.canvas.width / g.scale.width) / 100; })()`;
/** Womit Phaser zeichnet und wie gross der Puffer ist. */
const ZEICHNER = `(() => { const g = globalThis.messhaken, r = g.renderer;
  const art = r.type === 2 ? "WebGL" : r.type === 1 ? "Canvas" : String(r.type);
  let gpu = ""; try { const gl = r.gl, e = gl && gl.getExtension("WEBGL_debug_renderer_info"); gpu = e ? " (" + gl.getParameter(e.UNMASKED_RENDERER_WEBGL).replace(/ \\(0x[0-9A-F]+\\)| Direct3D.*$/g, "") + ")" : ""; } catch {}
  return art + gpu + ", Puffer " + g.canvas.width + "x" + g.canvas.height + ", Spiel " + g.scale.width + "x" + g.scale.height
    + ", Speicher " + (navigator.deviceMemory ?? "-") + " GB"; })()`;
const AUFNAHME_AUS = `(() => { const A = globalThis.__fluessig; if (!A) return []; A.ab(); return A.log; })()`;

/** 90 Bilder in Folge aus dem Screencast, mit ihrer Zeit. */
async function bilderFolge(cdp, ordner, name) {
  if (!ordner) return;
  mkdirSync(ordner, { recursive: true });
  const bilder = [];
  await new Promise((fertig) => {
    cdp.hoeren("Page.screencastFrame", (p) => {
      void cdp.senden("Page.screencastFrameAck", { sessionId: p.sessionId });
      if (bilder.length < 90) bilder.push(p);
      if (bilder.length === 90) fertig();
    });
    void cdp.senden("Page.startScreencast", { format: "jpeg", quality: 80, everyNthFrame: 1 });
    setTimeout(fertig, 8000);
  });
  await cdp.senden("Page.stopScreencast");
  cdp.hoeren("Page.screencastFrame", null);
  const t0 = bilder[0]?.metadata.timestamp ?? 0;
  for (const [i, b] of bilder.entries())
    writeFileSync(join(ordner, `${name}-${String(i).padStart(2, "0")}-${Math.round((b.metadata.timestamp - t0) * 1000)}ms.jpg`), Buffer.from(b.data, "base64"));
  console.log(`         ${bilder.length} Bilder nach ${ordner} (${name}-*)`);
}

// --- AUSWERTUNG ------------------------------------------------------------------------------------

const mittel = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const streuung = (a) => { const m = mittel(a); return Math.sqrt(mittel(a.map((x) => (x - m) ** 2))); };
const rund = (x, n = 1) => Number.isFinite(x) ? Number(x.toFixed(n)) : x;

/**
 * Wie gleichmaessig bewegt sich ein Wert (x eines Wolfs, die Kamera) von Bild zu Bild?
 * Die "richtige" Bewegung in einem Bild ist die mittlere Geschwindigkeit der 8 Bilder
 * davor und danach mal die Bildzeit. Gezaehlt nur, wo sich etwas bewegt (ueber 0,03 px/ms).
 * `faktor`: Spielpixel -> Bildschirm (Zoom).
 */
function bewegung(t, x, zoom) {
  const N = 8, fehler = [];
  let bewegt = 0, stand = 0, groesster = 0;
  // Versetzt (Blase, Ziehen am Rand, neu am Start): kein Ruckeln, sondern ein Sprung im Spiel.
  // Ein solches Bild und seine Nachbarn im Fenster zaehlen nicht mit.
  const versetzt = x.map((v, i) => i > 0 && Math.abs(v - x[i - 1]) > 60);
  for (let i = N + 1; i < t.length - N; i++) {
    if (versetzt.slice(i - N, i + N + 1).some(Boolean)) continue;
    const v = (x[i + N] - x[i - N]) / (t[i + N] - t[i - N]);
    if (!(Math.abs(v) > 0.03)) continue;
    const dx = (x[i] - x[i - 1]) * zoom[i], soll = v * (t[i] - t[i - 1]) * zoom[i];
    bewegt++;
    if (Math.abs(dx) < 0.01) stand++;
    groesster = Math.max(groesster, Math.abs(dx));
    fehler.push(dx - soll);
  }
  return { bewegt, standAnteil: bewegt ? stand / bewegt : 0, groesster, ruck: Math.sqrt(mittel(fehler.map((f) => f * f))) };
}

function auswerten(log, eigener) {
  const t = log.map((z) => z[0]), dt = t.slice(1).map((x, i) => x - t[i]);
  const schritte = log.map((z) => z[1]);
  const zoom = log.map((z) => z[4]);
  const spalte = (k) => log.map((z) => z[k]);
  const wolf = (n) => bewegung(t, spalte(7 + 2 * n), zoom);
  const andere = log[0] && log[0].length > 9 ? 1 - eigener : null;
  const lang = dt.filter((d) => d > 25).length;
  return {
    bilder: log.length,
    bilderJeS: rund(((log.length - 1) / (t.at(-1) - t[0])) * 1000),
    bildzeitStreuung: rund(streuung(dt), 2),
    bildzeitLaengste: rund(Math.max(...dt)),
    langeBilder: rund((100 * lang) / (dt.length || 1)),
    ohneSchritt: rund((100 * schritte.filter((s) => s === 0).length) / log.length),
    doppelt: rund((100 * schritte.filter((s) => s >= 2).length) / log.length),
    rechnenJeSchritt: rund(spalte(5).reduce((a, b) => a + b, 0) / Math.max(1, schritte.reduce((a, b) => a + b, 0)), 2),
    zeichnenMs: rund(mittel(spalte(6)), 2),
    schritteJeS: rund((schritte.slice(1).reduce((s, x) => s + x, 0) / (t.at(-1) - t[0])) * 1000),
    eigener: wolf(eigener),
    partner: andere === null ? null : wolf(andere),
    kamera: bewegung(t, spalte(2), zoom),
  };
}

function zeile(name, a) {
  const w = (b) => b ? `Stand ${rund(100 * b.standAnteil)} %  Ruck ${rund(b.ruck, 2)} px  max ${rund(b.groesster)} px` : "-";
  console.log(`   ${name.padEnd(9)} ${String(a.bilderJeS).padStart(5)} B/s  Bildzeit σ ${String(a.bildzeitStreuung).padStart(5)} ms`
    + ` (laengste ${a.bildzeitLaengste}, >25 ms: ${a.langeBilder} %)  Schritte/s ${a.schritteJeS}`
    + `  ohne Schritt ${a.ohneSchritt} %  doppelt ${a.doppelt} %`);
  console.log(`             Arbeit: Rechnen ${a.rechnenJeSchritt} ms je Schritt, Zeichnen ${a.zeichnenMs} ms je Bild`);
  console.log(`             eigener Wolf: ${w(a.eigener)}`);
  if (a.partner) console.log(`             Partner:      ${w(a.partner)}`);
  console.log(`             Kamera:       ${w(a.kamera)}`);
}

// --- DIE LAEUFE ----------------------------------------------------------------------------------

const SCHLEUSE = JSON.parse(readFileSync(new URL("../probe/schleuse-zuzweit.json", import.meta.url), "utf8"));
const ergebnisse = {};
const roh = {};

const brauchtZwei = !NUR || NUR.some((n) => n !== "allein" && n !== "lokal");
const treff = brauchtZwei ? await treffStarten({ port: TREFF_PORT }) : null;
const leitungen = brauchtZwei ? [await stoerer(11), await stoerer(23)] : [];
const geraete = [];
const cdps = [];

async function geraeteStarten(n) {
  while (geraete.length < n) {
    const g = await messChrome({ url: SPIEL_URL, level: null, port: PORT + geraete.length, schalter: SCHALTER });
    geraete.push(g); cdps.push(cdpAn(g));
  }
}

async function warten(bedingung, frist, was) {
  const bis = Date.now() + frist;
  while (Date.now() < bis) {
    const z = await Promise.all(geraete.slice(0, 2).map((g) => g.werten(`${H}.zustand()`)));
    if (bedingung(z)) return z;
    await schlaf(100);
  }
  const z = await Promise.all(geraete.slice(0, 2).map((g) => g.werten(`${H}.zustand()`)));
  throw new Error(`${was}: nach ${frist / 1000} s nicht erreicht `
    + `(${z.map((x) => `${x?.phase}/${x?.verbindung}/Pings ${x?.rundlauf?.length}/Bild ${x?.bild}`).join(", ")})`);
}

async function frisch(g, url = SPIEL_URL, level = null) {
  await g.werten(`(() => { ${H}?.verlassen(); location.href = ${jsWert(url)}; return true; })()`).catch(() => {});
  await schlaf(600);
  for (let i = 0; i < 150; i++) {
    const da = await g.werten(level === null
      ? `!!(globalThis.fernhaken && globalThis.messhaken?.scene.isActive("menue"))`
      : `!!(globalThis.messhaken?.scene.getScene("probe")?.wolf && globalThis.messhaken.scene.isActive("probe"))`).catch(() => false);
    if (da) return;
    await schlaf(200);
  }
  throw new Error("Das Spiel kam nicht hoch.");
}

async function zuZweit(name, { gast, gastgeber }) {
  await geraeteStarten(2);
  const [a, b] = geraete;
  await geraet(cdps[0], false);
  await geraet(cdps[1], gast.handy);
  for (const g of geraete) await frisch(g);
  for (const [i, g] of geraete.entries()) await g.werten(`${H}.treff(${jsWert(`ws://127.0.0.1:${leitungen[i].port}`)})`);
  leitungen[0].stellen(gastgeber); leitungen[1].stellen(gast.leitung);
  await a.werten(`${H}.oeffnen()`);
  const [za] = await warten((z) => !!z[0]?.code, 8000, "Raum offen");
  await b.werten(`${H}.beitreten(${jsWert(za.code.split("-"))})`);
  await warten((z) => z.every((x) => x?.phase === "verbunden") && z[0].rundlauf.length >= 5, 20000, "beide verbunden");
  if (gast.handy) await drosseln(cdps[1]);
  for (const g of geraete) await g.werten(`${H}.pruefen(${jsWert({ folge: SCHLEUSE.folge, startwert: SCHLEUSE.startwert, tempo: 1 })})`);
  await a.werten(`${H}.levelWaehlen("schleuse")`);
  const z = await warten((x) => x.every((y) => y?.laeuft && y.bild >= 90), 60000, "Lauf begonnen");
  for (const g of geraete) await g.werten(AUFNAHME_AN);
  const bildStart = z.map((x) => x.bild);
  await schlaf(SEKUNDEN * 1000);
  const logs = await Promise.all(geraete.map((g) => g.werten(AUFNAHME_AUS)));
  // Die Bilder erst nach der Messung: Der Screencast kostet das Handy selbst Zeit.
  await bilderFolge(cdps[1], BILDER, name);
  const ende = await Promise.all(geraete.map((g) => g.werten(`${H}.zustand()`)));
  const zeichnen = await Promise.all(geraete.map((g) => g.werten(ZEICHENFAKTOR)));
  const rundlauf = [...ende[0].rundlauf].sort((x, y) => x - y);
  const q = (p) => Math.round(rundlauf[Math.min(rundlauf.length - 1, Math.floor(p * rundlauf.length))] ?? NaN);
  const dJetzt = ende.map((x) => x.stand?.verzoegerung ?? x.start?.verzoegerung).join("/");
  const vorsprung = ende.map((x) => (typeof x.stand?.vorsprung === "number" ? x.stand.vorsprung.toFixed(1) : "-")).join("/");
  console.log(`\n${name}: D = ${ende[0].start?.verzoegerung} beim Start, am Ende ${dJetzt}, Vorsprung ${vorsprung} Bilder, Laufzeit ${q(0.5)}/${q(0.9)}/${q(1)} ms (Median/90 %/hoechste, ${rundlauf.length} Pings),`
    + ` Spielbilder ${bildStart.join("/")} -> ${ende.map((x) => x.bild).join("/")}`
    + `, Zeichenfaktor ${zeichnen.join("/")}, ${await geraete[1].werten(ZEICHNER)}`
    + `${ende.some((x) => x.meldungen.length) ? `, Meldungen ${ende.map((x) => x.meldungen.map((m) => m.art).join("+")).join(" | ")}` : ""}`);
  const e = { gastgeber: auswerten(logs[0], 0), handy: auswerten(logs[1], 1), D: ende[0].start?.verzoegerung };
  zeile("Gastgeber", e.gastgeber);
  zeile(gast.handy ? "Handy" : "Gast", e.handy);
  ergebnisse[name] = e;
  roh[name] = logs;
  await geraet(cdps[1], false);
  for (const g of geraete) await g.werten(`${H}.verlassen()`).catch(() => {});
}

/** Allein: Phasers eigene Schleife, rechts laufen und jede Sekunde springen, ueber echte Tasten. */
async function allein(name, level, spieler) {
  await geraeteStarten(1);
  const g = geraete[0], cdp = cdps[0];
  await geraet(cdp, true);
  const u = new URL(SPIEL_URL); u.searchParams.set("level", level); u.searchParams.set("spieler", String(spieler));
  await frisch(g, u.href, level);
  await drosseln(cdp);
  const taste = (type, key, code, keyCode) => cdp.senden("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode });
  await taste("keyDown", "d", "KeyD", 68);
  await schlaf(1000);
  await g.werten(AUFNAHME_AN);
  let laeuft = true;
  const springen = (async () => {
    while (laeuft) {
      await taste("keyDown", " ", "Space", 32); await schlaf(250); await taste("keyUp", " ", "Space", 32); await schlaf(750);
    }
  })();
  await schlaf(SEKUNDEN * 1000);
  const log = await g.werten(AUFNAHME_AUS);
  await bilderFolge(cdp, BILDER, name);
  laeuft = false; await springen;
  await taste("keyUp", "d", "KeyD", 68);
  console.log(`\n${name}: ${level} mit ${spieler} Wolf/Woelfen an einem Geraet, ${GERAET} gedrosselt (${DROSSEL}x),`
    + ` Zeichenfaktor ${await g.werten(ZEICHENFAKTOR)}, ${await g.werten(ZEICHNER)}`);
  const e = { allein: auswerten(log, 0) };
  zeile("allein", e.allein);
  ergebnisse[name] = e;
  roh[name] = [log];
  await geraet(cdp, false);
}

const LAEUFE = {
  ideal: () => zuZweit("ideal", { gastgeber: {}, gast: { leitung: {}, handy: false } }),
  handy: () => zuZweit("handy", { gastgeber: {}, gast: { leitung: {}, handy: true } }),
  wlan: () => zuZweit("wlan", { gastgeber: { laufzeit: 40, schwankung: 20 }, gast: { leitung: { laufzeit: 40, schwankung: 20 }, handy: true } }),
  mobil: () => zuZweit("mobil", { gastgeber: { laufzeit: 20, schwankung: 10 },
    gast: { leitung: { laufzeit: 90, schwankung: 60, stau: { alle: 4000, dauer: 250 } }, handy: true } }),
  allein: () => allein("allein", "wieke", 1),
  lokal: () => allein("lokal", "schleuse", 2),
};

try {
  for (const [name, lauf] of Object.entries(LAEUFE)) {
    if (NUR && !NUR.includes(name)) continue;
    await lauf();
  }
  if (JSON_AUS) writeFileSync(JSON_AUS, JSON.stringify({ ergebnisse, roh }));
} finally {
  for (const g of geraete) g.schliessen();
  for (const l of leitungen) await l.schliessen();
  await treff?.schliessen();
}
process.exit(0);
