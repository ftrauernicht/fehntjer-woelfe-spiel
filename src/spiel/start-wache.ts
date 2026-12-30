/**
 * DIE STARTWACHE - kein stummes Haengen mehr bei "100 %" (ADR 0056, Nachtrag 30.12.2026).
 *
 * Die Ladeanzeige (ladeanzeige.ts) verschwindet erst, wenn die Szene, fuer die
 * sie geladen hat, fertig aufgebaut ist. Wirft deren create(), bleibt sie
 * einfach stehen: "100 %", kein Knopf, kein Hinweis. So war es am 30.12.2026
 * auf einem aelteren Android-Tablet - und niemand konnte ablesen, warum.
 *
 * Darum hier, ohne Phaser und vor jedem anderen Modul geladen (erster Import
 * in haupt.ts):
 *
 *   - Ein ungefangener Fehler aus dem eigenen Code (geworfen dort oder durch
 *     ihn hindurch, siehe Stapel), solange das Spiel laedt (data-spiel="laedt"),
 *     zeigt sofort den Fehlerzustand der Ladeanzeige. Phaser ruft create() aus
 *     dem Ladeereignis heraus; ein Fehler dort landet hier (nachgestellt in
 *     werkzeug/app-pruefen.mjs, Teil 5).
 *   - Abgelehnte Promises werden nur gemerkt: Im Hintergrund darf etwas
 *     scheitern (Abgleich, Service Worker), ohne dass das Spiel kaputt ist.
 *     Sie stehen im Code, falls die Zeitgrenze greift.
 *   - Kommt die Szene trotzdem (CREATE), geht der Hinweis wieder: Dann war der
 *     Fehler nicht der, an dem der Start hing.
 *   - Die Zeitgrenzen setzt ladeanzeige.ts: Steht der Balken auf 100 % und die
 *     Szene kommt nicht, oder kommt lange gar kein Byte mehr.
 *
 * Unter dem Knopf steht dann klein ein Fehlercode fuer Eltern und Betreiber:
 * die erste Zeile der Meldung, Datei und Stelle im gebauten Code, welche
 * Szene, Zeichenweg (WebGL oder Canvas) mit groesster Texturkante,
 * Arbeitsspeicher, Browser-Hauptversion und der Stand des Baus. Nichts davon
 * ist persoenlich: keine Adressen, keine Pfade, keine Namen.
 *
 * "Noch mal versuchen" nach einem solchen Fehler wirft - nur online - die
 * gemerkten Spieldateien des Service Workers weg und meldet ihn ab: Der
 * naechste Start holt alles frisch vom Server. Profile und Spielstand liegen
 * im localStorage und werden nie angefasst.
 *
 * Jeden unbehandelten Fehler aus dem eigenen Code meldet sie ausserdem einmal
 * an den Dienst (ADR 0088, fehlerbericht.ts) - nicht nur beim Start, auch
 * mitten im Spiel, dazu abgelehnte Promises mit eigener Stelle, einen
 * WebGL-Kontext, der nicht zurueckkommt, und die Zeitgrenzen der Ladeanzeige.
 * Fehler fremder Skripte (Erweiterungen) bleiben auf dem Geraet.
 */
import { fehlerMelden, type Fund } from "./fehlerbericht.js";

type Fehlerart = "fehler" | "zeit";

let aktiv: Fehlerart | null = null;
let szene = "start";
let zuletzt: string | null = null;
const merker: string[] = [];

const kasten = (): HTMLElement | null => document.getElementById("laden");
const laedt = (): boolean => document.documentElement.dataset["spiel"] === "laedt";

/** Ohne Adressen und Pfade, eine Zeile, kurz. */
export function kuerzen(text: string, laenge = 110): string {
  const zeile = String(text).split(/\r?\n/)[0]!
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, "…")
    .replace(/(?:[A-Za-z]:)?(?:[\\/][^\s\\/]+){2,}/g, "…")
    .replace(/\s+/g, " ").trim();
  return zeile.length > laenge ? `${zeile.slice(0, laenge - 1)}…` : zeile;
}

