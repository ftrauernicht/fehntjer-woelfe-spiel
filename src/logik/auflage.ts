/**
 * WAS STEHT, STEHT AUF ETWAS - die Auflage-Regel, ohne Phaser.
 *
 * Plan: plaene/2026-12-18-nichts-schwebt.md (R1-R7). Diese Datei ist die
 * EINE Rechnung, nach der spaeter die Szene platziert und die Bauprobe
 * prueft. Zwei Rechnungen fuer dasselbe waeren zwei Wahrheiten, und eine
 * davon waere irgendwann falsch.
 *
 * Masseinheiten, weil sie hier gemischt auftreten MUESSEN: x-Positionen
 * kommen wie in den Leveldaten in Kacheln (linke Bildkante), alles andere
 * - Flaechen, Bildmasse, das Ergebnis y - in Spielpixeln. y ist immer die
 * BILDUNTERKANTE, also dorthin, wo `setOrigin(0, 1)` das Bild setzt. Die
 * Standzeilen der Leveldaten bedeuten je Tabelle etwas anderes (DINGE und
 * BAELLE sinken im Kanal um WASSER_UNTER_KANTE, POKALE um ihre oberkante,
 * SCHMUCK gar nicht) - eine Zeilenangabe als Ergebnis haette diese
 * Verwirrung nur weitergereicht.
 *
 * Node 25 laedt diese Datei direkt (Bauprobe ohne Browser). Darum tragen
 * Importe die Endung `.ts`: Node schreibt `.js` nicht um.
 */
import { KACHEL, k, WASSER_UNTER_KANTE } from "./werte.ts";

/**
 * Mindestanteil des Fusses, der aufliegen muss (R4, entschieden 18.12.).
 * Bei weniger liest das Auge den Halm als ueber die Kante geschoben.
 */
export const MINDEST_AUFLAGE = 0.8;

/**
 * Hoechstens so viel Luft zwischen Fuss und Unterlage, in Spielpixeln (R4).
 * Zugleich die Toleranz, mit der zwei fast gleich hohe Flaechen als EINE
 * Ebene gelten - ein Boden und ein Torfblock, deren Narben einen Pixel
 * auseinanderliegen, sind fuer das Auge dieselbe Standlinie.
 */
export const HOECHSTE_LUFT = 2;

export type AuflageArt = "steht" | "schwimmt" | "steckt" | "haengt" | "frei";
export type Wahl = "oben" | "unten";

/**
 * Masse eines Kulissenteils, wie kulisse-teile.json sie fuehrt - in
 * Spielpixeln. Die Fusswerte und die Auflage-Art kommen erst mit dem
 * Atlasbau nach R2 dazu; bis dahin gelten ganze Bildbreite, kein
 * durchsichtiger Rand und `steht` (R1: ohne Eintrag gilt `steht`).
 */
export interface TeilMasse {
  rolle: string;
  breite: number;
  hoehe: number;
  tragend: number;
  oberkante: number;
  fussUnten?: number;
  fussVon?: number;
  fussBis?: number;
  auflage?: AuflageArt;
  eintauchen?: number;
}

/** Was auflage() von einem Teil wissen muss. */
export interface AuflageTeil {
  /** Steht in jeder Meldung - so wie man das Teil im Level sucht. */
  name: string;
  breite: number;
  hoehe: number;
  auflage: AuflageArt;
  /** Durchsichtige Reihen unter der untersten deckenden Reihe (U3). */
  fussUnten?: number;
  /** Deckende Spalten in den untersten Reihen, vom linken Bildrand. */
  fussVon?: number;
  fussBis?: number;
  /** Fuer `steckt`: wie tief unter Wasserspiegel bzw. Oberflaeche. */
  eintauchen?: number;
  /**
   * Der dichte Kern des Bildes, wie kulisse-teile.json ihn misst (von der
   * Bildoberkante aus). Nur damit wird geprueft, ob das Teil in etwas
   * hineinragt: Unter dem Brett eines Bohlenstegs ist das Bild bis auf
   * zwei Pfosten durchsichtig, und ein Pfahl darunter stoesst nirgends an.
   * Fehlt er, gilt das ganze Bild.
   */
  oberkante?: number;
  tragend?: number;
}

/**
 * Die Leveldaten, soweit die Auflage sie braucht. Absichtlich als
 * Schnittstelle und nicht als Import von level-probe.ts: Das naechste
 * Level hat dieselbe Form, aber eine andere Datei.
 */
