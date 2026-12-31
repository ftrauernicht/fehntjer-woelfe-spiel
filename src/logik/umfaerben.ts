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

/**
 * Drei Toene eines Bereichs: Schatten, Grundton, Licht.
 *
 * `akzent` (nur am Trikot, ADR 0095): die Farbe, die das reine Weiss im
 * Bereich annimmt - die weissen Streifen an Seite und Aermeln. Ohne `akzent`
 * bleibt Weiss weiss. Ein weisses Trikot mit weissen Streifen haette keine
 * Streifen mehr.
 */
export interface Verlauf { readonly dunkel: string; readonly mittel: string; readonly hell: string; readonly akzent?: string }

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

const hex = (c: Rgb): string => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/**
 * DERSELBE VERLAUF, DUNKLER ODER HELLER (ADR 0081): `ton` unter null mischt
 * jeden der drei Toene um diesen Anteil zu Schwarz, ueber null zu Weiss.
 * Daraus entsteht die Farbe eines Fellmusters: Es ist eine Maske, die auf
 * jeder Fellfarbe sitzt, und sein Ton ist eine Stufe dieser Fellfarbe - ein
 * blauer Wolf bekommt dunkelblaue Streifen, ein brauner dunkelbraune.
 */
export function abstufen(v: Verlauf, ton: number): Verlauf {
  const t = Math.max(-1, Math.min(1, ton)), ziel = t < 0 ? 0 : 255, a = Math.abs(t);
  const eins = (f: string): string => hex(rgb(f).map((c) => c + (ziel - c) * a) as unknown as Rgb);
  return { dunkel: eins(v.dunkel), mittel: eins(v.mittel), hell: eins(v.hell) };
}

/**
 * DIE IRIS DER VORLAGE: ein flaches Blau ohne Schatten und Licht (ADR 0071).
 * Die vier Toene der Zeichnung (#4295CD, #4A96CA, #3D97D3, #4895CA) liegen
 * hoechstens sechs Stufen auseinander; gerechnet wird mit dem haeufigsten.
 */
export const IRIS = "#4295CD";

/**
 * Ab dieser Helligkeit gilt ein Bildpunkt im Trikot als Streifen und nimmt den
 * Akzent an (Verlauf.akzent). Die Streifen der Vorlage sind reines Weiss
 * (#FFFFFF, #FEFEFE); das Brustfell daneben ist Creme (#EEECE7, Helligkeit
 * 236) und gehoert nicht zum Trikot - ein Kantenpunkt dazwischen ist dunkler.
 */
export const AKZENT_AB = 240;

/**
 * Eine Tafel von 256 Farben: Helligkeit -> neue Farbe.
 * Stuetzpunkte: Schwarz bleibt Schwarz, die drei Toene der Vorlage werden die
 * drei neuen, Weiss bleibt Weiss - oder wird der Akzent des Ziels.
 * Dazwischen gerade Linien.
 */
