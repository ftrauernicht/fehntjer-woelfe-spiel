/**
 * Schnittregeln fuer schwanz.svg (698x780) - NUR der Schwanz.
 *
 * WARUM ES DIESE VORLAGE GIBT
 *
 * Im Rig-Bild liegt der ferne Arm vor dem Schwanz. Beim Zerschneiden bekam
 * der Schwanz dadurch einen Biss - was verdeckt ist, wurde nie gezeichnet.
 * loecher-fuellen.mjs hat den Teil geschlossen, der ringsum von Schwanz
 * umgeben war; der Rest liegt am Silhouettenrand und ist nach aussen offen.
 * Dort kann Morphologie nichts mehr ausrichten.
 *
 * ADR 0008 sagt, was dann zu tun ist: das Teil aus einer Vorlage ernten, in
 * der es FREI liegt. Diese hier zeigt den Wolf mit beiden Armen ueber dem
 * Kopf - der Schwanz steht vollstaendig frei im Hintergrund.
 *
 * Alles ausser dem Schwanz wird verworfen. Der Rest der Figur ist hier
 * unbrauchbar: schlankerer Bau, kleinerer Kopf, andere Proportionen.
 */
export const BILD = { breite: 698, hoehe: 780 };

export const REGELN = [
  // Gemeinsame Huelle und Silhouette - wie ueberall unbrauchbar.
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  /**
   * Der erhobene Arm reicht in den Schwanzbereich hinein.
   *
   * Er laeuft von der Schulter bei etwa (370, 350) schraeg hinauf zur Faust
   * bei (265-345, 85-200). Ohne diese Regel landeten Faust und Unterarm im
   * Schwanz - derselbe Zuordnungsfehler wie beim Rig, nur andersherum.
   */
  { teil: "arm", farbe: "#A05BD6", verwerfen: true,
    pruef: (x, y) => y < 370 && x > 250 },

  // Der Schwanz: linke Bildhaelfte, unterhalb der Schwanzspitze.
  { teil: "schwanz", farbe: "#4EA8DE", pruef: (x, y) => x < 420 && y > 185 },

  // Alles Uebrige ist Koerper und wird nicht gebraucht.
  { teil: "rest", farbe: "#777777", verwerfen: true, pruef: () => true },
];

export const REIHENFOLGE = ["schwanz"];

/**
 * Welche Teile das Strichwerk DIESER Vorlage bekommen.
 *
 * Jede Vorlage traegt ihr eigenes Schwarz bei, und zwar BEVOR gemischt
 * wird - sonst saesse es in fremden Koordinaten. Begruendung in
 * werkzeug/strichwerk.mjs.
 */
export const STRICHWERK = ["schwanz"];

/**
 * Der Ansatz an der Huefte - der Bezugspunkt fuer die Uebernahme.
 *
 * teile-mischen.mjs setzt ein uebernommenes Teil ueber seinen DREHPUNKT an
 * seinen Platz, nicht ueber seine Mitte. Fuer den Schwanz heisst das: der
 * Punkt, an dem er aus der Huefte kommt.
 */
export const GELENKE = {
  /**
   * Der WIRKLICHE Ansatz an der Huefte.
   *
   * Hier stand zeitweise ein kuenstlich verschobener Wert, um den Schwanz
   * im Ziel tiefer zu ruecken. Das war Flickwerk an der falschen Stelle:
   * Der Drehpunkt im Ziel sass zu hoch, nicht der Ansatz in der Quelle.
   * Seit der Zieldrehpunkt am Hintern sitzt, passt der ehrliche Wert.
   *
   * Lehre: Wenn eine Korrektur an zwei Stellen moeglich ist, gehoert sie
   * an die, wo der Fehler sitzt - sonst heben sich zwei falsche Werte
   * gegenseitig auf, bis einer von beiden sich aendert.
   */
  schwanz: { x: 420, y: 520 },
};
