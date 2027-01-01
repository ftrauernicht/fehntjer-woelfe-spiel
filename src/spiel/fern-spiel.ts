/**
 * ONLINE ZU ZWEIT IM SPIEL (ADR 0058) - Leitung, Sitzung und Szenen verbunden.
 *
 * Hier laeuft zusammen, was die reine Logik nicht weiss: welche Szene gerade
 * steht, wie ein Lauf beginnt (Szene "probe" mit angekuendigtem Startwert, wie
 * ein Bot-Lauf), wer rechnet (eine eigene Bildschleife statt der von Phaser)
 * und was die Tasten ausserhalb des Spiels tun (R, Enter, Esc, Emotes).
 *
 * DER RAUM BLEIBT (ADR 0076): Nach einem Lauf sind beide weiter verbunden.
 * Am Ziel und mitten im Lauf fragen R, Enter und Esc den anderen; zur Levelwahl
 * geht der Gastgeber, der Gast wartet im Raum. "Zurueck" aus der Levelwahl fuehrt
 * den Gastgeber in denselben Raum (Menue, Seite "fernwarten"), nicht hinaus.
 * Hinaus geht es nur ueber "Raum verlassen" oder wenn die Verbindung abreisst.
 *
 * WARUM EINE EIGENE SCHLEIFE: Im Gleichlauf darf ein Bild erst gerechnet werden,
 * wenn die Tasten beider da sind. Die Szene laeuft darum wie bei einer Messung:
 * Phasers Schleife schlaeft (szene-probe.ts, `messungAnkuendigen`), und diese
 * Schleife rechnet je Browserbild hoechstens drei Spielbilder - oder keines und
 * zeichnet nur, wenn der andere noch fehlt. Gerechnet wird dabei ueber den
 * Anschluss, den auch bot-folge.ts nimmt: Ein Lauf online ist Bild fuer Bild
 * derselbe wie seine Aufzeichnung, nachgespielt mit `botFolge`.
 *
 * Es gibt hoechstens eine Sitzung zugleich. Ohne Treff-Adresse im Bau
 * (VITE_TREFF_DIENST) wird dieses Modul nie benutzt; das Menue fragt `treffDa()`.
 */
import Phaser from "phaser";
import { tastenHinweise } from "./eingabeart.js";
import { TreffVerbindung, type TreffEreignis } from "./fern-verbindung.js";
import { Sitzung, type Ampel, type BauNachricht, type SitzungsEnde, type Verbindung, type Wunsch } from "../logik/fern-sitzung.js";
import { BAUPLAN_LEVEL } from "../logik/bauplan.js";
import { levelmakerOeffnen } from "./levelmaker-tuer.js";
import { BILD_MS, type FernLauf, type Meldung, type Packer } from "../logik/fern.js";
import { EMOTES, raumCodeText, type Raumzeichen, type TreffFehler } from "../logik/fern-protokoll.js";
import { levelEintrag, naechstesLevel } from "../logik/level-liste.js";
import { startbar } from "../logik/koop-stellen.js";
import { levelPruefsumme } from "../logik/level-pruefsumme.js";
import { freierStartwert } from "../logik/zufall.js";
import { alleNamen } from "../logik/namen.js";
import type { Miterbauer } from "../logik/entwurf.js";
import { tastenAus } from "./bot-folge.js";
import { aktiv } from "./profil-ablage.js";
import { fremderName, profilName, treffName } from "./betreiber-ablage.js";
import { meineLookKennungen, meinLook } from "./fanshop-ablage.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { lookAusKennungen } from "../logik/look-teilen.js";
import type { Look } from "../logik/fanshop.js";
import { bildGemessen } from "./aufloesung.js";
import type { FernAnzeige, FrageTafel } from "./fern-anzeige.js";
import type { ZeichenStand } from "./verbindung-zeichen.js";

/** Nur im Entwicklungsbau: eine andere Adresse je Browser (werkzeug/fern-pruefen.mjs, ueber eine gestoerte Leitung). */
let pruefAdresse: string | null = null;

/** Die Adresse des Treffs aus dem Bau, oder null: dann gibt es Online zu zweit nicht. */
export function treffAdresse(): string | null {
  const a = import.meta.env.DEV && pruefAdresse ? pruefAdresse : import.meta.env.VITE_TREFF_DIENST?.trim();
  return a ? a : null;
}
export const treffDa = (): boolean => treffAdresse() !== null;

/** Was die Szene "probe" fuer einen Lauf online bereitstellt (szene-probe.ts, `fernAnschluss`). */
export interface FernSzenenAnschluss {
  anzeige: FernAnzeige;
  /**
   * Ein Bild rechnen, mit diesen Tasten; `zeichnen`: danach auch zeichnen. `rest`: wie viele
   * ms seit diesem Bild schon vergangen sind - gezeichnet wird, was zwischen ihm und dem
   * naechsten laege (spiel/fluessig.ts, koop-kamera.ts). Nur Anzeige.
   */
  rechnen(m0: number, m1: number, zeichnen: boolean, rest: number): void;
  /** Nur zeichnen, ohne zu rechnen (der andere fehlt noch, oder es ist noch nicht Zeit). */
  zeichnen(rest: number): void;
  summe(): string;
  standSichern(): string;
  standLaden(text: string): void;
  geschafft(): boolean;
  /** Ein Touch-Befehl der Szene (Nochmal, Weiter, Auswahl). */
  befehl(k: "nochmal" | "weiter" | "auswahl"): boolean;
  /** Die Szene gibt die Steuerung zurueck: Bot aus, Phasers Schleife wach. */
  loslassen(): void;
  /** Nur fuer die Pruefung: die Welt um ein Haar verstellen, damit die Summen abweichen. */
  verstellen(): void;
}

