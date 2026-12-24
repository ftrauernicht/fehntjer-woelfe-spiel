/**
 * DAS HAUPTMENUE - der Startbildschirm (ADR 0045).
 *
 * Kinder von 6 bis 12 lesen hier wenig: Jede Kachel hat ein Bild und EIN
 * Wort. Was nur Erwachsene angeht (Spenden, Quellcode), liegt unter "i"
 * hinter einer Rechenaufgabe.
 *
 * Eine Szene, mehrere Seiten: Die Landschaft dahinter bleibt stehen, nur der
 * Vordergrund wird neu gebaut. Entschieden wird hier nichts - was "Weiter"
 * startet und ob die Elternschranke aufgeht, rechnet logik/menue.ts.
 *
 * Bedienung: Maus und Finger loesen beim LOSLASSEN aus, und nur auf dem Knopf,
 * auf dem sie heruntergingen. Wer sich vertippt, kann so noch wegziehen - und
 * ein Druck, der eine neue Seite oeffnet, trifft dort nicht gleich den
 * naechsten Knopf. Tastatur: Pfeile oder WASD, Enter oder Leertaste, Esc zurueck.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { LEVEL_LISTE } from "../logik/level-liste.js";
import { TOUCH_WAHLEN, type TouchWahl } from "../logik/einstellungen.js";
import {
  aufgabeText, aufgabeZiehen, naechster, neuesSpielFragt, richtig, tippen, weiterKachel,
  type Aufgabe, type Richtung,
} from "../logik/menue.js";
import { erfolge, erfolgeLoeschen } from "./erfolge-ablage.js";
import { einstellen, einstellungen } from "./einstellungen.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { allesLaden } from "./laden.js";
import { mittigHalten, RAND } from "./buehne.js";
import { vollbildMoeglich, vollbildUmschalten } from "./vollbild.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff;
const BODEN_Y = 640;
/** Die Tafel, auf der jede Unterseite steht. */
const TAFEL = { x: 640, y: 372, breite: 1000, hoehe: 556 };

export type Seite = "start" | "neu" | "einstellungen" | "ueber" | "schranke" | "erwachsene";
/** Wohin Esc und "Zurück" fuehren. Die Elternschranke faellt auf "Über" zurueck. */
const ZURUECK: Readonly<Partial<Record<Seite, Seite>>> =
  { neu: "start", einstellungen: "start", ueber: "start", schranke: "ueber", erwachsene: "ueber" };
/** Zurueck steht die Wahl auf dem Knopf, der hierher fuehrte. */
const HERKUNFT: Readonly<Partial<Record<Seite, string>>> =
  { neu: "neu", einstellungen: "einstellungen", ueber: "ueber", schranke: "erwachsene", erwachsene: "erwachsene" };

type KachelId = "weiter" | "level" | "neu" | "zuzweit" | "fanshop" | "freunde";
/**
 * Die Kacheln des Startbildschirms in Lesereihenfolge. Was `da: false` hat,
 * steht im Plan, aber noch nicht im Spiel - und wird darum gar nicht gezeigt,
 * auch nicht ausgegraut. Einblenden: `da` auf true und in `kachelTun` den Fall
 * ausfuellen. Das Raster richtet sich nach der Zahl der sichtbaren Kacheln.
 */
const KACHELN: ReadonlyArray<{ id: KachelId; da: boolean }> = [
  { id: "weiter", da: true },
  { id: "level", da: true },
  { id: "neu", da: true },
  { id: "zuzweit", da: true },    // Stufe 6: lokaler Koop (ADR 0049)
  { id: "fanshop", da: false },   // Stufe 5
  { id: "freunde", da: false },   // Stufe 7: erst, wenn es den Server gibt
];
const WORT: Record<Exclude<KachelId, "weiter">, string> =
  { level: "Level", neu: "Neues Spiel", zuzweit: "Zu zweit", fanshop: "Fanshop", freunde: "Freunde" };

