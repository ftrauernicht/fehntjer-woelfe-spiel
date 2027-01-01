#!/usr/bin/env node
/**
 * ZU ZWEIT BAUEN OHNE BROWSER (ADR 0102) - Befehle, Reihenfolge, Rueckgaengig, Leitung.
 *
 *   node werkzeug/zuzweit-bauen-pruefen.mjs
 *
 * Geprueft wird:
 *   1. Die Nachrichten (FASSUNG 4): Befehl, Zeiger, Frage, Zusage und der Stand des Baus werden
 *      streng gelesen; mehr Felder, Text oder falsche Bereiche machen sie ungueltig. Der Treff
 *      reicht den Stand des Baus weiter, und ein Bau in Leveltiefe passt durch.
 *   2. Ein Befehl ist dieselbe Rechnung wie allein (logik/levelmaker.ts): fuer jedes Grundwerkzeug
 *      und jeden weiteren Baustein kommt derselbe Bau heraus wie beim direkten Aufruf.
 *   3. Die Runde des Halters: Die Ankunft bestimmt die Reihenfolge, je Stelle gewinnt der spaetere.
 *      Rueckgaengig nimmt nur den eigenen letzten Befehl; was der andere danach tat, bleibt.
 *      Wiederholen holt ihn wieder; ein neuer eigener Befehl leert das eigene Wiederholen. Nach
 *      100 Befehlen wird das Aelteste fest.
 *   4. Zwei Sitzungen (logik/fern-sitzung.ts) ueber eine nachgebaute Leitung: Der Gast tippt, der
 *      Halter tippt, Nachrichten gehen verloren und werden nach dem Wiederverbinden nachgeschickt.
 *      Der Halter nimmt keinen Befehl zweimal, und am Ende zeigen beide denselben Bau (gleiche
 *      Pruefsumme). Was der Gast tippt, sieht er sofort; ein Tipp, der beim Halter nicht geht,
 *      verschwindet mit dem naechsten Stand.
 *      Der Name vom Betreiber (ADR 0103, Nachtrag) kommt mit dem "hallo" beim anderen an, ohne neue
 *      FASSUNG; die Signatur prueft erst das Spiel (werkzeug/fern-logik-pruefen.mjs, Abschnitt 11).
 *   5. Der Entwurf merkt die Zusage des zweiten Erbauers nur fuer genau seine Pruefsumme, streng gelesen.
 *
 * Laeuft in der CI (Job "bauen"). Exit 0 gruen, 1 rot.
 */
import { readFileSync } from "node:fs";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import {
  baustandKodieren, baustandLesen, befehlRohLesen, FASSUNG, GRENZE, steuerLesen, weiterreichbar, ART_BAUSTAND,
} from "../src/logik/fern-protokoll.ts";
import { Sitzung } from "../src/logik/fern-sitzung.ts";
import * as LM from "../src/logik/levelmaker.ts";
import * as LT from "../src/logik/levelmaker-teile.ts";
import {
  bauAusText, bauSumme, bauText, BauRunde, BauSpiegel, befehlAnwenden, befehlLesen, RUECK, RUNDE_HOECHSTENS, VOR,
} from "../src/logik/zusammen-bauen.ts";
import { entwurfLesen, entwurfMachen, entwurfText, mitPasst } from "../src/logik/entwurf.ts";
import { bauplanPruefsumme } from "../src/logik/bauplan.ts";

const TEILE = JSON.parse(readFileSync(new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); return ok; };
const nach = (a) => { if ("hinweis" in a) throw new Error(a.hinweis); return a.bau; };
const summe = (bau) => bauSumme(bau, TEILE);
/** Baelle rasten ein (99.9 statt 100): ungefaehr genuegt. */
const hatBall = (bau, x) => bau.baelle.some(([bx]) => Math.abs(bx - x) < 0.5);

