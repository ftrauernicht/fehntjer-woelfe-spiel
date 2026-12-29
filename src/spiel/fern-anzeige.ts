/**
 * ONLINE ZU ZWEIT IM LEVEL: was man sieht und antippt (ADR 0058, 0076).
 *
 * Nur Anzeige und Bedienung, kein Spiel: Oben steht die Verbindungsanzeige
 * (spiel/verbindung-zeichen.ts: beide Woelfe, ein farbiger Punkt, der Name des
 * anderen); rechts liegen die drei Emotes (Betreiber, 25.12.2026: drei feste,
 * kein Chat, kein freier Text). Ein Emote erscheint als Sprechblase ueber dem
 * Wolf, der es geschickt hat, bei beiden Geraeten. Reisst die Verbindung ab,
 * steht mitten im Bild, worauf gewartet wird, und ein Knopf "Allein weiterspielen".
 *
 * Fragen (ADR 0076): Will einer nochmal, weiter oder zu den Leveln, steht beim
 * anderen eine Tafel mit Zeichen, Satz und zwei grossen Knoepfen ✓ und ✗; bei
 * ihm selbst "Warte auf …" und ✗ zum Zuruecknehmen. Das Spiel laeuft dabei
 * weiter: Online haelt keiner an (ADR 0069).
 *
 * Gesteuert wird alles von src/spiel/fern-spiel.ts. Die Anzeige rechnet nichts,
 * was in den Stand gehoert: Sie liegt in einem Feld der Szene, das der Stand
 * ausdruecklich auslaesst (spielstand.ts, `fern`).
 */
import Phaser from "phaser";
import { Sprechblase } from "./sprechblase.js";
import { Buendel, BELEGUNG_ALLEIN, GamepadQuelle, TastaturQuelle, type EingabeQuelle } from "./eingabe-quellen.js";
import { VerbindungsZeichen, type ZeichenStand } from "./verbindung-zeichen.js";
import { tastenHinweise } from "./eingabeart.js";
import { alsByte } from "../logik/eingabe.js";

/** Die drei Emotes: was in der Blase steht und was auf dem Knopf. */
export const EMOTE_WORTE: readonly string[] = ["Hierher!", "Super!", "Warte!"];
/** So lange steht eine Blase. */
const BLASE_MS = 2200;
const TIEFE = 140;
const SCHRIFT = "system-ui, sans-serif";

/** Was angetippt wurde: ein Emote, "allein", oder eine Antwort auf eine Frage. */
export type Getippt = number | "allein" | "ja" | "nein" | "abbrechen";

/** Die Tafel fuer Fragen: wer fragt (Knoepfe ✓ ✗), wer wartet (✗), oder nur eine Meldung. */
export interface FrageTafel { art: "gefragt" | "wartet" | "meldung"; zeichen: string; text: string }

export class FernAnzeige {
  /** Tastatur (beide Belegungen), Gamepad 1 und Touch steuern online denselben, eigenen Wolf. */
  private quelle: Buendel | null = null;
  private szene: Phaser.Scene | null = null;
  private woelfe: () => ReadonlyArray<Phaser.GameObjects.Sprite> = () => [];
  /** Fuer die Pruefwerkzeuge lesbar. */
  zeichen: VerbindungsZeichen | null = null;
  private zeichenStand: ZeichenStand | null = null;
  private warten: Phaser.GameObjects.Container | null = null;
  private wartenText: Phaser.GameObjects.Text | null = null;
  private knoepfe: Phaser.GameObjects.Container[] = [];
  private knopfTexte: Phaser.GameObjects.Text[] = [];
  private blasen: Array<{ blase: Sprechblase; bis: number; platz: number }> = [];
  private getippt: Getippt[] = [];
  /** Die Tafel fuer Fragen und was darauf steht. Fuer die Pruefwerkzeuge lesbar. */
  frage: Phaser.GameObjects.Container | null = null;
  frageStand: FrageTafel | null = null;
  private frageText: Phaser.GameObjects.Text | null = null;
  private frageZeichen: Phaser.GameObjects.Text | null = null;
  private frageGrund: Phaser.GameObjects.Rectangle | null = null;
  private ja: Phaser.GameObjects.Container | null = null;
  private nein: Phaser.GameObjects.Container | null = null;

