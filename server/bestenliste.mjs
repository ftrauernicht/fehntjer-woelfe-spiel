/**
 * DIE WELTWEITE BESTENLISTE IM ABGLEICH-DIENST (ADR 0060).
 *
 * Ein klar abgegrenzter Teil neben dem Abgleich: eigene Tabelle, eigene Wege,
 * dieselbe Identitaet (Profil-ID und Geheimnis aus ADR 0052). Das Geraet
 * reicht einen Lauf ein (Startzustand und Eingaben, src/logik/lauf.ts); er
 * kommt in eine Warteschlange in der Datenbank. Nachgespielt wird er vom
 * Pruef-Arbeiter (server/pruefer/), nicht hier: Das kostet Sekunden Rechenzeit,
 * und der Dienst soll in der Zeit weiter antworten.
 *
 * Wege (alles POST mit JSON, wie der Abgleich):
 *   /bestenliste/lauf   {id, geheimnis, lauf}                      -> {nr, status, grund?}
 *   /bestenliste/stand  {id, geheimnis, nummern}                   -> {laeufe: [...]}
 *   /bestenliste/liste  {level, kategorie, levelPruefsumme?, id?, geheimnis?}
 *                                          -> {eintraege (die ersten zehn), eigen, gesamt, ...}
 *
 * Gespeichert wird je Lauf: das Profil (ID), Level, Leveldaten-Pruefsumme,
 * Kategorie, Status, die nachgespielten Werte, wann eingereicht, und der Lauf
 * selbst, solange er gebraucht wird (in der Warteschlange und als bester
 * eingetragener Lauf, damit eine neue Spielfassung ihn nachpruefen kann).
 * Keine IP, kein Geraet, kein neuer Name: Der Name kommt aus dem Stand des
 * Profils, das ohnehin beim Dienst liegt, und nur, wenn er aus den Wortlisten
 * stammt. Wird das Profil geloescht, gehen seine Laeufe mit (ON DELETE CASCADE).
 */
import { createHash } from "node:crypto";
import { anzeigeName, besser, listenName, LISTE_LAENGE, KATEGORIEN, rangAusWert, rangWert } from "../src/logik/bestenliste.ts";
import { LISTEN_LEVEL, laufPruefen } from "../src/logik/lauf.ts";
import { levelEintrag } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";

/** Voreinstellungen; die Pruefungen setzen kleinere. */
export const BESTENLISTE_GRENZEN = {
  /** Einreichungen je IP und Stunde (nur im Speicher). */
  einreichenJeIp: 30,
  /** Einreichungen je Profil in 24 Stunden. */
  einreichenJeProfil: 40,
  /** So viele Laeufe eines Profils duerfen zugleich auf die Pruefung warten. */
  offenJeProfil: 3,
  /** Abgelehnte und ueberholte Laeufe: so lange ist ihr Status noch abrufbar. */
  erledigtBehaltenMs: 7 * 24 * 3600 * 1000,
};

/** Die Pruefsumme der Leveldaten, wie dieser Bau sie kennt. */
const AKTUELL = new Map(LISTEN_LEVEL.map((l) => [l, levelPruefsumme(levelEintrag(l).daten)]));
export const aktuelleSumme = (level) => AKTUELL.get(level) ?? null;

const kennungVon = (l) => createHash("sha256")
  .update(`${l.level}|${l.levelPruefsumme}|${l.spieler}|${l.startwert}|${l.physikRest}|${l.takt}|${l.eingaben}|${l.deltaMs ?? ""}`)
  .digest("hex");

const zeileAlsEintrag = (z) => ({ rang: rangAusWert(z.rang), baelle: z.baelle, zeitMs: z.zeit_ms, eingereicht: z.eingereicht });
const ORDNUNG = "rang DESC, baelle DESC, zeit_ms ASC, eingereicht ASC, nr ASC";

/** Wie viele stehen in dieser Liste vor diesem Eintrag? (Platz = das + 1) */
async function davor(q, liste, z) {
  const { rows } = await q(`SELECT count(*)::int AS n FROM bestenliste_lauf
    WHERE level = $1 AND level_summe = $2 AND kategorie = $3 AND status = 'eingetragen'
      AND (rang > $4 OR (rang = $4 AND (baelle > $5 OR (baelle = $5 AND (zeit_ms < $6
        OR (zeit_ms = $6 AND (eingereicht < $7 OR (eingereicht = $7 AND nr < $8))))))))`,
    [liste.level, liste.summe, liste.kategorie, z.rang, z.baelle, z.zeit_ms, z.eingereicht, z.nr]);
  return rows[0].n;
}

