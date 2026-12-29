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
/**
 * Unter dem Auftrag ("Aufgabe"): wie man ihn wiederfindet - mit der Taste I
 * oder dem ?-Knopf. Am Gamepad gibt es dafuer keinen Knopf, darum steht dort nichts.
 */
const NOCHMAL = "\n\nTaste I zeigt das wieder.", NOCHMAL_TOUCH = "\n\nDer ?-Knopf zeigt das wieder.";
/**
 * Am geschlossenen Tor: wie man neu anfaengt - mit der Taste R, dem ↻-Knopf oben
 * rechts oder am Gamepad ueber die Pause (Start, dann "Nochmal", ADR 0069).
 * Der Nachsatz ist der des Betreibers, mit seinem Bindestrich: Neu anfangen
 * kostet die Punkte dieses Laufs.
 */
const neuerAnlauf = (art: "tasten" | "touch" | "pad"): string =>
  `\nGeh zurück oder ${art === "touch" ? "tipp auf ↻ und fang neu an" : art === "pad" ? "fang in der Pause neu an" : "fang mit R neu an"}`
  + " - dann verlierst du aber auch alle Punkte!";

/**
 * DER STAND HINTER EINER ZEILE DES AUFTRAGS: ein Haken, wenn es reicht, sonst
 * was noch fehlt - aber erst, wenn schon etwas geschafft ist. Am Anfang sagt
 * "noch 8 Bälle" nichts, was die Zeile davor nicht sagt. Mit I oder ? mitten
 * im Level stand sonst derselbe Auftrag da, auch wenn alle Baelle schon
 * weggetreten waren (Testrunde 2).
 */
const stand = (rest: number, angefangen: boolean, wort: (n: number) => string): string =>
  !rest ? "  ✓" : angefangen ? `  Noch ${wort(rest)}.` : "";

/**
 * `touch`: ?, ↻ und ☰ stehen da. `ohneSteuer`: aber die Steuerknoepfe nicht
 * ("Knöpfe: Aus", spiel/touch-knoepfe.ts) - dann nennt der Auftrag keinen
 * Ball-Knopf, den es nicht gibt. `pad`: Gespielt wird mit dem Gamepad
 * (spiel/eingabeart.ts). Alles aendert nur den Text, nie das Spiel.
 */
export function torHinweis(l: { auftrag: boolean; titel?: string; tipp?: string; touch?: boolean; ohneSteuer?: boolean; pad?: boolean; zuZweit?: boolean;
                                gefuellt: number; getreten: number; kachelnBisTor: number; seitOffen: number | null;
                                zettel?: Zettel; zebra?: boolean; vergessen?: string | null }, g: Grenzen): string | null {
  const art = l.touch ? "touch" : l.pad ? "pad" : "tasten";
  const z = l.zettel ?? KEIN_ZETTEL;
  if (l.zebra) return "Warte am Zebrastreifen,\ndann halten die Autos für dich an.";
  if (stadionOffen(l.gefuellt, l.getreten, g, z))
    return l.seitOffen !== null && l.seitOffen < W.TOR_OFFEN_MELDUNG
      ? "Das Stadiontor ist offen!" : null;
  if (l.kachelnBisTor < W.TOR_HINWEIS_AB) {
    const f = torFehlt(l.gefuellt, l.getreten, g, z);
    if (z.fehlt.length)
      return `Das Stadiontor ist noch zu.\nDu brauchst noch ${aufzaehlen(z.fehlt)}${f.punkte ? ` und ${punkte(f.punkte)} bis Bronze` : ""}.`
        + neuerAnlauf(art);
    const tritt = `ritt noch ${baelle(f.baelle)} weg`, hol = `ol noch ${punkte(f.punkte)} bis Bronze`;
    return "Das Stadiontor ist noch zu.\n"
      + (f.baelle ? `T${tritt}${f.punkte ? ` und h${hol}` : ""}.` : `H${hol}.`)
      + neuerAnlauf(art);
  }
  if (l.vergessen) return `Hast du ${l.vergessen} vergessen?\nLauf ein Stück zurück!`;
  // Der Name obenan: Ohne ihn hielt ein Kind Level 2 fuer Level 1, bis die Muehle kam.
  const kopf = l.titel ? `${l.titel}\n\n` : "";
  // Zu zweit tritt jeder mit seiner Taste (ADR 0049); Touch hat nur Spieler 1. Allein treten
  // X und K (spiel/eingabe-quellen.ts, BELEGUNG_ALLEIN) - genannt wie in der Hilfe.
  const nochmal = art === "touch" ? NOCHMAL_TOUCH : art === "pad" ? "" : NOCHMAL;
  const tritt = art === "touch" ? (l.ohneSteuer ? "" : " mit dem Ball-Knopf") : art === "pad" ? " mit dem linken oder rechten Knopf"
    : l.zuZweit ? " mit F oder L" : " mit X oder K";
  // Was neu ist, steht unter dem Auftrag (Rueckmeldung 23.12.2026: Schilder und Auftrag versteht man).
  const neu = l.tipp ? `\n\n${l.tipp}` : "";
  // Zwei kurze Zeilen; wie viele Punkte Bronze sind, zeigt der Pokal oben (ADR 0067).
  if (!l.auftrag) return null;
  const f = torFehlt(l.gefuellt, l.getreten, g, z), angefangen = l.gefuellt > 0 || l.getreten > 0 || z.fehlt.length < z.alle.length;
  const pokal = `Füll den Pokal bis Bronze.${stand(f.punkte, angefangen, punkte)}`;
  if (z.alle.length)
    return kopf + `Bring ${aufzaehlen(z.alle)} mit.${stand(z.fehlt.length, angefangen, () => aufzaehlen(z.fehlt))}\n${pokal}` + neu + nochmal;
  return kopf + `Tritt ${baelle(g.torBaelle)}${tritt} weg.${stand(f.baelle, angefangen, baelle)}\n${pokal}` + neu + nochmal;
}
