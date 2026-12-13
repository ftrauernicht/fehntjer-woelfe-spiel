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
    { teil: "kopf", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1 },
    { teil: "auge-vorn", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1 },
    { teil: "auge-hinten", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1 },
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
      regeln: "kunst/vorlage/regeln-schwanz.mjs", massstab: 0.78 },
  ],
  kopien: [],
  ziel: "kunst/teile-rig-figur",
};
