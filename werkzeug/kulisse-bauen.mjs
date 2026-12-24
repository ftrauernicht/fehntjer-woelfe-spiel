/**
 * KULISSEN-ATLAS BAUEN - aus geschnittenen Teilen werden Spieltexturen.
 *
 * Das Gegenstueck zu atlas.mjs, nur fuer Dinge statt fuer die Figur. Gleiche
 * Ausgabe, gleiche Trennung: eine Datei im TexturePacker-Format fuer Phaser,
 * eine frameworkfreie fuer die Spiellogik (ADR 0006).
 *
 * Hier faellt die Entscheidung, die ein Bildmodell nicht treffen kann: WIE
 * GROSS ist ein Teil im Spiel. Die Antwort steht in regeln-kulisse.mjs, in
 * Kacheln, und ist gegen die Figur gesetzt - der Wolf ist zwei Kacheln hoch.
 *
 *   npm run kulisse
 */
import { mkdir, writeFile, readdir } from "node:fs/promises";
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { HOEHE_IN_KACHELN, TEILE, ROLLE, KANTE, SPIEGELN, TRAGEND, OBERKANTE, GELAENDER, FUSS,
         AUFLAGE }
  from "../kunst/vorlage/regeln-kulisse.mjs";
import { LEISTE } from "../src/logik/mitfahren.ts";
import { paketListe, paketeZuordnen } from "../kunst/kulisse-pakete.mjs";
import { kulisse as kulisseWebp, zweierPotenz } from "./auslieferung-bilder.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const ORT = new URL("..", import.meta.url);
// fileURLToPath statt pathname: gilt unter Windows UND Linux (Bau im Container, ADR 0054).
const pfad = (u) => fileURLToPath(u);
const QUELLE = new URL("kunst/kulisse-teile/", ORT);
const ZIEL = new URL("ausgabe/atlas/", ORT);

const KACHEL = 48;
/** Wie beim Wolf: doppelt rendern, halb anzeigen. @see werkzeug/atlas.mjs */
const ZOOM = 2;

/**
 * Wo hoert die TRAGENDE Flaeche auf?
 *
 * Eine Plattform bringt ihre Pfosten mit. Wuerde der Koerper das ganze Bild
 * umfassen, stiesse der Wolf an einen Pfosten wie an eine Wand. Gesucht ist
 * also die Hoehe des Bretts.
 *
 * Gemessen wird von UNTEN. Der erste Versuch lief von oben nach unten und
 * brach bei fast jedem Teil nach wenigen Pixeln ab: Ein gewachsener Umriss
 * - Grasbueschel, Torfsodenkante, Moosrand - ist oben immer ausgefranst,
 * und jede Schwelle, die das verzeiht, verzeiht auch einen Pfosten.
 *
 * Von unten gelesen ist die Sache eindeutig: Pfosten sind SCHMAL. Solange
 * eine Zeile weniger als 55 % der breitesten Zeile fuellt, ist sie Pfosten;
 * sobald sie breiter wird, faengt das Brett an.
 *
 * Teile ohne Pfosten - Torfsoden, Boden, Baumstumpf - kommen damit auf ihre
 * volle Hoehe heraus, und genau das ist richtig: Sie tragen ueberall.
 */
function tragendeHoehe(data, w, h) {
  const breiten = [];
  for (let y = 0; y < h; y++) {
    let voll = 0;
    for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 24) voll++;
    breiten.push(voll);
  }
  const breiteste = Math.max(...breiten);
  let pfosten = 0;
  for (let y = h - 1; y >= 0 && breiten[y] < breiteste * 0.55; y--) pfosten++;
  return h - pfosten;
}