export interface LevelDaten {
  readonly BODEN_ZEILE: number;
  readonly GELAENDE: ReadonlyArray<readonly [number, number, number]>;
  readonly KANAL: ReadonlyArray<readonly [number, number]>;
  readonly NIEDRIG: ReadonlyArray<readonly [number, number, number]>;
  readonly DINGE: ReadonlyArray<readonly [number, number, string]>;
  readonly SCHMUCK: ReadonlyArray<readonly [number, number, string]>;
  readonly POKALE: ReadonlyArray<readonly [number, number, string]>;
  readonly BAELLE: ReadonlyArray<readonly [number, number]>;
  readonly KLAPPE: { readonly x: number; readonly zeile: number };
  readonly KAHN: { readonly von: number; readonly bis: number; readonly zeile: number };
  readonly STADION: { readonly x: number; readonly zeile: number };
  readonly RETTUNG: readonly number[];
}

export type Teile = Readonly<Record<string, TeilMasse>>;

export type FlaechenArt =
  "gelaende" | "ding" | "steg" | "wasser" | "klappe" | "kahn" | "schranke";

/**
 * Eine waagerechte Flaeche, auf der etwas aufliegen kann, samt dem festen
 * Koerper darunter. Fuer alles ausser Wasser ist das GENAU ein Arcade-
 * Koerper der Szene - werkzeug/auflage-abgleich.mjs prueft das im
 * laufenden Spiel nach.
 */
export interface Flaeche {
  /** Eindeutig, damit ein Teil sich selbst ausnehmen kann. */
  id: string;
  art: FlaechenArt;
  /** Lesbar, fuer Meldungen: "torf-2 bei 29,5", "Gelaende 77,0-95,0". */
  quelle: string;
  /** Waagerechte Spanne in Spielpixeln. */
  von: number;
  bis: number;
  /** Oberkante in Spielpixeln - beim Gelaende die Narbe, keine Grasspitze. */
  oben: number;
  /** Unterkante des festen Koerpers. Beim Wasser gleich `oben`. */
  unten: number;
  /** Traegt nur, was `schwimmt` oder `steckt`. */
  wasser: boolean;
  /**
   * Klappe, Kahn, Schranke (R6). Beim Kahn umfasst von-bis den GANZEN
   * Fahrbereich: Was dort steht, wird irgendwann von ihm erreicht.
   */
  beweglich: boolean;
}

/** Ein Komma wie im Leveltext: 55.9 -> "55,9". */
function zahl(n: number, stellen = 1): string {
  return n.toFixed(stellen).replace(".", ",");
}
const kachelText = (px: number, stellen = 1) => zahl(px / KACHEL, stellen);

/**
 * ALLE FLAECHEN DES LEVELS - so, wie szene-probe.ts sie baut.
 *
 * Jede Zeile hier hat ihr Gegenstueck in `create()`, und jede muss genau
 * dasselbe ergeben, sonst platziert die Regel auf eine Flaeche, die es im
 * Spiel nicht gibt. Darum steht neben jeder Rechnung, welche Zeile der
 * Szene sie nachbildet.
 */
