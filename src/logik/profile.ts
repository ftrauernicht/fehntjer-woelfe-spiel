/**
 * PROFILE AUF EINEM GERAET - reine Rechnung, ohne Phaser und ohne Browser
 * (ADR 0006, ADR 0047). Gespeichert wird in spiel/profil-ablage.ts.
 *
 * Ein Profil ist nur, was man zum Wiedererkennen braucht: eine zufaellige
 * ID, ein Name aus den Wortlisten (logik/namen.ts) mit Zahl, eine Farbe und
 * auf Wunsch ein Bildcode. Was ein Kind erspielt hat, steht NICHT hier,
 * sondern unter eigenen Schluesseln im Namensraum des Profils
 * (`schluessel(id, "erfolge")`, spaeter "punkte", "fanshop" ...). So haengt
 * ein neuer Teil sich an, ohne dass sich hier etwas aendert, und Loeschen
 * heisst: alles mit diesem Praefix weg.
 *
 * Wie bei den Erfolgen: Kaputtes faellt weg, statt das Spiel anzuhalten,
 * Unbekanntes bleibt stehen, und was eine NEUERE Fassung geschrieben hat,
 * wird weder gelesen noch ueberschrieben (`lesen` gibt dann null).
 */
import { nameWuerfeln, zahlWuerfeln } from "./namen.ts";

export const VERSION = 1;
/** Etwa eine Familie oder eine Kleingruppe an einem Schulgeraet (Plan Stufe 4). */
export const HOECHSTENS = 8;
/** So viele Farben, dass jedes Profil eine eigene hat. Welche, sagt die Szene. */
export const FARBEN = HOECHSTENS;

/**
 * Der Bildcode: drei Zeichen aus neun, auf einem 3 × 3-Feld getippt.
 * Er schuetzt vor Verwechslung unter Geschwistern, NICHT vor Angriffen -
 * 729 Moeglichkeiten, offen im Browser gespeichert. Das wird auch so gesagt.
 */
export const BILDZEICHEN = ["ball", "wolf", "stern", "pokal", "moewe", "muehle", "sonne", "schuh", "boot"] as const;
export type Bildzeichen = (typeof BILDZEICHEN)[number];
export const CODE_LAENGE = 3;
export type Bildcode = readonly Bildzeichen[];

export interface Profil {
  /** Zufaellig, nie gezeigt. Eindeutig ist ein Profil hierdurch, nicht durch den Namen. */
  readonly id: string;
  /** "Flinker Wolf" - immer aus den Wortlisten, nie frei getippt. */
  readonly name: string;
  readonly zahl: number;
  readonly farbe: number;
  /** null: kein Bildcode. Er ist zuerst aus; jedes Kind kann ihn einschalten. */
  readonly code: Bildcode | null;
  /** Wann Name, Farbe oder Code zuletzt geaendert wurden (ms). Fuer den Abgleich (logik/abgleich.ts). */
  readonly geaendert?: number;
}
export interface Profile {
  readonly version: number;
  /** Wer gerade spielt. null: noch niemand gewaehlt. */
  readonly aktiv: string | null;
  readonly liste: readonly Profil[];
}

export const leer = (): Profile => ({ version: VERSION, aktiv: null, liste: [] });

// --- SCHLUESSEL --------------------------------------------------------------

export const INDEX_SCHLUESSEL = "fehntjer-woelfe:profile";
const PRAEFIX = "fehntjer-woelfe:profil:";
/** Nur Kleinbuchstaben und Ziffern: Die ID steht in Speicherschluesseln. */
const ID_FORM = /^[a-z0-9]{6,24}$/;
const TEIL_FORM = /^[a-z0-9-]+$/;

/** Wo ein Teil eines Profils liegt: "fehntjer-woelfe:profil:<id>:<teil>". */
export function schluessel(id: string, teil: string): string {
  if (!ID_FORM.test(id) || !TEIL_FORM.test(teil)) throw new Error(`Kein Profilschluessel: ${id}:${teil}`);
  return `${PRAEFIX}${id}:${teil}`;
}
export const praefix = (id: string): string => `${PRAEFIX}${id}:`;

/** Zu welchem Profil gehoert dieser Speicherschluessel? null: zu keinem. */
export function idAus(speicherSchluessel: string): string | null {
  if (!speicherSchluessel.startsWith(PRAEFIX)) return null;
  const id = speicherSchluessel.slice(PRAEFIX.length).split(":")[0] ?? "";
  return ID_FORM.test(id) ? id : null;
}

/** Eine neue ID aus [0, 1)-Zahlen. Die Ablage gibt Kryptozufall, die Pruefung eine feste Folge. */
export function neueId(stand: Profile, zahl: () => number): string {
  for (;;) {
    let id = "";
    for (let i = 0; i < 12; i++) id += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(zahl() * 36) % 36];
    if (!stand.liste.some((p) => p.id === id)) return id;
  }
}

