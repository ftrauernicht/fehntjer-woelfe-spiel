/**
 * DIE EINWILLIGUNG ZU "ONLINE" (ADR 0109) - reine Rechnung, ohne Phaser und ohne Browser.
 *
 * Die Seite zum Einschalten von "Online" ist die Einwilligung der Eltern (Art. 6 Abs. 1 lit. a,
 * Art. 8 DSGVO): Sie zaehlt auf, was dann an den Server geht, und der Knopf traegt einen
 * bestaetigenden Satz. Als Nachweis (Art. 7 Abs. 1) merkt sich das Geraet, WANN und zu WELCHER
 * Fassung dieser Seite eingeschaltet wurde. Gesendet wird das nie (spiel/einwilligung.ts).
 *
 * FASSUNG: Kommt eine Online-Funktion dazu oder geht mehr an den Server, steigt die Zahl. Dann gilt
 * die alte Einwilligung nicht mehr: "Online" ruht, bis ein Erwachsener die neue Seite bestaetigt.
 * Die Saetze auf der Seite und diese Zahl aendern sich also immer gemeinsam.
 */

/** Die Fassung der Seite "Online einschalten?", die dieser Bau zeigt. */
export const EINWILLIGUNG_FASSUNG = 1;

export interface Einwilligung {
  /** Welche Fassung der Seite bestaetigt wurde. */
  readonly fassung: number;
  /** Wann (ms seit 1970). */
  readonly zeit: number;
}

/** Aus dem Speicher: Kaputtes, Fehlendes oder Unsinniges heisst "keine Einwilligung". */
export function einwilligungLesen(text: string | null): Einwilligung | null {
  if (!text) return null;
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return null; }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const { fassung, zeit } = roh as Record<string, unknown>;
  if (typeof fassung !== "number" || !Number.isInteger(fassung) || fassung < 1) return null;
  if (typeof zeit !== "number" || !Number.isFinite(zeit) || zeit <= 0) return null;
  return { fassung, zeit };
}

/** Gilt sie fuer diesen Bau? Nur die aktuelle Fassung (oder eine neuere nach einem Zurueckrollen). */
export const einwilligungGilt = (e: Einwilligung | null, fassung: number = EINWILLIGUNG_FASSUNG): boolean =>
  e !== null && e.fassung >= fassung;
