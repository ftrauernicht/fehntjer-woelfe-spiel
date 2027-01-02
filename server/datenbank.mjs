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
import { LEVELMARKT_RECHTE, levelmarktEinrichten } from "./levelmarkt-schema.mjs";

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
  // 6 ("look-1"): der Look des Wolfs beim Lauf, fuer die Bestenliste (ADR 0100). Die Kennungen der
  // getragenen Artikel als JSON-Liste, schon gegen den Katalog gefiltert; NULL: keiner oder ein Lauf
  // von vorher. Nur eine Spalte mehr, nichts wird umgebaut; IF NOT EXISTS, damit ein zweiter Lauf
  // nichts aendert. Der Pruefer liest sie nie: Der Look aendert die Physik nicht.
  `ALTER TABLE bestenliste_lauf ADD COLUMN IF NOT EXISTS look text;`,
];

/**
 * MIGRATIONEN MIT NAMEN, fuer eigene Teile neben der Reihe oben: Sie haben keine Nummer,
 * damit zwei Vorhaben, die gleichzeitig entstehen, sich nicht um dieselbe streiten. Jede
 * laeuft einmal (vermerkt in abgleich_migration_teil), nach der Reihe oben, und ist so
 * geschrieben, dass ein zweiter Lauf nichts aendert. Nie eine bestehende aendern.
 */
const TEIL_MIGRATIONEN = [
  // Der Betreiber korrigiert die Bestenliste (ADR 0096, Stufe 2): neue Status "ungueltig" und
  // "geloescht", neue Werte mit korrigiert = true. Die Nachpruefung laesst solche Werte stehen.
  { name: "betreiber-1", sql: "ALTER TABLE bestenliste_lauf ADD COLUMN IF NOT EXISTS korrigiert boolean NOT NULL DEFAULT false" },
  // Anonyme Zaehler des Spiels (ADR 0096 Punkt 10, Stufe 3; ADR 0103; server/statistik.mjs): Tagessummen
  // ohne Profil, ohne IP, ohne Geraet. `meldungen`: wie viele Meldungen (Geraete-Tage) zu einer Zelle
  // beitrugen - der Leitstand zeigt keine Zelle mit weniger als 5. Nach 90 Tagen in Wochensummen (statistik-2).
  { name: "statistik-1", sql: `CREATE TABLE IF NOT EXISTS stat_level (
       tag         text    NOT NULL,              -- JJJJ-MM-TT (UTC)
       level       text    NOT NULL,
       teil        text    NOT NULL,              -- allein | zusammen
       level_summe text    NOT NULL,              -- Pruefsumme der Leveldaten: eine Fassung
       angefangen  integer NOT NULL,
       geschafft   integer NOT NULL,
       meldungen   integer NOT NULL,
       PRIMARY KEY (tag, level, teil, level_summe)
     );
     CREATE TABLE IF NOT EXISTS stat_tod (
       tag         text     NOT NULL,
       level       text     NOT NULL,
       teil        text     NOT NULL,
       level_summe text     NOT NULL,
       abschnitt   smallint NOT NULL,             -- Kachel / 10
       anzahl      integer  NOT NULL,
       meldungen   integer  NOT NULL,
       PRIMARY KEY (tag, level, teil, level_summe, abschnitt)
     );
     CREATE TABLE IF NOT EXISTS stat_bau (
       tag         text    NOT NULL,
       bau         text    NOT NULL,              -- __SPIEL_BAU__: Version und Fingerabdruck
       meldungen   integer NOT NULL,
       PRIMARY KEY (tag, bau)
     );` },
  // Wochensummen (ADR 0103, Nachtrag; server/statistik.mjs): Statt nach 90 Tagen zu loeschen, geht
  // jeder aeltere Tag in die Summe seiner ISO-Woche (UTC), benannt nach deren Montag. Dieselben
  // Zellen wie die Tagessummen, nur `woche` statt `tag`; `meldungen` summiert die Geraete-Tage.
  // Nach zwei Jahren geloescht.
  { name: "statistik-2", sql: `CREATE TABLE IF NOT EXISTS stat_level_woche (
       woche       text    NOT NULL,              -- Montag der ISO-Woche, JJJJ-MM-TT (UTC)
       level       text    NOT NULL,
       teil        text    NOT NULL,
       level_summe text    NOT NULL,
       angefangen  integer NOT NULL,
       geschafft   integer NOT NULL,
       meldungen   integer NOT NULL,
       PRIMARY KEY (woche, level, teil, level_summe)
     );
     CREATE TABLE IF NOT EXISTS stat_tod_woche (
       woche       text     NOT NULL,
       level       text     NOT NULL,
       teil        text     NOT NULL,
       level_summe text     NOT NULL,
       abschnitt   smallint NOT NULL,
       anzahl      integer  NOT NULL,
       meldungen   integer  NOT NULL,
       PRIMARY KEY (woche, level, teil, level_summe, abschnitt)
     );
     CREATE TABLE IF NOT EXISTS stat_bau_woche (
       woche       text    NOT NULL,
       bau         text    NOT NULL,
       meldungen   integer NOT NULL,
       PRIMARY KEY (woche, bau)
     );` },
  // Online loeschen und spaeter wieder einschalten (ADR 0109): Das Grab eines geloeschten Profils merkt
  // sich den Hash des Geheimnisses von damals. Wer es noch hat, bekommt 410; ein neues darf neu anfangen.
  // NULL: ein Grab von vorher - das sperrt wie bisher.
  { name: "grab-1", sql: "ALTER TABLE abgleich_geloescht ADD COLUMN IF NOT EXISTS hash text" },
];

