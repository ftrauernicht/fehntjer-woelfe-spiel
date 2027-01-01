/**
 * DIE ELTERN-PIN (ADR 0106) - ohne Phaser, ohne Browser.
 *
 * Eine Aufgabe, die ein Erwachsener am Handy in Sekunden loest, loest ein
 * entschlossenes Kind von zehn bis zwoelf auch: Das Zahlwort der Elternschranke
 * (ADR 0074) liest und schreibt es in der vierten Klasse im Unterricht
 * (Testrunde 01.01.2027). Zuverlaessig haelt nur etwas auf, das ein Kind nicht
 * wissen kann: eine Zahl, die ein Erwachsener selbst festgelegt hat. Google
 * nennt fuer "adult action" in Kinder-Apps als Erstes eine Eltern-PIN.
 *
 * Die PIN ist freiwillig. Ohne sie bleibt die Zahl als Wort die Schranke.
 * Mit ihr fragt die Schranke nur noch die PIN, und Raten lohnt sich nicht:
 * Nach drei falschen Versuchen in Folge wartet die Schranke, jedes weitere
 * Mal doppelt so lange (1, 2, 4, 8, dann immer 15 Minuten). Laenger nicht: Sonst
 * sperrte ein Kind, das herumprobiert, seine Eltern fuer Stunden aus.
 *
 * Vergessen: Wer das Zahlwort loest, stoesst das Loeschen an. Die PIN gilt
 * dann noch 24 Stunden; wer sie in dieser Zeit richtig eingibt, behaelt sie.
 * Danach ist sie weg, und unter "Für Erwachsene" steht, wann und warum.
 * Ein Kind, das das Zahlwort schafft, muss also einen Tag warten, und die
 * Eltern sehen es - mehr geht auf einem Geraet ohne Konto nicht.
 */

/** Die PIN hat genau vier Ziffern: so schnell wie eine Handy-PIN, zehntausend Moeglichkeiten. */
export const PIN_STELLEN = 4;
/** Ab so vielen falschen Versuchen in Folge wartet die Schranke. */
export const PIN_FEHLER_FREI = 3;
const WARTEN_ERST_MS = 60_000;
const WARTEN_HOECHSTENS_MS = 15 * 60_000;
/** So lange gilt eine vergessene PIN noch, nachdem das Loeschen angestossen ist. */
export const PIN_VERGESSEN_MS = 24 * 60 * 60_000;

export interface PinStand {
  /** Vier Ziffern, oder null: keine PIN, es gilt das Zahlwort. */
  readonly pin: string | null;
  /** Falsche Versuche in Folge. */
  readonly fehler: number;
  /** Bis zu dieser Zeit (ms) nimmt die Schranke keine PIN an; 0: sofort. */
  readonly gesperrtBis: number;
  /** Vergessen gemeldet: Ab dieser Zeit (ms) ist die PIN weg; null: nicht gemeldet. */
  readonly wegAb: number | null;
  /** Wann eine vergessene PIN zuletzt geloescht wurde (ms), fuer den Satz unter "Für Erwachsene". */
  readonly geloeschtAm: number | null;
}

export const KEINE_PIN: PinStand = { pin: null, fehler: 0, gesperrtBis: 0, wegAb: null, geloeschtAm: null };

export const pinGueltig = (p: string): boolean => new RegExp(`^\\d{${PIN_STELLEN}}$`).test(p);

/** Was im Speicher stand, streng gelesen: Alles Unbekannte gilt als "keine PIN". */
export function pinLesen(text: string | null): PinStand {
  if (!text) return KEINE_PIN;
  try {
    const o = JSON.parse(text) as Record<string, unknown>;
    const zahl = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
    const pin = typeof o["pin"] === "string" && pinGueltig(o["pin"]) ? o["pin"] : null;
    return { pin, fehler: pin ? Math.min(99, Math.floor(zahl(o["fehler"]) ?? 0)) : 0,
      gesperrtBis: pin ? zahl(o["gesperrtBis"]) ?? 0 : 0, wegAb: pin ? zahl(o["wegAb"]) : null, geloeschtAm: zahl(o["geloeschtAm"]) };
  } catch { return KEINE_PIN; }
}

export const pinSchreiben = (s: PinStand): string => JSON.stringify(s);

/** Die vergessene PIN nach Ablauf der Frist entfernen. Sonst bleibt alles, wie es ist. */
export function pinAufraeumen(s: PinStand, jetzt: number): PinStand {
  return s.pin && s.wegAb !== null && jetzt >= s.wegAb ? { ...KEINE_PIN, geloeschtAm: s.wegAb } : s;
}

/** Wie lange die Schranke nach `fehler` falschen Versuchen in Folge wartet (ms). */
export function wartezeit(fehler: number): number {
  if (fehler < PIN_FEHLER_FREI) return 0;
  // Verdoppeln mit Schieben statt **: src/logik rechnet ohne Math.pow (werkzeug/gleich-rechnen-pruefen.mjs).
  return Math.min(WARTEN_HOECHSTENS_MS, WARTEN_ERST_MS * (1 << Math.min(10, fehler - PIN_FEHLER_FREI)));
}

export type PinErgebnis = "richtig" | "falsch" | "gesperrt";

/**
 * Eine Eingabe an der Schranke. Richtig setzt die Fehler zurueck und hebt ein
 * angestossenes Loeschen auf: Wer die PIN kennt, hat sie nicht vergessen.
 * Waehrend der Wartezeit zaehlt keine Eingabe, auch keine richtige.
 */
export function pinPruefen(s: PinStand, eingabe: string, jetzt: number): { ergebnis: PinErgebnis; stand: PinStand } {
  if (!s.pin) return { ergebnis: "falsch", stand: s };
  if (jetzt < s.gesperrtBis) return { ergebnis: "gesperrt", stand: s };
  if (eingabe === s.pin) return { ergebnis: "richtig", stand: { ...s, fehler: 0, gesperrtBis: 0, wegAb: null } };
  const fehler = s.fehler + 1;
  return { ergebnis: "falsch", stand: { ...s, fehler, gesperrtBis: fehler >= PIN_FEHLER_FREI ? jetzt + wartezeit(fehler) : 0 } };
}

/** Eine neue PIN (oder null: keine). Der Satz ueber eine frueher geloeschte verschwindet damit. */
export function pinSetzen(pin: string | null): PinStand {
  if (pin !== null && !pinGueltig(pin)) throw new RangeError("Die PIN hat genau vier Ziffern.");
  return { ...KEINE_PIN, pin };
}

/** Vergessen gemeldet (nach geloestem Zahlwort): Die PIN gilt noch `PIN_VERGESSEN_MS`. Ein zweites Melden verlaengert nicht. */
export function pinVergessen(s: PinStand, jetzt: number): PinStand {
  if (!s.pin || s.wegAb !== null) return s;
  return { ...s, wegAb: jetzt + PIN_VERGESSEN_MS };
}
