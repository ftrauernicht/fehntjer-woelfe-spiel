/**
 * ANONYME ZAEHLER DES SPIELS (ADR 0096 Punkt 10, Stufe 3; ADR 0103). Reine Rechnung, ohne
 * Phaser und ohne Browser - das Geraet zaehlt damit, der Abgleich-Dienst prueft damit.
 *
 * Nur mit eingeschaltetem "Online" zaehlt das Geraet je Tag (UTC) und Level:
 *
 *   angefangen   jeder Anlauf (Start oder Neustart des Levels)
 *   geschafft    im Ziel
 *   tode         je Abschnitt (zehn Kacheln) die "Aus!"
 *
 * Gezaehlt wird JE GERAET, nicht je Profil: Der Vorrat liegt ausserhalb jedes Profils und
 * reist nie mit dem Abgleich. Ein abgeschlossener Tag geht einmal als eigene Meldung an
 * `POST /statistik` - ohne Profil-ID, ohne Geheimnis, ohne Zeit des Geraets -, danach ist
 * er auf dem Geraet weg. Was nicht ankommt, wartet hoechstens VORRAT_TAGE.
 *
 * Der Dienst addiert die Meldung in Tagessummen und vergisst sie. Damit eine kleine Gruppe
 * im Leitstand nicht auffaellt, zaehlt er je Zelle auch die Meldungen, die dazu beitrugen
 * (`meldungen`); unter 5 zeigt der Leitstand nichts.
 */

export const STATISTIK_VERSION = 1;

/** Plausibilitaet: mehr nimmt der Dienst in einer Meldung nicht an (und das Geraet zaehlt nicht weiter). */
export const STAT_GRENZEN = {
  /** Verschiedene Level (je Teil und Fassung) in einer Meldung. */
  level: 50,
  /** Abschnitte mit Toden je Level. */
  abschnitte: 200,
  /** Jede einzelne Zahl. */
  zahl: 1000,
  /** So viele Tage zurueck darf eine Meldung reichen. */
  tageZurueck: 14,
  /** Groesse einer Meldung als JSON. */
  bytes: 16 * 1024,
} as const;

/** So lange wartet ein Tag auf dem Geraet, wenn er nicht ankommt. */
export const VORRAT_TAGE = STAT_GRENZEN.tageZurueck;
/** Kacheln je Abschnitt der Waermekarte. */
export const ABSCHNITT_KACHELN = 10;

export type StatTeil = "allein" | "zusammen";
export const STAT_TEILE: readonly StatTeil[] = ["allein", "zusammen"];

export interface StatLevel {
  readonly level: string;
  readonly teil: StatTeil;
  /** Pruefsumme der Leveldaten (logik/level-pruefsumme.ts): eine Waermekarte je Fassung. */
  readonly summe: string;
  readonly angefangen: number;
  readonly geschafft: number;
  /** [Abschnitt, Anzahl], Abschnitte aufsteigend, jeder einmal, Anzahl ab 1. */
  readonly tode: readonly (readonly [number, number])[];
}

/** Eine Meldung: ein Tag eines Geraets. */
export interface Meldung {
  readonly v: number;
  readonly tag: string;
  readonly bau: string;
  readonly level: readonly StatLevel[];
}

const LEVEL_FORM = /^[a-z0-9-]{1,40}$/;
const SUMME_FORM = /^[0-9a-f]{8}$/;
const BAU_FORM = /^[0-9a-z.-]{1,40}$/;
const TAG_FORM = /^\d{4}-\d{2}-\d{2}$/;
const TAG_MS = 24 * 3600_000;

/** Der Tag (UTC) zu einer Zeit: JJJJ-MM-TT. Wie im Leitstand. */
export const tagVon = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const tagMs = (tag: string): number => Date.parse(`${tag}T00:00:00Z`);
const istTag = (t: unknown): t is string => typeof t === "string" && TAG_FORM.test(t) && tagVon(tagMs(t)) === t;

