/**
 * WAS SICH IM DORF BEWEGT - ohne Phaser, ohne Zeichnen.
 *
 * Autos, Heuwagen, Einkaufswagen, Bosselkugel, Kassenband und der
 * Einkaufszettel. Alles ist eine Angabe des Levels und darf fehlen; ein Level
 * ohne diese Tabellen merkt nichts davon.
 *
 * AUTOS SIND VERKEHR, KEIN SPIELGERAET (Plan 2026-12-19-muehle-und-dorf).
 * Sie kommen aus der Tiefe des Bildes und queren den Weg. Wer am
 * Zebrastreifen wartet, fuer den halten sie. Darueberspringen geht nicht,
 * Draufspringen auch nicht: Das Spiel ist fuer Kinder, die Strasse ist echt.
 */
import { k, KACHEL } from "./werte.ts";

/** Ein Boden, der nur von oben traegt; `art` sagt, was dort gezeichnet wird. */
export type EinwegEintrag = readonly [von: number, bis: number, zeile: number, art: string];
/** Ein Haus oder Mast hinter dem Weg, von der Bodenzeile bis `oben`. Traegt nichts. */
export type HausEintrag = readonly [von: number, bis: number, oben: number, art: string];
/** Ein Trecker zieht den Heuwagen hin und schiebt ihn zurueck; x ist dessen linke Kante. */
export interface FahrtEintrag { readonly von: number; readonly bis: number; readonly versatz?: number }
/** Ein Einkaufswagen: steht bei `von` und rollt bis `bis`, solange einer darauf steht. */
export interface WagenEintrag { readonly von: number; readonly bis: number }
/** Eine Querstrasse, STRASSE_BREIT Kacheln breit ab `x`. */
/**
 * Eine Querstrasse bei `x` (linker Bordstein, Kacheln). `takt`: alle wieviel
 * Sekunden ein Auto kommt, ohne Angabe AUTO.TAKT wie im Dorf. Auf einer
 * Nebenstrasse beim Boesseln kommt seltener eins (ADR 0090).
 */
export interface QuerungEintrag { readonly x: number; readonly versatz?: number; readonly takt?: number }
/** Eine Bosselkugel rollt alle `takt` Sekunden von `von` nach `bis`. */
export interface KugelEintrag { readonly von: number; readonly bis: number; readonly takt: number; readonly versatz?: number }
export type ZettelArt = "tee" | "kluntje" | "sahne";
export type ZettelEintrag = readonly [x: number, art: ZettelArt, wahl?: "oben" | "mitte" | "unten"];
export const ZETTEL_NAME: Record<ZettelArt, string> = { tee: "Tee", kluntje: "Kluntje", sahne: "Sahne" };

export interface DorfDaten {
  readonly EINWEG?: ReadonlyArray<EinwegEintrag>;
  readonly HAEUSER?: ReadonlyArray<HausEintrag>;
  readonly ANHAENGER?: ReadonlyArray<FahrtEintrag>;
  readonly WAGEN?: ReadonlyArray<WagenEintrag>;
  readonly QUERUNGEN?: ReadonlyArray<QuerungEintrag>;
  readonly KUGELN?: ReadonlyArray<KugelEintrag>;
  readonly ZETTEL?: ReadonlyArray<ZettelEintrag>;
}
export const hatDorf = (L: DorfDaten): boolean => !!(L.EINWEG?.length || L.HAEUSER?.length || L.ANHAENGER?.length
  || L.WAGEN?.length || L.QUERUNGEN?.length || L.KUGELN?.length || L.ZETTEL?.length);

/** Die gemalte Kulisse eines Dorflevels (kunst/dorf-kulisse.mjs): Stuecke dieser Groesse, oberste Zeile bei OBEN. */
export const ZIER = { BREIT: 1024, HOCH: 840, OBEN: -120 } as const;

/**
 * Bis hier ist das Gelaende gepflastert statt bewachsen, in Kacheln. Es endet
 * unter der letzten Strasse, dahinter liegt der Sportplatz: So deckt die
 * Strasse die Naht zu. 0 heisst ueberall Gras.
 */
export const pflasterBis = (L: DorfDaten): number =>
  L.HAEUSER?.length ? (L.QUERUNGEN?.at(-1)?.x ?? 0) + STRASSE_BREIT * 2 / 3 : 0;

// --- Querstrasse -----------------------------------------------------------

export const STRASSE_BREIT = 6;
/**
 * EIN AUTO IN SEKUNDEN: Es wird hinten sichtbar (0), ist bei LINIE auf dem
 * Zebrastreifen und bei DURCH vorn aus dem Bild. Zwei Sekunden lang sieht man
 * es kommen. Wer wartet, vor dem bleibt es bei HALT stehen. Ab HUPE warnt es;
 * wer in der Zeit GEFAHR noch auf der Fahrbahn ist, sieht Rot (ADR 0039).
 */
