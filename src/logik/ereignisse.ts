/**
 * GRUENDE STATT ZAHLEN - das Ereignisbuch eines Laufs, ohne Phaser.
 *
 * Ein Durchlauf meldete bisher nur, WIE WEIT er kam. Ein Tod durch einen
 * Fuchs bei 150 war damit dasselbe wie ein Sturz ins Wasser bei 150, und
 * aus beidem liess sich nichts lernen. Jetzt schreibt die Szene mit, was
 * passiert ist und warum - und zwar an der Stelle, an der sie es ohnehin
 * weiss (`treffer()`, die Sturzerkennung, der Tritt). Geraten wird von
 * aussen nichts.
 *
 * Die Form ist festgelegt in probe/archiv-schema.md, Abschnitt 2. Wer hier
 * einen Grund ergaenzt, ergaenzt ihn dort auch - Lerner, Bericht und
 * Lernkarte lesen dieselbe Liste.
 *
 * Hier steht nur, was ohne Spielwelt geht: die Typen, das Buch selbst, und
 * die Entscheidung, welcher Grund aus einer Lage folgt. Die Lage misst die
 * Szene ([ADR 0006](../../decisions/0006-phaser-statt-eigenbau.md)).
 */
import * as W from "./werte.js";
import { imWasser, type Spanne } from "./welt.js";

export type TodGrund = "wasser" | "loch" | "gegner" | "auto" | "unbekannt";
export type TrefferGrund = "fuchs" | "keiler" | "ball-flach" | "ball-flanke" | "kugel" | "kugel-stoss" | "unbekannt";
export type SteckGrund = "wand" | "decke" | "kante" | "unbekannt";
export type FortschrittGrund =
  "rettung" | "ball-getreten" | "ball-verloren" | "pokal" | "zettel" | "ziel";

/** Was passiert ist - Art und Grund gehoeren zusammen, nicht jeder Grund zu jeder Art. */
export type Was =
  | { art: "tod"; grund: TodGrund }
  | { art: "treffer"; grund: TrefferGrund }
  | { art: "steckt"; grund: SteckGrund }
  | { art: "fortschritt"; grund: FortschrittGrund };

/** Ein Eintrag im Buch. x, y in Kacheln (Fuesse des Wolfs), bild ab Laufbeginn. */
export type Ereignis = { bild: number; x: number; y: number } & Was;

/**
 * Mehr behaelt das Buch nicht. Ein Lauf hat Dutzende Eintraege; das freie
 * Spiel kann aber stundenlang laufen, und ein Buch, das nie geleert wird,
 * darf den Speicher nicht langsam auffuellen. Dieselbe Grenze wie im Archiv.
 */
export const BUCH_HOECHSTENS = 5000;

export class Ereignisbuch {
  private eintraege: Ereignis[] = [];
  /**
   * Das wievielte Bild seit Laufbeginn gerade gerechnet wird. Die Szene
   * zaehlt es VOR der Physik hoch - sonst bekaemen Ereignisse aus den
   * Ueberlappungen (Treffer, dritte Karte) eine andere Bildnummer als
   * die aus update() im selben Bild.
   */
  bild = 0;

  takt(): void { this.bild++; }

  leeren(): void { this.eintraege = []; this.bild = 0; }

  eintragen(was: Was, xPunkte: number, yPunkte: number): Ereignis {
    const e = { bild: this.bild, x: kachel(xPunkte), y: kachel(yPunkte), ...was } as Ereignis;
    this.eintraege.push(e);
    if (this.eintraege.length > BUCH_HOECHSTENS) this.eintraege.shift();
    return e;
  }

  /** Eine Abschrift - wer sie veraendert, veraendert nicht das Buch. */
  liste(): Ereignis[] { return this.eintraege.map((e) => ({ ...e })); }

  /** Das letzte Ereignis dieser Art, oder null. */
  letztes(art: Ereignis["art"]): Ereignis | null {
    for (let i = this.eintraege.length - 1; i >= 0; i--)
      if (this.eintraege[i]!.art === art) return { ...this.eintraege[i]! };
    return null;
  }
}

function kachel(punkte: number): number { return +(punkte / W.KACHEL).toFixed(2); }

