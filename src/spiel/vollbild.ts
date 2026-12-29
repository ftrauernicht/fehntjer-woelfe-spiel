/**
 * Vollbild fuer Handy und Tablet. Der Browser erlaubt es nur als Antwort auf
 * eine Beruehrung oder einen Klick, nie von selbst.
 *
 * - Beim ersten Tippen mit dem Finger geht das Spiel einmal ins Vollbild und
 *   dreht, wo der Browser es kann (Android), ins Querformat. Wer es danach mit der
 *   Zurueck-Geste verlaesst, bleibt draussen; der Knopf im Menue holt es zurueck.
 * - Mit Maus und Tastatur passiert nichts von selbst.
 * - Das iPhone kennt kein Vollbild fuer Webseiten. Dort hilft "Zum Home-
 *   Bildschirm": Die Angaben dafuer stehen in index.html und im Manifest.
 * - Als App vom Home-Bildschirm (ADR 0079) ist das Spiel schon randlos
 *   (Manifest: display fullscreen). Dann gibt es weder das Umschalten beim
 *   ersten Tippen noch den Knopf im Menue; der Dreh-Hinweis bleibt.
 */
import { alsApp } from "./app.js";

type Ausrichtung = ScreenOrientation & { lock?: (art: string) => Promise<void> };

export const vollbildMoeglich = (): boolean => !!document.fullscreenEnabled && !alsApp();
export const imVollbild = (): boolean => !!document.fullscreenElement;

export async function vollbildAn(): Promise<void> {
  if (!vollbildMoeglich() || imVollbild()) return;
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    await (screen.orientation as Ausrichtung | undefined)?.lock?.("landscape");
  } catch { /* abgelehnt oder nicht moeglich: Das Spiel laeuft im Fenster weiter. */ }
}

export function vollbildUmschalten(): void {
  if (imVollbild()) void document.exitFullscreen().catch(() => {});
  else void vollbildAn();
}

/** Einmal je Seitenaufruf: beim ersten Loslassen eines Fingers. */
export function vollbildBeimErstenTippen(): void {
  if (!vollbildMoeglich()) return;
  const tippen = (e: PointerEvent): void => {
    if (e.pointerType !== "touch") return;
    // Ein Tipp im Kasten "Als App?" bleibt dem Kasten: Vollbild verbraucht die Erlaubnis
    // des Tipps, und "Installieren" braucht sie selbst (spiel/app-dialog.ts).
    if (e.target instanceof Element && e.target.closest("#app-dialog")) return;
    removeEventListener("pointerup", tippen, true);
    void vollbildAn();
  };
  addEventListener("pointerup", tippen, true);
}
