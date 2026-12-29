/**
 * DER MITSCHNITT - dein Lauf, Bild fuer Bild, zum Nachspielen.
 *
 * Erlaubt vom Betreiber am 18.12.2026, nur im Entwicklungsbau. Taste M
 * startet, nochmal M beendet und laedt eine JSON-Datei herunter. Nichts
 * geht ins Netz.
 *
 * WARUM NICHT EINFACH DIE TASTEN JE 1/60 s?
 *
 * Ein Mensch spielt mit der Browserschleife. Deren Bilder sind nicht gleich
 * lang: 16,4 ms, 17,1 ms, ein Ruckler mit 41 ms. Die Szene rechnet mit
 * genau diesen Laengen (Uhr, Kahn, Klappe, Bremsen), und Arcade spart sie
 * zu festen Physikschritten an - in einem Bild faellt keiner, im naechsten
 * zwei. Wer dieselben Tasten mit festen 1/60 s abspielt, spielt einen
 * ANDEREN Lauf, der nur anfangs aehnlich aussieht. Darum steht je Bild
 * nicht nur, welche Tasten gedrueckt waren, sondern auch, wie lang es war.
 *
 * WANN BEGINNT DIE AUFNAHME?
 *
 * Mit einem Neustart der Szene, und das erste aufgezeichnete Bild ist das
 * erste nach create(). Mitten im Spiel anzufangen ginge nur mit einem
 * vollstaendigen Spielstand (Paket A3), den es noch nicht gibt: Fuechse,
 * Baelle, Kahn, Zufall, Zeitgeber - ein vergessenes Feld, und die Wiedergabe
 * waere still falsch. Ein Neustart dagegen ist genau der Anfang, den auch
 * jede Messung hat (Schema Abschnitt 1): create() mit bekanntem Startwert.
 * Den Startwert waehlt die Szene beim freien Spiel selbst; er wird nach dem
 * Neustart abgefragt und mitgeschrieben. Dazu der Physikrest (Arcade
 * `_elapsed`), der beim ersten Bild schon angespart ist.
 *
 * Abgegriffen wird am Ereignis `preupdate` der Szene, also vor `update()`
 * und vor der Physik desselben Bildes - mit genau der Bildlaenge, die beide
 * bekommen. Die Tastatur aendert sich in Phaser nur zwischen zwei Bildern
 * (KeyboardManager -> MANAGER_PROCESS beim DOM-Ereignis), nie mitten in
 * einem: Was hier gelesen wird, ist, was `gedrueckt()` im selben Bild sagt.
 */
import { type Folge, type Tasten, type FolgeAnschluss, type FolgeErgebnis,
         type FolgeOptionen, type FolgeLage, BILD_MS, abspielen, folgeAbspielen,
         folgeLeser, folgeVerdichten, folgeLaenge, tastenZeichen, zelleVon } from "./bot-folge";
import type { Ereignis } from "../logik/ereignisse";

export const MITSCHNITT_ART = "fehntjer-woelfe-mitschnitt";

export interface MitschnittDaten {
  art: typeof MITSCHNITT_ART;
  version: 1;
  level: string;
  levelPruefsumme: string;
  /** Wann aufgenommen (Ortszeit des Rechners, ISO). */
  zeitpunkt: string;
  startwert: number;
  start: {
    /** Immer "neustart": Aufnahme ab dem ersten Bild nach create(). */
    wie: "neustart";
    /** null = dort, wo create() den Wolf hinstellt - nicht eingesetzt. */
    startKachel: null;
    verwundbar: boolean;
    physikRest: number;
    /** Zu zweit aufgenommen? Fehlt bei einem Spieler (alte Mitschnitte). Abgespielt wird nur mit derselben Zahl. */
    spieler?: number;
  };
  bilder: number;
  dauerMs: number;
  /** Tasten je Bild, verdichtet wie eine Folge (Schema Abschnitt 1). */
  tasten: Folge;
  /** Die tatsaechliche Laenge jedes Bildes, unveraendert (volle Gleitkommazahl). */
  deltaMs: number[];
  /** Zwischenpruefsummen, um eine Abweichung zeitlich einzugrenzen. */
  pruefAlle: number;
  pruefsummen: string[];
  ende: {
    grund: "taste" | "nochmal" | "abruf" | "neustart";
    x: number | null; y: number | null; amBoden: boolean | null;
    zelle: string | null; pruefsumme: string | null;
    uhr: number | null; stuerze: number | null;
    /** Gelbe Karten JETZT - das Einsetzen nach einem Sturz setzt sie auf null. */
    karten: number | null;
    geschafft: boolean | null;
  };
  /** Das Ereignisbuch der Szene am Ende: wo du gestorben bist, getroffen wurdest, steckst. */
  ereignisse: Ereignis[];
  warnungen: string[];
}