/** Die erste Stelle des Stapels in einer eigenen Datei, oder null. */
function eigeneStelle(stapel: string | undefined): string | null {
  for (const z of (stapel ?? "").split("\n")) {
    const m = /(\S+?):(\d+):(\d+)\)?\s*$/.exec(z);
    if (m && m[1]!.includes(location.origin)) return stelle(m[1], Number(m[2]), Number(m[3]));
  }
  return null;
}

/** Datei und Stelle im gebauten Code: "index-Ab12.js:1:84213" - damit laesst sich die Stelle finden. */
function stelle(datei: string | undefined, zeile: number | undefined, spalte: number | undefined): string {
  if (!datei) return "";
  const name = datei.split(/[?#]/)[0]!.split("/").pop() ?? "";
  return name ? `${name}:${zeile ?? 0}:${spalte ?? 0}` : "";
}

/** Womit gezeichnet wird: das Canvas des Spiels hat genau einen Kontext, getContext gibt ihn zurueck. */
function zeichner(): { zeichner: string; textur: number | null; verloren: boolean } {
  const c = document.querySelector<HTMLCanvasElement>("#spiel canvas");
  if (!c) return { zeichner: "kein Canvas", textur: null, verloren: false };
  try {
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (gl) {
      const verloren = gl.isContextLost();
      return { zeichner: `WebGL${gl instanceof WebGLRenderingContext ? "1" : "2"}`, textur: verloren ? null : Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)), verloren };
    }
    if (c.getContext("2d")) return { zeichner: "Canvas", textur: null, verloren: false };
  } catch { /* weiter */ }
  return { zeichner: "?", textur: null, verloren: false };
}

function zeichenweg(): string {
  const z = zeichner();
  return z.zeichner.startsWith("WebGL") ? `${z.zeichner} ${z.verloren ? "verloren" : z.textur}` : z.zeichner;
}

/**
 * Einen Fund an den Dienst melden (fehlerbericht.ts entscheidet, ob er rausgeht).
 * Szene ist die, die zuletzt geladen hat; Zustand, wo das Spiel steht (data-spiel).
 */
export function melden(art: Fund["art"], was: string, wo = "", stapel: string | null = null): void {
  fehlerMelden({ art, text: was, stelle: wo, stapel, szene, zustand: document.documentElement.dataset["spiel"] ?? "start", zeichner: zeichner() });
}

function browser(): string {
  const ua = navigator.userAgent;
  const m = /(?:Chrome|CriOS)\/(\d+)/.exec(ua) ?? /Firefox\/(\d+)/.exec(ua) ?? /Version\/(\d+)[\d.]* .*Safari/.exec(ua);
  const name = /Chrome|CriOS/.test(ua) ? "Chrome" : /Firefox/.test(ua) ? "Firefox" : /Safari/.test(ua) ? "Safari" : "Browser";
  return `${name} ${m?.[1] ?? "?"}${/; wv\)/.test(ua) ? " wv" : ""}`;
}

/** Die Zeile unter dem Knopf. Auch fuer die Pruefwerkzeuge: data-startfehler an <html>. */
export function fehlercode(was: string): string {
  const speicher = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return [kuerzen(was), szene, zeichenweg(), speicher ? `${speicher} GB` : "", browser(),
    `Stand ${__SPIEL_STAND__}`, ...merker.filter((m) => m !== was)].filter(Boolean).join(" · ");
}

/** Den Fehlerzustand zeigen: Text, Knopf, darunter der Code. */
export function startFehler(art: Fehlerart, was: string): void {
  const k = kasten();
  // Ein Fehler ersetzt keinen frueheren; ebenso bleibt ein Ladefehler (Netz), der schon seinen eigenen Text hat.
  if (!k || aktiv === "fehler" || (aktiv === null && k.classList.contains("fehler"))) return;
  aktiv = art;
  const code = fehlercode(was);
  document.documentElement.dataset["startfehler"] = code;
  k.querySelector("[data-fehlertext]")!.textContent = "Das Spiel ist hängen geblieben.";
  k.querySelector("[data-fehlercode]")!.textContent = code;
  k.classList.remove("weg");
  k.setAttribute("aria-hidden", "false");
  k.classList.add("fehler", "startfehler");
}

/** Kam die Szene doch noch: alles gut, der Hinweis geht wieder - nach einer Zeitgrenze wie nach einem Fehler nebenher. */
export function szeneDa(): void {
  if (!aktiv) return;
  aktiv = null;
  delete document.documentElement.dataset["startfehler"];
  kasten()?.classList.remove("fehler", "startfehler");
}

