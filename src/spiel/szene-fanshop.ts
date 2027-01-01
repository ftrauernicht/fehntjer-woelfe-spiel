/**
 * DER FANSHOP - Laden fuer den Look des Wolfs (ADR 0048).
 *
 * DER BAUKASTEN (ADR 0081): Links steht der GANZE Wolf mit allem, was er
 * traegt, und allem, was gerade zur Probe dran ist. Rechts oben die grossen
 * Reiter (BEREICHE im Katalog), darunter je Platz ein Unterreiter (Kopf:
 * Muetzen und Augen; Fell: Farbe und Muster), darunter die Karten dieses
 * Platzes. Der Aufbau kommt aus den Daten: Ein neuer Platz oder Artikel
 * braucht hier keinen Code.
 *
 * ANTIPPEN LEGT AN, NUR AUF SEINEM PLATZ: Was man hat, zieht der Wolf sofort
 * an; was man noch nicht hat, probiert er an. Die Probe bleibt, waehrend man
 * auf anderen Plaetzen weitersucht - Muetze zur Probe und dann gruene Augen
 * zeigt beides. Antippen kauft nie; dafuer ist der grosse Knopf da ("Kaufen
 * für 15", "noch 10 Punkte", "Ausziehen"). Was beim Verlassen nur zur Probe
 * dran war, faellt wieder ab.
 *
 * Gerechnet wird in logik/fanshop.ts, gespeichert in spiel/fanshop-ablage.ts,
 * gezeichnet in spiel/wolf-look.ts, der Wolf zur Probe in spiel/look-probe.ts
 * (in Scheiben, ADR 0085). Punkte gibt es nur fuers Spielen.
 *
 * Bedienung wie im Hauptmenue (szene-menue.ts): Maus und Finger loesen beim
 * Loslassen aus, und nur auf dem Knopf, auf dem sie heruntergingen.
 * Tastatur: Pfeile oder WASD, Enter oder Leertaste, Esc zurueck. Gamepad wie
 * in der Bestenliste: Steuerkreuz oder linker Stick, A drueckt, B zurueck.
 * Pfeile und Steuerkreuz bewegen nur den Rahmen; erst Enter oder A ist ein
 * Antippen. Sonst zoege der Wolf auf dem Weg zum grossen Knopf alles an, was
 * dazwischen liegt. Nur Reiter und Unterreiter gehen schon beim Darueberfahren
 * auf - das aendert am Wolf nichts.
 */
import Phaser from "phaser";
import { tastenHinweise } from "./eingabeart.js";
import * as W from "../logik/werte.js";
import { naechster, type Richtung } from "../logik/menue.js";
import {
  ablegen, anlegen, angebot, anprobieren, ansehen, besitzt, fehltText, getragen, istNeu, kaufen, look, probieren,
  TECHNIK, type Angebot, type Artikel, type Bereich, type Platz, type Probe,
} from "../logik/fanshop.js";
import { BEREICHE, KATALOG } from "../logik/fanshop-katalog.js";
import { VORLAGE, type Verlauf } from "../logik/umfaerben.js";
import { fanshopMerken, fanshopStand, punkte } from "./fanshop-ablage.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { GebackenerHintergrund, istHintergrundTeil } from "./hintergrund-backen.js";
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
/**
 * BLAETTERN (ADR 0095): Hat ein Platz mehr Artikel, als auf eine Seite passen,
 * ruecken die Karten zusammen, und links und rechts davon steht je ein Pfeil.
 * Die Seiten sind gleich voll wie in der Levelauswahl (ADR 0059): 15 Muetzen
 * sind 8 und 7, nicht 8 und eine einzelne.
 */
const SPALTEN_ENG = [629, 783, 937, 1091];
const PFEIL = { x: [518, 1202], breite: 56, hoehe: 132 };
const REITER_Y = 102, KNOPF_Y = 592;
/** Die Unterreiter (Plaetze eines Bereichs), nur wo ein Bereich mehr als einen hat. */
const UNTER = { y: 188, hoehe: 72, breite: 240, luft: 16 };
/** Die Karten: oben unter den Reitern bzw. Unterreitern, unten ueber den Knoepfen. `eng`: mit Pfeilen zum Blaettern. */
const KARTEN = { unten: 542, luft: 10, breite: 166, eng: 144, hoechstens: 176 };
/** So viele Karten passen auf eine Seite. Hat ein Platz mehr, wird geblaettert. */
const PRO_SEITE = 8;
/**
 * DIE VORSCHAU (spiel/look-probe.ts): Ruhe und Jubel, immer mit allen Bildern -
 * mit jedem zweiten Bild der Ruhe ruckelte der Wolf sichtbar (Rueckmeldung
 * 28.12.2026). Gebaut wird in Scheiben von hoechstens BAU_MS je Bild, damit
 * Knoepfe und Wolf auch auf einem Tablet weiter antworten.
 */
const VORSCHAU = ["idle", "jubel"] as const;
const BAU_MS = 6;
/**
 * Das Blatt mit den Bildern fuer Reiter und Karten: je Artikel ein Bild
 * (Name = Kennung), ein Fellmuster zusaetzlich in jeder Fellfarbe
 * (`<muster>@<fell>`, werkzeug/fanshop-atlas.mjs).
 */
