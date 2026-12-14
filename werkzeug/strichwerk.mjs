/**
 * Traegt das Strichwerk der Vorlage auf die ausgeschnittenen Teile auf.
 *
 * DAS PROBLEM
 *
 * Die Vorlage ist ein ausgestrichelter Comic: zwischen Rot und Grau, um
 * jeden Finger, um den Schuhbesatz, in der Achsel steht dickes Schwarz.
 * Beim Nachzeichnen wird daraus KEIN Strichpfad. Nachgemessen am Rig: Das
 * Schwarz ist EIN Pfad mit 34 Unterpfaden, einer davon 608x781 - eine
 * volle Silhouette, die UNTER allen Farbflaechen liegt. Sichtbar bleibt
 * davon nur, was die Farben freilassen.
 *
 * Beim Zerschneiden faellt diese Silhouette weg - sie kann sich nicht mit
 * einem Glied mitbewegen. Was uebrigbleibt, sieht an drei Stellen falsch
 * aus, und der Betreiber hat alle drei gemeldet:
 *
 *   "die finger sind nicht umrandet"  - die Striche zwischen den Fingern
 *   "bei den Schuhen ist es aehnlich" - dasselbe am Schuhbesatz
 *   "beim oberkoerper stimmt noch was nicht" - unter dem Aermel kam eine
 *      helle Flaeche zum Vorschein, die in der Vorlage unter Schwarz liegt
 *
 * ZWEI VERWORFENE ANLAEUFE
 *
 * 1. Den schwarzen Pfad auf jedes Teil BESCHNEIDEN. Ergab ein schwarzes
 *    Rechteck: Der Pfad ist eine Silhouette, kein Strich - beschnitten auf
 *    das Teil deckt er es vollstaendig zu.
 *
 * 2. Die Striche NACHZIEHEN, indem jede kleine Flaeche eine eigene Kontur
 *    bekommt (ANTEILE im Rig). Das half an Fingern und Schuhen, wo die
 *    Nachzeichnung Spalten gelassen hat - aber nicht am Oberkoerper, wo
 *    Rot und Grau sich beruehren. Und es brachte einen eigenen Fehler mit:
 *    der weisse Sticker-Rand lief mit nach innen, und die Beine zerfielen
 *    in Kiesel.
 *
 * DER WEG
 *
 * Nicht nachziehen, sondern UEBERNEHMEN. Die Vorlage weiss an jedem Pixel,
 * ob dort Strich war; das muss man nicht erraten:
 *
 *   1. Vorlage rendern, dunkle Pixel einsammeln.
 *   2. Jedes dunkle Pixel dem NAECHSTGELEGENEN Teil zuschlagen
 *      (Breitensuche von allen Teilmasken aus gleichzeitig). An der Naht
 *      zwischen zwei Teilen teilt sich der Strich - jede Haelfte bewegt
 *      sich mit ihrem Teil.
 *   3. Den Anteil je Teil nachzeichnen und OBEN in die Teildatei legen.
 *
 * Nur Teile aus DIESER Vorlage bekommen Strichwerk. Kopf, Augen und
 * Schwanz stammen aus anderen Vorlagen (ADR 0008) und bringen ihr eigenes
 * Schwarz mit; das Rig-Strichwerk saesse dort falsch. Welche Teile es
 * sind, steht als STRICHWERK im Rig.
 */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

import { KONTUR } from "../kunst/figur-bau.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const { vectorize, ColorMode, Hierarchical, PathSimplifyMode } =
  require("@neplex/vectorizer");
const sharp = require("sharp");

const MARKE = "<!--strichwerk-->";

