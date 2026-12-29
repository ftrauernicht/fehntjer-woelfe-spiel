import * as W from "./werte.js";

/**
 * EIN BOT, DER DAS SPIEL SPIELT - UM REIBUNG ZU FINDEN, NICHT UM ZU GEWINNEN.
 *
 * Was er NICHT kann: beurteilen, ob etwas Spass macht. Dafuer muss man
 * fuehlen, und das kann er nicht.
 *
 * Was er kann: REIBUNG messen. Wo er haengenbleibt, verlangt eine Stelle
 * etwas Genaues. Wo er stirbt, ist es scharf. Wo er lange braucht, ist es
 * zaeh. Wo er ohne Treffer nicht vorbeikommt, ist es unfair.
 *
 * Er ist absichtlich DUMM - er kennt das Level nicht. Ein Bot, dem man den
 * Weg einprogrammiert, bestaetigt nur, dass der Weg existiert; einer, der
 * jede Stelle neu lesen muss, zeigt, wie schwer sie zu lesen ist.
 *
 * ER IST UM EIN ZIEL HERUM GEBAUT, nicht um "nach rechts". Das ist der
 * ganze Unterschied zwischen den Modi: Was der Bot WILL, bestimmt das
 * Ziel; wie er dorthin kommt, ist ueberall gleich. Sonst braeuchte jeder
 * Modus eine eigene Fassung des Laufens, Springens und Duckens - und drei
 * Fassungen laufen auseinander.
 */

/** Was in EINE Richtung zu sehen ist. Beide Seiten, weil er beide geht. */
export interface Richtungsblick {
  /** Steht etwas im Weg? */
  wand: boolean;
  /** Hoehe einer Stufe, falls sie zu nehmen ist. */
  stufe: number | null;
  /** Entfernung zur Kante, wenn dahinter nichts kommt. */
  abgrundIn: number | null;
  /** Tritte, auf denen man landen kann, von nah nach fern. */
  landungen: Array<{ linksX: number; rechtsX: number; obenY: number }>;
}

/** Was der Bot in diesem Bild sieht. Alles in Spielpunkten. */
export interface Lage {
  x: number;
  y: number;
  vx: number;
  vy: number;
  amBoden: boolean;
  lebt: boolean;
  geschafft: boolean;
  /** Muss man hier ducken, um weiterzukommen? */
  deckeNiedrig: boolean;
  /** Was nach rechts und was nach links zu sehen ist. */
  rechts: Richtungsblick;
  links: Richtungsblick;
  /**
   * ALLE Baelle, die noch liegen - relativ, auch die hinter ihm.
   *
   * Ohne die kann kein Bot etwas ueber Platin sagen: Wer nur nach rechts
   * laeuft, laesst liegen, was er verpasst hat, und meldet am Ende
   * "Platin nicht erreicht" - ueber das Level haette er damit nichts
   * gesagt, nur ueber sich.
   */
  offeneBaelle: Array<{ dx: number; dy: number; nr: number }>;
  /** Naechster Gegner, relativ. */
  gegner: { dx: number; dy: number } | null;
  /** Wo das Tor steht. */
  torX: number;
  /**
   * Wahr fuer EIN Bild, wenn der Wolf eben versetzt wurde - nach einem
   * Sturz oder zum Anlauf einer Probe.
   *
   * Ohne das merkt der Bot sich sein weitestes Vorankommen ueber den Tod
   * hinaus: Er startet wieder auf Kachel 2, haelt jeden Schritt fuer
   * Stillstand und geht den ganzen Weg rueckwaerts zuckend. Es sah aus
   * wie ein Eigensinn des Bots und war ein nicht zurueckgesetzter Wert.
   */
  neuGesetzt: boolean;
}

export interface Tastendruck {
  links: boolean;
  rechts: boolean;
  springen: boolean;
  hocken: boolean;
  schiessen: boolean;
}

