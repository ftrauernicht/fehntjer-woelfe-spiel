/**
 * DER HAFEN IM BILD - stellt auf, was logik/hafen.ts rechnet, und bewegt es.
 *
 * Aufgebaut wie spiel/markt.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert).
 */
import Phaser from "phaser";
import type { Teile } from "../logik/auflage.js";
import * as H from "../logik/hafen.js";
import { HAFEN_ZIER, hafenZierStuecke } from "../logik/hafen-zier.js";
import type { Level } from "../logik/level.js";
import { Sprechblase } from "./sprechblase.js";
import * as W from "../logik/werte.js";
import { budenZeichnen, frontBild, levelGemalt } from "./bauplan-zier.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
type Art = "kurre" | "kran" | "schiff";
interface Fahrendes {
  art: Art; nr: number; /** Nummer des Krans oder Schiffs, zu dem dieser Boden gehoert. */ von: number;
  bild: Bild; koerper: Kasten; oberkante: number; lage: (uhr: number) => { x: number; y: number };
}

/** So lange fliegt die Diebin davon (s). */
const FLUG = 1.7;
/** `bude`: wie die gemalte Lage "hinten" (logik/hafen-zier.ts), wo eingebaute Level ihre Buden haben. */
const TIEFE = { bude: -2.8, gestell: -2.5, hinten: -2, wagen: 0.5, figur: 0.6, dunkel: 4.8, moewe: 5.2 };
/**
 * Wo in den beiden Moewenbildern der Koerper sitzt, als Anteil der Bildhoehe.
 * Beide sind in kunst/hafen.mjs mit demselben Koerper gezeichnet (Mitte bei
 * y = 38), aber verschieden hoch (54 und 72), weil der Fluegel einmal nach oben
 * und einmal nach unten heraussteht. Mit dem Ursprung in der Bildmitte sprang
 * der Koerper bei jedem Bildwechsel um 9 Spielpixel - der Vogel hopste, statt
 * zu fliegen. Am Koerper verankert bewegt sich nur noch der Fluegel.
 */
const MOEWE_KOERPER = { "moewe-auf": 38 / 54, "moewe-ab": 38 / 72 } as const;
/** So nah (Spielpixel) muss man an Theke, Katze, Fischer und Seehund heran. */
const REICHWEITE = { brot: 50, hungrig: 62, winde: 46 };

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface HafenLage {
  lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body; blick: 1 | -1;
  nehmen(dx: number, dy: number): void;
}

export class Hafen {
  stand: H.HafenStand;
  readonly fahrende: Fahrendes[] = [];
  private gestell: Phaser.GameObjects.Graphics;
  private theken: Bild[];
  private hungrige: Array<{ bild: Bild; ruf: Sprechblase }>;
  private winden: Bild[];
  private moewe: Bild;
  private brot: Bild;
  /** Die Diebin mit dem Broetchen, solange sie davonfliegt - nur Anzeige. */
  private beute: [moewe: Bild, brot: Bild];
  private flug: { x: number; y: number; seite: number; ab: number } | null = null;
  private dunkel: Array<{ flaeche: Kasten; front: Bild; von: number; bis: number; oben: number }> = [];

