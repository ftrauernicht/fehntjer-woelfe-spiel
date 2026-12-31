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

/**
 * Sichtfeld. 1280x720 zeigt damit 26,7 x 15 Kacheln. Die Hoehe steht fest;
 * auf einem laengeren Bildschirm (Handy quer) waechst nur die Breite, bis
 * `breiteMax` (21:9), siehe logik/bildformat.ts. Die Spielregeln haengen an
 * keiner der beiden Zahlen.
 */
export const BILD = { breite: 1280, hoehe: 720, breiteMax: 1680 };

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

/**
 * So breit ist der Koerper des Wolfs, in Kacheln: schmaler als das Bild (szene-probe.ts,
 * create). Die Sprung-Huelle (logik/sprung-huelle.ts) braucht ihn: Ein Wolf steht an der
 * Kante, solange ein Stueck seines Koerpers aufliegt.
 */
export const KOERPER_BREIT = 0.8;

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
/*
 * DIE SCHWELLEN STEHEN IM LEVEL (GRENZEN in level-<name>.ts), nicht hier. Sie
 * wachsen mit ihm: Bei 130 Kacheln waren 6/11/16 richtig, bei 310 sind es
 * 26/58/90. Ob Gold ueber dem liegt, was ohne Baelle geht, rechnet
 * werkzeug/level-pruefen.mjs fuer jedes Level nach.
 */

/**
 * PLATIN IST KEINE SCHWELLE, SONDERN EINE BEDINGUNG.
 *
 * Bronze, Silber und Gold messen, WIE VIEL man getan hat - und dafuer
 * gibt es mehrere Wege. Platin misst etwas anderes: VOLLSTAENDIGKEIT.
 * Es gibt es nur, wenn JEDER Ball des Levels weggetreten wurde.
 *
 * Damit bekommen die Baelle eine Aufgabe, die keine andere Quelle
 * uebernehmen kann - und das Anrempeln bekommt sein Gewicht: Der erste
 * verlorene Ball kostet Platin fuer diesen Anlauf, sofort und
 * endgueltig. Darum wird es angezeigt, solange es noch moeglich ist.
 *
 * Platin ist nichts, das man sammelt. Es ist etwas, das man BEHAELT.
 */
export const PLATIN_FARBE = 0xe5e4e2;

/**
 * Ein im Level VERSTECKTER Pokal fuellt auf einen Schlag mit.
 *
 * Er ist damit die Abkuerzung zum naechsten Metall - und liegt deshalb
 * dort, wo es weh tut. Gold liegt am Ende der Sprungfolge.
 *
 * Diese Werte MUESSEN mit den Schwellen darueber mitwachsen. Als das
 * Level von 130 auf 310 Kacheln ging, wurden die Schwellen auf 14/27/42
 * gezogen, diese Zahlen aber nicht - ein Goldpokal fuellte danach 6 von
 * 42, also ein Siebtel, statt der gedachten Abkuerzung. Gemessen beim
 * Einsammeln, nicht beim Lesen.
 */
export const FUND_WERT: Record<"bronze" | "silber" | "gold", number> = {
  bronze: 5, silber: 9, gold: 14,
};

/*
 * DAS STADIONTOR VERLANGT ZWEIERLEI (ADR 0032): Bronze im Pokal UND
 * `torBaelle` weggetretene Baelle - beides aus GRENZEN des Levels.
 */
/**
 * Wie lange der Auftrag hoechstens steht, wenn Taste I oder der ?-Knopf ihn
 * zurueckholt, in Sekunden; die naechste Bewegung nimmt ihn schon vorher weg.
 * Am Levelanfang steht er, bis der Wolf sich zum ersten Mal bewegt
 * (szene-probe.ts, `auftragWeg`; Rueckmeldung 28.12.2026: Er verdeckte die
 * Mitte zu lange). Acht Sekunden waren fuer ein Kind zu kurz zum Lesen
 * (Rueckmeldung 23.12.2026).
 */
export const AUFTRAG_DAUER = 14;
export const TOR_OFFEN_MELDUNG = 3;
/** Ab so vielen Kacheln vor dem Tor sagt das Spiel, was noch fehlt. */
export const TOR_HINWEIS_AB = 9;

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
 *   3. Ein halbe Sekunde TAUMELN: keine Steuerung, kein Tritt. Ueber eine
 *      Kante ins Wasser traegt das seit ADR 0073 nicht mehr; auf Klappe
 *      und Kahn kann eine halbe Sekunde ohne Steuerung trotzdem reichen.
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
/**
 * Der Stoss eines Treffers. Er war einmal so bemessen, dass er am Wassersaum
 * ins Aus schickt (ADR 0018). Seit ADR 0073 endet er an der Kante
 * (`rueckstossAnDerKante` in welt.ts) - die Staerke blieb, damit ein Treffer
 * auf freiem Feld sich anfuehlt wie vorher.
 */
