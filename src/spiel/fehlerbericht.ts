/**
 * FEHLERBERICHTE SENDEN (ADR 0088) - ohne Phaser, geladen mit der Startwache.
 *
 * Die Startwache (start-wache.ts) sieht jeden unbehandelten Fehler. Hier wird
 * daraus hoechstens EIN kurzer Bericht an den Abgleich-Dienst (POST /fehler,
 * dieselbe Adresse wie die Bestenliste: VITE_ABGLEICH_DIENST). Was drinsteht
 * und was nie, steht in logik/fehlerbericht.ts.
 *
 * Gesendet wird nur, wenn alles davon gilt:
 *   - der Bau kennt den Dienst und ist das Spiel (nicht die Pruefseite der
 *     Bestenliste, `vite build --mode pruefen`);
 *   - kein Entwicklungsserver und kein Direktstart mit `?level=` - so starten
 *     die Messwerkzeuge und Bots. `?fehlerberichte=senden` hebt nur diese
 *     beiden Riegel auf, fuer Pruefungen;
 *   - der Schalter "Fehlerberichte" unter "Für Erwachsene" ist an (zuerst an);
 *   - der Browser ist online - nichts wird gemerkt und spaeter nachgeschickt;
 *   - derselbe Fehler ging in diesem Seitenaufruf noch nicht raus;
 *   - heute gingen von diesem Geraet weniger als TAGES_GRENZE raus. Der Zaehler
 *     liegt unter einem eigenen Schluessel, nicht im Profil, und enthaelt nur
 *     Tag und Zahl. Laesst sich nichts merken (Speicher gesperrt), geht nichts raus.
 *
 * Abgeschickt mit fetch und keepalive (kommt auch an, wenn die Seite gleich
 * danach neu laedt), ohne Cookies, ohne Referrer und als text/plain: Dann
 * braucht der fremde Host keine Vorabfrage. Scheitert das Senden, merkt das
 * niemand - ein Fehlerbericht darf nie selbst ein Fehler werden.
 */
import {
  BERICHT_VERSION, browserAus, stapelLesen, tagVon, textSaeubern, zaehlerLesen, zaehlerWeiter,
  type Art, type Bericht, type Modus,
} from "../logik/fehlerbericht.js";
import { INDEX_SCHLUESSEL } from "../logik/profile.js";
import { einstellungen } from "./einstellungen.js";
import { betreiberNameRoh, fremdeNamenRoh } from "./betreiber-ablage.js";

const DIENST = (import.meta.env.VITE_ABGLEICH_DIENST ?? "").trim().replace(/\/+$/, "");
/** Nur Tag und Zahl, kein Bezug zu einem Profil. */
export const ZAEHLER_SCHLUESSEL = "fehntjer-woelfe:fehlerberichte";

/** Gibt es Fehlerberichte in diesem Bau? Dann auch den Schalter unter "Für Erwachsene". */
export const fehlerberichteGebaut = (): boolean => DIENST !== "" && import.meta.env.MODE !== "pruefen";

const gesendet = new Set<string>();
let level: string | null = null;
let modus: Modus | null = null;

/** Welches Level laeuft und wie (szene-probe.ts); null, sobald es keins mehr ist. */
export function spielMerken(name: string | null, wie: Modus | null): void { level = name; modus = name ? wie : null; }

function riegelOffen(): boolean {
  if (!fehlerberichteGebaut()) return false;
  const adresse = new URLSearchParams(location.search);
  const pruefung = adresse.get("fehlerberichte") === "senden";
  if ((import.meta.env.DEV || adresse.has("level")) && !pruefung) return false;
  return einstellungen().fehlerberichte && navigator.onLine !== false;
}

/**
 * Die Namen der Profile auf diesem Geraet: Sie werden aus dem Text entfernt, falls eine Meldung einen zitiert.
 * Dazu Namen vom Betreiber (ADR 0096), falls einer vergeben ist, auch die, die ein anderes Geraet im Treff geschickt hat.
 */
function profilNamen(): string[] {
  try {
    const p = JSON.parse(localStorage.getItem(INDEX_SCHLUESSEL) ?? "null") as { liste?: Array<{ id?: unknown; name?: unknown; zahl?: unknown }> } | null;
    return (p?.liste ?? []).flatMap((e) => [
      ...(typeof e.name === "string" ? [`${e.name} ${String(e.zahl ?? "")}`.trim(), e.name] : []),
      ...(typeof e.id === "string" ? [betreiberNameRoh(e.id)].filter((n): n is string => !!n) : []),
    ]).concat(fremdeNamenRoh());
  } catch { return []; }
}

/** Zaehlt einen Bericht fuer heute. false: Grenze erreicht oder kein Speicher. */
function heuteNochEiner(): boolean {
  try {
    const weiter = zaehlerWeiter(zaehlerLesen(localStorage.getItem(ZAEHLER_SCHLUESSEL), tagVon(new Date())));
    if (!weiter) return false;
    localStorage.setItem(ZAEHLER_SCHLUESSEL, JSON.stringify(weiter));
    return true;
  } catch { return false; }
}

export interface Fund {
  art: Art;
  text: string;
  stelle?: string;
  stapel?: string | null;
  szene: string;
  zustand: string;
  zeichner: { zeichner: string; textur: number | null };
}

/** Der Bericht, wie er rausginge - auch fuer die Pruefung (werkzeug/fehlerbericht-pruefen.mjs). */
export function berichtBauen(f: Fund): Bericht {
  const b = browserAus(navigator.userAgent);
  const speicher = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return {
    v: BERICHT_VERSION, art: f.art, text: textSaeubern(f.text, profilNamen()), stelle: f.stelle ?? "",
    stapel: stapelLesen(f.stapel), szene: f.szene, zustand: f.zustand, level, modus,
    stand: __SPIEL_STAND__, bau: __SPIEL_BAU__, zeichner: f.zeichner.zeichner, textur: f.zeichner.textur,
    speicher: typeof speicher === "number" ? speicher : null, browser: b.browser, version: b.version, webview: b.webview,
  };
}

/** Meldet einen Fund, wenn alle Riegel offen sind. Wirft nie. */
export function fehlerMelden(f: Fund): void {
  try {
    if (!riegelOffen()) return;
    const bericht = berichtBauen(f);
    const kennung = `${bericht.art}|${bericht.text}|${bericht.stelle}`;
    if (gesendet.has(kennung)) return;
    gesendet.add(kennung);
    if (!heuteNochEiner()) return;
    const ziel = `${DIENST}/fehler`, koerper = JSON.stringify(bericht);
    try {
      void fetch(ziel, {
        method: "POST", body: koerper, keepalive: true, mode: "no-cors",
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      }).catch(() => { /* still */ });
    } catch {
      // Ein alter Browser ohne keepalive: der Beacon (schickt ebenfalls text/plain).
      navigator.sendBeacon?.(ziel, koerper);
    }
  } catch { /* still */ }
}
