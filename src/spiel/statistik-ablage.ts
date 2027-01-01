/**
 * DIE ANONYMEN ZAEHLER AUF DEM GERAET (ADR 0096 Punkt 10, Stufe 3; ADR 0103). Ohne Phaser.
 *
 * Nur mit "Online" (dieselben Riegel wie der Abgleich: Dienstadresse im Bau, kein Direktstart
 * mit ?level=, Schalter hinter der Elternschranke). Gezaehlt wird je Tag (UTC), je Level und
 * "allein"/"zusammen": Anlaeufe, geschafft, und wo der Wolf "Aus!" war (Abschnitt zu 10 Kacheln).
 * Nur die Level des Spiels, keine aus dem Markt oder Levelmaker, keine Probe- und keine Botlaeufe.
 *
 * Der Vorrat liegt fuer das GERAET, nicht im Profil (Schluessel "fehntjer-woelfe:statistik"),
 * und reist nie mit dem Abgleich. Ein abgeschlossener Tag geht als eine Meldung an
 * POST /statistik - ohne Profil-ID, ohne Geheimnis, ohne Cookie und Referrer. Angekommen oder
 * abgelehnt: weg. Kein Netz oder gebremst: spaeter noch einmal, hoechstens 14 Tage lang.
 * "Online" aus: der Vorrat ist sofort weg.
 */
import { faelligeTage, LEER, meldungAus, vorratLesen, vorratOhne, vorratZaehlen, type StatTeil, type Vorrat, type Zaehlung } from "../logik/statistik.js";
import { dienstAdresse, eingeschaltet } from "./abgleich-ablage.js";

export const STATISTIK_SCHLUESSEL = "fehntjer-woelfe:statistik";
const BAU = __SPIEL_BAU__.toLowerCase().replace(/[^0-9a-z.-]/g, "-").slice(0, 40) || "spiel";

const lesen = (): Vorrat | null => { try { return vorratLesen(localStorage.getItem(STATISTIK_SCHLUESSEL)); } catch { return null; } };
const schreiben = (v: Vorrat): void => {
  try {
    if (Object.keys(v.tage).length) localStorage.setItem(STATISTIK_SCHLUESSEL, JSON.stringify(v));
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
}

/** "Online" aus: alles, was noch nicht gesendet ist, vergessen. */
export function statistikVergessen(): void {
  try { localStorage.removeItem(STATISTIK_SCHLUESSEL); } catch { /* gesperrt */ }
}

let sendet = false;
/** Abgeschlossene Tage senden, aelteste zuerst, je Tag eine Meldung. Nie zwei Laeufe zugleich. */
export async function statistikSenden(): Promise<void> {
  if (sendet || !eingeschaltet()) return;
  sendet = true;
  try {
    const start = lesen();
    if (!start) return;
    let v = vorratOhne(start, Date.now());
    if (Object.keys(v.tage).length !== Object.keys(start.tage).length) schreiben(v);
    for (const tag of faelligeTage(v, Date.now())) {
      const m = meldungAus(v, tag);
      let status = 200;
      if (m) {
        try {
          const r = await fetch(`${dienstAdresse()}/statistik`, {
            method: "POST", body: JSON.stringify(m), headers: { "content-type": "text/plain;charset=UTF-8" },
            credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
          });
          status = r.status;
        } catch { status = 0; }
      }
      // 200 angekommen, 400/413 nie annehmbar: weg. Sonst (kein Netz, 429, 5xx) beim naechsten Mal.
      if (status !== 200 && status !== 400 && status !== 413) break;
      v = vorratOhne(lesen() ?? LEER, Date.now(), tag);
      schreiben(v);
    }
  } finally { sendet = false; }
}

/** Beim Start: gleich einmal senden, danach alle 30 Minuten (ein Tag endet auch mitten im Spiel). */
export function statistikStarten(): void {
  if (typeof window === "undefined") return;
  setTimeout(() => void statistikSenden(), 4000);
  setInterval(() => void statistikSenden(), 30 * 60_000);
}
