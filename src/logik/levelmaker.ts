/**
 * DER LEVELMAKER ALLEIN (ADR 0094, Stufe 2) - was ein Kind baut, ohne Phaser.
 *
 * Ein Bau ist das, was im Levelmaker zu sehen ist: Wasser, Plattformen, Stege,
 * Dinge, Baelle, Pokale, Gegner und das Ziel. Alles andere rechnet dieses Modul
 * dazu, wenn daraus ein Bauplan wird (logik/bauplan.ts):
 *
 *   Boden        wo kein Wasser ist, ist Land auf der Bodenzeile. Ein neues
 *                Level ist ganz Land; "Wasser" graebt, "Boden" fuellt.
 *   Plattform    ein erhoehtes Stueck Gelaende (GELAENDE ueber der Bodenzeile),
 *                fest bis zum Boden - wie die Stufen der eingebauten Level.
 *   Steg         ein Einwegboden mit der Art STEG_ART (auflage.ts): von oben
 *                begehbar, von unten springt man hindurch.
 *   Rettung      automatisch: am Start, hinter jedem Graben und auf langen
 *                Strecken alle 40 Kacheln (Begruendung in ADR 0094, Stufe 2).
 *   Grenzen      aus Baellen, Gegnern und Pokalen, mit derselben Formel wie die
 *                Beispiele der Stufe 1 (werkzeug/bauplan-beispiele.mjs).
 *   Start        fest links bei Kachel 3, wie in jedem Level (szene-probe.ts).
 *                Davor bleibt alles Land, damit der Wolf immer stehen kann.
 *
 * Jede Aenderung ist eine Funktion Bau -> Bau (oder ein Hinweis, warum nicht).
 * Rueckgaengig und Wiederholen merken sich ganze Baue: Ein Level hat hoechstens
 * ein paar hundert Eintraege, eine Kopie kostet nichts.
 *
 * Alle weiteren Bausteine (Kahn, Klappe, Muehle, Raeuberleiter ...) sind `Teile`
 * (logik/levelmaker-teile.ts): Werkzeug, Anker, Stufe. Ihre Eintraege haengt
 * `bauZuLevel` an die Tabellen an, nach denen der Grundbausteine.
 */
import { auflage, auflageTeil, levelPlatzieren, STEG_ART, type Flaeche, type Teile, type Wahl } from "./auflage.ts";
import { BAUPLAN_ART, BAUPLAN_VERSION, GROESSEN, type Bauplan, type Groesse } from "./bauplan.ts";
import { MINDEST_BAELLE, sprungMoeglich, standflaechen, type Regelbefund, type Stand } from "./bauregeln.ts";
import type { Level } from "./level.ts";
import { KULISSEN, type Kulisse } from "./level-liste.ts";
import { nameErlaubt } from "./levelnamen.ts";
import { tabellenHoehe } from "./sprung-tabelle.ts";
import { STRASSE_BREIT } from "./dorf.ts";
import { bilderKasten, bilderVon, EINZELWERT, ROH, teilArt, teilEintraege, zierJeKulisse, type PruefUmgebung, type Teil,
  type TeilArt, type Umgebung } from "./levelmaker-teile.ts";
import { FUCHS_WERT, FUND_WERT, KACHEL, k, KEILER_ANSTOSS, KEILER_WERT } from "./werte.ts";

export type { Teil } from "./levelmaker-teile.ts";
export { ROH as ROH_ART } from "./levelmaker-teile.ts";

export type Pokalart = "bronze" | "silber" | "gold";
export type Leveltyp = "allein" | "zuzweit";

export interface Bau {
  readonly typ: Leveltyp;
  readonly kulisse: Kulisse;
  readonly groesse: Groesse;
  readonly name: readonly [eigenschaft: number, ding: number];
  /** Graeben: [von, bis] in ganzen Kacheln, sortiert, ohne Ueberlappung. */
  readonly wasser: ReadonlyArray<readonly [number, number]>;
  /** Plattformen: [von, bis, zeile] - Oberkante auf `zeile`, darunter fest bis zum Boden. */
  readonly huegel: ReadonlyArray<readonly [number, number, number]>;
  /** Stege: [von, bis, zeile] - die begehbare Oberkante auf `zeile`. */
  readonly stege: ReadonlyArray<readonly [number, number, number]>;
  /** Dinge aus dem Katalog der Kulisse: [x, Teilname], x die linke Bildkante. */
  readonly dinge: ReadonlyArray<readonly [number, string]>;
  /** Baelle: [x, Wahl], die Wahl nur, wo zwei Ebenen uebereinander liegen (unter einem Steg). */
  readonly baelle: ReadonlyArray<readonly [number, Wahl?]>;
  readonly pokale: ReadonlyArray<readonly [number, number, Pokalart]>;
  /** Gegner: [x, von, bis] - die Zeile folgt aus dem Boden darunter. */
  readonly fuechse: ReadonlyArray<readonly [number, number, number]>;
  readonly keiler: ReadonlyArray<readonly [number, number, number]>;
  /** Linke Kante des Stadiontors; null, solange kein Ziel steht. */
  readonly ziel: number | null;
  /** Alle weiteren Bausteine, in der Reihenfolge, in der sie gesetzt wurden (logik/levelmaker-teile.ts). */
  readonly teile: readonly Teil[];
  /**
   * Nur fuer ein eingebautes Level, das der Entwicklungsserver im Levelmaker oeffnet: Tabellen, die
   * der Levelmaker so nicht rechnet (Gelaende, Rettung, Grenzen ...), unveraendert, und Tabellen, die
   * das Level gar nicht hat. So kommt beim Speichern genau das Level heraus, das hineinging.
   */
  readonly fest?: Readonly<Record<string, unknown>>;
  readonly fehlt?: readonly string[];
  /** Name des eingebauten Levels, wenn der Bau eines ist (nur Entwicklungsserver). */
  readonly eingebaut?: string;
}

// --- Feste Groessen -----------------------------------------------------------------

/** Die Bodenzeile jedes Levelmaker-Levels: wie in den eingebauten Leveln. */
export const BODEN = 13;
/** So weit reicht ein Levelmaker-Level ueber Zeile 0 hinaus (Welt und Kamera, szene-probe.ts). */
export const OBEN = 4;
/** Hier beginnt der Wolf (szene-probe.ts, wolfAnlegen). */
export const START = 3;
/** Bis hierher bleibt der Boden flach und trocken: Der Start braucht festen Boden. */
export const START_FREI = 6;
/** Die Zeilen, auf denen eine Plattform oben aufhoeren kann: eine bis fuenf Kacheln ueber dem Boden. */
export const HUEGEL_ZEILEN = [12, 11, 10, 9, 8] as const;
/**
 * Die Zeilen fuer Stege. Mindestens zweieinhalb Kacheln ueber dem Boden: Darunter geht der Wolf
 * aufrecht durch (er ist zwei Kacheln hoch), und das Bohlenbild reicht nicht in den Boden.
 */
export const STEG_ZEILEN = [10.5, 9.5, 8.5] as const;
export const STEG_LUFT = 2.5;
export const STEG_LAENGE = { min: 3, standard: 5, max: 8 } as const;
export const HUEGEL_LAENGE = { min: 2, standard: 4 } as const;
/** Ein Gegner nicht naeher am Start: Ein Fuchs, der beim ersten Schritt schiesst, ist unfair. */
export const GEGNER_AB = 14;
/** Wie weit ein Gegner hin und her geht (halbe Breite seines Reviers), der Reihe nach beim Antippen. */
export const REVIER_STUFEN = [3, 5, 2] as const;
export const HOECHSTENS = { pokale: 3, baelle: 120, dinge: 60, gegner: 30, stege: 40, huegel: 60 } as const;
/** So weit auseinander stehen die Rettungsfahnen auf langen Strecken hoechstens (Kacheln). */
export const RETTUNG_ABSTAND = 40;

/** Die Kulissen mit den Namen, die ein Kind kennt. */
export const KULISSEN_NAMEN: Readonly<Record<Kulisse, string>> = {
  spetzerfehn: "Spetzerfehn", ostgrossefehn: "Ostgroßefehn", leer: "Leer", greetsiel: "Greetsiel",
  timmel: "Timmel", fehnwinter: "Fehn im Winter", strackholt: "Strackholt", eversmeer: "Ewiges Meer",
};
export const GROESSEN_NAMEN: Readonly<Record<Groesse, string>> = { 250: "Klein", 350: "Mittel", 450: "Groß" };

/**
 * DIE DINGE JE KULISSE: eine kleine Auswahl, die dorthin passt. Nur Teile aus den Paketen
 * "menue" und "gemein" (kunst/kulisse-pakete.mjs) - die laedt jedes Bauplan-Level ohnehin
 * (spiel/laden.ts, levelPakete). Ein Teil aus einem Levelpaket muesste sonst in "gemein"
 * wandern und waere in jedem Level im Speicher des Tablets.
 */
