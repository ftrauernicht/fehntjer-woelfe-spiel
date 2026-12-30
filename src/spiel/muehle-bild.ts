/**
 * DIE MUEHLE VON OSTGROSSEFEHN, von Hand gemalt (ADR 0089, Koop-Level "In der Mühle").
 *
 * Nach den Fotos in wissen/2026-12-30-muehle-ostgrossefehn.md: zweistoeckiger Sockel aus
 * rotem Backstein mit gruener Bogentuer und weissen Sprossenfenstern, die Holzgalerie mit
 * weissem Gelaender und dunklen Streben, das Achteck aus Reet mit der Jahreszahl 1804, das
 * weisse Band, die graue Kappe, hinten die Windrose. Vier dunkelgruene Ruten mit weissen
 * Jalousieklappen.
 *
 * Die Fluegel sind so gemalt, wie logik/schraegen.ts sie tragen laesst: das schmale
 * Windbrett KANTE_VORN vor der Rute, das breite Gatter KANTE_HINTEN dahinter, beides ab
 * FLUEGEL_AB von der Nabe. Gedreht wird das ganze Kreuz als ein Bild (reine Anzeige).
 */
import Phaser from "phaser";
import { FLUEGEL_AB, FLUEGEL_ZAHL, KANTE_HINTEN, KANTE_VORN, type MuehlenEintrag } from "../logik/schraegen.js";
import * as W from "../logik/werte.js";

type Grafik = Phaser.GameObjects.Graphics;

const STEIN = 0x9b3b2a, FUGE = 0xd9c9b0, REET = 0x5d5246, REET_HELL = 0x75695a, REET_DUNKEL = 0x3f372f;
const WEISS = 0xf4f1ea, SCHWARZ = 0x18181b, GRUEN = 0x1f4d36, GRUEN_HELL = 0x2f6a4b, KAPPE = 0x8a9099;
const HOLZ = 0x7a5232, HOLZ_DUNKEL = 0x4e3420, GLAS = 0x8fb6c9;
const TIEFE_BAU = -2.4, TIEFE_KREUZ = -0.9;

export interface MuehlenBild { kreuz: Grafik; rose: Grafik }

