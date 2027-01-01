/**
 * ONLINE ZU ZWEIT: WAS UEBER DIE LEITUNG GEHT (ADR 0058) - ohne Phaser, ohne Netz.
 *
 * Diese Datei teilen sich das Spiel und der Vermittler "Treff" (treff/treff.mjs).
 * Darin steht nur, was beide gleich wissen muessen: Raumcodes, Grenzen, die
 * Form jeder Nachricht und wie man sie liest. Wer liest, traut dem Absender
 * nicht: Jede Leseroutine gibt `null` zurueck, wenn auch nur ein Feld nicht
 * passt, und die Nachricht wird verworfen.
 *
 * Drei Sorten Nachrichten:
 *
 *   ans Treff        JSON: oeffnen, beitreten, wiederkommen
 *   vom Treff        JSON: raum, fehler, da, weg, zurueck, zu
 *   von Geraet zu    JSON (Steuerung, `Steuer`) und binaer (Eingaben, Stand).
 *   Geraet           Das Treff reicht sie unveraendert weiter und sieht nur
 *                    auf Art und Groesse.
 *
 * Text, der ueber das Netz kam, zeigt das Spiel nie ungeprueft an. Namen gehen als
 * Nummern in den Wortlisten (logik/namen.ts), Emotes als Nummer 0 bis 2, der
 * Look als Kennungen von Artikeln aus dem Katalog (logik/look-teilen.ts).
 *
 * Einzige Ausnahme: der Name, den der Betreiber einem Profil gegeben hat (ADR 0103,
 * Nachtrag "Namen im Treff"). Er reist im "hallo" MIT seiner Signatur; das andere
 * Geraet zeigt ihn nur, wenn es die Signatur selbst mit dem Schluessel aus seinem Bau
 * geprueft hat, und nur als Text. Sonst gilt der Name aus der Wortliste.
 */
import { nameAus, type BetreiberName } from "./betreiber.ts";
import { KOPPELZEICHEN } from "./kopplung.ts";

/**
 * Fassung des Protokolls. Wer eine andere spricht, kommt nicht in den Raum.
 * 2 (ADR 0076): Fragen mit Zustimmung statt Wuenschen, Lebenszeichen, Raum bis zwei Stunden.
 * 3 (ADR 0086): "hallo" traegt den Look des Wolfs als Kennungen von Artikeln.
 * 4 (ADR 0102): Zu zweit bauen - Befehle, Zeiger, der Stand des Baus (binaer), Zusage fuer den Markt.
 */
export const FASSUNG = 4;

/**
 * DER LOOK UEBER DIE LEITUNG (ADR 0086): nur die Kennungen der angelegten
 * Artikel, je Platz hoechstens eine, keine Farben und keine Bilder. Beide
 * Geraete haben denselben Bau (sonst "bau") und damit denselben Katalog; jedes
 * faerbt den Wolf des anderen selbst. Die Rechnung des Spiels kennt den Look
 * nicht: Gleichlauf und Pruefsumme haengen nicht an ihm.
 */
export const LOOK_HOECHSTENS = 12;
export const istLookKennung = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v);
const istLook = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= LOOK_HOECHSTENS && v.every(istLookKennung) && new Set(v).size === v.length;

// --- RAUMCODE ---------------------------------------------------------------------

/**
 * Drei Bildwoerter aus den sechzehn Bildzeichen des Kurzcodes (ADR 0052): Ball,
 * Wolf, Stern ... Kinder kennen sie schon von "Ich spiele schon", sie haben
 * Bild und Wort und lassen sich am Telefon sagen. 16 hoch 3 sind 4096 Codes;
 * warum das reicht, steht in ADR 0058 ("Raumcode").
 */
export const RAUM_ZEICHEN = KOPPELZEICHEN;
export type Raumzeichen = (typeof RAUM_ZEICHEN)[number];
export const RAUM_LAENGE = 3;

