/**
 * BODEN, DER NACHGIBT - Soden und Loren im Moor, ohne Phaser, ohne Zeichnen
 * (Level 8 "Im Moor", ADR 0093).
 *
 * SODEN: Torfmoos-Polster im Moorwasser. Wer darauf steht, sinkt langsam mit
 * ihnen ein; wer herunter ist, laesst sie wieder auftauchen. Wer zu lange
 * stehen bleibt, bekommt nasse Pfoten: Ab WASSER_UNTER_KANTE + WASSER_TIEFE
 * unter der Oberkante gilt er als im Wasser, genau wie jeder andere Sturz ins
 * Wasser im Spiel (welt.ts, imWasser). Eine eigene Regel fuer "eingesunken"
 * gibt es darum nicht: Die Sode nimmt den Wolf mit nach unten, und das Wasser
 * tut, was es immer tut.
 *
 * LOREN: Auf der Moorbahn faehrt eine Lore ueber eine weiche Stelle, die zu
 * breit zum Springen ist. Sie wartet, bis einer aufsteigt, faehrt hinueber und
 * holt ihn ab, wenn er herunter ist - die Rechnung der Jolle am Timmeler Meer
 * und des Kutters im Hafen (hafen.ts, schiffSchritt). Wer auf ihr steht, faehrt
 * mit wie auf jedem Boot (spiel/moor.ts, wie spiel/meer.ts).
 *
 * Wie tief eine Sode steht, haengt davon ab, wer wann darauf stand: Das ist
 * Zustand und steht im Spielstand. Nur + - * / und Math.min/max (ADR 0050).
 */
import { schiffSchritt, type SchiffStand } from "./hafen.ts";
import { k, WASSER_TIEFE, WASSER_UNTER_KANTE } from "./werte.ts";

/** Eine Sode: linke Kante (Kacheln), Oberkante bei `zeile`, ohne Angabe auf der Bodenzeile. */
export type SodenEintrag = readonly [x: number, zeile?: number];
/** Eine Lore: faehrt mit der linken Kante zwischen `von` und `bis` (Kacheln) ueber eine weiche Stelle. */
export interface LorenEintrag { readonly von: number; readonly bis: number }

export interface MoorDaten {
  readonly SODEN?: ReadonlyArray<SodenEintrag>;
  readonly LOREN?: ReadonlyArray<LorenEintrag>;
}
export const hatMoor = (L: MoorDaten): boolean => !!(L.SODEN?.length || L.LOREN?.length);

// --- Soden ----------------------------------------------------------------------

/** So breit ist eine Sode (Kacheln): Platz fuer einen Wolf, nicht fuer zwei Schritte Anlauf. */
export const SODE_BREIT = 2;
/**
 * So schnell sinkt eine Sode unter einem Wolf (px/s) und so schnell taucht sie
 * wieder auf. 12 px/s heisst: Wer auf einer frischen Sode stehen bleibt, hat
 * 2,5 s, bevor die Pfoten nass sind (`sodeFrist`). Ein Kind, das ueberlegt,
 * sieht sie in der Zeit deutlich sinken, wackeln und blubbern. Wer weiterlaeuft,
 * steht auf jeder nur einen Augenblick.
 */
export const SODE_SINKT = 12, SODE_STEIGT = 24;
/** Tiefer sinkt sie nicht (px); ab SODE_TRAEGT_BIS traegt sie nichts mehr, sie ist ganz untergetaucht. */
export const SODE_GANZ = 40, SODE_TRAEGT_BIS = 34;
/** Ab dieser Tiefe (px) steht man im Wasser: dieselbe Grenze wie bei jedem Sturz (welt.ts, imWasser). */
export const SODE_NASS = WASSER_UNTER_KANTE + WASSER_TIEFE;
/** So lange (s) traegt eine frische Sode einen, der stehen bleibt. */
export const sodeFrist = (): number => SODE_NASS / SODE_SINKT;

/** Ein Takt fuer eine Sode: belastet sinkt sie, frei steigt sie, nie ueber den Anfang und nie tiefer als SODE_GANZ. */
export function sodeSchritt(tiefe: number, belastet: boolean, dt: number): number {
  return belastet ? Math.min(SODE_GANZ, tiefe + SODE_SINKT * dt) : Math.max(0, tiefe - SODE_STEIGT * dt);
}
export const sodeTraegt = (tiefe: number): boolean => tiefe < SODE_TRAEGT_BIS;
/** Oberkante der Sode (Spielpixel) bei dieser Tiefe. */
export const sodeOben = (L: MoorDaten & { readonly BODEN_ZEILE: number }, i: number, tiefe: number): number =>
  k(L.SODEN![i]![1] ?? L.BODEN_ZEILE) + tiefe;

// --- Loren ----------------------------------------------------------------------

/**
 * So lang ist die Lore (Kacheln) und so schnell faehrt sie (Kacheln/s). Mit 3 Kacheln je Sekunde
 * dauerte die lange Fahrt fast fuenf Sekunden; wer so lange stillstehen soll, laeuft los und vorn
 * hinunter (der Lerner tat es hundertfach). Mit 4 sind es knapp vier, gemaechlicher als der Kutter (5).
 */
export const LORE_BREIT = 3.2, LORE_TEMPO = 4;
/** Das Deck liegt 0,8 Kacheln ueber dem Ufer: ein kleiner Hopser hinauf, und die Raeder stehen auf dem Gleis im Moor. */
export const LORE_HOCH = 0.8;
export const loreZeile = (L: { readonly BODEN_ZEILE: number }): number => L.BODEN_ZEILE - LORE_HOCH;
/** Die Lore als "Schiff" (hafen.ts): von, bis und Laenge in Kacheln. */
export const loreFahrt = (e: LorenEintrag) => ({ von: e.von, bis: e.bis, breit: LORE_BREIT });

/**
 * Ein Takt fuer eine Lore: besetzt faehrt sie hinueber, leer wartet sie kurz
 * und holt dann den, der am naechsten ist (`wolfX`, Mitte in Spielpixeln).
 */
export function loreSchritt(s: SchiffStand, e: LorenEintrag, dt: number, besetzt: boolean, wolfX: number): void {
  schiffSchritt(s, loreFahrt(e), dt, besetzt, wolfX, LORE_TEMPO);
}

// --- Stand ----------------------------------------------------------------------

/**
 * Was in den Spielstand gehoert: wie tief jede Sode steht (px), wo jede Lore
 * ist, und `schwung` je Wolf - wie schnell seine Lore fuhr, als er absprang
 * (wie am Timmeler Meer, meer.ts): sonst fuehre die Lore unter dem Springenden weg.
 */
export interface MoorStand { tiefe: number[]; loren: SchiffStand[]; schwung: number[] }
export const moorStart = (L: MoorDaten): MoorStand => ({
  tiefe: (L.SODEN ?? []).map(() => 0),
  loren: (L.LOREN ?? []).map((e) => ({ x: k(e.von), v: 0, leer: 0 })),
  schwung: [],
});