export const AUTO = { HALT: 1.95, LINIE: 2.2, DURCH: 3.0, TAKT: 5.2, HUPE: 1.6, GEFAHR: [1.95, 2.5] } as const;
/** So hoch reicht ein Auto, in Kacheln: hoeher als ein Sprung (3). RAND der Fahrbahn zaehlt noch als Bordstein. */
export const AUTO_HOCH = 3.3, RAND = 0.4;
/** So nah am Bordstein (Kacheln) und so lange (s) muss man stehen, damit es haelt. */
export const WARTEN_BIS = 3, WARTEN_LANG = 0.35;

/** Alle wieviel Sekunden an dieser Querstrasse ein Auto kommt. */
export const autoTakt = (q: QuerungEintrag): number => q.takt ?? AUTO.TAKT;

/** Groesse eines Autos (1 = auf dem Zebrastreifen). Gleiches Tempo in der Tiefe, darum 1/z. */
export function autoMass(p: number): number {
  return 1 / Math.max(0.7, 4.5 - 3.5 * (p / AUTO.LINIE));
}

/**
 * `haelt`: 0 faehrt, 1 haelt fuer einen, der links wartet, -1 rechts,
 * 2 Notbremse - da ist ihm einer davorgelaufen.
 */
export interface AutoStand { p: number; haelt: number; steht: number }

/** Ein Takt fuer ein Auto. `wolf` ist seine Mitte in Kacheln, `ruht`: Er steht am Boden still. */
export function autoSchritt(a: AutoStand, q: QuerungEintrag, dt: number, wolf: number, ruht: boolean): void {
  const ende = q.x + STRASSE_BREIT;
  const links = wolf < q.x && wolf > q.x - WARTEN_BIS, rechts = wolf > ende && wolf < ende + WARTEN_BIS;
  a.steht = (links || rechts) && ruht ? a.steht + dt : 0;
  if (!a.haelt && a.steht >= WARTEN_LANG && a.p < AUTO.HALT) a.haelt = links ? 1 : -1;
  // Es wartet, bis er drueben oder auf seiner Seite wieder weggegangen ist.
  // Drueben heisst eine Kachel weiter: Wer auf der Kante umkehrt, sieht nicht Rot.
  const nachLinks = a.haelt === 1 ? WARTEN_BIS + 0.5 : 1, nachRechts = a.haelt === -1 ? WARTEN_BIS + 0.5 : 1;
  if (a.haelt && (wolf < q.x - nachLinks || wolf > ende + nachRechts)) a.haelt = 0;
  if (a.haelt === 2) return;
  const neu = a.p + dt;
  a.p = a.haelt ? Math.min(AUTO.HALT, neu) : neu % autoTakt(q);
}

/**
 * DASSELBE FUER MEHRERE WOELFE (lokaler Koop, ADR 0049). Es haelt, sobald
 * EINER am Bordstein wartet, und faehrt erst weiter, wenn ALLE drueben oder
 * weggegangen sind - sonst stuende der zweite, der noch wartet, ploetzlich vor
 * einem fahrenden Auto. Wer gerade nicht steht (Blase), fehlt in der Liste.
 * Allein ruft die Szene weiter `autoSchritt`: Dort darf sich keine Rechnung aendern.
 */
export function autoSchrittAlle(a: AutoStand, q: QuerungEintrag, dt: number,
                                woelfe: ReadonlyArray<{ x: number; ruht: boolean }>): void {
  const ende = q.x + STRASSE_BREIT;
  const wartet = (x: number) => (x < q.x && x > q.x - WARTEN_BIS) || (x > ende && x < ende + WARTEN_BIS);
  const warter = woelfe.find((w) => w.ruht && wartet(w.x));
  a.steht = warter ? a.steht + dt : 0;
  if (warter && !a.haelt && a.steht >= WARTEN_LANG && a.p < AUTO.HALT) a.haelt = warter.x < q.x ? 1 : -1;
  const nachLinks = a.haelt === 1 ? WARTEN_BIS + 0.5 : 1, nachRechts = a.haelt === -1 ? WARTEN_BIS + 0.5 : 1;
  if (a.haelt && woelfe.every((w) => w.x < q.x - nachLinks || w.x > ende + nachRechts)) a.haelt = 0;
  if (a.haelt === 2) return;
  const neu = a.p + dt;
  a.p = a.haelt ? Math.min(AUTO.HALT, neu) : neu % autoTakt(q);
}

