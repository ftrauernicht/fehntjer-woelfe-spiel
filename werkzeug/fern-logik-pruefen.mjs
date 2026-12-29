#!/usr/bin/env node
/**
 * ONLINE ZU ZWEIT OHNE BROWSER (ADR 0058) - Gleichlauf und Sitzung in Node.
 *
 *   node werkzeug/fern-logik-pruefen.mjs
 *
 * Zwei Sitzungen (src/logik/fern-sitzung.ts) unterhalten sich ueber eine
 * nachgebaute Leitung: Laufzeit, Schwankung, Stau (so zeigt sich Paketverlust
 * ueber TCP: alles kommt, aber spaeter, und in der Reihenfolge) und Abriss. Statt
 * des Spiels rechnet ein Spielzeug, das aus den Tasten beider je Bild einen
 * Zustand macht - jede vertauschte, fehlende oder doppelte Taste aendert ihn.
 * Die Zeit ist nachgebaut, jeder Lauf ist darum wiederholbar und dauert Sekunden.
 *
 * Geprueft wird:
 *   1. Nachrichten lesen und schreiben, und was verworfen wird.
 *   2. D aus der Laufzeit.
 *   3. Bei 0, 80 und 200 ms mit Schwankung und Stau enden beide Geraete gleich,
 *      und die Aufzeichnung (fern-lauf) ergibt nachgespielt dasselbe Ende.
 *   4. Eine erzwungene Abweichung: Der Gastgeber merkt sie, schickt den Stand,
 *      danach sind beide wieder gleich.
 *   5. Kurzer Abriss: Beide warten, danach geht es gleich weiter. Ein Abriss, den Geraet
 *      und Treff erst nach Sekunden merken, endet nicht allein, solange das Treff den Platz
 *      freihaelt; ein schlafender Tab bei offener Leitung nach 20 s schon (ADR 0075).
 *   6. Langer Abriss (ueber 20 s): Beide spielen allein weiter, die Aufzeichnung
 *      des Gastgebers ergibt nachgespielt sein Ende.
 *   7. Drei Abweichungen in fuenf Minuten beenden die Sitzung.
 *   8. Anderer Bau: kein Start. Ein Wunsch des Gasts startet den Lauf neu.
 *
 * Laeuft in der CI (Job "bauen"). Exit 0 gruen, 1 rot.
 */
import { deflateRawSync, inflateRawSync } from "node:zlib";
import {
  eingabeKodieren, eingabeLesen, standKodieren, standLesen, steuerLesen, weiterreichbar, anTreffLesen,
  istRaumCode, raumCodeAus, GRENZE, EINGABE_BILDER,
} from "../src/logik/fern-protokoll.ts";
import { verzoegerungAus, bildZeichen, SUMME_ALLE } from "../src/logik/fern.ts";
import { Sitzung } from "../src/logik/fern-sitzung.ts";

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

