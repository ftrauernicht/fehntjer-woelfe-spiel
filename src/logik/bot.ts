import * as W from "./werte.js";

/**
 * EIN BOT, DER DAS SPIEL SPIELT - UM REIBUNG ZU FINDEN, NICHT UM ZU GEWINNEN.
 *
 * Was er NICHT kann: beurteilen, ob etwas Spass macht. Dafuer muss man
 * fuehlen, und das kann er nicht.
 *
 * Was er kann: REIBUNG messen. Wo er haengenbleibt, verlangt eine Stelle
 * etwas Genaues - das kann Koennen sein oder Unklarheit, aber es ist eine
 * Stelle, die man sich ansehen muss. Wo er stirbt, ist es scharf. Wo er
 * lange braucht, ist es zaeh. Wo er ohne Treffer nicht vorbeikommt, ist es
 * unfair.
 *
 * Er ist absichtlich DUMM - er kennt das Level nicht. Ein Bot, dem man den
 * Weg einprogrammiert, bestaetigt nur, dass der Weg existiert; einer, der
 * jede Stelle neu lesen muss, zeigt, wie schwer sie zu lesen ist.
 */

/** Was der Bot in diesem Bild sieht. Alles in Spielpunkten. */
export interface Lage {
  x: number;
  y: number;
  vx: number;
  vy: number;
  amBoden: boolean;
  lebt: boolean;
  geschafft: boolean;
  /** Steht etwas in Laufrichtung im Weg? */
  wandVoraus: boolean;
  /** Hoehe einer Stufe voraus, falls sie zu nehmen ist. Sonst null. */
  stufeVoraus: number | null;
  /** Entfernung zur Kante voraus, wenn dahinter nichts kommt. Sonst null. */
  abgrundIn: number | null;
  /** Muss man hier ducken, um weiterzukommen? */
  deckeNiedrig: boolean;
  /** Naechster eigener Ball, relativ. */
  ball: { dx: number; dy: number } | null;
  /** Naechster Gegner, relativ. */
  gegner: { dx: number; dy: number } | null;
  /**
   * Die Tritte voraus, auf denen man landen kann - von links nach
   * rechts. Ohne die springt ein Bot blind an jeder Kante ab und
   * ueberfliegt genau die schmalen Tritte, auf die es ankommt.
   */
  landungen: Array<{ linksX: number; rechtsX: number; obenY: number }>;
  zielX: number;
}

export interface Tastendruck {
  links: boolean;
  rechts: boolean;
  springen: boolean;
  hocken: boolean;
  schiessen: boolean;
}

/**
 * DIE STELLSCHRAUBEN - das, woran der Bot bei einem Versuch dreht.
 *
 * Sie sind der Grund, warum aus Versuchen Erkenntnis wird: Faehrt man
 * dieselbe Stelle mit verschiedenen Werten an und notiert, welche
 * durchkommen, bekommt man kein Gefuehl, sondern ein FENSTER - "dieser
 * Sprung gelingt nur, wenn man zwischen 0,18 und 0,26 Sekunden haelt".
 * Genau solche Zahlen braucht man, um ein Level eng zu stricken, ohne
 * es unmoeglich zu machen.
 */
export interface Stellschrauben {
  /** Wie lange der Sprungknopf gehalten wird, in Sekunden. */
  haltedauer: number;
  /** Wie weit vor der Kante abgesprungen wird, in Kacheln. */
  absprungVor: number;
}

export const STANDARD: Stellschrauben = { haltedauer: 0.22, absprungVor: 0.5 };

export interface BotKopf {
  /** Woran dieser Versuch dreht. */
  schrauben: Stellschrauben;
  /** Restliche Sekunden, die der Sprung gehalten wird. */
  sprungRest: number;
  /** Sekunden ohne Fortschritt nach rechts. */
  ohneFortschritt: number;
  /** Weitestes erreichtes x. */
  bestesX: number;
  /** Restliche Sekunden Rueckzug, um einen Anlauf zu nehmen. */
  anlaufRest: number;
  /** Sperre, damit nicht jedes Bild getreten wird. */
  trittSperre: number;
}

export function neuerKopf(x = 0, schrauben = STANDARD): BotKopf {
  return { schrauben, sprungRest: 0, ohneFortschritt: 0, bestesX: x,
           anlaufRest: 0, trittSperre: 0 };
}

/** Ab wann gilt "er kommt nicht weiter". */
export const FESTGEFAHREN_AB = 1.6;
/** Wie lange er zurueckgeht, um Anlauf zu nehmen. */
const ANLAUF_DAUER = 0.45;


