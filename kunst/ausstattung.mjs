/**
 * WELCHE FLAECHE DER FIGUR WOZU GEHOERT - fuer den Fanshop (ADR 0048).
 *
 * Die Teile des Rigs sind Nachzeichnungen mit festen Fuellfarben. Ein
 * Fanshop-Artikel aendert nicht die Teile, sondern sagt nur, in welche Farbe
 * eine BEREICH umgefaerbt wird. Welcher Pfad zu welchem Bereich gehoert,
 * entscheidet diese eine Stelle - aus Teil und Fuellfarbe, nicht aus einer
 * Liste einzelner Pfade, damit eine neue Nachzeichnung ohne Nacharbeit passt.
 *
 * Browsertauglich: kein Dateizugriff.
 */
import { lage } from "./figur-bau.mjs";

/** Die Bereiche. Die Zahl ist der Rotwert in der Bereichskarte. */
export const BEREICHE = { sonst: 0, fell: 1, trikot: 2, schuh: 3 };

const hex = (f) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(f ?? "");
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Helligkeit nach Rec. 601 - dieselbe Formel wie beim Umfaerben im Spiel. */
export const helligkeit = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

/**
 * Zu welchem Bereich gehoert ein Pfad?
 *
 *  - FELL ist grau: wenig Farbe, mittlere Helligkeit. Weiss und Creme
 *    (Schnauze, Brust, Pfoten, Schwanzspitze) sind heller und bleiben, wie
 *    sie sind - auch ein brauner Wolf hat eine helle Schnauze.
 *    Die Augen sind nie Fell: Ihre Lederhaut ist ebenfalls grau schattiert.
 *  - TRIKOT ist das Rot an Rumpf und Aermeln.
 *  - SCHUH ist das Rot an den Beinen (Stutzenring und Schuh).
 *  - Das Rosa in Ohr und Maul ist rot, gehoert aber zum Kopf und bleibt.
 *
 * Drei Grautoene sind kein Fell, alle am Bild gefunden:
 *  - Ein Glanzpunkt ist NEUTRAL grau (#BDBDBD). Das Fell der Vorlage hat immer
 *    einen Blaustich - Blau mindestens 4 ueber Rot.
 *  - Der Glanz auf der Nase hat genau das dunkle Fellgrau (#7C838C). Ihn
 *    erkennt nur die Lage: ganz im Feld NASENGLANZ (Teilkoordinaten).
 *  - Am Bein ist das Grau unterhalb des Stutzens Sohle und Sockenschatten.
 *    Fell ist dort nur, was ganz oberhalb liegt (Ruhelage des Teils, y 682).
 */
export const BEIN_FELL_BIS = 682;
export const NASENGLANZ = { x: 350, y: 250, bisX: 405, bisY: 280 };
const inFeld = (wo, f) => !!wo && wo.xi >= f.x && wo.xa <= f.bisX && wo.yi >= f.y && wo.ya <= f.bisY;

export function bereichVon(teil, fuellung, wo = null) {
  const c = hex(fuellung);
  if (!c || teil.startsWith("auge")) return "sonst";
  const [r, g, b] = c;
  const l = helligkeit(c);
  const bunt = Math.max(r, g, b) - Math.min(r, g, b);
  if (bunt < 40 && b - r >= 4 && l >= 95 && l <= 215) {
    if (teil.startsWith("bein") && wo && wo.ya > BEIN_FELL_BIS) return "sonst";
    if (teil === "kopf" && inFeld(wo, NASENGLANZ)) return "sonst";
    return "fell";
  }
  if (r > 100 && r > g * 1.6 && r > b * 1.6 && teil !== "kopf" && teil !== "schwanz")
    return teil.startsWith("bein") ? "schuh" : "trikot";
  return "sonst";
}

/**
 * Ersetzt die Fuellfarbe jedes Pfades.
 * `neu(teil, fuellung, bereich)` gibt die neue Farbe oder `undefined` fuer
 * "so lassen". Konturen und Raender setzt figurSvg selbst - die beruehrt das
 * hier nicht.
 */
export function teileUmfaerben(teile, neu) {
  const aus = {};
  for (const [teil, inhalt] of Object.entries(teile)) {
    aus[teil] = inhalt.replace(/<path\b[^>]*>/g, (pfad) => {
      const f = /fill="(#[0-9A-Fa-f]{6})"/.exec(pfad)?.[1];
      if (!f) return pfad;
      const n = neu(teil, f, bereichVon(teil, f, lage(pfad)));
      return n === undefined ? pfad : pfad.replace(`fill="${f}"`, `fill="${n}"`);
    });
  }
  return aus;
}

