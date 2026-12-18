/**
 * WO DIE DREI BILDER EINER GELAENDEFLAECHE LIEGEN - ohne Phaser.
 *
 * `flaecheKacheln` in spiel/kulisse-bauen.ts zeichnet einen Gelaendelauf
 * aus linkem Abschluss, rechtem Abschluss und einer gekachelten Mitte
 * darueber. Die Auflage-Regel (auflage.ts) muss wissen, welches Bild an
 * welcher Spalte die sichtbare Narbe stellt - sonst prueft sie an einer
 * anderen Narbe als der, die man sieht. Darum steht die Lage HIER, einmal,
 * und beide rechnen damit. Zwei Abschriften derselben Rundung waeren zwei
 * Wahrheiten, die beim naechsten Umbau auseinanderlaufen.
 */
import { k } from "./werte.ts";

/**
 * Wie viel von jedem Abschluss sichtbar bleibt, in Kacheln - der Rest
 * liegt unter der Mitte. Begruendet in kulisse-bauen.ts (flaecheKacheln).
 */
export const KAPPE = 1.6;

export interface FlaechenLage {
  /** Linke Kante des linken Abschlusses (= Laufanfang). */
  links: number;
  /** Linke Kante des rechten Abschlusses. */
  rechts: number;
  /** Die gekachelte Mitte, [von, bis) in Spielpixeln; leer, wenn bis <= von. */
  mitteVon: number;
  mitteBis: number;
}

/** Alles in Spielpixeln; `breiteRechts` ist die angezeigte Breite des rechten Abschlusses. */
export function flaechenLage(x0: number, x1: number, breiteRechts: number): FlaechenLage {
  return {
    links: x0,
    rechts: Math.round(x1 - breiteRechts),
    mitteVon: Math.round(x0 + k(KAPPE)),
    mitteBis: Math.round(x1 - k(KAPPE)),
  };
}
