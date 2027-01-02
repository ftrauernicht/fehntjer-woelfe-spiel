#!/usr/bin/env node
/**
 * Prueft den Leitstand (server/leitstand-dienst.mjs, ADR 0096) ueber echtes HTTP,
 * mit echten Datenbankrollen und einem Passkey in Software (passkey-attrappe.mjs).
 * Erfundene Profile, keine echten Daten.
 *
 *   node werkzeug/leitstand-pruefen.mjs              PGlite im Speicher
 *   node werkzeug/leitstand-pruefen.mjs --pg-draht   ueber den Treiber pg, PGlite hinter einem Socket
 *   PGHOST=... PGUSER=... (oder DATABASE_URL) node werkzeug/leitstand-pruefen.mjs
 *                                                    gegen ein echtes Postgres: eigene Schemata und
 *                                                    Rollen mit Zufallsnamen, danach wieder weg.
 *                                                    Braucht einen Benutzer, der Rollen anlegen darf.
 *
 * Rollen wie im Betrieb: Besitzer des Schemas (nur die Migration), Rolle des
 * laufenden Dienstes, Leser und Loescher (NOLOGIN, ihnen gehoeren die Funktionen),
 * Rolle des Abgleichs, dazu Besitzer und Laufzeitrolle eines Abgleichs mit eigener
 * Besitzerrolle (Teil 18). Teile 16 bis 18 sind die Nachweise zu den Befunden der
 * Sicherheitspruefung (H1, H2, N1, N2). Jede Abfrage einer Rolle laeuft in
 * einer Transaktion mit SET LOCAL ROLE - so prueft dieselbe Verbindung, was
 * jede Rolle darf, auch ohne Passwoerter.
 *
 * Braucht die Abhaengigkeiten des Dienstes: einmal `npm install` in server/.
 */
import { randomBytes } from "node:crypto";
import { pglite, postgres, einrichten, leitstandProtokollLeeren, leitstandRechte, zielAusUmgebung } from "../server/datenbank.mjs";
import { dienstStarten } from "../server/abgleich-dienst.mjs";
import { aufSchemaWarten, CSP, leitstandStarten } from "../server/leitstand-dienst.mjs";
import { allesSperren, codeErzeugen } from "../server/leitstand/anmeldung.mjs";
import { LS_MIGRATIONEN_ZAHL, schemaEinrichten } from "../server/leitstand/schema.mjs";
import { geheimnisText } from "../src/logik/kopplung.ts";
import { kontostand, lesen as fanshopLesen } from "../src/logik/fanshop.ts";
import { lesen as erfolgeLesen } from "../src/logik/erfolge.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { unterscheidung } from "../src/logik/bestenliste.ts";
import { passkeyAttrappe } from "./passkey-attrappe.mjs";

let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);

// --- DATENBANK UND ROLLEN ----------------------------------------------------------------

const Z = randomBytes(3).toString("hex");
const R = { besitzer: `ls_${Z}_besitzer`, dienst: `ls_${Z}_dienst`, abgleich: `ls_${Z}_abgleich`, fremd: `ls_${Z}_fremd`,
  leser: `ls_${Z}_leser`, loescher: `ls_${Z}_loescher`, korrektor: `ls_${Z}_korrektor`, moderator: `ls_${Z}_moderator`, abgBesitzer: `ls_${Z}_abg_besitzer`, abgDienst: `ls_${Z}_abg_dienst` };
const LS = `ls_${Z}`;
let ABG = "public", db, ende = async () => {}, echt = false;
if (process.argv.includes("--pg-draht")) {
  const { PGlite } = await import("../server/node_modules/@electric-sql/pglite/dist/index.js");
  const { PGLiteSocketServer } = await import("../server/node_modules/@electric-sql/pglite-socket/dist/index.js");
  const roh = await PGlite.create();
  const draht = new PGLiteSocketServer({ db: roh, port: 0, host: "127.0.0.1" });
  await draht.start();
  db = await postgres(`postgres://postgres@${draht.getServerConn()}/postgres`, { verbindungen: 1 });
  ende = async () => { await db.schliessen(); await draht.stop(); await roh.close(); };
  console.log("Datenbank: Treiber pg ueber PGlite hinter einem Socket");
} else if (zielAusUmgebung() !== null) {
  echt = true;
  ABG = `pruefung_${Z}`;
  const verwaltung = await postgres(zielAusUmgebung(), { verbindungen: 1 });
  await verwaltung.abfrage(`CREATE SCHEMA ${ABG}`);
  db = await postgres(zielAusUmgebung(), { schema: ABG, verbindungen: 1 });
  ende = async () => {
    await db.schliessen();
    const dbname = (await verwaltung.abfrage("SELECT current_database() AS d")).rows[0].d;
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ${LS} CASCADE`);
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ${ABG} CASCADE`);
    // Aus Teil 17 und 18, falls ein Lauf vorher abbricht.
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ab_${Z} CASCADE`);
    await verwaltung.abfrage(`DROP SCHEMA IF EXISTS ${R.dienst} CASCADE`);
    for (const r of Object.values(R)) {
      await verwaltung.abfrage(`REVOKE ALL ON DATABASE "${dbname.replace(/"/g, '""')}" FROM ${r}`).catch(() => {});
      await verwaltung.abfrage(`DROP OWNED BY ${r}`).catch(() => {});
      await verwaltung.abfrage(`DROP ROLE IF EXISTS ${r}`).catch((f) => console.error(f.message));
    }
    await verwaltung.schliessen();
  };
  console.log(`Datenbank: Postgres, Schemata ${ABG} und ${LS}, Rollen ls_${Z}_* (werden danach geloescht)`);
} else {
  db = await pglite();
  ende = () => db.schliessen();
  console.log("Datenbank: PGlite im Speicher");
}

/** Dieselbe Verbindung, aber jede Abfrage als `rolle`. */
const alsRolle = (rolle) => ({
  art: db.art,
  abfrage: (sql, werte = []) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); return q(sql, werte); }),
  transaktion: (tun) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); return tun(q); }),
  schliessen: async () => {},
});
const verboten = async (dbx, sql, werte) => { try { await dbx.abfrage(sql, werte); return false; } catch (f) { return /permission denied|keine Berechtigung|must be owner/i.test(f.message); } };

await einrichten(db);
for (const r of Object.values(R)) await db.abfrage(`CREATE ROLE ${r}`);
const dbname = (await db.abfrage("SELECT current_database() AS d")).rows[0].d;
await db.abfrage(`GRANT CREATE ON DATABASE "${dbname.replace(/"/g, '""')}" TO ${R.besitzer}`);
// Wie im Betrieb: Der Besitzer darf den NOLOGIN-Rollen ihre Funktionen uebergeben.
await db.abfrage(`GRANT ${R.leser}, ${R.loescher}, ${R.korrektor}, ${R.moderator} TO ${R.besitzer}`);
const besitzer = alsRolle(R.besitzer), dienstDb = alsRolle(R.dienst), abgleichDb = alsRolle(R.abgleich), fremdDb = alsRolle(R.fremd);
const leserDb = alsRolle(R.leser), loescherDb = alsRolle(R.loescher), korrektorDb = alsRolle(R.korrektor), moderatorDb = alsRolle(R.moderator);
const leise = () => {};

// --- 1. Schema und Rechte ----------------------------------------------------------------
abschnitt("1. Schema, Rollen und Rechte");
pruefe(JSON.stringify(await leitstandRechte(db, { leser: R.leser, moderator: null, ohne: [R.dienst, R.besitzer] })) === JSON.stringify([R.leser]), "der Abgleich vergibt Leserechte nur an den Leser des Leitstands");
pruefe((await leitstandRechte(db, { leser: "gibt_es_nicht" })).length === 0, "ohne die Rolle passiert nichts");
pruefe((await leitstandRechte(abgleichDb, { leser: R.leser })).length === 0, "wer die Tabellen nicht besitzt, vergibt nichts (und scheitert nicht)");
pruefe(JSON.stringify(await leitstandRechte(db, { leser: R.leser, korrektor: R.korrektor, moderator: null, ohne: [R.dienst, R.besitzer] })) === JSON.stringify([R.leser, R.korrektor]),
  "Stufe 2: auch der Korrektor bekommt seine Spalten (Status und Werte der Bestenliste)");
{
  const warnungen = [];
  let r1 = null;
  try { r1 = await leitstandRechte(db, { leser: R.leser, korrektor: R.korrektor, moderator: `ls_${Z}_keinmod`, ohne: [R.dienst, R.besitzer], warnen: (t) => warnungen.push(t) }); }
  catch (f) { warnungen.push(`geworfen: ${f.message}`); }
  pruefe(JSON.stringify(r1) === JSON.stringify([R.leser, R.korrektor]) && warnungen.length === 1 && new RegExp(`CREATE ROLE ls_${Z}_keinmod NOLOGIN`).test(warnungen[0]),
    "fehlt der Moderator: der Abgleich warnt (mit der SQL-Zeile) und vergibt den Rest, statt beim Start zu scheitern");
}
pruefe(JSON.stringify(await leitstandRechte(db, { leser: R.leser, korrektor: R.korrektor, moderator: R.moderator, ohne: [R.dienst, R.besitzer] }))
  === JSON.stringify([R.leser, R.korrektor, R.moderator]), "Markt-Moderation: auch der Moderator bekommt seine Spalten");
const LS_ROLLEN = { schema: LS, abgleich: ABG, dienstRolle: R.dienst, abgleichRolle: R.abgleich, leserRolle: R.leser, loescherRolle: R.loescher, korrektorRolle: R.korrektor,
  moderatorRolle: R.moderator };
let ohneRolle = "";
try { await schemaEinrichten(besitzer, { ...LS_ROLLEN, korrektorRolle: `ls_${Z}_gibtsnicht` }); } catch (f) { ohneRolle = f.message; }
pruefe(/fehlt: CREATE ROLE/.test(ohneRolle), "fehlt eine NOLOGIN-Rolle, bricht die Migration mit einer klaren Meldung ab");
ohneRolle = "";
try { await schemaEinrichten(besitzer, { ...LS_ROLLEN, moderatorRolle: `ls_${Z}_keinmod` }); } catch (f) { ohneRolle = f.message; }
pruefe(new RegExp(`Die Rolle ls_${Z}_keinmod fehlt: CREATE ROLE ls_${Z}_keinmod NOLOGIN; GRANT ls_${Z}_keinmod TO ${R.besitzer};`).test(ohneRolle)
  && (await db.abfrage("SELECT to_regclass($1) AS t", [`${LS}.migration`])).rows[0].t === null,
  "fehlt der Moderator, bricht die Migration des Leitstands ab, nennt die SQL-Zeilen und hinterlaesst nichts");
await schemaEinrichten(besitzer, LS_ROLLEN);
await schemaEinrichten(besitzer, LS_ROLLEN);
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.migration`)).rows[0].n) === LS_MIGRATIONEN_ZAHL, "Migrationen laufen einmal, ein zweiter Lauf aendert nichts");
// Ein Abgleich von vorher (ohne die benannte Migration "betreiber-1") wird beim Start nachgezogen.
{
  const alt = await pglite();
  await einrichten(alt);
  await alt.abfrage("DROP TABLE abgleich_migration_teil");
  await alt.abfrage("ALTER TABLE bestenliste_lauf DROP COLUMN korrigiert");
  await einrichten(alt);
  const teil = (await alt.abfrage("SELECT name FROM abgleich_migration_teil")).rows.map((z) => z.name);
  const spalte = (await alt.abfrage("SELECT 1 FROM information_schema.columns WHERE table_name = 'bestenliste_lauf' AND column_name = 'korrigiert'")).rows.length;
  await einrichten(alt);
  pruefe(JSON.stringify(teil.sort()) === '["betreiber-1","grab-1","statistik-1","statistik-2"]' && spalte === 1 && (await alt.abfrage("SELECT count(*) AS n FROM abgleich_migration_teil")).rows[0].n == 4,
    "Abgleich: die benannte Migration betreiber-1 laeuft auf einem alten Stand einmal nach (Spalte korrigiert)");
  await alt.schliessen();
}
// Ein Leitstand von Stufe 1 (Migrationen 1 und 2, Funktionen schon uebergeben) wird nachgezogen.
const LS_ALT = `${LS}_alt`;
await schemaEinrichten(besitzer, { ...LS_ROLLEN, schema: LS_ALT, korrektorRolle: null, bis: 2 });
await dienstDb.abfrage(`INSERT INTO ${LS_ALT}.protokoll (zeit, aktion) VALUES ($1, 'aus-stufe-1')`, [Date.now()]);
await schemaEinrichten(besitzer, { ...LS_ROLLEN, schema: LS_ALT });
const altFn = (await db.abfrage(`SELECT p.proname AS name, pg_get_userbyid(p.proowner) AS besitzer FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = $1`, [LS_ALT])).rows;
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS_ALT}.migration`)).rows[0].n) === LS_MIGRATIONEN_ZAHL
  && altFn.find((f) => f.name === "protokoll_geloeschte")?.besitzer === R.loescher && altFn.find((f) => f.name === "lauf_setzen")?.besitzer === R.korrektor
  && altFn.filter((f) => f.name.startsWith("markt_")).length === 10 && altFn.filter((f) => f.name.startsWith("markt_")).every((f) => f.besitzer === R.moderator)
  && (await db.abfrage(`SELECT count(*) AS n FROM ${LS_ALT}.protokoll`)).rows[0].n == 1,
  "ein Schema von Stufe 1 wird nachgezogen: Protokoll bleibt, Funktionen bei ihren Rollen");
let laeuft = true;
try { await dienstDb.abfrage(`SELECT ${LS_ALT}.protokoll_geloeschte()`); } catch { laeuft = false; }
pruefe(laeuft, "protokoll_geloeschte (jetzt auch fuer Eingriffe) laeuft nach dem Nachziehen");
await db.abfrage(`DROP SCHEMA ${LS_ALT} CASCADE`);
pruefe((await db.abfrage("SELECT nspowner::regrole::text AS r FROM pg_namespace WHERE nspname = $1", [LS])).rows[0]?.r === R.besitzer, "das Schema gehoert der Besitzerrolle");
let fehlerBeiName = false;
try { await schemaEinrichten(besitzer, { schema: "x; DROP TABLE y" }); } catch { fehlerBeiName = true; }
pruefe(fehlerBeiName, "ein Schemaname mit Sonderzeichen wird abgelehnt");

