/**
 * Was auf den Kulissenbogen steht - in LESEREIHENFOLGE.
 *
 * Die Regeln liegen bei der Vorlage, nicht im Werkzeug. Dasselbe Prinzip wie
 * bei regeln-rig.mjs: Das Werkzeug weiss, WIE geschnitten wird, die Vorlage
 * weiss, WAS darauf ist.
 *
 * Reihenfolge ist zeilenweise von oben nach unten, in jeder Zeile von links
 * nach rechts. Stimmt die Zahl nicht mit dem ueberein, was auf dem Bogen
 * gefunden wird, meldet das Werkzeug es - es raet nicht.
 */
export const TEILE = {
  boden: ["boden-links", "boden-mitte", "boden-rechts"],
  "plattform-holz": ["plattform-schmal", "plattform-mittel", "plattform-breit"],
  "bank-kiste": ["bank", "kiste", "kiste-doppel"],
  "tor-zaun": ["tor", "zaun-holz", "ballfangzaun"],
  huerden: ["huerde", "reifenstapel", "stange", "netzrolle"],
  "gras-busch": ["gras-hoch", "busch", "strauch", "schilf", "loewenzahn", "klee"],

  // --- Staffel Fehn (ADR 0015) -------------------------------------------
  //
  // Beim Boden sind die Namen NICHT vertauscht, auch wenn es so aussieht.
  // Das Modell hat die Stirnflaechen der Aussenstuecke jeweils zur Bildmitte
  // hin gezeichnet - das erste Stueck zeigt seine RECHTE Schnittflaeche, ist
  // also der rechte Abschluss einer Gelaendestufe. Das dritte entsprechend
  // der linke. Gelesen wird trotzdem von links nach rechts.
  "fehn-boden": ["moor-rechts", "moor-mitte", "moor-links"],
  torfstapel: ["torf-1", "torf-2", "torf-3"],
  bohlenweg: ["bohlen-kurz", "bohlen-mittel", "bohlen-lang"],
  torfkahn: ["kahn-leer", "kahn-beladen"],
  // Die weisse Klappbruecke ist gezeichnet, kein Bogen: kunst/bruecke.mjs.
  bruecke: ["bruecken-klappe", "bruecken-auffahrt", "bruecken-portal", "bruecken-pfosten",
            "bruecken-waage", "bruecken-kette"],
  "fehn-schmuck": ["schilfkolben", "wollgras", "heide",
                   "birke", "dalben", "baumstumpf"],
  "fehn-tritte": ["buelte-klein", "buelte-gross", "torfsode", "pfahl", "seerose"],

  // --- Sammeln und Ziel (ADR 0017) ---------------------------------------
  // Der Gegnerball ist gezeichnet (kunst/gegnerball.mjs): Der erzeugte guckte traurig. Der Bogen
  // traegt ihn noch, darum landet er hier unter anderem Namen und wird nicht benutzt.
  spielbaelle: ["ball", "ball-gegner-erzeugt"],
  gegnerball: ["ball-gegner"],
  pokale: ["pokal-bronze", "pokal-silber", "pokal-gold"],
  stadion: ["stadiontor", "schranke"],
  // Gegnerische Fuechse (ADR 0018) - die Quelle der Gegnerbaelle.
  fuechse: ["fuchs", "fuchs-aua", "fuchs-freut"],
  keiler: ["keiler", "keiler-fang", "keiler-aua"],
  // Rettungspunkte zum Hinsehen (ADR 0019).
  eckfahnen: ["eckfahne-aus", "eckfahne-an"],
  // Was auf dem Feld steht und auf das man springt. Die Lore bringt
  // ausserdem die einzige NIEDRIGE Stelle des Levels mit - unter ihrem
  // Kasten kommt nur durch, wer sich duckt.
  feldzeug: ["heuballen", "heuballen-stapel", "torflore"],
  // Muehle und Gulfhof (ADR 0035): je ein Bogen, weil sie gross sind.
  muehle: ["muehle"], muehlenfluegel: ["muehlenfluegel"], gulfhof: ["gulfhof"],
  muehlenhof: ["mehlsack", "mehlsack-stapel", "storchennest", "milchkanne", "muehlstein"],
  // Das Dorf ist gezeichnet, kein Bogen: kunst/dorf.mjs.
  dorf: ["tjalk", "heuwagen", "trecker", "einkaufswagen", "kasse", "tee", "kluntje", "sahne",
         "bosselkugel", "lieferwagen"],
  // Die Fahrgeschaefte auf dem Gallimarkt, ebenfalls gezeichnet: kunst/markt.mjs.
  markt: ["gondel", "gondeldach", "autoscooter", "baumstamm", "waagplatte", "waagschale", "dose"],
  // Der Hafen, ebenfalls gezeichnet: kunst/hafen.mjs.
  hafen: ["kurre", "krankiste", "fischkisten", "korso-rumpf", "korso-haus", "korso-ausguck", "korso-kiste",
          "broetchen", "winde", "moewe-auf", "moewe-ab"],
  // Die Hungrigen im Hafen sind erzeugt wie Fuchs und Keiler. Sie schauen auf dem Bogen nach rechts;
  // das Spiel spiegelt sie, damit sie dem Wolf entgegensehen (src/spiel/hafen.ts).
  "hafen-figuren": ["katze", "fischer", "seehund"],
  // Am Timmeler Meer: die Boote gezeichnet (kunst/meer.mjs), Verleiherin und Voegel erzeugt. Auf dem
  // Bogen schauen Ente, Taucher und Schwan nach rechts, der Reiher nach links (src/logik/meer-zier.ts).
  meer: ["tretboot", "jolle"],
  "meer-figur": ["verleiher-zeigt", "verleiher-winkt"],
  "meer-voegel": ["ente", "haubentaucher", "reiher", "schwan"],
  // Der Boessler wirft im Dorf die Kugeln; bereit schaut er nach rechts und wird im Spiel gespiegelt.
  bosseler: ["bosseler-bereit", "bosseler-wurf"],
  // Derselbe Mann in gelber Warnweste, beim Boesseln im Winter: umgefaerbt aus bosseler (kunst/warnweste.mjs).
  "bosseler-weste": ["bosseler-weste-bereit", "bosseler-weste-wurf"],
  // Im Moor (ADR 0093): die sinkende Sode und die Lore der Moorbahn, gezeichnet (kunst/moor.mjs).
  moor: ["moorsode", "moorlore"],
};

