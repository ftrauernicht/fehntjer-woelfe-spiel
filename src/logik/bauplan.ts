/**
 * DER BAUPLAN - ein Level als JSON, fuer den Levelmaker und den Markt (ADR 0094).
 *
 * Eingebaute Level sind TS-Module (logik/level-*.ts) und bleiben es. Ein Level
 * aus dem Levelmaker kommt dagegen als Daten: aus dem Speicher des Geraets, ueber
 * den Treff-Raum oder aus dem Markt. Ein Bauplan bildet GENAU die Tabellen ab,
 * die ein Levelmodul exportiert (`Level`, logik/level.ts), dazu einen Kopf:
 *
 *   {
 *     "art": "fehntjer-woelfe-bauplan", "version": 1,
 *     "kopf":  { "typ": "allein", "kulisse": "spetzerfehn", "groesse": 250, "name": [3, 8] },
 *     "level": { "LEVEL_BREITE": 250, "BODEN_ZEILE": 13, "GELAENDE": [[0, 40, 13]], ... }
 *   }
 *
 * Die Pruefsumme eines Bauplans ist `levelPruefsumme(level)` - dasselbe Verfahren
 * wie fuer ein Modul. Der Kopf zaehlt nicht mit, so wie der Titel eines eingebauten
 * Levels nicht mitzaehlt (level-liste.ts). Ein eingebautes Level, in einen Bauplan
 * umgewandelt (`bauplanAusLevel`), hat darum dieselbe Summe wie sein Modul; das
 * beweist werkzeug/bauplan-pruefen.mjs fuer alle.
 *
 * NICHT VERTRAUENSWUERDIG. Ein Bauplan kann spaeter aus dem Netz kommen. Darum
 * liest `bauplanLesen` streng: kein eval, nur bekannte Schluessel (ein
 * `__proto__` oder `constructor` ist ein unbekannter Schluessel und faellt
 * heraus), jede Zahl endlich und in ihrem Bereich, jede Tabelle mit Hoechstzahl,
 * jede Liste dicht, Verweise zwischen Tabellen in Grenzen, Text nur als Wort aus
 * einer festen Liste oder als Teilname. Heraus kommt ein neu gebautes, gefrorenes
 * Level - nie das Objekt, das hereinkam - oder eine Liste von Gruenden.
 *
 * Zwei Herkuenfte:
 *   "netz"      (Vorgabe) alles, was nicht aus diesem Repo stammt. Groesse klein,
 *               mittel oder gross (GROESSEN), ein Name aus den Wortlisten
 *               (logik/levelnamen.ts), keine AUSNAHMEN (sie tragen Freitext).
 *   "eingebaut" nur fuer Werkzeuge mit Leveldateien aus dem Repo: Statt des Namens
 *               steht der Name des eingebauten Levels im Kopf, die Breite darf
 *               bis HOECHSTE_BREITE gehen.
 *
 * Ob ein Level SPIELBAR ist (Sprung zu weit, Ziel erreichbar ...), sagt dieser
 * Leser nicht; das sind die Regeln in logik/bauregeln.ts. Hier geht es nur
 * darum, dass nichts hereinkommt, woran das Spiel sich verschluckt.
 *
 * Ohne Phaser, ohne node:fs (ADR 0006): Browser, Pruefseite und Node lesen gleich.
 */
import type { Level } from "./level.ts";
import { KULISSEN, type Kulisse, type LevelEintrag } from "./level-liste.ts";
import { levelPruefsumme } from "./level-pruefsumme.ts";
import { nameErlaubt } from "./levelnamen.ts";

export const BAUPLAN_ART = "fehntjer-woelfe-bauplan";
export const BAUPLAN_VERSION = 1;

/** Klein, mittel, gross in Kacheln (Betreiber, 31.12.2026). Ein Level aus dem Netz hat genau eine davon als Breite. */
export const GROESSEN = [250, 350, 450] as const;
export type Groesse = typeof GROESSEN[number];
/** So breit darf ein eingebautes Level als Bauplan sein (das breiteste hat 535). */
export const HOECHSTE_BREITE = 600;
/** Laenger darf der Text eines Bauplans nicht sein, bevor er ueberhaupt gelesen wird. */
export const HOECHSTE_ZEICHEN = 512 * 1024;
/** Mehr Gruende sammelt der Leser nicht: Wer so viele hat, hat eine kaputte Datei. */
const HOECHSTE_GRUENDE = 20;

