/**
 * DIE SPIELWERTE. Alle an einer Stelle, alle hergeleitet, keiner geraten.
 *
 * Diese Datei kennt Phaser nicht und darf es nie - ADR 0006. Sie ist reine
 * Zahlen und Rechnung; was damit geschieht, entscheidet src/spiel/.
 *
 * ALLES haengt an der Kachel. @see decisions/0013-figurenhoehe-96-kachel-48.md
 */

/** Kantenlaenge einer Kachel in Spielpixeln. Der Wolf ist zwei hoch. */
export const KACHEL = 48;

/** Sichtfeld. 1280x720 zeigt damit 26,7 x 15 Kacheln. */
export const BILD = { breite: 1280, hoehe: 720 };

/**
 * SPRUNG, aus den gewuenschten Masen zurueckgerechnet statt ausprobiert.
 *
 * Gewollt ist: drei Kacheln hoch (144 px) in 0,38 s bis zum Scheitel. Drei
 * Kacheln, weil der Wolf damit eine zwei Kacheln hohe Wand ueberwindet und
 * auf einer drei Kacheln hohen Plattform landet - das sind die beiden
 * Masse, die ein Level dauernd braucht.
 *
 *   schwerkraft = 2h / t²   = 2 * 144 / 0,38²  ~ 1995
 *   absprung    = schwerkraft * t = 1995 * 0,38 ~ 758
 *
 * Gerundet auf 2000 und 760 - und dann NACHGEMESSEN, im laufenden Spiel.
 * Damit kommt die Figur nur 138 px hoch, nicht 144. Der Verlust steckt in
 * der Integration: Die Herleitung oben gilt fuer stetige Zeit, Arcade
 * rechnet in Bildschritten, und ein Schritt verschenkt am Scheitel ein
 * Stueck. Die Rechnung ist nicht falsch, sie beschreibt nur etwas anderes
 * als das, was laeuft.
 *
 * Deshalb der gemessene Zuschlag: 760 * sqrt(144/138) = 776.
 * Wer SCHWERKRAFT oder SPRUNG_ZEIT aendert, muss neu messen - nicht neu
 * rechnen.
 */
export const SPRUNG_HOEHE = KACHEL * 3;
export const SPRUNG_ZEIT = 0.38;
export const SCHWERKRAFT = 2000;
export const ABSPRUNG = 776;

/**
 * Variable Sprunghoehe: Wer die Taste frueh loslaesst, springt niedriger.
 * Beim Loslassen wird die Aufwaertsgeschwindigkeit auf diesen Anteil
 * gekuerzt. 0,45 ergibt einen kleinsten Sprung von knapp einer Kachel
 * (gemessen: 47 px) - hoch genug zum Ausweichen, niedrig genug, dass es
 * sich nach Steuerung anfuehlt statt nach Zufall.
 */
export const SPRUNG_ABBRUCH = 0.45;

/** Schneller fallen als steigen. Ohne das fuehlt sich jeder Sprung schwammig an. */
export const FALL_FAKTOR = 1.35;
/** Endgeschwindigkeit im Fall, damit tiefe Stuerze berechenbar bleiben. */
export const FALL_HOECHST = 1200;

/**
 * LAUFEN.
 *
 * Die Sprungweite folgt aus Lauftempo mal Flugzeit.
 *
 * Flugzeit = Stieg + Fall = 0,38 + 0,38/sqrt(1,35) = 0,707 s.
 * NUR DER FALL wird durch FALL_FAKTOR kuerzer, nicht der ganze Flug - der
 * Stieg bleibt, wie er ist. (Beim ersten Anlauf stand hier 2*0,38/1,35 =
 * 0,56 s. Das war falsch gerechnet und haette die Levelmase verdorben;
 * aufgefallen ist es erst beim Nachmessen im laufenden Spiel.)
 *
 * 430 px/s sind rund viereinhalb Koerperlaengen je Sekunde. Gemessen
 * ergibt das 0,717 s Flugzeit und 308 px Weite - SECHSEINHALB KACHELN.
 * Das ist die Zahl, die der Levelbau braucht: So breit darf eine Luecke
 * hoechstens sein, und mit Rand lieber fuenf.
 */
export const RENN_TEMPO = 430;
export const GEH_TEMPO = 190;
/** Ab hier gilt die Figur als rennend statt gehend. */
export const RENN_SCHWELLE = (RENN_TEMPO + GEH_TEMPO) / 2;

/** Vollgas in 0,16 s. Kuerzer wirkt zuckend, laenger wirkt traege. */
export const BESCHLEUNIGUNG = RENN_TEMPO / 0.16;
/** Stehen in 0,10 s. Bremsen darf schaerfer sein als Anfahren. */
export const BREMSUNG = RENN_TEMPO / 0.10;
/** In der Luft laesst sich weniger ausrichten - sonst ist der Sprung beliebig. */
export const LUFT_ANTEIL = 0.55;

