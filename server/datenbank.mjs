/**
 * DIE DATENBANK DES ABGLEICH-DIENSTES - Postgres (ADR 0052).
 *
 * Der Dienst kennt nur dieses kleine Gegenueber:
 *
 *   abfrage(sql, werte)      -> { rows }
 *   transaktion(async (q) => ...)   alles darin oder nichts
 *   schliessen()
 *
 * Zwei Ausfuehrungen davon:
 *
 *   postgres(ziel)  der Treiber `pg` gegen ein echtes Postgres (im Betrieb: eigener
 *                   Container). Fuer den Betrieb. `ziel`: eine URL, oder ein
 *                   Objekt mit Feldern fuer pg.Pool - fehlende Felder nimmt pg
 *                   aus PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD.
 *   pglite(ordner)  PGlite: ein echtes Postgres, nach WebAssembly uebersetzt,
 *                   im selben Prozess. Nur Entwicklungsabhaengigkeit - fuer
 *                   Pruefungen und den lokalen Lauf ohne Docker.
 *
 * Beide sprechen dasselbe SQL; das Schema legt `einrichten` beim Start an,
 * so oft man will (Migrationen mit Nummer, unter einer Sperre, damit zwei
 * Container nicht gleichzeitig umbauen).
 */

/**
 * Die Migrationen, in dieser Reihenfolge, jede genau einmal. Nie eine
 * bestehende aendern - eine neue anhaengen. Zeiten sind Millisekunden (bigint).
 */
import { readFileSync } from "node:fs";

const MIGRATIONEN = [
  `CREATE TABLE abgleich_profil (
     id        text PRIMARY KEY,
     hash      text   NOT NULL,          -- SHA-256 des Geheimnisses, nie das Geheimnis
     stand     text   NOT NULL,          -- der Stand als Text (sortierte Schluessel)
     abgleich  bigint NOT NULL           -- letzter Abgleich, fuer das Aufraeumen
   );
   CREATE INDEX abgleich_profil_alt ON abgleich_profil (abgleich);
   CREATE TABLE abgleich_kopplung (
     code_hash text   PRIMARY KEY,       -- SHA-256 des Kurzcodes
     id        text   NOT NULL,
     geheimnis text   NOT NULL,          -- verschluesselt mit einem Schluessel aus dem Code
     ablauf    bigint NOT NULL
   );
   CREATE INDEX abgleich_kopplung_id ON abgleich_kopplung (id);
   CREATE TABLE abgleich_geloescht (
     id_hash   text   PRIMARY KEY,       -- nur der Hash der ID eines geloeschten Profils
     zeit      bigint NOT NULL
   );`,
  // 2: die weltweite Bestenliste (ADR 0060, server/bestenliste.mjs).
  `CREATE TABLE bestenliste_lauf (
     nr          bigserial PRIMARY KEY,
     profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
     level       text     NOT NULL,
     level_summe text     NOT NULL,          -- Pruefsumme der Leveldaten: eine Liste je Fassung
     kategorie   text     NOT NULL,          -- allein | zuzweit
     status      text     NOT NULL,          -- wartet | pruefen | eingetragen | ueberholt | abgelehnt
     grund       text,                       -- warum abgelehnt
     kennung     text     NOT NULL,          -- SHA-256 des Laufs: derselbe Lauf zweimal ist einer
     eingereicht bigint   NOT NULL,
     geaendert   bigint   NOT NULL,
     versuche    integer  NOT NULL DEFAULT 0,
     rang        smallint,                   -- 1 Bronze .. 4 Platin, aus dem Nachspielen
     baelle      integer,
     zeit_ms     integer,
     pruefbau    text,                       -- welcher Bau der Pruefseite nachgespielt hat
     lauf        text                        -- der Lauf, solange er gebraucht wird
   );
   CREATE UNIQUE INDEX bestenliste_einmal ON bestenliste_lauf (profil, kennung);
   CREATE INDEX bestenliste_offen ON bestenliste_lauf (status, nr);
   CREATE INDEX bestenliste_liste ON bestenliste_lauf (level, level_summe, kategorie, status);`,
  // 3: vorlaeufig in der Liste und Pruefen ohne Verwerfen (ADR 0080). Aeltere Zeilen bleiben
  // gueltig: ohne Vorab-Werte stehen sie wie bisher erst nach der Pruefung in der Liste.
  // vorab_*: was das Geraet sah, plausibilisiert, nur bis zur Pruefung; die Zeit aus den Bildlaengen
  // des Laufs wie nach der Pruefung. nicht_vor: Rueckoff, vorher nicht wieder nachspielen.
  // haenger: wie oft ein Arbeiter ueber diesem Lauf weggestorben ist.
  `ALTER TABLE bestenliste_lauf ADD COLUMN vorab_rang smallint;
   ALTER TABLE bestenliste_lauf ADD COLUMN vorab_baelle integer;
   ALTER TABLE bestenliste_lauf ADD COLUMN vorab_zeit_ms integer;
   ALTER TABLE bestenliste_lauf ADD COLUMN nicht_vor bigint;
   ALTER TABLE bestenliste_lauf ADD COLUMN haenger integer NOT NULL DEFAULT 0;`,
  // 4: ein Lauf zu zweit unter beiden Namen (ADR 0086). Jedes Profil reicht denselben Lauf fuer sich
  // ein; Zeilen mit derselben Kennung sind EIN Eintrag. spieler_nr: als welcher Wolf (1, 2), gast: der
  // andere spielte ohne Profil. Aeltere Zeilen behalten NULL und false und stehen weiter wie bisher.
  `ALTER TABLE bestenliste_lauf ADD COLUMN spieler_nr smallint;
   ALTER TABLE bestenliste_lauf ADD COLUMN gast boolean NOT NULL DEFAULT false;
   CREATE INDEX bestenliste_kennung ON bestenliste_lauf (kennung);`,
  // 5: Fehlerberichte des Spiels (ADR 0088, server/fehlerberichte.mjs), je Fehler ein Eintrag mit
  // Zaehler. Kein Bezug zu einem Profil, keine IP; geloescht 90 Tage nach dem letzten Auftreten.
  `CREATE TABLE fehler_bericht (
     schluessel text    PRIMARY KEY,        -- SHA-256 aus Fehlertext (normalisiert), Datei:Stelle, Stand
     anzahl     integer NOT NULL,
     erstes     bigint  NOT NULL,
     letztes    bigint  NOT NULL,           -- fuer das Aufraeumen und die Reihenfolge der Uebersicht
     beispiel   text    NOT NULL,           -- die geprueften Felder des ersten Berichts, JSON
     browser    text    NOT NULL,           -- {"Chrome 131": 3, ...}
     zeichner   text    NOT NULL            -- {"WebGL2 4096": 2, "Canvas": 1}
   );
   CREATE INDEX fehler_bericht_letztes ON fehler_bericht (letztes);`,
];

