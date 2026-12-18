/**
 * DIE LEVELDATEN DES PROBELEVELS - reine Daten, kein Phaser.
 *
 * Bis zum 18.12.2026 standen sie oben in `spiel/szene-probe.ts`, mitten
 * zwischen Zeichenkonstanten und Gegnerbildern. Hier stehen sie, weil
 * ADR 0005 ("Level als Daten") es verlangt und weil Werkzeuge sie OHNE
 * Browser lesen muessen: die Schwebe-Pruefung, die Pruefsumme des Levels
 * fuer das Archiv des Lerners. Node 25 laedt diese Datei direkt - darum
 * importiert sie nichts. Braucht sie einmal etwas, dann mit `.ts`-Endung,
 * sonst findet Node es nicht.
 */

/**
 * DAS PROBELEVEL - ein Stueck Fehn, in KACHELN. Zeile 0 ist oben.
 *
 * Grundsatz (ADR 0015): Eine Plattform braucht einen GRUND, oben zu sein.
 * Es gibt drei, und alle drei kommen hier vor.
 *
 *   Sie IST der Boden      die Hochmoorkante, eine Stufe im Gelaende
 *   Sie steht auf dem      Torfsoden, zu eins, zwei oder drei gestapelt;
 *   Boden                  der Bock der Klappbruecke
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
export const LEVEL_BREITE = 310;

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
 *   bruecken-bock 2,8   bruecken-klappe 5,7   kahn-beladen 8,8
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
  // --- Das Stadionfeld.
  [278, 310, 13],
];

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
  // Der letzte Kanal vor dem Stadion. Wer hier faellt, faellt weit zurueck.
  [262, 278],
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
];

/**
 * Was traegt. x und STANDZEILE in Kacheln - die Zeile ist, wo das Teil mit
 * seiner Unterkante aufsitzt, nicht wo seine Oberflaeche liegt. Die ergibt
 * sich aus Hoehe und Narbe des Bildes und wird gerechnet, nicht getippt.
 */
