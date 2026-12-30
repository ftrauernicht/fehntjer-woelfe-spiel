/**
 * Die Animationen selbst. Mechanik steht in animation.mjs.
 *
 * VORZEICHEN: Negativ schwingt nach VORN, zur Schnauze hin. Die Figur
 * schaut nach rechts. Beim `hub` ist positiv nach UNTEN - SVG zaehlt y
 * nach unten, und das hier anders zu machen waere eine Falle.
 *
 * Felder je Pose:
 *   Gelenke    kopf, rumpf, schwanz, arm-vorn, arm-hinten, bein-vorn, bein-hinten
 *   hub        senkrechter Versatz der ganzen Figur in px
 *   neigung    Kippung der ganzen Figur in Grad
 *   stauchung  1 = normal, <1 gestaucht (Squash), >1 gestreckt
 *   blickX/Y   Pupillenversatz in px
 *
 * Ein Schluesselbild nennt nur, was sich aendert.
 *
 * Grundlage: wissen/2026-12-13-animations-kanon.md
 */

/** Ruhe - alle Gelenke auf null. Bezugspunkt fuer alles andere. */
export const RUHE = {
  kopf: 0, rumpf: 0, schwanz: 0,
  "arm-vorn": 0, "arm-hinten": 0, "bein-vorn": 0, "bein-hinten": 0,
  /**
   * DIE BEUGEWINKEL GEHOEREN DAZU.
   *
   * Sie fehlten, und damit war RUHE keine vollstaendige Haltung mehr: Wer
   * sie als Schlussbild einsetzte - die Landung tut das - liess Knie und
   * Ellbogen stehen, wo der letzte Takt sie gelassen hatte. Die Figur
   * richtete sich auf, behielt aber angewinkelte Arme.
   */
  "arm-vorn-u": 0, "arm-hinten-u": 0, "bein-vorn-u": 0, "bein-hinten-u": 0,
  hub: 0, neigung: 0, stauchung: 1,
  /**
   * Grundblick: NACH VORN, dorthin, wo die Figur hingeht.
   *
   * Nicht zum Spieler. Eine Spielfigur, die staendig aus dem Bild schaut,
   * wirkt wie ein Zuschauer ihrer selbst - und sie verschenkt den
   * staerksten Richtungshinweis, den ein Profil geben kann.
   *
   * Der Blick zum Spieler ist dadurch eine GESTE geworden: Er bedeutet
   * etwas, weil er die Ausnahme ist.
   */
  //
  // 7 px, nicht 4. Mit 4 war es nicht zu sehen: Das Auge ist 73 px breit,
  // 4 px sind fuenf Prozent davon. Der Betreiber meldete zu Recht, die
  // Augen schauten immer noch zum Spieler.
  blickX: 7, blickY: 0,
};

// ------------------------------------------------------------------- Idle

/**
 * Grundschleife. Eine regungslose Figur wirkt tot.
 *
 * Drei Takte laufen absichtlich NICHT synchron: Die Atmung hat 3,2 s, der
 * Schwanz haengt ueber VERZOEGERUNG nach, und das Blinzeln laeuft ganz
 * ausserhalb dieser Animation. Synchronitaet ist das, was Mechanik verraet.
 */
export const idle = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Steht jetzt wirklich: Beine aus der Schrittstellung der "
                + "Vorlage zusammengenommen. Atmung und Schwanztakt laufen "
                + "weiter auseinander, kein Stillstand" },
  dauer: 3600, schleife: true,
  // Kosinuswelle statt Smootherstep: siehe animation.mjs. Mit sehrGlatt
  // blieb die Figur zweimal je Zyklus messbar stehen.
  kurve: "welle",
  /**
   * Eigene, fast aufgehobene Verzoegerung.
   *
   * Die Grundwerte sind fuer Laufen und Rennen gedacht. An einer langsamen
   * Atemschleife bedeuteten sie 450 ms Nachlauf, und der Schwanz erreichte
   * seine Endlagen nicht mehr. Hier bleibt nur so viel, dass die Teile
   * nicht im Gleichschritt gehen - das ist der eigentliche Zweck.
   */
  verzoegerung: { schwanz: 0.02, kopf: 0.015,
                  "arm-vorn": 0.008, "arm-hinten": 0.035 },
  bilder: [
    // --- Atmung: hebt und senkt sich EINMAL je Zyklus
    { bei: 0,    pose: { hub: 0,    kopf: 0,    stauchung: 1,     blickX: 7 } },
    { bei: 0.5,  pose: { hub: -3.5, kopf: -2.2, stauchung: 1.014, blickX: 7.8 } },
    { bei: 1,    pose: { hub: 0,    kopf: 0,    stauchung: 1,     blickX: 7 } },

    /**
     * Die Arme gehen MITEINANDER, nicht gegeneinander.
     *
     * Vorher standen hier +2 und -2 - gegenlaeufig. Das ist der Schwung des
     * Gehens, nicht das Atmen. Eine stehende Figur haengt mit beiden Armen
     * und wird von den steigenden Schultern leicht mitgenommen; beide also
     * in dieselbe Richtung. Dass sie trotzdem nicht im Gleichschritt
     * wirken, besorgt die unterschiedliche Verzoegerung oben.
     */
    { bei: 0,    pose: { "arm-vorn": 0,    "arm-hinten": 0 } },
    { bei: 0.5,  pose: { "arm-vorn": -2.6, "arm-hinten": -2.2 } },
    { bei: 1,    pose: { "arm-vorn": 0,    "arm-hinten": 0 } },

    /**
     * Der Schwanz laeuft in einem EIGENEN Takt - drei Schwuenge auf zwei
     * Atemzuege. Der Kanon sagt es ausdruecklich: nie synchron zur Atmung.
     * Ein gemeinsamer Takt faellt sofort als Mechanik auf.
     */
    /**
     * DER STAND IST KEIN SCHRITT.
     *
     * Hier standen keine Beinwinkel - also galt die Grundpose, und die
     * ist die Haltung der VORLAGE: ein Bein vorn, eins hinten, mitten im
     * Gehen. Der Betreiber hat die Leerlaufschleife deshalb so gesehen:
     * "die idle animation ist quasi mitten gestoppt IM laufen und nicht
     * im stehen".
     *
     * Abgetastet in Schritten von 10 Grad: Bei 10/-8 bleibt der Schritt
     * erkennbar, bei 28/-20 kreuzen sich die Schuhe. Bei 18/-12 stehen
     * beide Fuesse unter der Huefte, und ein Rest Asymmetrie bleibt -
     * eine stehende Figur stellt die Fuesse nicht auf den Millimeter
     * nebeneinander.
     *
     * Das Gewicht wandert dabei langsam von einem Bein aufs andere: ein
     * Grad hin und her, gegenlaeufig, auf dem Takt der Atmung. Ohne das
     * steht die Figur auf zwei Stelzen.
     */
    { bei: 0,    pose: { "bein-vorn": 18,   "bein-hinten": -12 } },
    { bei: 0.5,  pose: { "bein-vorn": 19,   "bein-hinten": -11 } },
    { bei: 1,    pose: { "bein-vorn": 18,   "bein-hinten": -12 } },

    { bei: 0,     pose: { schwanz: 0 } },
    { bei: 0.167, pose: { schwanz: -5 } },
    { bei: 0.333, pose: { schwanz: 0 } },
    { bei: 0.5,   pose: { schwanz: 5 } },
    { bei: 0.667, pose: { schwanz: 0 } },
    { bei: 0.833, pose: { schwanz: -5 } },
    { bei: 1,     pose: { schwanz: 0 } },
  ],
};

