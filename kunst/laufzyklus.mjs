/**
 * Der Laufzyklus als Formel statt als Bildfolge.
 *
 * Jede Pose ergibt sich aus einer Phase t zwischen 0 und 1. Das hat zwei
 * Vorteile gegenueber von Hand gesetzten Schluesselbildern: Die Zahl der
 * Bilder ist frei waehlbar, und eine Aenderung am Rhythmus ist eine Zahl,
 * kein Nacharbeiten von acht Zeichnungen.
 *
 * Die Konstanten unten sind zum Drehen da. Sie sind nicht hergeleitet,
 * sondern eingestellt - und das heisst: angesehen, geaendert, wieder
 * angesehen.
 */

const TAU = Math.PI * 2;

export const EINSTELLUNG = {
  hueftAusschlag: 46,    // wie weit die Beine vor und zurueck schwingen
  knieBeugung: 70,       // wie stark das Knie beim Heranziehen einknickt
  knieVorlauf: 0.3,      // wann die Beugung einsetzt (Anteil der Phase)
  schulterAusschlag: 40,
  ellbogenGrund: -34,    // Arme sind beim Laufen dauerhaft angewinkelt
  ellbogenSpiel: 12,
  hubHoehe: 7,           // Auf und Ab des Koerpers, zweimal je Zyklus
  neigung: 8,            // Vorlage des Oberkoerpers
  kopfSpiel: 3,
  schwanzSpiel: 14,
};

/**
 * Pose fuer die Phase t (0 bis 1).
 * Beine laufen gegenphasig, Arme gegenlaeufig zu den Beinen - sonst sieht
 * ein Laeufer aus wie ein Zinnsoldat.
 */
export function laufPose(t, e = EINSTELLUNG) {
  const a = t * TAU;
  const gegen = a + Math.PI;

  // Huefte: Maximum nach vorn bei t=0 (Aufsetzen), nach hinten bei t=0.5
  const huefte = (w) => Math.cos(w) * e.hueftAusschlag;

  // Knie knickt NUR nach hinten ein - deshalb immer negativ, nie positiv.
  // Die Beugung ist am groessten, wenn das Bein nach vorn gezogen wird.
  const knie = (w) =>
    -(e.knieBeugung / 2) * (1 - Math.cos(w - e.knieVorlauf * TAU));

  const schulter = (w) => Math.cos(w) * e.schulterAusschlag;
  const ellbogen = (w) => e.ellbogenGrund + Math.cos(w) * e.ellbogenSpiel;

  return {
    // Zweimal je Zyklus oben - einmal je Schritt, nicht einmal je Zyklus
    hub: -Math.abs(Math.cos(a)) * e.hubHoehe,
    neigung: e.neigung,
    kopfNeigung: Math.cos(a * 2) * e.kopfSpiel,
    schwanz: Math.cos(gegen) * e.schwanzSpiel,
    beinV: [huefte(a), knie(a)],
    beinH: [huefte(gegen), knie(gegen)],
    // Arme gegenlaeufig zum jeweils gleichseitigen Bein
    armV: [schulter(gegen), ellbogen(gegen)],
    armH: [schulter(a), ellbogen(a)],
  };
}

/** Gibt n gleichmaessig verteilte Posen eines vollen Zyklus zurueck. */
export function laufBilder(n = 8, e = EINSTELLUNG) {
  return Array.from({ length: n }, (_, i) => laufPose(i / n, e));
}

/** Ruhepose - leichtes Atmen, Schwanz haengt. */
export function stehPose(t = 0) {
  const a = t * TAU;
  return {
    hub: Math.cos(a) * 1.2,
    neigung: 0,
    kopfNeigung: Math.cos(a) * 1.5,
    schwanz: -8 + Math.cos(a) * 5,
    beinV: [2, -4], beinH: [-3, -6],
    armV: [16, -18], armH: [-15, -16],
  };
}

/** Sprung: Absprung, Steigen, Scheitel, Fallen. */
export function sprungPose(stufe) {
  const posen = {
    absprung: { hub: 2, neigung: 10, kopfNeigung: -3, schwanz: -14,
                beinV: [26, -48], beinH: [-22, -30], armV: [-34, -42], armH: [-28, -38] },
    steigen:  { hub: -3, neigung: 6, kopfNeigung: -5, schwanz: -20,
                beinV: [34, -62], beinH: [-10, -46], armV: [-52, -30], armH: [-44, -34] },
    scheitel: { hub: -4, neigung: 0, kopfNeigung: 0, schwanz: -10,
                beinV: [22, -54], beinH: [-16, -52], armV: [-40, -40], armH: [-36, -42] },
    fallen:   { hub: -2, neigung: -4, kopfNeigung: 4, schwanz: 12,
                beinV: [10, -24], beinH: [-24, -30], armV: [-18, -52], armH: [-22, -48] },
  };
  return posen[stufe] ?? posen.scheitel;
}
