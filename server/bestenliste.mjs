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
 *   /bestenliste/lauf   {id, geheimnis, lauf, spielerNr?, gast?, look?}   -> {nr, status, grund?}
 *   /bestenliste/stand  {id, geheimnis, nummern}                   -> {laeufe: [...]}
 *   /bestenliste/liste  {level, kategorie, levelPruefsumme?, id?, geheimnis?}
 *                                          -> {eintraege (die ersten zehn), eigen, gesamt, ...}
 *
 * Gespeichert wird je Lauf: das Profil (ID), Level, Leveldaten-Pruefsumme,
 * Kategorie, Status, die nachgespielten Werte, wann eingereicht, und der Lauf
 * selbst, solange er gebraucht wird (in der Warteschlange und als bester
 * eingetragener Lauf, damit eine neue Spielfassung ihn nachpruefen kann).
 * Dazu, bis zur Pruefung, die Werte des Geraets (`geraet` im Lauf), wenn sie
 * moeglich sind: Mit ihnen steht der Lauf VORLAEUFIG in der Liste, damit ein
 * Kind seine Zeit gleich sieht, auch wenn die Pruefung dauert (ADR 0080).
 * Keine IP, kein Geraet, kein neuer Name: Der Name kommt aus dem Stand des
 * Profils, das ohnehin beim Dienst liegt, und nur, wenn er aus den Wortlisten
 * stammt. Wird das Profil geloescht, gehen seine Laeufe mit (ON DELETE CASCADE).
 *
 * Zu zweit (ADR 0086) reicht jedes Profil denselben Lauf fuer sich ein, dazu
 * `spielerNr` (1, 2) und `gast` (der andere spielte ohne Profil). Zeilen mit
 * derselben Kennung sind ein Eintrag "Name & Name"; jedes Paar steht einmal.
 * Wird eines der Profile geloescht, steht der Eintrag nur noch unter dem anderen.
 *
 * Der Look (ADR 0100): Neben dem Lauf, nicht in ihm, schickt das Geraet die
 * Kennungen der Artikel, die sein Wolf dabei trug ("trikot-gruen", "kappe").
 * Gespeichert wird nur, was der Katalog kennt, je Platz eine; Unbekanntes faellt
 * weg, und ein Lauf ohne Look (aeltere Spiele) steht wie bisher. In der Liste
 * steht je Eintrag der Look seines Laufs, zu zweit je Profil (`looks`). Der Lauf
 * selbst, seine Kennung und das Nachspielen kennen den Look nicht.
 */
import { createHash } from "node:crypto";
import { anzeigeName, besser, GAST_NAME, listenName, LISTE_LAENGE, KATEGORIEN, paarName, rangAusWert, rangWert, vorabWerte } from "../src/logik/bestenliste.ts";
import { LISTEN_LEVEL, laufPruefen } from "../src/logik/lauf.ts";
import { lookFiltern } from "../src/logik/look-teilen.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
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
  /** Davon hoechstens so viele vorlaeufig in Listen (ADR 0080); weitere warten unsichtbar. */
  vorlaeufigJeProfil: 2,
  /** Abgelehnte und ueberholte Laeufe: so lange ist ihr Status noch abrufbar. */
  erledigtBehaltenMs: 7 * 24 * 3600 * 1000,
  /** Korrigierte Laeufe, die nicht mehr gelten: so lange wie das Protokoll des Leitstands (400 Tage). */
  korrigiertBehaltenMs: 400 * 24 * 3600 * 1000,
};

/** Die Pruefsumme der Leveldaten, wie dieser Bau sie kennt. */
const AKTUELL = new Map(LISTEN_LEVEL.map((l) => [l, levelPruefsumme(levelEintrag(l).daten)]));
export const aktuelleSumme = (level) => AKTUELL.get(level) ?? null;

// Dieselben Tasten nach einer anderen Regelfassung sind ein anderer Lauf (ADR 0082). Fassung 1
// haengt nichts an: Die Kennungen der Laeufe von vorher bleiben, wie sie waren.
const kennungVon = (l) => createHash("sha256")
  .update(`${l.level}|${l.levelPruefsumme}|${l.spieler}|${l.startwert}|${l.physikRest}|${l.takt}|${l.eingaben}|${l.deltaMs ?? ""}`
    + ((l.regel ?? 1) === 1 ? "" : `|regel${l.regel}`))
  .digest("hex");

/**
 * Was ein Geraet ueber seinen eigenen Lauf erfaehrt: Hat der Betreiber ihn fuer ungueltig
 * erklaert oder geloescht (ADR 0096, Stufe 2), heisst das dort "abgelehnt" ohne Grund -
 * kein Hinweis auf den Eingriff.
 */
const KORREKTUR_STATUS = ["ungueltig", "geloescht"];
const oeffentlich = (status) => (KORREKTUR_STATUS.includes(status) ? "abgelehnt" : status);

