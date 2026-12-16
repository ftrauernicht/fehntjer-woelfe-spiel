import Phaser from "phaser";

/**
 * EIN BILDWECHSEL VERSCHIEBT DEN KOERPER - UND DAS KANN TOEDLICH SEIN.
 *
 * Gemessen an einem Keiler, der nach dem ersten Kopfsprung durch die
 * Welt fiel (y 555000, ueber zwanzig Sekunden Fall):
 *
 * | Zeitpunkt            | Bildhoehe | Koerperunterkante | steht auf dem Boden |
 * |---|---|---|---|
 * | vorher               | 240 | 624  | ja   |
 * | nach `setTexture`    | 221 | 634  | nein |
 * | 700 ms spaeter       | 221 | 1229 | nein |
 *
 * Der Koerper eines Arcade-Sprites sitzt mit einem festen Versatz im
 * BILD. Wechselt das Bild seine Hoehe, wandert der Koerper mit - hier
 * zehn Punkte nach unten, also mitten in den statischen Boden hinein.
 * Arcade kennt keine Durchdringungspruefung, es schiebt nur auseinander,
 * und von innen heraus kann das genauso gut nach UNTEN gehen. Danach
 * faellt der Koerper und ist schnell genug, um durch jede weitere Kachel
 * hindurchzurutschen.
 *
 * Darum wird ein Bild nie direkt gewechselt, sondern hierueber: Die
 * FUESSE bleiben, wo sie waren, und der Koerper wird fuer das neue Bild
 * neu vermessen.
 *
 * REGEL: Wer bei einer Figur das Bild wechselt, setzt sie danach wieder
 * auf ihre Fuesse. Bilder aus einem Satz sind selten gleich hoch.
 */
export function bildWechseln(
  sprite: Phaser.Physics.Arcade.Sprite,
  bild: string,
  teil: string,
  /** Anteil der Bildbreite, den der Koerper einnimmt. */
  breiteAnteil = 0.6,
  /** Anteil der Bildhoehe. */
  hoeheAnteil = 0.96,
): void {
  const k = sprite.body as Phaser.Physics.Arcade.Body;
  const vx = k.velocity.x, vy = k.velocity.y;
  const fuesse = k.bottom;
  sprite.setTexture(bild, teil);
  k.setSize(sprite.width * breiteAnteil, sprite.height * hoeheAnteil, true);
  /**
   * `reset` muss sein, und zwar ZWEIMAL.
   *
   * Nach `setSize` steht in `k.bottom` noch die ALTE Lage: Arcade
   * uebernimmt die Lage des Bildes erst im naechsten Physikschritt. Wer
   * dort sofort nachliest und die Differenz ausgleicht, rechnet mit
   * sich selbst und gleicht null aus - genau das war der erste,
   * wirkungslose Versuch.
   *
   * Also: einmal `reset`, damit die Lage wirklich neu berechnet wird,
   * dann die Differenz messen, dann ein zweites `reset` an die
   * berichtigte Stelle. Gemessen betrug sie 6,3 Punkte beim Fuchs und
   * 6,8 beim Keiler - genug, um im Boden zu stecken.
   *
   * `reset` haelt die Figur an, darum wird die Geschwindigkeit vorher
   * gemerkt und danach wieder gesetzt.
   */
  k.reset(sprite.x, sprite.y);
  k.reset(sprite.x, sprite.y + (fuesse - k.bottom));
  k.setVelocity(vx, vy);
}
