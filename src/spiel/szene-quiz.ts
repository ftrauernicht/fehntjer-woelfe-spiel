/**
 * DAS BONUS-QUIZ (ADR 0087) - ueber dem Ziel, nach einem geschafften Lauf allein.
 *
 * Fuenf Fragen, drei grosse Antwortknoepfe, keine Uhr. Richtig: gruen und
 * "Richtig!". Daneben: kein Rot und kein "Falsch!", sondern "Fast! So
 * geht's:" mit der Loesung, dem Bild (wo es eins gibt) und einem Satz dazu.
 * Am Ende stehen die Sterne und, wenn es eine Bonusrunde war, "+N Bonus".
 *
 * DAS LEVEL STEHT DARUNTER STILL (`scene.pause` in szene-probe.ts). Der Lauf
 * ist da schon fertig gerechnet und eingetragen; das Quiz aendert an ihm
 * nichts, es schreibt nur Shop-Punkte ins Bonuskonto (spiel/quiz-ablage.ts).
 *
 * Bedienung wie in der Pause: Pfeile oder WASD waehlen, Enter oder Leertaste
 * nimmt, 1 bis 3 antworten direkt, V liest vor, Esc fuehrt zurueck. Tasten
 * loesen beim LOSLASSEN aus: Wer mit Enter "Fertig" sagt, soll am Ziel nicht
 * mit derselben noch gehaltenen Taste ins naechste Level rutschen. Maus und
 * Finger loesen beim Loslassen aus, am Gamepad Steuerkreuz oder Stick, A
 * nimmt, B geht zurueck. Mit dem Finger nennt keine Zeile eine Taste.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { aufgabeText, naechster, tippen, type Aufgabe, type Richtung } from "../logik/menue.js";
import { freierStartwert, zufallAus } from "../logik/zufall.js";
import { STUFEN, stufeText, type Bild, type Frage } from "../logik/quiz-frage.js";
import {
  BONUS_RUNDEN_TAG, FRAGEN_JE_RUNDE, MISCHUNGEN, antwortMerken, fussballFuer, nurMathe, restHeute, rundeBauen, rundeMerken, vorlesText,
  type Lage, type Mischung,
} from "../logik/quiz.js";
import { mittigHalten, RAND } from "./buehne.js";
import { eingabeGemeldet, tastenHinweise } from "./eingabeart.js";
import { punkteBild } from "./punkte-bild.js";
import { fanshopStand } from "./fanshop-ablage.js";
import { bonusBuchen, geltenderTagJetzt, heute, KATALOG, klasseSetzen, quizLage, quizMerken, quizStand } from "./quiz-ablage.js";
import {
  pinGesetzt, pinStand, SCHRANKE_FRAGE, SCHRANKE_KIND, SCHRANKE_PIN_FRAGE, SCHRANKE_TITEL, schrankePruefen, schrankeZiehen, uhrzeitText,
} from "./elternschranke.js";
import { PIN_STELLEN } from "../logik/eltern-pin.js";
import { aktiv } from "./profil-ablage.js";
import { profilName } from "./betreiber-ablage.js";

const SCHRIFT = "system-ui, sans-serif";
const SCHWARZ = 0x18181b, WEISS = 0xffffff, ROT = 0xbf0b02, GRUEN = 0x3a9b4a, GOLD = 0xf2c230, HELLGRAU = 0xc8ccd2;
const SCHWARZ_TEXT = "#18181b", GRAU_TEXT = "#5b616a", GRUEN_TEXT = "#2e7d3b";
const RING = { abstand: 6, dicke: 6 };
const TAFEL = { x: 640, y: 372, b: 1120, h: 616 };
/** So lange steht "Richtig!", bevor die naechste Frage von selbst kommt. Weiter geht es auch sofort. */
const RICHTIG_ZEIGEN_MS = 1400;

export type QuizSeite = "klassefrage" | "schranke" | "klasse" | "start" | "frage" | "loesung" | "ergebnis";

/** Was die Szene "probe" beim Oeffnen mitgibt. */
export interface QuizDaten {
  /** Was dieser Lauf an Punkten brachte: Grundlage des Bonus. */
  laufPunkte: number;
  /** Wird genau einmal gerufen, wenn das Quiz zu ist - auch ohne Runde. */
  fertig(e: { bonus: number; richtig: number; gespielt: boolean }): void;
}

interface Knopf {
  name: string; x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle;
  ring: Phaser.GameObjects.Rectangle;
  tun: () => void;
}

const MISCHUNG_WORT: Readonly<Record<Mischung, string>> = { mathe: "Mathe", fussball: "Fußball", beides: "Beides" };

/**
 * Eine deutsche Stimme des Geraets. null: kein Vorlesen, der Knopf fehlt.
 *
 * Nur Stimmen mit `localService`: Eine Netzstimme (in Chrome am Rechner etwa
 * "Google Deutsch") schickte den Fragetext an den Sprachdienst des
 * Browserherstellers. Das gehoert nicht in ein Kinderspiel, das ohne Online
 * nichts verschickt (ADR 0087). Englische Stimmen lesen Deutsch falsch vor.
 */
function deutscheStimme(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === "undefined" || typeof SpeechSynthesisUtterance === "undefined") return null;
  return speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().replace("_", "-").startsWith("de")) ?? null;
}

