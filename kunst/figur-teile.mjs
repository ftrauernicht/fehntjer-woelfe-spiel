/**
 * Setzt die zerschnittenen Koerperteile zu einer Figur zusammen.
 *
 * Gegenstueck zu wolf.mjs: Dort ist die Figur handgeschrieben, hier besteht
 * sie aus nachgezeichneten Teilen (ADR 0007). Die Posenlogik ist dieselbe -
 * eine Pose ist ein Satz Winkel.
 *
 * GRENZE DIESER FASSUNG: Jede Gliedmasse ist EIN Teil. Arm und Bein lassen
 * sich daher nur an der Schulter beziehungsweise Huefte drehen - es gibt
 * keinen Ellbogen und kein Knie. Fuer einen ueberzeugenden Laufzyklus muessen
 * die Gliedmassen noch einmal geteilt werden. Das ist bewusst noch nicht
 * getan: Erst wenn die Referenzposen stehen, lohnt der feinere Schnitt.
 */
import { readFile } from "node:fs/promises";

const ORT = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const TEILE = ORT + "teile/";

/**
 * Drehpunkte im Koordinatensystem der Vorlage (430x660).
 * Abgelesen an den Teilgrenzen aus teile.json und von Hand nachjustiert -
 * ein Gelenk liegt nicht in der Mitte eines Teils, sondern an seinem Ansatz.
 */
export const GELENKE = {
  rumpf:         { x: 244, y: 500 },
  kopf:          { x: 240, y: 345 },
  "arm-hinten":  { x: 196, y: 362 },
  "arm-vorn":    { x: 320, y: 362 },
  "bein-hinten": { x: 208, y: 516 },
  "bein-vorn":   { x: 274, y: 516 },
  schwanz:       { x: 176, y: 468 },
  ball:          { x: 368, y: 440 },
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

export const GRUNDPOSE = {
  hub: 0, neigung: 0,
  kopf: 0, schwanz: 0,
  "arm-hinten": 0, "arm-vorn": 0,
  "bein-hinten": 0, "bein-vorn": 0,
};

let geladen = null;

/** Liest die Teil-SVGs einmal ein und behaelt nur ihren Inhalt. */
export async function teileLaden(namen = REIHENFOLGE) {
  if (geladen) return geladen;
  const paare = await Promise.all(namen.map(async (name) => {
    const roh = await readFile(`${TEILE}${name}.svg`, "utf8");
    const inhalt = roh.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    return [name, inhalt];
  }));
  geladen = Object.fromEntries(paare);
  return geladen;
}

/**
 * Baut das SVG zu einer Pose.
 * Winkel in Grad; 0 ist die Haltung der Vorlage, nicht "senkrecht".
 */
export function figurSvg(teile, pose = {}, {
  breite = 430, hoehe = 660, hintergrund = "none", zeigeGelenke = false,
} = {}) {
  const p = { ...GRUNDPOSE, ...pose };

  const glied = (name) => {
    const inhalt = teile[name];
    if (!inhalt) return "";
    const g = GELENKE[name];
    const winkel = p[name] ?? 0;
    return winkel && g
      ? `<g transform="rotate(${winkel.toFixed(2)} ${g.x} ${g.y})">${inhalt}</g>`
      : inhalt;
  };

  const koerper = REIHENFOLGE.map(glied).join("");

  const marken = zeigeGelenke
    ? Object.entries(GELENKE)
        .filter(([name]) => REIHENFOLGE.includes(name))
        .map(([, g]) =>
          `<circle cx="${g.x}" cy="${g.y}" r="7" fill="none" stroke="#FF00AA" stroke-width="3"/>`
          + `<circle cx="${g.x}" cy="${g.y}" r="2" fill="#FF00AA"/>`).join("")
    : "";

  const mitte = GELENKE.rumpf;
  const ganz = `<g transform="translate(0 ${p.hub.toFixed(2)})">`
    + `<g transform="rotate(${p.neigung.toFixed(2)} ${mitte.x} ${mitte.y})">${koerper}</g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
    + `viewBox="0 0 ${breite} ${hoehe}">`
    + (hintergrund === "none" ? "" : `<rect width="${breite}" height="${hoehe}" fill="${hintergrund}"/>`)
    + ganz + marken + `</svg>`;
}

/** Ein paar Posen zum Ansehen. Noch ohne Ellbogen und Knie - siehe oben. */
export const PROBEPOSEN = {
  ruhe: {},
  "schritt-vor": { "bein-vorn": -22, "bein-hinten": 18, "arm-vorn": 14,
                   "arm-hinten": -16, schwanz: -10, neigung: 3, hub: -4 },
  "schritt-zurueck": { "bein-vorn": 20, "bein-hinten": -20, "arm-vorn": -12,
                       "arm-hinten": 14, schwanz: 12, neigung: 3, hub: -4 },
  sprung: { "bein-vorn": -34, "bein-hinten": -14, "arm-vorn": -40,
            "arm-hinten": -46, schwanz: -24, kopf: -5, neigung: -4, hub: -16 },
  jubel: { "arm-hinten": -34, "arm-vorn": 26, kopf: 4, schwanz: -18, hub: -6 },
};