export type Herkunft = "netz" | "eingebaut";

export interface BauplanKopf {
  readonly typ: "allein" | "zuzweit";
  readonly kulisse: Kulisse;
  /** Breite in Kacheln; bei "netz" eine der GROESSEN. */
  readonly groesse: number;
  /** Eigenschaft und Ding (logik/levelnamen.ts); nur bei "netz". */
  readonly name?: readonly [eigenschaft: number, ding: number];
  /** Name des eingebauten Levels; nur bei "eingebaut". */
  readonly eingebaut?: string;
}

export interface Bauplan {
  readonly art: typeof BAUPLAN_ART;
  readonly version: typeof BAUPLAN_VERSION;
  readonly kopf: BauplanKopf;
  readonly level: Level;
}

/** Ein Grund, warum ein Bauplan nicht taugt: `text` fuer Kinder, `wo` fuer Entwickler. */
export interface BauplanFehler { readonly text: string; readonly wo: string }

export type BauplanErgebnis =
  | { readonly ok: true; readonly bauplan: Bauplan; readonly pruefsumme: string }
  | { readonly ok: false; readonly fehler: readonly BauplanFehler[] };

// --- DAS SCHEMA ---------------------------------------------------------------------
//
// Jede Tabelle eines Levels als Beschreibung: Zahl mit Bereich, Wort aus einer
// Liste, Teilname, Tupel, Objekt, Liste mit Hoechstzahl. Der Leser kennt nichts
// anderes; was das Schema nicht beschreibt, kommt nicht hinein.

type Feld =
  | { readonly a: "zahl"; readonly min: number; readonly max: number; readonly ganz?: true }
  | { readonly a: "wort"; readonly aus: readonly string[] }
  | { readonly a: "teil" }
  | { readonly a: "text"; readonly max: number }
  | { readonly a: "tupel"; readonly felder: readonly Feld[]; readonly pflicht: number }
  | { readonly a: "objekt"; readonly felder: Readonly<Record<string, Feld>>; readonly kann?: readonly string[] }
  | { readonly a: "liste"; readonly von: Feld; readonly max: number };

const zahl = (min: number, max: number): Feld => ({ a: "zahl", min, max });
const ganz = (min: number, max: number): Feld => ({ a: "zahl", min, max, ganz: true });
const wort = (...aus: string[]): Feld => ({ a: "wort", aus });
const tupel = (pflicht: number, ...felder: Feld[]): Feld => ({ a: "tupel", felder, pflicht });
const objekt = (felder: Record<string, Feld>, kann: string[] = []): Feld => ({ a: "objekt", felder, kann });
const liste = (von: Feld, max: number): Feld => ({ a: "liste", von, max });
const TEIL: Feld = { a: "teil" };

/** Waagerecht in Kacheln (linke Kanten, von/bis): etwas Rand links, bis hinter das breiteste Level. */
const X = zahl(-20, HOECHSTE_BREITE + 20);
/** Senkrecht in Zeilen: ueber Zeile 0 hinaus (OBEN) bis unter den Boden. */
const Z = zahl(-40, 20);
/** Laengen und Abstaende in Kacheln. */
const L = zahl(0, 60);
/** Versatz eines Takts in Sekunden. */
const VERSATZ = zahl(-600, 600);
/** Ein Takt in Sekunden: nie null, sonst teilt jemand durch ihn. */
const TAKT = zahl(0.1, 600);
const WAHL = wort("oben", "mitte", "unten");
/** Verweis auf einen Eintrag einer anderen Tabelle (wird unten gegen deren Laenge geprueft). */
const NR = ganz(0, 400);
/** Viele Eintraege nur dort, wo ein langes Level sie wirklich braucht. */
const VIEL = 400, MITTEL = 120, WENIG = 40;

const GEGNER = tupel(4, X, Z, X, X);

