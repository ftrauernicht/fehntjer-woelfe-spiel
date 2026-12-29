#!/usr/bin/env node
/**
 * WIE SCHNELL ANTWORTET DER FANSHOP? - gemessen wie auf einem Tablet.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-tempo.mjs [--port 9351] [--bremse 4] [--fotos <ordner>]
 *     [--geraet 1280x800@1.5] [--speicher 2]
 *
 * Die Seite bekommt die Masse eines Tablets (Standard 1180 x 820, Pixeldichte
 * 2, Touch; `--geraet 1280x800@1.5` etwa fuer ein Galaxy Tab A 10.1 von 2016)
 * und eine gebremste CPU (`--bremse`, Chrome-Devtools-Drosselung; 4 bis 6
 * kommt einem schwaecheren Tablet nahe, ersetzt es aber nicht); `--speicher 2`
 * meldet der Seite 2 GB Arbeitsspeicher (navigator.deviceMemory). Am Ende steht,
 * wie viel JS-Speicher belegt ist und wie viele Texturen der Laden haelt. Dann:
 *
 *   1. den Laden oeffnen
 *   2. einen Reiter wechseln
 *   3. Artikel antippen, einzeln mit Pause
 *   4. Artikel schnell hintereinander antippen (wie ein Kind, das sich umsieht)
 *
 * Gemessen wird jeweils ab dem Abheben des Fingers (touchend, Zeitstempel des
 * Ereignisses) bis zum ersten gezeichneten Bild, in dem
 *   - die Auswahl markiert ist (Rahmen bzw. Reiter),
 *   - der Wolf links den neuen Look zeigt (erstes Vorschaubild),
 *   - die Ruhe im neuen Look mit allen Bildern laeuft (volle Animation).
 * Dazu die langen Aufgaben (PerformanceObserver "longtask", > 50 ms) im
 * selben Zeitraum: Solange eine laeuft, reagiert kein Knopf.
 *
 * Mit --fotos legt es nach einem Tipp alle 100 ms ein Bild ab - die Folge
 * zeigt, wie sich die Vorschau aufbaut (Bewegung als Bewegung beurteilen).
 * `--fotos-fuer fell-braun,muetze` beschraenkt das auf diese Artikel.
 *
 * Das Werkzeug misst nur, es prueft nichts; Exitcode 0, ausser es bricht ab.
 * Die Zeitgrenze, die die CI haelt, steht in fanshop-laden-pruefen.mjs.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9351)), BREMSE = Number(arg("--bremse", 4)), FOTOS = arg("--fotos", null);
/** Fuer welche Artikel es Bildfolgen gibt (Standard: alle). */
const FOTOS_FUER = arg("--fotos-fuer", null)?.split(",") ?? null;
const SPEICHER = arg("--speicher", null);
const [, BREITE, HOEHE, DICHTE] = (arg("--geraet", "1180x820@2").match(/^(\d+)x(\d+)@([\d.]+)$/) ?? [0, 1180, 820, 2]).map(Number);

const ID = "tempotest1";
const PROFILE = JSON.stringify({ version: 1, aktiv: ID, liste: [{ id: ID, name: "Flinker Wolf", zahl: 7, farbe: 0, code: null }] });
const ERFOLGE = JSON.stringify(eintragen(keine(), LEVEL_LISTE[0].name, { rang: "silber", baelle: 12, zeit: 70 }));

