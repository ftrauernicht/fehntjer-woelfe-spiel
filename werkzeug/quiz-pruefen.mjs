#!/usr/bin/env node
/**
 * DAS BONUS-QUIZ OHNE BROWSER (ADR 0087) - Generator, Katalog, Regeln.
 *
 * Aufruf:  node werkzeug/quiz-pruefen.mjs [--anzahl 5000]
 *
 *   1. Mathe: je Klasse Tausende Aufgaben mit wechselnden Startwerten. Jede hat
 *      drei verschiedene Antworten, genau eine stimmt, keine ist negativ oder
 *      groesser als ihr Zahlenraum. Die Rechnung rechnet diese Pruefung selbst
 *      nach, ohne den Generator zu fragen. Derselbe Startwert gibt dieselben
 *      Aufgaben, jede Aufgabenart kommt vor.
 *   2. Die Lesefunktion fuer den Fussball-Katalog (den Katalog selbst prueft
 *      werkzeug/fussball-fragen-pruefen.mjs). Gegenproben mit
 *      absichtlich kaputten Eintraegen, Freigabe und Ablaufdatum.
 *   3. Bonus: Rundung, mindestens +1 je richtige Antwort, keine Punkte ohne Lauf.
 *   4. Tagesgrenze: zehn Runden, die Uhr zurueckgestellt, ein Tag weit voraus.
 *   5. Das Bonuskonto im Fanshop-Stand: alte Staende ohne Bonus, zwei Geraete
 *      im Abgleich (nichts doppelt, nichts verloren), Verdichten, Groesse.
 *   6. Lernkartei, Ruhen, Anpassung an die Klasse, Mischung mit und ohne
 *      freigegebene Fussballfragen, "Meine Jugend" etwa zur Haelfte.
 *   7. Der Teil "quiz": lesen, schreiben, neuere Fassung, Abgleich.
 *
 * Laeuft in der CI und in `npm run spiel:bauen`. Exit 0 gruen, 1 rot.
 */
import { readFileSync } from "node:fs";
import { MATHE_ARTEN, ZAHLENRAUM, matheFrage, matheKarten } from "../src/logik/quiz-mathe.ts";
import { STUFEN } from "../src/logik/quiz-frage.ts";
import { eintragFehler, katalogLesen, stellbar } from "../src/logik/quiz-fussball.ts";
import {
  BONUS_RUNDEN_TAG, FRAGEN_JE_RUNDE, antwortMerken, alsText, bonusFuer, fussballFuer, geltendeMischung, geltenderTag, jugendAus,
  jugendVon, lage, leer, lesen, nurMathe, rundeBauen, rundeMerken, stufeFuer, tagPlus, vorlesText, woche,
} from "../src/logik/quiz.ts";
import {
  alsText as fanshopText, bonusGutschreiben, bonusRunden, bonusSumme, bonusVerdichten, kontostand, leer as fanshopLeer, lesen as fanshopLesen,
} from "../src/logik/fanshop.ts";
import { keine } from "../src/logik/erfolge.ts";
import { mengeZusammen, teilZusammen } from "../src/logik/abgleich.ts";
import { STAND_HOECHSTENS } from "../src/logik/kopplung.ts";
import { zufallAus } from "../src/logik/zufall.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const ANZAHL = Number(arg("--anzahl", 5000));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Die Rechnung selbst ausrechnen: "a op b" mit +, −, ·, : (nur ohne Rest). */
function rechnen(term) {
  const m = /^(\d+) ([+−·:]) (\d+)$/.exec(term.replace(/\u00a0/g, ""));
  if (!m) return null;
  const a = Number(m[1]), b = Number(m[3]);
  switch (m[2]) {
    case "+": return { wert: a + b, zahlen: [a, b] };
    case "−": return { wert: a - b, zahlen: [a, b] };
    case "·": return { wert: a * b, zahlen: [a, b] };
    case ":": return b !== 0 && a % b === 0 ? { wert: a / b, zahlen: [a, b] } : null;
  }
  return null;
}

