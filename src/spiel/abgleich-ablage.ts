/**
 * WEITERSPIELEN AUF ANDEREN GERAETEN - der Abgleich mit dem Dienst
 * (ADR 0052, server/abgleich-dienst.mjs). Ohne Phaser.
 *
 * Drei Riegel, alle muessen offen sein, sonst fragt das Spiel kein Netz:
 *
 *   1. eine Dienstadresse beim Bauen (VITE_ABGLEICH_DIENST) - ohne sie
 *      gibt es die ganze Funktion nicht, nicht einmal ihre Knoepfe;
 *   2. kein Direktstart mit `?level=` - so starten alle Messwerkzeuge und
 *      Bots, und die sollen keine Daten beim Dienst erzeugen;
 *   3. der Schalter "Online" hinter der Elternschranke, zuerst AUS (ADR 0066).
 *
 * Abgeglichen wird still: beim Start, nach jedem gemerkten Erfolg, beim
 * Profilwechsel. Kein Ladebalken, kein Fehler fuers Kind - nur das kleine
 * Wolkenzeichen im Menue, solange etwas noch nicht beim Dienst ist. Ohne
 * Netz spielt man weiter; der naechste Abgleich holt nach.
 *
 * Das Geheimnis eines Profils liegt in seinem Teil "abgleich" und reist nie
 * mit (logik/kopplung.ts, LOKALE_TEILE).
 */
import { profilZusammen, type ProfilStand } from "../logik/abgleich.js";
import {
  geheimnisText, kennung, linkBauen, linkLesen, standPruefen, verbindungAus,
  type Koppelzeichen, type Verbindung,
} from "../logik/kopplung.js";
import { einstellungen } from "./einstellungen.js";
import { aktiv, beiWechsel, gespeichert, profile, profilTeilLesen, profilTeilSchreiben, standLesen, standSchreiben } from "./profil-ablage.js";

const DIENST = (import.meta.env.VITE_ABGLEICH_DIENST ?? "").trim().replace(/\/+$/, "");
const DIREKT = typeof location !== "undefined" && new URLSearchParams(location.search).has("level");
const TEIL = "abgleich";

/** Gibt es die Funktion in diesem Bau und diesem Start? Sonst keine Knoepfe dafuer. */
export const dienstDa = (): boolean => DIENST !== "" && !DIREKT;
/** Und ist sie auf diesem Geraet eingeschaltet? Das macht der Schalter "Online" (ADR 0066, spiel/online.ts). */
export const eingeschaltet = (): boolean => dienstDa() && einstellungen().online;
export const dienstAdresse = (): string => DIENST;

// --- DIE VERBINDUNG JE PROFIL ---------------------------------------------------

const verbindung = (id: string): Verbindung | null => verbindungAus(profilTeilLesen(id, TEIL));
const verbindungMerken = (id: string, v: Verbindung): boolean => profilTeilSchreiben(id, TEIL, JSON.stringify(v));

function neuesGeheimnis(): string {
  return geheimnisText(crypto.getRandomValues(new Uint8Array(16)));
}

export type Zustand = "aus" | "gleich" | "offen" | "getrennt";
/**
 * "offen": Es gibt etwas, das der Dienst noch nicht hat (oder er war nicht
 * erreichbar) - dafuer steht die Wolke. "getrennt": Die Karte wurde auf
 * einem anderen Geraet erneuert oder das Profil dort geloescht.
 */
export function zustand(id: string = aktiv().id): Zustand {
  if (!eingeschaltet() || !profile().liste.some((p) => p.id === id)) return "aus";
  const v = verbindung(id), s = standLesen(id);
  if (v?.getrennt) return "getrennt";
  return v && s && v.zuletzt === kennung(s) ? "gleich" : "offen";
}

// --- ANFRAGEN ---------------------------------------------------------------------

export interface Antwort { status: number; daten: Record<string, unknown> }

/**
 * Womit sich dieses Geraet fuer ein Profil beim Dienst ausweist - erst, wenn
 * der Dienst das Profil kennt (ein Abgleich hat geklappt) und die Karte nicht
 * anderswo erneuert wurde. Fuer die Bestenliste (spiel/lauf-ablage.ts).
 */
export function zugang(id: string): { id: string; geheimnis: string } | null {
  if (!eingeschaltet()) return null;
  const v = verbindung(id);
  return v && !v.getrennt && v.zuletzt ? { id, geheimnis: v.geheimnis } : null;
}

