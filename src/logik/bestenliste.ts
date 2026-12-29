/**
 * DIE WELTWEITE BESTENLISTE - Rangfolge, Namen, Anzeige (ADR 0060).
 *
 * Eine Liste je Level, Leveldaten und Kategorie ("allein", "zuzweit"). Ein
 * Profil steht darin hoechstens einmal, mit seinem besten Lauf. Die Werte
 * eines Eintrags kommen aus dem Nachspielen auf dem Dienst, nie vom Geraet
 * (logik/lauf.ts).
 *
 * Reine Rechnung ohne Phaser, Browser oder Node: Spiel, Dienst und Pruefungen
 * benutzen dieselben Funktionen.
 */
import { alleNamen, GESPERRTE_ZAHLEN, ZAHL_BIS } from "./namen.ts";
import { LISTEN_LEVEL, RAENGE, type Kategorie, type Rang } from "./lauf.ts";
import { levelEintrag } from "./level-liste.ts";
import { startbar } from "./koop-stellen.ts";

export const LISTE_LAENGE = 10;
export const KATEGORIEN: readonly Kategorie[] = ["allein", "zuzweit"];

/** Was die Liste ueber einen Eintrag weiss. */
export interface Eintrag {
  readonly rang: Rang;
  readonly baelle: number;
  readonly zeitMs: number;
  /** Wann eingereicht (ms) - bei Gleichstand gewinnt, wer frueher da war. */
  readonly eingereicht: number;
}

/**
 * Welche Listen es gibt: je Level, das eine Liste hat, die Kategorien, in
 * denen man es spielen kann. Ein Level nur fuer zwei hat keine Liste "allein".
 */
export function listen(): Array<{ level: string; titel: string; kategorien: Kategorie[] }> {
  return LISTEN_LEVEL.map((level) => {
    const e = levelEintrag(level)!;
    return { level, titel: e.titel,
             kategorien: KATEGORIEN.filter((k) => startbar(e.daten, k === "zuzweit" ? 2 : 1)) };
  });
}

export const rangWert = (r: Rang): number => RAENGE.indexOf(r) + 1;
export const rangAusWert = (w: number): Rang | null => RAENGE[w - 1] ?? null;

/**
 * Wer steht weiter oben? Negativ: `a` vor `b`.
 *
 * Erst der Pokal (Platin vor Gold vor Silber vor Bronze), dann die Baelle,
 * dann die Zeit, zuletzt wer frueher eingereicht hat. So zaehlt zuerst, was
 * das Spiel als Ziel setzt - Platin ist Vollstaendigkeit (ADR 0026) -, und
 * unter gleich Vollstaendigen die Schnelligkeit.
 */
export function vergleichen(a: Eintrag, b: Eintrag): number {
  return rangWert(b.rang) - rangWert(a.rang) || b.baelle - a.baelle || a.zeitMs - b.zeitMs
    || a.eingereicht - b.eingereicht;
}

export const besser = (a: Eintrag, b: Eintrag): boolean => vergleichen(a, b) < 0;

let namen: ReadonlySet<string> | null = null;

/**
 * Der Name eines Profils, wie er in der Liste steht - nur wenn er aus den
 * Wortlisten kommt (ADR 0047) und seine Zahl erlaubt ist. Sonst null: Ein
 * Name, den kein Spiel wuerfeln kann, kommt nicht in eine oeffentliche Liste.
 */
export function listenName(profil: { name?: unknown; zahl?: unknown } | null | undefined): string | null {
  namen ??= new Set(alleNamen());
  const name = profil?.name, zahl = profil?.zahl;
  if (typeof name !== "string" || !namen.has(name)) return null;
  if (!Number.isInteger(zahl) || (zahl as number) < 1 || (zahl as number) > ZAHL_BIS
      || GESPERRTE_ZAHLEN.includes(zahl as number)) return null;
  return `${name} ${zahl as number}`;
}

/**
 * DIE UNTERSCHEIDUNGSNUMMER: vier Ziffern aus der Profil-ID.
 *
 * "Flinker Wolf 7" gibt es auf vielen Geraeten. In der Liste soll man sich
 * trotzdem wiederfinden und zwei gleiche Namen auseinanderhalten. Die ID
 * selbst wird nie gezeigt; aus ihr gerechnet (FNV-1a) ist die Nummer auf
 * jedem gekoppelten Geraet dieselbe. Gleiche Nummern bei gleichem Namen sind
 * moeglich, aber selten (1 zu 9000) - verwechselt werden kann nur der Name,
 * nicht der Eintrag.
 */
export function unterscheidung(id: string): string {
  let h = 0x811c9dc5;
  const t = `fehntjer-woelfe:liste:${id}`;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return String(1000 + (h % 9000));
}

/** "Flinker Wolf 7 · 4821" - oder der Ersatz, wenn der Name nicht aus den Listen kommt. */
export function anzeigeName(profil: { name?: unknown; zahl?: unknown } | null | undefined, id: string): string {
  return `${listenName(profil) ?? "Treuer Wolf"} · ${unterscheidung(id)}`;
}

/** 1:23,45 - Minuten, Sekunden, Hundertstel; unter einer Minute 23,45 s. */
export function listenZeit(ms: number): string {
  const h = Math.round(ms / 10), s = Math.floor(h / 100), rest = String(h % 100).padStart(2, "0");
  return s < 60 ? `${s},${rest} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")},${rest}`;
}

/** Was ein Lauf gerade ist - so, wie es ein Kind liest: als ganzer Satz, mit "Zeit" statt "Lauf". */
export type LaufStatus = "lokal" | "wartet" | "pruefen" | "eingetragen" | "ueberholt" | "abgelehnt";

export function statusText(s: LaufStatus): string {
  switch (s) {
    case "lokal": return "Deine Zeit ist noch nicht geschickt.";
    case "wartet": case "pruefen": return "Deine Zeit wird geprüft.";
    case "eingetragen": return "Deine Zeit steht in der Liste.";
    case "ueberholt": return "Deine bessere Zeit steht in der Liste.";
    case "abgelehnt": return "Diese Zeit zählt leider nicht.";
  }
}

/** Warum ein Lauf nicht anerkannt wurde - fuer Erwachsene, nicht fuer die Liste. */
export function grundText(grund: string | null | undefined): string {
  switch (grund) {
    case "leveldaten": return "Das Level hat sich seitdem geändert.";
    case "nicht-geschafft": return "Beim Prüfen kam der Wolf nicht ins Ziel.";
    case "laenge": return "Der Lauf ging über das Ziel hinaus.";
    case "zeit": return "Das Prüfen hat zu lange gedauert.";
    case "nicht-mehr-nachspielbar": return "Seit dem letzten Update lässt sich der Lauf nicht mehr prüfen.";
    case "pruefung-gescheitert": return "Die Prüfung hat mehrmals nicht geklappt.";
    default: return "Der Lauf ließ sich nicht prüfen.";
  }
}
