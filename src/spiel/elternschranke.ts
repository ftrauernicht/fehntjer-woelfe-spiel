/**
 * DIE ELTERNSCHRANKE, geteilt von Menue und Bonus-Quiz (ADR 0074, ADR 0087, Nachtrag „Klasse“).
 *
 * Die Regel (Zahl als Wort, in Ziffern zu tippen) steht in logik/menue.ts. Hier liegt,
 * was beide Szenen gleich haben muessen: welche Zahl zuletzt dran war und die Saetze
 * auf der Seite. Das Quiz steht ueber dem Level, das Menue laeuft dann nicht; darum
 * zeichnet jede Szene die Seite selbst, aber mit derselben Aufgabe und denselben Worten.
 */
import { aufgabeZiehen, type Aufgabe } from "../logik/menue.js";

export const SCHRANKE_TITEL = "Für Erwachsene";
export const SCHRANKE_FRAGE = "Tippe diese Zahl mit Ziffern:";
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