const BILDER = "fanshop-bilder";

interface Knopf {
  name: string;
  x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle;
  ring: Phaser.GameObjects.Rectangle;
  tun: () => void;
  /** Wird gewaehlt, wenn die Tastatur darauf geht (Reiter, Unterreiter). */
  beiFokus?: () => void;
}
/** Eine Karte und was sich an ihr aendern kann, ohne dass sie neu gebaut wird. */
interface Karte {
  a: Artikel;
  x: number;
  rahmen: Phaser.GameObjects.Rectangle;
  bild: Phaser.GameObjects.Image | null;
  bildMass: { b: number; h: number };
  preis: Phaser.GameObjects.Text;
  medaille: Phaser.GameObjects.Graphics | null;
  haken: Phaser.GameObjects.Graphics;
  schild: Phaser.GameObjects.GameObject[];
  /** Wie sie zuletzt gestellt wurde: Nur was sich aendert, wird neu gezeichnet. */
  zustand: string;
}
/**
 * EINE SEITE: ein Platz (ein Unterreiter), bei mehr als PRO_SEITE Artikeln
 * eine seiner Seiten. Mit den Unterreitern ihres Bereichs, darin ihr eigener
 * rot. Einmal je Ladenbesuch gebaut; was sich danach aendert (getragen,
 * gekauft, zur Probe, gewaehlt, neu), stellt seiteStellen an den fertigen
 * Karten um.
 */
interface Seite {
  behaelter: Phaser.GameObjects.Container;
  knoepfe: Knopf[];
  karten: Map<string, Karte>;
  unterPunkte: Map<Platz, Phaser.GameObjects.Arc>;
  /** Was noch nicht gebaut ist: ein Schritt je Karte oder Unterreiter. */
  offen: Array<() => void>;
}
interface WolfInfo {
  zoom: number; anker: { x: number; y: number };
  animationen: Record<string, { bilder: string[]; bildrate: number; schleife?: boolean }>;
}

const seitenName = (platz: Platz, seite: number): string => `${platz}#${seite}`;
const artikelVon = (platz: Platz): Artikel[] => KATALOG.filter((a) => a.platz === platz);
const seitenZahl = (platz: Platz): number => Math.max(1, Math.ceil(artikelVon(platz).length / PRO_SEITE));
/** Karten je Seite: alle, wenn sie passen; sonst gleich viele auf jeder Seite (die letzte hoechstens eine weniger). */
const jeSeite = (platz: Platz): number => Math.ceil(artikelVon(platz).length / seitenZahl(platz));
/** Der Platz, dessen Farbe ein Fellmuster annimmt (TECHNIK "fellfarbe"). */
const FELLFARBE = (Object.keys(TECHNIK) as Platz[]).find((p) => TECHNIK[p] === "fellfarbe");

export class SzeneFanshop extends Phaser.Scene {
  /** Fuer werkzeug/fanshop-laden-pruefen.mjs lesbar. */
  reiter = BEREICHE[0]!.id;
  /** Der offene Unterreiter: ein Platz des Bereichs. */
  unter: Platz = BEREICHE[0]!.plaetze[0]!.platz;
  /** Welche Seite der Karten, wenn ein Platz mehr hat als PRO_SEITE. */
  seite = 0;
  gewaehlt: Artikel | null = null;
  /** Was zur Probe dran ist, je Platz - nie gespeichert, faellt beim Verlassen ab. */
  anprobe: Probe = {};
  knoepfe: Knopf[] = [];
  wahl = 0;
  /** Die Textur, aus der die Vorschau gerade zeichnet. */
  vorschauTextur = "wolf";
  /** Was im offenen Unterreiter beim Oeffnen neu war - bleibt markiert, solange er offen ist. */
  private neuBeimOeffnen = new Set<string>();
  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  /** Was am Hintergrund stillsteht, als Bild (hintergrund-backen.ts). */
  private kulisseBild!: GebackenerHintergrund;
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
  /** Der Wolf zur Probe, in Scheiben gebaut (spiel/look-probe.ts). */
  private probe!: LookProbe;
  /**
   * DIE SEITEN, je einmal gebaut. Ein Reiterwechsel zeigt die fertige Seite,
   * statt alles neu zu bauen: Jeder Text ist eine eigene kleine Leinwand, und
   * auf dem Tablet war das Neuzeichnen aller Texte bei jedem Antippen deutlich
   * zu spueren (ADR 0085).
   */
  private seiten = new Map<string, Seite>();
  /** Die Knoepfe ausserhalb der Seiten: Reiter, Zurueck, der grosse Knopf. */
  private festeKnoepfe: Knopf[] = [];
  /** Wohin `neu` und `anmelden` gerade bauen: die feste Ebene oder eine Seite. */
  private ziel: { behaelter: Phaser.GameObjects.Container; knoepfe: Knopf[] } | null = null;
  private reiterTeile = new Map<string, { rahmen: Phaser.GameObjects.Rectangle; kreis: Phaser.GameObjects.Arc;
                                          wort: Phaser.GameObjects.Text; punkt: Phaser.GameObjects.Arc; plaetze: Platz[] }>();
  private angebotTeile: { rahmen: Phaser.GameObjects.Rectangle; text: Phaser.GameObjects.Text;
                          medaille: Phaser.GameObjects.Graphics; x: number } | null = null;
  private kontostand: Phaser.GameObjects.Text | null = null;
  private tastenZeile: Phaser.GameObjects.Text | null = null;
  /** Ein Tipp wartet darauf, dass sein Bild gezeichnet ist (waehlen, nachTipp). */
  private nachTippOffen = false;
  /** Gamepad wie in szene-bestenliste.ts: gehaltene Knoepfe aus dem Menue nicht gleich werten. */
  private pad = { richtung: null as Richtung | null, seit: 0, a: true, b: true };