/**
 * Was droht dem, der da laeuft? "hupe": Runter von der Strasse! "rot": zu spaet.
 *
 * Beides gilt auf derselben Flaeche - der ganzen Fahrbahn. Eine Hupe, auf die
 * nichts folgt, lehrt nur, dass man sie ueberhoeren kann. Darum warnt sie auch
 * nur kurz. Ein Auto, das haelt, droht niemandem.
 */
export function autoDroht(a: AutoStand, q: QuerungEintrag, wolf: number, fuss: number, boden: number): "hupe" | "rot" | null {
  const drauf = wolf > q.x + RAND && wolf < q.x + STRASSE_BREIT - RAND && fuss > boden - AUTO_HOCH;
  if (a.haelt || !drauf || a.p < AUTO.HUPE || a.p > AUTO.GEFAHR[1]) return null;
  return a.p < AUTO.GEFAHR[0] ? "hupe" : "rot";
}

// --- Bosselkugel -------------------------------------------------------------

export const KUGEL_TEMPO = 5.5, KUGEL_RADIUS = 0.42;

/** Wo rollen zur Zeit t Kugeln? Mitte in Kacheln und der zurueckgelegte Weg. */
export function kugeln(e: KugelEintrag, t: number): Array<{ x: number; weg: number }> {
  const strecke = Math.abs(e.bis - e.von), aus = [];
  for (let s = (t + (e.versatz ?? 0)) % e.takt; s * KUGEL_TEMPO < strecke; s += e.takt)
    aus.push({ x: e.von + Math.sign(e.bis - e.von) * s * KUGEL_TEMPO, weg: s * KUGEL_TEMPO });
  return aus;
}
export const kugelTrifft = (kugelX: number, wolf: number, fuss: number, boden: number): boolean =>
  Math.abs(kugelX - wolf) < KUGEL_RADIUS + 0.28 && fuss > boden - KUGEL_RADIUS * 2 + 0.15;

// --- Heuwagen, Einkaufswagen, Kassenband ---------------------------------------

/** Kacheln je Sekunde. Langsam genug zum Aufspringen, schnell genug, dass Warten nicht langweilt. */
export const ANHAENGER_TEMPO = 4;

/** Linke Kante des Heuwagens zur Zeit t, in Spielpixeln. Weich an beiden Enden, wie der Kahn. */
export function anhaengerX(e: FahrtEintrag, t: number): number {
  const dauer = (e.bis - e.von) / ANHAENGER_TEMPO;
  const p = ((t + (e.versatz ?? 0)) % (dauer * 2)) / dauer, q = p < 1 ? p : 2 - p;
  return k(e.von + (e.bis - e.von) * q * q * (3 - 2 * q));
}

export interface WagenStand { x: number; v: number; leer: number }
const WAGEN_TEMPO = 290, WAGEN_ZUG = 420, WAGEN_HEIM = -130, WAGEN_WARTET = 1.2;

/** Ein Takt fuer einen Einkaufswagen; x und v in Spielpixeln. */
export function wagenSchritt(w: WagenStand, e: WagenEintrag, dt: number, besetzt: boolean): void {
  w.leer = besetzt ? 0 : w.leer + dt;
  if (besetzt) w.v = Math.min(WAGEN_TEMPO, Math.max(0, w.v) + WAGEN_ZUG * dt);
  // Leer rollt er aus und wird nach kurzer Pause wieder an seinen Platz geschoben.
  else w.v = w.leer > WAGEN_WARTET ? WAGEN_HEIM : Math.max(0, w.v - WAGEN_ZUG * dt);
  w.x += w.v * dt;
  if (w.x >= k(e.bis)) { w.x = k(e.bis); w.v = 0; }
  if (w.x <= k(e.von)) { w.x = k(e.von); w.v = 0; }
}

/** Jedes Ding dieses Namens traegt ein Band; es laeuft gegen den Weg (px/s). */
export const KASSE = "kasse", BAND_TEMPO = -3.4 * KACHEL;

/** Zustand, der sich nicht aus der Uhr ergibt. Reine Daten, damit der Spielstand ihn mitnimmt. */
export interface DorfStand { autos: AutoStand[]; wagen: WagenStand[]; zettel: boolean[] }
export const dorfStart = (L: DorfDaten): DorfStand => ({
  autos: (L.QUERUNGEN ?? []).map((q) => ({ p: (q.versatz ?? 0) % autoTakt(q), haelt: 0, steht: 0 })),
  wagen: (L.WAGEN ?? []).map((w) => ({ x: k(w.von), v: 0, leer: 0 })),
  zettel: (L.ZETTEL ?? []).map(() => false),
});