/** Jede Tabelle eines Levels, wie logik/level.ts und logik/auflage.ts sie kennen. */
const TABELLEN: Readonly<Record<string, Feld>> = {
  // logik/level.ts
  LEVEL_BREITE: ganz(1, HOECHSTE_BREITE),
  FUECHSE: liste(GEGNER, MITTEL),
  KEILER: liste(GEGNER, MITTEL),
  GRENZEN: objekt({ bronze: ganz(0, 10000), silber: ganz(0, 10000), gold: ganz(0, 10000), torBaelle: ganz(0, 1000) }),
  // logik/auflage.ts
  BODEN_ZEILE: zahl(0, 20),
  GELAENDE: liste(tupel(3, X, X, Z), VIEL),
  KANAL: liste(tupel(2, X, X), VIEL),
  NIEDRIG: liste(tupel(3, X, X, Z), MITTEL),
  DINGE: liste(tupel(2, X, TEIL, WAHL), VIEL),
  SCHMUCK: liste(tupel(2, X, TEIL, WAHL), VIEL),
  POKALE: liste(tupel(3, X, Z, wort("bronze", "silber", "gold")), MITTEL),
  BAELLE: liste(tupel(1, X, WAHL), VIEL),
  KLAPPEN: liste(objekt({ x: X, zeile: Z }, ["versatz"]), WENIG),
  KAEHNE: liste(objekt({ von: X, bis: X, zeile: Z }, ["versatz"]), WENIG),
  STADION: objekt({ x: X }),
  RETTUNG: liste(X, MITTEL),
  AUSNAHMEN: liste(objekt({
    tabelle: wort("SCHMUCK", "DINGE", "POKALE", "BAELLE", "RETTUNG", "STADION", "NIEDRIG", "AUSNAHMEN", "ZETTEL"),
    x: X, grund: { a: "text", max: 300 } }), WENIG),
  MUEHLEN: liste(objekt({ x: X, nabe: Z, laenge: L, galerie: tupel(3, X, X, Z) }, ["versatz", "gemalt", "traegtBis"]), WENIG),
  DAECHER: liste(objekt({ von: X, bis: X, zeile: Z, fuss: X, traufe: Z }), WENIG),
  OBEN: ganz(0, 40),
  // logik/dorf.ts
  EINWEG: liste(tupel(4, X, X, Z, TEIL), VIEL),
  HAEUSER: liste(tupel(4, X, X, Z, TEIL), MITTEL),
  ANHAENGER: liste(objekt({ von: X, bis: X }, ["versatz"]), WENIG),
  WAGEN: liste(objekt({ von: X, bis: X }), WENIG),
  QUERUNGEN: liste(objekt({ x: X }, ["versatz", "takt"]), WENIG),
  KUGELN: liste(objekt({ von: X, bis: X, takt: TAKT }, ["versatz"]), WENIG),
  ZETTEL: liste(tupel(2, X, wort("tee", "kluntje", "sahne"), WAHL), WENIG),
  // logik/markt.ts
  RAEDER: liste(objekt({ x: X, nabe: Z, radius: L, gondeln: ganz(1, 24) }, ["versatz"]), WENIG),
  SCOOTER: liste(objekt({ von: X, bis: X }, ["versatz"]), WENIG),
  BAHNEN: liste(objekt({ weg: liste(tupel(3, X, Z, zahl(0, 60)), WENIG), staemme: ganz(1, 12) }), WENIG),
  WAAGEN: liste(objekt({ schale: tupel(2, X, X), platte: tupel(2, X, X), braucht: zahl(0, 60), hub: L }), WENIG),
  DOSEN: liste(objekt({ von: X, bis: X, pokal: NR }), WENIG),
  MAUERN: liste(tupel(3, X, X, Z, Z), WENIG),
  DUNKEL: liste(tupel(3, X, X, Z), WENIG),
  // logik/hafen.ts
  KURREN: liste(objekt({ x: X, tief: Z, hoch: Z }, ["versatz"]), WENIG),
  KRAENE: liste(objekt({ weg: liste(tupel(2, X, Z), WENIG) }, ["wartetAuf", "versatz"]), WENIG),
  SCHIFFE: liste(objekt({ von: X, bis: X, breit: L, boeden: liste(tupel(3, zahl(-60, 60), Z, TEIL), WENIG) }), WENIG),
  BUDEN: liste(tupel(2, X, Z), WENIG),
  HUNGRIGE: liste(objekt({ x: X, zeile: Z, art: wort("katze", "fischer", "seehund") }, ["pokal"]), WENIG),
  NETZE: liste(objekt({ x: X, zeile: Z, netz: tupel(2, X, Z), pokal: NR }), WENIG),
  RUEMPFE: liste(objekt({ von: X, bis: X, oben: Z, luke: tupel(2, X, X) }), WENIG),
  // logik/meer.ts, logik/wind.ts
  WINDE: liste(objekt({ von: X, bis: X, richtung: ganz(-1, 1) }, ["takt", "versatz"]), WENIG),
  TRETBOOTE: liste(objekt({ von: X, bis: X, zeile: Z }, ["versatz"]), WENIG),
  JOLLEN: liste(objekt({ von: X, bis: X, breit: L, zeile: Z }), WENIG),
  BOOTSHAEUSER: liste(objekt({ von: X, bis: X, oben: Z, tuer: X }), WENIG),
  FAHNEN: liste(tupel(3, X, Z, wort("wimpel", "badeflagge")), WENIG),
  VERLEIH: tupel(2, X, Z),
  // logik/koop-stellen.ts
  LEVELTYP: wort("allein", "zuzweit"),
  LEITERN: liste(objekt({ x: X, breite: L, hoch: L }, ["art"]), WENIG),
  PLATTEN: liste(objekt({ a: X, b: X, sperre: X }, ["art"]), WENIG),
  PAESSE: liste(objekt({ ball: X, tor: X, sperre: X }, ["art"]), WENIG),
  KAMMERN: liste(objekt({ platten: tupel(2, X, X), von: X, bis: X, oben: Z, unten: Z }), WENIG),
  TUERME: liste(objekt({ x: X, breite: L, hoch: L }, ["art"]), WENIG),
  BAUTEN: liste(tupel(2, X, wort("verlaatshus", "laterne", "kiebitz", "museum", "glockenhaus", "gulfhof", "kuh",
    "weide", "muellerhaus", "muehle-innen"), X), WENIG),
  BOEDEN: liste(tupel(3, X, X, Z), MITTEL),
  WAENDE: liste(tupel(4, X, X, Z, Z), MITTEL),
  TUEREN: liste(objekt({ x: X, zeile: Z, riegel: X }, ["riegelZeile"]), WENIG),
  AUFZUEGE: liste(objekt({ a: X, b: X, oben: Z, unten: Z }, ["schild"]), WENIG),
  BREMSEN: liste(objekt({ platte: X, muehle: NR, ast: tupel(3, X, X, Z) }), WENIG),
  // logik/bosseln.ts
  EIS: liste(tupel(2, X, X, Z), WENIG),
  WUERFE: liste(objekt({ wurf: X, bis: X, takt: TAKT }, ["versatz", "zeile"]), WENIG),
  BOLLERWAGEN: X,
  // logik/moor.ts
  SODEN: liste(tupel(1, X, Z), MITTEL),
  LOREN: liste(objekt({ von: X, bis: X }), WENIG),
};

