/**
 * DAS DORF IM BILD - stellt auf, was logik/dorf.ts rechnet, und bewegt es.
 *
 * Die Szene kennt davon nur vier Aufrufe: anlegen, schritt, `traeger` (worauf
 * Baelle mitfahren) und `stand` (was in den Spielstand gehoert). Jede
 * Entscheidung faellt in der Logik; hier werden nur Lagen gesetzt.
 */
import Phaser from "phaser";
import * as D from "../logik/dorf.js";
import type { Teile } from "../logik/auflage.js";
import type { Level } from "../logik/level.js";
import { Sprechblase } from "./sprechblase.js";
import * as W from "../logik/werte.js";
import { haeuserZeichnen, levelGemalt } from "./bauplan-zier.js";

type Bild = Phaser.GameObjects.Image;
type Kasten = Phaser.GameObjects.Rectangle;
interface Fahrendes { bild: Bild; koerper: Kasten; art: "anhaenger" | "wagen"; nr: number; trecker?: Bild }

const TIEFE = { hinten: -2, boden: 0.4, strasse: 0.5, auto: 0.6, werfer: 2.5, vorn: 4.6, rufe: 20 };
/** So weit ueber dem Weg verschwindet die Querstrasse in der Tiefe, in Spielpixeln. */
const HORIZONT = 190;

/** Was die Szene je Bild und Wolf hereingibt - zu zweit zwei davon (ADR 0049). */
export interface DorfLage {
  lebt: boolean; amBoden: boolean; koerper: Phaser.Physics.Arcade.Body;
  nehmen(dx: number): void;
  treffer(vonX: number): void;
  /** Er ist vor ein Auto gelaufen. */
  platzverweis(): void;
}

/** So weit hinter dem Anfang der Bahn steht der Boessler, in Kacheln, und so lange (s) sieht man ihn werfen. */
const WERFER_ABSTAND = 0.9, WURF_DAUER = 0.45;

export class Dorf {
  stand: D.DorfStand;
  readonly fahrende: Fahrendes[] = [];
  private autos: Array<{ bild: Bild; ruf: Sprechblase; mitte: number }> = [];
  private kugelBilder: Bild[][] = [];
  /** Wer die Kugeln wirft - ohne ihn kamen sie aus dem Nichts (Rueckmeldung 23.12.2026). */
  private werfer: Bild[] = [];
  private zettelBilder: Bild[] = [];

  constructor(private szene: Phaser.Scene, levelName: string, private level: Level, teile: Teile, masz: number,
              einweg: (von: number, bis: number, zeile: number) => Kasten,
              zettel: Array<{ art: string; x: number; y: number }>) {
    this.stand = D.dorfStart(level);
    const boden = W.k(level.BODEN_ZEILE);
    this.gemaeuer(levelName);
    for (const [von, bis, zeile] of level.EINWEG ?? []) einweg(von, bis, zeile);

    const fahrend = (art: "anhaenger" | "wagen", name: string, nr: number, von: number) => {
      const t = teile[name]!;
      const bild = szene.add.image(W.k(von), boden, "kulisse", name).setOrigin(0, 1).setScale(masz);
      const koerper = einweg(von, von + t.breite / W.KACHEL, (boden - t.hoehe + t.oberkante) / W.KACHEL);
      const f: Fahrendes = { bild, koerper, art, nr };
      if (art === "anhaenger")
        f.trecker = szene.add.image(0, boden, "kulisse", "trecker").setOrigin(0, 1).setScale(masz);
      this.fahrende.push(f);
    };
    for (const [i, e] of (level.ANHAENGER ?? []).entries()) fahrend("anhaenger", "heuwagen", i, e.von);
    for (const [i, e] of (level.WAGEN ?? []).entries()) fahrend("wagen", "einkaufswagen", i, e.von);

    for (const q of level.QUERUNGEN ?? []) {
      const mitte = W.k(q.x + D.STRASSE_BREIT / 2);
      this.strasse(mitte, boden);
      this.autos.push({ mitte,
        bild: szene.add.image(mitte, boden, "kulisse", "lieferwagen").setOrigin(0.5, 1),
        ruf: new Sprechblase(szene, mitte, boden - W.k(3.3), "Huup!", 24).setDepth(TIEFE.rufe).setVisible(false) });
    }
    for (const e of level.KUGELN ?? [])
      this.kugelBilder.push(Array.from({ length: Math.ceil(Math.abs(e.bis - e.von) / D.KUGEL_TEMPO / e.takt) }, () =>
        szene.add.image(0, boden - W.k(D.KUGEL_RADIUS), "kulisse", "bosselkugel").setScale(masz).setDepth(TIEFE.vorn)));
    // Er steht hinter dem Anfang der Bahn und schaut ihr nach.
    for (const e of level.KUGELN ?? [])
      this.werfer.push(szene.add.image(W.k(e.von + Math.sign(e.von - e.bis) * WERFER_ABSTAND), boden + 3, "kulisse", "bosseler-bereit")
        .setOrigin(0.5, 1).setScale(masz).setDepth(TIEFE.werfer));
    for (const z of zettel)
      this.zettelBilder.push(szene.add.image(z.x, z.y, "kulisse", z.art).setOrigin(0, 1).setScale(masz).setDepth(3));
    this.masz = masz;
    this.stellen(0);
  }
  private masz: number;

