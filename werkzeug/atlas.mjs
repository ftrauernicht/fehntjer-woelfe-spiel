/**
 * ATLAS BAUEN - aus dem Rig werden Texturen.
 *
 * Phaser arbeitet mit Texturen, nicht mit SVG. Das steht so in ADR 0006,
 * und der Satz dort lautet: "das Bauskript ist Pflicht, kein Komfort".
 * Das hier ist dieses Skript.
 *
 * WICHTIG, DAMIT DIE RICHTUNG KLAR BLEIBT:
 * Das Rig ist und bleibt die Quelle. Hier wird nichts gestaltet und nichts
 * nachgebessert. Aendert sich eine Animation, aendert sie sich in
 * kunst/animationen.mjs, und dieses Skript laeuft neu. Die Animations-Schau
 * bleibt das Abnahmewerkzeug (ADR 0011), nicht der Atlas.
 *
 * Alle Masse stammen aus ADR 0013 und sind dort begruendet.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { poseBei } from "../kunst/animation.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url).pathname.replace(/^\//, "");

/* ------------------------------------------------------------------ Masse */

/** Scheitel bis Sohle im Rig. Gemessen, nicht geschaetzt. @see ADR 0013 */
const STAND_IM_RIG = 731;
/** Spielpixel im Stand. @see ADR 0013 */
const STAND_IM_SPIEL = 96;
/** Doppelt rendern, im Spiel halb anzeigen - sonst ist der Wolf auf
 *  hochaufloesenden Bildschirmen weich. */
const ZOOM = 2;

/**
 * Der Bildausschnitt, in Rig-Koordinaten.
 *
 * Gemessen ueber ALLE dreizehn Animationen: x -34..619, y -65..821.
 * Oben ragt `abdruck` heraus (die Streckung beim Absprung), unten `gehen`
 * und `landung`. Plus sechs Pixel Luft, damit kein Saum am Rand klebt.
 *
 * Jedes Bild benutzt DENSELBEN Ausschnitt. Das ist der ganze Trick: Die
 * Figur liegt dadurch in allen 160 Bildern an derselben Stelle, und der
 * Sprite zappelt beim Animationswechsel nicht.
 */
const AUSSCHNITT = { x: -40, y: -71, breite: 666, hoehe: 899 };

/** Bodenkontakt im Stand, in Rig-Koordinaten. @see ADR 0013 */
const SOHLE_Y = 779;
/** Mitte der Standflaeche (wo die Schuhe aufsetzen), in Rig-Koordinaten. */
const SOHLE_X = 363;

/**
 * Wie viele Bilder je Animation.
 *
 * Die Zahl haengt daran, WIE VIEL sich bewegt, nicht wie lange es dauert.
 * RUHIGE BEWEGUNG BRAUCHT NICHT WENIGER BILDER. Hier stand einmal das
 * Gegenteil, und `idle` lief mit 4,4 Bildern je Sekunde: Am Schwanz sah der
 * Eigentuemer jeden Sprung. Seitdem mindestens 16 je Sekunde, im Lauf 30.
 * Nach oben begrenzt das Blatt: 4096 Punkte Hoehe, das sind 17 Zeilen.
 *
 * Diese Werte sind ein Anfang. Sie werden am laufenden Spiel nachgestellt,
 * nicht an dieser Tabelle - genau wie die Zeiten selbst (ADR 0010).
 */
const BILDER = {
  idle: 72, gehen: 18, rennen: 16,
  hocke: 4, ducken: 7, abdruck: 4, scheitel: 6, fallen: 8, landung: 5, schuss: 12, autsch: 10, jubel: 18,
  fragen: 38, uhr: 61, strecken: 35, "fuss-wippen": 32, umsehen: 38,
};

/* ------------------------------------------------------------------- Bau */

const masz = (STAND_IM_SPIEL / STAND_IM_RIG) * ZOOM;
const BREITE = Math.round(AUSSCHNITT.breite * masz);
const HOEHE = Math.round(AUSSCHNITT.hoehe * masz);

/**
 * Bei einer SCHLEIFE ist das letzte Bild dasselbe wie das erste - es wird
 * weggelassen, sonst stockt der Zyklus eine Bildlaenge lang. Bei einer
 * EINMALIGEN Animation gehoert das Schlussbild dazu, denn dort steht die
 * Figur danach.
 */
function zeiten(anim, n) {
  const t = [];
  for (let i = 0; i < n; i++) t.push(anim.schleife ? i / n : i / (n - 1));
  return t;
}