/** Ein kleines Level mit Wasser, Baellen, Ziel. */
function grund(typ = "allein") {
  let b = LM.neuerBau(typ, "spetzerfehn", 250, [1, 2]);
  b = nach(LM.wasserZiehen(b, 30, 34, TEILE));
  for (const x of [12, 16, 20, 40, 44, 60]) b = nach(LM.ballSetzen(b, x, 12, TEILE));
  return nach(LM.zielSetzen(b, 230, TEILE));
}

// --- 1. NACHRICHTEN -------------------------------------------------------------------------
console.log("1. Nachrichten");
{
  pruefe(FASSUNG === 4, "FASSUNG 4: Ein Treff mit alter Fassung laesst neue Geraete nicht hinein (und umgekehrt)");
  const b = { w: "boden", x: 12.5, z: 13, bis: 20 };
  pruefe(JSON.stringify(steuerLesen(JSON.stringify({ art: "befehl", nr: 3, b }))) === JSON.stringify({ art: "befehl", nr: 3, b }),
    "ein Befehl kommt heil an");
  pruefe(steuerLesen(JSON.stringify({ art: "befehl", nr: 3, b: { ...b, text: "hallo" } })) === null
    && steuerLesen(JSON.stringify({ art: "befehl", nr: 3, b: { ...b, n: "Hallo Welt" } })) === null
    && steuerLesen(JSON.stringify({ art: "befehl", nr: 3, b: { ...b, x: 9999 } })) === null
    && steuerLesen(JSON.stringify({ art: "befehl", nr: -1, b })) === null
    && steuerLesen(JSON.stringify({ art: "befehl", nr: 1, b: { ...b, w: "<script>" } })) === null,
    "kein Freitext, kein fremdes Feld, keine Zahl ausserhalb: dann ist der Befehl ungueltig");
  pruefe(befehlRohLesen({ w: "schmuck", x: 3, z: 12, bis: null, n: "rose-rot" })?.n === "rose-rot"
    && befehlRohLesen({ w: "bauten", x: 3, z: 12, bis: null, st: 2 })?.st === 2 && befehlRohLesen({ w: "bauten", x: 3, z: 12, bis: null, st: 1.5 }) === null,
    "Teilname und Stufe nur in ihrer Form");
  pruefe(befehlLesen({ w: "gibtsnicht", x: 1, z: 1, bis: null }) === null && befehlLesen({ w: "ball", x: 1, z: 12, bis: null }) !== null
    && befehlLesen({ w: RUECK, x: 1, z: 1, bis: 5 })?.bis === null,
    "der Levelmaker nimmt nur Werkzeuge, die es gibt");
  pruefe(steuerLesen(JSON.stringify({ art: "zeiger", x: 40.5, z: 11, w: "ball", s: 60 }))?.art === "zeiger"
    && !("name" in (steuerLesen(JSON.stringify({ art: "zeiger", x: 40.5, z: 11, w: "ball", s: 60, name: "Max" })) ?? {}))
    && steuerLesen(JSON.stringify({ art: "zeiger", x: 40.5, z: 11, w: "Hallo Max", s: 60 })) === null,
    "Zeiger: Stelle, Werkzeug, Ansicht - ein weiteres Feld faellt weg, Text statt Werkzeug macht ihn ungueltig");
  pruefe(steuerLesen(JSON.stringify({ art: "zusage", summe: "0badf00d", zusage: "a".repeat(32) }))?.zusage === "a".repeat(32)
    && steuerLesen(JSON.stringify({ art: "zusage", summe: "0badf00d", zusage: null }))?.zusage === null
    && steuerLesen(JSON.stringify({ art: "zusage", summe: "0badf00d", zusage: "geheim" })) === null
    && steuerLesen(JSON.stringify({ art: "zusage-bitte", summe: "xyz" })) === null,
    "Zusage: 32 Hex-Zeichen oder null, fuer eine Pruefsumme aus 8 Hex-Zeichen");
  pruefe(steuerLesen(JSON.stringify({ art: "bau-frage", nr: 1 }))?.art === "bau-frage"
    && steuerLesen(JSON.stringify({ art: "bau-antwort", nr: 1, ja: "ja" })) === null, "Frage und Antwort zum Probieren");
  // "Ab hier" (Nachtrag zu ADR 0094): die Fahne als kleine ganze Zahl; ohne `ab` von vorn, wie bisher.
  const start = { art: "start", lauf: 1, level: "bauplan", levelPruefsumme: "0badf00d", startwert: 7, verzoegerung: 4 };
  pruefe(steuerLesen(JSON.stringify({ art: "bau-frage", nr: 2, ab: 3 }))?.ab === 3
    && !("ab" in steuerLesen(JSON.stringify({ art: "bau-frage", nr: 2 })))
    && !("ab" in steuerLesen(JSON.stringify({ art: "bau-frage", nr: 2, ab: 0 })))
    && ["3", -1, 1.5, 256, null].every((ab) => steuerLesen(JSON.stringify({ art: "bau-frage", nr: 2, ab })) === null),
    "Frage „Ab hier“: Fahne 1 bis 255, ohne oder 0 heisst von vorn; Text, negativ, gebrochen, zu gross: ungueltig");
  pruefe(steuerLesen(JSON.stringify({ ...start, ab: 2 }))?.ab === 2 && !("ab" in steuerLesen(JSON.stringify(start)))
    && steuerLesen(JSON.stringify({ ...start, ab: "2" })) === null,
    "Start eines Laufs: `ab` nur als Zahl, ohne `ab` genau wie bisher");
  const text = bauText(grund(), TEILE);
  const n = baustandKodieren(7, 3, text), g = n && baustandLesen(n);
  pruefe(!!g && g.stand === 7 && g.gastBis === 3 && g.text === text && n[0] === ART_BAUSTAND, "der Stand des Baus kommt heil an");
  pruefe(weiterreichbar(n) && !weiterreichbar(new Uint8Array([ART_BAUSTAND, 0, 0])), "der Treff reicht den Stand weiter, aber keinen leeren");
  pruefe(baustandKodieren(1, 0, "x".repeat(GRENZE.stand)) === null, "zu gross: wird nicht geschickt");
  // Ein grosses Level: 450 Kacheln, alle Arten von Bausteinen, die es allein gibt.
  let gross = LM.neuerBau("zuzweit", "spetzerfehn", 450, [3, 4]);
  for (let x = 10; x < 430; x += 3) { const a = LM.ballSetzen(gross, x, 12, TEILE); if (!("hinweis" in a)) gross = a.bau; }
  for (const art of LT.TEIL_ARTEN) for (let x = 20; x < 430; x += 40) {
    const a = LM.teilSetzen(gross, art.id, x, 11, art.gezogen ? x + art.gezogen.standard : null, TEILE);
    if (!("hinweis" in a) && a.bau.teile.length < LM.TEILE_HOECHSTENS - 20) gross = a.bau;
  }
  const t2 = bauText(gross, TEILE);
  pruefe(t2.length < GRENZE.stand / 2, `ein volles grosses Level passt gut durch (${gross.teile.length} Teile, ${(t2.length / 1024).toFixed(0)} KB von ${GRENZE.stand / 1024})`);
  const zurueck = bauAusText(t2);
  pruefe(!!zurueck && summe(zurueck) === summe(gross) && JSON.stringify(zurueck.teile) === JSON.stringify(gross.teile),
    "hin und zurueck: derselbe Bau, dieselben Teile");
  pruefe(bauAusText("{}") === null && bauAusText("kein json") === null, "was kein Bau ist, gibt null");
}

