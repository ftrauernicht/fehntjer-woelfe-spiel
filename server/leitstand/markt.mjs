/**
 * DIE MODERATION DES MARKTS IM LEITSTAND (ADR 0101).
 *
 * Lesen und Eingreifen nur ueber die Funktionen des Moderators (schema.mjs, Migration 4); die
 * Tabellen des Markts gehoeren dem Abgleich. Die Eingriffe melden sich im Register der Aktionen an
 * (aktionen.mjs): Grund, Kennung des Absendens, Protokoll und Transaktion uebernimmt der Rahmen.
 *
 *   markt-freigabe-entziehen  ein Level aus dem Markt nehmen (Status "entfernt")
 *   markt-zurueckholen        ein gemeldetes oder entzogenes Level wieder zeigen; offene Meldungen
 *                             gelten als erledigt, ausgeblendet wird erst wieder nach drei neuen
 *   markt-loeschen            endgueltig, nur mit dem eingetippten Namen des Levels, ohne Rueckgaengig
 *   erbauer-sperren           das Profil reicht nichts mehr ein, bewertet und meldet nicht mehr, seine
 *                             Level sieht niemand; Spielen geht weiter, das Kind erfaehrt nichts davon
 *   erbauer-entsperren        alles wie vorher, ausser einzeln entzogenen oder geloeschten Leveln
 *
 * RUECKGAENGIG beschreibt jeder Eintrag mit `vorher.markt` und `nachher.markt`, dem Zustand des Ziels
 * davor und danach ({status, schliessen, oeffnen} an einem Level, {gesperrt, seit} an einem Erbauer).
 * Wie in Stufe 2 geht Zuruecknehmen nur, solange der Zustand noch der aus `nachher` ist, und jeden
 * Eintrag nur einmal (sonst 409). Wer Aelteres zuruecknehmen will, nimmt also zuerst das Neuere
 * zurueck. Die Ruecknahme ist selbst so ein Eintrag und laesst sich ebenso zuruecknehmen.
 *
 * DATENSPARSAM: Wer gemeldet hat, liest der Leitstand nicht - der Moderator darf die Spalte nicht
 * einmal sehen. Gezeigt werden Grund, Zeit und ob erledigt. Den Erbauer zeigt er mit Namen und Nummer
 * wie die Bestenliste; seine Profil-ID nur, damit Sperren und die Profilansicht ihn finden. Ein zu zweit
 * gebautes Level (ADR 0102) zeigt beide Erbauer; gesperrt ist es, wenn einer der beiden gesperrt ist.
 */
import { unterscheidung } from "../../src/logik/bestenliste.ts";
import { istMarktId, MELDEGRUENDE } from "../../src/logik/levelmarkt.ts";
import { Fehler, protokollieren } from "./gemeinsam.mjs";
import { marktSkizze, marktTitel, merkmalNamen } from "./markt-bild.mjs";

export const MARKT_AKTIONEN = ["markt-freigabe-entziehen", "markt-zurueckholen", "markt-loeschen", "erbauer-sperren", "erbauer-entsperren"];
/** Alles ausser dem endgueltigen Loeschen laesst sich zuruecknehmen. */
export const MARKT_UMKEHRBAR = MARKT_AKTIONEN.filter((a) => a !== "markt-loeschen");
const AUSWAHL = ["gemeldet", "sichtbar", "entfernt", "gesperrt", "alle"], REIHE = ["neu", "meldungen"];
const JE_SEITE = 20;
const istId = (v) => typeof v === "string" && /^[a-z0-9]{6,24}$/.test(v);
/** Fuer die Bestaetigung beim Loeschen: Gross und klein und Leerzeichen zaehlen nicht. */
const vergleichbar = (t) => String(t ?? "").normalize("NFC").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");

/** Fehlen dem Leitstand die Rechte (Rolle oder Spalten noch nicht vergeben), eine klare Meldung statt 500. */
async function mitRechten(tun) {
  try { return await tun(); }
  catch (f) {
    if (f instanceof Fehler) throw f;
    if (f?.code === "42501" || f?.code === "42883" || f?.code === "42P01")
      throw new Fehler(503, "Die Moderation ist auf dem Server noch nicht eingerichtet (Rolle leitstand_moderator, Rechte vom Abgleich).");
    throw f;
  }
}