/**
 * WAS DER BOT WILL. Der einzige Unterschied zwischen den Modi.
 *
 * `durchkommen`   Ans Tor, zuegig. Tritt nur, was ohnehin im Weg liegt.
 *                 Misst: Ist das Level schaffbar, wo klemmt es, wie lange.
 *
 * `vollstaendig`  Erst jeden Ball, dann ans Tor - auch zurueck, wenn einer
 *                 liegen blieb. Misst: IST PLATIN ERREICHBAR, und welcher
 *                 Ball steht dem im Weg.
 *
 * `erkunden`      Die Strecke in beide Richtungen abgehen. Misst: wo man
 *                 ueberall stehen kann, wo man haengenbleibt, welche
 *                 Flaechen nie jemand betritt.
 */
export type Modus = "durchkommen" | "vollstaendig" | "erkunden";

/**
 * DIE STELLSCHRAUBEN - das, woran der Bot bei einem Versuch dreht.
 *
 * Faehrt man dieselbe Stelle mit verschiedenen Werten an und notiert,
 * welche durchkommen, bekommt man kein Gefuehl, sondern ein FENSTER -
 * "dieser Sprung gelingt nur zwischen 0,18 und 0,26 Sekunden". Genau
 * solche Zahlen braucht man, um ein Level eng zu stricken, ohne es
 * unmoeglich zu machen.
 *
 * `reaktion` und `zittern` sind dabei die KOENNEN-Stufe, und sie sind
 * bewusst KEIN eigener Modus: Ein Modus sagt, was einer will, das Koennen
 * sagt, wie gut er es trifft. Wer beides vermischt, kann hinterher nicht
 * mehr unterscheiden, ob eine Stelle unklar oder nur schwer war.
 */
export interface Stellschrauben {
  /** Wie lange der Sprungknopf gehalten wird, in Sekunden. */
  haltedauer: number;
  /** Wie weit vor der Kante abgesprungen wird, in Kacheln. */
  absprungVor: number;
  /** Was er will. */
  modus: Modus;
  /** Reaktionszeit: auf wie alte Lage er reagiert. 0 = hellsehend. */
  reaktion: number;
  /** Zittern der Haltedauer je Sprung, in Sekunden. 0 = maschinengenau. */
  zittern: number;
}

export const STANDARD: Stellschrauben = { haltedauer: 0.22, absprungVor: 0.5,
                                          modus: "durchkommen",
                                          reaktion: 0, zittern: 0 };

/** Fertige Koennen-Stufen, damit Laeufe vergleichbar bleiben. */
export const KOENNEN = {
  maschine: { reaktion: 0,    zittern: 0 },
  geuebt:   { reaktion: 0.08, zittern: 0.02 },
  normal:   { reaktion: 0.16, zittern: 0.05 },
  anfaenger:{ reaktion: 0.28, zittern: 0.09 },
} as const;

/**
 * WAS MAN AN EINER STELLE ANDERS MACHEN KANN.
 *
 * Eine feste, aufgezaehlte Liste - kein Zufall. Zufall probiert beliebig
 * oft dasselbe und merkt es nicht; eine Liste wird abgearbeitet, und was
 * nicht ging, kommt nicht wieder an die Reihe, bis alles andere dran war.
 *
 * Die Varianten sind das, was ein Mensch an einer Stelle variiert: frueher
 * oder spaeter abspringen, kuerzer oder laenger halten. Mehr Moeglich-
 * keiten gibt es an einem Sprung nicht.
 */
