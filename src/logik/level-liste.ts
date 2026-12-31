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
import * as Bosseln from "./level-bosseln.ts";
import * as BosselnProbe from "./level-bosseln-probe.ts";
import * as Moor from "./level-moor.ts";
import * as Muehle from "./level-muehle.ts";
import * as KoopProbe from "./level-koop-probe.ts";
import * as Probe from "./level-probe.ts";
import * as Schleuse from "./level-schleuse.ts";
import * as Wallhecken from "./level-wallhecken.ts";
import * as Wieke from "./level-wieke.ts";

/** Die Landschaften hinter einem Level (kunst/hintergrund.mjs). Auch ein Bauplan waehlt eine davon (logik/bauplan.ts). */
export const KULISSEN = ["spetzerfehn", "ostgrossefehn", "leer", "greetsiel", "timmel", "fehnwinter", "strackholt", "eversmeer"] as const;
export type Kulisse = typeof KULISSEN[number];

export interface LevelEintrag {
  readonly name: string; readonly titel: string; readonly daten: Level;
  /** Welche Landschaft dahinter liegt (kunst/hintergrund.mjs). Auch sie ist keine Geometrie. */
  readonly kulisse: Kulisse;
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
    tipp: "Neu: Wind! Heben sich die Fahnen, kommt gleich eine Böe.\nIm Sprung trägt dich Rückenwind weiter, Gegenwind bremst." },
  { name: "bosseln", titel: "Boßeln im Winter", daten: Bosseln, kulisse: "fehnwinter",
    tipp: "Neu: Glatteis! Auf dem hellblauen Eis rutschst du weiter.\nRuft ein Boßler „Kugel kommt!“, spring drüber." },
  { name: "moor", titel: "Im Moor", daten: Moor, kulisse: "eversmeer",
    tipp: "Neu: Weiches Moor! Die grünen Polster sinken ein, wenn du stehen bleibst.\nLauf einfach weiter. Die Lore fährt dich übers Moor." },
];

/**
 * KOOP-LEVEL (ADR 0044 Punkt 2, ADR 0053): Was nur zu zweit geht, steht in eigenen
 * Leveln mit `LEVELTYP: "zuzweit"`. Sie stehen nicht in der Saison oben - die
 * bleibt allein zu schaffen - sondern hier, und nur zu zweit startbar. Sie bilden eine eigene
 * Reihe (ADR 0091): Das erste ist offen, jedes weitere, sobald das davor zusammen geschafft ist.
 * Plan: plaene/2026-12-24-koop-level.md, plaene/2026-12-30-wallhecken.md.
 */
export const KOOP_LEVEL: readonly LevelEintrag[] = [
  { name: "schleuse", titel: "An der Schleuse", daten: Schleuse, kulisse: "ostgrossefehn" },
  { name: "wallhecken", titel: "Im Wallheckenland", daten: Wallhecken, kulisse: "strackholt" },
  { name: "muehle", titel: "In der Mühle", daten: Muehle, kulisse: "ostgrossefehn" },
];

/**
 * TESTBUEHNEN: zum Ausprobieren und Pruefen, keine Level der Saison. Erreichbar
 * ueber `?level=<name>`, in der Levelauswahl nur mit `?buehnen`. Kein Fortschritt,
 * kein Weiter-Level, kein Lerner.
 */
export const BUEHNEN: readonly LevelEintrag[] = [
  { name: "koop-probe", titel: "Koop-Probe", daten: KoopProbe, kulisse: "spetzerfehn" },
  { name: "bosseln-probe", titel: "Bossel-Probe", daten: BosselnProbe, kulisse: "fehnwinter" },
];

/** Alles, was sich laden laesst - fuer `?level=`, Szene und level:pruefen. */
export const ALLE_LEVEL: readonly LevelEintrag[] = [...LEVEL_LISTE, ...KOOP_LEVEL, ...BUEHNEN];

