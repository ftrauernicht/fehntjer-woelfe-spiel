/**
 * DIE ANONYMEN ZAEHLER AUF DEM GERAET (ADR 0096 Punkt 10, Stufe 3; ADR 0103 samt Nachtrag
 * "Zwischenstaende"). Ohne Phaser.
 *
 * Nur mit "Online" (dieselben Riegel wie der Abgleich: Dienstadresse im Bau, kein Direktstart
 * mit ?level=, Schalter hinter der Elternschranke). Gezaehlt wird je Tag (UTC), je Level und
 * "allein"/"zusammen": Anlaeufe, geschafft, und wo der Wolf "Aus!" war (Abschnitt zu 10 Kacheln).
 * Nur die Level des Spiels, keine aus dem Markt oder Levelmaker, keine Probe- und keine Botlaeufe.
 *
 * Der Vorrat liegt fuer das GERAET, nicht im Profil (Schluessel "fehntjer-woelfe:statistik"),
 * und reist nie mit dem Abgleich. Was dazukommt, geht als Zwischenstand (Delta) an
 * POST /statistik - ohne Profil-ID, ohne Geheimnis, ohne Cookie und Referrer: beim Start, alle
 * fuenf Minuten, wenn es etwas Neues gibt, kurz nach einem geschafften Level und beim Verlassen
 * der Seite. Abgezogen wird erst, was angekommen ist (logik/statistik.ts, `vorratSenden`).
 * Kein Netz oder gebremst: spaeter noch einmal, hoechstens 14 Tage lang.
 * "Online" aus: der Vorrat ist sofort weg.
 */
import { LEER, vorratLesen, vorratSenden, vorratVergessen, vorratZaehlen, ZWISCHEN, type Meldung, type StatTeil, type StatWeg, type Vorrat, type Zaehlung } from "../logik/statistik.js";
import { dienstAdresse, eingeschaltet } from "./abgleich-ablage.js";

export const STATISTIK_SCHLUESSEL = "fehntjer-woelfe:statistik";
const BAU = __SPIEL_BAU__.toLowerCase().replace(/[^0-9a-z.-]/g, "-").slice(0, 40) || "spiel";

const lesen = (): Vorrat | null => { try { return vorratLesen(localStorage.getItem(STATISTIK_SCHLUESSEL)); } catch { return null; } };
const schreiben = (v: Vorrat): void => {
  try {
    if (Object.keys(v.tage).length || v.unterwegs || v.ruhe) localStorage.setItem(STATISTIK_SCHLUESSEL, JSON.stringify(v));
    else localStorage.removeItem(STATISTIK_SCHLUESSEL);
  } catch { /* Speicher voll oder gesperrt: dann eben nicht */ }
};

/** Eins dazu zaehlen (Level des Spiels, `summe` = Pruefsumme seiner Daten). Ohne "Online": nichts. */
export function statistikZaehlen(wo: { level: string; teil: StatTeil; summe: string }, was: Zaehlung): void {
  if (!eingeschaltet()) return;
  const v = lesen();
  if (!v) return;
  const neu = vorratZaehlen(v, Date.now(), BAU, wo, was);
  if (neu !== v) schreiben(neu);
  // Ein Level ist zu Ende: bald melden, damit der Leitstand es nach wenigen Minuten sieht.
  if (was.art === "geschafft") bald();
}

/**
 * "Online" aus: alles, was noch nicht gesendet ist, vergessen. War heute schon etwas angekommen,
 * bleibt nur das Datum: Bis Mitternacht (UTC) zaehlt das Geraet dann nicht mehr, sonst zaehlte
 * es nach erneutem Einschalten fuer heute als zweites Geraet.
 */
export function statistikVergessen(): void {
  try {
    const rest = vorratVergessen(lesen() ?? LEER, Date.now());
    if (rest) localStorage.setItem(STATISTIK_SCHLUESSEL, JSON.stringify(rest));
    else localStorage.removeItem(STATISTIK_SCHLUESSEL);
  } catch { /* gesperrt */ }
}

const weg: StatWeg = {
  lesen, schreiben, jetzt: () => Date.now(),
  async schicken(m: Meldung): Promise<number> {
    try {
      // keepalive: Die Meldung geht auch noch hinaus, wenn die Seite gerade zugeht.
      const r = await fetch(`${dienstAdresse()}/statistik`, {
        method: "POST", body: JSON.stringify(m), headers: { "content-type": "text/plain;charset=UTF-8" },
        credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", keepalive: true,
        ...(typeof AbortSignal.timeout === "function" ? { signal: AbortSignal.timeout(30_000) } : {}),
      });
      return r.status;
    } catch (f) {
      // Zeit abgelaufen: vielleicht angekommen, dann lieber nicht noch einmal. Sonst (kein Netz): spaeter.
      return f instanceof DOMException && f.name === "TimeoutError" ? -1 : 0;
    }
  },
};

let sendet = false, gebremstBis = 0, zuletzt = 0;
/** Senden, was es Neues gibt (abgeschlossene Tage zuerst, dann heute). Nie zwei Laeufe zugleich. */
export async function statistikSenden(): Promise<void> {
  if (sendet || !eingeschaltet() || Date.now() < gebremstBis) return;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return;
  sendet = true;
  try {
    const e = await vorratSenden(weg);
    if (e.gesendet) zuletzt = Date.now();
    if (e.status === 429) gebremstBis = Date.now() + ZWISCHEN.gebremstMs;
  } finally { sendet = false; }
}

let baldUhr: ReturnType<typeof setTimeout> | null = null;
/** Nach einem Level: in 20 Sekunden senden, aber nie frueher als zwei Minuten nach dem letzten Mal. */
function bald(): void {
  if (baldUhr !== null || typeof window === "undefined") return;
  const warten = Math.max(ZWISCHEN.nachLevelMs, zuletzt + ZWISCHEN.mindestensMs - Date.now());
  baldUhr = setTimeout(() => { baldUhr = null; void statistikSenden(); }, warten);
}

/** Beim Start gleich einmal, danach alle fuenf Minuten, und beim Verlassen der Seite (Tab weg, App im Hintergrund). */
export function statistikStarten(): void {
  if (typeof window === "undefined") return;
  setTimeout(() => void statistikSenden(), 4000);
  setInterval(() => void statistikSenden(), ZWISCHEN.abstandMs);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void statistikSenden(); });
  window.addEventListener("pagehide", () => void statistikSenden());
}
