/**
 * WANN DER LEVELMAKER AUFGEHT (ADR 0094, Stufe 2) - ohne Phaser und klein, weil das
 * Hauptmenue es fuer seine Kachel braucht. Der Levelmaker selbst (logik/levelmaker.ts)
 * wird erst geladen, wenn ein Kind ihn oeffnet.
 */
export interface Freischaltung {
  readonly frei: boolean;
  /** So viele Level der Saison fehlen noch (0, wenn frei). */
  readonly fehlen: number;
}

/**
 * FREI, wenn jedes Level der Saison einmal geschafft ist - einmal frei, immer frei
 * (`gemerkt`), auch wenn spaeter neue Level dazukommen. Oder Eltern schalten ihn frueher frei.
 */
export function freischaltung(geschafft: Iterable<string>, liste: readonly string[], gemerkt: boolean, eltern: boolean): Freischaltung {
  const g = new Set(geschafft);
  const fehlen = liste.filter((n) => !g.has(n)).length;
  return gemerkt || eltern || fehlen === 0 ? { frei: true, fehlen: 0 } : { frei: false, fehlen };
}

/** "Noch 3 Level" auf der Kachel. */
export const nochText = (fehlen: number): string => `Noch ${fehlen} Level`;
