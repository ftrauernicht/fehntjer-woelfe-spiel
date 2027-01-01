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
 *   3b. Gleicher Takt (ADR 0077): Bei 120 ms mit Schwankung waechst D mit, beide
 *      liegen gleichauf, das Spiel laeuft in Echtzeit und wartet kaum.
 *   3c. Langsames Handy (ADR 0077): Schafft B nur 45 Bilder je Sekunde, rechnet A
 *      gleichmaessig mit, statt anzuhalten; kommt B wieder mit, laeuft es in Echtzeit.
 *   4. Eine erzwungene Abweichung: Der Gastgeber merkt sie, schickt den Stand,
 *      danach sind beide wieder gleich.
 *   5. Kurzer Abriss: Beide warten, danach geht es gleich weiter. Ein Abriss, den Geraet
 *      und Treff erst nach Sekunden merken, endet nicht allein, solange das Treff den Platz
 *      freihaelt (ADR 0075). Ein schlafender Tab bei offener Leitung: nach 90 s zurueck,
 *      geht es gemeinsam weiter; nach mehr als zwei Minuten allein (ADR 0076).
 *   6. Langer Abriss (ueber zwei Minuten): Beide spielen allein weiter, die Aufzeichnung
 *      des Gastgebers ergibt nachgespielt sein Ende.
 *   7. Drei Abweichungen in fuenf Minuten beenden die Sitzung.
 *   8. Anderer Bau: kein Start. Eine Frage des Gasts, bejaht, startet den Lauf neu.
 *   9. Fragen (ADR 0076): Erst das Ja des anderen startet neu oder fuehrt zur Wahl;
 *      Nein und zehn Sekunden ohne Antwort aendern nichts; fragen beide dasselbe,
 *      gilt es; veraltete Fragen zaehlen nicht; "weiter" nur am Ziel. Am Ziel
 *      braucht es kein Ja, auch wenn der Gastgeber ein paar Bilder spaeter ankommt.
 *  10. Der Raum bleibt: nach der Wahl ein neuer Lauf, gleich wie der erste; das
 *      Lebenszeichen haelt die Anzeige ausserhalb des Laufs gruen, Stille macht sie gelb.
 *      Dazu der Look jedes Wolfs im "hallo" (ADR 0086); gelesen wird nur, was eine
 *      Kennung sein kann (Abschnitt 1, mit `lookAusKennungen`).
 *  11. Namen im Treff (ADR 0103, Nachtrag): Der Name vom Betreiber reist im "hallo" samt
 *      Signatur; der Leser haelt die Namensregel ein, ein kaputter Name laesst das "hallo"
 *      gelten; gueltige Signatur gilt, gefaelschte, fehlende, mit unbekannter Schluesselnummer
 *      oder ohne Schluessel im Bau nicht. Das groesste "hallo" passt durch den Treff. Zwei
 *      Sitzungen: Jede kennt den Namen des anderen, ein Name ohne Signatur geht gar nicht raus.
 *
 * Laeuft in der CI (Job "bauen"). Exit 0 gruen, 1 rot.
 */
