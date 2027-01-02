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
 * unter einer Sperre; seit Stufe 3 daneben Migrationen mit Namen (TEIL_MIGRATIONEN).
 * Zeiten sind Millisekunden (bigint).
 */

const NAME = /^[a-z_][a-z0-9_]{0,62}$/;
export const istName = (n) => typeof n === "string" && NAME.test(n);

/** So lange bleibt ein Protokolleintrag (Entscheidung des Betreibers, 31.12.2026). */
export const PROTOKOLL_TAGE = 400;

/**
 * Die ISO-Woche (UTC) eines Tages JJJJ-MM-TT als SQL, benannt nach ihrem Montag - wie `wocheVon` in
 * src/logik/statistik.ts und WOCHE_SQL in server/statistik.mjs. Nur Funktionen aus pg_catalog.
 */
export const WOCHE_SQL = (spalte) => `to_char(${spalte}::date - (extract(isodow FROM ${spalte}::date)::integer - 1), 'YYYY-MM-DD')`;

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
  // 3: Eingriffe (Stufe 2). Was der Betreiber an einem Profil aendert, steht als Zeile in
  // aenderung (aktiv oder beendet, nie geloescht, solange es zurueckgenommen werden kann);
  // daraus baut der Abgleich den Teil "betreiber". profil_stand zaehlt je Profil die
  // Aenderungen (nr) und was das Geraet schon hat (zugestellt_*, schreibt der Abgleich).
  // Korrekturen der Bestenliste mit Grund und den Werten vorher und nachher. Die Bestenliste
  // selbst aendert nur der KORREKTOR (NOLOGIN) ueber lauf_setzen; dem Loescher gehoert weiter
  // protokoll_geloeschte, das jetzt auch die Aenderungen geloeschter Profile entfernt.
  // Wiederholbar geschrieben (IF NOT EXISTS, OR REPLACE).
  (S, A) => `
   CREATE TABLE IF NOT EXISTS ${S}.aenderung (
     nr                bigserial PRIMARY KEY,
     profil            text    NOT NULL,
     art               text    NOT NULL,        -- punkte | name | level | frei
     inhalt            jsonb   NOT NULL,
     signatur          text,                    -- Name: ECDSA P-256 ueber signaturText (logik/betreiber.ts)
     zeit              bigint  NOT NULL,
     zugang            int,                     -- welcher Passkey
     aktiv             boolean NOT NULL DEFAULT true,
     ersetzt           bigint,                  -- welche fruehere Zeile sie abgeloest hat
     protokoll         bigint,                  -- der Eintrag, der sie angelegt hat
     beendet           bigint,                  -- wann sie (zuletzt) beendet wurde
     beendet_protokoll bigint
   );
   CREATE INDEX IF NOT EXISTS aenderung_profil ON ${S}.aenderung (profil, aktiv);
   CREATE TABLE IF NOT EXISTS ${S}.profil_stand (
     profil          text   PRIMARY KEY,
     nr              bigint NOT NULL,           -- steigt mit jeder Aenderung und Ruecknahme
     geaendert       bigint NOT NULL,
     zugestellt_nr   bigint,                    -- schreibt der Abgleich: diese nr hat das Geraet
     zugestellt_zeit bigint
   );
   CREATE TABLE IF NOT EXISTS ${S}.bestenliste_korrektur (
     nr        bigserial PRIMARY KEY,
     kennung   text    NOT NULL,                -- je Lauf (bei zweien: beide Zeilen)
     art       text    NOT NULL,                -- ungueltig | geloescht | geaendert
     grund     text    NOT NULL,
     vorher    jsonb   NOT NULL,                -- je Zeile: nr, status, rang, baelle, zeit_ms, korrigiert
     nachher   jsonb   NOT NULL,
     zeit      bigint  NOT NULL,
     zugang    int,
     aktiv     boolean NOT NULL DEFAULT true,
     protokoll bigint
   );
   CREATE INDEX IF NOT EXISTS korrektur_kennung ON ${S}.bestenliste_korrektur (kennung);
   -- einmal: gegen doppeltes Absenden (eine Kennung je Absenden aus der Seite)
   ALTER TABLE ${S}.protokoll ADD COLUMN IF NOT EXISTS einmal text;
   CREATE UNIQUE INDEX IF NOT EXISTS protokoll_einmal ON ${S}.protokoll (einmal);
   CREATE OR REPLACE FUNCTION ${S}.bestenliste_eintraege(lv text, kat text) RETURNS TABLE (nr bigint, profil text, status text, grund text, rang smallint,
       baelle integer, zeit_ms integer, vorab_rang smallint, vorab_baelle integer, vorab_zeit_ms integer, eingereicht bigint, kennung text,
       spieler_nr smallint, gast boolean, level_summe text, korrigiert boolean)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT b.nr, b.profil, b.status, b.grund, b.rang, b.baelle, b.zeit_ms, b.vorab_rang, b.vorab_baelle, b.vorab_zeit_ms,
           b.eingereicht, b.kennung, b.spieler_nr, b.gast, b.level_summe, b.korrigiert
         FROM ${A}.bestenliste_lauf b WHERE b.level = lv AND b.kategorie = kat
         ORDER BY (b.status = 'eingetragen') DESC, coalesce(b.rang, b.vorab_rang) DESC NULLS LAST, coalesce(b.baelle, b.vorab_baelle) DESC NULLS LAST,
           coalesce(b.zeit_ms, b.vorab_zeit_ms) ASC NULLS LAST, b.eingereicht ASC LIMIT 200;
     END $f$;
   -- Alle Zeilen desselben Laufs (zu zweit: eine je Profil), gefunden ueber eine seiner Nummern.
   CREATE OR REPLACE FUNCTION ${S}.lauf_zeilen(n bigint) RETURNS TABLE (nr bigint, kennung text, level text, kategorie text, status text,
       rang smallint, baelle integer, zeit_ms integer, korrigiert boolean)
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN QUERY SELECT b.nr, b.kennung, b.level, b.kategorie, b.status, b.rang, b.baelle, b.zeit_ms, b.korrigiert
         FROM ${A}.bestenliste_lauf b
         WHERE b.kennung = (SELECT x.kennung FROM ${A}.bestenliste_lauf x WHERE x.nr = n)
           AND b.level = (SELECT x.level FROM ${A}.bestenliste_lauf x WHERE x.nr = n)
         ORDER BY b.nr FOR UPDATE;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.lauf_setzen(n bigint, st text, r smallint, ba integer, z integer, korr boolean, jetzt bigint) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       IF st IS NULL OR NOT (st = ANY (ARRAY['wartet', 'pruefen', 'eingetragen', 'ueberholt', 'abgelehnt', 'ungueltig', 'geloescht'])) THEN
         RAISE EXCEPTION 'unbekannter Status';
       END IF;
       UPDATE ${A}.bestenliste_lauf SET status = st, rang = r, baelle = ba, zeit_ms = z, korrigiert = korr, geaendert = jetzt WHERE nr = n;
       GET DIAGNOSTICS c = ROW_COUNT;
       RETURN c;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.protokoll_geloeschte() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE da text[]; n integer;
     BEGIN
       da := ${S}.profile_vorhanden(ARRAY(SELECT DISTINCT p.ziel FROM ${S}.protokoll p WHERE p.ziel_art = 'profil' AND p.ziel IS NOT NULL));
       UPDATE ${S}.protokoll SET ziel_art = 'profil-geloescht', ziel = NULL, vorher = NULL, nachher = NULL
        WHERE ziel_art = 'profil' AND ziel IS NOT NULL AND NOT (ziel = ANY (da));
       GET DIAGNOSTICS n = ROW_COUNT;
       da := ${S}.profile_vorhanden(ARRAY(SELECT a.profil FROM ${S}.aenderung a UNION SELECT s.profil FROM ${S}.profil_stand s));
       DELETE FROM ${S}.aenderung a WHERE NOT (a.profil = ANY (da));
       DELETE FROM ${S}.profil_stand s WHERE NOT (s.profil = ANY (da));
       RETURN n;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.protokoll_aufraeumen() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE n integer; grenze bigint;
     BEGIN
       grenze := (extract(epoch FROM clock_timestamp()) * 1000)::bigint - ${PROTOKOLL_TAGE}::bigint * 86400000;
       DELETE FROM ${S}.protokoll WHERE zeit < grenze;
       GET DIAGNOSTICS n = ROW_COUNT;
       -- Beendete Eingriffe, deren Eintraege es nicht mehr gibt, lassen sich nicht mehr zuruecknehmen.
       DELETE FROM ${S}.aenderung WHERE NOT aktiv AND coalesce(beendet, zeit) < grenze;
       DELETE FROM ${S}.bestenliste_korrektur WHERE NOT aktiv AND zeit < grenze;
       RETURN n;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.bestenliste_eintraege(text, text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.lauf_zeilen(bigint) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.lauf_setzen(bigint, text, smallint, integer, integer, boolean, bigint) FROM PUBLIC;`,
  // 4: Moderation des Markts (ADR 0101). Die Tabellen gehoeren dem Abgleich (levelmarkt-schema.mjs,
  // "moderation-1"); gelesen und geaendert werden sie nur ueber diese Funktionen. Sie gehoeren dem
  // MODERATOR (NOLOGIN), der dort nur die Spalten aus MODERATOR_SPALTEN (datenbank.mjs) darf - nie
  // den Lauf, nie den Stand eines Profils, nie, wer gemeldet oder bewertet hat. Jede Aenderung als
  // "von - nach" (vergleichen und setzen): Was sich inzwischen geaendert hat, bleibt stehen (0 Zeilen).
  (S, A) => `
   CREATE OR REPLACE FUNCTION ${S}.markt_levels(auswahl text, reihe text, grenze integer, versatz integer) RETURNS TABLE (id text, profil text,
       name_eigenschaft smallint, name_ding smallint, typ text, groesse integer, kulisse text, merkmale text, status text, meldungen integer,
       eingereicht bigint, geaendert bigint, gesperrt boolean, stimmen integer, summe integer, gesamt integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       IF auswahl IS NULL OR NOT (auswahl = ANY (ARRAY['gemeldet', 'sichtbar', 'entfernt', 'gesperrt', 'alle'])) THEN RAISE EXCEPTION 'unbekannte Auswahl'; END IF;
       IF reihe IS NULL OR NOT (reihe = ANY (ARRAY['neu', 'meldungen'])) THEN RAISE EXCEPTION 'unbekannte Reihenfolge'; END IF;
       RETURN QUERY WITH x AS (
         SELECT l.id AS i, l.profil AS p, l.name_eigenschaft AS ne, l.name_ding AS nd, l.typ AS ty, l.groesse AS gr, l.kulisse AS ku, l.merkmale AS me,
                l.status AS st, l.meldungen AS mz, l.eingereicht AS ei, l.geaendert AS ge,
                EXISTS (SELECT 1 FROM ${A}.markt_sperre s WHERE s.profil = l.profil) AS gs
           FROM ${A}.markt_level l)
       SELECT x.i, x.p, x.ne, x.nd, x.ty, x.gr, x.ku, x.me, x.st, x.mz, x.ei, x.ge, x.gs,
              (SELECT count(*)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = x.i),
              (SELECT coalesce(sum(b.fussbaelle), 0)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = x.i),
              (count(*) OVER ())::integer
         FROM x
        WHERE CASE auswahl WHEN 'gemeldet' THEN x.st = 'ausgeblendet' OR (x.st = 'offen' AND x.mz > 0)
                           WHEN 'sichtbar' THEN x.st = 'offen' AND NOT x.gs
                           WHEN 'entfernt' THEN x.st = 'entfernt'
                           WHEN 'gesperrt' THEN x.gs
                           ELSE true END
        ORDER BY CASE WHEN reihe = 'meldungen' THEN x.mz ELSE 0 END DESC, x.ei DESC, x.i
        LIMIT greatest(least(grenze, 100), 1) OFFSET greatest(versatz, 0);
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_level_lesen(lid text) RETURNS TABLE (id text, profil text, bauplan text, typ text, groesse integer, kulisse text,
       name_eigenschaft smallint, name_ding smallint, merkmale text, status text, grund text, meldungen integer, eingereicht bigint, geprueft bigint,
       geaendert bigint, rang smallint, baelle integer, zeit_ms integer, gesperrt_seit bigint, stimmen integer, summe integer, favoriten integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT l.id, l.profil, l.bauplan, l.typ, l.groesse, l.kulisse, l.name_eigenschaft, l.name_ding, l.merkmale, l.status, l.grund,
           l.meldungen, l.eingereicht, l.geprueft, l.geaendert, l.rang, l.baelle, l.zeit_ms,
           (SELECT s.seit FROM ${A}.markt_sperre s WHERE s.profil = l.profil),
           (SELECT count(*)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = l.id),
           (SELECT coalesce(sum(b.fussbaelle), 0)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = l.id),
           (SELECT count(*)::integer FROM ${A}.markt_favorit f WHERE f.level_id = l.id)
         FROM ${A}.markt_level l WHERE l.id = lid;
     END $f$;
   -- Meldungen ohne den, der gemeldet hat: Grund, Zeit, erledigt (Datensparsamkeit, ADR 0101).
   CREATE OR REPLACE FUNCTION ${S}.markt_meldungen(lid text) RETURNS TABLE (grund text, zeit bigint, erledigt bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT m.grund, m.zeit, m.erledigt FROM ${A}.markt_meldung m WHERE m.level_id = lid ORDER BY m.zeit DESC LIMIT 200;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_level_sperren(lid text) RETURNS TABLE (id text, profil text, status text, meldungen integer,
       name_eigenschaft smallint, name_ding smallint)
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT l.id, l.profil, l.status, l.meldungen, l.name_eigenschaft, l.name_ding FROM ${A}.markt_level l WHERE l.id = lid FOR UPDATE;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_level_status(lid text, alt text, neu text, jetzt bigint) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       IF neu IS NULL OR NOT (neu = ANY (ARRAY['offen', 'ausgeblendet', 'entfernt'])) THEN RAISE EXCEPTION 'unbekannter Status'; END IF;
       UPDATE ${A}.markt_level l SET status = neu, geaendert = jetzt WHERE l.id = lid AND l.status = alt;
       GET DIAGNOSTICS c = ROW_COUNT;
       RETURN c;
     END $f$;
   -- Meldungen eines Levels von einer Marke zur anderen: NULL (offen) -> Zeit (erledigt) und zurueck.
   -- Danach steht in markt_level.meldungen wieder die Zahl der offenen.
   CREATE OR REPLACE FUNCTION ${S}.markt_meldungen_markieren(lid text, von bigint, nach bigint) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       UPDATE ${A}.markt_meldung m SET erledigt = nach WHERE m.level_id = lid AND m.erledigt IS NOT DISTINCT FROM von;
       GET DIAGNOSTICS c = ROW_COUNT;
       UPDATE ${A}.markt_level l SET meldungen = (SELECT count(*)::integer FROM ${A}.markt_meldung m WHERE m.level_id = lid AND m.erledigt IS NULL)
        WHERE l.id = lid;
       RETURN c;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_level_loeschen(lid text, alt text) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       DELETE FROM ${A}.markt_level l WHERE l.id = lid AND l.status = alt;
       GET DIAGNOSTICS c = ROW_COUNT;
       RETURN c;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_erbauer(pid text) RETURNS TABLE (seit bigint, level integer, sichtbar integer, entfernt integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT (SELECT s.seit FROM ${A}.markt_sperre s WHERE s.profil = pid), count(*)::integer,
           (count(*) FILTER (WHERE l.status = 'offen'))::integer, (count(*) FILTER (WHERE l.status = 'entfernt'))::integer
         FROM ${A}.markt_level l WHERE l.profil = pid;
     END $f$;
   -- an: sperren (seit = neu), sonst entsperren, aber nur die Sperre mit genau diesem seit (alt).
   CREATE OR REPLACE FUNCTION ${S}.markt_sperre_setzen(pid text, an boolean, neu bigint, alt bigint) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       IF an THEN
         INSERT INTO ${A}.markt_sperre (profil, seit) VALUES (pid, neu) ON CONFLICT (profil) DO NOTHING;
       ELSE
         DELETE FROM ${A}.markt_sperre s WHERE s.profil = pid AND s.seit = alt;
       END IF;
       GET DIAGNOSTICS c = ROW_COUNT;
       RETURN c;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_zaehlung() RETURNS TABLE (gemeldet integer, ausgeblendet integer, entfernt integer, gesperrt integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT (count(*) FILTER (WHERE l.status = 'ausgeblendet' OR (l.status = 'offen' AND l.meldungen > 0)))::integer,
           (count(*) FILTER (WHERE l.status = 'ausgeblendet'))::integer, (count(*) FILTER (WHERE l.status = 'entfernt'))::integer,
           (SELECT count(*)::integer FROM ${A}.markt_sperre)
         FROM ${A}.markt_level l;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.markt_levels(text, text, integer, integer) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_level_lesen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_meldungen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_level_sperren(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_level_status(text, text, text, bigint) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_meldungen_markieren(text, bigint, bigint) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_level_loeschen(text, text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_erbauer(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_sperre_setzen(text, boolean, bigint, bigint) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_zaehlung() FROM PUBLIC;`,
  // 5: Zu zweit gebaut (ADR 0102): der zweite Erbauer (markt_level.miterbauer, Migration "markt-2-miterbauer"
  // des Abgleichs). Ein Level gilt als gesperrt, wenn einer der beiden gesperrt ist; ein Erbauer hat auch die
  // Level, die er mitgebaut hat. Neue Spalten am Ende, darum die beiden Lesefunktionen neu (DROP, CREATE).
  (S, A) => `
   DROP FUNCTION IF EXISTS ${S}.markt_levels(text, text, integer, integer);
   CREATE FUNCTION ${S}.markt_levels(auswahl text, reihe text, grenze integer, versatz integer) RETURNS TABLE (id text, profil text,
       name_eigenschaft smallint, name_ding smallint, typ text, groesse integer, kulisse text, merkmale text, status text, meldungen integer,
       eingereicht bigint, geaendert bigint, gesperrt boolean, stimmen integer, summe integer, gesamt integer, miterbauer text)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       IF auswahl IS NULL OR NOT (auswahl = ANY (ARRAY['gemeldet', 'sichtbar', 'entfernt', 'gesperrt', 'alle'])) THEN RAISE EXCEPTION 'unbekannte Auswahl'; END IF;
       IF reihe IS NULL OR NOT (reihe = ANY (ARRAY['neu', 'meldungen'])) THEN RAISE EXCEPTION 'unbekannte Reihenfolge'; END IF;
       RETURN QUERY WITH x AS (
         SELECT l.id AS i, l.profil AS p, l.name_eigenschaft AS ne, l.name_ding AS nd, l.typ AS ty, l.groesse AS gr, l.kulisse AS ku, l.merkmale AS me,
                l.status AS st, l.meldungen AS mz, l.eingereicht AS ei, l.geaendert AS ge, l.miterbauer AS mb,
                EXISTS (SELECT 1 FROM ${A}.markt_sperre s WHERE s.profil = l.profil OR s.profil = l.miterbauer) AS gs
           FROM ${A}.markt_level l)
       SELECT x.i, x.p, x.ne, x.nd, x.ty, x.gr, x.ku, x.me, x.st, x.mz, x.ei, x.ge, x.gs,
              (SELECT count(*)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = x.i),
              (SELECT coalesce(sum(b.fussbaelle), 0)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = x.i),
              (count(*) OVER ())::integer, x.mb
         FROM x
        WHERE CASE auswahl WHEN 'gemeldet' THEN x.st = 'ausgeblendet' OR (x.st = 'offen' AND x.mz > 0)
                           WHEN 'sichtbar' THEN x.st = 'offen' AND NOT x.gs
                           WHEN 'entfernt' THEN x.st = 'entfernt'
                           WHEN 'gesperrt' THEN x.gs
                           ELSE true END
        ORDER BY CASE WHEN reihe = 'meldungen' THEN x.mz ELSE 0 END DESC, x.ei DESC, x.i
        LIMIT greatest(least(grenze, 100), 1) OFFSET greatest(versatz, 0);
     END $f$;
   DROP FUNCTION IF EXISTS ${S}.markt_level_lesen(text);
   CREATE FUNCTION ${S}.markt_level_lesen(lid text) RETURNS TABLE (id text, profil text, bauplan text, typ text, groesse integer, kulisse text,
       name_eigenschaft smallint, name_ding smallint, merkmale text, status text, grund text, meldungen integer, eingereicht bigint, geprueft bigint,
       geaendert bigint, rang smallint, baelle integer, zeit_ms integer, gesperrt_seit bigint, stimmen integer, summe integer, favoriten integer,
       miterbauer text, mit_gesperrt_seit bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT l.id, l.profil, l.bauplan, l.typ, l.groesse, l.kulisse, l.name_eigenschaft, l.name_ding, l.merkmale, l.status, l.grund,
           l.meldungen, l.eingereicht, l.geprueft, l.geaendert, l.rang, l.baelle, l.zeit_ms,
           (SELECT s.seit FROM ${A}.markt_sperre s WHERE s.profil = l.profil),
           (SELECT count(*)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = l.id),
           (SELECT coalesce(sum(b.fussbaelle), 0)::integer FROM ${A}.markt_bewertung b WHERE b.level_id = l.id),
           (SELECT count(*)::integer FROM ${A}.markt_favorit f WHERE f.level_id = l.id),
           l.miterbauer,
           (SELECT s.seit FROM ${A}.markt_sperre s WHERE s.profil = l.miterbauer)
         FROM ${A}.markt_level l WHERE l.id = lid;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.markt_erbauer(pid text) RETURNS TABLE (seit bigint, level integer, sichtbar integer, entfernt integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT (SELECT s.seit FROM ${A}.markt_sperre s WHERE s.profil = pid), count(*)::integer,
           (count(*) FILTER (WHERE l.status = 'offen'))::integer, (count(*) FILTER (WHERE l.status = 'entfernt'))::integer
         FROM ${A}.markt_level l WHERE l.profil = pid OR l.miterbauer = pid;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.markt_levels(text, text, integer, integer) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_level_lesen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.markt_erbauer(text) FROM PUBLIC;`,
];

