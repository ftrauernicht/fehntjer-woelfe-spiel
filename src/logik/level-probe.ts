/**
 * DIE LEVELDATEN DES PROBELEVELS - reine Daten, kein Phaser.
 *
 * Bis zum 18.12.2026 standen sie oben in `spiel/szene-probe.ts`, mitten
 * zwischen Zeichenkonstanten und Gegnerbildern. Hier stehen sie, weil
 * ADR 0005 ("Level als Daten") es verlangt und weil Werkzeuge sie OHNE
 * Browser lesen muessen: die Schwebe-Pruefung, die Pruefsumme des Levels
 * fuer das Archiv des Lerners. Node 25 laedt diese Datei direkt - darum
 * importiert sie nur Typen. Braucht sie einmal mehr, dann mit `.ts`-Endung,
 * sonst findet Node es nicht.
 *
 * WIE EIN TEIL HIER STEHT (Plan "nichts schwebt", R3)
 *
 * Ein Teil, das auf etwas steht, traegt hier KEINE Hoehe. Es traegt nur
 * sein x - und wo unter ihm zwei Ebenen liegen, welche:
 *
 *     [117.8, "heuballen"]     steht auf dem, was unter ihm ist (Gelaende)
 *     [26.75, "heide"]         ebenso - hier ist das torf-2, sie steht oben
 *     [122.9]                  ein Ball, auf dem, was unter ihm ist
 *     [157.65, "oben"]         zwei Ebenen (Steg ueber Gleis): oben auf dem Steg
 *     [156.65, "unten"]        ... und unten im Gleis
 *
 * `wahl` gehoert dorthin, wo unter dem Teil zwei Ebenen liegen, zwischen
 * denen Platz ist; ohne sie steht das Teil auf der oberen. Steht sie, wo es
 * nur eine gibt, ist das ein Verstoss - ein Block deckt den Boden unter
 * sich zu, wer auf ihm steht, hat nur eine Ebene.
 *
 * Die Hoehe rechnet `levelPlatzieren()` in logik/auflage.ts aus Gelaende,
 * Wasser und Bildmassen - dieselbe Rechnung, die die Pruefung macht. Bis
 * dahin stand hier je Teil eine getippte Standzeile, und genau die war die
 * haeufigste Ursache dafuer, dass etwas schwebte: Sie wusste nichts vom
 * Gelaende, und wer das Gelaende aenderte, vergass sie.
 *
 * x IST IMMER DIE LINKE BILDKANTE, in Kacheln - fuer Dinge, Schmuck, Baelle
 * und Pokale gleich. Baelle trugen bis zum 18.12. ihre MITTE auf x, alles
 * andere die linke Kante; neun Baelle hingen dadurch halb neben dem Tritt,
 * auf den sie gehoerten. Die linke Kante, weil
 *   - Gelaende, Kanaele und Stege ihre Spannen ebenfalls mit Kanten angeben
 *     und die Regel damit rechnet,
 *   - ein Bild mit `setOrigin(0, 1)` genau dort sitzt, wo x sagt, und
 *   - Tiled (ADR 0005) ein Kachelobjekt ebenso an seiner linken unteren
 *     Ecke fuehrt - ein spaeterer Export braucht keine Umrechnung.
 * Ein Ball MITTIG auf einem Tritt steht deshalb bei
 *   x(Tritt) + (Trittbreite - Ballbreite) / 2 / 48,
 * und die Zahl steht so im Kommentar daneben.
 *
 * Nicht betroffen sind PUNKTE: Wo ein Fuchs anfaengt (FUECHSE, KEILER) und
 * wohin ein Sturz zurueckfuehrt (RETTUNG) - das sind Orte fuer Figuren,
 * keine Bildkanten. An einem Rettungspunkt steht der Mast der Eckfahne.
 *
 * Verstoesst ein Teil gegen die Regel, meldet die Szene es im
 * Entwicklungsbau laut (console.error und ein roter Rahmen im Spiel) und
 * `node werkzeug/auflage-vorab.mjs` scheitert. Verschoben wird im Level,
 * nicht in der Regel.
 */
import type { Ausnahme, BallEintrag, KahnEintrag, KlappenEintrag, TeilEintrag } from "./auflage.ts";
import type { Grenzen } from "./level.ts";

/**
 * DAS PROBELEVEL - ein Stueck Fehn, in KACHELN. Zeile 0 ist oben.
 *
 * Grundsatz (ADR 0015): Eine Plattform braucht einen GRUND, oben zu sein.
 * Es gibt drei, und alle drei kommen hier vor.
 *
 *   Sie IST der Boden      die Hochmoorkante, eine Stufe im Gelaende
 *   Sie steht auf dem      Torfsoden, zu eins, zwei oder drei gestapelt;
 *   Boden                  das Portal der Klappbruecke
 *   Sie spannt oder        der Bohlenweg auf Pfaehlen ueber dem Kanal,
 *   schwimmt               die Klappe der Bruecke, der Torfkahn
 *
 * Die Breite steht NICHT hier - sie kommt aus der Grafik. Ein gezeichnetes
 * Brett auf ein Kachelmass zu zerren, waere verkehrt herum: Dann entschiede
 * das Raster ueber das Bild statt das Bild ueber das Raster. Das Level
 * waehlt aus den vorhandenen Teilen und setzt sie an Kachelgrenzen.
 *
 * Erreichbarkeit geprueft gegen W.GEMESSEN: hoechstens drei Kacheln hoch,
 * hoechstens fuenf Kacheln Luecke, jeweils von Rand zu Rand.
 */