import { deflateRawSync, inflateRawSync } from "node:zlib";
import {
  eingabeKodieren, eingabeLesen, standKodieren, standLesen, steuerLesen, weiterreichbar, anTreffLesen,
  istRaumCode, raumCodeAus, GRENZE, EINGABE_BILDER, WIEDERKOMMEN_MS,
} from "../src/logik/fern-protokoll.ts";
import { verzoegerungAus, bildZeichen, SUMME_ALLE, BILD_MS } from "../src/logik/fern.ts";
import { Sitzung, ampel, FRAGE_MS, STILLE_GELB_MS } from "../src/logik/fern-sitzung.ts";
import { LOOK_HOECHSTENS } from "../src/logik/fern-protokoll.ts";
import { lookAusKennungen, lookFiltern, lookKennungen } from "../src/logik/look-teilen.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
import { leer, look } from "../src/logik/fanshop.ts";
import { treffNameAus, FASSUNG } from "../src/logik/fern-protokoll.ts";
import { nameSignaturGilt, schluesselAus, signaturText } from "../src/logik/betreiber.ts";
import { generateKeyPairSync, sign } from "node:crypto";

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
  // Der Look (ADR 0086): nur Kennungen von Artikeln, je hoechstens LOOK_HOECHSTENS, keine doppelt.
  const hallo = (look) => steuerLesen(JSON.stringify({ art: "hallo", fassung: 3, bau: "b-1", name: 1, zahl: 2, look }));
  pruefe(hallo(["fell-braun", "kappe"])?.look.join() === "fell-braun,kappe" && hallo(undefined)?.look.length === 0,
    "hallo mit Look: Kennungen kommen an; ohne Look (aeltere Fassung): leer");
  pruefe(hallo(["<img>"]) === null && hallo("kappe") === null && hallo([1]) === null && hallo(["kappe", "kappe"]) === null
      && hallo(new Array(LOOK_HOECHSTENS + 1).fill(0).map((_, i) => `a${i}`)) === null,
    "hallo mit kaputtem Look (fremde Zeichen, kein Feld, Zahl, doppelt, zu viele): verworfen");
  // Aus Kennungen ein Look - Unbekanntes faellt weg, je Platz die erste, Grundausstattung zaehlt nicht.
  const trikot = KATALOG.find((a) => a.platz === "trikot" && !a.grund), augen = KATALOG.find((a) => a.platz === "augen" && !a.grund);
  const zweiteAugen = KATALOG.find((a) => a.platz === "augen" && !a.grund && a.id !== augen.id);
  const grundTrikot = KATALOG.find((a) => a.platz === "trikot" && a.grund);
  const l = lookAusKennungen([trikot.id, "gibt-es-nicht", augen.id, zweiteAugen.id, grundTrikot.id], KATALOG);
  pruefe(JSON.stringify(l.trikot) === JSON.stringify(trikot.aussehen.verlauf) && l.augen === augen.aussehen.farbe && !l.fell,
    "Look aus Kennungen: Trikot und Augen, Unbekanntes, zweite Augen und Grundausstattung fallen weg");
  pruefe(Object.keys(lookAusKennungen([], KATALOG)).length === 0, "keine Kennungen: der ausgelieferte Look");
  // Dieselbe Regel fuer den Look eines Laufs in der Bestenliste (ADR 0100), als Kennungen.
  pruefe(lookFiltern([trikot.id, "gibt-es-nicht", 7, "X".repeat(50), augen.id, zweiteAugen.id, grundTrikot.id], KATALOG).join() === `${trikot.id},${augen.id}`
      && lookFiltern("trikot-gruen", KATALOG).length === 0 && lookFiltern(null, KATALOG).length === 0
      && lookFiltern(new Array(LOOK_HOECHSTENS).fill("gibt-es-nicht").concat([trikot.id]), KATALOG).length === 0,
    "lookFiltern: nur Bekanntes, je Platz eins, ohne Grundausstattung; kein Feld heisst kein Look; nach LOOK_HOECHSTENS ist Schluss");
  const stand = { ...leer(), besitz: { [trikot.id]: 10, [augen.id]: 10 },
                  angelegt: { trikot: { id: trikot.id, zeit: 1 }, augen: { id: augen.id, zeit: 2 } } };
  pruefe(lookKennungen(stand, KATALOG).sort().join() === [trikot.id, augen.id].sort().join()
      && JSON.stringify(lookAusKennungen(lookKennungen(stand, KATALOG), KATALOG)) === JSON.stringify(look(stand, KATALOG)),
    "Kennungen aus dem Stand und zurueck: derselbe Look wie beim Besitzer");
  pruefe(!weiterreichbar('{"art":"raum"}') && weiterreichbar('{"art":"summe"}'), "Treff reicht keine eigene Art weiter");
  pruefe(!weiterreichbar(new Uint8Array([3, 0, 0])) && !weiterreichbar(new Uint8Array(GRENZE.eingabe + 1).fill(1)),
    "Treff: unbekannte Art und zu grosse Eingabe nicht");
  pruefe(anTreffLesen('{"art":"beitreten","fassung":1,"code":["ball","wolf","tee"]}')?.art === "beitreten"
      && anTreffLesen('{"art":"beitreten","fassung":1,"code":["ball","wolf"]}') === null, "Raumcode: drei Bildwoerter");
  pruefe(istRaumCode(raumCodeAus([0, 15, 16])) && raumCodeAus([0, 15, 16]).join() === "ball,heuballen,ball", "Raumcode aus Zufall");
  pruefe(bildZeichen(0b00011, 0) === "RL" && bildZeichen(0b10010, 0b00101) === "RS|LJ", "Bildzeichen wie tastenZeichen");
  pruefe(steuerLesen('{"art":"frage","lauf":2,"nr":1,"was":"nochmal"}')?.art === "frage"
      && steuerLesen('{"art":"frage","lauf":2,"nr":1,"was":"loeschen"}') === null, "Frage: nur nochmal, weiter, auswahl");
  pruefe(steuerLesen('{"art":"antwort","lauf":2,"nr":1,"ja":true}')?.art === "antwort"
      && steuerLesen('{"art":"antwort","lauf":2,"nr":1,"ja":"ja"}') === null, "Antwort: ja als Wahrheitswert");
  pruefe(steuerLesen('{"art":"frage-weg","nr":3}')?.art === "frage-weg" && steuerLesen('{"art":"wunsch","was":"nochmal"}') === null,
    "Frage zurueck lesbar; den alten Wunsch ohne Zustimmung gibt es nicht mehr");
  pruefe(ampel("wartet", 0) === "warten" && ampel("verbunden", 0) === "gruen" && ampel("verbunden", STILLE_GELB_MS) === "gelb"
      && ampel("partner-weg", 0) === "gelb" && ampel("getrennt", 0) === "gelb" && ampel("allein", 0) === "rot" && ampel("zu", 0) === "rot",
    "Verbindungsanzeige: warten, gruen, gelb (Stille, weg, getrennt), rot (allein, zu)");
}

