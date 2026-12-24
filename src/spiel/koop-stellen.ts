/**
 * DIE KOOP-STELLEN IM BILD - stellt auf, was logik/koop-stellen.ts rechnet (ADR 0053).
 *
 * Aufgebaut wie spiel/markt.ts: anlegen, `schritt`, `stand`. Was offen ist und
 * was zaehlt, entscheidet die Logik; hier werden Lagen gesetzt, Koerper ein-
 * und ausgeschaltet und Schilder gemalt.
 *
 * Jede Stelle kuendigt sich an: Drei Kacheln vorher steht ein Schild mit einem
 * Bild aus zwei echten Woelfen (kein Text noetig) und einem Wort darunter.
 * Das Schleusentor zeigt mit zwei Lampen, welche Platte schon besetzt ist.
 *
 * Nur in Koop-Leveln angelegt (szene-probe.ts, koopAnlegen). Allein gibt es
 * diese Klasse nicht, und kein Einzellevel rechnet eine Zeile davon.
 */
import Phaser from "phaser";
import * as K from "../logik/koop-stellen.js";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";
import { bautenMalen, kiebitzeStellen, type Kiebitz } from "./koop-bauten.js";

type Kasten = Phaser.GameObjects.Rectangle;
type Grafik = Phaser.GameObjects.Graphics;

/** Was die Szene je Schritt und Wolf hereingibt. */
export interface KoopLage {
  nr: number; lebt: boolean; amBoden: boolean; hockt: boolean;
  koerper: Phaser.Physics.Arcade.Body;
  /** Den Wolf mitnehmen (der Kammerboden faehrt hinunter). Fehlt, wo nichts faehrt. */
  nehmen?: (dx: number, dy: number) => void;
}

const TIEFE = { hinten: -1.6, blatt: -0.8, vorn: 3.5, schild: -1.2, text: 7 };
const KLINKER = 0x9b3b2a, FUGE = 0xd9c9b0, HOLZ = 0x7a5232, HOLZ_DUNKEL = 0x4e3420, SCHWARZ = 0x18181b;
const LAMPE_AUS = 0x5b616a, LAMPE_AN = 0x3fbf4a, PASS_GELB = 0xffcc33;
const SCHEUNE_GRUEN = 0x1f4d36, WASSER_KAMMER = 0x3d5f58, GELAENDER = 0x8d949c;
const TOR_HOLZ = 0x4a4136, TOR_FUGE = 0x2f2922, EISEN = 0x23262a, STEINKANTE = 0xcfc8b8;

interface Sperre {
  /** Der Koerper, der den Weg versperrt (in `tragend`). */
  koerper: Kasten;
  /**
   * Was sich bewegt: das Torblatt senkt sich in den Boden, die Tuer der Pforte rollt sich nach
   * oben auf, die Fluegel der Scheune drehen sich zur Seite (`blatt2` ist dann der rechte).
   */
  blatt: Grafik; hub: number; art: "senkt" | "rollt" | "fluegel"; y0: number;
  blatt2?: Grafik;
  lampen: Phaser.GameObjects.Arc[];
}
/** Eine Schleusenkammer im Bild: der Kammerboden (ein Kahn) mit Koerper, das Wasser darunter. */
interface Kammer { boden: Kasten; deck: Grafik; wasser: Grafik; lampen: Phaser.GameObjects.Arc[] }
interface Ball { bild: Phaser.Physics.Arcade.Image; ring: Grafik; netz: Kasten; spot: { x: number; y: number } }

export class KoopStellen {
  stand: K.KoopStand;
  readonly baelle: Ball[] = [];
  private sperren: Sperre[] = [];
  private kammern: Kammer[] = [];
  private kiebitze: Kiebitz[] = [];
  private hinweis: Phaser.GameObjects.Text;
  private hinweisBis = 0;

