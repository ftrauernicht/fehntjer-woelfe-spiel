/**
 * WAS SICH AUF DEM GALLIMARKT BEWEGT - ohne Phaser, ohne Zeichnen.
 *
 * Riesenrad, Autoscooter und Wildwasserbahn fahren nach der Spieluhr: Wo sie
 * zur Zeit t stehen, ist eine Rechnung, kein Zustand. Einen Zustand haben nur
 * die Waage (wie viele Baelle drin liegen) und die Dosen (umgeworfen oder nicht).
 *
 * EINGESTIEGEN WIRD, WO MAN WIRKLICH EINSTEIGT: Nur Gondel, Wagen und
 * Baumstamm tragen. Gestell und Dach der Fahrgeschaefte tragen nicht - das
 * Spiel ist fuer Kinder, und die Fahrgeschaefte in Leer sind echt.
 *
 * Der Wolf steht immer waagerecht. Alle Boeden hier tragen nur von oben.
 */
import * as G from "./gleich-rechnen.ts";
import { k } from "./werte.ts";

/** Nabe (Kachel, Zeile) und Radius in Kacheln; `gondeln` gleichmaessig verteilt. */
export interface RadEintrag {
  readonly x: number; readonly nabe: number; readonly radius: number; readonly gondeln: number; readonly versatz?: number;
}
/** Ein Autoscooter pendelt mit der linken Kante zwischen von und bis; Nachbarn teilen sich die Grenze und stossen dort an. */
export interface ScooterEintrag { readonly von: number; readonly bis: number; readonly versatz?: number }
/** Die Fahrt der Baumstaemme: Punkte (linke Kante, Zeile des Sitzes) und das Tempo bis zum naechsten Punkt. */
export interface BahnEintrag {
  readonly weg: ReadonlyArray<readonly [x: number, zeile: number, tempo: number]>; readonly staemme: number;
}
/** Links liegt die Schale fuer Baelle, rechts die Platte fuer den Wolf. Jeder Ball hebt ihn um `hub` Kacheln. */
export interface WaageEintrag {
  readonly schale: readonly [von: number, bis: number]; readonly platte: readonly [von: number, bis: number];
  readonly braucht: number; readonly hub: number;
}
/** Ein Dosenturm, so breit wie von-bis. Erst wenn er faellt, gibt er den Pokal Nummer `pokal` frei. */
export interface DosenEintrag { readonly von: number; readonly bis: number; readonly pokal: number }
/**
 * Eine feste Wand von `oben` bis zum Boden - oder bis `unten`, dann bleibt darunter ein
 * Spalt. Bei 11,3 kommt nur der geduckte Wolf durch (wie unter einem Steg, level-probe.ts).
 */
export type MauerEintrag = readonly [von: number, bis: number, oben: number, unten?: number];
/** Im Inneren ist es dunkel (nur Anzeige). */
export type DunkelEintrag = readonly [von: number, bis: number, oben: number];

export interface MarktDaten {
  readonly RAEDER?: ReadonlyArray<RadEintrag>;
  readonly SCOOTER?: ReadonlyArray<ScooterEintrag>;
  readonly BAHNEN?: ReadonlyArray<BahnEintrag>;
  readonly WAAGEN?: ReadonlyArray<WaageEintrag>;
  readonly DOSEN?: ReadonlyArray<DosenEintrag>;
  readonly MAUERN?: ReadonlyArray<MauerEintrag>;
  readonly DUNKEL?: ReadonlyArray<DunkelEintrag>;
}
export const hatMarkt = (L: MarktDaten): boolean => !!(L.RAEDER?.length || L.SCOOTER?.length || L.BAHNEN?.length
  || L.WAAGEN?.length || L.DOSEN?.length || L.MAUERN?.length);

// --- Riesenrad ---------------------------------------------------------------

/** Eine Umdrehung in Sekunden. Im Uhrzeiger: unten einsteigen, links hinauf, oben nach rechts. */
export const RAD_UMLAUF = 14;
/** Breite eines Gondelbodens in Kacheln; das Bild `gondel` ist genauso breit. */
export const GONDEL_BREIT = 2.5;

/** Der Boden einer Gondel zur Zeit t: linke Kante und Oberkante, in Spielpixeln. */
export function gondelLage(r: RadEintrag, nr: number, t: number): { x: number; y: number } {
  const w = ((t + (r.versatz ?? 0)) / RAD_UMLAUF + nr / r.gondeln) * Math.PI * 2;
  return { x: k(r.x - r.radius * G.sin(w) - GONDEL_BREIT / 2), y: k(r.nabe + r.radius * G.cos(w)) };
}

