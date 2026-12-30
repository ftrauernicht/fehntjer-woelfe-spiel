/**
 * MATHEAUFGABEN AUS REGELN - ohne Phaser, mit Startwert wiederholbar (ADR 0087).
 *
 * Grundlage ist das Kerncurriculum Mathematik fuer die Grundschule in
 * Niedersachsen (Quellen im ADR):
 *
 *   Vorschule  Baelle zaehlen, Woelfe vergleichen, einer mehr (alles mit Bild)
 *   Klasse 1   Zahlenraum bis 20, mit und ohne Zehneruebergang, Ergaenzen, Verdoppeln
 *   Klasse 2   bis 100, Einmaleins und Teilen als Umkehraufgabe, Euro
 *   Klasse 3   bis 1000, Zehnereinmaleins, Euro und Cent, Uhrzeit, Zeitspannen
 *   Klasse 4   bis 1 Million, Stellenwerte, schriftlich mal, Teilen in Schritten,
 *              Laengen und Gewichte
 *   Klasse 5-6 nicht mehr Grundschule: groessere Faktoren, Bruchteile, Kommazahlen
 *              bei Geld und Laengen - eine Naeherung, kein Lehrplan (ADR 0087)
 *
 * DIE FALSCHEN ANTWORTEN SIND TYPISCHE FEHLER: um eins verzaehlt, den Zehner
 * vergessen, Zehner und Einer vertauscht, plus statt minus gerechnet, die
 * kleinere Ziffer von der groesseren abgezogen, beim Uhrzeitlesen die Stunde
 * verrutscht. So reicht Raten nicht, und wer sich verrechnet, findet sein
 * Ergebnis meist unter den dreien - und lernt beim "So geht's", wo es hakt.
 *
 * Jede Aufgabe hat genau drei Antworten, genau eine stimmt, keine steht
 * doppelt, keine ist negativ oder groesser als der Zahlenraum der Aufgabe.
 * werkzeug/quiz-pruefen.mjs erzeugt Tausende je Klasse und rechnet nach.
 */
import { euroText, ganzZwischen, mischen, uhrText, zahlText, type Bild, type Frage, type Stufe } from "./quiz-frage.ts";

type Z = () => number;

/** Groesster Wert einer reinen Rechnung je Klasse (ohne Einheit). Die Pruefung haelt sich daran. */
export const ZAHLENRAUM: Readonly<Record<Stufe, number>> = { 0: 10, 1: 20, 2: 100, 3: 1000, 4: 1_000_000, 5: 10_000_000 };

/** Was eine Aufgabenart liefert, bevor die Antworten gemischt werden. */
interface Roh {
  /** Macht die ID eindeutig, meist die Rechnung selbst. */
  readonly kennung: string;
  readonly frage: string;
  /** Nur bei Rechnungen: so, wie die Pruefung sie nachrechnet ("47 + 38", "848 : 4"). */
  readonly term?: string;
  readonly wert: number;
  /** Typische Fehler, die wahrscheinlichsten zuerst. Was nicht passt, faellt weg. */
  readonly fehler: readonly number[];
  readonly text?: (n: number) => string;
  readonly erklaerung: string;
  readonly bild?: Bild;
  readonly hoechstens: number;
  readonly mindestens?: number;
  /** Feste Woerter statt Zahlen ("Links", "Rechts", "Gleich viele"); `wert` ist dann ihr Index. */
  readonly woerter?: readonly string[];
  /** Einheit der Werte, wenn es keine reinen Zahlen sind (Cent, Minuten ...). */
  readonly einheit?: string;
}
type Art = (z: Z) => Roh;

const g = ganzZwischen;
type Zahl = number | string;
const plusT = (a: Zahl, b: Zahl) => `${a} + ${b}`;
const minusT = (a: Zahl, b: Zahl) => `${a} − ${b}`;
const malT = (a: Zahl, b: Zahl) => `${a} · ${b}`;
const durchT = (a: Zahl, b: Zahl) => `${a} : ${b}`;
/** Zehner und Einer vertauscht: 63 -> 36. Nur bei zweistelligen Zahlen mit zwei verschiedenen Ziffern. */
const vertauscht = (n: number): number | null => (n >= 10 && n <= 99 && n % 10 !== Math.floor(n / 10) && n % 10 !== 0
  ? (n % 10) * 10 + Math.floor(n / 10) : null);
