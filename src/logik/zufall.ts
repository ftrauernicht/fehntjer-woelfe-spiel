/**
 * ZUFALL MIT STARTWERT.
 *
 * `Math.random()` entschied im Spiel, ob ein Fuchs flach schiesst oder
 * flankt, wohin verlorene Baelle fliegen und wie der eigene Schuss streut.
 * Solange der Bot unverwundbar war, aenderte das an seinem Weg nichts. Sobald
 * er getroffen werden kann, war jeder Lauf ein anderer Lauf - und jede
 * Aussage ueber eine Gegnerstelle Rauschen.
 *
 * Darum zieht das Spiel seinen Zufall aus EINER Quelle mit Startwert. Beim
 * Spielen ist der Startwert beliebig; eine Messung legt ihn fest, und dann
 * ist derselbe Lauf wirklich derselbe Lauf.
 *
 * Verfahren: mulberry32 - 32 Bit Zustand, schnell, fuer Spielzufall gut
 * genug. Kein Kryptozufall, und das muss er auch nicht sein.
 */
export interface Zufall {
  /** Gleichverteilt in [0, 1) - Ersatz fuer Math.random(). */
  (): number;
  /** Der innere Zustand, um ihn in einem Spielstand mitzusichern. */
  zustand(): number;
  /** Den inneren Zustand wiederherstellen. */
  setzen(z: number): void;
}

export function zufallAus(startwert: number): Zufall {
  let a = startwert >>> 0;
  const z = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Zufall;
  z.zustand = () => a;
  z.setzen = (neu: number) => { a = neu >>> 0; };
  return z;
}

/** Ein beliebiger Startwert fuers freie Spiel. */
export function freierStartwert(): number {
  return (Math.random() * 4294967296) >>> 0;
}