const DINGE_STUFE2: Readonly<Record<Kulisse, readonly string[]>> = {
  spetzerfehn: ["torf-1", "torf-2", "baumstumpf", "heuballen"],
  ostgrossefehn: ["heuballen", "heuballen-stapel", "mehlsack", "baumstumpf"],
  leer: ["einkaufswagen", "mehlsack", "mehlsack-stapel", "baumstumpf"],
  greetsiel: ["krankiste", "kurre", "mehlsack", "baumstamm"],
  timmel: ["baumstumpf", "baumstamm", "heuballen", "krankiste"],
  fehnwinter: ["baumstumpf", "baumstamm", "heuballen-stapel", "torf-1"],
  strackholt: ["heuballen", "heuballen-stapel", "baumstumpf", "baumstamm"],
  eversmeer: ["torf-1", "torf-2", "torflore", "baumstumpf"],
};

/**
 * DIE DINGE EINER KULISSE (seit ADR 0097): die vier der Stufe 2 vorn, dann alles,
 * was in den eingebauten Leveln dieser Kulisse als Ding steht, und was in Leveln mehrerer Kulissen
 * steht (logik/levelmaker-teile.ts, zierJeKulisse). Die Bilder liegen in den Paketen, die ein Level
 * dieser Kulisse laedt (spiel/laden.ts, levelPakete).
 */
export const dingeJeKulisse = (kulisse: Kulisse, teile: Teile): string[] =>
  zierJeKulisse(teile, "DINGE", kulisse, DINGE_STUFE2[kulisse]);
/** Die Pflanzen einer Kulisse, ebenso (Tabelle SCHMUCK). */
export const pflanzenJeKulisse = (kulisse: Kulisse, teile: Teile): string[] => zierJeKulisse(teile, "SCHMUCK", kulisse);

/** Ein Hinweis fuer das Kind, warum etwas nicht ging. Kurz, ohne Tastennamen. */
export type Aenderung = { readonly bau: Bau } | { readonly hinweis: string };

// --- Anlegen ------------------------------------------------------------------------

export function neuerBau(typ: Leveltyp, kulisse: Kulisse, groesse: Groesse, name: readonly [number, number]): Bau {
  return { typ, kulisse, groesse, name: [name[0], name[1]], wasser: [], huegel: [], stege: [], dinge: [], baelle: [],
    pokale: [], fuechse: [], keiler: [], ziel: null, teile: [] };
}

/** Ein erlaubter Name, ausgehend von `von`, in Richtung `schritt` auf einem der beiden Raeder. */
export function naechsterName(name: readonly [number, number], rad: 0 | 1, schritt: number, laenge: number): [number, number] {
  const n: [number, number] = [name[0], name[1]];
  for (let i = 0; i < laenge; i++) {
    n[rad] = (n[rad] + schritt + laenge) % laenge;
    if (nameErlaubt(n[0], n[1])) return n;
  }
  return [name[0], name[1]];
}

// --- Abfragen ------------------------------------------------------------------------

/** Die Laeufe Land auf der Bodenzeile: alles, was kein Wasser ist. */
export function landSpannen(bau: Bau): Array<[number, number]> {
  const aus: Array<[number, number]> = [];
  let x = 0;
  for (const [v, b] of bau.wasser) { if (v > x) aus.push([x, v]); x = Math.max(x, b); }
  if (x < bau.groesse) aus.push([x, bau.groesse]);
  return aus;
}

export const istWasser = (bau: Bau, x: number): boolean => bau.wasser.some(([v, b]) => x > v && x < b);

/** Die Zeile, auf der man bei x steht (Plattform oder Boden); null ueber Wasser. Stege zaehlen nicht. */
export function bodenZeile(bau: Bau, x: number): number | null {
  const h = bau.huegel.find(([v, b]) => x >= v && x < b);
  if (h) return h[2];
  return istWasser(bau, x) ? null : BODEN;
}

/** Wo das Stadiontor steht und ein wenig drumherum - dort bleibt der Boden flach. */
export function zielSpanne(bau: Bau, teile: Teile): [number, number] | null {
  if (bau.ziel === null) return null;
  return [bau.ziel - 1, bau.ziel + zielBreite(teile) + 1];
}

export const zielBreite = (teile: Teile): number => (teile["stadiontor"]?.breite ?? 333) / KACHEL;

/** So weit rechts darf das Ziel hoechstens stehen (levelRegeln: Tor und zwei Kacheln passen davor). */
export const zielHoechstens = (groesse: number, teile: Teile): number => Math.floor(groesse - zielBreite(teile) - 3);

// --- Hilfen fuer Spannen ---------------------------------------------------------------

type Spanne = readonly [number, number];

/** a ohne b: was von a uebrig bleibt, wenn man b herausschneidet. */
function ohne(a: Spanne, b: Spanne): Array<[number, number]> {
  if (b[1] <= a[0] || b[0] >= a[1]) return [[a[0], a[1]]];
  const aus: Array<[number, number]> = [];
  if (b[0] > a[0]) aus.push([a[0], b[0]]);
  if (b[1] < a[1]) aus.push([b[1], a[1]]);
  return aus;
}

function vereinen(spannen: ReadonlyArray<Spanne>): Array<[number, number]> {
  const s = [...spannen].map(([v, b]) => [v, b] as [number, number]).sort((p, q) => p[0] - q[0]);
  const aus: Array<[number, number]> = [];
  for (const [v, b] of s) {
    const l = aus[aus.length - 1];
    if (l && v <= l[1]) l[1] = Math.max(l[1], b); else aus.push([v, b]);
  }
  return aus;
}

const ueberlappt = (a: Spanne, b: Spanne): boolean => a[0] < b[1] && b[0] < a[1];
/** Auf `schritt` gerundet, ohne Gleitkommareste (29,650000000000002 stuende sonst im Bauplan). */
const runden = (x: number, schritt = 0.05): number => Number((Math.round(x / schritt) * schritt).toFixed(3));

/** Was in [von, bis] liegt und dort vom Boden abhaengt, kommt weg: Baelle, Dinge, Gegner. */
function abraeumen(bau: Bau, von: number, bis: number, teile: Teile): Bau {
  const drin = (x: number, breite = 0) => x < bis && x + breite > von;
  const breite = (n: string) => (teile[n]?.breite ?? KACHEL) / KACHEL;
  return { ...bau,
    baelle: bau.baelle.filter(([x]) => !drin(x, 0.7)),
    dinge: bau.dinge.filter(([x, n]) => !drin(x, breite(n))),
    fuechse: bau.fuechse.filter(([x]) => !drin(x - 0.5, 1)),
    keiler: bau.keiler.filter(([x]) => !drin(x - 0.5, 1)) };
}

/** Gegner, deren Weg nicht mehr zum Boden passt, bekommen ihn neu (oder gehen, wenn kein Boden mehr da ist). */
function gegnerNachziehen(bau: Bau): Bau {
  const neu = (liste: Bau["fuechse"]) => liste.flatMap(([x, , , ], i) => {
    const r = revierBei(bau, x, revierHalb(liste[i]!));
    return r ? [[x, r[0], r[1]] as const] : [];
  });
  return { ...bau, fuechse: neu(bau.fuechse), keiler: neu(bau.keiler) };
}

const revierHalb = (g: readonly [number, number, number]): number => Math.max(g[0] - g[1], g[2] - g[0]);

// --- Aenderungen ------------------------------------------------------------------------

/** BODEN: Wasser zwischen von und bis wird Land. */
export function bodenZiehen(bau: Bau, von: number, bis: number): Aenderung {
  const [a, b] = [Math.max(0, Math.floor(Math.min(von, bis))), Math.min(bau.groesse, Math.ceil(Math.max(von, bis)))];
  if (!bau.wasser.some((w) => ueberlappt(w, [a, b]))) return { hinweis: "Hier ist schon Boden." };
  return { bau: gegnerNachziehen({ ...bau, wasser: bau.wasser.flatMap((w) => ohne(w, [a, b])) }) };
}