/**
 * Wo faengt die FESTE Oberflaeche an - wie weit unter dem Bildrand?
 *
 * Das Bild eines Bodenstueckes hoert oben nicht beim Boden auf, sondern bei
 * der hoechsten Grasspitze. Wer ein Teil mit seiner Unterkante an den
 * Bildrand des Bodens setzt, setzt es auf die Spitze des laengsten Halms -
 * und es schwebt sichtbar ueber der Narbe. Genau das war im ersten
 * Fehn-Level zu sehen: Torfstapel, Birken und Heide standen alle ein Stueck
 * zu hoch, und der Wolf lief auf Grashalmen.
 *
 * Der erste Versuch suchte die erste Zeile, die 90 % der breitesten Zeile
 * fuellt. Das traegt fuer Gras und faellt bei allem um, was UNTEN am
 * breitesten ist: Ein Baumstumpf mit ausladendem Fuss bekam 35 von 48 px,
 * seine Standflaeche lag damit fast am Boden.
 *
 * Das unterscheidende Merkmal ist nicht die Breite, sondern die Zerfaserung.
 * Grashalme sind viele duenne Striche nebeneinander, eine Schnittflaeche ist
 * ein Stueck. Gesucht ist also die erste Zeile, die
 *
 *   - hoechstens zwei zusammenhaengende Streifen hat (Luecken bis 3 px
 *     zaehlen nicht als Trennung), und
 *   - mindestens 35 % der breitesten Zeile fuellt.
 *
 * Die zweite Bedingung ueberspringt Spitzen, die zwar ein Stueck sind, aber
 * nichts tragen - die Bluetenknospe der Seerose etwa.
 */
function festeOberkante(data, w, h) {
  let breiteste = 0;
  const zeilen = [];
  for (let y = 0; y < h; y++) {
    let voll = 0, streifen = 0, luecke = 99;
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (luecke > 3) streifen++;
        luecke = 0; voll++;
      } else luecke++;
    }
    zeilen.push({ voll, streifen });
    if (voll > breiteste) breiteste = voll;
  }
  for (let y = 0; y < h; y++) {
    const z = zeilen[y];
    if (z.streifen <= 2 && z.voll >= breiteste * 0.35) return y;
  }
  return 0;
}

/**
 * WO STEHT DAS TEIL AUF? (Plan "nichts schwebt", R2)
 *
 * Ein Teil wird mit seiner Bildunterkante gesetzt. Gesehen wird aber seine
 * unterste DECKENDE Reihe, und aufstehen muss es mit den Spalten, die dort
 * unten etwas zeigen - nicht mit der ganzen Bildbreite. Eine Birke steht
 * auf ihrem Stamm, nicht unter ihrer Krone.
 *
 *   fussUnten  durchsichtige Reihen unter der untersten deckenden Reihe
 *   fussVon    erste deckende Spalte im Fussband, vom linken Bildrand
 *   fussBis    hinter der letzten deckenden Spalte im Fussband
 *
 * Deckend heisst Alpha > 24, dieselbe Schwelle wie bei Narbe und Pfosten.
 *
 * DAS FUSSBAND SIND DIE UNTERSTEN 2 SPIELPIXEL (4 Atlasreihen bei Zoom 2).
 * Das ist genau die Luft, die R4 erlaubt: Eine Spalte, deren unterstes
 * Pixel hoechstens 2 px ueber dem Fuss liegt, beruehrt den Boden, wenn das
 * Teil regelgerecht steht - sie gehoert zum Fuss. Eine Reihe allein waere zu
 * wenig: Ein Ball hat unten nur eine Handvoll Pixel, und eine angeschnittene
 * Kantenglaettungs-Reihe entschiede ueber die Spanne. Mehr Reihen holen
 * schraeg haengende Blaetter (Schilf) und die Rundung eines Ballens herein,
 * und der Fuss wird breiter, als das Teil aufliegt. Dieselbe Messung macht
 * werkzeug/schweben-messen.mjs im laufenden Spiel; dort ist an 60
 * Ausschnitten nachgesehen, dass Fuss und Bild zusammenpassen.
 *
 * fussVon/fussBis sind die AEUSSEREN Grenzen. Luecken dazwischen - die zwei
 * Pfosten des Stadiontors - zaehlen zur Spanne: Was zwischen zwei Beinen
 * steht, braucht auch Boden darunter.
 */
