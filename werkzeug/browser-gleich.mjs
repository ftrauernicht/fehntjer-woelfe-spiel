#!/usr/bin/env node
/**
 * BROWSER-GLEICH - rechnen Chromium, Firefox und WebKit dasselbe Spiel,
 * und taugt ein Spielstand zum Neu-Synchronisieren zwischen ihnen?
 *
 * Aufruf (eigener Entwicklungsserver, Playwright ausserhalb des Repos):
 *   SPIEL_URL=http://localhost:5194/ PLAYWRIGHT_PFAD=<ordner mit node_modules/playwright> \
 *     node werkzeug/browser-gleich.mjs [probe wieke ... | alle]
 *        [--engines chromium,firefox,webkit,chrome] [--persona durchkommer]
 *        [--alle 60] [--ohne-stand] [--wiederholen 5] [--aus ergebnis.json]
 *        [--staende <ordner>]   die gesicherten Staende als <level>-<engine>.json ablegen
 *
 * Vorarbeit fuer Online-Koop im Eingabe-Gleichlauf (ADR 0058, Stufe C1).
 * Dort schickt jedes Geraet nur seine Tasten je Bild, und jedes rechnet das
 * Spiel selbst. Das traegt nur, wenn alle Engines aus denselben Tasten Bit
 * fuer Bit dasselbe rechnen, und wenn ein Stand, den der Gastgeber schickt,
 * beim Gast denselben Lauf fortsetzt.
 *
 * JE LEVEL UND ENGINE ZWEI LAEUFE:
 *
 *   1. GLEICHLAUF. Der Weg aus dem Lerner-Archiv (Zielweg, sonst Weg zum
 *      Bestwert; probe/<level>-archiv-<persona>.json), fuer ein Koop-Level die
 *      feste Folge zu zweit (probe/<level>-zuzweit.json), vom Levelanfang, so wie
 *      `lerner.mjs --bestweg` ihn spielt: `botFolge` mit Startwert und
 *      Startkachel, ohne Zeichnen, Pruefsumme (`zustandsPruefsumme`) alle
 *      `--alle` Bilder. Dazu der Fingerabdruck der eingebauten Mathematik wie
 *      in gleichlauf-browser.mjs.
 *   2. STAND (abschaltbar mit --ohne-stand). Derselbe Weg bis zur Mitte
 *      (ein Vielfaches von `--alle`). Dort wird der VOLLE Spielstand
 *      gesichert (`standSichern`, JSON) und gemessen: Zeit fuer Sichern,
 *      JSON.stringify, Groesse. Dann laedt jede Engine den Stand der ERSTEN
 *      Engine (`standLaden`, Zeit fuer JSON.parse und Laden) und spielt den
 *      Rest der Folge. Gleich heisst: dieselben Pruefsummen wie Lauf 1 der
 *      ersten Engine ab der Mitte und derselbe volle Stand in der Mitte.
 *      Der volle Stand ist strenger als die Pruefsumme: Er enthaelt auch
 *      Sprungpuffer, Kojotenzeit, Reihenfolge der Koerper (spielstand.ts).
 *
 * WARUM PLAYWRIGHT HIER, ABER NICHT IM REPO:
 *   gleichlauf-browser.mjs misst Chrome und Firefox ohne Paket (CDP und
 *   WebDriver BiDi). WebKit laesst sich unter Windows nur ueber Playwrights
 *   eigenen Build steuern. Das Paket samt drei Browsern ist mehrere hundert
 *   MB gross und wird nur fuer diese Messung gebraucht. Darum liegt es
 *   ausserhalb des Repos (PLAYWRIGHT_PFAD oder `--playwright <ordner>`;
 *   Ordner, in dem `npm i playwright` lief), und das Werkzeug sagt, wie man
 *   es holt, wenn es fehlt. Fuer die CI (Stufe C5) ist das neu zu bewerten.
 *
 * ENGINES:
 *   chromium  Playwrights Chromium (Blink, V8)
 *   chrome    das installierte Google Chrome ueber Playwright (channel)
 *   firefox   Playwrights Firefox (Gecko, SpiderMonkey)
 *   webkit    Playwrights WebKit (JavaScriptCore). Unter Windows ist das
 *             NICHT Safari: gleiche JS-Engine, aber andere Systembibliothek
 *             fuer Math.*, und kein Apple-Silicon. Safari selbst siehe
 *             gleichlauf-browser.mjs (--zeigen) und das Wissensblatt.
 *   Jede Engine startet kopflos mit einem frischen, leeren Profil, das
 *   Playwright anlegt und wieder loescht. Kein Profil des Eigentuemers.
 *
 * Ergebnis: GLEICH, wenn alle Engines je Level dieselben Pruefsummen, dieselbe
 * Endsumme und (mit Stand) denselben Stand haben. Exit 1 sonst.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { brotliCompressSync, deflateRawSync, gzipSync } from "node:zlib";
import { folgenAufloesen } from "./lern-level.mjs";

const ARG = process.argv.slice(2);
const MIT_WERT = new Set(["--engines", "--persona", "--alle", "--wiederholen", "--aus", "--playwright", "--staende"]);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const FREI = ARG.filter((a, i) => !a.startsWith("--") && !MIT_WERT.has(ARG[i - 1]));
const ALLE_LEVEL = ["probe", "wieke", "dorf", "gallimarkt", "hafen", "meer", "bosseln", "moor", "schleuse", "wallhecken", "muehle"];
const LEVEL = !FREI.length || FREI.includes("alle") ? ALLE_LEVEL : FREI;
const ENGINES = schalter("--engines", "chromium,firefox,webkit").split(",");
const PERSONA = schalter("--persona", "durchkommer");
const PRUEF_ALLE = Number(schalter("--alle", 60));
const WIEDERHOLEN = Math.max(1, Number(schalter("--wiederholen", 5)));
const MIT_STAND = !ARG.includes("--ohne-stand");
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";

// ------------------------------------------------------------ Playwright --

async function playwrightLaden() {
  const ordner = schalter("--playwright", process.env.PLAYWRIGHT_PFAD ?? "");
  try {
    if (ordner) return createRequire(join(ordner, "package.json"))("playwright");
    return await import("playwright");
  } catch {
    console.error(`Playwright nicht gefunden${ordner ? ` in ${ordner}` : ""}. Ausserhalb des Repos holen:
  mkdir <ordner> && cd <ordner> && npm init -y && npm i playwright
  npx playwright install chromium firefox webkit
dann PLAYWRIGHT_PFAD=<ordner> setzen.`);
    process.exit(2);
  }
}

// ----------------------------------------------------------------- Folge --

/**
 * Zielweg, sonst Weg zum Bestwert - wie lerner.mjs --bestweg und
 * gleichlauf-browser.mjs. Ein Koop-Level hat kein Archiv, sondern eine feste
 * Folge fuer beide Spieler (probe/<level>-zuzweit.json, ADR 0053); sie laeuft
 * wie in folge-zuzweit.mjs --pruefen: mit ?spieler=2, ohne Einsetzen, ein
 * Sturz bricht nicht ab.
 */
