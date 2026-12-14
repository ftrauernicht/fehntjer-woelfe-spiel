/**
 * Die Seitenfigur, neu aufgebaut.
 *
 * Grundlage ist rig.svg - eine Vorlage, die eigens zum Zerschneiden erzeugt
 * wurde. Dadurch faellt der groesste Kniff der alten Fassung weg: Es gibt
 * ZWEI echte Beine und ZWEI echte Arme, nichts muss als abgedunkelte Kopie
 * erfunden werden. `kopien` ist leer, und das ist der Fortschritt.
 *
 * Uebernommen werden Kopf samt Augen und der Schwanz - ADR 0008: jedes Teil
 * aus der Quelle, die es am besten zeigt.
 *
 * Der Kopf stammt aus der Fassung mit dem breitesten Schaedel und der
 * kuerzesten Schnauze.
 *
 * Der SCHWANZ kam dazu, weil im Rig-Bild der ferne Arm davorliegt und ihm
 * beim Zerschneiden einen Biss gab. loecher-fuellen.mjs schliesst nur, was
 * ringsum von Schwanz umgeben ist; der Rest liegt am Silhouettenrand und
 * ist nach aussen offen. Die neue Quelle zeigt den Wolf mit beiden Armen
 * ueber dem Kopf - der Schwanz steht dort vollstaendig frei.
 */
export const REZEPT = {
  grundlage: { teile: "kunst/teile-rig", regeln: "kunst/vorlage/regeln-rig.mjs" },
  uebernahmen: [
    /**
     * GRAUE FLECKEN IM ROTEN OHR - dieselbe Ursache wie im Auge.
     *
     * In kopfgross-klein.png ist das Ohrinnere durchgehend rot. Der
     * Nachzeichner macht aus dem weichen Uebergang vom hellen zum dunklen
     * Rot ein paar graue Inseln mitten darin.
     *
     * Hier reicht die Farbe als Schluessel NICHT: #7C838C ist zugleich die
     * Fellschattierung am halben Kopf. Deshalb mit Feld - berichtigt wird
     * nur, was ganz im Ohr liegt. Die Felder sind am Teil gemessen:
     * nahes Ohr x 135-198 / y 33-173, fernes Ohr x 320-413 / y 16-164;
     * die Felder sind etwas enger gefasst, damit der graue Ohrrand
     * (x 121-146) draussen bleibt.
     *
     * Den Kopf neu nachzuzeichnen waere der naheliegende Weg gewesen und
     * wurde erprobt: Mit Palette und Mehrheitsfilter bleiben die Flecken,
     * und Schnauze, Zahn und Nasenglanz gehen dabei verloren. Der Kopf ist
     * Markenregister - er bleibt, wie er ist.
     */
    { teil: "kopf", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1,
      /**
       * DER KOPF SITZT 20 PX TIEFER ALS DIE AUSRICHTUNG IHN SETZT.
       *
       * Die Fellkrause ist in der Vorlage EINE durchgehende Form. Beim
       * Zerschneiden fiel ihr oberer Teil an den Kopf, ihr unterer an
       * den Rumpf - und beide Haelften bekommen beim Bauen ihre eigene
       * schwarze Kontur und ihren eigenen weissen Aufkleberrand. Am Hals
       * standen damit ZWEI gezackte Kragen uebereinander; der Betreiber
       * hat es so gemeldet: "der kragen am hals ist quasi doppelt da, am
       * kopf und am oberkoerper".
       *
       * Abgetastet in Schritten von 10: Bei +0 und +10 bleiben beide
       * Kragen sichtbar, ab +20 deckt die Krause des kanonischen Kopfes
       * die Rumpfkante vollstaendig, und am Hals steht genau ein Kragen -
       * wie in der Vorlage. Bei +30 sitzt der Kopf sichtbar zu tief.
       *
       * Wer diesen Wert aendert, muss GELENKE.kopf, GELENKE.auge-*,
       * LIDER.linie und die PUPILLEN-Felder in regeln-rig.mjs um
       * denselben Betrag mitfuehren - sie beschreiben Stellen IM Kopf.
       */
      versatz: { x: 0, y: 20 },
      faerben: {
        "#7C838C": [
          { nach: "#D96960", feld: { x: 130, y: 28, breite: 75, hoehe: 150 } },
          { nach: "#D66A62", feld: { x: 352, y: 30, breite: 65, hoehe: 140 } },
        ],
        "#858087": [
          { nach: "#D96960", feld: { x: 130, y: 28, breite: 75, hoehe: 150 } },
        ],
        "#8D7E83": [
          { nach: "#D66A62", feld: { x: 352, y: 30, breite: 65, hoehe: 140 } },
        ],
      } },
    /**
     * GRAU IN DER IRIS - erfunden vom Nachzeichner, nicht in der Vorlage.
     *
     * Im unteren Drittel der Iris stand ein graues Feld. In
     * kopfgross-klein.png ist dort durchgehend Blau; das Grau ist die
     * Mischfarbe aus dem Uebergang zwischen hellem und dunklem Blau, die
     * vtracer zu einer eigenen Flaeche zusammenfasst.
     *
     * Beide Wege, die naeher laegen, wurden gemessen und verworfen:
     * Angleichen an die Markenpalette macht daraus ein anderes Grau (die
     * Mischfarbe liegt wirklich naeher an Grau), und ein neuer Durchlauf
     * mit Palette zeigt denselben Fleck.
     *
     * Die hellgraue Lidschattierung auf der Lederhaut (#BABFC5 oben am
     * Lidrand, #BFC3C7 am fernen Auge) bleibt unangetastet - die steht so
     * auch in der Vorlage.
     *
     * Die Werte gehoeren zur jeweiligen Nachzeichnung. Wird kopfgross.svg
     * neu erzeugt, sind sie nachzumessen - der Nachzeichner mittelt jedes
     * Mal neu.
     */
    { teil: "auge-vorn", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1,
      versatz: { x: 0, y: 20 },   // siehe Kopf
      faerben: { "#AAB3BD": "#4295CD", "#B2B8C0": "#4295CD" } },
    { teil: "auge-hinten", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1,
      versatz: { x: 0, y: 20 },   // siehe Kopf
      faerben: { "#A9B0BA": "#4895CA" } },
    /**
     * Massstab am Bild abgeglichen, nicht gerechnet.
     *
     * Der erste Versuch ging ueber den Abstand Ansatz-Spitze: 450 px in der
     * Quelle gegen 215 im Rig, also 0.52. Das war deutlich zu klein - weil
     * die alte Spitze SELBST vom Biss betroffen war und der gemessene
     * Abstand damit zu kurz. Ein Mass aus einem beschaedigten Teil taugt
     * nicht als Bezug.
     *
     * 0.75 und 0.85 nebeneinander gestellt: 0.85 traegt.
     */
    { teil: "schwanz", teile: "kunst/teile-schwanz",
      regeln: "kunst/vorlage/regeln-schwanz.mjs", massstab: 0.80 },
  ],
  kopien: [],
  ziel: "kunst/teile-rig-figur",

  /**
   * Teile, die von Hand nachgearbeitet wurden, gewinnen ueber alles.
   *
   * Siehe kunst/teile-hand/LIESMICH.md. Das Verzeichnis darf leer sein
   * oder ganz fehlen - dann aendert dieser Eintrag nichts.
   */
  handarbeit: "kunst/teile-hand",
};
