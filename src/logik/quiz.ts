/**
 * DAS BONUS-QUIZ - Regeln, Lernkartei, Tagesgrenze, ohne Phaser (ADR 0087).
 *
 * Nach einem geschafften Lauf allein darf ein Kind fuenf Fragen beantworten.
 * Jede richtige bringt 4 % auf die Punkte DIESES Laufs, Shop-Punkte, nie
 * Bestenliste. Wer danebenliegt, verliert nichts und sieht "Fast! So geht's".
 *
 * Gespeichert wird zweierlei, an zwei Stellen:
 *
 *   Teil "quiz"     Klasse, Jugend, Mischung, Lernkartei, Wochenuebersicht
 *                   (spiel/quiz-ablage.ts). Beim Abgleich gilt der juengere
 *                   Stand (logik/abgleich.ts) - eine Lernkartei laesst sich
 *                   nicht ohne Frage vereinigen, und sie zu verlieren kostet
 *                   nur ein paar Wiederholungen.
 *   Teil "fanshop"  das Bonuskonto (logik/fanshop.ts): eine Menge, die beim
 *                   Abgleich nichts verliert und nichts doppelt zaehlt. Aus ihr
 *                   kommt auch, wie viele Bonusrunden heute schon gespielt sind.
 */
import { bonusJeTag, bonusRunden, type FanshopStand } from "./fanshop.ts";
import { alsFrage, JUGENDEN, passtZu, stellbar, type FussballFrage, type Jugend } from "./quiz-fussball.ts";
import { FAECHER, istStufe, mischen, type Fach, type Frage, type Stufe } from "./quiz-frage.ts";
import { matheFrage, matheKarten, karteLesen } from "./quiz-mathe.ts";

export const FRAGEN_JE_RUNDE = 5;
/** Je richtige Antwort so viel Prozent auf die Punkte des Laufs. Fuenf richtige: +20 %. */
export const BONUS_PROZENT = 4;
/** Hoechstens so viele Bonusrunden am Tag je Profil (Entscheidung vom 29.12.2026). Danach nur Ueben. */
export const BONUS_RUNDEN_TAG = 10;

// --- DER BONUS ---------------------------------------------------------------------

/**
 * Wie viel Bonus `richtig` richtige Antworten bringen, wenn der Lauf
 * `laufPunkte` gebracht hat.
 *
 * GERUNDET WIRD DIE SUMME, kaufmaennisch, und jede richtige Antwort bringt
 * mindestens einen Punkt: max(richtig, rund(laufPunkte * 4 % * richtig)).
 * Je Antwort einzeln zu runden haette bei kleinen Laeufen nichts gebracht
 * (37 Punkte: 1,48 -> 1, fuenfmal 1 = 5 statt 7). Die Untergrenze sorgt
 * dafuer, dass ein Kind, das richtig antwortet, das auch am Zaehler sieht -
 * auch nach einem Lauf, der nur die 2 Abschlusspunkte brachte. Jede weitere
 * richtige Antwort bringt so immer mindestens einen Punkt mehr.
 * Gerechnet in ganzen Zahlen, damit keine Kommastelle anders rundet.
 */
export function bonusFuer(laufPunkte: number, richtig: number): number {
  const l = Math.max(0, Math.floor(laufPunkte)), r = Math.max(0, Math.min(FRAGEN_JE_RUNDE, Math.floor(richtig)));
  if (l === 0 || r === 0) return 0;
  return Math.max(r, Math.floor((2 * l * r * BONUS_PROZENT + 100) / 200));
}

// --- DER TAG -------------------------------------------------------------------------

/** Ein Tag als JJJJMMTT nach der Uhr des Geraets (Ortszeit). */
export const tagAus = (d: { getFullYear(): number; getMonth(): number; getDate(): number }): string =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

const alsDatum = (tag: string): number => Date.UTC(Number(tag.slice(0, 4)), Number(tag.slice(4, 6)) - 1, Number(tag.slice(6, 8)));
/** Tage zwischen zwei JJJJMMTT, b minus a. */
export const tageZwischen = (a: string, b: string): number => Math.round((alsDatum(b) - alsDatum(a)) / 86_400_000);
/** Der Tag `n` Tage nach `tag` (n darf negativ sein). */
export const tagPlus = (tag: string, n: number): string => {
  const d = new Date(alsDatum(tag) + n * 86_400_000);
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
};

/** So weit darf ein gespeicherter Tag vor der Uhr liegen und trotzdem zaehlen. */
export const VORAUS_HOECHSTENS = 2;

