/**
 * Stellt die Vektorfigur neben die Vorlage.
 *
 *   node werkzeug/vergleich.mjs [pose]
 *
 * Erzeugt ausgabe/vergleich.png - drei Felder:
 *   links   die generierte Vorlage aus dem Website-Projekt
 *   mitte   der aktuelle Stand der Vektorfigur, auf gleiche Hoehe gebracht
 *   rechts  beides uebereinander, Figur halbdurchsichtig
 *
 * Das dritte Feld ist das eigentliche Werkzeug. Nebeneinander sieht man,
 * DASS etwas nicht stimmt; uebereinander sieht man, WO und um wie viel.
 *
 * Warum als Werkzeug und nicht einmalig von Hand: Die erste Fassung der
 * Figur wurde aus dem Gedaechtnis gebaut und sah dem Maskottchen nicht
 * aehnlich. Jede weitere Runde wird gegen die Vorlage geprueft, nicht
 * gegen eine Erinnerung daran.
 */
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { wolfSvg } from "../kunst/wolf.mjs";
import { stehPose } from "../kunst/laufzyklus.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const VORLAGE = ORT + "kunst/vorlage/spieler-wolf.png";
const AUS = ORT + "ausgabe";

async function main() {
  await mkdir(AUS, { recursive: true });

  const vorlage = sharp(VORLAGE);
  const { width: vb, height: vh } = await vorlage.metadata();

  // Figur auf dieselbe Hoehe bringen wie die Vorlage
  const breite = Math.round(vh * (200 / 240));
  const svg = wolfSvg(stehPose(0), { breite, hoehe: vh });
  const figur = new Resvg(svg, { fitTo: { mode: "height", value: vh } }).render().asPng();

  // Ueberlagerung: Die Figur so skalieren, dass ihre Koerperhoehe der
  // Vorlage entspricht. In der Vorlage reicht der Wolf von Ohrspitze y=28
  // bis Schuhsohle y=655; in der Figur von y=10 bis y=232 im viewBox-Mass.
  const UEBER = { vorlageOben: 28, vorlageUnten: 655, figurOben: 10, figurUnten: 232,
                  vorlageMitteX: 215 };
  const maszstab = (UEBER.vorlageUnten - UEBER.vorlageOben)
                 / (UEBER.figurUnten - UEBER.figurOben);
  const uHoehe = Math.round(240 * maszstab);
  const uBreite = Math.round(200 * maszstab);
  const uSvg = wolfSvg(stehPose(0), { breite: uBreite, hoehe: uHoehe });
  const uFigur = await sharp(
    new Resvg(uSvg, { fitTo: { mode: "height", value: uHoehe } }).render().asPng(),
  ).ensureAlpha().composite([{
    input: Buffer.from([255, 255, 255, Math.round(255 * 0.45)]),
    raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in",
  }]).png().toBuffer();

  // Die skalierte Figur ist groesser als der Vorlagen-Ausschnitt und kann
  // links darueber hinausragen. Deshalb eine Leinwand, die beides fasst.
  const uLinks = Math.round(UEBER.vorlageMitteX - uBreite / 2);
  const uOben = Math.round(UEBER.vorlageOben - UEBER.figurOben * maszstab);
  const minX = Math.min(0, uLinks);
  const minY = Math.min(0, uOben);
  const uGesamtB = Math.max(vb, uLinks + uBreite) - minX;
  const uGesamtH = Math.max(vh, uOben + uHoehe) - minY;

  const ueber = await sharp({
    create: { width: uGesamtB, height: uGesamtH, channels: 4,
              background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite([
      { input: await vorlage.toBuffer(), left: -minX, top: -minY },
      { input: uFigur, left: uLinks - minX, top: uOben - minY },
    ])
    .png().toBuffer();

  const abstand = 24;
  const hoehe = Math.max(vh, uGesamtH);
  await sharp({
    create: {
      width: vb + breite + uGesamtB + abstand * 4, height: hoehe + abstand * 2,
      channels: 4, background: { r: 236, g: 238, b: 241, alpha: 1 },
    },
  })
    .composite([
      { input: await vorlage.toBuffer(), left: abstand, top: abstand },
      { input: figur, left: abstand * 2 + vb, top: abstand },
      { input: ueber, left: abstand * 3 + vb + breite, top: abstand },
    ])
    .png()
    .toFile(`${AUS}/vergleich.png`);

  console.log(`ok: ausgabe/vergleich.png  (Vorlage ${vb}x${vh} | Figur ${breite}x${vh} `
    + `| Ueberlagerung Massstab ${maszstab.toFixed(2)})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
