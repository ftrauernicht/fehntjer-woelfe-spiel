/**
 * EIN LAUF FUER DIE BESTENLISTE - Startzustand und Eingaben, sonst nichts (ADR 0060).
 *
 * Das Geraet schickt nicht, WAS es geschafft hat, sondern WIE: den Anfang
 * (Level, Pruefsumme der Leveldaten, Startwert des Zufalls, Physikrest) und
 * je Bild die Tasten jedes Spielers. Der Dienst spielt das selbst nach, und
 * nur was dabei herauskommt - Pokal, Baelle, Zeit - steht in der Liste.
 *
 * Zwei Takte, weil das Spiel zwei kennt:
 *
 *   "mensch"  Ein Kind spielt nach der Wanduhr: Jedes Bild ist so lang, wie
 *             der Browser es gemacht hat, und die Szene rechnet mit genau
 *             diesen Laengen (siehe spiel/mitschnitt.ts). Darum steht je Bild
 *             auch seine Laenge im Lauf, als volle Gleitkommazahl.
 *   "fest"    Jedes Bild ist ein Rechenschritt von 1/60 s - so spielen Bot,
 *             Lerner und der Online-Koop im Netztakt (ADR 0058, 1.4). Dann
 *             gibt es keine Laengen.
 *
 * Bild 1 ist das erste Bild nach create(). Zwischen create() und Bild 1
 * rechnet nichts; es gibt keinen Vorlauf. Die Eingaben stehen als ein Byte je
 * Spieler und Bild wie in `alsByte` (logik/eingabe.ts): Bit 0 links, 1 rechts,
 * 2 springen, 3 hocken, 4 schiessen, Bit 5 bis 7 null. Zu zweit stehen sie
 * abwechselnd: Bild 1 Spieler 1, Bild 1 Spieler 2, Bild 2 Spieler 1 ...
 *
 * Der Lauf endet mit dem Bild, in dem das Tor durchschritten ist - kein Bild
 * mehr. Was das Geraet selbst gezaehlt hat (`geraet`), reist nur zur Anzeige
 * mit und wird nie eingetragen.
 *
 * Diese Datei kennt weder Phaser noch Browser noch Node: Spiel, Pruefseite,
 * Dienst und Werkzeuge rechnen mit demselben Code.
 */
import type { FernLauf } from "./fern.ts";
import { startbar, type KoopDaten } from "./koop-stellen.ts";
import { ALLE_LEVEL, BUEHNEN, levelEintrag } from "./level-liste.ts";

export const LAUF_ART = "fehntjer-woelfe-lauf";
export const LAUF_VERSION = 1;

/**
 * DIE REGELFASSUNG, nach der das Spiel rechnet (ADR 0082). Sie zaehlt hoch,
 * wenn dieselben Tasten ab demselben Anfang absichtlich ein anderes Spiel
 * ergeben - nicht bei jeder Codeaenderung, nur bei einer Regel, die alte
 * Laeufe anders ausgehen liesse.
 *
 *   1  Wer Springen haelt, springt nach jeder Landung von selbst wieder.
 *      Laeufe ohne das Feld `regel` sind in dieser Fassung gespielt.
 *   2  Gesprungen wird nur bei einem neuen Druck (Flanke los -> gedrueckt).
 *      Dazu: Wer zu zweit aus der Blase kommt, steht dort, wo sein Bild steht
 *      (szene-probe.ts, koerperNachziehen). In Fassung 1 kam der letzte
 *      Fallschritt vor dem Einfangen noch dazu, und er fiel manchmal durch den Boden.
 *
 * Ein Lauf traegt die Fassung, in der er gespielt wurde, und wird in genau
 * dieser nachgespielt. So bleibt ein Lauf, der schon in der Liste steht,
 * nachspielbar, und ein Geraet mit einem aelteren Bau reicht weiter ein,
 * was es nach seiner Regel gespielt hat.
 */
export const REGEL = 2;
export type Regel = 1 | 2;
export const istRegel = (r: unknown): r is Regel => r === 1 || r === 2;

/** 1/60 s - die Laenge eines festen Bildes, wie BILD_MS in spiel/bot-folge.ts. */
export const FEST_MS = 1000 / 60;