/**
 * WELCHER TAG GILT? Die Grenze von zehn Runden gilt je Kalendertag nach der
 * Uhr des Geraets. Stellt ein Kind die Uhr zurueck, waere gestern wieder
 * frei. Darum gilt der spaeteste Tag, an dem schon eine Bonusrunde steht,
 * wenn er nach der Uhr liegt: Wer heute zehn gespielt und die Uhr auf gestern
 * gestellt hat, ist weiter bei "heute", und die zehn sind voll.
 *
 * Liegt ein Tag mehr als VORAUS_HOECHSTENS Tage voraus, zaehlt er nicht: Das
 * ist eher ein anderes Geraet mit falscher Uhr als ein Trick, und er soll das
 * Quiz nicht auf Wochen sperren. Wer die Uhr erst vor- und dann zurueckdreht,
 * gewinnt damit hoechstens einmal zehn Runden. Fuer ein Kinderspiel reicht
 * das; eine sichere Uhr gibt es im Browser ohne Server nicht (ADR 0087).
 */
export function geltenderTag(uhr: string, s: FanshopStand): string {
  let tag = uhr;
  for (const t of bonusJeTag(s).keys()) {
    const voraus = tageZwischen(uhr, t);
    if (voraus > 0 && voraus <= VORAUS_HOECHSTENS && t > tag) tag = t;
  }
  return tag;
}

/** Wie viele Bonusrunden heute noch gehen. */
export const restHeute = (s: FanshopStand, tag: string): number => Math.max(0, BONUS_RUNDEN_TAG - bonusRunden(s, tag));

/** Was vor der Runde gilt. */
export type Lage =
  | { readonly art: "bonus"; readonly rest: number }
  /** Der Lauf brachte keine Punkte: Ueben geht, Bonus gibt es nicht. */
  | { readonly art: "keine-punkte"; readonly rest: number }
  /** Heute schon zehn: nur Ueben. */
  | { readonly art: "grenze" };

export function lage(laufPunkte: number, s: FanshopStand, tag: string): Lage {
  const rest = restHeute(s, tag);
  if (rest === 0) return { art: "grenze" };
  return laufPunkte > 0 ? { art: "bonus", rest } : { art: "keine-punkte", rest };
}

// --- DER STAND IM PROFIL (Teil "quiz") ---------------------------------------------------

export const VERSION = 1;
export const MISCHUNGEN = ["mathe", "fussball", "beides"] as const;
export type Mischung = (typeof MISCHUNGEN)[number];

/**
 * Eine Karte der Lernkartei (Leitner): in welchem Kasten (1 bis 5) und ab
 * welcher Runde sie wieder dran ist. Das Fach steht dabei, damit Deutsch und
 * Englisch spaeter nur neue Karten sind.
 */
export interface Karte { readonly fach: Fach; readonly kasten: number; readonly ab: number }

/** Eine Zeile der Wochenuebersicht: Runden (mit Ueben), Fragen, richtig. */
export interface Tageswerte { readonly runden: number; readonly fragen: number; readonly richtig: number }

export interface QuizStand {
  readonly version: number;
  /** null: noch nicht angegeben - beim ersten Quiz fragt das Spiel einmal. */
  readonly klasse: Stufe | null;
  /** null: aus der Klasse abgeleitet (`jugendAus`). Eltern koennen sie festlegen. */
  readonly jugend: Jugend | null;
  readonly mischung: Mischung;
  /** Gezaehlte Runden, Ueben eingeschlossen: die Uhr der Lernkartei. */
  readonly runde: number;
  readonly karten: Readonly<Record<string, Karte>>;
  /** Zuletzt gestellte Fragen, neueste zuerst: Sie ruhen eine Weile. */
  readonly zuletzt: readonly string[];
  /** Die letzten Antworten als "1" (richtig) und "0", neueste hinten. Fuer die Anpassung. */
  readonly verlauf: string;
  /** JJJJMMTT -> Werte, die letzten Tage. */
  readonly tage: Readonly<Record<string, Tageswerte>>;
  readonly geaendert?: number;
}

/** Leitner: so viele Runden ruht eine Karte je Kasten. Kasten 1 kommt gleich in der naechsten Runde wieder. */
export const PAUSE_JE_KASTEN: readonly number[] = [0, 1, 2, 4, 8, 16];
export const ZULETZT_HOECHSTENS = 40;
export const VERLAUF_LAENGE = 12;
/** Nicht mehr Karten, damit ein Profil klein bleibt (Abgleich: 64 KB). Zuerst gehen die sichersten. */
export const KARTEN_HOECHSTENS = 400;
export const TAGE_HOECHSTENS = 14;

