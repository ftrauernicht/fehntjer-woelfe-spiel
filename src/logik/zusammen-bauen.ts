/**
 * ZU ZWEIT BAUEN (ADR 0102) - wer was in welcher Reihenfolge baut, ohne Phaser und ohne Netz.
 *
 * Zwei Kinder bauen im selben Treff-Raum gleichzeitig an einem Level. Den Entwurf haelt das
 * Geraet, das den Raum geoeffnet hat (der Gastgeber, "Halter"); nur dort liegt er gespeichert.
 * Die Regel ist bewusst einfach:
 *
 *   1. Jede Aenderung ist ein BEFEHL (Werkzeug, Stelle, beim Ziehen das Ende, die Wahl bei Dingen
 *      und Pflanzen). Ein Befehl ist eine Funktion Bau -> Bau aus logik/levelmaker.ts, dieselbe,
 *      die ein Kind allein ausloest.
 *   2. Die Reihenfolge bestimmt der Halter: Er fuehrt seine Befehle und die des Gasts in der
 *      Reihenfolge aus, in der sie bei ihm ankommen (`BauRunde`). Weil jeder Baustein ueberschreibt,
 *      was an seiner Stelle stand, gewinnt je Stelle der spaetere.
 *   3. Nach jeder Aenderung schickt der Halter den ganzen Bau (klein: ein paar Kilobyte gepackt).
 *      Der Gast zeigt ihn und legt seine eigenen, noch nicht bestaetigten Befehle darueber, damit
 *      ein Tipp sofort zu sehen ist (`BauSpiegel`). Kommt der naechste Stand, gilt er.
 *   4. Rueckgaengig nimmt nur den eigenen letzten Befehl zurueck: Er faellt aus der Liste, und alle
 *      spaeteren Befehle des anderen werden auf dem Stand davor neu ausgefuehrt. Was danach nicht
 *      mehr passt, faellt weg. Wiederholen haengt den zurueckgenommenen Befehl hinten wieder an.
 *
 * Reisst die Leitung ab, behaelt der Halter seinen Bau; der Gast schickt nach dem Wiederkommen
 * die Befehle noch einmal, die der Halter noch nicht bestaetigt hat (`nr`), und der Halter nimmt
 * keinen zweimal.
 */
import type { Teile } from "./auflage.ts";
import { bauplanLesen, bauplanPruefsumme } from "./bauplan.ts";
import { befehlRohLesen, type BefehlRoh } from "./fern-protokoll.ts";
import * as LM from "./levelmaker.ts";
import { teilArt } from "./levelmaker-teile.ts";

export type Befehl = BefehlRoh;
export type Platz = 0 | 1;

/** Die Grundbausteine (logik/levelmaker.ts); alle anderen Werkzeuge sind Teile (levelmaker-teile.ts). */
export const GRUND_WERKZEUGE: readonly string[] = ["boden", "wasser", "plattform", "steg", "fuchs", "keiler", "ball", "pokal", "ziel", "ding", "radierer"];
/** Zuruecknehmen und Wiederholen gehen als Befehl ohne Stelle. */
export const RUECK = "rueck", VOR = "vor";

/** So viele Befehle bleiben zuruecknehmbar; aeltere sind fest. */
export const RUNDE_HOECHSTENS = 100;

export const werkzeugBekannt = (w: string): boolean => GRUND_WERKZEUGE.includes(w) || !!teilArt(w);

/** Ein Befehl, den der Levelmaker kennt, oder null (fremdes Werkzeug, falsche Form). */
export function befehlLesen(roh: unknown): Befehl | null {
  const b = befehlRohLesen(roh);
  if (!b) return null;
  if (b.w === RUECK || b.w === VOR) return { w: b.w, x: 0, z: 0, bis: null };
  return werkzeugBekannt(b.w) ? b : null;
}

/** Ein Befehl als Aenderung: der neue Bau, beim erneuten Antippen die neue Stufe zum Anzeigen, oder ein Hinweis. */
export type Ergebnis = { readonly bau: LM.Bau; readonly stufe?: string; readonly was?: LM.Treffer } | { readonly hinweis: string };

/**
 * EIN BEFEHL AUF EINEN BAU, so wie ein Tipp oder ein gezogener Streifen im Levelmaker: Bei einem
 * Tipp ist `bis` null, beim Ziehen das Ende in Kacheln. Dieselbe Rechnung fuer allein und zu zweit.
 */
