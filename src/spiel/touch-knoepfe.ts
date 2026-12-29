/**
 * DIE TOUCH-STEUERUNG - Knoepfe ueber dem Spiel fuer Tablets (Plan, Stufe 2).
 *
 * Feste Knoepfe statt eines Joysticks: Bei Plattformspielen treffen Finger
 * getrennte Richtungsfelder besser als einen Stick
 * (wissen/2026-12-23-menue-profile-datenschutz-touch.md). Links unten
 * laufen und hocken, rechts unten springen und treten, oben rechts klein
 * "nochmal" und "zurueck", am Ziel "weiter".
 *
 * Jedes Bild wird neu gerechnet, welcher Knopf unter einem Finger liegt.
 * So wechselt ein Finger, der von links nach rechts rutscht, die Richtung,
 * ohne abzuheben - wie auf einem echten Steuerkreuz. Gezaehlt wird dabei nur
 * ein Finger, den der Browser noch auf dem Glas fuehrt (`fingerLiegt`): Ein
 * Zeiger, dessen Loslassen verloren ging, drueckt sonst ewig weiter.
 *
 * Sichtbar ist die Steuerung, solange mit dem Finger gespielt wird
 * (spiel/eingabeart.ts): auf einem Handy oder Tablet von Anfang an, sonst ab
 * der ersten Beruehrung. Sie verschwindet, sobald jemand eine Taste oder das
 * Gamepad drueckt. Die Einstellung kann das erzwingen (`modus`).
 *
 * ZWEI GRUPPEN. Die Steuerknoepfe (laufen, hocken, springen, treten) folgen der
 * Einstellung. ?, ↻ und ☰ (und ▶▶ am Ziel) stehen da, sobald mit dem Finger
 * gespielt wird - auch bei "Aus". Ein Kind hatte "Aus" gewaehlt und stand auf
 * dem Tablet ohne einen einzigen Knopf im Level: kein Weg zurueck ins Menue,
 * und die Einstellung blieb gespeichert (Testrunde 29.12.2026). "Aus" nimmt
 * darum nur noch die Steuerknoepfe weg.
 */
import Phaser from "phaser";
import type { Schalter } from "../logik/eingabe.js";
import { eingabeBewachen, fingerLiegt, type TouchQuelle } from "./eingabe-quellen.js";
import type { TouchWahl } from "../logik/einstellungen.js";
import { einstellungen } from "./einstellungen.js";
import { beiWechsel, eingabeart } from "./eingabeart.js";

export type TouchModus = TouchWahl;

/** Die Einstellung "Touch" aus dem Einstellungsmenue (spiel/einstellungen.ts). */
export const touchModusLesen = (): TouchModus => einstellungen().touch;

/** Was die Knoepfe oben rechts und am Ziel ausloesen - keine Spieleingabe. */
export type TouchBefehl = "nochmal" | "auswahl" | "weiter" | "auftrag";

interface Knopf {
  was: Schalter | TouchBefehl; x: number; y: number; r: number;
  bild: Phaser.GameObjects.Container; kreis: Phaser.GameObjects.Arc;
}

const TIEFE = 120;
/** Etwas groesser als gezeichnet: Kinderfinger treffen nicht auf den Punkt. */
const GNADE = 1.5;
/**
 * In Ruhe nur ein Ring mit einem Hauch Fuellung: Voll gefuellte Kreise nahmen auf dem Handy zu
 * viel vom Bild (Rueckmeldung 24.12.2026). Getroffen wird trotzdem grosszuegig (GNADE).
 *
 * Bis zum 28.12.2026 war dafuer der ganze Knopf halb durchsichtig (0,55) - mit ihm das
 * Zeichen, und den Sprungpfeil fand am Handy niemand mehr. Jetzt bleibt nur die FLAECHE
 * zurueckhaltend; Ring und Zeichen sind voll deckend weiss mit dunklem Rand, so stehen sie
 * auf hellem Himmel wie auf dunkler Erde. Das Bild dahinter verdecken sie kaum mehr als vorher:
 * Ein Ring und ein Zeichen sind wenig Flaeche.
 */
