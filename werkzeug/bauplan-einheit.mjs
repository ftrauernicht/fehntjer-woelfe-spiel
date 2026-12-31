#!/usr/bin/env node
/**
 * DER STRENGE LESER UND DIE REGELN DES LEVELMAKERS - Einheitstests ohne Browser (ADR 0094).
 *
 * Aufruf: node werkzeug/bauplan-einheit.mjs
 *
 *   1. Boese Eingaben: Ein Bauplan kommt spaeter aus dem Netz. Der Leser
 *      (src/logik/bauplan.ts) muss alles abweisen, was nicht genau ins Schema
 *      passt - ohne zu werfen, ohne etwas zu veraendern, mit kindgerechtem
 *      Grund. Dazu die Probe auf Prototyp-Verschmutzung.
 *   2. Gleichheit: Jedes eingebaute Level geht als Bauplan durch JSON und den
 *      Leser und kommt Wert fuer Wert und mit derselben Pruefsumme heraus.
 *   3. Regeln des Levelmakers (src/logik/bauregeln.ts): Die Beispiele aus
 *      bauplan-beispiele.mjs sind gruen; kaputte Varianten werden mit Stelle
 *      und Kindertext gemeldet.
 *   4. Sprung-Huelle: schnelle Rechnung und Einzelrechnung stimmen ueberein,
 *      die Tabelle stimmt mit der Rechnung ueberein.
 *
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { BAUPLAN_ART, bauplanAusLevel, bauplanLesen, GROESSEN, HOECHSTE_ZEICHEN } from "../src/logik/bauplan.ts";
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import { DINGE, EIGENSCHAFTEN, GESPERRTE_PAARE, levelName, nameErlaubt } from "../src/logik/levelnamen.ts";
import { marktRegeln } from "../src/logik/bauregeln.ts";
import { sprungHoehe, sprungWeite, sprungWeiteBei, sprungWeiteEinzeln } from "../src/logik/sprung-huelle.ts";
import { tabellenHoehe, tabellenWeite } from "../src/logik/sprung-tabelle.ts";
import { dichterBauplan, kleinerBauplan } from "./bauplan-beispiele.mjs";

let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else { rot++; console.log(`  ROT    ${text}`); } };
const kopie = (v) => JSON.parse(JSON.stringify(v));
const gut = () => kleinerBauplan();

/** Wird abgewiesen, ohne zu werfen, mit einem Kindertext; `wo` enthaelt `erwartet`, wenn angegeben. */
function abgewiesen(name, eingabe, erwartet, optionen) {
  let r;
  try { r = bauplanLesen(eingabe, optionen); } catch (f) { pruefe(false, `${name}: wirft (${f.message})`); return; }
  const ok = !r.ok && r.fehler.length > 0 && r.fehler.length <= 20 && r.fehler.every((f) => typeof f.text === "string" && f.text.length > 0
    && !/[{}[\]]/.test(f.text)) && (!erwartet || r.fehler.some((f) => f.wo.includes(erwartet)));
  pruefe(ok, `${name}: abgewiesen${erwartet ? ` mit "${erwartet}"` : ""} - ${r.ok ? "angenommen" : JSON.stringify(r.fehler.slice(0, 3))}`);
}
/** Wird angenommen. */
function angenommen(name, eingabe, optionen) {
  const r = bauplanLesen(eingabe, optionen);
  pruefe(r.ok, `${name}: angenommen - ${r.ok ? "" : JSON.stringify(r.fehler.slice(0, 3))}`);
  return r;
}
/** Ein gueltiger Bauplan mit einer Aenderung. */
const mit = (aendern) => { const b = gut(); aendern(b); return b; };

console.log("1. Boese Eingaben");
angenommen("Beispiel als Text", JSON.stringify(gut()));
angenommen("Beispiel als Wert", gut());
for (const e of [undefined, null, 0, "", "[]", "null", "42", "\"text\"", "{", "{\"art\":", [], [gut()], true, () => 1, Symbol("x")])
  abgewiesen(`kein Bauplan: ${typeof e === "symbol" ? "Symbol" : JSON.stringify(e) ?? String(e)}`, e);
