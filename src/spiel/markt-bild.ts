/**
 * KLEINE BILDER FUER DEN MARKT (ADR 0098): das Herz fuer Favoriten und die Reihe Fussbaelle
 * fuer die Bewertung. Gezeichnet, kein neues Bild im Atlas; der Ball ist der aus den Leveln.
 */
import Phaser from "phaser";

const ROT = 0xbf0b02, GRAU = 0xb7bdc4, SCHWARZ = 0x18181b;

/** Ein Herz, Mitte bei (x, y), so breit wie `b`. Voll (rot) oder leer (Umriss). */
export function herz(szene: Phaser.Scene, x: number, y: number, b: number, voll: boolean): Phaser.GameObjects.Graphics {
  const g = szene.add.graphics({ x, y });
  const r = b / 4, oben = -b / 4;
  const zeichnen = (dicke: number, farbe: number, fuellen: boolean): void => {
    const pfad = (): void => {
      g.beginPath();
      g.moveTo(0, b * 0.42);
      g.lineTo(-b / 2 + 1, oben + r * 0.35);
      g.arc(-r, oben, r, Math.PI * 0.85, Math.PI * 1.95, false);
      g.arc(r, oben, r, Math.PI * 1.05, Math.PI * 0.15, false);
      g.lineTo(0, b * 0.42);
      g.closePath();
    };
    pfad();
    if (fuellen) g.fillStyle(farbe).fillPath();
    else g.lineStyle(dicke, farbe).strokePath();
  };
  if (voll) { zeichnen(0, ROT, true); zeichnen(3, SCHWARZ, false); }
  else { zeichnen(0, 0xffffff, true); zeichnen(3, SCHWARZ, false); }
  return g;
}

/**
 * Fuenf Fussbaelle nebeneinander, Mitte bei (x, y): `wert` volle (halbe als halb verblasst),
 * der Rest grau. Gibt die Baelle zurueck (zum Antippen beim Bewerten).
 */
export function fussbaelle(szene: Phaser.Scene, x: number, y: number, groesse: number, wert: number | null,
                           abstand = groesse * 1.25): Phaser.GameObjects.Image[] {
  const aus: Phaser.GameObjects.Image[] = [];
  for (let i = 0; i < 5; i++) {
    const b = szene.add.image(x + (i - 2) * abstand, y, "kulisse", "ball");
    b.setScale(groesse / Math.max(b.width, b.height));
    const voll = wert !== null && i + 1 <= wert, halb = wert !== null && !voll && i + 0.5 <= wert;
    if (!voll) b.setTintMode(Phaser.TintModes.FILL).setTint(GRAU).setAlpha(halb ? 0.75 : 1);
    if (halb) b.clearTint().setAlpha(0.55);
    aus.push(b);
  }
  return aus;
}