/** Die freiwilligen Felder: ihr Schema, getrennt, damit `objekt` oben kurz bleibt. */
const KANN: Readonly<Record<string, Feld>> = {
  versatz: VERSATZ, takt: TAKT, gemalt: wort("ostgrossefehn"), traegtBis: zahl(-90, 90), wartetAuf: NR,
  riegelZeile: Z, schild: X, zeile: Z,
  art: wort("mauer", "wallhecke", "schleuse", "gatter", "scheune", "hof", "aussicht", "heuboden", "baumhaus", "strohmiete"),
  pokal: NR,
};
/** Felder, die je nach Tabelle etwas anderes heissen: Wind-Takt ist ein Tripel, kein Zahlwert. */
const KANN_JE_TABELLE: Readonly<Record<string, Readonly<Record<string, Feld>>>> = {
  WINDE: { takt: tupel(3, TAKT, TAKT, TAKT) },
  LEITERN: { art: wort("mauer", "wallhecke") },
  PLATTEN: { art: wort("schleuse", "gatter") },
  PAESSE: { art: wort("schleuse", "scheune", "hof") },
  TUERME: { art: wort("aussicht", "heuboden", "baumhaus", "strohmiete") },
};

/** Diese Tabellen hat jedes Level (logik/level.ts, logik/auflage.ts); alle anderen sind freiwillig. */
export const PFLICHT_TABELLEN = ["LEVEL_BREITE", "FUECHSE", "KEILER", "GRENZEN", "BODEN_ZEILE", "GELAENDE", "KANAL",
  "NIEDRIG", "DINGE", "SCHMUCK", "POKALE", "BAELLE", "KLAPPEN", "KAEHNE", "STADION", "RETTUNG"] as const;

