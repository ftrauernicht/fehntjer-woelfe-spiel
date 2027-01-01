/**
 * ONLINE ZU ZWEIT: DER EINGABE-GLEICHLAUF (ADR 0058) - ohne Phaser, ohne Netz.
 *
 * Beide Geraete rechnen das ganze Spiel selbst, beide mit zwei Woelfen. Ueber die
 * Leitung gehen nur die Tasten je Bild (ein Byte je Spieler, `alsByte`). Was ein
 * Kind in Bild f drueckt, gilt in Bild f + D, auf beiden Geraeten; ein Bild wird
 * erst gerechnet, wenn beide Eingaben dafuer da sind. Weil jeder Browser aus
 * denselben Tasten dieselben Bits rechnet (ADR 0050, Befund C1), laufen beide
 * Spiele gleich, ohne dass je ein Spielstand reisen muss.
 *
 * Muss er doch: Alle SUMME_ALLE Bilder schicken beide ihre Pruefsumme, der
 * Gastgeber vergleicht. Weicht sie ab, sichert er seinen Stand und schickt ihn;
 * der Gast laedt ihn und rechnet von dort weiter. Die Eingaben danach behaelt er,
 * sie haengen nicht vom Stand ab.
 *
 * Diese Klasse kennt weder Phaser noch WebSocket. Was sie vom Spiel braucht, steht
 * in `FernSzene`, was sie verschickt, geht an `senden`. So laesst sie sich in Node
 * mit einem nachgebauten Spiel pruefen (werkzeug/fern-logik-pruefen.mjs), mit
 * kuenstlicher Laufzeit, Stau und Abriss.
 *
 * Bilder zaehlen ab 1, wie in einer Folge (bot-folge.ts): Bild 1 ist das erste
 * nach create(). Die Eingaben fuer Bild 1 bis D nimmt jedes Geraet beim Start.
 */
import {
  EINGABE_BILDER, eingabeKodieren, eingabeLesen, standKodieren, standLesen, type Steuer,
} from "./fern-protokoll.ts";

/** Alle so viele Bilder eine Pruefsumme: einmal je Sekunde (ADR 0058). */
export const SUMME_ALLE = 60;
/**
 * Eingabeverzoegerung in Bildern: erlaubt 3 bis 8, ohne Messung 4. Bis zum
 * 29.12.2026 hoechstens 5 (83 ms) - zu wenig fuer den Weg Handy - Treff - Geraet:
 * Schon von einem Festnetzanschluss aus brauchte jede zehnte Nachricht ueber den
 * echten Treff hin und zurueck mehr als 110 ms, und jede verspaetete Eingabe hielt
 * beide Spiele an (ADR 0077).
 */
export const VERZOEGERUNG = { kleinste: 3, standard: 4, groesste: 8 } as const;
/** Ein Bild in ms. */
export const BILD_MS = 1000 / 60;
/** So viele Neu-Synchronisationen in NEU_SYNC_FENSTER_MS beenden das Spiel. */
export const NEU_SYNC_HOECHSTENS = 3;
export const NEU_SYNC_FENSTER_MS = 5 * 60 * 1000;

/**
 * D aus der gemessenen Laufzeit hin und zurueck: die halbe Ping-Zeit in Bildern,
 * plus zwei (eins fuers Abschicken, eins fuers Abholen, beides je Browserbild),
 * begrenzt auf 3 bis 8. Ohne Messung 4.
 */
export function verzoegerungAus(rundlaufMs: number | null): number {
  if (rundlaufMs === null || !Number.isFinite(rundlaufMs) || rundlaufMs < 0) return VERZOEGERUNG.standard;
  return Math.max(VERZOEGERUNG.kleinste, Math.min(VERZOEGERUNG.groesste, Math.ceil(rundlaufMs / 2 / BILD_MS) + 2));
}

/** Was der Gleichlauf vom Spiel braucht. */
export interface FernSzene {
  /** Pruefsumme ueber die ganze Welt, 8 Hex-Zeichen (SzeneProbe.zustandsPruefsumme). */
  summe(): string;
  /** Den vollen Stand als JSON-Text (spiel/spielstand.ts). */
  standSichern(): string;
  /** Einen Stand laden; danach ist `bild` das zuletzt gerechnete Bild. */
  standLaden(text: string, bild: number): void;
}

