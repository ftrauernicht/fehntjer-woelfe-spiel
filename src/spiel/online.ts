/**
 * DER SCHALTER "ONLINE" (ADR 0066) - einer fuer alles, was das Spiel ins Netz
 * bringt: Weiterspielen auf anderen Geraeten (ADR 0052), Online zu zweit
 * (ADR 0058), die Bestenliste (ADR 0060). Dazu oeffnet er den Fanshop.
 *
 * Was davon es gibt, entscheidet der Bau (VITE_ABGLEICH_DIENST,
 * VITE_TREFF_DIENST, VITE_BESTENLISTE). Kennt der Bau nichts davon, gibt es
 * auch den Schalter nicht - und der Fanshop ist offen, denn niemand koennte
 * ihn aufschliessen.
 *
 * Gemerkt wird der Schalter in den Einstellungen des Geraets (logik/einstellungen.ts).
 */
import { abgleichBald, dienstDa } from "./abgleich-ablage.js";
import { einstellen, einstellungen } from "./einstellungen.js";
import { treffDa } from "./fern-spiel.js";
import { einreichenBald } from "./lauf-ablage.js";
import { statistikVergessen } from "./statistik-ablage.js";

/** Kennt dieser Bau (und dieser Start) etwas, das online geht? Sonst kein Schalter. */
export const onlineGebaut = (): boolean => dienstDa() || treffDa();

/** Ist Online auf diesem Geraet an? */
export const onlineAn = (): boolean => onlineGebaut() && einstellungen().online;

/**
 * Der Fanshop geht mit Online auf (ADR 0066, Punkt 2). In einem Bau ohne
 * Online bleibt er offen: Ein Schloss, das keiner oeffnen kann, waere eine Luege.
 */
export const fanshopOffen = (): boolean => !onlineGebaut() || einstellungen().online;

/** Ein- oder ausschalten. Eingeschaltet geht, was liegen geblieben ist, gleich los. */
export function onlineSchalten(an: boolean): void {
  einstellen({ online: an });
  // Ohne Online zaehlt das Spiel nichts mehr, und was noch nicht gesendet ist, ist weg (ADR 0103).
  if (!an) { statistikVergessen(); return; }
  void abgleichBald();
  void einreichenBald();
}

/**
 * Hinweise auf Online zeigt das Spiel von sich aus hoechstens einmal je
 * Sitzung und Stelle (ADR 0066, Punkt 3). Gibt true, wenn die Stelle in
 * dieser Sitzung noch keinen hatte, und merkt sie sich.
 */
const gezeigt = new Set<string>();
export function hinweisEinmal(stelle: string): boolean {
  if (gezeigt.has(stelle)) return false;
  gezeigt.add(stelle);
  return true;
}
