/**
 * Schnittregeln fuer rig.svg (608x780) - die NEUE Seitenvorlage.
 *
 * Loest die alte regeln-seite.mjs ab. Der Unterschied liegt nicht in den
 * Regeln, sondern in der Vorlage: Sie wurde eigens zum Zerschneiden erzeugt
 * (kunst/vorlage/rig-szenen.txt), mit gespreizten Beinen, Armen frei vom
 * Rumpf und sichtbarem Bein zwischen Hosensaum und Socke.
 *
 * Die alte Vorlage war eine Stehpose, und daran hingen sechs Maengel auf
 * einmal: kein Knie zum Schneiden, ein erfundener ferner Arm, zerfallene
 * Schuhe, weisse Reste. Alle hatten dieselbe Wurzel.
 *
 * ZWEI echte Beine und ZWEI echte Arme - nichts muss mehr als Kopie
 * erfunden werden. Das ist der eigentliche Gewinn.
 */
export const BILD = { breite: 608, hoehe: 780 };

/** Deutlich roter Ton - Trikot und Hose. Kein Fell, kein Rand. */
const istRot = (f) => {
  const m = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(f ?? "");
  if (!m) return false;
  const [r, g, b] = m.slice(1).map((h) => parseInt(h, 16));
  return r > 130 && r > g + 40 && r > b + 40;
};