// --- 2. D -------------------------------------------------------------------------------
console.log("Eingabeverzoegerung:");
pruefe(verzoegerungAus(null) === 4, "ohne Messung 4");
pruefe(verzoegerungAus(10) === 3 && verzoegerungAus(70) === 5 && verzoegerungAus(160) === 7 && verzoegerungAus(400) === 8,
  "aus 10/70/160/400 ms: 3/5/7/8");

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
 * ZWEI GERAETE UND EINE LEITUNG, nach einer nachgebauten Uhr. Jedes Geraet rechnet
 * je Browserbild (B ist etwas langsamer) wie src/spiel/fern-spiel.ts: Zeit mal Tempo
 * ansparen, je 1/60 s ein Spielbild, hoechstens drei; wartet es auf den anderen, spart
 * es hoechstens ein Bild an. `wartet` zaehlt diese Browserbilder (ADR 0077).
 */
function welt({ laufzeit = 0, schwankung = 0, stau = null, bilder = 2400, bauB = "bau-1", saat = 1, langsamB = null, looks = null, bnamen = null } = {}) {
  /** Die Leitung mitten im Lauf aendern (`stellen`). */
  const stellen = (w) => { ({ laufzeit = laufzeit, schwankung = schwankung } = w); };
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
    const g = { platz, spiel: null, gl: null, ende: null, laeufe: 0, meldungen: [], emotes: [], wahl: 0, haltBei: bilder,
                akku: 0, takte: 0, wartet: 0 };
    g.sitzung = new Sitzung({
      platz, bau: platz === 0 ? "bau-1" : bauB, name: 10 + platz, zahl: 7, ...(looks ? { look: looks[platz] } : {}),
      ...(bnamen ? { betreiberName: () => bnamen[platz] } : {}),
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
        geschafft: () => !!g.geschafft,
        geaendert: () => {},
      },
    });
    g.sitzung.lokal = (f) => folgen[platz][f] ?? 0;
    geraete.push(g);
  }

  /** `langsamB`: B schafft hoechstens so viele Spielbilder je Sekunde (ein langsames Handy); `g.takt` aendert das. */
  const takt = (g) => {
    const { ms, hoechstens } = g.takt;
    spaeter(jetzt + ms, () => {
      g.sitzung.takt();
      const gl = g.sitzung.gleichlauf;
      if (gl && g.spiel) {
        g.akku = Math.min(g.akku + ms * gl.tempo(), BILD_MS * 3);
        let n = 0;
        while (g.akku >= BILD_MS - 0.5 && n < hoechstens && gl.bild < g.haltBei) {
          const m = gl.bildHolen();
          if (!m) break;
          g.akku -= BILD_MS; n++;
          g.spiel.schritt(m[0], m[1]);
          gl.nachBild();
        }
        if (gl.bild > 0 && gl.bild < g.haltBei && !gl.allein) {
          g.takte++;
          if (!n && g.akku >= BILD_MS - 0.5) g.wartet++;
        }
        if (!n) g.akku = Math.min(g.akku, BILD_MS);
        gl.abschicken();
      }
      takt(g);
    });
  };
  geraete[0].takt = { ms: 1000 / 60, hoechstens: 3 };
  geraete[1].takt = langsamB ? { ms: 1000 / langsamB, hoechstens: 1 } : { ms: 1000 / 59, hoechstens: 3 };
  takt(geraete[0]); takt(geraete[1]);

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

  /** Die Leitung schweigt `ms` lang, ohne dass einer es merkt (ein schlafender Tab). */
  const stumm = (ms) => { abrissNr++; getrenntBis = jetzt + ms; zuletzt[0] = zuletzt[1] = jetzt; };

  /** Die Verbindung von `wer` reisst fuer `ms` ab. Was unterwegs ist, geht verloren. */
  const abriss = (wer, ms) => {
    abrissNr++;
    getrenntBis = jetzt + ms;
    zuletzt[0] = zuletzt[1] = jetzt;
    geraete[wer].sitzung.getrennt();
    geraete[1 - wer].sitzung.partnerWeg();
    if (ms < WIEDERKOMMEN_MS) spaeter(jetzt + ms, () => {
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

  return { geraete, laufen, verbinden, abriss, abrissSpaet, stumm, stellen, jetzt: () => jetzt, bilder };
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
  pruefe(D === w.geraete[1].sitzung.start?.verzoegerung, `beide beginnen mit derselben Verzoegerung D = ${D}`);
  gleichPruefen(w, name);
  pruefe(!w.geraete.some((g) => g.meldungen.some((m) => m.art === "abweichung")), "keine Abweichung");
  console.log(`         (${(w.jetzt() / 1000).toFixed(1)} s nachgebaute Zeit fuer ${w.bilder} Bilder; `
    + `gewartet ${w.geraete.map((g) => `${(100 * g.wartet / Math.max(1, g.takte)).toFixed(1)} %`).join(" / ")} der Browserbilder, `
    + `D am Ende ${w.geraete.map((g) => g.sitzung.gleichlauf.verzoegerung).join(" / ")})`);
}

// --- 3b. GLEICHER TAKT -------------------------------------------------------------------------
console.log("Gleicher Takt (ADR 0077):");
{
  // Erst WLAN (40 ms), ab Bild 300 ein Weg wie ueber den echten Treff mit dem Handy:
  // 120 ms hin und zurueck, 40 ms Schwankung je Richtung. Vorher (D fest, hoechstens 5,
  // kein Takt) wartete dabei mehr als jedes dritte Browserbild auf den anderen.
  const w = welt({ laufzeit: 40, schwankung: 10, bilder: 3600, saat: 9 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 300));
  w.stellen({ laufzeit: 120, schwankung: 40 });
  // Die ersten Sekunden misst und gleicht der Takt noch; gezaehlt wird danach.
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 600));
  for (const g of w.geraete) { g.takte = 0; g.wartet = 0; }
  const t0 = w.jetzt(), b0 = w.geraete[0].sitzung.gleichlauf.bild;
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "gleicher Takt");
  const anteil = w.geraete.map((g) => g.wartet / Math.max(1, g.takte));
  pruefe(anteil.every((a) => a < 0.03), `kaum Warten: ${anteil.map((a) => `${(100 * a).toFixed(1)} %`).join(" / ")} der Browserbilder (unter 3 %)`);
  const tempo = ((w.bilder - b0) / (w.jetzt() - t0)) * 1000;
  pruefe(tempo > 57, `das Spiel laeuft in Echtzeit: ${tempo.toFixed(1)} Bilder je Sekunde`);
  const d = w.geraete.map((g) => g.sitzung.gleichlauf.verzoegerung);
  pruefe(d.every((x) => x >= 6 && x <= 8), `D folgt der Laufzeit: ${d.join(" / ")} (Start ${w.geraete[0].sitzung.start.verzoegerung})`);
  const v = w.geraete.map((g) => g.sitzung.gleichlauf.stand().vorsprung);
  pruefe(v.every((x) => x !== null && Math.abs(x) < 2), `beide im gleichen Takt: Vorsprung ${v.map((x) => x?.toFixed(1)).join(" / ")} Bilder`);
}

