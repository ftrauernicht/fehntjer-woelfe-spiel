/**
 * SCHRAEGES, AUF DEM MAN STEHT - Muehlenfluegel und Daecher, ohne Phaser.
 *
 * Arcade-Koerper koennen nicht schraeg stehen. Darum ist eine Schraege hier
 * eine LINIE und kein Koerper: Die Szene fragt, wie hoch sie unter den
 * Sohlen des Wolfs liegt, und schiebt ihm dort einen kleinen waagerechten
 * Tritt unter (szene-probe.ts, schraegeSchritt). Fuer alles andere im Spiel
 * steht er damit auf gewoehnlichem Boden.
 *
 * Eine Linie laeuft von a nach b; `u` ist der Weg darauf in Spielpixeln. Wer
 * mitfaehrt, behaelt sein u: So dreht er sich mit dem Fluegel, und wer laeuft,
 * laeuft auf ihm entlang.
 */
import * as G from "./gleich-rechnen.ts";
import { k } from "./werte.ts";

/**
 * EINE MUEHLE. `x` und `nabe` sind die Nabe (Kachel, Zeile), `laenge` ein
 * Fluegel von der Nabe bis zur Spitze. Die Galerie ist ein Einwegboden.
 */
export interface MuehlenEintrag {
  readonly x: number; readonly nabe: number; readonly laenge: number;
  readonly galerie: readonly [von: number, bis: number, zeile: number];
  /** Startlage in Sekunden Vorlauf. */
  readonly versatz?: number;
  /**
   * Von Hand gemalt statt aus der Kulisse (spiel/muehle-bild.ts): Die Szene setzt dann keine
   * Bilder dafuer, nur die Galerie. So hat jede Muehle ihr eigenes Aussehen (ADR 0089).
   */
  readonly gemalt?: "ostgrossefehn";
  /**
   * Bis zu diesem Winkel ueber der Waagerechten traegt ein Fluegel (Grad), sonst FLUEGEL_TRAEGT[1].
   * In Ostgrossefehn kaum ueber die Waagerechte: Wer auf der Spitze sitzen bliebe, kaeme so hoch,
   * dass ihn die Kamera nicht mehr mit dem anderen zusammen zeigt (ADR 0089).
   */
  readonly traegtBis?: number;
}

/**
 * EIN GULFHOF. First von-bis auf `zeile` (Einwegboden), danach faellt der
 * Walm bis (`fuss`, `traufe`) ab. Auf dem Walm rutscht man.
 */
export interface DachEintrag {
  readonly von: number; readonly bis: number; readonly zeile: number;
  readonly fuss: number; readonly traufe: number;
}

/** Eine volle Umdrehung in Sekunden. Vier Fluegel: alle 4 s kommt einer. */
export const MUEHLE_UMLAUF = 16;
export const FLUEGEL_ZAHL = 4;
/** Zwischen diesen Winkeln gegen die Waagerechte traegt ein Fluegel (Grad, oben positiv). */
export const FLUEGEL_TRAEGT = [-55, 42] as const;
/** Ab hier von der Nabe haelt der Fluegel - dort faengt im Bild das Windbrett an (Kacheln). */
export const FLUEGEL_AB = 1.55;
/**
 * Wo die Trittkante neben der Mitte der Rute liegt, in Kacheln. Die Muehle
 * dreht von vorn gesehen gegen den Uhrzeiger: Rechts steigt der Fluegel, oben
 * ist seine Vorderkante (das schmale Windbrett). Links sinkt er, und oben
 * liegt das breite Gatter. Beides am Bild `muehlenfluegel` gemessen.
 */
export const KANTE_VORN = 0.39;
export const KANTE_HINTEN = 1.05;

export interface Schraege {
  readonly id: string;
  readonly art: "fluegel" | "dach";
  readonly ax: number; readonly ay: number;
  readonly bx: number; readonly by: number;
}

/** Winkel des Fluegels `nr` zur Zeit t, in Grad, gegen den Uhrzeiger, 0 = rechts. */
export function fluegelWinkel(m: MuehlenEintrag, nr: number, t: number): number {
  const g = ((t + (m.versatz ?? 0)) / MUEHLE_UMLAUF + nr / FLUEGEL_ZAHL) * 360;
  return ((g % 360) + 360) % 360;
}

/**
 * Was zur Zeit t traegt: die Fluegel in ihrem Winkel, dazu jeder Walm. `zeiten`: je Muehle eine
 * eigene Zeit, wo eine Bremse sie anhaelt (logik/koop-stellen.ts, ADR 0089); sonst gilt t.
 */
