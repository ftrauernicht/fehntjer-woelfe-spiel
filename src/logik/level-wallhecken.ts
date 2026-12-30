/**
 * IM WALLHECKENLAND - das zweite Koop-Level (ADR 0053, Plan plaene/2026-12-30-wallhecken.md).
 *
 * Strackholt auf der Geest im Sueden von Grossefehn: Weiden zwischen Wallhecken,
 * der Esch, ein Gulfhof aus rotem Klinker, am Dorfrand das Glockenhaus der
 * Barbara-Kirche. Was dort steht: wissen/2026-12-30-wallhecken-strackholt.md.
 * Nur zu zweit (LEVELTYP). Keine neue Stelle: Raeuberleiter, zwei Platten,
 * Doppelpass und Turm aus der Schleuse, mit anderen Bildern (`art`).
 *
 *   1  Am Glockenhaus (0-104)        Graben mit Buelte, Heuballen; die erste WALLHECKE
 *                                    (RAEUBERLEITER, niedrig, viel Platz), dahinter das
 *                                    Hecktor. Auf dem Wall der Bronze-Pokal, auf der
 *                                    Kuhweide eine STROHMIETE (Turm, oben Baelle).
 *   2  Auf dem Esch (104-202)        Hinauf aufs alte Ackerland (zweite Ebene), wieder
 *                                    hinunter auf die Weide; das WEIDEGATTER mit ZWEI
 *                                    PLATTEN, nah beieinander. Trecker und Heuwagen.
 *   3  Am Hof (202-356)              DOPPELPASS auf der Weide oeffnet die grosse Tuer des
 *                                    Gulfhofs; drinnen der HEUBODEN (Turm) mit dem Silber-
 *                                    Pokal. Danach der Wallheckenweg: die zweite WALLHECKE,
 *                                    die STROHMIETE am Weg (Turm, oben Baelle).
 *   4  Zum Sportplatz (356-535)      Die hohe Wallhecke mit wenig Anlauf, das BAUMHAUS in
 *                                    der alten Eiche (Gold-Pokal), das zweite Gatter mit weit
 *                                    getrennten Platten, zuletzt der lange DOPPELPASS vor
 *                                    dem Stadion.
 *
 * Regeln wie an der Schleuse: Vor jeder Stelle ein Schild und ein Rettungspunkt;
 * an keiner Stelle ein Fuchs; nichts schliesst auf einem Wolf. Wie ein Teil
 * steht: Kopf von level-probe.ts. Pokale schweben so hoch, dass allein auch der
 * hoechste Sprung sie nicht streift (Kopf allein hoechstens 5,14 Kacheln ueber dem Tritt).
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { BauEintrag, LeiterEintrag, Leveltyp, PassEintrag, PlattenEintrag, TurmEintrag } from "./koop-stellen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const LEVELTYP: Leveltyp = "zuzweit";
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 535;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 24, 13],      // Dorfrand am Glockenhaus
  [30, 98, 13],     // die erste Wallhecke, die Kuhweide dahinter
  [104, 196, 13],   // unter dem Esch, dann die Weide mit dem Gatter
  [114, 150, 11],   // der Esch: altes Ackerland, zwei Kacheln hoeher
  [202, 350, 13],   // Weide mit Fussballtor, der Gulfhof, der Hofplatz, der Wallheckenweg
  [356, 412, 13],   // die hohe Wallhecke, die alte Eiche
  [418, 456, 13],   // das zweite Gatter
  [462, 535, 13],   // der lange Doppelpass, Stadion
];

export const KANAL: Array<[von: number, bis: number]> = [
  [24, 30], [98, 104], [196, 202], [350, 356], [412, 418], [456, 462],   // Graeben an den Wallhecken
];

export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

export const LEITERN: LeiterEintrag[] = [
  { x: 60, breite: 4, hoch: 4, art: "wallhecke" },
  { x: 306, breite: 3, hoch: 4.3, art: "wallhecke" },
  { x: 367, breite: 4, hoch: 4.6, art: "wallhecke" },
];
export const PLATTEN: PlattenEintrag[] = [
  { a: 156, b: 161, sperre: 166.5, art: "gatter" },
  { a: 426, b: 432, sperre: 437.5, art: "gatter" },
];
export const PAESSE: PassEintrag[] = [
  { ball: 213, tor: 220, sperre: 225.5, art: "hof" },
  { ball: 485, tor: 496, sperre: 502 },
];
export const TUERME: TurmEintrag[] = [
  { x: 80, breite: 3, hoch: 4.4, art: "strohmiete" },
  { x: 243, breite: 4, hoch: 4.6, art: "heuboden" },
  { x: 326, breite: 3, hoch: 4.4, art: "strohmiete" },
  { x: 391, breite: 3, hoch: 4.6, art: "baumhaus" },
];

export const BAUTEN: BauEintrag[] = [
  [3, "glockenhaus"],
  [66, "weide", 96], [70, "kuh"], [74.5, "kuh"], [90, "kuh"],
  [170, "weide", 194], [176, "kuh"], [187, "kuh"],
  [226, "gulfhof", 262],
  [398, "kiebitz"], [405, "kiebitz"], [446, "kiebitz"], [510, "kiebitz"],
];

export const DINGE: TeilEintrag[] = [
  // --- Bueltes in den Graeben: ein Tritt in der Mitte.
  [26, "buelte-gross"], [100, "buelte-gross"], [198, "buelte-gross"], [352, "buelte-gross"],
  [414, "buelte-gross"], [458, "buelte-gross"],
  // --- Am Dorfrand: Heuballen zum Hinaufspringen.
  [49, "heuballen"],
  // --- Auf dem Esch: ein Stapel Heu, oben ein Ball.
  [128, "heuballen-stapel"],
  // --- Auf der Weide hinter dem Gatter: der Heuwagen, davor ein Ballen als Stufe.
  [178.5, "heuballen"], [181.3, "heuwagen"],
  // --- In der Scheune: Heuballen vor dem Heuboden.
  [232, "heuballen"], [236, "heuballen-stapel"],
];

export const SCHMUCK: TeilEintrag[] = [
  [9, "gras-hoch"], [17.7, "busch"], [21.85, "gras-hoch"], [33, "gras-hoch"], [45.4, "strauch"],
  [84, "loewenzahn"], [94, "gras-hoch"], [106, "busch"], [112, "gras-hoch"], [118.9, "klee"],
  [143, "loewenzahn"], [152.05, "gras-hoch"], [171.65, "trecker"], [193, "gras-hoch"],
  [205, "klee"], [264, "milchkanne"], [266.55, "trecker"], [286, "strauch"], [296, "gras-hoch"], [318, "loewenzahn"], [340, "gras-hoch"],
  [359, "busch"], [380, "loewenzahn"], [397, "klee"], [408, "gras-hoch"], [420, "busch"],
  [442, "loewenzahn"], [453, "gras-hoch"], [479.8, "klee"], [510, "gras-hoch"], [525.45, "busch"],
];

export const BAELLE: BallEintrag[] = [
  // Am Dorfrand.
  [5], [10], [15], [20],
  // Auf der Buelte und dahinter, auf dem Heuballen.
  [26.65], [34], [38], [45], [49.3],
  // Vor der Wallhecke, auf ihrer Krone, auf der Weide dahinter und oben auf der Strohmiete.
  [55], [62.5], [63.3], [65.9], [74], [81.3], [82.1], [86], [92],
  // Auf der Buelte, unten vor dem Esch.
  [100.65], [108],
  // Oben auf dem Esch, auf dem Heustapel.
  [117], [122], [128.4], [134], [146],
  // Vor dem Gatter und dahinter, auf dem Heuwagen.
  [153], [172.5], [183], [186], [192],
  // Auf der Buelte, vor dem Hof.
  [198.65], [207],
  // In der Scheune, auf dem Ballen, dem Stapel und oben auf dem Heuboden.
  [232.3], [236.4], [245.9], [246.5], [250],
  // Auf dem Hofplatz.
  [266], [276], [289.75],
  // Am Wallheckenweg: auf der Krone der zweiten Wallhecke, oben auf der Strohmiete.
  [302], [307.2], [308.1], [314], [319.9], [327.3], [328.1], [336], [343],
  // Vor der hohen Wallhecke und oben auf ihrer Krone.
  [361.75], [368.6], [369.6],
  // Hinter dem Wall, bei der Eiche und oben im Baumhaus.
  [378], [386], [393.7], [402],
  // Zum zweiten Gatter, dahinter.
  [439.5], [442], [458.65],
  // Vor dem langen Doppelpass, vor dem Stadion.
  [466.5], [471], [507],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber der ersten Wallhecke: Wer drauf steht, langt hinauf; vom Boden aus streift ihn kein Sprung.
  [61.6, 7.4, "bronze"],
  // Ueber dem Heuboden in der Scheune: nur mit Raeuberleiter.
  [244.6, 7.4, "silber"],
  // Ueber dem Baumhaus in der alten Eiche.
  [392.1, 7.4, "gold"],
];

export const KEILER: GegnerEintrag[] = [];
/** Wenige Fuechse, keiner zwischen einem Schild und seiner Stelle. */
export const FUECHSE: GegnerEintrag[] = [
  [40, 13, 36, 48],
  [138, 11, 133, 146],
  [188.5, 13, 186.5, 191.5],
  [282, 13, 275, 292],
  [340, 13, 335, 345],
  [445, 13, 441, 449.5],
];

export const STADION = { x: 515 };
/**
 * 62 Baelle, 6 Fuechse (24), Bronze (5), Silber (9) und Gold (14) gefunden:
 * 114 hoechstens, 52 ohne einen Ball. Gold braucht Baelle UND Pokale - und die
 * Pokale gibt es nur mit Raeuberleiter.
 */
export const GRENZEN: Grenzen = { bronze: 25, silber: 50, gold: 75, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];

/**
 * Start, vor der ersten Wallhecke, am Esch, vor dem Gatter, vor dem Hof, vor der zweiten und
 * der hohen Wallhecke, vor dem zweiten Gatter, vor dem Stadion.
 */
export const RETTUNG = [2, 52, 108, 149, 206, 299, 359, 419, 479];
