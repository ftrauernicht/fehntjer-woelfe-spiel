/**
 * DIE LANDSCHAFT HINTER DEM LEVEL - gezeichnet, nicht generiert.
 *
 *   node kunst/hintergrund.mjs     laeuft in `npm run kulisse` mit
 *
 * Schreibt nach ausgabe/atlas/: je Kulisse drei Streifen (fern, mittel, nah),
 * die sich nahtlos wiederholen, dazu Wahrzeichen, Windraeder und Wolken als
 * einzelne Bilder. Wo sie stehen, sagt hintergrund.json.
 *
 * DREI REGELN (wissen/2026-12-19-hintergruende-in-plattformspielen.md):
 *   - Keine schwarze Linie, kein weisser Saum. Beides heisst im Spiel: Das
 *     kann man anfassen.
 *   - Heller und blasser als alles Bespielbare, und je ferner, desto blasser.
 *   - Ein Wahrzeichen steht einmal im Level, nicht in jeder Wiederholung.
 *
 * Vorbilder sind Spetzerfehn und Ostgrossefehn, neu gezeichnet.
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const ZIEL = new URL("../ausgabe/atlas/", import.meta.url);
/** Streifenbreite, und welcher Ausschnitt des Bildes (720 hoch) er ist. */
const BREIT = 2560, OBEN = 400, HOCH = 320;
const HORIZONT = { fern: 506, mittel: 548, nah: 572 };
const F = { fern: "#b5d3de", turm: "#a9cad6", mittel: "#9fc6c2", baum: "#94beb7", nah: "#92bfab", ufer: "#85b39f",
  ziegel: "#cbb0a4", dach: "#c2a79c", reet: "#b9b39f", weiss: "#eef5f6", wasser: "#8fb4c2", glanz: "#a9cdd5", holz: "#b3a797" };

let saat = 1;
const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
const eck = (farbe, ...p) => `<polygon points="${p.map((q) => q.join(",")).join(" ")}" fill="${farbe}"/>`;
const kasten = (farbe, x, y, b, h, r = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${farbe}"/>`;
const kreis = (farbe, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbe}"/>`;
const linie = (farbe, d, ...p) => `<polyline points="${p.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${farbe}" stroke-width="${d}" stroke-linecap="round" stroke-linejoin="round"/>`;

async function schreiben(name, b, h, svg, oben = 0) {
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 ${oben} ${b} ${h}">${svg}</svg>`))
    .png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL(`hintergrund-${name}.png`, ZIEL)));
}

// --- Was in den Streifen steht. x ist die linke Kante, y der Boden. ---------
const baum = (x, y, r) => kasten(F.baum, x - 3, y - r * 1.1, 6, r * 1.1 + 4)
  + kreis(F.baum, x, y - r * 1.5, r) + kreis(F.baum, x + r * 0.65, y - r * 1.25, r * 0.72) + kreis(F.baum, x - r * 0.6, y - r * 1.2, r * 0.66);
const fenster = (x, y, n, schritt) => Array.from({ length: n }, (_, i) => kasten(F.weiss, x + i * schritt, y, 9, 13)).join("");
/** Fehnhaus: niedrig, Klinker, Walmdach, Tuer in der Mitte. */
const fehnhaus = (x, y, b, h = 30) => kasten(F.ziegel, x, y - h, b, h + 4)
  + eck(F.dach, [x - 6, y - h + 1], [x + 16, y - h - 25], [x + b - 16, y - h - 25], [x + b + 6, y - h + 1])
  + kasten(F.ziegel, x + b * 0.3, y - h - 34, 8, 14) + fenster(x + 12, y - h + 8, Math.floor((b - 14) / 24), 24);
/** Gulfhof: vorn das Wohnhaus, hinten die breite Scheune unter tiefem Dach. */
const gulfhof = (x, y) => kasten(F.ziegel, x, y - 30, 62, 34) + eck(F.dach, [x - 5, y - 29], [x + 10, y - 58], [x + 70, y - 58], [x + 70, y - 29])
  + kasten(F.ziegel, x + 62, y - 20, 128, 24) + eck(F.dach, [x + 56, y - 19], [x + 84, y - 72], [x + 168, y - 72], [x + 198, y - 19])
  + fenster(x + 9, y - 22, 2, 24) + kasten(F.holz, x + 150, y - 17, 22, 21);
const kuh = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s} 1)">` + kasten("#e9eff0", 0, -22, 26, 13, 4) + kasten("#e9eff0", 3, -12, 3, 12)
  + kasten("#e9eff0", 20, -12, 3, 12) + kasten("#e9eff0", 25, -25, 9, 8, 2) + `<g fill="#7f9a9d"><ellipse cx="9" cy="-17" rx="5.5" ry="4"/><ellipse cx="20" cy="-15" rx="3.5" ry="3"/><rect x="25" y="-25" width="4" height="5"/></g></g>`;
const zaun = (x, y, n) => linie(F.weiss, 1.6, [x, y - 10], [x + n * 22, y - 10])
  + Array.from({ length: n + 1 }, (_, i) => kasten(F.weiss, x + i * 22 - 1.5, y - 14, 3, 15)).join("");
const schilf = (x, y) => Array.from({ length: 7 }, (_, i) => linie(F.ufer, 2, [x + i * 4, y], [x + i * 4 + (z() - 0.5) * 8, y - 12 - z() * 12])).join("");
/** Der Kanal laeuft quer durch die nahe Ebene. */
const kanal = () => kasten(F.ufer, 0, 586, BREIT, 5) + kasten(F.wasser, 0, 590, BREIT, 20) + kasten(F.ufer, 0, 609, BREIT, 4)
  + Array.from({ length: 34 }, () => kasten(F.glanz, z() * (BREIT - 80), 594 + z() * 12, 24 + z() * 46, 1.6, 0.8)).join("");
const boot = (x, y) => eck(F.holz, [x, y - 13], [x + 10, y], [x + 88, y], [x + 102, y - 15]) + linie(F.weiss, 2, [x, y - 13], [x + 102, y - 15])
  + kasten(F.weiss, x + 58, y - 25, 24, 12, 2) + linie(F.holz, 3, [x + 38, y - 12], [x + 38, y - 78])
  + eck(F.weiss, [x + 41, y - 76], [x + 41, y - 20], [x + 74, y - 24]);

/** Stadthaus mit Treppengiebel, wie sie in der Leeraner Altstadt stehen. */
const giebelhaus = (x, y, b, h, farbe = F.ziegel) => { const s = b / 8;
  return kasten(farbe, x, y - h, b, h + 4) + [0, 1, 2, 3].map((i) => kasten(farbe, x + i * s, y - h - (i + 1) * 9, b - 2 * i * s, 10)).join("")
    + [0, 1].map((r) => fenster(x + b * 0.16, y - h + 8 + r * 24, Math.floor(b * 0.8 / 18), 18)).join(""); };