/**
 * Hoechstens so viele Bilder. 15 Minuten bei 144 Hz; wer laenger braucht, kommt
 * ohnehin nicht in die ersten zehn, und das Nachspielen bleibt unter zwei Minuten.
 */
export const HOECHSTENS_BILDER = 130_000;
/** Hoechstens so viel Spielzeit (Summe der Bildlaengen). */
export const HOECHSTENS_MS = 15 * 60 * 1000;
/**
 * Laenger ist kein Bild, das Phaser liefert: TimeStep glaettet ueber zehn
 * Bilder und ersetzt alles ueber 1000/minFps (200 ms) durch einen alten Wert.
 * Etwas Luft darueber, weil die Glaettung ein Mittel ist, kein Deckel.
 */
export const HOECHSTENS_BILD_MS = 250;
/** So gross darf ein Lauf als Text sein (die Anfrage des Geraets). */
export const LAUF_HOECHSTENS_BYTES = 2 * 1024 * 1024;

export type Takt = "mensch" | "fest";
export type Kategorie = "allein" | "zuzweit";

export interface Lauf {
  readonly art: typeof LAUF_ART;
  readonly version: typeof LAUF_VERSION;
  /** Kennung des Baus, der gespielt hat - nur zur Auskunft, nachgespielt wird mit dem Bau des Dienstes. */
  readonly bau: string;
  /** Regelfassung, in der gespielt wurde (siehe REGEL). Fehlt sie, ist es Fassung 1. */
  readonly regel?: Regel;
  readonly level: string;
  readonly levelPruefsumme: string;
  readonly spieler: 1 | 2;
  readonly startwert: number;
  /** Arcade `_elapsed` vor Bild 1, in ms. */
  readonly physikRest: number;
  readonly takt: Takt;
  readonly bilder: number;
  /** Base64: `bilder * spieler` Bytes. */
  readonly eingaben: string;
  /** Base64: `bilder` Float64 (little endian). Nur im Takt "mensch". */
  readonly deltaMs?: string;
  /** Was das Geraet gezaehlt hat. Nur zur Anzeige, nie eingetragen. */
  readonly geraet?: { readonly rang: Rang; readonly baelle: number; readonly zeitMs: number };
}

export type Rang = "bronze" | "silber" | "gold" | "platin";
export const RAENGE: readonly Rang[] = ["bronze", "silber", "gold", "platin"];

/** Ein gelesener, gepruefter Lauf mit ausgepackten Daten. */
export interface LaufDaten {
  readonly lauf: Lauf;
  readonly masken: Uint8Array;
  /** null im Takt "fest". */
  readonly deltaMs: Float64Array | null;
  readonly kategorie: Kategorie;
  /** Summe der Bildlaengen, gerundet: die Zeit, die in der Liste steht. */
  readonly zeitMs: number;
}

export const kategorieVon = (spieler: number): Kategorie => (spieler === 2 ? "zuzweit" : "allein");

/**
 * Die Level, fuer die es eine Liste gibt: die Saison und die Koop-Level,
 * keine Testbuehnen.
 */
export const LISTEN_LEVEL: readonly string[] = ALLE_LEVEL
  .filter((l) => !BUEHNEN.includes(l)).map((l) => l.name);

// --- BASE64 OHNE BUFFER ----------------------------------------------------------------

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const WERT = new Map([...ALPHABET].map((z, i) => [z, i]));

export function base64Aus(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i]! << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    s += ALPHABET[(n >> 18) & 63]! + ALPHABET[(n >> 12) & 63]!
      + (i + 1 < b.length ? ALPHABET[(n >> 6) & 63]! : "=") + (i + 2 < b.length ? ALPHABET[n & 63]! : "=");
  }
  return s;
}

/** null, wenn es kein sauberes Base64 ist. */
export function base64Lesen(s: string): Uint8Array | null {
  if (s.length % 4 !== 0) return null;
  const rest = s.endsWith("==") ? 2 : s.endsWith("=") ? 1 : 0;
  const n = (s.length / 4) * 3 - rest;
  const b = new Uint8Array(n);
  for (let i = 0, j = 0; i < s.length; i += 4) {
    let v = 0;
    for (let k = 0; k < 4; k++) {
      const z = s[i + k]!;
      const w = z === "=" && i + k >= s.length - rest ? 0 : WERT.get(z);
      if (w === undefined) return null;
      v = (v << 6) | w;
    }
    if (j < n) b[j++] = (v >> 16) & 255;
    if (j < n) b[j++] = (v >> 8) & 255;
    if (j < n) b[j++] = v & 255;
  }
  return b;
}

