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
 * Fortschritt hergibt (erfolge.ts, allein und zusammen) plus die gezaehlten
 * Abschluesse; ausgegeben
 * ist die Summe dessen, was fuer den Besitz bezahlt wurde. So kann kein
 * Speicherfehler Punkte erfinden oder verschlucken, und zwei Geraete
 * desselben Profils lassen sich zusammenlegen, ohne doppelt zu zaehlen
 * (logik/abgleich.ts).
 */
import { besserer, keine, type Erfolge, type Rang } from "./erfolge.ts";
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
 * Alles Verdiente, aufgeschluesselt. Nur Level aus `reihe` (der Saison) und
 * `koopReihe` (nur zu zweit) zaehlen: Was eine neuere Fassung in den Speicher
 * geschrieben hat, bringt hier keine Punkte.
 *
 * ZUSAMMEN GESCHAFFT ZAEHLT AUCH (ADR 0078), aber JEDE MEDAILLE NUR EINMAL:
 * Je Saison-Level gilt der bessere Rang aus allein (`e`) und zusammen
 * (`zusammen`). Wer ein Level zu zweit auf Gold schafft, hat die 35 Punkte;
 * holt er Gold spaeter allein, kommt nichts doppelt dazu. So bringt zu zweit
 * nie mehr als allein, und die Rechnung aus ADR 0048 (was alles Platin bringt)
 * bleibt fuer die Saison wahr. In Koop-Leveln gibt es nur zusammen.
 *
 * Meilensteine bleiben beim Spiel allein: "Alles in Platin" heisst weiter,
 * dass man es selbst geschafft hat.
 */
export function verdient(e: Erfolge, reihe: readonly string[], abschluesse: Readonly<Record<string, number>>,
                         zusammen: Erfolge = keine(), koopReihe: readonly string[] = []):
    { raenge: number; meilensteine: number; abschluesse: number; summe: number } {
  const rangIn = (n: string): Rang | null => besserer(e.level[n]?.rang, zusammen.level[n]?.rang);
  const raenge = reihe.reduce((s, n) => { const r = rangIn(n); return r ? s + rangPunkte(r) : s; }, 0)
    + koopReihe.reduce((s, n) => { const r = zusammen.level[n]?.rang; return r ? s + rangPunkte(r) : s; }, 0);
  const meilensteine = MEILENSTEINE.filter((m) => m.erreicht(e, reihe)).reduce((s, m) => s + m.punkte, 0);
  const ab = [...reihe, ...koopReihe].reduce((s, n) => s + Math.max(0, Math.floor(abschluesse[n] ?? 0)), 0) * ABSCHLUSSPUNKTE;
  return { raenge, meilensteine, abschluesse: ab, summe: raenge + meilensteine + ab };
}

// --- KATALOG -----------------------------------------------------------------

/** Die Reiter im Laden. Reihenfolge = Reihenfolge der Reiter. */
export const KATEGORIEN = ["trikot", "schuhe", "kopf", "fell"] as const;
export type Kategorie = (typeof KATEGORIEN)[number];

/**
 * Was man gleichzeitig tragen kann: je Platz genau eines. Fellfarbe und
 * Fellmuster stehen im selben Reiter, sind aber zwei Plaetze - ein brauner
 * Wolf mit Streifen traegt beides. Ebenso Kopf und Augen im Reiter "Kopf"
 * (ADR 0071): eine Kappe und gruene Augen zugleich.
 */
export const PLAETZE = ["trikot", "schuhe", "kopf", "fellfarbe", "fellmuster", "augen"] as const;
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
  /** Eine Farbe fuer die Iris - sie ist flach, ohne Schatten und Licht (logik/umfaerben.ts, IRIS). */
  | { readonly art: "augen"; readonly farbe: string }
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
    if (a.aussehen.art === "augen" && !/^#[0-9A-F]{6}$/.test(a.aussehen.farbe)) f.push(`${a.id}: Augenfarbe als #RRGGBB (grosse Buchstaben)`);
  }
  for (const p of PLAETZE)
    if (k.filter((a) => a.platz === p && a.grund).length > 1) f.push(`${p}: mehr als eine Grundausstattung`);
  return f;
}