abgewiesen("zu lang", JSON.stringify(gut()) + " ".repeat(HOECHSTE_ZEICHEN), "Zeichen");
abgewiesen("falsche art", mit((b) => { b.art = "anderes-spiel"; }), "art");
abgewiesen("falsche Version", mit((b) => { b.version = 2; }), "version");
abgewiesen("Version als Text", mit((b) => { b.version = "1"; }), "version");
abgewiesen("unbekannter Schluessel oben", mit((b) => { b.extra = 1; }), "unbekannter Schluessel");

// __proto__ und constructor auf jeder Ebene - als JSON-Text, wo __proto__ ein eigener Schluessel wird.
const gift = '{"__proto__":{"vergiftet":true}}';
const mitText = (pfad) => {
  const b = gut(), marke = "\"GIFT_HIER\"";
  let ziel = b; for (const p of pfad.slice(0, -1)) ziel = ziel[p];
  ziel[pfad.at(-1)] = "GIFT_HIER";
  return JSON.stringify(b).replace(marke, gift);
};
for (const pfad of [["extra"], ["kopf", "extra"], ["level", "extra"], ["level", "STADION"], ["level", "GRENZEN"], ["level", "KLAPPEN"]])
  abgewiesen(`__proto__ bei ${pfad.join(".")}`, mitText(pfad));
abgewiesen("__proto__ als Tabelle", JSON.stringify(gut()).replace('"LEVEL_BREITE"', '"__proto__":{"x":1},"LEVEL_BREITE"'), "__proto__");
abgewiesen("__proto__ im Kopf", JSON.stringify(gut()).replace('"typ"', '"__proto__":{"typ":"zuzweit"},"typ"'), "__proto__");
abgewiesen("constructor als Tabelle", mit((b) => { b.level.constructor = { prototype: { x: 1 } }; }), "constructor");
abgewiesen("prototype in STADION", mit((b) => { b.level.STADION.prototype = 1; }), "prototype");
abgewiesen("toString als Tabelle", mit((b) => { b.level.toString = []; }), "toString");
pruefe(({}).vergiftet === undefined && Object.prototype.vergiftet === undefined, "Nach allen Giftproben ist Object.prototype sauber");
abgewiesen("Objekt mit fremdem Prototyp", mit((b) => { b.level.STADION = Object.create({ x: 1 }); }));
abgewiesen("Klasseninstanz als Tabelle", mit((b) => { b.level.STADION = new (class { constructor() { this.x = 230; } })(); }));
abgewiesen("Getter, der wirft", mit((b) => { Object.defineProperty(b.level, "BODEN_ZEILE", { get() { throw new Error("haha"); }, enumerable: true }); }));
abgewiesen("Proxy, der wirft", mit((b) => { b.level.GRENZEN = new Proxy({}, { ownKeys() { throw new Error("haha"); } }); }));
abgewiesen("Liste mit Loch", mit((b) => { b.level.RETTUNG = [2, , 86]; }));
abgewiesen("Liste mit Zusatzfeld", mit((b) => { b.level.RETTUNG = Object.assign([2, 46], { boese: 1 }); }));
abgewiesen("Liste als Objekt", mit((b) => { b.level.RETTUNG = { 0: 2, length: 1 }; }));