export const DINGE: Array<[x: number, standzeile: number, name: string]> = [
  // --- Kanal 1: drei Tritte IM Wasser. Sie sitzen eine halbe Kachel tiefer
  //     als die Oberflaeche, sonst schwaemmen Pfahl und Buelte obenauf.
  [16.3, 13.6, "dalben"], [18.6, 13.5, "buelte-gross"], [21.5, 13.6, "pfahl"],
  // --- Moortreppe. Eine Sode ist eine Kachel hoch, drei uebereinander sind
  //     genau die Sprunghoehe - mehr geht nicht, und das ist Absicht.
  [25.5, 13, "torf-1"], [29.5, 13, "torf-2"], [32.5, 13, "torf-3"],
  // --- Torfstich: ein einzelner Tritt in der Mitte.
  [38.3, 13.3, "torfsode"],
  // --- Festland, aber nicht flach.
  [44, 13, "baumstumpf"], [47, 13, "buelte-klein"], [50.5, 13, "buelte-gross"],
  // --- Kanal 2: der Bock steht an Land, die Klappe und der Kahn bewegen
  //     sich (siehe KLAPPE und KAHN).
  [54.6, 13, "bruecken-bock"],
  [63, 13, "seerose"],
  [76, 13.6, "pfahl"],
  // --- Aufstieg auf die Hochmoorkante.
  [79, 13, "torf-2"],

  // --- SPRUNGFOLGE 1 ueber den langen Kanal, 18 Kacheln.
  //     Unten sieben kurze Tritte zum Durchkommen, oben drei Bohlen auf
  //     Kantenhoehe zum Weiterkommen.
  [96.5, 13.6, "pfahl"], [99, 13.6, "pfahl"], [101.5, 13.5, "buelte-klein"],
  [104, 13.6, "pfahl"], [106.5, 13, "seerose"], [109, 13.6, "pfahl"],
  [111, 13.3, "torfsode"],
  // 12,5 liess die Pfosten acht Punkte UEBER dem Wasserspiegel enden -
  // sie schwebten ueber dem Kanal. 12,8 setzt sie hinein.
  // Diese drei standen auf 12,8 und hingen damit zehn Punkte UEBER dem
  // Wasser - ich hatte vorher gegen die falsche Linie gemessen (Zeile 13
  // statt Zeile 13 plus WASSER_UNTER_KANTE, also 624 statt 640). Alles
  // andere im Kanal taucht 14 bis 29 Punkte ein; jetzt tun sie es auch.
  [97, 13.2, "bohlen-kurz"], [102.5, 13.2, "bohlen-kurz"],
  [108, 13.2, "bohlen-kurz"],

  // ====================== DAS FELD (113-140) ============================
  //
  // Heuballen sind das, was auf einem Fehn-Feld herumsteht, und sie sind
  // genau so hoch, wie man springt. Ein Ballen ist eine Stufe, ein Stapel
  // zwei - zusammen eine Treppe, die man sich selbst legt.
  [118, 13, "heuballen"], [122.5, 13, "heuballen-stapel"],
  [127, 13, "heuballen"], [131.5, 13, "heuballen-stapel"],
  [136, 13, "heuballen"],
  [120.5, 13, "wollgras"], [133.5, 13, "heide"],

  // --- Torfstich 3: zwei Tritte, schmal.
  [142.5, 13.6, "pfahl"], [145, 13.5, "buelte-klein"],

  // ================== LOREGLEIS UND KANTE 2 (148-178) ===================
  // Die Lore ist die Treppe auf den ersten Bohlensteg: Oberkante 10,65,
  // dann ein Satz von 1,8 Kacheln hinauf auf das Brett (8,8).
  //
  // ZWISCHEN LORE UND STEG BLEIBT GLEIS FREI (153,33-155). Dort stand ein
  // Heuballenstapel buendig am Steg - wer von links kam, stand oben auf
  // ihm, und der Steg war von dort eine Wand. Den Duckgang darunter gab es
  // nur von rechts. Jetzt teilt sich der Weg an der Lore: springen fuehrt
  // aufs Brett, weiterlaufen ins Gleis und geduckt unter dem Steg durch.
  [150.5, 13, "torflore"],
  // Der Aufstieg auf die zweite Kante: Ballen, Stapel, dann die Kante.
  /*
   * Hier stand zusaetzlich ein torf-2. Es ist 4,2 Kacheln breit und ragte
   * damit von 162,9 bis 167,1 - also 3,1 Kacheln IN die Hochmoorkante,
   * die bei 164 beginnt. Im Bild sah es aus, als schwebe ein Ziegelblock
   * vor der Kante. Weiter links haette es den Duckgang unter dem Steg
   * zugestellt; die Stufe auf die Kante macht der Heuballen allein.
   */
  [162, 13, "heuballen"],
  [167, 10, "wollgras"], [175, 10, "schilfkolben"],
  // --- Torfstich 4.
  [180.5, 13, "seerose"], [183, 13.6, "pfahl"],

  // ====================== DER FLACHE LAUF (186-214) ======================
  [190, 13, "baumstumpf"], [194, 13, "buelte-gross"],
  [205, 13, "heuballen"], [208.5, 13, "heuballen-stapel"],
  [199, 13, "birke"], [212, 13, "heide"],

  // ============ SPRUNGFOLGE 2 (214-232): die haertere =================
  //
  // Achtzehn Kacheln wie die erste, aber ohne oberen Weg und mit mehr
  // Seerosen - die sind die kleinsten Tritte, die es gibt.
  [215.5, 13.6, "pfahl"], [218, 13, "seerose"], [220.5, 13.6, "pfahl"],
  [223, 13.5, "buelte-klein"], [225.5, 13, "seerose"], [228, 13.6, "pfahl"],
  [230.5, 13.3, "torfsode"],

  // ===================== DIE FUCHSGASSE (232-262) =======================
  //
  // Der Aufstieg auf die hohe Kante geht nur ueber die Ballen: Vier
  // Kacheln sind mehr, als ein Sprung schafft.
  [235, 13, "heuballen"], [237.5, 13, "heuballen-stapel"],
  [258, 13, "heuballen"],
  [244, 8.8, "wollgras"], [254, 13, "heide"],
  [261, 13, "torflore"],

  // ================ DER LETZTE KANAL (262-278) ==========================
  [264, 13.6, "pfahl"], [267, 13.5, "buelte-gross"], [270, 13, "seerose"],
  [273, 13.6, "pfahl"], [276, 13.3, "torfsode"],

  // ========================= STADIONFELD ================================
  [282, 13, "birke"], [288, 13, "heide"], [303, 13, "schilfkolben"],
];

