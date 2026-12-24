/**
 * DER WOLF IN ANDEREN FARBEN - reine Rechnung auf Bildpunkten (ADR 0048).
 *
 * Ohne Phaser und ohne Browser: Die Szene gibt die Bildpunkte des Atlas und
 * der Bereichskarte hinein und bekommt sie umgefaerbt zurueck. Dasselbe tut
 * werkzeug/fanshop-atlas.mjs fuer die Musterbilder - beide rechnen mit
 * genau diesem Code.
 *
 * WIE: Die Bereichskarte (`wolf-bereiche.png`, beim Bauen aus dem Rig
 * gezeichnet) sagt je Bildpunkt, wie viel davon Fell, Trikot oder Schuh ist:
 * Rot, Gruen, Blau. Wo ein Bereich traegt, wird die HELLIGKEIT des Atlas
 * ueber einen Verlauf in die neue Farbe uebersetzt. Die Schattierung der
 * Zeichnung bleibt damit erhalten - nur ihr Farbton wechselt.
 *
 * Warum ueber die Helligkeit: Die Raender eines Bereichs sind im Atlas mit
 * dem Nachbarn gemischt, meist mit der schwarzen Kontur. Ein Verlauf, der bei
 * Schwarz beginnt, faerbt eine halb schwarze Kante zu einer halb schwarzen
 * Kante in der neuen Farbe - ohne dass er wissen muss, wie viel Kontur darin
 * steckt.
 */

export type Rgb = readonly [number, number, number];

/** Drei Toene eines Bereichs: Schatten, Grundton, Licht. */
export interface Verlauf { readonly dunkel: string; readonly mittel: string; readonly hell: string }

