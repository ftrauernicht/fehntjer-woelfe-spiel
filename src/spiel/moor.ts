/**
 * DAS MOOR IM BILD - stellt auf, was logik/moor.ts rechnet, und bewegt es
 * (Level 8 "Im Moor", ADR 0093).
 *
 * Aufgebaut wie spiel/meer.ts: anlegen, `schritt`, `fahrende` (worauf Baelle
 * mitfahren) und `stand` (was in den Spielstand gehoert). Wer auf einer Sode
 * oder Lore steht, wird mitgenommen wie auf dem Tretboot: Arcade nimmt von
 * sich aus niemanden mit. Wackeln, Blasen, Gleis und Moorwasser sind reine
 * Anzeige: Sie lesen den Stand und die Spieluhr und merken sich nichts.
 */
import Phaser from "phaser";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import * as M from "../logik/moor.js";
import { MOOR_ZIER, moorZierStuecke } from "../logik/moor-zier.js";
import { MoorWasser, welle } from "./moorwasser.js";
import * as W from "../logik/werte.js";
import { levelGemalt } from "./bauplan-zier.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
/**
 * `bild` ist, was die Szene als Unterlage kennt (Baelle fahren darauf mit, szene-probe.ts, mitfahrerSuchen) - es
 * dreht sich nie. Die Sode wackelt im Bild: Das macht `zier`, eine Kopie ohne Folgen. Drehte sich `bild`,
 * rollte ein Ball auf ihr nach einer Anzeige, und die Anzeige veraenderte das Spiel.
 */
interface Fahrendes { art: "sode" | "lore"; nr: number; bild: Bild; zier?: Bild; koerper: Kasten; oberkante: number }

