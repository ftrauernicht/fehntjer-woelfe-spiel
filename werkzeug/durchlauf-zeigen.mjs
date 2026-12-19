/**
 * ZUSEHEN - der beste bekannte Durchlauf, in Echtzeit, im offenen Fenster.
 *
 * Liest probe/<szene>-durchlauf.json und spielt den besten Markensatz mit
 * dem eigenen Bildtakt des Spiels ab. Gemessen wird dabei nichts (dafuer
 * ist der Schnelllauf da) - gezeigt schon. Laeuft auch, WAEHREND durchlauf.mjs
 * noch sucht: Der Stand wird nach jeder Generation abgelegt.
 */
import { readFileSync, existsSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const ARG = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const LEVEL = ARG[0] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
const MALE = Number(ARG[1] ?? 1);
const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9370));

const pfad = `probe/${SZENE}-durchlauf.json`;
if (!existsSync(pfad)) {
  console.error(`${pfad} fehlt. Erst durchlauf.mjs fahren.`);
  process.exit(1);
}
const d = JSON.parse(readFileSync(pfad, "utf8"));
const marken = d.bestes?.marken ?? [];
const start = d.start ?? 2;
console.log(`Bester Stand: bis Kachel ${d.bestes?.weitestens} (${d.bestes?.ende}), `
  + `${marken.length} Marken${d.laeuft ? " - die Suche laeuft noch" : ""}.`);
console.log(`Marken: ${marken.map((m) => m.beiX).join(", ")}`);

const { werten, schliessen } = await messChrome({ level: LEVEL, port: PORT, sichtbar: true });
try {
  for (let i = 1; i <= MALE; i++) {
    console.log(`\nDurchgang ${i} laeuft - in Echtzeit, zum Zusehen ...`);
    const e = await werten(`(async () => {
      const hol = () => globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
      hol().messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
      hol().scene.restart();
      for (let i = 0; i < 200; i++) {
        await new Promise(r => setTimeout(r, 20));
        const s = hol();
        if (s && s.wolf && s.wolf.body) break;
      }
      const s2 = hol();
      if (!s2 || !s2.wolf || !s2.wolf.body)
        throw new Error("Szene kam nach 4 s nicht hoch");
      return await s2.botLauf(${start}, ${JSON.stringify(marken)}, 60,
                              undefined, true);
    })()`, 300_000);
    console.log(`   -> ${e.ende}, weitestens ${e.weitestens}, `
      + `fester Boden zuletzt ${e.letzterBoden}`);
  }
} finally {
  console.log("\nFenster wird geschlossen.");
  await schliessen();
}
