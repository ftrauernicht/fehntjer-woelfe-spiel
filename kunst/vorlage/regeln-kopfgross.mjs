/**
 * Schnittregeln fuer kopfgross.svg (470x760).
 *
 * Aus dieser Vorlage wird NUR DER KOPF geerntet. Ihr Trikot ist grau-weiss
 * gestreift statt rot - ein Markenverstoss, der den Koerper unbrauchbar
 * macht. Der Kopf dagegen ist der beste der erzeugten: breitester Schaedel,
 * kuerzeste Schnauze, grosse Augen, und beide Augen sichtbar.
 *
 * Genau dafuer ist ADR 0008 da: Jedes Teil aus der Quelle, die es am besten
 * zeigt. Ein unbrauchbarer Koerper macht einen guten Kopf nicht schlechter.
 */
export const BILD = { breite: 470, hoehe: 760 };

export const REGELN = [
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  { teil: "kopf", farbe: "#F2A65A", pruef: (x, y) => y < 395 },

  // Alles unterhalb des Halses wird verworfen - falsches Trikot.
  { teil: "rest", farbe: "#555555", verwerfen: true, pruef: () => true },
];

/** Halsansatz, am Raster abgelesen. */
export const GELENKE = { kopf: { x: 265, y: 390 } };
export const REIHENFOLGE = ["kopf"];
export const GLIEDER = {};
