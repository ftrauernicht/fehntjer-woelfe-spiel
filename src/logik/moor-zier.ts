/**
 * WO DIE GEMALTE KULISSE IM MOOR LIEGT - fuer den Maler (kunst/moor-kulisse.mjs)
 * und fuer das Spiel (src/spiel/moor.ts).
 *
 * Reine Zierde, darum nicht in der Leveldatei: Deren Pruefsumme haengt an
 * jedem gelernten Weg. In Stuecken von BREIT Punkten, Weltkoordinaten. Die
 * Lagen sind so gross wie beim Boesseln und am Timmeler Meer, nicht groesser:
 * Das alte Tablet soll kein groesseres Paket laden als dort.
 */
export const MOOR_ZIER = { BREIT: 1024, LAGEN: [
  { lage: "hinten", oben: -340, hoch: 1060, tiefe: -2.9 },
  { lage: "boden", oben: 600, hoch: 140, tiefe: 0.4 },
] } as const;

export const moorZierStuecke = (breite: number, kachel: number): number => Math.ceil(breite * kachel / MOOR_ZIER.BREIT);