/**
 * DIE ZWEI NACHSICHTEN, ohne die ein Jump-und-Run sich falsch anfuehlt.
 * ADR 0006 nennt genau sie als den Grund, Phaser zu nehmen statt selbst
 * zu bauen - gebaut werden muessen sie trotzdem, Phaser bringt sie nicht mit.
 */
/** Kojotenzeit: Nach dem Verlassen der Kante zaehlt ein Sprung noch. */
export const KOJOTE = 0.10;
/** Sprungpuffer: Kurz vor dem Aufsetzen gedrueckt zaehlt beim Aufsetzen. */
export const PUFFER = 0.12;

/** Umrechnung Kacheln -> Pixel, damit Levelmase lesbar bleiben. */
export const k = (n: number): number => n * KACHEL;

/**
 * NACHGEMESSEN im laufenden Spiel, nicht gerechnet. Wer oben etwas
 * aendert, aendert diese Zahlen - dann hier neu eintragen, nachdem
 * gemessen wurde.
 *
 *   Sprung gehalten   144 px   = 3 Kacheln
 *   Sprung getippt     48 px   = 1 Kachel
 *   Sprungweite       308 px   = 6,4 Kacheln bei 0,717 s Flugzeit
 *   Hoechsttempo      430 px/s
 */
export const GEMESSEN = {
  sprungHoehe: 144, sprungHoeheGetippt: 48,
  sprungWeite: 308, flugzeit: 0.717,
} as const;

// --- Wasser --------------------------------------------------------------

/**
 * Wie tief unter der Wasseroberflaeche ein Sturz zaehlt.
 *
 * Nicht null. Ein Satz, der dicht ueber dem Wasser entlanggeht, soll
 * gelingen duerfen; nass wird man erst, wenn die Pfoten wirklich eintauchen.
 */
export const WASSER_TIEFE = 14;

/** Wie lange das "Aus" stehen bleibt, bevor es von vorn losgeht. */
export const AUS_DAUER = 1.1;

// --- Klappbruecke --------------------------------------------------------
//
// Der Zyklus misst 8,4 s. Vier Sekunden zu ist genug, um in Ruhe
// hinueberzukommen: Bei vollem Tempo braucht der Wolf fuer die 5,7 Kacheln
// der Klappe 0,64 s. Wer wartet, wartet hoechstens 4,4 s - lang genug, dass
// das Warten eine Entscheidung ist, kurz genug, dass es nicht nervt.

export const BRUECKE_ZU = 4.0;
export const BRUECKE_SCHWENK = 1.2;
export const BRUECKE_OFFEN = 2.0;
/** Bis hierhin ist die Klappe flach genug, um darauf zu stehen. */
export const BRUECKE_TRAEGT_BIS = 0.08;
/** Wie weit sich die Klappe hebt, in Grad. */
export const BRUECKE_WINKEL = 72;

// --- Torfkahn ------------------------------------------------------------

/**
 * Wie schnell der Kahn treibt, in px/s.
 *
 * Langsam. Ein Kahn ist schwer beladen und wird gestakt; und eine
 * Plattform, die schneller ist als der Spieler denkt, ist keine Mechanik,
 * sondern ein Zufallsgenerator.
 */
export const KAHN_TEMPO = 55;

// --- Sammeln ------------------------------------------------------------

/** Wie nah der Wolf einem Ball kommen muss, in px (Mitte zu Mitte). */
export const AUFSAMMELN = 34;

/** Wie viele Baelle das Stadiontor dieses Levels verlangt. */
export const BAELLE_NOETIG = 20;

// --- Gegnerbaelle --------------------------------------------------------

/**
 * Sie kommen NICHT staendig.
 *
 * Ein Gegner, der im Dauerstrom kommt, ist kein Gegner, sondern Wetter.
 * Darum: Ein Werfer laesst erst los, wenn der Wolf nah genug ist, und dann
 * hoechstens alle paar Sekunden einen.
 */
export const GEGNER_ABSTAND = 5.5;
/** Ab welcher Entfernung ein Werfer ueberhaupt aufwacht, in Kacheln. */
export const GEGNER_SICHT = 15;
export const GEGNER_TEMPO = 135;
/** Was eine Beruehrung kostet - in Baellen, nicht in Leben. */
export const GEGNER_KOSTET = 3;
/** Wie lange der Wolf nach einer Beruehrung unverwundbar ist. */
export const GEGNER_SCHONFRIST = 1.2;
export const GEGNER_RUECKSTOSS = 260;

// --- Schuss --------------------------------------------------------------

/** Wie weit der Tritt vor dem Wolf reicht, in px. */
export const SCHUSS_WEITE = 72;
export const SCHUSS_HOEHE = 60;
/** Wie lange der Tritt dauert und wann in dieser Zeit er trifft. */
export const SCHUSS_DAUER = 0.36;
export const SCHUSS_TRIFFT_AB = 0.12;
export const SCHUSS_TRIFFT_BIS = 0.24;
/** Wie schnell ein getroffener Ball wegfliegt. */
export const SCHUSS_WUCHT = 560;
export const SCHUSS_HUB = 320;
