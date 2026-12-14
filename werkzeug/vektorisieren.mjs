/**
 * Wandelt ein vorhandenes Bild in echte Vektorkurven.
 *
 *   node werkzeug/vektorisieren.mjs <quelle.png> [zielname]
 *
 * Zweck: Der Wolf existiert bereits und sieht richtig aus - nur als
 * Pixelbild. Statt ihn von Hand nachzubauen (der erste Versuch sah dem
 * Maskottchen nicht aehnlich), wird das vorhandene Bild nachgezeichnet.
 * Dann ist es per Konstruktion dieselbe Figur.
 *
 * Ergebnis in kunst/vorlage/:
 *   <name>.svg        die Kurven
 *   <name>-probe.png  zurueckgerendert, zum Vergleich mit dem Original
 *
 * Die Einstellungen sind auf flaechige Cartoon-Grafik mit harter Kontur
 * abgestimmt - viele Farben braucht es nicht, saubere Kanten dafuer umso mehr.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { basename, extname } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { vectorize, ColorMode, Hierarchical, PathSimplifyMode } =
  require("@neplex/vectorizer");
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const ZIEL = ORT + "kunst/vorlage";

export const EINSTELLUNG = {
  colorMode: ColorMode.Color,
  colorPrecision: 8,      // wie fein Farbtoene getrennt werden
  filterSpeckle: 6,       // Flecken unter dieser Groesse verschwinden
  spliceThreshold: 45,
  cornerThreshold: 55,    // ab welchem Winkel eine Ecke eine Ecke bleibt
  hierarchical: Hierarchical.Stacked,
  mode: PathSimplifyMode.Spline,
  layerDifference: 10,
  lengthThreshold: 4,
  maxIterations: 2,
  pathPrecision: 4,
};

/**
 * Markenpalette. Vor dem Nachzeichnen wird jedes Pixel auf den naechsten
 * dieser Werte gezogen. Ohne diesen Schritt zerfaellt eine weiche Schattierung
 * in Dutzende Pfade, und das Ergebnis laesst sich nicht in Koerperteile
 * zerlegen. Mit ihm entstehen flaechige Formen in genau den Farben, die
 * der Markenleitfaden vorgibt.
 */
export const PALETTE = [
  [0x18, 0x18, 0x1B], [0xFF, 0xFF, 0xFF], [0xEF, 0xED, 0xE8],
  [0xB9, 0xBF, 0xC7], [0x9A, 0xA1, 0xAA], [0x7C, 0x83, 0x8C],
  [0xBF, 0x0B, 0x02], [0x8F, 0x08, 0x01],
  [0x3C, 0x97, 0xD4], [0xE4, 0x67, 0x5C], [0xC0, 0x8A, 0x8A],
];

/**
 * MEHRHEITSFILTER - was das Quantisieren anrichtet, wieder einsammeln.
 *
 * Eine weiche Schattierung laeuft langsam ueber die Entscheidungsgrenze
 * zwischen zwei Palettenfarben. Wo sie das tut, entscheidet das Rauschen
 * des Bildes Pixel fuer Pixel, auf welche Seite es faellt - und aus dem
 * sanften Verlauf wird ein Pfeffer-und-Salz-Feld. Nachgezeichnet wird
 * daraus eine Wolke aus Dutzenden winziger Flecken in beinahe gleichen
 * Grautoenen. Am Schwanz war genau das zu sehen.
 *
 * Der Filter setzt jedes Pixel auf die Farbe, die in seiner Umgebung am
 * haeufigsten vorkommt. Einzelne Ausreisser verschwinden darin, grosse
 * Flaechen bleiben, und die Grenze zwischen zwei Flaechen wird glatt.
 *
 * Gemessen an der Schwanzvorlage (698 px breit): ohne Filter 153 Farben im
 * Nachzeichnen, mit Radius 4 noch 42. Die schwarze Kontur ueberlebt; ab
 * Radius 8 beginnt sie aufzureissen. Deshalb ein Radius im Verhaeltnis zur
 * Bildbreite statt einer festen Zahl - die Stoerung waechst mit dem Bild.
 *
 * Weichzeichnen VOR dem Quantisieren waere der naheliegende Gedanke und
 * wurde erprobt: Es loest die Kontur auf, bei Radius 6 ist sie weg. Die
 * Stoerung sitzt NACH dem Quantisieren, und dort gehoert sie behoben.
 */
