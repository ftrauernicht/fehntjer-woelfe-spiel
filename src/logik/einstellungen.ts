/**
 * DIE EINSTELLUNGEN DES SPIELERS - reine Rechnung, ohne Phaser und ohne
 * Browser. Gespeichert wird in spiel/einstellungen.ts, unter EINEM Schluessel
 * (ADR 0043, Regel 2): Ein neuer Schalter wird ein Feld hier, keine weitere
 * lose Taste mit eigenem Speicherplatz.
 *
 * Wie bei den Erfolgen (logik/erfolge.ts): Kaputtes heisst Voreinstellung,
 * Unbekanntes bleibt stehen, und was eine NEUERE Fassung geschrieben hat, wird
 * weder gelesen noch ueberschrieben.
 */

export const VERSION = 1;

/**
 * Touch-Knoepfe auf dem Bildschirm. "auto": erscheinen bei der ersten
 * Beruehrung (Plan Stufe 2). Hier nur die Wahl - die Knoepfe entstehen
 * anderswo.
 */
export type TouchWahl = "auto" | "an" | "aus";
export const TOUCH_WAHLEN: readonly TouchWahl[] = ["auto", "an", "aus"];

export interface Einstellungen {
  readonly version: number;
  /** Die Landschaft hinter dem Level (ADR 0038). Geschaltet nur im Einstellungsmenue. */
  readonly landschaft: boolean;
  readonly touch: TouchWahl;
  /**
   * Weiterspielen auf anderen Geraeten (ADR 0052): den Stand mit dem
   * Abgleich-Dienst teilen. Zuerst AUS - einschalten nur hinter der
   * Elternschranke, solange die Rechtsfrage offen ist (Plan vom 24.12.2026).
   */
  readonly abgleich: boolean;
  /**
   * Die weltweite Bestenliste (ADR 0060): geschaffte Laeufe einreichen und die
   * Liste ansehen. Zuerst AUS, nur hinter der Elternschranke, und nur zusammen
   * mit `abgleich` wirksam - die Bestenliste braucht das Profil beim Dienst.
   * Fehlt das Feld (aeltere Fassung), ist sie aus.
   */
  readonly bestenliste: boolean;
  /**
   * Online zu zweit (ADR 0058): die Kachel "Online" im Hauptmenue. Zuerst AUS,
   * einschalten nur hinter der Elternschranke - und nur in einem Bau mit
   * Treff-Adresse (VITE_TREFF_DIENST); ohne sie gibt es auch den Schalter nicht.
   */
  readonly online: boolean;
}

export const VOR: Einstellungen = { version: VERSION, landschaft: true, touch: "auto", abgleich: false, online: false, bestenliste: false };

/**
 * Was vor diesem Modul an eigener Stelle lag. Gelesen wird es nur, solange
 * es den gemeinsamen Schluessel noch nicht gibt - so behaelt, wer die
 * Landschaft mit der frueheren Taste H ausgeschaltet hatte, sie auch aus.
 */
export interface AlteMerker { readonly landschaft?: string | null }

export function lesen(text: string | null, alt: AlteMerker = {}): Einstellungen | null {
  const vorher: Einstellungen = { ...VOR, landschaft: alt.landschaft !== "aus" };
  if (!text) return vorher;
  let roh: Record<string, unknown>;
  try { roh = JSON.parse(text) as typeof roh; } catch { return vorher; }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return vorher;
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  return {
    ...roh,
    version: VERSION,
    landschaft: typeof roh.landschaft === "boolean" ? roh.landschaft : vorher.landschaft,
    touch: TOUCH_WAHLEN.includes(roh.touch as TouchWahl) ? roh.touch as TouchWahl : VOR.touch,
    abgleich: roh.abgleich === true,
    online: roh.online === true,
    bestenliste: roh.bestenliste === true,
  };
}

export type Aenderung = Partial<Omit<Einstellungen, "version">>;

export function aendern(e: Einstellungen, neu: Aenderung): Einstellungen {
  return { ...e, ...neu, version: VERSION };
}
