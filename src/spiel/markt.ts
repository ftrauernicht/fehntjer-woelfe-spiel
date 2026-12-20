/**
 * DER GALLIMARKT IM BILD - stellt auf, was logik/markt.ts rechnet, und bewegt es.
 *
 * Aufgebaut wie spiel/dorf.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert). Wo etwas faehrt und
 * wen es traegt, entscheidet die Logik; hier werden nur Lagen gesetzt.
 */
import Phaser from "phaser";
import * as M from "../logik/markt.js";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
type Art = "gondel" | "scooter" | "stamm" | "platte";
interface Fahrendes {
  art: Art; nr: number; bild: Bild; koerper: Kasten; oberkante: number; dach?: Bild;
  lage: (uhr: number) => { x: number; y: number };
}

const TIEFE = { gestell: -2.5, hinten: -2, wagen: 0.5, dunkel: 4.8, schild: -1 };
const NAME: Record<Art, string> = { gondel: "gondel", scooter: "autoscooter", stamm: "baumstamm", platte: "waagplatte" };

/** Was die Szene je Bild hereingibt. */
export interface MarktLage {
  uhr: number; lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body;
  nehmen(dx: number, dy: number): void;
  /** Angerempelt: kein Treffer, nur ein Stoss. */
  schubsen(vx: number, vy: number, taumel: number): void;
  baelle: Phaser.Physics.Arcade.Image[];
  fuechse: Phaser.Physics.Arcade.Sprite[];
}

export class Markt {
  stand: M.MarktStand;
  readonly fahrende: Fahrendes[] = [];
  private gestell: Phaser.GameObjects.Graphics;
  private waagen: Array<{ schale: Bild; baelle: Bild[] }> = [];
  private dosen: Bild[][] = [];
  private dunkel: Array<{ flaeche: Kasten; schild: Phaser.GameObjects.Text; von: number; bis: number; oben: number }> = [];
  private augen: Phaser.GameObjects.Graphics;

  constructor(private szene: Phaser.Scene, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten,
              fest: (x: number, y: number, b: number, h: number) => unknown) {
    this.stand = M.marktStart(level);
    const boden = W.k(level.BODEN_ZEILE);
    this.gestell = szene.add.graphics().setDepth(TIEFE.gestell);
    const fahrend = (art: Art, nr: number, lage: Fahrendes["lage"], breite?: number) => {
      const t = teile[NAME[art]]!, { x, y } = lage(0), b = breite ?? t.breite;
      const bild = szene.add.image(x, y, "kulisse", NAME[art]).setOrigin(0, 0).setScale(masz).setDepth(TIEFE.wagen);
      const koerper = einweg(x / W.KACHEL, (x + b) / W.KACHEL, y / W.KACHEL);
      const f: Fahrendes = { art, nr, bild, koerper, oberkante: t.oberkante, lage };
      if (art === "gondel") f.dach = szene.add.image(0, 0, "kulisse", "gondeldach").setOrigin(0, 0).setScale(masz).setDepth(TIEFE.wagen);
      this.fahrende.push(f);
    };
    let n = 0;
    for (const r of level.RAEDER ?? []) for (let i = 0; i < r.gondeln; i++)
      fahrend("gondel", n++, (t) => M.gondelLage(r, i, t), W.k(M.GONDEL_BREIT));
    const sitz = boden - (teile["autoscooter"]?.hoehe ?? 0) + (teile["autoscooter"]?.oberkante ?? 0);
    for (const [i, e] of (level.SCOOTER ?? []).entries()) fahrend("scooter", i, (t) => ({ x: M.scooterLage(e, t).x, y: sitz }));
    n = 0;
    for (const b of level.BAHNEN ?? []) for (let i = 0; i < b.staemme; i++) fahrend("stamm", n++, (t) => M.stammLage(b, i, t));
    for (const [i, e] of (level.WAAGEN ?? []).entries()) {
      fahrend("platte", i, () => ({ x: W.k(e.platte[0]), y: W.k(level.BODEN_ZEILE - M.WAAGE_RUHE - this.stand.waagen[i]!.hoch) }));
      this.waagen.push({
        schale: szene.add.image(W.k(e.schale[0]), 0, "kulisse", "waagschale").setOrigin(0, 0).setScale(masz).setDepth(TIEFE.wagen),
        baelle: Array.from({ length: e.braucht }, () => szene.add.image(0, 0, "kulisse", "ball").setScale(masz).setDepth(TIEFE.hinten + 0.1)) });
    }
    for (const [von, bis, oben] of level.MAUERN ?? []) fest(W.k(von), W.k(oben), W.k(bis - von), boden - W.k(oben));
    for (const _ of level.DOSEN ?? []) this.dosen.push(Array.from({ length: 6 }, () =>
      szene.add.image(0, 0, "kulisse", "dose").setOrigin(0.5, 1).setScale(masz).setDepth(TIEFE.wagen)));
    this.augen = szene.add.graphics().setDepth(TIEFE.dunkel + 0.1);
    for (const [von, bis, oben] of level.DUNKEL ?? []) {
      // Die Rueckwand: Drinnen sieht man nicht bis ins Dorf.
      szene.add.rectangle(W.k(von), W.k(oben) + 14, W.k(bis - von), boden - W.k(oben) - 14, 0x4a4458).setOrigin(0, 0).setDepth(-2.8);
      this.dunkel.push({ schild: szene.add.text(W.k(von + 4.5), W.k(oben + 1.6), "GEISTERBAHN\nheute geschlossen", { align: "center",
        fontFamily: "system-ui, sans-serif", fontSize: "30px", fontStyle: "bold", color: "#d9d3c4" }).setOrigin(0.5, 0).setDepth(TIEFE.dunkel + 0.1), von: W.k(von), bis: W.k(bis), oben: W.k(oben), flaeche: szene.add.rectangle(W.k(von), W.k(oben) + 14,
        W.k(bis - von), boden - W.k(oben) - 14, 0x0c0d18).setOrigin(0, 0).setDepth(TIEFE.dunkel) });
    }
    this.grauKloetze();
    this.stellen(0);
  }

