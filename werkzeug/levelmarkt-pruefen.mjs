#!/usr/bin/env node
/**
 * PRUEFT DEN MARKT FUER LEVEL AUS DEM LEVELMAKER (ADR 0094 Stufe 3, ADR 0099).
 *
 *   1. Die Rechnung ohne Dienst: Merkmale aus der Wortliste, Einreichen (strenger Leser,
 *      drei Baelle, Lauf passt zum Bauplan, Spielerzahl), Fanshop-Punkte nur beim ersten
 *      Schaffen, der Lauf am Entwurf, der Schalter der Eltern.
 *   2. Der Dienst (PGlite, ueber HTTP): ohne ABGLEICH_MARKT keine Wege; Einreichen, erst nach
 *      dem Urteil des Pruefers sichtbar; bewerten (nicht das eigene, aenderbar), melden
 *      (dreimal von verschiedenen Profilen: ausgeblendet), Favoriten, Grenzen je Tag und
 *      Profil, Ratenbegrenzung, zurueckziehen, "Beste" vorsichtig gerechnet; ein Profil
 *      loeschen nimmt seine Level, Stimmen, Meldungen und Favoriten mit; Migration
 *      wiederholbar, jede neue Tabelle mit Rechten fuer die Laufzeitrolle.
 *   3. Im Spiel (nur mit --browser, Vite mit VITE_ABGLEICH_DIENST=/api und VITE_MARKT=an,
 *      ABGLEICH_ZIEL auf --dienst-port): Kachel "Markt", ohne Online kein Netz; ein Level im
 *      Levelmaker vom Start bis ins Ziel probiert (von Hand, Bild fuer Bild), eingereicht ueber
 *      die Seiten des Markts, vom echten Pruef-Arbeiter nachgespielt und dann sichtbar; ein
 *      zweites Profil merkt es als Favorit, bewertet es, spielt es ohne Netz aus der
 *      Levelauswahl (Punkte nur beim ersten Mal); dreimal gemeldet ist es ausgeblendet;
 *      Profil weg, Favoriten weg; Schalter der Eltern aus: kein Einreichen.
 *   4. Zu zweit bauen (nur mit --browser, ADR 0102): zwei Geraete ueber einen Treff auf --treff-port
 *      (werkzeug/zuzweit-bauen-spiel.mjs) - zusammen bauen, zu zweit probieren, einreichen, beide Namen.
 *      Dazu Namen im Treff (ADR 0103, Nachtrag): A hat einen gueltig signierten Namen vom Betreiber,
 *      B einen gefaelschten; B zeigt den von A, A fuer B die Wortliste. Dafuer bekommt das selbst
 *      gestartete Vite einen Schluessel nur fuer diese Pruefung (VITE_BETREIBER_SCHLUESSEL).
 *
 *   node werkzeug/levelmarkt-pruefen.mjs                          Teil 1 und 2
 *   PGHOST=... PGUSER=... PGDATABASE=... ABGLEICH_DB_PASSWORT_DATEI=... node werkzeug/levelmarkt-pruefen.mjs
 *        Teil 2 gegen ein echtes Postgres, in einem eigenen Schema, das danach geloescht wird
 *   node werkzeug/levelmarkt-pruefen.mjs --browser [--port 9912 --dienst-port 9913 --vite-port 9911 --treff-port 9914] [--fotos ordner]
 *        (Chrome belegt --port bis --port+6)
 *        startet Vite selbst, mit VITE_ABGLEICH_DIENST=/api, VITE_MARKT=an, ABGLEICH_ZIEL auf den Dienst
 *        und VITE_TREFF_DIENST auf den Treff (Teil 4)
 *   node werkzeug/levelmarkt-pruefen.mjs --browser --spiel-url http://localhost:9911/ --dienst-port 9913
 *        nimmt ein laufendes Vite, das schon so gestartet ist (SPIEL_URL aus der Umgebung zaehlt
 *        hier nicht: Die CI setzt sie fuer einen ganzen Job, auf ein Vite ohne Markt)
 *
 * Die Pruefseite und der Arbeiter brauchen Chromium wie der Pruefer (CHROMIUM_PFAD).
 */
