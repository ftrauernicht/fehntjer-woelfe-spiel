import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { animationFuer, blickFuer, type Lage } from "../logik/bewegung.js";

/** Was werkzeug/atlas.mjs in wolf-animationen.json schreibt. */
type AtlasInfo = {
  hoeheImStand: number; kachel: number; zoom: number;
  bild: { breite: number; hoehe: number };
  anker: { x: number; y: number };
  animationen: Record<string, { bilder: string[]; dauer: number; schleife: boolean; bildrate: number }>;
};

/**
 * Das Probelevel, in KACHELN. Zeile 0 ist oben.
 *
 * TODO Grafik: Plattformen sind Platzhalter aus Rechtecken. Gebraucht werden
 * laut ADR 0010 (Reihenfolge der Blickzeit) als Naechstes echte Hindernisse
 * und Plattformen. Mase, wenn es soweit ist: Kachel 48 px, Oberkante muss auf
 * einen Blick "hier kann ich stehen" sagen, Seiten und Unterseite duerfen
 * sich davon unterscheiden.
 */
const BODEN_ZEILE = 13;

/**
 * Jede Plattform liegt hoechstens DREI Kacheln ueber der vorigen und
 * hoechstens FUENF Kacheln von ihr entfernt. Beides sind Messwerte, keine
 * Schaetzungen: Der gehaltene Sprung kommt 144 px = 3 Kacheln hoch, und bei
 * vollem Tempo traegt er 308 px = 6,4 Kacheln weit (W.GEMESSEN). Fuenf statt
 * sechs, damit ein Sprung nicht auf den Pixel sitzen muss.
 *
 * Der erste Anlauf dieses Levels hielt sich nicht daran - eine Plattform lag
 * fuenf Kacheln ueber der vorigen und war schlicht nicht erreichbar. Das
 * faellt nicht auf, solange man die Zahlen nicht gemessen hat.
 */
const PLATTFORMEN: Array<[x: number, zeile: number, breite: number]> = [
  [6, 11, 3], [11, 9, 3], [16, 10, 2], [20, 8, 3], [26, 8, 2],
  [30, 6, 3], [36, 9, 4], [42, 11, 3], [47, 10, 4],
];
const LEVEL_BREITE = 54;

export class SzeneProbe extends Phaser.Scene {
  private wolf!: Phaser.Physics.Arcade.Sprite;
  private info!: AtlasInfo;
  private tasten!: Record<"links" | "rechts" | "springen" | "hocken", Phaser.Input.Keyboard.Key[]>;
  private blick: 1 | -1 = 1;
  private seitBoden = 99;      // Sekunden seit dem letzten Bodenkontakt
  private seitSprungtaste = 99;
  private seitAbsprung: number | null = null;
  private seitAufsetzen: number | null = null;
  private warAmBoden = true;
  private anzeige!: Phaser.GameObjects.Text;

  constructor() { super("probe"); }

  preload(): void {
    this.load.atlas("wolf", "wolf.png", "wolf.json");
    this.load.json("wolf-info", "wolf-animationen.json");
  }

