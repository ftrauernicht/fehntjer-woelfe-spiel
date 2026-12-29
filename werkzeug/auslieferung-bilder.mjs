/**
 * WIE EIN BILD AUSGELIEFERT WIRD (ADR 0056) - an einer Stelle, weil es
 * atlas.mjs, kulisse-bauen.mjs und webp-bauen.mjs brauchen.
 *
 * Gemessen am Atlas vom 24.12.2026 (wissen/2026-12-24-ladezeit.md):
 *
 *   kulisse.png 12,3 MB   PNG neu gepackt 8,8 · WebP verlustfrei 6,2 · WebP q95 1,8 · q90 1,3
 *   wolf.png     4,6 MB   WebP verlustfrei 2,7
 *
 * Die Figur, ihre Faerbekarten und alles Gezeichnete (Hintergrund, Zier)
 * gehen VERLUSTFREI raus: Der Wolf muss Bildpunkt fuer Bildpunkt derselbe
 * sein, die Karten sind Masken, und flache Flaechen vertragen keine Blockkanten.
 * Nur die gemalten Kulissenteile duerfen etwas verlieren - so wenig, dass es
 * in voller Groesse nicht zu sehen ist (KULISSE_QUALITAET, dort begruendet).
 *
 * WebP koennen alle Zielbrowser: Safari ab 14 (iPadOS 14, 2020), Chrome,
 * Firefox, Edge. Phaser laedt es wie PNG ueber ein <img>.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

/**
 * Qualitaet der Kulissenteile, Alpha bleibt verlustfrei (alphaQuality 100):
 * Umriss und Aufkleberrand liegen damit exakt, wo sie im PNG lagen, und die
 * Messungen von Fuss und Narbe (kulisse-bauen.mjs) gelten unveraendert.
 * Bei 90 war in voller Groesse an keinem Teil ein Unterschied zu sehen; die
 * Ausschnitte liegen in ausgabe/vergleich-kulisse/ (werkzeug/bilder-vergleichen.mjs).
 */
export const KULISSE_QUALITAET = 90;

/** `exact`: Auch unsichtbare Bildpunkte (Alpha 0) behalten ihre Farbe - gleich heisst gleich. */
export const verlustfrei = (ein, aus) =>
  sharp(ein).webp({ lossless: true, effort: 6, exact: true }).toFile(aus);

export const kulisse = (ein, aus) =>
  sharp(ein).webp({ quality: KULISSE_QUALITAET, alphaQuality: 100, effort: 6, smartSubsample: true }).toFile(aus);

/** Die naechste Zweierpotenz - nur solche Texturen bekommen in WebGL 1 Mipmaps. */
export const zweierPotenz = (n) => 2 ** Math.ceil(Math.log2(Math.max(1, n)));

/** PNGs, die KEIN WebP bekommen (werkzeug/webp-bauen.mjs): die ganzen Blaetter, die Startsymbole und das
 * Bild fuer geteilte Links - Messenger holen es unter festem Namen, nicht jeder liest WebP. */
export const NICHT_UMWANDELN = (name) => /^(wolf|kulisse)\.png$/.test(name) || /^symbol-/.test(name) || name === "link-vorschau.png";
