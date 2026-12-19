#!/usr/bin/env node
/**
 * VORFUEHREN - was der Entwurfsbericht gefunden hat, zum Zusehen.
 *
 * Aufruf: vorfuehren.mjs [szene] [vonKachel] [bisKachel]
 *
 * Gemessen wird im Schnelllauf, siebenfach so schnell wie das Spiel - da
 * kann niemand zusehen. Hier laeuft dieselbe Tastenfolge in ECHTZEIT, in
 * einem offenen Fenster, Luecke fuer Luecke. Dazu wird gesagt, was man
 * gerade sieht und wieviel Spielraum diese Stelle hat.
 *
 * Gelesen wird probe/<szene>-abschnitte.json - also das, was der Bericht
 * geschrieben hat. Erst messen, dann vorfuehren.
 */
import { readFileSync, existsSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const LEVEL = process.argv[2] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
const VON = Number(process.argv[3] ?? 0);
const BIS = Number(process.argv[4] ?? 320);
const HALTEN = 0.22;
const PAUSE = 900;        // Atempause zwischen den Vorfuehrungen

const pfad = `probe/${SZENE}-abschnitte.json`;
if (!existsSync(pfad)) {
  console.error(`${pfad} fehlt. Erst messen:`);
  console.error(`  node werkzeug/level-bericht.mjs ${SZENE}`);
  process.exit(2);
}
const bericht = JSON.parse(readFileSync(pfad, "utf8"));
const luecken = bericht.luecken.filter((l) => l.von >= VON && l.bis <= BIS);

console.log(`${luecken.length} Luecken aus ${pfad} (Stand ${bericht.stand}).`);
console.log("Das Fenster geht gleich auf - dort laeuft es in Echtzeit.\n");

const { werten, schliessen } = await messChrome({ level: LEVEL, port: 9345, sichtbar: true });
try {
  for (const l of luecken) {
    const was = l.geht
      ? (l.spruenge === 0 ? "kein Sprung noetig"
         : `${l.spruenge} Sprung${l.spruenge > 1 ? "/Spruenge" : ""}, `
           + `${l.spielraumMs} ms Spielraum - ${l.urteil}`)
      : "KEINE FOLGE GEFUNDEN - wird nur angelaufen";
    console.log(`Luecke ${l.von}-${l.bis} (${l.breite} breit): ${was}`);

    // Dieselben Schritte wie bei der Messung - aus der Folge im Bericht.
    const schritte = [{ ab: 0, tasten: l.mitAnlauf ? ["links"] : ["rechts"] }];
    if (l.mitAnlauf) schritte.push({ ab: 0.4, tasten: ["rechts"] });
    for (const t of l.folge ?? []) {
      schritte.push({ ab: t, tasten: ["rechts", "springen"] });
      schritte.push({ ab: +(t + HALTEN).toFixed(3), tasten: ["rechts"] });
    }
    const sek = Math.max(3, (l.ziel - l.start) / 5 + 2);
    const e = await werten(`(async () => {
      const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
      s.scene.restart();
      await new Promise(r => setTimeout(r, 700));
      const s2 = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
      return JSON.parse(JSON.stringify(await s2.botDrehbuch(
        ${l.start}, ${JSON.stringify(schritte)}, ${sek}, ${l.ziel}, true)));
    })()`);
    console.log(`   -> ${e.ende}, Landungen ${JSON.stringify(e.landungen)}\n`);
    await new Promise((r) => setTimeout(r, PAUSE));
  }
  console.log("Fertig. Fenster wird geschlossen.");
} finally { schliessen(); }