const traufhaus = (x, y, b, h) => kasten(F.ziegel, x, y - h, b, h + 4) + eck(F.dach, [x - 4, y - h + 1], [x + 8, y - h - 24], [x + b - 8, y - h - 24], [x + b + 4, y - h + 1]) + fenster(x + 10, y - h + 10, Math.floor((b - 12) / 21), 21);
/** Festzelt und Bude, weit weg: nur Streifen und Wimpel. */
const zelt = (x, y, b, h = 34) => kasten(F.weiss, x, y - h * 0.5, b, h * 0.5 + 3) + eck("#d9b3a8", [x - 5, y - h * 0.48], [x + b * 0.5, y - h * 1.25], [x + b + 5, y - h * 0.48])
  + eck(F.weiss, [x + b * 0.28, y - h * 0.48], [x + b * 0.5, y - h * 1.25], [x + b * 0.44, y - h * 0.48]) + eck(F.weiss, [x + b * 0.62, y - h * 0.48], [x + b * 0.5, y - h * 1.25], [x + b * 0.78, y - h * 0.48])
  + linie("#d9b3a8", 2, [x + b * 0.5, y - h * 1.25], [x + b * 0.5, y - h * 1.6]);
const menschen = (x, y, n) => Array.from({ length: n }, (_, i) => { const h = 15 + z() * 6, p = x + i * 9 + z() * 5, f = ["#a9c3c4", "#c4b3a9", "#b7b9cb"][i % 3];
  return kreis(f, p.toFixed(1), (y - h).toFixed(1), 3.4) + kasten(f, p - 3.6, y - h + 3, 7.2, h - 2, 3); }).join("");

// --- Die drei Kulissen -------------------------------------------------------
const y = HORIZONT;
const baumkante = (farbe, boden, n, klein, gross) => {
  // Kuppen, die ueber den Rand reichen, erscheinen auf beiden Seiten: nahtlos.
  let aus = "";
  for (let i = 0; i < n; i++) { const x = z() * BREIT, r = klein + z() * (gross - klein);
    for (const v of [-BREIT, 0, BREIT]) if (x + v > -r && x + v < BREIT + r) aus += kreis(farbe, (x + v).toFixed(1), boden + 2, r.toFixed(1)); }
  return aus;
};
const KULISSEN = {
  spetzerfehn: {
    fern: () => baumkante(F.fern, y.fern, 190, 5, 15),
    mittel: () => [60, 112, 560, 602, 1010, 1330, 1372, 1660, 2130, 2176, 2470].map((x, i) => baum(x, y.mittel, 24 + (i * 7) % 15)).join("")
      + fehnhaus(190, y.mittel, 92) + fehnhaus(700, y.mittel, 112, 32) + fehnhaus(852, y.mittel, 86, 28)
      + gulfhof(1450, y.mittel) + fehnhaus(1800, y.mittel, 96) + fehnhaus(1930, y.mittel, 84, 28) + fehnhaus(2290, y.mittel, 106, 31),
    nah: () => kanal() + kuh(240, 582) + kuh(298, 584, -1) + kuh(770, 583) + kuh(1250, 582, -1) + kuh(1292, 585) + kuh(1990, 583) + kuh(2340, 584, -1)
      + zaun(900, 584, 9) + zaun(2060, 584, 7) + schilf(420, 590) + schilf(1120, 590) + schilf(1700, 590) + schilf(2480, 590),
    stehen: [
      { teil: "muehle", ebene: "fern", wo: [0.1, 0.62] }, { teil: "windrad", ebene: "fern", wo: [0.03, 0.34, 0.37, 0.4, 0.86, 0.9], mass: [0.8, 1, 0.85, 0.9, 1, 0.8] },
      { teil: "kirche", ebene: "mittel", wo: [0.27, 0.8] }, { teil: "bruecke", ebene: "nah", wo: [0.5] },
    ],
  },
  ostgrossefehn: {
    fern: () => baumkante(F.fern, y.fern, 230, 6, 18),
    mittel: () => baumkante(F.baum, y.mittel, 60, 8, 17)
      + [90, 480, 528, 930, 1240, 1700, 1748, 2100, 2500].map((x, i) => baum(x, y.mittel, 26 + (i * 5) % 14)).join("")
      + gulfhof(220, y.mittel) + fehnhaus(640, y.mittel, 96) + fehnhaus(762, y.mittel, 96) + gulfhof(1010, y.mittel)
      + fehnhaus(1380, y.mittel, 110, 32) + fehnhaus(1520, y.mittel, 88, 28) + gulfhof(1850, y.mittel) + fehnhaus(2270, y.mittel, 100),
    nah: () => kanal() + boot(330, 606) + boot(1480, 605) + schilf(120, 590) + schilf(148, 591) + schilf(800, 590) + schilf(1180, 590) + schilf(1208, 591) + schilf(2000, 590)
      + kuh(960, 583) + kuh(1010, 585, -1) + kuh(2300, 583) + zaun(600, 584, 8) + zaun(1760, 584, 9),
    stehen: [
      { teil: "windrad", ebene: "fern", wo: [0.12, 0.16, 0.55, 0.93], mass: [1, 0.85, 0.9, 1] }, { teil: "muehle", ebene: "fern", wo: [0.32] },
      { teil: "mast", ebene: "mittel", wo: [0.2, 0.74] }, { teil: "kirche", ebene: "mittel", wo: [0.5] },
      { teil: "bruecke", ebene: "nah", wo: [0.1, 0.66] },
    ],
  },
};

// Leer: Altstadt statt Doerfer, und davor ein voller Markt statt Kanal.
KULISSEN.leer = {
  fern: () => baumkante(F.fern, y.fern, 120, 5, 13) + Array.from({ length: 46 }, (_, i) => { const x = i * 56 + z() * 20, h = 14 + z() * 22;
    return kasten(F.fern, x, y.fern - h, 44, h + 4) + eck(F.fern, [x - 2, y.fern - h], [x + 22, y.fern - h - 15], [x + 46, y.fern - h]); }).join(""),
  mittel: () => [30, 420, 905, 1390, 1905, 2420].map((x, i) => baum(x, y.mittel, 24 + (i * 5) % 12)).join("")
    + [70, 520, 1000, 1480, 2010].map((x, i) => giebelhaus(x, y.mittel, 62, 58 + (i * 7) % 12) + traufhaus(x + 66, y.mittel, 84, 48) + giebelhaus(x + 154, y.mittel, 54, 66, "#c6b3a4")
      + (i % 2 ? traufhaus(x + 212, y.mittel, 112, 44) : giebelhaus(x + 212, y.mittel, 70, 54) + traufhaus(x + 286, y.mittel, 78, 50))).join(""),
  nah: () => [40, 250, 640, 1080, 1290, 1720, 2130, 2380].map((x, i) => zelt(x, 590, 92 + (i * 37) % 70, 36 + (i * 5) % 12)).join("")
    + [180, 470, 820, 1500, 1960, 2300].map((x, i) => menschen(x, 596, 7 + i % 4)).join("") + zaun(940, 594, 5) + zaun(1600, 594, 4),
  stehen: [
    { teil: "stadtkirche", ebene: "fern", wo: [0.3, 0.78] }, { teil: "windrad", ebene: "fern", wo: [0.06, 0.1], mass: [0.8, 0.9] },
    { teil: "rathaus", ebene: "mittel", wo: [0.42] }, { teil: "hafen", ebene: "nah", wo: [0.8, 0.934] },
  ],
};