export const leer = (): QuizStand =>
  ({ version: VERSION, klasse: null, jugend: null, mischung: "beides", runde: 0, karten: {}, zuletzt: [], verlauf: "", tage: {} });

const ganzAb0 = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;

/** Aus dem Speichertext, nachsichtig: Kaputtes heisst Voreinstellung. null: eine neuere Fassung hat geschrieben. */
export function lesen(text: string | null): QuizStand | null {
  if (!text) return leer();
  let roh: Record<string, unknown>;
  try { roh = JSON.parse(text) as typeof roh; } catch { return leer(); }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return leer();
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  const karten: Record<string, Karte> = {};
  if (roh.karten && typeof roh.karten === "object" && !Array.isArray(roh.karten))
    for (const [id, k] of Object.entries(roh.karten as Record<string, unknown>)) {
      const a = Array.isArray(k) ? k : null;
      if (a && FAECHER.includes(a[0] as Fach) && Number.isInteger(a[1]) && a[1] >= 1 && a[1] <= 5 && ganzAb0(a[2]) && /^[a-z0-9:-]+$/i.test(id))
        karten[id] = { fach: a[0] as Fach, kasten: a[1] as number, ab: a[2] as number };
    }
  const tage: Record<string, Tageswerte> = {};
  if (roh.tage && typeof roh.tage === "object" && !Array.isArray(roh.tage))
    for (const [t, w] of Object.entries(roh.tage as Record<string, unknown>))
      if (/^\d{8}$/.test(t) && Array.isArray(w) && w.length === 3 && w.every(ganzAb0))
        tage[t] = { runden: w[0] as number, fragen: w[1] as number, richtig: Math.min(w[1] as number, w[2] as number) };
  return {
    version: VERSION,
    klasse: istStufe(roh.klasse) ? roh.klasse : null,
    jugend: JUGENDEN.includes(roh.jugend as Jugend) ? roh.jugend as Jugend : null,
    mischung: MISCHUNGEN.includes(roh.mischung as Mischung) ? roh.mischung as Mischung : "beides",
    runde: ganzAb0(roh.runde) ? roh.runde : 0,
    karten,
    zuletzt: Array.isArray(roh.zuletzt) ? roh.zuletzt.filter((x): x is string => typeof x === "string").slice(0, ZULETZT_HOECHSTENS) : [],
    verlauf: typeof roh.verlauf === "string" && /^[01]*$/.test(roh.verlauf) ? roh.verlauf.slice(-VERLAUF_LAENGE) : "",
    tage,
    ...(typeof roh.geaendert === "number" && Number.isFinite(roh.geaendert) ? { geaendert: roh.geaendert } : {}),
  };
}

/** Zum Speichern. Karten und Tage kompakt als Listen. */
export function alsText(s: QuizStand, jetzt: number): string {
  return JSON.stringify({
    version: VERSION, klasse: s.klasse, jugend: s.jugend, mischung: s.mischung, runde: s.runde,
    karten: Object.fromEntries(Object.entries(s.karten).sort().map(([id, k]) => [id, [k.fach, k.kasten, k.ab]])),
    zuletzt: s.zuletzt, verlauf: s.verlauf,
    tage: Object.fromEntries(Object.entries(s.tage).sort().map(([t, w]) => [t, [w.runden, w.fragen, w.richtig]])),
    geaendert: jetzt,
  });
}

// --- KLASSE UND JUGEND ----------------------------------------------------------------------

/**
 * Die Altersklasse aus der Klasse (Plan): Vorschule G, Klasse 1-2 F,
 * Klasse 3-4 E, Klasse 5-6 D. Eltern koennen sie festlegen, etwa wenn ein Kind
 * schon in der naechsten Jugend spielt.
 */
export const jugendAus = (k: Stufe): Jugend => (k === 0 ? "G" : k <= 2 ? "F" : k <= 4 ? "E" : "D");
export const jugendVon = (s: QuizStand): Jugend | null => s.jugend ?? (s.klasse === null ? null : jugendAus(s.klasse));

/**
 * DIE SCHWIERIGKEIT PASST SICH AN (Plan): Von den letzten zehn Antworten
 * (mindestens fuenf muessen da sein) mindestens acht richtig, dann kommt jede
 * dritte Matheaufgabe ungefaehr aus der naechsten Klasse. Hoechstens vier
 * richtig, dann jede zweite aus der vorigen. Ein falscher Eintrag korrigiert
 * sich so ein Stueck von selbst, und wer gut ist, schnuppert hinein.
 */