function mehrheitsfilter(felder, breite, hoehe, radius) {
  const aus = new Uint8Array(felder.length);
  const zaehler = new Int32Array(PALETTE.length);
  for (let y = 0; y < hoehe; y++) {
    for (let x = 0; x < breite; x++) {
      zaehler.fill(0);
      for (let j = Math.max(0, y - radius); j <= Math.min(hoehe - 1, y + radius); j++)
        for (let i = Math.max(0, x - radius); i <= Math.min(breite - 1, x + radius); i++)
          zaehler[felder[j * breite + i]]++;
      // Gleichstand faellt auf die eigene Farbe zurueck, nicht auf die
      // erste der Palette - sonst wandert eine Flaeche bei jedem Durchlauf.
      let beste = felder[y * breite + x], meiste = zaehler[beste];
      for (let k = 0; k < zaehler.length; k++)
        if (zaehler[k] > meiste) { meiste = zaehler[k]; beste = k; }
      aus[y * breite + x] = beste;
    }
  }
  return aus;
}

async function aufPalette(quelle, glaetten = true) {
  const { data, info } = await sharp(quelle).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: breite, height: hoehe } = info;
  const felder = new Uint8Array(breite * hoehe);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    let beste = 0, abstand = Infinity;
    for (let k = 0; k < PALETTE.length; k++) {
      const [r, g, b] = PALETTE[k];
      // Quadrierter Abstand reicht - die Wurzel aendert die Reihenfolge nicht.
      const d = (data[i] - r) ** 2 + (data[i + 1] - g) ** 2 + (data[i + 2] - b) ** 2;
      if (d < abstand) { abstand = d; beste = k; }
    }
    felder[p] = beste;
  }

  const radius = glaetten === true ? Math.max(2, Math.round(breite / 175))
    : Number(glaetten) || 0;
  const gefiltert = radius ? mehrheitsfilter(felder, breite, hoehe, radius) : felder;

  for (let p = 0; p < felder.length; p++) {
    const [r, g, b] = PALETTE[gefiltert[p]];
    data[p * 4] = r; data[p * 4 + 1] = g; data[p * 4 + 2] = b;
  }
  return sharp(data, { raw: { width: breite, height: hoehe, channels: 4 } })
    .png().toBuffer();
}

export async function vektorisieren(quelle, name,
  { palette = false, glaetten = true } = {}) {
  const roh = palette
    ? await aufPalette(quelle, glaetten)
    : await sharp(quelle).png().toBuffer();
  const svg = await vectorize(roh, EINSTELLUNG);
  await mkdir(ZIEL, { recursive: true });
  await writeFile(`${ZIEL}/${name}.svg`, svg, "utf8");

  // Zurueckrendern: Nur so laesst sich beurteilen, ob die Kurven das
  // Original treffen. Die SVG-Datei selbst sagt darueber nichts.
  const { width } = await sharp(quelle).metadata();
  const probe = new Resvg(svg, { fitTo: { mode: "width", value: width } })
    .render().asPng();
  await writeFile(`${ZIEL}/${name}-probe.png`, probe);

  // Nur Pfade mit Geometrie zaehlen. vtracer schreibt zu jeder Farbflaeche
  // auch leere Platzhalter (<path d=""/>); sie mitzuzaehlen laesst das
  // Ergebnis drei- bis viermal so gross wirken, wie es ist.
  return {
    svg: svg.length,
    pfade: (svg.match(/<path\b[^>]*\sd="[^"]+"/g) ?? []).length,
    leer: (svg.match(/<path\b[^>]*\sd=""/g) ?? []).length,
  };
}

const direkt = process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]));
if (direkt) {
  const quelle = process.argv[2];
  if (!quelle) {
    console.error("Aufruf: node werkzeug/vektorisieren.mjs <quelle.png> [zielname]");
    process.exit(1);
  }
  const name = process.argv[3] ?? basename(quelle, extname(quelle));
  const palette = process.argv.includes("--palette");
  // --glatt=0 schaltet den Mehrheitsfilter ab, --glatt=6 setzt den Radius
  // von Hand. Ohne Angabe richtet er sich nach der Bildbreite.
  const glattArg = process.argv.find((a) => a.startsWith("--glatt="));
  const glaetten = glattArg ? Number(glattArg.split("=")[1]) : true;
  vektorisieren(quelle, name, { palette, glaetten })
    .then(({ svg, pfade, leer }) => {
      console.log(`ok: kunst/vorlage/${name}.svg  (${pfade} Pfade`
        + (leer ? `, ${leer} leere` : "") + `, ${Math.round(svg / 1024)} KB)`);
      console.log(`    kunst/vorlage/${name}-probe.png  zum Vergleich ansehen`);
    })
    .catch((e) => { console.error(e); process.exit(1); });
}
