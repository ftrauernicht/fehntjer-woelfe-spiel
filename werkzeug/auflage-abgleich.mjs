#!/usr/bin/env node
/**
 * STIMMT DAS FLAECHENMODELL MIT DEM SPIEL UEBEREIN?
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5186/ node werkzeug/auflage-abgleich.mjs [--port 9460] [--sichtbar]
 *
 * oberflaechen() in src/logik/auflage.ts rechnet die Flaechen des Levels
 * aus den Leveldaten nach - so, wie create() in szene-probe.ts sie baut.
 * Ob das stimmt, sagt nur das laufende Spiel: Hier werden seine statischen
 * Arcade-Koerper und die Wasserlinie ausgelesen und dreifach verglichen.
 *
 *   1. Koerper fuer Koerper: Jede Flaeche des Modells hat genau einen
 *      Koerper im Spiel mit denselben vier Kanten, und umgekehrt.
 *   2. Stichproben quer durchs Level: An jeder x-Position die Oberkanten
 *      ALLER Koerper darueber und die Wasserlinie, Modell gegen Spiel.
 *   3. Die beweglichen: Klappe, Kahn (im Fahrbereich), Schranke.
 *
 * Jede Abweichung ueber 1 px ist ROT. Exit 1 bei Rot.
 */
import { readFileSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";
import { oberflaechen } from "../src/logik/auflage.ts";
import { KACHEL } from "../src/logik/werte.ts";

/** Welches Level: --level <name>, sonst das erste. */
const LEVEL_NAME = process.argv.includes("--level") ? process.argv[process.argv.indexOf("--level") + 1] : "probe";
const L = await import(new URL(`../src/logik/level-${LEVEL_NAME}.ts`, import.meta.url));

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9460));
const SICHTBAR = process.argv.includes("--sichtbar");
const TOLERANZ = 1;

