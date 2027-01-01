/**
 * DER LEVELMAKER (ADR 0094, Stufe 2) - eigene Level bauen und gleich probieren.
 *
 * Fuenf Seiten in einer Szene:
 *
 *   liste    die eigenen Entwuerfe als Karten, dazu "Neues Level"
 *   anlegen  allein oder zu zweit, Groesse, Kulisse
 *   name     zwei Raeder: Eigenschaft und Ding (logik/levelnamen.ts)
 *   bau      oben Name, Rueckgaengig, Wiederholen, Von vorn, Ab hier; darunter die
 *            Uebersicht des ganzen Levels; in der Mitte das Level; unten die
 *            Bausteine, nach Reitern geordnet (Boden, Am Wasser, Bewegt ...),
 *            ganz rechts der Radierer
 *   eingebaut nur im Entwicklungsbau: ein eingebautes Level als Bauplan oeffnen
 *            und unveraendert wieder sichern (Beweis "alles darstellbar")
 *   mitbauen die drei Bilder des anderen Kinds eintippen und mitbauen (ADR 0102)
 *
 * ZU ZWEIT BAUEN (ADR 0102): Auf der Bauseite oeffnet "Zu zweit" einen Raum im Treff.
 * Das andere Kind tippt unter "Mitbauen" die drei Bilder ein, und beide bauen am
 * selben Level; jeder sieht, wo der andere zeigt, in dessen Farbe und mit Namen.
 * Was dabei wer in welcher Reihenfolge tut, regelt spiel/zusammen-bauen.ts; hier
 * wird nur getippt und gezeigt - dieselben Befehle wie allein (logik/zusammen-bauen.ts).
 *
 * Was ein Baustein mit dem Level macht, steht in logik/levelmaker.ts und
 * logik/levelmaker-teile.ts; hier wird nur getippt, gezogen und gezeichnet.
 * Finger und Maus zuerst: Ein Tipp setzt, noch ein Tipp auf denselben Baustein
 * nimmt seine naechste Stufe, Ziehen mit Streifen-Werkzeugen (Boden, Wasser,
 * Plattform, Steg, fester Steg, Eis, Wind, Bretter) zieht einen Streifen, Ziehen
 * mit allen anderen schiebt die Ansicht (mit zwei Fingern schiebt es immer).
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
import { BAUPLAN_LEVEL, bauplanAusLevel, bauplanEintrag, bauplanLesen, GROESSEN, type Groesse } from "../logik/bauplan.js";
import { levelRegeln, marktRegeln, MINDEST_BAELLE } from "../logik/bauregeln.js";
import { entwurfMachen } from "../logik/entwurf.js";
import type { Level } from "../logik/level.js";
import { ALLE_LEVEL, bauplanPakete, KULISSEN, laufzeitLevelSetzen, levelEintrag, type Kulisse } from "../logik/level-liste.js";
import * as LM from "../logik/levelmaker.js";
import * as LT from "../logik/levelmaker-teile.js";
import { DINGE, EIGENSCHAFTEN, levelName, nameErlaubt } from "../logik/levelnamen.js";
import { erdKachel, flaecheKacheln, stegBauen } from "./kulisse-bauen.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { menueLaden, paketDa, paketeLaden, wolfLaden } from "./laden.js";
import { dateiDa } from "./dateien.js";
import { levelmakerOnline } from "./levelmaker-ablage.js";
import { RAUM_LAENGE, RAUM_WORT, RAUM_ZEICHEN, type Raumzeichen } from "../logik/fern-protokoll.js";
import { befehlAnwenden, RUECK, VOR, type Befehl, type Ergebnis } from "../logik/zusammen-bauen.js";
import { fernEndeText, fernSitzung, treffDa } from "./fern-spiel.js";
import { raumZeichenMalen } from "./raum-bilder.js";
import { PLATZ_FARBE, PLATZ_FARBE_TEXT, zusammen, zusammenAnschliessen, zusammenBeitreten, zusammenOeffnen, type Zusammen } from "./zusammen-bauen.js";
import { durchgespieltMerken, entwuerfe, entwurfLoeschen, entwurfPlatz, entwurfSpeichern, neueEntwurfId, type EntwurfEintrag } from "./levelmaker-entwuerfe.js";
import type { LevelmakerDaten, LevelmakerProbe } from "./levelmaker-tuer.js";
import { aktiv } from "./profil-ablage.js";
import { spielBildAufstellen, type SpielBild } from "./levelmaker-spielbild.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff;
/** "Sprung passt": das einzige Gruen im Spiel, nur hier - Rot heisst schon "geht nicht". */
const GRUEN = 0x2e8b3d;
const WASSER = 0x273b33, WASSER_OBEN = 0x4e6f5c, MEERWASSER = 0x2a1b12, MEERWASSER_OBEN = 0x6b4630;

/**
 * Die feste Aufteilung des Bildes (Spielpixel, 720 hoch): oben Leiste und Uebersicht, in der Mitte
 * das Level, darunter die Werkzeuge des gewaehlten Reiters, ganz unten die Reiter. Die Reiter sind
 * 68 hoch: Auf dem Telefon quer (844 x 390) sind das noch 37 Bildpunkte fuer einen Kinderfinger.
 */
const OBEN_LEISTE = 64, UEBERSICHT = { y: 70, h: 44 }, SICHT = { y: 120, h: 426 }, UNTEN = { y: 552, h: 86 }, REITER_ZEILE = { y: 644, h: 72 };
/** Wo in der oberen Leiste "Zu zweit bauen" steht - zu zweit an derselben Stelle das Schild des anderen. */
const LEISTE = { zuZweit: (B: number): number => B - 690 };
/** So viel kleiner zeigt die Weltkamera das Level: knapp elf Zeilen um MITTE_ZEILE passen in die Sicht. */
const ZOOM = 0.82;
/** Diese Zeile steht in der Mitte der Sicht. */
const MITTE_ZEILE = 10;
/** Ab so vielen Punkten Weg ist ein Tipp ein Wischen. */
const WISCHEN_AB = 14;

type Seite = "liste" | "anlegen" | "name" | "bau" | "loeschen" | "eingebaut" | "mitbauen";
/** Ein Grundbaustein (logik/levelmaker.ts) oder ein weiterer Baustein (id aus logik/levelmaker-teile.ts). */
type Werkzeug = string;
/** Die Grundbausteine aus Stufe 2, je in ihrem Reiter; die weiteren kommen aus TEIL_ARTEN. */
const GRUND: ReadonlyArray<{ id: Werkzeug; wort: string; reiter: LT.Reiter; streifen?: true }> = [
  { id: "boden", wort: "Boden", reiter: "boden", streifen: true }, { id: "wasser", wort: "Wasser", reiter: "boden", streifen: true },
  { id: "plattform", wort: "Plattform", reiter: "boden", streifen: true }, { id: "steg", wort: "Steg", reiter: "boden", streifen: true },
  { id: "fuchs", wort: "Fuchs", reiter: "gegner" }, { id: "keiler", wort: "Keiler", reiter: "gegner" },
  { id: "ball", wort: "Ball", reiter: "sammeln" }, { id: "pokal", wort: "Pokal", reiter: "sammeln" }, { id: "ziel", wort: "Ziel", reiter: "sammeln" },
  { id: "ding", wort: "Dinge", reiter: "zier" },
];
/** Werkzeuge mit Auswahlleiste: welches Teil, welche Pflanze, welcher Bau am Weg. */
const MIT_WAHL = ["ding", "schmuck", "bauten"];
/** Die Werkzeuge eines Reiters, in der Reihenfolge der Leiste. */
const werkzeugeIn = (r: LT.Reiter): Array<{ id: Werkzeug; wort: string }> =>
  [...GRUND.filter((g) => g.reiter === r), ...LT.TEIL_ARTEN.filter((a) => a.reiter === r)].map(({ id, wort }) => ({ id, wort }));
const reiterVon = (w: Werkzeug): LT.Reiter | null => GRUND.find((g) => g.id === w)?.reiter ?? LT.teilArt(w)?.reiter ?? null;
const istStreifen = (w: Werkzeug): boolean => !!GRUND.find((g) => g.id === w)?.streifen || !!LT.teilArt(w)?.gezogen;

/** Was levelPlatzieren hinstellt (auflage.ts) und der Levelmaker darum an seinem Platz zeichnet. */
const PLATZ_TABELLEN = ["DINGE", "BAELLE", "POKALE", "RETTUNG", "STADION", "SCHMUCK", "ZETTEL"];
/** Was weltZeichnen selbst zeichnet oder gar nicht zeigt; alles andere zeigt levelmaker-teile.ts (bilderVon). */
const SELBST_GEZEICHNET = new Set([...PLATZ_TABELLEN, "LEVEL_BREITE", "BODEN_ZEILE", "OBEN", "LEVELTYP", "GRENZEN", "GELAENDE",
  "KANAL", "FUECHSE", "KEILER", "AUSNAHMEN", "NIEDRIG"]);