const FUSS_BAND = 2 * ZOOM;
function fussMessen(data, w, h) {
  const deckt = (x, y) => data[(y * w + x) * 4 + 3] > 24;
  let unten = -1;
  for (let y = h - 1; y >= 0 && unten < 0; y--)
    for (let x = 0; x < w; x++) if (deckt(x, y)) { unten = y; break; }
  if (unten < 0) throw new Error("Teil ohne einen deckenden Pixel - kein Fuss zu messen");
  let von = w, bis = -1;
  for (let y = unten; y > unten - FUSS_BAND && y >= 0; y--)
    for (let x = 0; x < w; x++)
      if (deckt(x, y)) { if (x < von) von = x; if (x > bis) bis = x; }
  return { fussUnten: h - 1 - unten, fussVon: von, fussBis: bis + 1 };
}

/**
 * WIE SIEHT DIE OBERFLAECHE AUS, Spalte fuer Spalte? (Plan "nichts schwebt", R6)
 *
 * Die oberste deckende Reihe je SPIELspalte, in Spielpixeln vom oberen
 * Bildrand - die hoehere der beiden Atlasspalten, weil man die sieht.
 * Spalten ohne ein deckendes Pixel stehen auf der Bildhoehe: Dort ist
 * nichts, worauf etwas liegen koennte.
 *
 * Gebraucht wird es, wo etwas auf einer BEWEGLICHEN Plattform liegt: Der
 * Ball faehrt auf dem Kahn mit und muss auf dem liegen, was man an seiner
 * Stelle sieht. Die eine Zahl `oberkante` beschreibt den Koerper, und der
 * ist fuer die Ladung bemessen - am Bug liegt die Bordwand 14 px tiefer,
 * und dort lag der Ball 13,5 px in der Luft (probe/schweben-vorher.json).
 *
 * Nur fuer Plattformen, und nicht, wo ein GELAENDER vor dem Deck steht
 * (die Klappe): Die oberste deckende Reihe waere der Handlauf. Dafuer
 * siehe bohlenMessen.
 */
function oberflaecheMessen(data, w, h) {
  const spalten = [];
  for (let c = 0; c < Math.ceil(w / ZOOM); c++) {
    let oben = h;
    for (let x = c * ZOOM; x < Math.min(w, (c + 1) * ZOOM); x++)
      for (let y = 0; y < oben; y++)
        if (data[(y * w + x) * 4 + 3] > 24) { oben = y; break; }
    spalten.push(oben / ZOOM);
  }
  return spalten;
}

/**
 * DIE SICHTBARE NARBE EINES BODENSTUECKS, Spalte fuer Spalte (Plan "nichts
 * schwebt", Befund B0: "Narbe != Koerper").
 *
 * `oberkante` ist EINE Zahl fuer das ganze Bild, und der Koerper des
 * Gelaendes ist eine gerade Linie. Die gemalte Narbe wandert darum herum:
 * Am 18.12. gemessen lag sie im Median 2-3,5 px darueber, an Kerben im
 * Stickerrand bis 7,5 px darunter, und an den runden Abschluessen faellt
 * sie auf den ersten und letzten rund 40 px um 3,5-4 px ab. Wer dort auf
 * der Koerperlinie steht, steht sichtbar ueber Himmel - die Regel muss
 * deshalb an der Narbe pruefen, nicht am Koerper.
 *
 * Gemessen wie in werkzeug/schweben-messen.mjs, damit Regel und
 * Bildmessung dasselbe meinen: Narbe ist die oberste Reihe, ab der ein
 * Fenster von +-4 Spielpixeln 3 Spielpixel lang zu 90 % deckt. Grashalme
 * decken so ein Fenster nie, eine Schnittflaeche immer; der weisse
 * Stickerrand zaehlt mit, denn zwischen Fuss und Rand sieht man Himmel,
 * zwischen Fuss und Narbe nicht.
 *
 * Ergebnis je Spielpixelspalte in Spielpixeln ab Bildoberkante (Spalte
 * gx gemessen in ihrer Mitte gx + 0,5), null, wo nichts deckt. Ein
 * Mittelstueck wird gespiegelt aneinandergereiht (SPIEGELN): Sein Fenster
 * laeuft am Rand gespiegelt weiter, wie im Spiel.
 */
