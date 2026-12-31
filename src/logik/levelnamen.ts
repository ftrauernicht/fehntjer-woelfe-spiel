/**
 * LEVELNAMEN AUS ZWEI WORTLISTEN - fuer Level aus dem Levelmaker (ADR 0094).
 *
 * Wie die Profilnamen (logik/namen.ts): keine freie Eingabe. Ein Kind waehlt
 * eine Eigenschaft und ein Ding, heraus kommt "Nasse Wieke" oder "Langer
 * Deich". So steht im Markt kein Klarname, keine Botschaft und nichts
 * Gemeines - und ein Name laesst sich ohne Text uebertragen: Im Bauplan
 * (logik/bauplan.ts) stehen nur die beiden Nummern.
 *
 * DARUM WIRD NUR ANGEHAENGT. Die Nummer eines Wortes ist sein Name im Bauplan;
 * stellte man um, hiesse jedes eingereichte Level anders. Ein Wort, das
 * wegsoll, kommt nach GESTRICHEN: Seine Nummer bleibt belegt, waehlen kann es
 * keiner mehr, und alte Baupläne mit ihm sind keine gueltigen mehr.
 *
 * ENTWURF: Die Listen sieht der Betreiber vor Stufe 2 durch, wie damals die
 * Profilnamen (plaene/2026-12-24-namen-wortlisten.md). Bis dahin nutzt sie
 * nur die Pruefung des Bauplans.
 *
 * Gebeugt wird wie bei den Profilnamen (stark, ohne Artikel): der Deich ->
 * "Langer Deich", die Wieke -> "Lange Wieke", das Moor -> "Langes Moor".
 * Adjektive auf -e, -el oder "hoch" stehen darum nicht in der Liste.
 */
import { gebeugt, type Geschlecht } from "./namen.ts";

export interface Ding { readonly wort: string; readonly g: Geschlecht }

/** Grundform, klein. Nur anhaengen (siehe oben). */
export const EIGENSCHAFTEN: readonly string[] = [
  "lang", "kurz", "nass", "wild", "windig", "sonnig", "neblig", "rutschig",
  "knifflig", "flott", "gemütlich", "bunt", "steil", "verwinkelt", "lustig", "spannend",
  "geheim", "weit", "schnell", "frech", "golden", "stürmisch", "ruhig", "matschig",
];

/** Mit Geschlecht fuer die Beugung. Nur anhaengen (siehe oben). */
export const DINGE: readonly Ding[] = [
  { wort: "Weg", g: "m" }, { wort: "Deich", g: "m" }, { wort: "Kanal", g: "m" }, { wort: "Hafen", g: "m" },
  { wort: "Sprung", g: "m" }, { wort: "Lauf", g: "m" }, { wort: "Steg", g: "m" }, { wort: "Graben", g: "m" },
  { wort: "Wieke", g: "f" }, { wort: "Brücke", g: "f" }, { wort: "Wiese", g: "f" }, { wort: "Runde", g: "f" },
  { wort: "Strecke", g: "f" }, { wort: "Mühle", g: "f" }, { wort: "Weide", g: "f" }, { wort: "Kurve", g: "f" },
  { wort: "Moor", g: "n" }, { wort: "Ufer", g: "n" }, { wort: "Fehn", g: "n" }, { wort: "Feld", g: "n" },
  { wort: "Dorf", g: "n" }, { wort: "Tor", g: "n" }, { wort: "Rennen", g: "n" }, { wort: "Abenteuer", g: "n" },
];

/** Nummern, die belegt bleiben, aber nicht mehr gewaehlt werden duerfen. */
export const GESTRICHEN: { readonly eigenschaften: readonly number[]; readonly dinge: readonly number[] } =
  { eigenschaften: [], dinge: [] };

/** Paare, die es nicht gibt, obwohl beide Woerter allein harmlos sind - mit Grund. */
export const GESPERRTE_PAARE: ReadonlyArray<readonly [eigenschaft: number, ding: number, grund: string]> = [];

/** Darf es diesen Namen geben? Nummern ausserhalb der Listen, gestrichene und gesperrte Paare nicht. */
export function nameErlaubt(eigenschaft: number, ding: number): boolean {
  return Number.isInteger(eigenschaft) && Number.isInteger(ding)
    && eigenschaft >= 0 && eigenschaft < EIGENSCHAFTEN.length && ding >= 0 && ding < DINGE.length
    && !GESTRICHEN.eigenschaften.includes(eigenschaft) && !GESTRICHEN.dinge.includes(ding)
    && !GESPERRTE_PAARE.some(([e, d]) => e === eigenschaft && d === ding);
}

// --- MERKMALE (ADR 0099) --------------------------------------------------------------
//
// Statt einer Beschreibung waehlt ein Kind beim Einreichen bis zu drei Merkmale zum
// Antippen. Wie die Namen: feste Woerter, im Markt nur ihre Nummern. DARUM AUCH HIER NUR
// ANHAENGEN; ein Merkmal, das wegsoll, kommt nach GESTRICHENE_MERKMALE.

/** Was ein Level ausmacht, kurz und harmlos. Nur anhaengen. */
export const MERKMALE: readonly string[] = [
  "Für Anfänger", "Für Profis", "Viele Bälle", "Viel Wasser", "Viele Sprünge", "Viele Gegner",
  "Zum Rennen", "Zum Knobeln", "Mit Geheimweg", "Zum Lachen", "Kurz und knackig", "Lang",
];

/** Nummern, die belegt bleiben, aber nicht mehr gewaehlt werden duerfen. */
export const GESTRICHENE_MERKMALE: readonly number[] = [];

/** So viele Merkmale hat ein Level hoechstens. */
export const MERKMALE_HOECHSTENS = 3;

/** Darf es dieses Merkmal geben? */
export const merkmalErlaubt = (n: number): boolean =>
  Number.isInteger(n) && n >= 0 && n < MERKMALE.length && !GESTRICHENE_MERKMALE.includes(n);

/** "Nasse Wieke". Nur fuer erlaubte Nummern aufrufen. */
export function levelName(eigenschaft: number, ding: number): string {
  const d = DINGE[ding]!;
  return `${gebeugt(EIGENSCHAFTEN[eigenschaft]!, d.g)} ${d.wort}`;
}