export class SzeneQuiz extends Phaser.Scene {
  /** Fuer die Pruefwerkzeuge lesbar. */
  knoepfe: Knopf[] = [];
  wahl = 0;
  seite: QuizSeite = "start";
  fragen: Frage[] = [];
  nr = 0;
  /** Je beantwortete Frage: richtig oder nicht. */
  ergebnisse: boolean[] = [];
  lage: Lage = { art: "grenze" };
  bonus = 0;
  /** Steht der Vorlese-Knopf? Fuer die Pruefwerkzeuge. */
  vorlesenDa = false;
  private daten: QuizDaten | null = null;
  private ebene!: Phaser.GameObjects.Container;
  private gedrueckt = new Map<number, Knopf>();
  private tastenUnten = new Set<string>();
  private pad = { richtung: null as Richtung | null, seit: 0, a: true, b: true };
  private zufall = zufallAus(1);
  private beantwortet = false;
  private weiterZeit: Phaser.Time.TimerEvent | null = null;
  /** Die Elternschranke vor der Klassenwahl: die Aufgabe und was getippt ist. Fuer die Pruefwerkzeuge lesbar. */
  aufgabe: Aufgabe = { zahl: 0 };
  eingabe = "";
  private eingabeText: Phaser.GameObjects.Text | null = null;
  private stimmeHoerer: (() => void) | null = null;

  constructor() { super("quiz"); }

