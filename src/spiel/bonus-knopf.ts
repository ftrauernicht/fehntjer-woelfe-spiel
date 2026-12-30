/**
 * "BONUS HOLEN?" AM ZIEL (ADR 0087) - der Knopf neben "Weiter".
 *
 * Er steht nur nach einem Lauf allein, den ein Mensch gespielt hat, und nur,
 * wenn das Quiz auf dem Geraet an ist (szene-probe.ts entscheidet das). Er ist
 * freiwillig und blockiert nichts: Weiter, Nochmal und Levelauswahl gehen
 * wie immer.
 *
 * Bedienung: antippen oder anklicken, an der Tastatur B, am Gamepad Y. Die
 * Taste steht nur auf dem Knopf, wenn gerade mit der Tastatur oder dem Gamepad
 * gespielt wird; mit dem Finger nennt er keine.
 *
 * WO ER STEHT: unter der Tafel "Geschafft!", mindestens LUECKE darunter. Wie
 * hoch die Tafel wird, haengt von der Schrift ab (unter Linux laufen die Zeilen
 * hoeher als unter Windows), darum fragt er jedes Bild nach ihrer Unterkante,
 * statt eine feste Hoehe anzunehmen. Mit dem Finger sitzt in der Mitte der
 * grosse Knopf ▶▶ (spiel/touch-knoepfe.ts), dann rueckt er nach rechts, noch
 * ueber Sprung- und Trittknopf.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { beiWechsel, eingabeart } from "./eingabeart.js";

const B = 340, H = 104, Y = W.BILD.hoehe - 190, LUECKE = 16, RAND_UNTEN = 8;

export class BonusKnopf {
  /** Fuer die Pruefwerkzeuge lesbar. */
  readonly ding: Phaser.GameObjects.Container;
  readonly wort: string;
  private readonly rahmen: Phaser.GameObjects.Rectangle;
  private readonly kappe: Phaser.GameObjects.Container;
  private readonly kappeText: Phaser.GameObjects.Text;
  private padY = true;
  private ab: Array<() => void> = [];

  /** `bonus`: Gibt es Bonus, oder ist es nur Ueben? `fingerKnoepfe`: steht ▶▶ gerade in der Mitte? */
  /** `unterkante`: wo die Tafel darueber endet (null: keine). */
  constructor(private readonly szene: Phaser.Scene, bonus: boolean, private readonly fingerKnoepfe: () => boolean,
              private readonly unterkante: () => number | null, private readonly tun: () => void) {
    this.wort = bonus ? "Bonus holen?" : "Quiz üben?";
    this.rahmen = szene.add.rectangle(0, 0, B, H, 0xffffff).setRounded(26).setStrokeStyle(4, 0x18181b);
    const stern = szene.add.graphics();
    const punkte: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const w = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 11 : 24;
      punkte.push(new Phaser.Math.Vector2(-B / 2 + 50 + Math.cos(w) * r, Math.sin(w) * r));
    }
    stern.fillStyle(0xf2c230).fillPoints(punkte, true).lineStyle(3, 0x9a6b00).strokePoints(punkte, true);
    const text = szene.add.text(30, 0, this.wort, {
      fontFamily: "system-ui, sans-serif", fontSize: "38px", fontStyle: "bold", color: "#18181b",
    }).setOrigin(0.5);
    if (text.width > B - 120) text.setScale((B - 120) / text.width);
    this.kappeText = szene.add.text(0, 0, "B", { fontFamily: "system-ui, sans-serif", fontSize: "22px", fontStyle: "bold", color: "#18181b" })
      .setOrigin(0.5);
    this.kappe = szene.add.container(-B / 2 + 8, -H / 2 + 8, [
      szene.add.rectangle(0, 0, 38, 34, 0xe5e7eb).setRounded(6).setStrokeStyle(2, 0x8a9099), this.kappeText]);
    this.ding = szene.add.container(0, 0, [this.rahmen, stern, text, this.kappe]).setScrollFactor(0, 0, true).setDepth(110).setName("bonus-knopf");
    // Getroffen wird nach der Lage im Bild, ohne setInteractive: Die Kamera des
    // Levels steht am Ziel weit rechts, und Phasers Trefferpruefung fuer Kinder
    // eines festen Containers verrechnet das nicht (so liest auch touch-knoepfe.ts).
    const drin = (p: Phaser.Input.Pointer): boolean =>
      this.ding.visible && Math.abs(p.x - this.ding.x) <= B / 2 && Math.abs(p.y - this.ding.y) <= H / 2;
    const unten = new Set<number>();
    const runter = (p: Phaser.Input.Pointer): void => { if (drin(p)) unten.add(p.id); };
    const hoch = (p: Phaser.Input.Pointer): void => { if (unten.delete(p.id) && drin(p)) this.tun(); };
    szene.input.on("pointerdown", runter);
    szene.input.on("pointerup", hoch);

    const taste = (): void => this.tun();
    szene.input.keyboard?.on("keydown-B", taste);
    const pad = (): void => { this.gamepad(); this.stellen(); };
    szene.events.on("update", pad);
    const stellen = (): void => this.stellen();
    szene.scale.on("resize", stellen);
    this.ab.push(() => szene.input.off("pointerdown", runter), () => szene.input.off("pointerup", hoch),
      () => szene.input.keyboard?.off("keydown-B", taste), () => szene.events.off("update", pad),
      () => szene.scale.off("resize", stellen), beiWechsel(() => this.stellen()));
    szene.events.once("shutdown", () => this.weg());
    this.stellen();
  }

  /** Lage und Tastenhinweis nach dem, womit gerade gespielt wird. */
  stellen(): void {
    const art = eingabeart();
    const tafel = this.unterkante();
    const y = Math.min(Math.max(Y, tafel === null ? Y : tafel + LUECKE + H / 2), this.szene.scale.height - H / 2 - RAND_UNTEN);
    this.ding.setPosition(this.szene.scale.width / 2 + (this.fingerKnoepfe() ? 300 : 0), y);
    this.kappe.setVisible(art !== "touch");
    this.kappeText.setText(art === "pad" ? "Y" : "B");
  }

  weg(): void {
    for (const f of this.ab) f();
    this.ab = [];
    if (this.ding.active) this.ding.destroy();
  }

  /** Y am Gamepad, eben gedrueckt. */
  private gamepad(): void {
    const pads = typeof navigator !== "undefined" && navigator.getGamepads ? [...navigator.getGamepads()] : [];
    const jetzt = pads.some((p) => !!p?.connected && !!p.buttons[3]?.pressed);
    if (jetzt && !this.padY) this.tun();
    this.padY = jetzt;
  }
}