/** WASSER: ein Graben zwischen von und bis. Am Start und unter dem Ziel bleibt Land. */
export function wasserZiehen(bau: Bau, von: number, bis: number, teile: Teile): Aenderung {
  const a = Math.max(0, Math.floor(Math.min(von, bis))), b = Math.min(bau.groesse, Math.ceil(Math.max(von, bis)));
  let stuecke: Array<[number, number]> = ohne([a, b], [0, START_FREI]);
  const ziel = zielSpanne(bau, teile);
  if (ziel) stuecke = stuecke.flatMap((s) => ohne(s, [Math.floor(ziel[0]), Math.ceil(ziel[1])]));
  stuecke = stuecke.filter(([v, w]) => w - v >= 1);
  if (!stuecke.length) return { hinweis: a < START_FREI ? "Hier startet der Wolf. Da bleibt Boden." : "Unter dem Ziel bleibt Boden." };
  let neu: Bau = { ...bau, wasser: vereinen([...bau.wasser, ...stuecke]) };
  // Plattformen enden am Wasser: Eine Plattform ueber dem Graben stuende in der Luft.
  neu = { ...neu, huegel: neu.huegel.flatMap(([v, w, z]) =>
    stuecke.reduce<Array<[number, number]>>((rest, s) => rest.flatMap((r) => ohne(r, s)), [[v, w]])
      .filter(([p, q]) => q - p >= 1).map(([p, q]) => [p, q, z] as const)) };
  for (const [v, w] of stuecke) neu = abraeumen(neu, v, w, teile);
  return { bau: gegnerNachziehen(neu) };
}

/** PLATTFORM: von bis bis, oben auf `zeile`. Nur auf Land; eine neue ersetzt, was sie ueberdeckt. */
export function huegelSetzen(bau: Bau, von: number, bis: number, zeile: number, teile: Teile): Aenderung {
  const z = Math.max(Math.min(...HUEGEL_ZEILEN), Math.min(Math.max(...HUEGEL_ZEILEN), Math.round(zeile)));
  let a = Math.floor(Math.min(von, bis)), b = Math.ceil(Math.max(von, bis));
  if (b - a < HUEGEL_LAENGE.min) b = a + HUEGEL_LAENGE.min;
  a = Math.max(a, START_FREI - 1); b = Math.min(b, bau.groesse);
  let stuecke: Array<[number, number]> = landSpannen(bau).flatMap(([v, w]) => {
    const p = Math.max(v, a), q = Math.min(w, b);
    return q > p ? [[p, q] as [number, number]] : [];
  });
  const ziel = zielSpanne(bau, teile);
  if (ziel) stuecke = stuecke.flatMap((s) => ohne(s, [Math.floor(ziel[0]), Math.ceil(ziel[1])]));
  stuecke = stuecke.filter(([p, q]) => q - p >= 1);
  if (!stuecke.length) return { hinweis: a >= b || b <= START_FREI ? "Hier startet der Wolf. Da bleibt Boden." : "Eine Plattform braucht Boden darunter." };
  // Unter einem Steg muss der Wolf durchpassen.
  if (bau.stege.some(([v, w, sz]) => stuecke.some((s) => ueberlappt(s, [v, w])) && z - sz < STEG_LUFT))
    return { hinweis: "Unter dem Steg ist dafür kein Platz." };
  if (bau.huegel.length >= HOECHSTENS.huegel) return { hinweis: "Mehr Plattformen passen nicht ins Level." };
  let neu: Bau = { ...bau, huegel: bau.huegel.flatMap(([v, w, hz]) =>
    stuecke.reduce<Array<[number, number]>>((rest, s) => rest.flatMap((r) => ohne(r, s)), [[v, w]])
      .filter(([p, q]) => q - p >= 1).map(([p, q]) => [p, q, hz] as const)) };
  neu = { ...neu, huegel: [...neu.huegel, ...stuecke.map(([p, q]) => [p, q, z] as const)].sort((p, q) => p[0] - q[0]) };
  for (const [p, q] of stuecke) neu = abraeumen(neu, p, q, teile);
  return { bau: gegnerNachziehen(huegelZusammen(neu)) };
}

/** Nebeneinander liegende Plattformen gleicher Hoehe sind eine. */
function huegelZusammen(bau: Bau): Bau {
  const aus: Array<[number, number, number]> = [];
  for (const [v, w, z] of [...bau.huegel].sort((p, q) => p[0] - q[0])) {
    const l = aus[aus.length - 1];
    if (l && l[2] === z && Math.abs(l[1] - v) < 1e-9) l[1] = w; else aus.push([v, w, z]);
  }
  return { ...bau, huegel: aus };
}

/** STEG: von bis bis, Oberkante auf `zeile`. Darunter muss der Wolf aufrecht durchpassen. */
export function stegSetzen(bau: Bau, von: number, bis: number, zeile: number, teile: Teile): Aenderung {
  const z = STEG_ZEILEN.reduce((best, s) => Math.abs(s - zeile) < Math.abs(best - zeile) ? s : best, STEG_ZEILEN[0] as number);
  let a = Math.floor(Math.min(von, bis)), b = Math.ceil(Math.max(von, bis));
  if (b - a < STEG_LAENGE.min) b = a + STEG_LAENGE.standard;
  b = Math.min(b, a + STEG_LAENGE.max);
  a = Math.max(a, START_FREI); b = Math.min(b, bau.groesse - 1);
  if (b - a < STEG_LAENGE.min) return { hinweis: "Hier ist kein Platz für einen Steg." };
  if (bau.stege.some(([v, w]) => ueberlappt([v, w], [a - 1, b + 1]))) return { hinweis: "Hier ist schon ein Steg." };
  const ziel = zielSpanne(bau, teile);
  if (ziel && ueberlappt(ziel, [a, b])) return { hinweis: "Vor dem Ziel ist kein Platz für einen Steg." };
  for (let x = a; x < b; x += 0.5) {
    const unten = bodenZeile(bau, x + 0.25) ?? BODEN;
    if (unten - z < STEG_LUFT) return { hinweis: "Hier ist zu wenig Platz unter dem Steg." };
  }
  if (bau.stege.length >= HOECHSTENS.stege) return { hinweis: "Mehr Stege passen nicht ins Level." };
  return { bau: { ...bau, stege: [...bau.stege, [a, b, z] as const].sort((p, q) => p[0] - q[0]) } };
}

/**
 * Die Stellen, an denen ein Teil tragen wuerde, nahe bei x: erst x selbst, dann
 * abwechselnd links und rechts in Vierteln. Die gemalte Grasnarbe traegt nicht
 * ueberall (auflage.ts), darum rutscht ein Teil an die naechste Stelle, die traegt.
 */
const VERSUCHE = [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1, -1, 1.25, -1.25, 1.5, -1.5];

/** Die Flaechen des Levels, wie die Szene sie baut (auflage.ts). */
export function flaechenVon(bau: Bau, teile: Teile): Flaeche[] {
  return levelPlatzieren(bauZuLevel(bau, teile), teile).flaechen;
}

/** DING: das Teil auf die naechste tragende Stelle bei x. */
export function dingSetzen(bau: Bau, x: number, name: string, teile: Teile): Aenderung {
  const t = teile[name];
  if (!t || !dingeJeKulisse(bau.kulisse, teile).includes(name)) return { hinweis: "Dieses Teil gibt es hier nicht." };
  if (bau.dinge.length >= HOECHSTENS.dinge) return { hinweis: "Mehr Dinge passen nicht ins Level." };
  const breite = t.breite / KACHEL, links = x - breite / 2;
  if (links < START_FREI - 1) return { hinweis: "Hier startet der Wolf. Da bleibt Platz." };
  const ziel = zielSpanne(bau, teile);
  if (ziel && ueberlappt(ziel, [links, links + breite])) return { hinweis: "Vor dem Ziel ist dafür kein Platz." };
  for (const d of VERSUCHE) {
    const xl = runden(links + d);
    const neu: Bau = { ...bau, dinge: [...bau.dinge, [xl, name] as const].sort((p, q) => p[0] - q[0]) };
    const p = levelPlatzieren(bauZuLevel(neu, teile), teile).teile
      .find((q) => q.tabelle === "DINGE" && q.x === xl && q.name === name);
    if (p && !p.verstoss) return { bau: neu };
  }
  return { hinweis: "Hier kann das nicht stehen. Stell es auf festen Boden." };
}

/** BALL: auf die naechste tragende Stelle bei x, auf der Ebene, die dem Finger am naechsten ist. */
export function ballSetzen(bau: Bau, x: number, zeile: number, teile: Teile): Aenderung {
  const ball = teile["ball"];
  if (!ball) return { hinweis: "Bälle fehlen." };
  if (bau.baelle.length >= HOECHSTENS.baelle) return { hinweis: "Mehr Bälle passen nicht ins Level." };
  const links = x - ball.breite / KACHEL / 2;
  if (bau.baelle.some(([bx]) => Math.abs(bx - links) < 0.6)) return { hinweis: "Hier liegt schon ein Ball." };
  const alle = flaechenVon(bau, teile), at = auflageTeil("ball", ball, "steht");
  let bester: { x: number; wahl?: Wahl; abstand: number } | null = null;
  for (const d of VERSUCHE) {
    const xl = runden(links + d);
    for (const wahl of [undefined, "unten"] as const) {
      const e = auflage(at, xl, alle, wahl);
      if (!e.ok || e.y === null) continue;
      const abstand = Math.abs(e.y / KACHEL - zeile) + Math.abs(d) * 0.5;
      if (!bester || abstand < bester.abstand - 1e-9) bester = { x: xl, ...(wahl ? { wahl } : {}), abstand };
    }
    if (bester && Math.abs(d) >= 0.5) break;
  }
  if (!bester) return { hinweis: istWasser(bau, x) ? "Im Wasser geht ein Ball unter. Leg ihn an Land." : "Hier kann kein Ball liegen." };
  const eintrag = bester.wahl ? [bester.x, bester.wahl] as const : [bester.x] as const;
  return { bau: { ...bau, baelle: [...bau.baelle, eintrag].sort((p, q) => p[0] - q[0]) } };
}