  constructor(private szene: Phaser.Scene, private level: Level, teile: Teile, masz: number,
              tragend: Phaser.Physics.Arcade.StaticGroup, woelfe: number, private farben: readonly number[]) {
    this.stand = K.koopStart(level, woelfe);
    const boden = W.k(level.BODEN_ZEILE);
    const fest = (x: number, y: number, b: number, h: number): Kasten => {
      const r = szene.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      return r;
    };
    const g = (tiefe: number) => szene.add.graphics().setDepth(tiefe);

    // --- Raeuberleiter: eine Klinkermauer, unten die Pforte, hinten der Riegel.
    for (const e of level.LEITERN ?? []) {
      const x = W.k(e.x), b = W.k(e.breite), oben = boden - W.k(e.hoch), pforte = boden - W.k(K.PFORTE_HOCH);
      this.schild(e.x - 3.5, "raeuberleiter");
      g(TIEFE.hinten).fillStyle(0x2a2124).fillRect(x + 6, pforte, b - 12, boden - pforte);
      const tuer = g(TIEFE.hinten + 0.1);
      planken(tuer, 0, 0, b - 12, boden - pforte);
      tuer.setPosition(x + 6, pforte);
      // Die Mauer ueber der Pforte deckt die Tuer zu, wenn sie hochgeht.
      klinker(g(TIEFE.hinten + 0.2), x, oben, b, pforte - oben);
      klinker(g(TIEFE.hinten + 0.2), x, pforte, 6, boden - pforte);
      klinker(g(TIEFE.hinten + 0.2), x + b - 6, pforte, 6, boden - pforte);
      // Der Riegel hinten: ein Hebel, den man von drinnen sieht.
      g(TIEFE.hinten + 0.3).fillStyle(SCHWARZ).fillRect(x + b + 2, pforte + 40, 16, 8).fillCircle(x + b + 18, pforte + 44, 6);
      fest(x, oben, b, pforte - oben);
      this.sperren.push({ koerper: fest(x, pforte, b, boden - pforte), blatt: tuer, hub: boden - pforte, art: "rollt", y0: pforte, lampen: [] });
    }

    // --- Zwei Platten und ihr Schleusentor.
    const pl = teile["waagplatte"]!;
    for (const e of level.PLATTEN ?? []) {
      this.schild(Math.min(e.a, e.b) - 3.5, "platten");
      // Die Platten liegen im Boden, ihre Oberkante buendig mit dem Gras: Eine Stufe, und
      // sei sie noch so klein, haelt in Arcade wie eine Wand (gemessen: beide blieben davor stehen).
      for (const a of [e.a, e.b])
        szene.add.image(W.k(a), boden - pl.oberkante - 2, "kulisse", "waagplatte").setOrigin(0, 0)
          .setScale(masz * W.k(K.PLATTE_BREIT) / pl.breite, masz).setDepth(0.4);
      this.sperreBauen(e.sperre, boden, fest, 2);
    }

    // --- Doppelpass: Ball, Tor mit Netz, Schleusentor dahinter.
    for (const e of level.PAESSE ?? []) {
      this.schild(e.ball - 3.5, "doppelpass");
      szene.add.image(W.k(e.tor), boden + 4, "kulisse", "tor").setOrigin(0, 1).setScale(masz).setDepth(TIEFE.hinten + 0.4);
      // Nur der Pass-Ball prallt am Netz ab; die Woelfe gehen durchs Tor hindurch.
      const netz = szene.add.rectangle(W.k(e.tor + 2.9), boden - W.k(4), 10, W.k(4)).setOrigin(0, 0).setVisible(false);
      szene.physics.add.existing(netz, true);
      const spot = { x: W.k(e.ball), y: boden - 20 };
      const bild = szene.physics.add.image(spot.x, spot.y, "kulisse", "ball").setScale(masz * 1.15).setDepth(4.5);
      const bk = bild.body as Phaser.Physics.Arcade.Body;
      bk.setCircle(bild.width / 2).setBounce(K.PASS.ABPRALL, K.PASS.ABPRALL).setDragX(K.PASS.REIBUNG).setCollideWorldBounds(true);
      szene.physics.add.collider(bild, tragend);
      szene.physics.add.collider(bild, netz);
      this.baelle.push({ bild, ring: g(4.6), netz, spot });
      if (e.art === "scheune") this.scheunentorBauen(e.sperre, boden, fest);
      else this.sperreBauen(e.sperre, boden, fest, 0);
    }

    // --- Schleusenkammern: Platten auf dem oberen Ufer, zwei hohe Tore, dazwischen der Kahn.
    for (const e of level.KAMMERN ?? []) {
      const yO = W.k(e.oben), yU = W.k(e.unten), krone = W.k(K.KAMMER.TOR_OBEN), br = W.k(K.SPERRE.BREIT);
      const x0 = W.k(e.von), x1 = W.k(e.bis);
      this.schild(Math.min(...e.platten) - 3.5, "schleuse", e.oben);
      for (const a of e.platten)
        szene.add.image(W.k(a), yO - pl.oberkante - 2, "kulisse", "waagplatte").setOrigin(0, 0)
          .setScale(masz * W.k(K.PLATTE_BREIT) / pl.breite, masz).setDepth(0.4);
      // Die Kammerwand unter dem oberen Ufer und die Mauerkrone am unteren Tor: Klinker, wie in Westgrossefehn.
      klinker(g(TIEFE.hinten + 0.5), x0 - W.k(0.6), yO, W.k(0.6), yU - yO + 6);
      klinker(g(TIEFE.hinten + 0.5), x1, yU - 26, W.k(1.2), 26);
      // Hinten die Kammerwand: Wenn das Wasser faellt, sieht man den nassen Klinker.
      const wand = g(TIEFE.hinten + 0.4);
      klinker(wand, x0 + br, yO - 4, x1 - x0 - 2 * br, yU - yO + 8);
      wand.fillStyle(0x000000, 0.35).fillRect(x0 + br, yO - 4, x1 - x0 - 2 * br, yU - yO + 8);
      const wasser = g(-0.5);
      const deck = g(0.3);
      // Der Kammerboden ist ein flacher Kahn: dunkler Rumpf, helle Planken obenauf.
      const lang = x1 - x0 - 2 * br - 8;
      deck.fillStyle(0x3a2a1c).fillRect(0, 4, lang, K.KAMMER.DECK + 10);
      deck.fillStyle(HOLZ).fillRect(0, 0, lang, 8);
      deck.fillStyle(HOLZ_DUNKEL);
      for (let fx = 22; fx < lang; fx += 30) deck.fillRect(fx, 0, 2, 8);
      deck.lineStyle(3, SCHWARZ).strokeRect(0, 0, lang, K.KAMMER.DECK + 14);
      const kb = fest(x0 + br + 4, yO, lang, K.KAMMER.DECK);
      deck.setPosition(x0 + br + 4, yO);
      const lA = this.kammerTorBauen(x0, krone, yU, fest, 2, yO, -1);
      this.kammerTorBauen(x1 - br, krone, yU, fest, 0, yU, 1);
      this.kammern.push({ boden: kb, deck, wasser, lampen: lA });
    }

    // --- Tuerme: oben eine Plattform, auf die man nur mit Raeuberleiter kommt.
    for (const e of level.TUERME ?? []) {
      const x = W.k(e.x), b = W.k(e.breite), oben = boden - W.k(e.hoch);
      this.schild(e.x - 3.5, "raeuberleiter");
      const t = g(TIEFE.hinten + 0.6);
      t.fillStyle(HOLZ_DUNKEL);
      for (const fx of [x + 6, x + b - 18]) t.fillRect(fx, oben, 12, boden - oben + 6);
      t.lineStyle(6, HOLZ_DUNKEL);
      for (let y = oben + 30; y < boden - 30; y += 70)
        t.beginPath().moveTo(x + 12, y).lineTo(x + b - 12, y + 60).moveTo(x + b - 12, y).lineTo(x + 12, y + 60).strokePath();
      t.fillStyle(HOLZ).fillRect(x - 6, oben, b + 12, 16).lineStyle(3, SCHWARZ).strokeRect(x - 6, oben, b + 12, 16);
      // Gelaender und Dach: Holz, wie am Fehntjer Tief.
      t.fillStyle(HOLZ_DUNKEL).fillRect(x - 6, oben - 52, 8, 52).fillRect(x + b - 2, oben - 52, 8, 52).fillRect(x - 6, oben - 52, b + 12, 7);
      t.fillStyle(0x5a3b26).fillTriangle(x - 26, oben - 96, x + b + 26, oben - 96, x + b / 2, oben - 150);
      t.fillStyle(HOLZ_DUNKEL).fillRect(x - 6, oben - 96, 8, 44).fillRect(x + b - 2, oben - 96, 8, 44);
      const p = fest(x - 6, oben, b + 12, 14);
      const pb = p.body as Phaser.Physics.Arcade.StaticBody;
      pb.checkCollision.down = pb.checkCollision.left = pb.checkCollision.right = false;
    }

    // --- Was nur dasteht: Haus des Schleusenwaerters, Museum, Laternen, Kiebitze.
    this.kiebitze = bautenMalen(szene, level, boden);

    this.hinweis = szene.add.text(0, 0, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "22px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 6, align: "center",
    }).setOrigin(0.5, 1).setDepth(TIEFE.text).setVisible(false);
    this.stellen();
  }

  /**
   * EIN TOR DER SCHLEUSENKAMMER, nach Schleuse I in Westgrossefehn (Foto Mai 2025,
   * wissen/2026-12-24-schleuse-westgrossefehn.md): ein dunkles, verwittertes Holztor mit
   * eisernen Baendern und Strebe zwischen zwei Haeuptern aus rotem Klinker mit heller
   * Steinkante. Auf Uferhoehe der Steg mit grauem Stahlgelaender, daneben der weisse
   * Hebelbalken, an dem der Schleusenwaerter das Tor bewegt, und gruen-weisse Poller mit
   * Kette. Das Tor ist hoeher als das echte: So hoch, dass die Raeuberleiter nicht
   * hinueberkommt (KAMMER.TOR_OBEN) - die Haeupter zeigen, wo die Wand aufhoert.
   * Es senkt sich ins Wasser. `seite`: wohin der Hebelbalken zeigt; `ufer`: auf welcher Hoehe
   * Steg, Balken und Poller stehen (oben am oberen Tor, unten am unteren). Gibt die Lampen zurueck.
   */
  private kammerTorBauen(x: number, krone: number, unten: number, fest: (x: number, y: number, b: number, h: number) => Kasten,
                         lampen: number, ufer: number, seite: 1 | -1): Phaser.GameObjects.Arc[] {
    const s = this.szene, b = W.k(K.SPERRE.BREIT), hoch = unten - krone;
    // Das Torblatt: Bohlen, eiserne Baender, eine Strebe von unten nach oben.
    const blatt = s.add.graphics().setDepth(TIEFE.blatt);
    blatt.fillStyle(TOR_HOLZ).fillRect(0, 0, b, hoch);
    blatt.fillStyle(TOR_FUGE);
    for (let fy = 22; fy < hoch; fy += 22) blatt.fillRect(0, fy, b, 2);
    blatt.fillStyle(EISEN);
    for (let fy = 30; fy < hoch - 10; fy += 70) blatt.fillRect(0, fy, b, 6);
    for (let fy = 30; fy + 70 < hoch; fy += 70)
      blatt.lineStyle(4, EISEN).beginPath().moveTo(3, fy + 70).lineTo(b - 3, fy + 6).strokePath();
    blatt.lineStyle(3, SCHWARZ).strokeRect(0, 0, b, hoch);
    blatt.setPosition(x, krone);
    // Die Haeupter: Klinker mit Steinkante, vor dem Wolf, schmal genug, dass er sichtbar bleibt.
    const v = s.add.graphics().setDepth(TIEFE.vorn);
    for (const px of [x - 16, x + b]) {
      klinker(v, px, krone - 14, 16, hoch + 14);
      v.fillStyle(STEINKANTE).fillRect(px - 3, krone - 22, 22, 9).lineStyle(2, SCHWARZ).strokeRect(px - 3, krone - 22, 22, 9);
    }
    // Der Steg auf dem Tor, Stahlgelaender in Grau - nur zur Ansicht, er traegt nicht. Er gehoert
    // zum Torblatt: Geht das Tor auf, ist auch der Steg weg, und der Weg ist frei.
    const sy = ufer - krone;
    blatt.fillStyle(0x6d747c).fillRect(-26, sy - 8, b + 52, 8);
    blatt.fillStyle(GELAENDER).fillRect(-26, sy - 56, b + 52, 5).fillRect(-26, sy - 32, b + 52, 4);
    for (const fx of [-26, -6, b + 1, b + 21]) blatt.fillRect(fx, sy - 56, 5, 50);
    // Der Hebelbalken: weiss, flach ueber dem Ufer, am Ende ein dunkles Gegengewicht.
    const hb = s.add.graphics().setDepth(TIEFE.hinten + 0.65);
    const x0 = seite < 0 ? x : x + b, x1 = x0 + seite * W.k(3.2);
    const balken = () => hb.beginPath().moveTo(x0, ufer - 44).lineTo(x1, ufer - 30).lineTo(x1, ufer - 22).lineTo(x0, ufer - 34).closePath();
    balken(); hb.fillStyle(0xf2f2ee).fillPath();
    balken(); hb.lineStyle(2, SCHWARZ).strokePath();
    hb.fillStyle(0x3b3f45).fillRect(Math.min(x1, x1 - seite * 14) - 2, ufer - 34, 18, 16);
    // Poller mit Kette am Ufer: gruen, oben weiss.
    const po = s.add.graphics().setDepth(TIEFE.hinten + 0.6);
    const poller = [1.4, 2.6, 3.8].map((d) => x0 + seite * W.k(d));
    for (const px of poller) {
      po.fillStyle(0x24503a).fillRect(px - 4, ufer - 30, 8, 30);
      po.fillStyle(0xffffff).fillRect(px - 4, ufer - 34, 8, 8);
    }
    po.lineStyle(2, 0xd8d8d8);
    for (let k = 0; k + 1 < poller.length; k++) {
      const a = poller[k]!, e = poller[k + 1]!, m = (a + e) / 2;
      po.beginPath().moveTo(a, ufer - 24).lineTo(m, ufer - 15).lineTo(e, ufer - 24).strokePath();
    }
    // Die Lampen der Platten oben auf dem Haupt, gross genug, dass man sie sieht.
    // Ein Signalkasten auf dem Tor, wie eine Ampel quer: je Platte eine Lampe.
    if (lampen) v.fillStyle(SCHWARZ).fillRoundedRect(x + b / 2 - 14 * lampen - 6, krone - 62, 28 * lampen + 12, 34, 8)
      .fillRect(x + b / 2 - 3, krone - 30, 6, 10);
    const l = Array.from({ length: lampen }, (_, i) =>
      s.add.circle(x + b / 2 + (i - (lampen - 1) / 2) * 28, krone - 45, 11, LAMPE_AUS).setStrokeStyle(2, 0x5b616a).setDepth(TIEFE.vorn + 0.1));
    this.sperren.push({ koerper: fest(x, krone, b, hoch), blatt, hub: hoch, art: "senkt", y0: krone, lampen: l });
    return l;
  }

  /**
   * DAS SCHEUNENTOR DES MUSEUMS: zwei gruene Fluegel in weissem Rahmen, daruber ein
   * Oberlicht, wie an der Scheune in Westgrossefehn. Es dreht sich nach einem Doppelpass auf.
   */
  private scheunentorBauen(xk: number, boden: number, fest: (x: number, y: number, b: number, h: number) => Kasten): void {
    const s = this.szene, mitte = W.k(xk + K.SPERRE.BREIT / 2), halb = W.k(1.3), hoch = W.k(4.2), oben = boden - hoch;
    const rahmen = s.add.graphics().setDepth(TIEFE.hinten + 0.8);
    rahmen.fillStyle(0x2a1d18).fillRect(mitte - halb, oben, 2 * halb, hoch);
    rahmen.fillStyle(0xffffff).fillRect(mitte - halb - 10, oben - 10, 2 * halb + 20, 10)
      .fillRect(mitte - halb - 10, oben, 10, hoch).fillRect(mitte + halb, oben, 10, hoch);
    rahmen.fillStyle(0xffffff).fillCircle(mitte, oben - 10, halb * 0.7).fillStyle(0x9fc3d4).fillCircle(mitte, oben - 10, halb * 0.6);
    rahmen.fillStyle(0xffffff).fillRect(mitte - halb, oben - 12, 2 * halb, 6);
    const fluegel = (rechts: boolean) => {
      const f = s.add.graphics().setDepth(TIEFE.hinten + 0.9);
      const w = rechts ? -halb : halb;
      f.fillStyle(SCHEUNE_GRUEN).fillRect(Math.min(0, w), 0, halb, hoch);
      f.fillStyle(0x163a28);
      for (let fx = 12; fx < halb - 6; fx += 14) f.fillRect(rechts ? -fx - 2 : fx, 0, 2, hoch);
      f.lineStyle(6, 0x163a28).beginPath().moveTo(0, hoch * 0.15).lineTo(w, hoch * 0.45).moveTo(0, hoch * 0.6).lineTo(w, hoch * 0.9).strokePath();
      f.lineStyle(3, SCHWARZ).strokeRect(Math.min(0, w), 0, halb, hoch);
      f.setPosition(rechts ? mitte + halb : mitte - halb, oben);
      return f;
    };
    const links = fluegel(false), rechts = fluegel(true);
    s.add.text(mitte, oben - halb * 0.75 - 26, "Museum", {
      fontFamily: "Georgia, serif", fontSize: "26px", fontStyle: "bold", color: "#18181b",
      backgroundColor: "#f2ead8", padding: { x: 10, y: 3 } }).setOrigin(0.5, 1).setDepth(TIEFE.hinten + 0.9);
    this.sperren.push({ koerper: fest(W.k(xk), oben, W.k(K.SPERRE.BREIT), hoch), blatt: links, blatt2: rechts,
      hub: hoch, art: "fluegel", y0: oben, lampen: [] });
  }

  /** Ein Schleusentor: zwei Pfosten, ein Blatt, das im Boden versinkt, und so viele Lampen wie Platten. */
  private sperreBauen(xk: number, boden: number, fest: (x: number, y: number, b: number, h: number) => Kasten, lampen: number): void {
    const x = W.k(xk), b = W.k(K.SPERRE.BREIT), hoch = W.k(K.SPERRE.HOCH), oben = boden - hoch;
    const blatt = this.szene.add.graphics().setDepth(TIEFE.blatt);
    planken(blatt, 0, 0, b, hoch);
    blatt.setPosition(x, oben);
    const pfosten = this.szene.add.graphics().setDepth(TIEFE.vorn);
    pfosten.fillStyle(SCHWARZ).fillRect(x - 12, oben - 30, 12, hoch + 30).fillRect(x + b, oben - 30, 12, hoch + 30)
      .fillRect(x - 12, oben - 30, b + 24, 10);
    pfosten.fillStyle(HOLZ_DUNKEL).fillRect(x - 9, oben - 27, 6, hoch + 27).fillRect(x + b + 3, oben - 27, 6, hoch + 27);
    const l = Array.from({ length: lampen }, (_, i) =>
      this.szene.add.circle(x + b / 2 + (i - (lampen - 1) / 2) * 26, oben - 48, 10, LAMPE_AUS).setStrokeStyle(3, SCHWARZ).setDepth(TIEFE.vorn));
    this.sperren.push({ koerper: fest(x, oben, b, hoch), blatt, hub: hoch, art: "senkt", y0: oben, lampen: l });
  }

  /**
   * DAS SCHILD VOR JEDER STELLE: ein Pfahl, eine weisse Tafel im Stickerstil,
   * darauf die Stelle aus zwei echten Woelfen nachgestellt, darunter ein Wort.
   */
  private schild(xk: number, art: "raeuberleiter" | "platten" | "doppelpass" | "schleuse", zeile = this.level.BODEN_ZEILE): void {
    const s = this.szene, boden = W.k(zeile), x = W.k(xk), bb = 150, bh = 132, oben = boden - 230;
    const g = s.add.graphics().setDepth(TIEFE.schild);
    g.fillStyle(HOLZ_DUNKEL).fillRect(x - 6, oben + bh - 4, 12, boden - oben - bh + 8);
    g.fillStyle(0xffffff).lineStyle(5, SCHWARZ).fillRoundedRect(x - bb / 2, oben, bb, bh, 14).strokeRoundedRect(x - bb / 2, oben, bb, bh, 14);
    const info = s.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    const wolf = (dx: number, fuss: number, bild: string, gross = 0.36, links = false) =>
      s.add.image(x + dx, oben + fuss, "wolf", bild).setOrigin(info.anker.x, info.anker.y)
        .setScale(gross / info.zoom).setFlipX(links).setDepth(TIEFE.schild + 0.1);
    const zier = s.add.graphics().setDepth(TIEFE.schild + 0.05);
    if (art === "raeuberleiter") {
      zier.fillStyle(KLINKER).fillRect(x + 34, oben + 30, 26, 70);
      wolf(-14, 100, "hocke-02");
      wolf(-8, 72, "abdruck-02", 0.36, false);
      zier.lineStyle(4, 0xbf0b02).beginPath().moveTo(x + 2, oben + 34).lineTo(x + 24, oben + 18).strokePath()
        .fillStyle(0xbf0b02).fillTriangle(x + 30, oben + 14, x + 18, oben + 14, x + 26, oben + 26);
    } else if (art === "schleuse") {
      // Zwei Platten, dann beide im Kahn, und es geht hinunter.
      zier.fillStyle(0x8a9099).fillRect(x - 66, oben + 98, 30, 6).fillRect(x - 30, oben + 98, 30, 6);
      zier.fillStyle(WASSER_KAMMER).fillRect(x + 6, oben + 84, 56, 22);
      zier.fillStyle(HOLZ).fillRect(x + 8, oben + 78, 52, 8);
      wolf(-50, 98, "idle-00", 0.28);
      wolf(-16, 98, "idle-00", 0.28, true);
      wolf(22, 78, "idle-00", 0.24);
      wolf(46, 78, "idle-00", 0.24, true);
      zier.lineStyle(4, 0xbf0b02).beginPath().moveTo(x + 66, oben + 16).lineTo(x + 66, oben + 46).strokePath()
        .fillStyle(0xbf0b02).fillTriangle(x + 58, oben + 44, x + 74, oben + 44, x + 66, oben + 56);
    } else if (art === "platten") {
      zier.fillStyle(0x8a9099).fillRect(x - 62, oben + 98, 40, 7).fillRect(x - 6, oben + 98, 40, 7);
      zier.fillStyle(HOLZ).fillRect(x + 44, oben + 22, 14, 82);
      wolf(-42, 98, "idle-00");
      wolf(14, 98, "idle-00", 0.36, true);
      zier.fillStyle(LAMPE_AN).lineStyle(2, SCHWARZ).fillCircle(x + 45, oben + 14, 6).fillCircle(x + 59, oben + 14, 6)
        .strokeCircle(x + 45, oben + 14, 6).strokeCircle(x + 59, oben + 14, 6);
    } else {
      wolf(-44, 100, "schuss-05");
      wolf(30, 100, "idle-00", 0.36, true);
      zier.lineStyle(4, 0xbf0b02).beginPath().arc(x - 6, oben + 98, 34, Math.PI * 1.15, Math.PI * 1.85).strokePath();
      s.add.image(x - 6, oben + 58, "kulisse", "ball").setScale(0.5).setDepth(TIEFE.schild + 0.1);
    }
    s.add.text(x, oben + bh - 6, { raeuberleiter: "Räuberleiter", platten: "Zwei Platten", doppelpass: "Doppelpass", schleuse: "Schleuse" }[art], {
      fontFamily: "system-ui, sans-serif", fontSize: "17px", fontStyle: "bold", color: "#18181b" })
      .setOrigin(0.5, 1).setDepth(TIEFE.schild + 0.1);
  }

  /** Zieht der Raeuberleiter-Schwung diesen Wolf noch hoch? Dann kuerzt Loslassen den Sprung nicht. */
  schwingt(nr: number): boolean { return (this.stand.schwung[nr] ?? 0) > 0; }

  /**
   * Ein Schritt aller Stellen. Vor `bewegen` der Szene: Wer jetzt Schwung
   * bekommt, dem kuerzt das Loslassen der Taste im selben Schritt nichts.
   * Gibt zurueck, wer gerade vom Kopf des anderen abgesprungen ist.
   */
  schritt(dt: number, uhr: number, lagen: readonly KoopLage[]): number[] {
    const L = this.level, st = this.stand, boden = L.BODEN_ZEILE;
    for (let i = 0; i < st.schwung.length; i++) st.schwung[i] = Math.max(0, st.schwung[i]! - dt);
    const lebend = lagen.filter((l) => l.lebt);

    // --- Raeuberleiter, ueberall im Koop-Level.
    const hoch: number[] = [];
    for (const u of lebend) for (const o of lebend) {
      if (o === u || hoch.includes(o.nr)) continue;
      const ok = o.koerper;
      if (K.raeuberleiter({ x: u.koerper.center.x, kopf: u.koerper.top, hockt: u.hockt, amBoden: u.amBoden },
        { x: ok.center.x, fuss: ok.bottom, fussVorher: ok.bottom - ok.deltaY(), vy: ok.velocity.y })) {
        ok.setVelocityY(-K.RAEUBER.SCHWUNG);
        st.schwung[o.nr] = K.RAEUBER.HALTEN;
        hoch.push(o.nr);
      }
    }

    let n = 0;
    const drin = (von: number) => lebend.some((l) => l.koerper.right > W.k(von) - 4 && l.koerper.left < W.k(von + K.SPERRE.BREIT) + 4);
    // --- Pforten: einer drinnen am Riegel, und sie ist offen.
    for (const e of L.LEITERN ?? []) {
      const s = st.sperren[n++]!;
      if (lebend.some((l) => K.amRiegel(e, l.koerper.center.x, l.amBoden))) s.offen = true;
      K.sperreSchritt(s, false, false, dt);
    }
    // --- Platten: beide besetzt, das Tor geht auf. Sind alle durch, bleibt es offen.
    for (const e of L.PLATTEN ?? []) {
      const s = st.sperren[n++]!;
      const besetzt = [e.a, e.b].map((a) => lebend.some((l) => K.aufPlatte(a, l.koerper.center.x, l.amBoden,
        Math.abs(l.koerper.bottom - W.k(boden)) < 6)));
      const sp = this.sperren[n - 1]!;
      sp.lampen.forEach((lampe, j) => lampe.setFillStyle(besetzt[j] ? LAMPE_AN : LAMPE_AUS));
      if (lebend.length && lebend.every((l) => l.koerper.left > W.k(e.sperre + K.SPERRE.BREIT + 0.5))) s.offen = true;
      K.sperreSchritt(s, besetzt[0]! && besetzt[1]!, drin(e.sperre), dt);
    }
    // --- Doppelpass.
    for (const [i, e] of (L.PAESSE ?? []).entries()) {
      const s = st.sperren[n++]!, p = st.paesse[i]!, b = this.baelle[i]!, bk = b.bild.body as Phaser.Physics.Arcade.Body;
      if (!p.treffer && K.imTor(e.tor, boden, bk.center.x, bk.center.y)) {
        if (K.passZaehlt(p, uhr)) {
          p.treffer = true; s.offen = true; p.letzter = -1; p.vorletzter = -1;
          this.sagen(W.k(e.tor + 1.6), "Doppelpass – Tor!", uhr, 2.5);
          this.zurueck(b); p.ruhe = 0;
        } else {
          bk.setVelocity(-Math.max(120, Math.abs(bk.velocity.x) * 0.6), -160);
          this.sagen(W.k(e.tor + 1.6), "Erst zuspielen,\ndann ins Tor!", uhr, 2.5);
          p.letzter = -1; p.vorletzter = -1;
        }
      }
      const liegt = bk.onFloor() && Math.abs(bk.velocity.x) < 5;
      p.ruhe = liegt && Math.abs(b.bild.x - b.spot.x) > W.KACHEL ? p.ruhe + dt : 0;
      if (p.ruhe > K.PASS.RUHE || b.bild.y > W.k(boden + 3)) { this.zurueck(b); p.ruhe = 0; }
      K.sperreSchritt(s, false, false, dt);
      // Der Ring zeigt, wer zuletzt getreten hat - in seiner Farbe; nach einem Zuspiel beide.
      const frisch = (t: number) => uhr - t <= K.PASS.ZEIT;
      b.ring.clear().setPosition(b.bild.x, b.bild.y);
      // Ohne frischen Tritt ein gelber Ring: Das ist der Ball zum Zuspielen, kein Ball zum Wegtreten.
      if (p.letzter >= 0 && frisch(p.tLetzter)) b.ring.lineStyle(5, this.farben[p.letzter] ?? SCHWARZ).strokeCircle(0, 0, 24);
      else if (!p.treffer) b.ring.lineStyle(4, PASS_GELB).strokeCircle(0, 0, 24);
      if (K.passZaehlt(p, uhr)) b.ring.lineStyle(5, this.farben[p.vorletzter] ?? SCHWARZ).strokeCircle(0, 0, 30);
    }
    // --- Schleusenkammern.
    for (const [i, e] of (L.KAMMERN ?? []).entries()) {
      const a = st.sperren[n++]!, b = st.sperren[n++]!, k = st.kammern[i]!;
      const deckVorher = W.k(K.kammerBoden(e, k));
      const besetzt = e.platten.map((p) => lebend.some((l) => K.aufPlatte(p, l.koerper.center.x, l.amBoden,
        Math.abs(l.koerper.bottom - W.k(e.oben)) < 6)));
      this.kammern[i]!.lampen.forEach((lampe, j) => lampe.setFillStyle(besetzt[j] ? LAMPE_AN : LAMPE_AUS));
      const anBord = (l: KoopLage) => K.inKammer(e, l.koerper.center.x) && l.amBoden && Math.abs(l.koerper.bottom - deckVorher) < 8;
      const drinnen = lebend.filter((l) => K.inKammer(e, l.koerper.center.x));
      const alleDa = lebend.length === st.schwung.length;
      const los = K.kammerSchritt(k, a, b, {
        platten: besetzt[0]! && besetzt[1]!,
        innen: !(alleDa && drinnen.length === lebend.length)
          && drinnen.some((l) => l.koerper.center.x < W.k(e.von + K.SPERRE.BREIT + 0.3 + K.KAMMER.INNEN)),
        alleAnBord: alleDa && lebend.every(anBord),
        unterA: drin(e.von), unterB: drin(e.bis - K.SPERRE.BREIT),
        alleOben: lebend.length > 0 && lebend.every((l) => l.koerper.center.x < W.k(e.von)),
      }, dt);
      if (los) this.sagen(W.k((e.von + e.bis) / 2), "Alle an Bord!", uhr, 2.5);
      const dy = W.k(K.kammerBoden(e, k)) - deckVorher;
      if (dy !== 0) for (const l of lebend) if (anBord(l)) l.nehmen?.(0, dy);
    }
    kiebitzeStellen(this.kiebitze, lagen.map((l) => l.koerper.center.x), uhr);
    if (this.hinweis.visible && uhr > this.hinweisBis) this.hinweis.setVisible(false);
    this.stellen();
    return hoch;
  }

  /** Ein Tritt von Wolf `nr`: Liegt ein Pass-Ball in Reichweite, wird er zugespielt. */
  tritt(nr: number, uhr: number, blick: number, inReichweite: (x: number, y: number) => boolean): void {
    for (const [i, b] of this.baelle.entries()) {
      if (!inReichweite(b.bild.x, b.bild.y)) continue;
      (b.bild.body as Phaser.Physics.Arcade.Body).setVelocity(blick * K.PASS.TEMPO, -K.PASS.HUB);
      this.stand.paesse[i]!.ruhe = 0;
      K.passGetreten(this.stand.paesse[i]!, nr, uhr);
    }
  }

  getrennt(xa: number, xb: number): number | null { return K.getrennt(this.level, this.stand, xa, xb); }
  grenze(x: number): number { return K.grenze(this.level, this.stand, x); }

  /**
   * Wohin eine Blase fliegt, wenn ein geschlossenes Tor sie vom anderen trennt:
   * vor das Tor, auf ihrer Seite. Sonst kaeme man in der Blase hinueber, und
   * die Stelle waere keine mehr. Null, wenn nichts trennt.
   */
  wartepunkt(x: number, anderer: number): { x: number; y: number } | null {
    const g = this.getrennt(x, anderer);
    if (g === null) return null;
    const lage = K.sperrenLage(this.level).find((t) => W.k(t.von) === g)!;
    const zeile = (x < g ? lage.links : lage.rechts) ?? this.level.BODEN_ZEILE;
    return x < g ? { x: g - W.k(1.5), y: W.k(zeile - 1) } : { x: W.k(lage.bis) + W.k(1.5), y: W.k(zeile - 1) };
  }

  /** Nach dem Laden eines Spielstands: Bilder aus dem Stand stellen. */
  nachLaden(): void { this.stellen(); }

  private zurueck(b: Ball): void {
    b.bild.setPosition(b.spot.x, b.spot.y).setRotation(0);
    (b.bild.body as Phaser.Physics.Arcade.Body).reset(b.spot.x, b.spot.y);
  }

  private sagen(x: number, text: string, uhr: number, dauer: number, zeile = this.level.BODEN_ZEILE - 4.6): void {
    this.hinweis.setText(text).setPosition(x, W.k(zeile)).setVisible(true);
    this.hinweisBis = uhr + dauer;
  }

  /** Torblaetter und Koerper nach dem Stand. */
  private stellen(): void {
    for (const [i, sp] of this.sperren.entries()) {
      const s = this.stand.sperren[i]!;
      if (sp.art === "senkt") sp.blatt.y = sp.y0 + s.auf * sp.hub * 0.97;
      else if (sp.art === "fluegel") { sp.blatt.setScale(Math.max(0.12, 1 - s.auf), 1); sp.blatt2?.setScale(Math.max(0.12, 1 - s.auf), 1); }
      else sp.blatt.setScale(1, Math.max(0.02, 1 - s.auf));
      const kb = sp.koerper.body as Phaser.Physics.Arcade.StaticBody;
      const zu = !K.durchlaessig(s);
      if (kb.enable !== zu) kb.enable = zu;
    }
    // Der Kammerboden und das Wasser darunter stehen, wo der Stand sie hat.
    for (const [i, e] of (this.level.KAMMERN ?? []).entries()) {
      const km = this.kammern[i]!, y = W.k(K.kammerBoden(e, this.stand.kammern[i]!));
      if (km.boden.y !== y) {
        km.boden.y = y;
        (km.boden.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      }
      km.deck.y = y;
      const x0 = W.k(e.von + K.SPERRE.BREIT), x1 = W.k(e.bis - K.SPERRE.BREIT);
      km.wasser.clear().fillStyle(WASSER_KAMMER).fillRect(x0, y + 8, x1 - x0, W.k(e.unten + 1) - y - 8)
        .fillStyle(0x6f8f86).fillRect(x0, y + 8, x1 - x0, 4);
    }
  }
}