// --- 2. DIESELBE RECHNUNG -------------------------------------------------------------------
console.log("2. Ein Befehl ist dieselbe Rechnung wie allein");
{
  const b0 = grund("zuzweit");
  const faelle = [
    [{ w: "boden", x: 31, z: 13, bis: null }, LM.bodenZiehen(b0, 30, 33)],
    [{ w: "boden", x: 30, z: 13, bis: 36 }, LM.bodenZiehen(b0, 36, 30)],
    [{ w: "wasser", x: 80, z: 13, bis: null }, LM.wasserZiehen(b0, 79, 82, TEILE)],
    [{ w: "plattform", x: 70, z: 10, bis: null }, LM.huegelSetzen(b0, 69, 70 + LM.HUEGEL_LAENGE.standard - 1, 10, TEILE)],
    [{ w: "steg", x: 100, z: 10.5, bis: null }, LM.stegSetzen(b0, 98, 100 + LM.STEG_LAENGE.standard - 2, 10.5, TEILE)],
    [{ w: "ball", x: 90, z: 12, bis: null }, LM.ballSetzen(b0, 90, 12, TEILE)],
    [{ w: "pokal", x: 95, z: 10, bis: null }, LM.pokalSetzen(b0, 95, 10)],
    [{ w: "fuchs", x: 120, z: 12, bis: null }, LM.gegnerSetzen(b0, "fuchs", 120)],
    [{ w: "ziel", x: 200, z: 12, bis: null }, LM.zielSetzen(b0, 200, TEILE)],
    [{ w: "radierer", x: 16, z: 12, bis: null }, LM.radieren(b0, 16, 12, TEILE)],
  ];
  const ding = LM.dingeJeKulisse("spetzerfehn", TEILE)[0];
  if (ding) faelle.push([{ w: "ding", x: 50, z: 12, bis: null, n: ding }, LM.dingSetzen(b0, 50, ding, TEILE)]);
  for (const art of LT.TEIL_ARTEN) {
    const bis = art.gezogen ? 60 + art.gezogen.standard : null;
    const n = art.id === "schmuck" ? LM.pflanzenJeKulisse("spetzerfehn", TEILE)[0] : undefined;
    const st = art.id === "bauten" ? 1 : undefined;
    faelle.push([{ w: art.id, x: 60, z: 11, bis, ...(n ? { n } : {}), ...(st !== undefined ? { st } : {}) },
      LM.teilSetzen(b0, art.id, 60, 11, bis, TEILE, n, st)]);
  }
  let gleich = 0, anders = [];
  for (const [b, direkt] of faelle) {
    const r = befehlAnwenden(b0, b, TEILE);
    const ok = "hinweis" in direkt ? "hinweis" in r && r.hinweis === direkt.hinweis : !("hinweis" in r) && summe(r.bau) === summe(direkt.bau)
      && JSON.stringify(r.bau.teile) === JSON.stringify(direkt.bau.teile);
    if (ok) gleich++; else anders.push(b.w);
  }
  pruefe(anders.length === 0, `${gleich} von ${faelle.length} Werkzeugen rechnen als Befehl gleich${anders.length ? ` (anders: ${anders.join(", ")})` : ""}`);
  // Noch einmal auf denselben Baustein: die naechste Stufe, mit ihrem Wort.
  const mehrstufig = LT.TEIL_ARTEN.find((a) => a.stufen.length > 1 && !a.gezogen && !a.zuzweit && !["schmuck", "bauten", "zettel"].includes(a.id));
  if (mehrstufig) {
    const b1 = befehlAnwenden(b0, { w: mehrstufig.id, x: 150, z: 11, bis: null }, TEILE);
    const b2 = !("hinweis" in b1) && befehlAnwenden(b1.bau, { w: mehrstufig.id, x: 150, z: 11, bis: null }, TEILE);
    pruefe(!!b2 && !("hinweis" in b2) && b2.stufe === mehrstufig.stufen[1], `noch einmal getippt: naechste Stufe („${mehrstufig.stufen[1]}“)`);
  }
}