// --- 1. NACHRICHTEN ---------------------------------------------------------------------
console.log("Nachrichten:");
{
  const b = eingabeKodieren(7, 1234, [1, 2, 31, 0]);
  const e = eingabeLesen(b);
  pruefe(e && e.lauf === 7 && e.erstesBild === 1234 && [...e.masken].join() === "1,2,31,0", "Eingabe hin und zurueck");
  const kaputt = new Uint8Array(b); kaputt[8] = 32;
  pruefe(eingabeLesen(kaputt) === null, "Bit 5 gesetzt: verworfen");
  pruefe(eingabeLesen(b.slice(0, b.length - 1)) === null, "falsche Laenge: verworfen");
  const null0 = new Uint8Array(b); new DataView(null0.buffer).setUint32(2, 0, true);
  pruefe(eingabeLesen(null0) === null, "Bild 0: verworfen");
  let warf = false; try { eingabeKodieren(1, 1, new Array(EINGABE_BILDER + 1).fill(0)); } catch { warf = true; }
  pruefe(warf, `mehr als ${EINGABE_BILDER} Bilder je Nachricht: geht nicht`);
  const s = standLesen(standKodieren(3, 2, 600, new Uint8Array([9, 8, 7])));
  pruefe(s && s.lauf === 3 && s.epoche === 2 && s.bild === 600 && s.gepackt.length === 3, "Stand-Kopf hin und zurueck");
  pruefe(steuerLesen('{"art":"summe","lauf":1,"epoche":0,"bild":60,"summe":"0badf00d"}')?.art === "summe", "Summe lesbar");
  pruefe(steuerLesen('{"art":"summe","lauf":1,"epoche":0,"bild":60,"summe":"xyz"}') === null, "Summe mit falscher Form: verworfen");
  pruefe(steuerLesen('{"art":"emote","nr":3}') === null, "Emote 3 gibt es nicht");
  pruefe(steuerLesen('{"art":"text","text":"hallo"}') === null, "unbekannte Art (etwa freier Text): verworfen");
  pruefe(steuerLesen("x".repeat(GRENZE.text + 1)) === null, "zu lang: verworfen");
  pruefe(steuerLesen('{"art":"hallo","fassung":1,"bau":"<b>","name":1,"zahl":2}') === null, "Bau mit fremden Zeichen: verworfen");
  pruefe(!weiterreichbar('{"art":"raum"}') && weiterreichbar('{"art":"summe"}'), "Treff reicht keine eigene Art weiter");
  pruefe(!weiterreichbar(new Uint8Array([3, 0, 0])) && !weiterreichbar(new Uint8Array(GRENZE.eingabe + 1).fill(1)),
    "Treff: unbekannte Art und zu grosse Eingabe nicht");
  pruefe(anTreffLesen('{"art":"beitreten","fassung":1,"code":["ball","wolf","tee"]}')?.art === "beitreten"
      && anTreffLesen('{"art":"beitreten","fassung":1,"code":["ball","wolf"]}') === null, "Raumcode: drei Bildwoerter");
  pruefe(istRaumCode(raumCodeAus([0, 15, 16])) && raumCodeAus([0, 15, 16]).join() === "ball,heuballen,ball", "Raumcode aus Zufall");
  pruefe(bildZeichen(0b00011, 0) === "RL" && bildZeichen(0b10010, 0b00101) === "RS|LJ", "Bildzeichen wie tastenZeichen");
}

// --- 2. D -------------------------------------------------------------------------------
console.log("Eingabeverzoegerung:");
pruefe(verzoegerungAus(null) === 4, "ohne Messung 4");
pruefe(verzoegerungAus(10) === 3 && verzoegerungAus(70) === 5 && verzoegerungAus(400) === 5, "aus 10/70/400 ms: 3/5/5");

// --- DIE NACHGEBAUTE WELT ------------------------------------------------------------------