const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 2e6;
const antworten = new Map();
ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (antworten.has(n.id)) { antworten.get(n.id)(n); antworten.delete(n.id); } });
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; antworten.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (ausdruck, frist = 30000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    if (await werten(`(() => { try { const g = messhaken, f = g.scene.getScene("fanshop"); return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await schlaf(50);
  }
  return false;
};

/** Spielbild (1280 x 720, bei breitem Bild mittig) auf die Seite umrechnen. */
const seitenPunkt = (x, y) => werten(`(() => { const g = messhaken, r = g.canvas.getBoundingClientRect(), b = g.scale.width;
  const rx = ${x} + (b - 1280) / 2; return { x: r.left + rx * r.width / b, y: r.top + ${y} * r.height / 720 }; })()`);
const knopf = (name) => werten(`(() => { const k = messhaken.scene.getScene("fanshop").knoepfe.find((k) => k.name === ${jsWert(name)}); return k ? { x: k.x, y: k.y } : null; })()`);
/** Ein Finger, ohne auf die Seite zu warten: So tippt ein Kind auch, wenn der Laden gerade haengt. */
const tippen = async (name) => {
  const k = await knopf(name);
  if (!k) throw new Error(`Kein Knopf ${name}`);
  const p = await seitenPunkt(k.x, k.y);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
  await schlaf(90);
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
};

/** Der Mitschreiber in der Seite: je gezeichnetem Bild der Zustand des Ladens, dazu lange Aufgaben und Finger. */
const MITSCHREIBER = `(() => {
  const g = messhaken;
  const T = globalThis.__tempo = { log: [], lang: [], finger: [] };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) T.lang.push({ t: e.startTime, d: e.duration }); })
      .observe({ type: "longtask" });
  } catch { T.ohneLongtask = true; }
  window.addEventListener("touchend", (e) => T.finger.push(e.timeStamp), { capture: true, passive: true });
  g.events.on("postrender", () => {
    const t = performance.now();
    if (!g.scene.isActive("fanshop")) { T.log.push({ t, aktiv: false }); return; }
    const f = g.scene.getScene("fanshop"), w = f.wolf, a = w?.anims?.currentAnim;
    const ring = f.knoepfe?.[f.wahl]?.name;
    T.log.push({ t, aktiv: true, knoepfe: f.knoepfe?.length ?? 0, reiter: f.reiter, unter: f.unter, gew: f.gewaehlt?.id ?? null, ring,
      vorschau: f.vorschauTextur, tex: w?.texture?.key ?? null, anim: a?.key ?? null, bilder: a?.frames?.length ?? 0,
      spielt: !!w?.anims?.isPlaying, bild: w?.frame?.name ?? null });
  });
})()`;

const leeren = () => werten(`(() => { const T = globalThis.__tempo; T.log.length = 0; T.lang.length = 0; T.finger.length = 0; })()`);
const holen = () => werten(`globalThis.__tempo`);

/** Wie viele Bilder hat die Ruhe ganz? */
let IDLE = 72;

/**
 * Aus dem Mitschnitt: ab dem Finger (ab), wann war `ziel` markiert, wann
 * zeigte der Wolf etwas anderes als vorher, wann lief die volle Ruhe darin.
 */
function auswerten(T, ab, istMarkiert, bis = Infinity) {
  const log = T.log.filter((e) => e.t >= ab && e.t < bis);
  const vorher = T.log.filter((e) => e.t < ab && e.aktiv).at(-1);
  const markiert = log.find((e) => e.aktiv && istMarkiert(e));
  const texVorher = vorher?.tex ?? null;
  const erstes = log.find((e) => e.aktiv && e.tex && e.tex !== texVorher && e.tex !== "wolf");
  const voll = log.find((e) => e.aktiv && e.tex && e.tex !== texVorher && e.tex !== "wolf"
    && /(^|:)idle$/.test(e.anim ?? "") && e.bilder === IDLE && e.spielt);
  const lang = T.lang.filter((l) => l.t + l.d >= ab && l.t < (Number.isFinite(bis) ? bis : Infinity));
  const ms = (e) => (e ? Math.round(e.t - ab) : null);
  return { markiert: ms(markiert), erstes: ms(erstes), voll: ms(voll),
           lang: lang.length, langMax: Math.round(Math.max(0, ...lang.map((l) => l.d))),
           langSumme: Math.round(lang.reduce((s, l) => s + l.d, 0)) };
}

const zeile = (name, m) => console.log(`  ${name.padEnd(30)} Markierung ${String(m.markiert ?? "-").padStart(5)} ms   erstes Vorschaubild ${String(m.erstes ?? "-").padStart(5)} ms   volle Ruhe ${String(m.voll ?? "-").padStart(5)} ms   lange Aufgaben ${m.lang} (laengste ${m.langMax} ms, zusammen ${m.langSumme} ms)`);

const fotoFolge = async (ordner, name, anzahl = 30, abstand = 100) => {
  mkdirSync(ordner, { recursive: true });
  const bilder = [];
  const ab = Date.now();
  for (let i = 0; i < anzahl; i++) {
    const r = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: BREITE, height: HOEHE, scale: 1 / DICHTE } });
    bilder.push([Date.now() - ab, r.result?.data]);
    const rest = (i + 1) * abstand - (Date.now() - ab);
    if (rest > 0) await schlaf(rest);
  }
  for (const [i, [t, d]] of bilder.entries()) if (d) writeFileSync(join(ordner, `${name}-${String(i).padStart(2, "0")}-${String(t).padStart(5, "0")}ms.png`), Buffer.from(d, "base64"));
};

try {
  await cdp("Emulation.setDeviceMetricsOverride", { width: BREITE, height: HOEHE, deviceScaleFactor: DICHTE, mobile: true, screenWidth: BREITE, screenHeight: HOEHE });
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await werten(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:profile", ${jsWert(PROFILE)});
    localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${ID}:erfolge`)}, ${jsWert(ERFOLGE)}); globalThis.alteSeite = true; })()`);
  // Arbeitsspeicher wie auf dem Zielgeraet melden (navigator.deviceMemory), vor dem Neuladen.
  if (SPEICHER) { await cdp("Page.enable"); await cdp("Page.addScriptToEvaluateOnNewDocument", { source: `Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => ${SPEICHER} });` }); }
  await cdp("Page.reload", {});
  await schlaf(500);
  if (!await bis(`!globalThis.alteSeite && g.scene.isActive("menue") && g.scene.getScene("menue").knoepfe.length > 0`)) throw new Error("Menue kam nicht");
  const geraet = await werten(`(() => { const gl = document.createElement("canvas").getContext("webgl"); const d = gl?.getExtension("WEBGL_debug_renderer_info");
    return { renderer: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?", dpr: devicePixelRatio, w: innerWidth, h: innerHeight, speicher: navigator.deviceMemory }; })()`);
  console.log(`Fanshop-Tempo: ${geraet.w} x ${geraet.h}, Pixeldichte ${geraet.dpr}, CPU ${BREMSE}x gebremst, deviceMemory ${geraet.speicher ?? "-"}, WebGL: ${geraet.renderer}\n`);
  IDLE = await werten(`messhaken.cache.json.get("wolf-info").animationen.idle.bilder.length`);
  await werten(MITSCHREIBER);
  await cdp("Emulation.setCPUThrottlingRate", { rate: BREMSE });
  await schlaf(1500);

  // 1. Oeffnen: ab dem Aufruf bis die Knoepfe stehen, bis der Wolf seine Probe zeigt.
  await leeren();
  const ab = await werten(`(() => { const t = performance.now(); messhaken.scene.getScene("menue").scene.start("fanshop"); return t; })()`);
  await bis(`g.scene.isActive("fanshop") && f.knoepfe.length > 0`, 60000);
  await schlaf(6000);
  {
    const T = await holen();
    const log = T.log.filter((e) => e.t >= ab);
    const knoepfe = log.find((e) => e.aktiv && e.knoepfe > 0);
    const wolfLaeuft = log.find((e) => e.aktiv && /(^|:)idle$/.test(e.anim ?? "") && e.bilder === IDLE && e.spielt);
    const lang = T.lang.filter((l) => l.t + l.d >= ab);
    console.log(`  ${"Laden oeffnen".padEnd(30)} Knoepfe da ${String(knoepfe ? Math.round(knoepfe.t - ab) : "-").padStart(5)} ms   volle Ruhe ${String(wolfLaeuft ? Math.round(wolfLaeuft.t - ab) : "-").padStart(5)} ms   lange Aufgaben ${lang.length} (laengste ${Math.round(Math.max(0, ...lang.map((l) => l.d)))} ms, zusammen ${Math.round(lang.reduce((s, l) => s + l.d, 0))} ms)`);
  }

  /** Ein Tipp mit Pause danach; liefert die Messung. */
  const einzeln = async (name, knopfName, istMarkiert, pause = 6000) => {
    await leeren();
    await tippen(knopfName);
    const id = knopfName.replace(/^artikel-/, "");
    if (FOTOS && name.startsWith("Artikel") && (!FOTOS_FUER || FOTOS_FUER.includes(id))) await fotoFolge(FOTOS, id, 40, 100);
    else await schlaf(pause);
    const T = await holen();
    const m = auswerten(T, T.finger.at(-1) ?? 0, istMarkiert);
    zeile(name, m);
    return m;
  };

  // 2. Reiter wechseln
  const reiter = [];
  for (const kat of ["fell", "kopf", "schuhe", "trikot"])
    reiter.push(await einzeln(`Reiter ${kat}`, `reiter-${kat}`, (e) => e.reiter === kat));

  // 3. Artikel einzeln
  await einzeln("Reiter fell", "reiter-fell", (e) => e.reiter === "fell");
  const artikel = [];
  // Farben und Muster, Muetzen und Augen liegen je auf einem Unterreiter (ADR 0081).
  for (const id of ["fell-braun", "fell-schwarz", "fell-blau"])
    artikel.push(await einzeln(`Artikel ${id}`, `artikel-${id}`, (e) => e.gew === id));
  await einzeln("Unterreiter Muster", "unter-fellmuster", (e) => e.unter === "fellmuster");
  for (const id of ["muster-streifen", "muster-flecken"])
    artikel.push(await einzeln(`Artikel ${id}`, `artikel-${id}`, (e) => e.gew === id));
  await einzeln("Reiter kopf", "reiter-kopf", (e) => e.reiter === "kopf");
  for (const id of ["muetze", "kappe"])
    artikel.push(await einzeln(`Artikel ${id}`, `artikel-${id}`, (e) => e.gew === id));
  await einzeln("Unterreiter Augen", "unter-augen", (e) => e.unter === "augen");
  artikel.push(await einzeln("Artikel augen-gruen", "artikel-augen-gruen", (e) => e.gew === "augen-gruen"));

  // 4. Schnell hintereinander: alle 400 ms ein anderer Artikel. Gemessen je Tipp bis zum naechsten.
  await einzeln("Reiter fell", "reiter-fell", (e) => e.reiter === "fell");
  await leeren();
  const folge = ["fell-braun", "fell-schwarz", "fell-blau", "fell-grau", "fell-schwarz", "fell-blau", "fell-braun"];
  for (const id of folge) { await tippen(`artikel-${id}`); await schlaf(400); }
  await schlaf(6000);
  {
    const T = await holen();
    const schnell = folge.map((id, i) => auswerten(T, T.finger[i], (e) => e.gew === id, T.finger[i + 1] ?? Infinity));
    console.log("  Schnell hintereinander (alle 400 ms):");
    for (const [i, m] of schnell.entries()) zeile(`  ${folge[i]}`, m);
    const letzte = auswerten(T, T.finger.at(-1), (e) => e.gew === folge.at(-1));
    console.log(`  nach dem letzten Tipp: volle Ruhe ${letzte.voll ?? "-"} ms`);
    const mark = schnell.map((m) => m.markiert).filter((x) => x !== null);
    console.log(`  Markierung im Mittel ${Math.round(mark.reduce((s, x) => s + x, 0) / Math.max(1, mark.length))} ms, hoechstens ${Math.max(...mark)} ms; ${mark.length} von ${folge.length} markiert`);
  }

  const mittel = (l, k) => Math.round(l.map((m) => m[k]).filter((x) => x !== null).reduce((s, x, _, a) => s + x / a.length, 0));
  const hoechst = (l, k) => Math.max(...l.map((m) => m[k] ?? Infinity));
  console.log(`\n  Zusammen (Artikel einzeln, ${artikel.length}): Markierung ${mittel(artikel, "markiert")} ms (hoechstens ${hoechst(artikel, "markiert")}), `
    + `erstes Vorschaubild ${mittel(artikel, "erstes")} ms (hoechstens ${hoechst(artikel, "erstes")}), volle Ruhe ${mittel(artikel, "voll")} ms (hoechstens ${hoechst(artikel, "voll")})`);
  console.log(`  Zusammen (Reiter, ${reiter.length}): Markierung ${mittel(reiter, "markiert")} ms (hoechstens ${hoechst(reiter, "markiert")})`);

  // Speicher nach allen Tipps (2 GB RAM auf dem Zielgeraet): JS-Speicher nach einer
  // Muellabfuhr und was die Looks im Laden an Bildpunkten halten (Leinwaende und
  // Texturen, je einmal im Arbeits- und im Grafikspeicher).
  await cdp("HeapProfiler.collectGarbage").catch(() => {});
  const sp = await werten(`(() => {
    const g = messhaken, tm = g.textures;
    const looks = tm.getTextureKeys().filter((k) => k.startsWith("wolf~"));
    const mb = looks.reduce((s, k) => s + tm.get(k).source.reduce((t, q) => t + q.width * q.height * 4, 0), 0) / 1048576;
    return { js: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : null, looks: looks.length, mb };
  })()`);
  console.log(`  Speicher: JS ${sp.js === null ? "-" : sp.js.toFixed(0) + " MB"}, ${sp.looks} Look-Texturen im Laden mit ${sp.mb.toFixed(0)} MB Bildpunkten`);
} finally {
  await cdp("Emulation.setCPUThrottlingRate", { rate: 1 }).catch(() => {});
  schliessen();
}
