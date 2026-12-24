/**
 * DER FANSHOP - Punkte, Katalog, Kauf, Anlegen, "Neu". Ohne Phaser und ohne
 * Browser (ADR 0006, ADR 0048). Wo es gespeichert wird, steht in
 * spiel/fanshop-ablage.ts.
 *
 * PUNKTE GIBT ES NUR FUERS SPIELEN (ADR 0043, Plan Stufe 5): fuer Raenge, fuer
 * Meilensteine und ein wenig fuer jedes geschaffte Level. Nie fuer Geld, nie
 * fuer Warten oder taegliches Einloggen.
 *
 * DER KONTOSTAND WIRD GERECHNET, NICHT GESPEICHERT: Verdient ist, was der
 * Fortschritt hergibt (erfolge.ts) plus die gezaehlten Abschluesse; ausgegeben
 * ist die Summe dessen, was fuer den Besitz bezahlt wurde. So kann kein
 * Speicherfehler Punkte erfinden oder verschlucken, und wer "Neues Spiel"
 * waehlt, verliert die Rangpunkte mit dem Fortschritt - die Sachen aber
 * behaelt er (siehe `kontostand`).
 */
import type { Erfolge, Rang } from "./erfolge.ts";
import type { Verlauf } from "./umfaerben.ts";

// --- PUNKTE ------------------------------------------------------------------

/**
 * Einmalig je Level fuer jeden erreichten Rang. Wer Gold holt, bekommt Bronze
 * und Silber mit: Ein Level auf Gold bringt 10 + 10 + 15 = 35.
 */
export const RANGPUNKTE: Readonly<Record<Rang, number>> = { bronze: 10, silber: 10, gold: 15, platin: 25 };
const RANGFOLGE: readonly Rang[] = ["bronze", "silber", "gold", "platin"];

/** Fuer JEDES Mal, das man durchs Stadiontor kommt - auch beim Wiederholen. */
export const ABSCHLUSSPUNKTE = 2;

/** Meilensteine: aus dem Fortschritt abgelesen, darum nichts zu speichern. */
export interface Meilenstein {
  readonly id: string; readonly name: string; readonly punkte: number;
  readonly erreicht: (e: Erfolge, reihe: readonly string[]) => boolean;
}
const geschafft = (e: Erfolge, reihe: readonly string[]) => reihe.filter((n) => n in e.level);
const mitRang = (e: Erfolge, reihe: readonly string[], r: Rang) =>
  geschafft(e, reihe).filter((n) => RANGFOLGE.indexOf(e.level[n]!.rang) >= RANGFOLGE.indexOf(r));

export const MEILENSTEINE: readonly Meilenstein[] = [
  { id: "erstes-gold", name: "Erstes Gold", punkte: 10, erreicht: (e, r) => mitRang(e, r, "gold").length > 0 },
  { id: "erstes-platin", name: "Erstes Platin", punkte: 20, erreicht: (e, r) => mitRang(e, r, "platin").length > 0 },
  { id: "alle-level", name: "Alle Level geschafft", punkte: 30, erreicht: (e, r) => r.length > 0 && geschafft(e, r).length === r.length },
  { id: "alle-gold", name: "Alles in Gold", punkte: 50, erreicht: (e, r) => r.length > 0 && mitRang(e, r, "gold").length === r.length },
  { id: "alle-platin", name: "Alles in Platin", punkte: 100, erreicht: (e, r) => r.length > 0 && mitRang(e, r, "platin").length === r.length },
];

/** Was ein einzelner Rang in einem Level insgesamt bringt (Bronze bis dorthin). */
export function rangPunkte(rang: Rang): number {
  return RANGFOLGE.slice(0, RANGFOLGE.indexOf(rang) + 1).reduce((s, r) => s + RANGPUNKTE[r], 0);
}

/**
 * Alles Verdiente, aufgeschluesselt. Nur Level aus `reihe` zaehlen: Was eine
 * neuere Fassung in den Speicher geschrieben hat, bringt hier keine Punkte.
 */
