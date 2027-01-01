/**
 * DIE ANONYMEN ZAEHLER IM ABGLEICH-DIENST (ADR 0096 Punkt 10, Stufe 3; ADR 0103).
 *
 *   POST /statistik   eine Meldung des Spiels: ein Tag eines Geraets (src/logik/statistik.ts)
 *                     -> {ok}. Content-Type egal (das Spiel schickt text/plain, dann braucht es
 *                     keine CORS-Vorabfrage). Hoechstens 16 KB.
 *
 * EIN EIGENER WEG OHNE PROFIL. Die Meldung traegt keine Profil-ID, kein Geheimnis, keine Zeit
 * des Geraets, nur Tag, Bau und je Level die Summen. Der Dienst prueft sie streng
 * (`meldungPruefen`: bekannte Level, Grenzen je Zahl, jedes Level einmal), addiert sie in die
 * Tagessummen und vergisst sie. Keine Zeile gehoert zu einer Meldung; gespeichert wird je Zelle
 * nur, wie viele Meldungen beitrugen (`meldungen`), damit der Leitstand Gruppen unter 5
 * ausblenden kann.
 *
 * Keine IP, auch nicht im Speicher: Die Bremse kennt die Verbindung nur als Hash mit einem Salz,
 * das nur im Speicher liegt und taeglich wechselt (wie bei den Fehlerberichten). Gebremst wird
 * still mit 429; das Spiel versucht es spaeter noch einmal.
 *
 * Aufbewahrt werden die Tagessummen 90 Tage (Entscheidung des Betreibers), danach geloescht -
 * beim Start, stuendlich mit dem Dienst und hoechstens einmal je Stunde beim Schreiben.
 */
import { createHmac, randomBytes } from "node:crypto";
import { meldungPruefen, STAT_GRENZEN, abschnitteFuer, tagVon } from "../src/logik/statistik.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";

const TAG_MS = 24 * 3600_000;

export const STATISTIK_GRENZEN = {
  /** Meldungen je Verbindung (gehasht) in einer Stunde. Ein Geraet schickt je Tag eine, nach Wochen ohne Netz bis zu 14. */
  jeVerbindung: 30,
  /** Alle Meldungen zusammen je Minute; darueber wird verworfen. */
  gesamtJeMinute: 600,
  /** Aufbewahrung der Tagessummen (Entscheidung des Betreibers: Rohdaten hoechstens 90 Tage). */
  aufbewahrenTage: 90,
};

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
    const grenze = tagVon(uhr() - G.aufbewahrenTage * TAG_MS);
    for (const t of ["stat_level", "stat_tod", "stat_bau"]) await db.abfrage(`DELETE FROM ${t} WHERE tag < $1`, [grenze]);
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
        for (const l of m.level) {
          await q(`INSERT INTO stat_level (tag, level, teil, level_summe, angefangen, geschafft, meldungen) VALUES ($1, $2, $3, $4, $5, $6, 1)
                   ON CONFLICT (tag, level, teil, level_summe) DO UPDATE SET angefangen = stat_level.angefangen + $5,
                     geschafft = stat_level.geschafft + $6, meldungen = stat_level.meldungen + 1`,
            [m.tag, l.level, l.teil, l.summe, l.angefangen, l.geschafft]);
          for (const [abschnitt, anzahl] of l.tode)
            await q(`INSERT INTO stat_tod (tag, level, teil, level_summe, abschnitt, anzahl, meldungen) VALUES ($1, $2, $3, $4, $5, $6, 1)
                     ON CONFLICT (tag, level, teil, level_summe, abschnitt) DO UPDATE SET anzahl = stat_tod.anzahl + $6, meldungen = stat_tod.meldungen + 1`,
              [m.tag, l.level, l.teil, l.summe, abschnitt, anzahl]);
        }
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