/**
 * MIGRATIONEN MIT NAMEN, neben der Reihe oben (wie im Abgleich, datenbank.mjs): vermerkt in
 * migration_teil, jede einmal, nach der Reihe oben, wiederholbar geschrieben. So streiten zwei
 * Vorhaben, die gleichzeitig entstehen, nicht um dieselbe Nummer. Nie eine bestehende aendern.
 */
const TEIL_MIGRATIONEN = [
  // Stufe 3 (ADR 0103): die anonymen Zaehler. Die Tagessummen des Spiels liegen beim Abgleich
  // (statistik-1); der Leitstand liest sie nur ueber diese Funktionen des LESERS, schon
  // zusammengezaehlt ueber die gewaehlten Tage. Die Raeume des Treffs holt der Dienst selbst ab und
  // schreibt sie nach stat_treff, je Tag und Start des Treffs (seit), damit ein Neustart nichts
  // doppelt zaehlt. Nichts davon kennt ein Profil.
  { name: "zaehler-1", sql: (S, A) => `
   CREATE TABLE IF NOT EXISTS ${S}.stat_treff (
     tag       text    NOT NULL,              -- JJJJ-MM-TT (UTC)
     seit      bigint  NOT NULL,              -- Start des Treffs, von dem die Zahlen stammen
     geoeffnet integer NOT NULL,
     zuzweit   integer NOT NULL,
     PRIMARY KEY (tag, seit)
   );
   CREATE OR REPLACE FUNCTION ${S}.stat_level_summen(ab text) RETURNS TABLE (level text, teil text, level_summe text, angefangen bigint,
       geschafft bigint, meldungen bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT s.level, s.teil, s.level_summe, sum(s.angefangen)::bigint, sum(s.geschafft)::bigint, sum(s.meldungen)::bigint
         FROM ${A}.stat_level s WHERE s.tag >= ab GROUP BY s.level, s.teil, s.level_summe;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.stat_tod_summen(ab text) RETURNS TABLE (level text, teil text, level_summe text, abschnitt smallint,
       anzahl bigint, meldungen bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT s.level, s.teil, s.level_summe, s.abschnitt, sum(s.anzahl)::bigint, sum(s.meldungen)::bigint
         FROM ${A}.stat_tod s WHERE s.tag >= ab GROUP BY s.level, s.teil, s.level_summe, s.abschnitt;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.stat_bau_tage(ab text) RETURNS TABLE (tag text, bau text, meldungen integer)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT s.tag, s.bau, s.meldungen FROM ${A}.stat_bau s WHERE s.tag >= ab ORDER BY s.tag, s.bau LIMIT 5000;
     END $f$;
   -- Einen Namen (nach)signieren: nur die Nummer des Schluessels und die Signatur einer geltenden
   -- Namenszeile, nie Text, Zeit oder Profil. Gehoert dem Besitzer; der Dienst darf die Zeilen selbst
   -- weiterhin nicht umschreiben (eine falsche Signatur zeigt das Spiel ohnehin nicht an).
   CREATE OR REPLACE FUNCTION ${S}.name_signieren(n bigint, schl integer, sig text) RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE c integer;
     BEGIN
       IF schl IS NULL OR schl < 1 OR sig IS NULL OR sig !~ '^[A-Za-z0-9_-]{40,200}$' THEN RAISE EXCEPTION 'ungueltige Signatur'; END IF;
       UPDATE ${S}.aenderung a SET inhalt = jsonb_set(a.inhalt, '{schluessel}', to_jsonb(schl)), signatur = sig
        WHERE a.nr = n AND a.art = 'name' AND a.aktiv;
       GET DIAGNOSTICS c = ROW_COUNT;
       RETURN c;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.name_signieren(bigint, integer, text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_level_summen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_tod_summen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_bau_tage(text) FROM PUBLIC;` },
  // Wochensummen (ADR 0103, Nachtrag): Der Abgleich verdichtet Tage aelter als 90 Tage zu Wochen
  // (statistik-2, stat_*_woche), der Dienst ebenso die Raeume des Treffs (stat_treff_woche). Eine
  // Woche an der Grenze liegt eine Zeit lang halb in den Tagen, halb in ihrer Summe: Diese Funktionen
  // zaehlen darum ab dem Montag `ab` beide zusammen, die Tage nach ihrer ISO-Woche (UTC) gruppiert.
  // Jeder Tag steht genau an einer der beiden Stellen (der Abgleich verschiebt in einer Anweisung).
  { name: "zaehler-2", sql: (S, A) => `
   CREATE TABLE IF NOT EXISTS ${S}.stat_treff_woche (
     woche     text    PRIMARY KEY,           -- Montag der ISO-Woche, JJJJ-MM-TT (UTC)
     geoeffnet integer NOT NULL,
     zuzweit   integer NOT NULL
   );
   CREATE OR REPLACE FUNCTION ${S}.stat_level_wochen_summen(ab text) RETURNS TABLE (level text, teil text, level_summe text, angefangen bigint,
       geschafft bigint, meldungen bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT x.level, x.teil, x.level_summe, sum(x.angefangen)::bigint, sum(x.geschafft)::bigint, sum(x.meldungen)::bigint FROM (
           SELECT w.level, w.teil, w.level_summe, w.angefangen, w.geschafft, w.meldungen FROM ${A}.stat_level_woche w WHERE w.woche >= ab
           UNION ALL
           SELECT s.level, s.teil, s.level_summe, s.angefangen, s.geschafft, s.meldungen FROM ${A}.stat_level s WHERE s.tag >= ab) x
         GROUP BY x.level, x.teil, x.level_summe;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.stat_tod_wochen_summen(ab text) RETURNS TABLE (level text, teil text, level_summe text, abschnitt smallint,
       anzahl bigint, meldungen bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT x.level, x.teil, x.level_summe, x.abschnitt, sum(x.anzahl)::bigint, sum(x.meldungen)::bigint FROM (
           SELECT w.level, w.teil, w.level_summe, w.abschnitt, w.anzahl, w.meldungen FROM ${A}.stat_tod_woche w WHERE w.woche >= ab
           UNION ALL
           SELECT s.level, s.teil, s.level_summe, s.abschnitt, s.anzahl, s.meldungen FROM ${A}.stat_tod s WHERE s.tag >= ab) x
         GROUP BY x.level, x.teil, x.level_summe, x.abschnitt;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.stat_bau_wochen(ab text) RETURNS TABLE (woche text, bau text, meldungen bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT x.woche, x.bau, sum(x.meldungen)::bigint FROM (
           SELECT w.woche, w.bau, w.meldungen FROM ${A}.stat_bau_woche w WHERE w.woche >= ab
           UNION ALL
           SELECT ${WOCHE_SQL("s.tag")}, s.bau, s.meldungen FROM ${A}.stat_bau s WHERE s.tag >= ab) x
         GROUP BY x.woche, x.bau ORDER BY x.woche, x.bau LIMIT 20000;
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.stat_verlauf_wochen(ab text) RETURNS TABLE (woche text, angefangen bigint, geschafft bigint)
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     #variable_conflict use_column
     BEGIN
       RETURN QUERY SELECT x.woche, sum(x.angefangen)::bigint, sum(x.geschafft)::bigint FROM (
           SELECT w.woche, w.angefangen, w.geschafft FROM ${A}.stat_level_woche w WHERE w.woche >= ab
           UNION ALL
           SELECT ${WOCHE_SQL("s.tag")}, s.angefangen, s.geschafft FROM ${A}.stat_level s WHERE s.tag >= ab) x
         GROUP BY x.woche ORDER BY x.woche;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.stat_level_wochen_summen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_tod_wochen_summen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_bau_wochen(text) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.stat_verlauf_wochen(text) FROM PUBLIC;` },
  // Loeschen heisst loeschen (ADR 0109): Geht ein Profil, gehen mit ihm auch die Korrekturen seiner
  // Bestenlisten-Eintraege (bestenliste_korrektur, je Kennung eines Laufs) und der Grund der
  // Protokolleintraege zu ihm. Die Eintraege zu Laeufen, die es nicht mehr gibt, werden geleert wie die
  // zu geloeschten Profilen ("lauf-geloescht"); dass es sie gab, bleibt stehen. Welche Laeufe und
  // Kennungen es noch gibt, fragt der LOESCHER ueber zwei Funktionen des LESERS (nur nr und kennung,
  // wie profile_vorhanden nur die ID). Er bekommt dafuer nur: die Spalte grund aendern, die Spalte
  // kennung der Korrekturen lesen und Korrekturen loeschen.
  { name: "loeschen-1", sql: (S, A) => `
   CREATE OR REPLACE FUNCTION ${S}.laeufe_vorhanden(nrs bigint[]) RETURNS bigint[]
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN ARRAY(SELECT b.nr FROM ${A}.bestenliste_lauf b WHERE b.nr = ANY (nrs));
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.kennungen_vorhanden(ks text[]) RETURNS text[]
     LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     BEGIN
       RETURN ARRAY(SELECT DISTINCT b.kennung FROM ${A}.bestenliste_lauf b WHERE b.kennung = ANY (ks));
     END $f$;
   CREATE OR REPLACE FUNCTION ${S}.protokoll_geloeschte() RETURNS integer
     LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp SET row_security = off AS $f$
     DECLARE da text[]; nrs bigint[]; ks text[]; n integer;
     BEGIN
       da := ${S}.profile_vorhanden(ARRAY(SELECT DISTINCT p.ziel FROM ${S}.protokoll p WHERE p.ziel_art = 'profil' AND p.ziel IS NOT NULL));
       UPDATE ${S}.protokoll SET ziel_art = 'profil-geloescht', ziel = NULL, vorher = NULL, nachher = NULL, grund = NULL
        WHERE ziel_art = 'profil' AND ziel IS NOT NULL AND NOT (ziel = ANY (da));
       GET DIAGNOSTICS n = ROW_COUNT;
       da := ${S}.profile_vorhanden(ARRAY(SELECT a.profil FROM ${S}.aenderung a UNION SELECT s.profil FROM ${S}.profil_stand s));
       DELETE FROM ${S}.aenderung a WHERE NOT (a.profil = ANY (da));
       DELETE FROM ${S}.profil_stand s WHERE NOT (s.profil = ANY (da));
       -- Die Bestenliste: Eintraege zu Laeufen, die es nicht mehr gibt (mit dem Profil geloescht oder aufgeraeumt).
       nrs := ${S}.laeufe_vorhanden(ARRAY(SELECT DISTINCT CASE WHEN p.ziel ~ '^[0-9]{1,15}$' THEN p.ziel::bigint END
                                          FROM ${S}.protokoll p WHERE p.ziel_art = 'lauf' AND p.ziel IS NOT NULL));
       UPDATE ${S}.protokoll SET ziel_art = 'lauf-geloescht', ziel = NULL, vorher = NULL, nachher = NULL, grund = NULL
        WHERE ziel_art = 'lauf' AND ziel IS NOT NULL AND NOT coalesce((CASE WHEN ziel ~ '^[0-9]{1,15}$' THEN ziel::bigint END) = ANY (nrs), false);
       ks := ${S}.kennungen_vorhanden(ARRAY(SELECT DISTINCT k.kennung FROM ${S}.bestenliste_korrektur k));
       DELETE FROM ${S}.bestenliste_korrektur k WHERE NOT (k.kennung = ANY (ks));
       RETURN n;
     END $f$;
   REVOKE ALL ON FUNCTION ${S}.laeufe_vorhanden(bigint[]) FROM PUBLIC;
   REVOKE ALL ON FUNCTION ${S}.kennungen_vorhanden(text[]) FROM PUBLIC;` },
];
export const LS_TEIL_MIGRATIONEN = TEIL_MIGRATIONEN.map((m) => m.name);

