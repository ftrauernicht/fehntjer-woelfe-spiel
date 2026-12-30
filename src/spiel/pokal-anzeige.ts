/**
 * DIE POKALANZEIGE OBEN LINKS - und die Punkte am Levelende (ADR 0067).
 *
 * Bis Dezember 2026 fuellte sich ein grauer Pokal golden von unten, links
 * daneben standen drei kurze Striche fuer Bronze, Silber und Gold, darueber
 * ein weisser Punkt fuer Platin. Testspieler verstanden weder Striche noch
 * Punkt. Statt einer Beschriftung sagt es jetzt das Bild selbst:
 *
 *   - An jeder Marke haengt eine Medaille, zuerst grau und hohl. Erreicht
 *     der Pokal die Marke, leuchtet sie auf und huepft.
 *   - Der Pokal fuellt sich in seinem Metall: bronzefarben, ab Silber
 *     silbern, ab Gold golden (logik/metallfarbe.ts).
 *   - Beim Erreichen steht kurz gross "Bronze!", "Silber!" oder "Gold!" im
 *     Bild. Einen Ton gibt es nicht: Das Spiel hat keine Tonausgabe.
 *   - Platin funkelt am Pokal, solange kein Ball verloren ist. Beim ersten
 *     verlorenen Ball fallen die Funken grau herunter und gehen aus, und
 *     neben dem Pokal steht kurz "Platin weg!" mit der Platin-Medaille. Das
 *     Erloeschen allein bemerkte ein Kind nicht (Testrunde 2).
 *
 * NUR ANZEIGE. Alles hier liest den Stand (gefuellt, platinMoeglich) und
 * die Spieluhr und schreibt nichts zurueck. Bewegt wird nach der Spieluhr,
 * nicht mit Phaser-Tweens: Die laufen nach Wanduhr, und die Bestweg-
 * Pruefung warnt bei jedem laufenden Tween (spiel/bot-folge.ts). Steht die
 * Uhr, steht auch die Anzeige.
 */
import Phaser from "phaser";
import type { Grenzen } from "../logik/level.js";
import { fuellstand, metall, type Pokalart } from "../logik/fortschritt.js";
import { metallFaerben } from "../logik/metallfarbe.js";
import { MEDAILLE, MEDAILLE_TEXT, medaille, medailleMalen, punkteBild, sternPunkte, type PunkteBild } from "./punkte-bild.js";

const ARTEN: readonly Pokalart[] = ["bronze", "silber", "gold"];
const WORT: Readonly<Record<Pokalart, string>> = { bronze: "Bronze!", silber: "Silber!", gold: "Gold!" };
const TIEFE = 102;

/** Wie lange was dauert, in Sekunden Spieluhr. */
const HUEPFEN = 0.7, TAFEL = 1.6, ERLOESCHEN = 1.4, PLATIN_WEG = 2.6;
/** Hoehe der Tafel "Gold!" im Bild: ueber dem Kasten mit dem Auftrag, der bei 150 beginnt. */
const TAFEL_Y = 98;
/** Halbmesser der kleinen Medaillen an den Marken. */
const R = 11;
/** Wo am Pokal es funkelt: Anteile von Breite und Hoehe der Zeichnung, dazu ein Versatz im Takt. */
const FUNKEN: readonly (readonly [number, number, number])[] = [[0.3, 0.3, 0], [0.74, 0.2, 0.27], [0.56, 0.52, 0.52], [0.18, 0.1, 0.77]];
const FUNKEN_TAKT = 1.3;