/** Eine feste Zahl fuer die Sperre waehrend der Migration (pg_advisory_xact_lock). */
/** Wie viele Migrationen es gibt - fuer die Pruefungen. */
export const MIGRATIONEN_ZAHL = MIGRATIONEN.length;

const SPERRE = 52_0052;

export async function einrichten(db) {
  await db.transaktion(async (q) => {
    await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
    await q("CREATE TABLE IF NOT EXISTS abgleich_migration (nr integer PRIMARY KEY, zeit bigint NOT NULL)");
    const { rows } = await q("SELECT coalesce(max(nr), 0) AS nr FROM abgleich_migration");
    for (let nr = Number(rows[0].nr) + 1; nr <= MIGRATIONEN.length; nr++) {
      for (const teil of MIGRATIONEN[nr - 1].split(/;\s*(?:\n|$)/).map((t) => t.trim()).filter(Boolean)) await q(teil);
      await q("INSERT INTO abgleich_migration (nr, zeit) VALUES ($1, $2)", [nr, Date.now()]);
    }
  });
}

/**
 * Gegen ein echtes Postgres. `schema`: alle Tabellen in diesem Schema (die
 * Pruefung legt sich eines an und raeumt es danach weg).
 */
export async function postgres(ziel = {}, { schema = null, verbindungen = 5 } = {}) {
  const { default: pg } = await import("pg");
  // bigint (Millisekunden) als Zahl lesen: reicht bis 2^53, also bis ins Jahr 287396.
  pg.types.setTypeParser(20, (t) => Number(t));
  const pool = new pg.Pool({
    ...(typeof ziel === "string" ? { connectionString: ziel } : ziel),
    max: verbindungen, connectionTimeoutMillis: 5000,
    ...(schema ? { options: `-c search_path=${schema}` } : {}),
  });
  pool.on("error", (f) => console.error("Postgres:", f.message));
  return {
    art: "postgres",
    abfrage: (sql, werte = []) => pool.query(sql, werte),
    async transaktion(tun) {
      const c = await pool.connect();
      try {
        await c.query("BEGIN");
        const r = await tun((sql, werte = []) => c.query(sql, werte));
        await c.query("COMMIT");
        return r;
      } catch (f) {
        await c.query("ROLLBACK").catch(() => {});
        throw f;
      } finally { c.release(); }
    },
    schliessen: () => pool.end(),
  };
}

/**
 * Wohin, laut Umgebung: DATABASE_URL, sonst die PG*-Variablen (liest pg selbst)
 * mit dem Passwort aus der Datei in ABGLEICH_DB_PASSWORT_DATEI. Weder noch: null.
 */
export function zielAusUmgebung(e = process.env) {
  if (e.DATABASE_URL) return e.DATABASE_URL;
  if (!e.PGHOST) return null;
  const datei = e.ABGLEICH_DB_PASSWORT_DATEI;
  return datei ? { password: readFileSync(datei, "utf8").replace(/\r?\n$/, "") } : {};
}

/**
 * Wartet, bis die Datenbank antwortet: beim Start im Betrieb kann der Dienst vor
 * Postgres bereit sein. Wartezeit verdoppelt sich bis `hoechstens`; `abbruch()`
 * beendet das Warten (SIGTERM). Gibt false zurueck, wenn abgebrochen.
 */