/**
 * WO MAN HINDURCHSEHEN KANN. Das Freistellen laeuft vom Bildrand nach innen
 * und kommt in eingeschlossene Oeffnungen nicht hinein: zwischen Strebe und
 * Turm, zwischen den Sprossen des Fluegels blieb das Grau des Bogens stehen.
 * Auf diesen Bogen wird es auch dort entfernt. Nicht ueberall, weil manches
 * Teil selbst so grau ist wie der Bogen (Milchkanne, Zaun).
 */
export const LOECHER = new Set(["muehle", "muehlenfluegel"]);

/**
 * WO EIN NACHBAR IN DEN AUSSCHNITT RAGT. Sonst nimmt der Schnitt das Rechteck
 * um ein Teil, wie es ist. Auf dem Vogelbogen reicht der Schnabel des Tauchers
 * unter den Schnabel des Reihers: Dort bleibt nur die eigene Flaeche.
 */
export const NUR_EIGENES = new Set(["meer-voegel"]);

/**
 * Wie hoch ein Teil im Spiel wird, in KACHELN (48 px, ADR 0013).
 *
 * Das ist die Stelle, an der aus einem Bild eine Spielgroesse wird. Ein
 * Bildmodell liefert keinen Massstab - jedes Bild hat seinen eigenen. Also
 * wird er hier gesetzt, und zwar gegen die Figur: Der Wolf ist zwei Kacheln
 * hoch. Eine Bank reicht ihm bis zur Hueffte, ein Tor ueberragt ihn deutlich.
 *
 * null heisst: noch nicht entschieden, Teil wird nur freigestellt.
 */