function narbeMessen(data, w, h, gespiegelt) {
  const deckt = (x, y) => data[(y * w + x) * 4 + 3] > 24;
  const spalte = (c) => {
    if (c >= 0 && c < w) return c;
    if (!gespiegelt) return null;
    return c < 0 ? -1 - c : 2 * w - 1 - c;
  };
  const lang = Math.ceil(3 * ZOOM);
  const aus = [];
  for (let gx = 0; gx * ZOOM < w; gx++) {
    const spalten = [];
    for (let d = -4; d < 4; d += 1 / ZOOM) {
      const c = spalte(Math.floor((gx + 0.5 + d) * ZOOM));
      if (c !== null) spalten.push(c);
    }
    const dicht = [];
    for (let r = 0; r < h; r++) {
      let n = 0;
      for (const c of spalten) if (deckt(c, r)) n++;
      dicht.push(n >= spalten.length * 0.9);
    }
    let narbe = null;
    for (let r = 0; r + lang <= h && narbe === null; r++) {
      if (r > 0 && dicht[r - 1]) continue;
      let ok = true;
      for (let j = 0; j < lang && ok; j++) ok = dicht[r + j];
      if (ok) narbe = r / ZOOM;
    }
    aus.push(narbe);
  }
  return aus;
}

/**
 * WO SIND DIE BOHLEN, wenn ein Gelaender davorsteht?
 *
 * Die frueher von Hand gesetzte OBERKANTE der Klappe (41) war nicht die Bohlenlage.
 * Zwischen den Holmen ist das Gelaender keine Luft, sondern weisser und
 * grauer Aufkleber-Grund, deckend. Die Regel "fuenfzehn Zeilen ueber 90 %
 * Breite" (regeln-kulisse.mjs) traf darum das weisse Band UNTER dem
 * unteren Holm. Die Bohlen fangen 11 px tiefer an, bei 52: Dort laeuft
 * die dunkle Umrisslinie ueber 84 % der Breite, darueber keine Zeile ueber
 * 16 % (nachgemessen am 18.12.).
 *
 * Gesucht wird darum je Spalte, ab GELAENDER abwaerts, die erste WAAGERECHTE
 * dunkle Linie: dunkel in der Spalte und drei Atlaspixel links und rechts
 * davon. Eine senkrechte - die Flanke eines Pfostens - faellt dabei heraus,
 * denn neben ihr ist Holz oder Weiss. Am Scharnier findet sie die Oberkante
 * des Gehaeuses, und das ist richtig: Dort liegt ein Ball darauf.
 *
 * Daraus kommen zwei Werte: `oberflaeche` je Spalte fuer das, was auf dem
 * Deck liegt (R6), und `oberkante` - der Median dieser Linie - fuer den
 * Koerper, auf dem der Wolf laeuft. Der Median, weil Pfosten (0,5 px hoeher)
 * und das Scharniergehaeuse nur wenige Spalten sind; die Bohlen sind fast
 * alle.
 */
function bohlenMessen(data, w, h, abZeile) {
  const dunkel = (x, y) => {
    const i = (y * w + Math.min(w - 1, Math.max(0, x))) * 4;
    return data[i + 3] > 128 && data[i] + data[i + 1] + data[i + 2] < 200;
  };
  const spalten = [];
  for (let c = 0; c < Math.ceil(w / ZOOM); c++) {
    let oben = h;
    for (let x = c * ZOOM; x < Math.min(w, (c + 1) * ZOOM); x++)
      for (let y = abZeile; y < oben; y++)
        if (dunkel(x - 3, y) && dunkel(x, y) && dunkel(x + 3, y)) { oben = y; break; }
    spalten.push(oben / ZOOM);
  }
  return spalten;
}

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** Auflage-Arten nach R1 - was sonst in AUFLAGE steht, ist ein Tippfehler. */
const ARTEN = new Set(["steht", "schwimmt", "steckt", "haengt", "frei"]);
/** Worin ein Teil stecken kann - je Untergrund eine eigene Tiefe. */
const UNTERGRUENDE = new Set(["wasser", "land"]);

