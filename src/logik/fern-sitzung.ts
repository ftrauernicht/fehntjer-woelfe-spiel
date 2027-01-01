/**
 * ONLINE ZU ZWEIT: DIE SITZUNG (ADR 0058) - vom Raum bis zum Abschied, ohne Phaser.
 *
 * Eine Sitzung beginnt, wenn beide im Raum des Treffs sind, und endet, wenn einer
 * geht. Dazwischen liegen beliebig viele Laeufe: Der Gastgeber waehlt ein Level,
 * beide spielen es im Gleichlauf (logik/fern.ts), danach geht es weiter, nochmal
 * oder zurueck zur Wahl. R, Enter und Esc sind Fragen an den anderen: Erst wenn
 * er zustimmt, fuehrt der Gastgeber sie fuer beide aus (ADR 0076). So beginnt
 * jeder Lauf auf beiden Geraeten mit Bild 1, und keiner wird ueberrumpelt.
 *
 * Nach einem Lauf bleibt die Sitzung offen: Levelwahl, naechstes Level oder
 * nochmal, so oft beide wollen, bis einer den Raum verlaesst oder die
 * Verbindung abreisst. Ein Lebenszeichen je Sekunde (ping) zeigt auch ausserhalb
 * eines Laufs, ob der andere noch da ist (`ampel`).
 *
 * Ablauf eines Laufs:
 *
 *   Gastgeber                                Gast
 *   start {lauf, level, startwert, D}  ->
 *   Szene laden                              Szene laden
 *   bereit {lauf}                     <->    bereit {lauf}
 *   Eingaben Bild 1..D, dann je Bild   <->   dasselbe
 *
 * Bricht die Verbindung ab, wartet die Sitzung bis zu zwei Minuten (WIEDERKOMMEN_MS) auf die
 * Rueckkehr (Betreiber, 25.12.2026); danach, oder wenn der andere endgueltig
 * geht, spielt der Verbliebene allein weiter: Der andere Wolf drueckt ab dann
 * nichts mehr. Ausserhalb eines Laufs endet die Sitzung dann einfach.
 *
 * Was die Sitzung vom Spiel braucht, steht in `SitzungsSpiel`; das Spiel baut
 * es in src/spiel/fern-spiel.ts. Geprueft ohne Browser mit zwei Sitzungen, die
 * sich ueber eine nachgebaute Leitung unterhalten (werkzeug/fern-logik-pruefen.mjs).
 */
import type { BetreiberName } from "./betreiber.ts";
import { ART_BAUSTAND, ART_EINGABE, ART_STAND, EMOTES, FASSUNG, steuerLesen, type Steuer, type Tschuess, type Wunsch, WIEDERKOMMEN_MS }
  from "./fern-protokoll.ts";
export type { Wunsch } from "./fern-protokoll.ts";
import { Gleichlauf, VERZOEGERUNG, verzoegerungAus, type FernLauf, type FernSzene, type LaufStart, type Meldung, type Packer } from "./fern.ts";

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
  /** Was der eigene Wolf traegt: Kennungen von Artikeln (logik/look-teilen.ts, ADR 0086). */
  look?: readonly string[];
  /**
   * Der eigene Name vom Betreiber samt Signatur (ADR 0103, Nachtrag "Namen im Treff"), wenn
   * dieses Geraet ihn selbst als gueltig geprueft hat; sonst null. Gefragt, wenn "hallo" rausgeht.
   */
  betreiberName?: () => BetreiberName | null;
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

/** Was beim Bauen zu zweit ueber die Leitung geht (ADR 0102): Steuerung oder der Stand des Baus (binaer). */
export type BauSteuer = Extract<Steuer, { art: "bauen" | "befehl" | "zeiger" | "zeiger-weg" | "bau-frage" | "bau-antwort" | "zusage-bitte" | "zusage" }>;
export type BauNachricht = BauSteuer | { art: "baustand"; daten: Uint8Array };
const BAU_ARTEN: ReadonlySet<string> = new Set(["bauen", "befehl", "zeiger", "zeiger-weg", "bau-frage", "bau-antwort", "zusage-bitte", "zusage"]);

