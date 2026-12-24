/**
 * ZU ZWEIT AN EINEM GERAET - was der lokale Koop entscheidet, ohne Phaser
 * (ADR 0049, ADR 0006).
 *
 * Die Szene fragt hier nach drei Dingen:
 *
 * 1. Wohin die Kamera schaut und wie weit sie herauszoomt (`kameraZiel`).
 * 2. Wer zu weit hinten ist und vom Bildrand nachgezogen wird (`zuWeit`).
 * 3. Wie die Blase fliegt, in der zurueckkommt, wer gefallen ist (`blase*`).
 *
 * Allein gespielt fragt die Szene hier nichts. Das ist Absicht: Mit einem
 * Spieler muss jede Rechnung bitgenau so laufen wie vor dem Koop, weil Bot,
 * Lerner und Stand-Treue daran haengen.
 *
 * Alle Lagen sind die FUSSMITTE eines Wolfs in Spielpixeln - dort sitzt der
 * Ursprung des Sprites. Gerechnet wird nur mit + - * / und Math.sqrt, die
 * in jedem Browser gleich runden (wissen/2026-12-23-koop-in-plattformspielen.md).
 */
import { BILD, k } from "./werte.ts";

export interface Punkt { readonly x: number; readonly y: number }

/** Alles in Kacheln und Sekunden, wo nicht anders gesagt. */
export const KOOP = {
  /**
   * So weit zoomt die Kamera hoechstens heraus: 1280 x 720 zeigen dann 1600 x 900.
   * Weiter heraus wird der Wolf zu klein fuer ein Kind am Tablet, und die
   * Landschaft dahinter ist fuer 720 Punkte Hoehe gemalt.
   */
  ZOOM_MIN: 0.8,
  /** So viel Platz bleibt mindestens zwischen einem Wolf und dem Bildrand. */
  RAND_X: 3, RAND_Y: 1.5,
  /** Ueber dem Fuss muss der ganze Wolf ins Bild: zwei Kacheln (ADR 0013). */
  KOPF: 2,
  /** Wie schnell die Kamera ihrem Ziel folgt: Anteil je Rechenschritt, wie startFollow(…, 0.12) allein. */
  FOLGEN: 0.12, ZOOM_FOLGEN: 0.05,
  /** So weit links von Spieler 1 setzt eine Eckfahne Spieler 2 ein. */
  VERSATZ: 1.2,
  /** Die Blase steigt erst eine Weile, dann fliegt sie zum anderen. */
  BLASE_STEIGT: 0.45, BLASE_STEIG_TEMPO: 2.5,
  /** Hoechsttempo der Blase (Kacheln/s) - etwas schneller als ein rennender Wolf (9). */
  BLASE_TEMPO: 11,
  /**
   * So hoch ueber dem Fuss des anderen schwebt sie, bis sie platzt: ueber seinem Kopf
   * und seinem Namensschild, damit beide zu lesen bleiben.
   */
  BLASE_HOEHE: 3.2,
  /** Fruehestens nach so vielen Sekunden platzt sie, und nur so nah am Ziel. */
  BLASE_MIN: 1.0, BLASE_NAH: 0.5,
} as const;

/**
 * DER GROESSTE ABSTAND ZWEIER WOELFE, in Spielpixeln - die Regel, nicht die Kamera.
 *
 * Gerechnet auf dem schmalsten Bild (1280 x 720) beim kleinsten Zoom, nicht auf
 * dem Bild, das gerade da ist: Die Spielregeln kennen die Bildgroesse nicht
 * (ADR 0046). Auf einem breiteren Bild bleibt nur mehr Rand.
 */
export const MAX_ABSTAND = {
  x: BILD.breite / KOOP.ZOOM_MIN - 2 * k(KOOP.RAND_X),
  y: BILD.hoehe / KOOP.ZOOM_MIN - 2 * k(KOOP.RAND_Y) - k(KOOP.KOPF),
} as const;

export interface Welt { readonly links: number; readonly oben: number; readonly rechts: number; readonly unten: number }
export interface Blick { x: number; y: number; zoom: number }

const begrenzt = (v: number, von: number, bis: number): number => Math.min(bis, Math.max(von, v));

