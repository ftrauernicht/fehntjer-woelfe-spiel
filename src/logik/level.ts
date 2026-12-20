/**
 * WAS EIN LEVEL IST (ADR 0033) - das Format, gegen das jede Leveldatei steht.
 *
 * Ein Level ist eine Datei `level-<name>.ts`, die diese Tabellen exportiert,
 * und eine Zeile in `level-liste.ts`. Mehr nicht: Szene, Auflage-Regel,
 * Lerner, Bericht und Debug-Menue nehmen alles daraus. Ob die Daten in sich
 * stimmen, prueft `npm run level:pruefen`.
 */
import type { LevelDaten } from "./auflage.ts";

/** Ab wie vielen Punkten der Pokal welches Metall hat, und was das Tor will. */
export interface Grenzen {
  readonly bronze: number; readonly silber: number; readonly gold: number;
  /** So viele weggetretene Baelle verlangt das Stadiontor neben Bronze (ADR 0032); 0, wenn es einen Zettel gibt (ADR 0039). */
  readonly torBaelle: number;
}

/** x, Standzeile, Revier von/bis - alles in Kacheln. */
export type GegnerEintrag = readonly [x: number, zeile: number, von: number, bis: number];

export interface Level extends LevelDaten {
  readonly LEVEL_BREITE: number;
  readonly FUECHSE: ReadonlyArray<GegnerEintrag>;
  readonly KEILER: ReadonlyArray<GegnerEintrag>;
  readonly GRENZEN: Grenzen;
}
