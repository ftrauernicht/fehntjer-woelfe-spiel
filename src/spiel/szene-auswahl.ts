/**
 * DIE LEVELAUSWAHL (ADR 0034) - eine Ebene unter dem Hauptmenue (ADR 0045).
 *
 * Je Level eine Kachel: Nummer, Titel, was man dort schon geholt hat. Wer noch
 * nicht hinein darf, liest, welches Level davor fehlt - ein Schloss allein
 * sagt nicht, was zu tun ist.
 *
 * Keine Regel steht hier: Was offen ist und wo es weitergeht, rechnet
 * logik/erfolge.ts; wie die Kacheln stehen, wann geblaettert wird und wohin
 * eine Pfeiltaste springt, logik/auswahl.ts (ADR 0059).
 *
 * Oben Reiter: "Level" (die Saison) und "Zusammen" (ADR 0053), mit `?buehnen` dazu die
 * Probebuehnen. Unten, auf der Wiese und nie ueber einer Kachel, ein Band mit
 * dem, was gerade zu sagen ist: Tasten, oder warum ein Level zu ist.
 */
import Phaser from "phaser";
import { beiWechsel, tastenHinweise } from "./eingabeart.js";
import * as W from "../logik/werte.js";
import { offen, weiterBei, zeitText } from "../logik/erfolge.js";
import { BUEHNEN, KOOP_LEVEL, LEVEL_LISTE, type LevelEintrag, vorigesLevel } from "../logik/level-liste.js";
import { leveltyp, NUR_ZU_ZWEIT, startbar } from "../logik/koop-stellen.js";
import { abschnitte, KACHEL_FLAECHE, rasterRechnen, rasterSchritt, type AbschnittName, type Raster } from "../logik/auswahl.js";
import type { Richtung } from "../logik/menue.js";
import { erfolge, geschafft, zusammen } from "./erfolge-ablage.js";
import { betreiber } from "./betreiber-ablage.js";
import { saisonFrei, zusammenFrei } from "../logik/betreiber.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { menueLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { mittigHalten, RAND } from "./buehne.js";
import { fernLevelWaehlen, fernSitzung, fernZeichen } from "./fern-spiel.js";
import { lookVon, meinLook } from "./fanshop-ablage.js";
import { gespeichert, mitspieler } from "./profil-ablage.js";
import { ProfilWoelfe, TITEL_BILDER } from "./profil-wolf.js";
import { VerbindungsZeichen } from "./verbindung-zeichen.js";
import { medaille, medailleZusammen, type Medaillenart } from "./punkte-bild.js";
import { BAUPLAN_LEVEL, favoriten, marktDa, marktLevelSetzen, type Favorit } from "./levelmarkt-ablage.js";
import { fanshopStand } from "./fanshop-ablage.js";
import { marktSchonGeschafft } from "../logik/fanshop.js";
import { levelName } from "../logik/levelnamen.js";
import { herz } from "./markt-bild.js";

/** Kachelnamen der Favoriten: so, damit sie sich nie mit einem eingebauten Level verwechseln. */
const FAVORIT = "markt:";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff;
const BODEN_Y = 640;
const FLAECHE = KACHEL_FLAECHE;
const REITER = { y: 132, breite: 250, hoehe: 48, abstand: 16 };
const PFEIL = { links: 50, rechts: W.BILD.breite - 50, y: FLAECHE.y + FLAECHE.hoehe / 2, radius: 34 };
const PUNKTE_Y = 562;
/** Das Band liegt auf der Wiese unter den Pfoten der Woelfe, wo keine Kachel hinkommt. */
const BAND = { y: 680, hoehe: 46, maxBreite: 1000 };
const RING = { abstand: 6, dicke: 6 };

interface Tafel {
  name: string; offen: boolean; koop: boolean;
  abschnitt: number; seite: number; zeile: number; spalte: number;
  x: number; y: number; breite: number; hoehe: number;
  rahmen: Phaser.GameObjects.Rectangle; ring: Phaser.GameObjects.Rectangle;
  teile: Phaser.GameObjects.GameObject[];
}

interface Reiter { name: AbschnittName; rahmen: Phaser.GameObjects.Rectangle; wort: Phaser.GameObjects.Text; ring: Phaser.GameObjects.Rectangle }

type Sichtbar = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible;

