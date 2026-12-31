/**
 * DER LEVELMAKER (ADR 0094, Stufe 2) - eigene Level bauen und gleich probieren.
 *
 * Vier Seiten in einer Szene:
 *
 *   liste    die eigenen Entwuerfe als Karten, dazu "Neues Level"
 *   anlegen  allein oder zu zweit, Groesse, Kulisse
 *   name     zwei Raeder: Eigenschaft und Ding (logik/levelnamen.ts)
 *   bau      oben Name, Rueckgaengig, Wiederholen, Probieren; darunter die
 *            Uebersicht des ganzen Levels; in der Mitte das Level; unten die
 *            Bausteine
 *
 * Was ein Baustein mit dem Level macht, steht in logik/levelmaker.ts; hier wird
 * nur getippt, gezogen und gezeichnet. Finger und Maus zuerst: Ein Tipp setzt,
 * Ziehen mit Boden, Wasser, Plattform und Steg zieht einen Streifen, Ziehen mit
 * allen anderen schiebt die Ansicht (mit zwei Fingern schiebt es immer).
 *
 * Die Szene hat zwei Kameras: die Hauptkamera fuer alles Feste (Knoepfe, Leisten)
 * und eine Weltkamera, verkleinert, fuer das Level. Was zur Welt gehoert, sieht
 * die Hauptkamera nicht, und umgekehrt.
 *
 * Geladen wird die Szene erst beim Oeffnen (spiel/levelmaker-tuer.ts), samt der
 * Regeln und der Rechnung: Das Hauptmenue bleibt so leicht wie vorher.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { levelPlatzieren, type Platzierung, type Teile } from "../logik/auflage.js";
import { BAUPLAN_LEVEL, bauplanEintrag, bauplanLesen, GROESSEN, type Groesse } from "../logik/bauplan.js";
import { marktRegeln, MINDEST_BAELLE } from "../logik/bauregeln.js";
import { entwurfMachen } from "../logik/entwurf.js";
import type { Level } from "../logik/level.js";
import { KULISSEN, laufzeitLevelSetzen, type Kulisse } from "../logik/level-liste.js";
import * as LM from "../logik/levelmaker.js";
import { DINGE, EIGENSCHAFTEN, levelName, nameErlaubt } from "../logik/levelnamen.js";
import { erdKachel, flaecheKacheln, stegBauen } from "./kulisse-bauen.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { levelPakete, menueLaden, paketeLaden } from "./laden.js";
import { levelmakerOnline } from "./levelmaker-ablage.js";
import { entwuerfe, entwurfLoeschen, entwurfPlatz, entwurfSpeichern, neueEntwurfId, type EntwurfEintrag } from "./levelmaker-entwuerfe.js";
import type { LevelmakerDaten, LevelmakerProbe } from "./levelmaker-tuer.js";
import { aktiv } from "./profil-ablage.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff;
/** "Sprung passt": das einzige Gruen im Spiel, nur hier - Rot heisst schon "geht nicht". */
const GRUEN = 0x2e8b3d;
const WASSER = 0x273b33, WASSER_OBEN = 0x4e6f5c, MEERWASSER = 0x2a1b12, MEERWASSER_OBEN = 0x6b4630;

/** Die feste Aufteilung des Bildes (Spielpixel, 720 hoch). */
const OBEN_LEISTE = 64, UEBERSICHT = { y: 70, h: 44 }, SICHT = { y: 120, h: 486 }, UNTEN = { y: 612, h: 104 };
/** So viel kleiner zeigt die Weltkamera das Level: Zeile 4,5 bis 15,5 passen in die Sicht. */
const ZOOM = 0.9;
/** Diese Zeile steht in der Mitte der Sicht. */
const MITTE_ZEILE = 10;
/** Ab so vielen Punkten Weg ist ein Tipp ein Wischen. */
const WISCHEN_AB = 14;

type Seite = "liste" | "anlegen" | "name" | "bau" | "loeschen";
type Werkzeug = "boden" | "wasser" | "plattform" | "steg" | "ding" | "ball" | "pokal" | "fuchs" | "keiler" | "ziel" | "radierer";
/** Diese Werkzeuge ziehen Streifen; mit allen anderen schiebt Ziehen die Ansicht. */
const STREIFEN: readonly Werkzeug[] = ["boden", "wasser", "plattform", "steg"];
const WERKZEUGE: ReadonlyArray<{ id: Werkzeug; wort: string }> = [
  { id: "boden", wort: "Boden" }, { id: "wasser", wort: "Wasser" }, { id: "plattform", wort: "Plattform" },
  { id: "steg", wort: "Steg" }, { id: "ding", wort: "Dinge" }, { id: "ball", wort: "Ball" }, { id: "pokal", wort: "Pokal" },
  { id: "fuchs", wort: "Fuchs" }, { id: "keiler", wort: "Keiler" }, { id: "ziel", wort: "Ziel" }, { id: "radierer", wort: "Radierer" },
];

interface Knopf { name: string; x: number; y: number; b: number; h: number; tun: () => void }
interface Geste {
  id: number; art: "zeichnen" | "schieben" | "tippen";
  startX: number; startY: number; welt: { x: number; y: number }; scroll: number;
}

export class SzeneLevelmaker extends Phaser.Scene {
  /** Fuer die Pruefung lesbar (werkzeug/levelmaker-pruefen.mjs). */
  seite: Seite = "liste";
  bau: LM.Bau | null = null;
  entwurfId: string | null = null;
  werkzeug: Werkzeug = "boden";
  ding = "";
  befunde: LM.KinderBefund[] = [];
  marken: LM.Sprungmarke[] = [];
  knoepfe: Knopf[] = [];
  letzterHinweis = "";
  level: Level | null = null;

  private teile!: Teile;
  private masz = 1;
  private wolfMasz = 1;
  private wolfAnker = { x: 0.5, y: 1 };
  private ui!: Phaser.GameObjects.Container;
  private welt!: Phaser.Cameras.Scene2D.Camera;
  private oben!: Phaser.Cameras.Scene2D.Camera;
  private weltDinge: Phaser.GameObjects.GameObject[] = [];
  private markenDinge: Phaser.GameObjects.GameObject[] = [];
  private vorschau: Phaser.GameObjects.Rectangle | null = null;
  private sichtRahmen: Phaser.GameObjects.Graphics | null = null;
  private statusText: Phaser.GameObjects.Text | null = null;
  private hinweisText: Phaser.GameObjects.Text | null = null;
  private hinweisUhr: Phaser.Time.TimerEvent | null = null;
  private regelUhr: Phaser.Time.TimerEvent | null = null;
  private platz: Platzierung | null = null;
  private zurueckNach: number | null = null;
  private verlauf: LM.Bau[] = [];
  private vor: LM.Bau[] = [];
  private geste: Geste | null = null;
  private zweiFinger = new Set<number>();
  private gedrueckt = new Map<number, Knopf>();
  private befundNr = 0;
  /** Anlegen: was gewaehlt ist. */
  private neu = { typ: "allein" as LM.Leveltyp, groesse: 250 as Groesse, kulisse: "spetzerfehn" as Kulisse, name: [0, 0] as [number, number] };
  private loeschen: EntwurfEintrag | null = null;