console.log("Langsames Handy (ADR 0077):");
{
  // B schafft nur 45 Spielbilder je Sekunde. Dann kann das Spiel nicht schneller sein -
  // A soll aber gleichmaessig langsamer rechnen, statt immer wieder anzuhalten.
  const w = welt({ laufzeit: 60, schwankung: 20, bilder: 3600, saat: 12, langsamB: 45 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 600));
  for (const g of w.geraete) { g.takte = 0; g.wartet = 0; }
  const t0 = w.jetzt(), b0 = w.geraete[0].sitzung.gleichlauf.bild;
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 2000));
  const a = w.geraete[0], tempo = ((a.sitzung.gleichlauf.bild - b0) / (w.jetzt() - t0)) * 1000;
  console.log(`         (${tempo.toFixed(1)} Bilder je Sekunde, A wartet in ${(100 * a.wartet / Math.max(1, a.takte)).toFixed(1)} % `
    + `seiner Browserbilder, Tempo A ${a.sitzung.gleichlauf.tempo().toFixed(2)})`);
  pruefe(a.wartet / Math.max(1, a.takte) < 0.05, "A rechnet gleichmaessig langsamer, statt anzuhalten (unter 5 % Wartebilder)");
  // Kommt das Handy wieder mit, geht es zurueck zur Echtzeit.
  w.geraete[1].takt = { ms: 1000 / 59, hoechstens: 3 };
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 2600));
  const t1 = w.jetzt(), b1 = a.sitzung.gleichlauf.bild;
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "langsames Handy");
  const danach = ((w.bilder - b1) / (w.jetzt() - t1)) * 1000;
  pruefe(danach > 58, `das Handy kommt wieder mit: ${danach.toFixed(1)} Bilder je Sekunde, Tempo A ${a.sitzung.gleichlauf.tempo().toFixed(2)}`);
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
console.log("Schlafender Tab (keine Eingaben, Leitung offen): 90 s weg, dann zurueck");
{
  const w = welt({ laufzeit: 40, saat: 10 });
  const [a, b] = w.geraete;
  pruefe(WIEDERKOMMEN_MS === 2 * 60 * 1000, "gewartet wird zwei Minuten (ADR 0076)");
  w.verbinden(); await w.laufen(2000);
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (a.sitzung.gleichlauf?.bild ?? 0) >= 600);
  const ziel = b.haltBei;
  b.haltBei = b.sitzung.gleichlauf.bild;                              // der Gast rechnet und schickt nichts mehr
  await w.laufen(w.jetzt() + 90_000);
  const noch = a.sitzung.wartenNoch;
  pruefe(a.sitzung.verbindung === "verbunden" && noch !== null && noch > 20_000 && noch < 40_000,
    `nach 90 s wartet der Gastgeber noch (${a.sitzung.verbindung}, noch ${Math.round((noch ?? 0) / 1000)} s)`);
  pruefe(a.sitzung.ampel === "gelb", "die Anzeige steht auf gelb");
  b.haltBei = ziel;                                                   // der Tab ist wieder wach
  await w.laufen(600_000, () => fertig(w));
  pruefe(a.sitzung.verbindung === "verbunden" && b.sitzung.verbindung === "verbunden", "danach gemeinsam weiter, keiner allein");
  gleichPruefen(w, "nach dem schlafenden Tab");
}
console.log("Schlafender Tab, laenger als zwei Minuten: allein weiter");
{
  const w = welt({ laufzeit: 40, saat: 11 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 600);
  w.geraete[1].haltBei = w.geraete[1].sitzung.gleichlauf.bild;
  await w.laufen(w.jetzt() + WIEDERKOMMEN_MS - 3000);
  pruefe(w.geraete[0].sitzung.verbindung === "verbunden", "kurz vor zwei Minuten wartet der Gastgeber noch");
  await w.laufen(w.jetzt() + 6000);
  pruefe(w.geraete[0].sitzung.verbindung === "allein", `nach zwei Minuten spielt der Gastgeber allein weiter (${w.geraete[0].sitzung.verbindung})`);
}

// --- 6. LANGER ABRISS: ALLEIN WEITER ----------------------------------------------------------
console.log("Langer Abriss (ueber zwei Minuten): allein weiter");
{
  const w = welt({ laufzeit: 40, saat: 6 });
  w.verbinden(); await w.laufen(2000);
  w.geraete[0].sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (w.geraete[0].sitzung.gleichlauf?.bild ?? 0) >= 600);
  w.abriss(1, WIEDERKOMMEN_MS + 30_000);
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
  w.geraete[1].sitzung.fragen("nochmal");
  await w.laufen(w.jetzt() + 500);
  pruefe(w.geraete.every((g) => g.laeufe === 1) && w.geraete[0].sitzung.frage?.von === 1, "R des Gasts: erst eine Frage beim Gastgeber");
  w.geraete[0].sitzung.antworten(true);
  await w.laufen(w.jetzt() + 2000, () => w.geraete.every((g) => g.laeufe === 2));
  pruefe(w.geraete.every((g) => g.laeufe === 2), "Gastgeber sagt ja: beide beginnen einen neuen Lauf");
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "zweiter Lauf");
  w.geraete[1].sitzung.emote(2);
  await w.laufen(w.jetzt() + 500);
  pruefe(w.geraete[0].emotes.some(([p, nr]) => p === 1 && nr === 2) && w.geraete[1].emotes.length === 1,
    "Emote des Gasts erscheint bei beiden ueber Spieler 2");
  w.geraete[1].sitzung.fragen("auswahl");
  await w.laufen(w.jetzt() + 300);
  w.geraete[0].sitzung.antworten(true);
  await w.laufen(w.jetzt() + 1000);
  pruefe(w.geraete.every((g) => g.wahl === 1), "Esc des Gasts, ja des Gastgebers: beide zurueck zur Levelwahl");
  w.geraete[1].sitzung.verlassen();
  await w.laufen(w.jetzt() + 1000);
  pruefe(w.geraete[1].ende === "verlassen" && w.geraete[0].ende === "partner-verlassen", "Gast geht: Sitzung fuer beide vorbei");
}

