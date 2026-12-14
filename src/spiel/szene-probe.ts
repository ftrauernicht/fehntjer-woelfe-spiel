import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { imWasser, klappeAuf, klappeTraegt, kahnX } from "../logik/welt.js";
import { type Pokalart, pokalPunkte, stadionOffen, torText }
  from "../logik/fortschritt.js";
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
  teile: Record<string, {
    rolle: string;
    breite: number; hoehe: number;
    /** Hoehe der tragenden Flaeche, vom Bildrand aus. */
    tragend: number;
    /** Wie weit unter dem Bildrand die feste Oberflaeche anfaengt. */
    oberkante: number;
  }>;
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
const LEVEL_BREITE = 130;

/**
 * DIE GEMESSENEN BREITEN, in Kacheln - aus ausgabe/atlas/kulisse-teile.json.
 *
 * Hier stehen sie nur als Notiz. Beim ersten Entwurf habe ich sie geschaetzt
 * und mich um das Doppelte vertan: Ein Bohlenweg von 11,9 Kacheln spannte
 * ueber den ganzen Kanal, ein Kahn von 10,2 lag halb an Land. Wer dieses
 * Level aendert, rechnet mit diesen Zahlen, nicht mit dem Augenmass.
 *
 *   moor-links  5,7   moor-mitte  5,1   moor-rechts  5,7
 *   torf-1      3,5   torf-2      4,2   torf-3       4,5
 *   bruecken-bock 2,8   bruecken-klappe 5,7   kahn-beladen 8,8
 *   dalben 0,8   pfahl 0,8   buelte-klein 1,1   buelte-gross 2,0
 *   torfsode 1,5   seerose 2,0   baumstumpf 1,6
 *
 * Daraus folgt eine harte Untergrenze: Ein Gelaendelauf braucht mindestens
 * 11,4 Kacheln, sonst passen linker und rechter Abschluss nicht nebeneinander.
 */

/** Die tiefste Torfschicht in moor-mitte, als Median gemessen. */
const TORF_TIEF = 0x141510;

/** Zeichenreihenfolge. Der Wolf liegt unter dem Wassersaum, nicht darueber. */
const TIEFE_WOLF = 4;
const TIEFE_WASSER = 5;
/** Moorwasser: dunkel und braunstichig, nicht Schwimmbadblau. */
const WASSER = 0x273b33;
const WASSER_OBEN = 0x4e6f5c;

/** Gelaendelaeufe: von, bis, Oberflaeche - alles in Kacheln. */
const GELAENDE: Array<[von: number, bis: number, zeile: number]> = [
  [0, 15, 13],
  [24, 36, 13],
  [41, 56, 13],
  [77, 95, 13],
  // Die Hochmoorkante liegt AUF dem Lauf darunter und zeigt ihre eigenen
  // Schnittflaechen. Deshalb kommt sie nach ihm.
  [82, 95, 10],
  [113, 130, 13],
];

/**
 * Wo kein Gelaende ist, ist Wasser - und Wasser ist aus.
 *
 * Drei Sorten, und das ist Absicht: Der breite Kanal zwingt zur Mechanik,
 * der schmale Torfstich zwingt mitten an Land zu einem Sprung, und das
 * erste Stueck lehrt beides an etwas, das man noch ueberblickt.
 */
const KANAL: Array<[von: number, bis: number]> = [
  [15, 24], [36, 41], [56, 77],
  // Der lange Kanal am Ende ist die Sprungfolge - siehe DINGE.
  [95, 113],
];

/**
 * Was traegt. x und STANDZEILE in Kacheln - die Zeile ist, wo das Teil mit
 * seiner Unterkante aufsitzt, nicht wo seine Oberflaeche liegt. Die ergibt
 * sich aus Hoehe und Narbe des Bildes und wird gerechnet, nicht getippt.
 */
