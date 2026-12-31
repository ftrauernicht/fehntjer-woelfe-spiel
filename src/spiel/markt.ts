/**
 * DER GALLIMARKT IM BILD - stellt auf, was logik/markt.ts rechnet, und bewegt es.
 *
 * Aufgebaut wie spiel/dorf.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert). Wo etwas faehrt und
 * wen es traegt, entscheidet die Logik; hier werden nur Lagen gesetzt.
 */
import Phaser from "phaser";
import * as M from "../logik/markt.js";
import * as G from "../logik/gleich-rechnen.js";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import { MARKT_ZIER, zierStuecke } from "../logik/markt-zier.js";
import * as W from "../logik/werte.js";
import { frontBild, levelGemalt } from "./bauplan-zier.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
type Art = "gondel" | "scooter" | "stamm" | "platte";
interface Fahrendes {
  art: Art; nr: number; bild: Bild; koerper: Kasten; oberkante: number; dach?: Bild;
  lage: (uhr: number) => { x: number; y: number };
}

const TIEFE = { gestell: -2.5, hinten: -2, wagen: 0.5, rueckwand: -2.7, dunkel: 4.8, laternen: 4.9 };
/** So weit vor der Mitte sitzt das Gesicht eines Fuchses, in Pixeln. */
const VORN = 17;
const NAME: Record<Art, string> = { gondel: "gondel", scooter: "autoscooter", stamm: "baumstamm", platte: "waagplatte" };

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface MarktLage {
  lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body;
  nehmen(dx: number, dy: number): void;
  /** Angerempelt: kein Treffer, nur ein Stoss. */
  schubsen(vx: number, vy: number, taumel: number): void;
}

export class Markt {
  stand: M.MarktStand;
  readonly fahrende: Fahrendes[] = [];
  private gestell: Phaser.GameObjects.Graphics;
  private waagen: Array<{ schale: Bild; baelle: Bild[] }> = [];
  private dosen: Bild[][] = [];
  private dunkel: Array<{ flaeche: Kasten; front: Bild; von: number; bis: number; oben: number }> = [];
  private augen: Phaser.GameObjects.Graphics;
  private laternen: Phaser.GameObjects.Graphics;
  private bauten: Bild[] = [];
  private lampen: Bild[] = [];

  constructor(szene: Phaser.Scene, levelName: string, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten,
              fest: (x: number, y: number, b: number, h: number) => unknown) {
    this.stand = M.marktStart(level);
    const boden = W.k(level.BODEN_ZEILE);
    for (const z of zierBilder(levelName, level)) {
      const bild = szene.add.image(z.i * MARKT_ZIER.BREIT, z.oben, z.name).setOrigin(0, 0).setDepth(z.tiefe);
      if (z.lage === "hinten") this.bauten.push(bild);
      if (z.lage === "licht") this.lampen.push(bild.setVisible(false));
    }
    this.gestell = szene.add.graphics().setDepth(TIEFE.gestell);
    this.laternen = szene.add.graphics().setDepth(TIEFE.laternen);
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
    for (const [von, bis, oben, unten] of level.MAUERN ?? []) {
      const hoch = (unten === undefined ? boden : W.k(unten)) - W.k(oben);
      fest(W.k(von), W.k(oben), W.k(bis - von), hoch);
      // Von draussen deckt die Fassade sie zu; von drinnen muss man sehen, wo man nur geduckt durchkommt.
      szene.add.rectangle(W.k(von), W.k(oben), W.k(bis - von), hoch, 0x463c5a).setOrigin(0, 0).setDepth(TIEFE.dunkel + 0.05);
    }
    for (const _ of level.DOSEN ?? []) this.dosen.push(Array.from({ length: 6 }, () =>
      szene.add.image(0, 0, "kulisse", "dose").setOrigin(0.5, 1).setScale(masz).setDepth(TIEFE.wagen)));
    this.augen = szene.add.graphics().setDepth(TIEFE.dunkel + 0.1);
    for (const [i, [von, bis, oben]] of (level.DUNKEL ?? []).entries()) {
      const y = W.k(oben) + 14, hoch = boden - y, flaeche = (farbe: number, tiefe: number) => szene.add.rectangle(W.k(von), y, W.k(bis - von), hoch, farbe).setOrigin(0, 0).setDepth(tiefe);
      // Die Rueckwand: Drinnen sieht man nicht bis in die Stadt.
      flaeche(0x4a4458, TIEFE.rueckwand);
      this.dunkel.push({ von: W.k(von), bis: W.k(bis), oben: W.k(oben), flaeche: flaeche(0x0c0d18, TIEFE.dunkel).setAlpha(0.6),
        front: szene.add.image(W.k(bis), y, frontBild(szene, `zier-${levelName}-fassade-${i}`, "fassade", W.k(bis - von), hoch))
          .setOrigin(1, 0).setDepth(TIEFE.dunkel + 0.1) });
    }
    this.stellen(0);
  }

