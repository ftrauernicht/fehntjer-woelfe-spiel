/**
 * DER FOLGE-ABSPIELER - Eingaben Bild fuer Bild, ohne dass jemand denkt.
 *
 * Schnittstelle: probe/archiv-schema.md, Abschnitte 1 (Folge) und 3 (Zelle).
 *
 * Ein Drehbuch nach Zeitmarken und ein Durchlauf nach Stellenmarken waren
 * Kruecken gegen eine Welt, die rauschte. Seit derselbe Anfang mit
 * denselben Tasten denselben Lauf ergibt (Gleichlauf-Pruefung), ist die
 * ehrlichste Beschreibung eines Laufs die Liste der Tasten je Bild - und
 * das Abspielen dieser Liste der einzige Weg, ihn zu wiederholen.
 *
 * Hier steht nur der Ablauf. Was die Szene dafuer hergeben muss, steht im
 * `FolgeAnschluss`; die Szene baut ihn als duennen Adapter. Darum kommt
 * diese Datei ohne Phaser aus und importiert zur Laufzeit nichts: Der
 * Lerner (Node) kann `folgeLaenge`, `zelleVon` und `folgeVerdichten`
 * direkt benutzen.
 *
 * Derselbe Ablauf spielt auch einen Mitschnitt ab (mitschnitt.ts) - nur
 * dass dort jedes Bild seine eigene, aufgezeichnete Laenge hat.
 */
// Nur ein Typ - faellt beim Laden weg, Node braucht dafuer keinen Pfad.
import type { Ereignis } from "../logik/ereignisse";

/** Ein Abschnitt der Folge: diese Tasten, n Bilder lang. */
export interface Abschnitt { t: string; n: number }
export type Folge = Abschnitt[];

/** Dieselben fuenf Tasten wie `Tastendruck` in logik/bot.ts. */
export interface Tasten {
  links: boolean; rechts: boolean; springen: boolean;
  hocken: boolean; schiessen: boolean;
  /**
   * Die Tasten von Spieler 2, wenn zu zweit gespielt wird (ADR 0053). In
   * der Folge steht er hinter einem Strich: "RJ|LS" heisst Spieler 1 rechts
   * und springen, Spieler 2 links und schiessen. Ohne Strich hat Spieler 2
   * keine Taste - jede alte Folge bleibt, was sie war.
   */
  zwei?: Tasten;
}

/** Ein festes Bild: 1/60 s, wie im Schema. */
export const BILD_MS = 1000 / 60;

/** Zeichen -> Taste, in der Reihenfolge, in der `tastenZeichen` sie schreibt. */
const ZEICHEN: ReadonlyArray<[string, Exclude<keyof Tasten, "zwei">]> = [
  ["R", "rechts"], ["L", "links"], ["J", "springen"], ["D", "hocken"], ["S", "schiessen"],
];

export function tastenAus(t: string): Tasten {
  const strich = t.indexOf("|");
  if (strich >= 0) {
    const zwei = t.slice(strich + 1);
    if (zwei.includes("|")) throw new Error(`Zwei Striche in "${t}" - es gibt nur Spieler 1 und 2`);
    const k = tastenAus(t.slice(0, strich));
    k.zwei = tastenAus(zwei);
    return k;
  }
  const k: Tasten = { links: false, rechts: false, springen: false,
                      hocken: false, schiessen: false };
  for (const z of t) {
    const e = ZEICHEN.find(([c]) => c === z);
    // Ein Tippfehler in einer Folge ist kein "keine Taste" - er waere ein
    // stiller Unterschied zwischen dem, was gemeint war, und dem, was lief.
    if (!e) throw new Error(`Unbekanntes Tastenzeichen "${z}" in "${t}" (erlaubt: RLJDS, "|" vor Spieler 2)`);
    k[e[1]] = true;
  }
  return k;
}

