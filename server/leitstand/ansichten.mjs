/**
 * WAS DER LEITSTAND ZEIGT (ADR 0096). Die Eingriffe selbst stehen in aktionen.mjs.
 *
 * Alles aus Daten, die fuer Abgleich, Bestenliste und Fehlerberichte ohnehin beim
 * Dienst liegen. Gerechnet wird mit denselben Dateien wie im Spiel (src/logik/),
 * damit Punkte und Medaillen hier genau so aussehen wie auf dem Geraet.
 *
 * GRUPPEN UNTER 5: Jede Zahl in der Statistik, die weniger als 5 Profile
 * zusammenfasst, kommt als null heraus ("unter 5"), und Mittelwerte und Zeiten
 * dazu fehlen. Die Ansicht eines einzelnen Profils ist davon ausgenommen - sie
 * dient der Hilfe im Einzelfall und steht darum jedes Mal im Protokoll.
 *
 * Die Tabellen des Abgleichs liest der Leitstand nie selbst, nur ueber die
 * Funktionen des Lesers in seinem Schema (schema.mjs, Befund H1).
 */
import { bonusSumme, verdient } from "../../src/logik/fanshop.ts";
import { KATALOG } from "../../src/logik/fanshop-katalog.ts";
import { KOOP_LEVEL, LEVEL_LISTE, levelEintrag } from "../../src/logik/level-liste.ts";
import { levelPruefsumme } from "../../src/logik/level-pruefsumme.ts";
import { listenName, rangAusWert, unterscheidung } from "../../src/logik/bestenliste.ts";
import { rueckfrageEingabe, rueckfrageText } from "../../src/logik/rueckfrage.ts";
import { aufloesen, stellenIn } from "../quellkarten.mjs";
import { Fehler, protokollieren } from "./gemeinsam.mjs";
import { zaehler as zaehlerFuer } from "../netz.mjs";
import { standLesen } from "./stand.mjs";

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

/**
 * Die Suche nach einer Rueckfragenummer (Stufe 3) ist gebremst: so viele je zehn Minuten, fuer alle
 * Sitzungen zusammen (es gibt nur den Betreiber). Jede Suche steht im Protokoll, ohne die Nummer.
 */
export const RUECKFRAGE_GRENZEN = { jeZehnMinuten: 10 };

