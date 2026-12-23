/**
 * WO DIE GEMALTE KULISSE DES HAFENS LIEGT - fuer den Maler
 * (kunst/hafen-kulisse.mjs) und fuer das Spiel (src/spiel/hafen.ts).
 *
 * Reine Zierde, darum nicht in der Leveldatei: Deren Pruefsumme haengt an
 * jedem gelernten Weg. In Stuecken von BREIT Punkten, Weltkoordinaten.
 *
 * Oben beginnt die Lage weiter oben als auf dem Gallimarkt: Die Giebel der
 * Kaje ragen ueber den oberen Bildrand des Bodens hinaus (OBEN im Level).
 */
export const HAFEN_ZIER = { BREIT: 1024, LAGEN: [
  { lage: "hinten", oben: -280, hoch: 1000, tiefe: -2.9 },
  { lage: "boden", oben: 600, hoch: 140, tiefe: 0.4 },
] } as const;

/** Wo gepflastert ist und wo Bohlen liegen, in Kacheln. Sonst Gras. */
export const HAFEN_BODEN: ReadonlyArray<readonly [von: number, bis: number, art: "klinker" | "bohlen"]> = [
  [0, 336, "klinker"], [204, 218, "bohlen"],
];

export const hafenZierStuecke = (breite: number, kachel: number): number => Math.ceil(breite * kachel / HAFEN_ZIER.BREIT);
