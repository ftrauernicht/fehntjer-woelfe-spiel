/**
 * FLUESSIG AUF SCHNELLEN BILDSCHIRMEN - reine Anzeige (ADR 0041).
 *
 * Das Spiel rechnet 60 Schritte je Sekunde, damit es ueberall dasselbe Spiel
 * ist. Ein Bildschirm mit 120 Hz zeigte jeden Schritt zweimal: Der Wolf stand
 * in jedem zweiten Bild still, und das Auge sah ihn doppelt. Hier wird jedes
 * bewegte Ding fuer die Dauer EINES Bildes dorthin geschoben, wo es zwischen
 * zwei Schritten waere, und danach zurueckgestellt. Das Spiel selbst merkt
 * davon nichts. Bei 60 Hz und fuer die Bots ist der Versatz null.
 */
import Phaser from "phaser";

type Ding = Phaser.GameObjects.GameObject & { x: number; y: number; visible: boolean };
interface Weg { x: number; y: number; dx: number; dy: number }
/** Wer in einem Schritt weiter springt (Spielpixel), wurde versetzt und ist nicht gelaufen. */
const VERSETZT = 60;

export class Fluessig {
  private wege = new WeakMap<object, Weg>();
  private verschoben: Array<{ d: Ding; x: number; y: number }> = [];
  private schritte = 0;

  /**
   * `fallraum`: wie viele Pixel dieses Ding noch fallen darf, bis es aufsetzt -
   * sonst saehe man einen Wolf fuer ein Bild im Boden stecken. `null` fuer
   * alles, was kein Wolf ist: Das faellt frei.
   */
  constructor(private szene: Phaser.Scene, private fallraum: (d: Ding) => number | null) {
    const e = szene.events, E = Phaser.Scenes.Events;
    const merken = () => this.merken(), vor = () => this.schieben(), nach = () => this.zurueck();
    e.on(E.POST_UPDATE, merken); e.on(E.PRE_RENDER, vor); e.on(E.RENDER, nach);
    e.once(E.SHUTDOWN, () => { e.off(E.POST_UPDATE, merken); e.off(E.PRE_RENDER, vor); e.off(E.RENDER, nach); });
  }

  /** Muss die Szene in diesem Bild rechnen? Nur auf schnellen Bildschirmen gibt es Bilder ohne Schritt. */
  rechnen(deltaMs: number): boolean {
    this.schritte = (this.szene.physics.world as unknown as { stepsLastFrame: number }).stepsLastFrame;
    return this.schritte > 0 || deltaMs >= 14;
  }

  private merken(): void {
    if (!this.schritte) return;
    for (const d of this.szene.children.list as Ding[]) {
      const w = this.wege.get(d);
      if (!w) { this.wege.set(d, { x: d.x, y: d.y, dx: 0, dy: 0 }); continue; }
      const dx = (d.x - w.x) / this.schritte, dy = (d.y - w.y) / this.schritte, weit = Math.hypot(dx, dy) > VERSETZT;
      w.x = d.x; w.y = d.y; w.dx = weit ? 0 : dx; w.dy = weit ? 0 : dy;
    }
  }

  private schieben(): void {
    const welt = this.szene.physics.world as unknown as { _elapsed: number; _frameTimeMS: number };
    const teil = Phaser.Math.Clamp(welt._elapsed / welt._frameTimeMS, 0, 1);
    if (teil < 0.02) return;
    for (const d of this.szene.children.list as Ding[]) {
      const w = this.wege.get(d);
      if (!w || (!w.dx && !w.dy) || !d.visible) continue;
      this.verschoben.push({ d, x: d.x, y: d.y });
      d.x += w.dx * teil;
      const raum = w.dy > 0 ? this.fallraum(d) : null;
      d.y += raum !== null ? Math.min(w.dy * teil, raum) : w.dy * teil;
    }
  }

  private zurueck(): void {
    for (const { d, x, y } of this.verschoben) { d.x = x; d.y = y; }
    this.verschoben.length = 0;
  }
}
