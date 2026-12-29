/**
 * DER FANSHOP - Laden fuer den Look des Wolfs (ADR 0048).
 *
 * Links steht der Wolf und zeigt, was gerade gewaehlt ist - zur Probe, auch
 * was man noch nicht hat. Rechts die Reiter (Trikot, Schuhe, Kopf mit den
 * Augen, Fell) und die Artikel. Der grosse Knopf unten sagt, was geht: Kaufen, Anziehen,
 * Ausziehen - oder wie viele Punkte noch fehlen.
 *
 * Gerechnet wird in logik/fanshop.ts, gespeichert in spiel/fanshop-ablage.ts,
 * gezeichnet in spiel/wolf-look.ts, der Wolf zur Probe in spiel/look-probe.ts.
 * Punkte gibt es nur fuers Spielen.
 *
 * Bedienung wie im Hauptmenue (szene-menue.ts): Maus und Finger loesen beim
 * Loslassen aus, und nur auf dem Knopf, auf dem sie heruntergingen.
 * Tastatur: Pfeile oder WASD, Enter oder Leertaste, Esc zurueck. Ein Artikel
 * wird gewaehlt, wenn man ihn antippt oder mit den Pfeilen auf ihn geht;
 * Enter auf einem Artikel tut, was der grosse Knopf anbietet. Antippen kauft
 * nie: Dafuer ist der grosse Knopf da.
 */
import Phaser from "phaser";
import { tastenHinweise } from "./eingabeart.js";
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
import { animationenAnlegen, animName, lookLaden, lookTexturenAufraeumen } from "./wolf-look.js";
import { LookProbe } from "./look-probe.js";
import { medaille } from "./punkte-bild.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff, GRUEN = 0x2e8b3d;
const BODEN_Y = 640;
const RING = { abstand: 6, dicke: 6 };
/** Die Tafel rechts, darauf Reiter, Artikel und die beiden Knoepfe. */
const TAFEL = { x: 860, y: 340, breite: 760, hoehe: 600 };
const SPALTEN = [584, 768, 952, 1136];
const REITER_Y = 102, REIHEN_Y = [252, 442], KNOPF_Y = 592;
const WORT: Record<Kategorie, string> = { trikot: "Trikot", schuhe: "Schuhe", kopf: "Kopf", fell: "Fell" };
/**
 * DIE VORSCHAU (spiel/look-probe.ts): Ruhe und Jubel, immer mit allen Bildern -
 * mit jedem zweiten Bild der Ruhe ruckelte der Wolf sichtbar (Rueckmeldung
 * 28.12.2026). Gebaut wird in Scheiben von hoechstens BAU_MS je Bild, damit
 * Knoepfe und Wolf auch auf einem Tablet weiter antworten.
 */
const VORSCHAU = ["idle", "jubel"] as const;
const BAU_MS = 6;
/** Das Blatt mit den Bildern fuer Reiter und Karten: je Artikel ein Bild (Name = Kennung), je Reiter `reiter-<kat>`. */
const BILDER = "fanshop-bilder";