export function oberflaechen(level: LevelDaten, teile: Teile): Flaeche[] {
  const L = level;
  const aus: Flaeche[] = [];
  // Wie `unten` in create(): Gelaendekoerper reichen bis Zeile 16.
  const UNTEN = k(16);
  const wasserY = k(L.BODEN_ZEILE) + WASSER_UNTER_KANTE;
  const teil = (name: string): TeilMasse => {
    const t = teile[name];
    if (!t) throw new Error(`Kulissenteil "${name}" fehlt in kulisse-teile.json`);
    return t;
  };

  /*
   * GELAENDE. Die Zeile eines Laufs ist die Oberkante seines Koerpers:
   * `koerper(x0, y, ...)` mit y = k(zeile). Das Bild sitzt um
   * `moor-links.oberkante` hoeher (bildY = y - ml.oberkante), die Zeile
   * ist also die NARBE des Randstuecks, nicht die Grasspitze. Das
   * Mittelstueck moor-mitte misst seine Narbe einen Pixel tiefer (15
   * statt 14) und wird an derselben bildY gesetzt - die sichtbare Narbe
   * der Flaechenmitte liegt damit 1 px unter dieser Linie, innerhalb von
   * HOECHSTE_LUFT.
   */
  for (const [i, [von, bis, zeile]] of L.GELAENDE.entries()) {
    aus.push({ id: `gelaende:${i}`, art: "gelaende",
      quelle: `Gelaende ${zahl(von)}-${zahl(bis)} (Zeile ${zahl(zeile)})`,
      von: k(von), bis: k(bis), oben: k(zeile), unten: UNTEN,
      wasser: false, beweglich: false });
  }

  // WASSER. Der Spiegel liegt in jedem Kanal WASSER_UNTER_KANTE unter der
  // Lauflinie (wasserY in create()); einen Koerper hat er nicht.
  for (const [i, [von, bis]] of L.KANAL.entries()) {
    aus.push({ id: `wasser:${i}`, art: "wasser",
      quelle: `Wasser ${zahl(von)}-${zahl(bis)}`,
      von: k(von), bis: k(bis), oben: wasserY, unten: wasserY,
      wasser: true, beweglich: false });
  }

  /*
   * DINGE. Wie `tiefer()`: Im Kanal - gemessen an der LINKEN Bildkante,
   * echt zwischen den Kanalgrenzen - sinkt der Fuss um WASSER_UNTER_KANTE.
   * Koerper nur fuer plattform/boden, von der Narbe bis zum Pfostenansatz.
   */
  const imKanal = (x: number) => L.KANAL.some(([von, bis]) => x > von && x < bis);
  for (const [i, [x, standzeile, name]] of L.DINGE.entries()) {
    const t = teile[name];
    if (!t || (t.rolle !== "plattform" && t.rolle !== "boden")) continue;
    const fuss = k(standzeile) + (imKanal(x) ? WASSER_UNTER_KANTE : 0);
    aus.push({ id: `ding:${i}`, art: "ding", quelle: `${name} bei ${zahl(x)}`,
      von: k(x), bis: k(x) + t.breite,
      oben: fuss - t.hoehe + t.oberkante, unten: fuss - t.hoehe + t.tragend,
      wasser: false, beweglich: false });
  }

  // STEGE (NIEDRIG). stegBauen gibt genau das Brett als Koerper zurueck:
  // von der Unterkante um die Bildhoehe von bohlen-mittel nach oben.
  const bohle = teil("bohlen-mittel");
  for (const [i, [von, bis, unterkante]] of L.NIEDRIG.entries()) {
    aus.push({ id: `steg:${i}`, art: "steg",
      quelle: `Steg ${zahl(von)}-${zahl(bis)}`,
      von: k(von), bis: k(bis),
      oben: k(unterkante) - bohle.hoehe, unten: k(unterkante),
      wasser: false, beweglich: false });
  }

  // KLAPPE, geschlossen. Ihr Koerper beginnt an der Bohlenlage, nicht an
  // der Bildoberkante (klappeKoerper in create()).
  const kl = teil("bruecken-klappe");
  aus.push({ id: "klappe", art: "klappe", quelle: `Klappe bei ${zahl(L.KLAPPE.x)}`,
    von: k(L.KLAPPE.x), bis: k(L.KLAPPE.x) + kl.breite,
    oben: k(L.KLAPPE.zeile) + kl.oberkante, unten: k(L.KLAPPE.zeile) + kl.tragend,
    wasser: false, beweglich: true });

  // KAHN, ueber seinen ganzen Fahrbereich (kahnX laeuft von KAHN.von bis
  // KAHN.bis, gemessen an der linken Kante).
  const kh = teil("kahn-beladen");
  const kahnFuss = k(L.KAHN.zeile) + WASSER_UNTER_KANTE;
  aus.push({ id: "kahn", art: "kahn",
    quelle: `Kahn ${zahl(L.KAHN.von)}-${zahl(L.KAHN.bis)} (Fahrbereich)`,
    von: k(L.KAHN.von), bis: k(L.KAHN.bis) + kh.breite,
    oben: kahnFuss - kh.hoehe + kh.oberkante, unten: kahnFuss - kh.hoehe + kh.tragend,
    wasser: false, beweglich: true });

  // SCHRANKE am Stadiontor (torSchranke): zehn Punkte breit, vier Kacheln
  // hoch, faellt, sobald genug Baelle beisammen sind.
  const st = teil("stadiontor"), ks = teil("schranke");
  const sx = k(L.STADION.x) + st.breite * 0.21 + ks.breite * 0.45;
  aus.push({ id: "schranke", art: "schranke", quelle: "Schranke am Stadiontor",
    von: sx, bis: sx + 10,
    oben: k(L.STADION.zeile) - k(4), unten: k(L.STADION.zeile),
    wasser: false, beweglich: true });

  return aus;
}

