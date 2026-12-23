/**
 * DIE SPRECHBLASE - was eine Figur sagt, in einer weissen Blase mit Zipfel.
 *
 * Vorher stand der Text frei ueber der Figur, grau auf Klinker oder weiss mit
 * Rand vor dem Himmel. Beim ersten Spielen war er nicht immer zu lesen
 * (Rueckmeldung vom 23.12.2026). Eine Blase ist auf jedem Grund lesbar und sagt
 * dazu, WER spricht: Der Zipfel zeigt auf ihn.
 *
 * Nur Anzeige: Die Blase weiss nichts vom Spiel. Wer sie anlegt, setzt Text und
 * Sichtbarkeit; die Blase zeichnet sich danach selbst neu.
 */
import Phaser from "phaser";

const RAND = { x: 12, y: 7 }, ZIPFEL = 12, RUNDUNG = 12;

export class Sprechblase extends Phaser.GameObjects.Container {
  private grund: Phaser.GameObjects.Graphics;
  private schrift: Phaser.GameObjects.Text;

  /** (x, y) ist die Spitze des Zipfels: dort, wo die Figur spricht. */
  constructor(szene: Phaser.Scene, x: number, y: number, text = "", groesse = 20) {
    super(szene, x, y);
    this.grund = szene.add.graphics();
    this.schrift = szene.add.text(0, 0, "", {
      fontFamily: "system-ui, sans-serif", fontSize: `${groesse}px`, fontStyle: "bold", color: "#18181b", align: "center",
    }).setOrigin(0.5, 1);
    this.add([this.grund, this.schrift]);
    szene.add.existing(this);
    this.sagen(text);
  }

  /** Neuer Text; gezeichnet wird nur, wenn er sich aendert. */
  sagen(text: string): this {
    if (text === this.schrift.text && this.grund.commandBuffer.length) return this;
    this.schrift.setText(text).setY(-ZIPFEL - RAND.y);
    const b = this.schrift.width + 2 * RAND.x, h = this.schrift.height + 2 * RAND.y, oben = -ZIPFEL - h;
    this.grund.clear()
      .fillStyle(0xffffff).lineStyle(3, 0x18181b)
      .fillRoundedRect(-b / 2, oben, b, h, RUNDUNG).strokeRoundedRect(-b / 2, oben, b, h, RUNDUNG)
      .fillTriangle(-9, -ZIPFEL - 2, 9, -ZIPFEL - 2, 0, 0)
      .lineBetween(-9, -ZIPFEL, 0, 0).lineBetween(9, -ZIPFEL, 0, 0)
      // Die Naht zwischen Blase und Zipfel uebermalen, damit er aus ihr herauswaechst.
      .fillRect(-8, -ZIPFEL - 3, 16, 4);
    return this;
  }
}
