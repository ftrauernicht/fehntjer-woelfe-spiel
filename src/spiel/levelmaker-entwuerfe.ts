/**
 * DIE ENTWUERFE DES LEVELMAKERS auf dem Geraet (ADR 0094, Stufe 2).
 *
 * Jeder liegt unter einem eigenen Schluessel (ENTWURF_SCHLUESSEL + Kennung). Ein
 * kaputter steht in der Liste als kaputt und laesst sich loeschen; die anderen
 * beruehrt er nicht. Sie bleiben auf dem Geraet: Mit bis zu 1000 KB je Stueck (samt Lauf fuer den Markt)
 * passten sie nicht in den Abgleich der Profile (64 KB je Profil, logik/kopplung.ts, ADR 0052).
 * Kommt erst mit dem Levelmaker (lazy), nicht mit dem Hauptmenue.
 */
import {
  entwurfLesen, entwurfMachen, entwurfText, ENTWUERFE_HOECHSTENS, LAUF_IM_ENTWURF_HOECHSTENS, type Entwurf, type EntwurfGelesen, type Miterbauer,
} from "../logik/entwurf.js";
import { bauplanPruefsumme } from "../logik/bauplan.js";
import type { Lauf } from "../logik/lauf.js";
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

/** Der gespeicherte Entwurf mit dieser Kennung, wenn er sich liest und dem aktiven Profil gehoert. */
export function entwurfHolen(id: string): Entwurf | null {
  const g = entwurfLesen(holen(ENTWURF + id));
  return g.ok && g.entwurf.profil === aktiv().id ? g.entwurf : null;
}

/**
 * false, wenn der Speicher voll oder gesperrt ist: Dann sagt der Levelmaker es dem Kind.
 * Was der Markt am Entwurf merkt (durchgespielt, eingereicht, ADR 0099), bleibt beim Speichern
 * stehen; ob es noch zum Bauplan passt, sagt die Pruefsumme darin.
 */
export function entwurfSpeichern(e: Entwurf): boolean {
  const alt = e.durchgespielt && e.eingereicht && e.mit ? null : entwurfHolen(e.id);
  const neu = alt && (alt.durchgespielt || alt.eingereicht || alt.mit)
    ? entwurfMachen(e.id, e.profil, e.geaendert, e.ziel, e.bauplan, e.teile,
      { durchgespielt: e.durchgespielt ?? alt.durchgespielt, eingereicht: e.eingereicht ?? alt.eingereicht, mit: e.mit ?? alt.mit })
    : e;
  return setzen(ENTWURF + e.id, entwurfText(neu));
}

/**
 * DURCHGESPIELT (ADR 0099): Der Erbauer hat dieses Level vom Start bis ins Ziel geschafft. Gemerkt
 * wird der Lauf nur, wenn er zum gespeicherten Bauplan gehoert. true, wenn gemerkt.
 */
export function durchgespieltMerken(id: string, lauf: Lauf): boolean {
  const e = entwurfHolen(id);
  if (!e || lauf.levelPruefsumme !== bauplanPruefsumme(e.bauplan) || JSON.stringify(lauf).length > LAUF_IM_ENTWURF_HOECHSTENS) return false;
  return setzen(ENTWURF + id, entwurfText(entwurfMachen(e.id, e.profil, e.geaendert, e.ziel, e.bauplan, e.teile,
    { durchgespielt: { pruefsumme: lauf.levelPruefsumme, lauf }, ...(e.eingereicht ? { eingereicht: e.eingereicht } : {}),
      ...(e.mit ? { mit: e.mit } : {}) })));
}

/**
 * ZU ZWEIT GEBAUT (ADR 0102): Die Zusage des anderen fuer genau diesen Bauplan merken - oder, mit null,
 * vergessen (der andere darf nicht mit, oder es gibt eine neue Pruefsumme). true, wenn gemerkt.
 */
export function mitMerken(id: string, mit: Miterbauer | null): boolean {
  const e = entwurfHolen(id);
  if (!e || (mit && mit.pruefsumme !== bauplanPruefsumme(e.bauplan))) return false;
  return setzen(ENTWURF + id, entwurfText(entwurfMachen(e.id, e.profil, e.geaendert, e.ziel, e.bauplan, e.teile,
    { ...(e.durchgespielt ? { durchgespielt: e.durchgespielt } : {}), ...(e.eingereicht ? { eingereicht: e.eingereicht } : {}),
      ...(mit ? { mit } : {}) })));
}

/** Eingereicht als Markt-Level `level`, mit dem Bauplan, der gerade gespeichert ist. */
export function eingereichtMerken(id: string, level: string): boolean {
  const e = entwurfHolen(id);
  if (!e) return false;
  return setzen(ENTWURF + id, entwurfText(entwurfMachen(e.id, e.profil, e.geaendert, e.ziel, e.bauplan, e.teile,
    { ...(e.durchgespielt ? { durchgespielt: e.durchgespielt } : {}), eingereicht: { id: level, pruefsumme: bauplanPruefsumme(e.bauplan) },
      ...(e.mit ? { mit: e.mit } : {}) })));
}

export function entwurfLoeschen(schluessel: string): void { if (schluessel.startsWith(ENTWURF)) weg(schluessel); }

/** Eine neue Kennung, die es auf diesem Geraet noch nicht gibt. */
export function neueEntwurfId(): string {
  for (;;) {
    const id = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
    if (holen(ENTWURF + id) === null) return id;
  }
}
