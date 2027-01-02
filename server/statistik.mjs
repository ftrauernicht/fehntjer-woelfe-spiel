/**
 * DIE ANONYMEN ZAEHLER IM ABGLEICH-DIENST (ADR 0096 Punkt 10, Stufe 3; ADR 0103).
 *
 *   POST /statistik   eine Meldung des Spiels (src/logik/statistik.ts): Fassung 2 ein Zwischenstand
 *                     (Delta) eines Geraets fuer einen Tag, Fassung 1 (aeltere Baue) ein ganzer
 *                     abgeschlossener Tag -> {ok}. Content-Type egal (das Spiel schickt text/plain,
 *                     dann braucht es keine CORS-Vorabfrage). Hoechstens 16 KB.
 *
 * EIN EIGENER WEG OHNE PROFIL. Die Meldung traegt keine Profil-ID, kein Geheimnis, keine Zeit
 * des Geraets, nur Tag, Bau und je Level die Summen. Der Dienst prueft sie streng
 * (`meldungPruefen`: bekannte Level, Grenzen je Zahl, jedes Level einmal), addiert sie in die
 * Tagessummen und vergisst sie. Keine Zeile gehoert zu einer Meldung; gespeichert wird je Zelle
 * nur, wie viele Geraete-Tage beitrugen (`meldungen`), damit der Leitstand Gruppen unter 5
 * ausblenden kann. Ein Geraet schickt am Tag mehrere Deltas; `meldungen` steigt nur, wenn die
 * Zelle das Kennzeichen `erste` traegt (erste Meldung dieses Geraets fuer diese Zelle an diesem
 * Tag), die Spielversion nur mit `erste` an der Meldung. Fassung 1 traegt es ueberall.
 *
 * Keine IP, auch nicht im Speicher: Die Bremse kennt die Verbindung nur als Hash mit einem Salz,
 * das nur im Speicher liegt und taeglich wechselt (wie bei den Fehlerberichten). Gebremst wird
 * still mit 429; das Spiel versucht es spaeter noch einmal.
 *
 * VERDICHTEN STATT LOESCHEN (ADR 0103, Nachtrag; Entscheidung des Betreibers): Tagessummen bleiben
 * 90 Tage. Jeder aeltere Tag geht in die Wochensumme seiner ISO-Woche (UTC, benannt nach dem Montag:
 * stat_level_woche, stat_tod_woche, stat_bau_woche) und ist als Tag weg; Wochensummen bleiben
 * 104 Wochen (zwei Jahre), dann weg. Das laeuft beim Start, stuendlich mit dem Dienst und hoechstens
 * einmal je Stunde beim Schreiben (`aufraeumen`).
 *
 * Ein Tag nach dem anderen, nicht erst ganze Wochen: Kein Tag bleibt laenger als 90 Tage einzeln
 * stehen. Eine Woche an der Grenze liegt darum eine Zeit lang halb in den Tagen, halb in ihrer
 * Wochensumme; jeder Tag steht genau an einer der beiden Stellen, der Leitstand zaehlt beide
 * zusammen (leitstand/schema.mjs, zaehler-2).
 *
 * Kein Doppelzaehlen: Das Verschieben ist je Tabelle EINE Anweisung (DELETE ... RETURNING, daraus
 * INSERT ... ON CONFLICT addiert), alle drei in einer Transaktion. Bricht sie ab, ist nichts
 * verschoben; ein zweiter Lauf findet die Tage nicht mehr. Laufen zwei Dienste zugleich, wartet das
 * zweite DELETE auf die Zeilen des ersten und findet danach nichts mehr. In die Tage hinter der
 * Grenze schreibt niemand: Eine Meldung ist hoechstens 14 Tage alt.
 */
import { createHmac, randomBytes } from "node:crypto";
import { meldungPruefen, STAT_GRENZEN, abschnitteFuer, tagVon, wochenAb } from "../src/logik/statistik.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";

const TAG_MS = 24 * 3600_000;

