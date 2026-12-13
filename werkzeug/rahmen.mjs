/**
 * Misst die noetige Zeichenflaeche aus den Teilen.
 *
 * Gemessen wird durch RENDERN, nicht durch Rechnen: Ein uebernommenes Teil
 * steckt in einer <g transform>-Huelle, und seine Begrenzung von Hand
 * nachzurechnen hiesse, einen SVG-Transformationsstapel nachzubauen. Der
 * Deckkanal des gerenderten Teils sagt es genauer und ist nicht zu umgehen.
 *
 * Noetig, seit der kanonische Kopf auf dem Rumpf sitzt: Er ist groesser als
 * der erzeugte und ragte aus der Flaeche der Herkunftsvorlage heraus. Den
 * Kopf dafuer zu verkleinern waere falsch - sein Anteil an der Figur ist
 * Markenregister.
 */
import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * @param luft Zugabe fuer Bewegung - beim Drehen schwingen Gliedmassen
 *             ueber die Ruhebegrenzung hinaus, und der Sticker-Rand
 *             braucht seine halbe Breite.
 */
export async function rahmenMessen(verzeichnis, namen, luft = 75) {
  let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
  for (const name of namen) {
    const datei = `${ORT}${verzeichnis.replace(/^(\.\/)?kunst\//, "kunst/")}/${name}.svg`;
    let roh;
    try { roh = await readFile(datei, "utf8"); } catch { continue; }
    const png = new Resvg(roh, { fitTo: { mode: "original" } }).render();
    const { data, info } = await sharp(png.asPng()).ensureAlpha().raw()
      .toBuffer({ resolveWithObject: true });
    for (let y = 0; y < info.height; y++) {
      for (let x = 0; x < info.width; x++) {
        if (data[(y * info.width + x) * 4 + 3] > 8) {
          if (x < xi) xi = x; if (x > xa) xa = x;
          if (y < yi) yi = y; if (y > ya) ya = y;
        }
      }
    }
  }
  if (!Number.isFinite(xi)) return null;
  return {
    x: Math.floor(xi - luft), y: Math.floor(yi - luft),
    breite: Math.ceil(xa - xi + 2 * luft), hoehe: Math.ceil(ya - yi + 2 * luft),
  };
}
