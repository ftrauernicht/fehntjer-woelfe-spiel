/**
 * Schnittregeln fuer seite.svg (482x760).
 *
 * Quelle: erzeugte Referenzpose, Seitenansicht nach rechts.
 *
 * Warum diese Pose die Grundlage des Spielwolfs wird: Ein Jump'n'Run
 * scrollt seitwaerts, und die Seitenansicht ist dort der Normalfall - Sonic,
 * Mario, Mega Man und Rayman laufen alle im Profil. Siehe
 * wissen/2026-12-13-2d-figuren-animieren.md.
 *
 * Alle Koordinaten am Raster abgelesen:
 *   node werkzeug/raster.mjs kunst/vorlage/seite-probe.png 50
 */
export const BILD = { breite: 482, hoehe: 760 };

/** Deutlich roter Ton - Trikot, Hose, Schuh. Kein Fell, kein Rand. */
const istRot = (f) => {
  const m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(f ?? "");
  if (!m) return false;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return r > 140 && r > g + 45 && r > b + 45;
};

export const REGELN = [
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  // Trikotstoff NUR in der Rumpfspalte.
  //
  // In der Dreiviertelansicht durfte diese Regel ueber die ganze Breite
  // greifen - dort war nur ein schmaler Streifen betroffen. In der
  // Seitenansicht ist auch der Aermel rot und gross. Ohne die x-Schranke
  // zieht die Regel ihn zum Rumpf, er bleibt beim Drehen des Arms zurueck,
  // und das Trikot zerfaellt in schwebende rote Stuecke.
  { teil: "rumpf", farbe: "#D9B44A",
    pruef: (x, y, g, f) => istRot(f) && x > 268 && y > 385 && y < 640 },

  // Arme vor Schwanz und Kopf. `g.xMin` haelt grosse Schwanzflaechen
  // heraus, deren Mittelpunkt in den Armbereich faellt.
  { teil: "arm-vorn",    farbe: "#7B6CD9",
    pruef: (x, y, g) => x > 185 && x < 285 && y > 395 && y < 615 && g.xMin > 170 },
  { teil: "arm-hinten",  farbe: "#E85D75",
    pruef: (x, y) => x > 355 && y > 455 && y < 610 },

  { teil: "schwanz",     farbe: "#4EA8DE", pruef: (x, y) => x < 205 && y > 330 },
  { teil: "kopf",        farbe: "#F2A65A", pruef: (x, y) => y < 378 },

  // Der Hosensaum laeuft als ein langer Pfad ueber beide Beine. Sein
  // Mittelpunkt faellt in den Beinbereich, er gehoert aber zur Hose. Ohne
  // diese Regel wandert er mit einem Bein mit - und das Kopieren des fernen
  // Beins verdoppelt ihn obendrein zu einer zweiten schwebenden Klinge.
  { teil: "rumpf", farbe: "#D9B44A",
    pruef: (x, y, g) => y > 598 && y < 665 && (g.xMax - g.xMin) > 88 },

  // Dieselbe Falle wie beim Hosensaum, eine Etage tiefer: Die weissen
  // Sohlenboegen laufen als EIN Pfad unter BEIDEN Schuhen durch - 137 und
  // 119 px breit. Der breiteste echte Pfad des nahen Schuhs misst 85 px,
  // also trennt eine Schwelle bei 100 sauber.
  //
  // Verworfen, nicht dem Rumpf zugeschlagen: Das ferne Bein entsteht im
  // Rezept als abgedunkelte Kopie des nahen und bringt seine eigene Sohle
  // mit. Hier wuerde sie ein zweites Mal auftauchen.
  //
  // Dass es ueberhaupt auffiel, liegt an einem Denkfehler im Rezept: Die
  // Vorlage zeigt ZWEI echte Beine, das Rezept behandelt sie als eines
  // plus Kopie. Alles vom fernen Bein, das faelschlich im nahen landet,
  // klebt dort fuer immer und faehrt beim Drehen mit.
  { teil: "sohlen-doppelt", farbe: "#888888", verwerfen: true,
    pruef: (x, y, g) => y > 665 && (g.xMax - g.xMin) > 100 },

  { teil: "bein-vorn",   farbe: "#56C271", pruef: (x, y) => y > 612 && x < 300 },
  { teil: "bein-hinten", farbe: "#2E8B57", pruef: (x, y) => y > 612 },
  { teil: "rumpf",       farbe: "#D9B44A", pruef: () => true },
];