export const STATISTIK_GRENZEN = {
  /**
   * Meldungen je Verbindung (gehasht) in einer Stunde. Ein Geraet, das eine Stunde lang spielt, schickt
   * hoechstens etwa 12 Zwischenstaende im Fuenf-Minuten-Takt, dazu einige nach geschafften Leveln (nie
   * zwei innerhalb von zwei Minuten), beim Start und beim Verlassen: um 15, hoechstens gut 30. Nach Wochen
   * ohne Netz kommen einmal bis zu 14 Tage dazu. 60 reichen damit fuer ein Geraet mit vollem Vorrat oder
   * drei bis vier zugleich spielende hinter einer Adresse (Familie, Vereinsheim). Wer darueber liegt,
   * wartet nur: Das Geraet versucht es nach 15 Minuten wieder, und das Delta traegt dann alles mit.
   */
  jeVerbindung: 60,
  /** Alle Meldungen zusammen je Minute; darueber wird verworfen. */
  gesamtJeMinute: 600,
  /** Aufbewahrung der Tagessummen (Entscheidung des Betreibers: Rohdaten hoechstens 90 Tage), danach Wochensummen. */
  aufbewahrenTage: 90,
  /** Aufbewahrung der Wochensummen: 104 Wochen, die laufende mitgezaehlt (zwei Jahre). */
  aufbewahrenWochen: 104,
};

/** Die ISO-Woche (UTC) eines Tages als SQL, benannt nach ihrem Montag - wie `wocheVon` in src/logik/statistik.ts. */
export const WOCHE_SQL = (spalte) => `to_char(${spalte}::date - (extract(isodow FROM ${spalte}::date)::integer - 1), 'YYYY-MM-DD')`;

/**
 * Tage vor `grenze` in ihre Wochen schieben, Wochen vor `wochenGrenze` loeschen - in EINER Transaktion,
 * je Tabelle eine Anweisung (siehe oben). Gibt je Tabelle zurueck, wie viele Wochenzellen geschrieben wurden.
 */
export async function verdichten(db, { grenze, wochenGrenze }) {
  return db.transaktion(async (q) => {
    const n = [];
    const schieben = async (tag, woche, schluessel, summen) => {
      const r = await q(`WITH weg AS (DELETE FROM ${tag} WHERE tag < $1 RETURNING *)
        INSERT INTO ${woche} (woche, ${schluessel.join(", ")}, ${summen.join(", ")})
        SELECT ${WOCHE_SQL("tag")}, ${schluessel.join(", ")}, ${summen.map((s) => `sum(${s})`).join(", ")} FROM weg
        GROUP BY 1, ${schluessel.map((_, i) => i + 2).join(", ")}
        ON CONFLICT (woche, ${schluessel.join(", ")}) DO UPDATE SET ${summen.map((s) => `${s} = ${woche}.${s} + excluded.${s}`).join(", ")}`, [grenze]);
      n.push(r.rowCount ?? 0);
    };
    await schieben("stat_level", "stat_level_woche", ["level", "teil", "level_summe"], ["angefangen", "geschafft", "meldungen"]);
    await schieben("stat_tod", "stat_tod_woche", ["level", "teil", "level_summe", "abschnitt"], ["anzahl", "meldungen"]);
    await schieben("stat_bau", "stat_bau_woche", ["bau"], ["meldungen"]);
    for (const t of ["stat_level_woche", "stat_tod_woche", "stat_bau_woche"]) await q(`DELETE FROM ${t} WHERE woche < $1`, [wochenGrenze]);
    return n;
  });
}

/** Level, die das Spiel ausliefert: allein die Saison, zu zweit Saison und Koop-Level. */
const SAISON = new Map(LEVEL_LISTE.map((l) => [l.name, l]));
const KOOP = new Map(KOOP_LEVEL.map((l) => [l.name, l]));
const AKTUELL = new Map([...LEVEL_LISTE, ...KOOP_LEVEL].map((l) => [l.name, { summe: levelPruefsumme(l.daten), abschnitte: abschnitteFuer(l.daten.LEVEL_BREITE) }]));

