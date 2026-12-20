/**
 * IM DORF - das dritte Level.
 *
 * Die eine Idee ist die STRASSE: Man wartet am Zebrastreifen, springt ueber
 * Bosselkugeln und faehrt auf dem Heuwagen mit. Dazu der Einkaufszettel: Nach
 * dem Spiel gibt es Tee, und Tee, Sahne und Kluntje fehlen noch. Das Tor
 * verlangt sie statt einer Mindestzahl Baelle (ADR 0039).
 *
 * Drei Abschnitte: am Kanal (0-132), die Strasse (132-302), der Fehn-Markt
 * (302-446). In jedem liegt eins der drei Dinge, und in jedem gibt es einen
 * oberen Weg, den man nicht gehen muss.
 *
 * Wie ein Teil hier steht und welche Masse gelten: Kopf von level-probe.ts.
 * Auf der Fahrbahn (QUERUNGEN, KUGELN) liegt und steht nichts.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { EinwegEintrag, FahrtEintrag, HausEintrag, KugelEintrag, QuerungEintrag, WagenEintrag,
              ZettelEintrag } from "./dorf.ts";
import type { GegnerEintrag, Grenzen } from "./level.ts";

export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 446;

export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 44, 13],      // erster Zebrastreifen, Wartehaeuschen
  [52, 66, 13],     // zwischen Bruecke und Schiff
  [92, 124, 13],    // Teeladen, zweiter Zebrastreifen
  [132, 284, 13],   // die Strasse: Bosseln, Heuwagen, Doppelquerung, Bosseln
  [302, 446, 13],   // Fehn-Markt, Parkplatz, Stadion
];
export const KANAL: Array<[von: number, bis: number]> = [
  [44, 52],
  [66, 92],         // hier liegt die Tjalk
  [124, 132],
  [284, 302],
];
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [];

/** Ab hier kommen Autos aus der Tiefe. */
export const QUERUNGEN: QuerungEintrag[] = [
  { x: 22 }, { x: 110, versatz: 1.7 }, { x: 172, versatz: 3.1 },
  // Zwei kurz hintereinander, gegeneinander versetzt.
  { x: 226, versatz: 0.6 }, { x: 242, versatz: 2.9 },
  { x: 408, versatz: 4.2 },
];
export const KUGELN: KugelEintrag[] = [
  { von: 168, bis: 138, takt: 2.4 },
  { von: 281, bis: 252, takt: 1.9, versatz: 0.8 },
];
export const ANHAENGER: FahrtEintrag[] = [{ von: 184, bis: 204 }];
export const WAGEN: WagenEintrag[] = [{ von: 318, bis: 328 }];

export const EINWEG: EinwegEintrag[] = [
  [33, 38, 10.2, "wartehaus"],
  // Der Mast der Tjalk: zwei Rahen, dann der Korb. Von dort auf das Dach vom Teeladen.
  [79.6, 82.6, 8.9, "rah"], [84.6, 87.4, 6.3, "rah"], [82.6, 86, 3.7, "korb"],
  [92.4, 98, 7.2, "dach"], [98.6, 103.6, 10.3, "markise"],
  [145, 149, 10.2, "wartehaus"],
  // Nur vom Heuwagen aus zu erreichen: der Boden vom Hofladen. Dahinter geht
  // es ueber die Daecher und die Ampel bis hinter die Doppelquerung.
  [200, 206, 7.3, "boden"], [208.5, 212, 5.4, "dach"], [215, 222, 5.4, "dach"],
  [227.3, 230.7, 6.4, "ampel"], [234, 240.5, 7.4, "dach"],
  [261, 265, 10.2, "wartehaus"],
  // Die Regale. Vom Einkaufswagen aufs erste - oder hinten herum die Treppe.
  [331.5, 337.5, 8.9, "regal"], [339.5, 344.5, 6.6, "regal"], [347, 352, 6.6, "regal"],
  [354.5, 359.5, 4.6, "regal"], [361.5, 365.5, 7.3, "regal"], [367, 371, 10.2, "regal"],
  // Die Dachluke und das Dach: das Versteck.
  [349, 352.5, 1.9, "luke"], [345, 370, -0.6, "marktdach"],
];
export const HAEUSER: HausEintrag[] = [
  [83.7, 84.3, 3.7, "mast"], [92.4, 103.6, 7.2, "teeladen"],
  [200, 222, 5.4, "hofladen"], [234, 240.5, 7.4, "haus"],
  [312, 404, -0.6, "fehn-markt"],
];