/** POKAL: schwebt, wo der Finger ist. Hoechstens drei, je einer in Bronze, Silber und Gold. */
export function pokalSetzen(bau: Bau, x: number, zeile: number): Aenderung {
  const hier = bau.pokale.findIndex(([px, pz]) => Math.abs(px + 0.6 - x) < 0.9 && Math.abs(pz - 0.9 - zeile) < 1.2);
  const arten: Pokalart[] = ["bronze", "silber", "gold"];
  if (hier >= 0) {
    // Noch einmal antippen: die naechste freie Art.
    const jetzt = bau.pokale[hier]!, frei = arten.filter((a) => a === jetzt[2] || !bau.pokale.some((p) => p[2] === a));
    const naechste = frei[(frei.indexOf(jetzt[2]) + 1) % frei.length]!;
    return { bau: { ...bau, pokale: bau.pokale.map((p, i) => i === hier ? [p[0], p[1], naechste] as const : p) } };
  }
  if (bau.pokale.length >= HOECHSTENS.pokale) return { hinweis: "Drei Pokale sind genug." };
  const art = arten.find((a) => !bau.pokale.some((p) => p[2] === a))!;
  const boden = bodenZeile(bau, x) ?? BODEN;
  // Die Standzeile ist die Unterkante des Pokals: nicht im Boden, nicht ueber dem Bildrand.
  const z = Math.max(2, Math.min(boden - 0.2, runden(zeile + 0.9, 0.1)));
  if (x < START_FREI) return { hinweis: "Am Start ist kein Platz für einen Pokal." };
  return { bau: { ...bau, pokale: [...bau.pokale, [runden(x - 0.6), z, art] as const].sort((p, q) => p[0] - q[0]) } };
}

/**
 * Der Weg eines Gegners bei x: so weit nach links und rechts, wie der Boden auf
 * derselben Hoehe weitergeht - hoechstens `halb` Kacheln. null, wenn bei x kein Boden ist.
 */
export function revierBei(bau: Bau, x: number, halb: number): [number, number] | null {
  const z = bodenZeile(bau, x);
  if (z === null) return null;
  const h = bau.huegel.find(([v, b]) => x >= v && x < b);
  let [v, b] = h ? [h[0], h[1]] : landSpannen(bau).find(([p, q]) => x >= p && x < q) ?? [x, x];
  // Auf dem Boden enden die Wege an Plattformen: Dort steht eine Wand.
  if (!h) for (const [p, q] of bau.huegel) {
    if (q <= x && q > v) v = q;
    if (p > x && p < b) b = p;
  }
  const von = Math.max(v + 0.5, x - halb), bis = Math.min(b - 0.5, x + halb);
  return bis - von >= 1 ? [runden(von, 0.5), runden(bis, 0.5)] : null;
}

/** FUCHS oder KEILER bei x. Noch einmal antippen: ein anderer Weg (kurz, mittel, lang). */
export function gegnerSetzen(bau: Bau, art: "fuchs" | "keiler", x: number): Aenderung {
  const liste = art === "fuchs" ? bau.fuechse : bau.keiler;
  const hier = liste.findIndex(([gx]) => Math.abs(gx - x) < 1);
  const mit = (neu: Bau["fuechse"]): Bau => art === "fuchs" ? { ...bau, fuechse: neu } : { ...bau, keiler: neu };
  if (hier >= 0) {
    const g = liste[hier]!, jetzt = revierHalb(g);
    const stufe = REVIER_STUFEN.findIndex((s) => Math.abs(s - jetzt) < 0.6);
    for (let i = 1; i <= REVIER_STUFEN.length; i++) {
      const r = revierBei(bau, g[0], REVIER_STUFEN[(Math.max(0, stufe) + i) % REVIER_STUFEN.length]!);
      if (r && (Math.abs(r[0] - g[1]) > 0.01 || Math.abs(r[1] - g[2]) > 0.01))
        return { bau: mit(liste.map((e, j) => j === hier ? [e[0], r[0], r[1]] as const : e)) };
    }
    return { hinweis: "Hier ist kein Platz für einen längeren Weg." };
  }
  if (x < GEGNER_AB) return { hinweis: "So nah am Start ist es zu gefährlich." };
  if (bau.fuechse.length + bau.keiler.length >= HOECHSTENS.gegner) return { hinweis: "Mehr Gegner passen nicht ins Level." };
  const gx = runden(x, 0.5), r = revierBei(bau, gx, REVIER_STUFEN[0]);
  if (!r) return { hinweis: istWasser(bau, x) ? "Im Wasser kann keiner laufen." : "Hier ist zu wenig Platz zum Laufen." };
  const mitte = Math.max(r[0], Math.min(r[1], gx));
  return { bau: mit([...liste, [mitte, r[0], r[1]] as const].sort((p, q) => p[0] - q[0])) };
}

/** ZIEL: das Stadiontor bei x. Darunter wird der Boden flach und trocken. */
export function zielSetzen(bau: Bau, x: number, teile: Teile): Aenderung {
  const hoechstens = zielHoechstens(bau.groesse, teile), mindestens = 30;
  const zx = Math.max(mindestens, Math.min(hoechstens, Math.round(x - zielBreite(teile) / 2)));
  const spanne: Spanne = [zx - 1, Math.ceil(zx + zielBreite(teile) + 1)];
  let neu: Bau = { ...bau, ziel: zx,
    wasser: bau.wasser.flatMap((w) => ohne(w, spanne)).filter(([v, b]) => b - v >= 1),
    huegel: bau.huegel.flatMap(([v, b, z]) => ohne([v, b], spanne).filter(([p, q]) => q - p >= 1).map(([p, q]) => [p, q, z] as const)),
    stege: bau.stege.filter(([v, b]) => !ueberlappt([v, b], spanne)) };
  neu = abraeumen(neu, spanne[0], spanne[1], teile);
  // Was in der Spanne des Tors steht, muss weichen - auch ein Kahn oder eine Muehle.
  neu = { ...neu, teile: neu.teile.filter((t) => { const q = teilKasten(neu, t, teile); return !q || !ueberlappt([q.von, q.bis], spanne); }) };
  return { bau: gegnerNachziehen(neu) };
}

/** Was am Punkt (x, zeile) liegt, als Wort - fuer den Radiergummi und die Pruefung. */
export type Treffer = "pokal" | "ball" | "ding" | "fuchs" | "keiler" | "ziel" | "steg" | "plattform" | "wasser" | "teil";