const zahlen = (...n: Array<number | null>): number[] => n.filter((x): x is number => x !== null);
/** Die kleinere Einerziffer von der groesseren abgezogen: 14 - 6 -> 12. */
const kleinerVonGroesser = (a: number, b: number): number =>
  (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + Math.abs((a % 10) - (b % 10));
/** Fuenf Minuten, Viertel oder halb, wie man es sagt. Nur volle Viertel, sonst null. */
function gesprochen(stunde: number, minute: number): string | null {
  const naechste = stunde % 12 + 1;
  return minute === 0 ? `${stunde} Uhr` : minute === 15 ? `Viertel nach ${stunde}` : minute === 30 ? `halb ${naechste}`
    : minute === 45 ? `Viertel vor ${naechste}` : null;
}

// --- VORSCHULE -----------------------------------------------------------------

const VORSCHULE: Readonly<Record<string, Art>> = {
  zaehlen: (z) => {
    const n = g(1, 10, z);
    return { kennung: `zaehlen-${n}`, frage: "Wie viele Bälle sind das?", wert: n, fehler: [n + 1, n - 1, n + 2, n - 2],
             erklaerung: `Zähl jeden Ball einmal. Es sind ${n}.`, bild: { art: "baelle", anzahl: n }, hoechstens: 10, mindestens: 1 };
  },
  vergleichen: (z) => {
    const l = g(1, 6, z), r = z() < 0.25 ? l : g(1, 6, z);
    const wert = l > r ? 0 : r > l ? 1 : 2;
    return { kennung: `vergleichen-${l}-${r}`, frage: "Wo sind mehr Wölfe?", wert, fehler: [0, 1, 2], hoechstens: 2,
             woerter: ["Links", "Rechts", "Gleich viele"], bild: { art: "vergleich", links: l, rechts: r },
             erklaerung: wert === 2 ? `Auf beiden Seiten sind es ${l}. Das sind gleich viele.`
               : `Links sind es ${l}, rechts ${r}. ${wert === 0 ? "Links" : "Rechts"} sind mehr.` };
  },
  einsMehr: (z) => {
    const n = g(1, 8, z);
    return { kennung: `einsmehr-${n}`, frage: "Ein Ball kommt dazu. Wie viele sind es dann?", term: plusT(n, 1), wert: n + 1,
             fehler: [n, n + 2, n - 1], erklaerung: `${n} und noch einer sind ${n + 1}.`, bild: { art: "baelle", anzahl: n },
             hoechstens: 10, mindestens: 1 };
  },
};

// --- KLASSE 1: BIS 20 -------------------------------------------------------------

const KLASSE1: Readonly<Record<string, Art>> = {
  plus: (z) => {
    const ueber = z() < 0.5;
    const a = ueber ? g(2, 9, z) : g(1, 15, z);
    // Ohne Uebergang bleiben die Einer unter 10: 12 + 5, 3 + 4.
    const b = ueber ? g(11 - a, 9, z) : g(1, Math.max(1, 9 - (a % 10)), z);
    const s = a + b;
    const zuZehn = 10 - a;
    return { kennung: plusT(a, b), frage: `${plusT(a, b)} = ?`, term: plusT(a, b), wert: s, fehler: [s - 1, s + 1, s - 10, s + 2],
             erklaerung: ueber && a < 10 && s > 10 ? `Erst bis 10: ${a} + ${zuZehn} = 10. Dann noch ${b - zuZehn} dazu. Das sind ${s}.`
               : `${plusT(a, b)} = ${s}.`, hoechstens: 20 };
  },
  minus: (z) => {
    const ueber = z() < 0.5;
    const a = ueber ? g(11, 18, z) : g(3, 20, z);
    const b = ueber ? g(a - 9, 9, z) : g(1, a % 10 === 0 ? Math.min(9, a) : Math.max(1, a % 10), z);
    const d = a - b;
    const bisZehn = a - 10;
    return { kennung: minusT(a, b), frage: `${minusT(a, b)} = ?`, term: minusT(a, b), wert: d,
             fehler: [d + 1, d - 1, kleinerVonGroesser(a, b), a + b, d + 2],
             erklaerung: ueber && b > bisZehn && bisZehn > 0
               ? `Erst bis 10: ${minusT(a, bisZehn)} = 10. Dann noch ${b - bisZehn} weg. Das sind ${d}.`
               : `${minusT(a, b)} = ${d}.`, hoechstens: 20 };
  },
  ergaenzen: (z) => {
    const ziel = z() < 0.6 ? 10 : 20;
    const a = ziel === 10 ? g(1, 9, z) : g(11, 19, z);
    const w = ziel - a;
    return { kennung: `ergaenzen-${a}-${ziel}`, frage: `Wie viel fehlt bis ${ziel}?\n${a} + ? = ${ziel}`, term: minusT(ziel, a), wert: w,
             fehler: [w + 1, w - 1, w + 2, ziel === 20 ? w + 10 : w - 2], erklaerung: `${plusT(a, w)} = ${ziel}. Es fehlen ${w}.`,
             hoechstens: 20, mindestens: 1 };
  },
  zwanzigerfeld: (z) => {
    const n = g(11, 20, z);
    return { kennung: `feld-${n}`, frage: "Wie viele Bälle sind das?", wert: n, fehler: [n - 10, n + 1, n - 1, n - 2],
             erklaerung: n === 20 ? "Zwei volle Reihen mit je 10. Das sind 20."
               : `Eine volle Reihe sind 10. Dazu kommen noch ${n - 10}. Das sind ${n}.`,
             bild: { art: "baelle", anzahl: n }, hoechstens: 20, mindestens: 1 };
  },
  bildplus: (z) => {
    const a = g(2, 9, z), b = g(2, 9, z), s = a + b;
    return { kennung: `bildplus-${a}-${b}`, frage: "Wie viele Bälle sind es zusammen?", term: plusT(a, b), wert: s,
             fehler: [s - 1, s + 1, s - 10, s + 2], erklaerung: `${a} und ${b} sind zusammen ${s}.`,
             bild: { art: "plus", links: a, rechts: b }, hoechstens: 20 };
  },
  verdoppeln: (z) => {
    const a = g(2, 10, z), w = 2 * a;
    return { kennung: `doppelt-${a}`, frage: `Verdopple ${a}.`, term: plusT(a, a), wert: w, fehler: [w + 1, w - 1, a + 1, w + 2],
             erklaerung: `Verdoppeln heißt ${plusT(a, a)}. Das sind ${w}.`, hoechstens: 20 };
  },
};

// --- KLASSE 2: BIS 100, EINMALEINS, EURO ------------------------------------------------

function plusBis100(a: number, b: number, frage: string, text?: (n: number) => string): Omit<Roh, "kennung"> {
  const s = a + b, zehner = Math.floor(b / 10) * 10, einer = b % 10;
  const uebertrag = (a % 10) + einer >= 10;
  return { frage, term: plusT(a, b), wert: s,
           fehler: zahlen(uebertrag ? s - 10 : s + 10, s - 1, s + 1, vertauscht(s), s - 10),
           erklaerung: zehner && einer ? `Erst die Zehner: ${plusT(a, zehner)} = ${a + zehner}. Dann die Einer: ${plusT(a + zehner, einer)} = ${s}.`
             : `${plusT(a, b)} = ${s}.`,
           hoechstens: 100, ...(text ? { text } : {}) };
}

const KLASSE2: Readonly<Record<string, Art>> = {
  plus: (z) => {
    const a = g(11, 85, z), b = g(5, Math.min(89, 100 - a), z);
    return { kennung: plusT(a, b), ...plusBis100(a, b, `${plusT(a, b)} = ?`) };
  },
  minus: (z) => {
    const a = g(21, 100, z), b = g(5, a - 3, z), d = a - b;
    const zehner = Math.floor(b / 10) * 10, einer = b % 10;
    return { kennung: minusT(a, b), frage: `${minusT(a, b)} = ?`, term: minusT(a, b), wert: d,
             fehler: zahlen(kleinerVonGroesser(a, b), d + 10, d - 1, d + 1, vertauscht(d), d - 10),
             erklaerung: zehner && einer ? `Erst die Zehner: ${minusT(a, zehner)} = ${a - zehner}. Dann die Einer: ${minusT(a - zehner, einer)} = ${d}.`
               : `${minusT(a, b)} = ${d}.`, hoechstens: 100 };
  },
  einmaleins: (z) => {
    const a = g(2, 10, z), b = g(1, 10, z), p = a * b;
    return { kennung: malT(a, b), frage: `${malT(a, b)} = ?`, term: malT(a, b), wert: p,
             fehler: [a * (b + 1), a * (b - 1), (a + 1) * b, p + 1, a + b, p - 1],
             erklaerung: b > 1 ? `${malT(a, b)} = ${p}. Tipp: ${malT(a, b - 1)} = ${a * (b - 1)}, dann noch ${a} dazu.` : `${malT(a, 1)} = ${a}.`,
             hoechstens: 100 };
  },
  geteilt: (z) => {
    const a = g(2, 10, z), b = g(1, 10, z), p = a * b;
    return { kennung: durchT(p, a), frage: `${durchT(p, a)} = ?`, term: durchT(p, a), wert: b,
             fehler: [b + 1, b - 1, a, b + 2], erklaerung: `${durchT(p, a)} = ${b}, denn ${malT(a, b)} = ${p}.`, hoechstens: 100, mindestens: 1 };
  },
  doppeltHalb: (z) => {
    if (z() < 0.5) {
      const a = g(11, 50, z), w = 2 * a;
      return { kennung: `doppelt-${a}`, frage: `Verdopple ${a}.`, term: plusT(a, a), wert: w, fehler: [w - 10, w + 1, w - 1, w + 10],
               erklaerung: `${plusT(a, a)} = ${w}.`, hoechstens: 100 };
    }
    const a = 2 * g(10, 50, z), h = a / 2;
    return { kennung: `halb-${a}`, frage: `Was ist die Hälfte von ${a}?`, term: durchT(a, 2), wert: h, fehler: [h + 5, h - 1, h + 1, h + 10],
             erklaerung: `Die Hälfte von ${a} ist ${h}, denn ${plusT(h, h)} = ${a}.`, hoechstens: 100 };
  },
  euro: (z) => {
    const a = g(5, 60, z), b = g(5, Math.min(60, 100 - a), z);
    const roh = plusBis100(a, b, `Ein Ball kostet ${a} €.\nEine Mütze kostet ${b} €.\nWie viel kostet beides?`, (n) => `${n}\u00a0€`);
    return { kennung: `euro-${a}-${b}`, ...roh, erklaerung: `${roh.erklaerung} Beides kostet ${a + b}\u00a0€.`, einheit: "euro" };
  },
};

// --- KLASSE 3: BIS 1000, GELD, UHRZEIT -----------------------------------------------------

const KLASSE3: Readonly<Record<string, Art>> = {
  plus: (z) => {
    const a = g(100, 880, z), b = g(11, Math.min(899, 1000 - a), z), s = a + b;
    const uebertragZehner = (a % 10) + (b % 10) >= 10, uebertragHundert = Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 >= 10;
    const h = Math.floor(b / 100) * 100, rest = b - h;
    return { kennung: plusT(a, b), frage: `${plusT(a, b)} = ?`, term: plusT(a, b), wert: s,
             fehler: [uebertragZehner ? s - 10 : s + 10, uebertragHundert ? s - 100 : s + 100, s - 1, s + 1, s + 10],
             erklaerung: h && rest ? `Erst die Hunderter: ${plusT(a, h)} = ${a + h}. Dann der Rest: ${plusT(a + h, rest)} = ${s}.`
               : `${plusT(a, b)} = ${s}.`, hoechstens: 1000 };
  },
  minus: (z) => {
    const a = g(120, 1000, z), b = g(11, a - 20, z), d = a - b;
    const h = Math.floor(b / 100) * 100, rest = b - h;
    return { kennung: minusT(a, b), frage: `${minusT(a, b)} = ?`, term: minusT(a, b), wert: d,
             fehler: [kleinerVonGroesser(a, b), d + 10, d - 1, d + 1, d - 10, d + 100],
             erklaerung: h && rest ? `Erst die Hunderter: ${minusT(a, h)} = ${a - h}. Dann der Rest: ${minusT(a - h, rest)} = ${d}.`
               : `${minusT(a, b)} = ${d}.`, hoechstens: 1000 };
  },
  zehnerEinmaleins: (z) => {
    const a = g(2, 9, z) * 10, b = g(2, 9, z), p = a * b;
    return { kennung: malT(a, b), frage: `${malT(a, b)} = ?`, term: malT(a, b), wert: p, fehler: [p / 10, p + a, p - a, p + 10, p * 10],
             erklaerung: `${malT(a / 10, b)} = ${p / 10}. Mit dem Zehner sind es ${p}.`, hoechstens: 1000 };
  },
  malZweistellig: (z) => {
    const b = g(2, 9, z), a = g(11, Math.min(99, Math.floor(1000 / b)), z), p = a * b;
    const zehner = Math.floor(a / 10) * 10, einer = a % 10;
    return { kennung: malT(a, b), frage: `${malT(a, b)} = ?`, term: malT(a, b), wert: p,
             fehler: [zehner * b + einer, p + b, p - b, p + 10, p - 10],
             erklaerung: einer ? `${malT(zehner, b)} = ${zehner * b} und ${malT(einer, b)} = ${einer * b}. Zusammen ${p}.` : `${malT(a, b)} = ${p}.`,
             hoechstens: 1000 };
  },
  geld: (z) => {
    const a = g(1, 9, z) * 100 + g(1, 9, z) * 10, b = g(1, 9, z) * 100 + g(1, 9, z) * 10, s = a + b;
    const uebertrag = (a % 100) + (b % 100) >= 100;
    return { kennung: `geld-${a}-${b}`, frage: `Ein Heft kostet ${euroText(a)}.\nEin Stift kostet ${euroText(b)}.\nWie viel kostet beides?`,
             term: plusT(a, b), wert: s, fehler: [uebertrag ? s - 100 : s + 100, s + 10, s - 10, s - 100], text: euroText,
             erklaerung: `Erst die Euro, das sind ${Math.floor(a / 100) + Math.floor(b / 100)} €. Dann die Cent, das sind ${(a % 100) + (b % 100)} ct. Zusammen ${euroText(s)}.`,
             hoechstens: 2000, einheit: "cent" };
  },
  rueckgeld: (z) => {
    const bezahlt = [500, 1000, 2000][g(0, 2, z)]!;
    const preis = g(1, bezahlt / 100 - 1, z) * 100 - g(1, 9, z) * 10, w = bezahlt - preis;
    return { kennung: `zurueck-${bezahlt}-${preis}`, frage: `Du zahlst mit ${euroText(bezahlt)}.\nDas Eis kostet ${euroText(preis)}.\nWie viel bekommst du zurück?`,
             term: minusT(bezahlt, preis), wert: w, fehler: [w + 100, w - 100, w + 10, w - 10], text: euroText,
             erklaerung: `Zähl vom Preis aus hoch. ${euroText(preis)} und ${euroText(w)} sind ${euroText(bezahlt)}.`, hoechstens: 2000, einheit: "cent" };
  },
  uhr: (z) => {
    const stunde = g(1, 12, z), minute = z() < 0.6 ? [0, 15, 30, 45][g(0, 3, z)]! : g(1, 11, z) * 5, w = stunde * 60 + minute;
    const sag = gesprochen(stunde, minute);
    // Typisch: die Stunde verrutscht (bei "halb" die naechste genommen), Viertel nach und Viertel vor verwechselt.
    const fehler = [minute >= 30 ? w + 60 : w - 60, minute === 15 ? w + 30 : minute === 45 ? w - 30 : w + 60, w - 60, w + 5, w - 5];
    return { kennung: `uhr-${w}`, frage: "Wie spät ist es?", wert: w, fehler, text: uhrText, bild: { art: "uhr", stunde, minute },
             erklaerung: `Der kleine Zeiger zeigt die Stunde, der große die Minuten. Es ist ${uhrText(w)}${sag ? `, also ${sag}` : ""}.`,
             hoechstens: 12 * 60 + 59, mindestens: 60, einheit: "minuten" };
  },
  zeitspanne: (z) => {
    const start = g(7, 16, z) * 60 + g(0, 11, z) * 5, dauer = g(2, 18, z) * 5, ende = start + dauer;
    // Wie mit Zahlen gerechnet: 9:00 minus 8:15 als 900 - 815 = 85.
    const alsZahl = (m: number) => Math.floor(m / 60) * 100 + (m % 60);
    return { kennung: `spanne-${start}-${dauer}`, frage: `Das Training geht von ${uhrText(start)}\nbis ${uhrText(ende)}.\nWie viele Minuten sind das?`,
             term: minusT(ende, start), wert: dauer, fehler: [alsZahl(ende) - alsZahl(start), dauer + 5, dauer - 5, dauer + 10], text: (n) => `${n} Minuten`,
             erklaerung: `Zähl von ${uhrText(start)} bis ${uhrText(ende)} in Schritten weiter. Das sind ${dauer} Minuten.`,
             hoechstens: 180, mindestens: 5, einheit: "minuten" };
  },
};

// --- KLASSE 4: BIS 1 MILLION, TEILEN, LAENGEN, GEWICHTE ------------------------------------------

/** Schriftlich mal, aber ohne Uebertrag: Jede Stelle nur ihre letzte Ziffer. */
function ohneUebertrag(a: number, b: number): number {
  let n = 0, stelle = 1;
  for (let r = a; r > 0; r = Math.floor(r / 10), stelle *= 10) n += ((r % 10) * b % 10) * stelle;
  return n;
}
/** Eine Null in der Mitte vergessen: 103 -> 13. Sonst null. */
function nullVergessen(n: number): number | null {
  const t = String(n), ohne = t[0] + t.slice(1, -1).replace(/0/g, "") + t.slice(-1);
  return t.length > 2 && ohne !== t ? Number(ohne) : null;
}
const STELLENWERT = [1, 10, 100, 1000, 10_000, 100_000] as const;
const STELLEN = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender"] as const;

function teilenAufgabe(d: number, q: number, hoechstens: number): Roh {
  const p = q * d, teil = q >= 100 ? Math.floor(q / 100) * 100 : Math.floor(q / 10) * 10;
  return { kennung: durchT(p, d), frage: `${durchT(zahlText(p), d)} = ?`, term: durchT(p, d), wert: q,
           fehler: zahlen(nullVergessen(q), q + 1, q - 1, q + 10, q - 10),
           erklaerung: teil && teil !== q ? `Erst ${durchT(zahlText(teil * d), d)} = ${zahlText(teil)}. Dann ${durchT(zahlText(p - teil * d), d)} = ${q - teil}. Zusammen ${zahlText(q)}.`
             : `${durchT(zahlText(p), d)} = ${zahlText(q)}.`, hoechstens };
}

const KLASSE4: Readonly<Record<string, Art>> = {
  plus: (z) => {
    const a = g(10, 6000, z) * 100, b = g(10, Math.min(4000, 10000 - a / 100), z) * 100, s = a + b;
    return { kennung: plusT(a, b), frage: `${zahlText(a)} + ${zahlText(b)} = ?`, term: plusT(a, b), wert: s,
             fehler: [s - 1000, s + 1000, s + 10000, s - 10000, s + 100], hoechstens: 1_000_000,
             erklaerung: `Rechne mit Hundertern. ${plusT(a / 100, b / 100)} = ${s / 100}, also ${zahlText(s)}.` };
  },
  minus: (z) => {
    const a = g(20, 10000, z) * 100, b = g(10, a / 100 - 5, z) * 100, d = a - b;
    return { kennung: minusT(a, b), frage: `${zahlText(a)} − ${zahlText(b)} = ?`, term: minusT(a, b), wert: d,
             fehler: [d + 1000, d - 1000, d + 10000, d - 10000, d + 100], hoechstens: 1_000_000,
             erklaerung: `Rechne mit Hundertern. ${minusT(a / 100, b / 100)} = ${d / 100}, also ${zahlText(d)}.` };
  },
  stellenwert: (z) => {
    // Hoechste Stelle immer besetzt, mindestens eine Luecke darunter.
    const ziffern = [g(1, 9, z), ...Array.from({ length: 5 }, () => (z() < 0.45 ? 0 : g(1, 9, z)))];
    if (ziffern.slice(1).every((x) => x !== 0)) ziffern[g(1, 4, z)] = 0;
    if (ziffern.slice(1).every((x) => x === 0)) ziffern[g(1, 5, z)] = g(1, 9, z);
    const wert = ziffern.reduce((s, x) => s * 10 + x, 0);
    const teile = ziffern.map((x, i) => [x, 5 - i] as const).filter(([x]) => x !== 0);
    // Die Luecken vergessen: die Ziffern dicht hintereinander, ab der hoechsten Stelle.
    // Stellenwerte aus einer Tafel statt mit **: Die Regel fuer src/logik (werkzeug/gleich-rechnen-pruefen.mjs) verbietet Potenzen.
    const dicht = teile.reduce((s, [x], i) => s + x * STELLENWERT[5 - i]!, 0);
    const verschoben = teile.map(([, st], i) => teile.reduce((s, [x, st2], j) => s + x * STELLENWERT[j === i && st > 0 ? st2 - 1 : st2]!, 0));
    return { kennung: `stellen-${wert}`, frage: `Welche Zahl ist das?\n${teile.map(([x, st], i) => `${x} ${STELLEN[st]}${i === teile.length - 1 ? "" : i % 2 ? ",\n" : ", "}`).join("")}`,
             wert, fehler: [dicht, wert / 10, ...verschoben, wert + 100000], text: zahlText, hoechstens: 999_999,
             erklaerung: `Jede Ziffer an ihre Stelle, leere Stellen bekommen eine 0. Das ist ${zahlText(wert)}.` };
  },
  malSchriftlich: (z) => {
    const a = g(101, 999, z), b = g(2, 9, z), p = a * b;
    return { kennung: malT(a, b), frage: `${malT(a, b)} = ?`, term: malT(a, b), wert: p,
             fehler: [ohneUebertrag(a, b), p + b, p - b, p + 10, p - 100], hoechstens: 10_000,
             erklaerung: `${malT(Math.floor(a / 100) * 100, b)} = ${zahlText(Math.floor(a / 100) * 100 * b)} und ${malT(a % 100, b)} = ${(a % 100) * b}. Zusammen ${zahlText(p)}.` };
  },
  teilen: (z) => {
    const d = g(2, 9, z), q = g(12, Math.floor(2000 / d), z);
    return teilenAufgabe(d, q, 2000);
  },
  laengen: (z) => {
    if (z() < 0.5) {
      const m = g(1, 9, z), cm = g(1, 99, z), w = m * 100 + cm;
      return { kennung: `cm-${m}-${cm}`, frage: `Wie viele Zentimeter sind\n${m} m ${cm} cm?`, wert: w,
               fehler: [m * 10 + cm, m * 1000 + cm, w + 100, w - 100], text: (n) => `${zahlText(n)} cm`, hoechstens: 10_000, einheit: "cm",
               erklaerung: `1 m sind 100 cm. ${m} m sind ${m * 100} cm, dazu ${cm} cm. Das sind ${w} cm.` };
    }
    const km = g(1, 9, z), m = g(1, 999, z), w = km * 1000 + m;
    return { kennung: `m-${km}-${m}`, frage: `Wie viele Meter sind\n${km} km ${m} m?`, wert: w,
             fehler: [km * 100 + m, km * 10000 + m, w + 1000, w - 1000], text: (n) => `${zahlText(n)} m`, hoechstens: 100_000, einheit: "m",
             erklaerung: `1 km sind 1000 m. ${km} km sind ${km * 1000} m, dazu ${m} m. Das sind ${zahlText(w)} m.` };
  },
  gewichte: (z) => {
    const kg = g(1, 9, z), gr = g(1, 999, z), w = kg * 1000 + gr;
    return { kennung: `g-${kg}-${gr}`, frage: `Wie viele Gramm sind\n${kg} kg ${gr} g?`, wert: w,
             fehler: [kg * 100 + gr, kg * 10000 + gr, w + 1000, w - 1000], text: (n) => `${zahlText(n)} g`, hoechstens: 100_000, einheit: "g",
             erklaerung: `1 kg sind 1000 g. ${kg} kg sind ${kg * 1000} g, dazu ${gr} g. Das sind ${zahlText(w)} g.` };
  },
};

// --- KLASSE 5-6: NAEHERUNG -------------------------------------------------------------------

const BRUCH: ReadonlyArray<[number, string]> = [[2, "die Hälfte"], [3, "ein Drittel"], [4, "ein Viertel"], [5, "ein Fünftel"], [10, "ein Zehntel"]];

const KLASSE5: Readonly<Record<string, Art>> = {
  malZweistellig: (z) => {
    const a = g(12, 99, z), b = g(12, 99, z), p = a * b;
    const zehner = Math.floor(b / 10), einer = b % 10;
    return { kennung: malT(a, b), frage: `${malT(a, b)} = ?`, term: malT(a, b), wert: p,
             // Typisch beim schriftlichen Rechnen: die zweite Zeile nicht eingerueckt.
             fehler: [a * zehner + a * einer, p + a, p - a, p + 100, p - 10], hoechstens: 10_000,
             erklaerung: einer ? `${malT(a, zehner * 10)} = ${zahlText(a * zehner * 10)} und ${malT(a, einer)} = ${a * einer}. Zusammen ${zahlText(p)}.`
               : `${malT(a, b)} = ${zahlText(p)}.` };
  },
  teilen: (z) => {
    const d = g(2, 9, z), q = g(101, Math.floor(9999 / d), z);
    return teilenAufgabe(d, q, 10_000);
  },
  bruchteil: (z) => {
    const [n, wort] = BRUCH[g(0, BRUCH.length - 1, z)]!, w = g(2, 25, z), x = n * w;
    return { kennung: `bruch-${n}-${x}`, frage: `Wie viel ist ${wort} von ${x}?`, term: durchT(x, n), wert: w,
             fehler: [w + 1, w - 1, x % (n + 1) === 0 ? x / (n + 1) : w + 2, x - n], hoechstens: 1000,
             erklaerung: `Für ${wort} teilst du durch ${n}. ${durchT(x, n)} = ${w}.` };
  },
  geld: (z) => {
    const a = g(20, 999, z) * 5, b = g(20, 999, z) * 5, s = a + b;
    const uebertrag = (a % 100) + (b % 100) >= 100;
    return { kennung: `geld-${a}-${b}`, frage: `${euroText(a)} + ${euroText(b)} = ?`, term: plusT(a, b), wert: s, text: euroText,
             fehler: [uebertrag ? s - 100 : s + 100, s + 10, s - 10, s + 1000], hoechstens: 10_000, einheit: "cent",
             erklaerung: `Erst die Euro, dann die Cent. Wird es mehr als 100 Cent, ist das ein Euro mehr. Zusammen ${euroText(s)}.` };
  },
  quadrat: (z) => {
    const a = g(11, 20, z), p = a * a;
    return { kennung: malT(a, a), frage: `${malT(a, a)} = ?`, term: malT(a, a), wert: p, fehler: [p + a, p - a, p + 10, 2 * a, p - 10],
             hoechstens: 1000, erklaerung: `${malT(a, 10)} = ${a * 10} und ${malT(a, a - 10)} = ${a * (a - 10)}. Zusammen ${p}.` };
  },
  kilometer: (z) => {
    const km = g(1, 9, z), teil = [250, 500, 750, 100, 200][g(0, 4, z)]!, w = km * 1000 + teil;
    const komma = `${km},${String(teil / 10).replace(/0$/, "").padStart(teil < 100 ? 2 : 1, "0")}`;
    return { kennung: `km-${km}-${teil}`, frage: `Wie viele Meter sind ${komma} km?`, wert: w,
             fehler: [km * 100 + teil / 10, km * 1000 + teil / 10, km * 10000 + teil * 10, w + 1000], text: (n) => `${zahlText(n)} m`,
             hoechstens: 100_000, einheit: "m",
             erklaerung: `1 km sind 1000 m. ${komma} km sind ${zahlText(w)} m.` };
  },
};

/** Alle Aufgabenarten je Klasse. Die Lernkartei fuehrt je Art eine Karte ("m2-einmaleins"). */
export const MATHE_ARTEN: Readonly<Record<Stufe, Readonly<Record<string, Art>>>> = {
  0: VORSCHULE, 1: KLASSE1, 2: KLASSE2, 3: KLASSE3, 4: KLASSE4, 5: KLASSE5,
};
export const matheKarten = (stufe: Stufe): string[] => Object.keys(MATHE_ARTEN[stufe]).map((a) => `m${stufe}-${a}`);

/** Aus einer Karte ("m2-einmaleins") Klasse und Art. null: keine Mathekarte. */
export function karteLesen(karte: string): { stufe: Stufe; art: string } | null {
  const m = /^m([0-5])-([a-zA-Z]+)$/.exec(karte);
  if (!m) return null;
  const stufe = Number(m[1]) as Stufe;
  return m[2]! in MATHE_ARTEN[stufe] ? { stufe, art: m[2]! } : null;
}

/** Die drei Antworten: die richtige und zwei typische Fehler, die passen. */
function antworten(r: Roh, z: Z): { antworten: string[]; richtig: number; werte: number[] } {
  if (r.woerter) {
    const werte = mischen([0, 1, 2], z);
    return { antworten: werte.map((w) => r.woerter![w]!), richtig: werte.indexOf(r.wert), werte };
  }
  const text = r.text ?? zahlText, unten = r.mindestens ?? 0;
  const passt = (n: number, schon: readonly number[]) => Number.isInteger(n) && n >= unten && n <= r.hoechstens
    && n !== r.wert && !schon.includes(n) && text(n) !== text(r.wert);
  const typisch: number[] = [];
  for (const f of r.fehler) if (passt(f, typisch)) typisch.push(f);
  // Aus den vier wahrscheinlichsten zwei zufaellig - so steht nicht immer derselbe Fehler da.
  const wahl = mischen(typisch.slice(0, 4), z).slice(0, 2);
  for (const d of [1, 2, 10, 3, 5, 20, 4, 100, 6, 7, 8, 9]) for (const v of [1, -1]) {
    const n = r.wert + v * d;
    if (wahl.length < 2 && passt(n, wahl)) wahl.push(n);
  }
  const werte = mischen([r.wert, ...wahl], z);
  return { antworten: werte.map(text), richtig: werte.indexOf(r.wert), werte };
}

/**
 * Eine Matheaufgabe. `art` fehlt: eine beliebige der Klasse. Was in `ruhen`
 * steht (kuerzlich gestellt), kommt nicht noch einmal, solange sich nach ein
 * paar Wuerfen etwas anderes findet.
 */
export function matheFrage(stufe: Stufe, z: Z, ruhen: ReadonlySet<string> = new Set(), art?: string): Frage {
  const arten = MATHE_ARTEN[stufe];
  const name = art && art in arten ? art : Object.keys(arten)[Math.floor(z() * Object.keys(arten).length)]!;
  let roh = arten[name]!(z);
  for (let i = 0; i < 30 && ruhen.has(`m${stufe}:${roh.kennung}`); i++) roh = arten[name]!(z);
  const a = antworten(roh, z);
  return {
    id: `m${stufe}:${roh.kennung}`, karte: `m${stufe}-${name}`, fach: "mathe", stufe,
    frage: roh.frage, antworten: a.antworten, richtig: a.richtig, erklaerung: roh.erklaerung,
    ...(roh.bild ? { bild: roh.bild } : {}),
    pruefung: { ...(roh.term ? { term: roh.term } : {}), werte: a.werte, wert: roh.wert, hoechstens: roh.hoechstens,
                ...(roh.einheit ? { einheit: roh.einheit } : {}) },
  };
}
