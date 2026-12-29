/**
 * WIE FLUESSIG ZEICHNET DAS GERAET? - reine Rechnung, ohne Phaser (ADR 0063).
 *
 * Gefuettert wird mit der Dauer jedes gezeichneten Bildes (ms, aus der
 * Spielschleife). Daraus zweierlei:
 *
 *   - die Messung der letzten Sekunde fuer die Debugzeilen (Bilder je
 *     Sekunde, mittlere und laengste Bilddauer, Aussetzer),
 *   - die Frage, ob das Geraet mit der Zeichenaufloesung nicht mitkommt:
 *     dann senkt spiel/aufloesung.ts den Faktor um eine Stufe.
 *
 * Die Physik rechnet davon unberuehrt fest 60 Schritte je Sekunde (ADR 0041);
 * hier geht es nur darum, wie viele Bildpunkte je Bild gezeichnet werden.
 */

/** Laenger als das ist kein langsames Bild, sondern eine Pause (Tab im Hintergrund). */
export const PAUSE_MS = 1000;
/**
 * Fuer die Frage "zu langsam?" zaehlt ein Bild hoechstens so lange. Bis zum 29.12.2026 galt
 * alles ueber 250 ms als Pause und zaehlte gar nicht - auf einem Geraet, das fuer jedes Bild
 * 300 ms und mehr brauchte (ein altes Tablet mit schwacher Grafik, nachgestellt mit
 * werkzeug/fern-fluessig-messen.mjs --geraet tablet --ohne-gpu), sank der Faktor darum nie.
 * Gekappt, damit ein einzelner Ladestoss zwischen fluessigen Bildern nichts ausloest.
 */
export const LANG_MS = 100;
/** Ein Bild ueber dieser Dauer hat mindestens einen Physikschritt nachgeholt: ein sichtbarer Ruck. */
export const AUSSETZER_MS = 1000 / 60 * 1.5;
/** Im Mittel langsamer als 50 Bilder je Sekunde: zu langsam fuer diese Aufloesung. */
export const ZU_LANGSAM_MS = 20;
/** Im Mittel langsamer als 25 Bilder je Sekunde: gleich auf 1, statt Stufe um Stufe drei Sekunden zu warten. */
export const SEHR_LANGSAM_MS = 40;
/** So lange wird gemessen, bevor entschieden wird - und nach jeder Aenderung neu. */
export const FENSTER_MS = 3000;
/** Die Stufen, auf denen gezeichnet wird; gesenkt wird immer auf die naechste darunter. */
export const STUFEN: readonly number[] = [2, 1.75, 1.5, 1.25, 1];

export interface Messung {
  /** Bilder in der letzten Sekunde. */
  readonly bilder: number;
  /** Mittlere Bilddauer der letzten Sekunde, ms. */
  readonly mittel: number;
  /** Laengstes Bild der letzten Sekunde, ms. */
  readonly laengstes: number;
  /** Bilder der letzten Sekunde ueber AUSSETZER_MS. */
  readonly aussetzer: number;
}

export class Bildrate {
  /** Bilddauern, neueste hinten, gekappt auf LANG_MS; reicht immer etwas ueber FENSTER_MS zurueck. */
  private dauern: number[] = [];
  /** Dieselben Bilder ungekappt, fuer die Anzeige. */
  private roh: number[] = [];
  private summe = 0;
  /** Gemessene Zeit seit dem letzten `neu()`: Erst ein volles Fenster danach zaehlt. */
  private seitNeu = 0;

  /** Ein gezeichnetes Bild. Pausen zaehlen nicht und fangen die Messung nicht neu an. */
  bild(ms: number): void {
    if (!(ms > 0) || ms > PAUSE_MS) return;
    const d = Math.min(ms, LANG_MS);
    this.dauern.push(d);
    this.roh.push(ms);
    this.summe += d;
    this.seitNeu += d;
    while (this.dauern.length > 1 && this.summe - this.dauern[0]! >= FENSTER_MS) { this.summe -= this.dauern.shift()!; this.roh.shift(); }
  }

