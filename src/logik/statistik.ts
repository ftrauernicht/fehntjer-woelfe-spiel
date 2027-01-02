/**
 * ANONYME ZAEHLER DES SPIELS (ADR 0096 Punkt 10, Stufe 3; ADR 0103 samt Nachtrag "Zwischenstaende").
 * Reine Rechnung, ohne Phaser und ohne Browser - das Geraet zaehlt und sendet damit, der
 * Abgleich-Dienst prueft damit.
 *
 * Nur mit eingeschaltetem "Online" zaehlt das Geraet je Tag (UTC) und Level:
 *
 *   angefangen   jeder Anlauf (Start oder Neustart des Levels)
 *   geschafft    im Ziel
 *   tode         je Abschnitt (zehn Kacheln) die "Aus!"
 *
 * Gezaehlt wird JE GERAET, nicht je Profil: Der Vorrat liegt ausserhalb jedes Profils und
 * reist nie mit dem Abgleich. Was dazukommt, geht als ZWISCHENSTAND an `POST /statistik`:
 * nur das, was seit der letzten angekommenen Meldung dazukam (ein Delta), ohne Profil-ID, ohne
 * Geheimnis, ohne Zeit des Geraets. Abgezogen wird erst, was angekommen ist; was waehrend des
 * Sendens dazukommt, bleibt fuer die naechste Meldung. Was nicht ankommt, wartet hoechstens
 * VORRAT_TAGE.
 *
 * Der Dienst addiert die Meldung in Tagessummen und vergisst sie. Damit eine kleine Gruppe
 * im Leitstand nicht auffaellt, zaehlt er je Zelle die GERAETE-TAGE, die dazu beitrugen
 * (`meldungen`); unter 5 zeigt der Leitstand nichts. Weil ein Geraet am Tag mehrere Deltas
 * schickt, traegt jede Zelle das Kennzeichen `erste`: die erste Meldung dieses Geraets fuer
 * diese Zelle an diesem Tag. Nur dann zaehlt der Dienst `meldungen` hoch. Welche Zellen heute
 * schon gemeldet sind, weiss nur das Geraet.
 */

/** Fassung der Meldung. 1: ein abgeschlossener Tag (aeltere Baue, der Dienst nimmt sie weiter an); 2: Delta mit Kennzeichen. */
export const MELDUNG_VERSION = 2;
/** Fassung des Vorrats auf dem Geraet. Ein aelterer Bau liest Fassung 2 nicht und zaehlt dann nicht mehr. */
export const VORRAT_VERSION = 2;