// Sielhafen an der Kueste: hinten der Deich, davor Giebelhaeuser, vorn das Hafenbecken.
const deich = (boden, farbe) => `<path d="M0,${boden + 2} L0,${boden - 22} C${BREIT * 0.25},${boden - 30} ${BREIT * 0.5},${boden - 18} ${BREIT * 0.75},${boden - 26} S${BREIT},${boden - 22} ${BREIT},${boden - 22} L${BREIT},${boden + 2} Z" fill="${farbe}"/>`;
const schafe = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + i * 19 + z() * 8}" cy="${y - 4 - z() * 3}" rx="6" ry="3.6" fill="${F.weiss}"/>`).join("");
const kutter = (x, y, m = 1) => `<g transform="translate(${x} ${y}) scale(${m})">` + eck("#a7bfc8", [0, -14], [8, 0], [86, 0], [98, -18]) + kasten(F.weiss, 54, -32, 26, 18, 2)
  + linie("#a7bfc8", 3, [34, -14], [34, -70]) + linie("#a7bfc8", 2.4, [34, -60], [-14, -24]) + linie("#a7bfc8", 2.4, [34, -60], [86, -26]) + linie("#b9ccd2", 1.2, [34, -70], [96, -18]) + "</g>";
const moewen = (n) => Array.from({ length: n }, () => { const x = z() * BREIT, yy = 430 + z() * 60; return linie("#d9e6ea", 2, [x - 7, yy - 3], [x, yy], [x + 7, yy - 3]); }).join("");
KULISSEN.greetsiel = {
  fern: () => baumkante(F.fern, y.fern, 40, 4, 9) + deich(y.fern, F.fern) + schafe(300, y.fern - 18, 5) + schafe(1500, y.fern - 22, 4) + schafe(2100, y.fern - 19, 6) + moewen(9),
  mittel: () => baumkante(F.baum, y.mittel, 24, 8, 14) + [40, 610, 1180, 1760, 2290].map((x, i) => giebelhaus(x, y.mittel, 56, 52 + (i * 9) % 14) + giebelhaus(x + 62, y.mittel, 64, 60, "#c6b3a4")
    + traufhaus(x + 132, y.mittel, 90, 42) + giebelhaus(x + 228, y.mittel, 58, 66 - (i * 5) % 10) + (i % 2 ? giebelhaus(x + 292, y.mittel, 70, 50, "#c6b3a4") : baum(x + 330, y.mittel, 22))).join(""),
  nah: () => kanal() + [120, 380, 760, 1110, 1420, 1830, 2210].map((x, i) => kutter(x, 604, 0.85 + (i % 3) * 0.1)).join("")
    + [60, 620, 1300, 2050, 2480].map((x) => kasten(F.holz, x, 576, 7, 30) + `<ellipse cx="${x + 3.5}" cy="574" rx="7" ry="4" fill="${F.weiss}"/>`).join(""),
  stehen: [
    { teil: "muehle-gruen", ebene: "fern", wo: [0.22, 0.82] }, { teil: "muehle-rot", ebene: "fern", wo: [0.27, 0.87] },
    { teil: "windrad", ebene: "fern", wo: [0.05, 0.5, 0.55], mass: [0.8, 0.9, 0.75] }, { teil: "schiefturm", ebene: "mittel", wo: [0.45] },
  ],
};

// Am Timmeler Meer: flache Wiesen mit Graeben, Windparks in langer Reihe, die Stromleitung ueber dem
// See; davor Erlen und Weiden, weisse Wohnwagen am Campingplatz und das moorbraune Wasser.
const wohnwagen = (x, y, b = 46) => kasten(F.weiss, x, y - 22, b, 20, 7) + kasten("#b9d3dc", x + b - 14, y - 18, 9, 7, 2) + kasten("#c7cfd2", x + 6, y - 2, 6, 4);
// Der See muss sich als WASSER lesen, nicht als Weg: kein heller Bordstein oben und unten, sondern
// gruenes Ufer; am fernen Rand spiegelt sich der Himmel graublau, nach vorn kommt das Moorbraun
// durch; die Glanzstriche sind kurze Bogen in Reihen, wie Wellen im Gegenlicht.
const meerwasser = () => `<defs><linearGradient id="meer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cdd4"/>`
  + `<stop offset="0.45" stop-color="#a3a69c"/><stop offset="1" stop-color="#8f7d6b"/></linearGradient></defs>`
  + kasten(F.ufer, 0, 586, BREIT, 4) + `<rect x="0" y="589" width="${BREIT}" height="24" fill="url(#meer)"/>` + kasten(F.ufer, 0, 612, BREIT, 3)
  + Array.from({ length: 16 }, (_, i) => `<ellipse cx="${(i * 431) % BREIT}" cy="592" rx="${30 + (i * 13) % 40}" ry="2.4" fill="${F.ufer}" opacity="0.45"/>`).join("")
  + Array.from({ length: 70 }, (_, i) => { const x = (i * 367) % 2520, y = 595 + (i * 7) % 15, b = 6 + (i * 5) % 8;
    return `<path d="M${x},${y} q${b / 2},-2.2 ${b},0" fill="none" stroke="#e4eef0" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>`; }).join("");