  /** Neu entscheiden, etwa nachdem die Aufloesung gewechselt hat. Die Anzeige laeuft weiter. */
  neu(): void { this.seitNeu = 0; }

  /** Die letzte Sekunde. Vor dem ersten Bild alles 0. */
  messung(): Messung {
    let zeit = 0, bilder = 0, laengstes = 0, aussetzer = 0;
    for (let i = this.roh.length - 1; i >= 0; i--) {
      const d = this.roh[i]!;
      if (zeit + d > 1000 + 1e-6) break;
      zeit += d; bilder++;
      if (d > laengstes) laengstes = d;
      if (d > AUSSETZER_MS) aussetzer++;
    }
    return { bilder, mittel: bilder ? zeit / bilder : 0, laengstes, aussetzer };
  }

  /** Volles Fenster gemessen und im Mittel langsamer als ZU_LANGSAM_MS. */
  zuLangsam(): boolean {
    return this.seitNeu >= FENSTER_MS && this.summe >= FENSTER_MS && this.summe / this.dauern.length > ZU_LANGSAM_MS;
  }

  /** Zu langsam, und das deutlich (SEHR_LANGSAM_MS). */
  sehrLangsam(): boolean {
    return this.zuLangsam() && this.summe / this.dauern.length > SEHR_LANGSAM_MS;
  }
}

/**
 * DIE BILDRATE UEBER LAENGERE ZEIT (ADR 0084): Mittel ueber die letzten
 * `fensterMs` gezeichneter Zeit, Pausen ausgenommen. Bildrate oben entscheidet
 * in drei Sekunden ueber die Aufloesung; diese hier sagt, ob das Spiel auf dem
 * Geraet auf Dauer ruckelt - auch nachdem die Aufloesung schon gesenkt ist,
 * denn es zaehlt nur das letzte Fenster.
 */
export class Dauerrate {
  private dauern: number[] = [];
  private summe = 0;
  private readonly fensterMs: number;
  constructor(fensterMs: number) { this.fensterMs = fensterMs; }

  bild(ms: number): void {
    if (!(ms > 0) || ms > PAUSE_MS) return;
    this.dauern.push(ms);
    this.summe += ms;
    while (this.dauern.length > 1 && this.summe - this.dauern[0]! >= this.fensterMs) this.summe -= this.dauern.shift()!;
  }

  /** Bilder je Sekunde im Mittel ueber das Fenster; null, solange noch kein volles Fenster gemessen ist. */
  bilderJeSekunde(): number | null {
    return this.summe >= this.fensterMs ? this.dauern.length / this.summe * 1000 : null;
  }
}

/** Die naechste Stufe unter `faktor`, mindestens 1. */
export function stufeDarunter(faktor: number): number {
  return STUFEN.find((s) => s < faktor - 1e-9) ?? 1;
}

/** Eine Zeile fuer die Debugzeilen. `geraet`: was das Geraet zeigen koennte, `jetzt`: was gezeichnet wird. */
export function bildrateZeile(m: Messung, jetzt: number, geraet: number, grund: "" | "gesenkt" | "fest"): string {
  const zahl = (x: number) => x.toFixed(x % 1 ? 2 : 0).replace(/0$/, "").replace(".", ",");
  const zusatz = grund === "gesenkt" ? `, gesenkt von ${zahl(geraet)}×`
    : grund === "fest" ? ", fest per Adresse" : jetzt < geraet ? ` von ${zahl(geraet)}×` : "";
  return `${m.bilder} Bilder/s  ·  ${m.mittel.toFixed(1).replace(".", ",")} ms, laengstes ${m.laengstes.toFixed(0)} ms`
    + `  ·  Aussetzer ${m.aussetzer}  ·  Zeichnen ${zahl(jetzt)}×${zusatz}`;
}
