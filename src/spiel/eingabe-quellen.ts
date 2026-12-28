/**
 * WOHER DIE EINGABE EINES SPIELERS KOMMT (logik/eingabe.ts).
 *
 * Jede Quelle beantwortet nur `lesen()`: was gerade gedrueckt ist. Gelesen
 * wird live, nicht einmal je Takt zwischengespeichert - der Mitschnitt fragt
 * vor dem Bild, das Spiel im Bild, und beide muessen dasselbe hoeren.
 *
 * Allein spielt man mit allem zugleich: Tastatur, erstes Gamepad und Touch
 * steuern denselben Wolf (`Buendel`). Fuer zwei Spieler an einem Geraet
 * liegen die Belegungen SPIELER_1 und SPIELER_2 bereit.
 */
import Phaser from "phaser";
import { type Eingabe, KEINE_EINGABE, SCHALTER, type Schalter, oder } from "../logik/eingabe.js";
import { eingabeGemeldet } from "./eingabeart.js";

export interface EingabeQuelle { lesen(): Eingabe }

/** Tastennamen, wie Phaser sie kennt (KeyCodes). */
export type Belegung = Readonly<Record<Schalter, readonly string[]>>;

/** Allein: Pfeile und WASD, Sprung auch auf Leertaste, Tritt auf X und K. */
export const BELEGUNG_ALLEIN: Belegung = {
  links: ["LEFT", "A"], rechts: ["RIGHT", "D"], springen: ["SPACE", "UP", "W"],
  hocken: ["DOWN", "S"],
  // Eine eigene Taste fuer den Tritt, nicht auf den Sprung gelegt:
  // Schiessen und Springen muessen gleichzeitig gehen.
  schiessen: ["X", "K"],
};
/**
 * Zu zweit an einer Tastatur: links WASD und F, rechts die Pfeile und L.
 * Keine Strg-, Alt- oder Umschalttaste - die loesen Browser- und
 * Windows-Kuerzel aus (fuenfmal Umschalt: Einrastfunktion).
 */
export const BELEGUNG_SPIELER_1: Belegung = {
  links: ["A"], rechts: ["D"], springen: ["W"], hocken: ["S"], schiessen: ["F"],
};
export const BELEGUNG_SPIELER_2: Belegung = {
  links: ["LEFT"], rechts: ["RIGHT"], springen: ["UP"], hocken: ["DOWN"], schiessen: ["L"],
};

export class TastaturQuelle implements EingabeQuelle {
  private tasten: Record<Schalter, Phaser.Input.Keyboard.Key[]>;
  constructor(tastatur: Phaser.Input.Keyboard.KeyboardPlugin, belegung: Belegung) {
    this.tasten = Object.fromEntries(SCHALTER.map((s) =>
      [s, belegung[s].map((n) => tastatur.addKey(n))])) as Record<Schalter, Phaser.Input.Keyboard.Key[]>;
  }
  lesen(): Eingabe {
    const raus = { ...KEINE_EINGABE };
    for (const s of SCHALTER) raus[s] = this.tasten[s].some((t) => t.isDown);
    return raus;
  }
}

/**
 * Ein Gamepad mit Standardbelegung (`mapping === "standard"`), direkt ueber
 * die Gamepad-API: Sie wird je Abfrage gelesen, Phasers Plugin braucht es
 * dafuer nicht. Steuerkreuz oder linker Stick; A springt, X und B treten.
 * Ein Pad, das schon beim Laden steckt, meldet sich im Browser erst nach dem
 * ersten Tastendruck - bis dahin liefert es nichts.
 */
export class GamepadQuelle implements EingabeQuelle {
  constructor(private nr: number) {}
  lesen(): Eingabe {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads()[this.nr] : null;
    if (!pad) return { ...KEINE_EINGABE };
    const k = (i: number) => !!pad.buttons[i]?.pressed, x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const raus = {
      links: k(14) || x < -TOTZONE, rechts: k(15) || x > TOTZONE,
      springen: k(0) || k(12), hocken: k(13) || y > TOTZONE, schiessen: k(2) || k(1),
    };
    // Wer am Pad etwas drueckt, spielt mit dem Pad: Die Hinweise sollen keine Tasten mehr nennen.
    if (SCHALTER.some((s) => raus[s])) eingabeGemeldet("pad");
    return raus;
  }
}
const TOTZONE = 0.5;

/**
 * Was die Touch-Knoepfe gerade druecken. Die Knoepfe selbst setzen die
 * Schalter (Stufe 2 des Plans); bis dahin bleibt alles aus.
 */
export class TouchQuelle implements EingabeQuelle {
  private stand: Eingabe = { ...KEINE_EINGABE };
  setzen(s: Schalter, an: boolean): void { this.stand[s] = an; }
  loslassen(): void { this.stand = { ...KEINE_EINGABE }; }
  lesen(): Eingabe { return { ...this.stand }; }
}

/** Mehrere Geraete fuer einen Spieler. */
export class Buendel implements EingabeQuelle {
  constructor(private quellen: readonly EingabeQuelle[]) {}
  lesen(): Eingabe { return oder(...this.quellen.map((q) => q.lesen())); }
}
