/**
 * DER HINTERGRUND ALS BILD - fuer eine Szene, deren Kamera stillsteht
 * (der Fanshop, ADR 0085, Nachtrag vom 30.12.2026).
 *
 * Himmel, Landschaft und Boden bestehen aus rund 40 Bildern, und jedes wird
 * in jedem Bild neu gezeichnet. Mit WebGL kostet das wenig. Ohne WebGL
 * (Phasers Canvas-Renderer: die CI, ein Browser ohne Grafikbeschleunigung)
 * war es der groesste Teil der Arbeit je Bild: gemessen bei vierfach
 * gebremster CPU rund 25 von 34 ms, allein der Himmel gut die Haelfte - er ist
 * ein 8 Bildpunkte schmaler Verlauf, auf die ganze Breite gezogen, und das
 * Strecken rechnet der Canvas in jedem Bild Punkt fuer Punkt neu.
 *
 * Darum wird gezeichnet, was stillsteht, EINMAL in eine Textur, und die Szene
 * zeigt sie statt der Einzelteile:
 *
 *   - "hinten": alles vor dem ersten Teil, das sich bewegt (im Laden: der Himmel),
 *   - dann die Teile, die sich bewegen, wie bisher einzeln (Wolken, Fluegel und
 *     was zwischen ihnen liegt, sonst stimmte die Reihenfolge nicht),
 *   - "vorne": alles nach dem letzten Teil, das sich bewegt (Landschaft und
 *     Boden), nur so hoch, wie es reicht.
 *
 * Mit WebGL wird eine Lage aus nur einem Teil nicht gebacken: Ein Bild bleibt
 * dort ein Bild, Backen spart nichts und kostet Speicher (der Himmel allein
 * waere bei Stufe 2 fast 20 MB). Ohne WebGL spart gerade das das Strecken.
 *
 * Neu gebacken wird nur, wenn sich das Bild aendert: andere Breite (Handy
 * gedreht, Vollbild), andere Zeichenstufe (aufloesung.ts senkt sie auf einem
 * langsamen Geraet), WebGL-Kontext zurueck. Die Texturen gehen mit der Szene.
 *
 * GROESSE: genau so viele Bildpunkte, wie der Canvas fuer diesen Ausschnitt
 * hat (Zeichenstufe aus aufloesung.ts; ohne WebGL immer 1). Weniger hiesse ein
 * weicheres Bild als bisher; mehr waere verschenkter Speicher. Auf einem Geraet
 * mit 2 GB (Stufe 1) sind das bei 1280 x 720 knapp 2 MB mit WebGL und gut 5 MB
 * ohne, bei Stufe 2 und breitem Bild mit WebGL knapp 10 MB.
 */
import Phaser from "phaser";

/** Woraus ein Hintergrund besteht: Bilder und gekachelte Flaechen. */
export type HintergrundTeil = Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite;
export const istHintergrundTeil = (o: Phaser.GameObjects.GameObject): o is HintergrundTeil =>
  o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.TileSprite;

let naechste = 0;

export class GebackenerHintergrund {
  /** Die gebackenen Teile, hinten und vorne, je nach Tiefe sortiert. Sie bleiben verborgen. */
  private lagen: HintergrundTeil[][];
  private bilder: Phaser.GameObjects.Image[] = [];
  private schluessel: string[] = [];
  /** Fuer welchen Canvas und welche Kamera zuletzt gebacken wurde; leer: muss neu. */
  private fuer = "";
  private readonly neu = (): void => { this.fuer = ""; };

