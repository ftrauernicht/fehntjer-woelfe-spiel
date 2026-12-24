/**
 * WAS SICH IM HAFEN BEWEGT - ohne Phaser, ohne Zeichnen.
 *
 * DIE MOEWE KOMMT NUR, WENN MAN IHR DEN RUECKEN ZEIGT. Wer ein Fischbroetchen
 * traegt, hat eine hinter sich; dreht man sich zu ihr um, weicht sie zurueck.
 * Unter einer Markise traut sie sich nicht heran. Klaut sie es, kostet das
 * keinen Treffer. Vorbild: wissen/2026-12-20-der-kutterhafen.md.
 *
 * Netzbaeume und Kran fahren nach der Uhr. Einen Zustand haben das Broetchen,
 * die Moewe, wer satt ist, das Netz, ein Kran, der auf jemanden wartet, und
 * das Schiff. Nichts davon wuerfelt, sonst waere das Level nicht pruefbar.
 */
import type { EinwegEintrag } from "./dorf.ts";
import * as G from "./gleich-rechnen.ts";
import { k } from "./werte.ts";

/** Eine Baumkurre haengt waagerecht am Ausleger und geht zwischen zwei Zeilen auf und ab; `x` ist ihre linke Kante. */
export interface KurreEintrag { readonly x: number; readonly tief: number; readonly hoch: number; readonly versatz?: number }
/** Der Haken faehrt den Weg hin und zurueck. Mit `wartetAuf` erst, wenn dieser Hungrige satt ist. */
export interface KranEintrag { readonly weg: ReadonlyArray<readonly [x: number, zeile: number]>; readonly wartetAuf?: number; readonly versatz?: number }
/** Ein Boden auf dem Schiff: dx von der linken Schiffskante, das Bildteil gibt die Breite. */
export interface SchiffEintrag {
  readonly von: number; readonly bis: number; readonly breit: number;
  readonly boeden: ReadonlyArray<readonly [dx: number, zeile: number, teil: string]>;
}
/** Hier liegt ein Broetchen auf der Theke. */
export type BudenEintrag = readonly [x: number, zeile: number];
/** Wer ein Broetchen mag. `pokal`: den gibt er dafuer her. */
export interface HungrigerEintrag { readonly x: number; readonly zeile: number; readonly art: "katze" | "fischer" | "seehund"; readonly pokal?: number }
/** Ein volles Netz ueber Deck. Ein Schuss auf die Winde oeffnet es und gibt den Pokal frei. */
export interface NetzEintrag { readonly x: number; readonly zeile: number; readonly netz: readonly [x: number, zeile: number]; readonly pokal: number }
/** Ein aufgeslippter Kutter: Waende links und rechts, Deck bei `oben`, darin eine Luke in den Laderaum. */
export interface RumpfEintrag { readonly von: number; readonly bis: number; readonly oben: number; readonly luke: readonly [von: number, bis: number] }

export interface HafenDaten {
  readonly KURREN?: ReadonlyArray<KurreEintrag>;
  readonly KRAENE?: ReadonlyArray<KranEintrag>;
  readonly SCHIFFE?: ReadonlyArray<SchiffEintrag>;
  readonly BUDEN?: ReadonlyArray<BudenEintrag>;
  readonly HUNGRIGE?: ReadonlyArray<HungrigerEintrag>;
  readonly NETZE?: ReadonlyArray<NetzEintrag>;
  readonly RUEMPFE?: ReadonlyArray<RumpfEintrag>;
}
export const hatHafen = (L: HafenDaten): boolean => !!(L.KURREN?.length || L.KRAENE?.length || L.SCHIFFE?.length
  || L.BUDEN?.length || L.HUNGRIGE?.length || L.NETZE?.length || L.RUEMPFE?.length);

export const weich = (p: number): number => p * p * (3 - 2 * p);