  constructor() { super("fanshop"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "fanshop");
    wolfLaden(this);
    hintergrundLaden(this, "spetzerfehn");
    // Alles, was der Katalog zeigen kann: Jeder Artikel laesst sich anprobieren.
    const looks = KATALOG.map((a) => anprobieren(fanshopStand(), KATALOG, a));
    lookLaden(this, looks);
    // Dazu die kleinen Karten des Menue-Wolfs (zusammen gut 30 KB): Zurueck im Menue steht der neue Look gleich (ADR 0100).
    lookLaden(this, looks, "wolf-titel");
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
    // Alles bis hierher ist Hintergrund, und die Kamera steht still: Was sich nicht bewegt, wird
    // einmal gezeichnet statt in jedem Bild (ADR 0085, Nachtrag). Wolken und Fluegel bleiben lebendig.
    const { wolken, fluegel } = this.landschaft.bewegt;
    this.kulisseBild = new GebackenerHintergrund(this, this.children.list.filter(istHintergrundTeil), [...wolken, ...fluegel]);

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
    this.anprobe = {};
    this.nachTippOffen = false;
    this.pad = { richtung: null, seit: 0, a: true, b: true };
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    this.events.once("shutdown", () => {
      this.nachTippOffen = false;
      this.probe.aufgeben();
      lookTexturenAufraeumen(this, []);
    });
    this.rahmenBauen();
    this.oeffnen(this.reiter);
  }

  /**
   * Je Bild hoechstens BAU_MS Arbeit nebenher: zuerst die bestellte Probe
   * des Wolfs, sonst die anderen Seiten (eine Karte nach der anderen), sonst
   * der Vorrat der Probe.
   */
  update(zeit: number): void {
    this.landschaft.stellen(zeit / 1000);
    this.kulisseBild.stellen();
    this.gamepad(zeit);
    // Im Bild eines Tipps keine Arbeit nebenher: Es gehoert der Markierung.
    if (this.nachTippOffen) return;
    const frist = performance.now() + BAU_MS;
    if (!this.probe.beschaeftigt) this.vorbauen(frist);
    this.probe.arbeiten(frist);
  }

  // --- ABLAUF ----------------------------------------------------------------

  private get bereich(): Bereich { return BEREICHE.find((b) => b.id === this.reiter) ?? BEREICHE[0]!; }

  /** Ein grosser Reiter geht auf, mit seinem ersten Unterreiter. */
  private oeffnen(id: string, auf?: string): void {
    this.reiter = id;
    this.unterOeffnen(this.bereich.plaetze[0]!.platz, auf ?? `reiter-${id}`);
  }

  /**
   * Ein Unterreiter geht auf: Was auf diesem Platz neu war, ist jetzt gesehen
   * - bleibt aber markiert, bis er zugeht. Gewaehlt ist, was der Wolf dort
   * gerade zeigt; die Vorschau aendert sich dabei nicht.
   */
  private unterOeffnen(platz: Platz, auf?: string): void {
    const s = fanshopStand(), p = punkte();
    this.unter = platz;
    this.neuBeimOeffnen = new Set(KATALOG.filter((a) => a.platz === platz && istNeu(s, a, p)).map((a) => a.id));
    fanshopMerken(ansehen(s, KATALOG, platz, p));
    this.gewaehlt = getragen(fanshopStand(), KATALOG, platz, this.anprobe) ?? null;
    const artikel = artikelVon(platz);
    this.seite = this.gewaehlt ? Math.floor(Math.max(0, artikel.indexOf(this.gewaehlt)) / jeSeite(platz)) : 0;
    this.zeigen(auf ?? `unter-${platz}`);
    this.vorschau();
  }

  /**
   * Bringt die Anzeige auf den Stand: Reiter, Kontostand, die offene Seite
   * (fertig gebaut, ihre Karten umgestellt), der grosse Knopf.
   * `auf` ist der Knopf, auf dem die Wahl steht.
   */
  private zeigen(auf?: string): void {
    this.gedrueckt.clear();
    const p = punkte();
    this.kontostand?.setText(`${p} ${p === 1 ? "Punkt" : "Punkte"}`);
    this.reiterStellen();
    this.seite = Math.min(this.seite, seitenZahl(this.unter) - 1);
    const seite = this.seiteHolen(this.unter, this.seite);
    for (const sz of this.seiten.values()) {
      const an = sz === seite;
      sz.behaelter.setVisible(an);
      // Eine verborgene Seite darf keinen Finger fangen.
      for (const k of sz.knoepfe) { if (an) k.rahmen.setInteractive(); else k.rahmen.disableInteractive(); }
    }
    this.seiteStellen(seite);
    this.knoepfe = [...this.festeKnoepfe, ...seite.knoepfe];
    this.angebotStellen();
    this.tastenZeile?.setVisible(tastenHinweise());
    const i = this.knoepfe.findIndex((k) => k.name === auf);
    this.fokus(i >= 0 ? i : 0, false);
  }

