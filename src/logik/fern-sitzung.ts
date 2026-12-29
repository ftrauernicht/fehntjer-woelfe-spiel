/**
 * ONLINE ZU ZWEIT: DIE SITZUNG (ADR 0058) - vom Raum bis zum Abschied, ohne Phaser.
 *
 * Eine Sitzung beginnt, wenn beide im Raum des Treffs sind, und endet, wenn einer
 * geht. Dazwischen liegen beliebig viele Laeufe: Der Gastgeber waehlt ein Level,
 * beide spielen es im Gleichlauf (logik/fern.ts), danach geht es weiter, nochmal
 * oder zurueck zur Wahl. R, Enter und Esc des Gasts sind Wuensche an den
 * Gastgeber; so beginnen beide jeden Lauf zusammen.
 *
 * Ablauf eines Laufs:
 *
 *   Gastgeber                                Gast
 *   start {lauf, level, startwert, D}  ->
 *   Szene laden                              Szene laden
 *   bereit {lauf}                     <->    bereit {lauf}
 *   Eingaben Bild 1..D, dann je Bild   <->   dasselbe
 *
 * Bricht die Verbindung ab, wartet die Sitzung bis zu 20 Sekunden auf die
 * Rueckkehr (Betreiber, 25.12.2026); danach, oder wenn der andere endgueltig
 * geht, spielt der Verbliebene allein weiter: Der andere Wolf drueckt ab dann
 * nichts mehr. Ausserhalb eines Laufs endet die Sitzung dann einfach.
 *
 * Was die Sitzung vom Spiel braucht, steht in `SitzungsSpiel`; das Spiel baut
 * es in src/spiel/fern-spiel.ts. Geprueft ohne Browser mit zwei Sitzungen, die
 * sich ueber eine nachgebaute Leitung unterhalten (werkzeug/fern-logik-pruefen.mjs).
 */
import { ART_EINGABE, ART_STAND, EMOTES, FASSUNG, steuerLesen, type Steuer, type Tschuess, type Wunsch, WIEDERKOMMEN_MS }
  from "./fern-protokoll.ts";
import { Gleichlauf, verzoegerungAus, type FernLauf, type FernSzene, type LaufStart, type Meldung, type Packer } from "./fern.ts";

export type Verbindung =
  /** Im Raum, der andere ist noch nicht da oder hat noch nicht "hallo" gesagt. */
  | "wartet"
  /** Beide da, gleicher Bau. */
  | "verbunden"
  /** Die Verbindung des anderen ist abgerissen; sein Platz ist noch frei. */
  | "partner-weg"
  /** Die eigene Verbindung ist abgerissen; das Spiel versucht wiederzukommen. */
  | "getrennt"
  /** Der andere spielt nicht mehr mit; dieser Lauf geht allein weiter. */
  | "allein"
  /** Vorbei. */
  | "zu";

export type SitzungsEnde =
  | "verlassen" | "partner-verlassen" | "verbindung" | "treff-zu" | "bau" | "level" | "zu-oft-abgewichen" | "fertig";

export interface SitzungsSpiel {
  /** Einen Lauf beginnen: die Szene mit diesem Level und Startwert laden, dann `szeneBereit`. */
  laufBeginnen(start: LaufStart): void;
  /** Zurueck zur Levelwahl: der Gastgeber in die Auswahl, der Gast ins Warten. */
  zurWahl(): void;
  /** Die Sitzung ist vorbei. */
  ende(grund: SitzungsEnde): void;
  /** Ein Emote zeigen, ueber dem Wolf dieses Platzes. */
  emote(platz: 0 | 1, nr: number): void;
  /** Hat der laufende Lauf das Ziel erreicht? (Enter fuehrt nur dann weiter.) */
  geschafft(): boolean;
  /** Etwas an der Verbindung hat sich geaendert: Anzeige auffrischen. */
  geaendert(): void;
}

export interface SitzungsWahl {
  platz: 0 | 1;
  /** Kennung des Baus; ungleich heisst: beide neu laden. */
  bau: string;
  /** Der eigene Name als Nummer in `alleNamen()` und seine Zahl (logik/namen.ts). */
  name: number;
  zahl: number;
  senden(n: string | Uint8Array): void;
  /** Die Verbindung zum Treff endgueltig schliessen (der Platz wird frei). */
  schliessen(): void;
  uhr(): number;
  /** Ein Startwert fuer einen neuen Lauf (logik/zufall.ts `freierStartwert`). */
  startwert(): number;
  packer: Packer;
  /** Gibt es dieses Level mit dieser Pruefsumme auch hier? */
  levelPruefsumme(level: string): string | null;
  naechstesLevel(level: string): string | null;
  spiel: SitzungsSpiel;
  melden?: (m: Meldung | { art: "rundlauf"; ms: number }) => void;
}