// --- LESEN -------------------------------------------------------------------

const NAME_FORM = /^[\p{L} ]{1,40}$/u;
/** Steht ein Name nicht mehr lesbar da, heisst das Profil so - aus den Listen. */
export const ERSATZNAME = "Treuer Wolf";

function istCode(v: unknown): v is Bildcode {
  return Array.isArray(v) && v.length === CODE_LAENGE && v.every((z) => BILDZEICHEN.includes(z as Bildzeichen));
}

export function profilAus(v: unknown): Profil | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const r = v as Record<string, unknown>;
  if (typeof r.id !== "string" || !ID_FORM.test(r.id)) return null;
  return {
    ...r,
    id: r.id,
    name: typeof r.name === "string" && NAME_FORM.test(r.name) ? r.name : ERSATZNAME,
    zahl: Number.isInteger(r.zahl) && (r.zahl as number) >= 1 && (r.zahl as number) <= 99 ? r.zahl as number : 1,
    farbe: Number.isInteger(r.farbe) && (r.farbe as number) >= 0 && (r.farbe as number) < FARBEN ? r.farbe as number : 0,
    code: istCode(r.code) ? r.code : null,
    ...(Number.isFinite(r.geaendert) ? { geaendert: r.geaendert as number } : {}),
  };
}

/**
 * Aus dem Speichertext. Kaputte Eintraege fallen weg, doppelte IDs zaehlen
 * einmal. `null` heisst: eine NEUERE Fassung hat geschrieben - nicht anfassen.
 */
export function lesen(text: string | null): Profile | null {
  if (!text) return leer();
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return leer(); }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return leer();
  const r = roh as Record<string, unknown>;
  if (typeof r.version === "number" && r.version > VERSION) return null;
  const liste: Profil[] = [];
  for (const e of Array.isArray(r.liste) ? r.liste : []) {
    const p = profilAus(e);
    if (p && !liste.some((q) => q.id === p.id)) liste.push(p);
  }
  const aktiv = typeof r.aktiv === "string" && liste.some((p) => p.id === r.aktiv) ? r.aktiv : null;
  return { ...r, version: VERSION, aktiv, liste };
}

// --- AENDERN -----------------------------------------------------------------

export const voll = (stand: Profile): boolean => stand.liste.length >= HOECHSTENS;
export const finden = (stand: Profile, id: string | null): Profil | null => stand.liste.find((p) => p.id === id) ?? null;
export const aktivesProfil = (stand: Profile): Profil | null => finden(stand, stand.aktiv);

/** Der Vorschlag fuer "Neues Profil": Name und Zahl. Neu würfeln = noch einmal aufrufen. */
export function vorschlag(stand: Profile, zahl: () => number): { name: string; zahl: number } {
  const name = nameWuerfeln(zahl);
  return { name, zahl: zahlWuerfeln(stand.liste.filter((p) => p.name === name).map((p) => p.zahl), zahl) };
}

/** Die erste Farbe, die noch niemand hat. Sind alle vergeben, die seltenste. */
export function freieFarbe(stand: Profile): number {
  const zaehl = Array.from({ length: FARBEN }, (_, f) => stand.liste.filter((p) => p.farbe === f).length);
  return zaehl.indexOf(Math.min(...zaehl));
}

/**
 * Ein neues Profil, das sofort das aktive ist. Ist das Geraet voll, bleibt
 * alles, wie es ist (null). Gleiche Namen sind erlaubt, gleiche Name-Zahl-
 * Paare nicht: Dann bekommt das neue eine andere Zahl.
 */
export function anlegen(stand: Profile, neu: { id: string; name: string; zahl: number; farbe?: number; code?: Bildcode | null },
                        zahl: () => number, jetzt?: number): Profile | null {
  if (voll(stand) || !ID_FORM.test(neu.id) || finden(stand, neu.id) || !NAME_FORM.test(neu.name)) return null;
  const vergeben = stand.liste.filter((p) => p.name === neu.name).map((p) => p.zahl);
  const p: Profil = {
    id: neu.id, name: neu.name,
    zahl: vergeben.includes(neu.zahl) ? zahlWuerfeln(vergeben, zahl) : neu.zahl,
    farbe: neu.farbe ?? freieFarbe(stand),
    code: neu.code && istCode(neu.code) ? neu.code : null,
    ...(jetzt !== undefined ? { geaendert: jetzt } : {}),
  };
  return { ...stand, version: VERSION, aktiv: p.id, liste: [...stand.liste, p] };
}

export function waehlen(stand: Profile, id: string): Profile {
  return finden(stand, id) ? { ...stand, version: VERSION, aktiv: id } : stand;
}

