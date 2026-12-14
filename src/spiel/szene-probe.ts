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

/** Was werkzeug/kulisse-bauen.mjs in kulisse-teile.json schreibt. */
type KulisseInfo = {
  kachel: number; zoom: number;
  teile: Record<string, { rolle: string; breite: number; hoehe: number; tragend: number }>;
};

/**
 * DAS PROBELEVEL - ein Stueck Fehn, in KACHELN. Zeile 0 ist oben.
 *
 * Grundsatz (ADR 0015): Eine Plattform braucht einen GRUND, oben zu sein.
 * Es gibt drei, und alle drei kommen hier vor.
 *
 *   Sie IST der Boden      die Hochmoorkante, eine Stufe im Gelaende
 *   Sie steht auf dem      Torfsoden, zu eins, zwei oder drei gestapelt;
 *   Boden                  der Bock der Klappbruecke
 *   Sie spannt oder        der Bohlenweg auf Pfaehlen ueber dem Kanal,
 *   schwimmt               die Klappe der Bruecke, der Torfkahn
 *
 * Die Breite steht NICHT hier - sie kommt aus der Grafik. Ein gezeichnetes
 * Brett auf ein Kachelmass zu zerren, waere verkehrt herum: Dann entschiede
 * das Raster ueber das Bild statt das Bild ueber das Raster. Das Level
 * waehlt aus den vorhandenen Teilen und setzt sie an Kachelgrenzen.
 *
 * Erreichbarkeit geprueft gegen W.GEMESSEN: hoechstens drei Kacheln hoch,
 * hoechstens fuenf Kacheln Luecke, jeweils von Rand zu Rand.
 */
const BODEN_ZEILE = 13;
const LEVEL_BREITE = 74;

/**
 * DIE GEMESSENEN BREITEN, in Kacheln - aus ausgabe/atlas/kulisse-teile.json.
 *
 * Hier stehen sie nur als Notiz. Beim ersten Entwurf habe ich sie geschaetzt
 * und mich um das Doppelte vertan: Ein Bohlenweg von 11,9 Kacheln spannte
 * ueber den ganzen Kanal, ein Kahn von 10,2 lag halb an Land. Wer dieses
 * Level aendert, rechnet mit diesen Zahlen, nicht mit dem Augenmass.
 *
 *   moor-links  5,7   moor-mitte     5,1   moor-rechts    5,7
 *   torf-1      3,5   torf-2         4,2   torf-3         4,5
 *   bohlen-kurz 4,2   bohlen-mittel  5,8   bohlen-lang   11,9
 *   kahn-leer  10,2   kahn-beladen   8,8
 *   bruecken-bock 2,8   bruecken-klappe 5,7
 *
 * Daraus folgt eine harte Untergrenze: Ein Gelaendelauf braucht mindestens
 * 11,4 Kacheln, sonst passen linker und rechter Abschluss nicht nebeneinander.
 */

/** Die tiefste Torfschicht in moor-mitte, als Median gemessen. */
const TORF_TIEF = 0x141510;
/** Moorwasser: dunkel und braunstichig, nicht Schwimmbadblau. */
const WASSER = 0x273b33;
const WASSER_OBEN = 0x4e6f5c;

/** Gelaendelaeufe: von, bis, Oberkante - alles in Kacheln. */
const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 15, 13],
  [24, 41, 13],
  [58, 74, 13],
  // Die Hochmoorkante liegt AUF dem Lauf darunter und zeigt ihre eigenen
  // Schnittflaechen. Deshalb kommt sie nach ihm.
  [62, 74, 10],
];

/** Wo kein Gelaende ist, ist Kanal. */
const KANAL: Array<[von: number, bis: number]> = [[15, 24], [41, 58]];

/** Was traegt: x und Oberkante in Kacheln, dann der Name aus dem Atlas. */
const DINGE: Array<[x: number, zeile: number, name: string]> = [
  // Kanal 1 - ein Bohlenstueck in der Mitte, zwei Spruenge.
  [16.5, 11, "bohlen-kurz"],
  // Moortreppe. Eine Sode ist eine Kachel hoch, drei uebereinander sind
  // genau die Sprunghoehe - mehr geht nicht, und das ist Absicht.
  [26, 12, "torf-1"], [30.5, 11, "torf-2"], [35.5, 10, "torf-3"],
  // Kanal 2 ist breit. Klappbruecke, dann der beladene Kahn als Fortsetzung.
  [39.5, 9, "bruecken-bock"],
  [41, 11, "bruecken-klappe"],
  [47.5, 12.3, "kahn-beladen"],
  // Aufstieg auf die Hochmoorkante.
  [60, 11, "torf-2"],
];

