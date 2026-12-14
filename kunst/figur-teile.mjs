/**
 * Laedt zerschnittene Koerperteile von der Platte und reicht den
 * Figurenbau weiter.
 *
 * Der Bau selbst steht in figur-bau.mjs und ist browsertauglich. Hier liegt
 * nur, was Node braucht.
 */
import { readFile } from "node:fs/promises";

export { KONTUR, GRUNDPOSE, figurSvg } from "./figur-bau.mjs";

const ORT = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * NIMMT HERAUS, WAS EIN ZEICHENPROGRAMM ANHAENGT.
 *
 * Die Teiledateien sind normale SVGs, und sie sind ausdruecklich dafuer
 * da, von Hand bearbeitet zu werden. Inkscape, Affinity und Illustrator
 * schreiben dabei eigene Angaben mit hinein: Fensterlage, Zoomstufe,
 * aktive Ebene, Knotentypen. Fuer die Zeichnung bedeuten sie nichts.
 *
 * Der Renderer stolpert trotzdem darueber. resvg bricht die ganze Kette
 * ab - "unknown namespace prefix 'inkscape'" - weil Inkscape ein Attribut
 * wie sodipodi:docname VOR die zugehoerige xmlns-Zeile setzt und sein
 * Parser die Reihenfolge ernst nimmt. Im Browser faellt das nicht auf,
 * der ist nachsichtiger; die Animationsschau lief weiter, waehrend film,
 * lupe und abgleich scheiterten.
 *
 * Deshalb wird hier geputzt, an der einen Stelle, durch die jedes Teil
 * hereinkommt. Wer ein Teil bearbeitet, soll es einfach speichern
 * koennen und nicht erst wissen muessen, was ein Namensraum ist.
 *
 * Was NICHT angefasst wird: Pfade, Farben, Koordinaten, das Attribut
 * data-strich. Nur fremde Namensraeume und die Beschreibungsbloecke, die
 * nichts zeichnen.
 */
function aufraeumen(inhalt) {
  return inhalt
    .replace(/<sodipodi:namedview\b[\s\S]*?(?:\/>|<\/sodipodi:namedview>)/g, "")
    .replace(/<metadata\b[\s\S]*?<\/metadata>/g, "")
    .replace(/<defs\b[^>]*\/>/g, "")
    .replace(/\s(?:inkscape|sodipodi):[\w-]+="[^"]*"/g, "");
}

/** Liest die Teil-SVGs ein und behaelt nur ihren Inhalt. */
export async function teileLaden(verzeichnis, namen) {
  // Beide Schreibweisen zulassen. zerschneiden.mjs rechnet ab der Wurzel
  // ("kunst/teile-x"), dieses Modul ab kunst/ ("teile-x"). Ein einmal
  // vertippter Pfad hat die Teile schon in die Repo-Wurzel geschrieben.
  verzeichnis = verzeichnis.replace(/^(\.\/)?kunst\//, "");
  const paare = await Promise.all(namen.map(async (name) => {
    const roh = await readFile(`${ORT}${verzeichnis}/${name}.svg`, "utf8");
    const inhalt = aufraeumen(
      roh.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""));
    return [name, inhalt];
  }));
  return Object.fromEntries(paare);
}


/** Ein paar Posen zum Ansehen. Die -u-Winkel sind Ellbogen und Knie. */
/**
 * Probeposen zur Abnahme.
 *
 * Vorzeichen, am Rig nachgemessen: Negativ schwingt ein Glied nach VORN
 * (zur Schnauze hin, in Laufrichtung), positiv nach hinten. Die Beugewinkel
 * (`-u`) kommen zur Drehung des Oberglieds hinzu, nicht an ihre Stelle.
 *
 * Die ersten Werte stammten vom handgebauten Rig und waren hier zu zahm:
 * Auf den kurzen Beinen dieser Figur las sich ein Ausschlag von 20 Grad
 * nicht als Schritt. Gegenlaeufige Glieder heben sich im Gesamtbild
 * zusaetzlich auf.
 */
export const PROBEPOSEN = {
  ruhe: {},
  "schritt-vor": {
    "bein-vorn": -34, "bein-vorn-u": 20, "bein-hinten": 26, "bein-hinten-u": -30,
    "arm-vorn": 22, "arm-vorn-u": -14, "arm-hinten": -26, "arm-hinten-u": 20,
    schwanz: -8, neigung: 2, hub: -5,
  },
  "schritt-zurueck": {
    "bein-vorn": 28, "bein-vorn-u": -30, "bein-hinten": -32, "bein-hinten-u": 22,
    "arm-vorn": -24, "arm-vorn-u": 16, "arm-hinten": 22, "arm-hinten-u": -16,
    schwanz: 8, neigung: 2, hub: -5,
  },
  sprung: {
    "bein-vorn": -40, "bein-vorn-u": 34, "bein-hinten": -18, "bein-hinten-u": -38,
    "arm-vorn": -44, "arm-vorn-u": -20, "arm-hinten": -50, "arm-hinten-u": 24,
    schwanz: -14, kopf: -5, neigung: -4, hub: -18,
  },
  jubel: {
    "arm-hinten": -38, "arm-hinten-u": -18, "arm-vorn": 30, "arm-vorn-u": 16,
    kopf: 4, schwanz: -11, hub: -6,
  },
};
