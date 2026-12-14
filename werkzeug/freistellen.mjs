/**
 * Stellt die Figur aus einem Szenenbild frei.
 *
 *   node werkzeug/freistellen.mjs <quelle> <ziel.png> [startX] [startY]
 *
 * Nutzt aus, dass die Maskottchen einen durchgehenden weissen Sticker-Rand
 * haben. Der Rand trennt die Figur vom Hintergrund: Wer vom Bauch der Figur
 * aus ueber alle NICHT-weissen Nachbarpixel laeuft, kommt nie nach draussen.
 *
 * Danach wird die so gefundene Flaeche verbreitert, damit der weisse Rand
 * selbst mitkommt - er gehoert zur Figur, nicht zum Hintergrund.
 *
 * Das ersetzt kein Freistellen von Hand, aber es ist ueberpruefbar: Das
 * Ergebnis wird angesehen, nicht geglaubt.
 */
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

/**
 * Zweiter Modus: einfarbiger Hintergrund.
 *
 * Die erzeugten Referenzbilder stehen auf glattem Grau statt auf einer
 * Szene. Dort greift der Sticker-Rand-Trick nicht - der Grund ist nicht
 * weiss, also laeuft die Suche von der Figur aus in ihn hinein. Hier wird
 * umgekehrt vorgegangen: vom Bildrand aus ueber alles laufen, was der
 * Eckfarbe aehnelt, und genau das entfernen.
 */
