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

export interface BotKopf {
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
}

export function neuerKopf(_x = 0, schrauben = STANDARD): BotKopf {
  return { schrauben, sprungRest: 0, ohneFortschritt: 0,
           besterAbstand: Number.POSITIVE_INFINITY,
           anlaufRest: 0, anlaufRichtung: -1, trittSperre: 0,
           zielBall: null, zielBallSeit: 0, aufgegeben: [],
           kehrt: 1, kehrtSeit: 0 };
}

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

export function botEntscheidet(l: Lage, k: BotKopf, dt: number): Tastendruck {
  const t: Tastendruck = { links: false, rechts: false, springen: false,
                           hocken: false, schiessen: false };
  k.trittSperre = Math.max(0, k.trittSperre - dt);
  k.sprungRest = Math.max(0, k.sprungRest - dt);
  k.anlaufRest = Math.max(0, k.anlaufRest - dt);
  if (!l.lebt || l.geschafft) { k.ohneFortschritt = 0; return t; }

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
    ? (Math.random() * 2 - 1) * k.schrauben.zittern : 0;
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
      const ziel = blick.landungen[0];
      if (ziel) {
        const mitte = (ziel.linksX + ziel.rechtsX) / 2;
        const weit = Math.abs(mitte - l.x) / W.KACHEL;
        if (weit <= ZIEL_WEIT
            && blick.abgrundIn < W.k(k.schrauben.absprungVor) + W.KACHEL * 0.7) {
          const anteil = Math.min(1, Math.max(0.42,
            (weit - ZIEL_NAH) / (ZIEL_WEIT - ZIEL_NAH)));
          k.sprungRest = Math.max(0.05,
            k.schrauben.haltedauer * anteil + 0.06 + zittern);
        }
      } else if (blick.abgrundIn < W.k(k.schrauben.absprungVor)) springen();
    }
  }
  if (k.sprungRest > 0) t.springen = true;
  return t;
}
