/**
 * DIE WEISSE KLAPPBRUECKE - gezeichnet, nicht generiert.
 *
 *   node kunst/bruecke.mjs      schreibt kunst/kulisse-teile/bruecken-*.png
 *   danach: npm run kulisse
 *
 * Warum von Hand: Die Teile bewegen sich gegeneinander. Drehpunkte, Balken
 * und Kettenlaenge muessen auf den Pixel zueinander passen, und das tut kein
 * generiertes Bild. Die Masse kommen darum aus logik/bruecke.ts, dieselben,
 * mit denen das Spiel rechnet.
 *
 * Vorbild: die Mittlere Bruecke und die Swajwieksklapp in Grossefehn (Street
 * View, 19.12.2026): weisses Portal mit Strebe zur Landseite, darauf der
 * Waagebalken, hinten als breite Platte das Gegengewicht, vorn zwei Ketten
 * zur Spitze der Klappe, graue Bohlen, weisses Gelaender.
 *
 * Alle Koordinaten in SPIELPIXELN, gerastert mit MASS.
 */
import { BRUECKE } from "../src/logik/bruecke.ts";
import { balken, bolzen, teil, EISEN, GRAU, HOLZ, HOLZ_DUNKEL, SCHATTEN, UMRISS, WEISS } from "./zeichnen.mjs";

/** Bohlendeck mit Laengstraeger. y ist die Oberkante der Bohlen (Mitte der Umrisslinie). */
function deck(x, b, y) {
  const n = Math.max(1, Math.round(b / 23)), w = b / n, aus = [balken(x + 4, y + 18, x + b - 4, y + 18, 15)];
  for (let i = 0; i < n; i++) {
    const bx = x + i * w;
    aus.push({ x: bx, y, b: w, h: 10, r: 1.5, farbe: i % 3 === 1 ? "#ab9981" : HOLZ,
      licht: `<path d="M${bx + 3},${y + 7.6} h${w - 6}" stroke="${HOLZ_DUNKEL}" stroke-width="1.6"/><path d="M${bx + w * 0.25},${y + 3.6} h${w * 0.4}" stroke="#c4b39c" stroke-width="1.1"/>` });
  }
  return aus;
}
/** Gelaender: zwei Holme, Pfosten an den genannten Stellen. */
function gelaender(x, b, y, pfosten) {
  return [balken(x, y - 30, x + b, y - 30, 6), balken(x, y - 15, x + b, y - 15, 5),
    ...pfosten.map((p) => balken(p, y + 1, p, y - 38, 7))];
}

const { DECK, DECK_HOEHE, AUFFAHRT, PORTAL, VORN, HINTEN, KETTE } = BRUECKE;
// Mitte der Umrisslinie: Ihre Oberkante liegt damit genau auf der Bohlenzeile.
const BOHLEN = BRUECKE.BOHLEN + UMRISS / 2;
await teil("bruecken-klappe", DECK, DECK_HOEHE,
  [...gelaender(10, DECK - 22, BOHLEN, [14, 94, 174, DECK - 18]), ...deck(5, DECK - 10, BOHLEN)],
  bolzen(9, BOHLEN + 18, 3.6) + bolzen(DECK - 13, BOHLEN + 18, 3));

// Die Auffahrt: fest, auf zwei Pfaehlen. Links liegt die Klappe auf.
// Die Pfaehle ragen neben dem Gelaender heraus: Unter den Bohlen steht gleich
// das Wasser, und ohne sie saehe die Auffahrt im breiten Kanal aus wie ein Floss.
await teil("bruecken-auffahrt", AUFFAHRT, DECK_HOEHE + 24,
  [...gelaender(10, AUFFAHRT - 20, BOHLEN, [AUFFAHRT / 2]), ...deck(5, AUFFAHRT - 10, BOHLEN),
   ...[14, AUFFAHRT - 14].map((x) => balken(x, BOHLEN - 41, x, DECK_HOEHE + 19, 12, HOLZ, HOLZ_DUNKEL))]);

// Das Portal steht auf dem Ufer. Fusslinie ist die Bildunterkante, der
// Drehpunkt des Balkens liegt bei PORTAL.x / PORTAL.y im Bild.
const px = PORTAL.x, fuss = PORTAL.hoehe - 5;
await teil("bruecken-portal", PORTAL.breite, PORTAL.hoehe,
  [balken(px + 1, PORTAL.y + 46, 10, fuss, 9),
   balken(px + 9, PORTAL.y + 2, px + 9, fuss, 10, "#dfe4e4", "#b5bec2"),
   balken(px - 9, PORTAL.y + 20, px + 16, PORTAL.y + 20, 9)]);
await teil("bruecken-pfosten", 26, PORTAL.hoehe,
  [balken(13, PORTAL.y - 2, 13, fuss, 12)],
  `<path d="M13,${PORTAL.y + 44} v${fuss - PORTAL.y - 60}" stroke="${SCHATTEN}" stroke-width="1"/>` + bolzen(13, PORTAL.y + 48) + bolzen(13, fuss - 12));

// Der Waagebalken, waagerecht gezeichnet. Drehpunkt bei HINTEN + 12 / 24.
const dx = HINTEN + 12, my = 24;
await teil("bruecken-waage", HINTEN + VORN + 24, 48,
  [balken(dx - HINTEN + 4, my - 1, dx + VORN + 4, my - 1, 11),
   balken(dx - 34, my - 4, dx, my - 17, 5), balken(dx, my - 17, dx + 46, my - 4, 5),
   { x: 7, y: my - 11, b: 78, h: 22, r: 2, farbe: WEISS,
     licht: `<path d="M10,${my + 6.5} h72" stroke="${SCHATTEN}" stroke-width="6"/><path d="M10,${my - 3} h72 M10,${my + 2} h72" stroke="${GRAU}" stroke-width="1"/>` }],
  bolzen(dx, my, 4.2) + bolzen(dx + VORN, my, 3));

// Die Kette: oben Stange, unten Glieder. Genau KETTE lang zwischen den Bolzen.
const kx = 8, k0 = 8, k1 = k0 + KETTE;
let kette = "";
for (let y = k0 + KETTE * 0.45, i = 0; y < k1 - 4; y += 7, i++)
  kette += i % 2 ? `<path d="M${kx},${y - 1} v8.5" stroke="#23272b" stroke-width="3"/>`
                 : `<rect x="${kx - 2.6}" y="${y - 1}" width="5.2" height="9" rx="2.6" fill="none" stroke="#23272b" stroke-width="2"/>`;
await teil("bruecken-kette", 16, KETTE + 16,
  [balken(kx, k0, kx, k0 + KETTE * 0.46, 2.6, WEISS, WEISS)], kette + bolzen(kx, k0, 3) + bolzen(kx, k1, 3));
console.log("sechs Teile gezeichnet - jetzt npm run kulisse");