export const GELENKE = {
  rumpf:         { x: 290, y: 560 },
  kopf:          { x: 272, y: 372 },
  // Die Augen teilen sich den Drehpunkt des Kopfes: Sie drehen mit ihm und
  // werden zusaetzlich ueber "auge-vornX"/"-Y" verschoben, damit der Blick
  // dem Ziel folgt statt dem Spieler.
  "auge-vorn":   { x: 272, y: 372 },
  "auge-hinten": { x: 272, y: 372 },
  // Die Armdrehpunkte sitzen am OBEREN Aermelansatz, nicht in der
  // Aermelmitte. Der Aermel gehoert zum Arm und dreht mit; sitzt der
  // Drehpunkt in seiner Mitte, legt jede Drehung die Schulter frei und es
  // klafft eine Luecke zum Trikot. Weiter oben deckt der Aermel das Gelenk
  // in jeder Stellung ab.
  "arm-vorn":    { x: 238, y: 386 },
  "arm-hinten":  { x: 374, y: 452 },
  // Die Beindrehpunkte sitzen am HOSENSAUM, nicht im Becken.
  //
  // Diese Figur hat kaum sichtbares Bein: Die Hose reicht fast bis zur
  // Socke, das bewegliche Teil ist im Wesentlichen Socke plus Schuh. Dreht
  // man dieses kurze Stueck um einen Punkt 100 px weiter oben, schwingt es
  // vom Koerper weg und hinterlaesst eine Luecke, wo ein Bein sein muesste.
  "bein-vorn":   { x: 256, y: 628 },
  "bein-hinten": { x: 332, y: 630 },
  schwanz:       { x: 203, y: 505 },
};

/**
 * Lider zum Blinzeln. Die Vorlage hat keine - ein gezeichnetes Maskottchen
 * hat offene Augen, sonst nichts. Sie werden deshalb beim Zeichnen erzeugt:
 * eine Flaeche in Fellfarbe, die von oben ueber das Auge faehrt.
 *
 * Die Felder sind die gemessenen Begrenzungen der Augenteile in der
 * fertigen Figur, mit etwas Zugabe, damit kein Rand der Lederhaut
 * stehenbleibt. Gemessen am Deckkanal, nicht geschaetzt:
 *   auge-vorn    x 245-289  y 184-235
 *   auge-hinten  x 369-390  y 185-225
 */
export const LIDER = {
  "auge-vorn":   { x: 238, y: 176, breite: 60, hoehe: 68, farbe: "#9AA1AA" },
  "auge-hinten": { x: 362, y: 177, breite: 36, hoehe: 56, farbe: "#8A919A" },
};

export const REIHENFOLGE = [
  "schwanz", "arm-hinten", "bein-hinten",
  "rumpf",
  "bein-vorn", "arm-vorn", "kopf", "auge-hinten", "auge-vorn",
];

/** w = atan2(-dx, dy); siehe regeln-dreiviertel.mjs fuer die Herleitung. */
const schnittwinkel = (gelenk, ende) => {
  const dx = ende.x - gelenk.x, dy = ende.y - gelenk.y;
  const l = Math.hypot(dx, dy);
  return Math.round((Math.atan2(-dx / l, dy / l) * 180) / Math.PI);
};
const glied = (gelenk, ende, ueberstand) =>
  ({ gelenk, winkel: schnittwinkel(gelenk, ende), ueberstand });

/**
 * Nur die Arme werden unterteilt.
 *
 * Zwischen Hosensaum (y~620) und Schuh (y~690) liegen keine 70 px Bein. Ein
 * Knie darin ist bedeutungslos: Es wirkt wie ein Knoechel, und der Schuh
 * schwenkt beim Beugen wie eine Flosse. Das Bein bleibt deshalb ein Stueck
 * und dreht nur an der Huefte.
 */
export const GLIEDER = {
  "arm-vorn":    glied({ x: 236, y: 492 }, { x: 242, y: 596 }, 7),
  "arm-hinten":  glied({ x: 384, y: 508 }, { x: 390, y: 582 }, 7),
};