/** Tasten -> Zeichen in fester Reihenfolge, damit gleiche Zustaende gleich aussehen. */
export function tastenZeichen(k: Tasten): string {
  const eins = ZEICHEN.filter(([, n]) => k[n]).map(([c]) => c).join("");
  // Spieler 2 nur, wenn er etwas drueckt: "R|" und "R" sind dasselbe Bild,
  // und verdichtet wird nur, was gleich aussieht.
  const zwei = k.zwei ? tastenZeichen({ ...k.zwei, zwei: undefined }) : "";
  return zwei ? `${eins}|${zwei}` : eins;
}

export function folgeLaenge(folge: Folge): number {
  return folge.reduce((s, a) => s + a.n, 0);
}

/** Eine Liste von Tastenzeichen je Bild zu Abschnitten verdichten. */
export function folgeVerdichten(jeBild: readonly string[]): Folge {
  const f: Folge = [];
  for (const t of jeBild) {
    const letzter = f[f.length - 1];
    if (letzter && letzter.t === t) letzter.n++;
    else f.push({ t, n: 1 });
  }
  return f;
}

/** Folge pruefen und als "Tasten fuer Bild i" lesbar machen (fortlaufend gelesen). */
export function folgeLeser(folge: Folge): (i: number) => Tasten {
  const teile = folge.map((a, nr) => {
    if (!Number.isInteger(a.n) || a.n < 1)
      throw new Error(`Abschnitt ${nr}: n muss eine ganze Zahl >= 1 sein, ist ${a.n}`);
    return { bis: 0, tasten: tastenAus(a.t), n: a.n };
  });
  let summe = 0;
  for (const t of teile) { summe += t.n; t.bis = summe; }
  let j = 0;
  const leer = tastenAus("");
  return (i: number) => {
    if (j > 0 && i < teile[j - 1]!.bis) j = 0;   // rueckwaerts gelesen: von vorn
    while (j < teile.length && i >= teile[j]!.bis) j++;
    return teile[j]?.tasten ?? leer;
  };
}

/** Was die Szene je Bild ueber den Wolf verraet. x, y in Kacheln. */
export interface FolgeLage {
  x: number; y: number; amBoden: boolean; lebt: boolean;
  stuerze: number; treffer: number; geschafft: boolean;
  getreten: number; pokale: number; uhr: number;
  geduckt: boolean; schiesst: boolean;
  /** Was im Pokal steht (Szene `gefuellt`) - Baelle, Fuechse, Pokale, minus Treffer. */
  gefuellt: number;
  /** Steht genug im Pokal, dass das Stadiontor aufgeht (logik/fortschritt.ts)? */
  torOffen: boolean;
  /** Wie viele Sachen vom Einkaufszettel er hat; fehlt, wo es keinen gibt. */
  zettel?: number;
}

/**
 * FUELLSTUFE fuer die Zelle des Durchkommers: 0..4 je fuenf Baelle, 5 = Tor offen.
 *
 * Warum ueberhaupt: Das Stadiontor geht erst bei TOR_BRAUCHT auf. Eine
 * Zelle nur nach Ort haelt je Ort EINEN Weg - den kuerzesten, und der hat
 * fast nichts im Pokal, weil Treten Zeit kostet. Vor dem Tor stuende dann
 * ein Archiv voller Wege, die alle nicht hindurchkommen, und der bessere
 * Weg mit vollem Pokal waere als "schon bekannt" verworfen worden (der
 * Bezugslauf der Stand-Treue stand genau so bei 294,85 vor der Schranke).
 *
 * Warum fuenf: Ein Treffer kostet fuenf (W.GEGNER_KOSTET), ein Fuchs bringt
 * vier - eine Stufe ist also ungefaehr "ein Treffer mehr oder weniger".
 * Feiner (je Ball) vervielfacht das Archiv, ohne dass der Lerner daraus
 * etwas anderes lernt; grober (nur zu/offen) wirft alle Wege mit 0 und 25
 * zusammen, und der mit 25 geht verloren. Die oberste Stufe haengt nicht
 * an der Zahl, sondern an `torOffen` - aendert sich TOR_BRAUCHT, bleibt
 * "5" die Stufe, mit der man durchkommt.
 *
 * Mit Einkaufszettel zaehlt, was schon im Beutel ist: Ein voller Pokal ohne
 * Tee kommt nicht durchs Tor, und der Pokal fuellt sich unterwegs von selbst.
 */