  constructor() { super("levelmaker"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "levelmaker");
    menueLaden(this);
    // Dieselben Pakete wie das Level beim Probieren (spiel/laden.ts): Alle Teile des Katalogs liegen darin.
    paketeLaden(this, levelPakete(BAUPLAN_LEVEL));
  }

  create(daten: LevelmakerDaten = {}): void {
    const k = this.cache.json.get("kulisse-info") as { zoom: number; teile: Teile };
    const wolf = this.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    this.teile = k.teile; this.masz = 1 / k.zoom; this.wolfMasz = 1 / wolf.zoom; this.wolfAnker = wolf.anker;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    this.ui = this.add.container(0, 0).setDepth(100);
    // Drei Kameras, in dieser Reihenfolge gemalt: der Himmel (main), das Level (welt), die Knoepfe (oben).
    // Die Knoepfe liegen so immer ueber dem Level, auch die in der Sicht (Pfeile, Regelanzeige, Hinweis).
    this.welt = this.cameras.add(0, SICHT.y, this.scale.width, SICHT.h).setZoom(ZOOM).setBackgroundColor("#8fc5e8");
    this.oben = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.cameras.main.ignore(this.ui);
    this.welt.ignore(this.ui);
    this.weltDinge = []; this.markenDinge = []; this.geste = null; this.zweiFinger.clear(); this.gedrueckt.clear();
    this.input.on("pointerdown", (p: Phaser.Input.Pointer, ueber: Phaser.GameObjects.GameObject[]) => this.runter(p, ueber));
    this.input.on("pointermove", (p: Phaser.Input.Pointer) => this.bewegen(p));
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => this.hoch(p));
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => this.hoch(p));
    this.input.on("wheel", (_p: Phaser.Input.Pointer, _o: unknown, dx: number, dy: number) => {
      if (this.seite === "bau") this.sichtSetzen(this.sichtMitte() + (Math.abs(dx) > Math.abs(dy) ? dx : dy) / ZOOM);
    });
    this.input.keyboard?.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    const neuLegen = (): void => this.zeigen(this.seite);
    this.scale.on("resize", neuLegen);
    this.events.once("shutdown", () => {
      this.scale.off("resize", neuLegen);
      this.speichern();
    });
    // Zurueck vom Probieren: derselbe Entwurf, dieselbe Stelle.
    const z = daten.zurueck && entwuerfe().find((e) => e.gelesen.ok && e.gelesen.entwurf.id === daten.zurueck!.entwurf);
    if (z && z.gelesen.ok) { this.oeffnen(z, daten.zurueck!.sicht); return; }
    this.zeigen("liste");
  }

  // --- SEITEN ------------------------------------------------------------------

  zeigen(seite: Seite): void {
    this.seite = seite;
    this.ui.removeAll(true);
    this.knoepfe = []; this.gedrueckt.clear();
    this.statusText = null; this.hinweisText = null; this.sichtRahmen = null; this.vorschau = null;
    this.welt.setVisible(seite === "bau").setSize(this.scale.width, SICHT.h);
    this.oben.setSize(this.scale.width, this.scale.height);
    if (seite !== "bau") { this.weltLeeren(); this.boden(); }
    if (seite === "liste") this.listeSeite();
    else if (seite === "anlegen") this.anlegenSeite();
    else if (seite === "name") this.nameSeite();
    else if (seite === "loeschen") this.loeschenSeite();
    else this.bauSeite();
  }

  private get breite(): number { return this.scale.width; }

  /** Unten ein Streifen Moor wie im Menue: Die Seiten ohne Level stehen so auf festem Boden. */
  private boden(): void {
    const vorher = new Set(this.children.list), ml = this.teile["moor-links"]!;
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" }, -40, this.breite + 40, 720 - ml.hoehe * 0.55, this.masz);
    this.ui.add(this.children.list.filter((o) => !vorher.has(o)));
  }

  /** DIE ENTWUERFE: zuerst "Neues Level", dann jeder Entwurf als Karte, der zuletzt geaenderte vorn. */
  private listeSeite(): void {
    const B = this.breite;
    this.titel("Levelmaker", "Bau dein eigenes Level.");
    this.knopf("zurueck", 110, 52, 170, 72, "Zurück", () => this.scene.start("menue", { auf: "levelmaker" }));
    const liste = entwuerfe();
    const spalten = 4, kb = 280, kh = 160, luecke = 22;
    const x0 = (B - (spalten * kb + (spalten - 1) * luecke)) / 2 + kb / 2;
    const platz = (i: number) => ({ x: x0 + (i % spalten) * (kb + luecke), y: 220 + Math.floor(i / spalten) * (kh + luecke) });
    const p0 = platz(0);
    const kannNeu = levelmakerOnline() && entwurfPlatz();
    this.karte("neu", p0.x, p0.y, kb, kh, kannNeu, () => {
      if (!levelmakerOnline()) { this.hinweis("Neue Level gibt es nur mit Internetverbindung."); return; }
      if (!entwurfPlatz()) { this.hinweis("Kein Platz mehr. Lösch erst ein Level."); return; }
      this.neu = { typ: "allein", groesse: 250, kulisse: "spetzerfehn", name: this.zufallsName() };
      this.zeigen("anlegen");
    });
    this.schrift(p0.x, p0.y - 22, "+", 64, { fett: true, farbe: kannNeu ? "#bf0b02" : "#8a9099" });
    this.schrift(p0.x, p0.y + 42, "Neues Level", 28, { fett: true, farbe: kannNeu ? "#18181b" : "#8a9099" });
    for (const [n, e] of liste.entries()) {
      const { x, y } = platz(n + 1);
      if (!e.gelesen.ok) {
        // Kaputt: anzeigen, loeschen lassen, sonst nichts. Die anderen Entwuerfe beruehrt das nicht.
        this.karte(`kaputt-${n}`, x, y, kb, kh, false, () => this.hinweis("Dieses Level ist kaputt. Du kannst es löschen."));
        this.schrift(x, y - 20, "Kaputtes Level", 26, { fett: true, farbe: "#8a9099" });
        this.knopf(`weg-${n}`, x, y + 42, 150, 54, "Löschen", () => { this.loeschen = e; this.zeigen("loeschen"); });
        continue;
      }
      const b = e.gelesen.bau;
      this.karte(`entwurf-${n}`, x, y, kb, kh, true, () => this.oeffnen(e));
      this.passend(this.schrift(x - 18, y - 48, levelName(b.name[0], b.name[1]), 26, { fett: true }), kb - 96);
      this.schrift(x, y - 14, `${LM.KULISSEN_NAMEN[b.kulisse]} · ${LM.GROESSEN_NAMEN[b.groesse]}${b.typ === "zuzweit" ? " · Zu zweit" : ""}`,
        19, { farbe: "#3a3f46" });
      this.vorschauBild(b, x - kb / 2 + 18, y + 18, kb - 36, 46);
      this.rundKnopf(`weg-${n}`, x + kb / 2 - 26, y - kh / 2 + 26, 22, "✕", () => { this.loeschen = e; this.zeigen("loeschen"); });
    }
    if (!levelmakerOnline())
      this.schrift(B / 2, 690, "Ohne Internet baust du an deinen Leveln weiter. Neue gibt es mit Internet.", 22, { farbe: "#ffffff", fett: true })
        .setStroke("#18181b", 5);
  }

  private loeschenSeite(): void {
    const e = this.loeschen, B = this.breite;
    const name = e?.gelesen.ok ? `„${levelName(e.gelesen.bau.name[0], e.gelesen.bau.name[1])}“` : "Das kaputte Level";
    this.tafel();
    this.passend(this.schrift(B / 2, 260, `${name} löschen?`, 44, { fett: true }), 900);
    this.schrift(B / 2, 340, "Dann ist es weg.", 30, { farbe: "#3a3f46" });
    this.knopf("nein", B / 2 - 170, 480, 280, 90, "Nein", () => this.zeigen("liste"));
    this.knopf("ja", B / 2 + 170, 480, 280, 90, "Ja, löschen", () => {
      if (e) entwurfLoeschen(e.schluessel);
      this.loeschen = null;
      this.zeigen("liste");
    }, true);
  }

  /** ANLEGEN: wer spielt, wie lang, wo. */
  private anlegenSeite(): void {
    const B = this.breite, m = B / 2;
    this.titel("Neues Level");
    // Links die Frage, rechts die Antworten in vier festen Spalten.
    const zeile = (y: number, wort: string) => this.schrift(m - 570, y, wort, 28, { fett: true, ursprung: [0, 0.5], farbe: "#ffffff" }).setStroke("#18181b", 6);
    const spalte = (i: number) => m - 240 + i * 240;
    zeile(170, "Wer spielt?");
    for (const [i, [typ, wort]] of ([["allein", "Allein"], ["zuzweit", "Zu zweit"]] as const).entries())
      this.knopf(`typ-${typ}`, spalte(i), 170, 220, 72, wort, () => { this.neu.typ = typ; this.zeigen("anlegen"); }, this.neu.typ === typ);
    zeile(270, "Wie lang?");
    for (const [i, g] of GROESSEN.entries())
      this.knopf(`groesse-${g}`, spalte(i), 270, 220, 72, LM.GROESSEN_NAMEN[g], () => { this.neu.groesse = g; this.zeigen("anlegen"); }, this.neu.groesse === g);
    zeile(370, "Wo?");
    for (const [i, kl] of KULISSEN.entries())
      this.knopf(`kulisse-${kl}`, spalte(i % 4), 370 + Math.floor(i / 4) * 86, 220, 72, LM.KULISSEN_NAMEN[kl],
        () => { this.neu.kulisse = kl; this.zeigen("anlegen"); }, this.neu.kulisse === kl);
    this.knopf("zurueck", m - 170, 640, 280, 84, "Zurück", () => this.zeigen("liste"));
    this.knopf("weiter", m + 170, 640, 280, 84, "Weiter", () => this.zeigen("name"), true);
  }

  private zufallsName(): [number, number] {
    for (;;) {
      const n: [number, number] = [Math.floor(Math.random() * EIGENSCHAFTEN.length), Math.floor(Math.random() * DINGE.length)];
      if (nameErlaubt(n[0], n[1])) return n;
    }
  }

  /** DER NAME: zwei Raeder, Eigenschaft und Ding. Wuerfeln dreht beide. */
  private nameSeite(): void {
    const B = this.breite, m = B / 2, [e, d] = this.neu.name;
    this.titel("Wie heißt dein Level?");
    const rad = (r: 0 | 1, x: number, wort: string) => {
      const laenge = r === 0 ? EIGENSCHAFTEN.length : DINGE.length;
      this.knopf(`rad${r}-hoch`, x, 200, 140, 70, "▲", () => { this.neu.name = LM.naechsterName(this.neu.name, r, -1, laenge); this.zeigen("name"); });
      this.ui.add(this.add.rectangle(x, 310, 380, 100, WEISS).setRounded(20).setStrokeStyle(4, SCHWARZ));
      this.passend(this.schrift(x, 310, wort, 44, { fett: true }), 350).setName(`rad${r}-wort`);
      this.knopf(`rad${r}-runter`, x, 420, 140, 70, "▼", () => { this.neu.name = LM.naechsterName(this.neu.name, r, 1, laenge); this.zeigen("name"); });
    };
    const gross = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
    rad(0, m - 230, gross(EIGENSCHAFTEN[e]!));
    rad(1, m + 230, DINGE[d]!.wort);
    this.passend(this.schrift(m, 525, `„${levelName(e, d)}“`, 52, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 9), B - 120)
      .setName("name-ganz");
    this.knopf("zurueck", m - 340, 640, 260, 84, "Zurück", () => this.zeigen("anlegen"));
    this.knopf("wuerfeln", m, 640, 260, 84, "Würfeln", () => { this.neu.name = this.zufallsName(); this.zeigen("name"); });
    this.knopf("bauen", m + 340, 640, 260, 84, "Bauen", () => this.anlegen(), true);
  }

  /** Legt den Entwurf an und oeffnet ihn - gespeichert ist er sofort. */
  private anlegen(): void {
    if (!levelmakerOnline() || !entwurfPlatz()) { this.zeigen("liste"); return; }
    this.bau = LM.neuerBau(this.neu.typ, this.neu.kulisse, this.neu.groesse, this.neu.name);
    this.entwurfId = neueEntwurfId();
    this.verlauf = []; this.vor = [];
    this.werkzeug = "boden"; this.ding = LM.DINGE_JE_KULISSE[this.bau.kulisse][0]!;
    this.zurueckNach = null;
    this.speichern();
    this.zeigen("bau");
  }

  private oeffnen(e: EntwurfEintrag, sicht?: number): void {
    if (!e.gelesen.ok) return;
    this.bau = e.gelesen.bau;
    this.entwurfId = e.gelesen.entwurf.id;
    this.verlauf = []; this.vor = [];
    if (!LM.DINGE_JE_KULISSE[this.bau.kulisse].includes(this.ding)) this.ding = LM.DINGE_JE_KULISSE[this.bau.kulisse][0]!;
    this.zurueckNach = sicht ?? null;
    this.zeigen("bau");
  }

  // --- DER BAU -------------------------------------------------------------------

  private bauSeite(): void {
    const bau = this.bau!, B = this.breite;
    // Oben: zurueck, Name, Rueckgaengig, Wiederholen, Probieren.
    this.ui.add(this.add.rectangle(0, 0, B, OBEN_LEISTE + UEBERSICHT.h + 12, 0xf4f4f2).setOrigin(0, 0));
    this.knopf("fertig", 80, 34, 140, 56, "← Fertig", () => { this.speichern(); this.zeigen("liste"); });
    this.passend(this.schrift(170, 34, levelName(bau.name[0], bau.name[1]), 28, { fett: true, ursprung: [0, 0.5] }), B - 720);
    this.knopf("rueckgaengig", B - 520, 34, 90, 56, "↶", () => this.rueckgaengig());
    this.knopf("wiederholen", B - 420, 34, 90, 56, "↷", () => this.wiederholen());
    this.knopf("probieren", B - 175, 34, 300, 56, "▶ Probieren", () => this.probieren(), true);
    // Die Uebersicht: das ganze Level klein; antippen oder ziehen springt dorthin.
    const ue = this.add.rectangle(20, UEBERSICHT.y, B - 40, UEBERSICHT.h, 0x8fc5e8).setOrigin(0, 0).setStrokeStyle(2, SCHWARZ);
    this.ui.add(ue);
    ue.setInteractive().setName("uebersicht");
    const springen = (p: Phaser.Input.Pointer) => this.sichtSetzen((p.x - 20) / (B - 40) * W.k(bau.groesse));
    ue.on("pointerdown", springen);
    ue.on("pointermove", (p: Phaser.Input.Pointer) => { if (p.isDown) springen(p); });
    this.knoepfe.push({ name: "uebersicht", x: B / 2, y: UEBERSICHT.y + UEBERSICHT.h / 2, b: B - 40, h: UEBERSICHT.h, tun: () => {} });
    const ueBild = this.add.graphics();
    this.ui.add(ueBild);
    this.uebersichtMalen(ueBild);
    this.sichtRahmen = this.add.graphics();
    this.ui.add(this.sichtRahmen);
    // Seitlich: weiter nach links und rechts, fuer alle ohne Wischen.
    this.rundKnopf("links", 44, SICHT.y + SICHT.h / 2, 34, "◀", () => this.sichtSetzen(this.sichtMitte() - this.sichtBreite() * 0.6));
    this.rundKnopf("rechts", B - 44, SICHT.y + SICHT.h / 2, 34, "▶", () => this.sichtSetzen(this.sichtMitte() + this.sichtBreite() * 0.6));
    // Was die Regeln sagen - antippen springt zur Stelle.
    this.statusText = this.add.text(96, SICHT.y + 10, "", {
      fontFamily: SCHRIFT, fontSize: "24px", fontStyle: "bold", color: "#18181b", backgroundColor: "#ffffffee",
      padding: { x: 14, y: 8 }, wordWrap: { width: B - 300 },
    }).setOrigin(0, 0).setInteractive({ useHandCursor: true }).setName("status");
    this.statusText.on("pointerup", () => this.befundZeigen());
    this.ui.add(this.statusText);
    // Unten: die Bausteine.
    this.ui.add(this.add.rectangle(0, UNTEN.y - 6, B, 720 - UNTEN.y + 6, 0xf4f4f2).setOrigin(0, 0));
    const n = WERKZEUGE.length, wb = Math.min(122, (B - 20) / n);
    const x0 = (B - n * wb) / 2 + wb / 2, my = UNTEN.y + UNTEN.h / 2;
    for (const [i, w] of WERKZEUGE.entries()) this.werkzeugKnopf(w.id, w.wort, x0 + i * wb, my, wb - 8, UNTEN.h - 6);
    if (this.werkzeug === "ding") this.dingLeiste();
    this.weltZeichnen();
    this.sichtSetzen(this.zurueckNach !== null ? W.k(this.zurueckNach) : this.sichtBreite() / 2 - W.k(1));
    this.regelnBald(0);
  }

  private werkzeugKnopf(id: Werkzeug, wort: string, x: number, y: number, b: number, h: number): void {
    const an = this.werkzeug === id;
    const rahmen = this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(14).setStrokeStyle(3, SCHWARZ);
    this.ui.add(rahmen);
    this.werkzeugBild(id, x, y - 12, b * 0.7, h * 0.5, an);
    this.passend(this.schrift(x, y + h / 2 - 17, wort, 18, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 6);
    this.anmelden({ name: `werkzeug-${id}`, x, y, b, h, tun: () => { this.werkzeug = id; this.zeigen("bau"); } }, rahmen);
  }

  /** Ein Bild je Baustein: aus dem Atlas, wo es ihn gibt; Wasser und Radierer gezeichnet. */
  private werkzeugBild(id: Werkzeug, x: number, y: number, b: number, h: number, an: boolean): void {
    const bild = (frame: string) => {
      if (!this.textures.get("kulisse").has(frame)) return;
      const i = this.add.image(x, y, "kulisse", frame);
      i.setScale(Math.min(b / i.width, h / i.height));
      this.ui.add(i);
    };
    const g = this.add.graphics();
    this.ui.add(g);
    switch (id) {
      case "boden": bild("moor-mitte"); return;
      case "wasser":
        g.fillStyle(WASSER).fillRoundedRect(x - b / 2, y - h / 4, b, h * 0.6, 6).fillStyle(WASSER_OBEN).fillRect(x - b / 2, y - h / 4, b, 5);
        return;
      case "plattform": bild("moor-links"); return;
      case "steg": bild("bohlen-mittel"); return;
      case "ding": bild(this.ding || "torf-1"); return;
      case "ball": bild("ball"); return;
      case "pokal": bild("pokal-gold"); return;
      case "fuchs": bild("fuchs"); return;
      case "keiler": bild("keiler"); return;
      case "ziel": bild("stadiontor"); return;
      case "radierer":
        g.fillStyle(an ? WEISS : 0xf2a5a0).fillRoundedRect(x - b * 0.32, y - h * 0.28, b * 0.64, h * 0.56, 8)
          .lineStyle(3, SCHWARZ).strokeRoundedRect(x - b * 0.32, y - h * 0.28, b * 0.64, h * 0.56, 8)
          .lineBetween(x - b * 0.05, y - h * 0.28, x - b * 0.05, y + h * 0.28);
    }
  }

  /** Mit "Dinge": welches Teil der Kulisse - eine kleine Auswahl ueber den Bausteinen. */
  private dingLeiste(): void {
    const namen = LM.DINGE_JE_KULISSE[this.bau!.kulisse], B = this.breite, b = 140, y = UNTEN.y - 50;
    const x0 = B / 2 - ((namen.length - 1) * (b + 12)) / 2;
    for (const [i, name] of namen.entries()) {
      const x = x0 + i * (b + 12), an = this.ding === name;
      const r = this.add.rectangle(x, y, b, 76, an ? ROT : WEISS).setRounded(14).setStrokeStyle(3, SCHWARZ);
      this.ui.add(r);
      const bild = this.add.image(x, y, "kulisse", name);
      bild.setScale(Math.min((b - 20) / bild.width, 60 / bild.height));
      this.ui.add(bild);
      this.anmelden({ name: `ding-${name}`, x, y, b, h: 76, tun: () => { this.ding = name; this.zeigen("bau"); } }, r);
    }
  }

  // --- DIE WELT ZEICHNEN ----------------------------------------------------------

  private weltLeeren(): void {
    for (const o of [...this.weltDinge, ...this.markenDinge]) o.destroy();
    this.weltDinge = []; this.markenDinge = [];
  }

  /** Alles, was `malen` anlegt, gehoert der Welt: Die Hauptkamera sieht es nicht. */
  private inDieWelt(malen: () => void): Phaser.GameObjects.GameObject[] {
    const vorher = new Set(this.children.list);
    malen();
    const neu = this.children.list.filter((o) => !vorher.has(o));
    this.cameras.main.ignore(neu);
    this.oben.ignore(neu);
    return neu;
  }

  /** Das Level, wie es im Spiel aussieht - Boden, Wasser, Plattformen, Stege, Teile - plus Raster und Start. */
  private weltZeichnen(): void {
    const bau = this.bau!;
    this.weltLeeren();
    this.level = LM.bauZuLevel(bau, this.teile);
    this.platz = levelPlatzieren(this.level, this.teile);
    const L = this.level, t = this.teile, masz = this.masz, breite = W.k(bau.groesse);
    this.weltDinge = this.inDieWelt(() => {
      const unten = W.k(16.5);
      // Raster: jede Kachel, damit man sieht, wohin ein Tipp faellt.
      const raster = this.add.graphics().setDepth(1).lineStyle(1, SCHWARZ, 0.1);
      for (let x = 0; x <= bau.groesse; x++) raster.lineBetween(W.k(x), W.k(3), W.k(x), unten);
      for (let z = 3; z <= 16; z++) raster.lineBetween(0, W.k(z), breite, W.k(z));
      const [wf, wo] = bau.kulisse === "timmel" ? [MEERWASSER, MEERWASSER_OBEN] : [WASSER, WASSER_OBEN];
      const wy = W.k(L.BODEN_ZEILE) + W.WASSER_UNTER_KANTE;
      for (const [von, bis] of L.KANAL) {
        this.add.rectangle(W.k(von) - 10, wy, W.k(bis - von) + 20, unten - wy, wf).setOrigin(0, 0).setDepth(2);
        this.add.rectangle(W.k(von) - 10, wy, W.k(bis - von) + 20, 5, wo).setOrigin(0, 0).setDepth(2);
      }
      // Gelaende wie im Spiel (szene-probe.ts): hoch zuerst, darunter Erde bis zum Boden davor.
      const ml = t["moor-links"]!;
      for (const [von, bis, zeile] of [...L.GELAENDE].sort((a, b) => a[2] - b[2])) {
        const x0 = W.k(von), x1 = W.k(bis), bildY = W.k(zeile) - ml.oberkante;
        const drunter = L.GELAENDE.filter(([v, b2, z]) => z > zeile && b2 > von && v < bis).map(([, , z]) => W.k(z) - ml.oberkante);
        const bisY = drunter.length ? Math.min(...drunter) + W.k(0.9) : unten;
        flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" }, x0, x1, bildY, masz);
        const erdeOben = bildY + ml.hoehe - 16;
        if (bisY > erdeOben) {
          const erde = this.add.tileSprite(x0 + 4, erdeOben, x1 - x0 - 8, bisY - erdeOben, erdKachel(this, "kulisse", "moor-mitte")).setOrigin(0, 0);
          erde.tileScaleX = masz; erde.tileScaleY = masz;
        }
      }
      // Stege: Bohlen auf Pfosten, wie im Spiel.
      const kbm = t["bohlen-mittel"]!;
      const pfaehle = this.platz!.teile.filter((p) => p.tabelle === "EINWEG");
      for (const [i, [von, bis, zeile]] of bau.stege.entries())
        stegBauen(this, "kulisse", { bohle: "bohlen-mittel", pfahl: "pfahl" }, W.k(von), W.k(bis), W.k(zeile) - kbm.oberkante + kbm.hoehe,
          [0, 1].map((j) => pfaehle.find((p) => p.nr === i * 2 + j)?.y ?? W.k(13)), kbm.hoehe, 4).destroy();
      // Die Teile, wo die Regel sie hinstellt (auflage.ts). Was schwebt oder steckt, bekommt einen roten Rahmen.
      for (const p of this.platz!.teile) {
        if (!["DINGE", "BAELLE", "POKALE", "RETTUNG", "STADION"].includes(p.tabelle)) continue;
        if (p.tabelle === "STADION" && bau.ziel === null) continue;
        const tm = t[p.name];
        if (!tm) continue;
        const y = p.y ?? W.k(13);
        this.add.image(W.k(p.xLinks), y, "kulisse", p.name).setOrigin(0, 1).setScale(masz).setDepth(p.tabelle === "STADION" ? 3 : 5);
        if (p.verstoss) this.add.rectangle(W.k(p.xLinks), y - tm.hoehe, tm.breite, tm.hoehe).setOrigin(0, 0).setStrokeStyle(4, ROT).setDepth(6);
      }
      // Gegner mit ihrem Weg.
      for (const [art, liste] of [["fuchs", L.FUECHSE], ["keiler", L.KEILER]] as const)
        for (const [x, z, von, bis] of liste) {
          const g = this.add.graphics().setDepth(6).lineStyle(5, WEISS, 0.95).lineBetween(W.k(von), W.k(z) + 8, W.k(bis), W.k(z) + 8)
            .fillStyle(WEISS, 0.95);
          g.fillTriangle(W.k(von) - 10, W.k(z) + 8, W.k(von) + 4, W.k(z), W.k(von) + 4, W.k(z) + 16);
          g.fillTriangle(W.k(bis) + 10, W.k(z) + 8, W.k(bis) - 4, W.k(z), W.k(bis) - 4, W.k(z) + 16);
          this.add.image(W.k(x), W.k(z), "kulisse", art).setOrigin(0.5, 1).setScale(masz).setDepth(5);
        }
      // Der Start: Hier steht der Wolf.
      this.add.image(W.k(LM.START), W.k(LM.BODEN), "wolf-titel", "idle-00").setScale(this.wolfMasz * 0.9)
        .setOrigin(this.wolfAnker.x, this.wolfAnker.y).setDepth(5);
      this.add.text(W.k(LM.START), W.k(LM.BODEN) - 118, "Start", {
        fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#18181b", padding: { x: 8, y: 3 },
      }).setOrigin(0.5, 1).setDepth(7);
      if (bau.ziel === null) {
        // Wo das Ziel hin kann, schon zu sehen: ein Schild am Ende.
        this.add.text(W.k(LM.zielHoechstens(bau.groesse, t) + 3), W.k(9), "Ziel fehlt", {
          fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#bf0b02", padding: { x: 8, y: 3 },
        }).setOrigin(0.5).setDepth(7);
      }
    });
  }

  /** Die Sprungmarken: ein Bogen von Kante zu Kante und ein Schild darueber. */
  private markenZeichnen(): void {
    for (const o of this.markenDinge) o.destroy();
    this.markenDinge = this.inDieWelt(() => {
      for (const m of this.marken) {
        const farbe = m.ok ? GRUEN : ROT;
        const a = new Phaser.Math.Vector2(W.k(m.von.x), W.k(m.von.zeile) - 6), b = new Phaser.Math.Vector2(W.k(m.nach.x), W.k(m.nach.zeile) - 6);
        const hoch = Math.min(a.y, b.y) - W.k(1.6);
        const kurve = new Phaser.Curves.QuadraticBezier(a, new Phaser.Math.Vector2((a.x + b.x) / 2, hoch), b);
        this.add.graphics().setDepth(8).lineStyle(6, WEISS, 0.9).strokePoints(kurve.getPoints(20))
          .lineStyle(4, farbe).strokePoints(kurve.getPoints(20)).fillStyle(farbe).fillCircle(b.x, b.y, 7);
        this.add.text((a.x + b.x) / 2, hoch - 6, m.text, {
          fontFamily: SCHRIFT, fontSize: "24px", fontStyle: "bold", color: "#ffffff",
          backgroundColor: m.ok ? "#2e8b3d" : "#bf0b02", padding: { x: 10, y: 4 },
        }).setOrigin(0.5, 1).setDepth(9).setName(`marke-${m.ok ? "gruen" : "rot"}`);
      }
    });
  }

  /** Die Uebersicht: Land, Wasser, Plattformen, Baelle, Ziel - ein Strich je Ding. */
  private uebersichtMalen(g: Phaser.GameObjects.Graphics): void {
    const bau = this.bau!, B = this.breite, s = (B - 40) / bau.groesse, y0 = UEBERSICHT.y, h = UEBERSICHT.h;
    const X = (x: number) => 20 + x * s, Y = (z: number) => y0 + h - (16 - z) * h / 9;
    for (const [v, b] of LM.landSpannen(bau)) g.fillStyle(0x5b7a3a).fillRect(X(v), Y(LM.BODEN), (b - v) * s, y0 + h - Y(LM.BODEN));
    for (const [v, b] of bau.wasser) g.fillStyle(WASSER).fillRect(X(v), Y(LM.BODEN) + 3, (b - v) * s, y0 + h - Y(LM.BODEN) - 3);
    for (const [v, b, z] of bau.huegel) g.fillStyle(0x5b7a3a).fillRect(X(v), Y(z), (b - v) * s, y0 + h - Y(z));
    for (const [v, b, z] of bau.stege) g.fillStyle(0x8a5a2b).fillRect(X(v), Y(z), (b - v) * s, 3);
    for (const [x] of bau.baelle) g.fillStyle(WEISS).fillRect(X(x), y0 + 6, 2, 6);
    for (const [x] of [...bau.fuechse, ...bau.keiler]) g.fillStyle(0xd2691e).fillRect(X(x) - 1, y0 + 14, 3, 6);
    if (bau.ziel !== null) g.fillStyle(ROT).fillRect(X(bau.ziel), y0 + 2, Math.max(4, 7 * s), h - 4);
  }

  private sichtRahmenMalen(): void {
    const g = this.sichtRahmen, bau = this.bau;
    if (!g || !bau) return;
    const B = this.breite, s = (B - 40) / W.k(bau.groesse), v = this.welt.worldView;
    g.clear().lineStyle(4, ROT).strokeRect(20 + Math.max(0, v.x) * s, UEBERSICHT.y + 1, Math.min(W.k(bau.groesse), v.width) * s, UEBERSICHT.h - 2);
  }

  /** Ein Entwurf als kleines Bild auf seiner Karte. */
  private vorschauBild(bau: LM.Bau, x: number, y: number, b: number, h: number): void {
    const g = this.add.graphics();
    this.ui.add(g);
    const s = b / bau.groesse, Y = (z: number) => y + h - (16 - z) * h / 9;
    g.fillStyle(0x8fc5e8).fillRect(x, y, b, h);
    for (const [v, w] of LM.landSpannen(bau)) g.fillStyle(0x5b7a3a).fillRect(x + v * s, Y(LM.BODEN), (w - v) * s, y + h - Y(LM.BODEN));
    for (const [v, w, z] of bau.huegel) g.fillStyle(0x5b7a3a).fillRect(x + v * s, Y(z), (w - v) * s, y + h - Y(z));
    if (bau.ziel !== null) g.fillStyle(ROT).fillRect(x + bau.ziel * s, y + 4, Math.max(3, 7 * s), h - 8);
    g.lineStyle(2, SCHWARZ).strokeRect(x, y, b, h);
  }

  // --- ANSICHT ---------------------------------------------------------------------

  private sichtBreite(): number { return this.breite / ZOOM; }
  private sichtMitte(): number { return this.welt.midPoint.x; }

  /** Die Mitte der Ansicht nach x (Spielpixel der Welt), am Rand des Levels angehalten. */
  sichtSetzen(x: number): void {
    const bau = this.bau;
    if (!bau) return;
    const halb = this.sichtBreite() / 2, breite = W.k(bau.groesse);
    const mitte = breite + W.k(2) < 2 * halb ? breite / 2 : Math.max(halb - W.k(2), Math.min(breite + W.k(2) - halb, x));
    this.welt.centerOn(mitte, W.k(MITTE_ZEILE));
    this.welt.preRender();
    this.sichtRahmenMalen();
  }

  /** Spielpixel auf dem Bildschirm fuer eine Stelle im Level (Kacheln, Zeilen) - fuer die Pruefung. */
  weltPunkt(x: number, zeile: number): { x: number; y: number } {
    const v = this.welt.worldView;
    return { x: this.welt.x + (W.k(x) - v.x) * ZOOM, y: this.welt.y + (W.k(zeile) - v.y) * ZOOM };
  }

  // --- TIPPEN, ZIEHEN, WISCHEN ---------------------------------------------------------

  private inSicht(p: Phaser.Input.Pointer): boolean { return p.y >= SICHT.y && p.y < SICHT.y + SICHT.h; }

  private runter(p: Phaser.Input.Pointer, ueber: Phaser.GameObjects.GameObject[]): void {
    if (this.seite !== "bau" || ueber.length || !this.inSicht(p)) return;
    this.zweiFinger.add(p.id);
    const w = this.welt.getWorldPoint(p.x, p.y);
    // Der zweite Finger: Jetzt wird geschoben, was der erste auch angefangen hat.
    if (this.zweiFinger.size > 1 && this.geste) {
      this.geste = { ...this.geste, art: "schieben", startX: this.input.manager.pointers.find((q) => q.id === this.geste!.id)?.x ?? p.x,
        scroll: this.sichtMitte() };
      this.vorschauWeg();
      return;
    }
    this.geste = { id: p.id, art: STREIFEN.includes(this.werkzeug) ? "zeichnen" : "tippen", startX: p.x, startY: p.y,
      welt: { x: w.x, y: w.y }, scroll: this.sichtMitte() };
  }

  private bewegen(p: Phaser.Input.Pointer): void {
    const g = this.geste;
    if (!g || p.id !== g.id || !p.isDown) return;
    const dx = p.x - g.startX, dy = p.y - g.startY;
    if (g.art === "tippen" && Math.hypot(dx, dy) > WISCHEN_AB) g.art = "schieben";
    if (g.art === "schieben") { this.sichtSetzen(g.scroll - dx / ZOOM); return; }
    if (g.art === "zeichnen") this.vorschauZeigen(g.welt, this.welt.getWorldPoint(p.x, p.y));
  }

  private hoch(p: Phaser.Input.Pointer): void {
    this.zweiFinger.delete(p.id);
    const g = this.geste;
    if (!g || p.id !== g.id) return;
    this.geste = null;
    this.vorschauWeg();
    if (g.art === "schieben") return;
    const ende = this.welt.getWorldPoint(p.x, p.y);
    const gezogen = g.art === "zeichnen" && Math.abs(ende.x - g.welt.x) > W.k(0.8);
    this.anwenden(g.welt.x / W.KACHEL, g.welt.y / W.KACHEL, gezogen ? ende.x / W.KACHEL : null);
  }

  private vorschauZeigen(a: { x: number; y: number }, b: { x: number; y: number }): void {
    const von = Math.floor(Math.min(a.x, b.x) / W.KACHEL), bis = Math.ceil(Math.max(a.x, b.x) / W.KACHEL);
    const zeile = this.werkzeug === "boden" || this.werkzeug === "wasser" ? LM.BODEN : Math.round(a.y / W.KACHEL);
    if (!this.vorschau) {
      [this.vorschau] = this.inDieWelt(() => { this.add.rectangle(0, 0, 1, 1, ROT, 0.3).setOrigin(0, 0).setDepth(10).setStrokeStyle(3, ROT); }) as
        [Phaser.GameObjects.Rectangle];
    }
    const y = W.k(zeile), unten = this.werkzeug === "steg" ? y + 14 : W.k(16);
    this.vorschau!.setPosition(W.k(von), y).setSize(W.k(bis - von), unten - y);
  }

  private vorschauWeg(): void { this.vorschau?.destroy(); this.vorschau = null; }

  /** Ein Tipp (bis = null) oder ein gezogener Streifen von x bis `bis`, in Kacheln. */
  anwenden(x: number, zeile: number, bis: number | null): void {
    const bau = this.bau!, t = this.teile, s = Math.floor(x);
    let a: LM.Aenderung | { bau: LM.Bau; was: LM.Treffer };
    switch (this.werkzeug) {
      case "boden": a = LM.bodenZiehen(bau, bis ?? s - 1, bis !== null ? x : s + 2); break;
      case "wasser": a = LM.wasserZiehen(bau, bis ?? s - 1, bis !== null ? x : s + 2, t); break;
      case "plattform": a = LM.huegelSetzen(bau, bis !== null ? x : s - 1, bis ?? s + LM.HUEGEL_LAENGE.standard - 1, zeile, t); break;
      case "steg": a = LM.stegSetzen(bau, bis !== null ? x : s - 2, bis ?? s + LM.STEG_LAENGE.standard - 2, zeile, t); break;
      case "ding": a = LM.dingSetzen(bau, x, this.ding, t); break;
      case "ball": a = LM.ballSetzen(bau, x, zeile, t); break;
      case "pokal": a = LM.pokalSetzen(bau, x, zeile); break;
      case "fuchs": case "keiler": a = LM.gegnerSetzen(bau, this.werkzeug, x); break;
      case "ziel": a = LM.zielSetzen(bau, x, t); break;
      case "radierer": a = LM.radieren(bau, x, zeile, t); break;
    }
    if ("hinweis" in a) { this.hinweis(a.hinweis); return; }
    this.aendern(a.bau);
  }

  private aendern(neu: LM.Bau): void {
    if (this.bau) this.verlauf.push(this.bau);
    if (this.verlauf.length > 100) this.verlauf.shift();
    this.vor = [];
    this.bau = neu;
    this.nachAenderung();
  }

  private nachAenderung(): void {
    this.speichern();
    this.zurueckNach = this.sichtMitte() / W.KACHEL;
    const mitte = this.sichtMitte();
    this.zeigen("bau");
    this.sichtSetzen(mitte);
  }

  rueckgaengig(): void {
    const b = this.verlauf.pop();
    if (!b || !this.bau) { this.hinweis("Da ist nichts mehr zum Zurücknehmen."); return; }
    this.vor.push(this.bau);
    this.bau = b;
    this.nachAenderung();
  }

  wiederholen(): void {
    const b = this.vor.pop();
    if (!b || !this.bau) return;
    this.verlauf.push(this.bau);
    this.bau = b;
    this.nachAenderung();
  }

  // --- REGELN -------------------------------------------------------------------------

  /** Die Regeln nach einer kurzen Pause: Wer schnell hintereinander tippt, wartet nicht auf jede Rechnung. */
  private regelnBald(ms = 250): void {
    this.regelUhr?.remove();
    this.regelUhr = this.time.delayedCall(ms, () => this.regelnJetzt());
  }

  /** Die Regeln sofort (die Pruefung ruft das auch, statt zu warten). */
  regelnJetzt(): void {
    const bau = this.bau;
    if (!bau || this.seite !== "bau" || !this.level || !this.platz) return;
    const b = LM.bauZuBauplan(bau, this.teile);
    this.marken = LM.sprungmarken(this.platz.flaechen);
    this.befunde = [...LM.sprungBefunde(this.marken), ...LM.kinderBefunde(marktRegeln(b, this.teile), bau)];
    this.befundNr = 0;
    this.statusZeigen();
    this.markenZeichnen();
  }

  private statusZeigen(): void {
    const t = this.statusText;
    if (!t) return;
    const rot = this.befunde.filter((b) => b.rot).length;
    const b = this.befunde[this.befundNr % Math.max(1, this.befunde.length)];
    if (!b) { t.setText("✓ Alles passt.").setColor("#2e8b3d"); return; }
    const mehr = this.befunde.length > 1 ? `   (${(this.befundNr % this.befunde.length) + 1} von ${this.befunde.length})` : "";
    t.setText(`${rot ? "✗" : "!"} ${b.text}${mehr}`).setColor(b.rot ? "#bf0b02" : "#18181b");
  }

  /** Antippen: zur Stelle springen; noch einmal: der naechste Befund. */
  private befundZeigen(): void {
    const b = this.befunde[this.befundNr % Math.max(1, this.befunde.length)];
    if (b?.x !== undefined) this.sichtSetzen(W.k(b.x));
    if (this.befunde.length > 1) { this.befundNr++; this.statusZeigen(); }
  }

  // --- PROBIEREN ------------------------------------------------------------------------

  private probieren(): void {
    const bau = this.bau!;
    if (bau.ziel === null) { this.hinweis("Stell erst das Ziel auf."); return; }
    // Wie die Regel (bauregeln.ts): ohne genug Baelle kein Probieren, spaeter auch kein Einreichen.
    if (bau.baelle.length < MINDEST_BAELLE) { this.hinweis(`Leg noch mehr Bälle hin. Mindestens ${MINDEST_BAELLE}.`); return; }
    this.speichern();
    const r = bauplanLesen(JSON.stringify(LM.bauZuBauplan(bau, this.teile)), { herkunft: "netz" });
    if (!r.ok) { this.hinweis("Das Level ist kaputt. Nimm die letzte Änderung zurück."); return; }
    laufzeitLevelSetzen(bauplanEintrag(r.bauplan, undefined, levelName(bau.name[0], bau.name[1])));
    const sicht = this.sichtMitte() / W.KACHEL;
    const probe: LevelmakerProbe = { level: BAUPLAN_LEVEL, spieler: bau.typ === "zuzweit" ? 2 : 1,
      probieren: { ab: LM.probierFahne(r.bauplan.level.RETTUNG, sicht), zurueck: { entwurf: this.entwurfId!, sicht } } };
    // Zu zweit waehlt erst Spieler 2 sein Profil, wie vor jedem Level zu zweit (ADR 0083).
    if (probe.spieler === 2) this.scene.start("menue", { levelmakerProbe: probe });
    else this.scene.start("probe", probe);
  }

  /** Legt den Entwurf ab. Geht das nicht (Speicher voll), sagt es das. */
  private speichern(): void {
    const bau = this.bau, id = this.entwurfId;
    if (!bau || !id) return;
    const e = entwurfMachen(id, aktiv().id, Date.now(), bau.ziel !== null, LM.bauZuBauplan(bau, this.teile));
    if (!entwurfSpeichern(e)) this.hinweis("Speichern ging nicht. Der Speicher ist voll.");
  }

  // --- TASTEN -------------------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    if (ev.key === "Escape") {
      if (this.seite === "bau") { this.speichern(); this.zeigen("liste"); }
      else if (this.seite === "liste") this.scene.start("menue", { auf: "levelmaker" });
      else if (this.seite === "name") this.zeigen("anlegen");
      else this.zeigen("liste");
      return;
    }
    if (this.seite !== "bau") return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.shiftKey ? this.wiederholen() : this.rueckgaengig(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") { this.wiederholen(); return; }
    if (ev.key === "ArrowLeft") this.sichtSetzen(this.sichtMitte() - W.k(8));
    if (ev.key === "ArrowRight") this.sichtSetzen(this.sichtMitte() + W.k(8));
  }

  // --- BAUSTEINE DER OBERFLAECHE ------------------------------------------------------

  private schrift(x: number, y: number, text: string, groesse: number,
                  wahl: { fett?: boolean; farbe?: string; ursprung?: [number, number]; breite?: number } = {}): Phaser.GameObjects.Text {
    const t = this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, fontStyle: wahl.fett ? "bold" : "normal", color: wahl.farbe ?? "#18181b",
      align: "center", ...(wahl.breite ? { wordWrap: { width: wahl.breite } } : {}),
    }).setOrigin(...(wahl.ursprung ?? [0.5, 0.5]));
    this.ui.add(t);
    return t;
  }

  private passend(t: Phaser.GameObjects.Text, breite: number): Phaser.GameObjects.Text {
    if (t.width > breite) t.setScale((breite - 0.01) / t.width);
    return t;
  }

  private titel(text: string, unter?: string): void {
    this.schrift(this.breite / 2, 56, text, 52, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 10);
    if (unter) this.schrift(this.breite / 2, 112, unter, 26, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 6);
  }

  private tafel(): void {
    this.ui.add(this.add.rectangle(this.breite / 2, 380, 1000, 480, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
  }

  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void, an = false): Knopf {
    const r = this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(Math.min(18, h / 4)).setStrokeStyle(3, SCHWARZ);
    this.ui.add(r);
    this.passend(this.schrift(x, y, wort, h >= 80 ? 34 : 28, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 20);
    return this.anmelden({ name, x, y, b, h, tun }, r);
  }

  private rundKnopf(name: string, x: number, y: number, r: number, zeichen: string, tun: () => void): Knopf {
    const c = this.add.circle(x, y, r, WEISS).setStrokeStyle(3, SCHWARZ);
    this.ui.add(c);
    this.schrift(x, y + 1, zeichen, Math.round(r * 1.1), { fett: true });
    return this.anmelden({ name, x, y, b: 2 * r, h: 2 * r, tun }, c);
  }

  private karte(name: string, x: number, y: number, b: number, h: number, an: boolean, tun: () => void): void {
    const r = this.add.rectangle(x, y, b, h, WEISS, an ? 1 : 0.75).setRounded(20).setStrokeStyle(4, an ? SCHWARZ : GRAU);
    this.ui.add(r);
    this.anmelden({ name, x, y, b, h, tun }, r);
  }

  /** Ein Knopf loest beim Loslassen aus, wenn er auch beim Druecken getroffen war (wie im Menue). */
  private anmelden(k: Knopf, rahmen: Phaser.GameObjects.Shape): Knopf {
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) === k) { this.gedrueckt.delete(p.id); k.tun(); }
    });
    return k;
  }

  /** Ein kurzer Satz in der Mitte, der von selbst wieder geht. */
  hinweis(text: string): void {
    this.letzterHinweis = text;
    this.hinweisUhr?.remove();
    this.hinweisText?.destroy();
    this.hinweisText = this.add.text(this.breite / 2, SICHT.y + SICHT.h / 2, text, {
      fontFamily: SCHRIFT, fontSize: "30px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#18181bdd",
      padding: { x: 20, y: 12 }, align: "center", wordWrap: { width: Math.min(900, this.breite - 80) },
    }).setOrigin(0.5).setDepth(200).setName("hinweis");
    this.ui.add(this.hinweisText);
    this.hinweisUhr = this.time.delayedCall(2600, () => { this.hinweisText?.destroy(); this.hinweisText = null; });
  }
}