// --- 3. DIE RUNDE DES HALTERS ----------------------------------------------------------------
console.log("3. Reihenfolge und Rueckgaengig");
{
  const r = new BauRunde(grund(), TEILE);
  // Halter graebt Wasser bei 80, Gast fuellt dieselbe Stelle danach mit Boden: Boden gewinnt.
  r.ausfuehren(0, { w: "wasser", x: 80, z: 13, bis: 86 });
  r.ausfuehren(1, { w: "boden", x: 80, z: 13, bis: 86 });
  pruefe(!r.bau.wasser.some(([v, b]) => v < 84 && b > 82), "dieselbe Stelle: der spaetere gewinnt (Boden nach Wasser)");
  const u = new BauRunde(grund(), TEILE);
  u.ausfuehren(0, { w: "ball", x: 100, z: 12, bis: null });
  u.ausfuehren(1, { w: "ball", x: 110, z: 12, bis: null });
  u.ausfuehren(0, { w: "ball", x: 120, z: 12, bis: null });
  u.ausfuehren(0, { w: RUECK, x: 0, z: 0, bis: null });
  pruefe(hatBall(u.bau, 100) && hatBall(u.bau, 110) && !hatBall(u.bau, 120), "Rueckgaengig nimmt den eigenen letzten Befehl; was der andere tat, bleibt");
  u.ausfuehren(0, { w: RUECK, x: 0, z: 0, bis: null });
  pruefe(!hatBall(u.bau, 100) && hatBall(u.bau, 110) && u.liste.length === 1 && u.liste[0].von === 1,
    "noch einmal: auch der erste eigene geht - der Ball des anderen, der danach kam, bleibt");
  pruefe("hinweis" in u.ausfuehren(0, { w: RUECK, x: 0, z: 0, bis: null }), "nichts Eigenes mehr: nichts zum Zuruecknehmen");
  u.ausfuehren(0, { w: VOR, x: 0, z: 0, bis: null });
  pruefe(u.liste.length === 2 && u.liste.at(-1).von === 0 && hatBall(u.bau, 100), "Wiederholen holt den eigenen Befehl hinten wieder");
  u.ausfuehren(1, { w: RUECK, x: 0, z: 0, bis: null });
  pruefe(!hatBall(u.bau, 110) && u.vor[1].length === 1 && u.vor[0].length === 1,
    "der Gast nimmt seinen Ball zurueck; jeder hat sein eigenes Wiederholen");
  u.ausfuehren(1, { w: "ball", x: 130, z: 12, bis: null });
  pruefe(u.vor[1].length === 0 && u.vor[0].length === 1, "ein neuer eigener Befehl leert nur das eigene Wiederholen");
  // Zuruecknehmen, wenn ein spaeterer Befehl des anderen darauf aufbaut: Er faellt weg, wenn er nicht mehr geht.
  const r2 = new BauRunde(grund(), TEILE);
  r2.ausfuehren(0, { w: "plattform", x: 70, z: 10, bis: 76 });
  const stand = r2.stand;
  r2.ausfuehren(1, { w: "radierer", x: 72, z: 10, bis: null });
  r2.ausfuehren(0, { w: RUECK, x: 0, z: 0, bis: null });
  pruefe(r2.stand > stand && r2.liste.length === 0 && summe(r2.bau) === summe(grund()),
    "der Radierer des anderen hatte nur die Plattform getroffen: zurueckgenommen faellt er mit weg");
  const r3 = new BauRunde(grund(), TEILE);
  for (let i = 0; i < RUNDE_HOECHSTENS + 20; i++) r3.ausfuehren(i % 2, { w: i % 2 ? "boden" : "wasser", x: 100, z: 13, bis: 104 });
  pruefe(r3.liste.length === RUNDE_HOECHSTENS, `hoechstens ${RUNDE_HOECHSTENS} Befehle bleiben zuruecknehmbar`);
}