/** Packen fuer den Stand: im Browser CompressionStream("deflate-raw"), in Node zlib. */
export interface Packer {
  packen(text: string): Promise<Uint8Array>;
  entpacken(daten: Uint8Array): Promise<string>;
}

/**
 * GLEICHER TAKT (ADR 0077). Laeuft ein Geraet dem anderen voraus, kommen dort die
 * Eingaben des anderen knapp oder zu spaet, und es haelt an. Bei einem Handy, das
 * dauerhaft nicht mehr als, sagen wir, 45 Spielbilder je Sekunde schafft, geschieht das
 * alle paar Bilder. Darum misst jedes Geraet, wie weit es vorn liegt und wie schnell der
 * andere vorankommt (`taktMessen`). Wer mehr als TAKT_SPIEL Bilder vorn liegt, rechnet im
 * Tempo des anderen, je Bild darueber noch TAKT_JE_BILD langsamer, hoechstens bis
 * TAKT_LANGSAMSTE (`tempo`), und bleibt dabei, bis er hinten liegt. Wer hinten liegt,
 * rechnet in Echtzeit; schneller als Echtzeit rechnet keiner. So bestimmt der Langsamere
 * das Tempo, und das Spiel kehrt von selbst zur Echtzeit zurueck, sobald er mitkommt.
 * Schneller aufholen liesse sich nur mit beidseitigem Regeln - das lief in der Pruefung bei
 * schwankender Laufzeit fuer beide zu schnell und brachte mehr Warten statt weniger.
 */
export const TAKT_SPIEL = 1.5;
export const TAKT_JE_BILD = 0.03;
export const TAKT_LANGSAMSTE = 0.5;
/** Ueber so viele ms wird gemessen, wie schnell der andere vorankommt. */
const TAKT_FENSTER_MS = 2000;
/** So viele Laufzeiten zaehlen fuer D; genommen wird die zweitgroesste (Schwankung, nicht Ausreisser). */
const LAUFZEITEN = 8;
/** So oft hintereinander muss ein kleineres D reichen, bevor es kleiner wird. */
const KLEINER_NACH = 4;

export interface LaufStart {
  lauf: number; level: string; levelPruefsumme: string; startwert: number; verzoegerung: number;
  /** Probieren "Ab hier" aus dem Levelmaker: an dieser Rettungsfahne (Nachtrag zu ADR 0094). Fehlt: am Start. */
  ab?: number;
}

/** Was der Gleichlauf nach aussen meldet (Anzeige, Pruefwerkzeug). */
export type Meldung =
  | { art: "abweichung"; bild: number; meine: string; seine: string }
  | { art: "stand-gesendet"; bild: number; bytes: number }
  | { art: "stand-geladen"; bild: number }
  | { art: "gleich-nach-laden"; bild: number }
  | { art: "zu-oft-abgewichen" };

/**
 * EIN LAUF ONLINE, wie die Bestenliste ihn nachspielt: dieselbe Form wie eine
 * feste Folge zu zweit (`probe/<level>-zuzweit.json`, werkzeug/folge-zuzweit.mjs),
 * dazu was nur online anfaellt. Nachspielen: `botFolge(null, folge, { startwert,
 * pruefAlle: 60 })` in einer Szene mit `?spieler=2`; gleich ist der Lauf, wenn die
 * Endsumme stimmt. Beschrieben in probe/archiv-schema.md, Abschnitt 5.
 */