/**
 * BAUEN ZU ZWEIT (ADR 0102): was der Levelmaker anschliesst, solange in diesem Raum gebaut wird.
 * Der Levelmaker ist ein eigener Chunk; dieses Modul kennt vom Bauen nur diese Tuer.
 */
export interface BauAnschluss {
  /** Eine Nachricht des Baus vom anderen Geraet. */
  nachricht(n: BauNachricht): void;
  /** Das Level fuer einen Lauf zu zweit unter BAUPLAN_LEVEL hinstellen; seine Pruefsumme, oder null. */
  levelVorbereiten(): string | null;
  /** Ein Lauf zu zweit ist im Ziel: seine Aufzeichnung (der Halter legt sie am Entwurf ab, ADR 0099). */
  geschafft(lauf: FernLauf): void;
  /** Die Verbindung hat sich geaendert (Anzeige, Nachholen nach einem Abriss). */
  geaendert(): void;
  /** Die Sitzung ist vorbei; der Levelmaker sagt es dem Kind und bleibt (Halter) oder geht zur Liste (Gast). */
  ende(grund: SitzungsEnde): void;
}

/** Wo die Sitzung steht - fuer das Menue. */
export type FernPhase = "verbinden" | "raum" | "verbunden" | "lauf" | "ende";
export interface FernZustand {
  phase: FernPhase;
  platz: 0 | 1 | null;
  code: Raumzeichen[] | null;
  verbindung: Verbindung | null;
  /**
   * Wie der andere heisst: sein Name vom Betreiber, wenn dieses Geraet die Signatur geprueft hat
   * (ADR 0103, Nachtrag), sonst Name und Zahl aus der Wortliste.
   */
  partner: string | null;
  fehler: TreffFehler | "netz" | null;
  ende: SitzungsEnde | null;
}

type Wunschtaste = Wunsch;

/** Was eine Frage zeigt: Zeichen und was der andere will (ADR 0076). */
const FRAGE_BILD: Readonly<Record<Wunsch, { zeichen: string; will: string }>> = {
  nochmal: { zeichen: "↻", will: "will nochmal von vorn." },
  weiter: { zeichen: "▶▶", will: "will weiter zum nächsten Level." },
  auswahl: { zeichen: "☰", will: "will zu den Leveln." },
};
/** Ab so langem Stillstand des Laufs heisst es "kurz weg": Ein Ruckler oder ein langsames Laden ist kuerzer. */
const STOCKT_ZEIGEN_MS = 4000;
/** So lange steht "... sagt nein." oder "... hat nicht geantwortet." */
const AUSGANG_MS = 2500;
/** So oft schaut der Puls nach Fristen und Farbe, wenn keine Bildschleife laeuft (Menue, Levelwahl). */
const PULS_MS = 250;