const segelboot = (x, y, m = 1) => `<g transform="translate(${x} ${y}) scale(${m})">` + eck("#e6e4dc", [0, -8], [6, 0], [44, 0], [52, -10]) + eck("#f3f1ea", [24, -10], [24, -62], [4, -12]) + eck("#e6d6cf", [27, -12], [27, -50], [44, -12]) + "</g>";
const bugwelle = (x, y) => eck("#eceae2", [x, y - 10], [x + 6, y], [x + 40, y], [x + 46, y - 12]) + kasten("#eceae2", x + 14, y - 18, 16, 8, 2) + linie("#e3e7e6", 2, [x + 48, y - 4], [x + 80, y - 2]) + linie("#e3e7e6", 2, [x + 46, y], [x + 70, y + 3]);
KULISSEN.timmel = {
  fern: () => baumkante(F.fern, y.fern, 90, 4, 11) + Array.from({ length: 12 }, (_, i) => linie("#c3dbe2", 1.5, [i * 220 + 30, y.fern + 1], [i * 220 + 150, y.fern + 1])).join(""),
  mittel: () => baumkante(F.baum, y.mittel, 70, 9, 19) + [120, 160, 200, 248, 290, 1310, 1350, 1394, 1440].map((x, i) => wohnwagen(x, y.mittel, 40 + (i % 3) * 6)).join("")
    + traufhaus(620, y.mittel, 96, 36) + traufhaus(740, y.mittel, 84, 32) + traufhaus(1920, y.mittel, 104, 36) + traufhaus(2050, y.mittel, 80, 30)
    + [480, 1060, 1700, 2300].map((x, i) => baum(x, y.mittel, 22 + (i * 5) % 9)).join(""),
  nah: () => meerwasser() + segelboot(420, 600, 0.9) + segelboot(1650, 602) + bugwelle(1060, 604) + bugwelle(2240, 602)
    + [60, 560, 980, 1400, 1900, 2380].map((x) => schilf(x, 590) + schilf(x + 26, 591)).join(""),
  stehen: [
    { teil: "windrad", ebene: "fern", wo: [0.05, 0.08, 0.11, 0.14, 0.17, 0.62, 0.65, 0.68, 0.71], mass: [0.7, 0.75, 0.72, 0.78, 0.7, 0.8, 0.76, 0.82, 0.74] },
    { teil: "gittermast", ebene: "fern", wo: [0.3, 0.86] }, { teil: "gittermast", ebene: "mittel", wo: [0.5] },
  ],
};

// Grossefehn im Winter: Raureif auf den Wiesen, kahle Baeume, Schnee auf den Daechern, der Kanal
// vom Ufer her zugefroren. Alles blasser und kuehler als sonst, damit vorn das Eis zu lesen bleibt.
const W = { fern: "#d9e4ea", mittel: "#c9d7de", nah: "#d3e0e5", baum: "#a9b9c1", baumFern: "#c3d1d8", ziegel: "#c8aea8", dach: "#b9a29b",
  schnee: "#f4f8fa", eis: "#e6f0f4", riss: "#c3d6de", offen: "#9db4bf", ufer: "#bac9cf" };
/** Kahler Laubbaum: Stamm und Aeste als Striche, ein paar Zweige - im Winter traegt keiner Blaetter. */
const kahlerBaum = (x, y, h, farbe = W.baum) => { let s = linie(farbe, Math.max(2, h / 28), [x, y], [x, y - h * 0.62]);
  for (const [w, l, a] of [[-0.55, 0.42, 0.5], [0.6, 0.38, 0.56], [-0.25, 0.5, 0.7], [0.3, 0.46, 0.76], [0, 0.4, 0.62]]) {
    const ax = x, ay = y - h * a, ex = x + w * h * 0.5, ey = ay - l * h * 0.6;
    s += linie(farbe, Math.max(1.2, h / 46), [ax, ay], [ex, ey]) + linie(farbe, 1, [(ax + ex) / 2, (ay + ey) / 2], [(ax + ex) / 2 + w * h * 0.16, (ay + ey) / 2 - h * 0.14]);
  }
  return s; };
/** Birke: weisser Stamm mit dunklen Streifen, feine haengende Zweige. */
const birke = (x, y, h) => kasten("#eef2f2", x - 2.5, y - h, 5, h + 2) + [0.2, 0.42, 0.63, 0.8].map((a) => kasten("#8c9aa1", x - 2.5, y - h * a, 5, 2)).join("")
  + [[-1, 0.7], [1, 0.62], [-1, 0.48], [1, 0.4]].map(([r, a]) => linie("#b6c3c9", 1, [x, y - h * a], [x + r * h * 0.22, y - h * a - h * 0.12], [x + r * h * 0.3, y - h * a + h * 0.05])).join("");
/** Fehnhaus im Winter: wie sonst, nur mit Schnee auf dem Walmdach und Rauch aus dem Schornstein. */
const winterhaus = (x, y, b, h = 30) => kasten(W.ziegel, x, y - h, b, h + 4)
  + eck(W.dach, [x - 6, y - h + 1], [x + 16, y - h - 25], [x + b - 16, y - h - 25], [x + b + 6, y - h + 1])
  + eck(W.schnee, [x + 2, y - h - 7], [x + 16, y - h - 25], [x + b - 16, y - h - 25], [x + b - 2, y - h - 7])
  + kasten(W.ziegel, x + b * 0.3, y - h - 34, 8, 14) + kasten(W.schnee, x + b * 0.3 - 1, y - h - 36, 10, 3)
  + `<path d="M${x + b * 0.3 + 4},${y - h - 38} q-8,-10 2,-18 q9,-8 0,-18" fill="none" stroke="#e8eef1" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`
  + fenster(x + 12, y - h + 8, Math.floor((b - 14) / 24), 24);
/** Der Kanal im Winter: vom Ufer her Eis mit Rissen, in der Mitte ein dunkler, offener Streifen. */
const eiskanal = () => kasten(W.ufer, 0, 586, BREIT, 5) + kasten(W.eis, 0, 590, BREIT, 20) + kasten(W.ufer, 0, 609, BREIT, 4)
  + Array.from({ length: 9 }, (_, i) => { const x = i * 290 + z() * 120, b = 80 + z() * 140; return `<ellipse cx="${x.toFixed(0)}" cy="600" rx="${(b / 2).toFixed(0)}" ry="4" fill="${W.offen}" opacity="0.7"/>`; }).join("")
  + Array.from({ length: 40 }, () => { const x = z() * BREIT, yy = 592 + z() * 14; return linie(W.riss, 1.2, [x, yy], [x + 8 + z() * 14, yy + (z() - 0.5) * 6]); }).join("");
