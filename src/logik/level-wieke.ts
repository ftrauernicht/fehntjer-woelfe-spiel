/**
 * AN DER WIEKE - das zweite Level, halb so lang wie das erste.
 *
 * Eine Wieke ist der Seitenkanal, an dem ein Fehn aufgereiht ist; ueber sie
 * fuehrt alle paar Hoefe eine Klappbruecke. Darum ist das Thema hier die
 * BRUECKE: zwei davon, gegeneinander versetzt, und kein Kahn. Im ersten
 * Level ist die Klappe eine Stelle, hier ist sie der Takt.
 *
 * Es ist zugleich der Beweis, dass ein Level nur aus Daten besteht
 * (ADR 0033): Zu dieser Datei gehoert eine Zeile in level-liste.ts und sonst
 * nichts.
 *
 * WIE EIN TEIL HIER STEHT, welche Masse gelten und was `wahl` heisst, steht
 * im Kopf von level-probe.ts. Kurz: x ist die linke Bildkante in Kacheln, die
 * Hoehe rechnet die Regel; hoechstens drei Kacheln hoch, hoechstens fuenf weit.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 166;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 18, 13],      // Anlauf, zwei Baelle zum Warmwerden
  [26, 44, 13],     // Torfstich mit der ersten Stufe, davor der erste Fuchs
  [52, 66, 13],     // zwischen den Bruecken: hier wartet man auf die zweite
  [74, 92, 13],     // Loregleis mit Duckgang
  [108, 126, 13],   // Feld mit Heuballen
  [132, 166, 13],   // Stadionfeld
];

export const KANAL: Array<[von: number, bis: number]> = [
  [18, 26],
  // Acht Kacheln: weiter als ein Sprung (6,4). Die Klappe (5,7) deckt den
  // Anfang, der Rest ist ein Satz vom Deck an Land.
  [44, 52], [66, 74],
  // Die Wieke selbst, sechzehn Kacheln: die eine Sprungfolge des Levels.
  [92, 108],
  [126, 132],
];

/** Unterkante 11,3: geduckt durch, stehend nicht (siehe level-probe.ts). */
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [
  [81, 86, 11.3],
];

export const DINGE: TeilEintrag[] = [
  // --- Kanal 1: zwei Tritte, gleichmaessig.
  [20, "dalben"], [22.5, "buelte-gross"],
  // --- Torfstich: eine Stufe, zwei Kacheln hoch, oben liegt ein Ball.
  [28.85, "torf-2"],
  // --- Erste Bruecke. Bock drei Kacheln vor dem Scharnier, wie im ersten Level.
  [41, "bruecken-bock"],
  // --- Zwischen den Bruecken.
  [56, "heuballen"],
  [63, "bruecken-bock"],
  // --- Loregleis: Lore als Treppe auf den Steg; daneben bleibt das Gleis
  //     frei, damit man auch in den Duckgang kommt.
  [76.5, "torflore"],
  // --- Die Wieke.
  [94, "pfahl"], [96.6, "seerose"], [99.4, "buelte-gross"],
  [102.6, "pfahl"], [105.2, "torfsode"],
  // --- Feld.
  [112, "heuballen"], [115.2, "heuballen-stapel"],
  // --- Letzter Torfstich.
  [128.3, "torfsode"],
];

export const BAELLE: BallEintrag[] = [
  // Zwei auf festem Boden.
  [7], [12],
  // Kanal 1, auf der Buelte (96 px), mittig.
  [23.15],
  // Auf torf-2 (4,23 Kacheln), mittig.
  [30.61],
  // AUF BEIDEN BRUECKEN. Sie gehen auf, und der Ball rutscht ans Scharnier.
  [46.2], [68.2],
  // Auf dem Heuballen zwischen den Bruecken (61 px), mittig.
  [56.28],
  // Auf der Lore (136 px), auf dem Steg und im Duckgang darunter.
  [77.57], [84, "oben"], [83, "unten"],
  // Die Wieke: auf der Seerose (94 px) und der grossen Buelte, mittig.
  [97.23], [100.05],
  // Auf dem Stapel (71 px), mittig.
  [115.59],
  // Auf der Torfsode im letzten Stich (72 px), mittig.
  [128.7],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber dem Ende des Stegs: wer oben geht, findet ihn.
  [84.8, 8.8, "bronze"],
  // Hoch ueber dem Stapel - ein Sprung von ganz oben.
  [115.35, 9.2, "silber"],
];

export const KEILER: GegnerEintrag[] = [
  // Vor dem Stadion, auf freiem Feld.
  [139, 13, 135.5, 143],
];

export const FUECHSE: GegnerEintrag[] = [
  // Hinter der Stufe, vor der ersten Bruecke.
  [38, 13, 35.5, 40.5],
  // Zwischen den Bruecken: Er macht aus dem Warten Arbeit.
  [60, 13, 58, 62.5],
  // Auf dem Feld.
  [120, 13, 117, 124.5],
];

export const STADION = { x: 148 };

/**
 * Gerechnet wie im ersten Level: 14 Baelle, 3 Fuechse (12), 1 Keiler (12),
 * Bronze (5) und Silber (9) gefunden = 52 hoechstens, 38 ohne einen Ball.
 * Gold liegt darueber.
 */
export const GRENZEN: Grenzen = { bronze: 13, silber: 27, gold: 43, torBaelle: 3 };

/**
 * ZWEI BRUECKEN, GEGENEINANDER. Der Zyklus ist 8,4 s (4 zu, 1,2 schwenken,
 * 2 offen, 1,2 schwenken). Um 4,2 s versetzt ist die zweite zu, waehrend die
 * erste aufgeht: Wer zuegig geht, kommt ueber beide; wer zoegert, wartet
 * beim Fuchs.
 */
export const KLAPPEN: KlappenEintrag[] = [
  { x: 44, zeile: 11 },
  { x: 66, zeile: 11, versatz: 4.2 },
];
export const KAEHNE: KahnEintrag[] = [];

export const SCHMUCK: TeilEintrag[] = [
  [3.5, "birke"], [9.2, "heide"], [14.6, "wollgras"],
  [33.8, "wollgras"], [35.2, "heide"],
  [58.95, "wollgras"],
  [88, "schilfkolben"],
  [110.2, "wollgras"], [122.4, "heide"],
  [134.2, "wollgras"], [144.5, "birke"], [159.85, "heide"],
];

/** Start und ein Zwischenstopp - hinter den Bruecken, vor Duckgang und Wieke. */
export const RETTUNG = [2, 75.2];

export const AUSNAHMEN: Ausnahme[] = [];