/** RADIERGUMMI: nimmt das oberste Ding an dieser Stelle weg. Wasser wird wieder Boden. */
export function radieren(bau: Bau, x: number, zeile: number, teile: Teile): { bau: Bau; was: Treffer } | { hinweis: string } {
  const breite = (n: string) => (teile[n]?.breite ?? KACHEL) / KACHEL;
  const hoehe = (n: string) => (teile[n]?.hoehe ?? KACHEL) / KACHEL;
  const unten = (xx: number) => bodenZeile(bau, xx) ?? BODEN;
  const weg = (was: Treffer, neu: Partial<Bau>): { bau: Bau; was: Treffer } => ({ bau: gegnerNachziehen({ ...bau, ...neu }), was });
  let i = bau.pokale.findIndex(([px, pz]) => x >= px - 0.3 && x <= px + 1.5 && zeile >= pz - 2.2 && zeile <= pz + 0.4);
  if (i >= 0) return weg("pokal", { pokale: bau.pokale.filter((_, j) => j !== i) });
  i = bau.baelle.findIndex(([bx]) => x >= bx - 0.4 && x <= bx + 1.1);
  if (i >= 0) return weg("ball", { baelle: bau.baelle.filter((_, j) => j !== i) });
  i = bau.fuechse.findIndex(([gx]) => Math.abs(gx - x) < 1);
  if (i >= 0) return weg("fuchs", { fuechse: bau.fuechse.filter((_, j) => j !== i) });
  i = bau.keiler.findIndex(([gx]) => Math.abs(gx - x) < 1.2);
  if (i >= 0) return weg("keiler", { keiler: bau.keiler.filter((_, j) => j !== i) });
  i = bau.dinge.findIndex(([dx, n]) => x >= dx && x <= dx + breite(n) && zeile >= unten(dx + breite(n) / 2) - hoehe(n) - 1.5);
  if (i >= 0) return weg("ding", { dinge: bau.dinge.filter((_, j) => j !== i) });
  // Die weiteren Bausteine: der zuletzt gesetzte zuerst, denn er liegt oben.
  i = teilBei(bau, x, zeile, teile);
  if (i >= 0) return weg("teil", { teile: bau.teile.filter((_, j) => j !== i) });
  const z = zielSpanne(bau, teile);
  if (z && x >= z[0] && x <= z[1] && zeile < BODEN) return weg("ziel", { ziel: null });
  i = bau.stege.findIndex(([v, b, sz]) => x >= v && x <= b && zeile >= sz - 2 && zeile <= sz + 1.5);
  if (i >= 0) return weg("steg", { stege: bau.stege.filter((_, j) => j !== i) });
  i = bau.huegel.findIndex(([v, b, hz]) => x >= v && x <= b && zeile >= hz - 1.5);
  if (i >= 0) {
    const h = bau.huegel[i]!;
    let neu: Bau = { ...bau, huegel: bau.huegel.filter((_, j) => j !== i) };
    // Was oben auf der Plattform stand, steht nach ihr in der Luft: mit weg.
    neu = abraeumen(neu, h[0], h[1], teile);
    return { bau: gegnerNachziehen(neu), was: "plattform" };
  }
  i = bau.wasser.findIndex(([v, b]) => x > v && x < b);
  if (i >= 0) return weg("wasser", { wasser: bau.wasser.filter((_, j) => j !== i) });
  return { hinweis: "Hier ist nichts zum Wegradieren." };
}

// --- Was der Levelmaker dazurechnet ----------------------------------------------------

/** Pokalgrenzen aus Baellen, Gegnern und Pokalen: Gold geht nur mit Baellen, das Tor will ein Viertel. */
export function grenzenAus(baelle: number, fuechse: number, keiler: number, pokale: readonly Pokalart[], zettel = 0):
  { bronze: number; silber: number; gold: number; torBaelle: number } {
  const ohneBaelle = fuechse * FUCHS_WERT + keiler * (KEILER_WERT + KEILER_ANSTOSS)
    + pokale.reduce((n, p) => n + FUND_WERT[p], 0);
  const gold = ohneBaelle + Math.ceil(baelle * 0.8);
  // Mit Einkaufszettel will das Tor den Zettel statt der Baelle (ADR 0039, wie im Dorf).
  return { bronze: Math.floor(gold / 3), silber: Math.floor((gold * 2) / 3), gold, torBaelle: zettel ? 0 : Math.max(1, Math.floor(baelle / 4)) };
}

/**
 * DIE RETTUNGSFAHNEN, automatisch: am Start, gleich hinter jedem Graben, und wo eine
 * Strecke laenger als RETTUNG_ABSTAND ohne Fahne ist. Jede steht, wo sie wirklich
 * steht (auflage.ts) - sonst rutscht sie ein Stueck nach rechts oder entfaellt.
 */
export function rettungAus(bau: Bau, teile: Teile, alle?: readonly Flaeche[], level?: Level): number[] {
  const L = level ?? bauZuLevel(bau, teile, [2]);
  const flaechen = alle ?? levelPlatzieren(L, teile).flaechen;
  const fahne = teile["eckfahne-aus"];
  const ende = (bau.ziel ?? bau.groesse - 12) - 2;
  // Auf der Fahrbahn steht keine Fahne (levelRegeln): Strasse, Kugelbahn, Autoscooter.
  const fahrbahn = [...(L.QUERUNGEN ?? []).map((q) => [q.x - 0.5, q.x + STRASSE_BREIT + 0.5] as const),
    ...(L.KUGELN ?? []).map((e) => [Math.min(e.von, e.bis) - 0.5, Math.max(e.von, e.bis) + 0.5] as const),
    ...(L.SCOOTER ?? []).map((e) => [e.von - 0.5, e.bis + 3] as const)];
  const steht = (x: number): boolean => {
    if (!fahne || istWasser(bau, x) || x >= ende || fahrbahn.some(([a, b]) => x + 0.5 > a && x < b)) return false;
    const mast = ((fahne.fussVon ?? 0) + (fahne.fussBis ?? fahne.breite)) / 2 / KACHEL;
    return auflage(auflageTeil("eckfahne-aus", fahne), x - mast, flaechen).ok;
  };
  const wunsch: number[] = [];
  let letzte = 2;
  const nachGraben = bau.wasser.map(([, b]) => b + 1.5);
  for (const g of [...nachGraben, ende]) {
    while (g - letzte > RETTUNG_ABSTAND + 5) { letzte += RETTUNG_ABSTAND; wunsch.push(letzte); }
    if (g < ende) { wunsch.push(g); letzte = g; }
  }
  const aus = [2];
  for (const w of wunsch) {
    for (const d of [0, 0.5, 1, 1.5, 2, 2.5, 3, -0.5, -1]) {
      const x = runden(w + d, 0.5);
      if (x <= aus[aus.length - 1]! + 3) continue;
      if (steht(x)) { aus.push(x); break; }
    }
  }
  return aus;
}

/** Die Tabellen, die die Grundbausteine fuellen und an die Teile ihre Eintraege anhaengen. */
const GRUND_LISTEN = ["DINGE", "BAELLE", "POKALE", "FUECHSE", "KEILER", "EINWEG", "KLAPPEN", "KAEHNE", "NIEDRIG", "SCHMUCK"] as const;
/** Was der Levelmaker selbst rechnet und darum nie aus Teilen kommt. */
const GERECHNET = new Set(["LEVEL_BREITE", "BODEN_ZEILE", "OBEN", "LEVELTYP", "GELAENDE", "KANAL", "RETTUNG", "STADION", "GRENZEN"]);

/**
 * DIE TABELLEN AUS GRUNDBAUSTEINEN UND TEILEN, ohne Gelaende und ohne Gerechnetes. Erst die
 * Grundbausteine, dann jeder Teil in seiner Reihenfolge - so haben Verweise (Pokal Nummer 3,
 * Muehle Nummer 0) immer dieselbe Zahl.
 */
export function bauTabellen(bau: Bau): Record<string, unknown> {
  const zeile = (x: number) => bodenZeile(bau, x) ?? BODEN;
  const gegner = (l: Bau["fuechse"]) => l.map(([x, v, b]) => [x, zeile(x), v, b] as [number, number, number, number]);
  const aus: Record<string, unknown> = {
    DINGE: bau.dinge.map(([x, n]) => [x, n] as [number, string]),
    BAELLE: bau.baelle.map(([x, w]) => (w ? [x, w] : [x]) as [number, Wahl?]),
    POKALE: bau.pokale.map(([x, z, a]) => [x, z, a] as [number, number, Pokalart]),
    FUECHSE: gegner(bau.fuechse), KEILER: gegner(bau.keiler),
    EINWEG: bau.stege.map(([v, b, z]) => [v, b, z, STEG_ART] as [number, number, number, string]),
    KLAPPEN: [], KAEHNE: [], NIEDRIG: [], SCHMUCK: [],
  };
  const u: Umgebung = { nr: (t) => Array.isArray(aus[t]) ? (aus[t] as unknown[]).length : 0, boden: BODEN };
  for (const t of bau.teile) for (const [tab, w] of Object.entries(teilEintraege(t, u))) {
    if (GERECHNET.has(tab)) continue;
    if (EINZELWERT.has(tab)) { aus[tab] = w; continue; }
    if (!Array.isArray(aus[tab])) aus[tab] = [];
    (aus[tab] as unknown[]).push(...(w as unknown[]));
  }
  return aus;
}

