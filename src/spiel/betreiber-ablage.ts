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
 *
 * DIE SIGNATUR DES NAMENS (Stufe 3, ADR 0103): Hat der Bau einen oeffentlichen Schluessel
 * (VITE_BETREIBER_SCHLUESSEL), zeigt das Spiel den Namen vom Betreiber nur, wenn seine
 * Signatur stimmt; sonst den gewuerfelten. Die Pruefung (Web Crypto) ist asynchron: Sie laeuft
 * beim Start und nach jedem Abgleich (`namenPruefen`), das Ergebnis merkt sich das Geraet im
 * Speicher, und wer Namen zeigt, hoert mit `beiNamenGeprueft` zu. Ohne Schluessel im Bau wie
 * bisher: der Name ungeprueft.
 *
 * NAMEN IM TREFF (ADR 0103, Nachtrag): Online zu zweit schickt das Geraet seinen Namen vom
 * Betreiber samt Signatur im "hallo" mit, aber nur, wenn es ihn selbst geprueft hat
 * (`treffName`). Das andere Geraet zeigt ihn nur mit Schluessel im Bau und gueltiger Signatur
 * (`fremderName`) - anders als beim eigenen Namen auch dann nicht, wenn der Bau keinen
 * Schluessel hat. Sonst gilt der Name aus der Wortliste.
 */
import {
  betreiberLesen, nachgespieltFuer, nameKennung, nameSignaturGilt, nameZeilen, schluesselAus, TEIL_BETREIBER, TEIL_NACHGESPIELT,
  type Betreiber, type BetreiberName, type Teil,
} from "../logik/betreiber.js";
import { zeilen, type Profil } from "../logik/profile.js";
import { eintragen, keine, lesen, type Erfolg, type Erfolge } from "../logik/erfolge.js";
import { aktiv, beiWechsel, profile, profilTeilLesen, profilTeilSchreiben, teilLesen, teilSchreiben } from "./profil-ablage.js";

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

/** Die oeffentlichen Schluessel aus dem Bau. Leer: Namen gelten ungeprueft (wie vor Stufe 3). */
export const SCHLUESSEL = schluesselAus(import.meta.env.VITE_BETREIBER_SCHLUESSEL);
export const mitSchluessel = (): boolean => Object.keys(SCHLUESSEL).length > 0;

/** Kennung eines Namens samt Signatur -> gilt er? Nur im Speicher; ein Neustart prueft neu. */
const geprueft = new Map<string, boolean>();
const namenHoerer = new Set<() => void>();
/** Bescheid, wenn sich ergeben hat, dass ein Name gilt (dann neu zeichnen). */
export function beiNamenGeprueft(tun: () => void): () => void { namenHoerer.add(tun); return () => namenHoerer.delete(tun); }

/** Einen Namen pruefen (auch den eines anderen Geraets im Treff). Ohne Schluessel im Bau: gilt. */
export async function nameGilt(n: BetreiberName): Promise<boolean> {
  if (!mitSchluessel()) return true;
  const k = nameKennung(n);
  const schon = geprueft.get(k);
  if (schon !== undefined) return schon;
  const ok = await nameSignaturGilt(n, SCHLUESSEL).catch(() => false);
  geprueft.set(k, ok);
  return ok;
}

/** Die Namen aller Profile auf dem Geraet pruefen. Ergibt sich dabei ein gueltiger, sagt es `beiNamenGeprueft` Bescheid. */
export async function namenPruefen(): Promise<void> {
  if (!mitSchluessel()) return;
  let neu = false;
  for (const p of profile().liste) {
    const n = betreiberVon(p.id)?.name;
    if (!n || geprueft.has(nameKennung(n))) continue;
    if (await nameGilt(n)) neu = true;
  }
  if (neu) for (const h of [...namenHoerer]) h();
}

/** Der Name vom Betreiber, wie er im Teil steht, auch ungeprueft. Nur, um ihn aus Fehlerberichten herauszuhalten. */
export const betreiberNameRoh = (id: string = aktiv().id): string | null => betreiberVon(id)?.name?.text ?? null;

/** Namen, die andere Geraete im Treff geschickt haben, auch ungepruefte: nur, um sie aus Fehlerberichten herauszuhalten. */
const fremde: string[] = [];
export const fremdeNamenRoh = (): readonly string[] => fremde;
const laeuft = new Set<string>();

/**
 * DER NAME EINES ANDEREN GERAETS im Treff (ADR 0103, Nachtrag): der Text, wenn der Bau einen
 * Schluessel hat und die Signatur stimmt; sonst null (dann gilt seine Wortliste). Noch nicht
 * geprueft: erst einmal null, die Pruefung laeuft an, und `gilt` kommt, sobald sich ergeben hat,
 * dass er gilt. Die Namensregel prueft schon der Leser (`treffNameAus`) und `nameSignaturGilt`
 * noch einmal.
 */
export function fremderName(n: BetreiberName | null | undefined, gilt: () => void): string | null {
  if (!n || !n.signatur || !mitSchluessel()) return null;
  if (!fremde.includes(n.text)) { fremde.push(n.text); if (fremde.length > 20) fremde.shift(); }
  const k = nameKennung(n), ok = geprueft.get(k);
  if (ok === undefined && !laeuft.has(k)) {
    laeuft.add(k);
    void nameGilt(n).then((g) => { laeuft.delete(k); if (g) gilt(); });
  }
  return ok ? n.text : null;
}

/**
 * Was dieses Geraet im "hallo" ueber sich sagt: sein Name vom Betreiber samt Signatur, nur mit
 * Schluessel im Bau und nur, wenn die eigene Pruefung schon ergeben hat, dass er gilt. Sonst null.
 */
export function treffName(id: string = aktiv().id): BetreiberName | null {
  const n = betreiberVon(id)?.name;
  return n?.signatur && mitSchluessel() && betreiberName(id) === n.text ? n : null;
}

/**
 * Der Name vom Betreiber, wenn es einen gibt und er gilt; sonst null (dann gilt der gewuerfelte).
 * Mit Schluessel im Bau: nur mit gueltiger Signatur. Noch nicht geprueft: erst einmal null, die
 * Pruefung laeuft an und meldet sich ueber `beiNamenGeprueft`.
 */
export function betreiberName(id: string = aktiv().id): string | null {
  const n = betreiberVon(id)?.name;
  if (!n) return null;
  if (!mitSchluessel()) return n.text;
  const ok = geprueft.get(nameKennung(n));
  if (ok === undefined) void namenPruefen();
  return ok ? n.text : null;
}

/** "Flinker Wolf 7" - oder der Name vom Betreiber. Fuer jede Stelle, an der das Spiel ein Profil nennt. */
export const profilName = (p: Pick<Profil, "id" | "name" | "zahl">): string => betreiberName(p.id) ?? `${p.name} ${p.zahl}`;

/** Auf einer Kachel in zwei Zeilen, wie logik/profile.ts `zeilen` - mit dem Namen vom Betreiber, wenn es einen gibt. */
export function profilZeilen(p: Pick<Profil, "id" | "name" | "zahl">): [string, string] {
  const b = betreiberName(p.id);
  return b ? nameZeilen(b) : zeilen(p);
}