export const REGELN = [
  // Gemeinsame Huelle und Silhouette: fuer einen Rig unbrauchbar, weil eine
  // geteilte Kontur sich nicht mit einem einzelnen Arm mitbewegen kann.
  { teil: "huelle", farbe: "#3a3f47", verwerfen: true,
    pruef: (x, y, g) =>
      (g.xMax - g.xMin) * (g.yMax - g.yMin) > 0.45 * BILD.breite * BILD.hoehe },

  // Pfade, die unter BEIDEN Schuhen durchlaufen. Dieselbe Falle wie frueher:
  // Sie gehoeren keinem Bein und fuhren beim Drehen als Klinge mit.
  { teil: "sohlen-doppelt", farbe: "#888888", verwerfen: true,
    pruef: (x, y, g) => y > 640 && (g.xMax - g.xMin) > 180 },

  /**
   * DAS WEISSE RELIKT IN DER ACHSEL - KEINE ZEICHNUNG, SONDERN RAND.
   *
   * In der Vorlage liegt um jede Form ein weisser Sticker-Rand. Der
   * Nachzeichner macht daraus Pfade wie aus jeder anderen Flaeche auch,
   * und einer davon ist hier haengengeblieben: ein weisser Pfad bei
   * x 245-297, y 467-548 - exakt derselbe Kasten wie der graue Zwickel
   * zwischen fernem Arm und Trikot, nur darunter.
   *
   * Beim Bauen bekommt die Figur ihren weissen Rand NEU, um die bewegten
   * Teile herum. Das alte Relikt blieb zusaetzlich stehen und legte sich
   * als breites weisses Band um den Zwickel. Der Zwickel sah dadurch aus
   * wie ein aufgeklebtes Schild auf dem Trikot - und er blieb liegen,
   * waehrend der Arm darueber hinwegschwang. Der Betreiber hat zweimal
   * daraufgezeigt: "am oberkoerper beim linken arm gibt es immer noch
   * etwas das hervorsteht", dann "da ist immer noch was am oberkoerper
   * dran".
   *
   * Gesucht und nachgezaehlt ueber alle Teile: Es ist der EINZIGE weisse
   * Pfad im ganzen Rig, der einen gleich grossen Zwilling in einer
   * anderen Farbe hat. Deshalb trifft die Regel genau ihn - die zweite
   * weisse Flaeche des Rumpfes (x 310-340) liegt ausserhalb und bleibt.
   *
   * Nicht den grauen Zwickel mitnehmen: Ohne ihn klafft in der Achsel ein
   * weisses Loch, das deutlich schlechter aussieht als das Schild. Es ist
   * der Rand, der weg muss, nicht der Stoff.
   */
  { teil: "rand-relikt", farbe: "#FFFFFF", verwerfen: true,
    pruef: (x, y, g, f) => /^#(FFFFFF|FEFEFE)$/i.test(f ?? "")
      && x > 240 && x < 302 && y > 480 && y < 540 },

  { teil: "kopf",    farbe: "#F2A65A", pruef: (x, y) => y < 400 },

  /**
   * DIE FERNE PFOTE ZUERST - sie liegt im Schwanzbereich.
   *
   * Der Betreiber sah es am Bild: Die Pfote wurde vom Schwanz angeschnitten,
   * als laege sie darunter. Das war aber kein Ebenenfehler - die
   * Zeichenreihenfolge stimmte - sondern ein ZUORDNUNGSfehler. Die
   * Schwanzregel griff zuerst und nahm alles mit x < 208; die Pfote liegt
   * bei x 164-237. Vier Pfade der Pfote steckten damit im Schwanz und
   * blieben stehen, wenn der Arm sich bewegte.
   *
   * Die Breitengrenze von 110 haelt den grossen Schwanzlappen heraus, der
   * hier ebenfalls durchlaeuft: Er misst 245 px, die Pfote 73.
   */
  { teil: "arm-hinten", farbe: "#A05BD6",
    pruef: (x, y, g) => x > 155 && x < 255 && y > 470 && y < 585
      && (g.xMax - g.xMin) < 110 },

  // Schwanz: Er reicht weit nach unten und wuerde sonst im fernen Bein
  // landen. Seine Spitze endet bei y~655, x~60-205.
  { teil: "schwanz", farbe: "#4EA8DE", pruef: (x, y) => x < 208 && y > 330 },

  /**
   * DER ZWICKEL ZWISCHEN ARM UND RUMPF IST TRIKOT, NICHT ARM.
   *
   * Zwischen dem fernen Arm und dem Koerper bleibt ein Spalt offen, durch
   * den man die Rueckseite des Trikots sieht: eine weisse Flaeche mit
   * einem hellgrauen Schattenfeld darin. In der Vorlage umschliesst sie
   * eine schwarze Kontur, und sie liest sich als Stoff.
   *
   * Die Armregel nahm beide Pfade mit, weil ihr Mittelpunkt im Armfeld
   * liegt. Damit bekamen sie den weissen Aufkleberrand des Arms und
   * schwebten als helle Blase im Trikot - der Betreiber hat sie
   * eingekreist. Beim Bewegen waeren sie zudem mit dem Arm gewandert,
   * obwohl sie zum Rumpf gehoeren.
   *
   * Dieselbe Fehlerklasse wie die Pfote im Schwanz: keine falsche Ebene,
   * sondern eine falsche ZUORDNUNG.
   *
   * Abgegrenzt wird am Mittelpunkt (ab x 258 liegt kein Armpfad mehr),
   * an der Hoehe und an der Breite - der Arm selbst misst dort ueber
   * 100 px, der Zwickel 53 und 37. Rot bleibt ausgenommen: die
   * Aermelblende des fernen Arms faellt sonst mit hinein.
   *
   * Die OBERGRENZE bei x 300 ist keine Zierde. Ohne sie reichte die Regel
   * quer durch die Figur bis in die Faust des NAHEN Arms: deren Finger
   * sind ebenfalls schmal, hell und liegen in derselben Hoehe. Sie
   * landeten im Rumpf, und die Hand blieb beim Bewegen des Arms stehen.
   * Eine Zuordnungsregel ohne beidseitige Grenze greift immer weiter,
   * als man beim Schreiben hinsieht.
   */
  { teil: "rumpf", farbe: "#D9B44A",
    pruef: (x, y, g, f) => !istRot(f) && x > 258 && x < 300
      && y > 460 && y < 560 && (g.xMax - g.xMin) < 70 },

  // Ferner Arm (hinten links), mit cremefarbener Pfote am Ende.
  { teil: "arm-hinten", farbe: "#A05BD6",
    pruef: (x, y) => x > 160 && x < 296 && y > 400 && y < 596 },

  // Naher Arm (vorn rechts), endet in der Faust.
  { teil: "arm-vorn", farbe: "#E8A33D",
    pruef: (x, y) => x > 452 && y > 420 && y < 580 },

  /**
   * DIE HOSE GEHOERT ZUM RUMPF, auch wo sie unter die Huefthoehe reicht.
   *
   * Ohne diese Regel landete sie bei den Beinen und wuerde beim Drehen
   * zerrissen - ein Hosenbein faehrt mit, das andere bleibt. Dieselbe
   * Fehlerklasse wie frueher der Hosensaum, nur grossflaechiger.
   *
   * Nach OBEN keine Grenze noetig, das faengt die Rumpfregel am Ende.
   * Nach UNTEN bei 648, denn darunter faengt der Schuh an - und der ist
   * ebenfalls rot und gehoert sehr wohl zum Bein.
   */
  { teil: "rumpf", farbe: "#D9B44A",
    pruef: (x, y, g, f) => istRot(f) && y > 540 && y < 648 },

  // Beine: Das vordere steht rechts, das hintere links.
  { teil: "bein-vorn",   farbe: "#56C271",
    pruef: (x, y) => y > 598 && x > 360 },
  { teil: "bein-hinten", farbe: "#1F6B43",
    pruef: (x, y) => y > 598 && x > 185 },

  { teil: "rumpf", farbe: "#D9B44A", pruef: () => true },
];