/** So dick sind die Bordwaende eines aufgeslippten Kutters (Kacheln). */
const BORDWAND = 0.8;
export const rumpfWaende = (r: RumpfEintrag): ReadonlyArray<readonly [von: number, bis: number]> => [[r.von, r.von + BORDWAND], [r.bis - BORDWAND, r.bis]];
/** Das Deck links und rechts der Luke, zwischen den Waenden. Es traegt nur von oben: Von unten springt man hindurch. */
export const rumpfDeck = (r: RumpfEintrag): ReadonlyArray<readonly [von: number, bis: number]> => [[r.von + BORDWAND, r.luke[0]], [r.luke[1], r.bis - BORDWAND]];

// --- Netzbaum und Kran ---------------------------------------------------------

/** Kacheln je Sekunde im Mittel, und die Rast an beiden Enden (s). */
export const KURRE_TEMPO = 3.2, KURRE_RAST = 0.9, KRAN_TEMPO = 4, KRAN_RAST = 1.1;

/** Hin und zurueck mit Rast an beiden Enden: 0 am Anfang, 1 am Ende. */
export function pendel(t: number, fahrt: number, rast: number): number {
  const p = ((t % (2 * (fahrt + rast))) + 2 * (fahrt + rast)) % (2 * (fahrt + rast));
  return p < rast ? 0 : p < rast + fahrt ? (p - rast) / fahrt : p < 2 * rast + fahrt ? 1 : 1 - (p - 2 * rast - fahrt) / fahrt;
}

/** Linke Kante und Oberkante der Baumkurre zur Zeit t, in Spielpixeln. */
export function kurreLage(e: KurreEintrag, t: number): { x: number; y: number } {
  const p = weich(pendel(t + (e.versatz ?? 0), (e.tief - e.hoch) / KURRE_TEMPO, KURRE_RAST));
  return { x: k(e.x), y: k(e.tief + (e.hoch - e.tief) * p) };
}

/** Linke Kante und Oberkante der Kiste am Haken. */
export function kranLage(e: KranEintrag, t: number): { x: number; y: number } {
  const teile = e.weg.slice(1).map((b, i) => ({ a: e.weg[i]!, b, l: G.hypot(b[0] - e.weg[i]![0], b[1] - e.weg[i]![1]) }));
  const ganz = teile.reduce((s, q) => s + q.l, 0);
  let rest = weich(pendel(t + (e.versatz ?? 0), ganz / KRAN_TEMPO, KRAN_RAST)) * ganz;
  for (const { a, b, l } of teile) {
    if (rest <= l) return { x: k(a[0] + (b[0] - a[0]) * rest / l), y: k(a[1] + (b[1] - a[1]) * rest / l) };
    rest -= l;
  }
  const l = e.weg.at(-1)!;
  return { x: k(l[0]), y: k(l[1]) };
}

// --- Das Schiff -------------------------------------------------------------------

export interface SchiffStand { x: number; v: number; leer: number }
export const SCHIFF_TEMPO = 5;
const SCHIFF_ZUG = 5, SCHIFF_WARTET = 0.8;

/**
 * Ein Takt. Solange einer an Bord ist, faehrt es hinaus. Ist keiner mehr
 * drauf, holt der Kapitaen ihn ab: Es faehrt dorthin, wo der Wolf steht -
 * sonst saesse fest, wer auf einen Steg springt und das Schiff verpasst.
 * `tempo` (Kacheln/s): Die Jolle am Timmeler Meer faehrt in der Boee schneller (logik/meer.ts).
 */
export function schiffSchritt(s: SchiffStand, e: Pick<SchiffEintrag, "von" | "bis" | "breit">, dt: number, besetzt: boolean, wolfX: number,
                             tempo = SCHIFF_TEMPO): void {
  s.leer = besetzt ? 0 : s.leer + dt;
  const ziel = besetzt ? k(e.bis) : s.leer < SCHIFF_WARTET ? s.x : Math.min(k(e.bis), Math.max(k(e.von), wolfX - k(e.breit) / 2));
  const weg = ziel - s.x, zug = k(SCHIFF_ZUG);
  // So schnell, dass es am Ziel noch zum Stehen kommt.
  const soll = Math.sign(weg) * Math.min(k(tempo), Math.sqrt(2 * zug * Math.abs(weg)));
  s.v += Math.max(-zug * dt, Math.min(zug * dt, soll - s.v));
  if (Math.abs(weg) < 1 && Math.abs(s.v) < k(0.3)) { s.x = ziel; s.v = 0; return; }
  s.x = Math.min(k(e.bis), Math.max(k(e.von), s.x + s.v * dt));
}

