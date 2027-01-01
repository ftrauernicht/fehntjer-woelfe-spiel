/**
 * DIE RUECKFRAGENUMMER (ADR 0096, Antwort 11; ADR 0103). Reine Rechnung, ohne Browser.
 *
 * Eltern finden sie im Elternbereich beim Profil und koennen sie dem Betreiber nennen, wenn
 * sie Hilfe brauchen. Mit ihr findet er das Profil im Leitstand, ohne dass jemand einen Namen
 * oder gar einen Klarnamen sagen muss.
 *
 *   neun Ziffern, vorgelesen in drei Gruppen: "482 917 305"
 *   acht davon Zufall, die neunte eine Pruefziffer (Verfahren nach Damm): Ein Zahlendreher
 *   oder eine verhoerte Ziffer faellt schon beim Eintippen auf, statt ein fremdes Profil zu
 *   treffen
 *   10^8 Moeglichkeiten; die Suche im Leitstand ist gebremst und steht im Protokoll. Raten,
 *   um fremde Profile aufzuzaehlen, lohnt sich darum nicht
 *   neu erzeugt, sobald die Eltern sie zum ersten Mal ansehen, und jederzeit durch eine neue
 *   ersetzbar ("Neue Nummer"): Die alte findet dann nichts mehr
 *
 * Sie liegt als Teil "rueckfrage" im Stand des Profils und kommt mit dem Abgleich zum Dienst.
 * Zwei Geraete mit verschiedenen Nummern: Es gilt die juengere (Zusammenfuehren nach
 * `geaendert`, logik/abgleich.ts). Ohne "Online" bleibt sie auf dem Geraet und nuetzt nichts.
 */

export const TEIL_RUECKFRAGE = "rueckfrage";
export const RUECKFRAGE_VERSION = 1;
export const RUECKFRAGE_STELLEN = 9;
/** So viele verschiedene Nummern gibt es (ohne die Pruefziffer). */
export const RUECKFRAGE_RAUM = 100_000_000;

export interface Rueckfrage {
  readonly version: number;
  /** Neun Ziffern, ohne Leerzeichen. */
  readonly nummer: string;
  readonly geaendert: number;
}

/** Die Tafel nach H. Michael Damm (2004): erkennt jede einzelne falsche Ziffer und jeden Dreher benachbarter Ziffern. */
const DAMM = [
  [0, 3, 1, 7, 5, 9, 8, 6, 4, 2], [7, 0, 9, 2, 1, 5, 4, 8, 6, 3], [4, 2, 0, 6, 8, 7, 1, 3, 5, 9], [1, 7, 5, 0, 9, 8, 3, 4, 2, 6],
  [6, 1, 2, 3, 0, 4, 5, 9, 7, 8], [3, 6, 7, 4, 2, 0, 9, 5, 8, 1], [5, 8, 6, 9, 7, 2, 0, 1, 3, 4], [8, 9, 4, 5, 3, 6, 2, 0, 1, 7],
  [9, 4, 3, 8, 6, 1, 7, 2, 0, 5], [2, 5, 8, 1, 4, 3, 6, 7, 9, 0],
] as const;

export function dammZiffer(ziffern: string): number {
  let z = 0;
  for (const c of ziffern) z = DAMM[z]![Number(c)]!;
  return z;
}

/** Stimmt die Nummer samt Pruefziffer? */
export const rueckfrageGilt = (n: unknown): n is string =>
  typeof n === "string" && /^\d{9}$/.test(n) && dammZiffer(n) === 0;

/** Aus einer Zufallszahl 0 .. RUECKFRAGE_RAUM-1 (das Geraet nimmt crypto.getRandomValues). */
export function rueckfrageAus(zufall: number, jetzt: number): Rueckfrage {
  const acht = String(Math.abs(Math.floor(zufall)) % RUECKFRAGE_RAUM).padStart(8, "0");
  return { version: RUECKFRAGE_VERSION, nummer: acht + String(dammZiffer(acht)), geaendert: jetzt };
}

/** Den Teil lesen (geparstes JSON). null: keiner oder kaputt. */
export function rueckfrageLesen(roh: unknown): Rueckfrage | null {
  const r = roh as Partial<Rueckfrage> | null;
  if (!r || typeof r !== "object" || !rueckfrageGilt(r.nummer)) return null;
  if (typeof r.version === "number" && r.version > RUECKFRAGE_VERSION) return null;
  return { version: RUECKFRAGE_VERSION, nummer: r.nummer, geaendert: typeof r.geaendert === "number" && Number.isFinite(r.geaendert) ? r.geaendert : 0 };
}

/** Zum Vorlesen: "482 917 305". */
export const rueckfrageText = (n: string): string => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;

/**
 * Was der Betreiber eintippt, so wie er es gehoert hat: Leerzeichen, Bindestriche und Punkte
 * zaehlen nicht. null: keine neun Ziffern. "falsch": neun Ziffern, aber die Pruefziffer passt nicht.
 */
export function rueckfrageEingabe(text: unknown): string | "falsch" | null {
  if (typeof text !== "string") return null;
  const n = text.replace(/[\s.\-/]/g, "");
  if (!/^\d{9}$/.test(n)) return null;
  return rueckfrageGilt(n) ? n : "falsch";
}
