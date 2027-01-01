/**
 * DER TEIL "betreiber" - was der Betreiber im Leitstand an einem Online-Profil
 * geaendert hat (ADR 0096, Stufe 2). Reine Rechnung, ohne Phaser und ohne Browser.
 *
 * Geschrieben wird dieser Teil NUR vom Abgleich-Dienst: Er baut ihn bei jedem Abgleich
 * frisch aus den Zeilen des Leitstands (`betreiberBauen`), verwirft, was ein Geraet als
 * "betreiber" schickt, und haengt ihn an die Antwort. Das Geraet haelt nur eine Kopie
 * und wendet sie an, auch offline:
 *
 *   punkte     Gutschriften minus Abzuege; kommt zum Kontostand dazu (nie unter null)
 *   name       ein Freitextname, der ueber dem Namen aus der Wortliste liegt
 *   level      gesetzte Werte je Teil ("erfolge", "zusammen") und Level, oder null fuer
 *              "nicht geschafft". `k` ist die Nummer der Aenderung.
 *   frei       Freischaltungen: Level der Saison, Level zu zweit, der Levelmaker
 *   nr         steigt mit jeder Aenderung und Ruecknahme; danach geht der Teil beim
 *              Zusammenfuehren (logik/abgleich.ts, TEIL_ART "dienst")
 *
 * GESETZTE LEVELWERTE LIEGEN BEIM LESEN UEBER DEN ERFOLGEN (`wirksam`): Gespeichert
 * bleibt, was gespielt wurde, und kein Abgleich bringt einen gesenkten Wert zurueck.
 * Was das Kind NACH dem Setzen wirklich spielt, merkt sich das Geraet im Teil
 * "nachgespielt" (je Level und Nummer der Aenderung); der wirksame Wert ist das Bessere
 * aus gesetzt und nachgespielt. In die Bestenliste kommt davon nichts: Dort steht nur,
 * was der Pruefer nachgespielt hat.
 *
 * Der Leser ist streng und nachsichtig zugleich: Kaputtes faellt weg, statt das Spiel
 * anzuhalten, und ein Name, der die Regel nicht besteht, wird nie gezeigt.
 */
import { bester, type Erfolg, type Erfolge, type Rang } from "./erfolge.ts";

export const BETREIBER_VERSION = 1;
export const TEIL_BETREIBER = "betreiber";
export const TEIL_NACHGESPIELT = "nachgespielt";

export type Teil = "erfolge" | "zusammen";
export const TEILE: readonly Teil[] = ["erfolge", "zusammen"];

export interface BetreiberName {
  readonly text: string;
  /** Seit wann (Zeit des Dienstes, ms) - Teil der Signatur. */
  readonly seit: number;
  /** Nummer des Schluessels, mit dem signiert wurde (BETREIBER_SCHLUESSEL). */
  readonly schluessel: number;
  /** ECDSA P-256, base64url (r||s). null: der Leitstand hatte keinen Schluessel. */
  readonly signatur: string | null;
}
export interface Gesetzt {
  /** Nummer der Aenderung im Leitstand: nur was danach gespielt wurde, zaehlt dazu. */
  readonly k: number;
  /** null: "nicht geschafft". */
  readonly e: Erfolg | null;
}
export interface Betreiber {
  readonly version: number;
  readonly nr: number;
  readonly geaendert: number;
  readonly punkte: number;
  readonly name: BetreiberName | null;
  readonly level: Readonly<Record<Teil, Readonly<Record<string, Gesetzt>>>>;
  readonly frei: { readonly saison: readonly string[]; readonly zusammen: readonly string[]; readonly levelmaker: boolean };
}

/** So viel ein einzelner Eingriff hoechstens gutschreiben oder abziehen darf. */
export const PUNKTE_JE_EINGRIFF = 10_000;
/** Die Summe bleibt in diesem Rahmen, was auch immer in den Zeilen steht. */
const PUNKTE_HOECHSTENS = 10_000_000;

const RAENGE: readonly Rang[] = ["bronze", "silber", "gold", "platin"];
const LEVEL_FORM = /^[a-z0-9-]{1,40}$/;

// --- DIE NAMENSREGEL ------------------------------------------------------------------

/**
 * EIN FREITEXTNAME DES BETREIBERS (ADR 0096, Punkt 8): nach NFC 2 bis 24 Zeichen, nur
 * lateinische Buchstaben (mit Umlauten und Akzenten), Ziffern, Leerzeichen, Bindestrich,
 * Punkt und Apostroph. Am Anfang ein Buchstabe oder eine Ziffer, kein Leerzeichen am Ende,
 * keine zwei hintereinander. Damit sind Steuerzeichen, Schreibrichtungswechsel,
 * unsichtbare Zeichen, spitze Klammern und Emojis ausgeschlossen. Dieselbe Regel gilt im
 * Leitstand und auf dem Geraet.
 */
