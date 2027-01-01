/**
 * DIE PAUSE (ADR 0069) - ueber dem Level, solange es steht.
 *
 * ☰ oben rechts, Esc oder Start am Gamepad halten das Level an und zeigen drei
 * grosse Knoepfe: Weiterspielen (vorgewaehlt), Nochmal, Levels. Vorher fuehrte
 * ☰ sofort zur Levelauswahl, und der Lauf war weg, im Test meist aus
 * Versehen.
 *
 * ANGEHALTEN WIRD DIE GANZE SZENE "probe" (`scene.pause`), nicht ein Teil von
 * ihr: Dann laufen weder Physik noch Uhr noch Zeitgeber, und das Laufbuch der
 * Bestenliste (spiel/laufbuch.ts) bekommt kein `preupdate` - ein Lauf mit Pause
 * ist Bild fuer Bild derselbe wie einer ohne. Diese Szene liegt darueber und
 * rechnet nichts, was zum Spiel gehoert.
 *
 * Bedienung wie im Hauptmenue: Pfeile oder WASD waehlen, Enter oder Leertaste
 * nimmt, Esc spielt weiter. Maus und Finger loesen beim Loslassen aus. Am
 * Gamepad Steuerkreuz oder Stick, A nimmt, B oder Start spielt weiter.
 *
 * ZU ZWEIT AN EINEM GERAET (ADR 0076) fragt "Nochmal" und "Zu den Leveln" erst
 * beide: Wer einen Lauf neu beginnt oder verlaesst, nimmt ihn auch dem anderen.
 * Jeder sagt ja mit seinem Sprung - Spieler 1 mit W, Leertaste oder dem ersten
 * Gamepad (A), Spieler 2 mit Pfeil hoch oder dem zweiten Gamepad, genau wie im
 * Spiel (spiel/eingabe-quellen.ts). Mit dem Finger tippt Spieler 1 auf ✓, denn
 * der Finger gehoert im Spiel auch ihm. Stehen beide Haken, geht es los; ✗,
 * Esc oder B fuehren zurueck. R und ↻ oeffnen die Pause gleich mit dieser Frage.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { naechster, type Richtung } from "../logik/menue.js";
import { mittigHalten, RAND } from "./buehne.js";
import { eingabeart, tastenHinweise } from "./eingabeart.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff;
const SCHWARZ_TEXT = "#18181b", ROT_TEXT = "#bf0b02";
const RING = { abstand: 6, dicke: 6 };

export type PausenWahl = "weiter" | "nochmal" | "levels";

/** Was die Szene "probe" beim Oeffnen mitgibt. */
export interface PausenDaten {
  /** Wird genau einmal gerufen, mit der Wahl; danach ist die Pause zu. */
  waehlen(was: PausenWahl): void;
  /** Zu zweit an einem Geraet: Nochmal und Levels brauchen das Ja beider. */
  zuZweit?: boolean;
  /** Gleich mit dieser Frage oeffnen (R oder ↻ zu zweit); Nein spielt dann weiter. Allein mit ↻: "Nochmal" ist gewaehlt. */
  frage?: "nochmal" | "levels";
  /** Probieren aus dem Levelmaker (ADR 0094): Der dritte Knopf fuehrt zurueck zum Bauen statt zu den Leveln. */
  zumBauen?: boolean;
  /** Zu zweit: woraus jeder Wolf im Level gezeichnet wird - so steht er auch in der Frage in seinem Look (ADR 0100). */
  texturen?: readonly string[];
  /** Ein Level aus dem Markt (ADR 0099): Der dritte Knopf fuehrt zurueck zum Markt. */
  zumMarkt?: boolean;
}

/** Was die Frage zu zweit zeigt. */
const FRAGE_TEXT: Readonly<Record<"nochmal" | "levels", { zeichen: string; text: string }>> = {
  nochmal: { zeichen: "↻", text: "Nochmal von vorn?" },
  levels: { zeichen: "☰", text: "Zu den Leveln?" },
};

interface Knopf {
  name: PausenWahl; x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle; ring: Phaser.GameObjects.Rectangle;
}

/**
 * Die drei Knoepfe: Zeichen, Wort, Breite. Weiter ist der grosse - das will man fast immer.
 * "Weiter" und nicht "Weiterspielen": So heisst im Spiel schon das Spielen auf einem anderen Geraet.
 */