/** Eine offene Frage (ADR 0076): Wer will was, seit wann. */
export interface Frage { von: 0 | 1; nr: number; was: Wunsch; lauf: number; seit: number }
/** Was aus der eigenen Frage wurde, fuer eine kurze Meldung. */
export type FrageAusgang = "abgelehnt" | "keine-antwort";

/** So lange steht eine Frage; ohne Antwort spielen beide einfach weiter. */
export const FRAGE_MS = 10_000;
/** Ein Lebenszeichen je so viele ms. */
export const PULS_MS = 1000;
/** So lange still, und die Anzeige wird gelb: Es hakt. */
export const STILLE_GELB_MS = 2500;

/**
 * DIE VERBINDUNGSANZEIGE (ADR 0076) in vier Farben, aus dem Zustand der Sitzung
 * und wie lange vom anderen nichts kam:
 *   warten  grau, ein Wolf: Der andere ist noch nicht da.
 *   gruen   beide Woelfe, gruener Punkt: verbunden.
 *   gelb    es hakt: still seit STILLE_GELB_MS, der andere ist weg, oder die eigene Leitung.
 *   rot     vorbei: allein weiter oder die Sitzung ist zu.
 */
export type Ampel = "warten" | "gruen" | "gelb" | "rot";
export function ampel(verbindung: Verbindung, stilleMs: number): Ampel {
  switch (verbindung) {
    case "wartet": return "warten";
    case "verbunden": return stilleMs >= STILLE_GELB_MS ? "gelb" : "gruen";
    case "partner-weg": case "getrennt": return "gelb";
    default: return "rot";
  }
}

/** Ein Emote je so viele ms, mehr zeigt das Spiel nicht an. */
const EMOTE_ABSTAND_MS = 400;
/** So oft misst der Gastgeber die Laufzeit gleich nach "hallo", bevor er D festlegt. */
const PINGS = 5;
/**
 * Im Lauf misst jedes Geraet weiter, so oft: fuer D und den gleichen Takt (logik/fern.ts,
 * `taktMessen`, ADR 0077). Ein Ping sind rund 40 Byte - zweimal je Sekunde faellt neben
 * sechzig Eingaben je Sekunde nicht ins Gewicht.
 */
const PING_IM_LAUF_MS = 500;
/** So viele Laufzeiten behaelt die Sitzung (Anzeige, Pruefungen). */
const RUNDLAEUFE = 50;
/** Aus so vielen der letzten nimmt der Gastgeber D beim Start; D folgt so der Leitung von gerade eben. */
const RUNDLAEUFE_FUER_D = 9;

export class Sitzung {
  readonly platz: 0 | 1;
  verbindung: Verbindung = "wartet";
  /**
   * Der andere: Nummer seines Namens in `alleNamen()`, seine Zahl und sein Look als
   * Kennungen von Artikeln (ADR 0086). Dazu `bname`, sein Name vom Betreiber samt Signatur,
   * UNGEPRUEFT: Anzeigen darf ihn erst, wer die Signatur selbst geprueft hat
   * (spiel/betreiber-ablage.ts, `fremderName`); sonst gilt die Wortliste.
   */
  partner: { name: number; zahl: number; look: readonly string[]; bname: BetreiberName | null } | null = null;
  /** Der laufende (oder zuletzt begonnene) Lauf. */
  start: LaufStart | null = null;
  gleichlauf: Gleichlauf | null = null;
  /** Was dieses Geraet fuer Bild f drueckt. Setzt das Spiel (Geraete) oder eine Pruefung (Folge). */
  lokal: (bild: number) => number = () => 0;
  /** Gemessene Laufzeiten hin und zurueck, ms (die letzten RUNDLAEUFE). */
  rundlauf: number[] = [];
  /** Die offene Frage, eigene oder die des anderen (ADR 0076). */
  frage: Frage | null = null;
  /** Was aus der letzten eigenen Frage wurde, und wann. */
  ausgang: { was: FrageAusgang; seit: number } | null = null;
  /** Wann zuletzt etwas vom anderen kam (uhr), fuer die Anzeige. */
  zuletztGehoert: number | null = null;
  /**
   * BAUEN ZU ZWEIT (ADR 0102): Wer die Nachrichten des Baus bekommt. Die Sitzung kennt den Bau
   * nicht; sie reicht nur durch. Setzt der Levelmaker, solange er zu zweit baut.
   */
  bauHoerer: ((n: BauNachricht) => void) | null = null;
  private lauf = 0;
  private frageNr = 0;
  private letzterPuls = -Infinity;
  private erBereit = -1;
  private wegSeit: number | null = null;
  private letztesEmote = -Infinity;
  /** Im Lauf: welches Bild man bei welchem Ping hatte. */
  private pingBilder = new Map<number, { lauf: number; bild: number }>();