export const VARIANTEN = [
  //                            halten absprung ziel anstossen puffer
  { name: "wie gehabt",         halten: 1.0,  absprung: 1.0,  ziel: 0, anstossen: 0, puffer: 0 },
  { name: "spaeter abspringen", halten: 1.0,  absprung: 0.35, ziel: 0, anstossen: 0, puffer: 0 },
  { name: "laenger halten",     halten: 1.35, absprung: 1.0,  ziel: 0, anstossen: 0, puffer: 0 },
  { name: "kuerzer halten",     halten: 0.7,  absprung: 1.0,  ziel: 0, anstossen: 0, puffer: 0 },
  { name: "frueher abspringen", halten: 1.0,  absprung: 2.0,  ziel: 0, anstossen: 0, puffer: 0 },
  { name: "Tritt auslassen",    halten: 1.0,  absprung: 1.0,  ziel: 1, anstossen: 0, puffer: 0 },
  { name: "auslassen, lang",    halten: 1.35, absprung: 1.0,  ziel: 1, anstossen: 0, puffer: 0 },
  { name: "auslassen, spaet",   halten: 1.2,  absprung: 0.35, ziel: 1, anstossen: 0, puffer: 0 },
  { name: "lang und spaet",     halten: 1.35, absprung: 0.35, ziel: 0, anstossen: 0, puffer: 0 },
  { name: "kurz und frueh",     halten: 0.7,  absprung: 2.0,  ziel: 0, anstossen: 0, puffer: 0 },
  /**
   * ANSTOSSEN - gar nicht springen, sondern drauflaufen.
   *
   * Am 16.12.2026 gemessen: Bei Kachel 182 ist genau das der Weg. Dort
   * liegt hinter einer schmalen Luecke ein HOEHERER Tritt; wer weiterlaeuft,
   * stoesst an dessen Seite, bleibt stehen und springt dann in aller Ruhe.
   * Der Bot sprang stattdessen vor der Luecke ab und starb - ein Mensch
   * laeuft stumpf nach rechts und kommt durch. Der naive Weg war der
   * richtige, und er fehlte dem Bot im Vorrat.
   */
  { name: "anstossen",          halten: 1.0,  absprung: 1.0,  ziel: 0, anstossen: 1, puffer: 0 },
  { name: "anstossen, lang",    halten: 1.35, absprung: 1.0,  ziel: 0, anstossen: 1, puffer: 0 },
  /**
   * PUFFERN - die Sprungtaste im Flug gedrueckt halten.
   *
   * Das Spiel gibt 0,12 s Sprungpuffer: Wer kurz VOR dem Aufsetzen drueckt,
   * springt beim Aufsetzen. Wer erst drueckt, wenn er sich schon stehen
   * sieht, verschenkt das - und auf einem schmalen Tritt steht man keine
   * 0,12 s. So verkettet er zwei Spruenge ohne Pause. Seit ADR 0082 springt
   * nur ein neuer Druck: Haelt er ueber die Landung, laesst `neuerDruck` ein
   * Bild los, und der Sprung geht einen Takt spaeter los.
   */
  { name: "puffern",            halten: 1.0,  absprung: 1.0,  ziel: 0, anstossen: 0, puffer: 1 },
  { name: "puffern, auslassen", halten: 1.0,  absprung: 1.0,  ziel: 1, anstossen: 0, puffer: 1 },
] as const;

/** Was an einer Stelle schon probiert wurde. */
export interface Stelle {
  kachel: number;
  versuche: number[];      // je Variante: wie oft probiert
  geschafft: number[];     // je Variante: wie oft geklappt
}

export type Stellenbuch = Record<number, Stelle>;

/**
 * Welche Variante an dieser Stelle als naechstes drankommt.
 *
 * Erst alles einmal probieren, dann das Beste nehmen. Das ist der ganze
 * Lernvorgang - und er ist absichtlich nachvollziehbar: Bei gleichem
 * Stellenbuch faellt immer dieselbe Wahl, sonst koennte man einen Befund
 * nicht nachstellen.
 */
export function naechsteVariante(st: Stelle | undefined): number {
  if (!st) return 0;
  // Erst alles einmal.
  for (let i = 0; i < VARIANTEN.length; i++) if (st.versuche[i]! === 0) return i;

  const beste = st.geschafft.reduce((a, b) => Math.max(a, b), 0);
  if (beste > 0) {
    // Etwas funktioniert - das Beste nehmen.
    let wahl = 0, quote = -1;
    for (let i = 0; i < VARIANTEN.length; i++) {
      const q = st.geschafft[i]! / st.versuche[i]!;
      if (q > quote + 1e-9) { quote = q; wahl = i; }
    }
    return wahl;
  }

  /**
   * NICHTS HAT FUNKTIONIERT. Dann darf er nicht in die erste Variante
   * zurueckfallen und sie fuer immer wiederholen - genau das sah beim
   * Zusehen aus wie "er lernt nicht". Stattdessen reihum weiter: Die am
   * seltensten probierte kommt dran, bei Gleichstand die kleinste
   * Nummer. Das ist kein Zufall, sondern eine Reihenfolge - derselbe
   * Stand fuehrt zu derselben Wahl.
   */
  let wahl = 0, wenigste = Number.POSITIVE_INFINITY;
  for (let i = 0; i < VARIANTEN.length; i++) {
    if (st.versuche[i]! < wenigste) { wenigste = st.versuche[i]!; wahl = i; }
  }
  return wahl;
}

