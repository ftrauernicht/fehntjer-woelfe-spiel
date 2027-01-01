/**
 * DAS SPIEL ALS APP (ADR 0079): Service Worker, Installation, "laeuft als App?".
 *
 * Einmal beim Start (haupt.ts, `appVorbereiten`), vor allem anderen:
 *
 *   - Den Service Worker (sw.js, gebaut von werkzeug/app-vite.mjs) meldet das
 *     Spiel nur im gebauten Spiel an, und erst, wenn die Seite geladen ist: Er
 *     holt alle Dateien vorab und soll dem Menue dabei nicht die Leitung nehmen.
 *     Im Entwicklungsserver gibt es keinen - dort wuerde er alte Staende festhalten.
 *   - Chrome, Edge und Samsung Internet melden mit `beforeinstallprompt`, dass sie
 *     das Spiel installieren koennen. Das Spiel faengt die Meldung ab (kein
 *     Hinweisband des Browsers) und loest sie mit seinem eigenen Knopf aus.
 *   - Ob das Spiel als App laeuft, steht beim Start fest (logik/app.ts). Spaeter
 *     waere es nicht mehr sicher zu erkennen: Nach dem ersten Tippen ist auch die
 *     Webseite im Vollbild.
 *
 * Das Angebot selbst (wann, wie es aussieht) steht in spiel/app-dialog.ts.
 *
 * Dazu, was der Tipp "anderer Browser" braucht (ADR 0084): Kennung und Marken
 * des Browsers, ob es Service Worker gibt und ob die Wartezeit auf die Meldung
 * des Browsers um ist. Nichts davon verlaesst das Geraet.
 */
import { alsAppErkannt, androidErkannt, wegErkennen, type AppWeg } from "../logik/app.js";
import { browserEinschaetzen, WARTEN_MS, type BrowserArt } from "../logik/browser.js";

/** Chromes Ereignis; in der DOM-Typbibliothek steht es (noch) nicht. */
interface InstallAufforderung extends Event {
  prompt(): Promise<unknown>;
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let aufforderung: InstallAufforderung | null = null;
let alsAppGestartet = false;
/** In dieser Sitzung installiert (der Tab bleibt eine Webseite, die App liegt aber schon da). */
let eingerichtet = false;
let offlineBereit = false;
type Probe = { installiert?: boolean; offline?: boolean; weg?: AppWeg; wartenMs?: number; android?: boolean };
let probe: Probe = {};
const hoerer = new Set<() => void>();
const melden = (): void => { for (const h of [...hoerer]) h(); };

/** Bei jeder Aenderung (Installation moeglich, installiert, Service Worker bereit). Gibt die Abmeldung zurueck. */
export function beiAppAenderung(h: () => void): () => void {
  hoerer.add(h);
  return () => { hoerer.delete(h); };
}

function appModus(): boolean {
  if (typeof matchMedia !== "function") return false;
  return ["fullscreen", "standalone", "minimal-ui"].some((m) => matchMedia(`(display-mode: ${m})`).matches);
}

export function appVorbereiten(): void {
  alsAppGestartet = alsAppErkannt({
    appModus: appModus(),
    standalone: (navigator as Navigator & { standalone?: boolean }).standalone,
    vollbild: !!document.fullscreenElement,
  });
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    aufforderung = e as InstallAufforderung;
    melden();
  });
  addEventListener("appinstalled", () => { aufforderung = null; eingerichtet = true; melden(); });
  if (import.meta.env.PROD) swAnmelden();
}

/**
 * Der Service Worker. Kein skipWaiting: Ein neuer Stand wartet, bis keine Seite
 * mit dem alten mehr offen ist, und gilt beim naechsten Start - nie mitten im Spiel.
 * index.html holt er ohnehin zuerst aus dem Netz; online startet so schon der
 * naechste Aufruf mit dem neuen Stand (ADR 0079).
 */
