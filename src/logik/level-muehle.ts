/**
 * IN DER MÜHLE - Koop-Level an der Galerieholländer-Mühle in Ostgroßefehn (ADR 0053, ADR 0089).
 *
 * Was dort steht: wissen/2026-12-30-muehle-ostgrossefehn.md. Plan: plaene/2026-12-30-muehle.md.
 * Nur zu zweit (LEVELTYP). Die Mühle selbst ist hoeher gezeichnet als echt, damit Galerie und
 * Flügel zum Spielen taugen; innen ist sie aufgeschnitten und steht rechts neben dem Turm.
 *
 *   1  Am Kanal (0-118)              Klappbruecke, Mehlsaecke am Kai (Bronze nur mit
 *                                    RAEUBERLEITER), die Tjalk im Kanal, zwei Fuechse.
 *   2  Galerie und Fluegel (118-157) FLUEGELBREMSE: einer steht auf der Platte und loest die
 *                                    Bremse, der andere steigt per Raeuberleiter auf den Ast
 *                                    der Weide, der Fluegel holt ihn zur Galerie (Silber).
 *                                    Der Hebel dort oeffnet die Tuer in die Muehle.
 *   3  Die Boeden (157-214)          Zwei SACKAUFZUEGE: vom Erdboden auf den Steinboden, von
 *                                    dort auf den Kappenboden. Wer oben in Korb A steigt,
 *                                    bringt den anderen in Korb B hinauf; der schiebt drueben
 *                                    den Riegel, und der erste kommt durch die Tuer nach.
 *                                    Auf dem Kappenboden Gold auf dem Balken (Raeuberleiter).
 *   4  Hinaus zum Stadion (214-460)  Ueber das Dach des Muellerhauses hinunter, DOPPELPASS,
 *                                    Graben mit Buelte, zwei Fuechse, das Stadion.
 *
 * Regeln (Plan): Vor jeder Stelle ein Schild und ein Rettungspunkt; an keiner Stelle ein
 * Fuchs; nichts schliesst auf einem Wolf, kein Korb sinkt auf einen. Wie ein Teil steht:
 * Kopf von level-probe.ts.
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { AufzugEintrag, BauEintrag, BodenEintrag, BremsEintrag, Leveltyp, PassEintrag, TuerEintrag,
  WandEintrag } from "./koop-stellen.ts";
import type { MuehlenEintrag } from "./schraegen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const LEVELTYP: Leveltyp = "zuzweit";
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 460;
/** Kappe und Kappenboden reichen weit ueber Zeile 0 hinaus. */
export const OBEN = 9;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 24, 13],      // Anlauf am Kanal, Laternen
  [32, 70, 13],     // der Kai mit den Mehlsaecken
  [88, 300, 13],    // Weide, Muehle, die Boeden, Muellerhaus, Weg hinaus
  [306, 460, 13],   // Wiesen bis zum Stadion
];

export const KANAL: Array<[von: number, bis: number]> = [
  [24, 32],         // mit Klappbruecke
  [70, 88],         // die Tjalk liegt darin
  [300, 306],       // ein Graben mit Buelte
];

export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

/** Die Muehle: Nabe hoch oben, lange Fluegel, Galerie 8,5 ueber dem Boden; sie ist selbst gezeichnet. */
export const MUEHLEN: MuehlenEintrag[] = [
  { x: 144, nabe: 1.5, laenge: 9.2, galerie: [137.5, 150.5, 4.5], traegtBis: 5, gemalt: "ostgrossefehn" },
];
/** Die Platte loest die Bremse; der Ast der Weide steht dort, wo der steigende Fluegel vorbeikommt. */
export const BREMSEN: BremsEintrag[] = [{ platte: 130, muehle: 0, ast: [149.4, 150.6, 8.25] }];

export const TUEREN: TuerEintrag[] = [
  { x: 156.5, zeile: 13, riegel: 148, riegelZeile: 4.5 },   // in die Muehle, Hebel auf der Galerie
  { x: 167.3, zeile: 7, riegel: 169.5 },                    // erster Sackaufzug, auf dem Steinboden
  { x: 191.3, zeile: 1, riegel: 193.5 },                    // zweiter Sackaufzug, auf dem Kappenboden
];
export const AUFZUEGE: AufzugEintrag[] = [
  { a: 160, b: 180, oben: 7, unten: 13 },
  { a: 184, b: 204, oben: 1, unten: 7 },
];
export const WAENDE: WandEintrag[] = [
  [156.5, 157.2, -1, 9.4],     // die Aussenwand ueber der Tuer
  [167.3, 168, 1, 3.4],        // ueber der Tuer im ersten Sackaufzug
  [191.3, 192, -5, -2.6],      // ueber der Tuer im zweiten
  [212, 212.7, 1.4, 13],       // die Wand rechts, hinaus geht es nur oben
];
export const BOEDEN: BodenEintrag[] = [
  // Erster Sackaufzug: Treppe unter dem Absatz an Korb A, drueben der Steinboden bis Korb B.
  [163.7, 167.2, 11], [162.2, 165.7, 9], [162, 167.3, 7],
  [168, 180, 7],
  // Rechts von Korb B geht der Steinboden weiter: Treppe zum zweiten Absatz an Korb A.
  [182, 206, 7],
  [187.7, 191.2, 5], [186.2, 189.7, 3], [186, 191.3, 1],
  // Der Kappenboden bis Korb B, der Balken mit dem Gold, hinaus ueber die Wand.
  [192, 204, 1],
  [197, 199, -3],
  [206, 214, 1],
  // Der First des Muellerhauses.
  [216.5, 225.5, 7.2],
];
export const BAUTEN: BauEintrag[] = [
  [6, "laterne"], [18, "laterne"], [52, "laterne"], [93, "laterne"],
  [157.2, "muehle-innen", 212.7],
  [215, "muellerhaus", 227],
  [236, "laterne"], [290, "laterne"], [344, "kiebitz"], [352, "kiebitz"], [376, "kiebitz"], [426, "kiebitz"],
];

