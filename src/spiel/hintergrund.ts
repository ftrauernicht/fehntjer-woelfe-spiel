/**
 * DIE LANDSCHAFT HINTER DEM LEVEL (ADR 0038).
 *
 * Himmel, Wolken und drei Ebenen, die langsamer laufen als das Spielfeld.
 * Gemalt wird in kunst/hintergrund.mjs; hier wird nur aufgestellt.
 *
 * REINE ZIERDE. Nichts hier hat einen Koerper, zieht eine Zufallszahl oder
 * schreibt ein Feld der Szene. Wolken und Fluegel folgen der Spieluhr, sie
 * merken sich nichts: Ein geladener Spielstand zeigt darum dasselbe Bild.
 */
import type Phaser from "phaser";
import * as W from "../logik/werte.js";
import { einstellen, einstellungen } from "./einstellungen.js";

type Ebene = "fern" | "mittel" | "nah";
interface Teil { b: number; h: number; anker: [number, number]; dreht?: { teil: string; x: number; y: number; tempo: number } }
interface Info {
  streifen: { breite: number; oben: number; horizont: Record<Ebene, number> };
  teile: Record<string, Teil>;
  kulissen: Record<string, Array<{ teil: string; ebene: Ebene; wo: number[]; mass?: number[] }>>;
}

/**
 * Wie schnell eine Ebene mitlaeuft, waagerecht und senkrecht. Senkrecht
 * weniger: Auf dem Dach soll man die Landschaft unter sich noch sehen.
 */
const TEMPO: Record<Ebene | "wolken", readonly [x: number, y: number]> =
  { wolken: [0.05, 0.03], fern: [0.15, 0.08], mittel: [0.3, 0.14], nah: [0.5, 0.2] };
/** Weit hinter allem, was im Spiel liegt (die Hoefe stehen bei -3). */
const TIEFE: Record<Ebene | "himmel" | "wolken", number> = { himmel: -50, wolken: -49, fern: -40, mittel: -30, nah: -20 };
const EBENEN = ["fern", "mittel", "nah"] as const;
/** Wolken: x und y im Bild, Groesse, wie schnell sie ziehen (px/s). */
const WOLKEN = [[190, 150, 1.1, 5], [640, 92, 0.75, 3.5], [1040, 196, 1.2, 5.5], [420, 268, 0.5, 2.5], [1330, 286, 0.46, 2.2]] as const;
/** An der Kueste weht es: Dort ziehen die Wolken schneller. */
const WIND: Record<string, number> = { greetsiel: 4, timmel: 3 };
/** So weit ziehen sie, bevor sie links wieder hereinkommen. */
const WOLKEN_WEG = W.BILD.breiteMax + 320;

/** Welche Einzelbilder eine Kulisse braucht; die Doerfer teilen sich eines. */
const EIGENE: Record<string, string[]> = {
  leer: ["stadtkirche", "rathaus", "hafen", "leer-licht"],
  greetsiel: ["muehle-gruen", "muehle-rot", "fluegel", "schiefturm"],
  fehn: ["muehle", "fluegel", "kirche", "mast", "bruecke"],
  timmel: ["gittermast"],
  fehnwinter: ["muehle", "fluegel", "kirche", "bruecke"],
  strackholt: ["barbarakirche"],
  eversmeer: [],
};
/** Ein eigener Himmel, wo die Kulisse eine andere Jahreszeit hat. Sonst der blaue. */
const HIMMEL: Record<string, string> = { fehnwinter: "himmel-winter" };

/** Gemerkt wird in den Einstellungen (spiel/einstellungen.ts), nicht hier. */
const gemerkt = (): boolean => einstellungen().landschaft;

export function hintergrundLaden(szene: Phaser.Scene, kulisse: string): void {
  szene.load.json("hintergrund-info", "hintergrund.json");
  const eigene = EIGENE[kulisse] ?? EIGENE.fehn!;
  for (const n of [HIMMEL[kulisse] ?? "himmel", "wolke", "windrad", "rotor", ...eigene, ...EBENEN.map((e) => `${kulisse}-${e}`)]) szene.load.image(`hintergrund-${n}`, `hintergrund-${n}.png`);
}

export class Hintergrund {
  private alles: Phaser.GameObjects.Image[] = [];
  private wolken: Array<{ bild: Phaser.GameObjects.Image; x: number; tempo: number }> = [];
  private kamera: Phaser.Cameras.Scene2D.Camera;
  /** Erleuchtete Fenster, nur fuer die Nacht. */
  private fenster: Phaser.GameObjects.Image[] = [];
  private drehend: Array<{ bild: Phaser.GameObjects.Image; tempo: number; ab: number }> = [];