export const HOEHE_IN_KACHELN = {
  // ZWEI Kacheln: Der Boden soll vom Grasrand bis zum Bildunterrand reichen.
  // Bei einer Kachel stand er als Streifen in der Luft und darunter war Himmel.
  "boden-links": 2, "boden-mitte": 2, "boden-rechts": 2,
  // ZWEI Kacheln, nicht eine. Die Teile bringen ihre Pfosten mit, und die
  // machen mehr als die Haelfte der Hoehe aus. Bei einer Kachel blieben rund
  // 20 px Trittflaeche - der Wolf stuende nicht darauf, er balancierte.
  // Bei zweien ist das Brett eine Kachel dick und die Pfosten haengen darunter.
  "plattform-schmal": 2, "plattform-mittel": 2, "plattform-breit": 2,
  bank: 1, kiste: 1, "kiste-doppel": 2,
  tor: 4, "zaun-holz": 1.5, ballfangzaun: 4,
  huerde: 1, reifenstapel: 1.5, stange: 2.5, netzrolle: 1,
  "gras-hoch": 1, busch: 1, strauch: 1.5, schilf: 1.5, loewenzahn: 0.8, klee: 0.5,

  // --- Staffel Fehn (ADR 0015) --------------------------------------------
  // Der Boden ist DREI Kacheln hoch und wird nach unten mit seiner eigenen
  // Grundfarbe weitergefuellt. So darf die Gelaendekante auch hoch liegen,
  // ohne dass unter ihr der Himmel durchscheint.
  "moor-links": 3, "moor-mitte": 3, "moor-rechts": 3,
  // Eine Torfsode ist eine Kachel. Drei uebereinander sind damit genau so
  // hoch, wie der Wolf springt - das ist der obere Rand des Erreichbaren.
  "torf-1": 1, "torf-2": 2, "torf-3": 3,
  "bohlen-kurz": 2.5, "bohlen-mittel": 2.5, "bohlen-lang": 2.5,
  "kahn-leer": 1.5, "kahn-beladen": 1.5,
  // Masse aus logik/bruecke.ts: 96, 120, 240, 240, 48 und 230 px.
  "bruecken-klappe": 2, "bruecken-auffahrt": 2.5, "bruecken-portal": 5, "bruecken-pfosten": 5,
  "bruecken-waage": 1, "bruecken-kette": 230 / 48,
  schilfkolben: 1.5, wollgras: 1, heide: 0.8,
  birke: 3, dalben: 1.5, baumstumpf: 1,
  // Trittsteine. Klein genug, dass ein Sprung sitzen muss.
  "buelte-klein": 1, "buelte-gross": 1.5, torfsode: 0.7,
  pfahl: 1.5, seerose: 0.9,
  // Ein echter Ball waere bei dieser Figur 18 px gross. Das ist richtig und
  // unbrauchbar: Was man einsammeln soll, muss man sehen. 34 px.
  ball: 0.7, "ball-gegner": 0.7,
  "pokal-bronze": 1.2, "pokal-silber": 1.5, "pokal-gold": 1.8,
  // Das Tor muss der Wolf durchlaufen koennen - die Oeffnung der Zeichnung
  // ist knapp die halbe Hoehe, bei sechs Kacheln sind das rund drei.
  stadiontor: 6, schranke: 0.55, fuchs: 2, "fuchs-aua": 1.8, "fuchs-freut": 2,
  // Der Torwart ist schwerer und hoeher als ein Fuchs - das soll man sehen,
  // bevor man es spuert.
  keiler: 2.5, "keiler-fang": 2.5, "keiler-aua": 2.3,
  "eckfahne-aus": 2.6, "eckfahne-an": 2.6,
  // Ein Heuballen ist eine Kachel hoch - zwei uebereinander sind zwei,
  // und damit genau die Hoehe des Wolfs. Man springt hinauf, nicht
  // darueber. Die Lore steht auf ihrem Gleis und ist zweieinhalb hoch.
  heuballen: 1.2, "heuballen-stapel": 2.4, torflore: 2.5,
  // Aus dem Bild gerechnet: Nabe bis Galerie sind 6 Kacheln (ein Fluegel),
  // Galerie bis Boden 4. Der Fluegel ist von der Nabe bis zur Spitze 6 lang,
  // der First liegt 11,5 ueber dem Boden (logik/schraegen.ts, level-wieke.ts).
  muehle: 11.39, muehlenfluegel: 1.535, gulfhof: 12.22,
  mehlsack: 1.2, "mehlsack-stapel": 2.4, storchennest: 1.4, milchkanne: 1.2, muehlstein: 1.8,
  // Gezeichnet in kunst/dorf.mjs, dort stehen die Masse in Spielpixeln.
  tjalk: 110 / 48, heuwagen: 140 / 48, trecker: 150 / 48, einkaufswagen: 72 / 48, kasse: 77 / 48,
  tee: 1, kluntje: 1, sahne: 1, bosselkugel: 40 / 48, lieferwagen: 3,
  // Gezeichnet in kunst/markt.mjs.
  gondel: 1, gondeldach: 34 / 48, autoscooter: 62 / 48, baumstamm: 46 / 48, waagplatte: 0.5, waagschale: 40 / 48, dose: 0.75,
  // Gezeichnet in kunst/hafen.mjs.
  kurre: 92 / 48, krankiste: 62 / 48, fischkisten: 78 / 48, "korso-rumpf": 150 / 48, "korso-haus": 136 / 48,
  "korso-ausguck": 40 / 48, "korso-kiste": 78 / 48, broetchen: 0.75, winde: 46 / 48, "moewe-auf": 54 / 48, "moewe-ab": 1.5,
  "bosseler-bereit": 144 / 48, "bosseler-wurf": 130 / 48, // gleicher Massstab: vorgebeugt ist er kleiner
  "bosseler-weste-bereit": 144 / 48, "bosseler-weste-wurf": 130 / 48,
  katze: 70 / 48, seehund: 62 / 48, fischer: 144 / 48, // ein Erwachsener: deutlich groesser als der Wolf (96)
  tretboot: 64 / 48, jolle: 66 / 48,
  moorsode: 60 / 48, moorlore: 56 / 48,
  // Gleicher Massstab: Die winkende Hand ragt etwas ueber den Kopf.
  "verleiher-zeigt": 144 / 48, "verleiher-winkt": 147 / 48,
  // Gleicher Massstab wie auf dem Bogen: Ente klein, Reiher gross.
  ente: 0.9, haubentaucher: 1.05, reiher: 1.85, schwan: 1.22,
};