export const BODEN_ZEILE = 13;
export const LEVEL_BREITE = 504;

/**
 * DIE GEMESSENEN BREITEN, in Kacheln - aus ausgabe/atlas/kulisse-teile.json.
 *
 * Hier stehen sie nur als Notiz. Beim ersten Entwurf habe ich sie geschaetzt
 * und mich um das Doppelte vertan: Ein Bohlenweg von 11,9 Kacheln spannte
 * ueber den ganzen Kanal, ein Kahn von 10,2 lag halb an Land. Wer dieses
 * Level aendert, rechnet mit diesen Zahlen, nicht mit dem Augenmass.
 *
 *   moor-links  5,7   moor-mitte  5,1   moor-rechts  5,7
 *   torf-1      3,5   torf-2      4,2   torf-3       4,5
 *   bruecken-klappe 5,7 (dazu drueben 2,4 Auffahrt)   kahn-beladen 8,8
 *   dalben 0,8   pfahl 0,8   buelte-klein 1,1   buelte-gross 2,0
 *   torfsode 1,5   seerose 2,0   baumstumpf 1,6
 *
 * Daraus folgt eine harte Untergrenze: Ein Gelaendelauf braucht mindestens
 * 11,4 Kacheln, sonst passen linker und rechter Abschluss nicht nebeneinander.
 */

/** Gelaendelaeufe: von, bis, Oberflaeche - alles in Kacheln. */
export const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  // --- Erster Teil: das Lehrstueck. Kanal, Torfstich, Klappbruecke, Kahn.
  [0, 15, 13],
  [24, 36, 13],
  [41, 56, 13],
  [77, 95, 13],
  // Die Hochmoorkante liegt AUF dem Lauf darunter und zeigt ihre eigenen
  // Schnittflaechen. Deshalb kommt sie nach ihm.
  [82, 95, 10],
  // --- Das Feld. Heuballen stehen herum, auf die man springt.
  [113, 140, 13],
  // --- Das Loregleis, mit dem niedrigen Durchgang (siehe NIEDRIG) und der
  //     zweiten Hochmoorkante, auf der Silber liegt.
  [148, 178, 13],
  [164, 178, 10],
  // --- Langer flacher Lauf: hier stehen die Fuechse frei.
  [186, 214, 13],
  // --- Die Fuchsgasse mit der hohen Kante. Gold liegt ganz oben.
  //     Die Kante endet bei 245,5, anderthalb Kacheln VOR dem Bohlensteg
  //     (247, buendig auf Zeile 8,8). Der Schacht dazwischen ist der
  //     Eingang zum Duckgang: Wer springt, kommt auf den Steg zum Gold;
  //     wer weiterlaeuft, faellt hinab und duckt sich unter dem Steg durch.
  //     Reichte die Kante bis an den Steg, war der Duckgang von links nicht
  //     zu erreichen - eine Route, die es nur rueckwaerts gab.
  [232, 262, 13],
  [240, 245.5, 8.8],
  // --- Vor dem Torfhafen.
  [278, 292, 13],
  // --- DAS HOCHMOOR (331-410), in Stufen von drei Kacheln. Zwei Kuppen,
  //     dazwischen ein Tal (362-374): Ueber den Steg geht es oben weiter,
  //     wer hinter ihm hinunterspringt, findet unten, was man von oben nicht
  //     sieht. Nach links kommt man aus dem Tal nicht heraus, nach rechts
  //     ueber den Ballen.
  [331, 410, 13],
  [340, 362, 10], [348, 362, 7],
  [374, 404, 10], [379, 398, 7], [384, 396, 4],
  // --- Die Torfhalde, und hinter ihrem Kanal das Stadionfeld.
  [428, 452, 13],
  [470, 504, 13],
];
/** Auf der zweiten Kuppe (Zeile 4) springt er ueber den oberen Bildrand. */
export const OBEN = 4;

/**
 * Wo kein Gelaende ist, ist Wasser - und Wasser ist aus.
 *
 * Drei Sorten, und das ist Absicht: Der breite Kanal zwingt zur Mechanik,
 * der schmale Torfstich zwingt mitten an Land zu einem Sprung, und das
 * erste Stueck lehrt beides an etwas, das man noch ueberblickt.
 */
export const KANAL: Array<[von: number, bis: number]> = [
  [15, 24], [36, 41], [56, 77],
  // Der lange Kanal - die erste Sprungfolge, mit zwei Wegen.
  [95, 113],
  // Zwei schmale Torfstiche mitten im Land. Sie unterbrechen den Lauf,
  // ohne eine ganze Mechanik zu brauchen.
  [140, 148], [178, 186],
  // Die ZWEITE Sprungfolge - laenger, kleinere Tritte, kein oberer Weg.
  [214, 232],
  [262, 278],
  // Der Torfhafen: nur mit den Kaehnen zu ueberqueren.
  [292, 331],
  // Der letzte Kanal vor dem Stadion. Wer hier faellt, faellt weit zurueck.
  [410, 428],
  // Noch einmal ein Kahn, diesmal mit dem Stadion vor Augen.
  [452, 470],
];

