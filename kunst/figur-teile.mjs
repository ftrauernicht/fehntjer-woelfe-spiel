/**
 * Setzt die zerschnittenen Koerperteile zu einer Figur zusammen.
 *
 * Gegenstueck zu wolf.mjs: Dort ist die Figur handgeschrieben, hier besteht
 * sie aus nachgezeichneten Teilen (ADR 0007). Die Posenlogik ist dieselbe -
 * eine Pose ist ein Satz Winkel.
 *
 * ZWEI KNIFFE STECKEN HIER DRIN:
 *
 * 1. Gliedmassen werden nicht noch einmal geschnitten, sondern ueber ZWEI
 *    UEBERLAPPENDE BESCHNEIDUNGSBEREICHE auf demselben Teil geteilt. Der
 *    Ueberstand an den Gelenken entsteht dadurch von selbst, und es muss
 *    keine Pfadgeometrie zerlegt werden.
 *
 * 2. Der weisse Sticker-Rand wird je Teil beim Zeichnen erzeugt, nicht aus
 *    der Vorlage uebernommen. Die gemeinsame Huelle der Vorlage ist beim
 *    Zerschneiden verworfen worden; wuerde man ihre Reste mitnehmen, haengen
 *    weisse Schlieren an den Teilen. Stattdessen bekommt jedes Teil eine
 *    verbreiterte weisse Fassung unter sich.
 */
import { readFile } from "node:fs/promises";

const ORT = new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * Kontur je Teil. Sie wird beim Zeichnen erzeugt, weil die Vorlage nur EINE
 * Silhouette ueber die ganze Figur enthaelt - die kann sich nicht mit einem
 * einzelnen Arm mitbewegen.
 */
export const KONTUR = { farbe: "#1A1A1D", breite: 5 };

export const GRUNDPOSE = {
  hub: 0, neigung: 0,
  kopf: 0, schwanz: 0,
  "arm-hinten": 0, "arm-vorn": 0,
  "bein-hinten": 0, "bein-vorn": 0,
  // Beugewinkel der Untergliedmassen
  "arm-hinten-u": 0, "arm-vorn-u": 0,
  "bein-hinten-u": 0, "bein-vorn-u": 0,
};

/** Liest die Teil-SVGs ein und behaelt nur ihren Inhalt. */
export async function teileLaden(verzeichnis, namen) {
  // Beide Schreibweisen zulassen. zerschneiden.mjs rechnet ab der Wurzel
  // ("kunst/teile-x"), dieses Modul ab kunst/ ("teile-x"). Ein einmal
  // vertippter Pfad hat die Teile schon in die Repo-Wurzel geschrieben.
  verzeichnis = verzeichnis.replace(/^(\.\/)?kunst\//, "");
  const paare = await Promise.all(namen.map(async (name) => {
    const roh = await readFile(`${ORT}${verzeichnis}/${name}.svg`, "utf8");
    const inhalt = roh.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
    return [name, inhalt];
  }));
  return Object.fromEntries(paare);
}

/**
 * Macht aus Teil-Inhalt eine weisse, verbreiterte Fassung.
 * Jeder Pfad bekommt Fuellung und Kontur in Weiss; die Kontur traegt die
 * Verbreiterung. Darueber kommt spaeter die normale Fassung.
 */
/**
 * Behaelt nur Pfade, die in beiden Richtungen groesser als `mindest` sind.
 *
 * Kontur und Rand duerfen nur an den tragenden Formen entstehen. Legt man
 * sie auch auf die winzigen Detailpfade - einzelne Fellstriche, Glanzlichter
 * im Auge -, so dickt der Strich diese zu schwarzen Flecken auf, die frei um
 * die Figur herumschweben. Genau so sah der erste Versuch aus.
 */
function nurGrosse(inhalt, mindest) {
  return [...inhalt.matchAll(/<path\b[^>]*>/g)].map((m) => m[0]).filter((p) => {
    const d = p.match(/\sd="([^"]+)"/)?.[1];
    if (!d) return false;
    const z = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
    for (let i = 0; i + 1 < z.length; i += 2) {
      const x = z[i], y = z[i + 1];
      if (x < xi) xi = x; if (x > xa) xa = x;
      if (y < yi) yi = y; if (y > ya) ya = y;
    }
    return xa - xi >= mindest && ya - yi >= mindest;
  }).join("");
}