export function zahlenAus(werte: Float64Array): string {
  const b = new Uint8Array(werte.length * 8), d = new DataView(b.buffer);
  for (let i = 0; i < werte.length; i++) d.setFloat64(i * 8, werte[i]!, true);
  return base64Aus(b);
}

export function zahlenLesen(s: string): Float64Array | null {
  const b = base64Lesen(s);
  if (!b || b.length % 8 !== 0) return null;
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength), aus = new Float64Array(b.length / 8);
  for (let i = 0; i < aus.length; i++) aus[i] = d.getFloat64(i * 8, true);
  return aus;
}

// --- BAUEN UND PRUEFEN ------------------------------------------------------------------

/** Ohne `regel` baut sie einen Lauf der aktuellen Fassung: Gespielt hat ja dieser Bau. */
export function laufBauen(t: {
  bau: string; level: string; levelPruefsumme: string; spieler: 1 | 2; startwert: number;
  physikRest: number; masken: Uint8Array; deltaMs: Float64Array | null;
  geraet?: Lauf["geraet"]; regel?: Regel;
}): Lauf {
  const bilder = t.masken.length / t.spieler;
  return {
    art: LAUF_ART, version: LAUF_VERSION, bau: t.bau, regel: t.regel ?? REGEL, level: t.level,
    levelPruefsumme: t.levelPruefsumme, spieler: t.spieler, startwert: t.startwert >>> 0,
    physikRest: t.physikRest, takt: t.deltaMs ? "mensch" : "fest", bilder,
    eingaben: base64Aus(t.masken),
    ...(t.deltaMs ? { deltaMs: zahlenAus(t.deltaMs) } : {}),
    ...(t.geraet ? { geraet: t.geraet } : {}),
  };
}

/** Tastenzeichen einer Folge -> Bit wie `alsByte` (L R J D S). Gegenstueck zu `bildZeichen` in fern.ts. */
const FOLGE_BIT: Readonly<Record<string, number>> = { L: 0, R: 1, J: 2, D: 3, S: 4 };

/** "RJ" -> Maske; null bei einem fremden Zeichen. */
function folgeMaske(t: string): number | null {
  let m = 0;
  for (const z of t) {
    const bit = FOLGE_BIT[z];
    if (bit === undefined) return null;
    m |= 1 << bit;
  }
  return m;
}

/**
 * EIN LAUF ONLINE ZU ZWEIT ALS LAUF DER BESTENLISTE (ADR 0060 Punkt 10).
 *
 * Die Aufzeichnung von "Online zu zweit" (`fern-lauf`, ADR 0058,
 * probe/archiv-schema.md Abschnitt 5) beginnt wie ein Bestweg am Levelanfang
 * mit angekuendigtem Startwert und rechnet jedes Bild mit 1/60 s - das ist
 * Takt "fest" mit physikRest 0. Bild 1 der Aufzeichnung ist Bild 0 des Laufs.
 * Nur ein geschaffter Lauf wird einer; sonst null.
 */
export function laufAusFern(f: FernLauf, geraet?: Lauf["geraet"]): Lauf | null {
  if (!f || f.art !== "fern-lauf" || f.version !== 1 || f.spieler !== 2 || f.ergebnis?.ende !== "geschafft") return null;
  const bilder = f.ergebnis.bilder;
  if (!Number.isInteger(bilder) || bilder < 1 || bilder > HOECHSTENS_BILDER || !Array.isArray(f.folge)) return null;
  const masken = new Uint8Array(bilder * 2);
  let i = 0;
  for (const { t, n } of f.folge) {
    if (typeof t !== "string" || !Number.isInteger(n) || n < 1) return null;
    const strich = t.indexOf("|");
    const m0 = folgeMaske(strich < 0 ? t : t.slice(0, strich));
    const m1 = strich < 0 ? 0 : folgeMaske(t.slice(strich + 1));
    if (m0 === null || m1 === null) return null;
    for (let k = 0; k < n && i < bilder; k++, i++) { masken[i * 2] = m0; masken[i * 2 + 1] = m1; }
  }
  if (i !== bilder) return null;   // Folge kuerzer als der Lauf
  return laufBauen({ bau: f.bau, level: f.level, levelPruefsumme: f.levelPruefsumme, spieler: 2,
                     startwert: f.startwert, physikRest: 0, masken, deltaMs: null, geraet });
}