  /** Die Seite, fertig gebaut. */
  private seiteHolen(platz: Platz, nr: number): Seite {
    const seite = this.seiten.get(seitenName(platz, nr)) ?? this.seiteAnlegen(platz, nr);
    while (seite.offen.length) this.schritt(seite);
    return seite;
  }

  /** Eine leere, verborgene Seite mit dem Plan ihrer Unterreiter und Karten. */
  private seiteAnlegen(platz: Platz, nr: number): Seite {
    const seite: Seite = {
      behaelter: this.add.container(0, 0).setVisible(false), knoepfe: [], karten: new Map(), unterPunkte: new Map(), offen: [],
    };
    this.ebene.add(seite.behaelter);
    this.seiten.set(seitenName(platz, nr), seite);
    const bereich = BEREICHE.find((b) => b.plaetze.some((u) => u.platz === platz)) ?? BEREICHE[0]!;
    // Unterreiter nur, wo ein Bereich mehr als einen Platz hat.
    const unter = bereich.plaetze;
    if (unter.length > 1) {
      const ub = Math.min(UNTER.breite, (TAFEL.breite - 24 - (unter.length - 1) * UNTER.luft) / unter.length);
      for (const [i, u] of unter.entries()) {
        const x = TAFEL.x - ((unter.length - 1) / 2 - i) * (ub + UNTER.luft);
        seite.offen.push(() => this.unterKnopf(seite, u.platz, u.name, u.bild, x, UNTER.y, ub, u.platz === platz));
      }
    }
    // Die Karten des Platzes, zwei Reihen zu vier; wird geblaettert, enger und mit Pfeilen daneben.
    const oben = unter.length > 1 ? UNTER.y + UNTER.hoehe / 2 + 8 : REITER_Y + 58;
    const kh = Math.min(KARTEN.hoechstens, (KARTEN.unten - oben - KARTEN.luft) / 2);
    const reihenY = [oben + kh / 2, oben + kh * 1.5 + KARTEN.luft];
    const alle = artikelVon(platz);
    const je = jeSeite(platz), seiten = seitenZahl(platz);
    const spalten = seiten > 1 ? SPALTEN_ENG : SPALTEN, kb = seiten > 1 ? KARTEN.eng : KARTEN.breite;
    for (const [i, a] of alle.slice(nr * je, (nr + 1) * je).entries())
      seite.offen.push(() => seite.karten.set(a.id, this.artikelKarte(a, spalten[i % 4]!, reihenY[Math.floor(i / 4)]!, kh, kb)));
    if (seiten > 1) {
      const mitte = (reihenY[0]! + reihenY[1]!) / 2;
      seite.offen.push(() => this.blaetterPfeil(-1, PFEIL.x[0]!, mitte, nr, seiten));
      seite.offen.push(() => this.blaetterPfeil(1, PFEIL.x[1]!, mitte, nr, seiten));
    }
    return seite;
  }

  /** Ein Bauschritt an einer Seite: eine Karte oder ein Unterreiter. */
  private schritt(seite: Seite): void {
    const vorher = seite.knoepfe.length;
    this.ziel = seite;
    seite.offen.shift()!();
    this.ziel = null;
    // Eine verborgene Seite darf keinen Finger fangen.
    if (!seite.behaelter.visible) for (const k of seite.knoepfe.slice(vorher)) k.rahmen.disableInteractive();
  }

  /**
   * IM HINTERGRUND die anderen Seiten bauen, einen Schritt nach dem anderen,
   * bis `frist`: Dann zeigt ein Reiterwechsel nur noch eine fertige Seite.
   */
  private vorbauen(frist: number): void {
    for (const b of BEREICHE) for (const { platz } of b.plaetze) for (let nr = 0; nr < seitenZahl(platz); nr++) {
      const seite = this.seiten.get(seitenName(platz, nr)) ?? this.seiteAnlegen(platz, nr);
      while (seite.offen.length) {
        if (performance.now() >= frist) return;
        this.schritt(seite);
      }
    }
  }

  /**
   * Stellt die Karten einer fertigen Seite auf den Stand. Nur was sich an einer
   * Karte geaendert hat, wird neu gezeichnet - ein Tipp aendert meist zwei.
   */
  private seiteStellen(seite: Seite): void {
    const s = fanshopStand(), p = punkte();
    for (const k of seite.karten.values()) this.karteStellen(k, s, p);
    for (const [platz, punkt] of seite.unterPunkte) punkt.setVisible(this.hatNeues([platz]));
  }