const teile = JSON.parse(readFileSync(
  new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;
const modell = oberflaechen(L, teile);

const { werten, schliessen } = await messChrome({ port: PORT, level: LEVEL_NAME, sichtbar: SICHTBAR });
let spiel;
try {
  spiel = await werten(`(() => {
    const s = globalThis.messhaken.scene.getScene("probe");
    const kante = (b) => ({ links: b.x, oben: b.y, rechts: b.x + b.width,
                            unten: b.y + b.height, an: b.enable });
    const statisch = [];
    for (const go of s.tragend.getChildren()) {
      if ([...s.klappen, ...s.kaehne, ...(s.dorf?.fahrende ?? []), ...(s.markt?.fahrende ?? []), ...(s.hafen?.fahrende ?? [])].some((t) => t.koerper === go)) continue;
      statisch.push(kante(go.body));
    }
    // Wasser hat keinen Koerper; seine Linie ist der helle Saum, der in
    // create() ZULETZT und innerhalb der Kanalgrenzen gezeichnet wird.
    const wasser = s.children.list
      .filter((o) => o.type === "Rectangle" && o.fillColor === 0x4e6f5c && o.depth === 5)
      .map((o) => ({ links: o.x, rechts: o.x + o.width, oben: o.y }));
    return { statisch, wasser,
      klappen: s.klappen.map((t) => kante(t.koerper.body)), kaehne: s.kaehne.map((t) => kante(t.koerper.body)),
      schranke: kante(s.torSchranke.body), uhr: s.uhr };
  })()`);
} finally {
  await schliessen();
}

let rot = 0;
const zeile = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const z = (n) => n.toFixed(1);
const nah = (a, b) => Math.abs(a - b) <= TOLERANZ;

// --- 1. Koerper fuer Koerper -------------------------------------------
const fest = modell.filter((f) => !f.wasser && !f.beweglich);
console.log(`1. Koerper fuer Koerper: Modell ${fest.length} statische Flaechen, `
  + `Spiel ${spiel.statisch.length} statische Koerper in "tragend"`);
const frei = [...spiel.statisch];
let fehlend = 0;
for (const f of fest) {
  const i = frei.findIndex((b) => nah(b.links, f.von) && nah(b.rechts, f.bis)
    && nah(b.oben, f.oben) && nah(b.unten, f.unten));
  if (i >= 0) { frei.splice(i, 1); continue; }
  fehlend++;
  zeile(false, `${f.quelle}: kein Koerper im Spiel mit `
    + `${z(f.von)}-${z(f.bis)} x ${z(f.oben)}-${z(f.unten)}`);
}
for (const b of frei)
  zeile(false, `Spielkoerper ohne Gegenstueck im Modell: `
    + `${z(b.links)}-${z(b.rechts)} x ${z(b.oben)}-${z(b.unten)}`);
if (!fehlend && !frei.length)
  zeile(true, `alle ${fest.length} Flaechen haben genau ihren Koerper (vier Kanten auf ${TOLERANZ} px)`);

// --- 2. Stichproben ------------------------------------------------------
/*
 * Fuenf Kacheln Abstand ergibt 62 Stellen; dazu die, an denen es eng wird:
 * Kanalmitte, Moortreppe, Kante ueber Lauf, beide Stege, Fuchsgasse. Keine
 * davon liegt genau auf einer Koerperkante - dort waere "darueber oder
 * nicht" eine Frage der Rundung, nicht des Modells.
 */
const stellen = [];
for (let i = 0; i < 62; i++) stellen.push(0.37 + i * 5);
stellen.push(16.5, 30.3, 33.1, 38.8, 47.3, 63.4, 82.3, 85, 94.7, 97.5, 99.4,
             151.6, 157, 158.4, 244, 249.5, 251.4, 300);
stellen.sort((a, b) => a - b);
console.log(`2. Stichproben an ${stellen.length} Stellen: Oberkanten aller Koerper + Wasserlinie`);
let stichRot = 0;
for (const s of stellen) {
  const x = s * KACHEL;
  const m = fest.filter((f) => f.von < x && x < f.bis).map((f) => f.oben).sort((a, b) => a - b);
  const g = spiel.statisch.filter((b) => b.links < x && x < b.rechts)
    .map((b) => b.oben).sort((a, b) => a - b);
  const mw = modell.find((f) => f.wasser && f.von < x && x < f.bis)?.oben ?? null;
  const gw = spiel.wasser.find((w) => w.links < x && x < w.rechts)?.oben ?? null;
  const gleich = m.length === g.length && m.every((v, i) => nah(v, g[i]))
    && (mw === null ? gw === null : gw !== null && nah(mw, gw));
  if (!gleich) stichRot++;
  zeile(gleich, `x ${s.toFixed(2).padStart(6)}: Modell [${m.map(z).join(", ")}]`
    + `${mw !== null ? ` Wasser ${z(mw)}` : ""}  Spiel [${g.map(z).join(", ")}]`
    + `${gw !== null ? ` Wasser ${z(gw)}` : ""}`);
}

// --- 3. Bewegliche -----------------------------------------------------
console.log(`3. Bewegliche (Spieluhr ${spiel.uhr.toFixed(2)} s)`);
const klappen = modell.filter((f) => f.art === "klappe"), kaehne = modell.filter((f) => f.art === "kahn");
zeile(klappen.length === spiel.klappen.length && kaehne.length === spiel.kaehne.length,
  `Anzahl: Modell ${klappen.length} Klappen, ${kaehne.length} Kaehne - Spiel ${spiel.klappen.length}, ${spiel.kaehne.length}`);
for (const [i, mk] of klappen.entries()) { const gk = spiel.klappen[i]; if (gk) zeile(nah(gk.links, mk.von) && nah(gk.rechts, mk.bis) && nah(gk.oben, mk.oben)
  && nah(gk.unten, mk.unten), `Klappe: Modell ${z(mk.von)}-${z(mk.bis)} x `
  + `${z(mk.oben)}-${z(mk.unten)}, Spiel ${z(gk.links)}-${z(gk.rechts)} x `
  + `${z(gk.oben)}-${z(gk.unten)} (traegt gerade: ${gk.an})`); }
for (const [i, mh] of kaehne.entries()) { const gh = spiel.kaehne[i]; if (gh) zeile(nah(gh.oben, mh.oben) && nah(gh.unten, mh.unten)
  && gh.links >= mh.von - TOLERANZ && gh.rechts <= mh.bis + TOLERANZ,
  `Kahn: Modell Fahrbereich ${z(mh.von)}-${z(mh.bis)} x ${z(mh.oben)}-${z(mh.unten)}, `
  + `Spiel jetzt ${z(gh.links)}-${z(gh.rechts)} x ${z(gh.oben)}-${z(gh.unten)}`); }
const ms = modell.find((f) => f.art === "schranke");
const gs = spiel.schranke;
zeile(nah(gs.links, ms.von) && nah(gs.rechts, ms.bis) && nah(gs.oben, ms.oben)
  && nah(gs.unten, ms.unten), `Schranke: Modell ${z(ms.von)}-${z(ms.bis)} x `
  + `${z(ms.oben)}-${z(ms.unten)}, Spiel ${z(gs.links)}-${z(gs.rechts)} x `
  + `${z(gs.oben)}-${z(gs.unten)}`);

console.log(rot
  ? `ROT: ${rot} Abweichung(en), davon ${stichRot} an Stichproben.`
  : `GRUEN: Modell und Spiel stimmen ueberein (${fest.length} Koerper, `
    + `${stellen.length} Stichproben, 3 bewegliche, Toleranz ${TOLERANZ} px).`);
process.exit(rot ? 1 : 0);