export class SzeneAuswahl extends Phaser.Scene {
  private tafeln: Tafel[] = [];
  private reiter: Reiter[] = [];
  /** Je Abschnitt sein Raster und welche Kacheln (Index in `tafeln`) dazugehoeren. */
  private raster: { raster: Raster; tafeln: number[] }[] = [];
  private wahl = 0;
  /** Steht der Fokus auf den Reitern statt auf einer Kachel? */
  private obenAufReitern = false;
  private abschnitt = 0;
  private seite = 0;
  private hinweis!: Phaser.GameObjects.Text;
  private band!: Phaser.GameObjects.Rectangle;
  private pfeile!: { zurueck: Sichtbar[]; vor: Sichtbar[] };
  private punkte: Phaser.GameObjects.Arc[] = [];
  private landschaft!: Hintergrund;
  /** Wie viele spielen (ADR 0049): zu zweit kommt man ueber die Kachel „Zu zweit“ hierher. */
  private spieler = 1;
  /** Online zu zweit (ADR 0058): Der Gastgeber waehlt hier das Level fuer beide. */
  private fern = false;
  /** Die Woelfe auf der Buehne in ihrem Look (ADR 0100). */
  woelfe!: ProfilWoelfe;
  /** Welcher Finger oder welche Maustaste worauf gedrueckt hat: Ausgeloest wird erst beim Loslassen auf demselben. */
  private gedrueckt = new Map<number, object>();
  /** Je Abschnitt die Kachel, auf der man zuletzt stand. */
  private merker = new Map<number, number>();
  /** Die Favoriten aus dem Markt, wie sie beim Oeffnen auf dem Geraet lagen. */
  private favoriten: Favorit[] = [];

  constructor() { super("auswahl"); }

  preload(): void { ladeanzeigeAnhaengen(this, "auswahl"); menueLaden(this); hintergrundLaden(this, "spetzerfehn"); }

  /**
   * `level`: worauf die Wahl steht, wenn man aus einem Level zurueckkommt.
   * `spieler`: zu zweit oder allein. Offen ist zu zweit dasselbe wie allein.
   */
  create(daten: { level?: string; spieler?: number; fern?: boolean; abschnitt?: AbschnittName; favorit?: string }): void {
    this.spieler = daten.spieler === 2 ? 2 : 1;
    this.fern = daten.fern === true && this.spieler === 2 && fernSitzung()?.sitzung?.gastgeber === true;
    this.tafeln = []; this.reiter = []; this.raster = []; this.punkte = []; this.gedrueckt.clear(); this.merker.clear();
    this.obenAufReitern = false;
    const stand = erfolge();
    // Offen ist, was nach einem geschafften Level kommt, allein oder zu zweit geschafft (ADR 0083).
    const offenNach = geschafft();
    const reihe = LEVEL_LISTE.map((l) => l.name);
    // Testbuehnen nur mit ?buehnen (ADR 0053).
    const buehnen = new URLSearchParams(location.search).has("buehnen") ? BUEHNEN : [];
    // Die Favoriten aus dem Markt (ADR 0099): auf dem Geraet, darum auch ohne Netz. Online zu zweit nicht -
    // das andere Geraet hat den Bauplan nicht.
    this.favoriten = marktDa() && !this.fern ? favoriten() : [];
    const teile = abschnitte<LevelEintrag | Favorit>(LEVEL_LISTE, KOOP_LEVEL, buehnen, this.favoriten);
    const { zoom, teile: kulisse } = this.cache.json.get("kulisse-info") as
      { zoom: number; teile: Record<string, { breite: number; hoehe: number; oberkante: number }> };
    const masz = 1 / zoom;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);