/**
 * WAS DAS SPIEL MIT EINEM TEIL ANFAENGT.
 *
 *   boden      wird aneinandergereiht, traegt oben
 *   plattform  steht einzeln, traegt oben
 *   hindernis  steht einzeln, traegt nicht (noch keine Wirkung)
 *   schmuck    steht einzeln, traegt nicht, keine Kollision
 *   beute      wird eingesammelt und verschwindet dabei
 *   gegner     bewegt sich auf den Wolf zu und laesst sich wegschiessen
 *   ziel       das Stadiontor - offen erst ab genug Baellen
 */
export const ROLLE = {
  "boden-links": "boden", "boden-mitte": "boden", "boden-rechts": "boden",
  "plattform-schmal": "plattform", "plattform-mittel": "plattform",
  "plattform-breit": "plattform",
  bank: "plattform", kiste: "plattform", "kiste-doppel": "plattform",
  tor: "hindernis", "zaun-holz": "hindernis", ballfangzaun: "hindernis",
  huerde: "hindernis", reifenstapel: "plattform", stange: "schmuck",
  netzrolle: "schmuck",
  "gras-hoch": "schmuck", busch: "schmuck", strauch: "schmuck",
  schilf: "schmuck", loewenzahn: "schmuck", klee: "schmuck",

  // --- Staffel Fehn --------------------------------------------------------
  "moor-links": "boden", "moor-mitte": "boden", "moor-rechts": "boden",
  "torf-1": "plattform", "torf-2": "plattform", "torf-3": "plattform",
  "bohlen-kurz": "plattform", "bohlen-mittel": "plattform",
  "bohlen-lang": "plattform",
  "kahn-leer": "plattform", "kahn-beladen": "plattform",
  "bruecken-klappe": "plattform", "bruecken-auffahrt": "plattform",
  schilfkolben: "schmuck", wollgras: "schmuck", heide: "schmuck",
  birke: "schmuck",
  // Der Dalben stand bisher nur herum. Ein Pfahl im Wasser ist aber genau
  // das, worauf man springt - und er hat einen Grund, oben zu sein.
  dalben: "plattform", baumstumpf: "plattform",
  "buelte-klein": "plattform", "buelte-gross": "plattform",
  torfsode: "plattform", pfahl: "plattform", seerose: "plattform",

  // --- Sammeln und Ziel. Keins davon traegt; die Szene behandelt sie
  //     einzeln (Koerper bekommen nur "plattform" und "boden").
  ball: "beute", "pokal-bronze": "beute",
  "pokal-silber": "beute", "pokal-gold": "beute",
  "ball-gegner": "gegner",
  stadiontor: "ziel", schranke: "ziel", fuchs: "gegner", "fuchs-aua": "gegner", "fuchs-freut": "gegner",
  keiler: "gegner", "keiler-fang": "gegner", "keiler-aua": "gegner",
  "eckfahne-aus": "schmuck", "eckfahne-an": "schmuck",
  heuballen: "plattform", "heuballen-stapel": "plattform", torflore: "plattform",
  // Die Bauten stehen hinter dem Weg. Was an ihnen traegt, steht in den
  // Leveldaten (MUEHLEN, DAECHER), nicht am Bild.
  muehle: "schmuck", muehlenfluegel: "schmuck", gulfhof: "schmuck",
  mehlsack: "plattform", "mehlsack-stapel": "plattform", storchennest: "plattform",
  milchkanne: "schmuck", muehlstein: "schmuck",
  tjalk: "plattform", heuwagen: "plattform", trecker: "schmuck", einkaufswagen: "plattform",
  kasse: "plattform", tee: "beute", kluntje: "beute", sahne: "beute",
  bosselkugel: "gegner", lieferwagen: "gegner",
  gondel: "plattform", gondeldach: "schmuck", autoscooter: "plattform", baumstamm: "plattform",
  waagplatte: "plattform", waagschale: "schmuck", dose: "schmuck",
  kurre: "plattform", krankiste: "plattform", fischkisten: "plattform", "korso-rumpf": "plattform", "korso-haus": "plattform",
  "korso-ausguck": "plattform", "korso-kiste": "plattform", broetchen: "beute", winde: "schmuck",
  "moewe-auf": "schmuck", "moewe-ab": "schmuck", katze: "schmuck", seehund: "schmuck", fischer: "schmuck",
  "bosseler-bereit": "schmuck", "bosseler-wurf": "schmuck", "bosseler-weste-bereit": "schmuck", "bosseler-weste-wurf": "schmuck",
  tretboot: "plattform", jolle: "plattform", moorsode: "plattform", moorlore: "plattform", "verleiher-zeigt": "schmuck", "verleiher-winkt": "schmuck",
  ente: "schmuck", haubentaucher: "schmuck", reiher: "schmuck", schwan: "schmuck",
};