/** Lore und Gleis hinter dem Wolf (4), die Sode auch; Wasser (5) liegt davor und deckt zu, was eingesunken ist. */
const TIEFE = { lore: 0.5, gleis: 5.04, sode: 3.5, blasen: 5.06, wasser: 5.01, welle: 5.03 };
/** Fester Zufall aus einer Zahl (0..1). */
const hash = (n: number): number => (Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;
/** So weit (Grad) kippt eine Sode hin und her, wenn sie ganz unten ist; oben wackelt sie schon ein wenig. */
const WACKELN = 4;

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface MoorLage {
  lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body;
  nehmen(dx: number, dy: number): void;
}

export class Moor {
  stand: M.MoorStand;
  readonly fahrende: Fahrendes[] = [];
  private soden: Fahrendes[] = [];
  private loren: Fahrendes[] = [];
  /** Nur fuer das Bild: Steht gerade jemand auf der Sode? Nach dem Laden eines Stands ist es einen Augenblick falsch. */
  private belastet: boolean[] = [];
  private wasser: MoorWasser;
  private blasen: Phaser.GameObjects.Graphics;

  constructor(szene: Phaser.Scene, levelName: string, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten) {
    this.stand = M.moorStart(level);
    this.wasser = new MoorWasser(szene, level, TIEFE.wasser, TIEFE.welle);
    this.blasen = szene.add.graphics().setDepth(TIEFE.blasen);
    const bau = (art: Fahrendes["art"], name: string, nr: number, x: number, breit: number, zeile: number, tiefe: number) => {
      const t = teile[name]!;
      const f: Fahrendes = { art, nr, oberkante: t.oberkante,
        bild: szene.add.image(W.k(x), W.k(zeile) - t.oberkante, "kulisse", name).setOrigin(0, 0).setScale(masz).setDepth(tiefe),
        koerper: einweg(x, x + breit, zeile) };
      if (art === "sode") {
        f.zier = szene.add.image(0, 0, "kulisse", name).setOrigin(0.5, t.oberkante / t.hoehe).setScale(masz).setDepth(tiefe);
        f.bild.setVisible(false);
      }
      this.fahrende.push(f);
      return f;
    };
    for (const [i, [x, zeile]] of (level.SODEN ?? []).entries()) {
      this.soden.push(bau("sode", "moorsode", i, x, M.SODE_BREIT, zeile ?? level.BODEN_ZEILE, TIEFE.sode));
      this.belastet.push(false);
    }
    this.gleis(szene);
    for (const [i, e] of (level.LOREN ?? []).entries()) this.loren.push(bau("lore", "moorlore", i, e.von, M.LORE_BREIT, M.loreZeile(level), TIEFE.lore));
    for (const z of zierBilder(levelName, level)) szene.add.image(z.i * MOOR_ZIER.BREIT, z.oben, z.name).setOrigin(0, 0).setDepth(z.tiefe);
    this.stellen();
    this.anzeigen(0);
  }

  nachLaden(uhr: number): void { this.belastet.fill(false); this.stellen(); this.anzeigen(uhr); }

  /**
   * Ein Bild weiter: Loren fahren, Soden sinken oder steigen, und wer darauf
   * steht, faehrt mit. Wer von einer fahrenden Lore springt, behaelt ihren
   * Schwung, bis er landet (wie vom Tretboot, spiel/meer.ts).
   */
  schritt(dt: number, uhr: number, woelfe: readonly MoorLage[]): void {
    const mitte = woelfe.map((l) => l.koerper.center.x);
    const worauf = woelfe.map((l, j) => this.fahrende.filter((f) => l.lebt && l.amBoden
      && (f.koerper.body as Phaser.Physics.Arcade.StaticBody).enable && Math.abs(l.koerper.bottom - f.koerper.y) < 6
      && l.koerper.right > f.koerper.x && l.koerper.left < f.koerper.x + f.koerper.width)
      .sort((p, q) => Math.abs(p.koerper.x + p.koerper.width / 2 - mitte[j]!) - Math.abs(q.koerper.x + q.koerper.width / 2 - mitte[j]!))[0]);
    const auf = (art: Fahrendes["art"], nr: number) => worauf.some((w) => w?.art === art && w.nr === nr);
    for (const [i, e] of (this.level.LOREN ?? []).entries()) {
      const s = this.stand.loren[i]!;
      M.loreSchritt(s, e, dt, auf("lore", i), mitte[this.naechster(mitte, s.x + W.k(M.LORE_BREIT) / 2)]!);
    }
    for (const i of this.stand.tiefe.keys()) {
      this.belastet[i] = auf("sode", i);
      this.stand.tiefe[i] = M.sodeSchritt(this.stand.tiefe[i]!, this.belastet[i]!, dt);
    }
    const vorher = worauf.map((w) => w && { x: w.koerper.x, y: w.koerper.y });
    this.stellen();
    for (const [j, l] of woelfe.entries()) {
      const w = worauf[j], v = vorher[j];
      if (w && v) {
        const dx = w.koerper.x - v.x;
        l.nehmen(dx, w.koerper.y - v.y);
        this.stand.schwung[j] = dt > 0 ? dx / dt : 0;
      } else if (l.lebt && !l.amBoden) {
        const dx = (this.stand.schwung[j] ?? 0) * dt;
        if (dx !== 0) l.nehmen(dx, 0);
      } else this.stand.schwung[j] = 0;
    }
    this.anzeigen(uhr);
  }

  private naechster(mitte: readonly number[], x: number): number {
    let best = 0;
    for (let j = 1; j < mitte.length; j++) if (Math.abs(mitte[j]! - x) < Math.abs(mitte[best]! - x)) best = j;
    return best;
  }

  /** Koerper dorthin, wo der Stand sie hat; eine ganz untergetauchte Sode traegt nichts. */
  private stellen(): void {
    const setzen = (f: Fahrendes, x: number, y: number) => {
      f.koerper.setPosition(x, y);
      (f.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      f.bild.setPosition(x, y - f.oberkante);
      f.zier?.setPosition(x + f.bild.displayWidth / 2, y);
    };
    for (const [i, f] of this.soden.entries()) {
      const tiefe = this.stand.tiefe[i]!, kb = f.koerper.body as Phaser.Physics.Arcade.StaticBody;
      setzen(f, f.koerper.x, M.sodeOben(this.level, i, tiefe));
      if (kb.enable !== M.sodeTraegt(tiefe)) kb.enable = M.sodeTraegt(tiefe);
    }
    for (const [i, f] of this.loren.entries()) setzen(f, this.stand.loren[i]!.x, W.k(M.loreZeile(this.level)));
  }

  // --- Reine Anzeige ---------------------------------------------------------------

  /**
   * Das Gleis der Moorbahn: zwei Schienen auf Schwellen, die im Moor liegen, an
   * beiden Ufern ein Prellbock. Es traegt nichts - darauf faehrt nur die Lore.
   */
  private gleis(szene: Phaser.Scene): void {
    const g = szene.add.graphics().setDepth(TIEFE.gleis), y = this.wasser.y;
    for (const e of this.level.LOREN ?? []) {
      const a = W.k(e.von) - 6, b = W.k(e.bis + M.LORE_BREIT) + 6;
      // Schwellen: dunkles, nasses Holz, halb im Wasser.
      for (let x = a + 10; x < b - 6; x += 30) g.fillStyle(0x4a3a2a, 1).fillRect(x, y + 1, 18, 6);
      g.fillStyle(0x5f666d, 1).fillRect(a, y - 3, b - a, 4).fillStyle(0x9aa3a8, 1).fillRect(a, y - 3, b - a, 1.5);
      // Prellboecke an beiden Ufern: rot-weiss, damit man sieht, wo die Fahrt endet.
      for (const x of [a - 10, b - 4]) {
        g.fillStyle(0x18181b, 1).fillRect(x - 1, y - 21, 16, 22);
        g.fillStyle(0xbf0b02, 1).fillRect(x + 1, y - 19, 12, 8).fillStyle(0xf3f4ef, 1).fillRect(x + 1, y - 11, 12, 6);
      }
    }
  }

  /** Soden wackeln und blubbern, solange einer darauf steht oder sie wieder auftauchen. Liest nur, schreibt nichts, was gerechnet wird. */
  private anzeigen(uhr: number): void {
    const g = this.blasen.clear();
    for (const [i, f] of this.soden.entries()) {
      const tiefe = this.stand.tiefe[i]!, anteil = tiefe / M.SODE_NASS;
      // Je tiefer, desto mehr wackelt sie: am Anfang ein Zittern, kurz vor dem Wasser deutlich.
      const kipp = this.belastet[i] ? (1 + 3 * Math.min(1, anteil)) / 4 * WACKELN * welle(uhr * 2.4 + i * 0.37) : 0;
      f.zier!.setAngle(kipp);
      if (tiefe <= 0.5) continue;
      // Blasen steigen am Rand auf: mehr und groesser, je tiefer sie steht.
      const x0 = f.koerper.x, breit = f.koerper.width, n = 2 + Math.floor(4 * Math.min(1, anteil));
      for (let b = 0; b < n; b++) {
        const takt = 0.7 + 0.5 * hash(i * 31 + b), p = (uhr / takt + hash(i * 17 + b)) % 1;
        const x = x0 - 6 + (breit + 12) * hash(i * 13 + b * 7), y = this.wasser.y + 10 - 16 * p, r = 2.5 + 3 * hash(i * 7 + b) * (0.5 + anteil);
        g.fillStyle(0xe7efe9, 0.85 * (1 - p)).fillCircle(x, y, r);
        g.lineStyle(1.2, 0x3b2a1c, 0.6 * (1 - p)).strokeCircle(x, y, r);
      }
      // Ein Ring auf dem Wasser um die Sode, wenn sie schon tief steht.
      if (anteil > 0.45) g.lineStyle(2, 0xf1ead8, Math.min(0.8, anteil - 0.35)).strokeEllipse(x0 + breit / 2, this.wasser.y + 4, breit + 30 * anteil, 8);
    }
    this.wasser.bewegen(uhr);
  }
}

/** Die gemalten Lagen (kunst/moor-kulisse.mjs), Stueck fuer Stueck. */
function zierBilder(levelName: string, L: Level) {
  // Ein Level aus dem Levelmaker hat keine gemalte Kulisse (spiel/bauplan-zier.ts).
  if (!levelGemalt(levelName)) return [];
  const n = moorZierStuecke(L.LEVEL_BREITE, W.KACHEL);
  return MOOR_ZIER.LAGEN.flatMap((z) => Array.from({ length: n }, (_, i) => ({ ...z, i, name: `zier-${levelName}-${z.lage}-${i}` })));
}
export function moorLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
}
