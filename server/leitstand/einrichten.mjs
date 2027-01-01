#!/usr/bin/env node
/**
 * DER LEITSTAND AUF DER KOMMANDOZEILE (ADR 0096).
 *
 *   node server/leitstand/einrichten.mjs migrieren
 *        Schema anlegen oder nachziehen, Rechte vergeben. Als BESITZER des Schemas
 *        (PGUSER=leitstand); im Betrieb ein eigener Compose-Dienst, der bei jedem Start
 *        einmal laeuft. Weitere Umgebung: LEITSTAND_DIENST_ROLLE (leitstand_dienst),
 *        LEITSTAND_ABGLEICH_ROLLE (Rolle des Abgleichs; ohne: keine Rechte fuer ihn),
 *        LEITSTAND_ABGLEICH_SCHEMA (public), LEITSTAND_LESER_ROLLE (leitstand_leser) und
 *        LEITSTAND_LOESCHER_ROLLE (leitstand_loescher), LEITSTAND_KORREKTOR_ROLLE
 *        (leitstand_korrektor, Stufe 2): NOLOGIN-Rollen, denen die Funktionen gehoeren,
 *        die Tabellen des Abgleichs lesen, das Protokoll leeren oder die Bestenliste
 *        korrigieren, LEITSTAND_MODERATOR_ROLLE (leitstand_moderator, ADR 0101) fuer die
 *        Moderation des Markts. Der Besitzer muss Mitglied aller vier sein (Plan, Abschnitt
 *        Betrieb). Fehlt eine, bricht die Migration ab und nennt die SQL-Zeilen zum Anlegen.
 *        LEITSTAND_ABGLEICH_ROLLE braucht es ab Stufe 2 auch, damit der Abgleich die
 *        Eingriffe zum Geraet bringt (Teil "betreiber").
 *   node server/leitstand/einrichten.mjs code
 *        Ein Einrichtungscode fuer den ersten (oder einen neuen) Passkey: eine Stunde
 *        gueltig, einmal. Steht nur hier im Terminal; gespeichert wird der Hash. Hebt
 *        jede Einrichtungssperre auf (zu viele falsche Codes von einer IP).
 *   node server/leitstand/einrichten.mjs entsperren
 *        Hebt die Bremse der Anmeldung (nach Fehlschlaegen) und jede Einrichtungssperre auf.
 *   node server/leitstand/einrichten.mjs sperren --alle
 *        Notfall: alle Passkeys sperren, alle Sitzungen beenden. Danach mit "code" neu.
 *   node server/leitstand/einrichten.mjs status
 *        Passkeys und offene Sitzungen (ohne Geheimnisse).
 *   node server/leitstand/einrichten.mjs schluessel <datei> [nummer]
 *        Ein neuer Schluessel fuer die Signatur der Betreibernamen (ECDSA P-256, Stufe 2):
 *        der private Teil in <datei> (nur fuer den Besitzer lesbar, nie ueberschrieben),
 *        der oeffentliche Teil hier im Terminal als eine Zeile JSON - sie kommt als
 *        Repository-Variable BETREIBER_SCHLUESSEL in den Bau des Spiels (images.yml, ADR 0103).
 *        Der Dienst liest die Datei aus LEITSTAND_SIGNATUR_DATEI und signiert beim Start alle
 *        geltenden Namen nach. Braucht keine Datenbank.
 *
 * Im Betrieb:  docker compose exec leitstand node server/leitstand/einrichten.mjs code
 * Datenbank wie beim Dienst: PG*-Variablen mit LEITSTAND_DB_PASSWORT_DATEI, oder DATABASE_URL.
 */
import { postgres, wartenAuf, zielAusUmgebung } from "../datenbank.mjs";
import { allesSperren, codeErzeugen, entsperren } from "./anmeldung.mjs";
import { abgeschirmt } from "./gemeinsam.mjs";
import { istName, schemaEinrichten } from "./schema.mjs";
import { schluesselErzeugen } from "./signatur.mjs";

