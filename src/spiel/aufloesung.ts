/**
 * SCHARF ZEICHNEN AUF JEDEM BILDSCHIRM (ADR 0057).
 *
 * Das Spiel rechnet in 720 Spielpixeln Hoehe (logik/werte.ts, BILD), und bis
 * zum 24.12.2026 hatte der Canvas genau so viele Bildpunkte. Scale.FIT zog
 * ihn dann auf den Bildschirm: auf einem 1440p-Monitor, einem Tablet oder
 * einem Handy (devicePixelRatio 2-3) aufs Doppelte und mehr - alles weich,
 * die kleinen Woelfe im Menue Pixelbrei. Die Bilder selbst waren nie das
 * Problem: Wolf und Kulisse liegen im Atlas in doppelter Groesse (ZOOM 2).
 *
 * Jetzt bekommt der Canvas so viele Bildpunkte, wie er auf dem Geraet
 * wirklich hat (Faktor `f`, hoechstens 2 und hoechstens ~4,2 Megapixel),
 * und Phaser zeichnet in diesen groesseren Puffer - OHNE dass sich an den
 * Spielkoordinaten etwas aendert. Das geht eine Ebene unter den Kameras:
 *
 *   - Die Projektion rechnet weiter in Spielpixeln (Breite x 720). Nur der
 *     Ausschnitt des Puffers, in den sie zeichnet (viewport), und die
 *     Schere (scissor) werden fuer den Canvas mit f multipliziert -
 *     in DrawingContext.beginDraw, der einen Stelle, an der Phaser 4 seinen
 *     Zeichenzustand an WebGL gibt.
 *   - Kameras, Scroll, Zoom, Totzone, worldView, Eingabe (Scale Manager
 *     rechnet mit der Spielgroesse) bleiben Bit fuer Bit, wie sie waren:
 *     Die Moewe, die kommt, wenn man wegschaut (ADR 0042), sieht dieselbe
 *     Kamera wie vorher, und die Bestwege bleiben GLEICH.
 *   - Texte zeichnet Phaser auf eigene Leinwaende; die bekommen f als
 *     `resolution`, sonst blieben sie als Einzige weich.
 *
 * Warum nicht Kamera-Zoom (der uebliche Rat)? Dann aendern sich scrollX,
 * midPoint und die Folge-Rechnung der Kamera in ihren Zahlen, und an genau
 * denen haengen Spielstand, Koop-Kamera und das Verhalten der Gegner.
 *
 * Die Obergrenze: Ein Faktor 2 auf 1280 x 720 sind 3,7 Megapixel - so viel
 * zeichnet ein iPad von 2018 noch fluessig; ein breites Handybild (1680)
 * bekommt hoechstens 1,86.
 *
 * Kommt ein Geraet damit nicht mit (im Mittel unter 50 Bildern je Sekunde,
 * drei Sekunden lang), wird der Faktor stufenweise gesenkt (ADR 0063,
 * logik/bildrate.ts) - bis hinunter auf 1, und in dieser Sitzung nicht wieder
 * angehoben; unter 25 Bildern je Sekunde gleich auf 1 (ADR 0077). Ein Geraet
 * mit hoechstens 2 GB Speicher (navigator.deviceMemory) zeichnet von Anfang an
 * mit 1: So eines hat auch eine schwache Grafik, und gemessen zeichnete ein
 * nachgestelltes altes Tablet mit 1,5 nur halb so viele Bilder wie mit 1.
 * `?zeichnen=1` (oder 1.5, 2) setzt ihn fest, zum Vergleichen.
 */
import Phaser from "phaser";
import { Bildrate, bildrateZeile, Dauerrate, stufeDarunter } from "../logik/bildrate.js";
import { LANGSAM_FENSTER_MS } from "../logik/browser.js";
import { lupeFaktor } from "./hochkant-lupe.js";

const HOECHSTENS = 2;
const PIXEL_HOECHSTENS = 4.2e6;

let faktor = 1;
/** Bildpunkte je Spielpixel, wie gerade gezeichnet. */
export const aufloesung = (): number => faktor;

/** Was das Geraet zeigen koennte, ohne Obergrenze aus der Messung. */
let geraetFaktor = 1;
/** Obergrenze, seit das Geraet zu langsam war; Infinity: nie gesenkt. */
let gesenktAuf = Infinity;
/** Fester Faktor aus `?zeichnen=`, sonst null. */
const fest = ((): number | null => {
  const w = Number(new URLSearchParams(location.search).get("zeichnen"));
  return w >= 1 && w <= 3 ? w : null;
})();
const rate = new Bildrate();
/** Die Bildrate im Level ueber eine Minute, fuer den Tipp "anderer Browser" (ADR 0084). */
const dauer = new Dauerrate(LANGSAM_FENSTER_MS);
let mitWebgl = false;