/**
 * BAELLE. x und STANDZEILE in Kacheln - sie liegen auf etwas.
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
 */
/*
 * Die Standzeilen sind NACHGEMESSEN, nicht gerechnet: Jede Trittflaeche
 * hat ihre eigene Narbe im Bild, und sechs Baelle sassen bis zu einem
 * Drittel Kachel daneben - teils schwebend, teils halb eingegraben. Eine
 * zu grosszuegige Pruefschwelle hatte sie durchgehen lassen; ab sechs
 * Punkten faellt es auf.
 */
export const BAELLE: Array<[x: number, standzeile: number]> = [
  // Zum Anfangen zwei auf festem Boden - damit man den Tritt lernt,
  // bevor er etwas kostet. Das sind die EINZIGEN beiden, die einfach
  // so im Weg liegen.
  [6, 13], [11, 13],
  // Auf den Trittsteinen des ersten Kanals.
  [18.9, 12.16], [21.8, 12.07],
  // Oben auf der Moortreppe, auf der schmalsten Stufe.
  [33.5, 10.1],
  // Auf der Torfsode mitten im Stich.
  [38.6, 12.6],
  // Auf dem Baumstumpf und der grossen Buelte.
  [51, 11.66],
  // AUF DER KLAPPBRUECKE. Sie geht alle vier Sekunden auf.
  [58.5, 11.52],
  // AUF DEM FAHRENDEN KAHN. Er treibt, waehrend man zielt.
  [66.4, 12.2],
  // Auf dem Pfahl kurz vor dem anderen Ufer.
  [76, 12.08],
  // Auf der Hochmoorkante.
  [85, 10],
  // Sprungfolge 1, unterer und oberer Weg.
  [109.3, 12.08],
  // Zweimal mit den Kanalbohlen abgesenkt: Beim ersten Mal gegen die
  // falsche Wasserlinie gerechnet, beim zweiten Mal richtig. Gemessen
  // schwebte dieser danach 19 Punkte.
  [105, 10.73],

  // --- DAS FELD: nur auf den Ballen, keiner dazwischen. Wer sie will,
  //     muss hinauf; wer unten durchlaeuft, kommt an keinen.
  [122.5, 10.6], [131.5, 10.6],
  // --- Torfstich 3, auf der Buelte mitten im Wasser.
  [145, 12.62],
  // --- UNTER DEM BALKEN. Nur geduckt zu erreichen - und geduckt kann man
  //     nicht treten, man muss also wieder aufstehen, wo Platz ist.
  [157, 13],
  // Oben auf dem Steg - wer die hohe Route nimmt, bekommt mehr als den,
  // der sich unten durchduckt.
  [158, 8.8],
  // --- Auf der Lore, in ihrer Mitte (Baelle stehen mit der Mitte auf x).
  [151.9, 10.65],
  // --- Oben auf der zweiten Kante, am Rand.
  [173.5, 10],
  // --- Flacher Lauf: nur auf den Ballen.
  [208.5, 10.6],
  // --- SPRUNGFOLGE 2: auf den Seerosen, den kleinsten Tritten. Hier
  //     kostet ein Ball genau den Schwung, der zum naechsten fehlt.
  // Seerosen liegen flacher als Pfaehle - gemessen 0,73 Kacheln tiefer.
  [218, 12.83],
  // --- Fuchsgasse: oben auf der hohen Kante, zwischen zwei Fuechsen.
  // Kante (bis 247) und Steg (247-252) liegen beide auf Zeile 8,8.
  [242, 8.8], [251, 8.8],
  // Dieser lag auf dem abgeschnittenen Stueck der alten Kante und hing
  // danach 192 px in der Luft. Jetzt liegt er UNTER dem Steg - die tiefe
  // Route bekommt damit auch ihren Lohn.
  [249.5, 13],
  // --- Letzter Kanal: auf der Seerose.
  [270, 12.83],
];

