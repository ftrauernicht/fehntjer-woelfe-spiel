/**
 * WAS NUR DASTEHT - Haeuser, Laternen und Tiere aus der Gegend (ADR 0053, "An der Schleuse" und
 * "Im Wallheckenland").
 *
 * Gemalt nach dem, was an der Schleuse Westgrossefehn steht
 * (wissen/2026-12-24-schleuse-westgrossefehn.md): das Backsteinhaus mit der
 * Uhr im Giebel, alte Laternen am Kanal, die rote Scheune des Museums mit
 * Ziegeldach, Kiebitze in den Wiesen am Fehntjer Tief. Nichts davon traegt
 * oder haelt auf; alles liegt hinter dem Weg. Kein echter Name: Am Museum
 * steht nur "Museum" (Betreiber, 24.12.2026).
 *
 * Aus Strackholt (wissen/2026-12-30-wallhecken-strackholt.md): das Glockenhaus der Barbara-
 * Kirche, ein Gulfhof aus rotem Klinker, aufgeschnitten, Kuehe hinter dem Weidezaun.
 *
 * Die Kiebitze fliegen auf, wenn ein Wolf nah kommt, und setzen sich wieder.
 * Das ist reine Anzeige aus dem Abstand: kein Stand, nichts in der Pruefsumme.
 */
import Phaser from "phaser";
import type { Level } from "../logik/level.js";
import * as W from "../logik/werte.js";
import { muehleInnen } from "./muehle-bild.js";

type Grafik = Phaser.GameObjects.Graphics;

const TIEFE_HAUS = -2.6, TIEFE_DING = -1.4;
const STEIN = 0x9b3b2a, STEIN_DUNKEL = 0x6e2a1f, FUGE = 0xd9c9b0, DACH_GRAU = 0x3f4650, DACH_ROT = 0xc0582f;
const WEISS = 0xf4f1ea, SCHWARZ = 0x18181b, HOLZ = 0x7a5232, HOLZ_DUNKEL = 0x4e3420;

/** Ein Kiebitz im Bild: wo er sitzt, und seine Grafik. */
export interface Kiebitz { x: number; y: number; bild: Grafik; blick: 1 | -1 }

/** Alles aus `BAUTEN` malen. Gibt die Kiebitze zurueck - die bewegen sich. */
export function bautenMalen(s: Phaser.Scene, level: Level, boden: number): Kiebitz[] {
  const voegel: Kiebitz[] = [];
  for (const [i, [xk, art, bis]] of (level.BAUTEN ?? []).entries()) {
    const x = W.k(xk);
    if (art === "verlaatshus") verlaatshus(s.add.graphics().setDepth(TIEFE_HAUS), x, boden, s);
    else if (art === "laterne") laterne(s.add.graphics().setDepth(TIEFE_DING), x, boden);
    else if (art === "museum") museum(s.add.graphics().setDepth(TIEFE_HAUS), x, W.k(bis ?? xk + 20), boden);
    else if (art === "glockenhaus") glockenhaus(s.add.graphics().setDepth(TIEFE_HAUS), x, boden);
    else if (art === "gulfhof") gulfhof(s.add.graphics().setDepth(TIEFE_HAUS), x, W.k(bis ?? xk + 30), boden);
    else if (art === "kuh") kuh(s.add.graphics().setDepth(TIEFE_HAUS + 0.1), x, boden, i % 2 ? -1 : 1);
    else if (art === "weide") weidezaun(s.add.graphics().setDepth(TIEFE_HAUS + 0.2), x, W.k(bis ?? xk + 10), boden);
    else if (art === "muellerhaus") muellerhaus(s.add.graphics().setDepth(TIEFE_HAUS), x, W.k(bis ?? xk + 10), boden);
    else if (art === "muehle-innen") muehleInnen(s.add.graphics().setDepth(TIEFE_HAUS - 0.2), x, W.k(bis ?? xk + 40), boden, level.OBEN ?? 0);
    else {
      const bild = s.add.graphics().setDepth(TIEFE_DING + 0.2);
      voegel.push({ x, y: boden - 4, bild, blick: i % 2 ? -1 : 1 });
    }
  }
  kiebitzeStellen(voegel, [], 0);
  return voegel;
}

