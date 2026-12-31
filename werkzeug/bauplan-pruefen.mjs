#!/usr/bin/env node
/**
 * DER GLEICHHEITSBEWEIS - jedes eingebaute Level als Bauplan (ADR 0094).
 *
 * Aufruf:
 *   node werkzeug/bauplan-pruefen.mjs [--schreiben]
 *   SPIEL_URL=http://localhost:5342/ node werkzeug/bauplan-pruefen.mjs --browser [--port 9274] [--kurz]
 *
 * Ein Level aus dem Levelmaker kommt als Bauplan (src/logik/bauplan.ts) ins
 * Spiel, nicht als Modul. Damit beide Wege dasselbe Spiel sind, wandelt dieses
 * Werkzeug jedes eingebaute Level um und vergleicht:
 *
 *   ohne Schalter  Bauplan -> JSON -> strenger Leser: Wert fuer Wert gleich dem
 *                  Modul und dieselbe Pruefsumme (levelPruefsumme). Eine Tabelle.
 *   --schreiben    dazu ausgabe/bauplaene/<level>.json (fuer ?bauplan=<level>
 *                  im Entwicklungsserver, werkzeug/debug-schnittstelle.mjs)
 *   --browser      die Bestwege ueber die Pruefseite (src/pruefen.html), wie der
 *                  Pruefer der Bestenliste sie nachspielt: einmal mit dem Modul,
 *                  einmal mit dem Bauplan (`__pruefseite.nachspielen(lauf, bauplan)`).
 *                  Ende, Bilder, Rang, Baelle und End-Pruefsumme muessen gleich
 *                  sein, und jeder Weg, der mit dem Modul das Tor erreicht, muss
 *                  es auch mit dem Bauplan. Dazu Gegenproben: ein kaputter Bauplan,
 *                  ein Lauf, der zu einem anderen Level gehoert, und ein Lauf in
 *                  einem Level, das in keiner Liste steht (wie aus dem Levelmaker).
 *                  `--kurz`: nur probe/durchkommer und schleuse zu zweit.
 *
 * Exit 0 gruen, 1 rot.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { bauplanAusLevel, bauplanLesen } from "../src/logik/bauplan.ts";
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import { kleinerBauplan } from "./bauplan-beispiele.mjs";

const schalter = (n, vor) => { const i = process.argv.indexOf(n); return i < 0 ? vor : (process.argv[i + 1] ?? vor); };
const BROWSER = process.argv.includes("--browser"), SCHREIBEN = process.argv.includes("--schreiben"), KURZ = process.argv.includes("--kurz");
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const kopie = (v) => JSON.parse(JSON.stringify(v));

// --- 1. Umwandeln und vergleichen
console.log("Eingebaute Level als Bauplan (JSON und strenger Leser):");
console.log("  Level           Zeichen  Modul     Bauplan   gleich");
const plaene = new Map();
for (const e of ALLE_LEVEL) {
  const b = bauplanAusLevel(e), text = JSON.stringify(b);
  const r = bauplanLesen(text, { herkunft: "eingebaut" });
  const modul = levelPruefsumme(e.daten);
  const gleich = r.ok && r.pruefsumme === modul && isDeepStrictEqual(kopie(r.bauplan.level), kopie(Object.fromEntries(Object.entries(e.daten))));
  if (!gleich) rot++;
  console.log(`  ${e.name.padEnd(15)} ${String(text.length).padStart(7)}  ${modul}  ${r.ok ? r.pruefsumme : "abgelehnt"}  ${gleich ? "ja" : "NEIN"}`
    + `${r.ok ? "" : ` - ${JSON.stringify(r.fehler.slice(0, 3))}`}`);
  plaene.set(e.name, b);
}
if (SCHREIBEN) {
  const ordner = new URL("../ausgabe/bauplaene/", import.meta.url);
  mkdirSync(ordner, { recursive: true });
  for (const [name, b] of plaene) writeFileSync(new URL(`${name}.json`, ordner), `${JSON.stringify(b, null, 1)}\n`);
  console.log(`  ${plaene.size} Bauplaene nach ausgabe/bauplaene/ geschrieben`);
}

// --- 2. Bestwege ueber die Pruefseite
if (BROWSER) {
  const { laufAusArchiv, laufAusZuzweit } = await import("./bestenliste-laeufe.mjs");
  const { chromiumStarten } = await import("../server/pruefer/chromium.mjs");
  const seite = `${process.env.SPIEL_URL ?? "http://localhost:5342/"}pruefen.html`;
  const laeufe = KURZ
    ? [["probe", "durchkommer"], ["schleuse", "zuzweit"]]
    : [...["probe", "wieke", "dorf", "gallimarkt", "hafen", "meer", "bosseln", "moor"].flatMap((l) => [[l, "durchkommer"], [l, "sammler"]]),
       ["schleuse", "zuzweit"], ["wallhecken", "zuzweit"], ["muehle", "zuzweit"]];
  // koop-probe fehlt mit Absicht: eine Testbuehne ohne Liste, fuer die die Pruefseite schon ohne Bauplan keinen Lauf annimmt.
  console.log(`\nBestwege ueber die Pruefseite (${seite}), Modul gegen Bauplan:`);
  const browser = await chromiumStarten({ url: seite, port: Number(schalter("--port", 9274)), bereit: "!!globalThis.__pruefseite?.bereit()" });
  const spielen = (lauf, bauplan) => browser.werten(
    `__pruefseite.nachspielen(${JSON.stringify(lauf)}${bauplan ? `, ${JSON.stringify(bauplan)}` : ""})`, 600_000);
  let geschafft = 0;
  try {
    for (const [level, wer] of laeufe) {
      let lauf;
      // Nicht jedes Archiv hat einen Zielweg (der Sammler hat das Tor nicht in jedem Level gefunden).
      try { lauf = wer === "zuzweit" ? laufAusZuzweit(level) : laufAusArchiv(level, wer); }
      catch (f) { console.log(`  HINWEIS ${`${level}/${wer}`.padEnd(22)} uebersprungen: ${f.message}`); continue; }
      const a = await spielen(lauf), b = await spielen(lauf, plaene.get(level));
      const felder = ["ende", "bilder", "rang", "baelle", "endPruefsumme", "levelPruefsumme"];
      const gleich = !a.fehler && !b.fehler && felder.every((f) => a[f] === b[f]) && b.herkunft === "bauplan"
        && b.bauplanPruefsumme === lauf.levelPruefsumme;
      if (a.ende === "geschafft") geschafft++;
      pruefe(gleich, `${`${level}/${wer}`.padEnd(22)} ${a.ende ?? a.fehler}, ${a.bilder} Bilder, ${a.rang ?? "-"}, ${a.baelle} Baelle, Ende ${a.endPruefsumme}`
        + ` | Bauplan: ${b.ende ?? `${b.fehler} ${JSON.stringify(b.gruende ?? "")}`}, ${b.bilder}, ${b.rang ?? "-"}, ${b.baelle}, ${b.endPruefsumme}`
        + `${gleich ? " - GLEICH" : " - VERSCHIEDEN"}`);
    }
    // Gegenproben: Ein kaputter Bauplan wird abgewiesen, und ein Lauf spielt nur im Level, zu dem er gehoert.
    const lauf = laufAusArchiv("probe", "durchkommer");
    const kaputt = await spielen(lauf, { ...plaene.get("probe"), level: { ...plaene.get("probe").level, STADION: { x: "weit" } } });
    pruefe(kaputt.fehler === "bauplan" && kaputt.gruende?.length > 0, `Kaputter Bauplan abgewiesen: ${kaputt.fehler} (${kaputt.gruende?.[0]?.text})`);
    const fremd = await spielen(lauf, kleinerBauplan());
    pruefe(!!fremd.fehler && fremd.fehler !== "bauplan", `Lauf fuer probe im Bauplan eines anderen Levels: abgewiesen (${fremd.fehler})`);
    // Ein Level aus dem Levelmaker heisst "bauplan" und steht in keiner Liste. Gilt der Lauf an beiden Stellen
    // (Pruefseite und Szene), spielt er durch, zweimal gleich. Die feste Folge laeuft und springt nur.
    const { LAUF } = await import("./bestenliste-laeufe.mjs");
    const { alsByte } = await import("../src/logik/eingabe.ts");
    const { folgeLeser } = await import("../src/spiel/bot-folge.ts");
    const neu = kleinerBauplan(), folge = Array.from({ length: 120 }, () => [{ t: "R", n: 25 }, { t: "RJ", n: 15 }]).flat();
    const lesen = folgeLeser(folge), masken = Uint8Array.from({ length: 3000 }, (_, i) => alsByte(lesen(i)));
    const eigenerLauf = LAUF.laufBauen({ bau: "werkzeug", level: "bauplan", levelPruefsumme: bauplanLesen(neu).pruefsumme,
      spieler: 1, startwert: 7, physikRest: 0, masken, deltaMs: null });
    const e1 = await spielen(eigenerLauf, neu), e2 = await spielen(eigenerLauf, neu);
    pruefe(!e1.fehler && e1.herkunft === "bauplan" && e1.bilder === 3000 && e1.endPruefsumme === e2.endPruefsumme,
      `Lauf in einem Level aus dem Levelmaker: ${e1.ende ?? e1.fehler}, ${e1.bilder} Bilder, Ende ${e1.endPruefsumme}, zweimal gleich`);
    const danach = await spielen(lauf);
    pruefe(danach.ende === "geschafft" && !danach.herkunft, `Danach spielt die Pruefseite wieder das Modul: ${danach.ende}, ${danach.bilder} Bilder`);
    pruefe(geschafft > 0, `${geschafft} Wege erreichen das Tor, mit beiden Pfaden`);
  } finally {
    await browser.schliessen();
  }
}
console.log(rot ? `ROT: ${rot}` : `GRUEN: ${plaene.size} Level als Bauplan gleich dem Modul${BROWSER ? ", Bestwege bitgleich" : ""}.`);
process.exit(rot ? 1 : 0);
