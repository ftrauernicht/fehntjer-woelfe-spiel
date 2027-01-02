/**
 * DER MARKT IM ABGLEICH-DIENST (ADR 0094 Stufe 3, ADR 0099).
 *
 * Wie die Bestenliste ein klar abgegrenzter Teil: eigene Tabellen (levelmarkt-schema.mjs),
 * eigene Wege, dieselbe Identitaet (Profil-ID und Geheimnis, ADR 0052). Eingeschaltet mit
 * ABGLEICH_MARKT=an; sonst gibt es die Wege nicht.
 *
 * Wege (alles POST mit JSON, wie der Abgleich):
 *   /markt/einreichen    {id, geheimnis, bauplan, lauf, merkmale, zusage?} -> {level, status, miterbauer}
 *   /markt/zusage        {id, geheimnis, pruefsumme}               -> {zusage}
 *   /markt/liste         {reiter, typ?, seite?, id?, geheimnis?}   -> {karten, mehr}
 *   /markt/level         {level, id?, geheimnis?}                  -> {karte, bauplan}
 *   /markt/bewerten      {id, geheimnis, level, fussbaelle}        -> {summe, stimmen, meineStimme}
 *   /markt/melden        {id, geheimnis, level, grund}             -> {ok, ausgeblendet}
 *   /markt/favorit       {id, geheimnis, level, an}                -> {favorit}
 *   /markt/favoriten     {id, geheimnis}                           -> {karten}
 *   /markt/zurueckziehen {id, geheimnis, level}                    -> {ok}
 *
 * EINGEREICHT WIRD NUR, WAS DER ERBAUER SELBST GESCHAFFT HAT (Entscheidung des Betreibers):
 * Bauplan und Lauf kommen zusammen; der Dienst liest beide streng (logik/levelmarkt-einreichen.ts)
 * und stellt das Level in die Warteschlange. Der Pruef-Arbeiter (server/pruefer/arbeiter.mjs)
 * spielt den Lauf Bild fuer Bild nach und prueft die Regeln des Levelmakers; erst dann steht
 * das Level im Markt ("offen"). Kein Bot.
 *
 * Melden: je Profil einmal je Level, mit festem Grund. Bei der dritten offenen Meldung eines anderen
 * Profils ist das Level ausgeblendet, bis der Betreiber entscheidet (Leitstand, ADR 0101). Holt er es
 * zurueck, sind die Meldungen erledigt; ausgeblendet wird es erst wieder nach drei neuen.
 *
 * GESPERRTE ERBAUER (markt_sperre, ADR 0101): Ein gesperrtes Profil reicht nichts mehr ein (403,
 * im Spiel ein neutraler Satz), seine Stimmen und Meldungen zaehlen nicht (die Antwort sieht aus wie
 * immer, das Kind bekommt keinen Hinweis), und seine Level sieht niemand ausser ihm selbst - auch die,
 * die es zu zweit gebaut hat, gleich ob als Halter oder als zweiter Erbauer (ADR 0102). Zusagen gibt es
 * fuer ein gesperrtes Profil keine. Der Status
 * der Level bleibt dabei unberuehrt: Entsperren macht alles sichtbar, was nicht einzeln entzogen ist.
 *
 * Gespeichert wird kein Name und kein Freitext: Der Name eines Levels sind zwei Nummern in den
 * Wortlisten, der Erbauer erscheint mit dem Namen, den die Bestenliste zeigt (aus dem Stand
 * seines Profils, nur aus der Wortliste, sonst "Treuer Wolf"), dazu seiner Nummer.
 *
 * ZU ZWEIT GEBAUT (ADR 0102): Ein Level kann einen zweiten Erbauer haben. Sein Geraet holt beim
 * gemeinsamen Durchspielen eine ZUSAGE fuer genau diese Pruefsumme (/markt/zusage) - nur, wenn
 * dort die Eltern das Teilen im Markt erlauben. Die Kennung reist ueber den Treff zum Halter, und
 * der reicht sie mit dem Level ein. Sie gilt einmal, fuer ein anderes Profil als das des Halters,
 * hoechstens 30 Tage. Beide sehen das Level unter "Meine", beide duerfen es zurueckziehen; keiner
 * von beiden bewertet oder meldet es. Wird der zweite Erbauer geloescht, bleibt das Level beim
 * Halter ohne seinen Namen; wird der Halter geloescht, geht das Level (wie in ADR 0099).
 */
