/**
 * Schnittregeln fuer dreiviertel.svg (429x700).
 *
 * Quelle: erzeugte Referenzpose, Dreiviertelansicht nach rechts.
 * Nach ADR 0008 liefert dieses Bild die GLIEDMASSEN und den SCHWANZ -
 * dort stehen sie frei vom Koerper. Kopf und Trikot kommen weiter aus dem
 * kanonischen Anstoss-Bild, weil erzeugte Koepfe driften.
 *
 * Alle Koordinaten sind am Raster abgelesen, nicht geschaetzt:
 *   node werkzeug/raster.mjs kunst/vorlage/dreiviertel-probe.png 50
 */
export const BILD = { breite: 429, hoehe: 700 };

/** Deutlich roter Ton - Trikot, Hose, Schuh. Kein Fell, kein Rand. */
const istRot = (f) => {
  const m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(f ?? "");
  if (!m) return false;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return r > 140 && r > g + 45 && r > b + 45;
};

export const REGELN = [
  // Die weisse Sticker-Huelle ueberspannt die ganze Figur.
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  // Der Trikotstreifen laeuft vom Aermel bis zum Saum. Sein Mittelpunkt
  // faellt in den rechten Armbereich - er gehoert aber zum Rumpf. Zuerst
  // landete er am Arm und flog beim Drehen als roter Strich davon.
  { teil: "rumpf", farbe: "#D9B44A",
    pruef: (x, y, g, f) => istRot(f) && y > 355 && y < 600 },

  // Die Arme vor Schwanz und Kopf: Der linke liegt ueber dem Schwanz, der
  // rechte reicht in den Bereich des Rumpfes.
  //
  // `g.xMin` ist dabei kein Beiwerk: Eine grosse Schwanzflaeche reicht von
  // x=11 bis x=188 und hat ihren Mittelpunkt mitten im linken Armbereich.
  // Ohne diese Schranke dreht sich ein Stueck Schwanz mit dem Arm mit.
  { teil: "arm-vorn",    farbe: "#7B6CD9",
    pruef: (x, y, g) => x > 95 && x < 200 && y > 355 && y < 550 && g.xMin > 80 },
  { teil: "arm-hinten",  farbe: "#E85D75",
    pruef: (x, y) => x > 335 && y > 360 && y < 555 },

  { teil: "schwanz",     farbe: "#4EA8DE", pruef: (x, y) => x < 165 && y > 370 },
  { teil: "kopf",        farbe: "#F2A65A", pruef: (x, y) => y < 350 },

  { teil: "bein-vorn",   farbe: "#56C271", pruef: (x, y) => y > 555 && x < 262 },
  { teil: "bein-hinten", farbe: "#2E8B57", pruef: (x, y) => y > 555 },
  { teil: "rumpf",       farbe: "#D9B44A", pruef: () => true },
];

export const GELENKE = {
  rumpf:         { x: 258, y: 505 },
  kopf:          { x: 255, y: 355 },
  "arm-vorn":    { x: 185, y: 375 },
  "arm-hinten":  { x: 340, y: 378 },
  "bein-vorn":   { x: 215, y: 545 },
  "bein-hinten": { x: 300, y: 548 },
  // Der Schwanz haengt an seinem RECHTEN Ende am Koerper und reicht nach
  // links. Sass der Drehpunkt weiter innen, fegte der ganze Schwanz beim
  // Drehen ueber die Beine.
  schwanz:       { x: 186, y: 540 },
};

export const REIHENFOLGE = [
  "schwanz", "arm-hinten", "bein-hinten",
  "rumpf",
  "bein-vorn", "arm-vorn", "kopf",
];

/**
 * Schnittwinkel aus Gelenk und Gliedende BERECHNEN, nicht schaetzen.
 *
 * rotate(w) bildet die lokale +y-Achse auf (-sin w, cos w) ab. Diese Achse
 * muss vom Gelenk zum Ende des Glieds zeigen, damit der Unterteil-Bereich
 * die Hand beziehungsweise den Fuss enthaelt. Also w = atan2(-dx, dy).
 *
 * In der Anstoss-Vorlage standen diese Winkel zuerst von Hand darin - alle
 * vier mit falschem Vorzeichen, und die Gliedmassen zerfielen beim Drehen.
 * Deshalb wird hier gerechnet.
 */
const schnittwinkel = (gelenk, ende) => {
  const dx = ende.x - gelenk.x, dy = ende.y - gelenk.y;
  const l = Math.hypot(dx, dy);
  return Math.round((Math.atan2(-dx / l, dy / l) * 180) / Math.PI);
};

const glied = (gelenk, ende, ueberstand) =>
  ({ gelenk, winkel: schnittwinkel(gelenk, ende), ueberstand });

/** Ellbogen und Knie. `ende` ist die Pfoten- bzw. Schuhspitze. */
export const GLIEDER = {
  // Ellbogen an den Aermelsaum, nicht in die Mitte des Unterarms.
  "arm-vorn":    glied({ x: 150, y: 442 }, { x: 130, y: 525 }, 7),
  "arm-hinten":  glied({ x: 374, y: 445 }, { x: 385, y: 520 }, 7),
  // Knie dicht unter den Hosensaum. Zuerst lagen sie bei y=605 und damit
  // auf dem Stutzen - das Bein knickte am Knoechel statt am Knie.
  "bein-vorn":   glied({ x: 215, y: 585 }, { x: 205, y: 665 }, 8),
  "bein-hinten": glied({ x: 300, y: 585 }, { x: 320, y: 665 }, 8),
};