/** Alle Tabellennamen, die ein Bauplan haben kann. */
export const BAUPLAN_TABELLEN: readonly string[] = Object.keys(TABELLEN);

/** Ein Teilname aus dem Atlas: klein, mit Bindestrich. Ob es das Teil gibt, sagen die Regeln (mit dem Atlas). */
const TEILNAME = /^[a-z][a-z0-9-]{0,39}$/;

// --- DER LESER ----------------------------------------------------------------------

const KINDER = {
  kaputt: "Der Bauplan ist kaputt.",
  zuLang: "Der Bauplan ist zu groß.",
  version: "Dieser Bauplan ist für eine andere Fassung des Spiels.",
  fehlt: "Im Bauplan fehlt etwas.",
  fremd: "Im Bauplan steht etwas, das das Spiel nicht kennt.",
  zahl: "Eine Zahl im Bauplan stimmt nicht.",
  zuViele: "Im Bauplan steht zu viel von einer Sorte.",
  groesse: "Das Level hat keine erlaubte Größe.",
  name: "Das Level hat keinen erlaubten Namen.",
  typ: "Allein oder zu zweit passt nicht zum Level.",
  kulisse: "Diese Landschaft gibt es nicht.",
  verweis: "Etwas im Level zeigt auf etwas, das es nicht gibt.",
} as const;

class Leser {
  readonly fehler: BauplanFehler[] = [];
  melden(text: string, wo: string): void {
    if (this.fehler.length < HOECHSTE_GRUENDE) this.fehler.push({ text, wo });
  }

  /** Liest `roh` nach `f` und gibt eine frische Kopie zurueck - oder undefined, wenn es nicht taugt. */
  lesen(roh: unknown, f: Feld, wo: string, tabelle: string): unknown {
    switch (f.a) {
      case "zahl":
        if (typeof roh !== "number" || !Number.isFinite(roh) || roh < f.min || roh > f.max || (f.ganz && !Number.isInteger(roh))) {
          this.melden(KINDER.zahl, `${wo}: ${f.ganz ? "ganze " : ""}Zahl von ${f.min} bis ${f.max} erwartet`);
          return undefined;
        }
        // -0 wird 0: JSON schreibt beide gleich, die Szene soll beide gleich sehen.
        return roh === 0 ? 0 : roh;
      case "wort":
        if (typeof roh !== "string" || !f.aus.includes(roh)) { this.melden(KINDER.fremd, `${wo}: eines von ${f.aus.join(", ")}`); return undefined; }
        return roh;
      case "teil":
        if (typeof roh !== "string" || !TEILNAME.test(roh)) { this.melden(KINDER.fremd, `${wo}: Teilname erwartet`); return undefined; }
        return roh;
      case "text":
        if (typeof roh !== "string" || roh.length > f.max) { this.melden(KINDER.fremd, `${wo}: Text bis ${f.max} Zeichen`); return undefined; }
        return roh;
      case "tupel": {
        if (!dichteListe(roh) || roh.length < f.pflicht || roh.length > f.felder.length) {
          this.melden(roh === undefined ? KINDER.fehlt : KINDER.fremd, `${wo}: Liste mit ${f.pflicht} bis ${f.felder.length} Werten erwartet`);
          return undefined;
        }
        const aus: unknown[] = [];
        for (let i = 0; i < roh.length; i++) {
          const w = this.lesen(roh[i], f.felder[i]!, `${wo}[${i}]`, tabelle);
          if (w === undefined) return undefined;
          aus.push(w);
        }
        return aus;
      }
      case "objekt": {
        if (!einfachesObjekt(roh)) { this.melden(KINDER.fremd, `${wo}: Objekt erwartet`); return undefined; }
        const kann = f.kann ?? [];
        const aus: Record<string, unknown> = {};
        let gut = true;
        // In der Reihenfolge der Eingabe: Die Pruefsumme haengt an ihr (JSON.stringify), und ein
        // umgewandeltes Modul soll dieselbe Summe haben wie das Modul.
        for (const schluessel of Object.keys(roh)) {
          const feld = eigen(f.felder, schluessel) ?? (kann.includes(schluessel)
            ? eigen(eigen(KANN_JE_TABELLE, tabelle) ?? {}, schluessel) ?? eigen(KANN, schluessel) : undefined);
          if (!feld) { this.melden(KINDER.fremd, `${wo}: unbekannter Schluessel "${kurz(schluessel)}"`); gut = false; continue; }
          const w = this.lesen(roh[schluessel], feld, `${wo}.${schluessel}`, tabelle);
          if (w === undefined) gut = false; else aus[schluessel] = w;
        }
        for (const schluessel of Object.keys(f.felder))
          if (!Object.prototype.hasOwnProperty.call(roh, schluessel)) { this.melden(KINDER.fehlt, `${wo}.${schluessel} fehlt`); gut = false; }
        return gut ? aus : undefined;
      }
      case "liste": {
        if (!dichteListe(roh)) { this.melden(KINDER.fremd, `${wo}: Liste erwartet`); return undefined; }
        if (roh.length > f.max) { this.melden(KINDER.zuViele, `${wo}: hoechstens ${f.max} Eintraege, hier ${roh.length}`); return undefined; }
        const aus: unknown[] = [];
        let gut = true;
        for (let i = 0; i < roh.length; i++) {
          const w = this.lesen(roh[i], f.von, `${wo}[${i}]`, tabelle);
          if (w === undefined) gut = false; else aus.push(w);
          if (this.fehler.length >= HOECHSTE_GRUENDE) return undefined;
        }
        return gut ? aus : undefined;
      }
    }
    // Hierher kommt nur eine Beschreibung, die es nicht gibt - dann taugt der Bauplan nicht, still darf das nicht sein.
    this.melden(KINDER.fremd, `${wo}: unbekannte Beschreibung`);
    return undefined;
  }
}