const DINGE: Array<[x: number, standzeile: number, name: string]> = [
  // --- Kanal 1: drei Tritte IM Wasser. Sie sitzen eine halbe Kachel tiefer
  //     als die Oberflaeche, sonst schwaemmen Pfahl und Buelte obenauf.
  [16.3, 13.6, "dalben"], [18.6, 13.5, "buelte-gross"], [21.5, 13.6, "pfahl"],
  // --- Moortreppe. Eine Sode ist eine Kachel hoch, drei uebereinander sind
  //     genau die Sprunghoehe - mehr geht nicht, und das ist Absicht.
  [25.5, 13, "torf-1"], [29.5, 13, "torf-2"], [32.5, 13, "torf-3"],
  // --- Torfstich: ein einzelner Tritt in der Mitte.
  [38.3, 13.3, "torfsode"],
  // --- Festland, aber nicht flach.
  [44, 13, "baumstumpf"], [47, 13, "buelte-klein"], [50.5, 13, "buelte-gross"],
  // --- Kanal 2: der Bock steht an Land, die Klappe und der Kahn bewegen
  //     sich (siehe KLAPPE und KAHN).
  [54.6, 13, "bruecken-bock"],
  [63, 13, "seerose"],
  // --- Aufstieg auf die Hochmoorkante.
  [79, 13, "torf-2"],

  // --- DIE SPRUNGFOLGE ueber den letzten Kanal, 18 Kacheln lang.
  //
  //     Zwei Wege, und der Unterschied ist der ganze Sinn der Sache:
  //
  //     UNTEN sieben Tritte dicht ueber dem Wasser. Jeder Sprung ist kurz,
  //     keiner ist schwer, aber es sind sieben hintereinander und unter
  //     jedem ist Wasser. Das ist der Weg zum Stadion.
  //
  //     OBEN drei Bohlenstuecke auf Hoehe der Hochmoorkante. Der Einstieg
  //     geht nur von der Kante aus, die Abstaende sind groesser, und oben
  //     liegt der Goldpokal. Wer unten laeuft, kommt durch; wer oben
  //     laeuft, kommt weiter.
  [96.5, 13.6, "pfahl"], [99, 13.6, "pfahl"], [101.5, 13.5, "buelte-klein"],
  [104, 13.6, "pfahl"], [106.5, 13, "seerose"], [109, 13.6, "pfahl"],
  [111, 13.3, "torfsode"],
  [97, 12.5, "bohlen-kurz"], [102.5, 12.5, "bohlen-kurz"],
  [108, 12.5, "bohlen-kurz"],
];

/**
 * BAELLE. x und Mitte in Kacheln.
 *
 * 28 Stueck, gebraucht werden 20 - acht darf man liegen lassen. Wer den
 * sicheren Weg nimmt, kommt gerade so hin; wer etwas wagt, hat Luft.
 */
const BAELLE: Array<[x: number, zeile: number]> = [
  [4, 12.3], [8, 12.3], [11.5, 12.3],
  [16.7, 11.3], [19.5, 11.3], [21.9, 11.3],
  [26.5, 11.3], [31, 10.3], [34, 9.3],
  [38.8, 11.8],
  [44.5, 11.2], [48, 11.3], [51.5, 10.8], [54, 12.3],
  [58, 10.3], [63.8, 12.1], [70, 11.3], [75, 11.3],
  [84, 9.3], [88, 9.3], [92, 9.3],
  [97, 11.3], [102, 11.6], [107, 11.9], [111.5, 11.6],
  [98.5, 9.2], [104, 9.2],
  [114.5, 12.3],
];

/**
 * POKALE. Das Metall IST die Schwierigkeit des Verstecks.
 *
 * Bronze liegt auf der Moortreppe - man sieht es von unten und kommt mit
 * drei normalen Spruengen hin. Gold liegt am Ende der oberen Sprungfolge:
 * drei Bohlenstuecke ueber offenem Wasser, Einstieg nur von der
 * Hochmoorkante. Dazwischen gibt es in diesem Level nichts, und das ist
 * richtig - Silber gehoert in ein Level mit einer mittleren Aufgabe.
 */
const POKALE: Array<[x: number, standzeile: number, art: "bronze" | "silber" | "gold"]> = [
  [34.3, 10.1, "bronze"],
  [109.5, 10.02, "gold"],
];

