/**
 * WAS ELTERN UNTER "i" FINDEN (ADR 0070): Impressum, Datenschutz und die
 * Spendenwege - jeweils nur, wenn es sie in diesem Bau wirklich gibt.
 *
 * Impressum und Datenschutz sind eigene HTML-Seiten neben dem Spiel
 * (src/impressum.html, src/datenschutz.html): am Handy lesbar, vergroesserbar,
 * mit echten Links. Ob der Bau sie hat, sagt __RECHTLICHES__
 * (werkzeug/rechtliches-vite.mjs).
 */
import { spendenWege, type SpendenWeg } from "../logik/spenden.js";

type Rechtliches = { impressum: boolean; datenschutz: boolean };

let wege: SpendenWeg[] = spendenWege({
  entwicklung: import.meta.env.VITE_SPENDE_ENTWICKLUNG, verein: import.meta.env.VITE_SPENDE_VEREIN,
});
let seiten: Rechtliches = { ...__RECHTLICHES__ };

export const spenden = (): readonly SpendenWeg[] => wege;
export const rechtliches = (): Readonly<Rechtliches> => seiten;

/**
 * Nur im Entwicklungsserver: werkzeug/menue-pruefen.mjs stellt hier ein, was ein
 * Bau mit oder ohne Spendenwege und Impressum zeigen wuerde. Im gebauten Spiel
 * tut die Funktion nichts.
 */
export function fuerElternZurProbe(probe: { spenden?: { entwicklung?: string; verein?: string }; rechtliches?: Rechtliches }): void {
  if (!import.meta.env.DEV) return;
  if (probe.spenden) wege = spendenWege(probe.spenden);
  if (probe.rechtliches) seiten = { ...probe.rechtliches };
}

/**
 * Eine Seite in einem eigenen Fenster oeffnen. Das Spiel bleibt, wo es war -
 * auch eingebettet auf der Vereinsseite. Ausgeloest wird immer von einem Tipp
 * oder Tastendruck, darum laesst der Browser das Fenster zu.
 */
export function seiteOeffnen(adresse: string): void {
  // Impressum und Datenschutz wissen so, dass "Zum Spiel" nur dieses Fenster schliessen muss (src/rechtliches.ts).
  const eigene = /^(impressum|datenschutz)\.html$/.test(adresse);
  // noreferrer: Die fremde Seite erfaehrt nicht, woher der Tipp kam (die Kante sagt es ohnehin nicht, doppelt haelt besser).
  window.open(eigene ? `${adresse}?vom=spiel` : adresse, "_blank", "noopener,noreferrer");
}
