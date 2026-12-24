/**
 * DAS TIMMELER MEER IM BILD - stellt auf, was logik/meer.ts und logik/wind.ts
 * rechnen, und bewegt es (Level 6, ADR 0051).
 *
 * Aufgebaut wie spiel/hafen.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert). Fahnen, Wimpel,
 * Segel und das Kraeuseln auf dem Wasser sind reine Anzeige: Sie lesen den
 * Wind aus der Spieluhr und merken sich nichts.
 */
import Phaser from "phaser";
import type { Teile } from "../logik/auflage.js";
import { schiffSchritt } from "../logik/hafen.js";
import type { Level } from "../logik/level.js";
import * as M from "../logik/meer.js";
import { MEER_VOEGEL, MEER_ZIER, meerZierStuecke } from "../logik/meer-zier.js";
import { STILL, windAn, windLage, windSchub, windStrecke, WIND_VORLAUF, type WindLage } from "../logik/wind.js";
import { Sprechblase } from "./sprechblase.js";
import * as W from "../logik/werte.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
interface Fahrendes {
  art: "tretboot" | "jolle"; nr: number; bild: Bild; koerper: Kasten; oberkante: number;
  lage: (uhr: number) => { x: number; y: number };
}

const TIEFE = { fahne: -2.4, segel: 0.45, boot: 0.5, figur: 0.6, vogel: 4.9, haus: 4.8, kraeusel: 5.05 };
/** So nah (Kacheln) muss man an die Verleiherin heran, damit sie den Wind erklaert. */
const NAH_VERLEIH = 9;
/** Stange, Wimpel, Mast in Spielpixeln. */
// Gross genug, dass man den Wimpel aus einer halben Bildbreite heben sieht.
const STANGE = W.k(2.4), WIMPEL = 54, MAST = W.k(4.4);

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface MeerLage {
  lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body;
  nehmen(dx: number, dy: number): void;
}

export class Meer {
  stand: M.MeerStand;
  readonly fahrende: Fahrendes[] = [];
  private zeichnung: Phaser.GameObjects.Graphics;
  private kraeusel: Phaser.GameObjects.Graphics;
  private haeuser: Array<{ front: Bild; von: number; bis: number; oben: number }> = [];
  private verleih: { bild: Bild; ruf: Sprechblase } | null = null;
  private wasserY: number;

