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
 *
 * EINWILLIGUNG (ADR 0109): Die Seite zum Einschalten ist die Einwilligung der Eltern. Eingeschaltet
 * wird nur von dort; das Geraet merkt sich dabei Zeitpunkt und Fassung (spiel/einwilligung.ts).
 * Gilt keine Einwilligung in der Fassung dieses Baus - altes Geraet von vor der Einwilligung, oder
 * die Fassung ist gestiegen -, RUHT Online: Der Schalter bleibt gemerkt, aber nichts geht hinaus,
 * bis ein Erwachsener die Seite bestaetigt oder ausschaltet (`onlineRuht`).
 */
import { abgleichBald, dienstDa, loeschenNachholen, onlineKopienLoeschen } from "./abgleich-ablage.js";
import { einstellen, einstellungen } from "./einstellungen.js";
import { einwilligungGiltHier, einwilligungMerken } from "./einwilligung.js";
import { treffDa } from "./fern-spiel.js";
import { einreichenBald } from "./lauf-ablage.js";
import { statistikVergessen } from "./statistik-ablage.js";

/** Kennt dieser Bau (und dieser Start) etwas, das online geht? Sonst kein Schalter. */
export const onlineGebaut = (): boolean => dienstDa() || treffDa();

/** Ist Online auf diesem Geraet an - eingeschaltet UND mit geltender Einwilligung (ADR 0109)? */
export const onlineAn = (): boolean => onlineGebaut() && einstellungen().online && einwilligungGiltHier();

/**
 * Eingeschaltet, aber ohne geltende Einwilligung: Online ruht (ADR 0109). Dann fragt das Menue beim
 * Start einmal nach einem Erwachsenen; bestaetigt keiner, bleibt es so - wie aus.
 */
export const onlineRuht = (): boolean => onlineGebaut() && einstellungen().online && !einwilligungGiltHier();

/**
 * Der Fanshop geht mit Online auf (ADR 0066, Punkt 2). In einem Bau ohne
 * Online bleibt er offen: Ein Schloss, das keiner oeffnen kann, waere eine Luege.
 */
export const fanshopOffen = (): boolean => !onlineGebaut() || onlineAn();

/**
 * Ein- oder ausschalten. Eingeschaltet wird nur von der Seite "Online einschalten?" aus, die die
 * Einwilligung ist: Dabei merkt sich das Geraet Zeitpunkt und Fassung. Eingeschaltet geht, was liegen
 * geblieben ist, gleich los - zuerst anstehende Loeschauftraege, dann der Abgleich.
 */
export function onlineSchalten(an: boolean): void {
  if (an) einwilligungMerken();
  einstellen({ online: an });
  // Ohne Online zaehlt das Spiel nichts mehr, und was noch nicht gesendet ist, ist weg (ADR 0103).
  if (!an) { statistikVergessen(); return; }
  void loeschenNachholen().then(() => abgleichBald());
  void einreichenBald();
}

/**
 * "Ausschalten und online loeschen" (ADR 0109): aus, und jedes verbundene Profil dieses Geraets wird
 * beim Dienst geloescht - ueber die Warteschlange, also auch ohne Netz sicher. Auf dem Geraet bleibt
 * alles. Gibt zurueck, wie viele Profile es waren.
 */
export function onlineAusUndLoeschen(): number {
  onlineSchalten(false);
  return onlineKopienLoeschen();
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
