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
import { EINWEG_DICKE, type Teile } from "../logik/auflage.js";
import { fluegelWinkel } from "../logik/schraegen.js";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";
import { bautenMalen, kiebitzeStellen, type Kiebitz } from "./koop-bauten.js";
import { muehleMalen, type MuehlenBild } from "./muehle-bild.js";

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
/** Wallheckenland: Erde des Walls, Grasnarbe, Eiche, das verzinkte Gatter, die Tuer des Gulfhofs. */
const ERDE = 0x6b4a2e, ERDE_DUNKEL = 0x4f3520, GRAS = 0x5f9a3c, GRAS_DUNKEL = 0x467a2c, EICHE_LAUB = 0x5d8f3a, EICHE_DUNKEL = 0x467a2e,
  EICHE_STAMM = 0x5a4330, ZINK = 0xb8c0c4, HOF_GRUEN = 0x2f5b3a, HEU = 0xd9b85a, HEU_DUNKEL = 0xb8963c;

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
/** Ein Sackaufzug im Bild: die beiden Koerbe (Koerper und Bild) und das Seil. */
interface Aufzug { a: Kasten; b: Kasten; bildA: Grafik; bildB: Grafik; seil: Grafik; gesagt: boolean }
/** Eine gemalte Muehle (ADR 0089): Nummer in MUEHLEN, ihr Kreuz und ihre Windrose. */
interface Muehle extends MuehlenBild { nr: number }

export class KoopStellen {
  stand: K.KoopStand;
  readonly baelle: Ball[] = [];
  private sperren: Sperre[] = [];
  private kammern: Kammer[] = [];
  private kiebitze: Kiebitz[] = [];
  private aufzuege: Aufzug[] = [];
  private muehlen: Muehle[] = [];
  private bremsLampen: Phaser.GameObjects.Arc[] = [];
  private bremseGesagt = false;
  private uhr = 0;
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
      this.schild(e.x - 3.5, "raeuberleiter", level.BODEN_ZEILE, e.art === "wallhecke");
      if (e.art === "wallhecke") {
        const tor = wallheckeBauen(szene, x, b, oben, pforte, boden);
        fest(x, oben, b, pforte - oben);
        this.sperren.push({ koerper: fest(x, pforte, b, boden - pforte), blatt: tor, hub: boden - pforte, art: "fluegel", y0: pforte, lampen: [] });
        continue;
      }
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
      if (e.art === "gatter") this.gatterBauen(e.sperre, boden, fest);
      else this.sperreBauen(e.sperre, boden, fest, 2);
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
      else if (e.art === "hof") this.hoftorBauen(e.sperre, boden, fest);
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
      if (e.art === "heuboden" || e.art === "baumhaus" || e.art === "strohmiete") {
        if (e.art === "heuboden") heubodenMalen(g(TIEFE.hinten + 0.6), x, b, oben, boden);
        else if (e.art === "strohmiete") strohmieteMalen(g(TIEFE.hinten + 0.6), x, b, oben, boden);
        else baumhausMalen(g(TIEFE.hinten - 0.2), g(TIEFE.hinten + 0.6), x, b, oben, boden);
        const p = fest(x - 6, oben, b + 12, 14);
        const pb = p.body as Phaser.Physics.Arcade.StaticBody;
        pb.checkCollision.down = pb.checkCollision.left = pb.checkCollision.right = false;
        continue;
      }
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