export const PAESSE: PassEintrag[] = [{ ball: 268, tor: 279, sperre: 285 }];

export const DINGE: TeilEintrag[] = [
  // --- Am Kai: ein Stapel Mehlsaecke, darueber Bronze.
  [60, "mehlsack-stapel"], [64.6, "mehlsack"],
  // --- Die Tjalk im Kanal.
  [71.5, "tjalk"],
  // --- Im Graben eine Buelte.
  [302, "buelte-gross"],
  // --- Heu in den Wiesen.
  [366, "heuballen"], [384.45, "heuballen"],
];

export const SCHMUCK: TeilEintrag[] = [
  [3, "gras-hoch"], [12, "busch"], [21.95, "schilf"], [34, "schilf"], [46, "strauch"], [68.45, "schilfkolben"],
  [89, "schilf"], [102.9, "busch"], [113, "gras-hoch"], [228.65, "busch"], [246, "strauch"], [259, "gras-hoch"],
  [296, "schilfkolben"], [308, "schilf"], [321.2, "gras-hoch"], [338, "busch"], [360, "strauch"],
  [392, "gras-hoch"], [404.55, "birke"], [418, "busch"], [433.95, "gras-hoch"],
];

export const BAELLE: BallEintrag[] = [
  // Am Kanal und auf der Klappe.
  [5], [10], [15], [20], [26.2],
  // Am Kai, vor dem Fuchs und auf den Saecken.
  [36], [54], [57.4], [61.6], [66.8],
  // Auf der Tjalk.
  [75], [82],
  // Die Weide entlang.
  [92], [98], [108], [112], [116.05], [122],
  // An der Bremse und oben auf der Galerie.
  [125.85], [142, "oben"], [146, "oben"],
  // Erdboden der Muehle und Steinboden.
  [164], [172], [176], [172, "oben"], [177, "oben"], [196, "oben"],
  // Kappenboden und hinaus.
  [195, "oben"], [201, "oben"], [209, "oben"], [221, "oben"],
  // Zum Doppelpass.
  [232], [240], [250], [256],
  // Hinter dem Doppelpass, Graben, Wiesen.
  [292], [303], [311.8], [318], [326], [332.15], [348], [356], [366.6, "oben"], [372], [380],
  [384.6, "oben"], [398], [410], [418], [425.85], [436],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber den Mehlsaecken am Kai: wer drauf steht, kommt nur mit Raeuberleiter hinauf.
  [61.6, 5.0, "bronze"],
  // Auf der Galerie: nur wer mit dem Fluegel hinauffaehrt.
  [139.5, 4.5, "silber"],
  // Ueber dem Balken auf dem Kappenboden: nur mit Raeuberleiter.
  [198, -4.6, "gold"],
];

export const KEILER: GegnerEintrag[] = [];
/** Wenige Fuechse, keiner zwischen einem Schild und seiner Stelle, keiner in der Muehle. */
export const FUECHSE: GegnerEintrag[] = [
  [44, 13, 40, 50],
  [100, 13, 96, 106],
  [245, 13, 240, 252],
  [335, 13, 328, 342],
  [395, 13, 390, 402],
];

export const STADION = { x: 445 };
/**
 * Etwa 55 Baelle, 5 Fuechse (20), Bronze (5), Silber (9) und Gold (14): gut 100 hoechstens.
 * Gold braucht Baelle UND Pokale - und die gibt es nur gemeinsam.
 */
export const GRENZEN: Grenzen = { bronze: 25, silber: 50, gold: 80, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [{ x: 24, zeile: 12 }];
export const KAEHNE: KahnEintrag[] = [];

/** Start, hinter der Klappe, hinter der Tjalk, vor der Bremse, in der Muehle, hinaus, vor dem Doppelpass, Wiesen, vor dem Stadion. */
export const RETTUNG = [2, 34, 90, 118, 158, 230, 258, 308, 362, 412];
