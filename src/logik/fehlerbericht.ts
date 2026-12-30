/**
 * FEHLERBERICHTE (ADR 0088) - reine Rechnung, ohne Browser und ohne Phaser.
 *
 * Ein Fehler, der nur im gebauten Spiel auf einem bestimmten Geraet auftritt,
 * kam bisher nur bei uns an, wenn jemand den Fehlercode der Startwache
 * abfotografierte (ADR 0056, Nachtrag). Jetzt meldet das Spiel ihn selbst,
 * einmal, an den eigenen Dienst - mit so wenig wie moeglich:
 *
 *   text      die erste Zeile der Meldung, ohne Adressen, Pfade, Anfuehrungs-
 *             inhalte, Kennungen und ohne die Namen der Profile des Geraets
 *   stelle    Datei:Zeile:Spalte im gebauten Code, nur der Dateiname
 *   stapel    die obersten Stellen des Stapels, ebenso nur Dateiname und Stelle
 *   szene, zustand, level, modus     wo im Spiel
 *   stand, bau                       welcher Bau
 *   zeichner, textur, speicher       womit gezeichnet wird, wie viel Speicher
 *   browser, version, webview        Browserfamilie und Hauptversion
 *
 * Keine Profil-ID, kein Name, kein Spielstand, keine Geraete-ID, keine Adresse
 * der Seite. Dieselbe Pruefung (`berichtPruefen`) laeuft im Dienst noch einmal:
 * Was ein Geraet mehr schickt, wird dort verworfen, nicht gespeichert.
 *
 * Hier ohne Importe: Der Dienst (server/fehlerberichte.mjs) laedt die Datei
 * direkt.
 */

export const BERICHT_VERSION = 1;
/** Groesser darf ein Bericht nicht sein; der Dienst nimmt nicht mehr an. */
export const BERICHT_HOECHSTENS_BYTES = 4096;
/** So viele Berichte schickt ein Geraet hoechstens an einem Tag. */
export const TAGES_GRENZE = 5;
export const STAPEL_TIEFE = 5;
export const TEXT_LAENGE = 160;

/** fehler: window error; abgelehnt: unbehandelte Promise; webgl: Kontext weg und nicht zurueck; zeit: Start haengt. */
export const ARTEN = ["fehler", "abgelehnt", "webgl", "zeit"] as const;
export type Art = (typeof ARTEN)[number];
export const MODI = ["allein", "zuzweit", "online"] as const;
export type Modus = (typeof MODI)[number];
export const ZEICHNER = ["WebGL1", "WebGL2", "Canvas", "kein Canvas", "?"] as const;
export const BROWSER = ["Chrome", "Firefox", "Safari", "Edge", "Samsung", "Browser"] as const;
/** navigator.deviceMemory liefert nur diese Stufen (gerundet, nach oben bei 8 gekappt). */
const SPEICHER = [0.25, 0.5, 1, 2, 4, 8] as const;

export interface Bericht {
  readonly v: number;
  readonly art: Art;
  readonly text: string;
  readonly stelle: string;
  readonly stapel: readonly string[];
  readonly szene: string;
  readonly zustand: string;
  readonly level: string | null;
  readonly modus: Modus | null;
  readonly stand: string;
  readonly bau: string;
  readonly zeichner: string;
  readonly textur: number | null;
  readonly speicher: number | null;
  readonly browser: string;
  readonly version: number | null;
  readonly webview: boolean;
}

// --- SAEUBERN ----------------------------------------------------------------------

const regexText = (t: string): string => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Die erste Zeile, ohne Adressen und Pfade, ohne den Inhalt von Anfuehrungs-
 * zeichen (Chrome zitiert bei JSON-Fehlern den Text, der kaputt war - das kann
 * ein Name sein), ohne Kennungen aus Buchstaben und Ziffern (Profil-IDs) und
 * ohne `namen` (die Profile auf dem Geraet). Kurze Namen in einfachen
 * Anfuehrungszeichen bleiben: "reading 'name'" sagt, welches Feld fehlte.
 */
