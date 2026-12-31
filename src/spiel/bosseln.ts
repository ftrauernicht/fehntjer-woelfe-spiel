/**
 * BOSSELN IM WINTER IM BILD - stellt auf, was logik/bosseln.ts rechnet
 * (Level 7, ADR 0090).
 *
 * Aufgebaut wie spiel/meer.ts: anlegen, `schritt`, `stand` (was in den
 * Spielstand gehoert). Eis, Raureif, Eisrand am Kanal, Werfer und Rufe sind
 * reine Anzeige: Sie lesen die Spieluhr und die Autos und rechnen nichts.
 */
import Phaser from "phaser";
import type { Level } from "../logik/level.js";
import * as B from "../logik/bosseln.js";
import { BOSSELN_ZIER, bosselnZierStuecke } from "../logik/bosseln-zier.js";
import { Sprechblase } from "./sprechblase.js";
import * as W from "../logik/werte.js";
import { levelGemalt } from "./bauplan-zier.js";
import type { AutoStand } from "../logik/dorf.js";

type Bild = Phaser.GameObjects.Image;

/** Ueber dem Boden (0), unter Wolf (4) und Wasser (5); die Kugel rollt vor dem Werfer. */
const TIEFE = { eis: 0.6, werfer: 2.6, ruf: 2.7, kugel: 3.6, eisrand: 5.06 };
/** Raureif: Gras und Erde werden blasser und kuehler, aber nicht weiss - sonst saehe man das Eis nicht mehr. */
const FROST = 0xdfe8ee, FROST_ERDE = 0xc9d2d8;
/** Eis muss man lesen koennen: hellblau mit weissem Glanz und dunklerem Rand, nicht der Raureif-Ton. */
const EIS = { flaeche: 0xa8def5, rand: 0x3f86b0, glanz: 0xffffff, riss: 0x6fb0d4 };
/** So weit hinter dem Abwurf steht der Werfer (Kacheln), und so lange (s) sieht man den Wurf. */
const WERFER_ABSTAND = 0.9, WURF_DAUER = 0.45;
/**
 * Kommt ein Auto, geht der Werfer so weit (Kacheln) von der Strasse weg an den
 * Rand, so schnell (Kacheln/s), und ruft so lange (s) "Auto!".
 */
const ZUR_SEITE = 1.6, SEITE_TEMPO = 2.4, AUTO_RUF = 1.2;
/** Fester Zufall aus einer Zahl (0..1): Wo Glanz und Schollen liegen, aendert sich nie. */
const hash = (n: number): number => (Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0) / 4294967296;

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface BosselnLage {
  lebt: boolean; koerper: Phaser.Physics.Arcade.Body; taumelt: boolean;
  /** Die Kugel hat ihn erwischt und stoesst ihn in diese Richtung. */
  stossen(richtung: 1 | -1): void;
}

export class Bosseln {
  stand: B.BosselnStand;
  private kugeln: Array<{ bild: Bild; werfer: Bild; ruf: Sprechblase; auto: Sprechblase; strasse: number; seite: number; x: number; y: number }> = [];
  private glanz: Phaser.GameObjects.Graphics;

  /** `autos`: die Autos an den Querstrassen (spiel/dorf.ts), in der Reihenfolge von QUERUNGEN. */
  constructor(szene: Phaser.Scene, levelName: string, private level: Level, masz: number,
              private autos: () => ReadonlyArray<AutoStand>) {
    this.stand = B.bosselnStart(level);
    for (const z of zierBilder(levelName, level)) szene.add.image(z.i * BOSSELN_ZIER.BREIT, z.oben, z.name).setOrigin(0, 0).setDepth(z.tiefe);
    this.raureif(szene);
    this.eisZeichnen(szene);
    this.eisrand(szene);
    this.glanz = szene.add.graphics().setDepth(TIEFE.eis + 0.01);
    const boden = (e: B.WurfEintrag) => W.k(e.zeile ?? level.BODEN_ZEILE);
    for (const e of level.WUERFE ?? []) {
      const r = e.bis >= e.wurf ? 1 : -1;
      const werfer = szene.add.image(W.k(e.wurf - r * WERFER_ABSTAND), boden(e) + 3, "kulisse", "bosseler-weste-bereit")
        .setOrigin(0.5, 1).setScale(masz).setDepth(TIEFE.werfer);
      this.kugeln.push({ werfer, x: werfer.x, y: werfer.y, seite: 0, strasse: B.strasseDerBahn(e, level.QUERUNGEN ?? []),
        bild: szene.add.image(W.k(e.wurf), boden(e) - W.k(W.BOSSEL_RADIUS), "kulisse", "bosselkugel").setScale(masz).setDepth(TIEFE.kugel),
        ruf: new Sprechblase(szene, werfer.x, werfer.y - W.k(3.4), "Kugel kommt!", 22).setDepth(TIEFE.ruf).setVisible(false),
        auto: new Sprechblase(szene, werfer.x, werfer.y - W.k(3.4), "Auto!", 22).setDepth(TIEFE.ruf).setVisible(false) });
    }
    this.anzeigen(0, true);
  }