/**
 * NIEDRIGE DURCHGAENGE. von, bis und die UNTERKANTE in Kacheln.
 *
 * Ein Balken, unter dem nur durchkommt, wer sich duckt. Gemessen: Der Wolf
 * ist stehend 96 px hoch und geduckt 70 - eine Unterkante 1,7 Kacheln ueber
 * dem Boden laesst 82 px, also genau den Geduckten durch und den Stehenden
 * nicht.
 *
 * Erst hierdurch ist das Ducken eine Mechanik und keine Zierde. Und erst
 * hierdurch verdient sich die Abfrage `platzZumAufstehen` ihr Dasein: Wer
 * unter dem Balken die Taste loslaesst, soll nicht durch ihn hindurch
 * aufstehen.
 */
export const NIEDRIG: Array<[von: number, bis: number, unterkante: number]> = [
  [155, 161, 11.3],
  [247, 252, 11.3],
  // Der Steg ueber das Tal: buendig mit der Kuppe (Zeile 7). Hier duckt sich
  // keiner, darunter sind dreieinhalb Kacheln Luft.
  [362, 368, 9.5],
  // Der Duckgang der Torfhalde.
  [436, 441, 11.3],
];

/**
 * Was traegt. x in Kacheln (linke Bildkante), der Name des Teils - die
 * Hoehe rechnet die Auflage-Regel: Im Kanal steckt ein Pfahl so tief, wie
 * AUFLAGE in kunst/vorlage/regeln-kulisse.mjs sagt, an Land steht ein
 * Torfblock auf der Narbe. Seine Oberflaeche ergibt sich daraus und aus
 * Hoehe und Narbe des Bildes.
 */