export function stufeFuer(klasse: Stufe, verlauf: string, z: () => number): Stufe {
  const letzte = verlauf.slice(-10);
  if (letzte.length < 5) return klasse;
  const quote = [...letzte].filter((c) => c === "1").length / letzte.length;
  if (quote >= 0.8 && klasse < 5 && z() < 1 / 3) return (klasse + 1) as Stufe;
  if (quote <= 0.4 && klasse > 0 && z() < 0.5) return (klasse - 1) as Stufe;
  return klasse;
}

// --- DIE RUNDE ZUSAMMENSTELLEN --------------------------------------------------------------

/**
 * Welche Karte als naechste: zuerst die faelligen aus den unteren Kaesten
 * (falsch Beantwortetes kommt bald wieder), dann neue, dann der Rest. Mit ein
 * wenig Zufall unter Gleichrangigen, damit nicht immer dieselbe vorn steht.
 */
function karteWaehlen(kandidaten: readonly string[], s: QuizStand, z: () => number): string | undefined {
  const rang = (id: string): number => {
    const k = s.karten[id];
    if (!k) return 10;                                     // neu
    return k.ab <= s.runde ? k.kasten : 20 + k.ab - s.runde;   // faellig nach Kasten, sonst nach Abstand
  };
  return mischen(kandidaten, z).sort((a, b) => rang(a) - rang(b))[0];
}

/** Was eine Runde braucht, ausser dem Stand selbst. */
export interface RundenWahl {
  readonly klasse: Stufe;
  readonly katalog: readonly FussballFrage[];
  /** Heute als JJJJ-MM-TT, fuer das Ablaufdatum im Katalog. */
  readonly heute: string;
}

/** Die Fussballfragen, die dieses Kind gestellt bekommen darf. Leer: dann nur Mathe. */
export const fussballFuer = (katalog: readonly FussballFrage[], klasse: Stufe, heute: string): FussballFrage[] =>
  katalog.filter((f) => stellbar(f, heute) && passtZu(f, klasse));

/**
 * VORSCHULE UND G-JUGEND BEKOMMEN NUR MATHE (Betreiber 30.12.2026). Die Bambini
 * lesen noch kaum, und was sie auf dem Platz brauchen, lernen sie dort, nicht im
 * Quiz. Der Fussballkatalog beginnt darum bei Klasse 1 und hat keine Frage fuer
 * G (werkzeug/fussball-fragen-pruefen.mjs). Hier gilt es zusaetzlich fuer eine
 * festgelegte G-Jugend: Ein Kind in Klasse 1, das noch bei den Bambini spielt,
 * bekaeme sonst Fragen zu Spielformen, die es nicht kennt.
 */
export const nurMathe = (s: QuizStand): boolean => s.klasse === 0 || jugendVon(s) === "G";

/** Die Mischung, die wirklich gilt: Vorschule und G-Jugend und ohne stellbare Fussballfragen nur Mathe. */
export const geltendeMischung = (s: QuizStand, w: RundenWahl): Mischung =>
  nurMathe(s) || w.klasse === 0 || (s.mischung !== "mathe" && fussballFuer(w.katalog, w.klasse, w.heute).length === 0) ? "mathe" : s.mischung;

/**
 * FUENF FRAGEN. Bei "beides" zwei oder drei aus dem Fussball, davon etwa die
 * Haelfte aus "Meine Jugend" (Plan: das Wissen soll auf dem eigenen Platz
 * helfen). Reicht der Fussball nicht, fuellt Mathe auf. Kuerzlich gestellte
 * Fragen ruhen, solange es andere gibt.
 */
export function rundeBauen(s: QuizStand, w: RundenWahl, z: () => number): Frage[] {
  const mischung = geltendeMischung(s, w);
  const fb = fussballFuer(w.katalog, w.klasse, w.heute);
  const ruhen = new Set(s.zuletzt);
  const wunsch = mischung === "mathe" ? 0 : mischung === "fussball" ? FRAGEN_JE_RUNDE : 2 + (z() < 0.5 ? 1 : 0);
  const jugend = jugendVon(s);
  const ausJugend = fb.filter((f) => f.thema === "jugend" && jugend !== null && f.jugend?.includes(jugend));
  const sonst = fb.filter((f) => f.thema !== "jugend");
  const fragen: Frage[] = [], genommen = new Set<string>();
  const nimm = (pool: readonly FussballFrage[]): boolean => {
    const frei = pool.filter((f) => !genommen.has(f.id));
    const ausgeruht = frei.filter((f) => !ruhen.has(f.id));
    const id = karteWaehlen((ausgeruht.length ? ausgeruht : frei).map((f) => f.id), s, z);
    const f = frei.find((x) => x.id === id);
    if (!f) return false;
    genommen.add(f.id);
    fragen.push(alsFrage(f, w.klasse, z));
    return true;
  };
  const jugendZiel = Math.round(wunsch / 2);
  for (let i = 0; i < wunsch; i++) {
    const erst = i < jugendZiel ? ausJugend : sonst, dann = i < jugendZiel ? sonst : ausJugend;
    if (!nimm(erst) && !nimm(dann)) break;
  }
  while (fragen.length < FRAGEN_JE_RUNDE) {
    const stufe = stufeFuer(w.klasse, s.verlauf, z);
    const karte = karteWaehlen(matheKarten(stufe).filter((k) => !fragen.some((f) => f.karte === k)), s, z)
      ?? matheKarten(stufe)[0]!;
    const art = karteLesen(karte)?.art;
    const f = matheFrage(stufe, z, new Set([...ruhen, ...fragen.map((x) => x.id)]), art);
    fragen.push(f);
  }
  return mischen(fragen, z);
}