export function verdient(e: Erfolge, reihe: readonly string[], abschluesse: Readonly<Record<string, number>>):
    { raenge: number; meilensteine: number; abschluesse: number; summe: number } {
  const raenge = geschafft(e, reihe).reduce((s, n) => s + rangPunkte(e.level[n]!.rang), 0);
  const meilensteine = MEILENSTEINE.filter((m) => m.erreicht(e, reihe)).reduce((s, m) => s + m.punkte, 0);
  const ab = reihe.reduce((s, n) => s + Math.max(0, Math.floor(abschluesse[n] ?? 0)), 0) * ABSCHLUSSPUNKTE;
  return { raenge, meilensteine, abschluesse: ab, summe: raenge + meilensteine + ab };
}

// --- KATALOG -----------------------------------------------------------------

/** Die Reiter im Laden. Reihenfolge = Reihenfolge der Reiter. */
export const KATEGORIEN = ["trikot", "schuhe", "kopf", "fell"] as const;
export type Kategorie = (typeof KATEGORIEN)[number];

/**
 * Was man gleichzeitig tragen kann: je Platz genau eines. Fellfarbe und
 * Fellmuster stehen im selben Reiter, sind aber zwei Plaetze - ein brauner
 * Wolf mit Streifen traegt beides.
 */
export const PLAETZE = ["trikot", "schuhe", "kopf", "fellfarbe", "fellmuster"] as const;
export type Platz = (typeof PLAETZE)[number];

/** Wie ein Artikel aussieht. Mehr als diese Daten braucht ein neuer Artikel nicht. */
export type Aussehen =
  | { readonly art: "fellfarbe"; readonly verlauf: Verlauf }
  /** `muster` ist der Dateiname in kunst/muster/ ohne .svg. */
  | { readonly art: "fellmuster"; readonly muster: string; readonly verlauf: Verlauf }
  | { readonly art: "trikot"; readonly verlauf: Verlauf }
  | { readonly art: "schuhe"; readonly verlauf: Verlauf }
  /** `bild` ist der Dateiname in kunst/artikel/ ohne .svg. */
  | { readonly art: "kopf"; readonly bild: string }
  /** So, wie der Wolf ausgeliefert wird - nichts umfaerben, nichts aufsetzen. */
  | { readonly art: "vorlage" };

export interface Artikel {
  readonly id: string;
  readonly kategorie: Kategorie;
  readonly platz: Platz;
  /** Ein Wort oder zwei, fuer Kinder. */
  readonly name: string;
  readonly preis: number;
  /** Gehoert jedem von Anfang an, kostet nichts - das Aussehen der Vorlage. */
  readonly grund?: true;
  readonly aussehen: Aussehen;
}

/** Fehler im Katalog als Liste - leer heisst gut. Fuer werkzeug/fanshop-pruefen.mjs. */
export function katalogFehler(k: readonly Artikel[]): string[] {
  const f: string[] = [];
  const ids = new Set<string>();
  for (const a of k) {
    if (ids.has(a.id)) f.push(`${a.id}: doppelt`);
    ids.add(a.id);
    if (!/^[a-z0-9-]+$/.test(a.id)) f.push(`${a.id}: Kennung nur aus a-z, 0-9 und -`);
    if (!KATEGORIEN.includes(a.kategorie)) f.push(`${a.id}: unbekannte Kategorie ${a.kategorie}`);
    if (!PLAETZE.includes(a.platz)) f.push(`${a.id}: unbekannter Platz ${a.platz}`);
    if (!Number.isInteger(a.preis) || a.preis < 0) f.push(`${a.id}: Preis muss eine ganze Zahl ab 0 sein`);
    if (a.grund && a.preis !== 0) f.push(`${a.id}: Grundausstattung kostet nichts`);
    if (a.aussehen.art !== "vorlage" && a.aussehen.art !== a.platz) f.push(`${a.id}: Aussehen ${a.aussehen.art} passt nicht zu Platz ${a.platz}`);
    if (!a.name.trim() || a.name.length > 14) f.push(`${a.id}: Name leer oder laenger als 14 Zeichen`);
  }
  for (const p of PLAETZE)
    if (k.filter((a) => a.platz === p && a.grund).length > 1) f.push(`${p}: mehr als eine Grundausstattung`);
  return f;
}

// --- STAND -------------------------------------------------------------------

