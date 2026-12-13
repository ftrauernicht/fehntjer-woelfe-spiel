/**
 * Der Teilesatz der Spielfigur.
 *
 * Grundlage ist die erzeugte Dreiviertelpose: Dort stehen Arme, Beine und
 * Schwanz frei vom Koerper und lassen sich als bewegliche Teile schneiden.
 *
 * Der Kopf kommt aus dem kanonischen Anstoss-Bild. Alle drei erzeugten
 * Referenzposen driften beim Kopf in dieselbe Richtung - schmalerer
 * Schaedel, laengere Schnauze -, also genau dorthin, wovor die Negativliste
 * des Steckbriefs warnt. Bei Gliedmassen ist die Drift gering, beim Gesicht
 * nicht. Siehe decisions/0008.
 */
export const REZEPT = {
  grundlage: {
    teile: "kunst/teile-dreiviertel",
    regeln: "kunst/vorlage/regeln-dreiviertel.mjs",
  },
  uebernahmen: [
    {
      teil: "kopf",
      teile: "kunst/teile-anstoss",
      regeln: "kunst/vorlage/regeln-anstoss.mjs",
      // Beide Figuren sind auf dieselbe Arbeitshoehe gebracht; die
      // Anstoss-Figur misst 671 px, die Dreiviertelfigur 693 px.
      massstab: 693 / 671,
      // Kein Beschnitt noetig: Nach der Umrechnung endet der Anstoss-Kopf
      // bei y~363 und sitzt damit sauber im Trikotkragen. Die Moeglichkeit
      // bleibt in teile-mischen.mjs, falls ein spaeter uebernommenes Teil
      // Nachbarschaft mitbringt.
    },
  ],
  ziel: "kunst/teile-figur",
};
