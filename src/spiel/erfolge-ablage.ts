/**
 * WO DER SPIELFORTSCHRITT LIEGT: im Browser des Spielers, sonst nirgends
 * (ADR 0034), und dort im Namensraum des Profils, das gerade spielt
 * (ADR 0047, spiel/profil-ablage.ts). Kein Konto, kein Netz. Im privaten
 * Fenster oder bei vollem Speicher gilt er bis zum Neuladen - das Spiel
 * laeuft trotzdem.
 */
import { eintragen, keine, lesen, type Erfolg, type Erfolge } from "../logik/erfolge.js";
import { beiWechsel, teilLesen, teilLoeschen, teilSchreiben } from "./profil-ablage.js";

const TEIL = "erfolge";

let stand: Erfolge | null = null;
/** Hat eine neuere Fassung des Spiels hier geschrieben, wird nichts ueberschrieben. */
let nurLesen = false;
beiWechsel(() => { stand = null; nurLesen = false; });

export function erfolge(): Erfolge {
  if (!stand) {
    const gelesen = lesen(teilLesen(TEIL));
    nurLesen = gelesen === null;
    stand = gelesen ?? keine();
  }
  return stand;
}

export function erfolgMerken(level: string, erfolg: Erfolg): void {
  stand = eintragen(erfolge(), level, erfolg);
  if (!nurLesen) teilSchreiben(TEIL, JSON.stringify(stand));
}

/**
 * "Neues Spiel": alles von vorn - fuer dieses Profil. Die einzige Stelle, die
 * den Fortschritt loescht. Eine neuere Fassung bleibt auch hier unberuehrt
 * (ADR 0034) - dann beginnt nur diese Sitzung von vorn.
 */
export function erfolgeLoeschen(): void {
  erfolge();
  stand = keine();
  if (!nurLesen) teilLoeschen(TEIL);
}