const RUHE = 0.92, GEDRUECKT = 1;
/** Die Steuerknoepfe; alles andere ist Bedienung (?, ↻, ☰, ▶▶). */
const STEUER: ReadonlySet<Knopf["was"]> = new Set<Schalter>(["links", "rechts", "hocken", "springen", "schiessen"]);
const FUELLUNG_RUHE = 0.2;
const WEISS = 0xffffff, DUNKEL = 0x18181b, ROT = 0xbf0b02;
/** Ring: weiss, innen und aussen ein duenner dunkler Saum gegen hellen Himmel. */
const RING = 4, SAUM = 1.5;
/**
 * Die Zeichen der Spielknoepfe als Flaechen (je Punktfolge, Einheit: Radius). Als Schriftzeichen
 * hingen sie an der Schrift des Geraets: "⤒" war duenn und klein und fehlt mancher Schrift ganz.
 * Der Sprung ist ein dicker Pfeil nach oben - anders als die drei Laufdreiecke, damit man ihn
 * nicht mit "nach rechts" verwechselt.
 */
export const ZEICHEN: Partial<Record<Schalter, ReadonlyArray<readonly [number, number]>>> = {
  links: [[-0.44, 0], [0.3, -0.42], [0.3, 0.42]],
  rechts: [[0.44, 0], [-0.3, -0.42], [-0.3, 0.42]],
  hocken: [[0, 0.42], [-0.44, -0.3], [0.44, -0.3]],
  springen: [[0, -0.56], [0.46, -0.04], [0.18, -0.04], [0.18, 0.46], [-0.18, 0.46], [-0.18, -0.04], [-0.46, -0.04]],
};

/** Ein Zeichen aus ZEICHEN, weiss mit dunklem Rand, um (x, y) bei Radius r. Auch fuer die Hilfe im Menue. */
export function zeichenMalen(g: Phaser.GameObjects.Graphics, form: ReadonlyArray<readonly [number, number]>,
                             x: number, y: number, r: number): Phaser.GameObjects.Graphics {
  const punkte = form.map(([a, b]) => new Phaser.Math.Vector2(x + a * r, y + b * r));
  return g.fillStyle(WEISS, 1).lineStyle(Math.max(2.5, r * 0.07), DUNKEL, 0.9)
    .fillPoints(punkte, true).strokePoints(punkte, true, true);
}

export class TouchKnoepfe {
  private knoepfe: Knopf[] = [];
  /** Stehen ?, ↻ und ☰ da? Dann redet der Hinweis von Knoepfen statt Tasten. */
  private bedienung = false;
  /** Stehen die Steuerknoepfe da? */
  private steuer = false;
  get sichtbar(): boolean { return this.bedienung; }
  get steuerSichtbar(): boolean { return this.steuer; }
  private befehle = new Set<TouchBefehl>();

  constructor(private szene: Phaser.Scene, private quelle: TouchQuelle, modus: TouchModus,
              private amZiel: () => boolean) {
    // Mehrere Finger zugleich: laufen, springen und treten.
    szene.input.addPointer(3);
    // haupt.ts hat das schon getan; hier, falls eine andere Seite die Knoepfe zeigt.
    eingabeBewachen(szene.game);
    // Die vier Spielknoepfe zeichnen ihr Zeichen selbst (ZEICHEN); hier steht es nur zum Lesen.
    this.knopf("links", 54, "◀");
    this.knopf("rechts", 54, "▶");
    this.knopf("hocken", 42, "▼");
    this.knopf("springen", 68, "⬆");
    this.knopf("schiessen", 50, "ball");
    this.knopf("auftrag", 30, "?");
    this.knopf("nochmal", 30, "↻");
    this.knopf("auswahl", 30, "☰");
    this.knopf("weiter", 80, "▶▶");
    // Rechts haengen die Knoepfe am Bildrand, auch wenn das Bild breiter wird (Handy quer, Vollbild).
    this.anordnen();
    szene.scale.on("resize", this.anordnen);
    szene.events.once("shutdown", () => szene.scale.off("resize", this.anordnen));

    // "an": immer alles. Sonst entscheidet, womit gerade gespielt wird - bei "aus" nur fuer ?, ↻ und ☰.
    const stellen = (finger: boolean): void => this.zeigen(modus === "an" || (modus === "auto" && finger), modus === "an" || finger);
    if (modus !== "an") {
      const ab = beiWechsel((a) => stellen(a === "touch"));
      szene.events.once("shutdown", ab);
    }
    stellen(eingabeart() === "touch");
    szene.events.on("preupdate", this.lesen);
    szene.events.once("shutdown", () => szene.events.off("preupdate", this.lesen));
  }

  /** Ein Befehl von oben rechts oder vom Ziel: wahr in dem Bild, in dem der Finger aufsetzt. */
  befehl(b: TouchBefehl): boolean { return this.befehle.has(b); }

