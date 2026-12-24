/**
 * DER FANSHOP - Laden fuer den Look des Wolfs (ADR 0048).
 *
 * Links steht der Wolf und zeigt, was gerade gewaehlt ist - zur Probe, auch
 * was man noch nicht hat. Rechts die Reiter (Trikot, Schuhe, Kopf, Fell) und
 * die Artikel. Der grosse Knopf unten sagt, was geht: Kaufen, Anziehen,
 * Ausziehen - oder wie viele Punkte noch fehlen.
 *
 * Gerechnet wird in logik/fanshop.ts, gespeichert in spiel/fanshop-ablage.ts,
 * gezeichnet in spiel/wolf-look.ts. Punkte gibt es nur fuers Spielen.
 *
 * Bedienung wie im Hauptmenue (szene-menue.ts): Maus und Finger loesen beim
 * Loslassen aus, und nur auf dem Knopf, auf dem sie heruntergingen.
 * Tastatur: Pfeile oder WASD, Enter oder Leertaste, Esc zurueck. Ein Artikel
 * wird gewaehlt, wenn man ihn antippt oder mit den Pfeilen auf ihn geht;
 * Enter auf einem Artikel tut, was der grosse Knopf anbietet. Antippen kauft
 * nie: Dafuer ist der grosse Knopf da.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { naechster, type Richtung } from "../logik/menue.js";
import {
  ablegen, anlegen, angebot, anprobieren, ansehen, besitzt, fehltText, getragen, istNeu, kaufen, KATEGORIEN, look,
  type Angebot, type Artikel, type Kategorie,
} from "../logik/fanshop.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { VORLAGE, type Verlauf } from "../logik/umfaerben.js";
import { fanshopMerken, fanshopStand, punkte } from "./fanshop-ablage.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { wolfLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { mittigHalten, RAND } from "./buehne.js";
import { lookLaden, lookTextur, lookTexturenAufraeumen } from "./wolf-look.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff, GRUEN = 0x2e8b3d;
const BODEN_Y = 640;
const RING = { abstand: 6, dicke: 6 };
/** Die Tafel rechts, darauf Reiter, Artikel und die beiden Knoepfe. */
const TAFEL = { x: 860, y: 340, breite: 760, hoehe: 600 };
const SPALTEN = [584, 768, 952, 1136];
const REITER_Y = 102, REIHEN_Y = [252, 442], KNOPF_Y = 592;
const WORT: Record<Kategorie, string> = { trikot: "Trikot", schuhe: "Schuhe", kopf: "Kopf", fell: "Fell" };
/** Die Vorschau zeigt nicht jedes Bild: jedes zweite der Ruhe, dazu der Jubel. Das rechnet sich schnell genug. */
const VORSCHAU = { idle: 2, jubel: 1 } as const;

interface Knopf {
  name: string;
  x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle;
  ring: Phaser.GameObjects.Rectangle;
  tun: () => void;
  /** Wird gewaehlt, wenn die Tastatur darauf geht (Reiter, Artikel). */
  beiFokus?: () => void;
}
interface WolfInfo {
  zoom: number; anker: { x: number; y: number };
  animationen: Record<string, { bilder: string[]; bildrate: number; schleife?: boolean }>;
}

export class SzeneFanshop extends Phaser.Scene {
  /** Fuer werkzeug/fanshop-laden-pruefen.mjs lesbar. */
  reiter: Kategorie = "trikot";
  gewaehlt: Artikel | null = null;
  knoepfe: Knopf[] = [];
  wahl = 0;
  /** Die Textur, aus der die Vorschau gerade zeichnet. */
  vorschauTextur = "wolf";
  /** Was im offenen Reiter beim Oeffnen neu war - bleibt markiert, solange er offen ist. */
  private neuBeimOeffnen = new Set<string>();
  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  private wolf!: Phaser.GameObjects.Sprite;
  private info!: WolfInfo;
  /**
   * Welcher Finger (oder die Maus) auf welchem Knopf herunterging - je Zeiger.
   * Mit nur einem Merker verlor ein Kind seinen Tipp, wenn ein zweiter Finger
   * oder der Handballen irgendwo anders auf- und wieder abging, bevor es den
   * ersten Finger hob.
   */
  private gedrueckt = new Map<number, Knopf>();
  private masz = 1;
  private vorschauUhr: Phaser.Time.TimerEvent | null = null;

