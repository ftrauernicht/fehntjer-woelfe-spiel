/**
 * ALS APP AUF DEM GERAET (ADR 0079) - reine Rechnung, ohne Browser.
 *
 * Was der Browser kann und wie das Geraet gerade laeuft, misst spiel/app.ts;
 * hier steht nur, was daraus folgt: welcher Weg zur App passt, ob das Spiel
 * von sich aus fragt, und ob es schon als App laeuft. So laesst sich jede
 * Kombination ohne Browser pruefen (werkzeug/app-pruefen.mjs, Teil 1).
 */

/**
 * WIE KOMMT DAS SPIEL AUF DEN HOME-BILDSCHIRM?
 *
 *   knopf        Chrome, Edge, Samsung Internet: Der Browser bietet die Installation
 *                an (beforeinstallprompt), und ein Knopf im Spiel loest sie aus.
 *   ipad/iphone  Safari auf iPad oder iPhone: kein Knopf moeglich. Eine Bildanleitung
 *                zeigt "Teilen", dann "Zum Home-Bildschirm".
 *   ios-anderer  ein anderer Browser oder eine App-Ansicht auf iPad/iPhone: Am
 *                einfachsten geht es in Safari.
 *   menue        sonst: Viele Browser haben einen Eintrag im eigenen Menue, das
 *                Spiel kann ihn nicht ausloesen.
 *   eingebettet  das Spiel steht als Rahmen in einer anderen Seite (Vereinsseite):
 *                Installieren geht nur auf der Seite des Spiels selbst.
 */
export type AppWeg = "knopf" | "ipad" | "iphone" | "ios-anderer" | "menue" | "eingebettet";

export interface Geraet {
  /** navigator.userAgent */
  readonly ua: string;
  /** navigator.maxTouchPoints: Ein iPad meldet sich seit iPadOS 13 als Mac, aber mit Touch. */
  readonly beruehrungen: number;
  /** Hat der Browser die Installation angeboten (beforeinstallprompt abgefangen)? */
  readonly knopf: boolean;
  /** Laeuft das Spiel in einem Rahmen einer anderen Seite? */
  readonly eingebettet: boolean;
}

/** Andere Browser auf iPad und iPhone tragen ihren Namen im UA; Safari nur "Safari/". */
const IOS_FREMD = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|YaBrowser|DuckDuckGo|Instagram|FBAN|FBAV|Line\//;

export function wegErkennen(g: Geraet): AppWeg {
  if (g.eingebettet) return "eingebettet";
  // iOS vor dem Knopf: Dort gibt es den Knopf nie, und ein Chrome, das nur ein iPhone
  // vorspielt (Pruefung), soll die Anleitung zeigen wie das echte Geraet.
  const iphone = /iPhone|iPod/.test(g.ua);
  const ipad = /iPad/.test(g.ua) || (/Macintosh/.test(g.ua) && g.beruehrungen > 1);
  if (iphone || ipad) return /Safari\//.test(g.ua) && !IOS_FREMD.test(g.ua) ? (iphone ? "iphone" : "ipad") : "ios-anderer";
  return g.knopf ? "knopf" : "menue";
}

/** Auf welchen Wegen das Spiel von sich aus fragt: nur, wo ein Tipp (oder zwei Bilder) genuegen. */
export const ANGEBOT_WEGE: readonly AppWeg[] = ["knopf", "ipad", "iphone"];

export interface AngebotLage {
  /** Der Hauptzeiger ist ein Finger (pointer: coarse): Tablet oder Handy. */
  readonly touch: boolean;
  readonly installiert: boolean;
  readonly weg: AppWeg;
  /** Endgueltig beantwortet (Einstellungen, appGefragt)? */
  readonly gefragt: boolean;
  /** Beim ersten Mal "Spaeter" gesagt, bei so vielen geschafften Leveln (Einstellungen, appSpaeter); 0: nie. */
  readonly spaeter: number;
  /** Wie viele Level hat das aktive Profil geschafft? */
  readonly geschafft: number;
  /** Laeuft der Service Worker? Ohne ihn startet die App nicht ohne Internet. */
  readonly offline: boolean;
}

/** Nach "Spaeter" kommt das Angebot noch einmal, sobald so viele Level mehr geschafft sind. */
export const NOCHMAL_NACH = 2;

/**
 * FRAGT DAS SPIEL VON SICH AUS? Nur auf Tablet und Handy, nur wenn es noch nicht
 * als App laeuft, und erst wenn ein Level geschafft ist: Vor dem ersten Spielen
 * steht nichts im Weg, und wer ein Level geschafft hat, kommt wieder - dann lohnt
 * das Symbol. Ohne Service Worker nicht: Dann hielte die App ihr Versprechen
 * "auch ohne Internet" nicht.
 *
 * Hoechstens zweimal: Hat ein Kind beim ersten Mal "Spaeter" getippt, kommt das
 * Angebot zwei Level danach noch einmal, damit die Eltern es zu sehen bekommen.
 * Jede andere Antwort, und jede Antwort beim zweiten Mal, ist endgueltig.
 */
export function angebotZeigen(l: AngebotLage): boolean {
  const reif = l.spaeter > 0 ? l.geschafft >= l.spaeter + NOCHMAL_NACH : l.geschafft > 0;
  return l.touch && !l.installiert && !l.gefragt && reif && l.offline && ANGEBOT_WEGE.includes(l.weg);
}

export interface Anzeige {
  /** matchMedia: display-mode fullscreen, standalone oder minimal-ui */
  readonly appModus: boolean;
  /** navigator.standalone (nur Safari auf iPad und iPhone) */
  readonly standalone: boolean | undefined;
  /** document.fullscreenElement gesetzt: Vollbild ueber den Knopf, nicht als App */
  readonly vollbild: boolean;
}

/**
 * LAEUFT DAS SPIEL ALS APP? `display-mode: fullscreen` gilt in Chrome auch fuer
 * eine Webseite im Vollbild - und das Spiel geht beim ersten Tippen ins Vollbild
 * (spiel/vollbild.ts). Darum zaehlt der Modus nur ohne Vollbild-Element; die App
 * selbst hat keins, sie ist von Anfang an randlos.
 */
export function alsAppErkannt(a: Anzeige): boolean {
  return a.standalone === true || (a.appModus && !a.vollbild);
}

export interface Plattform {
  /** navigator.userAgent */
  readonly ua: string;
  /** navigator.userAgentData?.platform (nur Chrome und Verwandte), sonst null */
  readonly uaPlattform: string | null;
  /** navigator.platform, etwa "Linux armv81" */
  readonly plattform: string;
  /** navigator.maxTouchPoints */
  readonly beruehrungen: number;
}

/**
 * IST DAS EIN ANDROID-GERAET? Fuer den Hinweis zu Google Family Link (ADR 0105):
 * Nur auf Android laeuft die App in Chrome und haengt an dessen Freigabe.
 *
 * Meist steht "Android" in der Kennung. Chrome auf groesseren Tablets zeigt
 * aber von sich aus die Desktop-Ansicht und nennt sich dann "X11; Linux x86_64".
 * Dann verraten es die Marken-Angaben oder `navigator.platform` (ARM) zusammen
 * mit einem Touchschirm. Ein Linux-Rechner mit x86 zaehlt nicht.
 */
export function androidErkannt(p: Plattform): boolean {
  if (/Android/.test(p.ua) || p.uaPlattform === "Android") return true;
  return /Linux/.test(p.ua) && !/CrOS/.test(p.ua) && /^Linux (arm|aarch64)/i.test(p.plattform) && p.beruehrungen > 0;
}
