/**
 * Lupe: Ausschnitte der zusammengesetzten Figur gross und auf farbigem
 * Grund.
 *
 * WARUM ES DAS GIBT
 *
 * Fehler an dieser Figur sind klein - ein Fleck im Auge, eine Naht am
 * Hintern, ein paar graue Pixel im Fell. Auf dem ganzen Bild sieht man sie
 * nicht, und der Betreiber soll sie nicht fuer mich finden muessen.
 *
 * Zwei Fallen, die dieses Werkzeug zuschuettet:
 *
 *  - WEISS VOR WEISS. Zweimal habe ich ein Teil fuer zerstoert gehalten,
 *    weil seine weissen Flaechen vor weissem Grund standen. Der Grund ist
 *    deshalb ein Schalter, und `--grund=probe` zeigt zwei Ausschnitte
 *    nebeneinander: einmal auf dem Grund der Schau, einmal auf Gruen.
 *  - FESTER RAHMEN. Ein Vergleich zweier Varianten taugt nur, wenn der
 *    Ausschnitt in beiden derselbe ist. Felder werden deshalb benannt, nicht
 *    jedes Mal neu abgemessen.
 *
 * AUFRUF
 *
 *   node werkzeug/lupe.mjs <feld> [--teile=…] [--regeln=…] [--pose=…]
 *                          [--grund=…] [--zoom=4] [--rand=9] [--saum=1.5]
 *                          [--aus=…]
 *
 *   <feld>    Name aus FELDER, oder "x,y,breite,hoehe" in Vorlagenmass.
 *   --pose    Name aus PROBEPOSEN, oder JSON ({"kopf":-6,"auge-vornX":7}).
 *   --grund   Farbe, "probe" (Schau-Grund neben Gruen) oder "keiner".
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { teileLaden, figurSvg, PROBEPOSEN } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Die Stellen, an denen bisher etwas war. Mass: Vorlage, 608x780. */
export const FELDER = {
  // AM GERENDERTEN RIG GEMESSEN, nicht an den Pfaden.
  //
  // Die Pfadkoordinaten in den Teil-SVGs sind teil-lokal; teile-mischen
  // legt einen Transform darueber. Wer die d-Attribute auswertet, misst
  // die Lage VOR der Verschiebung und sucht den Ausschnitt an der
  // falschen Stelle. (Genau deshalb steht PUPILLEN in lokalem Mass und
  // LIDER in Rig-Mass - zwei Raeume, beide richtig.)
  augen:        { x: 305, y: 185, breite: 185, hoehe:  90 },
  "auge-vorn":  { x: 306, y: 186, breite:  88, hoehe:  88 },
  "auge-hinten":{ x: 442, y: 191, breite:  48, hoehe:  70 },
  kopf:         { x: 155, y:  16, breite: 405, hoehe: 435 },
  schwanz:      { x:  26, y: 344, breite: 288, hoehe: 306 },
  achsel:       { x: 225, y: 430, breite: 110, hoehe: 170 },
  "hand-vorn":  { x: 510, y: 440, breite:  95, hoehe: 105 },
  "hand-hinten":{ x: 175, y: 490, breite: 120, hoehe:  95 },
  schuhe:       { x: 190, y: 690, breite: 380, hoehe:  85 },
  ganz:         { x: -40, y: -40, breite: 700, hoehe: 860 },
};

const GRUND_SCHAU = "#F4F4F6";   // Hintergrund der Animationsschau
const GRUND_GEGEN = "#3AA655";   // Gruen - zeigt, wo wirklich nichts ist

export async function lupe({
  feld, teile = "teile-rig-figur", regeln = "kunst/vorlage/regeln-rig.mjs",
  pose = {}, grund = "probe", zoom = 4, aus = "ausgabe/lupe.png",
  // Zum Suchen: Mit rand=0 saum=0 sieht man, ob eine helle Flaeche zur
  // Zeichnung gehoert oder nur der weisse Sticker-Rand um ein Teil ist.
  rand = 9, saum = 1.5,
} = {}) {
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);
  const f = typeof feld === "string"
    ? (FELDER[feld] ?? (() => {
        const [x, y, breite, hoehe] = feld.split(",").map(Number);
        return { x, y, breite, hoehe };
      })())
    : feld;

  // In EINEM Zug rendern und dann schneiden: So ist der Ausschnitt in
  // jedem Durchlauf derselbe, egal wie die Figur steht.
  const svg = figurSvg(geladen, pose, bau, { breite: 608, hoehe: 780, rand, saum,
    rahmen: { x: -40, y: -40, breite: 700, hoehe: 860 } });
  const voll = new Resvg(svg, { fitTo: { mode: "width", value: 700 * zoom } })
    .render().asPng();

  const schnitt = {
    left: Math.round((f.x + 40) * zoom), top: Math.round((f.y + 40) * zoom),
    width: Math.round(f.breite * zoom), height: Math.round(f.hoehe * zoom),
  };
  const roh = await sharp(voll).extract(schnitt).png().toBuffer();

  const auf = async (farbe) =>
    sharp(roh).flatten({ background: farbe }).png().toBuffer();

  if (grund === "probe") {
    const a = await auf(GRUND_SCHAU), b = await auf(GRUND_GEGEN);
    await sharp({ create: { width: schnitt.width * 2 + 12, height: schnitt.height,
        channels: 4, background: "#FFFFFF" } })
      .composite([{ input: a, left: 0, top: 0 },
                  { input: b, left: schnitt.width + 12, top: 0 }])
      .png().toFile(ORT + aus);
  } else if (grund === "keiner") {
    await sharp(roh).png().toFile(ORT + aus);
  } else {
    await sharp(await auf(grund)).png().toFile(ORT + aus);
  }
  return { aus, schnitt };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const feld = args.find((a) => !a.startsWith("--")) ?? "ganz";
  const opt = Object.fromEntries(args.filter((a) => a.startsWith("--"))
    .map((a) => a.slice(2).split("=")));
  const poseRoh = opt.pose ?? "";
  const pose = poseRoh.startsWith("{") ? JSON.parse(poseRoh)
    : (PROBEPOSEN[poseRoh] ?? {});
  const { aus, schnitt } = await lupe({
    feld, pose,
    teile: opt.teile, regeln: opt.regeln, grund: opt.grund,
    zoom: Number(opt.zoom) || 4, aus: opt.aus,
    ...(opt.rand === undefined ? {} : { rand: Number(opt.rand) }),
    ...(opt.saum === undefined ? {} : { saum: Number(opt.saum) }),
  });
  console.log(`ok: ${aus}  ${schnitt.width}x${schnitt.height}`
    + (poseRoh ? `  Pose ${poseRoh}` : ""));
}