/** Kleiner fester Zufall (mulberry32). */
function zufallAus(s) {
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Das Spielzeug: ein Zustand aus Startwert und den Tasten beider je Bild. */
class Spielzeug {
  constructor(startwert) { this.s = startwert >>> 0; this.bild = 0; }
  schritt(m0, m1) {
    this.bild++;
    this.s = Math.imul(this.s ^ (m0 | (m1 << 5)) ^ (this.bild * 2654435761), 0x9e3779b1) >>> 0;
  }
  summe() { return this.s.toString(16).padStart(8, "0"); }
  standSichern() { return JSON.stringify({ s: this.s, bild: this.bild, polster: "x".repeat(2000) }); }
  standLaden(text, bild) { const j = JSON.parse(text); this.s = j.s; this.bild = bild; }
}

/** Eine Taste je Spieler und Bild, in Abschnitten wie ein Kind sie drueckt. */
function folgeAus(saat, n) {
  const z = zufallAus(saat), m = [0];
  let jetzt = 0, rest = 0;
  for (let f = 1; f <= n; f++) {
    if (rest-- <= 0) { jetzt = Math.floor(z() * 32); rest = 3 + Math.floor(z() * 25); }
    m[f] = jetzt;
  }
  return m;
}

/** Wie viele Pack-Auftraege unterwegs sind: Nur dann muss die nachgebaute Zeit auf sie warten. */
let offen = 0;
const spaet = (f) => { offen++; return new Promise((r) => setImmediate(() => { offen--; r(f()); })); };
const packer = {
  packen: (t) => spaet(() => new Uint8Array(deflateRawSync(Buffer.from(t, "utf8")))),
  entpacken: (b) => spaet(() => inflateRawSync(Buffer.from(b)).toString("utf8")),
};

/** Eine Aufzeichnung nachspielen wie die Bestenliste: Folge lesen, Spielzeug rechnen. */
function nachspielen(lauf) {
  const z = new Spielzeug(lauf.startwert), bit = { R: 1, L: 0, J: 2, D: 3, S: 4 };
  const maske = (t) => [...t].reduce((m, c) => m | (1 << bit[c]), 0);
  for (const { t, n } of lauf.folge) {
    const [a, b = ""] = t.split("|");
    for (let i = 0; i < n; i++) z.schritt(maske(a), maske(b));
  }
  return z;
}

/**
 * ZWEI GERAETE UND EINE LEITUNG, nach einer nachgebauten Uhr. Jedes Geraet macht
 * je Browserbild (B ist etwas langsamer) hoechstens zwei Spielbilder, wie
 * src/spiel/fern-spiel.ts.
 */
function welt({ laufzeit = 0, schwankung = 0, stau = null, bilder = 2400, bauB = "bau-1", saat = 1 } = {}) {
  let jetzt = 0;
  const ereignisse = [];
  const spaeter = (t, f) => { ereignisse.push({ t, f }); };
  const z = zufallAus(saat);
  const folgen = [folgeAus(saat * 11 + 1, bilder + 10), folgeAus(saat * 13 + 2, bilder + 10)];
  const geraete = [];
  let getrenntBis = -1, abrissNr = 0;
  /** Je Richtung: wann die letzte Nachricht ankam - TCP haelt die Reihenfolge. */
  const zuletzt = [0, 0];

  const leitung = (von, n) => {
    if (jetzt < getrenntBis) return;                       // unterwegs verloren
    const nr = abrissNr;
    let t = jetzt + laufzeit / 2 + z() * schwankung;
    if (stau && Math.floor(jetzt / stau.alle) !== Math.floor((jetzt - stau.dauer) / stau.alle)) t += stau.dauer;
    t = Math.max(t, zuletzt[von]);
    zuletzt[von] = t;
    spaeter(t, () => { if (nr === abrissNr) geraete[1 - von].sitzung.empfangen(n); });
  };

  for (const platz of [0, 1]) {
    const g = { platz, spiel: null, gl: null, ende: null, laeufe: 0, meldungen: [], emotes: [], wahl: 0, haltBei: bilder };
    g.sitzung = new Sitzung({
      platz, bau: platz === 0 ? "bau-1" : bauB, name: 10 + platz, zahl: 7,
      senden: (n) => leitung(platz, n), schliessen: () => { g.zu = true; },
      uhr: () => jetzt, startwert: () => 4242 + g.laeufe, packer,
      levelPruefsumme: (l) => (l === "probe" ? "0badf00d" : null), naechstesLevel: () => null,
      melden: (m) => g.meldungen.push(m),
      spiel: {
        laufBeginnen: (start) => {
          g.laeufe++;
          g.spiel = new Spielzeug(start.startwert);
          // Die Szene braucht unterschiedlich lange, bis sie steht.
          spaeter(jetzt + 50 + z() * 400, () => {
            g.gl = g.sitzung.szeneBereit({
              summe: () => g.spiel.summe(), standSichern: () => g.spiel.standSichern(),
              standLaden: (t, b) => g.spiel.standLaden(t, b),
            });
          });
        },
        zurWahl: () => { g.wahl++; g.gl = null; },
        ende: (grund) => { g.ende = grund; },
        emote: (p, nr) => g.emotes.push([p, nr]),
        geschafft: () => false,
        geaendert: () => {},
      },
    });
    g.sitzung.lokal = (f) => folgen[platz][f] ?? 0;
    geraete.push(g);
  }

  const takt = (g, ms) => {
    spaeter(jetzt + ms, () => {
      g.sitzung.takt();
      const gl = g.sitzung.gleichlauf;
      if (gl && g.spiel) {
        for (let i = 0; i < 2 && gl.bild < g.haltBei; i++) {
          const m = gl.bildHolen();
          if (!m) break;
          g.spiel.schritt(m[0], m[1]);
          gl.nachBild();
        }
        gl.abschicken();
      }
      takt(g, ms);
    });
  };
  takt(geraete[0], 1000 / 60);
  takt(geraete[1], 1000 / 59);

  /**
   * Die Zeit laufen lassen. Packen und Entpacken des Stands sind asynchron wie im
   * Browser: Nach jedem Ereignis kommen erst die erledigten Versprechen dran.
   */
  const laufen = async (bis, halt = () => false) => {
    while (ereignisse.length && jetzt < bis && !halt()) {
      ereignisse.sort((a, b) => a.t - b.t);
      const e = ereignisse.shift();
      jetzt = Math.max(jetzt, e.t);
      e.f();
      if (offen > 0) await new Promise((r) => setImmediate(r));
    }
  };

  /** Beide Sitzungen kennen sich (wie nach "da" vom Treff). */
  const verbinden = () => { geraete[0].sitzung.partnerDa(); geraete[1].sitzung.partnerDa(); };

  /** Die Verbindung von `wer` reisst fuer `ms` ab. Was unterwegs ist, geht verloren. */
  const abriss = (wer, ms) => {
    abrissNr++;
    getrenntBis = jetzt + ms;
    zuletzt[0] = zuletzt[1] = jetzt;
    geraete[wer].sitzung.getrennt();
    geraete[1 - wer].sitzung.partnerWeg();
    if (ms < 20_000) spaeter(jetzt + ms, () => {
      geraete[wer].sitzung.wiederverbunden(true);
      geraete[1 - wer].sitzung.partnerZurueck();
    });
  };

  /**
   * Ein Abriss, wie er am Handy aussieht: Die Leitung von `wer` ist ab sofort tot,
   * aber gemerkt wird es spaeter - vom Geraet selbst nach `gemerkt` ms, vom Treff
   * (und damit vom anderen, "weg") nach `gemeldet` ms. Nach `zurueck` ms ist `wer`
   * wieder da. Das Treff haelt den Platz WIEDERKOMMEN_MS ab seiner Meldung frei.
   */
  const abrissSpaet = (wer, { gemerkt, gemeldet, zurueck }) => {
    abrissNr++;
    getrenntBis = jetzt + zurueck;
    zuletzt[0] = zuletzt[1] = jetzt;
    spaeter(jetzt + gemerkt, () => geraete[wer].sitzung.getrennt());
    spaeter(jetzt + gemeldet, () => geraete[1 - wer].sitzung.partnerWeg());
    spaeter(jetzt + zurueck, () => {
      geraete[wer].sitzung.wiederverbunden(true);
      geraete[1 - wer].sitzung.partnerZurueck();
    });
  };

  return { geraete, laufen, verbinden, abriss, abrissSpaet, jetzt: () => jetzt, bilder };
}

const fertig = (w) => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= w.bilder || g.ende);