  constructor(szene: Phaser.Scene, levelName: string, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten,
              fest: (x: number, y: number, b: number, h: number) => unknown) {
    this.stand = M.meerStart(level);
    this.wasserY = W.k(level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE;
    this.zeichnung = szene.add.graphics().setDepth(TIEFE.fahne);
    this.kraeusel = szene.add.graphics().setDepth(TIEFE.kraeusel);
    const teil = (name: string, x: number, y: number, tiefe: number) =>
      szene.add.image(x, y, "kulisse", name).setScale(masz).setDepth(tiefe);
    const fahrend = (art: Fahrendes["art"], name: string, nr: number, lage: Fahrendes["lage"]) => {
      const t = teile[name]!, { x, y } = lage(0);
      this.fahrende.push({ art, nr, lage, oberkante: t.oberkante, bild: teil(name, x, y, TIEFE.boot).setOrigin(0, 0),
        koerper: einweg(x / W.KACHEL, (x + t.breite) / W.KACHEL, y / W.KACHEL) });
    };
    for (const [i, e] of (level.TRETBOOTE ?? []).entries()) fahrend("tretboot", "tretboot", i, (t) => ({ x: M.tretbootX(e, t), y: W.k(e.zeile) }));
    for (const [i, e] of (level.JOLLEN ?? []).entries()) fahrend("jolle", "jolle", i, () => ({ x: this.stand.jollen[i]!.x, y: W.k(e.zeile) }));
    // Das Bootshaus traegt oben; die Front davor wird durchsichtig, wenn einer drin ist.
    for (const [i, b] of (level.BOOTSHAEUSER ?? []).entries()) {
      fest(W.k(b.von), W.k(b.oben), W.k(b.bis - b.von), W.k(b.tuer - b.oben));
      this.haeuser.push({ von: W.k(b.von), bis: W.k(b.bis), oben: W.k(b.oben),
        front: szene.add.image(W.k(b.von) - 24, W.k(b.oben) - 70, `zier-${levelName}-bootshaus-${i}`).setOrigin(0, 0).setDepth(TIEFE.haus) });
    }
    if (level.VERLEIH) {
      const [x, zeile] = level.VERLEIH;
      const bild = teil("verleiher-winkt", W.k(x), W.k(zeile) + 3, TIEFE.figur).setOrigin(0.5, 1);
      this.verleih = { bild, ruf: new Sprechblase(szene, bild.x, bild.y - W.k(3.3)).setDepth(TIEFE.figur + 0.1) };
    }
    // Die Voegel schwimmen IM Wasser: Der Wassersaum davor deckt ihre Wasserlinie zu.
    for (const [x, zeile, name, spiegeln] of MEER_VOEGEL)
      teil(name, W.k(x), W.k(zeile), zeile >= level.BODEN_ZEILE + 0.3 ? TIEFE.vogel : -1).setOrigin(0.5, 1).setFlipX(spiegeln);
    for (const z of zierBilder(levelName, level)) szene.add.image(z.i * MEER_ZIER.BREIT, z.oben, z.name).setOrigin(0, 0).setDepth(z.tiefe);
    this.stellen(0);
    this.anzeigen(0, []);
  }

  nachLaden(uhr: number): void { this.stellen(uhr); this.anzeigen(uhr, []); }

  /**
   * Ein Bild weiter: erst fahren die Boote und nehmen mit, wer darauf steht,
   * dann schiebt der Wind jeden, der in der Luft ist.
   */
  schritt(dt: number, uhr: number, woelfe: readonly MeerLage[]): void {
    const mitte = woelfe.map((l) => ({ x: l.koerper.center.x, y: l.koerper.center.y }));
    const worauf = woelfe.map((l, j) => this.fahrende.filter((f) => l.lebt && l.amBoden && Math.abs(l.koerper.bottom - f.koerper.y) < 6
      && l.koerper.right > f.koerper.x && l.koerper.left < f.koerper.x + f.koerper.width)
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - mitte[j]!.x) - Math.abs(q.koerper.x + q.koerper.width / 2 - mitte[j]!.x))[0]);
    for (const [i, e] of (this.level.JOLLEN ?? []).entries()) {
      const s = this.stand.jollen[i]!;
      const besetzt = woelfe.some((l, j) => l.lebt && mitte[j]!.x > s.x && mitte[j]!.x < s.x + W.k(e.breit)
        && (worauf[j] ? worauf[j].art === "jolle" && worauf[j].nr === i : s.leer === 0 && !l.amBoden));
      // Abgeholt wird, wer am naechsten ist; allein ist das der eine.
      const wer = woelfe.length === 1 ? 0 : this.naechster(mitte, s.x + W.k(e.breit) / 2);
      const wind = windAn(this.level, (s.x + W.k(e.breit) / 2) / W.KACHEL, uhr);
      schiffSchritt(s, e, dt, besetzt, mitte[wer]!.x, M.jolleTempo(wind.kraft));
    }
    const vorher = worauf.map((w) => w && { x: w.koerper.x, y: w.koerper.y });
    this.stellen(uhr);
    for (const [j, l] of woelfe.entries()) {
      const w = worauf[j], v = vorher[j];
      if (w && v) {
        const dx = w.koerper.x - v.x;
        l.nehmen(dx, w.koerper.y - v.y);
        this.stand.schwung[j] = dt > 0 ? dx / dt : 0;
      // Der Wind schiebt nur in der Luft (ADR 0051): Am Boden steht man fest.
      } else if (l.lebt && !l.amBoden) {
        const dx = windSchub(windAn(this.level, mitte[j]!.x / W.KACHEL, uhr), dt) + (this.stand.schwung[j] ?? 0) * dt;
        if (dx !== 0) l.nehmen(dx, 0);
      } else this.stand.schwung[j] = 0;
    }
    this.anzeigen(uhr, mitte);
  }

  private naechster(mitte: ReadonlyArray<{ x: number }>, x: number): number {
    let best = 0;
    for (let j = 1; j < mitte.length; j++) if (Math.abs(mitte[j]!.x - x) < Math.abs(mitte[best]!.x - x)) best = j;
    return best;
  }

  private stellen(uhr: number): void {
    for (const f of this.fahrende) {
      const { x, y } = f.lage(uhr);
      f.koerper.setPosition(x, y);
      (f.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      f.bild.setPosition(x, y - f.oberkante);
    }
  }

  // --- Reine Anzeige ---------------------------------------------------------------

  /** Fahnen, Segel, Kraeuseln, Bootshaus und Verleiherin. Liest nur, schreibt nichts, was gerechnet wird. */
  private anzeigen(uhr: number, mitte: ReadonlyArray<{ x: number; y: number }>): void {
    const L = this.level, g = this.zeichnung.clear();
    // Ein leichtes Flattern als Dreieckswelle: keine Winkelfunktion, auch nicht in der Anzeige.
    const flattern = (versatz: number) => { const p = (uhr * 3 + versatz) % 2; return (p < 1 ? p : 2 - p) - 0.5; };
    const fahneZeigen = (fx: number, fy: number, wind: WindLage, art: "wimpel" | "badeflagge", nr: number) => {
      const z = wind.zeichen, r = wind.richtung, lang = art === "badeflagge" ? WIMPEL * 1.5 : WIMPEL;
      g.lineStyle(4, 0xe8e6df).lineBetween(fx, fy, fx, fy - STANGE);
      const oben = fy - STANGE + 3, breit = art === "badeflagge" ? 32 : 22;
      const spitze = { x: fx + r * lang * z + (1 - z) * 4, y: oben + lang * (1 - z) * 0.92 + flattern(nr) * 6 * z };
      if (art === "badeflagge") {
        const unten = { x: spitze.x, y: spitze.y + breit * (0.4 + 0.6 * z) };
        g.fillStyle(0x3aa356).fillTriangle(fx, oben, spitze.x, spitze.y, fx, oben + breit).fillTriangle(fx, oben + breit, spitze.x, spitze.y, unten.x, unten.y);
      } else {
        g.fillStyle(0xbf0b02).fillTriangle(fx, oben, fx, oben + breit, spitze.x, spitze.y + breit * 0.3 * z);
        g.fillStyle(0xf3f4ef).fillTriangle(fx, oben + breit * 0.35, fx, oben + breit * 0.65, (fx + spitze.x) / 2, (oben + breit / 2 + spitze.y) / 2);
      }
      g.fillStyle(0xe2b844).fillCircle(fx, fy - STANGE, 3.5);
    };
    const windBei = (x: number) => { const e = windStrecke(L, x, WIND_VORLAUF); return e ? windLage(e, uhr) : STILL; };
    for (const [i, [x, zeile, art]] of (L.FAHNEN ?? []).entries()) fahneZeigen(W.k(x), W.k(zeile), windBei(x), art, i);

    // Die Jolle: Mast, Baum, Segel - es bauscht sich in der Boee, der Wimpel oben zeigt den Wind.
    for (const [i, e] of (L.JOLLEN ?? []).entries()) {
      const x = this.stand.jollen[i]!.x, deck = W.k(e.zeile), mx = x + W.k(e.breit) * 0.45;
      const wind = windBei((x + W.k(e.breit) / 2) / W.KACHEL), voll = wind.kraft;
      const baum = { x: mx - W.k(2.3) + wind.richtung * voll * W.k(0.5), y: deck - W.k(0.7) };
      g.fillStyle(0xf6f3ea).fillTriangle(mx + 3, deck - MAST + 10, mx + 3, deck - W.k(0.8), baum.x, baum.y);
      g.fillStyle(0xbf0b02).fillTriangle(mx + 8, deck - W.k(2.6), mx + 8, deck - W.k(0.9), mx + W.k(1.6) + voll * 8, deck - W.k(0.9));
      g.lineStyle(5, 0x7c6a56).lineBetween(mx, deck, mx, deck - MAST);
      g.lineStyle(4, 0x7c6a56).lineBetween(mx, deck - W.k(0.7), baum.x, baum.y);
      g.lineStyle(1.6, 0x59616a).lineBetween(mx, deck - MAST, x + W.k(e.breit) - 12, deck).lineBetween(mx, deck - MAST, x + 14, deck);
      fahneZeigen(mx, deck - MAST + STANGE, wind, "wimpel", 50 + i);
    }

    // Das Kraeuseln: Striche ziehen mit dem Wind uebers Wasser, schon waehrend der Ankuendigung.
    const k = this.kraeusel.clear();
    for (const e of L.WINDE ?? []) {
      const w = windLage(e, uhr);
      if (w.zeichen <= 0) continue;
      const schritt = 30, weg = ((uhr * 140 * w.richtung) % schritt + schritt) % schritt;
      // Hell auf dem dunklen Moorwasser, sonst sieht man die Streifen nicht.
      k.fillStyle(0xe9dcc4, 0.55 * w.zeichen);
      for (const [von, bis] of L.KANAL) {
        const a = W.k(Math.max(von, e.von)), b = W.k(Math.min(bis, e.bis));
        for (let x = a + weg - schritt; x < b; x += schritt) {
          const x0 = Math.max(a, x), x1 = Math.min(b, x + 14);
          if (x1 > x0) k.fillRect(x0, this.wasserY + 8, x1 - x0, 3);
          const y0 = Math.max(a, x + 12), y1 = Math.min(b, x + 22);
          if (y1 > y0) k.fillRect(y0, this.wasserY + 18, y1 - y0, 3);
        }
      }
    }

    for (const h of this.haeuser) {
      const drin = mitte.some((p) => p.x > h.von && p.x < h.bis && p.y > h.oben + W.k(1));
      h.front.setAlpha(drin ? 0.15 : 1);
    }
    if (this.verleih) {
      const nah = mitte.some((p) => Math.abs(p.x - this.verleih!.bild.x) < W.k(NAH_VERLEIH));
      const pose = nah ? "verleiher-zeigt" : "verleiher-winkt";
      // Nah zeigt sie aufs Wasser hinaus, zum Tretboot; von weitem winkt sie dem Wolf entgegen.
      if (this.verleih.bild.frame.name !== pose) this.verleih.bild.setFrame(pose).setFlipX(nah);
      this.verleih.ruf.setVisible(nah).sagen("Die Fahne zeigt den Wind.\nWeht sie zu dir hin: kurz warten!\nOder nimm das Tretboot.");
    }
  }
}

/** Die gemalten Lagen (kunst/meer-kulisse.mjs), Stueck fuer Stueck. */
function zierBilder(levelName: string, L: Level) {
  const n = meerZierStuecke(L.LEVEL_BREITE, W.KACHEL);
  return MEER_ZIER.LAGEN.flatMap((z) => Array.from({ length: n }, (_, i) => ({ ...z, i, name: `zier-${levelName}-${z.lage}-${i}` })));
}
export function meerLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
  for (const i of (L.BOOTSHAEUSER ?? []).keys()) szene.load.image(`zier-${levelName}-bootshaus-${i}`, `zier-${levelName}-bootshaus-${i}.png`);
}