export function leereStelle(kachel: number): Stelle {
  return { kachel, versuche: VARIANTEN.map(() => 0),
           geschafft: VARIANTEN.map(() => 0) };
}

export interface BotKopf {
  /**
   * WAS ER AN WELCHER STELLE SCHON PROBIERT HAT.
   *
   * Ohne das macht er an derselben Kante zwanzigmal dasselbe und stirbt
   * zwanzigmal gleich. Das ist kein Befund ueber das Level, sondern eine
   * Schleife - und beim Zusehen genau das, was einen wahnsinnig macht.
   */
  buch: Stellenbuch;
  /** Der letzte Absprung, der noch kein Ergebnis hat. */
  offen: { kachel: number; variante: number } | null;
  /** Wo er zuletzt auf dem Boden stand - fuer Stuerze ohne Absprung. */
  letzteBodenKachel: number;
  /** Ist der laufende Tod schon verbucht? Sonst zaehlt er je Bild. */
  todGebucht: boolean;
  /** Ab wo der offene Absprung als geglueckt gilt. */
  gelungenAb: number;
  schrauben: Stellschrauben;
  /** Restliche Sekunden, die der Sprung gehalten wird. */
  sprungRest: number;
  /** Sekunden ohne Annaeherung an das aktuelle Ziel. */
  ohneFortschritt: number;
  /** Geringster Abstand zum aktuellen Ziel, den er bisher hatte. */
  besterAbstand: number;
  /** Restliche Sekunden Rueckzug, um einen Anlauf zu nehmen. */
  anlaufRest: number;
  /** In welche Richtung der Anlauf geht. */
  anlaufRichtung: number;
  /** Sperre, damit nicht jedes Bild getreten wird. */
  trittSperre: number;
  /** Ball, den er gerade holen will, und wie lange schon. */
  zielBall: number | null;
  zielBallSeit: number;
  /** Baelle, die er nicht erreicht hat. DAS ist der Platin-Befund. */
  aufgegeben: number[];
  /** Beim Erkunden: Richtung des aktuellen Durchgangs. */
  kehrt: number;
  kehrtSeit: number;
  /** Zufallsquelle der Szene - sonst zittert er bei jedem Lauf anders. */
  zufall: () => number;
  /** Hat er im letzten Bild Springen gedrueckt, und seit wann (s) ist dieser Druck unten? */
  sprungUnten: boolean;
  seitDruck: number;
}

export function neuerKopf(_x = 0, schrauben = STANDARD,
                          buch: Stellenbuch = {},
                          zufall: () => number = Math.random): BotKopf {
  return { schrauben, buch, offen: null, gelungenAb: 0, letzteBodenKachel: 0,
           todGebucht: false,
           sprungRest: 0, ohneFortschritt: 0,
           besterAbstand: Number.POSITIVE_INFINITY,
           anlaufRest: 0, anlaufRichtung: -1, trittSperre: 0,
           zielBall: null, zielBallSeit: 0, aufgegeben: [],
           kehrt: 1, kehrtSeit: 0, zufall, sprungUnten: false, seitDruck: 99 };
}

/**
 * Der Absprung ist gelungen, wenn er so weit dahinter wieder steht.
 * Drei Kacheln: weit genug, dass er wirklich drueben ist, nah genug,
 * dass nicht ein spaeterer Fehler dem Absprung angelastet wird.
 */
const GELUNGEN_NACH = W.KACHEL * 3;

/** Ab wann gilt "er kommt nicht weiter". */
export const FESTGEFAHREN_AB = 1.6;
/** Wie lange er zurueckgeht, um Anlauf zu nehmen. */
const ANLAUF_DAUER = 0.45;
/** Wie lange er einem Ball nachgeht, bevor er ihn aufgibt. */
const BALL_GEDULD = 14;
/** Wie lange ein Erkundungsdurchgang hoechstens dauert. */
const KEHRT_NACH = 45;