export const istRaumCode = (v: unknown): v is Raumzeichen[] =>
  Array.isArray(v) && v.length === RAUM_LAENGE && v.every((z) => (RAUM_ZEICHEN as readonly unknown[]).includes(z));

/** Aus drei Zahlen 0..15 (Zufall des Treffs). */
export const raumCodeAus = (zahlen: readonly number[]): Raumzeichen[] =>
  zahlen.slice(0, RAUM_LAENGE).map((n) => RAUM_ZEICHEN[n & 15]!);

export const raumCodeText = (code: readonly Raumzeichen[]): string => code.join("-");

/** Was ein Kind unter dem Bild liest. */
export const RAUM_WORT: Readonly<Record<Raumzeichen, string>> = {
  ball: "Ball", wolf: "Wolf", stern: "Stern", pokal: "Pokal", moewe: "Möwe", muehle: "Mühle", sonne: "Sonne",
  schuh: "Schuh", boot: "Boot", seehund: "Seehund", katze: "Katze", trecker: "Trecker", birke: "Birke",
  eckfahne: "Eckfahne", tee: "Tee", heuballen: "Heuballen",
};

// --- GRENZEN UND FRISTEN -----------------------------------------------------------

export const GRENZE = {
  /** Eine JSON-Nachricht, als Text. */
  text: 1024,
  /** Eine Eingabe-Nachricht: Kopf 7 Byte plus hoechstens EINGABE_BILDER Masken. */
  eingabe: 64,
  /** Ein gepackter Stand mit Kopf. Gemessen: 5 bis 11 KB (Befund C1). */
  stand: 256 * 1024,
  /** Nachrichten je Sekunde und Platz, im Mittel ... */
  jeSekunde: 200,
  /** ... und so viele auf einmal (Nachholen nach dem Wiederverbinden). */
  vorrat: 400,
} as const;

/** So viele Bilder hoechstens in einer Eingabe-Nachricht. */
export const EINGABE_BILDER = 32;

/**
 * Ein Raum lebt hoechstens so lange nach dem Oeffnen, egal was darin passiert.
 * Bis ADR 0076 waren es 30 Minuten: Danach war der Raum zu, auch mitten in einem
 * Level, und beide mussten sich neu aufstellen. Frueher zu geht er weiterhin,
 * wenn einer geht oder nicht wiederkommt (WIEDERKOMMEN_MS).
 */
export const RAUM_LEBT_MS = 2 * 60 * 60 * 1000;
/** So lange wartet ein Raum auf den zweiten, bevor er wieder zugeht. */
export const RAUM_WARTET_MS = 10 * 60 * 1000;
/**
 * So lange haelt das Treff einen Platz frei, wenn die Verbindung abreisst, und so
 * lange wartet die Sitzung auf den anderen (fern-sitzung.ts), ob seine Leitung als
 * weg gemeldet ist oder sein Tab schlaeft und nichts mehr schickt. Beide Seiten
 * lesen diese eine Zahl, damit das Treff den Platz nie kuerzer haelt, als das
 * Spiel wartet (ADR 0075).
 *
 * Bis ADR 0076 waren es 20 Sekunden (Betreiber, 25.12.2026). Am Handy reicht das
 * nicht: Ein Kind schaut kurz in eine andere App, nimmt einen Anruf an oder der
 * Bildschirm geht aus, und der Browser legt den Tab schlafen. Zwei Minuten decken
 * das; wer nicht warten will, tippt "Allein weiter".
 */
export const WIEDERKOMMEN_MS = 2 * 60 * 1000;

/** Schliesscodes der WebSocket-Verbindung. */
export const SCHLUSS = {
  /** Endgueltig gegangen: Den Platz braucht niemand freizuhalten. */
  verlassen: 4000,
  /** Zu viele Nachrichten: Der Platz bleibt frei, wiederkommen geht. */
  zuSchnell: 4008,
  /** Nachricht zu gross oder kaputt. */
  kaputt: 4009,
  /** Der Raum ist zu (abgelaufen, der andere ist endgueltig weg, Dienst endet). */
  zu: 4010,
} as const;