import { randomBytes } from "node:crypto";
import { anzeigeName, rangWert } from "../src/logik/bestenliste.ts";
import { einreichungPruefen } from "../src/logik/levelmarkt-einreichen.ts";
import {
  BELIEBT, BESTE, istMarktId, MARKT, MARKT_ID_ZEICHEN, MELDEGRUENDE, REITER, TYPEN,
} from "../src/logik/levelmarkt.ts";

/** Voreinstellungen; die Pruefungen setzen kleinere. Im Speicher, je Zeitfenster, ohne IP auf Platte. */
export const LEVELMARKT_GRENZEN = {
  /** Einreichungen je IP und Stunde. */
  einreichenJeIp: 12,
  /** Einreichungen je Profil in 24 Stunden (Betreiber: drei am Tag). */
  einreichenJeTag: MARKT.einreichenJeTag,
  /** So viele Level eines Profils im Markt. */
  imMarktJeProfil: MARKT.imMarktJeProfil,
  /** Meldungen je Profil in 24 Stunden. */
  meldenJeTag: 10,
  /** Meldungen je IP und Stunde. */
  meldenJeIp: 30,
  /** Stimmen (auch geaenderte) je Profil und Stunde. */
  bewertenJeStunde: 60,
  /** Stimmen und Favoriten je IP und Stunde. */
  bewertenJeIp: 300,
  /** Abgelehnte Level: so lange sieht der Erbauer noch, warum. */
  abgelehntBehaltenMs: 7 * 24 * 3600 * 1000,
  /**
   * Vom Betreiber entfernte Level und die Level gesperrter Erbauer (ADR 0101): so lange bleiben sie fuer
   * den Leitstand stehen (Zurueckholen, Entsperren, Nachfragen), dann sind sie endgueltig weg (ADR 0109).
   */
  entferntBehaltenMs: 90 * 24 * 3600 * 1000,
  /** Zusagen fuers gemeinsame Bauen (ADR 0102): so viele je Profil und Stunde, und so lange gelten sie. */
  zusagenJeStunde: 20,
  zusageGiltMs: 30 * 24 * 3600 * 1000,
};

/** Fuer den Koerper der Anfrage: ein Bauplan (512 KiB) und ein Lauf (2 MiB) passen hinein. */
export const EINREICHEN_HOECHSTENS = (512 + 2048) * 1024 + 8192;

/**
 * Fuer andere zu sehen: im Markt, und kein Erbauer ist gesperrt - bei einem zu zweit gebauten Level
 * reicht einer der beiden (ADR 0102). `l` ist markt_level.
 */
const SICHTBAR = "l.status = 'offen' AND NOT EXISTS (SELECT 1 FROM markt_sperre s WHERE s.profil = l.profil OR s.profil = l.miterbauer)";

const neueId = () => [...randomBytes(10)].map((b) => MARKT_ID_ZEICHEN[b & 31]).join("");

/** Das Profil aus dem Stand im Abgleich (Name und Wolf), oder null: dann "Treuer Wolf". */
function standProfil(stand) {
  try { return JSON.parse(stand)?.profil ?? null; } catch { return null; }
}

/**
 * Die Zeile als Karte fuer das Spiel (logik/levelmarkt.ts, MarktKarte). `namen`: Namen vom Betreiber
 * (Map Profil -> Name, betreiber-teil.mjs `betreiberNamen`) - sie gelten fuer Erbauer und Miterbauer
 * wie in der Bestenliste, sonst der Name aus der Wortliste (ADR 0099, Nachtrag "Namen vom Betreiber").
 */