const BUCHSTABE = "A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F\u1E00-\u1EFF";
const NAME_REGEL = new RegExp(`^[${BUCHSTABE}0-9](?:[${BUCHSTABE}0-9.'\u2019-]| (?! ))*$`);
export const NAME_MIN = 2, NAME_MAX = 24;

export function betreiberNameGilt(text: unknown): text is string {
  if (typeof text !== "string" || text !== text.normalize("NFC")) return false;
  const n = [...text].length;
  return n >= NAME_MIN && n <= NAME_MAX && NAME_REGEL.test(text) && !text.endsWith(" ");
}

/** Was der Leitstand vor der Pruefung aus einer Eingabe macht: NFC, Raender weg, Leerzeichen einfach. */
export const nameVorbereiten = (text: string): string => text.normalize("NFC").trim().replace(/\s+/g, " ");

/** Auf einer Kachel in zwei Zeilen, wie "Flinker" / "Wolf 7": an dem Leerzeichen, das der Mitte am naechsten ist. */
export function nameZeilen(text: string): [string, string] {
  const mitte = text.length / 2;
  let bei = -1;
  for (let i = 0; i < text.length; i++) if (text[i] === " " && (bei < 0 || Math.abs(i - mitte) < Math.abs(bei - mitte))) bei = i;
  return bei < 0 ? [text, ""] : [text.slice(0, bei), text.slice(bei + 1)];
}

/** Was signiert wird: Name, Zeit und Schluessel, ohne Profil (der Treff kennt keine Profil-ID). */
export const signaturText = (n: Pick<BetreiberName, "text" | "seit" | "schluessel">): string => `fw-name|1|${n.schluessel}|${n.seit}|${n.text}`;

/** Ein oeffentlicher Schluessel des Leitstands (JWK, P-256): x und y, je 32 Byte base64url. */
export type Schluessel = Readonly<Record<number, { readonly x: string; readonly y: string }>>;

/**
 * Die oeffentlichen Schluessel des Leitstands, mit Nummer. Hier leer: Das Spiel bekommt sie
 * beim Bauen (VITE_BETREIBER_SCHLUESSEL, Repository-Variable BETREIBER_SCHLUESSEL, ADR 0103)
 * und liest sie mit `schluesselAus` (spiel/betreiber-ablage.ts). Ohne Schluessel zeigt das
 * Spiel den Namen vom Betreiber wie bisher ungeprueft; mit Schluessel nur, wenn die Signatur
 * stimmt - auf dem eigenen Geraet und im Treff beim anderen. Den Schluessel erzeugt
 * `node server/leitstand/einrichten.mjs schluessel <datei>`.
 */
export const BETREIBER_SCHLUESSEL: Schluessel = {};

const KOORDINATE = /^[A-Za-z0-9_-]{43}$/;

/**
 * Die Schluessel aus dem Text des Baus: JSON wie `{"1":{"x":"…","y":"…"}}`, mehrere Nummern
 * erlaubt (Wechsel des Schluessels). Leer oder kaputt: keine - nie ein halber Schluessel.
 */
export function schluesselAus(text: unknown): Schluessel {
  if (typeof text !== "string" || !text.trim()) return {};
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return {}; }
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return {};
  const aus: Record<number, { x: string; y: string }> = {};
  for (const [nr, s] of Object.entries(roh as Record<string, unknown>)) {
    const k = s as { x?: unknown; y?: unknown } | null;
    if (!/^[1-9]\d{0,5}$/.test(nr) || !k || typeof k.x !== "string" || typeof k.y !== "string" || !KOORDINATE.test(k.x) || !KOORDINATE.test(k.y)) return {};
    aus[Number(nr)] = { x: k.x, y: k.y };
  }
  return aus;
}

/** Die Kennung eines Namens samt Signatur: Unter ihr merkt sich das Geraet, ob die Pruefung gelang. */
export const nameKennung = (n: BetreiberName): string => `${n.schluessel}|${n.seit}|${n.signatur ?? ""}|${n.text}`;