type Strecke = readonly [number, number];

function vereinigen(s: readonly Strecke[]): Strecke[] {
  const sortiert = [...s].filter(([a, b]) => b > a).sort((p, q) => p[0] - q[0]);
  const aus: [number, number][] = [];
  for (const [a, b] of sortiert) {
    const letzte = aus[aus.length - 1];
    if (letzte && a <= letzte[1]) letzte[1] = Math.max(letzte[1], b);
    else aus.push([a, b]);
  }
  return aus;
}

function abziehen(von: number, bis: number, weg: readonly Strecke[]): Strecke[] {
  const aus: Strecke[] = [];
  let x = von;
  for (const [a, b] of vereinigen(weg)) {
    if (b <= x) continue;
    if (a >= bis) break;
    if (a > x) aus.push([x, a]);
    x = Math.max(x, b);
  }
  if (x < bis) aus.push([x, bis]);
  return aus;
}

const laenge = (s: readonly Strecke[]) => s.reduce((n, [a, b]) => n + (b - a), 0);

/**
 * Wo eine Flaeche FREI ist - wo nichts Festes direkt auf ihr liegt.
 *
 * Unter der Hochmoorkante liegt im Modell wie in der Szene der Lauf auf
 * Zeile 13 weiter, nur steckt er im Koerper der Kante. Darauf kann nichts
 * stehen. Bedeckt ist eine Flaeche dort, wo ein anderer fester Koerper
 * hoeher anfaengt und bis auf HOECHSTE_LUFT an sie heranreicht.
 *
 * Bewegliches deckt NICHT ab: Der Kahn ist nur zeitweise an jeder Stelle
 * seines Fahrbereichs. Wer dort steht, scheitert stattdessen an der
 * Pruefung "ragt in" - das ist die ehrlichere Meldung.
 */
function freieTeile(f: Flaeche, alle: readonly Flaeche[]): Strecke[] {
  const deckt = alle
    .filter((g) => g !== f && !g.wasser && !g.beweglich
      && g.oben < f.oben && g.unten >= f.oben - HOECHSTE_LUFT
      && g.bis > f.von && g.von < f.bis)
    .map((g): Strecke => [g.von, g.bis]);
  return abziehen(f.von, f.bis, deckt);
}

export interface AuflageErgebnis {
  ok: boolean;
  /** Bildunterkante in Spielpixeln; null, wenn es keine gibt oder `frei`. */
  y: number | null;
  /** Anteil der Fussspanne, der aufliegt (0 bis 1). */
  getragenAnteil: number;
  /** Groesste Luft unter einem tragenden Stueck der gewaehlten Ebene. */
  luftPx: number;
  /** Worauf es liegt, lesbar. */
  unterlage: string;
  /** Wie viele getrennte Ebenen unter der Fussspanne liegen. */
  ebenen: number;
  grund?: string;
}

interface Stueck { f: Flaeche; von: number; bis: number }

/** Die freien Stuecke der gegebenen Flaechen unter einer Spanne. */
function stueckeUnter(fv: number, fb: number, kandidaten: readonly Flaeche[],
                      alle: readonly Flaeche[]): Stueck[] {
  const aus: Stueck[] = [];
  for (const f of kandidaten) {
    for (const [a, b] of freieTeile(f, alle)) {
      const von = Math.max(a, fv), bis = Math.min(b, fb);
      if (bis > von) aus.push({ f, von, bis });
    }
  }
  return aus;
}

/** Ebenen von oben nach unten; fast gleich hohe Flaechen sind eine. */
function ebenenAus(stuecke: readonly Stueck[]): number[] {
  const hoehen = [...new Set(stuecke.map((s) => s.f.oben))].sort((a, b) => a - b);
  const ebenen: number[] = [];
  for (const h of hoehen) {
    const letzte = ebenen[ebenen.length - 1];
    if (letzte === undefined || h - letzte > HOECHSTE_LUFT) ebenen.push(h);
  }
  return ebenen;
}

