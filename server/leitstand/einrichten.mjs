#!/usr/bin/env node
/**
 * DER LEITSTAND AUF DER KOMMANDOZEILE (ADR 0096).
 *
 *   node server/leitstand/einrichten.mjs migrieren
 *        Schema anlegen oder nachziehen, Rechte vergeben. Als BESITZER des Schemas
 *        (PGUSER=leitstand); im Betrieb ein eigener Compose-Dienst, der bei jedem Start
 *        einmal laeuft. Weitere Umgebung: LEITSTAND_DIENST_ROLLE (leitstand_dienst),
 *        LEITSTAND_ABGLEICH_ROLLE (Rolle des Abgleichs; ohne: keine Rechte fuer ihn),
 *        LEITSTAND_ABGLEICH_SCHEMA (public).
 *   node server/leitstand/einrichten.mjs code
 *        Ein Einrichtungscode fuer den ersten (oder einen neuen) Passkey: eine Stunde
 *        gueltig, einmal. Steht nur hier im Terminal; gespeichert wird der Hash.
 *   node server/leitstand/einrichten.mjs sperren --alle
 *        Notfall: alle Passkeys sperren, alle Sitzungen beenden. Danach mit "code" neu.
 *   node server/leitstand/einrichten.mjs status
 *        Passkeys und offene Sitzungen (ohne Geheimnisse).
 *
 * Im Betrieb:  docker compose exec leitstand node server/leitstand/einrichten.mjs code
 * Datenbank wie beim Dienst: PG*-Variablen mit LEITSTAND_DB_PASSWORT_DATEI, oder DATABASE_URL.
 */
import { postgres, wartenAuf, zielAusUmgebung } from "../datenbank.mjs";
import { allesSperren, codeErzeugen } from "./anmeldung.mjs";
import { schemaEinrichten } from "./schema.mjs";

const e = process.env;
const [befehl, zusatz] = process.argv.slice(2);
const schema = e.LEITSTAND_SCHEMA ?? "leitstand";
const ziel = zielAusUmgebung({ ...e, ABGLEICH_DB_PASSWORT_DATEI: e.LEITSTAND_DB_PASSWORT_DATEI });
if (!["migrieren", "code", "sperren", "status"].includes(befehl ?? "")) {
  console.error("Befehle: migrieren | code | sperren --alle | status");
  process.exit(2);
}
if (ziel === null) { console.error("Keine Datenbank: PGHOST (mit LEITSTAND_DB_PASSWORT_DATEI) oder DATABASE_URL setzen."); process.exit(2); }
const db = await postgres(ziel, { verbindungen: 1 });
try {
  if (!(await wartenAuf(db, { hoechstens: 5000 }))) process.exit(1);
  if (befehl === "migrieren") {
    await schemaEinrichten(db, { schema, abgleich: e.LEITSTAND_ABGLEICH_SCHEMA ?? "public",
      dienstRolle: e.LEITSTAND_DIENST_ROLLE ?? "leitstand_dienst", abgleichRolle: e.LEITSTAND_ABGLEICH_ROLLE || null });
    console.log(`Schema ${schema} ist auf dem neuesten Stand.`);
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