const ausB64 = (t: string): Uint8Array => {
  const s = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

/** Prueft die Signatur eines Namens mit Web Crypto (Browser und Node). false bei jedem Zweifel. */
export async function nameSignaturGilt(n: BetreiberName, schluessel: Schluessel = BETREIBER_SCHLUESSEL): Promise<boolean> {
  const s = schluessel[n.schluessel];
  if (!s || !n.signatur || !betreiberNameGilt(n.text) || typeof crypto === "undefined" || !crypto.subtle) return false;
  try {
    const k = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: s.x, y: s.y, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const sig = ausB64(n.signatur);
    return sig.length === 64 && await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, sig as BufferSource,
      new TextEncoder().encode(signaturText(n)) as BufferSource);
  } catch { return false; }
}

// --- LESEN --------------------------------------------------------------------------------

const zahl = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const ganz = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v);

/** Ein Levelwert, wie ihn der Leitstand setzt. null, wenn er nicht taugt. */
export function erfolgAus(v: unknown): Erfolg | null {
  const e = v as Partial<Erfolg> | null;
  if (!e || typeof e !== "object" || !RAENGE.includes(e.rang as Rang)) return null;
  if (!ganz(e.baelle) || e.baelle < 0 || e.baelle > 999 || !zahl(e.zeit) || e.zeit <= 0 || e.zeit > 36_000) return null;
  return { rang: e.rang as Rang, baelle: e.baelle, zeit: e.zeit };
}

export function nameAus(v: unknown): BetreiberName | null {
  const n = v as Partial<BetreiberName> | null;
  if (!n || typeof n !== "object" || !betreiberNameGilt(n.text) || !zahl(n.seit) || !ganz(n.schluessel)) return null;
  const sig = typeof n.signatur === "string" && /^[A-Za-z0-9_-]{40,200}$/.test(n.signatur) ? n.signatur : null;
  return { text: n.text, seit: n.seit, schluessel: n.schluessel, signatur: sig };
}

/**
 * EIN NAME, DER ZWISCHEN GERAETEN REIST (ADR 0103, Nachtrag "Namen im Treff"): genau die Felder des
 * Teils, dieselbe Namensregel (`nameAus`) und eine Signatur. Sonst null - dann gilt die Wortliste.
 * Ob die Signatur stimmt, prueft erst das Spiel.
 */
export function signierterNameAus(v: unknown): BetreiberName | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  if (Object.keys(v).some((k) => !["text", "seit", "schluessel", "signatur"].includes(k))) return null;
  const n = nameAus(v);
  return n && n.signatur ? n : null;
}

const namenListe = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && LEVEL_FORM.test(x)))].sort() : [];

/**
 * Den Teil lesen (geparstes JSON). null: kein Teil, kaputt, oder eine neuere Fassung -
 * dann gilt nichts davon, und das Spiel laeuft wie ohne Eingriff.
 */
export function betreiberLesen(roh: unknown): Betreiber | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const r = roh as Record<string, unknown>;
  if (!ganz(r.nr) || r.nr < 0 || (r.version !== undefined && (!ganz(r.version) || r.version > BETREIBER_VERSION))) return null;
  const level = { erfolge: {} as Record<string, Gesetzt>, zusammen: {} as Record<string, Gesetzt> };
  const lv = r.level && typeof r.level === "object" ? r.level as Record<string, unknown> : {};
  for (const teil of TEILE) {
    const t = lv[teil] && typeof lv[teil] === "object" ? lv[teil] as Record<string, unknown> : {};
    for (const [name, g] of Object.entries(t)) {
      const x = g as { k?: unknown; e?: unknown } | null;
      if (!LEVEL_FORM.test(name) || !x || typeof x !== "object" || !ganz(x.k)) continue;
      const e = x.e === null ? null : erfolgAus(x.e);
      if (x.e !== null && !e) continue;
      level[teil][name] = { k: x.k, e };
    }
  }
  const f = r.frei && typeof r.frei === "object" ? r.frei as Record<string, unknown> : {};
  const punkte = ganz(r.punkte) ? Math.max(-PUNKTE_HOECHSTENS, Math.min(PUNKTE_HOECHSTENS, r.punkte)) : 0;
  return {
    version: BETREIBER_VERSION, nr: r.nr, geaendert: zahl(r.geaendert) ? r.geaendert : 0, punkte,
    name: nameAus(r.name), level, frei: { saison: namenListe(f.saison), zusammen: namenListe(f.zusammen), levelmaker: f.levelmaker === true },
  };
}

/** Als JSON zum Speichern und Verschicken; ohne Name, wenn keiner gilt. */
export function betreiberAlsTeil(b: Betreiber): Record<string, unknown> {
  return { version: b.version, nr: b.nr, geaendert: b.geaendert, punkte: b.punkte, ...(b.name ? { name: b.name } : {}),
           level: b.level, frei: b.frei };
}