export function befehlAnwenden(bau: LM.Bau, b: Befehl, teile: Teile): Ergebnis {
  const { x, z: zeile, bis } = b, s = Math.floor(x);
  switch (b.w) {
    case "boden": return LM.bodenZiehen(bau, bis ?? s - 1, bis !== null ? x : s + 2);
    case "wasser": return LM.wasserZiehen(bau, bis ?? s - 1, bis !== null ? x : s + 2, teile);
    case "plattform": return LM.huegelSetzen(bau, bis !== null ? x : s - 1, bis ?? s + LM.HUEGEL_LAENGE.standard - 1, zeile, teile);
    case "steg": return LM.stegSetzen(bau, bis !== null ? x : s - 2, bis ?? s + LM.STEG_LAENGE.standard - 2, zeile, teile);
    case "ding": return LM.dingSetzen(bau, x, b.n ?? "", teile);
    case "ball": return LM.ballSetzen(bau, x, zeile, teile);
    case "pokal": return LM.pokalSetzen(bau, x, zeile);
    case "fuchs": case "keiler": return LM.gegnerSetzen(bau, b.w, x);
    case "ziel": return LM.zielSetzen(bau, x, teile);
    case "radierer": return LM.radieren(bau, x, zeile, teile);
  }
  const art = teilArt(b.w);
  if (!art) return { hinweis: "Diesen Baustein gibt es nicht." };
  const a = LM.teilSetzen(bau, b.w, x, zeile, bis, teile, b.w === "schmuck" ? b.n : undefined, b.w === "bauten" ? b.st : undefined);
  if ("hinweis" in a) return a;
  // Noch einmal getippt: Die neue Stufe steht kurz in der Mitte, damit man weiss, was sich geaendert hat.
  if (art.stufen.length > 1 && a.bau.teile.length === bau.teile.length) {
    const neu = a.bau.teile.find((q, i) => q !== bau.teile[i]);
    if (neu) return { bau: a.bau, stufe: art.stufen[neu.stufe] ?? "" };
  }
  return a;
}

/** Die Pruefsumme des Levels, das aus diesem Bau wird - gleich auf beiden Geraeten, wenn der Bau gleich ist. */
export const bauSumme = (bau: LM.Bau, teile: Teile): string => bauplanPruefsumme(LM.bauZuBauplan(bau, teile));

// --- DER BAU UEBER DIE LEITUNG ----------------------------------------------------------------

/** Der Bau als Text fuer die Leitung: Bauplan, Ziel und Teile, wie in einem Entwurf (logik/entwurf.ts). */
export function bauText(bau: LM.Bau, teile: Teile): string {
  const t = bau.teile.some((q) => q.art === LM.ROH_ART) ? undefined
    : bau.teile.map(({ art, x, stufe, bis, name }) => ({ art, x, stufe, ...(bis !== undefined ? { bis } : {}), ...(name !== undefined ? { name } : {}) }));
  return JSON.stringify({ bauplan: LM.bauZuBauplan(bau, teile), ziel: bau.ziel !== null, ...(t ? { teile: t } : {}) });
}

/** Zurueck: streng gelesen wie ein Entwurf. Kommt etwas anderes als ein Levelmaker-Level, null. */
export function bauAusText(text: string): LM.Bau | null {
  if (typeof text !== "string" || text.length > 1_200_000) return null;
  let o: unknown;
  try { o = JSON.parse(text); } catch { return null; }
  if (!o || typeof o !== "object" || Array.isArray(o)) return null;
  const r = o as Record<string, unknown>;
  if (typeof r["ziel"] !== "boolean") return null;
  const b = bauplanLesen(r["bauplan"], { herkunft: "netz" });
  return b.ok ? LM.bauAusBauplan(b.bauplan, r["ziel"], r["teile"]) : null;
}

// --- BEIM HALTER: DIE REIHENFOLGE ---------------------------------------------------------------

export interface Eintrag { readonly von: Platz; readonly befehl: Befehl; readonly nach: LM.Bau }

/**
 * DIE RUNDE DES HALTERS: der Bau, die Befehle beider in der Reihenfolge ihrer Ankunft, und je
 * Platz, was sich wiederholen laesst. `stand` zaehlt jede Aenderung, damit der Gast weiss, was neu ist.
 */
export class BauRunde {
  basis: LM.Bau;
  liste: Eintrag[] = [];
  readonly vor: [Befehl[], Befehl[]] = [[], []];
  stand = 0;
  private teile: Teile;

  constructor(bau: LM.Bau, teile: Teile) { this.basis = bau; this.teile = teile; }

  get bau(): LM.Bau { return this.liste.at(-1)?.nach ?? this.basis; }

  /** Ein Befehl von `von`. Zuruecknehmen und Wiederholen gelten nur fuer die eigenen. */
  ausfuehren(von: Platz, b: Befehl): Ergebnis {
    if (b.w === RUECK) return this.zuruecknehmen(von);
    if (b.w === VOR) return this.wiederholen(von);
    if (!werkzeugBekannt(b.w)) return { hinweis: "Diesen Baustein gibt es nicht." };
    const r = befehlAnwenden(this.bau, b, this.teile);
    if ("hinweis" in r) return r;
    this.anhaengen(von, b, r.bau);
    this.vor[von] = [];
    return r;
  }