/**
 * Nur hinter der Elternschranke (Plan, entschieden am 23.12.2026), damit
 * Geschwister sich nicht gegenseitig loeschen. Die Daten im Namensraum
 * loescht die Ablage - VOR diesem Schritt, siehe spiel/profil-ablage.ts.
 */
export function entfernen(stand: Profile, id: string): Profile {
  return { ...stand, version: VERSION,
           aktiv: stand.aktiv === id ? null : stand.aktiv,
           liste: stand.liste.filter((p) => p.id !== id) };
}

/**
 * Einen Eintrag uebernehmen, wie er von einem anderen Geraet kommt (ADR 0052):
 * Ersetzt den mit gleicher ID, sonst kommt er dazu. null: Das Geraet ist voll.
 * Gleiche Name-Zahl-Paare sind hier erlaubt - der Name gehoert dem Profil.
 */
export function uebernehmen(stand: Profile, eintrag: Profil): Profile | null {
  const p = profilAus(eintrag);
  if (!p) return null;
  if (finden(stand, p.id)) return { ...stand, version: VERSION, liste: stand.liste.map((q) => (q.id === p.id ? p : q)) };
  return voll(stand) ? null : { ...stand, version: VERSION, liste: [...stand.liste, p] };
}

export function aendern(stand: Profile, id: string, neu: Partial<Pick<Profil, "name" | "zahl" | "farbe" | "code">>, jetzt?: number): Profile {
  return { ...stand, version: VERSION,
           liste: stand.liste.map((p) => (p.id === id ? profilAus({ ...p, ...neu, ...(jetzt !== undefined ? { geaendert: jetzt } : {}) }) ?? p : p)) };
}

/** Auf einer Kachel in zwei Zeilen: "Flinker" / "Wolf 7". */
export function zeilen(p: Pick<Profil, "name" | "zahl">): [string, string] {
  const i = p.name.indexOf(" ");
  return i < 0 ? [p.name, String(p.zahl)] : [p.name.slice(0, i), `${p.name.slice(i + 1)} ${p.zahl}`];
}

/** Ohne Bildcode stimmt jede Eingabe - auch keine. */
export function codeStimmt(p: Profil, eingabe: readonly string[]): boolean {
  return !p.code || (eingabe.length === p.code.length && p.code.every((z, i) => eingabe[i] === z));
}

/**
 * Muss beim Start gewaehlt werden? Nicht, wenn es genau ein Profil ohne
 * Bildcode gibt - dann spielt dieses, wie vor den Profilen. Auch die
 * Messwerkzeuge kommen so ohne Umweg ins Menue.
 */
export function mussWaehlen(stand: Profile): boolean {
  return stand.liste.length > 1 || stand.liste.some((p) => p.code !== null);
}

// --- SPIELER 2 AM SELBEN GERAET (ADR 0083) ------------------------------------

/** Wen Spieler 2 waehlen kann: jedes Profil auf dem Geraet ausser dem, das als Spieler 1 spielt. */
export const mitspielerWahl = (stand: Profile, spieler1: string | null): Profil[] =>
  stand.liste.filter((p) => p.id !== spieler1);

/**
 * Gilt die Wahl fuer Spieler 2 noch? Nein, wenn das Profil geloescht ist oder
 * inzwischen selbst Spieler 1 spielt: Ein Profil bekommt nie zweimal Punkte
 * fuer denselben Lauf. null heisst: Spieler 2 spielt ohne Profil.
 */
export function mitspielerGilt(stand: Profile, spieler1: string | null, id: string | null): string | null {
  return id !== null && id !== spieler1 && finden(stand, id) ? id : null;
}

/**
 * Profile wiederfinden, deren Daten im Speicher liegen, die aber in der
 * Liste fehlen - weil die Liste kaputt war oder ein Loeschen mittendrin
 * abbrach. Sie bekommen einen neuen Namen; ihr Fortschritt ist wieder da.
 */
export function wiederfinden(stand: Profile, ids: readonly string[], zahl: () => number): Profile {
  let s = stand;
  for (const id of new Set(ids)) {
    if (finden(s, id) || !ID_FORM.test(id) || voll(s)) continue;
    const v = vorschlag(s, zahl);
    s = anlegen(s, { id, ...v }, zahl) ?? s;
  }
  return s.liste.length === stand.liste.length ? stand : { ...s, aktiv: stand.aktiv };
}

/**
 * Die Umstellung: Was vor den Profilen im Browser lag ("fehntjer-woelfe:
 * erfolge"), wird das erste Profil. Nur, solange es noch gar keine
 * Profilliste gab - danach waere ein alter Schluessel ein Ueberbleibsel.
 */
export function umstellen(stand: Profile, id: string, zahl: () => number, jetzt?: number): Profile {
  return anlegen(stand, { id, ...vorschlag(stand, zahl) }, zahl, jetzt) ?? stand;
}
