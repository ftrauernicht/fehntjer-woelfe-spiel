/**
 * DIE KAMERA FUER ZWEI - reine Anzeige (ADR 0049).
 *
 * Wohin sie schaut und wie weit sie herauszoomt, rechnet logik/koop.ts. Hier
 * steht nur, wie Phaser das zeigt, und das braucht drei Kameras statt einer:
 * Ein Zoom wirkt in Phaser auf ALLES, was eine Kamera zeichnet, auch auf das,
 * was mit `setScrollFactor(0)` fest am Bildschirm steht. Herausgezoomt
 * schrumpften so Pokal, Karten und Touch-Knoepfe zur Bildmitte hin, und der
 * Himmel liess an den Raendern Streifen frei.
 *
 *   hinten (die Hauptkamera): Himmel und Landschaft, ohne Zoom
 *   welt:                     das Level, mit Zoom
 *   oben:                     Anzeigen und Touch-Knoepfe, ohne Zoom
 *
 * Die Hauptkamera bleibt die hintere, weil Landschaft, Tageslauf und
 * Spielstand `cameras.main` lesen. Sie scrollt mit der Weltkamera mit: Beide
 * haben dieselbe Bildmitte, die Landschaft laeuft also wie allein.
 *
 * Allein gibt es diese Kameras nicht; dort folgt die Hauptkamera dem Wolf wie
 * immer.
 */
import Phaser from "phaser";
import { kameraFolgen, type Blick, type Welt } from "../logik/koop.js";

type Ebene = "hinten" | "welt" | "oben";

/** Was fest am Bildschirm steht und vor dem Level liegt, ist Anzeige; was weiter hinten mitlaeuft, Landschaft. */
function ebeneVon(o: Phaser.GameObjects.GameObject): Ebene {
  const t = o as unknown as { scrollFactorX?: number; depth?: number };
  const f = t.scrollFactorX ?? 1;
  if (f === 1) return "welt";
  return f === 0 && (t.depth ?? 0) >= 0 ? "oben" : "hinten";
}

export class KoopKamera {
  private welt: Phaser.Cameras.Scene2D.Camera;
  private oben: Phaser.Cameras.Scene2D.Camera;
  private hinten: Phaser.Cameras.Scene2D.Camera;
  private eingeteilt = new WeakSet<object>();
  private blick: Blick | null = null;
  /** Der Blick einen Schritt zuvor - fuer die Zwischenbilder ueber 60 Hz. */
  private vorher: Blick | null = null;

  constructor(private szene: Phaser.Scene, private grenzen: Welt) {
    const c = szene.cameras, b = szene.scale;
    this.hinten = c.main;
    this.welt = c.add(0, 0, b.width, b.height, false, "welt");
    this.oben = c.add(0, 0, b.width, b.height, false, "oben");
    this.welt.setBounds(grenzen.links, grenzen.oben, grenzen.rechts - grenzen.links, grenzen.unten - grenzen.oben);
    const groesse = (): void => { this.welt.setSize(b.width, b.height); this.oben.setSize(b.width, b.height); };
    const einteilen = (): void => { this.einteilen(); this.zwischen(); };
    b.on("resize", groesse);
    szene.events.on(Phaser.Scenes.Events.PRE_RENDER, einteilen);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      b.off("resize", groesse);
      szene.events.off(Phaser.Scenes.Events.PRE_RENDER, einteilen);
    });
  }

  /** Jedes neue Ding bekommt einmal seine Kamera; Baelle und Blasen kommen ja auch spaeter dazu. */
  private einteilen(): void {
    const alle = this.hinten.id | this.welt.id | this.oben.id;
    for (const o of this.szene.children.list) {
      if (this.eingeteilt.has(o)) continue;
      this.eingeteilt.add(o);
      const e = ebeneVon(o), eigene = e === "welt" ? this.welt.id : e === "oben" ? this.oben.id : this.hinten.id;
      o.cameraFilter = alle & ~eigene;
    }
  }

  /**
   * Wie weit die Weltkamera links ueber den Levelrand hinaus darf (szene-probe.ts,
   * kameraRandStellen): am Touch-Geraet so weit, dass Woelfe und Schilder am
   * Levelanfang rechts neben den Knoepfen stehen. Wohin sie schaut, sagt kameraZiel.
   */
  randLinks(rand: number): void {
    const g = this.grenzen;
    this.welt.setBounds(g.links - rand, g.oben, g.rechts - g.links + rand, g.unten - g.oben);
  }

  /** Ein Schritt zum Ziel; ohne Ziel bleibt sie, wo sie ist. Beim ersten Mal springt sie hin. */
  stellen(ziel: Blick | null, dt: number): void {
    if (!ziel) return;
    this.vorher = this.blick;
    this.blick = this.blick ? kameraFolgen(this.blick, ziel, dt) : { ...ziel };
    this.zeigen(this.blick.x, this.blick.y);
  }

  private zeigen(x: number, y: number): void {
    this.welt.setZoom(this.blick!.zoom);
    this.welt.centerOn(x, y);
    // Die Landschaft dahinter scrollt mit derselben Bildmitte, ungezoomt.
    this.hinten.setScroll(this.welt.scrollX, this.welt.scrollY);
  }

  /**
   * ZWISCHENBILDER, wie spiel/fluessig.ts fuer die Figuren: Auf einem Bildschirm
   * ueber 60 Hz gibt es Bilder ohne Rechenschritt. Allein folgt Phasers Kamera
   * dann trotzdem in jedem Bild; diese hier wird nur im Schritt gestellt und
   * stuende jedes zweite Bild still, waehrend die Woelfe weiterruecken. Darum
   * rueckt sie fuer ein solches Bild um denselben Teil des letzten Schritts
   * weiter. Der Zoom aendert sich so langsam, dass er im Schritt bleibt.
   */
  private zwischen(): void {
    if (!this.blick || !this.vorher) return;
    const welt = this.szene.physics.world as unknown as { _elapsed: number; _frameTimeMS: number };
    const teil = Math.min(1, Math.max(0, welt._elapsed / welt._frameTimeMS));
    this.zeigen(this.blick.x + (this.blick.x - this.vorher.x) * teil, this.blick.y + (this.blick.y - this.vorher.y) * teil);
  }

  /** Was die Weltkamera gerade zeigt, in Weltpunkten - fuer Pruefungen und Anzeigen. */
  sicht(): { x: number; y: number; breite: number; hoehe: number; zoom: number } {
    const w = this.welt.worldView;
    return { x: w.x, y: w.y, breite: w.width, hoehe: w.height, zoom: this.welt.zoom };
  }
}
