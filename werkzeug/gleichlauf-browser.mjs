#!/usr/bin/env node
/**
 * GLEICHLAUF UEBER BROWSERGRENZEN - rechnen zwei Browser dasselbe Spiel?
 *
 * Aufruf (Entwicklungsserver mit eigenem Port):
 *   SPIEL_URL=http://localhost:5214/ node werkzeug/gleichlauf-browser.mjs
 *        [probe wieke ... | alle] [--persona durchkommer] [--alle 60]
 *        [--browser chrome,firefox] [--port 9843] [--aus ergebnis.json]
 *
 * Fuer Online-Zusammenspiel im Gleichschritt (Lockstep) schickt jeder nur
 * seine Tasten, und jeder Browser rechnet das Spiel selbst. Das geht nur,
 * wenn alle aus denselben Tasten Bit fuer Bit dasselbe rechnen. Hier wird
 * genau das gemessen:
 *
 *   1. Je Level die feste Tastenfolge aus dem Lerner-Archiv (Zielweg, sonst
 *      Weg zum Bestwert; probe/<level>-archiv-<persona>.json), Startwert dazu.
 *   2. In jedem Browser abspielen, wie `lerner.mjs --bestweg` es tut, mit der
 *      Pruefsumme des ganzen Spielstands alle `--alle` Bilder.
 *   3. Die Folgen der Pruefsummen vergleichen. Die erste abweichende Summe
 *      sagt, ab welchem Bild zwei Browser auseinanderlaufen.
 *
 * Dazu ein FINGERABDRUCK der eingebauten Mathematik: Wie oft liefert der
 * Browser fuer 20 000 feste Eingaben bei Math.sin/cos/atan2/... ein anderes
 * Bit als src/logik/gleich-rechnen.ts? Das zeigt, warum der Ersatz noetig ist,
 * und die Zaehler zeigen, wie oft ein Lauf ihn wirklich durchlaeuft.
 *
 * BROWSER:
 *   chrome   mit werkzeug/mess-chrome.mjs (CDP), kopflos, frisches Profil.
 *   firefox  kopflos, frisches Profil in %TEMP%, gesteuert ueber WebDriver
 *            BiDi (eingebaut seit Firefox 129, `--remote-debugging-port`).
 *            Ein vorhandenes Browserprofil wird nie benutzt: --profile zeigt
 *            auf einen eigenen leeren Ordner, --no-remote trennt ihn von
 *            einem offenen Firefox.
 *   safari   nicht automatisch (kein Windows). So geht es auf einem Mac:
 *            Entwicklungsserver mit --host starten, in Safari die Seite
 *            `http://<rechner>:<port>/?level=<level>` oeffnen und in der
 *            Webinformationen-Konsole AUSDRUCK (unten, `--zeigen` gibt ihn
 *            fertig aus) einfuegen; das Ergebnis ist dasselbe JSON wie hier.
 *            Oder safaridriver (WebDriver klassisch, executeAsyncScript).
 *
 * Ergebnis: GLEICH, wenn alle Browser je Level dieselben Pruefsummen haben.
 * Exit 1 sonst.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { messChrome, OHNE_BILD } from "./mess-chrome.mjs";
import { messFirefox } from "./mess-firefox.mjs";
import { folgenAufloesen } from "./lern-level.mjs";

const ARG = process.argv.slice(2);
const MIT_WERT = new Set(["--persona", "--alle", "--browser", "--port", "--aus"]);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const FREI = ARG.filter((a, i) => !a.startsWith("--") && !MIT_WERT.has(ARG[i - 1]));
const ALLE_LEVEL = ["probe", "wieke", "dorf", "gallimarkt", "hafen"];
const LEVEL = !FREI.length || FREI.includes("alle") ? ALLE_LEVEL : FREI;
const PERSONA = schalter("--persona", "durchkommer");
const PRUEF_ALLE = Number(schalter("--alle", 60));
const BROWSER = schalter("--browser", "chrome,firefox").split(",");
const PORT = Number(schalter("--port", 9843));
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/** Zielweg, sonst Weg zum Bestwert - wie stand-treue.mjs. */
function auftrag(level) {
  const datei = new URL(`../probe/${level}-archiv-${PERSONA}.json`, import.meta.url);
  const a = folgenAufloesen(JSON.parse(readFileSync(datei, "utf8")));
  const folge = a.ziel?.folge ?? (a.bestwert ? a.zellen[a.bestwert.zelle]?.folge : null);
  if (!folge) throw new Error(`${level}: kein Weg im Archiv`);
  return { folge, startwert: a.startwert ?? 7, startKachel: a.startKachel ?? null, persona: PERSONA,
           was: a.ziel ? "Zielweg" : "Weg zum Bestwert" };
}

/**
 * Was in der Seite laeuft. Ein Ausdruck, der ein Promise auf einen
 * JSON-Text liefert - so kommt er durch CDP, BiDi und eine Konsole gleich.
 */