// --- 4. ZWEI SITZUNGEN UND EINE LEITUNG ------------------------------------------------------
console.log("4. Zwei Sitzungen, Verlust und Nachholen");
{
  let jetzt = 0, offen = true;
  const post = [[], []];
  const packer = { packen: async (t) => new Uint8Array(deflateRawSync(Buffer.from(t))), entpacken: async (b) => inflateRawSync(Buffer.from(b)).toString("utf8") };
  const geraete = [0, 1].map((platz) => {
    const g = { platz, bau: [] };
    g.sitzung = new Sitzung({
      platz, bau: "bau-1", name: 3 + platz, zahl: 7, senden: (n) => { if (offen) post[1 - platz].push(n); },
      // Nur der Halter hat einen Namen vom Betreiber (die Signatur hat hier nur die richtige Form).
      betreiberName: () => (platz === 0 ? { text: "Käpt'n Fehn", seit: 1_767_225_600_000, schluessel: 1, signatur: "A".repeat(86) } : null),
      schliessen: () => {}, uhr: () => jetzt, startwert: () => 1, packer, levelPruefsumme: () => null, naechstesLevel: () => null,
      melden: () => {}, spiel: { laufBeginnen: () => {}, zurWahl: () => {}, ende: () => {}, emote: () => {}, geschafft: () => false, geaendert: () => {} },
    });
    g.sitzung.bauHoerer = (n) => g.bau.push(n);
    return g;
  });
  const zustellen = () => { for (let i = 0; i < 20; i++) for (const p of [0, 1]) while (post[p].length) geraete[p].sitzung.empfangen(post[p].shift()); };
  geraete[0].sitzung.partnerDa(); geraete[1].sitzung.partnerDa();
  zustellen();
  pruefe(geraete.every((g) => g.sitzung.verbindung === "verbunden"), "beide verbunden");
  pruefe(FASSUNG === 4 && geraete[1].sitzung.partner?.bname?.text === "Käpt'n Fehn" && geraete[0].sitzung.partner?.bname === null,
    "der Gast kennt den Namen vom Betreiber des Halters (noch ungeprueft), der Halter vom Gast nur die Wortliste - FASSUNG bleibt 4");
  // Der Halter: BauRunde, der Gast: BauSpiegel. Jedes Geraet verarbeitet, was sein bauHoerer bekommt.
  const runde = new BauRunde(grund(), TEILE), spiegel = new BauSpiegel(TEILE);
  let gastBis = 0, doppelt = 0;
  const standSenden = () => geraete[0].sitzung.bauSenden(baustandKodieren(runde.stand, gastBis, bauText(runde.bau, TEILE)));
  const verarbeiten = () => {
    zustellen();
    for (const n of geraete[0].bau.splice(0)) if (n.art === "befehl") {
      if (n.nr <= gastBis) { doppelt++; continue; }
      gastBis = n.nr;
      const b = befehlLesen(n.b);
      if (b) runde.ausfuehren(1, b);
      standSenden();
    }
    zustellen();
    for (const n of geraete[1].bau.splice(0)) if (n.art === "baustand") {
      const s = baustandLesen(n.daten);
      spiegel.annehmen(s.stand, s.gastBis, bauAusText(s.text));
    }
  };
  const gastTippt = (b) => { const r = spiegel.befehl(b); if (!("hinweis" in r)) geraete[1].sitzung.bauSenden({ art: "befehl", nr: r.nr, b }); return r; };
  standSenden(); verarbeiten();
  pruefe(spiegel.bau && summe(spiegel.bau) === summe(runde.bau), "der Gast sieht den Bau des Halters");
  const r1 = gastTippt({ w: "ball", x: 100, z: 12, bis: null });
  pruefe(!("hinweis" in r1) && hatBall(spiegel.bau, 100) && !hatBall(runde.bau, 100),
    "was der Gast tippt, sieht er sofort - noch bevor der Halter es hat");
  verarbeiten();
  pruefe(hatBall(runde.bau, 100) && spiegel.offen.length === 0 && summe(spiegel.bau) === summe(runde.bau),
    "der Halter rechnet es ein, und der Gast hat nichts Offenes mehr");
  // Abriss: Was der Gast jetzt tippt, geht verloren; der Halter baut derweil weiter.
  offen = false;
  gastTippt({ w: "ball", x: 104, z: 12, bis: null });
  gastTippt({ w: "ball", x: 108, z: 12, bis: null });
  runde.ausfuehren(0, { w: "wasser", x: 150, z: 13, bis: 155 }); standSenden();
  verarbeiten();
  pruefe(spiegel.offen.length === 2 && !hatBall(runde.bau, 104), "Leitung weg: zwei Befehle des Gasts sind offen");
  offen = true;
  // Wiederverbunden: Der Gast schickt alle offenen noch einmal, einen davon doppelt (ein spaetes Echo).
  for (const o of spiegel.offen) geraete[1].sitzung.bauSenden({ art: "befehl", nr: o.nr, b: o.befehl });
  geraete[1].sitzung.bauSenden({ art: "befehl", nr: spiegel.offen[0].nr, b: spiegel.offen[0].befehl });
  standSenden();
  verarbeiten(); verarbeiten();
  pruefe(hatBall(runde.bau, 104) && hatBall(runde.bau, 108) && doppelt === 1,
    `nach dem Wiederverbinden kommt alles an, und nichts doppelt (${doppelt} Echo verworfen)`);
  pruefe(summe(spiegel.bau) === summe(runde.bau) && spiegel.offen.length === 0 && runde.bau.wasser.some(([v]) => v >= 149 && v <= 151),
    "danach zeigen beide denselben Bau, mit dem Wasser des Halters");
  // Ein Tipp, der beim Halter nicht geht (dort steht inzwischen Wasser): verschwindet mit dem naechsten Stand.
  offen = false;
  runde.ausfuehren(0, { w: "wasser", x: 170, z: 13, bis: 176 });
  offen = true;
  const vorSumme = summe(runde.bau);
  gastTippt({ w: "ball", x: 173, z: 12, bis: null });
  standSenden(); verarbeiten();
  pruefe(summe(spiegel.bau) === summe(runde.bau) && spiegel.offen.length === 0, "auch nach einem Widerspruch sind beide wieder gleich");
  pruefe(vorSumme !== summe(grund()), "(der Bau hat sich dabei tatsaechlich geaendert)");
  // Ein aelterer Stand ueberholt keinen neueren.
  const alt = spiegel.stand;
  pruefe(!spiegel.annehmen(alt - 1, 0, grund()) && summe(spiegel.bau) === summe(runde.bau), "ein alter Stand zaehlt nicht");
  // Befehle gehen nur durch, solange verbunden (sonst holt der Bau nach).
  const zaehler = post[0].length;
  geraete[1].sitzung.verbindung = "partner-weg";
  geraete[1].sitzung.bauSenden({ art: "zeiger", x: 1, z: 1, w: "ball", s: 10 });
  pruefe(post[0].length === zaehler, "ohne Verbindung schickt die Sitzung nichts vom Bau");
}