/**
 * Die ISO-Woche (UTC) eines Tages, benannt nach ihrem Montag (JJJJ-MM-TT): So heissen die
 * Wochensummen im Dienst (ADR 0103, Nachtrag). Dieselbe Rechnung steht als SQL in
 * server/statistik.mjs und server/leitstand/schema.mjs.
 */
export const wocheVon = (tag: string): string => {
  const ms = tagMs(tag);
  return tagVon(ms - ((new Date(ms).getUTCDay() + 6) % 7) * TAG_MS);
};

/** Ab welcher Woche (Montag) die letzten `wochen` Wochen reichen, die laufende mitgezaehlt. */
export const wochenAb = (jetzt: number, wochen: number): string =>
  tagVon(tagMs(wocheVon(tagVon(jetzt))) - (wochen - 1) * 7 * TAG_MS);

/** Kalenderwoche nach ISO 8601 zu einem Montag: Das Jahr ist das ihres Donnerstags. */
export function kalenderwoche(montag: string): { jahr: number; kw: number } {
  const donnerstag = tagMs(montag) + 3 * TAG_MS;
  const jahr = new Date(donnerstag).getUTCFullYear();
  return { jahr, kw: 1 + Math.floor((donnerstag - Date.UTC(jahr, 0, 1)) / (7 * TAG_MS)) };
}

/** In welchem Abschnitt eine Stelle liegt (x in Kacheln). */
export const abschnittVon = (kachelX: number): number =>
  Math.max(0, Math.min(STAT_GRENZEN.abschnitte - 1, Math.floor((Number.isFinite(kachelX) ? kachelX : 0) / ABSCHNITT_KACHELN)));

/** Wie viele Abschnitte ein Level dieser Breite (Kacheln) hat. */
export const abschnitteFuer = (breiteKacheln: number): number =>
  Math.max(1, Math.min(STAT_GRENZEN.abschnitte, Math.ceil(breiteKacheln / ABSCHNITT_KACHELN)));

// --- DER VORRAT AUF DEM GERAET ---------------------------------------------------------------

interface VorratLevel { a: number; g: number; t: Record<string, number> }
interface VorratTag { bau: string; level: Record<string, VorratLevel> }
export interface Vorrat {
  readonly version: number;
  readonly tage: Readonly<Record<string, VorratTag>>;
}
export const LEER: Vorrat = { version: STATISTIK_VERSION, tage: {} };

const ganz = (v: unknown, bis: number): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= bis;
const schluessel = (level: string, teil: StatTeil, summe: string): string => `${level}|${teil}|${summe}`;

/** Den Vorrat lesen. Kaputtes faellt weg; eine neuere Fassung: null (dann zaehlt dieses Geraet nicht). */
export function vorratLesen(text: string | null): Vorrat | null {
  if (!text) return LEER;
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return LEER; }
  const r = roh as { version?: unknown; tage?: unknown } | null;
  if (!r || typeof r !== "object") return LEER;
  if (typeof r.version === "number" && r.version > STATISTIK_VERSION) return null;
  const tage: Record<string, VorratTag> = {};
  for (const [tag, t] of Object.entries(r.tage && typeof r.tage === "object" ? r.tage as Record<string, unknown> : {})) {
    const x = t as { bau?: unknown; level?: unknown } | null;
    if (!istTag(tag) || !x || typeof x.bau !== "string" || !BAU_FORM.test(x.bau)) continue;
    const level: Record<string, VorratLevel> = {};
    for (const [k, l] of Object.entries(x.level && typeof x.level === "object" ? x.level as Record<string, unknown> : {})) {
      const [name, teil, summe] = k.split("|");
      const y = l as Partial<VorratLevel> | null;
      if (!name || !LEVEL_FORM.test(name) || !STAT_TEILE.includes(teil as StatTeil) || !summe || !SUMME_FORM.test(summe) || !y) continue;
      if (!ganz(y.a, STAT_GRENZEN.zahl) || !ganz(y.g, STAT_GRENZEN.zahl)) continue;
      const tode: Record<string, number> = {};
      for (const [ab, n] of Object.entries(y.t && typeof y.t === "object" ? y.t : {}))
        if (/^\d{1,3}$/.test(ab) && Number(ab) < STAT_GRENZEN.abschnitte && ganz(n, STAT_GRENZEN.zahl) && n > 0) tode[String(Number(ab))] = n;
      if (Object.keys(level).length < STAT_GRENZEN.level) level[k] = { a: y.a, g: y.g, t: tode };
    }
    tage[tag] = { bau: x.bau, level };
  }
  return { version: STATISTIK_VERSION, tage };
}

