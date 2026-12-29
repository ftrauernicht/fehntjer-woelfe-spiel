/**
 * WAS DAS HAUPTMENUE ENTSCHEIDET - ohne Phaser (ADR 0006, ADR 0045).
 *
 * Die Szene (spiel/szene-menue.ts) zeichnet nur und reicht Tasten weiter.
 * Was "Weiter" startet, welche Aufgabe die
 * Elternschranke stellt und wohin eine Pfeiltaste springt, steht hier und
 * laesst sich ohne Browser pruefen (werkzeug/menue-pruefen.mjs).
 */
import { weiterBei, type Erfolge } from "./erfolge.ts";

/** Noch nichts geschafft: Dann heisst die Kachel "Los!" und beginnt vorn. */
export function weiterKachel(stand: Erfolge, reihe: readonly string[]): { wort: "Weiter" | "Los!"; level: string } {
  return Object.keys(stand.level).some((n) => reihe.includes(n))
    ? { wort: "Weiter", level: weiterBei(stand, reihe) }
    : { wort: "Los!", level: reihe[0]! };
}

// --- DIE ELTERNSCHRANKE ------------------------------------------------------

/** Die Aufgabe der Elternschranke: eine Zahl, die als Wort dasteht und in Ziffern getippt wird. */
export interface Aufgabe { readonly zahl: number }

const EINER = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"] as const;
const ZEHNER = ["", "zehn", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"] as const;
const ZEHN_BIS_NEUNZEHN = ["zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"] as const;

/** 1 bis 99 als Wort, wie man es schreibt: "eins", "zwölf", "siebenundvierzig". */
function unterHundert(n: number): string {
  if (n === 1) return "eins";
  if (n < 10) return EINER[n]!;
  if (n < 20) return ZEHN_BIS_NEUNZEHN[n - 10]!;
  const e = n % 10, z = Math.floor(n / 10);
  return e ? `${EINER[e]!}und${ZEHNER[z]!}` : ZEHNER[z]!;
}

/**
 * Eine Zahl von 1 bis 9999 als ein Wort, klein und zusammengeschrieben wie im
 * Duden: 3047 heisst "dreitausendsiebenundvierzig". Tausend und Hundert mit
 * "ein" davor (eintausend, einhundert), weil das beim Lesen eindeutiger ist.
 */
export function zahlwort(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 9999) throw new RangeError(`zahlwort: ${n} liegt nicht zwischen 1 und 9999`);
  const t = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, r = n % 100;
  return (t ? `${EINER[t]!}tausend` : "") + (h ? `${EINER[h]!}hundert` : "") + (r ? unterHundert(r) : "");
}

/**
 * Eine vierstellige Zahl, ausgeschrieben, in Ziffern zu tippen (ADR 0074).
 * Die Rechenaufgabe davor (14 × 7) loeste ein Zehnjaehriger in Sekunden:
 * Kopfrechnen ueben Kinder taeglich in der Schule. Lange Zahlwoerter lesen
 * sie zuletzt sicher, und gerade an zwei Stellen stolpern sie: an der
 * vertauschten Reihenfolge von Einern und Zehnern ("siebenundvierzig" ist
 * 47, nicht 74) und an der Null, die im Wort nicht vorkommt
 * ("dreitausendsiebenundvierzig" ist 3047). Darum hat jede Zahl ein "und"
 * in den letzten beiden Stellen, und in jeder vierten fehlen die Hunderter.
 * Ein Erwachsener liest das Wort und tippt vier Ziffern, ohne zu rechnen.
 *
 * `zahl` liefert [0, 1) - die Szene gibt den Zufall des Browsers, die
 * Pruefung eine feste Folge. Mit der Simulation hat das nichts zu tun: Deren
 * Zufall (logik/zufall.ts) wird hier nicht beruehrt.
 *
 * `nicht`: die letzte Aufgabe. Die naechste ist eine andere - wer falsch
 * geraten hat, soll nicht dieselbe Aufgabe gleich noch einmal raten koennen
 * (Testrunde 29.12.2026). Liefert `zahl` stur dasselbe, kommt nach einigen
 * Versuchen die Nachbarzahl.
 */
export function aufgabeZiehen(zahl: () => number, nicht: Aufgabe | null = null): Aufgabe {
  const ziehen = (von: number, bis: number) => von + Math.min(bis - von, Math.floor(zahl() * (bis - von + 1)));
  for (let i = 0; i < 8; i++) {
    const t = ziehen(1, 9), h = zahl() < 0.25 ? 0 : ziehen(1, 9), z = ziehen(2, 9), e = ziehen(1, 9);
    const f = { zahl: t * 1000 + h * 100 + z * 10 + e };
    if (!nicht || f.zahl !== nicht.zahl) return f;
  }
  const n = nicht!.zahl;
  return { zahl: n % 10 === 9 ? n - 8 : n + 1 };
}

export const aufgabeText = (f: Aufgabe): string => zahlwort(f.zahl);

/** Laenger als die Zahl werden kann, waechst die Eingabe nicht. */
export const EINGABE_STELLEN = 4;

export function tippen(eingabe: string, ziffer: number): string {
  if (!Number.isInteger(ziffer) || ziffer < 0 || ziffer > 9 || eingabe.length >= EINGABE_STELLEN) return eingabe;
  return eingabe === "0" ? String(ziffer) : eingabe + ziffer;
}

export const richtig = (f: Aufgabe, eingabe: string): boolean => /^\d+$/.test(eingabe) && Number(eingabe) === f.zahl;

// --- PFEILTASTEN ZWISCHEN KNOEPFEN -------------------------------------------

export type Richtung = "links" | "rechts" | "hoch" | "runter";
export interface Punkt { readonly x: number; readonly y: number }
const ACHSE: Record<Richtung, readonly [number, number]> = { links: [-1, 0], rechts: [1, 0], hoch: [0, -1], runter: [0, 1] };

/**
 * Welcher Knopf liegt in dieser Richtung am naechsten? Nach dem Ort auf dem
 * Bildschirm statt nach einer Reihenfolge: So bleibt jede Seite mit Pfeilen
 * bedienbar, auch wenn spaeter Kacheln dazukommen. Seitlicher Versatz zaehlt
 * doppelt, damit "rechts" den Nachbarn in derselben Reihe meint und nicht den
 * schraeg darunter. Was weiter seitlich als voraus liegt (mehr als 45 Grad),
 * liegt nicht "rechts": Sonst sprang "rechts" von der letzten Kachel hoch aufs
 * Zahnrad. Gibt es in der Richtung nichts, bleibt die Wahl stehen.
 */
export function naechster(knoepfe: readonly Punkt[], von: number, richtung: Richtung): number {
  const v = knoepfe[von];
  if (!v) return von;
  const [ax, ay] = ACHSE[richtung];
  let best = von, bestWert = Infinity;
  for (const [i, k] of knoepfe.entries()) {
    const dx = k.x - v.x, dy = k.y - v.y;
    const vor = dx * ax + dy * ay, seit = Math.abs(dx * ay) + Math.abs(dy * ax);
    if (i === von || vor <= 1 || seit > vor) continue;
    const wert = vor + 2 * seit;
    if (wert < bestWert) { bestWert = wert; best = i; }
  }
  return best;
}
