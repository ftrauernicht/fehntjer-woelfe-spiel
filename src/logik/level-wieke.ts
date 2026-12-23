/**
 * AN DER WIEKE - das zweite Level.
 *
 * Eine Wieke ist der Seitenkanal, an dem ein Fehn aufgereiht ist; ueber sie
 * fuehrt alle paar Hoefe eine Klappbruecke. Darum ist das Thema hier die
 * BRUECKE, gegeneinander versetzt, und kein Kahn. Im ersten Level ist die
 * Klappe eine Stelle, hier ist sie der Takt. Dazu kommen die Muehlen: Die
 * erste lehrt den Weg nach oben, die Zwillinge am Ende verlangen ihn.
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
export const LEVEL_BREITE = 434;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 18, 13],      // Anlauf, zwei Baelle zum Warmwerden
  [26, 44, 13],     // Torfstich mit der ersten Stufe, davor der erste Fuchs
  [52, 66, 13],     // zwischen den Bruecken: hier wartet man auf die zweite
  [74, 92, 13],     // Loregleis mit Duckgang
  [108, 166, 13],   // Muehle und Gulfhof
  [172, 188, 13],   // der Keiler vor der Brueckenkette
  [196, 210, 13], [218, 236, 13],   // zwischen den drei Bruecken, dann Loregleis
  [244, 316, 13],   // Zwillingsmuehlen und zweiter Gulfhof
  [332, 356, 13],   // Torfstapel mit hohem Steg
  [364, 382, 13],   // zwischen den letzten beiden Bruecken
  [400, 434, 13],   // Stadionfeld
];

export const KANAL: Array<[von: number, bis: number]> = [
  [18, 26],
  // Acht Kacheln: weiter als ein Sprung (6,4). Die Klappe (5,7) deckt den
  // Anfang, der Rest ist ein Satz vom Deck an Land.
  [44, 52], [66, 74],
  // Die Wieke selbst, sechzehn Kacheln: die eine Sprungfolge des Levels.
  [92, 108],
  [166, 172],
  // Die Brueckenkette, jede acht Kacheln wie die ersten beiden.
  [188, 196], [210, 218], [236, 244],
  // Klappe, dann Tritte.
  [316, 332],
  // Noch eine Bruecke vom Ufer zum Ufer, dann der letzte Kanal: wieder
  // Klappe und Tritte, diesmal zwei Kacheln breiter.
  [356, 364], [382, 400],
];

/** Unterkante 11,3: geduckt durch, stehend nicht (siehe level-probe.ts). */
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [
  [81, 86, 11.3],
  [225.5, 230.5, 11.3],
  // Hoch genug, dass man aufrecht darunter durchlaeuft. Hinauf nur ueber den Torf.
  [346.6, 352.6, 10.3],
];

export const DINGE: TeilEintrag[] = [
  // --- Kanal 1: zwei Tritte, gleichmaessig.
  [20, "dalben"], [22.5, "buelte-gross"],
  // --- Torfstich: eine Stufe, zwei Kacheln hoch, oben liegt ein Ball.
  [28.85, "torf-2"],
  // --- Zwischen den Bruecken.
  [56, "heuballen"],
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
  // --- In der Brueckenkette.
  [200, "heuballen"], [221, "torflore"],
  // --- Vor der ersten Zwillingsmuehle: wie beim ersten Mal auf die Galerie.
  //     An der zweiten steht NICHTS: Auf ihre Galerie kommt man nur vom
  //     Fluegel der ersten.
  [245.4, "mehlsack"], [248, "mehlsack-stapel"], [259.9, "mehlsack", "oben"],
  [276.9, "mehlsack", "oben"],
  [295.6, "storchennest", "oben"],
  // --- Hinter den Zwillingen.
  [326.8, "pfahl"], [329.2, "torfsode"],
  // --- Der Torfstapel: zwei Stufen, zwei und drei Kacheln hoch, dann der Steg.
  [334.85, "torf-2"], [339.1, "torf-3"],
  // --- Zwischen den letzten Bruecken.
  [371.2, "heuballen-stapel"],
  // --- Der letzte Kanal.
  [392.8, "pfahl"], [395.2, "seerose"],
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
  // DIE BRUECKENKETTE: auf jeder Klappe einer, auf dem Ballen, auf der Lore,
  // auf dem Steg und darunter.
  [190.2], [212.2], [238.2], [200.28], [222.07], [228.5, "oben"], [227.5, "unten"],
  // DIE ZWILLINGE: auf dem Stapel, auf der zweiten Galerie (nur vom Fluegel
  // aus), auf dem zweiten First, und unten vor der Hauswand.
  [249.25], [271.6, "oben"],
  [285, "oben"], [288.5, "oben"], [292, "oben"],
  [304],
  // Hinter den Zwillingen, auf der Torfsode (72 px), mittig.
  [329.6],
  // Auf torf-3, auf dem hohen Steg, auf der Klappe dahinter.
  [341], [350.2, "oben"], [358.2],
  // Auf dem Heustapel (71 px), auf der letzten Klappe, auf der Seerose (94 px).
  [371.59], [384.2], [395.83],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber dem Ende des Stegs: wer oben geht, findet ihn.
  [84.8, 8.8, "bronze"],
  // Ueber dem ersten Storchennest - der Lohn fuer den Weg hinauf.
  [145.05, -2.2, "silber"],
  // Ueber dem zweiten: zwei Muehlen, ein Sprung von Fluegel zu Fluegel.
  [296.05, -2.2, "gold"],
];

export const KEILER: GegnerEintrag[] = [
  // Vor der Brueckenkette, auf freiem Feld.
  [179, 13, 175.5, 182],
  // Vor dem Stadion.
  [408, 13, 403, 413],
];

