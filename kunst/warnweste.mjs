/**
 * DER BOESSLER IN WARNWESTE - umgefaerbt, nicht neu erzeugt.
 *
 *   node kunst/warnweste.mjs     laeuft in `npm run kulisse` nach dem Schneiden mit
 *
 * Wer auf der Strasse boesselt, traegt eine gelbe Warnweste, im Landkreis Leer
 * mindestens zwei je Gruppe (wissen/2026-12-30-bosseln-im-fehn.md). Der
 * Boessler aus kunst/vorlage/kulisse/bosseler.png traegt eine gruene Jacke.
 * Statt ihn neu zu erzeugen - ein zweites Bild waere ein anderer Mann - wird
 * hier nur der Rumpf umgefaerbt: Was innerhalb des Umrisses gruen ist, wird
 * gelb, Licht und Schatten bleiben. Die Aermel bleiben gruen, darum sieht man
 * eine Weste und keine gelbe Jacke. Dazu zwei silberne Reflexstreifen.
 *
 * Die Umrisse sind in Pixeln der geschnittenen Teile gemessen (691x1234 und
 * 1120x1114). Wird der Bogen neu erzeugt, passen sie nicht mehr: Dann laut
 * scheitern statt eine Weste neben den Mann zu malen.
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const sharp = createRequire(import.meta.url)("sharp");
const ORT = new URL("./kulisse-teile/", import.meta.url);

/**
 * Je Haltung: Groesse des Quellbilds, der Umriss der Weste (er trennt den
 * Rumpf von den Aermeln; oben und unten darf er grosszuegig sein, dort ist
 * nichts gruen) und die Achse des Rumpfs von der Schulter zur Huefte, quer
 * zu der die Streifen laufen.
 */
const HALTUNGEN = {
  bereit: { breit: 691, hoch: 1234,
    umriss: [[300, 230], [532, 230], [533, 340], [532, 450], [530, 560], [527, 650], [522, 760], [195, 760], [203, 665],
             [205, 505], [305, 440], [300, 375], [296, 300]],
    achse: [[370, 280], [370, 720]] },
  wurf: { breit: 1120, hoch: 1114,
    umriss: [[420, 200], [545, 200], [550, 255], [560, 330], [660, 362], [720, 380], [752, 402], [800, 450], [840, 560],
             [840, 660], [560, 720], [450, 720], [400, 545], [420, 300]],
    achse: [[500, 280], [690, 630]] },
};
/** Wo die Streifen sitzen (Anteil der Rumpfachse) und wie breit sie sind (Pixel). */
const STREIFEN = [0.42, 0.72], STREIFEN_HALB = 15, SAUM = 3;
const GELB = [252, 224, 30], SILBER = [206, 214, 220], STRICH = [26, 26, 28];

/** Liegt (x, y) im Vieleck? Strahl nach rechts, Kanten zaehlen. */
function drin(p, x, y) {
  let ja = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ja = !ja;
  }
  return ja;
}
/** Abstand von (x, y) zur naechsten Kante des Vielecks. */
function randAbstand(p, x, y) {
  let best = Infinity;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j], [bx, by] = p[i], dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}
/** Jackengruen: deutlich mehr Gruen als Rot und Blau. Strich, Schal, Reissverschluss und Haut nicht. */
const gruen = (r, g, b) => g > r + 14 && g > b + 6;

for (const [name, h] of Object.entries(HALTUNGEN)) {
  const quelle = fileURLToPath(new URL(`bosseler-${name}.png`, ORT));
  const { data, info } = await sharp(quelle).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.width !== h.breit || info.height !== h.hoch)
    throw new Error(`bosseler-${name}.png ist ${info.width}x${info.height}, die Weste ist fuer ${h.breit}x${h.hoch} gemessen`);
  const [[ax, ay], [bx, by]] = h.achse, lang = Math.hypot(bx - ax, by - ay);
  let gefaerbt = 0;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const i = (y * info.width + x) * 4, [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (data[i + 3] < 8 || !gruen(r, g, b) || !drin(h.umriss, x, y)) continue;
    // Die Helligkeit des Gruens traegt Licht und Schatten auf das Gelb hinueber.
    const f = Math.max(0.55, Math.min(1.3, (0.3 * r + 0.59 * g + 0.11 * b) / 98));
    const s = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / lang;
    const streifen = STREIFEN.map((c) => Math.abs(s - c * lang)).reduce((m, d) => Math.min(m, d), Infinity);
    let farbe = GELB.map((k) => k * f);
    if (streifen < STREIFEN_HALB - 2) farbe = SILBER.map((k) => k * Math.min(1.15, 0.35 + f * 0.7));
    else if (streifen < STREIFEN_HALB) farbe = STRICH;
    // Wo die Weste an den Aermel stoesst, ein Strich wie ueberall im Bild.
    if (randAbstand(h.umriss, x, y) < SAUM) farbe = STRICH;
    data[i] = Math.min(255, farbe[0]); data[i + 1] = Math.min(255, farbe[1]); data[i + 2] = Math.min(255, farbe[2]);
    gefaerbt++;
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`bosseler-weste-${name}.png`, ORT)));
  console.log(`Warnweste "${name}": ${gefaerbt} Pixel gefaerbt`);
}