// ------------------------------------------------------- Leerlaufgesten

/**
 * Fragend zum Spieler schauen.
 *
 * Die Figur schaut sonst nach vorn. Genau deshalb wirkt dieser Blick: Sie
 * dreht sich kurz heraus, als fragte sie "und jetzt?", und sieht dann
 * wieder dorthin, wo es hingeht.
 *
 * blickX 0 heisst im Profil mit beiden Augen: Pupillen mittig, also aus dem
 * Bild heraus zum Spieler. Negativ waere nach hinten.
 */
export const fragen = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Als Film gesehen; Achselzucken hat jetzt Ellbogen. Die "
                + "Kerbe an der Unterseite des Unterarms ist zu (Ueberstand "
                + "20/30). Zeiten geschaetzt" },
  dauer: 2400, schleife: false,
  bilder: [
    { bei: 0,    pose: { blickX: 7, kopf: 0, "arm-vorn": 0 } },
    { bei: 0.18, pose: { blickX: 0, kopf: 4, blickY: -1 } },        // herausschauen
    { bei: 0.3,  pose: { blickX: 0, kopf: 7 } },                     // Kopf schief legen
    { bei: 0.62, pose: { blickX: 0, kopf: 7 } },                     // halten: und jetzt?
    // Ein Achselzucken ohne Ellbogen ist nur eine wandernde Faust.
    { bei: 0.78, pose: { blickX: 3, kopf: 2,
                         "arm-vorn": -18, "arm-vorn-u": -30,
                         "arm-hinten": 14, "arm-hinten-u": -22 } },   // kleines Achselzucken
    { bei: 1,    pose: { blickX: 7, kopf: 0, "arm-vorn": 0, "arm-vorn-u": 0,
                         "arm-hinten": 0, "arm-hinten-u": 0, blickY: 0 } },
  ],
};

/**
 * Erst fragend zum Spieler, dann auf die Uhr sehen, die es am Handgelenk
 * gar nicht gibt. Die Reihenfolge stammt vom Betreiber und ist besser als
 * die Uhr allein: Die Figur wendet sich erst an den Spieler, dann an ihr
 * Handgelenk - das ergibt eine kleine Geschichte statt einer Zuckung.
 */
export const uhr = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Als Film gesehen; Armweg am Bild abgetastet. Staerkste "
                + "Beugung im ganzen Satz (-95 Grad) - hier bitte den "
                + "Ellbogen ansehen. Zeiten geschaetzt" },
  dauer: 3800, schleife: false,
  /**
   * DIESE GESTE BRAUCHT DEN ELLBOGEN, sonst findet sie nicht statt.
   *
   * Hier stand nur "arm-vorn": -62. Die Schulter hebt den ganzen Arm an,
   * die Pfote bleibt dabei aber auf Brusthoehe und weit vom Gesicht weg -
   * im Streifen war ueberhaupt keine Geste zu sehen, nur eine Faust, die
   * ein Stueck hochrutscht. Zum Handgelenk schaut man, indem sich der
   * UNTERARM hebt.
   *
   * Winkel abgetastet, nicht hergeleitet: -30/-50/-70 Schulter gegen
   * -70/-95/-120 Ellbogen nebeneinandergestellt. Bei -50/-95 steht die
   * Pfote auf Kinnhoehe und bleibt frei; weiter oben verschwindet sie
   * hinter der Schnauze.
   */
  bilder: [
    { bei: 0,    pose: { "arm-vorn": 0, kopf: 0, blickX: 7, blickY: 0 } },
    // 1. zum Spieler
    { bei: 0.14, pose: { blickX: 0, kopf: 5 } },
    { bei: 0.3,  pose: { blickX: 0, kopf: 5 } },
    // 2. aufs Handgelenk
    { bei: 0.46, pose: { "arm-vorn": -50, "arm-vorn-u": -95,
                         kopf: -9, blickX: -2, blickY: 3 } },
    { bei: 0.68, pose: { "arm-vorn": -50, "arm-vorn-u": -95,
                         kopf: -9, blickX: -2, blickY: 3 } },
    // 3. Schulterzucken: Es ist keine Uhr da. Zucken geht mit BEIDEN
    //    Schultern - mit einer sieht es aus, als zeige er auf etwas.
    { bei: 0.82, pose: { "arm-vorn": -26, "arm-vorn-u": -38,
                         "arm-hinten": 22, "arm-hinten-u": -30,
                         kopf: 6, blickX: 0, blickY: -2 } },
    { bei: 1,    pose: { "arm-vorn": 0, "arm-vorn-u": 0,
                         "arm-hinten": 0, "arm-hinten-u": 0,
                         kopf: 0, blickX: 7, blickY: 0 } },
  ],
};

/** Strecken - Arme hoch, Ruecken durch. */
export const strecken = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Die Pfoten kommen auf Kinnhoehe, nicht ueber den Kopf - "
                + "Grund steht unten. OFFEN: Am Hoehepunkt verschwindet der "
                + "Oberarm des fernen Arms hinter der Halskrause, die Pfote "
                + "steht frei neben dem Kinn. Kleinerer Ausschlag waere "
                + "sauber, aber zahmer. Zeiten geschaetzt" },
  dauer: 2200, schleife: false,
  /**
   * DIE ARME GINGEN UEBER DEN KOPF UND WAREN DANN WEG.
   *
   * Hier stand -150 und -140. Im Streifen hatte der Wolf in der halben
   * Animation UEBERHAUPT KEINE ARME. Zwei Ursachen, beide erst in der
   * Folge sichtbar:
   *
   *   Der ferne Arm haengt nach unten LINKS. Ein negativer Winkel dreht
   *   ihn deshalb nicht hoch, sondern quer in den Koerper hinein. Fuer
   *   ihn zeigt nach oben das POSITIVE Vorzeichen - gespiegelt zum nahen
   *   Arm, genau wie in gehen und rennen.
   *
   *   Der nahe Arm wird VOR dem Kopf gezeichnet (REIHENFOLGE), also
   *   dahinter sichtbar. Ueber etwa -100 Grad liegt seine Pfote im
   *   Umriss des Kopfes und verschwindet. Ein Arm ueber dem Kopf
   *   braeuchte eine andere Ebene fuer diese eine Geste - das waere
   *   Maschinerie fuer einen Einzelfall.
   *
   * Statt dessen reckt sich der Wolf, wie er es mit diesem Rig kann:
   * Oberarme zur Seite hoch, Ellbogen weit auf, Brust raus, Kopf in den
   * Nacken. Abgetastet und nebeneinandergestellt - -60/+60 bei Ellbogen
   * 60 traegt, die Pfoten stehen frei neben Brust und Kinn.
   */
  bilder: [
    { bei: 0,    pose: { "arm-vorn": 0, "arm-hinten": 0, kopf: 0, hub: 0, stauchung: 1 } },
    { bei: 0.1,  pose: { hub: 3, stauchung: 0.97,
                         "arm-vorn": 10, "arm-hinten": -8 } },  // Anticipation: erst sacken
    { bei: 0.42, pose: { "arm-vorn": -60, "arm-hinten": 60,
                         "arm-vorn-u": 60, "arm-hinten-u": -60,
                         kopf: -14, neigung: -5, hub: -6, stauchung: 1.06, blickY: -3 } },
    { bei: 0.68, pose: { "arm-vorn": -58, "arm-hinten": 58,
                         "arm-vorn-u": 62, "arm-hinten-u": -62,
                         kopf: -14, neigung: -5, hub: -6, stauchung: 1.06 } },
    { bei: 1,    pose: { "arm-vorn": 0, "arm-hinten": 0,
                         "arm-vorn-u": 0, "arm-hinten-u": 0,
                         kopf: 0, neigung: 0, hub: 0, stauchung: 1, blickY: 0 } },
  ],
};

