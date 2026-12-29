/**
 * WAS JEDER WOLF FUER SICH HAT - fuer den lokalen Koop (ADR 0049).
 *
 * Die Spielszene hatte genau einen Wolf, und seine Werte standen als Felder in
 * der Szene: `this.lebt`, `this.taumel`, `this.blick` ... Daran haengen ueber
 * dreitausend Zeilen, der Spielstand und jede Messung. Statt alles auf
 * `this.woelfe[i].lebt` umzuschreiben, stehen diese Werte jetzt hier, je Wolf
 * ein Satz, und die Szene leitet ihre alten Felder auf den Wolf, der gerade
 * dran ist (`SzeneProbe.w`). Allein ist das immer derselbe; die Rechnung ist
 * dieselbe wie vorher, Zeile fuer Zeile.
 */
import type Phaser from "phaser";
import type { BlasenStand } from "../logik/koop.js";

/** Die Felder, die die Szene auf den Wolf leitet, der gerade dran ist. */
export const WOLF_FELDER = [
  "wolf", "blick", "seitBoden", "seitSprungtaste", "sprungGehalten", "seitAbsprung", "seitAufsetzen", "warAmBoden",
  "lebt", "seitAus", "geduckt", "seitSchuss", "schonfrist", "taumel", "seitAutsch", "treffer_zahl",
  "karten", "schraege", "schraegenTritt",
] as const;

/** Davon die einfachen Werte - sie gehen fuer jeden weiteren Wolf in den Spielstand. */
export const WOLF_WERTE = WOLF_FELDER.filter((f) => !["wolf", "karten", "schraegenTritt"].includes(f));

/**
 * WIE EIN WOLF AUSSIEHT - austauschbar, damit der Fanshop (ADR 0044) spaeter
 * je Wolf ein eigenes Fell und Trikot liefern kann: eine eigene Textur mit
 * denselben Bildnamen. Bis dahin sind beide der ausgelieferte Wolf, und das
 * Namensschild unterscheidet sie.
 */
export interface Aussehen {
  /** Der Atlas, aus dem der Wolf gezeichnet wird; "wolf" ist der ausgelieferte. */
  textur: string;
  schild: { text: string; farbe: number };
}

/** Vereinsrot fuer Spieler 1, Tiefschwarz fuer Spieler 2 - beide aus dem Markenleitfaden. */
export const AUSSEHEN: readonly Aussehen[] = [
  { textur: "wolf", schild: { text: "Spieler 1", farbe: 0xbf0b02 } },
  { textur: "wolf", schild: { text: "Spieler 2", farbe: 0x18181b } },
];

export interface WolfZustand {
  /** 0 ist Spieler 1. */
  readonly nr: number;
  wolf: Phaser.Physics.Arcade.Sprite;
  blick: 1 | -1;
  seitBoden: number;
  seitSprungtaste: number;
  /** Hielt er im letzten Rechenschritt Springen? Gesprungen wird nur beim neuen Druck (ADR 0082). */
  sprungGehalten: boolean;
  seitAbsprung: number | null;
  seitAufsetzen: number | null;
  warAmBoden: boolean;
  lebt: boolean;
  seitAus: number;
  geduckt: boolean;
  seitSchuss: number | null;
  schonfrist: number;
  taumel: number;
  seitAutsch: number | null;
  treffer_zahl: number;
  /** Seine Karten oben links - nur Anzeige. */
  karten: Phaser.GameObjects.Rectangle[];
  schraege: string | null;
  schraegenTritt: Phaser.GameObjects.Rectangle | null;
  // --- Nur im Koop ------------------------------------------------------
  /** In der Blase unterwegs zum anderen (logik/koop.ts), sonst null. */
  blase: BlasenStand | null;
  /**
   * Wie lange ihn ein Autoscooter noch fliegen laesst (s). Fuer Spieler 1
   * steht das im Stand des Markts (`MarktStand.schubs`), wie vor dem Koop.
   */
  schubs: number;
  aussehen: Aussehen;
  /** Namensschild und Blase - nur Anzeige, aus der Lage des Wolfs gestellt. */
  schild: Phaser.GameObjects.Text | null;
  blasenBild: Phaser.GameObjects.Arc | null;
}

/** Ein Wolf, wie er vor dem ersten Bild dasteht - dieselben Werte, die create() setzt. */
export function wolfZustand(nr: number): WolfZustand {
  return {
    nr, wolf: undefined as unknown as Phaser.Physics.Arcade.Sprite,
    blick: 1, seitBoden: 99, seitSprungtaste: 99, sprungGehalten: true, seitAbsprung: null, seitAufsetzen: null,
    warAmBoden: true, lebt: true, seitAus: 0, geduckt: false, seitSchuss: null, schonfrist: 0,
    taumel: 0, seitAutsch: null, treffer_zahl: 0, karten: [], schraege: null, schraegenTritt: null,
    blase: null, schubs: 0, aussehen: AUSSEHEN[nr] ?? AUSSEHEN[AUSSEHEN.length - 1]!,
    schild: null, blasenBild: null,
  };
}