export function marktModeration({ db, S, uhr, namen = async () => new Map() }) {
  const titelVon = (z) => marktTitel(z.name_eigenschaft, z.name_ding) ?? `Level ${z.id}`;

  async function levelSperren(q, id) {
    if (!istMarktId(id)) throw new Fehler(400, "Welches Level?");
    const l = (await q(`SELECT * FROM ${S}.markt_level_sperren($1)`, [id])).rows[0];
    if (!l) throw new Fehler(404, "Dieses Level gibt es nicht (mehr).");
    return { ...l, meldungen: Number(l.meldungen), titel: titelVon(l) };
  }
  const statusSetzen = async (q, id, alt, neu) => {
    const n = Number((await q(`SELECT ${S}.markt_level_status($1, $2, $3, $4) AS n`, [id, alt, neu, uhr()])).rows[0].n);
    if (n !== 1) throw new Fehler(409, "Das Level hat sich gerade geändert. Bitte neu laden.");
  };
  const markieren = async (q, id, von, nach) => Number((await q(`SELECT ${S}.markt_meldungen_markieren($1, $2::bigint, $3::bigint) AS n`, [id, von, nach])).rows[0].n);
  async function erbauer(q, id) {
    if (!istId(id)) throw new Fehler(400, "Welcher Erbauer?");
    if (!(await q(`SELECT 1 FROM ${S}.abgleich_profile(ARRAY[$1::text])`, [id])).rows.length) throw new Fehler(404, "Dieses Profil gibt es nicht (mehr).");
    const e = (await q(`SELECT * FROM ${S}.markt_erbauer($1)`, [id])).rows[0];
    return { seit: e.seit === null ? null : Number(e.seit), level: Number(e.level), sichtbar: Number(e.sichtbar), entfernt: Number(e.entfernt) };
  }
  const sperreSetzen = async (q, id, an, neu, alt) => {
    const n = Number((await q(`SELECT ${S}.markt_sperre_setzen($1, $2, $3::bigint, $4::bigint) AS n`, [id, an, neu, alt])).rows[0].n);
    if (n !== 1) throw new Fehler(409, an ? "Dieser Erbauer ist schon gesperrt." : "Die Sperre hat sich gerade geändert. Bitte neu laden.");
  };
  const schonZurueck = async (q, nr) => (await q(`SELECT 1 FROM ${S}.protokoll WHERE bezug = $1 AND ergebnis = 'ok' LIMIT 1`, [nr])).rows.length > 0;
  /** Passt der Zustand noch zu `nachher.markt`? Dann laesst sich der Eintrag zuruecknehmen. */
  const passt = (m, jetzt) => m.status !== undefined ? jetzt.status === m.status
    : (jetzt.seit !== null) === m.gesperrt && (!m.gesperrt || jetzt.seit === m.seit);

  /** Ein Eingriff, in der Transaktion des Rahmens (aktionen.mjs). */
  async function eingreifen(q, k, ctx, { grund, einmal }) {
    const zugang = ctx.sitzung.zugang, jetzt = uhr();
    const eintragen = (zielArt, ziel, vorher, nachher) => protokollieren(q, S, uhr, { zugang, aktion: k.art, zielArt, ziel, grund, einmal, vorher, nachher });

    if (k.art === "erbauer-sperren" || k.art === "erbauer-entsperren") {
      const e = await erbauer(q, k.ziel), an = k.art === "erbauer-sperren";
      if (an && e.seit !== null) throw new Fehler(409, "Dieser Erbauer ist schon gesperrt.");
      if (!an && e.seit === null) throw new Fehler(409, "Dieser Erbauer ist nicht gesperrt.");
      const vorher = { gesperrt: !an, level: e.level, sichtbar: an ? e.sichtbar : 0, markt: { gesperrt: !an, seit: e.seit } };
      const nachher = { gesperrt: an, level: e.level, sichtbar: an ? 0 : e.sichtbar, markt: { gesperrt: an, seit: an ? jetzt : null } };
      const protokoll = await eintragen("profil", k.ziel, vorher, nachher);
      await sperreSetzen(q, k.ziel, an, an ? jetzt : null, an ? null : e.seit);
      return { ok: true, protokoll, nachher: { gesperrt: an, sichtbar: nachher.sichtbar } };
    }

    const l = await levelSperren(q, k.ziel);
    const kopf = { titel: l.titel };
    if (k.art === "markt-freigabe-entziehen") {
      if (l.status === "entfernt") throw new Fehler(409, "Die Freigabe ist schon entzogen.");
      if (l.status !== "offen" && l.status !== "ausgeblendet") throw new Fehler(409, "Dieses Level steht gerade nicht im Markt (wird geprüft oder ist abgelehnt).");
      const protokoll = await eintragen("markt-level", l.id, { ...kopf, status: l.status, meldungen: l.meldungen, markt: { status: l.status } },
        { ...kopf, status: "entfernt", meldungen: l.meldungen, markt: { status: "entfernt", schliessen: null, oeffnen: null } });
      await statusSetzen(q, l.id, l.status, "entfernt");
      return { ok: true, protokoll, nachher: { status: "entfernt" } };
    }
    if (k.art === "markt-zurueckholen") {
      const geht = l.status === "ausgeblendet" || l.status === "entfernt" || (l.status === "offen" && l.meldungen > 0);
      if (!geht) throw new Fehler(409, l.status === "offen" ? "Das Level ist sichtbar und hat keine offenen Meldungen." : "Dieses Level steht gerade nicht im Markt.");
      // Eine Marke, die an diesem Level noch nicht vorkommt: So oeffnet Rueckgaengig genau diese Meldungen wieder.
      const marken = new Set((await q(`SELECT erledigt FROM ${S}.markt_meldungen($1)`, [l.id])).rows.map((z) => Number(z.erledigt)));
      let marke = jetzt;
      while (marken.has(marke)) marke++;
      const erledigt = await markieren(q, l.id, null, marke);
      const protokoll = await eintragen("markt-level", l.id, { ...kopf, status: l.status, meldungen: l.meldungen, markt: { status: l.status } },
        { ...kopf, status: "offen", meldungen: 0, erledigt, markt: { status: "offen", schliessen: erledigt ? marke : null, oeffnen: null } });
      if (l.status !== "offen") await statusSetzen(q, l.id, l.status, "offen");
      return { ok: true, protokoll, nachher: { status: "offen", erledigt } };
    }
    if (k.art === "markt-loeschen") {
      if (vergleichbar(k.eingabe?.bestaetigung) !== vergleichbar(l.titel))
        throw new Fehler(400, `Zur Bestätigung bitte den Namen des Levels eintippen: „${l.titel}“.`);
      const d = (await q(`SELECT stimmen, favoriten FROM ${S}.markt_level_lesen($1)`, [l.id])).rows[0];
      const protokoll = await eintragen("markt-level", l.id,
        { ...kopf, status: l.status, meldungen: l.meldungen, stimmen: Number(d?.stimmen ?? 0), favoriten: Number(d?.favoriten ?? 0) },
        { ...kopf, geloescht: true });
      const n = Number((await q(`SELECT ${S}.markt_level_loeschen($1, $2) AS n`, [l.id, l.status])).rows[0].n);
      if (n !== 1) throw new Fehler(409, "Das Level hat sich gerade geändert. Bitte neu laden.");
      return { ok: true, protokoll, nachher: { geloescht: true } };
    }
    throw new Fehler(400, "Unbekannter Eingriff");
  }

  /** Einen Eingriff der Moderation (oder dessen Ruecknahme) zuruecknehmen. `e`: der Eintrag im Protokoll. */
  async function zuruecknehmen(q, e, ctx, { grund, einmal, aktion }) {
    const m = e.nachher.markt, v = e.vorher?.markt;
    if (!m || !v) throw new Fehler(409, "Das lässt sich nicht mehr zurücknehmen.");
    const eintragen = (vorher, nachher) => protokollieren(q, S, uhr, {
      zugang: ctx.sitzung.zugang, aktion, zielArt: e.ziel_art, ziel: e.ziel, grund, bezug: Number(e.nr), einmal, vorher, nachher: { ...nachher, von: e.aktion } });
    if (e.ziel_art === "markt-level") {
      const l = await levelSperren(q, e.ziel).catch((f) => { if (f.status === 404) throw new Fehler(409, "Das Level gibt es nicht mehr."); throw f; });
      if (await schonZurueck(q, Number(e.nr))) throw new Fehler(409, "Das ist schon zurückgenommen.");
      if (!passt(m, l)) throw new Fehler(409, "Das Level hat sich seither geändert (etwa durch neue Meldungen). Zuerst das Neuere zurücknehmen.");
      if (m.schliessen) await markieren(q, l.id, m.schliessen, null);
      if (m.oeffnen) await markieren(q, l.id, null, m.oeffnen);
      if (v.status !== l.status) await statusSetzen(q, l.id, l.status, v.status);
      const danach = (await q(`SELECT meldungen FROM ${S}.markt_level_sperren($1)`, [l.id])).rows[0];
      const protokoll = await eintragen({ titel: l.titel, status: l.status, meldungen: l.meldungen, markt: { status: l.status } },
        { titel: l.titel, status: v.status, meldungen: Number(danach.meldungen),
          markt: { status: v.status, schliessen: m.oeffnen ?? null, oeffnen: m.schliessen ?? null } });
      return { ok: true, protokoll };
    }
    if (e.ziel_art === "profil") {
      const jetzt = await erbauer(q, e.ziel).catch((f) => { if (f.status === 404) throw new Fehler(409, "Das Profil gibt es nicht mehr."); throw f; });
      if (await schonZurueck(q, Number(e.nr))) throw new Fehler(409, "Das ist schon zurückgenommen.");
      if (!passt(m, jetzt)) throw new Fehler(409, "Die Sperre hat sich seither geändert. Zuerst das Neuere zurücknehmen.");
      if (v.gesperrt) await sperreSetzen(q, e.ziel, true, v.seit, null);
      else await sperreSetzen(q, e.ziel, false, null, m.seit);
      const protokoll = await eintragen({ gesperrt: m.gesperrt, level: jetzt.level, markt: m }, { gesperrt: v.gesperrt, level: jetzt.level, markt: v });
      return { ok: true, protokoll };
    }
    throw new Fehler(400, "Das lässt sich nicht zurücknehmen.");
  }

  // --- LESEN --------------------------------------------------------------------------------

  /** Eintraege des Protokolls an einem Ziel; `umkehrbar`, wenn der Zustand `jetzt` noch zu ihnen passt. */
  async function verlauf(zielArt, ziel, jetzt) {
    const { rows } = await db.abfrage(`SELECT p.nr, p.zeit, p.aktion, p.grund, p.bezug, p.vorher, p.nachher, z.bezeichnung AS passkey,
        EXISTS (SELECT 1 FROM ${S}.protokoll r WHERE r.bezug = p.nr AND r.ergebnis = 'ok') AS zurueck
      FROM ${S}.protokoll p LEFT JOIN ${S}.zugang z ON z.id = p.zugang
      WHERE p.ziel_art = $1 AND p.ziel = $2 AND p.ergebnis = 'ok' AND (p.nachher ? 'markt' OR p.aktion = 'markt-loeschen') ORDER BY p.nr DESC LIMIT 20`, [zielArt, ziel]);
    return rows.map((z) => ({ nr: Number(z.nr), zeit: Number(z.zeit), aktion: z.aktion, grund: z.grund, bezug: z.bezug === null ? null : Number(z.bezug),
      passkey: z.passkey, vorher: z.vorher, nachher: z.nachher, zurueckgenommen: z.zurueck,
      umkehrbar: !!z.nachher?.markt && !z.zurueck && passt(z.nachher.markt, jetzt) }));
  }

  const wege = {
    "/api/markt/liste": { tun: (k) => mitRechten(async () => {
      const auswahl = k.auswahl ?? "gemeldet", reihe = k.reihe ?? "neu", seite = k.seite ?? 0;
      if (!AUSWAHL.includes(auswahl) || !REIHE.includes(reihe)) throw new Fehler(400, "Auswahl oder Reihenfolge unbekannt");
      if (!Number.isInteger(seite) || seite < 0 || seite > 500) throw new Fehler(400, "Seite unbekannt");
      const { rows } = await db.abfrage(`SELECT * FROM ${S}.markt_levels($1, $2, $3, $4)`, [auswahl, reihe, JE_SEITE + 1, seite * JE_SEITE]);
      const n = await namen(rows.flatMap((z) => z.miterbauer ? [z.profil, z.miterbauer] : [z.profil]));
      return {
        auswahl, reihe, seite, gesamt: rows.length ? Number(rows[0].gesamt) : 0, mehr: rows.length > JE_SEITE,
        eintraege: rows.slice(0, JE_SEITE).map((z) => ({
          id: z.id, titel: titelVon(z), typ: z.typ, groesse: Number(z.groesse), kulisse: z.kulisse, merkmale: merkmalNamen(z.merkmale),
          status: z.status, meldungen: Number(z.meldungen), eingereicht: Number(z.eingereicht), geaendert: Number(z.geaendert), gesperrt: z.gesperrt === true,
          stimmen: Number(z.stimmen), schnitt: Number(z.stimmen) ? Math.round((Number(z.summe) / Number(z.stimmen)) * 10) / 10 : null,
          erbauer: { name: n.get(z.profil) ?? "?", nummer: unterscheidung(z.profil) },
          // Zu zweit gebaut (ADR 0102): der zweite Erbauer, sonst null.
          miterbauer: z.miterbauer ? { name: n.get(z.miterbauer) ?? "?", nummer: unterscheidung(z.miterbauer) } : null,
        })),
      };
    }) },

    "/api/markt/level": { tun: (k) => mitRechten(async () => {
      if (!istMarktId(k.id)) throw new Fehler(400, "Welches Level?");
      const z = (await db.abfrage(`SELECT * FROM ${S}.markt_level_lesen($1)`, [k.id])).rows[0];
      if (!z) throw new Fehler(404, "Dieses Level gibt es nicht (mehr).");
      const meldungen = (await db.abfrage(`SELECT grund, zeit, erledigt FROM ${S}.markt_meldungen($1)`, [k.id])).rows
        .map((m) => ({ grund: m.grund, zeit: Number(m.zeit), erledigt: m.erledigt === null ? null : Number(m.erledigt) }));
      const offen = meldungen.filter((m) => m.erledigt === null);
      const e = (await db.abfrage(`SELECT * FROM ${S}.markt_erbauer($1)`, [z.profil])).rows[0];
      const n = await namen(z.miterbauer ? [z.profil, z.miterbauer] : [z.profil]);
      const em = z.miterbauer ? (await db.abfrage(`SELECT * FROM ${S}.markt_erbauer($1)`, [z.miterbauer])).rows[0] : null;
      const mitSeit = z.mit_gesperrt_seit === null || z.mit_gesperrt_seit === undefined ? null : Number(z.mit_gesperrt_seit);
      return {
        id: z.id, titel: titelVon(z), typ: z.typ, groesse: Number(z.groesse), kulisse: z.kulisse, merkmale: merkmalNamen(z.merkmale),
        status: z.status, grund: z.grund, eingereicht: Number(z.eingereicht), geprueft: z.geprueft === null ? null : Number(z.geprueft),
        geaendert: Number(z.geaendert), stimmen: Number(z.stimmen), schnitt: Number(z.stimmen) ? Math.round((Number(z.summe) / Number(z.stimmen)) * 10) / 10 : null,
        favoriten: Number(z.favoriten),
        erbauerSchaffte: z.rang === null ? null : { rang: Number(z.rang), baelle: z.baelle, zeitMs: z.zeit_ms },
        meldungen: {
          offen: offen.length, erledigt: meldungen.length - offen.length,
          gruende: Object.fromEntries(MELDEGRUENDE.map((g) => [g, offen.filter((m) => m.grund === g).length])),
          liste: meldungen.slice(0, 50),
        },
        erbauer: { id: z.profil, name: n.get(z.profil) ?? "?", nummer: unterscheidung(z.profil), gesperrt: z.gesperrt_seit !== null,
                   seit: z.gesperrt_seit === null ? null : Number(z.gesperrt_seit), level: Number(e.level), sichtbar: Number(e.sichtbar),
                   verlauf: await verlauf("profil", z.profil, { seit: z.gesperrt_seit === null ? null : Number(z.gesperrt_seit) }) },
        // Zu zweit gebaut (ADR 0102): Ist einer der beiden gesperrt, sieht das Level niemand ausser ihnen.
        miterbauer: z.miterbauer ? { id: z.miterbauer, name: n.get(z.miterbauer) ?? "?", nummer: unterscheidung(z.miterbauer), gesperrt: mitSeit !== null,
                   seit: mitSeit, level: Number(em.level), sichtbar: Number(em.sichtbar), verlauf: await verlauf("profil", z.miterbauer, { seit: mitSeit }) } : null,
        skizze: marktSkizze(z.bauplan),
        verlauf: await verlauf("markt-level", z.id, { status: z.status }),
      };
    }) },

    "/api/markt/erbauer": { tun: (k) => mitRechten(async () => {
      const e = await db.transaktion((q) => erbauer(q, k.id));
      return { id: k.id, gesperrt: e.seit !== null, seit: e.seit, level: e.level, sichtbar: e.sichtbar, entfernt: e.entfernt, verlauf: await verlauf("profil", k.id, e) };
    }) },
  };

  /** Fuer Uebersicht und Ueberwachung; ohne Rechte null (dann ist die Moderation nicht eingerichtet). */
  async function zaehlung() {
    try {
      const z = (await db.abfrage(`SELECT * FROM ${S}.markt_zaehlung()`)).rows[0];
      return { gemeldet: Number(z.gemeldet), ausgeblendet: Number(z.ausgeblendet), entfernt: Number(z.entfernt), gesperrt: Number(z.gesperrt) };
    } catch { return null; }
  }

  return { arten: MARKT_AKTIONEN, umkehrbar: MARKT_UMKEHRBAR, eingreifen, zuruecknehmen, istMeins: (e) => !!e.nachher?.markt, wege, zaehlung };
}