const zeileAlsEintrag = (z) => ({ rang: rangAusWert(z.rang), baelle: z.baelle, zeitMs: z.zeit_ms, eingereicht: z.eingereicht });
/**
 * Fuer die Liste, die jeder sehen kann: wann eingereicht, nur auf den Tag genau (Beginn des Tages, UTC).
 * Die genaue Zeit bleibt in der Tabelle und ordnet gleich gute Laeufe; hinaus geht sie nicht
 * (Datenschutzpruefung, ADR 0109) - sie verriete, wann ein Kind gespielt hat.
 */
const TAG_MS = 24 * 3600 * 1000;
const alsListenEintrag = (z) => ({ ...zeileAlsEintrag(z), eingereicht: Math.floor(Number(z.eingereicht) / TAG_MS) * TAG_MS });

/** Der Look eines Laufs zum Speichern: gefiltert gegen den Katalog, als JSON; leer heisst NULL (ADR 0100). */
const lookZumSpeichern = (roh) => { const l = lookFiltern(roh, KATALOG); return l.length ? JSON.stringify(l) : null; };
/** Und zurueck - noch einmal gefiltert: Ein neuer Bau kann Artikel nicht mehr kennen. */
const lookAusZeile = (text) => { try { return text ? lookFiltern(JSON.parse(text), KATALOG) : []; } catch { return []; } };
const ORDNUNG = "rang DESC, baelle DESC, zeit_ms ASC, eingereicht ASC, nr ASC";

/**
 * WAS IN EINER LISTE STEHT (ADR 0080): je Profil genau ein Eintrag, der beste
 * aus seinem eingetragenen Lauf und seinen noch ungeprueften mit Vorab-Werten.
 * Ist ein vorlaeufiger besser, steht er da (`vorlaeufig`), bis die Pruefung
 * ihn bestaetigt oder verwirft; dann gilt wieder, was eingetragen ist. Das
 * ist dieselbe Regel wie nach der Pruefung ("ein Profil, sein bester Lauf"),
 * nur frueher. Parameter $1 Level, $2 Pruefsumme, $3 Kategorie.
 */
const BESTE = `beste AS (
  SELECT DISTINCT ON (profil) nr, profil, rang, baelle, zeit_ms, eingereicht, vorlaeufig, look FROM (
    SELECT nr, profil, eingereicht, look,
           CASE WHEN status = 'eingetragen' THEN rang ELSE vorab_rang END AS rang,
           CASE WHEN status = 'eingetragen' THEN baelle ELSE vorab_baelle END AS baelle,
           CASE WHEN status = 'eingetragen' THEN zeit_ms ELSE vorab_zeit_ms END AS zeit_ms,
           status <> 'eingetragen' AS vorlaeufig
    FROM bestenliste_lauf
    WHERE level = $1 AND level_summe = $2 AND kategorie = $3
      AND (status = 'eingetragen' OR (status IN ('wartet', 'pruefen') AND vorab_rang IS NOT NULL))
  ) k ORDER BY profil, ${ORDNUNG})`;

/**
 * ZU ZWEIT: EIN EINTRAG JE PAAR (ADR 0086). Jedes Profil reicht denselben Lauf
 * fuer sich ein, mit seiner eigenen Kennung und seinem Geheimnis; Zeilen mit
 * derselben Kennung des Laufs sind EIN Eintrag, und sein Name sind die Namen
 * der Profile, die ihn eingereicht haben (Spieler 1 zuerst), dazu "Gast", wenn
 * der andere ohne Profil spielte. Das Paar sind diese Profile, sortiert; jedes
 * Paar steht einmal, mit seinem besten Lauf. Ein Profil kann mit verschiedenen
 * Partnern mehrmals in der Liste stehen.
 *
 * Werte eines Eintrags: die nachgespielten, sobald eine seiner Zeilen geprueft
 * ist, sonst die Vorab-Werte (ADR 0080). `nurGeprueft`: nur Eintraege mit einer
 * eingetragenen Zeile und ihre nachgespielten Werte - danach wird bereinigt,
 * damit ein vorlaeufiger Lauf keinen geprueften verdraengt.
 * Parameter $1 Level, $2 Pruefsumme, $3 Kategorie.
 */
