/**
 * MEDAILLEN UND DAS BILD FUER PUNKTE (ADR 0067).
 *
 * Eine Medaille mit Band, in Code gezeichnet: Bronze, Silber, Gold, Platin
 * oder leer (grau und hohl - noch nicht erreicht). Gezeichnet mit Phaser-
 * Graphics, nicht als Textur: So bleibt sie in jeder Zeichenstufe scharf
 * (ADR 0057), auch wenn sie zum Huepfen gross gezogen wird.
 *
 * Wer sie braucht:
 *   - die Pokalanzeige oben links (spiel/pokal-anzeige.ts): eine Medaille an
 *     jeder Marke statt der drei Striche,
 *   - die Levelauswahl: die Medaillenplaetze je Level,
 *   - ueberall, wo Punkte fuer den Fanshop stehen: die goldene Medaille ist
 *     DAS Bild fuer Punkte. Punkte gibt es fuer Medaillen (logik/fanshop.ts,
 *     RANGPUNKTE) - darum dasselbe Bild, und nicht mehr ein Ball im Laden
 *     und ein Pokal im Spiel.
 */
import Phaser from "phaser";
import type { Rang } from "../logik/erfolge.js";

export type Medaillenart = Rang;

/** Flaeche, Rand und Glanz je Metall. */
export const MEDAILLE: Readonly<Record<Medaillenart, { flaeche: number; rand: number; glanz: number }>> = {
  bronze: { flaeche: 0xd4813e, rand: 0x8c4a1c, glanz: 0xf4c08a },
  silber: { flaeche: 0xc9ced6, rand: 0x6f7680, glanz: 0xfafbfd },
  gold: { flaeche: 0xf2c230, rand: 0xb07d0c, glanz: 0xfff0a0 },
  platin: { flaeche: 0xe6f0fa, rand: 0x7b95b3, glanz: 0xffffff },
};
/** Die Schrift dazu, z. B. fuer "Gold!": die helle Flaeche des Metalls. */
export const MEDAILLE_TEXT: Readonly<Record<Medaillenart, string>> = {
  bronze: "#e8995a", silber: "#eef0f3", gold: "#ffd23f", platin: "#f4f8ff",
};

const SCHWARZ = 0x18181b, BAND_HELL = 0xbf0b02, BAND_DUNKEL = 0x8f0801, LEER = 0x2b2f36;

/** Ein Stern mit `zacken` Spitzen um (x, y): aussen ra, innen ri. */
export function sternPunkte(x: number, y: number, ra: number, ri: number, zacken = 5, drehung = -Math.PI / 2): Phaser.Math.Vector2[] {
  return Array.from({ length: zacken * 2 }, (_, i) => {
    const w = drehung + (i * Math.PI) / zacken, r = i % 2 ? ri : ra;
    return new Phaser.Math.Vector2(x + Math.cos(w) * r, y + Math.sin(w) * r);
  });
}

/**
 * Malt eine Medaille in `g`: die Scheibe mit Halbmesser `r` um (x, y), das
 * Band darueber bis 2,4 r hinauf. `art` null: leer - grau und hohl.
 */
export function medailleMalen(g: Phaser.GameObjects.Graphics, art: Medaillenart | null, r: number, x = 0, y = 0): Phaser.GameObjects.Graphics {
  const linie = Math.max(1, r * 0.2);
  const streifen = (seite: -1 | 1) => [
    new Phaser.Math.Vector2(x + seite * 1.05 * r, y - 2.4 * r), new Phaser.Math.Vector2(x + seite * 0.2 * r, y - 2.4 * r),
    new Phaser.Math.Vector2(x - seite * 0.45 * r, y - 0.6 * r), new Phaser.Math.Vector2(x + seite * 0.35 * r, y - 0.6 * r),
  ];
  if (!art) {
    // Hohl: Band und Scheibe als dunkler Schatten wie der graue Pokal, der Ring hell - "hier kommt noch eine hin".
    for (const s of [-1, 1] as const) g.fillStyle(LEER, 0.45).fillPoints(streifen(s), true);
    g.fillStyle(LEER, 0.45).fillCircle(x, y, r);
    g.lineStyle(linie, 0xffffff, 0.75).strokeCircle(x, y, r - linie / 2);
    return g;
  }
  const m = MEDAILLE[art];
  // Das Band: links dunkler, rechts heller, das rechte liegt oben - wie gefaltet.
  g.lineStyle(linie, SCHWARZ, 1);
  g.fillStyle(BAND_DUNKEL).fillPoints(streifen(-1), true).strokePoints(streifen(-1), true);
  g.fillStyle(BAND_HELL).fillPoints(streifen(1), true).strokePoints(streifen(1), true);
  // Die Scheibe: Rand, Flaeche, ein Stern im Rand-Ton, ein Glanz oben links.
  g.fillStyle(m.rand).fillCircle(x, y, r);
  g.fillStyle(m.flaeche).fillCircle(x, y, r * 0.74);
  g.fillStyle(m.rand).fillPoints(sternPunkte(x, y + r * 0.04, r * 0.5, r * 0.22), true);
  g.fillStyle(m.glanz, 0.9).fillCircle(x - r * 0.34, y - r * 0.36, r * 0.16);
  g.lineStyle(linie, SCHWARZ, 1).strokeCircle(x, y, r);
  // Platin funkelt - wie am Pokal im Spiel, solange kein Ball verloren ist.
  if (art === "platin") {
    const funke = sternPunkte(x + 0.85 * r, y - 0.8 * r, 0.75 * r, 0.2 * r, 4, 0);
    g.fillStyle(0xffffff).fillPoints(funke, true).lineStyle(Math.max(1, linie * 0.6), SCHWARZ, 1).strokePoints(funke, true);
  }
  return g;
}