// --- ANS TREFF UND VOM TREFF ---------------------------------------------------------

export type AnTreff =
  | { art: "oeffnen"; fassung: number }
  | { art: "beitreten"; fassung: number; code: Raumzeichen[] }
  | { art: "wiederkommen"; fassung: number; code: Raumzeichen[]; platz: 0 | 1; schluessel: string };

export type TreffFehler = "fassung" | "unbekannt" | "voll" | "abgelaufen" | "zu-oft" | "schluessel" | "kaputt" | "besetzt";

export type VomTreff =
  | { art: "raum"; code: Raumzeichen[]; platz: 0 | 1; schluessel: string; andere: boolean }
  | { art: "fehler"; grund: TreffFehler }
  /** Der andere ist eben in den Raum gekommen. */
  | { art: "da" }
  /** Die Verbindung des anderen ist abgerissen; sein Platz bleibt WIEDERKOMMEN_MS frei. */
  | { art: "weg" }
  /** Er ist wieder da. */
  | { art: "zurueck" }
  /** Der Raum ist zu. */
  | { art: "zu"; grund: "abgelaufen" | "verlassen" | "weg" | "ende" };

/** Diese Arten gehoeren dem Treff. Eine Nachricht von Geraet zu Geraet darf keine davon tragen. */
export const TREFF_ARTEN: readonly string[] = ["oeffnen", "beitreten", "wiederkommen", "raum", "fehler", "da", "weg", "zurueck", "zu"];

const FEHLER: readonly TreffFehler[] = ["fassung", "unbekannt", "voll", "abgelaufen", "zu-oft", "schluessel", "kaputt", "besetzt"];
const ZU_GRUND = ["abgelaufen", "verlassen", "weg", "ende"] as const;
/** 128 Bit als 32 Hex-Zeichen. */
export const istSchluessel = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);

/** JSON lesen, wenn es ein kleines Objekt mit einer Art ist - sonst null. */
function objekt(text: unknown): Record<string, unknown> | null {
  if (typeof text !== "string" || text.length > GRENZE.text) return null;
  let v: unknown;
  try { v = JSON.parse(text); } catch { return null; }
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  return typeof o["art"] === "string" ? o : null;
}

/** Was ein Geraet dem Treff sagt; liest das Treff. */
export function anTreffLesen(text: unknown): AnTreff | null {
  const o = objekt(text);
  if (!o || typeof o["fassung"] !== "number") return null;
  const fassung = o["fassung"];
  switch (o["art"]) {
    case "oeffnen": return { art: "oeffnen", fassung };
    case "beitreten": return istRaumCode(o["code"]) ? { art: "beitreten", fassung, code: o["code"] } : null;
    case "wiederkommen":
      return istRaumCode(o["code"]) && (o["platz"] === 0 || o["platz"] === 1) && istSchluessel(o["schluessel"])
        ? { art: "wiederkommen", fassung, code: o["code"], platz: o["platz"], schluessel: o["schluessel"] } : null;
    default: return null;
  }
}

/** Was das Treff sagt; liest das Spiel. */
export function vomTreffLesen(o: Record<string, unknown>): VomTreff | null {
  switch (o["art"]) {
    case "raum":
      return istRaumCode(o["code"]) && (o["platz"] === 0 || o["platz"] === 1) && istSchluessel(o["schluessel"])
        ? { art: "raum", code: o["code"], platz: o["platz"], schluessel: o["schluessel"], andere: o["andere"] === true } : null;
    case "fehler": return FEHLER.includes(o["grund"] as TreffFehler) ? { art: "fehler", grund: o["grund"] as TreffFehler } : null;
    case "da": return { art: "da" };
    case "weg": return { art: "weg" };
    case "zurueck": return { art: "zurueck" };
    case "zu": return (ZU_GRUND as readonly unknown[]).includes(o["grund"]) ? { art: "zu", grund: o["grund"] as typeof ZU_GRUND[number] } : null;
    default: return null;
  }
}

