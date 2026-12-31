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
 * NIE MIT LEITSTAND-RECHTEN AUF TABELLEN DES ABGLEICHS (Befund H1): Wer eine Tabelle
 * besitzt, kann ihr eine Zeilenrichtlinie mit eigener Funktion geben oder sie gegen
 * eine Sicht tauschen - die Funktion laeuft dann mit den Rechten dessen, der liest.
 * Darum liest weder der Dienst noch der Besitzer des Leitstands die Tabellen des
 * Abgleichs selbst. Das tun nur Funktionen, die der Rolle LESER gehoeren (NOLOGIN):
 * Sie darf genau die angezeigten Spalten lesen und sonst nichts - laeuft dort
 * fremder Code, kann er nichts, was der Abgleich nicht ohnehin kann. Die Funktion,
 * die Protokolleintraege geloeschter Profile leert, gehoert der Rolle LOESCHER
 * (NOLOGIN): nur diese vier Spalten des Protokolls, und welche Profile es noch gibt,
 * erfaehrt sie ueber eine Funktion des Lesers. Jede Funktion hat einen festen
 * search_path und row_security=off (eine fremde Richtlinie laesst sie scheitern).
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
  // 2: Lesen aus dem Abgleich nur ueber Funktionen des Lesers; Protokoll leeren ohne
  // eigenen Zugriff auf den Abgleich (Befund H1). Eigentuemer setzt schemaEinrichten.
  (S, A) => `
   CREATE FUNCTION ${S}.abgleich_profile(ids text[] DEFAULT NULL) RETURNS TABLE (id text, stand text, abgleich bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT p.id, p.stand, p.abgleich FROM ${A}.abgleich_profil p WHERE ids IS NULL OR p.id = ANY (ids);
     END $f$;
   CREATE FUNCTION ${S}.abgleich_zaehlung(ab_tag bigint, ab_woche bigint, ab_monat bigint) RETURNS TABLE (tag integer, woche integer, monat integer, gesamt integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT count(*) FILTER (WHERE p.abgleich >= ab_tag)::integer, count(*) FILTER (WHERE p.abgleich >= ab_woche)::integer,
                           count(*) FILTER (WHERE p.abgleich >= ab_monat)::integer, count(*)::integer FROM ${A}.abgleich_profil p;
     END $f$;
   CREATE FUNCTION ${S}.profile_vorhanden(ids text[]) RETURNS text[]
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN ARRAY(SELECT p.id FROM ${A}.abgleich_profil p WHERE p.id = ANY (ids));
     END $f$;
   CREATE FUNCTION ${S}.bestenliste_laeufe(lv text, kat text) RETURNS TABLE (nr bigint, profil text, status text, grund text, rang smallint,
       baelle integer, zeit_ms integer, vorab_rang smallint, vorab_baelle integer, vorab_zeit_ms integer, eingereicht bigint, kennung text,
       spieler_nr smallint, gast boolean, level_summe text)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT b.nr, b.profil, b.status, b.grund, b.rang, b.baelle, b.zeit_ms, b.vorab_rang, b.vorab_baelle, b.vorab_zeit_ms,
           b.eingereicht, b.kennung, b.spieler_nr, b.gast, b.level_summe
         FROM ${A}.bestenliste_lauf b WHERE b.level = lv AND b.kategorie = kat
         ORDER BY (b.status = 'eingetragen') DESC, coalesce(b.rang, b.vorab_rang) DESC NULLS LAST, coalesce(b.baelle, b.vorab_baelle) DESC NULLS LAST,
           coalesce(b.zeit_ms, b.vorab_zeit_ms) ASC NULLS LAST, b.eingereicht ASC LIMIT 200;
     END $f$;
   CREATE FUNCTION ${S}.fehler_berichte() RETURNS TABLE (schluessel text, anzahl integer, erstes bigint, letztes bigint, beispiel text, browser text, zeichner text)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT f.schluessel, f.anzahl, f.erstes, f.letztes, f.beispiel, f.browser, f.zeichner
         FROM ${A}.fehler_bericht f ORDER BY f.letztes DESC LIMIT 500;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.protokoll_geloeschte() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE da text[]; n integer;
     BEGIN
       da := ${S}.profile_vorhanden(ARRAY(SELECT DISTINCT p.ziel FROM ${S}.protokoll p WHERE p.ziel_art = 'profil' AND p.ziel IS NOT NULL));
       UPDATE ${S}.protokoll SET ziel_art = 'profil-geloescht', ziel = NULL, vorher = NULL, nachher = NULL
        WHERE ziel_art = 'profil' AND ziel IS NOT NULL AND NOT (ziel = ANY (da));
       GET DIAGNOSTICS n = ROW_COUNT;
       RETURN n;
     END $f$;
   ALTER FUNCTION ${S}.protokoll_aufraeumen() SET row_security = off;
   REVOKE ALL ON FUNCTION ${S}.abgleich_profile(text[]) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.abgleich_zaehlung(bigint, bigint, bigint) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.profile_vorhanden(text[]) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.bestenliste_laeufe(text, text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.fehler_berichte() FROM PUBLIC;`,
];