/** Die Funktionen der Zaehler (zaehler-1): sie gehoeren dem Leser, der Dienst ruft sie auf. */
const ZAEHLER_FUNKTIONEN = ["stat_level_summen(text)", "stat_tod_summen(text)", "stat_bau_tage(text)"];
/** Die Funktionen der Wochensummen (zaehler-2): ebenso. */
const WOCHEN_FUNKTIONEN = ["stat_level_wochen_summen(text)", "stat_tod_wochen_summen(text)", "stat_bau_wochen(text)", "stat_verlauf_wochen(text)"];
/** Was nur der Loescher aufruft (loeschen-1): welche Laeufe und Kennungen es noch gibt. Sie gehoeren dem Leser. */
const LOESCHER_LESEN = ["laeufe_vorhanden(bigint[])", "kennungen_vorhanden(text[])"];
/** Die Funktionen, die Tabellen des Abgleichs lesen: sie gehoeren dem Leser. */
const LESER_FUNKTIONEN = ["abgleich_profile(text[])", "abgleich_zaehlung(bigint, bigint, bigint)", "profile_vorhanden(text[])",
  "bestenliste_laeufe(text, text)", "fehler_berichte()", "bestenliste_eintraege(text, text)", ...ZAEHLER_FUNKTIONEN, ...WOCHEN_FUNKTIONEN, ...LOESCHER_LESEN];