// --- VON GERAET ZU GERAET: STEUERUNG -----------------------------------------------------

/**
 * Was einer fuer beide will: R oder ↻ (nochmal), Enter oder ▶▶ am Ziel (weiter),
 * Esc oder ☰ (auswahl). Es gilt erst, wenn der andere zustimmt (ADR 0076).
 */
export type Wunsch = "nochmal" | "weiter" | "auswahl";
export type Tschuess = "verlassen" | "fehler" | "bau" | "level" | "allein" | "zu-oft-abgewichen";

export type Steuer =
  /**
   * Zuerst, beide: welcher Bau, wer man ist (Nummern in den Wortlisten) und was
   * der eigene Wolf traegt (Kennungen von Artikeln, ADR 0086; leer: wie ausgeliefert).
   * `bname` (ADR 0103, Nachtrag): der Name vom Betreiber samt Signatur, nur wenn das
   * sendende Geraet ihn selbst als gueltig geprueft hat. Optional und ohne neue FASSUNG:
   * Aeltere Geraete lesen nur die Felder, die sie kennen, und zeigen die Wortliste.
   */
  | { art: "hallo"; fassung: number; bau: string; name: number; zahl: number; look: string[]; bname?: BetreiberName }
  /** Laufzeit messen und Lebenszeichen, einmal je Sekunde (Verbindungsanzeige, ADR 0076). */
  | { art: "ping"; t: number }
  /**
   * Die Antwort; im Lauf auch, welches Bild der Antwortende gerade hat (`lauf`, `bild`), und
   * wie weit er sich selbst vorn sieht (`blick`, Bilder). Daraus misst der Gleichlauf, wer
   * vorn liegt (logik/fern.ts, `taktMessen`, ADR 0077).
   */
  | { art: "pong"; t: number; lauf?: number; bild?: number; blick?: number }
  /**
   * Gastgeber -> Gast: ein Lauf beginnt. `ab` nur beim Probieren "Ab hier" aus dem Levelmaker
   * (Nachtrag zu ADR 0094): an dieser Rettungsfahne, fehlt es, am Start.
   */
  | { art: "start"; lauf: number; level: string; levelPruefsumme: string; startwert: number; verzoegerung: number; ab?: number }
  /** Beide: Die Szene steht, es kann losgehen. */
  | { art: "bereit"; lauf: number }
  /** Beide, alle SUMME_ALLE Bilder. `epoche` zaehlt die Neu-Synchronisationen. */
  | { art: "summe"; lauf: number; epoche: number; bild: number; summe: string }
  /** Gast -> Gastgeber: Stand geladen, das ist meine Summe danach. */
  | { art: "geladen"; lauf: number; epoche: number; bild: number; summe: string }
  /** Nach dem Wiederverbinden: Bis zu diesem Bild habe ich deine Eingaben. */
  | { art: "empfangen"; lauf: number; bis: number }
  | { art: "emote"; nr: number }
  /** Beide: Ich will das, stimmst du zu? `nr` zaehlt die Fragen eines Geraets. */
  | { art: "frage"; lauf: number; nr: number; was: Wunsch }
  /** Die Antwort auf Frage `nr` des anderen. */
  | { art: "antwort"; lauf: number; nr: number; ja: boolean }
  /** Frage `nr` gilt nicht mehr: abgebrochen oder ohne Antwort abgelaufen. */
  | { art: "frage-weg"; nr: number }
  /** Zurueck zur Levelwahl, beide. */
  | { art: "wahl" }
  | { art: "tschuess"; grund: Tschuess }
  // --- ZU ZWEIT BAUEN (ADR 0102). Der Stand des Baus geht binaer (ART_BAUSTAND), vom Gastgeber. ---
  /** Gastgeber -> Gast: In diesem Raum wird gebaut; der Stand folgt. */
  | { art: "bauen" }
  /** Gast -> Gastgeber: eine Aenderung am Bau, `nr` zaehlt die Befehle des Gasts (fuer Nachholen und Doppeltes). */
  | { art: "befehl"; nr: number; b: BefehlRoh }
  /** Beide: wo der Finger (oder die Maus) im Level ist, welches Werkzeug, wo die Ansicht steht (Kacheln). */
  | { art: "zeiger"; x: number; z: number; w: string; s: number }
  | { art: "zeiger-weg" }
  /** Beide: Ich will das Level zu zweit probieren, stimmst du zu? `ab` wie bei "start": "Ab hier", fehlt es, von vorn. */
  | { art: "bau-frage"; nr: number; ab?: number }
  | { art: "bau-antwort"; nr: number; ja: boolean }
  /** Gastgeber -> Gast: Geschafft, mit dieser Pruefsumme. Darf dein Name mit in den Markt? */
  | { art: "zusage-bitte"; summe: string }
  /** Gast -> Gastgeber: die Zusage des Dienstes fuer diese Pruefsumme (32 Hex-Zeichen), oder null. */
  | { art: "zusage"; summe: string; zusage: string | null };

