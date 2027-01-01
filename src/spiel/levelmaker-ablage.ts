/**
 * WAS DER LEVELMAKER SICH MERKT (ADR 0094, Stufe 2) - und ob es ihn schon gibt.
 *
 *   sichtbar     Die Kachel ist fuer alle da (ADR 0104). `?levelmaker=aus` in der
 *                Adresse blendet sie auf diesem Geraet aus (Notausschalter, das
 *                Geraet merkt es sich), `?levelmaker` holt sie zurueck. Im
 *                Entwicklungsserver genauso, damit die Pruefung den Schalter sieht.
 *   frei         Je Profil im Teil "levelmaker": einmal alle Level der Saison
 *                geschafft, dann bleibt er offen - auch wenn neue Level kommen.
 *                Das Teil geht mit dem Profil auf andere Geraete (Abgleich).
 *   eltern       Eltern schalten ihn hinter der Elternschranke frueher frei,
 *                fuer alle Profile auf diesem Geraet.
 *   Entwuerfe    stehen in spiel/levelmaker-entwuerfe.ts - das Modul kommt erst
 *                mit dem Levelmaker. Hier nur, ob es ueberhaupt welche gibt.
 *
 * Dieses Modul ist klein und ohne den Levelmaker: Das Hauptmenue braucht es fuer
 * seine Kachel, und der Levelmaker selbst wird erst beim Oeffnen geladen.
 */
import { LEVEL_LISTE } from "../logik/level-liste.js";
import { freischaltung, type Freischaltung } from "../logik/levelmaker-frei.js";
import { einstellungen } from "./einstellungen.js";
import { geschafft } from "./erfolge-ablage.js";
import { betreiber } from "./betreiber-ablage.js";
import { levelmakerFrei } from "../logik/betreiber.js";
import { onlineGebaut } from "./online.js";
import { ENTWURF_SCHLUESSEL, gespeichert, teilLesen, teilSchreiben } from "./profil-ablage.js";

const AUS = "fehntjer-woelfe:levelmaker-aus";
/** Bis ADR 0104 merkte sich hier das Geraet `?levelmaker`. Ohne Bedeutung, beim Start weggeraeumt. */
const ALT_SICHTBAR = "fehntjer-woelfe:levelmaker-sichtbar";
const ELTERN = "fehntjer-woelfe:levelmaker-eltern";
/**
 * Nicht unter "profil:" - die Entwuerfe sind kein Teil des Profilstands und gehen nicht in den Abgleich.
 * Der Schluessel steht in profil-ablage.ts, denn beim Loeschen eines Profils gehen seine Entwuerfe mit.
 */
export { ENTWURF_SCHLUESSEL };
const TEIL = "levelmaker";

export const holen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
export const setzen = (k: string, v: string): boolean => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
export const weg = (k: string): void => { try { localStorage.removeItem(k); } catch { /* gesperrt */ } };

// --- Sichtbar ------------------------------------------------------------------------

/** Liest den Notausschalter `?levelmaker=aus` (oder `?levelmaker` zurueck) aus der Adresse und merkt ihn (haupt.ts, einmal beim Start). */
export function sichtbarAusAdresse(adresse: URLSearchParams): void {
  weg(ALT_SICHTBAR);
  if (!adresse.has("levelmaker")) return;
  if (adresse.get("levelmaker") === "aus") setzen(AUS, "1"); else weg(AUS);
}

export const levelmakerSichtbar = (): boolean => holen(AUS) !== "1";

// --- Frei ------------------------------------------------------------------------------

export const elternFrei = (): boolean => holen(ELTERN) === "1";
export function elternFreigeben(an: boolean): void { if (an) setzen(ELTERN, "1"); else weg(ELTERN); }

function gemerkt(): boolean {
  const t = teilLesen(TEIL);
  if (!t) return false;
  try { return (JSON.parse(t) as { frei?: unknown }).frei === true; } catch { return false; }
}

/** Frei oder nicht, und wie viele Level noch fehlen. Wer eben frei geworden ist, bleibt es. */
export function levelmakerStand(): Freischaltung {
  const namen = Object.keys(geschafft().level), liste = LEVEL_LISTE.map((l) => l.name);
  const alleGeschafft = freischaltung(namen, liste, false, false).frei, schon = gemerkt();
  // Nur ein gespeichertes Profil merkt es sich; das vorlaeufige der Ersteinrichtung schreibt nichts.
  if (alleGeschafft && !schon && gespeichert()) teilSchreiben(TEIL, JSON.stringify({ frei: true }));
  // Auch der Betreiber kann ihn freischalten (ADR 0096); das merkt sich das Geraet nicht, es gilt, solange er es tut.
  return freischaltung(namen, liste, schon || alleGeschafft || levelmakerFrei(betreiber()), elternFrei());
}

/**
 * Neue Entwuerfe nur mit Online (ADR 0066): Was im Levelmaker entsteht, soll spaeter
 * in den Markt. In einem Bau ohne Online bleibt er offen - ein Schloss, das keiner
 * oeffnen kann, waere eine Luege (wie beim Fanshop, spiel/online.ts).
 */
export const levelmakerOnline = (): boolean => !(import.meta.env.DEV && pruefOnline !== null ? pruefOnline : onlineGebaut())
  || einstellungen().online;

/**
 * Nur im Entwicklungsbau: so tun, als haette der Bau Online (werkzeug/levelmaker-pruefen.mjs
 * prueft damit die graue Kachel, ohne einen zweiten Vite mit Dienst zu starten).
 */
let pruefOnline: boolean | null = null;
if (import.meta.env.DEV)
  (globalThis as unknown as { levelmakerHaken: object }).levelmakerHaken = { onlineGebaut: (an: boolean | null) => { pruefOnline = an; } };

/** Gibt es auf dem Geraet ueberhaupt Entwuerfe (auch kaputte, auch anderer Profile)? Ohne sie zu lesen. */
export function entwuerfeDa(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)?.startsWith(ENTWURF_SCHLUESSEL)) return true;
  } catch { /* gesperrt */ }
  return false;
}
