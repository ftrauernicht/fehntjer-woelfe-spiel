#!/usr/bin/env node
/**
 * ONLINE ZU ZWEIT IM BROWSER (ADR 0058) - zwei Spiele, ein Treff, eine gestoerte Leitung.
 *
 *   cd treff && npm ci && cd ..
 *   VITE_TREFF_DIENST=ws://127.0.0.1:8797 npm run spielen -- --port 5197 --strictPort
 *   SPIEL_URL=http://localhost:5197/ node werkzeug/fern-pruefen.mjs [--nur schleuse,abriss] [--port 9400] [--fotos <ordner>]
 *
 * Startet den Treff (treff/treff.mjs) auf TREFF_PORT (8797) und davor je Browser
 * einen Stoerer: einen TCP-Durchreicher, der jedes Stueck um Laufzeit und
 * Schwankung verzoegert, ab und zu staut (so sieht Paketverlust ueber TCP aus:
 * alles kommt an, aber spaeter, in der Reihenfolge) und auf Wunsch die Leitung
 * abreisst. Zwei kopflose Chrome (Ports --port und --port+1) spielen dann ueber
 * die Pruefhaken des Entwicklungsbaus (spiel/fern-spiel.ts, `fernhaken`): Raum
 * oeffnen, mit den drei Bildwoertern beitreten, Level waehlen. Gespielt wird
 * eine feste Folge, je Geraet die Tasten seines Wolfs.
 *
 * Laeufe (alle, oder die mit --nur):
 *   freilassen Level "probe", Gastgeber als Handy hochkant, Gast als Tablet quer: Spieler 2
 *              springt in den Kanal, die Blase bringt ihn zu Spieler 1, danach steht er dort
 *              auf beiden Geraeten frei, und beide sind gleich (zuzweit-pruefen.mjs, 3c).
 *   schleuse   Schleuse, ungestoert, vierfaches Tempo: probe/schleuse-zuzweit.json
 *              muss bitgleich herauskommen (geschafft, Bild 5532, Endsumme 67de883f).
 *              Jedes Geraet traegt dabei einen anderen Look; er reist im "hallo", und
 *              beide zeigen beide Woelfe im jeweils eigenen (ADR 0086). Danach hat jedes
 *              Geraet sein eigenes Profil mit der Schleuse im Teil "zusammen" und den
 *              Punkten dafuer (ADR 0078).
 *   langsam    Koop-Probe, 200 ms Laufzeit, 60 ms Schwankung, Stau 300 ms alle 2 s; D = 8.
 *   abweichung Koop-Probe, 80 ms: beim Gast wird die Welt um ein Haar verstellt;
 *              der Gastgeber muss es merken, den Stand schicken, danach gleich enden.
 *   abriss     Koop-Probe, 80 ms: die Leitung des Gasts reisst 3 s ab; beide warten,
 *              der Gast kommt wieder, der Lauf endet gleich.
 *   probe      Level "probe": Spieler 1 spielt den Bestweg aus dem Archiv, Spieler 2
 *              drueckt nichts (dasselbe Ziel wie allein, Bild 4423). Danach spielt ein frisches Spiel die Aufzeichnung nach
 *              (wie die Bestenliste es taete) und muss dasselbe Ende finden.
 *   allein     Der Gast geht mitten im Lauf; der Gastgeber spielt allein weiter.
 *   blase      Koop-Probe, 80 ms, 3 s Abriss; waehrend die Leitung weg ist, kommt beim
 *              Gastgeber Spieler 1 in die Blase. Nach dem Wiederverbinden reicht ein Stand,
 *              danach ist Spieler 1 auf beiden Geraeten gleich (ADR 0075).
 *   blasegast  dasselbe, aber beim Gast: Danach haengt keine Blase an Spieler 1.
 *   fragen     Zustimmung (ADR 0076): R beim Gast fragt den Gastgeber, das Spiel laeuft weiter;
 *              ✗ (Esc) und zehn Sekunden ohne Antwort aendern nichts; der Fragende kann
 *              zuruecknehmen; Enter beim Gastgeber startet beide neu, und der neue Lauf
 *              endet bitgleich wie die feste Folge (beide fingen also im selben Bild an).
 *   raum       Der Raum bleibt (ADR 0076): Namen ueber den Woelfen ("Du · …" beim eigenen),
 *              die Verbindungsanzeige gruen, gelb beim Abriss, wieder gruen; nach dem Ziel
 *              ohne Zustimmung zur Levelwahl, eine halbe Minute im Raum ohne Abbruch,
 *              Zurueck aus der Levelwahl fuehrt in den Raum, ein zweites Level im selben
 *              Raum; geht einer, steht beim anderen die Anzeige rot.
 *   schlaeft   Koop-Probe: Der Tab des Gasts schlaeft 30 s (Skript angehalten, Leitung
 *              offen, laenger als die 20 s vor ADR 0076). Beim Gastgeber steht gelb
 *              "… ist kurz weg" mit Restzeit, keiner spielt allein; danach geht es
 *              gemeinsam weiter, und der Lauf endet bitgleich wie die feste Folge.
 *
 * In jedem Lauf gilt: Beide Geraete haben dieselben Pruefsummen (alle 60 Bilder)
 * und dieselbe Endsumme, und beide Aufzeichnungen haben dieselbe Folge.
 *
 * Exit 0 gruen, 1 rot.
 */
import { createServer, connect } from "node:net";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { treffStarten } from "../treff/treff.mjs";
import { ABSCHLUSSPUNKTE, rangPunkte } from "../src/logik/fanshop.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9400));
const TREFF_PORT = Number(process.env.TREFF_PORT ?? 8797);
const FRAGE_MS = 10_000;
const NUR = arg("--nur", null)?.split(",") ?? null;
const FOTOS = arg("--fotos", null);
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5197/";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };

// --- DER STOERER ------------------------------------------------------------------------------