export type LaufFehler =
  | "form"            // kein Lauf, falsche Art oder Version, Feld fehlt, unbekannte Regelfassung
  | "level"           // Level gibt es nicht oder hat keine Liste
  | "spieler"         // Spielerzahl passt nicht zum Level
  | "eingaben"        // Laenge oder unbenutzte Bits
  | "takt"            // Bildlaengen fehlen, sind zu viel oder unmoeglich
  | "zu-lang";        // mehr Bilder oder mehr Spielzeit als erlaubt

const istZahl = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const HEX8 = /^[0-9a-f]{8}$/;
const BAU = /^[A-Za-z0-9._-]{1,40}$/;

/**
 * Liest einen Lauf, wie er ueber die Leitung kommt. Prueft nur die FORM:
 * ob er gelten KANN. Ob er gilt, sagt erst das Nachspielen.
 */
export function laufPruefen(roh: unknown, bauplanLevel?: { readonly name: string; readonly daten: KoopDaten }):
  { ok: true; daten: LaufDaten } | { ok: false; fehler: LaufFehler } {
  const r = roh as Partial<Record<keyof Lauf, unknown>> | null;
  if (!r || typeof r !== "object" || Array.isArray(r) || r.art !== LAUF_ART || r.version !== LAUF_VERSION)
    return { ok: false, fehler: "form" };
  if (typeof r.bau !== "string" || !BAU.test(r.bau) || typeof r.levelPruefsumme !== "string"
      || !HEX8.test(r.levelPruefsumme) || !istZahl(r.startwert) || !Number.isInteger(r.startwert)
      || r.startwert < 0 || r.startwert > 0xffffffff || !istZahl(r.physikRest) || r.physikRest < 0
      || r.physikRest >= FEST_MS || (r.takt !== "mensch" && r.takt !== "fest")
      || !Number.isInteger(r.bilder) || typeof r.eingaben !== "string"
      // Ohne Feld: Fassung 1, die Laeufe vor ADR 0082. Eine Fassung, die dieser Bau nicht kennt, ist kein Lauf fuer ihn.
      || (r.regel !== undefined && !istRegel(r.regel)))
    return { ok: false, fehler: "form" };
  // Mit einem Bauplan (ADR 0094, Pruefseite) gilt genau dessen Level. Ein Level aus dem Levelmaker steht in
  // keiner Liste; ein eingebautes, als Bauplan geladen, braucht seine Liste wie sonst auch (keine Testbuehne).
  if (typeof r.level !== "string") return { ok: false, fehler: "level" };
  const eingebaut = ALLE_LEVEL.some((e) => e.name === r.level);
  if (bauplanLevel ? r.level !== bauplanLevel.name || (eingebaut && !LISTEN_LEVEL.includes(r.level)) : !LISTEN_LEVEL.includes(r.level))
    return { ok: false, fehler: "level" };
  if ((r.spieler !== 1 && r.spieler !== 2) || !startbar(bauplanLevel?.daten ?? levelEintrag(r.level)!.daten, r.spieler))
    return { ok: false, fehler: "spieler" };
  const bilder = r.bilder as number;
  if (bilder < 1 || bilder > HOECHSTENS_BILDER) return { ok: false, fehler: "zu-lang" };
  const masken = base64Lesen(r.eingaben);
  if (!masken || masken.length !== bilder * r.spieler || masken.some((b) => b > 31))
    return { ok: false, fehler: "eingaben" };
  let deltaMs: Float64Array | null = null, summe = 0;
  if (r.takt === "mensch") {
    deltaMs = typeof r.deltaMs === "string" ? zahlenLesen(r.deltaMs) : null;
    if (!deltaMs || deltaMs.length !== bilder) return { ok: false, fehler: "takt" };
    for (const ms of deltaMs) {
      if (!Number.isFinite(ms) || ms < 0 || ms > HOECHSTENS_BILD_MS) return { ok: false, fehler: "takt" };
      summe += ms;
    }
  } else {
    if (r.deltaMs !== undefined) return { ok: false, fehler: "takt" };
    summe = bilder * FEST_MS;
  }
  if (summe > HOECHSTENS_MS) return { ok: false, fehler: "zu-lang" };
  let geraet: Lauf["geraet"];
  const g = r.geraet as Partial<NonNullable<Lauf["geraet"]>> | undefined;
  if (g !== undefined) {
    if (!g || typeof g !== "object" || !RAENGE.includes(g.rang as Rang) || !Number.isInteger(g.baelle)
        || !Number.isInteger(g.zeitMs)) return { ok: false, fehler: "form" };
    geraet = { rang: g.rang as Rang, baelle: g.baelle as number, zeitMs: g.zeitMs as number };
  }
  const lauf: Lauf = {
    art: LAUF_ART, version: LAUF_VERSION, bau: r.bau, regel: (r.regel as Regel | undefined) ?? 1, level: r.level,
    levelPruefsumme: r.levelPruefsumme,
    spieler: r.spieler, startwert: r.startwert, physikRest: r.physikRest, takt: r.takt, bilder,
    eingaben: r.eingaben, ...(deltaMs ? { deltaMs: r.deltaMs as string } : {}), ...(geraet ? { geraet } : {}),
  };
  return { ok: true, daten: { lauf, masken, deltaMs, kategorie: kategorieVon(r.spieler), zeitMs: Math.round(summe) } };
}