export const DINGE: TeilEintrag[] = [
  // --- Kanal 1: drei Tritte IM Wasser. Sie stecken tiefer als der Spiegel,
  //     sonst schwaemmen Pfahl und Buelte obenauf.
  [16.3, "dalben"], [18.6, "buelte-gross"], [21.5, "pfahl"],
  /*
   * --- Moortreppe. Eine Sode ist eine Kachel hoch, drei uebereinander sind
   *     genau die Sprunghoehe - mehr geht nicht, und das ist Absicht.
   *
   * Bis zum 18.12.2026 waren es DREI Bloecke (torf-1, -2, -3) auf einem
   * Lauf von zwoelf Kacheln. Die Fuesse der drei messen zusammen 10,8
   * Kacheln, und an jedem Laufende faellt die Narbe auf rund 0,8 Kacheln
   * ab - das passt nicht. Darum steckte torf-2 halb in torf-3, und torf-3
   * hing mit einem Drittel ueber dem Torfstich. Beides ging nur auf, wenn
   * man sich das eine VOR dem anderen dachte (entschieden: im Level
   * aufloesen). Auch Kante an Kante passen die drei nicht: ihre Bilder
   * sind zusammen 12,2 Kacheln breit, der Lauf 12. Die Treppe hat jetzt
   * zwei Stufen, zwei und drei Kacheln hoch, Bild an Bild (torf-2 ist
   * 4,23 Kacheln breit); torf-1 macht die Stufe vor der Hochmoorkante.
   * Wo genau, entscheidet die Narbe: Bei 26,85 lag torf-2 zu 12 % ueber
   * einer Kerbe, und im Bild schien darunter ein Himmelsstreifen durch;
   * bei 26,2 traegt die Narbe 94 % von torf-2 und torf-3 ganz.
   */
  [26.2, "torf-2"], [30.43, "torf-3"],
  // --- Torfstich: ein einzelner Tritt in der Mitte.
  [38.3, "torfsode"],
  // --- Festland, aber nicht flach.
  [44, "baumstumpf"], [47, "buelte-klein"],
  // Die grosse Buelte stand bei 50,5 mit ihrer rechten Kante in der
  // Birke; jetzt steht sie davor, und die Birke ist weg (siehe SCHMUCK).
  [50, "buelte-gross"],
  /*
   * --- Kanal 2: Klappbruecke, dann der Kahn (siehe KLAPPEN und KAEHNE).
   *     Portal und Auffahrt gehoeren zur Bruecke und stehen nicht hier.
   */
  // Kein Pfahl vor dem Ufer: Er stand bei 76,0-76,77 genau dort, wohin der
  // Kahn ganz rechts faehrt (bis 76,77), und das Ufer beginnt bei 77 - es
  // war kein Platz fuer ihn. Den Fahrweg zu kuerzen haette die Ueberfahrt
  // veraendert; der Pfahl war entbehrlich (entschieden am 18.12.).
  /*
   * --- Aufstieg auf die Hochmoorkante. Hier stand torf-2 bei 79 und
   *     ragte mit 1,2 Kacheln IN die Kante (ab 82). torf-1 (3,5 Kacheln)
   *     passt davor, Bild an Kante: erst eine Kachel hinauf, dann zwei auf
   *     die Kante. Links davon bleibt 78 frei - dort setzt
   *     werkzeug/gruende-pruefen.mjs den Wolf ab.
   */
  [78.45, "torf-1"],

  // --- SPRUNGFOLGE 1 ueber den langen Kanal, 18 Kacheln.
  //     Unten sieben kurze Tritte zum Durchkommen, oben drei Bohlen auf
  //     Kantenhoehe zum Weiterkommen.
  [96.5, "pfahl"], [99, "pfahl"], [101.5, "buelte-klein"],
  [104, "pfahl"], [106.5, "seerose"], [109, "pfahl"],
  [111, "torfsode"],
  // Die Bohlen tauchen mit ihren gemalten Pfosten ein (AUFLAGE
  // "bohlen-kurz"). Ihre Hoehe war zweimal von Hand falsch: erst
  // schwebten die Pfosten ueber dem Wasser, dann war gegen die falsche
  // Linie gemessen. Jetzt rechnet sie die Regel.
  [97, "bohlen-kurz"], [102.5, "bohlen-kurz"],
  [108, "bohlen-kurz"],

  // ====================== DAS FELD (113-140) ============================
  //
  // Heuballen sind das, was auf einem Fehn-Feld herumsteht, und sie sind
  // genau so hoch, wie man springt. Ein Ballen ist eine Stufe, ein Stapel
  // zwei - zusammen eine Treppe, die man sich selbst legt.
  // Der erste Ballen stand bei 118 mit dem halben Fuss ueber einer Kerbe
  // der Narbe; 0,2 Kacheln weiter links steht er ganz.
  [117.8, "heuballen"], [122.5, "heuballen-stapel"],
  [127, "heuballen"], [131.5, "heuballen-stapel"],
  [136, "heuballen"],
  [120.5, "wollgras"], [133.5, "heide"],

  // --- Torfstich 3: zwei Tritte, schmal.
  [142.5, "pfahl"], [145, "buelte-klein"],

  // ================== LOREGLEIS UND KANTE 2 (148-178) ===================
  // Die Lore ist die Treppe auf den ersten Bohlensteg: Oberkante 10,65,
  // dann ein Satz von 1,8 Kacheln hinauf auf das Brett (8,8).
  //
  // ZWISCHEN LORE UND STEG BLEIBT GLEIS FREI (153,33-155). Dort stand ein
  // Heuballenstapel buendig am Steg - wer von links kam, stand oben auf
  // ihm, und der Steg war von dort eine Wand. Den Duckgang darunter gab es
  // nur von rechts. Jetzt teilt sich der Weg an der Lore: springen fuehrt
  // aufs Brett, weiterlaufen ins Gleis und geduckt unter dem Steg durch.
  [150.5, "torflore"],
  // Der Aufstieg auf die zweite Kante: Ballen, Stapel, dann die Kante.
  /*
   * Hier stand zusaetzlich ein torf-2. Es ist 4,2 Kacheln breit und ragte
   * damit von 162,9 bis 167,1 - also 3,1 Kacheln IN die Hochmoorkante,
   * die bei 164 beginnt. Im Bild sah es aus, als schwebe ein Ziegelblock
   * vor der Kante. Weiter links haette es den Duckgang unter dem Steg
   * zugestellt; die Stufe auf die Kante macht der Heuballen allein.
   */
  [162, "heuballen"],
  [167, "wollgras"], [175, "schilfkolben"],
  // --- Torfstich 4.
  [180.5, "seerose"], [183, "pfahl"],

  // ====================== DER FLACHE LAUF (186-214) ======================
  [190, "baumstumpf"], [194, "buelte-gross"],
  [205, "heuballen"], [208.5, "heuballen-stapel"],
  // Die Heide stand bei 212 mit dem rechten Drittel auf dem abfallenden
  // Laufende (ab 213,2).
  [199, "birke"], [211.5, "heide"],

  // ============ SPRUNGFOLGE 2 (214-232): die haertere =================
  //
  // Achtzehn Kacheln wie die erste, aber ohne oberen Weg und mit mehr
  // Seerosen - die sind die kleinsten Tritte, die es gibt.
  [215.5, "pfahl"], [218, "seerose"], [220.5, "pfahl"],
  [223, "buelte-klein"], [225.5, "seerose"], [228, "pfahl"],
  [230.5, "torfsode"],

  // ===================== DIE FUCHSGASSE (232-262) =======================
  //
  // Der Aufstieg auf die hohe Kante geht nur ueber die Ballen: Vier
  // Kacheln sind mehr, als ein Sprung schafft.
  // Der Stapel stand bei 237,5 mit seinem schmalen Fuss ueber einer Kerbe
  // der Narbe (57 % getragen); bei 236,7 steht er ganz.
  [235, "heuballen"], [236.7, "heuballen-stapel"],
  [244, "wollgras"], [254, "heide"],
  /*
   * Die Lore am Ende der Gasse stand bei 261 und damit zu zwei Dritteln
   * hinter dem Laufende 262 ueber dem Kanal, das Gleis sichtbar in der
   * Luft. Jetzt steht sie auf dem Lauf, so weit rechts, wie die abfallende
   * Narbe am Laufende es zulaesst, und der Ballen davor rueckt mit, damit
   * er die Stufe zu ihr bleibt. Dazwischen bleibt eine gute Kachel frei -
   * dort steht der zweite Fuchs der Gasse (FUECHSE).
   */
  [255.9, "heuballen"], [258.35, "torflore"],

  // ================ KANAL 262-278 =======================================
  [264, "pfahl"], [267, "buelte-gross"], [270, "seerose"],
  [273, "pfahl"], [276, "torfsode"],

  // ========================= STADIONFELD ================================
  [282, "birke"], [288, "heide"],

  // ================ DER TORFHAFEN (292-331) =============================
  // Zwei Kaehne, dazwischen eine Buelte. Wer hetzt, springt ins Leere; wer
  // wartet, bis der Kahn kommt, geht einfach hinueber.
  [308.9, "buelte-gross"],

  // ================ DAS HOCHMOOR (331-410) ==============================
  // Drei Kacheln sind genau die Sprunghoehe - vor jeder Stufe liegt darum
  // etwas, auf das man zuerst steigt.
  [334.35, "torf-1"], [343.35, "torf-1"],
  // Der Ausstieg aus dem Tal.
  [371.7, "heuballen"],
  [377.2, "heuballen"], [381.9, "heuballen"],

  // ================ DER LETZTE KANAL (410-428) ==========================
  // Die Klappe liegt drueben nur auf einem Anleger auf, dann geht es ueber
  // Tritte weiter: Hier kommt zusammen, was man einzeln schon kann.
  [421.2, "pfahl"], [425, "torfsode"],

  // ================ DIE TORFHALDE (428-470) =============================
  // Unten durch den Duckgang oder oben ueber die Stapel - beides geht, und
  // auf beiden Wegen liegt etwas, das man vom anderen aus nicht bekommt.
  [431.8, "torflore"], [441.05, "torf-2"], [446.2, "heuballen"],
];