const PAARE = (nurGeprueft = false) => `paare AS (
  SELECT kennung, min(nr) AS nr, min(eingereicht) AS eingereicht,
    (array_agg(w_rang ORDER BY geprueft DESC, nr) FILTER (WHERE w_rang IS NOT NULL))[1] AS rang,
    (array_agg(w_baelle ORDER BY geprueft DESC, nr) FILTER (WHERE w_rang IS NOT NULL))[1] AS baelle,
    (array_agg(w_zeit ORDER BY geprueft DESC, nr) FILTER (WHERE w_rang IS NOT NULL))[1] AS zeit_ms,
    NOT bool_or(geprueft) AS vorlaeufig,
    bool_or(status = 'eingetragen'${nurGeprueft ? "" : " OR (status IN ('wartet', 'pruefen') AND vorab_rang IS NOT NULL)"}) AS lebt,
    array_agg(profil ORDER BY coalesce(spieler_nr, 3), eingereicht, nr) AS profile,
    array_agg(look ORDER BY coalesce(spieler_nr, 3), eingereicht, nr) AS looks,
    bool_or(gast) AS gast,
    string_agg(profil, ' ' ORDER BY profil) || CASE WHEN bool_or(gast) THEN ' +gast' ELSE '' END AS paar
  FROM (
    SELECT nr, profil, kennung, spieler_nr, gast, eingereicht, status, vorab_rang, look,
           status IN ('eingetragen', 'ueberholt') AS geprueft,
           CASE WHEN status IN ('eingetragen', 'ueberholt') THEN rang ELSE ${nurGeprueft ? "NULL" : "vorab_rang"} END AS w_rang,
           CASE WHEN status IN ('eingetragen', 'ueberholt') THEN baelle ELSE ${nurGeprueft ? "NULL" : "vorab_baelle"} END AS w_baelle,
           CASE WHEN status IN ('eingetragen', 'ueberholt') THEN zeit_ms ELSE ${nurGeprueft ? "NULL" : "vorab_zeit_ms"} END AS w_zeit
    FROM bestenliste_lauf
    WHERE level = $1 AND level_summe = $2 AND kategorie = $3 AND status NOT IN ('abgelehnt', 'ungueltig', 'geloescht')
  ) z GROUP BY kennung
), beste AS (
  SELECT DISTINCT ON (paar) nr, kennung, paar, profile, looks, gast, rang, baelle, zeit_ms, eingereicht, vorlaeufig
  FROM paare WHERE lebt AND rang IS NOT NULL ORDER BY paar, ${ORDNUNG})`;

const istPaarListe = (kategorie) => kategorie === "zuzweit";

/** Zu zweit: wie viele andere Paare stehen vor diesem Eintrag? (Platz = das + 1) */
async function davorPaar(q, liste, e) {
  const { rows } = await q(`WITH ${PAARE()} SELECT count(*)::int AS n FROM beste
    WHERE paar <> $9
      AND (rang > $4 OR (rang = $4 AND (baelle > $5 OR (baelle = $5 AND (zeit_ms < $6
        OR (zeit_ms = $6 AND (eingereicht < $7 OR (eingereicht = $7 AND nr < $8))))))))`,
    [liste.level, liste.summe, liste.kategorie, e.rang, e.baelle, e.zeit_ms, e.eingereicht, e.nr, e.paar]);
  return rows[0].n;
}

/**
 * Zu zweit nach jedem Urteil: Je Paar bleibt nur sein bester gepruefter Lauf
 * eingetragen, die anderen werden "ueberholt" (ohne den Lauf selbst). Das Paar
 * kann sich spaeter noch aendern - die zweite Einreichung kommt dazu, oder ein
 * Profil wird geloescht -, darum auch beim Aufraeumen.
 */
async function paareBereinigen(q, level, summe, jetzt) {
  await q(`WITH ${PAARE(true)} UPDATE bestenliste_lauf SET status = 'ueberholt', lauf = NULL, geaendert = $4
    WHERE level = $1 AND level_summe = $2 AND kategorie = $3 AND status = 'eingetragen'
      AND kennung NOT IN (SELECT kennung FROM beste)`, [level, summe, "zuzweit", jetzt]);
}

/** Die Anzeigenamen dieser Profile, aus ihrem Stand beim Dienst; `betreiber`: Namen des Betreibers (Map). */
async function namenVon(q, ids, betreiber = new Map()) {
  if (!ids.length) return new Map();
  const { rows } = await q("SELECT id, stand FROM abgleich_profil WHERE id = ANY($1::text[])", [[...new Set(ids)]]);
  return new Map(rows.map((z) => [z.id, anzeigeName(safeProfil(z.stand), z.id, betreiber.get(z.id) ?? null)]));
}

/** Wie viele andere Profile stehen in dieser Liste vor diesem Eintrag? (Platz = das + 1) */
async function davor(q, liste, z) {
  const { rows } = await q(`WITH ${BESTE} SELECT count(*)::int AS n FROM beste
    WHERE profil <> $9
      AND (rang > $4 OR (rang = $4 AND (baelle > $5 OR (baelle = $5 AND (zeit_ms < $6
        OR (zeit_ms = $6 AND (eingereicht < $7 OR (eingereicht = $7 AND nr < $8))))))))`,
    [liste.level, liste.summe, liste.kategorie, z.rang, z.baelle, z.zeit_ms, z.eingereicht, z.nr, z.profil]);
  return rows[0].n;
}

/**
 * Die Wege fuer den Dienst. `anmelden(q, id, geheimnis)` und `Fehler` kommen
 * aus abgleich-dienst.mjs, `zaehler` ebenso (Ratenbegrenzung im Speicher).
 * `betreiberNamen(q, ids)`: Namen, die der Betreiber vergeben hat (ADR 0096, Stufe 2,
 * betreiber-teil.mjs) - sie gelten in der Liste, ohne Hinweis auf die Aenderung.
 */