/** `kachel`: wo der Wolf "Aus!" war, x in Kacheln. */
export type Zaehlung = { art: "start" } | { art: "geschafft" } | { art: "tod"; kachel: number };

/**
 * Eins dazu. Kommt eine Zahl an ihre Grenze, bleibt sie dort stehen; ein Tag mit schon
 * STAT_GRENZEN.level Leveln nimmt kein weiteres an. Gibt einen neuen Vorrat zurueck.
 */
export function vorratZaehlen(v: Vorrat, jetzt: number, bau: string, wo: { level: string; teil: StatTeil; summe: string }, was: Zaehlung): Vorrat {
  if (!LEVEL_FORM.test(wo.level) || !SUMME_FORM.test(wo.summe) || !STAT_TEILE.includes(wo.teil) || !BAU_FORM.test(bau)) return v;
  const tag = tagVon(jetzt), k = schluessel(wo.level, wo.teil, wo.summe);
  const alt = v.tage[tag] ?? { bau, level: {} };
  if (!alt.level[k] && Object.keys(alt.level).length >= STAT_GRENZEN.level) return v;
  const l = alt.level[k] ?? { a: 0, g: 0, t: {} };
  const plus = (n: number): number => Math.min(STAT_GRENZEN.zahl, n + 1);
  const ab = was.art === "tod" ? String(abschnittVon(was.kachel)) : "";
  const neu: VorratLevel = was.art === "start" ? { ...l, a: plus(l.a) }
    : was.art === "geschafft" ? { ...l, g: plus(l.g) }
    : { ...l, t: { ...l.t, [ab]: plus(l.t[ab] ?? 0) } };
  return { version: STATISTIK_VERSION, tage: { ...v.tage, [tag]: { bau, level: { ...alt.level, [k]: neu } } } };
}

/** Abgeschlossene Tage (vor heute, UTC), die noch zu melden sind, aelteste zuerst. */
export const faelligeTage = (v: Vorrat, jetzt: number): string[] =>
  Object.keys(v.tage).filter((t) => t < tagVon(jetzt)).sort();

/** Ohne diesen Tag (gemeldet) und ohne alles, was zu alt ist, um noch anzukommen. */
export function vorratOhne(v: Vorrat, jetzt: number, tag: string | null = null): Vorrat {
  const frueh = tagVon(jetzt - VORRAT_TAGE * TAG_MS);
  return { version: STATISTIK_VERSION, tage: Object.fromEntries(Object.entries(v.tage).filter(([t]) => t !== tag && t >= frueh)) };
}

/** Die Meldung fuer einen Tag des Vorrats. null: nichts darin. */
export function meldungAus(v: Vorrat, tag: string): Meldung | null {
  const t = v.tage[tag];
  if (!t) return null;
  const level: StatLevel[] = [];
  for (const [k, l] of Object.entries(t.level).sort(([a], [b]) => (a < b ? -1 : 1))) {
    const [name, teil, summe] = k.split("|") as [string, StatTeil, string];
    const tode = Object.entries(l.t).map(([ab, n]) => [Number(ab), n] as const).sort((a, b) => a[0] - b[0]);
    // Ein Tod ohne Anlauf (Mitternacht mitten im Level): Der Anlauf zaehlt dann zum Tag davor.
    level.push({ level: name, teil, summe, angefangen: l.a, geschafft: Math.min(l.g, l.a), tode });
  }
  return level.length ? { v: STATISTIK_VERSION, tag, bau: t.bau, level } : null;
}

