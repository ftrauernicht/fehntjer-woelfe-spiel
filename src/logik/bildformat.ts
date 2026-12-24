import { BILD } from "./werte.js";

/**
 * Wie breit das Spielbild fuer ein Fenster wird. Die Hoehe bleibt immer
 * `BILD.hoehe`; die Breite folgt dem Seitenverhaeltnis des Fensters, aber nie
 * schmaler als 16:9 und nie breiter als 21:9. Ein Handy quer (etwa 20:9) bekommt
 * so keine schwarzen Streifen links und rechts, sondern sieht seitlich etwas mehr.
 *
 * Gerade Zahl, damit die Mitte auf einem ganzen Pixel liegt.
 */
export function bildBreite(fensterBreite: number, fensterHoehe: number): number {
  if (!(fensterBreite > 0 && fensterHoehe > 0)) return BILD.breite;
  const b = Math.round((BILD.hoehe * fensterBreite) / fensterHoehe / 2) * 2;
  return Math.min(BILD.breiteMax, Math.max(BILD.breite, b));
}
