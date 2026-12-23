/**
 * WO DER SPIELFORTSCHRITT LIEGT: im Browser des Spielers, sonst nirgends
 * (ADR 0034). Kein Konto, kein Netz. Im privaten Fenster oder bei vollem
 * Speicher gilt er bis zum Neuladen - das Spiel laeuft trotzdem.
 */
import { eintragen, keine, lesen, type Erfolg, type Erfolge } from "../logik/erfolge.js";

const SCHLUESSEL = "fehntjer-woelfe:erfolge";

let stand: Erfolge | null = null;
/** Hat eine neuere Fassung des Spiels hier geschrieben, wird nichts ueberschrieben. */
let nurLesen = false;

export function erfolge(): Erfolge {
  if (!stand) {
    let text: string | null = null;
    try { text = localStorage.getItem(SCHLUESSEL); } catch { /* gesperrt: ohne Gedaechtnis */ }
    const gelesen = lesen(text);
    nurLesen = gelesen === null;
    stand = gelesen ?? keine();
  }
  return stand;
}

export function erfolgMerken(level: string, erfolg: Erfolg): void {
  stand = eintragen(erfolge(), level, erfolg);
  if (nurLesen) return;
  try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch { /* siehe oben */ }
}

/**
 * "Neues Spiel": alles von vorn. Die einzige Stelle, die den Fortschritt
 * loescht. Eine neuere Fassung bleibt auch hier unberuehrt (ADR 0034) - dann
 * beginnt nur diese Sitzung von vorn.
 */
export function erfolgeLoeschen(): void {
  erfolge();
  stand = keine();
  if (nurLesen) return;
  try { localStorage.removeItem(SCHLUESSEL); } catch { /* siehe oben */ }
}