const raureifWiese = (n) => Array.from({ length: n }, () => { const x = z() * BREIT, yy = 586 - z() * 8; return linie("#eef4f6", 1.4, [x, yy], [x + (z() - 0.5) * 5, yy - 5 - z() * 6]); }).join("");
KULISSEN.fehnwinter = {
  farben: { fern: W.fern, mittel: W.mittel, nah: W.nah },
  fern: () => baumkante(W.baumFern, y.fern, 120, 4, 11) + Array.from({ length: 34 }, () => kahlerBaum(z() * BREIT, y.fern + 2, 26 + z() * 20, W.baumFern)).join(""),
  mittel: () => [70, 130, 520, 590, 960, 1300, 1360, 1690, 2140, 2200, 2480].map((x, i) => (i % 3 === 1 ? birke(x, y.mittel, 50 + (i * 7) % 18) : kahlerBaum(x, y.mittel + 2, 60 + (i * 11) % 30))).join("")
    + winterhaus(210, y.mittel, 96) + winterhaus(720, y.mittel, 110, 32) + winterhaus(870, y.mittel, 86, 28) + winterhaus(1460, y.mittel, 100)
    + winterhaus(1800, y.mittel, 96) + winterhaus(1940, y.mittel, 84, 28) + winterhaus(2300, y.mittel, 106, 31),
  nah: () => eiskanal() + raureifWiese(160) + [160, 820, 1250, 1900].map((x) => birke(x, 586, 70)).join("")
    + zaun(560, 584, 8) + zaun(2050, 584, 7) + schilf(420, 590) + schilf(1120, 590) + schilf(1700, 590) + schilf(2480, 590),
  stehen: [
    { teil: "muehle", ebene: "fern", wo: [0.42] }, { teil: "windrad", ebene: "fern", wo: [0.06, 0.1, 0.7, 0.92], mass: [0.8, 0.9, 0.85, 1] },
    { teil: "kirche", ebene: "mittel", wo: [0.62] }, { teil: "bruecke", ebene: "nah", wo: [0.18, 0.78] },
  ],
};

// Strackholt auf der Geest: kein Kanal, dafuer Weiden zwischen Wallhecken. Eine Wallhecke ist ein
// niedriger Erdwall mit Buschwerk und einzelnen Eichen darauf; von weitem sind es Baumreihen, die
// die Weiden einfassen (wissen/2026-12-30-wallhecken-strackholt.md). Die Hoefe haben rote Daecher
// mit weissem Ortgang, das Glockenhaus der Barbara-Kirche steht einmal im Level.
const wallhecke = (x, b, boden, farbe, wall) => {
  let aus = `<path d="M${x},${boden + 2} Q${x + 6},${boden - 7} ${x + 16},${boden - 7} L${x + b - 16},${boden - 7} Q${x + b - 6},${boden - 7} ${x + b},${boden + 2} Z" fill="${wall}"/>`;
  for (let p = x + 6; p < x + b - 6; p += 9 + z() * 8) aus += kreis(farbe, p.toFixed(1), (boden - 9 - z() * 3).toFixed(1), (6 + z() * 5).toFixed(1));
  for (let p = x + 20 + z() * 30; p < x + b - 20; p += 70 + z() * 90) { const r = 13 + z() * 9;
    aus += kasten(farbe, p - 2, boden - 8 - r * 1.2, 4, r * 1.2) + kreis(farbe, p, boden - 10 - r * 1.5, r) + kreis(farbe, p + r * 0.7, boden - 10 - r * 1.2, r * 0.7) + kreis(farbe, p - r * 0.65, boden - 10 - r * 1.15, r * 0.66); }
  return aus;
};
const gulfhofRot = (x, y) => gulfhof(x, y).replaceAll(F.dach, "#d6a99c") + linie(F.weiss, 2, [x - 5, y - 29], [x + 10, y - 58]);
KULISSEN.strackholt = {
  fern: () => baumkante(F.fern, y.fern, 120, 4, 10) + [0, 380, 820, 1300, 1700, 2150].map((x, i) => wallhecke(x, 300 + (i * 53) % 120, y.fern - 2 - (i % 3) * 5, "#a9c9d2", "#b0ccd4")).join(""),
  mittel: () => [0, 260, 610, 1020, 1390, 1790, 2200].map((x, i) => wallhecke(x, 220 + (i * 71) % 150, y.mittel, F.baum, "#a6c7b5")).join("")
    + gulfhofRot(420, y.mittel) + gulfhofRot(1180, y.mittel) + fehnhaus(1560, y.mittel, 92) + gulfhofRot(2000, y.mittel),
  nah: () => [60, 640, 1240, 1860].map((x, i) => wallhecke(x, 420 + (i * 37) % 140, 588, "#86b49c", "#93bd9f")).join("")
    + kuh(520, 586) + kuh(566, 588, -1) + kuh(1120, 587) + kuh(1700, 586, -1) + kuh(1742, 588) + kuh(2380, 587)
    + zaun(470, 588, 7) + zaun(1080, 588, 6) + zaun(1660, 588, 8) + zaun(2330, 588, 6),
  stehen: [
    { teil: "windrad", ebene: "fern", wo: [0.08, 0.12, 0.6, 0.64, 0.68], mass: [0.8, 0.9, 0.75, 0.85, 0.8] },
    { teil: "barbarakirche", ebene: "mittel", wo: [0.11], mass: [1.3] },
  ],
};

// Das Ewige Meer bei Eversmeer: Hochmoor, flach bis zum Horizont. Moorbirken und Kiefern am Rand,
// Heide und Wollgras auf der Flaeche, Torfstapel zum Trocknen, der grosse dunkle See. Der Dunst ueber
// dem Moor ist IN die Streifen gemalt - eine eigene Nebelebene kostete das alte Tablet Fuellrate
// (ADR 0093), diese kostet nichts (wissen/2026-12-30-ewiges-meer.md).
const E = { fern: "#bfd0d2", mittel: "#b3c4b4", nah: "#a9b99d", birke: "#aebfae", birkeFern: "#c3d2d2", kiefer: "#98ae9f", heide: "#bfa6b4",
  heideTief: "#ad94a6", torf: "#b9a693", see: "#8b8a80", seeFern: "#a9b4b6", dunst: "#eef3f2", wolle: "#f7f8f4", turm: "#b4ab9c" };
/** Moorbirke: duenner heller Stamm, lockere Krone aus kleinen Kreisen - im Moor bleiben sie klein. */
const moorbirke = (x, y, h, farbe = E.birke) => kasten("#e3e9e6", x - 1.5, y - h, 3, h + 2)
  + Array.from({ length: 6 }, (_, i) => kreis(farbe, (x + (i % 3 - 1) * h * 0.16).toFixed(1), (y - h * (0.72 + (i % 2) * 0.16)).toFixed(1), (h * 0.16).toFixed(1))).join("");
/** Kiefer: krummer Stamm, flache Schirmkrone. */
const kiefer = (x, y, h) => linie(E.kiefer, Math.max(2, h / 20), [x, y], [x + h * 0.06, y - h * 0.6], [x - h * 0.04, y - h * 0.86])
  + `<ellipse cx="${x - h * 0.02}" cy="${y - h * 0.9}" rx="${h * 0.3}" ry="${h * 0.12}" fill="${E.kiefer}"/>` + `<ellipse cx="${x + h * 0.14}" cy="${y - h * 0.74}" rx="${h * 0.18}" ry="${h * 0.08}" fill="${E.kiefer}"/>`;
