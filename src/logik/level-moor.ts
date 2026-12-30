/**
 * IM MOOR - das achte Level.
 *
 * Das Ewige Meer bei Eversmeer, der groesste Hochmoorsee Deutschlands, mit
 * dem Bohlenweg durchs Hochmoor und der Aussichtsplattform am Ufer. Davor der
 * Moorrand mit Birken und Torfstapeln, wie er aussah, als hier noch von Hand
 * Torf gestochen wurde. Die eine Idee heisst BODEN, DER NACHGIBT
 * (logik/moor.ts, ADR 0093):
 *
 *   Soden   Torfmoos-Polster im Moorwasser sinken langsam ein, solange man
 *           darauf steht, und tauchen wieder auf, wenn man herunter ist. Wer
 *           weiterlaeuft, kommt trocken hinueber; wer stehen bleibt, bekommt
 *           nach 2,5 s nasse Pfoten - wie bei jedem Sturz ins Wasser.
 *   Lore    Wo das Moor zu breit zum Springen ist, faehrt die Lore der
 *           Moorbahn hinueber. Sie wartet, bis einer aufsteigt.
 *
 * Fuenf Abschnitte (Plan plaene/2026-12-30-moor.md): am Moorrand (0-96), der
 * Bohlenweg mit den Soden (96-200), die Moorbahn (200-300), am Ufer des Ewigen
 * Meers mit der Aussichtsplattform (300-400), hinaus zum Stadion (400-460).
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EinwegEintrag } from "./dorf.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";
import type { LorenEintrag, SodenEintrag } from "./moor.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 460;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 30, 13],      // Start am Moorrand: Birken und die ersten Torfstapel
  [35, 60, 13],     // hinter dem ersten Graben mit der Lehr-Sode
  [68, 96, 13],     // der alte Torfstich
  [78, 90, 11],     // die Torfbank, an der gestochen wurde
  [118, 132, 13],   // eine trockene Bult im Moor
  [160, 178, 13],   // die zweite Bult mit dem Beobachtungsstand
  [200, 222, 13],   // die Verladestelle der Moorbahn
  [236, 262, 13],   // zwischen den beiden Moorbahnen
  [244, 256, 11],   // noch eine Torfbank
  [280, 300, 13],   // hinter der zweiten Moorbahn
  [310, 345, 13],   // am Ufer des Ewigen Meers: die Aussichtsplattform
  [372, 400, 13],   // Schilf am Ufer
  [406, 460, 13],   // hinaus zum Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [30, 35], [60, 68], [96, 118], [132, 160], [178, 200], [222, 236], [262, 280], [300, 310], [345, 372], [400, 406],
];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

/**
 * DIE SODEN, jede zwei Kacheln breit, mit einer Kachel bis anderthalb Luecke:
 * Ein Wolf, der weiterlaeuft, huepft von einer zur naechsten. Erst eine allein
 * in einem Graben, den man auch ueberspringen kann (30-35), dann zwei, dann
 * Reihen zwischen Stuecken des Bohlenwegs, zuletzt die lange Reihe am Ufer.
 * Vor jeder Reihe steht ein Rettungspunkt an Land (werkzeug/moor-pruefen.mjs).
 */
export const SODEN: SodenEintrag[] = [
  [31.5],
  [61.5], [64.5],
  [105.5], [108.5],
  [139.5], [142.5], [153.5], [156.5],
  [182.5], [185.5], [188.5], [191.5], [194.5],
  [301.5], [304.5], [307.5],
  [349.5], [352.5], [355.5], [363], [366], [369],
  [402],
];

/** DIE MOORBAHN: zwei weiche Stellen, zu breit zum Springen. Die Lore steht am linken Ufer bereit. */
export const LOREN: LorenEintrag[] = [
  { von: 222, bis: 236 - 3.2 },
  { von: 262, bis: 280 - 3.2 },
];