// --- NACH DER ANTWORT, NACH DER RUNDE ------------------------------------------------------------

/** Eine Antwort merken: Lernkartei, Verlauf, zuletzt gestellt. */
export function antwortMerken(s: QuizStand, f: Frage, richtig: boolean): QuizStand {
  const alt = s.karten[f.karte];
  const kasten = richtig ? Math.min(5, (alt?.kasten ?? 1) + 1) : 1;
  let karten: Record<string, Karte> = { ...s.karten, [f.karte]: { fach: f.fach, kasten, ab: s.runde + PAUSE_JE_KASTEN[kasten]! } };
  const ids = Object.keys(karten);
  if (ids.length > KARTEN_HOECHSTENS) {
    // Die sichersten zuerst weg: hoechster Kasten, am laengsten nicht dran.
    const weg = ids.filter((id) => id !== f.karte)
      .sort((a, b) => karten[b]!.kasten - karten[a]!.kasten || karten[a]!.ab - karten[b]!.ab)
      .slice(0, ids.length - KARTEN_HOECHSTENS);
    karten = Object.fromEntries(Object.entries(karten).filter(([id]) => !weg.includes(id)));
  }
  return {
    ...s, karten,
    verlauf: (s.verlauf + (richtig ? "1" : "0")).slice(-VERLAUF_LAENGE),
    zuletzt: [f.id, ...s.zuletzt.filter((x) => x !== f.id)].slice(0, ZULETZT_HOECHSTENS),
  };
}

/** Eine Runde ist fertig (auch eine zum Ueben): die Uhr der Lernkartei weiter, der Tag in die Uebersicht. */
export function rundeMerken(s: QuizStand, tag: string, fragen: number, richtig: number): QuizStand {
  const alt = s.tage[tag] ?? { runden: 0, fragen: 0, richtig: 0 };
  const tage = { ...s.tage, [tag]: { runden: alt.runden + 1, fragen: alt.fragen + fragen, richtig: alt.richtig + richtig } };
  const behalten = Object.keys(tage).sort().slice(-TAGE_HOECHSTENS);
  return { ...s, runde: s.runde + 1, tage: Object.fromEntries(behalten.map((t) => [t, tage[t]!])) };
}

/** Die letzten sieben Tage bis `tag`, aelteste zuerst - fuer die Wochenuebersicht der Eltern. */
export function woche(s: QuizStand, tag: string): Array<{ tag: string } & Tageswerte> {
  return Array.from({ length: 7 }, (_, i) => {
    const t = tagPlus(tag, i - 6);
    return { tag: t, ...(s.tage[t] ?? { runden: 0, fragen: 0, richtig: 0 }) };
  });
}

/** Der Wochentag kurz, fuer die Uebersicht. */
export const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"] as const;
export const wochentag = (tag: string): string => WOCHENTAG[new Date(alsDatum(tag)).getUTCDay()]!;

// --- VORLESEN -------------------------------------------------------------------------------------

/**
 * Was die Sprachausgabe vorliest: Frage und Antworten, die Rechenzeichen als
 * Woerter. Fuer Kinder, die noch nicht sicher lesen (Vorschule, Klasse 1).
 */
export function vorlesText(f: Frage): string {
  const sprech = (t: string) => t.replace(/\u00a0/g, " ").replace(/ · /g, " mal ").replace(/ : /g, " geteilt durch ")
    .replace(/ − /g, " minus ").replace(/ \+ /g, " plus ").replace(/ = \?/g, " gleich wie viel?").replace(/\?(?= =)/g, "wie viel")
    .replace(/\n/g, " ");
  const a = f.antworten.map(sprech);
  return `${sprech(f.frage)} ${a.slice(0, -1).join(", ")} oder ${a.at(-1)}?`;
}