export const DINGE: TeilEintrag[] = [
  [68.6, "pfahl"], [72, "tjalk"],
  [294.8, "pfahl"], [297.2, "seerose"],
  // Drei Kassen. Die Baender laufen einem entgegen.
  [374, "kasse"], [381.5, "kasse"], [390.35, "kasse"],
];

export const BAELLE: BallEintrag[] = [
  // Am Kanal.
  [7], [12], [17.3], [30.8], [35.2, "oben"], [40.5], [46.2],
  [56], [60.5], [68.65], [75], [80.8, "oben"], [86.4, "oben"],
  [94, "oben"], [96.4, "oben"], [95.2, "unten"], [105.8], [118.5], [126.2],
  // Bosselstrecke: oben auf dem Wartehaeuschen und davor und dahinter.
  [135], [146.8, "oben"], [169.8],
  // Heuwagen: einer faehrt mit, einer liegt darunter.
  [187, "oben"], [195, "unten"], [204.6, "oben"],
  [210, "oben"], [216.5, "oben"], [220, "oben"], [218, "unten"],
  [236.5, "oben"], [236, "unten"],
  [249.6], [262.8, "oben"], [282.6], [286.2], [297.83],
  // Fehn-Markt.
  [306], [315], [334.5, "oben"], [334.5, "unten"], [341.7, "oben"],
  [355, "oben"], [361, "oben"], [363.3, "unten"],
  // Zwischen den Kassen liegen sie auf dem Boden.
  [379.5], [387.9], [397], [405], [416.5],
];
export const ZETTEL: ZettelEintrag[] = [
  [101, "tee", "oben"],
  [202.4, "sahne", "oben"],
  [356.6, "kluntje", "mitte"],
];

export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [83.8, 3.5, "silber"],      // ueber dem Mastkorb
  [228.4, 6.2, "bronze"],     // auf der Ampel, ueber den Autos
  [367.4, -0.8, "gold"],      // am Ende des Marktdachs
];

export const KEILER: GegnerEintrag[] = [
  [400, 13, 396.8, 403],      // am Ausgang; vor dem Bordstein bleibt Platz zum Warten
  [421, 13, 417, 427],        // vor dem Stadion
];
export const FUECHSE: GegnerEintrag[] = [
  [39.5, 13, 30, 42.5], [61, 13, 55.5, 64], [120, 13, 117.5, 122.8],
  [195, 13, 188, 202], [213, 13, 208, 222], [237, 13, 234, 240],
  [308, 13, 304.5, 314], [342, 13, 333, 349], [358, 13, 353, 366],
];

export const STADION = { x: 430 };

/** 49 Baelle, 9 Fuechse (36), 2 Keiler (24), Funde (28) = 137 hoechstens, 88 ohne einen Ball. */
export const GRENZEN: Grenzen = { bronze: 29, silber: 62, gold: 104, torBaelle: 0 };

export const KLAPPEN: KlappenEintrag[] = [
  { x: 44, zeile: 12 }, { x: 124, zeile: 12, versatz: 2.8 }, { x: 284, zeile: 12, versatz: 1.4 },
];
export const KAEHNE: KahnEintrag[] = [];
export const SCHMUCK: TeilEintrag[] = [];
export const RETTUNG = [2, 53.2, 104.6, 133.2, 180.6, 250.4, 303, 372.4, 415.4];
export const OBEN = 4;
export const AUSNAHMEN: Ausnahme[] = [];
