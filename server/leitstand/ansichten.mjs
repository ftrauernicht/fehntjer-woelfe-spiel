/**
 * WAS DER LEITSTAND ZEIGT, Stufe 1: nur lesen (ADR 0096).
 *
 * Alles aus Daten, die fuer Abgleich, Bestenliste und Fehlerberichte ohnehin beim
 * Dienst liegen. Gerechnet wird mit denselben Dateien wie im Spiel (src/logik/),
 * damit Punkte und Medaillen hier genau so aussehen wie auf dem Geraet.
 *
 * GRUPPEN UNTER 5: Jede Zahl in der Statistik, die weniger als 5 Profile
 * zusammenfasst, kommt als null heraus ("unter 5"), und Mittelwerte und Zeiten
 * dazu fehlen. Die Ansicht eines einzelnen Profils ist davon ausgenommen - sie
 * dient der Hilfe im Einzelfall und steht darum jedes Mal im Protokoll.
 */
import { lesen as erfolgeLesen } from "../../src/logik/erfolge.ts";
import { bonusSumme, kontostand, lesen as fanshopLesen, verdient } from "../../src/logik/fanshop.ts";
import { KATALOG } from "../../src/logik/fanshop-katalog.ts";
import { KOOP_LEVEL, LEVEL_LISTE, levelEintrag } from "../../src/logik/level-liste.ts";
import { levelPruefsumme } from "../../src/logik/level-pruefsumme.ts";
import { listenName, rangAusWert, unterscheidung } from "../../src/logik/bestenliste.ts";
import { profilAus } from "../../src/logik/profile.ts";
import { Fehler, protokollieren } from "./gemeinsam.mjs";

export const SCHWELLE = 5;
const TAG_MS = 24 * 3600_000;
const SAISON = LEVEL_LISTE.map((l) => l.name), KOOP = KOOP_LEVEL.map((l) => l.name);
const RAENGE = ["bronze", "silber", "gold", "platin"];
const ARTIKEL = new Map(KATALOG.map((a) => [a.id, a]));
const SUMME = new Map([...LEVEL_LISTE, ...KOOP_LEVEL].map((l) => [l.name, levelPruefsumme(l.daten)]));

/** Unter der Schwelle: null. */
export const zelle = (n) => (n >= SCHWELLE ? n : null);
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const runden = (x, n = 1) => (x === null ? null : Math.round(x * 10 ** n) / 10 ** n);
export const tagVon = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Ein gespeicherter Stand, nachsichtig gelesen wie im Spiel. Kaputtes: null. */
function standLesen(text) {
  let s;
  try { s = JSON.parse(text); } catch { return null; }
  if (!s || typeof s !== "object") return null;
  const teil = (n) => (s.teile && typeof s.teile === "object" && s.teile[n] ? JSON.stringify(s.teile[n]) : null);
  return {
    profil: profilAus(s.profil),
    erfolge: erfolgeLesen(teil("erfolge")),
    zusammen: erfolgeLesen(teil("zusammen")),
    fanshop: fanshopLesen(teil("fanshop")),
    teile: s.teile && typeof s.teile === "object" ? Object.keys(s.teile).sort() : [],
  };
}

