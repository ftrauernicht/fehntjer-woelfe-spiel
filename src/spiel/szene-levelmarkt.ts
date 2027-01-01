/**
 * DER MARKT (ADR 0094 Stufe 3, ADR 0099) - Level aus dem Levelmaker teilen, finden, spielen.
 *
 * Seiten:
 *   liste      Reiter "Neu", "Beliebt", "Beste", "Meine", daneben allein / zu zweit; je Seite
 *              acht Karten, mit den Pfeilen blaettern. Unter "Meine" auch "Level einreichen".
 *   level      Ein Level: Name, wer es gebaut hat, Merkmale, Fussbaelle. Spielen, Herz (Favorit),
 *              bewerten (nicht das eigene), melden. Beim eigenen: wie weit es ist, herausnehmen.
 *   melden     Drei feste Gruende, dann ist es gemeldet.
 *   einreichen Die eigenen Entwuerfe: welcher darf (selbst geschafft), welcher noch nicht.
 *   merkmale   Bis zu drei Merkmale antippen, dann einreichen.
 *   fertig     Was beim Einreichen herauskam.
 *   weg        Sicher? Das eigene Level aus dem Markt nehmen.
 *
 * Spielen braucht Online (ADR 0066); ist es aus, sagt die Seite, wer es einschalten kann.
 * Einreichen braucht ausserdem den freigeschalteten Levelmaker und den Schalter der Eltern
 * "Level im Markt teilen" (zuerst an). Favoriten bleiben auch ohne Netz unter "Spielen".
 *
 * Bedienung wie in der Bestenliste: Pfeile oder WASD waehlen einen Knopf, Enter oder Leertaste
 * drueckt ihn, Esc geht zurueck; Maus und Finger tippen; Gamepad mit Steuerkreuz, A und B.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { naechster, type Richtung } from "../logik/menue.js";
import { levelName, MERKMALE, MERKMALE_HOECHSTENS, merkmalErlaubt } from "../logik/levelnamen.js";
import {
  erbauerZeile, MARKT, MARKT_RUHT, MELDEGRUENDE, MELDEGRUND_WORT, REITER, REITER_WORT, schnittAnzeige, statusSatz, type MarktKarte, type Meldegrund,
  type Reiter, type TypFilter,
} from "../logik/levelmarkt.js";
import { GROESSEN_NAMEN, KULISSEN_NAMEN as KULISSEN } from "../logik/levelmaker.js";

/** Die Namen der Kulissen, nach Schluessel aus dem Netz (unbekannt: leer). */
const KULISSEN_NAMEN: Readonly<Record<string, string>> = KULISSEN;
import { durchgespieltPasst, mitPasst, schonEingereicht, type Entwurf, type Miterbauer } from "../logik/entwurf.js";
import { miterbauerName } from "./fern-spiel.js";
import { marktSchonGeschafft } from "../logik/fanshop.js";
import { tastenHinweise } from "./eingabeart.js";
import { aktiv, gespeichert } from "./profil-ablage.js";
import { fanshopStand } from "./fanshop-ablage.js";
import { levelmakerStand } from "./levelmaker-ablage.js";
import { eingereichtMerken, entwuerfe } from "./levelmaker-entwuerfe.js";
import {
  BAUPLAN_LEVEL, bewerten, einreichen, favoriten, favoritenAbgleichen, favoritSetzen, levelHolen, listeHolen, marktAn,
  marktLevelSetzen, melden, teilenErlaubt, zurueckziehen, type Seite as ListenSeite,
} from "./levelmarkt-ablage.js";
import type { MarktDaten } from "./levelmarkt-tuer.js";
import type { Bauplan } from "../logik/bauplan.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { menueLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { mittigHalten, RAND } from "./buehne.js";
import { fussbaelle, herz } from "./markt-bild.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff, GRAU_TEXT = "#3a3f46";
const BODEN_Y = 640;
const RING = { abstand: 6, dicke: 6 };
const TAFEL = { x: 640, y: 392, breite: 1120, hoehe: 400 };
const KARTE = { breite: 258, hoehe: 176, luecke: 16 };
/** Der Filter sagt selbst, was er zeigt: "Alle" allein erklaerte sich nicht (Testrunde 01.01.2027). */
const TYP_WORT: Readonly<Record<TypFilter, string>> = { alle: "Alle Level", allein: "Nur allein", zuzweit: "Nur zu zweit" };