  /** Wo jeder Knopf sitzt, bei einem Bild von B x H. */
  private static lage(was: Knopf["was"], B: number, H: number): [number, number] {
    switch (was) {
      case "links": return [84, H - 84];
      case "rechts": return [222, H - 84];
      case "hocken": return [153, H - 196];
      case "springen": return [B - 100, H - 110];
      case "schiessen": return [B - 240, H - 76];
      case "auftrag": return [B - 186, 46];
      case "nochmal": return [B - 116, 46];
      case "auswahl": return [B - 46, 46];
      case "weiter": return [B / 2, H - 120];
    }
  }

  private anordnen = (): void => {
    for (const k of this.knoepfe) {
      [k.x, k.y] = TouchKnoepfe.lage(k.was, this.szene.scale.width, this.szene.scale.height);
      k.bild.setPosition(k.x, k.y);
    }
  };

  private knopf(was: Knopf["was"], r: number, zeichen: string): void {
    const x = 0, y = 0;
    const saum = this.szene.add.circle(0, 0, r, 0, 0).setStrokeStyle(RING + 2 * SAUM, DUNKEL, 0.6);
    const kreis = this.szene.add.circle(0, 0, r, DUNKEL, FUELLUNG_RUHE).setStrokeStyle(RING, WEISS, 1);
    const form = ZEICHEN[was as Schalter];
    // "ball" ist der Spielball aus dem Atlas - als Schriftzeichen war er kaum zu erkennen.
    const zeichenBild = form
      ? zeichenMalen(this.szene.add.graphics(), form, 0, 0, r)
      : zeichen === "ball"
        ? this.szene.add.image(0, 0, "kulisse", "ball").setDisplaySize(r * 1.15, r * 1.15)
        : this.szene.add.text(0, 0, zeichen, {
          fontFamily: "system-ui, sans-serif", fontSize: `${Math.round(r * 0.85)}px`, fontStyle: "bold",
          color: "#ffffff", stroke: "#18181b", strokeThickness: Math.max(3, Math.round(r * 0.12)),
        }).setOrigin(0.5);
    const bild = this.szene.add.container(x, y, [saum, kreis, zeichenBild]).setScrollFactor(0).setDepth(TIEFE).setAlpha(RUHE);
    this.knoepfe.push({ was, x, y, r, bild, kreis });
  }

  private zeigen(steuer: boolean, bedienung: boolean): void {
    this.steuer = steuer;
    this.bedienung = bedienung;
    if (!steuer) this.quelle.loslassen();
    this.stellen(new Set());
  }

  /** Jedes Bild: Welche Knoepfe liegen gerade unter einem Finger? */
  private lesen = (): void => {
    if (!this.sichtbar) return;
    const unter = new Set<Knopf["was"]>();
    this.befehle.clear();
    for (const p of this.szene.input.manager.pointers) {
      if (!p.isDown || !p.wasTouch || !fingerLiegt(p.identifier)) continue;
      // Je Finger nur EIN Knopf, der naechste (gemessen am Radius): Die grosszuegigen
      // Trefferflaechen von links und rechts ueberschneiden sich in der Mitte.
      let bester: Knopf | null = null, besterAnteil = GNADE;
      for (const k of this.knoepfe) {
        const anteil = Phaser.Math.Distance.Between(p.x, p.y, k.x, k.y) / k.r;
        if (this.da(k) && anteil < besterAnteil) { bester = k; besterAnteil = anteil; }
      }
      if (bester) unter.add(bester.was);
    }
    for (const s of ["links", "rechts", "hocken", "springen", "schiessen"] as const) this.quelle.setzen(s, unter.has(s));
    for (const b of ["nochmal", "auswahl", "weiter", "auftrag"] as const) if (unter.has(b) && !this.vorher.has(b)) this.befehle.add(b);
    this.vorher = unter;
    this.stellen(unter);
  };
  private vorher = new Set<Knopf["was"]>();

  private da(k: Knopf): boolean {
    return STEUER.has(k.was) ? this.steuer : this.bedienung && (k.was !== "weiter" || this.amZiel());
  }

  private stellen(unter: Set<Knopf["was"]>): void {
    for (const k of this.knoepfe) {
      k.bild.setVisible(this.da(k)).setAlpha(unter.has(k.was) ? GEDRUECKT : RUHE);
      k.kreis.setFillStyle(unter.has(k.was) ? ROT : DUNKEL, unter.has(k.was) ? 1 : FUELLUNG_RUHE);
    }
  }
}