/**
 * Die Werte fuer kopf und die Augen fuehren den Versatz des kanonischen
 * Kopfes mit (rezept-rig.mjs, versatz y 20). Sie beschreiben Stellen IM
 * Kopf; ruecke der Kopf, ohne dass sie mitruecken, draehte er um einen
 * Punkt ueber seinem Hals.
 */
export const GELENKE = {
  rumpf:         { x: 360, y: 600 },
  kopf:          { x: 352, y: 418 },
  "auge-vorn":   { x: 352, y: 418 },
  "auge-hinten": { x: 352, y: 418 },
  // Schultern am oberen Aermelansatz, nicht in der Aermelmitte - sonst
  // legt jede Drehung die Schulter frei.
  "arm-vorn":    { x: 462, y: 438 },
  "arm-hinten":  { x: 288, y: 428 },
  // Die Hueften liegen jetzt wirklich an der Huefte, nicht am Hosensaum.
  // Diese Vorlage hat sichtbares Bein - das war der ganze Zweck.
  "bein-vorn":   { x: 392, y: 612 },
  "bein-hinten": { x: 318, y: 616 },
  /**
   * Der Schwanz sitzt am HINTERN, nicht am Ruecken.
   *
   * Hier stand (222, 452) - auf Brusthoehe, neben dem Ellbogen des fernen
   * Arms. Der Schwanz wuchs damit aus dem Ellbogen heraus.
   *
   * Dieser Punkt hat zwei Aufgaben, und beide wollen denselben Ort:
   * teile-mischen.mjs setzt den uebernommenen Schwanz hier an, und die
   * Animation dreht ihn um diesen Punkt.
   *
   * Am Teil gemessen, nicht geschaetzt:
   *   Die Schnittnaht des Schwanzes ist in der Quelle 103 px hoch, der
   *   Ansatz liegt 20 px unter ihrer Oberkante. Mit Massstab 0.78 reicht
   *   die Naht also von y-16 bis y+65. Bei y=580 liegt sie zwischen 564
   *   und 645 und damit ganz in der Hoehe des Rumpfes (378 bis 653).
   *   Der Rumpf beginnt auf dieser Hoehe bei x 293; x=308 schiebt die
   *   Naht 15 px dahinter. Ein Drehpunkt gehoert INS Teil hinein, nicht
   *   an seine Kante - sonst klafft dazwischen der Hintergrund.
   */
  /**
   * NACHGEMESSEN AM NAHTSPALT, nicht mehr am Rumpfrand.
   *
   * Hier stand x=308, hergeleitet aus "die Naht liegt 15 px hinter der
   * Rumpfkante". Das reicht fuer den Rumpf - aber nicht fuer den ARM:
   * Zwischen Schwanzwurzel und Hose blieb ein Keil von 597 px offen,
   * genau unter der fernen Pfote, und er leuchtete in der laufenden
   * Animation weiss auf. Der uebernommene Schwanz hat eine andere
   * Wurzelform als der des Rigs; ein Ansatzpunkt, der fuer den einen
   * passt, laesst beim anderen den Grund durch.
   *
   * Gemessen statt geschaetzt - Loch in px bei Massstab 0.80:
   *   x=308: 597    x=316: 451    x=328: 252    x=334: 0    x=346: 0
   *
   * Genommen wird 334, der erste Wert ohne Loch. Weiter rechts wird die
   * Zahl zwar noch besser, aber nur, weil der Schwanz aus den gemessenen
   * Feldern herausrutscht: Bei 346 steckt seine untere Keule im Koerper
   * und er liest sich nicht mehr als buschiger Schwanz. Das sieht man,
   * man misst es nicht.
   */
  schwanz:       { x: 334, y: 580 },
};