/**
 * VERSTECKTE POKALE. Sie fuellen auf einen Schlag mit.
 *
 * Ein gefundener Pokal ist die ABKUERZUNG zum naechsten Metall - und
 * liegt deshalb dort, wo es weh tut: am Ende der oberen Sprungfolge.
 */
export const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [34.3, 10.1, "bronze"],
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
];

export const FUECHSE: Array<[x: number, zeile: number, von: number, bis: number]> = [
  // OBEN AUF DER MOORTREPPE, neben dem Bronzepokal, den er damit bewacht.
  // Der erste Fuchs steht erst hier: Die ersten zwei Baelle soll man in
  // Ruhe wegtreten lernen.
  [35, 10.1, 33.5, 36.5],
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
  [258, 13, 234, 260],
];

/**
 * Alle drei stehen auf FREIEM Boden - und das ist keine Kleinigkeit.
 *
 * Der erste Versuch setzte einen Fuchs auf x 48,5, mitten in eine Buelte.
 * Sein Koerper ueberlappte die Buelte, die Trennung schob ihn jedes Bild
 * zurueck, und er lief in drei Sekunden null Pixel - mit gesetzter
 * Geschwindigkeit. Wer patrouilliert, braucht eine Strecke ohne Moebel.
 */

/** Das Stadiontor - das Ziel. Offen erst ab W.BAELLE_NOETIG Baellen. */
export const STADION = { x: 292, zeile: 13 };

/** Die Klappe der Bruecke: Scharnier links, Deck im geschlossenen Zustand. */
export const KLAPPE = { x: 56, zeile: 11 };
/** Der Kahn treibt zwischen diesen beiden Kachelspalten hin und her. */
/**
 * Der Kahn treibt zwischen diesen beiden Kachelspalten hin und her.
 * Seine Standzeile liegt UNTER der Wasseroberflaeche - ein Boot, das
 * obenauf sitzt statt einzutauchen, sieht aus wie ein Schlitten.
 */
/** Der Kahn SCHWIMMT - er sinkt mit dem Wasserspiegel mit. */
export const KAHN = { von: 65, bis: 68, zeile: 13.6 };

/** Was nur dasteht: x, Standzeile, Name. */
export const SCHMUCK: Array<[x: number, zeile: number, name: string]> = [
  [2.5, 13, "heide"], [6, 13, "birke"], [10, 13, "wollgras"],
  [13.2, 13, "schilfkolben"],
  [24.3, 13, "schilfkolben"], [27.5, 13, "heide"], [35.2, 13, "wollgras"],
  [41.3, 13, "schilfkolben"], [45.8, 13, "heide"], [52, 13, "birke"],
  [55.9, 13, "wollgras"], [77.3, 13, "schilfkolben"],
  [86, 10, "birke"], [90, 10, "heide"], [94.8, 10, "schilfkolben"],
  [113.3, 13, "schilfkolben"], [115, 13, "heide"], [129, 13, "birke"],
];

/**
 * Wohin es nach einem Sturz zurueckgeht - der Anfang jedes Landabschnitts.
 *
 * Nicht an den Levelanfang. Ein Kind, das am letzten Kanal ins Wasser
 * faellt, soll den Kanal noch einmal versuchen und nicht das ganze Level.
 */
/**
 * RETTUNGSPUNKTE - und es sind ZWEI, nicht fuenf.
 *
 * Wie viele ein Level vertraegt, haengt an seiner LAENGE, nicht am
 * Bauchgefuehl: hundertdreissig Kacheln, also der Start und EIN
 * Zwischenstoppen ([ADR 0019](../../decisions/0019-eckfahnen-als-rettungspunkte.md)).
 *
 * Das Level ist auf 310 Kacheln gewachsen, also durften es mehr werden -
 * aber nicht viele. Einer je rund hundert Kacheln, und beide liegen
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
 * Ab 234 bis ins Stadion gibt es keinen mehr: Die Fuchsgasse mit dem Gold
 * und der letzte Kanal sind ein Stueck, oder gar nicht.
 *
 * Man SIEHT sie: An jedem steht eine Eckfahne. Erloschen und grau, solange
 * sie nicht erreicht ist - rot und im Wind, sobald sie es ist.
 */
export const RETTUNG = [2, 114, 234];