function gleichPruefen(w, name) {
  const [a, b] = w.geraete;
  const ga = a.sitzung.gleichlauf, gb = b.sitzung.gleichlauf;
  pruefe(ga?.bild === w.bilder && gb?.bild === w.bilder, `${name}: beide bei Bild ${w.bilder} (${ga?.bild}, ${gb?.bild})`);
  pruefe(a.spiel.summe() === b.spiel.summe(), `${name}: gleiche Endsumme (${a.spiel.summe()}, ${b.spiel.summe()})`);
  const la = a.sitzung.aufzeichnung("abgebrochen", a.spiel.summe()), lb = b.sitzung.aufzeichnung("abgebrochen", b.spiel.summe());
  pruefe(JSON.stringify(la.folge) === JSON.stringify(lb.folge), `${name}: beide Aufzeichnungen haben dieselbe Folge (${la.folge.length} Abschnitte)`);
  pruefe(nachspielen(la).summe() === la.ergebnis.endPruefsumme, `${name}: Aufzeichnung nachgespielt ergibt die Endsumme`);
  pruefe(la.ergebnis.pruefsummen.length === Math.floor(w.bilder / SUMME_ALLE), `${name}: ${la.ergebnis.pruefsummen.length} Pruefsummen aufgezeichnet`);
  return la;
}

// --- 3. LAUFZEIT, SCHWANKUNG, STAU ----------------------------------------------------------
for (const [name, wahl] of [
  ["0 ms", { laufzeit: 0 }],
  ["80 ms, Schwankung 40", { laufzeit: 80, schwankung: 40, saat: 2 }],
  ["200 ms, Schwankung 60, Stau 300 ms alle 2 s", { laufzeit: 200, schwankung: 60, stau: { alle: 2000, dauer: 300 }, saat: 3 }],
]) {
  console.log(`Leitung ${name}:`);
  const w = welt(wahl);
  w.verbinden();
  await w.laufen(2000);
  pruefe(w.geraete.every((g) => g.sitzung.verbindung === "verbunden"), "beide verbunden, gleicher Bau");
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => fertig(w));
  const D = w.geraete[0].sitzung.start?.verzoegerung;
  pruefe(D === w.geraete[1].sitzung.start?.verzoegerung, `beide mit derselben Verzoegerung D = ${D}`);
  gleichPruefen(w, name);
  pruefe(!w.geraete.some((g) => g.meldungen.some((m) => m.art === "abweichung")), "keine Abweichung");
  console.log(`         (${(w.jetzt() / 1000).toFixed(1)} s nachgebaute Zeit fuer ${w.bilder} Bilder)`);
}