/** Wo die Auflage aufhoert - fuer die Meldung, nicht fuer die Rechnung. */
function woEsFehlt(fv: number, fb: number, getragen: readonly Strecke[]): string {
  const erstes = getragen[0], letztes = getragen[getragen.length - 1];
  if (!erstes || !letztes) return "nichts darunter";
  const teile: string[] = [];
  if (erstes[0] - fv > HOECHSTE_LUFT) teile.push(`Boden beginnt erst bei ${kachelText(erstes[0])}`);
  for (let i = 1; i < getragen.length; i++) {
    const a = getragen[i - 1]![1], b = getragen[i]![0];
    if (b - a > HOECHSTE_LUFT) teile.push(`Luecke ${kachelText(a)}-${kachelText(b)}`);
  }
  if (fb - letztes[1] > HOECHSTE_LUFT) teile.push(`Boden endet bei ${kachelText(letztes[1])}`);
  return teile.join(", ");
}

const quellen = (s: readonly Stueck[]) => [...new Set(s.map((x) => x.f.quelle))].join(" + ");

/**
 * WO EIN TEIL HINGEHOERT - oder warum es nirgends hingehoert.
 *
 * `x` ist die linke Bildkante in Kacheln, wie in den Leveldaten. `flaechen`
 * kommt aus oberflaechen(); ein Teil, das selbst eine Flaeche bildet,
 * muss sich vorher selbst herausnehmen (sonst steht es auf sich selbst).
 *
 *   steht     Fusslinie auf die hoechste - oder mit `wahl` die oberste bzw.
 *             unterste - Ebene unter der Fussspanne. Mindestens
 *             MINDEST_AUFLAGE davon muss aufliegen, hoechstens
 *             HOECHSTE_LUFT Luft. Wasser traegt nicht.
 *   schwimmt  Fusslinie auf den Wasserspiegel; der Fuss muss zu
 *             MINDEST_AUFLAGE ueber Wasser liegen.
 *   steckt    um `eintauchen` unter den Wasserspiegel, wenn der Fuss ueber
 *             Wasser liegt, sonst unter die Oberflaeche wie bei `steht`.
 *   frei      immer in Ordnung (Pokale, R1).
 *   haengt    gibt es noch nicht; wer es braucht, baut es hier.
 *
 * Bewegliche Unterlagen sind ein Verstoss (R6), bis Mitfahren gebaut ist.
 * Und was in einen festen Koerper ragt - ein Halm unter dem Steg, eine
 * Sode in der Kante -, steht nicht, sondern steckt fest.
 */