/** Senkrechte Bretter mit dunklen Fugen und zwei Querriegeln - Tuer und Torblatt. */
function planken(g: Grafik, x: number, y: number, b: number, h: number): void {
  g.fillStyle(HOLZ).fillRect(x, y, b, h);
  g.fillStyle(HOLZ_DUNKEL);
  for (let fx = x + 14; fx < x + b - 4; fx += 14) g.fillRect(fx, y, 2, h);
  g.fillRect(x, y + h * 0.2, b, 6).fillRect(x, y + h * 0.72, b, 6);
  g.lineStyle(4, SCHWARZ).strokeRect(x, y, b, h);
}

/** Ostfriesischer Klinker: rote Steine im Verband, helle Fugen, dunkler Rand. */
function klinker(g: Grafik, x: number, y: number, b: number, h: number): void {
  g.fillStyle(FUGE).fillRect(x, y, b, h);
  g.fillStyle(KLINKER);
  for (let r = 0, ry = y; ry < y + h; r++, ry += 12)
    for (let sx = x - (r % 2 ? 12 : 0); sx < x + b; sx += 24) {
      const a = Math.max(x, sx + 1), e = Math.min(x + b, sx + 23);
      if (e > a) g.fillRect(a, ry + 1, e - a, Math.min(10, y + h - ry - 1));
    }
  if (b > 12) g.lineStyle(4, SCHWARZ).strokeRect(x, y, b, h);
}
