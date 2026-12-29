/**
 * TIPP "ANDERER BROWSER" (ADR 0084) - reine Rechnung, ohne Browser.
 *
 * Manche Tablets haben als Standardbrowser nur eine duenne Huelle um die
 * Android System WebView (LineageOS: Jelly). Dort ruckelt das Spiel eher, und
 * eine Installation als App gibt es nicht. Chrome oder Firefox auf demselben
 * Geraet koennen beides besser. Das sagt das Spiel den Eltern einmal, als
 * reine Information.
 *
 * Konservativ: Lieber gar kein Tipp als ein falscher. Der Tipp kommt nur, wenn
 *   - der Browser erkennbar eine WebView oder ein Ableger davon ist, oder
 *   - er sich nicht einordnen laesst UND ein Befund dazukommt (das Spiel braucht
 *     etwas, das fehlt, oder es lief eine Minute Spielzeit deutlich langsam),
 * und nie, wenn der Browser ohnehin einer der guten ist, das Geraet ein iPhone
 * oder iPad ist (dort nutzt jeder Browser WebKit) oder der Browser die
 * Installation angeboten hat. Ein Tipp ohne Handlungsmoeglichkeit ("das Geraet
 * ist etwas langsam") kommt nie.
 *
 * Gemessen wird in spiel/browser-tipp.ts; hier steht nur, was daraus folgt.
 * Nichts davon verlaesst das Geraet.
 */
import type { AppWeg } from "./app.js";

/**
 *   apple    iPhone oder iPad: Jeder Browser dort ist WebKit, ein anderer hilft nicht.
 *   gut      Chrome, Firefox, Samsung Internet, Edge, Opera, Safari am Mac und andere
 *            mit eigenem Namen: kein Tipp, egal wie es laeuft.
 *   schwach  erkennbar eine WebView oder eine App, die sich als Chrome ausgibt.
 *   unklar   laesst sich nicht sicher einordnen: Tipp nur mit einem Befund dazu.
 */
export type BrowserArt = "apple" | "gut" | "schwach" | "unklar";

export interface BrowserMerkmale {
  /** navigator.userAgent */
  readonly ua: string;
  /** navigator.maxTouchPoints: Ein iPad meldet sich als Mac, aber mit Touch. */
  readonly beruehrungen: number;
  /**
   * navigator.userAgentData.brands (nur die Namen); null, wenn es das nicht gibt.
   * Chrome nennt sich dort "Google Chrome", eine WebView "Android WebView".
   */
  readonly marken: readonly string[] | null;
  /** isSecureContext: Nur dort gibt es userAgentData. */
  readonly sicher: boolean;
}

/** Browser mit eigenem Namen im UA: alle gut, alle koennen das Spiel als App ablegen oder bringen es im Menue mit. */
const GUT_IM_UA = /Firefox\/|SamsungBrowser\/|EdgA?\/|OPR\/|YaBrowser\//;
/** Namen in userAgentData.brands, hinter denen ein ganzer Browser steht. */
const GUT_MARKEN = ["Google Chrome", "Microsoft Edge", "Opera", "Samsung Internet", "Brave", "Yandex", "Vivaldi"];
/** Seit dieser Fassung hat Chrome navigator.userAgentData (sichere Seiten). */
export const CHROME_MIT_MARKEN = 90;