/** Was nur dasteht: x, Standzeile, Name. */
const SCHMUCK: Array<[x: number, zeile: number, name: string]> = [
  [2.5, 13, "heide"], [6, 13, "birke"], [10, 13, "wollgras"],
  [13, 13, "schilfkolben"], [14.3, 13, "dalben"],
  [24.3, 13, "dalben"], [25, 13, "schilfkolben"], [34, 13, "heide"],
  [40.5, 13, "wollgras"], [58.3, 13, "schilfkolben"], [60, 13, "baumstumpf"],
  [66, 10, "birke"], [70, 10, "heide"], [72, 10, "wollgras"],
];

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
    this.load.atlas("kulisse", "kulisse.png", "kulisse.json");
    this.load.json("kulisse-info", "kulisse-teile.json");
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

    const k = this.cache.json.get("kulisse-info") as KulisseInfo;
    const masz = 1 / k.zoom;
    const tragend = this.physics.add.staticGroup();

    /** Ein unsichtbarer Koerper. Die Grafik traegt nicht, der Kasten traegt. */
    const koerper = (x: number, y: number, b: number, h: number) => {
      const r = this.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    };

    // --- Wasser zuerst, es liegt hinter allem.
    const unten = W.k(15);
    for (const [von, bis] of KANAL) {
      const y = W.k(BODEN_ZEILE);
      this.add.rectangle(W.k(von), y, W.k(bis - von), unten - y, WASSER).setOrigin(0, 0);
      this.add.rectangle(W.k(von), y, W.k(bis - von), 5, WASSER_OBEN).setOrigin(0, 0);
    }

    // --- Gelaende. Jeder Lauf: linker Abschluss, Mittelstuecke, rechter
    //     Abschluss - und darunter bis zum Bildrand die tiefe Torffarbe,
    //     damit unter einer hohen Kante kein Himmel durchscheint.
    const ml = k.teile["moor-links"]!, mm = k.teile["moor-mitte"]!;
    const mr = k.teile["moor-rechts"]!;
    for (const [von, bis, zeile] of GELAENDE) {
      const x0 = W.k(von), x1 = W.k(bis), y = W.k(zeile);
      this.add.rectangle(x0, y + ml.hoehe, x1 - x0, unten - y - ml.hoehe, TORF_TIEF)
        .setOrigin(0, 0);
      this.add.image(x0, y, "kulisse", "moor-links").setOrigin(0, 0).setScale(masz);
      // Jedes zweite Mittelstueck gespiegelt: dann treffen immer zwei
      // GLEICHE Kanten aufeinander und die Naht verschwindet (SPIEGELN).
      let mx = x0 + ml.breite, i = 0;
      while (mx + mm.breite <= x1 - mr.breite) {
        this.add.image(mx, y, "kulisse", "moor-mitte")
          .setOrigin(0, 0).setScale(masz).setFlipX(i % 2 === 1);
        mx += mm.breite; i++;
      }
      if (mx < x1 - mr.breite) {
        // Rest: ein angeschnittenes Stueck, damit keine Luecke bleibt.
        this.add.image(mx, y, "kulisse", "moor-mitte")
          .setOrigin(0, 0).setScale(masz).setFlipX(i % 2 === 1)
          .setCrop(0, 0, (x1 - mr.breite - mx) * k.zoom, mm.hoehe * k.zoom);
      }
      this.add.image(x1 - mr.breite, y, "kulisse", "moor-rechts")
        .setOrigin(0, 0).setScale(masz);
      koerper(x0, y, x1 - x0, unten - y);
    }

    // --- Was traegt. Der Koerper umfasst nur die TRAGENDE Flaeche, nicht
    //     die Pfaehle darunter - sonst stiesse der Wolf seitlich an einen
    //     Pfahl wie an eine Wand.
    for (const [x, z, name] of DINGE) {
      const t = k.teile[name];
      if (!t) continue;
      this.add.image(W.k(x), W.k(z), "kulisse", name).setOrigin(0, 0).setScale(masz);
      if (t.rolle !== "schmuck") koerper(W.k(x), W.k(z), t.breite, t.tragend);
    }

    // --- Schmuck steht nur da und wirkt nicht mit.
    for (const [x, z, name] of SCHMUCK) {
      if (!k.teile[name]) continue;
      this.add.image(W.k(x), W.k(z), "kulisse", name).setOrigin(0, 1).setScale(masz);
    }

    // --- Der Wolf. Beide Atlanten sind mit demselben Zoom gebaut, `masz`
    //     von oben gilt also auch hier.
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
    this.physics.add.collider(this.wolf, tragend);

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