/** Aendert sich das Format, steigt die Zahl, und `lesen` uebersetzt das alte. */
export const VERSION = 1;

export interface FanshopStand {
  readonly version: number;
  /** Gekauft: Artikel -> bezahlter Preis. Der Preis bleibt, auch wenn der Katalog ihn aendert. */
  readonly besitz: Readonly<Record<string, number>>;
  /** Angelegt: Platz -> Artikel. Fehlt ein Platz, gilt die Grundausstattung. */
  readonly angelegt: Readonly<Partial<Record<Platz, string>>>;
  /** Was im Laden schon einmal zu sehen war - danach ist es nicht mehr "neu". */
  readonly gesehen: readonly string[];
  /** Wie oft jedes Level geschafft wurde. Bringt ABSCHLUSSPUNKTE je Mal. */
  readonly abschluesse: Readonly<Record<string, number>>;
}

export const leer = (): FanshopStand => ({ version: VERSION, besitz: {}, angelegt: {}, gesehen: [], abschluesse: {} });

const zahlen = (v: unknown): Record<string, number> =>
  v && typeof v === "object"
    ? Object.fromEntries(Object.entries(v as Record<string, unknown>)
        .filter((e): e is [string, number] => Number.isFinite(e[1]) && (e[1] as number) >= 0))
    : {};

/**
 * Aus dem Speichertext - nachsichtig wie erfolge.ts: Kaputtes faellt weg.
 * `null` heisst: Das hat eine NEUERE Fassung geschrieben; dann nicht lesen
 * und nicht ueberschreiben. Unbekannte Artikel bleiben stehen - sie gehoeren
 * einer neueren Fassung des Katalogs.
 */
export function lesen(text: string | null): FanshopStand | null {
  if (!text) return leer();
  let roh: Partial<Record<keyof FanshopStand, unknown>>;
  try { roh = JSON.parse(text) as typeof roh; } catch { return leer(); }
  if (!roh || typeof roh !== "object") return leer();
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  const angelegt = roh.angelegt && typeof roh.angelegt === "object"
    ? Object.fromEntries(Object.entries(roh.angelegt as Record<string, unknown>)
        .filter((e): e is [Platz, string] => PLAETZE.includes(e[0] as Platz) && typeof e[1] === "string"))
    : {};
  return {
    version: VERSION, besitz: zahlen(roh.besitz), angelegt,
    gesehen: Array.isArray(roh.gesehen) ? roh.gesehen.filter((g): g is string => typeof g === "string") : [],
    abschluesse: zahlen(roh.abschluesse),
  };
}

/** Ein Level ist geschafft - zaehlt fuer die Abschlusspunkte. */
export function abschlussZaehlen(s: FanshopStand, level: string): FanshopStand {
  return { ...s, abschluesse: { ...s.abschluesse, [level]: (s.abschluesse[level] ?? 0) + 1 } };
}

/** Punkte, die man gerade ausgeben kann. Nie unter null, auch nicht nach "Neues Spiel". */
export function kontostand(s: FanshopStand, e: Erfolge, reihe: readonly string[]): number {
  const aus = Object.values(s.besitz).reduce((a, b) => a + b, 0);
  return Math.max(0, verdient(e, reihe, s.abschluesse).summe - aus);
}

export const besitzt = (s: FanshopStand, a: Artikel): boolean => !!a.grund || a.id in s.besitz;

export type Kauf =
  | { readonly ok: true; readonly stand: FanshopStand }
  | { readonly ok: false; readonly grund: "schon-da" | "zu-teuer"; readonly fehlt: number };

/** Kaufen legt den Artikel gleich an - ein Kind will ihn sofort am Wolf sehen. */
export function kaufen(s: FanshopStand, a: Artikel, punkte: number): Kauf {
  if (besitzt(s, a)) return { ok: false, grund: "schon-da", fehlt: 0 };
  if (a.preis > punkte) return { ok: false, grund: "zu-teuer", fehlt: a.preis - punkte };
  return { ok: true, stand: anlegen({ ...s, besitz: { ...s.besitz, [a.id]: a.preis } }, a) };
}