/**
 * Hat dieses Level eine GEMALTE KULISSE (zier-<name>-..., Fassaden, Rumpf, Bootshaus aus kunst/*-kulisse.mjs)?
 * Nur die eingebauten. Ein Level aus dem Levelmaker hat keine; dort zeichnet die Szene, was sonst gemalt
 * waere, selbst (spiel/bauplan-zier.ts).
 */
export const levelGemalt = (name: string): boolean => ALLE_LEVEL.some((l) => l.name === name);

/**
 * WELCHE MECHANIK BILDER AUS DEM PAKET EINES LEVELS BRAUCHT (kunst/kulisse-pakete.mjs): Teile, die nur
 * der Code eines Levels nennt, liegen in dessen Paket. Ein Level aus dem Levelmaker laedt das Paket,
 * sobald es die Tabelle hat (ADR 0097).
 */
export const PAKET_JE_TABELLE: Readonly<Record<string, string>> = {
  ZETTEL: "dorf", SCHIFFE: "hafen", HUNGRIGE: "hafen", TRETBOOTE: "meer", JOLLEN: "meer", VERLEIH: "meer", SODEN: "moor", LOREN: "moor",
};

/**
 * Die Levelpakete fuer ein Level aus dem Levelmaker: die aller eingebauten Level seiner Kulisse (Dinge und
 * Pflanzen, die dort stehen) und die der Mechaniken, die es benutzt. Ob es ein Paket gibt, weiss der Aufrufer.
 */
export function bauplanPakete(kulisse: Kulisse, daten: Readonly<Record<string, unknown>>): string[] {
  const aus = ALLE_LEVEL.filter((l) => l.kulisse === kulisse).map((l) => l.name);
  for (const [tabelle, paket] of Object.entries(PAKET_JE_TABELLE)) {
    const w = daten[tabelle];
    if ((Array.isArray(w) ? w.length > 0 : w !== undefined) && !aus.includes(paket)) aus.push(paket);
  }
  return aus;
}

/**
 * LEVEL AUS EINEM BAUPLAN, zur Laufzeit eingetragen (ADR 0094, logik/bauplan.ts). Heute nur in der
 * Entwicklung (`?bauplan=`) und auf der Pruefseite der Bestenliste. Ein Eintrag mit dem Namen eines
 * eingebauten Levels tritt an dessen Stelle - so spielt der Gleichheitsbeweis ein eingebautes Level
 * ueber den Bauplan, mit denselben Bildern, Archiven und Bestwegen. LEVEL_LISTE bleibt, wie sie ist.
 */
const laufzeit = new Map<string, LevelEintrag>();
export const laufzeitLevelSetzen = (e: LevelEintrag): void => { laufzeit.set(e.name, e); };
export const laufzeitLevelLoeschen = (name: string): void => { laufzeit.delete(name); };
/** Kommt dieses Level gerade aus einem Bauplan? */
export const ausBauplan = (name: string): boolean => laufzeit.has(name);

export const levelEintrag = (name: string | null | undefined): LevelEintrag | undefined =>
  (name ? laufzeit.get(name) : undefined) ?? ALLE_LEVEL.find((l) => l.name === name);

/**
 * Das naechste Level - oder keines, wenn dies das letzte ist. Die Saison und die Koop-Level sind
 * zwei Reihen (ADR 0091): Nach der Schleuse kommt das naechste Koop-Level, nach dem letzten
 * Saison-Level keines - auch kein Koop-Level, denn das ginge allein gar nicht los.
 */
export function naechstesLevel(name: string): LevelEintrag | undefined {
  for (const reihe of [LEVEL_LISTE, KOOP_LEVEL]) {
    const i = reihe.findIndex((l) => l.name === name);
    if (i >= 0) return reihe[i + 1];
  }
  return undefined;
}

/** Das Level vor diesem in seiner Reihe (Saison oder Koop) - fuer "Erst ... schaffen". */
export function vorigesLevel(name: string): LevelEintrag | undefined {
  for (const reihe of [LEVEL_LISTE, KOOP_LEVEL]) {
    const i = reihe.findIndex((l) => l.name === name);
    if (i >= 0) return reihe[i - 1];
  }
  return undefined;
}
