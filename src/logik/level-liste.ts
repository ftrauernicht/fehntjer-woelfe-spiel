/**
 * DIE LEVEL DES SPIELS, in Spielreihenfolge.
 *
 * Der Titel steht hier und nicht in der Leveldatei: Er ist keine Geometrie.
 * Stuende er dort, aenderte ein Tippfehler im Titel die Pruefsumme, und jedes
 * gelernte Archiv gaelte als veraltet.
 *
 * Der Name ist der Schluessel ueberall: Dateiname (`level-<name>.ts`),
 * Archivname (`probe/<name>-archiv-...`), Adresse (`?level=<name>`) und
 * Spielstand. Umbenennen heisst, all das mitzunehmen.
 */
import type { Level } from "./level.ts";
import * as Dorf from "./level-dorf.ts";
import * as Gallimarkt from "./level-gallimarkt.ts";
import * as Hafen from "./level-hafen.ts";
import * as Meer from "./level-meer.ts";
import * as Probe from "./level-probe.ts";
import * as Wieke from "./level-wieke.ts";

export interface LevelEintrag {
  readonly name: string; readonly titel: string; readonly daten: Level;
  /** Welche Landschaft dahinter liegt (kunst/hintergrund.mjs). Auch sie ist keine Geometrie. */
  readonly kulisse: "spetzerfehn" | "ostgrossefehn" | "leer" | "greetsiel" | "timmel";
  /** Vorn im Level ist Morgen, hinten Nacht (spiel/tageslauf.ts). */
  readonly tag?: true;
  /** Laengster Platin-Weg in Sekunden, wenn nicht die allgemeine Regel gilt (ADR 0036, werkzeug/level-pruefen.mjs). */
  readonly laengstens?: number;
  /** Was in diesem Level neu ist: eine Zeile mehr im Auftrag am Start (logik/fortschritt.ts). */
  readonly tipp?: string;
}

export const LEVEL_LISTE: readonly LevelEintrag[] = [
  { name: "probe", titel: "Durchs Fehn", daten: Probe, kulisse: "spetzerfehn" },
  { name: "wieke", titel: "An der Wieke", daten: Wieke, kulisse: "ostgrossefehn" },
  { name: "dorf", titel: "Im Dorf", daten: Dorf, kulisse: "ostgrossefehn" },
  { name: "gallimarkt", titel: "Auf dem Gallimarkt", daten: Gallimarkt, kulisse: "leer", tag: true, laengstens: 150 },
  { name: "hafen", titel: "Im Hafen", daten: Hafen, kulisse: "greetsiel", laengstens: 150 },
  { name: "meer", titel: "Am Timmeler Meer", daten: Meer, kulisse: "timmel",
    tipp: "Neu: Wind! Heben sich die Fahnen, kommt gleich eine Böe.\nIm Sprung schiebt sie dich - von hinten weiter, von vorn kürzer." },
];

export const levelEintrag = (name: string | null | undefined): LevelEintrag | undefined =>
  LEVEL_LISTE.find((l) => l.name === name);

/** Das naechste Level - oder keines, wenn dies das letzte ist. */
export function naechstesLevel(name: string): LevelEintrag | undefined {
  const i = LEVEL_LISTE.findIndex((l) => l.name === name);
  return i < 0 ? undefined : LEVEL_LISTE[i + 1];
}