/**
 * BAELLE. x in Kacheln (linke Bildkante) - sie liegen auf etwas, und die
 * Regel legt sie darauf. Ein Ball ist 0,7 Kacheln breit (33,5 px); MITTIG
 * auf einem Tritt liegt er bei x(Tritt) + (Trittbreite - 33,5) / 2 / 48.
 *
 * Achtzehn statt achtundzwanzig, und keiner mehr in der Luft: Ein Ball
 * ist ab jetzt ein HINDERNIS. Er haelt den Wolf auf, und mitnehmen kann
 * man ihn nur, indem man ihn wegtritt ([ADR 0018](../../decisions/0018-baelle-sind-hindernisse.md)).
 *
 * Daraus folgt die Platzierung. Ein Ball auf freiem Feld kostet nichts -
 * man bleibt stehen, tritt, laeuft weiter. Teuer wird er da, wo
 * Stehenbleiben selbst das Risiko ist: auf einem Pfahl ueber dem Wasser,
 * kurz vor einem Absprung, auf dem fahrenden Kahn, auf der Bruecke, die
 * gleich aufgeht. Genau dort liegen sie.
 *
 * Die Reihenfolge ist die Nummer des Balls in jedem Bericht ("Ball 17
 * ist nicht zu holen") - neue Baelle kommen ans Ende.
 */
