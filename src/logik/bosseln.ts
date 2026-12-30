/**
 * GLATT UND RUND - Eis und Kloot, ohne Phaser, ohne Zeichnen (Level 7, ADR 0090).
 *
 * EIS: Wo der Wolf auf einer vereisten Stelle steht, greifen seine Pfoten
 * schlechter. Er kommt langsamer in Fahrt und rutscht weiter, wenn er
 * loslaesst (EIS_ANLAUF, EIS_BREMSE in werte.ts). Das Eis liegt fest im
 * Level, man sieht es, und es aendert sich nie.
 *
 * KLOOT: Boessler werfen ihre Kugel die Strasse entlang, dem Wolf entgegen.
 * Sie rollt aus und bleibt liegen. Wer sie kommen sieht, springt drueber; wen
 * sie erwischt, den stoesst sie ein Stueck zurueck. Kein Gegner, keine Karte.
 *
 * Wo die Kloot gerade rollt, ist eine Rechnung aus der Spieluhr, wie der Wind
 * (ADR 0051). Gemerkt wird nur, welchen Wurf ein Wolf schon abbekommen hat -
 * sonst stiesse dieselbe Kloot ihn zweimal. Nur + - * / und Math.floor/min/max
 * (ADR 0050).
 */
import {
  EIS_ANLAUF, EIS_BREMSE, k, KLOOT_AUSHOLEN, KLOOT_LIEGT, KLOOT_RADIUS, KLOOT_STOESST_AB, KLOOT_TEMPO,
} from "./werte.ts";

/** Eine vereiste Stelle von-bis (Kacheln) auf der Flaeche in `zeile`; ohne Zeile auf dem Boden. */
export type EisEintrag = readonly [von: number, bis: number, zeile?: number];

/**
 * Eine Kloot-Bahn: Der Werfer steht bei `wurf` (Kacheln), die Kloot rollt bis
 * `bis` und bleibt dort liegen. `takt` ist die Zeit von Wurf zu Wurf (s),
 * `zeile` die Flaeche, auf der sie rollt (ohne Angabe der Boden).
 */
export interface KlootEintrag {
  readonly wurf: number; readonly bis: number; readonly takt: number;
  readonly versatz?: number; readonly zeile?: number;
}

export interface BosselnDaten {
  readonly EIS?: ReadonlyArray<EisEintrag>;
  readonly KLOOTS?: ReadonlyArray<KlootEintrag>;
  /** Der Bollerwagen am Ziel: x (Kacheln, linke Kante). Reine Zierde, er traegt nichts. */
  readonly BOLLERWAGEN?: number;
}
export const hatBosseln = (L: BosselnDaten): boolean => !!(L.EIS?.length || L.KLOOTS?.length || L.BOLLERWAGEN !== undefined);

// --- Eis ------------------------------------------------------------------------

/** Wie nah (px) die Sohle an der Eisflaeche sein muss, damit sie zaehlt: wie beim Mitfahren. */
const SOHLE = 6;

/** Steht eine Sohle von `links` bis `rechts` (px) bei `fuss` (px) auf Eis? Die Mitte entscheidet. */
export function aufEis(L: BosselnDaten & { readonly BODEN_ZEILE: number }, links: number, rechts: number, fuss: number): boolean {
  const mitte = (links + rechts) / 2;
  for (const [von, bis, zeile = L.BODEN_ZEILE] of L.EIS ?? [])
    if (mitte >= k(von) && mitte <= k(bis) && Math.abs(fuss - k(zeile)) < SOHLE) return true;
  return false;
}

/** Anfahren und Bremsen als Anteil: auf Eis weniger, sonst voll. */
export const griff = (eis: boolean): { anlauf: number; bremse: number } =>
  eis ? { anlauf: EIS_ANLAUF, bremse: EIS_BREMSE } : { anlauf: 1, bremse: 1 };

// --- Kloot ----------------------------------------------------------------------

/** Wie lange die Kloot rollt (s): gleichmaessig langsamer von KLOOT_TEMPO auf null. */
export const klootRollt = (e: KlootEintrag): number => 2 * Math.abs(e.bis - e.wurf) / KLOOT_TEMPO;

/** Ausholen, rollen, liegen: so lange dauert ein Wurf mindestens. Kuerzer darf kein Takt sein. */
export const klootWurfDauer = (e: KlootEintrag): number => KLOOT_AUSHOLEN + klootRollt(e) + KLOOT_LIEGT;

/**
 * Wo die Kloot zur Zeit `uhr` ist. `wurfNr` zaehlt die Wuerfe; `phase` sagt,
 * ob der Werfer ausholt, die Kloot rollt, liegt oder weg ist (geholt).
 * `x` ist die Mitte (Kacheln), `tempo` Kacheln/s in Rollrichtung, `weg`
 * der zurueckgelegte Weg (fuers Drehen im Bild).
 */
export interface KlootLage {
  readonly wurfNr: number; readonly phase: "ausholen" | "rollt" | "liegt" | "weg";
  readonly x: number; readonly tempo: number; readonly weg: number; readonly richtung: 1 | -1;
  /** Sekunden seit Beginn der Phase. */
  readonly seit: number;
}

export function klootLage(e: KlootEintrag, uhr: number): KlootLage {
  const u = uhr + (e.versatz ?? 0), n = Math.floor(u / e.takt), t = u - n * e.takt;
  const richtung: 1 | -1 = e.bis >= e.wurf ? 1 : -1, strecke = Math.abs(e.bis - e.wurf), dauer = klootRollt(e);
  if (t < KLOOT_AUSHOLEN) return { wurfNr: n, phase: "ausholen", x: e.wurf, tempo: 0, weg: 0, richtung, seit: t };
  const s = t - KLOOT_AUSHOLEN;
  if (s < dauer) {
    // v(s) = v0 (1 - s/T), Weg = v0 s - v0 s² / (2T): bei s = T genau die Strecke.
    const weg = KLOOT_TEMPO * s - KLOOT_TEMPO * s * s / (2 * dauer);
    return { wurfNr: n, phase: "rollt", x: e.wurf + richtung * weg, tempo: KLOOT_TEMPO * (1 - s / dauer), weg, richtung, seit: s };
  }
  const r = s - dauer;
  return { wurfNr: n, phase: r < KLOOT_LIEGT ? "liegt" : "weg", x: e.bis, tempo: 0, weg: strecke, richtung, seit: r < KLOOT_LIEGT ? r : r - KLOOT_LIEGT };
}

/**
 * Erwischt die Kloot den Wolf? Mitte des Wolfs `wolfX` und Sohle `fuss` in
 * Kacheln, `boden` die Zeile der Bahn. Wer hoeher ist als die Kloot, ist
 * drueber; eine fast liegende Kloot stoesst nicht mehr.
 */
export const klootTrifft = (l: KlootLage, wolfX: number, fuss: number, boden: number): boolean =>
  l.phase === "rollt" && l.tempo >= KLOOT_STOESST_AB
  && Math.abs(l.x - wolfX) < KLOOT_RADIUS + 0.28 && fuss > boden - KLOOT_RADIUS * 2 + 0.15;

/**
 * Was in den Spielstand gehoert: je Bahn und Wolf der Wurf, der ihn zuletzt
 * gestossen hat (-1: noch keiner). Ohne das stiesse die Kloot, die unter dem
 * huepfenden Wolf weiterrollt, ihn bei der Landung gleich noch einmal.
 */
export interface BosselnStand { getroffen: number[][] }
export const bosselnStart = (L: BosselnDaten): BosselnStand => ({ getroffen: (L.KLOOTS ?? []).map(() => []) });