/**
 * WERFER - von hier kommen Gegnerbaelle. x und Standzeile in Kacheln.
 *
 * Nur zwei, und beide erst, wenn der Wolf in Sichtweite ist. Ein Gegner im
 * Dauerstrom ist kein Gegner, sondern Wetter.
 */
const WERFER: Array<[x: number, zeile: number]> = [[54, 13], [93, 10]];

/** Das Stadiontor - das Ziel. Offen erst ab W.BAELLE_NOETIG Baellen. */
const STADION = { x: 117, zeile: 13 };

type Taste = "links" | "rechts" | "springen" | "hocken" | "schiessen";

/** Die Klappe der Bruecke: Scharnier links, Deck im geschlossenen Zustand. */
const KLAPPE = { x: 56, zeile: 11 };
/** Der Kahn treibt zwischen diesen beiden Kachelspalten hin und her. */
/**
 * Der Kahn treibt zwischen diesen beiden Kachelspalten hin und her.
 * Seine Standzeile liegt UNTER der Wasseroberflaeche - ein Boot, das
 * obenauf sitzt statt einzutauchen, sieht aus wie ein Schlitten.
 */
const KAHN = { von: 65, bis: 68, zeile: 13.6 };

/** Was nur dasteht: x, Standzeile, Name. */
const SCHMUCK: Array<[x: number, zeile: number, name: string]> = [
  [2.5, 13, "heide"], [6, 13, "birke"], [10, 13, "wollgras"],
  [13.2, 13, "schilfkolben"],
  [24.3, 13, "schilfkolben"], [27.5, 13, "heide"], [35.2, 13, "wollgras"],
  [41.3, 13, "schilfkolben"], [45.8, 13, "heide"], [52, 13, "birke"],
  [55.9, 13, "wollgras"], [77.3, 13, "schilfkolben"],
  [86, 10, "birke"], [90, 10, "heide"], [94.8, 10, "schilfkolben"],
  [113.3, 13, "schilfkolben"], [115, 13, "heide"], [129, 13, "birke"],
];

/**
 * Wohin es nach einem Sturz zurueckgeht - der Anfang jedes Landabschnitts.
 *
 * Nicht an den Levelanfang. Ein Kind, das am letzten Kanal ins Wasser
 * faellt, soll den Kanal noch einmal versuchen und nicht das ganze Level.
 */
const RETTUNG = [2, 25, 42, 78, 114];

/** Dieselben Kanaele, in der Form, die die frameworkfreie Logik erwartet. */
const KANAELE = KANAL.map(([von, bis]) => ({ von, bis }));

export class SzeneProbe extends Phaser.Scene {
  private wolf!: Phaser.Physics.Arcade.Sprite;
  private info!: AtlasInfo;
  private tasten!: Record<Taste, Phaser.Input.Keyboard.Key[]>;
  private blick: 1 | -1 = 1;
  private seitBoden = 99;      // Sekunden seit dem letzten Bodenkontakt
  private seitSprungtaste = 99;
  private seitAbsprung: number | null = null;
  private seitAufsetzen: number | null = null;
  private warAmBoden = true;
  private anzeige!: Phaser.GameObjects.Text;
  private klappe!: Phaser.GameObjects.Image;
  private klappeKoerper!: Phaser.GameObjects.Rectangle;
  private kahn!: Phaser.GameObjects.Image;
  private kahnKoerper!: Phaser.GameObjects.Rectangle;
  private uhr = 0;
  private lebt = true;
  private seitAus = 0;
  private stuerze = 0;
  private ausText!: Phaser.GameObjects.Text;
  private baelle: Phaser.GameObjects.Image[] = [];
  private pokale: Array<{ bild: Phaser.GameObjects.Image; art: Pokalart }> = [];
  private gesammelt = 0;
  private erbeutet: Pokalart[] = [];
  private gegner!: Phaser.Physics.Arcade.Group;
  private werfer: Array<{ x: number; y: number; letzter: number }> = [];
  private tor!: Phaser.GameObjects.Image;
  private torSchranke!: Phaser.GameObjects.Rectangle;
  private geschafft = false;
  private seitSchuss: number | null = null;
  private schonfrist = 0;
  private masz = 0.5;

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
    this.masz = masz;
    const tragend = this.physics.add.staticGroup();

