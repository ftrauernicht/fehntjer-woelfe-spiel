/**
 * WAS EIN SPIELER IN EINEM TAKT WILL - fuenf Schalter, sonst nichts.
 *
 * Woher sie kommen, ist hier egal: Tastatur, Gamepad, Touch, eine Bot-Folge
 * oder spaeter das Netz liefern alle dieselbe Eingabe. Die Simulation fragt
 * nur noch "was will Spieler n?" und nie mehr nach einem Geraet. Das ist die
 * Grundlage fuer Touch, fuer zwei Spieler an einem Geraet und fuer den
 * Online-Koop, bei dem genau diese Eingaben uebers Netz gehen
 * (plaene/2026-12-23-menue-profile-koop-shop-touch.md, Stufe 1).
 *
 * Dieselben fuenf Felder wie `Tastendruck` (logik/bot.ts) und `Tasten`
 * (spiel/bot-folge.ts): Ein Bot drueckt, was ein Mensch drueckt.
 */
import type { Tastendruck } from "./bot.js";

export type Eingabe = Tastendruck;
export type Schalter = keyof Eingabe;

/** In fester Reihenfolge - sie bestimmt die Bits von `alsByte`. */
export const SCHALTER: readonly Schalter[] = ["links", "rechts", "springen", "hocken", "schiessen"];

export const KEINE_EINGABE: Readonly<Eingabe> = Object.freeze({
  links: false, rechts: false, springen: false, hocken: false, schiessen: false,
});

/** Mehrere Geraete fuer einen Spieler: gedrueckt ist, was irgendeins drueckt. */
export function oder(...e: ReadonlyArray<Readonly<Eingabe>>): Eingabe {
  const raus = { ...KEINE_EINGABE };
  for (const x of e) for (const s of SCHALTER) if (x[s]) raus[s] = true;
  return raus;
}

/** Ein Byte je Spieler und Takt - so klein geht eine Eingabe uebers Netz. */
export function alsByte(e: Readonly<Eingabe>): number {
  let b = 0;
  for (const [i, s] of SCHALTER.entries()) if (e[s]) b |= 1 << i;
  return b;
}

export function ausByte(b: number): Eingabe {
  const raus = { ...KEINE_EINGABE };
  for (const [i, s] of SCHALTER.entries()) raus[s] = (b & (1 << i)) !== 0;
  return raus;
}