/**
 * Von wo aus ein Tritt angesprungen wird, in Kacheln.
 *
 * Gemessen steigt der Wolf 144 Punkte und laeuft 430 je Sekunde; ein
 * voller Sprung traegt damit gut sechs Kacheln weit. Wer immer voll
 * springt, ueberfliegt jeden Tritt, der naeher liegt - und genau die
 * schmalen Tritte ueber Wasser liegen naeher.
 */
const ZIEL_NAH = 1.3;
const ZIEL_WEIT = 4.2;

/** Wohin er gerade will - und nur das unterscheidet die Modi. */
function zielBestimmen(l: Lage, k: BotKopf, dt: number): number {
  const m = k.schrauben.modus;

  if (m === "vollstaendig") {
    const offen = l.offeneBaelle.filter(b => !k.aufgegeben.includes(b.nr));
    if (offen.length) {
      // Bleibt beim einmal gewaehlten Ball, sonst pendelt er zwischen
      // zweien, die gleich weit weg sind, und kommt nie an.
      let ziel = offen.find(b => b.nr === k.zielBall);
      if (ziel) {
        k.zielBallSeit += dt;
        if (k.zielBallSeit > BALL_GEDULD) {
          k.aufgegeben.push(ziel.nr);     // Dieser Ball kostet das Platin.
          ziel = undefined;
        }
      }
      if (!ziel) {
        ziel = offen.reduce((a, b) => Math.abs(b.dx) < Math.abs(a.dx) ? b : a);
        k.zielBall = ziel.nr;
        k.zielBallSeit = 0;
        k.besterAbstand = Number.POSITIVE_INFINITY;
      }
      return l.x + ziel.dx;
    }
    k.zielBall = null;
    return l.torX;
  }

  if (m === "erkunden") {
    k.kehrtSeit += dt;
    if (k.kehrtSeit > KEHRT_NACH) { k.kehrt *= -1; k.kehrtSeit = 0;
                                    k.besterAbstand = Number.POSITIVE_INFINITY; }
    return k.kehrt > 0 ? l.torX + W.k(20) : -W.k(20);
  }

  return l.torX;
}

/**
 * EIN NEUER SPRUNG BRAUCHT EINEN NEUEN DRUCK (ADR 0082).
 *
 * Das Spiel springt nur beim Wechsel von los zu gedrueckt. Der Bot haelt die
 * Taste aber nach seiner Haltedauer, und manchmal ueber die Landung hinaus
 * (kurzer Huepfer, Anlauf, Puffern im Flug). Frueher sprang er dann beim
 * Aufsetzen gleich wieder; jetzt stuende er mit gedrueckter Taste da. Darum:
 * Steht er, haelt die Taste noch, und ist der Druck aelter als der
 * Sprungpuffer (dann springt das Spiel auf diesen Druck ohnehin nicht mehr),
 * laesst er ein Bild los. Im Bild danach drueckt er neu und springt - einen
 * Takt spaeter als frueher, sonst wie gehabt. Im Flug wird nichts
 * losgelassen: Das kuerzte den Sprung.
 */
function neuerDruck(l: Lage, k: BotKopf, t: Tastendruck, dt: number): Tastendruck {
  k.seitDruck += dt;
  if (t.springen && !k.sprungUnten) k.seitDruck = 0;
  else if (t.springen && l.amBoden && k.seitDruck > W.PUFFER) t.springen = false;
  k.sprungUnten = t.springen;
  return t;
}

export function botEntscheidet(l: Lage, k: BotKopf, dt: number): Tastendruck {
  return neuerDruck(l, k, entscheiden(l, k, dt), dt);
}

