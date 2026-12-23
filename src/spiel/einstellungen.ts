/**
 * WO DIE EINSTELLUNGEN LIEGEN: ein Schluessel im Browser, sonst nirgends
 * (ADR 0043, Regel 2). Die Regel steht in logik/einstellungen.ts.
 *
 * Jede Stelle im Spiel, die eine Einstellung braucht oder aendert, geht durch
 * dieses Modul - das Einstellungsmenue genauso wie Taste H. Ausgenommen sind
 * nur die Merker des Entwicklungsbaus (Einblendung ^, Debug-Menue F2).
 */
import { aendern, lesen, VOR, type Aenderung, type Einstellungen } from "../logik/einstellungen.js";

const SCHLUESSEL = "fehntjer-woelfe:einstellungen";
/** Hier lag die Landschaft, bevor es dieses Modul gab. Nur noch gelesen. */
const ALT_LANDSCHAFT = "fehntjer-woelfe:hintergrund";

let stand: Einstellungen | null = null;
/** Hat eine neuere Fassung des Spiels hier geschrieben, wird nichts ueberschrieben. */
let nurLesen = false;

const holen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };

export function einstellungen(): Einstellungen {
  if (!stand) {
    const gelesen = lesen(holen(SCHLUESSEL), { landschaft: holen(ALT_LANDSCHAFT) });
    nurLesen = gelesen === null;
    stand = gelesen ?? VOR;
  }
  return stand;
}

/** Aendert und merkt. Im privaten Fenster gilt es bis zum Neuladen. */
export function einstellen(neu: Aenderung): Einstellungen {
  stand = aendern(einstellungen(), neu);
  if (!nurLesen) try { localStorage.setItem(SCHLUESSEL, JSON.stringify(stand)); } catch { /* gesperrt */ }
  return stand;
}
