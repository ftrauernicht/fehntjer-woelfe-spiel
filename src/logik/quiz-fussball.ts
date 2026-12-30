/**
 * DER FUSSBALL-KATALOG - Typ, Pruefung, was gestellt werden darf (ADR 0087).
 *
 * Die Fragen stehen von Hand geschrieben in src/daten/quiz/fussball.json, jede
 * mit Quelle und Pruefdatum. Gestellt wird nur, was der Betreiber freigegeben
 * hat (`freigabe: "frei"`) und nicht abgelaufen ist. Gibt es fuer ein Kind keine
 * solche Frage, nimmt das Quiz still nur Mathe (logik/quiz.ts) - ohne
 * Fehlermeldung, denn das Kind kann nichts dafuer.
 *
 * Kaputte Eintraege fallen im Spiel weg. Die Pruefung des Katalogs selbst
 * (Schema, Hausstil, Quellen) macht werkzeug/fussball-fragen-pruefen.mjs beim
 * Bauen und in der CI; sie prueft auch, dass diese Funktion jede Frage liest.
 * Hier steht nur, was das Spiel braucht, um nichts Kaputtes zu stellen.
 *
 * Das Schema (docs/quiz-fragen.md):
 *
 *   id          "fb-jugend-001", eindeutig
 *   fach        "fussball"
 *   thema       "jugend" | "regeln" | "wm" | "heimat"
 *   jugend      ["G","F","E","D"]: nur bei thema "jugend", sonst weglassen
 *   klassen     [kleinste, groesste], Vorschule 0, Klasse 5-6 ist 5
 *   frage, richtig, falsch (genau zwei), erklaerung (ein Satz fuer "So geht's")
 *   bild        optional, ein Schluessel
 *   quelle      Adresse (https)
 *   geprueft    JJJJ-MM-TT
 *   ablauf      optional JJJJ-MM-TT: danach nicht mehr gestellt
 *   freigabe    "offen" | "frei"
 *
 * Im Plan hiess der freigegebene Wert "ja", der Katalog schreibt "frei"
 * (docs/quiz-fragen.md). Beides gilt als freigegeben, "nein" als abgelehnt:
 * So stellt das Spiel nichts, was nicht ausdruecklich frei ist, egal welches
 * Wort der Betreiber beim Freigeben benutzt.
 */
import { mischen, type Frage, type Stufe } from "./quiz-frage.ts";

export const THEMEN = ["jugend", "regeln", "wm", "heimat"] as const;
export type Thema = (typeof THEMEN)[number];
/** Die Altersklassen der Jugend, wie sie das Quiz kennt: G (Bambini) bis D. */
export const JUGENDEN = ["G", "F", "E", "D"] as const;
export type Jugend = (typeof JUGENDEN)[number];
export const FREIGABEN = ["offen", "frei", "ja", "nein"] as const;
export type Freigabe = (typeof FREIGABEN)[number];

export interface FussballFrage {
  readonly id: string;
  readonly fach: "fussball";
  readonly thema: Thema;
  readonly jugend?: readonly Jugend[];
  readonly klassen: readonly [number, number];
  readonly frage: string;
  readonly richtig: string;
  readonly falsch: readonly [string, string];
  readonly erklaerung: string;
  readonly bild?: string;
  readonly quelle: string;
  readonly geprueft: string;
  readonly ablauf?: string;
  readonly freigabe: Freigabe;
}

/** Laengen wie in docs/quiz-fragen.md: Frage eine Zeile, Antwort auf einem grossen Knopf, ein Satz "So geht's". */
export const LAENGE = { frage: 100, antwort: 50, erklaerung: 160 } as const;

const ID = /^fb-[a-z0-9]+(-[a-z0-9]+)*$/;
const SCHLUESSEL = /^[a-z0-9-]+$/;
const DATUM = /^(\d{4})-(\d{2})-(\d{2})$/;
const istDatum = (v: unknown): v is string => {
  if (typeof v !== "string") return false;
  const m = DATUM.exec(v);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return d.getUTCFullYear() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]);
};
const text = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const istAdresse = (v: unknown): boolean => {
  if (typeof v !== "string") return false;
  try { return new URL(v).protocol === "https:"; } catch { return false; }
};