/** Fluegelschlaege je Sekunde: Kiebitze schlagen langsam und tief. */
const SCHLAEGE = 3.5;

/**
 * Die Kiebitze nach dem Abstand zum naechsten Wolf: Unter dreieinhalb Kacheln
 * fliegen sie auf, je naeher, desto hoeher; die Fluegel schlagen nach der Uhr,
 * stufenlos von ganz oben (1) bis ganz unten (-1).
 */
export function kiebitzeStellen(voegel: readonly Kiebitz[], woelfe: readonly number[], uhr: number): void {
  for (const v of voegel) {
    const d = woelfe.reduce((m, x) => Math.min(m, Math.abs(x - v.x)), Infinity);
    const auf = Math.max(0, Math.min(1, (W.k(3.5) - d) / W.k(2)));
    // Jeder Vogel mit eigenem Takt (nach seinem Platz), damit ein Schwarm nicht im Gleichschritt schlaegt.
    const schlag = auf > 0 ? Math.sin((uhr * SCHLAEGE + v.x / 97) * 2 * Math.PI) : 0;
    kiebitz(v.bild.clear(), v.blick, auf, schlag);
    v.bild.setPosition(v.x, v.y - auf * W.k(2.6));
  }
}

const KIEBITZ_DUNKEL = 0x1d2b25, KIEBITZ_ORANGE = 0xd86b3a;

/**
 * Schwarzgruener Ruecken, weisser Bauch, die Holle am Hinterkopf; fliegend mit
 * einem breiten, runden Fluegel, der an der Schulter haengt.
 *
 * Von der Seite gesehen dreht sich der Fluegel um die Schulter: Oben und unten
 * zeigt er seine volle Flaeche, waagerecht nur die Kante. Darum waechst er aus
 * der Schulter nach oben oder unten heraus (`schlag` 1 bis -1) und bleibt immer
 * mit dem Ruecken verbunden. Bis Dezember 2026 war er eine lose Ellipse, die
 * 12 px ueber oder unter den Koerper sprang: oben mit Himmel dazwischen, unten
 * wie eine zweite Haelfte des Vogels - "das Muster passt nicht".
 */
function kiebitz(g: Grafik, blick: 1 | -1, auf: number, schlag: number): void {
  const b = blick;
  g.fillStyle(WEISS).fillEllipse(0, -12, 30, 16);
  g.fillStyle(KIEBITZ_DUNKEL).fillEllipse(-3 * b, -16, 30, 10).fillCircle(12 * b, -22, 7);
  g.fillStyle(WEISS).fillCircle(14 * b, -20, 3);
  g.fillStyle(KIEBITZ_ORANGE).fillTriangle(18 * b, -23, 18 * b, -20, 24 * b, -21);
  if (auf > 0) kiebitzFluegel(g, b, schlag);
  else g.lineStyle(2, KIEBITZ_ORANGE).beginPath().moveTo(-2, -5).lineTo(-3, 4).moveTo(3, -5).lineTo(4, 4).strokePath();
  // Die Holle zuletzt: zwei duenne Federn nach hinten oben. Sie ist das Kennzeichen
  // des Kiebitz und soll auch ueber dem erhobenen Fluegel zu sehen sein.
  g.lineStyle(2, KIEBITZ_DUNKEL).beginPath().moveTo(8 * b, -27).lineTo(-2 * b, -36).moveTo(9 * b, -26).lineTo(0, -33).strokePath();
}

/**
 * Umriss des Fluegels: [x, Anteil] von der vorderen Schulter ueber die nach hinten
 * gezogene, runde Spitze zur hinteren Schulter. Der Anteil sagt, wie weit der Punkt
 * aus der Schulter heraussteht (1 = Spitze).
 */
