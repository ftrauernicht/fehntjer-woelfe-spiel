/**
 * GLATT UND RUND - Eis und Kugel, ohne Phaser, ohne Zeichnen (Level 7, ADR 0090).
 *
 * EIS: Wo der Wolf auf einer vereisten Stelle steht, greifen seine Pfoten
 * schlechter. Er kommt langsamer in Fahrt und rutscht weiter, wenn er
 * loslaesst (EIS_ANLAUF, EIS_BREMSE in werte.ts). Das Eis liegt fest im
 * Level, man sieht es, und es aendert sich nie.
 *
 * KUGEL: Boessler werfen ihre Kugel die Strasse entlang, dem Wolf entgegen.
 * Sie rollt aus und bleibt liegen. Wer sie kommen sieht, springt drueber; wen
 * sie erwischt, den stoesst sie ein Stueck zurueck. Kein Gegner, keine Karte.
 *
 * AUTO: Liegt hinter einem Werfer eine Querstrasse (QUERUNGEN, ADR 0039),
 * wirft er nicht, solange dort ein Auto kommt oder haelt. So machen es die
 * Boessler auf der Strasse: Kommt ein Auto, warten alle am Rand. Und wer am
 * Zebrastreifen wartet, fuer den haelt das Auto - dann rollt auch keine Kugel.
 *
 * Wo die Kugel gerade rollt, ist eine Rechnung aus der Spieluhr, wie der Wind
 * (ADR 0051). Gemerkt wird nur, welchen Wurf ein Wolf schon abbekommen hat -
 * sonst stiesse dieselbe Kugel ihn zweimal - und welcher Wurf fuer ein Auto
 * ausgefallen ist. Nur + - * / und Math.floor/min/max (ADR 0050).
 */
import {
  EIS_ANLAUF, EIS_BREMSE, k, BOSSEL_AUSHOLEN, BOSSEL_LIEGT, BOSSEL_RADIUS, BOSSEL_STOESST_AB, BOSSEL_TEMPO,
} from "./werte.ts";
import { AUTO, STRASSE_BREIT, type AutoStand, type QuerungEintrag } from "./dorf.ts";

/** Eine vereiste Stelle von-bis (Kacheln) auf der Flaeche in `zeile`; ohne Zeile auf dem Boden. */
export type EisEintrag = readonly [von: number, bis: number, zeile?: number];

/**
 * Eine Kugelbahn: Der Werfer steht bei `wurf` (Kacheln), die Kugel rollt bis
 * `bis` und bleibt dort liegen. `takt` ist die Zeit von Wurf zu Wurf (s),
 * `zeile` die Flaeche, auf der sie rollt (ohne Angabe der Boden).
 */
export interface WurfEintrag {
  readonly wurf: number; readonly bis: number; readonly takt: number;
  readonly versatz?: number; readonly zeile?: number;
}

export interface BosselnDaten {
  readonly EIS?: ReadonlyArray<EisEintrag>;
  readonly WUERFE?: ReadonlyArray<WurfEintrag>;
  /** Der Bollerwagen am Ziel: x (Kacheln, linke Kante). Reine Zierde, er traegt nichts. */
  readonly BOLLERWAGEN?: number;
}
export const hatBosseln = (L: BosselnDaten): boolean => !!(L.EIS?.length || L.WUERFE?.length || L.BOLLERWAGEN !== undefined);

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

// --- Kugel ----------------------------------------------------------------------

/** Wie lange die Kugel rollt (s): gleichmaessig langsamer von BOSSEL_TEMPO auf null. */
export const wurfRollt = (e: WurfEintrag): number => 2 * Math.abs(e.bis - e.wurf) / BOSSEL_TEMPO;

/** Ausholen, rollen, liegen: so lange dauert ein Wurf mindestens. Kuerzer darf kein Takt sein. */
export const wurfDauer = (e: WurfEintrag): number => BOSSEL_AUSHOLEN + wurfRollt(e) + BOSSEL_LIEGT;

/**
 * Wo die Kugel zur Zeit `uhr` ist. `wurfNr` zaehlt die Wuerfe; `phase` sagt,
 * ob der Werfer ausholt, die Kugel rollt, liegt oder weg ist (geholt).
 * `x` ist die Mitte (Kacheln), `tempo` Kacheln/s in Rollrichtung, `weg`
 * der zurueckgelegte Weg (fuers Drehen im Bild).
 */
