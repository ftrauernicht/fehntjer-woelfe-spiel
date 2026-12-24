/**
 * EIN TAG VERGEHT, waehrend man durchs Level laeuft (Level mit `tag`).
 *
 * Die Tageszeit haengt am ORT, nicht an der Uhr: Wer vorn im Level ist, hat
 * Morgen, am Stadion ist es Nacht. So sieht jeder Abschnitt immer gleich aus,
 * egal wie lange man braucht, und ein geladener Spielstand stimmt von selbst.
 *
 * REINE ZIERDE wie hintergrund.ts: kein Koerper, keine Zufallszahl, kein Feld
 * im Spielstand. Das Feuerwerk rechnet sich aus der Spieluhr.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";

const HIMMEL = ["morgen", "abend", "nacht"] as const;
/** Kacheln, zwischen denen der Himmel wechselt: Morgen geht, Abend kommt, Nacht kommt. */
const ZEITEN = { morgen: [24, 84], abend: [255, 325], nacht: [330, 392] } as const;
/** Ab hier steigt das Feuerwerk. */
const FEUERWERK_AB = 398;
/** Womit Landschaft und Bauten mal genommen werden. */
const FARBEN = { morgen: 0xfff0e2, tag: 0xffffff, abend: 0xf3c9ae, nacht: 0x6f74a8 } as const;
const RAKETEN = [0xffd166, 0xff7b6b, 0x8fd3ff, 0xb9f27c, 0xe6a8ff, 0xffffff] as const;
const TAKT = 0.8, DAUER = 1.9, FUNKEN = 26;

const anteil = (x: number, [von, bis]: readonly [number, number]) => { const t = Phaser.Math.Clamp((x - von) / (bis - von), 0, 1); return t * t * (3 - 2 * t); };
const mischen = (a: number, b: number, t: number) => { const c = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t); return c(16) << 16 | c(8) << 8 | c(0); };
/** Eine feste Streuung je Rakete, kein Wuerfel. */
const streu = (n: number, k: number) => { const s = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

export function tageslaufLaden(szene: Phaser.Scene): void {
  for (const n of [...HIMMEL.map((h) => `himmel-${h}`), "sterne"]) szene.load.image(`hintergrund-${n}`, `hintergrund-${n}.png`);
}

export class Tageslauf {
  private himmel: Record<(typeof HIMMEL)[number], Phaser.GameObjects.Image>;
  private sterne: Phaser.GameObjects.Image;
  private feuer: Phaser.GameObjects.Graphics;
  /** 0 am Tag, 1 in der Nacht: wie hell die Lampen leuchten. */
  lichter = 0;
  farbe: number = FARBEN.tag;

  constructor(private szene: Phaser.Scene) {
    const bild = (name: string, tiefe: number) => szene.add.image(0, 0, `hintergrund-${name}`).setOrigin(0, 0).setScrollFactor(0).setDepth(tiefe);
    this.himmel = Object.fromEntries(HIMMEL.map((h, i) => [h, bild(`himmel-${h}`, -49.9 + i * 0.1).setDisplaySize(W.BILD.breiteMax, W.BILD.hoehe)])) as typeof this.himmel;
    // Gleichmaessig groesser statt gestreckt, damit die Sterne rund bleiben.
    this.sterne = bild("sterne", -49.5);
    this.sterne.setScale(W.BILD.breiteMax / this.sterne.width);
    this.feuer = szene.add.graphics().setScrollFactor(0).setDepth(-45);
  }

  stellen(uhr: number, landschaft: boolean): void {
    const kamera = this.szene.cameras.main;
    const x = (kamera.scrollX + kamera.width / 2) / W.KACHEL;
    const morgen = 1 - anteil(x, ZEITEN.morgen), abend = anteil(x, ZEITEN.abend), nacht = anteil(x, ZEITEN.nacht);
    const zeigen = (b: Phaser.GameObjects.Image, a: number) => b.setAlpha(a).setVisible(landschaft && a > 0);
    zeigen(this.himmel.morgen, morgen); zeigen(this.himmel.abend, abend); zeigen(this.himmel.nacht, nacht); zeigen(this.sterne, nacht);
    this.farbe = mischen(mischen(mischen(FARBEN.tag, FARBEN.morgen, morgen), FARBEN.abend, abend), FARBEN.nacht, nacht);
    // Die Lampen gehen an, bevor es dunkel ist.
    this.lichter = anteil(x, [ZEITEN.abend[0] + 25, ZEITEN.nacht[0] + 20]);
    this.feuer.clear();
    if (landschaft && x > FEUERWERK_AB) this.feuerwerk(uhr, anteil(x, [FEUERWERK_AB, FEUERWERK_AB + 10]));
  }

  private feuerwerk(uhr: number, staerke: number): void {
    const jetzt = Math.floor(uhr / TAKT);
    for (let n = Math.max(0, jetzt - Math.ceil(DAUER / TAKT)); n <= jetzt; n++) {
      const t = uhr - n * TAKT - streu(n, 5) * 0.3; if (t < 0 || t > DAUER) continue;
      const x = 180 + streu(n, 1) * 980, y = 90 + streu(n, 2) * 190, farbe = RAKETEN[Math.floor(streu(n, 3) * RAKETEN.length)]!;
      const steigt = 0.45;
      if (t < steigt) { const h = 1 - t / steigt; this.feuer.lineStyle(3, 0xffe9b0, 0.7 * staerke).lineBetween(x, y + h * 330, x, y + h * 330 + 26); continue; }
      const p = (t - steigt) / (DAUER - steigt), r = (70 + streu(n, 4) * 70) * (1 - (1 - p) ** 3), blass = (1 - p) ** 1.4 * staerke;
      for (let i = 0; i < FUNKEN; i++) { const w = i / FUNKEN * Math.PI * 2, innen = i % 2 ? 1 : 0.62;
        this.feuer.fillStyle(i % 3 ? farbe : 0xffffff, blass).fillCircle(x + Math.cos(w) * r * innen, y + Math.sin(w) * r * innen + p * p * 46, 3.4 * (1 - p * 0.6)); }
    }
  }
}
