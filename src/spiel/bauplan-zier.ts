/**
 * WAS IN EINEM LEVEL AUS DEM LEVELMAKER GEZEICHNET STATT GEMALT IST (ADR 0097).
 *
 * Die eingebauten Level haben eine gemalte Kulisse je Level (kunst/*-kulisse.mjs): Fassaden vor
 * der Geisterbahn, Bordwaende vor dem Rumpf, Bootshaeuser, Haeuser im Dorf. Ein Level aus dem
 * Levelmaker hat diese Bilder nicht - es ist erst beim Bauen entstanden. Damit dort nichts fehlt
 * (oder als gruener Platzhalter erscheint), zeichnet die Szene an ihrer Stelle einfache Flaechen
 * in den Farben des Spiels. Mechanik und Masse bleiben dieselben.
 */
import Phaser from "phaser";
import { levelGemalt } from "../logik/level-liste.js";
import * as W from "../logik/werte.js";

export { levelGemalt };

type Front = "fassade" | "rumpf" | "bootshaus";

/**
 * Der Schluessel des Bildes, das vor einem Raum steht: das gemalte, wenn es geladen ist, sonst ein
 * gezeichnetes in derselben Groesse (Spielpixel). Gezeichnet wird je Groesse nur einmal.
 */
export function frontBild(szene: Phaser.Scene, schluessel: string, art: Front, b: number, h: number): string {
  if (szene.textures.exists(schluessel)) return schluessel;
  const ersatz = `ersatz-${art}-${Math.round(b)}x${Math.round(h)}`;
  if (szene.textures.exists(ersatz)) return ersatz;
  const g = szene.make.graphics({}, false);
  if (art === "fassade") {
    // Bretterbude mit Giebelband und zwei Fenstern, wie die Buden auf dem Markt.
    g.fillStyle(0x5a4a6e).fillRect(0, 0, b, h).fillStyle(0x3b3150).fillRect(0, 0, b, 22);
    for (let x = 18; x < b - 30; x += 70) g.fillStyle(0xe8d27a, 0.85).fillRect(x, 50, 28, 36);
  } else if (art === "rumpf") {
    // Bordwand mit Bullaugen und hellem Streifen an der Kante.
    g.fillStyle(0x2f4f6f).fillRect(0, 0, b, h).fillStyle(0xf4f4ef).fillRect(0, 0, b, 10);
    for (let x = 60; x < b - 40; x += 120) g.fillStyle(0xdfe8ee).fillCircle(x, h * 0.45, 12);
  } else {
    // Bootshaus aus Holz mit rotem Dach.
    g.fillStyle(0x8f3b2b).fillTriangle(0, 70, b / 2, 0, b, 70).fillStyle(0xb48a5a).fillRect(24, 70, b - 48, h - 70);
    g.fillStyle(0x18181b, 0.5).fillRect(b / 2 - 30, h - 80, 60, 80);
  }
  g.generateTexture(ersatz, Math.max(1, Math.round(b)), Math.max(1, Math.round(h)));
  g.destroy();
  return ersatz;
}

/**
 * Die Fischbuden (Tabelle BUDEN): ein kleiner Kiosk mit gestreifter Markise, Fenster, Schild und
 * Theke, nachgezeichnet nach dem gemalten Kiosk im Kutterhafen (kunst/hafen-kulisse.mjs, `kiosk`):
 * dieselben Masse und Farben, die Theke 30 Spielpixel unter der Zeile der Bude, wo das Broetchen
 * haengt. Kein Name auf dem Schild, nur was es dort gibt.
 */
export function budenZeichnen(szene: Phaser.Scene, buden: ReadonlyArray<readonly [number, number]>, bodenZeile: number, tiefe: number): void {
  const g = szene.add.graphics().setDepth(tiefe), boden = W.k(bodenZeile);
  for (const [bx, zeile] of buden) {
    const x = W.k(bx), a = x - W.k(1.9), b = x + W.k(1.9), t = W.k(zeile) + 30;
    g.fillStyle(0xf4f1e8).fillRoundedRect(a, t - 150, b - a, boden - t + 150, 4);
    g.fillStyle(0x3b6fa8).fillRoundedRect(a - 8, t - 170, b - a + 16, 26, 3);
    // Die Markise: Bahnen blau und weiss, unten rund.
    const n = Math.round((b - a + 16) / 26), w = (b - a + 16) / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle(i % 2 ? 0xf1f1ea : 0x3b6fa8).fillRect(a - 8 + i * w, t - 146, w, 18).fillEllipse(a - 8 + i * w + w / 2, t - 128, w, 18);
    }
    g.fillStyle(0xa9cbd6).fillRoundedRect(a + 16, t - 110, b - a - 32, 70, 3);
    g.fillStyle(0xc7bba0).fillRoundedRect(a - 6, t, b - a + 12, 12, 3);
    g.fillStyle(0xe0d6be).fillRect(a + 6, t + 12, b - a - 12, boden - t - 12);
    szene.add.text(x, t - 152, "FISCHBRÖTCHEN", { fontFamily: "Arial, sans-serif", fontStyle: "bold", fontSize: "17px", color: "#ffffff" })
      .setOrigin(0.5, 0.8).setDepth(tiefe);
  }
}

/**
 * Die Haeuser im Dorf (Tabelle HAEUSER): Wand, Dach, Fenster. In eingebauten Leveln stehen sie
 * gemalt in der Kulisse; hier gezeichnet, hinter allem anderen.
 */
export function haeuserZeichnen(szene: Phaser.Scene, haeuser: ReadonlyArray<readonly [number, number, number, string]>,
                                bodenZeile: number, tiefe: number): void {
  const g = szene.add.graphics().setDepth(tiefe), boden = W.k(bodenZeile);
  for (const [von, bis, oben] of haeuser) {
    const x0 = W.k(von), x1 = W.k(bis), y = W.k(oben), b = x1 - x0;
    g.fillStyle(0xc9b79c).fillRect(x0, y + 30, b, boden - y - 30);
    g.fillStyle(0x6e2a1f).fillTriangle(x0 - 16, y + 34, x0 + b / 2, y - 30, x1 + 16, y + 34);
    for (let x = x0 + 30; x < x1 - 50; x += 90) g.fillStyle(0xf4f4ef).fillRect(x, y + 70, 34, 40).lineStyle(3, 0x18181b).strokeRect(x, y + 70, 34, 40);
  }
}