/** Mit dem Fuss wippen. */
export const fussWippen = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Als Film gesehen; das Wippen sitzt jetzt im Knie. "
                + "Takt geschaetzt" },
  dauer: 2000, schleife: false,
  /**
   * Das Tippen sitzt im KNIE, nicht in der Huefte. Mit der Huefte allein
   * wandert das ganze Bein nach vorn und die Figur sieht aus, als wolle
   * sie losgehen; mit dem Knie bleibt sie stehen und wippt.
   */
  bilder: [
    { bei: 0,    pose: { "bein-vorn": 0, "bein-vorn-u": 0, kopf: 0 } },
    { bei: 0.15, pose: { "bein-vorn": -9, "bein-vorn-u": 26, kopf: -3 } },
    { bei: 0.3,  pose: { "bein-vorn": 0, "bein-vorn-u": 0 } },
    { bei: 0.45, pose: { "bein-vorn": -9, "bein-vorn-u": 26 } },
    { bei: 0.6,  pose: { "bein-vorn": 0, "bein-vorn-u": 0 } },
    { bei: 0.75, pose: { "bein-vorn": -9, "bein-vorn-u": 26 } },
    { bei: 1,    pose: { "bein-vorn": 0, "bein-vorn-u": 0, kopf: 0 } },
  ],
};

/** Ohren spitzen und umsehen. */
export const umsehen = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Als Film gesehen: Kopf und Blick gehen nach hinten und "
                + "wieder nach vorn. Zeiten geschaetzt" },
  dauer: 2400, schleife: false,
  bilder: [
    /**
     * Anfang und Ende auf dem GRUNDBLICK, nicht auf 0.
     *
     * Hier stand blickX 0 - das ist der Blick zum Spieler, und der ist
     * nach RUHE ausdruecklich die Ausnahme, nicht die Ruhelage. Die
     * Geste endete also damit, dass der Wolf aus dem Bild schaut und
     * dort stehen bleibt, bis Idle ihn wieder nach vorn dreht.
     */
    { bei: 0,    pose: { kopf: 0, blickX: 7 } },
    { bei: 0.25, pose: { kopf: 7, blickX: -5 } },     // nach hinten schauen
    { bei: 0.5,  pose: { kopf: 7, blickX: -5 } },
    { bei: 0.75, pose: { kopf: -5, blickX: 6 } },     // und nach vorn
    { bei: 1,    pose: { kopf: 0, blickX: 7 } },
  ],
};

export const GESTEN = [fragen, uhr, fussWippen, umsehen, strecken];

// ------------------------------------------------------------------ Gehen

/**
 * Laufzyklus, acht Schluesselposen: Contact, Down, Passing, Up - dann
 * dasselbe fuer die andere Seite.
 *
 * Der `hub` geht ZWEIMAL je Zyklus auf und ab. Genau das erzeugt Gewicht;
 * eine Figur, die waagerecht dahingleitet, wirkt schwerelos.
 */
export const gehen = {
  stand: { reife: "abnahme",
           offen: "Als Film gesehen, 16 Bilder. Zeiten geschaetzt - sie "
                + "haengen an der Laufgeschwindigkeit des Spiels" },
  dauer: 900, schleife: true,
  /**
   * VORZEICHEN DER BEUGUNG, hergeleitet statt geraten:
   *
   * `rotate(w)` bildet lokales +y auf (-sin w, cos w) ab. Fuer w = +30 ergibt
   * das dx = -0,50, der Fuss geht also NACH HINTEN. Genau so beugt sich ein
   * Knie; negativ waere Ueberstreckung und anatomisch unmoeglich.
   *
   *   Knie   "bein-*-u"  POSITIV  = Unterschenkel nach hinten = gebeugt
   *   Ellbogen "arm-*-u" NEGATIV  = Unterarm nach vorn        = gebeugt
   *
   * Beim ersten Mal waren die Schnittwinkel geraten, und alle vier hatten
   * das falsche Vorzeichen. Deshalb steht die Herleitung hier.
   */
  bilder: [
    // --- erste Haelfte: vorderes Bein vorn
    { bei: 0,     pose: { "bein-vorn": -26, "bein-hinten": 24, "arm-vorn": 16, "arm-hinten": -16,
                          hub: 0, kopf: 0, neigung: 1, schwanz: 4, blickX: 8,
                          // aufgesetzt, fast gestreckt / abdrueckend
                          "bein-vorn-u": 6, "bein-hinten-u": 7,
                          "arm-vorn-u": -10, "arm-hinten-u": -26 } },           // Contact
    { bei: 0.125, pose: { "bein-vorn": -16, "bein-hinten": 18, "arm-vorn": 10, "arm-hinten": -10,
                          hub: 4, kopf: 2,
                          // Das Standbein faengt das Gewicht ab - DAS ist Down
                          "bein-vorn-u": 16, "bein-hinten-u": 14 } },            // Down
    { bei: 0.25,  pose: { "bein-vorn": 0, "bein-hinten": 0, "arm-vorn": 0, "arm-hinten": 0,
                          hub: 1, kopf: 0, schwanz: 0,
                          // Das Schwungbein zieht das Knie hoch, um den Boden
                          // zu raeumen. Ohne das schleift der Fuss - der
                          // haeufigste Fehler in einem Laufzyklus.
                          "bein-vorn-u": 8, "bein-hinten-u": 14,
                          "arm-vorn-u": -18, "arm-hinten-u": -18 } },            // Passing
    { bei: 0.375, pose: { "bein-vorn": 13, "bein-hinten": -13, "arm-vorn": -9, "arm-hinten": 9,
                          hub: -4, kopf: -2,
                          "bein-vorn-u": 4, "bein-hinten-u": 11 } },             // Up
    // --- zweite Haelfte: gespiegelt
    { bei: 0.5,   pose: { "bein-vorn": 24, "bein-hinten": -26, "arm-vorn": -16, "arm-hinten": 16,
                          hub: 0, kopf: 0, neigung: 1, schwanz: -4,
                          "bein-vorn-u": 14, "bein-hinten-u": 3,
                          "arm-vorn-u": -26, "arm-hinten-u": -10 } },            // Contact
    { bei: 0.625, pose: { "bein-vorn": 18, "bein-hinten": -16, "arm-vorn": -10, "arm-hinten": 10,
                          hub: 4, kopf: 2,
                          "bein-vorn-u": 40, "bein-hinten-u": 8 } },            // Down
    { bei: 0.75,  pose: { "bein-vorn": 0, "bein-hinten": 0, "arm-vorn": 0, "arm-hinten": 0,
                          hub: 1, kopf: 0, schwanz: 0,
                          "bein-vorn-u": 48, "bein-hinten-u": 4,
                          "arm-vorn-u": -18, "arm-hinten-u": -18 } },            // Passing
    { bei: 0.875, pose: { "bein-vorn": -13, "bein-hinten": 13, "arm-vorn": 9, "arm-hinten": -9,
                          hub: -4, kopf: -2,
                          "bein-vorn-u": 22, "bein-hinten-u": 2 } },             // Up
    { bei: 1,     pose: { "bein-vorn": -26, "bein-hinten": 24, "arm-vorn": 16, "arm-hinten": -16,
                          hub: 0, kopf: 0, neigung: 1, schwanz: 4,
                          "bein-vorn-u": 6, "bein-hinten-u": 7,
                          "arm-vorn-u": -10, "arm-hinten-u": -26 } },
  ],
};