    // --- In der Muehle (ADR 0089): Bretterboeden, Waende, Tueren mit Riegel.
    const einweg = (x: number, y: number, b: number, h: number = EINWEG_DICKE): Kasten => {
      const r = fest(x, y, b, h);
      const rb = r.body as Phaser.Physics.Arcade.StaticBody;
      rb.checkCollision.down = rb.checkCollision.left = rb.checkCollision.right = false;
      return r;
    };
    // Die Tuer mit Riegel aus dem Levelmaker: ueber ihr eine Mauer, so breit und hoch wie die der Raeuberleiter, darunter
    // der Durchgang. Gemalt wie die Raeuberleiter: Klinker bis auf Hoehe der Pforte, an den Seiten ein Streifen davon,
    // darunter die Tuer ueber die ganze Breite. Der Koerper der Tuer steht vorn und ist TUER_HOCH hoch wie jede Tuer,
    // dahinter ist der Durchgang frei; ein Wolf geht auch unter der Pforte hindurch, nur Springen sieht man darin nicht.
    const torMauer = (e: K.TuerEintrag) => (level.WAENDE ?? []).find(([von, bis, , unten]) => K.eigeneTuer(level, e)
      && Math.abs(e.zeile - K.TUER_HOCH - unten) < 0.01 && von >= e.x - 0.01 && von <= e.x + 0.1 && bis - e.x > K.SPERRE.BREIT + 1);
    const tore = new Map((level.TUEREN ?? []).map((e) => [e, torMauer(e)] as const));
    for (const w of level.WAENDE ?? []) {
      const [von, bis, oben, unten] = w;
      const x = W.k(von), y = W.k(oben), b = W.k(bis - von), h = W.k(unten - oben);
      const tor = [...tore].find(([, m]) => m === w)?.[0];
      if (tor) {
        const x0 = W.k(tor.x), b0 = x + b - x0, boden = W.k(tor.zeile), pforte = boden - W.k(K.PFORTE_HOCH);
        g(TIEFE.hinten).fillStyle(0x2a2124).fillRect(x0 + 6, pforte, b0 - 12, boden - pforte);
        klinker(g(TIEFE.hinten + 0.8), x0, y, b0, pforte - y);
        klinker(g(TIEFE.hinten + 0.8), x0, pforte, 6, boden - pforte);
        klinker(g(TIEFE.hinten + 0.8), x0 + b0 - 6, pforte, 6, boden - pforte);
      }
      // Aussen Backstein bis zum Boden, innen Holz.
      else if (unten >= level.BODEN_ZEILE && unten - oben > 8) klinker(g(TIEFE.hinten + 0.8), x, y, b, h);
      else planken(g(TIEFE.hinten + 0.8), x, y, b, h);
      fest(x, y, b, h);
    }
    for (const [von, bis, zeile] of level.BOEDEN ?? []) {
      bretter(g(TIEFE.hinten + 0.85), W.k(von), W.k(zeile), W.k(bis - von));
      einweg(W.k(von), W.k(zeile), W.k(bis - von));
    }
    for (const e of level.TUEREN ?? []) {
      const x = W.k(e.x), b = W.k(K.SPERRE.BREIT), unten = W.k(e.zeile), oben = unten - W.k(K.TUER_HOCH);
      if (K.eigeneTuer(level, e)) this.schild(e.x - 3.5, "tuer");
      const mauer = tore.get(e);
      // Unter einer Mauer reicht das Bild der Tuer ueber den ganzen Durchgang; sonst steht sie in ihrer Wand.
      const tx = mauer ? x + 6 : x, tb = mauer ? W.k(mauer[1]) - x - 12 : b, ty = mauer ? unten - W.k(K.PFORTE_HOCH) : oben;
      if (!mauer) g(TIEFE.hinten + 0.9).fillStyle(0x2a2124).fillRect(x - 4, oben - 4, b + 8, unten - oben + 4);
      const tuer = g(TIEFE.hinten + 0.95);
      tuer.fillStyle(SCHEUNE_GRUEN).fillRect(0, 0, tb, unten - ty);
      tuer.fillStyle(0x2f6a4b);
      for (let fy = 12; fy < unten - ty - 6; fy += 16) tuer.fillRect(4, fy, tb - 8, 3);
      tuer.lineStyle(3, SCHWARZ).strokeRect(0, 0, tb, unten - ty);
      tuer.setPosition(tx, ty);
      // Der Riegel: ein Hebel mit roter Kugel, wo man ihn umlegt.
      const rx = W.k(e.riegel + 0.5), ry = W.k(e.riegelZeile ?? e.zeile);
      g(TIEFE.hinten + 0.95).fillStyle(HOLZ_DUNKEL).fillRect(rx - 5, ry - 54, 10, 54).fillRect(rx - 16, ry - 6, 32, 6)
        .fillStyle(0xbf0b02).lineStyle(2, SCHWARZ).fillCircle(rx, ry - 58, 8).strokeCircle(rx, ry - 58, 8);
      this.sperren.push({ koerper: fest(x, oben, b, unten - oben), blatt: tuer, hub: unten - oben, art: "rollt", y0: oben, lampen: [] });
    }
    // --- Sackaufzuege: zwei Koerbe, oben eine Rolle, das Seil dazwischen.
    for (const e of level.AUFZUEGE ?? []) {
      this.schild(e.schild ?? e.b - 3.5, "sackaufzug", e.unten);
      const korb = () => {
        const k = g(TIEFE.hinten + 1);
        const b = W.k(K.AUFZUG.BREIT), d = W.k(K.AUFZUG.DICKE);
        k.fillStyle(HOLZ).fillRect(0, 0, b, d).fillStyle(HOLZ_DUNKEL);
        for (let fx = 20; fx < b; fx += 24) k.fillRect(fx, 0, 2, d);
        k.lineStyle(3, SCHWARZ).strokeRect(0, 0, b, d);
        // Zwei Seile vom Korb nach oben bis zum Buegel.
        k.lineStyle(3, 0xc9b48a).beginPath().moveTo(6, 0).lineTo(b / 2, -W.k(1.6)).lineTo(b - 6, 0).strokePath();
        return k;
      };
      const d = W.k(K.AUFZUG.DICKE);
      const a = einweg(W.k(e.a), W.k(e.oben), W.k(K.AUFZUG.BREIT), d), b = einweg(W.k(e.b), W.k(e.unten), W.k(K.AUFZUG.BREIT), d);
      // Oben ein Balken mit einer Rolle ueber jedem Korb; das Seil laeuft von einer zur anderen.
      const ry = W.k(e.oben - 4.2), mA = W.k(e.a + K.AUFZUG.BREIT / 2), mB = W.k(e.b + K.AUFZUG.BREIT / 2);
      const balken = g(TIEFE.hinten + 0.9).fillStyle(HOLZ_DUNKEL).fillRect(Math.min(mA, mB) - 30, ry - 30, Math.abs(mA - mB) + 60, 12);
      for (const m of [mA, mB]) balken.fillStyle(HOLZ).lineStyle(3, SCHWARZ).fillCircle(m, ry - 18, 16).strokeCircle(m, ry - 18, 16);
      this.aufzuege.push({ a, b, bildA: korb(), bildB: korb(), seil: g(TIEFE.hinten + 0.92), gesagt: false });
    }
    // --- Fluegelbremse: die Platte, und der Ast der Trauerweide, von dem der Fluegel abholt.
    for (const e of level.BREMSEN ?? []) {
      this.schild(e.platte - 3.5, "bremse");
      szene.add.image(W.k(e.platte), boden - pl.oberkante - 2, "kulisse", "waagplatte").setOrigin(0, 0)
        .setScale(masz * W.k(K.PLATTE_BREIT) / pl.breite, masz).setDepth(0.4);
      // Eine Lampe zeigt, ob die Bremse geloest ist.
      g(TIEFE.hinten).fillStyle(HOLZ_DUNKEL).fillRect(W.k(e.platte + 3.2), boden - W.k(2), 10, W.k(2));
      this.bremsLampen.push(szene.add.circle(W.k(e.platte + 3.2) + 5, boden - W.k(2) - 8, 9, LAMPE_AUS)
        .setStrokeStyle(2, SCHWARZ).setDepth(TIEFE.hinten + 0.1));
      const [av, ab, az] = e.ast;
      weide(g(TIEFE.hinten - 0.3), W.k(av), W.k(ab), W.k(az), boden);
      einweg(W.k(av), W.k(az), W.k(ab - av));
    }
    for (const [nr, m] of (level.MUEHLEN ?? []).entries())
      if (m.gemalt) this.muehlen.push({ nr, ...muehleMalen(szene, m, boden) });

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