  private o: SitzungsWahl;

  constructor(o: SitzungsWahl) { this.o = o; this.platz = o.platz; }

  get gastgeber(): boolean { return this.platz === 0; }
  get laeuft(): boolean { return this.gleichlauf !== null; }
  /** Wie lange vom anderen nichts kam, ms. */
  get stille(): number { return this.zuletztGehoert === null ? 0 : Math.max(0, this.o.uhr() - this.zuletztGehoert); }
  /**
   * Die Farbe der Verbindungsanzeige. Gelb auch, wenn zwar Lebenszeichen kommen, der
   * Lauf aber auf die Tasten des anderen wartet: Fuer das Kind ist er dann ebenso weg.
   */
  get ampel(): Ampel { return ampel(this.verbindung, Math.max(this.stille, this.stockt)); }
  /**
   * Wie lange noch auf den anderen gewartet wird, bevor es allein weitergeht (ms),
   * oder null, wenn gerade nicht gewartet wird. Gezaehlt wie in takt(): ab der
   * Meldung des Abrisses, sonst ab dem Augenblick, in dem der Lauf stehen blieb.
   */
  get wartenNoch(): number | null {
    if (this.verbindung === "zu" || this.verbindung === "allein") return null;
    const jetzt = this.o.uhr();
    if (this.wegSeit !== null) return Math.max(0, WIEDERKOMMEN_MS - (jetzt - this.wegSeit));
    const st = this.verbindung === "verbunden" ? this.gleichlauf?.stockt() ?? 0 : 0;
    return st > 0 ? Math.max(0, WIEDERKOMMEN_MS - st) : null;
  }
  /** Wie lange der Lauf schon auf den anderen wartet (ms); 0, wenn er laeuft. */
  get stockt(): number { return this.gleichlauf?.stockt() ?? 0; }

  // --- VOM TREFF ----------------------------------------------------------------------------

  /** Beide sind im Raum: sich vorstellen. */
  partnerDa(): void {
    if (this.verbindung === "zu") return;
    const bname = this.o.betreiberName?.() ?? null;
    this.steuer({ art: "hallo", fassung: FASSUNG, bau: this.o.bau, name: this.o.name, zahl: this.o.zahl,
                  look: [...(this.o.look ?? [])], ...(bname?.signatur ? { bname } : {}) });
  }

