/**
 * WIE EINE FEHNBRUECKE ARBEITET.
 *
 * Eine hollaendische Klappbruecke ist ein Gelenkviereck: Die Klappe dreht
 * unten am Ufer, der Waagebalken oben auf dem Portal, vorn verbinden Ketten
 * die Spitzen der beiden, hinten am Balken haengt das Gegengewicht. Geht das
 * Gewicht hinunter, geht die Klappe hinauf, und beide bleiben annaehernd
 * gleichlaufend. Drueben liegt die Klappe auf einer festen Auffahrt auf.
 * (wissen/2026-12-19-grossefehn-als-schauplatz.md)
 *
 * GERECHNET WIRD DER BALKEN AUS DER KETTE, nicht umgekehrt gedreht: Eine
 * Kette ist immer gleich lang. Wuerde man den Balken einfach um denselben
 * Winkel mitdrehen, muesste sie sich dehnen, und das sieht man.
 *
 * Der Balken ist Schmuck. Was traegt und wann, steht in welt.ts und haengt
 * nur an der Klappe.
 *
 * DIE FAHRBAHN LIEGT BUENDIG mit dem Ufer, vorn wie hinten. Bis zum 19.12.
 * stand sie eine knappe Kachel hoeher und hoerte mitten im Wasser auf.
 *
 * Masse in Spielpixeln; y nach unten. Ursprung ist das Scharnier der Klappe
 * auf der Hoehe der Bohlen. kunst/bruecke.mjs zeichnet nach denselben Zahlen.
 */
import * as G from "./gleich-rechnen.ts";

export const BRUECKE = {
  /** Bild der Klappe: Breite, Hoehe, und in welcher Zeile die Bohlen beginnen. */
  DECK: 275, DECK_HOEHE: 96, BOHLEN: 48,
  /** Die feste Auffahrt auf der anderen Seite, und wie weit die Klappe auf ihr aufliegt. */
  AUFFAHRT: 118, AUFLAGE: 5,
  /** Bild des Portals; x/y ist der Drehpunkt des Balkens darin. */
  PORTAL: { breite: 128, hoehe: 240, x: 106, y: 14 },
  /** Drehpunkt des Balkens ueber dem Scharnier der Klappe. */
  DREHPUNKT: { x: -8, y: -222 },
  /** Arme des Balkens vom Drehpunkt aus: zur Kette und zum Gegengewicht. */
  VORN: 264, HINTEN: 118,
  /** Wo die Kette an der Klappe sitzt: an der Spitze, knapp ueber den Bohlen. */
  OESE: { x: 262, y: -4 },
  /** Fast so lang wie das Portal hoch ist - nur dann laufen Balken und Klappe gleich. */
  KETTE: 214,
} as const;

/**
 * Wo steht der Balken, wenn die Klappe um `grad` gehoben ist?
 *
 * Zwei Kreise: um den Drehpunkt mit dem vorderen Arm, um die Oese mit der
 * Kettenlaenge. Von den zwei Schnittpunkten ist es der obere - der andere
 * haengt durch.
 */
export function waageStellung(grad: number): { balken: number; kette: number; oeseX: number; oeseY: number } {
  const { DREHPUNKT: P, OESE, VORN, KETTE } = BRUECKE;
  const w = grad * Math.PI / 180, c = G.cos(w), s = G.sin(w);
  const x = OESE.x * c + OESE.y * s, y = OESE.y * c - OESE.x * s;
  const dx = x - P.x, dy = y - P.y, d = G.hypot(dx, dy);
  const a = (VORN * VORN - KETTE * KETTE + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, VORN * VORN - a * a));
  const tx = P.x + (a * dx + h * dy) / d, ty = P.y + (a * dy - h * dx) / d;
  return { balken: G.atan2(ty - P.y, tx - P.x), kette: G.atan2(y - ty, x - tx) - Math.PI / 2, oeseX: x, oeseY: y };
}
