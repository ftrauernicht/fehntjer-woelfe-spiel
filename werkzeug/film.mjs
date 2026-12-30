/**
 * film.mjs - eine Animation als FOLGE ansehen, nicht als Einzelbild.
 *
 * Warum es dieses Werkzeug gibt:
 *
 *   Vier Runden lang wurde an Posen geschraubt, die einzeln gut aussahen.
 *   Beim Ansehen fielen trotzdem Fehler auf - in der Bewegung, die in den
 *   Standbildern der Pruefung nicht zu sehen war. Ein Arm, der in zwei Schluesselposen richtig steht, kann
 *   auf dem Weg dazwischen durch den Koerper wandern. Genau das war der
 *   Fall: zwischen den Takten verschwand der ferne Arm hinter dem Rumpf.
 *
 *   Ein Standbild zeigt einen Zustand. Ein Fehler in einer Animation ist
 *   aber meistens ein VERLAUF. Wer nur Zustaende prueft, findet ihn nie.
 *
 * Erzeugt zwei Dateien pro Animation:
 *   ausgabe/film-<name>.gif   - laeuft, mit den echten Zeiten. Zum Ansehen.
 *   ausgabe/film-<name>.png   - Streifen aller Bilder, nummeriert. Zum Vergleichen.
 *
 * Aufruf:
 *   node werkzeug/film.mjs <name|alle> [--bilder=16] [--feld=ganz] [--zoom=1]
 *                                      [--aus=ausgabe/film]
 *
 *   <feld>  wie bei lupe.mjs: Name aus FELDER oder "x,y,breite,hoehe".
 *           Mit einem engen Feld sieht man Ueberschneidungen, die in der
 *           Gesamtansicht untergehen.
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import { poseZurZeit } from "../kunst/animation.mjs";
import { ANIMATIONEN, SCHAU } from "../kunst/animationen.mjs";
import { FELDER } from "./lupe.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");
const ORT = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

const RAHMEN = { x: -40, y: -40, breite: 700, hoehe: 860 };

export async function film(name, {
  bilder = 16, feld = "ganz", zoom = 1,
  teile = "teile-rig-figur", regeln = "kunst/vorlage/regeln-rig.mjs",
  aus = "ausgabe/film",
} = {}) {
  const anim = ANIMATIONEN[name];
  if (!anim) throw new Error(`Animation "${name}" gibt es nicht.`);
  const bau = await import(pathToFileURL(ORT + regeln).href);
  const geladen = await teileLaden(teile, bau.REIHENFOLGE);

  const f = typeof feld === "string"
    ? (FELDER[feld] ?? (() => {
        const [x, y, breite, hoehe] = feld.split(",").map(Number);
        return { x, y, breite, hoehe };
      })())
    : feld;

  const voll = Math.round(700 * zoom);
  const masz = voll / RAHMEN.breite;
  const schnitt = {
    left:   Math.max(0, Math.round((f.x - RAHMEN.x) * masz)),
    top:    Math.max(0, Math.round((f.y - RAHMEN.y) * masz)),
    width:  Math.round(f.breite * masz),
    height: Math.round(f.hoehe * masz),
  };

  // Eine Schleife laeuft rund: das letzte Bild IST wieder das erste, also
  // darf es nicht doppelt vorkommen. Ein einmaliger Takt braucht sein
  // Ende dagegen.
  const schritte = [];
  for (let i = 0; i < bilder; i++) {
    const t = anim.schleife ? i / bilder : i / (bilder - 1);
    schritte.push(t * anim.dauer);
  }

  const seiten = [];
  for (const ms of schritte) {
    const svg = figurSvg(geladen, poseZurZeit(anim, ms), bau, { rahmen: RAHMEN });
    const png = new Resvg(svg, { fitTo: { mode: "width", value: voll } }).render().asPng();
    seiten.push(await sharp(png).extract(schnitt)
      .flatten({ background: "#F4F4F6" }).raw().toBuffer());
  }

  const { width: b, height: h } = schnitt;
  const kanaele = seiten[0].length / (b * h);

  // --- laufendes GIF, mit den echten Zeiten. pageHeight gehoert bei sharp 0.35
  //     IN raw - daneben wird es still uebergangen, und das GIF war ein
  //     einziges langes Standbild.
  const proBild = Math.round(anim.dauer / bilder);
  await sharp(Buffer.concat(seiten),
      { raw: { width: b, height: h * seiten.length, channels: kanaele, pageHeight: h } })
    .gif({ delay: seiten.map(() => proBild), loop: 0 })
    .toFile(`${aus}-${name}.gif`);

  // --- Streifen zum Draufschauen, Bilder durchnummeriert
  const sp = Math.min(8, seiten.length);
  const reihen = Math.ceil(seiten.length / sp);
  const zahlen = seiten.map((_, i) =>
    `<text x="${(i % sp) * b + 6}" y="${Math.floor(i / sp) * h + 20}"
       font-family="sans-serif" font-size="16" fill="#BE0B02">${i}</text>`).join("");
  await sharp({ create: { width: b * sp, height: h * reihen, channels: 4,
                          background: "#FFFFFF" } })
    .composite([
      ...seiten.map((d, i) => ({
        input: d, raw: { width: b, height: h, channels: kanaele },
        left: (i % sp) * b, top: Math.floor(i / sp) * h })),
      { input: Buffer.from(
          `<svg width="${b * sp}" height="${h * reihen}">${zahlen}</svg>`), top: 0, left: 0 },
    ])
    .png().toFile(`${aus}-${name}.png`);

  return { gif: `${aus}-${name}.gif`, streifen: `${aus}-${name}.png`, bilder: seiten.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const wert = (n, s) => { const a = args.find((x) => x.startsWith(`--${n}=`));
                           return a ? a.slice(n.length + 3) : s; };
  const name = args.find((a) => !a.startsWith("--")) ?? "gehen";
  const namen = name === "alle" ? SCHAU : [name];
  for (const n of namen) {
    const r = await film(n, { bilder: Number(wert("bilder", 16)),
                              feld: wert("feld", "ganz"),
                              zoom: Number(wert("zoom", 1)),
                              aus: wert("aus", "ausgabe/film") });
    console.log(`  ${n.padEnd(12)} ${r.bilder} Bilder  ${r.gif}`);
  }
}