export function auflage(teil: AuflageTeil, x: number, flaechen: readonly Flaeche[],
                        wahl?: Wahl): AuflageErgebnis {
  const wo = `${teil.name} bei ${zahl(x)}`;
  const nein = (grund: string, rest: Partial<AuflageErgebnis> = {}): AuflageErgebnis =>
    ({ ok: false, y: null, getragenAnteil: 0, luftPx: 0, unterlage: "",
       ebenen: 0, ...rest, grund: `${wo}: ${grund}` });

  if (teil.auflage === "frei")
    return { ok: true, y: null, getragenAnteil: 0, luftPx: 0, unterlage: "frei", ebenen: 0 };
  if (teil.auflage === "haengt")
    return nein("`haengt` ist noch nicht gebaut - es gibt nichts, woran es haengen koennte");

  const X = k(x);
  const fv = X + (teil.fussVon ?? 0);
  const fb = X + (teil.fussBis ?? teil.breite);
  const spanne = fb - fv;
  if (!(spanne > 0)) return nein(`Fussspanne ${zahl(spanne)} px - Fussmasse kaputt`);
  const fussUnten = teil.fussUnten ?? 0;

  const fest = flaechen.filter((f) => !f.wasser);
  /*
   * Wasser zaehlt hier OHNE abzuziehen, was darin steht: Zwei Pfaehle
   * nebeneinander stecken beide im Wasser. Ob sich zwei Teile dabei
   * ins Gehege kommen, entscheidet ragtIn, nicht die Wasserflaeche.
   */
  const wasserStuecke: Stueck[] = flaechen
    .filter((f) => f.wasser && f.bis > fv && f.von < fb)
    .map((f) => ({ f, von: Math.max(f.von, fv), bis: Math.min(f.bis, fb) }));
  const wasserAnteil = laenge(vereinigen(wasserStuecke.map((s) => [s.von, s.bis]))) / spanne;
  const genug = (a: number) => a >= MINDEST_AUFLAGE - 1e-9;

  /**
   * Ragt der dichte Kern des Teils oberhalb von `bisY` in einen festen
   * Koerper? Geprueft wird nur ueber der Fussspanne - eine Birkenkrone,
   * die seitlich vor einem Steg haengt, ist Bildaufbau, kein Fehler.
   */
  const ragtIn = (yFuss: number, bisY: number): Flaeche | undefined => {
    const bildOben = yFuss + fussUnten - teil.hoehe;
    const kernOben = bildOben + (teil.oberkante ?? 0);
    const kernUnten = Math.min(bildOben + (teil.tragend ?? teil.hoehe), bisY);
    return fest.find((g) =>
      Math.min(g.bis, fb) - Math.max(g.von, fv) > HOECHSTE_LUFT
      && g.unten > kernOben + HOECHSTE_LUFT && g.oben < kernUnten - HOECHSTE_LUFT);
  };
  const ragtText = (g: Flaeche) =>
    `ragt in ${g.quelle}${g.beweglich ? " (beweglich)" : ""}`
    + ` - dessen Koerper reicht von Zeile ${kachelText(g.oben, 2)} bis ${kachelText(g.unten, 2)}`;

  // --- Auf dem Wasser: schwimmt, oder steckt ueber Wasser.
  const aufsWasser = teil.auflage === "schwimmt"
    || (teil.auflage === "steckt" && genug(wasserAnteil));
  if (aufsWasser) {
    const spiegel = wasserStuecke[0]?.f.oben;
    if (spiegel === undefined || !genug(wasserAnteil)) {
      return nein(`nur ${Math.round(wasserAnteil * 100)} % des Fusses liegen ueber Wasser `
        + `(${woEsFehlt(fv, fb, vereinigen(wasserStuecke.map((s) => [s.von, s.bis])))})`,
        { getragenAnteil: wasserAnteil });
    }
    let tiefe = 0;
    if (teil.auflage === "steckt") {
      if (teil.eintauchen === undefined) return nein("steckt, aber ohne `eintauchen`");
      tiefe = teil.eintauchen;
    }
    const yFuss = spiegel + tiefe;
    const ergebnis: AuflageErgebnis = { ok: true, y: yFuss + fussUnten,
      getragenAnteil: wasserAnteil, luftPx: 0, unterlage: quellen(wasserStuecke), ebenen: 1 };
    const g = ragtIn(yFuss, spiegel);
    if (g) return { ...ergebnis, ok: false, grund: `${wo}: ${ragtText(g)}` };
    return ergebnis;
  }

  // --- Auf festem Grund: steht, oder steckt im Boden.
  const stuecke = stueckeUnter(fv, fb, fest, flaechen);
  const ebenen = ebenenAus(stuecke);
  if (!ebenen.length) {
    const nass = wasserStuecke.length ? ` - darunter nur ${quellen(wasserStuecke)}` : "";
    return nein(`kein Boden unter dem Fuss${nass}`);
  }
  if (wahl && ebenen.length < 2) {
    return nein(`Wahl "${wahl}", aber unter dem Fuss liegt nur eine Ebene `
      + `(Zeile ${kachelText(ebenen[0]!, 2)}) - die Wahl gehoert weg`, { ebenen: 1 });
  }
  const ebene = wahl === "unten" ? ebenen[ebenen.length - 1]! : ebenen[0]!;
  const tragen = stuecke.filter((s) => s.f.oben >= ebene && s.f.oben <= ebene + HOECHSTE_LUFT);
  const getragen = vereinigen(tragen.map((s) => [s.von, s.bis]));
  const anteil = laenge(getragen) / spanne;
  const luft = Math.max(...tragen.map((s) => s.f.oben)) - ebene;
  let tiefe = 0;
  if (teil.auflage === "steckt") {
    if (teil.eintauchen === undefined) return nein("steckt, aber ohne `eintauchen`");
    tiefe = teil.eintauchen;
  }
  const yFuss = ebene + tiefe;
  const ergebnis: AuflageErgebnis = { ok: true, y: yFuss + fussUnten,
    getragenAnteil: anteil, luftPx: luft, unterlage: quellen(tragen), ebenen: ebenen.length };

  const beweglich = tragen.find((s) => s.f.beweglich);
  if (beweglich) {
    return { ...ergebnis, ok: false, grund: `${wo}: steht auf ${beweglich.f.quelle} - `
      + `beweglich; erlaubt erst, wenn Mitfahren gebaut ist (R6)` };
  }
  if (!genug(anteil)) {
    return { ...ergebnis, ok: false, grund: `${wo}: nur ${Math.round(anteil * 100)} % `
      + `des Fusses haben Boden (${woEsFehlt(fv, fb, getragen)})` };
  }
  const g = ragtIn(yFuss, ebene);
  if (g) return { ...ergebnis, ok: false, grund: `${wo}: ${ragtText(g)}` };
  return ergebnis;
}