/** Die Bitmaske von Spieler `nr` (0 oder 1) in Bild `i` (ab 0). */
export const maskeBei = (d: Pick<LaufDaten, "masken" | "lauf">, i: number, nr: number): number =>
  nr < d.lauf.spieler ? d.masken[i * d.lauf.spieler + nr]! : 0;

// --- WAS DAS NACHSPIELEN ERGIBT -------------------------------------------------------

/**
 * Pokal am Tor - dieselbe Regel wie in der Szene (ADR 0026): Platin, wenn
 * kein Ball verloren und keiner liegen geblieben ist, sonst das Metall des
 * Pokals. Unter Bronze geht das Tor nicht auf; dann eben Bronze.
 */
export function rangAmTor(t: { platinMoeglich: boolean; getreten: number; baelleGesamt: number },
                          metall: "bronze" | "silber" | "gold" | null): Rang {
  return t.platinMoeglich && t.getreten >= t.baelleGesamt ? "platin" : metall ?? "bronze";
}

/** Was die Pruefseite nach dem Nachspielen meldet. */
export interface Nachgespielt {
  /** "geschafft", sonst wie FolgeErgebnis.ende. */
  readonly ende: string;
  /** Bis zu welchem Bild gerechnet wurde (bei "geschafft": das Bild am Tor). */
  readonly bilder: number;
  readonly levelPruefsumme: string;
  readonly rang: Rang | null;
  readonly baelle: number;
  readonly endPruefsumme: string;
}

export type Urteil =
  | { eingetragen: true; rang: Rang; baelle: number; zeitMs: number }
  | { eingetragen: false; grund: "leveldaten" | "nicht-geschafft" | "laenge" };

/** In welcher Regelfassung ein Lauf nachgespielt wird: in seiner eigenen. */
export const regelVon = (l: Pick<Lauf, "regel">): Regel => l.regel ?? 1;

/**
 * Gilt der Lauf? Nur wenn derselbe Bau mit denselben Leveldaten genau im
 * letzten Bild durchs Tor geht. Rang und Baelle kommen aus dem Nachspielen,
 * die Zeit aus den Bildlaengen, die das Nachspielen benutzt hat.
 */
export function urteilen(d: LaufDaten, n: Nachgespielt): Urteil {
  if (n.levelPruefsumme !== d.lauf.levelPruefsumme) return { eingetragen: false, grund: "leveldaten" };
  if (n.ende !== "geschafft" || !n.rang) return { eingetragen: false, grund: "nicht-geschafft" };
  if (n.bilder !== d.lauf.bilder) return { eingetragen: false, grund: "laenge" };
  return { eingetragen: true, rang: n.rang, baelle: n.baelle, zeitMs: d.zeitMs };
}