function auftrag(level) {
  const datei = new URL(`../probe/${level}-archiv-${PERSONA}.json`, import.meta.url);
  const zuzweit = new URL(`../probe/${level}-zuzweit.json`, import.meta.url);
  if (!existsSync(datei) && existsSync(zuzweit)) {
    const z = JSON.parse(readFileSync(zuzweit, "utf8"));
    return { level, folge: z.folge, startwert: z.startwert ?? 7, startKachel: null, persona: PERSONA,
             spieler: z.spieler ?? 2, abbrechenBeiTod: false, was: "feste Folge zu zweit",
             erwartet: z.ergebnis?.endPruefsumme ?? null };
  }
  const a = folgenAufloesen(JSON.parse(readFileSync(datei, "utf8")));
  const folge = a.ziel?.folge ?? (a.bestwert ? a.zellen[a.bestwert.zelle]?.folge : null);
  if (!folge) throw new Error(`${level}: kein Weg im Archiv`);
  return { level, folge, startwert: a.startwert ?? 7, startKachel: a.startKachel ?? null,
           persona: PERSONA, spieler: 1, abbrechenBeiTod: true,
           was: a.ziel ? "Zielweg" : "Weg zum Bestwert", erwartet: null };
}

const laenge = (f) => f.reduce((s, a) => s + a.n, 0);
/** Die Folge an Bild `bei` teilen: [die ersten `bei` Bilder, der Rest]. */
function teilen(folge, bei) {
  const vorn = [], hinten = [];
  let n = bei;
  for (const a of folge) {
    if (n >= a.n) { vorn.push({ ...a }); n -= a.n; continue; }
    if (n > 0) { vorn.push({ t: a.t, n }); hinten.push({ t: a.t, n: a.n - n }); n = 0; continue; }
    hinten.push({ ...a });
  }
  return [vorn, hinten];
}