  create(daten: QuizDaten): void {
    this.daten = daten;
    this.zufall = zufallAus(freierStartwert());
    this.fragen = []; this.nr = 0; this.ergebnisse = []; this.bonus = 0;
    this.gedrueckt.clear(); this.tastenUnten.clear();
    this.pad = { richtung: null, seit: 0, a: true, b: true };
    this.lage = quizLage(daten.laufPunkte);
    mittigHalten(this);
    // Das Level bleibt zu sehen, nur dunkler. Das Rechteck schluckt Tipps neben die Tafel.
    this.add.rectangle(-RAND, 0, W.BILD.breite + 2 * RAND, W.BILD.hoehe, SCHWARZ, 0.66).setOrigin(0, 0).setInteractive();
    this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.b, TAFEL.h, WEISS, 0.98).setRounded(28).setStrokeStyle(4, SCHWARZ);
    this.ebene = this.add.container(0, 0);
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.tasteRunter(ev));
    this.input.keyboard!.on("keyup", (ev: KeyboardEvent) => this.tasteHoch(ev));
    // Stimmen kommen im Browser oft erst nach dem ersten Fragen: dann den Knopf nachreichen.
    if (typeof speechSynthesis !== "undefined" && speechSynthesis.addEventListener) {
      const h = () => { if (this.seite === "frage" && !this.beantwortet) this.zeigen("frage", this.knoepfe[this.wahl]?.name); };
      speechSynthesis.addEventListener("voiceschanged", h);
      this.stimmeHoerer = () => speechSynthesis.removeEventListener("voiceschanged", h);
    }
    this.events.once("shutdown", () => {
      this.stimmeHoerer?.(); this.stimmeHoerer = null;
      if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    });
    // Keine Frage nach der Klasse mehr vorweg: Die stellen Erwachsene ein (ADR 0087, Nachtrag „Klasse“, siehe startSeite).
    this.zeigen("start");
  }

  update(zeit: number): void { this.gamepad(zeit); }

  // --- SEITEN ----------------------------------------------------------------------

  zeigen(seite: QuizSeite, auf?: string): void {
    this.ebene.removeAll(true);
    this.knoepfe = [];
    this.gedrueckt.clear();
    this.weiterZeit?.remove(); this.weiterZeit = null;
    this.seite = seite;
    this.vorlesenDa = false;
    this.eingabeText = null;
    let vor = 0;
    if (seite === "klassefrage") vor = this.klasseFrageSeite();
    else if (seite === "schranke") vor = this.schrankenSeite();
    else if (seite === "klasse") vor = this.klassenSeite();
    else if (seite === "start") vor = this.startSeite();
    else if (seite === "frage") vor = this.frageSeite();
    else if (seite === "loesung") vor = this.loesungSeite();
    else vor = this.ergebnisSeite();
    const i = this.knoepfe.findIndex((k) => k.name === auf);
    this.fokus(i >= 0 ? i : vor);
  }

  /**
   * DIE KLASSE STELLEN ERWACHSENE EIN (ADR 0087, Nachtrag „Klasse“). Vorher fragte das
   * erste Quiz das Kind selbst, und "Klasse ändern" ging ohne Schranke: Ein Kind konnte
   * sich so jederzeit die leichteste Stufe geben. Jetzt sieht es zuerst diesen Satz, und
   * weiter geht es nur durch die Elternschranke - dieselbe Aufgabe wie im Menue
   * (spiel/elternschranke.ts). Vorgewaehlt ist "Zurück": Enter aus Versehen fuehrt nicht weiter.
   */
  private klasseFrageSeite(): number {
    this.schrift(640, 140, "Klasse ändern", 50, { fett: true });
    this.schrift(640, 270, "Die Klasse stellen deine Eltern ein. Frag sie kurz.", 38, { fett: true, breite: 900, name: "frag-eltern" });
    this.schrift(640, 370, "Sie tippen dann eine Zahl ein.", 30, { farbe: GRAU_TEXT });
    const z = this.knopf("zurueck", 420, 590, 280, 96, "Zurück", () => this.zurueck(), { groesse: 34 });
    this.knopf("erwachsene", 820, 590, 380, 96, "Für Erwachsene", () => this.zeigen("schranke"), { groesse: 34 });
    return this.knoepfe.indexOf(z);
  }

  /**
   * Die Elternschranke wie im Menue (ADR 0074): die Zahl als Wort, darunter die Ziffern
   * in zwei Reihen zu sechs. Richtig fuehrt zur Klassenwahl, falsch zurueck mit roter Zeile;
   * beim naechsten Mal steht eine andere Zahl da.
   */
  private schrankenSeite(): number {
    this.aufgabe = schrankeZiehen();
    this.eingabe = "";
    // Mit Eltern-PIN fragt die Schranke sie (ADR 0106). "PIN vergessen?" gibt es nur im Menue: Das Quiz wartet nicht einen Tag.
    const pin = pinGesetzt(), s = pinStand(), jetzt = Date.now();
    this.schrift(640, 128, SCHRANKE_TITEL, 40, { fett: true });
    this.schrift(640, 184, pin ? SCHRANKE_PIN_FRAGE : SCHRANKE_FRAGE, 24, { farbe: GRAU_TEXT });
    if (!pin) this.einpassen(this.schrift(640, 240, aufgabeText(this.aufgabe), 50, { fett: true, name: "zahlwort" }), 940, 70);
    else this.schrift(640, 240, s.gesperrtBis > jetzt ? `Zu oft falsch. Neuer Versuch ab ${uhrzeitText(s.gesperrtBis)} Uhr.`
      : "PIN vergessen? Im Menü beim Zahnrad unter „Für Erwachsene“.", 22, { farbe: s.gesperrtBis > jetzt ? "#bf0b02" : GRAU_TEXT,
      fett: s.gesperrtBis > jetzt, name: "pin-info" });
    this.neu(this.add.rectangle(640, 330, 280, 88, WEISS).setRounded(14).setStrokeStyle(4, 0x8a9099));
    this.eingabeText = this.schrift(640, 330, "", 56, { fett: true, name: "eingabe" });
    this.schrift(980, 330, SCHRANKE_KIND, 20, { farbe: GRAU_TEXT, breite: 250 });
    const B = 148, H = 120, ABSTAND = 14, reihen = [446, 580];
    const x = (i: number): number => 640 - (6 * B + 5 * ABSTAND) / 2 + B / 2 + i * (B + ABSTAND);
    for (let z = 1; z <= 9; z++)
      this.knopf(`ziffer-${z}`, x((z - 1) % 6), reihen[Math.floor((z - 1) / 6)]!, B, H, String(z), () => this.tippe(z), { groesse: 40 });
    this.knopf("ziffer-0", x(3), reihen[1]!, B, H, "0", () => this.tippe(0), { groesse: 40 });
    this.knopf("loeschen", x(4), reihen[1]!, B, H, "⌫", () => this.tippe(-1), { groesse: 40 });
    this.knopf("pruefen", x(5), reihen[1]!, B, H, "OK", () => this.pruefen(), { groesse: 40 });
    this.knopf("zurueck", 300, 330, 240, 84, "Zurück", () => this.zurueck(), { groesse: 32 });
    return 0;
  }

  private tippe(ziffer: number): void {
    // Die PIN als Punkte, und sie darf mit 0 anfangen (ADR 0106).
    const pin = pinGesetzt();
    this.eingabe = ziffer < 0 ? this.eingabe.slice(0, -1)
      : pin ? (this.eingabe.length < PIN_STELLEN ? this.eingabe + ziffer : this.eingabe) : tippen(this.eingabe, ziffer);
    this.eingabeText?.setText(pin ? "●".repeat(this.eingabe.length) : this.eingabe);
  }

  private pruefen(): void {
    const ergebnis = schrankePruefen(this.aufgabe, this.eingabe, !pinGesetzt());
    if (ergebnis === "gesperrt") { this.zeigen("schranke"); return; }
    if (ergebnis === "richtig") { this.zeigen("klasse"); return; }
    // Die rote Zeile kommt nach dem Aufbau dazu: Nur dieser Weg zeigt sie, Esc und "Zurück" nicht.
    this.zeigen("klassefrage", "erwachsene");
    this.schrift(640, 470, "Das war leider nicht richtig.", 28, { fett: true, farbe: "#bf0b02", name: "falsch" });
  }

  /** Die Klassenwahl, nach der Schranke. Fuer wen, steht oben: Ein Erwachsener stellt sie ein. */
  private klassenSeite(): number {
    const p = aktiv();
    this.einpassen(this.schrift(640, 140, `Klasse für ${profilName(p)}`, 50, { fett: true }), 1000, 70);
    this.schrift(640, 204, "Dann passen die Fragen.", 30, { farbe: GRAU_TEXT });
    const jetzt = quizStand().klasse;
    for (const [i, s] of STUFEN.entries()) {
      const x = 640 + ((i % 3) - 1) * 340, y = 326 + Math.floor(i / 3) * 140;
      const wort = s === 0 ? "Kita oder\nVorschule" : s === 5 ? "Klasse\n5 oder 6" : `Klasse ${s}`;
      this.knopf(`klasse-${s}`, x, y, 310, 116, wort, () => {
        klasseSetzen(s);
        this.zeigen("start", "klasse");
      }, { an: jetzt === s, groesse: 38 });
    }
    this.knopf("zurueck", 640, 610, 240, 84, "Zurück", () => this.zurueck(), { groesse: 32 });
    return Math.max(0, jetzt === null ? 1 : STUFEN.indexOf(jetzt));
  }

  private startSeite(): number {
    const l = this.lage, bonus = l.art === "bonus";
    this.schrift(640, 124, bonus ? "Bonus-Quiz" : "Quiz zum Üben", 54, { fett: true });
    const rest = l.art === "grenze" ? 0 : l.rest;
    this.sterneReihe(640, 210, rest, BONUS_RUNDEN_TAG, 18);
    this.schrift(640, 262, rest ? `Heute noch ${rest} ${rest === 1 ? "Bonusrunde" : "Bonusrunden"}` : "Heute keine Bonusrunde mehr", 32,
      { fett: true, name: "rest" });
    const satz = l.art === "bonus" ? "Fünf Fragen. Für jede richtige Antwort gibt es Punkte für den Fanshop."
      : l.art === "keine-punkte" ? "Diesmal gibt es keinen Bonus. Üben geht trotzdem."
      : "Für heute sind die Bonusrunden aufgebraucht. Üben geht immer.";
    this.schrift(640, 330, satz, 30, { breite: 980, name: "satz" });
    const s = quizStand();
    const klasse = s.klasse ?? 1;
    // Vorschule und G-Jugend: nur Mathe, also auch keine Wahl (logik/quiz.ts, nurMathe).
    const mitFussball = !nurMathe(s) && fussballFuer(KATALOG, klasse, heute().iso).length > 0;
    // Die Klasse steht da, damit ein falscher Eintrag auffaellt. Aendern geht hier und in den Einstellungen,
    // beides durch die Elternschranke. Ohne Klasse gilt vorlaeufig Klasse 1, die Voreinstellung des Quiz:
    // Das Kind spielt gleich, und leichter als ohne Angabe wird es dadurch nicht.
    this.knopf("klasse", mitFussball ? 330 : 640, 430, 300, 76, `${stufeText(klasse)}  ✎`, () => this.zeigen("klassefrage"),
      { groesse: 30 });
    if (s.klasse === null) this.schrift(640, 494, "Frag deine Eltern, in welche Klasse du gehst. Bis dahin gilt Klasse 1.", 24,
      { farbe: GRAU_TEXT, breite: 980, name: "klasse-offen" });
    // Mathe, Fussball oder beides - nur, wenn es fuer dieses Kind schon Fussballfragen gibt.
    if (mitFussball) for (const [i, m] of MISCHUNGEN.entries())
      this.knopf(`mischung-${m}`, 600 + i * 200, 430, 186, 76, MISCHUNG_WORT[m], () => {
        quizMerken({ ...quizStand(), mischung: m }); this.zeigen("start", `mischung-${m}`);
      }, { an: s.mischung === m, groesse: 30 });
    this.knopf("zurueck", 400, 580, 240, 96, "Zurück", () => this.zurueck(), { groesse: 34 });
    this.knopf("los", 780, 580, 400, 112, "Los!", () => this.losgehen(), { groesse: 52, rot: true });
    return this.knoepfe.findIndex((k) => k.name === "los");
  }

  private frageSeite(): number {
    const f = this.fragen[this.nr]!;
    this.beantwortet = false;
    this.kopf();
    // Vorlesen fuer Kinder, die noch nicht sicher lesen - nur mit einer deutschen Stimme.
    if (Math.min(f.stufe, quizStand().klasse ?? 1) <= 1 && deutscheStimme()) this.vorleseKnopf(150, 112, f);
    const mitBild = !!f.bild && f.bild.art !== "schluessel";
    const t = this.schrift(640, mitBild ? 182 : 270, f.frage, mitBild ? 40 : 52, { fett: true, breite: 1000, name: "frage" });
    this.einpassen(t, 1000, mitBild ? 110 : 250);
    if (mitBild) this.bild(f.bild!, 640, 335, false);
    for (const [i, a] of f.antworten.entries()) {
      // Zahlen gross; Fussballantworten (bis 50 Zeichen) kleiner und auf zwei, drei Zeilen.
      const k = this.knopf(`antwort-${i}`, 640 + (i - 1) * 360, 540, 330, 136, a, () => this.antworten(i),
        { groesse: a.length <= 12 ? 48 : 30, umbruch: a.length > 12, hoehe: 136 - 40 });
      // Die Taste sitzt als Fahne auf der oberen Kante: So bleibt der ganze Knopf fuer die Antwort, auch fuer drei Zeilen.
      if (tastenHinweise()) this.tastenkappe(k.x - 165 + 30, 540 - 68, String(i + 1));
    }
    // Vorgewaehlt ist die erste Antwort, nicht ✕: Ein Druck auf Enter soll nie das Quiz beenden.
    return this.knoepfe.findIndex((k) => k.name === "antwort-0");
  }

  /** "Fast! So geht's:" - die Loesung, das Bild, ein Satz. Kein Rot, kein "Falsch". */
  private loesungSeite(): number {
    const f = this.fragen[this.nr]!;
    this.kopf();
    this.schrift(640, 168, "Fast! So geht's:", 48, { fett: true, name: "fast" });
    const mitBild = !!f.bild && f.bild.art !== "schluessel";
    const frage = this.schrift(640, 222, f.frage.replace(/\n/g, " "), 26, { farbe: GRAU_TEXT, breite: 1000 });
    this.einpassen(frage, 1000, 34);
    // Bild links (bis 560 breit), Loesung rechts; ohne Bild steht die Loesung in der Mitte.
    const yMitte = 334;
    if (mitBild) this.bild(f.bild!, 400, yMitte, true);
    const bx = mitBild ? 930 : 640, bb = mitBild ? 320 : 420;
    this.neu(this.add.rectangle(bx, yMitte, bb, 124, GRUEN).setRounded(22));
    const loesung = this.schrift(bx, yMitte, f.antworten[f.richtig]!, f.antworten[f.richtig]!.length > 12 ? 32 : 50,
      { fett: true, farbe: "#ffffff", name: "loesung", breite: bb - 30 });
    this.einpassen(loesung, bb - 24, 112);
    const satz = this.schrift(640, 480, f.erklaerung, 32, { breite: 1000, name: "erklaerung" });
    this.einpassen(satz, 1000, 96);
    this.knopf("weiter", 640, 600, 320, 96, "Weiter", () => this.naechste(), { groesse: 40 });
    return this.knoepfe.findIndex((k) => k.name === "weiter");
  }

  private ergebnisSeite(): number {
    const richtig = this.ergebnisse.filter(Boolean).length;
    this.schrift(640, 130, richtig === FRAGEN_JE_RUNDE ? "Alle fünf richtig!" : richtig === 0 ? "Gut geübt!" : `${richtig} von ${FRAGEN_JE_RUNDE} richtig!`, 52,
      { fett: true, name: "titel" });
    for (let i = 0; i < FRAGEN_JE_RUNDE; i++) this.stern(640 + (i - 2) * 96, 236, 40, this.ergebnisse[i] === true);
    if (this.bonus > 0) {
      const pille = this.neu(this.add.rectangle(640, 352, 360, 96, WEISS).setRounded(48).setStrokeStyle(4, SCHWARZ));
      const b = punkteBild(this, 0, 352, `+${this.bonus}`, { hoehe: 60 });
      const wort = this.add.text(0, 352, "Bonus", { fontFamily: SCHRIFT, fontSize: "40px", fontStyle: "bold", color: SCHWARZ_TEXT }).setOrigin(0, 0.5);
      const breit = b.zahl.width + 60 + 16 + wort.width;
      b.ding.setX(640 - breit / 2 + (b.zahl.width + 60) / 2);
      wort.setX(640 - breit / 2 + b.zahl.width + 76).setName("bonus");
      pille.setSize(Math.max(300, breit + 70), 96);
      this.neu(b.ding); this.neu(wort);
    } else {
      this.schrift(640, 352, this.lage.art === "bonus" ? "Diesmal ohne Bonuspunkte." : "Geübt, ohne Bonus.", 34, { fett: true, name: "bonus" });
    }
    const rest = restHeute(fanshopStand(), geltenderTagJetzt());
    this.sterneReihe(640, 440, rest, BONUS_RUNDEN_TAG, 14);
    this.schrift(640, 482, rest ? `Heute noch ${rest} ${rest === 1 ? "Bonusrunde" : "Bonusrunden"}` : "Morgen gibt es neue Bonusrunden.", 28,
      { farbe: GRAU_TEXT, name: "rest" });
    this.knopf("fertig", 640, 600, 320, 100, "Fertig", () => this.schliessen(), { groesse: 42, rot: true });
    return this.knoepfe.findIndex((k) => k.name === "fertig");
  }

  /** Oben auf Frage und Loesung: "Frage 2 von 5", die Punkte dazu und ✕ zum Aufhoeren. */
  private kopf(): void {
    this.schrift(640, 104, `Frage ${this.nr + 1} von ${FRAGEN_JE_RUNDE}`, 26, { farbe: GRAU_TEXT, name: "nummer" });
    for (let i = 0; i < FRAGEN_JE_RUNDE; i++) {
      const x = 860 + i * 40, erledigt = i < this.ergebnisse.length;
      if (erledigt && this.ergebnisse[i]) this.stern(x, 104, 15, true);
      else this.neu(this.add.circle(x, 104, 11, erledigt ? 0x8a9099 : WEISS).setStrokeStyle(3, i === this.nr ? SCHWARZ : 0x8a9099));
    }
    // Rund gezeichnet, aber als Rechteck getroffen: Phasers Kreis-Treffer lag am Finger daneben.
    const r = this.neu(this.add.rectangle(1140, 104, 64, 64, WEISS).setRounded(32));
    const ring = this.neu(this.add.rectangle(1140, 104, 64 + 2 * RING.abstand, 64 + 2 * RING.abstand).setRounded(32 + RING.abstand));
    this.anmelden("aufhoeren", r, ring, () => this.zurueck());
    const g = this.neu(this.add.graphics()).lineStyle(6, SCHWARZ);
    g.lineBetween(1128, 92, 1152, 116).lineBetween(1152, 92, 1128, 116);
  }

  // --- ABLAUF -------------------------------------------------------------------------

  private losgehen(): void {
    const s = quizStand();
    this.fragen = rundeBauen(s, { klasse: s.klasse ?? 1, katalog: KATALOG, heute: heute().iso }, this.zufall);
    this.nr = 0; this.ergebnisse = [];
    this.zeigen("frage");
  }

  /** Eine Antwort. Einmal je Frage; die Lernkartei merkt es sich gleich. */
  antworten(i: number): void {
    if (this.seite !== "frage" || this.beantwortet) return;
    const f = this.fragen[this.nr]!;
    this.beantwortet = true;
    const richtig = i === f.richtig;
    this.ergebnisse.push(richtig);
    quizMerken(antwortMerken(quizStand(), f, richtig));
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    if (!richtig) { this.zeigen("loesung"); return; }
    // Richtig: der Knopf wird gruen mit Haken, darunter "Richtig!". Weiter geht es von selbst oder sofort.
    const k = this.knoepfe.find((x) => x.name === `antwort-${i}`)!;
    k.rahmen.setFillStyle(GRUEN);
    for (const t of this.ebene.list) if (t instanceof Phaser.GameObjects.Text && Math.abs(t.x - k.x) < 1 && Math.abs(t.y - k.y) < 1) t.setColor("#ffffff");
    this.schrift(k.x + 130, k.y - 50, "✓", 44, { fett: true, farbe: "#ffffff" });
    this.schrift(640, 644, "Richtig!", 40, { fett: true, farbe: GRUEN_TEXT, name: "richtig" });
    for (const x of this.knoepfe) if (x.name.startsWith("antwort-") && x !== k) x.rahmen.setAlpha(0.5);
    // Die anderen Antworten zaehlen nicht mehr; Enter, Klick oder A bringen die naechste Frage.
    for (const x of this.knoepfe) if (x.name.startsWith("antwort-")) x.tun = () => this.naechste();
    this.weiterZeit = this.time.delayedCall(RICHTIG_ZEIGEN_MS, () => this.naechste());
  }

  private naechste(): void {
    if (this.seite !== "frage" && this.seite !== "loesung") return;
    this.weiterZeit?.remove(); this.weiterZeit = null;
    this.nr++;
    if (this.nr < FRAGEN_JE_RUNDE) { this.zeigen("frage"); return; }
    const richtig = this.ergebnisse.filter(Boolean).length;
    // Erst der Bonus (er prueft die Grenze selbst), dann die Runde in die Lernkartei und die Woche.
    this.bonus = this.lage.art === "bonus" ? bonusBuchen(this.daten?.laufPunkte ?? 0, richtig) : 0;
    quizMerken(rundeMerken(quizStand(), geltenderTagJetzt(), FRAGEN_JE_RUNDE, richtig));
    this.zeigen("ergebnis");
  }

  /** Esc, ✕ und "Zurück": eine Seite zurueck, oder das Quiz zu - ohne Bonus, wenn die Runde nicht fertig ist. */
  private zurueck(): void {
    if (this.seite === "klassefrage" || this.seite === "klasse") { this.zeigen("start", "klasse"); return; }
    if (this.seite === "schranke") { this.zeigen("klassefrage", "erwachsene"); return; }
    this.schliessen();
  }

  private schliessen(): void {
    const d = this.daten;
    if (!d) return;
    this.daten = null;
    const gespielt = this.ergebnisse.length === FRAGEN_JE_RUNDE;
    const richtig = this.ergebnisse.filter(Boolean).length;
    this.scene.stop();
    d.fertig({ bonus: gespielt ? this.bonus : 0, richtig, gespielt });
  }

  // --- BEDIENUNG -----------------------------------------------------------------------

  private tasteRunter(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const r: Richtung | null = k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (r) { this.fokus(naechster(this.knoepfe, this.wahl, r)); return; }
    if (!ev.repeat) this.tastenUnten.add(`${this.seite}:${k}`);
  }

  /** Ausgeloest wird beim Loslassen, und nur, was auf dieser Seite gedrueckt wurde. */
  private tasteHoch(ev: KeyboardEvent): void {
    const k = ev.key;
    if (!this.tastenUnten.delete(`${this.seite}:${k}`)) return;
    if (k === "Escape") { this.zurueck(); return; }
    if (this.seite === "frage" && /^[1-3]$/.test(k)) { this.knoepfe.find((x) => x.name === `antwort-${Number(k) - 1}`)?.tun(); return; }
    if (this.seite === "frage" && (k === "v" || k === "V")) { this.vorlesen(); return; }
    if (this.seite === "schranke") {
      if (/^[0-9]$/.test(k)) { this.tippe(Number(k)); return; }
      if (k === "Backspace") { this.tippe(-1); return; }
      // Enter prueft immer, wie im Menue: Wer die Zahl tippt, will sie abschicken.
      if (k === "Enter") { this.pruefen(); return; }
    }
    if (k === "Enter" || k === " ") this.knoepfe[this.wahl]?.tun();
  }

  /** Standardbelegung: Steuerkreuz 12-15, linker Stick, A = 0, B = 1. Halten wiederholt. */
  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r) eingabeGemeldet("pad");
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), b = knopf(1), vorher = this.pad;
    this.pad = { ...this.pad, a, b };
    if (a && !vorher.a) { eingabeGemeldet("pad"); this.knoepfe[this.wahl]?.tun(); }
    else if (b && !vorher.b) this.zurueck();
  }

  private fokus(i: number): void {
    this.wahl = Math.max(0, Math.min(i, this.knoepfe.length - 1));
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === this.wahl);
  }

  // --- VORLESEN -----------------------------------------------------------------------

  private vorleseKnopf(x: number, y: number, f: Frage): void {
    this.vorlesenDa = true;
    const r = this.neu(this.add.rectangle(x, y, 76, 76, WEISS).setRounded(38));
    const ring = this.neu(this.add.rectangle(x, y, 76 + 2 * RING.abstand, 76 + 2 * RING.abstand).setRounded(38 + RING.abstand));
    this.anmelden("vorlesen", r, ring, () => this.vorlesen(f));
    // Ein Lautsprecher mit zwei Wellen, gezeichnet: Kinder erkennen ihn ohne Wort.
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRect(x - 20, y - 8, 10, 16).fillTriangle(x - 12, y, x + 4, y - 18, x + 4, y + 18);
    g.lineStyle(4, SCHWARZ).beginPath().arc(x + 6, y, 10, -0.9, 0.9).strokePath().beginPath().arc(x + 6, y, 19, -0.9, 0.9).strokePath();
  }

  private vorlesen(f = this.fragen[this.nr]): void {
    const stimme = deutscheStimme();
    if (!f || !stimme || !this.vorlesenDa) return;
    const u = new SpeechSynthesisUtterance(vorlesText(f));
    u.voice = stimme; u.lang = stimme.lang; u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  // --- BILDER --------------------------------------------------------------------------

  /**
   * Das Bild zur Frage, mittig um (x, y). Auf der Frage etwa 220 hoch und bis
   * 1000 breit; bei "So geht's" (`zahlen`) hoechstens 170 hoch und 560 breit,
   * neben der Loesung, und unter jedem Ball steht seine Zahl.
   */
  private bild(b: Bild, x: number, y: number, zahlen: boolean): void {
    if (b.art === "baelle") this.baelle(b.anzahl, x, y, zahlen ? 1 : 0, zahlen, zahlen ? (b.anzahl > 10 ? 42 : 56) : undefined);
    else if (b.art === "plus") {
      const g = zahlen ? 40 : 46, breite = (n: number) => Math.min(5, n) * (g + 8);
      const lb = breite(b.links), rb = breite(b.rechts), ganz = lb + rb + 80;
      this.baelle(b.links, x - ganz / 2 + lb / 2, y, 1, zahlen, g);
      this.schrift(x - ganz / 2 + lb + 40, y, "+", 64, { fett: true });
      this.baelle(b.rechts, x + ganz / 2 - rb / 2, y, b.links + 1, zahlen, g);
    } else if (b.art === "vergleich") {
      const ab = zahlen ? 150 : 200, h = zahlen ? 140 : 200;
      this.woelfe(b.links, x - ab, zahlen ? y - 16 : y, false, zahlen ? 0.75 : 1);
      this.neu(this.add.rectangle(x, y, 6, h, HELLGRAU).setRounded(3));
      this.woelfe(b.rechts, x + ab, zahlen ? y - 16 : y, true, zahlen ? 0.75 : 1);
      if (zahlen) { this.schrift(x - ab, y + 74, `${b.links}`, 32, { fett: true }); this.schrift(x + ab, y + 74, `${b.rechts}`, 32, { fett: true }); }
    } else if (b.art === "uhr") this.uhr(b.stunde, b.minute, x, y, zahlen ? 82 : 100);
  }

  /** Baelle in Reihen: bis 10 in Fuenferreihen, darueber in Zehnerreihen mit Luecke nach fuenf (wie das Zwanzigerfeld). */
  private baelle(n: number, x: number, y: number, ab: number, zahlen: boolean, groesse = n > 10 ? 50 : 66): void {
    const jeReihe = n > 10 ? 10 : 5, reihen = Math.ceil(n / jeReihe), luecke = n > 10 ? 18 : 0;
    const schritt = groesse + 8, breite = Math.min(n, jeReihe) * schritt + (Math.min(n, jeReihe) > 5 ? luecke : 0);
    const hoch = reihen * (groesse + (zahlen ? 30 : 10));
    for (let i = 0; i < n; i++) {
      const sp = i % jeReihe, re = Math.floor(i / jeReihe);
      const bx = x - breite / 2 + sp * schritt + groesse / 2 + (sp >= 5 ? luecke : 0);
      const by = y - hoch / 2 + re * (groesse + (zahlen ? 30 : 10)) + groesse / 2;
      const ball = this.neu(this.add.image(bx, by, "kulisse", "ball"));
      ball.setScale(groesse / Math.max(ball.width, ball.height));
      if (zahlen) this.schrift(bx, by + groesse / 2 + 14, String(ab + i), 22, { fett: true });
    }
  }

  private woelfe(n: number, x: number, y: number, spiegeln: boolean, mass = 1): void {
    const jeReihe = 3, reihen = Math.ceil(n / jeReihe), h = (n > 3 ? 84 : 110) * mass, schritt = h * 0.78;
    for (let i = 0; i < n; i++) {
      const sp = i % jeReihe, re = Math.floor(i / jeReihe), inReihe = Math.min(jeReihe, n - re * jeReihe);
      const w = this.neu(this.add.image(x + (sp - (inReihe - 1) / 2) * schritt, y - (reihen * h) / 2 + re * h + h, "wolf", "idle-00"));
      w.setScale(h / w.height).setOrigin(0.5, 1).setFlipX(spiegeln);
    }
  }

  private uhr(stunde: number, minute: number, x: number, y: number, r: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(WEISS).fillCircle(x, y, r).lineStyle(6, SCHWARZ).strokeCircle(x, y, r);
    for (let i = 0; i < 60; i++) {
      const w = (i / 60) * Math.PI * 2, lang = i % 5 === 0 ? 14 : 6;
      g.lineStyle(i % 5 === 0 ? 4 : 2, SCHWARZ)
        .lineBetween(x + Math.sin(w) * (r - 6), y - Math.cos(w) * (r - 6), x + Math.sin(w) * (r - 6 - lang), y - Math.cos(w) * (r - 6 - lang));
    }
    for (let h = 1; h <= 12; h++) {
      const w = (h / 12) * Math.PI * 2;
      this.schrift(x + Math.sin(w) * (r - 34), y - Math.cos(w) * (r - 34), String(h), 20, { fett: true });
    }
    const wh = ((stunde % 12) + minute / 60) / 12 * Math.PI * 2, wm = minute / 60 * Math.PI * 2;
    g.lineStyle(10, SCHWARZ).lineBetween(x, y, x + Math.sin(wh) * r * 0.5, y - Math.cos(wh) * r * 0.5);
    g.lineStyle(6, SCHWARZ).lineBetween(x, y, x + Math.sin(wm) * r * 0.78, y - Math.cos(wm) * r * 0.78);
    g.fillStyle(ROT).fillCircle(x, y, 8);
  }

  /** Ein Stern: gold gefuellt oder hellgrau umrandet. */
  private stern(x: number, y: number, r: number, voll: boolean): void {
    const punkte: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const w = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      punkte.push(new Phaser.Math.Vector2(x + Math.cos(w) * rr, y + Math.sin(w) * rr));
    }
    const g = this.neu(this.add.graphics());
    if (voll) g.fillStyle(GOLD).fillPoints(punkte, true).lineStyle(Math.max(2, r / 8), 0x9a6b00).strokePoints(punkte, true);
    else g.fillStyle(0xf3f4f6).fillPoints(punkte, true).lineStyle(Math.max(2, r / 8), HELLGRAU).strokePoints(punkte, true);
  }

  /** Kleine Sterne in einer Reihe: so viele gold, wie noch gehen. */
  private sterneReihe(x: number, y: number, voll: number, alle: number, r: number): void {
    for (let i = 0; i < alle; i++) this.stern(x + (i - (alle - 1) / 2) * (r * 2.5), y, r, i < voll);
  }

  // --- BAUSTEINE -------------------------------------------------------------------------

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number,
                  w: { fett?: boolean; farbe?: string; breite?: number; name?: string } = {}): Phaser.GameObjects.Text {
    const t = this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: w.farbe ?? SCHWARZ_TEXT, fontStyle: w.fett ? "bold" : "normal",
      align: "center", lineSpacing: Math.round(groesse * 0.15), ...(w.breite ? { wordWrap: { width: w.breite } } : {}),
    }).setOrigin(0.5));
    if (w.name) t.setName(w.name);
    return t;
  }

  /** Zu gross fuer den Platz: kleiner, bis es passt. */
  private einpassen(t: Phaser.GameObjects.Text, breite: number, hoehe: number): void {
    const s = Math.min(1, (breite - 0.01) / t.width, (hoehe - 0.01) / t.height);
    if (s < 1) t.setScale(s);
  }

  private tastenkappe(x: number, y: number, z: string): void {
    this.neu(this.add.rectangle(x, y, 34, 34, 0xe5e7eb).setRounded(6).setStrokeStyle(2, 0x8a9099));
    this.schrift(x, y, z, 22, { fett: true, name: "kappe" });
  }

  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void,
                w: { an?: boolean; groesse?: number; rot?: boolean; umbruch?: boolean; hoehe?: number } = {}): Knopf {
    const rund = Math.min(22, h / 4);
    const voll = w.an || w.rot;
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, voll ? ROT : WEISS).setRounded(rund));
    const t = this.schrift(x, y, w.an ? `✓ ${wort}` : wort, w.groesse ?? 36,
      { fett: true, farbe: voll ? "#ffffff" : SCHWARZ_TEXT, ...(w.umbruch ? { breite: b - 36 } : {}) });
    this.einpassen(t, b - 28, w.hoehe ?? h - 16);
    const ring = this.neu(this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(rund + RING.abstand));
    return this.anmelden(name, rahmen, ring, tun);
  }

  private anmelden(name: string, rahmen: Knopf["rahmen"], ring: Knopf["ring"], tun: () => void): Knopf {
    const i = this.knoepfe.length;
    const k: Knopf = { name, x: rahmen.x, y: rahmen.y, rahmen, ring, tun };
    this.knoepfe.push(k);
    rahmen.setStrokeStyle(3, SCHWARZ);
    ring.setStrokeStyle(RING.dicke, ROT).setVisible(false);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerover", () => this.fokus(i));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) !== k) return;
      this.gedrueckt.delete(p.id);
      k.tun();
    });
    return k;
  }
}
