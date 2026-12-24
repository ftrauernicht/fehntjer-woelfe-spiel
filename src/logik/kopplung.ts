/**
 * WEITERSPIELEN AUF EINEM ANDEREN GERAET - was Spiel und Dienst gemeinsam
 * wissen muessen (ADR 0052). Reine Rechnung, ohne Browser, ohne Netz.
 *
 * Der Dienst kennt ein Profil nur ueber seine zufaellige ID und ein Geheimnis
 * (128 Bit, vom Geraet erzeugt). Der Name ist Anzeige, nie Schluessel: Er ist
 * weder eindeutig noch geheim. Zwei Wege aufs neue Geraet:
 *
 *   Spielerkarte   ein Link mit ID und Geheimnis, als QR-Code (druckbar).
 *                  Jede Handykamera oeffnet ihn; im Spiel liest ihn
 *                  "Ich spiele schon", wo der Browser QR-Codes erkennt.
 *   Kurzcode       acht Bildzeichen, vom Dienst vergeben, 10 Minuten
 *                  gueltig, einmal einloesbar - zum Abtippen am Geraet daneben.
 *
 * Was ein Geraet schickt und was es zurueckbekommt, prueft `standPruefen`
 * auf BEIDEN Seiten gleich: Der Dienst traut dem Geraet nicht, das Geraet
 * nicht dem Dienst.
 */
import { profilAus } from "./profile.ts";
import type { ProfilStand } from "./abgleich.ts";

/**
 * Sechzehn Zeichen, vier Bit je Zeichen: acht Zeichen sind 32 Bit, also gut
 * vier Milliarden Codes - bei 10 Minuten Gueltigkeit und begrenzten
 * Versuchen nicht zu erraten. Die ersten neun sind die des Bildcodes.
 */
export const KOPPELZEICHEN = [
  "ball", "wolf", "stern", "pokal", "moewe", "muehle", "sonne", "schuh",
  "boot", "seehund", "katze", "trecker", "birke", "eckfahne", "tee", "heuballen",
] as const;
export type Koppelzeichen = (typeof KOPPELZEICHEN)[number];
export const KOPPEL_LAENGE = 8;
/** So lange gilt ein Kurzcode. */
export const KOPPEL_FRIST_MS = 10 * 60 * 1000;

export const istKoppelCode = (v: unknown): v is Koppelzeichen[] =>
  Array.isArray(v) && v.length === KOPPEL_LAENGE && v.every((z) => KOPPELZEICHEN.includes(z as Koppelzeichen));

/** Aus 32 Zufallsbits (je 0..15 ein Zeichen). */
export const koppelCodeAus = (vierBit: readonly number[]): Koppelzeichen[] =>
  vierBit.slice(0, KOPPEL_LAENGE).map((n) => KOPPELZEICHEN[n & 15]!);

// --- GEHEIMNIS ------------------------------------------------------------------