await mkdir(pfad(ZIEL), { recursive: true });
const vorhanden = new Set((await readdir(pfad(QUELLE))).map(d => d.replace(/\.png$/, "")));
const namen = Object.values(TEILE).flat().filter(n => vorhanden.has(n));

// Laut scheitern statt still: Ein Eintrag fuer ein Teil, das es nicht gibt,
// oder ein steckt ohne Tiefe waere sonst einfach wirkungslos.
const alleTeile = new Set(Object.values(TEILE).flat());
for (const [tabelle, eintraege] of [["AUFLAGE", AUFLAGE], ["FUSS", FUSS]])
  for (const n of Object.keys(eintraege))
    if (!alleTeile.has(n)) throw new Error(`${tabelle}: unbekanntes Teil "${n}"`);
for (const [n, a] of Object.entries(AUFLAGE)) {
  if (!ARTEN.has(a.auflage)) throw new Error(`AUFLAGE ${n}: unbekannte Art "${a.auflage}"`);
  if ((a.auflage === "steckt") !== (a.eintauchen !== undefined))
    throw new Error(`AUFLAGE ${n}: "eintauchen" gehoert genau zu "steckt"`);
  if (a.eintauchen === undefined) continue;
  const unter = Object.keys(a.eintauchen);
  if (!unter.length || unter.some((u) => !UNTERGRUENDE.has(u)
      || !(typeof a.eintauchen[u] === "number" && a.eintauchen[u] >= 0)))
    throw new Error(`AUFLAGE ${n}: "eintauchen" braucht { wasser?, land? } in Spielpixeln, `
      + `war ${JSON.stringify(a.eintauchen)}`);
}

const teile = [];
for (const name of namen) {
  const datei = pfad(new URL(`${name}.png`, QUELLE));
  const roh = await sharp(datei).metadata();
  const k = KANTE[name] ?? { links: 0, rechts: 0 };
  const beschnitten = await sharp(datei)
    .extract({ left: k.links, top: 0, width: roh.width - k.links - k.rechts, height: roh.height })
    .toBuffer();
  const m = await sharp(beschnitten).metadata();

  const hoehe = Math.round((HOEHE_IN_KACHELN[name] ?? 1) * KACHEL * ZOOM);
  const breite = Math.round(m.width * hoehe / m.height);
  const bild = await sharp(beschnitten).resize(breite, hoehe).png().toBuffer();
  const { data } = await sharp(bild).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Von Hand gesetzte Werte schlagen die Messung (FUSS, in Spielpixeln).
  const fussGemessen = fussMessen(data, breite, hoehe);
  const fuss = {};
  for (const f of ["fussUnten", "fussVon", "fussBis"])
    fuss[f] = FUSS[name]?.[f] !== undefined ? FUSS[name][f] * ZOOM : fussGemessen[f];
  const rolle = ROLLE[name] ?? "schmuck";
  // Hinter einem Gelaender traegt das Deck darunter, gemessen (bohlenMessen).
  const bohlen = GELAENDER[name] !== undefined
    ? bohlenMessen(data, breite, hoehe, GELAENDER[name] * ZOOM) : null;
  const bohlenlage = bohlen && median(bohlen.filter((o) => o < hoehe / ZOOM)) * ZOOM;
  teile.push({ name, bild, breite, hoehe, fuss, fussVonHand: FUSS[name] !== undefined,
    narbe: rolle === "boden" ? narbeMessen(data, breite, hoehe, SPIEGELN.has(name)) : null,
    auflage: AUFLAGE[name] ?? { auflage: "steht" },
    rolle,
    // Von Hand gesetzte Werte schlagen die Messung (TRAGEND, in Spielpixeln).
    oberkante: OBERKANTE[name] !== undefined ? OBERKANTE[name] * ZOOM
      : bohlen ? bohlenlage
      : festeOberkante(data, breite, hoehe),
    drehpunkt: GELAENDER[name] !== undefined ? GELAENDER[name] * ZOOM : null,
    tragend: TRAGEND[name] !== undefined
      ? TRAGEND[name] * ZOOM
      : tragendeHoehe(data, breite, hoehe),
    oberflaeche: ROLLE[name] !== "plattform" || OBERKANTE[name] !== undefined ? null
      : bohlen ?? oberflaecheMessen(data, breite, hoehe) });
}

