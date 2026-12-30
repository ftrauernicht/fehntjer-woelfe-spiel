/**
 * DAS MOORWASSER - am Timmeler Meer (spiel/meer.ts) und im Moor (spiel/moor.ts).
 *
 * Dunkel und braun wie am See, aber es muss sich sofort als Wasser lesen
 * (ein Kind haelt ein flaches Band mit Strichen fuer eine Strasse): oben heller, nach unten
 * tiefer, eine bewegte Oberkante mit Glanzsaum, Spiegelungen von Himmel und Ufergruen,
 * Lichtfunken. Reine Anzeige, ueber dem Wassersaum der Szene (TIEFE_WASSER 5).
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";

// Oben spiegelt sich der graublaue Himmel, darunter kommt das Moorbraun durch, ganz unten fast Schwarz.
const FARBEN = { oben: 0x6f8389, mitte: 0x4a3424, unten: 0x1a110a, flaeche: 0x8fa2a8, saum: 0xffffff,
  himmel: 0xbfd4df, ufer: 0x2f3a22 };
/** Fester Zufall aus einer Zahl (0..1): Wo Spiegelungen und Funken liegen, aendert sich nie. */
const hash = (n: number): number => (Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;
/** Eine Welle ohne Winkelfunktion (ADR 0050 gilt auch hier): Parabelbogen, -1..1. */
export const welle = (p: number): number => { const q = 2 * (p - Math.floor(p)) - 1; return 4 * q * (1 - Math.abs(q)); };

export class MoorWasser {
  readonly y: number;
  private welleBild: Phaser.GameObjects.Graphics;
  private kamera: Phaser.Cameras.Scene2D.Camera;

  constructor(szene: Phaser.Scene, private level: { readonly BODEN_ZEILE: number; readonly KANAL: ReadonlyArray<readonly [number, number]> },
              tiefe: number, tiefeWelle: number) {
    this.y = W.k(level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE;
    this.welleBild = szene.add.graphics().setDepth(tiefeWelle);
    this.kamera = szene.cameras.main;
    this.grund(szene, tiefe);
  }

  /** Der ruhende Teil: nach unten dunkler, darin Spiegelungen von Ufergruen und Himmel. Einmal gezeichnet. */
  private grund(szene: Phaser.Scene, tiefe: number): void {
    const g = szene.add.graphics().setDepth(tiefe), F = FARBEN, unten = W.k(16);
    const C = Phaser.Display.Color, zwischen = (p: number, q: number, t: number) =>
      C.Interpolate.ColorWithColor(C.ValueToColor(p), C.ValueToColor(q), 100, Math.round(t * 100));
    const mischen = (t: number) => (t < 0.35 ? zwischen(F.oben, F.mitte, t / 0.35) : zwischen(F.mitte, F.unten, (t - 0.35) / 0.65));
    for (const [von, bis] of this.level.KANAL) {
      const a = W.k(von), b = W.k(bis);
      // In Baendern von 4 px statt eines Verlaufs: geht in jedem Renderer und sieht gleich aus.
      for (let y = this.y; y < unten; y += 4) {
        const t = Math.min(1, (y - this.y) / 100), c = mischen(t);
        g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1).fillRect(a, y, b - a, 4);
      }
      // Ufergruen spiegelt sich dicht unter der Oberflaeche, Himmel etwas tiefer - in weichen Flecken.
      for (let n = Math.floor(a / 40); n * 40 < b; n++) {
        const x = n * 40 + 30 * hash(n), w = 50 + 90 * hash(n + 11);
        const l = Math.max(a + 4, x - w / 2), r = Math.min(b - 4, x + w / 2);
        if (r - l < 16) continue;
        // Das Ufergruen spiegelt sich dunkler als das Wasser, wie Buesche im echten See.
        g.fillStyle(F.ufer, 0.42).fillEllipse((l + r) / 2, this.y + 13 + 4 * hash(n + 5), r - l, 10);
      }
    }
  }

  /** Der bewegte Teil: Oberkante als Welle mit Glanzsaum, Lichtfunken. Nur was die Kamera sieht. */
  bewegen(uhr: number): void {
    const g = this.welleBild.clear(), F = FARBEN, v = this.kamera.worldView;
    const sichtA = v.x - 60, sichtB = v.x + Math.max(v.width, 1680) + 60, y0 = this.y;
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
}
