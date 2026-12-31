/**
 * DAS SCHEMA DES LEITSTANDS (ADR 0096).
 *
 * Eigenes Schema mit eigener Besitzerrolle, getrennt von den Tabellen des
 * Abgleichs: Ein Fehler im oeffentlich erreichbaren Abgleich soll keinen Passkey
 * eintragen, keine Sitzung faelschen und kein Protokoll aendern koennen.
 *
 * Ausgefuehrt wird `schemaEinrichten` von der BESITZERROLLE in einem eigenen,
 * kurzen Lauf (server/leitstand/einrichten.mjs migrieren). Der laufende Dienst
 * meldet sich mit einer schwaecheren Rolle an und bekommt hier seine Rechte:
 * auf das Protokoll nur INSERT und SELECT. Loeschen geht nur ueber zwei
 * Funktionen mit SECURITY DEFINER, die selbst entscheiden, was weg darf.
 *
 * Wie in datenbank.mjs: Migrationen mit Nummer, nie eine bestehende aendern,
 * unter einer Sperre. Zeiten sind Millisekunden (bigint).
 */

const NAME = /^[a-z_][a-z0-9_]{0,62}$/;
export const istName = (n) => typeof n === "string" && NAME.test(n);

/** So lange bleibt ein Protokolleintrag (Entscheidung des Betreibers, 31.12.2026). */
export const PROTOKOLL_TAGE = 400;

/**
 * Die Migrationen. `S` ist das Schema des Leitstands, `A` das der Tabellen des
 * Abgleichs (im Betrieb "public"). Beide sind gepruefte Namen.
 */
const MIGRATIONEN = [
  (S, A) => `
   CREATE TABLE ${S}.zugang (
     id            serial PRIMARY KEY,
     credential_id text   NOT NULL UNIQUE,     -- base64url, wie der Browser es nennt
     schluessel    text   NOT NULL,            -- oeffentlicher Schluessel (COSE), base64url
     zaehler       bigint NOT NULL DEFAULT 0,  -- Signaturzaehler; synchronisierte Passkeys melden 0
     transporte    text   NOT NULL DEFAULT '',
     bezeichnung   text   NOT NULL,            -- vom Betreiber vergeben, etwa "Handy"
     angelegt      bigint NOT NULL,
     zuletzt       bigint,
     gesperrt      bigint
   );
   CREATE TABLE ${S}.einrichtung (
     code_hash  text   PRIMARY KEY,           -- nur der Hash des Einrichtungscodes
     ablauf     bigint NOT NULL,
     verbraucht bigint
   );
   CREATE TABLE ${S}.sitzung (
     token_hash    text   PRIMARY KEY,        -- nie das Token selbst
     zugang        int    NOT NULL REFERENCES ${S}.zugang (id),
     angelegt      bigint NOT NULL,
     letzte_aktion bigint NOT NULL,
     bestaetigt    bigint NOT NULL            -- letzte Bestaetigung mit dem Passkey
   );
   CREATE TABLE ${S}.sperre (
     wer          text   PRIMARY KEY,         -- "alle" (Anmeldung) oder "einrichtung"; nie eine IP
     fehlversuche int    NOT NULL,
     fenster_ab   bigint NOT NULL,
     gesperrt_bis bigint
   );
   CREATE TABLE ${S}.protokoll (
     nr       bigserial PRIMARY KEY,
     zeit     bigint NOT NULL,
     zugang   int,                            -- welcher Passkey; leer: von aussen oder Kommandozeile
     aktion   text   NOT NULL,
     ziel_art text,                           -- profil | passkey | ... ; profil-geloescht nach dem Leeren
     ziel     text,
     vorher   jsonb,
     nachher  jsonb,
     grund    text,
     bezug    bigint,                         -- welcher Eintrag zurueckgenommen wurde (Stufe 2)
     ergebnis text   NOT NULL DEFAULT 'ok'    -- ok | abgelehnt
   );
   CREATE INDEX protokoll_zeit ON ${S}.protokoll (zeit);
   CREATE INDEX protokoll_ziel ON ${S}.protokoll (ziel_art, ziel);
   CREATE TABLE ${S}.stat_tag (
     tag        text   NOT NULL,              -- JJJJ-MM-TT
     art        text   NOT NULL,
     schluessel text   NOT NULL,
     wert       bigint NOT NULL,
     PRIMARY KEY (tag, art, schluessel)
   );
   CREATE FUNCTION ${S}.protokoll_aufraeumen() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $f$
     DECLARE n integer;
     BEGIN
       DELETE FROM ${S}.protokoll
        WHERE zeit < (extract(epoch FROM clock_timestamp()) * 1000)::bigint - ${PROTOKOLL_TAGE}::bigint * 86400000;
       GET DIAGNOSTICS n = ROW_COUNT;
       RETURN n;
     END $f$;
   CREATE FUNCTION ${S}.protokoll_geloeschte() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $f$
     DECLARE n integer;
     BEGIN
       UPDATE ${S}.protokoll SET ziel_art = 'profil-geloescht', ziel = NULL, vorher = NULL, nachher = NULL
        WHERE ziel_art = 'profil' AND NOT EXISTS (SELECT 1 FROM ${A}.abgleich_profil p WHERE p.id = protokoll.ziel);
       GET DIAGNOSTICS n = ROW_COUNT;
       RETURN n;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.protokoll_aufraeumen() FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.protokoll_geloeschte() FROM PUBLIC;`,
];

