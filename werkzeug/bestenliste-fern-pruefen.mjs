#!/usr/bin/env node
/**
 * BESTENLISTE UND ONLINE ZU ZWEIT (ADR 0060 Punkt 10, ADR 0058) - kommt ein Lauf
 * online als Lauf der Bestenliste in die Ablage beider Geraete, und erkennt ihn
 * die Pruefseite an?
 *
 *   cd treff && npm ci && cd ..
 *   MSYS_NO_PATHCONV=1 VITE_TREFF_DIENST=ws://127.0.0.1:9560 VITE_ABGLEICH_DIENST=/api VITE_BESTENLISTE=an \
 *     npx vite --port 5198 --strictPort
 *   SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-fern-pruefen.mjs [--port 9545] [--treff 9560]
 *
 * Startet den Treff (treff/treff.mjs) und zwei kopflose Chrome (--port, --port+1),
 * legt in jedem ein Profil an und spielt ueber die Pruefhaken von spiel/fern-spiel.ts
 * den Bestweg von "probe" online (Spieler 2 drueckt nichts, wie werkzeug/fern-pruefen.mjs).
 * Danach muss in beiden Ablagen (IndexedDB) derselbe Lauf liegen - derselbe, den
 * `laufAusFern` aus der Aufzeichnung des Gastgebers macht -, und eine Pruefseite
 * (--port+3) spielt ihn nach: geschafft im letzten Bild, Urteil "eingetragen".
 * Eingereicht wird nicht (der Schalter ist aus); das prueft werkzeug/bestenliste-pruefen.mjs.
 *
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync } from "node:fs";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { treffStarten } from "../treff/treff.mjs";
import { chromiumStarten } from "../server/pruefer/chromium.mjs";
import * as LAUF from "../src/logik/lauf.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9545));
const TREFF_PORT = Number(arg("--treff", 9560));
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5198/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const H = "globalThis.fernhaken";
const MODUL = (pfad) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/${pfad}.ts")) ?? "/${pfad}.ts")`;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };

/** Der Bestweg aus dem Archiv (wie werkzeug/fern-pruefen.mjs `bestweg`). */
function bestweg(level) {
  const A = JSON.parse(readFileSync(new URL(`../probe/${level}-archiv-durchkommer.json`, import.meta.url), "utf8"));
  const bis = (folge, n) => { const aus = []; for (const a of folge) { if (n <= 0) break; const k = Math.min(a.n, n); aus.push({ t: a.t, n: k }); n -= k; } return aus; };
  const verketten = (a, b) => { const aus = a.map((x) => ({ ...x }));
    for (const x of b) { const l = aus.at(-1); if (l && l.t === x.t) l.n += x.n; else aus.push({ ...x }); } return aus; };
  const weg = (id, n) => { const w = A.wege[id];
    if (w.von === null || w.von === undefined) return bis(w.rest, n);
    if (n <= w.ab) return weg(w.von, n);
    return verketten(weg(w.von, w.ab), bis(w.rest, n - w.ab)); };
  return { folge: weg(A.ziel.weg, A.ziel.bilder), startwert: A.startwert, bilder: A.ziel.bilder };
}

const treff = await treffStarten({ port: TREFF_PORT });
const geraete = [];
let pruefseite = null;
const zustand = () => Promise.all(geraete.map((g) => g.werten(`${H}.zustand()`)));
async function warten(bedingung, frist, was) {
  const ende = Date.now() + frist;
  while (Date.now() < ende) { const z = await zustand(); if (bedingung(z)) return z; await schlaf(150); }
  throw new Error(`${was}: nach ${frist / 1000} s nicht erreicht`);
}
async function menueDa(g) {
  for (let i = 0; i < 100; i++) {
    if (await g.werten(`!!(globalThis.fernhaken && globalThis.messhaken?.scene.isActive("menue"))`).catch(() => false)) return;
    await schlaf(200);
  }
  throw new Error("Menue kommt nicht");
}