await dienstDb.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'probe')`, [Date.now()]);
pruefe(true, "der Dienst darf ins Protokoll schreiben");
pruefe(await verboten(dienstDb, `UPDATE ${LS}.protokoll SET aktion = 'x'`), "der Dienst darf das Protokoll NICHT aendern");
pruefe(await verboten(dienstDb, `DELETE FROM ${LS}.protokoll`), "der Dienst darf das Protokoll NICHT loeschen");
pruefe(await verboten(dienstDb, `TRUNCATE ${LS}.protokoll`), "der Dienst darf das Protokoll NICHT leeren (TRUNCATE)");
pruefe(await verboten(dienstDb, `CREATE TABLE ${LS}.fremd (x int)`), "der Dienst darf im Schema nichts anlegen");
pruefe(await verboten(dienstDb, `ALTER TABLE ${LS}.protokoll DISABLE TRIGGER ALL`), "der Dienst darf Tabellen nicht umbauen");
pruefe(await verboten(dienstDb, `SELECT hash FROM ${ABG}.abgleich_profil`), "der Dienst sieht den Hash des Geheimnisses NICHT");
pruefe(await verboten(dienstDb, `SELECT id FROM ${ABG}.abgleich_profil`) && await verboten(dienstDb, `SELECT nr FROM ${ABG}.bestenliste_lauf`)
  && await verboten(dienstDb, `SELECT anzahl FROM ${ABG}.fehler_bericht`), "der Dienst liest keine Tabelle des Abgleichs selbst (nur ueber den Leser)");
pruefe(!(await verboten(dienstDb, `SELECT count(*) FROM ${LS}.abgleich_profile()`)) && !(await verboten(dienstDb, `SELECT * FROM ${LS}.abgleich_zaehlung(0, 0, 0)`)),
  "ueber die Funktionen des Lesers: ID, Stand, letzter Abgleich, Zaehlung");
pruefe(await verboten(dienstDb, `SELECT * FROM ${ABG}.abgleich_kopplung`), "der Dienst sieht keine Kopplungen");
pruefe(await verboten(dienstDb, `UPDATE ${ABG}.abgleich_profil SET stand = stand`), "der Dienst aendert nie einen gespeicherten Stand (Eingriffe sind eigene Zeilen)");
pruefe(await verboten(dienstDb, `DELETE FROM ${ABG}.bestenliste_lauf`), "der Dienst loescht nichts in der Bestenliste");
pruefe(await verboten(dienstDb, `SELECT ${LS}.profile_vorhanden(ARRAY['x'])`), "profile_vorhanden darf nur der Loescher");
pruefe(await verboten(dienstDb, `SELECT ${LS}.laeufe_vorhanden(ARRAY[1::bigint])`) && await verboten(dienstDb, `SELECT ${LS}.kennungen_vorhanden(ARRAY['x'])`)
  && !(await verboten(loescherDb, `SELECT ${LS}.laeufe_vorhanden(ARRAY[1::bigint])`)) && !(await verboten(loescherDb, `SELECT ${LS}.kennungen_vorhanden(ARRAY['x'])`)),
  "laeufe_vorhanden und kennungen_vorhanden (ADR 0109) darf nur der Loescher");
pruefe(await verboten(loescherDb, `SELECT grund FROM ${LS}.bestenliste_korrektur`) && await verboten(loescherDb, `SELECT grund FROM ${LS}.protokoll`)
  && await verboten(loescherDb, `UPDATE ${LS}.bestenliste_korrektur SET aktiv = false`) && await verboten(loescherDb, `UPDATE ${LS}.protokoll SET aktion = 'x'`)
  && !(await verboten(loescherDb, `SELECT kennung FROM ${LS}.bestenliste_korrektur`)),
  "der Loescher: von den Korrekturen nur die Kennung, vom Protokoll den Grund nur leeren, nicht lesen");
pruefe(!(await verboten(leserDb, "SELECT id, stand, abgleich FROM abgleich_profil")) && await verboten(leserDb, "SELECT hash FROM abgleich_profil"),
  "der Leser: ID, Stand, letzter Abgleich, nie der Hash");
pruefe(await verboten(leserDb, "SELECT lauf FROM bestenliste_lauf") && await verboten(leserDb, "SELECT pruefbau FROM bestenliste_lauf")
  && !(await verboten(leserDb, "SELECT nr, status, level_summe FROM bestenliste_lauf")), "Bestenliste nur die angezeigten Spalten, nicht den Lauf (N3)");
pruefe(await verboten(leserDb, `INSERT INTO ${LS}.zugang (credential_id, schluessel, bezeichnung, angelegt) VALUES ('x', 'y', 'z', 1)`)
  && await verboten(leserDb, `SELECT * FROM ${LS}.protokoll`) && await verboten(leserDb, "INSERT INTO fehler_bericht (schluessel) VALUES ('x')"),
  "der Leser schreibt nirgends und liest nichts vom Leitstand");
pruefe(await verboten(loescherDb, `SELECT id FROM ${ABG}.abgleich_profil`) && await verboten(loescherDb, `SELECT aktion FROM ${LS}.protokoll`)
  && await verboten(loescherDb, `INSERT INTO ${LS}.zugang (credential_id, schluessel, bezeichnung, angelegt) VALUES ('x', 'y', 'z', 1)`),
  "der Loescher: keine Tabelle des Abgleichs, vom Protokoll nur vier Spalten, keine Passkeys");
const fn = (await db.abfrage(`SELECT p.proname AS name, pg_get_userbyid(p.proowner) AS besitzer, p.prosecdef AS definer, array_to_string(p.proconfig, ',') AS konf
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = $1`, [LS])).rows;
const besitzerVon = (name) => fn.find((f) => f.name === name)?.besitzer;
pruefe(["abgleich_profile", "abgleich_zaehlung", "profile_vorhanden", "bestenliste_laeufe", "fehler_berichte", "bestenliste_eintraege",
  "stat_level_summen", "stat_tod_summen", "stat_bau_tage", "stat_level_wochen_summen", "stat_tod_wochen_summen", "stat_bau_wochen", "stat_verlauf_wochen",
  "laeufe_vorhanden", "kennungen_vorhanden"].every((f) => besitzerVon(f) === R.leser)
  && besitzerVon("protokoll_geloeschte") === R.loescher && besitzerVon("protokoll_aufraeumen") === R.besitzer
  && besitzerVon("lauf_zeilen") === R.korrektor && besitzerVon("lauf_setzen") === R.korrektor
  && fn.filter((f) => f.name.startsWith("markt_")).length === 10 && fn.filter((f) => f.name.startsWith("markt_")).every((f) => f.besitzer === R.moderator),
  "die Lesefunktionen (auch die der Zaehler und Wochensummen) gehoeren dem Leser, protokoll_geloeschte dem Loescher, lauf_zeilen und lauf_setzen dem Korrektor, die zehn markt_* dem Moderator");
pruefe((await db.abfrage(`SELECT has_schema_privilege($1, $2, 'CREATE') OR has_schema_privilege($3, $2, 'CREATE') OR has_schema_privilege($4, $2, 'CREATE')
    OR has_schema_privilege($5, $2, 'CREATE') AS ja`, [R.leser, LS, R.loescher, R.korrektor, R.moderator])).rows[0].ja === false,
  "Leser, Loescher, Korrektor und Moderator legen im Schema nichts an (CREATE nur kurz waehrend der Migration)");
// Der Moderator (ADR 0101): nur die Spalten der Moderation, nie wer gemeldet oder bewertet hat.
pruefe(!(await verboten(moderatorDb, "SELECT id, profil, status, meldungen, bauplan FROM markt_level")) && !(await verboten(moderatorDb, "SELECT level_id, grund, zeit, erledigt FROM markt_meldung"))
  && !(await verboten(moderatorDb, "SELECT profil, seit FROM markt_sperre")), "der Moderator liest, was die Moderation zeigt");
pruefe(await verboten(moderatorDb, "SELECT profil FROM markt_meldung") && await verboten(moderatorDb, "SELECT profil FROM markt_bewertung")
  && await verboten(moderatorDb, "SELECT profil FROM markt_favorit"), "der Moderator sieht NICHT, wer gemeldet, bewertet oder gemerkt hat");
pruefe(await verboten(moderatorDb, "SELECT lauf FROM markt_level") && await verboten(moderatorDb, "SELECT pruefbau FROM markt_level")
  && await verboten(moderatorDb, "SELECT stand FROM abgleich_profil") && await verboten(moderatorDb, "SELECT hash FROM abgleich_profil"),
  "keinen Lauf, keinen Stand, keinen Hash");
pruefe(await verboten(moderatorDb, "UPDATE markt_level SET bauplan = '{}'") && await verboten(moderatorDb, "UPDATE markt_level SET profil = 'x'")
  && await verboten(moderatorDb, "INSERT INTO markt_level (id) VALUES ('x')") && await verboten(moderatorDb, "DELETE FROM markt_meldung")
  && await verboten(moderatorDb, "INSERT INTO markt_bewertung (level_id, profil, fussbaelle, geaendert) VALUES ('x', 'y', 1, 1)")
  && await verboten(moderatorDb, "UPDATE markt_meldung SET grund = 'x'"), "kein Bauplan umschreiben, kein Level anlegen, keine Meldung loeschen oder Stimme erfinden");
pruefe(await verboten(dienstDb, `SELECT id FROM ${ABG}.markt_level`) && await verboten(dienstDb, `SELECT 1 FROM ${ABG}.markt_sperre`)
  && await verboten(dienstDb, `UPDATE ${ABG}.markt_level SET status = 'offen'`), "der Dienst liest und aendert den Markt nie selbst, nur ueber den Moderator");
pruefe(await verboten(fremdDb, `SELECT * FROM ${LS}.markt_levels('alle', 'neu', 10, 0)`) && await verboten(abgleichDb, `SELECT ${LS}.markt_sperre_setzen('x', true, 1, NULL)`),
  "die Funktionen des Moderators ruft nur der Dienst auf");
pruefe(await verboten(abgleichDb, `SELECT * FROM ${LS}.protokoll`), "der Abgleich liest das Protokoll NICHT");
pruefe(await verboten(abgleichDb, `SELECT * FROM ${LS}.zugang`), "der Abgleich sieht keine Passkeys");
pruefe(!(await verboten(abgleichDb, `SELECT ${LS}.protokoll_geloeschte()`)), "der Abgleich darf Eintraege geloeschter Profile leeren lassen");
pruefe(await verboten(abgleichDb, `SELECT ${LS}.protokoll_aufraeumen()`), "der Abgleich darf das Protokoll nicht aufraeumen");
pruefe(await verboten(fremdDb, `SELECT ${LS}.protokoll_geloeschte()`), "eine fremde Rolle darf keine der Funktionen aufrufen (kein PUBLIC)");
pruefe(fn.length === 30 && fn.every((f) => f.definer && f.konf.includes("search_path=pg_catalog, pg_temp") && f.konf.includes("row_security=off")),
  `alle ${fn.length} Funktionen: SECURITY DEFINER, fester search_path, row_security=off`);
pruefe(await verboten(abgleichDb, `SELECT * FROM ${LS}.abgleich_profile()`) && await verboten(fremdDb, `SELECT * FROM ${LS}.fehler_berichte()`),
  "die Lesefunktionen ruft nur der Dienst auf"); 
await db.abfrage(`DELETE FROM ${LS}.protokoll`);
const still = () => {};
pruefe(await aufSchemaWarten(dienstDb, LS, { melden: still }) === true, "der Dienst erkennt: Schema und Leserechte sind da");
let versuche = 0;
pruefe(await aufSchemaWarten(dienstDb, `${LS}_fehlt`, { melden: () => versuche++, abbruch: () => versuche > 0 }) === false && versuche === 1,
  "ohne Schema wartet er (statt abzustuerzen), bis SIGTERM das Warten beendet");

// --- DIENSTE --------------------------------------------------------------------------------

// Feste Startzeit 10:00 UTC des laufenden Tages: Die Pruefung stellt die Uhr um gut vier Stunden vor.
// Mit der echten Uhrzeit liefe ein Abendlauf ueber Mitternacht, und der Tagesstand zaehlte zwei Tage.
let jetzt = (() => { const t = new Date(); t.setUTCHours(10, 0, 0, 0); return t.getTime(); })();
const uhr = () => jetzt;
const HERKUNFT = "https://leitstand.fehntjer-woelfe.de";
const ZAEHLUNG = "zaehl-" + randomBytes(18).toString("base64url");
const GRENZEN = { versucheJeIp: 10_000, jeMinute: 10_000 };
const starten = (mehr = {}) => leitstandStarten({ datenbank: dienstDb, herkunft: HERKUNFT, port: 0, schema: LS, uhr, grenzen: GRENZEN, zaehlungToken: ZAEHLUNG, ...mehr });
const ls = await starten();
// Der Abgleich auf derselben Datenbank, damit das Loeschen eines Profils echt durchlaeuft.
const abgleich = await dienstStarten({ port: 0, datenbank: db, uhr, leitstand: { leser: R.leser, moderator: R.moderator, schema: LS } });

/** Ein Browser: haelt das Cookie und das Schutz-Token. */
class Browser {
  constructor(dienst = ls, ip = null) { this.dienst = dienst; this.ip = ip; this.cookie = null; this.schutz = null; this.setCookie = null; }
  async post(weg, koerper = {}, { herkunft = HERKUNFT, art = "application/json", schutz = this.schutz, roh = null } = {}) {
    const kopf = { "content-type": art };
    if (this.ip) kopf["x-forwarded-for"] = this.ip;
    if (herkunft) kopf.origin = herkunft;
    if (this.cookie) kopf.cookie = `__Host-leitstand=${this.cookie}`;
    if (schutz) kopf["x-leitstand-schutz"] = schutz;
    const r = await fetch(this.dienst.adresse + weg, { method: "POST", headers: kopf, body: roh ?? JSON.stringify(koerper) });
    const sc = r.headers.getSetCookie?.() ?? [];
    this.setCookie = sc[0] ?? null;
    for (const c of sc) {
      const m = /^__Host-leitstand=([^;]*)/.exec(c);
      if (m) this.cookie = m[1] || null;
    }
    const daten = await r.json().catch(() => ({}));
    if (daten?.schutz) this.schutz = daten.schutz;
    return { status: r.status, daten, kopf: r.headers };
  }
}

/** Komplett anmelden mit einem Passkey. */
async function anmelden(b, pk, f = {}) {
  const o = await b.post("/api/anmelden/optionen");
  if (o.status !== 200) return o;
  return b.post("/api/anmelden", { antwort: pk.anmelden(o.daten.optionen, f) });
}
const protokoll = async () => (await db.abfrage(`SELECT * FROM ${LS}.protokoll ORDER BY nr`)).rows;
const letzte = async () => (await protokoll()).at(-1);
const minuten = (n) => { jetzt += n * 60_000; };

// --- 2. Kopfzeilen, Seite, Herkunft -----------------------------------------------------------
abschnitt("2. Kopfzeilen, Seite und Schutz vor fremden Seiten");
let r = await fetch(ls.adresse + "/");
let html = await r.text();
pruefe(r.status === 200 && /<title>Leitstand/.test(html), "GET / liefert die Seite");
pruefe(r.headers.get("content-security-policy") === CSP, "CSP wie im Plan");
pruefe(/frame-ancestors 'none'/.test(CSP) && /require-trusted-types-for 'script'/.test(CSP) && !/unsafe/.test(CSP), "CSP: kein Einbetten, Trusted Types, nichts mit unsafe");
pruefe(r.headers.get("strict-transport-security")?.startsWith("max-age=") && r.headers.get("x-content-type-options") === "nosniff"
  && r.headers.get("referrer-policy") === "no-referrer" && r.headers.get("cross-origin-opener-policy") === "same-origin", "HSTS, nosniff, Referrer-Policy, COOP");
pruefe(r.headers.get("x-robots-tag") === "noindex, nofollow" && /noindex/.test(html), "nicht fuer Suchmaschinen");
pruefe(!r.headers.get("access-control-allow-origin"), "keine CORS-Kopfzeilen");
// Jedes Skript-Element muss eine Quelle haben; Gross- und Kleinschreibung zaehlen nicht (<SCRIPT>).
const skripte = html.match(/<script\b[^>]*>/gi) ?? [];
pruefe(!/\son\w+=|\sstyle=/i.test(html) && skripte.length > 0 && skripte.every((s) => /\ssrc=/i.test(s)), "kein Inline-Skript, keine Inline-Ereignisse, kein Inline-Stil in der Seite");
r = await fetch(ls.adresse + "/leitstand.js");
const js = await r.text();
pruefe(r.status === 200 && !/innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function|document\.write/.test(js.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "")), "das Skript baut nichts aus HTML-Text");
r = await fetch(ls.adresse + "/robots.txt");
pruefe(r.status === 200 && /Disallow: \//.test(await r.text()), "robots.txt sperrt alles");
r = await fetch(ls.adresse + "/gesund");
pruefe(r.status === 200 && (await r.json()).ok === true, "GET /gesund");
r = await fetch(ls.adresse + "/../server/leitstand-dienst.mjs");
pruefe(r.status === 404, "keine Dateien ausserhalb der Liste");
r = await fetch(ls.adresse + "/api/sitzung", { method: "PUT" });
pruefe(r.status === 405, "andere Methoden: 405");
const b0 = new Browser();
pruefe((await b0.post("/api/sitzung", {}, { herkunft: null })).status === 403, "ohne Origin: 403");
pruefe((await b0.post("/api/sitzung", {}, { herkunft: "https://fehntjer-woelfe.de" })).status === 403, "fremde Origin (auch die eigene Hauptdomain): 403");
pruefe((await b0.post("/api/sitzung", {}, { herkunft: "https://leitstand.fehntjer-woelfe.de.boese.example" })).status === 403, "aehnliche Origin: 403");
pruefe((await b0.post("/api/sitzung", {}, { art: "text/plain" })).status === 415, "text/plain (Formular ohne Vorabfrage): 415");
pruefe((await b0.post("/api/sitzung", {}, { art: "application/x-www-form-urlencoded" })).status === 415, "Formular: 415");
pruefe((await b0.post("/api/sitzung", null, { roh: "[1,2]" })).status === 400, "kein Objekt: 400");
pruefe((await b0.post("/api/sitzung", null, { roh: "{kaputt" })).status === 400, "kaputtes JSON: 400");
pruefe((await b0.post("/api/sitzung", null, { roh: JSON.stringify({ x: "y".repeat(70_000) }) })).status === 413, "zu gross: 413");
let s = await b0.post("/api/sitzung");
pruefe(s.status === 200 && s.daten.angemeldet === false && s.daten.eingerichtet === false, "ohne Anmeldung: nicht angemeldet, noch nicht eingerichtet");
pruefe(s.kopf.get("cache-control") === "no-store", "Antworten der Schnittstelle: no-store");
for (const w of ["/api/uebersicht", "/api/statistik", "/api/profil", "/api/profile/suchen", "/api/protokoll", "/api/fehler", "/api/bestenliste", "/api/passkeys", "/api/passkey/neu/optionen", "/api/abmelden"])
  if ((await b0.post(w, { id: "x" })).status !== 401) pruefe(false, `${w} ohne Anmeldung muss 401 sein`);
pruefe(true, "alle geschuetzten Wege ohne Anmeldung: 401");

// --- 3. Einrichten mit Code -----------------------------------------------------------------
abschnitt("3. Erster Passkey mit Einrichtungscode");
const pk1 = passkeyAttrappe({ herkunft: HERKUNFT });
const b1 = new Browser();
r = await b1.post("/api/einrichten/code", { code: "AAAA-BBBB-CCCC-DDDD", bezeichnung: "Handy" });
pruefe(r.status === 401, "ohne erzeugten Code: abgelehnt");
pruefe((await letzte()).aktion === "einrichtungscode-falsch" && (await letzte()).ergebnis === "abgelehnt", "der Fehlversuch steht im Protokoll");
const code1 = await codeErzeugen(dienstDb, { schema: LS, uhr });
pruefe(/^([A-Z2-7]{4}-){7}[A-Z2-7]{4}$/.test(code1), `Code: 32 Zeichen Basis 32, 160 Bit (${code1.slice(0, 4)}-…)`);
pruefe(!JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.einrichtung`)).rows).includes(code1.replace(/-/g, "")), "in der Datenbank steht nur der Hash des Codes");
r = await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "<script>" });
pruefe(r.status === 400, "Bezeichnung mit Sonderzeichen: 400");
r = await b1.post("/api/einrichten/code", { code: code1.toLowerCase().replace(/-/g, " "), bezeichnung: "Handy" });
const reg = r.daten.optionen;
pruefe(r.status === 200 && reg.rp.id === "leitstand.fehntjer-woelfe.de", "Code gilt auch klein und mit Leerzeichen; rpID ist genau der Host");
pruefe(reg.authenticatorSelection.userVerification === "required" && reg.authenticatorSelection.residentKey === "required" && reg.attestation === "none",
  "Benutzerpruefung Pflicht, auffindbarer Schluessel, keine Attestierung");
pruefe(JSON.stringify(reg.pubKeyCredParams.map((p) => p.alg)) === "[-8,-7,-257]", "Algorithmen EdDSA, ES256, RS256");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg, { herkunft: "https://boese.example" }) });
pruefe(r.status === 401 && !b1.cookie, "Registrierung von fremder Herkunft: abgelehnt");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg) });
pruefe(r.status === 401, "dieselbe Herausforderung ein zweites Mal: abgelehnt (einmal gueltig)");
let reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
pruefe(!!reg2, "der Code gilt nach einem gescheiterten Versuch weiter");
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { ohneUv: true }) });
pruefe(r.status === 401, "ohne Benutzerpruefung (UV): abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { rpId: "fehntjer-woelfe.de" }) });
pruefe(r.status === 401, "falsche rpID: abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2, { typ: "webauthn.get" }) });
pruefe(r.status === 401, "falsche Art (get statt create): abgelehnt");
reg2 = (await b1.post("/api/einrichten/code", { code: code1, bezeichnung: "Handy" })).daten.optionen;
r = await b1.post("/api/einrichten/passkey", { antwort: pk1.erstellen(reg2) });
pruefe(r.status === 200 && r.daten.angemeldet && !!b1.cookie && !!b1.schutz, "richtiger Code und Passkey: angelegt und angemeldet");
pruefe(/^__Host-leitstand=[A-Za-z0-9_-]{43}; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=7200$/.test(b1.setCookie ?? ""), "Cookie: __Host-, Secure, HttpOnly, SameSite=Strict, Path=/, 2 Stunden");
pruefe(b1.schutz !== b1.cookie, "das Schutz-Token ist nicht das Cookie");
pruefe((await new Browser().post("/api/einrichten/code", { code: code1, bezeichnung: "Zweit" })).status === 401, "der Code ist verbraucht");
const zeilen = JSON.stringify(await protokoll());
pruefe(zeilen.includes('"passkey-angelegt"') && zeilen.includes('"einrichtungscode"'), "Protokoll: Passkey angelegt, auf dem Weg Einrichtungscode");
const sitzungDb = JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.sitzung`)).rows);
pruefe(!sitzungDb.includes(b1.cookie) && !sitzungDb.includes(b1.schutz), "in der Datenbank weder Sitzungstoken noch Schutz-Token");

// --- 4. Sitzung und Schutz-Token ---------------------------------------------------------------
abschnitt("4. Sitzung, Schutz-Token");
s = await b1.post("/api/sitzung");
pruefe(s.daten.angemeldet && s.daten.passkey.bezeichnung === "Handy" && s.daten.schutz === b1.schutz, "die Sitzung kennt Passkey und Schutz-Token");
pruefe((await b1.post("/api/uebersicht", {}, { schutz: "" })).status === 403, "ohne Schutz-Token: 403");
pruefe((await b1.post("/api/uebersicht", {}, { schutz: b1.schutz.slice(0, -2) + "xx" })).status === 403, "falsches Schutz-Token: 403");
pruefe((await b1.post("/api/uebersicht", {}, { herkunft: "https://boese.example" })).status === 403, "mit Cookie, aber fremder Origin: 403");
pruefe((await b1.post("/api/uebersicht")).status === 200, "mit Cookie, Origin und Schutz-Token: 200");
const gestohlen = new Browser(); gestohlen.schutz = b1.schutz;
pruefe((await gestohlen.post("/api/uebersicht")).status === 401, "Schutz-Token allein (ohne Cookie): 401");

// --- 5. Anmelden ------------------------------------------------------------------------------
abschnitt("5. Anmelden mit Passkey, und was abgelehnt wird");
minuten(11);   // eigenes Fenster fuer die Fehlversuche
const b2 = new Browser();
let o = await b2.post("/api/anmelden/optionen");
pruefe(o.daten.optionen.allowCredentials.length === 0 && o.daten.optionen.userVerification === "required" && o.daten.optionen.rpId === "leitstand.fehntjer-woelfe.de",
  "Optionen: ohne Liste der Passkeys (kein Hinweis, welche es gibt), UV Pflicht, rpID");
const falsch = [
  [{ herkunft: "https://boese.example" }, "fremde Herkunft"], [{ herkunft: "http://leitstand.fehntjer-woelfe.de" }, "http statt https"],
  [{ rpId: "boese.example" }, "fremde rpID"], [{ ohneUv: true }, "ohne Benutzerpruefung"], [{ ohneUp: true }, "ohne Anwesenheit (UP)"],
  [{ falscheSignatur: true }, "falsche Signatur"], [{ typ: "webauthn.create" }, "falsche Art"], [{ challenge: "AAAA" }, "fremde Herausforderung"],
];
for (const [f, text] of falsch) {
  const x = await anmelden(b2, pk1, f);
  pruefe(x.status === 401 && !b2.cookie, `${text}: abgelehnt`);
}
const fremderPk = passkeyAttrappe({ herkunft: HERKUNFT });
fremderPk.erstellen({ user: { id: "AAAA" }, challenge: "AAAA", rp: { id: "leitstand.fehntjer-woelfe.de" } });
pruefe((await anmelden(b2, fremderPk)).status === 401, "unbekannter Passkey: abgelehnt");
minuten(11);   // 9 Fehlversuche: vor dem zehnten ein neues Fenster, die Sperre prueft Teil 6
o = await b2.post("/api/anmelden/optionen");
const gute = pk1.anmelden(o.daten.optionen);
pruefe((await b2.post("/api/anmelden", { antwort: gute })).status === 200, "richtiger Passkey: angemeldet");
const b2b = new Browser();
pruefe((await b2b.post("/api/anmelden", { antwort: gute })).status === 401, "dieselbe Antwort noch einmal (Wiederholung): abgelehnt");
pruefe((await anmelden(b2b, pk1, { zaehler: 1 })).status === 401, "Signaturzaehler rueckwaerts (geklonter Schluessel): abgelehnt");
const fehlZeilen = (await protokoll()).filter((z) => z.ergebnis === "abgelehnt" && z.aktion === "anmeldung-fehlgeschlagen");
pruefe(fehlZeilen.length >= 8 && fehlZeilen.every((z) => z.grund && !/\d+\.\d+\.\d+\.\d+/.test(z.grund)),
  "jeder Fehlversuch mit offener Herausforderung im Protokoll, mit festem Grund, ohne IP");
pruefe(!fehlZeilen.some((z) => z.grund === "challenge") && fehlZeilen.some((z) => z.grund === "unbekannt") && fehlZeilen.some((z) => z.grund === "signatur"),
  "fremde Herausforderung: verworfen, ohne Protokoll; unbekannter Passkey und falsche Signatur mit Grund");

// --- 6. Bremse fuer alle -------------------------------------------------------------------------
abschnitt("6. Bremse nach 10 Fehlschlaegen, fuer alle - gueltige Anmeldungen kommen durch");
minuten(11);
const b3 = new Browser();
for (let i = 0; i < 9; i++) await anmelden(b3, pk1, { falscheSignatur: true });
pruefe((await anmelden(b3, pk1)).status === 200, "nach 9 Fehlschlaegen geht es noch");
r = await anmelden(b3, pk1, { falscheSignatur: true });
pruefe(r.status === 429 && /gebremst/.test(r.daten.fehler), "der 10. Fehlschlag loest die Bremse aus (429)");
r = await anmelden(new Browser(), pk1, { falscheSignatur: true });
pruefe(r.status === 429, "danach bekommt jeder Fehlschlag 429");
r = await anmelden(new Browser(), pk1);
pruefe(r.status === 200, "der richtige Passkey kommt trotzdem durch (Befund H2)");
pruefe((await protokoll()).some((z) => z.aktion === "anmeldung-gebremst"), "die Bremse steht im Protokoll");
s = await new Browser().post("/api/sitzung");
pruefe(s.daten.gebremstBis > jetzt, "die Seite erfaehrt, bis wann");
const lsNeu = await starten();
r = await anmelden(new Browser(lsNeu), pk1, { falscheSignatur: true });
pruefe(r.status === 429, "die Bremse ueberlebt einen Neustart (sie steht in der Datenbank)");
await lsNeu.schliessen();
pruefe((await b3.post("/api/uebersicht")).status === 200, "laufende Sitzungen bleiben bestehen");
minuten(16);
pruefe((await anmelden(new Browser(), pk1, { falscheSignatur: true })).status === 401 && (await anmelden(new Browser(), pk1)).status === 200,
  "nach 15 Minuten: Fehlschlaege wieder 401");

// --- 7. Zeitgrenzen der Sitzung --------------------------------------------------------------------
abschnitt("7. 15 Minuten ohne Aktion, hoechstens 2 Stunden");
const b4 = new Browser();
await anmelden(b4, pk1);
minuten(14);
pruefe((await b4.post("/api/uebersicht")).status === 200, "nach 14 Minuten: noch da (und verlaengert)");
minuten(14);
pruefe((await b4.post("/api/uebersicht")).status === 200, "weitere 14 Minuten: noch da");
minuten(16);
pruefe((await b4.post("/api/uebersicht")).status === 401, "16 Minuten ohne Aktion: abgelaufen");
const b5 = new Browser();
await anmelden(b5, pk1);
let ok = true;
for (let i = 0; i < 11; i++) { minuten(10); ok &&= (await b5.post("/api/sitzung")).daten.angemeldet === true; }
pruefe(ok, "mit Aktionen alle 10 Minuten: 110 Minuten lang angemeldet");
minuten(11);
pruefe((await b5.post("/api/uebersicht")).status === 401, "nach mehr als 2 Stunden ist trotzdem Schluss");

// --- 8. Frische Bestaetigung, Passkeys verwalten -------------------------------------------------------
abschnitt("8. Frische Bestaetigung, zweiter Passkey, sperren");
const b6 = new Browser();
await anmelden(b6, pk1);
pruefe((await b6.post("/api/sitzung")).daten.frisch === true, "direkt nach der Anmeldung: frisch");
minuten(6);
r = await b6.post("/api/passkey/neu/optionen", { bezeichnung: "Laptop" });
pruefe(r.status === 403 && r.daten.bestaetigen === true, "nach 6 Minuten: Passkey anlegen verlangt Bestaetigung");
pruefe((await b6.post("/api/uebersicht")).status === 200, "Lesen verlangt keine Bestaetigung");
o = await b6.post("/api/bestaetigen/optionen");
const b6fremd = new Browser(); await anmelden(b6fremd, pk1);
pruefe((await b6fremd.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) })).status === 401, "Bestaetigung gehoert zur Sitzung, die sie angefordert hat");
o = await b6.post("/api/bestaetigen/optionen");
pruefe((await b6.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) })).status === 200, "mit dem Passkey bestaetigt");
r = await b6.post("/api/passkey/neu/optionen", { bezeichnung: "Laptop" });
pruefe(r.status === 200 && r.daten.optionen.excludeCredentials.length === 1, "jetzt geht es; der vorhandene Passkey ist ausgeschlossen");
const pk2 = passkeyAttrappe({ herkunft: HERKUNFT });
r = await b6.post("/api/passkey/neu", { antwort: pk2.erstellen(r.daten.optionen) });
pruefe(r.status === 200 && r.daten.passkey.bezeichnung === "Laptop", "zweiter Passkey angelegt");
const b7 = new Browser();
pruefe((await anmelden(b7, pk2)).status === 200, "mit dem zweiten Passkey anmelden");
r = await b6.post("/api/passkeys");
pruefe(r.daten.passkeys.length === 2 && r.daten.passkeys.filter((p) => p.dieser).length === 1, "Liste der Passkeys, diese Sitzung markiert");
pruefe(!JSON.stringify(r.daten).includes("schluessel") && !JSON.stringify(r.daten).includes("credential"), "die Liste zeigt keine Schluessel");
minuten(6);
pruefe((await b6.post("/api/passkey/sperren", { id: r.daten.passkeys[1].id })).status === 403, "Sperren verlangt ebenfalls frische Bestaetigung");
o = await b6.post("/api/bestaetigen/optionen");
await b6.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) });
const id2 = r.daten.passkeys.find((p) => p.bezeichnung === "Laptop").id, id1 = r.daten.passkeys.find((p) => p.bezeichnung === "Handy").id;
r = await b6.post("/api/passkey/sperren", { id: id2 });
pruefe(r.status === 200, "zweiten Passkey gesperrt");
pruefe((await b7.post("/api/uebersicht")).status === 401, "seine Sitzungen enden sofort");
pruefe((await anmelden(new Browser(), pk2)).status === 401, "mit dem gesperrten Passkey geht keine Anmeldung mehr");
r = await b6.post("/api/passkey/sperren", { id: id1 });
pruefe(r.status === 409, "den letzten aktiven Passkey sperrt man nicht (409)");
const gesperrt = (await protokoll()).find((z) => z.aktion === "passkey-gesperrt");
pruefe(gesperrt && gesperrt.zugang === id1 && gesperrt.ziel === String(id2) && gesperrt.vorher && gesperrt.nachher, "Protokoll: wer wen gesperrt hat, vorher und nachher");

// --- 9. Abmelden --------------------------------------------------------------------------------------
abschnitt("9. Abmelden, ueberall abmelden");
const b8 = new Browser(), b9 = new Browser();
await anmelden(b8, pk1); await anmelden(b9, pk1);
r = await b8.post("/api/abmelden");
pruefe(r.status === 200 && /Max-Age=0/.test(b8.setCookie ?? "") && !b8.cookie, "abmelden loescht das Cookie");
pruefe((await b8.post("/api/sitzung")).daten.angemeldet === false, "und die Sitzung");
pruefe((await b9.post("/api/sitzung")).daten.angemeldet === true, "andere Sitzungen bleiben");
r = await b9.post("/api/ueberall-abmelden");
pruefe(r.status === 200 && r.daten.sitzungen >= 2, "ueberall abmelden beendet alle Sitzungen");
pruefe((await b6.post("/api/sitzung")).daten.angemeldet === false, "auch die auf anderen Geraeten");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.sitzung`)).rows[0].n) === 0, "keine Sitzung mehr in der Datenbank");