/** Was die Szene fuer die Aufnahme hergeben muss. */
export interface MitschnittAnschluss {
  /** Die Ereignisse der Szene (sys.events) - sie ueberleben einen Neustart. */
  ereignisse: {
    on(e: string, f: (...a: never[]) => void): unknown;
    once(e: string, f: (...a: never[]) => void): unknown;
    off(e: string, f: (...a: never[]) => void): unknown;
  };
  neustarten(): void;
  /** Genau das, was `gedrueckt()` gerade sagen wuerde; zu zweit mit `zwei` fuer Spieler 2. */
  tasten(): Tasten & { nochmal: boolean };
  /** Wie viele Woelfe spielen. */
  spieler(): number;
  botAktiv(): boolean;
  startwert(): number;
  verwundbar(): boolean;
  physikRest(): number;
  lage(): FolgeLage;
  pruefsumme(): string;
  ereignisbuch(): Ereignis[];
  level: string;
  levelPruefsumme: string;
}

const PRUEF_ALLE = 60;

/**
 * Die Aufnahme. Lebt an der Szeneninstanz und damit ueber deren Neustart
 * hinweg - Phaser verwendet beim Neustart dieselbe Instanz wieder.
 */
export class Mitschnitt {
  private zustand: "aus" | "wartet" | "laeuft" = "aus";
  private daten: MitschnittDaten | null = null;
  private jeBild: string[] = [];
  private fremdBilder = 0;
  private letzterFertig: MitschnittDaten | null = null;
  /** War im laufenden Bild "nochmal" gedrueckt? */
  private nochmalImBild = false;
  /** Zustand nach einem Bild mit "nochmal" - falls die Szene daraufhin neu startet. */
  private endeVorgemerkt: MitschnittDaten["ende"] | null = null;
  private buchVorgemerkt: Ereignis[] | null = null;

  constructor(private a: MitschnittAnschluss,
              private beiEnde: (d: MitschnittDaten) => void = () => {}) {}

  get aktiv(): boolean { return this.zustand !== "aus"; }

  /** Der zuletzt beendete Mitschnitt. */
  letzter(): MitschnittDaten | null { return this.letzterFertig; }

  starten(): void {
    if (this.zustand !== "aus") return;
    this.zustand = "wartet";
    this.a.ereignisse.once("create", this.nachCreate);
    this.a.neustarten();
    // Gestartet wird nur im Entwicklungsbau (Taste M, Debug-Menue); die Konsole bleibt im Bau trotzdem stumm (ADR 0070).
    if (import.meta.env.DEV) console.info("[Mitschnitt] Neustart - Aufnahme beginnt mit dem ersten Bild.");
    anzeige("Mitschnitt läuft · M beendet");
  }

  private nachCreate = (): void => {
    if (this.zustand !== "wartet") return;
    this.zustand = "laeuft";
    this.jeBild = [];
    this.fremdBilder = 0;
    this.nochmalImBild = false;
    this.endeVorgemerkt = null;
    this.daten = {
      art: MITSCHNITT_ART, version: 1,
      level: this.a.level, levelPruefsumme: this.a.levelPruefsumme,
      zeitpunkt: ortszeit(new Date()),
      startwert: this.a.startwert(),
      start: { wie: "neustart", startKachel: null,
               verwundbar: this.a.verwundbar(), physikRest: 0,
               ...(this.a.spieler() > 1 ? { spieler: this.a.spieler() } : {}) },
      bilder: 0, dauerMs: 0, tasten: [], deltaMs: [],
      pruefAlle: PRUEF_ALLE, pruefsummen: [],
      ende: { grund: "abruf", x: null, y: null, amBoden: null, zelle: null,
              pruefsumme: null, uhr: null, stuerze: null, karten: null, geschafft: null },
      ereignisse: [],
      warnungen: [],
    };
    this.a.ereignisse.on("preupdate", this.vorBild);
    // Nach der Physik angemeldet, also nach deren postUpdate: Was hier
    // gelesen wird, ist der fertige Zustand des Bildes.
    this.a.ereignisse.on("postupdate", this.nachBild);
    // Jeder weitere Neustart beendet die Aufnahme - der eigene zum Start
    // ist hier schon vorbei.
    this.a.ereignisse.once("shutdown", this.beiShutdown);
  };