/** Welche Szene gerade laedt (fuer den Code). */
export function szeneLaedt(name: string): void { szene = name; }
/** Etwas, das im Code mitstehen soll. */
export function merken(was: string): void { if (!merker.includes(was)) merker.push(was); }

/** So lange darf der Browser brauchen, einen verlorenen WebGL-Kontext zurueckzugeben. */
const KONTEXT_FRIST_MS = 3000;

/**
 * DER WEBGL-KONTEXT GEHT VERLOREN (wenig Grafikspeicher, etwa 2 GB und ein
 * kleiner Grafikchip): Das Bild bleibt stehen oder wird schwarz, ohne dass
 * irgendetwas wirft. Kommt er nicht binnen KONTEXT_FRIST_MS zurueck, zeigt die
 * Ladeanzeige den Fehlerzustand - auch mitten im Spiel, denn weiter geht es
 * dann ohnehin nicht. Kommt er zurueck, geht der Hinweis wieder.
 */
export function kontextBewachen(canvas: HTMLCanvasElement): void {
  let uhr: ReturnType<typeof setTimeout> | undefined;
  canvas.addEventListener("webglcontextlost", () => {
    merken("WebGL-Kontext verloren");
    clearTimeout(uhr);
    uhr = setTimeout(() => {
      melden("webgl", "WebGL-Kontext verloren");
      startFehler("fehler", "WebGL-Kontext verloren");
    }, KONTEXT_FRIST_MS);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    clearTimeout(uhr);
    merken("WebGL-Kontext zurueck");
    szeneDa();
  });
}
/** Die letzte Meldung, die nicht sofort zum Fehler wurde (abgelehnte Promise) - fuer die Zeitgrenze. */
export const letzteMeldung = (): string | null => zuletzt;

addEventListener("error", (e: ErrorEvent) => {
  const was = e.error instanceof Error ? `${e.error.name}: ${e.error.message}` : e.message || "Fehler";
  // Eigen ist, was im eigenen Code geworfen wurde oder durch ihn hindurch lief (Stapel): Wirft eine
  // Browserfunktion, die das Spiel aufruft, steht im Stapel zuerst sie, dann das Spiel.
  const ausStapel = e.error instanceof Error ? eigeneStelle(e.error.stack) : null;
  const eigen = !!ausStapel || (!!e.filename && e.filename.startsWith(location.origin));
  const wo = ausStapel ?? stelle(e.filename, e.lineno, e.colno);
  // Sonst (eine Erweiterung, ein Skript des Browsers): nur merken.
  // Harmlos und haeufig: Der Browser meldet eine ResizeObserver-Schleife als Fehler.
  if (/ResizeObserver loop/.test(was)) return;
  zuletzt = wo ? `${was} @${wo}` : was;
  if (eigen) melden("fehler", was, wo, e.error instanceof Error ? e.error.stack ?? null : null);
  if (eigen && laedt()) startFehler("fehler", zuletzt);
});

addEventListener("unhandledrejection", (e: PromiseRejectionEvent) => {
  const g = e.reason as unknown;
  const wo = g instanceof Error ? eigeneStelle(g.stack) : null;
  const was = g instanceof Error ? `${g.name}: ${g.message}` : `Abgelehnt: ${String(g)}`;
  zuletzt = wo ? `${was} @${wo}` : was;
  // Gemeldet wird nur, was eine eigene Stelle hat: Ohne sie ist nicht zu sagen, wessen Promise es war.
  if (wo && g instanceof Error) melden("abgelehnt", was, wo, g.stack ?? null);
});

// Der Knopf: nach einem Startfehler die Dateien des Service Workers verwerfen, sonst nur neu laden.
document.querySelector("#laden [data-neu]")?.addEventListener("click", () => { void neuStarten(); });

async function neuStarten(): Promise<void> {
  if (aktiv && navigator.onLine) {
    try {
      for (const n of await caches.keys()) if (n.startsWith("fw-")) await caches.delete(n);
      await (await navigator.serviceWorker?.getRegistration())?.unregister();
    } catch { /* ohne Zwischenspeicher oder Service Worker: einfach neu laden */ }
  }
  location.reload();
}