/** Wie viele Migrationen es gibt - fuer die Pruefungen. */
export const MIGRATIONEN_ZAHL = MIGRATIONEN.length;
export const TEIL_MIGRATIONEN_NAMEN = TEIL_MIGRATIONEN.map((m) => m.name);

const SPERRE = 52_0052;

/**
 * WAS DIE LAUFZEITROLLE DARF, wenn der Abgleich eine eigene Besitzerrolle hat
 * (abgleichMigrieren): je Tabelle nur Daten lesen und schreiben, nie das Schema.
 * Kommt mit einer Migration eine Tabelle dazu, gehoert sie hierher - die Pruefung
 * (werkzeug/leitstand-pruefen.mjs, Teil 18) meldet jede vergessene.
 */
export const ABGLEICH_RECHTE = {
  abgleich_profil: "SELECT, INSERT, UPDATE, DELETE",
  abgleich_kopplung: "SELECT, INSERT, UPDATE, DELETE",
  abgleich_geloescht: "SELECT, INSERT, UPDATE, DELETE",
  bestenliste_lauf: "SELECT, INSERT, UPDATE, DELETE",
  fehler_bericht: "SELECT, INSERT, UPDATE, DELETE",
  stat_level: "SELECT, INSERT, UPDATE, DELETE",
  stat_tod: "SELECT, INSERT, UPDATE, DELETE",
  stat_bau: "SELECT, INSERT, UPDATE, DELETE",
  stat_level_woche: "SELECT, INSERT, UPDATE, DELETE",
  stat_tod_woche: "SELECT, INSERT, UPDATE, DELETE",
  stat_bau_woche: "SELECT, INSERT, UPDATE, DELETE",
  abgleich_migration: "SELECT",
  abgleich_migration_teil: "SELECT",
  // Der Markt (ADR 0099) zaehlt seine Migrationen selbst: server/levelmarkt-schema.mjs.
  ...LEVELMARKT_RECHTE,
};
const ABGLEICH_FOLGEN = ["bestenliste_lauf_nr_seq"];