export const GEGNER_RUECKSTOSS = 520;
export const GEGNER_RUECKSTOSS_HOCH = 300;

// --- Glatt und rund: Eis und Kugel (Level 7, ADR 0090) ---------------------

/**
 * AUF EIS GREIFEN DIE PFOTEN SCHLECHTER. Anfahren und Bremsen bekommen nur
 * einen Anteil ihrer Kraft; das Hoechsttempo bleibt. Gerechnet:
 *
 *   anfahren bis Vollgas   0,16 s / 0,3  = 0,53 s   (sonst 0,16 s)
 *   ausrollen aus Vollgas  0,10 s / 0,12 = 0,83 s   (sonst 0,10 s)
 *   Rutschweg dabei        430² / (2 * 4300 * 0,12) = 179 px, knapp vier Kacheln
 *
 * Vier Kacheln sieht ein Kind, ohne dass es weh tut: Wer auf Eis loslaesst,
 * rutscht ein gutes Stueck weiter, und wer losrennen will, kommt erst nach
 * einem halben Schritt in Fahrt. In der Luft aendert sich nichts.
 */
export const EIS_ANLAUF = 0.3;
export const EIS_BREMSE = 0.12;

/**
 * DIE KUGEL DER BOSSLER rollt aus: Sie startet mit BOSSEL_TEMPO und wird
 * gleichmaessig langsamer, bis sie am Ende ihrer Bahn liegt. Vorher holt der
 * Werfer BOSSEL_AUSHOLEN Sekunden lang aus - so sieht man sie kommen.
 * Danach liegt sie BOSSEL_LIEGT Sekunden still und wird geholt.
 */
export const BOSSEL_TEMPO = 8;           // Kacheln/s beim Abwurf: eine Bahn von 20 Kacheln rollt 5 s
export const BOSSEL_AUSHOLEN = 0.9;
export const BOSSEL_LIEGT = 1.2;
/** So gross wie die Bosselkugel im Dorf (Kacheln): grosser als echt, damit man sie im Bild sieht. */
export const BOSSEL_RADIUS = 0.42;
/** Langsamer als das stoesst nicht mehr (Kacheln/s): Eine fast liegende Kugel rollt man einfach mit. */
export const BOSSEL_STOESST_AB = 1.2;
/**
 * WAS EINE KUGEL TUT, DIE DEN WOLF ERWISCHT: Sie stoesst ihn ein Stueck in
 * ihre Richtung, er huepft und kann kurz nicht steuern. Keine Karte, kein
 * Punkt weg - die Boessler sind keine Gegner. Ueber eine Kante traegt der
 * Stoss nicht (ADR 0073 gilt, weil der Wolf dabei taumelt).
 */
export const BOSSEL_STOSS = 600;
export const BOSSEL_STOSS_HOCH = 300;
export const BOSSEL_TAUMEL = 0.35;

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

/**
 * WAS EIN FUCHS AN GELAENDE SCHAFFT.
 *
 * Vorher lief er stur zwischen zwei x-Werten auf einer Ebene. Jetzt
 * schaut er voraus: Liegt Boden da, geht er weiter - auch eine Stufe
 * tiefer. Ist eine Kante ins Wasser, dreht er um. Steht eine Stufe im
 * Weg, huepft er hinauf.
 */
export const FUCHS_SPRUNG = 620;
export const FUCHS_STUFE = 1.6;        // Kacheln, die er hinaufhuepft
export const FUCHS_ABSATZ = 2.4;

/**
 * WIE LANGE EIN FUCHS NACH DEM UMKEHREN NICHT WIEDER UMKEHREN DARF.
 *
 * Ohne diese Sperre zappelt ein eingeklemmter Fuchs: Steht er zwischen
 * zwei Hindernissen, findet er in jeder Richtung einen Grund umzudrehen
 * und tut es jedes Bild - sechzig Kehrtwenden je Sekunde, am selben
 * Fleck. Gemeldet als "bleiben fest an einer Stelle und bewegen sich
 * unfassbar schnell links und rechts".
 *
 * Mit der Sperre wird daraus ein Hin und Her im Schritttempo. Das sieht
 * aus wie ein Fuchs, der nicht weiterweiss - und das ist er ja auch.
 */
export const FUCHS_KEHRT_PAUSE = 0.35;