// --- Die Pruefung ueber ein ganzes Level --------------------------------

export type Tabelle = "SCHMUCK" | "DINGE" | "POKALE" | "BAELLE" | "RETTUNG" | "STADION";

export interface Befund {
  tabelle: Tabelle;
  /** Zeile in der Tabelle, ab 0. */
  nr: number;
  name: string;
  /** x wie in den Daten - bei BAELLE und RETTUNG die Mitte, sonst links. */
  x: number;
  /** Die Standzeile wie in den Daten. */
  zeile: number;
  auflage: AuflageArt;
  /** Bei zwei Ebenen: die, die der heutigen Hoehe am naechsten liegt. */
  wahl?: Wahl;
  /** Bildunterkante, wie die Szene sie heute setzt, in Spielpixeln. */
  heuteY: number;
  /** Bildunterkante nach der Regel; null bei `frei` oder ohne Ergebnis. */
  regelY: number | null;
  /** heuteY - regelY: positiv = heute tiefer (sinkt ein), negativ = schwebt. */
  abweichungPx: number | null;
  ergebnis: AuflageErgebnis;
  /** null = in Ordnung. */
  verstoss: string | null;
}

/**
 * JEDES PLATZIERTE TEIL GEGEN DIE REGEL - mit dem, was heute in den Daten
 * steht, und dem, was auflage() daraus machen wuerde.
 *
 * Die heutige Bildunterkante wird je Tabelle so gerechnet wie in create(),
 * denn jede Tabelle meint mit "Standzeile" etwas anderes:
 *
 *   SCHMUCK  k(z), kein Absenken im Kanal
 *   DINGE    tiefer(x, z) - im Kanal um WASSER_UNTER_KANTE tiefer
 *   BAELLE   tiefer(x, z), x ist die Ballmitte; Auflage immer `steht`
 *   POKALE   tiefer(x, z) + oberkante des Pokalbilds
 *   RETTUNG  k(BODEN_ZEILE) + oberkante der Eckfahne, x ist die Mitte
 *   STADION  k(zeile)
 */