/** Bilder je Sekunde im Mittel ueber eine Minute Spielzeit im Level; null, solange nicht so lange gespielt. */
export const bilderImLevel = (): number | null => dauer.bilderJeSekunde();
/** Zeichnet Phaser mit WebGL? Ohne (Canvas) ist das Spiel viel langsamer. */
export const zeichnetMitWebgl = (): boolean => mitWebgl;

/** Die Messzeile fuer die Debugzeilen. */
export const bildrateText = (): string =>
  bildrateZeile(rate.messung(), faktor, geraetFaktor, fest !== null ? "fest" : gesenktAuf < geraetFaktor ? "gesenkt" : "");

/** Wie viele Bildpunkte je Spielpixel das Geraet zeigen kann. */
function zielFaktor(spiel: Phaser.Game): number {
  const speicher = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof speicher === "number" && speicher <= 2) return 1;
  const { width: w, height: h } = spiel.scale.baseSize;
  // Hochkant vergroessert die Lupe der Elternseiten den Canvas per CSS (ADR 0107): Dann hat er entsprechend mehr Bildpunkte.
  const css = (spiel.scale.displaySize.width || w) * lupeFaktor();
  const f = Math.min(HOECHSTENS, (css * (window.devicePixelRatio || 1)) / w, Math.sqrt(PIXEL_HOECHSTENS / (w * h)));
  // Auf Viertel gerundet: Ein Fenster, das um ein paar Pixel wackelt, legt den Puffer nicht jedes Mal neu an.
  return Math.max(1, Math.round(f * 4) / 4);
}

/** Texte, die ohne eigene Angabe entstehen, in der Aufloesung des Puffers. Vor dem Start aufrufen. */
export function texteScharf(): void {
  const fabrik = Phaser.GameObjects.GameObjectFactory.prototype as unknown as {
    text: (this: unknown, x: number, y: number, t: string | string[], s?: Phaser.Types.GameObjects.Text.TextStyle) => Phaser.GameObjects.Text;
  };
  const text = fabrik.text;
  fabrik.text = function (x, y, t, s) { return text.call(this, x, y, t, s?.resolution ? s : { ...s, resolution: faktor }); };
}

type Form = { setupUniforms: (k: Kontext & { width: number; height: number }) => void;
  _fragToContext: Float32Array; programManager: { setUniform: (n: string, w: unknown) => void } };
type Kontext = { useCanvas: boolean; texture: unknown; state: { scissor: { box: number[] }; viewport: number[] }; beginDraw: () => void };