teile.push(await leisteBauen());

/**
 * DIE LEISTE AUF DER KLAPPE - ein weisses Holz wie das Gelaender.
 *
 * Eigner, 18.12.: Ball 58,5 bleibt an einer Leiste am Deck haengen, statt
 * zum Scharnier zu rollen. Sie sieht aus wie ein Teil der Bruecke: dieselben
 * Farben wie in kunst/bruecke.mjs, dunkler Umriss, oben und an den Seiten
 * der weisse Aufkleberrand wie bei jedem Teil.
 * Unten hat sie keinen Rand: Sie steht auf den Bohlen, und ihr unterer
 * Umriss liegt auf deren Umrisslinie - wie bei den Pfosten im Bild.
 *
 * Masse aus logik/mitfahren.ts (LEISTE), weil sie Physik sind: Hoehe und
 * Breite bis zur Aussenkante des dunklen Umrisses (warum nicht samt
 * weissem Rand, steht dort). Der Rand kommt aussen dazu, das Bild ist
 * darum 6 px breiter und 3 px hoeher - und noch eine Spielzeile, weil die
 * in der Umrisslinie der Bohlen steckt. Rand 3 px, Umriss 1,5 px (die
 * Klappe: 4 und 1,3 - etwas schmaler, weil das Teil klein ist), Holz 7 px.
 */
async function leisteBauen() {
  const RAND = 6, UMRISS = 3;
  const B = LEISTE.breite * ZOOM + 2 * RAND, H = (LEISTE.hoehe + 1) * ZOOM + RAND;
  const holzB = B - 2 * (RAND + UMRISS), holzH = H - RAND - 2 * UMRISS;
  const flaeche = (x, y, b, h, rund, farbe) =>
    `<path d="M${x},${y + h} V${y + rund} Q${x},${y} ${x + rund},${y} H${x + b - rund} `
    + `Q${x + b},${y} ${x + b},${y + rund} V${y + h} Z" fill="${farbe}"/>`;
  // Der Umriss bekommt fast scharfe Ecken: An seiner oberen Ecke lehnt der
  // Ball, und eine Rundung von 1,5 px liess ihn bei offener Klappe sichtbar
  // vor der Leiste haengen.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}">`
    + flaeche(0, 0, B, H, 5, "#fefefe")
    + flaeche(RAND, RAND, B - 2 * RAND, H - RAND, 1, "#000000")
    + flaeche(RAND + UMRISS, RAND + UMRISS, holzB, holzH, 0, "#f3f4ef")
    + flaeche(RAND + UMRISS, RAND + UMRISS, holzB * 0.35, holzH, 0, "#c9d0d3") + `</svg>`;
  const bild = await sharp(Buffer.from(svg)).png().toBuffer();
  return { name: "klappen-leiste", bild, breite: B, hoehe: H,
    fuss: { fussUnten: H, fussVon: RAND, fussBis: B - RAND }, fussVonHand: false,
    auflage: { auflage: "steht" }, rolle: "schmuck", oberkante: 0, tragend: H,
    oberflaeche: null };
}

// Einfaches Regalpacken: nach Hoehe sortiert, Zeile fuer Zeile.
const MAX = 4096, LUFT = 2;
function packen(liste, luft = LUFT, feld = "") {
  const sortiert = [...liste].sort((a, b) => b.hoehe - a.hoehe);
  let x = 0, y = 0, zeilenhoehe = 0, breite = 0;
  for (const t of sortiert) {
    if (x + t.breite + luft > MAX) { x = 0; y += zeilenhoehe + luft; zeilenhoehe = 0; }
    t[feld + "x"] = x; t[feld + "y"] = y;
    x += t.breite + luft;
    zeilenhoehe = Math.max(zeilenhoehe, t.hoehe);
    breite = Math.max(breite, x);
  }
  return { sortiert, breite, hoehe: y + zeilenhoehe };
}
const { sortiert, breite: blattB, hoehe: blattH } = packen(teile);