export interface FernLauf {
  art: "fern-lauf";
  version: 1;
  level: string;
  levelPruefsumme: string;
  spieler: 2;
  startwert: number;
  /** Kennung des Baus; nur derselbe Bau rechnet sicher dasselbe. */
  bau: string;
  verzoegerung: number;
  /** Welches Geraet aufgezeichnet hat: 0 Gastgeber (Spieler 1), 1 Gast (Spieler 2). */
  platz: 0 | 1;
  ergebnis: {
    ende: "geschafft" | "abgebrochen";
    bilder: number;
    endPruefsumme: string;
    /** Die eigenen Summen alle 60 Bilder. Beim Gast vor einer Neu-Synchronisation die abgewichenen. */
    pruefsummen: string[];
    /** Ab diesem Bild hat der andere nichts mehr gedrueckt (Verbindung weg, allein weiter). */
    allein: { ab: number; platz: 0 | 1 } | null;
    neuSynchronisiert: number;
  };
  /** Tasten beider je Bild, verdichtet; "RJ|LS" wie in jeder Folge zu zweit. */
  folge: Array<{ t: string; n: number }>;
}

/** Bit -> Zeichen, in der Reihenfolge, in der bot-folge.ts `tastenZeichen` schreibt (R L J D S). */
const ZEICHEN: ReadonlyArray<[string, number]> = [["R", 1], ["L", 0], ["J", 2], ["D", 3], ["S", 4]];
const zeichen = (m: number): string => ZEICHEN.filter(([, bit]) => (m >> bit) & 1).map(([z]) => z).join("");
/** Zwei Masken als ein Bild einer Folge zu zweit: "RJ|LS", Spieler 2 nur, wenn er etwas drueckt. */
export function bildZeichen(m0: number, m1: number): string {
  const zwei = zeichen(m1);
  return zwei ? `${zeichen(m0)}|${zwei}` : zeichen(m0);
}

export interface GleichlaufWahl {
  platz: 0 | 1;
  start: LaufStart;
  bau: string;
  szene: FernSzene;
  packer: Packer;
  /** An das andere Geraet (ueber das Treff). */
  senden: (n: string | Uint8Array) => void;
  /** Was dieses Geraet fuer Bild `bild` drueckt (Maske wie `alsByte`). Live: die Geraete; Pruefung: eine Folge. */
  lokal: (bild: number) => number;
  uhr: () => number;
  melden?: (m: Meldung) => void;
}

export class Gleichlauf {
  readonly platz: 0 | 1;
  readonly start: LaufStart;
  /** Das zuletzt gerechnete Bild. */
  bild = 0;
  /** Zaehlt die Neu-Synchronisationen; Summen einer alten Epoche gelten nicht mehr. */
  epoche = 0;
  /** Spielt der andere nicht mehr mit? Ab welchem Bild, und welcher Platz. */
  allein: { ab: number; platz: 0 | 1 } | null = null;
  /**
   * Die eigene Eingabeverzoegerung, jetzt. Sie beginnt mit der aus dem Start und folgt
   * dann der Laufzeit (`taktMessen`). Jedes Geraet stellt nur seine eigene: Der andere
   * braucht fuer jedes Bild eine Maske, wann sie gedrueckt wurde, ist ihm gleich. Darum
   * aendert ein anderes D nichts am Spiel - beide rechnen dieselben Masken je Bild.
   */
  verzoegerung: number;
  /**
   * Vorsprung vor dem anderen in Bildern; null: noch nicht gemessen. `blick` ist, was dieses
   * Geraet allein misst, `vorsprung` nimmt den Blick des anderen dazu.
   */
  private vorsprung: number | null = null;
  blick: number | null = null;
  /** Wie schnell der andere vorankommt, 1 heisst Echtzeit; null: noch nicht gemessen. */
  private erTempo: number | null = null;
  /** Rechnet dieses Geraet gerade im Tempo des anderen (`tempo`)? */
  private folgt = false;
  /** Die letzten Messungen: Laufzeit, Vorsprung, und wann (Uhr) der andere bei welchem Bild war. */
  private messungen: Array<{ ms: number; v: number; t: number; seinBild: number }> = [];
  private laufzeiten: number[] = [];
  private kleiner = 0;
  /** Beendet (zu oft abgewichen): Es wird nichts mehr gerechnet. */
  aus = false;
  /** Seit wann (Uhr) das naechste Bild auf den anderen wartet; null, wenn es nicht wartet. */
  private wartetSeit: number | null = null;
  /** Masken je Spieler und Bild; ein Loch heisst: noch nicht da. */
  private masken: [number[], number[]] = [[], []];
  /** Bis zu diesem Bild sind die Masken eines Spielers lueckenlos da. */
  private bis: [number, number] = [0, 0];
  /** Bis zu diesem Bild sind die eigenen Masken verschickt. */
  private gesendetBis = 0;
  private summen = new Map<number, string>();
  private fremdeSummen = new Map<number, string>();
  private neuSyncs: number[] = [];
  private neuSyncZahl = 0;
  /** Gastgeber nach dem Verschicken eines Stands: wartet auf "geladen". */
  private wartetGeladen: { bild: number; summe: string; daten: Uint8Array | null } | null = null;
  /** Gast: Ein Stand wird gerade entpackt und geladen. */
  private laedt = false;
  private gestartet = false;