export function befundeLevel(level: LevelDaten, teile: Teile): Befund[] {
  const L = level;
  const flaechen = oberflaechen(L, teile);
  const imKanal = (x: number) => L.KANAL.some(([von, bis]) => x > von && x < bis);
  const tiefer = (x: number, z: number) => k(z) + (imKanal(x) ? WASSER_UNTER_KANTE : 0);
  const aus: Befund[] = [];

  const pruefe = (tabelle: Tabelle, nr: number, name: string, x: number, zeile: number,
                  xLinks: number, heuteY: number, eigen: string | null,
                  art?: AuflageArt) => {
    const t = teile[name];
    const auflageArt = art ?? t?.auflage ?? "steht";
    if (!t) {
      aus.push({ tabelle, nr, name, x, zeile, auflage: auflageArt, heuteY, regelY: null,
        abweichungPx: null, verstoss: `${name} bei ${zahl(x)}: fehlt in kulisse-teile.json`,
        ergebnis: { ok: false, y: null, getragenAnteil: 0, luftPx: 0, unterlage: "", ebenen: 0 } });
      return;
    }
    const at: AuflageTeil = { name: xLinks === x ? name : `${name} (Mitte ${zahl(x)})`,
      breite: t.breite, hoehe: t.hoehe, auflage: auflageArt,
      ...(t.fussUnten !== undefined ? { fussUnten: t.fussUnten } : {}),
      ...(t.fussVon !== undefined ? { fussVon: t.fussVon } : {}),
      ...(t.fussBis !== undefined ? { fussBis: t.fussBis } : {}),
      ...(t.eintauchen !== undefined ? { eintauchen: t.eintauchen } : {}),
      oberkante: t.oberkante, tragend: t.tragend };
    const ohne = eigen ? flaechen.filter((f) => f.id !== eigen) : flaechen;
    let e = auflage(at, xLinks, ohne);
    let wahl: Wahl | undefined;
    // Die andere Ebene, falls sie ginge - als Hinweis, was die Regel
    // stattdessen vorschlaegt. Entscheiden muss das Level, nicht die Probe.
    let sonst: { wahl: Wahl; e: AuflageErgebnis } | undefined;
    if (e.ebenen >= 2) {
      const abstand = (r: AuflageErgebnis) => r.y === null ? Infinity : Math.abs(r.y - heuteY);
      const o = auflage(at, xLinks, ohne, "oben"), u = auflage(at, xLinks, ohne, "unten");
      const untenNaeher = abstand(u) < abstand(o);
      [e, wahl] = untenNaeher ? [u, "unten"] : [o, "oben"];
      sonst = untenNaeher ? { wahl: "oben", e: o } : { wahl: "unten", e: u };
    }
    const regelY = e.y;
    const abw = regelY === null ? null : heuteY - regelY;
    let verstoss: string | null = null;
    if (!e.ok) {
      verstoss = e.grund ?? "Verstoss ohne Grund";
      if (sonst?.e.ok && sonst.e.y !== null)
        verstoss += ` - "${sonst.wahl}" ginge: Unterkante ${zahl(sonst.e.y)}`
          + ` (Zeile ${kachelText(sonst.e.y, 2)}) auf ${sonst.e.unterlage}`;
    }
    else if (abw !== null && Math.abs(abw) > HOECHSTE_LUFT) {
      verstoss = `${at.name} bei ${zahl(xLinks)}: `
        + (abw < 0 ? `schwebt ${zahl(-abw)} px ueber der Regelhoehe`
                   : `sitzt ${zahl(abw)} px tiefer als die Regelhoehe`)
        + ` (heute Unterkante ${zahl(heuteY)}, Regel ${zahl(regelY!)} auf ${e.unterlage})`;
    }
    aus.push({ tabelle, nr, name, x, zeile, auflage: auflageArt,
      ...(wahl ? { wahl } : {}), heuteY, regelY, abweichungPx: abw, ergebnis: e, verstoss });
  };

  for (const [i, [x, z, name]] of L.SCHMUCK.entries())
    pruefe("SCHMUCK", i, name, x, z, x, k(z), null);
  for (const [i, [x, z, name]] of L.DINGE.entries())
    pruefe("DINGE", i, name, x, z, x, tiefer(x, z), `ding:${i}`);
  const ball = teile["ball"];
  for (const [i, [x, z]] of L.BAELLE.entries()) {
    const halb = (ball?.breite ?? 0) / 2;
    pruefe("BAELLE", i, "ball", x, z, x - halb / KACHEL, tiefer(x, z), null, "steht");
  }
  for (const [i, [x, z, art]] of L.POKALE.entries()) {
    const name = `pokal-${art}`;
    pruefe("POKALE", i, name, x, z, x, tiefer(x, z) + (teile[name]?.oberkante ?? 0), null);
  }
  // Die Szene setzt jede Fahne mit der oberkante von eckfahne-aus, auch
  // die erste, die das Bild eckfahne-an zeigt.
  const fahneTiefer = teile["eckfahne-aus"]?.oberkante ?? 0;
  for (const [i, x] of L.RETTUNG.entries()) {
    const name = i === 0 ? "eckfahne-an" : "eckfahne-aus";
    const t = teile[name];
    pruefe("RETTUNG", i, name, x, L.BODEN_ZEILE, x - (t?.breite ?? 0) / 2 / KACHEL,
      k(L.BODEN_ZEILE) + fahneTiefer, null);
  }
  // Die Schranke gehoert zum Tor - sie ist keine Unterlage, auf der es steht.
  pruefe("STADION", 0, "stadiontor", L.STADION.x, L.STADION.zeile, L.STADION.x,
    k(L.STADION.zeile), "schranke");
  return aus;
}

/** Nur die Verstoesse - das, was den Bau anhalten soll (R5, R7). */
export function pruefeLevel(level: LevelDaten, teile: Teile): Befund[] {
  return befundeLevel(level, teile).filter((b) => b.verstoss !== null);
}