/** Die Muehle hinstellen. Gibt das Fluegelkreuz und die Windrose zurueck: Die drehen sich. */
export function muehleMalen(s: Phaser.Scene, m: MuehlenEintrag, boden: number): MuehlenBild {
  const x = W.k(m.x), nabe = W.k(m.nabe), galerie = W.k(m.galerie[2]);
  const g = s.add.graphics().setDepth(TIEFE_BAU);
  const sockel = W.k(4.6), achtUnten = W.k(4.2), achtOben = W.k(2.9);
  const band = nabe + W.k(1.0), bandH = W.k(0.45);

  // Der Sockel: Backstein, zwei Geschosse, nach oben ein wenig schmaler.
  const sk = (y: number) => sockel - (boden - y) / (boden - galerie) * W.k(0.5);
  for (let y = galerie; y < boden; y += 12) {
    const b = sk(y), r = Math.round((y - galerie) / 12);
    g.fillStyle(FUGE).fillRect(x - b, y, 2 * b, 12);
    g.fillStyle(STEIN);
    for (let sx = x - b - (r % 2 ? 12 : 0); sx < x + b; sx += 24) {
      const a = Math.max(x - b, sx + 1), e = Math.min(x + b, sx + 23);
      if (e > a) g.fillRect(a, y + 1, e - a, 10);
    }
  }
  g.lineStyle(4, SCHWARZ).beginPath().moveTo(x - sk(galerie), galerie).lineTo(x - sockel, boden)
    .moveTo(x + sk(galerie), galerie).lineTo(x + sockel, boden).strokePath();
  // Ein heller Sims zwischen den Geschossen.
  const mitte = (galerie + boden) / 2;
  g.fillStyle(FUGE).fillRect(x - sk(mitte) - 4, mitte - 5, 2 * sk(mitte) + 8, 10);
  // Weisse Sprossenfenster, oben zwei, unten eins neben der Tuer.
  const fenster = (fx: number, fy: number) => {
    g.fillStyle(WEISS).fillRect(fx - 20, fy - 26, 40, 52);
    g.fillStyle(GLAS).fillRect(fx - 15, fy - 21, 13, 19).fillRect(fx + 2, fy - 21, 13, 19)
      .fillRect(fx - 15, fy + 2, 13, 19).fillRect(fx + 2, fy + 2, 13, 19);
    g.lineStyle(3, SCHWARZ).strokeRect(fx - 20, fy - 26, 40, 52);
  };
  fenster(x - W.k(2.2), galerie + W.k(2.1));
  fenster(x + W.k(2.2), galerie + W.k(2.1));
  fenster(x + W.k(2.6), boden - W.k(2.2));
  // Die gruene Bogentuer.
  const tb = W.k(1.6), th = W.k(2.6), tx = x - W.k(0.6);
  g.fillStyle(FUGE).fillRect(tx - tb / 2 - 8, boden - th - 8, tb + 16, th + 8).fillCircle(tx, boden - th + tb / 2 - 8, tb / 2 + 8);
  g.fillStyle(GRUEN).fillRect(tx - tb / 2, boden - th + tb / 2, tb, th - tb / 2).fillCircle(tx, boden - th + tb / 2, tb / 2);
  g.fillStyle(GRUEN_HELL);
  for (let fx = tx - tb / 2 + 12; fx < tx + tb / 2 - 4; fx += 14) g.fillRect(fx, boden - th + tb / 2 + 4, 3, th - tb / 2 - 4);
  g.fillStyle(WEISS).fillCircle(tx + tb / 2 - 12, boden - th * 0.45, 4);

  // Das Achteck aus Reet, schmaler nach oben, mit Strichen im Reet und der Jahreszahl.
  const flaeche = (xy: readonly number[]) => {
    g.beginPath().moveTo(xy[0]!, xy[1]!);
    for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i]!, xy[i + 1]!);
    g.closePath().fillPath();
  };
  g.fillStyle(REET);
  flaeche([x - achtUnten, galerie, x + achtUnten, galerie, x + achtOben, band + bandH, x - achtOben, band + bandH]);
  // Die Kanten des Achtecks: zwei hellere Flaechen in der Mitte.
  g.fillStyle(REET_HELL);
  flaeche([x - achtUnten * 0.38, galerie, x + achtUnten * 0.38, galerie, x + achtOben * 0.38, band + bandH, x - achtOben * 0.38, band + bandH]);
  g.lineStyle(2, REET_DUNKEL, 0.6);
  for (let i = 0; i < 26; i++) {
    const t = i / 25, xu = x - achtUnten + t * 2 * achtUnten, xo = x - achtOben + t * 2 * achtOben;
    g.beginPath().moveTo(xu, galerie).lineTo(xo, band + bandH).strokePath();
  }
  g.lineStyle(4, SCHWARZ).beginPath().moveTo(x - achtUnten, galerie).lineTo(x - achtOben, band + bandH)
    .moveTo(x + achtUnten, galerie).lineTo(x + achtOben, band + bandH).strokePath();
  s.add.text(x, (galerie + band) / 2 + W.k(0.3), "1804", {
    fontFamily: "Georgia, serif", fontSize: "44px", fontStyle: "bold", color: "#e9e2d0",
  }).setOrigin(0.5).setDepth(TIEFE_BAU + 0.01).setAlpha(0.9);

  // Das weisse Band und die graue Kappe, rund wie ein umgedrehtes Boot.
  g.fillStyle(WEISS).fillRect(x - achtOben - 6, band, 2 * achtOben + 12, bandH);
  g.lineStyle(3, SCHWARZ).strokeRect(x - achtOben - 6, band, 2 * achtOben + 12, bandH);
  const kb = achtOben + W.k(0.5), kh = W.k(2.3);
  g.fillStyle(KAPPE).fillEllipse(x, band, 2 * kb, 2 * kh);
  g.fillStyle(0x6d737b).fillRect(x - kb, band, 2 * kb, 8);
  g.lineStyle(4, SCHWARZ).strokeEllipse(x, band, 2 * kb, 2 * kh);
  // Was unter der Ellipse hervorschaut, deckt das Band zu.
  g.fillStyle(WEISS).fillRect(x - achtOben - 6, band + 4, 2 * achtOben + 12, bandH - 4);
  g.fillStyle(REET).fillRect(x - achtOben, band + bandH, 2 * achtOben, 6);

  // Die Windrose hinter der Kappe: ein Gestell und ein Rad mit weissen Blaettern, rote Mitte.
  const rx = x + kb - W.k(0.4), ry = band - kh + W.k(0.2);
  g.lineStyle(6, HOLZ_DUNKEL).beginPath().moveTo(x + kb * 0.3, band - kh * 0.6).lineTo(rx, ry)
    .moveTo(x + kb * 0.7, band - kh * 0.2).lineTo(rx, ry).strokePath();
  const rose = s.add.graphics().setDepth(TIEFE_BAU - 0.01).setPosition(rx, ry);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
    rose.fillStyle(WEISS).fillTriangle(c * 6, sn * 6, c * 40 - sn * 9, sn * 40 + c * 9, c * 40 + sn * 9, sn * 40 - c * 9);
    rose.lineStyle(2, SCHWARZ).strokeTriangle(c * 6, sn * 6, c * 40 - sn * 9, sn * 40 + c * 9, c * 40 + sn * 9, sn * 40 - c * 9);
  }
  rose.fillStyle(0xbf0b02).fillCircle(0, 0, 9).lineStyle(2, SCHWARZ).strokeCircle(0, 0, 9);

  // Die Galerie: Bretter, weisses Gelaender, dunkle Streben schraeg zum Sockel.
  const [gv, gb] = [W.k(m.galerie[0]), W.k(m.galerie[1])];
  const gal = s.add.graphics().setDepth(TIEFE_BAU + 0.3);
  gal.lineStyle(7, HOLZ_DUNKEL);
  for (const seite of [-1, 1]) for (let i = 1; i <= 4; i++) {
    const aussen = x + seite * (sk(galerie) + (gb - x - sk(galerie)) * i / 4);
    gal.beginPath().moveTo(aussen, galerie + 10).lineTo(x + seite * sk(galerie + W.k(2.4)), galerie + W.k(2.4)).strokePath();
  }
  gal.fillStyle(HOLZ).fillRect(gv, galerie, gb - gv, 14);
  gal.fillStyle(HOLZ_DUNKEL);
  for (let fx = gv + 20; fx < gb; fx += 24) gal.fillRect(fx, galerie, 2, 14);
  gal.lineStyle(3, SCHWARZ).strokeRect(gv, galerie, gb - gv, 14);
  const gh = W.k(1.0);
  gal.fillStyle(WEISS).fillRect(gv, galerie - gh, gb - gv, 6).fillRect(gv, galerie - gh * 0.5, gb - gv, 4);
  for (let fx = gv; fx <= gb; fx += 32) gal.fillRect(fx - 3, galerie - gh, 6, gh);

  // Das Kreuz: vier Ruten, an der Nabe.
  const kreuz = s.add.graphics().setDepth(TIEFE_KREUZ).setPosition(x, nabe);
  const L = W.k(m.laenge), ab = W.k(FLUEGEL_AB), vorn = W.k(KANTE_VORN), hinten = W.k(KANTE_HINTEN);
  for (let nr = 0; nr < FLUEGEL_ZAHL; nr++) {
    // Fluegel nr zeigt bei Winkel 0 nach nr * 90 Grad, gegen den Uhrzeiger; y waechst nach unten.
    const a = -nr * Math.PI / 2, c = Math.cos(a), sn = Math.sin(a);
    const p = (u: number, v: number) => [u * c - v * sn, u * sn + v * c] as const;
    const viereck = (u0: number, u1: number, v0: number, v1: number) => {
      const pts = [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];
      kreuz.beginPath().moveTo(pts[0]![0], pts[0]![1]);
      for (const q of pts.slice(1)) kreuz.lineTo(q[0], q[1]);
      kreuz.closePath();
    };
    // Das Gatter (hinten, +v) mit weissen Klappen, Rahmen dunkelgruen.
    kreuz.fillStyle(GRUEN); viereck(ab, L, 6, hinten); kreuz.fillPath();
    kreuz.fillStyle(WEISS);
    for (let u = ab + 6; u + 20 < L; u += 26) { viereck(u, u + 20, 10, hinten - 5); kreuz.fillPath(); }
    // Das Windbrett vorn (-v), schmal, weiss mit gruenem Rand.
    kreuz.fillStyle(WEISS); viereck(ab, L, -vorn, -6); kreuz.fillPath();
    kreuz.lineStyle(2, GRUEN); viereck(ab, L, -vorn, -6); kreuz.strokePath();
    // Die Rute selbst, von der Nabe bis zur Spitze.
    kreuz.fillStyle(GRUEN); viereck(0, L + 6, -7, 7); kreuz.fillPath();
    kreuz.lineStyle(2, SCHWARZ); viereck(ab, L, -vorn, hinten); kreuz.strokePath();
  }
  kreuz.fillStyle(0x3a3d42).fillCircle(0, 0, 19).lineStyle(3, SCHWARZ).strokeCircle(0, 0, 19);
  kreuz.fillStyle(0x6d7177).fillCircle(0, 0, 8);
  return { kreuz, rose };
}