  private vorBild = (_zeit: number, deltaMs: number): void => {
    const d = this.daten;
    if (this.zustand !== "laeuft" || !d) return;
    const t = this.a.tasten();
    this.nochmalImBild = t.nochmal;
    this.endeVorgemerkt = null;
    this.buchVorgemerkt = null;
    const i = d.deltaMs.length;
    // Der Zustand NACH Bild i-1 - dieselbe Stelle, an der das Abspielen
    // nach seinem Bild i-1 nachsieht.
    if (i > 0 && i % PRUEF_ALLE === 0) d.pruefsummen.push(this.a.pruefsumme());
    if (i === 0) d.start.physikRest = this.a.physikRest();
    if (this.a.botAktiv()) this.fremdBilder++;
    this.jeBild.push(tastenZeichen(t));
    d.deltaMs.push(deltaMs);
  };

  /**
   * NOCHMAL (R) startet die Szene neu, mit neuem Startwert - was
   * danach kommt, ist ein anderer Lauf. Aber nicht jedes "nochmal" wirkt:
   * Waehrend der Wolf aus ist, kehrt update() vorher zurueck. Darum endet
   * die Aufnahme erst, wenn wirklich neu gestartet wird (`shutdown`), und
   * zwar mit dem Zustand nach dem Bild, in dem die Taste wirkte - hier
   * vorgemerkt, weil beim Abbau nichts mehr abzulesen ist.
   *
   * In der Wiedergabe kennt der Bot kein "nochmal"; das letzte Bild rechnet
   * dort zu Ende, was das Original nach dem Neustart-Befehl uebersprang
   * (Anzeige, Animation, Blickrichtung). Davon steht nichts in der
   * Pruefsumme, und danach kommt nichts mehr.
   */
  private nachBild = (): void => {
    if (this.zustand === "laeuft" && this.nochmalImBild) {
      this.endeVorgemerkt = this.endeLesen("nochmal");
      this.buchVorgemerkt = this.a.ereignisbuch().map((e) => ({ ...e }));
    }
  };

  private beiShutdown = (): void => {
    if (this.zustand !== "laeuft") return;
    this.beenden(this.endeVorgemerkt ? "nochmal" : "neustart");
  };

  private endeLesen(grund: MitschnittDaten["ende"]["grund"]): MitschnittDaten["ende"] {
    const l = this.a.lage();
    return { grund, x: +l.x.toFixed(2), y: +l.y.toFixed(2), amBoden: l.amBoden,
             zelle: zelleVon(l), pruefsumme: this.a.pruefsumme(), uhr: l.uhr,
             stuerze: l.stuerze, karten: l.treffer, geschafft: l.geschafft };
  }

