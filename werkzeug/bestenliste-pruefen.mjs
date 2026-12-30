#!/usr/bin/env node
/**
 * Prueft die weltweite Bestenliste (ADR 0060) von Ende zu Ende: Abgleich-Dienst
 * mit den Wegen der Bestenliste, Wegwerf-Datenbank (PGlite im Speicher) und den
 * Pruef-Arbeiter mit kopflosem Chromium - ueber echtes HTTP.
 *
 * Eingereicht werden echte Bestwege aus dem Repo (allein und zu zweit, im
 * festen Takt und im Takt eines Menschen) und dieselben Laeufe verfaelscht.
 * Die echten muessen eingetragen werden, mit den Werten aus dem Nachspielen;
 * die gefaelschten duerfen es nicht.
 *
 * Abschnitt 10 (ADR 0086): Zu zweit reicht jedes Profil denselben Lauf ein; daraus
 * wird ein Eintrag „Name & Name“, eigener fuer beide, einmal je Paar, nachgespielt
 * nur einmal. Ein drittes Profil, ein besetzter Wolf und ein zweites Profil bei einem
 * Lauf mit Gast werden abgewiesen; ein geloeschtes Profil verschwindet aus dem Namen.
 *
 * Abschnitt 9 (ADR 0080): Ein Arbeiter, dessen Browser nicht hochkommt
 * ("Chromium" ist hier Node, das mit einer Meldung abbricht; HOME zeigt ins
 * Leere), verwirft keinen Lauf, meldet sich ungesund und heilt, sobald der
 * Browser wieder da ist. Bis dahin stehen die Laeufe vorlaeufig in der Liste;
 * ein gefaelschter verschwindet nach der Pruefung, ein echter steht dann mit
 * den nachgespielten Werten drin. Eine Frist, die ein gesunder Browser
 * ueberschreitet, bleibt eine Ablehnung.
 *
 *   SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-pruefen.mjs
 *        Pruefseite vom laufenden Vite (npm run spielen)
 *   node werkzeug/bestenliste-pruefen.mjs --gebaut
 *        Pruefseite aus ausgabe/pruefen/ (vorher: npx vite build --mode pruefen)
 *   --port <n>   erster Debug-Port fuer Chromium (Vorgabe 9520; Abschnitte 9 und 10 nehmen die drei danach)
 *
 * Braucht die Abhaengigkeiten des Dienstes: einmal `npm install` in server/.
 * Erfundene Profile, keine echten Daten.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { arbeiterStarten } from "../server/pruefer/arbeiter.mjs";
import { gesundLesen } from "../server/pruefer/gesund.mjs";
import { bestenlisteWege, haengendeLoesen } from "../server/bestenliste.mjs";
import { alsMensch, faelschungen, fernLaufAus, LAUF, laufAusArchiv, laufAusZuzweit, laufNachRegel1, levelSumme } from "./bestenliste-laeufe.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { geheimnisText } from "../src/logik/kopplung.ts";
import { unterscheidung } from "../src/logik/bestenliste.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : v; };
let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);

const db = await pglite();
let uhr = Date.UTC(2026, 11, 25, 10, 0, 0);
const GRENZEN = { jeMinute: 1000 };
const dienst = await dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: GRENZEN, bestenliste: true,
  bestenlisteGrenzen: { offenJeProfil: 40, einreichenJeProfil: 100, einreichenJeIp: 200 } });
const seite = process.argv.includes("--gebaut")
  ? fileURLToPath(new URL("../ausgabe/pruefen", import.meta.url))
  : `${process.env.SPIEL_URL ?? "http://localhost:5198/"}pruefen.html`;
const protokoll = [];
const PORT = Number(arg("--port", 9520));
const GESUND_ORDNER = wegwerfProfil("bestenliste-pruefen-gesund").pfad;
const GESUND = join(GESUND_ORDNER, "gesund.json");
const arbeiter = await arbeiterStarten({ datenbank: db, seite, uhr: () => uhr, portAb: PORT,
  ruhenMs: 200, melden: (t) => protokoll.push(t), gesundDatei: GESUND });
let weitere = [];
console.log(`Dienst ${dienst.adresse}, Pruefseite ${seite}, Bau ${arbeiter.pruefbau}`);

async function rufe(weg, koerper, nochmal = true) {
  let r;
  try {
    r = await fetch(dienst.adresse + weg, { method: "POST", headers: { "content-type": "application/json" },
      body: typeof koerper === "string" ? koerper : JSON.stringify(koerper) });
  } catch (f) {
    // Eine Keep-Alive-Verbindung, die der Dienst gerade schliesst, als der Aufruf sie nimmt (nach langer Pause).
    if (!nochmal) throw f;
    console.log(`  (Netz: ${f.cause?.code ?? f.message} - noch einmal)`);
    return rufe(weg, koerper, false);
  }
  return { status: r.status, daten: await r.json().catch(() => ({})) };
}

/** Ein Profil beim Dienst anlegen (wie der erste Abgleich eines Geraets). */
async function profil(id, name, zahl = 7) {
  const p = { id, geheimnis: geheimnisText(randomBytes(16)) };
  const stand = { profil: { id, name, zahl, farbe: 1, code: null, geaendert: uhr }, teile: {} };
  const r = await rufe("/profil/abgleich", { ...p, stand });
  if (r.status !== 200) throw new Error(`Profil ${name}: ${r.status} ${r.daten.fehler}`);
  return p;
}
const einreichen = (p, lauf) => rufe("/bestenliste/lauf", { ...p, lauf });
const stand = async (p, nummern) => (await rufe("/bestenliste/stand", { ...p, nummern })).daten.laeufe ?? [];
const status = async (p, nr) => (await stand(p, [nr]))[0];
const laufPruefenZeit = (lauf) => LAUF.laufPruefen(lauf).daten.zeitMs;
const leer = async () => { pruefe(await arbeiter.bisLeer(), "Warteschlange abgearbeitet"); };

