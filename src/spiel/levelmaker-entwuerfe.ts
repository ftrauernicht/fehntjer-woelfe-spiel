/**
 * DIE ENTWUERFE DES LEVELMAKERS auf dem Geraet (ADR 0094, Stufe 2).
 *
 * Jeder liegt unter einem eigenen Schluessel (ENTWURF_SCHLUESSEL + Kennung). Ein
 * kaputter steht in der Liste als kaputt und laesst sich loeschen; die anderen
 * beruehrt er nicht. Sie bleiben auf dem Geraet: Mit bis zu 600 KB je Stueck
 * passten sie nicht in den Abgleich der Profile (64 KB je Profil, logik/kopplung.ts, ADR 0052).
 * Kommt erst mit dem Levelmaker (lazy), nicht mit dem Hauptmenue.
 */
import { entwurfLesen, entwurfText, ENTWUERFE_HOECHSTENS, type Entwurf, type EntwurfGelesen } from "../logik/entwurf.js";
import { ENTWURF_SCHLUESSEL as ENTWURF, holen, setzen, weg } from "./levelmaker-ablage.js";
import { aktiv } from "./profil-ablage.js";


export interface EntwurfEintrag {
  /** Unter diesem Schluessel liegt er. */
  readonly schluessel: string;
  readonly gelesen: EntwurfGelesen;
}

function alleSchluessel(): string[] {
  const aus: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(ENTWURF)) aus.push(k);
    }
  } catch { /* gesperrt */ }
  return aus;
}

/**
 * Die Entwuerfe des aktiven Profils, der zuletzt geaenderte zuerst. Kaputte stehen
 * dabei, wenn sie diesem Profil gehoeren oder keinem erkennbar - loeschen kann man sie.
 */
export function entwuerfe(): EntwurfEintrag[] {
  const ich = aktiv().id;
  const liste = alleSchluessel().map((schluessel) => ({ schluessel, gelesen: entwurfLesen(holen(schluessel)) }))
    .filter(({ gelesen: g }) => g.ok ? g.entwurf.profil === ich : g.profil === undefined || g.profil === ich);
  const zeit = (e: EntwurfEintrag) => e.gelesen.ok ? e.gelesen.entwurf.geaendert : 0;
  return liste.sort((a, b) => zeit(b) - zeit(a) || a.schluessel.localeCompare(b.schluessel));
}

export const entwurfPlatz = (): boolean => entwuerfe().length < ENTWUERFE_HOECHSTENS;

/** false, wenn der Speicher voll oder gesperrt ist: Dann sagt der Levelmaker es dem Kind. */
export const entwurfSpeichern = (e: Entwurf): boolean => setzen(ENTWURF + e.id, entwurfText(e));

export function entwurfLoeschen(schluessel: string): void { if (schluessel.startsWith(ENTWURF)) weg(schluessel); }

/** Eine neue Kennung, die es auf diesem Geraet noch nicht gibt. */
export function neueEntwurfId(): string {
  for (;;) {
    const id = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
    if (holen(ENTWURF + id) === null) return id;
  }
}
