/**
 * DIE PAUSE (ADR 0069) - ueber dem Level, solange es steht.
 *
 * ☰ oben rechts, Esc oder Start am Gamepad halten das Level an und zeigen drei
 * grosse Knoepfe: Weiterspielen (vorgewaehlt), Nochmal, Levels. Vorher fuehrte
 * ☰ sofort zur Levelauswahl, und der Lauf war weg, im Test meist aus
 * Versehen.
 *
 * ANGEHALTEN WIRD DIE GANZE SZENE "probe" (`scene.pause`), nicht ein Teil von
 * ihr: Dann laufen weder Physik noch Uhr noch Zeitgeber, und das Laufbuch der
 * Bestenliste (spiel/laufbuch.ts) bekommt kein `preupdate` - ein Lauf mit Pause
 * ist Bild fuer Bild derselbe wie einer ohne. Diese Szene liegt darueber und
 * rechnet nichts, was zum Spiel gehoert.
 *
 * Bedienung wie im Hauptmenue: Pfeile oder WASD waehlen, Enter oder Leertaste
 * nimmt, Esc spielt weiter. Maus und Finger loesen beim Loslassen aus. Am
 * Gamepad Steuerkreuz oder Stick, A nimmt, B oder Start spielt weiter.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { naechster, type Richtung } from "../logik/menue.js";
import { mittigHalten, RAND } from "./buehne.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff;
const SCHWARZ_TEXT = "#18181b", ROT_TEXT = "#bf0b02";
const RING = { abstand: 6, dicke: 6 };

export type PausenWahl = "weiter" | "nochmal" | "levels";

/** Was die Szene "probe" beim Oeffnen mitgibt. */
export interface PausenDaten {
  /** Wird genau einmal gerufen, mit der Wahl; danach ist die Pause zu. */
  waehlen(was: PausenWahl): void;
}

interface Knopf {
  name: PausenWahl; x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle; ring: Phaser.GameObjects.Rectangle;
}

/**
 * Die drei Knoepfe: Zeichen, Wort, Breite. Weiter ist der grosse - das will man fast immer.
 * "Weiter" und nicht "Weiterspielen": So heisst im Spiel schon das Spielen auf einem anderen Geraet.
 */
const KNOEPFE: ReadonlyArray<{ name: PausenWahl; zeichen: string; wort: string; breite: number }> = [
  { name: "weiter", zeichen: "▶", wort: "Weiter", breite: 330 },
  { name: "nochmal", zeichen: "↻", wort: "Nochmal", breite: 250 },
  { name: "levels", zeichen: "☰", wort: "Zu den Leveln", breite: 290 },
];

export class SzenePause extends Phaser.Scene {
  /** Fuer die Pruefwerkzeuge lesbar. */
  knoepfe: Knopf[] = [];
  wahl = 0;
  private daten: PausenDaten | null = null;
  private gedrueckt = new Map<number, Knopf>();
  private pad = { richtung: null as Richtung | null, seit: 0, a: true, zu: true };

  constructor() { super("pause"); }

  create(daten: PausenDaten): void {
    this.daten = daten;
    this.knoepfe = [];
    this.gedrueckt.clear();
    // Was beim Oeffnen schon gedrueckt war (Start, A), zaehlt erst nach dem Loslassen.
    this.pad = { richtung: null, seit: 0, a: true, zu: true };
    mittigHalten(this);

    // Das Level bleibt zu sehen, nur dunkler: Man weiss, wo man war.
    this.add.rectangle(-RAND, 0, W.BILD.breite + 2 * RAND, W.BILD.hoehe, SCHWARZ, 0.66).setOrigin(0, 0)
      .setInteractive();   // schluckt Tipps neben die Knoepfe
    this.add.text(W.BILD.breite / 2, 196, "Pause", {
      fontFamily: SCHRIFT, fontSize: "64px", fontStyle: "bold", color: "#ffffff", stroke: SCHWARZ_TEXT, strokeThickness: 10,
    }).setOrigin(0.5);

    const y = 396, h = 210, luecke = 36;
    const gesamt = KNOEPFE.reduce((s, k) => s + k.breite, 0) + luecke * (KNOEPFE.length - 1);
    let x = W.BILD.breite / 2 - gesamt / 2;
    for (const k of KNOEPFE) {
      this.knopf(k.name, x + k.breite / 2, y, k.breite, h, k.zeichen, k.wort);
      x += k.breite + luecke;
    }
    this.fokus(0);

    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
  }

  update(zeit: number): void { this.gamepad(zeit); }

  /** Nimmt die Wahl - einmal. Ein zweiter Tastendruck im selben Bild findet die Pause schon zu. */
  waehlen(was: PausenWahl): void {
    const d = this.daten;
    if (!d) return;
    this.daten = null;
    this.scene.stop();
    d.waehlen(was);
  }

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const r: Richtung | null = k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (r) { this.fokus(naechster(this.knoepfe, this.wahl, r)); return; }
    if (ev.repeat) return;
    if (k === "Escape") this.waehlen("weiter");
    else if (k === "Enter" || k === " ") this.waehlen(this.knoepfe[this.wahl]!.name);
  }

  /** Standardbelegung: Steuerkreuz 12-15, linker Stick, A = 0, B = 1, Start = 9. Halten wiederholt. */
  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), zu = knopf(1) || knopf(9);
    const vorher = this.pad;
    this.pad = { ...this.pad, a, zu };
    if (a && !vorher.a) this.waehlen(this.knoepfe[this.wahl]!.name);
    else if (zu && !vorher.zu) this.waehlen("weiter");
  }

  private fokus(i: number): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
  }

  /** Ein Knopf: oben das Zeichen gross, darunter ein Wort. */
  private knopf(name: PausenWahl, x: number, y: number, b: number, h: number, zeichen: string, wort: string): void {
    const rahmen = this.add.rectangle(x, y, b, h, WEISS).setRounded(22).setStrokeStyle(4, SCHWARZ);
    this.add.text(x, y - 28, zeichen, { fontFamily: SCHRIFT, fontSize: "88px", color: name === "weiter" ? ROT_TEXT : SCHWARZ_TEXT })
      .setOrigin(0.5);
    this.add.text(x, y + 62, wort, { fontFamily: SCHRIFT, fontSize: "32px", fontStyle: "bold", color: SCHWARZ_TEXT }).setOrigin(0.5);
    const ring = this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(22 + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false);
    const i = this.knoepfe.length;
    const k: Knopf = { name, x, y, rahmen, ring };
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerover", () => this.fokus(i));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) !== k) return;
      this.gedrueckt.delete(p.id);
      this.waehlen(k.name);
    });
  }
}

