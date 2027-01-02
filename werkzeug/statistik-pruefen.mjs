#!/usr/bin/env node
/**
 * ANONYME ZAEHLER UND RUECKFRAGENUMMER (ADR 0103) - ohne Browser.
 *
 *   node werkzeug/statistik-pruefen.mjs [--pg-draht]
 *   PGHOST=... PGUSER=... PGDATABASE=... ABGLEICH_DB_PASSWORT_DATEI=... node werkzeug/statistik-pruefen.mjs
 *
 *   1. Der Vorrat auf dem Geraet (logik/statistik.ts): zaehlen, Grenzen, Zwischenstand bauen,
 *      nach 14 Tagen weg, kaputter, aelterer (Fassung 1) oder neuerer Vorrat.
 *  1b. Zwischenstaende (ADR 0103, Nachtrag) gegen eine Nachbildung des Dienstes: Delta ohne
 *      Doppelzaehlung, Kennzeichen `erste` je Zelle, Senden waehrend Zaehlen, nicht angekommen
 *      (kein Netz, 429, 5xx, 400), Seite zu waehrend des Sendens, zweiter Tab, Tageswechsel,
 *      fuenf Deltas eines Geraets = ein Geraete-Tag, "Online" aus am selben Tag, Bremse.
 *   2. Die strenge Pruefung einer Meldung, Fassung 1 und 2: unbekannte Felder (etwa eine
 *      Profil-ID, eine Uhrzeit, eine Geraete-ID), unbekannte Level, Koop-Level allein, Tage aus
 *      der Zukunft oder zu alt, Zahlen ueber der Grenze, doppelte Level, Abschnitte ausserhalb
 *      des Levels, fehlende oder unpassende Kennzeichen.
 *   3. Die Rueckfragenummer (logik/rueckfrage.ts): neun Ziffern, Pruefziffer nach Damm erkennt
 *      jede einzelne falsche Ziffer und jeden Dreher, Eingabe mit Leerzeichen, Lesen des Teils.
 *   4. POST /statistik im Abgleich-Dienst (PGlite; mit --pg-draht ueber den Treiber pg; mit PG*
 *      gegen echtes Postgres in einem Schema mit Zufallsnamen, danach geloescht):
 *      addiert, zaehlt Meldungen je Zelle, verwirft Ungueltiges ganz, bremst je Verbindung,
 *      speichert weder IP noch Profil, nach 90 Tagen kein Tag mehr, ohne Profil und ohne Cookie.
 *   5. Wochensummen (ADR 0103, Nachtrag): ISO-Woche in JS und SQL gleich, Verdichten an der
 *      90-Tage-Grenze Tag fuer Tag (eine angebrochene Woche liegt halb in Tagen, halb in der Summe),
 *      Wiederholung ohne Doppelzaehlen, Abbruch ohne halbe Arbeit, zwei Laeufe zugleich, Loeschen
 *      nach zwei Jahren (104 Wochen).
 *   6. Fassung 2 im Dienst: `meldungen` nur mit `erste`, die Spielversion nur mit `erste` an der
 *      Meldung, Fassung 1 daneben, ungueltige Fassung 2 ganz verworfen.
 *   7. spiel/statistik-ablage.ts (ohne Browser nachgebaut) gegen den Dienst: Start, Tab weg,
 *      Seite zu, nach dem Level, Bremse, "Online" aus.
 *
 * Exit 0 gruen, 1 rot.
 */
import { randomBytes } from "node:crypto";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite, postgres, zielAusUmgebung } from "../server/datenbank.mjs";
import {
  abschnitteFuer, abschnittVon, LEER, meldungPruefen, paketFuer, STAT_GRENZEN, tagVon, vorratAufraeumen, vorratLesen, vorratSenden, vorratVergessen,
  vorratZaehlen, ZWISCHEN,
} from "../src/logik/statistik.ts";
import { dammZiffer, rueckfrageAus, rueckfrageEingabe, rueckfrageGilt, rueckfrageLesen, rueckfrageText } from "../src/logik/rueckfrage.ts";
import { statistikRegeln, STATISTIK_GRENZEN, verdichten, WOCHE_SQL } from "../server/statistik.mjs";
import { kalenderwoche, wocheVon, wochenAb } from "../src/logik/statistik.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";

let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);
const TAG = 86_400_000;
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const L0 = LEVEL_LISTE[0], K0 = KOOP_LEVEL[0];
const S0 = levelPruefsumme(L0.daten), SK = levelPruefsumme(K0.daten);
const BAU = "0.9.0-abcdef123456";
const jetzt0 = Date.parse("2027-01-10T12:00:00Z");

// --- 1. Vorrat --------------------------------------------------------------------------------
abschnitt("1. Der Vorrat auf dem Geraet");
const WO = { level: L0.name, teil: "allein", summe: S0 }, K_L0 = `${L0.name}|allein|${S0}`;
{
  const wo = WO;
  let v = LEER;
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "start" });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "tod", kachel: 23.7 });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "tod", kachel: 25 });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "start" });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "geschafft" });
  v = vorratZaehlen(v, jetzt0, BAU, { ...wo, teil: "zusammen" }, { art: "start" });
  const heute = tagVon(jetzt0);
  pruefe(gleich(v.tage[heute].level[K_L0], { a: 2, g: 1, t: { 2: 2 } }), "zwei Anlaeufe, einmal geschafft, zwei Tode im Abschnitt 2 (Kachel 20-29)");
  const p = paketFuer(v, heute);
  pruefe(p.meldung.v === 2 && p.meldung.erste === true && p.meldung.level.length === 2
    && gleich(p.meldung.level[0], { level: L0.name, teil: "allein", summe: S0, angefangen: 2, geschafft: 1, tode: [[2, 2, true]], erste: true }) && p.meldung.bau === BAU,
    "der Zwischenstand von heute (Fassung 2): je Level und Teil eine Zeile, nur Summen, beim ersten Mal ueberall `erste`");
  pruefe(gleich(Object.keys(p.meldung).sort(), ["bau", "erste", "level", "tag", "v"]) && !JSON.stringify(p.meldung).match(/profil|id"|name"|geheim|zeit|seit/i),
    "in der Meldung steht nichts ueber Profil, Geraet oder Uhrzeit, nur das Kennzeichen kommt dazu");
  pruefe(gleich(vorratLesen(JSON.stringify(v)), v), "der Vorrat kommt unveraendert aus dem Speicher zurueck");
  pruefe(vorratLesen("kaputt") === LEER && vorratLesen(JSON.stringify({ version: 99, tage: {} })) === null, "kaputt: leer; neuere Fassung: dieses Geraet zaehlt nicht");
  // Fassung 1 (aelterer Bau): alles darin ist noch nicht gemeldet.
  const alt = vorratLesen(JSON.stringify({ version: 1, tage: { [heute]: { bau: BAU, level: { [K_L0]: { a: 3, g: 1, t: { 4: 2 } } } } } }));
  pruefe(gleich(alt.tage[heute].level[K_L0], { a: 3, g: 1, t: { 4: 2 } }) && paketFuer(alt, heute).meldung.erste === true,
    "ein Vorrat der Fassung 1 (aelterer Bau) wird gelesen: alles noch nicht gemeldet, beim ersten Senden mit `erste`");
  pruefe(Object.keys(vorratAufraeumen(v, jetzt0 + 15 * TAG).tage).length === 0 && Object.keys(vorratAufraeumen(v, jetzt0 + 13 * TAG).tage).length === 1,
    "nicht angekommen: nach 14 Tagen weg, vorher nicht");
  let voll = LEER;
  for (let i = 0; i < 1005; i++) voll = vorratZaehlen(voll, jetzt0, BAU, wo, { art: "tod", kachel: 5 });
  for (let i = 0; i < 1005; i++) voll = vorratZaehlen(voll, jetzt0, BAU, wo, { art: "start" });
  pruefe(voll.tage[heute].level[K_L0].t[0] === STAT_GRENZEN.zahl && voll.tage[heute].level[K_L0].a === STAT_GRENZEN.zahl, "jede Zahl bleibt an ihrer Grenze stehen (1000)");
  let viele = LEER;
  for (let i = 0; i < 60; i++) viele = vorratZaehlen(viele, jetzt0, BAU, { level: `lv${i}`, teil: "allein", summe: S0 }, { art: "start" });
  pruefe(Object.keys(viele.tage[heute].level).length === STAT_GRENZEN.level, "hoechstens 50 Level je Tag");
  pruefe(vorratZaehlen(LEER, jetzt0, "Bau mit Leerzeichen", wo, { art: "start" }) === LEER && vorratZaehlen(LEER, jetzt0, BAU, { ...wo, level: "../x" }, { art: "start" }) === LEER,
    "falscher Bau oder Levelname: nichts gezaehlt");
  pruefe(abschnittVon(-3) === 0 && abschnittVon(9999) === STAT_GRENZEN.abschnitte - 1 && abschnitteFuer(434) === 44, "Abschnitte: Kachel / 10, begrenzt");
  // Im Ziel ohne Anlauf (Mitternacht): geschafft nie ueber angefangen, ueber den Tag gerechnet.
  const nacht = vorratZaehlen(LEER, jetzt0, BAU, wo, { art: "geschafft" });
  pruefe(paketFuer(nacht, heute) === null && paketFuer(vorratZaehlen(nacht, jetzt0, BAU, wo, { art: "start" }), heute).meldung.level[0].geschafft === 1,
    "nach Mitternacht im Ziel ohne Anlauf: nichts zu melden, bis ein Anlauf dazukommt");
}