interface Knopf {
  name: string;
  x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle;
  ring: Phaser.GameObjects.Rectangle;
  tun: () => void;
  /** Wird gewaehlt, wenn die Tastatur darauf geht (Reiter, Artikel). */
  beiFokus?: () => void;
}
/** Eine Reiterseite: ihre Karten und was sie zeigen. */
interface Seite {
  behaelter: Phaser.GameObjects.Container;
  knoepfe: Knopf[];
  karten: Map<string, Phaser.GameObjects.Rectangle>;
  zeichen: string;
  /** Bei welchem Stand zuletzt geprueft (SzeneFanshop.standNr). */
  stand: number;
  /** Die Karten, die noch nicht gebaut sind. */
  offen: Array<{ a: Artikel; x: number; y: number }>;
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
  private probe!: LookProbe;
  /**
   * DIE SEITEN DER REITER, je einmal gebaut. Ein Reiterwechsel zeigt die
   * fertige Seite, statt alles neu zu bauen: Jeder Text ist eine eigene kleine
   * Leinwand, und auf dem Tablet war das Neuzeichnen aller Texte bei jedem
   * Antippen deutlich zu spueren. Neu gebaut wird eine Seite nur, wenn sich an
   * ihren Karten etwas geaendert hat (`zeichen`: gekauft, angezogen, "neu").
   */
  private seiten = new Map<Kategorie, Seite>();
  /** Die Knoepfe ausserhalb der Seiten: Reiter, Zurueck, der grosse Knopf. */
  private festeKnoepfe: Knopf[] = [];
  /** Wohin `neu` und `anmelden` gerade bauen: die feste Ebene oder eine Seite. */
  private ziel: { behaelter: Phaser.GameObjects.Container; knoepfe: Knopf[] } | null = null;
  private reiterTeile = new Map<Kategorie, { rahmen: Phaser.GameObjects.Rectangle; kreis: Phaser.GameObjects.Arc;
                                             wort: Phaser.GameObjects.Text; punkt: Phaser.GameObjects.Arc }>();
  private angebotTeile: { rahmen: Phaser.GameObjects.Rectangle; text: Phaser.GameObjects.Text;
                          medaille: Phaser.GameObjects.Graphics; x: number } | null = null;
  private kontostand: Phaser.GameObjects.Text | null = null;
  /** Zaehlt Reiterwechsel, Kaeufe, An- und Ausziehen: Danach koennen Seiten veraltet sein. */
  private standNr = 0;
  private tastenZeile: Phaser.GameObjects.Text | null = null;

  constructor() { super("fanshop"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "fanshop");
    wolfLaden(this);
    hintergrundLaden(this, "spetzerfehn");
    // Alles, was der Katalog zeigen kann: Jeder Artikel laesst sich anprobieren.
    lookLaden(this, KATALOG.map((a) => anprobieren(fanshopStand(), KATALOG, a)));
    // Die Bilder auf Reitern und Karten, aus dem Rig (werkzeug/fanshop-atlas.mjs).
    this.load.atlas(BILDER, "fanshop-bilder.png", "fanshop-bilder.json");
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
    // Der Wolf ohne Look zeichnet aus dem Atlas selbst, mit dessen Animationen.
    animationenAnlegen(this, "wolf", this.info, VORSCHAU);
    const anims = Object.fromEntries(VORSCHAU.map((n) => [n, this.info.animationen[n]!]));
    this.probe = new LookProbe(this, anims, () => this.wolf.texture.key);
    this.ebene = this.add.container(0, 0).setDepth(10);
    this.seiten.clear();
    this.reiterTeile.clear();
    this.gedrueckt.clear();
    this.vorschauTextur = "wolf";
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    this.events.once("shutdown", () => {
      this.probe.aufgeben();
      lookTexturenAufraeumen(this, []);
    });
    this.rahmenBauen();
    this.oeffnen(this.reiter);
  }

  /**
   * Je Bild hoechstens BAU_MS Arbeit nebenher: zuerst die bestellte Probe
   * des Wolfs, sonst die Seiten der anderen Reiter (eine Karte nach der
   * anderen), sonst der Vorrat der Probe.
   */
  update(zeit: number): void {
    this.landschaft.stellen(zeit / 1000);
    const frist = performance.now() + BAU_MS;
    if (!this.probe.beschaeftigt) this.vorbauen(frist);
    this.probe.arbeiten(frist);
  }

  // --- ABLAUF ----------------------------------------------------------------

  /** Ein Reiter geht auf: Was darin neu war, ist jetzt gesehen - bleibt aber markiert, bis er zugeht. */
  private oeffnen(kat: Kategorie, auf?: string): void {
    const s = fanshopStand(), p = punkte();
    this.reiter = kat;
    this.standNr++;
    this.neuBeimOeffnen = new Set(KATALOG.filter((a) => a.kategorie === kat && istNeu(s, a, p)).map((a) => a.id));
    fanshopMerken(ansehen(s, KATALOG, kat, p));
    const artikel = KATALOG.filter((a) => a.kategorie === kat);
    // Gewaehlt ist zuerst, was der Wolf auf diesem Reiter traegt.
    this.gewaehlt = artikel.find((a) => getragen(fanshopStand(), KATALOG, a.platz)?.id === a.id && !a.grund)
      ?? artikel.find((a) => getragen(fanshopStand(), KATALOG, a.platz)?.id === a.id) ?? artikel[0]!;
    this.zeigen(auf ?? `reiter-${kat}`);
    this.vorschau();
  }