function ausdruck(a) {
  return `(async () => {
  const g = globalThis.gleichRechnen;   // das Modul des Spiels (src/spiel/gleich-physik.ts)
  // Fingerabdruck: feste Eingaben, eingebautes Math gegen den Ersatz.
  const finger = {};
  let s = 12345;
  const z = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (const [name, args] of [["sin", () => [(z() - 0.5) * 20]], ["cos", () => [(z() - 0.5) * 20]],
      ["atan2", () => [(z() - 0.5) * 2000, (z() - 0.5) * 2000]], ["acos", () => [z() * 2 - 1]],
      ["asin", () => [z() * 2 - 1]], ["atan", () => [(z() - 0.5) * 8]], ["hypot", () => [(z() - 0.5) * 2000, (z() - 0.5) * 2000]]]) {
    let anders = 0;
    for (let i = 0; i < 20000; i++) { const x = args(); if (!Object.is(Math[name](...x), g[name](...x))) anders++; }
    finger[name] = anders;
  }
  const vorher = { ...g.zaehler };
  const sz = globalThis.messhaken.scene.getScene("probe");
  const e = await sz.botFolge(${JSON.stringify(a.startKachel)}, ${JSON.stringify(a.folge)}, {
    startwert: ${a.startwert}, persona: ${JSON.stringify(a.persona)}, verwundbar: true,
    abbrechenBeiTod: true, pruefAlle: ${PRUEF_ALLE} });
  const aufrufe = {};
  for (const k of Object.keys(g.zaehler)) aufrufe[k] = g.zaehler[k] - vorher[k];
  return JSON.stringify({ browser: navigator.userAgent, ende: e.ende, bilder: e.bilder, x: e.x,
    endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen ?? [], ereignisse: e.ereignisse.length,
    warnungen: e.warnungen ?? [], aufrufe, finger });
})()`;
}

// ------------------------------------------------------------- Ablauf --

if (ARG.includes("--zeigen")) { console.log(ausdruck(auftrag(LEVEL[0]))); process.exit(0); }

const ergebnisse = {};   // level -> browser -> Ergebnis
for (const [bi, b] of BROWSER.entries()) {
  for (const level of LEVEL) {
    const a = auftrag(level);
    const port = PORT + bi;
    const br = b === "firefox" ? await messFirefox({ url: SPIEL_URL, level, port })
      : await messChrome({ url: SPIEL_URL, level, port });
    try {
      await br.werten(OHNE_BILD);
      const r = JSON.parse(await br.werten(ausdruck(a), 900_000));
      r.was = a.was;
      (ergebnisse[level] ??= {})[b] = r;
      const kurz = Object.entries(r.aufrufe).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(", ");
      console.log(`${b.padEnd(8)} ${level.padEnd(11)} ${r.ende} nach ${r.bilder} Bildern, x ${r.x}, `
        + `${r.pruefsummen.length} Summen, Ende ${r.endPruefsumme}; gerufen: ${kurz || "nichts"}`);
    } finally { br.schliessen(); await schlaf(1500); }
  }
}

console.log("\nFINGERABDRUCK - von 20 000 festen Eingaben liefert Math.* ein anderes Bit als gleich-rechnen:");
for (const b of BROWSER) {
  const r = Object.values(ergebnisse).map((e) => e[b]).find(Boolean);
  if (!r) continue;
  console.log(`  ${b.padEnd(8)} ${Object.entries(r.finger).map(([k, n]) => `${k} ${n}`).join(", ")}`);
  console.log(`           ${r.browser}`);
}

let alleGleich = true;
console.log("\nVERGLEICH je Level:");
for (const [level, je] of Object.entries(ergebnisse)) {
  const namen = Object.keys(je);
  const [erster, ...rest] = namen;
  const a = je[erster];
  let zeile = "GLEICH";
  for (const n of rest) {
    const b = je[n];
    const i = a.pruefsummen.findIndex((s, k) => s !== b.pruefsummen[k]);
    if (i >= 0 || a.endPruefsumme !== b.endPruefsumme || a.pruefsummen.length !== b.pruefsummen.length) {
      alleGleich = false;
      zeile = `VERSCHIEDEN: ${erster} und ${n} ab Bild ${i >= 0 ? (i + 1) * PRUEF_ALLE : "Ende"}`
        + ` (${erster} ${a.ende}/${a.bilder}, ${n} ${b.ende}/${b.bilder})`;
    }
  }
  console.log(`  ${level.padEnd(11)} ${zeile}  (${namen.join(" = ")}, ${a.pruefsummen.length} Summen, Ende ${a.endPruefsumme})`);
}
if (ARG.includes("--aus")) writeFileSync(schalter("--aus"), JSON.stringify(ergebnisse, null, 1));
console.log(alleGleich ? "\nGLEICH: alle Browser rechnen Bit fuer Bit dasselbe Spiel."
  : "\nVERSCHIEDEN - siehe oben.");
process.exit(alleGleich ? 0 : 1);