  create(): void {
    this.info = this.cache.json.get("wolf-info") as AtlasInfo;

    // --- Animationen aus den Daten, nicht von Hand. Aendert sich eine
    //     Animation im Rig, reicht `npm run atlas`.
    for (const [name, a] of Object.entries(this.info.animationen)) {
      this.anims.create({
        key: name,
        frames: a.bilder.map(b => ({ key: "wolf", frame: b })),
        frameRate: a.bildrate,
        repeat: a.schleife ? -1 : 0,
      });
    }

    const breite = W.k(LEVEL_BREITE), hoehe = W.k(BODEN_ZEILE + 2);
    this.physics.world.setBounds(0, 0, breite, hoehe);
    this.cameras.main.setBounds(0, 0, breite, hoehe);
    this.cameras.main.setBackgroundColor("#8fc5e8");

    const boden = this.physics.add.staticGroup();
    const klotz = (x: number, z: number, b: number, farbe: number) => {
      const r = this.add.rectangle(W.k(x), W.k(z), W.k(b), W.k(1), farbe).setOrigin(0, 0);
      this.add.rectangle(W.k(x), W.k(z), W.k(b), 6, 0x4f9b3f).setOrigin(0, 0);
      boden.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    };
    for (let x = 0; x < LEVEL_BREITE; x++) klotz(x, BODEN_ZEILE, 1, 0x6b4a2f);
    for (const [x, z, b] of PLATTFORMEN) klotz(x, z, b, 0x6b4a2f);

    // --- Der Wolf
    const masz = 1 / this.info.zoom;
    this.wolf = this.physics.add.sprite(W.k(3), W.k(BODEN_ZEILE), "wolf", "idle-00");
    this.wolf.setScale(masz).setOrigin(this.info.anker.x, this.info.anker.y);

    // Der Koerper ist schmaler als das Bild: eine Kachel breit, zwei hoch,
    // mit der Unterkante genau auf der Sohle. Masse in Texturpixeln, weil
    // Phaser den Versatz dort misst - nicht in Spielpixeln.
    const koerperB = W.KACHEL * 0.8 / masz;
    const koerperH = this.info.hoeheImStand / masz;
    const ankerX = this.info.anker.x * this.info.bild.breite;
    const ankerY = this.info.anker.y * this.info.bild.hoehe;
    this.wolf.body!.setSize(koerperB, koerperH);
    (this.wolf.body as Phaser.Physics.Arcade.Body)
      .setOffset(ankerX - koerperB / 2, ankerY - koerperH);
    this.wolf.setCollideWorldBounds(true);
    this.physics.add.collider(this.wolf, boden);

    this.cameras.main.startFollow(this.wolf, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(W.k(4), W.k(3));

    const T = this.input.keyboard!.addKey.bind(this.input.keyboard!);
    this.tasten = {
      links:    [T("LEFT"), T("A")],
      rechts:   [T("RIGHT"), T("D")],
      springen: [T("SPACE"), T("UP"), T("W")],
      hocken:   [T("DOWN"), T("S")],
    };

    this.anzeige = this.add.text(10, 8, "", {
      fontFamily: "monospace", fontSize: "15px", color: "#10243a",
      backgroundColor: "#ffffffcc", padding: { x: 7, y: 4 },
    }).setScrollFactor(0).setDepth(100);
  }

  private gedrueckt(k: "links" | "rechts" | "springen" | "hocken"): boolean {
    return this.tasten[k].some(t => t.isDown);
  }

  update(_zeit: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;   // ein Ruckler darf nicht durch den Boden werfen
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    const amBoden = koerper.blocked.down || koerper.touching.down;

    // --- Kojotenzeit und Sprungpuffer
    this.seitBoden = amBoden ? 0 : this.seitBoden + dt;
    this.seitSprungtaste = this.gedrueckt("springen") ? 0 : this.seitSprungtaste + dt;
    if (amBoden && !this.warAmBoden) this.seitAufsetzen = 0;
    else if (this.seitAufsetzen !== null) this.seitAufsetzen += dt;
    if (this.seitAbsprung !== null) this.seitAbsprung += dt;
    this.warAmBoden = amBoden;

    const darfSpringen = this.seitBoden <= W.KOJOTE && this.seitAbsprung === null;
    if (darfSpringen && this.seitSprungtaste <= W.PUFFER) {
      koerper.setVelocityY(-W.ABSPRUNG);
      this.seitAbsprung = 0;
      this.seitBoden = 99;          // nicht zweimal aus demselben Boden springen
      this.seitSprungtaste = 99;    // den Puffer verbrauchen
    }
    if (amBoden && this.seitAbsprung !== null && this.seitAbsprung > 0.1) this.seitAbsprung = null;

    // --- Variable Sprunghoehe: losgelassen heist gekuerzt
    if (!this.gedrueckt("springen") && koerper.velocity.y < 0)
      koerper.setVelocityY(koerper.velocity.y * W.SPRUNG_ABBRUCH);

    // --- Schwerkraft von Hand, damit der Fall schwerer wiegt als der Stieg
    const g = W.SCHWERKRAFT * (koerper.velocity.y > 0 ? W.FALL_FAKTOR : 1);
    koerper.setGravityY(g - (this.physics.world.gravity.y ?? 0));
    if (koerper.velocity.y > W.FALL_HOECHST) koerper.setVelocityY(W.FALL_HOECHST);

    // --- Waagerecht
    const hockt = amBoden && this.gedrueckt("hocken");
    const richtung = hockt ? 0 : (this.gedrueckt("rechts") ? 1 : 0) - (this.gedrueckt("links") ? 1 : 0);
    const anteil = amBoden ? 1 : W.LUFT_ANTEIL;
    let vx = koerper.velocity.x;
    if (richtung !== 0) {
      vx += richtung * W.BESCHLEUNIGUNG * anteil * dt;
      vx = Phaser.Math.Clamp(vx, -W.RENN_TEMPO, W.RENN_TEMPO);
    } else {
      const ab = W.BREMSUNG * anteil * dt;
      vx = Math.abs(vx) <= ab ? 0 : vx - Math.sign(vx) * ab;
    }
    koerper.setVelocityX(vx);

    // --- Darstellung: die Entscheidung faellt in der frameworkfreien Logik
    const lage: Lage = {
      amBoden, tempo: vx, steigen: koerper.velocity.y,
      seitAbsprung: this.seitAbsprung, seitAufsetzen: this.seitAufsetzen, hockt,
    };
    const soll = animationFuer(lage);
    if (this.wolf.anims.currentAnim?.key !== soll) this.wolf.anims.play(soll, true);
    this.blick = blickFuer(vx, this.blick);
    this.wolf.setFlipX(this.blick === -1);

    this.anzeige.setText(
      `${soll.padEnd(9)} vx ${vx.toFixed(0).padStart(4)}  vy ${koerper.velocity.y.toFixed(0).padStart(5)}` +
      `  ${amBoden ? "Boden" : "Luft "}  Kojote ${this.seitBoden.toFixed(2)}` +
      `\nPfeile oder WASD  ·  Leertaste springt  ·  unten hockt`);
  }
}