/**
 * WIE LANGE EIN FESTSITZENDER FUCHS STEHENBLEIBT.
 *
 * Die Kehrt-Sperre allein macht aus sechzig Wenden je Sekunde noch immer
 * knapp drei - gemessen 2,91 bei einem Fuchs zwischen zwei Waenden, der
 * sich dabei ganze 15 Punkte bewegte. Besser als Zappeln, aber immer
 * noch nervoes.
 *
 * Wer zweimal kehrt, ohne dazwischen eine halbe Koerperbreite
 * voranzukommen, steckt fest. Dann bleibt er stehen statt weiterzurudern
 * und versucht es danach neu. Das liest sich als Fuchs, der nicht
 * weiterweiss - und genau das ist er.
 */
export const FUCHS_KLEMM_PAUSE = 1.2;

/**
 * DER GEGNERISCHE TORWART - ein Keiler mit Handschuhen (ADR 0024).
 *
 * Er ist der erste Gegner, den man NICHT wegschiessen kann: Er faengt den
 * Ball und wirft ihn zurueck. Besiegen geht nur mit einem Kopfsprung.
 * Damit ist er ein Tor und kein Hindernis - man muss ueber ihn hinweg,
 * nicht an ihm vorbei.
 */
export const KEILER_TEMPO = 95;          // schwerer als ein Fuchs (155)
export const KEILER_WERT = 9;            // ein Fuchs bringt 4
/** Wie lange er den gefangenen Ball haelt, bevor er ihn zurueckwirft. */
export const KEILER_FANG_DAUER = 0.75;
/**
 * Der WURF ist kein Schuss: hoeher und langsamer als eine Flanke, damit
 * beide Antworten aus ADR 0021 und 0023 gelten - unterlaufen oder
 * volleyen. Eine Flanke kommt mit 700; hiermit hat man Zeit.
 */
export const KEILER_WURF_TEMPO = 400;
/**
 * Obergrenze fuer den Hub. Hoch genug, dass er einen SPRINGENDEN Wolf
 * noch erreicht: Der Wolf steigt mit der Sohle 144 Punkte, sein Rumpf
 * steht im Scheitel also rund 190 ueber dem Boden. Wer darueber hinaus
 * ist, ist ihm davon - und das darf auch so sein.
 */
export const KEILER_WURF_HUB = 640;       // Kacheln, die er hinunterlaeuft

/**
 * DIE FLANKE. Der zweite Schuss des Fuchses.
 *
 * Ein Flachschuss rollt und will weggetreten werden. Eine Flanke fliegt
 * auf Kopfhoehe und will UNTERLAUFEN werden - dafuer gibt es das Ducken.
 * Zwei Schuesse, zwei Antworten; ein Gegner, der nur eine Sache kann,
 * ist nach zweimal durchschaut.
 */
export const FLANKE_ANTEIL = 0.85;
/**
 * Warum die Flanke SCHNELL und KURZ ist, und beides gerechnet:
 *
 * Der Ball soll beim Wolf auf Kopfhoehe ankommen und dort moeglichst
 * WAAGERECHT fliegen - nur dann kann man ihn unterlaufen. Bei 2000 px/s²
 * faellt ein Ball in der Flugzeit t um g·t²/2. Also:
 *
 *   260 px/s ueber 6 Kacheln -> t 1,11 s -> Scheitel 1228 px hoch
 *       = Mondschuss, kommt steil von oben, nicht unterlaufbar
 *   700 px/s ueber 6 Kacheln -> t 0,41 s -> Scheitel   42 px hoch
 *       = flacher Fernschuss, und 42 px ist genau das, was der Wolf
 *         beim Ducken an Kopfhoehe verliert
 *
 * Darum 700 - und darum nur bis 2,4 Kacheln. Denn flach ist der Ball nur
 * NAHE AM SCHEITEL. Weiter draussen faellt er auf dem Weg durch die
 * Duckhoehe hindurch und trifft auch den Geduckten. Gemessen, Treffer
 * bei stehendem und geducktem Wolf:
 *
 *   1,6 Kacheln  stehend getroffen · geduckt vorbei   <- das ist es
 *   2,2 Kacheln  stehend getroffen · geduckt vorbei
 *   2,8 Kacheln  stehend getroffen · geduckt GETROFFEN
 *   3,4 Kacheln  stehend getroffen · geduckt GETROFFEN
 *
 * Das Fenster ist schmal, aber es ist ein echtes: Nahkampf heisst
 * ducken, Distanz heisst wegtreten.
 */