interface Knopf { name: string; x: number; y: number; b: number; h: number; tun: () => void }
const groß = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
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
  reiter: LT.Reiter = "boden";
  ding = "";
  pflanze = "";
  baute = 0;
  /** Welche Seite der Auswahlleiste zu sehen ist. */
  private wahlSeite = 0;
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
  /** Was die Klassen des Spiels im Level aufgestellt haben (levelmaker-spielbild.ts). */
  private spielBild: SpielBild | null = null;
  /** Das Schild "Ab hier" in der Welt (weltZeichnen); null, solange keine Welt steht. */
  private abHierSchild: Phaser.GameObjects.Text | null = null;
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
  /** Zu zweit (ADR 0102): die eingetippten Bilder, was das Kind beim Ankommen lesen soll, und was nur dafuer gezeichnet ist. */
  private mitbauenCode: Raumzeichen[] = [];
  private mitbauenMeldung: string | null = null;
  private zusammenWar: "halter" | "gast" | null = null;
  private zusammenDinge: Phaser.GameObjects.GameObject[] = [];
  private zeigerDinge: Phaser.GameObjects.GameObject[] = [];
  private partnerRahmen: Phaser.GameObjects.Graphics | null = null;
  private vonAussenUhr: Phaser.Time.TimerEvent | null = null;
  private meinZeiger = { x: 0, z: 0 };
  private gemalt = "";

  constructor() { super("levelmaker"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "levelmaker");
    menueLaden(this);
    // Die Teile aller Kulissen-Grundbausteine liegen in "gemein"; was nur eine Kulisse oder eine Mechanik
    // braucht, kommt beim Oeffnen eines Levels dazu (paketeFuer, nachladen).
    paketeLaden(this, ["gemein"]);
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
    this.zusammenDinge = []; this.zeigerDinge = []; this.partnerRahmen = null; this.vonAussenUhr = null;
    this.events.once("shutdown", () => {
      this.scale.off("resize", neuLegen);
      this.speichern();
      const zs = zusammen();
      if (zs?.szene === this) zs.szeneDa(null);
    });
    // Zurueck vom Probieren: derselbe Entwurf, dieselbe Stelle. Ganz geschafft: Jetzt darf er in den Markt (ADR 0099).
    if (daten.zurueck?.durchgespielt) durchgespieltMerken(daten.zurueck.entwurf, daten.zurueck.durchgespielt);
    if (daten.hinweis) this.time.delayedCall(50, () => this.hinweis(daten.hinweis!));
    // Zu zweit: zurueck in den gemeinsamen Bau - oder, als Gast aus "Online zu zweit", neu hinein.
    const zs = zusammen() ?? (daten.zusammen ? zusammenAnschliessen(this.teile) : null);
    if (zs) { this.zusammenBetreten(zs, daten.zurueck?.sicht); return; }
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
    this.zusammenDinge = []; this.partnerRahmen = null;
    const mitWelt = seite === "bau" && !!this.bau;
    this.welt.setVisible(mitWelt).setSize(this.scale.width, SICHT.h);
    this.oben.setSize(this.scale.width, this.scale.height);
    if (!mitWelt) { this.weltLeeren(); this.boden(); }
    if (seite === "liste") this.listeSeite();
    else if (seite === "anlegen") this.anlegenSeite();
    else if (seite === "name") this.nameSeite();
    else if (seite === "loeschen") this.loeschenSeite();
    else if (seite === "eingebaut") this.eingebautSeite();
    else if (seite === "mitbauen") this.mitbauenSeite();
    else if (!this.bau) this.wartenSeite();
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
      if (!levelmakerOnline()) { this.hinweis("Für neue Level muss ein Erwachsener „Online“ einschalten."); return; }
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
    // Zu zweit (ADR 0102): beim anderen Kind mitbauen - mit dessen drei Bildern.
    if (treffDa()) this.knopf("mitbauen", B - 150, 52, 250, 72, "Mitbauen", () => {
      if (!levelmakerOnline()) { this.hinweis("Fürs Mitbauen muss ein Erwachsener „Online“ einschalten."); return; }
      this.mitbauenCode = []; this.mitbauenMeldung = null;
      this.zeigen("mitbauen");
    });
    // Nur im Entwicklungsbau: jedes eingebaute Level als Bauplan oeffnen (ADR 0097).
    if (import.meta.env.DEV) this.knopf("eingebaut", B - (treffDa() ? 420 : 130), 52, 220, 60, "Eingebaut (DEV)", () => this.zeigen("eingebaut"));
    if (!levelmakerOnline())
      this.schrift(B / 2, 690, "An deinen Leveln baust du weiter. Für neue muss ein Erwachsener „Online“ einschalten.", 22, { farbe: "#ffffff", fett: true })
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

  /** NUR ENTWICKLUNGSBAU: die eingebauten Level, jedes laesst sich als Bauplan oeffnen. */
  private eingebautSeite(): void {
    const B = this.breite;
    this.titel("Eingebaute Level", "Nur im Entwicklungsbau. Öffnen und unverändert sichern.");
    for (const [i, e] of ALLE_LEVEL.entries())
      this.knopf(`eingebaut-${e.name}`, B / 2 - 420 + (i % 4) * 280, 210 + Math.floor(i / 4) * 90, 260, 74, e.name, () => this.eingebautOeffnen(e.name));
    this.knopf("zurueck", B / 2, 650, 280, 84, "Zurück", () => this.zeigen("liste"));
  }

  /**
   * Ein eingebautes Level im Levelmaker (nur Entwicklungsbau): jeder Eintrag ein Teil (ROH), das Gerechnete
   * fest. `bauplanText` gibt es unveraendert zurueck - mit derselben Pruefsumme (levelmaker-alle-pruefen.mjs).
   */
  eingebautOeffnen(name: string): void {
    const e = levelEintrag(name);
    if (!import.meta.env.DEV || !e) return;
    const r = bauplanLesen(JSON.stringify(bauplanAusLevel(e)), { herkunft: "eingebaut" });
    if (!r.ok) { this.hinweis("Dieses Level liest sich nicht als Bauplan."); return; }
    this.bau = LM.bauAusEingebautem(r.bauplan, this.teile);
    this.entwurfId = null;
    this.verlauf = []; this.vor = [];
    this.zurueckNach = null;
    this.reiter = "boden"; this.werkzeug = "radierer";
    this.zeigen("bau");
  }

  /** In welchem Reiter ein Werkzeug steht (fuer die Pruefung; der Radierer steht immer da). */
  reiterFuer(w: Werkzeug): LT.Reiter | null { return reiterVon(w); }

  /** Der Bauplan, wie er jetzt gespeichert wuerde - fuer die Pruefung und "Sichern". */
  bauplanText(): string | null {
    return this.bau ? JSON.stringify(LM.bauZuBauplan(this.bau, this.teile)) : null;
  }

  /** Nur Entwicklungsbau: den Bauplan des eingebauten Levels als Datei herunterladen. */
  private sichern(): void {
    const text = this.bauplanText(), bau = this.bau;
    if (!text || !bau?.eingebaut) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    a.download = `${bau.eingebaut}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    this.hinweis("Gesichert.");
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
    this.werkzeug = "boden"; this.reiter = "boden";
    this.zurueckNach = null;
    this.speichern();
    this.zeigen("bau");
  }

  private oeffnen(e: EntwurfEintrag, sicht?: number): void {
    if (!e.gelesen.ok) return;
    this.bau = e.gelesen.bau;
    this.entwurfId = e.gelesen.entwurf.id;
    this.verlauf = []; this.vor = [];
    if (this.reiter === "zuzweit" && this.bau.typ !== "zuzweit") { this.reiter = "boden"; this.werkzeug = "boden"; }
    this.zurueckNach = sicht ?? null;
    this.zeigen("bau");
  }

  // --- DER BAU -------------------------------------------------------------------

  /** Die Pakete, die der Bau jetzt braucht: die seiner Kulisse, seiner Mechaniken und der Werkzeuge im Reiter. */
  private paketeFuer(bau: LM.Bau): string[] {
    const aus = bauplanPakete(bau.kulisse, LM.bauTabellen(bau));
    for (const w of [...werkzeugeIn(this.reiter).map((x) => x.id), this.werkzeug]) {
      const p = LT.teilArt(w)?.paket;
      if (p && !aus.includes(p)) aus.push(p);
    }
    return aus.filter((p) => !paketDa(p) && dateiDa(`kulisse-${p}.json`));
  }

  /**
   * Der ganze Wolf: Die Schilder vor den Stellen zu zweit zeigen ihn, wie im Spiel (levelmaker-spielbild.ts).
   * Nur in Leveln zu zweit, und nur einmal; beim Probieren braucht ihn die Probe-Szene ohnehin.
   */
  private wolfFehlt(bau: LM.Bau): boolean { return bau.typ === "zuzweit" && !this.textures.exists("wolf"); }

  /** Laedt Pakete (und den Wolf) nach und zeigt dann die Seite neu. Waehrenddessen steht "Einen Moment" da. */
  private nachladen(pakete: readonly string[], wolf = false): void {
    this.schrift(this.breite / 2, 360, "Einen Moment …", 34, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 7);
    paketeLaden(this, pakete);
    if (wolf) wolfLaden(this);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => { if (this.seite === "bau") this.zeigen("bau"); });
    this.load.start();
  }

  private bauSeite(): void {
    const bau = this.bau!, B = this.breite;
    const fehlt = this.paketeFuer(bau), wolf = this.wolfFehlt(bau);
    if (fehlt.length || wolf) { this.welt.setVisible(false); this.nachladen(fehlt, wolf); return; }
    // Oben: zurueck, Name, Rueckgaengig, Wiederholen, "Von vorn" und "Ab hier" (Nachtrag zu ADR 0094).
    // Bei 1280 Breite bleiben dem Namen neben "Zu zweit bauen" 315, sonst 505; laenger wird er kleiner.
    this.ui.add(this.add.rectangle(0, 0, B, OBEN_LEISTE + UEBERSICHT.h + 12, 0xf4f4f2).setOrigin(0, 0));
    this.knopf("fertig", 80, 34, 140, 56, "← Fertig", () => this.fertig());
    const zs = zusammen();
    this.passend(this.schrift(170, 34, bau.eingebaut ? `${bau.eingebaut} (eingebaut)` : levelName(bau.name[0], bau.name[1]), 28,
      { fett: true, ursprung: [0, 0.5] }), zs || this.zuZweitMoeglich() ? B - 965 : B - 775);
    // Zu zweit (ADR 0102): einen Raum oeffnen. Nur mit Internet, nur am eigenen Entwurf.
    if (!zs && this.zuZweitMoeglich()) this.knopf("zuzweit", LEISTE.zuZweit(B), 34, 190, 56, "Zu zweit bauen", () => this.zuZweitOeffnen());
    this.knopf("rueckgaengig", B - 545, 34, 80, 56, "↶", () => this.rueckgaengig());
    this.knopf("wiederholen", B - 455, 34, 80, 56, "↷", () => this.wiederholen());
    if (bau.eingebaut) this.knopf("sichern", B - 175, 34, 300, 56, "Sichern", () => this.sichern(), true);
    else {
      // Zwei feste Knoepfe: "Von vorn" ist der Hauptknopf und der einzige Weg in den Markt.
      this.knopf("von-vorn", B - 305, 34, 200, 56, "▶ Von vorn", () => this.probieren("vorn"), true);
      this.knopf("ab-hier", B - 110, 34, 170, 56, "▶ Ab hier", () => this.probieren("hier"));
    }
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
    // Unten: die Werkzeuge des Reiters, darunter die Reiter und der Radierer.
    this.ui.add(this.add.rectangle(0, UNTEN.y - 6, B, 720 - UNTEN.y + 6, 0xf4f4f2).setOrigin(0, 0));
    this.ui.add(this.add.rectangle(0, REITER_ZEILE.y - 4, B, 720 - REITER_ZEILE.y + 4, 0xdcdcd8).setOrigin(0, 0));
    const werkzeuge = werkzeugeIn(this.reiter), n = werkzeuge.length, wb = Math.min(150, (B - 20) / n);
    const x0 = (B - n * wb) / 2 + wb / 2, my = UNTEN.y + UNTEN.h / 2;
    for (const [i, w] of werkzeuge.entries()) this.werkzeugKnopf(w.id, w.wort, x0 + i * wb, my, wb - 8, UNTEN.h - 6);
    const reiter = LT.REITER.filter((r) => r.id !== "zuzweit" || bau.typ === "zuzweit");
    const rad = 150, rb = Math.min(170, (B - 30 - rad) / reiter.length), ry = REITER_ZEILE.y + REITER_ZEILE.h / 2;
    for (const [i, r] of reiter.entries()) this.reiterKnopf(r.id, r.wort, r.bild, 10 + rb * i + rb / 2, ry, rb - 6, REITER_ZEILE.h - 4);
    this.werkzeugKnopf("radierer", "Radierer", B - 10 - rad / 2, ry, rad - 6, REITER_ZEILE.h - 4, true);
    if (MIT_WAHL.includes(this.werkzeug)) this.wahlLeiste();
    this.weltZeichnen();
    this.partnerRahmen = this.add.graphics();
    this.ui.add(this.partnerRahmen);
    this.sichtSetzen(this.zurueckNach !== null ? W.k(this.zurueckNach) : this.sichtBreite() / 2 - W.k(1));
    this.regelnBald(0);
    this.zusammenZeichnen();
  }

  /** Ein Reiter: Bild und Wort nebeneinander; der gewaehlte ist rot. */
  private reiterKnopf(id: LT.Reiter, wort: string, bild: string, x: number, y: number, b: number, h: number): void {
    const an = this.reiter === id;
    const rahmen = this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(12).setStrokeStyle(3, SCHWARZ);
    this.ui.add(rahmen);
    // Bild oben, Wort darunter ueber die ganze Breite: So bleibt das Wort auch auf kleinen Handys lesbar.
    this.atlasBild(bild, x, y - 15, b - 20, 28);
    this.passend(this.schrift(x, y + 16, wort, 24, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 12);
    this.anmelden({ name: `reiter-${id}`, x, y, b, h, tun: () => {
      if (this.reiter === id) return;
      this.reiter = id;
      if (this.werkzeug !== "radierer") this.werkzeug = werkzeugeIn(id)[0]!.id;
      this.zeigen("bau");
    } }, rahmen);
  }

  /** Ein Bild aus dem Atlas, eingepasst; fehlt es (noch), bleibt die Stelle leer. */
  private atlasBild(frame: string, x: number, y: number, b: number, h: number): boolean {
    if (!frame || !this.textures.get("kulisse").has(frame)) return false;
    const i = this.add.image(x, y, "kulisse", frame);
    i.setScale(Math.min(b / i.width, h / i.height));
    this.ui.add(i);
    return true;
  }

  private werkzeugKnopf(id: Werkzeug, wort: string, x: number, y: number, b: number, h: number, flach = false): void {
    const an = this.werkzeug === id;
    const rahmen = this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(14).setStrokeStyle(3, SCHWARZ);
    this.ui.add(rahmen);
    if (flach) {
      // In der Zeile der Reiter: aufgebaut wie ein Reiter.
      this.werkzeugBild(id, x, y - 15, b - 20, 28, an);
      this.passend(this.schrift(x, y + 16, wort, 24, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 12);
    } else {
      this.werkzeugBild(id, x, y - 12, b * 0.7, h * 0.5, an);
      this.passend(this.schrift(x, y + h / 2 - 18, wort, 21, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 8);
    }
    this.anmelden({ name: `werkzeug-${id}`, x, y, b, h, tun: () => {
      if (this.werkzeug !== id) this.wahlSeite = 0;
      this.werkzeug = id;
      const r = reiterVon(id);
      if (r) this.reiter = r;
      this.zeigen("bau");
    } }, rahmen);
  }

  /** Ein Bild je Baustein: aus dem Atlas, wo es eins gibt; sonst gezeichnet. */
  private werkzeugBild(id: Werkzeug, x: number, y: number, b: number, h: number, an: boolean): void {
    const bild = (frame: string) => { this.atlasBild(frame, x, y, b, h); };
    const g = this.add.graphics();
    this.ui.add(g);
    const kasten = (farbe: number, bh = 0.6) => g.fillStyle(farbe).fillRoundedRect(x - b / 2, y - h * bh / 2, b, h * bh, 6)
      .lineStyle(2, SCHWARZ).strokeRoundedRect(x - b / 2, y - h * bh / 2, b, h * bh, 6);
    switch (id) {
      case "boden": bild("moor-mitte"); return;
      case "wasser":
        g.fillStyle(WASSER).fillRoundedRect(x - b / 2, y - h / 4, b, h * 0.6, 6).fillStyle(WASSER_OBEN).fillRect(x - b / 2, y - h / 4, b, 5);
        return;
      case "plattform": bild("moor-links"); return;
      case "steg": bild("bohlen-mittel"); return;
      case "ding": bild(this.ding || LM.dingeJeKulisse(this.bau!.kulisse, this.teile)[0] || "torf-1"); return;
      case "schmuck": bild(this.pflanze || LM.pflanzenJeKulisse(this.bau!.kulisse, this.teile)[0] || "birke"); return;
      case "ball": bild("ball"); return;
      case "pokal": bild("pokal-gold"); return;
      case "fuchs": bild("fuchs"); return;
      case "keiler": bild("keiler"); return;
      case "ziel": bild("stadiontor"); return;
      case "radierer":
        g.fillStyle(an ? WEISS : 0xf2a5a0).fillRoundedRect(x - b * 0.32, y - h * 0.28, b * 0.64, h * 0.56, 8)
          .lineStyle(3, SCHWARZ).strokeRoundedRect(x - b * 0.32, y - h * 0.28, b * 0.64, h * 0.56, 8)
          .lineBetween(x - b * 0.05, y - h * 0.28, x - b * 0.05, y + h * 0.28);
        return;
      // Was es im Atlas nicht als eigenes Bild gibt, zeichnet das Spiel: der Baustein so, wie er im Level steht.
      case "eis": case "mauer": case "leiter": case "tuer": case "rumpf": case "bootshaus": case "haus":
        if (this.symbolBild(id, 0, x, y, b, h)) return;
        kasten(0x9b3b2a, 0.8); return;
      // Den Bollerwagen malt nur die Kulisse des eingebauten Levels; hier bleibt die Zeichnung des Levelmakers.
      case "bollerwagen": g.fillStyle(0x3b6ea5).fillRect(x - b * 0.4, y - h * 0.2, b * 0.8, h * 0.3);
        g.fillStyle(SCHWARZ).fillCircle(x - b * 0.25, y + h * 0.18, h * 0.1).fillCircle(x + b * 0.25, y + h * 0.18, h * 0.1); return;
      case "bauten": bild("eckfahne-an"); return;
    }
    bild(LT.teilArt(id)?.bild ?? "");
  }

  /** Ein Bild aus symbol(), eingepasst wie atlasBild; false, wenn es keins gibt. */
  private symbolBild(id: string, stufe: number, x: number, y: number, b: number, h: number): boolean {
    const key = this.symbol(id, stufe);
    if (!key) return false;
    const i = this.add.image(x, y, key);
    i.setScale(Math.min(b / i.width, h / i.height));
    this.ui.add(i);
    return true;
  }

  /**
   * DAS BILD EINES BAUSTEINS FUER DIE LEISTE, gezeichnet wie im Spiel: Der Baustein wird einmal auf ein
   * Stueck Land gestellt (dieselben Klassen wie im Level, levelmaker-spielbild.ts), abfotografiert und
   * wieder abgeraeumt. Das Foto bleibt als Textur, je Baustein und Stufe einmal. Ohne Bild (null), wenn
   * sich der Baustein so nicht setzen laesst.
   */
  private symbol(id: string, stufe: number): string | null {
    const key = `levelmaker-symbol-${id}-${stufe}`;
    if (this.textures.exists(key)) return key;
    const a = LT.teilArt(id);
    if (!a || !this.bau) return null;
    const x = 30;
    const r = LM.teilSetzen(LM.neuerBau(a.zuzweit ? "zuzweit" : "allein", this.bau.kulisse, 250, [0, 0]), id, x, 12,
      a.gezogen ? x + a.gezogen.min : null, this.teile, undefined, id === "bauten" ? stufe : undefined);
    if ("hinweis" in r) return null;
    const q = LM.teilKasten(r.bau, r.bau.teile.at(-1)!, this.teile);
    if (!q) return null;
    const L = LM.bauZuLevel(r.bau, this.teile);
    // Nur das Stueck Land um den Baustein: Mehr kommt nicht aufs Foto.
    const von = Math.floor(q.von) - 2, bis = Math.ceil(q.bis) + 2;
    const vorher = new Set(this.children.list);
    this.gelaendeMalen(L.GELAENDE.filter(([v, w]) => w > von && v < bis).map(([v, w, z]) => [Math.max(v, von), Math.min(w, bis), z] as const), W.k(16));
    const land = new Set(this.children.list);
    const bild = spielBildAufstellen(this, L, this.teile, this.masz, this.textures.exists("wolf"));
    const neu = this.children.list.filter((o) => !vorher.has(o));
    // Verborgenes (Sprechblasen, Koerper) bleibt verborgen: draw() malt sonst alles, was es bekommt.
    const sichtbar = neu.filter((o) => (o as unknown as { visible?: boolean }).visible !== false);
    // Knapp um den Baustein, unten ein Streifen Land, auf dem er steht. Ragt ein Bild hoeher als der
    // Kasten (Dach des Bootshauses), kommt es mit aufs Foto.
    const oben = Math.min(W.k(q.oben), ...sichtbar.filter((o) => !land.has(o) && o instanceof Phaser.GameObjects.Image).map((o) => (o as Phaser.GameObjects.Image).getBounds().top));
    const rand = 12, x0 = W.k(q.von) - rand, y0 = Math.max(oben, W.k(LM.BODEN) - 900) - rand;
    const breit = W.k(q.bis - q.von) + 2 * rand, hoch = W.k(LM.BODEN) + 24 - y0;
    const dt = bild.tabellen.size ? this.textures.addDynamicTexture(key, Math.ceil(breit), Math.ceil(hoch)) : null;
    // In der Reihenfolge der Tiefe, wie die Kamera sie malt.
    dt?.draw(sichtbar.sort((p, s) => ((p as unknown as { depth?: number }).depth ?? 0) - ((s as unknown as { depth?: number }).depth ?? 0)), -x0, -y0).render();
    for (const o of neu) o.destroy();
    bild.weg();
    return dt ? key : null;
  }

  /**
   * Dinge, Pflanzen, Bauten am Weg: welches - EINE Reihe ueber den Werkzeugen, damit vom Level genug zu
   * sehen bleibt. Passt nicht alles hinein, blaettern zwei Pfeile weiter.
   */
  private wahlLeiste(): void {
    const bau = this.bau!, B = this.breite;
    const wahl: Array<{ name: string; bild: string; wort?: string; stufe?: number; an: boolean; tun: () => void }> =
      this.werkzeug === "ding" ? LM.dingeJeKulisse(bau.kulisse, this.teile).map((n) => ({ name: n, bild: n, an: this.ding === n, tun: () => { this.ding = n; } }))
      : this.werkzeug === "schmuck" ? LM.pflanzenJeKulisse(bau.kulisse, this.teile).map((n) => ({ name: n, bild: n, an: this.pflanze === n, tun: () => { this.pflanze = n; } }))
      : LT.BAUTEN_ARTEN.map((n, i) => ({ name: n, bild: "", wort: LT.teilArt("bauten")!.stufen[i], stufe: i, an: this.baute === i, tun: () => { this.baute = i; } }));
    if (this.werkzeug === "ding" && !wahl.some((w) => w.an) && wahl[0]) { this.ding = wahl[0].name; wahl[0].an = true; }
    if (this.werkzeug === "schmuck" && !wahl.some((w) => w.an) && wahl[0]) { this.pflanze = wahl[0].name; wahl[0].an = true; }
    const b = 104, h = 70, luecke = 8, y = UNTEN.y - 46, platz = Math.max(3, Math.floor((B - 40) / (b + luecke)));
    const blaettern = wahl.length > platz, jeSeite = blaettern ? platz - 2 : platz;
    const seiten = Math.ceil(wahl.length / jeSeite);
    // Die Seite mit dem Gewaehlten zuerst, sonst die zuletzt angesehene.
    if (this.wahlSeite >= seiten) this.wahlSeite = 0;
    const zeigen = wahl.slice(this.wahlSeite * jeSeite, (this.wahlSeite + 1) * jeSeite);
    const n = zeigen.length + (blaettern ? 2 : 0);
    let x = B / 2 - ((n - 1) * (b + luecke)) / 2;
    const chip = (name: string, an: boolean, tun: () => void, malen: (x: number) => void) => {
      const r = this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(14).setStrokeStyle(3, SCHWARZ);
      this.ui.add(r);
      malen(x);
      this.anmelden({ name, x, y, b, h, tun }, r);
      x += b + luecke;
    };
    if (blaettern) chip("wahl-zurueck", false, () => { this.wahlSeite = (this.wahlSeite + seiten - 1) % seiten; this.zeigen("bau"); },
      (cx) => this.schrift(cx, y, "◀", 30, { fett: true }));
    for (const w of zeigen) chip(`wahl-${w.name}`, w.an, () => { w.tun(); this.zeigen("bau"); }, (cx) => {
      if (this.atlasBild(w.bild, cx, y, b - 18, h - 14)) return;
      // Bauten am Weg: das Bild aus dem Spiel, darunter klein das Wort.
      const mitBild = w.stufe !== undefined && this.symbolBild("bauten", w.stufe, cx, y - 9, b - 16, h - 30);
      this.passend(this.schrift(cx, mitBild ? y + h / 2 - 12 : y, w.wort ?? w.name, mitBild ? 14 : 18,
        { fett: true, farbe: w.an ? "#ffffff" : "#18181b" }), b - 10);
    });
    if (blaettern) chip("wahl-weiter", false, () => { this.wahlSeite = (this.wahlSeite + 1) % seiten; this.zeigen("bau"); },
      (cx) => this.schrift(cx, y, "▶", 30, { fett: true }));
  }

  // --- DIE WELT ZEICHNEN ----------------------------------------------------------

  private weltLeeren(): void {
    for (const o of [...this.weltDinge, ...this.markenDinge, ...this.zeigerDinge]) o.destroy();
    this.weltDinge = []; this.markenDinge = []; this.zeigerDinge = [];
    this.spielBild?.weg();
    this.spielBild = null;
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
      this.gelaendeMalen(L.GELAENDE, unten);
      // Stege: Bohlen auf Pfosten, wie im Spiel.
      const kbm = t["bohlen-mittel"]!;
      const pfaehle = this.platz!.teile.filter((p) => p.tabelle === "EINWEG");
      for (const [i, [von, bis, zeile]] of bau.stege.entries())
        stegBauen(this, "kulisse", { bohle: "bohlen-mittel", pfahl: "pfahl" }, W.k(von), W.k(bis), W.k(zeile) - kbm.oberkante + kbm.hoehe,
          [0, 1].map((j) => pfaehle.find((p) => p.nr === i * 2 + j)?.y ?? W.k(13)), kbm.hoehe, 4).destroy();
      // Feste Stege genauso, mit den Pfosten bis in den Boden darunter (szene-probe.ts, Tabelle NIEDRIG).
      const pfosten = this.platz!.teile.filter((p) => p.tabelle === "NIEDRIG");
      for (const [i, [von, bis, unterkante]] of L.NIEDRIG.entries())
        stegBauen(this, "kulisse", { bohle: "bohlen-mittel", pfahl: "pfahl" }, W.k(von), W.k(bis), W.k(unterkante),
          [0, 1].map((j) => pfosten.find((p) => p.nr === i * 2 + j)?.y ?? W.k(13)), kbm.hoehe, 4).destroy();
      // Die Teile, wo die Regel sie hinstellt (auflage.ts). Was schwebt oder steckt, bekommt einen roten Rahmen.
      for (const p of this.platz!.teile) {
        if (!PLATZ_TABELLEN.includes(p.tabelle)) continue;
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
      // Was im Spiel eine eigene Klasse malt (Strasse, Riesenrad, Kutter, Bootshaus, Turm ...), malt sie hier auch.
      this.spielBild = spielBildAufstellen(this, L, t, masz, this.textures.exists("wolf"));
      const gemalt = this.spielBild.tabellen, koop = this.spielBild.koop;
      // Alle weiteren Tabellen: wie levelmaker-teile.ts sie zeigt (Kahn, Klappe, Muehle ...); von dem, was das
      // Spiel schon gemalt hat, nur der Weg.
      for (const [tab, wert] of Object.entries(L as unknown as Record<string, unknown>)) {
        if (SELBST_GEZEICHNET.has(tab) || wert === undefined) continue;
        const eintraege = LT.EINZELWERT.has(tab) ? [wert] : Array.isArray(wert) ? wert : [];
        // Die Stege aus dem Werkzeug "Steg" stehen schon da (stegBauen); nur weitere Einwegboeden kommen dazu.
        for (const e of tab === "EINWEG" ? eintraege.slice(bau.stege.length) : eintraege) {
          // Eine gemalte Muehle malen die Koop-Stellen; von den anderen das Bild, die Galerie gehoert dazu.
          if (tab === "MUEHLEN" && koop && (e as { gemalt?: string }).gemalt) continue;
          for (const b of LT.bilderVon(tab, e, t, L.BODEN_ZEILE))
            if (!gemalt.has(tab) && (tab !== "MUEHLEN" || b.a === "teil") || b.a === "weg") this.bildMalen(b);
        }
      }
      // Der Start: Hier steht der Wolf.
      this.add.image(W.k(LM.START), W.k(LM.BODEN), "wolf-titel", "idle-00").setScale(this.wolfMasz * 0.9)
        .setOrigin(this.wolfAnker.x, this.wolfAnker.y).setDepth(5);
      this.add.text(W.k(LM.START), W.k(LM.BODEN) - 118, "Start", {
        fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#18181b", padding: { x: 8, y: 3 },
      }).setOrigin(0.5, 1).setDepth(7);
      // Wo "Ab hier" beginnt: ein Schild wie "Start" ueber der Fahne, es wandert mit der Sicht (abHierZeigen).
      this.abHierSchild = this.add.text(0, 0, "Ab hier", {
        fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#18181b", padding: { x: 8, y: 3 },
      }).setOrigin(0.5, 1).setDepth(7).setVisible(false).setName("ab-hier-schild");
      if (bau.ziel === null) {
        // Wo das Ziel hin kann, schon zu sehen: ein Schild am Ende.
        this.add.text(W.k(LM.zielHoechstens(bau.groesse, t) + 3), W.k(9), "Ziel fehlt", {
          fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#bf0b02", padding: { x: 8, y: 3 },
        }).setOrigin(0.5).setDepth(7);
      }
    });
  }

  /** Gelaende wie im Spiel (szene-probe.ts): hoch zuerst, darunter Erde bis zum Boden davor. */
  private gelaendeMalen(gelaende: ReadonlyArray<readonly [number, number, number]>, unten: number): void {
    const ml = this.teile["moor-links"]!, masz = this.masz;
    for (const [von, bis, zeile] of [...gelaende].sort((a, b) => a[2] - b[2])) {
      const x0 = W.k(von), x1 = W.k(bis), bildY = W.k(zeile) - ml.oberkante;
      const drunter = gelaende.filter(([v, b2, z]) => z > zeile && b2 > von && v < bis).map(([, , z]) => W.k(z) - ml.oberkante);
      const bisY = drunter.length ? Math.min(...drunter) + W.k(0.9) : unten;
      flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" }, x0, x1, bildY, masz);
      const erdeOben = bildY + ml.hoehe - 16;
      if (bisY > erdeOben) {
        const erde = this.add.tileSprite(x0 + 4, erdeOben, x1 - x0 - 8, bisY - erdeOben, erdKachel(this, "kulisse", "moor-mitte")).setOrigin(0, 0);
        erde.tileScaleX = masz; erde.tileScaleY = masz;
      }
    }
  }

  /** Ein Bild aus levelmaker-teile.ts in der Welt. */
  private bildMalen(b: LT.Bild): void {
    const tiefe = 4;
    if (b.a === "teil") {
      if (!this.textures.get("kulisse").has(b.name)) return;
      this.add.image(b.x, b.y, "kulisse", b.name).setOrigin(b.ux ?? 0, b.uy ?? 1).setScale(this.masz * (b.masz ?? 1))
        .setAngle(b.winkel ?? 0).setAlpha(b.alpha ?? 1).setDepth(tiefe);
    } else if (b.a === "kasten") {
      if ((b.alpha ?? 1) <= 0) return;
      this.add.rectangle(b.x, b.y, b.b, b.h, b.farbe, b.alpha ?? 0.85).setOrigin(0, 0).setStrokeStyle(2, SCHWARZ, 0.6).setDepth(tiefe - 0.5);
    } else if (b.a === "kreis") {
      this.add.circle(b.x, b.y, b.r).setStrokeStyle(6, b.farbe, 0.9).setDepth(tiefe - 0.6);
    } else {
      const g = this.add.graphics().setDepth(tiefe + 1).lineStyle(5, WEISS, 0.9);
      const p = b.punkte;
      for (let i = 1; i < p.length; i++) g.lineBetween(p[i - 1]![0], p[i - 1]![1], p[i]![0], p[i]![1]);
      if (b.pfeil && p.length >= 2) {
        // Pfeilspitzen an beiden Enden: Es faehrt hin und her.
        g.fillStyle(WEISS, 0.95);
        for (const [a, c] of [[p[1]!, p[0]!], [p[p.length - 2]!, p[p.length - 1]!]] as const) {
          const w = Math.atan2(c[1] - a[1], c[0] - a[0]), l = 14;
          g.fillTriangle(c[0] + Math.cos(w) * 4, c[1] + Math.sin(w) * 4, c[0] - Math.cos(w - 0.5) * l, c[1] - Math.sin(w - 0.5) * l,
            c[0] - Math.cos(w + 0.5) * l, c[1] - Math.sin(w + 0.5) * l);
        }
      }
    }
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
    for (const t of bau.teile) {
      const q = LM.teilKasten(bau, t, this.teile);
      if (q) g.fillStyle(0x8a5a2b).fillRect(X(q.von), Math.max(y0 + 2, Y(q.oben)), Math.max(2, (q.bis - q.von) * s), 4);
    }
    if (bau.ziel !== null) g.fillStyle(ROT).fillRect(X(bau.ziel), y0 + 2, Math.max(4, 7 * s), h - 4);
  }

  private sichtRahmenMalen(): void {
    const g = this.sichtRahmen, bau = this.bau;
    if (!g || !bau) return;
    const B = this.breite, s = (B - 40) / W.k(bau.groesse), v = this.welt.worldView;
    g.clear().lineStyle(4, zusammen() ? PLATZ_FARBE[zusammen()!.meinPlatz] : ROT).strokeRect(20 + Math.max(0, v.x) * s, UEBERSICHT.y + 1, Math.min(W.k(bau.groesse), v.width) * s, UEBERSICHT.h - 2);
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

  /** An dieser Fahne beginnt "Ab hier", so wie die Sicht gerade steht. Fuer die Pruefung lesbar. */
  abHier(): number {
    const r = this.level?.RETTUNG;
    if (!r || !this.bau) return 0;
    return LM.abHierFahne(r, this.welt.worldView.x / W.KACHEL, this.sichtMitte() / W.KACHEL);
  }

  /** Das Schild "Ab hier" ueber seiner Fahne. Am Start steht schon "Start" - dort bleibt es weg. */
  private abHierZeigen(): void {
    const s = this.abHierSchild;
    if (!s?.active) return;
    const ab = this.bau?.eingebaut ? 0 : this.abHier();
    const p = ab ? this.platz?.teile.find((q) => q.tabelle === "RETTUNG" && q.nr === ab) : undefined;
    const tm = p && this.teile[p.name];
    if (!p || !tm) { s.setVisible(false); return; }
    s.setPosition(W.k(p.xLinks) + tm.breite / 2, (p.y ?? W.k(LM.BODEN)) - tm.hoehe - 6).setVisible(true);
  }

  /** Die Mitte der Ansicht nach x (Spielpixel der Welt), am Rand des Levels angehalten. */
  sichtSetzen(x: number): void {
    const bau = this.bau;
    if (!bau) return;
    const halb = this.sichtBreite() / 2, breite = W.k(bau.groesse);
    const mitte = breite + W.k(2) < 2 * halb ? breite / 2 : Math.max(halb - W.k(2), Math.min(breite + W.k(2) - halb, x));
    this.welt.centerOn(mitte, W.k(MITTE_ZEILE));
    this.welt.preRender();
    this.sichtRahmenMalen();
    this.abHierZeigen();
    this.partnerZeigen();
    zusammen()?.zeigen(this.meinZeiger.x, this.meinZeiger.z, this.werkzeug, mitte / W.KACHEL);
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
    this.geste = { id: p.id, art: istStreifen(this.werkzeug) ? "zeichnen" : "tippen", startX: p.x, startY: p.y,
      welt: { x: w.x, y: w.y }, scroll: this.sichtMitte() };
  }

  private bewegen(p: Phaser.Input.Pointer): void {
    const zs = zusammen();
    if (zs && this.seite === "bau" && this.bau && this.inSicht(p)) {
      const w = this.welt.getWorldPoint(p.x, p.y);
      this.meinZeiger = { x: w.x / W.KACHEL, z: w.y / W.KACHEL };
      zs.zeigen(this.meinZeiger.x, this.meinZeiger.z, this.werkzeug, this.sichtMitte() / W.KACHEL);
    }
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
    // Was von aussen kam, waehrend der Finger unten war, zeigt sich jetzt.
    if (this.vonAussenUhr === null && zusammen()) this.vonAussen();
    if (g.art === "schieben") return;
    const ende = this.welt.getWorldPoint(p.x, p.y);
    const gezogen = g.art === "zeichnen" && Math.abs(ende.x - g.welt.x) > W.k(0.8);
    this.anwenden(g.welt.x / W.KACHEL, g.welt.y / W.KACHEL, gezogen ? ende.x / W.KACHEL : null);
  }

  private vorschauZeigen(a: { x: number; y: number }, b: { x: number; y: number }): void {
    const von = Math.floor(Math.min(a.x, b.x) / W.KACHEL), bis = Math.ceil(Math.max(a.x, b.x) / W.KACHEL);
    const zeile = ["boden", "wasser", "eis", "wind", "niedrig"].includes(this.werkzeug) ? LM.BODEN : Math.round(a.y / W.KACHEL);
    if (!this.vorschau) {
      [this.vorschau] = this.inDieWelt(() => { this.add.rectangle(0, 0, 1, 1, ROT, 0.3).setOrigin(0, 0).setDepth(10).setStrokeStyle(3, ROT); }) as
        [Phaser.GameObjects.Rectangle];
    }
    const y = W.k(zeile), unten = this.werkzeug === "steg" || this.werkzeug === "bretter" ? y + 14 : W.k(16);
    this.vorschau!.setPosition(W.k(von), y).setSize(W.k(bis - von), unten - y);
  }

  private vorschauWeg(): void { this.vorschau?.destroy(); this.vorschau = null; }

  /**
   * Ein Tipp (bis = null) oder ein gezogener Streifen von x bis `bis`, in Kacheln. Als Befehl
   * (logik/zusammen-bauen.ts): allein gleich auf den Bau, zu zweit ueber den gemeinsamen Bau.
   */
  anwenden(x: number, zeile: number, bis: number | null): void {
    const w = this.werkzeug;
    const b: Befehl = { w, x, z: zeile, bis, ...(w === "ding" && this.ding ? { n: this.ding } : {}),
      ...(w === "schmuck" && this.pflanze ? { n: this.pflanze } : {}), ...(w === "bauten" ? { st: this.baute } : {}) };
    const zs = zusammen();
    const r: Ergebnis = zs ? zs.befehl(b) : befehlAnwenden(this.bau!, b, this.teile);
    if ("hinweis" in r) { this.hinweis(r.hinweis); return; }
    if (zs) { this.bau = zs.bau; this.nachAenderung(); } else this.aendern(r.bau);
    if (r.stufe) this.hinweis(r.stufe);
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
    if (zusammen()) { this.zusammenSchritt(RUECK); return; }
    const b = this.verlauf.pop();
    if (!b || !this.bau) { this.hinweis("Da ist nichts mehr zum Zurücknehmen."); return; }
    this.vor.push(this.bau);
    this.bau = b;
    this.nachAenderung();
  }

  wiederholen(): void {
    if (zusammen()) { this.zusammenSchritt(VOR); return; }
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
    this.marken = LM.sprungmarken(this.platz.flaechen, this.level, this.teile);
    // Ein eingebautes Level (nur Entwicklungsbau) misst sich an den Regeln fuer eingebaute Level, nicht am Markt.
    const regeln = bau.eingebaut ? levelRegeln(b.level, this.teile) : marktRegeln(b, this.teile);
    this.befunde = [...LM.sprungBefunde(this.marken), ...LM.kinderBefunde(regeln, bau)];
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

  /**
   * "Von vorn" beginnt immer am Start; nur dieser Lauf kann den Entwurf in den Markt bringen (ADR 0099).
   * "Ab hier" beginnt an der Fahne, die zur Sicht passt (LM.abHierFahne) und im Bau ihr Schild traegt.
   */
  private probieren(wie: "vorn" | "hier"): void {
    const bau = this.bau!;
    if (bau.ziel === null) { this.hinweis("Stell erst das Ziel auf."); return; }
    // Wie die Regel (bauregeln.ts): ohne genug Baelle kein Probieren, spaeter auch kein Einreichen.
    if (bau.baelle.length < MINDEST_BAELLE) { this.hinweis(`Leg noch mehr Bälle hin. Mindestens ${MINDEST_BAELLE}.`); return; }
    const ab = wie === "vorn" ? 0 : this.abHier();
    // Zu zweit gebaut und zu zweit gespielt: beide zusammen, online (ADR 0102). Einer fragt, der andere sagt Ja.
    const zs = zusammen();
    if (zs && bau.typ === "zuzweit") {
      const text = zs.probierenFragen(ab);
      if (!zs.frage) this.hinweis(text);
      this.zusammenZeichnen();
      return;
    }
    this.speichern();
    const r = bauplanLesen(JSON.stringify(LM.bauZuBauplan(bau, this.teile)), { herkunft: "netz" });
    if (!r.ok) { this.hinweis("Das Level ist kaputt. Nimm die letzte Änderung zurück."); return; }
    laufzeitLevelSetzen(bauplanEintrag(r.bauplan, undefined, levelName(bau.name[0], bau.name[1])));
    const sicht = this.sichtMitte() / W.KACHEL;
    const probe: LevelmakerProbe = { level: BAUPLAN_LEVEL, spieler: bau.typ === "zuzweit" ? 2 : 1,
      probieren: { ab: Math.min(ab, r.bauplan.level.RETTUNG.length - 1),
        zurueck: { entwurf: this.entwurfId ?? "", sicht, ...(zs ? { zusammen: true as const } : {}) } } };
    // Zu zweit waehlt erst Spieler 2 sein Profil, wie vor jedem Level zu zweit (ADR 0083).
    if (probe.spieler === 2) this.scene.start("menue", { levelmakerProbe: probe });
    else this.scene.start("probe", probe);
  }

  /** Legt den Entwurf ab. Geht das nicht (Speicher voll), sagt es das. */
  private speichern(): void {
    const bau = this.bau, id = this.entwurfId;
    if (!bau || !id) return;
    // Mit den Teilen: Welche Eintraege zusammen ein Baustein sind, weiss nur der Levelmaker (logik/entwurf.ts).
    const e = entwurfMachen(id, aktiv().id, Date.now(), bau.ziel !== null, LM.bauZuBauplan(bau, this.teile), bau.teile);
    if (!entwurfSpeichern(e)) this.hinweis("Speichern ging nicht. Der Speicher ist voll.");
  }

  // --- TASTEN -------------------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    if (ev.key === "Escape") {
      if (this.seite === "bau") this.fertig();
      else if (this.seite === "liste") this.scene.start("menue", { auf: "levelmaker" });
      else if (this.seite === "name") this.zeigen("anlegen");
      else if (this.seite === "mitbauen") { zusammen()?.verlassen(); this.zusammenWar = null; this.zeigen("liste"); }
      else this.zeigen("liste");
      return;
    }
    if (this.seite !== "bau") return;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.shiftKey ? this.wiederholen() : this.rueckgaengig(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "y") { this.wiederholen(); return; }
    if (ev.key === "ArrowLeft") this.sichtSetzen(this.sichtMitte() - W.k(8));
    if (ev.key === "ArrowRight") this.sichtSetzen(this.sichtMitte() + W.k(8));
  }

  // --- ZU ZWEIT (ADR 0102) ----------------------------------------------------------------

  /** Zu zweit bauen geht am eigenen Entwurf, mit Internet und wenn es einen Treff gibt. */
  private zuZweitMoeglich(): boolean {
    return !!this.entwurfId && !this.bau?.eingebaut && treffDa() && levelmakerOnline();
  }

  /** "Zu zweit": einen Raum oeffnen. Der Entwurf bleibt hier; das andere Kind baut mit. */
  private zuZweitOeffnen(): void {
    if (!this.bau || !this.entwurfId) return;
    this.speichern();
    const zs = zusammenOeffnen(this.game, this.entwurfId, this.bau, this.teile);
    if (!zs) { this.hinweis("Zu zweit geht gerade nicht."); return; }
    this.zusammenBetreten(zs, this.sichtMitte() / W.KACHEL);
  }

  /** In den gemeinsamen Bau: Die Szene meldet sich an, und es gilt der Bau des Raums. */
  private zusammenBetreten(zs: Zusammen, sicht?: number): void {
    this.zusammenWar = zs.rolle;
    this.bau = zs.bau;
    this.entwurfId = zs.entwurfId;
    this.verlauf = []; this.vor = [];
    if (this.bau && this.reiter === "zuzweit" && this.bau.typ !== "zuzweit") { this.reiter = "boden"; this.werkzeug = "boden"; }
    this.zurueckNach = sicht ?? null;
    zs.szeneDa(this);
    this.zeigen("bau");
  }

  /** Zuruecknehmen und Wiederholen zu zweit: nur das Eigene. */
  private zusammenSchritt(w: typeof RUECK | typeof VOR): void {
    const zs = zusammen()!;
    const r = zs.befehl({ w, x: 0, z: 0, bis: null });
    if ("hinweis" in r) { this.hinweis(r.hinweis); return; }
    this.bau = zs.bau;
    this.nachAenderung();
  }

  /** "← Fertig" (und Esc): sichern, zu zweit den Raum verlassen, zur Liste. */
  private fertig(): void {
    this.speichern();
    const zs = zusammen();
    if (zs) {
      zs.verlassen();
      this.zusammenWar = null;
      if (zs.rolle === "gast") { this.bau = null; this.entwurfId = null; }
    }
    this.zeigen(this.bau?.eingebaut ? "eingebaut" : "liste");
  }

  /** Von aussen (der andere, die Verbindung): gesammelt neu zeigen - nie mitten in einem Finger. */
  vonAussen(): void {
    if (this.vonAussenUhr || !this.sys.isActive()) return;
    this.vonAussenUhr = this.time.delayedCall(60, () => {
      this.vonAussenUhr = null;
      if (this.geste) return;   // hoch() holt es nach
      this.vonAussenJetzt();
    });
  }

  private vonAussenJetzt(): void {
    const zs = zusammen();
    if (!zs) {
      // Vorbei: Der Halter baut allein weiter, der Gast geht zur Liste (die Szene sagt es mit einem Hinweis).
      const war = this.zusammenWar;
      this.zusammenWar = null;
      if (war === "gast" && this.seite === "bau") {
        const nieVerbunden = !this.bau;
        this.bau = null; this.entwurfId = null;
        if (nieVerbunden) { this.mitbauenMeldung = fernEndeText(fernSitzung()?.zustand ?? null); this.mitbauenCode = []; this.zeigen("mitbauen"); }
        else this.zeigen("liste");
      } else if (war === "halter" && this.seite === "bau") this.neuZeigen();
      return;
    }
    if (this.seite !== "bau") return;
    if (this.bau !== zs.bau) { this.bau = zs.bau; this.neuZeigen(); return; }
    // Nur der Zeiger? Dann nicht alles neu malen.
    if (this.zusammenSchluessel() !== this.gemalt) this.zusammenZeichnen();
    else this.partnerZeigen();
  }

  /** Was die Teile fuer zu zweit zeigen - aendert es sich, werden sie neu gemalt. */
  private zusammenSchluessel(): string {
    const zs = zusammen();
    return zs ? [zs.partnerDa, zs.fern.sitzung?.ampel, zs.frage?.von, zs.frage?.nr, zs.raumCode?.join(), zs.partnerName, zs.fern.zustand.phase].join("|") : "";
  }

  /** Die Bauseite neu, an derselben Stelle. */
  private neuZeigen(): void {
    if (!this.bau) { this.zeigen("bau"); return; }
    const mitte = this.welt.visible ? this.sichtMitte() : null;
    if (mitte !== null) this.zurueckNach = mitte / W.KACHEL;
    const hinweis = this.hinweisText?.active ? this.letzterHinweis : null;
    this.zeigen("bau");
    if (mitte !== null) this.sichtSetzen(mitte);
    if (hinweis) this.hinweis(hinweis);
  }

  /**
   * Was zu zweit dazukommt: oben der Name des anderen in seiner Farbe (oder die drei Bilder, solange
   * er noch nicht da ist), in der Mitte seine Frage zum Probieren. Nur diese Teile werden neu gemalt.
   */
  private zusammenZeichnen(): void {
    for (const o of this.zusammenDinge) o.destroy();
    this.zusammenDinge = [];
    this.gemalt = this.zusammenSchluessel();
    this.knoepfe = this.knoepfe.filter((k) => !k.name.startsWith("zz-"));
    const zs = zusammen();
    if (!zs || this.seite !== "bau" || !this.bau) return;
    const B = this.breite, vorher = new Set(this.ui.list);
    const er: 0 | 1 = zs.meinPlatz === 0 ? 1 : 0, farbe = PLATZ_FARBE[er];
    if (zs.partnerDa) {
      // Oben: ein Schild mit dem Namen des anderen, der Punkt in der Farbe der Verbindung.
      const a = zs.fern.sitzung?.ampel ?? "rot";
      const text = a === "gelb" ? `Warte auf ${zs.partnerName} …` : zs.partnerName;
      const x = LEISTE.zuZweit(B);
      this.ui.add(this.add.rectangle(x, 34, 190, 56, WEISS).setRounded(14).setStrokeStyle(4, farbe));
      this.ui.add(this.add.circle(x - 77, 34, 10, a === "gruen" ? 0x2f9e44 : a === "gelb" ? 0xf2b705 : 0xbf0b02).setStrokeStyle(2, SCHWARZ));
      this.passend(this.schrift(x - 59, 34, text, 22, { fett: true, farbe: PLATZ_FARBE_TEXT[er], ursprung: [0, 0.5] }), 150).setName("zz-partner");
    } else if (zs.rolle === "halter") {
      // Noch allein im Raum: die drei Bilder, gross in der Mitte.
      const y = SICHT.y + SICHT.h / 2;
      this.ui.add(this.add.rectangle(B / 2, y, 760, 380, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
      this.schrift(B / 2, y - 150, "Zu zweit bauen", 34, { fett: true });
      const code = zs.raumCode;
      if (code) {
        for (const [i, c] of code.entries()) {
          const x = B / 2 + (i - 1) * 180;
          this.ui.add(this.add.rectangle(x, y - 30, 140, 136, 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
          for (const o of raumZeichenMalen(this, c, x, y - 38, 100, "wolf-titel")) this.ui.add(o);
          this.schrift(x, y + 26, RAUM_WORT[c], 22, { fett: true });
        }
        this.schrift(B / 2, y + 82, "Sag dem anderen Kind diese drei Bilder.\nEs tippt sie unter „Mitbauen“ ein.", 22, { farbe: "#3a3f46" });
      } else this.schrift(B / 2, y - 20, zs.fern.zustand.phase === "ende" ? fernEndeText(zs.fern.zustand) : "Verbinde …", 26, { fett: true, farbe: "#5b616a", breite: 700 });
      this.knopf("zz-allein", B / 2, y + 150, 280, 56, "Allein weiter", () => this.fertigOhneListe());
    } else {
      this.ui.add(this.add.rectangle(LEISTE.zuZweit(B), 34, 190, 56, WEISS).setRounded(14).setStrokeStyle(3, GRAU));
      this.schrift(LEISTE.zuZweit(B), 34, "Warte …", 22, { fett: true, farbe: "#5b616a" });
    }
    // Die Frage zum Probieren.
    const f = zs.frage;
    if (f?.von === "er") {
      const y = SICHT.y + SICHT.h - 70;
      this.ui.add(this.add.rectangle(B / 2, y, 820, 100, WEISS, 0.97).setRounded(20).setStrokeStyle(4, farbe));
      this.passend(this.schrift(B / 2 - 150, y, `${groß(zs.partnerName)} will ${f.ab ? "ab einer Fahne" : "das Level"}\nzu zweit probieren.`, 24, { fett: true }), 480);
      this.knopf("zz-ja", B / 2 + 200, y, 130, 70, "✓ Ja", () => { zs.antworten(true); }, true);
      this.knopf("zz-nein", B / 2 + 340, y, 130, 70, "✗ Nein", () => { zs.antworten(false); this.zusammenZeichnen(); });
    } else if (f?.von === "ich") {
      const y = SICHT.y + SICHT.h - 50;
      this.ui.add(this.add.rectangle(B / 2, y, 520, 60, WEISS, 0.95).setRounded(18).setStrokeStyle(3, farbe));
      this.schrift(B / 2, y, `Warte auf ${zs.partnerName} …`, 24, { fett: true });
    }
    this.zusammenDinge = this.ui.list.filter((o) => !vorher.has(o));
    this.partnerZeigen();
  }

  /** "Allein weiter", solange noch keiner kam: Der Raum geht zu, der Bau bleibt offen. */
  private fertigOhneListe(): void {
    const zs = zusammen();
    zs?.verlassen();
    this.zusammenWar = null;
    this.neuZeigen();
  }

  /** Wo der andere zeigt: ein Ring mit seinem Namen im Level, und seine Ansicht in der Uebersicht. */
  private partnerZeigen(): void {
    const zs = zusammen(), bau = this.bau;
    const z = zs?.partnerDa ? zs.zeiger : null;
    const g = this.partnerRahmen;
    g?.clear();
    if (!zs || !z || !bau || this.seite !== "bau") { for (const o of this.zeigerDinge) (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(false); return; }
    const er: 0 | 1 = zs.meinPlatz === 0 ? 1 : 0, farbe = PLATZ_FARBE[er];
    if (g) {
      const B = this.breite, s = (B - 40) / W.k(bau.groesse), breite = this.sichtBreite();
      const links = Math.max(0, W.k(z.s) - breite / 2);
      g.lineStyle(3, farbe).strokeRect(20 + links * s, UEBERSICHT.y + 4, Math.min(W.k(bau.groesse), breite) * s, UEBERSICHT.h - 8);
    }
    if (!this.zeigerDinge.length) {
      this.zeigerDinge = this.inDieWelt(() => {
        this.add.graphics().setDepth(30).setName("zeiger-ring");
        this.add.text(0, 0, "", { fontFamily: SCHRIFT, fontSize: "26px", fontStyle: "bold", color: "#ffffff", padding: { x: 10, y: 4 } })
          .setOrigin(0, 1).setDepth(31).setName("zeiger-name");
      });
    }
    const [ring, name] = this.zeigerDinge as [Phaser.GameObjects.Graphics, Phaser.GameObjects.Text];
    const x = W.k(z.x), y = W.k(z.z);
    ring.setVisible(true).clear().lineStyle(8, WEISS, 0.9).strokeCircle(x, y, 26).lineStyle(5, farbe).strokeCircle(x, y, 26)
      .fillStyle(farbe).fillCircle(x, y, 7);
    const wort = GRUND.find((q) => q.id === z.w)?.wort ?? LT.teilArt(z.w)?.wort ?? "";
    name.setVisible(true).setPosition(x + 20, y - 22).setText(wort ? `${zs.partnerName} · ${wort}` : zs.partnerName)
      .setBackgroundColor(PLATZ_FARBE_TEXT[er]);
  }

  /** MITBAUEN: die drei Bilder des anderen Kinds eintippen - wie "Online zu zweit" im Menue. */
  private mitbauenSeite(): void {
    const B = this.breite, m = B / 2;
    this.tafel();
    this.schrift(m - 260, 170, "Mitbauen", 44, { fett: true });
    this.schrift(m - 260, 240, "Tippe die drei Bilder,\ndie das andere Kind sagt.", 22, { farbe: "#3a3f46" });
    for (let i = 0; i < RAUM_LAENGE; i++) {
      const x = m - 260 + (i - 1) * 120, y = 340;
      this.ui.add(this.add.rectangle(x, y, 104, 104, 0xf3f4f6).setRounded(14).setStrokeStyle(3, GRAU));
      const c = this.mitbauenCode[i];
      if (c) for (const o of raumZeichenMalen(this, c, x, y, 76, "wolf-titel")) this.ui.add(o);
    }
    const verbindet = !!zusammen();
    if (verbindet) this.schrift(m - 260, 440, "Verbinde …", 24, { fett: true, farbe: "#5b616a" });
    else if (this.mitbauenMeldung) this.schrift(m - 260, 450, this.mitbauenMeldung, 22, { fett: true, farbe: "#bf0b02", breite: 420 });
    const spalten = [m + 60, m + 170, m + 280, m + 390], reihen = [214, 310, 406, 502];
    for (const [i, c] of RAUM_ZEICHEN.entries()) {
      const x = spalten[i % 4]!, y = reihen[Math.floor(i / 4)]!;
      this.knopf(`raum-${c}`, x, y, 100, 86, "", () => this.mitbauenTippen(c));
      for (const o of raumZeichenMalen(this, c, x, y - 9, 52, "wolf-titel")) this.ui.add(o);
      this.passend(this.schrift(x, y + 29, RAUM_WORT[c], 15, { fett: true }), 94);
    }
    this.knopf("zurueck", m - 380, 580, 200, 76, "Zurück", () => { zusammen()?.verlassen(); this.zusammenWar = null; this.zeigen("liste"); });
    this.knopf("raum-weg", m - 140, 580, 110, 76, "⌫", () => this.mitbauenTippen(null));
  }

  private mitbauenTippen(c: Raumzeichen | null): void {
    if (zusammen()) return;   // es wird schon verbunden
    this.mitbauenMeldung = null;
    if (!c) this.mitbauenCode.pop();
    else if (this.mitbauenCode.length < RAUM_LAENGE) this.mitbauenCode.push(c);
    this.zeigen("mitbauen");
    if (this.mitbauenCode.length < RAUM_LAENGE) return;
    const code = [...this.mitbauenCode];
    this.time.delayedCall(260, () => {
      if (this.seite !== "mitbauen") return;
      const zs = zusammenBeitreten(this.game, code, this.teile);
      if (!zs) { this.mitbauenMeldung = "Mitbauen geht gerade nicht."; this.mitbauenCode = []; this.zeigen("mitbauen"); return; }
      this.zusammenWar = "gast";
      this.bau = null; this.entwurfId = null;
      zs.szeneDa(this);
      this.zeigen("bau");
    });
  }

  /** Der Gast wartet auf den ersten Stand des Baus. */
  private wartenSeite(): void {
    const B = this.breite, zs = zusammen();
    this.tafel();
    this.schrift(B / 2, 240, "Mitbauen", 44, { fett: true });
    const text = !zs ? "Die Verbindung ist weg." : zs.partnerDa ? `Gleich siehst du das Level von ${zs.partnerName} …` : "Verbinde …";
    this.schrift(B / 2, 360, text, 30, { fett: true, farbe: "#5b616a", breite: 860 });
    this.knopf("zurueck", B / 2, 520, 280, 84, "Zurück", () => this.fertig());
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
