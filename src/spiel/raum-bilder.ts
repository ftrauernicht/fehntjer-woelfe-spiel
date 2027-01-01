/**
 * DIE BILDER DES RAUMCODES (ADR 0058, ADR 0052) - fuer das Menue und den Levelmaker zu zweit (ADR 0102).
 *
 * Was es im Atlas gibt (Ball, Wolf, Pokal, Moewe ...), kommt von dort; Stern, Sonne, Muehle, Schuh
 * und Boot sind einfache Formen. Die Bilder werden angelegt und zurueckgegeben; wohin sie gehoeren
 * (Behaelter, Kamera), entscheidet die Szene.
 */
import Phaser from "phaser";
import type { Koppelzeichen } from "../logik/kopplung.js";

const ROT = 0xbf0b02, SCHWARZ = 0x18181b, WEISS = 0xffffff;

/** Ein Bildzeichen in einem Kasten der Groesse g, Mitte bei x, y. `wolf`: die Textur des Wolfs ("wolf-titel" im Menue). */
export function raumZeichenMalen(szene: Phaser.Scene, z: Koppelzeichen, x: number, y: number, g: number, wolf: string): Phaser.GameObjects.GameObject[] {
  const bild = (atlas: string, frame: string, mass = 1) => {
    const b = szene.add.image(x, y, atlas, frame);
    return [b.setOrigin(0.5, 0.5).setScale(Math.min(g * mass / b.width, g * mass / b.height))];
  };
  const s = g / 72;
  switch (z) {
    case "ball": return bild("kulisse", "ball", 0.8);
    case "wolf": return bild(wolf, "idle-00");
    case "pokal": return bild("kulisse", "pokal-gold", 0.9);
    case "moewe": return bild("kulisse", "moewe-auf");
    // Die sieben weiteren des Kurzcodes (ADR 0052), alle aus dem Atlas.
    case "seehund": return bild("kulisse", "seehund");
    case "katze": return bild("kulisse", "katze");
    case "trecker": return bild("kulisse", "trecker");
    case "birke": return bild("kulisse", "birke", 0.95);
    case "eckfahne": return bild("kulisse", "eckfahne-an", 0.95);
    case "tee": return bild("kulisse", "tee", 0.85);
    case "heuballen": return bild("kulisse", "heuballen", 0.85);
    case "stern": {
      const punkte = Array.from({ length: 10 }, (_, i) => {
        const w = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 14 : 33) * s;
        return new Phaser.Math.Vector2(x + Math.cos(w) * r, y + 3 * s + Math.sin(w) * r);
      });
      return [szene.add.graphics().fillStyle(0xf2c230).fillPoints(punkte, true).lineStyle(3, SCHWARZ).strokePoints(punkte, true)];
    }
    case "sonne": {
      const gr = szene.add.graphics().lineStyle(5 * s, 0xf08a24);
      for (let i = 0; i < 8; i++) {
        const w = (i * Math.PI) / 4;
        gr.lineBetween(x + Math.cos(w) * 22 * s, y + Math.sin(w) * 22 * s, x + Math.cos(w) * 33 * s, y + Math.sin(w) * 33 * s);
      }
      return [gr.fillStyle(0xf2c230).fillCircle(x, y, 17 * s).lineStyle(3, SCHWARZ).strokeCircle(x, y, 17 * s)];
    }
    case "muehle": {
      // Galerieholländer wie auf dem Fehn: Turm, Kappe, vier Flügel als Kreuz.
      const gr = szene.add.graphics();
      gr.fillStyle(0x7a4a2a).fillPoints([new Phaser.Math.Vector2(x - 14 * s, y + 32 * s), new Phaser.Math.Vector2(x + 14 * s, y + 32 * s),
        new Phaser.Math.Vector2(x + 8 * s, y - 6 * s), new Phaser.Math.Vector2(x - 8 * s, y - 6 * s)], true)
        .fillStyle(SCHWARZ).fillCircle(x, y - 8 * s, 8 * s);
      const mitte = { x, y: y - 8 * s };
      for (let i = 0; i < 4; i++) {
        const w = Math.PI / 4 + (i * Math.PI) / 2, c = Math.cos(w), si = Math.sin(w);
        const fl = [[3, -5], [30, -5], [30, 5], [3, 5]].map(([a, q]) => new Phaser.Math.Vector2(
          mitte.x + (a! * c - q! * si) * s, mitte.y + (a! * si + q! * c) * s));
        gr.fillStyle(WEISS).fillPoints(fl, true).lineStyle(2.5, SCHWARZ).strokePoints(fl, true);
      }
      return [gr.fillStyle(ROT).fillCircle(mitte.x, mitte.y, 4 * s)];
    }
    case "schuh": {
      // Rot-weisser Turnschuh mit Sohle, wie der Wolf ihn traegt (CLAUDE.md). Ohne Markenzeichen.
      const gr = szene.add.graphics();
      gr.fillStyle(ROT).fillRoundedRect(x - 30 * s, y - 14 * s, 34 * s, 30 * s, 10 * s)
        .fillRoundedRect(x - 30 * s, y - 2 * s, 60 * s, 18 * s, 9 * s)
        .fillStyle(WEISS).fillRoundedRect(x - 32 * s, y + 12 * s, 64 * s, 9 * s, 4 * s)
        .fillRect(x - 6 * s, y - 2 * s, 4 * s, 12 * s).fillRect(x + 2 * s, y - 2 * s, 4 * s, 12 * s)
        .lineStyle(3, SCHWARZ).strokeRoundedRect(x - 32 * s, y + 12 * s, 64 * s, 9 * s, 4 * s);
      return [gr];
    }
    case "boot": {
      const gr = szene.add.graphics();
      const rumpf = [[-32, 10], [32, 10], [22, 26], [-24, 26]].map(([a, b]) => new Phaser.Math.Vector2(x + a! * s, y + b! * s));
      const segel = [[-2, -32], [-2, 4], [-26, 4]].map(([a, b]) => new Phaser.Math.Vector2(x + a! * s, y + b! * s));
      const fock = [[3, -24], [3, 4], [22, 4]].map(([a, b]) => new Phaser.Math.Vector2(x + a! * s, y + b! * s));
      gr.fillStyle(0x7a4a2a).fillPoints(rumpf, true).lineStyle(3, SCHWARZ).strokePoints(rumpf, true)
        .fillStyle(ROT).fillPoints(segel, true).strokePoints(segel, true)
        .fillStyle(WEISS).fillPoints(fock, true).strokePoints(fock, true);
      return [gr];
    }
  }
}