/** Bis drei Kacheln eine Reihe, darueber zwei. Mittelpunkt und Groesse je Kachel. */
function raster(n: number): Array<{ x: number; y: number; b: number; h: number }> {
  const jeReihe = Math.min(3, n), reihen = Math.ceil(n / 3);
  // Zwei Reihen etwas tiefer: Von der rechten oberen Kachel muss Pfeil hoch das Zahnrad
  // noch erreichen (innerhalb von 45 Grad, logik/menue.ts) - bei 268 lag es knapp daneben.
  const [b, h, abstand, obenY] = reihen === 1 ? [284, 284, 40, 376] : [236, 196, 26, 292];
  return Array.from({ length: n }, (_, i) => {
    const inReihe = Math.min(jeReihe, n - Math.floor(i / jeReihe) * jeReihe);
    const breit = inReihe * b + (inReihe - 1) * abstand;
    return { b, h,
      x: (W.BILD.breite - breit) / 2 + (i % jeReihe) * (b + abstand) + b / 2,
      y: obenY + Math.floor(i / jeReihe) * (h + abstand) };
  });
}

interface Knopf {
  name: string;
  x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle | Phaser.GameObjects.Arc;
  /**
   * Der rote Ring um den gewaehlten Knopf, mit Abstand. Ein Rahmen AUF dem Knopf
   * verschwand auf einem rot gefuellten (der geltenden Wahl in An/Aus).
   */
  ring: Phaser.GameObjects.Rectangle | Phaser.GameObjects.Arc;
  tun: () => void;
}
/** So weit steht der Ring vom Knopf ab, und so dick ist er. */
const RING = { abstand: 6, dicke: 6 };
interface SchriftWahl { farbe?: string; fett?: boolean; breite?: number; ursprung?: [number, number]; mitte?: boolean }

export class SzeneMenue extends Phaser.Scene {
  /** Fuer werkzeug/menue-pruefen.mjs lesbar: wo man steht, was gewaehlt ist. */
  seite: Seite = "start";
  knoepfe: Knopf[] = [];
  wahl = 0;
  aufgabe: Aufgabe = { a: 0, b: 0 };
  eingabe = "";

  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  private eingabeText: Phaser.GameObjects.Text | null = null;
  private gedrueckt: Knopf | null = null;
  private masz = 1;
  private wolfMasz = 1;
  private wolfAnker = { x: 0.5, y: 1 };

  constructor() { super("menue"); }

  preload(): void { allesLaden(this); hintergrundLaden(this, "spetzerfehn"); }

  create(): void {
    const { zoom, teile } = this.cache.json.get("kulisse-info") as
      { zoom: number; teile: Record<string, { oberkante: number }> };
    const wolf = this.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    this.masz = 1 / zoom; this.wolfMasz = 1 / wolf.zoom; this.wolfAnker = wolf.anker;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);