/** Das Level, wie die Szene es spielt. `rettung` nur fuer die Rechnung der Fahnen selbst. */
export function bauZuLevel(bau: Bau, teile: Teile, rettung?: readonly number[]): Level {
  const gelaende: Array<[number, number, number]> = [
    ...landSpannen(bau).map(([v, b]) => [v, b, BODEN] as [number, number, number]),
    ...bau.huegel.map(([v, b, z]) => [v, b, z] as [number, number, number]),
  ];
  const tab = bauTabellen(bau);
  const anzahl = (t: string) => Array.isArray(tab[t]) ? (tab[t] as unknown[]).length : 0;
  const level: Record<string, unknown> = {
    LEVEL_BREITE: bau.groesse, BODEN_ZEILE: BODEN, OBEN, LEVELTYP: bau.typ,
    GELAENDE: gelaende, KANAL: bau.wasser.map(([v, b]) => [v, b] as [number, number]),
    ...tab,
    RETTUNG: [...(rettung ?? [2])],
    STADION: { x: bau.ziel ?? zielHoechstens(bau.groesse, teile) },
    GRENZEN: grenzenAus(anzahl("BAELLE"), anzahl("FUECHSE"), anzahl("KEILER"),
      (tab["POKALE"] as Array<[number, number, Pokalart]>).map((p) => p[2]), anzahl("ZETTEL")),
  };
  // Leere Tabellen, die nur Teile fuellen, gibt es im Level nicht: wie in den eingebauten Leveln.
  for (const t of Object.keys(level))
    if (!GRUND_LISTEN.includes(t as typeof GRUND_LISTEN[number]) && Array.isArray(level[t]) && !(level[t] as unknown[]).length
      && !["KANAL", "RETTUNG", "GELAENDE"].includes(t)) delete level[t];
  const fertig = (l: Record<string, unknown>): Level => {
    if (!bau.fest && !bau.fehlt) return l as unknown as Level;
    const aus = { ...l, ...bau.fest };
    for (const t of bau.fehlt ?? []) delete aus[t];
    return aus as unknown as Level;
  };
  if (rettung) return fertig(level);
  // Die Fahnen haengen am fertigen Boden: erst ohne sie platzieren, dann setzen.
  const ohne = fertig(level);
  return fertig({ ...level, RETTUNG: rettungAus(bau, teile, levelPlatzieren(ohne, teile).flaechen, ohne) });
}

/** Der Bauplan fuer Probieren, Entwurf und spaeter den Markt (ADR 0094). */
export function bauZuBauplan(bau: Bau, teile: Teile): Bauplan {
  return { art: BAUPLAN_ART, version: BAUPLAN_VERSION,
    kopf: bau.eingebaut ? { typ: bau.typ, kulisse: bau.kulisse, groesse: bau.groesse, eingebaut: bau.eingebaut }
      : { typ: bau.typ, kulisse: bau.kulisse, groesse: bau.groesse, name: [bau.name[0], bau.name[1]] },
    level: bauZuLevel(bau, teile) };
}

/** Wie viele Eintraege die Teile an eine Tabelle haengen. */
function teilAnzahl(bau: Pick<Bau, "teile">, tabelle: string): number {
  const leer = bauTabellen({ ...neuerBau("allein", "spetzerfehn", 250, [0, 0]), teile: bau.teile });
  const w = leer[tabelle];
  return Array.isArray(w) ? w.length : 0;
}

/**
 * Aus einem gelesenen Bauplan wieder ein Bau. Nur, was der Levelmaker selbst baut, kommt
 * zurueck; ein fremder Bauplan (eingebautes Level) gibt null. `teile` sind die Teile aus dem
 * Entwurf: Sie gelten nur, wenn sie genau die Tabellen ergeben, die im Bauplan stehen. Sonst
 * (alter Entwurf, oder einer, der nicht passt) wird jeder weitere Eintrag ein Teil fuer sich (ROH).
 */
export function bauAusBauplan(b: Bauplan, ziel: boolean, teile?: unknown): Bau | null {
  const L = b.level, k0 = b.kopf;
  if (!k0.name || !(GROESSEN as readonly number[]).includes(k0.groesse) || !(KULISSEN as readonly string[]).includes(k0.kulisse)) return null;
  if (L.BODEN_ZEILE !== BODEN || (L.EINWEG ?? []).some((e) => e[3] !== STEG_ART)) return null;
  const roh = L as unknown as Record<string, unknown>;
  const mitTeilen = (liste: readonly Teil[]): Bau | null => {
    const n = (t: string) => teilAnzahl({ teile: liste }, t);
    const vorn = <T>(t: string, l: readonly T[]): readonly T[] => l.slice(0, Math.max(0, l.length - n(t)));
    const bau: Bau = {
      typ: k0.typ, kulisse: k0.kulisse, groesse: k0.groesse as Groesse, name: [k0.name![0], k0.name![1]],
      wasser: vereinen(L.KANAL.map(([v, w]) => [v, w] as const)),
      huegel: L.GELAENDE.filter(([, , z]) => z < BODEN).map(([v, w, z]) => [v, w, z] as const),
      stege: vorn("EINWEG", L.EINWEG ?? []).map(([v, w, z]) => [v, w, z] as const),
      dinge: vorn("DINGE", L.DINGE).map(([x, n2]) => [x, n2] as const),
      baelle: vorn("BAELLE", L.BAELLE).map(([x, w]) => (w ? [x, w] as const : [x] as const)),
      pokale: vorn("POKALE", L.POKALE).map(([x, z, a]) => [x, z, a as Pokalart] as const),
      fuechse: vorn("FUECHSE", L.FUECHSE).map(([x, , v, w]) => [x, v, w] as const),
      keiler: vorn("KEILER", L.KEILER).map(([x, , v, w]) => [x, v, w] as const),
      ziel: ziel ? L.STADION.x : null, teile: liste,
    };
    // Passen die Teile? Jede Tabelle ausser dem Gerechneten muss genau so herauskommen.
    const tab = bauTabellen(bau);
    for (const t of new Set([...Object.keys(tab), ...Object.keys(roh)])) {
      if (GERECHNET.has(t)) continue;
      if (JSON.stringify(tab[t] ?? []) !== JSON.stringify(roh[t] ?? [])) return null;
    }
    return bau;
  };
  const gelesen = teileLesen(teile);
  if (gelesen) { try { const b2 = mitTeilen(gelesen); if (b2) return b2; } catch { /* passt nicht: wie ohne Teile */ } }
  return mitTeilen(rohTeile(roh, new Set(["DINGE", "BAELLE", "POKALE", "FUECHSE", "KEILER", "EINWEG"])));
}

/** Jeder Eintrag einer weiteren Tabelle als ROH-Teil, in der Reihenfolge des Levels. */
function rohTeile(L: Record<string, unknown>, ohne: ReadonlySet<string>): Teil[] {
  const aus: Teil[] = [];
  for (const [tabelle, w] of Object.entries(L)) {
    if (GERECHNET.has(tabelle) || ohne.has(tabelle) || tabelle === "AUSNAHMEN") continue;
    if (EINZELWERT.has(tabelle)) { if (w !== undefined) aus.push({ art: ROH, x: 0, stufe: 0, roh: { tabelle, eintrag: w } }); continue; }
    if (!Array.isArray(w)) continue;
    for (const e of w) aus.push({ art: ROH, x: rohX(e), stufe: 0, roh: { tabelle, eintrag: e } });
  }
  return aus;
}

/** Ein x fuer einen ROH-Eintrag: die erste Zahl darin (nur zum Sortieren und Anzeigen). */
function rohX(e: unknown): number {
  const zahl = JSON.stringify(e).match(/-?\d+(\.\d+)?/);
  return zahl ? Number(zahl[0]) : 0;
}

/** Hoechstens so viele Teile hat ein Bau. */
export const TEILE_HOECHSTENS = 400;

/**
 * Teile aus einem Entwurf, vorsichtig gelesen: nur Werkzeuge, die es gibt, endliche Zahlen in
 * Grenzen. Ob sie zum Bauplan passen, prueft danach bauAusBauplan. Was nicht passt: undefined.
 */
export function teileLesen(roh: unknown): Teil[] | undefined {
  if (!Array.isArray(roh) || roh.length > TEILE_HOECHSTENS) return undefined;
  const zahl = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
  const aus: Teil[] = [];
  for (const t of roh) {
    if (!t || typeof t !== "object" || Array.isArray(t)) return undefined;
    const o = t as Record<string, unknown>;
    if (Object.keys(o).some((s) => !["art", "x", "stufe", "bis", "name"].includes(s))) return undefined;
    if (typeof o["art"] !== "string" || !teilArt(o["art"]) || !zahl(o["x"], -20, 620) || !zahl(o["stufe"], 0, 20)
      || !Number.isInteger(o["stufe"])) return undefined;
    if (o["bis"] !== undefined && !zahl(o["bis"], -20, 620)) return undefined;
    if (o["name"] !== undefined && (typeof o["name"] !== "string" || !/^[a-z][a-z0-9-]{0,39}$/.test(o["name"]))) return undefined;
    aus.push({ art: o["art"], x: o["x"] as number, stufe: o["stufe"] as number,
      ...(o["bis"] !== undefined ? { bis: o["bis"] as number } : {}), ...(o["name"] !== undefined ? { name: o["name"] as string } : {}) });
  }
  return aus;
}

/**
 * EIN EINGEBAUTES LEVEL IM LEVELMAKER (nur Entwicklungsserver, Beweis "alles darstellbar"): Jeder
 * Eintrag wird ein ROH-Teil, das Gerechnete bleibt fest. Gespeichert kommt dasselbe Level heraus.
 */