/**
 * Die Wege fuer den Dienst. `anmelden(q, id, geheimnis)` und `Fehler` kommen
 * aus abgleich-dienst.mjs, `zaehler` ebenso (Ratenbegrenzung im Speicher).
 */
export function bestenlisteWege({ db, uhr, grenzen = {}, anmelden, Fehler, zaehler }) {
  const G = { ...BESTENLISTE_GRENZEN, ...grenzen };
  const jeIp = zaehler(3600_000, uhr);

  const wege = {
    "POST /bestenliste/lauf": async ({ id, geheimnis, lauf }, ip) => {
      if (jeIp.zaehlen(ip) > G.einreichenJeIp) throw new Fehler(429, "Zu viele Laeufe");
      const p = laufPruefen(lauf);
      if (!p.ok) throw new Fehler(400, `Kein gueltiger Lauf (${p.fehler})`);
      const d = p.daten, l = d.lauf;
      return db.transaktion(async (q) => {
        const zeile = await anmelden(q, id, geheimnis, { sperren: true });
        if (!listenName(JSON.parse(zeile.stand)?.profil)) throw new Fehler(400, "Name nicht aus den Wortlisten");
        const kennung = kennungVon(l);
        const schon = (await q("SELECT nr, status, grund FROM bestenliste_lauf WHERE profil = $1 AND kennung = $2", [id, kennung])).rows[0];
        if (schon) return { nr: Number(schon.nr), status: schon.status, ...(schon.grund ? { grund: schon.grund } : {}) };
        const jetzt = uhr();
        const z = (await q(`SELECT count(*) FILTER (WHERE status IN ('wartet', 'pruefen'))::int AS offen,
                                   count(*) FILTER (WHERE eingereicht > $2)::int AS heute
                            FROM bestenliste_lauf WHERE profil = $1`, [id, jetzt - 24 * 3600_000])).rows[0];
        if (z.offen >= G.offenJeProfil || z.heute >= G.einreichenJeProfil) throw new Fehler(429, "Gerade zu viele Laeufe dieses Profils");
        // Fuer alte Leveldaten gibt es keine offene Liste mehr: gleich entschieden, nicht nachgespielt.
        const alt = l.levelPruefsumme !== aktuelleSumme(l.level);
        const r = await q(`INSERT INTO bestenliste_lauf
            (profil, level, level_summe, kategorie, status, grund, kennung, eingereicht, geaendert, lauf)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8, $9) RETURNING nr`,
          [id, l.level, l.levelPruefsumme, d.kategorie, alt ? "abgelehnt" : "wartet", alt ? "leveldaten" : null,
           kennung, jetzt, alt ? null : JSON.stringify(l)]);
        return { nr: Number(r.rows[0].nr), status: alt ? "abgelehnt" : "wartet", ...(alt ? { grund: "leveldaten" } : {}) };
      });
    },

    "POST /bestenliste/stand": ({ id, geheimnis, nummern }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis);
      if (!Array.isArray(nummern) || nummern.length > 50 || !nummern.every((n) => Number.isSafeInteger(n) && n > 0))
        throw new Fehler(400, "Nummern fehlen");
      if (!nummern.length) return { laeufe: [] };
      const { rows } = await q(`SELECT nr, level, level_summe, kategorie, status, grund, rang, baelle, zeit_ms, eingereicht
                                FROM bestenliste_lauf WHERE profil = $1 AND nr = ANY($2::bigint[])`, [id, nummern]);
      const laeufe = [];
      for (const z of rows) {
        const e = { nr: Number(z.nr), level: z.level, kategorie: z.kategorie, status: z.status,
                    ...(z.grund ? { grund: z.grund } : {}) };
        if (z.status === "eingetragen" || z.status === "ueberholt")
          Object.assign(e, { rang: rangAusWert(z.rang), baelle: z.baelle, zeitMs: z.zeit_ms });
        if (z.status === "eingetragen")
          e.platz = 1 + await davor(q, { level: z.level, summe: z.level_summe, kategorie: z.kategorie }, z);
        laeufe.push(e);
      }
      return { laeufe };
    }),

    "POST /bestenliste/liste": ({ level, kategorie, levelPruefsumme: summe, id, geheimnis }) => db.transaktion(async (q) => {
      if (!LISTEN_LEVEL.includes(level) || !KATEGORIEN.includes(kategorie)) throw new Fehler(400, "Level oder Kategorie unbekannt");
      if (summe !== undefined && (typeof summe !== "string" || !/^[0-9a-f]{8}$/.test(summe))) throw new Fehler(400, "Pruefsumme unlesbar");
      const liste = { level, kategorie, summe: summe ?? aktuelleSumme(level) };
      const { rows } = await q(`SELECT l.nr, l.profil, l.rang, l.baelle, l.zeit_ms, l.eingereicht, p.stand
          FROM bestenliste_lauf l JOIN abgleich_profil p ON p.id = l.profil
          WHERE l.level = $1 AND l.level_summe = $2 AND l.kategorie = $3 AND l.status = 'eingetragen'
          ORDER BY ${ORDNUNG.replace(/(\w+) (ASC|DESC)/g, "l.$1 $2")} LIMIT $4`,
        [level, liste.summe, kategorie, LISTE_LAENGE]);
      const gesamt = (await q(`SELECT count(*)::int AS n FROM bestenliste_lauf
          WHERE level = $1 AND level_summe = $2 AND kategorie = $3 AND status = 'eingetragen'`,
        [level, liste.summe, kategorie])).rows[0].n;
      let eigen = null, eigeneId = null;
      if (id !== undefined) {
        await anmelden(q, id, geheimnis);
        eigeneId = id;
        const z = (await q(`SELECT nr, rang, baelle, zeit_ms, eingereicht FROM bestenliste_lauf
            WHERE profil = $1 AND level = $2 AND level_summe = $3 AND kategorie = $4 AND status = 'eingetragen'`,
          [id, level, liste.summe, kategorie])).rows[0];
        if (z) eigen = { platz: 1 + await davor(q, liste, z), ...zeileAlsEintrag(z) };
      }
      return {
        level, kategorie, levelPruefsumme: liste.summe, aktuell: liste.summe === aktuelleSumme(level), gesamt,
        eintraege: rows.map((z, i) => ({
          platz: i + 1, name: anzeigeName(safeProfil(z.stand), z.profil), ...zeileAlsEintrag(z),
          ...(z.profil === eigeneId ? { eigen: true } : {}),
        })),
        eigen,
      };
    }),
  };

  return {
    wege,
    /** Stuendlich: Erledigtes nach seiner Frist weg, Laeufe alter Leveldaten ohne den Lauf selbst. */
    async aufraeumen() {
      const grenze = uhr() - G.erledigtBehaltenMs;
      await db.abfrage("DELETE FROM bestenliste_lauf WHERE status IN ('abgelehnt', 'ueberholt') AND geaendert < $1", [grenze]);
      for (const [level, summe] of AKTUELL)
        await db.abfrage("UPDATE bestenliste_lauf SET lauf = NULL WHERE level = $1 AND level_summe <> $2 AND lauf IS NOT NULL AND status = 'eingetragen'", [level, summe]);
      jeIp.aufraeumen();
    },
  };
}