    /** Ein unsichtbarer Koerper. Die Grafik traegt nicht, der Kasten traegt. */
    const koerper = (x: number, y: number, b: number, h: number) => {
      const r = this.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    };

    // --- Wasser zuerst, es liegt hinter allem.
    const unten = W.k(16);
    for (const [von, bis] of KANAL) {
      const y = W.k(BODEN_ZEILE);
      this.add.rectangle(W.k(von), y, W.k(bis - von), unten - y, WASSER).setOrigin(0, 0);
      this.add.rectangle(W.k(von), y, W.k(bis - von), 5, WASSER_OBEN).setOrigin(0, 0);
    }

    // --- Gelaende. Jeder Lauf: linker Abschluss, Mittelstuecke, rechter
    //     Abschluss - und darunter bis zum Bildrand die tiefe Torffarbe,
    //     damit unter einer hohen Kante kein Himmel durchscheint.
    //
    //     Das BILD sitzt um die Narbe hoeher als die Oberflaeche: Es hoert
    //     oben bei der hoechsten Grasspitze auf, nicht beim Boden.
    const ml = k.teile["moor-links"]!, mm = k.teile["moor-mitte"]!;
    const mr = k.teile["moor-rechts"]!;
    for (const [von, bis, zeile] of GELAENDE) {
      const x0 = W.k(von), x1 = W.k(bis), y = W.k(zeile);
      const bildY = y - ml.oberkante;
      this.add.rectangle(x0, bildY + ml.hoehe, x1 - x0, unten - bildY - ml.hoehe, TORF_TIEF)
        .setOrigin(0, 0);
      this.add.image(x0, bildY, "kulisse", "moor-links").setOrigin(0, 0).setScale(masz);
      // Jedes zweite Mittelstueck gespiegelt: dann treffen immer zwei
      // GLEICHE Kanten aufeinander und die Naht verschwindet (SPIEGELN).
      let mx = x0 + ml.breite, i = 0;
      while (mx + mm.breite <= x1 - mr.breite) {
        this.add.image(mx, bildY, "kulisse", "moor-mitte")
          .setOrigin(0, 0).setScale(masz).setFlipX(i % 2 === 1);
        mx += mm.breite; i++;
      }
      if (mx < x1 - mr.breite) {
        this.add.image(mx, bildY, "kulisse", "moor-mitte")
          .setOrigin(0, 0).setScale(masz).setFlipX(i % 2 === 1)
          .setCrop(0, 0, (x1 - mr.breite - mx) * k.zoom, mm.hoehe * k.zoom);
      }
      this.add.image(x1 - mr.breite, bildY, "kulisse", "moor-rechts")
        .setOrigin(0, 0).setScale(masz);
      koerper(x0, y, x1 - x0, unten - y);
    }

    // --- Was traegt. Der Koerper umfasst nur die TRAGENDE Flaeche zwischen
    //     Narbe und Pfostenansatz - sonst stiesse der Wolf seitlich an einen
    //     Pfahl wie an eine Wand oder staende auf einem Grashalm.
    for (const [x, standzeile, name] of DINGE) {
      const t = k.teile[name];
      if (!t) continue;
      const fuss = W.k(standzeile);
      this.add.image(W.k(x), fuss, "kulisse", name).setOrigin(0, 1).setScale(masz);
      // Nur was TRAEGT bekommt einen Koerper. Ein Hindernis traegt nicht
      // (siehe ROLLE): Der Bock der Bruecke ist ein A, und ein Koerper ueber
      // seine volle Breite hiesse, der Wolf koennte mitten in der Oeffnung
      // des A in der Luft stehen.
      if (t.rolle === "plattform" || t.rolle === "boden")
        koerper(W.k(x), fuss - t.hoehe + t.oberkante, t.breite, t.tragend - t.oberkante);
    }