/**
 * WIEVIEL AN DEN STOSSKANTEN WEGGESCHNITTEN WIRD, in Pixeln der Vorlage.
 *
 * Jedes Teil ist rundum schwarz umrandet, mit weissem Sticker-Rand - das
 * gehoert zur Hausmarke. Nur: Ein Bodenstueck, das aneinandergereiht wird,
 * zeigt dann alle 178 px einen senkrechten Strich.
 *
 * Also wird die Kontur genau dort weggeschnitten, wo ein Stueck an das
 * naechste stoesst, und NUR dort. Die runden Abschlussenden behalten ihre.
 *
 * Gemessen, nicht geschaetzt: je Spalte der Anteil undurchsichtiger Pixel,
 * die Kontur oder Sticker-Rand sind. Der faellt an der Stosskante nach
 * 25-26 px unter die Haelfte, am runden Abschluss erst nach 56-58 px.
 */
export const KANTE = {
  "boden-links":  { links: 0,  rechts: 26 },
  "boden-mitte":  { links: 25, rechts: 26 },
  "boden-rechts": { links: 26, rechts: 0 },

  // Im Moor ist der Torf fast schwarz, die Kontur hebt sich kaum davon ab -
  // gemessen kamen 19 und 24 px heraus, aber das Verfahren kann hier nicht
  // sauber trennen. Deshalb grosszuegig geschnitten und das Ergebnis
  // angesehen: ausgabe/kulisse-naht-moor-mitte.png zeigt vier Stuecke
  // aneinander, abwechselnd gespiegelt.
  // Auch die Abschlussstuecke muessen INNEN beschnitten werden. Beim ersten
  // Versuch waren sie es nicht, und jeder Lauf zerfiel sichtbar in drei
  // Bloecke: Zwei weisse Sticker-Raender nebeneinander lesen sich wie eine
  // Luecke. Aussen bleibt die Kontur, dort ist die Schnittflaeche.
  "moor-links":  { links: 0,  rechts: 48 },
  "moor-mitte":  { links: 48, rechts: 48 },
  "moor-rechts": { links: 48, rechts: 0 },
};