// ------------------------------------------------- in der Seite: Lauf 1 --

/** Gleichlauf: Fingerabdruck und der ganze Weg mit Pruefsummen. Laeuft im Browser. */
async function gleichlaufInSeite({ a, pruefAlle }) {
  const g = globalThis.gleichRechnen;
  const finger = {};
  let s = 12345;
  const z = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (const [name, args] of [["sin", () => [(z() - 0.5) * 20]], ["cos", () => [(z() - 0.5) * 20]],
    ["atan2", () => [(z() - 0.5) * 2000, (z() - 0.5) * 2000]], ["acos", () => [z() * 2 - 1]],
    ["asin", () => [z() * 2 - 1]], ["atan", () => [(z() - 0.5) * 8]],
    ["hypot", () => [(z() - 0.5) * 2000, (z() - 0.5) * 2000]]]) {
    let anders = 0;
    for (let i = 0; i < 20000; i++) { const x = args(); if (!Object.is(Math[name](...x), g[name](...x))) anders++; }
    finger[name] = anders;
  }
  const vorher = { ...g.zaehler };
  const sz = globalThis.messhaken.scene.getScene("probe");
  const t0 = performance.now();
  const e = await sz.botFolge(a.startKachel, a.folge, { startwert: a.startwert, persona: a.persona,
    verwundbar: true, abbrechenBeiTod: a.abbrechenBeiTod, pruefAlle });
  const ms = performance.now() - t0;
  const aufrufe = {};
  for (const k of Object.keys(g.zaehler)) aufrufe[k] = g.zaehler[k] - vorher[k];
  return { browser: navigator.userAgent, ende: e.ende, bilder: e.bilder, x: e.x,
    endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen ?? [],
    ereignisse: JSON.stringify(e.ereignisse), warnungen: e.warnungen ?? [], aufrufe, finger,
    msJeBild: ms / Math.max(1, e.bilder) };
}

// ------------------------------------------------- in der Seite: Lauf 2 --

/**
 * Bis Bild `bei` spielen, dort sichern (im Takt, synchron, damit kein freies
 * Bild der Browserschleife dazwischenkommt), Zeiten messen.
 */
async function sichernInSeite({ a, vorn, bei, wiederholen }) {
  const sz = globalThis.messhaken.scene.getScene("probe");
  let raus = null;
  const e = await sz.botFolge(a.startKachel, vorn, { startwert: a.startwert, persona: a.persona,
    verwundbar: true, abbrechenBeiTod: a.abbrechenBeiTod,
    beiZelle: (bild) => {
      if (bild !== bei) return;
      const sichern = [], text = [];
      let json = "";
      for (let i = 0; i < wiederholen; i++) {
        const t0 = performance.now();
        const st = sz.standSichern();
        const t1 = performance.now();
        json = JSON.stringify(st);
        const t2 = performance.now();
        sichern.push(t1 - t0); text.push(t2 - t1);
      }
      const summe = [];
      for (let i = 0; i < wiederholen; i++) {
        const t0 = performance.now();
        sz.zustandsPruefsumme();
        summe.push(performance.now() - t0);
      }
      raus = { json, sichern, text, summe, pruefsumme: sz.zustandsPruefsumme() };
    } });
  if (!raus) throw new Error(`Bild ${bei} nicht erreicht: ${e.ende} nach ${e.bilder}`);
  return raus;
}

/**
 * Einen fremden Stand laden (mehrmals, gemessen) und von dort den Rest der
 * Folge spielen. Laden und Losspielen stehen im selben synchronen Abschnitt:
 * `botFolge` legt die Browserschleife schlafen, bevor sie wieder rechnen kann.
 */