export function bestenlisteWege({ db, uhr, grenzen = {}, anmelden, Fehler, zaehler, betreiberNamen = async () => new Map() }) {
  const G = { ...BESTENLISTE_GRENZEN, ...grenzen };
  const jeIp = zaehler(3600_000, uhr);

  const wege = {
    "POST /bestenliste/lauf": async ({ id, geheimnis, lauf, spielerNr, gast, look }, ip) => {
      if (jeIp.zaehlen(ip) > G.einreichenJeIp) throw new Fehler(429, "Zu viele Laeufe");
      const p = laufPruefen(lauf);
      if (!p.ok) throw new Fehler(400, `Kein gueltiger Lauf (${p.fehler})`);
      const d = p.daten, l = d.lauf;
      // Zu zweit (ADR 0086): als welcher Wolf, und ob der andere ohne Profil spielte. Fehlt es
      // (ein Spiel von vor 0086), steht der Lauf wie bisher, nur ohne Reihenfolge der Namen.
      if (spielerNr !== undefined && spielerNr !== 1 && spielerNr !== 2) throw new Fehler(400, "spielerNr ist 1 oder 2");
      if (gast !== undefined && gast !== true) throw new Fehler(400, "gast ist true oder fehlt");
      const paar = istPaarListe(d.kategorie);
      const nrImPaar = paar ? spielerNr ?? null : null, mitGast = paar && gast === true;
      // Der Look nur zum Ansehen (ADR 0100): Was nicht passt, faellt weg, abgewiesen wird darum kein Lauf.
      const lookText = lookZumSpeichern(look);
      return db.transaktion(async (q) => {
        const zeile = await anmelden(q, id, geheimnis, { sperren: true });
        if (!listenName(JSON.parse(zeile.stand)?.profil)) throw new Fehler(400, "Name nicht aus den Wortlisten");
        const kennung = kennungVon(l);
        const schon = (await q("SELECT nr, status, grund FROM bestenliste_lauf WHERE profil = $1 AND kennung = $2", [id, kennung])).rows[0];
        if (schon) return { nr: Number(schon.nr), status: oeffentlich(schon.status), ...(schon.grund ? { grund: schon.grund } : {}) };
        const jetzt = uhr();
        const z = (await q(`SELECT count(*) FILTER (WHERE status IN ('wartet', 'pruefen'))::int AS offen,
                                   count(*) FILTER (WHERE eingereicht > $2)::int AS heute
                            FROM bestenliste_lauf WHERE profil = $1`, [id, jetzt - 24 * 3600_000])).rows[0];
        if (z.offen >= G.offenJeProfil || z.heute >= G.einreichenJeProfil) throw new Fehler(429, "Gerade zu viele Laeufe dieses Profils");
        // Fuer alte Leveldaten gibt es keine offene Liste mehr: gleich entschieden, nicht nachgespielt.
        const alt = l.levelPruefsumme !== aktuelleSumme(l.level);
        /*
         * ZU ZWEIT: DERSELBE LAUF VON EINEM ANDEREN PROFIL (ADR 0086). Hoechstens zwei Profile je
         * Lauf, jedes auf seinem Platz; mit Gast nur eines. Ist der Lauf schon nachgespielt, gilt
         * das Urteil auch hier: Dieselbe Kennung heisst dieselben Tasten ab demselben Anfang, und
         * das Spiel rechnet sie Bit fuer Bit gleich.
         */
        let geprueft = null;
        if (paar && !alt) {
          const andere = (await q(`SELECT profil, spieler_nr, gast, status, rang, baelle, zeit_ms, pruefbau FROM bestenliste_lauf
              WHERE kennung = $1 AND profil <> $2 AND status <> 'abgelehnt' FOR UPDATE`, [kennung, id])).rows;
          if (new Set(andere.map((z) => z.profil)).size >= 2) throw new Fehler(400, "Diesen Lauf haben schon zwei eingereicht");
          if (andere.length && (mitGast || andere.some((z) => z.gast))) throw new Fehler(400, "Ein Lauf mit Gast hat nur ein Profil");
          if (nrImPaar !== null && andere.some((z) => z.spieler_nr === nrImPaar))
            throw new Fehler(400, "Diesen Wolf hat schon ein anderes Profil eingereicht");
          geprueft = andere.find((z) => z.status === "eingetragen" || z.status === "ueberholt") ?? null;
          // Hat der Betreiber diesen Lauf beim anderen Profil fuer ungueltig erklaert oder geloescht,
          // gilt das auch fuer diese Einreichung (sonst kaeme er ueber das zweite Profil zurueck).
          const korrigiert = andere.find((z) => KORREKTUR_STATUS.includes(z.status));
          if (korrigiert) {
            const r = await q(`INSERT INTO bestenliste_lauf (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert,
                spieler_nr, gast, korrigiert) VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, false, true) RETURNING nr`,
              [id, l.level, l.levelPruefsumme, d.kategorie, korrigiert.status, kennung, jetzt, nrImPaar]);
            return { nr: Number(r.rows[0].nr), status: "abgelehnt" };
          }
        }
        if (geprueft) {
          const r = await q(`INSERT INTO bestenliste_lauf
              (profil, level, level_summe, kategorie, status, kennung, eingereicht, geaendert, lauf, rang, baelle, zeit_ms,
               pruefbau, spieler_nr, gast, look)
            VALUES ($1, $2, $3, $4, 'eingetragen', $5, $6, $6, $7, $8, $9, $10, $11, $12, false, $13) RETURNING nr`,
            [id, l.level, l.levelPruefsumme, d.kategorie, kennung, jetzt, JSON.stringify(l),
             geprueft.rang, geprueft.baelle, geprueft.zeit_ms, geprueft.pruefbau, nrImPaar, lookText]);
          const nr = Number(r.rows[0].nr);
          await paareBereinigen(q, l.level, l.levelPruefsumme, jetzt);
          const st = (await q("SELECT status FROM bestenliste_lauf WHERE nr = $1", [nr])).rows[0].status;
          return { nr, status: st };
        }
        // Vorlaeufig in die Liste nur mit moeglichen Werten und nur einige je Profil zugleich (ADR 0080).
        let vorab = alt ? null : vorabWerte(d);
        if (vorab) {
          const v = (await q(`SELECT count(*)::int AS n FROM bestenliste_lauf
              WHERE profil = $1 AND status IN ('wartet', 'pruefen') AND vorab_rang IS NOT NULL`, [id])).rows[0].n;
          if (v >= G.vorlaeufigJeProfil) vorab = null;
        }
        const r = await q(`INSERT INTO bestenliste_lauf
            (profil, level, level_summe, kategorie, status, grund, kennung, eingereicht, geaendert, lauf,
             vorab_rang, vorab_baelle, vorab_zeit_ms, spieler_nr, gast, look)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8, $9, $10, $11, $12, $13, $14, $15) RETURNING nr`,
          [id, l.level, l.levelPruefsumme, d.kategorie, alt ? "abgelehnt" : "wartet", alt ? "leveldaten" : null,
           kennung, jetzt, alt ? null : JSON.stringify(l),
           vorab ? rangWert(vorab.rang) : null, vorab?.baelle ?? null, vorab?.zeitMs ?? null, nrImPaar, mitGast, lookText]);
        return { nr: Number(r.rows[0].nr), status: alt ? "abgelehnt" : "wartet", ...(alt ? { grund: "leveldaten" } : {}),
                 ...(vorab ? { vorlaeufig: true } : {}) };
      });
    },

    "POST /bestenliste/stand": ({ id, geheimnis, nummern }) => db.transaktion(async (q) => {
      await anmelden(q, id, geheimnis);
      if (!Array.isArray(nummern) || nummern.length > 50 || !nummern.every((n) => Number.isSafeInteger(n) && n > 0))
        throw new Fehler(400, "Nummern fehlen");
      if (!nummern.length) return { laeufe: [] };
      const { rows } = await q(`SELECT nr, profil, level, level_summe, kategorie, status, grund, rang, baelle, zeit_ms, eingereicht, kennung
                                FROM bestenliste_lauf WHERE profil = $1 AND nr = ANY($2::bigint[])`, [id, nummern]);
      const laeufe = [];
      for (const z of rows) {
        const e = { nr: Number(z.nr), level: z.level, kategorie: z.kategorie, status: oeffentlich(z.status),
                    ...(z.grund && !KORREKTUR_STATUS.includes(z.status) ? { grund: z.grund } : {}) };
        if (z.status === "eingetragen" || z.status === "ueberholt")
          Object.assign(e, { rang: rangAusWert(z.rang), baelle: z.baelle, zeitMs: z.zeit_ms });
        const liste = { level: z.level, summe: z.level_summe, kategorie: z.kategorie };
        if (z.status === "eingetragen" && istPaarListe(z.kategorie)) {
          // Zu zweit (ADR 0086): Platz des Eintrags, zu dem dieser Lauf gehoert. Steht fuer sein Paar
          // schon ein besserer GEPRUEFTER Lauf drin, ist dieser ueberholt, auch vor dem Bereinigen.
          const werte = [liste.level, liste.summe, liste.kategorie, z.kennung];
          const p = (await q(`WITH ${PAARE()} SELECT nr, paar, rang, baelle, zeit_ms, eingereicht FROM paare WHERE kennung = $4`, werte)).rows[0];
          const vorn = p && (await q(`WITH ${PAARE()} SELECT kennung, vorlaeufig FROM beste WHERE paar = (SELECT paar FROM paare WHERE kennung = $4)`, werte)).rows[0];
          if (vorn && vorn.kennung !== z.kennung && !vorn.vorlaeufig) e.status = "ueberholt";
          else if (p) e.platz = 1 + await davorPaar(q, liste, { ...p, rang: z.rang, baelle: z.baelle, zeit_ms: z.zeit_ms });
        } else if (z.status === "eingetragen") e.platz = 1 + await davor(q, liste, z);
        laeufe.push(e);
      }
      return { laeufe };
    }),

    "POST /bestenliste/liste": ({ level, kategorie, levelPruefsumme: summe, id, geheimnis }) => db.transaktion(async (q) => {
      if (!LISTEN_LEVEL.includes(level) || !KATEGORIEN.includes(kategorie)) throw new Fehler(400, "Level oder Kategorie unbekannt");
      if (summe !== undefined && (typeof summe !== "string" || !/^[0-9a-f]{8}$/.test(summe))) throw new Fehler(400, "Pruefsumme unlesbar");
      const liste = { level, kategorie, summe: summe ?? aktuelleSumme(level) };
      if (istPaarListe(kategorie)) return paarListe(q, liste, id, geheimnis);
      const { rows } = await q(`WITH ${BESTE} SELECT b.nr, b.profil, b.rang, b.baelle, b.zeit_ms, b.eingereicht, b.vorlaeufig, b.look, p.stand
          FROM beste b JOIN abgleich_profil p ON p.id = b.profil
          ORDER BY ${ORDNUNG.replace(/(\w+) (ASC|DESC)/g, "b.$1 $2")} LIMIT $4`,
        [level, liste.summe, kategorie, LISTE_LAENGE]);
      const gesamt = (await q(`WITH ${BESTE} SELECT count(*)::int AS n FROM beste`, [level, liste.summe, kategorie])).rows[0].n;
      const vomBetreiber = await betreiberNamen(q, rows.map((z) => z.profil));
      let eigen = null, eigeneId = null;
      if (id !== undefined) {
        await anmelden(q, id, geheimnis);
        eigeneId = id;
        const z = (await q(`WITH ${BESTE} SELECT * FROM beste WHERE profil = $4`, [level, liste.summe, kategorie, id])).rows[0];
        if (z) eigen = { platz: 1 + await davor(q, liste, z), ...alsListenEintrag(z), ...(z.vorlaeufig ? { vorlaeufig: true } : {}) };
      }
      return {
        level, kategorie, levelPruefsumme: liste.summe, aktuell: liste.summe === aktuelleSumme(level), gesamt,
        eintraege: rows.map((z, i) => ({
          platz: i + 1, name: anzeigeName(safeProfil(z.stand), z.profil, vomBetreiber.get(z.profil) ?? null), ...alsListenEintrag(z), look: lookAusZeile(z.look),
          ...(z.profil === eigeneId ? { eigen: true } : {}),
          ...(z.vorlaeufig ? { vorlaeufig: true } : {}),
        })),
        eigen,
      };
    }),
  };

  /**
   * DIE LISTE ZU ZWEIT (ADR 0086): je Paar ein Eintrag mit beiden Namen. Er ist
   * fuer JEDES seiner Profile der eigene (Hervorhebung); `eigen` unter der
   * Tafel ist der beste Eintrag, in dem das fragende Profil steht.
   */
  async function paarListe(q, liste, id, geheimnis) {
    const werte = [liste.level, liste.summe, liste.kategorie];
    const { rows } = await q(`WITH ${PAARE()} SELECT * FROM beste ORDER BY ${ORDNUNG} LIMIT $4`, [...werte, LISTE_LAENGE]);
    const gesamt = (await q(`WITH ${PAARE()} SELECT count(*)::int AS n FROM beste`, werte)).rows[0].n;
    let eigen = null, eigeneId = null;
    if (id !== undefined) {
      await anmelden(q, id, geheimnis);
      eigeneId = id;
      const z = (await q(`WITH ${PAARE()} SELECT * FROM beste WHERE $4 = ANY(profile) ORDER BY ${ORDNUNG} LIMIT 1`, [...werte, id])).rows[0];
      if (z) eigen = { platz: 1 + await davorPaar(q, liste, z), ...alsListenEintrag(z), ...(z.vorlaeufig ? { vorlaeufig: true } : {}) };
    }
    const ids = rows.flatMap((z) => z.profile);
    const namen = await namenVon(q, ids, await betreiberNamen(q, ids));
    return {
      level: liste.level, kategorie: liste.kategorie, levelPruefsumme: liste.summe, aktuell: liste.summe === aktuelleSumme(liste.level),
      gesamt,
      eintraege: rows.map((z, i) => {
        const einzeln = z.profile.map((p) => namen.get(p) ?? anzeigeName(null, p));
        return {
          platz: i + 1, name: paarName(einzeln, z.gast), namen: einzeln.length === 1 && z.gast ? [...einzeln, GAST_NAME] : einzeln,
          // Je Name ein Look, in derselben Reihenfolge; der Gast hat keinen (ADR 0100).
          looks: [...z.looks.map(lookAusZeile), ...(einzeln.length === 1 && z.gast ? [[]] : [])],
          ...alsListenEintrag(z),
          ...(eigeneId !== null && z.profile.includes(eigeneId) ? { eigen: true } : {}),
          ...(z.vorlaeufig ? { vorlaeufig: true } : {}),
        };
      }),
      eigen,
    };
  }

  return {
    wege,
    /**
     * Stuendlich: Erledigtes nach seiner Frist weg, Laeufe alter Leveldaten ohne den Lauf selbst.
     * Was der Betreiber korrigiert hat (ADR 0096, Stufe 2), bleibt so lange wie sein Eintrag im
     * Protokoll, damit es sich zuruecknehmen laesst - "geloescht" heisst bis dahin: nicht gezeigt.
     */
    async aufraeumen() {
      const grenze = uhr() - G.erledigtBehaltenMs;
      // Zu zweit kann sich ein Paar geaendert haben (zweite Einreichung, Profil geloescht): bereinigen.
      for (const [level, summe] of AKTUELL)
        await db.transaktion((q) => paareBereinigen(q, level, summe, uhr()));
      await db.abfrage("DELETE FROM bestenliste_lauf WHERE status IN ('abgelehnt', 'ueberholt') AND NOT korrigiert AND geaendert < $1", [grenze]);
      await db.abfrage(`DELETE FROM bestenliste_lauf WHERE korrigiert AND status IN ('abgelehnt', 'ueberholt', 'ungueltig', 'geloescht')
        AND geaendert < $1`, [uhr() - G.korrigiertBehaltenMs]);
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
 * Arbeiter nehmen sich nie denselben (SKIP LOCKED). Ein Lauf im Rueckoff
 * (`nicht_vor`) laesst die anderen vor. null: nichts zu tun.
 */
export async function naechsterLauf(db, uhr) {
  const { rows } = await db.abfrage(`UPDATE bestenliste_lauf SET status = 'pruefen', geaendert = $1, versuche = versuche + 1
      WHERE nr = (SELECT nr FROM bestenliste_lauf WHERE status = 'wartet' AND (nicht_vor IS NULL OR nicht_vor <= $1)
                  ORDER BY nr LIMIT 1 FOR UPDATE SKIP LOCKED)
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
        WHERE level = $1 AND level_summe = $2 AND status = 'eingetragen' AND lauf IS NOT NULL AND NOT korrigiert
          AND pruefbau IS DISTINCT FROM $3 ORDER BY nr LIMIT 1`, [level, summe, pruefbau]);
    if (rows[0]) return { nr: Number(rows[0].nr), lauf: JSON.parse(rows[0].lauf), vorher: rows[0] };
  }
  return null;
}

/** Die Vorab-Werte gelten nur bis zur Pruefung (ADR 0080). */
const VORAB_WEG = "vorab_rang = NULL, vorab_baelle = NULL, vorab_zeit_ms = NULL";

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
    if (istPaarListe(z.kategorie)) return paarUrteil(q, z, urteil, pruefbau, jetzt);
    if (!urteil.eingetragen) {
      await q(`UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = $2, lauf = NULL, geaendert = $3, pruefbau = $4,
                 ${VORAB_WEG} WHERE nr = $1`,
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
               lauf = CASE WHEN $2 = 'eingetragen' THEN lauf ELSE NULL END, ${VORAB_WEG} WHERE nr = $1`,
      [nr, gewinnt ? "eingetragen" : "ueberholt", neu.rang, neu.baelle, neu.zeit_ms, jetzt, pruefbau]);
    return gewinnt ? "eingetragen" : "ueberholt";
  });
}

/**
 * ZU ZWEIT (ADR 0086): Das Urteil gilt fuer den Lauf, nicht fuer ein Profil.
 * Wartet derselbe Lauf noch fuer das andere Profil, bekommt er dasselbe Urteil,
 * ohne ein zweites Mal nachgespielt zu werden. Danach bleibt je Paar nur sein
 * bester Lauf eingetragen (paareBereinigen).
 */
async function paarUrteil(q, z, urteil, pruefbau, jetzt) {
  const diese = "(nr = $1 OR (kennung = $2 AND level_summe = $3 AND status = 'wartet'))";
  if (!urteil.eingetragen) {
    await q(`UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = $4, lauf = NULL, geaendert = $5, pruefbau = $6,
               ${VORAB_WEG} WHERE ${diese}`, [z.nr, z.kennung, z.level_summe, urteil.grund, jetzt, pruefbau]);
    return "abgelehnt";
  }
  await q(`UPDATE bestenliste_lauf SET status = 'eingetragen', rang = $4, baelle = $5, zeit_ms = $6, geaendert = $7, pruefbau = $8,
             ${VORAB_WEG} WHERE ${diese}`,
    [z.nr, z.kennung, z.level_summe, rangWert(urteil.rang), urteil.baelle, urteil.zeitMs, jetzt, pruefbau]);
  await paareBereinigen(q, z.level, z.level_summe, jetzt);
  return (await q("SELECT status FROM bestenliste_lauf WHERE nr = $1", [z.nr])).rows[0].status;
}

/**
 * Ergebnis einer Nachpruefung: gleich geblieben (neuer Bau vermerkt) oder nicht mehr gueltig.
 * Einen Lauf, den der Betreiber inzwischen korrigiert hat, laesst sie stehen (ADR 0096).
 */
export async function nachpruefungEintragen(db, uhr, nr, urteil, vorher, pruefbau) {
  const gleich = urteil.eingetragen && rangWert(urteil.rang) === vorher.rang && urteil.baelle === vorher.baelle
    && urteil.zeitMs === vorher.zeit_ms;
  if (gleich) await db.abfrage("UPDATE bestenliste_lauf SET pruefbau = $2 WHERE nr = $1 AND status = 'eingetragen'", [nr, pruefbau]);
  else await db.abfrage(`UPDATE bestenliste_lauf SET status = 'abgelehnt', grund = 'nicht-mehr-nachspielbar', lauf = NULL,
                           geaendert = $2, pruefbau = $3 WHERE nr = $1 AND status = 'eingetragen' AND NOT korrigiert`, [nr, uhr(), pruefbau]);
  return gleich;
}

/**
 * TECHNISCHE FEHLER VERWERFEN NIE EINEN LAUF (ADR 0080).
 *
 * Zwei Arten, an einem Lauf zu scheitern, und nur eine davon ist seine Schuld:
 *
 *   technisch  Der Browser kommt nicht hoch, der Arbeiter stirbt mittendrin
 *              (Neustart, Speicher, Ausrollen). Der Lauf geht zurueck nach
 *              "wartet", der Versuch zaehlt nicht, der Lauf bleibt erhalten.
 *   der Lauf   Das Nachspielen ueberschreitet die Frist oder bricht ab, und
 *              ein Selbsttest gleich danach zeigt einen gesunden Browser. Das
 *              zaehlt; nach drei solchen Versuchen gilt der Lauf als nicht
 *              anerkannt ("zeit" oder "absturz").
 *
 * Damit ein Lauf, der den Arbeiter immer wieder umwirft, nicht die Schlange
 * verstopft, wartet er nach jedem Mal laenger (`nicht_vor`, Rueckoff bis
 * hoechstens sechs Stunden) - verworfen wird er dafuer nicht.
 */
export const RUECKOFF = { anfangMs: 60_000, hoechstensMs: 6 * 3600_000 };

/**
 * Haengen gebliebene Pruefungen (Arbeiter abgestuerzt, kein Urteil nach der
 * doppelten Frist): zurueck nach "wartet", der Versuch zaehlt nicht, aber der
 * Rueckoff waechst mit jedem Mal. Nie abgelehnt, nie ohne Lauf.
 */
export async function haengendeLoesen(db, uhr, fristMs, { rueckoffMs = RUECKOFF.anfangMs, hoechstensMs = RUECKOFF.hoechstensMs } = {}) {
  const jetzt = uhr();
  await db.abfrage(`UPDATE bestenliste_lauf SET status = 'wartet', geaendert = $2, versuche = greatest(versuche - 1, 0),
      haenger = haenger + 1, nicht_vor = $2 + least($3 * power(2, least(haenger, 20)), $4)::bigint
    WHERE status = 'pruefen' AND geaendert < $1`, [jetzt - fristMs, jetzt, rueckoffMs, hoechstensMs]);
}

/**
 * Einen Lauf wieder in die Warteschlange.
 *   technisch: true  - der Arbeiter ist gescheitert, nicht der Lauf: Versuch zaehlt nicht.
 *   sonst            - der Lauf bei gesundem Browser: zaehlt; mit Rueckoff zurueck oder,
 *                      nach `versuche` Versuchen, mit `grund` abgelehnt.
 */
export async function zurueckstellen(db, uhr, nr, { technisch = false, versuche = 3, grund = "zeit",
                                                    rueckoffMs = RUECKOFF.anfangMs, hoechstensMs = RUECKOFF.hoechstensMs } = {}) {
  if (technisch) {
    await db.abfrage(`UPDATE bestenliste_lauf SET status = 'wartet', versuche = greatest(versuche - 1, 0), geaendert = $2
      WHERE nr = $1 AND status = 'pruefen'`, [nr, uhr()]);
    return "wartet";
  }
  const { rows } = await db.abfrage(`UPDATE bestenliste_lauf SET status = CASE WHEN versuche >= $3 THEN 'abgelehnt' ELSE 'wartet' END,
      grund = CASE WHEN versuche >= $3 THEN $4 ELSE NULL END,
      lauf = CASE WHEN versuche >= $3 THEN NULL ELSE lauf END, geaendert = $2,
      vorab_rang = CASE WHEN versuche >= $3 THEN NULL ELSE vorab_rang END,
      vorab_baelle = CASE WHEN versuche >= $3 THEN NULL ELSE vorab_baelle END,
      vorab_zeit_ms = CASE WHEN versuche >= $3 THEN NULL ELSE vorab_zeit_ms END,
      nicht_vor = CASE WHEN versuche >= $3 THEN NULL ELSE $2 + least($5 * power(2, greatest(versuche - 1, 0)), $6)::bigint END
    WHERE nr = $1 AND status = 'pruefen' RETURNING status`, [nr, uhr(), versuche, grund, rueckoffMs, hoechstensMs]);
  return rows[0]?.status ?? null;
}