export async function wartenAuf(db, { anfang = 500, hoechstens = 15_000, abbruch = () => false, melden = console.error } = {}) {
  for (let warte = anfang, n = 1; ; n++, warte = Math.min(warte * 2, hoechstens)) {
    try { await db.abfrage("SELECT 1"); return true; }
    catch (f) { melden(`Datenbank antwortet nicht (Versuch ${n}: ${f.message}) - neuer Versuch in ${warte / 1000} s`); }
    for (let t = 0; t < warte; t += 100) {
      if (abbruch()) return false;
      await new Promise((r) => setTimeout(r, 100));
    }
  }
}

/** PGlite im selben Prozess. `ordner`: dort bleibt sie liegen; ohne nur im Speicher. */
export async function pglite(ordner = undefined) {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create(ordner, { parsers: { 20: (t) => Number(t) } });
  // PGlite kennt nur eine Verbindung: Transaktionen hintereinander, nicht ineinander.
  let kette = Promise.resolve();
  const reihe = (tun) => { const r = kette.then(tun, tun); kette = r.catch(() => {}); return r; };
  // Wie pg antworten: `rowCount` statt `affectedRows`.
  const wie = (r) => ({ rows: r.rows, rowCount: r.affectedRows ?? r.rows.length });
  return {
    art: "pglite",
    abfrage: (sql, werte = []) => reihe(async () => wie(await db.query(sql, werte))),
    transaktion: (tun) => reihe(() => db.transaction((tx) => tun(async (sql, werte = []) => wie(await tx.query(sql, werte))))),
    schliessen: () => db.close(),
  };
}

// --- RECHTE FUER DEN LEITSTAND (ADR 0096) -----------------------------------------------

const ROLLENNAME = /^[a-z_][a-z0-9_]{0,62}$/;

/**
 * Der Leitstand liest einige Tabellen dieses Schemas, mit eigener Rolle und nur
 * den Spalten, die er braucht (nie den Hash des Geheimnisses). Die Tabellen
 * gehoeren der Rolle des Abgleichs, darum vergibt er die Rechte - bei jedem
 * Start, denn GRANT ist wiederholbar. Gibt es eine Rolle nicht (kein Leitstand,
 * Pruefungen ohne Rollen), passiert fuer sie nichts. Gibt zurueck, wem etwas
 * gegeben wurde.
 *
 *   dienst    die Rolle des laufenden Leitstands: lesen, was er anzeigt
 *   besitzer  die Rolle, der das Schema "leitstand" gehoert: nur die IDs der Profile,
 *             damit ihre Funktion Protokolleintraege geloeschter Profile leeren kann
 */
export async function leitstandRechte(db, { dienst = "leitstand_dienst", besitzer = "leitstand" } = {}) {
  const da = async (rolle) => !!rolle && ROLLENNAME.test(rolle)
    && (await db.abfrage("SELECT 1 FROM pg_roles WHERE rolname = $1", [rolle])).rows.length > 0;
  const schema = (await db.abfrage("SELECT current_schema() AS s")).rows[0].s;
  const s = `"${String(schema).replace(/"/g, '""')}"`;
  const vergeben = [];
  if (await da(dienst)) {
    await db.transaktion(async (q) => {
      await q(`GRANT USAGE ON SCHEMA ${s} TO ${dienst}`);
      await q(`GRANT SELECT (id, stand, abgleich) ON abgleich_profil TO ${dienst}`);
      await q(`GRANT SELECT ON bestenliste_lauf, fehler_bericht, abgleich_migration TO ${dienst}`);
    });
    vergeben.push(dienst);
  }
  if (await da(besitzer)) {
    await db.transaktion(async (q) => {
      await q(`GRANT USAGE ON SCHEMA ${s} TO ${besitzer}`);
      await q(`GRANT SELECT (id) ON abgleich_profil TO ${besitzer}`);
    });
    vergeben.push(besitzer);
  }
  return vergeben;
}

/**
 * Nach dem Loeschen von Profilen: Protokolleintraege des Leitstands zu Profilen,
 * die es nicht mehr gibt, verlieren sofort Profil-ID und Werte (ADR 0096,
 * Entscheidung des Betreibers). Die Funktion gehoert dem Leitstand und prueft
 * selbst, welche Profile fehlen; der Abgleich darf sie nur aufrufen. Ohne
 * Leitstand gibt es sie nicht - dann passiert nichts. Fehler nur ins Log: Das
 * Loeschen selbst ist schon geschehen.
 */
export async function leitstandProtokollLeeren(db, schema = "leitstand") {
  if (!ROLLENNAME.test(schema)) return 0;
  try {
    const da = (await db.abfrage("SELECT to_regprocedure($1) AS f", [`${schema}.protokoll_geloeschte()`])).rows[0].f;
    if (!da) return 0;
    return Number((await db.abfrage(`SELECT ${schema}.protokoll_geloeschte() AS n`)).rows[0].n);
  } catch (f) {
    console.error("Leitstand-Protokoll leeren:", f.message);
    return 0;
  }
}