/** Anlegen geht nur, was man hat. Sonst bleibt alles, wie es ist. */
export function anlegen(s: FanshopStand, a: Artikel): FanshopStand {
  if (!besitzt(s, a)) return s;
  const angelegt = { ...s.angelegt };
  if (a.grund) delete angelegt[a.platz]; else angelegt[a.platz] = a.id;
  return { ...s, angelegt };
}

/** Den Platz leeren: Es gilt wieder die Grundausstattung (beim Kopf: nichts auf). */
export function ablegen(s: FanshopStand, platz: Platz): FanshopStand {
  const angelegt = { ...s.angelegt };
  delete angelegt[platz];
  return { ...s, angelegt };
}

/** Was auf einem Platz getragen wird - ein Artikel aus dem Katalog oder keiner. */
export function getragen(s: FanshopStand, k: readonly Artikel[], platz: Platz): Artikel | undefined {
  const id = s.angelegt[platz];
  const a = id ? k.find((x) => x.id === id && x.platz === platz) : undefined;
  return a && besitzt(s, a) ? a : k.find((x) => x.platz === platz && x.grund);
}

// --- NEU ---------------------------------------------------------------------

/**
 * "NEU" HEISST: DAS KANNST DU DIR JETZT LEISTEN, und du hast es noch nicht
 * gesehen.
 *
 * Nicht "alles, was nicht gesehen ist": Dann stuende beim ersten Besuch an
 * jedem Artikel NEU, und das Wort hiesse nichts. So erscheint der Punkt auf
 * der Kachel genau dann, wenn das Spielen etwas Neues erreichbar gemacht hat -
 * oder ein neuer Artikel in den Katalog kam, den man sich leisten kann. Er
 * verschwindet, sobald der Reiter mit dem Artikel einmal offen war.
 */
export function istNeu(s: FanshopStand, a: Artikel, punkte: number): boolean {
  return !besitzt(s, a) && a.preis <= punkte && !s.gesehen.includes(a.id);
}

export const gibtNeues = (s: FanshopStand, k: readonly Artikel[], punkte: number): boolean =>
  k.some((a) => istNeu(s, a, punkte));

/** Ein Reiter war offen: Was darin neu war, ist jetzt gesehen. */
export function ansehen(s: FanshopStand, k: readonly Artikel[], kategorie: Kategorie, punkte: number): FanshopStand {
  const neu = k.filter((a) => a.kategorie === kategorie && istNeu(s, a, punkte)).map((a) => a.id);
  return neu.length ? { ...s, gesehen: [...s.gesehen, ...neu] } : s;
}

/** Ohne Punktzahl, fuer Kinder: "noch 40 Punkte". */
export const fehltText = (fehlt: number): string => `noch ${fehlt} ${fehlt === 1 ? "Punkt" : "Punkte"}`;

// --- AUSSEHEN ----------------------------------------------------------------

/**
 * Was der Wolf traegt, so wie es das Zeichnen braucht. Fehlende Felder
 * bleiben, wie die Vorlage ist. Diese Form reicht die Szene je Wolf-Sprite
 * weiter - zwei Woelfe im Koop koennen zwei verschiedene haben.
 */
export interface Look {
  readonly fell?: Verlauf;
  readonly muster?: { readonly name: string; readonly verlauf: Verlauf };
  readonly trikot?: Verlauf;
  readonly schuhe?: Verlauf;
  readonly kopf?: string;
}

export function look(s: FanshopStand, k: readonly Artikel[]): Look {
  const l: { -readonly [K in keyof Look]: Look[K] } = {};
  for (const p of PLAETZE) {
    const a = getragen(s, k, p)?.aussehen;
    if (!a) continue;
    if (a.art === "fellfarbe") l.fell = a.verlauf;
    else if (a.art === "fellmuster") l.muster = { name: a.muster, verlauf: a.verlauf };
    else if (a.art === "trikot") l.trikot = a.verlauf;
    else if (a.art === "schuhe") l.schuhe = a.verlauf;
    else if (a.art === "kopf") l.kopf = a.bild;
  }
  return l;
}

/** Ein kurzer, fester Schluessel fuer ein Aussehen - gleiche Looks teilen sich eine Textur. */
export const lookSchluessel = (l: Look): string => JSON.stringify([l.fell, l.muster, l.trikot, l.schuhe, l.kopf]);