/**
 * Nur EIGENE Eintraege eines Nachschlage-Objekts. `TABELLEN["constructor"]` waere sonst
 * die Funktion Object, `TABELLEN["__proto__"]` Object.prototype - ein Schluessel aus der
 * Eingabe faende eine Beschreibung, die es nicht gibt (bauplan-einheit.mjs prueft das).
 */
function eigen<T>(o: Readonly<Record<string, T>>, schluessel: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(o, schluessel) ? o[schluessel] : undefined;
}

const kurz = (s: string): string => s.length > 24 ? `${s.slice(0, 24)}...` : s;

/** Ein Objekt aus JSON: kein Array, kein null, keine Klasse, kein Proxy auf etwas Fremdes. */
function einfachesObjekt(v: unknown): v is Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

/** Eine echte Liste ohne Loecher und ohne angehaengte Eigenschaften. */
function dichteListe(v: unknown): v is unknown[] {
  if (!Array.isArray(v)) return false;
  if (Object.keys(v).length !== v.length) return false;
  return true;
}

function tiefFrieren<T>(v: T): T {
  if (v && typeof v === "object") { for (const x of Object.values(v)) tiefFrieren(x); Object.freeze(v); }
  return v;
}

/**
 * Liest einen Bauplan - als Text (wie er aus Speicher oder Netz kommt) oder schon als
 * JSON-Wert. Gibt ein frisches, gefrorenes Level samt Pruefsumme zurueck oder die Gruende.
 */
export function bauplanLesen(eingabe: unknown, optionen: { herkunft?: Herkunft } = {}): BauplanErgebnis {
  // Aus JSON kann nichts werfen; ein Objekt mit Getter oder ein Proxy aber schon. Auch das ist ein kaputter Bauplan.
  try { return lesenKern(eingabe, optionen.herkunft ?? "netz"); }
  catch { return { ok: false, fehler: [{ text: KINDER.kaputt, wo: "beim Lesen geworfen" }] }; }
}