const FLUEGEL: ReadonlyArray<readonly [x: number, anteil: number]> = [
  [5, 0], [2, 0.45], [-3, 0.8], [-8, 0.98], [-14, 1.02], [-19, 0.92], [-21, 0.72], [-18, 0.4], [-13, 0],
];

/**
 * Der Fluegel als Vieleck von der Schulter aus. `u` ist, wie weit er aus der
 * Schulter heraussteht (oben positiv); ganz waagerecht bleibt ein schmaler
 * Streifen auf dem Ruecken. Zeigt er seine Flaeche, schaut unter der Spitze ein
 * weisser Rand hervor: die hellen Enden der Handschwingen. Nur die Spitze, nicht
 * der ganze Umriss liegt weiss darunter - sonst blitzt an der Schulter, wo beide
 * Kanten aufeinanderliegen, die Kantenglaettung weiss durch.
 */
function kiebitzFluegel(g: Grafik, b: 1 | -1, schlag: number): void {
  const s = -18, u = 24 * schlag, kante = 3 * (Math.sign(u) || 1), flach = Math.abs(schlag) <= 0.35;
  const punkte = (k: number, ab = 0): number[] => FLUEGEL.filter(([, a]) => a >= ab)
    .flatMap(([x, a]) => [x * b, a === 0 ? s + kante / 1.5 : s - a * k * u - kante]);
  if (!flach) flaeche(g.fillStyle(WEISS), punkte(1, 0.7));
  flaeche(g.fillStyle(KIEBITZ_DUNKEL), punkte(flach ? 1 : 0.86));
}

/** Ein Vieleck aus x, y, x, y ... fuellen. */
function flaeche(g: Grafik, xy: readonly number[]): void {
  g.beginPath().moveTo(xy[0]!, xy[1]!);
  for (let i = 2; i < xy.length; i += 2) g.lineTo(xy[i]!, xy[i + 1]!);
  g.closePath().fillPath();
}

/** Ein Verband aus Backstein in einem Rechteck. */
function mauer(g: Grafik, x: number, y: number, b: number, h: number, stein = STEIN): void {
  g.fillStyle(FUGE).fillRect(x, y, b, h);
  g.fillStyle(stein);
  for (let r = 0, ry = y; ry < y + h; r++, ry += 12)
    for (let sx = x - (r % 2 ? 12 : 0); sx < x + b; sx += 24) {
      const a = Math.max(x, sx + 1), e = Math.min(x + b, sx + 23);
      if (e > a) g.fillRect(a, ry + 1, e - a, Math.min(10, y + h - ry - 1));
    }
}

/** Ein weisses Sprossenfenster. */
function fenster(g: Grafik, x: number, y: number, b: number, h: number): void {
  g.fillStyle(WEISS).fillRect(x - 4, y - 4, b + 8, h + 8);
  g.fillStyle(0x6e8ea0).fillRect(x, y, b, h);
  g.fillStyle(WEISS).fillRect(x + b / 2 - 2, y, 4, h).fillRect(x, y + h / 2 - 2, b, 4);
}

/**
 * DAS HAUS AM VERLAAT: Backstein, dunkles Ziegeldach mit weissem Traufbrett,
 * eine runde Uhr im Giebel, Hortensien davor (Foto Mai 2025).
 */