// ----------------------------------------------------------------- Rennen

/**
 * Rennen ist nicht schnelleres Gehen.
 *
 * Drei Unterschiede: eine FLUGPHASE, in der kein Fuss den Boden beruehrt -
 * sichtbar am negativen `hub` an den Stellen, wo Gehen aufsetzt; der Rumpf
 * deutlich weiter nach vorn geneigt; und groessere Ausschlaege bei kuerzerer
 * Dauer.
 *
 * Mit den neuen Gelenken kommt ein vierter dazu: Beim Rennen zieht die Ferse
 * weit hoch - das Knie beugt sich bis 62 Grad, waehrend es beim Gehen knapp
 * 50 erreicht. Die Arme bleiben nahe am rechten Winkel, statt zu pendeln.
 *
 * ANATOMISCH waeren beim Rennen ueber 80 Grad richtig. GEMESSEN haelt dieser
 * Rig das nicht: Oberhalb von rund 65 Grad schaut der nicht mitdrehende
 * Stummel des Oberteils neben dem Schuh hervor, und das Bein sieht
 * abgetrennt aus. Das Schienbein ist nur rund 55 px lang - bei so kurzen
 * Gliedern ist das die Grenze einer harten Schnittkante.
 *
 * Lieber eine Bewegung, die etwas zu brav ist, als eine, die zerfaellt.
 *
 * ACHTUNG: Die Flugphase ist Fachwissen, in wissen/ ausdruecklich als
 * unbelegt vermerkt. Falls die Bewegung falsch wirkt, hier zuerst nachsehen.
 */
export const rennen = {
  stand: { reife: "abnahme",
           offen: "Als Film gesehen. FLUGPHASE in wissen/ als unbelegt "
                + "vermerkt; Zeiten haengen am Spiel" },
  dauer: 520, schleife: true,
  bilder: [
    { bei: 0,    pose: { "bein-vorn": -42, "bein-hinten": 38, "arm-vorn": 34, "arm-hinten": -34,
                         hub: 2, neigung: -7, kopf: -4, schwanz: 10, blickX: 9,
                         "bein-vorn-u": 18, "bein-hinten-u": 14,
                         // Arme nahe am rechten Winkel - nicht pendelnd
                         "arm-vorn-u": -62, "arm-hinten-u": -82 } },   // Contact
    { bei: 0.15, pose: { "bein-vorn": -20, "bein-hinten": 30, hub: 7, neigung: -6,
                         "bein-vorn-u": 38, "bein-hinten-u": 14 } },    // Down, tief
    { bei: 0.3,  pose: { "bein-vorn": 10, "bein-hinten": -20, "arm-vorn": 8, "arm-hinten": -8,
                         hub: -9, neigung: -8,
                         // Ferse bis unter das Gesaess - das macht den Lauf
                         "bein-vorn-u": 25, "bein-hinten-u": 14,
                         "arm-vorn-u": -74, "arm-hinten-u": -74 } },    // FLUG
    { bei: 0.5,  pose: { "bein-vorn": 38, "bein-hinten": -42, "arm-vorn": -34, "arm-hinten": 34,
                         hub: 2, neigung: -7, kopf: -4, schwanz: -10,
                         "bein-vorn-u": 30, "bein-hinten-u": 9,
                         "arm-vorn-u": -82, "arm-hinten-u": -62 } },    // Contact
    { bei: 0.65, pose: { "bein-vorn": 30, "bein-hinten": -20, hub: 7, neigung: -6,
                         "bein-vorn-u": 58, "bein-hinten-u": 14 } },    // Down
    { bei: 0.8,  pose: { "bein-vorn": -20, "bein-hinten": 10, "arm-vorn": -8, "arm-hinten": 8,
                         hub: -9, neigung: -8,
                         "bein-vorn-u": 62, "bein-hinten-u": 12,
                         "arm-vorn-u": -74, "arm-hinten-u": -74 } },    // FLUG
    { bei: 1,    pose: { "bein-vorn": -42, "bein-hinten": 38, "arm-vorn": 34, "arm-hinten": -34,
                         hub: 2, neigung: -7, kopf: -4, schwanz: 10,
                         "bein-vorn-u": 18, "bein-hinten-u": 14,
                         "arm-vorn-u": -62, "arm-hinten-u": -82 } },
  ],
};

// ----------------------------------------------------------------- Ducken

/**
 * DUCKEN - und zwar richtig.
 *
 * Das Spiel benutzte dafuer lange `hocke`. Das ist aber die ANSPRUNG-
 * Hocke: 160 ms Anticipation, die sofort in den Abdruck uebergeht. Als
 * gehaltenes Ducken taugt sie nicht, und das liess sich messen: Die
 * hocke-Bilder sind 172-193 px hoch, die idle-Bilder 196-199. Das sind
 * 13 % weniger - der Koerper im Spiel war aber auf 56 % gesetzt. Der
 * Wolf haette weit ueber seiner eigenen Trefferflaeche gestanden, und
 * ein Ball waere sichtbar durch den Kopf geflogen.
 *
 * Diese Pose geht tief genug, dass eine Flanke darueber passt. Wie tief
 * genau, sagt die Messung nach dem Bauen - nicht diese Zahl hier.
 *
 * Sie laeuft nicht in einer Schleife: Das Spiel haelt das letzte Bild,
 * solange die Taste liegt, genau wie beim Scheitel.
 */
export const ducken = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme" },
  dauer: 150, schleife: false,
  bilder: [
    { bei: 0, pose: { ...RUHE } },
    { bei: 0.45, pose: { "bein-vorn": -24, "bein-hinten": 20,
                         "bein-vorn-u": 54, "bein-hinten-u": 40,
                         "arm-vorn": 30, "arm-hinten": 24,
                         "arm-vorn-u": -42, "arm-hinten-u": -36,
                         hub: 20, stauchung: 0.86, neigung: -12, kopf: 13,
                         blickY: 4, schwanz: 18 } },
    // Tief. Die Knie tragen das Ducken, nicht der Hueftwinkel - sonst
    // kniet die Figur ab, statt zu hocken. Der Kopf geht MIT nach vorn
    // und unten, sonst steht er als Einziges noch oben und der ganze
    // Gewinn an Hoehe ist dahin.
    /**
     * hub und Kniebeugung ziehen GEGENEINANDER: hub senkt die Huefte,
     * die Kniebeugung hebt den Fuss zur Huefte hin. Als beide hochgedreht
     * waren, zog der Wolf die Beine an und hockte in der Luft - auf dem
     * Bild deutlich zu sehen. Diese Werte halten die Sohle am Boden.
     * Mehr gibt das Rig nicht her; die Flanke zielt darum auf den KOPF
     * und nicht auf die Brust, siehe werte.ts.
     */
    { bei: 1, pose: { "bein-vorn": -34, "bein-hinten": 28,
                      "bein-vorn-u": 72, "bein-hinten-u": 56,
                      "arm-vorn": 42, "arm-hinten": 34,
                      "arm-vorn-u": -56, "arm-hinten-u": -48,
                      hub: 30, stauchung: 0.82, neigung: -19, kopf: 20,
                      blickY: 5, schwanz: 26 } },
  ],
};