/**
 * WOHIN DIE KAMERA SCHAUT: Mittelpunkt und Zoom, damit jeder Wolf mit Rand im
 * Bild ist (Koop-Wissensblatt: Mittelpunkt plus begrenzter Zoom).
 *
 * `bild` ist das Bild, das gerade da ist - die Kamera darf auf einem breiten
 * Bildschirm mehr zeigen. Die Mitte wird so gehalten, dass das Bild in der
 * Welt bleibt; ist die Welt kleiner als das Bild, steht es in ihrer Mitte.
 * Ohne Wolf gibt es kein Ziel (null): Dann bleibt die Kamera stehen.
 */
export function kameraZiel(woelfe: readonly Punkt[], welt: Welt,
                           bild: { readonly breite: number; readonly hoehe: number } = BILD): Blick | null {
  if (!woelfe.length) return null;
  let links = Infinity, rechts = -Infinity, oben = Infinity, unten = -Infinity;
  for (const w of woelfe) {
    links = Math.min(links, w.x); rechts = Math.max(rechts, w.x);
    oben = Math.min(oben, w.y - k(KOOP.KOPF)); unten = Math.max(unten, w.y);
  }
  const braucht = { b: rechts - links + 2 * k(KOOP.RAND_X), h: unten - oben + 2 * k(KOOP.RAND_Y) };
  const weltB = welt.rechts - welt.links, weltH = welt.unten - welt.oben;
  // Nie so weit heraus, dass man ueber die Welt hinaus saehe - unter dem Boden ist nichts gemalt.
  const kleinster = Math.min(1, Math.max(KOOP.ZOOM_MIN, bild.breite / weltB, bild.hoehe / weltH));
  const zoom = begrenzt(Math.min(bild.breite / braucht.b, bild.hoehe / braucht.h), kleinster, 1);
  const sichtB = bild.breite / zoom, sichtH = bild.hoehe / zoom;
  const mitte = (von: number, bis: number, sicht: number, wunsch: number) =>
    bis - von <= sicht ? (von + bis) / 2 : begrenzt(wunsch, von + sicht / 2, bis - sicht / 2);
  return { zoom, x: mitte(welt.links, welt.rechts, sichtB, (links + rechts) / 2),
           y: mitte(welt.oben, welt.unten, sichtH, (oben + unten) / 2) };
}

/**
 * Ein Schritt der Kamera zu ihrem Ziel. `dt` in Sekunden; bei 60 Schritten je
 * Sekunde ist der Anteil genau FOLGEN. Reine Anzeige: Was die Kamera zeigt,
 * wirkt nicht auf das Spiel zurueck - dafuer gibt es `zuWeit`.
 */
export function kameraFolgen(jetzt: Blick, ziel: Blick, dt: number): Blick {
  const a = Math.min(1, KOOP.FOLGEN * dt * 60), z = Math.min(1, KOOP.ZOOM_FOLGEN * dt * 60);
  return { x: jetzt.x + (ziel.x - jetzt.x) * a, y: jetzt.y + (ziel.y - jetzt.y) * a,
           zoom: jetzt.zoom + (ziel.zoom - jetzt.zoom) * z };
}

export type ZuWeit =
  /** Der Bildrand zieht ihn nach: Er steht danach bei `x`. */
  | { nr: number; art: "ziehen"; x: number }
  /** Ziehen hilft nicht (zu weit drueber oder drunter): Er kommt in die Blase. */
  | { nr: number; art: "blase" };

/**
 * WER IST ZU WEIT WEG? Der Bildrand zieht den Zurueckgebliebenen nach.
 *
 * "Zurueck" heisst: weiter links. Jedes Level laeuft nach rechts zum Stadion,
 * und wer vorn ist, soll nicht auf den warten muessen, der noch einen Ball
 * sucht - der kommt mit. Liegen beide zu weit uebereinander (oben auf dem
 * Steg, unten im Kanal), hilft kein Ziehen; dann kommt der hintere in die
 * Blase und schwebt zum anderen.
 *
 * `null` in der Liste ist ein Wolf, der gerade nicht steht (Blase, Aus).
 * Bei gleicher Lage gilt die kleinere Nummer als vorn.
 */
