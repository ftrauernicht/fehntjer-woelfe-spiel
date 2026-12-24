/**
 * DIE KOOP-STELLEN IM BILD - stellt auf, was logik/koop-stellen.ts rechnet (ADR 0053).
 *
 * Aufgebaut wie spiel/markt.ts: anlegen, `schritt`, `stand`. Was offen ist und
 * was zaehlt, entscheidet die Logik; hier werden Lagen gesetzt, Koerper ein-
 * und ausgeschaltet und Schilder gemalt.
 *
 * Jede Stelle kuendigt sich an: Drei Kacheln vorher steht ein Schild mit einem
 * Bild aus zwei echten Woelfen (kein Text noetig) und einem Wort darunter.
 * Das Schleusentor zeigt mit zwei Lampen, welche Platte schon besetzt ist.
 *
 * Nur in Koop-Leveln angelegt (szene-probe.ts, koopAnlegen). Allein gibt es
 * diese Klasse nicht, und kein Einzellevel rechnet eine Zeile davon.
 */
import Phaser from "phaser";
import * as K from "../logik/koop-stellen.js";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";

type Kasten = Phaser.GameObjects.Rectangle;
type Grafik = Phaser.GameObjects.Graphics;

/** Was die Szene je Schritt und Wolf hereingibt. */
export interface KoopLage {
  nr: number; lebt: boolean; amBoden: boolean; hockt: boolean;
  koerper: Phaser.Physics.Arcade.Body;
}

const TIEFE = { hinten: -1.6, blatt: -0.8, vorn: 3.5, schild: -1.2, text: 7 };
const KLINKER = 0x9b3b2a, FUGE = 0xd9c9b0, HOLZ = 0x7a5232, HOLZ_DUNKEL = 0x4e3420, SCHWARZ = 0x18181b;
const LAMPE_AUS = 0x5b616a, LAMPE_AN = 0x3fbf4a, PASS_GELB = 0xffcc33;

interface Sperre {
  /** Der Koerper, der den Weg versperrt (in `tragend`). */
  koerper: Kasten;
  /** Was sich bewegt: das Torblatt senkt sich in den Boden, die Tuer der Pforte rollt sich nach oben auf. */
  blatt: Grafik; hub: number; art: "senkt" | "rollt"; y0: number;
  lampen: Phaser.GameObjects.Arc[];
}
interface Ball { bild: Phaser.Physics.Arcade.Image; ring: Grafik; netz: Kasten; spot: { x: number; y: number } }

export class KoopStellen {
  stand: K.KoopStand;
  readonly baelle: Ball[] = [];
  private sperren: Sperre[] = [];
  private hinweis: Phaser.GameObjects.Text;
  private hinweisBis = 0;