try {
  const anna = await profil("anna0000001a", "Flinker Wolf", 7);
  const ben = await profil("ben00000002b", "Mutiger Otter", 12);
  const cara = await profil("cara0000003c", "Schlauer Igel", 3);
  const dirk = await profil("dirk0000004d", "Kluge Möwe", 3);

  // --- 1. Echte Laeufe ------------------------------------------------------------------
  abschnitt("1. Echte Bestwege werden eingetragen - mit den Werten aus dem Nachspielen");
  const probeD = laufAusArchiv("probe", "durchkommer");
  const probeS = laufAusArchiv("probe", "sammler");
  const schleuse = laufAusZuzweit("schleuse");
  // Ein Lauf im Takt eines Menschen: jede Bildlaenge einzeln gespeichert. Durchs Tor kommt
  // derselbe Weg nur mit denselben Laengen - hier 1/60 s, wie gelernt.
  const meerMensch = alsMensch(laufAusArchiv("meer", "durchkommer"), () => 1000 / 60);
  // Das neueste Level (ADR 0090): Glatteis und Kloots muessen im Pruefer genauso laufen wie im Spiel.
  const bosselnD = laufAusArchiv("bosseln", "durchkommer");
  const n1 = (await einreichen(anna, { ...probeD, geraet: { rang: "platin", baelle: 99, zeitMs: 1 } })).daten;
  pruefe(n1.status === "wartet", `probe allein eingereicht: ${n1.status}`);
  const n2 = (await einreichen(ben, probeS)).daten;
  const n3 = (await einreichen(anna, schleuse)).daten;
  pruefe(n3.status === "wartet", "schleuse zu zweit eingereicht");
  const n4 = (await einreichen(cara, meerMensch)).daten;
  pruefe(n4.status === "wartet", "meer im Takt eines Menschen eingereicht");
  const n4c = (await einreichen(dirk, bosselnD)).daten;
  pruefe(n4c.status === "wartet", "bosseln allein eingereicht");
  const muehle = laufAusZuzweit("muehle");
  const n4m = (await einreichen(cara, muehle)).daten;
  pruefe(n4m.status === "wartet", "muehle zu zweit eingereicht (Sackaufzug und Fluegelbremse, ADR 0089)");
  // Online zu zweit (ADR 0058): die Aufzeichnung des Gleichlaufs, umgewandelt wie im Spiel.
  const fern = LAUF.laufAusFern(fernLaufAus("schleuse"), { rang: "silber", baelle: 30, zeitMs: Math.round(5532 * 1000 / 60) });
  pruefe(fern?.eingaben === schleuse.eingaben && fern?.takt === "fest" && fern?.physikRest === 0,
    "fern-lauf -> Lauf: dieselben Eingaben wie die Folge zu zweit, Takt fest");
  const n4b = (await einreichen(ben, fern)).daten;
  pruefe(n4b.status === "wartet", "Lauf online zu zweit eingereicht (anderes Profil)");
  // Der Browser ist seit dem Selbsttest beim Start schon offen; der erste Lauf kann also schon "pruefen" sein.
  const vor = (await status(anna, n1.nr)).status;
  pruefe(vor === "wartet" || vor === "pruefen", `Status vor der Pruefung: ${vor} ("wird geprueft")`);
  await leer();
  let s = await status(anna, n1.nr);
  pruefe(s.status === "eingetragen" && s.rang === "bronze" && s.baelle === 11 && s.zeitMs === Math.round(4423 * 1000 / 60),
    `probe/durchkommer: ${s.status}, ${s.rang}, ${s.baelle} Baelle, ${s.zeitMs} ms - nicht die Angaben des Geraets (Platin, 99, 1 ms)`);
  s = await status(ben, n2.nr);
  pruefe(s.status === "eingetragen" && s.rang === "platin" && s.baelle === 43 && s.platz === 1, `probe/sammler: ${s.rang}, ${s.baelle} Baelle, Platz ${s.platz}`);
  s = await status(dirk, n4c.nr);
  pruefe(s.status === "eingetragen" && s.zeitMs === Math.round(bosselnD.bilder * 1000 / 60),
    `bosseln/durchkommer: ${s.status}, ${s.rang}, ${s.baelle} Baelle, ${s.zeitMs} ms`);
  s = await status(anna, n3.nr);
  pruefe(s.status === "eingetragen" && s.kategorie === "zuzweit" && s.rang === "silber" && s.baelle === 30, `schleuse zu zweit: ${s.rang}, ${s.baelle} Baelle`);
  s = await status(ben, n4b.nr);
  pruefe(s.status === "eingetragen" && s.kategorie === "zuzweit" && s.rang === "silber" && s.baelle === 30,
    `schleuse online zu zweit: ${s.status}, ${s.rang}, ${s.baelle} Baelle`);
  s = await status(cara, n4.nr);
  pruefe(s.status === "eingetragen" && s.rang === "bronze" && s.baelle === 10, `meer, menschlicher Takt: ${s.status} ${s.rang} ${s.zeitMs} ms`);
  s = await status(cara, n4m.nr);
  pruefe(s.status === "eingetragen" && s.kategorie === "zuzweit" && s.rang === "silber" && s.baelle === 26,
    `muehle zu zweit: ${s.status}, ${s.rang}, ${s.baelle} Baelle - der Pruefdienst spielt Aufzug und Bremse gleich nach`);

  // --- 2. Die Liste ------------------------------------------------------------------------
  abschnitt("2. Die Liste: Reihenfolge, Namen, eigener Platz");
  let l = (await rufe("/bestenliste/liste", { level: "probe", kategorie: "allein", ...anna })).daten;
  pruefe(l.eintraege?.length === 2 && l.eintraege[0].rang === "platin" && l.eintraege[1].rang === "bronze",
    `probe allein: ${l.eintraege?.map((e) => `${e.platz}. ${e.name} ${e.rang}`).join(", ")}`);
  pruefe(l.eintraege[0].name === `Mutiger Otter 12 · ${unterscheidung(ben.id)}`, `Name aus der Wortliste plus Nummer (${l.eintraege[0].name})`);
  pruefe(l.eigen?.platz === 2 && l.eintraege[1].eigen === true, `eigener Platz: ${l.eigen?.platz}`);
  pruefe(l.levelPruefsumme === levelSumme("probe") && l.aktuell === true && l.gesamt === 2, "Liste der aktuellen Leveldaten");
  pruefe(!JSON.stringify(l).includes(anna.id) && !JSON.stringify(l).includes(ben.id), "keine Profil-ID in der Liste");
  l = (await rufe("/bestenliste/liste", { level: "probe", kategorie: "zuzweit" })).daten;
  pruefe(l.eintraege?.length === 0 && l.eigen === null, "probe zu zweit: leer, ohne Anmeldung kein eigener Platz");
  l = (await rufe("/bestenliste/liste", { level: "schleuse", kategorie: "zuzweit" })).daten;
  // Derselbe Lauf, einmal lokal von Anna, einmal online von Ben, beide ohne spielerNr (wie ein Spiel vor
  // ADR 0086): ein Eintrag mit beiden Namen, in der Reihenfolge der Einreichung.
  pruefe(l.eintraege?.length === 1 && l.eintraege[0].name === `Flinker Wolf 7 · ${unterscheidung(anna.id)} & Mutiger Otter 12 · ${unterscheidung(ben.id)}`,
    `schleuse zu zweit: derselbe Lauf zweier Profile ist ein Eintrag („${l.eintraege?.[0]?.name}“)`);
  l = (await rufe("/bestenliste/liste", { level: "muehle", kategorie: "zuzweit" })).daten;
  pruefe(l.eintraege?.length === 1 && l.eintraege[0].rang === "silber" && l.levelPruefsumme === levelSumme("muehle"),
    `muehle zu zweit: ${l.eintraege?.map((e) => `${e.platz}. ${e.name} ${e.rang}`).join(", ")}`);
  pruefe((await rufe("/bestenliste/liste", { level: "koop-probe", kategorie: "allein" })).status === 400, "Testbuehne hat keine Liste");

  // --- 3. Ein Profil, ein Platz ------------------------------------------------------------
  abschnitt("3. Ein Profil steht je Liste einmal - mit seinem besten Lauf");
  uhr += 60_000;
  const n5 = (await einreichen(anna, probeS)).daten;
  await leer();
  pruefe((await status(anna, n5.nr)).status === "eingetragen", "Annas Sammler-Lauf: eingetragen");
  pruefe((await status(anna, n1.nr)).status === "ueberholt", "ihr Durchkommer-Lauf: ueberholt");
  l = (await rufe("/bestenliste/liste", { level: "probe", kategorie: "allein", ...anna })).daten;
  pruefe(l.eintraege.length === 2 && l.eintraege.every((e) => e.rang === "platin"), "Liste: zwei Platin-Eintraege, keiner doppelt");
  pruefe(l.eintraege[0].name.startsWith("Mutiger Otter") && l.eigen.platz === 2, "Gleichstand: wer frueher eingereicht hat, steht vorn");
  const n6 = (await einreichen(anna, probeD)).daten;
  pruefe(n6.nr === n1.nr && n6.status === "ueberholt", "derselbe Lauf noch einmal: kein neuer Eintrag");
  const n7 = (await einreichen(anna, { ...probeD, bau: "anderer" })).daten;
  pruefe(n7.nr === n1.nr, "nur die Bau-Kennung geaendert: derselbe Lauf");

  // --- 4. Faelschungen ---------------------------------------------------------------------
  abschnitt("4. Gefaelschte Laeufe werden nicht eingetragen");
  const nummern = [];
  for (const f of faelschungen(laufAusArchiv("wieke", "durchkommer"))) {
    const r = await einreichen(cara, f.lauf);
    nummern.push({ ...f, nr: r.daten.nr, sofort: r.daten });
  }
  await leer();
  for (const f of nummern) {
    s = await status(cara, f.nr);
    const erwartet = f.erwartet.status;
    const ok = s.status === erwartet && (erwartet !== "eingetragen" || (s.zeitMs === f.erwartet.zeitMs && s.rang !== "platin"))
      && (!f.erwartet.grund || s.grund === f.erwartet.grund);
    pruefe(ok, `${f.name}: ${s.status}${s.grund ? ` (${s.grund})` : ""}${s.zeitMs ? `, ${s.zeitMs} ms` : ""}`);
  }
  const kaputt = [
    ["kein Lauf", { art: "x" }],
    ["unbekanntes Level", { ...probeD, level: "mond" }],
    ["Testbuehne", { ...probeD, level: "koop-probe" }],
    ["allein in einem Level nur fuer zwei", { ...probeD, level: "schleuse" }],
    ["unbenutzte Eingabe-Bits", { ...probeD, eingaben: "/////w==" , bilder: 4 }],
    ["Bildlaenge 300 ms", alsMensch(probeD, () => 300)],
  ];
  for (const [name, lauf] of kaputt) {
    const r = await einreichen(cara, lauf);
    pruefe(r.status === 400, `${name}: abgewiesen beim Einreichen (${r.status} ${r.daten.fehler})`);
  }

  // --- 5. Grenzen und Identitaet -----------------------------------------------------------
  abschnitt("5. Identitaet, Namen, Grenzen");
  pruefe((await einreichen({ id: anna.id, geheimnis: ben.geheimnis }, probeD)).status === 403, "falsches Geheimnis: 403");
  pruefe((await einreichen({ id: "unbekannt01x", geheimnis: ben.geheimnis }, probeD)).status === 404, "unbekanntes Profil: 404");
  const frei = await profil("frei0000004d", "Flinker Wolf", 14);
  pruefe((await einreichen(frei, probeD)).status === 400, "gesperrte Zahl im Namen: nicht in die Liste");
  const riesig = JSON.stringify({ ...anna, lauf: { ...probeD, eingaben: "A".repeat(3 * 1024 * 1024) } });
  pruefe((await rufe("/bestenliste/lauf", riesig)).status === 413, "Koerper ueber 2 MiB: 413");
  pruefe((await rufe("/profil/abgleich", JSON.stringify({ x: "A".repeat(200 * 1024) }))).status === 413,
    "die anderen Wege behalten ihre kleine Grenze");
  const altSumme = { ...laufAusArchiv("dorf", "durchkommer"), levelPruefsumme: "00000000" };
  const r8 = (await einreichen(ben, altSumme)).daten;
  pruefe(r8.status === "abgelehnt" && r8.grund === "leveldaten", "Leveldaten, die dieser Bau nicht kennt: sofort nicht anerkannt");
  const knapp = await dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: GRENZEN, bestenliste: true,
    bestenlisteGrenzen: { offenJeProfil: 1 } });
  const r9 = await fetch(`${knapp.adresse}/bestenliste/lauf`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...ben, lauf: laufAusArchiv("hafen", "durchkommer") }) });
  const r10 = await fetch(`${knapp.adresse}/bestenliste/lauf`, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...ben, lauf: laufAusArchiv("gallimarkt", "durchkommer") }) });
  pruefe(r9.status === 200 && r10.status === 429, `hoechstens ein offener Lauf je Profil (hier eingestellt): ${r9.status}, dann ${r10.status}`);
  await knapp.schliessen();
  const ohne = await dienstStarten({ port: 0, datenbank: db, uhr: () => uhr, grenzen: GRENZEN });
  pruefe((await fetch(`${ohne.adresse}/bestenliste/liste`, { method: "POST", body: "{}" })).status === 404,
    "ohne ABGLEICH_BESTENLISTE gibt es die Wege nicht");
  await ohne.schliessen();
  await leer();

  // --- 5b. Regelfassung (ADR 0082) -----------------------------------------------------------
  abschnitt("5b. Ein Lauf von vor ADR 0082 wird nach seiner Regel geprueft");
  const olaf = await profil("olaf0000009c", "Kluger Dachs", 5);
  const pia = await profil("pia00000010d", "Wilder Biber", 9);
  const alt1 = laufNachRegel1();
  const ra = (await einreichen(olaf, alt1)).daten;
  const rb = (await einreichen(pia, { ...alt1, regel: 2 })).daten;
  pruefe(ra.status === "wartet" && rb.status === "wartet" && ra.nr !== rb.nr,
    "dieselben Tasten ohne Feld und mit regel 2: zwei verschiedene Laeufe");
  await leer();
  s = await status(olaf, ra.nr);
  pruefe(s.status === "eingetragen" && s.zeitMs === Math.round(4423 * 1000 / 60),
    `ohne Feld (Fassung 1, Springen gehalten): ${s.status}, ${s.zeitMs} ms`);
  s = await status(pia, rb.nr);
  pruefe(s.status === "abgelehnt", `dieselben Tasten nach Fassung 2: ${s.status}${s.grund ? ` (${s.grund})` : ""}`);

  // --- 6. Neue Spielfassung ----------------------------------------------------------------
  abschnitt("6. Neue Spielfassung: eingetragene Laeufe werden nachgeprueft");
  await db.abfrage("UPDATE bestenliste_lauf SET pruefbau = 'frueher' WHERE status = 'eingetragen'");
  await db.abfrage("UPDATE bestenliste_lauf SET rang = 1, baelle = 0 WHERE nr = $1", [n4.nr]);   // als haette die alte Fassung anders gerechnet
  for (let i = 0; i < 100; i++) {
    const { rows } = await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status = 'eingetragen' AND pruefbau = 'frueher'");
    if (rows[0].n === 0) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  const { rows: nach } = await db.abfrage("SELECT nr, status, grund, pruefbau FROM bestenliste_lauf WHERE nr = ANY($1::bigint[])", [[n2.nr, n4.nr, ra.nr]]);
  const z2 = nach.find((z) => Number(z.nr) === n2.nr), z4 = nach.find((z) => Number(z.nr) === n4.nr);
  const za = nach.find((z) => Number(z.nr) === ra.nr);
  pruefe(z2.status === "eingetragen" && z2.pruefbau === arbeiter.pruefbau, "gleiches Ergebnis: bleibt, mit neuem Bau vermerkt");
  pruefe(za.status === "eingetragen" && za.pruefbau === arbeiter.pruefbau,
    "Lauf nach Regelfassung 1: bleibt nach der Nachpruefung eingetragen (ADR 0082)");
  pruefe(z4.status === "abgelehnt" && z4.grund === "nicht-mehr-nachspielbar", "anderes Ergebnis: faellt heraus");

  // --- 7. Loeschen ---------------------------------------------------------------------------
  abschnitt("7. Profil geloescht: seine Laeufe auch");
  const vorher = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE profil = $1", [anna.id])).rows[0].n;
  const d = await fetch(`${dienst.adresse}/profil`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(anna) });
  const nachher = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE profil = $1", [anna.id])).rows[0].n;
  pruefe(d.status === 200 && vorher > 0 && nachher === 0, `${vorher} Laeufe vorher, ${nachher} nachher`);
  l = (await rufe("/bestenliste/liste", { level: "probe", kategorie: "allein" })).daten;
  pruefe(l.eintraege.length === 2 && !l.eintraege.some((e) => e.name.startsWith("Flinker Wolf")), "die Liste hat nur noch Ben und Olaf");

  abschnitt("8. Was der Dienst speichert");
  const spalten = (await db.abfrage("SELECT column_name FROM information_schema.columns WHERE table_name = 'bestenliste_lauf' ORDER BY ordinal_position")).rows.map((z) => z.column_name);
  pruefe(!spalten.some((c) => /ip|adresse|geraet|name/.test(c)), `keine Spalte fuer IP, Geraet oder Namen (${spalten.join(", ")})`);
  const abgelehnt = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status IN ('abgelehnt', 'ueberholt') AND lauf IS NOT NULL")).rows[0].n;
  pruefe(abgelehnt === 0, "abgelehnte und ueberholte Laeufe ohne gespeicherte Eingaben");
  uhr += 8 * 24 * 3600_000;
  // Das stuendliche Aufraeumen: nach einer Woche ist Erledigtes weg.
  await bestenlisteWege({ db, uhr: () => uhr, anmelden: null, Fehler: Error, zaehler: () => ({ aufraeumen() {} }) }).aufraeumen();
  const rest = (await db.abfrage("SELECT status, count(*)::int AS n FROM bestenliste_lauf GROUP BY status ORDER BY status")).rows;
  pruefe(!rest.some((z) => z.status === "abgelehnt" || z.status === "ueberholt"), `nach acht Tagen: ${rest.map((z) => `${z.n} ${z.status}`).join(", ")}`);

  // --- 9. Browser kaputt, vorlaeufig, Heilung (ADR 0080) ----------------------------------
  abschnitt("9. Browser kaputt: kein Lauf verworfen, vorlaeufig in der Liste, Selbsttest, Heilung (ADR 0080)");
  await arbeiter.schliessen();
  uhr += 60_000;
  const UMGEBUNG = { pfad: process.env.CHROMIUM_PFAD, home: process.env.HOME };
  // "Chromium" ist Node: bricht sofort ab, mit einer Meldung auf stderr - wie Chromium ohne beschreibbares HOME.
  process.env.CHROMIUM_PFAD = process.execPath;
  // Und HOME zeigt ins Leere. chromium.mjs setzt dem Kind ein eigenes; das zeigt sich nach der Heilung.
  process.env.HOME = process.platform === "win32" ? "Z:\\nirgends" : "/nirgends";
  const prot9 = [];
  const arbeiter9 = await arbeiterStarten({ datenbank: db, seite, uhr: () => uhr, portAb: PORT + 1, ruhenMs: 100,
    wiederholenMs: 300, nachpruefen: false, gesundDatei: GESUND, rueckoffMs: 0, melden: (t) => prot9.push(t) });
  weitere.push(arbeiter9);
  const gesundCli = () => spawnSync(process.execPath, [fileURLToPath(new URL("../server/pruefer/gesund.mjs", import.meta.url))],
    { env: { ...process.env, PRUEFER_GESUND_DATEI: GESUND }, encoding: "utf8" });
  for (let i = 0; i < 100 && prot9.filter((t) => /immer noch kaputt/.test(t)).length < 3; i++) await new Promise((r) => setTimeout(r, 100));
  const g1 = gesundLesen(GESUND), c1 = gesundCli();
  pruefe(!g1.ok && /Chromium/.test(g1.stand?.fehler ?? "") && c1.status === 1,
    `Selbsttest: ungesund, Gesundheitsprogramm Exitcode ${c1.status} („${c1.stdout.trim().slice(0, 110)}…“)`);
  pruefe(prot9.some((t) => /PRUEF-ARBEITER KAPUTT/.test(t) && /Chromium sagt: .*bad option/.test(t)),
    `laut im Log, mit dem, was der Browser auf stderr sagte: ${prot9.find((t) => /KAPUTT/.test(t))?.slice(0, 160)}…`);
  pruefe(prot9.filter((t) => /immer noch kaputt/.test(t)).length >= 3, "versucht es regelmaessig wieder");

  const dora = await profil("dora0000005e", "Flinker Wolf", 21);
  const emil = await profil("emil0000006f", "Mutiger Otter", 22);
  const fritz = await profil("fritz000007a", "Schlauer Igel", 23);
  const wiekeD = laufAusArchiv("wieke", "durchkommer"), wiekeS = laufAusArchiv("wieke", "sammler");
  const leergeraeumt = faelschungen(wiekeD).find((f) => f.name === "Eingaben ab einem Viertel geleert").lauf;
  const v1 = (await einreichen(dora, { ...wiekeD, geraet: { rang: "gold", baelle: 20, zeitMs: 1 } })).daten;
  const v2 = (await einreichen(emil, { ...leergeraeumt, geraet: { rang: "platin", baelle: 39, zeitMs: 1 } })).daten;
  const v3 = (await einreichen(fritz, { ...wiekeD, geraet: { rang: "gold", baelle: 999, zeitMs: 1 } })).daten;
  const v4 = (await einreichen(cara, { ...wiekeS, geraet: { rang: "platin", baelle: 39, zeitMs: 1 } })).daten;
  const d2 = (await einreichen(dora, { ...laufAusArchiv("dorf", "durchkommer"), geraet: { rang: "bronze", baelle: 5, zeitMs: 1 } })).daten;
  const d3 = (await einreichen(dora, { ...laufAusArchiv("gallimarkt", "durchkommer"), geraet: { rang: "bronze", baelle: 5, zeitMs: 1 } })).daten;
  pruefe(v1.vorlaeufig && v2.vorlaeufig && !v3.vorlaeufig && v4.vorlaeufig, "eingereicht: moegliche Werte vorlaeufig, 999 Baelle nicht");
  pruefe(d2.vorlaeufig && !d3.vorlaeufig, "hoechstens zwei vorlaeufige je Profil zugleich, der dritte wartet unsichtbar");
  l = (await rufe("/bestenliste/liste", { level: "wieke", kategorie: "allein", ...cara })).daten;
  const zeile = (name) => l.eintraege.find((e) => e.name.startsWith(name));
  pruefe(zeile("Mutiger Otter 22")?.vorlaeufig && zeile("Mutiger Otter 22").platz === 1 && zeile("Mutiger Otter 22").rang === "platin",
    `sofort in der Liste, vorlaeufig: ${l.eintraege.map((e) => `${e.platz}. ${e.name.split(" · ")[0]} ${e.rang}${e.vorlaeufig ? " (vorlaeufig)" : ""}`).join(", ")}`);
  pruefe(zeile("Flinker Wolf 21")?.vorlaeufig && zeile("Flinker Wolf 21").zeitMs === laufPruefenZeit(wiekeD),
    "die Zeit vorlaeufiger Eintraege kommt aus den Bildlaengen des Laufs, nicht vom Geraet (1 ms)");
  pruefe(!zeile("Schlauer Igel 23"), "unmoegliche Geraetewerte: nicht vorlaeufig in der Liste");
  pruefe(l.eintraege.filter((e) => e.name.startsWith("Schlauer Igel 3")).length === 1 && l.eigen?.vorlaeufig && l.eigen.rang === "platin",
    `ein Profil einmal: Caras vorlaeufig besserer Lauf statt ihres eingetragenen (Platz ${l.eigen?.platz})`);
  pruefe(l.gesamt === l.eintraege.length, `gesamt zaehlt jedes Profil einmal (${l.gesamt})`);
  const st = await status(cara, v4.nr);
  pruefe(st.status === "wartet", "der Status des Laufs bleibt „wartet“");

  // Ein Arbeiter, der mittendrin stirbt: haengt nach der Frist, kommt zurueck - nie abgelehnt.
  await db.abfrage("UPDATE bestenliste_lauf SET status = 'pruefen', versuche = 5, geaendert = $2 WHERE nr = $1", [v3.nr, uhr - 600_000]);
  await haengendeLoesen(db, () => uhr, 60_000, { rueckoffMs: 30_000 });
  const h = (await db.abfrage("SELECT status, versuche, haenger, nicht_vor, lauf IS NOT NULL AS hat FROM bestenliste_lauf WHERE nr = $1", [v3.nr])).rows[0];
  pruefe(h.status === "wartet" && h.hat && h.versuche === 4 && h.haenger === 1 && h.nicht_vor === uhr + 30_000,
    `haengen geblieben nach fuenf Versuchen: ${h.status}, Lauf noch da, Rueckoff ${(h.nicht_vor - uhr) / 1000} s`);
  const w = (await db.abfrage("SELECT status, count(*)::int AS n, max(versuche)::int AS v FROM bestenliste_lauf WHERE profil = ANY($1) GROUP BY status",
    [[dora.id, emil.id, fritz.id]])).rows;
  pruefe(w.length === 1 && w[0].status === "wartet" && w[0].n === 5 && w[0].v <= 4,
    `kein Lauf abgelehnt, solange der Browser kaputt ist (${w.map((z) => `${z.n} ${z.status}`).join(", ")})`);

  // Heilung: der echte Browser ist wieder da (HOME zeigt weiter ins Leere).
  uhr += 120_000;
  if (UMGEBUNG.pfad === undefined) delete process.env.CHROMIUM_PFAD; else process.env.CHROMIUM_PFAD = UMGEBUNG.pfad;
  pruefe(await arbeiter9.bisLeer(240_000), "nach der Heilung: Warteschlange abgearbeitet");
  const g2 = gesundLesen(GESUND), c2 = gesundCli();
  pruefe(g2.ok && c2.status === 0 && prot9.some((t) => /wieder gesund/.test(t)), `wieder gesund: Exitcode ${c2.status}, „${c2.stdout.trim()}“`);
  const ende = async (p, nr) => (await status(p, nr));
  pruefe((await ende(dora, v1.nr)).status === "eingetragen" && (await ende(emil, v2.nr)).status === "abgelehnt"
    && (await ende(fritz, v3.nr)).status === "eingetragen" && (await ende(cara, v4.nr)).status === "eingetragen"
    && (await ende(dora, d3.nr)).status === "eingetragen",
    "danach: echte eingetragen (auch der unsichtbar wartende), die Faelschung nicht anerkannt");
  l = (await rufe("/bestenliste/liste", { level: "wieke", kategorie: "allein", ...cara })).daten;
  pruefe(!l.eintraege.some((e) => e.vorlaeufig) && !zeile("Mutiger Otter 22"), "die Faelschung ist aus der Liste verschwunden, nichts mehr vorlaeufig");
  const dz = zeile("Flinker Wolf 21"), ds = await status(dora, v1.nr);
  pruefe(dz && dz.rang === ds.rang && dz.baelle === ds.baelle && !(dz.rang === "gold" && dz.baelle === 20),
    `Doras Eintrag mit den nachgespielten Werten (${dz?.rang}, ${dz?.baelle} Baelle) statt Gold, 20`);
  pruefe(l.eintraege.filter((e) => e.name.startsWith("Schlauer Igel 3")).length === 1 && !l.eigen?.vorlaeufig,
    `Cara steht einmal drin, bestaetigt (${l.eigen?.rang}, ${l.eigen?.baelle} Baelle, Platz ${l.eigen?.platz})`);
  const rest9 = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status NOT IN ('wartet', 'pruefen') AND vorab_rang IS NOT NULL")).rows[0].n;
  pruefe(rest9 === 0, "nach der Pruefung keine Geraetewerte mehr gespeichert");
  await arbeiter9.schliessen();
  weitere = [];
  if (UMGEBUNG.home === undefined) delete process.env.HOME; else process.env.HOME = UMGEBUNG.home;

  // Eine Frist, die ein GESUNDER Browser ueberschreitet: bleibt eine Ablehnung (nach drei Versuchen).
  const prot9b = [];
  const knapp9 = await arbeiterStarten({ datenbank: db, seite, uhr: () => uhr, portAb: PORT + 2, ruhenMs: 100, fristMs: 30,
    nachpruefen: false, gesundDatei: null, rueckoffMs: 0, melden: (t) => prot9b.push(t) });
  weitere.push(knapp9);
  const gerd = await profil("gerd0000008b", "Flinker Wolf", 24);
  const k1 = (await einreichen(gerd, laufAusArchiv("hafen", "durchkommer"))).daten;
  pruefe(await knapp9.bisLeer(120_000), "Frist 30 ms: abgearbeitet");
  const ks = await status(gerd, k1.nr);
  pruefe(ks.status === "abgelehnt" && ks.grund === "zeit" && prot9b.filter((t) => /bei gesundem Browser/.test(t)).length === 3,
    `zu lang bei gesundem Browser: ${ks.status} (${ks.grund}) nach drei Versuchen`);
  await knapp9.schliessen();
  weitere = [];

  // --- 10. Zu zweit unter beiden Namen (ADR 0086) -------------------------------------------
  abschnitt("10. Zu zweit: ein Eintrag je Paar mit beiden Namen, eigener Eintrag fuer beide (ADR 0086)");
  await db.abfrage("DELETE FROM bestenliste_lauf WHERE level = 'schleuse'");
  const arbeiter10 = await arbeiterStarten({ datenbank: db, seite, uhr: () => uhr, portAb: PORT + 3, ruhenMs: 100,
    nachpruefen: false, gesundDatei: null, melden: (t) => protokoll.push(t) });
  weitere.push(arbeiter10);
  const hans = await profil("hans0000009c", "Flinker Wolf", 31);
  const ida = await profil("ida00000010d", "Mutiger Otter", 32);
  const jan = await profil("jan00000011e", "Schlauer Igel", 33);
  const kai = await profil("kai00000012f", "Flinker Wolf", 34);
  const schleuseGeraet = { rang: "silber", baelle: 20, zeitMs: 1 };
  // Verschiedene Laeufe mit demselben Weg: das letzte Bild minimal laenger - andere Kennung, gleiches Ergebnis.
  const variante = (n) => alsMensch(laufAusZuzweit("schleuse"), (i) => (i === laufAusZuzweit("schleuse").bilder - 1 ? 1000 / 60 + n / 1000 : 1000 / 60));
  const fest = { ...laufAusZuzweit("schleuse"), geraet: schleuseGeraet };
  const v = [1, 2, 3].map((n) => ({ ...variante(n), geraet: schleuseGeraet }));
  const nameVon = (p, name, zahl) => `${name} ${zahl} · ${unterscheidung(p.id)}`;
  const HANS = nameVon(hans, "Flinker Wolf", 31), IDA = nameVon(ida, "Mutiger Otter", 32), JAN = nameVon(jan, "Schlauer Igel", 33);
  const KAI = nameVon(kai, "Flinker Wolf", 34);
  const zuZweit = (p, lauf, extra = {}) => rufe("/bestenliste/lauf", { ...p, lauf, ...extra });
  const liste2 = async (p) => (await rufe("/bestenliste/liste", { level: "schleuse", kategorie: "zuzweit", ...(p ?? {}) })).daten;

  // Am Geraet oder online: jedes Profil reicht denselben Lauf fuer sich ein, Spieler 2 zuerst.
  const pi = (await zuZweit(ida, v[0], { spielerNr: 2 })).daten;
  const ph = (await zuZweit(hans, v[0], { spielerNr: 1 })).daten;
  pruefe(pi.status === "wartet" && ph.status === "wartet" && pi.nr !== ph.nr, "Ida (Spieler 2) und Hans (Spieler 1) reichen denselben Lauf ein");
  l = await liste2(hans);
  pruefe(l.eintraege.length === 1 && l.eintraege[0].name === `${HANS} & ${IDA}` && l.eintraege[0].namen?.length === 2
      && l.eintraege[0].vorlaeufig && l.eintraege[0].eigen,
    `vor der Pruefung: ein Eintrag, Spieler 1 zuerst, vorlaeufig, fuer Hans der eigene („${l.eintraege[0]?.name}“)`);
  pruefe(l.gesamt === 1 && l.eigen?.platz === 1, `gesamt ${l.gesamt}, Hans Platz ${l.eigen?.platz}`);
  pruefe(await arbeiter10.bisLeer(240_000), "abgearbeitet");
  const zs = (await db.abfrage("SELECT nr, status, versuche, pruefbau, spieler_nr FROM bestenliste_lauf WHERE nr = ANY($1::bigint[]) ORDER BY nr",
    [[pi.nr, ph.nr]])).rows;
  pruefe(zs.every((z) => z.status === "eingetragen" && z.pruefbau === arbeiter10.pruefbau)
      && zs.filter((z) => z.versuche > 0).length === 1,
    `beide eingetragen, nachgespielt nur einmal (Versuche ${zs.map((z) => z.versuche).join(" und ")}), Platz ${zs.map((z) => z.spieler_nr).join("/")}`);
  const nachgespielt = await status(hans, ph.nr);
  for (const [p, wer] of [[hans, "Hans"], [ida, "Ida"]]) {
    l = await liste2(p);
    pruefe(l.eintraege.length === 1 && l.eintraege[0].eigen && !l.eintraege[0].vorlaeufig && l.eigen?.platz === 1
        && l.eintraege[0].rang === nachgespielt.rang && l.eintraege[0].baelle === nachgespielt.baelle,
      `${wer}: derselbe Eintrag ist der eigene, bestaetigt (${l.eintraege[0]?.rang}, ${l.eintraege[0]?.baelle} Baelle), Platz ${l.eigen?.platz}`);
  }
  pruefe((await status(ida, pi.nr)).platz === 1 && (await status(hans, ph.nr)).platz === 1, "Status beider Profile: eingetragen, Platz 1");
  pruefe(!JSON.stringify(await liste2()).includes(hans.id) && !JSON.stringify(await liste2()).includes(ida.id), "keine Profil-ID in der Liste");

  // Wer nicht mitgespielt hat, kommt nicht dazu; jeder Wolf hat ein Profil.
  pruefe((await zuZweit(jan, v[0], { spielerNr: 2 })).status === 400, "ein drittes Profil mit demselben Lauf: abgewiesen");
  const pf2 = (await zuZweit(ida, fest, { spielerNr: 2 })).daten;
  pruefe((await zuZweit(jan, fest, { spielerNr: 2 })).status === 400, "denselben Wolf reicht schon ein anderes Profil ein: abgewiesen");
  pruefe((await zuZweit(jan, fest, { spielerNr: 3 })).status === 400 && (await zuZweit(jan, fest, { gast: "ja" })).status === 400,
    "spielerNr 3 oder gast ungleich true: abgewiesen");

  // Dasselbe Paar noch einmal, gleich gut: der fruehere bleibt, der spaetere ist ueberholt - ein Eintrag je Paar.
  uhr += 60_000;
  const pf1 = (await zuZweit(hans, fest, { spielerNr: 1 })).daten;
  pruefe(await arbeiter10.bisLeer(240_000), "abgearbeitet");
  pruefe((await status(hans, pf1.nr)).status === "ueberholt" && (await status(ida, pf2.nr)).status === "ueberholt",
    "zweiter Lauf desselben Paars, gleich gut und spaeter: fuer beide ueberholt");
  l = await liste2(ida);
  pruefe(l.eintraege.length === 1 && l.gesamt === 1, "das Paar steht einmal in der Liste");

  // Mit einem anderen Partner steht Hans ein zweites Mal drin; mit einem Gast als „& Gast“.
  const hj = (await zuZweit(hans, v[1], { spielerNr: 2 })).daten;
  const jh = (await zuZweit(jan, v[1], { spielerNr: 1 })).daten;
  const kg = (await zuZweit(kai, v[2], { spielerNr: 1, gast: true })).daten;
  pruefe(hj.status === "wartet" && jh.status === "wartet" && kg.status === "wartet", "Hans mit Jan, Kai mit Gast: eingereicht");
  pruefe((await zuZweit(ida, v[2], { spielerNr: 2 })).status === 400, "ein Lauf mit Gast bekommt kein zweites Profil");
  pruefe(await arbeiter10.bisLeer(240_000), "abgearbeitet");
  l = await liste2(hans);
  const namen10 = l.eintraege.map((e) => e.name);
  pruefe(l.eintraege.length === 3 && namen10.includes(`${HANS} & ${IDA}`) && namen10.includes(`${JAN} & ${HANS}`)
      && namen10.includes(`${KAI} & Gast`),
    `drei Paare: ${namen10.map((n) => n.replace(/ · \d{4}/g, "")).join(" | ")}`);
  pruefe(l.eintraege.filter((e) => e.eigen).length === 2 && l.eigen?.platz === 1,
    `Hans: beide Eintraege mit ihm sind seine, unter der Tafel der beste (Platz ${l.eigen?.platz})`);
  pruefe(l.eintraege.find((e) => e.name === `${KAI} & Gast`)?.namen?.join() === `${KAI},Gast`, "mit Gast: namen [Kai, Gast]");

  // Ein Profil geloescht: Sein Name verschwindet, der Eintrag bleibt fuer den anderen.
  await fetch(`${dienst.adresse}/profil`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(ida) });
  l = await liste2(hans);
  pruefe(l.eintraege.some((e) => e.name === HANS) && !l.eintraege.some((e) => e.name.includes(IDA)),
    `Ida geloescht: der Lauf steht nur noch unter Hans (${l.eintraege.map((e) => e.name.replace(/ · \d{4}/g, "")).join(" | ")})`);
  await bestenlisteWege({ db, uhr: () => uhr, anmelden: null, Fehler: Error, zaehler: () => ({ aufraeumen() {} }) }).aufraeumen();
  const offen10 = (await db.abfrage(`SELECT count(*)::int AS n FROM bestenliste_lauf WHERE level = 'schleuse' AND status = 'eingetragen'
      AND lauf IS NULL`)).rows[0].n;
  pruefe(offen10 === 0, "eingetragene Laeufe behalten ihre Eingaben, ueberholte nicht");
  await arbeiter10.schliessen();
  weitere = [];
} catch (f) {
  fehler++;
  console.error(f);
} finally {
  for (const w of weitere) await w.schliessen().catch(() => {});
  rmSync(GESUND_ORDNER, { recursive: true, force: true });
  await arbeiter.schliessen();
  await dienst.schliessen();
  await db.schliessen();
}

if (process.argv.includes("--protokoll")) console.log(`\nArbeiter:\n  ${protokoll.join("\n  ")}`);
console.log(`\n${gut} gruen, ${fehler} rot`);
process.exit(fehler ? 1 : 0);