/** Der goldene Pokal mit Bronze oder Silber statt Gold, einmal je Spiel gerechnet. */
function metallTextur(szene: Phaser.Scene, art: Pokalart): { textur: string; bild?: string } {
  if (art === "gold") return { textur: "kulisse", bild: "pokal-gold" };
  const key = `pokal-anzeige-${art}`;
  if (!szene.textures.exists(key)) {
    const f = szene.textures.getFrame("kulisse", "pokal-gold");
    const c = document.createElement("canvas");
    c.width = f.cutWidth; c.height = f.cutHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(f.source.image as CanvasImageSource, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    metallFaerben(d.data, art);
    ctx.putImageData(d, 0, 0);
    szene.textures.addCanvas(key, c);
  }
  return { textur: key };
}

/**
 * Die Farbe der Fuellung bei `gefuellt` - fuer die Tropfen, die bei einem Treffer
 * herausfallen (spiel/schiri.ts): aus einem silbernen Pokal fallen silberne.
 */
export function fuellFarbe(gefuellt: number, g: Grenzen): { flaeche: number; rand: number } {
  const m = metall(gefuellt, g);
  return MEDAILLE[m === "gold" ? "gold" : m === "silber" ? "silber" : "bronze"];
}

/** Sanft hinein, kurz drueber hinaus, zurueck (wie Back.Out). */
const zurueckschwingen = (p: number): number => { const s = 1.9; return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };

export class PokalAnzeige {
  /** Die Hoehe der Zeichnung im Atlas (Bildpunkte, nicht Spielpunkte) - setCrop rechnet darin. */
  readonly hoehe: number;
  /** Unterkante des Pokals; darunter legt die Szene Karten und Liste. */
  readonly unten: number;
  /** Der ganze Pokal in Grau, ungeschnitten: Daraus fallen verlorene Punkte (spiel/schiri.ts). */
  readonly umriss: Phaser.GameObjects.Image;
  private readonly voll: Phaser.GameObjects.Image;
  private readonly medaillen: { g: Phaser.GameObjects.Graphics; x: number; y: number; an: boolean; seit: number | null }[] = [];
  private readonly funken: Phaser.GameObjects.Graphics;
  private readonly tafel: Phaser.GameObjects.Container;
  private readonly tafelMedaille: Phaser.GameObjects.Graphics;
  private readonly tafelWort: Phaser.GameObjects.Text;
  private tafelSeit: number | null = null;
  private fuellArt: Pokalart | null = null;
  private platin: boolean | null = null;
  private erloschenSeit: number | null = null;
  /** "Platin weg!" neben dem Pokal, und seit wann es dort steht. */
  private readonly wegZeichen: Phaser.GameObjects.Container;
  private wegSeit: number | null = null;
  private readonly links: number;
  private readonly breite: number;
  private readonly oben: number;

  /** `rand`: Abstand oben und links. `masz`: wie gross der Pokal gezeichnet wird. */
  constructor(private readonly szene: Phaser.Scene, rand: number, masz: number) {
    const f = szene.textures.getFrame("kulisse", "pokal-gold");
    // Die Medaillen stehen links in einer Spalte, der Pokal rechts daneben.
    this.links = rand + 2.1 * R + 4;
    const bh = f.realHeight * masz;
    // Das Band der obersten Medaille (Gold, an der Oberkante) ist das hoechste Stueck.
    this.unten = rand + 2.4 * R + bh;
    this.oben = this.unten - bh;
    this.breite = f.realWidth * masz;
    // Der graue Pokal aendert sich nie. Er bleibt als Feld, weil aus seinem Umriss die
    // verlorenen Punkte fallen (spiel/schiri.ts, punkteWeg).
    this.umriss = szene.add.image(this.links, this.unten, "kulisse", "pokal-gold")
      .setOrigin(0, 1).setScale(masz).setScrollFactor(0).setDepth(100)
      .setTint(0x2b2f36).setAlpha(0.45);
    for (const a of ["bronze", "silber"] as const) metallTextur(szene, a);
    const b = metallTextur(szene, "bronze");
    this.voll = szene.add.image(this.links, this.unten, b.textur, b.bild)
      .setOrigin(0, 1).setScale(masz).setScrollFactor(0).setDepth(101).setVisible(false);
    this.hoehe = this.voll.height;
    // Die Marken sitzen auf den Dritteln der Zeichnung, nicht auf den Zahlen - genauso rechnet fuellstand().
    for (const [i] of ARTEN.entries()) {
      const x = rand + 1.05 * R, y = this.unten - bh * (i + 1) / 3;
      this.medaillen.push({ g: medaille(szene, x, y, R, null).setScrollFactor(0).setDepth(TIEFE), x, y, an: false, seit: null });
    }
    this.funken = szene.add.graphics().setScrollFactor(0).setDepth(TIEFE + 1);
    // Rechts neben dem Pokal, auf halber Hoehe: dort ist Himmel, und das Auge ist gerade beim Pokal.
    const wegText = szene.add.text(2 * R + 6, 0, "Platin weg!", {
      fontFamily: "system-ui, sans-serif", fontSize: "22px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 5,
    }).setOrigin(0, 0.5);
    this.wegZeichen = szene.add.container(this.links + this.breite + 8 + R, this.oben + (this.unten - this.oben) * 0.45,
      [medaille(szene, 0, 0, R, "platin"), wegText]).setScrollFactor(0).setDepth(TIEFE + 1).setVisible(false);

    // Die grosse Tafel "Gold!": Medaille und Wort, mittig im oberen Drittel.
    this.tafelMedaille = szene.add.graphics();
    this.tafelWort = szene.add.text(34, 0, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "64px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 10,
    }).setOrigin(0, 0.5);
    this.tafel = szene.add.container(szene.scale.width / 2, TAFEL_Y, [this.tafelMedaille, this.tafelWort])
      .setScrollFactor(0).setDepth(105).setVisible(false);
    const mittig = (): void => { this.tafel.setX(szene.scale.width / 2); };
    szene.scale.on("resize", mittig);
    szene.events.once("shutdown", () => szene.scale.off("resize", mittig));
  }

  /** Jedes Bild: Fuellung, Medaillen, Tafel und Funken aus dem Stand. */
  stellen(uhr: number, gefuellt: number, g: Grenzen, platinMoeglich: boolean): void {
    // --- Die Fuellung, von unten, im Metall, das gerade drinsteht.
    const v = fuellstand(gefuellt, g);
    const h = Math.max(1, Math.round(this.hoehe * v));
    const m = metall(gefuellt, g);
    const art = m === "gold" ? "gold" : m === "silber" ? "silber" : "bronze";
    if (art !== this.fuellArt) {
      const t = metallTextur(this.szene, art);
      this.voll.setTexture(t.textur, t.bild);
      this.fuellArt = art;
    }
    this.voll.setCrop(0, this.hoehe - h, this.voll.width, h);
    this.voll.setVisible(v > 0.01);

    // --- Die Medaillen. Beim allerersten Bild ohne Huepfen: Da kommt nichts hinzu, es steht schon.
    const erstes = this.platin === null;
    let neu: Pokalart | null = null;
    for (const [i, a] of ARTEN.entries()) {
      const md = this.medaillen[i]!, an = gefuellt >= g[a];
      if (an !== md.an) {
        md.an = an;
        md.g.clear();
        medailleMalen(md.g, an ? a : null, R);
        md.seit = an && !erstes ? uhr : null;
        if (an && !erstes) neu = a;
      }
      const p = md.seit === null ? 1 : (uhr - md.seit) / HUEPFEN;
      if (p >= 1) { if (md.seit !== null) { md.seit = null; md.g.setScale(1).setPosition(md.x, md.y); } continue; }
      // Gross werden und zurueckfedern, dazu ein Hopser nach oben.
      md.g.setScale(1 + 0.9 * Math.sin(Math.PI * Math.min(1, p * 1.6)) * (1 - p))
        .setPosition(md.x, md.y - 9 * Math.abs(Math.sin(p * Math.PI * 2)) * (1 - p));
    }
    if (neu) { this.tafelSeit = uhr; this.tafelZeigen(neu); }
    this.tafelStellen(uhr);

    // --- Platin funkelt, oder geht gerade aus.
    if (this.platin === true && !platinMoeglich) this.erloschenSeit = this.wegSeit = uhr;
    if (platinMoeglich) this.erloschenSeit = this.wegSeit = null;
    this.platin = platinMoeglich;
    this.funkenZeichnen(uhr, platinMoeglich);
    this.wegStellen(uhr);
  }

  /**
   * "Platin weg!": springt auf, wackelt kurz wie ein Kopfschuetteln, steht und
   * verblasst. Geht die Uhr zurueck (ein geladener Stand), ist es vorbei.
   */
  private wegStellen(uhr: number): void {
    const t = this.wegSeit === null ? -1 : uhr - this.wegSeit;
    if (t < 0 || t >= PLATIN_WEG) { this.wegSeit = null; this.wegZeichen.setVisible(false); return; }
    const auf = zurueckschwingen(Math.min(1, t / 0.3)), weg = Math.max(0, (t - (PLATIN_WEG - 0.5)) / 0.5);
    const wackeln = t < 0.9 ? Math.sin(t * Math.PI * 8) * 0.12 * (1 - t / 0.9) : 0;
    this.wegZeichen.setVisible(true).setScale(0.4 + 0.6 * auf).setRotation(wackeln).setAlpha(1 - weg);
  }

  /** Am Levelende geht die Tafel sofort weg: Dort steht der Zaehler der Punkte (PunkteFlug). */
  tafelWeg(): void { this.tafelSeit = null; this.tafel.setVisible(false); }

  private tafelZeigen(a: Pokalart): void {
    this.tafelMedaille.clear();
    medailleMalen(this.tafelMedaille, a, 24, 0, 18);
    this.tafelWort.setText(WORT[a]).setColor(MEDAILLE_TEXT[a]);
    // Medaille und Wort zusammen mittig.
    const breite = 2.1 * 24 + 12 + this.tafelWort.width;
    this.tafelMedaille.setX(-breite / 2 + 1.05 * 24);
    this.tafelWort.setX(-breite / 2 + 2.1 * 24 + 12);
  }

  private tafelStellen(uhr: number): void {
    if (this.tafelSeit === null) return;
    const t = uhr - this.tafelSeit;
    if (t >= TAFEL) { this.tafelSeit = null; this.tafel.setVisible(false); return; }
    const auf = Math.min(1, t / 0.3), weg = Math.max(0, (t - (TAFEL - 0.4)) / 0.4);
    this.tafel.setVisible(true).setScale(0.3 + 0.7 * zurueckschwingen(auf)).setAlpha(1 - weg).setY(TAFEL_Y - 18 * weg);
  }

  private funkenZeichnen(uhr: number, an: boolean): void {
    const g = this.funken;
    g.clear();
    // Funken: vierzackige Sterne, die nacheinander aufblitzen.
    if (an) {
      for (const [fx, fy, versatz] of FUNKEN) {
        const s = Math.sin(2 * Math.PI * (uhr / FUNKEN_TAKT + versatz));
        if (s <= 0) continue;
        const gr = 11 * s * s, x = this.links + fx * this.breite, y = this.oben + fy * (this.unten - this.oben);
        g.fillStyle(0xffffff, 0.3).fillCircle(x, y, gr * 0.55);
        g.fillStyle(0xffffff, 1).fillPoints(sternPunkte(x, y, gr, gr * 0.25, 4, 0), true);
        g.fillStyle(0xd8ecff, 1).fillCircle(x, y, gr * 0.18);
      }
      return;
    }
    // Erloeschen: Alle Funken stehen noch einmal da, werden grau, fallen und schrumpfen.
    if (this.erloschenSeit === null) return;
    const p = (uhr - this.erloschenSeit) / ERLOESCHEN;
    if (p >= 1) { this.erloschenSeit = null; return; }
    const farbe = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0xffffff), Phaser.Display.Color.ValueToColor(0x2b2f36), 1, Math.min(1, p * 2));
    const grau = Phaser.Display.Color.GetColor(farbe.r, farbe.g, farbe.b);
    for (const [fx, fy] of FUNKEN) {
      // Zuerst blitzen sie noch einmal gross auf, dann werden sie grau und fallen.
      const gr = 11 * (1 - p * p) * (p < 0.12 ? 1.35 : 1), x = this.links + fx * this.breite;
      const y = this.oben + fy * (this.unten - this.oben) + 28 * p * p;
      g.fillStyle(grau, 1 - p * p * p).fillPoints(sternPunkte(x, y, gr, gr * 0.3, 4, 0), true);
    }
  }
}