export const FOLGT = {
  "auge-vorn":   "kopf",
  "auge-hinten": "kopf",
};

/**
 * Blinzeln: das ganze Augenteil wird senkrecht zusammengezogen, `linie` ist
 * die Hoehe, auf die es faellt. Werte werden nach dem Uebertragen des
 * Kopfes gemessen und hier eingetragen.
 */
/**
 * Wo im Augenteil die Pupille sitzt.
 *
 * Nur was ganz in diesem Feld liegt, bekommt den Blickversatz; die
 * Lederhaut bleibt stehen. Ohne diese Trennung verschiebt sich das ganze
 * Auge und der Blick aendert sich nie - siehe figur-bau.mjs.
 *
 * `aus` nimmt Graustufen der Lederhautschattierung heraus, die zufaellig
 * ebenfalls in dem Feld liegen.
 */
export const PUPILLEN = {
  // NUR Pupille und Glanzlicht, nicht die ganze Iris.
  //
  // Mit der Iris wanderte auch ihr dunkler Ring, und der loeste sich
  // sichtbar vom Augenrand: zwei schwarze Ringe nebeneinander, wie ein
  // aufgeklebtes Wackelauge. Die Iris ist hier fast so gross wie die
  // Lederhaut, da bleibt kein Platz zum Wandern.
  //
  // Ein echtes Auge macht es bei kleinem Blickwechsel genauso - die
  // Pupille verschiebt sich in der Iris, die Iris bleibt stehen.
  //
  // BLAU WANDERT NIE MIT. Im Feld liegen zwei kleine Irisstuecke
  // (#4295CD bei 263,230 und #3D97D3 bei 250,243). Solange sie grau waren,
  // fiel ihr Mitwandern nicht auf; seit sie auf Iris-Blau berichtigt sind,
  // schwamm sichtbar Blau in der Pupille mit - der Betreiber meldete "der
  // blaue Anteil wandert leicht raus".
  //
  // Wandern soll nur, was WIRKLICH Pupille ist: das Schwarz und sein
  // Glanzlicht. Alles Blaue steht still.
  "auge-vorn":   { x: 244, y: 226, breite: 38, hoehe: 44,
                   aus: ["#4295CD", "#3D97D3", "#4A96CA"] },
  // DAS FERNE AUGE FOLGT DEM BLICK NICHT.
  //
  // Hier stand "es ist klein und halb verdeckt, da faellt das Mitwandern
  // nicht auf". Es fiel auf: Das Auge bringt seinen Lidrand nicht mit - der
  // gehoert zum Umriss des Kopfes - und die Iris schob sich beim Blick zur
  // Seite sichtbar darueber hinaus.
  //
  // Ein Beschnitt half hier nicht (Begruendung in figur-bau.mjs bei
  // `pupilleTrennen`): Die Iris IST fast das ganze Auge, es bleibt keine
  // Flaeche uebrig, an der man sie begrenzen koennte. Die Blickrichtung
  // traegt das nahe Auge - das ferne steht still.
  "auge-hinten": { x: 358, y: 220, breite: 34, hoehe: 54,
                   aus: ["#BFC3C7"], starr: true },
};

/**
 * Ab welchem Anteil an der groessten Flaeche eines Teils ein Pfad Kontur
 * und Rand bekommt. Voreinstellung 0.3, Begruendung in figur-bau.mjs bei
 * `nurGrosse`.
 *
 * ALLES AUSSER DEM KOPF BRAUCHT WENIGER. Die Vorlage ist ein kraeftig
 * ausgestrichelter Comic: dicke schwarze Linien zwischen den Fingern, um
 * den Schuhbesatz, zwischen Rot und Weiss am Trikot. Gemessen sind diese
 * Teile aber klein gegen ihr Glied - die Finger 4 bis 11 Prozent der
 * Armflaeche, der Schuhbesatz 6 bis 13 Prozent des Beins. Bei 0.3 fielen
 * sie alle durch, und uebrig blieben blasse Klumpen ohne Kante, vor
 * hellem Grund kaum zu sehen. Der Betreiber hat beide Haende und beide
 * Schuhe eingekreist.
 *
 * Der KOPF behaelt 0.3. Dort haengt an einer kleineren Schwelle die
 * Brustkrause, deren Zacken ihre Striche unter dem Kinn zu einem
 * schwarzen Balken verschmelzen lassen - der Grund, aus dem es die
 * Schwelle ueberhaupt gibt.
 */