export async function einrichten(db) {
  // Ist alles da, ohne jede Aenderung am Schema: So startet auch eine Laufzeitrolle ohne
  // CREATE-Recht (Abgleich und Pruefer mit eigener Besitzerrolle, siehe abgleichMigrieren).
  const stand = async (q) => Number((await q("SELECT coalesce(max(nr), 0) AS nr FROM abgleich_migration")).rows[0].nr);
  const benannt = async (q) => new Set((await q("SELECT name FROM abgleich_migration_teil")).rows.map((z) => z.name));
  const da = (await db.abfrage(`SELECT to_regclass('abgleich_migration') IS NOT NULL AS da,
    to_regclass('abgleich_migration_teil') IS NOT NULL AS teil`)).rows[0];
  if (da.da && da.teil && await stand(db.abfrage) >= MIGRATIONEN.length) {
    const schon = await benannt(db.abfrage);
    if (TEIL_MIGRATIONEN.every((m) => schon.has(m.name))) return marktEinrichten(db);
  }
  try {
    await db.transaktion(async (q) => {
      await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
      await q("CREATE TABLE IF NOT EXISTS abgleich_migration (nr integer PRIMARY KEY, zeit bigint NOT NULL)");
      for (let nr = await stand(q) + 1; nr <= MIGRATIONEN.length; nr++) {
        for (const teil of MIGRATIONEN[nr - 1].split(/;\s*(?:\n|$)/).map((t) => t.trim()).filter(Boolean)) await q(teil);
        await q("INSERT INTO abgleich_migration (nr, zeit) VALUES ($1, $2)", [nr, Date.now()]);
      }
      await q("CREATE TABLE IF NOT EXISTS abgleich_migration_teil (name text PRIMARY KEY, zeit bigint NOT NULL)");
      const schon = await benannt(q);
      for (const m of TEIL_MIGRATIONEN) {
        if (schon.has(m.name)) continue;
        for (const teil of m.sql.split(/;\s*(?:\n|$)/).map((t) => t.trim()).filter(Boolean)) await q(teil);
        await q("INSERT INTO abgleich_migration_teil (name, zeit) VALUES ($1, $2)", [m.name, Date.now()]);
      }
    });
  } catch (f) {
    if (f?.code === "42501") throw new Error("Migrationen des Abgleichs stehen aus, und diese Rolle darf das Schema nicht aendern: "
      + "zuerst mit der Besitzerrolle migrieren (node server/abgleich-einrichten.mjs migrieren).");
    throw f;
  }
  await marktEinrichten(db);
}

/** Die benannten Migrationen des Markts (ADR 0099), nach denen des Abgleichs: Sie verweisen auf abgleich_profil. */
async function marktEinrichten(db) {
  try { await levelmarktEinrichten(db); }
  catch (f) {
    if (f?.code === "42501") throw new Error("Migrationen des Markts stehen aus, und diese Rolle darf das Schema nicht aendern: "
      + "zuerst mit der Besitzerrolle migrieren (node server/abgleich-einrichten.mjs migrieren).");
    throw f;
  }
}

/**
 * DIE MIGRATION DES ABGLEICHS MIT EIGENER BESITZERROLLE (Befund H1 im Leitstand):
 * Laeuft als Besitzer der Tabellen in einem eigenen, kurzen Lauf
 * (server/abgleich-einrichten.mjs). Danach bekommen die Laufzeitrollen (Abgleich,
 * Pruefer) nur Datenrechte nach ABGLEICH_RECHTE und der Leser des Leitstands seine
 * Spalten. Die Laufzeitrolle kann dann keine Zeilenrichtlinie setzen, keine Tabelle
 * gegen eine Sicht tauschen und nichts anlegen. Ohne diesen Lauf bleibt alles wie
 * bisher: Der Abgleich migriert beim Start selbst und besitzt seine Tabellen.
 */