// --- 9. FRAGEN (ADR 0076) -------------------------------------------------------------------------
console.log("Fragen mit Zustimmung:");
{
  const w = welt({ laufzeit: 60, schwankung: 20, saat: 9, bilder: 3000 });
  const [a, b] = w.geraete;
  w.verbinden(); await w.laufen(2000);
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => (b.sitzung.gleichlauf?.bild ?? 0) >= 300);
  // Nein.
  a.sitzung.fragen("nochmal");
  await w.laufen(w.jetzt() + 400);
  pruefe(b.sitzung.frage?.von === 0 && b.sitzung.frage.was === "nochmal" && a.sitzung.frage?.von === 0,
    "Gastgeber fragt nochmal: beim Gast steht die Frage, beim Gastgeber wartet sie");
  const bildVorher = b.sitzung.gleichlauf.bild;
  b.sitzung.antworten(false);
  await w.laufen(w.jetzt() + 400);
  pruefe(a.laeufe === 1 && b.laeufe === 1 && !a.sitzung.frage && !b.sitzung.frage && a.sitzung.ausgang?.was === "abgelehnt",
    "Gast sagt nein: kein Neustart, beim Gastgeber kurz „sagt nein“");
  pruefe(b.sitzung.gleichlauf.bild > bildVorher + 10, "das Spiel lief waehrend der Frage weiter");
  // Keine Antwort.
  b.sitzung.fragen("auswahl");
  await w.laufen(w.jetzt() + 300);
  pruefe(a.sitzung.frage?.von === 1, "Gast fragt nach den Leveln: beim Gastgeber steht die Frage");
  await w.laufen(w.jetzt() + FRAGE_MS + 200);
  pruefe(!a.sitzung.frage && !b.sitzung.frage && b.sitzung.ausgang?.was === "keine-antwort" && a.wahl === 0 && b.wahl === 0,
    "zehn Sekunden ohne Antwort: Frage weg auf beiden, „hat nicht geantwortet“, keiner geht zur Wahl");
  // Zuruecknehmen.
  b.sitzung.fragen("nochmal");
  await w.laufen(w.jetzt() + 300);
  b.sitzung.frageAbbrechen();
  await w.laufen(w.jetzt() + 300);
  pruefe(!a.sitzung.frage && !b.sitzung.frage && a.laeufe === 1, "Gast nimmt seine Frage zurueck: beim Gastgeber ist sie weg");
  // Weiter nur am Ziel.
  pruefe(a.sitzung.fragen("weiter") === false && !a.sitzung.frage, "„weiter“ vor dem Ziel: keine Frage");
  // Beide wollen dasselbe zugleich: Das ist das Ja.
  a.sitzung.fragen("nochmal"); b.sitzung.fragen("nochmal");
  await w.laufen(w.jetzt() + 2000, () => w.geraete.every((g) => g.laeufe === 2));
  pruefe(a.laeufe === 2 && b.laeufe === 2 && !a.sitzung.frage && !b.sitzung.frage, "beide fragen zugleich nochmal: beide beginnen neu");
  // Eine veraltete Frage (aus Lauf 1) zaehlt im Lauf 2 nicht.
  await w.laufen(w.jetzt() + 1500);
  b.sitzung.empfangen(JSON.stringify({ art: "frage", lauf: 1, nr: 99, was: "auswahl" }));
  pruefe(!b.sitzung.frage, "eine Frage aus dem vorigen Lauf wird nicht gezeigt");
  // Der neue Lauf rechnet auf beiden gleich: beide fingen mit Bild 1 an.
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "nach dem bejahten Neustart");
  // Am Ziel braucht es kein Ja (Betreiber, 29.12.2026): Beide sind fertig.
  a.geschafft = b.geschafft = true;
  pruefe(b.sitzung.fragen("weiter") === true, "am Ziel: Enter beim Gast");
  await w.laufen(w.jetzt() + 1000);
  pruefe(a.wahl === 1 && b.wahl === 1 && !a.sitzung.frage, "ohne Ja des Gastgebers: Ohne naechstes Level gehen beide zur Wahl");
  // Der Gast ist ein paar Bilder frueher am Ziel als der Gastgeber.
  a.geschafft = b.geschafft = false;
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 120));
  b.geschafft = true;
  b.sitzung.fragen("auswahl");
  await w.laufen(w.jetzt() + 300);
  pruefe(a.sitzung.frage?.von === 1 && a.wahl === 1, "der Gastgeber ist noch nicht am Ziel: bei ihm steht die Frage");
  a.geschafft = true;
  await w.laufen(w.jetzt() + 1000);
  pruefe(a.wahl === 2 && b.wahl === 2 && !a.sitzung.frage && !b.sitzung.frage, "sobald er am Ziel ist, gehen beide ohne Ja zur Wahl");
  // Der Gastgeber am Ziel: gleich, ohne Frage.
  a.geschafft = b.geschafft = false;
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => w.geraete.every((g) => (g.sitzung.gleichlauf?.bild ?? 0) >= 120));
  a.geschafft = b.geschafft = true;
  a.sitzung.fragen("auswahl");
  await w.laufen(w.jetzt() + 1000);
  pruefe(a.wahl === 3 && b.wahl === 3 && !b.sitzung.frage, "Esc beim Gastgeber am Ziel: beide gleich zur Wahl, beim Gast keine Frage");
}