/**
 * EIN BEFEHL BEIM BAUEN, wie er ueber die Leitung geht (ADR 0102): Werkzeug, Stelle in Kacheln,
 * beim Ziehen das Ende, dazu beim Ding, der Pflanze oder dem Bau am Weg die Wahl. "rueck" und
 * "vor" nehmen den letzten eigenen Befehl zurueck oder holen ihn wieder. Ob es das Werkzeug gibt,
 * prueft der Levelmaker (logik/zusammen-bauen.ts); hier nur Form und Bereich.
 */
export interface BefehlRoh {
  w: string;
  x: number;
  z: number;
  bis: number | null;
  /** Ding oder Pflanze: ein Teilname. */
  n?: string;
  /** Bau am Weg: welche Stufe. */
  st?: number;
}
export const istWerkzeugName = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,32}$/.test(v);
const istTeilName = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9-]{1,40}$/.test(v);
const inBereich = (v: unknown, von: number, bis: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= von && v <= bis;
/** Ein Befehl in Form, sonst null. Mehr Felder als diese machen ihn ungueltig. */
export function befehlRohLesen(v: unknown): BefehlRoh | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  if (Object.keys(o).some((k) => !["w", "x", "z", "bis", "n", "st"].includes(k))) return null;
  if (!istWerkzeugName(o["w"]) || !inBereich(o["x"], -10, 500) || !inBereich(o["z"], -10, 30)) return null;
  if (o["bis"] !== null && !inBereich(o["bis"], -10, 500)) return null;
  if (o["n"] !== undefined && !istTeilName(o["n"])) return null;
  if (o["st"] !== undefined && !(Number.isInteger(o["st"]) && inBereich(o["st"], 0, 50))) return null;
  return { w: o["w"], x: o["x"], z: o["z"], bis: o["bis"] as number | null, ...(o["n"] !== undefined ? { n: o["n"] as string } : {}),
           ...(o["st"] !== undefined ? { st: o["st"] as number } : {}) };
}

const WUENSCHE: readonly Wunsch[] = ["nochmal", "weiter", "auswahl"];
const TSCHUESS: readonly Tschuess[] = ["verlassen", "fehler", "bau", "level", "allein", "zu-oft-abgewichen"];
/** Wie viele Emotes es gibt (Betreiber, 25.12.2026: drei feste, kein Chat). */
export const EMOTES = 3;

const nat = (v: unknown, bis = 0xffffffff): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= bis;
const summeForm = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}$/.test(v);
const kurz = (v: unknown, form: RegExp): v is string => typeof v === "string" && form.test(v);
/** Eine Rettungsfahne fuer "Ab hier", oder nichts (von vorn). Ein Level hat weit weniger als 255. */
const abForm = (v: unknown): boolean => v === undefined || nat(v, 255);