// --- 4. ERZWUNGENE ABWEICHUNG ------------------------------------------------------------------
console.log("Erzwungene Abweichung:");
{
  const w = welt({ laufzeit: 60, schwankung: 20, saat: 4 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[1].sitzung.gleichlauf?.bild ?? 0) >= 1000);
  w.geraete[1].spiel.s ^= 1;                                            // ein Bit beim Gast
  await w.laufen(600_000, () => fertig(w));
  const m = w.geraete[0].meldungen.map((x) => x.art);
  pruefe(m.includes("abweichung") && m.includes("stand-gesendet") && m.includes("gleich-nach-laden"),
    `Gastgeber: ${[...new Set(m)].filter((x) => x !== "rundlauf").join(", ")}`);
  pruefe(w.geraete[1].meldungen.some((x) => x.art === "stand-geladen"), "Gast hat den Stand geladen");
  const l = gleichPruefen(w, "nach dem Laden");
  pruefe(l.ergebnis.neuSynchronisiert === 1, "genau eine Neu-Synchronisation");
}

// --- 5. KURZER ABRISS --------------------------------------------------------------------------
console.log("Kurzer Abriss (3 s):");
{
  const w = welt({ laufzeit: 80, schwankung: 30, saat: 5 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 900);
  w.abriss(1, 3000);
  await w.laufen(w.jetzt() + 1500);
  pruefe(w.geraete[0].sitzung.verbindung === "partner-weg" && w.geraete[1].sitzung.verbindung === "getrennt",
    "waehrend des Abrisses: Gastgeber wartet, Gast ist getrennt");
  const vorher = w.geraete[0].sitzung.gleichlauf.bild;
  await w.laufen(w.jetzt() + 1000);
  pruefe(w.geraete[0].sitzung.gleichlauf.bild - vorher <= 6, "die Rechnung steht, solange der andere fehlt");
  await w.laufen(600_000, () => fertig(w));
  pruefe(w.geraete.every((g) => g.sitzung.verbindung === "verbunden"), "danach wieder verbunden");
  gleichPruefen(w, "nach dem Abriss");
}

// --- 5b. SPAET GEMERKTER ABRISS -----------------------------------------------------------------
/*
 * Am Handy merkt niemand sofort, dass die Leitung weg ist: Das Geraet selbst erst
 * nach ein paar Sekunden, das Treff spaeter (Lebenszeichen alle 15 s). Die Rechnung
 * steht aber vom ersten Augenblick an. Bis zum 29.12.2026 zaehlten die 20 Sekunden
 * beim Gastgeber ab diesem Stehen: Er spielte allein weiter, waehrend das Treff den
 * Platz noch freihielt, und der Gast kam in einen Raum zurueck, den es nicht mehr gab -
 * auf beiden Geraeten ging es getrennt weiter, die Woelfe standen verschieden.
 */
console.log("Spaet gemerkter Abriss (Gast merkt es nach 4 s, das Treff nach 6 s, zurueck nach 22 s):");
{
  const w = welt({ laufzeit: 80, schwankung: 30, saat: 9 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 900);
  w.abrissSpaet(1, { gemerkt: 4000, gemeldet: 6000, zurueck: 22_000 });
  await w.laufen(w.jetzt() + 21_000);
  pruefe(w.geraete[0].sitzung.verbindung === "partner-weg" && w.geraete[1].sitzung.verbindung === "getrennt",
    `nach 21 s wartet der Gastgeber noch, der Platz ist frei (${w.geraete[0].sitzung.verbindung}, ${w.geraete[1].sitzung.verbindung})`);
  await w.laufen(600_000, () => fertig(w));
  pruefe(w.geraete.every((g) => g.sitzung.verbindung === "verbunden"),
    `danach wieder verbunden, nicht allein (${w.geraete.map((g) => g.sitzung.verbindung).join(", ")})`);
  gleichPruefen(w, "nach dem spaet gemerkten Abriss");
}
console.log("Schlafender Tab (keine Eingaben, Leitung offen): nach 20 s allein weiter");
{
  const w = welt({ laufzeit: 40, saat: 10 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 600);
  w.geraete[1].haltBei = w.geraete[1].sitzung.gleichlauf.bild;       // der Gast rechnet und schickt nichts mehr
  await w.laufen(w.jetzt() + 25_000);
  pruefe(w.geraete[0].sitzung.verbindung === "allein", `der Gastgeber spielt allein weiter (${w.geraete[0].sitzung.verbindung})`);
}

// --- 6. LANGER ABRISS: ALLEIN WEITER ----------------------------------------------------------
console.log("Langer Abriss (ueber 20 s): allein weiter");
{
  const w = welt({ laufzeit: 40, saat: 6 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 600);
  w.abriss(1, 60_000);
  await w.laufen(600_000, () => fertig(w));
  const [a, b] = w.geraete;
  pruefe(a.sitzung.verbindung === "allein" && b.sitzung.verbindung === "allein", "beide spielen allein weiter");
  pruefe(a.sitzung.gleichlauf.bild === w.bilder && b.sitzung.gleichlauf.bild === w.bilder, "beide rechnen bis zum Ende");
  const la = a.sitzung.aufzeichnung("abgebrochen", a.spiel.summe());
  pruefe(la.ergebnis.allein?.platz === 1 && la.ergebnis.allein.ab > 600, `Aufzeichnung: Spieler 2 drueckt ab Bild ${la.ergebnis.allein?.ab} nichts`);
  pruefe(nachspielen(la).summe() === a.spiel.summe(), "Aufzeichnung des Gastgebers nachgespielt ergibt sein Ende");
  pruefe(a.zu && b.zu, "beide haben ihre Verbindung zum Treff geschlossen");
}

// --- 7. ZU OFT ABGEWICHEN -----------------------------------------------------------------------
console.log("Drei Abweichungen in fuenf Minuten:");
{
  const w = welt({ laufzeit: 30, saat: 7, bilder: 6000 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  for (const bei of [400, 1000, 1600, 2200]) {
    await w.laufen(600_000, () => (w.geraete[1].sitzung.gleichlauf?.bild ?? 0) >= bei || !!w.geraete[0].ende);
    if (w.geraete[1].spiel) w.geraete[1].spiel.s ^= 4;
  }
  await w.laufen(w.jetzt() + 30_000, () => !!w.geraete[0].ende && !!w.geraete[1].ende);
  pruefe(w.geraete[0].ende === "zu-oft-abgewichen" && w.geraete[1].ende === "zu-oft-abgewichen",
    `beide beendet: ${w.geraete[0].ende}, ${w.geraete[1].ende}`);
}

// --- 8. BAU UND WUNSCH ---------------------------------------------------------------------------
console.log("Bau und Wunsch:");
{
  const w = welt({ bauB: "bau-2" });
  w.verbinden(); await w.laufen(2000);
  pruefe(w.geraete[0].ende === "bau" && w.geraete[1].ende === "bau", "anderer Bau: kein Start, beide sollen neu laden");
}
{
  const w = welt({ laufzeit: 50, saat: 8, bilder: 600 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[1].sitzung.gleichlauf?.bild ?? 0) >= 300);
  w.geraete[1].sitzung.wunsch("nochmal");
  await w.laufen(w.jetzt() + 2000, () => w.geraete.every((g) => g.laeufe === 2));
  pruefe(w.geraete.every((g) => g.laeufe === 2), "R des Gasts: beide beginnen einen neuen Lauf");
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "zweiter Lauf");
  w.geraete[1].sitzung.emote(2);
  await w.laufen(w.jetzt() + 500);
  pruefe(w.geraete[0].emotes.some(([p, nr]) => p === 1 && nr === 2) && w.geraete[1].emotes.length === 1,
    "Emote des Gasts erscheint bei beiden ueber Spieler 2");
  w.geraete[1].sitzung.wunsch("auswahl");
  await w.laufen(w.jetzt() + 1000);
  pruefe(w.geraete.every((g) => g.wahl === 1), "Esc des Gasts: beide zurueck zur Levelwahl");
  w.geraete[1].sitzung.verlassen();
  await w.laufen(w.jetzt() + 1000);
  pruefe(w.geraete[1].ende === "verlassen" && w.geraete[0].ende === "partner-verlassen", "Gast geht: Sitzung fuer beide vorbei");
}

console.log(rot ? `\n${rot} ROT` : "\nALLES GRUEN");
process.exit(rot ? 1 : 0);