export function fuellStufe(l: Pick<FolgeLage, "gefuellt" | "torOffen" | "zettel">): number {
  if (!l.torOffen && l.zettel !== undefined) return Math.min(4, l.zettel + (l.gefuellt >= 15 ? 1 : 0));
  return l.torOffen ? 5 : Math.max(0, Math.min(4, Math.floor(l.gefuellt / 5)));
}

/**
 * ZELLE nach Schema Abschnitt 3: "<kachel>|<hoehe>|<boden>", Durchkommer mit
 * "|<fuellstufe>", Sammler mit "|<baelle>|<pokale>".
 */
export function zelleVon(l: Pick<FolgeLage, "x" | "y" | "amBoden" | "getreten" | "pokale"
                                  | "gefuellt" | "torOffen" | "zettel">,
                         persona: string = "durchkommer"): string {
  const z = `${Math.floor(l.x)}|${Math.round(l.y * 2)}|${l.amBoden ? "b" : "l"}`;
  if (persona === "sammler") return `${z}|${l.getreten}|${l.pokale}`;
  if (persona === "durchkommer") return `${z}|${fuellStufe(l)}`;
  return z;
}

/** Was die Szene fuer das Abspielen hergeben muss. */
export interface FolgeAnschluss {
  /** Angekuendigte Messung mit Startwert, Neustart, warten bis create() durch ist. */
  neustart(startwert: number): Promise<void>;
  einsetzen(kachel: number): void;
  /** Setzt den Schalter, wenn angegeben, und gibt den gueltigen Wert zurueck. */
  verwundbar(neu?: boolean): boolean;
  /** Tasten fuer das naechste Bild; null gibt die Steuerung zurueck. */
  tasten(t: Tasten | null): void;
  /** Ein Bild rechnen; `zeichnen` heisst: mit Bild, zum Zusehen. */
  schritt(deltaMs: number, zeichnen: boolean): void;
  lage(): FolgeLage;
  pruefsumme(): string;
  startwert(): number;
  /** Der angesparte Rest der festen Physikschritte (Arcade `_elapsed`). */
  physikRest(neu?: number): number;
  /** Laeuft gerade ein Tween? Die laufen nach Wanduhr - siehe `warnungen`. */
  tweensLaufen(): boolean;
  /** Das Ereignisbuch der Szene (logik/ereignisse.ts). */
  ereignisbuch(): Ereignis[];
  /** Leeren: Bild 1 des Buchs ist danach das naechste gerechnete Bild. */
  ereignisbuchLeeren(): void;
}

/** Wie botLaufKern: so viele Bilder ohne Taste nach dem Einsetzen. */
export const VORLAUF_BILDER = 9;