/**
 * DER NAME VOM BETREIBER IM "hallo" (ADR 0103, Nachtrag): dieselbe Regel wie auf dem eigenen
 * Geraet (2 bis 24 Zeichen nach NFC, nur erlaubte Zeichen, `nameAus`), dazu muss eine Signatur
 * dabei sein. Was nicht passt, faellt weg - das "hallo" gilt trotzdem, und der andere heisst
 * wie in der Wortliste. Ob die Signatur stimmt, prueft erst das Spiel (spiel/betreiber-ablage.ts).
 */
export function treffNameAus(v: unknown): BetreiberName | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  if (Object.keys(v).some((k) => !["text", "seit", "schluessel", "signatur"].includes(k))) return null;
  const n = nameAus(v);
  return n && n.signatur ? n : null;
}

/** Eine Steuernachricht des anderen Geraets - oder null. */
export function steuerLesen(text: unknown): Steuer | null {
  const o = objekt(text);
  if (!o) return null;
  const lauf = o["lauf"];
  switch (o["art"]) {
    case "hallo": {
      // Ohne `look` (eine aeltere Fassung): Dann kommt "hallo" trotzdem an, und die Sitzung
      // verabschiedet sich mit "bau". Ein kaputter Look macht das ganze "hallo" ungueltig,
      // ein kaputter Name nur den Namen (dann gilt die Wortliste).
      if (o["look"] !== undefined && !istLook(o["look"])) return null;
      if (!(nat(o["fassung"], 1000) && kurz(o["bau"], /^[0-9a-z.-]{1,40}$/) && nat(o["name"], 100_000) && nat(o["zahl"], 999))) return null;
      const bname = o["bname"] === undefined ? null : treffNameAus(o["bname"]);
      return { art: "hallo", fassung: o["fassung"], bau: o["bau"], name: o["name"], zahl: o["zahl"],
               look: (o["look"] as string[] | undefined) ?? [], ...(bname ? { bname } : {}) };
    }
    case "ping":
      return typeof o["t"] === "number" && Number.isFinite(o["t"]) ? { art: "ping", t: o["t"] } : null;
    case "pong":
      if (typeof o["t"] !== "number" || !Number.isFinite(o["t"])) return null;
      if (!nat(lauf, 255) || !nat(o["bild"])) return { art: "pong", t: o["t"] };
      return typeof o["blick"] === "number" && Number.isFinite(o["blick"]) && Math.abs(o["blick"]) < 100_000
        ? { art: "pong", t: o["t"], lauf, bild: o["bild"], blick: o["blick"] } : { art: "pong", t: o["t"], lauf, bild: o["bild"] };
    case "start":
      return nat(lauf, 255) && kurz(o["level"], /^[a-z0-9-]{1,32}$/) && summeForm(o["levelPruefsumme"])
          && nat(o["startwert"]) && nat(o["verzoegerung"], 60) && abForm(o["ab"])
        ? { art: "start", lauf, level: o["level"], levelPruefsumme: o["levelPruefsumme"], startwert: o["startwert"],
            verzoegerung: o["verzoegerung"], ...(o["ab"] ? { ab: o["ab"] as number } : {}) } : null;
    case "bereit": return nat(lauf, 255) ? { art: "bereit", lauf } : null;
    case "summe": case "geladen":
      return nat(lauf, 255) && nat(o["epoche"], 255) && nat(o["bild"]) && summeForm(o["summe"])
        ? { art: o["art"], lauf, epoche: o["epoche"], bild: o["bild"], summe: o["summe"] } : null;
    case "empfangen": return nat(lauf, 255) && nat(o["bis"]) ? { art: "empfangen", lauf, bis: o["bis"] } : null;
    case "emote": return nat(o["nr"], EMOTES - 1) ? { art: "emote", nr: o["nr"] } : null;
    case "frage":
      return nat(lauf, 255) && nat(o["nr"], 0xffff) && WUENSCHE.includes(o["was"] as Wunsch)
        ? { art: "frage", lauf, nr: o["nr"], was: o["was"] as Wunsch } : null;
    case "antwort":
      return nat(lauf, 255) && nat(o["nr"], 0xffff) && typeof o["ja"] === "boolean"
        ? { art: "antwort", lauf, nr: o["nr"], ja: o["ja"] } : null;
    case "frage-weg": return nat(o["nr"], 0xffff) ? { art: "frage-weg", nr: o["nr"] } : null;
    case "wahl": return { art: "wahl" };
    case "tschuess": return TSCHUESS.includes(o["grund"] as Tschuess) ? { art: "tschuess", grund: o["grund"] as Tschuess } : null;
    case "bauen": return { art: "bauen" };
    case "befehl": {
      const b = befehlRohLesen(o["b"]);
      return b && nat(o["nr"]) ? { art: "befehl", nr: o["nr"], b } : null;
    }
    case "zeiger":
      return inBereich(o["x"], -10, 500) && inBereich(o["z"], -10, 30) && istWerkzeugName(o["w"]) && inBereich(o["s"], -10, 500)
        ? { art: "zeiger", x: o["x"], z: o["z"], w: o["w"], s: o["s"] } : null;
    case "zeiger-weg": return { art: "zeiger-weg" };
    case "bau-frage": return nat(o["nr"], 0xffff) && abForm(o["ab"]) ? { art: "bau-frage", nr: o["nr"], ...(o["ab"] ? { ab: o["ab"] as number } : {}) } : null;
    case "bau-antwort": return nat(o["nr"], 0xffff) && typeof o["ja"] === "boolean" ? { art: "bau-antwort", nr: o["nr"], ja: o["ja"] } : null;
    case "zusage-bitte": return summeForm(o["summe"]) ? { art: "zusage-bitte", summe: o["summe"] } : null;
    case "zusage":
      return summeForm(o["summe"]) && (o["zusage"] === null || istSchluessel(o["zusage"]))
        ? { art: "zusage", summe: o["summe"], zusage: o["zusage"] as string | null } : null;
    default: return null;
  }
}