function safeProfil(stand) {
  try { return JSON.parse(stand)?.profil ?? null; } catch { return null; }
}

// --- FUER DEN PRUEF-ARBEITER ----------------------------------------------------------

/**
 * Den naechsten wartenden Lauf holen und als "pruefen" markieren. Mehrere
 * Arbeiter nehmen sich nie denselben (SKIP LOCKED). null: nichts zu tun.
 */
export async function naechsterLauf(db, uhr) {
  const { rows } = await db.abfrage(`UPDATE bestenliste_lauf SET status = 'pruefen', geaendert = $1, versuche = versuche + 1
      WHERE nr = (SELECT nr FROM bestenliste_lauf WHERE status = 'wartet' ORDER BY nr LIMIT 1 FOR UPDATE SKIP LOCKED)
      RETURNING nr, lauf`, [uhr()]);
  return rows[0] ? { nr: Number(rows[0].nr), lauf: JSON.parse(rows[0].lauf) } : null;
}

/**
 * Ein eingetragener Lauf der aktuellen Leveldaten, den ein anderer Bau der
 * Pruefseite nachgespielt hat: Nach einer neuen Spielfassung wird er noch
 * einmal gerechnet (ADR 0060, "Spielversionen").
 */
export async function nachzupruefen(db, pruefbau) {
  for (const [level, summe] of AKTUELL) {
    const { rows } = await db.abfrage(`SELECT nr, lauf, rang, baelle, zeit_ms FROM bestenliste_lauf
        WHERE level = $1 AND level_summe = $2 AND status = 'eingetragen' AND lauf IS NOT NULL
          AND pruefbau IS DISTINCT FROM $3 ORDER BY nr LIMIT 1`, [level, summe, pruefbau]);
    if (rows[0]) return { nr: Number(rows[0].nr), lauf: JSON.parse(rows[0].lauf), vorher: rows[0] };
  }
  return null;
}