  private o: GleichlaufWahl;

  constructor(o: GleichlaufWahl) {
    this.o = o;
    this.platz = o.platz;
    this.start = o.start;
    this.verzoegerung = o.start.verzoegerung;
  }
  private get ich(): 0 | 1 { return this.platz; }
  private get er(): 0 | 1 { return this.platz === 0 ? 1 : 0; }
  get gastgeber(): boolean { return this.platz === 0; }

  /** Beide sind bereit: die eigenen Eingaben fuer Bild 1 bis D nehmen und schicken. */
  starten(): void {
    if (this.gestartet) return;
    this.gestartet = true;
    this.lokalBis(this.verzoegerung);
    this.abschicken();
  }

  /** Eigene Eingaben bis einschliesslich Bild `b` nehmen (je Bild einmal, nie zweimal). */
  private lokalBis(b: number): void {
    const m = this.masken[this.ich];
    while (this.bis[this.ich] < b) {
      const f = ++this.bis[this.ich];
      m[f] = this.o.lokal(f) & 31;
    }
  }

  /** Kann das naechste Bild gerechnet werden? */
  kannRechnen(): boolean {
    if (!this.gestartet || this.aus || this.laedt || this.wartetGeladen) return false;
    const f = this.bild + 1;
    return this.allein !== null || this.bis[this.er] >= f;
  }

  /**
   * Die Tasten beider fuer das naechste Bild - oder null, wenn es nicht geht.
   * Nimmt dabei die eigene Eingabe fuer Bild + D. Danach rechnet das Spiel genau
   * dieses eine Bild und ruft `nachBild`.
   */
  bildHolen(): [number, number] | null {
    if (!this.kannRechnen()) {
      if (this.gestartet && !this.aus) this.wartetSeit ??= this.o.uhr();
      return null;
    }
    this.wartetSeit = null;
    const f = this.bild + 1;
    this.lokalBis(f + this.verzoegerung);
    this.bild = f;
    const m = (p: 0 | 1): number => this.masken[p][f] ?? 0;
    return [m(0), m(1)];
  }

