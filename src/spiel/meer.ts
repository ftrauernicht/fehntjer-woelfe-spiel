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
  art: "tretboot" | "jolle"; nr: number; bild: Bild; spiegel: Bild; koerper: Kasten; oberkante: number;
  lage: (uhr: number) => { x: number; y: number };
}

const TIEFE = { fahne: -2.4, segel: 0.45, boot: 0.5, figur: 0.6, vogel: 4.9, haus: 4.8, wasser: 5.01, welle: 5.03, kraeusel: 5.05 };

/**
 * DAS MOORWASSER. Dunkel und braun wie am See, aber es muss sich sofort als Wasser lesen
 * (ein Kind haelt ein flaches Band mit Strichen fuer eine Strasse): oben heller, nach unten
 * tiefer, eine bewegte Oberkante mit Glanzsaum, Spiegelungen von Himmel und Ufergruen,
 * Lichtfunken. Reine Anzeige, ueber dem Wassersaum der Szene (TIEFE_WASSER 5).
 */
// Oben spiegelt sich der graublaue Himmel, darunter kommt das Moorbraun durch, ganz unten fast Schwarz.
const WASSER_FARBEN = { oben: 0x6f8389, mitte: 0x4a3424, unten: 0x1a110a, flaeche: 0x8fa2a8, saum: 0xffffff,
  himmel: 0xbfd4df, ufer: 0x2f3a22 };
