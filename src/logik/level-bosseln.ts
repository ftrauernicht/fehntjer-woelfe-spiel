/**
 * BOSSELN IM WINTER - das siebte Level.
 *
 * Eine Klinkerstrasse am Fehnkanal in Grossefehn, an einem klaren
 * Wintertag: Raureif auf den Wiesen, der Kanal friert vom Ufer her zu, und
 * auf der Strasse ist eine Boesselgruppe unterwegs. Die eine Idee heisst
 * GLATT UND RUND (logik/bosseln.ts, ADR 0090):
 *
 *   glatt   Auf vereisten Stellen kommt der Wolf langsamer in Fahrt und
 *           rutscht weiter, wenn er loslaesst. Eis liegt nie direkt vor
 *           Wasser: Wer ausrutscht, rutscht auf festen Boden.
 *   rund    Die Boessler werfen ihre Kugel dem Wolf entgegen. Man sieht
 *           den Werfer ausholen und springt drueber. Wen sie erwischt, den
 *           stoesst sie zurueck; keine Karte, kein Punkt weg.
 *
 * Fuenf Abschnitte (Plan plaene/2026-12-30-bosseln.md): am Fehnkanal (0-100),
 * die Boessler kommen (100-205), Glatteis am Steg (205-300), ueber Dach und
 * Scheune (300-400), zum Bollerwagen und ins Stadion (400-460).
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EisEintrag, WurfEintrag } from "./bosseln.ts";
import type { EinwegEintrag, QuerungEintrag } from "./dorf.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 460;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 40, 13],      // Start am Fehnhaus, die erste glatte Stelle
  [44, 70, 13],     // hinter der ersten Wieke
  [78, 100, 13],    // hinter der Klappbruecke
  [100, 160, 13],   // die lange Strasse: hier kommen die Boessler
  [165, 205, 13],   // zweite Bahn, Baelle zwischen den Wuerfen
  [209, 260, 13],   // Glatteis unter dem Steg, dann Kugel auf Eis
  [264, 300, 13],   // Hof mit Unterstand
  [305, 351, 13],   // Dach und Scheune
  [355, 400, 13],   // das letzte Eis mit Kugel
  [404, 460, 13],   // Bollerwagen und Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [40, 44], [70, 78], [160, 165], [205, 209], [260, 264], [300, 305], [351, 355], [400, 404],
];
/**
 * Unterkante 11,3: geduckt durch, stehend nicht. Der erste Steg liegt mitten
 * auf dem Glatteis - wer geduckt hineinschlittert, rutscht durch. Der zweite
 * ist das Vordach des Unterstands, unter dem Bronze liegt.
 */
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [
  [221, 226, 11.3],
  [289, 294, 11.3],
];

/**
 * DAS EIS. Erst allein auf freier Strecke, dann unter dem Steg, dann mit der
 * Kugel. Jede Stelle endet mindestens fuenf Kacheln vor dem Wasser (der
 * Rutschweg aus vollem Lauf ist knapp vier), das prueft werkzeug/bosseln-pruefen.mjs.
 */
export const EIS: EisEintrag[] = [
  [20, 30], [50, 58],
  [214, 232],
  [238, 252],
  [310, 318],
  [362, 380],
];

/**
 * DIE WUERFE. Jede Bahn liegt auf freier Strasse: kein Wasser, kein Fuchs.
 * Die erste und die dritte haben Daecher daneben - wer oben geht, laesst die
 * Kugel unter sich durchrollen.
 */
export const WUERFE: WurfEintrag[] = [
  { wurf: 138, bis: 118, takt: 7.5 },
  { wurf: 194, bis: 174, takt: 7.5, versatz: 2.5 },
  { wurf: 256, bis: 236, takt: 7.5, versatz: 1 },
  { wurf: 346, bis: 328, takt: 7, versatz: 4 },
  { wurf: 392, bis: 372, takt: 7.5, versatz: 3 },
];
export const BOLLERWAGEN = 426;

/**
 * DAS AUTO. Hinter dem Werfer der zweiten Bahn quert eine Nebenstrasse, und
 * dort kommt alle elf Sekunden ein Auto aus der Tiefe - Regeln wie im Dorf
 * (ADR 0039): Wer am Zebrastreifen wartet, fuer den haelt es. Solange es kommt
 * oder haelt, geht der Werfer an den Rand und wirft nicht (ADR 0090). Die
 * Kugel rollt von der Strasse weg, nie hinueber; und wer am Bordstein
 * wartet, steht hinter dem Abwurf, wo keine Kugel hinkommt.
 */
