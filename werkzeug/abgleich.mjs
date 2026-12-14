/**
 * Haelt die zusammengesetzte Figur neben die Vorlage und MISST.
 *
 * WARUM ES DAS GIBT
 *
 * Die Figur ist in mehreren Runden schlechter geworden, ohne dass es
 * jemandem auffiel - mir nicht, weil ich jeweils nur die eine Stelle
 * angesehen habe, die gerade gemeldet war, und dem Betreiber erst, als
 * er die fertige Seite vor sich hatte. "mal besser, mal schlechter" ist
 * kein Urteil, mit dem man arbeiten kann.
 *
 * Also eine Zahl statt eines Eindrucks: Die Figur steht in der Grundpose
 * auf derselben Flaeche wie die Vorlage. Wo beide dasselbe zeigen
 * sollten, laesst sich Pixel fuer Pixel vergleichen.
 *
 * WAS DIE ZAHL BEDEUTET - UND WAS NICHT
 *
 * Kopf, Augen und Schwanz stammen aus anderen Vorlagen (ADR 0008). Sie
 * SOLLEN nicht mit dem Rig uebereinstimmen; ihre Werte stehen zum
 * Vergleich da, nicht als Ziel. Aussagekraeftig sind Rumpf, Arme, Beine,
 * Haende, Schuhe und Achsel.
 *
 * Und auch dort ist die Zahl nur ein Wachhund, kein Richter. Sie faellt
 * nicht auf Null: Der weisse Sticker-Rand, der Saum und jede bewusste
 * Abweichung gehen mit ein. Ihr Nutzen ist der VERGLEICH zweier
 * Durchlaeufe - wurde es an dieser Stelle besser oder schlechter.
 *
 *   node werkzeug/abgleich.mjs                  messen und Blatt schreiben
 *   node werkzeug/abgleich.mjs --merken         Stand als Vergleich sichern
 *
 * Mit `--merken` wird der aktuelle Stand nach ausgabe/abgleich-stand.json
 * geschrieben; jeder spaetere Lauf zeigt die Veraenderung dazu an.
 */
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import { GRUNDPOSE } from "../kunst/figur-bau.mjs";
import { FELDER } from "./lupe.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const sharp = require("sharp");

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const STAND = "ausgabe/abgleich-stand.json";
const GRUND = "#FFFFFF";

/** Welche Felder etwas ueber die Rig-Teile aussagen. */
const MASSGEBLICH = ["achsel", "hand-vorn", "hand-hinten", "schuhe"];

