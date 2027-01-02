/**
 * DIE SPENDENWEGE (ADR 0003, 0065, 0070) - welche Karten die Seite "Spenden" zeigt.
 *
 * Zwei Wege, getrennt beschriftet (ADR 0003), dazu der Quellcode. Gezeigt wird
 * nur, was ein echtes Ziel hat: Eine Karte "kommt bald" sah fuer Eltern nach
 * einem unfertigen Spiel aus. Die Adressen kommen beim Bauen aus
 * VITE_SPENDE_ENTWICKLUNG und VITE_SPENDE_VEREIN; erfunden wird keine.
 *
 * Gibt es keinen der beiden Spendenwege, gibt es auch den Knopf "Spenden" nicht
 * (`spendenDa`). Der Quellcode allein ist kein Grund fuer eine Seite namens
 * "Spenden" - er steht dann im Impressum.
 */

export const QUELLCODE = "https://github.com/ftrauernicht/fehntjer-woelfe-spiel";

export type SpendenId = "entwicklung" | "verein" | "quellcode";
export interface SpendenWeg { readonly id: SpendenId; readonly titel: string; readonly text: string; readonly adresse: string }

const WEGE: ReadonlyArray<Omit<SpendenWeg, "adresse">> = [
  // Wohin der Knopf fuehrt, steht dabei (Datenschutzpruefung 02.01.2027): Eltern wollen es vorher wissen.
  { id: "entwicklung", titel: "Für die Entwicklung", text: "Geht privat an den Macher dieses Spiels, nicht an den Verein. Öffnet PayPal." },
  { id: "verein", titel: "Für den SV Großefehn", text: "Geht an den Förderverein des SV Großefehn, der auch die Jugend unterstützt." },
  { id: "quellcode", titel: "Quellcode auf GitHub", text: "Wie das Spiel gebaut ist." },
];

/** Nur eine vollstaendige https-Adresse zaehlt; alles andere heisst "nicht eingerichtet". */
export function adresseOk(a: string | undefined): a is string {
  if (!a?.trim()) return false;
  try { const u = new URL(a.trim()); return u.protocol === "https:" && u.hostname.includes("."); }
  catch { return false; }
}

/** Die Karten in fester Reihenfolge: nur Wege mit Adresse, der Quellcode nur neben einem Spendenweg. */
export function spendenWege(adressen: { entwicklung?: string; verein?: string }): SpendenWeg[] {
  const ziel: Record<SpendenId, string | undefined> = { entwicklung: adressen.entwicklung, verein: adressen.verein, quellcode: QUELLCODE };
  const mitZiel = WEGE.flatMap((w) => (adresseOk(ziel[w.id]) ? [{ ...w, adresse: ziel[w.id]!.trim() }] : []));
  return mitZiel.some((w) => w.id !== "quellcode") ? mitZiel : [];
}

/** Gibt es ueberhaupt einen Spendenweg? Sonst kein Knopf "Spenden". */
export const spendenDa = (wege: readonly SpendenWeg[]): boolean => wege.some((w) => w.id !== "quellcode");