async function ladenInSeite({ a, json, hinten, pruefAlle, wiederholen }) {
  const sz = globalThis.messhaken.scene.getScene("probe");
  const lesen = [], laden = [];
  let pruefsummeNachLaden = "";
  let lauf = null;
  for (let i = 0; i < wiederholen; i++) {
    const t0 = performance.now();
    const st = JSON.parse(json);
    const t1 = performance.now();
    sz.standLaden(st);
    const t2 = performance.now();
    lesen.push(t1 - t0); laden.push(t2 - t1);
    pruefsummeNachLaden = sz.zustandsPruefsumme();
    if (i === wiederholen - 1)
      lauf = sz.botFolge(null, hinten, { persona: a.persona, verwundbar: true, abbrechenBeiTod: a.abbrechenBeiTod,
        buchWeiter: true, vorlauf: 0, pruefAlle });
  }
  const e = await lauf;
  return { lesen, laden, pruefsummeNachLaden, ende: e.ende, bilder: e.bilder,
           endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen ?? [] };
}

// ----------------------------------------------------------------- Ablauf --

const pw = await playwrightLaden();
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const median = (xs) => { const s = [...xs].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
const kurz = (s) => createHash("sha256").update(s).digest("hex").slice(0, 12);
const OHNE_BILD = () => { const g = globalThis.messhaken, nichts = () => {};
  g.scene.render = nichts; g.renderer.preRender = nichts; g.renderer.postRender = nichts; };

async function engineStarten(name) {
  if (name === "chrome") return pw.chromium.launch({ channel: "chrome", headless: true });
  if (!pw[name]) throw new Error(`Unbekannte Engine ${name}`);
  return pw[name].launch({ headless: true });
}

async function seiteOeffnen(browser, level, spieler = 1) {
  const kontext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const seite = await kontext.newPage();
  const fehler = [];
  seite.on("pageerror", (f) => fehler.push(String(f.message ?? f)));
  const u = new URL(SPIEL_URL);
  u.searchParams.set("level", level);
  if (spieler > 1) u.searchParams.set("spieler", String(spieler));
  await seite.goto(u.href, { waitUntil: "load", timeout: 120_000 });
  await seite.waitForFunction(() => {
    const g = globalThis.messhaken, s = g && g.scene.getScene("probe");
    return !!(s && s.wolf && typeof s.botFolge === "function" && globalThis.gleichRechnen);
  }, null, { timeout: 120_000, polling: 250 });
  await seite.evaluate(OHNE_BILD);
  return { seite, kontext, fehler };
}

const auftraege = Object.fromEntries(LEVEL.map((l) => [l, auftrag(l)]));
const ergebnisse = {};   // level -> engine -> { lauf, stand }
const referenzStand = {}; // level -> { json, bei }
const staende = {};       // level -> engine -> JSON des eigenen Stands

/**
 * WO ZWEI STAENDE SICH UNTERSCHEIDEN, als Pfade. Ein Unterschied ist
 * bekannt und harmlos: `koerper.angle`. Phasers `Body.update` legt dort
 * `Math.atan2(vy, vx)` mit dem EINGEBAUTEN atan2 ab; weder Phaser noch das
 * Spiel lesen es (wissen/2026-12-24-gleiches-rechnen.md, "Phaser-Arcade
 * intern"). Der Stand sichert es nur, weil er alle einfachen Koerperfelder
 * sichert. Es wird getrennt gezaehlt, damit jeder andere Unterschied auffaellt.
 * Seit ADR 0058 (Stufe C2) laesst der Stand das Feld aus (spielstand.ts,
 * `KOERPER_UNGELESEN`); die Zaehlung bleibt fuer aeltere Staende und ist sonst 0.
 */
function standUnterschiede(ja, jb) {
  const aus = [];
  const gehen = (x, y, pfad) => {
    if (aus.length > 50) return;
    if (x && y && typeof x === "object" && typeof y === "object") {
      const kx = Object.keys(x), ky = Object.keys(y);
      if (kx.join() !== ky.join()) aus.push(`${pfad} (Schluessel)`);
      for (const k of kx) if (k in y) gehen(x[k], y[k], `${pfad}.${k}`);
    } else if (!Object.is(x, y)) aus.push(pfad);
  };
  gehen(JSON.parse(ja), JSON.parse(jb), "");
  const winkel = aus.filter((p) => /\.koerper\.angle$/.test(p));
  return { winkel: winkel.length, sonst: aus.filter((p) => !winkel.includes(p)) };
}

for (const name of ENGINES) {
  const browser = await engineStarten(name);
  const fassung = browser.version();
  try {
    for (const level of LEVEL) {
      const a = auftraege[level];
      const r = (ergebnisse[level] ??= {})[name] = { fassung };
      let s = await seiteOeffnen(browser, level, a.spieler);
      try {
        r.lauf = await s.seite.evaluate(gleichlaufInSeite, { a, pruefAlle: PRUEF_ALLE });
        const L = r.lauf;
        console.log(`${name.padEnd(8)} ${level.padEnd(11)} ${L.ende} nach ${L.bilder} Bildern, x ${L.x}, `
          + `${L.pruefsummen.length} Summen, Ende ${L.endPruefsumme}, ${L.msJeBild.toFixed(2)} ms/Bild`);
        if (a.erwartet && a.erwartet !== L.endPruefsumme) {
          r.lauf.erwartetVerfehlt = a.erwartet;
          console.log(`         ANDERS ALS DIE DATEI: dort Ende ${a.erwartet}`);
        }
        if (MIT_STAND) {
          const bei = Math.floor(laenge(a.folge) / 2 / PRUEF_ALLE) * PRUEF_ALLE;
          const [vorn, hinten] = teilen(a.folge, bei);
          // Frische Seite: Lauf 1 soll nichts in Lauf 2 hineintragen.
          await s.kontext.close(); s = await seiteOeffnen(browser, level, a.spieler);
          const gesichert = await s.seite.evaluate(sichernInSeite,
            { a, vorn, bei, wiederholen: WIEDERHOLEN });
          referenzStand[level] ??= { json: gesichert.json, bei, von: name };
          const ref = referenzStand[level];
          await s.kontext.close(); s = await seiteOeffnen(browser, level, a.spieler);
          const geladen = await s.seite.evaluate(ladenInSeite,
            { a, json: ref.json, hinten, pruefAlle: PRUEF_ALLE, wiederholen: WIEDERHOLEN });
          const roh = Buffer.from(gesichert.json);
          (staende[level] ??= {})[name] = gesichert.json;
          if (ARG.includes("--staende")) writeFileSync(join(schalter("--staende"), `${level}-${name}.json`), gesichert.json);
          r.stand = {
            bei, von: ref.von, eigenerStand: kurz(gesichert.json), pruefsummeBeiSichern: gesichert.pruefsumme,
            bytes: roh.length, deflate: deflateRawSync(roh).length, gzip: gzipSync(roh).length,
            brotli: brotliCompressSync(roh).length,
            msSichern: median(gesichert.sichern), msText: median(gesichert.text),
            msPruefsumme: median(gesichert.summe),
            msLesen: median(geladen.lesen), msLaden: median(geladen.laden),
            pruefsummeNachLaden: geladen.pruefsummeNachLaden,
            weiter: { ende: geladen.ende, bilder: geladen.bilder, endPruefsumme: geladen.endPruefsumme,
                      pruefsummen: geladen.pruefsummen },
          };
          const S = r.stand;
          console.log(`         Stand bei Bild ${bei}: ${(S.bytes / 1024).toFixed(0)} KB JSON `
            + `(deflate ${(S.deflate / 1024).toFixed(0)} KB, brotli ${(S.brotli / 1024).toFixed(0)} KB), `
            + `sichern ${S.msSichern.toFixed(1)} ms + stringify ${S.msText.toFixed(1)} ms, `
            + `parse ${S.msLesen.toFixed(1)} ms + laden ${S.msLaden.toFixed(1)} ms, `
            + `Pruefsumme ${S.msPruefsumme.toFixed(2)} ms; `
            + `${S.pruefsummeNachLaden === S.pruefsummeBeiSichern ? "" : "NACH LADEN ANDERE SUMME; "}`
            + `Stand ${S.eigenerStand}, weiter ab ${S.von}-Stand: ${S.weiter.ende}, Ende ${S.weiter.endPruefsumme}`);
        }
        if (s.fehler.length) { r.seitenfehler = s.fehler; console.log(`         SEITENFEHLER: ${s.fehler.join(" | ")}`); }
      } finally { await s.kontext.close().catch(() => {}); }
    }
  } finally { await browser.close(); await schlaf(500); }
}

// -------------------------------------------------------------- Vergleich --

console.log("\nFINGERABDRUCK - von 20 000 festen Eingaben liefert Math.* ein anderes Bit als gleich-rechnen:");
for (const name of ENGINES) {
  const r = Object.values(ergebnisse).map((e) => e[name]).find((x) => x?.lauf);
  if (!r) continue;
  console.log(`  ${name.padEnd(8)} ${Object.entries(r.lauf.finger).map(([k, n]) => `${k} ${n}`).join(", ")}`);
  console.log(`           ${r.fassung} - ${r.lauf.browser}`);
}

let alleGleich = true;
console.log("\nVERGLEICH je Level (erste Engine ist die Referenz):");
for (const [level, je] of Object.entries(ergebnisse)) {
  const [erster, ...rest] = Object.keys(je);
  const A = je[erster];
  const zeilen = [];
  for (const n of rest) {
    const B = je[n];
    const i = A.lauf.pruefsummen.findIndex((s, k) => s !== B.lauf.pruefsummen[k]);
    const anders = i >= 0 || A.lauf.endPruefsumme !== B.lauf.endPruefsumme
      || A.lauf.pruefsummen.length !== B.lauf.pruefsummen.length || A.lauf.ereignisse !== B.lauf.ereignisse;
    if (A.lauf.erwartetVerfehlt || B.lauf.erwartetVerfehlt) alleGleich = false;
    if (anders) {
      alleGleich = false;
      zeilen.push(`${n}: VERSCHIEDEN ab Bild ${i >= 0 ? (i + 1) * PRUEF_ALLE : "Ende"} `
        + `(${erster} ${A.lauf.ende}/${A.lauf.bilder}, ${n} ${B.lauf.ende}/${B.lauf.bilder})`);
    } else zeilen.push(`${n}: gleich`);
    if (MIT_STAND && A.stand && B.stand) {
      const ab = A.stand.bei / PRUEF_ALLE;
      const soll = A.lauf.pruefsummen.slice(ab);
      const ist = B.stand.weiter.pruefsummen;
      const j = soll.findIndex((s, k) => s !== ist[k]);
      const u = standUnterschiede(staende[level][erster], staende[level][n]);
      B.stand.unterschiede = u;
      const standGleich = !u.sonst.length;
      const weiterGleich = j < 0 && soll.length === ist.length && B.stand.weiter.endPruefsumme === A.lauf.endPruefsumme;
      if (!standGleich || !weiterGleich) alleGleich = false;
      const standText = u.sonst.length ? `VERSCHIEDEN in ${u.sonst.slice(0, 5).join(", ")}${u.sonst.length > 5 ? " ..." : ""}`
        : u.winkel ? `gleich bis auf ${u.winkel}x koerper.angle (eingebautes atan2, ungelesen)` : "gleich";
      zeilen.push(`  Stand bei ${A.stand.bei}: ${standText}; `
        + `${erster}-Stand geladen und weiter: ${weiterGleich ? "gleich" : `VERSCHIEDEN ab Bild ${A.stand.bei + (j + 1) * PRUEF_ALLE}`}`);
    }
  }
  if (MIT_STAND && A.stand) {
    const ab = A.stand.bei / PRUEF_ALLE;
    const ok = A.stand.weiter.pruefsummen.every((s, k) => s === A.lauf.pruefsummen[ab + k])
      && A.stand.weiter.endPruefsumme === A.lauf.endPruefsumme;
    if (!ok) alleGleich = false;
    zeilen.unshift(`${erster} (Referenz): eigener Stand geladen und weiter ${ok ? "gleich" : "VERSCHIEDEN"}`);
  }
  console.log(`  ${level} (${A.lauf.pruefsummen.length} Summen, Ende ${A.lauf.endPruefsumme}, ${auftraege[level].was})`);
  for (const z of zeilen) console.log(`    ${z}`);
}
if (ARG.includes("--aus")) writeFileSync(schalter("--aus"), JSON.stringify(ergebnisse, null, 1));
console.log(alleGleich ? "\nGLEICH: alle Engines rechnen Bit fuer Bit dasselbe Spiel."
  : "\nVERSCHIEDEN - siehe oben.");
process.exit(alleGleich ? 0 : 1);