export function tafel(vorlage: Verlauf, ziel: Verlauf): Uint8Array {
  const punkte: [number, Rgb][] = [
    [0, [0, 0, 0]],
    ...(["dunkel", "mittel", "hell"] as const).map((k): [number, Rgb] => {
      const [r, g, b] = rgb(vorlage[k]);
      return [hell(r, g, b), rgb(ziel[k])];
    }),
    // Der Akzent erst ab AKZENT_AB: Darunter liegen Kantenpunkte, halb Trikot,
    // halb Creme vom Brustfell - die wuerden sonst zu einem farbigen Saum.
    ...(ziel.akzent ? [[AKZENT_AB, [255, 255, 255]] as [number, Rgb]] : []),
    [255, ziel.akzent ? rgb(ziel.akzent) : [255, 255, 255]],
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
  /** Die neue Farbe der Iris. Gilt, wo die Augenkarte traegt - eine eigene Karte, siehe faerben. */
  readonly augen?: Rgb;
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
 * Welcher Bereich ein Bildpunkt der Bereichskarte ist: 0 keiner, 1 Fell,
 * 2 Trikot, 3 Schuh - dieselbe Regel wie in faerben: Ein Bereich hebt
 * seinen Kanal um SCHWELLE ueber den kleinsten der drei.
 */
export function bereichAus(kr: number, kg: number, kb: number): 0 | 1 | 2 | 3 {
  const unten = kr < kg ? (kr < kb ? kr : kb) : (kg < kb ? kg : kb);
  return kr - unten >= SCHWELLE && kr >= kg && kr >= kb ? 1
    : kg - unten >= SCHWELLE && kg >= kb ? 2
    : kb - unten >= SCHWELLE ? 3 : 0;
}

/**
 * Faerbt `bild` an Ort und Stelle um. Alle Felder sind RGBA, gleich gross,
 * Bildpunkt fuer Bildpunkt aufeinander: Atlas, Bereichskarte, Musterkarte,
 * Augenkarte. Muster- und Augenkarte sind grau; ihr Rotwert sagt, wie viel
 * Muster bzw. Iris dort liegt. Ohne Bereichskarte (`karte` null, nur die
 * Augen werden gefaerbt) bleibt alles andere, wie es ist.
 *
 * Ein Bereich wird VOLL umgefaerbt, sobald er traegt - nicht anteilig gemischt.
 * Anteilig blieb an jeder Kante ein Saum der alten Farbe stehen: Eine halb
 * schwarze, halb graue Kante wurde zu einem Viertel grau. Voll gefaerbt wird
 * sie richtig, weil der Verlauf bei Schwarz beginnt (siehe oben).
 */
export function faerben(bild: Uint8ClampedArray, karte: Uint8ClampedArray | null,
                        musterKarte: Uint8ClampedArray | null, f: Faerbung,
                        augenKarte: Uint8ClampedArray | null = null): void {
  const n = bild.length;
  const augen = augenKarte && f.augen ? f.augen : null;
  const [ir, ig, ib] = rgb(IRIS);
  for (let i = 0; i < n; i += 4) {
    if (bild[i + 3] === 0) continue;
    if (augen && augenKarte![i]! > 0) {
      // Die Iris wird HERAUSGERECHNET, nicht ueber die Helligkeit gefaerbt:
      // Ein Randpunkt ist a Teile Iris und (1 - a) Teile Nachbar - Pupille,
      // Ring, Lederhaut oder deren grauer Schatten. Tauscht man genau den
      // Iris-Anteil gegen die neue Farbe, bleibt der Nachbar, wie er war. Ueber
      // die Helligkeit wurde ein grauer Randpunkt mit wenig Iris zu einem
      // dunkelgruenen, und der Rand sah gepunktet aus (angesehen am 28.12.2026).
      const a = augenKarte![i]! / 255;
      bild[i] = bild[i]! + a * (augen[0] - ir);
      bild[i + 1] = bild[i + 1]! + a * (augen[1] - ig);
      bild[i + 2] = bild[i + 2]! + a * (augen[2] - ib);
    }
    if (!karte) continue;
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

/**
 * DIE KARTEN IN KURZFORM: ein Byte je Bildpunkt statt vier. Die Bereichskarte
 * als Bereich (bereichAus), Muster- und Augenkarte als ihr Rotwert. So liest
 * die Vorschau im Laden (spiel/look-probe.ts) jede Karte nur einmal und haelt
 * sie mit einem Viertel des Speichers.
 */
export function bereicheKurz(karte: Uint8ClampedArray, ziel: Uint8Array = new Uint8Array(karte.length >> 2)): Uint8Array {
  for (let i = 0, j = 0; i < karte.length; i += 4, j++) ziel[j] = bereichAus(karte[i]!, karte[i + 1]!, karte[i + 2]!);
  return ziel;
}
export function rotKurz(karte: Uint8ClampedArray, ziel: Uint8Array = new Uint8Array(karte.length >> 2)): Uint8Array {
  for (let i = 0, j = 0; i < karte.length; i += 4, j++) ziel[j] = karte[i]!;
  return ziel;
}

/**
 * Wie faerben, aber mit den Karten in Kurzform (bereicheKurz, rotKurz): je
 * Bildpunkt ein Byte, der Bereich schon bestimmt. Die Rechnung ist Zeile fuer
 * Zeile die von faerben - dort steht, warum sie so ist. Bewusst nicht
 * zusammengelegt: faerben faerbt den ganzen Atlas fuers Level und soll dabei
 * nicht langsamer werden. Dass beide Bildpunkt fuer Bildpunkt dasselbe
 * liefern, prueft werkzeug/fanshop-pruefen.mjs.
 */
export function faerbenKompakt(bild: Uint8ClampedArray, bereiche: Uint8Array | null,
                               muster: Uint8Array | null, f: Faerbung, augenKarte: Uint8Array | null = null): void {
  const n = bild.length;
  const augen = augenKarte && f.augen ? f.augen : null;
  const [ir, ig, ib] = rgb(IRIS);
  for (let i = 0, j = 0; i < n; i += 4, j++) {
    if (bild[i + 3] === 0) continue;
    if (augen && augenKarte![j]! > 0) {
      const a = augenKarte![j]! / 255;
      bild[i] = bild[i]! + a * (augen[0] - ir);
      bild[i + 1] = bild[i + 1]! + a * (augen[1] - ig);
      bild[i + 2] = bild[i + 2]! + a * (augen[2] - ib);
    }
    if (!bereiche) continue;
    const bereich = bereiche[j]!;
    if (!bereich) continue;
    const t = bereich === 1 ? f.fell : bereich === 2 ? f.trikot : f.schuh;
    const m = bereich === 1 && f.muster && muster ? muster[j]! : 0;
    if (!t && m < SCHWELLE) continue;
    const l = hell(bild[i]!, bild[i + 1]!, bild[i + 2]!) * 3;
    if (m < SCHWELLE || !f.muster) {
      bild[i] = t![l]!; bild[i + 1] = t![l + 1]!; bild[i + 2] = t![l + 2]!;
      continue;
    }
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

/**
 * EIN AUFSATZ IN ANDERER FARBE (ADR 0095): Eine Zeichnung, viele Farben, wie
 * beim Trikot. Gezeichnet ist der Aufsatz in den drei Rottoenen der Vorlage
 * (VORLAGE.trikot); umgefaerbt wird, was ROT ist, ueber die Helligkeit wie
 * beim Wolf (tafel). Weiss (Bommel, Umschlag, Knopf), der Schatten am Bommel,
 * Kontur und Rand sind nicht rot und bleiben.
 *
 * Rot heisst: Rot liegt mindestens AUFSATZ_ROT ueber Gruen und Blau. Auch ein
 * Kantenpunkt, der zu einem Fuenftel rot und sonst weiss ist, zaehlt noch -
 * sonst bliebe an jedem Umschlag ein rosa Saum stehen. Fell (mit Blaustich)
 * und Creme (Rot hoechstens 2 ueber Gruen) sind nicht rot; im Artikelbild
 * steht ohnehin nur, was der Aufsatz am Kopf aendert.
 *
 * Dieselbe Regel gilt fuer die Pfade der Zeichnung (werkzeug/fanshop-atlas.mjs,
 * Kartenbild und Vergleich mit dem Rig) und fuer die Bildpunkte des fertigen
 * Artikelbilds im Spiel (spiel/wolf-look.ts).
 */
export const AUFSATZ_ROT = 12;
export const istAufsatzRot = (r: number, g: number, b: number): boolean => r - (g > b ? g : b) >= AUFSATZ_ROT;

/** Faerbt ein Artikelbild (RGBA) an Ort und Stelle um; `t` aus tafel(VORLAGE.trikot, verlauf). */
export function aufsatzFaerben(bild: Uint8ClampedArray, t: Uint8Array): void {
  for (let i = 0; i < bild.length; i += 4) {
    if (bild[i + 3] === 0 || !istAufsatzRot(bild[i]!, bild[i + 1]!, bild[i + 2]!)) continue;
    const l = hell(bild[i]!, bild[i + 1]!, bild[i + 2]!) * 3;
    bild[i] = t[l]!; bild[i + 1] = t[l + 1]!; bild[i + 2] = t[l + 2]!;
  }
}

/** Die Fuellfarbe eines Aufsatz-Pfads in `verlauf` - oder die alte, wenn sie nicht rot ist. */
export function aufsatzFarbe(fuellung: string, t: Uint8Array): string {
  const [r, g, b] = rgb(fuellung);
  if (!istAufsatzRot(r, g, b)) return fuellung;
  const l = hell(r, g, b) * 3;
  return hex([t[l]!, t[l + 1]!, t[l + 2]!]);
}