/** Fester Zufall aus einer Zahl (0..1): Wo Spiegelungen und Funken liegen, aendert sich nie. */
const hash = (n: number): number => (Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;
/** Eine Welle ohne Winkelfunktion (ADR 0050 gilt auch hier): Parabelbogen, -1..1. */
const welle = (p: number): number => { const q = 2 * (p - Math.floor(p)) - 1; return 4 * q * (1 - Math.abs(q)); };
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
  private welleBild: Phaser.GameObjects.Graphics;
  private kamera: Phaser.Cameras.Scene2D.Camera;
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
    this.welleBild = szene.add.graphics().setDepth(TIEFE.welle);
    this.kamera = szene.cameras.main;
    this.wasserGrund(szene);
    const teil = (name: string, x: number, y: number, tiefe: number) =>
      szene.add.image(x, y, "kulisse", name).setScale(masz).setDepth(tiefe);
    const fahrend = (art: Fahrendes["art"], name: string, nr: number, lage: Fahrendes["lage"]) => {
      const t = teile[name]!, { x, y } = lage(0);
      // Das Spiegelbild: gestaucht, blass, unter der Wasserkante - so liegt das Boot IM Wasser.
      const spiegel = teil(name, x, this.wasserY + 4, TIEFE.wasser + 0.005).setOrigin(0, 0).setFlipY(true).setAlpha(0.24);
      spiegel.setScale(masz, masz * 0.5);
      this.fahrende.push({ art, nr, lage, oberkante: t.oberkante, spiegel, bild: teil(name, x, y, TIEFE.boot).setOrigin(0, 0),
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

  /** Der ruhende Teil: nach unten dunkler, darin Spiegelungen von Ufergruen und Himmel. Einmal gezeichnet. */
  private wasserGrund(szene: Phaser.Scene): void {
    const g = szene.add.graphics().setDepth(TIEFE.wasser), F = WASSER_FARBEN, unten = W.k(16);
    const C = Phaser.Display.Color, zwischen = (p: number, q: number, t: number) =>
      C.Interpolate.ColorWithColor(C.ValueToColor(p), C.ValueToColor(q), 100, Math.round(t * 100));
    const mischen = (t: number) => (t < 0.35 ? zwischen(F.oben, F.mitte, t / 0.35) : zwischen(F.mitte, F.unten, (t - 0.35) / 0.65));
    for (const [von, bis] of this.level.KANAL) {
      const a = W.k(von), b = W.k(bis);
      // In Baendern von 4 px statt eines Verlaufs: geht in jedem Renderer und sieht gleich aus.
      for (let y = this.wasserY; y < unten; y += 4) {
        const t = Math.min(1, (y - this.wasserY) / 100), c = mischen(t);
        g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(a, y, b - a, 4);
      }
      // Ufergruen spiegelt sich dicht unter der Oberflaeche, Himmel etwas tiefer - in weichen Flecken.
      for (let n = Math.floor(a / 40); n * 40 < b; n++) {
        const x = n * 40 + 30 * hash(n), w = 50 + 90 * hash(n + 11);
        const l = Math.max(a + 4, x - w / 2), r = Math.min(b - 4, x + w / 2);
        if (r - l < 16) continue;
        // Das Ufergruen spiegelt sich dunkler als das Wasser, wie Buesche im echten See.
        g.fillStyle(F.ufer, 0.42).fillEllipse((l + r) / 2, this.wasserY + 13 + 4 * hash(n + 5), r - l, 10);
      }
    }
  }

  /** Der bewegte Teil: Oberkante als Welle mit Glanzsaum, Lichtfunken. Nur was die Kamera sieht. */
  private wasserBewegt(uhr: number): void {
    const g = this.welleBild.clear(), F = WASSER_FARBEN, v = this.kamera.worldView;
    const sichtA = v.x - 60, sichtB = v.x + Math.max(v.width, 1680) + 60, y0 = this.wasserY;
    for (const [von, bis] of this.level.KANAL) {
      const a = Math.max(W.k(von), sichtA), b = Math.min(W.k(bis), sichtB);
      if (b <= a) continue;
      // Die Oberkante: zwei ueberlagerte Wellen, langsam nach rechts, 2-3 px hoch.
      const hoehe = (x: number) => 1.8 * welle(x / 70 - uhr * 0.35) + 0.9 * welle(x / 29 + uhr * 0.6);
      const punkte: Array<{ x: number; y: number }> = [];
      for (let x = a; x < b; x += 6) punkte.push({ x, y: y0 + 1 + hoehe(x) });
      punkte.push({ x: b, y: y0 + 1 + hoehe(b) });
      // Darunter die helle Oberflaechenhaut, die mit der Welle mitgeht.
      g.fillStyle(F.flaeche, 1).beginPath();
      g.moveTo(a, y0 + 7);
      for (const p of punkte) g.lineTo(p.x, p.y);
      g.lineTo(b, y0 + 7).closePath().fillPath();
      // Helle Himmelsstreifen treiben langsam: Spiegelungen, die mit der Welle mitgehen.
      for (let n = Math.floor(a / 56) - 1; n * 56 < b + 56; n++) {
        if (hash(n + 23) < 0.3) continue;
        const lang = 36 + 80 * hash(n + 31), x = n * 56 + 40 * hash(n + 37) + 6 * welle(uhr * 0.25 + hash(n + 41));
        const l = Math.max(a + 4, x - lang / 2), r = Math.min(b - 4, x + lang / 2);
        if (r - l < 12) continue;
        g.fillStyle(F.himmel, 0.26).fillEllipse((l + r) / 2, y0 + 22 + 20 * hash(n + 43), r - l, 3);
      }
      // Eine zweite, blasse Welle knapp darunter laeuft gegen die erste: Das Wasser bewegt sich.
      g.lineStyle(1.5, F.saum, 0.3).beginPath();
      for (let x = a; x <= b; x += 6) { const y = y0 + 9 + 1.2 * welle(x / 41 + uhr * 0.5); if (x === a) g.moveTo(x, y); else g.lineTo(x, y); }
      g.strokePath();
      g.lineStyle(3, F.saum, 0.9).beginPath();
      punkte.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      g.strokePath();
      // Lichtfunken: kurz aufblitzend, jeder in seinem eigenen Takt.
      for (let n = Math.floor(a / 34); n * 34 < b; n++) {
        const takt = 1.6 + 1.4 * hash(n + 101), p = (uhr / takt + hash(n + 202)) % 1;
        if (p > 0.35) continue;
        const hell = 1 - Math.abs(p / 0.35 * 2 - 1), x = n * 34 + 30 * hash(n + 303), h = hash(n + 404), y = y0 + 5 + 22 * h * h;
        if (x < a + 6 || x > b - 6) continue;
        const lang = 4 + 6 * hash(n + 505);
        g.fillStyle(0xfffaf0, 0.95 * hell).fillEllipse(x, y, lang, 2.6);
      }
    }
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
      f.spiegel.setX(x);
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

    this.wasserBewegt(uhr);

    // Das Kraeuseln bei Wind: kurze, geschwungene Wellenbogen ziehen mit der Boee uebers Wasser,
    // schon waehrend der Ankuendigung - verstreut wie echte Boeenflecken, keine Reihe.
    const k = this.kraeusel.clear();
    for (const e of L.WINDE ?? []) {
      const w = windLage(e, uhr);
      if (w.zeichen <= 0) continue;
      const weg = uhr * 140 * w.richtung;
      k.lineStyle(2, 0xf1e4ca, 0.6 * w.zeichen);
      for (const [von, bis] of L.KANAL) {
        const a = W.k(Math.max(von, e.von)), b = W.k(Math.min(bis, e.bis));
        if (b <= a) continue;
        for (let n = Math.floor(a / 26) - 2; n * 26 < b + 52; n++) {
          const r = hash(n * 7 + 3);
          if (r < 0.35) continue;
          const breit = 10 + 12 * hash(n * 7 + 4), x0 = n * 26 + ((weg % 26) + 26) % 26 + 18 * hash(n * 7 + 5);
          const y = this.wasserY + 9 + 26 * hash(n * 7 + 6), hoch = 2 + 2 * r;
          if (x0 < a + 2 || x0 + breit > b - 2) continue;
          k.beginPath();
          for (let i = 0; i <= 6; i++) { const t = i / 6; k.lineTo(x0 + breit * t, y - hoch * 4 * t * (1 - t)); }
          k.strokePath();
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