function verlaatshus(g: Grafik, x: number, boden: number, s: Phaser.Scene): void {
  const b = W.k(8), wand = W.k(3.3), first = W.k(2.9), giebel = W.k(3.2);
  mauer(g, x, boden - wand, b, wand);
  // Der Giebel links, ein Dreieck aus Stein, und das Dach dahinter.
  flaeche(g.fillStyle(DACH_GRAU), [x + giebel / 2, boden - wand - first, x + b + 20, boden - wand - first, x + b + 30, boden - wand + 4, x + giebel, boden - wand + 4]);
  g.fillStyle(0x323840);
  for (let ry = boden - wand - first + 14; ry < boden - wand; ry += 14) g.fillRect(x + giebel * 0.7, ry, b - giebel * 0.7 + 16, 3);
  const giebelG = s.add.graphics().setDepth(TIEFE_HAUS + 0.05);
  giebelG.fillStyle(FUGE).fillTriangle(x - 8, boden - wand + 2, x + giebel + 8, boden - wand + 2, x + giebel / 2, boden - wand - first - 6);
  giebelG.fillStyle(STEIN);
  for (let ry = boden - wand - first + 6; ry < boden - wand; ry += 12) {
    const t = (ry - (boden - wand - first)) / first, halb = (giebel / 2 + 6) * t;
    giebelG.fillRect(x + giebel / 2 - halb + 2, ry, 2 * halb - 4, 10);
  }
  giebelG.lineStyle(7, WEISS).beginPath().moveTo(x - 10, boden - wand + 4).lineTo(x + giebel / 2, boden - wand - first - 8)
    .lineTo(x + giebel + 10, boden - wand + 4).strokePath();
  // Die Uhr im Giebel.
  const ux = x + giebel / 2, uy = boden - wand - first * 0.42;
  giebelG.fillStyle(WEISS).fillCircle(ux, uy, 15).lineStyle(3, SCHWARZ).strokeCircle(ux, uy, 15);
  giebelG.lineStyle(3, SCHWARZ).beginPath().moveTo(ux, uy).lineTo(ux, uy - 10).moveTo(ux, uy).lineTo(ux + 7, uy + 2).strokePath();
  // Fenster, gruene Tuer, Schornstein, Hortensien.
  fenster(g, x + 22, boden - wand + 26, 34, 46);
  fenster(g, x + giebel + 30, boden - wand + 26, 34, 46);
  fenster(g, x + b - 70, boden - wand + 26, 34, 46);
  g.fillStyle(0x24503a).fillRect(x + giebel + 96, boden - W.k(2.2), 40, W.k(2.2)).lineStyle(3, WEISS).strokeRect(x + giebel + 96, boden - W.k(2.2), 40, W.k(2.2));
  g.fillStyle(STEIN_DUNKEL).fillRect(x + b - 80, boden - wand - first + 10, 22, 40);
  for (const [hx, f] of [[x + 10, 0xe7b8d4], [x + 48, 0xf3f0f5], [x + giebel + 40, 0xe7b8d4]] as const) {
    g.fillStyle(0x3f7a3a).fillEllipse(hx + 18, boden - 14, 52, 30);
    for (let k = 0; k < 4; k++) g.fillStyle(f).fillCircle(hx + 6 + k * 10, boden - 24 - (k % 2) * 6, 8);
  }
}

/** Eine alte Laterne am Kanal: dunkelgruener Mast, Bogen, Leuchte mit hellem Glas. */
function laterne(g: Grafik, x: number, boden: number): void {
  const h = W.k(3.4);
  g.fillStyle(0x24503a).fillRect(x - 4, boden - h, 8, h).fillRect(x - 9, boden - 14, 18, 14);
  g.fillStyle(SCHWARZ).fillTriangle(x - 16, boden - h - 4, x + 16, boden - h - 4, x, boden - h - 22)
    .fillRect(x - 12, boden - h - 4, 24, 6);
  g.fillStyle(0xf5e7a8).fillRect(x - 10, boden - h + 2, 20, 26);
  g.fillStyle(SCHWARZ).fillRect(x - 13, boden - h + 26, 26, 6).fillRect(x - 1, boden - h + 2, 2, 24);
}

/**
 * DIE SCHEUNE DES MUSEUMS, aufgeschnitten: hinten die Backsteinwand, oben das rote
 * Ziegeldach, drinnen, was ein Fehnmuseum zeigt - Torfkarren, Spaten, ein Schiffsmodell.
 * Das gruene Tor (spiel/koop-stellen.ts) steht vorn links im Giebel.
 */