export interface FolgeOptionen {
  /** Alle wie viele Bilder eine Zelle gemeldet wird (Standard 6, 0 = nie). */
  zellenAlle?: number;
  /** Alle wie viele Bilder eine Pruefsumme (Standard 0 = nie). */
  pruefAlle?: number;
  /** Bilder ohne Taste nach dem Ende der Folge. */
  nachEnde?: number;
  /** Zum Zusehen: zeichnen und auf die Uhr warten. */
  echtzeit?: boolean;
  /**
   * Spielschritte je gezeichnetem Bild (nur mit echtzeit). Unter 1 ist
   * Zeitlupe: jedes Bild gezeichnet, aber laenger gewartet (0,5 = halb so
   * schnell). Als Funktion je Bild neu gelesen - so kann das Debug-Menue das
   * Tempo mitten im Lauf aendern. Am Lauf selbst aendert das Tempo nichts:
   * Es entscheidet nur, welche Bilder gezeichnet werden und wie lange
   * dazwischen gewartet wird.
   */
  tempo?: number | (() => number);
  /**
   * Erst ab diesem Bild zusehen (nur mit echtzeit): Die Bilder davor werden
   * ohne Zeichnen und ohne Warten gerechnet - "Lauf ab hier" spult so bis
   * kurz vor die gewaehlte Stelle vor.
   */
  echtzeitAb?: number;
  /** Wird je Bild gefragt; true bricht ab (Ende "abgebrochen"). Stopp-Knopf des Debug-Menues. */
  halt?: () => boolean;
  verwundbar?: boolean;
  abbrechenBeiTod?: boolean;
  abbrechenBeiZiel?: boolean;
  /** Wenn gesetzt: Messung ankuendigen und neu starten, bevor es losgeht. */
  startwert?: number;
  /** "sammler" haengt Baelle und Pokale an den Zellschluessel. */
  persona?: string;
  /** Jedes Bild mitschreiben (fuer Vergleiche; gross). */
  spur?: boolean;
  /**
   * Bilder ohne Taste vor Bild 1. Standard: 9 nach dem Einsetzen (wie
   * botLauf), 0 ohne Einsetzen (startKachel null, Mitschnitt).
   */
  vorlauf?: number;
  /**
   * Wird bei jeder gemeldeten Zelle gerufen, MITTEN im Lauf - solange die
   * Schleife noch schlaeft. Der Lerner sichert hier den Spielstand einer
   * neuen Zelle. Nach dem Lauf ginge das nicht mehr: Das Wecken der
   * Schleife am Ende rechnet sofort ein Bild nach Browseruhr.
   */
  beiZelle?: (bild: number, zelle: string, lage: FolgeLage) => void;
  /**
   * Das Ereignisbuch NICHT leeren: Der Lauf setzt einen geladenen Stand
   * fort, und Buch samt Steckwaechter gehoeren zu diesem Stand. Geleert
   * waere eine halb abgelaufene Haltezeit vergessen, und "Laden, dann
   * weiter" meldete andere Ereignisse als derselbe Weg am Stueck.
   * `ereignisse` im Ergebnis enthaelt dann auch die alten Eintraege.
   */
  buchWeiter?: boolean;
}

export interface FolgeErgebnis {
  ende: "fertig" | "gestorben" | "geschafft" | "abgebrochen";
  bilder: number;
  x: number; y: number; amBoden: boolean;
  zelle: string;
  zellen: Array<{ bild: number; zelle: string }>;
  treffer: number;
  tode: number;
  pruefsummen?: string[];
  endPruefsumme: string;
  startwert: number;
  startKachel: number | null;
  warnungen?: string[];
  /** Ereignisbuch ab Bild 1 (nach dem Vorlauf), `bild` wie `zellen`. */
  ereignisse: Ereignis[];
  /** Je Bild: Spielzeit, Ort, am Boden, geduckt, Schuss laeuft. */
  spur?: Array<{ bild: number; uhr: number; x: number; y: number; b: boolean;
                 d: boolean; s: boolean }>;
}

/** Wo die Tasten und die Bildlaengen herkommen. */
export interface Bildquelle {
  bilder: number;
  tasten(i: number): Tasten;
  deltaMs(i: number): number;
}

const runden = (v: number) => +v.toFixed(2);
const warten = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * DER EINE ABLAUF, fuer Folge und Mitschnitt.
 *
 * `start` sagt, wie der Lauf beginnt: wo eingesetzt wird (null = dort, wo
 * create() den Wolf hinstellt) und ob der Physikrest vorgegeben ist.
 */