/** Was der laufende Dienst davon aufrufen darf (profile_vorhanden und LOESCHER_LESEN braucht nur der Loescher; die Zaehler extra). */
const DIENST_LESEN = LESER_FUNKTIONEN.filter((f) => !f.startsWith("profile_vorhanden") && !ZAEHLER_FUNKTIONEN.includes(f) && !WOCHEN_FUNKTIONEN.includes(f)
  && !LOESCHER_LESEN.includes(f));
/** Die Funktionen, die die Bestenliste aendern (Stufe 2): sie gehoeren dem Korrektor. */
const KORREKTOR_FUNKTIONEN = ["lauf_zeilen(bigint)", "lauf_setzen(bigint, text, smallint, integer, integer, boolean, bigint)"];
/** Die Funktionen der Moderation des Markts (ADR 0101): sie gehoeren dem Moderator. */
export const MODERATOR_FUNKTIONEN = ["markt_levels(text, text, integer, integer)", "markt_level_lesen(text)", "markt_meldungen(text)",
  "markt_level_sperren(text)", "markt_level_status(text, text, text, bigint)", "markt_meldungen_markieren(text, bigint, bigint)",
  "markt_level_loeschen(text, text)", "markt_erbauer(text)", "markt_sperre_setzen(text, boolean, bigint, bigint)", "markt_zaehlung()"];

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
 *   korrektorRolle NOLOGIN-Rolle fuer lauf_zeilen und lauf_setzen ("leitstand_korrektor", Stufe 2),
 *                 ebenso; der Abgleich gibt ihr Status und Werte der Bestenliste (datenbank.mjs).
 *   moderatorRolle NOLOGIN-Rolle fuer die Funktionen markt_* ("leitstand_moderator", ADR 0101), ebenso;
 *                 der Abgleich gibt ihr die Spalten der Moderation (datenbank.mjs, MODERATOR_SPALTEN).
 *                 Fehlt sie, bricht die Migration ab (mit den SQL-Zeilen zum Anlegen in der Meldung).
 *   bis           nur bis zu dieser Migration (Pruefungen: ein Stand von frueher, dann nachziehen).
 *   teile         auch die Migrationen mit Namen (Vorgabe); false nur fuer Pruefungen (Stand von frueher).
 */
