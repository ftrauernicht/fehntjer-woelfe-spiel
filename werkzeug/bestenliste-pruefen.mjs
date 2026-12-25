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
 *   SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-pruefen.mjs
 *        Pruefseite vom laufenden Vite (npm run spielen)
 *   node werkzeug/bestenliste-pruefen.mjs --gebaut
 *        Pruefseite aus ausgabe/pruefen/ (vorher: npx vite build --mode pruefen)
 *   --port <n>   erster Debug-Port fuer Chromium (Vorgabe 9520)
 *
 * Braucht die Abhaengigkeiten des Dienstes: einmal `npm install` in server/.
 * Erfundene Profile, keine echten Daten.
 */
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite } from "../server/datenbank.mjs";
import { arbeiterStarten } from "../server/pruefer/arbeiter.mjs";
import { alsMensch, faelschungen, fernLaufAus, LAUF, laufAusArchiv, laufAusZuzweit, levelSumme } from "./bestenliste-laeufe.mjs";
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
const arbeiter = await arbeiterStarten({ datenbank: db, seite, uhr: () => uhr, portAb: Number(arg("--port", 9520)),
  ruhenMs: 200, melden: (t) => protokoll.push(t) });
console.log(`Dienst ${dienst.adresse}, Pruefseite ${seite}, Bau ${arbeiter.pruefbau}`);