  /**
   * DIE GROSSE TUER DES GULFHOFS: zwei dunkelgruene Fluegel mit weissem Rahmen unter einem flachen
   * Bogen im Klinkergiebel, darueber das Uhlenloch. So sieht man sie an den Hoefen um Strackholt
   * (wissen/2026-12-30-wallhecken-strackholt.md). Der Giebel reicht so hoch wie das Schleusentor
   * (SPERRE.HOCH): Auch die Raeuberleiter kommt nicht hinueber. Nach dem Doppelpass dreht sie auf.
   */
  private hoftorBauen(xk: number, boden: number, fest: (x: number, y: number, b: number, h: number) => Kasten): void {
    const s = this.szene, mitte = W.k(xk + K.SPERRE.BREIT / 2), halb = W.k(1.45), hoch = W.k(4.1), oben = boden - hoch;
    const giebel = boden - W.k(K.SPERRE.HOCH) - 20;
    const wand = s.add.graphics().setDepth(TIEFE.hinten + 0.7);
    // Der Giebel: Klinker, nach oben spitz, mit weissem Ortgang.
    const gl = mitte - halb - W.k(1.1), gr = mitte + halb + W.k(1.1);
    klinker(wand, gl, giebel + 60, gr - gl, oben - giebel - 60);
    flaeche(wand.fillStyle(FUGE), [gl, giebel + 62, mitte, giebel - 34, gr, giebel + 62]);
    wand.fillStyle(KLINKER);
    for (let ry = giebel - 24; ry < giebel + 62; ry += 12) {
      const t = (ry - (giebel - 34)) / 96, h2 = (gr - gl) / 2 * t;
      wand.fillRect(mitte - h2 + 2, ry, 2 * h2 - 4, 10);
    }
    wand.lineStyle(8, 0xf4f1ea).beginPath().moveTo(gl - 10, giebel + 66).lineTo(mitte, giebel - 40).lineTo(gr + 10, giebel + 66).strokePath();
    // Das Uhlenloch: ein Dreieck unter dem First, durch das frueher die Eulen in die Scheune kamen.
    wand.fillStyle(0x2a1d18).fillTriangle(mitte - 16, giebel + 10, mitte + 16, giebel + 10, mitte, giebel - 14);
    // Die Oeffnung, oben ein flacher Bogen aus weiss gestrichenen Steinen.
    wand.fillStyle(0x2a1d18).fillRect(mitte - halb, oben, 2 * halb, hoch);
    wand.fillStyle(0xf4f1ea).fillRect(mitte - halb - 10, oben - 14, 2 * halb + 20, 14)
      .fillRect(mitte - halb - 10, oben, 10, hoch).fillRect(mitte + halb, oben, 10, hoch);
    wand.lineStyle(3, SCHWARZ).strokeRect(mitte - halb - 10, oben - 14, 2 * halb + 20, hoch + 14);
    const fluegel = (rechts: boolean) => {
      const f = s.add.graphics().setDepth(TIEFE.hinten + 0.9);
      const w = rechts ? -halb : halb;
      f.fillStyle(HOF_GRUEN).fillRect(Math.min(0, w), 0, halb, hoch);
      f.fillStyle(0x1c3a26);
      for (let fy = 16; fy < hoch - 6; fy += 16) f.fillRect(Math.min(0, w), fy, halb, 2);
      // Weisse Streben im Z, wie an den alten Toren.
      f.lineStyle(7, 0xf4f1ea).beginPath().moveTo(0, hoch * 0.12).lineTo(w * 0.92, hoch * 0.12)
        .lineTo(0, hoch * 0.88).lineTo(w * 0.92, hoch * 0.88).strokePath();
      f.lineStyle(3, SCHWARZ).strokeRect(Math.min(0, w), 0, halb, hoch);
      f.setPosition(rechts ? mitte + halb : mitte - halb, oben);
      return f;
    };
    const links = fluegel(false), rechts = fluegel(true);
    this.sperren.push({ koerper: fest(W.k(xk), boden - W.k(K.SPERRE.HOCH), W.k(K.SPERRE.BREIT), W.k(K.SPERRE.HOCH)),
      blatt: links, blatt2: rechts, hub: hoch, art: "fluegel", y0: oben, lampen: [] });
  }