/**
 * DIE MUEHLE VON INNEN, aufgeschnitten: hinten Holzwaende mit Staendern, durch die Mitte die
 * Koenigswelle, oben unter der Kappe das grosse Kammrad aus Holz, an den Waenden Mehlsaecke
 * und kleine Fenster. Boeden, Waende und Tueren malen die Koop-Stellen; dies ist der Hintergrund.
 */
export function muehleInnen(g: Grafik, x: number, bis: number, boden: number, oben: number): void {
  const top = -W.k(oben), b = bis - x;
  g.fillStyle(0x5a4030).fillRect(x, top, b, boden - top);
  g.fillStyle(0x4a3426);
  for (let fx = x + 30; fx < bis; fx += 60) g.fillRect(fx, top, 4, boden - top);
  // Staender und Kopfbaender.
  g.fillStyle(HOLZ_DUNKEL);
  for (let fx = x + W.k(6); fx < bis - W.k(2); fx += W.k(9)) {
    g.fillRect(fx - 10, top, 20, boden - top);
    g.lineStyle(8, HOLZ_DUNKEL).beginPath().moveTo(fx, top + W.k(1.6)).lineTo(fx + W.k(1.6), top).strokePath();
  }
  // Kleine Fenster mit Himmel.
  for (let fx = x + W.k(4); fx < bis - W.k(3); fx += W.k(13))
    for (const fy of [boden - W.k(4.5), boden - W.k(10.5), boden - W.k(16.5)]) {
      if (fy < top + 30) continue;
      g.fillStyle(WEISS).fillRect(fx - 22, fy - 28, 44, 52);
      g.fillStyle(0x8fc5e8).fillRect(fx - 17, fy - 23, 34, 42);
      g.fillStyle(WEISS).fillRect(fx - 2, fy - 23, 4, 42).fillRect(fx - 17, fy - 4, 34, 4);
    }
  // Mehlsaecke an der Wand, unten.
  for (let fx = x + W.k(2); fx < bis - W.k(2); fx += W.k(7.5)) {
    for (const [dx, dy] of [[0, 0], [40, 0], [20, -34]] as const) {
      g.fillStyle(0xe8dcc0).fillRoundedRect(fx + dx, boden - 38 + dy, 38, 38, 10);
      g.lineStyle(2, 0x8a7a5a).strokeRoundedRect(fx + dx, boden - 38 + dy, 38, 38, 10);
    }
  }
  // Die Koenigswelle in der Mitte, oben das Kammrad mit Zaehnen.
  const mx = x + b * 0.55, ry = top + W.k(2.2);
  g.fillStyle(0x6a4a30).fillRect(mx - 14, ry, 28, boden - ry);
  g.lineStyle(3, SCHWARZ).strokeRect(mx - 14, ry, 28, boden - ry);
  const r = W.k(2.4);
  g.fillStyle(0x8a6038).fillCircle(mx, ry, r).lineStyle(4, SCHWARZ).strokeCircle(mx, ry, r);
  g.fillStyle(0x5a3a22).fillCircle(mx, ry, r - 26);
  for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12;
    g.fillStyle(0xb08850).fillRect(mx + Math.cos(a) * (r + 6) - 6, ry + Math.sin(a) * (r + 6) - 6, 12, 12);
  }
  g.lineStyle(8, 0x6a4a30);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 4;
    g.beginPath().moveTo(mx - Math.cos(a) * (r - 26), ry - Math.sin(a) * (r - 26)).lineTo(mx + Math.cos(a) * (r - 26), ry + Math.sin(a) * (r - 26)).strokePath();
  }
  g.lineStyle(5, SCHWARZ).strokeRect(x, top, b, boden - top);
}