  /**
   * Bringt die Anzeige auf den Stand: Reiter, Kontostand, die Seite des
   * offenen Reiters (fertig oder neu gebaut), der grosse Knopf.
   * `auf` ist der Knopf, auf dem die Wahl steht.
   */
  private zeigen(auf?: string): void {
    this.gedrueckt.clear();
    const p = punkte();
    this.kontostand?.setText(`${p} ${p === 1 ? "Punkt" : "Punkte"}`);
    this.reiterStellen();
    const seite = this.seiteHolen(this.reiter);
    for (const sz of this.seiten.values()) {
      const an = sz === seite;
      sz.behaelter.setVisible(an);
      // Eine verborgene Seite darf keinen Finger fangen.
      for (const k of sz.knoepfe) { if (an) k.rahmen.setInteractive(); else k.rahmen.disableInteractive(); }
    }
    for (const [id, r] of seite.karten) this.markieren(id, id === this.gewaehlt?.id, r);
    this.knoepfe = [...this.festeKnoepfe, ...seite.knoepfe];
    this.angebotStellen();
    this.tastenZeile?.setVisible(tastenHinweise());
    const i = this.knoepfe.findIndex((k) => k.name === auf);
    this.fokus(i >= 0 ? i : 0, false);
  }

  /** Was auf den Karten eines Reiters steht - aendert es sich, wird die Seite neu gebaut. */
  private zeichen(kat: Kategorie): string {
    const s = fanshopStand(), p = punkte();
    return KATALOG.filter((a) => a.kategorie === kat).map((a) =>
      [getragen(s, KATALOG, a.platz)?.id === a.id, besitzt(s, a), a.preis <= p,
       kat === this.reiter && this.neuBeimOeffnen.has(a.id)].map(Number).join("")).join(",");
  }

  /** Die Seite des Reiters, fertig gebaut und auf dem Stand. */
  private seiteHolen(kat: Kategorie): Seite {
    let seite = this.seiten.get(kat);
    if (seite?.zeichen !== this.zeichen(kat)) seite = this.seiteAnlegen(kat);
    while (seite.offen.length) this.karteBauen(seite);
    return seite;
  }

  /** Eine leere, verborgene Seite mit dem Plan ihrer Karten. */
  private seiteAnlegen(kat: Kategorie): Seite {
    this.seiten.get(kat)?.behaelter.destroy();
    const artikel = KATALOG.filter((a) => a.kategorie === kat);
    // Je Platz eine Reihe, wo ein Reiter zwei hat: Fell oben die Farben, unten
    // die Muster; Kopf oben Muetze und Kappe, unten die Augen. Sonst der Reihe nach.
    const plaetze = [...new Set(artikel.map((a) => a.platz))];
    const reihen = plaetze.length > 1
      ? plaetze.map((pl) => artikel.filter((a) => a.platz === pl))
      : [artikel.slice(0, 4), artikel.slice(4, 8)];
    const seite: Seite = {
      behaelter: this.add.container(0, 0).setVisible(false), knoepfe: [], karten: new Map(),
      zeichen: this.zeichen(kat), stand: this.standNr,
      offen: reihen.flatMap((reihe, r) => reihe.map((a, i) => ({ a, x: SPALTEN[i]!, y: REIHEN_Y[r]! }))),
    };
    this.ebene.add(seite.behaelter);
    this.seiten.set(kat, seite);
    return seite;
  }

  private karteBauen(seite: Seite): void {
    const { a, x, y } = seite.offen.shift()!;
    this.ziel = seite;
    seite.karten.set(a.id, this.artikelKarte(a, x, y, fanshopStand(), punkte()));
    this.ziel = null;
    // Eine verborgene Seite darf keinen Finger fangen.
    if (!seite.behaelter.visible) seite.knoepfe.at(-1)?.rahmen.disableInteractive();
  }

