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
import { fileURLToPath } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { poseBei } from "../kunst/animation.mjs";
import { STAND_IM_SPIEL, ZOOM, AUSSCHNITT, SOHLE_X, SOHLE_Y, BILDER, BREITE, HOEHE,
         SPALTEN, auftraege, kachel } from "../kunst/atlas-raster.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

// fileURLToPath statt pathname: gilt unter Windows UND Linux (Bau im Container, ADR 0054).
const ZIEL = fileURLToPath(new URL("../ausgabe/atlas/", import.meta.url));

/* Masse, Ausschnitt und Bildzahlen stehen in kunst/atlas-raster.mjs - dort,
 * wo auch werkzeug/fanshop-atlas.mjs sie liest (ADR 0048). */

/* ------------------------------------------------------------------- Bau */

async function bauen() {
  const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
  await mkdir(ZIEL, { recursive: true });

  const auftrag = auftraege();
  const spalten = SPALTEN;
  const zeilen = Math.ceil(auftrag.length / spalten);

  const kacheln = [];
  const rahmen = {};
  for (const [k, a] of auftrag.entries()) {
    const svg = figurSvg(teile, poseBei(a.anim, a.t), BAU, {
      breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe,
      hintergrund: "none", rahmen: AUSSCHNITT,
    });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: BREITE } }).render().asPng();
    const { links, oben } = kachel(k);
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