  /** In create() der Szene, nach allem anderen. */
  anlegen(szene: Phaser.Scene, woelfe: () => ReadonlyArray<Phaser.GameObjects.Sprite>, touch: EingabeQuelle): void {
    this.szene = szene;
    this.woelfe = woelfe;
    this.blasen = []; this.getippt = []; this.knoepfe = []; this.knopfTexte = [];
    const kb = szene.input.keyboard!;
    this.quelle = new Buendel([new TastaturQuelle(kb, BELEGUNG_ALLEIN), new GamepadQuelle(0), touch]);

    this.zeichen = new VerbindungsZeichen(szene, szene.scale.width / 2, 40, () => this.zeichenStand,
      { textur: "wolf", tiefe: TIEFE, fest: true });

    for (const [nr, wort] of EMOTE_WORTE.entries()) {
      const k = szene.add.container(0, 0).setScrollFactor(0).setDepth(TIEFE);
      const rahmen = szene.add.rectangle(0, 0, 132, 54, 0xffffff, 0.94).setRounded(27).setStrokeStyle(3, 0x18181b);
      const text = szene.add.text(0, 0, wort, {
        fontFamily: SCHRIFT, fontSize: "19px", fontStyle: "bold", color: "#18181b" }).setOrigin(0.5);
      k.add([rahmen, text]);
      this.knopfTexte.push(text);
      this.tippbar(rahmen, nr);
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
    this.tippbar(knopf, "allein");
    this.warten.add([tafel, this.wartenText, knopf, wort]);

    // Die Frage: oben in der Mitte, unter der Verbindungsanzeige. Gross genug fuer den Finger.
    this.frage = szene.add.container(0, 0).setScrollFactor(0).setDepth(TIEFE + 2).setVisible(false).setName("frage");
    this.frageGrund = szene.add.rectangle(0, 0, 640, 150, 0xffffff, 0.97).setRounded(24).setStrokeStyle(4, 0x18181b);
    this.frageZeichen = szene.add.text(-270, 0, "", { fontFamily: SCHRIFT, fontSize: "60px", fontStyle: "bold", color: "#bf0b02" })
      .setOrigin(0.5);
    this.frageText = szene.add.text(-220, 0, "", {
      fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#18181b", wordWrap: { width: 250 } }).setOrigin(0, 0.5);
    const rund = (x: number, zeichen: string, farbe: number, was: Getippt, name: string) => {
      const c = szene.add.container(x, 0).setName(name);
      const r = szene.add.rectangle(0, 0, 104, 104, farbe).setRounded(22).setStrokeStyle(4, 0x18181b);
      c.add([r, szene.add.text(0, 2, zeichen, { fontFamily: SCHRIFT, fontSize: "60px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5)]);
      this.tippbar(r, was);
      return c;
    };
    this.ja = rund(140, "✓", 0x2f9e44, "ja", "frage-ja");
    this.nein = rund(256, "✗", 0xbf0b02, "nein", "frage-nein");
    this.frage.add([this.frageGrund, this.frageZeichen, this.frageText, this.ja, this.nein]);
    this.ordnen();
    szene.scale.on("resize", this.ordnen, this);
    szene.events.once("shutdown", () => { szene.scale.off("resize", this.ordnen, this); this.szene = null; this.zeichen = null; });
  }

  /** Ein Ding, das beim Antippen `was` meldet und den Tipp nicht ans Spiel weitergibt. */
  private tippbar(ding: Phaser.GameObjects.Rectangle, was: Getippt | (() => Getippt)): void {
    ding.setInteractive({ useHandCursor: true });
    ding.on("pointerdown", (_p: unknown, _x: unknown, _y: unknown, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      this.getippt.push(typeof was === "function" ? was() : was);
    });
  }

  /** Was dieses Geraet gerade drueckt, als Maske (logik/eingabe.ts `alsByte`). */
  lesen(): number { return this.quelle ? alsByte(this.quelle.lesen()) : 0; }

  /** Was seit dem letzten Mal angetippt wurde. */
  abholen(): Getippt[] { const g = this.getippt; this.getippt = []; return g; }

  /**
   * Alles auf einmal stellen: die Verbindungsanzeige, die Tafel "Warte auf ..."
   * mit "Allein weiterspielen" (`warten`), die Frage, und ob die Emotes da sind.
   */
  zeigen(o: { zeichen: ZeichenStand | null; warten: string | null; frage: FrageTafel | null; emotes: boolean }): void {
    if (!this.szene) return;
    this.zeichenStand = o.zeichen;
    // Online schlaeft Phasers Schleife (spiel/fern-spiel.ts rechnet selbst): Das Schild
    // hoert dann kein "update" und wird hier gestellt, bei jedem Bild der Online-Schleife.
    this.zeichen?.stellen();
    this.warten?.setVisible(o.warten !== null);
    if (o.warten !== null && this.wartenText?.text !== o.warten) this.wartenText?.setText(o.warten);
    const tasten = tastenHinweise();
    for (const [i, k] of this.knoepfe.entries()) {
      k.setVisible(o.emotes);
      // Die Ziffer nur mit Tastatur: Mit dem Finger ist sie eine Taste, die es nicht gibt.
      const wort = tasten ? `${i + 1}  ${EMOTE_WORTE[i]}` : EMOTE_WORTE[i]!;
      if (this.knopfTexte[i]!.text !== wort) this.knopfTexte[i]!.setText(wort);
    }
    this.frageStellen(o.frage);
  }

  private frageStellen(f: FrageTafel | null): void {
    const alt = this.frageStand;
    this.frageStand = f;
    this.frage?.setVisible(!!f);
    if (!f || (alt && alt.art === f.art && alt.text === f.text && alt.zeichen === f.zeichen)) return;
    this.frageZeichen!.setText(f.zeichen);
    this.frageText!.setText(f.text);
    // Gefragt: ✓ und ✗. Wartend: nur ✗ zum Zuruecknehmen. Meldung: keine Knoepfe.
    this.ja!.setVisible(f.art === "gefragt");
    this.nein!.setVisible(f.art !== "meldung");
    const knoepfe = f.art === "gefragt" ? 232 : f.art === "wartet" ? 116 : 0;
    const breite = Math.max(420, 70 + 60 + 20 + Math.min(this.frageText!.width, 360) + 30 + knoepfe);
    this.frageText!.setWordWrapWidth(360);
    this.frageGrund!.setSize(breite, 150).setStrokeStyle(4, 0x18181b);
    const links = -breite / 2;
    this.frageZeichen!.setX(links + 60);
    this.frageText!.setX(links + 110);
    this.ja!.setX(breite / 2 - 64 - 116);
    this.nein!.setX(breite / 2 - 64);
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
      // Ueber dem Namensschild, das zu zweit ueber jedem Wolf steht; die von Spieler 2 hoeher, wie sein Schild.
      b.blase.setPosition(wolf.x, wolf.y - wolf.displayHeight - 44 - b.platz * 34);
    }
  }

  private ordnen(): void {
    const s = this.szene;
    if (!s) return;
    const B = s.scale.width, H = s.scale.height;
    this.zeichen?.ding.setX(B / 2);
    // Rechts, unter dem Auftragsknopf der Touch-Steuerung und ueber Springen und Treten.
    for (const [i, k] of this.knoepfe.entries()) k.setPosition(B - 86, 150 + i * 66);
    this.warten?.setPosition(B / 2, H / 2 - 20);
    this.frage?.setPosition(B / 2, 160);
  }
}