/** Dasselbe fuer die Gelenkscheiben, die figurSvg selbst in den Teilen anlegt. */
export function bauUmfaerben(bau, neu) {
  const scheiben = {};
  for (const [teil, s] of Object.entries(bau.SCHEIBEN ?? {})) {
    scheiben[teil] = Object.fromEntries(Object.entries(s).map(([k, v]) => {
      const n = neu(teil, v.farbe, bereichVon(teil, v.farbe));
      return [k, n === undefined ? v : { ...v, farbe: n }];
    }));
  }
  return { ...bau, SCHEIBEN: scheiben };
}

/** Die Farben der Bereichskarte: je Bereich ein Kanal, alles andere schwarz. */
export const KARTENFARBE = { fell: "#FF0000", trikot: "#00FF00", schuh: "#0000FF", sonst: "#000000" };

/**
 * DIE TEILE FUER EINE MUSTERKARTE.
 *
 * Ein Muster ist je Teil eine Handvoll Formen in Rig-Koordinaten (Ruhelage),
 * `kunst/muster/<name>.svg`, eine Gruppe `<g data-teil="...">` je Teil. Es
 * soll nur auf FELL liegen, nie auf Schnauze, Trikot oder Auge. Darum wird es
 * mit einer Maske aus genau den Fellpfaden des Teils beschnitten - dieselbe
 * Einteilung wie in der Bereichskarte.
 *
 * Die Maske steht ausserhalb der Teile in `defs`: figurSvg zeichnet jedes
 * Teil zweimal (Kontur, Fuellung) und schreibt dabei in der Kontur alle
 * Fuellfarben um. Eine Maske im Teil haette es mit umgeschrieben.
 *
 * Gezeichnet wird alles schwarz, das Muster rot. Die Maske haengt im Raum
 * des Teils und dreht darum mit Glied, Knie und Kopf mit.
 */
export function musterTeile(teile, formen) {
  const aus = {};
  let defs = "";
  const schwarz = teileUmfaerben(teile, () => "#000000");
  const maske = teileUmfaerben(teile, (t, f, b) => (b === "fell" ? "#FFFFFF" : "#000000"));
  for (const [teil, inhalt] of Object.entries(schwarz)) {
    const form = formen[teil];
    if (!form) { aus[teil] = inhalt; continue; }
    const id = `muster-${teil}`;
    defs += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-3000" y="-3000" width="6000" height="6000">`
      + `${maske[teil]}</mask>`;
    aus[teil] = inhalt + `<g mask="url(#${id})" fill="#FF0000">${form}</g>`;
  }
  return { teile: aus, defs };
}

/**
 * Liest die Gruppen `<g data-teil="...">` aus einer Muster- oder Artikeldatei.
 * Verschachtelte Gruppen darin bleiben erhalten.
 */
export function gruppenLesen(svg) {
  const aus = {};
  const start = /<g\b[^>]*\bdata-teil="([^"]+)"[^>]*>/g;
  for (let m; (m = start.exec(svg));) {
    let tiefe = 1, i = start.lastIndex;
    const tag = /<g\b[^>]*?(\/?)>|<\/g>/g;
    tag.lastIndex = i;
    for (let t; tiefe && (t = tag.exec(svg));) {
      if (t[0] === "</g>") tiefe--; else if (!t[1]) tiefe++;
      if (!tiefe) { aus[m[1]] = (aus[m[1]] ?? "") + svg.slice(i, t.index); start.lastIndex = tag.lastIndex; }
    }
  }
  return aus;
}

/**
 * WO DER KOPF IN EINEM BILD STEHT - als Matrix von Rig-Koordinaten des
 * Kopfes in Ruhe auf Rig-Koordinaten des Bildes.
 *
 * Dieselbe Kette wie in figurSvg, von innen nach aussen: Kopfdrehung um sein
 * Gelenk, Stauchung um den Boden des Ausschnitts, Neigung um die Rumpfmitte,
 * Hub. Aendert sich dort etwas, muss es sich hier mitaendern -
 * werkzeug/fanshop-atlas.mjs vergleicht deshalb bei jedem Bau ein
 * mitgezeichnetes Probestueck mit der Rechnung.
 */