  /**
   * IM HINTERGRUND die Seiten der anderen Reiter bauen, eine Karte nach der
   * anderen, bis `frist`: Dann zeigt ein Reiterwechsel nur noch eine fertige
   * Seite. Ist eine Seite veraltet (gekauft, angezogen, "neu" gesehen), kommt
   * sie hier neu dran. Was in einem Reiter "neu" ist, steht erst beim Oeffnen
   * fest - solche Seiten baut seiteHolen dann gleich neu.
   */
  private vorbauen(frist: number): void {
    for (const kat of KATEGORIEN) {
      if (kat === this.reiter) continue;
      let seite = this.seiten.get(kat);
      if (!seite || (!seite.offen.length && seite.stand !== this.standNr && seite.zeichen !== this.zeichen(kat))) seite = this.seiteAnlegen(kat);
      seite.stand = this.standNr;
      while (seite.offen.length) {
        if (performance.now() >= frist) return;
        this.karteBauen(seite);
      }
    }
  }

  /** Was sich nie aendert, solange der Laden offen ist: Ueberschrift, Kontostand, Tafel, Reiter, die beiden Knoepfe. */
  private rahmenBauen(): void {
    this.ebene.removeAll(true);
    this.festeKnoepfe = [];
    this.schrift(250, 64, "Fanshop", 56, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 10);
    // Der Kontostand: die goldene Medaille, DAS Bild fuer Punkte (ADR 0067), und die Zahl.
    this.neu(this.add.rectangle(250, 140, 260, 64, WEISS).setRounded(32).setStrokeStyle(3, SCHWARZ));
    this.punkteMedaille(152, 140, 44);
    this.kontostand = this.schrift(266, 140, "", 32, { fett: true }).setName("kontostand");
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    for (const [i, kat] of KATEGORIEN.entries()) this.reiterKnopf(kat, SPALTEN[i]!, REITER_Y);
    this.zurueckKnopf(600, KNOPF_Y);
    this.angebotKnopf(1020, KNOPF_Y);
    // Die Tastenzeile nur, wenn mit der Tastatur gespielt wird (spiel/eingabeart.ts).
    this.tastenZeile = this.schrift(W.BILD.breite / 2, 690, "Pfeile: wählen   ·   Enter: kaufen oder anziehen   ·   Esc: zurück", 20,
      { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 5);
  }

  /**
   * Der Artikel wird gewaehlt: Die Vorschau zeigt ihn, der grosse Knopf bietet
   * an, was geht. Die Seite wird dafuer NICHT neu gebaut - nur die beiden Karten
   * und der grosse Knopf aendern sich. Neu bauen hiess alle Texte neu zeichnen
   * und hochladen, und auf dem Tablet kam die Markierung spuerbar spaet.
   */
  private waehlen(a: Artikel): void {
    if (this.gewaehlt?.id === a.id) return;
    const vorher = this.gewaehlt;
    this.gewaehlt = a;
    if (vorher) this.markieren(vorher.id, false);
    this.markieren(a.id, true);
    this.angebotStellen();
    this.vorschau();
  }

  private markieren(id: string, an: boolean, rahmen = this.seiten.get(this.reiter)?.karten.get(id)): void {
    rahmen?.setFillStyle(an ? 0xffe6e3 : WEISS).setStrokeStyle(an ? 5 : 3, an ? ROT : SCHWARZ);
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
    this.standNr++;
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
   * Der Wolf links traegt, was gewaehlt ist - zur Probe. Ist der Look schon
   * gebaut (oder ist es der ausgelieferte), laeuft er sofort. Sonst baut
   * look-probe.ts ihn in Scheiben: Zuerst steht der Wolf als Standbild im neuen
   * Look an der Stelle, an der er gerade war, dann laeuft er von dort weiter.
   * Wer schnell durch die Artikel geht, bricht den unfertigen Bau ab.
   */
  private vorschau(jubeln = false): void {
    const s = fanshopStand();
    const l = this.gewaehlt ? anprobieren(s, KATALOG, this.gewaehlt) : look(s, KATALOG);
    const bild = this.wolf.frame.name;
    this.probe.bestellen(l, this.info.animationen.idle!.bilder.includes(bild) ? bild : "idle-00", {
      erstesBild: (textur, b) => {
        // Jubelt er gerade, jubelt er zu Ende; die neue Ruhe kommt danach.
        if (this.jubeltGerade()) return;
        this.wolf.off(Phaser.Animations.Events.ANIMATION_COMPLETE);
        this.wolf.anims.stop();
        this.wolf.setTexture(textur, b);
        this.vorschauTextur = textur;
        this.probe.zeigt(textur);
      },
      // Die Ruhe laeuft, sobald sie ganz da ist; gejubelt wird, wenn auch der Jubel da ist.
      ruhe: (textur) => { if (!jubeln) { this.vorschauSpielen(textur, false); this.probe.zeigt(this.wolf.texture.key); } },
      fertig: (textur) => { if (jubeln) { this.vorschauSpielen(textur, true); this.probe.zeigt(this.wolf.texture.key); } },
    });
  }

  private jubeltGerade(): boolean {
    const a = this.wolf.anims.currentAnim;
    return this.wolf.anims.isPlaying && !!a && (a.key === "jubel" || a.key.endsWith(":jubel"));
  }

  /**
   * Spielt die fertige Probe. Laeuft schon die Ruhe (oder steht das
   * Standbild), geht sie an derselben Stelle weiter; jubelt der Wolf gerade,
   * folgt die neue Ruhe auf den Jubel.
   */
  private vorschauSpielen(textur: string, jubeln: boolean): void {
    this.vorschauTextur = textur;
    const idle = animName(textur, "idle"), jubel = animName(textur, "jubel");
    const jubeltGerade = !jubeln && this.jubeltGerade();
    this.wolf.off(Phaser.Animations.Events.ANIMATION_COMPLETE);
    if (jubeln || jubeltGerade) {
      if (jubeln) this.wolf.play(jubel);
      this.wolf.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.wolf.play(idle));
      return;
    }
    // Dieselbe Stelle der Ruhe: Die Bilder heissen in jeder Textur gleich, sonst springt der Wolf beim Wechsel.
    const start = Math.max(0, this.info.animationen.idle!.bilder.indexOf(this.wolf.frame.name));
    this.wolf.play({ key: idle, startFrame: start });
  }

  // --- BAUSTEINE -------------------------------------------------------------

  private reiterKnopf(kat: Kategorie, x: number, y: number): void {
    const rahmen = this.neu(this.add.rectangle(x, y, 170, 96, WEISS).setRounded(18));
    // Bild links, Wort rechts: So bekommt das Bild die ganze Hoehe des Reiters.
    // Auf dem offenen (rot) steht das Bild auf einem weissen Fleck, sonst verschwaende Rot auf Rot.
    const kreis = this.neu(this.add.circle(x - 48, y, 34, WEISS));
    this.reiterBild(kat, x - 48, y);
    const wort = this.passend(this.schrift(x + 36, y, WORT[kat], 24, { fett: true }), 90);
    const punkt = this.neuPunkt(x + 76, y - 40);
    this.reiterTeile.set(kat, { rahmen, kreis, wort, punkt });
    this.anmelden(`reiter-${kat}`, rahmen, 18, () => { if (kat !== this.reiter) this.oeffnen(kat); },
      () => { if (kat !== this.reiter) this.oeffnen(kat); });
  }

  /** Welcher Reiter offen ist und wo etwas neu ist. */
  private reiterStellen(): void {
    const s = fanshopStand(), p = punkte();
    for (const [kat, t] of this.reiterTeile) {
      const an = kat === this.reiter;
      t.rahmen.setFillStyle(an ? ROT : WEISS);
      t.kreis.setVisible(an);
      t.wort.setColor(an ? "#ffffff" : "#18181b");
      t.punkt.setVisible(KATALOG.some((a) => a.kategorie === kat
        && (istNeu(s, a, p) || (an && this.neuBeimOeffnen.has(a.id) && !besitzt(s, a)))));
    }
  }

  private artikelKarte(a: Artikel, x: number, y: number, s: ReturnType<typeof fanshopStand>, p: number): Phaser.GameObjects.Rectangle {
    const traegt = getragen(s, KATALOG, a.platz)?.id === a.id;
    const rahmen = this.neu(this.add.rectangle(x, y, 166, 176, WEISS).setRounded(18));
    this.artikelBild(a, x, y - 32);
    this.passend(this.schrift(x, y + 36, a.name, 24, { fett: true }), 150);
    const [text, farbe] = traegt ? ["Trägst du", "#2e8b3d"]
      : besitzt(s, a) ? ["Gehört dir", "#18181b"]
      : [`${a.preis} Punkte`, a.preis <= p ? "#18181b" : "#8a9099"];
    const preis = this.schrift(x, y + 66, text, 20, { fett: traegt, farbe });
    // Am Preis dieselbe Medaille wie am Kontostand: Was hier steht, sind dieselben Punkte.
    if (!traegt && !besitzt(s, a)) {
      preis.setX(x + 12);
      this.punkteMedaille(x + 12 - preis.width / 2 - 15, y + 66, 30, a.preis <= p ? 1 : 0.5);
    }
    if (traegt) this.haken(x + 60, y - 66);
    if (this.neuBeimOeffnen.has(a.id) && !besitzt(s, a)) this.neuSchild(x - 46, y - 70);
    // Antippen waehlt nur; gekauft wird mit dem grossen Knopf - ein Kind soll
    // nicht aus Versehen einkaufen, waehrend es sich umsieht.
    this.anmelden(`artikel-${a.id}`, rahmen, 18, () => this.waehlen(a), () => this.waehlen(a));
    return rahmen;
  }

  /** Der grosse Knopf: einmal gebaut je Seite, beschriftet in angebotStellen. */
  private angebotKnopf(x: number, y: number): void {
    const rahmen = this.neu(this.add.rectangle(x, y, 400, 84, ROT).setRounded(20));
    const medaille = this.punkteMedaille(x + 150, y, 44);
    const text = this.schrift(x, y, "", 34, { fett: true });
    this.angebotTeile = { rahmen, text, medaille, x };
    this.anmelden("angebot", rahmen, 20, () => this.handeln());
  }

  /** Was der grosse Knopf zum gewaehlten Artikel anbietet. */
  private angebotStellen(): void {
    const t = this.angebotTeile;
    if (!t) return;
    const was: Angebot | null = this.gewaehlt ? angebot(fanshopStand(), KATALOG, this.gewaehlt, punkte()) : null;
    const [wort, an] = !was ? ["", false]
      : was.art === "kaufen" ? [`Kaufen für ${was.preis}`, true]
      : was.art === "fehlt" ? [fehltText(was.fehlt), false]
      : was.art === "anziehen" ? ["Anziehen", true]
      : was.art === "ausziehen" ? ["Ausziehen", true]
      : ["Trägst du schon", false];
    t.rahmen.setFillStyle(an ? ROT : 0xe4e6ea).setVisible(!!was);
    t.medaille.setVisible(was?.art === "kaufen");
    t.text.setText(wort).setColor(an ? "#ffffff" : "#5b616a").setX(was?.art === "kaufen" ? t.x - 20 : t.x);
  }

  private zurueckKnopf(x: number, y: number): void {
    const rahmen = this.neu(this.add.rectangle(x, y, 220, 84, WEISS).setRounded(20));
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillTriangle(x - 82, y, x - 64, y - 16, x - 64, y + 16).fillRect(x - 66, y - 6, 18, 12);
    this.schrift(x + 16, y, "Zurück", 32, { fett: true });
    this.anmelden("zurueck", rahmen, 20, () => this.zurueck());
  }

  private anmelden(name: string, rahmen: Phaser.GameObjects.Rectangle, rund: number, tun: () => void, beiFokus?: () => void): Knopf {
    const a = RING.abstand;
    const ring = this.neu(this.add.rectangle(rahmen.x, rahmen.y, rahmen.width + 2 * a, rahmen.height + 2 * a).setRounded(rund + a));
    ring.setStrokeStyle(RING.dicke, ROT).setVisible(false);
    if (!rahmen.isStroked) rahmen.setStrokeStyle(3, SCHWARZ);
    const k: Knopf = { name, x: rahmen.x, y: rahmen.y, rahmen, ring, tun, ...(beiFokus ? { beiFokus } : {}) };
    (this.ziel?.knoepfe ?? this.festeKnoepfe).push(k);
    rahmen.setInteractive({ useHandCursor: true });
    // Die Maus zeigt nur, wo sie ist; gewaehlt wird erst beim Antippen (sonst
    // wechselte die Vorschau auf dem Weg zum grossen Knopf). Die Stelle in
    // `knoepfe` erst beim Ereignis nachsehen: Die Liste wechselt mit dem Reiter.
    rahmen.on("pointerover", () => this.fokus(this.knoepfe.indexOf(k), false));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(this.knoepfe.indexOf(k), false); });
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
    if ((k === "Enter" || k === " ") && !ev.repeat) {
      const kn = this.knoepfe[this.wahl];
      // Enter auf einem Artikel tut, was der grosse Knopf anbietet.
      if (kn?.name.startsWith("artikel-")) this.handeln(); else kn?.tun();
    }
  }

  private zurueck(): void { this.scene.start("menue", { auf: "fanshop" }); }

  // --- BILDER ------------------------------------------------------------------

  /** Das Bild auf dem Reiter (der weisse Fleck darunter kommt aus reiterKnopf). */
  private reiterBild(kat: Kategorie, x: number, y: number): void {
    if (kat === "trikot") this.trikot(x, y + 2, 0.6, ROT, WEISS);
    else this.bild(`reiter-${kat}`, x, y, 62, 62);
  }

  /**
   * Das Bild auf der Karte: das Stueck Wolf, das der Artikel aendert, aus dem
   * Rig gezeichnet - Schuh, Kopf mit Muetze, Kopf im neuen Fell, die Augen
 * aus der Naehe. Nur das
   * Trikot ist hier gezeichnet (siehe werkzeug/fanshop-atlas.mjs).
   */
  private artikelBild(a: Artikel, x: number, y: number): void {
    const au = a.aussehen;
    const verlauf: Verlauf | null = "verlauf" in au ? au.verlauf : null;
    if (a.platz === "trikot") this.trikot(x, y, 1, Number.parseInt((verlauf ?? VORLAGE.trikot).mittel.slice(1), 16), WEISS);
    // Der Schuh endet oben im angeschnittenen Bein: etwas kleiner und tiefer, damit es nicht an die Kartenkante stoesst.
    else if (a.platz === "schuhe") this.bild(a.id, x, y + 6, 132, 82);
    // Die Augen aus der Naehe, im Oval: so breit wie die Karte es erlaubt.
    else if (a.platz === "augen") this.bild(a.id, x, y, 146, 94);
    else this.bild(a.id, x, y, 140, 98);
  }

  /** Ein Bild vom Blatt der Ladenbilder, eingepasst. Fehlt es, bleibt die Stelle leer. */
  private bild(name: string, x: number, y: number, b: number, h: number): void {
    if (!this.textures.exists(BILDER) || !this.textures.get(BILDER).has(name)) return;
    this.einpassen(this.neu(this.add.image(x, y, BILDER, name)), b, h);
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

  private haken(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(GRUEN).fillCircle(x, y, 18).lineStyle(5, WEISS).beginPath()
      .moveTo(x - 9, y).lineTo(x - 2, y + 7).lineTo(x + 10, y - 7).strokePath();
  }

  private neuPunkt(x: number, y: number): Phaser.GameObjects.Arc {
    return this.neu(this.add.circle(x, y, 13, ROT).setStrokeStyle(3, WEISS));
  }

  private neuSchild(x: number, y: number): void {
    this.neu(this.add.rectangle(x, y, 64, 28, ROT).setRounded(14).setStrokeStyle(2, WEISS));
    this.schrift(x, y, "NEU", 18, { fett: true, farbe: "#ffffff" });
  }

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { (this.ziel?.behaelter ?? this.ebene).add(ding); return ding; }

  /** Die Medaille fuer Punkte, `hoehe` samt Band, mittig um (x, y). */
  private punkteMedaille(x: number, y: number, hoehe: number, deckkraft = 1): Phaser.GameObjects.Graphics {
    const r = hoehe / 3.4;
    return this.neu(medaille(this, x, y + 0.7 * r, r, "gold").setAlpha(deckkraft).setName("punkte-medaille"));
  }

  private schrift(x: number, y: number, text: string, groesse: number,
                  wahl: { farbe?: string; fett?: boolean } = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: "center",
    }).setOrigin(0.5, 0.5));
  }

  /** Wie in szene-menue.ts: einen Hundertstel Bildpunkt schmaler, damit es auch gerechnet passt. */
  private passend(t: Phaser.GameObjects.Text, breite: number): Phaser.GameObjects.Text {
    if (t.width > breite) t.setScale((breite - 0.01) / t.width);
    return t;
  }

  private einpassen<T extends Phaser.GameObjects.Image>(bild: T, b: number, h: number): T {
    return bild.setOrigin(0.5, 0.5).setScale(Math.min(b / bild.width, h / bild.height));
  }
}
