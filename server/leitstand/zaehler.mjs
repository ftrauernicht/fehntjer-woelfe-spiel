/**
 * DIE ANONYMEN ZAEHLER IM LEITSTAND (ADR 0096 Punkt 10, Stufe 3; ADR 0103).
 *
 *   POST /api/zaehler  {tage: 7 | 30 | 90}  ->  Waermekarte (Tode je Abschnitt), Abbruchquote je
 *                      Level, Raeume im Treff je Tag, Spielversionen
 *   POST /api/zaehler  {wochen: 104}        ->  dasselbe ueber zwei Jahre, dazu je Woche Meldungen,
 *                      Anlaeufe und im Ziel (`verlauf`), die Raeume im Treff je Woche
 *
 * WOCHENSUMMEN (ADR 0103, Nachtrag): Tage aelter als 90 Tage liegen nur noch als Summe ihrer
 * ISO-Woche (UTC) vor, die Tage und Wochen des Abgleichs verdichtet der Abgleich, die Raeume im
 * Treff verdichtet dieser Dienst (`treffVerdichten`, stuendlich). Die zwei Jahre zaehlen darum ab
 * einem Montag Tage und Wochen zusammen; jeder Tag steht genau an einer der beiden Stellen.
 *
 * Die Tagessummen des Spiels schreibt der Abgleich (server/statistik.mjs, Tabellen stat_*); der
 * Leitstand liest sie nur ueber die Funktionen seines Lesers, schon zusammengezaehlt. Die Raeume
 * holt er selbst beim Treff ab (`treffAbholen`, stuendlich) und schreibt sie nach stat_treff.
 *
 * GRUPPEN UNTER 5: Jede Zelle, zu der weniger als 5 Meldungen (Geraete-Tage) beitrugen, kommt als
 * null heraus ("unter 5"). Ein Level mit weniger als 5 Meldungen zeigt weder Abbruchquote noch
 * Waermekarte. Ein Abschnitt ohne einen einzigen Tod steht als 0 da: Er verraet nichts ueber
 * Einzelne. Tage im Treff mit weniger als 5 Raeumen ebenso als null. Fuer Wochen gilt dasselbe: eine
 * Woche mit weniger als 5 Meldungen zeigt im Verlauf keine Zahl, eine Woche im Treff mit weniger als
 * 5 Raeumen ebenso. Keine Ausfuhr, nur Anzeige.
 */
import { KOOP_LEVEL, LEVEL_LISTE } from "../../src/logik/level-liste.ts";
import { levelPruefsumme } from "../../src/logik/level-pruefsumme.ts";
import { abschnitteFuer, kalenderwoche, tagVon, wochenAb } from "../../src/logik/statistik.ts";
import { Fehler } from "./gemeinsam.mjs";
import { WOCHE_SQL } from "./schema.mjs";

const TAG_MS = 24 * 3600_000;
/** Wie lange Tagessummen bleiben, bevor sie zu Wochen werden, und wie lange Wochensummen bleiben (wie server/statistik.mjs). */
export const ZAEHLER_AUFBEWAHREN = { tage: 90, wochen: 104 };
const KOOP = new Set(KOOP_LEVEL.map((l) => l.name));
const LEVEL = [...LEVEL_LISTE, ...KOOP_LEVEL].map((l) => ({ name: l.name, titel: l.titel, summe: levelPruefsumme(l.daten), abschnitte: abschnitteFuer(l.daten.LEVEL_BREITE) }));
const REIHEN = [...LEVEL_LISTE.map((l) => ["allein", l.name]), ...LEVEL_LISTE.map((l) => ["zusammen", l.name]), ...KOOP_LEVEL.map((l) => ["zusammen", l.name])];

/** "KW 40/2026" zu einem Montag. */
const kwText = (montag) => { const k = kalenderwoche(montag); return `KW ${k.kw}/${k.jahr}`; };

