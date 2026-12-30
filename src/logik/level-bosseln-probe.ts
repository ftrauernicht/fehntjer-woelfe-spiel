/**
 * DIE BOSSEL-PROBE - eine Testbuehne, kein Level der Saison (ADR 0090).
 *
 * Die beiden neuen Dinge aus Level 7 einzeln hintereinander, auf flachem
 * Boden ohne Gegner und ohne Wasser: `?level=bosseln-probe`. In der
 * Levelauswahl steht sie nur mit `?buehnen`.
 *
 *   Eis allein        8-20: anlaufen, loslassen, rutschen
 *   Eis und Steg      28-40: geduckt unter dem Steg durchschlittern
 *   Kloot allein      Werfer bei 64, die Kloot rollt bis 46
 *   Kloot auf Eis     Werfer bei 92, die Kloot rollt ueber das Eis 78-86 bis 72
 *
 * Wie ein Teil hier steht: Kopf von level-probe.ts.
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EisEintrag, KlootEintrag } from "./bosseln.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 120;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [[0, 120, 13]];
export const KANAL: Array<[von: number, bis: number]> = [];
/** Der Steg ueber dem zweiten Eis: stehend nicht durch, geduckt schon. */
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [[33, 38, 11.3]];

export const EIS: EisEintrag[] = [[8, 20], [28, 40], [78, 86]];
export const KLOOTS: KlootEintrag[] = [
  { wurf: 64, bis: 46, takt: 7 },
  { wurf: 92, bis: 72, takt: 7.5, versatz: 2 },
];

export const DINGE: TeilEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [];

export const BAELLE: BallEintrag[] = [[4], [23], [43], [44.5], [68.5], [96], [99.2], [102]];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [];

export const KEILER: GegnerEintrag[] = [];
export const FUECHSE: GegnerEintrag[] = [];

export const STADION = { x: 108 };
export const GRENZEN: Grenzen = { bronze: 2, silber: 4, gold: 7, torBaelle: 2 };
export const BOLLERWAGEN = 104;

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const RETTUNG = [2, 25, 45, 70];
export const OBEN = 4;