export function ansichten({ db, S, uhr, betreiberSicht, quellkarten = null, marktZaehlung = async () => null, namenStand = async () => null,
  rueckfrageGrenzen = {} }) {
  let zwischen = null;   // { bis, daten } - die Statistik, zehn Minuten
  const RG = { ...RUECKFRAGE_GRENZEN, ...rueckfrageGrenzen };
  const rueckfrageSuchen = zaehlerFuer(10 * 60_000, uhr);

  async function statistikRechnen() {
    const jetzt = uhr();
    const { rows } = await db.abfrage(`SELECT id, stand, abgleich FROM ${S}.abgleich_profile()`);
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
    const r = (await db.abfrage(`SELECT tag, woche, monat, gesamt FROM ${S}.abgleich_zaehlung($1, $2, $3)`,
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
    const { rows } = await db.abfrage(`SELECT schluessel, anzahl, erstes, letztes, beispiel, browser, zeichner FROM ${S}.fehler_berichte()`);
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

  /** Die Namen des Betreibers (Stufe 2): Map id -> Name, fuer alle oder fuer diese Profile. */
  async function betreiberNamen(ids = null) {
    const { rows } = await db.abfrage(`SELECT profil, inhalt FROM ${S}.aenderung WHERE art = 'name' AND aktiv
      ${ids ? "AND profil = ANY ($1::text[])" : ""} ORDER BY nr`, ids ? [[...new Set(ids)]] : []);
    return new Map(rows.filter((z) => typeof z.inhalt?.text === "string").map((z) => [z.profil, z.inhalt.text]));
  }

  /** "Mia (Flinker Wolf 7)": der Name des Betreibers vorn, der gewuerfelte dahinter. */
  const nameMit = (s, b) => (s?.profil ? (b ? `${b} (${s.profil.name} ${s.profil.zahl})` : `${s.profil.name} ${s.profil.zahl}`) : "?");

  async function namenVon(ids) {
    if (!ids.length) return new Map();
    const { rows } = await db.abfrage(`SELECT id, stand FROM ${S}.abgleich_profile($1::text[])`, [[...new Set(ids)]]);
    const b = await betreiberNamen(ids);
    return new Map(rows.map((z) => [z.id, nameMit(standLesen(z.stand), b.get(z.id))]));
  }

  async function protokollZeilen(where = "", werte = [], grenze = 50) {
    // "zurueckgenommen": es gibt eine Ruecknahme, die selbst nicht wieder zurueckgenommen wurde -
    // dann bietet die Seite dort kein "Rueckgaengig" mehr an (der Server prueft ohnehin selbst).
    const { rows } = await db.abfrage(`SELECT p.nr, p.zeit, p.zugang, z.bezeichnung AS passkey, p.aktion, p.ziel_art, p.ziel, p.vorher, p.nachher, p.grund, p.bezug, p.ergebnis,
        EXISTS (SELECT 1 FROM ${S}.protokoll r WHERE r.aktion = 'zurueckgenommen' AND r.bezug = p.nr
          AND NOT EXISTS (SELECT 1 FROM ${S}.protokoll r2 WHERE r2.aktion = 'zurueckgenommen' AND r2.bezug = r.nr)) AS zurueckgenommen
      FROM ${S}.protokoll p LEFT JOIN ${S}.zugang z ON z.id = p.zugang ${where} ORDER BY p.nr DESC LIMIT ${grenze}`, werte);
    const namen = await namenVon(rows.filter((z) => z.ziel_art === "profil" && z.ziel).map((z) => z.ziel));
    const titel = (n) => (typeof n === "string" ? (levelEintrag(n)?.titel ?? n) : null);
    return rows.map((z) => ({ ...z, nr: Number(z.nr), zielName: z.ziel_art === "profil" ? (namen.get(z.ziel) ?? null) : null,
      zielNummer: z.ziel_art === "profil" && z.ziel ? unterscheidung(z.ziel) : null,
      levelTitel: z.ziel_art === "markt-level" ? (z.nachher?.titel ?? z.vorher?.titel ?? null) : titel(z.nachher?.level ?? z.nachher?.inhalt?.level) }));
  }

  const istId = (v) => typeof v === "string" && /^[a-z0-9]{6,24}$/.test(v);

  const wege = {
    "/api/uebersicht": { tun: async () => {
      await tagesstandSchreiben();
      const st = await statistik(), f = await fehlerZeilen();
      return { aktiv: st.aktiv, schwelle: SCHWELLE, verlauf: await verlauf(30), fehler: fehlerZaehlung(f),
               neueFehler: f.filter((z) => z.erstes >= uhr() - TAG_MS).slice(0, 5).map((z) => ({ kennung: z.schluessel.slice(0, 12), text: z.beispiel.text, anzahl: z.anzahl })),
               letzte: await protokollZeilen("", [], 8), markt: await marktZaehlung(), namen: await namenStand() };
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
      // Stufe 2: die Stellen gleich aufgeloest, wenn die Quellkarten des Baus eingehaengt sind.
      const stellen = quellkarten ? stellenIn([b.stelle ?? "", ...(Array.isArray(b.stapel) ? b.stapel : [])].join("\n")).slice(0, 20) : [];
      const aufgeloest = stellen.map((st) => {
        const r = aufloesen(st, quellkarten, { frischMs: 5 * 60_000 });
        const von = `${st.datei}:${st.zeile}:${st.spalte}`;
        return r.fehler ? { von, fehler: r.fehler } : { von, quelle: r.quelle, zeile: r.quellZeile, spalte: r.quellSpalte, funktion: r.funktion, auszug: r.auszug };
      });
      return { kennung: k.kennung, quellkarten: quellkarten !== null, aufgeloest, anzahl: z.anzahl, erstes: z.erstes, letztes: z.letztes, browser: z.browser, zeichner: z.zeichner,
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
      const { rows } = await db.abfrage(`SELECT id, stand, abgleich FROM ${S}.abgleich_profile()`);
      const vomBetreiber = await betreiberNamen(), ganz = text.toLocaleLowerCase("de");
      const treffer = [];
      for (const z of rows) {
        if (nummer && unterscheidung(z.id) !== nummer) continue;
        const s = standLesen(z.stand);
        if (!s?.profil) continue;
        const b = vomBetreiber.get(z.id) ?? null;
        // Auch der Name, den der Betreiber vergeben hat, wird gefunden.
        const passt = (!name || s.profil.name.toLocaleLowerCase("de").includes(name)) && (zahl === null || s.profil.zahl === zahl);
        if (!passt && !(ganz && b?.toLocaleLowerCase("de").includes(ganz))) continue;
        treffer.push({ id: z.id, name: s.profil.name, zahl: s.profil.zahl, betreiberName: b, nummer: unterscheidung(z.id), letzterAbgleich: z.abgleich });
        if (treffer.length > 20) break;
      }
      treffer.sort((a, b) => b.letzterAbgleich - a.letzterAbgleich);
      return { treffer: treffer.slice(0, 20), mehr: treffer.length > 20 };
    } },

    /**
     * DIE RUECKFRAGENUMMER (Stufe 3): Eltern nennen sie, der Betreiber findet damit das Profil.
     * Eine falsche Pruefziffer (verhoert, vertippt) kommt gleich zurueck und zaehlt nicht. Sonst
     * zaehlt jede Suche gegen die Bremse und steht im Protokoll - mit dem gefundenen Profil, nie mit
     * der Nummer selbst: Die Eltern koennen sie jederzeit ersetzen, das Protokoll bleibt 400 Tage.
     */
    "/api/profile/rueckfrage": { tun: async (k, ctx) => {
      const n = rueckfrageEingabe(k.nummer);
      if (n === null) throw new Fehler(400, "Die Rückfragenummer hat neun Ziffern, etwa 482 917 305.");
      if (n === "falsch") throw new Fehler(400, "Diese Nummer kann nicht stimmen (Prüfziffer). Bitte noch einmal nachfragen.");
      if (rueckfrageSuchen.zaehlen("alle") > RG.jeZehnMinuten) {
        await protokollieren(db.abfrage, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "rueckfrage-gebremst" });
        throw new Fehler(429, "Zu viele Suchen nach Rückfragenummern. Bitte in ein paar Minuten noch einmal.");
      }
      const { rows } = await db.abfrage(`SELECT id, stand, abgleich FROM ${S}.abgleich_profile()`);
      const vomBetreiber = await betreiberNamen(), treffer = [];
      for (const z of rows) {
        if (!z.stand.includes(n)) continue;
        const s = standLesen(z.stand);
        if (!s?.profil || s.rueckfrage?.nummer !== n) continue;
        treffer.push({ id: z.id, name: s.profil.name, zahl: s.profil.zahl, betreiberName: vomBetreiber.get(z.id) ?? null, nummer: unterscheidung(z.id),
          letzterAbgleich: z.abgleich });
      }
      treffer.sort((a, b) => b.letzterAbgleich - a.letzterAbgleich);
      await protokollieren(db.abfrage, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "rueckfrage-gesucht",
        zielArt: treffer.length === 1 ? "profil" : null, ziel: treffer.length === 1 ? treffer[0].id : null, nachher: { treffer: treffer.length } });
      return { treffer: treffer.slice(0, 5) };
    } },

    "/api/profil": { tun: async (k, ctx) => {
      if (!istId(k.id)) throw new Fehler(400, "Welches Profil?");
      const z = (await db.abfrage(`SELECT id, stand, abgleich FROM ${S}.abgleich_profile(ARRAY[$1::text])`, [k.id])).rows[0];
      if (!z) throw new Fehler(404, "Dieses Profil gibt es nicht (mehr).");
      const s = standLesen(z.stand);
      if (!s?.profil) throw new Fehler(422, "Der gespeicherte Stand ist nicht lesbar.");
      await protokollieren(db.abfrage, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "profil-angesehen", zielArt: "profil", ziel: z.id });
      // Stufe 2: was der Betreiber gesetzt hat. Punkte und Medaillen so, wie sie auf dem Geraet gelten.
      const { lage, sicht } = await betreiberSicht(z.id, z.stand);
      const e = lage.wirksam.erfolge, zu = lage.wirksam.zusammen, f = s.fanshop;
      const v = f ? verdient(e, SAISON, f.abschluesse, zu, KOOP) : null;
      const ausgegeben = f ? Object.values(f.besitz).reduce((a, b) => a + b, 0) : 0;
      const zeile = (x) => (x ? { rang: x.rang, baelle: x.baelle, zeit: x.zeit } : null);
      const gesetzt = (teil, name) => !!lage.b.level[teil][name];
      return {
        id: z.id, name: s.profil.name, zahl: s.profil.zahl, nummer: unterscheidung(z.id), farbe: s.profil.farbe,
        bildcode: s.profil.code !== null, letzterAbgleich: z.abgleich, inListe: listenName(s.profil) !== null,
        rueckfrage: s.rueckfrage ? rueckfrageText(s.rueckfrage.nummer) : null,
        betreiber: sicht,
        punkte: f ? { raenge: v.raenge, meilensteine: v.meilensteine, abschluesse: v.abschluesse, bonus: bonusSumme(f), ausgegeben,
                      betreiber: lage.b.punkte, kontostand: lage.kontostand,
                      // Ohne Betreiber und ohne Untergrenze 0: daraus rechnet die Vorschau einer Gutschrift.
                      roh: v.summe + bonusSumme(f) - ausgegeben } : null,
        level: [...LEVEL_LISTE, ...KOOP_LEVEL].map((l) => {
          const koop = KOOP.includes(l.name);
          return { name: l.name, titel: l.titel, art: koop ? "koop" : "saison",
            allein: koop ? null : zeile(e.level[l.name]), zusammen: zeile(zu.level[l.name]),
            alleinGespielt: koop ? null : zeile(lage.gespielt.erfolge.level[l.name]), zusammenGespielt: zeile(lage.gespielt.zusammen.level[l.name]),
            alleinGesetzt: !koop && gesetzt("erfolge", l.name), zusammenGesetzt: gesetzt("zusammen", l.name),
            frei: koop ? lage.b.frei.zusammen.includes(l.name) : lage.b.frei.saison.includes(l.name) };
        }),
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
      // Reihenfolge und Grenze (200) setzt die Funktion.
      const { rows } = await db.abfrage(`SELECT * FROM ${S}.bestenliste_eintraege($1, $2)`, [e.name, k.kategorie]);
      const namen = await namenVon(rows.map((z) => z.profil));
      const aktuell = SUMME.get(e.name);
      // Die letzte gueltige Korrektur je Lauf: Grund und Eintrag im Protokoll (zum Zuruecknehmen).
      const korr = new Map((await db.abfrage(`SELECT DISTINCT ON (kennung) kennung, art, grund, protokoll FROM ${S}.bestenliste_korrektur
          WHERE aktiv AND kennung = ANY ($1::text[]) ORDER BY kennung, nr DESC`, [[...new Set(rows.map((z) => z.kennung))]])).rows
        .map((z) => [z.kennung, { art: z.art, grund: z.grund, protokoll: z.protokoll === null ? null : Number(z.protokoll) }]));
      return { level: e.name, titel: e.titel, kategorie: k.kategorie, eintraege: rows.map((z) => ({
        // Ohne die volle Profil-ID: Name und Nummer reichen, um das Profil ueber die Suche zu finden.
        nr: Number(z.nr), status: z.status, grund: z.grund, name: namen.get(z.profil) ?? "?", nummer: unterscheidung(z.profil),
        rang: rangAusWert(z.rang ?? z.vorab_rang) ?? null, baelle: z.baelle ?? z.vorab_baelle, zeitMs: z.zeit_ms ?? z.vorab_zeit_ms,
        vorlaeufig: (z.status === "wartet" || z.status === "pruefen") && z.vorab_rang !== null, eingereicht: z.eingereicht,
        paar: z.kennung.slice(0, 8), spielerNr: z.spieler_nr, gast: z.gast, alteFassung: z.level_summe !== aktuell,
        // Nur hier sichtbar: Oeffentlich steht ein korrigierter Eintrag wie jeder andere da.
        korrigiert: z.korrigiert === true, korrektur: korr.get(z.kennung) ?? null })) };
    } },

    "/api/protokoll": { tun: async (k) => {
      const vor = Number.isInteger(k.vor) && k.vor > 0 ? k.vor : null;
      const zeilen = await protokollZeilen(vor ? "WHERE p.nr < $1" : "", vor ? [vor] : [], 50);
      return { eintraege: zeilen, weiter: zeilen.length === 50 ? zeilen.at(-1).nr : null };
    } },
  };

  return { wege, statistik, tagesstandSchreiben, fehlerZeilen, fehlerZaehlung, namenVon };
}
