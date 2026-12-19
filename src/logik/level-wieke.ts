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
import type { DachEintrag, MuehlenEintrag } from "./schraegen.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 206;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 18, 13],      // Anlauf, zwei Baelle zum Warmwerden
  [26, 44, 13],     // Torfstich mit der ersten Stufe, davor der erste Fuchs
  [52, 66, 13],     // zwischen den Bruecken: hier wartet man auf die zweite
  [74, 92, 13],     // Loregleis mit Duckgang
  [108, 166, 13],   // Muehle und Gulfhof
  [172, 206, 13],   // Stadionfeld
];

export const KANAL: Array<[von: number, bis: number]> = [
  [18, 26],
  // Acht Kacheln: weiter als ein Sprung (6,4). Die Klappe (5,7) deckt den
  // Anfang, der Rest ist ein Satz vom Deck an Land.
  [44, 52], [66, 74],
  // Die Wieke selbst, sechzehn Kacheln: die eine Sprungfolge des Levels.
  [92, 108],
  [166, 172],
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
  // --- Vor der Muehle: ueber den Stapel auf die Galerie.
  [111.4, "mehlsack"], [114.8, "mehlsack-stapel"],
  // Auf der Galerie, rechts: Von hier springt man auf den Fluegel.
  [125.9, "mehlsack", "oben"],
  // Auf dem First: Wer ins Nest steigt, kommt an den Pokal.
  [144.6, "storchennest", "oben"],
  // --- Letzter Torfstich.
  [168.3, "torfsode"],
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
  [116.05],
  // Auf der Torfsode im letzten Stich (72 px), mittig.
  [168.7],
  // Auf der Galerie, links vom Turm.
  [120.6, "oben"],
  // Vor dem Gulfhof, unter dem Walm.
  [153],
  // AUF DEM FIRST. Nur der Fluegel fuehrt dorthin.
  [134, "oben"], [137.5, "oben"], [141, "oben"],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber dem Ende des Stegs: wer oben geht, findet ihn.
  [84.8, 8.8, "bronze"],
  // Hoch ueber dem Stapel - ein Sprung von ganz oben.
  [115.8, 9.2, "silber"],
  // Ueber dem Storchennest - der Lohn fuer den Weg hinauf.
  [145.05, -2.2, "gold"],
];

export const KEILER: GegnerEintrag[] = [
  // Vor dem Stadion, auf freiem Feld.
  [179, 13, 175.5, 183],
];

export const FUECHSE: GegnerEintrag[] = [
  // Hinter der Stufe, vor der ersten Bruecke.
  [38, 13, 35.5, 40.5],
  // Zwischen den Bruecken: Er macht aus dem Warten Arbeit.
  [60, 13, 58, 62.5],
  // Vor dem Gulfhof.
  [140, 13, 134, 150],
];

export const STADION = { x: 188 };

/**
 * Gerechnet wie im ersten Level: 19 Baelle, 3 Fuechse (12), 1 Keiler (12),
 * Bronze (5), Silber (9) und Gold (14) gefunden = 71 hoechstens, 52 ohne
 * einen Ball. Unten allein sind es 54: Gold gibt es nur ueber die Muehle.
 */
export const GRENZEN: Grenzen = { bronze: 17, silber: 34, gold: 56, torBaelle: 5 };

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
  [110.2, "wollgras"], [131.6, "muehlstein", "unten"], [159.5, "milchkanne"], [161.8, "heide"],
  [174.2, "wollgras"], [184.5, "birke"], [199.85, "heide"],
];

/** Start, hinter den Bruecken vor Duckgang und Wieke, und vor der Muehle. */
export const RETTUNG = [2, 75.2, 109.2];

/**
 * DIE MUEHLE (logik/schraegen.ts). Rechts steigen die Fluegel: von der
 * Galerie aufspringen, hinauffahren, vor dem Steilwerden hinueber auf den
 * First. Ohne Fluegel ist bei gut 8 Kacheln ueber dem Boden Schluss, der
 * First liegt auf 11,5.
 */
export const MUEHLEN: MuehlenEintrag[] = [
  { x: 124, nabe: 3, laenge: 6, galerie: [119.85, 128.15, 9] },
];
/**
 * DER GULFHOF. Vom First rutscht man ueber den Walm wieder hinunter. Die
 * Traufe liegt 3,3 Kacheln hoch: Vom Boden kommt man nicht aufs Dach. Alle
 * Masse sind am Bild `gulfhof` gemessen, die Zeichnung bestimmt den Bau.
 */
export const DAECHER: DachEintrag[] = [
  { von: 131, bis: 148.7, zeile: 1.5, fuss: 157.3, traufe: 9.7 },
];
export const OBEN = 6;

export const AUSNAHMEN: Ausnahme[] = [];