  nachLaden(uhr: number): void { this.stellen(uhr); }

  /**
   * Ein Bild weiter: erst faehrt alles, dann wird gefragt, wen es anstoesst.
   * `stand.schubs` zaehlt fuer Spieler 1; den Schubs eines zweiten Wolfs
   * zaehlt die Szene selbst herunter, damit der Stand allein bleibt, wie er war.
   */
  schritt(dt: number, uhr: number, woelfe: readonly MarktLage[],
          baelle: Phaser.Physics.Arcade.Image[], fuechse: Phaser.Physics.Arcade.Sprite[]): void {
    const L = this.level, boden = W.k(L.BODEN_ZEILE);
    this.stand.schubs = Math.max(0, this.stand.schubs - dt);
    const drauf = (l: MarktLage, f: Fahrendes) => l.lebt && l.amBoden && Math.abs(l.koerper.bottom - f.koerper.y) < 6
      && l.koerper.right > f.koerper.x && l.koerper.left < f.koerper.x + f.koerper.width;
    // Nur EINE Unterlage nimmt ihn mit, auch wenn zwei nebeneinander fahren: die, auf der seine Mitte steht.
    const worauf = woelfe.map((l) => this.fahrende.filter((f) => drauf(l, f))
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - l.koerper.center.x) - Math.abs(q.koerper.x + q.koerper.width / 2 - l.koerper.center.x))[0]);
    for (const [i, e] of (L.WAAGEN ?? []).entries())
      M.waageSchritt(this.stand.waagen[i]!, e, dt, worauf.some((w) => w?.art === "platte" && w.nr === i));
    const vorher = worauf.map((w) => w && { x: w.koerper.x, y: w.koerper.y });
    this.stellen(uhr);
    for (const [j, l] of woelfe.entries()) {
      const w = worauf[j], v = vorher[j];
      if (!w || !v) continue;
      const dx = w.koerper.x - v.x, dy = w.koerper.y - v.y;
      if (G.hypot(dx, dy) < M.SPRUNGWEITE) l.nehmen(dx, dy);
    }

    const rollend = baelle.filter((x) => x.active && !(x.body as Phaser.Physics.Arcade.Body).checkCollision.none
      && (x.getData("weg") || x.getData("nr") === undefined));
    for (const f of this.fahrende) if (f.art === "scooter") {
      const mitte = f.koerper.x + f.koerper.width / 2, halb = f.koerper.width / 2;
      for (const l of woelfe) {
        const b = l.koerper;
        if (l.lebt && b.bottom > f.koerper.y + 10 && b.right > f.koerper.x + 4 && b.left < f.koerper.x + f.koerper.width - 4)
          l.schubsen((Math.sign(b.center.x - mitte) || 1) * M.SCHUBS.weg, -M.SCHUBS.hoch, M.SCHUBS.taumel);
      }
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
      // Man sieht hinein, sobald einer drin ist; von draussen ist alles zu.
      const drin = woelfe.some((l) => l.koerper.center.x > d.von && l.koerper.center.x < d.bis && l.koerper.center.y > d.oben);
      d.flaeche.setVisible(drin);
      d.front.setVisible(!drin);
      if (drin) this.augenMalen(d, fuechse);
    }
  }

  /** Augenpaare im Dunkeln. Die meisten sind aus Pappe und bewegen sich nicht - die anderen gehoeren jemandem. */
  private augenMalen(d: { von: number; bis: number; oben: number }, fuechse: Phaser.Physics.Arcade.Sprite[]): void {
    const paar = (x: number, y: number, a = 8, r = 5) => this.augen.fillStyle(0xf4d35e).fillCircle(x - a, y, r).fillCircle(x + a, y, r)
      .fillStyle(0x0c0d18).fillCircle(x - a, y, r * 0.4).fillCircle(x + a, y, r * 0.4);
    const boden = W.k(this.level.BODEN_ZEILE);
    for (let i = 0, x = d.von + W.k(2.2); x < d.bis - W.k(1); i++, x += W.k(3.1)) paar(x, boden - W.k([2.7, 3.4, 2.5, 4.2][i % 4]!)); // ueber Kopfhoehe: Pappe gehoert keinem Gesicht
    // Die Augen eines Fuchses sitzen in SEINEM Gesicht: vorn am Kopf, wohin er schaut,
    // und so eng beieinander wie seine eigenen (gemessen am Bild, 23.12.2026).
    for (const f of fuechse) if (f.active && f.x > d.von && f.x < d.bis && f.y > d.oben)
      paar(f.x + (f.flipX ? -1 : 1) * VORN, (f.body as Phaser.Physics.Arcade.Body).bottom - W.k(1.45) - 2, 4.5, 3.6);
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
      if (f.art === "scooter") g.lineStyle(3, 0x59616a).lineBetween(x + 14, y, x + 14, boden - W.k(2.7));
    }
    let n = 0;
    for (const r of this.level.RAEDER ?? []) {
      const cx = W.k(r.x), cy = W.k(r.nabe) - W.k(2.6);
      g.lineStyle(9, 0x8a9099).lineBetween(cx, cy, cx - W.k(3.4), boden).lineBetween(cx, cy, cx + W.k(3.4), boden);
      g.lineStyle(6, 0xe4e7e6).strokeCircle(cx, cy, W.k(r.radius)).lineStyle(3, 0xb5412f).strokeCircle(cx, cy, W.k(r.radius - 0.7));
      const dreh = uhr / M.RAD_UMLAUF * Math.PI * 2;
      for (let i = 0; i < 32; i++) { const w = dreh + i * Math.PI / 16;
        g.lineStyle(2, 0xc3c9cb).lineBetween(cx + Math.cos(w) * W.k(r.radius - 0.7), cy + Math.sin(w) * W.k(r.radius - 0.7), cx + Math.cos(w + 0.1) * W.k(r.radius), cy + Math.sin(w + 0.1) * W.k(r.radius));
        g.fillStyle(i % 2 ? 0xffe08a : 0xff9d6b).fillCircle(cx + Math.cos(w) * W.k(r.radius - 0.35), cy + Math.sin(w) * W.k(r.radius - 0.35), 4); }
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

  /** Abends werden die Bauten dunkler, und die Lampen gehen an. */
  beleuchten(farbe: number, lichter: number, kaehne: Bild[]): void {
    for (const b of this.bauten) b.setTint(farbe);
    for (const b of this.lampen) b.setAlpha(lichter).setVisible(lichter > 0);
    // Lichterboote: Auf jedem Kahn brennen Laternen. Sie folgen dem Bild, sie merken sich nichts.
    this.laternen.clear();
    if (lichter > 0) for (const k of kaehne) {
      const o = k.getTopLeft(), y = o.y! + k.displayHeight * 0.12;
      for (const [j, f] of [0xffdf85, 0xff9d6b, 0xa6dcff, 0xffdf85].entries()) { const x = o.x! + k.displayWidth * (0.14 + j * 0.24);
        this.laternen.fillStyle(f, 0.13 * lichter).fillCircle(x, y, 30).fillStyle(f, 0.2 * lichter).fillCircle(x, y, 17).fillStyle(f, lichter).fillCircle(x, y, 6); }
    }
  }
}

/** Alle Stuecke der gemalten Kulisse (kunst/markt-kulisse.mjs). */
function zierBilder(levelName: string, L: Level) {
  // Ein Level aus dem Levelmaker hat keine gemalte Kulisse (spiel/bauplan-zier.ts).
  if (!levelGemalt(levelName)) return [];
  const n = zierStuecke(L.LEVEL_BREITE, W.KACHEL);
  return MARKT_ZIER.LAGEN.flatMap((z) => Array.from({ length: n - z.ab }, (_, j) => ({ ...z, i: z.ab + j, name: `zier-${levelName}-${z.lage}-${z.ab + j}` })));
}
export function marktLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
  if (levelGemalt(levelName)) for (const i of (L.DUNKEL ?? []).keys()) szene.load.image(`zier-${levelName}-fassade-${i}`, `zier-${levelName}-fassade-${i}.png`);
}
