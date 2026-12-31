/**
 * DIE TUER ZUM MARKT (ADR 0098) - wie die zum Levelmaker: Die Szene ist ein eigener Chunk,
 * erst der Tipp auf die Kachel (oder die Rueckkehr aus einem Markt-Level) holt sie.
 */
import type Phaser from "phaser";
import type { Reiter, TypFilter } from "../logik/levelmarkt.js";

/**
 * Was die Szene "probe" fuer ein Level aus dem Markt mitbekommt. Es zaehlt nicht fuer die Saison,
 * die Bestenliste oder das Quiz; beim ersten Schaffen gibt es Fanshop-Punkte (nicht im eigenen).
 */
export interface MarktSpiel {
  readonly id: string;
  readonly eigen: boolean;
  /** Wohin danach: zurueck in den Markt (an dieses Level) oder in die Levelauswahl (Favoriten). */
  readonly von: "markt" | "auswahl";
}

/** Was die Szene "levelmarkt" beim Start bekommt. */
export interface MarktDaten {
  /** Gleich dieses Level zeigen (nach dem Spielen: bewerten). */
  readonly level?: string;
  readonly reiter?: Reiter;
  readonly typ?: TypFilter;
  /** Gerade geschafft: Die Seite des Levels fragt nach Fussbaellen. */
  readonly geschafft?: boolean;
}

let laedt = false;

/** Oeffnet den Markt; beim ersten Mal wird er geholt. Ein zweiter Tipp waehrenddessen zaehlt nicht. */
export async function levelmarktOeffnen(szene: Phaser.Scene, daten: MarktDaten = {}): Promise<void> {
  if (laedt) return;
  laedt = true;
  try {
    const { SzeneLevelmarkt } = await import("./szene-levelmarkt.js");
    const m = szene.scene.manager;
    if (!m.keys["levelmarkt"]) m.add("levelmarkt", SzeneLevelmarkt, false);
    szene.scene.start("levelmarkt", daten);
  } finally {
    laedt = false;
  }
}