export const statistikRegeln = (jetzt) => ({
  jetzt,
  bekannt: (level, teil) => (teil === "allein" ? SAISON.has(level) : SAISON.has(level) || KOOP.has(level)),
  // Die laufende Fassung kennt ihre Breite; eine andere Fassung (aelterer Bau) nur die allgemeine Grenze.
  abschnitte: (level, summe) => (AKTUELL.get(level)?.summe === summe ? AKTUELL.get(level).abschnitte : STAT_GRENZEN.abschnitte),
});

/** Die Wege fuer abgleich-dienst.mjs; `zaehler` und `Fehler` kommen vom Dienst. */
export function statistikWege({ db, uhr, grenzen = {}, Fehler, zaehler }) {
  const G = { ...STATISTIK_GRENZEN, ...grenzen };
  let salz = randomBytes(32), salzAb = uhr();
  const verbindung = (ip) => {
    if (uhr() - salzAb >= TAG_MS) { salz = randomBytes(32); salzAb = uhr(); }
    return createHmac("sha256", salz).update(String(ip ?? "")).digest("base64url").slice(0, 22);
  };
  const jeVerbindung = zaehler(3600_000, uhr), gesamt = zaehler(60_000, uhr);

  let zuletztAufgeraeumt = 0;
  const aufraeumen = async () => {
    zuletztAufgeraeumt = uhr();
    await verdichten(db, { grenze: tagVon(uhr() - G.aufbewahrenTage * TAG_MS), wochenGrenze: wochenAb(uhr(), G.aufbewahrenWochen) });
  };

  const wege = {
    "POST /statistik": async (koerper, ip) => {
      if (jeVerbindung.zaehlen(verbindung(ip)) > G.jeVerbindung) throw new Fehler(429, "Zu viele Meldungen");
      if (gesamt.zaehlen("alle") > G.gesamtJeMinute) throw new Fehler(429, "Zu viele Meldungen");
      const m = meldungPruefen(koerper, statistikRegeln(uhr()));
      if (!m) throw new Fehler(400, "Keine Meldung");
      if (uhr() - zuletztAufgeraeumt >= 3600_000) await aufraeumen();
      await db.transaktion(async (q) => {
        // Addieren, nie ersetzen: Zwei Geraete zugleich zaehlen beide (die Zeile ist waehrenddessen gesperrt).
        // Geraete-Tage (`meldungen`) nur mit dem Kennzeichen `erste`, sonst zaehlten fuenf Deltas eines Kinds als fuenf.
        for (const l of m.level) {
          await q(`INSERT INTO stat_level (tag, level, teil, level_summe, angefangen, geschafft, meldungen) VALUES ($1, $2, $3, $4, $5, $6, $7)
                   ON CONFLICT (tag, level, teil, level_summe) DO UPDATE SET angefangen = stat_level.angefangen + $5,
                     geschafft = stat_level.geschafft + $6, meldungen = stat_level.meldungen + $7`,
            [m.tag, l.level, l.teil, l.summe, l.angefangen, l.geschafft, l.erste ? 1 : 0]);
          for (const [abschnitt, anzahl, erste] of l.tode)
            await q(`INSERT INTO stat_tod (tag, level, teil, level_summe, abschnitt, anzahl, meldungen) VALUES ($1, $2, $3, $4, $5, $6, $7)
                     ON CONFLICT (tag, level, teil, level_summe, abschnitt) DO UPDATE SET anzahl = stat_tod.anzahl + $6, meldungen = stat_tod.meldungen + $7`,
              [m.tag, l.level, l.teil, l.summe, abschnitt, anzahl, erste ? 1 : 0]);
        }
        if (m.erste)
          await q(`INSERT INTO stat_bau (tag, bau, meldungen) VALUES ($1, $2, 1) ON CONFLICT (tag, bau) DO UPDATE SET meldungen = stat_bau.meldungen + 1`,
            [m.tag, m.bau]);
      });
      return { ok: true };
    },
  };

  return {
    wege,
    hoechstens: STAT_GRENZEN.bytes,
    aufraeumen,
    raeumeZaehler() { jeVerbindung.aufraeumen(); gesamt.aufraeumen(); },
  };
}