/**
 * Das Urteil eintragen (logik/lauf.ts `urteilen`). Ein Profil steht je Liste
 * einmal: Ist der neue Lauf besser als sein bisheriger, wird der alte
 * "ueberholt", sonst der neue. Ueberholt heisst: gueltig, aber nicht der beste.
 */
export async function urteilEintragen(db, uhr, nr, urteil, pruefbau) {
  return db.transaktion(async (q) => {
    const z = (await q("SELECT * FROM bestenliste_lauf WHERE nr = $1 FOR UPDATE", [nr])).rows[0];
    if (!z || z.status !== "pruefen") return null;
    const jetzt = uhr();
    if (!urteil.eingetragen) {
      await q("UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = $2, lauf = NULL, geaendert = $3, pruefbau = $4 WHERE nr = $1",
        [nr, urteil.grund, jetzt, pruefbau]);
      return "abgelehnt";
    }
    const neu = { nr: z.nr, rang: rangWert(urteil.rang), baelle: urteil.baelle, zeit_ms: urteil.zeitMs, eingereicht: z.eingereicht };
    const alt = (await q(`SELECT nr, rang, baelle, zeit_ms, eingereicht FROM bestenliste_lauf
        WHERE profil = $1 AND level = $2 AND level_summe = $3 AND kategorie = $4 AND status = 'eingetragen' AND nr <> $5 FOR UPDATE`,
      [z.profil, z.level, z.level_summe, z.kategorie, nr])).rows[0];
    const gewinnt = !alt || besser(zeileAlsEintrag(neu), zeileAlsEintrag(alt));
    if (alt && gewinnt)
      await q("UPDATE bestenliste_lauf SET status = 'ueberholt', lauf = NULL, geaendert = $2 WHERE nr = $1", [alt.nr, jetzt]);
    await q(`UPDATE bestenliste_lauf SET status = $2, rang = $3, baelle = $4, zeit_ms = $5, geaendert = $6, pruefbau = $7,
               lauf = CASE WHEN $2 = 'eingetragen' THEN lauf ELSE NULL END WHERE nr = $1`,
      [nr, gewinnt ? "eingetragen" : "ueberholt", neu.rang, neu.baelle, neu.zeit_ms, jetzt, pruefbau]);
    return gewinnt ? "eingetragen" : "ueberholt";
  });
}

/** Ergebnis einer Nachpruefung: gleich geblieben (neuer Bau vermerkt) oder nicht mehr gueltig. */
export async function nachpruefungEintragen(db, uhr, nr, urteil, vorher, pruefbau) {
  const gleich = urteil.eingetragen && rangWert(urteil.rang) === vorher.rang && urteil.baelle === vorher.baelle
    && urteil.zeitMs === vorher.zeit_ms;
  if (gleich) await db.abfrage("UPDATE bestenliste_lauf SET pruefbau = $2 WHERE nr = $1 AND status = 'eingetragen'", [nr, pruefbau]);
  else await db.abfrage(`UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = 'nicht-mehr-nachspielbar', lauf = NULL,
                           geaendert = $2, pruefbau = $3 WHERE nr = $1 AND status = 'eingetragen'`, [nr, uhr(), pruefbau]);
  return gleich;
}

/**
 * Haengen gebliebene Pruefungen (Arbeiter abgestuerzt): zurueck in die
 * Warteschlange, nach drei Versuchen abgelehnt.
 */
export async function haengendeLoesen(db, uhr, fristMs, versuche = 3) {
  const grenze = uhr() - fristMs;
  await db.abfrage(`UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = 'pruefung-gescheitert', lauf = NULL, geaendert = $2
      WHERE status = 'pruefen' AND geaendert < $1 AND versuche >= $3`, [grenze, uhr(), versuche]);
  await db.abfrage("UPDATE bestenliste_lauf SET status = 'wartet', geaendert = $2 WHERE status = 'pruefen' AND geaendert < $1",
    [grenze, uhr()]);
}

/** Einen Lauf wieder in die Warteschlange (der Arbeiter ist beim Pruefen gescheitert, nicht der Lauf). */
export async function zurueckstellen(db, uhr, nr, { versuche = 3, grund = "pruefung-gescheitert" } = {}) {
  await db.abfrage(`UPDATE bestenliste_lauf SET status = CASE WHEN versuche >= $3 THEN 'abgelehnt' ELSE 'wartet' END,
      grund = CASE WHEN versuche >= $3 THEN $4 ELSE NULL END,
      lauf = CASE WHEN versuche >= $3 THEN NULL ELSE lauf END, geaendert = $2
    WHERE nr = $1 AND status = 'pruefen'`, [nr, uhr(), versuche, grund]);
}
