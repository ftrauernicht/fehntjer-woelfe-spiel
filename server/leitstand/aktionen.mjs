/**
 * DIE EINGRIFFE DES LEITSTANDS, Stufe 2 (ADR 0096).
 *
 * Was der Betreiber an einem Online-Profil aendert, ueberschreibt nie dessen Stand. Jeder
 * Eingriff ist eine Zeile in aenderung - eine Gutschrift, ein Name, ein gesetzter
 * Levelwert, eine Freischaltung -, und der Abgleich baut daraus den Teil "betreiber"
 * (server/betreiber-teil.mjs, src/logik/betreiber.ts), den das Geraet ueber seinen Stand
 * legt. Korrekturen der Bestenliste gehen ueber die Funktionen des Korrektors (schema.mjs).
 *
 * JEDER EINGRIFF
 *   - braucht einen Grund (3 bis 200 Zeichen) und steht mit vorher/nachher im Protokoll;
 *   - laeuft in einer Transaktion mit seinem Protokolleintrag: beides oder nichts;
 *   - traegt `einmal`, eine Kennung je Absenden: Ein doppelter Klick wirkt einmal;
 *   - an einem Profil traegt `stand_nr`, die Nummer des Standes, den die Seite zeigte:
 *     Hat sich seither etwas geaendert (zweites Fenster), kommt 409 statt eines blinden
 *     Eingriffs;
 *   - laesst sich zuruecknehmen (/api/zuruecknehmen), solange der Zustand noch der ist,
 *     den er hinterlassen hat. Die Ruecknahme ist selbst ein Eingriff mit Grund und laesst
 *     sich ebenso zuruecknehmen. Die Wirkung steht in `nachher.wirkung` ({an, aus}: welche
 *     Zeilen er eingeschaltet und welche er beendet hat) oder, an der Bestenliste, in
 *     `nachher.zeilen` (die Werte jeder Zeile des Laufs).
 *
 * WEITERE TEILE melden ihre Eingriffe im Register an (`register`): heute die Moderation des Markts
 * (markt.mjs, ADR 0101). Ein Teil nennt seine Arten, greift in der Transaktion dieses Rahmens ein und
 * nimmt Eintraege zurueck, die er erkennt (`istMeins`). Grund, Kennung und Protokoll bleiben hier.
 *
 * Keine erneute Bestaetigung mit dem Passkey (nur die Passkey-Verwaltung verlangt sie).
 * Kein Eingriff erfindet einen Eintrag der Bestenliste: Es gibt nur Wege, bestehende
 * Zeilen zu aendern. Das Kind bekommt keinen Hinweis.
 */
import { betreiberBauen, betreiberNameGilt, erfolgAus, NAME_MAX, NAME_MIN, nameVorbereiten, PUNKTE_JE_EINGRIFF, wirksam } from "../../src/logik/betreiber.ts";
import { rangAusWert, rangWert } from "../../src/logik/bestenliste.ts";
import { kontostand } from "../../src/logik/fanshop.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../../src/logik/level-liste.ts";
import { Fehler, protokollieren } from "./gemeinsam.mjs";
import { standLesen } from "./stand.mjs";

const SAISON = LEVEL_LISTE.map((l) => l.name), KOOP = KOOP_LEVEL.map((l) => l.name);
const RAENGE = ["bronze", "silber", "gold", "platin"];
const istId = (v) => typeof v === "string" && /^[a-z0-9]{6,24}$/.test(v);

/** Aktionen am Profil und an der Bestenliste, wie sie im Protokoll heissen. */
export const PROFIL_AKTIONEN = {
  punkte: "eingriff-punkte", name: "eingriff-name", "name-frei": "eingriff-name-frei", level: "eingriff-level",
  "level-zurueck": "eingriff-level-zurueck", frei: "eingriff-frei", "frei-weg": "eingriff-frei-weg",
};
export const LAUF_AKTIONEN = { "lauf-ungueltig": "bestenliste-ungueltig", "lauf-loeschen": "bestenliste-geloescht", "lauf-aendern": "bestenliste-geaendert" };
export const RUECKNAHME = "zurueckgenommen";
const UMKEHRBAR = new Set([...Object.values(PROFIL_AKTIONEN), ...Object.values(LAUF_AKTIONEN), RUECKNAHME]);

