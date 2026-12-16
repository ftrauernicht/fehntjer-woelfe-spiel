#!/usr/bin/env node
/**
 * EINE SPUR FAHREN - wo springt er ab, wo setzt er auf.
 *
 * Aufruf: bot-spur.mjs <startKachel> [sekunden] [--spur]
 *
 * Die Kampagne sagt, WIE OFT es klappte; diese Spur sagt, WARUM. Startet
 * und schliesst ihr eigenes Fenster.
 */
import { messChrome } from "./mess-chrome.mjs";

const START = Number(process.argv[2] ?? 176);
const SEK = Number(process.argv[3] ?? 4);

const STUFEN = [
  { name: "maschine  (reaktion 0)",    reaktion: 0 },
  { name: "geuebt    (reaktion 0.08)", reaktion: 0.08 },
  { name: "normal    (reaktion 0.16)", reaktion: 0.16 },
  { name: "anfaenger (reaktion 0.28)", reaktion: 0.28 },
];

const { werten, schliessen } = await messChrome({ port: 9342 });
try {
  for (const st of STUFEN) {
    const sch = { haltedauer: 0.22, absprungVor: 0.5, modus: "durchkommen",
                  reaktion: st.reaktion, zittern: 0 };
    const e = await werten(`(async () => {
      const s = globalThis.messhaken.scene.getScene("probe");
      return JSON.parse(JSON.stringify(
        await s.botSpur(${START}, ${JSON.stringify(sch)}, ${SEK})));
    })()`);
    console.log(`${st.name}: ${e.ende.padEnd(10)} `
      + `Absprung ${JSON.stringify(e.abspruenge)}  `
      + `Landung ${JSON.stringify(e.landungen)}  `
      + `weitestens ${e.weitestens}`);
    if (process.argv.includes("--spur")) {
      console.log("   " + e.spur.map((p) =>
        `${p.t}:${p.x}/${p.y}${p.boden ? "B" : "-"}`).join("  "));
    }
  }
} finally { schliessen(); }