  /**
   * `teile`: alles, was zum Hintergrund gehoert. `lebendig`: was sich davon
   * bewegt und darum einzeln bleibt. Verborgene Teile zaehlen nicht.
   */
  constructor(private readonly szene: Phaser.Scene, teile: HintergrundTeil[], lebendig: HintergrundTeil[]) {
    // Wie Phaser die Anzeigeliste ordnet: nach Tiefe, bei gleicher Tiefe in der Reihenfolge des Anlegens.
    const sichtbar = teile.filter((t) => t.visible).map((t, i) => ({ t, i }))
      .sort((a, b) => a.t.depth - b.t.depth || a.i - b.i).map(({ t }) => t);
    const bewegt = new Set(lebendig.filter((t) => t.visible));
    const erstes = sichtbar.findIndex((t) => bewegt.has(t));
    let letztes = sichtbar.length - 1;
    while (letztes > erstes && !bewegt.has(sichtbar[letztes]!)) letztes--;
    // Mit WebGL bleibt ein einzelnes Teil, wie es ist (siehe oben).
    const mindestens = szene.renderer.type === Phaser.WEBGL ? 2 : 1;
    this.lagen = (erstes < 0 ? [sichtbar] : [sichtbar.slice(0, erstes), sichtbar.slice(letztes + 1)]).filter((l) => l.length >= mindestens);
    for (const t of this.lagen.flat()) t.setVisible(false);
    szene.renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, this.neu);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.aufraeumen());
    this.backen();
  }

  /** In jedem Bild vor dem Zeichnen: backt nur, wenn sich etwas geaendert hat. */
  stellen(): void {
    if (this.fuer !== this.wofuer()) this.backen();
  }

  /** Canvas und Kamera: Aendert sich eines, passt das gebackene Bild nicht mehr. */
  private wofuer(): string {
    const c = this.szene.game.canvas, k = this.szene.cameras.main;
    return `${c.width}x${c.height} ${k.width}x${k.height} ${k.scrollX},${k.scrollY}`;
  }

  /** Wie viele Teile gebacken sind und in wie vielen Bildern (fuer die Pruefungen). */
  get stand(): { teile: number; bilder: number; bildpunkte: number } {
    return { teile: this.lagen.flat().length, bilder: this.bilder.length,
             bildpunkte: this.bilder.reduce((n, b) => n + b.texture.source[0]!.width * b.texture.source[0]!.height, 0) };
  }

  /**
   * Zum Vergleichen in den Pruefungen: die Einzelteile statt der gebackenen
   * Bilder zeigen (false) und zurueck (true).
   */
  gebackenZeigen(an: boolean): void {
    for (const b of this.bilder) b.setVisible(an);
    for (const t of this.lagen.flat()) t.setVisible(!an);
  }

  private backen(): void {
    this.wegwerfen();
    this.fuer = this.wofuer();
    const kamera = this.szene.cameras.main, breite = kamera.width, hoehe = kamera.height;
    // Bildpunkte je Spielpixel, wie der Canvas sie hat - waagerecht genau, nicht die gerundete
    // Zeichenstufe: Bei 1558 Spielpixeln und Stufe 1,75 hat der Canvas 2727 Bildpunkte, und mit
    // 1,75 lagen die Kanten rechts bis zu einem halben Bildpunkt daneben.
    const fx = this.szene.game.canvas.width / breite, fy = this.szene.game.canvas.height / hoehe;
    for (const lage of this.lagen) {
      // Nur der Streifen, in dem etwas liegt (bei "vorne" gut die Haelfte des Bilds). Oben auf
      // ein Vielfaches von 4 abgerundet: Dann faellt die Kante bei jeder Zeichenstufe (in
      // Vierteln) auf einen ganzen Bildpunkt, und nichts wird beim Zeigen weich.
      let oben = hoehe, unten = 0;
      for (const t of lage) {
        const r = t.getBounds(), y = r.y - kamera.scrollY * t.scrollFactorY;
        oben = Math.min(oben, y);
        unten = Math.max(unten, y + r.height);
      }
      oben = Math.max(0, Math.floor(oben / 4) * 4);
      unten = Math.min(hoehe, Math.ceil(unten));
      if (unten <= oben) continue;
      const schluessel = `hintergrund-gebacken-${naechste++}`;
      const textur = this.szene.textures.addDynamicTexture(schluessel, Math.ceil(breite * fx), Math.ceil((unten - oben) * fy));
      if (!textur) continue;
      // Dieselbe Sicht wie die Kamera der Szene, auf die Bildpunkte des Canvas vergroessert. Um
      // `oben` verschoben werden die Teile selbst: Eine verschobene Kamera wirkte auf jede Ebene
      // nur mit deren Mitlauf-Faktor (scrollFactor), und die Landschaft laege zu tief.
      textur.camera.setOrigin(0, 0).setZoom(fx, fy).setScroll(kamera.scrollX, kamera.scrollY);
      textur.draw(lage, 0, -oben).render();
      this.schluessel.push(schluessel);
      this.bilder.push(this.szene.add.image(0, oben, schluessel).setOrigin(0, 0).setScale(1 / fx, 1 / fy)
        .setScrollFactor(0).setDepth(lage[0]!.depth));
    }
  }

  private wegwerfen(): void {
    for (const b of this.bilder) b.destroy();
    for (const s of this.schluessel) this.szene.textures.remove(s);
    this.bilder = [];
    this.schluessel = [];
  }

  private aufraeumen(): void {
    this.szene.renderer.off(Phaser.Renderer.Events.RESTORE_WEBGL, this.neu);
    this.wegwerfen();
  }
}