async function bauen() {
  const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
  await mkdir(ZIEL, { recursive: true });

  const auftrag = [];
  for (const [name, anim] of Object.entries(ANIMATIONEN)) {
    const n = BILDER[name];
    if (!n) throw new Error(`Keine Bildzahl fuer "${name}" - BILDER in atlas.mjs ergaenzen`);
    for (const [i, t] of zeiten(anim, n).entries())
      auftrag.push({ name, anim, i, t, schluessel: `${name}-${String(i).padStart(2, "0")}` });
  }

  // Spalten so, dass das Blatt unter 4096 px breit bleibt - darunter kann
  // jede Grafikkarte der letzten zehn Jahre es als eine Textur halten.
  const spalten = Math.max(1, Math.floor(4096 / BREITE));
  const zeilen = Math.ceil(auftrag.length / spalten);

  const kacheln = [];
  const rahmen = {};
  for (const [k, a] of auftrag.entries()) {
    const svg = figurSvg(teile, poseBei(a.anim, a.t), BAU, {
      breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe,
      hintergrund: "none", rahmen: AUSSCHNITT,
    });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();
    const links = (k % spalten) * BREITE;
    const oben = Math.floor(k / spalten) * HOEHE;
    kacheln.push({ input: await sharp(png).resize(BREITE, HOEHE, { fit: "fill" }).toBuffer(),
                   left: links, top: oben });
    rahmen[a.schluessel] = {
      frame: { x: links, y: oben, w: BREITE, h: HOEHE },
      rotated: false, trimmed: false,
      spriteSourceSize: { x: 0, y: 0, w: BREITE, h: HOEHE },
      sourceSize: { w: BREITE, h: HOEHE },
    };
  }

  const blattB = spalten * BREITE, blattH = zeilen * HOEHE;
  await sharp({ create: { width: blattB, height: blattH, channels: 4,
                          background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(kacheln).png({ compressionLevel: 9 }).toFile(ZIEL + "wolf.png");

  // --- Was Phaser liest (TexturePacker-Format, nativ unterstuetzt)
  await writeFile(ZIEL + "wolf.json", JSON.stringify({
    frames: rahmen,
    meta: { app: "werkzeug/atlas.mjs", image: "wolf.png", format: "RGBA8888",
            size: { w: blattB, h: blattH }, scale: "1" },
  }, null, 1) + "\n");

  /**
   * --- Was die SPIELLOGIK liest.
   * Bewusst eine eigene Datei: Phasers Atlasformat kennt keine Dauer, keine
   * Schleife und keinen Anker. ADR 0006 verlangt, dass die Spiellogik Phaser
   * nicht kennt - dann darf sie auch nicht aus Phasers Datei lesen.
   */
  const anker = {
    x: (SOHLE_X - AUSSCHNITT.x) / AUSSCHNITT.breite,
    y: (SOHLE_Y - AUSSCHNITT.y) / AUSSCHNITT.hoehe,
  };
  const animationen = {};
  for (const [name, anim] of Object.entries(ANIMATIONEN)) {
    const n = BILDER[name];
    animationen[name] = {
      bilder: Array.from({ length: n }, (_, i) => `${name}-${String(i).padStart(2, "0")}`),
      dauer: anim.dauer, schleife: anim.schleife !== false,
      bildrate: Math.round((n / anim.dauer) * 1000 * 10) / 10,
    };
  }
  await writeFile(ZIEL + "wolf-animationen.json", JSON.stringify({
    hinweis: "Erzeugt von werkzeug/atlas.mjs. Nicht von Hand aendern - Quelle ist kunst/animationen.mjs.",
    hoeheImStand: STAND_IM_SPIEL, kachel: 48, zoom: ZOOM,
    bild: { breite: BREITE, hoehe: HOEHE },
    anker, animationen,
  }, null, 1) + "\n");

  return { auftrag, spalten, zeilen, blattB, blattH, anker, animationen };
}

const b = await bauen();
const { size } = await sharp(ZIEL + "wolf.png").metadata().then(async m =>
  ({ size: (await (await import("node:fs/promises")).stat(ZIEL + "wolf.png")).size }));
console.log(`\n  Atlas: ${b.auftrag.length} Bilder je ${BREITE}x${HOEHE} px`);
console.log(`  Blatt: ${b.blattB}x${b.blattH} px (${b.spalten} Spalten, ${b.zeilen} Zeilen), ${(size / 1024 / 1024).toFixed(2)} MB`);
console.log(`  Anker: ${b.anker.x.toFixed(4)} / ${b.anker.y.toFixed(4)}  (Sohlenmitte, NICHT Bildmitte)\n`);
for (const [n, a] of Object.entries(b.animationen))
  console.log(`    ${n.padEnd(13)} ${String(a.bilder.length).padStart(2)} Bilder  ${String(a.bildrate).padStart(5)} B/s  ${a.schleife ? "Schleife" : "einmal"}`);
console.log(`\n  ausgabe/atlas/wolf.png + wolf.json + wolf-animationen.json\n`);