  constructor(szene: Phaser.Scene, kulisse: string, levelBreite: number) {
    this.kamera = szene.cameras.main;
    const info = szene.cache.json.get("hintergrund-info") as Info;
    const bild = (name: string, x: number, y: number, ebene: Ebene | "wolken" | "himmel", vor = 0) => {
      const [fx, fy] = ebene === "himmel" ? [0, 0] : TEMPO[ebene];
      const b = szene.add.image(x, y, `hintergrund-${name}`).setScrollFactor(fx, fy).setDepth(TIEFE[ebene] + vor);
      this.alles.push(b);
      return b;
    };
    // So breit wie das breiteste Bild (Handy quer); was ueber den Rand ragt, sieht keiner.
    bild(HIMMEL[kulisse] ?? "himmel", 0, 0, "himmel").setOrigin(0, 0).setDisplaySize(W.BILD.breiteMax, W.BILD.hoehe);
    for (const [x, y, mass, tempo] of WOLKEN)
      this.wolken.push({ bild: bild("wolke", x, y, "wolken").setScale(mass), x, tempo: tempo * (WIND[kulisse] ?? 1) });

    const { breite, oben, horizont } = info.streifen;
    for (const ebene of EBENEN) {
      // So viel von der Ebene bekommt man zu sehen, wenn man durchs Level laeuft.
      const weg = Math.max(0, levelBreite - W.BILD.breite) * TEMPO[ebene][0] + W.BILD.breite;
      // Die Wahrzeichen stehen nach `weg` wie immer. Die Streifen reichen nach beiden Seiten
      // weiter: rechts fuer ein breiteres Bild, links fuer Menue und Auswahl, deren Kamera auf
      // einem breiten Bild mittig und damit links vor der Null steht (siehe buehne.ts).
      for (let x = -breite; x < weg + W.BILD.breiteMax - W.BILD.breite; x += breite) {
        bild(`${kulisse}-${ebene}`, x, oben, ebene).setOrigin(0, 0);
        if (kulisse === "leer" && ebene === "mittel")
          this.fenster.push(szene.add.image(x, oben, "hintergrund-leer-licht").setOrigin(0, 0).setScrollFactor(...TEMPO.mittel).setDepth(TIEFE.mittel + 0.5).setVisible(false));
      }
      for (const s of info.kulissen[kulisse] ?? []) if (s.ebene === ebene)
        for (const [i, wo] of s.wo.entries()) {
          const t = info.teile[s.teil]!, mass = s.mass?.[i] ?? 1, x = wo * weg;
          // Hinter den Streifen seiner Ebene: Der deckt den Fuss zu. Nur die
          // Bruecke steht davor, sie fuehrt ueber den Kanal im Streifen.
          const vor = ebene === "nah" ? 1 : -2, y = ebene === "nah" ? 611 : horizont[ebene] + 8;
          bild(s.teil, x, y, ebene, vor).setOrigin(...t.anker).setScale(mass);
          if (t.dreht) this.drehend.push({ tempo: t.dreht.tempo / mass, ab: i * 1.7,
            bild: bild(t.dreht.teil, x + t.dreht.x * mass, y + t.dreht.y * mass, ebene, vor + 1).setScale(mass) });
        }
    }
    this.zeigen(gemerkt());
    this.stellen(0);
  }

  /** Wolken und Fluegel dorthin, wo sie zur Zeit `uhr` (Sekunden) stehen. */
  stellen(uhr: number): void {
    // Der Kreislauf der Wolken liegt um den BILDSCHIRM, nicht um den Levelanfang: Sonst lag die
    // Stelle, an der eine Wolke von rechts nach links umspringt, weiter hinten im Level mitten im
    // Bild (Rueckmeldung 23.12.2026: "die Wolke springt zurueck").
    const schub = this.kamera.scrollX * TEMPO.wolken[0];
    for (const w of this.wolken) w.bild.x = ((w.x + uhr * w.tempo - schub + 160) % WOLKEN_WEG + WOLKEN_WEG) % WOLKEN_WEG - 160 + schub;
    for (const d of this.drehend) d.bild.rotation = d.ab + uhr * d.tempo;
  }

  /** An und aus, gemerkt ueber den Neustart hinweg. Ohne Angabe: umschalten. */
  umschalten(an = !gemerkt()): void {
    einstellen({ landschaft: an });
    this.zeigen(an);
  }
  get sichtbar(): boolean { return this.alles[0]!.visible; }
  /** Alles, was sich bewegt: Wolken und Fluegel (der Fanshop backt den Rest, hintergrund-backen.ts). */
  get bewegt(): { wolken: Phaser.GameObjects.Image[]; fluegel: Phaser.GameObjects.Image[] } {
    return { wolken: this.wolken.map((w) => w.bild), fluegel: this.drehend.map((d) => d.bild) };
  }
  /** Tageslicht: alles ausser dem Himmel selbst. */
  faerben(farbe: number, nacht: number): void {
    for (const b of this.alles.slice(1)) b.setTint(farbe);
    for (const b of this.fenster) b.setAlpha(nacht).setVisible(this.sichtbar && nacht > 0);
  }
  private zeigen(an: boolean): void { for (const b of this.alles) b.setVisible(an); }
}