// --- 10. DER RAUM BLEIBT (ADR 0076) ----------------------------------------------------------------
console.log("Der Raum bleibt nach dem Lauf:");
{
  // Jeder Wolf in seinem Look (ADR 0086): Er reist im "hallo" mit, und der Lauf rechnet ohne ihn gleich.
  const w = welt({ laufzeit: 70, schwankung: 20, saat: 10, bilder: 900, looks: [["kappe", "fell-braun"], []] });
  const [a, b] = w.geraete;
  w.verbinden(); await w.laufen(2000);
  pruefe(b.sitzung.partner?.look.join() === "kappe,fell-braun" && a.sitzung.partner?.look.length === 0,
    "Look im hallo: der Gast kennt den des Gastgebers, der Gastgeber den leeren des Gasts");
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => fertig(w));
  gleichPruefen(w, "erster Lauf");
  a.sitzung.zurWahl();
  await w.laufen(w.jetzt() + 1000);
  pruefe(a.wahl === 1 && b.wahl === 1 && !a.sitzung.gleichlauf && !b.sitzung.gleichlauf, "nach dem Lauf: beide in der Wahl, ohne Lauf");
  // Eine Minute im Raum: nur Lebenszeichen, die Anzeige bleibt gruen, und keiner geht.
  await w.laufen(w.jetzt() + 60_000);
  pruefe(a.sitzung.verbindung === "verbunden" && b.sitzung.verbindung === "verbunden" && !a.ende && !b.ende && !a.zu && !b.zu,
    "eine Minute in der Wahl: beide noch verbunden, keiner hat den Raum verlassen");
  pruefe(a.sitzung.ampel === "gruen" && b.sitzung.ampel === "gruen" && a.sitzung.stille < 1500,
    `Lebenszeichen: die Anzeige bleibt gruen (zuletzt vor ${Math.round(a.sitzung.stille)} ms etwas gehoert)`);
  w.stumm(4000);
  await w.laufen(w.jetzt() + 3200);
  pruefe(a.sitzung.ampel === "gelb" && b.sitzung.ampel === "gelb", "die Leitung schweigt 3 s: beide gelb");
  await w.laufen(w.jetzt() + 3000);
  pruefe(a.sitzung.ampel === "gruen" && b.sitzung.ampel === "gruen", "danach wieder gruen");
  // Ein zweiter Lauf im selben Raum.
  a.sitzung.levelWaehlen("probe");
  await w.laufen(600_000, () => fertig(w));
  pruefe(a.laeufe === 2 && b.laeufe === 2, "derselbe Raum: zweiter Lauf");
  gleichPruefen(w, "zweiter Lauf im selben Raum");
}

