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
 * ohne abzuheben - wie auf einem echten Steuerkreuz.
 *
 * Sichtbar wird die Steuerung bei der ersten Beruehrung und verschwindet
 * wieder, sobald jemand eine Taste drueckt. Die Einstellung kann das
 * erzwingen (`modus`).
 */
import Phaser from "phaser";
import type { Schalter } from "../logik/eingabe.js";
import type { TouchQuelle } from "./eingabe-quellen.js";
import type { TouchWahl } from "../logik/einstellungen.js";
import { einstellungen } from "./einstellungen.js";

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
const GNADE = 1.3;
const RUHE = 0.38, GEDRUECKT = 0.75;

export class TouchKnoepfe {
  private knoepfe: Knopf[] = [];
  private sichtbar_ = false;
  /** Sind die Knoepfe gerade da? Dann redet der Hinweis von Knoepfen statt Tasten. */
  get sichtbar(): boolean { return this.sichtbar_; }
  private befehle = new Set<TouchBefehl>();

  constructor(private szene: Phaser.Scene, private quelle: TouchQuelle, private modus: TouchModus,
              private amZiel: () => boolean) {
    // Mehrere Finger zugleich: laufen, springen und treten.
    szene.input.addPointer(3);
    this.knopf("links", 70, "◀");
    this.knopf("rechts", 70, "▶");
    this.knopf("hocken", 52, "▼");
    this.knopf("springen", 88, "⤒");
    this.knopf("schiessen", 64, "ball");
    this.knopf("auftrag", 38, "?");
    this.knopf("nochmal", 38, "↻");
    this.knopf("auswahl", 38, "☰");
    this.knopf("weiter", 80, "▶▶");
    // Rechts haengen die Knoepfe am Bildrand, auch wenn das Bild breiter wird (Handy quer, Vollbild).
    this.anordnen();
    szene.scale.on("resize", this.anordnen);
    szene.events.once("shutdown", () => szene.scale.off("resize", this.anordnen));

    szene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (this.modus === "auto" && p.wasTouch) this.zeigen(true);
    });
    szene.input.keyboard?.on("keydown", () => { if (this.modus === "auto") this.zeigen(false); });
    this.zeigen(modus === "an");
    szene.events.on("preupdate", this.lesen);
    szene.events.once("shutdown", () => szene.events.off("preupdate", this.lesen));
  }

  /** Ein Befehl von oben rechts oder vom Ziel: wahr in dem Bild, in dem der Finger aufsetzt. */
  befehl(b: TouchBefehl): boolean { return this.befehle.has(b); }

  /** Wo jeder Knopf sitzt, bei einem Bild von B x H. */
  private static lage(was: Knopf["was"], B: number, H: number): [number, number] {
    switch (was) {
      case "links": return [110, H - 110];
      case "rechts": return [280, H - 110];
      case "hocken": return [195, H - 245];
      case "springen": return [B - 130, H - 140];
      case "schiessen": return [B - 300, H - 95];
      case "auftrag": return [B - 240, 60];
      case "nochmal": return [B - 150, 60];
      case "auswahl": return [B - 60, 60];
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
    const kreis = this.szene.add.circle(0, 0, r, 0x18181b, 1).setStrokeStyle(4, 0xffffff, 0.9);
    // "ball" ist der Spielball aus dem Atlas - als Schriftzeichen war er kaum zu erkennen.
    const zeichenBild = zeichen === "ball"
      ? this.szene.add.image(0, 0, "kulisse", "ball").setDisplaySize(r * 1.1, r * 1.1)
      : this.szene.add.text(0, 0, zeichen, {
        fontFamily: "system-ui, sans-serif", fontSize: `${Math.round(r * 0.8)}px`, color: "#ffffff",
      }).setOrigin(0.5);
    const bild = this.szene.add.container(x, y, [kreis, zeichenBild]).setScrollFactor(0).setDepth(TIEFE).setAlpha(RUHE);
    this.knoepfe.push({ was, x, y, r, bild, kreis });
  }

  private zeigen(an: boolean): void {
    this.sichtbar_ = an;
    if (!an) this.quelle.loslassen();
    this.stellen(new Set());
  }

  /** Jedes Bild: Welche Knoepfe liegen gerade unter einem Finger? */
  private lesen = (): void => {
    if (!this.sichtbar) return;
    const unter = new Set<Knopf["was"]>();
    this.befehle.clear();
    for (const p of this.szene.input.manager.pointers) {
      if (!p.isDown || !p.wasTouch) continue;
      for (const k of this.knoepfe)
        if (this.da(k) && Phaser.Math.Distance.Between(p.x, p.y, k.x, k.y) < k.r * GNADE) unter.add(k.was);
    }
    for (const s of ["links", "rechts", "hocken", "springen", "schiessen"] as const) this.quelle.setzen(s, unter.has(s));
    for (const b of ["nochmal", "auswahl", "weiter", "auftrag"] as const) if (unter.has(b) && !this.vorher.has(b)) this.befehle.add(b);
    this.vorher = unter;
    this.stellen(unter);
  };
  private vorher = new Set<Knopf["was"]>();

  private da(k: Knopf): boolean { return k.was === "weiter" ? this.amZiel() : true; }

  private stellen(unter: Set<Knopf["was"]>): void {
    for (const k of this.knoepfe) {
      k.bild.setVisible(this.sichtbar && this.da(k)).setAlpha(unter.has(k.was) ? GEDRUECKT : RUHE);
      k.kreis.setFillStyle(unter.has(k.was) ? 0xbf0b02 : 0x18181b, 1);
    }
  }
}