export async function abgleich({
  teile = "teile-rig-figur", regeln = "kunst/vorlage/regeln-rig.mjs",
  vorlage = "kunst/vorlage/rig-probe.png",
  aus = "ausgabe/abgleich.png", merken = false,
} = {}) {
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);
  const { breite, hoehe } = bau.BILD;

  const svg = figurSvg(geladen, GRUNDPOSE, bau,
    { breite, hoehe, rahmen: { x: 0, y: 0, breite, hoehe } });
  const figur = await sharp(new Resvg(svg, { fitTo: { mode: "width", value: breite } })
    .render().asPng()).flatten({ background: GRUND }).raw()
    .toBuffer({ resolveWithObject: true });
  const quelle = await sharp(ORT + vorlage).resize(breite, hoehe)
    .flatten({ background: GRUND }).raw().toBuffer({ resolveWithObject: true });

  const kanaele = figur.info.channels, qk = quelle.info.channels;
  const abstand = (i) => {
    const a = figur.data, b = quelle.data;
    return (Math.abs(a[i*kanaele] - b[i*qk])
          + Math.abs(a[i*kanaele+1] - b[i*qk+1])
          + Math.abs(a[i*kanaele+2] - b[i*qk+2])) / 3;
  };

  const werte = {};
  for (const [name, f] of Object.entries(FELDER)) {
    let summe = 0, n = 0;
    for (let y = Math.max(0, f.y); y < Math.min(hoehe, f.y + f.hoehe); y++)
      for (let x = Math.max(0, f.x); x < Math.min(breite, f.x + f.breite); x++) {
        summe += abstand(y * breite + x); n++;
      }
    if (n) werte[name] = +(summe / n).toFixed(2);
  }
  werte.MASSGEBLICH = +(MASSGEBLICH.reduce((a, n) => a + (werte[n] ?? 0), 0)
    / MASSGEBLICH.length).toFixed(2);

  // Ein Blatt: Vorlage, Figur, Unterschied - fuer jedes Feld untereinander.
  const unterschied = Buffer.alloc(breite * hoehe * 3);
  for (let i = 0; i < breite * hoehe; i++) {
    const d = Math.min(255, abstand(i) * 3);
    unterschied[i*3] = 255; unterschied[i*3+1] = 255 - d; unterschied[i*3+2] = 255 - d;
  }
  const streifen = [];
  for (const name of [...MASSGEBLICH, "augen", "schwanz"]) {
    const f = FELDER[name]; if (!f) continue;
    const schnitt = { left: Math.max(0, f.x), top: Math.max(0, f.y),
      width: Math.min(f.breite, breite - Math.max(0, f.x)),
      height: Math.min(f.hoehe, hoehe - Math.max(0, f.y)) };
    const z = 3;
    const bilder = await Promise.all([
      sharp(quelle.data, { raw: quelle.info }).extract(schnitt)
        .resize({ width: schnitt.width * z, kernel: "nearest" }).png().toBuffer(),
      sharp(figur.data, { raw: figur.info }).extract(schnitt)
        .resize({ width: schnitt.width * z, kernel: "nearest" }).png().toBuffer(),
      sharp(unterschied, { raw: { width: breite, height: hoehe, channels: 3 } })
        .extract(schnitt).resize({ width: schnitt.width * z, kernel: "nearest" })
        .png().toBuffer(),
    ]);
    streifen.push({ name, bilder, b: schnitt.width * z, h: schnitt.height * z });
  }
  const gesamtB = Math.max(...streifen.map((s) => s.b * 3 + 16));
  const gesamtH = streifen.reduce((a, s) => a + s.h + 10, 0);
  let oben = 0;
  const teileBild = [];
  for (const s of streifen) {
    s.bilder.forEach((b, i) => teileBild.push({ input: b, left: i * (s.b + 8), top: oben }));
    oben += s.h + 10;
  }
  await sharp({ create: { width: gesamtB, height: gesamtH, channels: 3,
      background: "#FFFFFF" } }).composite(teileBild).png().toFile(ORT + aus);

  let alt = null;
  try { alt = JSON.parse(await readFile(ORT + STAND, "utf8")); } catch {}
  if (merken) await writeFile(ORT + STAND, JSON.stringify(werte, null, 2), "utf8");
  return { werte, alt, aus };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const merken = process.argv.includes("--merken");
  const { werte, alt, aus } = await abgleich({ merken });
  const reihe = [...MASSGEBLICH, "MASSGEBLICH", "augen", "kopf", "schwanz", "ganz"];
  console.log("  Abstand zur Vorlage (0 = gleich; nur der Vergleich zaehlt)");
  for (const n of reihe) {
    if (werte[n] === undefined) continue;
    const v = alt?.[n];
    const d = v === undefined ? ""
      : v === werte[n] ? "   unveraendert"
      : (werte[n] < v ? "   besser um " : "   SCHLECHTER um ")
        + Math.abs(werte[n] - v).toFixed(2);
    const stern = n === "MASSGEBLICH" ? " <-" : "";
    console.log(`    ${n.padEnd(13)} ${String(werte[n]).padStart(6)}${d}${stern}`);
  }
  console.log(`  Blatt: ${aus}` + (merken ? `  (Stand gemerkt)` : ""));
}