// Zahlen
abgewiesen("NaN", mit((b) => { b.level.BODEN_ZEILE = NaN; }), "BODEN_ZEILE");
abgewiesen("Infinity", mit((b) => { b.level.STADION.x = Infinity; }), "STADION");
abgewiesen("Infinity als Text-JSON (1e999)", JSON.stringify(gut()).replace('"x":230', '"x":1e999'), "STADION");
abgewiesen("Zahl als Text", mit((b) => { b.level.STADION.x = "230"; }), "STADION");
abgewiesen("Zahl als Objekt", mit((b) => { b.level.STADION.x = { valueOf: () => 230 }; }), "STADION");
abgewiesen("zu gross", mit((b) => { b.level.GELAENDE[0][1] = 10_000; }), "GELAENDE");
abgewiesen("zu klein", mit((b) => { b.level.BODEN_ZEILE = -1; }), "BODEN_ZEILE");
abgewiesen("Ganzzahl erwartet", mit((b) => { b.level.GRENZEN.gold = 10.5; }), "gold");
abgewiesen("Tupel zu kurz", mit((b) => { b.level.GELAENDE[0] = [0, 40]; }), "GELAENDE");
abgewiesen("Tupel zu lang", mit((b) => { b.level.GELAENDE[0] = [0, 40, 13, 1]; }), "GELAENDE");
abgewiesen("zu viele Eintraege", mit((b) => { b.level.BAELLE = Array.from({ length: 401 }, (_, i) => [i * 0.5]); }), "hoechstens");
abgewiesen("falsches Wort", mit((b) => { b.level.BAELLE[0] = [12, "ganz-oben"]; }), "BAELLE");
abgewiesen("Teilname mit Pfad", mit((b) => { b.level.DINGE[0] = [30, "../kiste"]; }), "DINGE");
abgewiesen("Teilname gross", mit((b) => { b.level.DINGE[0] = [30, "Kiste"]; }), "DINGE");
abgewiesen("Teilname zu lang", mit((b) => { b.level.DINGE[0] = [30, "k".repeat(41)]; }), "DINGE");
abgewiesen("fehlende Pflichttabelle", mit((b) => { delete b.level.KANAL; }), "KANAL fehlt");
abgewiesen("unbekannte Tabelle", mit((b) => { b.level.RAKETEN = []; }), "RAKETEN");
abgewiesen("fehlendes Feld im Objekt", mit((b) => { delete b.level.GRENZEN.gold; }), "gold fehlt");
abgewiesen("unbekanntes Feld im Objekt", mit((b) => { b.level.STADION.y = 3; }), "unbekannter Schluessel");
abgewiesen("versatz nur, wo erlaubt", mit((b) => { b.level.STADION.versatz = 1; }), "versatz");

// Kopf
for (const g of [100, 200, 300, 251, 500, 0, -250, "250"])
  abgewiesen(`Groesse ${JSON.stringify(g)}`, mit((b) => { b.kopf.groesse = g; b.level.LEVEL_BREITE = typeof g === "number" ? g : 250; }), "groesse");
pruefe(isDeepStrictEqual([...GROESSEN], [250, 350, 450]), `Die Groessen sind 250, 350 und 450 Kacheln (${GROESSEN.join(", ")})`);
for (const g of GROESSEN) {
  const b = gut(); b.kopf.groesse = g; b.level.LEVEL_BREITE = g;
  b.level.GELAENDE = b.level.GELAENDE.map(([v, bis, z]) => [v, bis === 250 ? g : bis, z]);
  angenommen(`Groesse ${g}`, b);
}
abgewiesen("Breite passt nicht zum Kopf", mit((b) => { b.level.LEVEL_BREITE = 350; }), "LEVEL_BREITE");
abgewiesen("Typ widerspricht LEVELTYP", mit((b) => { b.kopf.typ = "zuzweit"; }), "LEVELTYP");
abgewiesen("unbekannter Typ", mit((b) => { b.kopf.typ = "zu-dritt"; }), "typ");
abgewiesen("unbekannte Kulisse", mit((b) => { b.kopf.kulisse = "mond"; }), "kulisse");
abgewiesen("Name fehlt", mit((b) => { delete b.kopf.name; }), "name");
abgewiesen("Name ausserhalb der Liste", mit((b) => { b.kopf.name = [EIGENSCHAFTEN.length, 0]; }), "name");
abgewiesen("Name als Text", mit((b) => { b.kopf.name = "Mein Level"; }), "name");
abgewiesen("Name mit Kommazahl", mit((b) => { b.kopf.name = [0.5, 0]; }), "name");
if (GESPERRTE_PAARE.length) abgewiesen("gesperrtes Namenspaar", mit((b) => { b.kopf.name = [...GESPERRTE_PAARE[0]]; }), "name");
abgewiesen("eingebaut im Netz", mit((b) => { b.kopf.eingebaut = "probe"; }), "eingebaut");
abgewiesen("AUSNAHMEN im Netz", mit((b) => { b.level.AUSNAHMEN = [{ tabelle: "BAELLE", x: 12, grund: "darf ich" }]; }), "AUSNAHMEN");
abgewiesen("Verweis ins Leere", mit((b) => { b.level.DOSEN = [{ von: 10, bis: 12, pokal: 3 }]; }), "DOSEN");
abgewiesen("hoechstens 20 Gruende", mit((b) => { b.level.BAELLE = Array.from({ length: 60 }, () => ["falsch"]); }));
{
  const r = bauplanLesen(mit((b) => { b.level.BAELLE = Array.from({ length: 60 }, () => ["falsch"]); }));
  pruefe(!r.ok && r.fehler.length <= 20, `Hoechstens 20 Gruende, hier ${r.ok ? "-" : r.fehler.length}`);
}

