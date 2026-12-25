/**
 * WO EINE DATEI AUSGELIEFERT WIRD (ADR 0056).
 *
 * Der Code fragt nach logischen Namen - "wolf.png", "hintergrund-wolke.png" -,
 * ausgeliefert werden sie als WebP mit Fingerabdruck unter assets/. Die
 * Zuordnung baut werkzeug/auslieferung-vite.mjs in das Modul `virtual:dateien`.
 *
 * `adressenEinsetzen` setzt sie fuer JEDEN Phaser-Lader ein, an einer Stelle:
 * Ein neues `szene.load.image(k, "x.png")` irgendwo im Spiel bekommt so ohne
 * Zutun die richtige Adresse, und ein Level, das auf einem anderen Zweig entsteht,
 * laedt nach dem Zusammenfuehren seine Bilder, ohne von all dem zu wissen.
 */
import Phaser from "phaser";
import dateien from "virtual:dateien";

const nachAdresse = new Map(Object.values(dateien).map(([adresse, bytes]) => [adresse, bytes]));

/** Unter welcher Adresse `name` liegt. Unbekanntes bleibt, wie es ist. */
export const dateiAdresse = (name: string): string => dateien[name]?.[0] ?? name;

/** Wie gross die Datei ist - nach logischem Namen oder Adresse; 0, wenn unbekannt. */
export const dateiBytes = (name: string): number => dateien[name]?.[1] ?? nachAdresse.get(name) ?? 0;

/** Gibt es diese Datei in der Auslieferung? */
export const dateiDa = (name: string): boolean => name in dateien;

/**
 * Jede Datei, die ein Phaser-Lader holt, unter ihrer ausgelieferten Adresse.
 * Phaser rechnet die Adresse in File.load() aus `url` - genau davor wird sie
 * getauscht. Einmal beim Start aufrufen.
 */
export function adressenEinsetzen(): void {
  const datei = Phaser.Loader.File.prototype as unknown as { load: (this: { url: unknown }) => void };
  const laden = datei.load;
  datei.load = function (this: { url: unknown }) {
    if (typeof this.url === "string" && this.url in dateien) this.url = dateiAdresse(this.url);
    laden.call(this);
  };
}
