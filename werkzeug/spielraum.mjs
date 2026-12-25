#!/usr/bin/env node
/**
 * WIE ENG IST EINE STELLE FUER EINEN MENSCHEN - nicht fuer einen Bot, der
 * aufs Bild genau drueckt (Hintergrund: wissen/2026-12-16-ein-level-vermessen.md).
 *
 * Aufruf (Spielserver mit eigenem Port, siehe docs/bot-und-pruefen.md, "Wiederholbar messen"):
 *   node werkzeug/spielraum.mjs [probe] --url http://localhost:5193/
 *        [--arbeiter 3] [--port 9510] [--je-stelle 3] [--nur-ziel]
 *        [--personen erwachsen:2,kind:4] [--wiederholungen 200] [--saat 1]
 *        [--weite 12] [--stellen kanal-214-232,haeufung-196-212]
 *        [--nicht-speichern] [--aus <pfad>] [--ohne-probe] [--nur-probe] [--roh]
 *
 *   --je-stelle <n>  ausser dem Zielweg noch n weitere Loesungen je Stelle
 *                    (die mit den meisten Zellen dahinter, wie lern-bericht.mjs
 *                    sie zaehlt); --nur-ziel = 0
 *   --personen       Name:sigma in Bildern (1/60 s) je Persona
 *   --weite <n>      Verschiebung je Tastendruck um +-1 ... +-n Bilder
 *
 * Schreibt probe/<level>-spielraum.json; lern-bericht.mjs zeigt es in der
 * Spalte "Spielraum" neben dem Wert des Lueckenberichts.
 *
 * WARUM DAS NOETIG IST
 *
 * Der Lerner findet je Zelle EINE Folge, die durchkommt - aufs Bild genau.
 * Ob ein Mensch sie trifft, sagt sie nicht. Und der Lueckenbericht misst
 * nur Wasserluecken, mit seiner eigenen festen Folge ab einem eingesetzten
 * Wolf. Hier wird an den Wegen des Lerners selbst gemessen, an jeder Stelle
 * des Berichts (Kanal, Steg, Kante, Gegnerhaeufung), und zwar zweimal:
 *
 *   FENSTER       Jedes Ereignis der Passage wird allein um +-1 ... +-12
 *                 Bilder verschoben, der Rest bleibt. Gezaehlt wird, welche
 *                 Verschiebungen noch durchkommen; das zusammenhaengende
 *                 Stueck um 0 ist das Fenster des Ereignisses, in ms und mit
 *                 denselben Schwellen wie der Lueckenbericht (urteilen()).
 *                 Das engste Ereignis ist das Fenster der Loesung.
 *   UNGENAUIGKEIT Alle Ereignisse der Passage zugleich, je um einen
 *                 normalverteilten Versatz (sigma je Persona), 200-mal.
 *                 Die Quote ist die Erfolgsaussicht dieser Loesung.
 *
 * WAS EIN EREIGNIS IST
 *
 *   Druck J/D/S   der ganze Druck wandert, die Haltedauer bleibt - so misst
 *                 auch der Lueckenbericht (fester Halt 0,22 s). "Zu frueh
 *                 gesprungen" ist ein anderer Fehler als "zu kurz gehalten".
 *   Loslassen     nur das Ende des Drucks wandert. Beim Springen entscheidet
 *                 es die Hoehe (SPRUNG_ABBRUCH, getippt 1 Kachel, gehalten 3).
 *   Richtung      ein Wechsel von rechts/links/stehen wandert.
 *
 * Eine Verschiebung, die es physisch nicht gibt (loslassen vor dem
 * Druecken, einen Druck hinter den naechsten derselben Taste schieben),
 * zaehlt nicht als Fehlschlag: Diese Seite des Fensters bleibt OFFEN und
 * gilt als voll. Sonst waere jeder kurze Tipper "SEHR ENG", nur weil man
 * ihn nicht um fuenf Bilder kuerzer halten kann. Nur die Methodenprobe
 * (siehe lueckeNachmessen) zaehlt sie als Fehlschlag, weil der
 * Lueckenbericht dort ebenfalls keinen Sprung bekommt.
 *
 * WAS DURCH HEISST
 *
 *   Stelle  lebend und AM BODEN bei x >= Ende der Stelle (die Zelle
 *           dahinter, auf festem Fuss - in der Luft ueber dem Ufer kann man
 *           noch zurueckfallen). Ein Treffer zaehlt nicht als Scheitern, die
 *           dritte Karte schon (sie ist ein Tod). Zusaetzliche Treffer
 *           werden getrennt gezaehlt.
 *   Luecke  fuer den Abgleich mit dem Lueckenbericht dessen eigenes Ziel:
 *           lebend bei x >= `ziel` der Luecke (botDrehbuch "geschafft").
 *
 * WIE ES SCHNELL BLEIBT
 *
 * Jeder Weg wird einmal vom Levelanfang abgespielt (Spur), ein zweites Mal
 * bis kurz vor die Stelle, und dort wird der Stand gesichert - er bleibt
 * in der Seite, nichts davon geht ueber CDP. Jede Variante laedt ihn
 * (~5 ms) und spielt nur die Passage. Vorher laeuft die unveraenderte
 * Passage aus dem Stand: Sie muss im selben Bild ankommen wie am Stueck,
 * sonst ist das Laden nicht treu und die Stelle wird nicht gemessen.
 *
 * WAS DAS MODELL NICHT KANN - bitte mitlesen, bevor man Zahlen glaubt
 *
 * - Die sigmas (Erwachsener 2 Bilder = 33 ms, Kind 4 Bilder = 67 ms) sind
 *   ANNAHMEN, nicht gemessen. Pruefbar erst mit Mitschnitten (Taste M).
 * - Der Mensch hier ist BLIND: Er drueckt nach der Uhr, nicht nach dem, was
 *   er sieht. Ein echter Spieler gleicht einen zu fruehen Sprung beim
 *   naechsten aus. Solange er mit "rechts" durchlaeuft, ist das gleich
 *   (die Figur ist zu jeder Zeit am selben Ort, ob sie springt oder
 *   nicht); bei Halten, Warten und Wenden unterschaetzt das Modell den
 *   Menschen.
 * - Gemessen wird die Loesung des LERNERS. Ein Mensch nimmt vielleicht
 *   einen anderen, bequemeren Weg - darum mehrere Loesungen je Stelle, und
 *   der Bericht nennt die beste.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { messChrome } from "./mess-chrome.mjs";
import { folgenAufloesen, levelLaden, NAME_OK, ORT } from "./lern-level.mjs";
import { auswerten } from "./lern-bericht.mjs";

// ------------------------------------------------------------ Schalter --

const ARG = process.argv.slice(2);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const hat = (n) => ARG.includes(n);
const MIT_WERT = new Set(["--arbeiter", "--port", "--je-stelle", "--personen", "--wiederholungen",
  "--saat", "--weite", "--stellen", "--url", "--aus"]);
const FREI = ARG.filter((a, i) => !a.startsWith("--") && !MIT_WERT.has(ARG[i - 1]));
const LEVEL = FREI[0] ?? "probe";
const PERSONA = "durchkommer";
if (!NAME_OK.test(LEVEL)) { console.error("Aufruf: spielraum.mjs [level] [--schalter]"); process.exit(2); }
const URL_SPIEL = schalter("--url", process.env.SPIEL_URL ?? "http://localhost:5180/");
const ARBEITER = Math.max(1, Math.min(3, Number(schalter("--arbeiter", 3))));
const PORT = Number(schalter("--port", 9510));
const JE_STELLE = hat("--nur-ziel") ? 0 : Math.max(0, Number(schalter("--je-stelle", 3)));
const WIEDERHOLUNGEN = Math.max(1, Number(schalter("--wiederholungen", 200)));
const SAAT = Number(schalter("--saat", 1));
const WEITE = Math.max(1, Math.min(30, Number(schalter("--weite", 12))));
const NUR_STELLEN = schalter("--stellen", null)?.split(",") ?? null;
/**
 * Nur die Methodenprobe neu rechnen und in ein vorhandenes Ergebnis
 * einsetzen - sie dauert eine Minute, die Stellen eine halbe Stunde.
 */
const NUR_PROBE = hat("--nur-probe");
/** Jede Loesung auch geglaettet messen (siehe glaetten); --roh schaltet es ab. */
const GLAETTEN = !hat("--roh");
const SPEICHERN = !hat("--nicht-speichern");
/** Wohin geschrieben wird; ein Probelauf an wenigen Stellen soll das echte Ergebnis nicht ueberschreiben. */
const AUS = schalter("--aus", join(ORT, "probe", `${LEVEL}-spielraum.json`));
/**
 * DIE PERSONAS - Streuung je Tastendruck in Bildern. Beides Annahmen (siehe
 * Kopf); ein Schalter, damit ein Mitschnitt sie ersetzen kann, ohne dass
 * jemand den Code anfasst.
 */