export const EINWEG: EinwegEintrag[] = [
  // Der Bohlenweg: Bretter auf Pfaehlen, buendig mit dem Ufer. Wo er fehlt, liegen Soden.
  [96, 104, 13, "bohlenweg"], [112, 118, 13, "bohlenweg"],
  [132, 138, 13, "bohlenweg"], [146, 152, 13, "bohlenweg"],
  [178, 181, 13, "bohlenweg"], [197.5, 200, 13, "bohlenweg"],
  // Auf der zweiten Bult ein Beobachtungsstand fuer die Kraniche.
  [166, 170, 10.4, "hochsitz"],
  // Am Ewigen Meer: Treppe, Aussichtsplattform, und oben auf dem Dach das Gold.
  [319, 322, 11.4, "treppe"], [322, 334, 9.6, "plattform"], [326, 330, 7, "dach"],
  // Der Bohlenweg am Ufer, mit einem Stueck in der Mitte zum Verschnaufen.
  [345, 348, 13, "bohlenweg"], [358.5, 361.5, 13, "bohlenweg"],
];

/** Torfstapel: Soden, zum Trocknen aufgesetzt. Man steigt hinauf. */
export const DINGE: TeilEintrag[] = [
  [12, "torf-1"], [20, "torf-3"],
  [44, "torf-2"],
  [84, "torf-1"],
  [202.85, "torf-2"], [210, "torf-3"],
  [249, "torf-2"],
  [283.3, "torf-1"],
  [418, "torf-2"], [423, "torf-3"],
];

export const BAELLE: BallEintrag[] = [
  // Am Moorrand.
  [4], [13.2], [17.25], [21], [27], [38], [40.8], [45.4], [55],
  // Der alte Torfstich und die Torfbank.
  [73.8], [84.6], [88.6], [93],
  // Der Bohlenweg mit den Soden.
  [99], [102], [114], [116.5], [129.5], [134.5], [148], [150.5], [167, "oben"], [167.6, "unten"], [179.3], [198.3],
  // Die Moorbahn.
  [204.4], [212.5], [219], [239], [241.8], [246.5], [251.5], [254.6], [259], [284.7], [288], [295],
  // Am Ewigen Meer.
  [312], [317], [320.2, "oben"], [324.5, "oben"], [324.5, "unten"], [331.5, "oben"], [337.5], [346.2], [359.6], [376], [396],
  // Hinaus zum Stadion.
  [410], [419.6], [424.9], [438],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [86.3, 9.7, "bronze"],    // auf dem Torfstapel an der Torfbank
  [168.4, 10.1, "silber"],  // auf dem Beobachtungsstand
  [251.2, 8.7, "silber"],   // auf dem Torfstapel auf der zweiten Torfbank
  [330, 12.7, "bronze"],    // unter der Aussichtsplattform
  [327.6, 6.7, "gold"],     // auf dem Dach der Aussichtsplattform
];

export const KEILER: GegnerEintrag[] = [[388, 13, 383, 394], [432, 13, 428, 438]];
export const FUECHSE: GegnerEintrag[] = [
  [53, 13, 50, 56], [76, 13, 74, 77.5], [127, 13, 124, 129.5], [172, 13, 167, 175.5],
  [217, 13, 215, 219.5], [293, 13, 289, 297], [328, 13, 324, 333], [414, 13, 412, 417.5],
];

export const STADION = { x: 444 };
export const GRENZEN: Grenzen = { bronze: 30, silber: 70, gold: 124, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [
  [5.1, "birke"], [26.5, "wollgras"], [39.5, "heide"], [57.5, "wollgras"], [91.5, "birke"],
  [119, "heide"], [127, "wollgras"], [160.6, "wollgras"], [175.5, "birke"],
  [201, "heide"], [237, "wollgras"], [259.5, "heide"], [281, "wollgras"],
  [342.5, "heide"], [372.5, "schilf"], [384.5, "wollgras"], [398, "birke"], [407, "heide"], [440.5, "wollgras"],
];
export const RETTUNG = [2, 37, 70, 120, 162, 203, 238, 282, 312, 342, 374, 408];
export const OBEN = 4;
export const AUSNAHMEN: Ausnahme[] = [];
