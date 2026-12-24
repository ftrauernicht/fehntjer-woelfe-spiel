/**
 * WAS SICH AM TIMMELER MEER BEWEGT - ohne Phaser, ohne Zeichnen (Level 6).
 *
 * Tretboote pendeln nach der Uhr zwischen Steg und Badeinsel, wie der Kahn an
 * der Wieke. Die Segeljolle faehrt, wenn einer an Bord ist, und holt ihn
 * sonst ab wie der Kutter im Hafen; in der Boee faehrt sie schneller. Der
 * Wind selbst steht in logik/wind.ts. Plan: plaene/2026-12-24-am-timmeler-meer.md.
 */
import { pendel, weich, type SchiffStand } from "./hafen.ts";
import { k } from "./werte.ts";
import type { WindDaten } from "./wind.ts";

/** Ein Tretboot pendelt zwischen `von` und `bis` (linke Kante, Kacheln); das Deck liegt bei `zeile`. */
export interface TretbootEintrag { readonly von: number; readonly bis: number; readonly zeile: number; readonly versatz?: number }
/** Eine Segeljolle, `breit` Kacheln lang, faehrt zwischen `von` und `bis` (linke Kante). Das Deck liegt bei `zeile`. */
export interface JolleEintrag { readonly von: number; readonly bis: number; readonly breit: number; readonly zeile: number }
/**
 * Ein Bootshaus am Wasser: ein Kasten von `oben` bis `tuer`, darunter kommt nur
 * der Geduckte hinein. Auf dem Dach kann man stehen, drinnen liegt etwas.
 */
export interface BootshausEintrag { readonly von: number; readonly bis: number; readonly oben: number; readonly tuer: number }
/** Eine Fahnenstange, Fuss bei x (Kacheln) auf `zeile`. Sie zeigt den Wind ihrer Strecke. */
export type FahnenEintrag = readonly [x: number, zeile: number, art: "wimpel" | "badeflagge"];

export interface MeerDaten extends WindDaten {
  readonly TRETBOOTE?: ReadonlyArray<TretbootEintrag>;
  readonly JOLLEN?: ReadonlyArray<JolleEintrag>;
  readonly BOOTSHAEUSER?: ReadonlyArray<BootshausEintrag>;
  readonly FAHNEN?: ReadonlyArray<FahnenEintrag>;
  /** Wo der Bootsverleiher steht und erklaert (Kacheln, Standzeile). */
  readonly VERLEIH?: readonly [x: number, zeile: number];
}
export const hatMeer = (L: MeerDaten): boolean => !!(L.WINDE?.length || L.TRETBOOTE?.length || L.JOLLEN?.length
  || L.BOOTSHAEUSER?.length || L.FAHNEN?.length || L.VERLEIH);

/** Kacheln je Sekunde, und die Rast am Steg und an der Insel (s). */
export const TRETBOOT_TEMPO = 2.6, TRETBOOT_RAST = 1.2;
/** Linke Kante des Tretboots zur Zeit t, Spielpixel. */
export const tretbootX = (e: TretbootEintrag, t: number): number =>
  k(e.von + (e.bis - e.von) * weich(pendel(t + (e.versatz ?? 0), (e.bis - e.von) / TRETBOOT_TEMPO, TRETBOOT_RAST)));

/** Die Jolle bei Flaute und was die volle Boee dazugibt (Kacheln/s). */
export const JOLLE_TEMPO = 3, JOLLE_BOEE = 3;
/** So schnell darf sie bei dieser Windkraft (0 bis 1) fahren. Gleich aus welcher Richtung: Segeln geht auch am Wind. */
export const jolleTempo = (kraft: number): number => JOLLE_TEMPO + JOLLE_BOEE * kraft;

/**
 * `schwung` je Wolf, in px/s: wie schnell sein Boot fuhr, als er absprang. Er fliegt damit weiter,
 * bis er landet - sonst fuehre das Boot unter dem Springenden weg, und wer auf der Jolle hochspringt,
 * fiele hinten ins Wasser.
 */
export interface MeerStand { jollen: SchiffStand[]; schwung: number[] }
export const meerStart = (L: MeerDaten): MeerStand => ({ jollen: (L.JOLLEN ?? []).map((e) => ({ x: k(e.von), v: 0, leer: 0 })), schwung: [] });