// --- EINGABEN ---------------------------------------------------------------------------

export function grundAus(v) {
  const t = typeof v === "string" ? v.normalize("NFC").trim().replace(/\s+/g, " ") : "";
  // Keine Steuer- und Formatzeichen (Schreibrichtung, unsichtbare Zeichen).
  if (t.length < 3 || t.length > 200 || /[\p{Cc}\p{Cf}]/u.test(t)) throw new Fehler(400, "Bitte einen Grund angeben (3 bis 200 Zeichen).");
  return t;
}
function einmalAus(v) {
  if (typeof v !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(v)) throw new Fehler(400, "Kennung des Absendens fehlt");
  return v;
}
const ganzIn = (v, von, bis) => Number.isSafeInteger(v) && v >= von && v <= bis;

/** Ein Levelwert aus der Seite: {rang, baelle, zeit (Sekunden)} oder null fuer "nicht geschafft". */
function wertAus(v) {
  if (v === null) return null;
  const e = erfolgAus(v);
  if (!e) throw new Fehler(400, "Levelwert unvollständig: Medaille, Bälle (0–999) und Bestzeit (Sekunden, über 0).");
  return { rang: e.rang, baelle: e.baelle, zeit: Math.round(e.zeit * 100) / 100 };
}
function levelAus(teil, level) {
  if (teil !== "erfolge" && teil !== "zusammen") throw new Fehler(400, "allein oder zusammen?");
  const erlaubt = teil === "erfolge" ? SAISON : [...SAISON, ...KOOP];
  if (typeof level !== "string" || !erlaubt.includes(level)) throw new Fehler(400, "Welches Level?");
  return level;
}
function freiAus(e) {
  const art = e?.art;
  if (art === "levelmaker") return { art };
  if (art === "saison" && SAISON.includes(e.level)) return { art, level: e.level };
  if (art === "zusammen" && KOOP.includes(e.level)) return { art, level: e.level };
  throw new Fehler(400, "Was soll frei werden?");
}

/** Welche Zeilen sich ausschliessen: je Profil ein Name, je Teil und Level ein Wert, je Freischaltung eine. */
function schluesselVon(art, inhalt) {
  if (art === "name") return "name";
  if (art === "level") return `level|${inhalt.teil}|${inhalt.level}`;
  if (art === "frei") return `frei|${inhalt.art}|${inhalt.level ?? ""}`;
  return null;
}

// --- DIE LAGE EINES PROFILS ------------------------------------------------------------

/** Was gerade gilt: gespielt, gesetzt, wirksam, Punkte. Dieselbe Rechnung wie im Spiel. */
export function lageRechnen(standText, zeilen, nr) {
  const s = standLesen(standText);
  if (!s?.profil) return null;
  const b = betreiberBauen(zeilen.map((z) => ({ nr: Number(z.nr), art: z.art, inhalt: z.inhalt, signatur: z.signatur ?? null })), Number(nr), 0);
  const e = s.erfolge ?? { version: 1, level: {} }, zu = s.zusammen ?? { version: 1, level: {} };
  const wE = wirksam(e, b, s.nachgespielt, "erfolge"), wZ = wirksam(zu, b, s.nachgespielt, "zusammen");
  const f = s.fanshop;
  return {
    s, b, gespielt: { erfolge: e, zusammen: zu }, wirksam: { erfolge: wE, zusammen: wZ },
    kontostand: f ? kontostand(f, wE, SAISON, wZ, KOOP, b.punkte) : Math.max(0, b.punkte),
  };
}

