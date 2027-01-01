#!/usr/bin/env node
/**
 * ANONYME ZAEHLER UND RUECKFRAGENUMMER (ADR 0103) - ohne Browser.
 *
 *   node werkzeug/statistik-pruefen.mjs [--pg-draht]
 *   PGHOST=... PGUSER=... PGDATABASE=... ABGLEICH_DB_PASSWORT_DATEI=... node werkzeug/statistik-pruefen.mjs
 *
 *   1. Der Vorrat auf dem Geraet (logik/statistik.ts): zaehlen, Grenzen, faellige Tage,
 *      Meldung bauen, nach 14 Tagen weg, kaputter oder neuerer Vorrat.
 *   2. Die strenge Pruefung einer Meldung: unbekannte Felder (etwa eine Profil-ID), unbekannte
 *      Level, Koop-Level allein, Tage aus der Zukunft oder zu alt, Zahlen ueber der Grenze,
 *      doppelte Level, Abschnitte ausserhalb des Levels.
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
 *
 * Exit 0 gruen, 1 rot.
 */
import { randomBytes } from "node:crypto";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { pglite, postgres, zielAusUmgebung } from "../server/datenbank.mjs";
import {
  abschnitteFuer, abschnittVon, faelligeTage, LEER, meldungAus, meldungPruefen, STAT_GRENZEN, tagVon, vorratLesen, vorratOhne, vorratZaehlen,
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
{
  const wo = { level: L0.name, teil: "allein", summe: S0 };
  let v = LEER;
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "start" });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "tod", kachel: 23.7 });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "tod", kachel: 25 });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "start" });
  v = vorratZaehlen(v, jetzt0, BAU, wo, { art: "geschafft" });
  v = vorratZaehlen(v, jetzt0, BAU, { ...wo, teil: "zusammen" }, { art: "start" });
  const heute = tagVon(jetzt0);
  pruefe(gleich(v.tage[heute].level[`${L0.name}|allein|${S0}`], { a: 2, g: 1, t: { 2: 2 } }), "zwei Anlaeufe, einmal geschafft, zwei Tode im Abschnitt 2 (Kachel 20-29)");
  pruefe(faelligeTage(v, jetzt0).length === 0 && gleich(faelligeTage(v, jetzt0 + TAG), [heute]), "heute wird nicht gemeldet, erst ab morgen");
  const m = meldungAus(v, heute);
  pruefe(m.level.length === 2 && gleich(m.level[0], { level: L0.name, teil: "allein", summe: S0, angefangen: 2, geschafft: 1, tode: [[2, 2]] }) && m.bau === BAU,
    "die Meldung: je Level und Teil eine Zeile, nur Summen");
  pruefe(!JSON.stringify(m).match(/profil|id"|name"|geheim/i), "in der Meldung steht nichts ueber Profil oder Geraet");
  pruefe(gleich(vorratLesen(JSON.stringify(v)), v), "der Vorrat kommt unveraendert aus dem Speicher zurueck");
  pruefe(vorratLesen("kaputt") === LEER && vorratLesen(JSON.stringify({ version: 99, tage: {} })) === null, "kaputt: leer; neuere Fassung: dieses Geraet zaehlt nicht");
  pruefe(Object.keys(vorratOhne(v, jetzt0 + TAG, heute).tage).length === 0, "gemeldet: weg");
  pruefe(Object.keys(vorratOhne(v, jetzt0 + 15 * TAG).tage).length === 0 && Object.keys(vorratOhne(v, jetzt0 + 13 * TAG).tage).length === 1,
    "nicht angekommen: nach 14 Tagen weg, vorher nicht");
  let voll = LEER;
  for (let i = 0; i < 1005; i++) voll = vorratZaehlen(voll, jetzt0, BAU, wo, { art: "tod", kachel: 5 });
  pruefe(voll.tage[heute].level[`${L0.name}|allein|${S0}`].t[0] === STAT_GRENZEN.zahl, "jede Zahl bleibt an ihrer Grenze stehen (1000)");
  let viele = LEER;
  for (let i = 0; i < 60; i++) viele = vorratZaehlen(viele, jetzt0, BAU, { level: `lv${i}`, teil: "allein", summe: S0 }, { art: "start" });
  pruefe(Object.keys(viele.tage[heute].level).length === STAT_GRENZEN.level, "hoechstens 50 Level je Tag");
  pruefe(vorratZaehlen(LEER, jetzt0, "Bau mit Leerzeichen", wo, { art: "start" }) === LEER && vorratZaehlen(LEER, jetzt0, BAU, { ...wo, level: "../x" }, { art: "start" }) === LEER,
    "falscher Bau oder Levelname: nichts gezaehlt");
  pruefe(abschnittVon(-3) === 0 && abschnittVon(9999) === STAT_GRENZEN.abschnitte - 1 && abschnitteFuer(434) === 44, "Abschnitte: Kachel / 10, begrenzt");
  // Tod ohne Anlauf (Mitternacht): geschafft nie ueber angefangen.
  const nacht = vorratZaehlen(LEER, jetzt0, BAU, wo, { art: "geschafft" });
  pruefe(meldungAus(nacht, heute).level[0].geschafft === 0, "nach Mitternacht geschafft ohne Anlauf: geschafft 0");
}

// --- 2. Pruefung im Dienst ------------------------------------------------------------------------
abschnitt("2. Eine Meldung streng pruefen");
{
  const regeln = statistikRegeln(jetzt0);
  const gut = { v: 1, tag: tagVon(jetzt0 - TAG), bau: BAU, level: [{ level: L0.name, teil: "allein", summe: S0, angefangen: 3, geschafft: 1, tode: [[0, 2], [4, 1]] }] };
  pruefe(gleich(meldungPruefen(gut, regeln), gut), "eine gueltige Meldung kommt durch");
  const mit = (f) => { const x = structuredClone(gut); f(x); return meldungPruefen(x, regeln); };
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
    "falsche Version": (x) => { x.v = 2; },
    "Bau mit Grossbuchstaben und Leerzeichen": (x) => { x.bau = "Mein Bau"; },
  };
  for (const [name, f] of Object.entries(falsch)) if (mit(f) !== null) pruefe(false, `${name}: muss abgelehnt werden`);
  pruefe(true, `abgelehnt: ${Object.keys(falsch).join(", ")}`);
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
  await d.schliessen();
  await ende();
}

console.log(`\nstatistik-pruefen: ${rot ? `ROT (${rot} von ${rot + gruen})` : `GRUEN (${gruen} Pruefungen)`}`);
process.exit(rot ? 1 : 0);