/** Ein Torfhaufen zum Trocknen, von weitem: eine kleine braune Kuppel aus Soden. */
const torfhaufen = (x, y, b = 22) => eck(E.torf, [x, y], [x + b * 0.2, y - b * 0.55], [x + b * 0.5, y - b * 0.7], [x + b * 0.8, y - b * 0.55], [x + b, y])
  + linie("#a89480", 1, [x + b * 0.15, y - b * 0.3], [x + b * 0.85, y - b * 0.3]);
/** Heide: flache Polster in Rosa-Braun, wie im Spaetsommer. */
const heide = (x, y, b) => `<ellipse cx="${x + b / 2}" cy="${y}" rx="${b / 2}" ry="${b / 9}" fill="${E.heide}"/>` + `<ellipse cx="${x + b * 0.6}" cy="${y + 1}" rx="${b / 4}" ry="${b / 14}" fill="${E.heideTief}"/>`;
/** Dunst: ein heller, weicher Streifen ueber dem Horizont - in das Bild gemalt, kein eigenes Bild. */
const dunst = (oben, hoch, deckt) => `<defs><linearGradient id="dunst${oben}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E.dunst}" stop-opacity="0"/>`
  + `<stop offset="0.6" stop-color="${E.dunst}" stop-opacity="${deckt}"/><stop offset="1" stop-color="${E.dunst}" stop-opacity="${deckt * 0.6}"/></linearGradient></defs>`
  + `<rect x="0" y="${oben}" width="${BREIT}" height="${hoch}" fill="url(#dunst${oben})"/>`;
/** Der Aussichtsturm am See, weit weg: Holzgeruest mit Dach. Er steht einmal im Streifen. */
const turm = (x, y) => [x, x + 26].map((p) => linie(E.turm, 3, [p, y], [p + (p === x ? 6 : -6), y - 58])).join("") + linie(E.turm, 2, [x + 2, y - 20], [x + 24, y - 40])
  + kasten(E.turm, x + 2, y - 62, 24, 5) + eck(E.turm, [x - 2, y - 62], [x + 14, y - 74], [x + 30, y - 62]);
/** Das Ewige Meer: breit und dunkel, am fernen Rand graublau, vorn moorbraun, mit Glanzbogen. */
const ewigesMeer = () => `<defs><linearGradient id="ewig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${E.seeFern}"/>`
  + `<stop offset="0.5" stop-color="#9a978b"/><stop offset="1" stop-color="${E.see}"/></linearGradient></defs>`
  + kasten("#9fb092", 0, 583, BREIT, 4) + `<rect x="0" y="586" width="${BREIT}" height="27" fill="url(#ewig)"/>` + kasten("#9fb092", 0, 612, BREIT, 3)
  + Array.from({ length: 60 }, (_, i) => { const x = (i * 389) % 2520, yy = 592 + (i * 7) % 16, b = 6 + (i * 5) % 9;
    return `<path d="M${x},${yy} q${b / 2},-2 ${b},0" fill="none" stroke="#dfe7e6" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>`; }).join("");
const wollgras = (n, boden, streu) => Array.from({ length: n }, () => { const x = z() * BREIT, yy = boden - z() * streu; return kreis(E.wolle, x.toFixed(1), yy.toFixed(1), (1.2 + z() * 1.4).toFixed(1)); }).join("");
KULISSEN.eversmeer = {
  farben: { fern: E.fern, mittel: E.mittel, nah: E.nah },
  fern: () => baumkante(E.birkeFern, y.fern, 110, 3, 9) + Array.from({ length: 30 }, () => moorbirke(z() * BREIT, y.fern + 2, 16 + z() * 12, E.birkeFern)).join("")
    + dunst(y.fern - 40, 52, 0.75),
  mittel: () => [40, 150, 330, 610, 690, 980, 1240, 1300, 1580, 1890, 2050, 2330, 2440].map((x, i) => (i % 4 === 2 ? kiefer(x, y.mittel + 2, 46 + (i * 9) % 20) : moorbirke(x, y.mittel + 2, 36 + (i * 7) % 18))).join("")
    + [210, 760, 1100, 1700, 2200].map((x, i) => heide(x, y.mittel + 2, 120 + (i * 37) % 80)).join("")
    + [430, 452, 474, 1420, 1444, 2120].map((x) => torfhaufen(x, y.mittel + 2)).join("") + turm(1960, y.mittel + 2) + dunst(y.mittel - 26, 34, 0.5),
  nah: () => ewigesMeer() + wollgras(140, 582, 10) + [80, 640, 1180, 1520, 2010, 2420].map((x) => schilf(x, 588) + schilf(x + 24, 589)).join("")
    + [300, 900, 1760, 2280].map((x) => moorbirke(x, 584, 64, "#9fb39b")).join(""),
  stehen: [
    { teil: "windrad", ebene: "fern", wo: [0.05, 0.09, 0.13, 0.55, 0.59], mass: [0.7, 0.75, 0.68, 0.72, 0.78] },
  ],
};

/**
 * Einzelne Bilder: Breite, Hoehe, Ankerpunkt (Anteile) und was sich daran
 * dreht. Der Fuss reicht unter den Horizont, der Streifen davor deckt ihn zu.
 */