export const BAELLE: BallEintrag[] = [
  // Zum Anfangen zwei auf festem Boden - damit man den Tritt lernt,
  // bevor er etwas kostet. Das sind die EINZIGEN beiden, die einfach
  // so im Weg liegen.
  [5.65], [10.65],
  // Auf den Trittsteinen des ersten Kanals, mittig: Buelte 18,6 (96 px),
  // Pfahl 21,5 (37 px).
  [19.25], [21.54],
  // Oben auf der Moortreppe, auf der hoechsten Stufe - an derselben Stelle
  // der Stufe wie vorher (0,65 Kacheln hinter ihrer linken Kante).
  [31.08],
  // Auf der Torfsode mitten im Stich (72 px), mittig.
  [38.7],
  // Auf der grossen Buelte (96 px), mittig.
  [50.65],
  // AUF DER KLAPPBRUECKE. Sie geht alle vier Sekunden auf, und der Ball
  // faehrt mit (R6). x ist die alte Mitte 58,5 minus die halbe Ballbreite
  // (16,75 px) - er liegt auf den Pixel, wo er lag.
  [58.151],
  // AUF DEM FAHRENDEN KAHN. Er treibt, waehrend man zielt, und der Ball mit
  // ihm. Alte Mitte 66,4.
  [66.051],
  // Oben auf torf-1, der ersten Stufe hinter dem Kanal (lag auf dem Pfahl
  // vor dem Ufer, der weggefallen ist). Mittig: 78,45 + (3,5 - 0,7) / 2.
  [79.85],
  // Auf der Hochmoorkante.
  [84.65],
  /*
   * Sprungfolge 1, unterer und oberer Weg. Der untere lag auf dem Pfahl
   * bei 109 - UNTER den Bohlen bei 108, mit dem Ball halb im Brett. Jetzt
   * liegt er auf der Seerose 106,5, in der Luecke zwischen zwei Bohlen,
   * mittig (94 px): offen nach oben, und unten bleibt er der Lohn.
   */
  [107.13],
  [104.65],

  // --- DAS FELD: nur auf den Ballen, keiner dazwischen. Wer sie will,
  //     muss hinauf; wer unten durchlaeuft, kommt an keinen. Mittig auf
  //     dem Stapel (71 px).
  [122.9], [131.9],
  // --- Torfstich 3, auf der Buelte mitten im Wasser (54 px), mittig.
  [145.21],
  // --- UNTER DEM BALKEN. Nur geduckt zu erreichen - und geduckt kann man
  //     nicht treten, man muss also wieder aufstehen, wo Platz ist.
  [156.65, "unten"],
  // Oben auf dem Steg - wer die hohe Route nimmt, bekommt mehr als den,
  // der sich unten durchduckt.
  [157.65, "oben"],
  // --- Auf der Lore (136 px), mittig.
  [151.57],
  // --- Oben auf der zweiten Kante, am Rand.
  [173.15],
  // --- Flacher Lauf: nur auf den Ballen.
  [208.9],
  // --- SPRUNGFOLGE 2: auf den Seerosen, den kleinsten Tritten. Hier
  //     kostet ein Ball genau den Schwung, der zum naechsten fehlt.
  [218.63],
  // --- Fuchsgasse: oben auf der hohen Kante, zwischen zwei Fuechsen.
  // Kante (bis 245,5) und Steg (247-252) liegen beide auf Zeile 8,8.
  [241.65], [250.65, "oben"],
  // Dieser lag auf dem abgeschnittenen Stueck der alten Kante und hing
  // danach 192 px in der Luft. Jetzt liegt er UNTER dem Steg - die tiefe
  // Route bekommt damit auch ihren Lohn.
  [249.3, "unten"],
  // --- Kanal 262-278: auf der Seerose, mittig.
  [270.63],
  // --- TORFHAFEN: auf beiden Kaehnen (an derselben Stelle wie auf dem
  //     ersten) und auf der Buelte dazwischen, mittig.
  [294.551], [313.051], [309.55],
  // --- HOCHMOOR: auf der ersten Kuppe, auf dem Steg, und im Tal einer unter
  //     dem Steg und einer davor.
  [356.5], [365, "oben"], [364.4, "unten"], [369.4],
  // Auf der zweiten Kuppe, ganz oben.
  [387], [392.5],
  // --- Letzter Kanal: auf der Klappe (wie auf der ersten) und der Torfsode.
  [412.151], [425.4],
  // --- TORFHALDE: im Duckgang, auf dem Steg darueber, auf dem Stapel, dem Ballen und
  //     der Lore.
  [438.6, "unten"], [439.4, "oben"], [442.82], [446.48], [432.87],
  // --- Letzter Kahn (wie auf dem ersten).
  [454.551],
];

/**
 * VERSTECKTE POKALE. Sie fuellen auf einen Schlag mit.
 *
 * Ein gefundener Pokal ist die ABKUERZUNG zum naechsten Metall - und
 * liegt deshalb dort, wo es weh tut: am Ende der oberen Sprungfolge.
 */
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  // Ueber der Moortreppe; mit torf-3 von 34,3 um 2,07 Kacheln nach links
  // geruckt, damit er ueber derselben Stelle der Stufe schwebt.
  [32.23, 10.1, "bronze"],
  // Silber liegt am aeussersten Ende der zweiten Kante - man sieht es
  // von unten, und man kommt nur ueber Ballen und Torfsoden hin.
  [176.5, 10, "silber"],
  // Gold liegt ganz oben in der Fuchsgasse, zwischen den Fuechsen.
  [249, 8.8, "gold"],
];

/**
 * FUECHSE. x, Standzeile und das Stueck, auf dem sie hin und her gehen.
 *
 * Gegnerbaelle kommen nicht mehr aus dem Nichts - jeder hat einen, der
 * ihn geschossen hat. Springt man einem Fuchs auf den Kopf, haelt er
 * sich den Kopf, laeuft in die Kabine und kommt nicht wieder.
 *
 * Wo sie stehen, ist keine Geschmacksfrage: Jeder steht so, dass seine
 * Baelle UFERWAERTS rollen. Wer getroffen wird, fliegt ins Wasser.
 */
/**
 * DIE TORWARTE (ADR 0024). x, Standzeile, Revier - wie bei den Fuechsen.
 *
 * Es sind zwei, und das ist Absicht: Ein Gegner, den man nicht
 * wegschiessen kann, ist ein Tor. Zu viele Tore sind eine Mauer.
 *
 * Der erste steht im Feld, wo Heuballen daneben stehen - dort lernt man,
 * dass man ihn von oben nehmen muss. Der zweite steht auf der offenen
 * Strecke, ganz ohne Hilfe.
 */
export const KEILER: Array<[x: number, zeile: number, von: number, bis: number]> = [
  [133, 13, 128, 138],
  [205, 13, 198, 212],
  // Der dritte vor dem Stadion.
  [478, 13, 473, 483],
];