/**
 * Faerbt ein Teil einfarbig ein und dickt es per Strich auf.
 *
 * Damit entstehen die beiden Lagen, die ein ausgeschnittenes Teil braucht:
 * den weissen Sticker-Rand und die schwarze Kontur. Beide muessen beim
 * Zeichnen erzeugt werden, nicht aus der Vorlage kommen - dort sind sie je
 * EIN Pfad ueber die ganze Figur (einer weiss, einer schwarz, beide ueber
 * 100 % der Flaeche). Ein solcher Pfad kann sich nicht mit einem einzelnen
 * Arm mitbewegen, deshalb wird er beim Zerschneiden verworfen.
 */
function fassung(inhalt, farbe, breite) {
  return nurGrosse(inhalt, breite * 2.5)
    .replace(/fill="[^"]*"/g, `fill="${farbe}"`)
    .replace(/<path /g,
      `<path stroke="${farbe}" stroke-width="${breite}" stroke-linejoin="round" `
      + `stroke-linecap="round" `);
}

/**
 * Baut das SVG zu einer Pose.
 * Winkel in Grad; 0 ist die Haltung der Vorlage, nicht "senkrecht".
 */
export function figurSvg(teile, pose = {}, bau, {
  breite = 530, hoehe = 700, hintergrund = "none",
  zeigeGelenke = false, rand = 9,
} = {}) {
  const { GELENKE, REIHENFOLGE, GLIEDER = {} } = bau;
  const p = { ...GRUNDPOSE, ...pose };
  const schnitte = [];

  /**
   * Ein Glied mit Ober- und Unterteil.
   * Das Unterteil haengt IM Oberteil, damit sich die Beugung zur
   * Schulterdrehung addiert - ein Unterarm folgt dem Oberarm.
   */
  const geteilt = (name, inhalt, kennung) => {
    const t = GLIEDER[name];
    const j = t.gelenk;
    const u = t.ueberstand;
    const dreh = `translate(${j.x} ${j.y}) rotate(${t.winkel})`;

    // Oberteil: alles bis ueber die Schnittlinie hinaus
    schnitte.push(`<clipPath id="o-${kennung}"><rect x="-2000" y="-2000" `
      + `width="4000" height="${2000 + u}" transform="${dreh}"/></clipPath>`);
    // Unterteil: ab vor der Schnittlinie abwaerts
    schnitte.push(`<clipPath id="u-${kennung}"><rect x="-2000" y="${-u}" `
      + `width="4000" height="4000" transform="${dreh}"/></clipPath>`);

    const beugung = p[`${name}-u`] ?? 0;
    const unten = `<g transform="rotate(${beugung.toFixed(2)} ${j.x} ${j.y})">`
      + `<g clip-path="url(#u-${kennung})">${inhalt}</g></g>`;
    const oben = `<g clip-path="url(#o-${kennung})">${inhalt}</g>`;
    // Unterteil zuerst, damit das Oberteil die Naht ueberdeckt
    return unten + oben;
  };

  const glied = (name, inhalt, kennung) => {
    const koerperteil = GLIEDER[name] ? geteilt(name, inhalt, kennung) : inhalt;
    const g = GELENKE[name];
    const winkel = p[name] ?? 0;
    return winkel && g
      ? `<g transform="rotate(${winkel.toFixed(2)} ${g.x} ${g.y})">${koerperteil}</g>`
      : koerperteil;
  };

  // Zweimal durchlaufen: erst alle Teile als weisser Rand, dann normal.
  // Getrennte Durchlaeufe und nicht Teil fuer Teil, weil sonst der Rand des
  // Kopfes den bereits gezeichneten Rumpf wieder zudeckt.
  /**
   * `art` waehlt die Lage: "rand" weiss und fett, "kontur" schwarz und
   * schmal, "fuell" das Teil selbst.
   */
  const lauf = (art) => REIHENFOLGE.map((name, i) => {
    const inhalt = teile[name];
    if (!inhalt) return "";
    const gezeichnet =
      art === "rand"   ? fassung(inhalt, "#FFFFFF", rand)
      : art === "kontur" ? fassung(inhalt, KONTUR.farbe, KONTUR.breite)
      : inhalt;
    return glied(name, gezeichnet, `${art[0]}${i}`);
  }).join("");

  /**
   * Zeichenfolge, und warum gerade so:
   *
   * Der weisse Sticker-Rand laeuft EINMAL ueber alle Teile, vor allem
   * anderen. Je Teil gezeichnet wuerde er die schon gezeichneten Nachbarn
   * zudecken - der Rand des Kopfes loeschte die Schulter. Ein Durchlauf
   * ganz unten ergibt dagegen den Rand um die ganze Figur, so wie in der
   * Vorlage.
   *
   * Die schwarze Kontur dagegen gehoert JE TEIL unter seine Fuellung, damit
   * jedes Glied einen eigenen Umriss hat. Deshalb laufen Kontur und
   * Fuellung paarweise in der Zeichenreihenfolge.
   */
  const paare = REIHENFOLGE.map((name, i) => {
    const inhalt = teile[name];
    if (!inhalt) return "";
    return glied(name, fassung(inhalt, KONTUR.farbe, KONTUR.breite), `k${i}`)
         + glied(name, inhalt, `f${i}`);
  }).join("");

  // rand <= 0 laesst den weissen Durchlauf weg - fuer die Pruefung der
  // nackten Teile.
  const koerper = (rand > 0 ? lauf("rand") : "") + paare;

  const marken = zeigeGelenke
    ? [...Object.entries(GELENKE).filter(([n]) => REIHENFOLGE.includes(n)).map(([, g]) => [g, "#FF00AA"]),
       ...Object.values(GLIEDER).map((t) => [t.gelenk, "#00E0C0"])]
        .map(([g, farbe]) =>
          `<circle cx="${g.x}" cy="${g.y}" r="7" fill="none" stroke="${farbe}" stroke-width="3"/>`
          + `<circle cx="${g.x}" cy="${g.y}" r="2" fill="${farbe}"/>`).join("")
    : "";

  const mitte = GELENKE.rumpf;
  const ganz = `<g transform="translate(0 ${p.hub.toFixed(2)})">`
    + `<g transform="rotate(${p.neigung.toFixed(2)} ${mitte.x} ${mitte.y})">${koerper}</g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" `
    + `viewBox="0 0 ${breite} ${hoehe}">`
    + `<defs>${schnitte.join("")}</defs>`
    + (hintergrund === "none" ? "" : `<rect width="${breite}" height="${hoehe}" fill="${hintergrund}"/>`)
    + ganz + marken + `</svg>`;
}