export const ANTEILE = {
  "arm-vorn": 0.03, "arm-hinten": 0.03,
  "bein-vorn": 0.03, "bein-hinten": 0.03,
  rumpf: 0.03,
};

/**
 * AUCH_HINTER GAB ES HIER - VERSUCHT UND WIEDER AUSGEBAUT.
 *
 * Die Angabe liess loecher-fuellen.mjs die Flaeche des Rumpfes auch dort
 * wiederherstellen, wo ein Teil DAHINTER liegt. Gedacht war sie fuer den
 * schwarzen Schattenkeil an der Achsel, der im verworfenen Umrisspfad
 * steckte.
 *
 * Sie hat mehr genommen als gegeben. Der Rumpf wuchs hinter dem fernen
 * Arm weiter, als der Keil breit ist, und deckte dabei die ROTE
 * AERMELBLENDE der fernen Schulter zu - das auffaelligste Stueck Farbe
 * in dieser Ecke der Figur. Der Betreiber sah es als "der Koerper sieht
 * komisch aus"; am Standbild war es nicht zu erkennen, weil dort nichts
 * fehlte, sondern etwas Falsches lag.
 *
 * Nachgemessen, nachdem das Strichwerk das Schwarz ohnehin wieder
 * auftraegt:
 *   mit    { rumpf: ["arm-hinten"] }   achsel 22.68   MASSGEBLICH 10.83
 *   ohne                               achsel 11.61   MASSGEBLICH  8.79
 *
 * Das Werkzeug kennt die Angabe nicht mehr. Eine Stellschraube, die
 * leer dasteht, wird irgendwann wieder angefasst.
 */

/**
 * Teile, die INNEN liegen: kein Sticker-Rand, keine zusaetzliche Kontur.
 * Begruendung steht in figur-bau.mjs bei `paare`.
 */
export const INNENTEILE = ["auge-vorn", "auge-hinten"];

/**
 * Welche Teile das Strichwerk DIESER Vorlage bekommen.
 *
 * Kopf, Augen und Schwanz stehen bewusst nicht dabei: Sie stammen aus
 * anderen Vorlagen (ADR 0008) und bringen ihr eigenes Schwarz mit. Das
 * Rig-Strichwerk saesse dort an den falschen Stellen.
 */
export const STRICHWERK = [
  "rumpf", "arm-vorn", "arm-hinten", "bein-vorn", "bein-hinten",
];

export const LIDER = {
  "auge-vorn":   { x: 313, breite: 73, linie: 259 },
  "auge-hinten": { x: 449, breite: 33, linie: 253 },
};

/**
 * Schnittwinkel fuer Ellbogen und Knie.
 *
 * `rotate(w)` bildet lokales +y auf (-sin w, cos w) ab. Dieser Vektor muss
 * vom Gelenk zur Hand beziehungsweise zum Fuss zeigen, also gilt
 * w = atan2(-dx, dy). Das von Hand zu raten ging schon einmal schief: Alle
 * vier Winkel hatten das falsche Vorzeichen, und die Gliedmassen zerfielen.
 */
const schnittwinkel = (gelenk, ende) => {
  const dx = ende.x - gelenk.x, dy = ende.y - gelenk.y;
  const l = Math.hypot(dx, dy);
  return Math.round((Math.atan2(-dx / l, dy / l) * 180) / Math.PI);
};
const glied = (gelenk, ende, ueberstand) =>
  ({ gelenk, winkel: schnittwinkel(gelenk, ende), ueberstand });

/**
 * DER UEBERSTAND MUSS ZUM BEUGEWINKEL PASSEN.
 *
 * Ober- und Unterteil ueberlappen sich um das Doppelte des Ueberstands
 * entlang der Gliedachse. Dreht sich das Unterteil, wandert diese
 * Ueberlappung mit - und reicht sie nicht, klafft am Gelenk eine Luecke
 * und das Unterteil sieht abgetrennt aus.
 *
 * Mit 9 px riss die Naht sichtbar auf, sobald die neuen Zyklen das Knie
 * ueber 45 Grad beugten; beim Rennen sind es 85.
 *
 * Die beiden Haelften bekommen deshalb VERSCHIEDENE Werte - Begruendung
 * steht in figur-bau.mjs bei `geteilt`. Kurz: Das Oberteil dreht nicht mit,
 * sein Ueberstand bleibt als Stummel stehen; das Unterteil dreht mit, sein
 * Ueberstand deckt das Gelenk ab.
 */