// ----------------------------------------------------------------- Sprung

/**
 * Ein Sprung ist NIE eine Animation, sondern eine Folge. Die Phasen sind
 * einzeln ansprechbar, weil das Spiel sie unterschiedlich lange haelt - der
 * Scheitel dauert so lange, wie die Figur eben oben ist.
 */

/** 1. Vorbereitung: in die Knie. Das ist Anticipation. */
export const hocke = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Posen am Bild geprueft. Die Dauer muss zur Sprungphysik "
                + "des Spiels passen - die gibt es noch nicht" },
  dauer: 160, schleife: false,
  bilder: [
    { bei: 0, pose: { ...RUHE } },
    { bei: 1, pose: { "bein-vorn": -20, "bein-hinten": 20, "arm-vorn": 26, "arm-hinten": 22,
                      // Die Hocke STECKT in den Knien, nicht im Hueftwinkel.
                      // Ohne sie sank die Figur nur in sich zusammen.
                      // Das ferne Knie beugt WENIGER als das nahe: Sonst
                      // fliegt seine Ferse hoch, und die Figur hockt nicht,
                      // sondern kniet ab. Beide Fuesse bleiben am Boden.
                      "bein-vorn-u": 46, "bein-hinten-u": 14,
                      "arm-vorn-u": -18, "arm-hinten-u": -14,
                      hub: 16, stauchung: 0.9, kopf: 5, neigung: -3, blickY: -3 } },
  ],
};

/** 2. Abdruck: Streckung, die Figur verlaesst den Boden. */
export const abdruck = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Posen am Bild geprueft. Die Dauer muss zur Sprungphysik "
                + "des Spiels passen - die gibt es noch nicht" },
  dauer: 130, schleife: false,
  bilder: [
    { bei: 0, pose: { "bein-vorn": -20, "bein-hinten": 20, hub: 16, stauchung: 0.9, kopf: 5,
                      "bein-vorn-u": 46, "bein-hinten-u": 14,
                      "arm-vorn-u": -18, "arm-hinten-u": -14 } },
    { bei: 1, pose: { "bein-vorn": 14, "bein-hinten": -10, "arm-vorn": -70, "arm-hinten": -60,
                      // Der Abdruck IST die Streckung: Knie und Ellbogen
                      // gehen auf null. Das ist der Gegensatz zur Hocke,
                      // und nur daraus entsteht Schwung.
                      "bein-vorn-u": 6, "bein-hinten-u": 2,
                      "arm-vorn-u": -12, "arm-hinten-u": -10,
                      hub: -10, stauchung: 1.1, kopf: -8, schwanz: -16, blickY: -5 } },
  ],
};

/** 3. Scheitel: kurzer Moment ohne senkrechte Bewegung. Wird gehalten. */
export const scheitel = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Posen am Bild geprueft. Wird vom Spiel gehalten - die "
                + "Dauer hier ist nur ein Platzhalter" },
  dauer: 300, schleife: true,
  bilder: [
    { bei: 0,   pose: { "bein-vorn": 10, "bein-hinten": -14, "arm-vorn": -58, "arm-hinten": -48,
                        // Oben haengen die Beine leicht angezogen, nicht
                        // gestreckt - sonst sieht der Scheitel aus wie ein
                        // Standbild im Sprungbrett.
                        "bein-vorn-u": 22, "bein-hinten-u": 9,
                        "arm-vorn-u": -26, "arm-hinten-u": -22,
                        stauchung: 1.02, kopf: -4, schwanz: -10, hub: 0 } },
    { bei: 0.5, pose: { "bein-vorn": 6, "bein-hinten": -10, "arm-vorn": -52, "arm-hinten": -44,
                        "bein-vorn-u": 16, "bein-hinten-u": 6,
                        "arm-vorn-u": -22, "arm-hinten-u": -18,
                        schwanz: -14, hub: -2 } },
    { bei: 1,   pose: { "bein-vorn": 10, "bein-hinten": -14, "arm-vorn": -58, "arm-hinten": -48,
                        "bein-vorn-u": 22, "bein-hinten-u": 9,
                        "arm-vorn-u": -26, "arm-hinten-u": -22,
                        stauchung: 1.02, kopf: -4, schwanz: -10, hub: 0 } },
  ],
};

/** 4. Fall: Beine ziehen an, Blick nach unten. Wird gehalten. */
export const fallen = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Posen am Bild geprueft. Wird vom Spiel gehalten - die "
                + "Dauer hier ist nur ein Platzhalter" },
  dauer: 400, schleife: false,
  bilder: [
    { bei: 0, pose: { "bein-vorn": 6, "bein-hinten": -10, "arm-vorn": -52, "arm-hinten": -44,
                      "bein-vorn-u": 16, "bein-hinten-u": 6,
                      "arm-vorn-u": -22, "arm-hinten-u": -18,
                      kopf: -4, stauchung: 1.02 } },
    { bei: 1, pose: { "bein-vorn": -24, "bein-hinten": 12, "arm-vorn": -30, "arm-hinten": -20,
                      // Im Fall STRECKT sich das Bein dem Boden entgegen,
                      // die Arme kommen herunter und beugen sich zum
                      // Ausbalancieren.
                      "bein-vorn-u": 14, "bein-hinten-u": 5,
                      "arm-vorn-u": -36, "arm-hinten-u": -30,
                      kopf: 4, stauchung: 1.06, schwanz: 14, neigung: 2, blickY: 5 } },
  ],
};

/** 5. Landung: Squash. Kurz und hart - hier kommt das Gewicht an. */
export const landung = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Squash am neuen Rig geprueft: Knie beugen bis 50/32 Grad, "
                + "beide Fuesse bleiben am Boden. Dauer 200 ms ist ein Vorschlag" },
  dauer: 200, schleife: false,
  bilder: [
    { bei: 0,   pose: { "bein-vorn": -24, "bein-hinten": 12, "arm-vorn": -30, "arm-hinten": -20,
                        "bein-vorn-u": 14, "bein-hinten-u": 5,
                        "arm-vorn-u": -36, "arm-hinten-u": -30,
                        hub: 0, stauchung: 1.06, kopf: 4 } },
    { bei: 0.3, pose: { "bein-vorn": -26, "bein-hinten": 26, "arm-vorn": 30, "arm-hinten": 26,
                        // Das Gewicht kommt in den KNIEN an. Die Stauchung
                        // allein macht daraus nur eine gequetschte Figur.
                        "bein-vorn-u": 50, "bein-hinten-u": 14,
                        "arm-vorn-u": -22, "arm-hinten-u": -18,
                        hub: 20, stauchung: 0.85, kopf: 8, schwanz: 10, blickY: 4 } },  // tiefster Punkt
    { bei: 1,   pose: { ...RUHE } },                                                     // 6. Aufrichten
  ],
};

