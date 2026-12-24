/**
 * AM TIMMELER MEER - das sechste Level.
 *
 * Die eine Idee ist der WIND (logik/wind.ts): Bevor eine Boee kommt, heben
 * sich die Fahnen und das braune Wasser kraeuselt sich. Im Sprung schiebt sie
 * den Wolf, von hinten weiter, von vorn kuerzer. Jeder Sprung, den man machen
 * MUSS, geht auch bei Flaute; Rueckenwind oeffnet die Verstecke oben.
 *
 * Fuenf Abschnitte (Plan plaene/2026-12-24-am-timmeler-meer.md): am
 * Hafenbecken (0-92), am Strand mit Badeinsel (92-196), uebers offene Meer
 * mit Jollen und der Landzunge am Hundestrand (196-290), an der
 * Ferienhaus-Halbinsel (290-396), zum Stadion (396-474).
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EinwegEintrag } from "./dorf.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";
import type { BootshausEintrag, FahnenEintrag, JolleEintrag, TretbootEintrag } from "./meer.ts";
import type { WindEintrag } from "./wind.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 474;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 34, 13],      // Wiese mit Hafenhaus und roter Huette
  [62, 68, 13],     // der Slip zwischen den Becken
  [92, 150, 13],    // Spielplatz und Strand
  [178, 196, 13],   // Uferweg hinter der Badeinsel
  [232, 248, 13],   // die Landzunge am Hundestrand
  [290, 312, 13], [318, 336, 13], [341, 360, 13], [366, 392, 13],   // Gaerten der Halbinsel
  [396, 420, 13], [423, 474, 13],   // Wiese und Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [34, 62], [68, 92], [150, 178], [196, 232], [248, 290], [312, 318], [336, 341], [360, 366], [392, 396], [420, 423],
];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

/**
 * Die Boeen. Die erste weht ueber der Wiese: Wer zu kurz springt, landet auf
 * Rasen. Wasser kommt erst, wenn man den Wind kennt. Am Steg zur Badeinsel
 * kommt er zum ersten Mal von vorn, ueber dem offenen Meer wechselt er, und
 * zwischen den Ferienhaeusern pfeift er kurz und oft.
 */
export const WINDE: WindEintrag[] = [
  { von: 6, bis: 34, richtung: 1 },
  { von: 66, bis: 92, richtung: 1, versatz: 1.3 },
  { von: 146, bis: 178, richtung: -1 },
  { von: 194, bis: 290, richtung: 0 },
  { von: 312, bis: 400, richtung: 1, takt: [1.6, 1, 1.4] },
];

export const EINWEG: EinwegEintrag[] = [
  // Hafenhaus und rote Huette: Auf die Huette kommt nur, wer mit der Boee springt.
  [10, 19, 10.4, "hafenhaus"], [25.5, 29, 9.8, "huette"],
  // Das Hafenbecken: Stege, dazwischen Motorboote mit Persenning.
  [34, 40, 13, "steg"], [43.5, 50, 13, "steg"], [45, 48.5, 11.2, "motorboot"], [52, 54.4, 12, "motorboot"], [56, 62, 13, "steg"],
  [68, 73, 13, "steg"], [77.5, 83, 13, "steg"], [79, 82.5, 10.6, "motorboot"], [87.5, 92, 13, "steg"],
  // Spielplatz und Strand: Kletterturm, Hochsitz der Badeaufsicht, Sauna, Kiosk.
  [103, 106, 10.4, "turm"], [103.5, 106, 7.8, "turm"], [110.5, 113, 7.6, "hochsitz"], [119, 124, 10.6, "sauna"], [134, 139, 10.4, "kiosk"],
  // Steg, Tretboot (TRETBOOTE), Badeinsel mit Sprungturm.
  [150, 157, 13, "steg"], [170.5, 174.5, 12.4, "badeinsel"], [171.8, 173.6, 10.2, "sprungturm"],
  // Anleger an Landzunge und Halbinsel: Wer zu frueh von der Jolle springt, landet auf Bohlen statt im Wasser.
  [228, 232, 13, "steg"], [286, 290, 13, "steg"],
  // Die Halbinsel: Pergola, Dach, Ruderboot im Kanal, Privatsteg.
  [291.5, 294.5, 11.2, "pergola"], [295, 304, 9.8, "dach"], [313.6, 316.4, 12.9, "ruderboot"],
  [319, 322, 11.2, "pergola"], [322.5, 331, 9.8, "dach"], [336, 338.5, 13, "steg"],
  [341.5, 344, 11.2, "pergola"], [344.5, 350, 9.8, "dach"], [361.8, 364.2, 12.9, "ruderboot"],
  [367, 369.5, 11.2, "pergola"], [370, 378, 9.8, "dach"], [382, 390, 8.8, "dach"],
  // Die Aussichtsplattform am Schilf: nur mit Rueckenwind vom letzten Dach.
  [397, 400, 8.6, "aussicht"],
];