function entscheiden(l: Lage, k: BotKopf, dt: number): Tastendruck {
  const t: Tastendruck = { links: false, rechts: false, springen: false,
                           hocken: false, schiessen: false };
  k.trittSperre = Math.max(0, k.trittSperre - dt);
  k.sprungRest = Math.max(0, k.sprungRest - dt);
  k.anlaufRest = Math.max(0, k.anlaufRest - dt);
  if (l.amBoden && l.lebt) k.letzteBodenKachel = Math.round(l.x / W.KACHEL);

  /**
   * EIN TOD WIRD DORT VERBUCHT, WO ER PASSIERT IST.
   *
   * Das stand frueher UNTER dem Ausstieg `if (!l.lebt) return` und konnte
   * deshalb nie greifen. Verbucht wurde dann nur das Versetzen - und das
   * geschieht am START eines Versuchs. Ergebnis: Im Lauf ueber das ganze
   * Level landeten alle Fehlschlaege auf der Startkachel, waehrend die
   * Stelle, an der er wirklich starb, nie ins Buch kam. Bei Messungen, die
   * direkt an der Huerde beginnen, fiel das nicht auf, weil Startkachel
   * und Entscheidungskachel dieselbe waren.
   *
   * Versetzen ist KEIN Fehlschlag - es ist der Anfang eines Versuchs.
   */
  if (!l.lebt && !k.todGebucht) {
    k.todGebucht = true;
    const ka = k.offen ? k.offen.kachel : k.letzteBodenKachel;
    if (ka > 0) {
      k.buch[ka] ??= leereStelle(ka);
      const nr = k.offen ? k.offen.variante : naechsteVariante(k.buch[ka]);
      k.buch[ka]!.versuche[nr]!++;
    }
    k.offen = null;
  }
  if (l.lebt) k.todGebucht = false;
  if (l.neuGesetzt) k.offen = null;   // der alte Sprung wird nicht mehr bewertet

  if (!l.lebt || l.geschafft) { k.ohneFortschritt = 0; return t; }

  // --- Buchfuehrung: Hat der letzte Absprung etwas gebracht?
  if (k.offen && l.amBoden
      && Math.abs(l.x - W.k(k.offen.kachel)) > GELUNGEN_NACH) {
    const st = k.buch[k.offen.kachel]!;
    st.versuche[k.offen.variante]!++;
    st.geschafft[k.offen.variante]!++;
    k.offen = null;
  }

  if (l.neuGesetzt) {
    k.besterAbstand = Number.POSITIVE_INFINITY;
    k.ohneFortschritt = 0;
    k.anlaufRest = 0;
    k.sprungRest = 0;
  }

  const zielX = zielBestimmen(l, k, dt);
  const richtung = zielX > l.x ? 1 : -1;
  const blick = richtung > 0 ? l.rechts : l.links;
  const abstand = Math.abs(zielX - l.x);

  // --- Fortschritt heisst: naeher ans ZIEL, nicht weiter nach rechts.
  //     Sonst gilt der Weg zurueck zu einem Ball als Stillstand.
  if (abstand < k.besterAbstand - 4) { k.besterAbstand = abstand; k.ohneFortschritt = 0; }
  else k.ohneFortschritt += dt;

  const zittern = k.schrauben.zittern
    ? (k.zufall() * 2 - 1) * k.schrauben.zittern : 0;
  const springen = () => {
    if (l.amBoden) k.sprungRest = Math.max(0.05, k.schrauben.haltedauer + zittern);
  };

  // --- Ducken geht vor: Unter einem Balken hilft kein Sprung.
  if (l.deckeNiedrig) t.hocken = true;

  // --- Treten, wenn ein Ball in Reichweite ist. Der Tritt ist die
  //     Hauptmechanik; wer ihn verpasst, verliert den Ball.
  const nah = l.offeneBaelle.find(b => Math.abs(b.dx) < W.SCHUSS_WEITE * 0.9
                                    && Math.abs(b.dy) < W.SCHUSS_HOEHE);
  if (nah && k.trittSperre <= 0) { t.schiessen = true; k.trittSperre = 0.25; }

  // --- Gegner: Wer ueber ihm ist, springt auf ihn.
  if (l.gegner && Math.abs(l.gegner.dx) < W.KACHEL * 2.2) {
    const unterUns = l.gegner.dy > W.KACHEL * 0.6;
    if (!unterUns && l.amBoden) springen();
  }

  // --- Festgefahren: zuruecktreten und neu anlaufen. Wie oft das noetig
  //     ist, ist genau das Mass fuer die Reibung einer Stelle.
  if (k.ohneFortschritt > FESTGEFAHREN_AB && k.anlaufRest <= 0) {
    k.anlaufRest = ANLAUF_DAUER;
    k.anlaufRichtung = -richtung;
    k.ohneFortschritt = 0;
  }
  if (k.anlaufRest > 0) {
    if (k.anlaufRichtung > 0) t.rechts = true; else t.links = true;
    if (k.sprungRest > 0) t.springen = true;
    return t;
  }

  // --- Zum Ziel laufen. Nicht "nach rechts" - zum Ziel.
  if (abstand > W.KACHEL * 0.4) {
    if (richtung > 0) t.rechts = true; else t.links = true;
  }

  /**
   * PUFFERN IM FLUG - die Taste gedrueckt halten, damit der naechste
   * Sprung beim Aufsetzen sofort feuert. Das Spiel gibt dafuer 0,12 s.
   * Nur wenn die laufende Variante es vorsieht, sonst huepfte er dauernd.
   */
  if (!l.amBoden && k.offen && VARIANTEN[k.offen.variante]!.puffer) {
    t.springen = true;
    return t;
  }

  // --- Springen: vor einer Wand, vor einer Stufe, vor einem Abgrund.
  if (l.amBoden) {
    if (blick.wand) springen();
    else if (blick.abgrundIn !== null) {
      /**
       * Vor einem Abgrund wird GEZIELT, nicht nur gesprungen: Gesucht ist
       * der naechste Tritt jenseits der Kante, die Haltedauer kommt aus
       * seiner Entfernung. Wer blind voll springt, fliegt ueber den
       * schmalen Tritt hinweg ins Wasser - und das waere ein Befund ueber
       * den Bot, nicht ueber das Level.
       */
      /**
       * HIER WIRD GELERNT. Vor jedem Absprung ueber einen Abgrund wird
       * nachgesehen, was an dieser Stelle schon probiert wurde, und die
       * naechste Variante genommen. Beim zwanzigsten Anlauf an dieselbe
       * Kante macht er damit nicht zum zwanzigsten Mal dasselbe.
       */
      const kachel = Math.round(l.x / W.KACHEL);
      k.buch[kachel] ??= leereStelle(kachel);
      const nr = naechsteVariante(k.buch[kachel]);
      const v = VARIANTEN[nr]!;
      const halten = k.schrauben.haltedauer * v.halten;
      const absprung = k.schrauben.absprungVor * v.absprung;

      /**
       * ANSTOSSEN: hier wird bewusst NICHT gesprungen. Entweder laeuft er
       * gegen die Seite des naechsten Tritts und springt von dort aus dem
       * Stand (der Zweig `blick.wand` oben), oder er faellt - und dann
       * steht genau das im Buch. Gemerkt wird trotzdem, sonst lernt er
       * ueber diese Variante nie etwas.
       */
      if (v.anstossen) {
        if (!k.offen) k.offen = { kachel, variante: nr };
        if (k.sprungRest > 0) t.springen = true;
        return t;
      }

      // Die Variante entscheidet auch, WORAUF er zielt - nicht nur wie.
      const ziel = blick.landungen[v.ziel] ?? blick.landungen[0];
      const merken = () => { if (!k.offen) k.offen = { kachel, variante: nr }; };
      if (ziel) {
        const mitte = (ziel.linksX + ziel.rechtsX) / 2;
        const weit = Math.abs(mitte - l.x) / W.KACHEL;
        if (weit <= ZIEL_WEIT
            && blick.abgrundIn < W.k(absprung) + W.KACHEL * 0.7) {
          const anteil = Math.min(1, Math.max(0.42,
            (weit - ZIEL_NAH) / (ZIEL_WEIT - ZIEL_NAH)));
          k.sprungRest = Math.max(0.05, halten * anteil + 0.06 + zittern);
          merken();
        }
      } else if (blick.abgrundIn < W.k(absprung)) {
        k.sprungRest = Math.max(0.05, halten + zittern);
        merken();
      }
    }
  }
  if (k.sprungRest > 0) t.springen = true;
  return t;
}