function swAnmelden(): void {
  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  const los = (): void => {
    const schonDa = !!sw.controller;
    sw.register("sw.js", { scope: "./", updateViaCache: "none" })
      // Lief schon einer, fragt das Spiel beim Start nach einem neuen Stand (online; offline scheitert es still).
      .then((reg) => { if (schonDa) void reg.update().catch(() => {}); })
      .catch(() => { /* z. B. privates Fenster oder fremder Rahmen: Das Spiel laeuft wie bisher. */ });
    void sw.ready.then(() => { offlineBereit = true; melden(); });
  };
  if (document.readyState === "complete") setTimeout(los, 2000);
  else addEventListener("load", () => setTimeout(los, 2000), { once: true });
}

/** Laeuft das Spiel als App vom Home-Bildschirm? */
export const alsApp = (): boolean => probe.installiert ?? alsAppGestartet;
/** Liegt das Spiel als App auf dem Geraet - gestartet als App oder eben installiert? */
export const installiert = (): boolean => alsApp() || eingerichtet;
/** Laeuft der Service Worker (die App startet dann auch ohne Internet)? */
export const offlineMoeglich = (): boolean => probe.offline ?? offlineBereit;
/** Der Hauptzeiger ist ein Finger: Tablet oder Handy (wie spiel/eingabeart.ts). */
export const fingerGeraet = (): boolean => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

function eingebettet(): boolean {
  try { return window.top !== window.self; } catch { return true; }
}

export function appWeg(): AppWeg {
  if (probe.weg) return probe.weg;
  return wegErkennen({ ua: navigator.userAgent, beruehrungen: navigator.maxTouchPoints ?? 0, knopf: !!aufforderung, eingebettet: eingebettet() });
}

/** Ein Android-Geraet (logik/app.ts)? Dort gilt der Hinweis zu Google Family Link (ADR 0105). */
export function android(): boolean {
  if (probe.android !== undefined) return probe.android;
  const n = navigator as Navigator & { userAgentData?: { platform?: string } };
  return androidErkannt({ ua: navigator.userAgent, uaPlattform: n.userAgentData?.platform ?? null,
    plattform: navigator.platform ?? "", beruehrungen: navigator.maxTouchPoints ?? 0 });
}

/** Wie gut passt dieser Browser zum Spiel (logik/browser.ts)? */
export function browserArt(): BrowserArt {
  const ua = navigator as Navigator & { userAgentData?: { brands?: readonly { brand: string }[] } };
  const marken = ua.userAgentData ? (ua.userAgentData.brands ?? []).map((b) => b.brand) : null;
  return browserEinschaetzen({ ua: navigator.userAgent, beruehrungen: navigator.maxTouchPoints ?? 0, marken, sicher: isSecureContext });
}
/** Kann der Browser Service Worker (gleich, ob einer laeuft)? */
export const serviceWorkerDa = (): boolean => "serviceWorker" in navigator;
/** Noch so viele ms, bis die Wartezeit auf die Meldung des Browsers um ist; 0: um. */
export const wartezeitRest = (): number => Math.max(0, (probe.wartenMs ?? WARTEN_MS) - performance.now());

/**
 * Die Installation des Browsers ausloesen. Geht nur einmal je Meldung und nur als
 * Antwort auf einen Tipp. "angenommen": Das Symbol liegt (gleich) auf dem Home-Bildschirm.
 */
export async function installieren(): Promise<"angenommen" | "abgelehnt" | "nicht-moeglich"> {
  const a = aufforderung;
  if (!a) return "nicht-moeglich";
  aufforderung = null;
  try {
    await a.prompt();
    const { outcome } = await a.userChoice;
    if (outcome !== "accepted") { melden(); return "abgelehnt"; }
    eingerichtet = true;
    melden();
    return "angenommen";
  } catch {
    melden();
    return "nicht-moeglich";
  }
}

/**
 * Nur im Entwicklungsserver: werkzeug/menue-pruefen.mjs stellt hier ein, wie das
 * Spiel als App, mit laufendem Service Worker, auf einem anderen Weg zur App oder
 * auf Android aussaehe, und wie lange es auf die Meldung des Browsers wartet. Im Bau tut sie nichts.
 */
export function appZurProbe(neu: Probe): void {
  if (!import.meta.env.DEV) return;
  probe = { ...neu };
  melden();
}
