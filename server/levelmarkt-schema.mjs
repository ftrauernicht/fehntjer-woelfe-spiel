/**
 * DIE TABELLEN DES MARKTS IM ABGLEICH (ADR 0099) - eigene, benannte Migrationen.
 *
 * Getrennt von der nummerierten Liste in datenbank.mjs: Der Markt zaehlt in seiner eigenen
 * Tabelle `levelmarkt_migration` mit, so kommen sich andere Teile, die dort eine Migration
 * anhaengen, und der Markt nicht in die Quere (keine doppelte Nummer, keine Reihenfolge).
 * Jede Migration ist zusaetzlich fuer sich wiederholbar (IF NOT EXISTS).
 *
 * Wem was gehoert: Laeuft die Migration als Besitzer des Abgleichs (abgleich_besitzer,
 * server/abgleich-einrichten.mjs), gehoeren ihm auch diese Tabellen; die Laufzeitrolle
 * bekommt dort nur Datenrechte nach LEVELMARKT_RECHTE. Sonst legt der Abgleich sie beim
 * Start selbst an, wie seine anderen.
 *
 * Datensparsam: kein Freitext, kein Klarname, keine IP. Ein Level gehoert einer Profil-ID;
 * Stimmen, Meldungen und Favoriten sind je Profil und Level eine Zeile. Wird das Profil
 * geloescht, gehen seine Level und alles daran mit (ON DELETE CASCADE), ebenso seine
 * Stimmen, Meldungen und Favoriten an fremden Leveln.
 *
 * FUER DEN LEITSTAND (ADR 0101, Migration "moderation-1"): `markt_level.status` (wartet | pruefen |
 * offen | abgelehnt | ausgeblendet | entfernt), `grund`, `meldungen` (Zahl der offenen Meldungen
 * verschiedener Profile) und je Meldung `markt_meldung` (grund, zeit, erledigt). Freigabe entziehen
 * heisst `status = 'entfernt'`; zurueckholen `status = 'offen'` und die offenen Meldungen als erledigt
 * markieren (eine erledigte Meldung zaehlt nicht mehr; meldet dasselbe Profil neu, ist sie wieder offen).
 * `markt_sperre`: Profile, die nichts mehr einreichen, bewerten oder melden; ihre Level sieht niemand
 * ausser ihnen selbst. Geschrieben wird beides nur vom Leitstand (Rolle leitstand_moderator), die
 * Laufzeitrolle liest die Sperre nur.
 */

/** Nie eine bestehende aendern - eine neue mit neuem Namen anhaengen. */
const MIGRATIONEN = [
  {
    name: "markt-1-tabellen",
    sql: `CREATE TABLE IF NOT EXISTS markt_level (
       id          text     PRIMARY KEY,           -- zehn Zeichen, zufaellig (logik/levelmarkt.ts, MARKT_ID)
       profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       bauplan     text     NOT NULL,              -- der streng gelesene Bauplan als JSON
       pruefsumme  text     NOT NULL,              -- levelPruefsumme der Tabellen
       typ         text     NOT NULL,              -- allein | zuzweit
       groesse     integer  NOT NULL,              -- 250 | 350 | 450
       kulisse     text     NOT NULL,
       name_eigenschaft smallint NOT NULL,         -- Nummern in logik/levelnamen.ts
       name_ding   smallint NOT NULL,
       merkmale    text     NOT NULL DEFAULT '',   -- Nummern in MERKMALE, mit Komma
       lauf        text,                           -- der Lauf des Erbauers (Tasten), fuer Pruefung und Nachpruefung
       status      text     NOT NULL,              -- wartet | pruefen | offen | abgelehnt | ausgeblendet | entfernt
       grund       text,                           -- warum abgelehnt
       meldungen   integer  NOT NULL DEFAULT 0,    -- verschiedene Profile, die gemeldet haben
       eingereicht bigint   NOT NULL,
       geprueft    bigint,
       geaendert   bigint   NOT NULL,
       versuche    integer  NOT NULL DEFAULT 0,
       nicht_vor   bigint,                         -- Rueckoff des Pruefers
       pruefbau    text,                           -- welcher Bau der Pruefseite nachgespielt hat
       rang        smallint,                       -- was der Erbauer geschafft hat (1 Bronze .. 4 Platin)
       baelle      integer,
       zeit_ms     integer
     );
     CREATE UNIQUE INDEX IF NOT EXISTS markt_level_einmal ON markt_level (profil, pruefsumme);
     CREATE INDEX IF NOT EXISTS markt_level_status ON markt_level (status, eingereicht);
     CREATE INDEX IF NOT EXISTS markt_level_profil ON markt_level (profil);
     CREATE TABLE IF NOT EXISTS markt_bewertung (
       level_id    text     NOT NULL REFERENCES markt_level (id) ON DELETE CASCADE,
       profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       fussbaelle  smallint NOT NULL CHECK (fussbaelle BETWEEN 1 AND 5),
       geaendert   bigint   NOT NULL,
       PRIMARY KEY (level_id, profil)
     );
     CREATE INDEX IF NOT EXISTS markt_bewertung_profil ON markt_bewertung (profil);
     CREATE TABLE IF NOT EXISTS markt_meldung (
       level_id    text     NOT NULL REFERENCES markt_level (id) ON DELETE CASCADE,
       profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       grund       text     NOT NULL,              -- nicht-schaffbar | gemein | bild
       zeit        bigint   NOT NULL,
       PRIMARY KEY (level_id, profil)
     );
     CREATE INDEX IF NOT EXISTS markt_meldung_profil ON markt_meldung (profil, zeit);
     CREATE TABLE IF NOT EXISTS markt_favorit (
       level_id    text     NOT NULL REFERENCES markt_level (id) ON DELETE CASCADE,
       profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       zeit        bigint   NOT NULL,
       PRIMARY KEY (level_id, profil)
     );
     CREATE INDEX IF NOT EXISTS markt_favorit_profil ON markt_favorit (profil);`,
  },
  // Moderation im Leitstand (ADR 0101). Kein Grund und kein Name hier: was und warum, steht im
  // Protokoll des Leitstands. Eine Sperre geht mit dem Profil.
  {
    name: "moderation-1",
    sql: `CREATE TABLE IF NOT EXISTS markt_sperre (
       profil      text     PRIMARY KEY REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       seit        bigint   NOT NULL
     );
     ALTER TABLE markt_meldung ADD COLUMN IF NOT EXISTS erledigt bigint;`,
  },
  {
    // ZU ZWEIT GEBAUT (ADR 0102): Ein Level hat hoechstens einen zweiten Erbauer. Wird sein Profil
    // geloescht, bleibt das Level beim Halter, nur ohne den zweiten Namen (SET NULL). Die Zusage ist
    // eine Kennung, die der Dienst dem zweiten Kind fuer genau eine Pruefsumme gibt; sie gilt einmal
    // und hoechstens 30 Tage, und sie geht mit seinem Profil.
    name: "markt-2-miterbauer",
    sql: `ALTER TABLE markt_level ADD COLUMN IF NOT EXISTS miterbauer text REFERENCES abgleich_profil (id) ON DELETE SET NULL;
     CREATE INDEX IF NOT EXISTS markt_level_miterbauer ON markt_level (miterbauer) WHERE miterbauer IS NOT NULL;
     CREATE TABLE IF NOT EXISTS markt_zusage (
       zusage      text     PRIMARY KEY,           -- 32 Hex-Zeichen, zufaellig
       profil      text     NOT NULL REFERENCES abgleich_profil (id) ON DELETE CASCADE,
       pruefsumme  text     NOT NULL,              -- fuer genau diesen Bauplan
       bis         bigint   NOT NULL               -- danach gilt sie nicht mehr
     );
     CREATE INDEX IF NOT EXISTS markt_zusage_profil ON markt_zusage (profil, bis);
     CREATE INDEX IF NOT EXISTS markt_zusage_bis ON markt_zusage (bis);`,
  },
];

