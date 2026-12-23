/**
 * DER HAFEN IM BILD - stellt auf, was logik/hafen.ts rechnet, und bewegt es.
 *
 * Aufgebaut wie spiel/markt.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert).
 */
import Phaser from "phaser";
import type { Teile } from "../logik/auflage.js";
import * as H from "../logik/hafen.js";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
type Art = "kurre" | "kran" | "schiff";
interface Fahrendes {
  art: Art; nr: number; /** Nummer des Krans oder Schiffs, zu dem dieser Boden gehoert. */ von: number;
  bild: Bild; koerper: Kasten; oberkante: number; lage: (uhr: number) => { x: number; y: number };
}

/** So lange fliegt die Diebin davon (s). */
const FLUG = 1.7;
const TIEFE = { gestell: -2.5, hinten: -2, wagen: 0.5, figur: 0.6, dunkel: 4.8, moewe: 5.2 };
/** So nah (Spielpixel) muss man an Theke, Katze, Fischer und Seehund heran. */
const REICHWEITE = { brot: 50, hungrig: 62, winde: 46 };

/** Was die Szene je Bild hereingibt. */
export interface HafenLage {
  uhr: number; lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body; blick: 1 | -1;
  nehmen(dx: number, dy: number): void;
  baelle: Phaser.Physics.Arcade.Image[];
}

export class Hafen {
  stand: H.HafenStand;
  readonly fahrende: Fahrendes[] = [];
  private gestell: Phaser.GameObjects.Graphics;
  private theken: Bild[];
  private hungrige: Array<{ bild: Bild; ruf: Phaser.GameObjects.Text }>;
  private winden: Bild[];
  private moewe: Bild;
  private brot: Bild;
  /** Die Diebin mit dem Broetchen, solange sie davonfliegt - nur Anzeige. */
  private beute: [moewe: Bild, brot: Bild];
  private flug: { x: number; y: number; seite: number; ab: number } | null = null;
  private dunkel: Array<{ flaeche: Kasten; schild: Phaser.GameObjects.Text; von: number; bis: number; oben: number }> = [];

  constructor(private szene: Phaser.Scene, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten,
              fest: (x: number, y: number, b: number, h: number) => unknown) {
    this.stand = H.hafenStart(level);
    const boden = W.k(level.BODEN_ZEILE);
    this.gestell = szene.add.graphics().setDepth(TIEFE.gestell);
    const teil = (name: string, x: number, y: number, tiefe: number) =>
      szene.add.image(x, y, "kulisse", name).setScale(masz).setDepth(tiefe);
    const fahrend = (art: Art, name: string, nr: number, von: number, lage: Fahrendes["lage"]) => {
      const t = teile[name]!, { x, y } = lage(0);
      this.fahrende.push({ art, nr, von, lage, oberkante: t.oberkante, bild: teil(name, x, y, TIEFE.wagen).setOrigin(0, 0),
        koerper: einweg(x / W.KACHEL, (x + t.breite) / W.KACHEL, y / W.KACHEL) });
    };
    for (const [i, e] of (level.KURREN ?? []).entries()) fahrend("kurre", "kurre", i, i, (t) => H.kurreLage(e, t));
    for (const [i, e] of (level.KRAENE ?? []).entries())
      fahrend("kran", "krankiste", i, i, (t) => H.kranLage(e, e.wartetAuf === undefined ? t : this.stand.kraene[i]!));
    let n = 0;
    for (const [i, e] of (level.SCHIFFE ?? []).entries()) for (const [dx, zeile, name] of e.boeden)
      fahrend("schiff", name, n++, i, () => ({ x: this.stand.schiffe[i]!.x + W.k(dx), y: W.k(zeile) }));
    for (const r of level.RUEMPFE ?? []) {
      for (const [von, bis] of H.rumpfWaende(r)) fest(W.k(von), W.k(r.oben), W.k(bis - von), boden - W.k(r.oben));
      for (const [von, bis] of H.rumpfDeck(r)) einweg(von, bis, r.oben);
      const y = W.k(r.oben) + 14, flaeche = (farbe: number, tiefe: number) =>
        szene.add.rectangle(W.k(r.von), y, W.k(r.bis - r.von), boden - y, farbe).setOrigin(0, 0).setDepth(tiefe);
      flaeche(0x6b5a48, -2.7);
      this.dunkel.push({ von: W.k(r.von), bis: W.k(r.bis), oben: W.k(r.oben), flaeche: flaeche(0x2f6690, TIEFE.dunkel),
        schild: szene.add.text(W.k((r.von + r.bis) / 2), W.k(r.oben + 2), "AUFGESLIPPTER KUTTER", SCHRIFT).setOrigin(0.5, 0).setDepth(TIEFE.dunkel + 0.1) });
    }
    this.theken = (level.BUDEN ?? []).map(([x, zeile]) => teil("broetchen", W.k(x), W.k(zeile), TIEFE.figur));
    this.hungrige = (level.HUNGRIGE ?? []).map((e) => ({
      bild: teil(e.art, W.k(e.x), W.k(e.zeile) + 3, TIEFE.figur).setOrigin(0.5, 1),
      ruf: szene.add.text(W.k(e.x), W.k(e.zeile - 2.9), "", SCHRIFT).setOrigin(0.5, 0.5).setDepth(TIEFE.figur) }));
    this.winden = (level.NETZE ?? []).map((e) => teil("winde", W.k(e.x), W.k(e.zeile), TIEFE.figur));
    this.moewe = teil("moewe-auf", 0, 0, TIEFE.moewe).setVisible(false);
    this.brot = teil("broetchen", 0, 0, TIEFE.moewe).setVisible(false);
    this.beute = [teil("moewe-ab", 0, 0, TIEFE.moewe).setVisible(false), teil("broetchen", 0, 0, TIEFE.moewe).setVisible(false)];
    this.grauKloetze();
    this.stellen(0);
  }

