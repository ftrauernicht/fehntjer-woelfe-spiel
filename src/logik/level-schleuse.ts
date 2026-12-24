/**
 * AN DER SCHLEUSE - das erste Koop-Level (ADR 0053, Plan plaene/2026-12-24-koop-level.md).
 *
 * Westgrossefehn: am Grossefehnkanal entlang, durch die Schleuse, am Museum
 * vorbei und hinaus in die Wiesen am Fehntjer Tief. Was dort steht:
 * wissen/2026-12-24-schleuse-westgrossefehn.md. Nur zu zweit (LEVELTYP).
 *
 *   1  Am Kanal entlang (0-112)      Klappbruecke ueber die Wieke; am Haus des
 *                                    Schleusenwaerters die Gartenmauer: RAEUBERLEITER,
 *                                    dahinter die Pforte. Auf der Mauer ein Pokal.
 *   2  Die Schleuse (112-200)        Hinauf aufs obere Ufer, ZWEI PLATTEN oeffnen das
 *                                    obere Tor, die KAMMER faehrt mit beiden hinunter
 *                                    ("Alle an Bord!"), unten geht das Tor auf. Dahinter
 *                                    die weisse Klappbruecke.
 *   3  Am Museum (200-300)           Ueber das Torfschiff im Hafenbecken; DOPPELPASS vor
 *                                    dem gruenen Scheunentor, drinnen das Museum. Unterm
 *                                    Dach ein Pokal, nur mit Raeuberleiter.
 *   4  Ans Fehntjer Tief (300-470)   Graeben mit Bueltes, Kiebitze. Der Aussichtsturm
 *                                    (RAEUBERLEITER, Pokal oben), das Siel (ZWEI PLATTEN),
 *                                    zuletzt ein laengerer DOPPELPASS vor dem Stadion.
 *
 * Regeln (Plan): Vor jeder Stelle ein Schild und ein Rettungspunkt; an keiner
 * Stelle ein Fuchs; nichts schliesst auf einem Wolf. Wie ein Teil steht: Kopf
 * von level-probe.ts. Pokale schweben so hoch, dass allein auch der hoechste
 * Sprung sie nicht streift (Kopf allein hoechstens 5 Kacheln ueber dem Tritt).
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { BauEintrag, KammerEintrag, LeiterEintrag, Leveltyp, PassEintrag, PlattenEintrag, TurmEintrag } from "./koop-stellen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const LEVELTYP: Leveltyp = "zuzweit";
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 470;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 26, 13],      // Anlauf am Kanal, Laternen
  [34, 74, 13],     // hinter der Wieke: Fuchs, dann die Gartenmauer
  [80, 152, 13],    // Garten, Weg zur Schleuse, die Kammer, unteres Ufer
  [160, 200, 13],   // hinter Klappbruecke III
  [118, 135, 10],   // das obere Ufer der Schleuse: Platten, oberes Tor bei 135
  [218, 300, 13],   // Doppelpass, Museum, Weg hinaus
  [306, 340, 13],   // Wiesen mit Kiebitzen, Aussichtsturm
  [345, 400, 13],   // das Siel mit zwei Platten
  [406, 470, 13],   // der lange Doppelpass, Stadion
];
// Unter der Kammer (135-147) liegt Land auf Zeile 13: Dort setzt der Kammerboden unten auf.

export const KANAL: Array<[von: number, bis: number]> = [
  [26, 34],         // die Wieke, mit Klappbruecke
  [74, 80],         // ein Graben hinter dem Garten
  [152, 160],       // Klappbruecke III, gleich unterhalb der Schleuse
  [200, 218],       // das Hafenbecken am Museum, mit dem Torfschiff
  [300, 306], [340, 345], [400, 406],   // Graeben in den Wiesen, mit Holzstegen
];

export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

export const LEITERN: LeiterEintrag[] = [{ x: 64, breite: 3, hoch: 4.3 }];
export const KAMMERN: KammerEintrag[] = [{ platten: [123, 128], von: 135, bis: 147, oben: 10, unten: 13 }];
export const PLATTEN: PlattenEintrag[] = [{ a: 354.5, b: 359.5, sperre: 365.5 }];
export const PAESSE: PassEintrag[] = [
  { ball: 226.5, tor: 233.5, sperre: 238.5, art: "scheune" },
  { ball: 415, tor: 426, sperre: 432 },
];
export const TUERME: TurmEintrag[] = [{ x: 326, breite: 3, hoch: 4.6 }];

export const BAUTEN: BauEintrag[] = [
  [7, "laterne"], [19, "laterne"], [56, "laterne"],
  [69, "verlaatshus"],
  [104, "laterne"], [150, "laterne"], [190, "laterne"],
  [237.5, "museum", 262],
  [311, "kiebitz"], [319, "kiebitz"], [334, "kiebitz"], [374, "kiebitz"], [381, "kiebitz"], [440, "kiebitz"],
];

export const DINGE: TeilEintrag[] = [
  // --- Hinter dem Garten: eine grosse Buelte im Graben.
  [76, "buelte-gross"],
  // --- Hinauf aufs obere Ufer: eine Stufe Torf, dann die Kante.
  [113.6, "torf-2"],
  // --- Das Torfschiff im Hafenbecken.
  [201.5, "tjalk"],
  // --- Im Museum: ein Torfstapel.
  [240.5, "torf-2"],
  // --- Bueltes in den Graeben: ein Tritt in der Mitte.
  [302, "buelte-gross"], [341.5, "buelte-gross"], [402, "buelte-gross"],
  // --- Heu in den Wiesen, weit weg vom Turm.
  [367.5, "heuballen"], [390, "heuballen-stapel"],
];

export const SCHMUCK: TeilEintrag[] = [
  [3, "gras-hoch"], [12, "busch"], [23.5, "schilf"], [36, "schilf"], [48, "strauch"],
  [83, "busch"], [95.15, "gras-hoch"], [110, "strauch"], [161, "schilfkolben"], [167.4, "busch"],
  [183, "gras-hoch"], [196, "schilf"], [219, "schilf"], [266, "birke"], [284, "strauch"],
  [297, "schilfkolben"], [308, "gras-hoch"], [330.5, "schilf"], [347, "schilfkolben"],
  [378, "gras-hoch"], [396, "schilf"], [408, "schilfkolben"], [436, "gras-hoch"], [446, "busch"],
];

export const BAELLE: BallEintrag[] = [
  // Am Kanal.
  [5], [10], [15], [21],
  // Auf der Klappe.
  [28.2],
  // Hinter der Wieke, vor dem Fuchs und an der Mauer.
  [38], [42], [55], [59],
  // Im Garten und auf der Buelte.
  [70], [76.65],
  // Auf dem Weg zur Schleuse.
  [85], [90], [99], [108.1],
  // Oben auf dem Ufer.
  [119.5], [133],
  // Unten hinter der Schleuse und hinter der Klappbruecke.
  [150], [163], [170], [180], [188.1],
  // Auf dem Torfschiff.
  [205], [212],
  // Im Museum, auf dem Torfstapel und daneben.
  [242.4], [247.1], [252],
  // Hinaus.
  [268], [276.3], [292],
  // In den Wiesen.
  [310], [316], [322], [336], [349],
  // Hinter dem Siel.
  [369], [376], [384], [394],
  // Vor dem Stadion.
  [409], [436], [441.9],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber der Gartenmauer: Wer drauf steht, langt hinauf; vom Boden aus streift ihn kein Sprung.
  [65.1, 7.4, "bronze"],
  // Unterm Dach des Museums, ueber dem Torfstapel: nur mit Raeuberleiter.
  [256, 7.2, "silber"],
  // Ueber dem Aussichtsturm.
  [327.1, 7.4, "gold"],
];

export const KEILER: GegnerEintrag[] = [];
/** Wenige Fuechse, keiner zwischen einem Schild und seiner Stelle. */
export const FUECHSE: GegnerEintrag[] = [
  [46, 13, 43, 51],
  [93, 13, 89, 98],
  [176, 13, 172, 183],
  [281, 13, 274, 290],
  [386, 13, 381, 392],
];

export const STADION = { x: 452 };
/**
 * 42 Baelle, 5 Fuechse (20), Bronze (5), Silber (9) und Gold (14) gefunden:
 * 90 hoechstens, 48 ohne einen Ball. Gold braucht also Baelle UND Pokale -
 * und die Pokale gibt es nur mit Raeuberleiter.
 */
export const GRENZEN: Grenzen = { bronze: 25, silber: 50, gold: 75, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [{ x: 26, zeile: 12 }, { x: 152, zeile: 12, versatz: 3 }];
export const KAEHNE: KahnEintrag[] = [];

/** Start, vor der Mauer, vor der Schleuse, hinter ihr, vor dem Museum, vor dem Turm, vor dem Siel, vor dem Stadion. */
export const RETTUNG = [2, 54, 107, 149, 220, 308, 348, 408];
