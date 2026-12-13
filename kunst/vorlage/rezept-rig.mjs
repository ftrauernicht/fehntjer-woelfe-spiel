/**
 * Die Seitenfigur, neu aufgebaut.
 *
 * Grundlage ist rig.svg - eine Vorlage, die eigens zum Zerschneiden erzeugt
 * wurde. Dadurch faellt der groesste Kniff der alten Fassung weg: Es gibt
 * ZWEI echte Beine und ZWEI echte Arme, nichts muss als abgedunkelte Kopie
 * erfunden werden. `kopien` ist leer, und das ist der Fortschritt.
 *
 * Uebernommen wird nur der Kopf samt Augen. Der stammt aus der Fassung mit
 * dem breitesten Schaedel und der kuerzesten Schnauze - ADR 0008: jedes
 * Teil aus der Quelle, die es am besten zeigt.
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
  ],
  kopien: [],
  ziel: "kunst/teile-rig-figur",
};