function lesenKern(eingabe: unknown, herkunft: Herkunft): BauplanErgebnis {
  const l = new Leser();
  const nein = (): BauplanErgebnis => ({ ok: false, fehler: l.fehler.length ? l.fehler : [{ text: KINDER.kaputt, wo: "?" }] });

  let roh: unknown = eingabe;
  if (typeof eingabe === "string") {
    if (eingabe.length > HOECHSTE_ZEICHEN) { l.melden(KINDER.zuLang, `hoechstens ${HOECHSTE_ZEICHEN} Zeichen`); return nein(); }
    try { roh = JSON.parse(eingabe); } catch { l.melden(KINDER.kaputt, "kein JSON"); return nein(); }
  }
  if (!einfachesObjekt(roh)) { l.melden(KINDER.kaputt, "Objekt erwartet"); return nein(); }
  for (const s of Object.keys(roh))
    if (!["art", "version", "kopf", "level"].includes(s)) l.melden(KINDER.fremd, `unbekannter Schluessel "${kurz(s)}"`);
  if (roh.art !== BAUPLAN_ART) { l.melden(KINDER.kaputt, `art ist nicht "${BAUPLAN_ART}"`); return nein(); }
  if (roh.version !== BAUPLAN_VERSION) { l.melden(KINDER.version, `version ${String(roh.version).slice(0, 12)}, dieses Spiel liest ${BAUPLAN_VERSION}`); return nein(); }

  // --- Kopf
  const k = roh.kopf;
  if (!einfachesObjekt(k)) { l.melden(KINDER.fehlt, "kopf fehlt"); return nein(); }
  const kopfSchluessel = herkunft === "eingebaut" ? ["typ", "kulisse", "groesse", "eingebaut"] : ["typ", "kulisse", "groesse", "name"];
  for (const s of Object.keys(k)) if (!kopfSchluessel.includes(s)) l.melden(KINDER.fremd, `kopf: unbekannter Schluessel "${kurz(s)}"`);
  const typ = k.typ;
  if (typ !== "allein" && typ !== "zuzweit") l.melden(KINDER.typ, "kopf.typ: allein oder zuzweit");
  const kulisse = k.kulisse;
  if (typeof kulisse !== "string" || !(KULISSEN as readonly string[]).includes(kulisse)) l.melden(KINDER.kulisse, `kopf.kulisse: eine von ${KULISSEN.join(", ")}`);
  const groesse = k.groesse;
  const breiteOk = herkunft === "eingebaut"
    ? Number.isInteger(groesse) && (groesse as number) >= 1 && (groesse as number) <= HOECHSTE_BREITE
    : (GROESSEN as readonly unknown[]).includes(groesse);
  if (!breiteOk) l.melden(KINDER.groesse, herkunft === "eingebaut" ? `kopf.groesse: 1 bis ${HOECHSTE_BREITE}` : `kopf.groesse: ${GROESSEN.join(", ")}`);
  let name: readonly [number, number] | undefined;
  let eingebaut: string | undefined;
  if (herkunft === "eingebaut") {
    if (typeof k.eingebaut !== "string" || !/^[a-z0-9-]{1,24}$/.test(k.eingebaut)) l.melden(KINDER.name, "kopf.eingebaut: Levelname");
    else eingebaut = k.eingebaut;
  } else {
    const n = k.name;
    if (!dichteListe(n) || n.length !== 2 || !nameErlaubt(n[0] as number, n[1] as number)) l.melden(KINDER.name, "kopf.name: [Eigenschaft, Ding] aus logik/levelnamen.ts");
    else name = [n[0] as number, n[1] as number];
  }

  // --- Level
  const r = roh.level;
  if (!einfachesObjekt(r)) { l.melden(KINDER.fehlt, "level fehlt"); return nein(); }
  const level: Record<string, unknown> = {};
  for (const t of Object.keys(r)) {
    const f = eigen(TABELLEN, t);
    if (!f) { l.melden(KINDER.fremd, `level: unbekannte Tabelle "${kurz(t)}"`); continue; }
    const w = l.lesen(r[t], f, `level.${t}`, t);
    if (w !== undefined) level[t] = w;
    if (l.fehler.length >= HOECHSTE_GRUENDE) return nein();
  }
  for (const t of PFLICHT_TABELLEN) if (!Object.prototype.hasOwnProperty.call(r, t)) l.melden(KINDER.fehlt, `level.${t} fehlt`);
  if (l.fehler.length) return nein();

  // --- Was zusammenpassen muss
  const L = level as unknown as Level;
  if (L.LEVEL_BREITE !== groesse) l.melden(KINDER.groesse, `level.LEVEL_BREITE ${L.LEVEL_BREITE} ist nicht kopf.groesse ${String(groesse)}`);
  if ((L.LEVELTYP ?? "allein") !== typ) l.melden(KINDER.typ, `kopf.typ "${String(typ)}", level.LEVELTYP "${L.LEVELTYP ?? "allein"}"`);
  if (herkunft === "netz" && L.AUSNAHMEN?.length) l.melden(KINDER.fremd, "level.AUSNAHMEN: nur in eingebauten Leveln");
  const verweis = (tabelle: string, nr: number | undefined, ziel: string, laenge: number) => {
    if (nr !== undefined && nr >= laenge) l.melden(KINDER.verweis, `${tabelle}: Nummer ${nr}, aber ${ziel} hat ${laenge}`);
  };
  for (const e of L.DOSEN ?? []) verweis("DOSEN.pokal", e.pokal, "POKALE", L.POKALE.length);
  for (const e of L.NETZE ?? []) verweis("NETZE.pokal", e.pokal, "POKALE", L.POKALE.length);
  for (const e of L.HUNGRIGE ?? []) verweis("HUNGRIGE.pokal", e.pokal, "POKALE", L.POKALE.length);
  for (const e of L.KRAENE ?? []) verweis("KRAENE.wartetAuf", e.wartetAuf, "HUNGRIGE", L.HUNGRIGE?.length ?? 0);
  for (const e of L.BREMSEN ?? []) verweis("BREMSEN.muehle", e.muehle, "MUEHLEN", L.MUEHLEN?.length ?? 0);
  for (const e of L.BAHNEN ?? []) if (e.weg.length < 2) l.melden(KINDER.fehlt, "BAHNEN.weg: mindestens zwei Punkte");
  for (const e of L.KRAENE ?? []) if (e.weg.length < 2) l.melden(KINDER.fehlt, "KRAENE.weg: mindestens zwei Punkte");
  if (l.fehler.length) return nein();

  const kopf: BauplanKopf = {
    typ: typ as BauplanKopf["typ"], kulisse: kulisse as Kulisse, groesse: groesse as number,
    ...(name ? { name } : {}), ...(eingebaut ? { eingebaut } : {}),
  };
  const bauplan = tiefFrieren({ art: BAUPLAN_ART, version: BAUPLAN_VERSION, kopf, level: L } as Bauplan);
  return { ok: true, bauplan, pruefsumme: bauplanPruefsumme(bauplan) };
}