// --- 1b. Zwischenstaende auf dem Geraet -------------------------------------------------------------
abschnitt("1b. Zwischenstaende: Delta, Kennzeichen, Senden waehrend Zaehlen, nicht angekommen");
/**
 * Ein Geraet mit eigenem Speicher und eine Nachbildung des Dienstes: prueft jede Meldung mit
 * meldungPruefen und addiert wie server/statistik.mjs (meldungen nur mit `erste`).
 */
const nachbildung = () => {
  const summen = new Map(), eingang = [];
  return {
    summen, eingang,
    annehmen(m, jetzt) {
      const g = meldungPruefen(m, statistikRegeln(jetzt));
      if (!g) return 400;
      eingang.push(m);
      const plus = (k, felder) => { const z = summen.get(k) ?? {}; for (const [f, n] of Object.entries(felder)) z[f] = (z[f] ?? 0) + n; summen.set(k, z); };
      for (const l of g.level) {
        plus(`L|${g.tag}|${l.level}|${l.teil}`, { angefangen: l.angefangen, geschafft: l.geschafft, meldungen: l.erste ? 1 : 0 });
        for (const [ab, n, e] of l.tode) plus(`T|${g.tag}|${l.level}|${l.teil}|${ab}`, { anzahl: n, meldungen: e ? 1 : 0 });
      }
      if (g.erste) plus(`B|${g.tag}|${g.bau}`, { meldungen: 1 });
      return 200;
    },
  };
};
const geraet = (dienst, uhr) => {
  let speicher = null;
  const g = {
    antwort: () => 200,
    waehrend: null,
    weg: {
      lesen: () => vorratLesen(speicher),
      schreiben: (v) => { speicher = JSON.stringify(v); },
      jetzt: () => uhr.t,
      schicken: async (m) => {
        if (g.waehrend) { const w = g.waehrend; g.waehrend = null; await w(); }
        const a = g.antwort(m);
        if (a === "ankommen, aber Antwort weg") { dienst.annehmen(m, uhr.t); return 0; }
        return a === 200 ? dienst.annehmen(m, uhr.t) : a;
      },
    },
    zaehlen(was, wo = WO) { g.weg.schreiben(vorratZaehlen(g.weg.lesen(), uhr.t, BAU, wo, was)); },
    senden: () => vorratSenden(g.weg),
    vorrat: () => g.weg.lesen(),
    roh: () => speicher,
    setzen: (text) => { speicher = text; },
  };
  return g;
};
{
  const uhr = { t: jetzt0 }, dienst = nachbildung(), a = geraet(dienst, uhr), heute = tagVon(jetzt0);
  const L = () => dienst.summen.get(`L|${heute}|${L0.name}|allein`) ?? {};
  const T = (ab) => dienst.summen.get(`T|${heute}|${L0.name}|allein|${ab}`) ?? {};
  a.zaehlen({ art: "start" }); a.zaehlen({ art: "tod", kachel: 12 });
  let e = await a.senden();
  pruefe(e.gesendet === 1 && gleich(L(), { angefangen: 1, geschafft: 0, meldungen: 1 }) && gleich(T(1), { anzahl: 1, meldungen: 1 }),
    "der erste Zwischenstand: 1 Anlauf, 1 Aus, die Zelle zaehlt als ein Geraete-Tag");
  pruefe(gleich(a.vorrat().tage[heute].level[K_L0], { a: 0, g: 0, t: {}, sa: 1, m: 1, mt: [1] }) && a.vorrat().tage[heute].m === 1,
    "auf dem Geraet: abgezogen, gemerkt als gemeldet (Zelle und Abschnitt), keine Zahl doppelt");
  e = await a.senden();
  pruefe(e.gesendet === 0 && e.ergebnis === "fertig" && dienst.eingang.length === 1, "nichts Neues: keine Meldung");
  a.zaehlen({ art: "start" }); a.zaehlen({ art: "geschafft" }); a.zaehlen({ art: "tod", kachel: 14 }); a.zaehlen({ art: "tod", kachel: 33 });
  uhr.t += 5 * 60_000;
  await a.senden();
  const zweite = dienst.eingang.at(-1);
  pruefe(zweite.erste === false && gleich(zweite.level, [{ level: L0.name, teil: "allein", summe: S0, angefangen: 1, geschafft: 1, tode: [[1, 1, false], [3, 1, true]], erste: false }]),
    "der zweite Zwischenstand traegt nur das Neue (Delta), `erste` nur am neuen Abschnitt 3");
  pruefe(gleich(L(), { angefangen: 2, geschafft: 1, meldungen: 1 }) && gleich(T(1), { anzahl: 2, meldungen: 1 }) && gleich(T(3), { anzahl: 1, meldungen: 1 })
    && gleich(dienst.summen.get(`B|${heute}|${BAU}`), { meldungen: 1 }), "im Dienst: Summen wie auf dem Geraet, jede Zelle und die Spielversion ein Geraete-Tag");

  // Senden waehrend Zaehlen: Was waehrend des Wartens auf die Antwort gezaehlt wird, bleibt erhalten.
  a.zaehlen({ art: "start" });
  a.waehrend = async () => { a.zaehlen({ art: "start" }); a.zaehlen({ art: "tod", kachel: 15 }); };
  const vorZwei = dienst.eingang.length;
  uhr.t += 5 * 60_000;
  e = await a.senden();
  const [m1, m2] = dienst.eingang.slice(vorZwei);
  pruefe(e.gesendet === 2 && m1.level[0].angefangen === 1 && m1.level[0].tode.length === 0 && m2.level[0].angefangen === 1 && gleich(m2.level[0].tode, [[1, 1, false]]),
    "waehrend des Sendens gezaehlt (1 Anlauf, 1 Aus): nicht mit abgezogen, geht gleich danach als eigenes Delta hinaus");
  pruefe(gleich(L(), { angefangen: 4, geschafft: 1, meldungen: 1 }) && gleich(T(1), { anzahl: 3, meldungen: 1 })
    && gleich(a.vorrat().tage[heute].level[K_L0], { a: 0, g: 0, t: {}, sa: 4, sg: 1, m: 1, mt: [1, 3] }),
    "danach: 4 Anlaeufe, 3 Aus im Abschnitt 1, auf dem Geraet nichts offen - nichts verloren, nichts doppelt");

  // Nicht angekommen: nichts abgezogen, das naechste Delta traegt alles mit.
  let offen = 0;
  for (const [status, name] of [[0, "kein Netz"], [429, "gebremst (429)"], [503, "Dienst weg (503)"]]) {
    a.zaehlen({ art: "start" });
    offen++;
    a.antwort = () => status;
    uhr.t += 5 * 60_000;
    const x = await a.senden();
    pruefe(x.ergebnis === "warten" && x.status === status && a.vorrat().tage[heute].level[K_L0].a === offen && !a.vorrat().unterwegs, `${name}: nichts abgezogen (${offen} offen), nichts unterwegs`);
    a.antwort = () => 200;
  }
  a.zaehlen({ art: "start" });
  const vorNetz = dienst.eingang.length;
  await a.senden();
  pruefe(L().angefangen === 8 && L().meldungen === 1 && dienst.eingang.length === vorNetz + 1, "danach kommt alles in einer Meldung an: 4 dazu, 8 Anlaeufe, weiter ein Geraete-Tag");

  // Seite zu waehrend des Sendens: Die Meldung ist (keepalive) beim Dienst, die Antwort kommt nie an.
  a.zaehlen({ art: "start" });
  const vorher = a.roh(), normal = a.weg.schicken;
  let haengt;
  a.weg.schicken = (m) => { dienst.annehmen(m, uhr.t); return new Promise((r) => { haengt = r; }); };
  const erster = a.senden();
  await new Promise((r) => setTimeout(r, 10));
  a.weg.schicken = normal;
  const zu = a.roh();
  pruefe(zu !== vorher && vorratLesen(zu).unterwegs?.level[K_L0]?.a === 1 && L().angefangen === 9, "Seite zu waehrend des Sendens: beim Dienst angekommen, auf dem Geraet als unterwegs vermerkt");
  // Ein zweiter Lauf (anderer Tab, derselbe Speicher), solange die Meldung frisch ist: sendet nicht.
  const bx = await a.senden();
  pruefe(bx.ergebnis === "besetzt" && bx.gesendet === 0, "solange eine Meldung frisch unterwegs ist, sendet kein zweiter Lauf (anderer Tab)");
  uhr.t += ZWISCHEN.unterwegsMs;
  a.zaehlen({ art: "start" });
  await a.senden();
  pruefe(L().angefangen === 10 && L().meldungen === 1, "naechster Lauf nach einer Minute: die haengende Meldung gilt als angekommen, nur das Neue geht hinaus (10, nicht 11)");
  const davor = a.roh();
  haengt(200);
  await erster;
  pruefe(a.roh() === davor && L().angefangen === 10, "kommt die Antwort doch noch, aendert sie nichts mehr");

  // Ein Lauf, der abbricht, weil der Dienst die Meldung verwirft (400): nichts doppelt, die Kennzeichen bleiben offen.
  const c = geraet(dienst, uhr), morgen = jetzt0 + TAG;
  uhr.t = morgen;
  c.zaehlen({ art: "start" });
  c.antwort = () => 400;
  await c.senden();
  pruefe(Object.keys(c.vorrat().tage[tagVon(morgen)].level[K_L0]).join() === "a,g,t,sa" && c.vorrat().tage[tagVon(morgen)].level[K_L0].a === 0,
    "400 (nie annehmbar): abgezogen, aber nicht als gemeldet gemerkt");
  c.antwort = () => 200;
  c.zaehlen({ art: "start" });
  await c.senden();
  pruefe(dienst.eingang.at(-1).erste === true && dienst.eingang.at(-1).level[0].erste === true, "danach traegt die naechste Meldung wieder `erste`");
}
{
  // Tageswechsel: Der Rest von gestern geht als letztes Delta, danach ist der Tag weg; heute zaehlt neu.
  const uhr = { t: Date.parse("2027-01-10T23:58:00Z") }, dienst = nachbildung(), a = geraet(dienst, uhr);
  a.zaehlen({ art: "start" });
  await a.senden();
  a.zaehlen({ art: "geschafft" });
  uhr.t = Date.parse("2027-01-11T00:03:00Z");
  a.zaehlen({ art: "start" });
  a.antwort = () => 0;
  await a.senden();
  a.antwort = () => 200;
  uhr.t += 5 * 60_000;
  await a.senden();
  const gestern = dienst.summen.get(`L|2027-01-10|${L0.name}|allein`), heute = dienst.summen.get(`L|2027-01-11|${L0.name}|allein`);
  pruefe(gleich(gestern, { angefangen: 1, geschafft: 1, meldungen: 1 }) && gleich(heute, { angefangen: 1, geschafft: 0, meldungen: 1 })
    && gleich(Object.keys(a.vorrat().tage), ["2027-01-11"]), "ueber Mitternacht: gestern vollstaendig (1 Anlauf, im Ziel), dann weg; heute ein neuer Geraete-Tag");
  pruefe(dienst.eingang.map((m) => m.tag).join() === "2027-01-10,2027-01-10,2027-01-11", "abgeschlossene Tage zuerst, dann heute");
}
{
  // KENNZEICHEN UND SCHWELLE: Ein Kind, das den ganzen Tag spielt, bleibt ein Geraete-Tag.
  const uhr = { t: jetzt0 }, dienst = nachbildung(), a = geraet(dienst, uhr), heute = tagVon(jetzt0);
  for (let i = 0; i < 5; i++) { a.zaehlen({ art: "start" }); a.zaehlen({ art: "tod", kachel: 12 }); uhr.t += 5 * 60_000; await a.senden(); }
  const L = dienst.summen.get(`L|${heute}|${L0.name}|allein`), T1 = dienst.summen.get(`T|${heute}|${L0.name}|allein|1`);
  pruefe(dienst.eingang.length === 5 && L.meldungen === 1 && T1.meldungen === 1 && dienst.summen.get(`B|${heute}|${BAU}`).meldungen === 1 && L.angefangen === 5,
    "fuenf Zwischenstaende eines Geraets: 5 Anlaeufe, aber nur 1 Geraete-Tag je Zelle (bleibt unter der Schwelle 5)");
  // "Online" aus, nachdem heute schon gemeldet war: bis Mitternacht zaehlt das Geraet nicht mehr.
  const rest = vorratVergessen(a.vorrat(), uhr.t);
  a.setzen(JSON.stringify(rest));
  a.zaehlen({ art: "start" });
  pruefe(gleich(rest, { version: 2, tage: {}, ruhe: heute }) && Object.keys(a.vorrat().tage).length === 0, "Online aus und wieder an am selben Tag: nur das Datum bleibt, heute zaehlt nichts mehr (kein zweiter Geraete-Tag)");
  uhr.t += TAG;
  a.zaehlen({ art: "start" });
  pruefe(a.vorrat().ruhe === undefined || Object.keys(a.vorrat().tage).length === 1, "am naechsten Tag zaehlt es wieder");
  pruefe(vorratVergessen(vorratZaehlen(LEER, uhr.t, BAU, WO, { art: "start" }), uhr.t) === null, "Online aus ohne Meldung heute: gar nichts bleibt");
}
pruefe(STATISTIK_GRENZEN.jeVerbindung === 60 && 3600_000 / ZWISCHEN.mindestensMs + 3600_000 / ZWISCHEN.abstandMs + STAT_GRENZEN.tageZurueck + 2 <= STATISTIK_GRENZEN.jeVerbindung,
  `Bremse 60 je Stunde: reicht fuer das Aeusserste eines Geraets (${3600_000 / ZWISCHEN.mindestensMs} nach Leveln, ${3600_000 / ZWISCHEN.abstandMs} im Takt, 14 alte Tage, Start und Verlassen)`);