  /**
   * DAS WEIDEGATTER: ein verzinktes Gatter mit fuenf Rohren zwischen zwei Holzpfosten, wie an jeder
   * Weide auf der Geest. Es sitzt in einer dichten Wallhecke; die Eichenzweige darueber schliessen so
   * hoch, wie das Schleusentor reicht (SPERRE.HOCH), darum kommt auch die Raeuberleiter nicht hinueber.
   * Auf dem linken Pfosten zeigt ein Kasten mit zwei Lampen, welche Platte besetzt ist.
   */
  private gatterBauen(xk: number, boden: number, fest: (x: number, y: number, b: number, h: number) => Kasten): void {
    const s = this.szene, x = W.k(xk), b = W.k(K.SPERRE.BREIT), mitte = x + b / 2, hoch = W.k(K.SPERRE.HOCH), oben = boden - hoch;
    const breit = W.k(3), links = mitte - breit / 2, gh = W.k(2.1);
    // Die Hecke ueber dem Gatter: Erdwall links und rechts, Busch und Eichenlaub bis ueber die Sperre.
    const hecke = s.add.graphics().setDepth(TIEFE.hinten + 0.3);
    for (const [wx, ww] of [[links - W.k(1.6), W.k(1.4)], [links + breit + W.k(0.2), W.k(1.4)]] as const) {
      hecke.fillStyle(ERDE).fillRoundedRect(wx, boden - W.k(1.1), ww, W.k(1.1) + 6, { tl: 16, tr: 16, bl: 0, br: 0 });
      hecke.fillStyle(GRAS).fillRoundedRect(wx, boden - W.k(1.1) - 6, ww, 14, 7);
    }
    hecke.fillStyle(EICHE_STAMM).fillRect(links - W.k(1.1), oben + 40, 22, boden - oben - 40 - W.k(1)).fillRect(links + breit + W.k(0.6), oben + 60, 20, boden - oben - 60 - W.k(1));
    laub(hecke, mitte, oben + W.k(1.6), W.k(3.4), W.k(2.4), 11);
    laub(hecke, mitte, boden - gh - W.k(0.9), W.k(2.9), W.k(1.1), 7);
    // Die beiden Pfosten, vor dem Wolf.
    const v = s.add.graphics().setDepth(TIEFE.vorn);
    for (const px of [links - 14, links + breit]) v.fillStyle(HOLZ_DUNKEL).fillRect(px, boden - gh - 26, 14, gh + 26).lineStyle(3, SCHWARZ).strokeRect(px, boden - gh - 26, 14, gh + 26);
    // Das Gatter selbst: dreht sich am linken Pfosten auf (wie ein Scheunenfluegel).
    const blatt = s.add.graphics().setDepth(TIEFE.blatt);
    blatt.lineStyle(6, ZINK);
    for (let k = 0; k < 5; k++) blatt.beginPath().moveTo(0, 10 + k * (gh - 20) / 4).lineTo(breit, 10 + k * (gh - 20) / 4).strokePath();
    blatt.lineStyle(7, ZINK).beginPath().moveTo(3, 4).lineTo(3, gh - 4).moveTo(breit - 3, 4).lineTo(breit - 3, gh - 4)
      .moveTo(6, gh - 10).lineTo(breit * 0.45, 10).strokePath();
    blatt.lineStyle(2, 0x5b616a).strokeRect(0, 4, breit, gh - 8);
    blatt.setPosition(links, boden - gh);
    // Lampenkasten auf dem linken Pfosten.
    v.fillStyle(SCHWARZ).fillRoundedRect(links - 40, boden - gh - 64, 66, 34, 8);
    const l = [0, 1].map((i) => s.add.circle(links - 23 + i * 32, boden - gh - 47, 10, LAMPE_AUS).setStrokeStyle(2, 0x5b616a).setDepth(TIEFE.vorn + 0.1));
    this.sperren.push({ koerper: fest(x, oben, b, hoch), blatt, hub: gh, art: "fluegel", y0: boden - gh, lampen: l });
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
  private schild(xk: number, art: "raeuberleiter" | "platten" | "doppelpass" | "schleuse" | "sackaufzug" | "bremse" | "tuer",
                 zeile = this.level.BODEN_ZEILE, wall = false): void {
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
      if (wall) zier.fillStyle(ERDE).fillRoundedRect(x + 30, oben + 52, 34, 48, { tl: 10, tr: 10, bl: 0, br: 0 })
        .fillStyle(GRAS).fillRect(x + 30, oben + 50, 34, 7).fillStyle(EICHE_LAUB).fillCircle(x + 47, oben + 36, 16);
      else zier.fillStyle(KLINKER).fillRect(x + 34, oben + 30, 26, 70);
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
    } else if (art === "sackaufzug") {
      // Zwei Koerbe an einem Seil: der eine oben steigt ein und sinkt, der andere unten kommt hoch.
      zier.fillStyle(HOLZ).fillRect(x - 60, oben + 52, 40, 6).fillRect(x + 14, oben + 102, 40, 6);
      zier.lineStyle(3, 0x9c8760).beginPath().moveTo(x - 40, oben + 52).lineTo(x - 40, oben + 14).lineTo(x + 34, oben + 14)
        .lineTo(x + 34, oben + 102).strokePath();
      wolf(-40, 52, "idle-00", 0.26);
      wolf(34, 102, "idle-00", 0.26, true);
      zier.lineStyle(4, 0xbf0b02).beginPath().moveTo(x - 6, oben + 40).lineTo(x - 6, oben + 70).moveTo(x + 64, oben + 92).lineTo(x + 64, oben + 62).strokePath()
        .fillStyle(0xbf0b02).fillTriangle(x - 14, oben + 68, x + 2, oben + 68, x - 6, oben + 80)
        .fillTriangle(x + 56, oben + 64, x + 72, oben + 64, x + 64, oben + 52);
    } else if (art === "bremse") {
      // Einer steht auf der Platte, und das Fluegelkreuz dreht sich.
      zier.fillStyle(0x8a9099).fillRect(x - 66, oben + 98, 42, 7);
      wolf(-45, 98, "idle-00", 0.32);
      zier.lineStyle(7, 0x1f4d36);
      // Vier Ruten schraeg, wie ein X: 40 px lang, also 28 px in jede Richtung.
      for (const [dx, dy] of [[28, 28], [-28, 28], [-28, -28], [28, -28]] as const)
        zier.beginPath().moveTo(x + 30, oben + 56).lineTo(x + 30 + dx, oben + 56 + dy).strokePath();
      zier.fillStyle(0x3a3d42).fillCircle(x + 30, oben + 56, 7);
      zier.lineStyle(4, 0xbf0b02).beginPath().arc(x + 30, oben + 56, 50, Math.PI * 1.1, Math.PI * 1.6).strokePath();
    } else if (art === "tuer") {
      // Einer wartet vor der Tuer in der Mauer, der andere ist hinuebergekommen und steht am Riegel.
      zier.fillStyle(KLINKER).fillRect(x - 20, oben + 30, 32, 70);
      zier.fillStyle(SCHEUNE_GRUEN).lineStyle(2, SCHWARZ).fillRect(x - 16, oben + 66, 24, 34).strokeRect(x - 16, oben + 66, 24, 34);
      zier.fillStyle(HOLZ_DUNKEL).fillRect(x + 22, oben + 74, 5, 26).fillRect(x + 16, oben + 97, 17, 4);
      zier.fillStyle(0xbf0b02).fillCircle(x + 24.5, oben + 71, 6).strokeCircle(x + 24.5, oben + 71, 6);
      wolf(-46, 100, "idle-00", 0.32);
      wolf(48, 100, "idle-00", 0.32, true);
      // Wer drueben am Riegel steht, macht die Tuer auf.
      zier.lineStyle(4, 0xbf0b02).beginPath().arc(x - 2, oben + 34, 30, Math.PI * 1.1, Math.PI * 1.9).strokePath()
        .fillStyle(0xbf0b02).fillTriangle(x + 18, oben + 10, x + 30, oben + 24, x + 16, oben + 26);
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
    s.add.text(x, oben + bh - 6, { raeuberleiter: "Räuberleiter", platten: "Zwei Platten", doppelpass: "Doppelpass", schleuse: "Schleuse",
      sackaufzug: "Sackaufzug", bremse: "Bremse", tuer: "Tür mit Riegel" }[art], {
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
          this.sagen(W.k(e.tor + 1.6), "Doppelpass! Tor!", uhr, 2.5);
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
    // --- Tueren in der Muehle: einer am Riegel, und sie ist offen.
    for (const e of L.TUEREN ?? []) {
      const s = st.sperren[n++]!;
      if (!s.offen && lebend.some((l) => K.amTuerRiegel(e, l.koerper.center.x, l.koerper.bottom, l.amBoden))) {
        s.offen = true;
        this.sagen(W.k(e.x), "Tür auf!", uhr, 2, e.zeile - 3);
      }
      K.sperreSchritt(s, false, false, dt);
    }
    // --- Sackaufzuege: Wer drauf steht, faehrt mit.
    for (const [i, e] of (L.AUFZUEGE ?? []).entries()) {
      const a = st.aufzuege![i]!, vor = K.aufzugHoehen(e, a);
      const auf = (x: number, oben: number) => lebend.filter((l) => l.amBoden && l.koerper.center.x >= W.k(x)
        && l.koerper.center.x <= W.k(x + K.AUFZUG.BREIT) && Math.abs(l.koerper.bottom - W.k(oben)) < 8);
      // Platz unter dem Korb bis zum naechsten Kopf (Kacheln).
      const frei = (x: number, oben: number) => lebend.reduce((m, l) => {
        const kk = l.koerper, unterkante = W.k(oben + K.AUFZUG.DICKE);
        if (kk.right <= W.k(x) || kk.left >= W.k(x + K.AUFZUG.BREIT) || kk.top < unterkante - 2) return m;
        return Math.min(m, (kk.top - unterkante) / W.KACHEL);
      }, Infinity);
      const aufA = auf(e.a, vor.a), aufB = auf(e.b, vor.b);
      const ds = K.aufzugSchritt(a, e, { aufA: aufA.length, aufB: aufB.length, freiA: frei(e.a, vor.a), freiB: frei(e.b, vor.b) }, dt);
      if (ds !== 0) {
        const dy = W.k(ds * (e.unten - e.oben));
        for (const l of aufA) l.nehmen?.(0, dy);
        for (const l of aufB) l.nehmen?.(0, -dy);
        const az = this.aufzuege[i]!;
        if (!az.gesagt && aufA.length && aufB.length) {
          az.gesagt = true;
          this.sagen(W.k((e.a + e.b + K.AUFZUG.BREIT) / 2), "Einer runter,\neiner rauf!", uhr, 2.5, e.oben - 2);
        }
      }
    }
    // --- Fluegelbremsen: Wer auf der Platte steht, loest die Bremse.
    for (const [i, e] of (L.BREMSEN ?? []).entries()) {
      const geloest = lebend.some((l) => K.aufPlatte(e.platte, l.koerper.center.x, l.amBoden, Math.abs(l.koerper.bottom - W.k(boden)) < 6));
      K.bremsSchritt(st.bremsen![i]!, geloest, dt);
      this.bremsLampen[i]?.setFillStyle(geloest ? LAMPE_AN : LAMPE_AUS);
      if (geloest && !this.bremseGesagt) {
        this.bremseGesagt = true;
        this.sagen(W.k(e.platte + 1.5), "Die Flügel drehen sich!", uhr, 2.5);
      }
    }
    this.uhr = uhr;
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

  /** Die Zeit jeder gebremsten Muehle (ADR 0089), jetzt und einen Takt vorher; ungebremst undefined. */
  muehlenZeiten(anzahl: number): { jetzt: Array<number | undefined>; vorher: Array<number | undefined> } {
    return { jetzt: K.muehlenZeiten(this.level, this.stand, false, anzahl), vorher: K.muehlenZeiten(this.level, this.stand, true, anzahl) };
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
    // Die Koerbe der Sackaufzuege und das Seil ueber die Rolle.
    for (const [i, e] of (this.level.AUFZUEGE ?? []).entries()) {
      const az = this.aufzuege[i]!, h = K.aufzugHoehen(e, this.stand.aufzuege![i]!);
      for (const [r, bild, zeile] of [[az.a, az.bildA, h.a], [az.b, az.bildB, h.b]] as const) {
        const y = W.k(zeile);
        if (r.y !== y) { r.y = y; (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject(); }
        bild.setPosition(r.x, y);
      }
      const ry = W.k(e.oben - 4.2) - 34, mA = az.a.x + W.k(K.AUFZUG.BREIT / 2), mB = az.b.x + W.k(K.AUFZUG.BREIT / 2);
      az.seil.clear().lineStyle(4, 0xc9b48a).beginPath()
        .moveTo(mA, W.k(h.a - 1.6)).lineTo(mA, ry).lineTo(mB, ry).lineTo(mB, W.k(h.b - 1.6)).strokePath();
    }
    // Die gemalten Muehlen: das Kreuz nach der Zeit ihrer Bremse, die Windrose dreht langsam mit.
    for (const mu of this.muehlen) {
      const m = this.level.MUEHLEN![mu.nr]!;
      const z = K.muehlenZeiten(this.level, this.stand, false, mu.nr + 1)[mu.nr] ?? this.uhr;
      mu.kreuz.setAngle(-fluegelWinkel(m, 0, z));
      mu.rose.setAngle(this.uhr * 20);
    }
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

/** Ein Vieleck aus x, y, x, y ... fuellen. */
function flaeche(g: Grafik, xy: readonly number[]): void {
  g.beginPath().moveTo(xy[0]!, xy[1]!);
  for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i]!, xy[i + 1]!);
  g.closePath().fillPath();
}

/**
 * Eichenlaub als Wolke aus Kreisen um (mx, my), `b` breit und `h` hoch. Die Kreise stehen fest nach
 * ihrer Nummer, nicht nach Zufall: Das Bild zieht keine Zufallszahl (ADR 0050).
 */
function laub(g: Grafik, mx: number, my: number, b: number, h: number, n: number): void {
  for (let i = 0; i < n; i++) {
    const t = (i * 0.618) % 1, u = (i * 0.382 + 0.2) % 1;
    g.fillStyle(i % 3 ? EICHE_LAUB : EICHE_DUNKEL).fillCircle(mx + (t - 0.5) * b, my + (u - 0.5) * h, h * 0.42 + (i % 4) * 4);
  }
}

/**
 * DIE WALLHECKE: ein Erdwall mit Grasnarbe, oben Brombeer- und Faulbaumbusch und eine Eiche dahinter.
 * Die Seiten sind steil: Was schraeg aussaehe, laese sich wie eine Rampe - und eine Rampe gibt es nicht.
 * Unten geht das Hecktor durch den Wall, ein Holzgatter mit Querlatten und Strebe; drueben steht der
 * Riegel. Gibt das Tor zurueck, das sich am linken Pfosten aufdreht.
 */
function wallheckeBauen(s: Phaser.Scene, x: number, b: number, oben: number, pforte: number, boden: number): Grafik {
  const hinten = s.add.graphics().setDepth(TIEFE.hinten - 0.1);
  // Die Eiche hinter dem Wall: Stamm vom Wall hinauf, die Krone weit darueber.
  hinten.fillStyle(EICHE_STAMM).fillRect(x + b * 0.6 - 12, oben - W.k(2.4), 24, W.k(2.4) + 4);
  hinten.lineStyle(10, EICHE_STAMM).beginPath().moveTo(x + b * 0.6, oben - W.k(1.6)).lineTo(x + b * 0.6 - W.k(1.2), oben - W.k(2.6)).strokePath();
  laub(hinten, x + b * 0.6, oben - W.k(3), Math.max(W.k(3.6), b * 1.1), W.k(1.9), 12);
  // Die Hecke auf der Krone: Brombeere, Faulbaum, junge Eichen, ein dichter Streifen hinter dem Wolf.
  const busch = s.add.graphics().setDepth(TIEFE.hinten);
  const n = Math.max(3, Math.round(b / 30));
  for (let k = 0; k < n; k++) {
    const bx = x + 10 + k * (b - 20) / (n - 1);
    busch.fillStyle(k % 2 ? EICHE_DUNKEL : EICHE_LAUB).fillCircle(bx, oben - 18 - (k % 3) * 6, 22 + (k % 2) * 6);
  }
  for (let k = 0; k < n; k++) busch.fillStyle(0x3a1f3a).fillCircle(x + 16 + k * (b - 30) / Math.max(1, n - 1), oben - 12 - (k % 2) * 14, 3.5);
  const w = s.add.graphics().setDepth(TIEFE.hinten + 0.2);
  // Der Wall: oben und an den Flanken Grasnarbe, unten die Erde, wo Weidevieh und Regen sie freilegen.
  const form = { tl: 26, tr: 26, bl: 0, br: 0 };
  w.fillStyle(GRAS).fillRoundedRect(x, oben, b, boden - oben + 6, form);
  w.fillStyle(GRAS_DUNKEL);
  for (let k = 0; k < Math.floor(b / 14); k++) w.fillTriangle(x + 4 + k * 14, oben + 28 + (k % 3) * 9, x + 10 + k * 14, oben + 12 + (k % 2) * 6, x + 16 + k * 14, oben + 30 + (k % 3) * 9);
  const erde = oben + (boden - oben) * 0.42;
  w.fillStyle(ERDE).fillRect(x, erde, b, boden - erde + 6);
  // Die Grasnarbe haengt in Zacken ueber die Erde.
  w.fillStyle(GRAS);
  for (let k = 0; k <= Math.floor(b / 16); k++) w.fillTriangle(x + k * 16 - 8, erde - 1, x + k * 16 + 8, erde - 1, x + k * 16, erde + 12 + (k % 3) * 6);
  w.fillStyle(ERDE_DUNKEL).fillRect(x, oben + (boden - oben) * 0.75, b, (boden - oben) * 0.25 + 6);
  for (let i = 0; i < Math.floor(b / 26); i++) {
    const px = x + 14 + i * 26, py = erde + 26 + ((i * 37) % 40);
    w.fillStyle(0x8f8a80).fillEllipse(px, py, 14, 9);
    w.lineStyle(2, ERDE_DUNKEL).beginPath().moveTo(px + 6, py + 12).lineTo(px + 14, py + 26).strokePath();
  }
  w.lineStyle(4, SCHWARZ).strokeRoundedRect(x, oben, b, boden - oben + 6, form);
  // Der Durchgang durch den Wall, dunkel, mit dem Gatter davor.
  w.fillStyle(0x2e2418).fillRect(x + 6, pforte, b - 12, boden - pforte);
  const tor = s.add.graphics().setDepth(TIEFE.hinten + 0.3);
  const tb = b - 12, th = boden - pforte;
  tor.fillStyle(HOLZ);
  for (let k = 0; k < 4; k++) tor.fillRect(0, 10 + k * (th - 26) / 3, tb, 10);
  tor.fillRect(2, 4, 9, th - 4).fillRect(tb - 11, 4, 9, th - 4);
  tor.lineStyle(8, HOLZ).beginPath().moveTo(8, th - 10).lineTo(tb - 8, 14).strokePath();
  tor.lineStyle(2, HOLZ_DUNKEL).strokeRect(0, 4, tb, th - 4);
  tor.setPosition(x + 6, pforte);
  // Der Riegel hinten: ein Holzpflock mit Querholz, den man von drueben sieht.
  w.fillStyle(HOLZ_DUNKEL).fillRect(x + b + 4, pforte + 36, 10, boden - pforte - 36).fillRect(x + b, pforte + 44, 22, 8);
  return tor;
}

/**
 * DER HEUBODEN: ein Boden aus Bohlen auf zwei schweren Staendern mit Kopfbaendern, wie unter dem
 * Dach eines Gulfhofs. Obendrauf Heu, die Leiter liegt oben: Hinauf kommt man nur mit Raeuberleiter.
 */
function heubodenMalen(t: Grafik, x: number, b: number, oben: number, boden: number): void {
  t.fillStyle(HOLZ_DUNKEL);
  for (const fx of [x + 4, x + b - 22]) t.fillRect(fx, oben, 18, boden - oben + 6);
  t.lineStyle(8, HOLZ_DUNKEL).beginPath().moveTo(x + 22, oben + 50).lineTo(x + 56, oben + 14)
    .moveTo(x + b - 22, oben + 50).lineTo(x + b - 56, oben + 14).strokePath();
  // Heu obendrauf, hinten hoch, vorn ein loser Rand.
  t.fillStyle(HEU_DUNKEL).fillEllipse(x + b * 0.35, oben - 22, b * 0.7, 52).fillStyle(HEU).fillEllipse(x + b * 0.62, oben - 16, b * 0.62, 40);
  t.lineStyle(2, HEU_DUNKEL);
  for (let k = 0; k < 9; k++) t.beginPath().moveTo(x + 10 + k * (b - 20) / 8, oben - 4).lineTo(x + 16 + k * (b - 20) / 8, oben - 18 - (k % 3) * 5).strokePath();
  // Die Leiter, hochgezogen und flach oben abgelegt.
  t.fillStyle(HOLZ).fillRect(x + b * 0.15, oben - 34, b * 0.6, 5).fillRect(x + b * 0.15, oben - 22, b * 0.6, 5);
  for (let k = 0; k < 6; k++) t.fillRect(x + b * 0.15 + k * b * 0.11, oben - 34, 4, 17);
  t.fillStyle(HOLZ).fillRect(x - 6, oben, b + 12, 16).lineStyle(3, SCHWARZ).strokeRect(x - 6, oben, b + 12, 16);
}

/**
 * DAS BAUMHAUS in einer alten Eiche: dicker Stamm, darin eine Plattform aus Brettern mit Gelaender,
 * die Krone ringsum. Kein Seil, keine Sprossen am Stamm: Hinauf geht es nur zu zweit.
 */
function baumhausMalen(krone: Grafik, t: Grafik, x: number, b: number, oben: number, boden: number): void {
  const mx = x + b / 2;
  krone.fillStyle(EICHE_STAMM).fillRect(mx - 22, oben - W.k(1.5), 44, boden - oben + W.k(1.5) + 4);
  krone.lineStyle(16, EICHE_STAMM).beginPath().moveTo(mx, oben - 10).lineTo(mx - W.k(1.6), oben - W.k(1.9))
    .moveTo(mx, oben - 30).lineTo(mx + W.k(1.7), oben - W.k(2.2)).strokePath();
  laub(krone, mx, oben - W.k(2.4), W.k(5.4), W.k(2.6), 14);
  t.fillStyle(ERDE_DUNKEL).fillEllipse(mx, boden - 6, 92, 20);
  t.fillStyle(0x4a3726);
  for (let y = oben + 40; y < boden - 30; y += 36) t.fillRect(mx - 16 + ((y / 36) % 2) * 10, y, 10, 3);
  // Gelaender und Bretter.
  t.fillStyle(HOLZ_DUNKEL).fillRect(x - 6, oben - 46, 8, 46).fillRect(x + b - 2, oben - 46, 8, 46).fillRect(x - 6, oben - 46, b + 12, 7);
  t.fillStyle(HOLZ).fillRect(x - 6, oben, b + 12, 16).lineStyle(3, SCHWARZ).strokeRect(x - 6, oben, b + 12, 16);
}

/**
 * DIE STROHMIETE am Wallheckenweg: eckige Strohballen, versetzt gestapelt wie Mauersteine, oben eine
 * Plane mit alten Reifen, damit der Wind sie nicht nimmt. Glatt und hoch: Allein kommt keiner hinauf.
 */
function strohmieteMalen(t: Grafik, x: number, b: number, oben: number, boden: number): void {
  const hoehe = boden - oben, reihen = Math.round(hoehe / 44), rh = hoehe / reihen, bw = 72;
  for (let r = 0; r < reihen; r++) {
    const y = boden - (r + 1) * rh, versatz = r % 2 ? bw / 2 : 0;
    for (let bx = x - versatz; bx < x + b; bx += bw) {
      const l = Math.max(x, bx), rr = Math.min(x + b, bx + bw);
      t.fillStyle(r % 2 ? HEU : 0xd9b85a).fillRect(l, y, rr - l, rh);
      t.lineStyle(2, HEU_DUNKEL).strokeRect(l, y, rr - l, rh);
      // Zwei Schnuere um jeden Ballen.
      t.lineStyle(2, 0x8a6a2a).beginPath().moveTo(l, y + rh * 0.3).lineTo(rr, y + rh * 0.3).moveTo(l, y + rh * 0.7).lineTo(rr, y + rh * 0.7).strokePath();
    }
  }
  // Die Plane oben, an den Seiten ein Stueck hinunter, darauf zwei Reifen.
  t.fillStyle(0x2f3a2c).fillRect(x - 6, oben, b + 12, 16).fillRect(x - 6, oben, 10, 40).fillRect(x + b - 4, oben, 10, 40);
  t.lineStyle(3, SCHWARZ).strokeRect(x - 6, oben, b + 12, 16);
  for (const rx of [x + b * 0.25, x + b * 0.75]) t.fillStyle(0x1e1e1e).fillEllipse(rx, oben - 2, 40, 12).fillStyle(0x3a3a3a).fillEllipse(rx, oben - 3, 18, 5);
}

/** Ein Bretterboden in der Muehle: Planken obenauf, darunter ein dunkler Balken. */
function bretter(g: Grafik, x: number, y: number, b: number): void {
  g.fillStyle(HOLZ_DUNKEL).fillRect(x, y + 8, b, 16);
  g.fillStyle(HOLZ).fillRect(x, y, b, 12);
  g.fillStyle(HOLZ_DUNKEL);
  for (let fx = x + 26; fx < x + b; fx += 28) g.fillRect(fx, y, 2, 12);
  g.lineStyle(3, SCHWARZ).strokeRect(x, y, b, 24);
}

/**
 * Eine Trauerweide: dicker Stamm, ein waagerechter Ast (von-bis auf Hoehe y, der Einstieg
 * fuer den Fluegel), darueber die haengenden Zweige. Am Ufer in Ostgrossefehn steht eine.
 */
function weide(g: Grafik, von: number, bis: number, y: number, boden: number): void {
  const stamm = bis + 30;
  g.fillStyle(0x4a3a2c).fillRect(stamm - 18, y - 40, 36, boden - y + 40);
  g.fillStyle(0x4a3a2c).fillRect(von - 10, y, stamm - von + 10, 16);
  g.lineStyle(3, SCHWARZ).strokeRect(stamm - 18, y - 40, 36, boden - y + 40).strokeRect(von - 10, y, stamm - von + 10, 16);
  // Haengende Zweige: hellgruene Striche, die vom Kronendach fallen, nicht ueber den Ast.
  g.fillStyle(0x6f9a4a).fillEllipse(stamm + 10, y - 90, 260, 120);
  g.lineStyle(3, 0x87b05a);
  for (let i = 0; i < 22; i++) {
    const zx = stamm - 110 + i * 11, lang = 70 + ((i * 37) % 60);
    if (zx > von - 20 && zx < bis + 10) continue;
    g.beginPath().moveTo(zx, y - 60).lineTo(zx + 6, y - 60 + lang).strokePath();
  }
}