/**
 * Von wo aus ein Tritt angesprungen wird, in Kacheln.
 *
 * Gemessen steigt der Wolf 144 Punkte und laeuft 430 je Sekunde; ein
 * voller Sprung traegt damit gut sechs Kacheln weit. Ein Bot, der immer
 * voll springt, ueberfliegt jeden Tritt, der naeher liegt - und genau
 * die schmalen Tritte im Kanal liegen naeher. Also wird die Haltedauer
 * aus der Entfernung gerechnet: nah kurz, weit lang.
 */
const ZIEL_NAH = 1.3;
const ZIEL_WEIT = 4.2;

export function botEntscheidet(l: Lage, k: BotKopf, dt: number): Tastendruck {
  const t: Tastendruck = { links: false, rechts: false, springen: false,
                           hocken: false, schiessen: false };
  k.trittSperre = Math.max(0, k.trittSperre - dt);
  k.sprungRest = Math.max(0, k.sprungRest - dt);
  k.anlaufRest = Math.max(0, k.anlaufRest - dt);
  if (!l.lebt || l.geschafft) { k.ohneFortschritt = 0; return t; }

  // --- Fortschritt messen. Das ist das wichtigste Signal: Wo er steht,
  //     verlangt die Stelle etwas, das sich nicht von selbst ergibt.
  if (l.x > k.bestesX + 4) { k.bestesX = l.x; k.ohneFortschritt = 0; }
  else k.ohneFortschritt += dt;

  const springen = () => { if (l.amBoden) k.sprungRest = k.schrauben.haltedauer; };

  // --- Ducken geht vor: Unter einem Balken hilft kein Sprung.
  if (l.deckeNiedrig) t.hocken = true;

  // --- Treten, wenn ein Ball in Reichweite ist. Der Tritt ist die
  //     Hauptmechanik; wer ihn verpasst, verliert den Ball.
  if (l.ball && Math.abs(l.ball.dx) < W.SCHUSS_WEITE * 0.9
      && Math.abs(l.ball.dy) < W.SCHUSS_HOEHE && k.trittSperre <= 0) {
    t.schiessen = true;
    k.trittSperre = 0.25;
  }

  // --- Gegner: Wer ueber ihm ist, springt auf ihn. Wer neben ihm steht,
  //     springt, um ueber ihn zu kommen.
  if (l.gegner && Math.abs(l.gegner.dx) < W.KACHEL * 2.2) {
    const ueber = l.gegner.dy > W.KACHEL * 0.6;   // Gegner ist unter uns
    if (!ueber && l.amBoden) springen();
  }

  // --- Festgefahren: zuruecktreten und neu anlaufen. Ein Mensch macht
  //     dasselbe, und wie oft es noetig ist, ist genau das Mass.
  if (k.ohneFortschritt > FESTGEFAHREN_AB && k.anlaufRest <= 0) {
    k.anlaufRest = ANLAUF_DAUER;
    k.ohneFortschritt = 0;
  }
  if (k.anlaufRest > 0) {
    t.links = true;
    if (k.sprungRest > 0) t.springen = true;
    return t;
  }

  // --- Sonst immer nach rechts, zum Tor.
  t.rechts = l.x < l.zielX;

  // --- Springen: vor einer Wand, vor einer Stufe, vor einem Abgrund.
  if (l.amBoden) {
    if (l.wandVoraus) springen();
    else if (l.abgrundIn !== null) {
      /**
       * Vor einem Abgrund wird GEZIELT, nicht nur gesprungen. Gesucht
       * ist der naechste Tritt jenseits der Kante; die Haltedauer kommt
       * aus seiner Entfernung. Wer blind voll springt, landet hinter
       * dem schmalen Pfahl im Wasser - und das ist kein Befund ueber
       * das Level, sondern einer ueber den Bot.
       */
      const ziel = l.landungen.find(z => z.linksX > l.x + W.KACHEL * 0.4);
      if (ziel) {
        const mitte = (ziel.linksX + ziel.rechtsX) / 2;
        const weit = (mitte - l.x) / W.KACHEL;
        if (weit <= ZIEL_WEIT && l.abgrundIn < W.k(k.schrauben.absprungVor) + W.KACHEL * 0.7) {
          const anteil = Math.min(1, Math.max(0.42,
            (weit - ZIEL_NAH) / (ZIEL_WEIT - ZIEL_NAH)));
          if (l.amBoden) k.sprungRest = k.schrauben.haltedauer * anteil + 0.06;
        }
      } else if (l.abgrundIn < W.k(k.schrauben.absprungVor)) springen();
    }
  }
  if (k.sprungRest > 0) t.springen = true;
  return t;
}
