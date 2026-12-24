/**
 * WO DIE GEMALTE KULISSE AM TIMMELER MEER LIEGT - fuer den Maler
 * (kunst/meer-kulisse.mjs) und fuer das Spiel (src/spiel/meer.ts).
 *
 * Reine Zierde, darum nicht in der Leveldatei: Deren Pruefsumme haengt an
 * jedem gelernten Weg. In Stuecken von BREIT Punkten, Weltkoordinaten.
 * Oben reicht die Lage hoch hinaus: Der Gittermast der Stromleitung steht
 * ueber dem Bildrand.
 */
export const MEER_ZIER = { BREIT: 1024, LAGEN: [
  { lage: "hinten", oben: -340, hoch: 1060, tiefe: -2.9 },
  { lage: "boden", oben: 600, hoch: 140, tiefe: 0.4 },
] } as const;

/** Wo Sand liegt (Kacheln). Sonst waechst Gras. */
export const MEER_SAND: ReadonlyArray<readonly [von: number, bis: number]> = [[100, 150], [178, 184], [232, 248]];

/** Die Zuschauer am Wasser (Bogen meer-voegel): Kachel-x, Zeile der Fuesse bzw. der Wasserlinie, gespiegelt? */
export const MEER_VOEGEL: ReadonlyArray<readonly [x: number, zeile: number, name: string, spiegeln: boolean]> = [
  [38.5, 13.45, "ente", false], [60, 13.45, "ente", true], [165, 13.45, "haubentaucher", false],
  [214, 13.45, "schwan", true], [229.6, 13, "reiher", false], [274, 13.45, "ente", false], [393.4, 13, "reiher", true],
];

export const meerZierStuecke = (breite: number, kachel: number): number => Math.ceil(breite * kachel / MEER_ZIER.BREIT);