export function aktionen({ db, S, uhr, signierer = null, register = [] }) {
  const umkehrbar = new Set([...UMKEHRBAR, ...register.flatMap((m) => m.umkehrbar)]);
  const doppeltFehler = (f) => f?.code === "23505" && /einmal/.test(String(f?.constraint ?? f?.message ?? ""));

  /** Wurde dieses Absenden schon verbucht? Dann dasselbe Ergebnis noch einmal. */
  async function schon(q, einmal) {
    const z = (await q(`SELECT nr FROM ${S}.protokoll WHERE einmal = $1`, [einmal])).rows[0];
    return z ? { ok: true, protokoll: Number(z.nr), doppelt: true } : null;
  }
  /** Transaktion mit Schutz gegen doppeltes Absenden, auch wenn zwei Anfragen gleichzeitig kommen. */
  async function einmalig(einmal, tun) {
    try {
      return await db.transaktion(async (q) => (await schon(q, einmal)) ?? tun(q));
    } catch (f) {
      if (!doppeltFehler(f)) throw f;
      const z = await db.transaktion((q) => schon(q, einmal));
      if (z) return z;
      throw f;
    }
  }

  async function profilSperren(q, id) {
    const p = (await q(`SELECT id, stand FROM ${S}.abgleich_profile(ARRAY[$1::text])`, [id])).rows[0];
    if (!p) throw new Fehler(404, "Dieses Profil gibt es nicht (mehr).");
    await q(`INSERT INTO ${S}.profil_stand (profil, nr, geaendert) VALUES ($1, 0, $2) ON CONFLICT (profil) DO NOTHING`, [id, uhr()]);
    const st = (await q(`SELECT nr FROM ${S}.profil_stand WHERE profil = $1 FOR UPDATE`, [id])).rows[0];
    const zeilen = (await q(`SELECT nr, art, inhalt, signatur FROM ${S}.aenderung WHERE profil = $1 AND aktiv ORDER BY nr`, [id])).rows;
    return { p, nr: Number(st.nr), zeilen };
  }
  const weiterzaehlen = (q, id) => q(`UPDATE ${S}.profil_stand SET nr = nr + 1, geaendert = $2 WHERE profil = $1`, [id, uhr()]);

  /** Was eine Lage fuer Protokoll und Antwort zusammenfasst. */
  const kurz = (l, teil, level) => ({
    kontostand: l.kontostand, punkte: l.b.punkte, name: l.b.name?.text ?? null,
    ...(level ? { wert: l.wirksam[teil].level[level] ?? null, gespielt: l.gespielt[teil].level[level] ?? null } : {}),
  });

  /**
   * DIE PLAENE: was ein Eingriff tun will, aus Eingabe und Lage. `neu`: eine neue Zeile
   * ({art, inhalt}), `beenden`: welche aktiven Zeilen er abloest.
   */
  const PLAENE = {
    punkte: (e, l) => {
      if (!ganzIn(e?.wert, -PUNKTE_JE_EINGRIFF, PUNKTE_JE_EINGRIFF) || e.wert === 0)
        throw new Fehler(400, `Punkte: eine ganze Zahl von -${PUNKTE_JE_EINGRIFF} bis ${PUNKTE_JE_EINGRIFF}, nicht 0.`);
      return { neu: { art: "punkte", inhalt: { wert: e.wert } }, beenden: [], mehr: { wert: e.wert } };
    },
    name: (e, l, zeilen) => {
      const text = typeof e?.text === "string" ? nameVorbereiten(e.text) : "";
      if (!betreiberNameGilt(text))
        throw new Fehler(400, `Der Name braucht ${NAME_MIN} bis ${NAME_MAX} Zeichen: Buchstaben, Ziffern, Leerzeichen, Bindestrich, Punkt, Apostroph.`);
      if (l.b.name?.text === text) throw new Fehler(409, "Diesen Namen trägt das Profil schon.");
      const seit = uhr();
      const inhalt = { text, seit, schluessel: signierer?.nummer ?? 0 };
      return { neu: { art: "name", inhalt, signatur: signierer ? signierer.signieren({ text, seit }) : null },
               beenden: zeilen.filter((z) => z.art === "name").map((z) => Number(z.nr)) };
    },
    "name-frei": (e, l, zeilen) => {
      const alt = zeilen.filter((z) => z.art === "name").map((z) => Number(z.nr));
      if (!alt.length) throw new Fehler(409, "Das Profil hat keinen Namen vom Betreiber.");
      return { neu: null, beenden: alt };
    },
    level: (e, l, zeilen) => {
      const level = levelAus(e?.teil, e?.level), wert = wertAus(e?.wert ?? null);
      const jetzt = l.wirksam[e.teil].level[level] ?? null;
      if (JSON.stringify(jetzt) === JSON.stringify(wert)) throw new Fehler(409, "Das gilt schon.");
      return { neu: { art: "level", inhalt: { teil: e.teil, level, wert } },
               beenden: zeilen.filter((z) => schluesselVon(z.art, z.inhalt) === `level|${e.teil}|${level}`).map((z) => Number(z.nr)),
               teil: e.teil, level };
    },
    "level-zurueck": (e, l, zeilen) => {
      const level = levelAus(e?.teil, e?.level);
      const alt = zeilen.filter((z) => schluesselVon(z.art, z.inhalt) === `level|${e.teil}|${level}`).map((z) => Number(z.nr));
      if (!alt.length) throw new Fehler(409, "Für dieses Level ist nichts gesetzt.");
      return { neu: null, beenden: alt, teil: e.teil, level };
    },
    frei: (e, l, zeilen) => {
      const f = freiAus(e);
      if (zeilen.some((z) => schluesselVon(z.art, z.inhalt) === schluesselVon("frei", f))) throw new Fehler(409, "Das ist schon freigeschaltet.");
      return { neu: { art: "frei", inhalt: f }, beenden: [] };
    },
    "frei-weg": (e, l, zeilen) => {
      const f = freiAus(e);
      const alt = zeilen.filter((z) => schluesselVon(z.art, z.inhalt) === schluesselVon("frei", f)).map((z) => Number(z.nr));
      if (!alt.length) throw new Fehler(409, "Diese Freischaltung gibt es nicht.");
      return { neu: null, beenden: alt, mehr: f };
    },
  };

  async function profilEingriff(k, ctx) {
    const plan = PLAENE[k.art];
    if (!istId(k.ziel)) throw new Fehler(400, "Welches Profil?");
    const grund = grundAus(k.grund), einmal = einmalAus(k.einmal);
    if (!Number.isSafeInteger(k.stand_nr)) throw new Fehler(400, "Stand fehlt - bitte neu laden.");
    return einmalig(einmal, async (q) => {
      const { p, nr, zeilen } = await profilSperren(q, k.ziel);
      if (nr !== k.stand_nr) throw new Fehler(409, "Das Profil wurde inzwischen geändert. Bitte neu laden.");
      const vor = lageRechnen(p.stand, zeilen, nr);
      if (!vor) throw new Fehler(422, "Der gespeicherte Stand ist nicht lesbar.");
      const x = plan(k.eingabe ?? {}, vor, zeilen);
      const neuNr = x.neu ? Number((await q(`SELECT nextval('${S}.aenderung_nr_seq') AS n`)).rows[0].n) : null;
      const danachZeilen = [...zeilen.filter((z) => !x.beenden.includes(Number(z.nr))), ...(x.neu ? [{ nr: neuNr, ...x.neu }] : [])];
      const nach = lageRechnen(p.stand, danachZeilen, nr + 1);
      const jetzt = uhr();
      const protokoll = await protokollieren(q, S, uhr, {
        zugang: ctx.sitzung.zugang, aktion: PROFIL_AKTIONEN[k.art], zielArt: "profil", ziel: k.ziel, grund, einmal,
        vorher: { ...kurz(vor, x.teil, x.level), ...(x.teil ? { teil: x.teil, level: x.level } : {}) },
        nachher: { ...kurz(nach, x.teil, x.level), ...(x.teil ? { teil: x.teil, level: x.level } : {}), ...(x.mehr ?? {}),
                   ...(x.neu ? { inhalt: x.neu.inhalt } : {}), wirkung: { an: neuNr ? [neuNr] : [], aus: x.beenden } },
      });
      if (x.neu) {
        await q(`INSERT INTO ${S}.aenderung (nr, profil, art, inhalt, signatur, zeit, zugang, ersetzt, protokoll)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [neuNr, k.ziel, x.neu.art, JSON.stringify(x.neu.inhalt), x.neu.signatur ?? null, jetzt, ctx.sitzung.zugang, x.beenden[0] ?? null, protokoll]);
      }
      if (x.beenden.length)
        await q(`UPDATE ${S}.aenderung SET aktiv = false, beendet = $2, beendet_protokoll = $3 WHERE nr = ANY ($1::bigint[])`, [x.beenden, jetzt, protokoll]);
      await weiterzaehlen(q, k.ziel);
      return { ok: true, protokoll, standNr: nr + 1, nachher: kurz(nach, x.teil, x.level) };
    });
  }

  // --- BESTENLISTE ---------------------------------------------------------------------

  const zeileAus = (z) => ({ nr: Number(z.nr), status: z.status, rang: z.rang === null ? null : Number(z.rang), baelle: z.baelle,
                             zeit_ms: z.zeit_ms, korrigiert: z.korrigiert === true });
  const gleicheZeile = (a, b) => a.status === b.status && a.rang === b.rang && a.baelle === b.baelle && a.zeit_ms === b.zeit_ms
    && a.korrigiert === b.korrigiert;
  const setzen = (q, z, jetzt) => q(`SELECT ${S}.lauf_setzen($1, $2, $3::smallint, $4, $5, $6, $7) AS n`,
    [z.nr, z.status, z.rang, z.baelle, z.zeit_ms, z.korrigiert, jetzt]);

  async function laufEingriff(k, ctx) {
    const nr = typeof k.ziel === "string" && /^\d{1,15}$/.test(k.ziel) ? Number(k.ziel) : k.ziel;
    if (!Number.isSafeInteger(nr) || nr < 1) throw new Fehler(400, "Welcher Eintrag?");
    const grund = grundAus(k.grund), einmal = einmalAus(k.einmal);
    return einmalig(einmal, async (q) => {
      const roh = (await q(`SELECT * FROM ${S}.lauf_zeilen($1)`, [nr])).rows;
      if (!roh.length) throw new Fehler(404, "Diesen Eintrag gibt es nicht (mehr).");
      const vorher = roh.map(zeileAus);
      let nachher;
      if (k.art === "lauf-ungueltig") {
        if (vorher.some((z) => !["wartet", "pruefen", "eingetragen", "ueberholt"].includes(z.status)))
          throw new Fehler(409, "Dieser Eintrag ist schon nicht mehr gültig.");
        nachher = vorher.map((z) => ({ ...z, status: "ungueltig", korrigiert: true }));
      } else if (k.art === "lauf-loeschen") {
        if (vorher.every((z) => z.status === "geloescht")) throw new Fehler(409, "Dieser Eintrag ist schon gelöscht.");
        nachher = vorher.map((z) => ({ ...z, status: "geloescht", korrigiert: true }));
      } else {
        const e = k.eingabe ?? {};
        if (!RAENGE.includes(e.rang) || !ganzIn(e.baelle, 0, 999) || !ganzIn(e.zeitMs, 1, 36_000_000))
          throw new Fehler(400, "Neue Werte: Medaille, Bälle (0–999) und Zeit in Millisekunden.");
        if (vorher.some((z) => z.status !== "eingetragen")) throw new Fehler(409, "Ändern geht nur bei eingetragenen Läufen.");
        const neu = { rang: rangWert(e.rang), baelle: e.baelle, zeit_ms: e.zeitMs };
        if (vorher.every((z) => z.rang === neu.rang && z.baelle === neu.baelle && z.zeit_ms === neu.zeit_ms)) throw new Fehler(409, "Das sind die Werte, die schon gelten.");
        nachher = vorher.map((z) => ({ ...z, ...neu, korrigiert: true }));
      }
      const jetzt = uhr(), kopf = { level: roh[0].level, kategorie: roh[0].kategorie };
      const kNr = Number((await q(`SELECT nextval('${S}.bestenliste_korrektur_nr_seq') AS n`)).rows[0].n);
      const protokoll = await protokollieren(q, S, uhr, {
        zugang: ctx.sitzung.zugang, aktion: LAUF_AKTIONEN[k.art], zielArt: "lauf", ziel: String(vorher[0].nr), grund, einmal,
        vorher: { ...kopf, zeilen: vorher, korrekturAktiv: false }, nachher: { ...kopf, zeilen: nachher, korrektur: kNr, korrekturAktiv: true },
      });
      for (const z of nachher) await setzen(q, z, jetzt);
      await q(`INSERT INTO ${S}.bestenliste_korrektur (nr, kennung, art, grund, vorher, nachher, zeit, zugang, protokoll)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [kNr, roh[0].kennung, LAUF_AKTIONEN[k.art].replace("bestenliste-", ""), grund, JSON.stringify(vorher), JSON.stringify(nachher), jetzt,
         ctx.sitzung.zugang, protokoll]);
      return { ok: true, protokoll, zeilen: nachher.map((z) => ({ ...z, rang: rangAusWert(z.rang) })) };
    });
  }

  // --- ZURUECKNEHMEN -------------------------------------------------------------------

  async function zuruecknehmen(k, ctx) {
    if (!Number.isSafeInteger(k.protokoll) || k.protokoll < 1) throw new Fehler(400, "Welcher Eintrag?");
    const grund = grundAus(k.grund), einmal = einmalAus(k.einmal);
    return einmalig(einmal, async (q) => {
      const e = (await q(`SELECT nr, aktion, ziel_art, ziel, vorher, nachher, ergebnis FROM ${S}.protokoll WHERE nr = $1`, [k.protokoll])).rows[0];
      if (!e) throw new Fehler(404, "Diesen Eintrag gibt es nicht (mehr).");
      if (!umkehrbar.has(e.aktion) || e.ergebnis !== "ok") throw new Fehler(400, "Das lässt sich nicht zurücknehmen.");
      if (!e.nachher || !e.ziel) throw new Fehler(409, "Das lässt sich nicht mehr zurücknehmen (Profil gelöscht).");
      const modul = register.find((m) => m.istMeins(e));
      if (modul) return modul.zuruecknehmen(q, e, ctx, { grund, einmal, aktion: RUECKNAHME });
      const jetzt = uhr();
      if (e.ziel_art === "profil") {
        const w = e.nachher.wirkung;
        if (!w || !Array.isArray(w.an) || !Array.isArray(w.aus)) throw new Fehler(409, "Das lässt sich nicht mehr zurücknehmen.");
        const { p, nr, zeilen: aktiveVorher } = await profilSperren(q, e.ziel);
        const betroffen = [...w.an, ...w.aus];
        const zeilen = (await q(`SELECT nr, profil, art, inhalt, aktiv FROM ${S}.aenderung WHERE nr = ANY ($1::bigint[])`, [betroffen])).rows;
        const nach = new Map(zeilen.map((z) => [Number(z.nr), z]));
        const passt = betroffen.every((n) => nach.get(n)?.profil === e.ziel)
          && w.an.every((n) => nach.get(n).aktiv === true) && w.aus.every((n) => nach.get(n).aktiv === false);
        if (!passt) throw new Fehler(409, "Seither wurde hier noch etwas geändert. Zuerst das Neuere zurücknehmen.");
        // Was wieder gilt, darf nicht mit etwas kollidieren, das inzwischen dazukam.
        const bleiben = aktiveVorher.filter((z) => !w.an.includes(Number(z.nr)));
        for (const n of w.aus) {
          const s = schluesselVon(nach.get(n).art, nach.get(n).inhalt);
          if (s && bleiben.some((z) => schluesselVon(z.art, z.inhalt) === s))
            throw new Fehler(409, "Seither wurde dasselbe noch einmal geändert. Zuerst das Neuere zurücknehmen.");
        }
        const vor = lageRechnen(p.stand, aktiveVorher, nr);
        const danach = [...bleiben, ...w.aus.map((n) => ({ nr: n, art: nach.get(n).art, inhalt: nach.get(n).inhalt }))];
        const lage = lageRechnen(p.stand, danach, nr + 1);
        const teil = e.nachher.teil, level = e.nachher.level;
        const protokoll = await protokollieren(q, S, uhr, {
          zugang: ctx.sitzung.zugang, aktion: RUECKNAHME, zielArt: "profil", ziel: e.ziel, grund, bezug: e.nr, einmal,
          vorher: { ...(vor ? kurz(vor, teil, level) : {}), ...(teil ? { teil, level } : {}) },
          nachher: { ...(lage ? kurz(lage, teil, level) : {}), ...(teil ? { teil, level } : {}), von: e.aktion, wirkung: { an: w.aus, aus: w.an } },
        });
        if (w.an.length) await q(`UPDATE ${S}.aenderung SET aktiv = false, beendet = $2, beendet_protokoll = $3 WHERE nr = ANY ($1::bigint[])`, [w.an, jetzt, protokoll]);
        if (w.aus.length) await q(`UPDATE ${S}.aenderung SET aktiv = true WHERE nr = ANY ($1::bigint[])`, [w.aus]);
        await weiterzaehlen(q, e.ziel);
        return { ok: true, protokoll, standNr: nr + 1 };
      }
      if (e.ziel_art === "lauf") {
        const soll = e.nachher.zeilen, zurueck = e.vorher?.zeilen;
        if (!Array.isArray(soll) || !Array.isArray(zurueck) || !soll.length) throw new Fehler(409, "Das lässt sich nicht mehr zurücknehmen.");
        const ist = new Map((await q(`SELECT * FROM ${S}.lauf_zeilen($1)`, [soll[0].nr])).rows.map((z) => [Number(z.nr), zeileAus(z)]));
        if (!soll.every((z) => ist.has(z.nr) && gleicheZeile(ist.get(z.nr), z)))
          throw new Fehler(409, "Der Eintrag hat sich seither geändert (oder ist aufgeräumt). Zuerst das Neuere zurücknehmen.");
        const protokoll = await protokollieren(q, S, uhr, {
          zugang: ctx.sitzung.zugang, aktion: RUECKNAHME, zielArt: "lauf", ziel: e.ziel, grund, bezug: e.nr, einmal,
          vorher: { level: e.nachher.level, kategorie: e.nachher.kategorie, zeilen: soll, korrekturAktiv: e.nachher.korrekturAktiv },
          nachher: { level: e.nachher.level, kategorie: e.nachher.kategorie, zeilen: zurueck, korrektur: e.nachher.korrektur,
                     korrekturAktiv: e.vorher.korrekturAktiv === true, von: e.aktion },
        });
        for (const z of zurueck) await setzen(q, z, jetzt);
        if (Number.isSafeInteger(e.nachher.korrektur))
          await q(`UPDATE ${S}.bestenliste_korrektur SET aktiv = $2 WHERE nr = $1`, [e.nachher.korrektur, e.vorher.korrekturAktiv === true]);
        return { ok: true, protokoll };
      }
      throw new Fehler(400, "Das lässt sich nicht zurücknehmen.");
    });
  }

  /** Fuer die Ansicht eines Profils (ansichten.mjs): was der Betreiber gesetzt hat und ob es angekommen ist. */
  async function betreiberSicht(id, standText) {
    const st = (await db.abfrage(`SELECT nr, geaendert, zugestellt_nr, zugestellt_zeit FROM ${S}.profil_stand WHERE profil = $1`, [id])).rows[0];
    const zeilen = (await db.abfrage(`SELECT nr, art, inhalt, signatur, zeit, protokoll FROM ${S}.aenderung WHERE profil = $1 AND aktiv ORDER BY nr`, [id])).rows;
    const nr = st ? Number(st.nr) : 0;
    const l = lageRechnen(standText, zeilen, nr);
    return {
      lage: l,
      sicht: {
        standNr: nr, zugestelltNr: st?.zugestellt_nr === null || st?.zugestellt_nr === undefined ? null : Number(st.zugestellt_nr),
        zugestelltZeit: st?.zugestellt_zeit === null || st?.zugestellt_zeit === undefined ? null : Number(st.zugestellt_zeit),
        punkte: l?.b.punkte ?? 0, name: l?.b.name?.text ?? null, signiert: !!l?.b.name?.signatur,
        frei: l?.b.frei ?? { saison: [], zusammen: [], levelmaker: false },
        aenderungen: zeilen.map((z) => ({ nr: Number(z.nr), art: z.art, inhalt: z.inhalt, zeit: Number(z.zeit), protokoll: z.protokoll === null ? null : Number(z.protokoll) })),
      },
    };
  }

  const wege = {
    "/api/aktion": { tun: (k, ctx) => {
      if (PLAENE[k.art]) return profilEingriff(k, ctx);
      if (LAUF_AKTIONEN[k.art]) return laufEingriff(k, ctx);
      const modul = register.find((m) => m.arten.includes(k.art));
      if (modul) {
        const grund = grundAus(k.grund), einmal = einmalAus(k.einmal);
        return einmalig(einmal, (q) => modul.eingreifen(q, k, ctx, { grund, einmal }));
      }
      throw new Fehler(400, "Unbekannter Eingriff");
    } },
    "/api/zuruecknehmen": { tun: (k, ctx) => zuruecknehmen(k, ctx) },
  };

  return { wege, betreiberSicht };
}