    // --- Die Klappe der Bruecke. Der Drehpunkt ist das linke Ende der
    //     BOHLENLAGE, nicht die untere Bildecke: Ein Klapptor haengt an der
    //     Fahrbahn, nicht 55 px darunter am Beschlag.
    const kl = k.teile["bruecken-klappe"]!;
    this.klappe = this.add.image(W.k(KLAPPE.x), W.k(KLAPPE.zeile) + kl.oberkante,
      "kulisse", "bruecken-klappe")
      .setOrigin(0, kl.oberkante / kl.hoehe).setScale(masz);
    this.klappeKoerper = this.add.rectangle(
      W.k(KLAPPE.x), W.k(KLAPPE.zeile) + kl.oberkante,
      kl.breite, kl.tragend - kl.oberkante).setOrigin(0, 0).setVisible(false);
    tragend.add(this.klappeKoerper);
    (this.klappeKoerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();

    // --- Der Kahn. Sein Koerper wird jeden Takt mitgezogen; wer darauf
    //     steht, wird mitgenommen (siehe update).
    const kh = k.teile["kahn-beladen"]!;
    this.kahn = this.add.image(W.k(KAHN.von), W.k(KAHN.zeile), "kulisse", "kahn-beladen")
      .setOrigin(0, 1).setScale(masz);
    this.kahnKoerper = this.add.rectangle(
      W.k(KAHN.von), W.k(KAHN.zeile) - kh.hoehe + kh.oberkante,
      kh.breite, kh.tragend - kh.oberkante).setOrigin(0, 0).setVisible(false);
    tragend.add(this.kahnKoerper);
    (this.kahnKoerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();

    // --- Das Stadiontor. Die Schranke ist ein echter Koerper, solange
    //     nicht genug Baelle da sind: Das Tor haelt, es taeuscht nicht.
    const st = k.teile["stadiontor"]!;
    this.tor = this.add.image(W.k(STADION.x), W.k(STADION.zeile), "kulisse", "stadiontor")
      .setOrigin(0, 1).setScale(masz);
    this.torSchranke = this.add.rectangle(
      W.k(STADION.x) + st.breite * 0.3, W.k(STADION.zeile) - W.k(4),
      10, W.k(4)).setOrigin(0, 0).setVisible(false);
    this.physics.add.existing(this.torSchranke, true);

    // --- Beute. Baelle und Pokale haben keinen Koerper; eingesammelt wird
    //     ueber den Abstand, damit ein Ball nicht am Wolf abprallt.
    for (const [x, z] of BAELLE)
      this.baelle.push(this.add.image(W.k(x), W.k(z), "kulisse", "ball")
        .setOrigin(0.5, 0.5).setScale(masz));
    for (const [x, z, art] of POKALE) {
      const t = k.teile[`pokal-${art}`]!;
      this.pokale.push({ art, bild: this.add.image(W.k(x), W.k(z) + t.oberkante,
        "kulisse", `pokal-${art}`).setOrigin(0, 1).setScale(masz) });
    }

    // --- Werfer. Sie sind unsichtbar; was man sieht, sind ihre Baelle.
    this.gegner = this.physics.add.group({ allowGravity: true });
    this.physics.add.collider(this.gegner, tragend);
    for (const [x, z] of WERFER)
      this.werfer.push({ x: W.k(x), y: W.k(z) - 20, letzter: -99 });

    // --- Der Wassersaum kommt ZULETZT und liegt ueber allem, was im Kanal
    //     steht. Erst dadurch taucht ein Pfahl ein, statt obenauf zu sitzen,
    //     und der Rumpf des Kahns verschwindet zur Haelfte. Der Wolf liegt
    //     eine Stufe darunter: Wer hineinfaellt, versinkt sichtbar.
    for (const [von, bis] of KANAL) {
      const y = W.k(BODEN_ZEILE);
      this.add.rectangle(W.k(von), y, W.k(bis - von), unten - y, WASSER)
        .setOrigin(0, 0).setDepth(TIEFE_WASSER);
      this.add.rectangle(W.k(von), y, W.k(bis - von), 5, WASSER_OBEN)
        .setOrigin(0, 0).setDepth(TIEFE_WASSER);
    }

    // --- Schmuck steht nur da und wirkt nicht mit.
    for (const [x, z, name] of SCHMUCK) {
      if (!k.teile[name]) continue;
      this.add.image(W.k(x), W.k(z), "kulisse", name).setOrigin(0, 1).setScale(masz);
    }

    // --- Der Wolf. Beide Atlanten sind mit demselben Zoom gebaut, `masz`
    //     von oben gilt also auch hier.
    this.wolf = this.physics.add.sprite(W.k(3), W.k(BODEN_ZEILE), "wolf", "idle-00");
    this.wolf.setDepth(TIEFE_WOLF);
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
    // Die Schranke faellt, sobald genug Baelle beisammen sind (update).
    this.physics.add.collider(this.wolf, this.torSchranke);
    this.physics.add.overlap(this.wolf, this.gegner, (_w, g) => {
      this.getroffen(g as Phaser.Physics.Arcade.Image);
    });

    this.cameras.main.startFollow(this.wolf, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(W.k(4), W.k(3));

    const T = this.input.keyboard!.addKey.bind(this.input.keyboard!);
    this.tasten = {
      links:    [T("LEFT"), T("A")],
      rechts:   [T("RIGHT"), T("D")],
      springen: [T("SPACE"), T("UP"), T("W")],
      hocken:   [T("DOWN"), T("S")],
      // Eine eigene Taste fuer den Tritt, nicht auf den Sprung gelegt:
      // Schiessen und Springen muessen gleichzeitig gehen.
      schiessen: [T("X"), T("K")],
    };

    this.anzeige = this.add.text(10, 8, "", {
      fontFamily: "monospace", fontSize: "15px", color: "#10243a",
      backgroundColor: "#ffffffcc", padding: { x: 7, y: 4 },
    }).setScrollFactor(0).setDepth(100);

    this.ausText = this.add.text(W.BILD.breite / 2, W.BILD.hoehe / 2 - 40, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "64px", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 8,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100).setVisible(false);
  }

  /**
   * Ins Wasser gefallen.
   *
   * Zurueck geht es an den Anfang des Abschnitts, in dem der Sturz passiert
   * ist - nicht an den Levelanfang. Wer am letzten Kanal scheitert, soll den
   * Kanal noch einmal versuchen duerfen und nicht das ganze Level.
   */
  private aus(): void {
    this.lebt = false;
    this.seitAus = 0;
    this.stuerze++;
    this.ausText.setText("Aus!").setVisible(true);
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    koerper.setVelocity(0, 0);
    koerper.setAllowGravity(false);
    this.wolf.setAlpha(0.45);
  }

  /** Eine Beruehrung mit einem Gegnerball. */
  private getroffen(ball: Phaser.Physics.Arcade.Image): void {
    if (!this.lebt || this.schonfrist > 0) return;
    this.schonfrist = W.GEGNER_SCHONFRIST;
    // Es kostet BAELLE, nicht Leben. Ein Kind, das zum ersten Mal auf einen
    // Gegnerball laeuft, soll weiterspielen und nicht von vorn anfangen -
    // es soll nur merken, dass es etwas gekostet hat.
    this.gesammelt = Math.max(0, this.gesammelt - W.GEGNER_KOSTET);
    const weg = Math.sign(this.wolf.x - ball.x) || 1;
    (this.wolf.body as Phaser.Physics.Arcade.Body)
      .setVelocity(weg * W.GEGNER_RUECKSTOSS, -W.GEGNER_RUECKSTOSS * 0.6);
    ball.destroy();
  }

  /**
   * Der Tritt.
   *
   * Kein Geschoss, sondern Reichweite: Der Wolf tritt, und was in diesem
   * Augenblick vor ihm liegt, fliegt weg. Das ist das, was ein Fussballer
   * tut, und es verlangt, nah heranzugehen - der Tritt hat dadurch einen
   * Preis und ist nicht bloss ein Knopf.
   */
  private tritt(): void {
    const vonX = this.wolf.x + this.blick * 10;
    for (const g of this.gegner.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const dx = (g.x - vonX) * this.blick;
      if (dx < -8 || dx > W.SCHUSS_WEITE) continue;
      if (Math.abs(g.y - this.wolf.y) > W.SCHUSS_HOEHE) continue;
      // Getroffen: der Ball fliegt, prallt nicht mehr ab und verschwindet
      // beim naechsten Ausmisten.
      const koerper = g.body as Phaser.Physics.Arcade.Body;
      koerper.checkCollision.none = true;
      koerper.setVelocity(this.blick * W.SCHUSS_WUCHT, -W.SCHUSS_HUB);
      g.setData("weg", true);
    }
  }

  private zurueck(): void {
    const x = this.wolf.x / W.KACHEL;
    const punkt = [...RETTUNG].reverse().find(r => r <= x) ?? RETTUNG[0]!;
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    this.wolf.setPosition(W.k(punkt), W.k(BODEN_ZEILE) - 4);
    koerper.setVelocity(0, 0);
    koerper.setAllowGravity(true);
    this.wolf.setAlpha(1);
    this.ausText.setVisible(false);
    this.lebt = true;
    this.seitBoden = 99;
    this.seitAbsprung = null;
  }

  private gedrueckt(k: Taste): boolean {
    return this.tasten[k].some(t => t.isDown);
  }

  update(_zeit: number, deltaMs: number): void {
    const dt = Math.min(deltaMs, 50) / 1000;   // ein Ruckler darf nicht durch den Boden werfen
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    const amBoden = koerper.blocked.down || koerper.touching.down;
    this.uhr += dt;

    // --- Die Klappbruecke. Gedreht wird um das Scharnier; der Koerper ist
    //     nur da, solange sie flach genug zum Stehen ist.
    const auf = klappeAuf(this.uhr);
    this.klappe.setAngle(-auf * W.BRUECKE_WINKEL);
    const traegt = klappeTraegt(auf);
    const kk = this.klappeKoerper.body as Phaser.Physics.Arcade.StaticBody;
    if (kk.enable !== traegt) kk.enable = traegt;

    // --- Der Kahn treibt. Wer auf ihm steht, wird mitgenommen: Arcade
    //     nimmt von sich aus niemanden mit, das muss von Hand geschehen.
    const kahnAlt = this.kahn.x;
    this.kahn.x = kahnX(this.uhr, W.k(KAHN.von), W.k(KAHN.bis));
    const kdx = this.kahn.x - kahnAlt;
    const kb = this.kahnKoerper.body as Phaser.Physics.Arcade.StaticBody;
    this.kahnKoerper.x = this.kahn.x;
    kb.updateFromGameObject();
    if (this.lebt && amBoden
        && Math.abs(koerper.bottom - this.kahnKoerper.y) < 6
        && koerper.right > this.kahnKoerper.x
        && koerper.left < this.kahnKoerper.x + this.kahnKoerper.width) {
      this.wolf.x += kdx;
    }

    // --- Aus und zurueck
    if (!this.lebt) {
      this.seitAus += dt;
      this.wolf.anims.play("fallen", true);
      if (this.seitAus >= W.AUS_DAUER) this.zurueck();
      return;
    }
    if (imWasser(this.wolf.x, koerper.bottom, KANAELE, W.k(BODEN_ZEILE))) {
      this.aus();
      return;
    }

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

    // --- Einsammeln. Ueber den Abstand, nicht ueber Kollision: Ein Ball,
    //     der am Wolf abprallt, bevor er zaehlt, ist kein Sammelstueck.
    this.schonfrist = Math.max(0, this.schonfrist - dt);
    for (const b of this.baelle) {
      if (!b.visible) continue;
      if (Phaser.Math.Distance.Between(b.x, b.y, this.wolf.x, koerper.center.y)
          <= W.AUFSAMMELN) { b.setVisible(false); this.gesammelt++; }
    }
    for (const p of this.pokale) {
      if (!p.bild.visible) continue;
      if (Phaser.Math.Distance.Between(p.bild.x + p.bild.displayWidth / 2,
            p.bild.y - p.bild.displayHeight / 2, this.wolf.x, koerper.center.y) <= 44) {
        p.bild.setVisible(false);
        this.erbeutet.push(p.art);
      }
    }

    // --- Werfer. Erst wenn der Wolf in Sicht ist, und dann mit Abstand.
    for (const wf of this.werfer) {
      const weit = Math.abs(wf.x - this.wolf.x) / W.KACHEL;
      if (weit > W.GEGNER_SICHT || weit < 2) continue;
      if (this.uhr - wf.letzter < W.GEGNER_ABSTAND) continue;
      wf.letzter = this.uhr;
      const ball = this.gegner.create(wf.x, wf.y, "kulisse", "ball-gegner") as
        Phaser.Physics.Arcade.Image;
      ball.setScale(this.masz).setDepth(TIEFE_WOLF);
      const b = ball.body as Phaser.Physics.Arcade.Body;
      b.setCircle((ball.width / 2) * 0.9,
        ball.width * 0.05, ball.width * 0.05);
      b.setVelocityX(Math.sign(this.wolf.x - wf.x) * W.GEGNER_TEMPO);
      b.setBounce(0.3, 0.2);
    }
    // Ausmisten: was im Wasser ist oder weggeschossen wurde, ist weg.
    for (const g of this.gegner.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const raus = g.y > W.k(BODEN_ZEILE) + 30 || g.x < -60 || g.x > W.k(LEVEL_BREITE) + 60;
      if (raus) g.destroy();
      else if (g.getData("weg") && g.y > W.k(BODEN_ZEILE)) g.destroy();
      else (g.body as Phaser.Physics.Arcade.Body).angularVelocity = 0;
    }

    // --- Schuss
    if (this.seitSchuss !== null) {
      const vorher = this.seitSchuss;
      this.seitSchuss += dt;
      if (vorher < W.SCHUSS_TRIFFT_AB && this.seitSchuss >= W.SCHUSS_TRIFFT_AB) this.tritt();
      if (this.seitSchuss >= W.SCHUSS_DAUER) this.seitSchuss = null;
    } else if (this.gedrueckt("schiessen") && amBoden) {
      this.seitSchuss = 0;
    }

    // --- Das Tor. Die Schranke faellt, sobald genug Baelle da sind.
    const offen = stadionOffen(this.gesammelt, W.BAELLE_NOETIG);
    const sb = this.torSchranke.body as Phaser.Physics.Arcade.StaticBody;
    if (sb.enable === offen) sb.enable = !offen;
    this.tor.setAlpha(offen ? 1 : 0.82);
    if (offen && !this.geschafft && this.wolf.x > W.k(STADION.x) + 160) {
      this.geschafft = true;
      this.ausText.setText("Geschafft!").setVisible(true);
    }

    // --- Darstellung: die Entscheidung faellt in der frameworkfreien Logik
    const lage: Lage = {
      amBoden, tempo: vx, steigen: koerper.velocity.y,
      seitAbsprung: this.seitAbsprung, seitAufsetzen: this.seitAufsetzen, hockt,
    };
    const soll = this.seitSchuss !== null ? "schuss" : animationFuer(lage);
    if (this.wolf.anims.currentAnim?.key !== soll) this.wolf.anims.play(soll, true);
    this.blick = blickFuer(vx, this.blick);
    this.wolf.setFlipX(this.blick === -1);

    this.anzeige.setText(
      `${soll.padEnd(9)} vx ${vx.toFixed(0).padStart(4)}  vy ${koerper.velocity.y.toFixed(0).padStart(5)}` +
      `  ${amBoden ? "Boden" : "Luft "}  Bruecke ${traegt ? "zu " : "auf"}` +
      `  Stuerze ${this.stuerze}` +
      `\nBaelle ${this.gesammelt}/${W.BAELLE_NOETIG}  ·  ${torText(this.gesammelt, W.BAELLE_NOETIG)}` +
      `  ·  Pokale ${this.erbeutet.map(a => a[0]!.toUpperCase()).join("") || "-"}` +
      ` = ${pokalPunkte(this.erbeutet)} Punkte` +
      `\nPfeile oder WASD  ·  Leertaste springt  ·  unten hockt  ·  X schiesst` +
      `  ·  Wasser ist aus`);
  }
}