  /**
   * Aufnahme beenden. Gibt die Daten zurueck (null, wenn nichts lief).
   * `melden` reicht sie an `beiEnde` weiter (im Spiel: herunterladen).
   */
  beenden(grund: MitschnittDaten["ende"]["grund"] = "abruf",
          melden = true): MitschnittDaten | null {
    const war = this.zustand;
    this.zustand = "aus";
    this.a.ereignisse.off("create", this.nachCreate);
    this.a.ereignisse.off("preupdate", this.vorBild);
    this.a.ereignisse.off("postupdate", this.nachBild);
    this.a.ereignisse.off("shutdown", this.beiShutdown);
    anzeige(null);
    const d = this.daten;
    this.daten = null;
    if (war !== "laeuft" || !d) return null;
    d.tasten = folgeVerdichten(this.jeBild);
    d.bilder = d.deltaMs.length;
    d.dauerMs = d.deltaMs.reduce((s, x) => s + x, 0);
    // Beim fremden Neustart steht die Welt schon halb abgebaut - dann wird
    // nichts mehr abgelesen, statt etwas Falsches abzulesen.
    if (grund === "nochmal" && this.endeVorgemerkt) {
      d.ende = this.endeVorgemerkt;
      d.ereignisse = this.buchVorgemerkt ?? [];
    } else if (grund !== "neustart" && grund !== "nochmal") {
      d.ende = this.endeLesen(grund);
      d.ereignisse = this.a.ereignisbuch().map((e) => ({ ...e }));
    } else {
      // Das Buch ist beim Abbau noch heil (create() leert es erst danach) -
      // es kommt mit, auch wenn der Ort nicht mehr abzulesen ist.
      d.ende.grund = "neustart";
      d.ereignisse = this.a.ereignisbuch().map((e) => ({ ...e }));
      d.warnungen.push("Aufnahme durch einen fremden Neustart beendet - keine Endpruefsumme.");
    }
    this.endeVorgemerkt = null;
    this.buchVorgemerkt = null;
    if (this.fremdBilder > 0)
      d.warnungen.push(`In ${this.fremdBilder} Bildern war ein Bot aktiv - aufgezeichnet `
        + `sind die Tasten, die er im Bild davor gesetzt hatte.`);
    this.letzterFertig = d;
    if (import.meta.env.DEV) console.info(`[Mitschnitt] beendet (${grund}): ${d.bilder} Bilder, `
      + `${(d.dauerMs / 1000).toFixed(1)} s, Startwert ${d.startwert}.`);
    if (melden) this.beiEnde(d);
    return d;
  }
}

