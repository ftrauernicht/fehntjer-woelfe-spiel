import Phaser from "phaser";
import * as W from "../logik/werte.js";

/**
 * Menue und Levelauswahl sind fuer 1280 px Breite gelegt. Ist das Bild breiter
 * (Handy quer, siehe logik/bildformat.ts), bleibt die Anordnung gleich und steht
 * in der Mitte: Die Kamera rueckt um den halben Ueberstand nach links. Landschaft
 * und Wiese reichen dafuer um `RAND` ueber beide Seiten hinaus.
 */
export const RAND = (W.BILD.breiteMax - W.BILD.breite) / 2;

export function mittigHalten(szene: Phaser.Scene): void {
  const stellen = (): void => { szene.cameras.main.setScroll(-(szene.scale.width - W.BILD.breite) / 2, 0); };
  stellen();
  szene.scale.on("resize", stellen);
  szene.events.once("shutdown", () => szene.scale.off("resize", stellen));
}