  /**
   * Eine Messung ueber Ping und Pong: Laufzeit hin und zurueck, das eigene Bild in der
   * Mitte zwischen Ping und Pong, welches Bild der andere beim Antworten hatte, und was er
   * selbst als seinen Vorsprung misst (`seinBlick`).
   */
  taktMessen(rundlaufMs: number, meinBild: number, seinBild: number, seinBlick: number | null = null): void {
    if (this.allein || this.aus || !(rundlaufMs >= 0)) return;
    this.laufzeiten.push(rundlaufMs);
    if (this.laufzeiten.length > LAUFZEITEN) this.laufzeiten.shift();
    const s = [...this.laufzeiten].sort((a, b) => a - b);
    const wunsch = verzoegerungAus(s[Math.max(0, s.length - 2)]!);
    // Groesser sofort, kleiner erst, wenn es eine Weile gereicht haette: Jedes Kleiner
    // laesst ein paar Bilder lang keine neue eigene Taste zu.
    if (wunsch > this.verzoegerung) { this.verzoegerung = wunsch; this.kleiner = 0; }
    else if (wunsch < this.verzoegerung && ++this.kleiner >= KLEINER_NACH) { this.verzoegerung--; this.kleiner = 0; }
    else if (wunsch >= this.verzoegerung) this.kleiner = 0;
    // Waehrend ein Stand reist, stehen die Bilder nicht fuer den Takt.
    if (this.laedt || this.wartetGeladen) { this.messungen = []; return; }
    const jetzt = this.o.uhr();
    this.messungen.push({ ms: rundlaufMs, v: meinBild - seinBild, t: jetzt - rundlaufMs / 2, seinBild });
    if (this.messungen.length > LAUFZEITEN) this.messungen.shift();
    // Wie bei einer Uhrzeit uebers Netz: Brauchten Hin- und Rueckweg verschieden lange, liegt
    // die Mitte daneben, um bis zur halben Laufzeit. Am wenigsten bei der schnellsten Antwort;
    // darum zaehlt von den letzten vier die mit der kleinsten Laufzeit.
    this.blick = this.messungen.slice(-4).reduce((a, b) => (b.ms < a.ms ? b : a)).v;
    // Dazu liegt jede Messung bei beiden gleich daneben: Gefragt wird oft vor dem Rechnen,
    // geantwortet danach. Allein gemessen hielten sich beide fuer zurueck. Die Haelfte des
    // Unterschieds beider Blicke hebt das auf.
    this.vorsprung = seinBlick === null ? this.blick : (this.blick - seinBlick) / 2;
    const alt = this.messungen.find((m) => jetzt - m.t <= TAKT_FENSTER_MS + 600) ?? this.messungen[0]!;
    const neu = this.messungen[this.messungen.length - 1]!;
    if (neu.t - alt.t >= TAKT_FENSTER_MS / 2)
      this.erTempo = Math.max(0, ((neu.seinBild - alt.seinBild) / (neu.t - alt.t)) * BILD_MS);
  }

  /** Wie schnell dieses Geraet gerade rechnen soll: 1 heisst Echtzeit, weniger heisst langsamer. */
  tempo(): number {
    const v = this.vorsprung;
    if (v === null || this.allein) return 1;
    // Ins Tempo des anderen erst ab TAKT_SPIEL Bildern Vorsprung, und dabei bleiben, bis es
    // klar hinten liegt: Die Messung schwankt um ein, zwei Bilder, und an einer einzigen Grenze
    // sprang ein Geraet sonst zwischen beidem hin und her - und lief bei jedem Sprung auf.
    if (v > TAKT_SPIEL) this.folgt = true;
    else if (v < -TAKT_SPIEL / 3) this.folgt = false;
    if (!this.folgt) return 1;
    const er = Math.min(1, this.erTempo ?? 1);
    return Math.max(TAKT_LANGSAMSTE, er * (1 - TAKT_JE_BILD * Math.max(0, v - TAKT_SPIEL)));
  }

  /** Wie lange das naechste Bild schon wartet, in ms (0: es wartet nicht). */
  stockt(): number { return this.wartetSeit === null ? 0 : this.o.uhr() - this.wartetSeit; }

  /** Nach jedem gerechneten Bild: Pruefsumme, wenn es Zeit ist. */
  nachBild(): void {
    if (this.bild % SUMME_ALLE !== 0) return;
    const summe = this.o.szene.summe();
    this.summen.set(this.bild, summe);
    if (this.allein) return;
    this.o.senden(JSON.stringify({ art: "summe", lauf: this.start.lauf, epoche: this.epoche, bild: this.bild, summe }));
    if (this.gastgeber) this.vergleichen(this.bild);
  }

  /** Was seit dem letzten Mal an eigenen Eingaben dazukam - einmal je Browserbild. */
  abschicken(): void {
    if (this.allein) return;
    this.eigeneSenden(this.gesendetBis + 1, this.bis[this.ich]);
    this.gesendetBis = Math.max(this.gesendetBis, this.bis[this.ich]);
  }

  private eigeneSenden(von: number, bis: number): void {
    const m = this.masken[this.ich];
    for (let a = von; a <= bis; a += EINGABE_BILDER) {
      const e = Math.min(bis, a + EINGABE_BILDER - 1);
      this.o.senden(eingabeKodieren(this.start.lauf, a, m.slice(a, e + 1)));
    }
  }

  // --- EMPFANGEN ---------------------------------------------------------------------