export const FUECHSE: Array<[x: number, zeile: number, von: number, bis: number]> = [
  // OBEN AUF DER MOORTREPPE, neben dem Bronzepokal, den er damit bewacht.
  // Der erste Fuchs steht erst hier: Die ersten zwei Baelle soll man in
  // Ruhe wegtreten lernen.
  // (Mit torf-3 um 2,07 Kacheln nach links: Sein Revier bleibt auf der Stufe.)
  [32.93, 10.1, 31.43, 34.43],
  // Direkt hinter der Landung aus dem Torfstich.
  [42.5, 13, 41.5, 43.5],
  // Auf der Hochmoorkante, unmittelbar vor der Sprungfolge.
  [90, 10, 86, 93.5],
  // --- AUF DEM FELD. Er kann jetzt Stufen nehmen und huepft auf die
  //     Ballen, auf denen die Baelle liegen - man ist dort oben nicht
  //     allein.
  [125, 13, 116, 138],
  // --- Am Loregleis, vor dem niedrigen Balken. Geduckt kann man nicht
  //     treten: Wer unter dem Balken Baelle holt, muss zwischen seinen
  //     Schuessen auf- und wieder abtauchen.
  [164, 13, 152, 172],
  // --- Im flachen Lauf, mit viel Strecke.
  [196, 13, 188, 212],
  // --- ZWEI in der Fuchsgasse, oben und unten. Oben bewacht er das Gold
  //     auf dem Steg - nicht die Kante davor: Ueber den Schacht kommt er
  //     nicht, und auf der Kante liesse er das Gold allein.
  [249.5, 8.8, 247, 252],
  // Startet zwischen Ballen und Lore (257,17-258,35) - sein Koerper ist
  // 0,77 Kacheln breit und darf in keinem der beiden stecken.
  [257.75, 13, 234, 260],
  // --- HOCHMOOR: auf der ersten Kuppe, im Tal, auf der zweiten und hinter ihr.
  [355, 7, 349.5, 360.5],
  [369, 13, 364, 371],
  [390, 4, 385, 395],
  [401, 10, 399, 403],
  // Hinter der Torfhalde, vor dem Anleger.
  [450.2, 13, 449.3, 451.2],
];

/**
 * Alle drei stehen auf FREIEM Boden - und das ist keine Kleinigkeit.
 *
 * Der erste Versuch setzte einen Fuchs auf x 48,5, mitten in eine Buelte.
 * Sein Koerper ueberlappte die Buelte, die Trennung schob ihn jedes Bild
 * zurueck, und er lief in drei Sekunden null Pixel - mit gesetzter
 * Geschwindigkeit. Wer patrouilliert, braucht eine Strecke ohne Moebel.
 */

/** Das Stadiontor - das Ziel. Was es verlangt, steht in GRENZEN. */
export const STADION = { x: 488 };

/**
 * DIE SCHWELLEN DIESES LEVELS - und warum sie so hoch sind.
 *
 * Nachgerechnet im fertigen Level: Ohne einen einzigen Ball zu treten
 * kommt man auf 116 Punkte (88 aus Gegnern, 28 aus gefundenen Pokalen).
 * Gold liegt UEBER dem, was ohne Baelle geht: 116 < 122.
 *
 * | Quelle          | Punkte |
 * |---|---|
 * | 43 Baelle       | 43  |
 * | 13 Fuechse a 4  | 52  |
 * | 3 Keiler a 12   | 36  |
 * | 3 Fundpokale    | 28  |
 * | **hoechstens**  | **159** |
 *
 * Dass das in JEDEM Level gilt, rechnet werkzeug/level-pruefen.mjs nach.
 * `torBaelle`: so viele Baelle will das Stadiontor neben Bronze (ADR 0032).
 * Acht von 43 ist bewusst wenig: Es soll den Tritt verlangen, nicht das
 * Absuchen - dafuer gibt es Platin.
 */
export const GRENZEN: Grenzen = { bronze: 38, silber: 80, gold: 122, torBaelle: 8 };

/** Klappbruecken: Scharnier links, Deck im geschlossenen Zustand. Beliebig viele, auch keine. */
export const KLAPPEN: KlappenEintrag[] = [{ x: 56, zeile: 12 }, { x: 410, zeile: 12 }];
/**
 * Der Kahn treibt zwischen diesen beiden Kachelspalten hin und her.
 * Seine Standzeile liegt UNTER der Wasseroberflaeche - ein Boot, das
 * obenauf sitzt statt einzutauchen, sieht aus wie ein Schlitten.
 */
/** Der Kahn SCHWIMMT - er sinkt mit dem Wasserspiegel mit. */
export const KAEHNE: KahnEintrag[] = [
  { von: 65, bis: 68, zeile: 13.6 },
  // Der Torfhafen: 8,8 Kacheln lang, sechs Kacheln Weg. Am nahen Ende steigt
  // man ein, am fernen aus.
  { von: 293.5, bis: 299, zeile: 13.6 }, { von: 312, bis: 318.5, zeile: 13.6 },
  // Der letzte.
  { von: 453.5, bis: 458.5, zeile: 13.6 },
];