/**
 * WAS BEIM ANEINANDERREIHEN GESPIEGELT WIRD.
 *
 * Auch ein sauber beschnittenes Stueck stoesst nicht nahtlos an sich selbst:
 * Links hoert ein Stein an anderer Stelle auf als rechts einer anfaengt.
 * Wird jedes zweite Stueck gespiegelt, treffen immer zwei GLEICHE Kanten
 * aufeinander, und die Naht verschwindet von selbst.
 *
 * Der Preis ist eine Symmetrie alle zwei Stuecke. Bei verstreuten Steinen
 * faellt die weit weniger auf als ein senkrechter Strich.
 */
export const SPIEGELN = new Set(["boden-mitte", "moor-mitte"]);

/**
 * WO DIE MESSUNG NICHT REICHT.
 *
 * kulisse-bauen.mjs misst die tragende Flaeche von unten: Solange eine
 * Zeile schmaler als 55 % der breitesten ist, ist sie Pfosten. Das traegt
 * fuer fast alles - aber nicht fuer plattform-schmal. Dort sind die beiden
 * Pfosten zusammen fast so breit wie das Brett, und die Messung erklaert
 * das ganze Bild fuer tragend.
 *
 * Statt die Schwelle zu verbiegen, bis sie auch diesen Fall trifft (und
 * dafuer einen anderen verfehlt), steht die Zahl hier von Hand: 58 px, wie
 * bei den beiden Geschwisterteilen, die dasselbe Brett zeigen.
 *
 * In Pixeln der SPIELGROESSE, nicht der Vorlage.
 */
export const TRAGEND = {
  "plattform-schmal": 58,
};

/**
 * WO DIE OBERFLAECHE VON HAND GESETZT WIRD.
 *
 * kulisse-bauen.mjs sucht die erste Zeile, die aus hoechstens zwei
 * zusammenhaengenden Streifen besteht und mindestens 35 % der breitesten
 * fuellt. Das ueberspringt Grashalme und Blueten - aber nicht ein GELAENDER.
 *
 * Der obere Holm der Bruecke ist ein durchgehender Balken ueber die ganze
 * Breite: ein Streifen, breit genug, und damit gilt er der Messung als
 * Oberflaeche. Der Wolf lief auf dem Handlauf, rund 40 px ueber dem Deck.
 *
 * Nachgemessen: Die erste Zeile, die fuenfzehn Zeilen lang ueber 90 %
 * Breite bleibt, liegt bei 43,2 % der Hoehe, also bei 41 von 96 px. Das
 * hielt man fuer die Bohlenlage - es ist aber das weisse Band UNTER dem
 * unteren Holm: Zwischen den Holmen ist das Gelaender deckender
 * Aufkleber-Grund. Die Bohlen fangen 11 px tiefer an (18.12., GELAENDER).
 * Der Wolf lief seitdem 11 px ueber dem Deck.
 *
 * Darum steht die Klappe hier nicht mehr. Die Tabelle bleibt fuer ein Teil,
 * dessen Oberflaeche wirklich nur von Hand zu fassen ist.
 *
 * In Pixeln der SPIELGROESSE.
 */
export const OBERKANTE = {
  // Die Moorsode (kunst/moor.mjs): Ueber dem Polster stehen an den Enden Grasbueschel, die Messung
  // naehme deren Spitzen. Getreten wird auf die Buckel des Polsters.
  moorsode: 18,
};

/**
 * WO EIN GELAENDER VOR DEM DECK STEHT - seine Unterkante, von Hand.
 *
 * Die Klappe traegt auf ihren BOHLEN, und die misst kulisse-bauen.mjs
 * (bohlenMessen): die erste waagerechte dunkle Linie unter dieser Zeile.
 * Darueber suchen hiesse, den Handlauf oder einen Holm zu finden.
 *
 * Dieselbe Zeile ist der DREHPUNKT der Klappe. Seit die Bruecke gezeichnet
 * ist (kunst/bruecke.mjs), sind Gelaenderfuss, Bohlen und Drehpunkt
 * dieselbe Zeile: BRUECKE.BOHLEN in logik/bruecke.ts.
 *
 * In Pixeln der SPIELGROESSE.
 */
export const GELAENDER = {
  "bruecken-klappe": 48, "bruecken-auffahrt": 48,
};