const TAG_MS = 24 * 3600 * 1000;
function karteAus(z, ich = null, namen = new Map()) {
  const profil = standProfil(z.stand);
  const k = {
    id: z.id, name: [Number(z.name_eigenschaft), Number(z.name_ding)], typ: z.typ, groesse: Number(z.groesse), kulisse: z.kulisse,
    merkmale: z.merkmale ? z.merkmale.split(",").map(Number) : [], erbauer: anzeigeName(profil, z.profil, namen.get(z.profil) ?? null),
    ...(z.miterbauer ? { miterbauer: anzeigeName(standProfil(z.mit_stand), z.miterbauer, namen.get(z.miterbauer) ?? null) } : {}),
    // Wann eingereicht, nur auf den Tag genau (UTC): Die genaue Zeit ordnet intern, hinaus geht sie nicht (ADR 0109).
    summe: Number(z.summe ?? 0), stimmen: Number(z.stimmen ?? 0), eingereicht: Math.floor(Number(z.eingereicht) / TAG_MS) * TAG_MS,
  };
  if (ich !== null && (z.profil === ich || z.miterbauer === ich)) Object.assign(k, { eigen: true, status: z.status, ...(z.grund ? { grund: z.grund } : {}) });
  if (ich !== null && z.miterbauer === ich && z.profil !== ich) k.ichMit = true;
  if (z.favorit) k.favorit = true;
  if (z.meine_stimme) k.meineStimme = Number(z.meine_stimme);
  // Was der Erbauer beim Einreichen geschafft hat, geht nicht mehr hinaus (ADR 0109): Das Spiel zeigt es nirgends,
  // und eine Zeit je Level und Kind ist mehr, als der Markt braucht. Der Leitstand sieht es weiter.
  return k;
}

/**
 * Die Spalten einer Karte. $1 ist das fragende Profil (oder NULL), $2 die Grenze fuer "beliebt".
 * Zaehlt Stimmen und Favoriten je Level einmal, mit Unterabfragen statt Verbund (wenige Level je Seite).
 */
const KARTE = `l.id, l.profil, l.name_eigenschaft, l.name_ding, l.typ, l.groesse, l.kulisse, l.merkmale, l.status, l.grund,
  l.eingereicht, l.rang, l.baelle, l.zeit_ms, p.stand, l.miterbauer, p2.stand AS mit_stand,
  coalesce(s.stimmen, 0) AS stimmen, coalesce(s.summe, 0) AS summe, coalesce(s.neu, 0) AS neue_stimmen,
  coalesce(f.neu, 0) AS neue_favoriten,
  EXISTS (SELECT 1 FROM markt_favorit x WHERE x.level_id = l.id AND x.profil = $1) AS favorit,
  (SELECT fussbaelle FROM markt_bewertung y WHERE y.level_id = l.id AND y.profil = $1) AS meine_stimme`;
const VON = `markt_level l JOIN abgleich_profil p ON p.id = l.profil
  LEFT JOIN abgleich_profil p2 ON p2.id = l.miterbauer
  LEFT JOIN (SELECT level_id, count(*)::int AS stimmen, sum(fussbaelle)::int AS summe,
                    count(*) FILTER (WHERE geaendert > $2)::int AS neu FROM markt_bewertung GROUP BY level_id) s ON s.level_id = l.id
  LEFT JOIN (SELECT level_id, count(*) FILTER (WHERE zeit > $2)::int AS neu FROM markt_favorit GROUP BY level_id) f ON f.level_id = l.id`;

const ORDNUNG = {
  neu: "l.eingereicht DESC, l.id",
  beliebt: `(${BELIEBT.favorit} * coalesce(f.neu, 0) + ${BELIEBT.stimme} * coalesce(s.neu, 0)) DESC, l.eingereicht DESC, l.id`,
  beste: `((coalesce(s.summe, 0) + ${BESTE.vorabStimmen * BESTE.vorabSchnitt})::float8 / (coalesce(s.stimmen, 0) + ${BESTE.vorabStimmen})) DESC,
          coalesce(s.stimmen, 0) DESC, l.eingereicht DESC, l.id`,
  meine: "l.eingereicht DESC, l.id",
};

/**
 * Die Wege fuer den Dienst. `anmelden(q, id, geheimnis)`, `Fehler` und `zaehler` kommen aus
 * abgleich-dienst.mjs, wie bei der Bestenliste.
 */