export const GLIEDER = {
  // Endlich echte Knie: Die Vorlage zeigt Bein zwischen Hose und Socke.
  //
  // Der UEBERSTAND des Unterteils ist von 28 auf 8 zurueckgenommen, seit
  // die Gelenkscheibe das Gelenk deckt. Er war genau der Grund, warum der
  // Fuss "ein Stueck Schienbein mitnahm": 28 px ueber der Schnittlinie,
  // mitgedreht, stehen bei 48 Grad Beugung 21 px seitlich hervor.
  "bein-vorn":   glied({ x: 418, y: 652 }, { x: 492, y: 706 }, { oben: 5, unten: 8 }),
  "bein-hinten": glied({ x: 256, y: 658 }, { x: 248, y: 712 }, { oben: 5, unten: 8 }),
  /**
   * AM ELLBOGEN TRAEGT NUR DER UEBERSTAND, NICHT DIE SCHEIBE.
   *
   * Hier stand 4/6, und das riss bei jeder staerkeren Beugung eine
   * KERBE in die Unterseite des Unterarms - ein spitzer Keil mitsamt
   * weissem Rand, am deutlichsten in `fragen` und `uhr`. Als Folge
   * angesehen fiel er sofort auf, am Standbild nicht.
   *
   * Eine groessere Gelenkscheibe hilft dort NICHT, und das ist gemessen:
   * Der Drehpunkt sitzt nah an der Oberkante des Arms - 17 px nach oben,
   * aber 42 px nach unten. Eine Scheibe, die die Unterkante erreicht,
   * staende oben als grauer Buckel heraus. Deshalb ist sie auf 14
   * begrenzt, und deshalb muss die Deckung vom Ueberstand kommen.
   *
   * Durchgefahren mit Beugungen von -30 bis -95 Grad:
   *
   *   o4/u6    tiefe Kerbe bei jedem Winkel
   *   o12/u18  kleiner, immer noch da
   *   o20/u30  bei -30 zu, bei -50 nur noch eine flache Delle
   *   o36/u48  zu, aber der Stummel steht als Beule unter dem Ellbogen
   *
   * 20/30 ist der Punkt, an dem die Kerbe weg ist, bevor die Beule
   * anfaengt. Der gestreckte Arm (0 Grad) bleibt bei allen Werten gleich
   * - der Ueberstand kostet dort nichts.
   */
  "arm-vorn":    glied({ x: 516, y: 478 }, { x: 548, y: 508 }, { oben: 20, unten: 30 }),
  "arm-hinten":  glied({ x: 218, y: 488 }, { x: 202, y: 544 }, { oben: 20, unten: 30 }),
};

/**
 * GELENKSCHEIBEN - was die Drehung aufreisst, deckt ein Kreis.
 *
 * Begruendung und Wirkungsweise stehen in figur-bau.mjs bei scheibePfad.
 * Hier stehen nur die Masse, und die sind am Bild abgetastet.
 *
 *   wurzel  sitzt im GELENKE-Punkt des Teils (Huefte, Schulter)
 *   gelenk  sitzt im GLIEDER-Punkt (Knie, Ellbogen)
 *
 * Kein `wurzel` fuer arm-vorn: Der nahe Arm liegt VOR dem Trikot, seine
 * Schulterscheibe laege als grauer Fleck auf der Brust. Seine Schulter
 * sitzt ausserdem am oberen Aermelansatz und reisst beim Drehen nicht auf.
 *
 * Farben am Gelenk aus der Vorlage gemessen, nicht geschaetzt.
 *
 * DIE RADIEN AUCH. `node werkzeug/scheiben-messen.mjs` tastet fuer jeden
 * Punkt ab, wie weit die Deckung reicht; was darueber hinausgeht, steht
 * hervor, sobald sich das Glied dreht. Geraten war das ferne Knie bei 24
 * - gemessen sind dort nur 16 moeglich, und genau die 8 px Unterschied
 * waren der graue Zipfel am fernen Fuss.
 */