/**
 * WO DER FUSS VON HAND GESETZT WIRD (ADR 0030).
 *
 * kulisse-bauen.mjs misst den Fuss aus dem Alphakanal: `fussUnten` sind die
 * durchsichtigen Reihen unter der untersten deckenden, `fussVon`/`fussBis`
 * die deckenden Spalten der untersten 2 Spielpixel. Das ist eine Messung
 * und keine Meinung - wer sie hier ueberschreibt, schreibt in den Kommentar
 * daneben, WARUM die Messung an diesem Teil falsch liegt und woran das
 * gesehen wurde. Ohne Begruendung kein Eintrag.
 *
 * Format: { fussUnten?, fussVon?, fussBis? } in Pixeln der SPIELGROESSE,
 * fussVon/fussBis vom linken Bildrand. Was fehlt, kommt aus der Messung.
 *
 * Heute leer: Am 18.12.2026 gab es kein Teil, bei dem die Messung dem Bild
 * widersprach (geprueft mit werkzeug/schweben-messen.mjs, 60 Ausschnitte).
 */
export const FUSS = {};

/**
 * WORAUF EIN TEIL AUFLIEGT (ADR 0030).
 *
 *   steht     Fuss auf festem Boden oder einer Plattform. STANDARD: Wer hier
 *             fehlt, steht. Damit kann nichts aus Versehen frei sein.
 *   schwimmt  Fuss auf dem Wasserspiegel.
 *   steckt    taucht ein - je UNTERGRUND um eine eigene Tiefe in Spielpixeln,
 *             `eintauchen: { wasser, land }`, gemessen vom SICHTBAREN Fuss
 *             (unterste deckende Reihe), nicht vom Bildrand. Fehlt die Tiefe
 *             fuer den Untergrund, auf dem das Teil steht, ist das ein
 *             Fehler und kein "dann eben 0": Ein Pfahl auf dem Trockenen
 *             soll auffallen.
 *   haengt    haengt an etwas, das es haelt; die Lage kommt von dort.
 *   frei      darf frei im Raum sein. Nur mit Begruendung.
 *
 * Die Wassertiefen sind nicht ausgedacht, sondern aus den Leveldaten
 * abgelesen, die bis zum 18.12.2026 Standzeilen trugen - die Regel baut
 * damit das Bild im Kanal unveraendert nach. Jedes dieser Teile stand dort
 * auf derselben Zeile, und tiefer() senkte es um den Wasserabstand mit;
 * unter dem Spiegel lag die Bildunterkante damit um (Standzeile - 13)
 * Kacheln:
 *
 *   pfahl 13,6 (13 mal), dalben 13,6    -> 0,6 Kacheln = 28,8 px
 *   buelte-klein/-gross 13,5 (5 mal)   -> 0,5 Kacheln = 24 px
 *   torfsode 13,3 (4 mal)               -> 0,3 Kacheln = 14,4 px
 *   bohlen-kurz 13,2 (3 mal)            -> 0,2 Kacheln = 9,6 px
 *
 * Gemessen hat keines dieser Bilder einen durchsichtigen Rand unten
 * (fussUnten 0, siehe kulisse-teile.json), also ist die Tiefe des sichtbaren
 * Fusses dieselbe Zahl. Aendert sich das Bild, muss die Zahl mit.
 *
 * WAS AN LAND STECKT, LIEGT HINTER DEM BODEN. Im Kanal verschwindet der
 * eingetauchte Teil hinter dem Wassersaum, der zuletzt gezeichnet wird. An
 * Land zeichnet die Szene ein steckendes Teil HINTER das Gelaende - sonst
 * laege sein Fuss vor der Torfwand, und "steckt im Boden" saehe aus wie
 * "klebt vor dem Boden".
 */
