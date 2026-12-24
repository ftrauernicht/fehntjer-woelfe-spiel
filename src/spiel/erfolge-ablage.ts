/**
 * WO DER SPIELFORTSCHRITT LIEGT: im Browser des Spielers, sonst nirgends
 * (ADR 0034), und dort im Namensraum des Profils, das gerade spielt
 * (ADR 0047, spiel/profil-ablage.ts). Kein Konto; ins Netz nur, wenn
 * "Weiterspielen" eingeschaltet ist (ADR 0052, spiel/abgleich-ablage.ts). Im privaten
 * Fenster oder bei vollem Speicher gilt er bis zum Neuladen - das Spiel
 * laeuft trotzdem.
 *
 * Geloescht wird hier nichts: "Neues Spiel" gibt es nicht mehr (ADR 0047).
 * Wer von vorn will, legt ein neues Profil an. So waechst der Fortschritt nur
 * und laesst sich spaeter zwischen Geraeten zusammenfuehren.
 */
import { eintragen, keine, lesen, type Erfolg, type Erfolge } from "../logik/erfolge.js";
import { beiWechsel, teilLesen, teilSchreiben } from "./profil-ablage.js";
import { abgleichBald } from "./abgleich-ablage.js";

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
  stand = eintragen(erfolge(), level, erfolg, Date.now());
  if (!nurLesen) teilSchreiben(TEIL, JSON.stringify(stand));
  abgleichBald();   // nur, wenn eingeschaltet und kein ?level= (ADR 0052)
}