/** Nach dem Start (der Renderer muss stehen) einmal aufrufen. */
export function scharfZeichnen(spiel: Phaser.Game): void {
  const r = spiel.renderer;
  // Jedes gezeichnete Bild messen - aber nur aus Phasers eigener Schleife. Steht
  // sie still (ein Bot, online zu zweit), ruft eine andere Schleife `game.step`
  // mit einer festen Bilddauer auf; die sagt nichts ueber das Geraet. Online
  // misst darum spiel/fern-spiel.ts selbst und meldet ueber `bildGemessen`.
  // Gemessen wird `rawDelta`, nicht die Bilddauer, die STEP mitgibt: Die glaettet
  // Phaser (smoothStep) - nach dem Start und nach jedem Zurueckkommen 120 Bilder
  // lang hoechstens 16,7 ms, danach jedes Bild ueber 200 ms durch ein frueheres
  // ersetzt. Ein Tablet mit drei Bildern je Sekunde sah so eine halbe Minute lang
  // aus wie eines mit sechzig (gemessen am 29.12.2026, ADR 0077).
  messen = (ms: number): void => {
    // Die Dauerrate nur im Level: Das Menue zeichnet weniger und saehe zu gut aus.
    if (spiel.scene.isActive("probe")) dauer.bild(ms);
    senken(ms);
  };
  spiel.events.on(Phaser.Core.Events.STEP, () => {
    if (spiel.loop.running) messen(spiel.loop.rawDelta);
  });
  mitWebgl = r instanceof Phaser.Renderer.WebGL.WebGLRenderer;
  if (!(r instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;   // Canvas-Renderer: bleibt, wie er war

  const kontext = Object.getPrototypeOf(r.baseDrawingContext) as Kontext;
  const zeichnen = kontext.beginDraw;
  const formKlasse = Phaser.Renderer.WebGL.RenderNodes.BatchHandlerShape?.prototype as unknown as Partial<Form> | undefined;
  // Greift in Phaser-Innereien (4.3). Fehlt nach einem Update eine davon, bleibt
  // das Bild lieber wie frueher weich, als dass es falsch gezeichnet wird.
  if (typeof zeichnen !== "function" || typeof formKlasse?.setupUniforms !== "function"
    || !("useCanvas" in r.baseDrawingContext) || typeof r.snapshotArea !== "function") {
    // Nur im Entwicklungsbau laut (ADR 0070): Ein Phaser-Update faellt dort zuerst auf.
    if (import.meta.env.DEV) console.warn("aufloesung: Phaser sieht anders aus als erwartet - Canvas bleibt in Spielpixeln (ADR 0057).");
    return;
  }
  const mal = (b: number[]): number[] => {
    const x0 = Math.round(b[0]! * faktor), y0 = Math.round(b[1]! * faktor);
    return [x0, y0, Math.round((b[0]! + b[2]!) * faktor) - x0, Math.round((b[1]! + b[3]!) * faktor) - y0];
  };
  kontext.beginDraw = function (this: Kontext) {
    if (!this.useCanvas || faktor === 1) { zeichnen.call(this); return; }
    const s = this.state;
    r.glWrapper.update({ ...s, scissor: { ...s.scissor, box: mal(s.scissor.box) }, viewport: mal(s.viewport) } as never);
  };

  // Gezogene Linien (Graphics.strokePath) rechnen im Shader aus gl_FragCoord -
  // also aus BILDPUNKTEN - zurueck, wo sie sind. Ohne die Korrektur fehlten im
  // Vollbild-Zeichen je zwei Schenkel der Ecken (gesehen am 24.12.2026).
  const form = formKlasse as Form;
  const uniformen = form.setupUniforms;
  form.setupUniforms = function (this: Form, k) {
    uniformen.call(this, k);
    if (!k.useCanvas || faktor === 1) return;
    const f = this._fragToContext;
    f[0] = f[0]! / faktor;
    f[1] = f[1]! / faktor;
    this.programManager.setUniform("uFragToContext", f);
  };

  // Ein Ausschnitt (Druckkarte, szene-menue) wird in Spielpixeln verlangt, gelesen aus dem grossen Puffer.
  const ausschnitt = r.snapshotArea.bind(r);
  r.snapshotArea = (x, y, b, h, ...rest) => {
    const [x0, y0, b0, h0] = mal([x, y, b, h]);
    return ausschnitt(x0!, y0!, b0!, h0!, ...rest);
  };

  const anpassen = (): void => {
    geraetFaktor = zielFaktor(spiel);
    faktor = fest ?? Math.min(geraetFaktor, gesenktAuf);
    const b = Math.round(r.width * faktor), h = Math.round(r.height * faktor);
    const c = spiel.canvas;
    if (c.width !== b || c.height !== h) { c.width = b; c.height = h; }
    (r as unknown as { drawingBufferHeight: number }).drawingBufferHeight = r.gl.drawingBufferHeight;
  };
  // Nach dem Renderer: Der Scale Manager setzt den Canvas bei jeder Aenderung
  // auf die Spielgroesse zurueck und meldet dann RESIZE - hier wird er wieder gross.
  spiel.scale.on(Phaser.Scale.Events.RESIZE, anpassen);
  anpassen();

  senken = (ms: number): void => {
    rate.bild(ms);
    if (fest !== null || faktor <= 1 || !rate.zuLangsam()) return;
    gesenktAuf = rate.sehrLangsam() ? 1 : stufeDarunter(faktor);
    rate.neu();
    if (import.meta.env.DEV) console.info(`aufloesung: zu langsam, zeichne mit ${gesenktAuf} statt ${faktor} (ADR 0063).`);
    anpassen();
  };
}

let messen: (ms: number) => void = () => {};
/** Die Zeichenstufe senken, wenn das Geraet nicht mitkommt; nur mit WebGL. */
let senken: (ms: number) => void = () => {};

/**
 * Ein Bild, gezeichnet von einer eigenen Schleife (online zu zweit, fern-spiel.ts):
 * wie lange es seit dem letzten wirklich gedauert hat. Ohne diese Meldung sah die
 * Messung online nur die feste Schrittdauer, zeigte immer 60 Bilder je Sekunde und
 * senkte auf einem langsamen Handy nie den Faktor (gemessen am 29.12.2026).
 */
export function bildGemessen(ms: number): void { messen(ms); }