export function bauAusEingebautem(b: Bauplan, teile: Teile): Bau {
  const L = b.level as unknown as Record<string, unknown>;
  const bau0: Bau = {
    typ: b.kopf.typ, kulisse: b.kopf.kulisse, groesse: b.kopf.groesse as Groesse, name: [0, 0],
    wasser: [], huegel: [], stege: [], dinge: [], baelle: [], pokale: [], fuechse: [], keiler: [],
    ziel: (b.level.STADION as { x: number }).x, teile: rohTeile(L, new Set()), eingebaut: b.kopf.eingebaut ?? "eingebaut",
  };
  const vorher = bauZuLevel(bau0, teile) as unknown as Record<string, unknown>;
  const fest: Record<string, unknown> = {};
  for (const [t, w] of Object.entries(L)) if (JSON.stringify(vorher[t]) !== JSON.stringify(w)) fest[t] = w;
  const fehlt = Object.keys(vorher).filter((t) => !(t in L));
  return { ...bau0, fest, fehlt };
}

// --- Die weiteren Bausteine (Teile) ------------------------------------------------------

/** Wo ein Teil im Level liegt, in Kacheln und Zeilen - fuer Radierer, erneutes Antippen und Rahmen. */
export function teilKasten(bau: Bau, t: Teil, teile: Teile): { von: number; bis: number; oben: number; unten: number } | null {
  const u: Umgebung = { nr: () => 0, boden: BODEN };
  const bilder = Object.entries(teilEintraege(t, u)).flatMap(([tab, w]) =>
    EINZELWERT.has(tab) ? bilderVon(tab, w, teile) : (w as unknown[]).flatMap((e) => bilderVon(tab, e, teile)));
  const q = bilderKasten(bilder, teile);
  void bau;
  return q ? { von: q.x0 / KACHEL, bis: q.x1 / KACHEL, oben: q.y0 / KACHEL, unten: q.y1 / KACHEL } : null;
}

/** Der oberste Teil an (x, zeile), oder -1. */
export function teilBei(bau: Bau, x: number, zeile: number, teile: Teile, art?: string): number {
  for (let i = bau.teile.length - 1; i >= 0; i--) {
    const t = bau.teile[i]!;
    if (art !== undefined && t.art !== art) continue;
    const q = teilKasten(bau, t, teile);
    if (q && x >= q.von - 0.3 && x <= q.bis + 0.3 && zeile >= q.oben - 0.5 && zeile <= q.unten + 0.5) return i;
  }
  return -1;
}

/** Graebt und schuettet auf, was ein Baustein an Gelaende mitbringt (Graben der Klappe, Ufer der Schleuse). */
function gelaendeAnlegen(bau: Bau, a: TeilArt, t: Teil, teile: Teile): Aenderung {
  let neu: Bau = bau;
  for (const [v, w] of a.gelaende?.wasser?.(t) ?? []) {
    // Wo schon Wasser ist, bleibt es; nur was fehlt, wird gegraben.
    if (neu.wasser.some(([p, q]) => p <= v && q >= w)) continue;
    const g = wasserZiehen(neu, v, w, teile);
    if ("hinweis" in g) return g;
    neu = g.bau;
  }
  for (const [v, w, z] of a.gelaende?.huegel?.(t) ?? []) {
    const g = huegelSetzen(neu, v, w, z, teile);
    if ("hinweis" in g) return g;
    neu = g.bau;
  }
  return { bau: neu };
}

/** Was ein Werkzeug ueber das Level wissen darf (logik/levelmaker-teile.ts). */
export function pruefUmgebung(bau: Bau): PruefUmgebung {
  return {
    groesse: bau.groesse, typ: bau.typ,
    nass: (x) => istWasser(bau, x),
    graben: (x) => bau.wasser.find(([v, b]) => x > v && x < b) ?? null,
    land: (von, bis) => von >= 0 && bis <= bau.groesse && !bau.wasser.some((w) => ueberlappt(w, [von, bis]))
      && !bau.huegel.some(([v, b]) => ueberlappt([v, b], [von, bis])),
  };
}

/**
 * EIN WEITERER BAUSTEIN (Teil): Tippen setzt ihn, noch einmal Tippen auf denselben nimmt die
 * naechste Stufe, Ziehen (bei Streifen) legt ihn von x bis `bis`. Was er an Gelaende braucht
 * (Graben, Ufer), legt er selbst an.
 */
export function teilSetzen(bau: Bau, artId: string, x: number, zeile: number, bis: number | null, teile: Teile, name?: string,
                           startStufe?: number): Aenderung {
  const a = teilArt(artId);
  if (!a) return { hinweis: "Diesen Baustein gibt es nicht." };
  if (a.zuzweit && bau.typ !== "zuzweit") return { hinweis: "Das geht nur in einem Level zu zweit." };
  const u = pruefUmgebung(bau);
  // Noch einmal auf denselben: die naechste Stufe (nur Tippen, nicht Ziehen).
  const hier = bis === null ? teilBei(bau, x, zeile, teile, artId) : -1;
  if (hier >= 0) {
    const alt = bau.teile[hier]!;
    // Mit Auswahl (Pflanze, Bau am Weg): Das Gewaehlte ersetzt, was dort steht.
    if (name !== undefined || startStufe !== undefined) {
      const neu = { ...alt, ...(name !== undefined ? { name } : {}), ...(startStufe !== undefined ? { stufe: startStufe } : {}) };
      if (neu.name === alt.name && neu.stufe === alt.stufe) return { hinweis: "Das steht hier schon." };
      if (a.pruefen?.(neu, u)) return { hinweis: a.pruefen(neu, u)! };
      return { bau: { ...bau, teile: bau.teile.map((t, j) => j === hier ? neu : t) } };
    }
    if (a.stufen.length < 2) return { hinweis: "Das gibt es nur so." };
    for (let i = 1; i < a.stufen.length; i++) {
      const stufe = (alt.stufe + i) % a.stufen.length;
      if (a.id === "zettel" && bau.teile.some((t, j) => j !== hier && t.art === "zettel" && t.stufe === stufe)) continue;
      const neu = { ...alt, stufe };
      // Braucht die neue Stufe mehr Wasser (weiter fahrender Kahn), graebt sie es dazu.
      const g = gelaendeAnlegen(bau, a, neu, teile);
      if ("hinweis" in g) continue;
      if (!a.pruefen?.(neu, pruefUmgebung(g.bau))) return { bau: { ...g.bau, teile: g.bau.teile.map((t, j) => j === hier ? neu : t) } };
    }
    return { hinweis: "Hier passt keine andere Größe." };
  }
  if (bau.teile.filter((t) => t.art === artId).length >= a.hoechstens) return { hinweis: "Mehr davon passen nicht ins Level." };
  if (bau.teile.length >= TEILE_HOECHSTENS) return { hinweis: "Mehr passt nicht ins Level." };
  const rast = (v: number) => Math.round(v / a.raster) * a.raster;
  let von = rast(x + (a.versatz ?? 0)), ende: number | undefined;
  if (a.gezogen) {
    const [p, q] = bis === null ? [rast(x - a.gezogen.standard / 2), rast(x + a.gezogen.standard / 2)] : [rast(Math.min(x, bis)), rast(Math.max(x, bis))];
    von = p; ende = Math.min(p + a.gezogen.max, Math.max(q, p + a.gezogen.min));
  }
  let stufe = Math.max(0, Math.min(Math.max(0, a.stufen.length - 1), startStufe ?? 0));
  if (a.id === "zettel") {
    stufe = [0, 1, 2].find((s) => !bau.teile.some((t) => t.art === "zettel" && t.stufe === s)) ?? 0;
  }
  const t: Teil = { art: artId, x: von, stufe, ...(ende !== undefined ? { bis: ende } : {}), ...(name ? { name } : {}) };
  // Gelaende, das der Baustein mitbringt: erst graben oder aufschuetten, dann pruefen.
  const g = gelaendeAnlegen(bau, a, t, teile);
  if ("hinweis" in g) return g;
  const neu = g.bau;
  const h = a.pruefen?.(t, pruefUmgebung(neu));
  if (h) return { hinweis: h };
  const q = teilKasten(neu, t, teile);
  if (q && q.von < START_FREI - 1) return { hinweis: "Hier startet der Wolf. Da bleibt Platz." };
  if (q && q.bis > neu.groesse + 0.5) return { hinweis: "Das passt nicht mehr ins Level." };
  const ziel = zielSpanne(neu, teile);
  if (q && ziel && ueberlappt([q.von, q.bis], ziel)) return { hinweis: "Vor dem Ziel ist dafür kein Platz." };
  // Ein Streifen derselben Art, den der neue ueberdeckt, geht.
  const teileNeu = a.gezogen ? neu.teile.filter((o) => o.art !== artId || !ueberlappt([o.x, o.bis ?? o.x], [t.x, t.bis ?? t.x])) : neu.teile;
  return { bau: { ...neu, teile: [...teileNeu, t] } };
}