export async function grundFreistellen(quelle, ziel, toleranz = 30) {
  const sharp2 = require("sharp");
  const { data, info } = await sharp2(quelle).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const [gr, gg, gb] = [data[0], data[1], data[2]];
  const grenze = toleranz * toleranz;

  const weg = new Uint8Array(w * h);
  const stapel = [];
  const saen = (p) => {
    if (weg[p]) return;
    const i = p * 4;
    const d = (data[i] - gr) ** 2 + (data[i + 1] - gg) ** 2 + (data[i + 2] - gb) ** 2;
    if (d > grenze) return;
    weg[p] = 1; stapel.push(p);
  };
  for (let x = 0; x < w; x++) { saen(x); saen((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { saen(y * w); saen(y * w + w - 1); }
  while (stapel.length) {
    const p = stapel.pop();
    const x = p % w, y = (p / w) | 0;
    if (x > 0) saen(p - 1);
    if (x < w - 1) saen(p + 1);
    if (y > 0) saen(p - w);
    if (y < h - 1) saen(p + w);
  }

  let behalten = 0;
  for (let p = 0; p < w * h; p++) {
    if (weg[p]) { data[p * 4 + 3] = 0; } else { behalten++; }
  }
  await sharp2(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(ziel);
  return { breite: w, hoehe: h, anteil: behalten / (w * h) };
}

/** Nahezu weiss: hell und ohne nennenswerten Farbstich. */
const istWeiss = (r, g, b) => {
  const hoch = Math.max(r, g, b), tief = Math.min(r, g, b);
  return hoch > 228 && hoch - tief < 26;
};

export async function freistellen(quelle, ziel, start) {
  const { data, info } = await sharp(quelle).ensureAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;

  const startX = start?.x ?? Math.round(w / 2);
  const startY = start?.y ?? Math.round(h * 0.55);
  const idx = (x, y) => (y * w + x) * 4;

  if (istWeiss(data[idx(startX, startY)], data[idx(startX, startY) + 1],
               data[idx(startX, startY) + 2])) {
    throw new Error(`Startpunkt ${startX},${startY} liegt auf Weiss - `
      + `er muss mitten auf der Figur liegen.`);
  }

  // Breitensuche ueber zusammenhaengende Nicht-Weiss-Flaeche
  const drin = new Uint8Array(w * h);
  const schlange = [startY * w + startX];
  drin[startY * w + startX] = 1;
  while (schlange.length) {
    const p = schlange.pop();
    const x = p % w, y = (p / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const np = ny * w + nx;
      if (drin[np]) continue;
      const i = np * 4;
      if (istWeiss(data[i], data[i + 1], data[i + 2])) continue;
      drin[np] = 1;
      schlange.push(np);
    }
  }

  // Verbreitern, damit der weisse Sticker-Rand mitkommt.
  // Zwei getrennte Durchlaeufe (waagerecht, senkrecht) statt eines runden
  // Kerns - schneller und hier genau genug.
  const RADIUS = 11;
  const breit = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    let letzte = -1e9;
    for (let x = 0; x < w; x++) { if (drin[y * w + x]) letzte = x;
      if (x - letzte <= RADIUS) breit[y * w + x] = 1; }
    letzte = 1e9;
    for (let x = w - 1; x >= 0; x--) { if (drin[y * w + x]) letzte = x;
      if (letzte - x <= RADIUS) breit[y * w + x] = 1; }
  }
  const fertig = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) {
    let letzte = -1e9;
    for (let y = 0; y < h; y++) { if (breit[y * w + x]) letzte = y;
      if (y - letzte <= RADIUS) fertig[y * w + x] = 1; }
    letzte = 1e9;
    for (let y = h - 1; y >= 0; y--) { if (breit[y * w + x]) letzte = y;
      if (letzte - y <= RADIUS) fertig[y * w + x] = 1; }
  }

  // Loecher schliessen. Weisse Flaechen INNERHALB der Figur - Augaepfel,
  // Handschuhe, Socken - sind von der Suche uebersprungen worden, weil sie
  // weiss sind. Sie gehoeren aber dazu. Deshalb: vom Bildrand aus ueber
  // alles Nicht-Behaltene laufen; was dabei nicht erreicht wird, liegt
  // innen und bleibt.
  const aussen = new Uint8Array(w * h);
  const stapel = [];
  const saen = (p) => { if (!fertig[p] && !aussen[p]) { aussen[p] = 1; stapel.push(p); } };
  for (let x = 0; x < w; x++) { saen(x); saen((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { saen(y * w); saen(y * w + w - 1); }
  while (stapel.length) {
    const p = stapel.pop();
    const x = p % w, y = (p / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const np = ny * w + nx;
      if (aussen[np] || fertig[np]) continue;
      aussen[np] = 1;
      stapel.push(np);
    }
  }

  let behalten = 0;
  for (let p = 0; p < w * h; p++) {
    if (!aussen[p]) { behalten++; } else { data[p * 4 + 3] = 0; }
  }

  await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .png().toFile(ziel);

  return { breite: w, hoehe: h, anteil: behalten / (w * h) };
}

/**
 * Laeuft diese Datei als Programm, oder wurde sie nur importiert?
 *
 * Hier stand `import.meta.url.endsWith("freistellen.mjs")`, und das ist
 * IMMER wahr - die eigene URL endet natuerlich auf den eigenen Dateinamen,
 * ganz gleich, wer importiert. Jeder Import hat deshalb das
 * Kommandozeilenteil mit ausgefuehrt und mit "Aufruf: ..." abgebrochen.
 * Aufgefallen beim ersten Import aus kulisse-schneiden.mjs.
 */
const alsProgramm = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (alsProgramm) {
  const argumente = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const [quelle, ziel, sx, sy] = argumente;
  // --grund: einfarbiger Hintergrund statt Szene mit Sticker-Rand
  if (process.argv.includes("--grund")) {
    grundFreistellen(quelle, ziel)
      .then(({ breite, hoehe, anteil }) =>
        console.log(`ok: ${ziel}  ${breite}x${hoehe}, `
          + `${(anteil * 100).toFixed(1)} % der Flaeche behalten (Grundmodus)`))
      .catch((e) => { console.error(e.message); process.exit(1); });
  } else {
  if (!quelle || !ziel) {
    console.error("Aufruf: node werkzeug/freistellen.mjs <quelle> <ziel.png> [startX] [startY]");
    process.exit(1);
  }
  const start = sx && sy ? { x: Number(sx), y: Number(sy) } : undefined;
  freistellen(quelle, ziel, start)
    .then(({ breite, hoehe, anteil }) =>
      console.log(`ok: ${ziel}  ${breite}x${hoehe}, `
        + `${(anteil * 100).toFixed(1)} % der Flaeche behalten`))
    .catch((e) => { console.error(e.message); process.exit(1); });
  }
}