// Ein gueltiger Bauplan: gefroren, von der Eingabe entkoppelt, ohne Fremdes.
{
  const eingabe = gut();
  const r = bauplanLesen(eingabe);
  const b = r.ok ? r.bauplan : null;
  pruefe(b && Object.isFrozen(b) && Object.isFrozen(b.level) && Object.isFrozen(b.level.GELAENDE) && Object.isFrozen(b.level.GELAENDE[0]),
    "Gelesener Bauplan ist tief gefroren");
  eingabe.level.GELAENDE[0][1] = 99; eingabe.level.STADION.x = 1;
  pruefe(b && b.level.GELAENDE[0][1] === 40 && b.level.STADION.x === 230, "Gelesener Bauplan haengt nicht an der Eingabe");
  pruefe(b && b.art === BAUPLAN_ART && Object.getPrototypeOf(b.level.STADION) === Object.prototype, "Gelesener Bauplan besteht aus einfachen Objekten");
  const minus = bauplanLesen(mit((x) => { x.level.GELAENDE[0][0] = -0; }));
  pruefe(minus.ok && Object.is(minus.bauplan.level.GELAENDE[0][0], 0), "-0 wird 0");
  pruefe(r.ok && minus.ok && r.pruefsumme === minus.pruefsumme, "Pruefsumme unabhaengig von -0");
}
// Namen: jeder erlaubte Name ist lesbar, gesperrte Paare sind gesperrt.
{
  let erlaubt = 0;
  for (let e = 0; e < EIGENSCHAFTEN.length; e++) for (let d = 0; d < DINGE.length; d++)
    if (nameErlaubt(e, d)) { erlaubt++; if (!/^[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+$/.test(levelName(e, d))) pruefe(false, `Name ${e},${d}: "${levelName(e, d)}"`); }
  pruefe(erlaubt > 400, `${erlaubt} erlaubte Namen, alle als "Eigenschaft Ding" lesbar (z. B. "${levelName(0, 0)}", "${levelName(3, 9)}")`);
  pruefe(GESPERRTE_PAARE.every(([e, d]) => !nameErlaubt(e, d)), "Gesperrte Paare sind nicht erlaubt");
}

console.log("2. Gleichheit der eingebauten Level");
for (const e of ALLE_LEVEL) {
  const b = bauplanAusLevel(e);
  const r = bauplanLesen(JSON.stringify(b), { herkunft: "eingebaut" });
  const modul = levelPruefsumme(e.daten);
  pruefe(r.ok && r.pruefsumme === modul && isDeepStrictEqual(kopie(r.bauplan.level), kopie(Object.fromEntries(Object.entries(e.daten)))),
    `${e.name}: Bauplan gleich dem Modul (${modul}${r.ok ? ` / ${r.pruefsumme}` : `, abgewiesen: ${JSON.stringify(r.fehler.slice(0, 2))}`})`);
  abgewiesen(`${e.name}: als Netz-Bauplan abgewiesen`, JSON.stringify(b));
}

console.log("3. Regeln des Levelmakers");
const teile = JSON.parse(readFileSync(new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;
const regeln = (b) => { const r = bauplanLesen(b); if (!r.ok) throw new Error(JSON.stringify(r.fehler)); return marktRegeln(r.bauplan, teile); };
const rotBei = (befunde) => befunde.filter((b) => !b.ok && b.stufe === "regel");
for (const [name, b] of [["kleines Beispiel", kleinerBauplan()], ["dichtes Beispiel", dichterBauplan()]]) {
  const r = rotBei(regeln(b));
  pruefe(!r.length, `${name}: keine roten Befunde${r.length ? `: ${r.map((x) => x.text).join(" | ")}` : ""}`);
}
/** Eine kaputte Variante: Es gibt einen roten Befund, der zum Muster passt, mit Kindertext (und Stelle, wenn verlangt). */
function meldet(name, aendern, muster, stelle) {
  const b = gut(); aendern(b);
  let befunde;
  try { befunde = regeln(b); } catch (f) { pruefe(false, `${name}: Leser lehnt ab (${f.message.slice(0, 120)})`); return; }
  const treffer = rotBei(befunde).find((x) => muster.test(x.text));
  pruefe(treffer && treffer.kind && (stelle === undefined || Math.abs((treffer.x ?? -99) - stelle) < 1.5),
    `${name}: gemeldet${treffer ? ` ("${treffer.kind}", x ${treffer.x})` : ` - ${rotBei(befunde).map((x) => x.text).join(" | ") || "nichts"}`}`);
}
meldet("Luecke zu weit", (b) => { b.level.GELAENDE[1] = [50, 80, 13]; b.level.KANAL[0] = [40, 50]; b.level.RETTUNG = [2, 52, 86];
  b.level.BAELLE = b.level.BAELLE.filter(([x]) => x < 40 || x > 50); }, /Stadiontor .* zu erreichen/, 40);
// Eine Wand von 3,5 Kacheln ohne Zwischenstufe - die Sprunghoehe ist 3,08.
meldet("Wand zu hoch", (b) => { b.level.GELAENDE = [[0, 40, 13], [44, 80, 13], [70, 80, 9.5], [84, 250, 13]]; },
  /Stadiontor .* zu erreichen/, 70);
// Seit ADR 0097 hat der Levelmaker fuer jede Tabelle der eingebauten Level ein Werkzeug. Fremd bleiben
// nur AUSNAHMEN (lehnt schon der Leser ab) und in einem Allein-Level die Stellen, die nur zu zweit gehen.
meldet("Zu-zweit-Stelle im Allein-Level", (b) => { b.level.LEITERN = [{ x: 100, breite: 1, hoch: 4 }]; }, /Nur Grundbausteine/);
meldet("Unbekanntes Teil", (b) => { b.level.DINGE = [[30, "rakete"]]; }, /Atlas/, 30);
// Dinge und Schmuck duerfen Plattform, Hindernis oder Schmuck sein (wie in den eingebauten Leveln), aber kein Gegner.
meldet("Gegner als Ding", (b) => { b.level.DINGE = [[30, "fuchs"]]; }, /Atlas/, 30);
meldet("Kein Boden am Start", (b) => { b.level.GELAENDE[0] = [0, 40, 12]; }, /Start bei x 3/);
meldet("Ball schwebt", (b) => { b.level.BAELLE[0] = [41]; }, /Auflage/, 41);
meldet("Tor ausserhalb", (b) => { b.level.STADION.x = 245; b.level.GELAENDE[3] = [84, 250, 13]; }, /Stadion .* passt/);
meldet("Ball hinter dem Tor", (b) => { b.level.BAELLE.push([235]); }, /hinter dem Tor/, 235);
meldet("Luecke im Boden", (b) => { b.level.KANAL[1] = [80, 83]; }, /ohne Luecke/, 83);
meldet("Fahne im Wasser", (b) => { b.level.RETTUNG = [2, 42, 86]; }, /Rettungspunkte/, 42);
meldet("Fuchs ausserhalb seines Weges", (b) => { b.level.FUECHSE = [[120, 13, 95, 110]]; }, /Revier/, 120);
meldet("Zu wenige Baelle fuers Tor", (b) => { b.level.GRENZEN = { ...b.level.GRENZEN, torBaelle: 9 }; }, /Tor verlangt/);
// Mindestens drei Baelle (Entscheidung des Betreibers, Nachtrag zu ADR 0094): nur im Levelmaker.
meldet("Nur zwei Baelle", (b) => { b.level.BAELLE = b.level.BAELLE.slice(0, 2);
  b.level.GRENZEN = { bronze: 1, silber: 2, gold: 3, torBaelle: 1 }; }, /Mindestens 3 Baelle/);
{
  const b = gut(); b.level.BAELLE = b.level.BAELLE.slice(0, 3);
  b.level.GRENZEN = { bronze: 1, silber: 2, gold: 3, torBaelle: 1 };
  const r = regeln(b).find((x) => /Mindestens 3 Baelle/.test(x.text));
  pruefe(r?.ok === true, `Drei Baelle reichen (${r ? (r.ok ? "gruen" : "rot") : "keine Regel"})`);
  pruefe(regeln((() => { const c = gut(); c.level.BAELLE = c.level.BAELLE.slice(0, 2); return c; })())
    .find((x) => /Mindestens 3 Baelle/.test(x.text))?.kind === "Leg noch mehr Bälle hin. Mindestens 3.", "Kindertext: „Leg noch mehr Bälle hin. Mindestens 3.“");
}
{
  // Zu zweit ist die Erreichbarkeit nur ein Hinweis: Raeuberleiter und Platten rechnet sie nicht.
  const b = gut(); b.kopf.typ = "zuzweit"; b.level.LEVELTYP = "zuzweit";
  b.level.GELAENDE[1] = [50, 80, 13]; b.level.KANAL[0] = [40, 50]; b.level.RETTUNG = [2, 52, 86];
  b.level.BAELLE = b.level.BAELLE.filter(([x]) => x < 40 || x > 50);
  const bs = regeln(b);
  const h = bs.find((x) => /Stadiontor .* zu erreichen/.test(x.text));
  pruefe(h && !h.ok && h.stufe === "hinweis", `Zu zweit: unerreichbares Tor ist ein Hinweis (${h?.stufe})`);
}

console.log("4. Sprung-Huelle");
{
  let abw = 0;
  for (const dy of [-2, 0, 1.5, 3]) for (const phase of [-0.5, -3.5, -6.9, null]) {
    const schnell = phase === null ? sprungWeite(dy, false) : sprungWeiteBei(dy, phase);
    if (schnell !== sprungWeiteEinzeln(dy, phase)) abw++;
  }
  pruefe(abw === 0, `Schnelle Rechnung gleich der Einzelrechnung in 16 Faellen (${abw} Abweichungen)`);
  for (const dy of [-12, -3, -1, 0, 0.5, 2, 2.5, 3])
    for (const anlauf of [true, false])
      pruefe(tabellenWeite(dy, anlauf) === sprungWeite(dy, anlauf), `Tabelle gleich Rechnung bei dy ${dy}, ${anlauf ? "Anlauf" : "Stand"}`);
  pruefe(tabellenHoehe(true) === sprungHoehe(true) && tabellenHoehe(false) === sprungHoehe(false), "Tabelle gleich Rechnung bei der Sprunghoehe");
  pruefe(tabellenWeite(3.2) === -1 && tabellenWeite(-30) === tabellenWeite(-20), "Ueber der Sprunghoehe -1, unter 20 Kacheln Fall der Wert fuer 20");
}

console.log(rot ? `ROT: ${rot} von ${rot + gruen}` : `GRUEN: alle ${gruen} Pruefungen.`);
process.exit(rot ? 1 : 0);