  /** Eine Eingabe-Nachricht des anderen. Doppeltes (nach dem Wiederverbinden) wird uebergangen. */
  eingabeEmpfangen(b: Uint8Array): void {
    const e = eingabeLesen(b);
    if (!e || e.lauf !== (this.start.lauf & 255)) return;
    const m = this.masken[this.er];
    for (let i = 0; i < e.masken.length; i++) {
      const f = e.erstesBild + i;
      if (m[f] === undefined) m[f] = e.masken[i]!;
    }
    while (m[this.bis[this.er] + 1] !== undefined) this.bis[this.er]++;
  }

  /** Steuernachrichten, die zu diesem Lauf gehoeren. */
  steuerEmpfangen(n: Steuer): void {
    if (!("lauf" in n) || n.lauf !== this.start.lauf) return;
    if (n.art === "summe") {
      if (n.epoche !== this.epoche) return;
      this.fremdeSummen.set(n.bild, n.summe);
      if (this.gastgeber) this.vergleichen(n.bild);
    } else if (n.art === "geladen") {
      const w = this.wartetGeladen;
      if (!this.gastgeber || !w || n.epoche !== this.epoche || n.bild !== w.bild) return;
      if (n.summe === w.summe) {
        this.wartetGeladen = null;
        this.o.melden?.({ art: "gleich-nach-laden", bild: n.bild });
      } else {
        // Auch der geladene Stand rechnet anders: noch einmal, das zaehlt mit.
        this.wartetGeladen = null;
        this.o.melden?.({ art: "abweichung", bild: n.bild, meine: w.summe, seine: n.summe });
        this.neuSynchronisieren();
      }
    } else if (n.art === "empfangen") {
      // Der andere war kurz weg: alles ab seinem Stand noch einmal.
      this.eigeneSenden(n.bis + 1, this.gesendetBis);
    }
  }

  /** Gast: ein Stand vom Gastgeber. */
  standEmpfangen(b: Uint8Array): void {
    const s = standLesen(b);
    if (!s || this.gastgeber || s.lauf !== (this.start.lauf & 255)) return;
    this.laedt = true;
    void this.o.packer.entpacken(s.gepackt).then((text) => {
      if (this.aus) return;
      this.o.szene.standLaden(text, s.bild);
      this.bild = s.bild;
      this.epoche = s.epoche;
      this.neuSyncZahl++;
      for (const k of [...this.summen.keys()]) if (k > s.bild) this.summen.delete(k);
      this.fremdeSummen.clear();
      this.laedt = false;
      // Fehlen eigene Eingaben bis hierher (der Gast lag zurueck), werden sie jetzt genommen.
      this.lokalBis(this.bild + this.verzoegerung);
      const summe = this.o.szene.summe();
      if (this.bild % SUMME_ALLE === 0) this.summen.set(this.bild, summe);
      this.o.senden(JSON.stringify({ art: "geladen", lauf: this.start.lauf, epoche: this.epoche, bild: this.bild, summe }));
      this.abschicken();
      this.o.melden?.({ art: "stand-geladen", bild: this.bild });
    }, () => { this.laedt = false; });
  }

  // --- VERGLEICHEN UND NEU SYNCHRONISIEREN ------------------------------------------------

  private vergleichen(bild: number): void {
    const meine = this.summen.get(bild), seine = this.fremdeSummen.get(bild);
    if (meine === undefined || seine === undefined) return;
    this.fremdeSummen.delete(bild);
    // Die eigenen Summen bleiben: Die Aufzeichnung nimmt sie mit (eine je Sekunde; laenger als der Raum lebt kein Lauf).
    if (meine === seine || this.wartetGeladen) return;
    this.o.melden?.({ art: "abweichung", bild, meine, seine });
    this.neuSynchronisieren();
  }