// --- 4b. ZU ZWEIT PROBIEREN "AB HIER" ---------------------------------------------------------
console.log("4b. Zu zweit probieren: die Fahne kommt bei beiden an");
{
  const post = [[], []], starts = [[], []];
  const packer = { packen: async (t) => new Uint8Array(deflateRawSync(Buffer.from(t))), entpacken: async (b) => inflateRawSync(Buffer.from(b)).toString("utf8") };
  const s = [0, 1].map((platz) => new Sitzung({
    platz, bau: "bau-1", name: 3 + platz, zahl: 7, senden: (n) => post[1 - platz].push(n),
    schliessen: () => {}, uhr: () => 0, startwert: () => 1, packer, levelPruefsumme: () => "0badf00d", naechstesLevel: () => null,
    melden: () => {}, spiel: { laufBeginnen: (st) => starts[platz].push(st), zurWahl: () => {}, ende: () => {}, emote: () => {}, geschafft: () => false, geaendert: () => {} },
  }));
  const zustellen = () => { for (let i = 0; i < 20; i++) for (const p of [0, 1]) while (post[p].length) s[p].empfangen(post[p].shift()); };
  s[0].partnerDa(); s[1].partnerDa(); zustellen();
  s[0].levelWaehlen("bauplan", 2); zustellen();
  pruefe(starts[0].at(-1)?.ab === 2 && starts[1].at(-1)?.ab === 2, `„Ab hier“: beide beginnen an Fahne 2 (Halter ${starts[0].at(-1)?.ab}, Gast ${starts[1].at(-1)?.ab})`);
  s[0].levelWaehlen("bauplan"); zustellen();
  pruefe(starts[0].at(-1)?.ab === undefined && starts[1].at(-1)?.ab === undefined && starts[1].length === 2,
    "„Von vorn“: beide beginnen am Start, der Start sieht aus wie bisher (ohne `ab`)");
}