export interface KugelLage {
  readonly wurfNr: number; readonly phase: "ausholen" | "rollt" | "liegt" | "weg";
  readonly x: number; readonly tempo: number; readonly weg: number; readonly richtung: 1 | -1;
  /** Sekunden seit Beginn der Phase. */
  readonly seit: number;
}

export function wurfLage(e: WurfEintrag, uhr: number): KugelLage {
  const u = uhr + (e.versatz ?? 0), n = Math.floor(u / e.takt), t = u - n * e.takt;
  const richtung: 1 | -1 = e.bis >= e.wurf ? 1 : -1, strecke = Math.abs(e.bis - e.wurf), dauer = wurfRollt(e);
  if (t < BOSSEL_AUSHOLEN) return { wurfNr: n, phase: "ausholen", x: e.wurf, tempo: 0, weg: 0, richtung, seit: t };
  const s = t - BOSSEL_AUSHOLEN;
  if (s < dauer) {
    // v(s) = v0 (1 - s/T), Weg = v0 s - v0 s² / (2T): bei s = T genau die Strecke.
    const weg = BOSSEL_TEMPO * s - BOSSEL_TEMPO * s * s / (2 * dauer);
    return { wurfNr: n, phase: "rollt", x: e.wurf + richtung * weg, tempo: BOSSEL_TEMPO * (1 - s / dauer), weg, richtung, seit: s };
  }
  const r = s - dauer;
  return { wurfNr: n, phase: r < BOSSEL_LIEGT ? "liegt" : "weg", x: e.bis, tempo: 0, weg: strecke, richtung, seit: r < BOSSEL_LIEGT ? r : r - BOSSEL_LIEGT };
}

/**
 * Erwischt die Kugel den Wolf? Mitte des Wolfs `wolfX` und Sohle `fuss` in
 * Kacheln, `boden` die Zeile der Bahn. Wer hoeher ist als die Kugel, ist
 * drueber; eine fast liegende Kugel stoesst nicht mehr.
 */
export const wurfTrifft = (l: KugelLage, wolfX: number, fuss: number, boden: number): boolean =>
  l.phase === "rollt" && l.tempo >= BOSSEL_STOESST_AB
  && Math.abs(l.x - wolfX) < BOSSEL_RADIUS + 0.28 && fuss > boden - BOSSEL_RADIUS * 2 + 0.15;

// --- Auto ---------------------------------------------------------------------

/** So weit hinter dem Abwurf (Kacheln) darf der Bordstein einer Querstrasse liegen, damit der Werfer auf ihre Autos wartet. */
export const AN_DER_STRASSE = 4;

/**
 * Die Querstrasse hinter dem Werfer dieser Bahn (Index in QUERUNGEN), sonst
 * -1. Hinter ihm heisst: Die Kugel rollt von der Fahrbahn weg, nie hinueber.
 */
export function strasseDerBahn(e: WurfEintrag, querungen: ReadonlyArray<QuerungEintrag>): number {
  return querungen.findIndex((q) => e.bis < e.wurf
    ? q.x >= e.wurf && q.x <= e.wurf + AN_DER_STRASSE
    : q.x + STRASSE_BREIT <= e.wurf && q.x + STRASSE_BREIT >= e.wurf - AN_DER_STRASSE);
}

/** Kommt an der Querstrasse ein Auto, oder haelt es? Dann wirft dort keiner. */
export const autoDa = (a: AutoStand): boolean => a.haelt !== 0 || a.p < AUTO.DURCH;

/**
 * Faellt dieser Wurf aus? Solange der Werfer ausholt und ein Auto da ist,
 * laesst er es sein - auch mitten im Ausholen. Rollt die Kugel schon, rollt
 * sie zu Ende: von der Strasse weg.
 */
export function wurfFaelltAus(l: KugelLage, auto: AutoStand | undefined): boolean {
  return auto !== undefined && l.phase === "ausholen" && autoDa(auto);
}

/**
 * Was in den Spielstand gehoert: je Bahn und Wolf der Wurf, der ihn zuletzt
 * gestossen hat (-1: noch keiner). Ohne das stiesse die Kugel, die unter dem
 * huepfenden Wolf weiterrollt, ihn bei der Landung gleich noch einmal.
 * `aus`: je Bahn der Wurf, der zuletzt fuer ein Auto ausgefallen ist.
 */
export interface BosselnStand { getroffen: number[][]; aus: number[] }
export const bosselnStart = (L: BosselnDaten): BosselnStand =>
  ({ getroffen: (L.WUERFE ?? []).map(() => []), aus: (L.WUERFE ?? []).map(() => -1) });