// --- 2. Pruefung im Dienst ------------------------------------------------------------------------
abschnitt("2. Eine Meldung streng pruefen");
{
  const regeln = statistikRegeln(jetzt0);
  const gut = { v: 1, tag: tagVon(jetzt0 - TAG), bau: BAU, level: [{ level: L0.name, teil: "allein", summe: S0, angefangen: 3, geschafft: 1, tode: [[0, 2], [4, 1]] }] };
  pruefe(gleich(meldungPruefen(gut, regeln), { v: 2, tag: gut.tag, bau: BAU, erste: true, level: [{ ...gut.level[0], tode: [[0, 2, true], [4, 1, true]], erste: true }] }),
    "Fassung 1 (aeltere Baue) kommt weiter durch, als Fassung 2 mit `erste` ueberall (ein ganzer Tag ist ein Geraete-Tag)");
  const mit = (f, basis = gut) => { const x = structuredClone(basis); f(x); return meldungPruefen(x, regeln); };
  const falsch = {
    "mit Profil-ID": (x) => { x.profil = "abc"; },
    "mit Feld im Level": (x) => { x.level[0].wer = "abc"; },
    "unbekanntes Level": (x) => { x.level[0].level = "gibtsnicht"; },
    "Koop-Level allein": (x) => { x.level[0] = { ...x.level[0], level: K0.name, summe: SK }; },
    "Tag aus der Zukunft": (x) => { x.tag = tagVon(jetzt0 + TAG); },
    "Tag aelter als 14 Tage": (x) => { x.tag = tagVon(jetzt0 - 15 * TAG); },
    "kein Tag": (x) => { x.tag = "2027-02-30"; },
    "geschafft ueber angefangen": (x) => { x.level[0].geschafft = 4; },
    "Zahl ueber 1000": (x) => { x.level[0].angefangen = 1001; },
    "Kommazahl": (x) => { x.level[0].angefangen = 1.5; },
    "Abschnitt doppelt": (x) => { x.level[0].tode = [[1, 1], [1, 1]]; },
    "Abschnitt hinter dem Level": (x) => { x.level[0].tode = [[abschnitteFuer(L0.daten.LEVEL_BREITE), 1]]; },
    "Tod mit Anzahl 0": (x) => { x.level[0].tode = [[1, 0]]; },
    "Level doppelt": (x) => { x.level.push({ ...x.level[0] }); },
    "leeres Level": (x) => { x.level[0] = { ...x.level[0], angefangen: 0, geschafft: 0, tode: [] }; },
    "keine Level": (x) => { x.level = []; },
    "Fassung 3": (x) => { x.v = 3; },
    "Fassung 1 mit Kennzeichen": (x) => { x.erste = true; },
    "Fassung 1 mit Kennzeichen am Level": (x) => { x.level[0].erste = true; },
    "Fassung 1 mit Kennzeichen am Abschnitt": (x) => { x.level[0].tode = [[0, 2, true]]; },
    "Bau mit Grossbuchstaben und Leerzeichen": (x) => { x.bau = "Mein Bau"; },
  };
  for (const [name, f] of Object.entries(falsch)) if (mit(f) !== null) pruefe(false, `Fassung 1, ${name}: muss abgelehnt werden`);
  pruefe(true, `Fassung 1 abgelehnt: ${Object.keys(falsch).join(", ")}`);

  const gut2 = { v: 2, tag: tagVon(jetzt0), bau: BAU, erste: false, level: [{ level: L0.name, teil: "allein", summe: S0, angefangen: 0, geschafft: 1, tode: [[0, 2, false], [4, 1, true]], erste: false }] };
  pruefe(gleich(meldungPruefen(gut2, regeln), gut2), "Fassung 2 (Delta von heute): kommt unveraendert durch, auch geschafft ohne Anlauf (der kam frueher)");
  const erste2 = { ...gut2, erste: true, level: [{ ...gut2.level[0], angefangen: 1, tode: [[0, 2, true]], erste: true }] };
  pruefe(gleich(meldungPruefen(erste2, regeln), erste2), "Fassung 2, erste Meldung des Tages: ueberall `erste`");
  const falsch2 = {
    "ohne Kennzeichen": (x) => { delete x.erste; },
    "ohne Kennzeichen am Level": (x) => { delete x.level[0].erste; },
    "Kennzeichen als Zahl": (x) => { x.erste = 1; },
    "Kennzeichen am Level als Text": (x) => { x.level[0].erste = "ja"; },
    "Abschnitt ohne Kennzeichen": (x) => { x.level[0].tode = [[0, 2]]; },
    "Kennzeichen am Abschnitt als Zahl": (x) => { x.level[0].tode = [[0, 2, 1]]; },
    "Abschnitt mit viertem Wert": (x) => { x.level[0].tode = [[0, 2, true, 5]]; },
    "mit Uhrzeit": (x) => { x.zeit = 1736500000000; },
    "mit Uhrzeit am Level": (x) => { x.level[0].seit = 1736500000000; },
    "mit Geraete-ID": (x) => { x.geraet = "a1b2c3"; },
    "mit laufender Nummer": (x) => { x.nr = 4; },
    "mit Profil-ID": (x) => { x.profil = "k3x9q2m7a0bc"; },
    "erste Meldung des Tages, Level nicht erste": (x) => { x.erste = true; },
    "Level erste, Abschnitt nicht erste": (x) => { x.level[0].erste = true; },
    "nichts darin": (x) => { x.level[0] = { ...x.level[0], angefangen: 0, geschafft: 0, tode: [] }; },
    "Zahl ueber 1000": (x) => { x.level[0].geschafft = 1001; },
    "Tag aus der Zukunft": (x) => { x.tag = tagVon(jetzt0 + TAG); },
    "unbekanntes Level": (x) => { x.level[0].level = "gibtsnicht"; },
    "Level doppelt": (x) => { x.level.push({ ...x.level[0] }); },
  };
  for (const [name, f] of Object.entries(falsch2)) if (mit(f, gut2) !== null) pruefe(false, `Fassung 2, ${name}: muss abgelehnt werden`);
  pruefe(true, `Fassung 2 abgelehnt (${Object.keys(falsch2).length}): ${Object.keys(falsch2).join(", ")}`);
  const koop = { ...gut, level: [{ level: K0.name, teil: "zusammen", summe: SK, angefangen: 1, geschafft: 1, tode: [] }] };
  pruefe(meldungPruefen(koop, regeln) !== null, "Koop-Level zu zweit: erlaubt");
  const alteFassung = { ...gut, level: [{ ...gut.level[0], summe: "00000000", tode: [[150, 1]] }] };
  pruefe(meldungPruefen(alteFassung, regeln) !== null, "eine aeltere Fassung des Levels (anderer Bau): nur die allgemeine Grenze der Abschnitte");
}

