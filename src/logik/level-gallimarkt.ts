/**
 * AUF DEM GALLIMARKT - das vierte Level.
 *
 * Die eine Idee sind die FAHRGESCHAEFTE: Sie laufen im Takt, und man steigt
 * ein, wo man wirklich einsteigt (logik/markt.ts). Dazu vergeht ein ganzer
 * Markttag, vom Morgendunst bis zum Feuerwerk.
 *
 * Vier Abschnitte: Viehmarkt auf der Nesse (0-70), Rathaus und Waage (70-140),
 * Grosse Bleiche (140-366), Hafen (366-424), dahinter das Stadion.
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EinwegEintrag, FahrtEintrag } from "./dorf.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";
import type { BahnEintrag, DosenEintrag, DunkelEintrag, MauerEintrag, RadEintrag, ScooterEintrag, WaageEintrag } from "./markt.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 468;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 62, 13],      // Viehmarkt
  [72, 130, 13],    // Waage und Rathaus
  [138, 366, 13],   // Grosse Bleiche
  [389, 399, 13],   // Steg im Hafen
  [424, 468, 13],   // Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [62, 72],
  [130, 138],       // unter der Rathausbruecke
  [366, 389], [399, 424],
];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

// --- Nesse: vom Heuwagen auf die Viehwagen ------------------------------------
export const ANHAENGER: FahrtEintrag[] = [{ von: 34, bis: 46 }];
export const EINWEG: EinwegEintrag[] = [
  [17.6, 24, 10.2, "viehwagen"],
  [50, 57, 7.4, "viehwagen"],          // nur vom Heuwagen aus
  // Von der Waage aufs Dach, dann ueber den Balkon auf den Rathausturm.
  [97.5, 104, 5.6, "waagedach"], [107.5, 114, 7.4, "balkon"], [115.5, 120, 4.9, "turm"], [122, 128, 7.6, "rathausdach"],
  // Ueber dem Autoscooter.
  [170.5, 175.5, 8.8, "scooterdach"], [179, 184, 6.3, "scooterdach"], [187.5, 195, 5.2, "scooterdach"],
  // Budendaecher hinter dem Riesenrad: der obere Weg ueber die Bleiche.
  [231, 237, 3.4, "bude"], [240, 245, 5.4, "bude"], [248, 254, 3.8, "bude"], [258.5, 265.6, 5.9, "bude"],
  // Geisterbahn: Kasse, Dach. Vorn ist zu.
  [265.4, 269.4, 10.3, "kartenhaus"], [271, 296, 7.5, "geisterbahn"],
  // Aussicht ueber der Wildwasserbahn.
  [323.5, 331, 0.9, "aussicht"],
];
// Vorn ist zu - bis auf den Notausgang unten: Wer drin ist, kommt geduckt wieder heraus.
export const MAUERN: MauerEintrag[] = [[271, 272, 7.5, 11.3]];
export const DUNKEL: DunkelEintrag[] = [[272, 296, 7.5]];

// --- Waage, Dosen, Fahrgeschaefte ------------------------------------------------
export const WAAGEN: WaageEintrag[] = [{ schale: [84, 87], platte: [91.5, 94.5], braucht: 2, hub: 3.45 }];
export const DOSEN: DosenEintrag[] = [{ von: 151.5, bis: 153.5, pokal: 1 }];
export const SCOOTER: ScooterEintrag[] = [
  { von: 161, bis: 167 }, { von: 169.5, bis: 175.5, versatz: 1.304 },
  { von: 178, bis: 184 }, { von: 186.5, bis: 192.5, versatz: 1.304 },
];
export const RAEDER: RadEintrag[] = [{ x: 221, nabe: 5.6, radius: 6, gondeln: 8 }];
export const BAHNEN: BahnEintrag[] = [{
  weg: [[304, 11.8, 5], [307, 11.8, 5], [323, 3.6, 5], [331, 3.6, 13], [343, 11.4, 10], [357, 11.4, 1]], staemme: 3 }];

export const DINGE: TeilEintrag[] = [
  [8, "heuballen"], [10, "heuballen-stapel"], [27.25, "heuballen"],
  // Durch das Tief auf der Nesse.
  [64, "dalben"], [66.6, "pfahl"], [69.2, "dalben"],
  [368, "pfahl"], [401, "pfahl"], [421.5, "pfahl"],
];

export const BAELLE: BallEintrag[] = [
  // Viehmarkt.
  [5.8], [10.4, "oben"], [14.5], [20.5, "oben"], [26.15], [38, "oben"], [51.5, "oben"], [55, "oben"], [66.65], [74.5],
  // Zwei fuer die Waage: einer links der Schale, einer rechts davon, den man
  // zurueckschiessen muss. Der bei 74,5 ist Reserve. Keiner liegt dem anderen im Weg.
  [79.6], [89.3], [105.5],
  [99, "oben"], [102.5, "oben"], [110, "oben"], [117, "oben"], [125, "oben"], [140.6],
  // Vor den Dosen.
  [146.5], [148],
  // Autoscooter: zwei fahren mit.
  [158.5], [161.9, "oben"], [172.8, "oben"], [181.5, "oben"], [189.5, "oben"], [193.4, "mitte"], [197.5],
  // Vor dem Riesenrad, dann oben.
  [208], [210.5], [232.5, "oben"], [235.5, "oben"], [242.2, "oben"], [249.5, "oben"], [252.5, "oben"], [262, "oben"],
  // Auf und in der Geisterbahn.
  [276, "oben"], [286, "oben"], [275.5, "unten"], [279, "unten"], [292, "unten"],
  // Wildwasserbahn.
  [300.5], [325, "oben"], [329.5, "oben"], [350], [360.5],
  // Hafen.
  [376.5], [394], [409.5], [427],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [117.6, 4.6, "silber"],      // auf dem Rathausturm
  [153.8, 12.8, "bronze"],     // hinter den Dosen
  [273, 12.8, "gold"],         // ganz hinten in der Geisterbahn
  [327, 0.6, "silber"],        // Aussicht ueber der Wildwasserbahn
];

export const KEILER: GegnerEintrag[] = [
  [247, 13, 241, 254],
  [438, 13, 433, 444],
];
export const FUECHSE: GegnerEintrag[] = [
  [31, 13, 28.6, 33], [57, 13, 50, 60], [112, 13, 106, 122],
  [202, 13, 198.8, 206], [236, 13, 231, 240], [259, 13, 256, 264],
  [283, 13, 280, 291], [317, 13, 313.5, 322], [335, 13, 326, 345],
  [396, 13, 395, 398.4],
];

export const STADION = { x: 450 };
export const GRENZEN: Grenzen = { bronze: 30, silber: 66, gold: 112, torBaelle: 10 };

export const KLAPPEN: KlappenEintrag[] = [{ x: 130, zeile: 12 }];
export const KAEHNE: KahnEintrag[] = [
  { von: 371, bis: 377, zeile: 13 }, { von: 404, bis: 410, zeile: 13, versatz: 2 },
];
export const SCHMUCK: TeilEintrag[] = [];
export const RETTUNG = [2, 53.5, 76, 140, 156.5, 199.8, 265, 298, 363.5, 391, 430];
export const OBEN = 5;
export const AUSNAHMEN: Ausnahme[] = [];