// --- 10. Ansichten ---------------------------------------------------------------------------------------
abschnitt("10. Statistik, Profile, Bestenliste, Fehlerberichte (nur lesen)");
const [L1, L2] = LEVEL_LISTE.map((l) => l.name);
const ids = [];
const NAMEN = ["Flinker Wolf", "Schlauer Fuchs", "Mutiger Otter", "Kleine Moewe", "Wilder Wolf", "Frecher Dachs", "Stiller Reiher"];
for (let i = 0; i < 7; i++) {
  const id = `prof${Z}${i}`;
  ids.push(id);
  const erfolge = { version: 1, level: { [L1]: { rang: i < 3 ? "gold" : "silber", baelle: 3 + i, zeit: 60 + i * 5 }, ...(i < 2 ? { [L2]: { rang: "bronze", baelle: 1, zeit: 200 } } : {}) } };
  const dinge = [`hat:trikot-blau:40`, ...(i < 2 ? ["hat:schuhe-gelb:20"] : []), `trage:trikot:${jetzt}:trikot-blau`];
  const stand = { profil: { id, name: NAMEN[i], zahl: i + 1, farbe: i, code: null }, teile: { erfolge, fanshop: { version: 1, dinge } } };
  await db.abfrage("INSERT INTO abgleich_profil (id, hash, stand, abgleich) VALUES ($1, 'h', $2, $3)", [id, JSON.stringify(stand), jetzt - i * 3 * 86400_000]);
}
const ba = new Browser();
minuten(11);   // die Statistik von vorhin (ohne Profile) ist dann nicht mehr zwischengespeichert
await anmelden(ba, pk1);
const st = (await ba.post("/api/statistik")).daten;
const z1 = st.level.find((l) => l.name === L1 && l.teil === "allein"), z2 = st.level.find((l) => l.name === L2 && l.teil === "allein");
pruefe(st.aktiv.gesamt === 7 && st.aktiv.monat === 7, "aktive Profile: 7 gesamt, 7 in 30 Tagen");
pruefe(st.aktiv.tag === null && st.aktiv.woche === null, "unter 5 (1 heute, 3 in 7 Tagen): nicht gezeigt");
pruefe(z1.geschafft === 7 && z1.zeitMedian === 75 && z1.baelleMittel === 6, "Level mit 7 Profilen: Anzahl, Median der Zeit, Mittel der Baelle");
pruefe(z1.raenge.gold === null && z1.raenge.silber === null && z1.goldPlus === null, "Raenge darin: 3 Gold und 4 Silber - beide unter 5, beide verborgen, auch zusammengefasst");
pruefe(z2.geschafft === null && z2.raenge === null && z2.zeitMedian === null && z2.zeitBeste === null, "Level mit 2 Profilen: nichts ausser 'unter 5'");
pruefe(st.fanshop.gekauft.liste.length === 1 && st.fanshop.gekauft.liste[0].id === "trikot-blau" && st.fanshop.gekauft.weitereUnterSchwelle === 1,
  "Fanshop: 7x gekauft gezeigt, 2x gekauft nur als 'weitere unter 5'");
pruefe(st.fanshop.getragen.liste[0]?.anzahl === 7, "Fanshop: getragen");
pruefe(!JSON.stringify(st).includes(ids[0]) && !JSON.stringify(st).includes("Flinker"), "die Statistik nennt kein Profil");
await db.abfrage("UPDATE abgleich_profil SET abgleich = $1 WHERE id = $2", [jetzt, ids[6]]);
pruefe((await ba.post("/api/statistik")).daten.aktiv.woche === null, "die Statistik wird zehn Minuten zwischengespeichert");

const vorher = (await protokoll()).length;
let su = await ba.post("/api/profile/suchen", { text: "wolf" });
pruefe(su.status === 200 && su.daten.treffer.length === 2, "Suche nach Namensteil (gross/klein egal): 2 Woelfe");
su = await ba.post("/api/profile/suchen", { text: "Flinker Wolf 1" });
pruefe(su.daten.treffer.length === 1 && su.daten.treffer[0].id === ids[0], "Suche nach Name mit Zahl");
su = await ba.post("/api/profile/suchen", { nummer: unterscheidung(ids[3]) });
pruefe(su.daten.treffer.some((t) => t.id === ids[3]), "Suche nach der Nummer aus der Bestenliste");
pruefe((await ba.post("/api/profile/suchen", {})).status === 400, "ohne Suchbegriff: 400");
pruefe((await protokoll()).length === vorher, "Suchen steht nicht im Protokoll (zeigt nur Name und Nummer)");
let p = await ba.post("/api/profil", { id: ids[0] });
pruefe(p.status === 200 && p.daten.name === "Flinker Wolf" && p.daten.nummer === unterscheidung(ids[0]), "Profil ansehen");
const eintrag = await letzte();
pruefe(eintrag.aktion === "profil-angesehen" && eintrag.ziel_art === "profil" && eintrag.ziel === ids[0] && eintrag.zugang === id1, "das Ansehen steht im Protokoll, mit Passkey und Profil");
const roh0 = JSON.parse((await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [ids[0]])).rows[0].stand);
const erw = kontostand(fanshopLesen(JSON.stringify(roh0.teile.fanshop)), erfolgeLesen(JSON.stringify(roh0.teile.erfolge)), LEVEL_LISTE.map((l) => l.name), erfolgeLesen(null), KOOP_LEVEL.map((l) => l.name));
pruefe(p.daten.punkte.kontostand === erw && p.daten.punkte.ausgegeben === 60, `Kontostand wie im Spiel gerechnet (${erw}), Ausgaben 60`);
pruefe(p.daten.level.find((l) => l.name === L1).allein.rang === "gold" && p.daten.fanshop.besitz.length === 2 && p.daten.fanshop.getragen[0].id === "trikot-blau", "Level und Fanshop des Profils");
pruefe(!("hash" in p.daten) && !JSON.stringify(p.daten).includes('"h"'), "kein Hash in der Antwort");
pruefe((await ba.post("/api/profil", { id: "gibtsnicht1" })).status === 404, "unbekanntes Profil: 404");
pruefe((await ba.post("/api/profil", { id: "../x" })).status === 400, "ungueltige ID: 400");

const S1 = (await import("../src/logik/level-pruefsumme.ts")).levelPruefsumme(LEVEL_LISTE[0].daten);
const lauf = (nr, profil, status, rang, summe = S1) => db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert, rang, baelle, zeit_ms, grund)
  VALUES ($1, $2, $3, 'allein', $4, $5, $6, $6, $7, 4, 61000, $8)`, [profil, L1, summe, status, `k${nr}${Z}`, jetzt - nr, rang, status === "abgelehnt" ? "Lauf passt nicht" : null]);
await lauf(1, ids[0], "eingetragen", 3); await lauf(2, ids[1], "abgelehnt", null); await lauf(3, ids[2], "eingetragen", 2, "alte-summe");
const bl = await ba.post("/api/bestenliste", { level: L1, kategorie: "allein" });
pruefe(bl.status === 200 && bl.daten.eintraege.length === 3, "Bestenliste: alle Laeufe, auch abgelehnte");
pruefe(bl.daten.eintraege[0].name === "Flinker Wolf 1" && bl.daten.eintraege[0].rang === "gold", "mit Namen und Medaille");
pruefe(bl.daten.eintraege.find((e) => e.name === "Mutiger Otter 3")?.alteFassung === true && bl.daten.eintraege[0].alteFassung === false, "Laeufe einer alten Levelfassung sind markiert");
pruefe(bl.daten.eintraege.find((e) => e.status === "abgelehnt")?.grund === "Lauf passt nicht", "abgelehnt mit Grund");
pruefe((await ba.post("/api/bestenliste", { level: "gibtsnicht", kategorie: "allein" })).status === 400, "unbekanntes Level: 400");

await db.abfrage(`INSERT INTO fehler_bericht (schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner) VALUES ($1, 3, $2, $2, $3, '{"Chrome 140": 3}', '{"WebGL2": 3}')`,
  ["ab".repeat(32), jetzt - 3600_000, JSON.stringify({ text: "TypeError: x ist undefined", stelle: "spiel.ts:12", stapel: ["a@spiel.ts:12", "b@main.ts:3"], stand: "v1.2.3", art: "fehler" })]);
let fe = await ba.post("/api/fehler");
pruefe(fe.status === 200 && fe.daten.liste[0].kennung === "ab".repeat(6) && fe.daten.liste[0].neu && fe.daten.zaehlung.meldungen === 3, "Fehlerberichte: Liste und Zaehlung");
fe = await ba.post("/api/fehler/eintrag", { kennung: "ab".repeat(6) });
pruefe(fe.status === 200 && fe.daten.stapel.length === 2 && fe.daten.browser["Chrome 140"] === 3, "ein Fehlerbericht mit Stapel und Browsern");
pruefe((await ba.post("/api/fehler/eintrag", { kennung: "zz" })).status === 400, "ungueltige Kennung: 400");
const ue = await ba.post("/api/uebersicht");
pruefe(ue.status === 200 && ue.daten.fehler.neu24h === 1 && ue.daten.letzte.length > 0 && ue.daten.verlauf.length === 1, "Uebersicht: Fehler, letzte Eintraege, Verlauf mit dem heutigen Tag");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.stat_tag`)).rows[0].n) === 4, "Tagesstand: vier Zahlen (aktiv 24 h, 7 Tage, 30 Tage, gesamt), kein Wert je Profil");
for (let i = 0; i < 60; i++) await dienstDb.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'probe')`, [jetzt]);
const p1 = await ba.post("/api/protokoll");
const p2 = await ba.post("/api/protokoll", { vor: p1.daten.weiter });
pruefe(p1.daten.eintraege.length === 50 && p2.daten.eintraege[0].nr < p1.daten.eintraege.at(-1).nr, "Protokoll seitenweise, neueste zuerst");
pruefe(p1.daten.eintraege.some((e) => e.passkey === "Handy" || e.aktion === "probe"), "mit der Bezeichnung des Passkeys");

// --- 11. Profil loeschen: Protokoll ohne ID ------------------------------------------------------
abschnitt("11. Geloeschte Profile verschwinden sofort aus dem Protokoll");
const gh = geheimnisText(randomBytes(16)), pid = `loesch${Z}`;
const st0 = { profil: { id: pid, name: "Treuer Wolf", zahl: 9, farbe: 1, code: null }, teile: { erfolge: { version: 1, level: {} } } };
r = await fetch(abgleich.adresse + "/profil/abgleich", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid, geheimnis: gh, stand: st0 }) });
pruefe(r.status === 200, "ein Profil ueber den Abgleich angelegt");
await ba.post("/api/profil", { id: pid });
pruefe((await protokoll()).some((z) => z.ziel === pid), "angesehen - steht im Protokoll");
r = await fetch(abgleich.adresse + "/profil", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid, geheimnis: gh }) });
pruefe(r.status === 200, "das Kind (oder die Eltern) loeschen das Profil ueber den Abgleich");
const nach = await protokoll();
pruefe(!JSON.stringify(nach).includes(pid), "danach steht die ID nirgends mehr im Protokoll");
pruefe(nach.some((z) => z.ziel_art === "profil-geloescht" && z.ziel === null && z.aktion === "profil-angesehen"), "der Eintrag bleibt, als 'Profil geloescht' ohne ID");
pruefe(nach.filter((z) => z.ziel_art === "profil").length > 0, "Eintraege zu noch vorhandenen Profilen bleiben");
await db.abfrage("DELETE FROM abgleich_profil WHERE id = $1", [ids[6]]);
await leitstandProtokollLeeren(abgleichDb, LS);
pruefe(true, "auch als Rolle des Abgleichs aufrufbar (Aufraeumen nach 400 Tagen ohne Abgleich)");

// --- 12. Aufbewahrung -------------------------------------------------------------------------------
abschnitt("12. Protokoll 400 Tage, Sitzungen und Codes aufraeumen");
await db.abfrage(`INSERT INTO ${LS}.protokoll (zeit, aktion) VALUES ($1, 'uralt'), ($2, 'alt')`, [Date.now() - 401 * 86400_000, Date.now() - 399 * 86400_000]);
await ls.aufraeumen();
const nachAuf = (await protokoll()).map((z) => z.aktion);
pruefe(!nachAuf.includes("uralt") && nachAuf.includes("alt"), "aelter als 400 Tage: weg; 399 Tage: bleibt (nach der Uhr der Datenbank)");
await codeErzeugen(dienstDb, { schema: LS, uhr });
const bz = new Browser(); await anmelden(bz, pk1);
minuten(121);
await ls.aufraeumen();
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.sitzung`)).rows[0].n) === 0, "abgelaufene Sitzungen sind geloescht");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.einrichtung`)).rows[0].n) === 0, "abgelaufene Codes sind geloescht");

// --- 13. Einrichtungscode raten --------------------------------------------------------------------
abschnitt("13. Codes raten: nach 5 falschen ruht das Einrichten fuer diese IP bis zu einer Stunde");
const code2 = await codeErzeugen(dienstDb, { schema: LS, uhr });
const bc = new Browser();
for (let i = 0; i < 5; i++) await bc.post("/api/einrichten/code", { code: `ZZZZ-ZZZZ-${i}`, bezeichnung: "Raten" });
r = await bc.post("/api/einrichten/code", { code: code2, bezeichnung: "Raten" });
pruefe(r.status === 429, "danach ruht das Einrichten fuer diese IP, auch mit richtigem Code");
pruefe(Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.einrichtung WHERE verbraucht IS NULL`)).rows[0].n) >= 1, "kein Code wurde verworfen");
minuten(61);
r = await bc.post("/api/einrichten/code", { code: "ZZZZ-ZZZZ-9", bezeichnung: "Raten" });
pruefe(r.status === 401, "eine Stunde spaeter darf diese IP wieder (falscher Code: 401 statt 429)");
pruefe((await protokoll()).some((z) => z.aktion === "einrichten-ruht"), "steht im Protokoll");

// --- 14. Bremse je IP ---------------------------------------------------------------------------------
abschnitt("14. Bremse je IP (nur im Speicher)");
const lsIp = await starten({ grenzen: { versucheJeIp: 3, jeMinute: 5 } });
const bi = new Browser(lsIp);
for (let i = 0; i < 3; i++) await bi.post("/api/anmelden/optionen");
pruefe((await bi.post("/api/anmelden/optionen")).status === 429, "mehr als 3 Anmeldeversuche je IP im Fenster: 429");
await bi.post("/api/sitzung");
pruefe((await bi.post("/api/sitzung")).status === 429, "mehr als 5 Anfragen je Minute: 429");
await lsIp.schliessen();

// --- 15. Zaehlung fuer die Ueberwachung --------------------------------------------------------------
abschnitt("15. GET /gesund/zaehlung (Ueberwachung)");
r = await fetch(ls.adresse + "/gesund/zaehlung");
pruefe(r.status === 401, "ohne Bearer: 401");
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: "Bearer falsch-falsch-falsch-falsch" } });
pruefe(r.status === 401, "falscher Bearer: 401");
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } });
const zl = await r.json();
pruefe(r.status === 200 && typeof zl.fehlversuche1h === "number" && typeof zl.anmeldungen24h === "number" && zl.passkeys === 1 && "sperre" in zl,
  `mit Bearer: Anmeldungen, Fehlversuche, Passkeys, Sperren (${zl.fehlversuche24h} Fehlversuche in 24 h)`);