export function ansichten({ db, S, uhr }) {
  let zwischen = null;   // { bis, daten } - die Statistik, zehn Minuten

  async function statistikRechnen() {
    const jetzt = uhr();
    const { rows } = await db.abfrage("SELECT id, stand, abgleich FROM abgleich_profil");
    const aktiv = { tag: 0, woche: 0, monat: 0, gesamt: rows.length };
    const level = new Map();
    const lv = (name, teil) => {
      const k = `${teil}:${name}`;
      if (!level.has(k)) level.set(k, { name, teil, n: 0, raenge: { bronze: 0, silber: 0, gold: 0, platin: 0 }, baelle: [], zeiten: [] });
      return level.get(k);
    };
    const gekauft = new Map(), getragen = new Map();
    for (const z of rows) {
      if (z.abgleich >= jetzt - TAG_MS) aktiv.tag++;
      if (z.abgleich >= jetzt - 7 * TAG_MS) aktiv.woche++;
      if (z.abgleich >= jetzt - 30 * TAG_MS) aktiv.monat++;
      const s = standLesen(z.stand);
      if (!s) continue;
      for (const [teil, e, reihe] of [["allein", s.erfolge, SAISON], ["zusammen", s.zusammen, [...SAISON, ...KOOP]]]) {
        if (!e) continue;
        for (const name of reihe) {
          const x = e.level[name];
          if (!x) continue;
          const l = lv(name, teil);
          l.n++; l.raenge[x.rang]++; l.baelle.push(x.baelle); l.zeiten.push(x.zeit);
        }
      }
      if (s.fanshop) {
        for (const id of Object.keys(s.fanshop.besitz)) gekauft.set(id, (gekauft.get(id) ?? 0) + 1);
        for (const w of Object.values(s.fanshop.angelegt)) if (w?.id) getragen.set(w.id, (getragen.get(w.id) ?? 0) + 1);
      }
    }
    const reihen = [...LEVEL_LISTE.map((l) => ["allein", l]), ...LEVEL_LISTE.map((l) => ["zusammen", l]), ...KOOP_LEVEL.map((l) => ["zusammen", l])];
    const levelListe = reihen.map(([teil, e]) => {
      const l = level.get(`${teil}:${e.name}`) ?? { n: 0, raenge: {}, baelle: [], zeiten: [] };
      const genug = l.n >= SCHWELLE;
      return {
        name: e.name, titel: e.titel, teil, art: KOOP.includes(e.name) ? "koop" : "saison",
        geschafft: zelle(l.n),
        raenge: genug ? Object.fromEntries(RAENGE.map((r) => [r, zelle(l.raenge[r] ?? 0)])) : null,
        // Gold und Platin zusammen; nur, wenn auch der Rest (n minus diese) 0 oder mindestens 5 ist -
        // sonst liesse sich eine kleine Gruppe aus der Differenz zur Gesamtzahl ablesen.
        goldPlus: genug ? (() => { const g = (l.raenge.gold ?? 0) + (l.raenge.platin ?? 0), rest = l.n - g;
          return g >= SCHWELLE && (rest === 0 || rest >= SCHWELLE) ? g : null; })() : null,
        baelleMittel: genug ? runden(l.baelle.reduce((a, b) => a + b, 0) / l.n) : null,
        zeitMedian: genug ? runden(median(l.zeiten)) : null,
        zeitBeste: genug ? runden(Math.min(...l.zeiten)) : null,
      };
    }).filter((l) => !(l.teil === "zusammen" && l.art === "saison" && l.geschafft === null));
    const rangliste = (m) => {
      const alle = [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      const sichtbar = alle.filter(([, n]) => n >= SCHWELLE);
      return {
        liste: sichtbar.slice(0, 10).map(([id, n]) => ({ id, name: ARTIKEL.get(id)?.name ?? id, platz: ARTIKEL.get(id)?.platz ?? null, anzahl: n })),
        weitereUnterSchwelle: alle.length - sichtbar.length,
      };
    };
    return {
      stand: jetzt, schwelle: SCHWELLE,
      aktiv: { tag: zelle(aktiv.tag), woche: zelle(aktiv.woche), monat: zelle(aktiv.monat), gesamt: zelle(aktiv.gesamt) },
      level: levelListe,
      fanshop: { gekauft: rangliste(gekauft), getragen: rangliste(getragen) },
    };
  }

  async function statistik() {
    if (zwischen && zwischen.bis > uhr()) return zwischen.daten;
    const daten = await statistikRechnen();
    zwischen = { bis: uhr() + 10 * 60_000, daten };
    return daten;
  }

  /** Einmal am Tag die aktiven Profile festhalten: So entsteht ein Verlauf, ohne einen Wert je Profil. */
  async function tagesstandSchreiben() {
    const jetzt = uhr(), tag = tagVon(jetzt);
    const da = (await db.abfrage(`SELECT 1 FROM ${S}.stat_tag WHERE tag = $1 AND art = 'aktiv' LIMIT 1`, [tag])).rows[0];
    if (da) return false;
    const r = (await db.abfrage(`SELECT count(*) FILTER (WHERE abgleich >= $1)::int AS tag, count(*) FILTER (WHERE abgleich >= $2)::int AS woche,
        count(*) FILTER (WHERE abgleich >= $3)::int AS monat, count(*)::int AS gesamt FROM abgleich_profil`,
      [jetzt - TAG_MS, jetzt - 7 * TAG_MS, jetzt - 30 * TAG_MS])).rows[0];
    await db.transaktion(async (q) => {
      for (const k of ["tag", "woche", "monat", "gesamt"])
        await q(`INSERT INTO ${S}.stat_tag (tag, art, schluessel, wert) VALUES ($1, 'aktiv', $2, $3) ON CONFLICT DO NOTHING`, [tag, k, r[k]]);
    });
    return true;
  }

  async function verlauf(tage = 30) {
    const { rows } = await db.abfrage(`SELECT tag, schluessel, wert FROM ${S}.stat_tag WHERE art = 'aktiv' AND tag >= $1 ORDER BY tag`,
      [tagVon(uhr() - tage * TAG_MS)]);
    const m = new Map();
    for (const z of rows) { if (!m.has(z.tag)) m.set(z.tag, { datum: z.tag }); m.get(z.tag)[z.schluessel] = zelle(Number(z.wert)); }
    return [...m.values()];
  }

  async function fehlerZeilen() {
    const { rows } = await db.abfrage("SELECT schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner FROM fehler_bericht ORDER BY letztes DESC LIMIT 500");
    return rows.map((z) => {
      const j = (t) => { try { return JSON.parse(t); } catch { return {}; } };
      return { ...z, beispiel: j(z.beispiel), browser: j(z.browser), zeichner: j(z.zeichner) };
    });
  }
  const fehlerZaehlung = (zeilen) => {
    const jetzt = uhr();
    return { eintraege: zeilen.length, neu24h: zeilen.filter((z) => z.erstes >= jetzt - TAG_MS).length,
             letzte24h: zeilen.filter((z) => z.letztes >= jetzt - TAG_MS).length, meldungen: zeilen.reduce((a, z) => a + z.anzahl, 0) };
  };

  async function namenVon(ids) {
    if (!ids.length) return new Map();
    const { rows } = await db.abfrage("SELECT id, stand FROM abgleich_profil WHERE id = ANY($1::text[])", [[...new Set(ids)]]);
    return new Map(rows.map((z) => { const s = standLesen(z.stand); return [z.id, s?.profil ? `${s.profil.name} ${s.profil.zahl}` : "?"]; }));
  }

  async function protokollZeilen(where = "", werte = [], grenze = 50) {
    const { rows } = await db.abfrage(`SELECT p.nr, p.zeit, p.zugang, z.bezeichnung AS passkey, p.aktion, p.ziel_art, p.ziel, p.vorher, p.nachher, p.grund, p.bezug, p.ergebnis
      FROM ${S}.protokoll p LEFT JOIN ${S}.zugang z ON z.id = p.zugang ${where} ORDER BY p.nr DESC LIMIT ${grenze}`, werte);
    const namen = await namenVon(rows.filter((z) => z.ziel_art === "profil" && z.ziel).map((z) => z.ziel));
    return rows.map((z) => ({ ...z, nr: Number(z.nr), zielName: z.ziel_art === "profil" ? (namen.get(z.ziel) ?? null) : null,
      zielNummer: z.ziel_art === "profil" && z.ziel ? unterscheidung(z.ziel) : null }));
  }

  const istId = (v) => typeof v === "string" && /^[a-z0-9]{6,24}$/.test(v);

  const wege = {
    "/api/uebersicht": { tun: async () => {
      await tagesstandSchreiben();
      const st = await statistik(), f = await fehlerZeilen();
      return { aktiv: st.aktiv, schwelle: SCHWELLE, verlauf: await verlauf(30), fehler: fehlerZaehlung(f),
               neueFehler: f.filter((z) => z.erstes >= uhr() - TAG_MS).slice(0, 5).map((z) => ({ kennung: z.schluessel.slice(0, 12), text: z.beispiel.text, anzahl: z.anzahl })),
               letzte: await protokollZeilen("", [], 8) };
    } },

    "/api/statistik": { tun: () => statistik() },

    "/api/fehler": { tun: async () => {
      const f = await fehlerZeilen(), seit = uhr() - TAG_MS;
      return { zaehlung: fehlerZaehlung(f), liste: f.slice(0, 200).map((z) => ({
        kennung: z.schluessel.slice(0, 12), neu: z.erstes >= seit, anzahl: z.anzahl, erstes: z.erstes, letztes: z.letztes,
        text: z.beispiel.text ?? "", stelle: z.beispiel.stelle ?? "", stand: z.beispiel.stand ?? "", art: z.beispiel.art ?? "",
        level: z.beispiel.level ?? null, browser: z.browser })) };
    } },

    "/api/fehler/eintrag": { tun: async (k) => {
      if (typeof k.kennung !== "string" || !/^[0-9a-f]{12}$/.test(k.kennung)) throw new Fehler(400, "Welcher Eintrag?");
      const z = (await fehlerZeilen()).find((x) => x.schluessel.startsWith(k.kennung));
      if (!z) throw new Fehler(404, "Diesen Eintrag gibt es nicht (mehr).");
      const b = z.beispiel;
      return { kennung: k.kennung, anzahl: z.anzahl, erstes: z.erstes, letztes: z.letztes, browser: z.browser, zeichner: z.zeichner,
        text: b.text, stelle: b.stelle, stapel: Array.isArray(b.stapel) ? b.stapel : [], szene: b.szene, zustand: b.zustand, level: b.level,
        modus: b.modus, stand: b.stand, bau: b.bau, art: b.art, speicher: b.speicher, textur: b.textur, webview: b.webview };
    } },

    "/api/profile/suchen": { tun: async (k) => {
      const text = typeof k.text === "string" ? k.text.normalize("NFC").trim().slice(0, 60) : "";
      const nummer = typeof k.nummer === "string" && /^\d{4}$/.test(k.nummer.trim()) ? k.nummer.trim() : null;
      if (!text && !nummer) throw new Fehler(400, "Name oder Nummer angeben");
      // "Flinker Wolf 7": eine Zahl am Ende ist die Zahl des Profils.
      const m = /^(.*?)\s*(\d{1,2})?$/.exec(text);
      const name = (m?.[1] ?? "").toLocaleLowerCase("de"), zahl = m?.[2] ? Number(m[2]) : null;
      const { rows } = await db.abfrage("SELECT id, stand, abgleich FROM abgleich_profil");
      const treffer = [];
      for (const z of rows) {
        if (nummer && unterscheidung(z.id) !== nummer) continue;
        const s = standLesen(z.stand);
        if (!s?.profil) continue;
        if (name && !s.profil.name.toLocaleLowerCase("de").includes(name)) continue;
        if (zahl !== null && s.profil.zahl !== zahl) continue;
        treffer.push({ id: z.id, name: s.profil.name, zahl: s.profil.zahl, nummer: unterscheidung(z.id), letzterAbgleich: z.abgleich });
        if (treffer.length > 20) break;
      }
      treffer.sort((a, b) => b.letzterAbgleich - a.letzterAbgleich);
      return { treffer: treffer.slice(0, 20), mehr: treffer.length > 20 };
    } },

    "/api/profil": { tun: async (k, ctx) => {
      if (!istId(k.id)) throw new Fehler(400, "Welches Profil?");
      const z = (await db.abfrage("SELECT id, stand, abgleich FROM abgleich_profil WHERE id = $1", [k.id])).rows[0];
      if (!z) throw new Fehler(404, "Dieses Profil gibt es nicht (mehr).");
      const s = standLesen(z.stand);
      if (!s?.profil) throw new Fehler(422, "Der gespeicherte Stand ist nicht lesbar.");
      await protokollieren(db.abfrage, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "profil-angesehen", zielArt: "profil", ziel: z.id });
      const e = s.erfolge ?? { level: {} }, zu = s.zusammen ?? { level: {} }, f = s.fanshop;
      const v = f ? verdient(e, SAISON, f.abschluesse, zu, KOOP) : null;
      const ausgegeben = f ? Object.values(f.besitz).reduce((a, b) => a + b, 0) : 0;
      const zeile = (x) => (x ? { rang: x.rang, baelle: x.baelle, zeit: x.zeit } : null);
      return {
        id: z.id, name: s.profil.name, zahl: s.profil.zahl, nummer: unterscheidung(z.id), farbe: s.profil.farbe,
        bildcode: s.profil.code !== null, letzterAbgleich: z.abgleich, inListe: listenName(s.profil) !== null,
        punkte: f ? { raenge: v.raenge, meilensteine: v.meilensteine, abschluesse: v.abschluesse, bonus: bonusSumme(f), ausgegeben,
                      kontostand: kontostand(f, e, SAISON, zu, KOOP) } : null,
        level: [...LEVEL_LISTE, ...KOOP_LEVEL].map((l) => ({ name: l.name, titel: l.titel, art: KOOP.includes(l.name) ? "koop" : "saison",
          allein: KOOP.includes(l.name) ? null : zeile(e.level[l.name]), zusammen: zeile(zu.level[l.name]) })),
        fanshop: f ? {
          besitz: Object.entries(f.besitz).map(([id, preis]) => ({ id, name: ARTIKEL.get(id)?.name ?? id, preis })).sort((a, b) => a.name.localeCompare(b.name, "de")),
          getragen: Object.entries(f.angelegt).filter(([, w]) => w?.id).map(([platz, w]) => ({ platz, id: w.id, name: ARTIKEL.get(w.id)?.name ?? w.id })),
        } : null,
        teile: s.teile,
      };
    } },

    "/api/bestenliste": { tun: async (k) => {
      const e = levelEintrag(k.level);
      if (!e || !SUMME.has(e.name)) throw new Fehler(400, "Welches Level?");
      if (k.kategorie !== "allein" && k.kategorie !== "zuzweit") throw new Fehler(400, "allein oder zuzweit?");
      const { rows } = await db.abfrage(`SELECT nr, profil, status, grund, rang, baelle, zeit_ms, vorab_rang, vorab_baelle, vorab_zeit_ms, eingereicht,
          kennung, spieler_nr, gast, level_summe FROM bestenliste_lauf WHERE level = $1 AND kategorie = $2
        ORDER BY (status = 'eingetragen') DESC, coalesce(rang, vorab_rang) DESC NULLS LAST, coalesce(baelle, vorab_baelle) DESC NULLS LAST,
          coalesce(zeit_ms, vorab_zeit_ms) ASC NULLS LAST, eingereicht ASC LIMIT 200`, [e.name, k.kategorie]);
      const namen = await namenVon(rows.map((z) => z.profil));
      const aktuell = SUMME.get(e.name);
      return { level: e.name, titel: e.titel, kategorie: k.kategorie, eintraege: rows.map((z) => ({
        nr: Number(z.nr), status: z.status, grund: z.grund, name: namen.get(z.profil) ?? "?", nummer: unterscheidung(z.profil), profil: z.profil,
        rang: rangAusWert(z.rang ?? z.vorab_rang) ?? null, baelle: z.baelle ?? z.vorab_baelle, zeitMs: z.zeit_ms ?? z.vorab_zeit_ms,
        vorlaeufig: (z.status === "wartet" || z.status === "pruefen") && z.vorab_rang !== null, eingereicht: z.eingereicht,
        paar: z.kennung.slice(0, 8), spielerNr: z.spieler_nr, gast: z.gast, alteFassung: z.level_summe !== aktuell })) };
    } },

    "/api/protokoll": { tun: async (k) => {
      const vor = Number.isInteger(k.vor) && k.vor > 0 ? k.vor : null;
      const zeilen = await protokollZeilen(vor ? "WHERE p.nr < $1" : "", vor ? [vor] : [], 50);
      return { eintraege: zeilen, weiter: zeilen.length === 50 ? zeilen.at(-1).nr : null };
    } },
  };

  return { wege, statistik, tagesstandSchreiben, fehlerZeilen, fehlerZaehlung };
}
