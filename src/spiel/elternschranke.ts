/**
 * DIE ELTERNSCHRANKE, geteilt von Menue und Bonus-Quiz (ADR 0074, ADR 0087, Nachtrag „Klasse“, ADR 0106).
 *
 * Die Regel (Zahl als Wort, in Ziffern zu tippen) steht in logik/menue.ts, die der
 * Eltern-PIN in logik/eltern-pin.ts. Hier liegt, was beide Szenen gleich haben muessen:
 * welche Zahl zuletzt dran war, ob eine PIN gilt, und die Saetze auf der Seite. Das Quiz
 * steht ueber dem Level, das Menue laeuft dann nicht; darum zeichnet jede Szene die Seite
 * selbst, aber mit derselben Aufgabe und denselben Worten.
 */
import { aufgabeZiehen, richtig, type Aufgabe } from "../logik/menue.js";
import { KEINE_PIN, pinAufraeumen, pinLesen, pinPruefen, pinSchreiben, pinSetzen, pinVergessen, type PinStand } from "../logik/eltern-pin.js";

export const SCHRANKE_TITEL = "Für Erwachsene";
export const SCHRANKE_FRAGE = "Tippe diese Zahl mit Ziffern:";
export const SCHRANKE_PIN_FRAGE = "Eltern-PIN eingeben:";
export const SCHRANKE_KIND = "Bist du ein Kind? Dann hol einen Erwachsenen.";

/** Zufall aus dem Browser, nicht aus Math.random. Kein Teil der Simulation. */
function wuerfel(): number {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]! / 4294967296; } catch { return Math.random(); }
}

/**
 * Die Aufgabe zuletzt, fuer die ganze Seite und beide Szenen: Die naechste ist eine andere
 * (Testrunde 29.12.2026: nach Falsch und nach Neuladen stand dieselbe da).
 */
let letzte: Aufgabe | null = null;

/** Eine neue Aufgabe, nie dieselbe wie eben. */
export function schrankeZiehen(): Aufgabe {
  letzte = aufgabeZiehen(wuerfel, letzte);
  return letzte;
}

// --- DIE ELTERN-PIN (ADR 0106) -------------------------------------------------------

/** Nur auf diesem Geraet, nicht im Profil und nicht im Abgleich: Sie gehoert den Eltern dieses Geraets. */
const PIN_SCHLUESSEL = "fehntjer-woelfe:eltern-pin";

function lesen(): PinStand {
  let s: PinStand;
  try { s = pinLesen(localStorage.getItem(PIN_SCHLUESSEL)); } catch { s = KEINE_PIN; }
  const a = pinAufraeumen(s, Date.now());
  if (a !== s) schreiben(a);
  return a;
}
function schreiben(s: PinStand): void {
  try {
    if (!s.pin && s.geloeschtAm === null) localStorage.removeItem(PIN_SCHLUESSEL);
    else localStorage.setItem(PIN_SCHLUESSEL, pinSchreiben(s));
  } catch { /* Speicher gesperrt: Dann gilt die PIN nur, solange die Seite offen ist - wie alles andere auch. */ }
}

/** Wie die Schranke fragt: mit der Eltern-PIN, wenn eine festgelegt ist, sonst mit der Zahl als Wort. */
export const pinStand = (): PinStand => lesen();
export const pinGesetzt = (): boolean => lesen().pin !== null;
export function pinFestlegen(pin: string | null): void { schreiben(pinSetzen(pin)); }
/** Vergessen gemeldet, nachdem das Zahlwort geloest ist. Gibt zurueck, wann die PIN weg ist. */
export function pinVergessenMelden(): number | null {
  const s = pinVergessen(lesen(), Date.now());
  schreiben(s);
  return s.wegAb;
}

/**
 * Eine Eingabe pruefen. `mitZahl`: Diese Seite fragt die Zahl als Wort (keine PIN, oder
 * "PIN vergessen?"). Sonst die PIN, mit Wartezeit nach drei falschen Versuchen.
 */
export function schrankePruefen(aufgabe: Aufgabe, eingabe: string, mitZahl: boolean): "richtig" | "falsch" | "gesperrt" {
  if (mitZahl) return richtig(aufgabe, eingabe) ? "richtig" : "falsch";
  const r = pinPruefen(lesen(), eingabe, Date.now());
  schreiben(r.stand);
  return r.ergebnis;
}

/** "14:32" - bis wann gewartet wird oder wann eine vergessene PIN verschwindet. */
export const uhrzeitText = (ms: number): string => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
/** "2.1. um 14:32" */
export const zeitpunktText = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getDate()}.${d.getMonth() + 1}. um ${uhrzeitText(ms)}`;
};