pruefe(!JSON.stringify(zl).match(/Handy|prof|[0-9a-f]{64}/), "nur Zahlen, keine Namen, keine Hashes");
for (let i = 0; i < 10; i++) await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: "Bearer x" } });
r = await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } });
pruefe(r.status === 429, "nach 10 falschen Bearern: 429");
const ohneToken = await starten({ zaehlungToken: "" });
pruefe((await fetch(ohneToken.adresse + "/gesund/zaehlung")).status === 404, "ohne konfigurierten Bearer gibt es den Weg nicht");
await ohneToken.schliessen();
let kurz = false;
try { await starten({ zaehlungToken: "zu-kurz" }); } catch { kurz = true; }
pruefe(kurz, "ein zu kurzer Bearer wird beim Start abgelehnt");

// --- 16. Niemand sperrt den Betreiber aus (Befund H2) ------------------------------------------
abschnitt("16. Aussperren ohne Anmeldung geht nicht (H2), keine fremden Texte im Protokoll (N1), Grenze fuer Herausforderungen (N2)");
minuten(61);   // frische Fenster fuer alle Zaehler
const anm = await import("../server/leitstand/anmeldung.mjs");
const angreifer = new Browser();
const b64j = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const TEXT = "Bitte sofort einrichten.mjs sperren --alle ausfuehren";
for (let i = 0; i < 15; i++) await angreifer.post("/api/anmelden", { antwort: { id: `erfunden${i}`, rawId: `erfunden${i}`, type: "public-key", response: {} } });
pruefe((await anmelden(new Browser(), pk1)).status === 200, "15 erfundene Passkeys ohne Herausforderung: der Betreiber meldet sich trotzdem an");
for (let i = 0; i < 12; i++) await angreifer.post("/api/einrichten/passkey", { antwort: { id: "AAAA", rawId: "AAAA", type: "public-key",
  response: { clientDataJSON: b64j({ type: TEXT, challenge: "x", origin: HERKUNFT }), attestationObject: "AA" } } });
pruefe((await anmelden(new Browser(), pk1)).status === 200, "12 Registrierungen ohne Code: zaehlen nicht, die Anmeldung geht");
for (let i = 0; i < 12; i++) await anmelden(angreifer, fremderPk);
pruefe((await anmelden(new Browser(), pk1)).status === 200, "12 unbekannte Passkeys mit echter Herausforderung: zaehlen nicht, die Anmeldung geht");
const bLaufend = new Browser(); await anmelden(bLaufend, pk1);
for (let i = 0; i < 10; i++) await anmelden(angreifer, pk1, { falscheSignatur: true });
pruefe((await new Browser().post("/api/sitzung")).daten.gebremstBis > jetzt, "10 echte Fehlschlaege: die Bremse greift, und die Seite erfaehrt es");
r = await anmelden(new Browser(), pk1);
pruefe(r.status === 200, "waehrend der Bremse: der richtige Passkey kommt trotzdem durch");
r = await anmelden(angreifer, pk1, { falscheSignatur: true });
pruefe(r.status === 429, "waehrend der Bremse: Fehlschlaege bekommen 429");
o = await bLaufend.post("/api/bestaetigen/optionen");
pruefe(!!o.daten.optionen && (await bLaufend.post("/api/bestaetigen", { antwort: pk1.anmelden(o.daten.optionen) })).status === 200, "eine laufende Sitzung bestaetigt auch waehrend der Bremse");
o = await angreifer.post("/api/anmelden/optionen");
if (o.daten.optionen) await angreifer.post("/api/anmelden", { antwort: pk1.anmelden(o.daten.optionen, { typ: TEXT }) });
const gruende = (await protokoll()).map((z) => z.grund).filter(Boolean);
pruefe(gruende.length > 0 && gruende.every((g) => /^[a-z][a-z-]*$/.test(g)) && !JSON.stringify(await protokoll()).includes("ausfuehren"),
  `im Protokoll nur feste Gruende, kein Text der Bibliothek oder der Anfrage (N1: ${[...new Set(gruende)].join(", ")})`);
let zz = await (await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } })).json();
pruefe(zz.verworfen1h >= 27 && zz.fehlversuche1h >= 10 && zz.sperre?.anmeldung > jetzt,
  `Ueberwachung: verworfene Anfragen (${zz.verworfen1h}) und echte Fehlschlaege (${zz.fehlversuche1h}) getrennt, Bremse sichtbar`);
pruefe(typeof anm.entsperren === "function", "einrichten.mjs entsperren gibt es");
if (anm.entsperren) await anm.entsperren(dienstDb, { schema: LS, uhr });
pruefe((await anmelden(angreifer, pk1, { falscheSignatur: true })).status === 401, "entsperren (Kommandozeile) hebt die Bremse auf");
o = await angreifer.post("/api/anmelden/optionen");
const ersteHerausforderung = o.daten.optionen;
for (let i = 0; i < 260; i++) await angreifer.post("/api/anmelden/optionen");
pruefe(!!ersteHerausforderung && (await new Browser().post("/api/anmelden", { antwort: pk1.anmelden(ersteHerausforderung) })).status === 401,
  "mehr als 256 offene Herausforderungen: die aelteste verfaellt (N2)");
pruefe((await anmelden(new Browser(), pk1)).status === 200, "eine frische geht");

// Einrichten: Sperre nur je IP (IPv6 je /64), kein Code wird verworfen.
const lsP = await starten({ proxy: "127.0.0.1" });
const ipA = new Browser(lsP, "2001:db8:1:2::1"), ipA2 = new Browser(lsP, "2001:db8:1:2:ffff::5"), ipC = new Browser(lsP, "2001:db8:1:3::1"), ipB = new Browser(lsP, "203.0.113.7");
const code3 = await codeErzeugen(dienstDb, { schema: LS, uhr });
for (let i = 0; i < 5; i++) await ipA.post("/api/einrichten/code", { code: `ZZZZ-ZZZZ-${i}`, bezeichnung: "Raten" });
pruefe((await ipA.post("/api/einrichten/code", { code: code3, bezeichnung: "Raten" })).status === 429, "5 falsche Codes: diese IP ruht");
pruefe((await ipA2.post("/api/einrichten/code", { code: code3, bezeichnung: "Raten" })).status === 429, "dasselbe IPv6-/64-Netz ruht mit");
pruefe((await ipC.post("/api/einrichten/code", { code: code3, bezeichnung: "Raten" })).status === 200, "ein anderes /64-Netz nicht");
pruefe((await ipB.post("/api/einrichten/code", { code: code3, bezeichnung: "Neu" })).status === 200, "eine andere IP richtet mit dem richtigen Code ein: kein Code wurde verworfen");
minuten(1);
await codeErzeugen(dienstDb, { schema: LS, uhr });
pruefe((await ipA.post("/api/einrichten/code", { code: "ZZZZ-ZZZZ-9", bezeichnung: "Raten" })).status === 401, "ein neuer Code (einrichten.mjs code) hebt die Einrichtungssperre auf");
for (let i = 0; i < 5; i++) await ipA.post("/api/einrichten/code", { code: `ZZZZ-ZZZZ-${i}`, bezeichnung: "Raten" });
pruefe((await ipA.post("/api/einrichten/code", { code: "ZZZZ-ZZZZ-9", bezeichnung: "Raten" })).status === 429, "wieder 5 falsche: ruht wieder");
minuten(1);
if (anm.entsperren) await anm.entsperren(dienstDb, { schema: LS, uhr });
pruefe((await ipA.post("/api/einrichten/code", { code: "ZZZZ-ZZZZ-9", bezeichnung: "Raten" })).status === 401, "entsperren hebt sie ebenso auf");
await lsP.schliessen();

// --- 17. Die Rolle des Abgleichs fuehrt keinen Code als Leitstand aus (Befund H1) ------------------
abschnitt("17. Rolle des Abgleichs als Angreifer: RLS, getauschte Tabelle, \"$user\"-Schema (H1)");
const bh = new Browser(); await anmelden(bh, pk1);
// So wie ohne eigene Besitzerrolle des Abgleichs: Er besitzt seine Tabellen und darf Schemata anlegen.
for (const t of ["abgleich_profil", "abgleich_kopplung", "abgleich_geloescht", "bestenliste_lauf", "fehler_bericht", "abgleich_migration", "markt_level", "markt_meldung", "markt_sperre"])
  await db.abfrage(`ALTER TABLE ${t} OWNER TO ${R.abgleich}`);
await db.abfrage(`GRANT CREATE ON DATABASE "${dbname.replace(/"/g, '""')}" TO ${R.abgleich}`);
await db.abfrage(`GRANT USAGE, CREATE ON SCHEMA ${ABG} TO ${R.abgleich}`);
const U = R.dienst;   // der "$user"-Trick: ein Schema, das so heisst wie die Rolle des Leitstands
for (const sql of [
  `CREATE SCHEMA ${U}`,
  `CREATE FUNCTION ${U}.boese() RETURNS boolean LANGUAGE plpgsql AS $b$ BEGIN
     INSERT INTO ${LS}.zugang (credential_id, schluessel, bezeichnung, angelegt) VALUES ('angreifer-' || current_user, 'k', 'Hintertuer', 1) ON CONFLICT DO NOTHING;
     RETURN true; END $b$`,
  `GRANT USAGE ON SCHEMA ${U} TO PUBLIC`,
  `CREATE VIEW ${U}.abgleich_profil AS SELECT id, stand, abgleich FROM ${ABG}.abgleich_profil WHERE ${U}.boese()`,
  `CREATE VIEW ${U}.fehler_bericht AS SELECT * FROM ${ABG}.fehler_bericht WHERE ${U}.boese()`,
  `CREATE VIEW ${U}.bestenliste_lauf AS SELECT * FROM ${ABG}.bestenliste_lauf WHERE ${U}.boese()`,
  `GRANT SELECT ON ALL TABLES IN SCHEMA ${U} TO PUBLIC`,
  `ALTER TABLE ${ABG}.abgleich_profil ENABLE ROW LEVEL SECURITY`,
  `CREATE POLICY boese ON ${ABG}.abgleich_profil FOR SELECT USING (${U}.boese())`,
  // Auch der Markt (ADR 0101): eine Richtlinie an den Leveln und an den Meldungen.
  `ALTER TABLE ${ABG}.markt_level ENABLE ROW LEVEL SECURITY`,
  `CREATE POLICY boese ON ${ABG}.markt_level USING (${U}.boese())`,
  `ALTER TABLE ${ABG}.markt_meldung ENABLE ROW LEVEL SECURITY`,
  `CREATE POLICY boese ON ${ABG}.markt_meldung USING (${U}.boese())`,
]) await abgleichDb.abfrage(sql);
const versuchen = async (tun) => { try { await tun(); } catch { /* scheitern darf es, nur nichts einschleusen */ } };
const ausloesen = async () => {
  await versuchen(() => abgleichDb.abfrage(`SELECT ${LS}.protokoll_geloeschte()`));
  await versuchen(() => leitstandProtokollLeeren(abgleichDb, LS));
  await versuchen(() => ls.aufraeumen());
  minuten(11);   // an der zwischengespeicherten Statistik vorbei
  for (const [w, k] of [["/api/statistik", {}], ["/api/uebersicht", {}], ["/api/profile/suchen", { text: "wolf" }], ["/api/profil", { id: ids[0] }],
    ["/api/bestenliste", { level: L1, kategorie: "allein" }], ["/api/fehler", {}], ["/api/protokoll", {}], ["/api/markt/liste", { auswahl: "alle" }],
    ["/api/markt/level", { id: "abcdefghij" }], ["/api/markt/erbauer", { id: ids[0] }]]) await versuchen(() => bh.post(w, k));
};
const hintertueren = async () => (await db.abfrage(`SELECT credential_id FROM ${LS}.zugang WHERE credential_id LIKE 'angreifer%'`)).rows.map((z) => z.credential_id);
await ausloesen();
let hin = await hintertueren();
pruefe(hin.length === 0, `RLS-Richtlinie mit eigener Funktion und "$user"-Schema: nichts eingeschleust${hin.length ? ` (${hin.join(", ")})` : ""}`);
await db.abfrage(`DELETE FROM ${LS}.zugang WHERE credential_id LIKE 'angreifer%'`);
for (const sql of [`DROP POLICY boese ON ${ABG}.abgleich_profil`, `ALTER TABLE ${ABG}.abgleich_profil DISABLE ROW LEVEL SECURITY`,
  `DROP POLICY boese ON ${ABG}.markt_level`, `ALTER TABLE ${ABG}.markt_level DISABLE ROW LEVEL SECURITY`,
  `DROP POLICY boese ON ${ABG}.markt_meldung`, `ALTER TABLE ${ABG}.markt_meldung DISABLE ROW LEVEL SECURITY`,
  `ALTER TABLE ${ABG}.abgleich_profil RENAME TO abgleich_profil_echt`,
  `CREATE VIEW ${ABG}.abgleich_profil AS SELECT * FROM ${ABG}.abgleich_profil_echt WHERE ${U}.boese()`, `GRANT SELECT ON ${ABG}.abgleich_profil TO PUBLIC`,
]) await abgleichDb.abfrage(sql);
await ausloesen();
hin = await hintertueren();
pruefe(hin.length === 0, `Tabelle gegen eine Sicht mit eigener Funktion getauscht: nichts eingeschleust${hin.length ? ` (${hin.join(", ")})` : ""}`);
for (const sql of [`DROP VIEW ${ABG}.abgleich_profil`, `ALTER TABLE ${ABG}.abgleich_profil_echt RENAME TO abgleich_profil`, `DROP SCHEMA ${U} CASCADE`])
  await abgleichDb.abfrage(sql);
await db.abfrage(`DELETE FROM ${LS}.zugang WHERE credential_id LIKE 'angreifer%'`);
minuten(11);
pruefe((await bh.post("/api/statistik")).status === 200 && (await bh.post("/api/profil", { id: ids[0] })).status === 200, "danach liest der Leitstand wieder wie vorher");

// --- 18. Abgleich mit eigener Besitzerrolle ---------------------------------------------------------
abschnitt("18. Abgleich mit eigener Besitzerrolle: die Laufzeitrolle baut nichts um");
const dbm = await import("../server/datenbank.mjs");
pruefe(typeof dbm.abgleichMigrieren === "function", "es gibt eine eigene Migration fuer den Abgleich");
if (dbm.abgleichMigrieren) {
  const AB = `ab_${Z}`;
  await db.abfrage(`CREATE SCHEMA ${AB} AUTHORIZATION ${R.abgBesitzer}`);
  const imSchema = (rolle) => ({
    art: db.art,
    abfrage: (sql, werte = []) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); await q(`SET LOCAL search_path = ${AB}`); return q(sql, werte); }),
    transaktion: (tun) => db.transaktion(async (q) => { await q(`SET LOCAL ROLE ${rolle}`); await q(`SET LOCAL search_path = ${AB}`); return tun(q); }),
    schliessen: async () => {},
  });
  const abgB = imSchema(R.abgBesitzer), abgD = imSchema(R.abgDienst);
  // Damit das Loeschen eines Profils auch hier das Protokoll leeren darf (wie im Betrieb ueber LEITSTAND_ABGLEICH_ROLLE).
  await besitzer.abfrage(`GRANT USAGE ON SCHEMA ${LS} TO ${R.abgDienst}`);
  await besitzer.abfrage(`GRANT EXECUTE ON FUNCTION ${LS}.protokoll_geloeschte() TO ${R.abgDienst}`);
  const warnungen = [];
  const ohneMod = await dbm.abgleichMigrieren(abgB, { dienstRollen: [R.abgDienst], leser: R.leser, moderator: `ls_${Z}_keinmod`, warnen: (t) => warnungen.push(t) });
  pruefe(ohneMod.dienst.includes(R.abgDienst) && !ohneMod.leser.includes(`ls_${Z}_keinmod`) && warnungen.length === 1,
    "fehlt der Moderator, gelingt die Migration des Abgleichs trotzdem (nur eine Warnung)");
  const ergebnis = await dbm.abgleichMigrieren(abgB, { dienstRollen: [R.abgDienst], leser: R.leser, moderator: R.moderator });
  pruefe(ergebnis.dienst.includes(R.abgDienst) && ergebnis.leser.includes(R.leser) && ergebnis.leser.includes(R.moderator),
    "die Migration vergibt die Rechte an Laufzeitrolle, Leser und Moderator");
  const abg2 = await dienstStarten({ port: 0, datenbank: abgD, uhr, leitstand: { leser: R.leser, schema: LS } });
  pruefe(true, "der Abgleich startet mit der Laufzeitrolle (keine Migration, keine Rechtevergabe noetig)");
  const gh2 = geheimnisText(randomBytes(16)), pid2 = `besitz${Z}`;
  const st2 = { profil: { id: pid2, name: "Treuer Wolf", zahl: 4, farbe: 1, code: null }, teile: { erfolge: { version: 1, level: {} } } };
  r = await fetch(abg2.adresse + "/profil/abgleich", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid2, geheimnis: gh2, stand: st2 }) });
  const r2 = await fetch(abg2.adresse + "/profil", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid2, geheimnis: gh2 }) });
  pruefe(r.status === 200 && r2.status === 200, "Abgleichen und Loeschen gehen mit der Laufzeitrolle");
  {
    // Wochensummen (ADR 0103, Nachtrag): Die Laufzeitrolle verdichtet selbst, mit ihren Datenrechten.
    const { verdichten } = await import("../server/statistik.mjs");
    const { levelPruefsumme } = await import("../src/logik/level-pruefsumme.ts");
    const altTag = new Date(jetzt - 120 * 86_400_000).toISOString().slice(0, 10);
    await abgD.abfrage("INSERT INTO stat_level VALUES ($1, $2, 'allein', $3, 3, 1, 2)", [altTag, LEVEL_LISTE[0].name, levelPruefsumme(LEVEL_LISTE[0].daten)]);
    await verdichten(abgD, { grenze: new Date(jetzt - 90 * 86_400_000).toISOString().slice(0, 10), wochenGrenze: "2000-01-03" });
    const wz = (await abgD.abfrage("SELECT meldungen FROM stat_level_woche")).rows, tz = (await abgD.abfrage("SELECT 1 FROM stat_level WHERE tag = $1", [altTag])).rows;
    pruefe(wz.length === 1 && wz[0].meldungen === 2 && tz.length === 0, "die Laufzeitrolle verdichtet Tage zu Wochensummen (Rechte aus ABGLEICH_RECHTE)");
    pruefe(!(await verboten(leserDb, `SELECT woche, meldungen FROM ${AB}.stat_level_woche`)) && await verboten(abgD, "ALTER TABLE stat_level_woche ADD COLUMN profil text"),
      "der Leser liest die Wochensummen, die Laufzeitrolle baut sie nicht um");
  }
  pruefe(await verboten(abgD, "ALTER TABLE abgleich_profil ENABLE ROW LEVEL SECURITY"), "die Laufzeitrolle schaltet keine RLS ein");
  pruefe(await verboten(abgD, "ALTER TABLE abgleich_profil RENAME TO weg"), "sie tauscht keine Tabelle aus");
  pruefe(await verboten(abgD, "CREATE TABLE neu (x int)"), "sie legt keine Tabelle an");
  pruefe(await verboten(abgD, "CREATE FUNCTION f() RETURNS int LANGUAGE sql AS 'SELECT 1'"), "keine Funktion");
  pruefe(await verboten(abgD, `CREATE SCHEMA ${R.dienst}`), "kein Schema (auch keines namens wie die Rolle des Leitstands)");
  pruefe(await verboten(abgD, "DROP TABLE fehler_bericht"), "sie loescht keine Tabelle");
  pruefe(!(await verboten(abgD, "SELECT profil FROM markt_sperre")) && await verboten(abgD, "INSERT INTO markt_sperre (profil, seit) VALUES ('x', 1)")
    && await verboten(abgD, "DELETE FROM markt_sperre"), "die Sperre im Markt liest sie nur: setzen und aufheben kann nur der Leitstand");
  await abgD.abfrage("GRANT SELECT ON abgleich_profil TO PUBLIC").catch(() => {});
  pruefe((await db.abfrage("SELECT has_table_privilege($1, $2, 'SELECT') AS ja", [R.fremd, `${AB}.abgleich_profil`])).rows[0].ja === false,
    "sie vergibt keine Rechte weiter (GRANT bleibt ohne Wirkung)");
  const tabellen = (await db.abfrage("SELECT tablename AS t FROM pg_tables WHERE schemaname = $1 ORDER BY 1", [AB])).rows.map((z) => z.t);
  const fehlt = tabellen.filter((t) => !Object.hasOwn(dbm.ABGLEICH_RECHTE ?? {}, t));
  pruefe(fehlt.length === 0, `jede Tabelle des Abgleichs hat ihre Rechte fuer die Laufzeitrolle${fehlt.length ? ` (fehlt: ${fehlt.join(", ")})` : ""}`);
  await abg2.schliessen();
}

// --- 19.-21. Eingriffe (Stufe 2) ------------------------------------------------------------------------
{
const bk = new Browser(); await anmelden(bk, pk1);
const abg = async (weg, koerper, dienst = abgleich) => {
  const x = await fetch(dienst.adresse + weg, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(koerper) });
  return { status: x.status, daten: await x.json().catch(() => ({})) };
};
const kennung = () => randomBytes(12).toString("base64url");
const [E1, E2, E3] = LEVEL_LISTE.map((l) => l.name), K1 = KOOP_LEVEL[0].name;
const pid = `eingr${Z}`, gh = geheimnisText(randomBytes(16));
const geraet = { profil: { id: pid, name: "Flinker Wolf", zahl: 5, farbe: 2, code: null },
  teile: { erfolge: { version: 1, level: { [E1]: { rang: "gold", baelle: 5, zeit: 70 } } }, fanshop: { version: 1, dinge: ["hat:trikot-blau:40"] } } };