/** Die Funktionen, die Tabellen des Abgleichs lesen: sie gehoeren dem Leser. */
const LESER_FUNKTIONEN = ["abgleich_profile(text[])", "abgleich_zaehlung(bigint, bigint, bigint)", "profile_vorhanden(text[])",
  "bestenliste_laeufe(text, text)", "fehler_berichte()"];
/** Was der laufende Dienst davon aufrufen darf (profile_vorhanden braucht nur der Loescher). */
const DIENST_LESEN = LESER_FUNKTIONEN.filter((f) => !f.startsWith("profile_vorhanden"));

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
 *   leserRolle    NOLOGIN-Rolle, der die Lesefunktionen gehoeren ("leitstand_leser"). Der Besitzer
 *                 muss Mitglied sein (GRANT leitstand_leser TO leitstand), sonst kann er ihr die
 *                 Funktionen nicht uebergeben. null (nur Entwicklung): sie bleiben beim Besitzer.
 *   loescherRolle NOLOGIN-Rolle fuer protokoll_geloeschte() ("leitstand_loescher"), ebenso.
 */
export async function schemaEinrichten(db, { schema = "leitstand", abgleich = "public", dienstRolle = "leitstand_dienst", abgleichRolle = null,
  leserRolle = null, loescherRolle = null } = {}) {
  for (const n of [schema, abgleich, dienstRolle, abgleichRolle, leserRolle, loescherRolle]) if (n !== null && !istName(n)) throw new Error(`Kein gueltiger Name: ${n}`);
  const S = schema, A = abgleich;
  await db.transaktion(async (q) => {
    // Auch die Migration nur mit festem Pfad und ohne Zeilenrichtlinien (wie gemeinsam.mjs: abgeschirmt).
    await q("SELECT set_config('search_path', 'pg_catalog, pg_temp', true), set_config('row_security', 'off', true)");
    await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
    await q(`CREATE SCHEMA IF NOT EXISTS ${S}`);
    await q(`CREATE TABLE IF NOT EXISTS ${S}.migration (nr integer PRIMARY KEY, zeit bigint NOT NULL)`);
    const { rows } = await q(`SELECT coalesce(max(nr), 0) AS nr FROM ${S}.migration`);
    for (let nr = Number(rows[0].nr) + 1; nr <= MIGRATIONEN.length; nr++) {
      // Wie in datenbank.mjs nach ";" am Zeilenende zerlegen, aber nicht innerhalb einer Funktion ($f$ ... $f$).
      for (const teil of teileAus(MIGRATIONEN[nr - 1](S, A))) await q(teil);
      await q(`INSERT INTO ${S}.migration (nr, zeit) VALUES ($1, $2)`, [nr, Date.now()]);
    }
    // Eine Funktion einer anderen Rolle uebergeben: Die neue Rolle braucht dafuer kurz CREATE im
    // Schema - nur innerhalb dieser Transaktion, danach wieder weg.
    const uebergeben = async (rolle, funktionen) => {
      await q(`GRANT CREATE ON SCHEMA ${S} TO ${rolle}`);
      for (const f of funktionen) await q(`ALTER FUNCTION ${S}.${f} OWNER TO ${rolle}`);
      await q(`REVOKE CREATE ON SCHEMA ${S} FROM ${rolle}`);
    };
    if (leserRolle) await uebergeben(leserRolle, LESER_FUNKTIONEN);
    if (loescherRolle) {
      await uebergeben(loescherRolle, ["protokoll_geloeschte()"]);
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${loescherRolle}`);
      await q(`REVOKE ALL ON ${S}.protokoll FROM ${loescherRolle}`);
      await q(`GRANT SELECT (ziel_art, ziel, vorher, nachher), UPDATE (ziel_art, ziel, vorher, nachher) ON ${S}.protokoll TO ${loescherRolle}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.profile_vorhanden(text[]) TO ${loescherRolle}`);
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
      await q(`GRANT EXECUTE ON FUNCTION ${S}.protokoll_aufraeumen(), ${S}.protokoll_geloeschte(), ${DIENST_LESEN.map((f) => `${S}.${f}`).join(", ")} TO ${D}`);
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
