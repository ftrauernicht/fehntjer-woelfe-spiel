#!/usr/bin/env node
/**
 * DIE MIGRATION DES ABGLEICHS MIT EIGENER BESITZERROLLE (ADR 0096, Befund H1).
 *
 *   node server/abgleich-einrichten.mjs migrieren
 *
 * Laeuft als BESITZER der Tabellen des Abgleichs (etwa PGUSER=abgleich_besitzer), im
 * Betrieb als eigener Compose-Dienst vor Abgleich und Pruefer, mit demselben Image wie
 * der Abgleich. Zieht die Migrationen nach, gibt den Laufzeitrollen nur Datenrechte
 * (datenbank.mjs: ABGLEICH_RECHTE), dem Leser des Leitstands seine Spalten und dem
 * Korrektor (Stufe 2) Status und Werte der Bestenliste, dem Moderator (ADR 0101) die Spalten
 * der Moderation am Markt. Bricht
 * ab, wenn eine Laufzeitrolle danach noch umbauen koennte (Besitz, CREATE im Schema,
 * Superuser).
 *
 * Umgebung:
 *   PGHOST, PGPORT, PGDATABASE, PGUSER   die Datenbank, PGUSER ist der Besitzer
 *   ABGLEICH_DB_PASSWORT_DATEI           Datei mit dessen Passwort (Docker-Secret)
 *   DATABASE_URL                         statt der PG*-Variablen
 *   ABGLEICH_DIENST_ROLLEN               Laufzeitrollen, mit Komma: "abgleich" (und die des
 *                                        Pruefers, falls er eine eigene hat). Pflicht.
 *   ABGLEICH_LEITSTAND_LESER             Leserolle des Leitstands, Vorgabe leitstand_leser
 *   ABGLEICH_LEITSTAND_KORREKTOR         Rolle des Leitstands fuer Korrekturen der Bestenliste
 *                                        (Stufe 2), Vorgabe leitstand_korrektor
 *   ABGLEICH_LEITSTAND_MODERATOR         Rolle des Leitstands fuer die Moderation des Markts
 *                                        (ADR 0101), Vorgabe leitstand_moderator. Fehlt sie: nur eine
 *                                        Warnung, die Migration des Abgleichs gelingt trotzdem.
 *
 * Ohne diesen Lauf bleibt alles wie bisher: Der Abgleich migriert beim Start selbst.
 */
import { abgleichMigrieren, postgres, wartenAuf, zielAusUmgebung } from "./datenbank.mjs";

const e = process.env;
if (process.argv[2] !== "migrieren") { console.error("Befehl: migrieren"); process.exit(2); }
const rollen = String(e.ABGLEICH_DIENST_ROLLEN ?? "").split(",").map((t) => t.trim()).filter(Boolean);
if (!rollen.length) { console.error("ABGLEICH_DIENST_ROLLEN fehlt (etwa \"abgleich\")."); process.exit(2); }
const ziel = zielAusUmgebung(e);
if (ziel === null) { console.error("Keine Datenbank: PGHOST (mit ABGLEICH_DB_PASSWORT_DATEI) oder DATABASE_URL setzen."); process.exit(2); }
const db = await postgres(ziel, { verbindungen: 1 });
try {
  if (!(await wartenAuf(db, { hoechstens: 5000 }))) process.exit(1);
  const r = await abgleichMigrieren(db, { dienstRollen: rollen, leser: e.ABGLEICH_LEITSTAND_LESER || "leitstand_leser",
    korrektor: e.ABGLEICH_LEITSTAND_KORREKTOR || "leitstand_korrektor", moderator: e.ABGLEICH_LEITSTAND_MODERATOR || "leitstand_moderator" });
  console.log(`Abgleich migriert. Datenrechte: ${r.dienst.join(", ")}; Rollen des Leitstands: ${r.leser.join(", ") || "keine (Rollen fehlen)"}.`);
  for (const h of r.hinweise) console.log(`Hinweis: ${h}`);
} catch (f) {
  console.error(`Migration abgebrochen: ${f.message}`);
  process.exitCode = 1;
} finally { await db.schliessen(); }