// --- STAND -------------------------------------------------------------------

/** Aendert sich das Format, steigt die Zahl, und `lesen` uebersetzt das alte. */
export const VERSION = 1;

/** Eine Wahl auf einem Platz. `id` leer heisst: Grundausstattung (beim Kopf: nichts auf). */
export interface Wahl { readonly id: string; readonly zeit: number }

export interface FanshopStand {
  readonly version: number;
  /** Gekauft: Artikel -> bezahlter Preis. Der Preis bleibt, auch wenn der Katalog ihn aendert. */
  readonly besitz: Readonly<Record<string, number>>;
  /** Angelegt: Platz -> Wahl. Fehlt ein Platz, gilt die Grundausstattung. */
  readonly angelegt: Readonly<Partial<Record<Platz, Wahl>>>;
  /** Was im Laden schon einmal zu sehen war - danach ist es nicht mehr "neu". */
  readonly gesehen: readonly string[];
  /** Wie oft jedes Level geschafft wurde, allein oder zusammen. Bringt ABSCHLUSSPUNKTE je Mal. */
  readonly abschluesse: Readonly<Record<string, number>>;
  /** Eintraege, die eine neuere Fassung geschrieben hat: unverstanden, aber nicht verloren. */
  readonly fremd: readonly string[];
}

export const leer = (): FanshopStand =>
  ({ version: VERSION, besitz: {}, angelegt: {}, gesehen: [], abschluesse: {}, fremd: [] });

/**
 * GESPEICHERT WIRD EINE MENGE (logik/abgleich.ts, Teil "fanshop"), damit zwei
 * Geraete desselben Profils ohne Frage "welcher gilt?" zusammengehen: Der
 * Abgleich vereinigt die Eintraege, und das Lesen hier macht aus mehreren
 * Eintraegen fuer dieselbe Sache wieder einen.
 *
 *   hat:<artikel>:<preis>          gekauft (zweimal mit verschiedenem Preis: der kleinere)
 *   sah:<artikel>                  im Laden gesehen
 *   ziel:<level>:<anzahl>          so oft geschafft (mehrere: die groesste Zahl)
 *   trage:<platz>:<zeit>:<artikel> angelegt (mehrere: die juengste Wahl gilt)
 *
 * Abschluesse als groesste Zahl statt als Zaehler: Spielt ein Kind an zwei
 * Geraeten, verliert der Abgleich hoechstens ein paar Abschlusspunkte - er
 * zaehlt nie doppelt (logik/abgleich.ts, Kopf).
 */
const KENNUNG = /^[a-z0-9-]+$/;
const ganz = (t: string | undefined): number | null => {
  if (t === undefined || !/^\d{1,15}$/.test(t)) return null;
  return Number(t);
};
const spaeterGewaehlt = (a: Wahl | undefined, b: Wahl): boolean =>
  !a || b.zeit > a.zeit || (b.zeit === a.zeit && b.id > a.id);

/**
 * Aus dem Speichertext - nachsichtig wie erfolge.ts: Kaputtes faellt weg.
 * `null` heisst: Das hat eine NEUERE Fassung geschrieben; dann nicht lesen
 * und nicht ueberschreiben. Unbekannte Artikel bleiben stehen - sie gehoeren
 * einer neueren Fassung des Katalogs.
 */