/** Die Fehler EINES Eintrags, leer heisst gut. */
export function eintragFehler(e: unknown): string[] {
  if (!e || typeof e !== "object" || Array.isArray(e)) return ["kein Objekt"];
  const r = e as Record<string, unknown>, f: string[] = [];
  if (typeof r.id !== "string" || !ID.test(r.id)) f.push("id wie fb-jugend-001 (klein, Ziffern, Bindestriche)");
  if (r.fach !== "fussball") f.push('fach muss "fussball" sein');
  if (!THEMEN.includes(r.thema as Thema)) f.push(`thema eines von ${THEMEN.join(", ")}`);
  if (r.thema === "jugend") {
    if (!Array.isArray(r.jugend) || !r.jugend.length || !r.jugend.every((j) => JUGENDEN.includes(j as Jugend))
        || new Set(r.jugend).size !== r.jugend.length)
      f.push("jugend: nicht leere Liste aus G, F, E, D ohne Doppelte");
  } else if (r.jugend !== undefined) f.push('jugend nur bei thema "jugend"');
  const k = r.klassen;
  if (!Array.isArray(k) || k.length !== 2 || !k.every((x) => Number.isInteger(x) && x >= 0 && x <= 5) || (k[0] as number) > (k[1] as number))
    f.push("klassen: [kleinste, groesste], ganze Zahlen von 0 bis 5");
  if (!text(r.frage, LAENGE.frage)) f.push(`frage: Text, hoechstens ${LAENGE.frage} Zeichen`);
  if (!text(r.richtig, LAENGE.antwort)) f.push(`richtig: Text, hoechstens ${LAENGE.antwort} Zeichen`);
  if (!Array.isArray(r.falsch) || r.falsch.length !== 2 || !r.falsch.every((x) => text(x, LAENGE.antwort)))
    f.push(`falsch: genau zwei Texte, je hoechstens ${LAENGE.antwort} Zeichen`);
  else if (typeof r.richtig === "string") {
    const alle = [r.richtig, ...r.falsch as string[]].map((x) => x.trim().toLowerCase());
    if (new Set(alle).size !== 3) f.push("richtig und falsch: drei verschiedene Antworten");
  }
  if (!text(r.erklaerung, LAENGE.erklaerung)) f.push(`erklaerung: ein Satz, hoechstens ${LAENGE.erklaerung} Zeichen`);
  if (r.bild !== undefined && (typeof r.bild !== "string" || !SCHLUESSEL.test(r.bild))) f.push("bild: Schluessel aus a-z, 0-9 und -");
  if (!istAdresse(r.quelle)) f.push("quelle: eine https-Adresse");
  if (!istDatum(r.geprueft)) f.push("geprueft: Datum JJJJ-MM-TT");
  if (r.ablauf !== undefined && (!istDatum(r.ablauf) || (istDatum(r.geprueft) && r.ablauf < r.geprueft)))
    f.push("ablauf: Datum JJJJ-MM-TT, nicht vor geprueft");
  if (!FREIGABEN.includes(r.freigabe as Freigabe)) f.push(`freigabe eines von ${FREIGABEN.join(", ")}`);
  return f;
}

/**
 * Den Katalog lesen: die guten Eintraege und je kaputtem eine Zeile. Doppelte
 * IDs: der erste bleibt. Kein Array: gar nichts, mit einer Zeile dazu.
 */
export function katalogLesen(roh: unknown): { fragen: FussballFrage[]; fehler: string[] } {
  if (!Array.isArray(roh)) return { fragen: [], fehler: ["Der Katalog ist keine Liste."] };
  const fragen: FussballFrage[] = [], fehler: string[] = [], ids = new Set<string>();
  for (const [i, e] of roh.entries()) {
    const name = (e as { id?: unknown } | null)?.id;
    const wer = typeof name === "string" ? name : `Eintrag ${i + 1}`;
    const f = eintragFehler(e);
    if (typeof name === "string" && ids.has(name)) f.push("id doppelt");
    if (f.length) { fehler.push(...f.map((x) => `${wer}: ${x}`)); continue; }
    ids.add(name as string);
    fragen.push(e as FussballFrage);
  }
  return { fragen, fehler };
}

/**
 * Darf diese Frage heute (JJJJ-MM-TT) gestellt werden? Nur freigegeben und
 * nicht abgelaufen. `ablauf` ist der Tag, ab dem neu geprueft werden muss
 * (docs/quiz-fragen.md): an ihm selbst also nicht mehr.
 */
export const stellbar = (f: FussballFrage, heute: string): boolean =>
  (f.freigabe === "frei" || f.freigabe === "ja") && (f.ablauf === undefined || heute < f.ablauf);

/** Passt sie zu dieser Klasse? */
export const passtZu = (f: FussballFrage, stufe: Stufe): boolean => stufe >= f.klassen[0] && stufe <= f.klassen[1];

/** Als Quizfrage: die drei Antworten gemischt. */
export function alsFrage(f: FussballFrage, stufe: Stufe, z: () => number): Frage {
  const reihe = mischen([0, 1, 2], z), texte = [f.richtig, ...f.falsch];
  return {
    id: f.id, karte: f.id, fach: "fussball", stufe, frage: f.frage,
    antworten: reihe.map((i) => texte[i]!), richtig: reihe.indexOf(0), erklaerung: f.erklaerung,
    ...(f.bild ? { bild: { art: "schluessel", name: f.bild } } : {}),
  };
}