// --- VON GERAET ZU GERAET: BINAER ----------------------------------------------------------

/**
 * EINGABE: Art 0x01, Lauf (u8), erstes Bild (u32, little endian), Anzahl n (1 bis
 * EINGABE_BILDER), dann n Masken zu je einem Byte wie `alsByte` (logik/eingabe.ts):
 * Bit 0 links, 1 rechts, 2 springen, 3 hocken, 4 schiessen. Bit 5 bis 7 sind 0.
 *
 * STAND: Art 0x02, Lauf (u8), Epoche (u8), Bild (u32), dann der Spielstand als
 * JSON, gepackt mit deflate-raw.
 *
 * BAUSTAND (ADR 0102): Art 0x03, Stand (u32, zaehlt die Aenderungen des Gastgebers), bis zu
 * welchem Befehl des Gasts er eingerechnet ist (u32), dann der Bau als JSON in UTF-8 (Bauplan,
 * Ziel und Teile wie in einem Entwurf). Nur vom Gastgeber. Ungepackt mit Absicht: Der Gast liest
 * ihn sofort (ohne await), so steht beim "start" fuers gemeinsame Probieren schon der Bau, der
 * davor kam - die Leitung haelt die Reihenfolge.
 */
export const ART_EINGABE = 0x01, ART_STAND = 0x02, ART_BAUSTAND = 0x03;
const EINGABE_KOPF = 7, STAND_KOPF = 7;

export function eingabeKodieren(lauf: number, erstesBild: number, masken: ArrayLike<number>): Uint8Array {
  const n = masken.length;
  if (n < 1 || n > EINGABE_BILDER) throw new Error(`Eingabe mit ${n} Bildern (1 bis ${EINGABE_BILDER})`);
  const b = new Uint8Array(EINGABE_KOPF + n), v = new DataView(b.buffer);
  b[0] = ART_EINGABE; b[1] = lauf & 255; v.setUint32(2, erstesBild >>> 0, true); b[6] = n;
  for (let i = 0; i < n; i++) b[EINGABE_KOPF + i] = masken[i]! & 31;
  return b;
}