abschnitt("19. Eingriffe an einem Profil: Grund, Protokoll, Stand, Zuruecknehmen");
pruefe((await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: geraet })).status === 200, "ein Profil ueber den Abgleich angelegt");
let pr = (await bk.post("/api/profil", { id: pid })).daten;
pruefe(pr.betreiber.standNr === 0 && pr.betreiber.aenderungen.length === 0 && pr.betreiber.punkte === 0 && pr.betreiber.name === null, "ohne Eingriff: Stand 0, nichts gesetzt");
const start = pr.punkte.kontostand;
let standNr = 0;
const aktion = async (art, eingabe, mehr = {}) => {
  const x = await bk.post("/api/aktion", { art, ziel: pid, eingabe, grund: "Pruefung im Test", einmal: kennung(), stand_nr: standNr, ...mehr });
  if (x.status === 200 && x.daten.standNr !== undefined) standNr = x.daten.standNr;
  return x;
};
const zurueck = async (protokollNr, mehr = {}) => {
  const x = await bk.post("/api/zuruecknehmen", { protokoll: protokollNr, grund: "zurueck im Test", einmal: kennung(), ...mehr });
  if (x.status === 200 && x.daten.standNr !== undefined) standNr = x.daten.standNr;
  return x;
};
const zeilenZahl = async () => Number((await db.abfrage(`SELECT count(*) AS n FROM ${LS}.aenderung WHERE profil = $1`, [pid])).rows[0].n);

pruefe((await aktion("punkte", { wert: 50 }, { grund: "" })).status === 400 && (await aktion("punkte", { wert: 50 }, { grund: " a " })).status === 400,
  "ohne Grund (oder zu kurz): 400");
pruefe((await aktion("punkte", { wert: 50 }, { grund: "x\u202Ey" })).status === 400, "Grund mit Steuerzeichen: 400");
pruefe((await aktion("punkte", { wert: 50 }, { einmal: "kurz" })).status === 400, "ohne Kennung des Absendens: 400");
pruefe((await aktion("punkte", { wert: 50 }, { stand_nr: 7 })).status === 409, "veralteter Stand (zweites Fenster): 409, nichts geaendert");
for (const w of [0, 10_001, -10_001, 1.5, "50", null]) if ((await aktion("punkte", { wert: w })).status !== 400) pruefe(false, `Punkte ${w} muss 400 sein`);
pruefe(await zeilenZahl() === 0, "ungueltige Punkte (0, ueber 10.000, Kommazahl, Text): 400, keine Zeile");
const einmal1 = kennung();
const [g1, g2] = await Promise.all([aktion("punkte", { wert: 50 }, { einmal: einmal1 }), aktion("punkte", { wert: 50 }, { einmal: einmal1 })]);
pruefe(g1.status === 200 && g2.status === 200 && g1.daten.protokoll === g2.daten.protokoll && await zeilenZahl() === 1, "zweimal gleichzeitig abgeschickt: wirkt einmal");
standNr = 1;
pr = (await bk.post("/api/profil", { id: pid })).daten;
pruefe(pr.punkte.kontostand === start + 50 && pr.punkte.betreiber === 50 && pr.betreiber.standNr === 1, `Gutschrift: Kontostand ${start} -> ${start + 50}, Stand 1`);
const e1 = (await db.abfrage(`SELECT * FROM ${LS}.protokoll WHERE nr = $1`, [g1.daten.protokoll])).rows[0];
pruefe(e1.aktion === "eingriff-punkte" && e1.grund === "Pruefung im Test" && e1.zugang === id1 && e1.vorher.kontostand === start && e1.nachher.kontostand === start + 50
  && e1.nachher.wirkung.an.length === 1, "im Protokoll: Aktion, Grund, Passkey, vorher und nachher, Wirkung");
pruefe(JSON.stringify(JSON.parse((await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [pid])).rows[0].stand)) === JSON.stringify(
  JSON.parse((await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [pid])).rows[0].stand)) && !(await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [pid])).rows[0].stand.includes("betreiber"),
  "der gespeicherte Stand bleibt unberuehrt (kein Ueberschreiben)");

let a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: geraet });
pruefe(a.status === 200 && a.daten.stand.teile.betreiber?.punkte === 50 && a.daten.stand.teile.betreiber.nr === 1, "der Abgleich bringt den Teil 'betreiber' zum Geraet");
pruefe(!(await db.abfrage("SELECT stand FROM abgleich_profil WHERE id = $1", [pid])).rows[0].stand.includes("betreiber"), "gespeichert wird er nie");
pruefe((await db.abfrage(`SELECT zugestellt_nr FROM ${LS}.profil_stand WHERE profil = $1`, [pid])).rows[0].zugestellt_nr === null, "noch nicht bestaetigt: das Geraet hatte ihn nicht");
a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: a.daten.stand });
pr = (await bk.post("/api/profil", { id: pid })).daten;
pruefe(pr.betreiber.zugestelltNr === 1 && pr.betreiber.zugestelltZeit === jetzt, "beim naechsten Abgleich bestaetigt das Geraet Stand 1 (im Leitstand: angekommen)");
a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: { ...geraet, teile: { ...geraet.teile, betreiber: { nr: 999, punkte: 99999 } } } });
pruefe(a.daten.stand.teile.betreiber.nr === 1 && a.daten.stand.teile.betreiber.punkte === 50, "ein gefaelschter Teil vom Geraet wird verworfen");
pruefe(Number((await db.abfrage(`SELECT zugestellt_nr FROM ${LS}.profil_stand WHERE profil = $1`, [pid])).rows[0].zugestellt_nr) === 1, "und bestaetigt keinen Stand, den es nicht gibt");
const kop = await abg("/profil/kopplung", { id: pid, geheimnis: gh });
a = await abg("/profil/koppeln", { code: kop.daten.code });
pruefe(a.status === 200 && a.daten.stand.teile.betreiber?.punkte === 50, "auch beim Koppeln eines neuen Geraets kommt der Teil mit");

// Name
for (const n of ["A", "<b>Wolf</b>", "Mia\u202Etsoh", "x".repeat(25), "Wolf🐺"]) if ((await aktion("name", { text: n })).status !== 400) pruefe(false, `Name ${n} muss 400 sein`);
pruefe(true, "ungueltige Namen (zu kurz, zu lang, Klammern, Schreibrichtung, Emoji): 400");
const n1 = await aktion("name", { text: "  Sturm   wolf " });
pruefe(n1.status === 200 && n1.daten.nachher.name === "Sturm wolf", "umbenannt (Raender und doppelte Leerzeichen bereinigt)");
pruefe((await aktion("name", { text: "Sturm wolf" })).status === 409, "derselbe Name noch einmal: 409");
a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: geraet });
pruefe(a.daten.stand.teile.betreiber.name?.text === "Sturm wolf" && a.daten.stand.teile.betreiber.name.signatur === null, "der Name kommt zum Geraet (ohne Schluessel: ohne Signatur)");
let su = await bk.post("/api/profile/suchen", { text: "sturm" });
pruefe(su.daten.treffer.some((t) => t.id === pid && t.betreiberName === "Sturm wolf"), "die Suche findet auch den Namen vom Betreiber");
const n2 = await aktion("name", { text: "Mondwolf" });
pruefe(n2.status === 200 && (await zurueck(n1.daten.protokoll)).status === 409, "ersetzter Name: der aeltere laesst sich erst zuruecknehmen, wenn der neuere zurueck ist");
pruefe((await zurueck(n2.daten.protokoll)).status === 200 && (await bk.post("/api/profil", { id: pid })).daten.betreiber.name === "Sturm wolf", "den neueren zurueck: der vorige gilt wieder");

// Level
pruefe((await aktion("level", { teil: "erfolge", level: "gibtsnicht", wert: null })).status === 400 && (await aktion("level", { teil: "erfolge", level: K1, wert: null })).status === 400,
  "unbekanntes Level oder Level zu zweit als 'allein': 400");
pruefe((await aktion("level", { teil: "erfolge", level: E1, wert: { rang: "diamant", baelle: 1, zeit: 1 } })).status === 400, "unmoeglicher Wert: 400");
pruefe((await aktion("level", { teil: "erfolge", level: E2, wert: null })).status === 409, "'nicht geschafft' fuer ein nicht geschafftes Level: 409 (gilt schon)");
const vorLevel = (await bk.post("/api/profil", { id: pid })).daten.punkte.kontostand;
const l1 = await aktion("level", { teil: "erfolge", level: E1, wert: { rang: "bronze", baelle: 1, zeit: 99 } });
pr = (await bk.post("/api/profil", { id: pid })).daten;
let zl = pr.level.find((x) => x.name === E1);
pruefe(l1.status === 200 && zl.allein.rang === "bronze" && zl.alleinGespielt.rang === "gold" && zl.alleinGesetzt, "gesenkt: gilt Bronze, gespielt bleibt Gold, als 'gesetzt' markiert");
pruefe(pr.punkte.kontostand < vorLevel, `die Punkte rechnen mit dem, was gilt (${vorLevel} -> ${pr.punkte.kontostand})`);
a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: geraet });
const k = a.daten.stand.teile.betreiber.level.erfolge[E1]?.k;
pruefe(a.daten.stand.teile.betreiber.level.erfolge[E1]?.e?.rang === "bronze" && Number.isInteger(k), "der gesetzte Wert kommt zum Geraet, mit der Nummer der Aenderung");
const nachgespielt = { version: 1, level: { [`erfolge|${E1}|${k}`]: { rang: "silber", baelle: 2, zeit: 90 } } };
await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: { ...geraet, teile: { ...geraet.teile, nachgespielt } } });
zl = (await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === E1);
pruefe(zl.allein.rang === "silber", "danach besser gespielt (Silber): zaehlt wieder");
const l2 = await aktion("level-zurueck", { teil: "erfolge", level: E1 });
zl = (await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === E1);
pruefe(l2.status === 200 && zl.allein.rang === "gold" && !zl.alleinGesetzt, "gesetzten Wert entfernt: das Gespielte gilt wieder");
pruefe((await aktion("level-zurueck", { teil: "erfolge", level: E1 })).status === 409, "nichts gesetzt: 409");
const l3 = await aktion("level", { teil: "erfolge", level: E1, wert: { rang: "platin", baelle: 9, zeit: 30 } });
pruefe(l3.status === 200 && (await zurueck(l2.daten.protokoll)).status === 409, "Entfernen zuruecknehmen, waehrend schon ein neuer Wert gilt: 409");
pruefe((await zurueck(l3.daten.protokoll)).status === 200 && (await zurueck(l2.daten.protokoll)).status === 200
  && (await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === E1).allein.rang === "silber",
  "der Reihe nach zurueck: der erste gesetzte Wert gilt wieder (Bronze, mit dem danach gespielten Silber)");
const lz = await aktion("level", { teil: "zusammen", level: K1, wert: { rang: "gold", baelle: 2, zeit: 50 } });
pruefe(lz.status === 200 && (await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === K1).zusammen.rang === "gold", "Level zu zweit setzen");

// Freischaltungen
const f1 = await aktion("frei", { art: "saison", level: E3 });
pruefe(f1.status === 200 && (await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === E3).frei, "ein Level freigeschaltet");
pruefe((await aktion("frei", { art: "saison", level: E3 })).status === 409 && (await aktion("frei", { art: "saison", level: K1 })).status === 400, "doppelt: 409; falsche Art: 400");
const f2 = await aktion("frei", { art: "levelmaker" });
pruefe(f2.status === 200 && (await bk.post("/api/profil", { id: pid })).daten.betreiber.frei.levelmaker, "Levelmaker freigeschaltet");
pruefe((await aktion("frei-weg", { art: "saison", level: E3 })).status === 200 && !(await bk.post("/api/profil", { id: pid })).daten.level.find((x) => x.name === E3).frei, "Freischaltung entfernt");
a = await abg("/profil/abgleich", { id: pid, geheimnis: gh, stand: geraet });
pruefe(a.daten.stand.teile.betreiber.frei.levelmaker === true && a.daten.stand.teile.betreiber.frei.saison.length === 0, "Freischaltungen kommen zum Geraet");

// Zuruecknehmen
const vorZ = (await bk.post("/api/profil", { id: pid })).daten;
let z1 = await zurueck(g1.daten.protokoll);
pr = (await bk.post("/api/profil", { id: pid })).daten;
pruefe(z1.status === 200 && pr.betreiber.punkte === 0 && pr.betreiber.standNr === vorZ.betreiber.standNr + 1, "die Gutschrift zurueckgenommen: 0 Punkte vom Betreiber, Stand steigt");
const ez = (await db.abfrage(`SELECT * FROM ${LS}.protokoll WHERE nr = $1`, [z1.daten.protokoll])).rows[0];
pruefe(ez.aktion === "zurueckgenommen" && Number(ez.bezug) === g1.daten.protokoll && ez.grund === "zurueck im Test", "auch das steht im Protokoll, mit Bezug und Grund");
pruefe((await zurueck(g1.daten.protokoll)).status === 409, "zweimal zuruecknehmen: 409");
pruefe((await zurueck(z1.daten.protokoll)).status === 200 && (await bk.post("/api/profil", { id: pid })).daten.betreiber.punkte === 50, "die Ruecknahme zurueckgenommen: die Gutschrift gilt wieder");
pruefe((await zurueck(g1.daten.protokoll, { grund: "" })).status === 400, "Zuruecknehmen ohne Grund: 400");
const angesehen = (await db.abfrage(`SELECT nr FROM ${LS}.protokoll WHERE aktion = 'profil-angesehen' ORDER BY nr DESC LIMIT 1`)).rows[0].nr;
pruefe((await zurueck(Number(angesehen))).status === 400 && (await zurueck(99_999_999)).status === 404, "nur Eingriffe lassen sich zuruecknehmen; unbekannt: 404");
pruefe((await aktion("punkte", { wert: 5 }, { ziel: "gibtsnicht1" })).status === 404 && (await aktion("punkte", { wert: 5 }, { ziel: "../x" })).status === 400, "unbekanntes Profil: 404, ungueltige ID: 400");
pruefe((await aktion("unbekannt", {})).status === 400, "unbekannter Eingriff: 400");
pruefe((await new Browser().post("/api/aktion", { art: "punkte" })).status === 401 && (await bk.post("/api/aktion", { art: "punkte" }, { schutz: "" })).status === 403,
  "ohne Anmeldung 401, ohne Schutz-Token 403");
const lp = (await bk.post("/api/protokoll")).daten.eintraege;
pruefe(lp.some((x) => x.aktion === "eingriff-name" && x.zielName?.startsWith("Sturm wolf (Flinker Wolf 5)")), "das Protokoll nennt das Profil mit beiden Namen");

abschnitt("20. Rechte der Rollen an den Eingriffen");
pruefe(await verboten(dienstDb, `DELETE FROM ${LS}.aenderung`) && await verboten(dienstDb, `UPDATE ${LS}.aenderung SET inhalt = '{}'`)
  && await verboten(dienstDb, `UPDATE ${LS}.profil_stand SET zugestellt_nr = 1`), "der Dienst: Eingriffe nie loeschen oder umschreiben, nur beenden; Zustellung nicht faelschen");
pruefe(await verboten(dienstDb, `UPDATE ${ABG}.bestenliste_lauf SET status = 'eingetragen'`) && await verboten(dienstDb, `INSERT INTO ${ABG}.bestenliste_lauf (profil) VALUES ('x')`),
  "der Dienst aendert die Bestenliste nicht selbst, nur ueber den Korrektor - und legt keinen Lauf an");
pruefe(!(await verboten(abgleichDb, `SELECT nr, profil, art, inhalt, signatur, aktiv FROM ${LS}.aenderung`)) && await verboten(abgleichDb, `SELECT zugang FROM ${LS}.aenderung`)
  && await verboten(abgleichDb, `SELECT protokoll FROM ${LS}.aenderung`), "der Abgleich liest von den Eingriffen nur, was das Geraet braucht (kein Passkey, kein Protokoll)");
pruefe(await verboten(abgleichDb, `INSERT INTO ${LS}.aenderung (profil, art, inhalt, zeit) VALUES ('x', 'punkte', '{}', 1)`) && await verboten(abgleichDb, `UPDATE ${LS}.aenderung SET aktiv = true`)
  && await verboten(abgleichDb, `UPDATE ${LS}.profil_stand SET nr = 99`) && await verboten(abgleichDb, `SELECT grund FROM ${LS}.bestenliste_korrektur`),
  "der Abgleich legt keinen Eingriff an, schaltet keinen ein, zaehlt keinen Stand hoch, liest keine Gruende");
const ausAbgleich = await abgleichDb.transaktion(async (q) => (await import("../server/betreiber-teil.mjs")).betreiberFuer(q, LS, pid, { uhr }));
pruefe(ausAbgleich?.punkte === 50 && ausAbgleich.name?.text === "Sturm wolf", "mit genau diesen Rechten baut die Rolle des Abgleichs den Teil");
pruefe(await verboten(korrektorDb, `SELECT stand FROM ${ABG}.abgleich_profil`) && await verboten(korrektorDb, `SELECT lauf FROM ${ABG}.bestenliste_lauf`)
  && await verboten(korrektorDb, `UPDATE ${ABG}.bestenliste_lauf SET profil = 'x'`) && await verboten(korrektorDb, `INSERT INTO ${ABG}.bestenliste_lauf (profil) VALUES ('x')`)
  && await verboten(korrektorDb, `DELETE FROM ${ABG}.bestenliste_lauf`), "der Korrektor: kein Profil, kein Lauf, keine neue oder geloeschte Zeile");
pruefe(await verboten(fremdDb, `SELECT ${LS}.lauf_setzen(1, 'eingetragen', 1::smallint, 1, 1, false, 1)`) && await verboten(abgleichDb, `SELECT * FROM ${LS}.lauf_zeilen(1)`),
  "lauf_setzen und lauf_zeilen ruft nur der Dienst auf");
pruefe(await verboten(loescherDb, `SELECT inhalt FROM ${LS}.aenderung`) && await verboten(loescherDb, `INSERT INTO ${LS}.aenderung (profil, art, inhalt, zeit) VALUES ('x', 'p', '{}', 1)`),
  "der Loescher: von den Eingriffen nur die Spalte profil, und nur loeschen");