  nachLaden(uhr: number): void { this.anzeigen(uhr, true); }

  /** Das Auto an der Strasse hinter dieser Bahn, oder keins. */
  private autoDerBahn(i: number): AutoStand | undefined {
    const s = this.kugeln[i]!.strasse;
    return s < 0 ? undefined : this.autos()[s];
  }

  /** Steht diese Sohle auf Eis? Fuer `bewegen` in der Szene. */
  aufEis(k: Phaser.Physics.Arcade.Body): boolean { return B.aufEis(this.level, k.left, k.right, k.bottom); }

  /**
   * Ein Bild weiter: Wen eine rollende Kugel erwischt, den stoesst sie - jeden
   * Wurf nur einmal, und wer schon taumelt, bleibt verschont. Kommt an der
   * Strasse hinter dem Werfer ein Auto, faellt der Wurf aus.
   */
  schritt(uhr: number, woelfe: readonly BosselnLage[]): void {
    for (const [i, e] of (this.level.WUERFE ?? []).entries()) {
      const l = B.wurfLage(e, uhr), zeile = e.zeile ?? this.level.BODEN_ZEILE, getroffen = this.stand.getroffen[i]!;
      if (B.wurfFaelltAus(l, this.autoDerBahn(i))) this.stand.aus[i] = l.wurfNr;
      if (this.stand.aus[i] === l.wurfNr) continue;
      for (const [j, w] of woelfe.entries()) {
        if (!w.lebt || w.taumelt || getroffen[j] === l.wurfNr) continue;
        if (!B.wurfTrifft(l, w.koerper.center.x / W.KACHEL, w.koerper.bottom / W.KACHEL, zeile)) continue;
        getroffen[j] = l.wurfNr;
        w.stossen(l.richtung);
      }
    }
    this.anzeigen(uhr);
  }

  // --- Reine Anzeige ---------------------------------------------------------------

  /** Gras und Erde mit Raureif: alles, was die Szene als Gelaende gekachelt hat. */
  private raureif(szene: Phaser.Scene): void {
    for (const o of szene.children.list) {
      if (!(o instanceof Phaser.GameObjects.Image || o instanceof Phaser.GameObjects.TileSprite)) continue;
      if (o.texture.key === "kulisse" && /^moor-/.test(String(o.frame.name))) o.setTint(FROST);
      else if (o.texture.key.startsWith("erde:")) o.setTint(FROST_ERDE);
    }
  }

  /** Die vereisten Stellen: eine glatte, hellblaue Haut auf dem Weg, mit Rand und Rissen. Einmal gezeichnet. */
  private eisZeichnen(szene: Phaser.Scene): void {
    const g = szene.add.graphics().setDepth(TIEFE.eis);
    for (const [n, [von, bis, zeile = this.level.BODEN_ZEILE]] of (this.level.EIS ?? []).entries()) {
      const a = W.k(von), b = W.k(bis), y = W.k(zeile);
      // Etwas ueber der Lauflinie, damit es auf dem Klinker liegt und nicht darin.
      g.fillStyle(EIS.flaeche, 0.97).fillRoundedRect(a, y - 6, b - a, 18, 7);
      g.lineStyle(2.5, EIS.rand, 1).strokeRoundedRect(a, y - 6, b - a, 18, 7);
      g.lineStyle(3, EIS.glanz, 0.95).lineBetween(a + 8, y - 2, b - 8, y - 2);
      // Risse und Glanzstriche: schraeg, wie auf einer gefrorenen Pfuetze.
      for (let x = a + 18; x < b - 18; x += 34) {
        const h = hash(n * 97 + x);
        g.lineStyle(1.8, EIS.riss, 0.95).lineBetween(x, y + 9, x + 10 + 8 * h, y + 1);
        if (h > 0.5) g.lineStyle(2.4, EIS.glanz, 0.9).lineBetween(x + 14, y + 7, x + 21, y);
      }
    }
  }

