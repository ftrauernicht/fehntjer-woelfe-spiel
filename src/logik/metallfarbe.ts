/**
 * DER POKAL IN BRONZE UND SILBER - reine Rechnung auf Bildpunkten (ADR 0067).
 *
 * Die Pokalanzeige oben links fuellt sich in der Farbe des Metalls, das
 * gerade drinsteht: bronzefarben bis Silber, dann silbern, ab Gold golden.
 * Die drei Pokale im Atlas haben aber verschiedene Formen (der goldene hat
 * einen Deckel und ist hoeher). Wechselte die Anzeige das Bild, spraenge sie
 * bei jeder Marke in eine andere Gestalt. Darum bleibt es der goldene Pokal,
 * und nur sein Gold wird umgefaerbt.
 *
 * WIE: Nur Bildpunkte, die golden SIND (Farbton zwischen Orange und Gelb,
 * deutlich gesaettigt), bekommen ueber ihre Helligkeit einen Ton aus dem
 * Verlauf des Metalls. Kontur, roter Sockel, weisses Schild und das helle
 * Innere der Henkel bleiben, wie sie sind. Ein Tönen mit setTint koennte das
 * nicht: Es multipliziert, und aus Gelb wird durch Multiplizieren nie Silber.
 *
 * Ohne Phaser und ohne Browser (ADR 0006).
 */
import type { Pokalart } from "./fortschritt.ts";

type Rgb = readonly [number, number, number];

/** Vier Stuetzpunkte je Metall, von dunkel nach hell - am Bildschirm abgestimmt. */
const VERLAUF: Readonly<Record<Exclude<Pokalart, "gold">, readonly Rgb[]>> = {
  bronze: [[0x3c, 0x1a, 0x08], [0xa3, 0x52, 0x1e], [0xd4, 0x7f, 0x3c], [0xf4, 0xc0, 0x8a]],
  silber: [[0x3e, 0x44, 0x4c], [0x95, 0x9d, 0xa8], [0xc8, 0xcd, 0xd4], [0xfa, 0xfb, 0xfd]],
};

/** Ist dieser Bildpunkt Gold? Farbton 18 bis 70 Grad, Saettigung ab 0,3, nicht fast schwarz. */
function istGold(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  if (max < 30 || d / max < 0.3) return false;
  let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return h >= 18 && h <= 70;
}

/**
 * Faerbt die goldenen Bildpunkte in `px` (RGBA, wie getImageData) um - an Ort
 * und Stelle. Gold selbst bleibt unangetastet.
 */
export function metallFaerben(px: Uint8ClampedArray, art: Pokalart): void {
  if (art === "gold") return;
  const v = VERLAUF[art];
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i]!, g = px[i + 1]!, b = px[i + 2]!;
    if (px[i + 3] === 0 || !istGold(r, g, b)) continue;
    // Die Helligkeit des Golds reicht von etwa 0,3 (Schatten) bis 0,92 (Glanz).
    const hell = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const t = Math.min(1, Math.max(0, (hell - 0.3) / 0.62)) * (v.length - 1);
    const k = Math.min(v.length - 2, Math.floor(t)), f = t - k;
    for (let c = 0; c < 3; c++) px[i + c] = Math.round(v[k]![c]! * (1 - f) + v[k + 1]![c]! * f);
  }
}
