/**
 * WELCHE ANIMATION ZU WELCHEM ZUSTAND.
 *
 * Auch diese Datei kennt Phaser nicht (ADR 0006). Sie bekommt Zahlen und
 * gibt einen Namen zurueck - denselben Namen, den kunst/animationen.mjs
 * vergibt und den der Atlas traegt. Dadurch laesst sich die Zuordnung
 * pruefen, ohne ein Spiel zu starten.
 */
import { RENN_SCHWELLE } from "./werte.js";

export type Lage = {
  /** Steht die Figur auf etwas? */
  amBoden: boolean;
  /** Waagerechtes Tempo in px/s, Vorzeichen egal. */
  tempo: number;
  /** Senkrechte Geschwindigkeit in px/s. Negativ ist aufwaerts. */
  steigen: number;
  /** Sekunden seit dem Absprung, oder null, wenn nicht gesprungen wird. */
  seitAbsprung: number | null;
  /** Sekunden seit dem Aufsetzen, oder null. */
  seitAufsetzen: number | null;
  /** Haelt der Spieler die Hocke-Taste? */
  hockt: boolean;
};

/**
 * Die Dauer, die `abdruck` und `landung` den Zustand an sich binden.
 * Beide sind Einmalanimationen; waehrend sie laufen, wird nicht gewechselt.
 * Die Zahlen stehen in kunst/animationen.mjs und sind hier in Sekunden
 * gespiegelt - bewusst doppelt, damit die Logik ohne den Atlas pruefbar ist.
 */
const ABDRUCK_DAUER = 0.13;
const LANDUNG_DAUER = 0.20;

/**
 * Die Reihenfolge ist die Entscheidung. Von oben nach unten gewinnt das
 * Erste, das zutrifft:
 *
 *  1. Der Absprung ueberdeckt alles - sonst sieht man ihn nie, er dauert
 *     nur 130 ms.
 *  2. In der Luft zaehlt die Richtung: steigend `scheitel`, fallend `fallen`.
 *  3. Am Boden ueberdeckt die Landung kurz das Laufen, damit der Aufprall
 *     Gewicht bekommt.
 *  4. Danach entscheidet das Tempo.
 *
 * `hocke` kommt vor dem Laufen, aber nach der Luft: Wer in der Luft die
 * Taste haelt, hockt sich nicht hin.
 */
export function animationFuer(l: Lage): string {
  if (l.seitAbsprung !== null && l.seitAbsprung < ABDRUCK_DAUER) return "abdruck";
  if (!l.amBoden) return l.steigen < 0 ? "scheitel" : "fallen";
  if (l.seitAufsetzen !== null && l.seitAufsetzen < LANDUNG_DAUER) return "landung";
  if (l.hockt) return "ducken";
  const t = Math.abs(l.tempo);
  if (t < 12) return "idle";
  return t < RENN_SCHWELLE ? "gehen" : "rennen";
}

/**
 * Blickrichtung. Bei Stillstand wird die letzte behalten - sonst dreht
 * sich die Figur beim Loslassen zurueck nach rechts, was wie ein Zucken
 * aussieht.
 */
export function blickFuer(tempo: number, bisher: 1 | -1): 1 | -1 {
  if (tempo > 12) return 1;
  if (tempo < -12) return -1;
  return bisher;
}