export async function abspielen(a: FolgeAnschluss, quelle: Bildquelle,
                                start: { kachel: number | null; physikRest?: number },
                                opt: FolgeOptionen = {}): Promise<FolgeErgebnis> {
  const zellenAlle = Math.max(0, Math.floor(opt.zellenAlle ?? 6));
  const pruefAlle = Math.max(0, Math.floor(opt.pruefAlle ?? 0));
  const tempoLesen = typeof opt.tempo === "function" ? opt.tempo : () => opt.tempo as number | undefined;
  const echtzeitAb = Math.max(0, Math.floor(opt.echtzeitAb ?? 0));
  let seitGezeichnet = 0;
  const abbrechenBeiTod = opt.abbrechenBeiTod ?? true;
  const abbrechenBeiZiel = opt.abbrechenBeiZiel ?? true;
  const persona = opt.persona ?? "durchkommer";

  if (opt.startwert !== undefined) await a.neustart(opt.startwert);
  if (start.kachel !== null) a.einsetzen(start.kachel);
  const verwundbarVorher = a.verwundbar();
  a.verwundbar(opt.verwundbar ?? true);
  /**
   * DERSELBE VORLAUF WIE IN botLauf: neun Bilder ohne Taste, damit der
   * eingesetzte Wolf (4 px ueber dem Tritt) aufsetzt, bevor die Folge
   * zaehlt. Sonst begaenne dieselbe Stelle in botFolge und botLauf mit
   * einem anderen Zustand, und der Lerner verglieche Unvergleichbares.
   *
   * Ohne Einsetzen (startKachel null) kein Vorlauf: Ein Mitschnitt und
   * seine Folge beginnen mit dem ersten Bild nach create(), wie der Mensch.
   * Die Tasten sind dabei ausdruecklich leer (Bot an, nichts gedrueckt) -
   * botLaufKern liest im Vorlauf die Tastatur, was nur gleich ist, solange
   * niemand im Fenster tippt.
   */
  const vorlauf = Math.max(0, Math.floor(opt.vorlauf
    ?? (start.kachel !== null ? VORLAUF_BILDER : 0)));
  if (vorlauf > 0) {
    a.tasten(tastenAus(""));
    for (let i = 0; i < vorlauf; i++) a.schritt(BILD_MS, false);
  }
  // Bild 1 des Buchs = Bild 1 der Folge, wie in botLaufKern.
  if (!opt.buchWeiter) a.ereignisbuchLeeren();
  /**
   * DER PHYSIKREST GEHOERT ZUM ANFANG.
   *
   * Arcade rechnet feste 1/60-s-Schritte und spart die Zeit dazwischen an.
   * Bei festen Bildern ist der Rest immer derselbe. Bei einem Mitschnitt
   * mit schwankenden Bildlaengen entscheidet er, in welchem Bild ein
   * Physikschritt faellt und in welchem keiner - ein anderer Rest ist ein
   * anderer Lauf.
   */
  if (start.physikRest !== undefined) a.physikRest(start.physikRest);

  const l0 = a.lage();
  let stuerzeBisher = l0.stuerze, trefferBisher = l0.treffer;
  let treffer = 0, tode = 0, tweenBilder = 0;
  let ende: FolgeErgebnis["ende"] = "fertig";
  const zellen: FolgeErgebnis["zellen"] = [];
  const pruefsummen: string[] = [];
  const spur: NonNullable<FolgeErgebnis["spur"]> = [];
  let bild = 0;
  try {
    for (let i = 0; i < quelle.bilder; i++) {
      if (opt.halt?.()) { ende = "abgebrochen"; break; }
      a.tasten(quelle.tasten(i));
      const ms = quelle.deltaMs(i);
      const t = tempoLesen() ?? 1;
      const tempo = t >= 1 ? Math.floor(t) : 1;
      const zeichnen = !!opt.echtzeit && i >= echtzeitAb && ++seitGezeichnet >= tempo;
      if (zeichnen) seitGezeichnet = 0;
      a.schritt(ms, zeichnen);
      bild = i + 1;
      // Das Fenster atmen lassen. Fuer das Ergebnis egal - die Schleife
      // schlaeft, getaktet wird nur hier -, fuer den Zuschauer nicht.
      if (zeichnen) await warten(t >= 1 ? ms : ms / Math.max(0.1, t));
      else if (bild % 30 === 0) await warten(0);

      const l = a.lage();
      if (a.tweensLaufen()) tweenBilder++;
      if (zellenAlle > 0 && bild % zellenAlle === 0) {
        const zelle = zelleVon(l, persona);
        zellen.push({ bild, zelle });
        opt.beiZelle?.(bild, zelle, l);
      }
      if (pruefAlle > 0 && bild % pruefAlle === 0) pruefsummen.push(a.pruefsumme());
      if (opt.spur) spur.push({ bild, uhr: l.uhr, x: l.x, y: l.y, b: l.amBoden,
                                d: l.geduckt, s: l.schiesst });
      // Treffer setzt das Einsetzen nach einem Sturz auf null - darum der
      // Zuwachs, nicht der Stand.
      if (l.treffer > trefferBisher) treffer += l.treffer - trefferBisher;
      trefferBisher = l.treffer;
      if (l.stuerze > stuerzeBisher) {
        tode += l.stuerze - stuerzeBisher;
        stuerzeBisher = l.stuerze;
        if (abbrechenBeiTod) { ende = "gestorben"; break; }
      }
      if (l.geschafft && abbrechenBeiZiel) { ende = "geschafft"; break; }
    }
  } finally {
    a.tasten(null);
    a.verwundbar(verwundbarVorher);
  }

  const l = a.lage();
  if (ende === "fertig" && l.geschafft) ende = "geschafft";
  const warnungen: string[] = [];
  /*
   * WACHE GEGEN TWEENS. Der einzige Tween im Spiel (Baelle besiegter
   * Gegner) rechnet seit 0ba6d53 im Spieltakt. Die Pruefung bleibt
   * trotzdem: Phasers Tweens laufen nach Wanduhr (TweenManager.getDelta,
   * Date.now), und ein neuer, der etwas Spielwirksames tut, machte jeden
   * Lauf still unwiederholbar. Sie kostet eine Abfrage je Bild.
   */
  if (tweenBilder > 0)
    warnungen.push(`In ${tweenBilder} Bildern lief ein Tween. Tweens rechnen in Phaser nach `
      + `Wanduhr (TweenManager.getDelta: Date.now), nicht nach Bildlaenge - wirkt er auf `
      + `das Spiel, ist dieser Lauf nicht wiederholbar.`);
  const e: FolgeErgebnis = {
    ende, bilder: bild, x: runden(l.x), y: runden(l.y), amBoden: l.amBoden,
    zelle: zelleVon(l, persona), zellen, treffer, tode,
    endPruefsumme: a.pruefsumme(), startwert: a.startwert(), startKachel: start.kachel,
    ereignisse: a.ereignisbuch(),
  };
  if (pruefAlle > 0) e.pruefsummen = pruefsummen;
  if (warnungen.length) e.warnungen = warnungen;
  if (opt.spur) e.spur = spur;
  return e;
}

/** Eine Folge abspielen: feste Bilder zu 1/60 s, danach `nachEnde` Bilder ohne Taste. */
export function folgeAbspielen(a: FolgeAnschluss, startKachel: number | null,
                               folge: Folge, opt: FolgeOptionen = {}): Promise<FolgeErgebnis> {
  const lesen = folgeLeser(folge);
  const n = folgeLaenge(folge);
  const leer = tastenAus("");
  const quelle: Bildquelle = {
    bilder: n + Math.max(0, Math.floor(opt.nachEnde ?? 0)),
    tasten: (i) => (i < n ? lesen(i) : leer),
    deltaMs: () => BILD_MS,
  };
  return abspielen(a, quelle, { kachel: startKachel }, opt);
}
