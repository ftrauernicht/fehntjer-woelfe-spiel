/**
 * ONLINE ZU ZWEIT IM LEVEL: was man sieht und antippt (ADR 0058).
 *
 * Nur Anzeige und Bedienung, kein Spiel: Oben steht, mit wem man spielt und wie
 * es um die Verbindung steht; rechts liegen die drei Emotes (Betreiber,
 * 25.12.2026: drei feste, kein Chat, kein freier Text). Ein Emote erscheint als
 * Sprechblase ueber dem Wolf, der es geschickt hat, bei beiden Geraeten. Reisst
 * die Verbindung ab, steht mitten im Bild, worauf gewartet wird, und ein Knopf
 * "Allein weiterspielen".
 *
 * Gesteuert wird alles von src/spiel/fern-spiel.ts. Die Anzeige rechnet nichts,
 * was in den Stand gehoert: Sie liegt in einem Feld der Szene, das der Stand
 * ausdruecklich auslaesst (spielstand.ts, `fern`).
 */
import Phaser from "phaser";
import { Sprechblase } from "./sprechblase.js";
import { Buendel, BELEGUNG_ALLEIN, GamepadQuelle, TastaturQuelle, type EingabeQuelle } from "./eingabe-quellen.js";
import { alsByte } from "../logik/eingabe.js";

/** Die drei Emotes: was in der Blase steht und was auf dem Knopf. */
export const EMOTE_WORTE: readonly string[] = ["Hierher!", "Super!", "Warte!"];
/** So lange steht eine Blase. */
const BLASE_MS = 2200;
const TIEFE = 140;
const SCHRIFT = "system-ui, sans-serif";

export class FernAnzeige {
  /** Tastatur (beide Belegungen), Gamepad 1 und Touch steuern online denselben, eigenen Wolf. */
  private quelle: Buendel | null = null;
  private szene: Phaser.Scene | null = null;
  private woelfe: () => ReadonlyArray<Phaser.GameObjects.Sprite> = () => [];
  private status: Phaser.GameObjects.Text | null = null;
  private warten: Phaser.GameObjects.Container | null = null;
  private wartenText: Phaser.GameObjects.Text | null = null;
  private knoepfe: Phaser.GameObjects.Container[] = [];
  private blasen: Array<{ blase: Sprechblase; bis: number; platz: number }> = [];
  /** Angetippt seit der letzten Abfrage: Emote-Nummer, "allein" oder "levels" (die Nachfrage). */
  private getippt: Array<number | "allein" | "levels"> = [];
  /** "☰ Zu den Leveln?" - online haelt ☰ nicht an, es fragt nur nach (fern-spiel.ts, ADR 0069). */
  private frage: Phaser.GameObjects.Container | null = null;