/**
 * WO "AB HIER" BEGINNT (Nachtrag zu ADR 0094): an der ersten Rettungsfahne in der linken
 * Haelfte des Bildes; steht dort keine, an der letzten Fahne links davon. So steht die
 * Startfahne fast immer im Bild, und alles rechts von ihr, was man sieht, kommt im Lauf dran.
 * Am Anfang des Levels ist das der Start. "Von vorn" fragt nicht, es ist immer Fahne 0.
 * `links` und `mitte` in Kacheln; `rettung` aufsteigend, wie bauZuLevel sie legt.
 */
export function abHierFahne(rettung: readonly number[], links: number, mitte: number): number {
  let ab = 0;
  for (const [i, x] of rettung.entries()) {
    if (x > mitte) break;
    ab = i;
    if (x >= links) break;
  }
  return ab;
}

// --- Die Sprunganzeige ------------------------------------------------------------------

export type SprungText = "Sprung passt" | "Zu weit" | "Zu hoch";

/** Eine Marke an einer Kante, die nur mit einem Sprung zu erreichen ist (Kacheln und Zeilen). */
export interface Sprungmarke {
  readonly ok: boolean;
  readonly text: SprungText;
  /** Wo der Sprung beginnt (Kante der Flaeche davor) und wo er ankommt. */
  readonly von: { readonly x: number; readonly zeile: number };
  readonly nach: { readonly x: number; readonly zeile: number };
}

/**
 * SPRUNG PASST, ZU WEIT, ZU HOCH - je Flaeche, auf die man nicht einfach laeuft.
 * Gerechnet mit denselben Standflaechen und derselben Sprung-Tabelle wie die Regel
 * "Kommt man hin?" (bauregeln.ts). Kleine Stufen (eine Kiste, eine Kante bis gut eine
 * Kachel) bekommen keine gruene Marke, sonst stuende an jeder Kiste eine.
 *
 * Mit dem Level zaehlt auch, was faehrt (Kahn, Wagen, Lore ...), als Absprung - wie in der Regel.
 * Eine Marke bekommt nur, was fest steht: Wann der Kahn wo ist, zeigt der Weg, den der Levelmaker malt.
 */
export function sprungmarken(alle: readonly Flaeche[], L?: Level, teile?: Teile): Sprungmarke[] {
  const mit = standflaechen(alle, L, teile).sort((a, b) => a.von - b.von);
  const f = mit.filter((s) => !s.faehrt);
  const gleich = 2 / KACHEL, hoehe = tabellenHoehe(true), klein = 1.3;
  const aus: Sprungmarke[] = [];
  const luecke = (a: Stand, b: Stand) => Math.max(b.von - a.bis, a.von - b.bis) / KACHEL;
  const dy = (a: Stand, b: Stand) => (a.oben - b.oben) / KACHEL;
  const startX = k(START);
  for (const b of f) {
    if (b.von <= startX && startX <= b.bis && b.oben >= k(BODEN) - 2) continue;
    const andere = mit.filter((a) => a !== b);
    // Laeuft man einfach hin (oder faellt hinunter), braucht es keine Marke.
    const laufen = andere.some((a) => {
      const l = luecke(a, b), d = dy(a, b);
      // Nur von links: Wer von rechts herunterfaellt, kommt rueckwaerts an - so baut keiner ein Level.
      if (l >= 0 && l <= 0.06 && d <= gleich && a.bis <= b.von + 3) return true;
      // a liegt ueber b und b steht seitlich vor: hinunterfallen.
      return l < 0 && d < -gleich && a.von < b.von && b.bis > a.bis + 1;
    });
    if (laufen) continue;
    // Von links oder von unten kommt man normalerweise; nur wenn es dort nichts gibt, von rechts.
    const links = andere.filter((a) => a.bis <= b.von + 2 || (luecke(a, b) < 0 && dy(a, b) > gleich));
    const kandidaten = links.length ? links : andere;
    if (!kandidaten.length) continue;
    // Geht es von links nicht, aber von rechts (Dachluke im Dorf, vom hoeheren Regal dahinter), passt es auch.
    const vonLinks = kandidaten.filter((a) => sprungMoeglich(a, b));
    const gut = vonLinks.length ? vonLinks : andere.filter((a) => sprungMoeglich(a, b));
    const naechste = (l: readonly Stand[]) => [...l].sort((p, q) => Math.max(0, luecke(p, b)) - Math.max(0, luecke(q, b))
      || Math.abs(dy(p, b)) - Math.abs(dy(q, b)))[0]!;
    // Rot nur fuer das, was ein Kind als Weg baut: Boden und Plattform, Steg, Dinge. Dach, Galerie, Deck
    // und fester Steg gehoeren zu einem Baustein (Muehle, Hof, Kutter, Durchgang); ob man dort hinaufkommt,
    // zaehlt nur, wenn dort etwas liegt - das sagt die Regel "Kommt man hin?" am Ball.
    if (!gut.length && !b.weg) continue;
    const a = naechste(gut.length ? gut : kandidaten);
    const l = Math.max(0, luecke(a, b)), d = dy(a, b);
    if (gut.length && l < 1 && d <= klein) continue;
    const vonX = a.bis <= b.von ? a.bis : a.von >= b.bis ? a.von : b.von;
    const nachX = a.bis <= b.von ? b.von : a.von >= b.bis ? b.bis : b.von;
    aus.push({ ok: gut.length > 0, text: gut.length ? "Sprung passt" : d > hoehe ? "Zu hoch" : "Zu weit",
      von: { x: vonX / KACHEL, zeile: a.oben / KACHEL }, nach: { x: nachX / KACHEL, zeile: b.oben / KACHEL } });
  }
  return aus;
}

// --- Was das Kind von den Regeln liest ------------------------------------------------------

export interface KinderBefund {
  readonly text: string;
  /** Wo im Level (Kacheln): Dorthin springt die Ansicht beim Antippen. */
  readonly x?: number;
  /** rot: so geht es nicht; sonst ein Hinweis. */
  readonly rot: boolean;
}

/** Befunde, die erst etwas sagen, wenn das Ziel steht - vorher steht das Tor nur als Platzhalter am Ende. */
const MIT_ZIEL = ["Das Stadiontor bei", "Nichts zu holen liegt hinter dem Tor", "Das Stadion (", "Genug Baelle fuers Tor", "HINWEIS Ball bei"];
/** Befunde ueber die Pokalgrenzen: Mit weniger als MINDEST_BAELLE Baellen reicht der Satz "Leg noch mehr Bälle hin". */
const MIT_BAELLEN = ["Schwellen steigen", "Gold geht nicht ohne", "Gold ist erreichbar", "Genug Baelle fuers Tor", "Das Tor verlangt"];

/**
 * DIE REGELN FUER KINDER: nur, was nicht passt, jeder Satz einmal, das Wichtigste zuerst.
 * Die Grenzen rechnet der Levelmaker selbst aus; was dort rot wird, liegt an zu wenig
 * Baellen - das sagt ein Satz statt drei.
 */
export function kinderBefunde(befunde: readonly Regelbefund[], bau: Bau): KinderBefund[] {
  const offen = befunde.filter((b) => !b.ok && b.stufe !== "nebenbei")
    .filter((b) => bau.ziel !== null || !MIT_ZIEL.some((t) => b.text.startsWith(t)))
    .filter((b) => bau.baelle.length >= MINDEST_BAELLE || !MIT_BAELLEN.some((t) => b.text.startsWith(t)));
  const aus: KinderBefund[] = bau.ziel === null ? [{ text: "Stell das Ziel auf.", rot: true }] : [];
  for (const b of [...offen.filter((o) => o.stufe === "regel"), ...offen.filter((o) => o.stufe !== "regel")]) {
    const text = b.kind ?? "Hier stimmt etwas nicht.";
    if (aus.some((a) => a.text === text)) continue;
    aus.push({ text, rot: b.stufe === "regel", ...(b.x !== undefined ? { x: b.x } : {}) });
  }
  return aus;
}

/**
 * DIE ROTEN SPRUENGE ALS SATZ: Das Schild am Bogen sagt "Zu weit" oder "Zu hoch", die
 * Anzeige oben sagt dazu, was hilft. Sie stehen vor den Regeln, denn sie zeigen auf
 * eine Stelle, die das Kind gerade sieht.
 */
export function sprungBefunde(marken: readonly Sprungmarke[]): KinderBefund[] {
  return marken.filter((m) => !m.ok).map((m) => ({
    text: m.text === "Zu weit" ? "Der Sprung ist zu weit. Mach die Lücke kleiner." : "Da kommt keiner hoch. Bau eine Stufe davor.",
    x: m.von.x, rot: true,
  }));
}