export const TRETBOOTE: TretbootEintrag[] = [
  { von: 157.4, bis: 167.5, zeile: 12.4 },   // legt buendig an der Badeinsel an: hinuebergehen statt springen
  { von: 248.4, bis: 257, zeile: 12.4, versatz: 2 },   // legt buendig an der Jolle an
];
export const JOLLEN: JolleEintrag[] = [
  { von: 196.4, bis: 222, breit: 6, zeile: 12.4 },     // Boote legen buendig an: vom Deck auf den Anleger
  { von: 260, bis: 280, breit: 6, zeile: 12.4 },
];
export const BOOTSHAEUSER: BootshausEintrag[] = [{ von: 352, bis: 358, oben: 10.2, tuer: 11.3 }];

/** Fahnen und Wimpel zeigen den Wind ihrer Strecke; vor jeder Strecke ueber Wasser steht eine. */
export const FAHNEN: FahnenEintrag[] = [
  [7, 13, "wimpel"], [21, 13, "wimpel"], [31.5, 13, "wimpel"],
  [64, 13, "wimpel"], [80.8, 10.6, "wimpel"], [90, 13, "wimpel"],
  [147, 13, "badeflagge"], [156, 13, "wimpel"], [174, 12.4, "wimpel"],
  [194, 13, "wimpel"], [233, 13, "wimpel"], [246.5, 13, "wimpel"],
  [306, 13, "wimpel"], [320, 13, "wimpel"], [334.5, 13, "wimpel"], [357, 10.2, "wimpel"], [368, 13, "wimpel"], [380, 13, "wimpel"],
  [391, 13, "wimpel"], [399.4, 8.6, "wimpel"],
];
export const VERLEIH: readonly [x: number, zeile: number] = [152.6, 13];

export const DINGE: TeilEintrag[] = [[185, "bank"], [430, "bank"]];

export const BAELLE: BallEintrag[] = [
  // Wiese und Hafenbecken.
  [4], [8], [14, "oben"], [31], [36], [46.5, "oben"], [53], [58], [64], [70.5], [80, "oben"], [81.5, "oben"], [89.5],
  // Spielplatz, Strand, Badeinsel.
  [95], [103.3, "oben"], [105, "oben"], [116], [121.5, "oben"], [136.5, "oben"], [145], [153], [173.9],
  // Uferweg und Landzunge.
  [181], [183.7], [192], [234], [237.75], [244], [246.65],
  // Die Halbinsel; zwei liegen im Bootshaus, einer schaut heraus. Keiner liegt auf Ruderboot oder
  // Privatsteg: Dort stiesse ihn schon die Landung ins Wasser.
  [293, "oben"], [302, "oben"], [308], [320.5, "unten"], [326, "oben"], [329.5, "oben"], [334], [347, "oben"],
  [352.3, "unten"], [356.5, "unten"], [372, "oben"], [376, "oben"], [385, "oben"], [388.5, "oben"], [389.5, "unten"],
  // Zum Stadion.
  [401.75], [428],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [27, 9.5, "bronze"],      // auf der roten Huette: die erste Boee
  [111.3, 7.3, "silber"],   // auf dem Hochsitz der Badeaufsicht
  [172.2, 9.9, "bronze"],   // auf dem Sprungturm der Badeinsel
  [355, 12.7, "silber"],    // im Bootshaus
  [398, 8.3, "gold"],       // auf der Aussichtsplattform
];

// Auf der Landzunge steht kein Torwart: Wer dort vom Boot geht, tritt den ersten Ball sofort,
// und ein Keiler wuerfe ihn zurueck, bevor man richtig an Land ist.
export const KEILER: GegnerEintrag[] = [[326, 13, 323, 331.5], [432, 13, 427, 437]];
export const FUECHSE: GegnerEintrag[] = [
  [97, 13, 94, 100], [116.5, 13, 114.5, 118.5], [131, 13, 127, 134], [139.5, 13, 137.5, 141.5],
  [187, 13, 184, 191], [242, 13, 239, 245.5], [302, 13, 299, 306], [348, 13, 345, 350], [374, 13, 371, 378],
  [410, 13, 407, 414], [446, 13, 442, 449],
];

export const STADION = { x: 456 };
export const GRENZEN: Grenzen = { bronze: 30, silber: 70, gold: 124, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [[33.6, "schilf"], [92.45, "schilf"], [147.9, "schilf"], [193.9, "schilf"], [232.45, "schilf"], [291.15, "schilf"]];
export const RETTUNG = [2, 63, 93, 143, 179, 233, 291, 367.5, 404, 425];
export const OBEN = 4;
export const AUSNAHMEN: Ausnahme[] = [];