const e = process.env;
const [befehl, zusatz, nummer] = process.argv.slice(2);
if (befehl === "schluessel") {
  if (!zusatz) { console.error("Wohin? node server/leitstand/einrichten.mjs schluessel <datei> [nummer]"); process.exit(2); }
  try {
    const oeffentlich = await schluesselErzeugen(zusatz, Number(nummer ?? 1));
    // Genau eine Zeile JSON: so kommt sie als Repository-Variable BETREIBER_SCHLUESSEL in den Bau des Spiels (ADR 0103).
    const json = JSON.stringify({ [oeffentlich.nummer]: { x: oeffentlich.x, y: oeffentlich.y } });
    console.log(`Privater Schluessel in ${zusatz} (nur fuer den Besitzer lesbar).\n\nOeffentlicher Schluessel fuer die Repository-Variable BETREIBER_SCHLUESSEL:\n\n${json}\n`);
    process.exit(0);
  } catch (f) { console.error(f instanceof Error ? f.message : String(f)); process.exit(1); }
}
const schema = e.LEITSTAND_SCHEMA ?? "leitstand";
if (!istName(schema)) { console.error(`LEITSTAND_SCHEMA ist kein gueltiger Name: ${schema}`); process.exit(2); }
const ziel = zielAusUmgebung({ ...e, ABGLEICH_DB_PASSWORT_DATEI: e.LEITSTAND_DB_PASSWORT_DATEI });
if (!["migrieren", "code", "entsperren", "sperren", "status"].includes(befehl ?? "")) {
  console.error("Befehle: migrieren | code | entsperren | sperren --alle | status | schluessel <datei> [nummer]");
  process.exit(2);
}
if (ziel === null) { console.error("Keine Datenbank: PGHOST (mit LEITSTAND_DB_PASSWORT_DATEI) oder DATABASE_URL setzen."); process.exit(2); }
const roh = await postgres(ziel, { verbindungen: 1 });
// Wie der Dienst: fester search_path, keine Zeilenrichtlinien (gemeinsam.mjs).
const db = abgeschirmt(roh);
try {
  if (!(await wartenAuf(db, { hoechstens: 5000 }))) process.exit(1);
  if (befehl === "migrieren") {
    await schemaEinrichten(db, { schema, abgleich: e.LEITSTAND_ABGLEICH_SCHEMA ?? "public",
      dienstRolle: e.LEITSTAND_DIENST_ROLLE ?? "leitstand_dienst", abgleichRolle: e.LEITSTAND_ABGLEICH_ROLLE || null,
      leserRolle: e.LEITSTAND_LESER_ROLLE ?? "leitstand_leser", loescherRolle: e.LEITSTAND_LOESCHER_ROLLE ?? "leitstand_loescher",
      korrektorRolle: e.LEITSTAND_KORREKTOR_ROLLE ?? "leitstand_korrektor", moderatorRolle: e.LEITSTAND_MODERATOR_ROLLE ?? "leitstand_moderator" });
    if (!e.LEITSTAND_ABGLEICH_ROLLE) console.log("Hinweis: ohne LEITSTAND_ABGLEICH_ROLLE erreichen Eingriffe die Geraete nicht (Teil \"betreiber\").");
    console.log(`Schema ${schema} ist auf dem neuesten Stand.`);
  } else if (befehl === "entsperren") {
    const r = await entsperren(db, { schema });
    console.log(`Entsperrt: Anmeldung ${r.anmeldung ? "war gebremst, jetzt frei" : "war nicht gebremst"}; Einrichten frei.`);
  } else if (befehl === "code") {
    const code = await codeErzeugen(db, { schema });
    console.log(`\nEinrichtungscode (eine Stunde gültig, einmal):\n\n    ${code}\n\nAuf der Seite des Leitstands unter „Einrichten“ eingeben.\n`);
  } else if (befehl === "sperren") {
    if (zusatz !== "--alle") { console.error("Nur mit --alle: sperrt jeden Passkey und beendet jede Sitzung."); process.exit(2); }
    const r = await allesSperren(db, { schema });
    console.log(`Gesperrt: ${r.passkeys} Passkey(s), beendet: ${r.sitzungen} Sitzung(en). Neu einrichten mit "code".`);
  } else {
    const p = (await db.abfrage(`SELECT id, bezeichnung, angelegt, zuletzt, gesperrt FROM ${schema}.zugang ORDER BY id`)).rows;
    const s = (await db.abfrage(`SELECT count(*)::int AS n FROM ${schema}.sitzung`)).rows[0].n;
    const t = (ms) => (ms ? new Date(Number(ms)).toISOString().slice(0, 16).replace("T", " ") : "-");
    for (const z of p) console.log(`${String(z.id).padStart(3)}  ${z.gesperrt ? "gesperrt" : "aktiv   "}  ${z.bezeichnung.padEnd(24)} angelegt ${t(z.angelegt)}  zuletzt ${t(z.zuletzt)}`);
    console.log(`${p.length} Passkey(s), ${s} Sitzung(en)`);
  }
} finally { await db.schliessen(); }