try {
  console.log(`Bestenliste und Online zu zweit - Spiel ${SPIEL_URL}, Treff ${TREFF_PORT}`);
  for (const i of [0, 1]) geraete.push(await messChrome({ url: SPIEL_URL, level: null, port: PORT + i }));
  const ids = [];
  for (const g of geraete) {
    await menueDa(g);
    if (!pruefe(await g.werten(`(async () => (await ${MODUL("spiel/lauf-ablage")}).bestenlisteDa())()`), "Bau mit Bestenliste")) throw new Error("Bau ohne VITE_BESTENLISTE");
    ids.push(await g.werten(`(async () => { const pa = await ${MODUL("spiel/profil-ablage")}; return pa.profilAnlegen(pa.namensVorschlag()).id; })()`));
    await g.werten(`(() => { location.reload(); return true; })()`);
  }
  await schlaf(800);
  for (const g of geraete) { await menueDa(g); await g.werten(`${H}.treff(${jsWert(`ws://127.0.0.1:${TREFF_PORT}`)})`); }

  const b = bestweg("probe");
  const folge = b.folge.map(({ t, n }) => ({ t: `${t}|`, n }));
  await geraete[0].werten(`${H}.oeffnen()`);
  const [za] = await warten((z) => !!z[0]?.code, 8000, "Raum offen");
  await geraete[1].werten(`${H}.beitreten(${jsWert(za.code.split("-"))})`);
  await warten((z) => z.every((x) => x?.phase === "verbunden") && z[0].rundlauf.length >= 3, 15000, "beide verbunden");
  for (const g of geraete) await g.werten(`${H}.pruefen(${jsWert({ folge, startwert: b.startwert, tempo: 3 })})`);
  await geraete[0].werten(`${H}.levelWaehlen("probe")`);
  await warten((z) => z.every((x) => x?.laeuft), 20000, "Lauf begonnen");
  await warten((z) => z.every((x) => x.geschafft), 240_000, "beide geschafft");
  const auf = await geraete[0].werten(`${H}.aufzeichnung("geschafft")`);
  pruefe(auf?.ergebnis.ende === "geschafft" && auf.ergebnis.bilder === b.bilder, `online geschafft in Bild ${auf?.ergebnis.bilder}`);

  const laeufe = [];
  for (const [i, g] of geraete.entries()) {
    let e = null;
    for (let k = 0; k < 50 && !e; k++) {
      e = (await g.werten(`(async () => (await (await ${MODUL("spiel/lauf-ablage")}).eintraege(${jsWert(ids[i])})))()`))
        .find((x) => x.level === "probe" && x.kategorie === "zuzweit") ?? null;
      if (!e) await schlaf(200);
    }
    pruefe(e?.offen?.bilder === b.bilder && e.status === "lokal",
      `${i ? "Gast" : "Gastgeber"}: Lauf zu zweit in der Ablage, ${e?.offen?.bilder} Bilder, ${e?.offen?.geraet?.rang}, Status ${e?.status}`);
    // Jedes Geraet reicht fuer sein eigenes Profil ein, mit seinem Platz (ADR 0086): Daraus wird ein Eintrag mit beiden Namen.
    pruefe(e?.rolle?.spieler === i + 1 && !e.rolle.gast, `... als Spieler ${e?.rolle?.spieler ?? "?"} gemerkt`);
    laeufe.push(e?.offen ?? null);
  }
  pruefe(!!laeufe[0] && laeufe[0].eingaben === laeufe[1]?.eingaben && laeufe[0].startwert === laeufe[1]?.startwert,
    "beide Geraete haben denselben Lauf");
  pruefe(laeufe[0]?.eingaben === LAUF.laufAusFern(auf)?.eingaben && laeufe[0]?.takt === "fest", "derselbe wie laufAusFern(Aufzeichnung des Gastgebers)");

  pruefseite = await chromiumStarten({ url: `${SPIEL_URL}pruefen.html`, port: PORT + 3, bereit: "!!globalThis.__pruefseite?.bereit()" });
  const d = LAUF.laufPruefen(laeufe[0]);
  if (pruefe(d.ok, `Form: ${d.ok ? "ok" : d.fehler}`)) {
    const n = await pruefseite.werten(`__pruefseite.nachspielen(${jsWert(laeufe[0])})`, 300_000);
    const u = LAUF.urteilen(d.daten, n);
    pruefe(n.endPruefsumme === auf.ergebnis.endPruefsumme, `nachgespielt: Endsumme ${n.endPruefsumme} wie online (${auf.ergebnis.endPruefsumme})`);
    pruefe(u.eingetragen === true, `Urteil: ${JSON.stringify(u)}`);
  }
} catch (e) {
  pruefe(false, e.message);
} finally {
  for (const g of geraete) g.schliessen();
  pruefseite?.schliessen();
  await treff.schliessen();
}
console.log(rot ? `\n${rot} ROT` : "\nALLES GRUEN");
process.exit(rot ? 1 : 0);