export const LS_MIGRATIONEN_ZAHL = MIGRATIONEN.length;
const SPERRE = 52_0096;

/**
 * Legt das Schema an oder bringt es auf den neuesten Stand und vergibt die
 * Rechte (bei jedem Lauf, wiederholbar). Muss als Besitzer laufen.
 *
 *   schema        "leitstand"
 *   abgleich      Schema der Tabellen des Abgleichs ("public")
 *   dienstRolle   Rolle des laufenden Leitstands ("leitstand_dienst"); null: keine Rechte vergeben
 *   abgleichRolle Rolle des Abgleichs: darf nur protokoll_geloeschte() aufrufen; null: keine
 */
export async function schemaEinrichten(db, { schema = "leitstand", abgleich = "public", dienstRolle = "leitstand_dienst", abgleichRolle = null } = {}) {
  for (const n of [schema, abgleich, dienstRolle, abgleichRolle]) if (n !== null && !istName(n)) throw new Error(`Kein gueltiger Name: ${n}`);
  const S = schema, A = abgleich;
  await db.transaktion(async (q) => {
    await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
    await q(`CREATE SCHEMA IF NOT EXISTS ${S}`);
    await q(`CREATE TABLE IF NOT EXISTS ${S}.migration (nr integer PRIMARY KEY, zeit bigint NOT NULL)`);
    const { rows } = await q(`SELECT coalesce(max(nr), 0) AS nr FROM ${S}.migration`);
    for (let nr = Number(rows[0].nr) + 1; nr <= MIGRATIONEN.length; nr++) {
      // Wie in datenbank.mjs nach ";" am Zeilenende zerlegen, aber nicht innerhalb einer Funktion ($f$ ... $f$).
      for (const teil of teileAus(MIGRATIONEN[nr - 1](S, A))) await q(teil);
      await q(`INSERT INTO ${S}.migration (nr, zeit) VALUES ($1, $2)`, [nr, Date.now()]);
    }
    if (dienstRolle) {
      const D = dienstRolle;
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${D}`);
      await q(`GRANT SELECT ON ${S}.migration TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${S}.zugang, ${S}.einrichtung, ${S}.sitzung, ${S}.sperre, ${S}.stat_tag TO ${D}`);
      // Das Protokoll nur fortschreiben, nie aendern oder loeschen.
      await q(`REVOKE UPDATE, DELETE, TRUNCATE ON ${S}.protokoll FROM ${D}`);
      await q(`GRANT SELECT, INSERT ON ${S}.protokoll TO ${D}`);
      await q(`GRANT USAGE ON SEQUENCE ${S}.zugang_id_seq, ${S}.protokoll_nr_seq TO ${D}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.protokoll_aufraeumen(), ${S}.protokoll_geloeschte() TO ${D}`);
    }
    if (abgleichRolle) {
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${abgleichRolle}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.protokoll_geloeschte() TO ${abgleichRolle}`);
    }
  });
}

function teileAus(sql) {
  const teile = [];
  let rest = sql;
  while (rest.trim()) {
    const f = rest.indexOf("$f$");
    const ende = rest.search(/;\s*(?:\n|$)/);
    if (f >= 0 && (ende < 0 || f < ende)) {
      // Bis zum zweiten $f$ und dem ";" danach gehoert alles zur Funktion.
      const zu = rest.indexOf("$f$", f + 3);
      const schluss = rest.indexOf(";", zu);
      teile.push(rest.slice(0, schluss).trim());
      rest = rest.slice(schluss + 1);
    } else if (ende >= 0) {
      teile.push(rest.slice(0, ende).trim());
      rest = rest.slice(ende).replace(/^;\s*/, "");
    } else { teile.push(rest.trim()); rest = ""; }
  }
  return teile.filter(Boolean);
}

/** Wie weit ist das Schema? 0: gibt es nicht (oder keine Rechte darauf). */
export async function schemaStand(db, schema = "leitstand") {
  try {
    return Number((await db.abfrage(`SELECT coalesce(max(nr), 0) AS nr FROM ${schema}.migration`)).rows[0].nr);
  } catch { return 0; }
}