export function levelmarktWege({ db, uhr, grenzen = {}, anmelden, Fehler, zaehler, betreiberNamen = async () => new Map() }) {
  const G = { ...LEVELMARKT_GRENZEN, ...grenzen };
  const einreichenIp = zaehler(3600_000, uhr), meldenIp = zaehler(3600_000, uhr), bewertenIp = zaehler(3600_000, uhr);
  const bewertenProfil = zaehler(3600_000, uhr), zusageProfil = zaehler(3600_000, uhr);
  const beliebtAb = () => uhr() - BELIEBT.tage * 24 * 3600_000;
  /** Die Karten dieser Zeilen, mit den Namen vom Betreiber fuer alle Erbauer und Miterbauer darin (eine Abfrage). */
  const karten = async (q, rows, ich) => {
    const namen = await betreiberNamen(q, rows.flatMap((z) => (z.miterbauer ? [z.profil, z.miterbauer] : [z.profil])));
    return rows.map((z) => karteAus(z, ich, namen));
  };

  /** Ein Level, das man spielen, bewerten oder melden kann: fuer andere sichtbar, oder das eigene. */
  async function levelHolen(q, level, ich, { sperren = false } = {}) {
    if (!istMarktId(level)) throw new Fehler(400, "Level unbekannt");
    const z = (await q(`SELECT l.id, l.profil, l.miterbauer, l.status, (${SICHTBAR}) AS sichtbar FROM markt_level l WHERE l.id = $1${sperren ? " FOR UPDATE OF l" : ""}`,
      [level])).rows[0];
    const eigen = ich !== null && (z?.profil === ich || z?.miterbauer === ich);
    if (!z || (!z.sichtbar && !eigen)) throw new Fehler(404, "Level nicht im Markt");
    return z;
  }
  /** Hat der Betreiber dieses Profil im Markt gesperrt? */
  const gesperrt = async (q, id) => (await q("SELECT 1 FROM markt_sperre WHERE profil = $1", [id])).rows.length > 0;

  /**
   * Die Zusage des zweiten Erbauers einloesen (ADR 0102): gueltig, fuer diese Pruefsumme, von einem
   * anderen Profil. Dann ist sie verbraucht. Sonst null - eingereicht wird trotzdem, nur ohne zweiten Namen.
   */
  async function zusageEinloesen(q, zusage, pruefsumme, ich) {
    if (typeof zusage !== "string" || !/^[0-9a-f]{32}$/.test(zusage)) return null;
    const r = await q("DELETE FROM markt_zusage WHERE zusage = $1 AND pruefsumme = $2 AND bis > $3 AND profil <> $4 RETURNING profil",
      [zusage, pruefsumme, uhr(), ich]);
    return r.rows[0]?.profil ?? null;
  }

  const wege = {
    "POST /markt/einreichen": async ({ id, geheimnis, bauplan, lauf, merkmale, zusage }, ip) => {
      if (einreichenIp.zaehlen(ip) > G.einreichenJeIp) throw new Fehler(429, "Zu viele Einreichungen");
      // Zuerst, wer einreicht: Ein gesperrtes Profil (ADR 0101) bekommt einen eigenen Code, aus dem das Spiel
      // einen freundlichen, neutralen Satz macht - vor dem teuren Lesen des Laufs.
      await db.transaktion(async (q) => {
        await anmelden(q, id, geheimnis);
        if (await gesperrt(q, id)) throw new Fehler(403, "Einreichen ruht");
      });
      const e = einreichungPruefen({ bauplan, lauf, merkmale });
      if (!e.ok) throw new Fehler(400, `Nicht einzureichen (${e.fehler}${e.gruende ? `: ${e.gruende.map((g) => g.wo).join("; ")}` : ""})`);
      return db.transaktion(async (q) => {
        await anmelden(q, id, geheimnis, { sperren: true });
        // Noch einmal unter der Sperre der Zeile: Der Betreiber kann inzwischen gesperrt haben.
        if (await gesperrt(q, id)) throw new Fehler(403, "Einreichen ruht");
        const schon = (await q("SELECT id, status, grund, miterbauer FROM markt_level WHERE profil = $1 AND pruefsumme = $2", [id, e.pruefsumme])).rows[0];
        // Zu zweit gebaut: Die Zusage gilt nur einmal. Kam das Level schon mit ihr an, bleibt der Name.
        const mit = (schon?.miterbauer ? null : await zusageEinloesen(q, zusage, e.pruefsumme, id)) ?? schon?.miterbauer ?? null;
        // Dasselbe Level noch einmal: dieselbe Antwort, kein zweiter Eintrag (auch nach einem Netzfehler).
        if (schon && schon.status !== "abgelehnt") {
          if (mit && !schon.miterbauer) await q("UPDATE markt_level SET miterbauer = $2 WHERE id = $1", [schon.id, mit]);
          return { level: schon.id, status: schon.status, miterbauer: mit !== null };
        }
        const jetzt = uhr();
        const z = (await q(`SELECT count(*) FILTER (WHERE eingereicht > $2)::int AS heute,
                                   count(*) FILTER (WHERE status IN ('wartet', 'pruefen', 'offen', 'ausgeblendet'))::int AS im_markt
                            FROM markt_level WHERE profil = $1`, [id, jetzt - 24 * 3600_000])).rows[0];
        if (z.heute >= G.einreichenJeTag) throw new Fehler(429, "Heute schon genug eingereicht");
        if (z.im_markt >= G.imMarktJeProfil) throw new Fehler(409, "Schon genug Level im Markt");
        const k = e.bauplan.kopf, text = JSON.stringify(e.bauplan), laufText = JSON.stringify(e.lauf.lauf);
        // Ein abgelehntes Level mit derselben Pruefsumme kommt neu in die Pruefung (etwa nach einem neuen Lauf).
        if (schon) {
          await q(`UPDATE markt_level SET bauplan = $2, lauf = $3, merkmale = $4, status = 'wartet', grund = NULL, eingereicht = $5,
                     geaendert = $5, versuche = 0, nicht_vor = NULL, geprueft = NULL, rang = NULL, baelle = NULL, zeit_ms = NULL, miterbauer = $6
                   WHERE id = $1`, [schon.id, text, laufText, e.merkmale.join(","), jetzt, mit]);
          return { level: schon.id, status: "wartet", miterbauer: mit !== null };
        }
        for (;;) {
          const neu = neueId();
          const r = await q(`INSERT INTO markt_level (id, profil, bauplan, pruefsumme, typ, groesse, kulisse, name_eigenschaft, name_ding,
                               merkmale, lauf, status, eingereicht, geaendert, miterbauer)
                             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'wartet', $12, $12, $13) ON CONFLICT (id) DO NOTHING`,
            [neu, id, text, e.pruefsumme, k.typ, k.groesse, k.kulisse, k.name[0], k.name[1], e.merkmale.join(","), laufText, jetzt, mit]);
          if (r.rowCount === 1) return { level: neu, status: "wartet", miterbauer: mit !== null };
        }
      });
    },

    "POST /markt/zusage": ({ id, geheimnis, pruefsumme }) => db.transaktion(async (q) => {
      if (typeof pruefsumme !== "string" || !/^[0-9a-f]{8}$/.test(pruefsumme)) throw new Fehler(400, "Pruefsumme unbekannt");
      await anmelden(q, id, geheimnis);
      if (zusageProfil.zaehlen(id) > G.zusagenJeStunde) throw new Fehler(429, "Zu viele Zusagen");
      // Gesperrt (ADR 0101): keine Zusage. Das Spiel sagt nur, dass der Name nicht dabeisteht.
      if (await gesperrt(q, id)) throw new Fehler(403, "Zusage ruht");
      const jetzt = uhr();
      // Je Profil und Pruefsumme eine: Eine neue ersetzt die alte (das Kind hat noch einmal durchgespielt).
      await q("DELETE FROM markt_zusage WHERE (profil = $1 AND pruefsumme = $2) OR bis <= $3", [id, pruefsumme, jetzt]);
      const zusage = randomBytes(16).toString("hex");
      await q("INSERT INTO markt_zusage (zusage, profil, pruefsumme, bis) VALUES ($1, $2, $3, $4)", [zusage, id, pruefsumme, jetzt + G.zusageGiltMs]);
      return { zusage };
    }),

    "POST /markt/liste": ({ reiter, typ = "alle", seite = 0, id, geheimnis }) => db.transaktion(async (q) => {
      if (!REITER.includes(reiter) || !TYPEN.includes(typ)) throw new Fehler(400, "Reiter oder Typ unbekannt");
      if (!Number.isInteger(seite) || seite < 0 || seite >= MARKT.seitenHoechstens) throw new Fehler(400, "Seite unbekannt");
      let ich = null;
      if (id !== undefined || reiter === "meine") { await anmelden(q, id, geheimnis); ich = id; }
      const bed = [reiter === "meine" ? "(l.profil = $1 OR l.miterbauer = $1) AND l.status <> 'entfernt'" : SICHTBAR];
      const werte = [ich, beliebtAb()];
      if (typ !== "alle") { werte.push(typ); bed.push(`l.typ = $${werte.length}`); }
      werte.push(MARKT.jeSeite + 1, seite * MARKT.jeSeite);
      const { rows } = await q(`SELECT ${KARTE} FROM ${VON} WHERE ${bed.join(" AND ")}
          ORDER BY ${ORDNUNG[reiter]} LIMIT $${werte.length - 1} OFFSET $${werte.length}`, werte);
      return { karten: await karten(q, rows.slice(0, MARKT.jeSeite), ich), mehr: rows.length > MARKT.jeSeite };
    }),

    "POST /markt/level": ({ level, id, geheimnis }) => db.transaktion(async (q) => {
      let ich = null;
      if (id !== undefined) { await anmelden(q, id, geheimnis); ich = id; }
      await levelHolen(q, level, ich);
      const z = (await q(`SELECT ${KARTE}, l.bauplan FROM ${VON} WHERE l.id = $3`, [ich, beliebtAb(), level])).rows[0];
      return { karte: (await karten(q, [z], ich))[0], bauplan: JSON.parse(z.bauplan) };
    }),

    "POST /markt/bewerten": async ({ id, geheimnis, level, fussbaelle }, ip) => {
      if (bewertenIp.zaehlen(ip) > G.bewertenJeIp) throw new Fehler(429, "Zu viele Stimmen");
      if (!Number.isInteger(fussbaelle) || fussbaelle < 1 || fussbaelle > 5) throw new Fehler(400, "1 bis 5 Fussbaelle");
      return db.transaktion(async (q) => {
        await anmelden(q, id, geheimnis);
        const l = await levelHolen(q, level, id);
        if (l.profil === id || l.miterbauer === id) throw new Fehler(403, "Das eigene Level bewertet man nicht");
        if (!l.sichtbar) throw new Fehler(404, "Level nicht im Markt");
        if (bewertenProfil.zaehlen(id) > G.bewertenJeStunde) throw new Fehler(429, "Zu viele Stimmen");
        if (!(await gesperrt(q, id))) await q(`INSERT INTO markt_bewertung (level_id, profil, fussbaelle, geaendert) VALUES ($1, $2, $3, $4)
                 ON CONFLICT (level_id, profil) DO UPDATE SET fussbaelle = $3, geaendert = $4`, [level, id, fussbaelle, uhr()]);
        const s = (await q("SELECT count(*)::int AS stimmen, coalesce(sum(fussbaelle), 0)::int AS summe FROM markt_bewertung WHERE level_id = $1", [level])).rows[0];
        return { summe: s.summe, stimmen: s.stimmen, meineStimme: fussbaelle };
      });
    },

    "POST /markt/melden": async ({ id, geheimnis, level, grund }, ip) => {
      if (meldenIp.zaehlen(ip) > G.meldenJeIp) throw new Fehler(429, "Zu viele Meldungen");
      if (!MELDEGRUENDE.includes(grund)) throw new Fehler(400, "Grund unbekannt");
      return db.transaktion(async (q) => {
        await anmelden(q, id, geheimnis);
        const l = await levelHolen(q, level, id, { sperren: true });
        if (l.profil === id || l.miterbauer === id) throw new Fehler(403, "Das eigene Level meldet man nicht");
        const jetzt = uhr();
        const heute = (await q("SELECT count(*)::int AS n FROM markt_meldung WHERE profil = $1 AND zeit > $2", [id, jetzt - 24 * 3600_000])).rows[0].n;
        if (heute >= G.meldenJeTag) throw new Fehler(429, "Heute schon genug gemeldet");
        // Gesperrt: zaehlt nicht, die Antwort sieht aus wie immer.
        if (await gesperrt(q, id)) return { ok: true, ausgeblendet: false };
        // Je Profil eine offene Meldung je Level: Wer zweimal meldet, zaehlt einmal (der erste Grund bleibt).
        // War seine Meldung schon erledigt (der Betreiber hat das Level zurueckgeholt), ist sie wieder offen.
        await q(`INSERT INTO markt_meldung (level_id, profil, grund, zeit) VALUES ($1, $2, $3, $4) ON CONFLICT (level_id, profil)
                 DO UPDATE SET grund = EXCLUDED.grund, zeit = EXCLUDED.zeit, erledigt = NULL WHERE markt_meldung.erledigt IS NOT NULL`,
          [level, id, grund, jetzt]);
        const n = (await q("SELECT count(*)::int AS n FROM markt_meldung WHERE level_id = $1 AND erledigt IS NULL", [level])).rows[0].n;
        const aus = n >= MARKT.ausblendenAb;
        await q(`UPDATE markt_level SET meldungen = $2, status = CASE WHEN $3 AND status = 'offen' THEN 'ausgeblendet' ELSE status END,
                   geaendert = CASE WHEN $3 AND status = 'offen' THEN $4 ELSE geaendert END WHERE id = $1`, [level, n, aus, jetzt]);
        return { ok: true, ausgeblendet: aus };
      });
    },

    "POST /markt/favorit": async ({ id, geheimnis, level, an }, ip) => {
      if (bewertenIp.zaehlen(ip) > G.bewertenJeIp) throw new Fehler(429, "Zu viele Anfragen");
      if (typeof an !== "boolean") throw new Fehler(400, "an ist true oder false");
      return db.transaktion(async (q) => {
        await anmelden(q, id, geheimnis);
        if (!an) {
          if (!istMarktId(level)) throw new Fehler(400, "Level unbekannt");
          await q("DELETE FROM markt_favorit WHERE level_id = $1 AND profil = $2", [level, id]);
          return { favorit: false };
        }
        const l = await levelHolen(q, level, id);
        if (!l.sichtbar) throw new Fehler(404, "Level nicht im Markt");
        const n = (await q("SELECT count(*)::int AS n FROM markt_favorit WHERE profil = $1", [id])).rows[0].n;
        if (n >= MARKT.favoritenHoechstens) throw new Fehler(409, "Schon genug Favoriten");
        await q("INSERT INTO markt_favorit (level_id, profil, zeit) VALUES ($1, $2, $3) ON CONFLICT (level_id, profil) DO NOTHING", [level, id, uhr()]);
        return { favorit: true };
      });
    },

    "POST /markt/favoriten": ({ id, geheimnis }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis);
      const { rows } = await q(`SELECT ${KARTE} FROM ${VON} JOIN markt_favorit m ON m.level_id = l.id AND m.profil = $1
          WHERE ${SICHTBAR} ORDER BY m.zeit DESC LIMIT ${MARKT.favoritenHoechstens}`, [id, beliebtAb()]);
      return { karten: await karten(q, rows, id) };
    }),

    "POST /markt/zurueckziehen": ({ id, geheimnis, level }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis);
      if (!istMarktId(level)) throw new Fehler(400, "Level unbekannt");
      // Nur das eigene - zu zweit gebaut darf jeder der beiden (ADR 0102). Was der Betreiber entfernt hat, bleibt fuer den Leitstand stehen.
      const r = await q("DELETE FROM markt_level WHERE id = $1 AND (profil = $2 OR miterbauer = $2) AND status <> 'entfernt'", [level, id]);
      if (r.rowCount === 0) throw new Fehler(404, "Level unbekannt");
      return { ok: true };
    }),
  };

  return {
    wege,
    hoechstens: (weg) => (weg === "POST /markt/einreichen" ? EINREICHEN_HOECHSTENS : null),
    /** Stuendlich: abgelehnte Level nach ihrer Frist weg; Zaehler im Speicher aufraeumen. */
    async aufraeumen() {
      await db.abfrage("DELETE FROM markt_level WHERE status = 'abgelehnt' AND geaendert < $1", [uhr() - G.abgelehntBehaltenMs]);
      // Entfernt oder gesperrt seit mehr als 90 Tagen: endgueltig loeschen, samt Stimmen, Favoriten und Meldungen (CASCADE).
      const frist = uhr() - G.entferntBehaltenMs;
      await db.abfrage("DELETE FROM markt_level WHERE status = 'entfernt' AND geaendert < $1", [frist]);
      await db.abfrage(`DELETE FROM markt_level l WHERE EXISTS (SELECT 1 FROM markt_sperre s
                          WHERE (s.profil = l.profil OR s.profil = l.miterbauer) AND s.seit < $1)`, [frist]);
      await db.abfrage("DELETE FROM markt_zusage WHERE bis <= $1", [uhr()]);
      for (const z of [einreichenIp, meldenIp, bewertenIp, bewertenProfil, zusageProfil]) z.aufraeumen();
    },
  };
}