export function zuWeit(woelfe: ReadonlyArray<Punkt | null>): ZuWeit | null {
  let vorn = -1, hinten = -1;
  for (const [i, w] of woelfe.entries()) {
    if (!w) continue;
    if (vorn < 0 || w.x > woelfe[vorn]!.x) vorn = i;
    if (hinten < 0 || w.x <= woelfe[hinten]!.x) hinten = i;
  }
  if (vorn < 0 || vorn === hinten) return null;
  const v = woelfe[vorn]!, h = woelfe[hinten]!;
  if (Math.abs(v.y - h.y) > MAX_ABSTAND.y) return { nr: hinten, art: "blase" };
  if (v.x - h.x > MAX_ABSTAND.x) return { nr: hinten, art: "ziehen", x: v.x - MAX_ABSTAND.x };
  return null;
}

/** Wer steht am naechsten an `x`? Bei Gleichstand der mit der kleineren Nummer; steht keiner, Spieler 1. */
export function naechster(x: number, woelfe: ReadonlyArray<Punkt | null>): number {
  let beste = -1;
  for (const [i, w] of woelfe.entries())
    if (w && (beste < 0 || Math.abs(w.x - x) < Math.abs(woelfe[beste]!.x - x))) beste = i;
  return Math.max(0, beste);
}

/** Wo eine Eckfahne Spieler `nr` einsetzt, in Kacheln: Spieler 2 etwas dahinter. */
export const einsetzKachel = (kachel: number, nr: number): number =>
  nr === 0 ? kachel : Math.max(1, kachel - nr * KOOP.VERSATZ);

// --- DIE BLASE -------------------------------------------------------------

/**
 * Wer faellt, getroffen oder vom Auto gestoppt wird, waehrend der andere noch
 * steht, kommt in eine Blase (New Super Mario Bros. Wii, Rayman Origins). Sie
 * schwebt zum anderen und platzt ueber seinem Kopf; dann steht man wieder
 * neben ihm. Kein Neustart, kein Warten auf eine Fahne. `seit` in Sekunden.
 */
export interface BlasenStand { seit: number }

/** Wo die Blase hinwill: knapp ueber den Kopf des anderen. */
export const blaseZiel = (anderer: Punkt): Punkt => ({ x: anderer.x, y: anderer.y - k(KOOP.BLASE_HOEHE) });

/**
 * Wo eine neue Blase anfaengt: dort, wo es passiert ist - aber nie weiter weg,
 * als der Bildrand erlaubt. Sonst floege sie eine Weile ausserhalb des Bildes.
 */
export function blaseStart(wo: Punkt, anderer: Punkt): Punkt {
  return { x: begrenzt(wo.x, anderer.x - MAX_ABSTAND.x, anderer.x + MAX_ABSTAND.x),
           y: begrenzt(wo.y, anderer.y - MAX_ABSTAND.y, anderer.y + MAX_ABSTAND.y) };
}

/**
 * Ein Takt der Blase. Erst steigt sie ein Stueck - man soll sehen, dass etwas
 * passiert ist -, dann fliegt sie zum Ziel, gegen Ende langsamer.
 */
export function blaseSchritt(b: BlasenStand, wo: Punkt, ziel: Punkt, dt: number): Punkt {
  b.seit += dt;
  if (b.seit <= KOOP.BLASE_STEIGT) return { x: wo.x, y: wo.y - k(KOOP.BLASE_STEIG_TEMPO) * dt };
  const dx = ziel.x - wo.x, dy = ziel.y - wo.y, weit = Math.sqrt(dx * dx + dy * dy);
  if (weit < 0.5) return { x: ziel.x, y: ziel.y };
  const schritt = Math.min(weit, Math.min(k(KOOP.BLASE_TEMPO), weit * 4) * dt);
  return { x: wo.x + dx / weit * schritt, y: wo.y + dy / weit * schritt };
}

/** Platzt sie? Wenn sie da ist und der andere sicher steht - dann landet man neben ihm. */
export function blasePlatzt(b: BlasenStand, wo: Punkt, ziel: Punkt, andererSteht: boolean): boolean {
  const dx = ziel.x - wo.x, dy = ziel.y - wo.y, nah = k(KOOP.BLASE_NAH);
  return andererSteht && b.seit >= KOOP.BLASE_MIN && dx * dx + dy * dy <= nah * nah;
}
