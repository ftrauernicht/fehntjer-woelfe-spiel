#!/usr/bin/env node
/**
 * DAS VORSCHAUBILD FUER GETEILTE LINKS (og:image, 1200x630).
 *
 *   SPIEL_URL=http://localhost:5180/ node werkzeug/link-vorschau.mjs [--port 9360] [--pose jubel] [--zeit 0.5]
 *   -> docs/link-vorschau.png
 *
 * Wer den Link zum Spiel in WhatsApp oder einem Messenger teilt, sieht dieses
 * Bild mit Titel und Beschreibung aus src/index.html (og:*, twitter:*). Die
 * Karte fuer GitHub (docs/social-preview.png, werkzeug/vorschau-bild.mjs) passt
 * dafuer nicht: Sie nennt Repo und Werkzeuge, Eltern wollen das Spiel sehen.
 *
 * Nur vorhandenes Material, nichts Generiertes (ADR 0001):
 *   - Landschaft, Moorboden und Schriftzug aus dem Hauptmenue, gezeichnet vom
 *     Spiel selbst in einem kopflosen Chrome (Seite 1200x630, Menue ohne Knoepfe);
 *   - davor der Wolf aus dem Rig, wie in vorschau-bild.mjs und im App-Symbol:
 *     als Vektor gerechnet, darum scharf, mit blauen Augen und Pfoten.
 *
 * Das Bild wird eingecheckt; werkzeug/symbol.mjs legt es bei `npm run atlas`
 * unter festem Namen neben die App-Symbole, ausgeliefert als /link-vorschau.png
 * (werkzeug/auslieferung-vite.mjs). Neu machen nur, wenn sich das Menue oder
 * der Wolf sichtbar aendert - und danach in voller Groesse ansehen.
 */
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { messChrome } from "./mess-chrome.mjs";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { ANIMATIONEN } from "../kunst/animationen.mjs";
import { poseBei } from "../kunst/animation.mjs";

const WURZEL = fileURLToPath(new URL("..", import.meta.url));
const ZIEL = join(WURZEL, "docs", "link-vorschau.png");
const arg = (name, vor) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : vor; };
const PORT = Number(arg("--port", 9360));
const POSE = arg("--pose", "jubel");
const ZEIT = Number(arg("--zeit", 0.5));
if (!ANIMATIONEN[POSE]) { console.error(`Keine Animation "${POSE}". Da sind: ${Object.keys(ANIMATIONEN).join(", ")}`); process.exit(2); }

const B = 1200, H = 630;
/** Der Wolf steht links auf dem Moor; der Boden des Menues liegt bei 640 von 720, hier also bei 560. */
const WOLF = { hoehe: 430, fussY: 566, mitteX: 250 };

/** Derselbe Ausschnitt wie im Atlas (werkzeug/atlas.mjs), im App-Symbol und in vorschau-bild.mjs. */
const AUSSCHNITT = { x: -40, y: -71, breite: 666, hoehe: 899 };

async function wolfPng() {
  const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);
  const anim = ANIMATIONEN[POSE];
  const svg = figurSvg(teile, poseBei(anim, ZEIT * anim.dauer), BAU, {
    breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe, hintergrund: "none", rahmen: AUSSCHNITT,
  });
  const roh = new Resvg(svg, { fitTo: { mode: "height", value: WOLF.hoehe * 2 } }).render().asPng();
  return sharp(roh).trim().resize({ height: WOLF.hoehe }).png().toBuffer({ resolveWithObject: true });
}

/** Das Menue ohne Knoepfe, mit grossem Schriftzug rechts - so, wie das Spiel ihn zeichnet. */
async function hintergrundPng() {
  const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
  let nr = 7e6; const offen = new Map(), alt = ws.onmessage;
  ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } else alt(e); };
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; offen.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  try {
    await cdp("Emulation.setDeviceMetricsOverride", { width: B, height: H, deviceScaleFactor: 1, mobile: false });
    await new Promise((r) => setTimeout(r, 1200));
    await werten(`(() => {
      const g = messhaken, m = g.scene.getScene("menue"), w = g.scale.width;
      m.ebene.setVisible(false);
      // Der kleine Wolf am Rand des Menues: Hier steht der grosse aus dem Rig.
      for (const o of m.children.list) if (o.type === "Image" && o.texture?.key === "wolf-titel" && o.parentContainer == null) o.setVisible(false);
      const text = (y, t, groesse, rand) => m.add.text(w * 0.63, y, t, { fontFamily: "system-ui, sans-serif", fontSize: groesse + "px",
        fontStyle: "bold", color: "#ffffff", align: "center" }).setOrigin(0.5).setStroke("#18181b", rand).setScrollFactor(0).setDepth(50);
      text(250, "Fehntjer Wölfe", 128, 18);
      text(380, "Jump’n’Run für die Jugend\\ndes SV\\u00a0Großefehn", 50, 10).setLineSpacing(8);
    })()`);
    await new Promise((r) => setTimeout(r, 600));
    const bild = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: B, height: H, scale: 1 } });
    return Buffer.from(bild.result.data, "base64");
  } finally { schliessen(); }
}

const grund = await sharp(await hintergrundPng()).resize(B, H).png().toBuffer();
const { data: wolf, info } = await wolfPng();
await sharp(grund)
  .composite([{ input: wolf, left: Math.round(WOLF.mitteX - info.width / 2), top: WOLF.fussY - info.height }])
  .png({ compressionLevel: 9 }).toFile(ZIEL);
console.log(`${B}x${H}, Wolf "${POSE}" bei ${ZEIT} (${info.width}x${info.height}) -> docs/link-vorschau.png`);
process.exit(0);