export const rgb = (f: string): Rgb => {
  const m = /^#?([0-9a-f]{6})$/i.exec(f);
  if (!m) throw new Error(`Keine Farbe: ${f}`);
  const n = parseInt(m[1]!, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Helligkeit 0..255, ganzzahlig - Rec. 601 wie in kunst/ausstattung.mjs. */
const hell = (r: number, g: number, b: number): number => (77 * r + 150 * g + 29 * b) >> 8;

/**
 * Die Toene der Vorlage, an denen der Verlauf haengt. Ein Grau mit der
 * Helligkeit des alten Grundtons wird zum neuen Grundton, und so fort.
 */
export const VORLAGE = {
  fell: { dunkel: "#7C838C", mittel: "#9AA1AA", hell: "#B9BFC7" },
  trikot: { dunkel: "#8F0801", mittel: "#BF0B02", hell: "#E4675C" },
} as const satisfies Record<string, Verlauf>;

/**
 * Eine Tafel von 256 Farben: Helligkeit -> neue Farbe.
 * Stuetzpunkte: Schwarz bleibt Schwarz, die drei Toene der Vorlage werden die
 * drei neuen, Weiss bleibt Weiss. Dazwischen gerade Linien.
 */
export function tafel(vorlage: Verlauf, ziel: Verlauf): Uint8Array {
  const punkte: [number, Rgb][] = [
    [0, [0, 0, 0]],
    ...(["dunkel", "mittel", "hell"] as const).map((k): [number, Rgb] => {
      const [r, g, b] = rgb(vorlage[k]);
      return [hell(r, g, b), rgb(ziel[k])];
    }),
    [255, [255, 255, 255]],
  ];
  punkte.sort((a, b) => a[0] - b[0]);
  const t = new Uint8Array(256 * 3);
  for (let l = 0; l < 256; l++) {
    let i = 0;
    while (i < punkte.length - 2 && l > punkte[i + 1]![0]) i++;
    const [l0, c0] = punkte[i]!, [l1, c1] = punkte[i + 1]!;
    const u = l1 === l0 ? 0 : Math.min(1, Math.max(0, (l - l0) / (l1 - l0)));
    for (let k = 0; k < 3; k++) t[l * 3 + k] = Math.round(c0[k]! + (c1[k]! - c0[k]!) * u);
  }
  return t;
}

/** Was umgefaerbt wird. Fehlt ein Eintrag, bleibt der Bereich, wie er ist. */
export interface Faerbung {
  readonly fell?: Uint8Array;
  /** Gilt nur, wo zusaetzlich die Musterkarte traegt - und nur auf Fell. */
  readonly muster?: Uint8Array;
  readonly trikot?: Uint8Array;
  readonly schuh?: Uint8Array;
}

/**
 * Ab welchem Anteil ein Bildpunkt zum Bereich gehoert.
 *
 * Die Kontur ist in der gezeichneten Karte dunkelgrau (#1A1A1D), also in allen
 * drei Kanaelen gleich; werkzeug/fanshop-atlas.mjs zieht sie beim Verdichten
 * ab. Ein Bereich hebt seinen Kanal ueber die beiden anderen - erst der
 * ABSTAND zaehlt, so gilt die Rechnung mit und ohne Abziehen. Unter der
 * Schwelle ist es Kontur mit einem Hauch Farbe, und die bleibt, wie sie ist.
 */
export const SCHWELLE = 24;

/**
 * Faerbt `bild` an Ort und Stelle um. Alle drei Felder sind RGBA, gleich gross,
 * Bildpunkt fuer Bildpunkt aufeinander: Atlas, Bereichskarte, Musterkarte.
 * Die Musterkarte ist grau; ihr Rotwert sagt, wie viel Muster dort liegt.
 *
 * Ein Bereich wird VOLL umgefaerbt, sobald er traegt - nicht anteilig gemischt.
 * Anteilig blieb an jeder Kante ein Saum der alten Farbe stehen: Eine halb
 * schwarze, halb graue Kante wurde zu einem Viertel grau. Voll gefaerbt wird
 * sie richtig, weil der Verlauf bei Schwarz beginnt (siehe oben).
 */
export function faerben(bild: Uint8ClampedArray, karte: Uint8ClampedArray,
                        musterKarte: Uint8ClampedArray | null, f: Faerbung): void {
  const n = bild.length;
  for (let i = 0; i < n; i += 4) {
    if (bild[i + 3] === 0) continue;
    const kr = karte[i]!, kg = karte[i + 1]!, kb = karte[i + 2]!;
    const unten = kr < kg ? (kr < kb ? kr : kb) : (kg < kb ? kg : kb);
    const bereich = kr - unten >= SCHWELLE && kr >= kg && kr >= kb ? 1
      : kg - unten >= SCHWELLE && kg >= kb ? 2
      : kb - unten >= SCHWELLE ? 3 : 0;
    if (!bereich) continue;
    const t = bereich === 1 ? f.fell : bereich === 2 ? f.trikot : f.schuh;
    const m = bereich === 1 && f.muster && musterKarte ? musterKarte[i]! : 0;
    if (!t && m < SCHWELLE) continue;
    const l = hell(bild[i]!, bild[i + 1]!, bild[i + 2]!) * 3;
    if (m < SCHWELLE || !f.muster) {
      bild[i] = t![l]!; bild[i + 1] = t![l + 1]!; bild[i + 2] = t![l + 2]!;
      continue;
    }
    // Am Rand eines Flecks die beiden Verlaeufe mischen: Beide faerben
    // denselben Fellpunkt, die Mischung ist also richtig, nicht verwaschen.
    const a = m / 255, mu = f.muster;
    for (let k = 0; k < 3; k++) {
      const grund = t ? t[l + k]! : bild[i + k]!;
      bild[i + k] = Math.round(grund * (1 - a) + mu[l + k]! * a);
    }
  }
}

// --- ARTIKEL AM KOPF ---------------------------------------------------------

/** Affine Abbildung wie in Canvas und SVG: x' = a x + c y + e, y' = b x + d y + f. */
export type Matrix = readonly [number, number, number, number, number, number];

export const mal = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

/**
 * Wo das Bild eines Kopf-Artikels in einem Atlasbild liegt.
 *
 * `kopf` bildet Rig-Koordinaten des Kopfes in Ruhe auf Bildpunkte der Kachel
 * ab (aus `wolf-kopf.json`). Das Artikelbild ist mit `massstab` Bildpunkten je
 * Rig-Einheit ab der Ecke `ecke` gezeichnet. Ergebnis: die Matrix, mit der das
 * Artikelbild in die Kachel gezeichnet wird (Canvas `setTransform`).
 */
export function artikelLage(kopf: Matrix, ecke: { x: number; y: number }, massstab: number): Matrix {
  return mal(kopf, [1 / massstab, 0, 0, 1 / massstab, ecke.x, ecke.y]);
}
