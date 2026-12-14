/**
 * SAMMELN, POKALE UND DAS STADION - ohne Phaser, ohne Zeichnen.
 *
 * Die Zahlen hier entscheiden, wie sich das ganze Spiel anfuehlt. Sie
 * stehen deshalb an EINER Stelle und nicht verstreut in der Szene
 * ([ADR 0017](../../decisions/0017-baelle-pokale-stadion.md)).
 */

export type Pokalart = "bronze" | "silber" | "gold";

/**
 * WAS EIN POKAL WERT IST.
 *
 * Bronze und Silber zaehlen nur einen kleinen Teil von Gold. Das ist der
 * Punkt: Wer ueberall den leichten Weg nimmt, sammelt Bronze und kommt
 * damit nicht ins Endspiel. Gold liegt immer am Ende einer Sprungfolge.
 *
 * Gerechnet mit zwei Pokalen je Level und acht Leveln: lauter Gold gaebe
 * 192 Punkte, lauter Silber 80, lauter Bronze 32. Die Schwelle von 60
 * liegt damit so, dass Bronze allein NIE reicht, eine Mischung aber schon.
 */
export const POKAL_WERT: Record<Pokalart, number> = {
  bronze: 2,
  silber: 5,
  gold: 12,
};

/** Wie viele Punkte das Endlevel verlangt. */
export const ENDSPIEL_PUNKTE = 60;

export function pokalPunkte(gesammelt: readonly Pokalart[]): number {
  return gesammelt.reduce((summe, art) => summe + POKAL_WERT[art], 0);
}

export function endspielOffen(gesammelt: readonly Pokalart[]): boolean {
  return pokalPunkte(gesammelt) >= ENDSPIEL_PUNKTE;
}

/**
 * Steht das Stadiontor offen?
 *
 * Nicht die Pokale oeffnen es, sondern die BAELLE. Zwei getrennte Waehrungen,
 * und das mit Absicht: Baelle sind die Pflicht eines Levels und liegen auf
 * dem Weg, Pokale sind die Kuer und liegen abseits. Wer nur durchkommen
 * will, soll durchkommen.
 */
export function stadionOffen(baelle: number, noetig: number): boolean {
  return baelle >= noetig;
}

/** Was in der Anzeige steht, wenn man vor dem Tor steht. */
export function torText(baelle: number, noetig: number): string {
  return stadionOffen(baelle, noetig)
    ? "Das Tor ist offen!"
    : `Noch ${noetig - baelle} ${noetig - baelle === 1 ? "Ball" : "Baelle"}`;
}
