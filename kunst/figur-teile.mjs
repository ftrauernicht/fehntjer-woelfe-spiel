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
export const KONTUR = { farbe: "#1A1A1D", breite: 3 };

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
/** Grobe Begrenzung eines Pfades, Verschiebung eingerechnet. */
function masse(p) {
  const d = p.match(/\sd="([^"]+)"/)?.[1];
  if (!d) return null;
  const z = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
  for (let i = 0; i + 1 < z.length; i += 2) {
    const x = z[i], y = z[i + 1];
    if (x < xi) xi = x; if (x > xa) xa = x;
    if (y < yi) yi = y; if (y > ya) ya = y;
  }
  if (!Number.isFinite(xi)) return null;
  return { b: xa - xi, h: ya - yi, flaeche: (xa - xi) * (ya - yi) };
}

/**
 * Behaelt nur die tragenden Formen eines Teils.
 *
 * Kontur und Sticker-Rand gehoeren an den Umriss eines Teils, nicht an jede
 * Flaeche darin. Zwei Fehlversuche zeigen beide Enden:
 *
 *  - Ohne Filter dickt der Strich auch winzige Fellstriche und Glanzlichter
 *    zu schwarzen Flecken auf, die frei um die Figur schweben.
 *  - Mit festem Mindestmass trifft er bei der vielteiligen Brustkrause noch
 *    immer ein Dutzend Zacken, deren Striche unter dem Kinn zu einem
 *    schwarzen Balken verschmelzen.
 *
 * Deshalb wird am Teil selbst gemessen: Nur Pfade ab `anteil` der groessten
 * Flaeche im Teil tragen dessen Umriss.
 */
function nurGrosse(inhalt, mindest, anteil = 0.3) {
  const pfade = [...inhalt.matchAll(/<path\b[^>]*>/g)].map((m) => m[0]);
  const groesste = Math.max(...pfade.map((p) => masse(p)?.flaeche ?? 0), 1);
  // Die zu kleinen Pfade HERAUSNEHMEN, nicht die grossen neu zusammensetzen.
  //
  // Beim Zusammensetzen ging alles verloren, was kein <path> ist - auch die
  // <g transform>-Huelle, die ein aus fremder Vorlage uebernommenes Teil
  // erst an seinen Platz skaliert und schiebt. Fuellung und Kontur liefen
  // dadurch auseinander: Die Fuellung des Kopfes sass richtig, seine Kontur
  // wurde an den Originalkoordinaten der Herkunftsvorlage gezeichnet und zog
  // Boegen quer ueber das Trikot.
  return inhalt.replace(/<path\b[^>]*>/g, (p) => {
    const m = masse(p);
    if (!m) return "";
    return (m.b >= mindest && m.h >= mindest && m.flaeche >= anteil * groesste)
      ? p : "";
  });
}

/**
 * Umrandet ein Teil, und faerbt es auf Wunsch auch aus.
 *
 * `fuellen` entscheidet ueber die beiden Faelle:
 *
 *  - Der weisse Sticker-Rand MUSS fuellen. Er soll eine geschlossene weisse
 *    Flaeche unter der Figur sein, sonst scheint der Hintergrund durch.
 *  - Die schwarze Kontur darf NICHT fuellen. Tut sie es doch, bleibt ueberall
 *    dort Schwarz stehen, wo die Farbflaechen die ausgefuellte Form nicht
 *    ganz abdecken - bei der gezackten Brustkrause ergab das einen breiten
 *    schwarzen Balken unter dem Kinn.
 *
 * Damit entstehen die beiden Lagen, die ein ausgeschnittenes Teil braucht:
 * den weissen Sticker-Rand und die schwarze Kontur. Beide muessen beim
 * Zeichnen erzeugt werden, nicht aus der Vorlage kommen - dort sind sie je
 * EIN Pfad ueber die ganze Figur (einer weiss, einer schwarz, beide ueber
 * 100 % der Flaeche). Ein solcher Pfad kann sich nicht mit einem einzelnen
 * Arm mitbewegen, deshalb wird er beim Zerschneiden verworfen.
 */
function fassung(inhalt, farbe, breite, fuellen = true) {
  return nurGrosse(inhalt, breite * 2.5)
    .replace(/fill="[^"]*"/g, `fill="${fuellen ? farbe : "none"}"`)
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
  zeigeGelenke = false, rand = 9, rahmen = null,
} = {}) {
  // `rahmen` verschiebt und weitet den Ausschnitt, ohne eine einzige
  // Teilekoordinate anzufassen. Noetig, seit der kanonische Kopf auf dem
  // Rumpf sitzt: Er ist groesser als der erzeugte und ragte oben und
  // seitlich aus der Flaeche der Herkunftsvorlage heraus. Den Kopf dafuer
  // zu verkleinern waere falsch - sein Anteil an der Figur ist Markenregister.
  const r = rahmen ?? { x: 0, y: 0, breite, hoehe };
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
      : art === "kontur" ? fassung(inhalt, KONTUR.farbe, KONTUR.breite, false)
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
    return glied(name, fassung(inhalt, KONTUR.farbe, KONTUR.breite, false), `k${i}`)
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

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${r.breite}" height="${r.hoehe}" `
    + `viewBox="${r.x} ${r.y} ${r.breite} ${r.hoehe}">`
    + `<defs>${schnitte.join("")}</defs>`
    + (hintergrund === "none" ? "" : `<rect x="${r.x}" y="${r.y}" `
       + `width="${r.breite}" height="${r.hoehe}" fill="${hintergrund}"/>`)
    + ganz + marken + `</svg>`;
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