  /**
   * ANTIPPEN: Der Artikel kommt auf seinen Platz - zur Probe, und wenn er
   * einem gehoert, gleich richtig angelegt. Die anderen Plaetze bleiben.
   *
   * IM BILD DES TIPPS NUR RAHMEN UND GROSSER KNOPF (ADR 0085): Das Kind soll
   * zuerst sehen, dass sein Tipp angekommen ist. Was sonst noch folgt - die
   * anderen Karten (zur Probe, getragen, Musterkarten in der Fellfarbe) und der
   * Auftrag fuer die Vorschau -, kommt erst, nachdem dieses Bild gezeichnet ist
   * (nachTipp). Der Stand selbst (Probe, Anlegen) ist sofort richtig: Er ist
   * nur Rechnung, und der grosse Knopf haengt daran.
   */
  private waehlen(a: Artikel): void {
    const s = fanshopStand();
    if (this.gewaehlt?.id === a.id && getragen(s, KATALOG, a.platz, this.anprobe)?.id === a.id) return;
    const vorher = this.gewaehlt;
    this.gewaehlt = a;
    this.anprobe = probieren(this.anprobe, a);
    if (besitzt(s, a)) fanshopMerken(anlegen(s, a, Date.now()));
    const seite = this.seiten.get(seitenName(this.unter, this.seite));
    if (vorher && vorher.id !== a.id) this.rahmenSetzen(seite?.karten.get(vorher.id), false);
    this.rahmenSetzen(seite?.karten.get(a.id), true);
    this.angebotStellen();
    if (this.nachTippOffen) return;
    this.nachTippOffen = true;
    this.game.events.once(Phaser.Core.Events.POST_RENDER, () => this.nachTipp());
  }

  /** Nur der rote Rand der Wahl; den Rest der Karte stellt karteStellen im naechsten Bild. */
  private rahmenSetzen(k: Karte | undefined, an: boolean): void {
    k?.rahmen.setStrokeStyle(an ? 5 : 3, an ? ROT : SCHWARZ);
  }

  /** Was nach dem Bild des Tipps folgt: die Karten auf den Stand, dann der Auftrag fuer die Vorschau. */
  private nachTipp(): void {
    if (!this.nachTippOffen) return;
    this.nachTippOffen = false;
    const seite = this.seiten.get(seitenName(this.unter, this.seite));
    if (seite) this.seiteStellen(seite);
    // Das Bild mit der Markierung ist schon gezeichnet: Der Bau darf gleich beginnen.
    this.vorschau(false, true);
  }

  /** Was der grosse Knopf tut. Jubelt der Wolf, hat sich etwas geaendert. */
  private handeln(): void {
    const a = this.gewaehlt;
    if (!a) return;
    const s = fanshopStand(), p = punkte(), jetzt = Date.now();
    const was = angebot(s, KATALOG, a, p);
    if (was.art === "kaufen") { const k = kaufen(s, a, p, jetzt); if (k.ok) fanshopMerken(k.stand); }
    else if (was.art === "anziehen") fanshopMerken(anlegen(s, a, jetzt));
    else if (was.art === "ausziehen") {
      fanshopMerken(ablegen(s, a.platz, jetzt));
      const leer = KATALOG.find((x) => x.platz === a.platz && x.grund);
      if (leer) this.anprobe = probieren(this.anprobe, leer);
    } else { this.wackeln(); return; }
    // Gekauft oder angezogen: Auch die Probe zeigt jetzt dieses Teil, als juengstes.
    if (was.art !== "ausziehen") this.anprobe = probieren(this.anprobe, a);
    this.zeigen(this.knoepfe[this.wahl]?.name);
    this.vorschau(true);
  }

  private wackeln(): void {
    this.tweens.add({ targets: this.wolf, x: { from: 244, to: 256 }, duration: 60, yoyo: true, repeat: 2,
                      onComplete: () => this.wolf.setX(250) });
  }

  // --- VORSCHAU ----------------------------------------------------------------