const PERSONEN = Object.fromEntries(String(schalter("--personen", "erwachsen:2,kind:4"))
  .split(",").map((p) => p.split(":")).map(([n, s]) => [n, Number(s)]));
for (const [n, s] of Object.entries(PERSONEN))
  if (!NAME_OK.test(n) || !(s >= 0)) { console.error(`--personen: "${n}:${s}" ungueltig`); process.exit(2); }

/** Bilder, die eine Variante nach dem Ankunftsbild des Originals noch bekommt. */
const NACHLAUF = 90;
/** Ein Zellweg endet kurz hinter der Stelle; so lange laeuft er danach rechts weiter. */
const ANHANG = 120;
const BILD_MS = 1000 / 60;
const JE_AUFRUF = 30;

/** Dieselben Schwellen wie level-bericht.mjs, damit die Kategorien vergleichbar sind. */
export function urteilen(ms) {
  return ms < 60 ? "SEHR ENG" : ms < 120 ? "ENG" : ms < 400 ? "GUT" : "LASCH";
}

// ------------------------------------------------------------- Zufall --

/** mulberry32 - fest gesaet: dieselbe Saat, dieselben Versaetze, dieselbe Quote. */
function zufallMit(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Saat je Stelle, Loesung und Persona - unabhaengig davon, welcher Arbeiter sie rechnet. */
function saatFuer(...teile) {
  let h = 0x811c9dc5 ^ SAAT;
  for (const c of teile.join("|")) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h;
}
function normal(z) {
  const u = Math.max(1e-12, z()), v = z();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// ------------------------------------------------------------- Folgen --

/** Folge -> Tasten je Bild (Index i = Bild i+1). */
function ausbreiten(folge) {
  const m = [];
  for (const { t, n } of folge) for (let i = 0; i < n; i++) m.push(t);
  return m;
}
function verdichten(masken) {
  const f = [];
  for (const t of masken) { const l = f.at(-1); if (l && l.t === t) l.n++; else f.push({ t, n: 1 }); }
  return f;
}
/** Tasten in fester Reihenfolge, wie tastenZeichen() in bot-folge.ts. */
const zeichen = (set) => ["R", "L", "J", "D", "S"].filter((c) => set.has(c)).join("");

/**
 * DIE EREIGNISSE einer Passage: Bildindizes in [von, bis).
 * Druecke als Laeufe [a, b) je Taste, Richtungswechsel als Punkte.
 */
function ereignisseFinden(m, von, bis) {
  const aus = [];
  for (const c of ["J", "D", "S"]) {
    const laeufe = [];
    for (let i = 0; i < m.length; i++) {
      if (!m[i].includes(c)) continue;
      const a = i;
      while (i < m.length && m[i].includes(c)) i++;
      laeufe.push([a, i]);
    }
    for (let k = 0; k < laeufe.length; k++) {
      const [a, b] = laeufe[k];
      const vor = k > 0 ? laeufe[k - 1][1] : -Infinity, nach = k + 1 < laeufe.length ? laeufe[k + 1][0] : Infinity;
      if (a >= von && a < bis) aus.push({ art: "druck", taste: c, a, b, vor, nach });
      if (b >= von && b < bis) aus.push({ art: "loslassen", taste: c, a, b, vor, nach });
    }
  }
  const richtung = (t) => (t.includes("R") ? "R" : "") + (t.includes("L") ? "L" : "");
  const wechsel = [];
  for (let i = 1; i < m.length; i++) if (richtung(m[i]) !== richtung(m[i - 1])) wechsel.push(i);
  for (let k = 0; k < wechsel.length; k++) {
    const p = wechsel[k];
    if (p >= von && p < bis) aus.push({ art: "richtung", p, von: richtung(m[p - 1]) || "stehen",
      zu: richtung(m[p]) || "stehen", vor: k > 0 ? wechsel[k - 1] : 0,
      nach: k + 1 < wechsel.length ? wechsel[k + 1] : m.length });
  }
  return aus.sort((x, y) => (x.a ?? x.p) - (y.a ?? y.p));
}
const ereignisName = (e) => e.art === "richtung" ? `Richtung ${e.von}→${e.zu} bei Bild ${e.p + 1}`
  : `${e.art === "druck" ? "Druck" : "Loslassen"} ${e.taste} bei Bild ${(e.art === "druck" ? e.a : e.b) + 1}`;

/** Eine Taste in [a, b) setzen oder loeschen. */
function tasteSetzen(m, c, a, b, an) {
  for (let i = Math.max(0, a); i < Math.min(m.length, b); i++) {
    const s = new Set(m[i]);
    if (an) s.add(c); else s.delete(c);
    m[i] = zeichen(s);
  }
}
/** Richtung in [a, b) auf die von Bild `quelle` setzen, die anderen Tasten bleiben. */
function richtungKopieren(m, a, b, quelle) {
  const r = new Set([...quelle].filter((c) => c === "R" || c === "L"));
  for (let i = a; i < b; i++) {
    const s = new Set([...m[i]].filter((c) => c !== "R" && c !== "L"));
    for (const c of r) s.add(c);
    m[i] = zeichen(s);
  }
}

/**
 * EIN EREIGNIS UM k BILDER VERSCHIEBEN. Gibt die neue Maskenliste oder
 * null, wenn es diese Verschiebung physisch nicht gibt (siehe Kopf).
 * Zwischen zwei Druecken derselben Taste bleibt mindestens ein Bild frei -
 * sonst waeren es keine zwei Druecke mehr.
 */
function verschieben(m, e, k) {
  const n = m.slice();
  if (e.art === "druck") {
    const a = e.a + k, b = e.b + k;
    if (a <= e.vor || b >= e.nach || a < 0) return null;
    tasteSetzen(n, e.taste, e.a, e.b, false);
    tasteSetzen(n, e.taste, a, b, true);
    return n;
  }
  if (e.art === "loslassen") {
    const b = e.b + k;
    if (b <= e.a || b >= e.nach) return null;
    if (k < 0) tasteSetzen(n, e.taste, b, e.b, false); else tasteSetzen(n, e.taste, e.b, b, true);
    return n;
  }
  const p = e.p + k;
  if (p <= e.vor || p >= e.nach) return null;
  // Frueher wechseln: die Bilder davor bekommen schon die neue Richtung; spaeter: noch die alte.
  if (k < 0) richtungKopieren(n, p, e.p, m[e.p]); else richtungKopieren(n, e.p, p, m[e.p - 1]);
  return n;
}

/**
 * ALLE EREIGNISSE ZUGLEICH VERRAUSCHEN. Druck: der ganze Druck um d1,
 * sein Ende zusaetzlich um d2 (die Haltedauer streut auch) - beide
 * N(0, sigma), auf ganze Bilder gerundet. Richtung: der Wechsel um d.
 * Was dabei physisch unmoeglich wuerde, wird an die Grenze geklemmt: Man
 * kann nicht loslassen, bevor man drueckt.
 */
function verrauschen(m, ereignisse, sigma, z) {
  const n = m.slice();
  const rund = () => Math.round(normal(z) * sigma);
  // Druecke je Taste in Reihenfolge, damit sie einander nicht ueberholen.
  for (const c of ["J", "D", "S"]) {
    const dr = ereignisse.filter((e) => e.art === "druck" && e.taste === c);
    const los = new Set(ereignisse.filter((e) => e.art === "loslassen" && e.taste === c).map((e) => e.a));
    let frei = -Infinity;
    for (const e of dr) {
      const d1 = rund(), d2 = los.has(e.a) ? rund() : 0;
      let a = Math.max(e.a + d1, frei + 1, e.vor + 1, 0);
      let b = Math.max(a + 1, e.b + d1 + d2);
      if (e.nach !== Infinity) b = Math.min(b, e.nach - 1);
      if (b <= a) { a = e.a; b = e.b; }
      tasteSetzen(n, c, e.a, e.b, false);
      tasteSetzen(n, c, a, b, true);
      frei = b;
    }
    // Ein Loslassen ohne Druck in der Passage (Druck davor): nur das Ende.
    for (const e of ereignisse.filter((e) => e.art === "loslassen" && e.taste === c
                                            && !dr.some((d) => d.a === e.a))) {
      const b = Math.max(e.a + 1, Math.min(e.nach - 1, e.b + rund()));
      if (b < e.b) tasteSetzen(n, c, b, e.b, false); else tasteSetzen(n, c, e.b, b, true);
    }
  }
  const rw = ereignisse.filter((e) => e.art === "richtung");
  let frei = -Infinity;
  const neu = rw.map((e) => {
    const p = Math.max(e.p + rund(), frei + 1, e.vor + 1);
    frei = Math.min(p, e.nach - 1);
    return frei;
  });
  // Von hinten nach vorn anwenden, jeweils gegen die UNVERAENDERTE Folge.
  for (let k = rw.length - 1; k >= 0; k--) {
    const e = rw[k], p = neu[k];
    if (p < e.p) richtungKopieren(n, p, e.p, m[e.p]);
    else if (p > e.p) richtungKopieren(n, e.p, p, m[e.p - 1]);
  }
  return n;
}

// ---------------------------------------------------------- In der Seite --

/**
 * Was in der Seite laeuft: nur oeffentliche Wege der Szene (botFolge,
 * standSichern, standLaden). Die Staende bleiben hier, als JSON-Text: Ein
 * geladenes Objekt koennte die Szene mit Verweisen fuellen, die beim
 * naechsten Lauf weiterleben - aus dem Text entsteht jedes Mal ein frisches.
 */
const SEITE = `
globalThis.__spielraum = (() => {
  const hol = () => globalThis.messhaken.scene.getScene("probe");
  const staende = new Map();
  const HALT = { halt: true };
  async function spur(auftrag) {
    const s = hol();
    const sichern = new Map(auftrag.sichern.map((b) => [b, true]));
    const aus = [];
    const e = await s.botFolge(auftrag.startKachel ?? null, auftrag.folge, { startwert: auftrag.startwert,
      persona: auftrag.persona, verwundbar: auftrag.verwundbar ?? true, abbrechenBeiTod: true, zellenAlle: 1,
      beiZelle: (bild, zelle, l) => {
        aus.push([+l.x.toFixed(3), +l.y.toFixed(3), l.amBoden ? 1 : 0, l.lebt ? 1 : 0, l.treffer]);
        if (sichern.has(bild)) staende.set(auftrag.id + ":" + bild, JSON.stringify(s.standSichern()));
      } });
    return { ende: e.ende, bilder: e.bilder, spur: aus };
  }
  async function fahren(auftrag) {
    const s = hol();
    const roh = staende.get(auftrag.stand);
    if (!roh) throw new Error("Kein Stand " + auftrag.stand);
    const aus = [];
    for (const folge of auftrag.folgen) {
      s.standLaden(JSON.parse(roh));
      const erreicht = {};
      let offen = auftrag.ziele.length, letzte = null, ende = "budget";
      try {
        const e = await s.botFolge(null, folge, { persona: auftrag.persona, verwundbar: auftrag.verwundbar ?? true,
          abbrechenBeiTod: true, buchWeiter: true, vorlauf: 0, zellenAlle: 1,
          beiZelle: (bild, zelle, l) => {
            letzte = l;
            if (!l.lebt) return;
            for (const z of auftrag.ziele)
              if (erreicht[z.id] === undefined && l.x >= z.x && (!z.boden || l.amBoden)) {
                erreicht[z.id] = [bild, l.treffer]; offen--;
              }
            if (offen === 0) throw HALT;
          } });
        ende = e.ende === "fertig" ? "budget" : e.ende;
      } catch (f) { if (f !== HALT) throw f; ende = "ziele"; }
      aus.push([erreicht, ende, letzte ? +letzte.x.toFixed(2) : null]);
    }
    return aus;
  }
  /** Die Lage je Bild ab einem Stand - wie spur(), aber ohne Neustart. */
  async function spurAb(auftrag) {
    const s = hol();
    s.standLaden(JSON.parse(staende.get(auftrag.stand)));
    const aus = [];
    await s.botFolge(null, auftrag.folge, { verwundbar: true, abbrechenBeiTod: true, buchWeiter: true,
      vorlauf: 0, zellenAlle: 1,
      beiZelle: (bild, zelle, l) => aus.push([+l.x.toFixed(3), +l.y.toFixed(3), l.amBoden ? 1 : 0, l.lebt ? 1 : 0, l.treffer]) });
    return aus;
  }
  function vergessen(praefix) { for (const k of [...staende.keys()]) if (k.startsWith(praefix)) staende.delete(k); }
  function levelSumme() { return hol().mitschnittAnschluss().levelPruefsumme; }
  return { spur, spurAb, fahren, vergessen, levelSumme };
})();
"ok";
`;

// ------------------------------------------------------------ Arbeiter --

class Arbeiter {
  constructor(nr) { this.nr = nr; this.port = PORT + nr; this.laeufe = 0; this.spuren = new Map(); }
  async starten(summe) {
    this.chrome = await messChrome({ url: URL_SPIEL, level: LEVEL, port: this.port });
    await this.chrome.werten(SEITE);
    const s = await this.chrome.werten("__spielraum.levelSumme()");
    if (s !== summe) throw new Error(`Spiel auf ${URL_SPIEL} hat Leveldaten ${s}, das Archiv ${summe}.`
      + " Die Wege des Archivs gelten fuer ein anderes Level - erst den Lerner nachpruefen lassen.");
  }
  async fahren(stand, folgen, ziele, verwundbar = true) {
    const aus = [];
    for (let i = 0; i < folgen.length; i += JE_AUFRUF) {
      const teil = await this.chrome.werten(`__spielraum.fahren(${JSON.stringify({
        stand, persona: PERSONA, ziele, verwundbar, folgen: folgen.slice(i, i + JE_AUFRUF).map(verdichten) })})`);
      if (!Array.isArray(teil)) throw new Error(`Seite lieferte nichts (Port ${this.port})`);
      aus.push(...teil);
      this.laeufe += teil.length;
    }
    return aus;
  }
  /**
   * Die Spur eines Weges vom Levelanfang (oder, mit startKachel, vom
   * eingesetzten Wolf wie im Lueckenbericht); dabei die Staende fuer
   * `sichern` ablegen.
   */
  async spur(id, masken, startwert, sichern = [], { startKachel = null, verwundbar = true } = {}) {
    const r = await this.chrome.werten(`__spielraum.spur(${JSON.stringify({
      id, folge: verdichten(masken), startwert, persona: PERSONA, sichern, startKachel, verwundbar })})`);
    this.laeufe++;
    return r;
  }
}

// --------------------------------------------------------- Eine Stelle --

/**
 * Das zusammenhaengende Stueck um 0. ok[k] fuer k in -weite..weite;
 * null = diese Verschiebung gibt es nicht (offen, zaehlt als voll),
 * undefined = nicht gefahren (zaehlt als Ende).
 */
function fenster(ok, weite = WEITE) {
  let lo = 0, hi = 0, offenLo = false, offenHi = false;
  for (let k = -1; k >= -weite; k--) {
    if (ok[k] === null) { offenLo = true; lo = -weite; break; }
    if (!ok[k]) break;
    lo = k;
  }
  for (let k = 1; k <= weite; k++) {
    if (ok[k] === null) { offenHi = true; hi = weite; break; }
    if (!ok[k]) break;
    hi = k;
  }
  const gut = Object.entries(ok).filter(([k, v]) => v === true && Math.abs(k) <= weite).map(([k]) => Number(k));
  const ms = Math.round((hi - lo) * BILD_MS);
  // Wie im Lueckenbericht: Treffer jenseits einer Luecke im Fenster zaehlen
  // nicht mit, werden aber genannt - ein Kamm ist kein Fenster.
  return { lo, hi, ms, urteil: urteilen(ms), offen: offenLo || offenHi, durch: gut.length,
           moeglich: Object.entries(ok).filter(([k, v]) => v !== null && Math.abs(k) <= weite).length,
           ausserhalb: gut.filter((k) => k < lo || k > hi).length };
}

/**
 * DAS FENSTER VON A6. Gefahren wird +-WEITE (12 Bilder = 200 ms je Seite,
 * mehr ist kein Zittern mehr, sondern ein anderer Plan). Kommt eine Seite
 * dabei bis an den Rand, wird sie weiter verfolgt, bis feststeht, ob das
 * Fenster 400 ms (LASCH) erreicht: Der Druck des Lerners liegt selten in
 * der Mitte seines Fensters. Ohne das wurde aus den 483 ms des
 * Lueckenberichts bei 15-16,3 ein "GUT 333 ms" - dieselbe Folge, nur
 * abgeschnitten. Mehr als 400 ms wird nicht gemessen; LASCH heisst ">= 400".
 *
 * `fehlt`: Seiten, die am Ende ungefahrener Verschiebungen stehen - dort
 * muss noch gefahren werden, bevor das Fenster gilt.
 */
function fensterA6(ok) {
  const Z = 2 * WEITE;
  const seite = (sgn) => {
    let ende = 0;
    for (let q = 1; q <= Z; q++) {
      const v = ok[sgn * q];
      if (v === null) return { ende: Z, offen: true };
      if (v === undefined) return { ende, fehlt: true };
      if (!v) return { ende };
      ende = q;
    }
    return { ende };
  };
  const u = seite(-1), o = seite(1);
  const breite = Math.min(Z, u.ende + o.ende);
  const fehlt = breite >= Z ? [] : [...(u.fehlt ? [-1] : []), ...(o.fehlt ? [1] : [])];
  const ms = Math.round(breite * BILD_MS);
  const imBereich = Object.entries(ok).filter(([k, v]) => Math.abs(k) <= WEITE && v !== null);
  return { lo: -Math.min(u.ende, WEITE * 2), hi: Math.min(o.ende, WEITE * 2), ms, urteil: urteilen(ms),
           offen: !!(u.offen || o.offen), fehlt,
           durch: imBereich.filter(([, v]) => v === true).length, moeglich: imBereich.length,
           ausserhalb: Object.entries(ok).filter(([k, v]) => v === true && (k < -u.ende || k > o.ende)).length };
}

/**
 * Welcher Sprung traegt ueber eine Luecke? Gesucht wird zwischen dem Bild,
 * in dem der Wolf ihren Anfang erreicht, und dem, in dem er ihr Ende
 * hinter sich hat. Ist er dazwischen nie in der Luft, ist er hinueber
 * GELAUFEN (eine schmale Luecke traegt der Koerper). Sonst zaehlt der
 * Absprung vor dem ersten Bild in der Luft: ein J-Druck, der hoechstens 8
 * Bilder davor (Sprungpuffer 0,12 s) bis 7 Bilder danach (Kojotenzeit
 * 0,1 s) begann - ohne einen solchen ist er von der Kante GEFALLEN.
 *
 * Nicht die Mitte der Luecke: Am Zielweg landet der Wolf bei 220,34 mitten
 * ueber der Luecke 219,96-220,5 (er ueberbrueckt sie), und das hiess "am
 * Boden ueber der Luecke", obwohl ihn ein Sprung von Kachel 214 dorthin trug.
 */
function sprungUeber(spur, m, luecke, ab) {
  let fv = -1, fb = -1;
  for (let i = ab; i < spur.length; i++) {
    if (!spur[i][3]) break;
    if (fv < 0 && spur[i][0] >= luecke.von) fv = i;
    if (spur[i][0] >= luecke.bis) { fb = i; break; }
  }
  if (fv < 0 || fb < 0) return { fehlt: "Weg kommt nicht über die Lücke" };
  let luft = -1;
  for (let i = fv; i <= fb; i++) if (!spur[i][2]) { luft = i; break; }
  if (luft < 0) return { kein: "über die Lücke gelaufen (der Körper überbrückt sie)" };
  let fg = luft;
  while (fg > 0 && !spur[fg][2]) fg--;
  let best = null;
  for (let a = Math.max(0, fg - 8); a <= Math.min(m.length - 1, fg + 7); a++) {
    if (m[a].includes("J") && (a === 0 || !m[a - 1].includes("J"))) {
      if (best === null || Math.abs(a - fg) < Math.abs(best - fg)) best = a;
    }
  }
  if (best === null) return { kein: "kein Sprung - von der Kante gefallen oder gelaufen" };
  return { a: best };
}

/**
 * WIE DER WEG SPRINGT - damit ein Unterschied zum Lueckenbericht erklaerbar
 * wird, statt geraten. Der Lueckenbericht laeuft immer mit "rechts" an und
 * haelt den Sprung 0,22 s (13 Bilder); der Lerner tut das oft nicht.
 */
function sprungMerkmale(spur, m, a) {
  let b = a; while (b < m.length && m[b].includes("J")) b++;
  let ab = a; while (ab < spur.length && spur[ab][2]) ab++;          // erstes Bild in der Luft
  let auf = ab; while (auf < spur.length && !spur[auf][2]) auf++;     // wieder am Boden
  const tempo = ab >= 4 ? +((spur[ab - 1][0] - spur[ab - 4][0]) * 20).toFixed(2) : null;
  let ohneR = 0;
  for (let i = ab; i < auf; i++) if (!m[i].includes("R")) ohneR++;
  let stand = 0;
  for (let i = Math.max(0, a - 30); i < a; i++) if (!m[i].includes("R") && !m[i].includes("L")) stand++;
  return { haltenBilder: b - a, tempoAbsprung: tempo, flugBilder: auf - ab, ohneRechtsInDerLuft: ohneR,
           stehenIn30Davor: stand, landetBei: spur[auf] ? spur[auf][0] : null };
}

/**
 * DIE METHODENPROBE: Die Folge des Lueckenberichts selbst (eingesetzt am
 * Startpunkt, unverwundbar, immer rechts, Sprung 0,22 s gehalten) mit DIESER
 * Fenstermessung. Stimmt hier die Kategorie, misst das Werkzeug dasselbe wie
 * der Lueckenbericht - und ein Unterschied am Weg des Lerners liegt an der
 * Loesung, nicht an der Messung. Das Fenster steht zweimal da: wie A6
 * (fensterA6) und in +-21 Bildern (= +-350 ms wie dort), um die ms-Zahl des
 * Lueckenberichts selbst nachzurechnen.
 */
const PROBE_WEITE = 21;
const PROBE_FAHREN = Math.max(PROBE_WEITE, 2 * WEITE);
/**
 * DER NACHBAU - die Rechnung des Lueckenberichts Schritt fuer Schritt, um
 * zu sehen, WORAN eine abweichende Kategorie liegt, statt es zu vermuten:
 *
 * - Er verschiebt in 1/120 s, das Spiel rechnet in 1/60 s. Jeder zweite
 *   Schritt trifft dasselbe Bild - aber das Loslassen (+0,22 s, auf drei
 *   Stellen gerundet) nicht immer: Die Haltedauer springt zwischen 13 und
 *   14 Bildern, und ein gehaltener Sprung ist dann mal hoeher, mal nicht.
 * - Er nimmt das LAENGSTE zusammenhaengende Stueck, wo immer es liegt -
 *   auch wenn sein eigener Druck gar nicht darin liegt.
 *
 * Die Drehzeit zaehlt wie in botDrehbuch: je Bild dt dazu (Gleitkomma), ein
 * Schritt gilt ab dem ersten Bild mit ab <= Drehzeit.
 */
const DREH_DT = Math.min((1 / 60) * 1000, 50) / 1000;
/**
 * Die Tasten je Bild, die botDrehbuch aus den Schritten des Lueckenberichts
 * macht: rechts ab 0, je Druck "rechts+springen" ab t und "rechts" ab
 * t + 0,22 (auf drei Stellen), nach ab sortiert; je Bild gilt der LETZTE
 * Schritt mit ab <= Drehzeit. Genau so, nicht ungefaehr: Liegt ein Druck
 * vor 0, sortiert sich "rechts ab 0" dahinter, und es wird gar nicht
 * gesprungen.
 */
function drehbuchMasken(drucke, bilder) {
  const schritte = [{ ab: 0, t: "R" }];
  for (const t of drucke) schritte.push({ ab: t, t: "RJ" }, { ab: +(t + 0.22).toFixed(3), t: "R" });
  schritte.sort((a, b) => a.ab - b.ab);
  const m = [];
  let d = 0;
  for (let i = 0; i < bilder; i++) {
    d += DREH_DT;
    let gilt = "";
    for (const x of schritte) if (x.ab <= d) gilt = x.t;
    m.push(gilt);
  }
  return m;
}
const reiheWieDort = (a, b, sch) => { const r = []; for (let t = a; t <= b + 1e-9; t += sch) r.push(+t.toFixed(4)); return r; };
async function lueckeNachmessen(arb, l, startwert) {
  const t0 = Date.now();
  const kopfL = { von: l.von, bis: l.bis };
  if (!l.geht) return { ...kopfL, urteil: null, grund: "Lückenbericht: geht nicht" };
  const sek = Math.max(3.5, (l.ziel - l.start) / 5 + 2) + 1;
  const bilder = Math.round(sek * 60);
  const m = drehbuchMasken(l.folge ?? [], bilder);
  // Die Druecke als Laeufe [a, b) in den Masken - so, wie das Spiel sie bekommt.
  const drucke = [];
  for (let i = 0; i < m.length; i++) if (m[i].includes("J") && (i === 0 || !m[i - 1].includes("J"))) {
    let b = i; while (b < m.length && m[b].includes("J")) b++;
    drucke.push([i, b]);
  }
  const opt = { startKachel: l.start, verwundbar: false };
  const id = `luecke-${l.von}`;
  const kommt = (sp) => sp.spur.some((p) => p[3] && p[0] >= l.ziel);
  if (!drucke.length) {
    const sp = await arb.spur(id, m, startwert, [], opt);
    return { ...kopfL, ...(kommt(sp) ? { urteil: "KEINE HUERDE", ms: null }
      : { urteil: null, grund: "nur Laufen kommt hier NICHT durch" }), sekunden: (Date.now() - t0) / 1000 };
  }
  const [a, b] = drucke.at(-1);
  const e = { art: "druck", taste: "J", a, b, vor: drucke.length > 1 ? drucke.at(-2)[1] : -Infinity, nach: Infinity };
  const varianten = [[0, m]], ziele = [{ id: "l", x: l.ziel, boden: false }];
  for (let k = -PROBE_FAHREN; k <= PROBE_FAHREN; k++) {
    if (k === 0) continue;
    const n = verschieben(m, e, k);
    if (n) varianten.push([k, n]);
  }
  const ohne = m.slice(); tasteSetzen(ohne, "J", a, b, false);
  varianten.push(["ohne", ohne]);
  // Mit Stand, wenn vor dem fruehesten Druck Platz ist; sonst jede Variante vom Einsetzen an.
  const L = a - PROBE_FAHREN - 1;
  let erg;
  if (L >= 1) {
    await arb.spur(id, m.slice(0, L), startwert, [L], opt);
    erg = (await arb.fahren(`${id}:${L}`, varianten.map(([, n]) => n.slice(L)), ziele, false))
      .map((r) => r[0].l !== undefined);
  } else {
    erg = [];
    for (const [, n] of varianten) erg.push(kommt(await arb.spur(id, n, startwert, [], opt)));
  }
  if (!erg[0]) return { ...kopfL, urteil: null, grund: "die Folge des Lückenberichts kommt hier nicht durch" };
  const ok = Object.fromEntries(Array.from({ length: 2 * PROBE_FAHREN + 1 }, (_, q) => [q - PROBE_FAHREN, null])
    .filter(([k]) => k !== 0));
  varianten.forEach(([k], q) => { if (q > 0 && k !== "ohne") ok[k] = erg[q]; });
  const ohneSprung = erg.at(-1);
  // Eine Verschiebung, die es nicht gibt (Druck vor dem Einsetzen, durch den
  // vorigen Druck hindurch), zaehlt hier als NICHT durch - so wie beim
  // Lueckenbericht, der dort keinen Sprung bekommt. Bei den Loesungen des
  // Lerners zaehlt sie als offen; hier waere das ein Fenster, das der
  // Lueckenbericht gar nicht pruefen konnte. Dass es abgeschnitten ist, wird
  // vermerkt: Das wahre Fenster ist dann mindestens so breit.
  const randLinks = Object.keys(ok).map(Number).filter((k) => ok[k] === null && k < 0);
  for (const k of Object.keys(ok)) if (ok[k] === null) ok[k] = false;
  const w12 = fensterA6(ok), w21 = fenster(ok, PROBE_WEITE);
  const abgeschnitten = randLinks.length > 0 && randLinks.includes(w12.lo - 1);

  // Nachbau des Lueckenberichts (siehe drehbuchMasken).
  const tL = l.folge.at(-1), vorher = l.folge.slice(0, -1);
  const fein = reiheWieDort(tL - 0.35, tL + 0.35, 1 / 120);
  const nb = fein.map((t) => drehbuchMasken([...vorher, t], bilder));
  let ergNb;
  // Die Varianten unterscheiden sich erst ab dem fruehesten Bild, in dem irgendeine abweicht.
  let L3 = 0;
  while (L3 < bilder && nb.every((n) => n[L3] === nb[0][L3])) L3++;
  if (L3 >= 1) {
    await arb.spur(id, nb[0].slice(0, L3), startwert, [L3], opt);
    ergNb = (await arb.fahren(`${id}:${L3}`, nb.map((n) => n.slice(L3)), ziele, false)).map((r) => r[0].l !== undefined);
  } else {
    ergNb = [];
    for (const n of nb) ergNb.push(kommt(await arb.spur(id, n, startwert, [], opt)));
  }
  let bL = 0, bAb = 0, lauf = 0;
  for (let q = 0; q < ergNb.length; q++) {
    if (ergNb[q]) { lauf++; if (lauf > bL) { bL = lauf; bAb = q - lauf + 1; } } else lauf = 0;
  }
  // Haltedauer des letzten Drucks je Variante (0 = es wird gar nicht gesprungen).
  const halten = [...new Set(nb.map((n) => { const a2 = n.findLastIndex((x, i) => x.includes("J") && (i === 0 || !n[i - 1].includes("J")));
    if (a2 < 0) return 0;
    let b2 = a2; while (b2 < n.length && n[b2].includes("J")) b2++; return b2 - a2; }))].sort((x, y) => x - y);
  const mitte = fein.indexOf(+tL.toFixed(4));
  const nachbau = bL ? { ms: Math.round((fein[bAb + bL - 1] - fein[bAb]) * 1000), urteil: urteilen(Math.round((fein[bAb + bL - 1] - fein[bAb]) * 1000)),
    ausserhalb: ergNb.filter(Boolean).length - bL, enthaeltDruck: mitte >= bAb && mitte < bAb + bL, haltenBilder: halten }
    : { ms: null, urteil: null };
  return { ...kopfL, ...(ohneSprung ? { urteil: "KEINE HUERDE", ms: null, grund: "ohne den letzten Sprung kommt die Folge auch hin" }
    : { urteil: w12.urteil, ms: w12.ms, lo: w12.lo, hi: w12.hi, ausserhalb: w12.ausserhalb }),
    weit: { urteil: w21.urteil, ms: w21.ms, lo: w21.lo, hi: w21.hi, ausserhalb: w21.ausserhalb }, nachbau, abgeschnitten,
    mitStand: L >= 1, sekunden: +((Date.now() - t0) / 1000).toFixed(1) };
}

async function stelleMessen(arb, job) {
  const { stelle: s, loesung: lo } = job;
  const t0 = Date.now();
  const laeufe0 = arb.laeufe;
  const m = lo.masken;
  // 1. Die Spur am Stueck (je Arbeiter und Weg einmal).
  let sp = arb.spuren.get(lo.id);
  if (!sp) { sp = await arb.spur(lo.id, m, job.startwert); arb.spuren.set(lo.id, sp); }
  const spur = sp.spur;
  const lebtBei = (i) => spur[i] && spur[i][3];
  let E = spur.findIndex((p, i) => lebtBei(i) && p[0] >= s.von);
  if (E < 0) return { ...kopf(job), fehler: "Weg erreicht die Stelle nicht" };
  // Ankunft: erstes Bild hinter der Stelle, am Boden, lebend.
  let X = -1;
  for (let i = E; i < spur.length; i++) if (lebtBei(i) && spur[i][0] >= s.bis && spur[i][2]) { X = i; break; }
  if (X < 0) return { ...kopf(job), fehler: `Weg kommt nicht am Boden hinter ${s.bis} an (Ende ${sp.ende} bei ${spur.at(-1)?.[0]})` };
  // In der Luft in die Stelle hinein? Dann gehoert der Absprung davor dazu.
  if (!spur[E][2]) { let g = E; while (g > 0 && !spur[g][2]) g--; E = Math.max(1, g - 8); }
  const von = E, bis = X + 1;             // Maskenindizes der Passage
  // Stand nach Bild L, Folge ab Index L - Platz fuer die volle Verschiebung nach vorn (fensterA6).
  const L = von - 2 * WEITE - 1;
  if (L < 1) return { ...kopf(job), fehler: "Stelle zu nah am Levelanfang" };
  const ende = Math.min(m.length, X + 1 + NACHLAUF);
  const standId = `${lo.id}:${L}`;
  await arb.spur(lo.id, m.slice(0, L), job.startwert, [L]);
  const rest = (n) => n.slice(L, ende);

  // 2. Ziele: die Stelle, dazu die Luecken des Lueckenberichts in ihr.
  const ziele = [{ id: "stelle", x: s.bis, boden: true }];
  const lueckenHier = job.luecken.filter((l) => l.von >= s.von && l.von < s.bis);
  for (const l of lueckenHier) ziele.push({ id: `l${l.von}`, x: l.ziel, boden: false });

  // 3. Nullprobe: die unveraenderte Passage aus dem Stand.
  const [null0] = await arb.fahren(standId, [rest(m)], ziele);
  const ankunft = null0[0].stelle?.[0];
  if (ankunft !== X + 1 - L) return { ...kopf(job), fehler: `Stand nicht treu: am Stueck Bild ${X + 1},`
    + ` aus dem Stand ${ankunft == null ? `nicht (${null0[1]} bei ${null0[2]})` : `Bild ${L + ankunft}`}` };
  const trefferNull = null0[0].stelle[1];
  const erreichbar = ziele.filter((z) => null0[0][z.id] !== undefined);

  const c = { m, spur, X, von, L, standId, erreichbar, trefferNull, s, saatId: lo.id, rest, lueckenHier, ziele };
  const roh = await loesungMessen(arb, c);
  let glatt = null;
  if (GLAETTEN) {
    const g = await glaetten(arb, c);
    if (g) glatt = { entfernt: g.entfernt, ...(await loesungMessen(arb, { ...c, m: g.m, X: g.X, spur: g.spur,
                                                                        saatId: lo.id + ":glatt" })) };
  }
  return { ...kopf(job), trefferImWeg: trefferNull - (spur[L - 1]?.[4] ?? 0), ...roh, glatt,
           laeufe: arb.laeufe - laeufe0, sekunden: +((Date.now() - t0) / 1000).toFixed(1) };
}

/**
 * EINE LOESUNG AUSMESSEN: Fenster je Ereignis, Luecken, Ungenauigkeit.
 * `c` traegt alles, was die Vorbereitung in stelleMessen bestimmt hat; `m`
 * und `X` sind die Folge und ihre Ankunft - roh oder geglaettet.
 */
async function loesungMessen(arb, c) {
  const { m, spur, X, von, L, standId, erreichbar, trefferNull, s, saatId, rest, lueckenHier, ziele } = c;
  const bis = X + 1;
  const durch = (r, id) => r[0][id] !== undefined;
  // 4. Fenster je Ereignis.
  const ev = ereignisseFinden(m, von, bis);
  // Luecken: welcher Sprung traegt, und geht es auch ganz ohne ihn?
  const lueckenInfo = lueckenHier.map((l) => ({ l, ...sprungUeber(spur, m, l, Math.max(0, L)) }));
  for (const li of lueckenInfo) {
    if (li.a == null) continue;
    // Ein Sprung vor dem gesicherten Stand liesse sich hier nicht verschieben.
    if (li.a < von) { li.vorPassage = true; continue; }
    const e = ev.find((x) => x.art === "druck" && x.taste === "J" && x.a === li.a);
    li.ereignis = e ? ev.indexOf(e) : null;
  }
  const ok = ev.map(() => ({}));
  const okL = lueckenInfo.map(() => ({}));
  /** Wie eine Variante endete - fuer "woran scheitert es", nicht nur "dass". */
  const wie = ev.map(() => ({}));
  const eintragen = (i, k, r) => {
    ok[i][k] = r === null ? null : durch(r, "stelle");
    if (r) wie[i][k] = [r[1], r[2]];
    for (const [j, li] of lueckenInfo.entries())
      if (li.ereignis === i) okL[j][k] = r === null ? null : durch(r, `l${li.l.von}`);
  };
  /** Eine Runde Verschiebungen: [Ereignis, k] -> fahren und eintragen. */
  const runde = async (paare) => {
    const varianten = [], wo = [];
    for (const [i, k] of paare) {
      const n = verschieben(m, ev[i], k);
      if (n) { varianten.push(rest(n)); wo.push([i, k]); } else eintragen(i, k, null);
    }
    const erg = varianten.length ? await arb.fahren(standId, varianten, erreichbar) : [];
    wo.forEach(([i, k], q) => eintragen(i, k, erg[q]));
  };
  const paare = [];
  for (let i = 0; i < ev.length; i++)
    for (let k = -WEITE; k <= WEITE; k++) if (k) paare.push([i, k]);
  await runde(paare);
  // Wo eine Seite am Rand ankam, weiter, bis 400 ms entschieden sind.
  const mehr = [];
  for (let i = 0; i < ev.length; i++) {
    const seiten = new Set(fensterA6(ok[i]).fehlt);
    for (const [j, li] of lueckenInfo.entries()) if (li.ereignis === i) for (const x of fensterA6(okL[j]).fehlt) seiten.add(x);
    for (const sgn of seiten) for (let q = WEITE + 1; q <= 2 * WEITE; q++) mehr.push([i, sgn * q]);
  }
  if (mehr.length) await runde(mehr);
  /*
   * OHNE DIESEN SPRUNG - der Gegenpart zu Generation 0 des Lueckenberichts
   * (nur laufen). Zaehlt nur, wenn die Luecke VOR dem naechsten Sprung
   * geschafft ist: Am Zielweg steckt der Wolf bei 227,6 in einer Kerbe; ohne
   * den Sprung dort hob ihn der naechste heraus, und das hiess "keine Huerde".
   */
  const ohne = [], ohneWo = [];
  for (const [j, li] of lueckenInfo.entries()) {
    if (li.a == null || li.vorPassage) continue;
    const n = m.slice();
    let b = li.a; while (b < n.length && n[b].includes("J")) b++;
    tasteSetzen(n, "J", li.a, b, false);
    let naechster = b; while (naechster < n.length && !n[naechster].includes("J")) naechster++;
    ohne.push(rest(n)); ohneWo.push([j, naechster]);
  }
  if (ohne.length) {
    const erg = await arb.fahren(standId, ohne, erreichbar);
    ohneWo.forEach(([j, naechster], q) => {
      const x = erg[q][0][`l${lueckenInfo[j].l.von}`];
      lueckenInfo[j].ohneSprung = !!x && L + x[0] - 1 < naechster;
    });
  }
  const ereignisse = ev.map((e, i) => {
    const f = fensterA6(ok[i]);
    // Die erste gescheiterte Verschiebung je Seite: wie sie endete und wo.
    const rand = [f.lo - 1, f.hi + 1].filter((k) => ok[i][k] === false)
      .map((k) => ({ k, ende: wie[i][k]?.[0], x: wie[i][k]?.[1] }));
    return { was: ereignisName(e), art: e.art, taste: e.taste ?? null,
             bild: (e.art === "druck" ? e.a : e.art === "loslassen" ? e.b : e.p) + 1, ...f, scheitert: rand };
  });
  const engstes = ereignisse.reduce((x, e) => (!x || e.ms < x.ms ? e : x), null);

  // 5. Ungenauigkeit je Persona.
  const quoten = {};
  for (const [name, sigma] of Object.entries(PERSONEN)) {
    const z = zufallMit(saatFuer(s.id, saatId, name));
    const v = Array.from({ length: WIEDERHOLUNGEN }, () => rest(verrauschen(m, ev, sigma, z)));
    const r = ev.length ? await arb.fahren(standId, v, [ziele[0]]) : v.map(() => [{ stelle: [0, trefferNull] }]);
    const gut = r.filter((x) => durch(x, "stelle"));
    const sauber = gut.filter((x) => x[0].stelle[1] <= trefferNull);
    const tod = r.filter((x) => x[1] === "gestorben").length;
    // Wo die Fehlschlaege enden, je Kachel - "das Kind faellt meist bei 220".
    const enden = {};
    for (const x of r.filter((x) => !durch(x, "stelle")))
      if (x[2] != null) { const k = `${x[1] === "gestorben" ? "tod" : "haengt"}@${Math.floor(x[2])}`; enden[k] = (enden[k] ?? 0) + 1; }
    quoten[name] = { sigma, n: r.length, durch: gut.length, quote: +(gut.length / r.length).toFixed(3),
                     ohneMehrTreffer: sauber.length, gestorben: tod, haengt: r.length - gut.length - tod,
                     enden: Object.fromEntries(Object.entries(enden).sort((a, b) => b[1] - a[1]).slice(0, 5)) };
  }

  const luecken = lueckenInfo.map((li, j) => {
    const lb = { urteil: li.l.urteil ?? (li.l.geht ? "?" : "GEHT NICHT"), ms: li.l.spielraumMs ?? null };
    let wir;
    if (!erreichbar.some((z) => z.id === `l${li.l.von}`)) wir = { urteil: null, grund: "Weg erreicht das Ziel der Lücke nicht" };
    else if (li.fehlt) wir = { urteil: null, grund: li.fehlt };
    else if (li.a == null) wir = { urteil: "KEINE HUERDE", ms: null, grund: li.kein };
    else if (li.ohneSprung) wir = { urteil: "KEINE HUERDE", ms: null, grund: "ohne diesen Sprung kommt der Weg auch hin",
                                    sprungBild: li.a + 1 };
    else if (li.vorPassage || li.ereignis == null) wir = { urteil: null, grund: "Sprung liegt vor der Passage" };
    else wir = { ...fensterA6(okL[j]), sprungBild: li.a + 1 };
    return { von: li.l.von, bis: li.l.bis, ziel: li.l.ziel, lueckenbericht: lb, spielraum: wir,
             gleich: wir.urteil === lb.urteil, sprung: li.a != null ? sprungMerkmale(spur, m, li.a) : null };
  });

  return { passage: { stand: L, von: von + 1, bis: X + 1, ms: Math.round((X - von) * BILD_MS) },
    fenster: engstes ? { ms: engstes.ms, urteil: engstes.urteil, ereignis: engstes.was, offen: engstes.offen }
      : { ms: null, urteil: "KEINE HUERDE", ereignis: "keine Taste in der Passage" },
    quoten, ereignisse, luecken };
}

/**
 * GEGLAETTET: der Weg des Lerners ohne das, was er nicht braucht.
 *
 * Der Lerner erkundet aus Bausteinen und behaelt, was durchkam - auch ein
 * Anhalten, ein kurzes Links, einen Schuss ins Leere. Ein Mensch drueckt
 * das nicht. Fuer das blinde Modell ist es aber nicht harmlos: Am Zielweg
 * bremste ein "links" bei Bild 1971 den Wolf so, dass er die naechste
 * Laufluecke (224-225,5) nur mit genau passendem Tempo schaffte - und jede
 * Verschiebung davor liess ihn dort ertrinken. Gemessen wurde die Marotte,
 * nicht die Stelle.
 *
 * Darum wird, der Reihe nach, jede Episode in der Passage probeweise
 * entfernt (Anhalten/Links -> rechts, ein Schuss, ein Ducken, ein Sprung)
 * und nur behalten, wenn der Weg danach noch am Boden hinter der Stelle
 * ankommt, ohne mehr Treffer UND NICHT SPAETER. Ohne die letzte Bedingung
 * fiel am Zielweg der Sprung aus der Kerbe bei 227,6 weg (der naechste hob
 * ihn ja auch heraus) - der Wolf wartete dann 40 Bilder in der Kerbe, und
 * die "geglaettete" Folge war zerbrechlicher als die rohe. Ein Mensch
 * laesst eine Taste weg, wenn sie ihn nicht weiterbringt, nicht wenn er
 * dafuer warten muss. Was uebrig bleibt, ist dieselbe Loesung, wie ein
 * Mensch sie druecken wuerde - vermutlich.
 */
async function glaetten(arb, c) {
  const { m, X, von, L, standId, trefferNull, rest, s } = c;
  const richtung = (t) => (t.includes("R") ? "R" : "") + (t.includes("L") ? "L" : "");
  const kandidaten = [];
  for (let i = von; i <= X; i++) {
    if (richtung(m[i]) !== "R" && (i === von || richtung(m[i - 1]) === "R")) {
      let q = i; while (q <= X && richtung(m[q]) !== "R") q++;
      kandidaten.push({ was: `anhalten/links Bild ${i + 1}-${q}`, a: i, tun: (n) => richtungKopieren(n, i, q, "R") });
    }
    for (const t of ["S", "D", "J"])
      if (m[i].includes(t) && (i === 0 || !m[i - 1].includes(t))) {
        let q = i; while (q < m.length && m[q].includes(t)) q++;
        kandidaten.push({ was: `${t} Bild ${i + 1}-${q}`, a: i, tun: (n) => tasteSetzen(n, t, i, q, false) });
      }
  }
  let akt = m, x = X;
  const entfernt = [];
  for (const k of kandidaten.sort((p, q) => p.a - q.a)) {
    const n = akt.slice();
    k.tun(n);
    const [r] = await arb.fahren(standId, [rest(n)], [{ id: "stelle", x: s.bis, boden: true }]);
    const an = r[0].stelle;
    if (an && an[1] <= trefferNull && L + an[0] - 1 <= x) { akt = n; x = L + an[0] - 1; entfernt.push(k.was); }
  }
  if (!entfernt.length) return null;
  // Die Spur des geglaetteten Weges ab dem Stand - fuer die Luecken-Zuordnung.
  const sp = await arb.chrome.werten(`__spielraum.spurAb(${JSON.stringify({ stand: standId, folge: verdichten(rest(akt)) })})`);
  const spur = [...c.spur.slice(0, L), ...sp];
  return { m: akt, X: x, spur, entfernt };
}

const kopf = (job) => ({ stelle: job.stelle.id, loesung: job.loesung.name, zelle: job.loesung.zelle ?? null });

// ------------------------------------------------------------- Ablauf --

async function main() {
  const beginn = Date.now();
  const archivPfad = join(ORT, "probe", `${LEVEL}-archiv-${PERSONA}.json`);
  const archiv = folgenAufloesen(JSON.parse(readFileSync(archivPfad, "utf8")));
  if (archiv.startKachel != null) throw new Error("Nur Archive mit startKachel null (Levelanfang).");
  const geo = await levelLaden(LEVEL);
  const abPfad = join(ORT, "probe", `${LEVEL}-abschnitte.json`);
  const abschnitte = existsSync(abPfad) ? JSON.parse(readFileSync(abPfad, "utf8")) : { luecken: [] };
  const a = auswerten(archiv, geo, abschnitte, null);

  const zielweg = archiv.ziel?.folge ?? null;
  if (!zielweg) console.log("Achtung: kein Zielweg im Archiv - nur Zellwege.");
  const zielMasken = zielweg ? ausbreiten(zielweg) : null;
  const anhang = (f) => [...ausbreiten(f), ...Array(ANHANG).fill("R")];

  const jobs = [];
  for (const s of a.stellen.filter((x) => !NUR_PROBE && x.durch && (!NUR_STELLEN || NUR_STELLEN.includes(x.id)))) {
    const liste = [];
    if (zielMasken) liste.push({ id: "ziel", name: "Zielweg", masken: zielMasken });
    for (const l of s.loesungen.slice(0, JE_STELLE)) {
      const z = archiv.zellen[l.bsp];
      if (!z?.folge) continue;
      liste.push({ id: `z${l.bsp}`, name: l.sig, zelle: l.bsp, cellen: l.ziele, masken: anhang(z.folge) });
    }
    for (const lo of liste) jobs.push({ stelle: s, loesung: lo, startwert: archiv.startwert,
                                        luecken: abschnitte.luecken ?? [] });
  }
  console.log(`Spielraum ${LEVEL}: ${jobs.length} Loesungen an ${new Set(jobs.map((j) => j.stelle.id)).size} Stellen,`
    + ` Weite +-${WEITE} Bilder, ${WIEDERHOLUNGEN} Wiederholungen je Persona`
    + ` (${Object.entries(PERSONEN).map(([n, s]) => `${n} sigma ${s}`).join(", ")} - ANNAHMEN), Saat ${SAAT},`
    + ` ${ARBEITER} Arbeiter ab Port ${PORT}, Spiel ${URL_SPIEL}`);

  const arbeiter = [];
  try {
    for (let i = 0; i < ARBEITER; i++) { const w = new Arbeiter(i); await w.starten(archiv.levelPruefsumme); arbeiter.push(w); }
    const ergebnisse = [], proben = [];
    // Die Methodenprobe je Luecke - nur fuer die Luecken der gewaehlten Stellen.
    const probeJobs = hat("--ohne-probe") ? [] : (abschnitte.luecken ?? []).filter((l) => !NUR_STELLEN
      || a.stellen.some((s) => NUR_STELLEN.includes(s.id) && l.von >= s.von && l.von < s.bis));
    let naechster = 0, naechsteProbe = 0;
    await Promise.all(arbeiter.map(async (w) => {
      while (naechsteProbe < probeJobs.length) {
        const l = probeJobs[naechsteProbe++];
        const r = await lueckeNachmessen(w, l, 7);
        proben.push(r);
        console.log(`[${w.port}] Methodenprobe Luecke ${l.von}-${l.bis}: Lueckenbericht ${l.urteil ?? "-"}`
          + `${l.spielraumMs != null ? ` ${l.spielraumMs} ms` : ""}, nachgemessen ${r.urteil ?? `- ${r.grund}`}`
          + `${r.ms != null ? ` ${r.ms} ms` : ""}${r.weit ? ` (+-${PROBE_WEITE}: ${r.weit.urteil} ${r.weit.ms} ms)` : ""}`);
      }
      while (naechster < jobs.length) {
        const job = jobs[naechster++];
        const r = await stelleMessen(w, job);
        ergebnisse.push(r);
        const q = (v) => Object.entries(v.quoten).map(([n, x]) => `${n} ${Math.round(100 * x.quote)} %`).join(", ");
        const f = (v) => `${v.ereignisse.length} Ereignisse, Fenster ${v.fenster.urteil}`
          + `${v.fenster.ms != null ? ` ${v.fenster.ms} ms` : ""} (${v.fenster.ereignis}), ${q(v)}`;
        console.log(`[${w.port}] ${job.stelle.titel} · ${job.loesung.name}: `
          + (r.fehler ? `NICHT GEMESSEN - ${r.fehler}` : `${f(r)}`
            + (r.glatt ? ` | geglaettet (${r.glatt.entfernt.length} entfernt): ${f(r.glatt)}` : " | nichts zu glaetten")
            + ` [${r.laeufe} Laeufe, ${r.sekunden} s]`));
      }
    }));
    const sekunden = Math.round((Date.now() - beginn) / 1000);
    const laeufe = arbeiter.reduce((n, w) => n + w.laeufe, 0);
    let aus = zusammenfassen(a, jobs, ergebnisse, proben, archiv, abschnitte, { sekunden, laeufe });
    if (NUR_PROBE) {
      if (!existsSync(AUS)) throw new Error(`--nur-probe braucht ein vorhandenes ${AUS}`);
      const alt = JSON.parse(readFileSync(AUS, "utf8"));
      for (const l of alt.luecken ?? []) {
        const p = proben.find((q) => q.von === l.von);
        if (!p) continue;
        l.probe = p; l.gleichProbe = p.urteil ? p.urteil === l.lueckenbericht.urteil : null;
      }
      alt.laufzeit = { ...alt.laufzeit, probe: { sekunden, laeufe, stand: new Date().toISOString().slice(0, 19) } };
      aus = alt;
    }
    if (SPEICHERN) {
      const pfad = AUS;
      mkdirSync(dirname(pfad), { recursive: true });
      writeFileSync(pfad, JSON.stringify(aus, null, 1) + "\n");
      console.log(`\nGeschrieben: ${pfad}`);
    }
    drucken(aus);
  } finally {
    for (const w of arbeiter) w.chrome?.schliessen();
  }
}

/** Je Stelle: alle Loesungen, die beste (fuer ein Kind), und der Lueckenabgleich am Zielweg. */
function zusammenfassen(a, jobs, ergebnisse, proben, archiv, abschnitte, zeit) {
  const stellen = {};
  const kind = Object.keys(PERSONEN).at(-1);
  for (const s of a.stellen.filter((x) => jobs.some((j) => j.stelle.id === x.id))) {
    const loes = jobs.filter((j) => j.stelle.id === s.id)
      .map((j) => ergebnisse.find((r) => r.stelle === s.id && r.loesung === j.loesung.name));
    const gemessen = loes.filter((r) => r && !r.fehler);
    // Jede Loesung zweimal im Rennen: wie gefunden und geglaettet.
    const varianten = gemessen.flatMap((r) => [{ r, v: r, art: "roh" }, ...(r.glatt ? [{ r, v: r.glatt, art: "geglättet" }] : [])]);
    const kurz = (x) => x ? { loesung: x.r.loesung, art: x.art, fenster: x.v.fenster,
      quoten: Object.fromEntries(Object.entries(x.v.quoten).map(([n, q]) => [n, q.quote])) } : null;
    const beste = varianten.reduce((x, y) => (!x || y.v.quoten[kind].quote > x.v.quoten[kind].quote
      || (y.v.quoten[kind].quote === x.v.quoten[kind].quote && (y.v.fenster.ms ?? 1e9) > (x.v.fenster.ms ?? 1e9)) ? y : x), null);
    const ziel = gemessen.find((x) => x.loesung === "Zielweg");
    stellen[s.id] = { titel: s.titel, von: s.von, bis: s.bis,
      beste: kurz(beste),
      zielweg: ziel ? kurz({ r: ziel, v: ziel, art: "roh" }) : null,
      zielwegGlatt: ziel?.glatt ? kurz({ r: ziel, v: ziel.glatt, art: "geglättet" }) : null,
      loesungen: loes.filter(Boolean) };
  }
  const luecken = [];
  for (const l of abschnitte.luecken ?? []) {
    const r = ergebnisse.find((x) => x.loesung === "Zielweg" && x.luecken?.some((y) => y.von === l.von));
    const y = r?.luecken.find((q) => q.von === l.von);
    const p = proben.find((q) => q.von === l.von);
    if (!r && !p) continue;
    const lb = l.urteil ?? (l.geht ? "?" : "GEHT NICHT");
    luecken.push({ von: l.von, bis: l.bis, stelle: r?.stelle ?? null,
      lueckenbericht: { urteil: lb, ms: l.spielraumMs ?? null, misstEtwasAnderes: !!l.misstEtwasAnderes,
                        spruenge: l.spruenge ?? 0, haltenBilder: 13 },
      probe: p ?? null, gleichProbe: p?.urteil ? p.urteil === lb : null,
      zielweg: y?.spielraum ?? { urteil: null, grund: r ? "?" : "keine gemessene Stelle mit dieser Lücke" },
      sprung: y?.sprung ?? null, gleichZielweg: y?.spielraum?.urteil ? y.spielraum.urteil === lb : null });
  }
  return {
    level: LEVEL, persona: PERSONA, stand: new Date().toISOString().slice(0, 19),
    archivStand: archiv.stand, lueckenberichtStand: abschnitte.stand ?? null, startwert: archiv.startwert,
    annahmen: { personen: PERSONEN, hinweis: "sigma in Bildern (1/60 s) je Tastendruck - ANNAHMEN, nicht gemessen;"
      + " mit Mitschnitten (Taste M) nachzupruefen", wiederholungen: WIEDERHOLUNGEN, saat: SAAT, weite: WEITE,
      modell: "blind nach der Uhr: alle Ereignisse der Passage verrauscht, der Rest der Folge bleibt;"
        + " jede Loesung roh und geglaettet (ueberfluessige Tasten entfernt)" },
    schwellen: { sehrEngUnter: 60, engUnter: 120, gutUnter: 400 },
    laufzeit: { ...zeit, arbeiter: ARBEITER },
    stellen, luecken,
  };
}

function drucken(aus) {
  const pz = (q) => (q == null ? "—" : `${Math.round(100 * q)} %`);
  const namen = Object.keys(PERSONEN);
  console.log(`\n=== SPIELRAUM ${aus.level} (${namen.map((n) => `${n} sigma ${PERSONEN[n]}`).join(", ")}: ANNAHMEN) ===`);
  console.log("Fenster / " + namen.join(" / ") + " je Spalte; beste = hoechste Quote " + namen.at(-1) + " ueber alle Loesungen, roh und geglaettet");
  console.log("Stelle                                    gemessen  Zielweg roh                     Zielweg geglaettet              beste Loesung");
  for (const [, s] of Object.entries(aus.stellen)) {
    const f = (x) => (x ? `${x.fenster.urteil}${x.fenster.ms != null ? ` ${x.fenster.ms}` : ""} / `
      + namen.map((n) => pz(x.quoten[n])).join(" / ") : "—");
    console.log(`${s.titel.slice(0, 41).padEnd(41)} ${String(s.loesungen.filter((l) => !l.fehler).length + "/" + s.loesungen.length).padEnd(9)} `
      + `${f(s.zielweg).padEnd(31)} ${f(s.zielwegGlatt).padEnd(31)} ${f(s.beste)}`
      + (s.beste ? `  [${s.beste.loesung}${s.beste.art === "roh" ? "" : ", geglättet"}]` : ""));
  }
  console.log("\n=== ABGLEICH MIT DEM LUECKENBERICHT ===");
  console.log("Methodenprobe = dieselbe Folge wie der Lueckenbericht, mit dem Fenster von A6 (+-" + WEITE
    + " Bilder, am Rand weiter bis 400 ms; LASCH = >= 400 ms); in Klammern +-" + PROBE_WEITE + " Bilder wie dort."
    + "\nZielweg = der Sprung des Lerners ueber diese Luecke, gleiches Fenster.");
  console.log("Nachbau = die Rechnung des Lueckenberichts selbst (1/120-s-Raster, laengstes Stueck irgendwo) auf dem heutigen Spiel;"
    + " ! = sein laengstes Stueck enthaelt den eigenen Druck nicht; < = Fenster am Einsetzen abgeschnitten (frueher druecken laesst die Folge nicht zu).");
  console.log("Luecke          Lueckenbericht    Methodenprobe                  gleich  Nachbau          Zielweg des Lerners    gleich  Sprung des Lerners");
  const txt = (u, ms) => (u ? `${u}${ms != null ? ` ${ms} ms` : ""}` : "—");
  for (const l of aus.luecken) {
    const lb = txt(l.lueckenbericht.urteil, l.lueckenbericht.ms) + (l.lueckenbericht.misstEtwasAnderes ? "*" : "");
    const p = l.probe ? (l.probe.urteil ? txt(l.probe.urteil, l.probe.ms) + (l.probe.weit && l.probe.urteil !== "KEINE HUERDE"
      ? ` (${txt(l.probe.weit.urteil, l.probe.weit.ms)})` : "") + (l.probe.abgeschnitten ? " <" : "") : `— ${l.probe.grund}`) : "—";
    const z = l.zielweg.urteil ? txt(l.zielweg.urteil, l.zielweg.ms) : `— ${l.zielweg.grund ?? ""}`;
    const ja = (g) => (g == null ? "—" : g ? "ja" : "NEIN");
    const sp = l.sprung ? `halten ${l.sprung.haltenBilder}, ${l.sprung.tempoAbsprung} K/s, ohne R in Luft ${l.sprung.ohneRechtsInDerLuft}, steht davor ${l.sprung.stehenIn30Davor}`
      : (l.zielweg.grund ?? "");
    const nbx = l.probe?.nachbau?.urteil ? txt(l.probe.nachbau.urteil, l.probe.nachbau.ms) + (l.probe.nachbau.enthaeltDruck ? "" : " !") : "—";
    console.log(`${`${l.von}-${l.bis}`.padEnd(15)} ${lb.padEnd(17)} ${p.padEnd(30)} ${ja(l.gleichProbe).padEnd(7)} ${nbx.padEnd(16)} ${z.padEnd(22)} ${ja(l.gleichZielweg).padEnd(7)} ${sp}`);
  }
  const gp = aus.luecken.filter((l) => l.gleichProbe != null), gz = aus.luecken.filter((l) => l.gleichZielweg != null);
  console.log(`Methodenprobe: ${gp.filter((l) => l.gleichProbe).length} von ${gp.length} gleiche Kategorie. `
    + `Zielweg: ${gz.filter((l) => l.gleichZielweg).length} von ${gz.length}. * = Lueckenbericht misst laut eigener Angabe etwas vor der Luecke.`);
  console.log(`\nLaufzeit ${aus.laufzeit.sekunden} s, ${aus.laufzeit.laeufe} Laeufe, ${aus.laufzeit.arbeiter} Arbeiter.`);
}

await main();