/** Ein Emote je so viele ms, mehr zeigt das Spiel nicht an. */
const EMOTE_ABSTAND_MS = 400;
/** So oft misst der Gastgeber die Laufzeit, bevor er D festlegt. */
const PINGS = 5;

export class Sitzung {
  readonly platz: 0 | 1;
  verbindung: Verbindung = "wartet";
  /** Der andere: Nummer seines Namens in `alleNamen()` und seine Zahl. Nur Nummern, nie Text. */
  partner: { name: number; zahl: number } | null = null;
  /** Der laufende (oder zuletzt begonnene) Lauf. */
  start: LaufStart | null = null;
  gleichlauf: Gleichlauf | null = null;
  /** Was dieses Geraet fuer Bild f drueckt. Setzt das Spiel (Geraete) oder eine Pruefung (Folge). */
  lokal: (bild: number) => number = () => 0;
  /** Gemessene Laufzeiten hin und zurueck, ms. */
  rundlauf: number[] = [];
  private lauf = 0;
  private erBereit = -1;
  private wegSeit: number | null = null;
  private letztesEmote = -Infinity;

  private o: SitzungsWahl;

  constructor(o: SitzungsWahl) { this.o = o; this.platz = o.platz; }

  get gastgeber(): boolean { return this.platz === 0; }
  get laeuft(): boolean { return this.gleichlauf !== null; }

  // --- VOM TREFF ----------------------------------------------------------------------------

  /** Beide sind im Raum: sich vorstellen. */
  partnerDa(): void {
    if (this.verbindung === "zu") return;
    this.steuer({ art: "hallo", fassung: FASSUNG, bau: this.o.bau, name: this.o.name, zahl: this.o.zahl });
  }

  /** Die Verbindung des anderen ist abgerissen. Sein Platz bleibt 20 s frei. */
  partnerWeg(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.verbindung = "partner-weg";
    this.wegSeit ??= this.o.uhr();
    this.o.spiel.geaendert();
  }

  partnerZurueck(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.verbindung = this.partner ? "verbunden" : "wartet";
    this.wegSeit = null;
    // Was waehrend des Abrisses unterwegs war, kann fehlen: Start und Bereit noch einmal,
    // die Eingaben ab dem Stand des anderen (Gleichlauf.wiederda).
    if (this.gastgeber && this.start && this.erBereit !== this.start.lauf) this.steuer({ art: "start", ...this.start });
    if (this.gleichlauf) this.steuer({ art: "bereit", lauf: this.gleichlauf.start.lauf });
    this.gleichlauf?.wiederda();
    this.o.spiel.geaendert();
  }

  /** Die eigene Verbindung ist abgerissen; das Spiel versucht wiederzukommen. */
  getrennt(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.verbindung = "getrennt";
    this.wegSeit ??= this.o.uhr();
    this.o.spiel.geaendert();
  }