/**
 * DIE PUNKTE AM LEVELENDE: "+20" mit dem Punkte-Bild steigt beim Wolf auf,
 * fliegt in den Zaehler oben in der Mitte, und der zaehlt hoch.
 *
 * Allein und zu zweit (ADR 0078), nicht nach einem Lauf des Bots. Ebenfalls
 * nur Anzeige, nach der Spieluhr.
 *
 * Hat zu zweit am selben Geraet auch Spieler 2 ein Profil (ADR 0083), gibt es
 * zwei davon: Jeder Zaehler steht etwas zur Seite und traegt den Rand in der
 * Farbe des Schilds ueber seinem Wolf (rot Spieler 1, schwarz Spieler 2).
 */
export class PunkteFlug {
  private seit: number | null = null;
  private vorher = 0;
  private dazu = 0;
  private von = { x: 0, y: 0 };
  private gezeigt = -1;
  /** Wie weit der Zaehler tiefer steht als sonst - online steht oben die Zeile mit dem Partner (spiel/fern-anzeige.ts). */
  private tiefer = 0;
  /** Zu zweit mit zwei Profilen: so weit neben der Mitte steht der Zaehler. */
  private seitlich = 0;
  private zaehler: { rahmen: Phaser.GameObjects.Rectangle; bild: PunkteBild; schild: Phaser.GameObjects.Text | null } | null = null;
  private flug: PunkteBild | null = null;