// --- DIE PRUEFUNG IM DIENST ------------------------------------------------------------------

export interface MeldungRegeln {
  /** Jetzt (Zeit des Dienstes): die Meldung darf bis zu tageZurueck Tage alt sein, nicht aus der Zukunft. */
  readonly jetzt: number;
  /** Gibt es dieses Level in diesem Teil? Sonst ist die ganze Meldung ungueltig. */
  readonly bekannt: (level: string, teil: StatTeil) => boolean;
  /** Wie viele Abschnitte hat dieses Level in dieser Fassung hoechstens? Unbekannte Fassung: STAT_GRENZEN.abschnitte. */
  readonly abschnitte: (level: string, summe: string) => number;
}

/**
 * EINE MELDUNG STRENG LESEN: nur die bekannten Felder in ihrer Form, alle Zahlen in ihren
 * Grenzen, jedes Level einmal, nichts Unbekanntes. Sonst null - dann verwirft der Dienst
 * die ganze Meldung. Ein Feld, das auf ein Profil oder Geraet zeigen koennte, gibt es nicht.
 */
export function meldungPruefen(roh: unknown, regeln: MeldungRegeln): Meldung | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const r = roh as Record<string, unknown>;
  if (Object.keys(r).some((k) => !["v", "tag", "bau", "level"].includes(k))) return null;
  if (r.v !== STATISTIK_VERSION || !istTag(r.tag) || typeof r.bau !== "string" || !BAU_FORM.test(r.bau)) return null;
  const heute = tagVon(regeln.jetzt), frueh = tagVon(regeln.jetzt - STAT_GRENZEN.tageZurueck * TAG_MS);
  if (r.tag > heute || r.tag < frueh) return null;
  if (!Array.isArray(r.level) || r.level.length === 0 || r.level.length > STAT_GRENZEN.level) return null;
  const gesehen = new Set<string>(), level: StatLevel[] = [];
  for (const x of r.level as unknown[]) {
    const l = x as Record<string, unknown> | null;
    if (!l || typeof l !== "object" || Array.isArray(l)) return null;
    if (Object.keys(l).some((k) => !["level", "teil", "summe", "angefangen", "geschafft", "tode"].includes(k))) return null;
    const name = l.level, teil = l.teil, summe = l.summe;
    if (typeof name !== "string" || !LEVEL_FORM.test(name) || !STAT_TEILE.includes(teil as StatTeil) || typeof summe !== "string" || !SUMME_FORM.test(summe)) return null;
    if (!regeln.bekannt(name, teil as StatTeil)) return null;
    const k = schluessel(name, teil as StatTeil, summe);
    if (gesehen.has(k)) return null;
    gesehen.add(k);
    if (!ganz(l.angefangen, STAT_GRENZEN.zahl) || !ganz(l.geschafft, STAT_GRENZEN.zahl) || l.geschafft > l.angefangen) return null;
    if (!Array.isArray(l.tode) || l.tode.length > STAT_GRENZEN.abschnitte) return null;
    const hoechstens = Math.min(STAT_GRENZEN.abschnitte, regeln.abschnitte(name, summe));
    const tode: [number, number][] = [];
    let vorher = -1;
    for (const p of l.tode as unknown[]) {
      if (!Array.isArray(p) || p.length !== 2 || !ganz(p[0], hoechstens - 1) || !ganz(p[1], STAT_GRENZEN.zahl) || p[1] < 1 || p[0] <= vorher) return null;
      vorher = p[0];
      tode.push([p[0], p[1]]);
    }
    // Nichts darin: kein Grund, es zu schicken.
    if (l.angefangen === 0 && tode.length === 0) return null;
    level.push({ level: name, teil: teil as StatTeil, summe, angefangen: l.angefangen, geschafft: l.geschafft, tode });
  }
  return { v: STATISTIK_VERSION, tag: r.tag, bau: r.bau, level };
}
