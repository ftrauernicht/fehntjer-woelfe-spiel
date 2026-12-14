/**
 * WIE WEIT DARF DIE HUEFTE?
 *
 * Anlass: Der Schuss liest nicht, weil der Beinausschlag zu klein ist.
 * Groesser ging nicht, weil niemand gemessen hatte, ob die Hueftscheibe
 * jenseits von -46/+40 Grad noch deckt.
 *
 * loecher-zaehlen.mjs taugt dafuer NICHT: Das vergleicht gegen eine feste
 * Vorlage und zaehlt jede Bewegung des Beins als Loch. Hier geht es nicht
 * um den Abstand zur Vorlage, sondern um eine einzige Frage - reisst am
 * Gelenk etwas auf?
 *
 * Gemessen wird mit dem Gruen-Test: Die Figur auf knallgruen rendern. Was
 * gruen durchscheint, ist nicht hell gezeichnet, sondern gar nicht da.
 * Gezaehlt wird nur in einem Kreis um den Drehpunkt - was weiter draussen
 * gruen ist, ist Hintergrund und nicht das Gelenk.
 *
 * Aufruf: node werkzeug/huefte-messen.mjs [--bogen]
 *   --bogen schreibt zusaetzlich ausgabe/huefte-bogen.png zum Hinsehen.
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");
const ORT = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Radius um den Drehpunkt, in dem ein gruener Fleck ein Gelenkloch ist. */
const SPAEHKREIS = 115;
const SCHRITTE = [-34, -40, -46, -52, -58, -64, -70, -76, -82,
                   34, 40, 46, 52, 58, 64, 70, 76, 82];
/** Weiter als die Huefte je muss - fuer Arme ueber dem Kopf. */
const WEIT = [-60, -80, -100, -120, -140, -160, 60, 80, 100, 120, 140, 160];

async function bild(bau, geladen, pose) {
  const { breite: b, hoehe: h } = bau.BILD;
  const svg = figurSvg(geladen, pose, bau,
    { breite: b, hoehe: h, rand: 0, saum: 0,
      rahmen: { x: 0, y: 0, breite: b, hoehe: h } });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: b } }).render().asPng();
  return { png, b, h };
}

export async function huefteMessen({ regeln = "kunst/vorlage/regeln-rig.mjs",
                                     teile = "teile-rig-figur", bogen = false,
                                     gelenk = "bein-vorn", weit = false } = {}) {
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);
  const drehpunkt = bau.GELENKE[gelenk];
  const schritte = weit ? WEIT : SCHRITTE;
  const zeilen = [];
  const kacheln = [];

  for (const w of schritte) {
    const unten = `${gelenk}-u`;
    const pose = { [gelenk]: w, [unten]: w < 0 ? 50 : 0 };
    const { png, b, h } = await bild(bau, geladen, pose);
    const roh = await sharp(png).ensureAlpha().raw().toBuffer();

    // Gruen zaehlen: alles, was im Spaehkreis nicht deckt.
    let gruen = 0;
    const treffer = [];
    for (let y = Math.max(0, drehpunkt.y - SPAEHKREIS); y < Math.min(h, drehpunkt.y + SPAEHKREIS); y++)
      for (let x = Math.max(0, drehpunkt.x - SPAEHKREIS); x < Math.min(b, drehpunkt.x + SPAEHKREIS); x++) {
        const dx = x - drehpunkt.x, dy = y - drehpunkt.y;
        if (dx * dx + dy * dy > SPAEHKREIS * SPAEHKREIS) continue;
        if (roh[(y * b + x) * 4 + 3] < 128) { gruen++; treffer.push([x, y]); }
      }

    /**
     * Nicht jedes Gruen im Kreis ist ein Loch: Vor dem Bauch und hinter
     * dem Po ist Hintergrund, und der liegt im Kreis. Ein LOCH ist, was
     * von Figur umschlossen ist. Darum: ein Pixel zaehlt nur, wenn es in
     * allen vier Richtungen innerhalb von 60 px auf Deckung trifft.
     */
    let eingeschlossen = 0;
    const deckt = (x, y) => x >= 0 && y >= 0 && x < b && y < h && roh[(y * b + x) * 4 + 3] >= 128;
    for (const [x, y] of treffer) {
      let seiten = 0;
      for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let s = 1; s <= 60; s++)
          if (deckt(x + sx * s, y + sy * s)) { seiten++; break; }
      }
      if (seiten === 4) eingeschlossen++;
    }
    zeilen.push({ winkel: w, gruen, loch: eingeschlossen });

    if (bogen) {
      // Der Ausschnitt muss im Bild bleiben - die Schulter liegt naeher
      // am Rand als die Huefte.
      const links = Math.max(0, Math.min(bau.BILD.breite - 300, drehpunkt.x - 150));
      const oben = Math.max(0, Math.min(bau.BILD.hoehe - 300, drehpunkt.y - 150));
      kacheln.push(await sharp(png)
        .extract({ left: links, top: oben, width: 300, height: 300 })
        .flatten({ background: "#00d000" }).resize(220).toBuffer());
    }
  }

  if (bogen) {
    const K = 220, proZeile = 6;
    const zeilenZahl = Math.ceil(kacheln.length / proZeile);
    await sharp({ create: { width: K * proZeile, height: K * zeilenZahl,
                            channels: 4, background: "#ffffff" } })
      .composite(kacheln.map((input, i) => ({ input,
        left: (i % proZeile) * K, top: Math.floor(i / proZeile) * K })))
      .png().toFile(ORT + "ausgabe/huefte-bogen.png");
  }
  return zeilen;
}

if (process.argv[1]?.endsWith("huefte-messen.mjs")) {
  const i = process.argv.indexOf("--gelenk");
  const zeilen = await huefteMessen({
    bogen: process.argv.includes("--bogen"),
    weit: process.argv.includes("--weit"),
    gelenk: i >= 0 ? process.argv[i + 1] : "bein-vorn" });
  console.log("Winkel  gruen  davon eingeschlossen (= Loch)");
  for (const z of zeilen)
    console.log(String(z.winkel).padStart(5), String(z.gruen).padStart(7),
                String(z.loch).padStart(10), z.loch > 60 ? "  <-- reisst auf" : "");
}
