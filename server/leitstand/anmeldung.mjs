/**
 * ANMELDEN AM LEITSTAND (ADR 0096): Passkeys als einziger Zugang, kurze Sitzungen.
 *
 *   Erster Passkey   ein Einrichtungscode, erzeugt auf dem Server (einrichten.mjs code):
 *                    128 Bit, eine Stunde, einmal. Fuenf falsche Eingaben: jeder offene
 *                    Code ungueltig, Einrichten ruht eine Stunde.
 *   Anmelden         WebAuthn, rpID genau der Host des Leitstands, Benutzerpruefung Pflicht,
 *                    auffindbare Schluessel (kein Benutzername), ohne Attestierung.
 *   Sitzung          Cookie __Host-leitstand (Secure, HttpOnly, SameSite=Strict, Path=/);
 *                    in der Datenbank nur der Hash. 15 Minuten ohne Aktion, hoechstens 2 Stunden.
 *   Schutz-Token     gegen fremde Formulare, im Kopf X-Leitstand-Schutz. Aus dem Sitzungstoken
 *                    abgeleitet (eigener Hash), darum nirgends gespeichert: Wer es kennt, kennt
 *                    das Cookie - und das liest kein Skript (HttpOnly).
 *   Frisch           Passkeys anlegen und sperren nur mit einer Bestaetigung, die hoechstens
 *                    fuenf Minuten alt ist (Entscheidung des Betreibers).
 *   Sperre           nach 10 Fehlversuchen in 10 Minuten ruht die Anmeldung 15 Minuten, fuer alle.
 *
 * Geprueft wird mit @simplewebauthn/server. Herausforderungen liegen nur im Speicher,
 * fuenf Minuten, einmal gueltig: Ein Neustart beendet nur halb fertige Anmeldungen.
 */