const TEILE = {
  muehle: { b: 92, h: 130, anker: [0.5, 0.94], dreht: { teil: "fluegel", x: 0, y: -106, tempo: -0.35 },
    svg: eck(F.turm, [18, 130], [27, 72], [65, 72], [74, 130]) + kasten(F.turm, 9, 68, 74, 5) + eck(F.turm, [30, 70], [37, 18], [55, 18], [62, 70])
      + `<path d="M34,20 Q46,2 58,20 Z" fill="${F.turm}"/>` + [0, 1, 2, 3, 4, 5].map((i) => kasten(F.turm, 10 + i * 14, 60, 2, 9)).join("") + kasten(F.turm, 10, 59, 72, 2) },
  // Die Zwillingsmuehlen: eine gruen, eine rot. Galerieholaender wie die "muehle", nur gefaerbt.
  "muehle-gruen": { b: 92, h: 130, anker: [0.5, 0.94], dreht: { teil: "fluegel", x: 0, y: -106, tempo: -0.42 },
    svg: eck("#a9c4b2", [18, 130], [27, 72], [65, 72], [74, 130]) + kasten("#a9c4b2", 9, 68, 74, 5) + eck("#9cbaa6", [30, 70], [37, 18], [55, 18], [62, 70]) + `<path d="M34,20 Q46,2 58,20 Z" fill="#9cbaa6"/>` + kasten(F.weiss, 42, 90, 8, 14, 3) },
  "muehle-rot": { b: 92, h: 130, anker: [0.5, 0.94], dreht: { teil: "fluegel", x: 0, y: -106, tempo: -0.38 },
    svg: eck("#d2ada3", [18, 130], [27, 72], [65, 72], [74, 130]) + kasten("#d2ada3", 9, 68, 74, 5) + eck("#c9a196", [30, 70], [37, 18], [55, 18], [62, 70]) + `<path d="M34,20 Q46,2 58,20 Z" fill="#c9a196"/>` + kasten(F.weiss, 42, 90, 8, 14, 3) },
  /** Kirche mit freistehendem, schiefem Glockenturm. */
  schiefturm: { b: 150, h: 170, anker: [0.5, 0.93],
    svg: kasten(F.ziegel, 10, 110, 92, 60) + eck(F.dach, [4, 111], [56, 70], [108, 111]) + [24, 46, 68].map((x) => `<path d="M${x},150 v-16 a5,6 0 0 1 10,0 v16 Z" fill="${F.weiss}"/>`).join("")
      + `<g transform="rotate(4 128 170)">` + kasten("#c4a699", 114, 66, 28, 104) + eck("#a6bdc2", [110, 67], [146, 67], [128, 30]) + kasten(F.weiss, 123, 82, 10, 14, 5) + "</g>" },
  fluegel: { b: 144, h: 144, anker: [0.5, 0.5],
    svg: [0, 90, 180, 270].map((w) => `<g transform="rotate(${w} 72 72)">${linie(F.turm, 3, [72, 72], [72, 4])}${kasten(F.turm, 73, 6, 11, 52)}</g>`).join("") + kreis(F.turm, 72, 72, 5) },
  windrad: { b: 12, h: 160, anker: [0.5, 0.94], dreht: { teil: "rotor", x: 0, y: -146, tempo: 0.9 },
    svg: eck("#c6dde6", [3, 160], [4.6, 6], [7.4, 6], [9, 160]) },
  rotor: { b: 124, h: 124, anker: [0.5, 0.5],
    svg: [0, 120, 240].map((w) => `<g transform="rotate(${w} 62 62)">${eck("#c6dde6", [60, 62], [61, 4], [63.5, 22], [65, 62])}</g>`).join("") + kreis("#c6dde6", 62, 62, 4) },
  kirche: { b: 122, h: 200, anker: [0.5, 0.93],
    svg: kasten(F.ziegel, 14, 144, 78, 56) + eck(F.dach, [8, 145], [26, 112], [92, 112], [92, 145]) + [26, 44, 62].map((x) => `<path d="M${x},176 v-14 a5,6 0 0 1 10,0 v14 Z" fill="${F.weiss}"/>`).join("")
      + kasten("#c4a699", 80, 80, 34, 120) + eck("#a6bdc2", [76, 81], [118, 81], [97, 8]) + linie("#a6bdc2", 2, [97, 10], [97, 0]) + kasten(F.weiss, 92, 94, 10, 16, 5) + kreis(F.weiss, 97, 126, 6) },
  stadtkirche: { b: 90, h: 150, anker: [0.5, 0.94],
    svg: kasten(F.turm, 8, 96, 74, 54) + eck(F.turm, [2, 98], [20, 66], [70, 66], [88, 98]) + kasten(F.turm, 36, 34, 18, 60) + `<path d="M33,36 Q36,18 45,16 Q54,18 57,36 Z" fill="${F.turm}"/>` + linie(F.turm, 2, [45, 18], [45, 2]) },
  // Backstein mit hellen Baendern, Treppengiebel, schlanker Turm mit Haube.
  rathaus: { b: 190, h: 210, anker: [0.5, 0.95],
    svg: kasten(F.ziegel, 14, 120, 162, 90) + eck(F.dach, [8, 121], [26, 86], [164, 86], [182, 121]) + kasten(F.ziegel, 26, 104, 44, 60) + [0, 1, 2].map((i) => kasten(F.ziegel, 26 + i * 7, 95 - i * 9, 44 - i * 14, 10)).join("")
      + kasten("#c4a699", 92, 56, 32, 154) + kasten(F.weiss, 92, 104, 32, 3) + kasten(F.weiss, 92, 74, 32, 3) + kreis(F.weiss, 108, 90, 8) + eck("#a6bdc2", [88, 57], [128, 57], [116, 34], [100, 34]) + kasten("#a6bdc2", 102, 20, 12, 15)
      + eck("#a6bdc2", [99, 21], [117, 21], [108, 4]) + fenster(22, 134, 3, 20) + fenster(134, 134, 2, 20) + fenster(22, 164, 3, 20) + fenster(134, 164, 2, 20) },
  // Hafenbecken mit alten Segelschiffen: steht nur am Ende des Markts.
  hafen: { b: 1600, h: 210, anker: [0.5, 1],
    svg: kasten(F.ufer, 0, 152, 1600, 6) + kasten(F.wasser, 0, 157, 1600, 46) + kasten(F.ufer, 0, 202, 1600, 8) + Array.from({ length: 30 }, (_, i) => kasten(F.glanz, (i * 397) % 1540, 163 + (i * 17) % 36, 26 + (i * 13) % 40, 1.8, 0.9)).join("")
      + [[60, 1], [420, 0.82], [790, 1.08], [1180, 0.9]].map(([x, m]) => `<g transform="translate(${x} ${186 - 186 * m}) scale(${m})">` + eck(F.holz, [6, 150], [26, 186], [172, 186], [196, 146]) + linie(F.weiss, 3, [6, 150], [196, 146])
        + linie(F.holz, 5, [88, 152], [88, 24]) + linie(F.holz, 3, [88, 136], [168, 128]) + linie("#b3c9c9", 1.4, [88, 28], [10, 148]) + linie("#b3c9c9", 1.4, [88, 28], [190, 146]) + kasten(F.weiss, 128, 132, 34, 17, 3) + eck("#d4aaa2", [90, 24], [116, 30], [90, 36]) + "</g>").join("") },
  // Der Schiffsmast mitten im Ort: Rah, Mastkorb, Wanten.
  mast: { b: 120, h: 210, anker: [0.5, 0.93],
    svg: linie("#b9aa98", 5, [60, 208], [60, 6]) + linie("#b9aa98", 4, [18, 66], [102, 58]) + kasten("#b9aa98", 50, 92, 20, 8, 2)
      + [[12, 200], [108, 200]].map((p) => linie("#b3c9c9", 1.4, [60, 22], p)).join("") + [[34, 200], [86, 200]].map((p) => linie("#b3c9c9", 1.4, [60, 94], p)).join("")
      + eck("#d4aaa2", [62, 6], [92, 13], [62, 20]) },
  bruecke: { b: 190, h: 124, anker: [0.5, 1],
    svg: linie(F.weiss, 6, [52, 122], [52, 20]) + linie(F.weiss, 4, [52, 60], [24, 118]) + linie(F.weiss, 6, [6, 16], [158, 22]) + kasten(F.weiss, 2, 8, 34, 15, 2)
      + linie(F.weiss, 2.4, [156, 22], [156, 104]) + linie(F.weiss, 5, [52, 106], [188, 106]) + linie(F.weiss, 2, [52, 92], [188, 92])
      + [52, 79, 106, 133, 160, 186].map((x) => linie(F.weiss, 2, [x, 92], [x, 106])).join("") },
  // Gittermast der Hochspannungsleitung: Traverse oben, die Seile laufen zum Bildrand.
  gittermast: { b: 300, h: 220, anker: [0.5, 0.95],
    svg: linie("#a9bfc6", 3, [128, 218], [144, 20]) + linie("#a9bfc6", 3, [172, 218], [156, 20]) + Array.from({ length: 8 }, (_, i) => linie("#a9bfc6", 1.4, [129 + i * 2, 210 - i * 24], [171 - i * 2, 186 - i * 24])).join("")
      + linie("#a9bfc6", 3, [96, 40], [204, 40]) + linie("#a9bfc6", 3, [110, 72], [190, 72])
      + [[96, 40], [204, 40], [110, 72], [190, 72]].map(([x, yy]) => linie("#b7cbd1", 1.2, [x, yy + 2], [x < 150 ? 0 : 300, yy + 30])).join("") },
  // Die Barbara-Kirche in Strackholt (1240): ein Backsteinsaal mit Rundbogenfenstern und Apsis, ohne
  // Turm; daneben das frei stehende Glockenhaus, drei Glocken zwischen Pfeilern unter grauem Dach.
  barbarakirche: { b: 230, h: 130, anker: [0.5, 0.94],
    svg: kasten(F.ziegel, 20, 76, 132, 54) + eck(F.dach, [14, 77], [40, 40], [134, 40], [158, 77]) + `<path d="M152,130 V86 Q174,86 176,108 V130 Z" fill="${F.ziegel}"/>`
      + [36, 64, 92, 120].map((x) => `<path d="M${x},112 v-18 a5,6 0 0 1 10,0 v18 Z" fill="${F.weiss}"/>`).join("")
      + kasten("#c4a699", 186, 84, 40, 46) + eck("#a6bdc2", [182, 85], [230, 85], [222, 62], [190, 62]) + [192, 204, 216].map((x) => kasten("#dfe9ec", x, 96, 7, 14)).join("")
      + linie("#a6bdc2", 1.6, [206, 62], [206, 50]) },
  wolke: { b: 240, h: 112, anker: [0.5, 0.5],
    svg: `<g fill="#ffffff" opacity="0.62"><path d="M28,104 a27,27 0 0 1 2,-53 a39,39 0 0 1 42,-26 a52,52 0 0 1 88,8 a37,37 0 0 1 46,30 a22,22 0 0 1 4,41 Z"/></g>` },
};