/**
 * SCHUSS - der Wolf tritt einen Ball weg.
 *
 * Drei Takte, und der mittlere ist der kuerzeste: Ausholen, Treffen,
 * Ausschwingen. Ein Tritt, bei dem alle drei gleich lang dauern, sieht aus
 * wie Waten. Der Treffer braucht die Haelfte der Zeit der beiden anderen.
 *
 * Getreten wird mit dem VORDEREN Bein, damit der Tritt nicht hinter dem
 * Rumpf verschwindet. Das hintere Bein bleibt Standbein und streckt sich,
 * der Oberkoerper lehnt beim Ausholen zurueck und kommt beim Treffen nach.
 * Die Arme gehen gegen das Bein - sonst dreht sich die Figur mit.
 */
export const schuss = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Zwei Dinge sind jetzt gemessen statt geraten: die "
                + "Reichweite der Huefte und die Richtung der Drehung. "
                + "Beim Durchgehen auf das Standbein schauen - es soll "
                + "stehen bleiben, nicht mitwandern" },
  /**
   * ZWEI MESSUNGEN STECKEN IN DIESEN ZAHLEN, BEIDE NACHGEHOLT.
   *
   * ERSTENS die Reichweite. Hier stand -46/+40, weil das die groessten
   * Werte waren, die irgendeine andere Animation benutzt - niemand wusste,
   * ob die Hueftscheibe weiter traegt. Der Tritt las deshalb nicht: Der
   * Wolf hat kurze Beine, bei 40 Grad bewegt sich der Fuss kaum.
   * `werkzeug/huefte-messen.mjs` sagt: Die Huefte traegt bis mindestens
   * +-82 Grad, ohne dass am Gelenk etwas aufreisst. -46/+40 war nie eine
   * Grenze, nur eine Gewohnheit.
   *
   * ZWEITENS die RICHTUNG, und das war der eigentliche Fehler. Gemessen,
   * indem die Flaeche gezaehlt wird, die eine Pose neu belegt:
   *
   *     bein-vorn -76  ->  Schwerpunkt x 455, rechts der Huefte (392)
   *     bein-vorn +76  ->  Schwerpunkt x 330, links  der Huefte
   *
   * NEGATIV ist also VORN. Der erste Entwurf holte mit -72 aus und traf
   * mit +78 - er lief rueckwaerts. Am Standbild faellt das nicht auf,
   * weil beide Beine aehnlich aussehen; im Lauf sieht man nur, dass es
   * "nicht gut" ist. Darum steht es hier.
   *
   * Dasselbe Messen zeigt noch etwas: Das Bein nach VORN zu schwingen
   * belegt kaum neue Flaeche (385 px gegen 7612 nach hinten), weil es
   * dabei hinter dem Rumpf und dem fernen Bein liegt. Der Tritt liest
   * deshalb nur, wenn das STANDBEIN gegenlaeufig nach hinten geht - erst
   * dann trennen sich die beiden.
   */
  dauer: 400, schleife: false,
  bilder: [
    { bei: 0,    pose: { "bein-vorn": 4, "bein-hinten": -6,
                         "bein-vorn-u": 12, "bein-hinten-u": 4,
                         "arm-vorn": 8, "arm-hinten": -8,
                         "arm-vorn-u": -16, "arm-hinten-u": -12, kopf: 0 } },
    // Anlauf: Gewicht aufs Standbein, der Koerper sinkt kurz.
    { bei: 0.14, pose: { "bein-vorn": 20, "bein-hinten": -14,
                         "bein-vorn-u": 26, "bein-hinten-u": 8,
                         "arm-vorn": -14, "arm-hinten": 12,
                         "arm-vorn-u": -24, "arm-hinten-u": -10,
                         neigung: 3, kopf: 2, hub: 4, stauchung: 1.03 } },
    // AUSHOLEN: Bein weit nach HINTEN (+), Ferse an den Hintern (+).
    { bei: 0.32, pose: { "bein-vorn": 66, "bein-hinten": -20,
                         "bein-vorn-u": 60, "bein-hinten-u": 4,
                         "arm-vorn": -42, "arm-hinten": 38,
                         "arm-vorn-u": -38, "arm-hinten-u": -8,
                         neigung: 5, kopf: 4, schwanz: 30, hub: 2 } },
    // TREFFEN: von +66 auf -78 in einem Achtel der Zeit. Das Knie STRECKT
    // auf null - ein angewinkeltes Bein trifft nichts. Das Standbein geht
    // gegenlaeufig nach hinten, sonst verschwindet der Tritt hinter dem
    // Rumpf. Der Koerper lehnt zurueck, sonst zieht das Bein ihn um.
    { bei: 0.44, pose: { "bein-vorn": -78, "bein-hinten": 26,
                         "bein-vorn-u": 0, "bein-hinten-u": 0,
                         "arm-vorn": 48, "arm-hinten": -44,
                         "arm-vorn-u": -4, "arm-hinten-u": -34,
                         neigung: -6, kopf: -7, schwanz: -34, hub: -4,
                         stauchung: 1.04, blickY: 6 } },
    // Zwei Bilder lang halten, sonst ist der Treffer im Lauf nicht da.
    { bei: 0.55, pose: { "bein-vorn": -74, "bein-hinten": 24,
                         "bein-vorn-u": 2, "bein-hinten-u": 1,
                         "arm-vorn": 44, "arm-hinten": -40,
                         "arm-vorn-u": -6, "arm-hinten-u": -32,
                         neigung: -5, kopf: -6, schwanz: -30, hub: -3,
                         stauchung: 1.03, blickY: 5 } },
    // Ausschwingen: das Bein faellt, der Koerper kommt ins Lot.
    { bei: 0.76, pose: { "bein-vorn": -26, "bein-hinten": 6,
                         "bein-vorn-u": 14, "bein-hinten-u": 3,
                         "arm-vorn": 18, "arm-hinten": -16,
                         "arm-vorn-u": -14, "arm-hinten-u": -22,
                         neigung: -4, kopf: -3, schwanz: -10, hub: 1 } },
    { bei: 1,    pose: { "bein-vorn": 4, "bein-hinten": -6,
                         "bein-vorn-u": 12, "bein-hinten-u": 4,
                         "arm-vorn": 8, "arm-hinten": -8,
                         "arm-vorn-u": -16, "arm-hinten-u": -12, kopf: 0 } },
  ],
};