import { spawn } from "node:child_process";
import { generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { ABGLEICH_RECHTE, einrichten, pglite, postgres, zielAusUmgebung } from "../server/datenbank.mjs";
import { levelmarktWege, marktUrteilEintragen, naechstesMarktLevel } from "../server/levelmarkt.mjs";
import { LEVELMARKT_MIGRATIONEN_ZAHL, LEVELMARKT_RECHTE } from "../server/levelmarkt-schema.mjs";
import { geheimnisText } from "../src/logik/kopplung.ts";
import { bauplanLesen, bauplanPruefsumme } from "../src/logik/bauplan.ts";
import * as LM from "../src/logik/levelmaker.ts";
import * as LAUF from "../src/logik/lauf.ts";
import { einreichungPruefen, merkmaleLesen } from "../src/logik/levelmarkt-einreichen.ts";
import { besterWert, MARKT, MARKT_PUNKTE } from "../src/logik/levelmarkt.ts";
import { alsText, kontostand, leer, lesen as fanshopLesen, marktGeschafft } from "../src/logik/fanshop.ts";
import { keine } from "../src/logik/erfolge.ts";
import { durchgespieltPasst, entwurfLesen, entwurfMachen, entwurfText, schonEingereicht } from "../src/logik/entwurf.ts";
import { MERKMALE, merkmalErlaubt } from "../src/logik/levelnamen.ts";
import { aendern, lesen as einstellungenLesen, VOR } from "../src/logik/einstellungen.ts";
import { folgeLeser } from "../src/spiel/bot-folge.ts";
import { alsByte } from "../src/logik/eingabe.ts";
import { signaturText } from "../src/logik/betreiber.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9912)), DIENST_PORT = Number(arg("--dienst-port", 9913)), FOTOS = arg("--fotos", null);
const BROWSER = process.argv.includes("--browser"), VITE_PORT = Number(arg("--vite-port", 9911));
const TREFF_PORT = Number(arg("--treff-port", DIENST_PORT + 1));
let SPIEL_URL = BROWSER ? arg("--spiel-url", null) : null;
let rot = 0, gruen = 0;
const pruefe = (ok, text) => { if (ok) gruen++; else rot++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const TEILE = JSON.parse(readFileSync(new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;

/**
 * DAS BEISPIELLEVEL: klein, ohne Gegner, Baelle am Weg, ein Graben, Ziel hinten. Die feste
 * Folge (laufen, treten, springen) schafft es; Teil 3 spielt sie Bild fuer Bild von Hand.
 */
function beispiel(typ = "allein", name = [1, 2]) {
  const nach = (a) => { if ("hinweis" in a) throw new Error(a.hinweis); return a.bau; };
  let b = LM.neuerBau(typ, "spetzerfehn", 250, name);
  b = nach(LM.wasserZiehen(b, 30, 34, TEILE));
  // Der Name steht nur im Kopf, nicht in der Pruefsumme: Andere Namen bekommen darum einen Ball mehr an anderer Stelle.
  const mehr = name[0] === 1 && name[1] === 2 ? [] : [80 + 6 * name[0] + name[1]];
  for (const x of [12, 16, 20, 40, 44, 60, ...mehr]) b = nach(LM.ballSetzen(b, x, 12, TEILE));
  b = nach(LM.zielSetzen(b, 230, TEILE));
  return LM.bauZuBauplan(b, TEILE);
}
const FOLGE = Array.from({ length: 120 }, () => [{ t: "R", n: 20 }, { t: "RS", n: 4 }, { t: "RJ", n: 16 }]).flat();
const BILDER = 4800;
const MASKEN = (() => { const l = folgeLeser(FOLGE); return Uint8Array.from({ length: BILDER }, (_, i) => alsByte(l(i))); })();
const laufFuer = (plan, spieler = 1, masken = MASKEN) => LAUF.laufBauen({ bau: "werkzeug", level: "bauplan",
  levelPruefsumme: bauplanPruefsumme(plan), spieler, startwert: 7, physikRest: 0,
  masken: spieler === 2 ? Uint8Array.from({ length: masken.length * 2 }, (_, i) => masken[i >> 1]) : masken, deltaMs: null });

// --- 1. DIE RECHNUNG ----------------------------------------------------------------------
console.log("1. Die Rechnung");
const PLAN = beispiel();
const LAUF1 = laufFuer(PLAN);
{
  pruefe(bauplanLesen(JSON.stringify(PLAN), { herkunft: "netz" }).ok, "das Beispiellevel besteht den strengen Leser");
  pruefe(MERKMALE.length === 12 && MERKMALE.every((_, i) => merkmalErlaubt(i)) && !merkmalErlaubt(12) && !merkmalErlaubt(-1) && !merkmalErlaubt(1.5),
    `zwoelf Merkmale aus der Wortliste, nur ihre Nummern (${MERKMALE.join(", ")})`);
  pruefe(gleich(merkmaleLesen([3, 1]), [1, 3]) && gleich(merkmaleLesen(undefined), []) && merkmaleLesen([1, 1]) === null
    && merkmaleLesen([0, 1, 2, 3]) === null && merkmaleLesen(["Für Profis"]) === null && merkmaleLesen("1") === null,
    "Merkmale: bis zu drei verschiedene Nummern, kein Text");
  const ok = einreichungPruefen({ bauplan: PLAN, lauf: LAUF1, merkmale: [0] });
  pruefe(ok.ok && ok.pruefsumme === bauplanPruefsumme(PLAN), "Einreichen: Bauplan und Lauf passen zusammen");
  pruefe(einreichungPruefen({ bauplan: { ...PLAN, kopf: { ...PLAN.kopf, name: undefined } }, lauf: LAUF1 }).fehler === "bauplan",
    "ohne Namen aus der Wortliste: abgelehnt (Bauplan)");
  pruefe(einreichungPruefen({ bauplan: { ...PLAN, kopf: { ...PLAN.kopf, groesse: 300 } }, lauf: LAUF1 }).fehler === "bauplan",
    "Groesse 300 statt 250/350/450: abgelehnt");
  const zwei = { ...PLAN, level: { ...PLAN.level, BAELLE: PLAN.level.BAELLE.slice(0, 2) } };
  const r2 = einreichungPruefen({ bauplan: zwei, lauf: laufFuer(zwei) });
  pruefe(!r2.ok && (r2.fehler === "baelle" || r2.fehler === "bauplan"), `zwei Baelle: abgelehnt (${r2.fehler})`);
  pruefe(einreichungPruefen({ bauplan: PLAN, lauf: { ...LAUF1, levelPruefsumme: "0".repeat(LAUF1.levelPruefsumme.length) } }).fehler === "lauf",
    "ein Lauf fuer ein anderes Level: abgelehnt");
  pruefe(einreichungPruefen({ bauplan: PLAN, lauf: laufFuer(PLAN, 2) }).fehler === "spieler", "allein mit einem Lauf zu zweit: abgelehnt");
  pruefe(einreichungPruefen({ bauplan: PLAN, lauf: LAUF1, merkmale: [99] }).fehler === "merkmale", "ein Merkmal, das es nicht gibt: abgelehnt");
  pruefe(einreichungPruefen({ bauplan: PLAN, lauf: "kein Lauf" }).fehler === "lauf", "kein Lauf: abgelehnt");
  // Fanshop: je Markt-Level einmal MARKT_PUNKTE.
  const s0 = leer(), s1 = marktGeschafft(s0, "abcdefghij"), s2 = marktGeschafft(s1, "abcdefghij");
  const konto = (s) => kontostand(s, keine(), [], keine(), []);
  pruefe(konto(s1) - konto(s0) === MARKT_PUNKTE && s2 === s1, `Fanshop: erstes Schaffen +${MARKT_PUNKTE} Punkte, zweites nichts`);
  pruefe(gleich(fanshopLesen(alsText(s1, 1)).markt, ["abcdefghij"]) && gleich(fanshopLesen(alsText(s0, 1)).markt, []),
    "Fanshop: der Eintrag „markt:<level>“ geht durch Text und zurueck");
  pruefe(marktGeschafft(s0, "Kein Level!") === s0, "Fanshop: eine Kennung, die keine ist, bringt nichts");
  // Der Lauf am Entwurf.
  const e = entwurfMachen("abcd1234", "profil1", 1, true, PLAN, undefined,
    { durchgespielt: { pruefsumme: bauplanPruefsumme(PLAN), lauf: LAUF1 } });
  const g = entwurfLesen(entwurfText(e));
  pruefe(g.ok && durchgespieltPasst(g.entwurf) && !schonEingereicht(g.entwurf), "Entwurf: der Lauf bleibt beim Lesen, er passt zum Bauplan");
  const anders = beispiel("allein", [2, 3]);
  const g2 = entwurfLesen(entwurfText({ ...e, bauplan: { ...anders } }));
  pruefe(g2.ok && !durchgespieltPasst(g2.entwurf), "Entwurf geaendert: der alte Lauf passt nicht mehr, erst wieder durchspielen");
  const kaputt = entwurfLesen(JSON.stringify({ ...JSON.parse(entwurfText(e)), durchgespielt: { pruefsumme: "x", lauf: 5 } }));
  pruefe(kaputt.ok && !kaputt.entwurf.durchgespielt, "ein kaputter Lauf am Entwurf faellt weg, der Entwurf bleibt");
  // Der Schalter der Eltern: zuerst an, aus bleibt aus.
  pruefe(VOR.marktTeilen === true && einstellungenLesen('{"version":1}').marktTeilen === true
    && einstellungenLesen(JSON.stringify(aendern(VOR, { marktTeilen: false }))).marktTeilen === false,
    "„Level im Markt teilen“: zuerst an, auch ohne das Feld; aus wird gemerkt");
  pruefe(Object.keys(LEVELMARKT_RECHTE).every((t) => ABGLEICH_RECHTE[t] === LEVELMARKT_RECHTE[t]),
    "jede Tabelle des Markts steht mit ihren Rechten in ABGLEICH_RECHTE");
}

// --- 2. DER DIENST -------------------------------------------------------------------------
// Mit den Variablen des Dienstes (PGHOST ...) gegen ein echtes Postgres, in einem eigenen Schema, das danach geht.
const PG_SCHEMA = `pruefung_${randomBytes(4).toString("hex")}`;
const pgVerwaltung = zielAusUmgebung() !== null ? await postgres(zielAusUmgebung(), { verbindungen: 1 }) : null;
if (pgVerwaltung) await pgVerwaltung.abfrage(`CREATE SCHEMA ${PG_SCHEMA}`);
console.log(`\n2. Der Dienst (${pgVerwaltung ? `Postgres, Schema ${PG_SCHEMA}` : "PGlite"}, ueber HTTP)`);
let uhr = Date.UTC(2027, 0, 5, 10, 0, 0);
const db = pgVerwaltung ? await postgres(zielAusUmgebung(), { schema: PG_SCHEMA }) : await pglite();
let dienst = await dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: { jeMinute: 10_000 } });
async function rufe(weg, koerper, methode = "POST", d = dienst) {
  const r = await fetch(d.adresse + weg, { method: methode, headers: { "content-type": "application/json" }, body: JSON.stringify(koerper) });
  return { status: r.status, daten: await r.json().catch(() => ({})) };
}
/** Ein Profil beim Dienst, mit Namen aus den Wortlisten. */
async function profil(id, name = "Flinker Wolf", d = dienst) {
  const geheimnis = geheimnisText(randomBytes(16));
  const stand = { profil: { id, name, zahl: 7, farbe: 1, code: null, geaendert: uhr }, teile: {} };
  const r = await rufe("/profil/abgleich", { id, geheimnis, stand }, "POST", d);
  if (r.status !== 200) throw new Error(`Profil ${id}: ${r.status} ${JSON.stringify(r.daten)}`);
  return { id, geheimnis };
}
const zaehle = async (t, wo = "", w = []) => Number((await db.abfrage(`SELECT count(*)::int AS n FROM ${t} ${wo}`, w)).rows[0].n);
/** Was der Pruefer sagen wuerde, ohne Browser: offen (die echte Pruefung macht Teil 3). */
async function pruefer(urteil = { ok: true, rang: "gold", baelle: 6, zeitMs: 80_000 }) {
  const l = await naechstesMarktLevel(db, () => uhr);
  return l ? marktUrteilEintragen(db, () => uhr, l.id, urteil, "test") : null;
}
try {
  const a = await profil("markt0aaaa01");
  pruefe((await rufe("/markt/liste", { reiter: "neu" })).status === 404, "ohne ABGLEICH_MARKT gibt es die Wege nicht");
  await dienst.schliessen();
  const G = { einreichenJeTag: 3, imMarktJeProfil: 4, meldenJeIp: 8, bewertenJeStunde: 5 };
  dienst = await dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: { jeMinute: 10_000 }, markt: true, marktGrenzen: G });
  pruefe(await zaehle("levelmarkt_migration") === LEVELMARKT_MIGRATIONEN_ZAHL && LEVELMARKT_MIGRATIONEN_ZAHL === 3
    && await zaehle("levelmarkt_migration", "WHERE name IN ('markt-1-tabellen', 'moderation-1', 'markt-2-miterbauer')") === 3,
    "die Migrationen des Markts (markt-1, moderation-1, markt-2-miterbauer) sind in ihrer eigenen Tabelle verbucht");
  await einrichten(db);
  pruefe(await zaehle("levelmarkt_migration") === LEVELMARKT_MIGRATIONEN_ZAHL, "ein zweites Einrichten aendert nichts (wiederholbar)");
  const [b, c, d, e] = [await profil("markt0bbbb02", "Mutige Möwe"), await profil("markt0cccc03"), await profil("markt0dddd04"), await profil("markt0eeee05")];

  // Einreichen.
  let r = await rufe("/markt/einreichen", { ...a, bauplan: PLAN, lauf: laufFuer(PLAN, 2), merkmale: [1] });
  pruefe(r.status === 400 && /spieler/.test(r.daten.fehler), `allein mit Lauf zu zweit: 400 (${r.daten.fehler})`);
  r = await rufe("/markt/einreichen", { ...a, bauplan: { ...PLAN, kopf: { ...PLAN.kopf, name: [999, 0] } }, lauf: LAUF1 });
  pruefe(r.status === 400, "Name nicht aus der Wortliste: 400");
  r = await rufe("/markt/einreichen", { id: a.id, geheimnis: geheimnisText(randomBytes(16)), bauplan: PLAN, lauf: LAUF1 });
  pruefe(r.status === 403, "falsches Geheimnis: 403");
  r = await rufe("/markt/einreichen", { ...a, bauplan: PLAN, lauf: LAUF1, merkmale: [3, 1] });
  const L1 = r.daten.level;
  pruefe(r.status === 200 && /^[a-z2-9]{10}$/.test(L1) && r.daten.status === "wartet", `eingereicht: ${L1}, wartet auf den Pruefer`);
  pruefe((await rufe("/markt/einreichen", { ...a, bauplan: PLAN, lauf: LAUF1 })).daten.level === L1, "dasselbe Level noch einmal: derselbe Eintrag");
  const zeile = (await db.abfrage("SELECT * FROM markt_level WHERE id = $1", [L1])).rows[0];
  pruefe(zeile.merkmale === "1,3" && zeile.typ === "allein" && zeile.groesse === 250 && zeile.name_eigenschaft === 1 && zeile.name_ding === 2
    && !("name" in zeile) && !("text" in zeile), "gespeichert: Nummern fuer Name und Merkmale, kein Text, kein Klarname");
  pruefe((await rufe("/markt/liste", { reiter: "neu" })).daten.karten?.length === 0, "vor dem Pruefer: nicht in der Liste");
  pruefe((await rufe("/markt/level", { level: L1 })).status === 404, "vor dem Pruefer: fuer andere nicht zu oeffnen");
  r = await rufe("/markt/liste", { reiter: "meine", ...a });
  pruefe(r.daten.karten?.[0]?.status === "wartet" && r.daten.karten[0].eigen, "unter „Meine“: wartet");
  pruefe(await pruefer() === "offen", "der Pruefer sagt ja: offen");
  r = await rufe("/markt/liste", { reiter: "neu" });
  const k1 = r.daten.karten?.[0];
  pruefe(k1?.id === L1 && /^Flinker Wolf 7 · \d{4}$/.test(k1.erbauer) && gleich(k1.merkmale, [1, 3]) && !k1.eigen,
    `jetzt in der Liste „Neu“, mit dem Namen des Erbauers aus der Wortliste (${k1?.erbauer})`);
  r = await rufe("/markt/level", { level: L1 });
  pruefe(r.status === 200 && bauplanPruefsumme(r.daten.bauplan) === bauplanPruefsumme(PLAN), "das Level kommt mit demselben Bauplan zurueck");

  // Bewerten.
  pruefe((await rufe("/markt/bewerten", { ...a, level: L1, fussbaelle: 5 })).status === 403, "das eigene Level bewertet man nicht");
  pruefe((await rufe("/markt/bewerten", { ...b, level: L1, fussbaelle: 6 })).status === 400, "6 Fussbaelle gibt es nicht");
  r = await rufe("/markt/bewerten", { ...b, level: L1, fussbaelle: 2 });
  pruefe(r.status === 200 && r.daten.summe === 2 && r.daten.stimmen === 1, "B gibt 2 Fussbaelle");
  r = await rufe("/markt/bewerten", { ...b, level: L1, fussbaelle: 4 });
  pruefe(r.daten.summe === 4 && r.daten.stimmen === 1, "B aendert auf 4: eine Stimme je Profil");
  r = await rufe("/markt/bewerten", { ...c, level: L1, fussbaelle: 5 });
  pruefe(r.daten.summe === 9 && r.daten.stimmen === 2, "C gibt 5: zwei Stimmen, Summe 9");
  r = await rufe("/markt/liste", { reiter: "neu", ...b });
  pruefe(r.daten.karten?.[0]?.meineStimme === 4, "B sieht seine eigene Stimme");
  for (let i = 0; i < G.bewertenJeStunde; i++) await rufe("/markt/bewerten", { ...b, level: L1, fussbaelle: 4 });
  pruefe((await rufe("/markt/bewerten", { ...b, level: L1, fussbaelle: 3 })).status === 429, "zu oft in einer Stunde: 429");

  // Favoriten.
  r = await rufe("/markt/favorit", { ...b, level: L1, an: true });
  pruefe(r.daten.favorit === true && (await rufe("/markt/favoriten", b)).daten.karten?.[0]?.id === L1, "B merkt es als Favorit");
  pruefe((await rufe("/markt/liste", { reiter: "neu", ...b })).daten.karten?.[0]?.favorit === true, "in der Liste mit Herz");

  // Grenzen beim Einreichen.
  const plaene = [[2, 3], [3, 4], [4, 5], [5, 6]].map((n) => beispiel("allein", n));
  const codes = [];
  for (const p of plaene) codes.push((await rufe("/markt/einreichen", { ...a, bauplan: p, lauf: laufFuer(p) })).status);
  pruefe(gleich(codes, [200, 200, 429, 429]), `drei am Tag (das erste zaehlt mit): ${codes.join(", ")}`);
  uhr += 25 * 3600_000;
  for (let i = 0; i < 3; i++) await pruefer();
  const codes2 = [];
  for (const p of plaene.slice(2)) codes2.push((await rufe("/markt/einreichen", { ...a, bauplan: p, lauf: laufFuer(p) })).status);
  pruefe(gleich(codes2, [200, 409]), `am naechsten Tag weiter, bis ${G.imMarktJeProfil} im Markt stehen: ${codes2.join(", ")}`);
  await pruefer();

  // Beste: vorsichtig gerechnet.
  const [L2] = (await db.abfrage("SELECT id FROM markt_level WHERE id <> $1 AND status = 'offen' ORDER BY eingereicht LIMIT 1", [L1])).rows.map((z) => z.id);
  await rufe("/markt/bewerten", { ...d, level: L2, fussbaelle: 5 });
  r = await rufe("/markt/liste", { reiter: "beste" });
  pruefe(r.daten.karten?.[0]?.id === L1 && besterWert(9, 2) > besterWert(5, 1),
    `„Beste“: 4 und 5 (zwei Stimmen) vor einer einzigen 5 (${besterWert(9, 2).toFixed(2)} gegen ${besterWert(5, 1).toFixed(2)})`);
  r = await rufe("/markt/liste", { reiter: "beliebt" });
  pruefe(r.daten.karten?.[0]?.id === L1, "„Beliebt“: das mit Favorit und zwei Stimmen zuerst");
  pruefe((await rufe("/markt/liste", { reiter: "neu", typ: "zuzweit" })).daten.karten?.length === 0, "Filter „Zu zweit“: keins");
  pruefe((await rufe("/markt/liste", { reiter: "neu", seite: 99 })).status === 400 && (await rufe("/markt/liste", { reiter: "alles" })).status === 400,
    "unbekannte Seite oder Reiter: 400");

  // Melden: dreimal von verschiedenen Profilen, dann ausgeblendet.
  pruefe((await rufe("/markt/melden", { ...a, level: L1, grund: "gemein" })).status === 403, "das eigene Level meldet man nicht");
  pruefe((await rufe("/markt/melden", { ...b, level: L1, grund: "frech" })).status === 400, "ein Grund, den es nicht gibt: 400");
  r = await rufe("/markt/melden", { ...b, level: L1, grund: "gemein" });
  pruefe(r.status === 200 && !r.daten.ausgeblendet, "B meldet: noch sichtbar");
  r = await rufe("/markt/melden", { ...b, level: L1, grund: "bild" });
  pruefe(!r.daten.ausgeblendet && await zaehle("markt_meldung", "WHERE level_id = $1", [L1]) === 1, "B noch einmal: zaehlt nicht doppelt");
  r = await rufe("/markt/melden", { ...c, level: L1, grund: "nicht-schaffbar" });
  pruefe(!r.daten.ausgeblendet, "C meldet: zwei verschiedene, noch sichtbar");
  r = await rufe("/markt/melden", { ...d, level: L1, grund: "gemein" });
  pruefe(r.daten.ausgeblendet === true, `D meldet: drei verschiedene, ausgeblendet`);
  const z1 = (await db.abfrage("SELECT status, meldungen FROM markt_level WHERE id = $1", [L1])).rows[0];
  pruefe(z1.status === "ausgeblendet" && z1.meldungen === 3, "fuer den Leitstand: Status „ausgeblendet“, 3 Meldungen");
  pruefe(!(await rufe("/markt/liste", { reiter: "neu" })).daten.karten.some((k) => k.id === L1), "nicht mehr in der Liste");
  pruefe((await rufe("/markt/level", { level: L1, ...e })).status === 404, "fuer andere nicht mehr zu oeffnen");
  pruefe((await rufe("/markt/liste", { reiter: "meine", ...a })).daten.karten.find((k) => k.id === L1)?.status === "ausgeblendet",
    "der Erbauer sieht: gemeldet");
  pruefe(!(await rufe("/markt/favoriten", b)).daten.karten.some((k) => k.id === L1), "unter den Favoriten beim Dienst steht es nicht mehr");
  let ipCodes = 0;
  for (let i = 0; i < 12; i++) if ((await rufe("/markt/melden", { ...e, level: L2, grund: "gemein" })).status === 429) ipCodes++;
  pruefe(ipCodes > 0, `Melden je IP und Stunde begrenzt (${ipCodes} von 12 mit 429)`);

  // Zurueckziehen.
  pruefe((await rufe("/markt/zurueckziehen", { ...b, level: L2 })).status === 404, "ein fremdes Level zieht man nicht zurueck");
  pruefe((await rufe("/markt/zurueckziehen", { ...a, level: L2 })).status === 200 && await zaehle("markt_level", "WHERE id = $1", [L2]) === 0,
    "das eigene: weg, samt Stimmen");

  // Zu zweit: ein Lauf mit zwei Spielern fuer ein Level zu zweit (das Level selbst prueft der Leser).
  const zuZweit = beispiel("zuzweit", [6, 7]);
  const zz = einreichungPruefen({ bauplan: zuZweit, lauf: laufFuer(zuZweit, 2) });
  const zz1 = einreichungPruefen({ bauplan: zuZweit, lauf: laufFuer(zuZweit, 1) });
  pruefe((zz.ok || zz.fehler === "bauplan") && (zz1.fehler === "spieler" || zz1.fehler === "bauplan"),
    `zu zweit: nur mit einem Lauf zu zweit (${zz.ok ? "angenommen" : zz.fehler}; allein: ${zz1.fehler})`);

  // Zu zweit gebaut (ADR 0102): die Zusage des zweiten Erbauers, beide Namen, beide duerfen zurueckziehen.
  {
    const [f, g, h] = [await profil("markt0ffff06", "Kluge Möwe"), await profil("markt0gggg07", "Mutige Möwe"), await profil("markt0hhhh08")];
    const pz = beispiel("allein", [8, 9]), sz = bauplanPruefsumme(pz);
    pruefe((await rufe("/markt/zusage", { id: g.id, geheimnis: geheimnisText(randomBytes(16)), pruefsumme: sz })).status === 403
      && (await rufe("/markt/zusage", { ...g, pruefsumme: "Hallo" })).status === 400, "Zusage: nur angemeldet, nur fuer eine Pruefsumme");
    let z = await rufe("/markt/zusage", { ...g, pruefsumme: sz });
    const zusage = z.daten.zusage;
    pruefe(z.status === 200 && /^[0-9a-f]{32}$/.test(zusage), "G holt eine Zusage fuer genau dieses Level");
    r = await rufe("/markt/einreichen", { ...f, bauplan: pz, lauf: laufFuer(pz), zusage });
    const LZ = r.daten.level;
    pruefe(r.status === 200 && r.daten.miterbauer === true, "F reicht mit der Zusage ein: zwei Erbauer");
    pruefe((await db.abfrage("SELECT miterbauer FROM markt_level WHERE id = $1", [LZ])).rows[0].miterbauer === g.id
      && await zaehle("markt_zusage", "WHERE zusage = $1", [zusage]) === 0, "gespeichert ist die Profil-ID; die Zusage ist verbraucht");
    r = await rufe("/markt/einreichen", { ...f, bauplan: pz, lauf: laufFuer(pz), zusage });
    pruefe(r.daten.level === LZ && r.daten.miterbauer === true, "noch einmal eingereicht (nach einem Netzfehler): derselbe Eintrag, der Name bleibt");
    // Zusagen, die nicht gelten: fuer ein anderes Level, die eigene, abgelaufen, falsche Form.
    const pa = beispiel("allein", [9, 10]), pb = beispiel("allein", [10, 11]);
    const fremd = (await rufe("/markt/zusage", { ...g, pruefsumme: sz })).daten.zusage;
    r = await rufe("/markt/einreichen", { ...f, bauplan: pa, lauf: laufFuer(pa), zusage: fremd });
    pruefe(r.status === 200 && r.daten.miterbauer === false, "eine Zusage fuer ein anderes Level: eingereicht, aber ohne zweiten Namen");
    const eigene = (await rufe("/markt/zusage", { ...f, pruefsumme: bauplanPruefsumme(pb) })).daten.zusage;
    r = await rufe("/markt/einreichen", { ...f, bauplan: pb, lauf: laufFuer(pb), zusage: eigene });
    pruefe(r.status === 200 && r.daten.miterbauer === false, "die eigene Zusage macht keinen zweiten Erbauer");
    const ph = beispiel("allein", [11, 12]);
    const spaet = (await rufe("/markt/zusage", { ...g, pruefsumme: bauplanPruefsumme(ph) })).daten.zusage;
    uhr += 31 * 24 * 3600_000;
    r = await rufe("/markt/einreichen", { ...h, bauplan: ph, lauf: laufFuer(ph), zusage: spaet });
    pruefe(r.status === 200 && r.daten.miterbauer === false, "nach 30 Tagen gilt eine Zusage nicht mehr");
    r = await rufe("/markt/einreichen", { ...h, bauplan: pa, lauf: laufFuer(pa), zusage: "geheim" });
    pruefe(r.status === 200 && r.daten.miterbauer === false, "eine Zusage in falscher Form: eingereicht, ohne zweiten Namen");
    for (let i = 0; i < 5; i++) await pruefer();
    r = await rufe("/markt/liste", { reiter: "neu" });
    const kz = r.daten.karten.find((k) => k.id === LZ);
    pruefe(/^Kluge Möwe 7 · \d{4}$/.test(kz?.erbauer ?? "") && /^Mutige Möwe 7 · \d{4}$/.test(kz?.miterbauer ?? ""),
      `im Markt stehen beide Namen aus der Wortliste (${kz?.erbauer} und ${kz?.miterbauer})`);
    const kg = (await rufe("/markt/liste", { reiter: "meine", ...g })).daten.karten.find((k) => k.id === LZ);
    const kf = (await rufe("/markt/liste", { reiter: "meine", ...f })).daten.karten.find((k) => k.id === LZ);
    pruefe(kg?.eigen && kg.ichMit && kf?.eigen && !kf.ichMit, "beide sehen es unter „Meine“ (G als zweiter Erbauer)");
    pruefe((await rufe("/markt/bewerten", { ...g, level: LZ, fussbaelle: 5 })).status === 403
      && (await rufe("/markt/melden", { ...g, level: LZ, grund: "gemein" })).status === 403, "der zweite Erbauer bewertet und meldet es nicht");
    pruefe((await rufe("/markt/level", { ...g, level: LZ })).daten.karte?.miterbauer !== undefined, "das Level zeigt beide Namen");
    // Namen vom Betreiber (ADR 0099, Nachtrag): wie in der Bestenliste aus den Eingriffen des Leitstands, fuer Erbauer und
    // Miterbauer; ein Name, der die Regel nicht besteht, oder ein zurueckgenommener zaehlt nicht. Nur auf PGlite: Dort
    // genuegen die zwei Tabellen, die der Abgleich liest (gegen Postgres prueft das leitstand-pruefen.mjs mit echten Rollen).
    if (!pgVerwaltung) {
      for (const sql of ["CREATE SCHEMA leitstand",
        "CREATE TABLE leitstand.aenderung (nr bigserial PRIMARY KEY, profil text NOT NULL, art text NOT NULL, inhalt jsonb NOT NULL, signatur text, zeit bigint NOT NULL, aktiv boolean NOT NULL DEFAULT true)",
        "CREATE TABLE leitstand.profil_stand (profil text PRIMARY KEY, nr bigint NOT NULL, geaendert bigint NOT NULL, zugestellt_nr bigint, zugestellt_zeit bigint)"]) await db.abfrage(sql);
      const nameSetzen = (p, text, aktiv = true) => db.abfrage("INSERT INTO leitstand.aenderung (profil, art, inhalt, zeit, aktiv) VALUES ($1, 'name', $2, $3, $4)",
        [p.id, JSON.stringify({ text, seit: uhr, schluessel: 1 }), uhr, aktiv]);
      await nameSetzen(f, "Käpt'n Fehn"); await nameSetzen(g, "Deichgraf"); await nameSetzen(g, "Sturmwolf", false);
      const nr = (t) => t?.match(/ · (\d{4})$/)?.[1];
      let k = (await rufe("/markt/liste", { reiter: "neu" })).daten.karten.find((x) => x.id === LZ);
      pruefe(/^Käpt'n Fehn · \d{4}$/.test(k?.erbauer ?? "") && /^Deichgraf · \d{4}$/.test(k?.miterbauer ?? "")
          && nr(k.erbauer) === nr(kz.erbauer) && nr(k.miterbauer) === nr(kz.miterbauer),
        `mit Namen vom Betreiber: Erbauer und Miterbauer heissen so, die Nummer bleibt (${k?.erbauer} und ${k?.miterbauer}); der zurueckgenommene zaehlt nicht`);
      const kl = (await rufe("/markt/level", { ...h, level: LZ })).daten.karte;
      const km = (await rufe("/markt/liste", { reiter: "meine", ...g })).daten.karten.find((x) => x.id === LZ);
      await rufe("/markt/favorit", { ...h, level: LZ, an: true });
      const kf2 = (await rufe("/markt/favoriten", { ...h })).daten.karten.find((x) => x.id === LZ);
      pruefe(kl?.erbauer === k.erbauer && kl?.miterbauer === k.miterbauer && km?.erbauer === k.erbauer && km?.miterbauer === k.miterbauer
          && kf2?.erbauer === k.erbauer && kf2?.miterbauer === k.miterbauer, "… auch auf der Seite des Levels, unter „Meine“ und in den Favoriten");
      await rufe("/markt/favorit", { ...h, level: LZ, an: false });
      await db.abfrage("UPDATE leitstand.aenderung SET aktiv = false WHERE profil = $1", [g.id]);
      await nameSetzen(g, "<b>Boese</b>");
      k = (await rufe("/markt/liste", { reiter: "neu" })).daten.karten.find((x) => x.id === LZ);
      pruefe(/^Käpt'n Fehn · \d{4}$/.test(k?.erbauer ?? "") && k?.miterbauer === kz.miterbauer,
        `ein Name, der die Regel nicht besteht: die Wortliste (${k?.miterbauer})`);
      await db.abfrage("DROP SCHEMA leitstand CASCADE");
      k = (await rufe("/markt/liste", { reiter: "neu" })).daten.karten.find((x) => x.id === LZ);
      pruefe(k?.erbauer === kz.erbauer && k?.miterbauer === kz.miterbauer, "ohne Leitstand: wieder die Wortliste, der Markt laeuft weiter");
    }
    // Gesperrt (ADR 0101): Ist einer der beiden Erbauer gesperrt, sieht das Level niemand ausser den beiden.
    const sperre = (p, an) => db.abfrage(an ? "INSERT INTO markt_sperre (profil, seit) VALUES ($1, $2)" : "DELETE FROM markt_sperre WHERE profil = $1",
      an ? [p.id, uhr] : [p.id]);
    const sichtbarFuerH = async () => (await rufe("/markt/liste", { reiter: "neu" })).daten.karten.some((k) => k.id === LZ)
      || (await rufe("/markt/level", { ...h, level: LZ })).status === 200;
    for (const [wer, p] of [["der zweite Erbauer", g], ["der Halter", f]]) {
      await sperre(p, true);
      const f1 = (await rufe("/markt/liste", { reiter: "meine", ...f })).daten.karten.some((k) => k.id === LZ);
      const g1 = (await rufe("/markt/liste", { reiter: "meine", ...g })).daten.karten.some((k) => k.id === LZ);
      pruefe(!(await sichtbarFuerH()) && f1 && g1, `${wer} gesperrt: fuer andere weg, beide sehen es weiter unter „Meine“`);
      await sperre(p, false);
    }
    pruefe(await sichtbarFuerH(), "beide entsperrt: wieder im Markt");
    await sperre(g, true);
    pruefe((await rufe("/markt/zusage", { ...g, pruefsumme: sz })).status === 403, "ein gesperrtes Profil bekommt keine Zusage");
    await sperre(g, false);
    pruefe((await rufe("/markt/zurueckziehen", { ...h, level: LZ })).status === 404, "ein Dritter zieht es nicht zurueck");
    pruefe((await rufe("/markt/zurueckziehen", { ...g, level: LZ })).status === 200 && await zaehle("markt_level", "WHERE id = $1", [LZ]) === 0,
      "der zweite Erbauer darf es zurueckziehen: dann ist es fuer beide weg");
    // Ein Profil loeschen: der zweite Erbauer geht, das Level bleibt beim Halter; der Halter geht, das Level geht mit.
    const pl = beispiel("allein", [12, 13]);
    const zl = (await rufe("/markt/zusage", { ...g, pruefsumme: bauplanPruefsumme(pl) })).daten.zusage;
    const LL = (await rufe("/markt/einreichen", { ...f, bauplan: pl, lauf: laufFuer(pl), zusage: zl })).daten.level;
    await pruefer();
    await rufe("/markt/zusage", { ...g, pruefsumme: sz });
    pruefe((await rufe("/profil", g, "DELETE")).status === 200, "G loescht sein Profil");
    const nachG = (await db.abfrage("SELECT miterbauer FROM markt_level WHERE id = $1", [LL])).rows[0];
    pruefe(nachG && nachG.miterbauer === null && await zaehle("markt_zusage", "WHERE profil = $1", [g.id]) === 0,
      "das Level bleibt beim Halter, ohne den zweiten Namen; Gs Zusagen sind weg");
    pruefe(!(await rufe("/markt/level", { level: LL })).daten.karte?.miterbauer, "… und im Markt steht nur noch F");
    const zf = (await rufe("/markt/zusage", { ...h, pruefsumme: sz })).daten.zusage;
    pruefe(typeof zf === "string", "(H hat noch eine Zusage offen)");
    pruefe((await rufe("/profil", f, "DELETE")).status === 200 && await zaehle("markt_level", "WHERE profil = $1", [f.id]) === 0,
      "F loescht sein Profil: seine Level gehen mit, auch die zu zweit gebauten");
    await rufe("/profil", h, "DELETE");
    pruefe(await zaehle("markt_zusage") === 0, "H loescht sein Profil: keine Zusage bleibt liegen");
  }

  // Ein Profil loeschen nimmt alles mit.
  const vorher = { level: await zaehle("markt_level", "WHERE profil = $1", [a.id]), stimmenB: await zaehle("markt_bewertung", "WHERE profil = $1", [b.id]) };
  pruefe((await rufe("/profil", a, "DELETE")).status === 200, "A loescht sein Profil");
  pruefe(vorher.level > 0 && await zaehle("markt_level", "WHERE profil = $1", [a.id]) === 0
    && await zaehle("markt_bewertung", "WHERE level_id = $1", [L1]) === 0 && await zaehle("markt_meldung", "WHERE level_id = $1", [L1]) === 0
    && await zaehle("markt_favorit", "WHERE level_id = $1", [L1]) === 0,
    `seine ${vorher.level} Level sind weg, mit allen Stimmen, Meldungen und Favoriten daran`);
  const p2 = beispiel("allein", [7, 8]);
  const L3 = (await rufe("/markt/einreichen", { ...e, bauplan: p2, lauf: laufFuer(p2) })).daten.level;
  await pruefer();

  // Gesperrte Erbauer (ADR 0101; setzen kann die Sperre nur der Leitstand, hier direkt in der Tabelle).
  uhr += 3600_000; // die Bremse fuers Melden je IP ist oben ausgeschoepft
  const sperren = (p) => db.abfrage("INSERT INTO markt_sperre (profil, seit) VALUES ($1, $2)", [p.id, uhr]);
  const entsperren = (p) => db.abfrage("DELETE FROM markt_sperre WHERE profil = $1", [p.id]);
  await sperren(e);
  pruefe(!(await rufe("/markt/liste", { reiter: "neu" })).daten.karten.some((k) => k.id === L3) && (await rufe("/markt/level", { level: L3, ...d })).status === 404
    && (await rufe("/markt/favorit", { ...d, level: L3, an: true })).status === 404, "gesperrter Erbauer: sein Level ist nicht in der Liste, nicht zu oeffnen, nicht zu merken");
  pruefe((await rufe("/markt/liste", { reiter: "meine", ...e })).daten.karten.find((k) => k.id === L3)?.status === "offen"
    && (await rufe("/markt/level", { level: L3, ...e })).status === 200, "er selbst sieht sein Level wie vorher (kein Hinweis)");
  const p3 = beispiel("allein", [8, 9]);
  r = await rufe("/markt/einreichen", { ...e, bauplan: p3, lauf: laufFuer(p3) });
  pruefe(r.status === 403 && r.daten.fehler === "Einreichen ruht", "einreichen: 403 „Einreichen ruht“ (das Spiel zeigt einen freundlichen, neutralen Satz)");
  await entsperren(e); await sperren(d);
  r = await rufe("/markt/bewerten", { ...d, level: L3, fussbaelle: 2 });
  pruefe(r.status === 200 && r.daten.meineStimme === 2 && await zaehle("markt_bewertung", "WHERE profil = $1", [d.id]) === 0,
    "gesperrt bewerten: Antwort wie sonst, die Stimme zaehlt nicht");
  r = await rufe("/markt/melden", { ...d, level: L3, grund: "gemein" });
  pruefe(r.status === 200 && r.daten.ok && await zaehle("markt_meldung", "WHERE profil = $1", [d.id]) === 0, "gesperrt melden: Antwort wie sonst, die Meldung zaehlt nicht");
  pruefe((await rufe("/markt/level", { level: L3, ...d })).status === 200, "spielen geht weiter");
  await entsperren(d);
  pruefe((await rufe("/markt/liste", { reiter: "neu" })).daten.karten.some((k) => k.id === L3), "entsperrt: das Level ist wieder da");
  // Erledigte Meldungen (zurueckgeholt im Leitstand) zaehlen nicht; wer neu meldet, zaehlt wieder.
  await rufe("/markt/melden", { ...d, level: L3, grund: "gemein" });
  await db.abfrage("UPDATE markt_meldung SET erledigt = $2 WHERE level_id = $1", [L3, uhr]);
  await db.abfrage("UPDATE markt_level SET meldungen = 0 WHERE id = $1", [L3]);
  r = await rufe("/markt/melden", { ...c, level: L3, grund: "bild" });
  pruefe(r.status === 200 && (await db.abfrage("SELECT meldungen FROM markt_level WHERE id = $1", [L3])).rows[0].meldungen === 1,
    "nach dem Zurueckholen zaehlen nur neue Meldungen");
  await rufe("/markt/melden", { ...d, level: L3, grund: "bild" });
  pruefe((await db.abfrage("SELECT meldungen FROM markt_level WHERE id = $1", [L3])).rows[0].meldungen === 2
    && await zaehle("markt_meldung", "WHERE level_id = $1 AND erledigt IS NULL", [L3]) === 2, "wer schon gemeldet hatte, meldet neu und zaehlt wieder (einmal)");
  await db.abfrage("DELETE FROM markt_meldung WHERE level_id = $1", [L3]);
  await db.abfrage("UPDATE markt_level SET meldungen = 0 WHERE id = $1", [L3]);
  await rufe("/markt/bewerten", { ...b, level: L3, fussbaelle: 3 });
  await rufe("/markt/favorit", { ...b, level: L3, an: true });
  await rufe("/markt/melden", { ...c, level: L3, grund: "bild" });
  pruefe((await rufe("/profil", b, "DELETE")).status === 200 && await zaehle("markt_bewertung", "WHERE profil = $1", [b.id]) === 0
    && await zaehle("markt_favorit", "WHERE profil = $1", [b.id]) === 0, "B loescht sein Profil: seine Stimmen und Favoriten an fremden Leveln sind weg");
  pruefe((await rufe("/markt/level", { level: L3 })).daten.karte?.stimmen === 0, "… und zaehlen nicht mehr mit");
  await rufe("/profil", c, "DELETE");
  pruefe(await zaehle("markt_meldung", "WHERE profil = $1", [c.id]) === 0, "C loescht sein Profil: seine Meldungen sind weg");
  // Ein Bauplan ist groesser als ein Stand: Der Weg nimmt ihn trotzdem.
  const gross = await fetch(dienst.adresse + "/markt/einreichen", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...e, bauplan: p2, lauf: laufFuer(p2), polster: "x".repeat(200_000) }) });
  pruefe(gross.status !== 413, `Einreichen nimmt mehr als einen Stand (200 KB: ${gross.status})`);
  const zuGross = await fetch(dienst.adresse + "/markt/einreichen", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ polster: "x".repeat(3_000_000) }) }).catch(() => ({ status: 413 }));
  pruefe(zuGross.status === 413, "… aber nicht beliebig viel (3 MB: 413)");

  // Was jeder sieht (ADR 0109): eingereicht nur auf den Tag genau, kein Ergebnis des Erbauers.
  const TAG = 24 * 3600_000;
  const offen = (await rufe("/markt/liste", { reiter: "neu" })).daten.karten ?? [];
  const genau = (await db.abfrage("SELECT id, eingereicht, rang FROM markt_level WHERE status = 'offen'")).rows;
  pruefe(offen.length > 0 && offen.every((k) => k.eingereicht % TAG === 0
    && k.eingereicht === Math.floor(Number(genau.find((z) => z.id === k.id)?.eingereicht) / TAG) * TAG),
    `Liste: eingereicht nur auf den Tag genau (${offen.length} Karten, Beginn des Tages UTC)`);
  pruefe(genau.some((z) => z.rang !== null) && Number(genau[0].eingereicht) % TAG !== 0, "… intern bleibt die genaue Zeit und das Ergebnis des Erbauers");
  const eine = (await rufe("/markt/level", { level: offen[0]?.id })).daten.karte;
  pruefe(eine && !("erbauerSchaffte" in eine) && offen.every((k) => !("erbauerSchaffte" in k)), "weder Liste noch Level zeigen, was der Erbauer geschafft hat");

  // Entfernt oder gesperrt: nach 90 Tagen endgueltig weg (ADR 0109), Stimmen und Favoriten mit.
  const neuesLevel = async (id, profil, status, geaendert) => db.abfrage(`INSERT INTO markt_level (id, profil, bauplan, pruefsumme, typ, groesse, kulisse,
      name_eigenschaft, name_ding, status, eingereicht, geaendert) VALUES ($1, $2, '{}', $1, 'allein', 250, 'fehn', 1, 1, $3, $4, $4)`, [id, profil, status, geaendert]);
  const f = await profil("markt0ffff06"), g = await profil("markt0gggg07"), h = await profil("markt0hhhh08");
  await neuesLevel("alt0entf01", f.id, "entfernt", uhr - 91 * TAG);
  await neuesLevel("neu0entf02", f.id, "entfernt", uhr - 89 * TAG);
  await neuesLevel("alt0offen3", f.id, "offen", uhr - 400 * TAG);
  await neuesLevel("alt0ausbl4", f.id, "ausgeblendet", uhr - 91 * TAG);
  await neuesLevel("gesp0alt05", g.id, "offen", uhr - 10 * TAG);
  await neuesLevel("gesp0neu06", h.id, "offen", uhr - 10 * TAG);
  await neuesLevel("mit0gesp07", f.id, "offen", uhr - 10 * TAG);
  await db.abfrage("UPDATE markt_level SET miterbauer = $1 WHERE id = 'mit0gesp07'", [g.id]);
  await db.abfrage("INSERT INTO markt_sperre (profil, seit) VALUES ($1, $2), ($3, $4)", [g.id, uhr - 91 * TAG, h.id, uhr - 89 * TAG]);
  await db.abfrage("INSERT INTO markt_favorit (level_id, profil, zeit) VALUES ('alt0entf01', $1, $2)", [h.id, uhr]);
  await levelmarktWege({ db, uhr: () => uhr, anmelden: null, Fehler: Error, zaehler: () => ({ zaehlen: () => 0, aufraeumen() {} }) }).aufraeumen();
  const bleibt = new Set((await db.abfrage("SELECT id FROM markt_level WHERE id IN ('alt0entf01', 'neu0entf02', 'alt0offen3', 'alt0ausbl4', 'gesp0alt05', 'gesp0neu06', 'mit0gesp07')")).rows.map((z) => z.id));
  pruefe(!bleibt.has("alt0entf01") && bleibt.has("neu0entf02") && await zaehle("markt_favorit", "WHERE level_id = 'alt0entf01'") === 0,
    "vom Betreiber entfernt: nach 90 Tagen endgueltig geloescht (mit Favoriten), nach 89 noch da");
  pruefe(!bleibt.has("gesp0alt05") && !bleibt.has("mit0gesp07") && bleibt.has("gesp0neu06"),
    "Erbauer (oder Miterbauer) seit mehr als 90 Tagen gesperrt: seine Level sind weg; seit 89 Tagen: noch da");
  pruefe(bleibt.has("alt0offen3") && bleibt.has("alt0ausbl4"), "offene Level bleiben, auch alte; ausgeblendete (Betreiber hat noch nicht entschieden) ebenso");
} finally {
  await dienst.schliessen();
}