export const QUERUNGEN: QuerungEintrag[] = [{ x: 197.8, takt: 11, versatz: 4 }];

export const EINWEG: EinwegEintrag[] = [
  // Das erste Fehnhaus am Start und das zweite hinter der Wieke: auf dem First steht man.
  [7, 15, 10.4, "fehnhaus"], [60, 68, 10.4, "fehnhaus"], [62.5, 65.5, 7.8, "schornstein"],
  // An der langen Strasse: zwei Haeuser und die Scheune, oben ueber die Kugel hinweg.
  [112, 120, 10.4, "fehnhaus"], [123, 131, 10.4, "fehnhaus"], [134, 144, 7.8, "scheune"],
  // Hinter der zweiten Bahn: ein Gartenhaus.
  [178, 184, 10.6, "gartenhaus"],
  // Glatteis: neben der Kugel ein Holzstapel unter dem Dach.
  [242, 247, 10.4, "holzstapel"],
  // Der Hof: Fehnhaus, dann der Unterstand (NIEDRIG).
  [268, 276, 10.4, "fehnhaus"], [279, 286, 10.4, "fehnhaus"],
  // Dach und Scheune: hinauf in Stufen, oben Gold.
  [320, 328, 10.4, "fehnhaus"], [330, 340, 7.8, "scheune"], [336, 340, 5.2, "taubenschlag"],
  // Am Bollerwagen: der Anhaenger mit dem Teetisch.
  [411, 415, 11.4, "kiste"],
];

export const DINGE: TeilEintrag[] = [];

export const BAELLE: BallEintrag[] = [
  // Am Fehnkanal.
  [4], [9, "oben"], [12, "oben"], [17.2], [36], [47], [61, "oben"], [66, "oben"], [63.6, "oben"], [82], [86], [94], [97],
  // Die Boessler kommen: unten zwischen den Wuerfen, oben auf den Daechern.
  [104], [108], [114, "oben"], [117.5, "oben"], [125, "oben"], [128.5, "oben"], [137, "oben"], [141, "oben"], [151], [155],
  [168], [170.8], [178.5, "oben"], [182, "oben"], [190.5], [195.6],
  // Glatteis: unter dem Steg, auf dem Steg, am Holzstapel.
  [211], [218.5], [222.5, "unten"], [234], [243.5, "oben"], [255],
  // Der Hof und der Unterstand.
  [266], [270, "oben"], [274, "oben"], [281, "oben"], [290.3, "unten"], [297],
  // Dach und Scheune.
  [307], [321.5, "oben"], [325, "oben"], [332, "oben"], [341.5], [346.5],
  // Das letzte Eis und der Bollerwagen.
  [358], [386], [407], [412, "oben"], [418],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [63.4, 7.5, "bronze"],    // auf dem Schornstein des zweiten Fehnhauses
  [141.5, 7.5, "silber"],   // auf der Scheune an der Boesselstrasse
  [292, 12.7, "bronze"],    // unter dem Vordach des Unterstands
  [244, 10.1, "silber"],    // auf dem Holzstapel neben der Kugel auf Eis
  [337.6, 4.9, "gold"],     // auf dem Taubenschlag der Scheune
];

export const KEILER: GegnerEintrag[] = [[281, 13, 277, 286], [436, 13, 431, 439]];
export const FUECHSE: GegnerEintrag[] = [
  [36, 13, 32, 38.5], [88, 13, 84, 96], [105, 13, 102, 110], [151, 13, 147, 157], [169.5, 13, 168, 172.5],
  [271, 13, 268, 274], [358.5, 13, 357.5, 361], [416, 13, 412, 422],
];

export const STADION = { x: 444 };
export const GRENZEN: Grenzen = { bronze: 30, silber: 70, gold: 124, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [{ x: 70, zeile: 12 }];
export const KAEHNE: KahnEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [
  [44.4, "schilf"], [165.4, "schilf"], [209.4, "schilf"],
  [264.4, "schilf"], [305.4, "schilf"], [355.4, "schilf"], [404.4, "schilf"],
];
export const RETTUNG = [2, 45, 80, 101, 166, 210, 233, 265, 306, 319, 356, 405];
export const OBEN = 4;
export const AUSNAHMEN: Ausnahme[] = [];