import { randomBytes } from "node:crypto";
import {
  generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { bezeichnungAus, Fehler, fehlversuch, gesperrtBis, protokollieren, sha, shaHex, uhrzeit, zufall } from "./gemeinsam.mjs";
import { zaehler } from "../netz.mjs";

export const COOKIE = "__Host-leitstand";

export const ANMELDE_GRENZEN = {
  /** Sitzung: so lange ohne Aktion, und hoechstens so lange insgesamt. */
  ruheMs: 15 * 60_000,
  hoechstensMs: 2 * 3600_000,
  /** So alt darf die letzte Bestaetigung mit dem Passkey sein, um Passkeys zu verwalten. */
  frischMs: 5 * 60_000,
  /** Sperre fuer alle: so viele Fehlversuche in diesem Fenster, dann so lange Ruhe. */
  fehlerGrenze: 10, fehlerFensterMs: 10 * 60_000, sperreMs: 15 * 60_000,
  /** Einrichtungscode: so lange gueltig; so viele Fehlversuche, dann so lange Ruhe. */
  codeMs: 3600_000, codeFehler: 5, codeSperreMs: 3600_000,
  /** Je IP (nur im Speicher): Anmelde- und Einrichtungsversuche im Fenster. */
  versucheJeIp: 10, versucheFensterMs: 10 * 60_000,
  herausforderungMs: 5 * 60_000,
};

const ALGORITHMEN = [-8, -7, -257];   // EdDSA, ES256, RS256
const RP_NAME = "Fehntjer Wölfe Leitstand";
const b64 = (u8) => Buffer.from(u8).toString("base64url");
const u8 = (t) => new Uint8Array(Buffer.from(t, "base64url"));
const tokenHash = (token) => shaHex(`fehntjer-woelfe:leitstand:sitzung:${token}`);
const schutzAus = (token) => sha(`fehntjer-woelfe:leitstand:schutz:${token}`).toString("base64url");
const codeHash = (code) => shaHex(`fehntjer-woelfe:leitstand:einrichtung:${code}`);
/** Gross, ohne Leerzeichen und Bindestriche: so, wie man ihn auch abtippt. */
const codeNorm = (t) => String(t ?? "").toUpperCase().replace(/[^A-Z2-7]/g, "");

/** Was der Browser schickt, grob in Form, bevor die Bibliothek es genau prueft. */
function antwortAus(v) {
  if (!v || typeof v !== "object" || typeof v.id !== "string" || v.id.length > 1024 || !/^[A-Za-z0-9_-]+$/.test(v.id)
      || v.type !== "public-key" || !v.response || typeof v.response !== "object") throw new Fehler(400, "Antwort des Passkeys fehlt");
  return v;
}

/**
 * Ein neuer Einrichtungscode: 160 Bit als acht Gruppen zu vier Zeichen (Basis 32).
 * Gespeichert wird nur der Hash. Fuer die Kommandozeile und die Pruefungen.
 */
export async function codeErzeugen(db, { schema = "leitstand", uhr = Date.now, grenzen = {} } = {}) {
  const G = { ...ANMELDE_GRENZEN, ...grenzen };
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  // 160 Zufallsbit als 32 Zeichen zu je 5 Bit (gefordert sind mindestens 128).
  const b = randomBytes(20);
  let code = "", bits = 0, wert = 0;
  for (const x of b) { wert = (wert << 8) | x; bits += 8; while (bits >= 5) { code += ABC[(wert >>> (bits - 5)) & 31]; bits -= 5; } }
  await db.transaktion(async (q) => {
    await q(`DELETE FROM ${schema}.einrichtung WHERE ablauf <= $1 OR verbraucht IS NOT NULL`, [uhr()]);
    await q(`INSERT INTO ${schema}.einrichtung (code_hash, ablauf) VALUES ($1, $2)`, [codeHash(code), uhr() + G.codeMs]);
    await protokollieren(q, schema, uhr, { aktion: "einrichtungscode-erzeugt", nachher: { gueltigBis: uhr() + G.codeMs } });
  });
  return code.match(/.{4}/g).join("-");
}

/** Notfall: alle Passkeys sperren, alle Sitzungen beenden (Kommandozeile). */
export async function allesSperren(db, { schema = "leitstand", uhr = Date.now } = {}) {
  return db.transaktion(async (q) => {
    const p = await q(`UPDATE ${schema}.zugang SET gesperrt = $1 WHERE gesperrt IS NULL`, [uhr()]);
    const s = await q(`DELETE FROM ${schema}.sitzung`);
    await protokollieren(q, schema, uhr, { aktion: "notfall-alles-gesperrt", nachher: { passkeys: p.rowCount, sitzungen: s.rowCount } });
    return { passkeys: p.rowCount, sitzungen: s.rowCount };
  });
}

export function anmeldung({ db, S, uhr, grenzen = {}, herkunft }) {
  const G = { ...ANMELDE_GRENZEN, ...grenzen };
  const rpID = new URL(herkunft).hostname;
  const herausforderungen = new Map();   // challenge -> { zweck, ablauf, daten }
  const versuche = zaehler(G.versucheFensterMs, uhr);

  const merken = (challenge, zweck, daten = {}) => { herausforderungen.set(challenge, { zweck, ablauf: uhr() + G.herausforderungMs, daten }); };
  /** Fuer expectedChallenge: passt sie zum Zweck, ist sie danach verbraucht. `treffer.daten` gibt die Daten heraus. */
  const einloesen = (zweck, treffer) => (c) => {
    const h = herausforderungen.get(c);
    if (!h || h.zweck !== zweck || h.ablauf < uhr() || (treffer.pruefen && !treffer.pruefen(h.daten))) return false;
    herausforderungen.delete(c);
    treffer.daten = h.daten;
    return true;
  };
  const ipBremse = (ip) => { if (versuche.zaehlen(ip) > G.versucheJeIp) throw new Fehler(429, "Zu viele Versuche. Bitte etwas warten."); };
  const sperreAlle = async () => {
    const bis = await gesperrtBis(db.abfrage, S, uhr, "alle");
    if (bis) throw new Fehler(429, `Die Anmeldung ruht bis ${uhrzeit(bis)} Uhr (zu viele Fehlversuche).`, { bis });
  };

  async function aktiveZugaenge(q = db.abfrage) {
    return (await q(`SELECT id, credential_id, transporte, bezeichnung FROM ${S}.zugang WHERE gesperrt IS NULL ORDER BY id`)).rows;
  }

  /** Eine neue Sitzung; gibt Cookie und Antwort fuer die Seite. */
  async function sitzungAnlegen(q, zugang, ctx) {
    const token = zufall(32), jetzt = uhr();
    await q(`INSERT INTO ${S}.sitzung (token_hash, zugang, angelegt, letzte_aktion, bestaetigt) VALUES ($1, $2, $3, $3, $3)`, [tokenHash(token), zugang.id, jetzt]);
    ctx.cookie = `${COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(G.hoechstensMs / 1000)}`;
    return { angemeldet: true, schutz: schutzAus(token), passkey: { id: zugang.id, bezeichnung: zugang.bezeichnung },
             ablauf: { ruhe: jetzt + G.ruheMs, spaetestens: jetzt + G.hoechstensMs }, frisch: true };
  }

  /** Ein gescheiterter Versuch: Protokoll (ohne IP), Zaehler fuer alle. */
  async function gescheitert(aktion, grund, zugang = null) {
    await db.transaktion(async (q) => {
      const bis = await fehlversuch(q, S, uhr, "alle", { grenze: G.fehlerGrenze, fensterMs: G.fehlerFensterMs, sperreMs: G.sperreMs });
      await protokollieren(q, S, uhr, { zugang, aktion, grund, ergebnis: "abgelehnt" });
      if (bis) await protokollieren(q, S, uhr, { aktion: "anmeldung-gesperrt", nachher: { bis } });
    });
    throw new Fehler(401, "Das hat nicht geklappt.");
  }

  /** Prueft eine Anmelde-Antwort gegen alle aktiven Passkeys. Gibt den Zugang zurueck oder scheitert. */
  async function passkeyPruefen(antwort, zweck, treffer, aktionBeiFehler) {
    const z = (await db.abfrage(`SELECT * FROM ${S}.zugang WHERE credential_id = $1`, [antwort.id])).rows[0];
    if (!z || z.gesperrt) await gescheitert(aktionBeiFehler, z ? "Passkey gesperrt" : "Passkey unbekannt", z?.id ?? null);
    let ergebnis;
    try {
      ergebnis = await verifyAuthenticationResponse({
        response: antwort, expectedChallenge: einloesen(zweck, treffer), expectedOrigin: herkunft, expectedRPID: rpID,
        credential: { id: z.credential_id, publicKey: u8(z.schluessel), counter: Number(z.zaehler), transports: z.transporte ? z.transporte.split(",") : undefined },
        requireUserVerification: true,
      });
    } catch (f) { await gescheitert(aktionBeiFehler, kurz(f), z.id); }
    if (!ergebnis?.verified) await gescheitert(aktionBeiFehler, "Signatur ungueltig", z.id);
    await db.abfrage(`UPDATE ${S}.zugang SET zaehler = $1, zuletzt = $2 WHERE id = $3`, [ergebnis.authenticationInfo.newCounter, uhr(), z.id]);
    return z;
  }

  /** Prueft eine Registrierung. Gibt die Daten fuer einen neuen Zugang. */
  async function registrierungPruefen(antwort, zweck, treffer) {
    let e;
    try {
      e = await verifyRegistrationResponse({ response: antwort, expectedChallenge: einloesen(zweck, treffer), expectedOrigin: herkunft,
        expectedRPID: rpID, requireUserVerification: true });
    } catch (f) { await gescheitert("passkey-anlegen-fehlgeschlagen", kurz(f)); }
    if (!e?.verified) await gescheitert("passkey-anlegen-fehlgeschlagen", "nicht bestaetigt");
    const c = e.registrationInfo.credential;
    return { credentialId: c.id, schluessel: b64(c.publicKey), zaehler: c.counter ?? 0, transporte: (c.transports ?? []).join(",") };
  }

  async function registrierungsOptionen(bezeichnung) {
    return generateRegistrationOptions({
      rpName: RP_NAME, rpID, userName: `Betreiber (${bezeichnung})`, userDisplayName: `Betreiber (${bezeichnung})`,
      userID: randomBytes(16), attestationType: "none", timeout: 120_000, supportedAlgorithmIDs: ALGORITHMEN,
      excludeCredentials: (await aktiveZugaenge()).map((z) => ({ id: z.credential_id, ...(z.transporte ? { transports: z.transporte.split(",") } : {}) })),
      authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "required" },
    });
  }

  async function zugangAnlegen(q, neu, bezeichnung, zugangVon, weg) {
    const r = await q(`INSERT INTO ${S}.zugang (credential_id, schluessel, zaehler, transporte, bezeichnung, angelegt, zuletzt) VALUES ($1, $2, $3, $4, $5, $6, $6)
      ON CONFLICT (credential_id) DO NOTHING RETURNING id, bezeichnung`, [neu.credentialId, neu.schluessel, neu.zaehler, neu.transporte, bezeichnung, uhr()]);
    if (!r.rows[0]) throw new Fehler(409, "Diesen Passkey gibt es schon.");
    await protokollieren(q, S, uhr, { zugang: zugangVon ?? r.rows[0].id, aktion: "passkey-angelegt", zielArt: "passkey", ziel: String(r.rows[0].id),
      nachher: { bezeichnung, weg } });
    return r.rows[0];
  }

  /** Die Sitzung zu einer Anfrage, oder null. Verlaengert die Frist ohne Aktion. */
  async function sitzungLesen(req) {
    const token = cookieAus(req.headers.cookie);
    if (!token || token.length > 100) return null;
    const h = tokenHash(token), jetzt = uhr();
    const s = (await db.abfrage(`SELECT s.*, z.bezeichnung, z.gesperrt FROM ${S}.sitzung s JOIN ${S}.zugang z ON z.id = s.zugang WHERE s.token_hash = $1`, [h])).rows[0];
    if (!s) return null;
    if (s.gesperrt || jetzt - s.letzte_aktion > G.ruheMs || jetzt - s.angelegt > G.hoechstensMs) {
      await db.abfrage(`DELETE FROM ${S}.sitzung WHERE token_hash = $1`, [h]);
      return null;
    }
    await db.abfrage(`UPDATE ${S}.sitzung SET letzte_aktion = $1 WHERE token_hash = $2`, [jetzt, h]);
    return { ...s, letzte_aktion: jetzt, token, schutz: schutzAus(token) };
  }

  const sitzungsAntwort = (s) => ({
    angemeldet: true, schutz: s.schutz, passkey: { id: s.zugang, bezeichnung: s.bezeichnung },
    ablauf: { ruhe: s.letzte_aktion + G.ruheMs, spaetestens: Number(s.angelegt) + G.hoechstensMs },
    frisch: uhr() - s.bestaetigt <= G.frischMs,
  });

  const wege = {
    "/api/sitzung": { frei: true, tun: async (_k, ctx) => {
      if (ctx.sitzung) return sitzungsAntwort(ctx.sitzung);
      const n = (await db.abfrage(`SELECT count(*)::int AS n FROM ${S}.zugang WHERE gesperrt IS NULL`)).rows[0].n;
      return { angemeldet: false, eingerichtet: n > 0, ruhtBis: await gesperrtBis(db.abfrage, S, uhr, "alle") };
    } },

    "/api/anmelden/optionen": { frei: true, tun: async (_k, ctx) => {
      ipBremse(ctx.ip);
      await sperreAlle();
      const optionen = await generateAuthenticationOptions({ rpID, userVerification: "required", timeout: 120_000, allowCredentials: [] });
      merken(optionen.challenge, "anmelden");
      return { optionen };
    } },

    "/api/anmelden": { frei: true, tun: async (k, ctx) => {
      ipBremse(ctx.ip);
      await sperreAlle();
      const z = await passkeyPruefen(antwortAus(k.antwort), "anmelden", {}, "anmeldung-fehlgeschlagen");
      return db.transaktion(async (q) => {
        await protokollieren(q, S, uhr, { zugang: z.id, aktion: "anmeldung", zielArt: "passkey", ziel: String(z.id) });
        return sitzungAnlegen(q, z, ctx);
      });
    } },

    "/api/einrichten/code": { frei: true, tun: async (k, ctx) => {
      ipBremse(ctx.ip);
      const bis = await gesperrtBis(db.abfrage, S, uhr, "einrichtung");
      if (bis) throw new Fehler(429, `Einrichten ruht bis ${uhrzeit(bis)} Uhr (zu viele falsche Codes).`, { bis });
      const bezeichnung = bezeichnungAus(k.bezeichnung);
      const h = codeHash(codeNorm(k.code));
      const da = (await db.abfrage(`SELECT 1 FROM ${S}.einrichtung WHERE code_hash = $1 AND verbraucht IS NULL AND ablauf > $2`, [h, uhr()])).rows[0];
      if (!da) {
        await db.transaktion(async (q) => {
          const gesperrt = await fehlversuch(q, S, uhr, "einrichtung", { grenze: G.codeFehler, fensterMs: G.codeSperreMs, sperreMs: G.codeSperreMs });
          await protokollieren(q, S, uhr, { aktion: "einrichtungscode-falsch", ergebnis: "abgelehnt" });
          // Nach zu vielen falschen Codes gilt auch der richtige nicht mehr: neu erzeugen.
          if (gesperrt) {
            await q(`UPDATE ${S}.einrichtung SET verbraucht = $1 WHERE verbraucht IS NULL`, [uhr()]);
            await protokollieren(q, S, uhr, { aktion: "einrichten-gesperrt", nachher: { bis: gesperrt } });
          }
        });
        throw new Fehler(401, "Dieser Code gilt nicht (falsch, abgelaufen oder schon benutzt).");
      }
      const optionen = await registrierungsOptionen(bezeichnung);
      merken(optionen.challenge, "einrichten", { codeHash: h, bezeichnung });
      return { optionen };
    } },

    "/api/einrichten/passkey": { frei: true, tun: async (k, ctx) => {
      ipBremse(ctx.ip);
      const treffer = {};
      const neu = await registrierungPruefen(antwortAus(k.antwort), "einrichten", treffer);
      return db.transaktion(async (q) => {
        // Erst jetzt verbraucht: Bricht der Browser vorher ab, gilt der Code noch.
        const r = await q(`UPDATE ${S}.einrichtung SET verbraucht = $1 WHERE code_hash = $2 AND verbraucht IS NULL AND ablauf > $1 RETURNING 1`, [uhr(), treffer.daten.codeHash]);
        if (!r.rows[0]) throw new Fehler(401, "Dieser Code gilt nicht mehr.");
        const z = await zugangAnlegen(q, neu, treffer.daten.bezeichnung, null, "einrichtungscode");
        await protokollieren(q, S, uhr, { zugang: z.id, aktion: "anmeldung", zielArt: "passkey", ziel: String(z.id) });
        return sitzungAnlegen(q, z, ctx);
      });
    } },

    "/api/abmelden": { tun: async (_k, ctx) => {
      await db.transaktion(async (q) => {
        await q(`DELETE FROM ${S}.sitzung WHERE token_hash = $1`, [ctx.sitzung.token_hash]);
        await protokollieren(q, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "abmeldung" });
      });
      ctx.cookie = `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
      return { ok: true };
    } },

    "/api/ueberall-abmelden": { tun: async (_k, ctx) => {
      const n = await db.transaktion(async (q) => {
        const r = await q(`DELETE FROM ${S}.sitzung`);
        await protokollieren(q, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "ueberall-abgemeldet", nachher: { sitzungen: r.rowCount } });
        return r.rowCount;
      });
      ctx.cookie = `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
      return { ok: true, sitzungen: n };
    } },

    "/api/bestaetigen/optionen": { tun: async (_k, ctx) => {
      const optionen = await generateAuthenticationOptions({ rpID, userVerification: "required", timeout: 120_000, allowCredentials: [] });
      merken(optionen.challenge, "bestaetigen", { sitzung: ctx.sitzung.token_hash });
      return { optionen };
    } },

    "/api/bestaetigen": { tun: async (k, ctx) => {
      await sperreAlle();
      const treffer = { pruefen: (d) => d.sitzung === ctx.sitzung.token_hash };
      const z = await passkeyPruefen(antwortAus(k.antwort), "bestaetigen", treffer, "bestaetigung-fehlgeschlagen");
      await db.transaktion(async (q) => {
        await q(`UPDATE ${S}.sitzung SET bestaetigt = $1 WHERE token_hash = $2`, [uhr(), ctx.sitzung.token_hash]);
        await protokollieren(q, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "bestaetigt", zielArt: "passkey", ziel: String(z.id) });
      });
      return { ok: true, frischBis: uhr() + G.frischMs };
    } },

    "/api/passkeys": { tun: async (_k, ctx) => {
      const { rows } = await db.abfrage(`SELECT id, bezeichnung, angelegt, zuletzt, gesperrt FROM ${S}.zugang ORDER BY id`);
      return { passkeys: rows.map((z) => ({ ...z, dieser: z.id === ctx.sitzung.zugang })),
               frisch: uhr() - ctx.sitzung.bestaetigt <= G.frischMs };
    } },

    "/api/passkey/neu/optionen": { frisch: true, tun: async (k, ctx) => {
      const bezeichnung = bezeichnungAus(k.bezeichnung);
      const optionen = await registrierungsOptionen(bezeichnung);
      merken(optionen.challenge, "passkey-neu", { bezeichnung, sitzung: ctx.sitzung.token_hash });
      return { optionen };
    } },

    "/api/passkey/neu": { frisch: true, tun: async (k, ctx) => {
      const treffer = { pruefen: (d) => d.sitzung === ctx.sitzung.token_hash };
      const neu = await registrierungPruefen(antwortAus(k.antwort), "passkey-neu", treffer);
      const z = await db.transaktion((q) => zugangAnlegen(q, neu, treffer.daten.bezeichnung, ctx.sitzung.zugang, "angemeldet"));
      return { ok: true, passkey: z };
    } },

    "/api/passkey/sperren": { frisch: true, tun: async (k, ctx) => {
      const id = Number(k.id);
      if (!Number.isInteger(id)) throw new Fehler(400, "Welcher Passkey?");
      const eigener = id === ctx.sitzung.zugang;
      await db.transaktion(async (q) => {
        const aktive = (await q(`SELECT id, bezeichnung FROM ${S}.zugang WHERE gesperrt IS NULL FOR UPDATE`)).rows;
        const z = aktive.find((a) => a.id === id);
        if (!z) throw new Fehler(404, "Diesen Passkey gibt es nicht, oder er ist schon gesperrt.");
        if (aktive.length === 1) throw new Fehler(409, "Das ist der letzte Passkey. Erst einen anderen anlegen; im Notfall auf dem Server sperren.");
        await q(`UPDATE ${S}.zugang SET gesperrt = $1 WHERE id = $2`, [uhr(), id]);
        const s = await q(`DELETE FROM ${S}.sitzung WHERE zugang = $1`, [id]);
        await protokollieren(q, S, uhr, { zugang: ctx.sitzung.zugang, aktion: "passkey-gesperrt", zielArt: "passkey", ziel: String(id),
          vorher: { bezeichnung: z.bezeichnung, gesperrt: false }, nachher: { gesperrt: true, sitzungenBeendet: s.rowCount } });
      });
      if (eigener) ctx.cookie = `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
      return { ok: true, abgemeldet: eigener };
    } },
  };

  return {
    wege,
    sitzungLesen,
    istFrisch: (s) => uhr() - s.bestaetigt <= G.frischMs,
    async aufraeumen() {
      const jetzt = uhr();
      for (const [c, h] of herausforderungen) if (h.ablauf < jetzt) herausforderungen.delete(c);
      versuche.aufraeumen();
      await db.abfrage(`DELETE FROM ${S}.sitzung WHERE letzte_aktion < $1 OR angelegt < $2`, [jetzt - G.ruheMs, jetzt - G.hoechstensMs]);
      await db.abfrage(`DELETE FROM ${S}.einrichtung WHERE ablauf <= $1 OR verbraucht < $2`, [jetzt, jetzt - G.codeMs]);
    },
  };
}

export function cookieAus(kopf) {
  for (const teil of String(kopf ?? "").split(";")) {
    const i = teil.indexOf("=");
    if (i > 0 && teil.slice(0, i).trim() === COOKIE) return teil.slice(i + 1).trim();
  }
  return null;
}

/** Eine Fehlermeldung der Bibliothek, kurz und ohne Werte aus der Anfrage. */
const kurz = (f) => String(f?.message ?? f).replace(/"[^"]*"/g, "…").slice(0, 120);