type MarktSeite = "liste" | "level" | "melden" | "einreichen" | "merkmale" | "fertig" | "weg";

interface Knopf {
  name: string; x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle; ring: Phaser.GameObjects.Rectangle; tun: () => void;
}
interface SchriftWahl { farbe?: string; fett?: boolean; ursprung?: [number, number]; breite?: number }

export class SzeneLevelmarkt extends Phaser.Scene {
  /** Fuer Pruefwerkzeuge lesbar. */
  seite: MarktSeite = "liste";
  knoepfe: Knopf[] = [];
  wahl = 0;
  reiter: Reiter = "neu";
  typ: TypFilter = "alle";
  blatt = 0;
  /** "aus" (Online aus) | "laden" | "netz" (keine Verbindung) | "da" */
  zustand: "aus" | "laden" | "netz" | "da" = "laden";
  liste: ListenSeite | null = null;
  /** Das Level, das gerade offen ist, mit Bauplan (vom Dienst oder als Favorit vom Geraet). */
  offen: { karte: MarktKarte; bauplan: Bauplan | null } | null = null;
  /** Eben geschafft: Die Seite des Levels fragt nach Fussbaellen. */
  geschafft = false;
  /** Was das Kind gerade einreicht und was dabei herauskam. */
  entwurf: Entwurf | null = null;
  merkmale: number[] = [];
  meldung = "";

  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  private titel!: Phaser.GameObjects.Text;
  private gedrueckt = new Map<number, Knopf>();
  private anfrageNr = 0;
  private hinweisText: Phaser.GameObjects.Text | null = null;
  private pad = { richtung: null as Richtung | null, seit: 0, a: false, b: false };

  constructor() { super("levelmarkt"); }

  preload(): void { ladeanzeigeAnhaengen(this, "levelmarkt"); menueLaden(this); hintergrundLaden(this, "spetzerfehn"); }