export const FUECHSE: GegnerEintrag[] = [
  // Hinter der Stufe, vor der ersten Bruecke.
  [38, 13, 35.5, 40.5],
  // Zwischen den Bruecken: Er macht aus dem Warten Arbeit.
  [60, 13, 58, 62.5],
  // Vor dem Gulfhof.
  [140, 13, 134, 150],
  // In der Brueckenkette: Auch hier macht er aus dem Warten Arbeit.
  [204.5, 13, 202, 206.5],
  // Zwischen den Zwillingen und vor dem zweiten Gulfhof.
  [265, 13, 252.5, 271],
  [290, 13, 283, 300],
  // Unter dem hohen Steg: Wer oben geht, geht an ihm vorbei.
  [349.5, 13, 347.2, 352],
  // Vor der letzten Klappe.
  [376.5, 13, 374, 379],
];

export const STADION = { x: 418 };

/**
 * Gerechnet wie im ersten Level: 39 Baelle, 8 Fuechse (32), 2 Keiler (24),
 * Bronze (5), Silber (9) und Gold (14) gefunden = 123 hoechstens, 84 ohne
 * einen Ball. Ohne die Wege ueber die Muehlen sind es 92: Gold gibt es nur ueber die Muehlen.
 */
export const GRENZEN: Grenzen = { bronze: 29, silber: 59, gold: 96, torBaelle: 8 };

/**
 * ZWEI BRUECKEN, GEGENEINANDER. Der Zyklus ist 8,4 s (4 zu, 1,2 schwenken,
 * 2 offen, 1,2 schwenken). Um 4,2 s versetzt ist die zweite zu, waehrend die
 * erste aufgeht: Wer zuegig geht, kommt ueber beide; wer zoegert, wartet
 * beim Fuchs. Die drei der Kette laufen je ein Drittel versetzt, dazwischen
 * ist genug Land fuer den eigenen Takt.
 */
export const KLAPPEN: KlappenEintrag[] = [
  { x: 44, zeile: 12 },
  { x: 66, zeile: 12, versatz: 4.2 },
  { x: 188, zeile: 12 }, { x: 210, zeile: 12, versatz: 2.8 }, { x: 236, zeile: 12, versatz: 5.6 },
  { x: 316, zeile: 12 },
  // Die letzten beiden wieder gegeneinander, wie die ersten.
  { x: 356, zeile: 12, versatz: 1.4 }, { x: 382, zeile: 12, versatz: 5.6 },
];
export const KAEHNE: KahnEintrag[] = [];

export const SCHMUCK: TeilEintrag[] = [
  // Der Anfang darf nicht aussehen wie der von Level 1 (Birke, Heide, Wollgras) - das
  // hat beim ersten Spielen verwirrt (Rueckmeldung 23.12.2026). Hier stehen Milchkannen.
  [3.3, "milchkanne"], [4.3, "milchkanne"], [9.2, "baumstumpf"], [14.6, "schilfkolben"],
  [33.8, "wollgras"], [35.2, "heide"],
  [58.95, "wollgras"],
  [88, "schilfkolben"],
  [110.2, "wollgras"], [131.6, "muehlstein", "unten"], [159.5, "milchkanne"], [161.8, "heide"],
  [174.2, "wollgras"], [182.6, "birke"],
  [198, "heide"], [219.5, "wollgras"], [266.6, "muehlstein"], [282.6, "muehlstein", "unten"],
  [310.5, "milchkanne"], [353.4, "wollgras"],
  [366.2, "heide"], [368, "birke"], [402, "wollgras"], [414.4, "birke"], [429, "heide"],
];

/** Start, vor dem Duckgang, vor der Muehle, in der Brueckenkette, vor den Zwillingen und dahinter. */
export const RETTUNG = [2, 75.2, 109.2, 197.4, 244.9, 333.4];

/**
 * DIE MUEHLE (logik/schraegen.ts). Rechts steigen die Fluegel: von der
 * Galerie aufspringen, hinauffahren, vor dem Steilwerden hinueber auf den
 * First. Ohne Fluegel ist bei gut 8 Kacheln ueber dem Boden Schluss, der
 * First liegt auf 11,5.
 */
export const MUEHLEN: MuehlenEintrag[] = [
  { x: 124, nabe: 3, laenge: 6, galerie: [119.85, 128.15, 9] },
  // DIE ZWILLINGE. Die zweite Galerie ist vom Boden nicht zu erreichen und
  // von der ersten zu weit. Der Weg: auf dem rechten Fluegel der ersten
  // hinauf, hinueber auf den linken der zweiten - der SINKT und setzt einen
  // unten auf ihre Galerie. Der Vorlauf haelt die zweite ein Zwoelftel
  // zurueck: Ihr Fluegel steht waagerecht, wenn der erste steil wird.
  { x: 258, nabe: 3, laenge: 6, galerie: [253.85, 262.15, 9] },
  { x: 275, nabe: 3, laenge: 6, galerie: [270.85, 279.15, 9], versatz: 2.67 },
];
/**
 * DER GULFHOF. Vom First rutscht man ueber den Walm wieder hinunter. Die
 * Traufe liegt 3,3 Kacheln hoch: Vom Boden kommt man nicht aufs Dach. Alle
 * Masse sind am Bild `gulfhof` gemessen, die Zeichnung bestimmt den Bau.
 */
export const DAECHER: DachEintrag[] = [
  { von: 131, bis: 148.7, zeile: 1.5, fuss: 157.3, traufe: 9.7 },
  { von: 282, bis: 299.7, zeile: 1.5, fuss: 308.3, traufe: 9.7 },
];
export const OBEN = 6;

export const AUSNAHMEN: Ausnahme[] = [];