  constructor(private readonly szene: Phaser.Scene) {}

  /**
   * Los geht's: `vorher` stand auf dem Konto, `dazu` kommt hinzu; `von` ist die Stelle im Bild, wo es aufsteigt.
   * `tiefer`: so viel tiefer als sonst steht der Zaehler. `neben`: zu zweit mit zwei Profilen
   * die Verschiebung zur Seite und die Farbe des Rands.
   */
  starten(uhr: number, vorher: number, dazu: number, von: { x: number; y: number }, tiefer = 0,
          neben?: { x: number; rand: number; name: string }): void {
    if (dazu <= 0) return;
    const s = this.szene;
    this.tiefer = tiefer; this.seitlich = neben?.x ?? 0;
    this.seit = uhr; this.vorher = vorher; this.dazu = dazu; this.gezeigt = vorher;
    // Im Bild halten: Steht der Wolf am Rand oder hinkt die Kamera nach, steigt es trotzdem sichtbar auf.
    this.von = { x: Phaser.Math.Clamp(von.x, 90, s.scale.width - 90), y: Phaser.Math.Clamp(von.y, 200, s.scale.height - 60) };
    const rahmen = s.add.rectangle(0, 0, 200, 64, 0xffffff).setRounded(32).setStrokeStyle(neben ? 6 : 3, neben?.rand ?? 0x18181b)
      .setScrollFactor(0).setDepth(106);
    const bild = punkteBild(s, 0, 0, vorher, { hoehe: 44 });
    bild.ding.setScrollFactor(0).setDepth(107);
    // Darunter, wem er gehoert: dasselbe Schild wie ueber dem Wolf.
    const schild = neben ? s.add.text(0, 0, neben.name, {
      fontFamily: "system-ui, sans-serif", fontSize: "15px", fontStyle: "bold", color: "#ffffff",
      backgroundColor: `#${neben.rand.toString(16).padStart(6, "0")}`, padding: { x: 7, y: 3 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(107) : null;
    this.zaehler = { rahmen, bild, schild };
    this.flug = punkteBild(s, this.von.x, this.von.y, `+${dazu}`, { hoehe: 52, farbe: "#ffffff", rand: "#18181b" });
    this.flug.ding.setScrollFactor(0).setDepth(108);
    this.stellen(uhr);
  }

  /**
   * Der Bonus aus dem Quiz (ADR 0087): Der Zaehler zaehlt ihn mit, und darunter
   * steht "+N Bonus" - so sieht das Kind, was die Fragen gebracht haben.
   */
  bonus(punkte: number): void {
    if (punkte <= 0 || !this.zaehler) return;
    const s = this.szene;
    this.dazu += punkte;
    const z = this.ziel();
    const schild = s.add.text(z.x, z.y + 50, `+${punkte} Bonus`, {
      fontFamily: "system-ui, sans-serif", fontSize: "24px", fontStyle: "bold", color: "#18181b",
      backgroundColor: "#f2c230", padding: { x: 12, y: 4 },
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(107).setName("bonus-schild");
    s.tweens.add({ targets: [this.zaehler.rahmen, this.zaehler.bild.ding], scale: { from: 1.25, to: 1 }, duration: 380, ease: "Back.Out" });
    s.tweens.add({ targets: schild, alpha: { from: 0, to: 1 }, y: { from: z.y + 70, to: z.y + 50 }, duration: 300 });
  }

  /** Wo der Zaehler steht: oben in der Mitte, ueber der Tafel "Geschafft". */
  private ziel(): { x: number; y: number } { return { x: this.szene.scale.width / 2 + this.seitlich, y: 64 + this.tiefer }; }

  stellen(uhr: number): void {
    if (this.seit === null || !this.zaehler || !this.flug) return;
    const t = uhr - this.seit, z = this.ziel(), { rahmen, bild, schild } = this.zaehler;
    // 0 bis 0,3 s: der Zaehler springt auf.
    const auf = zurueckschwingen(Math.min(1, t / 0.3));
    // 1,3 s: "+20" ist angekommen, der Zaehler federt einmal.
    const stoss = t >= 1.3 && t < 1.6 ? Math.sin(Math.PI * (t - 1.3) / 0.3) * 0.18 : 0;
    rahmen.setPosition(z.x, z.y).setScale(auf + stoss);
    bild.ding.setPosition(z.x, z.y).setScale(auf + stoss);
    schild?.setPosition(z.x, z.y + 38).setScale(auf);
    // Hochzaehlen von 1,3 bis 2,1 s. Nur neu schreiben, wenn sich die Zahl aendert.
    const n = this.vorher + Math.round(this.dazu * Math.min(1, Math.max(0, (t - 1.3) / 0.8)));
    if (n !== this.gezeigt) { this.gezeigt = n; bild.zahl.setText(String(n)); bild.neuMitte(); }
    rahmen.setSize(Math.max(160, bild.zahl.width + 96), 64);
    // Der Flug: aufsteigen (0,1-0,6 s), dann im Bogen hinein (0,6-1,3 s).
    const f = this.flug.ding;
    if (t >= 1.3) { f.setVisible(false); return; }
    const hoch = { x: this.von.x, y: this.von.y - 70 };
    if (t < 0.6) {
      const p = Math.max(0, (t - 0.1) / 0.5);
      f.setVisible(t >= 0.1).setPosition(hoch.x, this.von.y - 70 * zurueckschwingen(p)).setScale(0.5 + 0.5 * zurueckschwingen(p));
    } else {
      const p = (t - 0.6) / 0.7, e = p * p * (3 - 2 * p);
      // Ein Bogen ueber eine Stuetzstelle oberhalb der Mitte der Strecke.
      const sx = (hoch.x + z.x) / 2, sy = Math.min(hoch.y, z.y) - 60;
      const x = (1 - e) ** 2 * hoch.x + 2 * (1 - e) * e * sx + e * e * z.x;
      const y = (1 - e) ** 2 * hoch.y + 2 * (1 - e) * e * sy + e * e * z.y;
      f.setPosition(x, y).setScale(1 - 0.45 * e);
    }
  }
}