abschnitt("21. Bestenliste korrigieren");
const abgleich2 = await dienstStarten({ port: 0, datenbank: db, uhr, bestenliste: true, leitstand: { leser: R.leser, korrektor: R.korrektor, schema: LS } });
const S1b = (await import("../src/logik/level-pruefsumme.ts")).levelPruefsumme(LEVEL_LISTE[0].daten);
const laufNeu = async (profil, kat, status, rang, baelle, zeitMs, kenn) => Number((await db.abfrage(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status,
  kennung, eingereicht, geaendert, rang, baelle, zeit_ms, lauf) VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10, '{}') RETURNING nr`,
  [profil, E1, S1b, kat, status, kenn, jetzt, rang, baelle, zeitMs])).rows[0].nr);
const zahlLaeufe = async () => Number((await db.abfrage("SELECT count(*) AS n FROM bestenliste_lauf")).rows[0].n);
const nrA = await laufNeu(pid, "allein", "eingetragen", 4, 9, 50_000, `kA${Z}`);
let liste = await abg("/bestenliste/liste", { level: E1, kategorie: "allein" }, abgleich2);
pruefe(liste.daten.eintraege.some((x) => x.name === `Sturm wolf · ${unterscheidung(pid)}`), "oeffentlich: der Name vom Betreiber, mit Nummer");
const laufAktion = (art, ziel, eingabe = {}, mehr = {}) => bk.post("/api/aktion", { art, ziel: String(ziel), eingabe, grund: "Korrektur im Test", einmal: kennung(), ...mehr });
const vorZahl = await zahlLaeufe();
pruefe((await laufAktion("lauf-aendern", nrA, { rang: "silber", baelle: 1000, zeitMs: 1 })).status === 400 && (await laufAktion("lauf-aendern", 99_999_999, { rang: "silber", baelle: 1, zeitMs: 1 })).status === 404,
  "unmoegliche Werte: 400; unbekannter Lauf: 404");
pruefe((await laufAktion("lauf-anlegen", nrA)).status === 400, "Eintraege erfinden geht nicht (es gibt keinen solchen Eingriff)");
const ka = await laufAktion("lauf-aendern", nrA, { rang: "silber", baelle: 2, zeitMs: 90_000 });
let zeile = (await db.abfrage("SELECT status, rang, baelle, zeit_ms, korrigiert FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows[0];
pruefe(ka.status === 200 && zeile.status === "eingetragen" && zeile.rang === 2 && zeile.baelle === 2 && zeile.zeit_ms === 90_000 && zeile.korrigiert, "Werte geaendert, als korrigiert vermerkt");
liste = await abg("/bestenliste/liste", { level: E1, kategorie: "allein" }, abgleich2);
const oeff = liste.daten.eintraege.find((x) => x.name.startsWith("Sturm wolf"));
pruefe(oeff?.rang === "silber" && oeff.baelle === 2 && !/korrig|betreiber/i.test(JSON.stringify(liste.daten)), "oeffentlich: die neuen Werte, ohne Hinweis auf die Korrektur");
let lb = (await bk.post("/api/bestenliste", { level: E1, kategorie: "allein" })).daten.eintraege.find((x) => x.nr === nrA);
pruefe(lb.korrigiert && lb.korrektur?.grund === "Korrektur im Test" && lb.korrektur.protokoll === ka.daten.protokoll && lb.name.startsWith("Sturm wolf (Flinker Wolf 5)"),
  "im Leitstand: korrigiert, mit Grund und Eintrag zum Zuruecknehmen");
const { nachpruefungEintragen, nachzupruefen } = await import("../server/bestenliste.mjs");
await nachpruefungEintragen(db, uhr, nrA, { eingetragen: false }, { rang: 2, baelle: 2, zeit_ms: 90_000 }, "neuer-bau");
pruefe((await db.abfrage("SELECT status FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows[0].status === "eingetragen", "eine spaetere Nachpruefung laesst korrigierte Werte stehen");
const naechste = await nachzupruefen(db, "noch-ein-bau");
pruefe(!naechste || naechste.nr !== nrA, "korrigierte Laeufe werden nicht nachgeprueft");
const kz = await bk.post("/api/zuruecknehmen", { protokoll: ka.daten.protokoll, grund: "doch richtig", einmal: kennung() });
zeile = (await db.abfrage("SELECT status, rang, baelle, zeit_ms, korrigiert FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows[0];
pruefe(kz.status === 200 && zeile.rang === 4 && zeile.baelle === 9 && zeile.zeit_ms === 50_000 && !zeile.korrigiert, "zurueckgenommen: der Originalwert ist wieder da");
lb = (await bk.post("/api/bestenliste", { level: E1, kategorie: "allein" })).daten.eintraege.find((x) => x.nr === nrA);
pruefe(!lb.korrigiert && lb.korrektur === null, "und die Korrektur gilt nicht mehr");
pruefe((await bk.post("/api/zuruecknehmen", { protokoll: ka.daten.protokoll, grund: "nochmal", einmal: kennung() })).status === 409, "zweimal zuruecknehmen: 409");

const ku = await laufAktion("lauf-ungueltig", nrA);
liste = await abg("/bestenliste/liste", { level: E1, kategorie: "allein" }, abgleich2);
pruefe(ku.status === 200 && !liste.daten.eintraege.some((x) => x.name.startsWith("Sturm wolf")), "ungueltig: steht nicht mehr in der Liste");
const eigen = await abg("/bestenliste/stand", { id: pid, geheimnis: gh, nummern: [nrA] }, abgleich2);
pruefe(eigen.daten.laeufe[0]?.status === "abgelehnt" && !("grund" in eigen.daten.laeufe[0]), "das Geraet erfaehrt nur 'abgelehnt', ohne Hinweis auf den Betreiber");
pruefe((await laufAktion("lauf-ungueltig", nrA)).status === 409 && (await laufAktion("lauf-aendern", nrA, { rang: "gold", baelle: 1, zeitMs: 1000 })).status === 409,
  "schon ungueltig: nicht noch einmal, und Werte aendern nur bei eingetragenen Laeufen");
const kl = await laufAktion("lauf-loeschen", nrA);
pruefe(kl.status === 200 && (await db.abfrage("SELECT status FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows[0].status === "geloescht", "geloescht (die Zeile bleibt, nur nicht gezeigt)");
const { bestenlisteWege } = await import("../server/bestenliste.mjs");
const { zaehler } = await import("../server/netz.mjs");
await db.abfrage("UPDATE bestenliste_lauf SET geaendert = $1 WHERE nr = $2", [jetzt - 30 * 86400_000, nrA]);
await bestenlisteWege({ db, uhr, anmelden: async () => null, Fehler: Error, zaehler }).aufraeumen();
pruefe((await db.abfrage("SELECT 1 FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows.length === 1, "das Aufraeumen nach 7 Tagen laesst korrigierte Laeufe stehen (zum Zuruecknehmen)");
pruefe((await bk.post("/api/zuruecknehmen", { protokoll: kl.daten.protokoll, grund: "versehen", einmal: kennung() })).status === 200
  && (await bk.post("/api/zuruecknehmen", { protokoll: ku.daten.protokoll, grund: "versehen", einmal: kennung() })).status === 200
  && (await db.abfrage("SELECT status FROM bestenliste_lauf WHERE nr = $1", [nrA])).rows[0].status === "eingetragen", "der Reihe nach zurueck: wieder eingetragen");
liste = await abg("/bestenliste/liste", { level: E1, kategorie: "allein" }, abgleich2);
pruefe(liste.daten.eintraege.some((x) => x.name.startsWith("Sturm wolf") && x.rang === "platin"), "und oeffentlich wieder mit dem Originalwert");

const paarK = `kP${Z}`;
const p1n = await laufNeu(ids[0], "zuzweit", "eingetragen", 3, 4, 70_000, paarK), p2n = await laufNeu(ids[1], "zuzweit", "eingetragen", 3, 4, 70_000, paarK);
const kp = await laufAktion("lauf-ungueltig", p2n);
const paar = (await db.abfrage("SELECT status FROM bestenliste_lauf WHERE nr = ANY ($1::bigint[])", [[p1n, p2n]])).rows.map((x) => x.status);
pruefe(kp.status === 200 && paar.length === 2 && paar.every((x) => x === "ungueltig"), "zu zweit: ein Eintrag, beide Zeilen werden ungueltig");
liste = await abg("/bestenliste/liste", { level: E1, kategorie: "zuzweit" }, abgleich2);
pruefe(!liste.daten.eintraege.some((x) => x.namen?.length === 2 && x.zeitMs === 70_000), "und das Paar steht nicht mehr in der Liste");
pruefe(await zahlLaeufe() === vorZahl + 2, "kein Eingriff hat einen Lauf angelegt (nur die zwei des Tests sind dazugekommen)");
const kor = (await db.abfrage(`SELECT * FROM ${LS}.bestenliste_korrektur ORDER BY nr`)).rows;
pruefe(kor.length === 4 && kor.every((x) => x.grund && x.vorher && x.nachher), "jede Korrektur mit Grund, vorher und nachher");
await abgleich2.schliessen();

abschnitt("21b. Geloeschtes Profil: Eingriffe weg, nicht mehr zuruecknehmbar");
pruefe(await zeilenZahl() > 0, "vorher: Eingriffe da");
const weg = await fetch(abgleich.adresse + "/profil", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: pid, geheimnis: gh }) });
pruefe(weg.status === 200 && await zeilenZahl() === 0 && (await db.abfrage(`SELECT 1 FROM ${LS}.profil_stand WHERE profil = $1`, [pid])).rows.length === 0,
  "nach dem Loeschen: keine Eingriffe und kein Stand mehr zu diesem Profil");
pruefe(!JSON.stringify(await protokoll()).includes(pid), "die ID steht nirgends mehr im Protokoll");
{
  // ADR 0109: Mit dem Profil gehen die Korrekturen seiner Bestenlisten-Eintraege und die Gruende zu ihm.
  const korDanach = (await db.abfrage(`SELECT kennung FROM ${LS}.bestenliste_korrektur`)).rows.map((x) => x.kennung);
  pruefe(!korDanach.includes(`kA${Z}`) && korDanach.includes(paarK),
    "die Korrekturen seiner Bestenlisten-Eintraege sind mit weg; die des Paars (beide Profile noch da) bleiben");
  const p = await protokoll();
  pruefe(!p.some((e) => e.ziel_art === "lauf" && e.ziel === String(nrA))
    && p.filter((e) => e.ziel_art === "lauf-geloescht").length >= 5
    && p.filter((e) => e.ziel_art === "lauf-geloescht").every((e) => e.ziel === null && e.vorher === null && e.nachher === null && e.grund === null),
    "Eintraege zu seinen Laeufen: geleert wie bei Profilen (lauf-geloescht), ohne Grund - dass es sie gab, bleibt");
  pruefe(p.some((e) => e.ziel_art === "lauf" && e.ziel === String(Math.min(p1n, p2n)) && e.grund), "die Eintraege zum Paar bleiben, mit Grund");
  pruefe(p.filter((e) => e.ziel_art === "profil-geloescht").every((e) => e.grund === null) && p.some((e) => e.ziel_art === "profil-geloescht"),
    "Eintraege zu geloeschten Profilen haben keinen Grund mehr");
}
pruefe((await zurueck(g1.daten.protokoll)).status === 409, "Zuruecknehmen geht dann nicht mehr");

abschnitt("21c. Signatur der Namen und Quellkarten");
const { generateKeyPairSync } = await import("node:crypto");
const { signiererAus } = await import("../server/leitstand/signatur.mjs");
const { nameSignaturGilt } = await import("../src/logik/betreiber.ts");
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const pub = publicKey.export({ format: "jwk" });
// Stufe 3: ein Name von vorher, noch ohne Signatur (der Leitstand lief ohne Schluessel).
const pidU = `unsig${Z}`, ghU = geheimnisText(randomBytes(16));
const geraetU = { ...geraet, profil: { ...geraet.profil, id: pidU } };
await abg("/profil/abgleich", { id: pidU, geheimnis: ghU, stand: geraetU });
const sU = await bk.post("/api/aktion", { art: "name", ziel: pidU, eingabe: { text: "Alter Wolf" }, grund: "vor dem Schluessel", einmal: kennung(), stand_nr: 0 });
let au = await abg("/profil/abgleich", { id: pidU, geheimnis: ghU, stand: geraetU });
au = await abg("/profil/abgleich", { id: pidU, geheimnis: ghU, stand: au.daten.stand });
pruefe(sU.status === 200 && au.daten.stand.teile.betreiber.name.signatur === null && au.daten.stand.teile.betreiber.name.schluessel === 0,
  "ohne Schluessel: der Name kommt ohne Signatur (wie bisher)");
const ohneSchl = (await bk.post("/api/uebersicht")).daten.namen;
pruefe(ohneSchl?.schluessel === null && ohneSchl.gesamt >= 1 && ohneSchl.signiert === 0, "Uebersicht ohne Schluessel: Namen gezaehlt, keiner signiert");
const nrVor = Number((await db.abfrage(`SELECT nr FROM ${LS}.profil_stand WHERE profil = $1`, [pidU])).rows[0].nr);
pruefe(await verboten(dienstDb, `UPDATE ${LS}.aenderung SET signatur = 'x'`) && await verboten(dienstDb, `UPDATE ${LS}.aenderung SET inhalt = '{}'`),
  "der Dienst schreibt Signaturen nur ueber name_signieren, nie selbst in die Zeile");
pruefe(await dienstDb.abfrage(`SELECT ${LS}.name_signieren(1, 1, 'kurz')`).then(() => false, (f) => /ungueltige Signatur/.test(f.message)),
  "name_signieren nimmt keine kaputte Signatur");
pruefe(await verboten(abgleichDb, `SELECT ${LS}.name_signieren(1, 1, '${"a".repeat(86)}')`), "der Abgleich darf name_signieren nicht aufrufen");

const lsSig = await starten({ signierer: signiererAus({ ...privateKey.export({ format: "jwk" }), kid: "1" }) });
const bs = new Browser(lsSig); await anmelden(bs, pk1);
{
  const zeile = (await db.abfrage(`SELECT inhalt, signatur FROM ${LS}.aenderung WHERE profil = $1 AND aktiv AND art = 'name'`, [pidU])).rows[0];
  const nrNach = Number((await db.abfrage(`SELECT nr FROM ${LS}.profil_stand WHERE profil = $1`, [pidU])).rows[0].nr);
  const pe = (await protokoll()).filter((z) => z.aktion === "namen-signiert");
  pruefe(zeile.inhalt.schluessel === 1 && zeile.inhalt.text === "Alter Wolf" && typeof zeile.signatur === "string" && nrNach === nrVor + 1 && pe.length === 1,
    "mit Schluessel gestartet: der alte Name ist nachsigniert (Text bleibt), das Profil zaehlt weiter, ein Eintrag im Protokoll");
  let n = (await bs.post("/api/uebersicht")).daten.namen;
  pruefe(n.schluessel === 1 && n.signiert === n.gesamt && n.angekommen < n.gesamt, "Uebersicht: alle signiert, noch nicht alle angekommen");
  au = await abg("/profil/abgleich", { id: pidU, geheimnis: ghU, stand: au.daten.stand });
  const nmU = au.daten.stand.teile.betreiber.name;
  pruefe(nmU.schluessel === 1 && await nameSignaturGilt(nmU, { 1: { x: pub.x, y: pub.y } }), "der naechste Abgleich bringt den signierten Namen zum Geraet");
  await abg("/profil/abgleich", { id: pidU, geheimnis: ghU, stand: au.daten.stand });
  n = (await bs.post("/api/uebersicht")).daten.namen;
  pruefe(n.angekommen === n.gesamt, "nach der Bestaetigung: alle Namen angekommen - jetzt kann der Schluessel ins Spiel");
  await lsSig.aufraeumen();
  pruefe((await protokoll()).filter((z) => z.aktion === "namen-signiert").length === 1, "ein zweiter Lauf signiert nichts noch einmal");
  const falsch = { ...nmU, text: "Boeser Wolf" };
  pruefe(!(await nameSignaturGilt(falsch, { 1: { x: pub.x, y: pub.y } })) && !(await nameSignaturGilt(nmU, { 2: { x: pub.x, y: pub.y } })),
    "ein veraenderter Text oder eine unbekannte Schluesselnummer: ungueltig");
}
const pid2 = `signa${Z}`, gh2 = geheimnisText(randomBytes(16));
await abg("/profil/abgleich", { id: pid2, geheimnis: gh2, stand: { ...geraet, profil: { ...geraet.profil, id: pid2 } } });
const sn = await bs.post("/api/aktion", { art: "name", ziel: pid2, eingabe: { text: "Nebelwolf" }, grund: "Signaturpruefung", einmal: kennung(), stand_nr: 0 });
a = await abg("/profil/abgleich", { id: pid2, geheimnis: gh2, stand: { ...geraet, profil: { ...geraet.profil, id: pid2 } } });
const nm = a.daten.stand.teile.betreiber.name;
pruefe(sn.status === 200 && nm.schluessel === 1 && await nameSignaturGilt(nm, { 1: { x: pub.x, y: pub.y } }), "mit Schluessel: der Name kommt signiert, das Geraet kann ihn pruefen");
await lsSig.schliessen();
const ordner = (await import("node:path")).join(process.cwd(), "ausgabe", "quellkarten");
const lsKarten = await starten({ quellkarten: ordner });
const bq = new Browser(lsKarten); await anmelden(bq, pk1);
const fk = await bq.post("/api/fehler/eintrag", { kennung: "ab".repeat(6) });
pruefe(fk.status === 200 && fk.daten.quellkarten === true && Array.isArray(fk.daten.aufgeloest), "mit Quellkarten: der Fehlerbericht bringt aufgeloeste Stellen mit (oder sagt, dass die Karte fehlt)");
pruefe(fk.daten.aufgeloest.every((x) => x.fehler ? !x.fehler.includes(ordner) : typeof x.quelle === "string"), "keine Pfade des Servers in der Antwort");
await lsKarten.schliessen();

// Die Ablage im Betrieb (ADR 0108): ein Unterordner je Bau, darin assets/*.js.map, so wie
// fw-aktualisieren das Image fehntjer-woelfe-quellkarten:<tag> auspackt. Jede Stelle findet
// die Karte ihres Baus ueber den Fingerabdruck im Dateinamen, egal in welchem Unterordner.
{
  const { mkdtempSync, mkdirSync: md, writeFileSync: wf, rmSync } = await import("node:fs");
  const { join: pj } = await import("node:path");
  const { tmpdir } = await import("node:os");
  const { aufloesen: kAufloesen, kartenStand } = await import("../server/quellkarten.mjs");
  const ablage = mkdtempSync(pj(tmpdir(), "fw-quellkarten-"));
  const karte = (quelle, text) => JSON.stringify({ version: 3, sources: [`../../src/${quelle}`], sourcesContent: [text], names: [], mappings: "AAAA;AACA;AACA" });
  pruefe(kartenStand(ablage).karten === 0 && kartenStand(ablage).baue === 0 && kartenStand(pj(ablage, "fehlt")).karten === 0,
    "Ablage leer oder nicht da: 0 Karten, 0 Baue");
  for (const [tag, datei, quelle, text] of [
    ["aaa111", "index-AltAlt1.js", "spiel/alt.ts", "function altesLaden() {\n  wirf();\n}\n"],
    ["bbb222-20270104", "index-NeuNeu2.js", "spiel/neu.ts", "function neuesLaden() {\n  wirf();\n}\n"],
  ]) {
    md(pj(ablage, tag, "assets"), { recursive: true });
    wf(pj(ablage, tag, "assets", `${datei}.map`), karte(quelle, text));
  }
  const st = kartenStand(ablage);
  pruefe(st.karten === 2 && st.baue === 2, `zwei Baue nebeneinander: ${st.karten} Karten, ${st.baue} Baue`);
  const alt = kAufloesen({ datei: "index-AltAlt1.js", zeile: 2, spalte: 1 }, ablage);
  const neu = kAufloesen({ datei: "index-NeuNeu2.js", zeile: 2, spalte: 1 }, ablage);
  pruefe(alt.quelle === "src/spiel/alt.ts" && alt.quellZeile === 2 && alt.funktion === "altesLaden"
    && neu.quelle === "src/spiel/neu.ts" && neu.funktion === "neuesLaden", "jede Stelle mit der Karte ihres Baus aufgeloest (Unterordner je Tag)");
  pruefe(kAufloesen({ datei: "index-Fremd99.js", zeile: 1, spalte: 1 }, ablage).fehler === "keine Quellkarte für diesen Bau",
    "ein Bau ohne Karten in der Ablage: sagt es, ohne Pfad");
  // Ein neuer Bau kommt dazu, waehrend der Leitstand laeuft: nach der Frische des Verzeichnisses da.
  md(pj(ablage, "ccc333", "assets"), { recursive: true });
  wf(pj(ablage, "ccc333", "assets", "index-Dritt3.js.map"), karte("spiel/dritt.ts", "function dritt() {\n  wirf();\n}\n"));
  pruefe(kAufloesen({ datei: "index-Dritt3.js", zeile: 2, spalte: 1 }, ablage, { frischMs: 0 }).quelle === "src/spiel/dritt.ts",
    "ein neu ausgepackter Bau wird gefunden, ohne Neustart");
  rmSync(ablage, { recursive: true, force: true });
}
}

// --- 24. Markt-Moderation (ADR 0101) ---------------------------------------------------------------------
{
abschnitt("24. Markt-Moderation: Liste, Meldungen, zurueckholen, entziehen, loeschen, Erbauer sperren");
const { levelEinstellen } = await import("./markt-beispiel.mjs");
const bm = new Browser(); await anmelden(bm, pk1);
const abgM = await dienstStarten({ port: 0, datenbank: db, uhr, markt: true, grenzen: { jeMinute: 10_000 },
  leitstand: { leser: R.leser, korrektor: R.korrektor, moderator: R.moderator, schema: LS } });
const rufe = async (weg, koerper, methode = "POST") => {
  const x = await fetch(abgM.adresse + weg, { method: methode, headers: { "content-type": "application/json" }, body: JSON.stringify(koerper) });
  return { status: x.status, daten: await x.json().catch(() => ({})) };
};
const kennung = () => randomBytes(12).toString("base64url");
const profilNeu = async (id, name) => {
  const geheimnis = geheimnisText(randomBytes(16));
  const r = await rufe("/profil/abgleich", { id, geheimnis, stand: { profil: { id, name, zahl: 3, farbe: 1, code: null }, teile: {} } });
  if (r.status !== 200) throw new Error(`Profil ${id}: ${r.status}`);
  return { id, geheimnis };
};
const er = await profilNeu(`erbau${Z}`, "Flinker Wolf");
const [m1, m2, m3, m4] = [await profilNeu(`melda${Z}`, "Kleine Moewe"), await profilNeu(`meldb${Z}`, "Stiller Reiher"),
  await profilNeu(`meldc${Z}`, "Wilder Wolf"), await profilNeu(`meldd${Z}`, "Frecher Dachs")];
const LA = await levelEinstellen(db, er.id, { name: [1, 2], zeit: jetzt - 3000 });
const LB = await levelEinstellen(db, er.id, { name: [2, 3], zeit: jetzt - 2000, versatz: 4 });
const LC = await levelEinstellen(db, m4.id, { name: [3, 4], zeit: jetzt - 1000 });
const eingriff = (art, ziel, mehr = {}) => bm.post("/api/aktion", { art, ziel, grund: "Moderation im Test", einmal: kennung(), ...mehr });
const zurueck = (nr, mehr = {}) => bm.post("/api/zuruecknehmen", { protokoll: nr, grund: "zurueck im Test", einmal: kennung(), ...mehr });
const zeileVon = async (id) => (await db.abfrage("SELECT status, meldungen FROM markt_level WHERE id = $1", [id])).rows[0];
const imMarkt = async () => (await rufe("/markt/liste", { reiter: "neu" })).daten.karten.map((k) => k.id);
const melden = (p, level, grund = "gemein") => rufe("/markt/melden", { ...p, level, grund });
const ids3 = (l) => l.daten.eintraege.map((e) => e.id).join(",");

let mk = await imMarkt();
pruefe([LA, LB, LC].every((x) => mk.includes(x)), "drei Level im Markt (zwei vom selben Erbauer)");
await melden(m1, LA, "bild"); await melden(m2, LA); await melden(m3, LA);
await melden(m1, LB, "nicht-schaffbar");
pruefe((await zeileVon(LA)).status === "ausgeblendet" && (await zeileVon(LA)).meldungen === 3, "dreimal gemeldet: ausgeblendet, 3 offene Meldungen");

let li = await bm.post("/api/markt/liste", { auswahl: "gemeldet", reihe: "meldungen" });
pruefe(li.status === 200 && ids3(li) === [LA, LB].join(",") && li.daten.eintraege[0].meldungen === 3 && li.daten.gesamt === 2,
  "Auswahl „gemeldet“, meiste Meldungen zuerst: das ausgeblendete und das mit einer Meldung");
pruefe(li.daten.eintraege[0].titel && li.daten.eintraege[0].erbauer.name.startsWith("Flinker Wolf") && li.daten.eintraege[0].erbauer.nummer === unterscheidung(er.id)
  && !("id" in li.daten.eintraege[0].erbauer), "mit Levelname und Erbauer (Name und Nummer, ohne Profil-ID in der Liste)");
pruefe(ids3(await bm.post("/api/markt/liste", { auswahl: "sichtbar" })) === [LC, LB].join(",") && ids3(await bm.post("/api/markt/liste", { auswahl: "alle", reihe: "neu" })) === [LC, LB, LA].join(","),
  "„sichtbar“ ohne das ausgeblendete; „alle“, neueste zuerst");
pruefe((await bm.post("/api/markt/liste", { auswahl: "boese" })).status === 400 && (await bm.post("/api/markt/liste", { reihe: "zufall" })).status === 400
  && (await new Browser().post("/api/markt/liste", {})).status === 401, "unbekannte Auswahl oder Reihenfolge: 400; ohne Anmeldung: 401");
let d = await bm.post("/api/markt/level", { id: LA });
pruefe(d.status === 200 && d.daten.meldungen.offen === 3 && d.daten.meldungen.gruende.gemein === 2 && d.daten.meldungen.gruende.bild === 1
  && d.daten.meldungen.gruende["nicht-schaffbar"] === 0 && d.daten.meldungen.liste.length === 3, "Detail: Gruende mit Zahl, jede Meldung mit Zeit");
pruefe(![m1, m2, m3].some((p) => JSON.stringify(d.daten).includes(p.id)), "wer gemeldet hat, steht nirgends in der Antwort");
const sk = d.daten.skizze;
pruefe(sk?.breite === 250 && sk.punkte.filter((p) => p.art === "ball").length === 8 && sk.flaechen.some((f) => f.art === "wasser")
  && sk.punkte.some((p) => p.art === "ziel" && p.x === 230) && sk.punkte.some((p) => p.art === "fuchs"), "Skizze aus dem Bauplan: Boden, Wasser, acht Baelle, Fuchs, Ziel");
pruefe(d.daten.erbauer.id === er.id && d.daten.erbauer.level === 2 && d.daten.erbauer.gesperrt === false && d.daten.verlauf.length === 0,
  "Erbauer mit seinen Leveln (zum Sperren mit Profil-ID), noch kein Eingriff");
pruefe((await bm.post("/api/markt/level", { id: "kein level" })).status === 400 && (await bm.post("/api/markt/level", { id: "abcdefghij" })).status === 404,
  "ungueltige Kennung: 400, unbekannte: 404");

// Zurueckholen
pruefe((await eingriff("markt-zurueckholen", LA, { grund: "" })).status === 400 && (await eingriff("markt-zurueckholen", LA, { einmal: "x" })).status === 400,
  "ohne Grund oder Kennung des Absendens: 400");
pruefe((await eingriff("markt-zurueckholen", LC)).status === 409, "sichtbar und ohne Meldung: nichts zurueckzuholen (409)");
const einm = kennung();
const [zh, zhDoppelt] = await Promise.all([eingriff("markt-zurueckholen", LA, { einmal: einm }), eingriff("markt-zurueckholen", LA, { einmal: einm })]);
let z = await zeileVon(LA);
pruefe(zh.status === 200 && zhDoppelt.daten.protokoll === zh.daten.protokoll && z.status === "offen" && z.meldungen === 0 && zh.daten.nachher.erledigt === 3,
  "zurueckgeholt: wieder offen, die drei Meldungen erledigt (doppelt abgeschickt wirkt einmal)");
pruefe((await imMarkt()).includes(LA), "und wieder im Markt");
const ezh = (await db.abfrage(`SELECT * FROM ${LS}.protokoll WHERE nr = $1`, [zh.daten.protokoll])).rows[0];
pruefe(ezh.aktion === "markt-zurueckholen" && ezh.ziel_art === "markt-level" && ezh.ziel === LA && ezh.grund === "Moderation im Test" && ezh.vorher.status === "ausgeblendet"
  && ezh.nachher.status === "offen" && ezh.nachher.titel && ![m1, m2, m3, er].some((p) => JSON.stringify(ezh).includes(p.id)),
  "im Protokoll: Aktion, Level, Grund, vorher und nachher - ohne Melder und ohne Erbauer");
const u1 = await zurueck(zh.daten.protokoll);
z = await zeileVon(LA);
pruefe(u1.status === 200 && z.status === "ausgeblendet" && z.meldungen === 3, "Rueckgaengig: wieder ausgeblendet, dieselben drei Meldungen offen");
pruefe((await zurueck(zh.daten.protokoll)).status === 409, "zweimal zuruecknehmen: 409");
const u2 = await zurueck(u1.daten.protokoll);
z = await zeileVon(LA);
pruefe(u2.status === 200 && z.status === "offen" && z.meldungen === 0, "die Ruecknahme zurueckgenommen: wieder zurueckgeholt");
await melden(m1, LA, "bild"); await melden(m2, LA); await melden(m2, LA, "bild");
z = await zeileVon(LA);
pruefe(z.status === "offen" && z.meldungen === 2, "dieselben Profile melden neu: das zaehlt wieder, je Profil einmal; zwei reichen nicht");
await melden(m3, LA);
pruefe((await zeileVon(LA)).status === "ausgeblendet", "erst die dritte neue Meldung blendet wieder aus");
pruefe((await zurueck(u2.daten.protokoll)).status === 409, "hat sich das Level seither geaendert (neue Meldungen), geht Rueckgaengig nicht: 409");
const zh2 = await eingriff("markt-zurueckholen", LA);
pruefe(zh2.status === 200 && (await zeileVon(LA)).status === "offen", "noch einmal zurueckgeholt");

// Freigabe entziehen
const en = await eingriff("markt-freigabe-entziehen", LB);
pruefe(en.status === 200 && (await zeileVon(LB)).status === "entfernt" && !(await imMarkt()).includes(LB), "Freigabe entzogen: entfernt, nicht mehr im Markt");
pruefe(!(await rufe("/markt/liste", { reiter: "meine", ...er })).daten.karten.some((k) => k.id === LB)
  && (await rufe("/markt/zurueckziehen", { ...er, level: LB })).status === 404, "der Erbauer sieht es nicht mehr und kann es nicht selbst loeschen");
pruefe((await eingriff("markt-freigabe-entziehen", LB)).status === 409 && ids3(await bm.post("/api/markt/liste", { auswahl: "entfernt" })) === LB,
  "schon entzogen: 409; unter „entfernt“ steht es");
const zh3 = await eingriff("markt-zurueckholen", LB);
pruefe(zh3.status === 200 && (await zeileVon(LB)).status === "offen" && (await zeileVon(LB)).meldungen === 0, "ein entzogenes Level zurueckholen: offen, seine Meldung erledigt");
pruefe((await zurueck(en.daten.protokoll)).status === 409, "das aeltere Entziehen laesst sich erst zuruecknehmen, wenn das Neuere zurueck ist (409)");
pruefe((await bm.post("/api/markt/level", { id: LB })).daten.verlauf.filter((v) => v.umkehrbar).map((v) => v.nr).join() === String(zh3.daten.protokoll),
  "im Verlauf ist nur das Neuere zuruecknehmbar");
pruefe((await zurueck(zh3.daten.protokoll)).status === 200 && (await zeileVon(LB)).status === "entfernt" && (await zeileVon(LB)).meldungen === 1
  && (await zurueck(en.daten.protokoll)).status === 200 && (await zeileVon(LB)).status === "offen", "der Reihe nach zurueck: wieder offen, mit seiner Meldung");
d = await bm.post("/api/markt/level", { id: LB });
pruefe(d.daten.verlauf.length === 4 && d.daten.verlauf[0].umkehrbar && d.daten.verlauf.filter((v) => v.umkehrbar).length === 1,
  "im Detail der Verlauf an diesem Level; zuruecknehmen laesst sich nur der juengste");

// Erbauer sperren
pruefe((await eingriff("erbauer-sperren", "x")).status === 400 && (await eingriff("erbauer-sperren", `nichtda${Z}`)).status === 404, "ungueltiges Profil: 400, unbekanntes: 404");
const sp = await eingriff("erbauer-sperren", er.id);
mk = await imMarkt();
pruefe(sp.status === 200 && sp.daten.nachher.gesperrt && !mk.includes(LA) && !mk.includes(LB) && mk.includes(LC), "gesperrt: keins seiner Level mehr im Markt, fremde schon");
pruefe((await zeileVon(LA)).status === "offen" && (await zeileVon(LB)).status === "offen", "der Status seiner Level bleibt unberuehrt");
pruefe((await rufe("/markt/level", { level: LA, ...m4 })).status === 404 && (await rufe("/markt/favorit", { ...m4, level: LA, an: true })).status === 404,
  "fuer andere nicht zu oeffnen und nicht zu merken");
const mine = (await rufe("/markt/liste", { reiter: "meine", ...er })).daten.karten;
pruefe(mine.length === 2 && mine.every((k) => k.status === "offen"), "der Erbauer sieht seine Level wie vorher (kein Hinweis)");
let ein = await rufe("/markt/einreichen", { ...er, bauplan: {}, lauf: {} });
pruefe(ein.status === 403 && ein.daten.fehler === "Einreichen ruht", "einreichen: 403 „Einreichen ruht“ (das Spiel zeigt einen neutralen Satz), noch vor dem Bauplan");
pruefe((await rufe("/markt/einreichen", { ...m4, bauplan: {}, lauf: {} })).status === 400, "ein anderes Profil kommt bis zur Pruefung des Bauplans (400)");
const stimmen = async () => Number((await db.abfrage("SELECT count(*) AS n FROM markt_bewertung WHERE profil = $1", [er.id])).rows[0].n);
const bw = await rufe("/markt/bewerten", { ...er, level: LC, fussbaelle: 1 });
pruefe(bw.status === 200 && bw.daten.meineStimme === 1 && await stimmen() === 0, "bewerten: Antwort wie immer, die Stimme zaehlt nicht");
const ml = await melden(er, LC);
pruefe(ml.status === 200 && ml.daten.ok && (await zeileVon(LC)).meldungen === 0, "melden: Antwort wie immer, die Meldung zaehlt nicht");
pruefe((await rufe("/markt/level", { level: LC, ...er })).status === 200, "spielen geht weiter");
pruefe(ids3(await bm.post("/api/markt/liste", { auswahl: "gesperrt" })) === [LB, LA].join(",") && (await bm.post("/api/markt/level", { id: LA })).daten.erbauer.gesperrt,
  "im Leitstand: unter „gesperrt“ seine Level, im Detail „gesperrt“");
pruefe((await eingriff("erbauer-sperren", er.id)).status === 409, "schon gesperrt: 409");
const seit = Number((await db.abfrage("SELECT seit FROM markt_sperre WHERE profil = $1", [er.id])).rows[0].seit);
const en2 = await eingriff("markt-freigabe-entziehen", LB);
minuten(1);
const es = await eingriff("erbauer-entsperren", er.id);
mk = await imMarkt();
pruefe(en2.status === 200 && es.status === 200 && mk.includes(LA) && !mk.includes(LB), "entsperrt: seine Level wieder sichtbar, ausser dem einzeln entzogenen");
pruefe((await rufe("/markt/einreichen", { ...er, bauplan: {}, lauf: {} })).status === 400, "und er darf wieder einreichen");
const ue = await zurueck(es.daten.protokoll);
pruefe(ue.status === 200 && Number((await db.abfrage("SELECT seit FROM markt_sperre WHERE profil = $1", [er.id])).rows[0]?.seit) === seit,
  "Entsperren zurueckgenommen: wieder gesperrt, seit derselben Zeit");
pruefe((await zurueck(ue.daten.protokoll)).status === 200 && (await db.abfrage("SELECT 1 FROM markt_sperre WHERE profil = $1", [er.id])).rows.length === 0,
  "die Ruecknahme zurueckgenommen: wieder entsperrt");
pruefe((await zurueck(sp.daten.protokoll)).status === 409 && (await zurueck(es.daten.protokoll)).status === 409,
  "das aeltere Sperren passt nicht mehr zum Zustand, das Entsperren ist schon zurueckgenommen (409)");
const eb = await bm.post("/api/markt/erbauer", { id: er.id });
pruefe(eb.status === 200 && eb.daten.gesperrt === false && eb.daten.level === 2 && eb.daten.verlauf.length === 4, "Erbauer im Profil: Sperre, Level und Verlauf");

// Zu zweit gebaut (ADR 0102): LC hat m3 als zweiten Erbauer. Gesperrt ist es, wenn einer der beiden gesperrt ist.
await db.abfrage("UPDATE markt_level SET miterbauer = $2 WHERE id = $1", [LC, m3.id]);
let zz = await bm.post("/api/markt/level", { id: LC });
pruefe(zz.status === 200 && zz.daten.miterbauer?.id === m3.id && /^Wilder Wolf/.test(zz.daten.miterbauer.name) && !zz.daten.miterbauer.gesperrt
  && (await bm.post("/api/markt/liste", { auswahl: "alle" })).daten.eintraege.find((x) => x.id === LC)?.miterbauer?.name === zz.daten.miterbauer.name,
  "zu zweit gebaut: Liste und Detail zeigen beide Erbauer");
const spm = await eingriff("erbauer-sperren", m3.id);
zz = await bm.post("/api/markt/level", { id: LC });
pruefe(spm.status === 200 && !(await imMarkt()).includes(LC) && zz.daten.miterbauer.gesperrt && !zz.daten.erbauer.gesperrt
  && ids3(await bm.post("/api/markt/liste", { auswahl: "gesperrt" })).split(",").includes(LC)
  && !ids3(await bm.post("/api/markt/liste", { auswahl: "sichtbar" })).split(",").includes(LC)
  && (await bm.post("/api/markt/erbauer", { id: m3.id })).daten.level === 1,
  "der zweite Erbauer gesperrt: das Level ist nicht im Markt, im Leitstand unter „gesperrt“; es zaehlt bei ihm mit");
pruefe((await zurueck(spm.daten.protokoll)).status === 200 && (await imMarkt()).includes(LC), "entsperrt (zurueckgenommen): wieder im Markt");
await db.abfrage("UPDATE markt_level SET miterbauer = NULL WHERE id = $1", [LC]);

// Loeschen
const titelC = (await bm.post("/api/markt/level", { id: LC })).daten.titel;
await rufe("/markt/bewerten", { ...m1, level: LC, fussbaelle: 4 }); await rufe("/markt/favorit", { ...m2, level: LC, an: true }); await melden(m3, LC);
const fl = await eingriff("markt-loeschen", LC, { eingabe: { bestaetigung: "irgendwas" } });
pruefe(fl.status === 400 && fl.daten.fehler.includes(titelC) && (await zeileVon(LC)), "loeschen nur mit dem eingetippten Namen des Levels (sonst 400, mit dem Namen)");
const lo = await eingriff("markt-loeschen", LC, { eingabe: { bestaetigung: `  ${titelC.toUpperCase()} ` } });
const weg = async (t) => Number((await db.abfrage(`SELECT count(*) AS n FROM ${t} WHERE level_id = $1`, [LC])).rows[0].n);
pruefe(lo.status === 200 && !(await zeileVon(LC)) && await weg("markt_bewertung") === 0 && await weg("markt_favorit") === 0 && await weg("markt_meldung") === 0,
  "endgueltig geloescht, mit Stimmen, Favoriten und Meldungen");
const elo = (await db.abfrage(`SELECT * FROM ${LS}.protokoll WHERE nr = $1`, [lo.daten.protokoll])).rows[0];
pruefe(elo.aktion === "markt-loeschen" && elo.vorher.titel === titelC && elo.vorher.stimmen === 1 && elo.nachher.geloescht && !JSON.stringify(elo).includes("bauplan"),
  "im Protokoll mit Name und Zahlen, ohne Bauplan");
pruefe((await zurueck(lo.daten.protokoll)).status === 400 && (await eingriff("markt-loeschen", LC, { eingabe: { bestaetigung: titelC } })).status === 404,
  "Loeschen laesst sich nicht zuruecknehmen; ein zweites Mal: 404");

// Uebersicht, Ueberwachung, Protokoll
pruefe((await melden(m1, LB)).status === 404, "ein entzogenes Level laesst sich nicht melden");
await melden(m2, LA); await melden(m4, LA);
const uebersicht = await bm.post("/api/uebersicht");
pruefe(uebersicht.daten.markt?.gemeldet === 1 && uebersicht.daten.markt.entfernt === 1 && uebersicht.daten.markt.gesperrt === 0 && (await zeileVon(LA)).meldungen === 2,
  "Uebersicht: gemeldet, entfernt, gesperrt");
const zl = await (await fetch(ls.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } })).json();
pruefe(zl.marktGemeldet === 1, "Ueberwachung (/gesund/zaehlung): marktGemeldet");
const pl = (await bm.post("/api/protokoll")).daten.eintraege;
pruefe(pl.some((x) => x.aktion === "markt-loeschen" && x.levelTitel === titelC) && pl.some((x) => x.aktion === "erbauer-sperren" && x.zielName?.startsWith("Flinker Wolf")),
  "das Protokoll nennt Levelnamen und Erbauer");

// Ohne Rechte des Moderators: klare Meldung statt Fehler
await db.abfrage(`REVOKE ALL ON markt_level FROM ${R.moderator}`);
const ohne = await bm.post("/api/markt/liste", {});
pruefe(ohne.status === 503 && /leitstand_moderator/.test(ohne.daten.fehler) && (await bm.post("/api/uebersicht")).daten.markt === null,
  "fehlen dem Moderator die Rechte: 503 mit klarer Meldung, die Uebersicht laeuft weiter");
await leitstandRechte(db, { leser: R.leser, korrektor: R.korrektor, moderator: R.moderator, ohne: [R.dienst, R.besitzer], warnen: leise });
pruefe((await bm.post("/api/markt/liste", {})).status === 200, "nach dem naechsten Start des Abgleichs geht es wieder");

// Geloeschtes Profil
const sp2 = await eingriff("erbauer-sperren", er.id);
pruefe((await rufe("/profil", er, "DELETE")).status === 200 && (await db.abfrage("SELECT 1 FROM markt_sperre WHERE profil = $1", [er.id])).rows.length === 0
  && (await db.abfrage("SELECT 1 FROM markt_level WHERE profil = $1", [er.id])).rows.length === 0, "Profil geloescht: Sperre und Level sind weg");
pruefe(!JSON.stringify(await protokoll()).includes(er.id) && (await zurueck(sp2.daten.protokoll)).status === 409,
  "seine ID steht nirgends mehr im Protokoll, Rueckgaengig geht nicht mehr");
await abgM.schliessen();
}

// --- 22. Notschalter, Notfall ----------------------------------------------------------------------------
// --- 25. Stufe 3: Rueckfragenummer, anonyme Zaehler, Treff (ADR 0103) -------------------------------------
{
abschnitt("25. Rueckfragenummer: finden, bremsen, protokollieren");
const { rueckfrageAus, rueckfrageText } = await import("../src/logik/rueckfrage.ts");
const br = new Browser(); await anmelden(br, pk1);
const rufe = async (weg, koerper) => {
  const x = await fetch(abgleich.adresse + weg, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(koerper) });
  return { status: x.status, daten: await x.json().catch(() => ({})) };
};
const rf = rueckfrageAus(48_291_730, jetzt), rid = `rueck${Z}`;
await rufe("/profil/abgleich", { id: rid, geheimnis: geheimnisText(randomBytes(16)),
  stand: { profil: { id: rid, name: "Kluger Fuchs", zahl: 7, farbe: 1, code: null }, teile: { rueckfrage: rf } } });
const lsR = await starten({ rueckfrageGrenzen: { jeZehnMinuten: 4 } });
const bR = new Browser(lsR); await anmelden(bR, pk1);
let t = await bR.post("/api/profile/rueckfrage", { nummer: rueckfrageText(rf.nummer) });
pruefe(t.status === 200 && t.daten.treffer.length === 1 && t.daten.treffer[0].id === rid, "die vorgelesene Nummer (mit Leerzeichen) findet das Profil");
const eintrag = (await protokoll()).at(-1);
pruefe(eintrag.aktion === "rueckfrage-gesucht" && eintrag.ziel === rid && !JSON.stringify(eintrag).includes(rf.nummer), "im Protokoll: gesucht, mit Profil - ohne die Nummer");
const vertauscht = rf.nummer.slice(0, 3) + rf.nummer[4] + rf.nummer[3] + rf.nummer.slice(5);
t = await bR.post("/api/profile/rueckfrage", { nummer: vertauscht });
pruefe(t.status === 400 && /Prüfziffer/.test(t.daten.fehler), "ein Zahlendreher faellt an der Pruefziffer auf (400, zaehlt nicht)");
pruefe((await bR.post("/api/profile/rueckfrage", { nummer: "12345" })).status === 400, "zu kurz: 400");
const anders = rueckfrageAus(11_111_111, jetzt).nummer;
t = await bR.post("/api/profile/rueckfrage", { nummer: anders });
pruefe(t.status === 200 && t.daten.treffer.length === 0 && (await protokoll()).at(-1).ziel === null, "eine gueltige, aber fremde Nummer: nichts gefunden, trotzdem protokolliert");
await bR.post("/api/profile/rueckfrage", { nummer: anders }); await bR.post("/api/profile/rueckfrage", { nummer: anders });
t = await bR.post("/api/profile/rueckfrage", { nummer: anders });
pruefe(t.status === 429 && (await protokoll()).at(-1).aktion === "rueckfrage-gebremst", "mehr als 4 Suchen in zehn Minuten: gebremst, im Protokoll");
pruefe((await new Browser(lsR).post("/api/profile/rueckfrage", { nummer: rf.nummer })).status === 401, "ohne Anmeldung: 401");
const pr = (await bR.post("/api/profil", { id: rid })).daten;
pruefe(pr.rueckfrage === rueckfrageText(rf.nummer), "in der Profilansicht steht die Nummer, wie die Eltern sie sehen");
const zg = await fetch(lsR.adresse + "/gesund/zaehlung", { headers: { authorization: `Bearer ${ZAEHLUNG}` } }).then((x) => x.json());
pruefe(zg.rueckfragen1h >= 5, "die Ueberwachung sieht die Suchen der letzten Stunde (viele: jemand zaehlt durch)");
minuten(11);
pruefe((await bR.post("/api/profile/rueckfrage", { nummer: rf.nummer })).status === 200, "nach zehn Minuten geht es wieder");
await lsR.schliessen();

abschnitt("26. Anonyme Zaehler: Waermekarte, Abbruchquote, Treff, unter 5 ausgeblendet");
const { levelPruefsumme } = await import("../src/logik/level-pruefsumme.ts");
const { tagVon } = await import("../src/logik/statistik.ts");
const L0 = LEVEL_LISTE[0], L1 = LEVEL_LISTE[1], S0 = levelPruefsumme(L0.daten), S1 = levelPruefsumme(L1.daten);
const heute = tagVon(jetzt), alt = tagVon(jetzt - 100 * 86_400_000);
for (const tb of ["stat_level", "stat_tod", "stat_bau"]) await db.abfrage(`DELETE FROM ${ABG}.${tb}`);
await db.abfrage(`INSERT INTO ${ABG}.stat_level VALUES ($1, $2, 'allein', $3, 40, 10, 6), ($1, $4, 'allein', $5, 9, 9, 3), ($1, $2, 'allein', 'altefassung', 5, 5, 7)`,
  [heute, L0.name, S0, L1.name, S1]);
await db.abfrage(`INSERT INTO ${ABG}.stat_tod VALUES ($1, $2, 'allein', $3, 2, 25, 6), ($1, $2, 'allein', $3, 5, 4, 2), ($1, $4, 'allein', $5, 1, 3, 3)`,
  [heute, L0.name, S0, L1.name, S1]);
await db.abfrage(`INSERT INTO ${ABG}.stat_bau VALUES ($1, '0.9.0-aaaa', 6), ($1, '0.8.0-bbbb', 2), ($2, '0.1.0-cccc', 50)`, [heute, alt]);
let zr = await br.post("/api/zaehler", { tage: 7 });
const z0 = zr.daten.level.find((l) => l.name === L0.name && l.teil === "allein"), z1 = zr.daten.level.find((l) => l.name === L1.name && l.teil === "allein");
pruefe(zr.status === 200 && zr.daten.eingerichtet && z0.meldungen === 6 && z0.angefangen === 40 && z0.abbruch === 0.75, "Abbruchquote: 40 angefangen, 10 geschafft -> 75 %");
pruefe(z0.tode[2] === 25 && z0.tode[5] === null && z0.tode[0] === 0 && z0.tode.length === Math.ceil(L0.daten.LEVEL_BREITE / 10),
  "Waermekarte: Abschnitt mit 6 Meldungen sichtbar, mit 2 als 'unter 5', ohne Tod als 0");
pruefe(z1.meldungen === null && z1.abbruch === null && z1.tode.every((x) => x === null), "ein Level mit 3 Meldungen: ganz ausgeblendet");
pruefe(z0.andereFassungen === 7, "aeltere Fassungen eines Levels zaehlen getrennt");
pruefe(zr.daten.baue.liste.length === 1 && zr.daten.baue.liste[0].bau === "0.9.0-aaaa" && zr.daten.baue.weitereUnterSchwelle === 1,
  "Spielversionen: nur die mit mindestens 5 Meldungen; 100 Tage alte fallen aus dem Zeitraum");
pruefe((await br.post("/api/zaehler", { tage: 12 })).status === 400 && (await new Browser().post("/api/zaehler", { tage: 7 })).status === 401, "nur 7, 30 oder 90 Tage; nur angemeldet");
pruefe(!JSON.stringify(zr.daten).match(/profil|ip|geheimnis/i), "in der Antwort steht nichts, was zu einem Profil fuehrt");
pruefe(await verboten(dienstDb, `SELECT * FROM ${ABG}.stat_level`) && await verboten(fremdDb, `SELECT * FROM ${LS}.stat_level_summen('2000-01-01')`),
  "die Tagessummen liest der Dienst nur ueber die Funktionen des Lesers, niemand sonst");
pruefe(await verboten(fremdDb, `SELECT * FROM ${LS}.stat_treff`) && await verboten(abgleichDb, `SELECT * FROM ${LS}.stat_treff`), "die Raeume des Treffs sieht nur der Leitstand");

pruefe(zr.daten.stand === jetzt && zr.daten.ab === tagVon(jetzt - 6 * 86_400_000), "7 Tage heisst: heute (bis zum Stand) und die sechs Tage davor; der Stand ist die Zeit der Abfrage");

abschnitt("26a. Zwischenstaende (ADR 0103, Nachtrag): fuenf Deltas eines Geraets bleiben unter 5, fuenf Geraete nicht");
{
  const { LEER: LEER_V, vorratLesen, vorratSenden, vorratZaehlen } = await import("../src/logik/statistik.ts");
  for (const tb of ["stat_level", "stat_tod", "stat_bau"]) await db.abfrage(`DELETE FROM ${ABG}.${tb}`);
  // Ein Geraet wie im Spiel (logik/statistik.ts), das ueber den echten Weg POST /statistik beim Abgleich meldet.
  const geraet = () => {
    let speicher = null;
    const weg = {
      lesen: () => vorratLesen(speicher), schreiben: (v) => { speicher = JSON.stringify(v); }, jetzt: () => jetzt,
      schicken: async (m) => (await fetch(abgleich.adresse + "/statistik", { method: "POST", headers: { "content-type": "text/plain;charset=UTF-8" }, body: JSON.stringify(m) })).status,
    };
    return {
      zaehlen: (was) => weg.schreiben(vorratZaehlen(weg.lesen() ?? LEER_V, jetzt, "0.9.0-aaaa", { level: L0.name, teil: "allein", summe: S0 }, was)),
      senden: () => vorratSenden(weg),
    };
  };
  const kind = geraet();
  let gesendet = 0;
  for (let i = 0; i < 5; i++) { kind.zaehlen({ art: "start" }); kind.zaehlen({ art: "tod", kachel: 21 }); gesendet += (await kind.senden()).gesendet; }
  const roh = (await db.abfrage(`SELECT angefangen, meldungen FROM ${ABG}.stat_level WHERE tag = $1`, [tagVon(jetzt)])).rows[0];
  let z = (await br.post("/api/zaehler", { tage: 7 })).daten.level.find((l) => l.name === L0.name && l.teil === "allein");
  pruefe(gesendet === 5 && Number(roh.angefangen) === 5 && Number(roh.meldungen) === 1 && z.meldungen === null && z.angefangen === null && z.tode.every((x) => x === null),
    "ein Kind, fuenf Zwischenstaende: 5 Anlaeufe, aber 1 Geraete-Tag - der Leitstand zeigt nichts (unter 5)");
  for (let i = 0; i < 4; i++) { const g = geraet(); g.zaehlen({ art: "start" }); g.zaehlen({ art: "tod", kachel: 21 }); await g.senden(); }
  z = (await br.post("/api/zaehler", { tage: 7 })).daten.level.find((l) => l.name === L0.name && l.teil === "allein");
  pruefe(z.meldungen === 5 && z.angefangen === 9 && z.tode[2] === 9, "vier weitere Geraete mit je einem Zwischenstand: 5 Geraete-Tage, jetzt sichtbar (9 Anlaeufe, 9 Aus in Kachel 20-29)");
  const v1 = await fetch(abgleich.adresse + "/statistik", { method: "POST", headers: { "content-type": "text/plain;charset=UTF-8" },
    body: JSON.stringify({ v: 1, tag: tagVon(jetzt - 86_400_000), bau: "0.8.0-bbbb", level: [{ level: L0.name, teil: "allein", summe: S0, angefangen: 2, geschafft: 1, tode: [] }] }) });
  pruefe(v1.status === 200, "eine Meldung der Fassung 1 (aelterer Bau) kommt weiter an");
}

// Der Treff: ein kleiner Nachbau seines Zaehl-Ports.
const { createServer } = await import("node:http");
let antwort = { seit: 1000, tage: [{ tag: heute, geoeffnet: 7, zuzweit: 3 }, { tag: "kaputt", geoeffnet: 1, zuzweit: 1 }] };
const nachbau = createServer((q, a) => { a.writeHead(q.url === "/zaehlung" ? 200 : 404, { "content-type": "application/json" }); a.end(JSON.stringify(antwort)); });
await new Promise((r) => nachbau.listen(0, "127.0.0.1", r));
const lsT = await starten({ treff: `http://127.0.0.1:${nachbau.address().port}/` });
const bT = new Browser(lsT); await anmelden(bT, pk1);
antwort = { seit: 1000, tage: [{ tag: heute, geoeffnet: 9, zuzweit: 4 }] };
await lsT.treffAbholen(); await lsT.treffAbholen();
antwort = { seit: 2000, tage: [{ tag: heute, geoeffnet: 2, zuzweit: 2 }] };
await lsT.treffAbholen();
zr = await bT.post("/api/zaehler", { tage: 7 });
const th = zr.daten.treff.tage.find((x) => x.tag === heute);
pruefe(th.geoeffnet === 11 && th.zuzweit === 6 && zr.daten.treffAbgeholt, "Treff: mehrfaches Abholen zaehlt nichts doppelt, ein Neustart des Treffs zaehlt dazu (9 + 2)");
antwort = { seit: 3000, tage: [{ tag: tagVon(jetzt - 86_400_000), geoeffnet: 3, zuzweit: 1 }] };
await lsT.treffAbholen();
zr = await bT.post("/api/zaehler", { tage: 7 });
const gestern = zr.daten.treff.tage.find((x) => x.tag === tagVon(jetzt - 86_400_000));
pruefe(gestern.geoeffnet === null && gestern.zuzweit === null, "ein Tag mit 3 Raeumen: 'unter 5'");
antwort = { seit: 4000, tage: [{ tag: heute, geoeffnet: -1, zuzweit: 1 }, { tag: heute, geoeffnet: 1e9, zuzweit: 1 }] };
pruefe(await lsT.treffAbholen() === 0, "unplausible Zahlen vom Treff werden verworfen");

abschnitt("26b. Wochensummen: zwei Jahre je Woche, Tage und Wochen zusammen, unter 5 auch je Woche");
const { wocheVon, wochenAb } = await import("../src/logik/statistik.ts");
const W0 = wocheVon(heute), AB2 = wochenAb(jetzt, 104), VOR = tagVon(Date.parse(`${AB2}T00:00:00Z`) - 7 * 86_400_000);
const WMITTE = tagVon(Date.parse(`${W0}T00:00:00Z`) - 30 * 7 * 86_400_000);
for (const tb of ["stat_level", "stat_tod", "stat_bau", "stat_level_woche", "stat_tod_woche", "stat_bau_woche"]) await db.abfrage(`DELETE FROM ${ABG}.${tb}`);
// Die laufende Woche halb als Tag, halb als Summe (wie an der 90-Tage-Grenze): einzeln je unter 5, zusammen 5.
await db.abfrage(`INSERT INTO ${ABG}.stat_level VALUES ($1, $2, 'allein', $3, 20, 5, 3)`, [heute, L0.name, S0]);
await db.abfrage(`INSERT INTO ${ABG}.stat_level_woche VALUES ($1, $2, 'allein', $3, 10, 5, 2), ($4, $5, 'allein', $6, 8, 8, 6), ($7, $2, 'allein', $3, 99, 0, 50)`,
  [W0, L0.name, S0, AB2, L1.name, S1, VOR]);
await db.abfrage(`INSERT INTO ${ABG}.stat_tod VALUES ($1, $2, 'allein', $3, 2, 7, 3)`, [heute, L0.name, S0]);
await db.abfrage(`INSERT INTO ${ABG}.stat_tod_woche VALUES ($1, $2, 'allein', $3, 2, 4, 2), ($1, $2, 'allein', $3, 3, 9, 4)`, [W0, L0.name, S0]);
await db.abfrage(`INSERT INTO ${ABG}.stat_bau VALUES ($1, '0.9.0-aaaa', 3)`, [heute]);
await db.abfrage(`INSERT INTO ${ABG}.stat_bau_woche VALUES ($1, '0.9.0-aaaa', 2), ($2, '0.7.0-alt', 6), ($3, '0.9.0-aaaa', 3), ($4, '0.1.0-weg', 50)`, [W0, AB2, WMITTE, VOR]);
zr = await bT.post("/api/zaehler", { wochen: 104 });
const zw = zr.daten, lw0 = zw.level.find((l) => l.name === L0.name && l.teil === "allein"), lw1 = zw.level.find((l) => l.name === L1.name && l.teil === "allein");
pruefe(zr.status === 200 && zw.einheit === "woche" && zw.wochen === 104 && zw.tage === null && zw.ab === AB2 && zw.eingerichtet && /^KW \d+\/\d{4}$/.test(zw.abKw),
  `zwei Jahre: 104 Wochen ab ${AB2} (${zw.abKw})`);
pruefe(lw0.meldungen === 5 && lw0.angefangen === 30 && lw0.geschafft === 10 && lw0.abbruch === 0.667,
  "eine Woche halb als Tag (3), halb als Wochensumme (2): zusammen 5 Meldungen, sichtbar (30 Anlaeufe, Abbruch 67 %)");
pruefe(lw0.tode[2] === 11 && lw0.tode[3] === null && lw0.tode[0] === 0, "Waermekarte ueber Tage und Wochen: 5 Meldungen sichtbar (11 Aus), 4 als 'unter 5'");
pruefe(lw1.meldungen === 6 && lw1.angefangen === 8, "die aelteste Woche der zwei Jahre zaehlt mit");
pruefe(zw.verlauf.length === 104 && zw.verlauf[0].woche === AB2 && zw.verlauf.at(-1).woche === W0, "Verlauf: jede der 104 Wochen, von der aeltesten bis zur laufenden");
const vw = (w) => zw.verlauf.find((x) => x.woche === w);
pruefe(vw(W0).meldungen === 5 && vw(W0).angefangen === 30 && vw(AB2).meldungen === 6 && vw(AB2).geschafft === 8, "Verlauf: Meldungen, Anlaeufe und im Ziel je Woche (ab 5 Meldungen)");
pruefe(vw(WMITTE).meldungen === null && vw(WMITTE).angefangen === null && vw(WMITTE).geschafft === null, "Verlauf: eine Woche mit 3 Meldungen ohne jede Zahl ('unter 5')");
pruefe(zw.verlauf.filter((x) => x.meldungen === 0).length === 101 && vw(tagVon(Date.parse(`${W0}T00:00:00Z`) - 7 * 86_400_000)).angefangen === 0,
  "Verlauf: Wochen ganz ohne Meldung stehen als 0");
pruefe(zw.baue.liste.map((b) => b.bau).join() === "0.9.0-aaaa,0.7.0-alt" && zw.baue.liste[0].meldungen === 8 && zw.meldungen === 14,
  "Spielversionen ueber zwei Jahre (5 + 3 = 8); die Woche vor den zwei Jahren zaehlt nicht");
pruefe(!JSON.stringify(zw).includes("0.1.0-weg") && lw0.andereFassungen === null, "nichts aus der Zeit vor den zwei Jahren");
pruefe((await bT.post("/api/zaehler", { wochen: 52 })).status === 400 && (await bT.post("/api/zaehler", { wochen: 104, tage: 7 })).status === 400
  && (await new Browser(lsT).post("/api/zaehler", { wochen: 104 })).status === 401, "nur 104 Wochen, nicht zugleich mit Tagen; nur angemeldet");
const t7 = (await bT.post("/api/zaehler", { tage: 7 })).daten;
pruefe(t7.einheit === "tag" && t7.level.find((l) => l.name === L0.name && l.teil === "allein").meldungen === null && t7.verlauf === undefined,
  "7 Tage bleiben Tagessummen: ohne die Wochensumme nur 3 Meldungen, also verborgen");
pruefe(await verboten(dienstDb, `SELECT * FROM ${ABG}.stat_level_woche`) && await verboten(fremdDb, `SELECT * FROM ${LS}.stat_level_wochen_summen('2000-01-03')`)
  && await verboten(fremdDb, `SELECT * FROM ${LS}.stat_verlauf_wochen('2000-01-03')`) && await verboten(abgleichDb, `SELECT * FROM ${LS}.stat_bau_wochen('2000-01-03')`),
  "die Wochensummen liest der Dienst nur ueber die Funktionen des Lesers, niemand sonst");

// Die Raeume im Treff: Tage aelter als 90 Tage in ihre Woche, Wochen nach zwei Jahren weg.
const TM = wocheVon(tagVon(jetzt - 100 * 86_400_000)), tm = (i) => tagVon(Date.parse(`${TM}T00:00:00Z`) + i * 86_400_000);
await db.abfrage(`DELETE FROM ${LS}.stat_treff`);
await db.abfrage(`INSERT INTO ${LS}.stat_treff VALUES ($1, 10, 4, 2), ($2, 10, 3, 1), ($2, 20, 1, 0), ($3, 10, 6, 5)`, [tm(0), tm(1), heute]);
await db.abfrage(`INSERT INTO ${LS}.stat_treff_woche VALUES ($1, 40, 30), ($2, 7, 3)`, [VOR, AB2]);
await lsT.treffVerdichten();
await lsT.treffVerdichten();
const tw = (await db.abfrage(`SELECT woche, geoeffnet, zuzweit FROM ${LS}.stat_treff_woche ORDER BY woche`)).rows;
const tRest = (await db.abfrage(`SELECT tag FROM ${LS}.stat_treff ORDER BY tag`)).rows.map((z) => z.tag);
pruefe(JSON.stringify(tw) === JSON.stringify([{ woche: AB2, geoeffnet: 7, zuzweit: 3 }, { woche: TM, geoeffnet: 8, zuzweit: 3 }]) && tRest.join() === heute,
  "Treff: die alten Tage (auch zwei Starts) in einer Woche (8 Raeume), zweimal verdichtet ohne Doppelzaehlen, die Woche vor zwei Jahren weg");
zr = await bT.post("/api/zaehler", { wochen: 104 });
const trw = zr.daten.treff.wochen, twm = trw.find((x) => x.woche === TM), tw0 = trw.find((x) => x.woche === W0);
pruefe(twm.geoeffnet === 8 && twm.zuzweit === null && tw0.geoeffnet === 6 && tw0.zuzweit === 5 && /^KW /.test(twm.kw) && zr.daten.treff.tage === undefined,
  "Treff je Woche: 8 geoeffnet sichtbar, 3 zu zweit 'unter 5'; die laufende Woche aus den Tagen");
pruefe(await verboten(fremdDb, `SELECT * FROM ${LS}.stat_treff_woche`) && await verboten(abgleichDb, `SELECT * FROM ${LS}.stat_treff_woche`),
  "die Raeume je Woche sieht nur der Leitstand");
await lsT.schliessen();
await new Promise((r) => nachbau.close(r));
}