export function zaehlerAnsicht({ db, S, uhr, schwelle = 5, treff = null, abholen = fetch }) {
  const zelle = (n) => (n >= schwelle ? n : null);

  /** `{tage}` (7, 30, 90: Tagessummen) oder `{wochen}` (104: Tage und Wochensummen, je Woche). */
  async function zaehler({ tage = null, wochen = null }) {
    const jeWoche = wochen !== null;
    const ab = jeWoche ? wochenAb(uhr(), wochen) : tagVon(uhr() - (tage - 1) * TAG_MS);
    let lv, td, bau, verlaufRoh = [];
    try {
      if (jeWoche) {
        lv = (await db.abfrage(`SELECT * FROM ${S}.stat_level_wochen_summen($1)`, [ab])).rows;
        td = (await db.abfrage(`SELECT * FROM ${S}.stat_tod_wochen_summen($1)`, [ab])).rows;
        bau = (await db.abfrage(`SELECT woche AS tag, bau, meldungen FROM ${S}.stat_bau_wochen($1)`, [ab])).rows;
        verlaufRoh = (await db.abfrage(`SELECT * FROM ${S}.stat_verlauf_wochen($1)`, [ab])).rows;
      } else {
        lv = (await db.abfrage(`SELECT * FROM ${S}.stat_level_summen($1)`, [ab])).rows;
        td = (await db.abfrage(`SELECT * FROM ${S}.stat_tod_summen($1)`, [ab])).rows;
        bau = (await db.abfrage(`SELECT * FROM ${S}.stat_bau_tage($1)`, [ab])).rows;
      }
    } catch {
      // Der Abgleich hat noch keine Tabellen (statistik-1, fuer Wochen statistik-2) oder dem Leser keine Rechte darauf gegeben.
      lv = null;
    }
    // Die Raeume im Treff: je Tag, oder je Woche aus den Wochensummen und den juengeren Tagen.
    const treffReihe = (jeWoche
      ? await db.abfrage(`SELECT woche AS tag, sum(geoeffnet)::int AS geoeffnet, sum(zuzweit)::int AS zuzweit FROM (
            SELECT w.woche, w.geoeffnet, w.zuzweit FROM ${S}.stat_treff_woche w WHERE w.woche >= $1
            UNION ALL SELECT ${WOCHE_SQL("t.tag")}, t.geoeffnet, t.zuzweit FROM ${S}.stat_treff t WHERE t.tag >= $1) x
          GROUP BY woche ORDER BY woche`, [ab])
      : await db.abfrage(`SELECT tag, sum(geoeffnet)::int AS geoeffnet, sum(zuzweit)::int AS zuzweit FROM ${S}.stat_treff
          WHERE tag >= $1 GROUP BY tag ORDER BY tag`, [ab])).rows;
    const treffAlle = treffReihe.reduce((a, z) => ({ geoeffnet: a.geoeffnet + z.geoeffnet, zuzweit: a.zuzweit + z.zuzweit }), { geoeffnet: 0, zuzweit: 0 });
    const treffZellen = treffReihe.map((z) => ({ tag: z.tag, geoeffnet: zelle(z.geoeffnet), zuzweit: zelle(z.zuzweit) }));
    const antwort = {
      stand: uhr(), tage: jeWoche ? null : tage, wochen: jeWoche ? wochen : null, einheit: jeWoche ? "woche" : "tag", ab,
      ...(jeWoche ? { abKw: kwText(ab) } : {}), schwelle, eingerichtet: lv !== null, treffAbgeholt: treff !== null,
      treff: { ...(jeWoche ? { wochen: treffZellen.map(({ tag: w, ...z }) => ({ woche: w, kw: kwText(w), ...z })) } : { tage: treffZellen }),
               geoeffnet: zelle(treffAlle.geoeffnet), zuzweit: zelle(treffAlle.zuzweit) },
    };
    if (lv === null) return { ...antwort, level: [], baue: { liste: [], weitereUnterSchwelle: 0 }, meldungen: null, ...(jeWoche ? { verlauf: [] } : {}) };

    const fassung = new Map(LEVEL.map((l) => [l.name, l]));
    const level = REIHEN.map(([teil, name]) => {
      const l = fassung.get(name);
      const jetzt = lv.find((z) => z.level === name && z.teil === teil && z.level_summe === l.summe);
      const andere = lv.filter((z) => z.level === name && z.teil === teil && z.level_summe !== l.summe).reduce((a, z) => a + Number(z.meldungen), 0);
      const m = jetzt ? Number(jetzt.meldungen) : 0, genug = m >= schwelle;
      const angefangen = jetzt ? Number(jetzt.angefangen) : 0, geschafft = jetzt ? Number(jetzt.geschafft) : 0;
      const tode = Array.from({ length: l.abschnitte }, (_, i) => {
        if (!genug) return null;
        const z = td.find((x) => x.level === name && x.teil === teil && x.level_summe === l.summe && Number(x.abschnitt) === i);
        return z ? zelle(Number(z.meldungen)) === null ? null : Number(z.anzahl) : 0;
      });
      return {
        name, titel: l.titel, teil, art: KOOP.has(name) ? "koop" : "saison", abschnitte: l.abschnitte,
        meldungen: zelle(m), angefangen: genug ? angefangen : null, geschafft: genug ? geschafft : null,
        // Abbruchquote: Anlaeufe, die nicht ins Ziel kamen (1 - geschafft / angefangen).
        abbruch: genug && angefangen > 0 ? Math.round((1 - geschafft / angefangen) * 1000) / 1000 : null,
        tode, todeGesamt: genug ? tode.reduce((a, n) => a + (n ?? 0), 0) : null,
        andereFassungen: zelle(andere),
      };
    }).filter((l) => !(l.teil === "zusammen" && l.art === "saison" && l.meldungen === null));
    const jeBau = new Map();
    for (const z of bau) jeBau.set(z.bau, (jeBau.get(z.bau) ?? 0) + Number(z.meldungen));
    const baue = [...jeBau.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1));
    const sichtbar = baue.filter(([, n]) => n >= schwelle);
    return {
      ...antwort, level,
      baue: { liste: sichtbar.slice(0, 12).map(([b, n]) => ({ bau: b, meldungen: n })), weitereUnterSchwelle: baue.length - sichtbar.length },
      meldungen: zelle(baue.reduce((a, [, n]) => a + n, 0)),
      ...(jeWoche ? { verlauf: verlaufJeWoche(ab, bau, verlaufRoh) } : {}),
    };
  }

  /**
   * Je Woche seit `ab` bis zur laufenden: Meldungen (aus den Spielversionen: jede Meldung zaehlt dort
   * genau einmal), Anlaeufe und im Ziel ueber alle Level. Unter 5 Meldungen keine Zahl; eine Woche
   * ganz ohne Meldung steht als 0 da (sie verraet nichts).
   */
  function verlaufJeWoche(ab, bau, roh) {
    const meldungen = new Map();
    for (const z of bau) meldungen.set(z.tag, (meldungen.get(z.tag) ?? 0) + Number(z.meldungen));
    const anlaeufe = new Map(roh.map((z) => [z.woche, z]));
    const bis = Date.parse(`${wochenAb(uhr(), 1)}T00:00:00Z`);
    const reihe = [];
    for (let t = Date.parse(`${ab}T00:00:00Z`); t <= bis; t += 7 * TAG_MS) {
      const w = tagVon(t), m = meldungen.get(w) ?? 0, a = anlaeufe.get(w), genug = m >= schwelle;
      reihe.push({ woche: w, kw: kwText(w), meldungen: m === 0 ? 0 : zelle(m),
        angefangen: m === 0 ? 0 : genug ? Number(a?.angefangen ?? 0) : null, geschafft: m === 0 ? 0 : genug ? Number(a?.geschafft ?? 0) : null });
    }
    return reihe;
  }

  /**
   * Die Raeume im Treff: Tage aelter als 90 Tage in ihre ISO-Woche schieben, Wochen aelter als zwei
   * Jahre loeschen. Wie im Abgleich eine Anweisung je Schritt in einer Transaktion: Ein Abbruch
   * verschiebt nichts, eine Wiederholung findet die Tage nicht mehr.
   */
  async function treffVerdichten() {
    const grenze = tagVon(uhr() - ZAEHLER_AUFBEWAHREN.tage * TAG_MS), wochenGrenze = wochenAb(uhr(), ZAEHLER_AUFBEWAHREN.wochen);
    await db.transaktion(async (q) => {
      await q(`WITH weg AS (DELETE FROM ${S}.stat_treff WHERE tag < $1 RETURNING tag, geoeffnet, zuzweit)
               INSERT INTO ${S}.stat_treff_woche (woche, geoeffnet, zuzweit) SELECT ${WOCHE_SQL("tag")}, sum(geoeffnet), sum(zuzweit) FROM weg GROUP BY 1
               ON CONFLICT (woche) DO UPDATE SET geoeffnet = ${S}.stat_treff_woche.geoeffnet + excluded.geoeffnet,
                 zuzweit = ${S}.stat_treff_woche.zuzweit + excluded.zuzweit`, [grenze]);
      await q(`DELETE FROM ${S}.stat_treff_woche WHERE woche < $1`, [wochenGrenze]);
    });
  }

  /**
   * Die Raeume beim Treff abholen (LEITSTAND_TREFF, dessen eigener Port fuer die Zaehlung). Je Tag und
   * Start des Treffs der groesste gesehene Stand: Mehrfaches Abholen zaehlt nichts doppelt, ein Neustart
   * des Treffs beginnt eine neue Zeile. Scheitert es, bleibt alles, wie es war.
   */
  async function treffAbholen() {
    if (!treff) return null;
    let daten;
    try {
      const r = await abholen(`${treff}/zaehlung`, { signal: AbortSignal.timeout(5000), redirect: "error" });
      if (!r.ok) throw new Error(`Status ${r.status}`);
      daten = await r.json();
    } catch (f) {
      console.error("Treff-Zaehlung:", f instanceof Error ? f.message : String(f));
      return null;
    }
    const seit = Number(daten?.seit);
    const tage = Array.isArray(daten?.tage) ? daten.tage : [];
    if (!Number.isSafeInteger(seit) || seit <= 0) return null;
    let n = 0;
    await db.transaktion(async (q) => {
      for (const t of tage.slice(-14)) {
        const ok = typeof t?.tag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t.tag)
          && [t.geoeffnet, t.zuzweit].every((x) => Number.isSafeInteger(x) && x >= 0 && x <= 1_000_000);
        if (!ok) continue;
        await q(`INSERT INTO ${S}.stat_treff (tag, seit, geoeffnet, zuzweit) VALUES ($1, $2, $3, $4)
                 ON CONFLICT (tag, seit) DO UPDATE SET geoeffnet = greatest(${S}.stat_treff.geoeffnet, $3), zuzweit = greatest(${S}.stat_treff.zuzweit, $4)`,
          [t.tag, seit, t.geoeffnet, t.zuzweit]);
        n++;
      }
    });
    // Wie die Rohdaten des Spiels: nach 90 Tagen in Wochensummen (treffVerdichten, auch ohne Treff stuendlich).
    return n;
  }

  const wege = {
    "/api/zaehler": { tun: async (k) => {
      if (k.wochen !== undefined) {
        if (k.wochen !== ZAEHLER_AUFBEWAHREN.wochen || k.tage !== undefined) throw new Fehler(400, "Zeitraum: 7, 30 oder 90 Tage oder 104 Wochen.");
        return zaehler({ wochen: k.wochen });
      }
      const tage = k.tage === undefined ? 30 : k.tage;
      if (![7, 30, 90].includes(tage)) throw new Fehler(400, "Zeitraum: 7, 30 oder 90 Tage oder 104 Wochen.");
      return zaehler({ tage });
    } },
  };
  return { wege, zaehler, treffAbholen, treffVerdichten };
}
