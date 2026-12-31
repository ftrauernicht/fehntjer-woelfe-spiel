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
   * Online (ADR 0066): EIN Schalter fuer Weiterspielen auf anderen Geraeten
   * (ADR 0052), Online zu zweit (ADR 0058) und die Bestenliste (ADR 0060);
   * dazu geht der Fanshop auf. Zuerst AUS, einschalten nur hinter der
   * Elternschranke. Was davon es gibt, entscheidet der Bau - kennt er nichts
   * davon, gibt es auch den Schalter nicht.
   */
  readonly online: boolean;
  /**
   * Das Angebot "Als App auf diesem Geraet?" (ADR 0079) ist beantwortet,
   * gleich wie: Von sich aus fragt das Spiel dann nie wieder; unter "Fuer
   * Erwachsene" bleibt es zu finden. Fehlt das Feld (aeltere Fassung), ist
   * noch nicht gefragt. Ein Feld mehr, keine neue Version: Ein aelterer Bau
   * kennt es nicht und laesst es beim naechsten Schreiben weg. Nach einem
   * Zurueckrollen kaeme das Angebot so hoechstens noch einmal.
   */
  readonly appGefragt: boolean;
  /**
   * Beim ersten Angebot "Spaeter" gesagt (ADR 0079, Nachtrag): bei wie vielen
   * geschafften Leveln. Zwei Level spaeter fragt das Spiel genau einmal noch.
   * 0 heisst: nie "Spaeter" gesagt. Ein Feld mehr ohne neue Version, wie
   * appGefragt; nach einem Zurueckrollen kaeme das Angebot hoechstens noch einmal.
   */
  readonly appSpaeter: number;
  /**
   * Der Tipp "anderer Browser" (ADR 0084) kam schon einmal von selbst: Er kommt
   * nicht wieder, steht aber unter "Fuer Erwachsene" weiter. Ein Feld mehr ohne
   * neue Version, wie appGefragt.
   */
  readonly browserTippGezeigt: boolean;
  /**
   * Das Bonus-Quiz nach einem geschafften Lauf (ADR 0087), fuer dieses Geraet.
   * Zuerst an; aus nur hinter der Elternschranke. Ein Feld mehr ohne neue
   * Version, wie appGefragt: Ein aelterer Bau kennt es nicht und hat kein Quiz.
   */
  readonly quiz: boolean;
  /**
   * Fehlerberichte senden (ADR 0088): Tritt im Spiel ein Fehler auf, schickt
   * es eine kurze technische Meldung ohne Namen und Spielstand an den eigenen
   * Dienst. Zuerst AN (Entscheidung des Betreibers); aus nur hinter der
   * Elternschranke. Ein Feld mehr ohne neue Version, wie quiz: Ein aelterer
   * Bau kennt es nicht und sendet ohnehin nichts.
   */
  readonly fehlerberichte: boolean;
  /**
   * "Level im Markt teilen" (ADR 0098): Darf ein Kind auf diesem Geraet eigene Level in den
   * Markt einreichen? Zuerst AN (Entscheidung des Betreibers); aus nur hinter der
   * Elternschranke. Aus heisst: bauen und Markt-Level spielen ja, einreichen nein. Ein Feld
   * mehr ohne neue Version, wie quiz: Ein aelterer Bau kennt den Markt nicht.
   */
  readonly marktTeilen: boolean;
}

/**
 * Bis ADR 0066 waren es drei Schalter: `abgleich` (Weiterspielen), `online`
 * (nur Online zu zweit) und `bestenliste`. Gelesen wird: Online ist an, wenn
 * irgendeiner davon an war - wer eine Funktion hatte, behaelt sie.
 *
 * Geschrieben werden die beiden alten Felder weiter, gleich `online`. Das hat
 * zwei Gruende: Eine aeltere Fassung (Zuruecksetzen nach ADR 0062) liest
 * dann denselben Stand, und ein altes `abgleich: true` kann ein spaeteres
 * Ausschalten nicht wieder umwerfen.
 */
const ALTE_SCHALTER = ["abgleich", "bestenliste"] as const;
const mitAltenSchaltern = (e: Einstellungen): Einstellungen =>
  Object.assign({}, e, Object.fromEntries(ALTE_SCHALTER.map((k) => [k, e.online])));

export const VOR: Einstellungen = mitAltenSchaltern({ version: VERSION, landschaft: true, touch: "auto", online: false, appGefragt: false, appSpaeter: 0, browserTippGezeigt: false, quiz: true, fehlerberichte: true, marktTeilen: true });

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
  return mitAltenSchaltern({
    ...roh,
    version: VERSION,
    landschaft: typeof roh.landschaft === "boolean" ? roh.landschaft : vorher.landschaft,
    touch: TOUCH_WAHLEN.includes(roh.touch as TouchWahl) ? roh.touch as TouchWahl : VOR.touch,
    online: roh.online === true || ALTE_SCHALTER.some((k) => roh[k] === true),
    appGefragt: roh.appGefragt === true,
    appSpaeter: typeof roh.appSpaeter === "number" && Number.isInteger(roh.appSpaeter) && roh.appSpaeter > 0 ? roh.appSpaeter : 0,
    browserTippGezeigt: roh.browserTippGezeigt === true,
    quiz: roh.quiz !== false,
    fehlerberichte: roh.fehlerberichte !== false,
    marktTeilen: roh.marktTeilen !== false,
  });
}

export type Aenderung = Partial<Omit<Einstellungen, "version">>;

export function aendern(e: Einstellungen, neu: Aenderung): Einstellungen {
  return mitAltenSchaltern({ ...e, ...neu, version: VERSION });
}
