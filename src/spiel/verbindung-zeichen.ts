/**
 * DIE VERBINDUNGSANZEIGE FUER ONLINE ZU ZWEIT (ADR 0076) - Bild vor Wort.
 *
 * Ein kleines Schild: links der eigene Wolf, rechts der des anderen, dazwischen
 * ein Punkt in der Farbe der Verbindung, daneben ein paar Worte. Ein Kind sieht
 * auf einen Blick, ob es mit dem anderen verbunden ist, auch ohne zu lesen:
 *
 *   warten  grauer Punkt, der zweite Wolf blass: Der andere ist noch nicht da.
 *   gruen   gruener Punkt, beide Woelfe: verbunden, dazu sein Name.
 *   gelb    gelber Punkt, der blinkt: Es hakt, das Spiel wartet auf ihn.
 *   rot     roter Punkt, der zweite Wolf blass: nicht mehr verbunden.
 *
 * Die Farbe kommt aus der Sitzung (logik/fern-sitzung.ts, `ampel`). Dasselbe
 * Schild steht im Menue (Raum, Warten), in der Levelwahl des Gastgebers und im
 * Level; es fragt jedes Bild selbst nach, damit keine Seite neu gebaut werden
 * muss, nur weil der Punkt die Farbe wechselt. Reine Anzeige.
 */
import Phaser from "phaser";
import type { Ampel } from "../logik/fern-sitzung.js";

const SCHRIFT = "system-ui, sans-serif";
export const AMPEL_FARBE: Readonly<Record<Ampel, number>> =
  { warten: 0x9aa0a8, gruen: 0x2f9e44, gelb: 0xf2b705, rot: 0xbf0b02 };

/** Was das Schild gerade zeigen soll, oder null: dann ist es weg. */
export interface ZeichenStand { ampel: Ampel; text: string }

export class VerbindungsZeichen {
  readonly ding: Phaser.GameObjects.Container;
  /** Fuer die Pruefwerkzeuge: was gerade zu sehen ist. */
  stand: ZeichenStand | null = null;
  private grund: Phaser.GameObjects.Rectangle;
  private ich: Phaser.GameObjects.Image;
  private er: Phaser.GameObjects.Image;
  private punkt: Phaser.GameObjects.Arc;
  private text: Phaser.GameObjects.Text;
  private lesen: () => ZeichenStand | null;
  private rechts: boolean;

  /**
   * `x`, `y`: Mitte des Schilds (oder mit `rechts` seine rechte Kante). `textur`:
   * woraus die beiden Woelfe kommen ("wolf" im Level, "wolf-titel" in Menue und Auswahl).
   */
  constructor(szene: Phaser.Scene, x: number, y: number, lesen: () => ZeichenStand | null,
              wahl: { textur: string; tiefe?: number; rechts?: boolean; fest?: boolean }) {
    this.lesen = lesen;
    this.rechts = wahl.rechts ?? false;
    this.ding = szene.add.container(x, y).setDepth(wahl.tiefe ?? 50).setName("verbindung");
    if (wahl.fest) this.ding.setScrollFactor(0);
    this.grund = szene.add.rectangle(0, 0, 100, 52, 0xffffff, 0.95).setRounded(26).setStrokeStyle(3, 0x18181b);
    const wolf = (flip: boolean) => {
      const b = szene.add.image(0, 0, wahl.textur, "idle-00").setOrigin(0.5, 0.5).setFlipX(flip);
      return b.setScale(40 / b.height);
    };
    this.ich = wolf(false);
    this.er = wolf(true);
    this.punkt = szene.add.circle(0, 0, 9, AMPEL_FARBE.warten).setStrokeStyle(2, 0x18181b);
    this.text = szene.add.text(0, 0, "", { fontFamily: SCHRIFT, fontSize: "22px", fontStyle: "bold", color: "#18181b" })
      .setOrigin(0, 0.5);
    this.ding.add([this.grund, this.ich, this.punkt, this.er, this.text]);
    // Abmelden, wenn die Szene endet oder das Schild mit seiner Seite weggeraeumt wird (Menue).
    const ab = (): void => { szene.events.off("update", this.stellen, this); };
    szene.events.on("update", this.stellen, this);
    szene.events.once("shutdown", ab);
    this.ding.once("destroy", ab);
    this.stellen();
  }

  /** Jedes Bild: nachfragen und zeigen. */
  stellen(): void {
    if (!this.ding.active) return;
    const s = this.lesen();
    this.stand = s;
    this.ding.setVisible(!!s);
    if (!s) return;
    const da = s.ampel === "gruen" || s.ampel === "gelb";
    // Gelb blinkt: Der Punkt ist dann halb so oft zu sehen - es tut sich etwas, das nicht stimmt.
    // Nach der Wanduhr: Die Uhr der Szene steht im Level, solange Phasers Schleife schlaeft (online).
    const blink = s.ampel === "gelb" && Math.floor(performance.now() / 400) % 2 === 1;
    this.punkt.setFillStyle(AMPEL_FARBE[s.ampel], blink ? 0.25 : 1);
    this.er.setAlpha(da ? 1 : 0.3);
    if (this.text.text !== s.text) this.text.setText(s.text);
    // Von links: Wolf, Punkt, Wolf, Text.
    const breite = 16 + 34 + 8 + 18 + 8 + 34 + (s.text ? 12 + this.text.width : 0) + 18;
    const links = this.rechts ? -breite : -breite / 2;
    this.grund.setSize(breite, 52).setPosition(links + breite / 2, 0);
    // Rectangle.setSize verschiebt die Kontur nicht mit; neu setzen haelt sie am Rand.
    this.grund.setStrokeStyle(3, 0x18181b);
    this.ich.setPosition(links + 16 + 17, 0);
    this.punkt.setPosition(links + 16 + 34 + 8 + 9, 0);
    this.er.setPosition(links + 16 + 34 + 8 + 18 + 8 + 17, 0);
    this.text.setPosition(links + 16 + 34 + 8 + 18 + 8 + 34 + 12, 1).setVisible(!!s.text);
  }
}
