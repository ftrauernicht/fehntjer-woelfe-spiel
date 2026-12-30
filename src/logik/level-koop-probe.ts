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
 *   Fluegelbremse  Platte bei 90, Muehle bei 104, Ast der Weide 109,4-110,6; der
 *                  Hebel auf der Galerie oeffnet die Tuer bei 116,5 (ADR 0089)
 *   Sackaufzug     Korb B bei 120 unter dem Boden 119-134, Wand mit Tuer bei 134,
 *                  der Absatz 134,7-140 mit Treppe darunter, Korb A bei 140;
 *                  der Riegel drueben bei 132,5 (ADR 0089)
 *
 * Wie ein Teil hier steht: Kopf von level-probe.ts.
 */
import type { BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { AufzugEintrag, BodenEintrag, BremsEintrag, LeiterEintrag, Leveltyp, PassEintrag, PlattenEintrag,
  TuerEintrag, WandEintrag } from "./koop-stellen.ts";
import type { MuehlenEintrag } from "./schraegen.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const LEVELTYP: Leveltyp = "zuzweit";
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 172;
/** Die Kappe der Muehle reicht ueber Zeile 0 hinaus. */
export const OBEN = 4;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [[0, 172, 13]];
export const KANAL: Array<[von: number, bis: number]> = [];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

export const LEITERN: LeiterEintrag[] = [{ x: 14, breite: 3, hoch: 4.3 }];
export const PLATTEN: PlattenEintrag[] = [{ a: 26, b: 31, sperre: 36 }];
export const PAESSE: PassEintrag[] = [{ ball: 48, tor: 58, sperre: 64 }];

/** Die Muehle wie im Level "In der Mühle": Nabe hoch oben, lange Fluegel, Galerie 8,5 ueber dem Boden. */
export const MUEHLEN: MuehlenEintrag[] = [{ x: 104, nabe: 1.5, laenge: 9.2, galerie: [97.5, 110.5, 4.5], traegtBis: 5, gemalt: "ostgrossefehn" }];
export const BREMSEN: BremsEintrag[] = [{ platte: 90, muehle: 0, ast: [109.4, 110.6, 8.25] }];
/** Die Tuer hinter der Muehle (Hebel auf der Galerie) und die Tuer oben im Sackaufzug. */
export const TUEREN: TuerEintrag[] = [
  { x: 116.5, zeile: 13, riegel: 108, riegelZeile: 4.5 },
  { x: 134, zeile: 7, riegel: 132.5 },
];
export const AUFZUEGE: AufzugEintrag[] = [{ a: 140, b: 120, oben: 7, unten: 13, schild: 124.5 }];
export const WAENDE: WandEintrag[] = [
  [116.5, 117.2, 4, 9.4],      // ueber der Tuer hinter der Muehle
  [134, 134.7, 1, 3.4],        // ueber der Tuer im Sackaufzug
];
export const BOEDEN: BodenEintrag[] = [
  [122, 134, 7],                       // drueben, wo Korb B ankommt (Korb B bei 120-122)
  [135, 138.5, 11], [136.5, 140, 9],   // Treppe unter dem Absatz
  [134.7, 140, 7],                     // der Absatz am Korb A
];

export const DINGE: TeilEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [[4.6, "busch"], [20.5, "gras-hoch"], [41, "strauch"], [69, "busch"], [80, "schilf"],
  [152, "busch"], [157, "gras-hoch"]];

export const BAELLE: BallEintrag[] = [
  [5], [8], [11], [19], [23], [39], [42], [67.2], [70], [74], [78.75], [82], [126, "oben"], [129, "oben"], [151.05], [155],
];
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [];

export const KEILER: GegnerEintrag[] = [];
export const FUECHSE: GegnerEintrag[] = [];

export const STADION = { x: 160 };
export const GRENZEN: Grenzen = { bronze: 3, silber: 6, gold: 10, torBaelle: 4 };

export const KLAPPEN: KlappenEintrag[] = [];
export const KAEHNE: KahnEintrag[] = [];
export const RETTUNG = [2, 20, 40, 68, 84, 118, 149];
