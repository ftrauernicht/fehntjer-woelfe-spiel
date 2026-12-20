/**
 * WO DIE GEMALTE KULISSE DES GALLIMARKTS LIEGT - fuer den Maler
 * (kunst/markt-kulisse.mjs) und fuer das Spiel (src/spiel/markt.ts).
 *
 * Reine Zierde, darum nicht in der Leveldatei: Deren Pruefsumme haengt an
 * jedem gelernten Weg. In Stuecken von BREIT Punkten, Weltkoordinaten.
 */
export const MARKT_ZIER = { BREIT: 1024, LAGEN: [
  { lage: "hinten", oben: -120, hoch: 840, tiefe: -2.9, ab: 0 },
  { lage: "boden", oben: 600, hoch: 140, tiefe: 0.4, ab: 0 },
  // Nur, was am Abend leuchtet - am Morgen braucht es diese Bilder nicht.
  { lage: "licht", oben: -120, hoch: 840, tiefe: -2.85, ab: 13 },
] } as const;
/** Gepflastert ist die Stadt; Viehmarkt und Stadion liegen auf Gras. Kacheln. */
export const MARKT_PFLASTER: readonly [von: number, bis: number] = [72, 399];

export const zierStuecke = (breite: number, kachel: number): number => Math.ceil(breite * kachel / MARKT_ZIER.BREIT);