  /** Am Kanal friert es vom Ufer her: duenne Schollen am Rand. Sie tragen nicht, das Wasser bleibt Wasser. */
  private eisrand(szene: Phaser.Scene): void {
    const g = szene.add.graphics().setDepth(TIEFE.eisrand), y = W.k(this.level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE;
    for (const [n, [von, bis]] of this.level.KANAL.entries()) {
      // Randeis: eine flache Platte am Ufer, mit hellem Rand, damit man sie vor dem dunklen Wasser sieht.
      const a = W.k(von), b = W.k(bis), breit = Math.min(W.k(1.4), (b - a) / 3);
      for (const [x0, r] of [[a, 1], [b, -1]] as const) {
        const pkt = [new Phaser.Math.Vector2(x0, y - 1), new Phaser.Math.Vector2(x0 + r * breit, y), new Phaser.Math.Vector2(x0 + r * breit * 0.7, y + 6), new Phaser.Math.Vector2(x0, y + 9)];
        g.fillStyle(0xe4f2fa, 0.95).fillPoints(pkt, true).lineStyle(1.5, 0x9cc6dc, 1).strokePoints(pkt, true);
      }
      // Dazwischen ein paar Schollen, die nicht tragen - sie liegen tiefer als das Ufer.
      for (let i = 0; i < Math.floor((b - a) / 70); i++) {
        const x = a + breit + 24 + i * 70 + 30 * hash(n * 31 + i), w = 22 + 26 * hash(n * 17 + i);
        if (x + w / 2 > b - breit - 10) continue;
        g.fillStyle(0xdcecf4, 0.9).fillEllipse(x, y + 3, w, 6).lineStyle(1.2, 0x9cc6dc, 1).strokeEllipse(x, y + 3, w, 6);
      }
    }
  }

  /**
   * Glanz auf dem Eis, Werfer, Rufe und Kugeln. Liest Uhr, Stand und Autos,
   * schreibt nichts, was gerechnet wird. `sofort`: nach dem Laden steht der
   * Werfer gleich dort, wo er hingehoert, statt hinzugehen.
   */
  private anzeigen(uhr: number, sofort = false): void {
    const g = this.glanz.clear();
    for (const [n, [von, bis, zeile = this.level.BODEN_ZEILE]] of (this.level.EIS ?? []).entries()) {
      const y = W.k(zeile);
      // Kleine Funken blitzen auf, jeder in seinem Takt: Das Eis glitzert.
      for (let i = 0; i < Math.max(1, Math.floor((bis - von) / 1.5)); i++) {
        const takt = 1.4 + hash(n * 53 + i) * 1.2, p = (uhr / takt + hash(n * 7 + i)) % 1;
        if (p > 0.3) continue;
        const hell = 1 - Math.abs(p / 0.3 * 2 - 1), x = W.k(von) + 10 + (W.k(bis - von) - 20) * hash(n * 11 + i * 5);
        g.fillStyle(0xffffff, hell).fillRect(x - 5, y - 1, 10, 2).fillRect(x - 1, y - 5, 2, 10);
      }
    }
    for (const [i, e] of (this.level.WUERFE ?? []).entries()) {
      const k = this.kugeln[i]!, l = B.wurfLage(e, uhr), aus = this.stand.aus[i] === l.wurfNr;
      const auto = this.autoDerBahn(i), wartet = auto !== undefined && B.autoDa(auto);
      // Kommt ein Auto, geht er an den Rand, weg von der Strasse, und schaut hin.
      const ziel = wartet ? ZUR_SEITE : 0, geht = !sofort && Math.abs(ziel - k.seite) > 0.01, weg = ziel > k.seite;
      k.seite = sofort ? ziel : k.seite + Math.max(-SEITE_TEMPO / 60, Math.min(SEITE_TEMPO / 60, ziel - k.seite));
      // Beim Gehen wippt er ein wenig: Man sieht, dass er geht und nicht gleitet.
      const wippen = geht ? Math.abs((uhr * 3) % 1 * 2 - 1) * 5 : 0;
      k.werfer.setPosition(k.x + W.k(k.seite) * l.richtung, k.y - wippen);
      k.ruf.setX(k.werfer.x); k.auto.setX(k.werfer.x);
      k.auto.setVisible(wartet && auto.p < AUTO_RUF);
      // Der Werfer schaut der Bahn entgegen. Auf dem Bogen schaut "bereit" nach rechts, "wurf" nach links.
      const wurf = !aus && l.phase === "rollt" && l.seit < WURF_DAUER, links = l.richtung < 0;
      // Er schaut, wohin er geht; steht er am Rand, schaut er zur Strasse, sonst der Bahn entgegen.
      const zurStrasse = !(geht && weg) && (wartet || k.seite > 0.05);
      k.werfer.setFrame(wurf ? "bosseler-weste-wurf" : "bosseler-weste-bereit").setFlipX(wurf || zurStrasse ? !links : links);
      k.ruf.setVisible(!aus && l.phase === "ausholen");
      const da = !aus && (l.phase === "rollt" || l.phase === "liegt");
      k.bild.setVisible(da);
      if (da) k.bild.setX(W.k(l.x)).setRotation(l.richtung * l.weg / W.BOSSEL_RADIUS)
        .setAlpha(l.phase === "liegt" ? Phaser.Math.Clamp((W.BOSSEL_LIEGT - l.seit) / 0.4, 0, 1) : Math.min(1, l.weg / 0.5));
    }
  }
}

/** Die gemalten Lagen (kunst/bosseln-kulisse.mjs), Stueck fuer Stueck. */
function zierBilder(levelName: string, L: Level) {
  // Ein Level aus dem Levelmaker hat keine gemalte Kulisse (spiel/bauplan-zier.ts).
  if (!levelGemalt(levelName)) return [];
  const n = bosselnZierStuecke(L.LEVEL_BREITE, W.KACHEL);
  return BOSSELN_ZIER.LAGEN.flatMap((z) => Array.from({ length: n }, (_, i) => ({ ...z, i, name: `zier-${levelName}-${z.lage}-${i}` })));
}
export function bosselnLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
}