/** Wie gut passt der Browser zum Spiel? Siehe BrowserArt. */
export function browserEinschaetzen(m: BrowserMerkmale): BrowserArt {
  const ua = m.ua;
  if (/iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && m.beruehrungen > 1)) return "apple";
  if (GUT_IM_UA.test(ua)) return "gut";
  // Die WebView sagt es selbst: "; wv)" im Geraeteteil, oder "Version/4.0" vor "Chrome/".
  if (/; wv\)/.test(ua) || /Version\/[\d.]+ Chrome\//.test(ua)) return "schwach";
  if (m.marken?.includes("Android WebView")) return "schwach";
  const chrome = /Chrome\/(\d+)/.exec(ua);
  if (chrome) {
    // Jelly (LineageOS) streicht "; wv" und "Version/4.0" und sieht dann aus wie Chrome.
    // Ein echtes Chrome ab Fassung 90 hat auf einer sicheren Seite aber immer seine
    // Marken; fehlen sie, hat eine App den UA selbst gesetzt.
    if (Number(chrome[1]) < CHROME_MIT_MARKEN || !m.sicher) return "unklar";
    if (!m.marken || m.marken.length === 0) return "schwach";
    return m.marken.some((n) => GUT_MARKEN.includes(n)) ? "gut" : "unklar";
  }
  // Der alte Android-Browser vor Chrome: "Version/4.0 Mobile Safari" ohne "Chrome/".
  if (/Android/.test(ua) && /Version\/[\d.]+/.test(ua)) return "schwach";
  // Safari am Mac.
  if (/Macintosh/.test(ua) && /Version\/[\d.]+.*Safari\//.test(ua)) return "gut";
  return "unklar";
}

/** Was das Spiel braucht oder nutzt und der Browser vielleicht nicht kann. */
export interface Faehigkeiten {
  /** Phaser zeichnet mit WebGL. Ohne zeichnet er auf Canvas, und das ist viel langsamer. */
  readonly webgl: boolean;
  /** Service Worker: ohne ihn kein Spiel ohne Internet und keine App. */
  readonly serviceWorker: boolean;
}

/** Ueber so viel Spielzeit wird die Bildrate gemittelt (logik/bildrate.ts, Dauerrate). */
export const LANGSAM_FENSTER_MS = 60_000;
/** Im Mittel weniger Bilder je Sekunde als das: deutlich zu langsam. */
export const LANGSAM_BILDER = 45;
/**
 * So lange nach dem Start wartet das Spiel auf die Meldung des Browsers, dass er
 * installieren kann (beforeinstallprompt). Chrome meldet sich, wenn die Seite
 * 30 Sekunden zu sehen war und einmal angetippt wurde.
 */
export const WARTEN_MS = 45_000;

export interface TippBefund {
  readonly art: BrowserArt;
  readonly faehig: Faehigkeiten;
  /** Bilder je Sekunde im Mittel ueber LANGSAM_FENSTER_MS Spielzeit; null: noch nicht so lange gemessen. */
  readonly bilderJeSekunde: number | null;
  /** Der Weg zur App (logik/app.ts): "menue" heisst kein Knopf, kein iPhone, kein Rahmen. */
  readonly weg: AppWeg;
  readonly installiert: boolean;
}

/**
 * PASST DER TIPP ZU DIESEM BROWSER? Fuer die Seite unter "Fuer Erwachsene", wo
 * er dann dauerhaft steht, und als erste Bedingung fuer das einmalige Zeigen.
 */
export function browserTippPasst(b: TippBefund): boolean {
  if (b.installiert || b.weg !== "menue") return false;
  if (b.art === "schwach") return true;
  if (b.art !== "unklar") return false;
  const fehlt = !b.faehig.webgl || !b.faehig.serviceWorker;
  const langsam = b.bilderJeSekunde !== null && b.bilderJeSekunde < LANGSAM_BILDER;
  return fehlt || langsam;
}

export interface TippLage extends TippBefund {
  /** Der Hauptzeiger ist ein Finger: Tablet oder Handy. */
  readonly touch: boolean;
  /** Schon einmal gezeigt (Einstellungen, browserTippGezeigt)? */
  readonly gezeigt: boolean;
  /** Ist auf diesem Geraet schon ein Level geschafft? Wie beim App-Angebot. */
  readonly geschafft: boolean;
  /** Seit dem Start mindestens WARTEN_MS vergangen, ohne dass der Browser die Installation angeboten hat. */
  readonly gewartet: boolean;
}

/**
 * ZEIGT DAS SPIEL DEN TIPP VON SICH AUS? Wie das App-Angebot nur am Tablet oder
 * Handy, einmal, nach dem ersten geschafften Level. Ist ein Installationsweg da,
 * kommt stattdessen das App-Angebot (dann ist der Weg nicht "menue").
 */
export function browserTippZeigen(l: TippLage): boolean {
  return l.touch && !l.gezeigt && l.geschafft && l.gewartet && browserTippPasst(l);
}