/** Plausibilitaet: mehr nimmt der Dienst in einer Meldung nicht an (und das Geraet zaehlt nicht weiter). */
export const STAT_GRENZEN = {
  /** Verschiedene Level (je Teil und Fassung) in einer Meldung. */
  level: 50,
  /** Abschnitte mit Toden je Level. */
  abschnitte: 200,
  /** Jede einzelne Zahl; auf dem Geraet auch Anlaeufe und geschafft je Tag zusammen. */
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

/**
 * Wann das Geraet Zwischenstaende schickt (spiel/statistik-ablage.ts): beim Start, alle
 * `abstandMs`, wenn es etwas Neues gibt, `nachLevelMs` nach einem geschafften Level (aber nie
 * frueher als `mindestensMs` nach dem letzten Senden) und beim Verlassen der Seite.
 */
export const ZWISCHEN = {
  abstandMs: 5 * 60_000,
  nachLevelMs: 20_000,
  mindestensMs: 2 * 60_000,
  /** Eine Meldung ohne Antwort (Seite zu, Geraet schlaeft) gilt nach dieser Zeit als angekommen: lieber eine Zaehlung zu wenig als doppelt. */
  unterwegsMs: 60_000,
  /** Nach 429 (Bremse des Dienstes) so lange keinen neuen Versuch. */
  gebremstMs: 15 * 60_000,
} as const;

export type StatTeil = "allein" | "zusammen";
export const STAT_TEILE: readonly StatTeil[] = ["allein", "zusammen"];

/** Ein Level in einer Meldung (Fassung 2): das Delta seit der letzten angekommenen Meldung. */
export interface StatLevel {
  readonly level: string;
  readonly teil: StatTeil;
  /** Pruefsumme der Leveldaten (logik/level-pruefsumme.ts): eine Waermekarte je Fassung. */
  readonly summe: string;
  readonly angefangen: number;
  readonly geschafft: number;
  /** [Abschnitt, Anzahl, erste], Abschnitte aufsteigend, jeder einmal, Anzahl ab 1. */
  readonly tode: readonly (readonly [number, number, boolean])[];
  /** Erste Meldung dieses Geraets fuer diese Zelle (Tag, Level, Teil, Fassung). */
  readonly erste: boolean;
}

/** Eine Meldung (Fassung 2): ein Stueck eines Tages eines Geraets. `erste`: erste Meldung des Geraets an diesem Tag (fuer die Spielversion). */
export interface Meldung {
  readonly v: number;
  readonly tag: string;
  readonly bau: string;
  readonly erste: boolean;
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

/**
 * Eine Zelle eines Tages. `a`, `g`, `t`: gezaehlt, noch nicht angekommen. `sa`, `sg`: schon
 * angekommen (damit geschafft ueber den Tag nie ueber angefangen steigt). `m`: die Zelle ist
 * heute gemeldet; `mt`: diese Abschnitte sind heute gemeldet.
 */
interface VorratLevel { a: number; g: number; t: Record<string, number>; sa?: number; sg?: number; m?: 1; mt?: number[] }
/** `m`: an diesem Tag ist schon eine Meldung angekommen (Spielversion gezaehlt). */
interface VorratTag { bau: string; level: Record<string, VorratLevel>; m?: 1 }
/** Was gerade unterwegs ist: das Delta, und welche Kennzeichen es traegt (`e`, `et`, `erste`). */
interface UnterwegsLevel { a: number; g: number; t: Record<string, number>; e: boolean; et: number[] }
interface Unterwegs { tag: string; seit: number; erste: boolean; level: Record<string, UnterwegsLevel> }
export interface Vorrat {
  readonly version: number;
  readonly tage: Readonly<Record<string, VorratTag>>;
  /** Eine Meldung, auf deren Antwort noch gewartet wird. Solange sie da ist, sendet niemand sonst. */
  readonly unterwegs?: Unterwegs;
  /** "Online" war an diesem Tag aus, nachdem schon gemeldet war: bis zum Ende des Tages zaehlt das Geraet nicht. */
  readonly ruhe?: string;
}
export const LEER: Vorrat = { version: VORRAT_VERSION, tage: {} };

const ganz = (v: unknown, bis: number): v is number => typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= bis;
const schluessel = (level: string, teil: StatTeil, summe: string): string => `${level}|${teil}|${summe}`;
const schluesselGilt = (k: string): boolean => {
  const [name, teil, summe] = k.split("|");
  return !!name && LEVEL_FORM.test(name) && STAT_TEILE.includes(teil as StatTeil) && !!summe && SUMME_FORM.test(summe);
};
const abschnittGilt = (ab: string): boolean => /^\d{1,3}$/.test(ab) && Number(ab) < STAT_GRENZEN.abschnitte;
const todeLesen = (roh: unknown): Record<string, number> => {
  const tode: Record<string, number> = {};
  for (const [ab, n] of Object.entries(roh && typeof roh === "object" ? roh : {}))
    if (abschnittGilt(ab) && ganz(n, STAT_GRENZEN.zahl) && n > 0) tode[String(Number(ab))] = n;
  return tode;
};
const abschnitteLesen = (roh: unknown): number[] =>
  Array.isArray(roh) ? [...new Set(roh.filter((x): x is number => ganz(x, STAT_GRENZEN.abschnitte - 1)))].sort((a, b) => a - b) : [];

/**
 * Den Vorrat lesen (Fassung 1 der aelteren Baue oder 2). Kaputtes faellt weg; eine neuere Fassung:
 * null (dann zaehlt dieses Geraet nicht). Fassung 1 kennt nichts Gemeldetes: Alles darin ist noch
 * nicht angekommen, denn Fassung 1 schickte nur abgeschlossene Tage und loeschte sie danach.
 */
export function vorratLesen(text: string | null): Vorrat | null {
  if (!text) return LEER;
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return LEER; }
  const r = roh as { version?: unknown; tage?: unknown; unterwegs?: unknown; ruhe?: unknown } | null;
  if (!r || typeof r !== "object") return LEER;
  if (typeof r.version === "number" && r.version > VORRAT_VERSION) return null;
  const tage: Record<string, VorratTag> = {};
  for (const [tag, t] of Object.entries(r.tage && typeof r.tage === "object" ? r.tage as Record<string, unknown> : {})) {
    const x = t as { bau?: unknown; level?: unknown; m?: unknown } | null;
    if (!istTag(tag) || !x || typeof x.bau !== "string" || !BAU_FORM.test(x.bau)) continue;
    const level: Record<string, VorratLevel> = {};
    for (const [k, l] of Object.entries(x.level && typeof x.level === "object" ? x.level as Record<string, unknown> : {})) {
      const y = l as Partial<Record<keyof VorratLevel, unknown>> | null;
      if (!schluesselGilt(k) || !y || !ganz(y.a, STAT_GRENZEN.zahl) || !ganz(y.g, STAT_GRENZEN.zahl)) continue;
      const sa = y.sa === undefined ? 0 : y.sa, sg = y.sg === undefined ? 0 : y.sg;
      if (!ganz(sa, STAT_GRENZEN.zahl) || !ganz(sg, STAT_GRENZEN.zahl) || sa + y.a > STAT_GRENZEN.zahl || sg + y.g > STAT_GRENZEN.zahl) continue;
      const neu: VorratLevel = { a: y.a, g: y.g, t: todeLesen(y.t) };
      if (sa) neu.sa = sa;
      if (sg) neu.sg = sg;
      if (y.m === 1) neu.m = 1;
      const mt = abschnitteLesen(y.mt);
      if (mt.length) neu.mt = mt;
      if (Object.keys(level).length < STAT_GRENZEN.level) level[k] = neu;
    }
    tage[tag] = { bau: x.bau, level, ...(x.m === 1 ? { m: 1 as const } : {}) };
  }
  const u = unterwegsLesen(r.unterwegs);
  return { version: VORRAT_VERSION, tage, ...(u ? { unterwegs: u } : {}), ...(istTag(r.ruhe) ? { ruhe: r.ruhe } : {}) };
}

function unterwegsLesen(roh: unknown): Unterwegs | null {
  const u = roh as { tag?: unknown; seit?: unknown; erste?: unknown; level?: unknown } | null;
  if (!u || typeof u !== "object" || !istTag(u.tag) || !ganz(u.seit, Number.MAX_SAFE_INTEGER) || typeof u.erste !== "boolean") return null;
  // Als Liste gesammelt und erst am Ende zum Objekt: kein Schreiben unter einem gelesenen Namen
  // (schluesselGilt laesst ohnehin nur "level|teil|summe" durch, nie "__proto__").
  const eintraege: Array<[string, UnterwegsLevel]> = [];
  for (const [k, l] of Object.entries(u.level && typeof u.level === "object" ? u.level as Record<string, unknown> : {})) {
    const y = l as Partial<Record<keyof UnterwegsLevel, unknown>> | null;
    if (!schluesselGilt(k) || !y || !ganz(y.a, STAT_GRENZEN.zahl) || !ganz(y.g, STAT_GRENZEN.zahl) || typeof y.e !== "boolean") return null;
    eintraege.push([k, { a: y.a, g: y.g, t: todeLesen(y.t), e: y.e, et: abschnitteLesen(y.et) }]);
  }
  return { tag: u.tag, seit: u.seit, erste: u.erste, level: Object.fromEntries(eintraege) };
}

/** `kachel`: wo der Wolf "Aus!" war, x in Kacheln. */
export type Zaehlung = { art: "start" } | { art: "geschafft" } | { art: "tod"; kachel: number };

/**
 * Eins dazu. Kommt eine Zahl an ihre Grenze (Anlaeufe und geschafft: ueber den ganzen Tag,
 * gemeldet und nicht gemeldet zusammen), bleibt sie dort stehen; ein Tag mit schon
 * STAT_GRENZEN.level Leveln nimmt kein weiteres an. Was gerade unterwegs ist, bleibt, wie es
 * ist: Gezaehlt wird nur in den Rest. Gibt einen neuen Vorrat zurueck.
 */
export function vorratZaehlen(v: Vorrat, jetzt: number, bau: string, wo: { level: string; teil: StatTeil; summe: string }, was: Zaehlung): Vorrat {
  if (!LEVEL_FORM.test(wo.level) || !SUMME_FORM.test(wo.summe) || !STAT_TEILE.includes(wo.teil) || !BAU_FORM.test(bau)) return v;
  const tag = tagVon(jetzt), k = schluessel(wo.level, wo.teil, wo.summe);
  if (v.ruhe === tag) return v;
  const alt = v.tage[tag] ?? { bau, level: {} };
  if (!alt.level[k] && Object.keys(alt.level).length >= STAT_GRENZEN.level) return v;
  const l = alt.level[k] ?? { a: 0, g: 0, t: {} };
  const Z = STAT_GRENZEN.zahl;
  const ab = was.art === "tod" ? String(abschnittVon(was.kachel)) : "";
  const neu: VorratLevel = was.art === "start" ? { ...l, a: (l.sa ?? 0) + l.a < Z ? l.a + 1 : l.a }
    : was.art === "geschafft" ? { ...l, g: (l.sg ?? 0) + l.g < Z ? l.g + 1 : l.g }
    : { ...l, t: { ...l.t, [ab]: Math.min(Z, (l.t[ab] ?? 0) + 1) } };
  return { ...v, version: VORRAT_VERSION, tage: { ...v.tage, [tag]: { ...alt, bau, level: { ...alt.level, [k]: neu } } } };
}

/** Was vom Vorrat bleibt, wenn "Online" ausgeht: nichts - ausser dem Datum, falls heute schon gemeldet war (siehe `ruhe`). */
export function vorratVergessen(v: Vorrat, jetzt: number): Vorrat | null {
  const heute = tagVon(jetzt);
  const gemeldet = v.tage[heute]?.m === 1 || v.unterwegs?.tag === heute || v.ruhe === heute;
  return gemeldet ? { version: VORRAT_VERSION, tage: {}, ruhe: heute } : null;
}

// --- DELTA, UNTERWEGS, ANGEKOMMEN ------------------------------------------------------------

/** Das Delta eines Tages: was noch nicht angekommen ist, mit Kennzeichen. null: nichts Neues. */
export function paketFuer(v: Vorrat, tag: string): { meldung: Meldung; unterwegs: Omit<Unterwegs, "seit"> } | null {
  const t = v.tage[tag];
  if (!t) return null;
  const level: StatLevel[] = [], rec: Record<string, UnterwegsLevel> = {};
  for (const [k, l] of Object.entries(t.level).sort(([a], [b]) => (a < b ? -1 : 1))) {
    const [name, teil, summe] = k.split("|") as [string, StatTeil, string];
    const sa = l.sa ?? 0, sg = l.sg ?? 0;
    // Geschafft nie ueber angefangen, ueber den ganzen Tag gerechnet. Ein "im Ziel" ohne Anlauf an diesem Tag
    // (Mitternacht mitten im Level) bleibt liegen, bis ein Anlauf dazukommt, sonst verfaellt es mit dem Tag.
    const a = l.a, g = Math.max(0, Math.min(l.g, sa + a - sg));
    const gemeldet = new Set(l.mt ?? []);
    const tode = Object.entries(l.t).map(([ab, n]) => [Number(ab), n, !gemeldet.has(Number(ab))] as const).sort((x, y) => x[0] - y[0]);
    if (a === 0 && g === 0 && tode.length === 0) continue;
    level.push({ level: name, teil, summe, angefangen: a, geschafft: g, tode, erste: l.m !== 1 });
    rec[k] = { a, g, t: Object.fromEntries(tode.map(([ab, n]) => [String(ab), n])), e: l.m !== 1, et: tode.filter((x) => x[2]).map((x) => x[0]) };
  }
  if (!level.length) return null;
  const erste = t.m !== 1;
  return { meldung: { v: MELDUNG_VERSION, tag, bau: t.bau, erste, level }, unterwegs: { tag, erste, level: rec } };
}

/**
 * Das naechste Paket: abgeschlossene Tage zuerst (aelteste zuerst), dann heute. Abgeschlossene
 * Tage ohne Neues fallen dabei weg. Gibt den (vielleicht kleineren) Vorrat und das Paket zurueck.
 */
export function naechstesPaket(v: Vorrat, jetzt: number): { vorrat: Vorrat; paket: ReturnType<typeof paketFuer> } {
  const heute = tagVon(jetzt), tage = { ...v.tage };
  let weg = false;
  for (const tag of Object.keys(v.tage).sort()) {
    const paket = paketFuer(v, tag);
    if (paket) return { vorrat: weg ? { ...v, tage } : v, paket };
    if (tag < heute) { delete tage[tag]; weg = true; }
  }
  return { vorrat: weg ? { ...v, tage } : v, paket: null };
}

/**
 * Die Meldung unterwegs ist angekommen (200, oder keine Antwort mehr zu erwarten): ihr Delta vom
 * Rest abziehen. Was waehrenddessen dazukam, bleibt. `gezaehlt` false (400/413: der Dienst hat sie
 * verworfen): abziehen, aber die Kennzeichen nicht als gemeldet merken. Ein abgeschlossener Tag
 * ohne Neues faellt danach weg.
 */
export function angekommen(v: Vorrat, jetzt: number, gezaehlt = true): Vorrat {
  const u = v.unterwegs;
  if (!u) return v;
  const { unterwegs: _weg, ...ohne } = v;
  const t = v.tage[u.tag];
  if (!t) return ohne;
  const level = { ...t.level };
  for (const [k, d] of Object.entries(u.level)) {
    const l = level[k];
    if (!l) continue;
    const tode = { ...l.t };
    for (const [ab, n] of Object.entries(d.t)) { const r = (tode[ab] ?? 0) - n; if (r > 0) tode[ab] = r; else delete tode[ab]; }
    const neu: VorratLevel = { a: Math.max(0, l.a - d.a), g: Math.max(0, l.g - d.g), t: tode, sa: (l.sa ?? 0) + Math.min(d.a, l.a), sg: (l.sg ?? 0) + Math.min(d.g, l.g) };
    if (l.m === 1 || (gezaehlt && d.e)) neu.m = 1;
    const mt = [...new Set([...(l.mt ?? []), ...(gezaehlt ? d.et : [])])].sort((a, b) => a - b);
    if (mt.length) neu.mt = mt;
    level[k] = neu;
  }
  const tag: VorratTag = { ...t, level, ...(t.m === 1 || (gezaehlt && u.erste) ? { m: 1 as const } : {}) };
  const w: Vorrat = { ...ohne, tage: { ...v.tage, [u.tag]: tag } };
  if (u.tag < tagVon(jetzt) && !paketFuer(w, u.tag)) {
    const { [u.tag]: _tag, ...rest } = w.tage;
    return { ...w, tage: rest };
  }
  return w;
}

/** Die Meldung unterwegs ist nicht angekommen (kein Netz, 429, 5xx): alles bleibt fuer das naechste Mal. */
export function zurueck(v: Vorrat): Vorrat {
  if (!v.unterwegs) return v;
  const { unterwegs: _weg, ...ohne } = v;
  return ohne;
}

/**
 * Aufraeumen vor jedem Senden: Tage, die zu alt sind, um noch anzukommen, fallen weg, ebenso eine
 * abgelaufene `ruhe`. Eine Meldung, auf deren Antwort seit ZWISCHEN.unterwegsMs niemand mehr wartet
 * (die Seite wurde geschlossen), gilt als angekommen: `keepalive` schickt sie auch dann noch ab,
 * und eine Zaehlung zu wenig ist besser als eine doppelte.
 */
export function vorratAufraeumen(v: Vorrat, jetzt: number): Vorrat {
  let w = v;
  if (w.unterwegs && (jetzt - w.unterwegs.seit >= ZWISCHEN.unterwegsMs || w.unterwegs.seit > jetzt + ZWISCHEN.unterwegsMs)) w = angekommen(w, jetzt);
  const frueh = tagVon(jetzt - VORRAT_TAGE * TAG_MS), heute = tagVon(jetzt);
  const alt = Object.keys(w.tage).filter((t) => t < frueh);
  if (alt.length) w = { ...w, tage: Object.fromEntries(Object.entries(w.tage).filter(([t]) => t >= frueh)) };
  if (w.ruhe !== undefined && w.ruhe < heute) { const { ruhe: _r, ...ohne } = w; w = ohne; }
  return w;
}

/** Wie das Geraet den Vorrat liest, schreibt und eine Meldung abschickt (spiel/statistik-ablage.ts; in der Pruefung nachgebaut). */
export interface StatWeg {
  lesen(): Vorrat | null;
  schreiben(v: Vorrat): void;
  /** HTTP-Status; 0: nicht angekommen (kein Netz); -1: unklar (Zeit abgelaufen), gilt als angekommen. */
  schicken(m: Meldung): Promise<number>;
  jetzt(): number;
}

/**
 * SENDEN, BIS NICHTS NEUES MEHR DA IST. Je Runde: aufraeumen, das naechste Paket als `unterwegs`
 * vermerken, abschicken, danach den Vorrat NEU lesen (waehrenddessen kann gezaehlt worden sein)
 * und erst dann abziehen. Bis zum Abschicken laeuft alles ohne Warten, damit es auch beim
 * Verlassen der Seite noch hinausgeht. Ist schon etwas unterwegs (anderer Tab, anderer Lauf),
 * sendet dieser Lauf nichts.
 */
export async function vorratSenden(weg: StatWeg): Promise<{ ergebnis: "fertig" | "besetzt" | "warten" | "aus"; gesendet: number; status?: number }> {
  let gesendet = 0;
  for (let runde = 0; runde <= VORRAT_TAGE + 2; runde++) {
    const jetzt = weg.jetzt(), v0 = weg.lesen();
    if (!v0) return { ergebnis: "aus", gesendet };
    const { vorrat: v, paket } = naechstesPaket(vorratAufraeumen(v0, jetzt), jetzt);
    if (v.unterwegs || !paket) {
      if (v !== v0) weg.schreiben(v);
      return { ergebnis: v.unterwegs ? "besetzt" : "fertig", gesendet };
    }
    weg.schreiben({ ...v, unterwegs: { ...paket.unterwegs, seit: jetzt } });
    const status = await weg.schicken(paket.meldung);
    gesendet++;
    const w = weg.lesen();
    // "Online" ist inzwischen aus, oder ein anderer Lauf hat die Meldung schon erledigt: nichts mehr anfassen.
    if (!w || w.unterwegs?.seit !== jetzt || w.unterwegs.tag !== paket.unterwegs.tag) return { ergebnis: w ? "besetzt" : "aus", gesendet };
    if (status === 200 || status === -1) weg.schreiben(angekommen(w, weg.jetzt()));
    else if (status === 400 || status === 413) weg.schreiben(angekommen(w, weg.jetzt(), false));
    else { weg.schreiben(zurueck(w)); return { ergebnis: "warten", gesendet, status }; }
  }
  return { ergebnis: "fertig", gesendet };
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

const FELDER = { 1: ["v", "tag", "bau", "level"], 2: ["v", "tag", "bau", "erste", "level"] } as const;
const LEVEL_FELDER = { 1: ["level", "teil", "summe", "angefangen", "geschafft", "tode"], 2: ["level", "teil", "summe", "angefangen", "geschafft", "tode", "erste"] } as const;

/**
 * EINE MELDUNG STRENG LESEN: nur die bekannten Felder in ihrer Form, alle Zahlen in ihren
 * Grenzen, jedes Level einmal, nichts Unbekanntes. Sonst null - dann verwirft der Dienst
 * die ganze Meldung. Ein Feld, das auf ein Profil oder Geraet zeigen koennte, gibt es nicht.
 *
 * Fassung 1 (ein abgeschlossener Tag, aeltere Baue): wie bisher, geschafft nie ueber angefangen;
 * heraus kommt sie in Fassung 2 mit `erste` ueberall, denn sie ist die einzige Meldung des Geraets
 * fuer diesen Tag. Fassung 2 (Delta): dazu genau das Kennzeichen `erste` an der Meldung, an jedem
 * Level und an jedem Abschnitt, sonst nichts Neues. Ein Delta darf geschafft ohne angefangen
 * tragen (der Anlauf kam mit einer frueheren Meldung). Die Kennzeichen muessen zueinander passen:
 * Die erste Meldung eines Tages ist fuer jede Zelle die erste, und ein Abschnitt kann nicht vor
 * seinem Level gemeldet sein.
 */
export function meldungPruefen(roh: unknown, regeln: MeldungRegeln): Meldung | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const r = roh as Record<string, unknown>;
  if (r.v !== 1 && r.v !== 2) return null;
  const v = r.v, v2 = v === 2;
  if (Object.keys(r).some((k) => !(FELDER[v] as readonly string[]).includes(k))) return null;
  if (v2 && typeof r.erste !== "boolean") return null;
  const tagErste = v2 ? r.erste as boolean : true;
  if (!istTag(r.tag) || typeof r.bau !== "string" || !BAU_FORM.test(r.bau)) return null;
  const heute = tagVon(regeln.jetzt), frueh = tagVon(regeln.jetzt - STAT_GRENZEN.tageZurueck * TAG_MS);
  if (r.tag > heute || r.tag < frueh) return null;
  if (!Array.isArray(r.level) || r.level.length === 0 || r.level.length > STAT_GRENZEN.level) return null;
  const gesehen = new Set<string>(), level: StatLevel[] = [];
  for (const x of r.level as unknown[]) {
    const l = x as Record<string, unknown> | null;
    if (!l || typeof l !== "object" || Array.isArray(l)) return null;
    if (Object.keys(l).some((k) => !(LEVEL_FELDER[v] as readonly string[]).includes(k))) return null;
    if (v2 && typeof l.erste !== "boolean") return null;
    const erste = v2 ? l.erste as boolean : true;
    if (tagErste && !erste) return null;
    const name = l.level, teil = l.teil, summe = l.summe;
    if (typeof name !== "string" || !LEVEL_FORM.test(name) || !STAT_TEILE.includes(teil as StatTeil) || typeof summe !== "string" || !SUMME_FORM.test(summe)) return null;
    if (!regeln.bekannt(name, teil as StatTeil)) return null;
    const k = schluessel(name, teil as StatTeil, summe);
    if (gesehen.has(k)) return null;
    gesehen.add(k);
    if (!ganz(l.angefangen, STAT_GRENZEN.zahl) || !ganz(l.geschafft, STAT_GRENZEN.zahl)) return null;
    if (!v2 && l.geschafft > l.angefangen) return null;
    if (!Array.isArray(l.tode) || l.tode.length > STAT_GRENZEN.abschnitte) return null;
    const hoechstens = Math.min(STAT_GRENZEN.abschnitte, regeln.abschnitte(name, summe));
    const tode: [number, number, boolean][] = [];
    let vorher = -1;
    for (const p of l.tode as unknown[]) {
      if (!Array.isArray(p) || p.length !== (v2 ? 3 : 2) || !ganz(p[0], hoechstens - 1) || !ganz(p[1], STAT_GRENZEN.zahl) || p[1] < 1 || p[0] <= vorher) return null;
      if (v2 && typeof p[2] !== "boolean") return null;
      const todErste = v2 ? p[2] as boolean : true;
      if (erste && !todErste) return null;
      vorher = p[0];
      tode.push([p[0], p[1], todErste]);
    }
    // Nichts darin: kein Grund, es zu schicken.
    if (l.angefangen === 0 && l.geschafft === 0 && tode.length === 0) return null;
    level.push({ level: name, teil: teil as StatTeil, summe, angefangen: l.angefangen, geschafft: l.geschafft, tode, erste });
  }
  return { v: MELDUNG_VERSION, tag: r.tag, bau: r.bau, erste: tagErste, level };
}