  /** Nach dem Laden eines Stands: Die Koerper liegen schon richtig, die Bilder folgen ihnen. */
  nachLaden(): void { for (const f of this.fahrende) this.bildZuKoerper(f); }

  private bildZuKoerper(f: Fahrendes): void {
    f.bild.x = f.koerper.x;
    f.trecker?.setX(f.koerper.x + f.bild.displayWidth - 8);
  }

  /**
   * Ein Bild weiter: erst faehrt alles, dann wird gefragt, wen es trifft. Jede
   * Frage geht an jeden Wolf; allein ist es dieselbe Rechnung wie vor dem Koop.
   */
  schritt(dt: number, uhr: number, woelfe: readonly DorfLage[]): void {
    const L = this.level;
    const drauf = (l: DorfLage, f: { x: number; y: number; width: number }) => l.lebt && l.amBoden
      && Math.abs(l.koerper.bottom - f.y) < 6 && l.koerper.right > f.x && l.koerper.left < f.x + f.width;
    for (const f of this.fahrende) {
      const alt = f.koerper.x, mit = woelfe.map((l) => drauf(l, f.koerper));
      if (f.art === "wagen") {
        const w = this.stand.wagen[f.nr]!;
        D.wagenSchritt(w, L.WAGEN![f.nr]!, dt, mit.includes(true));
        f.koerper.x = w.x;
      } else f.koerper.x = D.anhaengerX(L.ANHAENGER![f.nr]!, uhr);
      (f.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      this.bildZuKoerper(f);
      for (const [i, l] of woelfe.entries()) if (mit[i]) l.nehmen(f.koerper.x - alt);
    }
    for (const l of woelfe) if (this.baender.some((f) => drauf(l, f))) l.nehmen(D.BAND_TEMPO * dt);

    const boden = L.BODEN_ZEILE;
    const wo = woelfe.map((l) => ({ x: l.koerper.center.x / W.KACHEL, fuss: l.koerper.bottom / W.KACHEL,
      ruht: l.lebt && l.amBoden && Math.abs(l.koerper.velocity.x) < 40 }));
    for (const [i, q] of (L.QUERUNGEN ?? []).entries()) {
      const a = this.stand.autos[i]!;
      if (woelfe.length === 1) D.autoSchritt(a, q, dt, wo[0]!.x, wo[0]!.ruht);
      else D.autoSchrittAlle(a, q, dt, wo.filter((_, j) => woelfe[j]!.lebt));
      let ruft = false;
      for (const [j, l] of woelfe.entries()) {
        const droht = l.lebt ? D.autoDroht(a, q, wo[j]!.x, wo[j]!.fuss, boden) : null;
        // Das Auto steht auf der Stelle: Ueberfahren wird hier niemand.
        if (droht === "rot") { a.haelt = 2; l.platzverweis(); }
        ruft ||= droht !== null;
      }
      this.autos[i]!.ruf.setVisible(ruft || a.haelt === 2);
    }
    for (const e of L.KUGELN ?? []) for (const kugel of D.kugeln(e, uhr))
      for (const [j, l] of woelfe.entries())
        if (l.lebt && D.kugelTrifft(kugel.x, wo[j]!.x, wo[j]!.fuss, boden)) l.treffer(W.k(kugel.x));
    this.stellen(uhr);
  }

  /** Baender der Kassen: die Szene traegt ihre Oberkanten ein, sobald die Dinge stehen. */
  baender: Array<{ x: number; y: number; width: number }> = [];

  /** Was im Umkreis des Wolfs vom Zettel liegt, kommt mit. Gibt zurueck, was neu dabei ist. */
  einpacken(x: number, y: number): string[] {
    const neu: string[] = [];
    for (const [i, b] of this.zettelBilder.entries()) {
      if (this.stand.zettel[i]
        || Phaser.Math.Distance.Between(b.x + b.displayWidth / 2, b.y - b.displayHeight / 2, x, y) > 52) continue;
      this.stand.zettel[i] = true;
      neu.push(b.frame.name);
    }
    return neu;
  }

  private stellen(uhr: number): void {
    const L = this.level, boden = W.k(L.BODEN_ZEILE);
    for (const [i, a] of this.autos.entries()) {
      const s = this.stand.autos[i]!, m = D.autoMass(s.p);
      const da = s.p < D.AUTO.DURCH;
      a.bild.setVisible(da).setScale(this.masz * m).setDepth(m > 1.02 ? TIEFE.vorn : TIEFE.auto)
        .setY(boden - HORIZONT * (1 - m)).setAlpha(Phaser.Math.Clamp((D.AUTO.DURCH - s.p) / 0.3, 0, 1));
    }
    for (const [i, b] of this.werfer.entries()) {
      const e = L.KUGELN![i]!, nachWurf = ((uhr + (e.versatz ?? 0)) % e.takt + e.takt) % e.takt;
      // Auf dem Bogen schaut "bereit" nach rechts, "wurf" nach links - gespiegelt, wenn er anders herum werfen muss.
      const wurf = nachWurf < WURF_DAUER, links = e.bis < e.von;
      b.setFrame(wurf ? "bosseler-wurf" : "bosseler-bereit").setFlipX(wurf ? !links : links);
    }
    for (const [i, bilder] of this.kugelBilder.entries()) {
      const e = L.KUGELN![i]!, da = D.kugeln(e, uhr), strecke = Math.abs(e.bis - e.von);
      for (const [n, b] of bilder.entries()) {
        const p = da[n];
        b.setVisible(!!p);
        // Rollt aus der Hand und am Ende in den Graben: an beiden Enden kurz ein- und ausgeblendet.
        if (p) b.setX(W.k(p.x)).setRotation(Math.sign(e.bis - e.von) * p.weg / D.KUGEL_RADIUS)
          .setAlpha(Phaser.Math.Clamp(Math.min(p.weg, strecke - p.weg) / 0.6, 0, 1));
      }
    }
    for (const [i, b] of this.zettelBilder.entries()) b.setVisible(!this.stand.zettel[i]);
  }

  /** Steht er gerade am Bordstein und wartet? */
  wartet(): boolean { return this.stand.autos.some((a) => a.steht >= D.WARTEN_LANG); }

  /** Was der Wolf beim ersten Zebrastreifen und hinter einem liegen gelassenen Ding wissen soll. */
  hinweis(x: number): { zebra: boolean; vergessen: string | null } {
    const q = this.level.QUERUNGEN?.[0], z = this.level.ZETTEL ?? [];
    const liegt = z.find(([zx], i) => !this.stand.zettel[i] && x > zx + 9 && x < zx + 26);
    return { zebra: !!q && x > q.x - 7 && x < q.x, vergessen: liegt ? D.ZETTEL_NAME[liegt[1]] : null };
  }
  zettel(): { alle: string[]; fehlt: string[] } {
    const alle = (this.level.ZETTEL ?? []).map(([, art]) => D.ZETTEL_NAME[art]);
    return { alle, fehlt: alle.filter((_n, i) => !this.stand.zettel[i]) };
  }

  /** Querstrasse: kommt schmal aus der Tiefe und laeuft vorn aus dem Bild. */
  private strasse(mitte: number, boden: number): void {
    const g = this.szene.add.graphics().setDepth(TIEFE.strasse);
    const halb = W.k(D.STRASSE_BREIT) / 2;
    const bei = (y: number) => halb * (1 + (y - boden) / HORIZONT);
    const trapez = (oben: number, unten: number, farbe: number, von = -1, bis = 1) => g.fillStyle(farbe).fillPoints([
      { x: mitte + bei(oben) * von, y: oben }, { x: mitte + bei(oben) * bis, y: oben },
      { x: mitte + bei(unten) * bis, y: unten }, { x: mitte + bei(unten) * von, y: unten }] as Phaser.Math.Vector2[], true);
    const hinten = boden - HORIZONT * 0.78, vorn = boden + W.k(2);
    trapez(hinten, vorn, 0xf4f4ef, -1.04, 1.04);
    trapez(hinten, vorn, 0x6b6e74);
    // Der Zebrastreifen liegt auf der Lauflinie: sieben Balken in Fahrtrichtung.
    for (let i = 0; i < 7; i++) trapez(boden - 14, boden + 16, 0xf4f4ef, -0.93 + i * 0.28, -0.93 + i * 0.28 + 0.16);
  }

  /** Haeuser, Regale und Pflaster sind gemalt, in Weltkoordinaten (kunst/dorf-kulisse.mjs). */
  private gemaeuer(levelName: string): void {
    if (!levelGemalt(levelName)) haeuserZeichnen(this.szene, this.level.HAEUSER ?? [], this.level.BODEN_ZEILE, TIEFE.hinten);
    for (const { lage, i, name } of zierBilder(levelName, this.level))
      this.szene.add.image(i * D.ZIER.BREIT, D.ZIER.OBEN, name).setOrigin(0, 0).setDepth(TIEFE[lage]);
  }
}

/** Alle Stuecke der gemalten Kulisse; leer, wo das Level keine Haeuser hat. */
function zierBilder(levelName: string, L: Level) {
  // Ein Level aus dem Levelmaker hat keine gemalte Kulisse (spiel/bauplan-zier.ts).
  if (!levelGemalt(levelName)) return [];
  const n = L.HAEUSER?.length ? Math.ceil(W.k(L.LEVEL_BREITE) / D.ZIER.BREIT) : 0;
  return (["hinten", "boden"] as const).flatMap((lage) => Array.from({ length: n }, (_, i) =>
    ({ lage, i, name: `zier-${levelName}-${lage}-${i}` })));
}
export function dorfLaden(szene: Phaser.Scene, levelName: string, L: Level): void {
  for (const { name } of zierBilder(levelName, L)) szene.load.image(name, `${name}.png`);
}