await sharp({ create: { width: blattB, height: blattH, channels: 4,
                        background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite(sortiert.map(t => ({ input: t.bild, left: t.x, top: t.y })))
  .png({ compressionLevel: 9 }).toFile(pfad(new URL("kulisse.png", ZIEL)));

const rahmen = {};
for (const t of teile) rahmen[t.name] = {
  frame: { x: t.x, y: t.y, w: t.breite, h: t.hoehe },
  rotated: false, trimmed: false,
  spriteSourceSize: { x: 0, y: 0, w: t.breite, h: t.hoehe },
  sourceSize: { w: t.breite, h: t.hoehe },
};
await writeFile(pfad(new URL("kulisse.json", ZIEL)), JSON.stringify({
  frames: rahmen,
  meta: { app: "werkzeug/kulisse-bauen.mjs", image: "kulisse.png", format: "RGBA8888",
          size: { w: blattB, h: blattH }, scale: "1" } }, null, 1) + "\n");

/**
 * DIE PAKETE, die das Spiel wirklich laedt (ADR 0056, kunst/kulisse-pakete.mjs).
 * kulisse.png bleibt als ganzes Blatt fuer die Werkzeuge (schweben-messen,
 * mitfahren-pruefen); ausgeliefert werden die Pakete als WebP.
 *
 * Das Menuepaket hat Zweierpotenz-Kanten: Es bekommt Mipmaps, weil das Menue
 * Ball, Pokale und Bildzeichen stark verkleinert zeigt. 8 px Luft halten die
 * verkleinerten Stufen der Nachbarn auseinander. Die anderen Pakete werden im
 * Level etwa in Atlasgroesse gezeigt und brauchen das nicht.
 */
const zuordnung = paketeZuordnen(teile.map((t) => t.name));
const inhalt = {};
for (const p of paketListe()) {
  const liste = teile.filter((t) => zuordnung[t.name] === p);
  if (!liste.length) continue;
  const mip = p === "menue";
  const { breite, hoehe } = packen(liste, mip ? 8 : LUFT, "p");
  const B = mip ? zweierPotenz(breite) : breite, H = mip ? zweierPotenz(hoehe) : hoehe;
  const png = await sharp({ create: { width: B, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(liste.map((t) => ({ input: t.bild, left: t.px, top: t.py }))).png().toBuffer();
  await kulisseWebp(png, pfad(new URL(`kulisse-${p}.webp`, ZIEL)));
  const frames = {};
  for (const t of liste) frames[t.name] = {
    frame: { x: t.px, y: t.py, w: t.breite, h: t.hoehe }, rotated: false, trimmed: false,
    spriteSourceSize: { x: 0, y: 0, w: t.breite, h: t.hoehe }, sourceSize: { w: t.breite, h: t.hoehe } };
  await writeFile(pfad(new URL(`kulisse-${p}.json`, ZIEL)), JSON.stringify({ frames,
    meta: { app: "werkzeug/kulisse-bauen.mjs", image: `kulisse-${p}.webp`, format: "RGBA8888", size: { w: B, h: H }, scale: "1" } }) + "\n");
  inhalt[p] = liste.map((t) => t.name);
}

const spiel = {};
for (const t of teile) spiel[t.name] = {
  rolle: t.rolle,
  breite: Math.round(t.breite / ZOOM), hoehe: Math.round(t.hoehe / ZOOM),
  tragend: Math.round(t.tragend / ZOOM),
  oberkante: Math.round(t.oberkante / ZOOM),
  // NICHT auf ganze Pixel gerundet: Ein halber Pixel Fuss ist ein Viertel
  // der erlaubten Luft (R4). Bei Zoom 2 sind es ohnehin halbe Pixel.
  fussUnten: t.fuss.fussUnten / ZOOM,
  fussVon: t.fuss.fussVon / ZOOM,
  fussBis: t.fuss.fussBis / ZOOM,
  auflage: t.auflage.auflage,
  ...(t.oberflaeche ? { oberflaeche: t.oberflaeche } : {}),
  // Um diese Zeile dreht sich ein Teil, das gelagert ist (GELAENDER).
  ...(t.drehpunkt !== null && t.drehpunkt !== undefined ? { drehpunkt: t.drehpunkt / ZOOM } : {}),
  ...(t.auflage.eintauchen !== undefined ? { eintauchen: t.auflage.eintauchen } : {}),
  ...(t.narbe ? { narbe: t.narbe } : {}),
};
await writeFile(pfad(new URL("kulisse-teile.json", ZIEL)), JSON.stringify({
  hinweis: "Erzeugt von werkzeug/kulisse-bauen.mjs. Quelle: kunst/kulisse-teile/ und regeln-kulisse.mjs.",
  kachel: KACHEL, zoom: ZOOM, teile: spiel }, null, 1) + "\n");

// --- Nahtprobe. Ein Stueck, das aneinandergereiht wird, muss das AUSHALTEN;
//     ob es das tut, sieht man nicht am Einzelstueck, sondern nur an vieren.
for (const t of teile.filter(t => SPIEGELN.has(t.name))) {
  const kopien = [];
  for (let i = 0; i < 4; i++) {
    const b = i % 2 ? await sharp(t.bild).flop().toBuffer() : t.bild;
    kopien.push({ input: b, left: i * t.breite, top: 0 });
  }
  const datei = pfad(new URL(`../kulisse-naht-${t.name}.png`, ZIEL));
  await sharp({ create: { width: t.breite * 4, height: t.hoehe, channels: 4,
                          background: { r: 140, g: 197, b: 232, alpha: 1 } } })
    .composite(kopien).png().toFile(datei);
  console.log(`  Nahtprobe: ausgabe/kulisse-naht-${t.name}.png`);
}

console.log(`\n  Kulisse: ${teile.length} Teile, Blatt ${blattB}x${blattH} px\n`);
console.log(`    Teil                Rolle       Spielgroesse   traegt oben   Narbe   Fuss unten  Fuss von-bis    Auflage`);
for (const t of teile)
  console.log(`    ${t.name.padEnd(18)} ${t.rolle.padEnd(10)} `
    + `${String(Math.round(t.breite / ZOOM)).padStart(4)}x${String(Math.round(t.hoehe / ZOOM)).padStart(3)} px`
    + `     ${String(Math.round(t.tragend / ZOOM)).padStart(3)} px`
    + `   ${String(Math.round(t.oberkante / ZOOM)).padStart(3)} px`
    + `   ${String(t.fuss.fussUnten / ZOOM).padStart(5)} px`
    + `  ${String(t.fuss.fussVon / ZOOM).padStart(5)}-${String(t.fuss.fussBis / ZOOM).padEnd(5)} px`
    + `${t.fussVonHand ? "*" : " "}  ${t.auflage.auflage}${t.auflage.eintauchen !== undefined
      ? " " + Object.entries(t.auflage.eintauchen).map(([u, px]) => `${u} ${px} px`).join(", ") : ""}`);
console.log(`\n    * Fuss von Hand gesetzt (FUSS in regeln-kulisse.mjs)`);
console.log(`\n  ausgabe/atlas/kulisse.png + kulisse.json + kulisse-teile.json`);
console.log(`  ausgeliefert, je Paket kulisse-<paket>.webp + .json:`);
for (const [p, n] of Object.entries(inhalt))
  console.log(`    ${p.padEnd(11)} ${String(n.length).padStart(3)} Teile  ${(statSync(pfad(new URL(`kulisse-${p}.webp`, ZIEL))).size / 1024).toFixed(0).padStart(5)} KB`);
console.log("");