export const FLANKE_TEMPO = 700;
export const FLANKE_HUB = 520;        // Hoechstwert, damit nichts entgleist
export const FLANKE_WEITE = 2.4;      // Kacheln; weiter weg gibt es Flachschuss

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
/** Darunter federt ein liegender Ball nicht mehr nach (px/s): das Ewig-Federn liegt bei 51. */
export const BALL_RUHE_Y = 70;
/** Darunter bleibt ein liegender Ball ganz stehen (px/s) - statt im Kriechgang weiterzuzittern. */
export const BALL_RUHE_X = 6;
/** Ab welchem Tempo ein Ball noch einen Fuchs umhaut. */
export const BALL_HAUT_UM_AB = 190;
/** Wie lange ein getretener Ball liegen bleibt, bevor er ausblendet. */
export const BALL_BLEIBT = 2.6;

/**
 * DUCKEN. Wie klein der Wolf wird, wenn er sich hinhockt.
 *
 * Gemessen statt geraten: Der Koerper muss unter die Flanke passen,
 * sonst ist das Ducken Zierde. Aufstehen geht nur, wenn ueber dem Kopf
 * Platz ist - sonst steht man sich durch die Decke.
 */
export const HOCKE_ANTEIL = 0.73;

/**
 * GEDUCKT KRIECHEN. Vorher hielt Hocken den Wolf vollstaendig an.
 *
 * Das war richtig, solange Ducken nur eine Pose war. Sobald es einen
 * niedrigen Balken gibt, unter dem man DURCH muss, ist Stillstand das
 * Ende der Mechanik - gemessen: geduckt null Kacheln weit. Langsam ist
 * dabei der Punkt: Unter dem Balken soll man sich muehen.
 */
export const HOCKE_TEMPO = 130;

/**
 * WOHIN DIE FLANKE ZIELT - auf den KOPF, nicht auf die Brust.
 *
 * Gemessen: Die Duckpose kommt auf 73 % der Standhoehe, tiefer gibt das
 * Rig nicht her (hub und Kniebeugung ziehen gegeneinander, siehe
 * animationen.mjs). Der Ball hat 17 px Radius. Zielt die Flanke auf die
 * Brustmitte, bleiben zwischen Ballunterkante und geducktem Kopf -2 px -
 * sie trifft also auch den Geduckten. Gemessen und bestaetigt.
 *
 * Auf die Kopfoberkante gezielt sind es +9 px: Der Stehende wird noch
 * voll getroffen (Ueberdeckung 17 px), der Geduckte nicht mehr. Ein Ball
 * auf Kopfhoehe ist ausserdem genau das, was man im Fussball koepft.
 */
export const FLANKE_ZIEL = 0.95;

/**
 * Wie lange ein ANGESTOSSENER Ball noch zu holen ist, in Sekunden.
 *
 * Baelle waren feste Hindernisse: Man blieb an ihnen haengen - und man
 * konnte auf ihnen STEHEN, also mit ihnen huepfen. Das war nicht
 * gemeint. Jetzt rollen sie weg, wenn man sie nur anrempelt, und sind
 * danach noch kurz zu treten. Wegdruecken bringt nichts, Wegschiessen
 * bringt den Punkt.
 */
export const BALL_GNADE = 1.6;
/** Wie hart ein Rempler den Ball wegschiebt. Ein Schuss ist viel haerter. */
export const BALL_REMPLER = 170;
export const BALL_REMPLER_HUB = 130;

/**
 * Wie oft ein Keiler getroffen werden muss, bis er umfaellt.
 *
 * Er ist der staerkere Gegner, und das soll man merken: Der erste
 * Kopfsprung bringt ihn nur aus der Fassung. Danach ist er SAUER -
 * schneller, mit groesserer Reichweite, und er wirft von sich aus.
 */
export const KEILER_TREFFER = 2;
/** Wie viel schneller ein sauerer Keiler ist. */
export const KEILER_SAUER_TEMPO = 1.7;
/** Wie weit ein sauerer Keiler den Wolf verfolgt, in Kacheln. */
export const KEILER_SAUER_SICHT = 9;
/** Was der erste Treffer schon einbringt. */
export const KEILER_ANSTOSS = 3;

/**
 * VERFOLGUNG. Wie weit ein Gegner den Wolf bemerkt, in Kacheln.
 *
 * Kuerzer als die Wurfweite: Erst sieht man den Gegner schiessen, dann
 * erst kommt er. Und er verlaesst dabei NIE seine Strecke - ein Gegner,
 * der dem Wolf durchs ganze Level folgt, faellt ins Wasser oder nimmt
 * einer anderen Stelle ihren Charakter.
 */
export const GEGNER_MERKT = 7;
/** Wie lange ein Gegner stutzt, bevor er losrennt. Das ist das Zeichen. */
export const GEGNER_STUTZT = 0.45;
/** Wie viel schneller ein verfolgender Gegner ist. */
export const GEGNER_JAGD_TEMPO = 1.8;