/** Eine Medaille als eigenes Ding, gezeichnet um (0, 0) - zum Verschieben, Skalieren, Huepfen. */
export function medaille(szene: Phaser.Scene, x: number, y: number, r: number, art: Medaillenart | null): Phaser.GameObjects.Graphics {
  return medailleMalen(szene.add.graphics({ x, y }), art, r);
}

/**
 * Eine Medaille, die man ZUSAMMEN geholt hat (ADR 0078): dieselbe Medaille,
 * unten rechts ein kleines Schild mit einer 2 - wie "Zu zweit" im Menue.
 * So sieht man auf der Kachel, dass sie Punkte gebracht hat, aber nicht allein
 * geholt ist.
 */
export function medailleZusammen(szene: Phaser.Scene, x: number, y: number, r: number, art: Medaillenart): Phaser.GameObjects.Container {
  const rs = Math.max(6, r * 0.7), sx = r * 0.8, sy = r * 0.75;
  const schild = szene.add.graphics().fillStyle(SCHWARZ).fillCircle(sx, sy, rs)
    .lineStyle(Math.max(1, rs * 0.25), 0xffffff, 1).strokeCircle(sx, sy, rs);
  const zwei = szene.add.text(sx, sy, "2", { fontFamily: "system-ui, sans-serif", fontSize: `${Math.round(rs * 1.45)}px`,
    fontStyle: "bold", color: "#ffffff" }).setOrigin(0.5, 0.52);
  return szene.add.container(x, y, [medailleMalen(szene.add.graphics(), art, r), schild, zwei]);
}

/** Hoehe einer Medaille mit Band, vom oberen Bandende bis unter die Scheibe. */
export const medailleHoehe = (r: number): number => 3.4 * r;

/**
 * DAS PUNKTE-BILD MIT ZAHL: goldene Medaille, daneben die Zahl. Fuer jede
 * Stelle, die einen Kontostand zeigt (Fanshop, Levelende, die Fanshop-Kachel
 * im Hauptmenue).
 *
 * `x`, `y`: die Mitte des Ganzen. `hoehe`: so hoch wird die Medaille samt
 * Band; die Schrift richtet sich danach. Die Zahl laesst sich spaeter ueber
 * `zahl.setText` aendern (z. B. hochzaehlen) - `neuMitte()` rueckt danach
 * beides wieder in die Mitte.
 */
export interface PunkteBild {
  readonly ding: Phaser.GameObjects.Container;
  readonly medaille: Phaser.GameObjects.Graphics;
  readonly zahl: Phaser.GameObjects.Text;
  neuMitte(): void;
}

export function punkteBild(szene: Phaser.Scene, x: number, y: number, punkte: number | string,
                           { hoehe = 44, farbe = "#18181b", rand = "" }: { hoehe?: number; farbe?: string; rand?: string } = {}): PunkteBild {
  const r = hoehe / 3.4, abstand = r * 0.5;
  // Die Scheibe sitzt unten, das Band reicht nach oben: Mittig ist die Mitte von Band und Scheibe.
  const m = medaille(szene, 0, 0.7 * r, r, "gold");
  const zahl = szene.add.text(0, 0, String(punkte), {
    fontFamily: "system-ui, sans-serif", fontSize: `${Math.round(hoehe * 0.72)}px`, fontStyle: "bold", color: farbe,
    ...(rand ? { stroke: rand, strokeThickness: Math.max(3, Math.round(hoehe / 9)) } : {}),
  }).setOrigin(0, 0.5).setName("zahl");
  const ding = szene.add.container(x, y, [m, zahl]);
  const neuMitte = (): void => {
    const breite = 2.1 * r + abstand + zahl.width;
    m.setX(-breite / 2 + 1.05 * r);
    zahl.setX(-breite / 2 + 2.1 * r + abstand);
  };
  neuMitte();
  return { ding, medaille: m, zahl, neuMitte };
}