    // Als laege ein Level davor: So verteilen sich die Wahrzeichen, statt sich
    // auf einem einzigen Bild zu draengen.
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);

    // --- Ein Stueck Fehn als Buehne, aus denselben Teilen wie die Level.
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - kulisse["moor-links"]!.oberkante, masz);
    const wolf = this.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    // Die Woelfe auf der Buehne in ihrem Look (ADR 0100): Spieler 1 im eigenen, Spieler 2 in dem seines
    // Profils (ohne Profil wie ein Gast im ausgelieferten), online in dem aus dem "hallo" des anderen.
    this.woelfe = new ProfilWoelfe(this, TITEL_BILDER);
    const zwei = gespeichert() ? mitspieler() : null;
    const looks = (this.fern ? fernSitzung()?.looks() : null) ?? [gespeichert() ? meinLook() : {}, zwei ? lookVon(zwei.id) : {}];
    this.woelfe.bild(this.add.image(120, BODEN_Y, "wolf-titel", "idle-00").setScale(1 / wolf.zoom).setOrigin(wolf.anker.x, wolf.anker.y)
      .setName("buehne-wolf-1"), looks[0]);
    if (this.spieler === 2)
      this.woelfe.bild(this.add.image(210, BODEN_Y, "wolf-titel", "idle-00").setScale(1 / wolf.zoom).setOrigin(wolf.anker.x, wolf.anker.y)
        .setFlipX(true).setName("buehne-wolf-2"), looks[1]);
    this.woelfe.aufraeumen();

    this.add.text(W.BILD.breite / 2, 62, this.fern ? "Online zu zweit" : this.spieler === 2 ? "Fehntjer Wölfe zu zweit" : "Fehntjer Wölfe", {
      fontFamily: SCHRIFT, fontSize: "54px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 10 }).setOrigin(0.5);

    // --- Reiter: nur, wenn es mehr als einen Abschnitt gibt.
    if (teile.length > 1)
      for (const [k, a] of teile.entries()) {
        const x = W.BILD.breite / 2 + (k - (teile.length - 1) / 2) * (REITER.breite + REITER.abstand);
        const rahmen = this.add.rectangle(x, REITER.y, REITER.breite, REITER.hoehe, WEISS).setRounded(REITER.hoehe / 2)
          .setStrokeStyle(3, SCHWARZ);
        const ring = this.add.rectangle(x, REITER.y, REITER.breite + 2 * RING.abstand, REITER.hoehe + 2 * RING.abstand)
          .setRounded(REITER.hoehe / 2 + RING.abstand).setStrokeStyle(RING.dicke, ROT).setVisible(false);
        const wort = this.add.text(x, REITER.y, a.titel, { fontFamily: SCHRIFT, fontSize: "24px", fontStyle: "bold", color: "#18181b" })
          .setOrigin(0.5);
        // Bild vor dem Wort: ein Pokal fuer die Level, zwei Woelfe fuer "Zusammen" (wie die Kacheln im Menue).
        const bilder: Array<[string, string, number, boolean]> = a.name === "saison" ? [["kulisse", "pokal-gold", 0, false]]
          : a.name === "zuzweit" ? [["wolf-titel", "idle-00", -13, false], ["wolf-titel", "idle-00", 13, true]] : [];
        if (a.name === "favoriten") {
          const links = x - (30 + 8 + wort.width) / 2;
          wort.setX(links + 38 + wort.width / 2);
          herz(this, links + 15, REITER.y, 26, true);
        }
        if (bilder.length) {
          const breit = bilder.length > 1 ? 52 : 30, links = x - (breit + 8 + wort.width) / 2;
          wort.setX(links + breit + 8 + wort.width / 2);
          for (const [atlas, bild, dx, spiegel] of bilder) {
            const b = this.add.image(links + breit / 2 + dx, REITER.y, atlas, bild).setFlipX(spiegel);
            b.setScale(Math.min(30 / b.width, (REITER.hoehe - 10) / b.height));
          }
        }
        // Getippt oder geklickt geht der Fokus gleich auf die Kacheln; auf die Reiter kommt nur, wer mit Pfeil hoch hinaufgeht.
        this.tippbar(rahmen, () => {}, () => { this.obenAufReitern = false; this.abschnittZeigen(k); });
        this.reiter.push({ name: a.name, rahmen, wort, ring });
      }

    // --- Kacheln, je Abschnitt in seinem Raster.
    for (const [k, a] of teile.entries()) {
      const raster = rasterRechnen(a.eintraege.length, FLAECHE);
      const nummern: number[] = [];
      for (const [j, l] of a.eintraege.entries()) {
        nummern.push(this.tafeln.length);
        if ("karte" in l) this.favoritBauen(l, raster, j, k);
        else this.tafelBauen(l, raster, j, k, a.name === "saison", stand, offenNach, reihe, masz);
      }
      this.raster.push({ raster, tafeln: nummern });
    }

    // --- Blaettern: Pfeile links und rechts, darunter je Seite ein Punkt.
    const pfeil = (x: number, nach: -1 | 1): Sichtbar[] => {
      const kreis = this.add.circle(x, PFEIL.y, PFEIL.radius, WEISS).setStrokeStyle(3, SCHWARZ);
      const s = 14 * nach, g = this.add.graphics().fillStyle(SCHWARZ)
        .fillTriangle(x + s, PFEIL.y, x - s * 0.6, PFEIL.y - 16, x - s * 0.6, PFEIL.y + 16);
      this.tippbar(kreis, () => {}, () => this.blaettern(nach));
      return [kreis, g];
    };
    this.pfeile = { zurueck: pfeil(PFEIL.links, -1), vor: pfeil(PFEIL.rechts, 1) };

    this.band = this.add.rectangle(W.BILD.breite / 2, BAND.y, 400, BAND.hoehe, WEISS, 0.94).setRounded(BAND.hoehe / 2)
      .setStrokeStyle(3, SCHWARZ);
    this.hinweis = this.add.text(W.BILD.breite / 2, BAND.y, "", {
      fontFamily: SCHRIFT, fontSize: "19px", fontStyle: "bold", color: "#18181b" }).setOrigin(0.5);

    const namen = this.tafeln.map((t) => t.name);
    const start = daten.favorit && namen.includes(FAVORIT + daten.favorit) ? FAVORIT + daten.favorit
      : daten.abschnitt === "favoriten" && this.favoriten[0] ? FAVORIT + this.favoriten[0].karte.id
      : daten.level && namen.includes(daten.level) ? daten.level : weiterBei(offenNach, reihe);
    this.waehlen(Math.max(0, namen.indexOf(start)));

    const t = this.input.keyboard!;
    const tasten: [string, Richtung][] = [["LEFT", "links"], ["A", "links"], ["RIGHT", "rechts"], ["D", "rechts"],
      ["UP", "hoch"], ["W", "hoch"], ["DOWN", "runter"], ["S", "runter"]];
    for (const [taste, r] of tasten) t.on(`keydown-${taste}`, () => this.schritt(r));
    /*
     * Nur ein FRISCHER Druck zaehlt: Wer das Tor mit gehaltener Enter-Taste
     * verlaesst, soll nicht ungesehen im naechsten Level landen.
     */
    const los = (ev: KeyboardEvent) => { if (!ev.repeat) this.bestaetigen(); };
    t.on("keydown-ENTER", los); t.on("keydown-SPACE", los);
    // Bild auf, Bild ab blaettern; Tab wechselt den Abschnitt.
    t.on("keydown-PAGE_UP", () => this.blaettern(-1));
    t.on("keydown-PAGE_DOWN", () => this.blaettern(1));
    t.on("keydown-TAB", (ev: KeyboardEvent) => {
      ev.preventDefault();
      if (this.reiter.length > 1) this.abschnittZeigen((this.abschnitt + (ev.shiftKey ? -1 : 1) + this.reiter.length) % this.reiter.length);
    });
    t.on("keydown-ESC", () => this.zumMenue());
    // Wechselt jemand von Finger auf Tastatur oder zurueck, passt das Band sich an.
    this.events.once("shutdown", beiWechsel(() => this.zeichnen()));

    // Zurueck ins Menue auch ohne Tastatur. Ausgeloest beim Loslassen: Der Druck,
    // der hierher fuehrte, soll nicht gleich wieder zurueckfuehren.
    const zurueck = this.add.circle(70, 62, 40, WEISS).setStrokeStyle(3, SCHWARZ);
    this.add.graphics().fillStyle(SCHWARZ).fillTriangle(52, 62, 72, 44, 72, 80).fillRect(70, 55, 20, 14);
    this.tippbar(zurueck, () => {}, () => this.zumMenue());
    // Online: oben rechts, ob der andere noch da ist (ADR 0076).
    if (this.fern) new VerbindungsZeichen(this, W.BILD.breite - 24, 62, fernZeichen, { textur: "wolf-titel", tiefe: 20, rechts: true });
  }

  /**
   * Zurueck ins Menue. Online heisst das: zurueck in den Raum, beide bleiben
   * verbunden (ADR 0076). Bis dahin verliess "Zurueck" hier den Raum, und das
   * andere Kind stand ohne Warnung draussen.
   */
  private zumMenue(): void {
    if (this.fern) { fernSitzung()?.zumRaum(); return; }
    this.scene.start("menue");
  }

  update(zeit: number): void { this.landschaft.stellen(zeit / 1000); }

  /** Eine Kachel bauen, an ihren Platz im Raster ihres Abschnitts. */
  private tafelBauen(l: LevelEintrag, raster: Raster, j: number, abschnitt: number, saison: boolean,
                     stand: ReturnType<typeof erfolge>, offenNach: ReturnType<typeof erfolge>, reihe: string[], masz: number): void {
    const i = this.tafeln.length, p = raster.plaetze[j]!, { breite: b, hoehe: h } = raster;
    const { x, y } = p;
    // Koop-Level und Testbuehnen: nur zu zweit. Koop-Level merken sich, was zusammen geschafft ist
    // (ADR 0078), und stehen in einer eigenen Reihe: das erste offen, jedes weitere, sobald das davor
    // zusammen geschafft ist (ADR 0091). Testbuehnen merken sich nichts und sind gleich offen.
    const koop = leveltyp(l.daten) === "zuzweit";
    const inReihe = KOOP_LEVEL.includes(l);
    const zweiDa = startbar(l.daten, this.spieler);
    // Dazu, was der Betreiber freigeschaltet hat (ADR 0096, spiel/betreiber-ablage.ts).
    const vomBetreiber = betreiber();
    const frei = saison ? offen(offenNach, reihe, l.name) || saisonFrei(vomBetreiber, l.name)
      : zweiDa && (!inReihe || offen(offenNach, KOOP_LEVEL.map((k) => k.name), l.name) || zusammenFrei(vomBetreiber, l.name));
    const e = saison ? stand.level[l.name] : undefined;
    // Gemerkt wird fuer die Saison und die Koop-Level; die Koop-Probe unter den Testbuehnen zeigt nichts.
    const merkt = saison || KOOP_LEVEL.includes(l);
    const z = merkt ? zusammen().level[l.name] : undefined;
    const teile: Phaser.GameObjects.GameObject[] = [];
    const neu = <T extends Phaser.GameObjects.GameObject>(o: T): T => { teile.push(o); return o; };

    const rahmen = neu(this.add.rectangle(x, y, b, h, frei ? WEISS : 0xd5dade).setRounded(18).setStrokeStyle(3, SCHWARZ));
    const ring = neu(this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(18 + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false));
    /*
     * Hoch genug: untereinander wie bisher, Medaillen (oder Pokal) in der Mitte.
     * Flach (ab neun Kacheln auf einer Seite): Schrift links, Bild rechts unten.
     */
    const hoch = h >= 170;
    const links = x - b / 2 + 16, schrift = (tx: number, ty: number, t: string, groesse: number, farbe: string, fett = false) =>
      neu(this.add.text(tx, ty, t, { fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: farbe, align: hoch ? "center" : "left",
        fontStyle: fett ? "bold" : "normal", lineSpacing: 2 }).setOrigin(hoch ? 0.5 : 0, 0.5));
    const tx = hoch ? x : links;
    const nummer = saison ? `Level ${reihe.indexOf(l.name) + 1}` : koop ? "Zu zweit" : "Probe";
    schrift(tx, y - h / 2 + (hoch ? 22 : 18), nummer, hoch ? 16 : 15, "#5b616a");
    // Eine Zeile, notfalls kleiner: Umgebrochen wuchs "Auf dem Gallimarkt" nach oben in die Nummer.
    const titel = schrift(tx, y - h / 2 + (hoch ? 48 : 42), l.titel, hoch ? 22 : 21, frei ? "#18181b" : "#5b616a", true);
    for (let g = (hoch ? 22 : 21) - 1; titel.width > b - 28 && g >= 15; g--) titel.setFontSize(g);

    /*
     * DIE MEDAILLENPLAETZE (ADR 0067): je Saison-Level vier, Bronze bis Platin.
     * Erreicht ist farbig, offen grau und hohl - so sieht man, wo noch Punkte
     * fuer den Fanshop zu holen sind. Vorher stand hier ein Pokal im besten
     * Metall und fuer Platin ein weisser Punkt daneben, den niemand verstand.
     *
     * ZUSAMMEN GEHOLT (ADR 0078): Jede Medaille bringt einmal Punkte, allein
     * oder zu zweit. Darum ist sie farbig, sobald sie da ist - grau heisst
     * weiter "hier gibt es noch Punkte". Was nur zu zweit geholt ist, traegt
     * ein Schild mit einer 2: Platin allein bleibt sichtbar Platin allein.
     * Koop-Level zeigen ihre Medaillen ohne Schild - dort geht es nur zusammen.
     * Probebuehnen merken sich nichts und behalten den grauen Pokal.
     */
    if (merkt) {
      const reihe4: Medaillenart[] = ["bronze", "silber", "gold", "platin"];
      const allein = e ? reihe4.indexOf(e.rang) : -1, zuZweit = z ? reihe4.indexOf(z.rang) : -1;
      const r = hoch ? 14 : 8, schritt = 2.6 * r, erreicht = Math.max(allein, zuZweit);
      const mx = hoch ? x - 1.5 * schritt : x + b / 2 - 16 - 1.05 * r - 3 * schritt, my = (hoch ? y + 6 : y + h / 2 - 30) + 0.7 * r;
      for (const [k, art] of reihe4.entries()) {
        const mitSchild = saison && k > allein && k <= zuZweit;
        neu(mitSchild ? medailleZusammen(this, mx + k * schritt, my, r, art) : medaille(this, mx + k * schritt, my, r, k <= erreicht ? art : null))
          .setAlpha(frei ? 1 : 0.6).setName(`medaille-${k <= erreicht ? art : "leer"}${mitSchild ? "-zusammen" : ""}`);
      }
    } else {
      const pokalHoehe = hoch ? Math.min(72, h - 120) : 46;
      const pokal = neu(this.add.image(hoch ? x : x + b / 2 - 40, hoch ? y + 6 : y + h / 2 - 30, "kulisse", "pokal-bronze"));
      pokal.setScale(Math.min(masz * 0.9, pokalHoehe / pokal.height)).setTintMode(Phaser.TintModes.FILL).setTint(frei ? 0xc3c8ce : GRAU);
    }

    const vorher = vorigesLevel(l.name);
    // Allein Geschafftes steht vorn; was nur zu zweit geschafft ist, sagt es dazu.
    const ergebnis = e ?? z, wort = ergebnis && ergebnis.rang[0]!.toUpperCase() + ergebnis.rang.slice(1);
    const zeile = !frei ? (saison ? `Erst „${vorher?.titel ?? ""}“ schaffen` : !zweiDa ? NUR_ZU_ZWEIT : `Erst „${vorher?.titel ?? ""}“ zusammen schaffen`)
      : !ergebnis ? "noch nicht geschafft"
      : `${saison && !e ? `Zu zweit: ${wort}` : wort} · ${ergebnis.baelle} / ${l.daten.BAELLE.length} Bälle\n${zeitText(ergebnis.zeit)}`;
    const unten = schrift(tx, y + h / 2 - 30, zeile, hoch ? 15 : 14, "#3a3f46");
    unten.setWordWrapWidth(hoch ? b - 24 : b - 32 - (merkt ? 100 : 64));

    this.tippbar(rahmen, () => this.waehlen(i), () => { this.waehlen(i); this.spielen(); });
    rahmen.on("pointerover", () => { if (this.tafeln[i]?.seite === this.seite && this.tafeln[i]?.abschnitt === this.abschnitt) this.waehlen(i); });
    this.tafeln.push({ name: l.name, offen: frei, koop, abschnitt, seite: p.seite, zeile: p.zeile, spalte: p.spalte,
      x, y, breite: b, hoehe: h, rahmen, ring, teile });
  }

  /**
   * EIN FAVORIT AUS DEM MARKT (ADR 0099): Name aus den Wortlisten, wer es gebaut hat, allein oder zu
   * zweit, und ob es schon geschafft ist (dann gibt es keine Punkte mehr). Ein Herz statt Medaillen.
   */
  private favoritBauen(f: Favorit, raster: Raster, j: number, abschnitt: number): void {
    const i = this.tafeln.length, p = raster.plaetze[j]!, { breite: b, hoehe: h } = raster, { x, y } = p;
    const koop = f.karte.typ === "zuzweit", frei = startbar(f.bauplan.level, this.spieler);
    const teile: Phaser.GameObjects.GameObject[] = [];
    const neu = <T extends Phaser.GameObjects.GameObject>(o: T): T => { teile.push(o); return o; };
    const rahmen = neu(this.add.rectangle(x, y, b, h, frei ? WEISS : 0xd5dade).setRounded(18).setStrokeStyle(3, SCHWARZ));
    const ring = neu(this.add.rectangle(x, y, b + 2 * RING.abstand, h + 2 * RING.abstand).setRounded(18 + RING.abstand)
      .setStrokeStyle(RING.dicke, ROT).setVisible(false));
    const hoch = h >= 170;
    const schrift = (ty: number, t: string, groesse: number, farbe: string, fett = false) =>
      neu(this.add.text(x, ty, t, { fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: farbe, align: "center",
        fontStyle: fett ? "bold" : "normal", lineSpacing: 2 }).setOrigin(0.5));
    schrift(y - h / 2 + (hoch ? 22 : 18), koop ? "Markt · Zu zweit" : "Markt", hoch ? 16 : 15, "#5b616a");
    const titel = schrift(y - h / 2 + (hoch ? 48 : 42), levelName(f.karte.name[0], f.karte.name[1]), hoch ? 22 : 21, frei ? "#18181b" : "#5b616a", true);
    for (let g = (hoch ? 22 : 21) - 1; titel.width > b - 28 && g >= 15; g--) titel.setFontSize(g);
    neu(herz(this, x, hoch ? y + 8 : y + 4, hoch ? 40 : 28, true)).setAlpha(frei ? 1 : 0.6);
    const geschafft = marktSchonGeschafft(fanshopStand(), f.karte.id);
    const unten = schrift(y + h / 2 - 30, !frei ? NUR_ZU_ZWEIT : `von ${f.karte.erbauer}\n${geschafft ? "geschafft" : "noch nicht geschafft"}`,
      hoch ? 15 : 14, "#3a3f46");
    unten.setWordWrapWidth(b - 24);
    this.tippbar(rahmen, () => this.waehlen(i), () => { this.waehlen(i); this.spielen(); });
    rahmen.on("pointerover", () => { if (this.tafeln[i]?.seite === this.seite && this.tafeln[i]?.abschnitt === this.abschnitt) this.waehlen(i); });
    this.tafeln.push({ name: FAVORIT + f.karte.id, offen: frei, koop, abschnitt, seite: p.seite, zeile: p.zeile, spalte: p.spalte,
      x, y, breite: b, hoehe: h, rahmen, ring, teile });
  }

  /**
   * Ausgeloest wird beim Loslassen auf demselben Ding, auf dem gedrueckt
   * wurde - wie im Hauptmenue. Wer den Finger wegzieht, hat nichts getan.
   */
  private tippbar(ding: Phaser.GameObjects.Shape, druecken: () => void, loslassen: () => void): void {
    ding.setInteractive({ useHandCursor: true });
    ding.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, ding); druecken(); });
    ding.on("pointerout", (p: Phaser.Input.Pointer) => { if (this.gedrueckt.get(p.id) === ding) this.gedrueckt.delete(p.id); });
    ding.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) !== ding) return;
      this.gedrueckt.delete(p.id); loslassen();
    });
  }

  private schritt(r: Richtung): void {
    if (this.obenAufReitern) {
      if (r === "links" || r === "rechts") {
        const k = this.abschnitt + (r === "links" ? -1 : 1);
        if (k >= 0 && k < this.reiter.length) this.abschnittZeigen(k);
      } else if (r === "runter") this.zuDenKacheln();
      return;
    }
    const { raster, tafeln } = this.raster[this.abschnitt]!;
    const von = tafeln.indexOf(this.wahl);
    const ziel = rasterSchritt(raster, von, r);
    if (ziel !== null) this.waehlen(tafeln[ziel]!);
    else if (r === "hoch" && this.reiter.length > 1) { this.obenAufReitern = true; this.zeichnen(); }
  }

  private bestaetigen(): void {
    if (this.obenAufReitern) this.zuDenKacheln();
    else this.spielen();
  }

  private zuDenKacheln(): void {
    this.obenAufReitern = false;
    this.zeichnen();
  }

  /** In einen anderen Abschnitt: dorthin, wo man dort zuletzt war, sonst auf die erste Kachel. */
  private abschnittZeigen(k: number): void {
    if (k === this.abschnitt && this.tafeln[this.wahl]?.abschnitt === k) { this.zeichnen(); return; }
    this.merker.set(this.abschnitt, this.wahl);
    const ziel = this.merker.get(k) ?? this.raster[k]!.tafeln[0]!;
    const oben = this.obenAufReitern;
    this.waehlen(ziel);
    this.obenAufReitern = oben;
    this.zeichnen();
  }

  private blaettern(nach: -1 | 1): void {
    const { raster, tafeln } = this.raster[this.abschnitt]!;
    const seite = this.seite + nach;
    if (seite < 0 || seite >= raster.seiten) return;
    // Auf der neuen Seite die Kachel an derselben Stelle, sonst die letzte dort.
    const jetzt = raster.plaetze[tafeln.indexOf(this.wahl)];
    const dort = tafeln.filter((_, j) => raster.plaetze[j]!.seite === seite);
    const gleich = dort.find((n) => { const q = raster.plaetze[tafeln.indexOf(n)]!; return q.zeile === jetzt?.zeile && q.spalte === jetzt.spalte; });
    this.waehlen(gleich ?? dort.at(-1)!);
  }

  private waehlen(i: number): void {
    const t = this.tafeln[i];
    if (!t) return;
    this.wahl = i;
    this.abschnitt = t.abschnitt;
    this.seite = t.seite;
    this.obenAufReitern = false;
    this.zeichnen();
  }

  /** Was zu sehen ist: Abschnitt, Seite, Fokus, Pfeile und das Band. */
  private zeichnen(): void {
    const t = this.tafeln[this.wahl]!;
    for (const [n, k] of this.tafeln.entries()) {
      const da = k.abschnitt === this.abschnitt && k.seite === this.seite;
      for (const o of k.teile) (o as Sichtbar).setVisible(da);
      k.ring.setVisible(da && n === this.wahl && !this.obenAufReitern);
      if (k.rahmen.input) k.rahmen.input.enabled = da;
    }
    for (const [k, r] of this.reiter.entries()) {
      const an = k === this.abschnitt;
      r.rahmen.setFillStyle(an ? ROT : WEISS);
      r.wort.setColor(an ? "#ffffff" : "#18181b");
      r.ring.setVisible(an && this.obenAufReitern);
    }
    const { raster } = this.raster[this.abschnitt]!;
    const zurueck = this.seite > 0, vor = this.seite < raster.seiten - 1;
    for (const o of this.pfeile.zurueck) o.setVisible(zurueck);
    for (const o of this.pfeile.vor) o.setVisible(vor);
    for (const o of [...this.pfeile.zurueck, ...this.pfeile.vor]) if (o.input) o.input.enabled = o.visible;

    for (const p of this.punkte) p.destroy();
    this.punkte = raster.seiten < 2 ? [] : Array.from({ length: raster.seiten }, (_, s) =>
      this.add.circle(W.BILD.breite / 2 + (s - (raster.seiten - 1) / 2) * 30, PUNKTE_Y, 8, s === this.seite ? ROT : WEISS)
        .setStrokeStyle(3, SCHWARZ));

    const warnung = !this.obenAufReitern && !t.offen;
    // Tasten nennt das Band nur, wenn mit der Tastatur gespielt wird (spiel/eingabeart.ts).
    // Warum ein Level zu ist, steht auf jedem Geraet da.
    const tasten = tastenHinweise();
    this.hinweis.setText(!t.offen && !this.obenAufReitern
      ? (t.koop && this.spieler < 2 ? "Dieses Level geht nur zu zweit: zurück ins Menü und „Zu zweit“ wählen." : "Dieses Level ist noch zu.")
      : !tasten ? ""
      : this.obenAufReitern ? "← →: wechseln   ·   ↓ oder Enter: zu den Leveln"
      : this.fern ? "Pfeile: wählen   ·   Enter: zusammen spielen   ·   Esc: zurück zum Raum"
      : this.spieler === 2 ? "Spieler 1: WASD, F tritt   ·   Spieler 2: Pfeile, L tritt   ·   Enter: spielen   ·   Esc: Menü"
      : "Pfeile: wählen   ·   Enter: spielen   ·   Esc: Menü");
    this.band.setVisible(this.hinweis.text !== "");
    this.hinweis.setColor(warnung ? "#ffffff" : "#18181b");
    this.band.setFillStyle(warnung ? ROT : WEISS, warnung ? 1 : 0.94);
    this.band.setSize(Math.min(BAND.maxBreite, this.hinweis.width + 56), BAND.hoehe);
  }

  private spielen(): void {
    const t = this.tafeln[this.wahl]!;
    if (!t.offen) return;
    const f = t.name.startsWith(FAVORIT) ? this.favoriten.find((x) => FAVORIT + x.karte.id === t.name) : undefined;
    if (f) {
      // Wie das Probieren im Levelmaker: Der Bauplan steht fuer dieses Spiel unter BAUPLAN_LEVEL.
      marktLevelSetzen(f.bauplan);
      this.scene.start("probe", { level: BAUPLAN_LEVEL, spieler: this.spieler, markt: { id: f.karte.id, eigen: f.karte.eigen === true, von: "auswahl" } });
      return;
    }
    if (this.fern) fernLevelWaehlen(t.name);
    else this.scene.start("probe", { level: t.name, spieler: this.spieler });
  }
}