export const LEVELMARKT_MIGRATIONEN_ZAHL = MIGRATIONEN.length;

/** Was die Laufzeitrolle des Abgleichs (und des Pruefers) an den Tabellen des Markts darf: nur Daten. */
export const LEVELMARKT_RECHTE = {
  markt_level: "SELECT, INSERT, UPDATE, DELETE",
  markt_bewertung: "SELECT, INSERT, UPDATE, DELETE",
  markt_meldung: "SELECT, INSERT, UPDATE, DELETE",
  markt_favorit: "SELECT, INSERT, UPDATE, DELETE",
  // Die Sperre setzt nur der Leitstand; der Abgleich prueft sie nur (sonst hebt ein Fehler dort sie auf).
  markt_sperre: "SELECT",
  markt_zusage: "SELECT, INSERT, UPDATE, DELETE",
  levelmarkt_migration: "SELECT",
};

/** Eine eigene Sperre, damit zwei Container nicht gleichzeitig umbauen (verschieden von der des Abgleichs). */
const SPERRE = 52_0099;

/**
 * Zieht die Migrationen des Markts nach. Sind alle da, aendert es nichts am Schema (so startet
 * auch eine Laufzeitrolle ohne CREATE-Recht). Wirft mit Code 42501, wenn etwas fehlt und
 * diese Rolle nicht umbauen darf - datenbank.mjs macht daraus den Hinweis auf die Besitzerrolle.
 */
export async function levelmarktEinrichten(db) {
  const fertig = async (q) => {
    const namen = new Set((await q("SELECT name FROM levelmarkt_migration")).rows.map((z) => z.name));
    return MIGRATIONEN.every((m) => namen.has(m.name)) ? null : namen;
  };
  const da = (await db.abfrage("SELECT to_regclass('levelmarkt_migration') IS NOT NULL AS da")).rows[0].da;
  if (da && (await fertig(db.abfrage)) === null) return;
  await db.transaktion(async (q) => {
    await q("SELECT pg_advisory_xact_lock($1)", [SPERRE]);
    await q("CREATE TABLE IF NOT EXISTS levelmarkt_migration (name text PRIMARY KEY, zeit bigint NOT NULL)");
    const schon = (await fertig(q)) ?? new Set(MIGRATIONEN.map((m) => m.name));
    for (const m of MIGRATIONEN) {
      if (schon.has(m.name)) continue;
      for (const teil of m.sql.split(/;\s*(?:\n|$)/).map((t) => t.trim()).filter(Boolean)) await q(teil);
      await q("INSERT INTO levelmarkt_migration (name, zeit) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING", [m.name, Date.now()]);
    }
  });
}