/**
 * EIN LAUF DARF SICH NICHT AM VORIGEN NAEHREN.
 *
 * Die Maske eines Teils entscheidet, welches Schwarz ihm zufaellt
 * ("beruehrt es seine Farbe?"). Wird sie aus der Datei gerendert, steckt
 * darin das Strichwerk des letzten Laufs - also beruehrt beim naechsten
 * Mal mehr Schwarz das Teil, und es waechst.
 *
 * Gemessen: Dieselbe Kette dreimal hintereinander ergab 11,69 - 12,75 -
 * 15,06. Jeder Bau machte die Figur schlechter, und niemand konnte sagen
 * warum. Das ist der Grund, warum es ueber Runden hinweg "mal besser, mal
 * schlechter" aussah.
 *
 * Darum: Das alte Strichwerk fliegt raus, BEVOR gerendert wird.
 */
const OHNE_STRICH = /<!--strichwerk-->[\s\S]*?<!--\/strichwerk-->/g;

async function rohBild(datei, b, h) {
  const svg = (await readFile(datei, "utf8")).replace(OHNE_STRICH, "");
  const png = new Resvg(svg, { fitTo: { mode: "width", value: b } }).render().asPng();
  return (await sharp(png).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true })).data;
}

export async function strichwerkAuftragen(teilePfad, regelnPfad, vorlagePfad,
                                          { dunkel = 70, reichweite = 26, naehe = 2, ohne = [] } = {}) {
  const regeln = await import(pathToFileURL(regelnPfad).href);
  const namen = regeln.REIHENFOLGE;
  const wollen = regeln.STRICHWERK ?? [];
  if (!wollen.length) return [];

  const erste = await readFile(`${teilePfad}/${namen[0]}.svg`, "utf8");
  const b = +erste.match(/width="(\d+)"/)[1];
  const h = +erste.match(/height="(\d+)"/)[1];

  /**
   * Fehlende Teile sind kein Fehler.
   *
   * Die REIHENFOLGE des Rigs nennt auch die Augen; die liegen aber in
   * kunst/teile-kopfgross, nicht in kunst/teile-rig. Ein Satz Teile muss
   * nicht vollstaendig sein, er muss nur zu seiner Vorlage passen.
   */
  const masken = {};
  for (const n of namen) {
    const m = new Uint8Array(b * h);
    try {
      const roh = await rohBild(`${teilePfad}/${n}.svg`, b, h);
      for (let i = 0; i < b * h; i++) m[i] = roh[i * 4 + 3] > 8 ? 1 : 0;
    } catch { /* Teil gehoert zu einer anderen Vorlage */ }
    masken[n] = m;
  }

  const vorlage = await rohBild(vorlagePfad, b, h);
  /**
   * SCHWARZ IST NICHT DASSELBE WIE DUNKEL.
   *
   * Erster Versuch: Helligkeit nach der ueblichen Formel, Schwelle 70. Das
   * Vereinsrot #BE0B02 kommt damit auf 63 - es ist nach dieser Rechnung
   * dunkler als die Schwelle, weil Rot kaum zur empfundenen Helligkeit
   * beitraegt. Ergebnis: Trikot, Hose und Schuhe wurden schwarz
   * uebermalt.
   *
   * Strichschwarz erkennt man daran, dass KEIN Kanal hell ist. Rot hat
   * einen Kanal bei 190 und faellt damit heraus, Schwarz hat keinen.
   */
  const dunkelFeld = new Uint8Array(b * h);
  for (let i = 0; i < b * h; i++) {
    if (vorlage[i * 4 + 3] < 128) continue;
    const hellster = Math.max(vorlage[i*4], vorlage[i*4+1], vorlage[i*4+2]);
    if (hellster < dunkel) dunkelFeld[i] = 1;
  }

  /**
   * WEM GEHOERT EIN STRICH?
   *
   * Dem Teil, das ihm am naechsten liegt. Breitensuche von ALLEN
   * Teilmasken gleichzeitig: Jedes Pixel bekommt den Besitzer des Pixels,
   * das es zuerst erreicht, und zugleich seinen Abstand dorthin.
   *
   * Der Abstand ist noetig, weil die Suche sonst die ganze Flaeche
   * aufteilt - auch Schwarz, das weit weg liegt und zu einem Teil gehoert,
   * das hier gar nicht steht. Ueber `reichweite` hinaus wird nichts mehr
   * zugeschlagen.
   */
  /**
   * TEILE, DIE SPAETER ERSETZT WERDEN, DUERFEN KEIN SCHWARZ BESITZEN.
   *
   * Im Rig liegt der Schwanz hinter der Huefte. Der breite schwarze
   * Schattenkeil in der Achsel war ihm am naechsten, fiel ihm also zu -
   * und verschwand, sobald teile-mischen den Rig-Schwanz durch den aus
   * der eigenen Vorlage ersetzte. Gemessen: Achsel und ferne Pfote
   * sprangen um 4,5 beziehungsweise 3,1 ins Schlechte.
   *
   * Wer ersetzt wird, scheidet als Besitzer aus; sein Schwarz faellt dem
   * naechsten Teil zu, das bleibt.
   */
  const wem = new Int32Array(b * h).fill(-1);
  const weit = new Int32Array(b * h).fill(-1);
  const schlange = [];
  for (let k = 0; k < namen.length; k++) {
    if (ohne.includes(namen[k])) continue;
    const m = masken[namen[k]];
    for (let i = 0; i < b * h; i++)
      if (m[i] && wem[i] < 0) { wem[i] = k; weit[i] = 0; schlange.push(i); }
  }
  for (let kopf = 0; kopf < schlange.length; kopf++) {
    const i = schlange[kopf];
    if (weit[i] >= reichweite) continue;
    const x = i % b, y = (i / b) | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
      const j = ny * b + nx;
      if (wem[j] >= 0) continue;
      wem[j] = wem[i]; weit[j] = weit[i] + 1; schlange.push(j);
    }
  }

  const sr = parseInt(KONTUR.farbe.slice(1, 3), 16);
  const sg = parseInt(KONTUR.farbe.slice(3, 5), 16);
  const sb = parseInt(KONTUR.farbe.slice(5, 7), 16);

  const bericht = [];
  for (const n of wollen) {
    const k = namen.indexOf(n);
    if (k < 0) { bericht.push([n, -2]); continue; }
    let alt0;
    try { alt0 = await readFile(`${teilePfad}/${n}.svg`, "utf8"); }
    catch { bericht.push([n, -3]); continue; }
    /**
     * ERNEUERN, NICHT UEBERSPRINGEN.
     *
     * Erst wurde ein schon behandeltes Teil uebersprungen. Das ist
     * bequem und falsch: Aendert sich eine Stellschraube, bleibt der alte
     * Stand stehen, und zwar unsichtbar - in einer eingecheckten Datei.
     * Genau so sind schwarze Flicken aus einer laengst verworfenen Regel
     * im Schwanz haengengeblieben und tauchten Runden spaeter als
     * schwarzer Klotz an der Huefte wieder auf.
     *
     * Ein Werkzeug, das zweimal laeuft, muss zweimal dasselbe Ergebnis
     * liefern - nicht beim zweiten Mal nichts tun.
     */
    alt0 = alt0.replace(OHNE_STRICH, "");
    const alt = alt0;

    /**
     * NUR SCHWARZ, DAS SEINE FARBE BERUEHRT.
     *
     * Der aeussere Umriss der Vorlage gehoert nicht hierher. Zwischen ihm
     * und der Farbflaeche liegt der weisse Sticker-Rand des Originals,
     * also schwebt er frei - er kam als kurze schwarze Striche neben Arm,
     * Hand und Schuhen heraus. Die Silhouette zeichnet figur-bau.mjs
     * ohnehin selbst (Kontur, weisser Rand, Saum), und zwar entlang der
     * BEWEGTEN Teile statt entlang der alten Standpose.
     *
     * Strichwerk im Inneren beruehrt immer Farbe - es trennt ja zwei
     * Flaechen voneinander. Darum der Test: Ein zusammenhaengendes Stueck
     * Schwarz zaehlt nur, wenn es an die eigene Flaeche stoesst.
     */
    const meins = new Uint8Array(b * h);
    for (let i = 0; i < b * h; i++)
      meins[i] = (dunkelFeld[i] && wem[i] === k) ? 1 : 0;
    const eigen = masken[n];
    const beruehrt = (i) => {
      const x = i % b, y = (i / b) | 0;
      for (let dy = -naehe; dy <= naehe; dy++) for (let dx = -naehe; dx <= naehe; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
        if (eigen[ny * b + nx]) return true;
      }
      return false;
    };

    const bild = Buffer.alloc(b * h * 4);
    let px = 0;
    const gesehen = new Uint8Array(b * h);
    for (let start = 0; start < b * h; start++) {
      if (!meins[start] || gesehen[start]) continue;
      const stapel = [start], feld = [];
      gesehen[start] = 1;
      let dran = false;
      while (stapel.length) {
        const i = stapel.pop(); feld.push(i);
        if (!dran && beruehrt(i)) dran = true;
        const x = i % b, y = (i / b) | 0;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
          const j = ny * b + nx;
          if (meins[j] && !gesehen[j]) { gesehen[j] = 1; stapel.push(j); }
        }
      }
      if (!dran) continue;
      for (const i of feld) {
        bild[i*4] = sr; bild[i*4+1] = sg; bild[i*4+2] = sb; bild[i*4+3] = 255;
      }
      px += feld.length;
    }
    if (!px) { bericht.push([n, 0]); continue; }

    const png = await sharp(bild, { raw: { width: b, height: h, channels: 4 } })
      .png().toBuffer();
    const svg = await vectorize(png, {
      colorMode: ColorMode.Color, colorPrecision: 8, filterSpeckle: 4,
      spliceThreshold: 45, cornerThreshold: 60, hierarchical: Hierarchical.Stacked,
      mode: PathSimplifyMode.Spline, layerDifference: 16, lengthThreshold: 4,
      maxIterations: 10,
    });
    // data-strich: damit figur-bau.mjs diese Pfade NICHT mitfasst. Sonst
    // bekaeme der Strich selbst eine Kontur und einen weissen Rand.
    const pfade = (svg.match(/<path\b[^>]*\sd="[^"]+"[^>]*>/g) ?? [])
      .map((p) => p.replace("<path ", '<path data-strich="1" ')).join("");
    if (!pfade) { bericht.push([n, 0]); continue; }

    // GANZ NACH HINTEN in der Datei: Das Strichwerk liegt in der Vorlage
    // zwar unter den Farben, sichtbar ist es aber genau da, wo keine Farbe
    // steht. Oben aufgetragen kommt dasselbe heraus, und es ueberlebt das
    // Loecherfuellen, das seine Flicken nach vorn legt.
    await writeFile(`${teilePfad}/${n}.svg`,
      alt.replace("</svg>", `${MARKE}${pfade}<!--/strichwerk-->` + "</svg>"), "utf8");
    bericht.push([n, px]);
  }
  return bericht;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [teile, regeln, vorlage, ...rest] = process.argv.slice(2);
  const zahl = (name, fehlt) => {
    const t = rest.find((a) => a.startsWith(`--${name}=`));
    return t ? Number(t.slice(name.length + 3)) : fehlt;
  };
  strichwerkAuftragen(teile, regeln, vorlage,
    { naehe: zahl("naehe", 2), reichweite: zahl("reichweite", 26),
      ohne: ((rest.find((a) => a.startsWith("--ohne=")) ?? "").slice(7) || "")
        .split(",").filter(Boolean) }).then((b) => {
    console.log(`  Strichwerk aus ${vorlage}`);
    for (const [n, px] of b) {
      if (px === -3) console.log(`    ${n.padEnd(13)} nicht in diesem Satz`);
      else if (px === -2) console.log(`    ${n.padEnd(13)} steht nicht in REIHENFOLGE`);
      else if (!px) console.log(`    ${n.padEnd(13)} kein Strichwerk`);
      else console.log(`    ${n.padEnd(13)} ${px} px`);
    }
  });
}