  create(daten: MarktDaten = {}): void {
    this.reiter = daten.reiter ?? this.reiter;
    this.typ = daten.typ ?? this.typ;
    this.blatt = 0;
    this.geschafft = daten.geschafft === true;
    this.gedrueckt.clear();
    this.pad = { richtung: null, seit: 0, a: true, b: true };
    const { zoom, teile } = this.cache.json.get("kulisse-info") as { zoom: number; teile: Record<string, { oberkante: number }> };
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, 1 / zoom);
    this.titel = this.add.text(W.BILD.breite / 2, 52, "Markt", {
      fontFamily: SCHRIFT, fontSize: "50px", fontStyle: "bold", color: "#ffffff", stroke: "#18181b", strokeThickness: 10,
    }).setOrigin(0.5);
    this.ebene = this.add.container(0, 0).setDepth(10);
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    void favoritenAbgleichen();
    if (daten.level) { this.levelOeffnen(daten.level); return; }
    this.zeigen("liste");
    this.laden();
  }

  update(zeit: number): void {
    this.landschaft.stellen(zeit / 1000);
    this.gamepad(zeit);
  }

  // --- DATEN ---------------------------------------------------------------------

  private laden(): void {
    const nr = ++this.anfrageNr;
    if (!marktAn()) { this.zustand = "aus"; this.liste = null; this.zeigen("liste"); return; }
    this.zustand = "laden"; this.liste = null;
    this.zeigen("liste");
    void listeHolen(this.reiter, this.typ, this.blatt).then((l) => {
      if (nr !== this.anfrageNr || !this.sys.isActive()) return;
      this.liste = l; this.zustand = l ? "da" : "netz";
      if (this.seite === "liste") this.zeigen("liste");
    });
  }

  /** Ein Level oeffnen: vom Dienst, sonst (ohne Netz) als Favorit vom Geraet. */
  levelOeffnen(id: string): void {
    const nr = ++this.anfrageNr;
    const lokal = favoriten().find((f) => f.karte.id === id);
    this.offen = lokal ? { karte: lokal.karte, bauplan: lokal.bauplan } : null;
    this.zeigen("level");
    if (!marktAn()) return;
    void levelHolen(id).then((r) => {
      if (nr !== this.anfrageNr || !this.sys.isActive()) return;
      if (r) this.offen = r;
      else if (!this.offen) this.meldung = "Dieses Level ist nicht mehr im Markt.";
      if (this.seite === "level") this.zeigen("level");
    });
  }

  // --- ZEICHNEN ------------------------------------------------------------------

  /** Eine Seite neu; `auf`: der Knopf, der gewaehlt sein soll. */
  zeigen(seite: MarktSeite, auf?: string): void {
    const vorher = auf ?? (seite === this.seite ? this.knoepfe[this.wahl]?.name : undefined);
    this.seite = seite;
    this.ebene.removeAll(true);
    this.knoepfe = []; this.hinweisText = null;
    this.titel.setText(seite === "einreichen" || seite === "merkmale" ? "Level einreichen" : "Markt");
    if (seite === "liste") this.listeSeite();
    else if (seite === "level") this.levelSeite();
    else if (seite === "melden") this.meldenSeite();
    else if (seite === "einreichen") this.einreichenSeite();
    else if (seite === "merkmale") this.merkmaleSeite();
    else if (seite === "fertig") this.fertigSeite();
    else this.wegSeite();
    this.schrift(W.BILD.breite / 2 + 80, 700, "Pfeile: wählen   ·   Enter: los   ·   Esc: zurück", 20, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 5).setVisible(tastenHinweise());
    const i = vorher ? this.knoepfe.findIndex((k) => k.name === vorher) : -1;
    this.fokus(i >= 0 ? i : this.knoepfe.findIndex((k) => k.name !== "zurueck") >= 0 && seite === "liste"
      ? Math.max(0, this.knoepfe.findIndex((k) => k.name.startsWith("karte-") || k.name === `reiter-${this.reiter}`)) : 0);
  }

  private listeSeite(): void {
    // Reiter und Filter - nicht, solange der Markt aus ist: Dort taten sie nichts (Testrunde 01.01.2027).
    if (this.zustand !== "aus") this.reiterUndFilter();
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    this.listeInhalt();
  }

  private reiterUndFilter(): void {
    for (const [i, r] of REITER.entries())
      this.knopf(`reiter-${r}`, 230 + i * 190, 126, 176, 64, REITER_WORT[r], () => { this.reiter = r; this.blatt = 0; this.laden(); }, r === this.reiter);
    this.knopf("typ", 1080, 126, 200, 64, TYP_WORT[this.typ], () => {
      this.typ = this.typ === "alle" ? "allein" : this.typ === "allein" ? "zuzweit" : "alle";
      this.blatt = 0; this.laden();
    });
  }

  private listeInhalt(): void {
    if (this.zustand === "aus") this.ausZeigen();
    else if (this.zustand === "laden") this.schrift(640, TAFEL.y, "Einen Moment …", 30, { farbe: "#5b616a" });
    else if (this.zustand === "netz") this.schrift(640, TAFEL.y, "Gerade keine Verbindung.\nVersuch es gleich noch einmal.", 28, { farbe: GRAU_TEXT });
    else this.kartenZeigen();
    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zurueck());
    this.schrift(z.x, z.y, "‹ Zurück", 28, { fett: true });
    if (this.reiter === "meine" && this.zustand !== "aus") this.knopf("einreichen", 1080, 654, 300, 64, "Level einreichen", () => this.zeigen("einreichen"));
  }

  /** Online ist aus (ADR 0066): wer es einschalten kann. */
  private ausZeigen(): void {
    this.neu(herz(this, 640, TAFEL.y - 110, 70, true));
    this.schrift(640, TAFEL.y - 36, "Der Markt ist noch nicht eingeschaltet.", 34, { fett: true });
    // Die Favoriten nur, wenn es welche gibt: Ein neues Kind hat keine (Testrunde 01.01.2027).
    this.schrift(640, TAFEL.y + 26, !gespeichert() ? "Erst brauchst du einen Namen im Spiel."
      : favoriten().length ? "Dafür muss ein Erwachsener „Online“ einschalten.\nDeine Favoriten spielst du auch so: unter „Level“."
        : "Dafür muss ein Erwachsener „Online“ einschalten.", 24, { farbe: GRAU_TEXT });
    if (gespeichert()) this.knopf("erwachsene", 640, TAFEL.y + 120, 320, 72, "Für Erwachsene", () => this.scene.start("menue", { eltern: "markt" }));
  }

  private kartenZeigen(): void {
    const l = this.liste!;
    if (!l.karten.length) {
      this.schrift(640, TAFEL.y, this.reiter === "meine"
        ? "Hier stehen deine Level, wenn du welche einreichst.\nBau eins im Levelmaker und schaff es selbst!"
        : "Hier ist noch nichts.\nBau ein Level und zeig es allen!", 28, { farbe: GRAU_TEXT });
      return;
    }
    const spalten = 4, x0 = TAFEL.x - (spalten * KARTE.breite + (spalten - 1) * KARTE.luecke) / 2 + KARTE.breite / 2;
    for (const [i, k] of l.karten.entries()) {
      const x = x0 + (i % spalten) * (KARTE.breite + KARTE.luecke), y = TAFEL.y - 96 + Math.floor(i / spalten) * (KARTE.hoehe + KARTE.luecke);
      this.karteZeigen(k, x, y);
    }
    if (this.blatt > 0) this.knopf("blatt-zurueck", 46, TAFEL.y, 60, 120, "◀", () => { this.blatt--; this.laden(); });
    if (l.mehr && this.blatt < MARKT.seitenHoechstens - 1) this.knopf("blatt-vor", 1234, TAFEL.y, 60, 120, "▶", () => { this.blatt++; this.laden(); });
  }

  private karteZeigen(k: MarktKarte, x: number, y: number): void {
    const { breite: b, hoehe: h } = KARTE;
    this.knopf(`karte-${k.id}`, x, y, b, h, "", () => this.levelOeffnen(k.id));
    const name = this.schrift(x, y - h / 2 + 30, levelName(k.name[0], k.name[1]), 23, { fett: true });
    for (let g = 22; name.width > b - 56 && g >= 15; g--) name.setFontSize(g);
    if (k.favorit) this.neu(herz(this, x + b / 2 - 24, y - h / 2 + 26, 24, true));
    this.schrift(x, y - h / 2 + 60, `${k.typ === "zuzweit" ? "Zu zweit · " : ""}${KULISSEN_NAMEN[k.kulisse] ?? ""}`, 17, { farbe: GRAU_TEXT });
    const erbauer = this.schrift(x, y - h / 2 + 86, erbauerZeile(k), 16, { farbe: GRAU_TEXT });
    for (let g = 15; erbauer.width > b - 20 && g >= 12; g--) erbauer.setFontSize(g);
    for (const ball of fussbaelle(this, x - 22, y + h / 2 - 44, 22, schnittAnzeige(k.summe, k.stimmen), 26)) this.neu(ball);
    this.schrift(x + 66, y + h / 2 - 44, k.stimmen ? `(${k.stimmen})` : "", 16, { farbe: GRAU_TEXT, ursprung: [0, 0.5] });
    const unten = k.eigen && k.status ? statusSatz(k.status, k.grund) : marktSchonGeschafft(fanshopStand(), k.id) ? "geschafft" : "";
    if (unten) this.schrift(x, y + h / 2 - 16, unten, 15, { fett: true, farbe: k.status === "abgelehnt" ? "#bf0b02" : GRAU_TEXT, breite: b - 16 });
  }

  /** EIN LEVEL: alles, was man darueber wissen muss, und was man damit tun kann. */
  private levelSeite(): void {
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y - 20, TAFEL.breite, TAFEL.hoehe + 40, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zeigen("liste", `karte-${this.offen?.karte.id ?? ""}`));
    this.schrift(z.x, z.y, "‹ Zurück", 28, { fett: true });
    const o = this.offen;
    if (!o) {
      this.schrift(640, TAFEL.y, this.meldung || (marktAn() ? "Einen Moment …" : "Ohne „Online“ gibt es nur deine Favoriten."), 28, { farbe: GRAU_TEXT });
      return;
    }
    const k = o.karte, eigen = k.eigen === true;
    // Der Name steht oben, wo sonst „Markt“ steht: In der Tafel ist kein Platz fuer eine zweite Ueberschrift.
    this.titel.setText(levelName(k.name[0], k.name[1]));
    const von = erbauerZeile(k);
    this.schrift(640, 192, `${von[0]!.toUpperCase()}${von.slice(1)}  ·  ${k.typ === "zuzweit" ? "Zu zweit" : "Allein"}  ·  `
      + `${KULISSEN_NAMEN[k.kulisse] ?? ""}, ${GROESSEN_NAMEN[k.groesse as 250 | 350 | 450] ?? ""}`, 22, { farbe: GRAU_TEXT });
    // Merkmale als kleine Schilder.
    const merk = k.merkmale.filter(merkmalErlaubt);
    for (const [i, m] of merk.entries()) {
      const x = 640 + (i - (merk.length - 1) / 2) * 230;
      this.neu(this.add.rectangle(x, 240, 214, 40, 0xfde8e7).setRounded(20).setStrokeStyle(2, SCHWARZ));
      this.schrift(x, 240, MERKMALE[m]!, 19, { fett: true });
    }
    // Die Fussbaelle aller, daneben wie viele.
    const schnitt = schnittAnzeige(k.summe, k.stimmen);
    for (const b of fussbaelle(this, 560, 300, 34, schnitt)) this.neu(b);
    this.schrift(680, 300, k.stimmen ? `${k.stimmen} ${k.stimmen === 1 ? "Stimme" : "Stimmen"}` : "Noch keine Stimme", 22,
      { farbe: GRAU_TEXT, ursprung: [0, 0.5] });

    this.knopf("spielen", 640, 380, 300, 84, "Spielen", () => this.spielen(), true).rahmen.setAlpha(o.bauplan ? 1 : 0.5);
    if (eigen) {
      this.schrift(640, 460, k.status ? statusSatz(k.status, k.grund) : "", 26, { fett: true, farbe: k.status === "abgelehnt" ? "#bf0b02" : "#18181b" });
      if (marktAn()) this.knopf("herausnehmen", 1080, 654, 300, 64, "Aus dem Markt", () => this.zeigen("weg"));
    } else {
      const fav = k.favorit === true || favoriten().some((f) => f.karte.id === k.id);
      const h = this.knopf("favorit", 340, 380, 200, 84, "", () => void this.favoritUmschalten(!fav));
      this.neu(herz(this, h.x - 52, h.y, 34, fav));
      this.schrift(h.x + 22, h.y, fav ? "Favorit" : "Merken", 26, { fett: true });
      if (marktAn()) this.knopf("melden", 940, 380, 200, 84, "Melden", () => this.zeigen("melden"));
      // Bewerten: fuenf Baelle zum Antippen. Die eigene Stimme ist gefuellt; aendern geht jederzeit.
      if (marktAn() && gespeichert()) {
        this.schrift(640, 466, this.geschafft && !k.meineStimme ? "Wie hat es dir gefallen? Gib Fußbälle!" : "Deine Fußbälle:", 24,
          { fett: true });
        const meine = k.meineStimme ?? 0;
        for (let n = 1; n <= 5; n++) {
          const x = 640 + (n - 3) * 84, kn = this.knopf(`ball-${n}`, x, 530, 72, 72, "", () => void this.stimmeGeben(n));
          const b = this.neu(this.add.image(kn.x, kn.y, "kulisse", "ball"));
          b.setScale(48 / Math.max(b.width, b.height));
          if (n > meine) b.setTintMode(Phaser.TintModes.FILL).setTint(0xb7bdc4);
        }
      }
    }
    this.hinweisText = this.schrift(640, 604, this.meldung, 22, { fett: true, farbe: "#bf0b02" });
    this.meldung = "";
  }

  private meldenSeite(): void {
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, 900, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    this.schrift(640, 236, "Was stimmt mit dem Level nicht?", 36, { fett: true });
    for (const [i, g] of MELDEGRUENDE.entries())
      this.knopf(`grund-${g}`, 640, 320 + i * 86, 460, 72, MELDEGRUND_WORT[g], () => void this.meldenSenden(g));
    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zeigen("level"));
    this.schrift(z.x, z.y, "‹ Doch nicht", 26, { fett: true });
  }

  /** EINREICHEN: die eigenen Entwuerfe, und bei jedem, ob er darf. */
  private einreichenSeite(): void {
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zeigen("liste", "einreichen"));
    this.schrift(z.x, z.y, "‹ Zurück", 28, { fett: true });
    const grund = !gespeichert() ? "Erst brauchst du einen Namen im Spiel."
      : !teilenErlaubt() ? "Deine Eltern haben das Teilen ausgeschaltet.\nLevel aus dem Markt spielen geht trotzdem."
      : !levelmakerStand().frei ? "Erst schaffst du jedes Level einmal.\nDann baust du eigene und zeigst sie hier."
      : null;
    if (grund) { this.schrift(640, TAFEL.y, grund, 28, { farbe: GRAU_TEXT }); return; }
    const liste = entwuerfe().flatMap((e) => (e.gelesen.ok ? [e.gelesen.entwurf] : []));
    if (!liste.length) { this.schrift(640, TAFEL.y, "Du hast noch kein Level gebaut.\nIm Levelmaker geht es los!", 28, { farbe: GRAU_TEXT }); return; }
    this.schrift(640, 214, "Welches Level willst du zeigen? Es muss von dir geschafft sein.", 24, { fett: true });
    const spalten = 4, x0 = TAFEL.x - (spalten * KARTE.breite + (spalten - 1) * KARTE.luecke) / 2 + KARTE.breite / 2;
    for (const [i, e] of liste.slice(0, 8).entries()) {
      const x = x0 + (i % spalten) * (KARTE.breite + KARTE.luecke), y = TAFEL.y - 70 + Math.floor(i / spalten) * (KARTE.hoehe - 30 + KARTE.luecke);
      const n = e.bauplan.kopf.name, kopf = e.bauplan.kopf;
      const darf = durchgespieltPasst(e) && !schonEingereicht(e);
      this.knopf(`entwurf-${e.id}`, x, y, KARTE.breite, KARTE.hoehe - 30, "", () => {
        if (schonEingereicht(e)) { this.hinweis("Dieses Level ist schon im Markt."); return; }
        if (!durchgespieltPasst(e)) { this.hinweis("Schaff es erst selbst: Im Levelmaker auf „Von vorn“, bis ins Ziel."); return; }
        this.entwurf = e; this.merkmale = []; this.zeigen("merkmale");
      }).rahmen.setFillStyle(darf ? WEISS : 0xe4e7ea);
      this.schrift(x, y - 36, n ? levelName(n[0], n[1]) : "Eigenes Level", 22, { fett: true });
      this.schrift(x, y - 6, `${kopf.typ === "zuzweit" ? "Zu zweit · " : ""}${KULISSEN_NAMEN[kopf.kulisse]}`, 17, { farbe: GRAU_TEXT });
      this.schrift(x, y + 30, schonEingereicht(e) ? "Schon im Markt" : darf ? "✓ Selbst geschafft" : "Noch nicht geschafft", 18,
        { fett: true, farbe: darf ? "#2e8b3d" : GRAU_TEXT });
    }
    // Zwei Kartenreihen enden bei y 557, die Tafel bei 592: der Hinweis steht dazwischen, nicht auf der Kante.
    this.hinweisText = this.schrift(640, 574, "", 22, { fett: true, farbe: "#bf0b02" });
  }

  /** Bis zu drei Merkmale aus der Liste, dann einreichen. */
  private merkmaleSeite(): void {
    const e = this.entwurf;
    if (!e) { this.zeigen("einreichen"); return; }
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, TAFEL.breite, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    const n = e.bauplan.kopf.name;
    this.schrift(640, 214, `${n ? `„${levelName(n[0], n[1])}“` : "Dein Level"}: Was passt dazu? Such dir bis zu ${MERKMALE_HOECHSTENS} aus.`, 24, { fett: true });
    const waehlbar = MERKMALE.map((_, i) => i).filter(merkmalErlaubt);
    for (const [j, m] of waehlbar.entries()) {
      const an = this.merkmale.includes(m), x = 290 + (j % 4) * 234, y = 286 + Math.floor(j / 4) * 74;
      this.knopf(`merkmal-${m}`, x, y, 218, 60, an ? `✓ ${MERKMALE[m]}` : MERKMALE[m]!, () => {
        if (an) this.merkmale = this.merkmale.filter((x2) => x2 !== m);
        else if (this.merkmale.length < MERKMALE_HOECHSTENS) this.merkmale = [...this.merkmale, m];
        else { this.hinweis(`Höchstens ${MERKMALE_HOECHSTENS}.`); return; }
        this.zeigen("merkmale", `merkmal-${m}`);
      }, an).rahmen;
    }
    const z = this.knopf("zurueck", 150, 654, 220, 64, "", () => this.zeigen("einreichen"));
    this.schrift(z.x, z.y, "‹ Zurück", 28, { fett: true });
    this.knopf("absenden", 1060, 654, 320, 64, "In den Markt!", () => void this.absenden(), true);
    const mit = e.mit && mitPasst(e) ? e.mit : null;
    const mitText = (m: Miterbauer): string => `Ihr steht beide dabei: du und ${miterbauerName(m, () => {
      // Die Signatur ist eben geprueft: der Name vom Betreiber statt der Wortliste, wenn die Seite noch steht.
      if (this.sys.isActive() && this.seite === "merkmale" && this.hinweisText?.active) this.hinweisText.setText(mitText(m));
    })}.`;
    this.hinweisText = this.schrift(640, 560, mit ? mitText(mit) : "Andere Kinder können dein Level dann spielen und bewerten.", 22, { farbe: GRAU_TEXT });
  }

  private fertigSeite(): void {
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, 900, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    this.neu(herz(this, 640, 260, 70, true));
    this.schrift(640, 370, this.meldung, 30, { fett: true, breite: 800 });
    this.knopf("weiter", 640, 500, 300, 76, "Weiter", () => { this.reiter = "meine"; this.blatt = 0; this.laden(); }, true);
  }

  private wegSeite(): void {
    const k = this.offen?.karte;
    this.neu(this.add.rectangle(TAFEL.x, TAFEL.y, 900, TAFEL.hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
    this.schrift(640, 280, `${k ? `„${levelName(k.name[0], k.name[1])}“` : "Das Level"} aus dem Markt nehmen?`, 36, { fett: true, breite: 840 });
    this.schrift(640, 350, k?.miterbauer ? "Es geht für euch beide raus. Im Levelmaker bleibt es." : "In deinem Levelmaker bleibt es.", 26, { farbe: GRAU_TEXT });
    this.knopf("nein", 470, 470, 280, 84, "Nein", () => this.zeigen("level"));
    this.knopf("ja", 810, 470, 280, 84, "Ja, rausnehmen", () => void this.herausnehmen(), true);
  }

  // --- TUN -----------------------------------------------------------------------

  /** Spielen: Der Bauplan steht fuer dieses Spiel unter BAUPLAN_LEVEL, wie beim Probieren im Levelmaker. */
  private spielen(): void {
    const o = this.offen;
    if (!o?.bauplan) { this.hinweis(marktAn() ? "Einen Moment …" : "Ohne „Online“ geht nur ein Favorit."); return; }
    marktLevelSetzen(o.bauplan);
    const markt = { id: o.karte.id, eigen: o.karte.eigen === true, von: "markt" as const };
    if (o.karte.typ === "zuzweit") this.scene.start("menue", { marktProbe: { level: BAUPLAN_LEVEL, spieler: 2, markt } });
    else this.scene.start("probe", { level: BAUPLAN_LEVEL, spieler: 1, markt });
  }

  private async favoritUmschalten(an: boolean): Promise<void> {
    const o = this.offen;
    if (!o?.bauplan || !gespeichert()) return;
    const r = await favoritSetzen(o.karte, o.bauplan, an);
    if (r === "voll") this.meldung = `Du hast schon ${MARKT.favoritenHoechstens} Favoriten. Nimm erst einem das Herz.`;
    else if (r === "platz") this.meldung = "Auf diesem Gerät ist kein Platz mehr.";
    else this.offen = { ...o, karte: { ...o.karte, ...(an ? { favorit: true as const } : { favorit: undefined }) } };
    if (this.seite === "level") this.zeigen("level", "favorit");
  }

  private async stimmeGeben(n: number): Promise<void> {
    const o = this.offen;
    if (!o) return;
    const r = await bewerten(o.karte.id, n);
    if (r) this.offen = { ...o, karte: { ...o.karte, summe: r.summe, stimmen: r.stimmen, meineStimme: n } };
    else this.meldung = "Das hat nicht geklappt. Versuch es gleich noch einmal.";
    if (r) this.geschafft = false;
    if (this.seite === "level") this.zeigen("level", `ball-${n}`);
  }

  private async meldenSenden(g: Meldegrund): Promise<void> {
    const o = this.offen;
    if (!o) return;
    const ok = await melden(o.karte.id, g);
    this.meldung = ok ? "Danke! Wir sehen es uns an." : "Das hat nicht geklappt. Versuch es gleich noch einmal.";
    this.zeigen("level");
  }

  private async absenden(): Promise<void> {
    const e = this.entwurf;
    if (!e?.durchgespielt) return;
    this.hinweis("Wird geschickt …", false);
    const mit = e.mit && mitPasst(e) ? e.mit : null;
    const r = await einreichen(e.bauplan, e.durchgespielt.lauf, [...this.merkmale].sort((a, b) => a - b), mit?.zusage);
    if (!this.sys.isActive()) return;
    if (r.ok) {
      eingereichtMerken(e.id, r.level);
      this.meldung = mit && r.miterbauer ? `Geschickt! Jetzt wird euer Level geprüft. Danach steht es im Markt, mit dir und ${miterbauerName(mit)}.`
        : "Geschickt! Jetzt wird dein Level geprüft. Danach steht es im Markt.";
    } else {
      this.meldung = r.grund === "heute" ? `Heute hast du schon ${MARKT.einreichenJeTag} Level gezeigt. Morgen geht es weiter.`
        : r.grund === "voll" ? `Du hast schon ${MARKT.imMarktJeProfil} Level im Markt. Nimm erst eins heraus.`
        : r.grund === "aus" ? "Deine Eltern haben das Teilen ausgeschaltet."
        : r.grund === "nein" ? "Das Level passt so nicht in den Markt. Schaff es noch einmal selbst."
        : r.grund === "ruht" ? MARKT_RUHT
        : "Gerade keine Verbindung. Versuch es gleich noch einmal.";
    }
    this.entwurf = null;
    this.zeigen("fertig");
  }

  private async herausnehmen(): Promise<void> {
    const o = this.offen;
    if (!o) return;
    const ok = await zurueckziehen(o.karte.id);
    if (!ok) { this.meldung = "Das hat nicht geklappt. Versuch es gleich noch einmal."; this.zeigen("level"); return; }
    this.offen = null;
    this.reiter = "meine"; this.blatt = 0;
    this.laden();
  }

  private hinweis(text: string, rot = true): void {
    this.hinweisText?.setText(text).setColor(rot ? "#bf0b02" : GRAU_TEXT);
  }

  private zurueck(): void {
    switch (this.seite) {
      case "liste": this.scene.start("menue", { auf: "markt" }); return;
      case "level": this.zeigen("liste", `karte-${this.offen?.karte.id ?? ""}`); if (!this.liste && this.zustand !== "aus") this.laden(); return;
      case "melden": case "weg": this.zeigen("level"); return;
      case "einreichen": this.zeigen("liste", "einreichen"); return;
      case "merkmale": this.zeigen("einreichen"); return;
      case "fertig": this.reiter = "meine"; this.blatt = 0; this.laden(); return;
    }
  }

  // --- BEDIENUNG -----------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const r: Richtung | null = k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (r) { this.fokus(naechster(this.knoepfe, this.wahl, r)); return; }
    if (k === "Escape") { this.zurueck(); return; }
    if ((k === "Enter" || k === " ") && !ev.repeat) this.knoepfe[this.wahl]?.tun();
  }

  private gamepad(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => p && p.connected && p.mapping === "standard") : null;
    if (!pad) return;
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.6 ? "links" : knopf(15) || x > 0.6 ? "rechts"
      : knopf(12) || y < -0.6 ? "hoch" : knopf(13) || y > 0.6 ? "runter" : null;
    if (r !== this.pad.richtung) { this.pad.richtung = r; this.pad.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= this.pad.seit) { this.pad.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), b = knopf(1);
    if (a && !this.pad.a) this.knoepfe[this.wahl]?.tun();
    if (b && !this.pad.b) this.zurueck();
    this.pad.a = a; this.pad.b = b;
  }

  private fokus(i: number): void {
    this.wahl = Math.max(0, i);
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === this.wahl);
  }

  // --- BAUSTEINE -----------------------------------------------------------------

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number, wahl: SchriftWahl = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: "center", lineSpacing: Math.round(groesse * 0.2),
      ...(wahl.breite ? { wordWrap: { width: wahl.breite } } : {}),
    }).setOrigin(...(wahl.ursprung ?? [0.5, 0.5])));
  }

  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void, an = false): Knopf {
    const rund = Math.min(18, h / 4);
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(rund).setStrokeStyle(3, SCHWARZ));
    if (wort) this.schrift(x, y, wort, h >= 72 ? 30 : wort.length > 14 ? 21 : 26, { fett: true, farbe: an ? "#ffffff" : "#18181b" });
    const ring = this.neu(this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(rund + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false));
    const i = this.knoepfe.length;
    const k: Knopf = { name, x, y, rahmen, ring, tun };
    this.knoepfe.push(k);
    rahmen.setInteractive({ useHandCursor: true });
    rahmen.on("pointerover", () => this.fokus(i));
    rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    rahmen.on("pointerup", (p: Phaser.Input.Pointer) => { if (this.gedrueckt.get(p.id) === k) { this.gedrueckt.delete(p.id); k.tun(); } });
    return k;
  }

  /** Fuer Pruefwerkzeuge: das aktive Profil (die Szene fragt in seinem Namen). */
  get profil(): string | null { return gespeichert() ? aktiv().id : null; }
}
