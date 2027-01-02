/**
 * WO DIE EINWILLIGUNG ZU "ONLINE" LIEGT (ADR 0109): ein eigener Schluessel im Browser, fuer das
 * GERAET, nicht im Profil. Er reist nie mit dem Abgleich und wird nie gesendet - er ist nur der
 * Nachweis auf dem Geraet, wann und zu welcher Fassung ein Erwachsener eingeschaltet hat.
 * Die Regel steht in logik/einwilligung.ts.
 */
import { EINWILLIGUNG_FASSUNG, einwilligungGilt, einwilligungLesen, type Einwilligung } from "../logik/einwilligung.js";

export const EINWILLIGUNG_SCHLUESSEL = "fehntjer-woelfe:einwilligung";

/** Was gespeichert ist, oder null. */
export function einwilligung(): Einwilligung | null {
  try { return einwilligungLesen(localStorage.getItem(EINWILLIGUNG_SCHLUESSEL)); } catch { return null; }
}

/** Gilt die gespeicherte Einwilligung fuer die Fassung dieses Baus? */
export const einwilligungDa = (): boolean => einwilligungGilt(einwilligung());

/**
 * Beim Einschalten: jetzt und die Fassung dieses Baus. Im privaten Fenster (Speicher gesperrt)
 * gilt sie bis zum Neuladen - wie die Einstellungen selbst.
 */
let imSpeicher: Einwilligung | null = null;
export function einwilligungMerken(): void {
  const e: Einwilligung = { fassung: EINWILLIGUNG_FASSUNG, zeit: Date.now() };
  imSpeicher = null;
  try { localStorage.setItem(EINWILLIGUNG_SCHLUESSEL, JSON.stringify(e)); } catch { imSpeicher = e; /* gesperrt: dann nur bis zum Neuladen */ }
}

/** Gilt sie - gespeichert oder, bei gesperrtem Speicher, in dieser Sitzung gegeben? */
export const einwilligungGiltHier = (): boolean => einwilligungDa() || einwilligungGilt(imSpeicher);