export async function anfrage(weg: string, methode: "POST" | "DELETE", koerper: unknown): Promise<Antwort> {
  try {
    const r = await fetch(DIENST + weg, {
      method: methode, headers: { "content-type": "application/json" }, body: JSON.stringify(koerper),
      signal: AbortSignal.timeout(10_000), credentials: "omit", cache: "no-store",
    });
    const daten = await r.json().catch(() => ({})) as Record<string, unknown>;
    return { status: r.status, daten: daten && typeof daten === "object" ? daten : {} };
  } catch { return { status: 0, daten: {} }; }
}

/** Waehrend der Abgleich selbst schreibt, ist ein "Wechsel" kein Anlass fuer den naechsten. */
let schreibtSelbst = false;
function schreiben(stand: ProfilStand, waehlen: boolean): boolean {
  schreibtSelbst = true;
  try { return standSchreiben(stand, waehlen); } finally { schreibtSelbst = false; }
}

/** Ein Abgleich eines Profils. Legt beim ersten Mal das Geheimnis an. */
async function einmal(id: string): Promise<Zustand> {
  const gesendet = standLesen(id);
  if (!gesendet) return "aus";
  let v = verbindung(id);
  if (v?.getrennt) return "getrennt";
  if (!v) { v = { geheimnis: neuesGeheimnis() }; if (!verbindungMerken(id, v)) return "offen"; }
  const r = await anfrage("/profil/abgleich", "POST", { id, geheimnis: v.geheimnis, stand: gesendet });
  // 403: Das Geheimnis gilt nicht mehr; 410: anderswo geloescht. Beides heisst: nicht mehr fragen.
  if (r.status === 403 || r.status === 410) { verbindungMerken(id, { ...v, getrennt: true }); return "getrennt"; }
  const vomDienst = r.status === 200 ? standPruefen(r.daten.stand, id) : null;
  if (!vomDienst) return "offen";
  // Waehrend der Anfrage kann weitergespielt worden sein: mit dem JETZIGEN Stand zusammen.
  const jetzt = standLesen(id);
  if (!jetzt) return "aus";
  schreiben(profilZusammen(jetzt, vomDienst), false);
  verbindungMerken(id, { geheimnis: v.geheimnis, zuletzt: kennung(vomDienst) });
  return zustand(id);
}

let laeuft: Promise<void> | null = null;
/**
 * Welche Profile noch abzugleichen sind, in der Reihenfolge des Rufens. Meist
 * nur das aktive; zu zweit am selben Geraet auch das von Spieler 2 (ADR 0083).
 * Jedes Profil hat sein eigenes Geheimnis in seinem Teil "abgleich".
 */
const warteschlange = new Set<string>();
const hoerer = new Set<() => void>();
/** Fuer das Menue: Bescheid, wenn ein Abgleich fertig ist (Wolke an oder aus). Gibt das Abmelden zurueck. */
export function beiAenderung(tun: () => void): () => void { hoerer.add(tun); return () => hoerer.delete(tun); }
const melden = (): void => { for (const tun of hoerer) tun(); };

/**
 * Einen Stand abgleichen, sobald es geht - ohne `id` den aktiven. Mehrfach
 * rufen schadet nicht: Laeuft schon einer, kommt danach genau einer je Profil
 * nach. Das Versprechen ist erfuellt, wenn alles durch ist (fuer Werkzeuge;
 * das Spiel wartet nie).
 */
export function abgleichBald(id?: string): Promise<void> {
  if (!eingeschaltet() || !gespeichert()) return Promise.resolve();
  warteschlange.add(id ?? aktiv().id);
  if (laeuft) return laeuft;
  laeuft = (async () => {
    for (let naechstes = warteschlange.values().next(); !naechstes.done; naechstes = warteschlange.values().next()) {
      warteschlange.delete(naechstes.value);
      await einmal(naechstes.value);
    }
  })().finally(() => { laeuft = null; melden(); });
  return laeuft;
}
beiWechsel(() => { if (!schreibtSelbst) queueMicrotask(() => void abgleichBald()); });

// --- SPIELERKARTE UND KURZCODE --------------------------------------------------------

/** Der Link auf der Spielerkarte - erst, wenn der Dienst das Profil kennt. */
export function karteLink(id: string): string | null {
  const v = verbindung(id);
  if (!v || v.getrennt || !v.zuletzt) return null;
  return linkBauen(location.origin + location.pathname, id, v.geheimnis);
}