export const SCHEIBEN = {
  "bein-vorn":   { wurzel: { r: 44, farbe: "#9AA1AA" },
                   gelenk: { r: 26, farbe: "#9AA1AA" } },
  "bein-hinten": { wurzel: { r: 41, farbe: "#B9BFC7" },
                   gelenk: { r: 15, farbe: "#B9BFC7" } },
  /**
   * Keine WURZELSCHEIBE mehr, seit der ferne Arm vor dem Rumpf liegt.
   * Sie sass an der Schulter und hatte eine Aufgabe: die Luecke zwischen
   * Arm und Rumpf zu fuellen. Vor dem Rumpf fuellt der Rumpf sie selbst -
   * die Scheibe waere dort ein grauer Fleck auf dem Trikot. Genau deshalb
   * hat der NAHE Arm von Anfang an keine.
   */
  "arm-hinten":  { gelenk: { r: 26, farbe: "#B9BFC7" } },
  "arm-vorn":    { gelenk: { r: 14, farbe: "#B9BFC7" } },
};

/**
 * DAS NAHE BEIN GEHOERT HINTER DIE HOSE, nicht davor.
 *
 * Hier stand es hinter dem Rumpf in der Liste, also DAVOR im Bild. Das
 * war falsch und fiel erst in Bewegung auf: Ein Bein, das vor der Hose
 * liegt, kann von ihr nicht verdeckt werden - und damit kann auch keine
 * Gelenkscheibe an der Huefte liegen, ohne als grauer Kreis auf dem roten
 * Hosenbein zu erscheinen.
 *
 * In der Vorlage ueberdeckt der Hosensaum den Oberschenkel, bei beiden
 * Beinen. Vor dem FERNEN Bein und vor dem Schwanz bleibt das nahe Bein
 * trotzdem - dafuer reicht seine Stelle direkt hinter dem fernen.
 */
/**
 * DER FERNE ARM LIEGT VOR DEM RUMPF.
 *
 * Das sieht zunaechst falsch aus - er ist ja der hintere. Nachgemessen
 * ist es die einzige Lage, die ueber den ganzen Schwung traegt.
 *
 * Hinter dem Rumpf schnitt das Trikot ihm die Pfote ab, sobald er nach
 * vorn schwang. Bei -40 Grad war er zur Haelfte weg, bei -60 Grad ganz:
 * Die Figur sah einarmig aus. Der Betreiber hat es benannt - "er muesste
 * auch vor dem Koerper sein, wenn er sich nach vorne bewegt".
 *
 * Zwei Anlaeufe davor haben NICHT getragen, beide aus demselben Grund:
 *
 *   Ein harter Wechsel bei einer gemessenen Schwelle sprang um 1663
 *   Bildpunkte, und zwar an der SCHULTER. Die ist in jeder Haltung vom
 *   Trikot verdeckt - es gibt keinen Winkel, bei dem ein Wechsel nichts
 *   kostet. "Jetzt ploppt der Arm hoch."
 *
 *   Ein wandernder Beschnitt, der den Arm allmaehlich nach vorn holt,
 *   zog eine gerade Linie quer durch die Pfote, sobald die Schnittkante
 *   ueber dem Trikot lag. Gleitend, aber sichtbar.
 *
 * Beides scheiterte am Uebergang. Also kein Uebergang: Was immer vorn
 * liegt, kann nicht springen.
 *
 * Der Preis ist gemessen und klein. Gegenueber "hinten" unterscheiden
 * sich in Ruhe 1305 Bildpunkte, beim weitesten Rueckschwung (+60 Grad)
 * 2603 - der zurueckgeschwungene Arm steht ohnehin neben dem Koerper,
 * nicht dahinter. Dem gegenueber stehen 7763 Bildpunkte, die beim
 * Vorschwung ueberhaupt erst sichtbar werden.
 *
 * Die Tiefe traegt weiterhin die Farbe: Der ferne Arm ist eine
 * abgedunkelte Kopie des nahen (siehe rezept-rig.mjs). Das unterscheidet
 * ihn deutlicher als jede Zeichenreihenfolge.
 */
export const REIHENFOLGE = [
  "schwanz", "bein-hinten", "bein-vorn",
  "rumpf",
  "arm-hinten", "arm-vorn", "kopf", "auge-hinten", "auge-vorn",
];