  /** Wieder im Raum. `andere`: ob der andere auch drin ist. */
  wiederverbunden(andere: boolean): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    if (!andere) { this.verbindung = "partner-weg"; this.o.spiel.geaendert(); return; }
    this.partnerZurueck();
  }

  /** Der Raum ist zu, oder der andere ist endgueltig gegangen. */
  raumZu(grund: SitzungsEnde = "partner-verlassen"): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.anderer(grund);
  }

  // --- VOM ANDEREN GERAET -------------------------------------------------------------------

  empfangen(n: string | Uint8Array): void {
    if (this.verbindung === "zu") return;
    if (typeof n !== "string") {
      if (n[0] === ART_EINGABE) this.gleichlauf?.eingabeEmpfangen(n);
      else if (n[0] === ART_STAND) this.gleichlauf?.standEmpfangen(n);
      return;
    }
    const s = steuerLesen(n);
    if (s) this.steuerEmpfangen(s);
  }

  private steuerEmpfangen(s: Steuer): void {
    switch (s.art) {
      case "hallo":
        if (s.fassung !== FASSUNG || s.bau !== this.o.bau) { this.abschied("bau", "bau"); return; }
        this.partner = { name: s.name, zahl: s.zahl };
        if (this.verbindung === "wartet") this.verbindung = "verbunden";
        if (this.gastgeber) this.ping();
        this.o.spiel.geaendert();
        return;
      case "ping": this.steuer({ art: "pong", t: s.t }); return;
      case "pong": {
        const ms = this.o.uhr() - s.t;
        if (ms >= 0 && ms < 60_000) { this.rundlauf.push(ms); this.o.melden?.({ art: "rundlauf", ms }); }
        if (this.rundlauf.length < PINGS) this.ping();
        return;
      }
      case "start":
        if (this.gastgeber) return;
        // Derselbe Start noch einmal (nach einem Abriss): nicht neu laden, nur Bereit wiederholen.
        if (this.start && s.lauf === this.start.lauf && s.startwert === this.start.startwert) {
          if (this.gleichlauf) this.steuer({ art: "bereit", lauf: s.lauf });
          return;
        }
        if (this.o.levelPruefsumme(s.level) !== s.levelPruefsumme || s.verzoegerung < 3 || s.verzoegerung > 5) {
          this.abschied("level", "level");
          return;
        }
        this.lauf = s.lauf;
        this.laufBeginnen({ lauf: s.lauf, level: s.level, levelPruefsumme: s.levelPruefsumme,
                            startwert: s.startwert, verzoegerung: s.verzoegerung });
        return;
      case "bereit":
        this.erBereit = s.lauf;
        if (this.gleichlauf && this.gleichlauf.start.lauf === s.lauf) this.gleichlauf.starten();
        return;
      case "summe": case "geladen": case "empfangen":
        this.gleichlauf?.steuerEmpfangen(s);
        return;
      case "emote": this.emoteZeigen(this.platz === 0 ? 1 : 0, s.nr); return;
      case "wunsch": if (this.gastgeber) this.ausfuehren(s.was); return;
      case "wahl":
        if (this.gastgeber) return;
        this.laufEnde();
        this.o.spiel.zurWahl();
        return;
      case "tschuess":
        if (s.grund === "bau" || s.grund === "level" || s.grund === "zu-oft-abgewichen") this.beenden(s.grund);
        else this.anderer("partner-verlassen");
        return;
    }
  }

  // --- VOM SPIEL ------------------------------------------------------------------------------

  /** Gastgeber: dieses Level zusammen spielen. */
  levelWaehlen(level: string): void {
    if (!this.gastgeber || this.verbindung !== "verbunden") return;
    const levelPruefsumme = this.o.levelPruefsumme(level);
    if (!levelPruefsumme) return;
    this.lauf = (this.lauf + 1) & 255;
    const start: LaufStart = { lauf: this.lauf, level, levelPruefsumme, startwert: this.o.startwert() >>> 0,
                               verzoegerung: verzoegerungAus(this.mittlererRundlauf()) };
    this.steuer({ art: "start", ...start });
    this.laufBeginnen(start);
  }

  /** Die Szene des Laufs steht. Ab hier rechnet der Gleichlauf, sobald auch der andere bereit ist. */
  szeneBereit(szene: FernSzene): Gleichlauf | null {
    const start = this.start;
    if (!start || this.verbindung === "zu") return null;
    this.gleichlauf = new Gleichlauf({
      platz: this.platz, start, bau: this.o.bau, szene, packer: this.o.packer, uhr: this.o.uhr,
      senden: (n) => this.senden(n), lokal: (b) => this.lokal(b),
      melden: (m) => {
        this.o.melden?.(m);
        if (m.art === "zu-oft-abgewichen") this.abschied("zu-oft-abgewichen", "zu-oft-abgewichen");
      },
    });
    if (this.verbindung === "allein") this.gleichlauf.alleinWeiter();
    this.steuer({ art: "bereit", lauf: start.lauf });
    if (this.erBereit === start.lauf || this.verbindung === "allein") this.gleichlauf.starten();
    return this.gleichlauf;
  }

  /**
   * R, Enter oder Esc im Lauf. Der Gast fragt beim Gastgeber an; der fuehrt es
   * fuer beide aus. Allein weiter gilt die Taste nur noch hier (siehe fern-spiel.ts).
   */
  wunsch(was: Wunsch): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    if (this.gastgeber) this.ausfuehren(was);
    else this.steuer({ art: "wunsch", was });
  }

  private ausfuehren(was: Wunsch): void {
    const start = this.start;
    if (was === "auswahl" || !start) { this.zurWahl(); return; }
    if (was === "nochmal") { this.levelWaehlen(start.level); return; }
    if (!this.o.spiel.geschafft()) return;
    const n = this.o.naechstesLevel(start.level);
    if (n) this.levelWaehlen(n);
    else this.zurWahl();
  }

  /** Gastgeber: beide zurueck zur Levelwahl. */
  zurWahl(): void {
    if (!this.gastgeber) { this.wunsch("auswahl"); return; }
    this.steuer({ art: "wahl" });
    this.laufEnde();
    this.o.spiel.zurWahl();
  }

  /** Eines der drei Emotes (Betreiber, 25.12.2026): beim anderen und bei sich zeigen. */
  emote(nr: number): void {
    if (!Number.isInteger(nr) || nr < 0 || nr >= EMOTES || this.verbindung === "zu") return;
    if (!this.emoteZeigen(this.platz, nr)) return;
    if (this.verbindung !== "allein") this.steuer({ art: "emote", nr });
  }

  private emoteZeigen(platz: 0 | 1, nr: number): boolean {
    const jetzt = this.o.uhr();
    if (platz === this.platz) {
      if (jetzt - this.letztesEmote < EMOTE_ABSTAND_MS) return false;
      this.letztesEmote = jetzt;
    }
    this.o.spiel.emote(platz, nr);
    return true;
  }

  /** Selbst gehen: Der andere spielt allein weiter (im Lauf) oder ist wieder allein (in der Wahl). */
  verlassen(): void { this.abschied("verlassen", "verlassen"); }

  /** Nicht mehr warten: Der andere drueckt ab jetzt nichts mehr. */
  alleinWeiter(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    if (!this.gleichlauf) { this.abschied("allein", "verbindung"); return; }
    this.steuer({ art: "tschuess", grund: "allein" });
    this.gleichlauf.alleinWeiter();
    this.verbindung = "allein";
    this.wegSeit = null;
    this.o.schliessen();
    this.o.spiel.geaendert();
  }

  /**
   * Einmal je Browserbild: Fristen pruefen. Nach 20 Sekunden ohne den anderen geht
   * es allein weiter, auch wenn die Leitung offen scheint (sein Tab schlaeft).
   *
   * Ist die Leitung als weg gemeldet, zaehlen die 20 Sekunden ab der Meldung, wie
   * beim Treff, das den Platz so lange freihaelt - nicht ab dem Augenblick, in dem
   * die Rechnung stehen blieb. Am Handy liegen zwischen beidem Sekunden; bis zum
   * 29.12.2026 gab der Gastgeber darum auf, waehrend der Gast noch zurueckkommen
   * durfte, und beide spielten getrennt weiter (werkzeug/fern-logik-pruefen.mjs,
   * "Spaet gemerkter Abriss").
   */
  takt(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    const jetzt = this.o.uhr();
    const weg = this.wegSeit !== null && jetzt - this.wegSeit >= WIEDERKOMMEN_MS;
    const stockt = this.verbindung === "verbunden" && (this.gleichlauf?.stockt() ?? 0) >= WIEDERKOMMEN_MS;
    if (weg || stockt) this.anderer("verbindung");
  }

  /** Die Aufzeichnung des laufenden Laufs (Bestenliste, ADR 0058 Punkt 5). */
  aufzeichnung(ende: FernLauf["ergebnis"]["ende"], endPruefsumme: string, bis?: number): FernLauf | null {
    return this.gleichlauf?.aufzeichnung(ende, endPruefsumme, bis) ?? null;
  }

  /** Der Lauf ist vorbei (neuer Lauf, Wahl, Ende): kein Gleichlauf mehr. */
  laufEnde(): void {
    this.gleichlauf = null;
  }

  // --- INTERN --------------------------------------------------------------------------------

  private laufBeginnen(start: LaufStart): void {
    this.start = start;
    this.gleichlauf = null;
    this.o.spiel.laufBeginnen(start);
  }

  /** Der andere ist weg: im Lauf allein weiter, sonst ist die Sitzung vorbei. */
  private anderer(grund: SitzungsEnde): void {
    if (this.gleichlauf) {
      this.gleichlauf.alleinWeiter();
      this.verbindung = "allein";
      this.wegSeit = null;
      this.o.schliessen();
      this.o.spiel.geaendert();
    } else this.beenden(grund);
  }

  private abschied(grund: Tschuess, ende: SitzungsEnde): void {
    if (this.verbindung === "zu") return;
    if (this.verbindung !== "allein") this.steuer({ art: "tschuess", grund });
    this.beenden(ende);
  }

  private beenden(grund: SitzungsEnde): void {
    if (this.verbindung === "zu") return;
    this.verbindung = "zu";
    if (this.gleichlauf && grund !== "verlassen") this.gleichlauf.aus = true;
    this.o.schliessen();
    this.o.spiel.ende(grund);
  }

  private ping(): void { this.steuer({ art: "ping", t: this.o.uhr() }); }

  private mittlererRundlauf(): number | null {
    if (!this.rundlauf.length) return null;
    const s = [...this.rundlauf].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)]!;
  }

  private steuer(s: Steuer): void { this.senden(JSON.stringify(s)); }

  private senden(n: string | Uint8Array): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.o.senden(n);
  }
}