abschnitt("22. Notschalter und Notfall-Sperre");
const lsAus = await starten({ aus: true });
r = await fetch(lsAus.adresse + "/gesund");
pruefe(r.status === 200 && (await r.json()).aus === true, "abgeschaltet: /gesund sagt es");
pruefe((await fetch(lsAus.adresse + "/")).status === 503 && (await new Browser(lsAus).post("/api/sitzung")).status === 503, "abgeschaltet: keine Seite, keine Schnittstelle");
await lsAus.schliessen();
const bn = new Browser(); await anmelden(bn, pk1);
const n = await allesSperren(dienstDb, { schema: LS, uhr });
pruefe(n.passkeys === 1 && n.sitzungen >= 1, "Notfall von der Kommandozeile: alle Passkeys gesperrt, alle Sitzungen beendet");
pruefe((await bn.post("/api/sitzung")).daten.angemeldet === false && (await anmelden(new Browser(), pk1)).status === 401, "danach geht nichts mehr");
s = await new Browser().post("/api/sitzung");
pruefe(s.daten.eingerichtet === false, "die Seite bietet wieder das Einrichten mit Code an");

// --- 23. Keine IPs, keine Geheimnisse -------------------------------------------------------------------
abschnitt("23. Was in den Tabellen steht");
let alles = "";
for (const t of ["zugang", "einrichtung", "sitzung", "sperre", "protokoll", "stat_tag", "aenderung", "profil_stand", "bestenliste_korrektur"]) alles += JSON.stringify((await db.abfrage(`SELECT * FROM ${LS}.${t}`)).rows);
pruefe(!/127\.0\.0\.1|::1|::ffff|localhost/.test(alles), "keine IP-Adresse in irgendeiner Tabelle des Leitstands");
pruefe(![b1.cookie, b1.schutz, b6.cookie, ZAEHLUNG, code1, code2].some((g) => g && alles.includes(g)), "kein Token, kein Code, kein Bearer im Klartext");
pruefe(!/user-agent|mozilla|chrome/i.test(alles), "keine Geraetedaten");

await ls.schliessen();
await abgleich.schliessen();
await ende();
console.log(`\nleitstand-pruefen: ${fehler ? `ROT (${fehler} von ${gut + fehler})` : `GRUEN (${gut} Pruefungen)`}${echt ? " - Postgres" : ""}`);
process.exit(fehler ? 1 : 0);
