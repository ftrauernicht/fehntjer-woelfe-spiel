/**
 * DAS LAUFBUCH - jeder Lauf von Anfang an mitgeschrieben, fuer die
 * Bestenliste (ADR 0060). Ohne Netz: Es schreibt nur in den Speicher und gibt
 * einen geschafften Lauf an spiel/lauf-ablage.ts.
 *
 * Wie der Mitschnitt (spiel/mitschnitt.ts), nur still und immer: am Ereignis
 * `preupdate`, also vor `update()` und vor der Physik desselben Bildes, je
 * Bild die Tasten beider Woelfe und die Laenge des Bildes. Dazu Startwert und
 * Physikrest beim ersten Bild. Mehr braucht der Dienst nicht, um den Lauf
 * bitgleich nachzuspielen (src/logik/lauf.ts) - die Welt selbst steht nicht
 * darin.
 *
 * Es beginnt mit jedem create() der Szene und endet genau mit dem Bild, in dem
 * der Wolf durchs Tor geht (`geschafft`). Ein Lauf, in dem ein Bot gespielt hat,
 * eine Messung lief oder der laenger ist als erlaubt, wird verworfen.
 *
 * Kosten: je Bild ein bis zwei Byte und eine Zahl - bei einem Lauf von fuenf
 * Minuten rund 150 KB, die nach dem Tor oder beim Neustart wieder frei sind.
 */
import { alsByte } from "../logik/eingabe.js";
import type { Tasten } from "./bot-folge.js";
import { HOECHSTENS_BILDER, laufBauen, laufPruefen, type Lauf, type Rang } from "../logik/lauf.js";

/** Was die Szene dafuer hergeben muss. */
export interface LaufbuchAnschluss {
  ereignisse: {
    on(e: string, f: (...a: never[]) => void): unknown;
    off(e: string, f: (...a: never[]) => void): unknown;
    once(e: string, f: (...a: never[]) => void): unknown;
  };
  /** Was `gedrueckt()` gerade sagt; zu zweit mit `zwei` fuer Spieler 2. */
  tasten(): Tasten;
  spieler(): number;
  startwert(): number;
  physikRest(): number;
  /** Darf dieser Lauf zaehlen? Nein, sobald ein Bot spielt, eine Messung laeuft oder unverwundbar ist. */
  zaehlt(): boolean;
  level: string;
  levelPruefsumme: string;
  bau: string;
  /**
   * Ein Level aus einem Bauplan (Levelmaker, Markt, ADR 0099) steht in keiner Liste: Gegen genau
   * diese Daten wird der fertige Lauf geprueft. Fehlt es, gilt die Liste der eingebauten Level.
   */
  bauplanLevel?: Parameters<typeof laufPruefen>[1];
}

export class Laufbuch {
  private an = false;
  private spieler = 1;
  private masken = new Uint8Array(0);
  private laengen = new Float64Array(0);
  private bilder = 0;
  private startwert = 0;
  private physikRest = 0;

  constructor(private a: LaufbuchAnschluss) {}

  /** In create(): ab dem naechsten Bild mitschreiben. */
  beginnen(): void {
    this.weg();
    if (!this.a.zaehlt()) return;
    this.an = true;
    this.spieler = this.a.spieler();
    this.startwert = this.a.startwert();
    this.bilder = 0;
    this.masken = new Uint8Array(3600 * this.spieler);
    this.laengen = new Float64Array(3600);
    this.a.ereignisse.on("preupdate", this.vorBild);
    this.a.ereignisse.once("shutdown", this.weg);
  }

  private vorBild = (_zeit: number, deltaMs: number): void => {
    if (!this.an) return;
    if (!this.a.zaehlt() || this.bilder >= HOECHSTENS_BILDER) { this.weg(); return; }
    if (this.bilder === 0) this.physikRest = this.a.physikRest();
    if (this.bilder === this.laengen.length) {
      const m = new Uint8Array(this.masken.length * 2); m.set(this.masken); this.masken = m;
      const l = new Float64Array(this.laengen.length * 2); l.set(this.laengen); this.laengen = l;
    }
    const t = this.a.tasten();
    this.masken[this.bilder * this.spieler] = alsByte(t);
    if (this.spieler === 2) this.masken[this.bilder * this.spieler + 1] = t.zwei ? alsByte(t.zwei) : 0;
    this.laengen[this.bilder] = deltaMs;
    this.bilder++;
  };

  /**
   * Durchs Tor: der Lauf bis einschliesslich dieses Bildes. null, wenn nicht
   * mitgeschrieben wurde oder er die Form nicht haelt (etwa ein Bild ueber
   * 250 ms nach einem haengenden Tab) - dann gibt es eben keinen.
   */
  abschliessen(geraet: { rang: Rang; baelle: number }): Lauf | null {
    if (!this.an || this.bilder === 0) { this.weg(); return null; }
    const teile = {
      bau: this.a.bau, level: this.a.level, levelPruefsumme: this.a.levelPruefsumme,
      spieler: this.spieler as 1 | 2, startwert: this.startwert, physikRest: this.physikRest,
      masken: this.masken.slice(0, this.bilder * this.spieler), deltaMs: this.laengen.slice(0, this.bilder),
    };
    this.weg();
    // Die Zeit der Liste ist die Summe der Bildlaengen (logik/lauf.ts) - so rechnet auch der Dienst.
    const p = laufPruefen(laufBauen(teile), this.a.bauplanLevel);
    return p.ok ? laufBauen({ ...teile, geraet: { ...geraet, zeitMs: p.daten.zeitMs } }) : null;
  }

  /** Was bis jetzt mitgeschrieben ist, als Lauf - fuer die Pruefwerkzeuge (Nachspielen mitten im Lauf). */
  stand(): Lauf | null {
    if (!this.an || this.bilder === 0) return null;
    return laufBauen({
      bau: this.a.bau, level: this.a.level, levelPruefsumme: this.a.levelPruefsumme,
      spieler: this.spieler as 1 | 2, startwert: this.startwert, physikRest: this.physikRest,
      masken: this.masken.slice(0, this.bilder * this.spieler), deltaMs: this.laengen.slice(0, this.bilder),
    });
  }

  weg = (): void => {
    if (this.an) this.a.ereignisse.off("preupdate", this.vorBild);
    this.a.ereignisse.off("shutdown", this.weg);
    this.an = false;
    this.masken = new Uint8Array(0);
    this.laengen = new Float64Array(0);
  };
}