// --- FUER DEN PRUEF-ARBEITER ----------------------------------------------------------

/** Das naechste wartende Level holen und als "pruefen" markieren (SKIP LOCKED, wie die Bestenliste). */
export async function naechstesMarktLevel(db, uhr) {
  const { rows } = await db.abfrage(`UPDATE markt_level SET status = 'pruefen', geaendert = $1, versuche = versuche + 1
      WHERE id = (SELECT id FROM markt_level WHERE status = 'wartet' AND (nicht_vor IS NULL OR nicht_vor <= $1)
                  ORDER BY eingereicht LIMIT 1 FOR UPDATE SKIP LOCKED)
      RETURNING id, lauf, bauplan`, [uhr()]);
  return rows[0] ? { id: rows[0].id, lauf: JSON.parse(rows[0].lauf), bauplan: JSON.parse(rows[0].bauplan) } : null;
}

/** Das Urteil (logik/levelmarkt-einreichen.ts, marktUrteil): offen oder abgelehnt. */
export async function marktUrteilEintragen(db, uhr, id, urteil, pruefbau) {
  const jetzt = uhr();
  const r = urteil.ok
    ? await db.abfrage(`UPDATE markt_level SET status = 'offen', grund = NULL, geprueft = $2, geaendert = $2, pruefbau = $3,
                          rang = $4, baelle = $5, zeit_ms = $6 WHERE id = $1 AND status = 'pruefen'`,
      [id, jetzt, pruefbau, rangWert(urteil.rang), urteil.baelle, urteil.zeitMs])
    : await db.abfrage(`UPDATE markt_level SET status = 'abgelehnt', grund = $2, geprueft = $3, geaendert = $3, pruefbau = $4, lauf = NULL
                        WHERE id = $1 AND status = 'pruefen'`, [id, urteil.grund, jetzt, pruefbau]);
  return r.rowCount === 1 ? (urteil.ok ? "offen" : "abgelehnt") : null;
}

