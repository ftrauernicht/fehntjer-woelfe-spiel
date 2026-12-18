/**
 * PRUEFSUMME DER LEVELDATEN - damit ein gespeicherter Weg weiss, fuer
 * welches Level er galt.
 *
 * Ein Mitschnitt und ein Archiv des Lerners sind nur fuer genau die
 * Leveldaten wahr, unter denen sie entstanden. Wird ein Tritt verschoben,
 * fuehrt dieselbe Eingabefolge woanders hin - und ohne Pruefsumme fiele
 * das erst auf, wenn jemand sich ueber das Ergebnis wundert.
 *
 * Die Funktion importiert NICHTS: Sie bekommt den Modulnamensraum der
 * Leveldatei uebergeben (`import * as L from ".../level-probe"`). So rechnet
 * der Browser und Node (der Lerner) mit demselben Code dieselbe Zahl, ohne
 * dass Node einen Importpfad mit `.ts`-Endung braucht, den `tsc` hier nicht
 * zulaesst.
 *
 * Verfahren: FNV-1a, 32 Bit, ueber `name=JSON` je exportierter Tabelle in
 * fester Namensreihenfolge. Kein Schutz gegen Absicht, nur gegen Versehen.
 */
export function levelPruefsumme(daten: Readonly<Record<string, unknown>>): string {
  const teile: string[] = [];
  for (const name of Object.keys(daten).sort()) {
    const wert = daten[name];
    // Funktionen sind keine Leveldaten - eine Hilfsfunktion, die jemand
    // spaeter in die Datei legt, soll die Summe nicht veraendern.
    if (typeof wert === "function" || wert === undefined) continue;
    teile.push(`${name}=${JSON.stringify(wert)}`);
  }
  let h = 0x811c9dc5;
  const t = teile.join("\n");
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