function museum(g: Grafik, x: number, bis: number, boden: number): void {
  const wand = W.k(5), first = W.k(3.4);
  mauer(g, x, boden - wand, bis - x, wand, 0x8a3526);
  g.fillStyle(0x000000, 0.28).fillRect(x, boden - wand, bis - x, wand);
  // Dach: rote Ziegel, Walm zu beiden Seiten.
  flaeche(g.fillStyle(DACH_ROT), [x - 40, boden - wand + 6, x + W.k(2.5), boden - wand - first, bis - W.k(2.5), boden - wand - first, bis + 40, boden - wand + 6]);
  g.fillStyle(0x9e4424);
  for (let ry = boden - wand - first + 16; ry < boden - wand; ry += 16) {
    // Die Ziegelreihen enden an den Walmkanten: dort, wo das Dach auf dieser Hoehe aufhoert.
    const t = (boden - wand + 6 - ry) / (first + 6), ein = t * (W.k(2.5) + 40);
    g.fillRect(x - 40 + ein, ry, bis - x + 80 - 2 * ein, 3);
  }
  g.lineStyle(6, WEISS).beginPath().moveTo(x - 40, boden - wand + 6).lineTo(bis + 40, boden - wand + 6).strokePath();
  // Ein Rundbogenfenster in der Rueckwand, wie im Giebel der Scheune.
  for (let fx = x + W.k(5); fx < bis - W.k(3); fx += W.k(7)) {
    g.fillStyle(WEISS).fillCircle(fx, boden - wand + 46, 22).fillRect(fx - 22, boden - wand + 46, 44, 40);
    g.fillStyle(0x6e8ea0).fillCircle(fx, boden - wand + 46, 17).fillRect(fx - 17, boden - wand + 46, 34, 36);
  }
  // Drinnen: Torfspaten an der Wand, ein Torfkarren, ein Schiffsmodell auf dem Bord.
  for (let i = 0; i < 3; i++) {
    const sx = x + W.k(3) + i * 26;
    g.fillStyle(HOLZ).fillRect(sx, boden - W.k(3.6), 5, 70);
    g.fillStyle(0x8f9aa3).fillRect(sx - 6, boden - W.k(3.6) + 66, 17, 24);
  }
  const kx = x + W.k(9);
  g.fillStyle(HOLZ).fillRect(kx, boden - 46, 70, 26).fillRect(kx + 64, boden - 66, 8, 40);
  g.fillStyle(0x3a2618).fillRect(kx + 6, boden - 56, 58, 12);
  g.fillStyle(SCHWARZ).fillCircle(kx + 12, boden - 14, 13).fillStyle(HOLZ_DUNKEL).fillCircle(kx + 12, boden - 14, 7);
  const mx = bis - W.k(7);
  g.fillStyle(HOLZ_DUNKEL).fillRect(mx - 20, boden - W.k(3.1), 130, 8);
  flaeche(g.fillStyle(0x2d2a26), [mx, boden - W.k(3.1) - 22, mx + 90, boden - W.k(3.1) - 22, mx + 76, boden - W.k(3.1), mx + 12, boden - W.k(3.1)]);
  g.fillStyle(HOLZ).fillRect(mx + 44, boden - W.k(3.1) - 80, 4, 58);
  g.fillStyle(0xc8a46a).fillTriangle(mx + 48, boden - W.k(3.1) - 78, mx + 48, boden - W.k(3.1) - 30, mx + 82, boden - W.k(3.1) - 30);
}

/**
 * DAS GLOCKENHAUS DER BARBARA-KIRCHE in Strackholt: vier Pfeiler aus altem Backstein, dazwischen
 * drei Glocken, oben ein graues Ziegeldach zwischen zwei Giebelmauern, auf dem First eine Kugel
 * mit Kreuz und Schwan. Es steht frei neben der Kirche.
 */