await mkdir(ZIEL, { recursive: true });
let nr = 0;
for (const [name, k] of Object.entries(KULISSEN))
  for (const ebene of ["fern", "mittel", "nah"]) {
    saat = 101 + nr++ * 977;
    await schreiben(`${name}-${ebene}`, BREIT, HOCH, k[ebene]().replace(/^/, kasten(k.farben?.[ebene] ?? F[ebene], 0, HORIZONT[ebene], BREIT, 720 - HORIZONT[ebene])), OBEN);
  }
// Nachts brennt in der Altstadt Licht: dieselben Fenster noch einmal, zwei von dreien warm.
saat = 101 + 7 * 977;
const licht = [...KULISSEN.leer.mittel().matchAll(/<rect x="([^"]+)" y="([^"]+)" width="9" height="13"[^>]*>/g)].filter((_, i) => (i * 7) % 9 < 6);
await schreiben("leer-licht", BREIT, HOCH, licht.map(([, x, yy]) => kasten("#ffcf73", +x - 4, +yy - 4, 17, 21, 6).replace("/>", ' opacity="0.25"/>') + kasten("#ffdf94", x, yy, 9, 13)).join(""), OBEN);
for (const [name, t] of Object.entries(TEILE)) await schreiben(name, t.b, t.h, t.svg);
await schreiben("himmel", 8, 720, `<defs><linearGradient id="h" x2="0" y2="1"><stop offset="0" stop-color="#74b4e0"/><stop offset="0.8" stop-color="#d8ecf2"/></linearGradient></defs><rect width="8" height="720" fill="url(#h)"/>`);
// Tageszeiten fuer ein Level, in dem der Tag vergeht (src/spiel/tageslauf.ts).
const himmel = (name, farben) => schreiben(`himmel-${name}`, 8, 720, `<defs><linearGradient id="h" x2="0" y2="1">${farben.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient></defs><rect width="8" height="720" fill="url(#h)"/>`);
await himmel("morgen", [[0, "#9fc4dc"], [0.45, "#e6dcd6"], [0.75, "#fbdcb4"]]);
await himmel("abend", [[0, "#5c79b4"], [0.4, "#c490a6"], [0.72, "#f8b878"]]);
await himmel("nacht", [[0, "#10163a"], [0.5, "#2a2d60"], [0.8, "#5a4a7c"]]);
// Ein klarer, blasser Wintertag: oben kuehles Blau, zum Horizont fast weiss.
await himmel("winter", [[0, "#a9c3d6"], [0.55, "#dbe6ee"], [0.8, "#eef3f6"]]);
await schreiben("sterne", 1280, 420, Array.from({ length: 130 }, () => `<circle cx="${(z() * 1280).toFixed(0)}" cy="${(z() * z() * 420).toFixed(0)}" r="${(0.7 + z() * 1.1).toFixed(1)}" fill="#fff" opacity="${(0.35 + z() * 0.6).toFixed(2)}"/>`).join(""));
await writeFile(new URL("hintergrund.json", ZIEL), JSON.stringify({
  streifen: { breite: BREIT, oben: OBEN, horizont: HORIZONT },
  teile: Object.fromEntries(Object.entries(TEILE).map(([n, { svg, ...t }]) => [n, t])),
  kulissen: Object.fromEntries(Object.entries(KULISSEN).map(([n, k]) => [n, k.stehen])),
}));
console.log(`Hintergrund: ${Object.keys(KULISSEN).join(", ")} - ${Object.keys(TEILE).length} Teile`);
