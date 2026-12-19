/**
 * WAS DER SPIELER SCHON GESCHAFFT HAT - reine Rechnung, ohne Phaser und ohne
 * Browser (ADR 0034). Wo es gespeichert wird, steht in spiel/erfolge-ablage.ts.
 *
 * Je Level zaehlt das BESTE aus allen Anlaeufen, jede Zahl fuer sich: Wer
 * einmal Platin geholt hat, verliert es nicht, weil der naechste Lauf nur
 * schnell war.
 */
import type { Pokalart } from "./fortschritt.ts";

/** Aendert sich das Format, steigt die Zahl, und `lesen` uebersetzt das alte. */
export const VERSION = 1;

export type Rang = Pokalart | "platin";
const RANGFOLGE: readonly Rang[] = ["bronze", "silber", "gold", "platin"];

export interface Erfolg {
  readonly rang: Rang;
  readonly baelle: number;
  /** Spielzeit bis durchs Tor, in Sekunden. */
  readonly zeit: number;
}
export interface Erfolge {
  readonly version: number;
  readonly level: Readonly<Record<string, Erfolg>>;
}

export const keine = (): Erfolge => ({ version: VERSION, level: {} });

function istErfolg(v: unknown): v is Erfolg {
  const e = v as Partial<Erfolg> | null;
  return !!e && typeof e === "object" && RANGFOLGE.includes(e.rang as Rang)
    && Number.isFinite(e.baelle) && Number.isFinite(e.zeit);
}

/**
 * Aus dem Speichertext - nachsichtig: Kaputtes faellt weg, statt das Spiel
 * anzuhalten. Level, die dieses Spiel nicht kennt, bleiben stehen: Sie
 * gehoeren einer neueren Fassung und sollen dort noch da sein.
 *
 * `null` heisst: Das hat eine NEUERE Fassung geschrieben. Dann wird nicht
 * gelesen und vor allem nicht ueberschrieben.
 */
export function lesen(text: string | null): Erfolge | null {
  if (!text) return keine();
  let roh: { version?: unknown; level?: unknown };
  try { roh = JSON.parse(text) as typeof roh; } catch { return keine(); }
  if (!roh || typeof roh !== "object") return keine();
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  const level = roh.level && typeof roh.level === "object" ? roh.level as Record<string, unknown> : {};
  return { version: VERSION,
           level: Object.fromEntries(Object.entries(level).filter((e): e is [string, Erfolg] => istErfolg(e[1]))) };
}

/** Ein Anlauf ist im Stadion angekommen. */
export function eintragen(stand: Erfolge, name: string, neu: Erfolg): Erfolge {
  const alt = stand.level[name];
  const best: Erfolg = !alt ? neu : {
    rang: RANGFOLGE.indexOf(neu.rang) > RANGFOLGE.indexOf(alt.rang) ? neu.rang : alt.rang,
    baelle: Math.max(alt.baelle, neu.baelle), zeit: Math.min(alt.zeit, neu.zeit),
  };
  return { version: VERSION, level: { ...stand.level, [name]: best } };
}

/**
 * Darf man hinein? Das erste immer, jedes weitere, wenn das davor geschafft
 * ist. Ein selbst geschafftes bleibt offen - auch wenn spaeter eines davor
 * eingeschoben wird.
 */
export function offen(stand: Erfolge, reihe: readonly string[], name: string): boolean {
  const i = reihe.indexOf(name);
  return i === 0 || (i > 0 && (name in stand.level || reihe[i - 1]! in stand.level));
}

/** Wo es weitergeht: das erste offene, das noch nicht geschafft ist - sonst das erste. */
export function weiterBei(stand: Erfolge, reihe: readonly string[]): string {
  return reihe.find((n) => offen(stand, reihe, n) && !(n in stand.level)) ?? reihe[0]!;
}

/** 26,8 s - oder 1:03 min. Komma, weil es auf Deutsch dasteht. */
export function zeitText(s: number): string {
  if (s < 60) return `${s.toFixed(1).replace(".", ",")} s`;
  const g = Math.floor(s);
  return `${Math.floor(g / 60)}:${String(g % 60).padStart(2, "0")} min`;
}
