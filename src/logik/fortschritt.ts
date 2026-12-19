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

/** Was dem Tor noch fehlt. Beide null heisst: offen. */
export function torFehlt(gefuellt: number, getreten: number): { punkte: number; baelle: number } {
  return { punkte: Math.max(0, W.TOR_BRAUCHT - gefuellt),
           baelle: Math.max(0, W.TOR_BAELLE - getreten) };
}

/** Das Stadiontor oeffnet mit Bronze im Pokal UND genug weggetretenen Baellen. */
export function stadionOffen(gefuellt: number, getreten: number): boolean {
  const f = torFehlt(gefuellt, getreten);
  return f.punkte === 0 && f.baelle === 0;
}

const baelle = (n: number) => `${n} ${n === 1 ? "Ball" : "Bälle"}`;
const punkte = (n: number) => `${n} ${n === 1 ? "Punkt" : "Punkte"}`;

/** Eine Zeile fuer die Einblendung oben links. */
export function torText(gefuellt: number, getreten: number): string {
  const f = torFehlt(gefuellt, getreten);
  return "Tor" + (!f.baelle && !f.punkte ? " offen" : ": noch "
    + [f.baelle ? `${baelle(f.baelle)} treten` : "", f.punkte ? `${punkte(f.punkte)} bis Bronze` : ""]
      .filter(Boolean).join(", "));
}

/** Was auf dem Tuch ueber dem Tor steht - zwei kurze Zeilen, von weitem lesbar. */
export function torTafel(gefuellt: number, getreten: number): string {
  const f = torFehlt(gefuellt, getreten);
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
                                kachelnBisTor: number; seitOffen: number | null }): string | null {
  if (stadionOffen(l.gefuellt, l.getreten))
    return l.seitOffen !== null && l.seitOffen < W.TOR_OFFEN_MELDUNG
      ? "Das Stadiontor ist offen!" : null;
  if (l.kachelnBisTor < W.TOR_HINWEIS_AB) {
    const f = torFehlt(l.gefuellt, l.getreten);
    const tritt = `ritt noch ${baelle(f.baelle)} weg`, hol = `ol noch ${punkte(f.punkte)} bis Bronze`;
    return "Das Stadiontor ist noch zu.\n"
      + (f.baelle ? `T${tritt}${f.punkte ? ` und h${hol}` : ""}.` : `H${hol}.`)
      + "\nGeh zurück - oder drück R für einen neuen Anlauf.";
  }
  if (l.uhr < W.AUFTRAG_DAUER)
    return "So kommst du ins Stadion:\n"
      + `Tritt mindestens ${baelle(W.TOR_BAELLE)} weg (Taste X)\n`
      + `und fülle den Pokal bis Bronze (${punkte(W.TOR_BRAUCHT)}).`;
  return null;
}