// --- WIRKUNG -------------------------------------------------------------------------------

/** Unter diesem Schluessel steht im Teil "nachgespielt", was nach dem Setzen gespielt wurde. */
export const nachgespieltSchluessel = (teil: Teil, level: string, k: number): string => `${teil}|${level}|${k}`;

/** Gilt fuer dieses Level ein gesetzter Wert? Dann der Schluessel, unter dem neue Laeufe zaehlen. */
export function nachgespieltFuer(b: Betreiber | null, teil: Teil, level: string): string | null {
  const g = b?.level[teil][level];
  return g ? nachgespieltSchluessel(teil, level, g.k) : null;
}

/**
 * DIE ERFOLGE, WIE SIE GELTEN: gespielt, darueber die gesetzten Werte, und davon das
 * Bessere mit dem, was seit dem Setzen gespielt wurde. Ohne Eingriff unveraendert.
 * Ein gesetztes "nicht geschafft" nimmt das Level heraus, bis es wieder gespielt wird.
 */
export function wirksam(e: Erfolge, b: Betreiber | null, nachgespielt: Erfolge | null, teil: Teil): Erfolge {
  const gesetzt = b?.level[teil];
  if (!gesetzt || Object.keys(gesetzt).length === 0) return e;
  const level: Record<string, Erfolg> = { ...e.level };
  for (const [name, g] of Object.entries(gesetzt)) {
    const nach = nachgespielt?.level[nachgespieltSchluessel(teil, name, g.k)];
    const w = g.e && nach ? bester(g.e, nach) : (g.e ?? nach ?? null);
    if (w) level[name] = w; else delete level[name];
  }
  return { ...e, level };
}

export const saisonFrei = (b: Betreiber | null, level: string): boolean => !!b && b.frei.saison.includes(level);
export const zusammenFrei = (b: Betreiber | null, level: string): boolean => !!b && b.frei.zusammen.includes(level);
export const levelmakerFrei = (b: Betreiber | null): boolean => !!b && b.frei.levelmaker;

// --- BAUEN (nur der Dienst) ------------------------------------------------------------------

/** Eine gueltige Zeile aus leitstand.aenderung, wie der Dienst sie liest. */
export interface AenderungZeile {
  readonly nr: number;
  readonly art: string;
  readonly inhalt: unknown;
  readonly signatur?: string | null;
}

/**
 * DEN TEIL BAUEN, aus den gueltigen Zeilen (aktiv) eines Profils und seinem Stand
 * (`nr`, `geaendert` aus leitstand.profil_stand). Abgleich und Leitstand rechnen damit
 * gleich; was eine Zeile nicht taugt, faellt weg.
 */
export function betreiberBauen(zeilen: readonly AenderungZeile[], nr: number, geaendert: number): Betreiber {
  let punkte = 0, name: BetreiberName | null = null, levelmaker = false;
  const level = { erfolge: {} as Record<string, Gesetzt>, zusammen: {} as Record<string, Gesetzt> };
  const saison = new Set<string>(), zusammen = new Set<string>();
  for (const z of [...zeilen].sort((a, b) => a.nr - b.nr)) {
    const i = (z.inhalt && typeof z.inhalt === "object" ? z.inhalt : {}) as Record<string, unknown>;
    if (z.art === "punkte" && ganz(i.wert) && Math.abs(i.wert) <= PUNKTE_JE_EINGRIFF) punkte += i.wert;
    else if (z.art === "name") name = nameAus({ ...i, signatur: z.signatur ?? null }) ?? name;
    else if (z.art === "level" && TEILE.includes(i.teil as Teil) && typeof i.level === "string" && LEVEL_FORM.test(i.level)) {
      const e = i.wert === null ? null : erfolgAus(i.wert);
      if (i.wert === null || e) level[i.teil as Teil][i.level] = { k: z.nr, e };
    } else if (z.art === "frei") {
      if (i.art === "levelmaker") levelmaker = true;
      else if (typeof i.level === "string" && LEVEL_FORM.test(i.level)) (i.art === "zusammen" ? zusammen : i.art === "saison" ? saison : new Set()).add(i.level);
    }
  }
  return {
    version: BETREIBER_VERSION, nr, geaendert, punkte: Math.max(-PUNKTE_HOECHSTENS, Math.min(PUNKTE_HOECHSTENS, punkte)), name, level,
    frei: { saison: [...saison].sort(), zusammen: [...zusammen].sort(), levelmaker },
  };
}