export function textSaeubern(text: string, namen: readonly string[] = [], laenge = TEXT_LAENGE): string {
  let t = String(text ?? "").split(/\r?\n/)[0]!;
  for (const n of [...namen].filter((n) => n && n.trim().length >= 3).sort((a, b) => b.length - a.length))
    t = t.replace(new RegExp(regexText(n.trim()), "gi"), "…");
  t = t
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S*/gi, "…")
    .replace(/\b(?:blob|data|about):\S*/gi, "…")
    .replace(/(?:[A-Za-z]:)?(?:[\\/][^\s\\/]+){2,}/g, "…")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "…")
    .replace(/"[^"]*"/g, "\"…\"")
    .replace(/„[^“]*“/g, "„…“")
    .replace(/'([^']*)'/g, (alles, innen: string) => (/\s/.test(innen) || innen.length > 32 ? "'…'" : alles))
    .replace(/\b(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{10,}\b/gi, "…")
    .replace(/\s+/g, " ").trim();
  return t.length > laenge ? `${t.slice(0, laenge - 1)}…` : t;
}

/** "index-Ab12.js:1:84213": nur der Dateiname, ohne Ordner, Abfrage und Anker. */
export function stelleText(datei: string | undefined | null, zeile?: number, spalte?: number): string {
  if (!datei) return "";
  const name = String(datei).split(/[?#]/)[0]!.split(/[\\/]/).pop() ?? "";
  if (!/^[\w.-]{1,80}$/.test(name)) return "";
  return `${name}:${Math.max(0, Math.floor(zeile ?? 0))}:${Math.max(0, Math.floor(spalte ?? 0))}`;
}

/** Die obersten Stellen eines Stapels (Chrome, Firefox, Safari schreiben ihn verschieden), je nur Datei und Stelle. */
export function stapelLesen(stapel: string | undefined | null, tiefe = STAPEL_TIEFE): string[] {
  const raus: string[] = [];
  for (const z of String(stapel ?? "").split("\n")) {
    const m = /(\S+?):(\d+):(\d+)\)?\s*$/.exec(z);
    const s = m ? stelleText(m[1]!.replace(/^.*?@/, "").replace(/^\(/, ""), Number(m[2]), Number(m[3])) : "";
    if (s) raus.push(s);
    if (raus.length >= tiefe) break;
  }
  return raus;
}

/** Browserfamilie, Hauptversion und ob es eine Android-WebView ist - aus der Kennung des Browsers. */
export function browserAus(ua: string): { browser: string; version: number | null; webview: boolean } {
  const zahl = (re: RegExp): number | null => { const m = re.exec(ua); return m ? Number(m[1]) : null; };
  const webview = /; wv\)/.test(ua);
  if (/SamsungBrowser\//.test(ua)) return { browser: "Samsung", version: zahl(/SamsungBrowser\/(\d+)/), webview };
  if (/Edg(?:A|iOS)?\//.test(ua)) return { browser: "Edge", version: zahl(/Edg(?:A|iOS)?\/(\d+)/), webview };
  if (/Firefox\/|FxiOS\//.test(ua)) return { browser: "Firefox", version: zahl(/(?:Firefox|FxiOS)\/(\d+)/), webview };
  if (/Chrome\/|CriOS\//.test(ua)) return { browser: "Chrome", version: zahl(/(?:Chrome|CriOS)\/(\d+)/), webview };
  if (/Safari\//.test(ua)) return { browser: "Safari", version: zahl(/Version\/(\d+)/), webview };
  return { browser: "Browser", version: null, webview };
}

// --- PRUEFEN (Geraet und Dienst) -----------------------------------------------------

const wort = (v: unknown, re: RegExp, sonst: string): string => (typeof v === "string" && re.test(v) ? v : sonst);
const ganz = (v: unknown, bis: number): number | null =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= bis ? v : null;
const aus = <T extends string>(v: unknown, liste: readonly T[]): T | null => (liste.includes(v as T) ? v as T : null);

/**
 * Nimmt nur die bekannten Felder, jedes in seiner Form, gekuerzt. Was fehlt,
 * bekommt einen neutralen Wert; ohne Art oder Text ist es kein Bericht (null).
 * Der Text wird noch einmal gesaeubert - ein Geraet mit altem oder fremdem
 * Code soll keine Adresse in die Datenbank bringen.
 */
export function berichtPruefen(roh: unknown): Bericht | null {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const r = roh as Record<string, unknown>;
  const art = aus(r.art, ARTEN);
  const text = typeof r.text === "string" ? textSaeubern(r.text) : "";
  if (r.v !== BERICHT_VERSION || !art || !text) return null;
  const sp = typeof r.speicher === "number" && Number.isFinite(r.speicher) && r.speicher > 0 ? r.speicher : null;
  const speicher = sp === null ? null : SPEICHER.reduce<number>((a, b) => (Math.abs(b - sp) < Math.abs(a - sp) ? b : a), SPEICHER[0]);
  const STELLE = /^[\w.-]{1,80}:\d{1,7}:\d{1,7}$/;
  return {
    v: BERICHT_VERSION,
    art,
    text,
    stelle: wort(r.stelle, STELLE, ""),
    stapel: Array.isArray(r.stapel) ? r.stapel.filter((s): s is string => typeof s === "string" && STELLE.test(s)).slice(0, STAPEL_TIEFE) : [],
    szene: wort(r.szene, /^[a-z0-9-]{1,20}$/, "?"),
    zustand: wort(r.zustand, /^[a-z0-9-]{1,20}$/, "?"),
    level: typeof r.level === "string" && /^[a-z0-9-]{1,30}$/.test(r.level) ? r.level : null,
    modus: aus(r.modus, MODI),
    stand: wort(r.stand, /^\d{4}-\d{2}-\d{2}$/, "?"),
    bau: wort(r.bau, /^[\w.-]{1,40}$/, "?"),
    zeichner: aus(r.zeichner, ZEICHNER) ?? "?",
    textur: ganz(r.textur, 65536),
    speicher,
    browser: aus(r.browser, BROWSER) ?? "Browser",
    version: ganz(r.version, 999),
    webview: r.webview === true,
  };
}

/**
 * Wonach der Dienst zusammenfasst: derselbe Fehler an derselben Stelle im
 * selben Bau ist EIN Eintrag mit Zaehler. Zahlen im Text werden gleich gemacht
 * ("index 12" und "index 13" sind derselbe Fehler).
 */
export function schluesselText(b: Pick<Bericht, "text" | "stelle" | "stand">): string {
  const normal = b.text.toLowerCase().replace(/\d+/g, "0").replace(/\s+/g, " ").trim();
  return `${normal}|${b.stelle}|${b.stand}`;
}

// --- TAGESGRENZE (Geraet) ------------------------------------------------------------

export interface TagesZaehler { readonly tag: string; readonly n: number }

/** Der gemerkte Zaehler; Kaputtes oder ein anderer Tag heisst: heute noch nichts. */
export function zaehlerLesen(text: string | null, heute: string): TagesZaehler {
  try {
    const z = JSON.parse(text ?? "null") as Partial<TagesZaehler> | null;
    if (z && z.tag === heute && Number.isInteger(z.n) && (z.n as number) >= 0) return { tag: heute, n: z.n as number };
  } catch { /* kaputt */ }
  return { tag: heute, n: 0 };
}

/** Darf heute noch einer raus? Dann der Zaehler danach, sonst null. */
export function zaehlerWeiter(z: TagesZaehler, grenze = TAGES_GRENZE): TagesZaehler | null {
  return z.n < grenze ? { tag: z.tag, n: z.n + 1 } : null;
}

/** "2026-12-30" in der Ortszeit des Geraets. */
export const tagVon = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