/** Dasselbe Verfahren wie fuer ein Levelmodul (level-pruefsumme.ts), nur ueber `level`. */
export const bauplanPruefsumme = (b: Pick<Bauplan, "level">): string =>
  levelPruefsumme(b.level as unknown as Record<string, unknown>);

/**
 * EIN EINGEBAUTES LEVEL ALS BAUPLAN (Werkzeuge, Gleichheitsbeweis). Die Tabellen gehen
 * durch JSON, genau wie spaeter ueber die Leitung; was JSON nicht kann, faellt hier auf
 * (werkzeug/bauplan-pruefen.mjs vergleicht Wert fuer Wert mit dem Modul).
 */
export function bauplanAusLevel(e: LevelEintrag): Bauplan {
  const level = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(e.daten)))) as Level;
  return {
    art: BAUPLAN_ART, version: BAUPLAN_VERSION,
    kopf: { typ: e.daten.LEVELTYP ?? "allein", kulisse: e.kulisse, groesse: e.daten.LEVEL_BREITE, eingebaut: e.name },
    level,
  };
}

/** Der Name, unter dem ein gelesener Bauplan in der Levelliste steht (level-liste.ts, laufzeitLevelSetzen). */
export const BAUPLAN_LEVEL = "bauplan";

/**
 * Der Eintrag fuer die Levelliste. Ein umgewandeltes eingebautes Level tritt an seine
 * Stelle (Name, Titel und Bilder des Originals, Daten aus dem Bauplan); jedes andere
 * heisst BAUPLAN_LEVEL und nimmt nur die Kulisse aus dem Kopf.
 */
export function bauplanEintrag(b: Bauplan, original?: LevelEintrag, titel = "Eigenes Level"): LevelEintrag {
  if (original) return { ...original, daten: b.level };
  return { name: BAUPLAN_LEVEL, titel, daten: b.level, kulisse: b.kopf.kulisse };
}