  constructor() { super("fanshop"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "fanshop");
    wolfLaden(this);
    hintergrundLaden(this, "spetzerfehn");
    // Alles, was der Katalog zeigen kann: Jeder Artikel laesst sich anprobieren.
    lookLaden(this, KATALOG.map((a) => anprobieren(fanshopStand(), KATALOG, a)));
  }

  create(): void {
    const { zoom, teile } = this.cache.json.get("kulisse-info") as
      { zoom: number; teile: Record<string, { oberkante: number }> };
    this.info = this.cache.json.get("wolf-info") as WolfInfo;
    this.masz = 1 / zoom;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, this.masz);

    this.wolf = this.add.sprite(250, BODEN_Y - 6, "wolf", "idle-00")
      .setScale(3 / this.info.zoom).setOrigin(this.info.anker.x, this.info.anker.y);
    this.ebene = this.add.container(0, 0).setDepth(10);
    this.gedrueckt.clear();
    this.vorschauTextur = "wolf";
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    this.events.once("shutdown", () => {
      this.vorschauUhr?.remove();
      lookTexturenAufraeumen(this, []);
    });
    this.oeffnen(this.reiter);
  }

  update(zeit: number): void { this.landschaft.stellen(zeit / 1000); }

  // --- ABLAUF ----------------------------------------------------------------

  /** Ein Reiter geht auf: Was darin neu war, ist jetzt gesehen - bleibt aber markiert, bis er zugeht. */
  private oeffnen(kat: Kategorie, auf?: string): void {
    const s = fanshopStand(), p = punkte();
    this.reiter = kat;
    this.neuBeimOeffnen = new Set(KATALOG.filter((a) => a.kategorie === kat && istNeu(s, a, p)).map((a) => a.id));
    fanshopMerken(ansehen(s, KATALOG, kat, p));
    const artikel = KATALOG.filter((a) => a.kategorie === kat);
    // Gewaehlt ist zuerst, was der Wolf auf diesem Reiter traegt.
    this.gewaehlt = artikel.find((a) => getragen(fanshopStand(), KATALOG, a.platz)?.id === a.id && !a.grund)
      ?? artikel.find((a) => getragen(fanshopStand(), KATALOG, a.platz)?.id === a.id) ?? artikel[0]!;
    this.zeigen(auf ?? `reiter-${kat}`);
    this.vorschau();
  }

  /** Baut die Seite neu; `auf` ist der Knopf, auf dem die Wahl steht. */
  private zeigen(auf?: string): void {
    this.ebene.removeAll(true);
    this.knoepfe = [];
    this.gedrueckt.clear();
    const s = fanshopStand(), p = punkte();

    this.schrift(250, 64, "Fanshop", 56, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 10);
    // Der Kontostand: Ball und Zahl, wie viele Punkte man hat.
    this.neu(this.add.rectangle(250, 140, 260, 64, WEISS).setRounded(32).setStrokeStyle(3, SCHWARZ));
    this.einpassen(this.neu(this.add.image(152, 140, "kulisse", "ball")), 44, 44);
    this.schrift(266, 140, `${p} ${p === 1 ? "Punkt" : "Punkte"}`, 32, { fett: true }).setName("kontostand");

    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    for (const [i, kat] of KATEGORIEN.entries()) this.reiterKnopf(kat, SPALTEN[i]!, REITER_Y);

    const artikel = KATALOG.filter((a) => a.kategorie === this.reiter);
    // Fell: oben die Farben, unten die Muster. Sonst der Reihe nach.
    const reihen = this.reiter === "fell"
      ? [artikel.filter((a) => a.platz === "fellfarbe"), artikel.filter((a) => a.platz === "fellmuster")]
      : [artikel.slice(0, 4), artikel.slice(4, 8)];
    for (const [r, reihe] of reihen.entries())
      for (const [i, a] of reihe.entries()) this.artikelKarte(a, SPALTEN[i]!, REIHEN_Y[r]!, s, p);

    this.zurueckKnopf(600, KNOPF_Y);
    if (this.gewaehlt) this.angebotKnopf(angebot(s, KATALOG, this.gewaehlt, p), 1020, KNOPF_Y);

    this.schrift(W.BILD.breite / 2, 690, "Pfeile: wählen   ·   Enter: kaufen oder anziehen   ·   Esc: zurück", 20,
      { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 5);
    const i = this.knoepfe.findIndex((k) => k.name === auf);
    this.fokus(i >= 0 ? i : 0, false);
  }

  /** Der Artikel wird gewaehlt: Die Vorschau zeigt ihn, der grosse Knopf bietet an, was geht. */
  private waehlen(a: Artikel): void {
    if (this.gewaehlt?.id === a.id) return;
    this.gewaehlt = a;
    this.zeigen(this.knoepfe[this.wahl]?.name);
    this.vorschau();
  }

  /** Was der grosse Knopf tut. Jubelt der Wolf, hat sich etwas geaendert. */
  private handeln(): void {
    const a = this.gewaehlt;
    if (!a) return;
    const s = fanshopStand(), p = punkte(), jetzt = Date.now();
    const was = angebot(s, KATALOG, a, p);
    if (was.art === "kaufen") { const k = kaufen(s, a, p, jetzt); if (k.ok) fanshopMerken(k.stand); }
    else if (was.art === "anziehen") fanshopMerken(anlegen(s, a, jetzt));
    else if (was.art === "ausziehen") fanshopMerken(ablegen(s, a.platz, jetzt));
    else { this.wackeln(); return; }
    this.zeigen(this.knoepfe[this.wahl]?.name);
    this.vorschau(true);
  }

  /** Zu teuer oder schon an: Der Wolf schuettelt kurz, statt dass nichts passiert. */
  private wackeln(): void {
    this.tweens.add({ targets: this.wolf, x: { from: 244, to: 256 }, duration: 60, yoyo: true, repeat: 2,
                      onComplete: () => this.wolf.setX(250) });
  }

  // --- VORSCHAU ----------------------------------------------------------------

  /**
   * Der Wolf links traegt, was gewaehlt ist - zur Probe. Gerechnet werden nur
   * die Bilder der Vorschau, nicht der ganze Atlas; einmal gerechnet bleibt
   * eine Probe liegen, bis der Laden zugeht. Wer schnell durch die Artikel
   * geht, loest nur die letzte Rechnung aus.
   */
  private vorschau(jubeln = false): void {
    this.vorschauUhr?.remove();
    this.vorschauUhr = this.time.delayedCall(jubeln ? 0 : 90, () => {
      const s = fanshopStand();
      const l = this.gewaehlt ? anprobieren(s, KATALOG, this.gewaehlt) : look(s, KATALOG);
      const bilder = (Object.keys(VORSCHAU) as Array<keyof typeof VORSCHAU>)
        .flatMap((n) => this.info.animationen[n]!.bilder.filter((_, i) => i % VORSCHAU[n] === 0));
      const textur = lookTextur(this, l, bilder);
      this.vorschauTextur = textur;
      for (const n of Object.keys(VORSCHAU) as Array<keyof typeof VORSCHAU>) {
        const key = `${textur}:${n}`;
        if (this.anims.exists(key)) continue;
        const a = this.info.animationen[n]!;
        this.anims.create({ key, frames: a.bilder.filter((_, i) => i % VORSCHAU[n] === 0).map((b) => ({ key: textur, frame: b })),
                            frameRate: a.bildrate / VORSCHAU[n], repeat: n === "idle" ? -1 : 0 });
      }
      this.wolf.off(Phaser.Animations.Events.ANIMATION_COMPLETE);
      if (jubeln) {
        this.wolf.play(`${textur}:jubel`);
        this.wolf.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.wolf.play(`${textur}:idle`));
      } else {
        const weiter = this.wolf.anims.currentAnim?.key.endsWith(":idle") ? this.wolf.anims.currentFrame?.index ?? 1 : 1;
        this.wolf.play({ key: `${textur}:idle`, startFrame: weiter - 1 });
      }
    });
  }

  // --- BAUSTEINE -------------------------------------------------------------

  private reiterKnopf(kat: Kategorie, x: number, y: number): void {
    const an = kat === this.reiter;
    const rahmen = this.neu(this.add.rectangle(x, y, 170, 96, an ? ROT : WEISS).setRounded(18));
    this.reiterBild(kat, x, y - 16, an);
    this.schrift(x, y + 26, WORT[kat], 26, { fett: true, farbe: an ? "#ffffff" : "#18181b" });
    const s = fanshopStand(), p = punkte();
    if (KATALOG.some((a) => a.kategorie === kat && (istNeu(s, a, p) || (an && this.neuBeimOeffnen.has(a.id) && !besitzt(s, a)))))
      this.neuPunkt(x + 76, y - 40);
    this.anmelden(`reiter-${kat}`, rahmen, 18, () => { if (kat !== this.reiter) this.oeffnen(kat); },
      () => { if (kat !== this.reiter) this.oeffnen(kat); });
  }

  private artikelKarte(a: Artikel, x: number, y: number, s: ReturnType<typeof fanshopStand>, p: number): void {
    const gew = this.gewaehlt?.id === a.id;
    const traegt = getragen(s, KATALOG, a.platz)?.id === a.id;
    const rahmen = this.neu(this.add.rectangle(x, y, 166, 176, gew ? 0xffe6e3 : WEISS).setRounded(18));
    this.artikelBild(a, x, y - 34);
    this.passend(this.schrift(x, y + 36, a.name, 24, { fett: true }), 150);
    const [text, farbe] = traegt ? ["Trägst du", "#2e8b3d"]
      : besitzt(s, a) ? ["Gehört dir", "#18181b"]
      : [`${a.preis} Punkte`, a.preis <= p ? "#18181b" : "#8a9099"];
    this.schrift(x, y + 66, text, 20, { fett: traegt, farbe });
    if (traegt) this.haken(x + 60, y - 66);
    if (this.neuBeimOeffnen.has(a.id) && !besitzt(s, a)) this.neuSchild(x - 46, y - 70);
    // Antippen waehlt nur; gekauft wird mit dem grossen Knopf - ein Kind soll
    // nicht aus Versehen einkaufen, waehrend es sich umsieht.
    this.anmelden(`artikel-${a.id}`, rahmen, 18, () => this.waehlen(a), () => this.waehlen(a));
    if (gew) rahmen.setStrokeStyle(5, ROT);
  }

  private angebotKnopf(was: Angebot, x: number, y: number): void {
    const [wort, an] = was.art === "kaufen" ? [`Kaufen für ${was.preis}`, true]
      : was.art === "fehlt" ? [fehltText(was.fehlt), false]
      : was.art === "anziehen" ? ["Anziehen", true]
      : was.art === "ausziehen" ? ["Ausziehen", true]
      : ["Trägst du schon", false];
    const rahmen = this.neu(this.add.rectangle(x, y, 400, 84, an ? ROT : 0xe4e6ea).setRounded(20));
    if (was.art === "kaufen") this.einpassen(this.neu(this.add.image(x + 150, y, "kulisse", "ball")), 40, 40);
    this.schrift(was.art === "kaufen" ? x - 20 : x, y, wort, 34, { fett: true, farbe: an ? "#ffffff" : "#5b616a" });
    this.anmelden("angebot", rahmen, 20, () => this.handeln());
  }

  private zurueckKnopf(x: number, y: number): void {
    const rahmen = this.neu(this.add.rectangle(x, y, 220, 84, WEISS).setRounded(20));
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillTriangle(x - 82, y, x - 64, y - 16, x - 64, y + 16).fillRect(x - 66, y - 6, 18, 12);
    this.schrift(x + 16, y, "Zurück", 32, { fett: true });
    this.anmelden("zurueck", rahmen, 20, () => this.zurueck());
  }

  private anmelden(name: string, rahmen: Phaser.GameObjects.Rectangle, rund: number, tun: () => void, beiFokus?: () => void): Knopf {
    const i = this.knoepfe.length, a = RING.abstand;
    const ring = this.neu(this.add.rectangle(rahmen.x, rahmen.y, rahmen.width + 2 * a, rahmen.height + 2 * a).setRounded(rund + a));
    ring.setStrokeStyle(RING.dicke, ROT).setVisible(false);
    if (!rahmen.isStroked) rahmen.setStrokeStyle(3, SCHWARZ);
    const k: Knopf = { name, x: rahmen.x, y: rahmen.y, rahmen, ring, tun, ...(beiFokus ? { beiFokus } : {}) };
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    // Die Maus zeigt nur, wo sie ist; gewaehlt wird erst beim Antippen (sonst
    // wechselte die Vorschau auf dem Weg zum grossen Knopf).
    rahmen.on("pointerover", () => this.fokus(i, false));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i, false); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) === k) { this.gedrueckt.delete(p.id); k.tun(); }
    });
    return k;
  }

  private fokus(i: number, waehlen: boolean): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
    if (waehlen) this.knoepfe[i]?.beiFokus?.();
  }

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const richtung: Richtung | null =
      k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (richtung) { this.fokus(naechster(this.knoepfe, this.wahl, richtung), true); return; }
    if (k === "Escape") { this.zurueck(); return; }
    if (c === "KeyH") { this.landschaft.umschalten(); return; }
    if ((k === "Enter" || k === " ") && !ev.repeat) {
      const kn = this.knoepfe[this.wahl];
      // Enter auf einem Artikel tut, was der grosse Knopf anbietet.
      if (kn?.name.startsWith("artikel-")) this.handeln(); else kn?.tun();
    }
  }

  private zurueck(): void { this.scene.start("menue", { auf: "fanshop" }); }

  // --- BILDER ------------------------------------------------------------------

  /** Das Bild auf dem Reiter. Auf dem offenen (rot) steht es auf einem weissen Fleck, sonst verschwaende Rot auf Rot. */
  private reiterBild(kat: Kategorie, x: number, y: number, an: boolean): void {
    if (an) this.neu(this.add.ellipse(x, y, 76, 46, WEISS));
    if (kat === "trikot") this.trikot(x, y, 0.5, ROT, WEISS);
    else if (kat === "schuhe") this.schuh(x, y - 2, 0.7, ROT);
    else if (kat === "kopf") this.einpassen(this.neu(this.add.image(x, y, "artikel-kappe")), 66, 40);
    else this.fellKreis(x, y, 18, VORLAGE.fell, null);
  }

  private artikelBild(a: Artikel, x: number, y: number): void {
    const au = a.aussehen;
    const verlauf: Verlauf | null = "verlauf" in au ? au.verlauf : null;
    if (a.platz === "trikot") this.trikot(x, y, 1, Number.parseInt((verlauf ?? VORLAGE.trikot).mittel.slice(1), 16), WEISS);
    else if (a.platz === "schuhe") this.schuh(x, y + 4, 1.1, Number.parseInt((verlauf ?? VORLAGE.trikot).mittel.slice(1), 16));
    else if (a.platz === "kopf") {
      if (au.art === "kopf" && this.textures.exists(`artikel-${au.bild}`)) this.einpassen(this.neu(this.add.image(x, y, `artikel-${au.bild}`)), 120, 84);
      else this.ohne(x, y, GRAU);
    } else if (a.platz === "fellfarbe") this.fellKreis(x, y, 40, verlauf ?? VORLAGE.fell, null);
    else if (au.art === "fellmuster") this.fellKreis(x, y, 40, VORLAGE.fell, { name: au.muster, verlauf: au.verlauf });
    else this.ohne(x, y, Number.parseInt(VORLAGE.fell.mittel.slice(1), 16));
  }

  /** Ein Fellstueck: Grundton, Licht oben links, Schatten als Rand - und das Muster darauf. */
  private fellKreis(x: number, y: number, r: number, v: Verlauf, muster: { name: string; verlauf: Verlauf } | null): void {
    const farbe = (f: string): number => Number.parseInt(f.slice(1), 16);
    const g = this.neu(this.add.graphics());
    g.fillStyle(farbe(v.mittel)).fillCircle(x, y, r).fillStyle(farbe(v.hell)).fillCircle(x - r * 0.3, y - r * 0.3, r * 0.35);
    if (muster?.name === "flecken")
      for (const [a, b, q] of [[-0.35, 0.25, 0.22], [0.3, -0.3, 0.18], [0.35, 0.35, 0.2], [-0.1, -0.5, 0.12]] as const)
        g.fillStyle(farbe(muster.verlauf.mittel)).fillCircle(x + a * r, y + b * r, q * r);
    else if (muster)
      for (const d of [-0.45, 0, 0.45])
        g.fillStyle(farbe(muster.verlauf.mittel)).fillRoundedRect(x + d * r - r * 0.09, y - r * 0.7 * (1 - Math.abs(d)), r * 0.18, r * 1.4 * (1 - Math.abs(d)), r * 0.08);
    g.lineStyle(4, farbe(v.dunkel)).strokeCircle(x, y, r).lineStyle(3, SCHWARZ).strokeCircle(x, y, r + 2);
  }

  /** Ein Trikot mit kurzen Aermeln und weissen Streifen wie das des Wolfs - ohne Wappen, ohne Marke. */
  private trikot(x: number, y: number, s: number, farbe: number, streifen: number): void {
    const p = (pts: number[][]) => pts.map(([a, b]) => new Phaser.Math.Vector2(x + a! * s, y + b! * s));
    const form = p([[-22, -34], [-8, -38], [0, -30], [8, -38], [22, -34], [44, -16], [32, -2], [24, -10], [24, 38], [-24, 38], [-24, -10], [-32, -2], [-44, -16]]);
    const g = this.neu(this.add.graphics());
    g.fillStyle(farbe).fillPoints(form, true)
      .fillStyle(streifen).fillRect(x - 15 * s, y - 28 * s, 6 * s, 66 * s).fillRect(x + 9 * s, y - 28 * s, 6 * s, 66 * s)
      .lineStyle(3, SCHWARZ).strokePoints(form, true);
  }

  /** Turnschuh mit weisser Sohle, wie der Wolf ihn traegt (CLAUDE.md). Ohne Markenzeichen. */
  private schuh(x: number, y: number, s: number, farbe: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(farbe).fillRoundedRect(x - 30 * s, y - 14 * s, 34 * s, 30 * s, 10 * s)
      .fillRoundedRect(x - 30 * s, y - 2 * s, 60 * s, 18 * s, 9 * s)
      .fillStyle(WEISS).fillRoundedRect(x - 32 * s, y + 12 * s, 64 * s, 9 * s, 4 * s)
      .fillRect(x - 6 * s, y - 2 * s, 4 * s, 12 * s).fillRect(x + 2 * s, y - 2 * s, 4 * s, 12 * s)
      .lineStyle(3, SCHWARZ).strokeRoundedRect(x - 32 * s, y + 12 * s, 64 * s, 9 * s, 4 * s)
      .strokeRoundedRect(x - 30 * s, y - 14 * s, 34 * s, 30 * s, 10 * s);
  }

  /** "Ohne": ein leerer Kreis mit Schraegstrich. */
  private ohne(x: number, y: number, farbe: number): void {
    const g = this.neu(this.add.graphics());
    g.lineStyle(6, farbe).strokeCircle(x, y, 32).lineBetween(x - 22, y + 22, x + 22, y - 22);
  }

  private haken(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(GRUEN).fillCircle(x, y, 18).lineStyle(5, WEISS).beginPath()
      .moveTo(x - 9, y).lineTo(x - 2, y + 7).lineTo(x + 10, y - 7).strokePath();
  }

  private neuPunkt(x: number, y: number): void {
    this.neu(this.add.circle(x, y, 13, ROT).setStrokeStyle(3, WEISS));
  }

  private neuSchild(x: number, y: number): void {
    this.neu(this.add.rectangle(x, y, 64, 28, ROT).setRounded(14).setStrokeStyle(2, WEISS));
    this.schrift(x, y, "NEU", 18, { fett: true, farbe: "#ffffff" });
  }

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number,
                  wahl: { farbe?: string; fett?: boolean } = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: "center",
    }).setOrigin(0.5, 0.5));
  }

  private passend(t: Phaser.GameObjects.Text, breite: number): Phaser.GameObjects.Text {
    if (t.width > breite) t.setScale(breite / t.width);
    return t;
  }

  private einpassen<T extends Phaser.GameObjects.Image>(bild: T, b: number, h: number): T {
    return bild.setOrigin(0.5, 0.5).setScale(Math.min(b / bild.width, h / bild.height));
  }
}
