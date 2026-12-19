/**
 * DER POKAL FUELLT SICH - ohne Phaser, ohne Zeichnen.
 *
 * Es gibt nur noch EINE Waehrung ([ADR 0018](../../decisions/0018-baelle-sind-hindernisse.md)):
 * Jeder weggetretene Ball fuellt den Pokal des Levels. Welches Metall man
 * mitnimmt, entscheidet sich an drei Marken.
 */
import type { Grenzen } from "./level.ts";
import * as W from "./werte.js";

export type Pokalart = "bronze" | "silber" | "gold";

/** Was im Pokal steht - oder null, wenn noch nicht einmal Bronze. */
export function metall(gefuellt: number, g: Grenzen): Pokalart | null {
  if (gefuellt >= g.gold) return "gold";
  if (gefuellt >= g.silber) return "silber";
  if (gefuellt >= g.bronze) return "bronze";
  return null;
}

/** Was fuer den naechsten Rang noch fehlt - oder null, wenn Gold steht. */
export function bisZumNaechsten(gefuellt: number, g: Grenzen): { rang: Pokalart; fehlt: number } | null {
  if (gefuellt < g.bronze) return { rang: "bronze", fehlt: g.bronze - gefuellt };
  if (gefuellt < g.silber) return { rang: "silber", fehlt: g.silber - gefuellt };
  if (gefuellt < g.gold) return { rang: "gold", fehlt: g.gold - gefuellt };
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
export function fuellstand(gefuellt: number, g: Grenzen): number {
  const marken = [0, g.bronze, g.silber, g.gold];
  for (let i = 1; i < marken.length; i++) {
    if (gefuellt < marken[i]!) {
      const anteil = (gefuellt - marken[i - 1]!) / (marken[i]! - marken[i - 1]!);
      return ((i - 1) + anteil) / 3;
    }
  }
  return 1;
}

/** Was dem Tor noch fehlt. Beide null heisst: offen. */
export function torFehlt(gefuellt: number, getreten: number, g: Grenzen): { punkte: number; baelle: number } {
  return { punkte: Math.max(0, g.bronze - gefuellt),
           baelle: Math.max(0, g.torBaelle - getreten) };
}

/** Das Stadiontor oeffnet mit Bronze im Pokal UND genug weggetretenen Baellen. */
export function stadionOffen(gefuellt: number, getreten: number, g: Grenzen): boolean {
  const f = torFehlt(gefuellt, getreten, g);
  return f.punkte === 0 && f.baelle === 0;
}

const baelle = (n: number) => `${n} ${n === 1 ? "Ball" : "Bälle"}`;
const punkte = (n: number) => `${n} ${n === 1 ? "Punkt" : "Punkte"}`;

/** Eine Zeile fuer die Einblendung oben links. */
export function torText(gefuellt: number, getreten: number, g: Grenzen): string {
  const f = torFehlt(gefuellt, getreten, g);
  return "Tor" + (!f.baelle && !f.punkte ? " offen" : ": noch "
    + [f.baelle ? `${baelle(f.baelle)} treten` : "", f.punkte ? `${punkte(f.punkte)} bis Bronze` : ""]
      .filter(Boolean).join(", "));
}

/** Was auf dem Tuch ueber dem Tor steht - zwei kurze Zeilen, von weitem lesbar. */
export function torTafel(gefuellt: number, getreten: number, g: Grenzen): string {
  const f = torFehlt(gefuellt, getreten, g);
  // Kurz, weil die hochgeschwenkte Schranke das linke Drittel verdeckt.
  if (!f.baelle && !f.punkte) return "Herein!";
  return [f.baelle ? `noch ${baelle(f.baelle)}` : "", f.punkte ? `noch ${punkte(f.punkte)}` : ""]
    .filter(Boolean).join("\n");
}

/**
 * WAS DER SPIELER GERADE WISSEN MUSS - oder null.
 *
 * Der Auftrag steht am Anfang da, nicht erst am Tor: Dort sind die Baelle
 * vorbei. Am Tor steht, was fehlt, und wie es weitergeht. Dazwischen
 * schweigt der Hinweis - die Liste oben links sagt den Stand die ganze Zeit.
 */
export function torHinweis(l: { uhr: number; gefuellt: number; getreten: number;
                                kachelnBisTor: number; seitOffen: number | null }, g: Grenzen): string | null {
  if (stadionOffen(l.gefuellt, l.getreten, g))
    return l.seitOffen !== null && l.seitOffen < W.TOR_OFFEN_MELDUNG
      ? "Das Stadiontor ist offen!" : null;
  if (l.kachelnBisTor < W.TOR_HINWEIS_AB) {
    const f = torFehlt(l.gefuellt, l.getreten, g);
    const tritt = `ritt noch ${baelle(f.baelle)} weg`, hol = `ol noch ${punkte(f.punkte)} bis Bronze`;
    return "Das Stadiontor ist noch zu.\n"
      + (f.baelle ? `T${tritt}${f.punkte ? ` und h${hol}` : ""}.` : `H${hol}.`)
      + "\nGeh zurück - oder drück R für einen neuen Anlauf.";
  }
  if (l.uhr < W.AUFTRAG_DAUER)
    return "So kommst du ins Stadion:\n"
      + `Tritt mindestens ${baelle(g.torBaelle)} weg (Taste X)\n`
      + `und fülle den Pokal bis Bronze (${punkte(g.bronze)}).`;
  return null;
}