  /** Die Verbindung des anderen ist abgerissen. Sein Platz bleibt WIEDERKOMMEN_MS frei. */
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
    this.zuletztGehoert = this.o.uhr();
    if (typeof n !== "string") {
      if (n[0] === ART_EINGABE) this.gleichlauf?.eingabeEmpfangen(n);
      else if (n[0] === ART_STAND) this.gleichlauf?.standEmpfangen(n);
      else if (n[0] === ART_BAUSTAND) this.bauHoerer?.({ art: "baustand", daten: n });
      return;
    }
    const s = steuerLesen(n);
    if (s && BAU_ARTEN.has(s.art)) this.bauHoerer?.(s as BauSteuer);
    else if (s) this.steuerEmpfangen(s);
  }

  private steuerEmpfangen(s: Steuer): void {
    switch (s.art) {
      case "hallo":
        if (s.fassung !== FASSUNG || s.bau !== this.o.bau) { this.abschied("bau", "bau"); return; }
        this.partner = { name: s.name, zahl: s.zahl, look: s.look, bname: s.bname ?? null };
        if (this.verbindung === "wartet") this.verbindung = "verbunden";
        if (this.gastgeber) this.ping();
        this.o.spiel.geaendert();
        return;
      case "ping": {
        const gl = this.gleichlauf;
        this.steuer(!gl ? { art: "pong", t: s.t }
          : gl.blick === null ? { art: "pong", t: s.t, lauf: gl.start.lauf, bild: gl.bild }
          : { art: "pong", t: s.t, lauf: gl.start.lauf, bild: gl.bild, blick: Math.round(gl.blick * 100) / 100 });
        return;
      }
      case "pong": {
        const ms = this.o.uhr() - s.t;
        const vorher = this.pingBilder.get(s.t);
        this.pingBilder.delete(s.t);
        if (ms >= 0 && ms < 60_000) {
          this.rundlauf.push(ms);
          if (this.rundlauf.length > RUNDLAEUFE) this.rundlauf.shift();
          this.o.melden?.({ art: "rundlauf", ms });
          // Beide im selben Lauf: Wer liegt vorn? Das eigene Bild in der Mitte zwischen Ping und Pong.
          const gl = this.gleichlauf;
          if (gl && vorher && s.lauf === gl.start.lauf && vorher.lauf === gl.start.lauf && s.bild !== undefined)
            gl.taktMessen(ms, (vorher.bild + gl.bild) / 2, s.bild, s.blick ?? null);
        }
        if (this.rundlauf.length < PINGS && !this.gleichlauf) this.ping();
        return;
      }
      case "start":
        if (this.gastgeber) return;
        // Derselbe Start noch einmal (nach einem Abriss): nicht neu laden, nur Bereit wiederholen.
        if (this.start && s.lauf === this.start.lauf && s.startwert === this.start.startwert) {
          if (this.gleichlauf) this.steuer({ art: "bereit", lauf: s.lauf });
          return;
        }
        if (this.o.levelPruefsumme(s.level) !== s.levelPruefsumme
            || s.verzoegerung < VERZOEGERUNG.kleinste || s.verzoegerung > VERZOEGERUNG.groesste) {
          this.abschied("level", "level");
          return;
        }
        this.lauf = s.lauf;
        this.laufBeginnen({ lauf: s.lauf, level: s.level, levelPruefsumme: s.levelPruefsumme,
                            startwert: s.startwert, verzoegerung: s.verzoegerung, ...(s.ab ? { ab: s.ab } : {}) });
        return;
      case "bereit":
        this.erBereit = s.lauf;
        if (this.gleichlauf && this.gleichlauf.start.lauf === s.lauf) this.gleichlauf.starten();
        return;
      case "summe": case "geladen": case "empfangen":
        this.gleichlauf?.steuerEmpfangen(s);
        return;
      case "emote": this.emoteZeigen(this.platz === 0 ? 1 : 0, s.nr); return;
      case "frage": this.frageEmpfangen(s); return;
      case "antwort": this.antwortEmpfangen(s); return;
      case "frage-weg":
        if (this.frage && this.frage.von !== this.platz && this.frage.nr === s.nr) { this.frage = null; this.o.spiel.geaendert(); }
        return;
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

  /** Bauen zu zweit (ADR 0102): eine Nachricht des Baus an den anderen. Nur verbunden; sonst holt der Bau nach. */
  bauSenden(n: BauSteuer | Uint8Array): void {
    if (this.verbindung !== "verbunden") return;
    this.senden(n instanceof Uint8Array ? n : JSON.stringify(n));
  }

  /** Gastgeber: dieses Level zusammen spielen; beim Probieren "Ab hier" ab Rettungsfahne `ab`. */
  levelWaehlen(level: string, ab = 0): void {
    if (!this.gastgeber || this.verbindung !== "verbunden") return;
    const levelPruefsumme = this.o.levelPruefsumme(level);
    if (!levelPruefsumme) return;
    this.lauf = (this.lauf + 1) & 255;
    const start: LaufStart = { lauf: this.lauf, level, levelPruefsumme, startwert: this.o.startwert() >>> 0,
                               verzoegerung: verzoegerungAus(this.mittlererRundlauf()), ...(ab ? { ab } : {}) };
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
   * R, Enter oder Esc im Lauf (ADR 0076): eine Frage an den anderen. Erst wenn er
   * zustimmt, fuehrt der Gastgeber sie fuer beide aus. Hat der andere dasselbe
   * schon gefragt, ist das die Zustimmung. "weiter" geht nur am Ziel. Allein
   * weiter gilt die Taste nur noch hier (siehe fern-spiel.ts). Gibt zurueck, ob
   * jetzt eine Frage steht oder etwas geschieht.
   *
   * Am Ziel bricht nichts mehr ab, beide sind fertig (Betreiber, 29.12.2026): Der
   * Gastgeber fuehrt es gleich aus, die Frage des Gasts nimmt er ohne Rueckfrage an
   * (frageEmpfangen, und in takt(), falls er das Ziel ein paar Bilder spaeter erreicht).
   */
  fragen(was: Wunsch): boolean {
    if (this.verbindung !== "verbunden" || !this.gleichlauf || !this.start) return false;
    const fertig = this.o.spiel.geschafft();
    if (was === "weiter" && !fertig) return false;
    if (fertig && this.gastgeber) { this.frage = null; this.ausfuehren(was); return true; }
    const f = this.frage;
    if (f && f.von !== this.platz && f.was === was) { this.antworten(true); return true; }
    if (f && f.von === this.platz) return f.was === was;
    this.frage = { von: this.platz, nr: this.frageNr = (this.frageNr + 1) & 0xffff, was, lauf: this.start.lauf, seit: this.o.uhr() };
    this.ausgang = null;
    this.steuer({ art: "frage", lauf: this.frage.lauf, nr: this.frage.nr, was });
    this.o.spiel.geaendert();
    return true;
  }

  /** Auf die Frage des anderen antworten. Ja beim Gastgeber fuehrt sie gleich aus. */
  antworten(ja: boolean): void {
    const f = this.frage;
    if (!f || f.von === this.platz) return;
    this.frage = null;
    this.steuer({ art: "antwort", lauf: f.lauf, nr: f.nr, ja });
    if (ja && this.gastgeber) this.ausfuehren(f.was);
    else this.o.spiel.geaendert();
  }

  /** Die eigene Frage zuruecknehmen. */
  frageAbbrechen(): void {
    const f = this.frage;
    if (!f || f.von !== this.platz) return;
    this.frage = null;
    this.steuer({ art: "frage-weg", nr: f.nr });
    this.o.spiel.geaendert();
  }

  private frageEmpfangen(s: Extract<Steuer, { art: "frage" }>): void {
    // Eine Frage aus einem anderen Lauf ist veraltet.
    if (!this.gleichlauf || this.gleichlauf.start.lauf !== s.lauf) return;
    const f = this.frage;
    // Am Ziel braucht es kein Ja (siehe fragen).
    if (this.gastgeber && this.o.spiel.geschafft()) {
      this.frage = null;
      this.steuer({ art: "antwort", lauf: s.lauf, nr: s.nr, ja: true });
      this.ausfuehren(s.was);
      return;
    }
    // Beide wollten dasselbe zugleich: Das ist Zustimmung auf beiden Seiten.
    if (f && f.von === this.platz && f.was === s.was) {
      this.frage = null;
      this.steuer({ art: "antwort", lauf: s.lauf, nr: s.nr, ja: true });
      if (this.gastgeber) this.ausfuehren(s.was);
      return;
    }
    // Sonst gilt die neue Frage; eine eigene, andere ist damit vom Tisch.
    if (f && f.von === this.platz) this.steuer({ art: "frage-weg", nr: f.nr });
    this.frage = { von: this.platz === 0 ? 1 : 0, nr: s.nr, was: s.was, lauf: s.lauf, seit: this.o.uhr() };
    this.o.spiel.geaendert();
  }

  private antwortEmpfangen(s: Extract<Steuer, { art: "antwort" }>): void {
    const f = this.frage;
    if (!f || f.von !== this.platz || f.nr !== s.nr || f.lauf !== s.lauf) return;
    this.frage = null;
    if (s.ja) { if (this.gastgeber) this.ausfuehren(f.was); else this.o.spiel.geaendert(); return; }
    this.ausgang = { was: "abgelehnt", seit: this.o.uhr() };
    this.o.spiel.geaendert();
  }

  /** Gastgeber: was beide wollen. Ob "weiter" am Ziel steht, hat die Frage schon geprueft. */
  private ausfuehren(was: Wunsch): void {
    const start = this.start;
    if (was === "auswahl" || !start) { this.zurWahl(); return; }
    if (was === "nochmal") { this.levelWaehlen(start.level, start.ab); return; }
    const n = this.o.naechstesLevel(start.level);
    if (n) this.levelWaehlen(n);
    else this.zurWahl();
  }

  /** Gastgeber: beide zurueck zur Levelwahl. Der Gast fragt dafuer (`fragen`). */
  zurWahl(): void {
    if (!this.gastgeber) return;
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
   * Einmal je Browserbild: Fristen pruefen. Nach WIEDERKOMMEN_MS (zwei Minuten) ohne
   * den anderen geht es allein weiter, auch wenn die Leitung offen scheint (sein Tab schlaeft).
   *
   * Ist die Leitung als weg gemeldet, zaehlt die Frist ab der Meldung, wie
   * beim Treff, das den Platz so lange freihaelt - nicht ab dem Augenblick, in dem
   * die Rechnung stehen blieb. Am Handy liegen zwischen beidem Sekunden; bis zum
   * 29.12.2026 gab der Gastgeber darum auf, waehrend der Gast noch zurueckkommen
   * durfte, und beide spielten getrennt weiter (werkzeug/fern-logik-pruefen.mjs,
   * "Spaet gemerkter Abriss").
   */
  takt(): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    const jetzt = this.o.uhr();
    // Lebenszeichen je PULS_MS; im Lauf oefter, fuer D und den gleichen Takt (ADR 0077).
    const abstand = this.gleichlauf ? PING_IM_LAUF_MS : PULS_MS;
    if (this.verbindung === "verbunden" && jetzt - this.letzterPuls >= abstand) { this.letzterPuls = jetzt; this.ping(); }
    const f = this.frage;
    // Die Frage des Gasts kam an, bevor der Gastgeber selbst am Ziel war: jetzt ist er es.
    if (f && f.von !== this.platz && this.gastgeber && this.gleichlauf && this.o.spiel.geschafft()) { this.antworten(true); return; }
    if (f && jetzt - f.seit >= FRAGE_MS) {
      // Beide Seiten lassen sie zur selben Zeit fallen; wer gefragt hat, sagt es noch einmal ausdruecklich.
      this.frage = null;
      if (f.von === this.platz) { this.steuer({ art: "frage-weg", nr: f.nr }); this.ausgang = { was: "keine-antwort", seit: jetzt }; }
      this.o.spiel.geaendert();
    }
    const weg = this.wegSeit !== null && jetzt - this.wegSeit >= WIEDERKOMMEN_MS;
    const stockt = this.verbindung === "verbunden" && (this.gleichlauf?.stockt() ?? 0) >= WIEDERKOMMEN_MS;
    if (weg || stockt) this.anderer("verbindung");
  }

  /** Die Aufzeichnung des laufenden Laufs (Bestenliste, ADR 0058 Punkt 5). */
  aufzeichnung(ende: FernLauf["ergebnis"]["ende"], endPruefsumme: string, bis?: number): FernLauf | null {
    return this.gleichlauf?.aufzeichnung(ende, endPruefsumme, bis) ?? null;
  }

  /** Der Lauf ist vorbei (neuer Lauf, Wahl, Ende): kein Gleichlauf mehr, keine Frage. */
  laufEnde(): void {
    this.gleichlauf = null;
    this.frage = null;
  }

  // --- INTERN --------------------------------------------------------------------------------

  private laufBeginnen(start: LaufStart): void {
    this.start = start;
    this.gleichlauf = null;
    this.frage = null;
    this.ausgang = null;
    this.o.spiel.laufBeginnen(start);
  }

  /** Der andere ist weg: im Lauf allein weiter, sonst ist die Sitzung vorbei. */
  private anderer(grund: SitzungsEnde): void {
    this.frage = null;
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

  private ping(): void {
    const t = this.o.uhr(), gl = this.gleichlauf;
    if (gl) {
      this.pingBilder.set(t, { lauf: gl.start.lauf, bild: gl.bild });
      // Verlorene Pings (Abriss) nicht ewig behalten.
      if (this.pingBilder.size > 8) this.pingBilder.delete(this.pingBilder.keys().next().value!);
    }
    this.steuer({ art: "ping", t });
  }

  private mittlererRundlauf(): number | null {
    if (!this.rundlauf.length) return null;
    const s = this.rundlauf.slice(-RUNDLAEUFE_FUER_D).sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)]!;
  }

  private steuer(s: Steuer): void { this.senden(JSON.stringify(s)); }

  private senden(n: string | Uint8Array): void {
    if (this.verbindung === "zu" || this.verbindung === "allein") return;
    this.o.senden(n);
  }
}
