/**
 * DIE KOOP-PROBE - eine Testbuehne, kein Level der Saison (ADR 0053).
 *
 * Ein flaches Stueck Fehn mit den drei Koop-Stellen hintereinander, damit man
 * sie ausprobieren und pruefen kann: `?level=koop-probe&spieler=2`. In der
 * Levelauswahl steht sie nur mit `?buehnen`; allein startet sie nicht.
 *
 *   Raeuberleiter  Mauer 14-17, dahinter die Pforte
 *   Zwei Platten   Platten bei 26 und 31, Schleusentor bei 36
 *   Doppelpass     Ball bei 48, Tor bei 58, Schleusentor bei 64
 *
 * Wie ein Teil hier steht: Kopf von level-probe.ts.
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { LeiterEintrag, Leveltyp, PassEintrag, PlattenEintrag } from "./koop-stellen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const LEVELTYP: Leveltyp = "zuzweit";
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 96;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [[0, 96, 13]];
export const KANAL: Array<[von: number, bis: number]> = [];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

export const LEITERN: LeiterEintrag[] = [{ x: 14, breite: 3, hoch: 4.3 }];
export const PLATTEN: PlattenEintrag[] = [{ a: 26, b: 31, sperre: 36 }];
export const PAESSE: PassEintrag[] = [{ ball: 48, tor: 58, sperre: 64 }];

export const DINGE: TeilEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [[4.6, "busch"], [20.5, "gras-hoch"], [41, "strauch"], [69, "busch"], [80, "schilf"]];

export const BAELLE: BallEintrag[] = [
  [5], [8], [11], [19], [23], [39], [42], [67.2], [70], [74], [78.75], [82],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [];

export const KEILER: GegnerEintrag[] = [];
export const FUECHSE: GegnerEintrag[] = [];

export const STADION = { x: 86 };
export const GRENZEN: Grenzen = { bronze: 3, silber: 6, gold: 10, torBaelle: 4 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const RETTUNG = [2, 20, 40, 68];
