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
import { einwilligungGiltHier } from "./einwilligung.js";
import {
  auftragDazu, auftraegeAbarbeiten, auftraegeLesen, auftraegeText, type Loeschauftrag,
} from "../logik/loeschauftraege.js";
import { aktiv, beiWechsel, gespeichert, profile, profilTeilLesen, profilTeilSchreiben, standLesen, standSchreiben } from "./profil-ablage.js";

const DIENST = (import.meta.env.VITE_ABGLEICH_DIENST ?? "").trim().replace(/\/+$/, "");
const DIREKT = typeof location !== "undefined" && new URLSearchParams(location.search).has("level");
const TEIL = "abgleich";

/** Gibt es die Funktion in diesem Bau und diesem Start? Sonst keine Knoepfe dafuer. */
export const dienstDa = (): boolean => DIENST !== "" && !DIREKT;
/**
 * Und ist sie auf diesem Geraet eingeschaltet? Das macht der Schalter "Online" (ADR 0066, spiel/online.ts) -
 * und es gibt eine Einwilligung in der Fassung dieses Baus (ADR 0109). Fehlt sie, ruht alles.
 */
export const eingeschaltet = (): boolean => dienstDa() && einstellungen().online && einwilligungGiltHier();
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
  // Steht fuer dieses Profil noch ein Loeschauftrag an (ADR 0109), erst loeschen, dann neu anlegen:
  // sonst traefe das neue Geheimnis auf die alte Kopie (403), und das Profil waere getrennt.
  if (loeschenAnstehend(id)) return "offen";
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

// --- LOESCHEN BEIM DIENST (ADR 0109) ---------------------------------------------------

/**
 * Die Warteschlange der Loeschauftraege: ein eigener Schluessel fuer das Geraet, nicht im Profil -
 * das Profil ist ja oft schon weg, wenn der Auftrag endlich durchgeht. Regel und Antworten in
 * logik/loeschauftraege.ts. Gesendet wird auch bei "Online" aus: Loeschen ist nie ein neues Datum
 * auf dem Server, nur das Ende eines alten.
 */
export const LOESCHEN_SCHLUESSEL = "fehntjer-woelfe:loeschen";
/** Solange etwas ansteht, so oft ein neuer Versuch - und jedes Mal, wenn der Browser wieder Netz meldet. */
export const LOESCHEN_TAKT_MS = 10 * 60_000;

const loeschLesen = (): string | null => { try { return localStorage.getItem(LOESCHEN_SCHLUESSEL); } catch { return null; } };
const loeschSchreiben = (text: string | null): void => {
  try { if (text) localStorage.setItem(LOESCHEN_SCHLUESSEL, text); else localStorage.removeItem(LOESCHEN_SCHLUESSEL); } catch { /* gesperrt */ }
};
const anstehend = (): Loeschauftrag[] => auftraegeLesen(loeschLesen());
/** Wie viele Loeschauftraege noch nicht beim Dienst angekommen sind (fuer die Elternseiten). */
export const loeschenOffen = (): number => anstehend().length;
const loeschenAnstehend = (id: string): boolean => anstehend().some((a) => a.id === id);

/** Verbunden heisst: Dieses Geraet hat ein Geheimnis fuer das Profil, das noch gilt. Dann liegt dort (vielleicht) eine Kopie. */
export const verbunden = (id: string): boolean => { const v = verbindung(id); return !!v && !v.getrennt; };

let takt: ReturnType<typeof setInterval> | null = null;
let loeschtGerade: Promise<void> | null = null;
/**
 * Alle anstehenden Auftraege einmal schicken. Mehrfach rufen schadet nicht (laeuft schon einer, wird
 * gewartet). Zwischen Tabs verhindert eine Web-Sperre, dass zwei gleichzeitig senden; wo es sie nicht
 * gibt, ist es auch nicht schlimm - der zweite bekommt 410 und ist damit fertig.
 */
export function loeschenNachholen(): Promise<void> {
  if (!dienstDa()) return Promise.resolve();
  if (loeschtGerade) return loeschtGerade;
  const einmal = async (): Promise<void> => {
    const { erledigt, offen } = await auftraegeAbarbeiten({
      lesen: loeschLesen, schreiben: loeschSchreiben,
      senden: async (a) => (await anfrage("/profil", "DELETE", { id: a.id, geheimnis: a.geheimnis })).status,
    });
    taktStellen(offen > 0);
    // War Online an und gibt es das Profil noch (online geloescht, nicht das Profil), jetzt neu anlegen.
    for (const a of erledigt) if (profile().liste.some((p) => p.id === a.id)) void abgleichBald(a.id);
    if (erledigt.length) melden();
  };
  const sperre = typeof navigator !== "undefined" ? navigator.locks : undefined;
  loeschtGerade = (sperre ? sperre.request(LOESCHEN_SCHLUESSEL, { ifAvailable: true }, (l) => (l ? einmal() : undefined)).then(() => undefined) : einmal())
    .catch(() => undefined).finally(() => { loeschtGerade = null; });
  return loeschtGerade;
}

function taktStellen(an: boolean): void {
  if (an && !takt) takt = setInterval(() => void loeschenNachholen(), LOESCHEN_TAKT_MS);
  else if (!an && takt) { clearInterval(takt); takt = null; }
}

/** Einen Auftrag dazulegen und gleich versuchen. */
function vormerken(id: string, geheimnis: string): void {
  loeschSchreiben(auftraegeText(auftragDazu(anstehend(), { id, geheimnis, seit: Date.now() })));
  taktStellen(true);
  void loeschenNachholen();
}

/**
 * Beim Loeschen eines Profils: auch beim Dienst, ueber die Warteschlange. Liest das Geheimnis sofort -
 * danach darf das Profil samt seinem Teil "abgleich" verschwinden.
 */
export function beimDienstLoeschen(id: string): void {
  const v = verbindung(id);
  if (!v || v.getrennt || !dienstDa()) return;
  vormerken(id, v.geheimnis);
}

/**
 * "Ausschalten und online loeschen": Jedes verbundene Profil dieses Geraets wird beim Dienst geloescht;
 * auf dem Geraet bleibt es. Die Verbindung (das Geheimnis) ist danach weg - schaltet jemand "Online"
 * spaeter wieder ein, legt der erste Abgleich mit einem neuen Geheimnis eine neue Kopie an (der Dienst
 * laesst das nach dem Loeschen nur mit einem anderen Geheimnis zu). Gibt zurueck, wie viele es waren.
 */
export function onlineKopienLoeschen(): number {
  if (!dienstDa()) return 0;
  let n = 0;
  for (const p of profile().liste) {
    const v = verbindung(p.id);
    if (!v || v.getrennt) continue;
    loeschSchreiben(auftraegeText(auftragDazu(anstehend(), { id: p.id, geheimnis: v.geheimnis, seit: Date.now() })));
    profilTeilSchreiben(p.id, TEIL, "");
    n++;
  }
  if (n) { taktStellen(true); void loeschenNachholen(); melden(); }
  return n;
}

// Beim Start und immer, wenn der Browser wieder Netz meldet: was noch ansteht, nachholen.
if (dienstDa()) {
  queueMicrotask(() => void loeschenNachholen());
  addEventListener("online", () => void loeschenNachholen());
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
