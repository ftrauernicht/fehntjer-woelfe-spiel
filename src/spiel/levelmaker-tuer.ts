/**
 * DIE TUER ZUM LEVELMAKER (ADR 0094, Stufe 2).
 *
 * Der Levelmaker ist ein eigener Chunk: Hauptmenue und Level laden ihn nicht mit,
 * erst der Tipp auf die Kachel (oder die Rueckkehr vom Probieren). So bleibt der
 * Start auf dem Tablet so schnell wie vorher (app-pruefen.mjs misst ihn).
 */
import type Phaser from "phaser";
import type { Lauf } from "../logik/lauf.js";

/** Wohin es nach dem Probieren zurueckgeht: welcher Entwurf, und wo die Ansicht stand (Kacheln). */
export interface ZurueckZumBauen {
  readonly entwurf: string;
  readonly sicht: number;
  /**
   * Vom Start bis ins Ziel geschafft (ADR 0099): der Lauf, mit dem der Entwurf in den Markt darf.
   * Der Levelmaker merkt ihn am Entwurf (spiel/levelmaker-entwuerfe.ts, durchgespieltMerken).
   */
  readonly durchgespielt?: Lauf;
  /** Zu zweit gebaut (ADR 0102): zurueck in den gemeinsamen Bau, nicht in einen Entwurf auf diesem Geraet. */
  readonly zusammen?: true;
}

/** Was die Szene "probe" zum Probieren mitbekommt. */
export interface Probieren {
  /** An dieser Rettungsfahne beginnt der Lauf (0: am Start). */
  readonly ab: number;
  readonly zurueck: ZurueckZumBauen;
}

/** So startet der Levelmaker die Szene "probe" - zu zweit erst ueber "Wer ist Spieler 2?" im Menue. */
export interface LevelmakerProbe {
  readonly level: string;
  readonly spieler: number;
  readonly probieren: Probieren;
}

/** Was die Szene "levelmaker" beim Start bekommt. */
export interface LevelmakerDaten {
  readonly zurueck?: ZurueckZumBauen;
  /** In den gemeinsamen Bau (ADR 0102): der Raum steht, der Levelmaker schliesst sich an. */
  readonly zusammen?: true;
  /** Ein Satz fuer das Kind beim Ankommen (etwa: Der Raum ist zu). */
  readonly hinweis?: string;
}

let laedt = false;

/** Oeffnet den Levelmaker; beim ersten Mal wird er geholt. Ein zweiter Tipp waehrenddessen zaehlt nicht. */
export async function levelmakerOeffnen(szene: Phaser.Scene, daten: LevelmakerDaten = {}): Promise<void> {
  if (laedt) return;
  laedt = true;
  try {
    const { SzeneLevelmaker } = await import("./szene-levelmaker.js");
    const m = szene.scene.manager;
    if (!m.keys["levelmaker"]) m.add("levelmaker", SzeneLevelmaker, false);
    szene.scene.start("levelmaker", daten);
  } finally {
    laedt = false;
  }
}