/** Eine Datei daraus machen - im Browser, ohne Netz. */
export function mitschnittHerunterladen(d: MitschnittDaten): void {
  const blob = new Blob([JSON.stringify(d)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mitschnitt-${d.level}-${d.zeitpunkt.replace(/[:]/g, "-").slice(0, 19)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Eingelesene Daten pruefen, bevor sie abgespielt werden. */
export function mitschnittPruefen(d: unknown): MitschnittDaten {
  const m = d as Partial<MitschnittDaten> | null;
  if (!m || m.art !== MITSCHNITT_ART) throw new Error("Kein Mitschnitt (Feld 'art' fehlt oder falsch).");
  if (m.version !== 1) throw new Error(`Mitschnitt-Version ${String(m.version)} unbekannt.`);
  if (!Array.isArray(m.deltaMs) || !Array.isArray(m.tasten) || !m.start)
    throw new Error("Mitschnitt unvollstaendig (deltaMs, tasten oder start fehlt).");
  if (folgeLaenge(m.tasten) !== m.deltaMs.length)
    throw new Error(`Mitschnitt kaputt: ${folgeLaenge(m.tasten)} Tastenbilder, `
      + `aber ${m.deltaMs.length} Bildlaengen.`);
  return m as MitschnittDaten;
}

export interface MitschnittErgebnis extends FolgeErgebnis {
  vergleich: {
    /** Endpruefsumme wie bei der Aufnahme? */
    gleich: boolean | null;
    erwartet: string | null;
    /** Erste abweichende Zwischenpruefsumme (Bild), null = keine. */
    ersteAbweichungBild: number | null;
    /** Ereignisbuch wie bei der Aufnahme (Bild, Ort, Art, Grund)? */
    ereignisseGleich: boolean;
    levelGleich: boolean;
  };
}

/**
 * Bitgenau nachspielen: derselbe Startwert, derselbe Physikrest, dieselben
 * Bildlaengen, dieselben Tasten. Tod bricht nicht ab - der Mensch hat ja
 * auch weitergespielt.
 */
export async function mitschnittAbspielen(a: FolgeAnschluss, d: MitschnittDaten,
                                          levelPruefsumme: string,
                                          opt: FolgeOptionen = {}): Promise<MitschnittErgebnis> {
  const lesen = folgeLeser(d.tasten);
  const pruefAlle = opt.pruefAlle ?? d.pruefAlle;
  const e = await abspielen(a, {
    bilder: d.deltaMs.length,
    tasten: lesen,
    deltaMs: (i) => d.deltaMs[i]!,
  }, { kachel: null, physikRest: d.start.physikRest }, {
    abbrechenBeiTod: false, abbrechenBeiZiel: false, ...opt,
    startwert: d.startwert, verwundbar: d.start.verwundbar, pruefAlle,
  });
  let ab: number | null = null;
  if (pruefAlle === d.pruefAlle && e.pruefsummen) {
    for (let k = 0; k < d.pruefsummen.length; k++)
      if (e.pruefsummen[k] !== d.pruefsummen[k]) { ab = (k + 1) * pruefAlle; break; }
  }
  const levelGleich = levelPruefsumme === d.levelPruefsumme;
  if (!levelGleich)
    (e.warnungen ??= []).push(`Leveldaten geaendert (Aufnahme ${d.levelPruefsumme}, `
      + `jetzt ${levelPruefsumme}) - Abweichungen sind dann erwartbar.`);
  return { ...e, vergleich: {
    gleich: d.ende.pruefsumme === null ? null : e.endPruefsumme === d.ende.pruefsumme,
    erwartet: d.ende.pruefsumme, ersteAbweichungBild: ab, levelGleich,
    ereignisseGleich: JSON.stringify(e.ereignisse) === JSON.stringify(d.ereignisse ?? []) } };
}

/**
 * ALS FOLGE MIT FESTEN BILDERN - das Startgeruest fuer den Lerner.
 *
 * Bild j der Folge deckt die Spielzeit bis (j+1)/60 s; es bekommt die
 * Tasten des aufgezeichneten Bildes, in dem dieser Zeitpunkt liegt.
 * Spielzeit heisst hier, was die Szene selbst zaehlt: jede Bildlaenge auf
 * 50 ms gekappt (siehe `update()`).
 *
 * Das ist eine ANNAEHERUNG und kann nicht mehr sein: Schon das erste Bild
 * ist anders lang, und die Physik faellt in anderen Bildern. Wie lange sie
 * trotzdem dicht beim Original bleibt, misst `folgeGegenOriginal`.
 */
export function mitschnittAlsFolgeRechnen(d: MitschnittDaten): {
  folge: Folge; bilder: number; exaktBis: number; ruckler: number;
} {
  const lesen = folgeLeser(d.tasten);
  const ende: number[] = [];
  let s = 0, ruckler = 0;
  for (const ms of d.deltaMs) {
    if (ms > 50) ruckler++;
    s += Math.min(ms, 50);
    ende.push(s);
  }
  const n = Math.floor(s / BILD_MS + 1e-9);
  const jeBild: string[] = [];
  let k = 0;
  for (let j = 0; j < n; j++) {
    const t = (j + 1) * BILD_MS;
    while (k < ende.length - 1 && ende[k]! < t - 1e-9) k++;
    jeBild.push(tastenZeichen(lesen(k)));
  }
  /**
   * BITGLEICH nur, solange jedes Bild genau 1/60 s lang war und kein
   * Physikrest vorlag. Bei einem Menschen ist das praktisch nie der Fall -
   * die Zahl steht hier, damit niemand es annimmt.
   */
  let exaktBis = 0;
  if (d.start.physikRest === 0)
    while (exaktBis < d.deltaMs.length && d.deltaMs[exaktBis] === BILD_MS) exaktBis++;
  return { folge: folgeVerdichten(jeBild), bilder: n, exaktBis, ruckler };
}

/**
 * Wo laeuft die Folge dem Original davon? Beide Spuren nach Spielzeit
 * nebeneinandergelegt; das Original wird zwischen seinen Bildern linear
 * eingepasst. Abweichung heisst: mehr als `toleranz` Kacheln Abstand.
 */
export function folgeGegenOriginal(
  folge: NonNullable<FolgeErgebnis["spur"]>, original: NonNullable<FolgeErgebnis["spur"]>,
  toleranz = 0.25,
): { bild: number; sekunden: number; dx: number; dy: number } | null {
  let k = 0;
  for (const p of folge) {
    while (k < original.length - 1 && original[k + 1]!.uhr <= p.uhr) k++;
    const o0 = original[k], o1 = original[k + 1];
    if (!o0) return null;
    let ox = o0.x, oy = o0.y;
    if (o1 && o1.uhr > o0.uhr && p.uhr >= o0.uhr) {
      const f = Math.min(1, (p.uhr - o0.uhr) / (o1.uhr - o0.uhr));
      // Ueber einen Sprung im Ort (Einsetzen nach einem Sturz) wird nicht
      // eingepasst - sonst laege der Vergleichspunkt mitten in der Luft.
      if (Math.abs(o1.x - o0.x) < 1 && Math.abs(o1.y - o0.y) < 1) {
        ox = o0.x + (o1.x - o0.x) * f; oy = o0.y + (o1.y - o0.y) * f;
      }
    }
    const dx = p.x - ox, dy = p.y - oy;
    if (Math.abs(dx) > toleranz || Math.abs(dy) > toleranz)
      return { bild: p.bild, sekunden: +p.uhr.toFixed(3), dx: +dx.toFixed(3), dy: +dy.toFixed(3) };
  }
  return null;
}

/**
 * Die Folge erzeugen UND nachmessen, wie weit sie traegt: einmal das
 * Original nachspielen, einmal die Folge ab demselben Anfang, beide mit Spur.
 */
export async function mitschnittAlsFolgeMessen(a: FolgeAnschluss, d: MitschnittDaten,
                                               levelPruefsumme: string, toleranz = 0.25) {
  const r = mitschnittAlsFolgeRechnen(d);
  const original = await mitschnittAbspielen(a, d, levelPruefsumme,
                                             { spur: true, zellenAlle: 0 });
  const nach = await folgeAbspielen(a, null, r.folge, {
    startwert: d.startwert, verwundbar: d.start.verwundbar, zellenAlle: 0,
    abbrechenBeiTod: false, abbrechenBeiZiel: false, spur: true });
  const ab = folgeGegenOriginal(nach.spur ?? [], original.spur ?? [], toleranz);
  const kurz = (e: FolgeErgebnis) => ({ x: e.x, y: e.y, zelle: e.zelle, tode: e.tode,
                                        treffer: e.treffer, endPruefsumme: e.endPruefsumme });
  return {
    folge: r.folge, startKachel: null, startwert: d.startwert, bilder: r.bilder,
    exaktBis: r.exaktBis, ruckler: r.ruckler, toleranzKacheln: toleranz,
    /** null = bis zum Ende nie weiter als `toleranz` vom Original. */
    abweichungAb: ab,
    original: kurz(original), alsFolge: kurz(nach),
    hinweis: `Annaeherung: bitgleich nur die ersten ${r.exaktBis} Bilder. `
      + (ab ? `Ab Bild ${ab.bild} (${ab.sekunden} s Spielzeit) mehr als ${toleranz} `
            + `Kacheln vom Original entfernt.`
            : `Bis zum Ende nie mehr als ${toleranz} Kacheln vom Original entfernt.`),
  };
}

/** Ortszeit als ISO ohne Zeitzonenumrechnung - lesbar im Dateinamen. */
function ortszeit(t: Date): string {
  const z = (n: number) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${z(t.getMonth() + 1)}-${z(t.getDate())}T`
    + `${z(t.getHours())}:${z(t.getMinutes())}:${z(t.getSeconds())}`;
}

/**
 * Ein Hinweis im Fenster, ausserhalb des Spiels. Ein Text IN der Szene
 * haette die Anzeige-Liste der Aufnahme veraendert - harmlos, aber die
 * Wiedergabe haette ihn nicht, und "harmlos" will hier niemand pruefen
 * muessen.
 */
function anzeige(text: string | null): void {
  if (typeof document === "undefined") return;
  let el = document.getElementById("mitschnitt-anzeige");
  if (!text) { el?.remove(); return; }
  if (!el) {
    el = document.createElement("div");
    el.id = "mitschnitt-anzeige";
    el.style.cssText = "position:fixed;top:8px;right:8px;z-index:10;padding:4px 10px;"
      + "font:14px system-ui,sans-serif;color:#fff;background:#BF0B02;border-radius:4px;"
      + "pointer-events:none";
    document.body.appendChild(el);
  }
  el.textContent = `● ${text}`;
}