  nachLaden(uhr: number): void { this.flugEnde(); this.stellen(uhr); this.moewe.setVisible(false); this.brot.setVisible(false); }

  /** Ein Pokal im Netz oder in der Obhut eines Hungrigen ist erst zu haben, wenn er frei ist. */
  gesperrt(pokal: number): boolean {
    return (this.level.NETZE ?? []).some((e, i) => e.pokal === pokal && !this.stand.netze[i])
      || (this.level.HUNGRIGE ?? []).some((e, i) => e.pokal === pokal && !this.stand.satt[i]);
  }

  /** Ein Bild weiter: erst faehrt alles, dann Netz, Broetchen und Moewe. */
  schritt(dt: number, l: HafenLage): void {
    const L = this.level, b = l.koerper, s = this.stand, x = b.center.x, y = b.center.y;
    const worauf = this.fahrende.filter((f) => l.lebt && l.amBoden && Math.abs(b.bottom - f.koerper.y) < 6
      && b.right > f.koerper.x && b.left < f.koerper.x + f.koerper.width)
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - x) - Math.abs(q.koerper.x + q.koerper.width / 2 - x))[0];
    for (const [i, e] of (L.KRAENE ?? []).entries())
      if (e.wartetAuf !== undefined && s.satt[e.wartetAuf]) s.kraene[i]! += dt;
    for (const [i, e] of (L.SCHIFFE ?? []).entries()) {
      // Wer an Bord hochspringt, ist noch an Bord.
      const schiff = s.schiffe[i]!, besetzt = l.lebt && x > schiff.x && x < schiff.x + W.k(e.breit)
        && (worauf ? worauf.art === "schiff" && worauf.von === i : schiff.leer === 0 && !l.amBoden);
      H.schiffSchritt(schiff, e, dt, besetzt, x);
    }
    const vorher = worauf && { x: worauf.koerper.x, y: worauf.koerper.y };
    this.stellen(l.uhr);
    if (worauf && vorher) l.nehmen(worauf.koerper.x - vorher.x, worauf.koerper.y - vorher.y);

    const rollend = l.baelle.filter((q) => q.active && q.getData("weg") && !(q.body as Phaser.Physics.Arcade.Body).checkCollision.none);
    for (const [i, e] of (L.NETZE ?? []).entries())
      if (rollend.some((q) => Phaser.Math.Distance.Between(q.x, q.y, W.k(e.x), W.k(e.zeile)) < REICHWEITE.winde)) s.netze[i] = true;

    if (l.lebt) {
      const nah = (zx: number, zy: number, r: number) => Phaser.Math.Distance.Between(zx, zy, x, y) < r;
      if (!s.brot && (L.BUDEN ?? []).some(([bx, zeile]) => nah(W.k(bx), W.k(zeile), REICHWEITE.brot))) { s.brot = true; s.moewe.ruhe = 0.8; }
      for (const [i, e] of (L.HUNGRIGE ?? []).entries())
        if (s.brot && !s.satt[i] && nah(W.k(e.x), W.k(e.zeile - 0.9), REICHWEITE.hungrig)) { s.satt[i] = true; s.brot = false; }
      const m = s.moewe;
      // Ein Ball, der in ihre Richtung getreten wird, reicht als Schreck. Treffen
      // musste er sie zuerst, und das gelang nie: Der Ball rollt flach und langsam,
      // die Moewe fliegt hoch und weicht zurueck, sobald man sich umdreht.
      if (m.da && rollend.some((q) => {
        const v = (q.body as Phaser.Physics.Arcade.Body).velocity.x;
        return Math.sign(v) === Math.sign(m.ab) && Math.abs(v) > 60 && Math.abs(q.x - x) < W.k(3);
      }))
        m.ab = (Math.sign(m.ab) || -l.blick) * W.k(H.MOEWE.SCHRECK);
      const von = { x: x + m.ab, y: y - H.moeweHoch(m.ab) };
      if (H.moeweSchritt(m, dt, { brot: s.brot, blick: l.blick, schirm: H.unterMarkise(L.EINWEG, x / W.KACHEL, b.bottom / W.KACHEL) })) {
        s.brot = false;
        this.davonfliegen(von.x, von.y, Math.sign(m.ab) || 1, l.uhr);
      }
    }
    this.figurenStellen(l, x, y);
  }

  /**
   * Nur Anzeige: die Moewe mit ihrer Beute, ein paar Sekunden lang.
   *
   * Nach der Spieluhr gestellt, nicht mit einem Tween: Ein laufender Tween
   * laesst sich nicht sichern, und der Lerner sichert in jedem Augenblick.
   */
  private davonfliegen(x: number, y: number, seite: number, uhr: number): void {
    this.flugEnde();
    this.flug = { x, y, seite, ab: uhr };
  }
  private flugEnde(): void { this.flug = null; for (const b of this.beute) b.setVisible(false); }
  private flugStellen(uhr: number): void {
    const f = this.flug;
    if (!f) return;
    const t = (uhr - f.ab) / FLUG;
    if (t < 0 || t >= 1) { this.flugEnde(); return; }
    const weg = 1 - Math.cos(t * Math.PI / 2), x = f.x + f.seite * 700 * weg, y = f.y - 460 * weg;
    this.beute[0].setVisible(true).setPosition(x, y).setFlipX(f.seite < 0);
    this.beute[1].setVisible(true).setPosition(x + f.seite * -26, y + 14);
  }

  private figurenStellen(l: HafenLage, x: number, y: number): void {
    const s = this.stand, m = s.moewe;
    this.flugStellen(l.uhr);
    this.brot.setVisible(s.brot && l.lebt).setPosition(x + l.blick * 30, y + 8);
    this.moewe.setVisible(m.da && l.lebt);
    if (m.da) {
      const schlag = Math.sin(l.uhr * 13);
      this.moewe.setFrame(schlag > 0 ? "moewe-auf" : "moewe-ab").setFlipX(m.ab > 0)
        .setPosition(x + m.ab, y - H.moeweHoch(m.ab) + schlag * 5);
    }
    for (const t of this.theken) t.setVisible(!s.brot);
    for (const [i, q] of this.hungrige.entries()) q.ruf.setText(s.satt[i] ? "Lecker!" : "Hunger!");
    for (const d of this.dunkel) {
      const drin = x > d.von && x < d.bis && y > d.oben;
      d.flaeche.setFillStyle(drin ? 0x101018 : 0x2f6690, drin ? 0.35 : 1);
      d.schild.setVisible(!drin);
    }
  }

  private stellen(uhr: number): void {
    const L = this.level, g = this.gestell.clear(), boden = W.k(L.BODEN_ZEILE);
    for (const f of this.fahrende) {
      const { x, y } = f.lage(uhr), b = f.koerper.width;
      f.koerper.setPosition(x, y);
      (f.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      f.bild.setPosition(x, y - f.oberkante);
      if (f.art === "kurre") {
        // Der Ausleger: vom Mast links schraeg hinaus, die Kurre haengt an seiner Spitze.
        const mx = x - W.k(1.6), spitze = { x: x + b / 2, y: y - W.k(2.6) };
        g.lineStyle(9, 0x7c6a56).lineBetween(mx, boden - W.k(1), mx, W.k(1)).lineBetween(mx, boden - W.k(3), spitze.x, spitze.y);
        g.lineStyle(3, 0x59616a).lineBetween(mx, W.k(1), spitze.x, spitze.y).lineBetween(spitze.x, spitze.y, x + 16, y).lineBetween(spitze.x, spitze.y, x + b - 16, y);
      }
      if (f.art === "kran") {
        const weg = L.KRAENE![f.von]!.weg, oben = Math.min(...weg.map((q) => W.k(q[1]))) - W.k(3.2), mx = W.k(weg[0]![0]) - W.k(0.9);
        g.lineStyle(12, 0xc9962f).lineBetween(mx, boden, mx, oben).lineBetween(mx - W.k(1.5), oben, W.k(weg.at(-1)![0]) + b, oben);
        g.lineStyle(3, 0x59616a).lineBetween(x + b / 2, oben, x + b / 2, y - 40).lineBetween(x + b / 2, y - 40, x + 12, y).lineBetween(x + b / 2, y - 40, x + b - 12, y);
      }
    }
    for (const [i, e] of (L.SCHIFFE ?? []).entries()) {
      const x = this.stand.schiffe[i]!.x;
      g.lineStyle(10, 0x7c6a56).lineBetween(x + W.k(9), W.k(12), x + W.k(9), W.k(1.5));
      g.lineStyle(2, 0x59616a).lineBetween(x + 10, W.k(11.6), x + W.k(9), W.k(1.5)).lineBetween(x + W.k(9), W.k(1.5), x + W.k(e.breit) - 10, W.k(11.6));
      for (let j = 1; j < 18; j++) {
        const p = j / 18, links = p < 0.5, q = links ? p * 2 : (p - 0.5) * 2;
        const fx = links ? Phaser.Math.Linear(x + 10, x + W.k(9), q) : Phaser.Math.Linear(x + W.k(9), x + W.k(e.breit) - 10, q);
        const fy = links ? Phaser.Math.Linear(W.k(11.6), W.k(1.5), q) : Phaser.Math.Linear(W.k(1.5), W.k(11.6), q);
        g.fillStyle([0xbf0b02, 0xe2b844, 0x3b78b5, 0xf3f4ef][j % 4]!).fillTriangle(fx - 9, fy, fx + 9, fy, fx, fy + 22);
      }
    }
    for (const [i, e] of (L.NETZE ?? []).entries()) {
      const [nx, ny] = e.netz, offen = this.stand.netze[i];
      g.lineStyle(8, 0x7c6a56).lineBetween(W.k(nx), W.k(ny - 3.4), W.k(nx), W.k(ny - 2.4));
      g.lineStyle(3, 0x59616a).lineBetween(W.k(e.x), W.k(e.zeile), W.k(nx), W.k(ny - 3.4));
      this.winden[i]?.setAngle(offen ? 120 : 0);
      if (offen) g.fillStyle(0x4f7f86, 0.8).fillTriangle(W.k(nx - 0.5), W.k(ny - 2.4), W.k(nx + 0.5), W.k(ny - 2.4), W.k(nx), W.k(ny + 0.4));
      else g.fillStyle(0x4f7f86).fillEllipse(W.k(nx), W.k(ny), W.k(2.6), W.k(3)).fillTriangle(W.k(nx - 0.9), W.k(ny - 0.9), W.k(nx + 0.9), W.k(ny - 0.9), W.k(nx), W.k(ny - 2.6));
    }
  }

  /** GRAUE KLOETZE: Bauten in den richtigen Massen, bis die Kulisse gemalt ist. */
  private grauKloetze(): void {
    const L = this.level, boden = W.k(L.BODEN_ZEILE), s = this.szene;
    const schild = (x: number, y: number, t: string) => s.add.text(x, y, t, SCHRIFT).setOrigin(0.5, 0).setDepth(-1);
    for (const [von, bis, zeile, art] of L.EINWEG ?? []) {
      const markise = art === "markise";
      if (!markise) s.add.rectangle(W.k(von), W.k(zeile) + 7, W.k(bis - von), boden + W.k(0.4) - W.k(zeile), 0xb9c0c6, 0.75).setOrigin(0, 0).setDepth(-3);
      s.add.rectangle(W.k(von), W.k(zeile), W.k(bis - von), markise ? 30 : 14, markise ? 0xd98a7f : 0x8a9099).setOrigin(0, 0).setStrokeStyle(2.5, 0x000000).setDepth(TIEFE.hinten);
      if (markise) for (const x of [von + 0.15, bis - 0.15]) s.add.rectangle(W.k(x), W.k(zeile) + 30, 6, boden - W.k(zeile) - 30, 0x8a9099).setOrigin(0.5, 0).setDepth(-3);
      schild(W.k((von + bis) / 2), W.k(zeile) + 36, art);
    }
    for (const r of L.RUEMPFE ?? []) for (const [von, bis] of H.rumpfDeck(r))
      s.add.rectangle(W.k(von), W.k(r.oben), W.k(bis - von), 14, 0x8a9099).setOrigin(0, 0).setStrokeStyle(2.5, 0x000000).setDepth(4.9);
    for (const [x, zeile] of L.BUDEN ?? []) {
      s.add.rectangle(W.k(x), W.k(zeile) + 18, W.k(3.4), boden - W.k(zeile) - 18, 0xc5d6de).setOrigin(0.5, 0).setStrokeStyle(2, 0x8a9099).setDepth(-2.2);
      schild(W.k(x), W.k(zeile) + 40, "FISCHBRÖTCHEN");
    }
    const tafel = (x: number, t: string) => schild(W.k(x), boden - W.k(4.6), t).setAlign("center");
    tafel(21.2, "Die Möwe kommt nur,\nwenn du wegschaust!");
    tafel(208, "Der Kran läuft erst,\nwenn er satt ist.");
  }
}

const SCHRIFT: Phaser.Types.GameObjects.Text.TextStyle = { fontFamily: "system-ui, sans-serif", fontSize: "18px", fontStyle: "bold", color: "#3a3f46" };
