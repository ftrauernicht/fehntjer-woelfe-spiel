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

/**
 * DER EINKAUFSZETTEL (ADR 0039): In manchen Leveln verlangt das Tor bestimmte
 * Dinge statt einer Mindestzahl Baelle. Ohne Zettel sind beide Listen leer.
 */
export interface Zettel { readonly alle: readonly string[]; readonly fehlt: readonly string[] }
const KEIN_ZETTEL: Zettel = { alle: [], fehlt: [] };
const aufzaehlen = (w: readonly string[]) =>
  w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} und ${w.at(-1)}`;

/** Was dem Tor noch fehlt. Alles null und leer heisst: offen. */
export function torFehlt(gefuellt: number, getreten: number, g: Grenzen, z: Zettel = KEIN_ZETTEL):
    { punkte: number; baelle: number; zettel: readonly string[] } {
  return { punkte: Math.max(0, g.bronze - gefuellt),
           baelle: Math.max(0, g.torBaelle - getreten), zettel: z.fehlt };
}

/** Das Stadiontor oeffnet mit Bronze im Pokal UND genug weggetretenen Baellen. */
export function stadionOffen(gefuellt: number, getreten: number, g: Grenzen, z?: Zettel): boolean {
  const f = torFehlt(gefuellt, getreten, g, z);
  return f.punkte === 0 && f.baelle === 0 && !f.zettel.length;
}

const baelle = (n: number) => `${n} ${n === 1 ? "Ball" : "Bälle"}`;
const punkte = (n: number) => `${n} ${n === 1 ? "Punkt" : "Punkte"}`;

/** Eine Zeile fuer die Einblendung oben links. */
export function torText(gefuellt: number, getreten: number, g: Grenzen, z?: Zettel): string {
  const f = torFehlt(gefuellt, getreten, g, z);
  return "Tor" + (!f.baelle && !f.punkte && !f.zettel.length ? " offen" : ": noch "
    + [...f.zettel, f.baelle ? `${baelle(f.baelle)} treten` : "", f.punkte ? `${punkte(f.punkte)} bis Bronze` : ""]
      .filter(Boolean).join(", "));
}

/** Was auf dem Tuch ueber dem Tor steht - zwei kurze Zeilen, von weitem lesbar. */
export function torTafel(gefuellt: number, getreten: number, g: Grenzen, z?: Zettel): string {
  const f = torFehlt(gefuellt, getreten, g, z);
  // Kurz, weil die hochgeschwenkte Schranke das linke Drittel verdeckt.
  if (!f.baelle && !f.punkte && !f.zettel.length) return "Herein!";
  return [f.zettel.length ? `${f.zettel.length === 1 ? f.zettel[0] : `${f.zettel.length} Sachen`} fehl${f.zettel.length === 1 ? "t" : "en"}` : "", f.baelle ? `noch ${baelle(f.baelle)}` : "", f.punkte ? `noch ${punkte(f.punkte)}` : ""]
    .filter(Boolean).join("\n");
}

/**
 * WAS DER SPIELER GERADE WISSEN MUSS - oder null.
 *
 * Der Auftrag steht am Anfang da, nicht erst am Tor: Dort sind die Baelle
 * vorbei. Am Tor steht, was fehlt, und wie es weitergeht. Dazwischen
 * schweigt der Hinweis - die Liste oben links sagt den Stand die ganze Zeit.
 * Ob der Auftrag gerade zu sehen sein soll, entscheidet die Szene (`auftrag`):
 * am Anfang, solange der Wolf am Start steht, und auf Taste I.
 */
/** Unter dem Auftrag: wie man ihn wiederfindet - mit Tasten oder mit den Touch-Knoepfen. */
const NOCHMAL = "\n\n(Taste I zeigt das nochmal.)", NOCHMAL_TOUCH = "\n\n(Der ?-Knopf zeigt das nochmal.)";
/** Am geschlossenen Tor: wie man neu anfaengt - mit der Taste R oder dem ↻-Knopf oben rechts. */
const neuerAnlauf = (touch?: boolean): string =>
  `\nGeh zurück - oder ${touch ? "tipp auf ↻" : "drück R"} für einen neuen Anlauf.`;

export function torHinweis(l: { auftrag: boolean; titel?: string; tipp?: string; touch?: boolean; zuZweit?: boolean; gefuellt: number; getreten: number;
                                kachelnBisTor: number; seitOffen: number | null;
                                zettel?: Zettel; zebra?: boolean; vergessen?: string | null }, g: Grenzen): string | null {
  const z = l.zettel ?? KEIN_ZETTEL;
  if (l.zebra) return "Warte am Zebrastreifen,\ndann halten die Autos für dich an.";
  if (stadionOffen(l.gefuellt, l.getreten, g, z))
    return l.seitOffen !== null && l.seitOffen < W.TOR_OFFEN_MELDUNG
      ? "Das Stadiontor ist offen!" : null;
  if (l.kachelnBisTor < W.TOR_HINWEIS_AB) {
    const f = torFehlt(l.gefuellt, l.getreten, g, z);
    if (z.fehlt.length)
      return `Das Stadiontor ist noch zu.\nEs fehlt: ${aufzaehlen(z.fehlt)}${f.punkte ? ` und ${punkte(f.punkte)} bis Bronze` : ""}.`
        + neuerAnlauf(l.touch);
    const tritt = `ritt noch ${baelle(f.baelle)} weg`, hol = `ol noch ${punkte(f.punkte)} bis Bronze`;
    return "Das Stadiontor ist noch zu.\n"
      + (f.baelle ? `T${tritt}${f.punkte ? ` und h${hol}` : ""}.` : `H${hol}.`)
      + neuerAnlauf(l.touch);
  }
  if (l.vergessen) return `Hast du ${l.vergessen} vergessen?\nEin Stück zurück liegt noch etwas vom Einkaufszettel.`;
  // Der Name obenan: Ohne ihn hielt ein Kind Level 2 fuer Level 1, bis die Muehle kam.
  const kopf = l.titel ? `${l.titel}\n\n` : "";
  // Zu zweit tritt jeder mit seiner Taste (ADR 0049); Touch hat nur Spieler 1.
  const nochmal = l.touch ? NOCHMAL_TOUCH : NOCHMAL, tritt = l.touch ? "mit dem Ball-Knopf" : l.zuZweit ? "(Taste F oder L)" : "(Taste X)";
  // Was neu ist, steht unter dem Auftrag (Rueckmeldung 23.12.2026: Schilder und Auftrag versteht man).
  const neu = l.tipp ? `\n\n${l.tipp}` : "";
  if (l.auftrag && z.alle.length)
    return kopf + `Nach dem Spiel gibt es Tee!\nBring ${aufzaehlen(z.alle)} mit\nund fülle den Pokal bis Bronze (${punkte(g.bronze)}).` + neu + nochmal;
  if (l.auftrag)
    return kopf + "So kommst du ins Stadion:\n"
      + `Tritt mindestens ${baelle(g.torBaelle)} weg ${tritt}\n`
      + `und fülle den Pokal bis Bronze (${punkte(g.bronze)}).` + neu + nochmal;
  return null;
}
