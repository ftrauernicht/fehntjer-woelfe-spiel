/**
 * WO DIE GEMALTE KULISSE BEIM BOSSELN LIEGT - fuer den Maler
 * (kunst/bosseln-kulisse.mjs) und fuer das Spiel (src/spiel/bosseln.ts).
 *
 * Reine Zierde, darum nicht in der Leveldatei: Deren Pruefsumme haengt an
 * jedem gelernten Weg. In Stuecken von BREIT Punkten, Weltkoordinaten. Die
 * hintere Lage reicht so hoch wie am Timmeler Meer, nicht hoeher: Das alte
 * Tablet soll kein groesseres Paket laden als dort.
 */
export const BOSSELN_ZIER = { BREIT: 1024, LAGEN: [
  { lage: "hinten", oben: -340, hoch: 1060, tiefe: -2.9 },
  { lage: "boden", oben: 600, hoch: 140, tiefe: 0.4 },
] } as const;

export const bosselnZierStuecke = (breite: number, kachel: number): number => Math.ceil(breite * kachel / BOSSELN_ZIER.BREIT);