const BASIS32 = "abcdefghijklmnopqrstuvwxyz234567";
/** 16 Bytes als 26 Zeichen Basis 32, klein, ohne Fuellzeichen: passt in einen Link. */
export function geheimnisText(bytes: Uint8Array): string {
  let bits = 0, wert = 0, t = "";
  for (const b of bytes) {
    wert = (wert << 8) | b; bits += 8;
    while (bits >= 5) { t += BASIS32[(wert >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) t += BASIS32[(wert << (5 - bits)) & 31];
  return t;
}
export const istGeheimnis = (v: unknown): v is string => typeof v === "string" && /^[a-z2-7]{26}$/.test(v);
const ID_FORM = /^[a-z0-9]{6,24}$/;
export const istId = (v: unknown): v is string => typeof v === "string" && ID_FORM.test(v);

// --- DER LINK AUF DER KARTE -----------------------------------------------------

/**
 * Hinter "#": Das Geheimnis geht so nie als Teil der Adresse an einen
 * Webserver, auch nicht in dessen Protokoll.
 */
export const linkBauen = (spielAdresse: string, id: string, geheimnis: string): string =>
  `${spielAdresse.split("#")[0]}#koppeln=${id}.${geheimnis}`;

export function linkLesen(text: string): { id: string; geheimnis: string } | null {
  const m = /#koppeln=([a-z0-9]{6,24})\.([a-z2-7]{26})$/.exec(text.trim());
  return m ? { id: m[1]!, geheimnis: m[2]! } : null;
}

// --- WAS UEBER DIE LEITUNG GEHT ---------------------------------------------------

/** Ein Stand darf hoechstens so gross sein (als Text). Ein Profil heute: unter 2 KB. */
export const STAND_HOECHSTENS = 64 * 1024;
export const TEILE_HOECHSTENS = 32;
/** Diese Teile bleiben auf dem Geraet - "abgleich" haelt das Geheimnis selbst. */
export const LOKALE_TEILE: readonly string[] = ["abgleich"];
const TEIL_FORM = /^[a-z0-9-]{1,32}$/;

/**
 * Ein Stand, wie er ueber die Leitung kommt, geprueft: das Profil zu genau
 * dieser ID, Teile als Objekte mit erlaubten Namen, nichts Lokales, nicht zu
 * gross. null: abgelehnt.
 */
export function standPruefen(roh: unknown, id: string): ProfilStand | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const r = roh as { profil?: unknown; teile?: unknown };
  const profil = profilAus(r.profil);
  if (!profil || profil.id !== id) return null;
  const teile = r.teile ?? {};
  if (!teile || typeof teile !== "object" || Array.isArray(teile)) return null;
  const eintraege = Object.entries(teile as Record<string, unknown>);
  if (eintraege.length > TEILE_HOECHSTENS) return null;
  for (const [name, wert] of eintraege)
    if (!TEIL_FORM.test(name) || LOKALE_TEILE.includes(name) || !wert || typeof wert !== "object") return null;
  const stand: ProfilStand = { profil, teile: Object.fromEntries(eintraege) };
  return standText(stand).length <= STAND_HOECHSTENS ? stand : null;
}

/**
 * Als Text mit sortierten Schluesseln: Derselbe Stand ist immer derselbe
 * Text. Daran erkennt das Geraet, ob seit dem letzten Abgleich etwas dazukam.
 */
export function standText(v: unknown): string {
  return JSON.stringify(v, (_, w: unknown) => (w && typeof w === "object" && !Array.isArray(w)
    ? Object.fromEntries(Object.keys(w as object).sort().map((k) => [k, (w as Record<string, unknown>)[k]]))
    : w));
}

// --- WAS DAS GERAET SICH MERKT -------------------------------------------------------

/**
 * Je Profil im Teil "abgleich" (bleibt auf dem Geraet, siehe LOKALE_TEILE):
 * das Geheimnis und die Kennung des Standes, den der Dienst zuletzt
 * bestaetigt hat. `getrennt`: Der Dienst kennt dieses Geheimnis nicht mehr
 * (Karte erneuert oder Profil geloescht) - dann wird nicht mehr gefragt.
 */
export interface Verbindung {
  readonly geheimnis: string;
  readonly zuletzt?: string;
  readonly getrennt?: boolean;
}

export function verbindungAus(text: string | null): Verbindung | null {
  if (!text) return null;
  let r: unknown;
  try { r = JSON.parse(text); } catch { return null; }
  const v = r as Partial<Verbindung> | null;
  if (!v || typeof v !== "object" || !istGeheimnis(v.geheimnis)) return null;
  return { geheimnis: v.geheimnis,
           ...(typeof v.zuletzt === "string" ? { zuletzt: v.zuletzt } : {}),
           ...(v.getrennt === true ? { getrennt: true } : {}) };
}

/**
 * Ein kurzer Fingerabdruck eines Standes (FNV-1a, 2 x 32 Bit). Kein Schutz,
 * nur "hat sich seit dem letzten Abgleich etwas geaendert?" - fuer das
 * Wolkenzeichen.
 */
export function kennung(stand: unknown): string {
  const t = standText(stand);
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x01000193 + 2) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}