  /** Den letzten eigenen Befehl zuruecknehmen; die spaeteren des anderen laufen auf dem Stand davor neu. */
  zuruecknehmen(von: Platz): Ergebnis {
    let i = this.liste.length - 1;
    while (i >= 0 && this.liste[i]!.von !== von) i--;
    if (i < 0) return { hinweis: "Da ist nichts mehr zum Zurücknehmen." };
    const weg = this.liste[i]!;
    let bau = i > 0 ? this.liste[i - 1]!.nach : this.basis;
    const neu = this.liste.slice(0, i);
    for (const e of this.liste.slice(i + 1)) {
      const r = befehlAnwenden(bau, e.befehl, this.teile);
      if ("hinweis" in r) continue;
      bau = r.bau;
      neu.push({ von: e.von, befehl: e.befehl, nach: bau });
    }
    this.liste = neu;
    this.vor[von].push(weg.befehl);
    this.stand++;
    return { bau: this.bau };
  }

  wiederholen(von: Platz): Ergebnis {
    const b = this.vor[von].pop();
    if (!b) return { hinweis: "Da ist nichts zum Wiederholen." };
    const r = befehlAnwenden(this.bau, b, this.teile);
    if ("hinweis" in r) return r;
    this.anhaengen(von, b, r.bau);
    return r;
  }

  private anhaengen(von: Platz, befehl: Befehl, nach: LM.Bau): void {
    this.liste.push({ von, befehl, nach });
    // Was zu alt ist, wird fest: Die Liste bleibt kurz, und Zuruecknehmen bleibt schnell.
    while (this.liste.length > RUNDE_HOECHSTENS) this.basis = this.liste.shift()!.nach;
    this.stand++;
  }
}

// --- BEIM GAST: DER SPIEGEL ---------------------------------------------------------------------

/**
 * DER SPIEGEL DES GASTS: der letzte Stand vom Halter und darueber die eigenen Befehle, die er noch
 * nicht eingerechnet hat. Jeder eigene Befehl bekommt eine Nummer; der Halter sagt mit jedem
 * Stand, bis zu welcher er alles kennt (`gastBis`). Was danach kommt, wird nach einem Abriss
 * noch einmal geschickt.
 */
export class BauSpiegel {
  /** Der Stand des Halters, oder null, solange noch keiner kam. */
  basis: LM.Bau | null = null;
  stand = -1;
  offen: Array<{ nr: number; befehl: Befehl }> = [];
  private naechste = 1;
  private teile: Teile;
  private zuletzt: LM.Bau | null = null;

  constructor(teile: Teile) { this.teile = teile; }

  /** Was der Gast sieht: der Stand des Halters mit den eigenen offenen Befehlen darauf. */
  get bau(): LM.Bau | null { return this.zuletzt; }

  /** Ein neuer Stand vom Halter. false, wenn er aelter ist als der, den es schon gibt. */
  annehmen(stand: number, gastBis: number, bau: LM.Bau): boolean {
    if (stand < this.stand) return false;
    this.stand = stand;
    this.basis = bau;
    this.offen = this.offen.filter((o) => o.nr > gastBis);
    this.neuRechnen();
    return true;
  }

  /**
   * Ein eigener Befehl: gleich auf den Spiegel (damit der Tipp sofort zu sehen ist) und mit Nummer
   * zum Schicken. Ein Hinweis (geht hier nicht) wird nicht geschickt; zuruecknehmen und wiederholen
   * rechnet erst der Halter, sie gehen immer.
   */
  befehl(b: Befehl): { nr: number; ergebnis: Ergebnis } | { hinweis: string } {
    if (!this.zuletzt) return { hinweis: "Einen Moment …" };
    if (b.w === RUECK || b.w === VOR) {
      const nr = this.naechste++;
      this.offen.push({ nr, befehl: b });
      return { nr, ergebnis: { bau: this.zuletzt } };
    }
    const r = befehlAnwenden(this.zuletzt, b, this.teile);
    if ("hinweis" in r) return r;
    const nr = this.naechste++;
    this.offen.push({ nr, befehl: b });
    this.zuletzt = r.bau;
    return { nr, ergebnis: r };
  }

  private neuRechnen(): void {
    let bau = this.basis;
    if (bau) for (const o of this.offen) {
      if (o.befehl.w === RUECK || o.befehl.w === VOR) continue;
      const r = befehlAnwenden(bau, o.befehl, this.teile);
      if (!("hinweis" in r)) bau = r.bau;
    }
    this.zuletzt = bau;
  }
}