/**
 * Was nur dasteht: x (linke Bildkante), Name. Steht es vor etwas, das
 * hoeher ist - einem Torfblock, einem Ballen -, haette es dort zwei
 * Ebenen und die Regel setzte es OBEN drauf. Davor stehen gibt es nicht
 * (entschieden 18.12.2026): Schmuck steht neben einem Ding, nicht davor.
 */
export const SCHMUCK: TeilEintrag[] = [
  // Birke 6 stand mit dem Stamm ueber einer Kerbe der Narbe (0 % getragen),
  // Wollgras 10 hinter Ball 1.
  [2.5, "heide"], [6.4, "birke"], [9.7, "wollgras"],
  // Die Schilfkolben an Laufanfaengen standen auf dem runden Abschluss,
  // dessen Narbe tiefer liegt als die der Flaeche - links darunter Himmel.
  [12.7, "schilfkolben"],
  [24.8, "schilfkolben"],
  // Die Heide stand VOR torf-1 und ging nur in der Tiefe auf. Jetzt steht
  // sie oben auf torf-2 - Heide waechst auf Torf. (Ohne `wahl`: Unter
  // dem Block ist kein Boden zu sehen, also gibt es dort nur eine Ebene.) Das Wollgras bei 35,2
  // stand im neuen torf-3; dahinter faellt der Lauf ab, es ist weg.
  [26.75, "heide"],
  /*
   * Kanal 2 an Land: Heide 45,8 stand halb vor der kleinen Buelte und
   * passt nicht zwischen Baumstumpf und Buelte (1,4 Kacheln, sie ist 1,5);
   * das kleinere Wollgras nimmt ihren Platz. Das Wollgras von 55,9 hing
   * ueber dem Kanal und steht jetzt zwischen den Buelten. Am Ufer
   * steht sonst nichts: Dort steht das Portal der Bruecke.
   */
  [41.6, "schilfkolben"], [45.75, "wollgras"], [48.6, "wollgras"],
  // Schilfkolben 94,8 hing 160 px ueber dem Wasser, 93,0-93,4 stehen ueber
  // einer Kerbe; bei 92,7 steht er ganz.
  [86, "birke"], [90, "heide"], [92.7, "schilfkolben"],
  // Der Schilfkolben von 113,3 stand in der Eckfahne bei 114; er steht
  // jetzt zwischen Heide und dem ersten Ballen.
  [115, "heide"], [116.6, "schilfkolben"],
  // Birke 129 stand mit dem Stamm ueber einer Kerbe der Narbe.
  [128.4, "birke"],
  // Hochmoor und Stadionfeld.
  [338.55, "wollgras"], [341.4, "heide"], [358.8, "birke"], [394, "wollgras"],
  [430.4, "birke"], [471.6, "wollgras"], [484.4, "heide"], [498, "schilfkolben"],
];

/**
 * Wohin es nach einem Sturz zurueckgeht - der Anfang jedes Landabschnitts.
 *
 * Nicht an den Levelanfang. Ein Kind, das am letzten Kanal ins Wasser
 * faellt, soll den Kanal noch einmal versuchen und nicht das ganze Level.
 */
/**
 * RETTUNGSPUNKTE - wenige, und hinter dem Schweren.
 *
 * Wie viele ein Level vertraegt, haengt an seiner LAENGE, nicht am
 * Bauchgefuehl: hundertdreissig Kacheln, also der Start und EIN
 * Zwischenstoppen ([ADR 0019](../../decisions/0019-eckfahnen-als-rettungspunkte.md)).
 *
 * Das Level ist 462 Kacheln lang, also sind es mehr geworden - aber nicht
 * viele. Einer je rund hundert Kacheln, und beide liegen
 * HINTER einer schweren Stelle, nicht davor:
 *
 *   2    - Start.
 *   114  - gleich hinter der ersten Sprungfolge. Alles davor - Kanal,
 *          Moortreppe, Torfstich, Klappbruecke, Kahn, Sprungfolge - ist
 *          EIN Anlauf. Das ist die lange Strecke, und sie soll weh tun.
 *   234  - gleich hinter der zweiten Sprungfolge. Dazwischen liegen das
 *          Feld, der niedrige Balken, die zweite Kante mit Silber und die
 *          haertere Sprungfolge.
 *
 *   279  - hinter der Fuchsgasse und ihrem Kanal.
 *   332.2 - hinter dem Torfhafen, am Fuss des Hochmoors.
 *   429.4 - hinter dem letzten Klappenkanal.
 *
 * Man SIEHT sie: An jedem steht eine Eckfahne. Erloschen und grau, solange
 * sie nicht erreicht ist - rot und im Wind, sobald sie es ist.
 */
export const RETTUNG = [2, 114, 234, 279.5, 332.4, 429.4];

/**
 * BEKANNTE VERSTOESSE - jeder mit Grund, und jeder bleibt in jeder Pruefung
 * sichtbar (auflage-vorab, Konsole der Szene). Er haelt nur den Bau nicht an.
 */
export const AUSNAHMEN: Ausnahme[] = [
  // Zur Zeit keine. Die letzte war der Pfahl vor dem Ufer im Fahrweg des
  // Kahns; er ist weg. Die Baelle auf Klappe und Kahn fahren mit (R6).
];