function glockenhaus(g: Grafik, x: number, boden: number): void {
  const b = W.k(4.4), h = W.k(3.2), dach = W.k(1.7), oben = boden - h;
  mauer(g, x, oben, b, h, 0x8c4a3a);
  g.fillStyle(0x000000, 0.15).fillRect(x, oben, b, h);
  // Drei Oeffnungen zwischen den Pfeilern, darin die Glocken; unten Spitzbogen im Mauerwerk.
  const w = (b - 4 * 20) / 3;
  for (let k = 0; k < 3; k++) {
    const ox = x + 20 + k * (w + 20);
    g.fillStyle(0x3b2a26).fillRect(ox, oben + 8, w, h * 0.46);
    const gx = ox + w / 2, gy = oben + 22;
    g.fillStyle(0x4a4a44).fillRect(gx - 2, oben + 8, 4, 14);
    flaeche(g.fillStyle(0x6d6a5c), [gx - 9, gy, gx + 9, gy, gx + 18, gy + 34, gx - 18, gy + 34]);
    g.fillStyle(0x55524a).fillRect(gx - 20, gy + 32, 40, 5);
    g.lineStyle(3, 0xe4d6c2).beginPath().arc(ox + w / 2, oben + h * 0.86, w * 0.36, Math.PI, 0).strokePath();
  }
  // Dach zwischen den Giebelmauern, die Mauern ein Stueck hoeher.
  flaeche(g.fillStyle(DACH_GRAU), [x + 4, oben + 2, x + b - 4, oben + 2, x + b - 10, oben - dach, x + 10, oben - dach]);
  g.fillStyle(0x323840);
  for (let ry = oben - dach + 12; ry < oben; ry += 12) g.fillRect(x + 8, ry, b - 16, 3);
  g.fillStyle(0x7c3f31).fillRect(x - 4, oben - dach - 12, 14, dach + 14).fillRect(x + b - 10, oben - dach - 12, 14, dach + 14);
  g.fillStyle(0xd9b44a).fillCircle(x + b / 2, oben - dach - 10, 7);
  g.lineStyle(3, 0xbfa24a).beginPath().moveTo(x + b / 2, oben - dach - 16).lineTo(x + b / 2, oben - dach - 52)
    .moveTo(x + b / 2 - 10, oben - dach - 36).lineTo(x + b / 2 + 10, oben - dach - 36).strokePath();
  // Der Schwan als Wetterfahne.
  g.fillStyle(0xe8d27a).fillEllipse(x + b / 2 + 4, oben - dach - 58, 18, 8).fillRect(x + b / 2 - 4, oben - dach - 72, 3, 14).fillCircle(x + b / 2 - 3, oben - dach - 73, 3);
}

/**
 * EIN GULFHOF AUS ROTEM KLINKER, aufgeschnitten: links die grosse Scheune unter dem roten Dach, die
 * Tuer im Giebel malt spiel/koop-stellen.ts. Drinnen Staender, Heu und zwei Kaelber hinter einer
 * Latte. Rechts das Wohnhaus mit weissen Sprossenfenstern und weissem Ortgang, wie in Strackholt.
 * Nichts davon traegt: Heuboden und Heuballen stehen in den Leveldaten.
 */
