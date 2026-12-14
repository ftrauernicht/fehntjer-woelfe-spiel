/**
 * DER POKAL FUELLT SICH - ohne Phaser, ohne Zeichnen.
 *
 * Es gibt nur noch EINE Waehrung ([ADR 0018](../../decisions/0018-baelle-sind-hindernisse.md)):
 * Jeder weggetretene Ball fuellt den Pokal des Levels. Welches Metall man
 * mitnimmt, entscheidet sich an drei Marken.
 */
import * as W from "./werte.js";

export type Pokalart = "bronze" | "silber" | "gold";

/** Was im Pokal steht - oder null, wenn noch nicht einmal Bronze. */
export function metall(gefuellt: number): Pokalart | null {
  if (gefuellt >= W.POKAL_GOLD) return "gold";
  if (gefuellt >= W.POKAL_SILBER) return "silber";
  if (gefuellt >= W.POKAL_BRONZE) return "bronze";
  return null;
}

/** Was fuer den naechsten Rang noch fehlt - oder null, wenn Gold steht. */
export function bisZumNaechsten(gefuellt: number): { rang: Pokalart; fehlt: number } | null {
  if (gefuellt < W.POKAL_BRONZE) return { rang: "bronze", fehlt: W.POKAL_BRONZE - gefuellt };
  if (gefuellt < W.POKAL_SILBER) return { rang: "silber", fehlt: W.POKAL_SILBER - gefuellt };
  if (gefuellt < W.POKAL_GOLD) return { rang: "gold", fehlt: W.POKAL_GOLD - gefuellt };
  return null;
}

/**
 * Wie voll der Pokal gezeichnet wird, 0 bis 1.
 *
 * Nicht linear ueber die ganze Strecke, sondern in drei gleich hohen
 * Dritteln zwischen den Marken: So ist jeder Rang gleich weit entfernt,
 * auch wenn die Zahlen ungleich sind. Sonst saehe der Weg von Silber zu
 * Gold kuerzer aus, als er ist.
 */
export function fuellstand(gefuellt: number): number {
  const marken = [0, W.POKAL_BRONZE, W.POKAL_SILBER, W.POKAL_GOLD];
  for (let i = 1; i < marken.length; i++) {
    if (gefuellt < marken[i]!) {
      const anteil = (gefuellt - marken[i - 1]!) / (marken[i]! - marken[i - 1]!);
      return ((i - 1) + anteil) / 3;
    }
  }
  return 1;
}

/** Das Stadiontor oeffnet, sobald wenigstens Bronze im Pokal steht. */
export function stadionOffen(gefuellt: number): boolean {
  return gefuellt >= W.TOR_BRAUCHT;
}

export function torText(gefuellt: number): string {
  if (stadionOffen(gefuellt)) return "Tor offen";
  const fehlt = W.TOR_BRAUCHT - gefuellt;
  return `Tor: noch ${fehlt} ${fehlt === 1 ? "Ball" : "Baelle"}`;
}
