/**
 * EIN SICHTBARER BOT, DER VERSUCHT DURCHZUKOMMEN.
 *
 * Drei Sorten, damit drei Fenster drei verschiedene Spieler zeigen und
 * nicht dreimal denselben:
 *
 *   vorstoss  - nimmt den besten bekannten Markensatz und schiebt die
 *               Bruchstelle in feinen Schritten nach vorn.
 *   geduldig  - derselbe Satz, aber laenger gehaltene Spruenge, und an
 *               einer neuen Stelle wird zuerst GEDUCKT statt gesprungen.
 *   reaktiv   - kein Drehbuch. Der Bot entscheidet selbst, stirbt, lernt
 *               aus seinem Stellenbuch und faengt am Rettungspunkt neu an.
 *
 * ALLES IN ECHTZEIT. Beim Schnelllauf schlaeft die Spielschleife, und dann
 * rendert nichts - ein sichtbares Fenster zeigte nur ein Standbild. Wer
 * zusehen will, muss das Spiel mit seinem eigenen Bildtakt laufen lassen.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";

const ARG = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ART = ARG[0] ?? "vorstoss";
const LEVEL = ARG[1] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
const VERSUCHE = Number(ARG[2] ?? 20);
const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9391));
/**
 * Wie viele Spielschritte auf ein gezeichnetes Bild kommen. 1 ist
 * Normalgeschwindigkeit, 4 ist viermal so schnell - bei weiterhin 60
 * Bildern je Sekunde, also fluessig anzusehen.
 */
const TEMPO = Number(schalter("--tempo", 4));
const sage = (t) => console.log(`[${ART}] ${t}`);

const stand = `probe/${SZENE}-durchlauf.json`;
let marken = [], start = 2;
if (existsSync(stand)) {
  const d = JSON.parse(readFileSync(stand, "utf8"));
  marken = (d.bestes?.marken ?? []).map((m) => ({ ...m }));
  start = d.start ?? 2;
  if (ART === "geduldig")
    marken = marken.map((m) => ({ ...m, halten: +(m.halten * 1.4).toFixed(2) }));
  sage(`${marken.length} Marken uebernommen, Start Kachel ${start}.`);
}

const { werten, schliessen } = await messChrome({ level: LEVEL, port: PORT, sichtbar: true });

/** Die Szene neu aufbauen und WARTEN, bis der Wolf wirklich da ist. */
const frisch = () => `(async () => {
  const hol = () => globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
  hol().messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
  hol().scene.restart();
  for (let i = 0; i < 200; i++) {
    await new Promise(r => setTimeout(r, 20));
    const s = hol(); if (s && s.wolf && s.wolf.body) break;
  }
  if (!hol()?.wolf?.body) throw new Error("Szene kam nicht hoch");
  return true;
})()`;

let bestes = { weitestens: 0, ende: "nichts", marken: [] };
try {
  if (ART === "reaktiv") {
    /**
     * Der reagierende Bot bekommt einfach Zeit. Das Spiel setzt ihn nach
     * einem Sturz selbst am Rettungspunkt wieder ein, und sein
     * Stellenbuch ueberlebt den Tod - er probiert an derselben Stelle
     * beim naechsten Mal eine andere Variante.
     */
    await werten(frisch(), 60_000);
    sage(await werten(`globalThis.messhaken.scene
      .getScene(${JSON.stringify(SZENE)}).botStarten("durchkommen", "geuebt")`));
    for (let i = 1; i <= VERSUCHE; i++) {
      const w = await werten(`globalThis.messhaken.scene
        .getScene(${JSON.stringify(SZENE)}).botTakten(15, ${TEMPO})`, 120_000);
      sage(`Runde ${i} (${15 * TEMPO} s Spielzeit): weitestens ${w.weitestens}, `
        + `steht bei ${w.jetzt ?? w.weitestens}, ${w.stuerze} Stuerze`);
      if (w.weitestens > bestes.weitestens)
        bestes = { weitestens: w.weitestens, ende: "reaktiv", marken: [] };
      if (w.ende === "geschafft") { bestes.ende = "geschafft"; break; }
    }
    sage(JSON.stringify(await werten(`globalThis.messhaken.scene
      .getScene(${JSON.stringify(SZENE)}).botBericht()`)).slice(0, 300));
  } else {
    /**
     * Marken-Bots: Lauf ansehen, Bruchstelle nachbessern, neu versuchen.
     * Ein Versuch je Runde - es soll ja zuzusehen sein.
     */
    const reihe = [];
    for (let d = -2.4; d <= 0.4001; d += 0.2) reihe.push(+d.toFixed(2));
    let dran = 0;
    for (let i = 1; i <= VERSUCHE; i++) {
      await werten(frisch(), 60_000);
      const e = await werten(`globalThis.messhaken.scene
        .getScene(${JSON.stringify(SZENE)})
        .botLauf(${start}, ${JSON.stringify(marken)}, 70, undefined, true,
                 ${TEMPO})`, 180_000);
      sage(`Versuch ${i}: ${e.ende}, weitestens ${e.weitestens}, `
        + `Boden zuletzt ${e.letzterBoden}`);
      if ((e.weitestens ?? 0) > bestes.weitestens)
        bestes = { weitestens: e.weitestens, ende: e.ende, marken: [...marken] };
      if (e.ende === "geschafft") break;

      const stop = e.letzterBoden ?? e.weitestens;
      let hier = marken.find((m) => m.beiX > stop - 2.5 && m.beiX <= stop + 0.5);
      if (!hier) {
        hier = { beiX: +(stop - 0.5).toFixed(2),
                 halten: ART === "geduldig" ? 1.2 : 0.22,
                 art: ART === "geduldig" ? "hocken" : "springen" };
        marken.push(hier);
        sage(`   neue Marke bei ${stop} (${hier.art})`);
        dran = 0;
      } else {
        const d = reihe[dran % reihe.length];
        dran++;
        hier.beiX = +(stop + d).toFixed(2);
        sage(`   Marke bei ${stop} auf ${hier.beiX} geschoben`);
      }
    }
  }
} finally {
  writeFileSync(`probe/${SZENE}-bot-${ART}.json`,
    JSON.stringify({ art: ART, stand: new Date().toISOString().slice(0, 10),
                     start, bestes }, null, 2));
  sage(`weitestens ${bestes.weitestens} (${bestes.ende}) - `
    + `probe/${SZENE}-bot-${ART}.json`);
  await schliessen();
}
