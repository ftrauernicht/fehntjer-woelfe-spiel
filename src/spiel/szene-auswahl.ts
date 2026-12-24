/**
 * DIE LEVELAUSWAHL (ADR 0034) - eine Ebene unter dem Hauptmenue (ADR 0045).
 *
 * Je Level eine Tafel: Nummer, Titel, was man dort schon geholt hat. Wer noch
 * nicht hinein darf, liest, welches Level davor fehlt - ein Schloss allein
 * sagt nicht, was zu tun ist.
 *
 * Keine Regel steht hier: Was offen ist und wo es weitergeht, rechnet
 * logik/erfolge.ts. Platz ist fuer zehn Level, eine Saison (ADR 0005).
 *
 * Die Koop-Level stehen in einer eigenen Reihe darunter, "Zu zweit" (ADR 0053):
 * Sie nehmen der Saison keinen Platz. Allein sind sie grau und sagen, warum.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { offen, weiterBei, zeitText } from "../logik/erfolge.js";
import { BUEHNEN, KOOP_LEVEL, LEVEL_LISTE, type LevelEintrag } from "../logik/level-liste.js";
import { leveltyp, NUR_ZU_ZWEIT, startbar } from "../logik/koop-stellen.js";
import { erfolge } from "./erfolge-ablage.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { menueLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { mittigHalten, RAND } from "./buehne.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099;
const TAFEL = { breite: 224, hoehe: 206, abstand: 20, jeReihe: 5 };
const BODEN_Y = 640;

interface Tafel {
  name: string; offen: boolean; koop: boolean; x: number; y: number; reihe: number;
  rahmen: Phaser.GameObjects.Rectangle;
}

export class SzeneAuswahl extends Phaser.Scene {
  private tafeln: Tafel[] = [];
  private wahl = 0;
  private hinweis!: Phaser.GameObjects.Text;
  private landschaft!: Hintergrund;
  /** Wie viele spielen (ADR 0049): zu zweit kommt man ueber die Kachel „Zu zweit“ hierher. */
  private spieler = 1;

  constructor() { super("auswahl"); }

  preload(): void { ladeanzeigeAnhaengen(this, "auswahl"); menueLaden(this); hintergrundLaden(this, "spetzerfehn"); }

  /**
   * `level`: worauf die Wahl steht, wenn man aus einem Level zurueckkommt.
   * `spieler`: zu zweit oder allein. Offen ist zu zweit dasselbe wie allein.
   */
  create(daten: { level?: string; spieler?: number }): void {
    this.spieler = daten.spieler === 2 ? 2 : 1;
    const stand = erfolge();
    const reihe = LEVEL_LISTE.map((l) => l.name);
    // Nach der Saison die Koop-Level; Testbuehnen nur mit ?buehnen (ADR 0053).
    const buehnen = new URLSearchParams(location.search).has("buehnen") ? BUEHNEN : [];
    const liste: readonly LevelEintrag[] = [...LEVEL_LISTE, ...KOOP_LEVEL, ...buehnen];
    // Reihen: die Saison zu je fuenf, dann - in neuer Reihe - was nur zu zweit geht.
    const stuecke = (l: readonly LevelEintrag[]) => Array.from({ length: Math.ceil(l.length / TAFEL.jeReihe) },
      (_, k) => l.slice(k * TAFEL.jeReihe, (k + 1) * TAFEL.jeReihe));
    const reihen = [...stuecke(LEVEL_LISTE), ...stuecke([...KOOP_LEVEL, ...buehnen])];
    const platz = reihen.flatMap((zeile, rz) => zeile.map((_, sp) => ({ rz, sp, inReihe: zeile.length })));
    const { zoom, teile } = this.cache.json.get("kulisse-info") as
      { zoom: number; teile: Record<string, { breite: number; hoehe: number; oberkante: number }> };
    const masz = 1 / zoom;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);

    // Als laege ein Level davor: So verteilen sich die Wahrzeichen, statt sich
    // auf einem einzigen Bild zu draengen.
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);

    // --- Ein Stueck Fehn als Buehne, aus denselben Teilen wie die Level.
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, masz);
    const wolf = this.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    this.add.image(120, BODEN_Y, "wolf-titel", "idle-00").setScale(1 / wolf.zoom).setOrigin(wolf.anker.x, wolf.anker.y);
    if (this.spieler === 2)
      this.add.image(210, BODEN_Y, "wolf-titel", "idle-00").setScale(1 / wolf.zoom).setOrigin(wolf.anker.x, wolf.anker.y).setFlipX(true);

    this.add.text(W.BILD.breite / 2, 62, this.spieler === 2 ? "Fehntjer Wölfe – zu zweit" : "Fehntjer Wölfe", {
      fontFamily: SCHRIFT, fontSize: "54px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 10 }).setOrigin(0.5);

    // --- Tafeln
    this.tafeln = liste.map((l, i) => {
      const { rz, sp, inReihe } = platz[i]!;
      const breit = inReihe * TAFEL.breite + (inReihe - 1) * TAFEL.abstand;
      const x = (W.BILD.breite - breit) / 2 + sp * (TAFEL.breite + TAFEL.abstand) + TAFEL.breite / 2;
      const zeilen = reihen.length;
      // Zwei Reihen ruecken etwas zusammen: Die untere endet ueber der Hinweiszeile.
      const y = (zeilen > 1 ? 220 : 310) + rz * (TAFEL.hoehe + (zeilen > 1 ? 12 : TAFEL.abstand));
      // Koop-Level und Testbuehnen: nur zu zweit, dann gleich offen. Ihr Ergebnis wird nicht gespeichert.
      const saison = i < LEVEL_LISTE.length, koop = leveltyp(l.daten) === "zuzweit";
      const frei = saison ? offen(stand, reihe, l.name) : startbar(l.daten, this.spieler);
      const e = saison ? stand.level[l.name] : undefined;

      const rahmen = this.add.rectangle(x, y, TAFEL.breite, TAFEL.hoehe, frei ? 0xffffff : 0xd5dade)
        .setStrokeStyle(3, SCHWARZ).setInteractive({ useHandCursor: frei });
      const text = (dy: number, t: string, groesse: number, farbe: string, fett = false) =>
        this.add.text(x, y + dy, t, { fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: farbe, align: "center",
          fontStyle: fett ? "bold" : "normal", wordWrap: { width: TAFEL.breite - 24 } }).setOrigin(0.5);
      text(-80, saison ? `Level ${i + 1}` : koop ? "Zu zweit" : "Probe", 16, "#5b616a");
      // Eine Zeile, notfalls kleiner: Umgebrochen wuchs "Auf dem Gallimarkt" nach oben in "Level 4".
      const titel = text(-54, l.titel, 22, frei ? "#18181b" : "#5b616a", true).setWordWrapWidth(null);
      for (let g = 21; titel.width > TAFEL.breite - 20 && g >= 16; g--) titel.setFontSize(g);
      const pokal = this.add.image(x, y + 8, "kulisse",
        e?.rang === "silber" ? "pokal-silber" : e?.rang === "gold" || e?.rang === "platin" ? "pokal-gold" : "pokal-bronze")
        .setScale(masz * 0.9);
      if (!e) pokal.setTintMode(Phaser.TintModes.FILL).setTint(frei ? 0xc3c8ce : GRAU);
      else if (e.rang === "platin") this.add.circle(x + 40, y - 18, 9, W.PLATIN_FARBE).setStrokeStyle(3, SCHWARZ);
      text(74, !frei ? (saison ? `Erst „${LEVEL_LISTE[i - 1]!.titel}“ schaffen` : NUR_ZU_ZWEIT)
        : !e ? "noch nicht geschafft"
        : `${e.rang[0]!.toUpperCase()}${e.rang.slice(1)} · ${e.baelle} / ${l.daten.BAELLE.length} Bälle\n${zeitText(e.zeit)}`,
        15, "#3a3f46");

      rahmen.on("pointerover", () => this.waehlen(i));
      rahmen.on("pointerdown", () => { this.waehlen(i); this.spielen(); });
      return { name: l.name, offen: frei, koop, x, y, reihe: rz, rahmen };
    });

    this.hinweis = this.add.text(W.BILD.breite / 2, 560, "", {
      fontFamily: SCHRIFT, fontSize: "20px", fontStyle: "bold", color: "#18181b" }).setOrigin(0.5);

    const namen = liste.map((l) => l.name);
    const start = daten.level && namen.includes(daten.level) ? daten.level : weiterBei(stand, reihe);
    this.waehlen(namen.indexOf(start));

    const t = this.input.keyboard!;
    const schritt = (n: number) => () => this.waehlen(Phaser.Math.Clamp(this.wahl + n, 0, this.tafeln.length - 1));
    for (const [taste, n] of [["LEFT", -1], ["A", -1], ["RIGHT", 1], ["D", 1]] as const) t.on(`keydown-${taste}`, schritt(n));
    // Hoch und runter: in die Reihe darueber oder darunter, auf die Tafel, die am naechsten steht.
    const reihenSprung = (d: number) => () => {
      const jetzt = this.tafeln[this.wahl]!, ziel = this.tafeln.filter((x) => x.reihe === jetzt.reihe + d);
      if (!ziel.length) return;
      const best = ziel.reduce((a, b) => (Math.abs(b.x - jetzt.x) < Math.abs(a.x - jetzt.x) ? b : a));
      this.waehlen(this.tafeln.indexOf(best));
    };
    for (const [taste, d] of [["UP", -1], ["W", -1], ["DOWN", 1], ["S", 1]] as const) t.on(`keydown-${taste}`, reihenSprung(d));
    /*
     * Nur ein FRISCHER Druck zaehlt: Wer das Tor mit gehaltener Enter-Taste
     * verlaesst, soll nicht ungesehen im naechsten Level landen.
     */
    const los = (ev: KeyboardEvent) => { if (!ev.repeat) this.spielen(); };
    t.on("keydown-ENTER", los); t.on("keydown-SPACE", los);
    t.on("keydown-H", () => this.landschaft.umschalten());
    t.on("keydown-ESC", () => this.scene.start("menue"));

    // Zurueck ins Menue auch ohne Tastatur. Ausgeloest beim Loslassen: Der Druck,
    // der hierher fuehrte, soll nicht gleich wieder zurueckfuehren.
    const zurueck = this.add.circle(70, 62, 40, 0xffffff).setStrokeStyle(3, SCHWARZ).setInteractive({ useHandCursor: true });
    this.add.graphics().fillStyle(SCHWARZ).fillTriangle(52, 62, 72, 44, 72, 80).fillRect(70, 55, 20, 14);
    let unten = false;
    zurueck.on("pointerdown", () => { unten = true; });
    zurueck.on("pointerout", () => { unten = false; });
    zurueck.on("pointerup", () => { if (unten) this.scene.start("menue"); });
  }

  update(zeit: number): void { this.landschaft.stellen(zeit / 1000); }

  private waehlen(i: number): void {
    this.wahl = i;
    for (const [n, t] of this.tafeln.entries()) t.rahmen.setStrokeStyle(n === i ? 7 : 3, n === i ? ROT : SCHWARZ);
    const t = this.tafeln[i]!;
    this.hinweis.setText(!t.offen ? (t.koop ? "Dieses Level geht nur zu zweit: zurück ins Menü und „Zu zweit“ wählen." : "Dieses Level ist noch zu.")
      : this.spieler === 2 ? "Spieler 1: WASD, F tritt   ·   Spieler 2: Pfeile, L tritt   ·   Enter: spielen   ·   Esc: Menü"
      : "Pfeiltasten: wählen   ·   Enter: spielen   ·   Esc: Menü   ·   H: Landschaft an/aus");
  }

  private spielen(): void {
    const t = this.tafeln[this.wahl]!;
    if (t.offen) this.scene.start("probe", { level: t.name, spieler: this.spieler });
  }
}