export function lesen(text: string | null): FanshopStand | null {
  if (!text) return leer();
  let roh: { version?: unknown; dinge?: unknown };
  try { roh = JSON.parse(text) as typeof roh; } catch { return leer(); }
  if (!roh || typeof roh !== "object") return leer();
  if (typeof roh.version === "number" && roh.version > VERSION) return null;
  if (!Array.isArray(roh.dinge)) return leer();
  const besitz: Record<string, number> = {}, abschluesse: Record<string, number> = {};
  const angelegt: Partial<Record<Platz, Wahl>> = {};
  const gesehen = new Set<string>(), fremd = new Set<string>();
  for (const d of roh.dinge) {
    if (typeof d !== "string") continue;
    const [art, ...teil] = d.split(":");
    if (art === "hat" && teil.length === 2 && KENNUNG.test(teil[0]!) && ganz(teil[1]) !== null) {
      const p = ganz(teil[1])!;
      besitz[teil[0]!] = Math.min(besitz[teil[0]!] ?? p, p);
    } else if (art === "sah" && teil.length === 1 && KENNUNG.test(teil[0]!)) {
      gesehen.add(teil[0]!);
    } else if (art === "ziel" && teil.length === 2 && KENNUNG.test(teil[0]!) && ganz(teil[1]) !== null) {
      abschluesse[teil[0]!] = Math.max(abschluesse[teil[0]!] ?? 0, ganz(teil[1])!);
    } else if (art === "trage" && teil.length === 3 && PLAETZE.includes(teil[0] as Platz)
               && ganz(teil[1]) !== null && (teil[2] === "" || KENNUNG.test(teil[2]!))) {
      const w = { id: teil[2]!, zeit: ganz(teil[1])! }, platz = teil[0] as Platz;
      if (spaeterGewaehlt(angelegt[platz], w)) angelegt[platz] = w;
    } else if (!["hat", "sah", "ziel", "trage"].includes(art!)) {
      fremd.add(d);
    }
  }
  return { version: VERSION, besitz, angelegt, gesehen: [...gesehen].sort(), abschluesse, fremd: [...fremd].sort() };
}

/** Zum Speichern: die Menge, wie logik/abgleich.ts sie kennt (`Menge`). */
export function alsText(s: FanshopStand, jetzt: number): string {
  const dinge = [
    ...Object.entries(s.besitz).map(([id, p]) => `hat:${id}:${p}`),
    ...s.gesehen.map((id) => `sah:${id}`),
    ...Object.entries(s.abschluesse).map(([l, n]) => `ziel:${l}:${n}`),
    ...Object.entries(s.angelegt).map(([p, w]) => `trage:${p}:${w!.zeit}:${w!.id}`),
    ...s.fremd,
  ].sort();
  return JSON.stringify({ version: VERSION, dinge, geaendert: jetzt });
}

/** Ein Level ist geschafft, allein oder zusammen - zaehlt fuer die Abschlusspunkte. */
export function abschlussZaehlen(s: FanshopStand, level: string): FanshopStand {
  if (!KENNUNG.test(level)) return s;
  return { ...s, abschluesse: { ...s.abschluesse, [level]: (s.abschluesse[level] ?? 0) + 1 } };
}

/**
 * Punkte, die man gerade ausgeben kann. Nie unter null - etwa wenn zwei
 * Geraete zugleich eingekauft haben und der Abgleich beides zusammenlegt.
 * `zusammen` und `koopReihe` wie bei `verdient`.
 */
export function kontostand(s: FanshopStand, e: Erfolge, reihe: readonly string[],
                           zusammen: Erfolge = keine(), koopReihe: readonly string[] = []): number {
  const aus = Object.values(s.besitz).reduce((a, b) => a + b, 0);
  return Math.max(0, verdient(e, reihe, s.abschluesse, zusammen, koopReihe).summe - aus);
}

export const besitzt = (s: FanshopStand, a: Artikel): boolean => !!a.grund || a.id in s.besitz;

export type Kauf =
  | { readonly ok: true; readonly stand: FanshopStand }
  | { readonly ok: false; readonly grund: "schon-da" | "zu-teuer"; readonly fehlt: number };

/**
 * Kaufen legt den Artikel gleich an - ein Kind will ihn sofort am Wolf sehen.
 * `jetzt` (ms) ordnet die Wahl, wenn zwei Geraete abgeglichen werden.
 */
export function kaufen(s: FanshopStand, a: Artikel, punkte: number, jetzt: number): Kauf {
  if (besitzt(s, a)) return { ok: false, grund: "schon-da", fehlt: 0 };
  if (a.preis > punkte) return { ok: false, grund: "zu-teuer", fehlt: a.preis - punkte };
  return { ok: true, stand: anlegen({ ...s, besitz: { ...s.besitz, [a.id]: a.preis } }, a, jetzt) };
}