  constructor(private szene: Phaser.Scene, private level: Level, teile: Teile, masz: number,
              tragend: Phaser.Physics.Arcade.StaticGroup, woelfe: number, private farben: readonly number[]) {
    this.stand = K.koopStart(level, woelfe);
    const boden = W.k(level.BODEN_ZEILE);
    const fest = (x: number, y: number, b: number, h: number): Kasten => {
      const r = szene.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      return r;
    };
    const g = (tiefe: number) => szene.add.graphics().setDepth(tiefe);

    // --- Raeuberleiter: eine Klinkermauer, unten die Pforte, hinten der Riegel.
    for (const e of level.LEITERN ?? []) {
      const x = W.k(e.x), b = W.k(e.breite), oben = boden - W.k(e.hoch), pforte = boden - W.k(K.PFORTE_HOCH);
      this.schild(e.x - 3.5, "raeuberleiter");
      g(TIEFE.hinten).fillStyle(0x2a2124).fillRect(x + 6, pforte, b - 12, boden - pforte);
      const tuer = g(TIEFE.hinten + 0.1);
      planken(tuer, 0, 0, b - 12, boden - pforte);
      tuer.setPosition(x + 6, pforte);
      // Die Mauer ueber der Pforte deckt die Tuer zu, wenn sie hochgeht.
      klinker(g(TIEFE.hinten + 0.2), x, oben, b, pforte - oben);
      klinker(g(TIEFE.hinten + 0.2), x, pforte, 6, boden - pforte);
      klinker(g(TIEFE.hinten + 0.2), x + b - 6, pforte, 6, boden - pforte);
      // Der Riegel hinten: ein Hebel, den man von drinnen sieht.
      g(TIEFE.hinten + 0.3).fillStyle(SCHWARZ).fillRect(x + b + 2, pforte + 40, 16, 8).fillCircle(x + b + 18, pforte + 44, 6);
      fest(x, oben, b, pforte - oben);
      this.sperren.push({ koerper: fest(x, pforte, b, boden - pforte), blatt: tuer, hub: boden - pforte, art: "rollt", y0: pforte, lampen: [] });
    }

    // --- Zwei Platten und ihr Schleusentor.
    const pl = teile["waagplatte"]!;
    for (const e of level.PLATTEN ?? []) {
      this.schild(Math.min(e.a, e.b) - 3.5, "platten");
      // Die Platten liegen im Boden, ihre Oberkante buendig mit dem Gras: Eine Stufe, und
      // sei sie noch so klein, haelt in Arcade wie eine Wand (gemessen: beide blieben davor stehen).
      for (const a of [e.a, e.b])
        szene.add.image(W.k(a), boden - pl.oberkante - 2, "kulisse", "waagplatte").setOrigin(0, 0)
          .setScale(masz * W.k(K.PLATTE_BREIT) / pl.breite, masz).setDepth(0.4);
      this.sperreBauen(e.sperre, boden, fest, 2);
    }

    // --- Doppelpass: Ball, Tor mit Netz, Schleusentor dahinter.
    for (const e of level.PAESSE ?? []) {
      this.schild(e.ball - 3.5, "doppelpass");
      szene.add.image(W.k(e.tor), boden + 4, "kulisse", "tor").setOrigin(0, 1).setScale(masz).setDepth(TIEFE.hinten + 0.4);
      // Nur der Pass-Ball prallt am Netz ab; die Woelfe gehen durchs Tor hindurch.
      const netz = szene.add.rectangle(W.k(e.tor + 2.9), boden - W.k(4), 10, W.k(4)).setOrigin(0, 0).setVisible(false);
      szene.physics.add.existing(netz, true);
      const spot = { x: W.k(e.ball), y: boden - 20 };
      const bild = szene.physics.add.image(spot.x, spot.y, "kulisse", "ball").setScale(masz * 1.15).setDepth(4.5);
      const bk = bild.body as Phaser.Physics.Arcade.Body;
      bk.setCircle(bild.width / 2).setBounce(K.PASS.ABPRALL, K.PASS.ABPRALL).setDragX(K.PASS.REIBUNG).setCollideWorldBounds(true);
      szene.physics.add.collider(bild, tragend);
      szene.physics.add.collider(bild, netz);
      this.baelle.push({ bild, ring: g(4.6), netz, spot });
      this.sperreBauen(e.sperre, boden, fest, 0);
    }

    this.hinweis = szene.add.text(0, 0, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "22px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 6, align: "center",
    }).setOrigin(0.5, 1).setDepth(TIEFE.text).setVisible(false);
    this.stellen();
  }

  /** Ein Schleusentor: zwei Pfosten, ein Blatt, das im Boden versinkt, und so viele Lampen wie Platten. */
  private sperreBauen(xk: number, boden: number, fest: (x: number, y: number, b: number, h: number) => Kasten, lampen: number): void {
    const x = W.k(xk), b = W.k(K.SPERRE.BREIT), hoch = W.k(K.SPERRE.HOCH), oben = boden - hoch;
    const blatt = this.szene.add.graphics().setDepth(TIEFE.blatt);
    planken(blatt, 0, 0, b, hoch);
    blatt.setPosition(x, oben);
    const pfosten = this.szene.add.graphics().setDepth(TIEFE.vorn);
    pfosten.fillStyle(SCHWARZ).fillRect(x - 12, oben - 30, 12, hoch + 30).fillRect(x + b, oben - 30, 12, hoch + 30)
      .fillRect(x - 12, oben - 30, b + 24, 10);
    pfosten.fillStyle(HOLZ_DUNKEL).fillRect(x - 9, oben - 27, 6, hoch + 27).fillRect(x + b + 3, oben - 27, 6, hoch + 27);
    const l = Array.from({ length: lampen }, (_, i) =>
      this.szene.add.circle(x + b / 2 + (i - (lampen - 1) / 2) * 26, oben - 48, 10, LAMPE_AUS).setStrokeStyle(3, SCHWARZ).setDepth(TIEFE.vorn));
    this.sperren.push({ koerper: fest(x, oben, b, hoch), blatt, hub: hoch, art: "senkt", y0: oben, lampen: l });
  }

  /**
   * DAS SCHILD VOR JEDER STELLE: ein Pfahl, eine weisse Tafel im Stickerstil,
   * darauf die Stelle aus zwei echten Woelfen nachgestellt, darunter ein Wort.
   */
  private schild(xk: number, art: "raeuberleiter" | "platten" | "doppelpass"): void {
    const s = this.szene, boden = W.k(this.level.BODEN_ZEILE), x = W.k(xk), bb = 150, bh = 132, oben = boden - 230;
    const g = s.add.graphics().setDepth(TIEFE.schild);
    g.fillStyle(HOLZ_DUNKEL).fillRect(x - 6, oben + bh - 4, 12, boden - oben - bh + 8);
    g.fillStyle(0xffffff).lineStyle(5, SCHWARZ).fillRoundedRect(x - bb / 2, oben, bb, bh, 14).strokeRoundedRect(x - bb / 2, oben, bb, bh, 14);
    const info = s.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    const wolf = (dx: number, fuss: number, bild: string, gross = 0.36, links = false) =>
      s.add.image(x + dx, oben + fuss, "wolf", bild).setOrigin(info.anker.x, info.anker.y)
        .setScale(gross / info.zoom).setFlipX(links).setDepth(TIEFE.schild + 0.1);
    const zier = s.add.graphics().setDepth(TIEFE.schild + 0.05);
    if (art === "raeuberleiter") {
      zier.fillStyle(KLINKER).fillRect(x + 34, oben + 30, 26, 70);
      wolf(-14, 100, "hocke-02");
      wolf(-8, 72, "abdruck-02", 0.36, false);
      zier.lineStyle(4, 0xbf0b02).beginPath().moveTo(x + 2, oben + 34).lineTo(x + 24, oben + 18).strokePath()
        .fillStyle(0xbf0b02).fillTriangle(x + 30, oben + 14, x + 18, oben + 14, x + 26, oben + 26);
    } else if (art === "platten") {
      zier.fillStyle(0x8a9099).fillRect(x - 62, oben + 98, 40, 7).fillRect(x - 6, oben + 98, 40, 7);
      zier.fillStyle(HOLZ).fillRect(x + 44, oben + 22, 14, 82);
      wolf(-42, 98, "idle-00");
      wolf(14, 98, "idle-00", 0.36, true);
      zier.fillStyle(LAMPE_AN).lineStyle(2, SCHWARZ).fillCircle(x + 45, oben + 14, 6).fillCircle(x + 59, oben + 14, 6)
        .strokeCircle(x + 45, oben + 14, 6).strokeCircle(x + 59, oben + 14, 6);
    } else {
      wolf(-44, 100, "schuss-05");
      wolf(30, 100, "idle-00", 0.36, true);
      zier.lineStyle(4, 0xbf0b02).beginPath().arc(x - 6, oben + 98, 34, Math.PI * 1.15, Math.PI * 1.85).strokePath();
      s.add.image(x - 6, oben + 58, "kulisse", "ball").setScale(0.5).setDepth(TIEFE.schild + 0.1);
    }
    s.add.text(x, oben + bh - 6, art === "raeuberleiter" ? "Räuberleiter" : art === "platten" ? "Zwei Platten" : "Doppelpass", {
      fontFamily: "system-ui, sans-serif", fontSize: "17px", fontStyle: "bold", color: "#18181b" })
      .setOrigin(0.5, 1).setDepth(TIEFE.schild + 0.1);
  }

  /** Zieht der Raeuberleiter-Schwung diesen Wolf noch hoch? Dann kuerzt Loslassen den Sprung nicht. */
  schwingt(nr: number): boolean { return (this.stand.schwung[nr] ?? 0) > 0; }

  /**
   * Ein Schritt aller Stellen. Vor `bewegen` der Szene: Wer jetzt Schwung
   * bekommt, dem kuerzt das Loslassen der Taste im selben Schritt nichts.
   * Gibt zurueck, wer gerade vom Kopf des anderen abgesprungen ist.
   */
  schritt(dt: number, uhr: number, lagen: readonly KoopLage[]): number[] {
    const L = this.level, st = this.stand, boden = L.BODEN_ZEILE;
    for (let i = 0; i < st.schwung.length; i++) st.schwung[i] = Math.max(0, st.schwung[i]! - dt);
    const lebend = lagen.filter((l) => l.lebt);

    // --- Raeuberleiter, ueberall im Koop-Level.
    const hoch: number[] = [];
    for (const u of lebend) for (const o of lebend) {
      if (o === u || hoch.includes(o.nr)) continue;
      const ok = o.koerper;
      if (K.raeuberleiter({ x: u.koerper.center.x, kopf: u.koerper.top, hockt: u.hockt, amBoden: u.amBoden },
        { x: ok.center.x, fuss: ok.bottom, fussVorher: ok.bottom - ok.deltaY(), vy: ok.velocity.y })) {
        ok.setVelocityY(-K.RAEUBER.SCHWUNG);
        st.schwung[o.nr] = K.RAEUBER.HALTEN;
        hoch.push(o.nr);
      }
    }

    let n = 0;
    const drin = (von: number) => lebend.some((l) => l.koerper.right > W.k(von) - 4 && l.koerper.left < W.k(von + K.SPERRE.BREIT) + 4);
    // --- Pforten: einer drinnen am Riegel, und sie ist offen.
    for (const e of L.LEITERN ?? []) {
      const s = st.sperren[n++]!;
      if (lebend.some((l) => K.amRiegel(e, l.koerper.center.x, l.amBoden))) s.offen = true;
      K.sperreSchritt(s, false, false, dt);
    }
    // --- Platten: beide besetzt, das Tor geht auf. Sind alle durch, bleibt es offen.
    for (const e of L.PLATTEN ?? []) {
      const s = st.sperren[n++]!;
      const besetzt = [e.a, e.b].map((a) => lebend.some((l) => K.aufPlatte(a, l.koerper.center.x, l.amBoden,
        Math.abs(l.koerper.bottom - W.k(boden)) < 6)));
      const sp = this.sperren[n - 1]!;
      sp.lampen.forEach((lampe, j) => lampe.setFillStyle(besetzt[j] ? LAMPE_AN : LAMPE_AUS));
      if (lebend.length && lebend.every((l) => l.koerper.left > W.k(e.sperre + K.SPERRE.BREIT + 0.5))) s.offen = true;
      K.sperreSchritt(s, besetzt[0]! && besetzt[1]!, drin(e.sperre), dt);
    }
    // --- Doppelpass.
    for (const [i, e] of (L.PAESSE ?? []).entries()) {
      const s = st.sperren[n++]!, p = st.paesse[i]!, b = this.baelle[i]!, bk = b.bild.body as Phaser.Physics.Arcade.Body;
      if (!p.treffer && K.imTor(e.tor, boden, bk.center.x, bk.center.y)) {
        if (K.passZaehlt(p, uhr)) {
          p.treffer = true; s.offen = true; p.letzter = -1; p.vorletzter = -1;
          this.sagen(W.k(e.tor + 1.6), "Doppelpass – Tor!", uhr, 2.5);
          this.zurueck(b); p.ruhe = 0;
        } else {
          bk.setVelocity(-Math.max(120, Math.abs(bk.velocity.x) * 0.6), -160);
          this.sagen(W.k(e.tor + 1.6), "Erst zuspielen,\ndann ins Tor!", uhr, 2.5);
          p.letzter = -1; p.vorletzter = -1;
        }
      }
      const liegt = bk.onFloor() && Math.abs(bk.velocity.x) < 5;
      p.ruhe = liegt && Math.abs(b.bild.x - b.spot.x) > W.KACHEL ? p.ruhe + dt : 0;
      if (p.ruhe > K.PASS.RUHE || b.bild.y > W.k(boden + 3)) { this.zurueck(b); p.ruhe = 0; }
      K.sperreSchritt(s, false, false, dt);
      // Der Ring zeigt, wer zuletzt getreten hat - in seiner Farbe; nach einem Zuspiel beide.
      const frisch = (t: number) => uhr - t <= K.PASS.ZEIT;
      b.ring.clear().setPosition(b.bild.x, b.bild.y);
      // Ohne frischen Tritt ein gelber Ring: Das ist der Ball zum Zuspielen, kein Ball zum Wegtreten.
      if (p.letzter >= 0 && frisch(p.tLetzter)) b.ring.lineStyle(5, this.farben[p.letzter] ?? SCHWARZ).strokeCircle(0, 0, 24);
      else if (!p.treffer) b.ring.lineStyle(4, PASS_GELB).strokeCircle(0, 0, 24);
      if (K.passZaehlt(p, uhr)) b.ring.lineStyle(5, this.farben[p.vorletzter] ?? SCHWARZ).strokeCircle(0, 0, 30);
    }
    if (this.hinweis.visible && uhr > this.hinweisBis) this.hinweis.setVisible(false);
    this.stellen();
    return hoch;
  }

  /** Ein Tritt von Wolf `nr`: Liegt ein Pass-Ball in Reichweite, wird er zugespielt. */
  tritt(nr: number, uhr: number, blick: number, inReichweite: (x: number, y: number) => boolean): void {
    for (const [i, b] of this.baelle.entries()) {
      if (!inReichweite(b.bild.x, b.bild.y)) continue;
      (b.bild.body as Phaser.Physics.Arcade.Body).setVelocity(blick * K.PASS.TEMPO, -K.PASS.HUB);
      this.stand.paesse[i]!.ruhe = 0;
      K.passGetreten(this.stand.paesse[i]!, nr, uhr);
    }
  }

  getrennt(xa: number, xb: number): number | null { return K.getrennt(this.level, this.stand, xa, xb); }
  grenze(x: number): number { return K.grenze(this.level, this.stand, x); }

  /**
   * Wohin eine Blase fliegt, wenn ein geschlossenes Tor sie vom anderen trennt:
   * vor das Tor, auf ihrer Seite. Sonst kaeme man in der Blase hinueber, und
   * die Stelle waere keine mehr. Null, wenn nichts trennt.
   */
  wartepunkt(x: number, anderer: number): { x: number; y: number } | null {
    const g = this.getrennt(x, anderer);
    if (g === null) return null;
    const lage = K.sperrenLage(this.level).find((t) => W.k(t.von) === g)!;
    const boden = W.k(this.level.BODEN_ZEILE);
    return x < g ? { x: g - W.k(1.5), y: boden - W.k(1) } : { x: W.k(lage.bis) + W.k(1.5), y: boden - W.k(1) };
  }

  /** Nach dem Laden eines Spielstands: Bilder aus dem Stand stellen. */
  nachLaden(): void { this.stellen(); }

  private zurueck(b: Ball): void {
    b.bild.setPosition(b.spot.x, b.spot.y).setRotation(0);
    (b.bild.body as Phaser.Physics.Arcade.Body).reset(b.spot.x, b.spot.y);
  }

  private sagen(x: number, text: string, uhr: number, dauer: number): void {
    this.hinweis.setText(text).setPosition(x, W.k(this.level.BODEN_ZEILE - 4.6)).setVisible(true);
    this.hinweisBis = uhr + dauer;
  }

  /** Torblaetter und Koerper nach dem Stand. */
  private stellen(): void {
    for (const [i, sp] of this.sperren.entries()) {
      const s = this.stand.sperren[i]!;
      if (sp.art === "senkt") sp.blatt.y = sp.y0 + s.auf * sp.hub * 0.97;
      else sp.blatt.setScale(1, Math.max(0.02, 1 - s.auf));
      const kb = sp.koerper.body as Phaser.Physics.Arcade.StaticBody;
      const zu = !K.durchlaessig(s);
      if (kb.enable !== zu) kb.enable = zu;
    }
  }
}

