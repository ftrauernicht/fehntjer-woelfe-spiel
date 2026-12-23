/**
 * WAS DAS HAUPTMENUE ENTSCHEIDET - ohne Phaser (ADR 0006, ADR 0045).
 *
 * Die Szene (spiel/szene-menue.ts) zeichnet nur und reicht Tasten weiter.
 * Was "Weiter" startet, ob "Neues Spiel" fragen muss, welche Rechenaufgabe die
 * Elternschranke stellt und wohin eine Pfeiltaste springt, steht hier und
 * laesst sich ohne Browser pruefen (werkzeug/menue-pruefen.mjs).
 */
import { weiterBei, type Erfolge } from "./erfolge.ts";

/** Noch nichts geschafft: Dann heisst die Kachel "Los!" und beginnt vorn. */
export function weiterKachel(stand: Erfolge, reihe: readonly string[]): { wort: "Weiter" | "Los!"; level: string } {
  return Object.keys(stand.level).some((n) => reihe.includes(n))
    ? { wort: "Weiter", level: weiterBei(stand, reihe) }
    : { wort: "Los!", level: reihe[0]! };
}

/**
 * Fragen, bevor alles weg ist - aber nur, wenn etwas weg waere. Ohne
 * Fortschritt ist "Neues Spiel" dasselbe wie "Los!", und die Frage nach
 * Pokalen, die es nicht gibt, waere falsch.
 */
export const neuesSpielFragt = (stand: Erfolge): boolean => Object.keys(stand.level).length > 0;

// --- DIE ELTERNSCHRANKE ------------------------------------------------------

export interface Aufgabe { readonly a: number; readonly b: number }

/**
 * Zweistellig mal einstellig, etwa 14 × 7: fuer Erwachsene im Kopf zu
 * rechnen, fuer ein Kind von 6 bis 9 nicht, und auch ein Zehnjaehriger
 * kennt es nicht aus dem Einmaleins. `zahl` liefert [0, 1) - die Szene gibt
 * Math.random, die Pruefung eine feste Folge. Mit der Simulation hat das
 * nichts zu tun: Deren Zufall (logik/zufall.ts) wird hier nicht beruehrt.
 */
export function aufgabeZiehen(zahl: () => number): Aufgabe {
  const ziehen = (von: number, bis: number) => von + Math.min(bis - von, Math.floor(zahl() * (bis - von + 1)));
  return { a: ziehen(12, 19), b: ziehen(3, 9) };
}

export const aufgabeText = (f: Aufgabe): string => `${f.a} × ${f.b} = ?`;

/** Laenger als das Ergebnis werden kann, waechst die Eingabe nicht. */
export const EINGABE_STELLEN = 3;

export function tippen(eingabe: string, ziffer: number): string {
  if (!Number.isInteger(ziffer) || ziffer < 0 || ziffer > 9 || eingabe.length >= EINGABE_STELLEN) return eingabe;
  return eingabe === "0" ? String(ziffer) : eingabe + ziffer;
}

export const richtig = (f: Aufgabe, eingabe: string): boolean => /^\d+$/.test(eingabe) && Number(eingabe) === f.a * f.b;

// --- PFEILTASTEN ZWISCHEN KNOEPFEN -------------------------------------------

export type Richtung = "links" | "rechts" | "hoch" | "runter";
export interface Punkt { readonly x: number; readonly y: number }
const ACHSE: Record<Richtung, readonly [number, number]> = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };

/**
 * Welcher Knopf liegt in dieser Richtung am naechsten? Nach dem Ort auf dem
 * Bildschirm statt nach einer Reihenfolge: So bleibt jede Seite mit Pfeilen
 * bedienbar, auch wenn spaeter Kacheln dazukommen. Seitlicher Versatz zaehlt
 * doppelt, damit "rechts" den Nachbarn in derselben Reihe meint und nicht den
 * schraeg darunter. Was weiter seitlich als voraus liegt (mehr als 45 Grad),
 * liegt nicht "rechts": Sonst sprang "rechts" von der letzten Kachel hoch aufs
 * Zahnrad. Gibt es in der Richtung nichts, bleibt die Wahl stehen.
 */
export function naechster(knoepfe: readonly Punkt[], von: number, richtung: Richtung): number {
  const v = knoepfe[von];
  if (!v) return von;
  const [ax, ay] = ACHSE[richtung];
  let best = von, bestWert = Infinity;
  for (const [i, k] of knoepfe.entries()) {
    const dx = k.x - v.x, dy = k.y - v.y;
    const vor = dx * ax + dy * ay, seit = Math.abs(dx * ay) + Math.abs(dy * ax);
    if (i === von || vor <= 1 || seit > vor) continue;
    const wert = vor + 2 * seit;
    if (wert < bestWert) { bestWert = wert; best = i; }
  }
  return best;
}