const KNOEPFE: ReadonlyArray<{ name: PausenWahl; zeichen: string; wort: string; breite: number }> = [
  { name: "weiter", zeichen: "▶", wort: "Weiter", breite: 330 },
  { name: "nochmal", zeichen: "↻", wort: "Nochmal", breite: 250 },
  { name: "levels", zeichen: "☰", wort: "Zu den Leveln", breite: 290 },
];

export class SzenePause extends Phaser.Scene {
  /** Fuer die Pruefwerkzeuge lesbar. */
  knoepfe: Knopf[] = [];
  wahl = 0;
  private daten: PausenDaten | null = null;
  private gedrueckt = new Map<number, Knopf>();
  private pad = { richtung: null as Richtung | null, seit: 0, a: true, zu: true };
  /** Zu zweit: die offene Frage und wer schon ja gesagt hat (Spieler 1, Spieler 2). Fuer die Pruefwerkzeuge lesbar. */
  frage: { was: "nochmal" | "levels"; ja: [boolean, boolean]; sofort: boolean } | null = null;
  private frageEbene: Phaser.GameObjects.Container | null = null;
  /** "Pause" und die drei Knoepfe: unter der Frage ausgeblendet, sonst schimmern sie durch. */
  private pauseTeile: Phaser.GameObjects.GameObject[] = [];
  private haken: Phaser.GameObjects.Container[] = [];
  private zweitesPadA = true;

  constructor() { super("pause"); }

  create(daten: PausenDaten): void {
    this.daten = daten;
    this.knoepfe = [];
    this.gedrueckt.clear();
    this.frage = null; this.frageEbene = null; this.haken = []; this.pauseTeile = [];
    // Was beim Oeffnen schon gedrueckt war (Start, A), zaehlt erst nach dem Loslassen.
    this.pad = { richtung: null, seit: 0, a: true, zu: true };
    this.zweitesPadA = true;
    mittigHalten(this);

    // Das Level bleibt zu sehen, nur dunkler: Man weiss, wo man war.
    this.add.rectangle(-RAND, 0, W.BILD.breite + 2 * RAND, W.BILD.hoehe, SCHWARZ, 0.66).setOrigin(0, 0)
      .setInteractive();   // schluckt Tipps neben die Knoepfe
    this.add.text(W.BILD.breite / 2, 196, "Pause", {
      fontFamily: SCHRIFT, fontSize: "64px", fontStyle: "bold", color: "#ffffff", stroke: SCHWARZ_TEXT, strokeThickness: 10,
    }).setOrigin(0.5);

    const y = 396, h = 210, luecke = 36;
    const gesamt = KNOEPFE.reduce((s, k) => s + k.breite, 0) + luecke * (KNOEPFE.length - 1);
    let x = W.BILD.breite / 2 - gesamt / 2;
    for (const k of KNOEPFE) {
      this.knopf(k.name, x + k.breite / 2, y, k.breite, h, k.zeichen, k.name === "levels" && daten.zumBauen ? "Zum Bauen" : k.name === "levels" && daten.zumMarkt ? "Zum Markt" : k.wort);
      x += k.breite + luecke;
    }
    // Allein mit ↻ geoeffnet (Rueckfrage, Testrunde 01.01.2027): "Nochmal" ist gewaehlt, ein Tipp mehr faengt neu an.
    this.fokus(!daten.zuZweit && daten.frage === "nochmal" ? 1 : 0);

    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    if (daten.zuZweit && daten.frage) this.fragen(daten.frage, true);
  }

  update(zeit: number): void { this.gamepad(zeit); }

  /** Nimmt die Wahl - einmal. Ein zweiter Tastendruck im selben Bild findet die Pause schon zu. */
  waehlen(was: PausenWahl): void {
    const d = this.daten;
    if (!d) return;
    // Zu zweit fragt, was den Lauf beendet, erst beide.
    if (d.zuZweit && was !== "weiter" && !this.frage) { this.fragen(was, false); return; }
    this.daten = null;
    this.scene.stop();
    d.waehlen(was);
  }

