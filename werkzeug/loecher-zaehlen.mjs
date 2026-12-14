/**
 * loecher-zaehlen.mjs - wo fehlt der Figur Flaeche, die die Vorlage hat?
 *
 * Der Unterschied zu abgleich.mjs: Der misst FARBABSTAND und beantwortet
 * "sieht es aus wie die Vorlage?". Dieser hier misst DECKUNG und
 * beantwortet "ist ueberhaupt etwas da?". Ein Loch faellt im Farbabstand
 * kaum auf - es ist hell, und die Vorlage ist an vielen Stellen auch hell -,
 * springt dem Betrachter in der laufenden Animation aber sofort ins Auge,
 * weil es wandert.
 *
 * Gefunden wurde der Anlass so: Die Figur auf GRUEN rendern. Was gruen
 * durchscheint, ist nicht hell gezeichnet, sondern gar nicht da. Dieses
 * Werkzeug macht denselben Test in Zahlen, fuer die ganze Figur auf einmal.
 *
 * Der Sticker-Rand wird dabei ABGESCHALTET (rand=0, saum=0): Er ist weiss
 * und deckt, gehoert aber nicht zur Zeichnung. Mit ihm sieht jedes Loch
 * gefuellt aus.
 *
 * Aufruf:  node werkzeug/loecher-zaehlen.mjs [--ab=40] [--saum=2] [--pose=…]
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");
const ORT = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

export async function loecherZaehlen({
  teile = "teile-rig-figur", regeln = "kunst/vorlage/regeln-rig.mjs",
  vorlage = "kunst/vorlage/rig-probe.png", pose = {}, ab = 40, saum = 2,
  aus = "ausgabe/loecher.png",
} = {}) {
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);
  const { breite: b, hoehe: h } = bau.BILD;

  const svg = figurSvg(geladen, pose, bau,
    { breite: b, hoehe: h, rand: 0, saum: 0, rahmen: { x: 0, y: 0, breite: b, hoehe: h } });
  const fig = await sharp(new Resvg(svg, { fitTo: { mode: "width", value: b } }).render().asPng())
    .ensureAlpha().raw().toBuffer();
  const qu = await sharp(ORT + vorlage).ensureAlpha().raw().toBuffer();

  // In der Vorlage ist der Grund WEISS und voll deckend. Alpha allein
  // taugt dort nicht als Frage "ist hier Zeichnung?".
  const loch = new Uint8Array(b * h);
  let n = 0;
  for (let i = 0; i < b * h; i++) {
    const weiss = qu[i * 4] > 243 && qu[i * 4 + 1] > 243 && qu[i * 4 + 2] > 243;
    if (qu[i * 4 + 3] > 128 && !weiss && fig[i * 4 + 3] < 128) { loch[i] = 1; n++; }
  }

  /**
   * EIN SAUM IST KEIN LOCH, und Flaeche allein unterscheidet sie nicht.
   *
   * Um die ganze Figur laeuft ein zusammenhaengender Streifen von ein bis
   * drei Pixeln: Die geschnittenen Teile sind minimal kleiner als die
   * Vorlage, weil die schwarze Kontur beim Trennen auf beide Seiten faellt.
   * Dieser Streifen ist in SUMME der groesste "Fleck" von allen - gezaehlt
   * wurden 11065 px - und verdeckt damit jedes echte Loch in der Liste.
   *
   * Laenge mal Breite trennt die beiden nicht; ERODIEREN schon. Was nach
   * dem Abtragen von zwei Pixeln von jedem Rand noch steht, ist dicker als
   * der Saum und damit ein Loch. Gezaehlt wird danach wieder die volle
   * Flaeche des Flecks, nicht die abgetragene.
   */
  const schmal = new Uint8Array(b * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      if (!loch[y * b + x]) continue;
      let frei = true;
      for (let dy = -saum; dy <= saum && frei; dy++)
        for (let dx = -saum; dx <= saum; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= b || ny >= h || !loch[ny * b + nx]) { frei = false; break; }
        }
      if (frei) schmal[y * b + x] = 1;
    }
  }

  const gesehen = new Uint8Array(b * h);
  const flecken = [];
  for (let i = 0; i < b * h; i++) {
    if (!schmal[i] || gesehen[i]) continue;
    const stapel = [i]; gesehen[i] = 1;
    let gr = 0, xMin = b, xMax = 0, yMin = h, yMax = 0;
    while (stapel.length) {
      const p = stapel.pop(); gr++;
      const x = p % b, y = (p / b) | 0;
      if (x < xMin) xMin = x; if (x > xMax) xMax = x;
      if (y < yMin) yMin = y; if (y > yMax) yMax = y;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
        const q = ny * b + nx;
        if (schmal[q] && !gesehen[q]) { gesehen[q] = 1; stapel.push(q); }
      }
    }
    if (gr >= ab) flecken.push({ gr, xMin, xMax, yMin, yMax });
  }
  flecken.sort((x, y) => y.gr - x.gr);

  if (aus) {
    const bild = Buffer.alloc(b * h);
    for (let i = 0; i < b * h; i++) bild[i] = loch[i] ? 255 : 0;
    await sharp(bild, { raw: { width: b, height: h, channels: 1 } }).png().toFile(ORT + aus);
  }
  return { gesamt: n, flecken };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const wert = (k, s) => { const a = args.find((x) => x.startsWith(`--${k}=`));
                           return a ? a.slice(k.length + 3) : s; };
  const { gesamt, flecken } = await loecherZaehlen({
    ab: Number(wert("ab", 40)),
    saum: Number(wert("saum", 2)),
    pose: JSON.parse(wert("pose", "{}")),
  });
  console.log(`\n  Fehlende Flaeche gegenueber der Vorlage: ${gesamt} px`);
  console.log(`  Davon ${flecken.length} echte Loecher (dicker als der Saum):\n`);
  console.log("    Groesse   Kasten");
  for (const f of flecken.slice(0, 12))
    console.log(`    ${String(f.gr).padStart(6)}   x ${f.xMin}-${f.xMax}  y ${f.yMin}-${f.yMax}`);
  if (!flecken.length) console.log("    keine - nur der Saum der Kontur.");
}
