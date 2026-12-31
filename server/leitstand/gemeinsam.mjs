/**
 * WAS DIE TEILE DES LEITSTANDS TEILEN (ADR 0096): Fehler mit Status, Hashes,
 * das Protokoll und die Sperre nach Fehlversuchen.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export class Fehler extends Error {
  /** `mehr`: weitere Felder fuer die Antwort, etwa {bestaetigen: true}. */
  constructor(status, text, mehr = {}) { super(text); this.status = status; this.mehr = mehr; }
}

export const sha = (t) => createHash("sha256").update(t).digest();
export const shaHex = (t) => sha(t).toString("hex");
export const zufall = (bytes = 32) => randomBytes(bytes).toString("base64url");
export function gleich(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Eine Bezeichnung fuer einen Passkey: kurz, ohne Sonderzeichen ausser Bindestrich und Punkt. */
export function bezeichnungAus(v) {
  const t = typeof v === "string" ? v.normalize("NFC").trim().replace(/\s+/g, " ") : "";
  if (!/^[\p{L}\p{N} .\-]{1,40}$/u.test(t)) throw new Fehler(400, "Bezeichnung fehlt oder enthält unerlaubte Zeichen (höchstens 40 Buchstaben, Ziffern, Leerzeichen, Punkt, Bindestrich)");
  return t;
}

/**
 * Ein Eintrag ins Protokoll. `q` ist die Abfrage einer laufenden Transaktion
 * (oder db.abfrage). Werte als JSON; nie eine IP, nie ein Token.
 */
export async function protokollieren(q, S, uhr, { zugang = null, aktion, zielArt = null, ziel = null, vorher = null, nachher = null, grund = null, bezug = null, ergebnis = "ok" }) {
  const r = await q(`INSERT INTO ${S}.protokoll (zeit, zugang, aktion, ziel_art, ziel, vorher, nachher, grund, bezug, ergebnis)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING nr`,
    [uhr(), zugang, aktion, zielArt, ziel, vorher === null ? null : JSON.stringify(vorher), nachher === null ? null : JSON.stringify(nachher), grund, bezug, ergebnis]);
  return Number(r.rows[0].nr);
}

/**
 * SPERRE NACH FEHLVERSUCHEN, fuer alle zusammen (nicht je IP: die kennt nur der
 * Speicher). In der Datenbank, damit ein Neustart sie nicht aufhebt.
 */
export async function gesperrtBis(q, S, uhr, wer) {
  const z = (await q(`SELECT gesperrt_bis FROM ${S}.sperre WHERE wer = $1`, [wer])).rows[0];
  return z && z.gesperrt_bis && z.gesperrt_bis > uhr() ? Number(z.gesperrt_bis) : null;
}

/** Zaehlt einen Fehlversuch. Gibt zurueck, bis wann gesperrt ist, wenn er die Sperre ausgeloest hat. */
export async function fehlversuch(q, S, uhr, wer, { grenze, fensterMs, sperreMs }) {
  const jetzt = uhr();
  const z = (await q(`SELECT fehlversuche, fenster_ab FROM ${S}.sperre WHERE wer = $1 FOR UPDATE`, [wer])).rows[0];
  const neu = !z || jetzt - z.fenster_ab >= fensterMs;
  const n = neu ? 1 : z.fehlversuche + 1;
  const bis = n >= grenze ? jetzt + sperreMs : null;
  await q(`INSERT INTO ${S}.sperre (wer, fehlversuche, fenster_ab, gesperrt_bis) VALUES ($1, $2, $3, $4)
    ON CONFLICT (wer) DO UPDATE SET fehlversuche = $2, fenster_ab = $3, gesperrt_bis = coalesce($4, ${S}.sperre.gesperrt_bis)`,
    [wer, bis ? 0 : n, neu || bis ? jetzt : z.fenster_ab, bis]);
  return bis;
}

/** "14:05" in deutscher Zeit, fuer Meldungen wie "Die Anmeldung ruht bis 14:05". */
export const uhrzeit = (ms) => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
