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
 * Der Ansatz an der Huefte - der Bezugspunkt fuer die Uebernahme.
 *
 * teile-mischen.mjs setzt ein uebernommenes Teil ueber seinen DREHPUNKT an
 * seinen Platz, nicht ueber seine Mitte. Fuer den Schwanz heisst das: der
 * Punkt, an dem er aus der Huefte kommt.
 */
export const GELENKE = {
  /**
   * y ABSICHTLICH deutlich hoeher gesetzt als der wirkliche Ansatz (520).
   *
   * teile-mischen rechnet  Ziel = Zielgelenk + Massstab * (Punkt - Quellgelenk).
   * Ein kleineres Quellgelenk-y vergroessert also den Abstand nach unten und
   * schiebt den Schwanz im Ziel TIEFER.
   *
   * Nicht hergeleitet, sondern am Bild geprueft: y=420 und y=560
   * nebeneinander gestellt, bei festem Rahmen. 420 trifft die Lage des
   * alten Schwanzes, 560 haengt zu hoch.
   *
   * Noetig ist das, weil die Quelle einen aufrechteren Stand hat als das
   * Rig - der Schwanz sitzt dort hoeher am Koerper.
   */
  schwanz: { x: 420, y: 420 },
};