function zufallAus(s) {
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * Ein Durchreicher vor dem Treff. `stellen` aendert Laufzeit (hin und zurueck),
 * Schwankung und Stau; `abreissen(ms)` trennt alle Verbindungen und weist neue
 * so lange ab.
 */
async function stoerer(saat) {
  const z = zufallAus(saat);
  let wahl = { laufzeit: 0, schwankung: 0, stau: null }, gesperrtBis = 0;
  const offen = new Set();
  const server = createServer((client) => {
    if (Date.now() < gesperrtBis) { client.destroy(); return; }
    const treff = connect(TREFF_PORT, "127.0.0.1");
    const paar = { client, treff };
    offen.add(paar);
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
    abreissen: (ms) => { gesperrtBis = Date.now() + ms; for (const p of offen) { p.client.destroy(); p.treff.destroy(); } },
    schliessen: () => new Promise((r) => { for (const p of offen) { p.client.destroy(); p.treff.destroy(); } server.close(() => r()); }),
  };
}

// --- DIE GERAETE -------------------------------------------------------------------------------

if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const treff = await treffStarten({ port: TREFF_PORT });
const leitungen = [await stoerer(11), await stoerer(23)];
const geraete = [];
for (const i of [0, 1]) geraete.push(await messChrome({ url: SPIEL_URL, level: null, port: PORT + i }));
const H = "globalThis.fernhaken";
/** Ein Modul des Spiels, dieselbe Instanz, die das Spiel benutzt (wie in profile-pruefen.mjs). */
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;
/** Punkte, Erfolge allein und zusammen, das aktive Profil und seine Schluessel - auf einem Geraet. */
const konto = (g) => g.werten(`Promise.all([${MODUL("fanshop-ablage")}, ${MODUL("erfolge-ablage")}, ${MODUL("profil-ablage")}])
  .then(([f, e, p]) => ({ punkte: f.punkte(), allein: e.erfolge().level, zusammen: e.zusammen().level, id: p.aktiv().id,
    schluessel: Object.keys(localStorage).filter((k) => k.startsWith("fehntjer-woelfe:profil:")).sort() }))`);

async function zustand(g) { return g.werten(`${H}.zustand()`); }
/** Was die Verbindungsanzeige des Geraets gerade zeigt: Farbe des Punkts und Text (oder null). */
async function anzeige(g) {
  return g.werten(`(() => { const such = (l) => { for (const o of l) { if (o.name === "verbindung" && o.active && o.visible) return o;
      if (o.list) { const t = such(o.list); if (t) return t; } } return null; };
    for (const sz of messhaken.scene.getScenes(true)) { const c = such(sz.children.list);
      if (c) return { szene: sz.sys.settings.key, farbe: c.list[2].fillColor, text: c.list[4].text }; }
    return null; })()`);
}
/** CDP-Befehle an ein Geraet, mit Antwort (neben den Fragen von mess-chrome.mjs). */
function cdpVon(g) {
  const warte = new Map(), alt = g.ws.onmessage;
  let id = 8_000_000;
  g.ws.onmessage = (e) => { const n = JSON.parse(e.data); if (warte.has(n.id)) { warte.get(n.id)(n); warte.delete(n.id); } alt(e); };
  return (method, params = {}) => new Promise((r) => { const i = ++id; warte.set(i, r); g.ws.send(JSON.stringify({ id: i, method, params })); });
}
const FARBE = { warten: 0x9aa0a8, gruen: 0x2f9e44, gelb: 0xf2b705, rot: 0xbf0b02 };
/** Eine Taste wie vom Kind: mit keyCode, denn Phasers Tastatur (Menue, Levelwahl) liest nur den. */
const CODE = { Escape: 27, Enter: 13, r: 82 };
const taste = async (g, key) => {
  for (const art of ["keydown", "keyup"]) {
    await g.werten(`(() => { const e = new KeyboardEvent(${jsWert(art)}, { key: ${jsWert(key)}, bubbles: true });
      Object.defineProperty(e, "keyCode", { get: () => ${CODE[key]} }); Object.defineProperty(e, "which", { get: () => ${CODE[key]} });
      dispatchEvent(e); return true; })()`);
    await schlaf(40);
  }
};
async function warten(bedingung, frist, was) {
  const bis = Date.now() + frist;
  while (Date.now() < bis) {
    const z = await Promise.all(geraete.map(zustand));
    if (bedingung(z)) return z;
    await schlaf(100);
  }
  const z = await Promise.all(geraete.map(zustand));
  throw new Error(`${was}: nach ${frist / 1000} s nicht erreicht (${z.map((x) => `${x?.phase}/${x?.verbindung}/Bild ${x?.bild}`).join(", ")})`);
}

/** Zurueck ins Menue, frisch: jede Sitzung zu, beide Seiten neu geladen. */
async function frisch() {
  for (const g of geraete) {
    await g.werten(`(() => { ${H}?.verlassen(); location.reload(); return true; })()`).catch(() => {});
  }
  await schlaf(500);
  for (const g of geraete) {
    for (let i = 0; i < 100; i++) {
      const da = await g.werten(`!!(globalThis.fernhaken && globalThis.messhaken?.scene.isActive("menue"))`).catch(() => false);
      if (da) break;
      await schlaf(200);
    }
  }
  for (const [i, g] of geraete.entries()) await g.werten(`${H}.treff(${jsWert(`ws://127.0.0.1:${leitungen[i].port}`)})`);
}

/** Raum oeffnen, beitreten, beide verbunden; dann die Folge setzen und das Level waehlen. */
async function laufStarten({ level, folge, startwert, tempo = 1, vorher = null }) {
  await frisch();
  // Vor dem Raum: was jedes Geraet mitbringt (etwa den Look, der im "hallo" mitreist, ADR 0086).
  if (vorher) await vorher();
  const [a, b] = geraete;
  await a.werten(`${H}.oeffnen()`);
  const [za] = await warten((z) => !!z[0]?.code, 8000, "Raum offen");
  await b.werten(`${H}.beitreten(${jsWert(za.code.split("-"))})`);
  // Der Gastgeber misst die Laufzeit, bevor er D festlegt; ein Kind braucht fuer die Levelwahl ohnehin laenger.
  await warten((z) => z.every((x) => x?.phase === "verbunden") && z[0].rundlauf.length >= 3, 15000, "beide verbunden, Laufzeit gemessen");
  for (const g of geraete) await g.werten(`${H}.pruefen(${jsWert({ folge, startwert, tempo })})`);
  await a.werten(`${H}.levelWaehlen(${jsWert(level)})`);
  const z = await warten((x) => x.every((y) => y?.laeuft), 20000, "Lauf begonnen");
  return { code: za.code, start: z[0].start };
}

/** Bis beide geschafft haben (oder `bild` erreicht ist), dann die Aufzeichnungen beider. */
async function laufBeenden({ bilder, frist, geschafft = true }) {
  await warten((z) => z.every((x) => (geschafft ? x.geschafft : x.bild >= bilder)), frist, geschafft ? "beide geschafft" : `Bild ${bilder}`);
  return Promise.all(geraete.map((g) => g.werten(`${H}.aufzeichnung(${jsWert(geschafft ? "geschafft" : "abgebrochen")})`)));
}

/**
 * `abBild`: Pruefsummen erst nach diesem Bild vergleichen. Nach einer Neu-Synchronisation
 * stehen in der Aufzeichnung des Gasts davor seine eigenen, abweichenden Summen; die des
 * Gastgebers gelten (probe/archiv-schema.md, Abschnitt 5).
 */
function gleichPruefen(l, erwartet, abBild = 0) {
  const [a, b] = l;
  pruefe(a && b, "beide Aufzeichnungen da");
  if (!a || !b) return;
  const ab = (x) => x.ergebnis.pruefsummen.filter((_, i) => (i + 1) * 60 > abBild).join();
  pruefe(ab(a) === ab(b), `beide Geraete: dieselben Pruefsummen${abBild ? ` nach Bild ${abBild}` : ""} `
    + `(${a.ergebnis.pruefsummen.length} insgesamt)`);
  pruefe(a.ergebnis.endPruefsumme === b.ergebnis.endPruefsumme && a.ergebnis.bilder === b.ergebnis.bilder,
    `beide enden bei Bild ${a.ergebnis.bilder} mit ${a.ergebnis.endPruefsumme} (${b.ergebnis.bilder}, ${b.ergebnis.endPruefsumme})`);
  pruefe(JSON.stringify(a.folge) === JSON.stringify(b.folge), `beide Aufzeichnungen: dieselbe Folge (${a.folge.length} Abschnitte)`);
  if (erwartet) {
    pruefe(a.ergebnis.ende === erwartet.ende && a.ergebnis.bilder === erwartet.bilder && a.ergebnis.endPruefsumme === erwartet.endPruefsumme,
      `wie die feste Folge: ${erwartet.ende}, Bild ${erwartet.bilder}, ${erwartet.endPruefsumme}`);
    pruefe(JSON.stringify(normal(a.folge)) === JSON.stringify(normal(erwartet.folge)), "die Aufzeichnung ist die feste Folge, Bild fuer Bild");
  }
}

/**
 * Eine Folge in einheitlicher Schreibweise: "R|" und "R" sind dasselbe Bild, "JR" und "RJ" auch.
 * (Die festen Folgen aus der Regie schreiben den Strich auch ohne Tasten fuer Spieler 2.)
 */
function normal(folge) {
  const ORDNUNG = "RLJDS", ordnen = (t) => [...t].sort((x, y) => ORDNUNG.indexOf(x) - ORDNUNG.indexOf(y)).join("");
  const aus = [];
  for (const { t, n } of folge) {
    const [e, z = ""] = t.split("|"), k = z ? `${ordnen(e)}|${ordnen(z)}` : ordnen(e);
    const l = aus.at(-1);
    if (l && l.t === k) l.n += n; else aus.push({ t: k, n });
  }
  return aus;
}

const SCHLEUSE = JSON.parse(readFileSync(new URL("../probe/schleuse-zuzweit.json", import.meta.url), "utf8"));
const KOOP = JSON.parse(readFileSync(new URL("../probe/koop-probe-zuzweit.json", import.meta.url), "utf8"));
const bis = (folge, n) => { const aus = []; for (const a of folge) { if (n <= 0) break; const k = Math.min(a.n, n); aus.push({ t: a.t, n: k }); n -= k; } return aus; };
const erwartetAus = (d) => ({ ende: d.ergebnis.ende, bilder: d.ergebnis.bilder, endPruefsumme: d.ergebnis.endPruefsumme, folge: d.folge });

/** Der Bestweg aus dem Archiv eines Levels (wie werkzeug/lerner.mjs `bestwegPruefen`). */
function bestweg(level) {
  const A = JSON.parse(readFileSync(new URL(`../probe/${level}-archiv-durchkommer.json`, import.meta.url), "utf8"));
  const verketten = (a, b) => { const aus = a.map((x) => ({ ...x }));
    for (const x of b) { const l = aus.at(-1); if (l && l.t === x.t) l.n += x.n; else aus.push({ ...x }); } return aus; };
  const weg = (id, n) => { const w = A.wege[id];
    if (w.von === null || w.von === undefined) return bis(w.rest, n);
    if (n <= w.ab) return weg(w.von, n);
    return verketten(weg(w.von, w.ab), bis(w.rest, n - w.ab)); };
  return { folge: weg(A.ziel.weg, A.ziel.bilder), startwert: A.startwert, bilder: A.ziel.bilder };
}

const SZENE = `messhaken.scene.getScene("probe")`;
/** Spieler 1 auf einem Geraet: steht er, ist er in der Blase (wie lange schon), wo. */
const spieler1 = (g) => g.werten(`(() => { const s = ${SZENE}, z = s.woelfe[0];
  return { lebt: z.lebt, blase: z.blase ? z.blase.seit : null, x: z.wolf.x, y: z.wolf.y, an: z.wolf.body.enable,
           zweiterLebt: s.woelfe[1].lebt, summe: s.zustandsPruefsumme() }; })()`);

/** Siehe `blase` unten: Abriss, dabei kommt auf Geraet `wo` Spieler 1 in die Blase. */
async function blaseNachAbriss(wo) {
  leitungen.forEach((l) => l.stellen({ laufzeit: 80, schwankung: 20 }));
  await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
  const HALT = 900;
  for (const g of geraete) await g.werten(`${H}.pruefen(${jsWert({ haltBei: HALT })})`);
  await warten((z) => z[1].bild >= 400, 30_000, "Gast bei Bild 400");
  leitungen[1].abreissen(3000);
  await warten((z) => z[0].verbindung === "partner-weg" && z[1].verbindung === "getrennt", 5000, "beide merken den Abriss");
  await schlaf(300);
  const g = geraete[wo], wer = wo ? "Gast" : "Gastgeber";
  const vorher = await spieler1(g);
  await g.werten(`void ${SZENE}.alsWolf(${SZENE}.woelfe[0], () => ${SZENE}.aus("wasser"))`);
  const jetzt = await spieler1(g);
  pruefe(vorher.lebt && vorher.zweiterLebt && jetzt.blase !== null, `waehrend des Abrisses kommt beim ${wer} Spieler 1 in die Blase, Spieler 2 steht`);
  await warten((z) => z.every((x) => x.verbindung === "verbunden"), 15_000, "wieder verbunden");
  const z = await warten((x) => x.every((y) => y.bild >= HALT), 60_000, `beide bei Bild ${HALT}`);
  const m = z[0].meldungen.map((x) => x.art);
  pruefe(m.includes("abweichung") && m.includes("stand-gesendet") && m.includes("gleich-nach-laden"),
    `nach dem Wiederverbinden merkt der Gastgeber es und schickt den Stand (${[...new Set(m)].join(", ")})`);
  const gesendet = m.filter((x) => x === "stand-gesendet").length;
  pruefe(gesendet === 1, `ein Stand reicht (${gesendet} geschickt)`);
  const [a, b] = await Promise.all(geraete.map(spieler1));
  pruefe(a.summe === b.summe, `beide bei Bild ${HALT} mit derselben Summe (${a.summe}, ${b.summe})`);
  pruefe(a.lebt === b.lebt && a.blase === b.blase && a.x === b.x && a.y === b.y && a.an === b.an,
    `Spieler 1 auf beiden Geraeten gleich (${[a, b].map((p) => `${p.lebt ? "steht" : "aus"}${p.blase !== null ? " in der Blase" : ""} bei ${(p.x / 48).toFixed(2)}`).join(" / ")})`);
}

/**
 * Wie zuzweit-pruefen.mjs (3c): Spieler 2 springt in den ersten Kanal von "probe", Spieler 1
 * steht drueben (die ersten 150 Bilder des Bestwegs). Bis zum 29.12.2026 stand Spieler 2 nach
 * dem Platzen im Boden, fiel hindurch und kam wieder in die Blase, immer wieder.
 */
const FREILASSEN = [{ t: "|R", n: 6 }, { t: "RJ|R", n: 21 }, { t: "R|R", n: 22 }, { t: "RS|R", n: 21 }, { t: "RS|RJ", n: 12 },
  { t: "RS|R", n: 2 }, { t: "RJ|R", n: 13 }, { t: "RS|R", n: 17 }, { t: "R|R", n: 1 }, { t: "RJ|R", n: 11 }, { t: "R|R", n: 12 },
  { t: "RS|R", n: 12 }, { t: "|R", n: 132 }, { t: "|", n: 198 }];
/** Ein Geraet bekommt eine Bildgroesse wie ein Handy oder ein Tablet; ohne Angabe wieder seine eigene. */
let cdpNr = 5e6;
const bildgroesse = (g, b) => g.ws.send(JSON.stringify(b
  ? { id: ++cdpNr, method: "Emulation.setDeviceMetricsOverride", params: { width: b.breite, height: b.hoehe, deviceScaleFactor: b.mobil ? 3 : 2, mobile: b.mobil } }
  : { id: ++cdpNr, method: "Emulation.clearDeviceMetricsOverride", params: {} }));

const LAEUFE = {
  /*
   * Aus der Blase bleibt man draussen, online zwischen Handy hochkant (Gastgeber, 390 x 844)
   * und Tablet quer (Gast, 1180 x 820) wie im Befund: Bei Bild 300 steht Spieler 2 auf beiden
   * Geraeten neben Spieler 1 auf dem Boden, frei, und beide haben dieselbe Summe.
   */
  async freilassen() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 60, schwankung: 20 }));
    bildgroesse(geraete[0], { breite: 390, hoehe: 844, mobil: true });
    bildgroesse(geraete[1], { breite: 1180, hoehe: 820, mobil: false });
    try {
      await laufStarten({ level: "probe", folge: FREILASSEN, startwert: 7 });
      const HALT = 300;
      for (const g of geraete) await g.werten(`${H}.pruefen(${jsWert({ haltBei: HALT })})`);
      await warten((z) => z.every((x) => x.bild >= HALT), 60_000, `beide bei Bild ${HALT}`);
      const p = await Promise.all(geraete.map((g) => g.werten(`(() => { const s = ${SZENE}, [a, b] = s.woelfe;
        return { lebt: b.lebt, blase: !!b.blase, boden: b.wolf.body.blocked.down, fuss: b.wolf.y, x: b.wolf.x, x1: a.wolf.x, fuss1: a.wolf.y,
                 summe: s.zustandsPruefsumme(), bild: innerWidth + " x " + innerHeight }; })()`)));
      pruefe(p[0].bild !== p[1].bild, `zwei Bildgroessen: ${p.map((x) => x.bild).join(" und ")}`);
      // Nach dem Platzen lief er noch rechts (bis Bild 282): Er steht auf demselben Boden, ein paar Kacheln weiter.
      pruefe(p.every((x) => x.lebt && !x.blase && x.boden && Math.abs(x.fuss - x.fuss1) < 2 && Math.abs(x.x - x.x1) < 48 * 4),
        `bei Bild ${HALT} steht Spieler 2 auf beiden Geraeten frei bei Spieler 1, auf demselben Boden (${p.map((x) => `${x.blase ? "Blase" : x.lebt ? "steht" : "aus"}${x.boden ? "" : " in der Luft"}, Fuss ${x.fuss.toFixed(1)} / ${x.fuss1.toFixed(1)}, ${((x.x - x.x1) / 48).toFixed(2)} Kacheln daneben`).join("; ")})`);
      pruefe(p[0].summe === p[1].summe && p[0].x === p[1].x, `beide Geraete gleich (${p[0].summe}, ${p[1].summe})`);
      if (FOTOS) for (const [i, g] of geraete.entries()) {
        const b = await g.werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
        writeFileSync(join(FOTOS, `fern-freilassen-geraet${i + 1}.png`), Buffer.from(b, "base64"));
      }
    } finally {
      for (const g of geraete) bildgroesse(g, null);
    }
  },
  async schleuse() {
    leitungen.forEach((l) => l.stellen({}));
    // Jeder Wolf in seinem Look (ADR 0086): Er reist als Kennungen im "hallo" mit, und der Lauf muss
    // trotzdem bitgleich wie die feste Folge herauskommen, die ohne Look aufgenommen wurde.
    const LOOKS = [{ trikot: "trikot-blau", kopf: "kappe" }, { fellfarbe: "fell-braun", augen: "augen-gruen" }];
    const lookSetzen = () => Promise.all(geraete.map((g, i) => g.werten(`Promise.all([${MODUL("fanshop-ablage")}, import("/logik/fanshop.ts")])
      .then(([f, F]) => { const an = ${jsWert(LOOKS[i])};
        f.fanshopMerken({ ...F.leer(), besitz: Object.fromEntries(Object.values(an).map((id) => [id, 0])),
          angelegt: Object.fromEntries(Object.entries(an).map(([platz, id]) => [platz, { id, zeit: 1 }])) });
        return f.meineLookKennungen(); })`)));
    await laufStarten({ level: "schleuse", folge: SCHLEUSE.folge, startwert: SCHLEUSE.startwert, tempo: 4, vorher: lookSetzen });
    const zl = await Promise.all(geraete.map(zustand));
    const sortiert = (x) => [...(x ?? [])].sort().join();
    pruefe(sortiert(zl[1].partnerLook) === sortiert(Object.values(LOOKS[0])) && sortiert(zl[0].partnerLook) === sortiert(Object.values(LOOKS[1])),
      `der Look reist im hallo: Gast kennt ${zl[1].partnerLook?.join("+")}, Gastgeber kennt ${zl[0].partnerLook?.join("+")}`);
    const tex = await Promise.all(geraete.map((g) => g.werten(`messhaken.scene.getScene("probe").woelfe.map((w) => w.aussehen.textur)`)));
    pruefe(tex[0].join() === tex[1].join() && tex[0][0] !== tex[0][1] && tex[0].every((t) => t.startsWith("wolf~")),
      `beide Geraete zeigen beide Woelfe im jeweils eigenen Look (${tex.map((t) => t.join("/")).join(" | ")})`);
    if (FOTOS) {
      await warten((z) => z.every((x) => x.bild >= 240), 30_000, "Bild 240");
      for (const [i, g] of geraete.entries()) {
        const b = await g.werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
        writeFileSync(join(FOTOS, `fern-looks-geraet${i + 1}.png`), Buffer.from(b, "base64"));
      }
    }
    const vorher = await Promise.all(geraete.map(konto));
    gleichPruefen(await laufBeenden({ frist: 240_000 }), erwartetAus(SCHLEUSE));
    // Jedes Geraet schreibt es seinem eigenen aktiven Profil gut (ADR 0078), im Teil "zusammen".
    let nachher = await Promise.all(geraete.map(konto));
    for (let i = 0; i < 20 && !nachher.every((k) => k.zusammen.schleuse); i++) { await schlaf(100); nachher = await Promise.all(geraete.map(konto)); }
    const rang = nachher[0].zusammen.schleuse?.rang;
    pruefe(!!rang && nachher.every((k) => k.zusammen.schleuse?.rang === rang && !k.allein.schleuse),
      `beide Geraete merken sich die Schleuse zusammen geschafft (${nachher.map((k) => k.zusammen.schleuse?.rang).join(", ")})`);
    pruefe(nachher[0].id !== nachher[1].id && nachher.every((k) => k.schluessel.includes(`fehntjer-woelfe:profil:${k.id}:zusammen`)),
      `je im eigenen Profil (${nachher.map((k) => k.id).join(" und ")})`);
    const dazu = nachher.map((k, i) => k.punkte - vorher[i].punkte);
    pruefe(dazu.every((d) => d === rangPunkte(rang) + ABSCHLUSSPUNKTE),
      `beide bekommen Punkte: ${dazu.join(" und ")} (${rang} ${rangPunkte(rang)} + ${ABSCHLUSSPUNKTE} fuers Tor)`);
    // Wo "+N" aufstieg, steht im Flug; die Kamera ist seitdem vielleicht weitergerueckt. Darum nur: naeher am eigenen Wolf.
    const fluege = await Promise.all(geraete.map((g) => g.werten(`(() => { const s = messhaken.scene.getScene("probe"), f = s.punkteFlug;
      const v = s.koopKamera.sicht(), x = (i) => (s.woelfe[i].wolf.x - v.x) * v.zoom;
      return { dazu: f.dazu, von: f.von.x, woelfe: [x(0), x(1)] }; })()`)));
    pruefe(fluege.every((f, i) => f.dazu === dazu[i]), "auf beiden Geraeten fliegt am Ziel „+N“ in den Zaehler");
    pruefe(fluege.every((f, i) => Math.abs(f.von - f.woelfe[i]) < Math.abs(f.von - f.woelfe[1 - i])),
      `... jeweils vom eigenen Wolf aus (${fluege.map((f, i) => `Geraet ${i + 1}: bei ${f.von.toFixed(0)}, Woelfe ${f.woelfe.map((w) => w.toFixed(0)).join("/")}`).join("; ")})`);
    if (FOTOS) for (const [i, g] of geraete.entries()) {
      const b = await g.werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
      writeFileSync(join(FOTOS, `fern-schleuse-geraet${i + 1}.png`), Buffer.from(b, "base64"));
    }
  },
  async langsam() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 200, schwankung: 60, stau: { alle: 2000, dauer: 300 } }));
    const { start } = await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    console.log(`         (gemessen: D = ${start.verzoegerung})`);
    // 200 ms hin und zurueck sind 6 Bilder fuer eine Richtung, plus zwei: das groesste D (ADR 0077).
    pruefe(start.verzoegerung === 8, "bei 200 ms Laufzeit waehlt der Gastgeber D = 8");
    gleichPruefen(await laufBeenden({ frist: 120_000 }), erwartetAus(KOOP));
  },
  async abweichung() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 80, schwankung: 40 }));
    await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    await warten((z) => z[1].bild >= 300, 30_000, "Gast bei Bild 300");
    await geraete[1].werten(`${H}.verstellen()`);
    const l = await laufBeenden({ frist: 90_000 });
    const meldungen = (await zustand(geraete[0])).meldungen, m = meldungen.map((x) => x.art);
    pruefe(m.includes("abweichung") && m.includes("stand-gesendet") && m.includes("gleich-nach-laden"),
      `der Gastgeber merkt es und schickt den Stand (${[...new Set(m)].join(", ")})`);
    pruefe(l[0]?.ergebnis.neuSynchronisiert === 1, "genau eine Neu-Synchronisation");
    gleichPruefen(l, erwartetAus(KOOP), meldungen.find((x) => x.art === "stand-gesendet")?.bild ?? 0);
  },
  async abriss() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 80, schwankung: 20 }));
    await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    await warten((z) => z[1].bild >= 400, 30_000, "Gast bei Bild 400");
    leitungen[1].abreissen(3000);
    const w = await warten((z) => z[0].verbindung === "partner-weg" && z[1].verbindung === "getrennt", 5000, "beide merken den Abriss");
    pruefe(true, `waehrend des Abrisses: Gastgeber ${w[0].verbindung}, Gast ${w[1].verbindung}`);
    await warten((z) => z.every((x) => x.verbindung === "verbunden"), 15_000, "wieder verbunden");
    pruefe(true, "nach dem Abriss: beide wieder verbunden");
    gleichPruefen(await laufBeenden({ frist: 90_000 }), erwartetAus(KOOP));
  },
  /*
   * Abriss, und waehrend die Leitung weg ist, laufen die Geraete auseinander: Beim
   * Gastgeber (`blase`) oder beim Gast (`blasegast`) kommt Spieler 1 in die Blase.
   * Nach dem Wiederverbinden merkt der Gastgeber die Abweichung und schickt seinen
   * Stand. Danach muss Spieler 1 auf beiden Geraeten dasselbe tun - in der Blase
   * fliegen oder stehen. Bis zum 29.12.2026 trug der Stand die Blase von Spieler 1
   * nicht: Beim Gast blieb sie haengen (er spielte weiter, die Blase ging mit) oder
   * fehlte (er ging an die Fahne, der Gastgeber holte ihn mit der Blase ab).
   */
  async blase() { await blaseNachAbriss(0); },
  async blasegast() { await blaseNachAbriss(1); },
  async probe() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 60, schwankung: 30 }));
    const b = bestweg("probe");
    // Spieler 2 drueckt nichts; der Bildrand und die Blase nehmen ihn mit. (Dieselben Tasten wie Spieler 1
    // gingen nicht: Die Woelfe stuenden sich im Weg. Rechts halten ging nur, solange er nach dem Platzen
    // der Blase durch den Boden fiel; seitdem steht er oben, und Spieler 1 schafft den Bestweg nicht mehr.)
    const folge = b.folge.map(({ t, n }) => ({ t: `${t}|`, n }));
    await laufStarten({ level: "probe", folge, startwert: b.startwert, tempo: 3 });
    const l = await laufBeenden({ frist: 240_000 });
    gleichPruefen(l);
    pruefe(l[0]?.ergebnis.ende === "geschafft" && l[0].ergebnis.bilder === b.bilder,
      `Bestweg online geschafft, in Bild ${l[0]?.ergebnis.bilder} wie allein (${b.bilder})`);
    // Wie die Bestenliste: ein frisches Spiel, die Aufzeichnung nachgespielt.
    const lauf = l[0];
    const g = geraete[0];
    const url = new URL(SPIEL_URL); url.searchParams.set("level", lauf.level); url.searchParams.set("spieler", "2");
    await g.werten(`(() => { ${H}.verlassen(); location.href = ${jsWert(url.href)}; return true; })()`);
    await schlaf(800);
    for (let i = 0; i < 150; i++) {
      if (await g.werten(`!!messhaken?.scene.getScene("probe")?.woelfe?.[1]?.wolf?.body`).catch(() => false)) break;
      await schlaf(200);
    }
    const n = await g.werten(`(async () => { const e = await messhaken.scene.getScene("probe").botFolge(null, ${jsWert(lauf.folge)},
      ${jsWert({ startwert: lauf.startwert, pruefAlle: 60, zellenAlle: 0 })});
      return { ende: e.ende, bilder: e.bilder, endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen }; })()`);
    pruefe(n.ende === "geschafft" && n.bilder === lauf.ergebnis.bilder && n.endPruefsumme === lauf.ergebnis.endPruefsumme
      && n.pruefsummen.join() === lauf.ergebnis.pruefsummen.join(),
      `nachgespielt wie die Bestenliste: ${n.ende}, Bild ${n.bilder}, ${n.endPruefsumme}`);
  },
  async allein() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 40 }));
    await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    await warten((z) => z[1].bild >= 200, 30_000, "Gast bei Bild 200");
    await geraete[1].werten(`${H}.verlassen()`);
    const z = await warten((x) => x[0].verbindung === "allein", 5000, "Gastgeber allein");
    const vorher = z[0].bild;
    await schlaf(1500);
    const nachher = (await zustand(geraete[0])).bild;
    pruefe(nachher > vorher + 30, `der Gastgeber spielt allein weiter (Bild ${vorher} -> ${nachher})`);
    const a = await geraete[0].werten(`${H}.aufzeichnung()`);
    pruefe(a?.ergebnis.allein?.platz === 1, `Aufzeichnung: Spieler 2 drueckt ab Bild ${a?.ergebnis.allein?.ab} nichts mehr`);
  },
  async fragen() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 60, schwankung: 20 }));
    const [a, b] = geraete;
    const { start } = await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    await warten((z) => z[1].bild >= 120, 30_000, "Gast bei Bild 120");
    // Nein.
    await taste(b, "r");
    let z = await warten((x) => x[0].frage?.von === 1, 3000, "Frage beim Gastgeber");
    const vorher = z[0].bild;
    pruefe(z[0].frage.was === "nochmal" && z[1].frage?.von === 1, "R beim Gast: beim Gastgeber steht „will nochmal von vorn“");
    pruefe(await a.werten(`messhaken.scene.getScene("probe").fern.frage.visible`), "die Frage ist zu sehen");
    await schlaf(800);
    z = await Promise.all(geraete.map(zustand));
    pruefe(z.every((x) => x.phase === "lauf") && z[0].bild > vorher + 20, `waehrend der Frage laeuft das Spiel (Bild ${vorher} -> ${z[0].bild})`);
    await taste(a, "Escape");
    z = await warten((x) => !x[0].frage && x[1].ausgang === "abgelehnt", 3000, "nein angekommen");
    pruefe(z.every((x) => x.start.lauf === start.lauf && x.phase === "lauf"), "Esc beim Gastgeber heisst nein: kein Neustart, beim Gast „sagt nein“");
    // Keine Antwort.
    await taste(a, "Escape");
    await warten((x) => x[1].frage?.von === 0 && x[1].frage.was === "auswahl", 3000, "Frage beim Gast");
    await schlaf(FRAGE_MS - 1500);
    pruefe(!!(await zustand(b)).frage, "kurz vor zehn Sekunden steht die Frage noch");
    z = await warten((x) => !x[0].frage && !x[1].frage, 4000, "Frage abgelaufen");
    pruefe(z[0].ausgang === "keine-antwort" && z.every((x) => x.phase === "lauf" && x.start.lauf === start.lauf),
      "nach zehn Sekunden ohne Antwort: Frage weg, „hat nicht geantwortet“, beide spielen weiter");
    // Zuruecknehmen mit dem roten Knopf.
    await taste(b, "r");
    await warten((x) => x[0].frage?.von === 1, 3000, "Frage beim Gastgeber");
    // Der rote Knopf, wie angetippt (das Kreuz unter "Warte auf …").
    await b.werten(`(() => { const r = messhaken.scene.getScene("probe").fern.frage.getByName("frage-nein").list[0];
      r.emit("pointerdown", {}, 0, 0, { stopPropagation() {} }); return true; })()`);
    z = await warten((x) => !x[0].frage && !x[1].frage, 3000, "Frage zurueckgenommen");
    pruefe(z.every((x) => x.start.lauf === start.lauf), "der Gast nimmt seine Frage zurueck: beim Gastgeber ist sie weg");
    // Ja.
    await taste(b, "r");
    await warten((x) => x[0].frage?.von === 1, 3000, "Frage beim Gastgeber");
    await taste(a, "Enter");
    z = await warten((x) => x.every((y) => y.laeuft && y.start?.lauf === start.lauf + 1), 8000, "beide im neuen Lauf");
    pruefe(z[0].bild < 300 && z[1].bild < 300, `Enter beim Gastgeber heisst ja: beide beginnen neu (Bild ${z[0].bild}, ${z[1].bild})`);
    gleichPruefen(await laufBeenden({ frist: 120_000 }), erwartetAus(KOOP));
  },
  async schlaeft() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 40 }));
    const [a, b] = geraete;
    await laufStarten({ level: "koop-probe", folge: KOOP.folge, startwert: KOOP.startwert });
    await warten((z) => z[1].bild >= 200, 30_000, "Gast bei Bild 200");
    // Wie ein Tab im Hintergrund: Kein Skript laeuft, keine Zeitgeber, keine Bilder, die
    // Leitung bleibt offen. Angehalten wird mit dem Debugger; Page.setWebLifecycleState
    // ("frozen") laedt die Seite im kopflosen Chrome beim Aufwecken neu. Waehrenddessen
    // wird den Gast nichts gefragt: Eine Frage an eine angehaltene Seite kehrt nicht zurueck.
    const cdpB = cdpVon(b);
    await cdpB("Debugger.enable");
    await cdpB("Debugger.pause");
    await schlaf(30_000);
    const za = await zustand(a);
    const tafel = await a.werten(`(() => { const f = messhaken.scene.getScene("probe").fern; return f.warten?.visible ? f.wartenText.text : null; })()`);
    pruefe(za.phase === "lauf" && za.verbindung === "verbunden" && /ist kurz weg\.\nWir warten noch \d+ (Sekunden|Minuten)\./.test(tafel ?? ""),
      `nach 30 s: Gastgeber wartet noch, nicht allein („${(tafel ?? "").replaceAll("\n", " ")}“)`);
    const zg = await anzeige(a);
    pruefe(zg?.farbe === FARBE.gelb, `oben gelb („${zg?.text}“)`);
    await cdpB("Debugger.resume");
    await cdpB("Debugger.disable");
    const l = await laufBeenden({ frist: 120_000 });
    const z = await Promise.all(geraete.map(zustand));
    pruefe(z.every((x) => x.verbindung === "verbunden"), "danach gemeinsam weiter, keiner allein");
    gleichPruefen(l, erwartetAus(KOOP));
  },
  async raum() {
    leitungen.forEach((l) => l.stellen({ laufzeit: 60, schwankung: 20 }));
    const [a, b] = geraete;
    const bw = bestweg("probe");
    // Spieler 2 drueckt nichts, wie im Lauf "probe": Mit rechts gehalten schafft Spieler 1 den Bestweg nicht.
    const folge = bw.folge.map(({ t, n }) => ({ t: `${t}|`, n }));
    const { start } = await laufStarten({ level: "probe", folge, startwert: bw.startwert, tempo: 3 });
    let z = await Promise.all(geraete.map(zustand));
    const [n0, n1] = z[0].namen.namen;
    pruefe(!!n0 && !!n1 && !/Spieler/.test(n0 + n1) && JSON.stringify(z[0].namen.namen) === JSON.stringify(z[1].namen.namen),
      `beide kennen dieselben Spielnamen (${n0}, ${n1})`);
    const schilder = (g) => g.werten(`messhaken.scene.getScene("probe").woelfe.map((w) => w.schild.text)`);
    const sa = await schilder(a), sb = await schilder(b);
    pruefe(sa[0] === `Du · ${n0}` && sa[1] === n1 && sb[0] === n0 && sb[1] === `Du · ${n1}`,
      `ueber den Woelfen: beim Gastgeber ${sa.join(" / ")}, beim Gast ${sb.join(" / ")}`);
    let za = await anzeige(a), zb = await anzeige(b);
    pruefe(za?.farbe === FARBE.gruen && zb?.farbe === FARBE.gruen && za.text === n1 && zb.text === n0,
      `im Level oben: gruen, mit dem Namen des anderen („${za?.text}“, „${zb?.text}“)`);
    await warten((x) => x[1].bild >= 300, 30_000, "Gast bei Bild 300");
    leitungen[1].abreissen(3000);
    await warten((x) => x[0].verbindung === "partner-weg" && x[1].verbindung === "getrennt", 5000, "beide merken den Abriss");
    za = await anzeige(a); zb = await anzeige(b);
    pruefe(za?.farbe === FARBE.gelb && zb?.farbe === FARBE.gelb, `beim Abriss: beide gelb („${za?.text}“, „${zb?.text}“)`);
    await warten((x) => x.every((y) => y.verbindung === "verbunden"), 15_000, "wieder verbunden");
    await schlaf(500);
    za = await anzeige(a); zb = await anzeige(b);
    pruefe(za?.farbe === FARBE.gruen && zb?.farbe === FARBE.gruen, "danach wieder gruen");
    const l = await laufBeenden({ frist: 240_000 });
    gleichPruefen(l);
    // Am Ziel braucht es kein Ja (Betreiber, 29.12.2026): Esc beim Gastgeber fuehrt beide hinaus.
    await taste(a, "Escape");
    // Der Szenenwechsel folgt der Phase ein Bild spaeter; dazwischen ist keine Szene aktiv.
    z = await warten((x) => x.every((y) => y.phase === "verbunden" && y.szene), 8000, "beide aus dem Level");
    pruefe(z[0].szene.includes("auswahl") && z[1].szene.includes("menue"), `am Ziel ohne Ja: Gastgeber in der Levelwahl, Gast im Raum (${z[0].szene} / ${z[1].szene})`);
    // Eine halbe Minute im Raum: laenger als die 20 s, nach denen eine stille Leitung als weg gilt.
    await schlaf(30_000);
    z = await Promise.all(geraete.map(zustand));
    za = await anzeige(a); zb = await anzeige(b);
    pruefe(z.every((x) => x.phase === "verbunden" && x.verbindung === "verbunden" && x.ampel === "gruen"),
      `nach 30 s im Raum: beide noch verbunden und gruen (${z.map((x) => `${x.verbindung}/${x.ampel}`).join(", ")})`);
    pruefe(za?.szene === "auswahl" && za.farbe === FARBE.gruen && zb?.szene === "menue" && zb.farbe === FARBE.gruen,
      "die Anzeige steht auch in Levelwahl und Raum, gruen");
    // Zurueck aus der Levelwahl: in den Raum, nicht hinaus.
    await taste(a, "Escape");
    z = await warten((x) => x[0].szene.includes("menue"), 5000, "Gastgeber im Raum");
    const knoepfe = await a.werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
    pruefe(z.every((x) => x.phase === "verbunden") && await a.werten(`messhaken.scene.getScene("menue").seite`) === "fernwarten"
      && knoepfe.includes("levelwahl") && knoepfe.includes("verlassen"), `Esc in der Levelwahl: zurueck in den Raum (${knoepfe.join(", ")})`);
    // Esc im Raum fuehrt nicht hinaus.
    await taste(a, "Escape");
    await schlaf(500);
    pruefe((await zustand(a)).phase === "verbunden", "Esc im Raum: der Raum bleibt offen");
    // Ein zweites Level im selben Raum.
    await a.werten(`${H}.zurLevelwahl()`);
    await warten((x) => x[0].szene.includes("auswahl"), 5000, "Gastgeber in der Levelwahl");
    await a.werten(`${H}.levelWaehlen("probe")`);
    z = await warten((x) => x.every((y) => y.laeuft && y.start?.lauf === start.lauf + 1), 15_000, "zweiter Lauf");
    pruefe(true, `derselbe Raum, zweiter Lauf (Lauf ${z[0].start.lauf})`);
    // Einer geht.
    await b.werten(`${H}.verlassen()`);
    await warten((x) => x[0].verbindung === "allein", 5000, "Gastgeber allein");
    za = await anzeige(a);
    pruefe(za?.farbe === FARBE.rot, `der Gast geht: beim Gastgeber steht die Anzeige rot („${za?.text}“)`);
  },
};

try {
  for (const [name, lauf] of Object.entries(LAEUFE)) {
    if (NUR && !NUR.includes(name)) continue;
    console.log(`${name}:`);
    const t0 = Date.now();
    try { await lauf(); } catch (e) { pruefe(false, e.message); }
    console.log(`         (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
} finally {
  for (const g of geraete) g.schliessen();
  for (const l of leitungen) await l.schliessen();
  await treff.schliessen();
}
console.log(rot ? `\n${rot} ROT` : "\nALLES GRUEN");
process.exit(rot ? 1 : 0);