// --- 3. Rueckfragenummer ------------------------------------------------------------------------
abschnitt("3. Rueckfragenummer");
{
  const r = rueckfrageAus(48_291_730, 5);
  pruefe(r.nummer.length === 9 && r.nummer.startsWith("48291730") && rueckfrageGilt(r.nummer) && r.geaendert === 5, `neun Ziffern mit Pruefziffer (${r.nummer})`);
  pruefe(rueckfrageText(r.nummer) === `${r.nummer.slice(0, 3)} ${r.nummer.slice(3, 6)} ${r.nummer.slice(6)}`, "zum Vorlesen in drei Gruppen");
  let einzeln = 0, dreher = 0, proben = 0;
  for (let i = 0; i < 300; i++) {
    const n = rueckfrageAus(Math.floor(Math.random() * 1e8), 0).nummer;
    for (let s = 0; s < 9; s++) for (let d = 0; d < 10; d++) {
      if (String(d) === n[s]) continue;
      proben++;
      if (rueckfrageGilt(n.slice(0, s) + d + n.slice(s + 1))) einzeln++;
    }
    for (let s = 0; s < 8; s++) if (n[s] !== n[s + 1] && rueckfrageGilt(n.slice(0, s) + n[s + 1] + n[s] + n.slice(s + 2))) dreher++;
  }
  pruefe(einzeln === 0 && dreher === 0, `jede einzelne falsche Ziffer und jeder Dreher faellt auf (${proben} Proben)`);
  pruefe(rueckfrageEingabe(` ${rueckfrageText(r.nummer)} `) === r.nummer && rueckfrageEingabe(r.nummer.replace(/(\d{3})(\d{3})/, "$1-$2-")) === r.nummer,
    "Eingabe mit Leerzeichen oder Bindestrichen");
  pruefe(rueckfrageEingabe("12345") === null && rueckfrageEingabe("1234567890") === null && rueckfrageEingabe(12) === null, "zu kurz, zu lang, keine Zeichenkette: null");
  const daneben = r.nummer.slice(0, 8) + String((Number(r.nummer[8]) + 1) % 10);
  pruefe(rueckfrageEingabe(daneben) === "falsch", "falsche Pruefziffer: 'falsch'");
  pruefe(dammZiffer("572") === 4, "Damm nach dem bekannten Beispiel (572 -> 4)");
  pruefe(gleich(rueckfrageLesen(r), r) && rueckfrageLesen({ ...r, nummer: daneben }) === null && rueckfrageLesen({ ...r, version: 9 }) === null && rueckfrageLesen(null) === null,
    "den Teil lesen: gueltig ja, falsche Pruefziffer, neuere Fassung oder nichts: null");
  const a = new Set();
  for (let i = 0; i < 1000; i++) a.add(rueckfrageAus(Math.floor(Math.random() * 1e8), 0).nummer);
  pruefe(a.size > 990, "1000 zufaellige Nummern sind (fast) alle verschieden");
}