// --- 3. IM SPIEL ---------------------------------------------------------------------------
let vite = null;
/** Namen vom Betreiber signieren, wie der Leitstand; nur mit eigenem Vite (dort steht der oeffentliche Schluessel). */
let signieren = null, betreiberSchluessel = "";
if (BROWSER && !SPIEL_URL) {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = publicKey.export({ format: "jwk" });
  betreiberSchluessel = JSON.stringify({ 1: { x: jwk.x, y: jwk.y } });
  signieren = (text, seit, schluessel = 1, key = privateKey) => ({ text, seit, schluessel,
    signatur: sign("sha256", Buffer.from(signaturText({ text, seit, schluessel }), "utf8"), { key, dsaEncoding: "ieee-p1363" }).toString("base64url") });
}
if (BROWSER && !SPIEL_URL) {
  // Der Dienst hinter /api, wie lokal (vite.config.ts): gleiche Herkunft, kein CORS noetig.
  vite = spawn(process.execPath, [fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url)), "--port", String(VITE_PORT), "--strictPort", "--host", "127.0.0.1"],
    { cwd: fileURLToPath(new URL("..", import.meta.url)), stdio: "ignore",
      env: { ...process.env, VITE_ABGLEICH_DIENST: "/api", VITE_MARKT: "an", ABGLEICH_ZIEL: `http://127.0.0.1:${DIENST_PORT}`,
        VITE_TREFF_DIENST: `ws://127.0.0.1:${TREFF_PORT}`, VITE_BETREIBER_SCHLUESSEL: betreiberSchluessel } });
  SPIEL_URL = `http://127.0.0.1:${VITE_PORT}/`;
  let da = false;
  for (let i = 0; i < 80 && !da; i++) { await schlaf(500); da = await fetch(SPIEL_URL).then((r) => r.ok, () => false); }
  if (!da) { console.log("Vite kam nicht hoch"); rot++; }
}
if (SPIEL_URL) {
  process.env.SPIEL_URL = SPIEL_URL;
  const { imSpiel } = await import("./levelmarkt-spiel.mjs");
  // --nur-zuzweit: nur Teil 4 im Browser (zum Nacharbeiten; die CI laeuft immer alles).
  const r = process.argv.includes("--nur-zuzweit") ? null
    : await imSpiel({ PORT, DIENST_PORT, FOTOS, SPIEL_URL, PLAN, ZZ_PLAN: beispiel("zuzweit", [6, 7]), MASKEN, pruefe });
  if (r === false) rot++;
  const { zuzweitImSpiel } = await import("./zuzweit-bauen-spiel.mjs");
  await zuzweitImSpiel({ PORT, DIENST_PORT, TREFF_PORT, FOTOS, SPIEL_URL, PLAN, ZZ_PLAN: beispiel("zuzweit", [6, 7]), FOLGE, pruefe, signieren });
} else console.log("\n3. Im Spiel: ohne --browser uebersprungen");
if (vite) { try { vite.kill(); } catch { /* weg */ } if (process.platform === "win32") spawn("taskkill", ["/PID", String(vite.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {}); }

await db.schliessen?.();
if (pgVerwaltung) { await pgVerwaltung.abfrage(`DROP SCHEMA ${PG_SCHEMA} CASCADE`); await pgVerwaltung.schliessen(); }
console.log(`\n${rot ? `ROT: ${rot} von ${rot + gruen}` : `alles gruen (${gruen})`}`);
process.exit(rot ? 1 : 0);
