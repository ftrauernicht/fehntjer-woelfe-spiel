#!/usr/bin/env node
/**
 * DER LOOK IN BEWEGUNG - laufende Bilder und Bildstreifen aus dem Spiel (ADR 0048).
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5212/ node werkzeug/fanshop-film.mjs <ordner> [--port 9827]
 *
 * Bewegung wird als Bewegung geprueft, nicht an Einzelbildern: Ein Artikel,
 * der in jedem Schluesselbild sitzt, kann dazwischen wackeln. Darum zeichnet
 * dies die Textur genau so, wie das Spiel sie zeichnet (spiel/wolf-look.ts in
 * der laufenden Seite), und schreibt je Look und Animation:
 *   <look>-<animation>.webp     laufend, mit den echten Bildraten, 2x gross
 *   <look>-<animation>.png      alle Bilder nebeneinander, nummeriert
 *   <look>-lauf.webp            Rennen, Absprung, Scheitel, Fall, Landung am Stueck
 * Mit --nur <look> nur diesen einen.
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { messChrome } from "./mess-chrome.mjs";
import { leer, look } from "../src/logik/fanshop.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ordner = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "fanshop-film";
const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9827));

const BRAUN = { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" };
const LOOKS = {
  zusammen: { fell: BRAUN, muster: { name: "streifen", verlauf: { dunkel: "#3A281C", mittel: "#4A3324", hell: "#5B402E" } },
              trikot: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" }, aufsaetze: ["kappe"] },
  kappe: { aufsaetze: ["kappe"] },
  muetze: { aufsaetze: ["muetze"], schuhe: { dunkel: "#C98A00", mittel: "#F2B705", hell: "#FFD95C" } },
  flecken: { fell: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" },
             muster: { name: "flecken", verlauf: { dunkel: "#B9BFC7", mittel: "#D4D8DE", hell: "#EEF0F2" } } },
  // Augenfarben (ADR 0071): nur die Augen, und mit Fell und Kappe zusammen.
  augen: { augen: "#3FA34D" },
  "augen-fell": { augen: "#E0A020", fell: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" }, aufsaetze: ["kappe"] },
  // Baukasten (ADR 0081): aus dem Katalog, wie im Spiel - Streifen im Ton des blauen Fells, Muetze, lila Augen.
  "blau-gestreift": look({ ...leer(), besitz: { "fell-blau": 60, "muster-streifen": 50, muetze: 15, "augen-lila": 25 },
    angelegt: Object.fromEntries([["fellfarbe", "fell-blau"], ["fellmuster", "muster-streifen"], ["kopf", "muetze"], ["augen", "augen-lila"]]
      .map(([p, id]) => [p, { id, zeit: 1 }])) }, KATALOG),
};
const NUR = process.argv.includes("--nur") ? process.argv[process.argv.indexOf("--nur") + 1] : null;
if (NUR) for (const n of Object.keys(LOOKS)) if (n !== NUR) delete LOOKS[n];
const ANIMATIONEN = ["idle", "rennen", "abdruck", "scheitel", "fallen", "landung", "ducken", "schuss", "autsch", "jubel", "winken"];
const LAUF = ["rennen", "abdruck", "scheitel", "fallen", "landung"];

mkdirSync(ordner, { recursive: true });
const { werten, schliessen } = await messChrome({ port: PORT, level: null });
try {
  for (const [name, look] of Object.entries(LOOKS)) {
    const roh = await werten(`(async () => {
      const g = messhaken, sz = g.scene.getScene("menue");
      const wl = await import("/spiel/wolf-look.ts");
      const look = ${JSON.stringify(look)};
      // Das Menue hat nur den kleinen Wolf (ADR 0056); der ganze Atlas kommt hier dazu.
      (await import("/spiel/laden.ts")).wolfLaden(sz);
      wl.lookLaden(sz, [look]);
      await new Promise((r) => { if (!sz.load.list.size) return r(); sz.load.once("complete", r); sz.load.start(); });
      const key = wl.lookTextur(sz, look);
      const info = sz.cache.json.get("wolf-info");
      const tex = g.textures.get(key), quelle = tex.getSourceImage();
      const aus = {};
      for (const a of ${JSON.stringify(ANIMATIONEN)}) {
        const an = info.animationen[a];
        aus[a] = { rate: an.bildrate, bilder: an.bilder.map((b) => {
          const f = tex.get(b), c = document.createElement("canvas");
          c.width = f.cutWidth; c.height = f.cutHeight;
          c.getContext("2d").drawImage(quelle, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight);
          return c.toDataURL("image/png").split(",")[1];
        }) };
      }
      g.textures.remove(key);
      return aus;
    })()`);
    const himmel = { r: 0x8f, g: 0xc5, b: 0xe8, alpha: 1 };
    const gross = async (b64, faktor = 2) => {
      const b = Buffer.from(b64, "base64"), m = await sharp(b).metadata();
      return sharp(b).resize(m.width * faktor, m.height * faktor, { kernel: "lanczos3" }).flatten({ background: himmel }).png().toBuffer();
    };
    const lauf = [], laufPausen = [];
    for (const [a, { rate, bilder }] of Object.entries(roh)) {
      const takt = Math.round(1000 / rate);
      const gb = await Promise.all(bilder.map((b) => gross(b)));
      await sharp(gb, { join: { animated: true } }).webp({ loop: 0, delay: gb.map(() => takt) }).toFile(`${ordner}/${name}-${a}.webp`);
      if (LAUF.includes(a)) for (const b of gb) { lauf.push(b); laufPausen.push(takt); }
      // Der Streifen: alle Bilder nebeneinander, darueber die Nummer.
      const m = await sharp(gb[0]).metadata();
      const W = m.width, H = m.height, n = gb.length, spalten = Math.min(n, 12), zeilen = Math.ceil(n / spalten);
      const teile = gb.flatMap((b, i) => [
        { input: b, left: (i % spalten) * W, top: Math.floor(i / spalten) * (H + 28) + 28 },
        { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="28"><text x="6" y="21" font-family="sans-serif" font-size="20" font-weight="bold">${i}</text></svg>`),
          left: (i % spalten) * W, top: Math.floor(i / spalten) * (H + 28) },
      ]);
      await sharp({ create: { width: spalten * W, height: zeilen * (H + 28), channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
        .composite(teile).png().toFile(`${ordner}/${name}-${a}.png`);
    }
    await sharp(lauf, { join: { animated: true } }).webp({ loop: 0, delay: laufPausen }).toFile(`${ordner}/${name}-lauf.webp`);
    console.log(`  ${name}: ${Object.keys(roh).length} Animationen`);
  }
  console.log(`\n  in ${ordner}\n`);
} finally {
  await schliessen();
}