/** Eine neue Wahl ist immer juenger als die alte, auch wenn die Uhr zurueckspringt. */
function waehlen(s: FanshopStand, platz: Platz, id: string, jetzt: number): FanshopStand {
  const alt = s.angelegt[platz];
  if (alt?.id === id) return s;
  const zeit = Math.max(Math.floor(jetzt), (alt?.zeit ?? -1) + 1);
  return { ...s, angelegt: { ...s.angelegt, [platz]: { id, zeit } } };
}

/** Anlegen geht nur, was man hat. Sonst bleibt alles, wie es ist. */
export function anlegen(s: FanshopStand, a: Artikel, jetzt: number): FanshopStand {
  if (!besitzt(s, a)) return s;
  return waehlen(s, a.platz, a.grund ? "" : a.id, jetzt);
}

/** Den Platz leeren: Es gilt wieder die Grundausstattung (beim Kopf: nichts auf). */
export function ablegen(s: FanshopStand, platz: Platz, jetzt: number): FanshopStand {
  return s.angelegt[platz] ? waehlen(s, platz, "", jetzt) : s;
}

/** Was auf einem Platz getragen wird - ein Artikel aus dem Katalog oder keiner. */
export function getragen(s: FanshopStand, k: readonly Artikel[], platz: Platz): Artikel | undefined {
  const id = s.angelegt[platz]?.id;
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
  return neu.length ? { ...s, gesehen: [...s.gesehen, ...neu].sort() } : s;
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
  /** Die Farbe der Iris (#RRGGBB). Fehlt sie, bleiben die Augen blau. */
  readonly augen?: string;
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
    else if (a.art === "augen") l.augen = a.farbe;
  }
  return l;
}

/**
 * Ein kurzer, fester Schluessel fuer ein Aussehen - gleiche Looks teilen sich
 * eine Textur. Die Augen haengen nur an, wenn sie anders sind: So behaelt
 * jeder Look ohne Augenfarbe seinen alten Schluessel und Texturnamen.
 */
export const lookSchluessel = (l: Look): string =>
  JSON.stringify([l.fell, l.muster, l.trikot, l.schuhe, l.kopf, ...(l.augen ? [l.augen] : [])]);

/**
 * Zur Probe: der Look, wenn `a` angelegt waere - auch wenn man ihn noch nicht
 * hat. Fuer die Vorschau im Laden; am Stand aendert sich nichts.
 */
export function anprobieren(s: FanshopStand, k: readonly Artikel[], a: Artikel): Look {
  return look({ ...s, besitz: { ...s.besitz, [a.id]: 0 },
                angelegt: { ...s.angelegt, [a.platz]: { id: a.grund ? "" : a.id, zeit: 0 } } }, k);
}

/** Was der grosse Knopf im Laden zu einem Artikel anbietet. */
export type Angebot =
  | { readonly art: "kaufen"; readonly preis: number }
  | { readonly art: "fehlt"; readonly fehlt: number }
  | { readonly art: "anziehen" }
  | { readonly art: "ausziehen" }
  | { readonly art: "traegt" };

/**
 * Ausziehen gibt es nur, wo "nichts" ein Aussehen ist (Kopf, Muster) - ein
 * Wolf ohne Trikot oder Fell gibt es nicht. Dort zieht man etwas anderes an.
 */
export function angebot(s: FanshopStand, k: readonly Artikel[], a: Artikel, punkte: number): Angebot {
  if (!besitzt(s, a)) return a.preis <= punkte ? { art: "kaufen", preis: a.preis } : { art: "fehlt", fehlt: a.preis - punkte };
  if (getragen(s, k, a.platz)?.id !== a.id) return { art: "anziehen" };
  return !a.grund && (a.platz === "kopf" || a.platz === "fellmuster") ? { art: "ausziehen" } : { art: "traegt" };
}