function gulfhof(g: Grafik, x: number, bis: number, boden: number): void {
  const wohn = W.k(11), scheune = bis - wohn, wand = W.k(5.4), first = W.k(4.6);
  mauer(g, x, boden - wand, scheune - x, wand, 0x8a3526);
  g.fillStyle(0x000000, 0.32).fillRect(x, boden - wand, scheune - x, wand);
  // Das Dach der Scheune: tief und rot, mit Ziegelreihen.
  flaeche(g.fillStyle(DACH_ROT), [x - 30, boden - wand + 8, x + W.k(3), boden - wand - first, scheune + 20, boden - wand - first, scheune + 20, boden - wand + 8]);
  g.fillStyle(0x9e4424);
  for (let ry = boden - wand - first + 16; ry < boden - wand; ry += 16) {
    const t = (boden - wand + 8 - ry) / (first + 8);
    g.fillRect(x - 30 + t * (W.k(3) + 30), ry, scheune + 50 - x - t * (W.k(3) + 30), 3);
  }
  g.lineStyle(6, WEISS).beginPath().moveTo(x - 30, boden - wand + 8).lineTo(scheune + 20, boden - wand + 8).strokePath();
  // Staender und Rahmholz der Gulf, oben Heu.
  g.fillStyle(HOLZ_DUNKEL);
  for (let fx = x + W.k(2.5); fx < scheune - W.k(1); fx += W.k(6)) g.fillRect(fx, boden - wand + 10, 14, wand - 10);
  g.fillRect(x, boden - wand + 10, scheune - x, 12);
  g.fillStyle(0xc9a54c).fillEllipse(x + W.k(5), boden - wand + 4, W.k(6), 34).fillEllipse(scheune - W.k(6), boden - wand + 2, W.k(7), 30);
  // Zwei Kaelber hinter einer Latte, ganz hinten.
  const kx = x + W.k(11);
  kuhMalen(g, kx, boden - 6, 0.62, 1);
  kuhMalen(g, kx + W.k(2.2), boden - 6, 0.6, -1);
  g.fillStyle(HOLZ).fillRect(kx - 30, boden - 46, W.k(3.6), 8).fillRect(kx - 30, boden - 24, W.k(3.6), 8);
  g.fillStyle(HOLZ_DUNKEL).fillRect(kx - 30, boden - 54, 8, 54).fillRect(kx - 30 + W.k(3.6) - 8, boden - 54, 8, 54);
  // Das Wohnhaus: Klinker, weisse Fenster, Tuer, rotes Dach mit weissem Ortgang zur Strasse.
  const wh = W.k(3.6), wx = scheune;
  mauer(g, wx, boden - wh, wohn, wh);
  flaeche(g.fillStyle(DACH_ROT), [wx - 10, boden - wh + 4, wx + W.k(2), boden - wh - W.k(2.8), wx + wohn - W.k(2), boden - wh - W.k(2.8), wx + wohn + 14, boden - wh + 4]);
  g.fillStyle(0x9e4424);
  for (let ry = boden - wh - W.k(2.8) + 14; ry < boden - wh; ry += 14) g.fillRect(wx + W.k(1), ry, wohn - W.k(2), 3);
  g.lineStyle(6, WEISS).beginPath().moveTo(wx + wohn + 14, boden - wh + 4).lineTo(wx + wohn - W.k(2), boden - wh - W.k(2.8)).strokePath();
  g.fillStyle(STEIN_DUNKEL).fillRect(wx + wohn * 0.62, boden - wh - W.k(3.2), 22, 44);
  fenster(g, wx + 36, boden - wh + 30, 36, 50);
  fenster(g, wx + 120, boden - wh + 30, 36, 50);
  fenster(g, wx + wohn - 90, boden - wh + 30, 36, 50);
  g.fillStyle(0x24503a).fillRect(wx + 210, boden - W.k(2.3), 44, W.k(2.3)).lineStyle(3, WEISS).strokeRect(wx + 210, boden - W.k(2.3), 44, W.k(2.3));
  g.fillStyle(WEISS).fillRect(wx + 214, boden - W.k(2.3) + 6, 36, 14);
}

