/**
 * WAS DER BETREIBER GEAENDERT HAT, AUF DEM GERAET (ADR 0096, Stufe 2). Ohne Phaser.
 *
 * Der Teil "betreiber" kommt nur vom Abgleich-Dienst (logik/betreiber.ts) und liegt wie
 * jeder Teil im Namensraum des Profils; das Spiel schreibt ihn nie selbst. Er gilt auch
 * offline weiter, bis der naechste Abgleich einen neueren bringt.
 *
 * Dazu der Teil "nachgespielt": was das Kind in einem Level gespielt hat, NACHDEM der
 * Betreiber dort einen Wert gesetzt hat - je Level und Nummer der Aenderung. Der geht
 * mit dem Abgleich wie die Erfolge (das Beste zaehlt).
 *
 * Kein Hinweis fuers Kind: Punkte, Name und Medaillen sind einfach so, wie sie gelten.
 */
import { betreiberLesen, nachgespieltFuer, nameZeilen, TEIL_BETREIBER, TEIL_NACHGESPIELT, type Betreiber, type Teil } from "../logik/betreiber.js";
import { zeilen, type Profil } from "../logik/profile.js";
import { eintragen, keine, lesen, type Erfolg, type Erfolge } from "../logik/erfolge.js";
import { aktiv, beiWechsel, profilTeilLesen, profilTeilSchreiben, teilLesen, teilSchreiben } from "./profil-ablage.js";

const ausText = (t: string | null): Betreiber | null => {
  if (!t) return null;
  try { return betreiberLesen(JSON.parse(t)); } catch { return null; }
};

let zwischen: { b: Betreiber | null } | null = null;
let nach: { e: Erfolge | null } | null = null;
beiWechsel(() => { zwischen = null; nach = null; });

/** Der Teil des aktiven Profils; null: kein Eingriff (oder unlesbar). */
export function betreiber(): Betreiber | null {
  zwischen ??= { b: ausText(teilLesen(TEIL_BETREIBER)) };
  return zwischen.b;
}
export const betreiberVon = (id: string): Betreiber | null => (id === aktiv().id ? betreiber() : ausText(profilTeilLesen(id, TEIL_BETREIBER)));

/** Was nach einem Eingriff gespielt wurde. null: eine neuere Fassung hat geschrieben (dann nur lesen). */
export function nachgespielt(): Erfolge | null {
  nach ??= { e: lesen(teilLesen(TEIL_NACHGESPIELT)) };
  return nach.e;
}
export const nachgespieltVon = (id: string): Erfolge | null =>
  (id === aktiv().id ? nachgespielt() : lesen(profilTeilLesen(id, TEIL_NACHGESPIELT)));

/**
 * Einen Lauf vermerken, wenn der Betreiber fuer dieses Level etwas gesetzt hat. true: es
 * wurde geschrieben (der Aufrufer stoesst den Abgleich an, wie bei den Erfolgen).
 */
export function nachgespieltMerken(teil: Teil, level: string, erfolg: Erfolg, id: string = aktiv().id): boolean {
  const schluessel = nachgespieltFuer(betreiberVon(id), teil, level);
  if (!schluessel) return false;
  const alt = nachgespieltVon(id);
  if (alt === null) return false;
  const neu = eintragen(alt ?? keine(), schluessel, erfolg, Date.now());
  if (id === aktiv().id) { nach = { e: neu }; return teilSchreiben(TEIL_NACHGESPIELT, JSON.stringify(neu)); }
  return profilTeilSchreiben(id, TEIL_NACHGESPIELT, JSON.stringify(neu));
}

/** Gutschriften minus Abzuege des Betreibers - zum Kontostand (logik/fanshop.ts). */
export const betreiberPunkte = (id: string = aktiv().id): number => betreiberVon(id)?.punkte ?? 0;

/** Der Name vom Betreiber, wenn es einen gibt; sonst null (dann gilt der gewuerfelte). */
export const betreiberName = (id: string = aktiv().id): string | null => betreiberVon(id)?.name?.text ?? null;

/** "Flinker Wolf 7" - oder der Name vom Betreiber. Fuer jede Stelle, an der das Spiel ein Profil nennt. */
export const profilName = (p: Pick<Profil, "id" | "name" | "zahl">): string => betreiberName(p.id) ?? `${p.name} ${p.zahl}`;

/** Auf einer Kachel in zwei Zeilen, wie logik/profile.ts `zeilen` - mit dem Namen vom Betreiber, wenn es einen gibt. */
export function profilZeilen(p: Pick<Profil, "id" | "name" | "zahl">): [string, string] {
  const b = betreiberName(p.id);
  return b ? nameZeilen(b) : zeilen(p);
}