export async function schemaEinrichten(db, { schema = "leitstand", abgleich = "public", dienstRolle = "leitstand_dienst", abgleichRolle = null,
  leserRolle = null, loescherRolle = null, korrektorRolle = null, moderatorRolle = null, bis = MIGRATIONEN.length, teile = true } = {}) {
  for (const n of [schema, abgleich, dienstRolle, abgleichRolle, leserRolle, loescherRolle, korrektorRolle, moderatorRolle]) if (n !== null && !istName(n)) throw new Error(`Kein gueltiger Name: ${n}`);
  const S = schema, A = abgleich;
  await db.transaktion(async (q) => {
    // Auch die Migration nur mit festem Pfad und ohne Zeilenrichtlinien (wie gemeinsam.mjs: abgeschirmt).
    await q("SELECT set_config('search_path', 'pg_catalog, pg_temp', true), set_config('row_security', 'off', true)");
    await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
    await q(`CREATE SCHEMA IF NOT EXISTS ${S}`);
    await q(`CREATE TABLE IF NOT EXISTS ${S}.migration (nr integer PRIMARY KEY, zeit bigint NOT NULL)`);
    const { rows } = await q(`SELECT coalesce(max(nr), 0) AS nr FROM ${S}.migration`);
    const ziel = Math.max(Number(rows[0].nr), Math.min(bis, MIGRATIONEN.length));
    /** Gibt es die Objekte der Stufe 2 schon (Migration 3)? Sonst nur die Rechte von Stufe 1. */
    const stufe2 = ziel >= 3;
    /** Gibt es die Funktionen der Moderation schon (Migration 4)? */
    const markt = ziel >= 4;
    for (let nr = Number(rows[0].nr) + 1; nr <= ziel; nr++) {
      // Wie in datenbank.mjs nach ";" am Zeilenende zerlegen, aber nicht innerhalb einer Funktion ($f$ ... $f$).
      for (const teil of teileAus(MIGRATIONEN[nr - 1](S, A))) await q(teil);
      await q(`INSERT INTO ${S}.migration (nr, zeit) VALUES ($1, $2)`, [nr, Date.now()]);
    }
    // Die Migrationen mit Namen erst, wenn die Reihe vollstaendig ist.
    await q(`CREATE TABLE IF NOT EXISTS ${S}.migration_teil (name text PRIMARY KEY, zeit bigint NOT NULL)`);
    const benannt = new Set((await q(`SELECT name FROM ${S}.migration_teil`)).rows.map((z) => z.name));
    if (teile && ziel >= MIGRATIONEN.length) {
      for (const m of TEIL_MIGRATIONEN) {
        if (benannt.has(m.name)) continue;
        for (const teil of teileAus(m.sql(S, A))) await q(teil);
        await q(`INSERT INTO ${S}.migration_teil (name, zeit) VALUES ($1, $2)`, [m.name, Date.now()]);
        benannt.add(m.name);
      }
    }
    /** Stufe 3: die Zaehler und das Nachsignieren der Namen (zaehler-1); die Wochensummen (zaehler-2). */
    const zaehler = benannt.has("zaehler-1"), wochen = benannt.has("zaehler-2");
    /** Korrekturen und Gruende gehen mit dem Profil (loeschen-1, ADR 0109). */
    const loeschen = benannt.has("loeschen-1");
    // Die NOLOGIN-Rollen muss es geben (einmal im Betrieb angelegt, Plan "Betrieb"): lieber hier
    // eine klare Meldung als eine Funktion, die beim Besitzer bleibt.
    for (const r of [leserRolle, loescherRolle, korrektorRolle, markt ? moderatorRolle : null].filter(Boolean)) {
      if (!(await q("SELECT 1 FROM pg_roles WHERE rolname = $1", [r])).rows.length)
        throw new Error(`Die Rolle ${r} fehlt: CREATE ROLE ${r} NOLOGIN; GRANT ${r} TO ${(await q("SELECT current_user AS u")).rows[0].u};`);
    }
    // Eine Funktion einer anderen Rolle uebergeben: Die neue Rolle braucht dafuer kurz CREATE im
    // Schema - nur innerhalb dieser Transaktion, danach wieder weg.
    const uebergeben = async (rolle, funktionen) => {
      await q(`GRANT CREATE ON SCHEMA ${S} TO ${rolle}`);
      for (const f of funktionen)
        if ((await q("SELECT to_regprocedure($1) IS NOT NULL AS da", [`${S}.${f}`])).rows[0].da) await q(`ALTER FUNCTION ${S}.${f} OWNER TO ${rolle}`);
      await q(`REVOKE CREATE ON SCHEMA ${S} FROM ${rolle}`);
    };
    if (leserRolle) await uebergeben(leserRolle, LESER_FUNKTIONEN);
    if (loescherRolle) {
      await uebergeben(loescherRolle, ["protokoll_geloeschte()"]);
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${loescherRolle}`);
      await q(`REVOKE ALL ON ${S}.protokoll FROM ${loescherRolle}`);
      await q(`GRANT SELECT (ziel_art, ziel, vorher, nachher), UPDATE (ziel_art, ziel, vorher, nachher) ON ${S}.protokoll TO ${loescherRolle}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.profile_vorhanden(text[]) TO ${loescherRolle}`);
      // Aenderungen geloeschter Profile entfernen (Stufe 2): nur die Spalte profil lesen, nur loeschen.
      if (stufe2) {
        await q(`REVOKE ALL ON ${S}.aenderung, ${S}.profil_stand FROM ${loescherRolle}`);
        await q(`GRANT SELECT (profil), DELETE ON ${S}.aenderung, ${S}.profil_stand TO ${loescherRolle}`);
      }
      // Korrekturen der Bestenliste und Gruende (loeschen-1): nur die Kennung lesen, nur loeschen; grund nur leeren.
      if (loeschen) {
        await q(`GRANT UPDATE (grund) ON ${S}.protokoll TO ${loescherRolle}`);
        await q(`REVOKE ALL ON ${S}.bestenliste_korrektur FROM ${loescherRolle}`);
        await q(`GRANT SELECT (kennung), DELETE ON ${S}.bestenliste_korrektur TO ${loescherRolle}`);
        await q(`GRANT EXECUTE ON FUNCTION ${LOESCHER_LESEN.map((f) => `${S}.${f}`).join(", ")} TO ${loescherRolle}`);
      }
    }
    if (korrektorRolle && stufe2) await uebergeben(korrektorRolle, KORREKTOR_FUNKTIONEN);
    if (moderatorRolle && markt) await uebergeben(moderatorRolle, MODERATOR_FUNKTIONEN);
    if (dienstRolle) {
      const D = dienstRolle;
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${D}`);
      await q(`GRANT SELECT ON ${S}.migration, ${S}.migration_teil TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${S}.zugang, ${S}.einrichtung, ${S}.sitzung, ${S}.sperre, ${S}.stat_tag TO ${D}`);
      // Das Protokoll nur fortschreiben, nie aendern oder loeschen.
      await q(`REVOKE UPDATE, DELETE, TRUNCATE ON ${S}.protokoll FROM ${D}`);
      await q(`GRANT SELECT, INSERT ON ${S}.protokoll TO ${D}`);
      await q(`GRANT USAGE ON SEQUENCE ${S}.zugang_id_seq, ${S}.protokoll_nr_seq TO ${D}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.protokoll_aufraeumen(), ${S}.protokoll_geloeschte(), ${DIENST_LESEN.filter((f) => stufe2 || !f.startsWith("bestenliste_eintraege")).map((f) => `${S}.${f}`).join(", ")} TO ${D}`);
    }
    if (dienstRolle && stufe2) {
      const D = dienstRolle;
      // Stufe 2: Eingriffe anlegen und beenden (nie loeschen), Korrekturen festhalten.
      await q(`REVOKE ALL ON ${S}.aenderung, ${S}.profil_stand, ${S}.bestenliste_korrektur FROM ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE (aktiv, beendet, beendet_protokoll) ON ${S}.aenderung TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE (nr, geaendert) ON ${S}.profil_stand TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE (aktiv) ON ${S}.bestenliste_korrektur TO ${D}`);
      await q(`GRANT USAGE ON SEQUENCE ${S}.aenderung_nr_seq, ${S}.bestenliste_korrektur_nr_seq TO ${D}`);
      await q(`GRANT EXECUTE ON FUNCTION ${KORREKTOR_FUNKTIONEN.map((f) => `${S}.${f}`).join(", ")} TO ${D}`);
    }
    // Moderation des Markts (ADR 0101): nur ueber die Funktionen des Moderators.
    if (dienstRolle && markt) await q(`GRANT EXECUTE ON FUNCTION ${MODERATOR_FUNKTIONEN.map((f) => `${S}.${f}`).join(", ")} TO ${dienstRolle}`);
    if (dienstRolle && zaehler) {
      const D = dienstRolle;
      // Stufe 3: Zaehler lesen (ueber den Leser), Raeume des Treffs festhalten.
      await q(`GRANT EXECUTE ON FUNCTION ${ZAEHLER_FUNKTIONEN.map((f) => `${S}.${f}`).join(", ")} TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${S}.stat_treff TO ${D}`);
      // Namen nachsignieren (neuer Schluessel): nur ueber name_signieren, das Text und Zeit stehen laesst;
      // welche Zeilen gelten, aendert sich dadurch nicht (Ruecknahme wie bisher).
      await q(`GRANT EXECUTE ON FUNCTION ${S}.name_signieren(bigint, integer, text) TO ${D}`);
    }
    if (dienstRolle && wochen) {
      const D = dienstRolle;
      // Wochensummen: lesen ueber den Leser, die Raeume des Treffs selbst verdichten.
      await q(`GRANT EXECUTE ON FUNCTION ${WOCHEN_FUNKTIONEN.map((f) => `${S}.${f}`).join(", ")} TO ${D}`);
      await q(`GRANT SELECT, INSERT, UPDATE, DELETE ON ${S}.stat_treff_woche TO ${D}`);
    }
    if (abgleichRolle) {
      await q(`GRANT USAGE ON SCHEMA ${S} TO ${abgleichRolle}`);
      await q(`GRANT EXECUTE ON FUNCTION ${S}.protokoll_geloeschte() TO ${abgleichRolle}`);
    }
    if (abgleichRolle && stufe2) {
      // Stufe 2: den Teil "betreiber" bauen (nur lesen) und die Zustellung vermerken. Die Namen
      // der Bestenliste kommen aus denselben Zeilen. Nichts vom Protokoll, keine Gruende.
      await q(`REVOKE ALL ON ${S}.aenderung, ${S}.profil_stand FROM ${abgleichRolle}`);
      await q(`GRANT SELECT (nr, profil, art, inhalt, signatur, aktiv) ON ${S}.aenderung TO ${abgleichRolle}`);
      await q(`GRANT SELECT (profil, nr, geaendert, zugestellt_nr), UPDATE (zugestellt_nr, zugestellt_zeit) ON ${S}.profil_stand TO ${abgleichRolle}`);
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

/** Welche Migrationen mit Namen fehlen noch? Alle, wenn es die Tabelle nicht gibt (oder keine Rechte). */
export async function schemaTeileFehlen(db, schema = "leitstand") {
  try {
    const da = new Set((await db.abfrage(`SELECT name FROM ${schema}.migration_teil`)).rows.map((z) => z.name));
    return LS_TEIL_MIGRATIONEN.filter((n) => !da.has(n));
  } catch { return [...LS_TEIL_MIGRATIONEN]; }
}

/** Wie weit ist das Schema? 0: gibt es nicht (oder keine Rechte darauf). */
export async function schemaStand(db, schema = "leitstand") {
  try {
    return Number((await db.abfrage(`SELECT coalesce(max(nr), 0) AS nr FROM ${schema}.migration`)).rows[0].nr);
  } catch { return 0; }
}