export function kopfMatrix(pose, bau, rahmen) {
  const p = { hub: 0, neigung: 0, stauchung: 1, kopf: 0, ...pose };
  const k = bau.GELENKE.kopf, m = bau.GELENKE.rumpf;
  const boden = rahmen.y + rahmen.hoehe;
  const dreh = (w, cx, cy) => {
    const r = (w * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy];
  };
  const mal = (a, b) => [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  const s = p.stauchung, quer = 1 / Math.sqrt(s);
  const stauch = s === 1 ? [1, 0, 0, 1, 0, 0]
    : [quer, 0, 0, s, m.x - quer * m.x, boden - s * boden];
  return [[1, 0, 0, 1, 0, p.hub], dreh(p.neigung, m.x, m.y), stauch, dreh(p.kopf, k.x, k.y)]
    .reduce((a, b) => mal(a, b));
}

/**
 * EIN KOPF-ARTIKEL MIT OHREN DAVOR.
 *
 * Eine Kappe, die zwischen den Ohren Platz finden muss, wird zu klein und
 * sitzt obenauf wie ein Deckel - der Eigentuemer sah sie "schwebend zwischen
 * den Ohren". Getragen sitzt sie AUF dem Kopf, und die Ohren kommen davor
 * heraus. Dafuer liegen im Artikel Kopien des Kopfes, beschnitten auf je ein
 * Vieleck um ein Ohr:
 *
 *   <g data-teil="artikel"> ... </g>     der Artikel, in Rig-Koordinaten
 *   <g data-teil="ohren">                je Ohr ein Vieleck: oben grosszuegig
 *     <polygon points="..."/>            ueber die Spitze hinaus, unten an
 *   </g>                                 der Linie, wo das Ohr herauskommt
 *
 * Die Kopie ist genau der Kopf, nur oben drauf. werkzeug/fanshop-atlas.mjs
 * behaelt vom Artikel nur, was sich gegenueber dem nackten Kopf aendert -
 * die Ohren selbst fallen dabei heraus, und im Spiel scheint dort das
 * (umgefaerbte) Ohr des Atlas durch. Uebrig bleibt ihre Kontur auf dem Stoff.
 *
 * Die Kopien sind ein eigenes Teil `ohren` hinter dem Artikel, nicht Teil des
 * Artikels: figurSvg misst Kontur und Sticker-Rand an der groessten Flaeche
 * eines Teils, und neben dem ganzen Kopf waere die Kappe zu klein dafuer -
 * sie verloere ihren weissen Rand. Als eigenes Teil bekommen die Ohren die
 * Kontur, die der Kopf auch hat.
 *
 * Die Vielecke stehen als clipPath in `defs` (nicht im Teil: figurSvg zeichnet
 * jedes Teil mehrmals, und mehrmals dieselbe id waere ungueltig). Ein clipPath
 * im Raum des Benutzers dreht mit dem Kopf, weil die Gruppe, die ihn
 * benutzt, im Teil liegt.
 */
export function artikelMitOhren(svg, kopf, name = "artikel") {
  const g = gruppenLesen(svg);
  const ecken = [...(g.ohren ?? "").matchAll(/<polygon\b[^>]*\bpoints="([^"]+)"[^>]*>/g)].map((m) => m[1]);
  let defs = "", ohren = "";
  for (const [i, punkte] of ecken.entries()) {
    const id = `ohr-${name}-${i}`;
    defs += `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><polygon points="${punkte}"/></clipPath>`;
    ohren += `<g clip-path="url(#${id})">${kopf}</g>`;
  }
  return { teil: g.artikel ?? "", ohren, defs };
}

/** Der Bau fuer Artikel und Ohren: beide folgen dem Kopf. Ohne Koerper nur der Kopf. */
export function artikelBau(bau, mitKoerper) {
  return {
    ...bau,
    REIHENFOLGE: [...(mitKoerper ? bau.REIHENFOLGE : ["kopf", "auge-hinten", "auge-vorn"]), "artikel", "ohren"],
    GELENKE: { ...bau.GELENKE, artikel: bau.GELENKE.kopf, ohren: bau.GELENKE.kopf },
    FOLGT: { ...bau.FOLGT, artikel: "kopf", ohren: "kopf" },
    // Auch kleine Flaechen (Naehte, Knopf) bekommen ihre Kontur, wie in der Vorlage.
    ANTEILE: { ...bau.ANTEILE, artikel: 0.01, ohren: bau.ANTEILE?.kopf },
  };
}

/** Haengt die clipPaths eines Artikels an die defs eines fertigen SVG. */
export const mitDefs = (svg, defs) => (defs ? svg.replace("<defs>", `<defs>${defs}`) : svg);