  /**
   * DIE FRAGE ZU ZWEIT: zwei Woelfe, unter jedem, wie er ja sagt, und ✗.
   * `sofort`: von R oder ↻ geoeffnet - Nein spielt dann gleich weiter.
   */
  private fragen(was: "nochmal" | "levels", sofort: boolean): void {
    this.frage = { was, ja: [false, false], sofort };
    for (const k of this.knoepfe) { k.rahmen.disableInteractive(); }
    // Alles ausser dem Abdunkeln (das erste Ding der Szene) tritt hinter die Frage zurueck.
    this.pauseTeile = this.children.list.slice(1);
    for (const t of this.pauseTeile) (t as unknown as Phaser.GameObjects.Components.Visible).setVisible(false);
    const e = this.add.container(0, 0);
    this.frageEbene = e;
    // Deckt die drei Knoepfe ganz zu.
    e.add(this.add.rectangle(-RAND, 0, W.BILD.breite + 2 * RAND, W.BILD.hoehe, SCHWARZ, 0.9).setOrigin(0, 0).setInteractive());
    const t = was === "levels" && this.daten?.zumBauen ? { zeichen: "☰", text: "Zurück zum Bauen?" }
      : was === "levels" && this.daten?.zumMarkt ? { zeichen: "☰", text: "Zurück zum Markt?" } : FRAGE_TEXT[was], mitte = W.BILD.breite / 2;
    e.add(this.add.text(mitte, 120, `${t.zeichen}  ${t.text}`, {
      fontFamily: SCHRIFT, fontSize: "56px", fontStyle: "bold", color: "#ffffff", stroke: SCHWARZ_TEXT, strokeThickness: 10,
    }).setOrigin(0.5));
    e.add(this.add.text(mitte, 192, "Beide springen für Ja.", {
      fontFamily: SCHRIFT, fontSize: "32px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5));
    const tasten = tastenHinweise(), finger = eingabeart() === "touch";
    for (const nr of [0, 1] as const) {
      const x = mitte + (nr === 0 ? -230 : 230);
      e.add(this.add.rectangle(x, 380, 300, 250, WEISS).setRounded(24).setStrokeStyle(4, nr === 0 ? ROT : SCHWARZ));
      const textur = this.daten?.texturen?.[nr];
      const wolf = this.add.image(x, 430, textur && this.textures.exists(textur) ? textur : "wolf", "idle-00").setName(`frage-wolf-${nr}`);
      wolf.setScale(150 / wolf.height).setOrigin(0.5, 1).setFlipX(nr === 1);
      e.add(wolf);
      e.add(this.add.text(x, 466, `Spieler ${nr + 1}`, {
        fontFamily: SCHRIFT, fontSize: "30px", fontStyle: "bold", color: "#ffffff", backgroundColor: nr === 0 ? "#bf0b02" : SCHWARZ_TEXT,
        padding: { x: 12, y: 4 } }).setOrigin(0.5));
      // Wie er ja sagt: seine Sprungtaste, nur mit Tastatur genannt; mit dem Finger der Haken fuer Spieler 1.
      const wie = tasten ? (nr === 0 ? "W" : "↑") : "";
      if (wie) e.add(this.add.text(x, 290, wie, { fontFamily: SCHRIFT, fontSize: "40px", fontStyle: "bold", color: SCHWARZ_TEXT,
        backgroundColor: "#e5e7eb", padding: { x: 14, y: 2 } }).setOrigin(0.5));
      const haken = this.add.container(x + 110, 280);
      haken.add([this.add.circle(0, 0, 44, 0x3a9b4a).setStrokeStyle(5, WEISS),
        this.add.text(0, 2, "✓", { fontFamily: SCHRIFT, fontSize: "56px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5)]);
      haken.setVisible(false);
      e.add(haken);
      this.haken[nr] = haken;
    }
    const knopf = (x: number, zeichen: string, farbe: number, name: string, tun: () => void) => {
      const r = this.add.rectangle(x, 600, 200, 110, farbe).setRounded(24).setStrokeStyle(4, WEISS).setName(name);
      const z = this.add.text(x, 600, zeichen, { fontFamily: SCHRIFT, fontSize: "64px", fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5);
      r.setInteractive({ useHandCursor: true });
      let unten = false;
      r.on("pointerdown", () => { unten = true; });
      r.on("pointerup", () => { if (unten) tun(); unten = false; });
      r.on("pointerout", () => { unten = false; });
      e.add([r, z]);
    };
    // Mit dem Finger: ✓ fuer Spieler 1 unter seinem Wolf. ✗ fuer alle.
    if (finger || !tasten) knopf(mitte - 230, "✓", 0x3a9b4a, "frage-ja", () => this.ja(0));
    knopf(finger || !tasten ? mitte + 230 : mitte, "✗", ROT, "frage-nein", () => this.nein());
  }

  /** Spieler `nr` sagt ja. Stehen beide Haken, gilt die Wahl - nach einem kurzen Blick darauf. */
  ja(nr: 0 | 1): void {
    const f = this.frage;
    if (!f || f.ja[nr]) return;
    f.ja[nr] = true;
    this.haken[nr]?.setVisible(true);
    if (!f.ja[0] || !f.ja[1]) return;
    const d = this.daten;
    this.daten = null;
    this.time.delayedCall(450, () => { this.scene.stop(); d?.waehlen(f.was); });
  }

  /** Nein: zurueck zur Pause, oder (von R und ↻ geoeffnet) gleich weiterspielen. */
  nein(): void {
    const f = this.frage;
    if (!f || !this.daten) return;
    if (f.sofort) { this.waehlen("weiter"); return; }
    this.frage = null;
    this.frageEbene?.destroy(); this.frageEbene = null;
    for (const t of this.pauseTeile) (t as unknown as Phaser.GameObjects.Components.Visible).setVisible(true);
    this.pauseTeile = [];
    for (const k of this.knoepfe) k.rahmen.setInteractive({ useHandCursor: true });
  }

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    if (this.frage) {
      if (ev.repeat) return;
      if (c === "KeyW" || k === " " || k === "Enter") this.ja(0);
      else if (k === "ArrowUp") this.ja(1);
      else if (k === "Escape") this.nein();
      return;
    }
    const r: Richtung | null = k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (r) { this.fokus(naechster(this.knoepfe, this.wahl, r)); return; }
    if (ev.repeat) return;
    if (k === "Escape") this.waehlen("weiter");
    else if (k === "Enter" || k === " ") this.waehlen(this.knoepfe[this.wahl]!.name);
  }

  /** Standardbelegung: Steuerkreuz 12-15, linker Stick, A = 0, B = 1, Start = 9. Halten wiederholt. */
  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    if (this.frage) {
      // Wie im Spiel: das erste Gamepad ist Spieler 1, das zweite Spieler 2 (spiel/eingabe-quellen.ts).
      const pads = [...navigator.getGamepads()];
      const a1 = knopf(0) || knopf(12), b = knopf(1);
      const zweites = pads[1], a2 = !!zweites?.connected && (!!zweites.buttons[0]?.pressed || !!zweites.buttons[12]?.pressed);
      const vorher = this.pad;
      this.pad = { ...this.pad, a: a1, zu: b };
      if (a1 && !vorher.a) this.ja(0);
      if (a2 && !this.zweitesPadA) this.ja(1);
      this.zweitesPadA = a2;
      if (b && !vorher.zu) this.nein();
      return;
    }
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), zu = knopf(1) || knopf(9);
    const vorher = this.pad;
    this.pad = { ...this.pad, a, zu };
    if (a && !vorher.a) this.waehlen(this.knoepfe[this.wahl]!.name);
    else if (zu && !vorher.zu) this.waehlen("weiter");
  }

  private fokus(i: number): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
  }

  /** Ein Knopf: oben das Zeichen gross, darunter ein Wort. */
  private knopf(name: PausenWahl, x: number, y: number, b: number, h: number, zeichen: string, wort: string): void {
    const rahmen = this.add.rectangle(x, y, b, h, WEISS).setRounded(22).setStrokeStyle(4, SCHWARZ);
    this.add.text(x, y - 28, zeichen, { fontFamily: SCHRIFT, fontSize: "88px", color: name === "weiter" ? ROT_TEXT : SCHWARZ_TEXT })
      .setOrigin(0.5);
    this.add.text(x, y + 62, wort, { fontFamily: SCHRIFT, fontSize: "32px", fontStyle: "bold", color: SCHWARZ_TEXT }).setOrigin(0.5);
    const ring = this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(22 + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false);
    const i = this.knoepfe.length;
    const k: Knopf = { name, x, y, rahmen, ring };
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerover", () => this.fokus(i));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) !== k) return;
      this.gedrueckt.delete(p.id);
      this.waehlen(k.name);
    });
  }
}