export type KopplungErgebnis = { code: Koppelzeichen[]; bis: number; link: string } | "getrennt" | "fehler";
/** Gleicht ab und holt einen Kurzcode fuer die Karte. */
export async function kopplungHolen(id: string): Promise<KopplungErgebnis> {
  if (!eingeschaltet()) return "fehler";
  const z = await einmal(id);
  melden();
  if (z === "getrennt") return "getrennt";
  const v = verbindung(id), link = karteLink(id);
  if (!v || !link) return "fehler";
  const r = await anfrage("/profil/kopplung", "POST", { id, geheimnis: v.geheimnis });
  const code = r.daten.code, bis = r.daten.bis;
  return r.status === 200 && Array.isArray(code) && typeof bis === "number" ? { code: code as Koppelzeichen[], bis, link } : "fehler";
}

export type EinloesErgebnis = "ok" | "unbekannt" | "zuviel" | "voll" | "fehler";

/** Was vom Dienst kam, auf diesem Geraet anlegen (oder mit dem Vorhandenen zusammenfuehren) und waehlen. */
function uebernehmen(id: string, geheimnis: string, roh: unknown): EinloesErgebnis {
  const vomDienst = standPruefen(roh, id);
  if (!vomDienst) return "fehler";
  const hier = standLesen(id);
  if (!schreiben(hier ? profilZusammen(hier, vomDienst) : vomDienst, true)) return "voll";
  verbindungMerken(id, { geheimnis, ...(hier ? {} : { zuletzt: kennung(vomDienst) }) });
  abgleichBald();
  return "ok";
}

/** "Ich hab schon einen Wolf": acht Bildzeichen vom anderen Geraet. */
export async function codeEinloesen(code: readonly Koppelzeichen[]): Promise<EinloesErgebnis> {
  if (!eingeschaltet()) return "fehler";
  const r = await anfrage("/profil/koppeln", "POST", { code });
  if (r.status === 404) return "unbekannt";
  if (r.status === 429) return "zuviel";
  const { id, geheimnis, stand } = r.daten;
  if (r.status !== 200 || typeof id !== "string" || typeof geheimnis !== "string") return "fehler";
  return uebernehmen(id, geheimnis, stand);
}

/** Die Spielerkarte: ihr Link (QR-Code oder Kamera des Handys). */
export async function karteEinloesen(text: string): Promise<EinloesErgebnis> {
  const k = linkLesen(text);
  if (!k || !eingeschaltet()) return "fehler";
  const r = await anfrage("/profil/abgleich", "POST", { id: k.id, geheimnis: k.geheimnis, stand: null });
  if (r.status === 403 || r.status === 404 || r.status === 410) return "unbekannt";
  if (r.status === 429) return "zuviel";
  return r.status === 200 ? uebernehmen(k.id, k.geheimnis, r.daten.stand) : "fehler";
}

/** "Karte erneuern": neues Geheimnis, alte Karten und andere Geraete sind getrennt. */
export async function karteErneuern(id: string): Promise<boolean> {
  const v = verbindung(id);
  if (!v || v.getrennt || !eingeschaltet()) return false;
  const neu = neuesGeheimnis();
  const r = await anfrage("/profil/erneuern", "POST", { id, geheimnis: v.geheimnis, neu });
  return r.status === 200 && verbindungMerken(id, { ...v, geheimnis: neu });
}

/** Beim Loeschen eines Profils: auch beim Dienst. Ohne Netz bleibt es dort bis zur Aufraeumfrist. */
export async function beimDienstLoeschen(id: string): Promise<void> {
  const v = verbindung(id);
  if (!v || v.getrennt || !dienstDa()) return;
  await anfrage("/profil", "DELETE", { id, geheimnis: v.geheimnis });
}

// --- DIE KARTE ALS LINK ---------------------------------------------------------------

/**
 * Wer die Karte mit der Handykamera scannt, landet mit "#koppeln=..." im
 * Spiel. Der Link wird sofort aus der Adresszeile genommen (das Geheimnis
 * soll nicht im Verlauf stehen) und wartet, bis das Menue fragt.
 */
let wartend: string | null = null;
function linkAufnehmen(): void {
  if (!dienstDa() || !linkLesen(location.href)) return;
  wartend = location.href;
  history.replaceState(null, "", location.pathname + location.search);
}
linkAufnehmen();
// Ist das Spiel in diesem Tab schon offen, laedt ein Link mit "#" nicht neu.
if (dienstDa()) addEventListener("hashchange", () => { linkAufnehmen(); if (wartend) melden(); });
export const wartenderLink = (): string | null => wartend;
export const linkVergessen = (): void => { wartend = null; };