/** Ein paar Posen zum Ansehen. Die -u-Winkel sind Ellbogen und Knie. */
export const PROBEPOSEN = {
  ruhe: {},
  "schritt-vor": {
    "bein-vorn": -22, "bein-vorn-u": 14, "bein-hinten": 18, "bein-hinten-u": -20,
    "arm-vorn": 14, "arm-vorn-u": -10, "arm-hinten": -16, "arm-hinten-u": 18,
    schwanz: -10, neigung: 3, hub: -4,
  },
  "schritt-zurueck": {
    "bein-vorn": 20, "bein-vorn-u": -22, "bein-hinten": -20, "bein-hinten-u": 16,
    "arm-vorn": -12, "arm-vorn-u": 12, "arm-hinten": 14, "arm-hinten-u": -14,
    schwanz: 12, neigung: 3, hub: -4,
  },
  sprung: {
    "bein-vorn": -34, "bein-vorn-u": 30, "bein-hinten": -14, "bein-hinten-u": -34,
    "arm-vorn": -40, "arm-vorn-u": -18, "arm-hinten": -46, "arm-hinten-u": 22,
    schwanz: -24, kopf: -5, neigung: -4, hub: -16,
  },
  jubel: {
    "arm-hinten": -34, "arm-hinten-u": -16, "arm-vorn": 26, "arm-vorn-u": 14,
    kopf: 4, schwanz: -18, hub: -6,
  },
};
