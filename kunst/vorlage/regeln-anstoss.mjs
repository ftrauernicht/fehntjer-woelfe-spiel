/**
 * Schnittregeln fuer anstoss-frei.svg (530x700).
 *
 * Jede Vorlagepose braucht eigene Regeln - ein Arm liegt in der einen Pose
 * links oben, in der anderen rechts unten. Deshalb stehen sie hier und nicht
 * im Werkzeug.
 *
 * Reihenfolge ist Vorrang: Die erste passende Regel gewinnt.
 * Geprueft wird am Mittelpunkt der Pfadbegrenzung; `g` liefert zusaetzlich
 * die ganze Begrenzung fuer flaechenbezogene Regeln.
 *
 * Warum diese Pose: Hier sind beide Arme vom Koerper weg, die Beine
 * gespreizt und der Schwanz voellig frei. Im Willkommensbild liegt ein Arm
 * ueber dem Rumpf und die Beine stehen zusammen - daraus lassen sich keine
 * Bauteile schneiden.
 */
export const BILD = { breite: 530, hoehe: 700 };

export const REGELN = [
  // Die weisse Sticker-Huelle ist ein einziger Pfad ueber die ganze Figur.
  // Fuer ein Rig wertlos, und beim Faerben deckt sie alles zu.
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  { teil: "ball",        farbe: "#FFFFFF", pruef: (x, y) => x < 215 && y > 565 },

  // Der erhobene Arm MUSS vor Kopf und Schwanz geprueft werden: Er liegt in
  // beider Bereich. Erst stand er hinter dem Schwanz - und landete dort.
  { teil: "arm-vorn",    farbe: "#7B6CD9", pruef: (x, y) => x > 390 && y > 300 && y < 440 },
  { teil: "schwanz",     farbe: "#4EA8DE", pruef: (x, y) => x > 330 && y >= 430 },
  { teil: "arm-hinten",  farbe: "#E85D75", pruef: (x, y) => x < 180 && y > 365 && y < 545 },

  { teil: "kopf",        farbe: "#F2A65A", pruef: (x, y) => y < 385 },
  { teil: "bein-vorn",   farbe: "#56C271", pruef: (x, y) => y > 470 && x < 245 },
  { teil: "bein-hinten", farbe: "#2E8B57", pruef: (x, y) => y > 470 },
  { teil: "rumpf",       farbe: "#D9B44A", pruef: () => true },
];

/**
 * Drehpunkte im Koordinatensystem dieser Vorlage.
 * Ein Gelenk liegt am ANSATZ eines Teils, nicht in seiner Mitte - sonst
 * wandert das Teil beim Drehen sichtbar weg.
 */
export const GELENKE = {
  rumpf:         { x: 250, y: 520 },
  kopf:          { x: 252, y: 392 },
  "arm-vorn":    { x: 332, y: 402 },
  "arm-hinten":  { x: 176, y: 408 },
  "bein-vorn":   { x: 206, y: 520 },
  "bein-hinten": { x: 280, y: 524 },
  schwanz:       { x: 344, y: 468 },
  ball:          { x: 140, y: 624 },
};

/**
 * Zeichenreihenfolge, von hinten nach vorn.
 * Regel aus wissen/2026-12-13-2d-figuren-animieren.md: abgewandte
 * Gliedmassen unter den Rumpf, zugewandte darueber.
 */
export const REIHENFOLGE = [
  "schwanz", "arm-hinten", "bein-hinten",
  "rumpf",
  "bein-vorn", "arm-vorn", "kopf",
];

/**
 * Unterteilung der Gliedmassen in Ober- und Unterteil.
 *
 * NICHT durch erneutes Schneiden der Pfade, sondern durch zwei ueberlappende
 * Beschneidungsbereiche auf DEMSELBEN Teil. Das loest zwei Probleme auf
 * einmal:
 *
 *   - Der Ueberstand (2-5 px laut wissen/) entsteht von selbst, weil sich die
 *     beiden Bereiche an der Schnittlinie ueberlappen. Beim Drehen klafft
 *     nichts auf.
 *   - Es muessen keine Pfade zerlegt werden. Eine Pfadgeometrie exakt zu
 *     teilen ist aufwendig und fehleranfaellig; ein Beschneidungsbereich ist
 *     ein Rechteck.
 *
 * `winkel` dreht die Schnittlinie: 0 schneidet waagerecht. Ein Glied, das
 * schraeg vom Koerper weg zeigt, muss quer zu seiner Richtung geteilt werden -
 * sonst liegt das Knie diagonal im Bein.
 *
 * NICHT SCHAETZEN. rotate(w) bildet die lokale +y-Achse auf (-sin w, cos w)
 * ab; diese Achse muss vom Gelenk zur Hand beziehungsweise zum Fuss zeigen.
 * Also winkel = atan2(-dx, dy) in Grad, mit (dx, dy) vom Gelenk zum Ende des
 * Glieds. Beim ersten Versuch waren alle vier Vorzeichen falsch, und die
 * Schnittlinie lag quer statt senkrecht zum Glied - die Gliedmassen zerfielen.
 */
export const GLIEDER = {
  "arm-hinten":  { gelenk: { x: 138, y: 454 }, winkel: 40, ueberstand: 7 },
  "arm-vorn":    { gelenk: { x: 388, y: 374 }, winkel: -117, ueberstand: 7 },
  "bein-vorn":   { gelenk: { x: 173, y: 555 }, winkel: 40, ueberstand: 8 },
  "bein-hinten": { gelenk: { x: 290, y: 587 }, winkel: -9, ueberstand: 8 },
};
