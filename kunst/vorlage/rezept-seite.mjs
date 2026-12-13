/**
 * Teilesatz der Spielfigur in Seitenansicht.
 *
 * Grundlage ist die erzeugte Seitenpose. Ein Jump'n'Run scrollt seitwaerts,
 * und das Profil ist dort der Normalfall - Sonic, Mario, Mega Man und Rayman
 * laufen alle so.
 *
 * Die fernen Gliedmassen kommen NICHT aus dem Bild. Im Profil verdeckt der
 * Koerper sie fast vollstaendig; was uebrig bleibt, laesst sich nicht
 * bewegen. Sie entstehen als abgedunkelte Kopie der nahen.
 */
export const REZEPT = {
  grundlage: {
    teile: "kunst/teile-seite",
    regeln: "kunst/vorlage/regeln-seite.mjs",
  },
  uebernahmen: [],
  kopien: [
    { von: "arm-vorn",  nach: "arm-hinten",  dunkler: 0.76, versatz: { x: 118, y: 44 } },
    { von: "bein-vorn", nach: "bein-hinten", dunkler: 0.76, versatz: { x: 78, y: 4 } },
  ],
  ziel: "kunst/teile-seite-figur",
};
