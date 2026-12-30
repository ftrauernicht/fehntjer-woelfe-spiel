/**
 * EINE QUIZFRAGE - was jedes Fach liefert, ohne Phaser (ADR 0006, ADR 0087).
 *
 * Mathe erzeugt seine Fragen aus Regeln (logik/quiz-mathe.ts), Fussball nimmt
 * sie aus einem handgeschriebenen Katalog (logik/quiz-fussball.ts). Die
 * Quiz-Szene kennt nur diese Form: Frage, drei Antworten, welche stimmt, ein
 * Satz fuer "So geht's" und auf Wunsch ein Bild.
 *
 * DAS FACH STEHT VON ANFANG AN DABEI: Deutsch und Englisch sind eingeplant
 * (Entscheidung vom 29.12.2026). Ein neues Fach soll nur neue Eintraege
 * brauchen, keinen Umbau der Lernkartei oder der Ablage.
 */

/** Alle vorgesehenen Faecher. Gestellt werden heute nur die in GESTELLT. */
export const FAECHER = ["mathe", "fussball", "deutsch", "englisch"] as const;
export type Fach = (typeof FAECHER)[number];
export const GESTELLT: readonly Fach[] = ["mathe", "fussball"];

/**
 * Die Klasse als Zahl: 0 ist Kita und Vorschule, 5 steht fuer die Klassen 5
 * und 6. Mehr braucht es nicht - die Klasse passt zum Lehrplan und verraet
 * weniger ueber ein Kind als ein Alter (Plan, ADR 0087).
 */
export const STUFEN = [0, 1, 2, 3, 4, 5] as const;
export type Stufe = (typeof STUFEN)[number];
export const istStufe = (v: unknown): v is Stufe => typeof v === "number" && (STUFEN as readonly number[]).includes(v);

/** Kurz, fuer Knoepfe. */
export const STUFE_KURZ: Readonly<Record<Stufe, string>> = { 0: "Vorschule", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5–6" };
/** Im Satz: "Klasse 2", "Vorschule". */
export const stufeText = (s: Stufe): string => (s === 0 ? "Vorschule" : `Klasse ${STUFE_KURZ[s]}`);

/** Was zur Frage gezeichnet wird. Gezeichnet wird in der Szene, hier steht nur, was. */
export type Bild =
  /** So viele Baelle, in Zehnerreihen. */
  | { readonly art: "baelle"; readonly anzahl: number }
  /** Zwei Gruppen Baelle mit einem Plus dazwischen. */
  | { readonly art: "plus"; readonly links: number; readonly rechts: number }
  /** Zwei Gruppen Woelfe nebeneinander: Wo sind mehr? */
  | { readonly art: "vergleich"; readonly links: number; readonly rechts: number }
  /** Eine Uhr mit Zeigern. */
  | { readonly art: "uhr"; readonly stunde: number; readonly minute: number }
  /** Ein Bild aus dem Katalog, ueber seinen Schluessel (logik/quiz-fussball.ts). */
  | { readonly art: "schluessel"; readonly name: string };

export interface Frage {
  /**
   * Eindeutig fuer genau diese Frage ("m2:7·8", "fb-regeln-004"). Kuerzlich
   * gestellte IDs ruhen eine Weile (logik/quiz.ts, `zuletzt`).
   */
  readonly id: string;
  /**
   * Die Karte der Lernkartei. Bei Fussball dieselbe wie `id`. Bei Mathe die
   * Aufgabenart ("m2-einmaleins"): Eine erzeugte Aufgabe kommt nie genau so
   * wieder, aber wer beim Einmaleins danebenliegt, bekommt das Einmaleins
   * bald wieder.
   */
  readonly karte: string;
  readonly fach: Fach;
  readonly stufe: Stufe;
  readonly frage: string;
  /** Immer genau drei, gemischt, keine doppelt. */
  readonly antworten: readonly string[];
  /** Welche der drei stimmt (0 bis 2). */
  readonly richtig: number;
  /** Ein kurzer Satz fuer "So geht's". */
  readonly erklaerung: string;
  readonly bild?: Bild;
  /**
   * Nur Mathe, fuer werkzeug/quiz-pruefen.mjs: die Rechnung als Text, den
   * die Pruefung selbst ausrechnet (ohne den Generator zu fragen), die Werte
   * hinter den drei Antworten und der groesste erlaubte Wert.
   */
  readonly pruefung?: {
    readonly term?: string; readonly werte: readonly number[]; readonly wert: number; readonly hoechstens: number;
    /** Ohne Einheit ist es eine reine Zahl und muss im Zahlenraum der Klasse liegen (quiz-mathe.ts, ZAHLENRAUM). */
    readonly einheit?: string;
  };
}

/** Grosse Zahlen mit Leerzeichen in Dreiergruppen (DIN 5008), ab fuenf Stellen: 4250, 45 300. Ein Leerzeichen, das nicht umbricht. */
export function zahlText(n: number): string {
  const t = String(Math.abs(Math.trunc(n)));
  const mit = t.length < 5 ? t : t.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return n < 0 ? `−${mit}` : mit;
}

/** Cent als Euro mit Komma: 430 -> "4,30 €". */
export const euroText = (cent: number): string =>
  `${zahlText(Math.floor(cent / 100))},${String(cent % 100).padStart(2, "0")}\u00a0€`;

/** Minuten nach Mitternacht als Uhrzeit: 210 -> "3:30 Uhr". */
export const uhrText = (minuten: number): string =>
  `${Math.floor(minuten / 60)}:${String(minuten % 60).padStart(2, "0")}\u00a0Uhr`;

/** Fisher-Yates mit dem Zufall des Aufrufers - mit festem Startwert immer dieselbe Folge. */
export function mischen<T>(liste: readonly T[], z: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(z() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Eine ganze Zahl von a bis b, beide eingeschlossen. */
export const ganzZwischen = (a: number, b: number, z: () => number): number => a + Math.floor(z() * (b - a + 1));