/**
 * Zurueck in die Warteschlange - wie bei der Bestenliste (ADR 0080): technisch zaehlt nicht; sonst
 * nach `versuche` Versuchen abgelehnt, vorher mit wachsendem Rueckoff.
 */
export async function marktZurueckstellen(db, uhr, id, { technisch = false, versuche = 3, grund = "zeit", rueckoffMs = 60_000, hoechstensMs = 6 * 3600_000 } = {}) {
  if (technisch) {
    await db.abfrage("UPDATE markt_level SET status = 'wartet', versuche = greatest(versuche - 1, 0), geaendert = $2 WHERE id = $1 AND status = 'pruefen'", [id, uhr()]);
    return "wartet";
  }
  const { rows } = await db.abfrage(`UPDATE markt_level SET status = CASE WHEN versuche >= $3 THEN 'abgelehnt' ELSE 'wartet' END,
      grund = CASE WHEN versuche >= $3 THEN $4 ELSE NULL END, lauf = CASE WHEN versuche >= $3 THEN NULL ELSE lauf END, geaendert = $2,
      nicht_vor = CASE WHEN versuche >= $3 THEN NULL ELSE $2 + least($5 * power(2, greatest(versuche - 1, 0)), $6)::bigint END
    WHERE id = $1 AND status = 'pruefen' RETURNING status`, [id, uhr(), versuche, grund, rueckoffMs, hoechstensMs]);
  return rows[0]?.status ?? null;
}

/** Haengen gebliebene Pruefungen nach der doppelten Frist zurueck - nie verworfen. */
export async function marktHaengendeLoesen(db, uhr, fristMs) {
  const jetzt = uhr();
  await db.abfrage(`UPDATE markt_level SET status = 'wartet', geaendert = $2, versuche = greatest(versuche - 1, 0)
    WHERE status = 'pruefen' AND geaendert < $1`, [jetzt - fristMs, jetzt]);
}
