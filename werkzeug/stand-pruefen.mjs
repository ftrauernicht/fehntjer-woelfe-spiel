#!/usr/bin/env node
/**
 * STEHT ER DORT UEBERHAUPT - und laeuft er los?
 *
 * Aufruf: stand-pruefen.mjs <kachel> [<kachel> ...]
 *
 * Prueft einen Startpunkt, bevor man von dort misst: Haelt ihn der Boden,
 * und kommt er ueberhaupt vom Fleck? Ohne das misst man das Einsetzen
 * statt die Stelle - und merkt es nicht.
 */
import { messChrome } from "./mess-chrome.mjs";

const KACHELN = process.argv.slice(2).map(Number);
if (!KACHELN.length) { console.error("Welche Kachel?"); process.exit(2); }

const { werten, schliessen } = await messChrome({ port: 9349 });
try {
  for (const k of KACHELN) {
    const e = await werten(`(async () => {
      const s = globalThis.messhaken.scene.getScene("probe");
      return JSON.parse(JSON.stringify(await s.botDrehbuch(${k},
        [{ ab: 0, tasten: ["rechts"] }], 2, ${k} + 200)));
    })()`);
    const weit = +(e.weitestens - k).toFixed(2);
    console.log(`ab ${String(k).padEnd(7)} ${e.ende.padEnd(10)} `
      + `${weit} Kacheln gelaufen, Landungen ${JSON.stringify(e.landungen)}`
      + (weit < 0.3 ? "   <-- kommt nicht vom Fleck" : ""));
  }
} finally { schliessen(); }