async function rufe(weg, koerper) {
  const r = await fetch(dienst.adresse + weg, { method: "POST", headers: { "content-type": "application/json" },
    body: typeof koerper === "string" ? koerper : JSON.stringify(koerper) });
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
const leer = async () => { pruefe(await arbeiter.bisLeer(), "Warteschlange abgearbeitet"); };

try {
  const anna = await profil("anna0000001a", "Flinker Wolf", 7);
  const ben = await profil("ben00000002b", "Mutiger Otter", 12);
  const cara = await profil("cara0000003c", "Schlauer Igel", 3);

  // --- 1. Echte Laeufe ------------------------------------------------------------------
  abschnitt("1. Echte Bestwege werden eingetragen - mit den Werten aus dem Nachspielen");
  const probeD = laufAusArchiv("probe", "durchkommer");
  const probeS = laufAusArchiv("probe", "sammler");
  const schleuse = laufAusZuzweit("schleuse");
  // Ein Lauf im Takt eines Menschen: jede Bildlaenge einzeln gespeichert. Durchs Tor kommt
  // derselbe Weg nur mit denselben Laengen - hier 1/60 s, wie gelernt.
  const meerMensch = alsMensch(laufAusArchiv("meer", "durchkommer"), () => 1000 / 60);
  const n1 = (await einreichen(anna, { ...probeD, geraet: { rang: "platin", baelle: 99, zeitMs: 1 } })).daten;
  pruefe(n1.status === "wartet", `probe allein eingereicht: ${n1.status}`);
  const n2 = (await einreichen(ben, probeS)).daten;
  const n3 = (await einreichen(anna, schleuse)).daten;
  pruefe(n3.status === "wartet", "schleuse zu zweit eingereicht");
  const n4 = (await einreichen(cara, meerMensch)).daten;
  pruefe(n4.status === "wartet", "meer im Takt eines Menschen eingereicht");
  // Online zu zweit (ADR 0058): die Aufzeichnung des Gleichlaufs, umgewandelt wie im Spiel.
  const fern = LAUF.laufAusFern(fernLaufAus("schleuse"), { rang: "silber", baelle: 28, zeitMs: Math.round(5532 * 1000 / 60) });
  pruefe(fern?.eingaben === schleuse.eingaben && fern?.takt === "fest" && fern?.physikRest === 0,
    "fern-lauf -> Lauf: dieselben Eingaben wie die Folge zu zweit, Takt fest");
  const n4b = (await einreichen(ben, fern)).daten;
  pruefe(n4b.status === "wartet", "Lauf online zu zweit eingereicht (anderes Profil)");
  pruefe((await status(anna, n1.nr)).status === "wartet", "Status vor der Pruefung: wartet (\"wird geprueft\")");
  await leer();
  let s = await status(anna, n1.nr);
  pruefe(s.status === "eingetragen" && s.rang === "bronze" && s.baelle === 11 && s.zeitMs === Math.round(4423 * 1000 / 60),
    `probe/durchkommer: ${s.status}, ${s.rang}, ${s.baelle} Baelle, ${s.zeitMs} ms - nicht die Angaben des Geraets (Platin, 99, 1 ms)`);
  s = await status(ben, n2.nr);
  pruefe(s.status === "eingetragen" && s.rang === "platin" && s.baelle === 43 && s.platz === 1, `probe/sammler: ${s.rang}, ${s.baelle} Baelle, Platz ${s.platz}`);
  s = await status(anna, n3.nr);
  pruefe(s.status === "eingetragen" && s.kategorie === "zuzweit" && s.rang === "silber" && s.baelle === 28, `schleuse zu zweit: ${s.rang}, ${s.baelle} Baelle`);
  s = await status(ben, n4b.nr);
  pruefe(s.status === "eingetragen" && s.kategorie === "zuzweit" && s.rang === "silber" && s.baelle === 28,
    `schleuse online zu zweit: ${s.status}, ${s.rang}, ${s.baelle} Baelle`);
  s = await status(cara, n4.nr);
  pruefe(s.status === "eingetragen" && s.rang === "bronze" && s.baelle === 10, `meer, menschlicher Takt: ${s.status} ${s.rang} ${s.zeitMs} ms`);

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
  pruefe(l.eintraege?.length === 2, "schleuse zu zweit: zwei Eintraege (lokal und online, je ein Profil)");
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

  // --- 6. Neue Spielfassung ----------------------------------------------------------------
  abschnitt("6. Neue Spielfassung: eingetragene Laeufe werden nachgeprueft");
  await db.abfrage("UPDATE bestenliste_lauf SET pruefbau = 'frueher' WHERE status = 'eingetragen'");
  await db.abfrage("UPDATE bestenliste_lauf SET rang = 1, baelle = 0 WHERE nr = $1", [n4.nr]);   // als haette die alte Fassung anders gerechnet
  for (let i = 0; i < 100; i++) {
    const { rows } = await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status = 'eingetragen' AND pruefbau = 'frueher'");
    if (rows[0].n === 0) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  const { rows: nach } = await db.abfrage("SELECT nr, status, grund, pruefbau FROM bestenliste_lauf WHERE nr = ANY($1::bigint[])", [[n2.nr, n4.nr]]);
  const z2 = nach.find((z) => Number(z.nr) === n2.nr), z4 = nach.find((z) => Number(z.nr) === n4.nr);
  pruefe(z2.status === "eingetragen" && z2.pruefbau === arbeiter.pruefbau, "gleiches Ergebnis: bleibt, mit neuem Bau vermerkt");
  pruefe(z4.status === "abgelehnt" && z4.grund === "nicht-mehr-nachspielbar", "anderes Ergebnis: faellt heraus");

  // --- 7. Loeschen ---------------------------------------------------------------------------
  abschnitt("7. Profil geloescht: seine Laeufe auch");
  const vorher = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE profil = $1", [anna.id])).rows[0].n;
  const d = await fetch(`${dienst.adresse}/profil`, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify(anna) });
  const nachher = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE profil = $1", [anna.id])).rows[0].n;
  pruefe(d.status === 200 && vorher > 0 && nachher === 0, `${vorher} Laeufe vorher, ${nachher} nachher`);
  l = (await rufe("/bestenliste/liste", { level: "probe", kategorie: "allein" })).daten;
  pruefe(l.eintraege.length === 1, "die Liste hat nur noch Ben");

  abschnitt("8. Was der Dienst speichert");
  const spalten = (await db.abfrage("SELECT column_name FROM information_schema.columns WHERE table_name = 'bestenliste_lauf' ORDER BY ordinal_position")).rows.map((z) => z.column_name);
  pruefe(!spalten.some((c) => /ip|adresse|geraet|name/.test(c)), `keine Spalte fuer IP, Geraet oder Namen (${spalten.join(", ")})`);
  const abgelehnt = (await db.abfrage("SELECT count(*)::int AS n FROM bestenliste_lauf WHERE status IN ('abgelehnt', 'ueberholt') AND lauf IS NOT NULL")).rows[0].n;
  pruefe(abgelehnt === 0, "abgelehnte und ueberholte Laeufe ohne gespeicherte Eingaben");
  uhr += 8 * 24 * 3600_000;
  // Das stuendliche Aufraeumen: nach einer Woche ist Erledigtes weg.
  const { bestenlisteWege } = await import("../server/bestenliste.mjs");
  await bestenlisteWege({ db, uhr: () => uhr, anmelden: null, Fehler: Error, zaehler: () => ({ aufraeumen() {} }) }).aufraeumen();
  const rest = (await db.abfrage("SELECT status, count(*)::int AS n FROM bestenliste_lauf GROUP BY status ORDER BY status")).rows;
  pruefe(!rest.some((z) => z.status === "abgelehnt" || z.status === "ueberholt"), `nach acht Tagen: ${rest.map((z) => `${z.n} ${z.status}`).join(", ")}`);
} catch (f) {
  fehler++;
  console.error(f);
} finally {
  await arbeiter.schliessen();
  await dienst.schliessen();
  await db.schliessen();
}

if (process.argv.includes("--protokoll")) console.log(`\nArbeiter:\n  ${protokoll.join("\n  ")}`);
console.log(`\n${gut} gruen, ${fehler} rot`);
process.exit(fehler ? 1 : 0);