// --- Tod -------------------------------------------------------------------

/**
 * Wenige Punkte Spiel fuer "am unteren Levelrand". Der Wolf prallt dort an
 * der Weltgrenze ab und steht mit der Sohle GENAU auf ihr - ein Vergleich
 * auf Gleichheit wuerde an der letzten Gleitkommastelle scheitern.
 */
const LOCH_SPIEL = 2;

/**
 * Ist der Wolf gestuerzt - und wohin?
 *
 * WASSER zuerst und mit genau der Abfrage, die schon vorher galt: An ihrem
 * Verhalten aendert sich nichts. LOCH ist der Fall, den das Level heute
 * nicht hat, weil jede Luecke ein Kanal ist. Faellt der Wolf trotzdem
 * einmal irgendwo durch, landet er auf der Weltgrenze (setCollideWorldBounds)
 * und stuende dort fuer immer - ohne diese Abfrage kein Tod, sondern ein
 * stilles Festsitzen, das als "steckt" gezaehlt wuerde.
 */
export function sturzGrund(
  fussX: number, fussY: number, kanaele: Spanne[], wasserY: number,
  levelUnterkante: number,
): "wasser" | "loch" | null {
  if (imWasser(fussX, fussY, kanaele, wasserY)) return "wasser";
  if (fussY >= levelUnterkante - LOCH_SPIEL) return "loch";
  return null;
}

// --- Treffer ---------------------------------------------------------------

/** Koerperkontakt: wer war es? Die Art steht am Gegner (`getData("art")`). */
export function beruehrGrund(art: unknown): TrefferGrund {
  if (art === "keiler") return "keiler";
  if (art === "fuchs") return "fuchs";
  return "unbekannt";
}

/**
 * Ein Gegnerball: flach oder Flanke?
 *
 * Der Fuchs markiert die Flanke selbst (`getData("flanke")`). Der WURF des
 * Keilers traegt die Marke nicht, ist aber dieselbe Sorte Ball: gezielt,
 * durch die Luft, auf den Rumpf - und die Antwort ist dieselbe (unterlaufen
 * oder volleyen, ADR 0021/0023), nicht das Wegtreten eines Rollers. Darum
 * zaehlt er als Flanke. Die Herkunft steht am Ball (`getData("vater")`).
 */
export function ballGrund(flanke: unknown, vaterArt: unknown): TrefferGrund {
  return flanke === true || vaterArt === "keiler" ? "ball-flanke" : "ball-flach";
}

// --- Steckt ----------------------------------------------------------------

/**
 * WIE LANGE OHNE FORTSCHRITT, BIS ES "STECKT" HEISST.
 *
 * Drei Sekunden, wie im Durchlauf (`botLaufKern`), und das mit Absicht:
 * Ein Lauf, der dort mit "steckt" endet, soll hier denselben Augenblick
 * meinen - sonst endet ein Lauf, bevor sein Grund im Buch steht.
 *
 * Kuerzer waere falsch: Vor einer Stufe laeuft man kurz an die Wand, bevor
 * man springt, und vor der Klappbruecke wartet man, bis sie liegt - die
 * steht 2 s offen und schwenkt 1,2 s. Wer das in unter drei Sekunden
 * erledigt, steckt nicht, er wartet. Laenger braucht es nicht: Auf diesem
 * Level gibt es nichts, wogegen man laenger als drei Sekunden drueckt und
 * danach doch weiterkommt.
 */
export const STECKT_NACH = 3;
/**
 * So weit darf er sich bewegen, ohne dass es als Fortschritt zaehlt
 * (Kacheln). Ein Bild-zu-Bild-Vergleich wie im Durchlauf genuegt hier
 * nicht: Wer gegen eine Wand springt, zittert an ihr ein paar Punkte hin
 * und her, und jeder Zitterer wuerde die Uhr zuruecksetzen.
 */
export const STECKT_SPIELRAUM = 0.25;
/**
 * Wer etwas drueckt, nicht weiterkommt und an nichts ansteht, steckt auch
 * - nur weiss das Spiel nicht, warum. Das wird gemeldet, aber eine halbe
 * Sekunde spaeter: Vielleicht liegt er im naechsten Bild an der Wand an,
 * und dann gibt es doch einen Grund.
 */