    // Dieselbe Buehne wie die Levelauswahl: Wer von dort zurueckkommt, sieht keinen Sprung.
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, this.masz);
    this.add.image(120, BODEN_Y, "wolf", "idle-00").setScale(this.wolfMasz).setOrigin(wolf.anker.x, wolf.anker.y);

    this.ebene = this.add.container(0, 0).setDepth(10);
    this.gedrueckt = null;
    this.input.on("pointerup", () => { this.gedrueckt = null; });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    this.zeigen("start");
  }

  update(zeit: number): void { this.landschaft.stellen(zeit / 1000); }

  // --- SEITEN ----------------------------------------------------------------

  /** Baut eine Seite neu. `auf`: der Knopf, der vorgewaehlt ist (sonst der Seite ihr eigener). */
  zeigen(seite: Seite, wie: { auf?: string; falsch?: boolean } = {}): void {
    this.ebene.removeAll(true);
    this.knoepfe = [];
    this.gedrueckt = null;
    this.eingabeText = null;
    this.seite = seite;
    let vor = 0;
    if (seite === "start") this.startSeite();
    else if (seite === "neu") vor = this.neuSeite();
    else if (seite === "einstellungen") this.einstellungsSeite();
    else if (seite === "ueber") this.ueberSeite(wie.falsch ?? false);
    else if (seite === "schranke") this.schrankenSeite();
    else this.erwachsenenSeite();
    this.hinweis(seite === "start" ? "Pfeile: wählen   ·   Enter: los   ·   H: Landschaft an/aus"
      : seite === "schranke" ? "Ziffern tippen   ·   Enter: prüfen   ·   Esc: zurück"
      : "Pfeile: wählen   ·   Enter: los   ·   Esc: zurück");
    const i = this.knoepfe.findIndex((k) => k.name === wie.auf);
    this.fokus(i >= 0 ? i : vor);
  }

  private startSeite(): void {
    this.schrift(W.BILD.breite / 2, 78, "Fehntjer Wölfe", 60, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 10);
    const reihe = LEVEL_LISTE.map((l) => l.name);
    const weiter = weiterKachel(erfolge(), reihe);
    const sichtbar = KACHELN.filter((k) => k.da);
    for (const [i, platz] of raster(sichtbar.length).entries()) {
      const id = sichtbar[i]!.id;
      this.kachel(id, platz.x, platz.y, platz.b, platz.h, id === "weiter" ? weiter.wort : WORT[id],
        () => this.kachelTun(id, weiter.level));
      this.kachelBild(id, platz.x, platz.y - platz.h * 0.1, platz.b * 0.66, platz.h * 0.52);
    }
    // Klein in der Ecke, aber gross genug fuer einen Finger (80 px).
    this.rundKnopf("einstellungen", 1100, 74, () => this.zeigen("einstellungen"), (x, y) => this.zahnrad(x, y));
    this.rundKnopf("ueber", 1200, 74, () => this.zeigen("ueber"),
      (x, y) => this.schrift(x, y + 2, "i", 52, { fett: true, farbe: "#18181b" }).setFontFamily("Georgia, serif"));
    // Vollbild oben links, nur wo der Browser es kann (nicht auf dem iPhone, siehe vollbild.ts).
    // Nicht rechts bei den anderen: Dort fing er den Pfeil nach oben von "Neues Spiel" zum Zahnrad ab.
    if (vollbildMoeglich()) this.rundKnopf("vollbild", 80, 74, () => vollbildUmschalten(), (x, y) => this.vollbildZeichen(x, y));
  }

  private kachelTun(id: KachelId, weiterLevel: string): void {
    switch (id) {
      case "weiter": this.scene.start("probe", { level: weiterLevel }); return;
      case "level": this.scene.start("auswahl", {}); return;
      case "neu":
        if (neuesSpielFragt(erfolge())) this.zeigen("neu");
        else this.scene.start("probe", { level: LEVEL_LISTE[0]!.name });
        return;
      case "zuzweit": this.scene.start("auswahl", { spieler: 2 }); return;
      case "fanshop": case "freunde": return;   // spaetere Stufen
    }
  }

  /** "Alles von vorn?" - Nein ist vorgewaehlt: Wer nur Enter haemmert, verliert nichts. */
  private neuSeite(): number {
    const y = 360;
    this.tafel(760, 470, y);
    // Was verloren geht, als Bild: die drei Pokale, daneben der Wolf, der fragt.
    for (const [i, p] of (["pokal-bronze", "pokal-silber", "pokal-gold"] as const).entries())
      this.einpassen(this.neu(this.add.image(468 + i * 78, y - 40, "kulisse", p)), 70, 110, 0.5, 1);
    this.neu(this.add.image(790, y - 36, "wolf", "fragen-16").setScale(this.wolfMasz * 1.15).setOrigin(this.wolfAnker.x, this.wolfAnker.y));
    this.schrift(640, y + 20, "Alles von vorn?", 44, { fett: true });
    this.schrift(640, y + 70, "Deine Pokale sind dann weg.", 30, { farbe: "#3a3f46" });
    this.knopf("ja", 520, y + 160, 200, 96, "Ja", () => {
      erfolgeLoeschen();
      this.scene.start("probe", { level: LEVEL_LISTE[0]!.name });
    });
    this.knopf("nein", 760, y + 160, 200, 96, "Nein", () => this.zeigen("start", { auf: "neu" }));
    return 1;
  }

  private einstellungsSeite(): void {
    this.tafel();
    this.schrift(640, 140, "Einstellungen", 44, { fett: true });
    const e = einstellungen();

    // Landschaft: ein Stueck davon als Bild.
    const y1 = 272;
    this.landschaftBild(232, y1);
    this.schrift(300, y1, "Landschaft", 36, { fett: true, ursprung: [0, 0.5] });
    for (const [i, an] of [true, false].entries())
      this.knopf(`landschaft-${an ? "an" : "aus"}`, 700 + i * 164, y1, 144, 84, an ? "An" : "Aus",
        () => { this.landschaft.umschalten(an); this.zeigen("einstellungen", { auf: `landschaft-${an ? "an" : "aus"}` }); },
        e.landschaft === an);

    // Touch: die Knoepfe auf dem Bildschirm. Gebaut werden sie anderswo, gemerkt hier.
    const y2 = 420;
    this.fingerBild(232, y2);
    this.schrift(300, y2 - 14, "Touch", 36, { fett: true, ursprung: [0, 0.5] });
    this.schrift(300, y2 + 26, "Knöpfe auf dem Bildschirm", 20, { farbe: "#3a3f46", ursprung: [0, 0.5] });
    const WORTE: Record<TouchWahl, string> = { auto: "Auto", an: "An", aus: "Aus" };
    for (const [i, w] of TOUCH_WAHLEN.entries())
      this.knopf(`touch-${w}`, 700 + i * 164, y2, 144, 84, WORTE[w],
        () => { einstellen({ touch: w }); this.zeigen("einstellungen", { auf: `touch-${w}` }); }, e.touch === w);

    this.zurueckKnopf(560);
  }

  private ueberSeite(falsch: boolean): void {
    this.tafel();
    this.schrift(640, 140, "Über das Spiel", 44, { fett: true });
    this.neu(this.add.image(300, 470, "wolf", "jubel-06").setScale(this.wolfMasz * 1.5).setOrigin(this.wolfAnker.x, this.wolfAnker.y));
    const links = 440, breite = 640;
    this.schrift(links, 220, "Fehntjer Wölfe ist ein Spiel von Fans für die Jugend des SV Großefehn.", 28,
      { breite, ursprung: [0, 0], mitte: false });
    this.schrift(links, 318, "Danke an alle Kinder, die mitgespielt und gesagt haben, was ihnen gefällt!", 28,
      { breite, ursprung: [0, 0], mitte: false });
    this.schrift(links, 418, `Version ${__SPIEL_VERSION__}`, 22, { farbe: "#5b616a", ursprung: [0, 0], mitte: false });
    this.zurueckKnopf(560, 500);
    this.knopf("erwachsene", 820, 560, 320, 84, "Für Erwachsene", () => this.zeigen("schranke"));
    if (falsch) this.schrift(820, 500, "Das war leider nicht richtig.", 20, { farbe: "#bf0b02", fett: true });
  }

  /**
   * DIE ELTERNSCHRANKE. Eine Rechenaufgabe, die ein Kind nicht im Kopf hat.
   * Falsch fuehrt zurueck, nicht zur naechsten Aufgabe: Raten soll sich nicht lohnen.
   */
  private schrankenSeite(): void {
    this.tafel();
    this.aufgabe = aufgabeZiehen(Math.random);
    this.eingabe = "";
    this.schrift(640, 140, "Für Erwachsene", 44, { fett: true });
    this.schrift(380, 222, "Bitte rechne:", 28, { farbe: "#3a3f46" });
    this.schrift(380, 300, aufgabeText(this.aufgabe), 64, { fett: true });
    this.neu(this.add.rectangle(380, 400, 220, 92, WEISS).setRounded(14).setStrokeStyle(4, GRAU));
    this.eingabeText = this.schrift(380, 400, "", 60, { fett: true });
    this.schrift(380, 478, "Kinder: Hol dir einen Erwachsenen dazu.", 20, { farbe: "#5b616a" });

    // Wie ein Telefon: 1 2 3 oben, 0 unten in der Mitte.
    const spalten = [764, 882, 1000], reihen = [226, 322, 418, 514], B = 100, H = 78;
    for (let z = 1; z <= 9; z++)
      this.knopf(`ziffer-${z}`, spalten[(z - 1) % 3]!, reihen[Math.floor((z - 1) / 3)]!, B, H, String(z), () => this.tippe(z));
    this.knopf("loeschen", spalten[0]!, reihen[3]!, B, H, "⌫", () => this.tippe(-1));
    this.knopf("ziffer-0", spalten[1]!, reihen[3]!, B, H, "0", () => this.tippe(0));
    this.knopf("pruefen", spalten[2]!, reihen[3]!, B, H, "OK", () => this.pruefen());
    this.zurueckKnopf(580, 380);
  }

  private tippe(ziffer: number): void {
    this.eingabe = ziffer < 0 ? this.eingabe.slice(0, -1) : tippen(this.eingabe, ziffer);
    this.eingabeText?.setText(this.eingabe);
  }

  private pruefen(): void {
    if (richtig(this.aufgabe, this.eingabe)) this.zeigen("erwachsene");
    else this.zeigen("ueber", { falsch: true, auf: "erwachsene" });
  }

  /**
   * Was nur Erwachsene angeht. Zwei Spendenwege, getrennt beschriftet (ADR 0003),
   * und der Quellcode (ADR 0044) - alle drei noch ohne Ziel. Bewusst kein Link:
   * Keiner dieser Wege ist entschieden, und eine erfundene Adresse waere schlimmer
   * als keine.
   */
  private erwachsenenSeite(): void {
    this.tafel();
    this.schrift(640, 132, "Für Erwachsene", 44, { fett: true });
    const WEGE = [
      ["Für die Entwicklung (privat)", "Geht privat an den Macher dieses Spiels, nicht an den Verein."],
      ["Für den SV Großefehn", "Über den eigenen Spendenweg des Vereins. Geht direkt an den Verein."],
      ["Quellcode auf GitHub", "Wie das Spiel gebaut ist."],
    ] as const;
    for (const [i, [titel, text]] of WEGE.entries()) {
      const x = 330 + i * 310, y = 318;
      this.neu(this.add.rectangle(x, y, 286, 236, 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
      this.schrift(x, y - 78, titel, 24, { fett: true, breite: 250 });
      this.schrift(x, y - 6, text, 19, { farbe: "#3a3f46", breite: 250 });
      this.neu(this.add.rectangle(x, y + 76, 170, 44, 0xdfe2e6).setRounded(22));
      this.schrift(x, y + 76, "kommt bald", 20, { fett: true, farbe: "#5b616a" });
    }
    this.schrift(640, 478, "Das Spiel zeigt keine Werbung, sammelt keine Daten und braucht kein Internet.\n"
      + "Der Spielstand liegt nur in diesem Browser.", 20, { farbe: "#3a3f46", breite: 900 });
    this.zurueckKnopf(560);
  }

  // --- BEDIENUNG ---------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const richtung: Richtung | null =
      k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (richtung) { this.fokus(naechster(this.knoepfe, this.wahl, richtung)); return; }
    if (k === "Escape") { this.zurueck(); return; }
    if (c === "KeyH") {
      this.landschaft.umschalten();
      if (this.seite === "einstellungen") this.zeigen("einstellungen", { auf: this.knoepfe[this.wahl]?.name });
      return;
    }
    if (this.seite === "schranke") {
      if (/^[0-9]$/.test(k)) { this.tippe(Number(k)); return; }
      if (k === "Backspace") { this.tippe(-1); return; }
      // Enter prueft immer, egal welche Taste gerade gewaehlt ist: Wer die Zahl tippt, will sie abschicken.
      if (k === "Enter" && !ev.repeat) { this.pruefen(); return; }
    }
    if ((k === "Enter" || k === " ") && !ev.repeat) this.knoepfe[this.wahl]?.tun();
  }

  private zurueck(): void {
    const z = ZURUECK[this.seite];
    if (z) this.zeigen(z, { auf: HERKUNFT[this.seite] });
  }

  private fokus(i: number): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
  }

  // --- BAUSTEINE ---------------------------------------------------------------

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number, wahl: SchriftWahl = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: wahl.mitte === false ? "left" : "center",
      lineSpacing: Math.round(groesse * 0.2),
      ...(wahl.breite ? { wordWrap: { width: wahl.breite } } : {}),
    }).setOrigin(...(wahl.ursprung ?? [0.5, 0.5])));
  }

  private tafel(breite = TAFEL.breite, hoehe = TAFEL.hoehe, y = TAFEL.y): void {
    this.neu(this.add.rectangle(TAFEL.x, y, breite, hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
  }

  private hinweis(text: string): void {
    this.schrift(W.BILD.breite / 2, 690, text, 20, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 5);
  }

  /** Ein Knopf mit Rahmen. `an`: in einer Wahlreihe (An/Aus) der, der gilt - rot gefuellt. */
  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void, an = false): Knopf {
    const rund = Math.min(18, h / 4);
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(rund));
    this.schrift(x, y, wort, h >= 90 ? 40 : 32, { fett: true, farbe: an ? "#ffffff" : "#18181b" });
    return this.anmelden(name, rahmen, this.eckRing(x, y, b, h, rund), tun);
  }

  private kachel(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void): Knopf {
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, WEISS).setRounded(22));
    this.schrift(x, y + h / 2 - h * 0.16, wort, b > 250 ? 42 : 36, { fett: true });
    return this.anmelden(name, rahmen, this.eckRing(x, y, b, h, 22), tun);
  }

  private rundKnopf(name: string, x: number, y: number, tun: () => void, bild: (x: number, y: number) => void): Knopf {
    const rahmen = this.neu(this.add.circle(x, y, 40, WEISS));
    bild(x, y);
    return this.anmelden(name, rahmen, this.neu(this.add.circle(x, y, 40 + RING.abstand)), tun);
  }

  private eckRing(x: number, y: number, b: number, h: number, rund: number): Phaser.GameObjects.Rectangle {
    const a = RING.abstand;
    return this.neu(this.add.rectangle(x, y, b + 2 * a, h + 2 * a).setRounded(rund + a));
  }

  private zurueckKnopf(y: number, x = 640): Knopf {
    const k = this.knopf("zurueck", x, y, 240, 84, "", () => this.zurueck());
    this.pfeil(x - 72, y);
    this.schrift(x + 18, y, "Zurück", 32, { fett: true });
    return k;
  }

  private anmelden(name: string, rahmen: Knopf["rahmen"], ring: Knopf["ring"], tun: () => void): Knopf {
    const i = this.knoepfe.length;
    const k: Knopf = { name, x: rahmen.x, y: rahmen.y, rahmen, ring, tun };
    this.knoepfe.push(k);
    rahmen.setStrokeStyle(3, SCHWARZ);
    ring.setStrokeStyle(RING.dicke, ROT).setVisible(false);
    k.rahmen.setInteractive({ useHandCursor: true });
    k.rahmen.on("pointerover", () => this.fokus(i));
    k.rahmen.on("pointerdown", () => { this.gedrueckt = k; this.fokus(i); });
    k.rahmen.on("pointerup", () => { if (this.gedrueckt === k) { this.gedrueckt = null; k.tun(); } });
    return k;
  }

  /** Ein Bild so gross wie moeglich in einen Kasten, ohne es zu verzerren. */
  private einpassen<T extends Phaser.GameObjects.Image>(bild: T, b: number, h: number, ox = 0.5, oy = 0.5): T {
    return bild.setOrigin(ox, oy).setScale(Math.min(b / bild.width, h / bild.height));
  }

  private kachelBild(id: KachelId, x: number, y: number, b: number, h: number): void {
    const wolf = (rx: number, frame: string, mass = 1) => this.neu(this.add.image(x + rx, y + h / 2, "wolf", frame)
      .setScale(Math.min(h / 118, 1.6) * this.wolfMasz * mass).setOrigin(this.wolfAnker.x, this.wolfAnker.y));
    switch (id) {
      case "weiter": wolf(0, "rennen-03"); return;
      case "level":
        for (const [i, p] of (["pokal-bronze", "pokal-gold", "pokal-silber"] as const).entries())
          this.einpassen(this.neu(this.add.image(x + (i - 1) * b * 0.34, y + h / 2, "kulisse", p)), b * 0.32, h * (i === 1 ? 0.92 : 0.72), 0.5, 1);
        return;
      case "neu": this.einpassen(this.neu(this.add.image(x, y, "kulisse", "ball")), b * 0.6, h * 0.72); return;
      case "zuzweit": wolf(-b * 0.2, "idle-00", 0.8); wolf(b * 0.2, "idle-00", 0.8).setFlipX(true); return;
      case "fanshop": this.einpassen(this.neu(this.add.image(x, y, "kulisse", "ball")), b * 0.5, h * 0.6); return;
      case "freunde": wolf(-b * 0.2, "jubel-06", 0.8); wolf(b * 0.2, "jubel-06", 0.8).setFlipX(true); return;
    }
  }

  /** Vier Ecken, die nach aussen zeigen: das uebliche Zeichen fuer Vollbild. */
  private vollbildZeichen(x: number, y: number): void {
    const g = this.neu(this.add.graphics()).lineStyle(6, SCHWARZ);
    const a = 20, l = 11;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const)
      g.beginPath().moveTo(x + sx * a, y + sy * (a - l)).lineTo(x + sx * a, y + sy * a).lineTo(x + sx * (a - l), y + sy * a).strokePath();
  }

  /** Zahnrad aus acht Zaehnen, gezeichnet: Im Atlas gibt es keins. */
  private zahnrad(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    const punkte: Phaser.Math.Vector2[] = [];
    const zaehne = 8, aussen = 27, innen = 20;
    for (let i = 0; i < zaehne * 4; i++) {
      const w = (i / (zaehne * 4)) * Math.PI * 2 - Math.PI / (zaehne * 4);
      const r = i % 4 === 0 || i % 4 === 1 ? aussen : innen;
      punkte.push(new Phaser.Math.Vector2(x + Math.cos(w) * r, y + Math.sin(w) * r));
    }
    g.fillStyle(SCHWARZ).fillPoints(punkte, true).fillStyle(WEISS).fillCircle(x, y, 8);
  }

  /**
   * Ein Fensterchen ins Fehn: Himmel, Wolke, Wiese, Birke - fuer "Landschaft".
   * Eine Muehle ohne Fluegel las sich in dieser Groesse als Leuchtturm.
   */
  private landschaftBild(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 40, y - 30, 80, 60, 10)
      .fillStyle(0x8fc5e8).fillRect(x - 32, y - 23, 64, 46)
      .fillStyle(WEISS).fillCircle(x - 16, y - 10, 7).fillCircle(x - 7, y - 13, 9).fillCircle(x + 3, y - 9, 6)
      .fillStyle(0x7fae5a).fillRect(x - 32, y + 11, 64, 12);
    this.einpassen(this.neu(this.add.image(x + 17, y + 15, "kulisse", "birke")), 30, 38, 0.5, 1);
  }

  /** Ein Tablet mit einem Fingertupfer - fuer "Touch". */
  private fingerBild(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 40, y - 30, 80, 60, 10)
      .fillStyle(0x8fc5e8).fillRect(x - 32, y - 23, 64, 46)
      .fillStyle(ROT).fillCircle(x + 10, y + 4, 9)
      .lineStyle(3, ROT, 0.5).strokeCircle(x + 10, y + 4, 16);
  }

  private pfeil(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillTriangle(x - 16, y, x + 2, y - 16, x + 2, y + 16).fillRect(x, y - 6, 18, 12);
  }
}