export function schraegen(muehlen: readonly MuehlenEintrag[], daecher: readonly DachEintrag[],
                          t: number, zeiten?: ReadonlyArray<number | undefined>): Schraege[] {
  const aus: Schraege[] = [];
  for (const [mi, m] of muehlen.entries())
    for (let nr = 0; nr < FLUEGEL_ZAHL; nr++) {
      const w = fluegelWinkel(m, nr, zeiten?.[mi] ?? t), rechts = w < 90 || w > 270;
      // Hoehe ueber der Waagerechten, auf beiden Seiten gleich gezaehlt.
      const hoch = rechts ? (w > 270 ? w - 360 : w) : 180 - w;
      if (hoch < FLUEGEL_TRAEGT[0] || hoch > (m.traegtBis ?? FLUEGEL_TRAEGT[1])) continue;
      const r = hoch * Math.PI / 180, s = rechts ? 1 : -1;
      const dx = G.cos(r) * s, dy = -G.sin(r);
      // Senkrecht zur Rute, immer nach oben.
      const nx = -G.sin(r) * s, ny = -G.cos(r);
      const kante = k(rechts ? KANTE_VORN : KANTE_HINTEN);
      const ox = k(m.x) + nx * kante, oy = k(m.nabe) + ny * kante;
      aus.push({ id: `fluegel:${mi}:${nr}`, art: "fluegel",
        ax: ox + dx * k(FLUEGEL_AB), ay: oy + dy * k(FLUEGEL_AB),
        bx: ox + dx * k(m.laenge), by: oy + dy * k(m.laenge) });
    }
  for (const [i, d] of daecher.entries())
    aus.push({ id: `dach:${i}`, art: "dach",
      ax: k(d.bis), ay: k(d.zeile), bx: k(d.fuss), by: k(d.traufe) });
  return aus;
}

/** Wo auf der Linie liegt die Senkrechte durch x? Anteil 0 bis 1, sonst null. */
export function anteilBei(s: Schraege, x: number): number | null {
  const p = (x - s.ax) / (s.bx - s.ax);
  return p >= 0 && p <= 1 ? p : null;
}

export const punktAuf = (s: Schraege, p: number) =>
  ({ x: s.ax + (s.bx - s.ax) * p, y: s.ay + (s.by - s.ay) * p });

/** Neigung in Grad, wie ein Bild sie braucht: im Uhrzeiger, zwischen -90 und 90. */
export function neigung(s: Schraege): number {
  const [dx, dy] = s.bx >= s.ax ? [s.bx - s.ax, s.by - s.ay] : [s.ax - s.bx, s.ay - s.by];
  return G.atan2(dy, dx) * 180 / Math.PI;
}

/** So dicht ueber einem Dach bleibt der Wolf daran, statt abzuheben (px je Bild). */
export const DACH_HAFTET = 16;
/** Wie schnell man den Walm hinunterrutscht, waagerecht gemessen, und wie schnell es anzieht. */
export const RUTSCH_TEMPO = 360;
export const RUTSCH_ZUG = 900;

/**
 * WORAUF LANDET ER? Die Sohle lag eben noch ueber der Linie, jetzt liegt sie
 * darunter - so wird eine Schraege nur von oben betreten, auch wenn sie sich
 * ihm entgegenhebt. `haftet`: Er stand eben noch und ist nicht gesprungen;
 * dann nimmt ihn ein Dach auch, wenn er knapp darueber ist (vom First auf den
 * Walm).
 */
export function landetAuf(alt: readonly Schraege[], neu: readonly Schraege[],
                          vorher: { x: number; y: number }, jetzt: { x: number; y: number },
                          haftet: boolean): { id: string; p: number } | null {
  let best: { id: string; p: number; y: number } | null = null;
  for (const n of neu) {
    const p = anteilBei(n, jetzt.x);
    if (p === null) continue;
    const y = punktAuf(n, p).y;
    const luft = haftet && n.art === "dach" ? DACH_HAFTET : 0;
    if (jetzt.y < y - luft) continue;
    const a = alt.find((s) => s.id === n.id) ?? n;
    // Vorher vielleicht noch neben der Linie: dann zaehlt ihr naechstes Ende.
    const pa = Math.min(1, Math.max(0, (vorher.x - a.ax) / (a.bx - a.ax)));
    if (vorher.y > punktAuf(a, pa).y + 2) continue;
    if (!best || y < best.y) best = { id: n.id, p, y };
  }
  return best && { id: best.id, p: best.p };
}

