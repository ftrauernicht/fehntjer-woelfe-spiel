/**
 * DIE ELTERNSEITEN HOCHKANT (ADR 0107).
 *
 * Eltern halten das Handy hochkant. Das Spielbild ist 16:9 und hochkant nur ein
 * Streifen: Auf einem Handy mit 390 Bildpunkten Breite ist ein Spielpixel 0,3
 * Bildpunkte gross, die Saetze der Elternseiten waren 5 bis 6 Bildpunkte hoch
 * (Testrunde 01.01.2027). "Quer halten" richtet sich an das Kind, nicht an Eltern,
 * die kurz etwas einstellen wollen.
 *
 * Darum legen die Elternseiten hochkant alles in eine schmale Spalte von
 * `SPALTE` Spielpixeln in der Mitte des Bildes, und der Canvas wird per CSS so
 * vergroessert, dass genau diese Spalte die Breite des Handys fuellt (Faktor
 * Bildbreite / SPALTE). Der Rest des Bildes liegt links und rechts ausserhalb.
 * Hoch genug ist das Handy: 720 Spielpixel werden 720 x 390 / 560 = 501
 * Bildpunkte, gut die Haelfte der Hoehe.
 *
 * Spielkoordinaten, Kameras und alle Regeln bleiben, wie sie sind. Phaser rechnet
 * Finger und Maus durch die CSS-Vergroesserung zurueck (ScaleManager.transformXY,
 * seit Phaser 4.3); der Canvas bekommt mehr Bildpunkte, damit die Schrift scharf
 * bleibt (spiel/aufloesung.ts liest `lupeFaktor`). Der Dreh-Hinweis ist waehrenddessen
 * weg (`data-lupe` an <html>, CSS in index.html).
 *
 * Nur auf schmalen Bildschirmen hochkant (Handys). Ein Tablet hochkant hat genug
 * Platz: Dort ist die Schrift schon ohne Lupe gut 13 Bildpunkte gross.
 */
import type Phaser from "phaser";

/** So breit ist die Spalte der Elternseiten hochkant, in Spielpixeln. */
export const SPALTE = 560;

let faktor = 1;
/** Wie stark der Canvas gerade vergroessert ist; 1: gar nicht. */
export const lupeFaktor = (): number => faktor;

/** Steht der Bildschirm so, dass die Elternseiten die Spalte brauchen (Handy hochkant)? */
export function lupeMoeglich(): boolean {
  if (typeof window === "undefined") return false;
  const b = window.innerWidth, h = window.innerHeight;
  return b > 0 && b < 700 && h >= b * 1.4;
}

/** An oder aus; tut nichts, wenn es schon so ist. Gibt zurueck, ob die Lupe jetzt an ist. */
export function lupeStellen(spiel: Phaser.Game, an: boolean): boolean {
  const k = an && lupeMoeglich() ? spiel.scale.width / SPALTE : 1;
  if (Math.abs(k - faktor) < 1e-6) return faktor !== 1;
  faktor = k;
  spiel.canvas.style.transform = k === 1 ? "" : `scale(${k})`;
  if (k === 1) delete document.documentElement.dataset["lupe"];
  else document.documentElement.dataset["lupe"] = "an";
  // Neu vermessen: Eingabe (transformXY) und Aufloesung des Puffers (RESIZE -> aufloesung.ts).
  spiel.scale.refresh();
  return k !== 1;
}