export const STECKT_NACHFRIST = 0.5;

/** Was die Szene um den Wolf herum misst. Laengen in Spielpunkten. */
export type SteckLage = {
  /** In Lauf- (oder Blick-)richtung liegt er an etwas an. */
  blockiertVorn: boolean;
  /**
   * Luft zwischen der Sohle und der Unterkante dessen, woran er anliegt.
   * 0 oder weniger: es reicht bis zum Boden (Stufe, Wand). null: nichts
   * gefunden (Weltrand, Schranke ohne Koerper in Reichweite).
   */
  luftUnterHindernis: number | null;
  /** Wie hoch der Wolf geduckt ist. */
  hockHoehe: number;
  geduckt: boolean;
  platzZumAufstehen: boolean;
  /** Vor ihm ist nichts, worauf er treten koennte - Wasser oder Tiefe. */
  abgrundVorn: boolean;
};

/**
 * Warum kommt er nicht weiter?
 *
 * WAND und DECKE unterscheidet nicht, OB er anliegt - das tut er in beiden
 * Faellen seitlich -, sondern WORAN: Haengt das Hindernis so hoch, dass ein
 * Geduckter darunter durchpasst, ist es eine Decke, und die Antwort heisst
 * ducken. Reicht es bis zum Boden, ist es eine Wand, und die Antwort heisst
 * springen. Genau diese Unterscheidung braucht der Lerner fuer seine
 * Bausteine.
 */
export function steckGrund(l: SteckLage): SteckGrund {
  if (l.blockiertVorn)
    return l.luftUnterHindernis !== null && l.luftUnterHindernis >= l.hockHoehe
      ? "decke" : "wand";
  if (l.geduckt && !l.platzZumAufstehen) return "decke";
  if (l.abgrundVorn) return "kante";
  return "unbekannt";
}

/**
 * Bemerkt, dass der Wolf feststeckt - einmal je Festsitzen, nicht jedes Bild.
 *
 * Die Uhr laeuft, solange er innerhalb von STECKT_SPIELRAUM bleibt; sie
 * steht still und wird zurueckgesetzt, sobald er sich weiter bewegt oder
 * nicht zaehlen soll (raus, am Ziel).
 */
export class Steckwaechter {
  private ankerX: number | null = null;
  private seit = 0;
  private gemeldet = false;

  zuruecksetzen(): void { this.ankerX = null; this.seit = 0; this.gemeldet = false; }

  /** Ein Bild. true heisst: Die Haltezeit ist um und noch nichts gemeldet. */
  schritt(dt: number, xKachel: number, zaehlt: boolean): boolean {
    if (!zaehlt) { this.zuruecksetzen(); return false; }
    if (this.ankerX === null || Math.abs(xKachel - this.ankerX) > STECKT_SPIELRAUM) {
      this.ankerX = xKachel; this.seit = 0; this.gemeldet = false;
      return false;
    }
    this.seit += dt;
    return !this.gemeldet && this.seit >= STECKT_NACH;
  }

  /**
   * Soll dieser Grund jetzt ins Buch? Gibt ihn zurueck, wenn ja.
   *
   * Wer NICHTS drueckt und an nichts ansteht, wartet - das ist kein
   * Stecken. Ohne diese Ausnahme waere jede Pause im freien Spiel ein
   * "steckt, unbekannt", und genau diese Eintraege zaehlt der Bericht als
   * Mangel.
   */
  urteil(grund: SteckGrund, willWeiter: boolean): SteckGrund | null {
    if (this.gemeldet) return null;
    if (grund === "unbekannt"
        && (!willWeiter || this.seit < STECKT_NACH + STECKT_NACHFRIST)) return null;
    this.gemeldet = true;
    return grund;
  }

  /**
   * Der Lauf hat selbst entschieden, dass er steckt - dann MUSS ein Grund
   * ins Buch, auch "unbekannt". Null nur, wenn fuer dieses Festsitzen schon
   * einer drinsteht.
   */
  erzwingen(grund: SteckGrund): SteckGrund | null {
    if (this.gemeldet) return null;
    this.gemeldet = true;
    return grund;
  }
}