export const autsch = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Das Gesicht ist alles, was das Rig an Mimik hergibt: "
                + "zugekniffene Augen und ein zurueckgeworfener Kopf. Einen "
                + "zweiten Mund gibt es nicht, und erzeugt wird an dieser "
                + "Figur nichts (ADR 0001). Beim Durchgehen pruefen, ob es "
                + "trotzdem als Schmerz liest" },
  /**
   * WAS WEH TUT, MUSS MAN SEHEN.
   *
   * Der Treffer kostete bisher nur Zahlen. Jetzt macht der Wolf ein
   * Gesicht dazu - und zwar mit dem, was da ist: `lid` zieht das Augenteil
   * senkrecht zusammen (0 offen, 1 zu), der Kopf geht zurueck, der Blick
   * rollt nach oben. Einen anderen Mund hat diese Figur nicht, und einen
   * neuen zu ERZEUGEN ist ausgeschlossen - die Figur wird nachgezeichnet,
   * nicht gewuerfelt.
   *
   * Die Dauer ist kein Geschmack: Sie ist so lang wie das TAUMELN
   * (W.TAUMEL_DAUER = 0,5 s). Das Bild soll genau so lange dauern wie der
   * Zustand, den es zeigt.
   */
  dauer: 500, schleife: false,
  bilder: [
    // Der Schlag. Alles auf einmal, ohne Anlauf - ein Treffer kuendigt
    // sich nicht an.
    { bei: 0,    pose: { lid: 0.88, kopf: 16, blickY: -7, blickX: -3,
                         neigung: -16, hub: -5, stauchung: 1.05,
                         "arm-vorn": -54, "arm-hinten": 50,
                         "arm-vorn-u": -46, "arm-hinten-u": -44,
                         "bein-vorn": -30, "bein-hinten": 22,
                         "bein-vorn-u": 26, "bein-hinten-u": 14,
                         schwanz: -36 } },
    { bei: 0.3,  pose: { lid: 0.92, kopf: 13, blickY: -6, blickX: -2,
                         neigung: -12, hub: 2,
                         "arm-vorn": -42, "arm-hinten": 38,
                         "arm-vorn-u": -40, "arm-hinten-u": -38,
                         "bein-vorn": -20, "bein-hinten": 16,
                         "bein-vorn-u": 20, "bein-hinten-u": 10,
                         schwanz: -26 } },
    // Die Augen gehen zuerst wieder auf - daran sieht man, dass es vorbei
    // ist, noch bevor der Koerper im Lot steht.
    { bei: 0.66, pose: { lid: 0.45, kopf: 7, blickY: -3,
                         neigung: -6, hub: 0,
                         "arm-vorn": -22, "arm-hinten": 20,
                         "arm-vorn-u": -26, "arm-hinten-u": -24,
                         "bein-vorn": -8, "bein-hinten": 6,
                         "bein-vorn-u": 14, "bein-hinten-u": 6,
                         schwanz: -12 } },
    { bei: 1,    pose: { lid: 0, kopf: 0,
                         "bein-vorn": 4, "bein-hinten": -6,
                         "bein-vorn-u": 12, "bein-hinten-u": 4,
                         "arm-vorn": 8, "arm-hinten": -8,
                         "arm-vorn-u": -16, "arm-hinten-u": -12 } },
  ],
};

export const jubel = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Laeuft im Kreis, solange das Spiel steht. Beim "
                + "Durchgehen darauf achten, ob die Naht am Uebergang von "
                + "1 zurueck auf 0 zu sehen ist - eine Schleife verzeiht "
                + "dort nichts" },
  /**
   * GESCHAFFT - und dann?
   *
   * Vorher lief der Wolf durchs Tor und konnte einfach wieder
   * zurueckspazieren. Ein Ziel, das man verlassen kann, ist kein Ziel.
   * Jetzt bleibt er stehen und tanzt, und die Steuerung ist aus.
   *
   * Die Arme gehen auf -95 Grad, also bis ueber die Schnauze. Das ist
   * gemessen, nicht geraten: `werkzeug/huefte-messen.mjs --gelenk
   * arm-vorn --weit` zeigt, dass die Schulter dort noch deckt. Weiter
   * waere moeglich, aber darueber verschwindet die Pfote hinter dem Kopf
   * und der Jubel ist nicht mehr zu sehen.
   */
  dauer: 880, schleife: true,
  bilder: [
    { bei: 0,    pose: { "bein-vorn": 4, "bein-hinten": -6,
                         "bein-vorn-u": 12, "bein-hinten-u": 4,
                         "arm-vorn": -20, "arm-hinten": -16,
                         "arm-vorn-u": -30, "arm-hinten-u": -28,
                         kopf: 0, schwanz: 0 } },
    // Absprung: in die Knie, Arme holen unten Schwung.
    { bei: 0.12, pose: { "bein-vorn": 16, "bein-hinten": -18,
                         "bein-vorn-u": 34, "bein-hinten-u": 30,
                         "arm-vorn": 26, "arm-hinten": 22,
                         "arm-vorn-u": -14, "arm-hinten-u": -12,
                         hub: 9, stauchung: 1.07, kopf: -3, schwanz: -12 } },
    // Oben: beide Arme hoch, Beine angezogen, Schwanz steil.
    { bei: 0.3,  pose: { "bein-vorn": -16, "bein-hinten": 14,
                         "bein-vorn-u": 30, "bein-hinten-u": 26,
                         "arm-vorn": -95, "arm-hinten": -88,
                         "arm-vorn-u": -22, "arm-hinten-u": -18,
                         hub: -22, streckung: 1.05, kopf: 9,
                         blickY: -3, schwanz: 26 } },
    { bei: 0.46, pose: { "bein-vorn": 14, "bein-hinten": -14,
                         "bein-vorn-u": 30, "bein-hinten-u": 26,
                         "arm-vorn": 18, "arm-hinten": 14,
                         "arm-vorn-u": -18, "arm-hinten-u": -16,
                         hub: 8, stauchung: 1.06, kopf: -2, schwanz: -10 } },
    // Zweiter Sprung, andere Seite betont - sonst sieht es aus wie
    // zweimal dasselbe und nicht wie ein Tanz.
    { bei: 0.64, pose: { "bein-vorn": 18, "bein-hinten": -20,
                         "bein-vorn-u": 28, "bein-hinten-u": 24,
                         "arm-vorn": -88, "arm-hinten": -96,
                         "arm-vorn-u": -16, "arm-hinten-u": -26,
                         hub: -20, streckung: 1.04, kopf: -8,
                         blickY: -2, schwanz: -24, neigung: 5 } },
    { bei: 0.82, pose: { "bein-vorn": 10, "bein-hinten": -12,
                         "bein-vorn-u": 24, "bein-hinten-u": 18,
                         "arm-vorn": 8, "arm-hinten": 4,
                         "arm-vorn-u": -24, "arm-hinten-u": -22,
                         hub: 5, stauchung: 1.03, kopf: 2, schwanz: 8 } },
    // Zurueck auf exakt Bild 0 - sonst ruckt die Schleife.
    { bei: 1,    pose: { "bein-vorn": 4, "bein-hinten": -6,
                         "bein-vorn-u": 12, "bein-hinten-u": 4,
                         "arm-vorn": -20, "arm-hinten": -16,
                         "arm-vorn-u": -30, "arm-hinten-u": -28,
                         kopf: 0, schwanz: 0 } },
  ],
};