// --- 5. DIE ZUSAGE AM ENTWURF ----------------------------------------------------------------
console.log("5. Die Zusage am Entwurf");
{
  const plan = LM.bauZuBauplan(grund(), TEILE), s = bauplanPruefsumme(plan);
  const mit = { pruefsumme: s, zusage: "b".repeat(32), name: 4, zahl: 7 };
  const e = entwurfMachen("test0001", "p1", 1, true, plan, undefined, { mit });
  const g = entwurfLesen(entwurfText(e));
  pruefe(g.ok && g.entwurf.mit?.zusage === mit.zusage && mitPasst(g.entwurf), "die Zusage liegt am Entwurf und passt");
  const anders = LM.bauZuBauplan(nach(LM.ballSetzen(grund(), 120, 12, TEILE)), TEILE);
  pruefe(!mitPasst({ ...e, bauplan: anders }), "nach einer Aenderung am Level passt sie nicht mehr");
  const kaputt = JSON.parse(entwurfText(e));
  kaputt.mit.zusage = "geheim";
  const g2 = entwurfLesen(JSON.stringify(kaputt));
  pruefe(g2.ok && !g2.entwurf.mit, "eine Zusage in falscher Form wird nicht gelesen (der Entwurf bleibt)");
  // Der Name vom Betreiber zur Zusage (ADR 0099, Nachtrag): mit Signatur gelesen, sonst weggelassen - die Zusage bleibt.
  const bname = { text: "Käpt'n Fehn", seit: 1_767_225_600_000, schluessel: 1, signatur: "A".repeat(86) };
  const g3 = entwurfLesen(entwurfText(entwurfMachen("test0001", "p1", 1, true, plan, undefined, { mit: { ...mit, bname } })));
  pruefe(g3.ok && g3.entwurf.mit?.bname?.text === bname.text && g3.entwurf.mit.bname.signatur === bname.signatur && mitPasst(g3.entwurf),
    "der Name vom Betreiber liegt mit Signatur an der Zusage");
  pruefe(g.ok && !("bname" in g.entwurf.mit), "ein Entwurf ohne ihn (auch ein aelterer) bleibt, wie er ist");
  for (const [was, b2] of [["ohne Signatur", { ...bname, signatur: null }], ["mit fremdem Feld", { ...bname, extra: 1 }],
    ["gegen die Namensregel", { ...bname, text: "<b>x</b>" }], ["als blosser Text", "Käpt'n Fehn"]]) {
    const k = JSON.parse(entwurfText(e)); k.mit.bname = b2;
    const g4 = entwurfLesen(JSON.stringify(k));
    pruefe(g4.ok && g4.entwurf.mit?.zusage === mit.zusage && !g4.entwurf.mit.bname, `ein Name ${was}: weggelassen, die Zusage bleibt`);
  }
}

console.log(rot ? `\n${rot} ROT` : "\nAlles gruen.");
process.exit(rot ? 1 : 0);
