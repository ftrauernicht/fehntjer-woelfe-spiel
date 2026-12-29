/**
 * DER DREH-HINWEIS (ADR 0068): ein gezeichnetes Handy, das sich quer dreht.
 *
 * Hochkant ist das Spielbild (16:9, Hoehe 720) auf dem Handy nur ein schmaler
 * Streifen in der Mitte, und nichts sagte, dass man das Handy drehen soll
 * (Rueckmeldung 28.12.2026). Der Hinweis steht in index.html: Er soll schon
 * waehrend des Ladens da sein, bevor ein Byte Spielcode angekommen ist, und
 * CSS allein entscheidet, wann er zu sehen ist (Finger und hochkant). Er steht
 * im leeren Band UEBER dem Spielbild und verdeckt nichts davon: Wer hochkant
 * weiterspielen oder lesen will, kann das.
 *
 * Unter dem Handy steht "Quer halten" (Testrunde 2: Nicht jedes Kind las das
 * Bild allein als Aufforderung). Handy und Wort teilen sich das Band in einer
 * Flex-Spalte; das Handy schrumpft zuerst, so ragt auf hohen Tablets
 * (iPad hochkant) nichts mehr ins Spielbild.
 *
 * Hier nur, was CSS nicht kann:
 * - Antippen schiebt ihn weg.
 * - Beim naechsten Levelstart (`drehHinweisWieder`) und bei jedem neuen Drehen
 *   ins Hochformat kommt er wieder.
 *
 * Auf Android dreht schon das erste Tippen das Spiel ins Querformat
 * (vollbild.ts); dort sieht man den Hinweis meist nur bis dahin. Fuer das
 * iPhone, das kein Vollbild und keine Sperre kennt, ist er der einzige Wink.
 */

const hinweis = (): HTMLElement | null => document.getElementById("drehen");

/** Einmal beim Start: Antippen schiebt weg, Drehen ins Hochformat holt zurueck. */
export function drehHinweisEinbauen(): void {
  const h = hinweis();
  if (!h) return;
  h.addEventListener("pointerup", () => h.classList.add("weg"));
  const hoch = matchMedia("(orientation: portrait)");
  hoch.addEventListener("change", () => { if (hoch.matches) drehHinweisWieder(); });
}

/** Wieder zeigen, falls weggeschoben - ob er zu sehen ist, entscheidet weiter CSS. */
export function drehHinweisWieder(): void {
  hinweis()?.classList.remove("weg");
}
