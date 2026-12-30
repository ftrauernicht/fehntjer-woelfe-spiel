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
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { poseBei } from "../kunst/animation.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { STAND_IM_SPIEL, ZOOM, AUSSCHNITT, SOHLE_X, SOHLE_Y, BILDER, BREITE, HOEHE,
         SPALTEN, atlasAnimationen, auftraege, kachel, zeiten, NUR_BLATT } from "../kunst/atlas-raster.mjs";
import { verlustfrei, zweierPotenz } from "./auslieferung-bilder.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

// fileURLToPath statt pathname: gilt unter Windows UND Linux (Bau im Container, ADR 0054).
const ZIEL = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));

/* Masse, Ausschnitt und Bildzahlen stehen in kunst/atlas-raster.mjs - dort,
 * wo auch werkzeug/fanshop-atlas.mjs sie liest (ADR 0048). */

/* ------------------------------------------------------------------- Bau */

/** Ein Bild einer Animation, in Kachelgroesse - fuer den Atlas wie fuer die eigenen Blaetter. */
async function bildZeichnen(teile, anim, t) {
  const svg = figurSvg(teile, poseBei(anim, t), BAU, {
    breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe,
    hintergrund: "none", rahmen: AUSSCHNITT,
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();
  return sharp(png).resize(BREITE, HOEHE, { fit: "fill" }).toBuffer();
}

const rahmenBei = (links, oben) => ({
  frame: { x: links, y: oben, w: BREITE, h: HOEHE },
  rotated: false, trimmed: false,
  spriteSourceSize: { x: 0, y: 0, w: BREITE, h: HOEHE },
  sourceSize: { w: BREITE, h: HOEHE },
});

async function bauen() {
  const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
  await mkdir(ZIEL, { recursive: true });

  const auftrag = auftraege();
  const spalten = SPALTEN;
  const zeilen = Math.ceil(auftrag.length / spalten);

  const kacheln = [];
  const rahmen = {};
  for (const [k, a] of auftrag.entries()) {
    const { links, oben } = kachel(k);
    kacheln.push({ input: await bildZeichnen(teile, a.anim, a.t), left: links, top: oben });
    rahmen[a.schluessel] = rahmenBei(links, oben);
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
  for (const [name, anim] of atlasAnimationen()) {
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

  // --- Was ausgeliefert wird (ADR 0056): dasselbe Blatt verlustfrei als WebP,
  //     Bildpunkt fuer Bildpunkt gleich und gut 40 % kleiner. wolf.png bleibt
  //     fuer die Werkzeuge (fanshop-atlas, mitfahren-pruefen, kulisse-schau).
  await verlustfrei(ZIEL + "wolf.png", ZIEL + "wolf.webp");
  await titelBauen(rahmen);
  for (const name of NUR_BLATT) await eigenesBlatt(teile, name);

  return { auftrag, spalten, zeilen, blattB, blattH, anker, animationen };
}

/**
 * DER WOLF FUERS MENUE - die drei Standbilder, die Menue und Levelauswahl
 * zeigen, ausgeschnitten aus dem fertigen Blatt (also dieselben Bildpunkte).
 * Klein genug, dass das Menue nicht auf den ganzen Atlas wartet.
 *
 * Das Blatt ist 512 x 512: Eine Kantenlaenge als Zweierpotenz bekommt in
 * WebGL 1 Mipmaps (src/haupt.ts), und genau die braucht ein Wolf, der im
 * Profilschild auf ein Viertel verkleinert steht - ohne zerfasert er. Die
 * Luecke zwischen den Bildern haelt die verkleinerten Stufen auseinander.
 */
const TITEL = ["idle-00", "jubel-06", "rennen-03"];

async function titelBauen(rahmen) {
  const bilder = [];
  for (const name of TITEL) {
    const f = rahmen[name].frame;
    bilder.push({ name, png: await sharp(ZIEL + "wolf.png").extract({ left: f.x, top: f.y, width: f.w, height: f.h }).toBuffer() });
  }
  await blattBauen("wolf-titel", bilder, 2);
}

/**
 * EINE ANIMATION MIT EIGENEM BLATT, NICHT IM ATLAS (NUR_BLATT in
 * kunst/atlas-raster.mjs): bisher das Winken der Ersteinrichtung (ADR 0092).
 * Gleiches Raster, gleicher Ausschnitt, gleicher Anker wie der Atlas, nur
 * eben nicht darin. Das Menue holt es fuer die Ersteinrichtung nach, wenn
 * deren Seite steht; wer schon spielt, laedt es nie. Acht Spalten, Kanten als
 * Zweierpotenz aus demselben Grund wie bei wolf-titel.
 *
 * Dauer und Bildrate stehen mit im Blatt (`animation`): wolf-animationen.json
 * beschreibt den Atlas, und dort hat diese Animation keine Bilder. Phaser legt
 * zusaetzliche Angaben einer Atlasdatei in `texture.customData` ab.
 */
async function eigenesBlatt(teile, name) {
  const anim = ANIMATIONEN[name], n = BILDER[name];
  const bilder = [];
  for (const [i, t] of zeiten(anim, n).entries())
    bilder.push({ name: `${name}-${String(i).padStart(2, "0")}`, png: await bildZeichnen(teile, anim, t) });
  await blattBauen(`wolf-${name}`, bilder, 8, { animation: {
    bilder: bilder.map((b) => b.name), dauer: anim.dauer, schleife: anim.schleife !== false,
    bildrate: Math.round((n / anim.dauer) * 1000 * 10) / 10 } });
}

async function blattBauen(name, bilder, spalten, dazu = {}) {
  const LUECKE = 16;
  const blattB = zweierPotenz(spalten * (BREITE + LUECKE)), blattH = zweierPotenz(Math.ceil(bilder.length / spalten) * (HOEHE + LUECKE));
  const kacheln = [], frames = {};
  for (const [i, b] of bilder.entries()) {
    const links = (i % spalten) * (BREITE + LUECKE), oben = Math.floor(i / spalten) * (HOEHE + LUECKE);
    kacheln.push({ input: b.png, left: links, top: oben });
    frames[b.name] = rahmenBei(links, oben);
  }
  const png = await sharp({ create: { width: blattB, height: blattH, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(kacheln).png().toBuffer();
  await verlustfrei(png, ZIEL + `${name}.webp`);
  await writeFile(ZIEL + `${name}.json`, JSON.stringify({ frames, ...dazu,
    meta: { app: "werkzeug/atlas.mjs", image: `${name}.webp`, format: "RGBA8888", size: { w: blattB, h: blattH }, scale: "1" } }, null, 1) + "\n");
}

const b = await bauen();
const { size } = await sharp(ZIEL + "wolf.png").metadata().then(async m =>
  ({ size: (await (await import("node:fs/promises")).stat(ZIEL + "wolf.png")).size }));
console.log(`\n  Atlas: ${b.auftrag.length} Bilder je ${BREITE}x${HOEHE} px`);
console.log(`  Blatt: ${b.blattB}x${b.blattH} px (${b.spalten} Spalten, ${b.zeilen} Zeilen), ${(size / 1024 / 1024).toFixed(2)} MB`);
console.log(`  Anker: ${b.anker.x.toFixed(4)} / ${b.anker.y.toFixed(4)}  (Sohlenmitte, NICHT Bildmitte)\n`);
for (const [n, a] of Object.entries(b.animationen))
  console.log(`    ${n.padEnd(13)} ${String(a.bilder.length).padStart(2)} Bilder  ${String(a.bildrate).padStart(5)} B/s  ${a.schleife ? "Schleife" : "einmal"}`);
console.log(`\n  ausgabe/atlas/wolf.png + wolf.json + wolf-animationen.json`);
console.log(`  ausgeliefert: wolf.webp (${(statSync(ZIEL + "wolf.webp").size / 1024 / 1024).toFixed(2)} MB, verlustfrei), wolf-titel.webp + .json, wolf-winken.webp + .json (${(statSync(ZIEL + "wolf-winken.webp").size / 1024).toFixed(0)} KB)\n`);