  /**
   * Gastgeber: den eigenen Stand schicken. Gesichert wird zwischen zwei Bildern,
   * also genau nach Bild `this.bild`; bis "geladen" kommt, rechnet der Gastgeber
   * nicht weiter. Drei Mal in fuenf Minuten: Dann stimmt etwas Grundsaetzliches
   * nicht, und das gehoert in eine Pruefung, nicht vor die Kinder.
   */
  neuSynchronisieren(): void {
    if (!this.gastgeber || this.aus || this.allein) return;
    const jetzt = this.o.uhr();
    this.neuSyncs = this.neuSyncs.filter((t) => jetzt - t < NEU_SYNC_FENSTER_MS);
    if (this.neuSyncs.length >= NEU_SYNC_HOECHSTENS) {
      this.aus = true;
      this.o.melden?.({ art: "zu-oft-abgewichen" });
      return;
    }
    this.neuSyncs.push(jetzt);
    this.neuSyncZahl++;
    this.epoche = (this.epoche + 1) & 255;
    this.fremdeSummen.clear();
    const bild = this.bild, text = this.o.szene.standSichern(), summe = this.o.szene.summe();
    const w = { bild, summe, daten: null as Uint8Array | null };
    this.wartetGeladen = w;
    void this.o.packer.packen(text).then((gepackt) => {
      if (this.wartetGeladen !== w) return;
      w.daten = standKodieren(this.start.lauf, this.epoche, bild, gepackt);
      this.o.senden(w.daten);
      this.o.melden?.({ art: "stand-gesendet", bild, bytes: w.daten.length });
    });
  }

  // --- VERBINDUNG ---------------------------------------------------------------------------

  /**
   * Nach einem Abriss sind beide wieder da. Was unterwegs war, kann verloren sein:
   * Jeder sagt, bis wohin er die Eingaben des anderen hat, und der schickt den
   * Rest noch einmal. Wartet der Gastgeber auf "geladen", geht der Stand noch einmal.
   */
  wiederda(): void {
    if (this.allein || this.aus) return;
    // Das Warten auf ihn faengt neu an: Er ist ja eben zurueckgekommen (Sitzung.takt).
    if (this.wartetSeit !== null) this.wartetSeit = this.o.uhr();
    this.o.senden(JSON.stringify({ art: "empfangen", lauf: this.start.lauf, bis: this.bis[this.er] }));
    if (this.wartetGeladen?.daten) this.o.senden(this.wartetGeladen.daten);
  }

  /** Der andere spielt nicht mehr mit: Ab jetzt drueckt er nichts (Betreiber, 25.12.2026). */
  alleinWeiter(): void {
    if (this.allein) return;
    this.allein = { ab: this.bis[this.er] + 1, platz: this.er };
    this.wartetGeladen = null;
    this.laedt = false;
  }

  /** Die Aufzeichnung bis Bild `bis` (Standard: das zuletzt gerechnete). */
  aufzeichnung(ende: FernLauf["ergebnis"]["ende"], endPruefsumme: string, bis = this.bild): FernLauf {
    const folge: FernLauf["folge"] = [];
    for (let f = 1; f <= bis; f++) {
      const t = bildZeichen(this.masken[0][f] ?? 0, this.masken[1][f] ?? 0);
      const letzter = folge[folge.length - 1];
      if (letzter && letzter.t === t) letzter.n++;
      else folge.push({ t, n: 1 });
    }
    const pruefsummen: string[] = [];
    for (let f = SUMME_ALLE; f <= bis; f += SUMME_ALLE) {
      const s = this.summen.get(f);
      if (s !== undefined) pruefsummen.push(s);
    }
    return {
      art: "fern-lauf", version: 1, level: this.start.level, levelPruefsumme: this.start.levelPruefsumme, spieler: 2,
      startwert: this.start.startwert, bau: this.o.bau, verzoegerung: this.start.verzoegerung, platz: this.platz,
      ergebnis: { ende, bilder: bis, endPruefsumme, pruefsummen, allein: this.allein, neuSynchronisiert: this.neuSyncZahl },
      folge,
    };
  }

  /** Fuer Pruefungen: bis wohin die Eingaben beider da sind. */
  stand(): { bild: number; ich: number; er: number; epoche: number; laedt: boolean; wartetGeladen: boolean;
              verzoegerung: number; vorsprung: number | null } {
    return { bild: this.bild, ich: this.bis[this.ich], er: this.bis[this.er], epoche: this.epoche,
             laedt: this.laedt, wartetGeladen: !!this.wartetGeladen, verzoegerung: this.verzoegerung, vorsprung: this.vorsprung };
  }
}
