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
  uebernahmen: [
    {
      // Der Kopf aus der Seitenpose zeigte nur EIN Auge und driftete zu
      // schmalem Schaedel und langer Schnauze. Dieser hier ist der beste
      // der erzeugten: breitester Schaedel, kuerzeste Schnauze, grosse
      // Augen - und beide sichtbar, wie es die Maskottchen-Konvention im
      // Profil verlangt. Sein Trikot ist grau gestreift und unbrauchbar;
      // wir nehmen nur den Kopf. Genau dafuer ist ADR 0008 da.
      teil: "kopf",
      teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs",
      // Massstab 1: Der neue Kopf ist etwas groesser als der alte, und das
      // soll er bleiben - ein grosser Kopf ist Markenregister.
      massstab: 1,
      versatz: { x: 0, y: 0 },
    },
    // Die Augen kommen aus derselben Quelle und teilen sich den Drehpunkt
    // des Kopfes - damit erhalten sie GENAU dieselbe Verwandlung und sitzen
    // hinterher an der richtigen Stelle im Gesicht.
    { teil: "auge-vorn",   teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1 },
    { teil: "auge-hinten", teile: "kunst/teile-kopfgross",
      regeln: "kunst/vorlage/regeln-kopfgross.mjs", massstab: 1 },
  ],
  kopien: [
    { von: "arm-vorn",  nach: "arm-hinten",  dunkler: 0.76, versatz: { x: 118, y: 44 } },
    { von: "bein-vorn", nach: "bein-hinten", dunkler: 0.76, versatz: { x: 78, y: 4 } },
  ],
  ziel: "kunst/teile-seite-figur",
};