export async function abgleichMigrieren(db, { dienstRollen = [], leser = "leitstand_leser", korrektor = "leitstand_korrektor", moderator = "leitstand_moderator",
  ohne, warnen = console.warn } = {}) {
  for (const r of dienstRollen) if (!ROLLENNAME.test(r)) throw new Error(`Kein gueltiger Rollenname: ${r}`);
  await einrichten(db);
  const dienst = [], hinweise = [];
  for (const r of dienstRollen) {
    await db.transaktion(async (q) => {
      const s = (await q("SELECT current_schema() AS s")).rows[0].s, sq = `"${String(s).replace(/"/g, '""')}"`;
      const recht = async (sql, werte) => (await q(sql, werte)).rows[0].ja === true;
      if (!(await q("SELECT 1 FROM pg_roles WHERE rolname = $1", [r])).rows.length) throw new Error(`Die Rolle ${r} gibt es nicht.`);
      // Kein Schreiben ins Schema, auch wenn es frueher einmal vergeben wurde.
      if (await recht("SELECT has_schema_privilege($1, $2, 'CREATE') AS ja", [r, s])) await q(`REVOKE CREATE ON SCHEMA ${sq} FROM ${r}`);
      if (!(await recht("SELECT has_schema_privilege($1, $2, 'USAGE') AS ja", [r, s]))) await q(`GRANT USAGE ON SCHEMA ${sq} TO ${r}`);
      for (const [tabelle, rechte] of Object.entries(ABGLEICH_RECHTE)) {
        await q(`REVOKE ALL ON ${tabelle} FROM ${r}`);
        await q(`GRANT ${rechte} ON ${tabelle} TO ${r}`);
      }
      for (const f of ABGLEICH_FOLGEN) await q(`GRANT USAGE, SELECT ON SEQUENCE ${f} TO ${r}`);
      // Nachpruefen statt hoffen: Darf die Laufzeitrolle doch noch umbauen, ist nichts gewonnen.
      if (await recht("SELECT rolsuper OR rolbypassrls AS ja FROM pg_roles WHERE rolname = $1", [r])) throw new Error(`${r} ist Superuser oder umgeht RLS - als Laufzeitrolle ungeeignet.`);
      if (await recht("SELECT pg_has_role($1, c.relowner, 'USAGE') AS ja FROM pg_class c WHERE c.oid = to_regclass('abgleich_profil')", [r]))
        throw new Error(`${r} besitzt die Tabellen (oder ist Mitglied des Besitzers): zuerst ALTER TABLE ... OWNER TO die Besitzerrolle.`);
      if (await recht("SELECT has_schema_privilege($1, $2, 'CREATE') AS ja", [r, s]))
        throw new Error(`${r} darf weiter im Schema ${s} anlegen (ueber PUBLIC oder als Besitzer des Schemas oder der Datenbank).`);
      if (await recht("SELECT has_database_privilege($1, current_database(), 'CREATE') AS ja", [r]))
        hinweise.push(`${r} darf in der Datenbank Schemata anlegen: REVOKE CREATE ON DATABASE ... FROM ${r} empfohlen.`);
    });
    dienst.push(r);
  }
  return { dienst, leser: await leitstandRechte(db, { leser, korrektor, moderator, warnen, ...(ohne ? { ohne } : {}) }), hinweise };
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

/** Genau diese Spalten liest der Leitstand (ueber die Funktionen seines Lesers), nie den Hash oder einen Lauf. */
export const LEITSTAND_SPALTEN = {
  abgleich_profil: ["id", "stand", "abgleich"],
  bestenliste_lauf: ["nr", "profil", "level", "kategorie", "status", "grund", "rang", "baelle", "zeit_ms", "vorab_rang", "vorab_baelle",
    "vorab_zeit_ms", "eingereicht", "kennung", "spieler_nr", "gast", "level_summe", "korrigiert"],
  fehler_bericht: ["schluessel", "anzahl", "erstes", "letztes", "beispiel", "browser", "zeichner"],
  // Die anonymen Zaehler (Stufe 3): ganz, es gibt darin nichts ausser Summen.
  stat_level: ["tag", "level", "teil", "level_summe", "angefangen", "geschafft", "meldungen"],
  stat_tod: ["tag", "level", "teil", "level_summe", "abschnitt", "anzahl", "meldungen"],
  stat_bau: ["tag", "bau", "meldungen"],
  // Die Wochensummen (ADR 0103, Nachtrag) ebenso.
  stat_level_woche: ["woche", "level", "teil", "level_summe", "angefangen", "geschafft", "meldungen"],
  stat_tod_woche: ["woche", "level", "teil", "level_summe", "abschnitt", "anzahl", "meldungen"],
  stat_bau_woche: ["woche", "bau", "meldungen"],
};

/**
 * Was der KORREKTOR des Leitstands an der Bestenliste darf (ADR 0096, Stufe 2): eine
 * NOLOGIN-Rolle, der die Funktionen lauf_zeilen und lauf_setzen gehoeren. Lesen nur, was
 * sie zum Finden und Wiederherstellen braucht, schreiben nur Status und Werte - nie einen
 * Lauf anlegen, nie das Profil, nie den Lauf selbst.
 */
export const KORREKTOR_SPALTEN = {
  lesen: ["nr", "kennung", "level", "kategorie", "status", "rang", "baelle", "zeit_ms", "korrigiert"],
  schreiben: ["status", "rang", "baelle", "zeit_ms", "korrigiert", "geaendert"],
};

/**
 * Was der MODERATOR des Leitstands am Markt darf (ADR 0101): eine NOLOGIN-Rolle, der die
 * Funktionen markt_* im Schema des Leitstands gehoeren. Lesen, was die Moderation zeigt; den
 * Status eines Levels und die Zahl seiner offenen Meldungen aendern, ein Level loeschen (die
 * Stimmen, Meldungen und Favoriten daran gehen ueber ON DELETE CASCADE mit, das laeuft als
 * Besitzer), Meldungen als erledigt markieren, Erbauer sperren und entsperren. Nie: den Lauf,
 * den Stand eines Profils, WER gemeldet oder bewertet hat, ein Level anlegen.
 */
export const MODERATOR_SPALTEN = {
  markt_level: {
    lesen: ["id", "profil", "bauplan", "typ", "groesse", "kulisse", "name_eigenschaft", "name_ding", "merkmale", "status", "grund", "meldungen",
      "eingereicht", "geprueft", "geaendert", "rang", "baelle", "zeit_ms", "miterbauer"],
    schreiben: ["status", "meldungen", "geaendert"], loeschen: true,
  },
  markt_meldung: { lesen: ["level_id", "grund", "zeit", "erledigt"], schreiben: ["erledigt"] },
  markt_bewertung: { lesen: ["level_id", "fussbaelle"] },
  markt_favorit: { lesen: ["level_id"] },
  markt_sperre: { lesen: ["profil", "seit"], anlegen: ["profil", "seit"], loeschen: true },
};

/**
 * Der Leitstand liest einige Tabellen dieses Schemas - aber nicht selbst, sondern
 * ueber Funktionen, die seiner Rolle LESER gehoeren (NOLOGIN, leitstand/schema.mjs).
 * Nur sie bekommt hier Rechte, und nur auf die Spalten in LEITSTAND_SPALTEN. Laeuft
 * in einer Funktion des Lesers fremder Code (etwa ueber eine Zeilenrichtlinie, die
 * der Besitzer dieser Tabellen gesetzt hat), kann er nichts ausser diese Spalten lesen.
 *
 * Vergeben kann das nur, wer die Tabellen besitzt: der Abgleich beim Start (ohne
 * eigene Besitzerrolle) oder abgleichMigrieren. Sonst: nichts, ohne Fehler. Gibt es
 * den Leser nicht (kein Leitstand, Pruefungen ohne Rollen), passiert ebenfalls nichts.
 * `ohne`: Rollen, die hier nichts (mehr) lesen sollen - Dienst und Besitzer des
 * Leitstands bekamen das in einer frueheren Fassung; es wird zurueckgenommen.
 * `korrektor`: die zweite NOLOGIN-Rolle des Leitstands (Stufe 2, KORREKTOR_SPALTEN); ohne
 * die Rolle passiert auch hier nichts.
 * `moderator`: die dritte (Markt-Moderation, ADR 0101, MODERATOR_SPALTEN). Fehlt sie, obwohl es den
 * Leser gibt, steht eine Warnung im Log, und der Abgleich startet trotzdem: Ein Nachtlauf soll nicht
 * an einer Rolle scheitern, die nur der Leitstand braucht. Dessen Migration bricht dann ab.
 * Gibt zurueck, wem etwas gegeben wurde.
 */
export async function leitstandRechte(db, { leser = "leitstand_leser", korrektor = "leitstand_korrektor", moderator = "leitstand_moderator",
  ohne = ["leitstand_dienst", "leitstand"], warnen = console.warn } = {}) {
  const da = async (rolle) => !!rolle && ROLLENNAME.test(rolle)
    && (await db.abfrage("SELECT 1 FROM pg_roles WHERE rolname = $1", [rolle])).rows.length > 0;
  const eigen = (await db.abfrage(`SELECT pg_has_role(current_user, c.relowner, 'USAGE') AS ja FROM pg_class c
    WHERE c.oid = to_regclass('abgleich_profil')`)).rows[0]?.ja === true;
  if (!eigen) return [];
  const schema = (await db.abfrage("SELECT current_schema() AS s")).rows[0].s;
  const s = `"${String(schema).replace(/"/g, '""')}"`;
  const vergeben = [];
  for (const r of ohne) {
    if (r === leser || r === korrektor || !(await da(r))) continue;
    await db.transaktion(async (q) => { for (const t of Object.keys(LEITSTAND_SPALTEN)) await q(`REVOKE ALL ON ${t} FROM ${r}`); });
  }
  if (await da(leser)) {
    await db.transaktion(async (q) => {
      // USAGE auf "public" hat meist schon jeder; GRANT darauf darf nur dessen Besitzer.
      if (!(await q("SELECT has_schema_privilege($1, $2, 'USAGE') AS ja", [leser, schema])).rows[0].ja) await q(`GRANT USAGE ON SCHEMA ${s} TO ${leser}`);
      for (const [t, spalten] of Object.entries(LEITSTAND_SPALTEN)) {
        await q(`REVOKE ALL ON ${t} FROM ${leser}`);
        await q(`GRANT SELECT (${spalten.join(", ")}) ON ${t} TO ${leser}`);
      }
    });
    vergeben.push(leser);
  }
  // Der Korrektor (Stufe 2): Status und Werte der Bestenliste, sonst nichts.
  if (korrektor !== leser && await da(korrektor)) {
    await db.transaktion(async (q) => {
      if (!(await q("SELECT has_schema_privilege($1, $2, 'USAGE') AS ja", [korrektor, schema])).rows[0].ja) await q(`GRANT USAGE ON SCHEMA ${s} TO ${korrektor}`);
      for (const t of Object.keys(LEITSTAND_SPALTEN)) await q(`REVOKE ALL ON ${t} FROM ${korrektor}`);
      await q(`GRANT SELECT (${KORREKTOR_SPALTEN.lesen.join(", ")}), UPDATE (${KORREKTOR_SPALTEN.schreiben.join(", ")}) ON bestenliste_lauf TO ${korrektor}`);
    });
    vergeben.push(korrektor);
  }
  // Der Moderator (ADR 0101): die Spalten der Moderation am Markt, sonst nichts.
  if (moderator && moderator !== leser && moderator !== korrektor && await da(moderator)) {
    await db.transaktion(async (q) => {
      if (!(await q("SELECT has_schema_privilege($1, $2, 'USAGE') AS ja", [moderator, schema])).rows[0].ja) await q(`GRANT USAGE ON SCHEMA ${s} TO ${moderator}`);
      for (const t of Object.keys(LEITSTAND_SPALTEN)) await q(`REVOKE ALL ON ${t} FROM ${moderator}`);
      for (const [t, r] of Object.entries(MODERATOR_SPALTEN)) {
        await q(`REVOKE ALL ON ${t} FROM ${moderator}`);
        const rechte = [`SELECT (${r.lesen.join(", ")})`, r.schreiben ? `UPDATE (${r.schreiben.join(", ")})` : null,
          r.anlegen ? `INSERT (${r.anlegen.join(", ")})` : null, r.loeschen ? "DELETE" : null].filter(Boolean);
        await q(`GRANT ${rechte.join(", ")} ON ${t} TO ${moderator}`);
      }
    });
    vergeben.push(moderator);
  } else if (moderator && vergeben.includes(leser)) {
    warnen(`Leitstand: Die Rolle ${moderator} fehlt - die Markt-Moderation bekommt keine Rechte. Einmal anlegen: CREATE ROLE ${moderator} NOLOGIN;`
      + " danach den Abgleich neu starten (oder abgleich-einrichten.mjs migrieren). Der Abgleich laeuft auch so.");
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