  constructor(szene: Phaser.Scene, levelName: string, private level: Level, teile: Teile, masz: number,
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
      // Drinnen liegt ein Schatten ueber allem; die Bordwand davor wird durchsichtig.
      const y = W.k(r.oben) + 14, nr = this.dunkel.length;
      this.dunkel.push({ von: W.k(r.von), bis: W.k(r.bis), oben: W.k(r.oben),
        flaeche: szene.add.rectangle(W.k(r.von), y, W.k(r.bis - r.von), boden - y, 0x101018, 0.35).setOrigin(0, 0).setDepth(TIEFE.dunkel),
        front: szene.add.image(W.k(r.von), y, frontBild(szene, `zier-${levelName}-rumpf-${nr}`, "rumpf", W.k(r.bis - r.von), boden - y))
          .setOrigin(0, 0).setDepth(TIEFE.dunkel + 0.1) });
    }
    // Die Bude selbst malt in eingebauten Leveln die Kulisse; sonst zeichnet sie das Spiel (ADR 0098, Nachtrag).
    if (!levelGemalt(levelName)) budenZeichnen(szene, level.BUDEN ?? [], level.BODEN_ZEILE, TIEFE.bude);
    this.theken = (level.BUDEN ?? []).map(([x, zeile]) => teil("broetchen", W.k(x), W.k(zeile), TIEFE.figur));
    this.hungrige = (level.HUNGRIGE ?? []).map((e) => {
      // Auf dem Bogen schauen sie nach rechts; gespiegelt sehen sie dem Wolf entgegen.
      const bild = teil(e.art, W.k(e.x), W.k(e.zeile) + 3, TIEFE.figur).setOrigin(0.5, 1).setFlipX(true);
      // Der Zipfel zeigt auf den Kopf, gleich wie gross die Figur ist.
      return { bild, ruf: new Sprechblase(szene, bild.x, bild.y - bild.displayHeight - 4).setDepth(TIEFE.figur + 0.1) };
    });
    this.winden = (level.NETZE ?? []).map((e) => teil("winde", W.k(e.x), W.k(e.zeile), TIEFE.figur));
    this.moewe = teil("moewe-auf", 0, 0, TIEFE.moewe).setVisible(false);
    this.brot = teil("broetchen", 0, 0, TIEFE.moewe).setVisible(false);
    this.beute = [teil("moewe-ab", 0, 0, TIEFE.moewe).setVisible(false), teil("broetchen", 0, 0, TIEFE.moewe).setVisible(false)];
    for (const z of zierBilder(levelName, level)) szene.add.image(z.i * HAFEN_ZIER.BREIT, z.oben, z.name).setOrigin(0, 0).setDepth(z.tiefe);
    this.stellen(0);
  }

  nachLaden(uhr: number): void { this.flugEnde(); this.stellen(uhr); this.moewe.setVisible(false); this.brot.setVisible(false); }

  /** Ein Pokal im Netz oder in der Obhut eines Hungrigen ist erst zu haben, wenn er frei ist. */
  gesperrt(pokal: number): boolean {
    return (this.level.NETZE ?? []).some((e, i) => e.pokal === pokal && !this.stand.netze[i])
      || (this.level.HUNGRIGE ?? []).some((e, i) => e.pokal === pokal && !this.stand.satt[i]);
  }

  /**
   * Ein Bild weiter: erst faehrt alles, dann Netz, Broetchen und Moewe.
   *
   * ZU ZWEIT hat einer das Broetchen: wer es an der Theke holt (`brotBei`).
   * Ihm folgt die Moewe, er bringt es zum Hungrigen. Allein steht `brotBei`
   * nie im Stand - der bleibt, wie er vor dem Koop war.
   */
  schritt(dt: number, uhr: number, woelfe: readonly HafenLage[], baelle: Phaser.Physics.Arcade.Image[]): void {
    const L = this.level, s = this.stand;
    const mitte = woelfe.map((l) => ({ x: l.koerper.center.x, y: l.koerper.center.y }));
    const worauf = woelfe.map((l, j) => this.fahrende.filter((f) => l.lebt && l.amBoden && Math.abs(l.koerper.bottom - f.koerper.y) < 6
      && l.koerper.right > f.koerper.x && l.koerper.left < f.koerper.x + f.koerper.width)
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - mitte[j]!.x) - Math.abs(q.koerper.x + q.koerper.width / 2 - mitte[j]!.x))[0]);
    for (const [i, e] of (L.KRAENE ?? []).entries())
      if (e.wartetAuf !== undefined && s.satt[e.wartetAuf]) s.kraene[i]! += dt;
    for (const [i, e] of (L.SCHIFFE ?? []).entries()) {
      // Wer an Bord hochspringt, ist noch an Bord.
      const schiff = s.schiffe[i]!, besetzt = woelfe.some((l, j) => l.lebt && mitte[j]!.x > schiff.x && mitte[j]!.x < schiff.x + W.k(e.breit)
        && (worauf[j] ? worauf[j].art === "schiff" && worauf[j].von === i : schiff.leer === 0 && !l.amBoden));
      // Abgeholt wird, wer am naechsten steht.
      H.schiffSchritt(schiff, e, dt, besetzt, mitte[woelfe.length === 1 ? 0 : this.naechster(woelfe, mitte, schiff.x + W.k(e.breit) / 2)]!.x);
    }
    const vorher = worauf.map((w) => w && { x: w.koerper.x, y: w.koerper.y });
    this.stellen(uhr);
    for (const [j, l] of woelfe.entries()) {
      const w = worauf[j], v = vorher[j];
      if (w && v) l.nehmen(w.koerper.x - v.x, w.koerper.y - v.y);
    }

    const rollend = baelle.filter((q) => q.active && q.getData("weg") && !(q.body as Phaser.Physics.Arcade.Body).checkCollision.none);
    for (const [i, e] of (L.NETZE ?? []).entries())
      if (rollend.some((q) => Phaser.Math.Distance.Between(q.x, q.y, W.k(e.x), W.k(e.zeile)) < REICHWEITE.winde)) s.netze[i] = true;

    const nah = (j: number, zx: number, zy: number, r: number) => Phaser.Math.Distance.Between(zx, zy, mitte[j]!.x, mitte[j]!.y) < r;
    if (!s.brot) for (const [j, l] of woelfe.entries())
      if (l.lebt && (L.BUDEN ?? []).some(([bx, zeile]) => nah(j, W.k(bx), W.k(zeile), REICHWEITE.brot))) {
        s.brot = true; s.moewe.ruhe = 0.8;
        if (woelfe.length > 1) s.brotBei = j;
        break;
      }
    // Wer das Broetchen hat - oder, solange es keiner hat, der erste, der steht.
    const t = s.brot ? (woelfe.length > 1 ? s.brotBei ?? 0 : 0) : Math.max(0, woelfe.findIndex((l) => l.lebt));
    const l = woelfe[t]!, x = mitte[t]!.x, y = mitte[t]!.y, b = l.koerper;
    if (l.lebt) {
      for (const [i, e] of (L.HUNGRIGE ?? []).entries())
        if (s.brot && !s.satt[i] && nah(t, W.k(e.x), W.k(e.zeile - 0.9), REICHWEITE.hungrig)) { s.satt[i] = true; s.brot = false; }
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
        this.davonfliegen(von.x, von.y, Math.sign(m.ab) || 1, uhr);
      }
    }
    this.figurenStellen(uhr, woelfe, mitte, t);
  }

  /** Der Wolf, der `x` am naechsten steht - von denen, die stehen. */
  private naechster(woelfe: readonly HafenLage[], mitte: ReadonlyArray<{ x: number }>, x: number): number {
    let beste = 0;
    for (const [j, l] of woelfe.entries())
      if (l.lebt && (!woelfe[beste]!.lebt || Math.abs(mitte[j]!.x - x) < Math.abs(mitte[beste]!.x - x))) beste = j;
    return beste;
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

  private figurenStellen(uhr: number, woelfe: readonly HafenLage[], mitte: ReadonlyArray<{ x: number; y: number }>, t: number): void {
    const s = this.stand, m = s.moewe, l = woelfe[t]!, x = mitte[t]!.x, y = mitte[t]!.y;
    this.flugStellen(uhr);
    this.brot.setVisible(s.brot && l.lebt).setPosition(x + l.blick * 30, y + 8);
    this.moewe.setVisible(m.da && l.lebt);
    if (m.da) {
      const schlag = Math.sin(uhr * 13), bild = schlag > 0 ? "moewe-auf" : "moewe-ab";
      this.moewe.setFrame(bild).setOrigin(0.5, MOEWE_KOERPER[bild]).setFlipX(m.ab > 0)
        .setPosition(x + m.ab, y - H.moeweHoch(m.ab) + schlag * 5);
    }
    for (const t of this.theken) t.setVisible(!s.brot);
    // Wer naeher kommt, erfaehrt, was es fuer ein Broetchen gibt. "Hunger!" allein hat nicht
    // gesagt, dass die Katze den Pokal erst danach hergibt (Rueckmeldung 23.12.2026).
    for (const [i, q] of this.hungrige.entries()) {
      const e = this.level.HUNGRIGE![i]!, nah = mitte.some((p) => Math.abs(p.x - W.k(e.x)) < W.k(NAH_HUNGRIG));
      q.ruf.sagen(s.satt[i] ? (e.pokal === undefined ? "Danke! Der Kran läuft." : "Danke! Der Pokal ist deiner.")
        : !nah ? "Hunger!" : s.brot ? "Her damit!" : e.pokal === undefined ? "Ein Fischbrötchen?\nDann läuft mein Kran!"
        : "Ein Fischbrötchen?\nDann kriegst du den Pokal!");
    }
    for (const d of this.dunkel) {
      const drin = mitte.some((p) => p.x > d.von && p.x < d.bis && p.y > d.oben);
      d.flaeche.setVisible(drin);
      d.front.setAlpha(drin ? 0.12 : 1);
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
      // Die Leinen sind an Bug und Heck FESTGEMACHT: bis auf die Reling, mit einer Klampe.
      // Vorher endeten sie eine halbe Kachel darueber in der Luft (Rueckmeldung 23.12.2026).
      const fest = W.k(12) + 7, bug = x + 18, heck = x + W.k(e.breit) - 18;
      g.lineStyle(2, 0x59616a).lineBetween(bug, fest, x + W.k(9), W.k(1.5)).lineBetween(x + W.k(9), W.k(1.5), heck, fest);
      g.fillStyle(0x3a3f46).fillRect(bug - 7, fest - 4, 14, 6).fillRect(heck - 7, fest - 4, 14, 6);
      for (let j = 1; j < 18; j++) {
        const p = j / 18, links = p < 0.5, q = links ? p * 2 : (p - 0.5) * 2;
        const fx = links ? Phaser.Math.Linear(bug, x + W.k(9), q) : Phaser.Math.Linear(x + W.k(9), heck, q);
        const fy = links ? Phaser.Math.Linear(fest, W.k(1.5), q) : Phaser.Math.Linear(W.k(1.5), fest, q);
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

}


/** So nah (Kacheln) muss man an einen Hungrigen heran, damit er sagt, was er will. */
const NAH_HUNGRIG = 8;

/** Die gemalten Lagen (kunst/hafen-kulisse.mjs), Stueck fuer Stueck. */
function zierBilder(levelName: string, L: Level) {
  // Ein Level aus dem Levelmaker hat keine gemalte Kulisse (spiel/bauplan-zier.ts).
  if (!levelGemalt(levelName)) return [];
  const n = hafenZierStuecke(L.LEVEL_BREITE, W.KACHEL);
  return HAFEN_ZIER.LAGEN.flatMap((z) => Array.from({ length: n }, (_, i) => ({ ...z, i, name: `zier-${levelName}-${z.lage}-${i}` })));
}
export function hafenLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
  if (levelGemalt(levelName)) for (const i of (L.RUEMPFE ?? []).keys()) szene.load.image(`zier-${levelName}-rumpf-${i}`, `zier-${levelName}-rumpf-${i}.png`);
}