export const AUFLAGE = {
  // Die Tjalk liegt 40 px tief im Wasser: Ihr Deck ist damit gut eine Kachel ueber dem Ufer.
  tjalk: { auflage: "steckt", eintauchen: { wasser: 40 } },
  // Ein Seerosenblatt liegt AUF dem Wasser.
  seerose: { auflage: "schwimmt" },
  // Der Kahn schwimmt - mit Tiefgang: KAHN.zeile 13,6 legt den Kiel 28,8 px
  // unter den Spiegel ("ein Boot, das obenauf sitzt ... sieht aus wie ein
  // Schlitten"). `schwimmt` kennt keinen Tiefgang; der Kahn wird ueber
  // KAHN gesetzt, nicht ueber die Auflage-Regel.
  "kahn-leer": { auflage: "schwimmt" }, "kahn-beladen": { auflage: "schwimmt" },

  /*
   * An Land steht ein Pfahl nur als Pfosten eines Stegs (NIEDRIG). Unter
   * Pfosten 155,8 liegt die Narbe auf zehn Spalten 2,5 px unter der
   * Koerperlinie - mehr Kerbe hat kein Pfosten. Mit 2 px (wie die
   * Eckfahne) hielt die Regel still, im Ausschnitt blieb aber ein
   * Himmelsstrich von einem halben Pixel; erst 3 px schliessen ihn. Der
   * Pfosten liegt VOR dem Steg und vor dem Gelaende (sonst saehe man ihn
   * hinter dem Brett) - drei Pixel ins Gras bemerkt niemand.
   */
  pfahl: { auflage: "steckt", eintauchen: { wasser: 28.8, land: 3 } },
  dalben: { auflage: "steckt", eintauchen: { wasser: 28.8 } },
  /*
   * Buelten stecken AUCH AN LAND (entschieden 18.12.2026: "wie im Wasser").
   * Eine Buelte ist ein Grasbult, sie waechst aus dem Moor und steht nicht
   * darauf. 6 px, weil
   *   - die sichtbare Narbe an Kerben im Stickerrand bis 7,5 px unter der
   *     Koerperlinie liegt (B0) - mit 6 px Tiefe plus den 2 px, die R4
   *     erlaubt, deckt der Fuss jede gemessene Kerbe zu (buelte-klein 47
   *     zeigte vorher rund 4 px Himmel darunter);
   *   - die Narbe im Median 2-3,5 px UEBER der Koerperlinie liegt. Mit 6 px
   *     verschwinden im Mittel 8-9 px Fuss hinter dem Gras - bei der kleinen
   *     Buelte (48 px) ein Sechstel, sichtbar eingewachsen, aber nicht
   *     versunken. Im Wasser ist es die Haelfte; an Land bliebe vom Bult dann
   *     ein flacher Huegel, und als Tritt waere er eine Stufe niedriger, als
   *     das Bild verspricht.
   */
  "buelte-klein": { auflage: "steckt", eintauchen: { wasser: 24, land: 6 } },
  "buelte-gross": { auflage: "steckt", eintauchen: { wasser: 24, land: 6 } },
  torfsode: { auflage: "steckt", eintauchen: { wasser: 14.4 } },
  // Die kurzen Bohlen stehen auf ihren eigenen gemalten Pfosten im Kanal.
  "bohlen-kurz": { auflage: "steckt", eintauchen: { wasser: 9.6 } },
  /*
   * Eine Eckfahne steckt im Rasen, sie steht nicht darauf. Die Szene setzte
   * sie schon immer um die `oberkante` von eckfahne-aus tiefer (2 px) - das
   * war beim Nachmessen genau richtig: "Der Mast steckt ein paar Pixel im
   * Gras - wirkt eingesteckt" (B0, Eckfahne 234). Jetzt ist es die Regel
   * statt eines Zufalls im Code, und beide Fahnen tragen sie.
   */
  "eckfahne-aus": { auflage: "steckt", eintauchen: { land: 2 } },
  "eckfahne-an": { auflage: "steckt", eintauchen: { land: 2 } },

  // Klappe und Schranke drehen sich um ein Scharnier - am Ufer bzw. am Tor.
  // Ihre Lage kommt aus KLAPPE und STADION, nicht vom Boden darunter.
  "bruecken-klappe": { auflage: "haengt" }, "bruecken-auffahrt": { auflage: "haengt" },
  "bruecken-portal": { auflage: "haengt" }, "bruecken-pfosten": { auflage: "haengt" },
  "bruecken-waage": { auflage: "haengt" }, "bruecken-kette": { auflage: "haengt" },
  schranke: { auflage: "haengt" },

  // Entschieden am 18.12.2026: "die duerfen schweben, damit man vielleicht
  // auch mal einen schwierigen Sprung wagen muss".
  "pokal-bronze": { auflage: "frei" },
  "pokal-silber": { auflage: "frei" },
  "pokal-gold": { auflage: "frei" },
};
