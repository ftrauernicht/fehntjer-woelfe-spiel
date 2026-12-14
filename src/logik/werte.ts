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
/**
 * WIE TIEF DER WASSERSPIEGEL UNTER DER LAUFLINIE LIEGT.
 *
 * Hier lag er auf null: Die Wasserkante war genau die Lauflinie, und
 * damit lag das Wasser NEBEN dem Land statt darunter - die Torfkante
 * hatte keine sichtbare Boeschung, der Kanal sah aus wie ein Loch mit
 * gruenem Grund. Ein Drittel Kachel darunter, und man sieht die Kante
 * als Kante.
 */
export const WASSER_UNTER_KANTE = 16;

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

// --- Baelle sind Hindernisse, keine Muenzen (ADR 0018) ------------------

/**
 * Ein Ball LIEGT IM WEG und haelt den Wolf auf. Mitnehmen kann man ihn
 * nur, indem man ihn WEGTRITT. Wer nicht tritt, bleibt haengen.
 *
 * Das macht aus dem Einsammeln eine Entscheidung: Jeder Ball kostet
 * Schwung, und mancher liegt da, wo Stehenbleiben teuer ist.
 */
export const SCHUSS_WEITE = 78;
export const SCHUSS_HOEHE = 64;
export const SCHUSS_DAUER = 0.4;
/** Wann im Tritt der Fuss trifft - der Durchzug liegt bei 0.44. */
export const SCHUSS_TRIFFT_AB = 0.16;
export const SCHUSS_TRIFFT_BIS = 0.26;
export const SCHUSS_WUCHT = 620;
export const SCHUSS_HUB = 380;
/** Wie stark ein weggetretener Ball streut, als Anteil der Wucht. */
export const SCHUSS_STREUUNG = 0.5;
export const SCHUSS_DRALL = 700;

// --- Der Pokal fuellt sich ----------------------------------------------

/**
 * JEDER WEGGETRETENE BALL FUELLT DEN POKAL.
 *
 * Es gibt nur noch EINE Waehrung, und man sieht sie an einer Stelle: dem
 * Pokal oben links, der sich von unten fuellt. Welches Metall man am Ende
 * mitnimmt, steht an den drei Marken.
 */
export const POKAL_BRONZE = 6;
export const POKAL_SILBER = 11;
export const POKAL_GOLD = 16;

/**
 * Ein im Level VERSTECKTER Pokal fuellt auf einen Schlag mit.
 *
 * Er ist damit die Abkuerzung zum naechsten Metall - und liegt deshalb
 * dort, wo es weh tut. Gold liegt am Ende der Sprungfolge.
 */
export const FUND_WERT: Record<"bronze" | "silber" | "gold", number> = {
  bronze: 3, silber: 5, gold: 6,
};

/** Das Stadiontor oeffnet, sobald wenigstens Bronze im Pokal steht. */
export const TOR_BRAUCHT = POKAL_BRONZE;

/**
 * Die Schranke am Stadiontor - sie GEHT AUF, sie wird nicht hell.
 *
 * Vorher steckte sie im Bild des Tores fest: Beim Oeffnen wurde das
 * ganze Tor nur etwas heller, und der Wolf jubelte vor einer
 * geschlossenen Schranke. Jetzt ist sie ein eigenes Teil mit Drehpunkt
 * am linken Ende.
 */
export const SCHRANKE_WINKEL = -74;
export const SCHRANKE_DAUER = 0.9;

// --- Gegnerbaelle --------------------------------------------------------

/**
 * Sie kommen NICHT staendig, und sie kommen nicht aus dem Nichts: Jeder
 * Gegnerball hat einen Fuchs, der ihn geschossen hat (ADR 0018).
 */