  nachLaden(uhr: number): void { this.stellen(uhr); }

  /** Ein Bild weiter: erst faehrt alles, dann wird gefragt, wen es anstoesst. */
  schritt(dt: number, l: MarktLage): void {
    const L = this.level, b = l.koerper, boden = W.k(L.BODEN_ZEILE);
    this.stand.schubs = Math.max(0, this.stand.schubs - dt);
    const drauf = (f: Fahrendes) => l.lebt && l.amBoden && Math.abs(b.bottom - f.koerper.y) < 6
      && b.right > f.koerper.x && b.left < f.koerper.x + f.koerper.width;
    // Nur EINE Unterlage nimmt ihn mit, auch wenn zwei nebeneinander fahren: die, auf der seine Mitte steht.
    const worauf = this.fahrende.filter(drauf)
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - b.center.x) - Math.abs(q.koerper.x + q.koerper.width / 2 - b.center.x))[0];
    for (const [i, e] of (L.WAAGEN ?? []).entries())
      M.waageSchritt(this.stand.waagen[i]!, e, dt, worauf?.art === "platte" && worauf.nr === i);
    const vorher = worauf && { x: worauf.koerper.x, y: worauf.koerper.y };
    this.stellen(l.uhr);
    if (worauf && vorher) {
      const dx = worauf.koerper.x - vorher.x, dy = worauf.koerper.y - vorher.y;
      if (Math.hypot(dx, dy) < M.SPRUNGWEITE) l.nehmen(dx, dy);
    }

    const rollend = l.baelle.filter((x) => x.active && !(x.body as Phaser.Physics.Arcade.Body).checkCollision.none
      && (x.getData("weg") || x.getData("nr") === undefined));
    for (const f of this.fahrende) if (f.art === "scooter") {
      const mitte = f.koerper.x + f.koerper.width / 2, halb = f.koerper.width / 2;
      if (l.lebt && b.bottom > f.koerper.y + 10 && b.right > f.koerper.x + 4 && b.left < f.koerper.x + f.koerper.width - 4)
        l.schubsen((Math.sign(b.center.x - mitte) || 1) * M.SCHUBS.weg, -M.SCHUBS.hoch, M.SCHUBS.taumel);
      for (const ball of rollend) if (Math.abs(ball.x - mitte) < halb + 8 && ball.y > f.koerper.y) {
        const bk = ball.body as Phaser.Physics.Arcade.Body;
        bk.velocity.x = (Math.sign(ball.x - mitte) || 1) * Math.max(Math.abs(bk.velocity.x), 320);
      }
    }
    for (const [i, e] of (L.WAAGEN ?? []).entries()) for (const ball of rollend)
      if (this.stand.waagen[i]!.baelle < e.braucht && ball.x > W.k(e.schale[0]) && ball.x < W.k(e.schale[1]) && ball.y > boden - W.k(3.4)) {
        this.stand.waagen[i]!.baelle++;
        ball.destroy();
      }
    for (const [i, e] of (L.DOSEN ?? []).entries())
      if (!this.stand.dosen[i] && rollend.some((x) => x.active && x.x > W.k(e.von) && x.x < W.k(e.bis) && x.y > boden - W.k(2.6)))
        this.stand.dosen[i] = true;
    this.augen.clear();
    for (const d of this.dunkel) {
      // Man sieht hinein, sobald man drin ist; von draussen ist alles zu.
      const drin = b.center.x > d.von && b.center.x < d.bis && b.center.y > d.oben;
      d.flaeche.setAlpha(drin ? 0.6 : 1);
      d.schild.setVisible(!drin);
      if (drin) this.augenMalen(d, l);
    }
  }

  /** Augenpaare im Dunkeln. Die meisten sind aus Pappe und bewegen sich nicht - die anderen gehoeren jemandem. */
  private augenMalen(d: { von: number; bis: number; oben: number }, l: MarktLage): void {
    const paar = (x: number, y: number) => this.augen.fillStyle(0xf4d35e).fillCircle(x - 8, y, 5).fillCircle(x + 8, y, 5)
      .fillStyle(0x0c0d18).fillCircle(x - 8, y, 2).fillCircle(x + 8, y, 2);
    const boden = W.k(this.level.BODEN_ZEILE);
    for (let i = 0, x = d.von + W.k(2.2); x < d.bis - W.k(1); i++, x += W.k(3.1)) paar(x, boden - W.k([1.55, 3.4, 2.3, 4.2][i % 4]!));
    for (const f of l.fuechse) if (f.active && f.x > d.von && f.x < d.bis && f.y > d.oben)
      paar(f.x, (f.body as Phaser.Physics.Arcade.Body).bottom - W.k(1.45));
  }

  /** Ein Pokal hinter Dosen ist erst zu haben, wenn sie liegen. */
  gesperrt(pokal: number): boolean {
    return (this.level.DOSEN ?? []).some((e, i) => e.pokal === pokal && !this.stand.dosen[i]);
  }

  private stellen(uhr: number): void {
    const boden = W.k(this.level.BODEN_ZEILE), g = this.gestell.clear();
    for (const f of this.fahrende) {
      const { x, y } = f.lage(uhr);
      f.koerper.setPosition(x, y);
      (f.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      f.bild.setPosition(x, y - f.oberkante);
      f.dach?.setPosition(x, y - W.k(2.9));
      if (f.dach) g.lineStyle(4, 0x8a9099).lineBetween(x + 8, y, x + 8, y - W.k(2.3)).lineBetween(x + f.koerper.width - 8, y, x + f.koerper.width - 8, y - W.k(2.3));
      if (f.art === "scooter") g.lineStyle(3, 0x59616a).lineBetween(x + 14, y, x + 14, boden - W.k(5));
    }
    let n = 0;
    for (const r of this.level.RAEDER ?? []) {
      const cx = W.k(r.x), cy = W.k(r.nabe) - W.k(2.6);
      g.lineStyle(9, 0x8a9099).lineBetween(cx, cy, cx - W.k(3.4), boden).lineBetween(cx, cy, cx + W.k(3.4), boden);
      g.lineStyle(5, 0xd5dade).strokeCircle(cx, cy, W.k(r.radius));
      for (let i = 0; i < r.gondeln; i++, n++) {
        const f = this.fahrende.find((q) => q.art === "gondel" && q.nr === n)!;
        g.lineStyle(4, 0xd5dade).lineBetween(cx, cy, f.koerper.x + f.koerper.width / 2, f.koerper.y - W.k(2.6));
      }
      g.fillStyle(0xbf0b02).fillCircle(cx, cy, 18);
    }
    for (const [i, e] of (this.level.WAAGEN ?? []).entries()) {
      const s = this.stand.waagen[i]!, { schale, baelle } = this.waagen[i]!;
      const links = W.k((e.schale[0] + e.schale[1]) / 2), rechts = W.k((e.platte[0] + e.platte[1]) / 2), mx = (links + rechts) / 2;
      const oben = W.k(this.level.BODEN_ZEILE - 10.4), kipp = s.hoch / (e.braucht * e.hub) * 46;
      // Die Schale mit den Baellen sinkt, soweit am Boden Platz ist; die Platte steigt.
      schale.y = boden - schale.displayHeight - 14 + (s.baelle ? 10 : 0);
      for (const [j, ball] of baelle.entries()) ball.setVisible(j < s.baelle).setPosition(links + (j - (e.braucht - 1) / 2) * 34, schale.y);
      g.lineStyle(12, 0x7c6a56).lineBetween(mx, oben, mx, boden);
      g.lineStyle(10, 0x59616a).lineBetween(links, oben + kipp, rechts, oben - kipp);
      g.lineStyle(3, 0x59616a).lineBetween(links, oben + kipp, W.k(e.schale[0]) + 8, schale.y + 6).lineBetween(links, oben + kipp, W.k(e.schale[1]) - 8, schale.y + 6);
      const p = this.fahrende.find((q) => q.art === "platte" && q.nr === i)!.koerper;
      g.lineBetween(rechts, oben - kipp, p.x + 8, p.y).lineBetween(rechts, oben - kipp, p.x + p.width - 8, p.y);
    }
    for (const [i, e] of (this.level.DOSEN ?? []).entries()) {
      const m = W.k((e.von + e.bis) / 2), liegt = this.stand.dosen[i];
      const turm = [[-28, 0], [0, 0], [28, 0], [-14, 1], [14, 1], [0, 2]];
      for (const [j, d] of this.dosen[i]!.entries()) {
        const [dx, lage] = turm[j]!;
        if (liegt) d.setPosition(m - 50 + j * 21, boden - 2).setRotation(j % 2 ? Math.PI / 2 : -Math.PI / 2).setOrigin(0.5, 0.5).setY(boden - 12);
        else d.setPosition(m + dx!, boden - lage! * 31).setRotation(0).setOrigin(0.5, 1);
      }
    }
  }

  /** GRAUE KLOETZE: Bauten in den richtigen Massen, bis die Kulisse gemalt ist. */
  private grauKloetze(): void {
    const L = this.level, boden = W.k(L.BODEN_ZEILE), s = this.szene;
    const schild = (x: number, y: number, t: string) => s.add.text(x, y, t, { fontFamily: "system-ui, sans-serif",
      fontSize: "18px", fontStyle: "bold", color: "#3a3f46" }).setOrigin(0.5, 0).setDepth(TIEFE.schild);
    for (const [von, bis, zeile, art] of L.EINWEG ?? []) {
      s.add.rectangle(W.k(von), W.k(zeile) + 7, W.k(bis - von), boden - W.k(zeile) - 7, 0xb9c0c6, 0.75).setOrigin(0, 0).setDepth(-3);
      s.add.rectangle(W.k(von), W.k(zeile), W.k(bis - von), 14, 0x8a9099).setOrigin(0, 0).setStrokeStyle(2.5, 0x000000).setDepth(TIEFE.hinten);
      schild(W.k((von + bis) / 2), W.k(zeile) + 22, art);
    }
    for (const [von, bis, oben] of L.MAUERN ?? [])
      s.add.rectangle(W.k(von), W.k(oben), W.k(bis - von), boden - W.k(oben), 0x6d7177).setOrigin(0, 0).setStrokeStyle(2.5, 0x000000).setDepth(0.3);
    for (const w of L.WAAGEN ?? [])
      schild(W.k((w.schale[0] + w.schale[1]) / 2), boden - W.k(4.4), `${w.braucht} Bälle in die Schale,\ndann auf die Platte!`).setAlign("center");
    for (const b of L.BAHNEN ?? []) {
      const g = s.add.graphics().setDepth(TIEFE.hinten);
      const p = b.weg.map(([x, y]) => ({ x: W.k(x) + 68, y: W.k(y) + 40 }));
      for (const q of p) g.lineStyle(6, 0x7c6a56).lineBetween(q.x, q.y, q.x, boden);
      g.lineStyle(16, 0x6fa9c4).strokePoints(p as Phaser.Math.Vector2[]);
    }
  }
}