/**
 * WINKEN - der Wolf gruesst den Spieler (Ersteinrichtung, ADR 0092).
 *
 * WELCHER ARM, UND WIE HOCH, IST GEMESSEN, NICHT GEWUENSCHT.
 *
 * Gewinkt wird ueber dem Kopf, so stellt man es sich vor. Mit diesem Rig
 * geht das nicht, und zwar mit keinem der beiden Arme:
 *
 *   Der NAHE Arm wird vor dem Kopf gezeichnet (REIHENFOLGE), liegt also
 *   dahinter. Abgetastet ab Schulter -60: Die Pfote verschwindet hinter
 *   Backe und Schnauze. Ueber den Kopf reicht der Arm ohnehin nicht -
 *   Schulter bis Pfote sind rund 150 px, der Scheitel liegt 420 px hoeher.
 *   Der FERNE Arm kommt links neben der Backe heraus (+45..+65), liegt dort
 *   aber vor der hellen Schwanzspitze: Creme auf Creme, die Pfote war im
 *   Bild kaum zu finden, und ab +80 steckt auch sie hinter dem Kopf.
 *
 * Getragen hat: der nahe Arm VOR der Brust, die Pfote aufrecht neben dem
 * Kinn und frei vor der Schnauze. Dort zeigt sie dem Spieler ihre Ballen,
 * und das liest als "Hallo". Der Kopf geht dafuer leicht in den Nacken
 * (-9), damit das Kinn der Pfote Platz macht.
 *
 * Geschwungen wird im ELLBOGEN, zwischen -20 (Pfote kippt nach aussen) und
 * -58 (zur Backe hin). Weiter innen ragt an der Unterseite die harte
 * Schnittkante des Ellbogens heraus (ab etwa -80 als Spitze zu sehen, wie
 * beim Strecken und beim Blick auf die Uhr beschrieben). Die Schulter geht
 * ein paar Grad mit und haengt dabei nach (VERZOEGERUNG) - das macht aus
 * dem Kippen einer Latte ein Schwingen.
 *
 * ANFANG UND ENDE SIND idle-00, so wie der Atlas es zeichnet: Dort haengt
 * der Schwanz durch seine Verzoegerung bei -4,7 Grad, nicht bei 0. Die
 * ersten und letzten Bilder stehen still, damit die nachlaufenden Teile
 * (Schwanz 14 %, Kopf 5 %) beim Uebergang auch wirklich angekommen sind.
 * Wer das Winken wiederholt, haelt dazwischen das letzte Bild - es ist
 * wieder der Stand (das Menue tut das, repeatDelay).
 *
 * Die Schluesselbilder liegen auf den Bildern des Blatts wolf-winken
 * (BILDER.winken = 27, k/27): Ein Wendepunkt zwischen zwei Bildern waere im
 * Spiel nie zu sehen. Im Atlas `wolf` steht das Winken nicht (NUR_BLATT in
 * kunst/atlas-raster.mjs).
 */
const WK = (k) => k / 27;
const WINK_AUSSEN = { "arm-vorn": -42, "arm-vorn-u": -20 };
const WINK_INNEN = { "arm-vorn": -48, "arm-vorn-u": -58 };
export const winken = {
  /** @see ADR 0012 - keine Animation gilt als fertig ohne Abnahme. */
  stand: { reife: "abnahme",
           offen: "Neu (Ersteinrichtung). Pfote neben dem Kinn statt ueber "
                + "dem Kopf - hoeher verschwindet sie hinter dem Kopf, siehe "
                + "Kommentar. Beim Durchgehen auf den Ellbogen achten: In "
                + "Bild 5-8 und 11-14 steht unten die Ecke der Schnittkante "
                + "etwas vor, wie beim Blick auf die Uhr. Zeiten geschaetzt" },
  dauer: 1600, schleife: true,
  bilder: [
    // --- Stand, genau wie idle-00
    { bei: WK(0),  pose: { "arm-vorn": 0, "arm-vorn-u": 0, "arm-hinten": 0, "arm-hinten-u": 0,
                           "bein-vorn": 18, "bein-hinten": -12,
                           kopf: 0, hub: 0, neigung: 0, stauchung: 1,
                           blickX: 7, blickY: 0, schwanz: -4.7 } },
    { bei: WK(1),  pose: { "arm-vorn": 0, "arm-vorn-u": 0, kopf: 0, hub: 0, stauchung: 1 } },
    // Anlauf: kurz einsacken, der Arm holt einen Hauch nach hinten aus.
    { bei: WK(2),  pose: { "arm-vorn": 6, "arm-vorn-u": -6, hub: 2.5, stauchung: 0.985,
                           kopf: 1, schwanz: -4.7, blickX: 7, blickY: 0 } },
    // Zum Spieler schauen, bevor die Pfote oben ist - erst der Blick, dann die Geste.
    { bei: WK(4),  pose: { blickX: 0, blickY: -1 } },
    // Oben, Pfote aussen. Kopf in den Nacken, Oberkoerper einen Hauch zurueck.
    { bei: WK(5),  pose: { ...WINK_AUSSEN, "arm-hinten": 4, "arm-hinten-u": -8,
                           kopf: -9, hub: -2, neigung: 2, stauchung: 1.012 } },
    { bei: WK(6),  pose: { schwanz: 10 } },
    // Zweimal hin und her. Der Kopf wiegt gegen die Pfote, der Koerper
    // wippt bei jedem Schwung ein wenig - sonst winkt nur ein Arm an einer
    // Puppe.
    { bei: WK(8),  pose: { ...WINK_INNEN,  kopf: -10.5, hub: -1, neigung: 1.2 } },
    { bei: WK(9),  pose: { schwanz: -12 } },
    { bei: WK(11), pose: { ...WINK_AUSSEN, kopf: -8.5,  hub: -2, neigung: 2 } },
    { bei: WK(12), pose: { schwanz: 10 } },
    { bei: WK(13), pose: { "bein-vorn": 19, "bein-hinten": -11 } },
    { bei: WK(14), pose: { ...WINK_INNEN,  kopf: -10.5, hub: -1, neigung: 1.2 } },
    { bei: WK(15), pose: { schwanz: -12 } },
    { bei: WK(17), pose: { ...WINK_AUSSEN, "arm-hinten": 4, "arm-hinten-u": -8,
                           kopf: -8.5,  hub: -2, neigung: 2, stauchung: 1.012, blickX: 0, blickY: -1 } },
    { bei: WK(18), pose: { schwanz: 8 } },
    // Pfote runter, Blick wieder nach vorn.
    { bei: WK(21), pose: { blickX: 7, blickY: 0, schwanz: -4.7 } },
    { bei: WK(22), pose: { "arm-vorn": 0, "arm-vorn-u": 0, "arm-hinten": 0, "arm-hinten-u": 0,
                           "bein-vorn": 18, "bein-hinten": -12,
                           kopf: 0, hub: 0, neigung: 0, stauchung: 1 } },
    { bei: WK(27), pose: { "arm-vorn": 0, "arm-vorn-u": 0, "arm-hinten": 0, "arm-hinten-u": 0,
                           "bein-vorn": 18, "bein-hinten": -12,
                           kopf: 0, hub: 0, neigung: 0, stauchung: 1,
                           blickX: 7, blickY: 0, schwanz: -4.7 } },
  ],
};

export const ANIMATIONEN = {
  idle, gehen, rennen,
  hocke, ducken, abdruck, scheitel, fallen, landung,
  fragen, uhr, strecken, "fuss-wippen": fussWippen, umsehen,
  schuss, autsch, jubel, winken,
};

/** Reihenfolge fuer die Vorschau. */
export const SCHAU = ["idle", "gehen", "rennen", "hocke", "ducken", "abdruck", "scheitel",
                      "fallen", "landung", "schuss", "autsch", "jubel", "winken",
                      "fragen", "uhr", "strecken", "fuss-wippen", "umsehen"];