// --- Autoscooter ---------------------------------------------------------------

export const SCOOTER_TEMPO = 4.6;
/** Wer am Boden steht und angefahren wird, fliegt so weg - ohne Treffer. */
export const SCHUBS = { weg: 560, hoch: 300, taumel: 0.28 } as const;

/** Linke Kante zur Zeit t (Spielpixel) und die Fahrtrichtung. Gleichmaessig, am Ende wird angestossen. */
export function scooterLage(e: ScooterEintrag, t: number): { x: number; richtung: 1 | -1 } {
  const dauer = (e.bis - e.von) / SCOOTER_TEMPO;
  const p = ((t + (e.versatz ?? 0)) / dauer) % 2;
  return p < 1 ? { x: k(e.von + (e.bis - e.von) * p), richtung: 1 } : { x: k(e.bis - (e.bis - e.von) * (p - 1)), richtung: -1 };
}

// --- Wildwasserbahn --------------------------------------------------------------

const bahnTeile = (b: BahnEintrag) => b.weg.slice(1).map(([x, y], i) => {
  const [vx, vy, tempo] = b.weg[i]!;
  return { vx, vy, dx: x - vx, dy: y - vy, dauer: G.hypot(x - vx, y - vy) / tempo };
});
export const bahnDauer = (b: BahnEintrag): number => bahnTeile(b).reduce((s, q) => s + q.dauer, 0);

/** Wo Stamm `nr` zur Zeit t liegt: linke Kante, Oberkante des Sitzes (Spielpixel), Neigung der Bahn (Bogenmass). */
export function stammLage(b: BahnEintrag, nr: number, t: number): { x: number; y: number; neigung: number } {
  const teile = bahnTeile(b), dauer = teile.reduce((s, q) => s + q.dauer, 0);
  let rest = (t + nr * dauer / b.staemme) % dauer;
  for (const q of teile) {
    if (rest <= q.dauer) {
      const p = rest / q.dauer;
      return { x: k(q.vx + q.dx * p), y: k(q.vy + q.dy * p), neigung: G.atan2(q.dy, q.dx) };
    }
    rest -= q.dauer;
  }
  const l = b.weg.at(-1)!;
  return { x: k(l[0]), y: k(l[1]), neigung: 0 };
}
/** Weiter als so (Spielpixel je Bild) faehrt nichts: Dann ist der Stamm am Ende und kommt vorn neu herein. */
export const SPRUNGWEITE = 60;

// --- Waage und Dosen ----------------------------------------------------------------

/** Kacheln je Sekunde, hinauf und hinunter; so lange (s) wartet die leere Platte oben. */
export const WAAGE_TEMPO = 3.4, WAAGE_WARTET = 1;
/** Die Platte liegt so hoch ueber dem Boden, wenn die Waage ruht (Kacheln). */
export const WAAGE_RUHE = 0.5;

/** Zustand, der sich nicht aus der Uhr ergibt. Reine Daten, damit der Spielstand ihn mitnimmt. */
/** `schubs`: so lange fliegt einer noch, den ein Autoscooter erwischt hat (Sekunden). */
export interface MarktStand { waagen: Array<{ baelle: number; hoch: number; leer: number }>; dosen: boolean[]; schubs: number }
export const marktStart = (L: MarktDaten): MarktStand => ({
  waagen: (L.WAAGEN ?? []).map(() => ({ baelle: 0, hoch: 0, leer: 0 })),
  dosen: (L.DOSEN ?? []).map(() => false),
  schubs: 0,
});

/**
 * Ein Takt der Waage. Sie ist festgestellt, bis einer auf die Platte tritt;
 * dann heben ihn die Baelle in der anderen Schale. Geht er, sinkt sie zurueck.
 */
export function waageSchritt(w: MarktStand["waagen"][number], e: WaageEintrag, dt: number, besetzt: boolean): void {
  w.leer = besetzt ? 0 : w.leer + dt;
  const ziel = besetzt ? Math.min(w.baelle, e.braucht) * e.hub : w.leer < WAAGE_WARTET ? w.hoch : 0;
  w.hoch += Math.max(-WAAGE_TEMPO * dt, Math.min(WAAGE_TEMPO * dt, ziel - w.hoch));
}