// --- 4. Der Weg im Dienst -----------------------------------------------------------------------
abschnitt("4. POST /statistik im Abgleich-Dienst");
{
  let db, ende = async () => {};
  if (process.argv.includes("--pg-draht")) {
    const { PGlite } = await import("../server/node_modules/@electric-sql/pglite/dist/index.js");
    const { PGLiteSocketServer } = await import("../server/node_modules/@electric-sql/pglite-socket/dist/index.js");
    const roh = await PGlite.create();
    const draht = new PGLiteSocketServer({ db: roh, port: 0, host: "127.0.0.1" });
    await draht.start();
    db = await postgres(`postgres://postgres@${draht.getServerConn()}/postgres`, { verbindungen: 1 });
    ende = async () => { await db.ende?.(); await draht.stop(); await roh.close(); };
    console.log("  (Treiber pg ueber den Draht)");
  } else if (zielAusUmgebung() !== null) {
    // Echtes Postgres wie in dienst-pruefen: eigenes Schema mit Zufallsnamen, danach weg.
    const schema = `statistik_pruefen_${randomBytes(4).toString("hex")}`;
    const verwaltung = await postgres(zielAusUmgebung(), { verbindungen: 1 });
    await verwaltung.abfrage(`CREATE SCHEMA ${schema}`);
    db = await postgres(zielAusUmgebung(), { schema });
    ende = async () => { await db.schliessen?.(); await verwaltung.abfrage(`DROP SCHEMA ${schema} CASCADE`); await verwaltung.schliessen(); };
    console.log(`  (Postgres, Schema ${schema})`);
  } else {
    db = await pglite();
  }
  let jetzt = jetzt0;
  const uhr = () => jetzt;
  const d = await dienstStarten({ port: 0, datenbank: db, uhr, proxy: "127.0.0.1", statistikGrenzen: { jeVerbindung: 5 } });
  const schicken = async (koerper, { ip = "10.1.2.3", art = "text/plain;charset=UTF-8", roh = null } = {}) => {
    const r = await fetch(`${d.adresse}/statistik`, { method: "POST", headers: { "content-type": art, "x-forwarded-for": ip }, body: roh ?? JSON.stringify(koerper) });
    return { status: r.status, daten: await r.json().catch(() => ({})) };
  };
  const tag = tagVon(jetzt - TAG);
  const meldung = (angefangen, tode) => ({ v: 1, tag, bau: BAU, level: [{ level: L0.name, teil: "allein", summe: S0, angefangen, geschafft: 1, tode }] });
  let r = await schicken(meldung(3, [[2, 4]]));
  pruefe(r.status === 200 && r.daten.ok, "eine Meldung als text/plain (ohne CORS-Vorabfrage): 200");
  r = await schicken(meldung(2, [[2, 1], [7, 1]]));
  const lv = (await db.abfrage("SELECT * FROM stat_level")).rows, td = (await db.abfrage("SELECT * FROM stat_tod ORDER BY abschnitt")).rows;
  const bau = (await db.abfrage("SELECT * FROM stat_bau")).rows;
  pruefe(lv.length === 1 && lv[0].angefangen === 5 && lv[0].geschafft === 2 && lv[0].meldungen === 2, "addiert: 5 angefangen, 2 geschafft, 2 Meldungen");
  pruefe(td.length === 2 && td[0].anzahl === 5 && td[0].meldungen === 2 && td[1].anzahl === 1 && td[1].meldungen === 1, "Tode je Abschnitt mit Zahl der Meldungen je Zelle");
  pruefe(bau.length === 1 && bau[0].meldungen === 2 && bau[0].bau === BAU, "Spielversion je Tag");
  const spalten = (await db.abfrage("SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name IN ('stat_level', 'stat_tod', 'stat_bau')")).rows.map((z) => z.column_name);
  pruefe(!spalten.some((s) => /profil|ip|geraet|zeit|geheim/.test(s)), `keine Spalte fuer Profil, IP, Geraet oder Zeitpunkt (${[...new Set(spalten)].join(", ")})`);
  const alles = JSON.stringify([lv, td, bau]);
  pruefe(!alles.includes("10.1.2.3"), "die IP steht nirgends");
  r = await schicken({ ...meldung(1, []), profil: "k3x9q2m7a0bc" });
  pruefe(r.status === 400 && (await db.abfrage("SELECT sum(meldungen)::int AS n FROM stat_level")).rows[0].n === 2, "mit Profil-ID: 400, nichts gezaehlt");
  r = await schicken({ ...meldung(1, []), level: [...meldung(1, []).level, { level: "gibtsnicht", teil: "allein", summe: S0, angefangen: 1, geschafft: 0, tode: [] }] });
  pruefe(r.status === 400 && (await db.abfrage("SELECT sum(meldungen)::int AS n FROM stat_level")).rows[0].n === 2, "ein ungueltiges Level verwirft die ganze Meldung");
  r = await schicken(null, { roh: "x".repeat(STAT_GRENZEN.bytes + 10) });
  pruefe(r.status === 413, "groesser als 16 KB: 413");
  r = await schicken(null, { roh: "kein json" });
  pruefe(r.status === 400, "kein JSON: 400");
  // Bremse je Verbindung: 5 je Stunde (in der Pruefung). Gezaehlt sind vier (zwei gute, zwei ungueltige; 413 und
  // kaputtes JSON kommen gar nicht bis zur Meldung), die fuenfte geht noch, die sechste nicht.
  const fuenfte = await schicken(meldung(1, []));
  r = await schicken(meldung(1, []));
  const andere = await schicken(meldung(1, []), { ip: "10.9.9.9" });
  pruefe(fuenfte.status === 200 && r.status === 429 && andere.status === 200, "mehr als 5 Meldungen je Stunde von einer Verbindung: 429; eine andere kommt durch");
  jetzt += 3600_000 + 1000;
  pruefe((await schicken(meldung(1, []))).status === 200, "eine Stunde spaeter wieder");
  // 90 Tage: alte Zeilen gehen beim naechsten Aufraeumen weg.
  await db.abfrage("INSERT INTO stat_level VALUES ($1, $2, 'allein', $3, 1, 1, 1)", [tagVon(jetzt - 91 * TAG), L0.name, S0]);
  await db.abfrage("INSERT INTO stat_tod VALUES ($1, $2, 'allein', $3, 1, 1, 1)", [tagVon(jetzt - 91 * TAG), L0.name, S0]);
  await db.abfrage("INSERT INTO stat_bau VALUES ($1, 'x', 1)", [tagVon(jetzt - 89 * TAG)]);
  jetzt += 3600_000 + 1000;
  await schicken(meldung(1, []), { ip: "10.7.7.7" });
  const alt = (await db.abfrage("SELECT count(*)::int AS n FROM stat_level WHERE tag < $1", [tagVon(jetzt - 90 * TAG)])).rows[0].n
    + (await db.abfrage("SELECT count(*)::int AS n FROM stat_tod WHERE tag < $1", [tagVon(jetzt - 90 * TAG)])).rows[0].n;
  const jung = (await db.abfrage("SELECT count(*)::int AS n FROM stat_bau WHERE bau = 'x'")).rows[0].n;
  const verdichtet = (await db.abfrage("SELECT sum(meldungen)::int AS n FROM stat_level_woche WHERE woche = $1", [wocheVon(tagVon(jetzt0 + 2 * 3600_000 - 91 * TAG))])).rows[0].n;
  pruefe(alt === 0 && jung === 1 && verdichtet === 1, "nach 90 Tagen kein Tag mehr: in die Wochensumme verdichtet, juengere bleiben");
  r = await fetch(`${d.adresse}/statistik`, { method: "GET" });
  pruefe(r.status === 404, "lesen ueber den Dienst: gibt es nicht (keine Ausfuhr)");

  // --- 5. Wochensummen ----------------------------------------------------------------------
  abschnitt("5. Wochensummen: verdichten nach 90 Tagen, loeschen nach zwei Jahren");
  pruefe(wocheVon("2027-01-10") === "2027-01-04" && wocheVon("2027-01-04") === "2027-01-04" && wocheVon("2026-12-31") === "2026-12-28",
    "ISO-Woche: Sonntag und Montag gehoeren zum Montag davor, Silvester in die Woche ab dem 28.");
  pruefe(gleich(kalenderwoche("2026-12-28"), { jahr: 2026, kw: 53 }) && gleich(kalenderwoche("2027-01-04"), { jahr: 2027, kw: 1 })
    && gleich(kalenderwoche("2024-12-30"), { jahr: 2025, kw: 1 }), "Kalenderwoche nach ISO 8601 (KW 53/2026, KW 1/2027, der 30.12.2024 in KW 1/2025)");
  {
    const tage = Array.from({ length: 800 }, (_, i) => tagVon(Date.parse("2025-06-01T00:00:00Z") + i * TAG));
    const sql = (await db.abfrage(`SELECT t, ${WOCHE_SQL("t")} AS w FROM unnest($1::text[]) AS t`, [tage])).rows;
    pruefe(sql.length === 800 && sql.every((z) => z.w === wocheVon(z.t)), "die Woche in SQL ist dieselbe wie im Spielcode (800 Tage, zwei Jahreswechsel)");
  }
  const leeren = async () => { for (const t of ["stat_level", "stat_tod", "stat_bau", "stat_level_woche", "stat_tod_woche", "stat_bau_woche"]) await db.abfrage(`DELETE FROM ${t}`); };
  const tagEinfuegen = async (tag, bau = BAU) => {
    await db.abfrage("INSERT INTO stat_level VALUES ($1, $2, 'allein', $3, 2, 1, 1)", [tag, L0.name, S0]);
    await db.abfrage("INSERT INTO stat_tod VALUES ($1, $2, 'allein', $3, 4, 3, 1)", [tag, L0.name, S0]);
    await db.abfrage("INSERT INTO stat_bau VALUES ($1, $2, 1)", [tag, bau]);
  };
  const woche = async (w) => {
    const lv = (await db.abfrage("SELECT angefangen, geschafft, meldungen FROM stat_level_woche WHERE woche = $1", [w])).rows[0] ?? null;
    const tod = (await db.abfrage("SELECT anzahl, meldungen FROM stat_tod_woche WHERE woche = $1", [w])).rows[0] ?? null;
    const bw = (await db.abfrage("SELECT meldungen FROM stat_bau_woche WHERE woche = $1", [w])).rows[0] ?? null;
    return { lv, tod, bau: bw };
  };
  const tageIn = async (von, bis) => Number((await db.abfrage("SELECT count(*) AS n FROM stat_level WHERE tag >= $1 AND tag <= $2", [von, bis])).rows[0].n);
  const lauf = (zeit) => verdichten(db, { grenze: tagVon(zeit - STATISTIK_GRENZEN.aufbewahrenTage * TAG), wochenGrenze: wochenAb(zeit, STATISTIK_GRENZEN.aufbewahrenWochen) });

  // Donnerstag, 14.01.2027: die Grenze ist Freitag, 16.10.2026, mitten in der Woche ab Montag, 12.10.2026.
  await leeren();
  let zeit = Date.parse("2027-01-14T12:00:00Z");
  const W = "2026-10-12", wTage = Array.from({ length: 7 }, (_, i) => tagVon(Date.parse(`${W}T00:00:00Z`) + i * TAG));
  for (const t of wTage) await tagEinfuegen(t);
  pruefe(tagVon(zeit - 90 * TAG) === "2026-10-16" && wocheVon("2026-10-16") === W, "Ausgangslage: die 90-Tage-Grenze faellt auf einen Freitag");
  await lauf(zeit);
  let w = await woche(W);
  pruefe(w.lv?.meldungen === 4 && w.lv.angefangen === 8 && w.lv.geschafft === 4 && w.tod?.anzahl === 12 && w.tod.meldungen === 4 && w.bau?.meldungen === 4
    && await tageIn(W, "2026-10-15") === 0 && await tageIn("2026-10-16", "2026-10-18") === 3,
    "an der Grenze: Montag bis Donnerstag in der Wochensumme (4 Meldungen), Freitag bis Sonntag bleiben Tage");
  await lauf(zeit);
  w = await woche(W);
  pruefe(w.lv.meldungen === 4 && w.tod.anzahl === 12 && w.bau.meldungen === 4 && await tageIn(W, "2026-10-18") === 3, "ein zweiter Lauf zaehlt nichts doppelt");
  // Einen Tag spaeter, ueber den Dienst (aufraeumen laeuft hoechstens stuendlich beim Schreiben).
  zeit += TAG;
  jetzt = zeit;
  r = await schicken(meldung(1, []), { ip: "10.5.5.1" });
  w = await woche(W);
  pruefe(r.status === 200 && w.lv.meldungen === 5 && w.lv.angefangen === 10 && await tageIn(W, "2026-10-18") === 2,
    "einen Tag spaeter (ueber den Dienst): der Freitag kommt dazu, 5 Meldungen, zwei Tage bleiben");
  zeit += 3 * TAG;
  await lauf(zeit);
  w = await woche(W);
  pruefe(w.lv.meldungen === 7 && w.lv.angefangen === 14 && w.tod.anzahl === 21 && w.bau.meldungen === 7 && await tageIn(W, "2026-10-18") === 0,
    "die Woche ganz hinter der Grenze: alle sieben Tage in einer Summe, kein Tag verloren");
  pruefe(!(await db.abfrage("SELECT tag FROM stat_level WHERE tag < $1 UNION ALL SELECT tag FROM stat_tod WHERE tag < $1 UNION ALL SELECT tag FROM stat_bau WHERE tag < $1",
    [tagVon(zeit - 90 * TAG)])).rows.length, "kein Tag aelter als 90 Tage, in keiner der drei Tabellen");

  // Abbruch mitten im Verdichten: nichts verschoben. Danach genau einmal.
  const W2 = "2026-09-28";
  for (let i = 0; i < 3; i++) await tagEinfuegen(tagVon(Date.parse(`${W2}T00:00:00Z`) + i * TAG));
  const bricht = { ...db, transaktion: (tun) => db.transaktion((q) => tun(async (sql, werte) => {
    if (/INSERT INTO stat_bau_woche/.test(sql)) throw new Error("Abbruch (Pruefung)");
    return q(sql, werte);
  })) };
  let abbruch = "";
  try { await verdichten(bricht, { grenze: tagVon(zeit - 90 * TAG), wochenGrenze: wochenAb(zeit, 104) }); } catch (f) { abbruch = f.message; }
  w = await woche(W2);
  pruefe(/Abbruch/.test(abbruch) && w.lv === null && w.tod === null && await tageIn(W2, "2026-10-04") === 3,
    "bricht der Lauf ab (hier beim dritten Schritt), ist nichts verschoben: die Tage stehen noch, keine Wochensumme");
  // Zwei Laeufe zugleich (zwei Dienste): jeder Tag zaehlt einmal.
  await Promise.all([lauf(zeit), lauf(zeit)]);
  w = await woche(W2);
  pruefe(w.lv?.meldungen === 3 && w.tod?.anzahl === 9 && w.bau?.meldungen === 3 && await tageIn(W2, "2026-10-04") === 0, "danach, auch mit zwei Laeufen zugleich: genau einmal gezaehlt");

  // Nach zwei Jahren: 104 Wochen mit der laufenden bleiben, die davor gehen.
  const erste = wochenAb(zeit, 104), davor = tagVon(Date.parse(`${erste}T00:00:00Z`) - 7 * TAG);
  for (const x of [erste, davor]) {
    await db.abfrage("INSERT INTO stat_level_woche VALUES ($1, $2, 'allein', $3, 5, 5, 9)", [x, L0.name, S0]);
    await db.abfrage("INSERT INTO stat_tod_woche VALUES ($1, $2, 'allein', $3, 1, 5, 9)", [x, L0.name, S0]);
    await db.abfrage("INSERT INTO stat_bau_woche VALUES ($1, $2, 9)", [x, BAU]);
  }
  await lauf(zeit);
  const [we, wd] = [await woche(erste), await woche(davor)];
  pruefe(erste === "2025-01-27" && we.lv?.meldungen === 9 && we.tod && we.bau && wd.lv === null && wd.tod === null && wd.bau === null,
    `nach zwei Jahren: die Woche ab ${erste} bleibt (die 104. mit der laufenden), die davor ist in allen drei Tabellen weg`);
  const wspalten = (await db.abfrage("SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name IN ('stat_level_woche', 'stat_tod_woche', 'stat_bau_woche')")).rows.map((z) => z.column_name);
  pruefe(wspalten.length === 17 && !wspalten.some((x) => /profil|ip|geraet|zeit|geheim|tag/.test(x)), `die Wochensummen: keine Spalte fuer Profil, IP, Geraet oder Tag (${[...new Set(wspalten)].join(", ")})`);

  // --- 6. Zwischenstaende im Dienst ---------------------------------------------------------
  abschnitt("6. Zwischenstaende (Fassung 2) im Dienst: Kennzeichen, Spielversion, Ungueltiges");
  await leeren();
  jetzt = Date.parse("2027-02-03T15:00:00Z");
  const heute6 = tagVon(jetzt);
  let ipNr = 0;
  const v2 = (erste, angefangen, tode, { tagErste = erste, level = L0.name, summe = S0 } = {}) =>
    ({ v: 2, tag: heute6, bau: BAU, erste: tagErste, level: [{ level, teil: "allein", summe, angefangen, geschafft: 0, tode, erste }] });
  const zelle6 = async () => (await db.abfrage("SELECT angefangen, meldungen FROM stat_level WHERE tag = $1", [heute6])).rows[0];
  const tod6 = async (ab) => (await db.abfrage("SELECT anzahl, meldungen FROM stat_tod WHERE tag = $1 AND abschnitt = $2", [heute6, ab])).rows[0];
  const bau6 = async () => (await db.abfrage("SELECT coalesce(sum(meldungen), 0)::int AS n FROM stat_bau WHERE tag = $1", [heute6])).rows[0].n;
  const stati = [];
  stati.push((await schicken(v2(true, 1, [[2, 1, true]]), { ip: `10.6.0.${++ipNr}` })).status);
  for (let i = 0; i < 4; i++) stati.push((await schicken(v2(false, 1, [[2, 1, false]]), { ip: `10.6.0.${++ipNr}` })).status);
  let z6 = await zelle6(), t6 = await tod6(2);
  pruefe(stati.every((x) => x === 200) && z6.angefangen === 5 && z6.meldungen === 1 && t6.anzahl === 5 && t6.meldungen === 1 && await bau6() === 1,
    "fuenf Deltas eines Geraets (nur das erste mit `erste`): 5 Anlaeufe, 5 Aus, aber 1 Meldung je Zelle und 1 je Spielversion");
  r = await schicken(v2(false, 0, [[2, 1, false], [3, 1, true]]), { ip: `10.6.0.${++ipNr}` });
  pruefe(r.status === 200 && (await zelle6()).meldungen === 1 && (await tod6(3)).meldungen === 1 && (await tod6(2)).meldungen === 1,
    "ein Delta nur mit Aus, darin ein neuer Abschnitt: dessen Zelle zaehlt ein Geraet, die anderen nicht noch einmal");
  for (let i = 0; i < 4; i++) await schicken(v2(true, 1, []), { ip: `10.6.1.${i}` });
  pruefe((await zelle6()).meldungen === 5 && await bau6() === 5, "vier weitere Geraete mit `erste`: 5 Meldungen, ab jetzt sichtbar");
  // Fassung 1 daneben: zaehlt wie ein ganzer Tag.
  r = await schicken({ v: 1, tag: heute6, bau: BAU, level: [{ level: L0.name, teil: "allein", summe: S0, angefangen: 2, geschafft: 1, tode: [[2, 1]] }] }, { ip: "10.6.2.1" });
  z6 = await zelle6();
  pruefe(r.status === 200 && z6.meldungen === 6 && z6.angefangen === 11 && (await tod6(2)).meldungen === 2 && await bau6() === 6, "Fassung 1 daneben: weiter angenommen, zaehlt als ein Geraete-Tag");
  const vorher6 = JSON.stringify([await zelle6(), await tod6(2), await bau6()]);
  const ungueltig = {
    "v2 ohne Kennzeichen": { ...v2(false, 1, []), erste: undefined },
    "v2 mit Uhrzeit": { ...v2(false, 1, []), zeit: jetzt },
    "v2 mit Geraete-ID": { ...v2(false, 1, []), geraet: "a1b2c3d4" },
    "v2 Abschnitt ohne Kennzeichen": v2(false, 1, [[2, 1]]),
    "v2 erste des Tages, Level nicht": v2(false, 1, [], { tagErste: true }),
    "v2 leer": v2(false, 0, []),
    "v2 unbekanntes Level": v2(true, 1, [], { level: "gibtsnicht" }),
  };
  const stati6 = [];
  for (const [name, m] of Object.entries(ungueltig)) stati6.push([name, (await schicken(m, { ip: `10.6.3.${stati6.length}` })).status]);
  pruefe(stati6.every(([, x]) => x === 400) && JSON.stringify([await zelle6(), await tod6(2), await bau6()]) === vorher6,
    `ungueltige Fassung 2 ganz verworfen (400), nichts gezaehlt: ${stati6.map(([n]) => n).join(", ")}`);

  // --- 7. Die Ablage im Spiel gegen den Dienst ------------------------------------------------
  abschnitt("7. spiel/statistik-ablage.ts gegen den Dienst: Start, Verlassen der Seite, nach dem Level, Bremse, Online aus");
  {
    jetzt = Date.now();
    await leeren();
    // Ohne Browser: localStorage, window und document nachgebaut, "Online" und die Dienstadresse aus einem Ersatz fuer abgleich-ablage.
    const speicher = new Map();
    globalThis.localStorage = { getItem: (k) => speicher.get(k) ?? null, setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) };
    globalThis.window = new EventTarget();
    globalThis.document = Object.assign(new EventTarget(), { visibilityState: "visible" });
    globalThis.__SPIEL_BAU__ = "0.9.0-ablage";
    globalThis.__statOnline = true;
    globalThis.__statDienst = d.adresse;
    const { register } = await import("node:module");
    const ersatz = "export const eingeschaltet = () => globalThis.__statOnline; export const dienstAdresse = () => globalThis.__statDienst;";
    register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, k, w) {
      if (s === "./abgleich-ablage.js") return { url: "data:text/javascript," + encodeURIComponent(${JSON.stringify(ersatz)}), shortCircuit: true };
      if (s === "../logik/statistik.js" && k.parentURL?.includes("/src/spiel/")) return w("../logik/statistik.ts", k);
      return w(s, k);
    }`));
    const anfragen = [], echt = globalThis.fetch;
    let naechste = null, nr = 0;
    globalThis.fetch = (url, o) => {
      anfragen.push({ url, keepalive: o.keepalive, credentials: o.credentials, referrerPolicy: o.referrerPolicy, art: o.headers["content-type"], koerper: JSON.parse(o.body) });
      if (naechste) { const x = naechste; naechste = null; return Promise.resolve(new Response("{}", { status: x })); }
      return echt(url, { method: o.method, body: o.body, headers: { ...o.headers, "x-forwarded-for": `10.8.0.${++nr}` }, signal: o.signal });
    };
    const ablage = await import("../src/spiel/statistik-ablage.ts");
    const wo = { level: L0.name, teil: "allein", summe: S0 }, heute7 = tagVon(Date.now());
    const zelle7 = async () => (await db.abfrage("SELECT angefangen, geschafft, meldungen FROM stat_level WHERE tag = $1", [heute7])).rows[0] ?? {};
    const still = () => new Promise((r) => setTimeout(r, 300));
    ablage.statistikStarten();
    ablage.statistikZaehlen(wo, { art: "start" }); ablage.statistikZaehlen(wo, { art: "tod", kachel: 3 });
    await ablage.statistikSenden();
    const a0 = anfragen[0];
    pruefe(anfragen.length === 1 && a0.koerper.v === 2 && a0.koerper.erste === true && a0.keepalive === true && a0.credentials === "omit"
      && a0.referrerPolicy === "no-referrer" && /^text\/plain/.test(a0.art) && gleich((await zelle7()), { angefangen: 1, geschafft: 0, meldungen: 1 }),
      "ein Zwischenstand: Fassung 2 mit `erste`, text/plain, ohne Cookie und Referrer, keepalive; im Dienst 1 Anlauf, 1 Geraete-Tag");
    ablage.statistikZaehlen(wo, { art: "start" });
    document.visibilityState = "hidden";
    document.dispatchEvent(new Event("visibilitychange"));
    const sofort = anfragen.length;
    await still();
    pruefe(sofort === 2 && anfragen[1].keepalive === true && gleich(anfragen[1].koerper.level[0].angefangen, 1) && anfragen[1].koerper.erste === false
      && gleich(await zelle7(), { angefangen: 2, geschafft: 0, meldungen: 1 }), "Tab weg (visibilitychange): die Meldung geht noch im selben Augenblick hinaus, nur das Neue, kein zweiter Geraete-Tag");
    document.visibilityState = "visible";
    ablage.statistikZaehlen(wo, { art: "start" });
    window.dispatchEvent(new Event("pagehide"));
    const sofort2 = anfragen.length;
    await still();
    pruefe(sofort2 === 3 && gleich(await zelle7(), { angefangen: 3, geschafft: 0, meldungen: 1 }), "Seite zu (pagehide): ebenso");
    window.dispatchEvent(new Event("pagehide"));
    await still();
    pruefe(anfragen.length === 3, "nichts Neues: beim Verlassen keine Meldung");
    // Nach einem geschafften Level: bald, aber nicht frueher als zwei Minuten nach dem letzten Senden.
    const echtUhr = globalThis.setTimeout, gestellt = [];
    globalThis.setTimeout = (f, ms) => { gestellt.push(ms); return echtUhr(f, 0); };
    ablage.statistikZaehlen(wo, { art: "geschafft" });
    ablage.statistikZaehlen(wo, { art: "geschafft" });
    globalThis.setTimeout = echtUhr;
    await still();
    pruefe(gestellt.length === 1 && gestellt[0] > 100_000 && gestellt[0] <= ZWISCHEN.mindestensMs && gleich(await zelle7(), { angefangen: 3, geschafft: 2, meldungen: 1 }),
      `nach dem Level: ein Versand vorgemerkt (in ${Math.round(gestellt[0] / 1000)} s, zwei Minuten nach dem letzten), zweimal im Ziel - ein Versand`);
    // Bremse: 429, danach 15 Minuten Ruhe; nichts geht verloren.
    ablage.statistikZaehlen(wo, { art: "start" });
    naechste = 429;
    await ablage.statistikSenden();
    const n429 = anfragen.length;
    await ablage.statistikSenden();
    const rest = JSON.parse(localStorage.getItem(ablage.STATISTIK_SCHLUESSEL));
    pruefe(anfragen.length === n429 && rest.tage[heute7].level[`${L0.name}|allein|${S0}`].a === 1 && !rest.unterwegs,
      "429: keine weiteren Versuche fuer eine Weile, der Anlauf wartet im Vorrat");
    // "Online" aus: alles weg bis auf das Datum, heute zaehlt nichts mehr.
    globalThis.__statOnline = false;
    ablage.statistikVergessen();
    globalThis.__statOnline = true;
    ablage.statistikZaehlen(wo, { art: "start" });
    pruefe(gleich(JSON.parse(localStorage.getItem(ablage.STATISTIK_SCHLUESSEL)), { version: 2, tage: {}, ruhe: heute7 }),
      "Online aus: nur das Datum bleibt, und auch wieder eingeschaltet zaehlt das Geraet heute nicht mehr");
    globalThis.fetch = echt;
  }
  await d.schliessen();
  await ende();
}

console.log(`\nstatistik-pruefen: ${rot ? `ROT (${rot} von ${rot + gruen})` : `GRUEN (${gruen} Pruefungen)`}`);
process.exit(rot ? 1 : 0);