/** Senkrechte Bretter mit dunklen Fugen und zwei Querriegeln - Tuer und Torblatt. */
function planken(g: Grafik, x: number, y: number, b: number, h: number): void {
  g.fillStyle(HOLZ).fillRect(x, y, b, h);
  g.fillStyle(HOLZ_DUNKEL);
  for (let fx = x + 14; fx < x + b - 4; fx += 14) g.fillRect(fx, y, 2, h);
  g.fillRect(x, y + h * 0.2, b, 6).fillRect(x, y + h * 0.72, b, 6);
  g.lineStyle(4, SCHWARZ).strokeRect(x, y, b, h);
}

/** Ostfriesischer Klinker: rote Steine im Verband, helle Fugen, dunkler Rand. */
function klinker(g: Grafik, x: number, y: number, b: number, h: number): void {
  g.fillStyle(FUGE).fillRect(x, y, b, h);
  g.fillStyle(KLINKER);
  for (let r = 0, ry = y; ry < y + h; r++, ry += 12)
    for (let sx = x - (r % 2 ? 12 : 0); sx < x + b; sx += 24) {
      const a = Math.max(x, sx + 1), e = Math.min(x + b, sx + 23);
      if (e > a) g.fillRect(a, ry + 1, e - a, Math.min(10, y + h - ry - 1));
    }
  if (b > 12) g.lineStyle(4, SCHWARZ).strokeRect(x, y, b, h);
}