console.log(`1. Mathe: ${ANZAHL} Aufgaben je Klasse`);
for (const stufe of STUFEN) {
  const fehler = [], arten = new Set(), ids = new Set();
  let ohneTypisch = 0;
  for (let i = 0; i < ANZAHL; i++) {
    const z = zufallAus(1000 * stufe + i);
    const f = matheFrage(stufe, z);
    arten.add(f.karte);
    ids.add(f.id);
    const p = f.pruefung, wo = `${f.id} (${f.frage.replace(/\n/g, " ")})`;
    const melde = (t) => { if (fehler.length < 6) fehler.push(`${wo}: ${t}`); else fehler.push(""); };
    if (f.antworten.length !== 3) melde("nicht genau drei Antworten");
    if (new Set(f.antworten).size !== f.antworten.length) melde(`doppelte Antwort ${f.antworten}`);
    if (!(f.richtig >= 0 && f.richtig < 3)) melde("richtig ausserhalb 0-2");
    if (!p || p.werte.length !== 3 || p.werte[f.richtig] !== p.wert) melde("der Wert hinter der richtigen Antwort stimmt nicht");
    else {
      if (new Set(p.werte).size !== 3) melde(`doppelte Werte ${p.werte}`);
      if (p.werte.filter((w) => w === p.wert).length !== 1) melde("nicht genau eine richtige");
      if (p.werte.some((w) => !Number.isInteger(w) || w < 0 || w > p.hoechstens)) melde(`Wert ausserhalb 0-${p.hoechstens}: ${p.werte}`);
      if (p.term) {
        const r = rechnen(p.term);
        if (!r) melde(`Rechnung nicht lesbar oder mit Rest: ${p.term}`);
        else {
          if (r.wert !== p.wert) melde(`nachgerechnet ${r.wert}, Generator ${p.wert}`);
          if (!p.einheit && [...r.zahlen, r.wert].some((n) => n > ZAHLENRAUM[stufe])) melde(`ausserhalb des Zahlenraums ${ZAHLENRAUM[stufe]}`);
        }
      }
      if (!p.einheit && p.hoechstens > ZAHLENRAUM[stufe] && stufe < 4) melde(`Zahlenraum ${p.hoechstens} groesser als ${ZAHLENRAUM[stufe]}`);
    }
    const alles = [f.frage, f.erklaerung, ...f.antworten].join(" ");
    if (/undefined|NaN|null|\[object/.test(alles)) melde(`kaputter Text: ${alles}`);
    if (!f.frage.trim() || !f.erklaerung.trim()) melde("Frage oder Erklaerung leer");
    if (f.antworten.some((a) => a.length > 16)) melde(`Antwort laenger als 16 Zeichen: ${f.antworten}`);
    if (f.frage.split("\n").some((z) => z.length > 46)) melde(`Fragezeile laenger als 46 Zeichen`);
    // "So geht's" nennt die Loesung (ausser bei Wortantworten wie "Links").
    if (!["Links", "Rechts", "Gleich viele"].includes(f.antworten[f.richtig]) && !f.erklaerung.includes(f.antworten[f.richtig]))
      melde(`"So geht's" nennt die Loesung nicht: ${f.erklaerung}`);
    if (p && p.werte.every((w, j) => j === f.richtig || Math.abs(w - p.wert) <= 2) && p.wert > 20) ohneTypisch++;
  }
  const sollArten = matheKarten(stufe);
  const echte = fehler.filter(Boolean);
  pruefe(fehler.length === 0, `${stufe === 0 ? "Vorschule" : `Klasse ${stufe === 5 ? "5–6" : stufe}`}: alle ${ANZAHL} gueltig, eindeutig, im Wertebereich`
    + (echte.length ? `\n         ${echte.join("\n         ")}${fehler.length > echte.length ? `\n         ... und ${fehler.length - echte.length} weitere` : ""}` : ""));
  pruefe(sollArten.every((a) => arten.has(a)), `  jede Aufgabenart kommt vor (${sollArten.length}: ${Object.keys(MATHE_ARTEN[stufe]).join(", ")})`);
  pruefe(ids.size > Math.min(ANZAHL / 20, 40), `  genug verschiedene Aufgaben (${ids.size})`);
  pruefe(ohneTypisch / ANZAHL < 0.2, `  bei groesseren Zahlen meist typische Fehler statt nur ±1 (${(100 * ohneTypisch / ANZAHL).toFixed(1)} % nur Nachbarn)`);
}
{
  const a = Array.from({ length: 50 }, (_, i) => matheFrage(3, zufallAus(77 + i)));
  const b = Array.from({ length: 50 }, (_, i) => matheFrage(3, zufallAus(77 + i)));
  pruefe(gleich(a, b), "derselbe Startwert gibt dieselben Aufgaben");
  const ruhen = new Set([matheFrage(1, zufallAus(5), new Set(), "verdoppeln").id]);
  const n = matheFrage(1, zufallAus(5), ruhen, "verdoppeln");
  pruefe(!ruhen.has(n.id), "was ruht, kommt nicht gleich wieder, wenn es Anderes gibt");
}

// Den Katalog selbst prueft werkzeug/fussball-fragen-pruefen.mjs (Schema, Stil, Quellen,
// und dass das Spiel jede Frage liest). Hier nur die Lesefunktion des Spiels an Beispielen.
console.log("2. Die Lesefunktion fuer den Fussball-Katalog");
const katalog = katalogLesen(JSON.parse(readFileSync(new URL("../src/daten/quiz/fussball.json", import.meta.url), "utf8"))).fragen;
{
  const gut = { id: "fb-regeln-900", fach: "fussball", thema: "regeln", klassen: [1, 4], frage: "Frage?", richtig: "A", falsch: ["B", "C"],
                erklaerung: "Weil.", quelle: "https://example.org/", geprueft: "2026-12-01", freigabe: "frei" };
  pruefe(eintragFehler(gut).length === 0, "Gegenprobe: ein guter Eintrag hat keine Fehler");
  const kaputt = [
    [{ ...gut, id: "Regeln 1" }, "id"], [{ ...gut, thema: "taktik" }, "thema"], [{ ...gut, jugend: ["E"] }, "jugend ohne thema jugend"],
    [{ ...gut, thema: "jugend" }, "thema jugend ohne jugend"], [{ ...gut, thema: "jugend", jugend: ["X"] }, "unbekannte Jugend"],
    [{ ...gut, klassen: [4, 1] }, "klassen verkehrt"], [{ ...gut, klassen: [1, 7] }, "klassen bis 7"], [{ ...gut, falsch: ["B"] }, "nur eine falsche"],
    [{ ...gut, falsch: ["B", "a"] }, "richtig doppelt in falsch"], [{ ...gut, quelle: "http://example.org" }, "quelle ohne https"],
    [{ ...gut, geprueft: "2026-02-30" }, "Datum gibt es nicht"], [{ ...gut, ablauf: "2026-01-01" }, "ablauf vor geprueft"],
    [{ ...gut, freigabe: "vielleicht" }, "freigabe"], [{ ...gut, frage: "x".repeat(101) }, "frage zu lang"], [{ ...gut, fach: "mathe" }, "fach"],
    [{ ...gut, bild: "Bild 1" }, "bild-Schluessel"], [{ ...gut, erklaerung: "" }, "erklaerung leer"],
  ];
  const durch = kaputt.filter(([e]) => eintragFehler(e).length === 0).map(([, w]) => w);
  pruefe(durch.length === 0, `Gegenprobe: ${kaputt.length} kaputte Eintraege werden gemeldet${durch.length ? ` - durchgerutscht: ${durch.join(", ")}` : ""}`);
  const l = katalogLesen([gut, gut, { ...gut, id: "fb-regeln-901", freigabe: "x" }]);
  pruefe(l.fragen.length === 1 && l.fehler.length === 2, "doppelte id und kaputter Eintrag fallen weg, mit je einer Zeile");
  pruefe(katalogLesen({}).fragen.length === 0 && katalogLesen({}).fehler.length === 1, "kein Array: keine Fragen, eine Zeile");
  pruefe(stellbar(gut, "2026-12-30") && stellbar({ ...gut, freigabe: "ja" }, "2026-12-30") && !stellbar({ ...gut, freigabe: "offen" }, "2026-12-30")
    && !stellbar({ ...gut, freigabe: "nein" }, "2026-12-30"), "gestellt wird nur, was freigegeben ist (\"frei\", im Plan \"ja\")");
  pruefe(stellbar({ ...gut, ablauf: "2026-12-31" }, "2026-12-30") && !stellbar({ ...gut, ablauf: "2026-12-31" }, "2026-12-31"),
    "abgelaufene Fragen werden nicht gestellt (ab dem Ablauftag)");
  pruefe(eintragFehler({ ...gut, richtig: "x".repeat(50) }).length === 0 && eintragFehler({ ...gut, richtig: "x".repeat(51) }).length > 0,
    "Antworten bis 50 Zeichen, wie docs/quiz-fragen.md");
}

console.log("3. Der Bonus");
{
  pruefe(bonusFuer(100, 5) === 20 && bonusFuer(100, 1) === 4 && bonusFuer(50, 3) === 6, "4 % je richtige: 100 Punkte, fuenf richtig = 20; 50 Punkte, drei richtig = 6");
  pruefe(bonusFuer(37, 5) === 7 && bonusFuer(37, 1) === 1, "die Summe wird gerundet: 37 Punkte, fuenf richtig = 7 (7,4)");
  pruefe(bonusFuer(0, 5) === 0 && bonusFuer(100, 0) === 0 && bonusFuer(-5, 3) === 0, "kein Lauf oder keine richtige: kein Bonus");
  let mono = true, unten = true;
  for (let l = 1; l <= 600; l++) for (let r = 1; r <= FRAGEN_JE_RUNDE; r++) {
    mono &&= bonusFuer(l, r) >= bonusFuer(l, r - 1) + 1;
    unten &&= bonusFuer(l, r) >= r && bonusFuer(l, r) <= Math.max(r, Math.ceil(l * r * 0.04));
  }
  pruefe(mono, "jede weitere richtige Antwort bringt mindestens einen Punkt mehr (Laeufe 1 bis 600 Punkte)");
  pruefe(unten, "nie weniger als einer je richtige, nie mehr als aufgerundet 4 % (ausser der Untergrenze)");
  pruefe(bonusFuer(2, 5) === 5, "auch nach einem Lauf mit nur den 2 Abschlusspunkten: fuenf richtige = 5");
}

console.log("4. Die Tagesgrenze");
{
  let s = fanshopLeer();
  const heute = "20261230";
  for (let i = 0; i < BONUS_RUNDEN_TAG - 1; i++) s = bonusGutschreiben(s, heute, 1000 + i, 3);
  pruefe(gleich(lage(40, s, heute), { art: "bonus", rest: 1 }), "nach neun Runden: noch eine");
  s = bonusGutschreiben(s, heute, 2000, 0);
  pruefe(bonusRunden(s, heute) === 10 && gleich(lage(40, s, heute), { art: "grenze" }), "zehn Runden (auch eine mit 0 Punkten zaehlt): nur noch Ueben");
  pruefe(gleich(lage(0, fanshopLeer(), heute), { art: "keine-punkte", rest: 10 }), "Lauf ohne Punkte: kein Bonus, Ueben geht");
  pruefe(geltenderTag(tagPlus(heute, -1), s) === heute, "Uhr auf gestern gestellt: es gilt weiter heute, die zehn sind voll");
  pruefe(geltenderTag(tagPlus(heute, 1), s) === tagPlus(heute, 1), "am naechsten Tag: neue Runden");
  const weit = bonusGutschreiben(fanshopLeer(), "20270301", 1, 2);
  pruefe(geltenderTag(heute, weit) === heute, "ein Tag weit voraus (falsche Uhr eines anderen Geraets) sperrt nicht");
}

console.log("5. Das Bonuskonto im Fanshop-Stand");
{
  const alt = '{"version":1,"dinge":["hat:kappe-rot:30","ziel:probe:3"],"geaendert":5}';
  const a = fanshopLesen(alt);
  pruefe(bonusSumme(a) === 0 && gleich(a.bonus, {}), "alter Stand ohne Bonus: Bonus 0");
  const reihe = ["probe"], e = { version: 1, level: { probe: { rang: "gold", baelle: 30, zeit: 80 } } };
  const ohne = kontostand(a, e, reihe, keine());
  const mit = bonusGutschreiben(a, "20261230", 111, 9);
  pruefe(kontostand(mit, e, reihe, keine()) === ohne + 9, `Kontostand = verdient + Bonus - Ausgaben (${ohne} + 9)`);
  const zurueck = fanshopLesen(fanshopText(mit, 1));
  pruefe(gleich(zurueck.bonus, mit.bonus) && bonusSumme(zurueck) === 9, "Bonus geht hin und zurueck durch den Speichertext");
  pruefe(fanshopLesen('{"version":1,"dinge":["bonus:2026:1:5","bonus:20261230:x:5","bonusneu:1"]}').fremd.includes("bonusneu:1")
    && bonusSumme(fanshopLesen('{"version":1,"dinge":["bonus:2026:1:5","bonus:20261230:x:5"]}')) === 0,
    "kaputte Bonuseintraege fallen weg, Unbekanntes einer neueren Fassung bleibt");
  pruefe(bonusSumme(fanshopLesen('{"version":1,"dinge":["bonus:20261230:1:999999"]}')) === 1000, "eine Runde bringt hoechstens 1000");
  // Zwei Geraete desselben Profils, je eine Runde, dann Abgleich (Menge vereinigt).
  const g1 = bonusGutschreiben(a, "20261230", 100, 4), g2 = bonusGutschreiben(a, "20261230", 200, 6);
  const t1 = JSON.parse(fanshopText(g1, 1)), t2 = JSON.parse(fanshopText(g2, 2));
  const zusammen = fanshopLesen(JSON.stringify(mengeZusammen(t1, t2)));
  pruefe(bonusSumme(zusammen) === 10 && bonusRunden(zusammen, "20261230") === 2, "zwei Geraete, zwei Runden: beide zaehlen, keine doppelt");
  const nochmal = fanshopLesen(JSON.stringify(mengeZusammen(mengeZusammen(t1, t2), t1)));
  pruefe(bonusSumme(nochmal) === 10, "derselbe Stand zweimal abgeglichen aendert nichts");
  // Verdichten: ein Geraet fasst alte Tage zusammen, das andere hat noch die einzelnen Runden (und eine mehr).
  let v = fanshopLeer();
  for (let i = 0; i < 3; i++) v = bonusGutschreiben(v, "20261201", i, 5);
  const verdichtet = bonusVerdichten(v, "20261223");
  pruefe(Object.keys(verdichtet.bonus).length === 0 && bonusSumme(verdichtet) === 15 && bonusRunden(verdichtet, "20261201") === 3,
    "alte Tage werden zu einem Eintrag, die Summe bleibt");
  const anderes = bonusGutschreiben(v, "20261201", 9, 7);
  const m = fanshopLesen(JSON.stringify(mengeZusammen(JSON.parse(fanshopText(verdichtet, 1)), JSON.parse(fanshopText(anderes, 2)))));
  pruefe(bonusSumme(m) === 22, `verdichtet trifft einzeln: je Tag das Groessere, nichts doppelt (${bonusSumme(m)} = 22)`);
  pruefe(bonusSumme(bonusVerdichten(m, "20261223")) === 22, "und noch einmal verdichtet bleibt es 22");
  // Ein Jahr lang jeden Tag zehn Runden, jeden Tag verdichtet: Der Teil bleibt klein.
  let jahr = fanshopLeer();
  for (let d = 0; d < 365; d++) {
    const tag = tagPlus("20260101", d);
    for (let r = 0; r < 10; r++) jahr = bonusGutschreiben(jahr, tag, d * 100 + r, 12);
    jahr = bonusVerdichten(jahr, tagPlus(tag, -7));
  }
  const groesse = fanshopText(jahr, 1).length;
  pruefe(bonusSumme(jahr) === 365 * 10 * 12 && groesse < STAND_HOECHSTENS / 4,
    `ein Jahr, zehn Runden am Tag: Summe stimmt, Teil ${Math.round(groesse / 1024)} KB (Abgleich nimmt ${STAND_HOECHSTENS / 1024} KB je Profil)`);
}

console.log("6. Lernkartei, Anpassung, Mischung");
{
  const ja = (f) => ({ ...f, freigabe: "frei" });
  const basis = { fach: "fussball", klassen: [0, 5], frage: "?", richtig: "a", falsch: ["b", "c"], erklaerung: "e",
                  quelle: "https://example.org/", geprueft: "2026-12-01", freigabe: "frei" };
  const kat = [
    ...Array.from({ length: 12 }, (_, i) => ({ ...basis, id: `fb-jugend-e${i}`, thema: "jugend", jugend: ["E"] })),
    ...Array.from({ length: 12 }, (_, i) => ({ ...basis, id: `fb-jugend-f${i}`, thema: "jugend", jugend: ["F"] })),
    ...Array.from({ length: 12 }, (_, i) => ({ ...basis, id: `fb-regeln-${i}`, thema: "regeln" })),
  ];
  const heute = "2026-12-30";
  const s0 = { ...leer(), klasse: 3 };
  // Ohne freigegebene Fragen (der Stand heute): nur Mathe, ohne Fehler.
  const ohneJa = katalog.filter((f) => f.freigabe !== "frei" && f.freigabe !== "ja");
  const r0 = rundeBauen(s0, { klasse: 3, katalog: ohneJa, heute }, zufallAus(1));
  pruefe(r0.length === 5 && r0.every((f) => f.fach === "mathe") && geltendeMischung(s0, { klasse: 3, katalog: ohneJa, heute }) === "mathe",
    "ohne freigegebene Fussballfragen: \"beides\" wird still zu Mathe, fuenf Fragen");
  pruefe(fussballFuer(katalog.map(ja), 3, heute).length === katalog.filter((f) => f.klassen[0] <= 3 && f.klassen[1] >= 3).length,
    "freigegeben und passend zur Klasse heisst stellbar");
  let fb = 0, jugendE = 0, fremdeJugend = 0, runden = 0;
  for (let i = 0; i < 200; i++) {
    const r = rundeBauen(s0, { klasse: 3, katalog: kat, heute }, zufallAus(100 + i));
    const f = r.filter((x) => x.fach === "fussball");
    fb += f.length; runden++;
    jugendE += f.filter((x) => x.id.startsWith("fb-jugend-e")).length;
    fremdeJugend += f.filter((x) => x.id.startsWith("fb-jugend-f")).length;
    if (new Set(r.map((x) => x.id)).size !== 5) rot++;
  }
  pruefe(fb / runden >= 2 && fb / runden <= 3, `"beides": zwei oder drei Fussballfragen je Runde (im Mittel ${(fb / runden).toFixed(2)})`);
  pruefe(Math.abs(jugendE / fb - 0.5) < 0.12 && fremdeJugend === 0,
    `"Meine Jugend" (Klasse 3: E) etwa die Haelfte davon (${(100 * jugendE / fb).toFixed(0)} %), nie die F-Jugend`);
  const nurFb = rundeBauen({ ...s0, mischung: "fussball" }, { klasse: 3, katalog: kat, heute }, zufallAus(3));
  pruefe(nurFb.filter((f) => f.fach === "fussball").length === 5, "\"fussball\": fuenf Fussballfragen, wenn es genug gibt");
  const wenig = rundeBauen({ ...s0, mischung: "fussball" }, { klasse: 3, katalog: kat.slice(0, 2), heute }, zufallAus(3));
  pruefe(wenig.length === 5 && wenig.filter((f) => f.fach === "fussball").length === 2, "reicht der Fussball nicht, fuellt Mathe auf");
  // Vorschule und G-Jugend: nur Mathe (Betreiber 30.12.2026), auch wenn alles freigegeben waere,
  // "fussball" eingestellt ist und es Fragen fuer jede Klasse gaebe (kat hat klassen 0 bis 5).
  const allesFrei = [...katalog.map(ja), ...kat];
  const nieFussball = (st, klasse) => {
    let n = 0;
    for (let i = 0; i < 60; i++) n += rundeBauen(st, { klasse, katalog: allesFrei, heute }, zufallAus(700 + i)).filter((f) => f.fach === "fussball").length;
    return n === 0 && geltendeMischung(st, { klasse, katalog: allesFrei, heute }) === "mathe";
  };
  pruefe(nieFussball({ ...leer(), klasse: 0, mischung: "fussball" }, 0) && nurMathe({ ...leer(), klasse: 0 }),
    "Vorschule: nie eine Fussballfrage, auch mit \"fussball\" und allem freigegeben");
  pruefe(nieFussball({ ...leer(), klasse: 1, jugend: "G", mischung: "beides" }, 1) && nurMathe({ ...leer(), klasse: 2, jugend: "G" }),
    "Jugend G festgelegt, Klasse 1: nur Mathe");
  pruefe(!nurMathe({ ...leer(), klasse: 1 }) && !nurMathe(leer()) && !nurMathe({ ...leer(), klasse: 3, jugend: "E" }),
    "Klasse 1 bis 6 ohne G-Jugend: Fussball moeglich");
  pruefe(fussballFuer(katalog.map(ja), 0, heute).length === 0 && katalog.every((f) => f.klassen[0] >= 1 && !f.jugend?.includes("G")),
    "der Katalog hat keine Frage fuer Vorschule oder G-Jugend");
  pruefe(jugendAus(0) === "G" && jugendAus(2) === "F" && jugendAus(3) === "E" && jugendAus(5) === "D"
    && jugendVon({ ...s0, jugend: "D" }) === "D" && jugendVon(leer()) === null, "Jugend aus der Klasse: G, F, E, D; festgelegt gilt sie");

  // Lernkartei: falsch -> Kasten 1, kommt in der naechsten Runde wieder; richtig -> weiter hinten.
  let s = { ...leer(), klasse: 2 };
  const f1 = matheFrage(2, zufallAus(9), new Set(), "einmaleins");
  s = antwortMerken(s, f1, false);
  pruefe(s.karten["m2-einmaleins"].kasten === 1 && s.karten["m2-einmaleins"].fach === "mathe" && s.zuletzt[0] === f1.id && s.verlauf === "0",
    "falsch: Kasten 1, mit Fach, ruht als zuletzt gestellt");
  s = rundeMerken(s, "20261230", 5, 2);
  let einmaleins = 0;
  for (let i = 0; i < 40; i++) einmaleins += rundeBauen(s, { klasse: 2, katalog: [], heute }, zufallAus(i)).some((f) => f.karte === "m2-einmaleins") ? 1 : 0;
  pruefe(einmaleins === 40, `falsch Beantwortetes kommt in der naechsten Runde wieder (${einmaleins} von 40)`);
  s = antwortMerken(s, f1, true); s = antwortMerken(s, f1, true);
  pruefe(s.karten["m2-einmaleins"].kasten === 3 && s.karten["m2-einmaleins"].ab === s.runde + 4, "zweimal richtig: Kasten 3, ruht vier Runden");
  // Ruhen ueber viele Runden: Fuer Klasse 3 passen 24 der Fragen (E-Jugend und Regeln).
  let st = { ...s0, mischung: "fussball" }, wiederholt = 0, danach = 0;
  const zuvor = [];
  for (let i = 0; i < 6; i++) {
    const r = rundeBauen(st, { klasse: 3, katalog: kat, heute }, zufallAus(500 + i));
    for (const f of r) { if (zuvor.includes(f.id)) (i < 4 ? wiederholt++ : danach++); zuvor.push(f.id); st = antwortMerken(st, f, true); }
    st = rundeMerken(st, "20261230", 5, 5);
  }
  pruefe(wiederholt === 0 && danach > 0, `aus 24 passenden Fussballfragen: in vier Runden keine doppelt, erst danach kommen alte wieder (${danach})`);

  // Anpassung.
  let hoch = 0, runter = 0;
  for (let i = 0; i < 3000; i++) {
    if (stufeFuer(2, "1111111111", zufallAus(i)) === 3) hoch++;
    if (stufeFuer(2, "0000010000", zufallAus(i)) === 1) runter++;
  }
  pruefe(Math.abs(hoch / 3000 - 1 / 3) < 0.04 && Math.abs(runter / 3000 - 0.5) < 0.04,
    `viel richtig: etwa jede dritte aus der naechsten Klasse (${(100 * hoch / 3000).toFixed(0)} %), oft falsch: jede zweite leichter (${(100 * runter / 3000).toFixed(0)} %)`);
  pruefe(stufeFuer(5, "1111111111", () => 0) === 5 && stufeFuer(0, "0000000000", () => 0) === 0 && stufeFuer(2, "11", () => 0) === 2,
    "nicht ueber Klasse 5-6 hinaus, nicht unter die Vorschule, zu wenig Antworten: die eigene Klasse");
  const w = woche(rundeMerken(leer(), "20261230", 5, 4), "20261230");
  pruefe(w.length === 7 && w[6].runden === 1 && w[6].richtig === 4 && w[0].tag === "20261224", "Wochenuebersicht: sieben Tage, heute zuletzt");
  const vf = matheFrage(2, zufallAus(4), new Set(), "einmaleins");
  pruefe(/ mal /.test(vorlesText(vf)) && / oder /.test(vorlesText(vf)), "Vorlesen: Rechenzeichen als Wort, die Antworten mit \"oder\"");
}

console.log("7. Der Teil \"quiz\"");
{
  pruefe([null, "", "{kaputt", "[]", "7"].every((t) => gleich(lesen(t), leer())), "leer oder kaputt: Voreinstellung");
  pruefe(lesen('{"version":2}') === null, "eine neuere Fassung wird nicht angefasst");
  let s = { ...leer(), klasse: 4, jugend: "D", mischung: "mathe" };
  s = antwortMerken(s, matheFrage(4, zufallAus(1)), true);
  s = rundeMerken(s, "20261230", 5, 3);
  const z = lesen(alsText(s, 77));
  pruefe(gleich({ ...z, geaendert: undefined }, { ...s, geaendert: undefined }) && z.geaendert === 77, "geht hin und zurueck durch den Speichertext");
  pruefe(lesen('{"version":1,"klasse":9,"jugend":"Z","mischung":"alles","karten":{"x":["chemie",1,0]},"tage":{"1":[1,2,3]}}').klasse === null
    && gleich(lesen('{"version":1,"karten":{"x":["chemie",1,0]}}').karten, {}), "unbekannte Klasse, Jugend, Mischung, Fach: Voreinstellung");
  const alt = JSON.parse(alsText({ ...leer(), klasse: 1 }, 100)), neu = JSON.parse(alsText({ ...leer(), klasse: 2 }, 200));
  pruefe(teilZusammen("quiz", alt, neu).klasse === 2 && teilZusammen("quiz", neu, alt).klasse === 2, "beim Abgleich gilt der juengere Stand");
  // Ein Jahr lang taeglich zehn Runden: Die Lernkartei waechst nicht ueber ihre Grenze, der Teil bleibt klein.
  let voll = { ...leer(), klasse: 5 }, tag = "20260101";
  for (let t = 0; t < 365; t++, tag = tagPlus(tag, 1)) for (let r = 0; r < 10; r++) {
    for (let i = 0; i < 5; i++) voll = antwortMerken(voll, matheFrage(STUFEN[(t + i) % 6], zufallAus(t * 100 + r * 10 + i)), (i + r) % 3 > 0);
    voll = rundeMerken(voll, tag, 5, 3);
  }
  const text = alsText(voll, 1);
  pruefe(Object.keys(voll.karten).length <= 400 && text.length < STAND_HOECHSTENS / 4,
    `ein Jahr, zehn Runden am Tag: ${Object.keys(voll.karten).length} Karten, Teil ${Math.round(text.length / 1024)} KB`);
}

console.log(rot ? `\n${rot} ROT` : "\nAlles gruen.");
process.exit(rot ? 1 : 0);
