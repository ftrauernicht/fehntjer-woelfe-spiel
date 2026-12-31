/**
 * WAS DIE TEILE DES LEITSTANDS TEILEN (ADR 0096): Fehler mit Status, Hashes,
 * das Protokoll und die Sperre nach Fehlversuchen.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export class Fehler extends Error {
  /** `mehr`: weitere Felder fuer die Antwort, etwa {bestaetigen: true}. */
  constructor(status, text, mehr = {}) { super(text); this.status = status; this.mehr = mehr; }
}

/**
 * JEDE ABFRAGE DES LEITSTANDS LAEUFT ABGESCHIRMT: in einer Transaktion mit festem
 * search_path (nur pg_catalog, pg_temp zuletzt) und ohne Zeilenrichtlinien.
 *
 * Warum: Wer im Schema "public" oder in einem Schema namens wie die Rolle
 * ("$user", etwa "leitstand_dienst") Objekte anlegen darf, koennte sonst eigene
 * Tabellen, Sichten oder Operatoren unterschieben, die dann mit den Rechten des
 * Leitstands laufen. Alle Tabellen werden ohnehin mit Schema angesprochen; der
 * feste Pfad schliesst auch Operatoren und Funktionen aus. row_security=off laesst
 * eine fremde Zeilenrichtlinie scheitern, statt ihre Funktion auszufuehren.
 * Gilt unabhaengig von ALTER ROLE ... SET im Betrieb (das kommt dazu).
 */
const ABSCHIRMEN = "SELECT set_config('search_path', 'pg_catalog, pg_temp', true), set_config('row_security', 'off', true)";
export function abgeschirmt(db) {
  return {
    art: db.art,
    abfrage: (sql, werte = []) => db.transaktion(async (q) => { await q(ABSCHIRMEN); return q(sql, werte); }),
    transaktion: (tun) => db.transaktion(async (q) => { await q(ABSCHIRMEN); return tun(q); }),
    schliessen: () => db.schliessen(),
  };
}

/**
 * Warum ein Passkey abgelehnt wurde - nur diese festen Gruende kommen ins Protokoll,
 * nie der Text der Bibliothek oder etwas aus der Anfrage (der Browser schickt
 * clientDataJSON selbst; darin kann alles stehen).
 */
export const GRUENDE = ["unbekannt", "gesperrt", "art", "herkunft", "rp-id", "benutzerpruefung", "anwesenheit", "signatur", "zaehler",
  "algorithmus", "format", "ungueltig"];
export function grundAus(f) {
  const m = String(f?.message ?? f);
  if (/origin/i.test(m)) return "herkunft";
  if (/RP ID/i.test(m)) return "rp-id";
  if (/user verification|could not be verified/i.test(m)) return "benutzerpruefung";
  if (/not present/i.test(m)) return "anwesenheit";
  if (/counter/i.test(m)) return "zaehler";
  if (/response type/i.test(m)) return "art";
  if (/algorithm/i.test(m)) return "algorithmus";
  if (/signature/i.test(m)) return "signatur";
  if (/missing|not a|invalid|unexpected|decode|cbor|parse|length/i.test(m)) return "format";
  return "ungueltig";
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
export async function protokollieren(q, S, uhr, { zugang = null, aktion, zielArt = null, ziel = null, vorher = null, nachher = null, grund = null, bezug = null, ergebnis = "ok", einmal = null }) {
  // `einmal` (Stufe 2): eine Kennung je Absenden aus der Seite; doppelt scheitert am eindeutigen Index.
  const r = await q(`INSERT INTO ${S}.protokoll (zeit, zugang, aktion, ziel_art, ziel, vorher, nachher, grund, bezug, ergebnis${einmal === null ? "" : ", einmal"})
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10${einmal === null ? "" : ", $11"}) RETURNING nr`,
    [uhr(), zugang, aktion, zielArt, ziel, vorher === null ? null : JSON.stringify(vorher), nachher === null ? null : JSON.stringify(nachher), grund, bezug, ergebnis,
     ...(einmal === null ? [] : [einmal])]);
  return Number(r.rows[0].nr);
}

/**
 * BREMSE NACH FEHLSCHLAEGEN, fuer alle zusammen (nicht je IP: die kennt nur der
 * Speicher). In der Datenbank, damit ein Neustart sie nicht aufhebt. Sie bremst nur
 * Fehlschlaege: Eine gueltige Anmeldung kommt immer durch (anmeldung.mjs).
 *
 * Zeile "einrichtung": keine Sperre, sondern der Zeitpunkt der letzten Freigabe von
 * der Kommandozeile (fenster_ab). Die Sperre fuer falsche Einrichtungscodes gilt je
 * IP und liegt nur im Speicher; aelter als die Freigabe zaehlt sie nicht mehr.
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