/** Im Browser: deflate-raw ueber CompressionStream. */
const PACKER: Packer = {
  packen: async (text) => strom(new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"))),
  entpacken: async (daten) => new TextDecoder().decode(await strom(
    new Blob([daten as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw")))),
};
async function strom(s: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** Ein Name aus der Wortliste mit Zahl, wie ueber den Woelfen (ADR 0076) - auch fuer den Levelmaker zu zweit. */
export const nameVon = (p: { name: number; zahl: number } | null): string | null =>
  p ? `${alleNamen()[p.name] ?? "Wolf"} ${p.zahl}` : null;

/**
 * Wie der Miterbauer am Entwurf heisst (ADR 0099, Nachtrag): sein Name vom Betreiber, wenn die Signatur
 * stimmt - so steht er auch im Markt -, sonst aus der Wortliste. `gilt`: die Pruefung ist eben fertig geworden.
 */
export const miterbauerName = (m: Miterbauer, gilt: () => void = () => {}): string =>
  fremderName(m.bname, gilt) ?? `${alleNamen()[m.name] ?? "Wolf"} ${m.zahl}`;

class FernSpiel {
  zustand: FernZustand = { phase: "verbinden", platz: null, code: null, verbindung: null, partner: null, fehler: null, ende: null };
  sitzung: Sitzung | null = null;
  /** Die zuletzt geschaffte Aufzeichnung (fuer die Bestenliste, ADR 0058 Punkt 5). */
  letzterLauf: FernLauf | null = null;
  meldungen: Array<Meldung | { art: "rundlauf"; ms: number }> = [];
  private treff: TreffVerbindung;
  private beobachter = new Set<() => void>();
  private anschluss: FernSzenenAnschluss | null = null;
  private raf: number | null = null;
  private zuletzt: number | null = null;
  private akku = 0;
  private zumWahl = false;
  /** Touch-Befehle und Gamepad-Knoepfe vom letzten Bild: ausgeloest wird beim Druecken, nicht beim Halten. */
  private vorher = new Set<string>();
  private tasteHoeren = (ev: KeyboardEvent): void => this.taste(ev);
  /** Der Puls ausserhalb der Bildschleife: Fristen, Lebenszeichen, Farbe der Anzeige. */
  private puls: ReturnType<typeof setInterval> | null = null;
  private letzteAmpel: Ampel | null = null;
  /**
   * Was in diesem Raum geschieht: spielen (Levelwahl, ADR 0058) oder bauen (Levelmaker, ADR 0102).
   * Der Gastgeber legt es fest; ein Gast erfaehrt es mit "bauen".
   */
  modus: "spielen" | "bauen" = "spielen";
  /** Der Levelmaker, solange in diesem Raum gebaut wird; davor gesammelte Nachrichten. */
  private bau: BauAnschluss | null = null;
  private bauPuffer: BauNachricht[] = [];
  /** Pruefhaken (nur Entwicklungsbau): feste Tasten je Bild statt der Geraete, Halt, Tempo. */
  pruef: { folge: number[] | null; haltBei: number; tempo: number; startwert: number | null } =
    { folge: null, haltBei: Infinity, tempo: 1, startwert: null };

  private game: Phaser.Game;

  constructor(game: Phaser.Game, adresse: string) {
    this.game = game;
    this.treff = new TreffVerbindung(adresse, (e) => this.vomTreff(e));
    this.puls = setInterval(() => this.pulsen(), PULS_MS);
  }

  /** Ausserhalb eines Laufs (Raum, Levelwahl) laeuft keine Bildschleife: Der Puls haelt Fristen und Anzeige. */
  private pulsen(): void {
    const s = this.sitzung;
    if (this.zustand.phase === "ende") { this.pulsAus(); return; }
    if (!s) return;
    if (this.raf === null) s.takt();
    const a = s.ampel;
    if (a !== this.letzteAmpel) { this.letzteAmpel = a; this.geaendert(); }
  }

  private pulsAus(): void { if (this.puls) clearInterval(this.puls); this.puls = null; }

  /**
   * Die Namen ueber den Woelfen (ADR 0076): Platz 0 ist der Gastgeber. Der eigene wie ueberall
   * auf diesem Geraet (`profilName`), der des anderen wie in `partner`.
   */
  namen(): { ich: 0 | 1; namen: [string, string] } | null {
    const s = this.sitzung;
    if (!s) return null;
    const ich = profilName(aktiv());
    const er = this.zustand.partner ?? "Wolf";
    return { ich: s.platz, namen: s.platz === 0 ? [ich, er] : [er, ich] };
  }

  /**
   * Was beide Woelfe tragen (ADR 0086), Platz 0 ist der Gastgeber: der eigene Look
   * aus dem eigenen Profil, der des anderen aus den Kennungen seines "hallo".
   */
  looks(): [Look, Look] | null {
    const s = this.sitzung;
    if (!s) return null;
    const ich = meinLook(), er = lookAusKennungen(s.partner?.look ?? [], KATALOG);
    return s.platz === 0 ? [ich, er] : [er, ich];
  }

  /** Was die Verbindungsanzeige gerade zeigt (spiel/verbindung-zeichen.ts). */
  zeichenStand(): ZeichenStand | null {
    const s = this.sitzung, wer = this.zustand.partner ?? "den anderen Wolf";
    if (this.zustand.phase === "ende") return { ampel: "rot", text: "Nicht mehr verbunden" };
    if (!s) return { ampel: "warten", text: "Verbinde …" };
    const a = s.ampel;
    return a === "warten" ? { ampel: a, text: "Warte auf den zweiten Wolf …" }
      : a === "gruen" ? { ampel: a, text: wer }
      : a === "gelb" ? { ampel: a, text: `Warte auf ${wer} …` }
      : { ampel: a, text: "Nicht mehr verbunden" };
  }

  /** Gastgeber: aus der Levelwahl zurueck in den Raum - nicht hinaus. */
  zumRaum(): void {
    if (!this.sitzung?.gastgeber || this.zustand.phase === "ende") return;
    this.zustand.phase = "verbunden";
    this.wechseln("menue", { fern: "warten" });
  }

  /** Gastgeber: aus dem Raum in die Levelwahl. */
  zurLevelwahl(): void {
    if (!this.sitzung?.gastgeber || this.zustand.phase === "ende") return;
    this.wechseln("auswahl", { spieler: 2, fern: true });
  }

  /** Bauen zu zweit: der Levelmaker schliesst sich an (oder ab, mit null). Was schon kam, bekommt er jetzt. */
  bauAnschliessen(a: BauAnschluss | null): void {
    this.bau = a;
    if (!a) return;
    const puffer = this.bauPuffer;
    this.bauPuffer = [];
    for (const n of puffer) a.nachricht(n);
  }

  private bauNachricht(n: BauNachricht): void {
    if (this.bau) { this.bau.nachricht(n); return; }
    if (this.bauPuffer.length < 64) this.bauPuffer.push(n);
    // Der Gastgeber baut: Der Gast geht in den Levelmaker, auch wenn er ueber "Zu zweit" kam.
    if (n.art === "bauen" && this.sitzung && !this.sitzung.gastgeber) { this.modus = "bauen"; this.zumBauen(); }
  }

  /** In den Levelmaker, zu zweit (ADR 0102). Der Lauf, wenn einer laeuft, gibt die Steuerung zurueck. */
  private zumBauen(): void {
    this.zustand.phase = this.zustand.phase === "ende" ? "ende" : "verbunden";
    this.schleifeAus();
    this.anschluss?.loslassen();
    this.anschluss = null;
    const aktivSzene = this.game.scene.getScenes(true)[0];
    if (aktivSzene?.sys.settings.key === "levelmaker") return;
    if (aktivSzene) void levelmakerOeffnen(aktivSzene, { zusammen: true });
  }

  /** Die Szene, die gerade laeuft (fuer den Levelmaker zu zweit, wenn er zurueck will). */
  aktiveSzene(): Phaser.Scene | null { this.schleifeAus(); return this.game.scene.getScenes(true)[0] ?? null; }

  oeffnen(): void { this.treff.oeffnen(); }
  beitreten(code: readonly Raumzeichen[]): void { this.treff.beitreten(code); }
  beobachten(tun: () => void): () => void { this.beobachter.add(tun); return () => this.beobachter.delete(tun); }

  /** Endgueltig gehen, von wo auch immer. */
  verlassen(): void {
    if (this.sitzung && this.sitzung.verbindung !== "zu") this.sitzung.verlassen();
    else this.schliessen("verlassen");
  }

  // --- LEITUNG ----------------------------------------------------------------------------

  private vomTreff(e: TreffEreignis): void {
    const s = this.sitzung;
    switch (e.art) {
      case "raum":
        this.zustand.code = e.code;
        this.zustand.platz = e.platz;
        this.zustand.phase = "raum";
        this.sitzung = this.sitzungBauen(e.platz);
        if (e.andere) this.sitzung.partnerDa();
        break;
      case "da": s?.partnerDa(); break;
      case "weg": s?.partnerWeg(); break;
      case "zurueck": s?.partnerZurueck(); break;
      case "getrennt": s?.getrennt(); break;
      case "wieder": s?.wiederverbunden(e.andere); break;
      case "zu": {
        // Gegangen oder nicht wiedergekommen ist der andere; abgelaufen oder Dienstende schliesst der Treff.
        const ende = e.grund === "verlassen" || e.grund === "weg" ? "partner-verlassen" : e.grund === "getrennt" ? "verbindung" : "treff-zu";
        if (e.grund === "abgelaufen") this.zustand.fehler = "abgelaufen";
        if (s) s.raumZu(ende); else this.schliessen(ende);
        break;
      }
      case "fehler": this.zustand.fehler = e.grund; this.schliessen("verbindung"); break;
      case "nachricht": s?.empfangen(e.daten); break;
    }
    this.geaendert();
  }

  private sitzungBauen(platz: 0 | 1): Sitzung {
    const ich = aktiv();
    const name = Math.max(0, alleNamen().indexOf(ich.name));
    const sitzung = new Sitzung({
      platz, bau: __SPIEL_BAU__, name, zahl: ich.zahl,
      // Der eigene Look als Kennungen (ADR 0086). Er gilt fuer den ganzen Raum: Den Fanshop
      // erreicht man erst wieder nach "Raum verlassen".
      look: meineLookKennungen(),
      // Der Name vom Betreiber samt Signatur, nur wenn dieses Geraet ihn selbst geprueft hat (ADR 0103, Nachtrag).
      betreiberName: () => treffName(),
      senden: (n) => this.treff.senden(n),
      schliessen: () => this.treff.schliessen(),
      uhr: () => performance.now(),
      startwert: () => this.pruef.startwert ?? freierStartwert(),
      packer: PACKER,
      levelPruefsumme: (level) => {
        // Beim Bauen ist das Level der Bau, wie er gerade ist: erst hinstellen, dann vergleichen.
        if (this.modus === "bauen" && level === BAUPLAN_LEVEL) return this.bau?.levelVorbereiten() ?? null;
        const l = levelEintrag(level);
        return l ? levelPruefsumme(l.daten as unknown as Record<string, unknown>) : null;
      },
      naechstesLevel: (level) => naechstesLevel(level)?.name ?? null,
      melden: (m) => { this.meldungen.push(m); if (this.meldungen.length > 200) this.meldungen.shift(); },
      spiel: {
        laufBeginnen: (start) => this.laufBeginnen(start.level, start.startwert, start.ab ?? 0),
        zurWahl: () => this.zurWahl(),
        ende: (grund) => this.schliessen(grund),
        emote: (p, nr) => this.anschluss?.anzeige.emote(p, nr, performance.now()),
        geschafft: () => this.anschluss?.geschafft() ?? false,
        geaendert: () => this.geaendert(),
      },
    });
    sitzung.bauHoerer = (n) => this.bauNachricht(n);
    sitzung.lokal = (bild) => {
      const f = this.pruef.folge;
      if (f) return f[bild] ?? 0;
      return this.anschluss?.anzeige.lesen() ?? 0;
    };
    return sitzung;
  }

  private geaendert(): void {
    const s = this.sitzung;
    if (s) {
      this.zustand.verbindung = s.verbindung;
      // Ist die Signatur des anderen noch nicht geprueft, kommt die Pruefung mit geaendert() wieder hierher.
      this.zustand.partner = s.partner ? fremderName(s.partner.bname, () => this.geaendert()) ?? nameVon(s.partner) : null;
      // Beide da, gleicher Bau: der Gastgeber waehlt das Level, der Gast wartet darauf.
      if (s.verbindung === "verbunden" && this.zustand.phase === "raum") {
        this.zustand.phase = "verbunden";
        // Beim Bauen bleibt der Gastgeber im Levelmaker; der Gast kommt dorthin (ADR 0102).
        if (this.modus === "bauen") { if (!s.gastgeber) this.zumBauen(); }
        else this.zumWahl = true;
      }
    }
    this.bau?.geaendert();
    this.anzeigen();
    for (const b of [...this.beobachter]) b();
    if (this.zumWahl) { this.zumWahl = false; this.zurWahl(); }
  }

  // --- SZENEN -----------------------------------------------------------------------------

  /** Die laufende Szene durch `key` ersetzen. Die Szene "probe" gibt vorher die Steuerung zurueck. */
  private wechseln(key: string, daten: object): void {
    this.schleifeAus();
    this.anschluss?.loslassen();
    this.anschluss = null;
    const aktivSzene = this.game.scene.getScenes(true)[0];
    if (aktivSzene) aktivSzene.scene.start(key, daten);
    else this.game.scene.start(key, daten);
  }

  private zurWahl(): void {
    if (!this.sitzung) return;
    if (this.modus === "bauen") { this.zumBauen(); return; }
    this.zustand.phase = "verbunden";
    if (this.sitzung.gastgeber) this.wechseln("auswahl", { spieler: 2, fern: true });
    else this.wechseln("menue", { fern: "warten" });
  }

  private laufBeginnen(level: string, startwert: number, ab: number): void {
    this.zustand.phase = "lauf";
    this.letzterLauf = null;
    this.schleifeAus();
    this.anschluss?.loslassen();
    this.anschluss = null;
    // Wie ein Bot-Lauf (bot-folge.ts, `neustart`): Startwert ankuendigen, dann starten.
    // Die Szene ruft `fernSzeneDa`, sobald sie steht und Phasers Schleife schlaeft.
    const probe = this.game.scene.getScene("probe") as unknown as { messungAnkuendigen(s: number): string };
    probe.messungAnkuendigen(startwert);
    const aktivSzene = this.game.scene.getScenes(true)[0];
    // Beim Bauen ist es ein Probieren (ADR 0102): keine Punkte, keine Bestenliste, zurueck zum Bauen.
    // `ab` nur von dort ("Ab hier", Nachtrag zu ADR 0094); ein Lauf online zu zweit beginnt immer am Start.
    const daten = this.modus === "bauen"
      ? { level, spieler: 2, fern: true, probieren: { ab, zurueck: { entwurf: "", sicht: 0, zusammen: true } } }
      : { level, spieler: 2, fern: true };
    if (aktivSzene) aktivSzene.scene.start("probe", daten); else this.game.scene.start("probe", daten);
  }

  /** Aus create() der Szene "probe": Sie steht, die Schleife schlaeft. */
  szeneDa(a: FernSzenenAnschluss): void {
    this.anschluss = a;
    const s = this.sitzung;
    if (!s) return;
    s.szeneBereit({ summe: () => a.summe(), standSichern: () => a.standSichern(), standLaden: (t) => a.standLaden(t) });
    this.zuletzt = null; this.akku = 0; this.vorher.clear();
    addEventListener("keydown", this.tasteHoeren);
    this.raf = requestAnimationFrame(this.schleife);
    this.anzeigen();
  }

  /** Die Sitzung ist vorbei: ins Menue, das sagt, warum. Allein weiter bleibt man im Level. */
  private schliessen(grund: SitzungsEnde): void {
    if (this.zustand.phase === "ende") return;
    this.zustand.phase = "ende";
    this.zustand.ende = grund;
    this.pulsAus();
    this.treff.schliessen();
    // Beim Bauen sagt der Levelmaker, was war: Der Halter baut allein weiter, der Gast geht zur Liste.
    if (this.modus === "bauen" && this.bau) {
      this.schleifeAus();
      this.anschluss?.loslassen();
      this.anschluss = null;
      this.bau.ende(grund);
    } else this.wechseln("menue", { fern: "ende" });
    for (const b of [...this.beobachter]) b();
  }

  // --- DIE SCHLEIFE ---------------------------------------------------------------------------

  /*
   * DER TAKT (ADR 0077). Die vergangene Zeit, mal dem Tempo des Gleichlaufs (wer vorn
   * liegt, rechnet ein paar Prozent langsamer), wird angespart; je volle 1/60 s ein
   * Spielbild, hoechstens drei je Browserbild - so haelt auch ein Handy mit 25 Bildern
   * je Sekunde mit, ohne dass ein langer Ruckler auf einmal nachgerechnet wird. Fehlt
   * die Eingabe des anderen, wird gewartet und hoechstens ein Bild angespart.
   *
   * Gezeichnet wird einmal je Browserbild, mit dem, was vom Angesparten uebrig ist:
   * Figuren und Kamera stehen dann dort, wo sie zwischen zwei Spielbildern waeren
   * (spiel/fluessig.ts). Bis zum 29.12.2026 stand online jedes Spielbild auf einem
   * 120-Hz-Schirm zweimal, und auf einem langsamen Handy wechselten Bilder mit einem
   * und mit zwei Schritten ungeglaettet ab.
   */
  private schleife = (jetzt: number): void => {
    this.raf = null;
    const a = this.anschluss, s = this.sitzung;
    if (!a || !s) return;
    this.raf = requestAnimationFrame(this.schleife);
    s.takt();
    this.bedienen();
    if (this.anschluss !== a) return;   // eine Taste hat den Lauf beendet
    const gl = s.gleichlauf;
    if (this.zuletzt !== null) bildGemessen(jetzt - this.zuletzt);
    const dt = this.zuletzt === null ? BILD_MS : Math.min(100, jetzt - this.zuletzt);
    this.zuletzt = jetzt;
    const tempo = this.pruef.tempo;
    const hoechstens = Math.max(3, Math.ceil(2 * tempo));
    this.akku = Math.min(this.akku + dt * tempo * (gl?.tempo() ?? 1), BILD_MS * hoechstens);
    let gerechnet = 0, gezeichnet = false;
    while (gl && this.akku >= BILD_MS - 0.5 && gerechnet < hoechstens && gl.bild < this.pruef.haltBei) {
      const m = gl.bildHolen();
      if (!m) break;
      this.akku -= BILD_MS;
      gerechnet++;
      // Gerechnet wird gleich hier, Bild fuer Bild: nachBild() vergleicht die Summe dieses Bildes.
      const letztes = gerechnet >= hoechstens || this.akku < BILD_MS - 0.5;
      a.rechnen(m[0], m[1], letztes, Math.max(0, this.akku));
      gezeichnet = letztes;
      gl.nachBild();
      if (!this.letzterLauf && a.geschafft()) {
        this.letzterLauf = s.aufzeichnung("geschafft", a.summe());
        if (this.modus === "bauen" && this.letzterLauf) this.bau?.geschafft(this.letzterLauf);
      }
      if (letztes) break;
    }
    // Gewartet (oder abgebrochen): hoechstens ein Bild ansparen, damit es danach nicht springt.
    if (!gezeichnet) {
      if (!gerechnet) this.akku = Math.min(this.akku, BILD_MS);
      a.zeichnen(Math.min(Math.max(0, this.akku), BILD_MS));
    }
    gl?.abschicken();
    a.anzeige.stellen(jetzt);
    this.anzeigen();
  };

  private schleifeAus(): void {
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.raf = null;
    removeEventListener("keydown", this.tasteHoeren);
  }

  // --- BEDIENUNG ------------------------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    if (ev.repeat) return;
    if (ev.key === "1" || ev.key === "2" || ev.key === "3") { this.sitzung?.emote(Number(ev.key) - 1); return; }
    const f = this.sitzung?.frage, gefragt = !!f && f.von !== this.sitzung!.platz, wartet = !!f && !gefragt;
    // Fragt der andere: Enter ist ja, Esc ist nein. Wartet man selbst: Esc nimmt die Frage zurueck.
    if (gefragt && ev.key === "Enter") this.sitzung!.antworten(true);
    else if (gefragt && ev.key === "Escape") this.sitzung!.antworten(false);
    else if (wartet && ev.key === "Escape") this.sitzung!.frageAbbrechen();
    else if (ev.key === "r" || ev.key === "R") this.wunsch("nochmal");
    else if (ev.key === "Enter") this.wunsch("weiter");
    else if (ev.key === "Escape") this.wunsch("auswahl");
  }

  /** Je Browserbild: Touch-Befehle, Gamepad-Knoepfe und angetippte Emotes. */
  private bedienen(): void {
    const a = this.anschluss;
    if (!a) return;
    const jetzt = new Set<string>();
    for (const k of ["nochmal", "weiter", "auswahl"] as const) if (a.befehl(k)) jetzt.add(k);
    const pad = navigator.getGamepads?.()[0];
    // Y, LB, RB: die drei Emotes. Start: wie Enter. Fragt der andere: A ja, B nein.
    if (pad) for (const [knopf, was] of [[3, "e0"], [4, "e1"], [5, "e2"], [9, "weiter"], [0, "a"], [1, "b"]] as const)
      if (pad.buttons[knopf]?.pressed) jetzt.add(was);
    const neu = [...jetzt].filter((k) => !this.vorher.has(k));
    this.vorher = jetzt;
    const s = this.sitzung, gefragt = (): boolean => !!s?.frage && s.frage.von !== s.platz;
    // Das Rot (Taste B, Knopf X) heisst "nein", solange der andere fragt, und
    // "doch nicht", solange man selbst auf eine Antwort wartet: dieselbe Stelle, derselbe Sinn.
    const rot = (): void => { if (gefragt()) s!.antworten(false); else if (s?.frage) s.frageAbbrechen(); };
    for (const k of neu) {
      if (k === "a") { if (gefragt()) s!.antworten(true); }
      else if (k === "b") rot();
      else if (k.startsWith("e")) s?.emote(Number(k.slice(1)));
      else this.wunsch(k as Wunschtaste);
    }
    for (const t of a.anzeige.abholen()) {
      if (t === "allein") s?.alleinWeiter();
      else if (t === "ja") { if (gefragt()) s!.antworten(true); }
      else if (t === "nein") rot();
      else if (t === "abbrechen") s?.frageAbbrechen();
      else if (typeof t === "number" && t >= 0 && t < EMOTES) s?.emote(t);
    }
  }

  private wunsch(was: Wunschtaste): void {
    const s = this.sitzung, a = this.anschluss;
    if (!s || !a) return;
    // Wartet das Spiel auf den anderen, heisst Enter: nicht mehr warten.
    if (was === "weiter" && this.wartetAufIhn()) { s.alleinWeiter(); return; }
    // Verbunden: eine Frage an den anderen (ADR 0076). Fragt er gerade dasselbe, ist das ja.
    if (s.verbindung !== "allein") { s.fragen(was); this.anzeigen(); return; }
    // Beim Bauen geht es allein zurueck in den Levelmaker; die Sitzung ist vorbei.
    if (this.modus === "bauen") { this.schliessen("partner-verlassen"); return; }
    // Allein weiter ist es ein Spiel wie jedes andere: Die Online-Sitzung ist vorbei.
    const level = s.start?.level;
    if (!level || (was === "weiter" && !a.geschafft())) return;
    // Allein geht ein Koop-Level nicht los: Nach der Schleuse fuehrt "weiter" dann zur Auswahl (ADR 0091).
    const n = naechstesLevel(level);
    const ziel = was === "nochmal" ? { key: "probe", daten: { level, spieler: 1 } }
      : was === "weiter" && n && startbar(n.daten, 1) ? { key: "probe", daten: { level: n.name, spieler: 1 } }
      : { key: "auswahl", daten: { level, spieler: 1 } };
    this.zustand.phase = "ende";
    this.zustand.ende = "fertig";
    this.wechseln(ziel.key, ziel.daten);
    fern = null;
  }

  // --- ANZEIGE ---------------------------------------------------------------------------------

  private anzeigen(): void {
    const a = this.anschluss, s = this.sitzung;
    if (!a || !s) return;
    const wer = this.zustand.partner ?? "Der andere Wolf";
    const zeichen = this.zeichenStand();
    // Kurz weg ist auch, wessen Tab schlaeft: Die Leitung steht, aber es kommt nichts (ADR 0076).
    if (s.verbindung === "partner-weg" || (s.verbindung === "verbunden" && this.wartetAufIhn())) {
      a.anzeige.zeigen({ zeichen, warten: `${wer} ist kurz weg.\nWir warten noch ${restText(s.wartenNoch)}.`, frage: null, emotes: false });
      return;
    }
    switch (s.verbindung) {
      case "getrennt":
        a.anzeige.zeigen({ zeichen, warten: `Die Verbindung ist weg.\nWir versuchen es noch ${restText(s.wartenNoch)}.`, frage: null, emotes: false });
        return;
      case "allein":
        a.anzeige.zeigen({ zeichen: { ampel: "rot", text: tastenHinweise() ? "Allein weiter   ·   R: nochmal   ·   Esc: Level" : "Allein weiter" },
          warten: null, frage: null, emotes: false });
        return;
      default:
        a.anzeige.zeigen({ zeichen, warten: null, frage: this.frageTafel(), emotes: true });
    }
  }

  /**
   * Wartet das Spiel gerade auf den anderen? Abriss gemeldet, eigene Leitung weg,
   * oder der Lauf steht seit STOCKT_ZEIGEN_MS, weil von ihm nichts kommt.
   */
  private wartetAufIhn(): boolean {
    const s = this.sitzung;
    if (!s) return false;
    if (s.verbindung === "partner-weg" || s.verbindung === "getrennt") return true;
    return s.verbindung === "verbunden" && !!this.anschluss && s.stockt >= STOCKT_ZEIGEN_MS;
  }

  /** Die Tafel zur offenen Frage, oder kurz danach, was daraus wurde (ADR 0076). */
  private frageTafel(): FrageTafel | null {
    const s = this.sitzung;
    if (!s) return null;
    const wer = this.zustand.partner ?? "Der andere Wolf", f = s.frage;
    if (f && f.von !== s.platz) return { art: "gefragt", zeichen: FRAGE_BILD[f.was].zeichen, text: `${wer} ${FRAGE_BILD[f.was].will}` };
    // Am Ziel braucht es kein Ja; das Warten auf den Gastgeber dauert nur einen Weg uebers Netz.
    if (f && this.anschluss?.geschafft()) return null;
    if (f) return { art: "wartet", zeichen: FRAGE_BILD[f.was].zeichen, text: `Warte auf ${wer} …` };
    const aus = s.ausgang;
    if (aus && performance.now() - aus.seit < AUSGANG_MS)
      return { art: "meldung", zeichen: "✗", text: aus.was === "abgelehnt" ? `${wer} sagt nein.` : `${wer} hat nicht geantwortet.` };
    return null;
  }
}

/** Die eine Sitzung, oder null. */
let fern: FernSpiel | null = null;

/** Warum eine Sitzung endete oder nicht zustande kam - in Kinderworten (Menue und Levelmaker zu zweit). */
export function fernEndeText(z: FernZustand | null): string {
  return z?.ende === "partner-verlassen" ? `${z.partner ?? "Der andere Wolf"} hat den Raum verlassen.`
      : z?.ende === "bau" ? "Eure Spiele haben nicht die gleiche Version. Ladet beide das Spiel neu."
      : z?.ende === "level" ? "Dieses Level kennt das andere Gerät nicht. Ladet beide das Spiel neu."
      : z?.ende === "zu-oft-abgewichen" ? "Eure Spiele sind durcheinandergekommen. Versucht es noch einmal."
      : z?.fehler === "unbekannt" ? "Diesen Raum gibt es nicht. Stimmen die drei Bilder?"
      : z?.fehler === "voll" ? "In diesem Raum spielen schon zwei."
      : z?.fehler === "zu-oft" ? "Zu viele Versuche. Warte ein paar Minuten."
      : z?.fehler === "abgelaufen" ? "Die Zeit für diesen Raum ist um."
      : z?.fehler === "fassung" ? "Deine Spielversion passt nicht zum Server. Lade das Spiel neu."
      : z?.fehler === "netz" ? "Die Onlineverbindung geht gerade nicht. Versucht es später noch mal."
      : z?.ende === "treff-zu" ? "Der Raum wurde geschlossen. Öffnet einen neuen."
      : "Die Verbindung ist abgebrochen.";
}

export function fernSitzung(): FernSpiel | null { return fern; }
export type { FernSpiel };

/** Raum oeffnen oder beitreten. Eine alte Sitzung geht dabei zu Ende. `bauen`: im Levelmaker zu zweit (ADR 0102). */
export function fernStarten(game: Phaser.Game, wie: ({ art: "oeffnen" } | { art: "beitreten"; code: readonly Raumzeichen[] }) & { bauen?: boolean }): FernSpiel | null {
  const adresse = treffAdresse();
  if (!adresse) return null;
  fern?.verlassen();
  fern = new FernSpiel(game, adresse);
  if (wie.bauen) fern.modus = "bauen";
  if (wie.art === "oeffnen") fern.oeffnen(); else fern.beitreten(wie.code);
  return fern;
}

/** Fuer das Menue: nach einem Ende den Zustand vergessen. */
export function fernVergessen(): void {
  if (fern && fern.zustand.phase !== "ende") fern.verlassen();
  fern = null;
}

/** Fuer szene-probe.ts: Laeuft gerade ein Lauf online an? */
export const fernLaeuft = (): boolean => fern?.zustand.phase === "lauf";

/** Aus create() der Szene "probe". */
export function fernSzeneDa(a: FernSzenenAnschluss): void { fern?.szeneDa(a); }

/** Fuer die Levelauswahl (Gastgeber). */
export function fernLevelWaehlen(level: string): void { fern?.sitzung?.levelWaehlen(level); }

/** Die Verbindungsanzeige fuer Menue und Levelwahl: null ohne Sitzung (spiel/verbindung-zeichen.ts). */
/**
 * Die Restzeit fuer ein Kind: ab einer Minute in ganzen Minuten, darunter in Sekunden.
 * "Noch 1:45" liest ein Kind mit sieben nicht.
 */
function restText(ms: number | null): string {
  const s = Math.ceil((ms ?? 0) / 1000);
  if (s > 60) { const m = Math.ceil(s / 60); return `${m} Minuten`; }
  return s === 1 ? "1 Sekunde" : `${s} Sekunden`;
}

export const fernZeichen = (): ZeichenStand | null => fern?.zeichenStand() ?? null;

/**
 * PRUEFHAKEN, nur im Entwicklungsbau (werkzeug/fern-pruefen.mjs): Raeume oeffnen
 * und betreten ohne Menue, feste Tasten statt der Geraete, Zustand lesen.
 */
export function fernHakenEinbauen(game: Phaser.Game): void {
  const folgeMasken = (folge: Array<{ t: string; n: number }>, platz: 0 | 1): number[] => {
    const m = [0];
    for (const { t, n } of folge) {
      const k = tastenAus(t), e = platz === 0 ? k : k.zwei;
      const b = e ? (e.links ? 1 : 0) | (e.rechts ? 2 : 0) | (e.springen ? 4 : 0) | (e.hocken ? 8 : 0) | (e.schiessen ? 16 : 0) : 0;
      for (let i = 0; i < n; i++) m.push(b);
    }
    return m;
  };
  (globalThis as unknown as { fernhaken: object }).fernhaken = {
    oeffnen: () => { fernStarten(game, { art: "oeffnen" }); },
    beitreten: (code: Raumzeichen[]) => { fernStarten(game, { art: "beitreten", code }); },
    treff: (adresse: string) => { pruefAdresse = adresse; },
    pruefen: (o: { folge?: Array<{ t: string; n: number }>; haltBei?: number; tempo?: number; startwert?: number }) => {
      if (!fern) return "keine Sitzung";
      const platz = fern.zustand.platz ?? 0;
      if (o.folge) fern.pruef.folge = folgeMasken(o.folge, platz);
      if (o.haltBei !== undefined) fern.pruef.haltBei = o.haltBei;
      if (o.tempo !== undefined) fern.pruef.tempo = o.tempo;
      if (o.startwert !== undefined) fern.pruef.startwert = o.startwert;
      return "ok";
    },
    levelWaehlen: (level: string) => fernLevelWaehlen(level),
    zustand: () => {
      const s = fern?.sitzung, gl = s?.gleichlauf;
      return fern ? {
        ...fern.zustand, code: fern.zustand.code ? raumCodeText(fern.zustand.code) : null,
        bild: gl?.bild ?? 0, laeuft: !!gl, stand: gl?.stand() ?? null, start: s?.start ?? null,
        rundlauf: s?.rundlauf ?? [], meldungen: fern.meldungen.filter((m) => m.art !== "rundlauf"),
        geschafft: !!fern.letzterLauf,
        frage: s?.frage ? { von: s.frage.von, was: s.frage.was } : null, ausgang: s?.ausgang?.was ?? null,
        ampel: s?.ampel ?? null, zeichen: fern.zeichenStand(), namen: fern.namen(),
        partnerLook: s?.partner?.look ?? null,
        szene: game.scene.getScenes(true).map((x) => x.sys.settings.key).join(),
      } : null;
    },
    aufzeichnung: (ende: "geschafft" | "abgebrochen" = "abgebrochen") => {
      const s = fern?.sitzung;
      if (fern?.letzterLauf && ende === "geschafft") return fern.letzterLauf;
      const a = (s?.gleichlauf && (game.scene.getScene("probe") as unknown as { zustandsPruefsumme(): string })) || null;
      return s && a ? s.aufzeichnung(ende, a.zustandsPruefsumme()) : null;
    },
    verstellen: () => { (fern as unknown as { anschluss: FernSzenenAnschluss | null } | null)?.anschluss?.verstellen(); },
    emote: (nr: number) => fern?.sitzung?.emote(nr),
    fragen: (was: Wunschtaste) => fern?.sitzung?.fragen(was),
    antworten: (ja: boolean) => fern?.sitzung?.antworten(ja),
    frageAbbrechen: () => fern?.sitzung?.frageAbbrechen(),
    zumRaum: () => fern?.zumRaum(),
    zurLevelwahl: () => fern?.zurLevelwahl(),
    alleinWeiter: () => fern?.sitzung?.alleinWeiter(),
    verlassen: () => fern?.verlassen(),
  };
}