// --- Die Moewe ----------------------------------------------------------------------

/** Alles in Kacheln und Sekunden. Vom ersten Anflug bis zum Klau vergehen gut drei Sekunden, ein Blick wirft sie in einer halben weit zurueck. */
export const MOEWE = { START: 9, WEIT: 9, NAEHER: 2.5, WEG: 10, SCHIRM: 5, KLAUT: 0.8, RUHE: 2.5, SCHRECK: 14 } as const;

/** `ab`: wo sie ist, vom Wolf aus gemessen (Spielpixel, rechts positiv). `ruhe`: so lange kommt keine. */
export interface MoewenStand { da: boolean; ab: number; ruhe: number }

/** Ein Takt. Antwortet true, wenn sie das Broetchen gerade geklaut hat. */
export function moeweSchritt(m: MoewenStand, dt: number, l: { brot: boolean; blick: number; schirm: boolean }): boolean {
  if (!l.brot) { m.da = false; m.ruhe = Math.max(0, m.ruhe - dt); return false; }
  if (!m.da) {
    m.ruhe = Math.max(0, m.ruhe - dt);
    if (m.ruhe > 0 || l.schirm) return false;
    m.da = true; m.ab = -l.blick * k(MOEWE.START);
  }
  const seite = Math.sign(m.ab) || -l.blick, d = Math.abs(m.ab);
  const ansehen = seite === l.blick;
  // Weiter weg als noetig bleibt sie nach einem Schreck; sie kommt dann von selbst naeher.
  const neu = ansehen ? (d < k(MOEWE.WEIT) ? Math.min(k(MOEWE.WEIT), d + k(MOEWE.WEG) * dt) : d)
    : l.schirm && d <= k(MOEWE.SCHIRM) ? Math.min(k(MOEWE.SCHIRM), d + k(MOEWE.WEG) * dt)
    : Math.max(l.schirm ? k(MOEWE.SCHIRM) : 0, d - k(MOEWE.NAEHER) * dt);
  m.ab = seite * neu;
  if (neu > k(MOEWE.KLAUT)) return false;
  m.da = false; m.ruhe = MOEWE.RUHE;
  return true;
}
/** So hoch ueber der Mitte des Wolfs fliegt sie (Spielpixel): weit weg hoch, beim Zugreifen auf Schnauzenhoehe. */
export const moeweHoch = (ab: number): number => k(0.5 + Math.min(2.6, Math.abs(ab) / k(1) * 0.42));

/** Steht einer an dieser Stelle (Kacheln) unter einer Markise? */
export const unterMarkise = (einweg: ReadonlyArray<EinwegEintrag> | undefined, x: number, zeile: number): boolean =>
  (einweg ?? []).some(([von, bis, oben, art]) => art === "markise" && x > von && x < bis && zeile > oben && zeile < oben + 3.2);

// --- Zustand ---------------------------------------------------------------------------

export interface HafenStand {
  brot: boolean; moewe: MoewenStand; satt: boolean[]; netze: boolean[]; kraene: number[]; schiffe: SchiffStand[];
  /** Zu zweit: wer das Broetchen traegt (0 = Spieler 1). Allein fehlt das Feld (ADR 0049). */
  brotBei?: number;
}
export const hafenStart = (L: HafenDaten): HafenStand => ({
  brot: false, moewe: { da: false, ab: 0, ruhe: 0 },
  satt: (L.HUNGRIGE ?? []).map(() => false), netze: (L.NETZE ?? []).map(() => false),
  kraene: (L.KRAENE ?? []).map(() => 0), schiffe: (L.SCHIFFE ?? []).map((e) => ({ x: k(e.von), v: 0, leer: 0 })),
});