/** Eine schwarzbunte Kuh von der Seite, `m` gross; Fuss bei (x, boden), Blick nach `blick`. */
function kuhMalen(g: Grafik, x: number, boden: number, m: number, blick: 1 | -1): void {
  const k = (v: number) => v * m, b = blick;
  g.fillStyle(0x2a2a2a);
  for (const fx of [-34, -20, 22, 34]) g.fillRect(x + k(fx) * b - k(4), boden - k(40), k(8), k(40));
  g.fillStyle(WEISS).fillRoundedRect(x - k(46), boden - k(80), k(92), k(46), k(16));
  g.fillStyle(0x1f1f1f).fillEllipse(x - k(18) * b, boden - k(64), k(34), k(26)).fillEllipse(x + k(16) * b, boden - k(52), k(26), k(18))
    .fillEllipse(x + k(30) * b, boden - k(72), k(18), k(12));
  g.fillStyle(0xf2c4c4).fillEllipse(x - k(4) * b, boden - k(36), k(18), k(10));
  // Kopf, Ohren, Hoerner, das rosa Maul.
  const hx = x + k(54) * b, hy = boden - k(78);
  g.fillStyle(0x1f1f1f).fillRoundedRect(hx - k(14), hy - k(14), k(28), k(36), k(8));
  g.fillStyle(WEISS).fillRect(hx - k(4), hy - k(12), k(8), k(26));
  g.fillStyle(0xf2c4c4).fillEllipse(hx + k(2) * b, hy + k(22), k(26), k(14));
  g.fillStyle(0x1f1f1f).fillEllipse(hx - k(20) * b, hy - k(8), k(16), k(8));
  g.fillStyle(0xe9e2cf).fillTriangle(hx - k(6), hy - k(14), hx - k(2), hy - k(14), hx - k(8), hy - k(24));
  // Der Schwanz mit Quaste.
  g.lineStyle(k(4), 0x2a2a2a).beginPath().moveTo(x - k(46) * b, boden - k(76)).lineTo(x - k(52) * b, boden - k(40)).strokePath();
  g.fillStyle(0x1f1f1f).fillEllipse(x - k(52) * b, boden - k(36), k(8), k(14));
}

/** Eine Kuh auf der Weide, hinter dem Zaun. Sie steht und schaut; ihr geschieht nichts. */
function kuh(g: Grafik, x: number, boden: number, blick: 1 | -1): void { kuhMalen(g, x, boden - 4, 1, blick); }

/** Der Weidezaun: Holzpfaehle und zwei Draehte, von `x` bis `bis`. */
function weidezaun(g: Grafik, x: number, bis: number, boden: number): void {
  g.lineStyle(2, 0x6d747c);
  for (const y of [boden - 38, boden - 62]) g.beginPath().moveTo(x, y).lineTo(bis, y).strokePath();
  g.fillStyle(HOLZ);
  for (let px = x; px <= bis; px += W.k(2.5)) g.fillRect(px - 5, boden - 74, 10, 74);
}

/**
 * DAS MUELLERHAUS neben der Muehle: Backstein, rote Dachpfannen, weisse Fenster. Sein Dach
 * ist ein Weg hinunter (BOEDEN im Level); hier wird nur gemalt.
 */
function muellerhaus(g: Grafik, x: number, bis: number, boden: number): void {
  const wand = W.k(3.2), first = W.k(2.6), b = bis - x;
  mauer(g, x, boden - wand, b, wand);
  flaeche(g.fillStyle(DACH_ROT), [x - 24, boden - wand + 6, x + W.k(1.5), boden - wand - first, bis - W.k(1.5), boden - wand - first, bis + 24, boden - wand + 6]);
  g.fillStyle(0x9e4424);
  for (let ry = boden - wand - first + 14; ry < boden - wand; ry += 14) {
    const t = (boden - wand + 6 - ry) / (first + 6), ein = t * (W.k(1.5) + 24);
    g.fillRect(x - 24 + ein, ry, b + 48 - 2 * ein, 3);
  }
  for (let fx = x + 30; fx < bis - 60; fx += 110) fenster(g, fx, boden - wand + 30, 36, 48);
  g.fillStyle(0x24503a).fillRect(bis - 70, boden - W.k(2.2), 42, W.k(2.2)).lineStyle(3, WEISS).strokeRect(bis - 70, boden - W.k(2.2), 42, W.k(2.2));
}