  /** In create() der Szene, nach allem anderen. */
  anlegen(szene: Phaser.Scene, woelfe: () => ReadonlyArray<Phaser.GameObjects.Sprite>, touch: EingabeQuelle): void {
    this.szene = szene;
    this.woelfe = woelfe;
    this.blasen = []; this.getippt = []; this.knoepfe = [];
    const kb = szene.input.keyboard!;
    this.quelle = new Buendel([new TastaturQuelle(kb, BELEGUNG_ALLEIN), new GamepadQuelle(0), touch]);

    this.status = szene.add.text(szene.scale.width / 2, 14, "", {
      fontFamily: SCHRIFT, fontSize: "20px", fontStyle: "bold", color: "#ffffff",
      backgroundColor: "#18181bcc", padding: { x: 14, y: 6 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(TIEFE);

    for (const [nr, wort] of EMOTE_WORTE.entries()) {
      const k = szene.add.container(0, 0).setScrollFactor(0).setDepth(TIEFE);
      const rahmen = szene.add.rectangle(0, 0, 132, 54, 0xffffff, 0.94).setRounded(27).setStrokeStyle(3, 0x18181b);
      const text = szene.add.text(0, 0, `${nr + 1}  ${wort}`, {
        fontFamily: SCHRIFT, fontSize: "19px", fontStyle: "bold", color: "#18181b" }).setOrigin(0.5);
      k.add([rahmen, text]);
      rahmen.setInteractive({ useHandCursor: true });
      rahmen.on("pointerdown", (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
        e.stopPropagation();
        this.getippt.push(nr);
      });
      this.knoepfe.push(k);
    }

    const B = 620, H = 230;
    this.warten = szene.add.container(0, 0).setScrollFactor(0).setDepth(TIEFE + 1).setVisible(false);
    const tafel = szene.add.rectangle(0, 0, B, H, 0xffffff).setRounded(22).setStrokeStyle(4, 0x18181b);
    this.wartenText = szene.add.text(0, -50, "", {
      fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#18181b", align: "center", wordWrap: { width: B - 60 },
    }).setOrigin(0.5);
    const knopf = szene.add.rectangle(0, 58, 380, 70, 0xbf0b02).setRounded(18).setStrokeStyle(3, 0x18181b);
    const wort = szene.add.text(0, 58, "Allein weiterspielen", {
      fontFamily: SCHRIFT, fontSize: "28px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5);
    knopf.setInteractive({ useHandCursor: true });
    knopf.on("pointerdown", (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      this.getippt.push("allein");
    });
    this.warten.add([tafel, this.wartenText, knopf, wort]);

    this.frage = szene.add.container(0, 0).setScrollFactor(0).setDepth(TIEFE + 1).setVisible(false);
    // Dieselben Worte wie der Knopf in der Pause (szene-pause.ts).
    const frageKnopf = szene.add.rectangle(0, 0, 360, 76, 0xbf0b02).setRounded(20).setStrokeStyle(4, 0xffffff);
    const frageWort = szene.add.text(0, 0, "☰  Zu den Leveln?", {
      fontFamily: SCHRIFT, fontSize: "32px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5);
    frageKnopf.setInteractive({ useHandCursor: true });
    frageKnopf.on("pointerdown", (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      this.getippt.push("levels");
    });
    this.frage.add([frageKnopf, frageWort]);
    this.ordnen();
    szene.scale.on("resize", this.ordnen, this);
    szene.events.once("shutdown", () => { szene.scale.off("resize", this.ordnen, this); this.szene = null; });
  }

  /** Was dieses Geraet gerade drueckt, als Maske (logik/eingabe.ts `alsByte`). */
  lesen(): number { return this.quelle ? alsByte(this.quelle.lesen()) : 0; }

  /** Was seit dem letzten Mal angetippt wurde. */
  abholen(): Array<number | "allein" | "levels"> { const g = this.getippt; this.getippt = []; return g; }

  /** Die Nachfrage zeigen oder wegnehmen. */
  nachfragen(an: boolean): void { this.frage?.setVisible(an); }

  /** Oben die Zeile; `wartet`: die Tafel in der Mitte, mit diesem Text. */
  zeigen(zeile: string, wartet: string | null, emotes: boolean): void {
    if (!this.szene) return;
    this.status?.setText(zeile).setVisible(zeile !== "");
    this.warten?.setVisible(wartet !== null);
    if (wartet !== null) this.wartenText?.setText(wartet);
    for (const k of this.knoepfe) k.setVisible(emotes);
  }

  /** Ein Emote ueber dem Wolf von `platz`. */
  emote(platz: number, nr: number, jetzt: number): void {
    const szene = this.szene;
    if (!szene) return;
    const alt = this.blasen.find((b) => b.platz === platz);
    const blase = alt?.blase ?? new Sprechblase(szene, 0, 0, "", 24).setDepth(TIEFE - 1);
    blase.sagen(EMOTE_WORTE[nr] ?? "").setVisible(true);
    if (alt) alt.bis = jetzt + BLASE_MS;
    else this.blasen.push({ blase, bis: jetzt + BLASE_MS, platz });
    this.stellen(jetzt);
  }

  /** Vor jedem gezeichneten Bild: Blasen mit den Woelfen mitfuehren, abgelaufene ausblenden. */
  stellen(jetzt: number): void {
    const w = this.woelfe();
    for (const b of this.blasen) {
      const wolf = w[b.platz];
      if (!wolf || jetzt > b.bis) { b.blase.setVisible(false); continue; }
      // Ueber dem Schild "Spieler 1/2", das zu zweit ueber jedem Wolf steht; die von Spieler 2 hoeher, wie sein Schild.
      b.blase.setPosition(wolf.x, wolf.y - wolf.displayHeight - 44 - b.platz * 34);
    }
  }

  private ordnen(): void {
    const s = this.szene;
    if (!s) return;
    const B = s.scale.width, H = s.scale.height;
    this.status?.setX(B / 2);
    // Rechts, unter dem Auftragsknopf der Touch-Steuerung und ueber Springen und Treten.
    for (const [i, k] of this.knoepfe.entries()) k.setPosition(B - 86, 150 + i * 66);
    this.warten?.setPosition(B / 2, H / 2 - 20);
    this.frage?.setPosition(B / 2, 100);
  }
}
