/**
 * IM HAFEN - das fuenfte Level.
 *
 * Die eine Idee ist die MOEWE: Sie kommt nur, wenn man ihr den Ruecken zeigt
 * (logik/hafen.ts). Das Broetchen ist freiwillig; wer es heil abliefert,
 * bekommt einen Pokal oder einen Weg nach oben.
 *
 * Vier Abschnitte: am alten Sieltor (0-58), die Kaje vor den Giebelhaeusern
 * (58-150), Kutter an Kutter samt Fischhalle und Slip (150-336), Auslaufen
 * mit dem geschmueckten Kutter (336-424), dahinter das Stadion.
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EinwegEintrag } from "./dorf.ts";
import type { BudenEintrag, HungrigerEintrag, KranEintrag, KurreEintrag, NetzEintrag, RumpfEintrag, SchiffEintrag } from "./hafen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 474;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 48, 13],      // am Sieltor
  [58, 100, 13], [110, 150, 13],   // die Kaje
  [204, 218, 13],   // der Steg des Fischers
  [234, 336, 13],   // Fischhalle und Slip
  [424, 474, 13],   // Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [48, 58], [100, 110], [150, 204], [218, 234], [336, 424],
];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

export const EINWEG: EinwegEintrag[] = [
  // Am Sieltor.
  [25, 29.5, 10.2, "markise"], [37, 41.5, 10.2, "markise"], [44, 48.5, 7.6, "sieltor"],
  // Giebelhaeuser: unten Markisen, oben Balkone und Gauben.
  [76, 81, 10.2, "markise"], [82.5, 87, 7.5, "balkon"], [89, 93, 10.2, "markise"], [89.5, 94, 5, "gaube"], [96, 100, 2.6, "gaube"],
  [103.5, 107, 4.6, "mastkorb"],
  [112.4, 117.4, 7.4, "balkon"], [118, 122.5, 10.2, "markise"], [121, 126, 5, "gaube"], [129, 134, 2.8, "giebel"], [136, 141, 10.2, "markise"],
  // Drei Kutter nebeneinander.
  [152, 163.5, 12, "deck"], [154.5, 158.5, 9.2, "steuerhaus"],
  [170, 182, 12, "deck"], [176, 180, 9.2, "steuerhaus"], [171, 173.5, 5.6, "mastkorb"],
  [189, 201, 12, "deck"], [196, 200, 9.2, "steuerhaus"], [191, 193.5, 4, "mastkorb"],
  // Ueber den Kran des Fischers aufs Hallendach; unten der vierte Kutter.
  [220, 232, 12, "deck"], [222, 226, 9.2, "steuerhaus"], [224, 231, 4.2, "kranbahn"], [236, 248, 5.2, "hallendach"],
  // Zum aufgeslippten Kutter.
  [264, 270, 10.3, "lastwagen"],
  [277, 279.5, 5.3, "mastkorb"], [290, 294.5, 5.2, "steuerhaus"], [291, 294, 10.5, "koje"],
  [318, 323, 10.2, "markise"],
  // Am Fahrwasser: Was das Schiff passiert.
  [352, 355.5, 11.4, "ponton"], [362, 370, 8.6, "deck"], [373, 376.5, 5.8, "mastkorb"], [384, 388.5, 11.5, "ponton"],
];

export const KURREN: KurreEintrag[] = [
  { x: 165, tief: 11.8, hoch: 6.4 }, { x: 184, tief: 11.8, hoch: 4.8, versatz: 2 },
  { x: 394, tief: 10.8, hoch: 5.4 },
];
export const KRAENE: KranEintrag[] = [
  { weg: [[211.5, 11.7], [211.5, 4.2], [217, 4.2]], wartetAuf: 1 },
  { weg: [[251, 11.7], [251, 6.4], [259, 6.4]] },
];
export const RUEMPFE: RumpfEintrag[] = [{ von: 274, bis: 296, oben: 8, luke: [283, 286] }];
export const NETZE: NetzEintrag[] = [{ x: 289.2, zeile: 7.4, netz: [280.5, 4.4], pokal: 3 }];
export const SCHIFFE: SchiffEintrag[] = [{ von: 337, bis: 407, breit: 16,
  boeden: [[0, 12, "korso-rumpf"], [2, 9.2, "korso-haus"], [3, 6.3, "korso-ausguck"], [11, 10.4, "korso-kiste"]] }];

export const BUDEN: BudenEintrag[] = [[16, 10], [70, 10], [145, 10], [329, 10]];
export const HUNGRIGE: HungrigerEintrag[] = [
  { x: 113.5, zeile: 13, art: "katze", pokal: 0 },
  { x: 208, zeile: 13, art: "fischer" },            // laesst danach den Kran laufen
  { x: 385.4, zeile: 11.5, art: "seehund", pokal: 4 },
];

export const DINGE: TeilEintrag[] = [
  [50, "dalben"], [53, "pfahl"], [55.6, "dalben"],
  [82.6, "fischkisten", "unten"], [102, "dalben"], [104.6, "pfahl"], [107.2, "dalben"], [128.5, "fischkisten", "unten"],
  [186, "pfahl"], [242, "fischkisten", "unten"], [304, "fischkisten"],
  [349, "dalben"], [358, "pfahl"],
];

export const BAELLE: BallEintrag[] = [
  // Sieltor.
  [7], [20.5], [27, "oben"], [34], [39, "oben"], [46, "oben"], [53.1],
  // Kaje, unten und oben.
  [62], [73.4], [78, "oben"], [84.3, "oben"], [86.35, "unten"], [91, "oben"], [97.5, "oben"], [104.8, "oben"], [104.65, "unten"],
  [114, "oben"], [115.75, "unten"], [120, "oben"], [123.5, "oben"], [130.5, "oben"], [138, "oben"], [142],
  // Kutter an Kutter.
  [156, "oben"], [161.5], [172, "oben"], [174.5], [178, "oben"], [192, "oben"], [194.5], [206],
  // Kranbahn und Hallendach: nur ueber den Fischer.
  [227, "oben"], [239, "oben"], [243, "oben"],
  [229], [245, "unten"], [260.25], [267, "oben"],
  // Auf und im aufgeslippten Kutter.
  [277.9, "oben"], [287], [292, "oben"], [277, "unten"], [288, "unten"],
  [301.2], [320, "oben"], [326],
  // Fahrwasser; drei fahren mit.
  [341.3, "oben"], [349.8, "oben"], [352.75], [364], [374.3],
  [427],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [116.8, 12.8, "bronze"],     // die Katze gibt ihn her
  [132.5, 2.5, "silber"],      // auf dem hoechsten Giebel
  [246, 4.9, "silber"],        // am Ende des Hallendachs
  [279.5, 7.7, "bronze"],      // aus dem vollen Netz
  [387.2, 11.2, "gold"],       // beim Seehund
];

export const KEILER: GegnerEintrag[] = [[133.5, 13, 131.5, 136], [309, 13, 305.5, 316], [443, 13, 437, 449]];
export const FUECHSE: GegnerEintrag[] = [
  [33, 13, 30, 36], [66, 13, 60, 69], [95, 13, 88, 99], [120, 13, 117, 126],
  [214, 13, 209.5, 217], [239, 13, 236, 241.5], [256, 13, 250, 262], [281, 13, 278, 290], [324, 13, 318, 327],
  [431, 13, 428, 435],
];

export const STADION = { x: 456 };
export const GRENZEN: Grenzen = { bronze: 32, silber: 72, gold: 126, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [];
export const RETTUNG = [2, 59.5, 111.2, 147.5, 205, 235, 271.5, 298, 332, 425.5];
export const OBEN = 5;
export const AUSNAHMEN: Ausnahme[] = [];