// --- 11. NAMEN IM TREFF (ADR 0103, Nachtrag) ------------------------------------------------------
console.log("Namen im Treff (ADR 0103, Nachtrag):");
{
  // Ein Schluessel nur fuer diese Pruefung, wie ihn der Leitstand hat; der oeffentliche Teil steht "im Bau".
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  const BAU = schluesselAus(JSON.stringify({ 1: { x: jwk.x, y: jwk.y } }));
  const signiert = (text, seit = 1_767_225_600_000, schluessel = 1, key = privateKey) => ({ text, seit, schluessel,
    signatur: sign("sha256", Buffer.from(signaturText({ text, seit, schluessel }), "utf8"), { key, dsaEncoding: "ieee-p1363" }).toString("base64url") });
  const fremd = generateKeyPairSync("ec", { namedCurve: "P-256" }).privateKey;
  const hallo = (bname, look) => JSON.stringify({ art: "hallo", fassung: FASSUNG, bau: "b-1", name: 1, zahl: 2, ...(look ? { look } : {}), ...(bname !== undefined ? { bname } : {}) });
  /** Wie das empfangende Geraet entscheidet: Leser, dann die Signatur mit dem Schluessel aus seinem Bau. */
  const gezeigt = async (bname, bau = BAU) => {
    const h = steuerLesen(hallo(bname));
    if (!h) return "verworfen";
    return h.bname && await nameSignaturGilt(h.bname, bau) ? h.bname.text : "Wortliste";
  };
  const gut = signiert("Käpt'n Fehn");
  pruefe(await gezeigt(gut) === "Käpt'n Fehn", "gueltig signiert: das andere Geraet zeigt den Namen vom Betreiber");
  pruefe(await gezeigt(undefined) === "Wortliste" && steuerLesen(hallo(undefined))?.bname === undefined,
    "ohne Feld (aelteres Geraet oder kein Name): das hallo gilt, die Wortliste auch");
  pruefe(await gezeigt({ ...gut, text: "Käpt'n Fehm" }) === "Wortliste", "Text nach dem Signieren geaendert: Wortliste");
  pruefe(await gezeigt({ ...gut, seit: gut.seit + 1 }) === "Wortliste", "Zeit geaendert: Wortliste");
  pruefe(await gezeigt(signiert("Käpt'n Fehn", undefined, 1, fremd)) === "Wortliste", "mit einem fremden Schluessel signiert (gefaelscht): Wortliste");
  pruefe(await gezeigt(signiert("Käpt'n Fehn", undefined, 2)) === "Wortliste", "Schluesselnummer unbekannt (etwa ein alter Schluessel nach dem Wechsel): Wortliste");
  pruefe(await gezeigt(gut, {}) === "Wortliste", "ohne Schluessel im Bau: Wortliste - ungeprueft zeigt das andere Geraet nichts");
  pruefe(await gezeigt({ ...gut, signatur: null }) === "Wortliste" && await gezeigt({ text: gut.text, seit: gut.seit, schluessel: 1 }) === "Wortliste",
    "ohne Signatur: Wortliste");
  pruefe(await gezeigt({ ...gut, signatur: gut.signatur.slice(0, 80) }) === "Wortliste", "abgeschnittene Signatur: Wortliste");
  // Die Freitextregel gilt auch beim Empfaenger - selbst mit passender Signatur.
  const zerlegt = "Ka\u0308pt'n Fehn";
  for (const [text, was] of [[zerlegt, "nicht NFC"], ["X", "zu kurz"], ["A".repeat(25), "zu lang"], ["<b>Fehn</b>", "spitze Klammern"],
    ["Fehn\u202Ewolf", "Schreibrichtungswechsel"], ["Fehn  Wolf", "zwei Leerzeichen"], ["Fehn 🐺", "Emoji"], [" Fehn", "Leerzeichen vorn"]]) {
    const n = signiert(text);
    pruefe(treffNameAus(n) === null && await gezeigt(n) === "Wortliste", `Freitextregel beim Empfaenger (${was}), auch signiert: Wortliste`);
  }
  pruefe(treffNameAus({ ...gut, mehr: 1 }) === null && treffNameAus([gut]) === null && treffNameAus("Käpt'n Fehn") === null,
    "fremdes Feld, Liste oder blosser Text statt Name: faellt weg");
  pruefe(steuerLesen(hallo({ ...gut, text: 7 }))?.art === "hallo" && steuerLesen(hallo("kaputt"))?.art === "hallo",
    "ein kaputter Name macht das hallo nicht ungueltig");
  // Das groesste denkbare hallo: zwoelf lange Kennungen, 24 Zeichen aus dem hoechsten Bereich (je 3 Byte, als JSON unverkuerzt), grosse Zahlen.
  const gross = { ...signiert("\u1EF9".repeat(24), 9_999_999_999_999, 999_999) };
  const text = JSON.stringify({ art: "hallo", fassung: FASSUNG, bau: "b".repeat(40), name: 100_000, zahl: 999,
    look: new Array(LOOK_HOECHSTENS).fill(0).map((_, i) => `k${i}`.padEnd(40, "x")), bname: gross });
  pruefe(text.length <= GRENZE.text && weiterreichbar(text) && steuerLesen(text)?.bname?.text === gross.text,
    `das groesste hallo mit Namen passt durch den Treff (${text.length} von ${GRENZE.text} Zeichen) - ohne neue Fassung`);

  // Zwei Sitzungen: A hat einen gueltigen Namen, B einen ohne Signatur (der geht gar nicht raus).
  const w = welt({ laufzeit: 40, saat: 11, bilder: 300, bnamen: [gut, { text: "Sturmwolf", seit: 1, schluessel: 1, signatur: null }] });
  const [a, b] = w.geraete;
  w.verbinden(); await w.laufen(2000);
  pruefe(b.sitzung.partner?.bname?.text === "Käpt'n Fehn" && await nameSignaturGilt(b.sitzung.partner.bname, BAU),
    "B kennt den Namen von A samt Signatur, und sie stimmt");
  pruefe(a.sitzung.partner && a.sitzung.partner.bname === null && a.sitzung.partner.name === 11 && a.sitzung.partner.zahl === 7,
    "A kennt von B nur die Wortliste: ein Name ohne Signatur geht nicht ueber die Leitung");
}

console.log(rot ? `\n${rot} ROT` : "\nALLES GRUEN");
process.exit(rot ? 1 : 0);
