/**
 * WIE TIEF GEHT DIE HOCKE, OHNE DASS DIE FUESSE ABHEBEN?
 *
 * Anlass: Das Ducken sollte so tief werden, dass eine Flanke darueber
 * passt. Hueftsenkung (`hub`) und Kniebeugung wurden dafuer BEIDE
 * erhoeht - und der Wolf schwebte. Denn die beiden ziehen gegeneinander:
 *
 *   hub senkt die Huefte, und mit ihr den ganzen Koerper
 *   die Kniebeugung HEBT den Fuss zur Huefte hin
 *
 * Wer beides erhoeht, bekommt eine Figur, die die Beine anzieht und in
 * der Luft hockt. Gesucht ist das Paar, bei dem die Sohle da bleibt, wo
 * sie im Stand war, und die Figur trotzdem moeglichst niedrig wird.
 *
 * Das ist nichts zum Ausrechnen - die Beinlaengen, die Drehpunkte und
 * die Reihenfolge der Teile stecken alle mit drin. Also gemessen: ein
 * Raster aus hub x Knie rendern, je Bild die Unterkante und die Hoehe
 * der deckenden Flaeche zaehlen, und die Zeile nehmen, bei der die
 * Sohle steht.
 *
 * Aufruf: node werkzeug/hocke-messen.mjs [--bogen]
 *   --bogen schreibt zusaetzlich ausgabe/hocke-bogen.png zum Hinsehen.
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");
const ORT = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Hueftsenkung in Rig-Punkten. 0 = Stand. */
const HUB = [0, 12, 20, 28, 36, 44, 52, 60];
/** Kniebeugung des nahen Beins in Grad. Das ferne folgt mit 80 %. */
const KNIE = [0, 20, 35, 50, 65, 80, 95, 110];

async function bild(bau, geladen, pose) {
  const { breite: b, hoehe: h } = bau.BILD;
  const svg = figurSvg(geladen, pose, bau,
    { breite: b, hoehe: h, rand: 0, saum: 0,
      rahmen: { x: 0, y: 0, breite: b, hoehe: h } });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: b } }).render().asPng();
  return { png, b, h };
}

/** Oberste und unterste deckende Zeile eines RGBA-Puffers. */
function kanten(daten, b, h) {
  let oben = null, unten = null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      if (daten[(y * b + x) * 4 + 3] > 24) {
        if (oben === null) oben = y;
        unten = y;
        break;
      }
    }
  }
  return { oben, unten };
}

export async function hockeMessen({ regeln = "kunst/vorlage/regeln-rig.mjs",
                                    teile = "teile-rig-figur", bogen = false } = {}) {
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);

  // Der Stand ist das Mass aller Dinge: An SEINER Sohle wird gemessen.
  const stand = await bild(bau, geladen, {});
  const sRoh = await sharp(stand.png).ensureAlpha().raw().toBuffer();
  const sKante = kanten(sRoh, stand.b, stand.h);
  const sohleStand = sKante.unten;
  const hoeheStand = sKante.unten - sKante.oben + 1;

  const zeilen = [];
  const kacheln = [];
  for (const hub of HUB) {
    for (const knie of KNIE) {
      const pose = {
        hub,
        "bein-vorn-u": knie, "bein-hinten-u": Math.round(knie * 0.8),
        // Der Hueftwinkel geht mit, sonst steht das Knie vor dem Bauch.
        "bein-vorn": -Math.round(knie * 0.5), "bein-hinten": Math.round(knie * 0.42),
      };
      const { png, b, h } = await bild(bau, geladen, pose);
      const roh = await sharp(png).ensureAlpha().raw().toBuffer();
      const k = kanten(roh, b, h);
      if (k.oben === null) continue;
      const hoehe = k.unten - k.oben + 1;
      zeilen.push({
        hub, knie,
        sohle: k.unten - sohleStand,          // >0 = tiefer, <0 = schwebt
        hoehe,
        anteil: +(hoehe / hoeheStand).toFixed(3),
      });
      if (bogen) kacheln.push({ png, b, h, name: `hub ${hub} knie ${knie}` });
    }
  }

  return { sohleStand, hoeheStand, zeilen, kacheln };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bogen = process.argv.includes("--bogen");
  const { hoeheStand, zeilen } = await hockeMessen({ bogen });
  console.log(`Stand: ${hoeheStand} px hoch\n`);
  console.log("  hub  knie   Sohle   Hoehe  Anteil");
  // Nur die Zeilen zeigen, bei denen die Sohle wirklich steht: +-6 px.
  const stehend = zeilen.filter((z) => Math.abs(z.sohle) <= 6);
  for (const z of stehend.sort((a, b) => a.anteil - b.anteil)) {
    console.log(`  ${String(z.hub).padStart(3)}  ${String(z.knie).padStart(4)}`
      + `  ${String(z.sohle).padStart(5)}  ${String(z.hoehe).padStart(6)}`
      + `  ${z.anteil.toFixed(3)}`);
  }
  if (!stehend.length) console.log("  keine Paarung haelt die Sohle - Raster erweitern");
  else {
    const b = stehend.sort((a, b) => a.anteil - b.anteil)[0];
    console.log(`\ntiefste Hocke mit stehender Sohle: hub ${b.hub}, Knie ${b.knie}`
      + ` -> ${(b.anteil * 100).toFixed(0)} % der Standhoehe`);
  }
}
