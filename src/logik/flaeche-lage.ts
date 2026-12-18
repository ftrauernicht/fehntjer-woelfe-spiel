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

/**
 * DIE PFOSTEN EINES STEGS (NIEDRIG) - wo sie stehen, ohne Phaser.
 *
 * Am Bohlenbild gemessen (Alphakanal abgetastet, unterste Zeile,
 * bohlen-mittel 551x240): Die Pfostenmitten liegen bei 13,34 % und
 * 86,3 % der Breite, jeder gut 10 % breit. stegBauen zeichnet sie etwas
 * breiter (1,18), damit der gemalte Pfosten nicht hervorschaut. Hier, damit
 * die Auflage-Regel dieselben Pfosten prueft, die man sieht.
 */
export const PFOSTEN_MITTE = [0.1334, 0.863] as const;
export const PFOSTEN_BREITE = 0.1034;

/** Linke Kante und Breite jedes Pfostens, in Spielpixeln. */
export function stegPfosten(vonX: number, bisX: number): Array<{ links: number; breite: number }> {
  const breite = bisX - vonX;
  const b = breite * PFOSTEN_BREITE * 1.18;
  return PFOSTEN_MITTE.map((anteil) => ({ links: vonX + breite * anteil - b / 2, breite: b }));
}