  /**
   * Der Wolf links traegt, was er traegt und was zur Probe dran ist. Ist der
   * Look schon gebaut (oder ist es der ausgelieferte), laeuft er sofort. Sonst
   * baut look-probe.ts ihn in Scheiben: Zuerst steht der Wolf als Standbild im
   * neuen Look an der Stelle, an der er gerade war, dann laeuft er von dort
   * weiter. Wer schnell durch die Artikel geht, bricht den unfertigen Bau ab.
   */
  private vorschau(jubeln = false, sofort = false): void {
    // Wer selbst die Vorschau bestellt, macht einen wartenden Tipp ueberfluessig.
    this.nachTippOffen = false;
    const l = look(fanshopStand(), KATALOG, this.anprobe);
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
    }, sofort);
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
    // Die grossen Reiter teilen sich die Breite der Tafel - vier wie bisher, mehr werden schmaler.
    const nR = BEREICHE.length, rb = Math.min(170, (TAFEL.breite - 24 - (nR - 1) * 14) / nR);
    for (const [i, b] of BEREICHE.entries())
      this.reiterKnopf(b, TAFEL.x - ((nR - 1) / 2 - i) * (rb + 14), REITER_Y, rb);
    this.zurueckKnopf(600, KNOPF_Y);
    this.angebotKnopf(1020, KNOPF_Y);
    // Die Tastenzeile nur, wenn mit der Tastatur gespielt wird (spiel/eingabeart.ts).
    this.tastenZeile = this.schrift(W.BILD.breite / 2, 690, "Pfeile: wählen   ·   Enter: antippen   ·   Esc: zurück", 20,
      { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 5);
  }

  /** Gibt es auf diesen Plaetzen etwas Neues - oder war beim Oeffnen etwas neu, das noch zu haben ist? */
  private hatNeues(plaetze: readonly Platz[]): boolean {
    const s = fanshopStand(), p = punkte();
    return KATALOG.some((a) => plaetze.includes(a.platz)
      && (istNeu(s, a, p) || (a.platz === this.unter && this.neuBeimOeffnen.has(a.id) && !besitzt(s, a))));
  }

  private reiterKnopf(b: Bereich, x: number, y: number, breite: number): void {
    const rahmen = this.neu(this.add.rectangle(x, y, breite, 96, WEISS).setRounded(18));
    // Bild links, Wort rechts: So bekommt das Bild die ganze Hoehe des Reiters.
    // Auf dem offenen (rot) steht das Bild auf einem weissen Fleck, sonst verschwaende Rot auf Rot.
    const kreis = this.neu(this.add.circle(x - breite / 2 + 37, y, 34, WEISS));
    this.reiterBild(b, x - breite / 2 + 37, y);
    const wort = this.passend(this.schrift(x + 36, y, b.name, 24, { fett: true }), breite - 80);
    const punkt = this.neuPunkt(x + breite / 2 - 9, y - 40);
    this.reiterTeile.set(b.id, { rahmen, kreis, wort, punkt, plaetze: b.plaetze.map((u) => u.platz) });
    const auf = (): void => { if (b.id !== this.reiter) this.oeffnen(b.id); };
    this.anmelden(`reiter-${b.id}`, rahmen, 18, auf, auf);
  }

  /** Welcher Reiter offen ist und wo etwas neu ist. */
  private reiterStellen(): void {
    for (const [id, t] of this.reiterTeile) {
      const an = id === this.reiter;
      t.rahmen.setFillStyle(an ? ROT : WEISS);
      t.kreis.setVisible(an);
      t.wort.setColor(an ? "#ffffff" : "#18181b");
      t.punkt.setVisible(this.hatNeues(t.plaetze));
    }
  }

  /** Ein Unterreiter: das Kartenbild eines Artikels dieses Platzes und ein Wort. */
  private unterKnopf(seite: Seite, platz: Platz, name: string, bild: string, x: number, y: number, breite: number, an: boolean): void {
    const rahmen = this.neu(this.add.rectangle(x, y, breite, UNTER.hoehe, an ? ROT : WEISS).setRounded(UNTER.hoehe / 2));
    if (an) this.neu(this.add.circle(x - breite / 2 + 40, y, 30, WEISS));
    const a = KATALOG.find((k) => k.id === bild);
    if (a) this.artikelBild(a, x - breite / 2 + 40, y, 56, 52);
    this.passend(this.schrift(x + 28, y, name, 24, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), breite - 96);
    seite.unterPunkte.set(platz, this.neuPunkt(x + breite / 2 - 12, y - UNTER.hoehe / 2 + 4).setVisible(false));
    const auf = (): void => { if (platz !== this.unter) this.unterOeffnen(platz); };
    this.anmelden(`unter-${platz}`, rahmen, UNTER.hoehe / 2, auf, auf);
  }

  /**
   * Eine Karte, gebaut im Ausgangszustand; wie sie steht (getragen, gehoert
   * dir, Preis, zur Probe, gewaehlt, neu), stellt karteStellen.
   */
  private artikelKarte(a: Artikel, x: number, y: number, h: number, breite: number = KARTEN.breite): Karte {
    const rahmen = this.neu(this.add.rectangle(x, y, breite, h, WEISS).setRounded(18).setStrokeStyle(3, SCHWARZ));
    // Name und Preis haben feste Plaetze am unteren Rand; das Bild bekommt, was darueber frei ist.
    const bildH = h - 78, bildMass = { b: Math.min(140, breite - 18), h: Math.min(98, bildH - 8) };
    const bild = this.artikelBild(a, x, y - h / 2 + 6 + bildH / 2, bildMass.b, bildMass.h);
    this.passend(this.schrift(x, y + h / 2 - 52, a.name, 24, { fett: true }), breite - 16);
    const preis = this.schrift(x, y + h / 2 - 22, `${a.preis} Punkte`, 20);
    // Am Preis dieselbe Medaille wie am Kontostand: Was hier steht, sind dieselben Punkte.
    const medaille = a.grund ? null : this.punkteMedaille(x + 12 - preis.width / 2 - 15, y + h / 2 - 22, 30).setVisible(false);
    // Haken und Schild an den oberen Ecken. Auf der engen Karte ist das Schild kleiner:
    // Es laege sonst ueber der Muetze, die oben links aus dem Bild ragt.
    const eng = breite < KARTEN.breite;
    const haken = this.haken(x + breite / 2 - 23, y - h / 2 + 22).setVisible(false);
    const schild = this.neuSchild(x - breite / 2 + (eng ? 31 : 37), y - h / 2 + (eng ? 16 : 18), eng);
    for (const o of schild) (o as Phaser.GameObjects.Rectangle).setVisible(false);
    // Antippen legt an (oder probiert an); gekauft wird mit dem grossen Knopf -
    // ein Kind soll nicht aus Versehen einkaufen, waehrend es sich umsieht.
    this.anmelden(`artikel-${a.id}`, rahmen, 18, () => this.waehlen(a));
    return { a, x, rahmen, bild, bildMass, preis, medaille, haken, schild, zustand: "" };
  }

  /**
   * Hell rot hinterlegt ist, was der Wolf gerade zeigt, ohne dass es einem
   * gehoert (zur Probe); der rote Rand ist die letzte Wahl. Ein Fellmuster
   * zeigt sich in der Fellfarbe, die der Wolf gerade hat.
   */
  private karteStellen(k: Karte, s: ReturnType<typeof fanshopStand>, p: number): void {
    const a = k.a;
    const traegt = getragen(s, KATALOG, a.platz)?.id === a.id;
    const hat = besitzt(s, a);
    const probe = !hat && getragen(s, KATALOG, a.platz, this.anprobe)?.id === a.id;
    const gew = this.gewaehlt?.id === a.id;
    const neu = this.neuBeimOeffnen.has(a.id) && !hat;
    const leisten = a.preis <= p;
    const bildName = this.kartenBildName(a, s);
    const zustand = [traegt, hat, probe, gew, neu, leisten].map(Number).join("") + bildName;
    if (zustand === k.zustand) return;
    k.zustand = zustand;
    k.rahmen.setFillStyle(probe ? 0xffe6e3 : WEISS).setStrokeStyle(gew ? 5 : 3, gew ? ROT : SCHWARZ);
    const [text, farbe] = traegt ? ["Trägst du", "#2e8b3d"]
      : hat ? ["Gehört dir", "#18181b"]
      : [`${a.preis} Punkte`, leisten ? "#18181b" : "#8a9099"];
    k.preis.setText(text).setColor(farbe).setFontStyle(traegt ? "bold" : "normal").setX(!traegt && !hat ? k.x + 12 : k.x);
    k.medaille?.setVisible(!traegt && !hat).setAlpha(leisten ? 1 : 0.5);
    k.haken.setVisible(traegt);
    for (const o of k.schild) (o as Phaser.GameObjects.Rectangle).setVisible(neu);
    if (k.bild && k.bild.frame.name !== bildName) this.einpassen(k.bild.setFrame(bildName), k.bildMass.b, k.bildMass.h);
  }

  /**
   * Welches Bild die Karte zeigt: Ein Fellmuster ist eine Maske mit dem Ton der
   * Fellfarbe (ADR 0081), also zeigt seine Karte es in der Farbe, die der Wolf
   * gerade hat - getragen oder zur Probe. Das Blatt hat dafuer je Muster ein
   * Bild je Fellfarbe; fehlt eins, bleibt es beim Bild auf grauem Fell.
   */
  private kartenBildName(a: Artikel, s: ReturnType<typeof fanshopStand>): string {
    if (TECHNIK[a.platz] !== "fellmuster" || !FELLFARBE) return a.id;
    const fell = getragen(s, KATALOG, FELLFARBE, this.anprobe);
    const name = fell && !fell.grund ? `${a.id}@${fell.id}` : a.id;
    return this.textures.exists(BILDER) && this.textures.get(BILDER).has(name) ? name : a.id;
  }

  /**
   * Ein Pfeil zum Blaettern neben den Karten (`richtung` -1 zurueck, 1 weiter),
   * darunter die Seite. Beide gehen rundherum: Hinter der letzten Seite kommt
   * die erste.
   */
  private blaetterPfeil(richtung: -1 | 1, x: number, y: number, nr: number, seiten: number): void {
    const name = richtung > 0 ? "seite-weiter" : "seite-zurueck";
    const rahmen = this.neu(this.add.rectangle(x, y, PFEIL.breite, PFEIL.hoehe, WEISS).setRounded(PFEIL.breite / 2));
    const g = this.neu(this.add.graphics());
    const s = richtung, my = y - 16;
    g.fillStyle(ROT).fillCircle(x, my, 22).fillStyle(WEISS)
      .fillTriangle(x - 7 * s, my - 12, x - 7 * s, my + 12, x + 11 * s, my);
    this.schrift(x, y + 34, `${nr + 1}/${seiten}`, 18, { fett: true });
    this.anmelden(name, rahmen, PFEIL.breite / 2, () => { this.seite = (nr + richtung + seiten) % seiten; this.zeigen(name); });
  }

  /** Der grosse Knopf: einmal gebaut, beschriftet in angebotStellen. */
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
    // `knoepfe` erst beim Ereignis nachsehen: Die Liste wechselt mit der Seite.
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

  /**
   * Wohin der Rahmen in `richtung` geht. Von einem grossen Reiter "runter"
   * immer auf den offenen Unterreiter: Die Unterreiter stehen mittig unter der
   * Tafel, und vom Reiter am Rand laege sonst eine Karte naeher in der Richtung.
   */
  private wohin(richtung: Richtung): number {
    if (richtung === "runter" && this.knoepfe[this.wahl]?.name.startsWith("reiter-")) {
      const i = this.knoepfe.findIndex((k) => k.name === `unter-${this.unter}`);
      if (i >= 0) return i;
    }
    return naechster(this.knoepfe, this.wahl, richtung);
  }

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const richtung: Richtung | null =
      k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (richtung) { this.fokus(this.wohin(richtung), true); return; }
    if (k === "Escape") { this.zurueck(); return; }
    // Enter ist ein Antippen - auf einer Karte also anlegen oder anprobieren, nie kaufen.
    if ((k === "Enter" || k === " ") && !ev.repeat) this.knoepfe[this.wahl]?.tun();
  }

  /** Standardbelegung wie in szene-bestenliste.ts: Steuerkreuz 12-15, linker Stick, A = 0, B = 1. Halten wiederholt nach 400 ms alle 180 ms. */
  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number): boolean => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(this.wohin(r), true); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(this.wohin(r), true); }
    const a = knopf(0), b = knopf(1);
    if (a && !this.pad.a) this.knoepfe[this.wahl]?.tun();
    if (b && !this.pad.b) { this.pad.b = b; this.zurueck(); return; }
    this.pad.a = a; this.pad.b = b;
  }

  private zurueck(): void { this.scene.start("menue", { auf: "fanshop" }); }

  // --- BILDER ------------------------------------------------------------------

  /** Das Bild auf dem Reiter (der weisse Fleck darunter kommt aus reiterKnopf). */
  private reiterBild(b: Bereich, x: number, y: number): void {
    const a = KATALOG.find((k) => k.id === b.bild);
    if (a) this.artikelBild(a, x, y, 62, 62);
  }

  /**
   * Das Bild auf der Karte: das Stueck Wolf, das der Artikel aendert, aus dem
   * Rig gezeichnet - Schuh, Kopf mit Muetze, Kopf im neuen Fell, die Augen
   * aus der Naehe. Nur das Trikot ist hier gezeichnet (siehe
   * werkzeug/fanshop-atlas.mjs). Zurueck kommt das Bild, wenn es eins vom Blatt ist.
   */
  private artikelBild(a: Artikel, x: number, y: number, b = 140, h = 98): Phaser.GameObjects.Image | null {
    const au = a.aussehen;
    const verlauf: Verlauf | null = au.art === "trikot" ? au.verlauf : null;
    // Das Trikot ist gezeichnet; Massstab 1 heisst Kartengroesse (98 hoch), kleiner auf Reitern.
    if (a.platz === "trikot") {
      const farbe = (f: string): number => Number.parseInt(f.slice(1), 16);
      // Die Streifen wie am Wolf: weiss, oder in der Akzentfarbe (ein weisses Trikot hat rote).
      this.trikot(x, y + (h < 98 ? 2 : 0), Math.min(1, h / 98), farbe((verlauf ?? VORLAGE.trikot).mittel),
                  verlauf?.akzent ? farbe(verlauf.akzent) : WEISS);
      return null;
    }
    // Der Schuh endet oben im angeschnittenen Bein: etwas kleiner und tiefer, damit es nicht an die Kartenkante stoesst.
    if (a.platz === "schuhe") return this.bild(a.id, x, y + 6 * h / 98, b * 132 / 140, h * 82 / 98);
    // Die Augen aus der Naehe, im Oval: so breit wie die Karte es erlaubt.
    if (a.platz === "augen") return this.bild(a.id, x, y, b * 146 / 140, h * 94 / 98);
    return this.bild(a.id, x, y, b, h);
  }

  /** Ein Bild vom Blatt der Ladenbilder, eingepasst. Fehlt es, bleibt die Stelle leer. */
  private bild(name: string, x: number, y: number, b: number, h: number): Phaser.GameObjects.Image | null {
    if (!this.textures.exists(BILDER) || !this.textures.get(BILDER).has(name)) return null;
    return this.einpassen(this.neu(this.add.image(x, y, BILDER, name)), b, h);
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

  private haken(x: number, y: number): Phaser.GameObjects.Graphics {
    const g = this.neu(this.add.graphics());
    g.fillStyle(GRUEN).fillCircle(x, y, 18).lineStyle(5, WEISS).beginPath()
      .moveTo(x - 9, y).lineTo(x - 2, y + 7).lineTo(x + 10, y - 7).strokePath();
    return g;
  }

  private neuPunkt(x: number, y: number): Phaser.GameObjects.Arc {
    return this.neu(this.add.circle(x, y, 13, ROT).setStrokeStyle(3, WEISS));
  }

  private neuSchild(x: number, y: number, klein = false): Phaser.GameObjects.GameObject[] {
    const [b, h, g] = klein ? [52, 24, 15] : [64, 28, 18];
    return [this.neu(this.add.rectangle(x, y, b, h, ROT).setRounded(h / 2).setStrokeStyle(2, WEISS)),
            this.schrift(x, y, "NEU", g, { fett: true, farbe: "#ffffff" })];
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