export function eingabeLesen(b: Uint8Array): { lauf: number; erstesBild: number; masken: Uint8Array } | null {
  if (b.length < EINGABE_KOPF + 1 || b.length > GRENZE.eingabe || b[0] !== ART_EINGABE) return null;
  const n = b[6]!;
  if (n < 1 || n > EINGABE_BILDER || b.length !== EINGABE_KOPF + n) return null;
  const masken = b.slice(EINGABE_KOPF);
  if (masken.some((m) => m > 31)) return null;
  const erstesBild = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(2, true);
  return erstesBild >= 1 ? { lauf: b[1]!, erstesBild, masken } : null;
}

export function standKodieren(lauf: number, epoche: number, bild: number, gepackt: Uint8Array): Uint8Array {
  const b = new Uint8Array(STAND_KOPF + gepackt.length), v = new DataView(b.buffer);
  b[0] = ART_STAND; b[1] = lauf & 255; b[2] = epoche & 255; v.setUint32(3, bild >>> 0, true);
  b.set(gepackt, STAND_KOPF);
  if (b.length > GRENZE.stand) throw new Error(`Stand zu gross: ${b.length} Byte`);
  return b;
}

export function standLesen(b: Uint8Array): { lauf: number; epoche: number; bild: number; gepackt: Uint8Array } | null {
  if (b.length <= STAND_KOPF || b.length > GRENZE.stand || b[0] !== ART_STAND) return null;
  const bild = new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(3, true);
  return { lauf: b[1]!, epoche: b[2]!, bild, gepackt: b.slice(STAND_KOPF) };
}

const BAUSTAND_KOPF = 9;

/** Der Stand des Baus als Nachricht, oder null, wenn er nicht durch den Treff passt. */
export function baustandKodieren(stand: number, gastBis: number, text: string): Uint8Array | null {
  const daten = new TextEncoder().encode(text);
  if (BAUSTAND_KOPF + daten.length > GRENZE.stand) return null;
  const b = new Uint8Array(BAUSTAND_KOPF + daten.length), v = new DataView(b.buffer);
  b[0] = ART_BAUSTAND; v.setUint32(1, stand >>> 0, true); v.setUint32(5, gastBis >>> 0, true);
  b.set(daten, BAUSTAND_KOPF);
  return b;
}

export function baustandLesen(b: Uint8Array): { stand: number; gastBis: number; text: string } | null {
  if (b.length <= BAUSTAND_KOPF || b.length > GRENZE.stand || b[0] !== ART_BAUSTAND) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  try {
    return { stand: v.getUint32(1, true), gastBis: v.getUint32(5, true),
             text: new TextDecoder("utf-8", { fatal: true }).decode(b.subarray(BAUSTAND_KOPF)) };
  } catch { return null; }
}

/**
 * Darf das Treff diese Nachricht weiterreichen? Es kennt keine Spiellogik, nur
 * Arten und Groessen: Text muss ein kleines JSON-Objekt sein, dessen Art nicht
 * dem Treff gehoert; binaer muss das erste Byte eine bekannte Art sein und die
 * Groesse zu ihr passen.
 */
export function weiterreichbar(daten: string | Uint8Array): boolean {
  if (typeof daten === "string") {
    const o = objekt(daten);
    return !!o && !TREFF_ARTEN.includes(o["art"] as string);
  }
  if (daten.length < 2) return false;
  if (daten[0] === ART_EINGABE) return daten.length <= GRENZE.eingabe;
  if (daten[0] === ART_STAND) return daten.length <= GRENZE.stand;
  if (daten[0] === ART_BAUSTAND) return daten.length > BAUSTAND_KOPF && daten.length <= GRENZE.stand;
  return false;
}
