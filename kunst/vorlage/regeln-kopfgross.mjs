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

  // --- Augen als eigene Teile ---------------------------------------
  //
  // Iris, Pupille und Glanzpunkt werden herausgeloest, damit der Blick der
  // Bewegungsrichtung folgen kann statt starr zum Spieler zu zeigen. Die
  // Lederhaut (das Weisse) und der dunkle Umriss BLEIBEN im Kopf - nur was
  // sich im Auge bewegt, wird beweglich.
  //
  // Mitgenommen wird das GANZE Auge: dunkler Umriss, Lederhaut, Iris,
  // Pupille, Glanzpunkt.
  //
  // Zuerst hatte ich nur Iris und Pupille geloest und den Umriss im Kopf
  // gelassen. Das war falsch, und man sah es sofort: Zum Blinzeln wird ein
  // Lid darueber gelegt - aber der dunkle Umriss blieb stehen, und das
  // geschlossene Auge war ein dunkler Ring mit grauer Fuellung. Ein Loch.
  //
  // Als ganzes Teil laesst sich das Auge stattdessen senkrecht
  // zusammenziehen, so wie ein echtes Lid es tut, und der Kopf mit seinem
  // Fell liegt darunter.
  //
  // Getrennt wird ueber die Breite, gemessen statt geschaetzt:
  //   nahes Auge   Kopfflaeche 348 px, Umriss 75 px  -> Schwelle 90
  //   fernes Auge                      Lederhaut 33  -> Schwelle 45
  { teil: "auge-vorn", farbe: "#7B4BD9",
    pruef: (x, y, g) => x > 240 && x < 290 && y > 195 && y < 260
      && (g.xMax - g.xMin) < 90 },
  { teil: "auge-hinten", farbe: "#A98BE8",
    pruef: (x, y, g) => x > 352 && x < 392 && y > 195 && y < 255
      && (g.xMax - g.xMin) < 45 },

  { teil: "kopf", farbe: "#F2A65A", pruef: (x, y) => y < 395 },

  // Alles unterhalb des Halses wird verworfen - falsches Trikot.
  { teil: "rest", farbe: "#555555", verwerfen: true, pruef: () => true },
];

/**
 * Halsansatz, am Raster abgelesen.
 *
 * Die Augen teilen sich den Drehpunkt des Kopfes. Dadurch erhalten sie beim
 * Uebertragen GENAU dieselbe Verwandlung wie er und sitzen hinterher an der
 * richtigen Stelle, ohne dass irgendwo ein zweiter Wert gepflegt werden
 * muss.
 */
const HALS = { x: 265, y: 390 };
export const GELENKE = { kopf: HALS, "auge-vorn": HALS, "auge-hinten": HALS };
export const REIHENFOLGE = ["kopf", "auge-hinten", "auge-vorn"];

/**
 * Welche Teile das Strichwerk DIESER Vorlage bekommen.
 *
 * Jede Vorlage traegt ihr eigenes Schwarz bei, und zwar BEVOR gemischt
 * wird - sonst saesse es in fremden Koordinaten. Begruendung in
 * werkzeug/strichwerk.mjs.
 */
export const STRICHWERK = ["kopf"];
export const GLIEDER = {};