export const GEGNER_TEMPO = 155;
/** Rollwiderstand - ein Ball rollt aus, er faehrt nicht. */
export const GEGNER_REIBUNG = 26;
export const GEGNER_ABPRALL = 0.42;
/**
 * WAS EIN TREFFER KOSTET.
 *
 * Drei Dinge zusammen, nicht eins - ein Treffer soll weh tun, ohne dass
 * man von vorn anfaengt:
 *
 *   1. FUENF Baelle aus dem Pokal. Das kann einen ganzen Rang kosten.
 *   2. Sie fliegen SICHTBAR heraus und sind weg. Man sieht, was es
 *      gekostet hat, statt es an einer Zahl ablesen zu muessen.
 *   3. Ein halbe Sekunde TAUMELN: keine Steuerung, kein Tritt. In einer
 *      Sprungfolge ueber Wasser ist das oft das Aus - und genau dort
 *      stehen die Fuechse.
 */
export const GEGNER_KOSTET = 5;

/**
 * DREI TREFFER UND MAN IST DRAUSSEN.
 *
 * Fussballrichtig und ohne Erklaerung lesbar: Zwei gelbe Karten, dann
 * die rote. Die Karten stehen oben links unter dem Pokal, und man sieht
 * von Anfang an, wie viele man noch hat.
 *
 * Mit dem Rettungspunkt zusammen ergibt das die Strafe: Platzverweis
 * heisst zurueck zur letzten Eckfahne - und bei nur einer Fahne im Level
 * ist das weit.
 */
export const TREFFER_BIS_AUS = 3;
export const TAUMEL_DAUER = 0.5;
/** Wie schnell die verlorenen Baelle aus dem Wolf herausspritzen. */
export const VERLUST_WUCHT = 290;
export const GEGNER_SCHONFRIST = 1.2;
/** Weit genug, dass ein Stoss am Wassersaum wirklich ins Aus schickt. */
export const GEGNER_RUECKSTOSS = 520;
export const GEGNER_RUECKSTOSS_HOCH = 300;

// --- Fuechse -------------------------------------------------------------

/** Wie schnell ein Fuchs auf seinem Stueck hin und her geht. */
export const FUCHS_TEMPO = 62;
/** Ab wann er den Wolf sieht, in Kacheln. */
export const FUCHS_SICHT = 13;
/** Sekunden zwischen zwei Schuessen desselben Fuchses. */
export const FUCHS_WURF = 4.2;
/** Wie schnell er nach einem Kopfsprung in die Kabine rennt. */
export const FUCHS_FLUCHT = 300;
export const FUCHS_WEG_NACH = 2.4;
/** Wie hoch der Wolf von einem Fuchskopf abprallt. */
export const KOPFSPRUNG_ABPRALL = 560;

/**
 * WAS EIN BESIEGTER FUCHS EINBRINGT.
 *
 * Vier Baelle, und das ist mit Absicht viel: Ein Treffer kostet fuenf,
 * ein Fuchs bringt vier. Die Rechnung sagt damit klar, was sich lohnt -
 * angreifen, nicht ausweichen. Drei Fuechse sind zwoelf Baelle, also
 * drei Viertel des Weges zu Gold; wer alle drei besiegt, braucht nur noch
 * eine Handvoll Baelle.
 */
export const FUCHS_WERT = 4;

/** Wie lange der Fuchs sein Siegergesicht zeigt. */
export const FUCHS_FREUT_DAUER = 1.4;

// --- Was ein getretener Ball danach tut --------------------------------

/**
 * Ein getretener Ball ist kein Zaehler, der wegfliegt - er ist ein BALL.
 *
 * Er springt, rollt aus, faellt ins Wasser, und wenn er einen Fuchs
 * trifft, haut er ihn um. Damit sind die eigenen Baelle zugleich die
 * Munition, und das Wegtreten lohnt sich doppelt.
 */
export const BALL_ABPRALL = 0.58;
export const BALL_REIBUNG = 34;
/** Ab welchem Tempo ein Ball noch einen Fuchs umhaut. */
export const BALL_HAUT_UM_AB = 190;
/** Wie lange ein getretener Ball liegen bleibt, bevor er ausblendet. */
export const BALL_BLEIBT = 2.6;
