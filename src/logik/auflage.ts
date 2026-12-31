/**
 * WAS STEHT, STEHT AUF ETWAS - die Auflage-Regel, ohne Phaser.
 *
 * Regel: decisions/0030-was-steht-steht-auf-etwas.md. Diese Datei ist die
 * EINE Rechnung, nach der die Szene platziert (levelPlatzieren) und die
 * Werkzeuge pruefen (pruefeLevel). Zwei Rechnungen fuer dasselbe waeren
 * zwei Wahrheiten, und eine davon waere irgendwann falsch.
 *
 * Masseinheiten, weil sie hier gemischt auftreten MUESSEN: x-Positionen
 * kommen wie in den Leveldaten in Kacheln (linke Bildkante), alles andere
 * - Flaechen, Bildmasse, das Ergebnis y - in Spielpixeln. y ist immer die
 * BILDUNTERKANTE, also dorthin, wo `setOrigin(0, 1)` das Bild setzt.
 *
 * Node 25 laedt diese Datei direkt (Bauprobe ohne Browser). Darum tragen
 * Importe die Endung `.ts`: Node schreibt `.js` nicht um.
 */
import { BRUECKE } from "./bruecke.ts";
import { KACHEL, k, WASSER_UNTER_KANTE } from "./werte.ts";
import { flaechenLage, stegPfosten } from "./flaeche-lage.ts";
import type { DachEintrag, MuehlenEintrag } from "./schraegen.ts";
import type { DorfDaten } from "./dorf.ts";
import type { KoopDaten } from "./koop-stellen.ts";
import type { BosselnDaten } from "./bosseln.ts";
import { LORE_BREIT, loreZeile, SODE_BREIT, type MoorDaten } from "./moor.ts";
import { kranLage, kurreLage, rumpfDeck, rumpfWaende, type HafenDaten } from "./hafen.ts";
import { gondelLage, GONDEL_BREIT, scooterLage, stammLage, WAAGE_RUHE, type MarktDaten } from "./markt.ts";
import { tretbootX, type MeerDaten } from "./meer.ts";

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
/** `mitte` ist die zweite Ebene von oben; sie braucht mindestens drei. */
export type Wahl = "oben" | "mitte" | "unten";
export type Untergrund = "wasser" | "land";

/**
 * Masse eines Kulissenteils, wie kulisse-teile.json sie fuehrt - in
 * Spielpixeln (werkzeug/kulisse-bauen.mjs).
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
  /** Je Untergrund, wie tief ein `steckt`-Teil eintaucht. */
  eintauchen?: Partial<Record<Untergrund, number>>;
  /**
   * Nur Bodenstuecke: die sichtbare Narbe je Spielpixelspalte, ab
   * Bildoberkante; null, wo keine ist. Gemessen in kulisse-bauen.mjs.
   */
  narbe?: ReadonlyArray<number | null>;
  /** Nur Plattformen: sichtbare Oberflaeche je Spielspalte (R6, Mitfahren). */
  oberflaeche?: number[];
  /** Um diese Zeile dreht sich ein gelagertes Teil (die Klappe). */
  drehpunkt?: number;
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
  eintauchen?: Partial<Record<Untergrund, number>>;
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

/** Ein Ding oder ein Schmuckstueck: x (linke Bildkante), Name, bei zwei Ebenen die Wahl. */
export type TeilEintrag = readonly [x: number, name: string, wahl?: Wahl];
/** Ein Ball: x (linke Bildkante), bei zwei Ebenen die Wahl. */
export type BallEintrag = readonly [x: number, wahl?: Wahl];

export type Tabelle =
  "SCHMUCK" | "DINGE" | "POKALE" | "BAELLE" | "RETTUNG" | "STADION" | "NIEDRIG" | "AUSNAHMEN" | "ZETTEL" | "EINWEG";

/**
 * Ein Verstoss, den das Level KENNT und bewusst stehen laesst - mit Grund.
 * Er bleibt in jeder Pruefung sichtbar, er haelt sie nur nicht an. Eine
 * Ausnahme, zu der es keinen Verstoss (mehr) gibt, ist selbst ein Fehler:
 * Sonst ueberlebt sie die Sache, fuer die sie galt.
 */
export interface Ausnahme {
  readonly tabelle: Tabelle;
  /** x genau wie in der Tabelle. */
  readonly x: number;
  readonly grund: string;
}

/**
 * Eine Klappbruecke: Scharnier links, Deck geschlossen auf `zeile`.
 * `versatz` in Sekunden verschiebt ihren Takt - zwei Bruecken, die
 * gleichzeitig aufgehen, sind eine Bruecke, die man zweimal sieht.
 */
export interface KlappenEintrag { readonly x: number; readonly zeile: number; readonly versatz?: number }
/** Ein Kahn: treibt mit der linken Bildkante zwischen `von` und `bis`. */
export interface KahnEintrag {
  readonly von: number; readonly bis: number; readonly zeile: number; readonly versatz?: number;
}

/**
 * Die Leveldaten, soweit die Auflage sie braucht. Absichtlich als
 * Schnittstelle und nicht als Import von level-probe.ts: Das naechste
 * Level hat dieselbe Form, aber eine andere Datei.
 */
export interface LevelDaten extends DorfDaten, MarktDaten, HafenDaten, MeerDaten, KoopDaten, BosselnDaten, MoorDaten {
  readonly BODEN_ZEILE: number;
  readonly GELAENDE: ReadonlyArray<readonly [number, number, number]>;
  readonly KANAL: ReadonlyArray<readonly [number, number]>;
  readonly NIEDRIG: ReadonlyArray<readonly [number, number, number]>;
  readonly DINGE: ReadonlyArray<TeilEintrag>;
  readonly SCHMUCK: ReadonlyArray<TeilEintrag>;
  readonly POKALE: ReadonlyArray<readonly [number, number, string]>;
  readonly BAELLE: ReadonlyArray<BallEintrag>;
  readonly KLAPPEN: ReadonlyArray<KlappenEintrag>;
  readonly KAEHNE: ReadonlyArray<KahnEintrag>;
  readonly STADION: { readonly x: number };
  readonly RETTUNG: readonly number[];
  readonly AUSNAHMEN?: ReadonlyArray<Ausnahme>;
  /** Muehlen und Gulfhoefe (logik/schraegen.ts) - die meisten Level haben keine. */
  readonly MUEHLEN?: ReadonlyArray<MuehlenEintrag>;
  readonly DAECHER?: ReadonlyArray<DachEintrag>;
  /** So viele Zeilen reicht die Welt ueber Zeile 0 hinaus; ohne Angabe keine. */
  readonly OBEN?: number;
}

/** Dicke eines Einwegbodens (Galerie, First) in Spielpixeln. */
export const EINWEG_DICKE = 14;

/**
 * Der Steg aus dem Levelmaker (ADR 0094, Stufe 2): ein Einwegboden (EINWEG) mit
 * dieser Art. Von oben traegt er, von unten springt man hindurch - dafuer gibt es
 * die Physik schon (Galerie, First). Gezeichnet wird er als Bohlensteg auf
 * Pfosten (szene-probe.ts); wo die Pfosten stehen, rechnet levelPlatzieren.
 */
export const STEG_ART = "bohlensteg";

/**
 * Wie eine bewegliche Unterlage heisst - in der Flaechenliste und in den Daten
 * der Baelle, die auf ihr mitfahren. Die erste ohne Nummer: So heisst sie in
 * jedem Bericht seit dem ersten Level, und die Pruefsummen bleiben vergleichbar.
 */
export type TraegerArt = "klappe" | "kahn" | "anhaenger" | "wagen" | "gondel" | "scooter" | "stamm" | "platte"
  | "kurre" | "kran" | "schiff" | "tretboot" | "jolle" | "sode" | "lore";
export const traegerName = (art: TraegerArt, nr: number) => nr ? `${art}${nr + 1}` : art;

export type Teile = Readonly<Record<string, TeilMasse>>;

export type FlaechenArt =
  "gelaende" | "ding" | "steg" | "wasser" | "klappe" | "kahn" | "schranke" | "einweg" | "anhaenger" | "wagen"
  | "gondel" | "scooter" | "stamm" | "platte" | "kurre" | "kran" | "schiff" | "tretboot" | "jolle" | "mauer"
  | "sode" | "lore";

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
  /** Oberkante in Spielpixeln - beim Gelaende die Koerperlinie. */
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
  /**
   * Nur Gelaende: die SICHTBARE Narbe an Spielpixelspalte gx (gemessen in
   * deren Mitte), null, wo keine ist. Die Koerperlinie `oben` ist gerade,
   * die gemalte Narbe nicht - wer auf der Koerperlinie ueber einer Kerbe
   * steht, steht sichtbar ueber Himmel (Plan, Befund "Narbe != Koerper").
   */
  narbe?: (gx: number) => number | null;
}

/** Ein Komma wie im Leveltext: 55.9 -> "55,9". */
function zahl(n: number, stellen = 1): string {
  return n.toFixed(stellen).replace(".", ",");
}
const kachelText = (px: number, stellen = 1) => zahl(px / KACHEL, stellen);

/** Die Bodenbilder, aus denen jeder Gelaendelauf gebaut wird (szene-probe.ts). */
const BODEN = { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" } as const;

/**
 * DIE SICHTBARE NARBE EINES GELAENDELAUFS - wie flaecheKacheln ihn malt.
 *
 * Wo zwei Bilder uebereinanderliegen (Abschluss unter der Mitte), sieht man
 * die HOEHERE Narbe: Beide sind unterhalb ihrer Narbe dicht, und die obere
 * Kante dieser Dichte ist das, worauf etwas sichtbar steht. Die Mitte ist
 * gespiegelt gekachelt (spiegelKachel): Bild, Spiegelbild, Bild ...
 */
function gelaendeNarbe(von: number, bis: number, zeile: number, teile: Teile):
    ((gx: number) => number | null) | undefined {
  const ml = teile[BODEN.links], mm = teile[BODEN.mitte], mr = teile[BODEN.rechts];
  if (!ml?.narbe || !mm?.narbe || !mr?.narbe) return undefined;
  const pl = ml.narbe, pm = mm.narbe, pr = mr.narbe;
  const x0 = k(von), x1 = k(bis);
  const lage = flaechenLage(x0, x1, mr.breite);
  // Wie in create(): Das Bild sitzt um die Narbe des linken Abschlusses hoeher.
  const bildY = k(zeile) - ml.oberkante;
  const n = pm.length;
  // Die kleinste der bis zu drei Narben an dieser Spalte - ohne fuer jede Spalte eine Funktion zu bauen.
  const kleiner = (best: number | null, v: number | null | undefined): number | null =>
    v !== null && v !== undefined && (best === null || v < best) ? v : best;
  return (gx: number) => {
    if (gx < x0 || gx >= x1) return null;
    let best: number | null = null;
    if (gx >= lage.mitteVon && gx < lage.mitteBis) {
      const p = (((gx - lage.mitteVon) % (2 * n)) + 2 * n) % (2 * n);
      best = kleiner(best, pm[p < n ? p : 2 * n - 1 - p]);
    }
    if (gx >= lage.rechts && gx - lage.rechts < pr.length) best = kleiner(best, pr[gx - lage.rechts]);
    if (gx >= lage.links && gx - lage.links < pl.length) best = kleiner(best, pl[gx - lage.links]);
    return best === null ? null : bildY + best;
  };
}

/**
 * DER GRUND - alles, was seine Lage aus eigenen Koordinaten hat und nicht
 * von der Auflage-Regel bekommt: Gelaende, Wasser, Stege, Klappe, Kahn.
 *
 * Jede Zeile hier hat ihr Gegenstueck in `create()`, und jede muss genau
 * dasselbe ergeben, sonst platziert die Regel auf eine Flaeche, die es im
 * Spiel nicht gibt. Darum steht neben jeder Rechnung, welche Zeile der
 * Szene sie nachbildet.
 */
export function grundFlaechen(level: LevelDaten, teile: Teile): Flaeche[] {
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
   * `moor-links.oberkante` hoeher. Was darauf steht, prueft die Regel an
   * der gemalten Narbe (gelaendeNarbe), nicht an dieser Linie.
   */
  for (const [i, [von, bis, zeile]] of L.GELAENDE.entries()) {
    const narbe = gelaendeNarbe(von, bis, zeile, teile);
    aus.push({ id: `gelaende:${i}`, art: "gelaende",
      quelle: `Gelaende ${zahl(von)}-${zahl(bis)} (Zeile ${zahl(zeile)})`,
      von: k(von), bis: k(bis), oben: k(zeile), unten: UNTEN,
      wasser: false, beweglich: false, ...(narbe ? { narbe } : {}) });
  }

  // WASSER. Der Spiegel liegt in jedem Kanal WASSER_UNTER_KANTE unter der
  // Lauflinie (wasserY in create()); einen Koerper hat er nicht.
  for (const [i, [von, bis]] of L.KANAL.entries()) {
    aus.push({ id: `wasser:${i}`, art: "wasser",
      quelle: `Wasser ${zahl(von)}-${zahl(bis)}`,
      von: k(von), bis: k(bis), oben: wasserY, unten: wasserY,
      wasser: true, beweglich: false });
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

  // KLAPPEN, geschlossen. Ihr Koerper beginnt an der Bohlenlage, nicht an
  // der Bildoberkante (klappeKoerper in create()).
  const kl = teil("bruecken-klappe");
  for (const [i, e] of L.KLAPPEN.entries())
    aus.push({ id: traegerName("klappe", i), art: "klappe", quelle: `Klappe bei ${zahl(e.x)}`,
      von: k(e.x), bis: k(e.x) + kl.breite,
      oben: k(e.zeile) + kl.oberkante, unten: k(e.zeile) + kl.tragend,
      wasser: false, beweglich: true });
  // Drueben liegt sie auf der festen Auffahrt auf (logik/bruecke.ts).
  const af = L.KLAPPEN.length ? teil("bruecken-auffahrt") : null;
  if (af) for (const [i, e] of L.KLAPPEN.entries()) {
    const von = k(e.x) + kl.breite - BRUECKE.AUFLAGE;
    aus.push({ id: `auffahrt:${i}`, art: "steg", quelle: `Auffahrt der Klappe bei ${zahl(e.x)}`,
      von, bis: von + af.breite, oben: k(e.zeile) + af.oberkante, unten: k(e.zeile) + af.tragend,
      wasser: false, beweglich: false });
  }

  // KAEHNE, ueber ihren ganzen Fahrbereich (kahnX laeuft von `von` bis
  // `bis`, gemessen an der linken Kante).
  const kh = teil("kahn-beladen");
  for (const [i, e] of L.KAEHNE.entries()) {
    const fuss = k(e.zeile) + WASSER_UNTER_KANTE;
    aus.push({ id: traegerName("kahn", i), art: "kahn",
      quelle: `Kahn ${zahl(e.von)}-${zahl(e.bis)} (Fahrbereich)`,
      von: k(e.von), bis: k(e.bis) + kh.breite,
      oben: fuss - kh.hoehe + kh.oberkante, unten: fuss - kh.hoehe + kh.tragend,
      wasser: false, beweglich: true });
  }

  // EINWEGBOEDEN: Galerie und First. Sie tragen von oben; von unten und von
  // der Seite geht man hindurch (einwegBauen in create()).
  const einweg = (id: string, quelle: string, von: number, bis: number, zeile: number) =>
    aus.push({ id, art: "einweg", quelle, von: k(von), bis: k(bis), oben: k(zeile),
      unten: k(zeile) + EINWEG_DICKE, wasser: false, beweglich: false });
  for (const [i, m] of (L.MUEHLEN ?? []).entries())
    einweg(`galerie:${i}`, `Galerie der Muehle bei ${zahl(m.x)}`, ...m.galerie);
  for (const [i, d] of (L.DAECHER ?? []).entries())
    einweg(`first:${i}`, `First ${zahl(d.von)}-${zahl(d.bis)}`, d.von, d.bis, d.zeile);
  // Dazu jeder andere Einwegboden, den das Level angibt (logik/dorf.ts).
  for (const [i, [von, bis, zeile, art]] of (L.EINWEG ?? []).entries())
    einweg(`einweg:${i}`, `${art} ${zahl(von)}-${zahl(bis)}`, von, bis, zeile);
  // In der Muehle (Koop, ADR 0089): Bretterboeden und der Ast an der Bremse tragen von oben, Waende sind Kaesten.
  for (const [i, [von, bis, zeile]] of (L.BOEDEN ?? []).entries())
    einweg(`boden:${i}`, `Bretterboden ${zahl(von)}-${zahl(bis)}`, von, bis, zeile);
  for (const [i, e] of (L.BREMSEN ?? []).entries())
    einweg(`ast:${i}`, `Ast ${zahl(e.ast[0])}-${zahl(e.ast[1])}`, ...e.ast);
  for (const [i, [von, bis, oben, unten]] of (L.WAENDE ?? []).entries())
    aus.push({ id: `wand-koop:${i}`, art: "mauer", quelle: `Wand ${zahl(von)}-${zahl(bis)}`, von: k(von), bis: k(bis),
      oben: k(oben), unten: k(unten), wasser: false, beweglich: false });
  // Heuwagen und Einkaufswagen fahren an Land, sonst wie der Kahn; sie tragen nur von oben.
  for (const [art, name, liste] of [["anhaenger", "heuwagen", L.ANHAENGER], ["wagen", "einkaufswagen", L.WAGEN]] as const)
    for (const [i, e] of (liste ?? []).entries()) {
      const t = teil(name), oben = k(L.BODEN_ZEILE) - t.hoehe + t.oberkante;
      aus.push({ id: traegerName(art, i), art, quelle: `${name} ${zahl(e.von)}-${zahl(e.bis)} (Fahrbereich)`,
        von: k(e.von), bis: k(e.bis) + t.breite, oben, unten: oben + EINWEG_DICKE, wasser: false, beweglich: true });
    }

  /*
   * DER GALLIMARKT (logik/markt.ts). Was faehrt, steht hier dort, wo es beim
   * START steht: Nur wer dort liegt, faehrt mit. Dass im Weg der Autoscooter
   * nichts liegt, prueft werkzeug/level-pruefen.mjs.
   */
  const faehrt = (art: "gondel" | "scooter" | "stamm" | "platte" | "kurre" | "kran" | "schiff" | "jolle", nr: number, von: number, breite: number, oben: number) =>
    aus.push({ id: traegerName(art, nr), art, quelle: `${art} ${nr + 1}`, von, bis: von + breite,
      oben, unten: oben + EINWEG_DICKE, wasser: false, beweglich: true });
  let n = 0;
  for (const r of L.RAEDER ?? []) for (let i = 0; i < r.gondeln; i++) {
    const g = gondelLage(r, i, 0);
    faehrt("gondel", n++, g.x, k(GONDEL_BREIT), g.y);
  }
  const scooter = L.SCOOTER?.length ? teil("autoscooter") : null;
  if (scooter) for (const [i, e] of L.SCOOTER!.entries())
    faehrt("scooter", i, scooterLage(e, 0).x, scooter.breite, k(L.BODEN_ZEILE) - scooter.hoehe + scooter.oberkante);
  n = 0;
  for (const b of L.BAHNEN ?? []) for (let i = 0; i < b.staemme; i++) {
    const s = stammLage(b, i, 0);
    faehrt("stamm", n++, s.x, teil("baumstamm").breite, s.y);
  }
  for (const [i, w] of (L.WAAGEN ?? []).entries())
    faehrt("platte", i, k(w.platte[0]), k(w.platte[1] - w.platte[0]), k(L.BODEN_ZEILE - WAAGE_RUHE));
  for (const [i, [von, bis, oben, unten]] of (L.MAUERN ?? []).entries())
    aus.push({ id: `mauer:${i}`, art: "mauer", quelle: `Mauer ${zahl(von)}-${zahl(bis)}`, von: k(von), bis: k(bis),
      oben: k(oben), unten: k(unten ?? L.BODEN_ZEILE), wasser: false, beweglich: false });

  // Der Hafen (logik/hafen.ts), ebenso: wo es beim Start steht.
  for (const [i, e] of (L.KURREN ?? []).entries()) { const o = kurreLage(e, 0); faehrt("kurre", i, o.x, teil("kurre").breite, o.y); }
  for (const [i, e] of (L.KRAENE ?? []).entries()) { const o = kranLage(e, 0); faehrt("kran", i, o.x, teil("krankiste").breite, o.y); }
  n = 0;
  for (const e of L.SCHIFFE ?? []) for (const [dx, zeile, name] of e.boeden) faehrt("schiff", n++, k(e.von + dx), teil(name).breite, k(zeile));
  for (const [i, r] of (L.RUEMPFE ?? []).entries()) {
    for (const [j, [von, bis]] of rumpfWaende(r).entries())
      aus.push({ id: `wand:${i}:${j}`, art: "mauer", quelle: `Bordwand ${zahl(von)}-${zahl(bis)}`, von: k(von), bis: k(bis),
        oben: k(r.oben), unten: k(L.BODEN_ZEILE), wasser: false, beweglich: false });
    for (const [j, [von, bis]] of rumpfDeck(r).entries())
      aus.push({ id: `rumpf:${i}:${j}`, art: "einweg", quelle: `Deck ${zahl(von)}-${zahl(bis)}`, von: k(von), bis: k(bis),
        oben: k(r.oben), unten: k(r.oben) + EINWEG_DICKE, wasser: false, beweglich: false });
  }

  // Am Timmeler Meer (logik/meer.ts): Tretboot und Jolle, wo sie beim Start liegen; das Bootshaus ist ein Kasten.
  for (const [i, e] of (L.TRETBOOTE ?? []).entries()) {
    const t = teil("tretboot");
    aus.push({ id: traegerName("tretboot", i), art: "tretboot", quelle: `Tretboot ${zahl(e.von)}-${zahl(e.bis)} (Fahrbereich)`,
      von: tretbootX(e, 0), bis: k(e.bis) + t.breite, oben: k(e.zeile), unten: k(e.zeile) + EINWEG_DICKE, wasser: false, beweglich: true });
  }
  for (const [i, e] of (L.JOLLEN ?? []).entries())
    faehrt("jolle", i, k(e.von), teil("jolle").breite, k(e.zeile));
  for (const [i, b] of (L.BOOTSHAEUSER ?? []).entries())
    aus.push({ id: `bootshaus:${i}`, art: "mauer", quelle: `Bootshaus ${zahl(b.von)}-${zahl(b.bis)}`, von: k(b.von), bis: k(b.bis),
      oben: k(b.oben), unten: k(b.tuer), wasser: false, beweglich: false });

  // Im Moor (logik/moor.ts, ADR 0093): Soden, wo sie ungestoert liegen, und Loren am Startufer.
  for (const [i, [x, zeile]] of (L.SODEN ?? []).entries())
    aus.push({ id: traegerName("sode", i), art: "sode", quelle: `Sode bei ${zahl(x)}`, von: k(x), bis: k(x + SODE_BREIT),
      oben: k(zeile ?? L.BODEN_ZEILE), unten: k(zeile ?? L.BODEN_ZEILE) + EINWEG_DICKE, wasser: false, beweglich: true });
  for (const [i, e] of (L.LOREN ?? []).entries())
    aus.push({ id: traegerName("lore", i), art: "lore", quelle: `Lore ${zahl(e.von)}-${zahl(e.bis)} (Fahrbereich)`,
      von: k(e.von), bis: k(e.bis + LORE_BREIT), oben: k(loreZeile(L)), unten: k(loreZeile(L)) + EINWEG_DICKE, wasser: false, beweglich: true });

  return aus;
}

/**
 * Der Koerper eines Dings, das traegt - wie `koerper(...)` in create():
 * von der Narbe des Bildes bis zum Pfostenansatz, ueber die ganze Bildbreite.
 */
export function dingFlaeche(id: string, name: string, x: number, y: number,
                            t: TeilMasse): Flaeche {
  return { id, art: "ding", quelle: `${name} bei ${zahl(x, 2).replace(/0$/, "")}`,
    von: k(x), bis: k(x) + t.breite,
    oben: y - t.hoehe + t.oberkante, unten: y - t.hoehe + t.tragend,
    wasser: false, beweglich: false };
}

/**
 * Die Schranke am Stadiontor (torSchranke in create()): zehn Punkte breit,
 * so hoch wie das Tor selbst, faellt, sobald das Tor aufgeht. So hoch, weil
 * man vom Kopf eines Keilers aus acht Kacheln hoch kommt und sonst ohne Pokal
 * hinueberspringt. Sie haengt
 * am Tor - ihre Lage kommt aus dessen Unterkante `torY`.
 */
export function schrankeFlaeche(level: LevelDaten, teile: Teile, torY: number): Flaeche {
  const st = teile["stadiontor"], ks = teile["schranke"];
  if (!st || !ks) throw new Error("stadiontor oder schranke fehlt in kulisse-teile.json");
  const sx = k(level.STADION.x) + st.breite * 0.21 + ks.breite * 0.45;
  return { id: "schranke", art: "schranke", quelle: "Schranke am Stadiontor",
    von: sx, bis: sx + 10, oben: torY - st.hoehe, unten: torY,
    wasser: false, beweglich: true };
}

export type Strecke = readonly [number, number];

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
export function freieTeile(f: Flaeche, alle: readonly Flaeche[]): Strecke[] {
  // Gemerkt je Flaechenliste: Jedes Teil fragt dieselben Flaechen derselben Liste. Eine Liste wird
  // nach dem Bauen nicht mehr veraendert (levelPlatzieren baut fuer jeden Durchgang eine neue).
  let je = frei.get(alle);
  if (!je) { je = new Map(); frei.set(alle, je); }
  let aus = je.get(f);
  if (!aus) { aus = freieTeileRechnen(f, alle); je.set(f, aus); }
  return aus;
}
const frei = new WeakMap<readonly Flaeche[], Map<Flaeche, Strecke[]>>();

function freieTeileRechnen(f: Flaeche, alle: readonly Flaeche[]): Strecke[] {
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
  /** Groesste Luft unter einem tragenden Stueck des Fusses (0 bis HOECHSTE_LUFT). */
  luftPx: number;
  /** Worauf es liegt, lesbar. */
  unterlage: string;
  /** Wie viele getrennte Ebenen unter der Fussspanne liegen. */
  ebenen: number;
  /** Bei `steckt`: worin, und wie tief - die Szene zeichnet danach. */
  steckt?: { in: Untergrund; px: number };
  /**
   * Liegt es SONST richtig, nur auf etwas, das sich bewegt: dessen Quelle.
   * Ob es darauf liegen darf, entscheidet der Aufrufer - ein Ball faehrt
   * mit (R6, gebaut 18.12., logik/mitfahren.ts), alles andere nicht.
   */
  aufBeweglichem?: string;
  grund?: string;
}

interface Stueck { f: Flaeche; von: number; bis: number }

/** Die freien Stuecke der gegebenen Flaechen unter einer Spanne. */
function stueckeUnter(fv: number, fb: number, kandidaten: readonly Flaeche[],
                      alle: readonly Flaeche[]): Stueck[] {
  const aus: Stueck[] = [];
  for (const f of kandidaten) {
    // Eine Flaeche neben der Spanne hat darunter keine freien Stuecke - ohne freieTeile zu fragen.
    // Das Ergebnis bleibt dasselbe; der Levelmaker prueft damit ein volles Level in wenigen
    // Millisekunden (ADR 0094), vorher rechnete jedes Teil alle Flaechen des Levels durch.
    if (f.bis <= fv || f.von >= fb) continue;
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

/** Wo der Boden aufhoert - fuer die Meldung, nicht fuer die Rechnung. */
function woEsFehlt(fv: number, fb: number, boden: readonly Strecke[]): string {
  const erstes = boden[0], letztes = boden[boden.length - 1];
  if (!erstes || !letztes) return "nichts darunter";
  const teile: string[] = [];
  if (erstes[0] - fv > HOECHSTE_LUFT) teile.push(`Boden beginnt erst bei ${kachelText(erstes[0])}`);
  for (let i = 1; i < boden.length; i++) {
    const a = boden[i - 1]![1], b = boden[i]![0];
    if (b - a > HOECHSTE_LUFT) teile.push(`Luecke ${kachelText(a)}-${kachelText(b)}`);
  }
  if (fb - letztes[1] > HOECHSTE_LUFT) teile.push(`Boden endet bei ${kachelText(letztes[1])}`);
  return teile.join(", ");
}

const quellen = (s: readonly Stueck[]) => [...new Set(s.map((x) => x.f.quelle))].join(" + ");

/**
 * WO EIN TEIL HINGEHOERT - oder warum es nirgends hingehoert.
 *
 * `x` ist die linke Bildkante in Kacheln, wie in den Leveldaten. Ein Teil,
 * das selbst eine Flaeche bildet, muss sich vorher aus `flaechen`
 * herausnehmen (sonst steht es auf sich selbst).
 *
 *   steht     Fusslinie auf die hoechste - oder mit `wahl` die oberste bzw.
 *             unterste - Ebene unter der Fussspanne. Mindestens
 *             MINDEST_AUFLAGE davon muss aufliegen, hoechstens
 *             HOECHSTE_LUFT Luft. Auf Gelaende zaehlt dabei die GEMALTE
 *             Narbe Spalte fuer Spalte: Eine Spalte liegt auf, wenn die
 *             Narbe dort hoechstens HOECHSTE_LUFT unter dem Fuss liegt.
 *             Wasser traegt nicht.
 *   schwimmt  Fusslinie auf den Wasserspiegel; der Fuss muss zu
 *             MINDEST_AUFLAGE ueber Wasser liegen.
 *   steckt    um `eintauchen.wasser` unter den Spiegel, wenn der Fuss ueber
 *             Wasser liegt, sonst um `eintauchen.land` unter die
 *             Oberflaeche - Auflage dann wie bei `steht`, gemessen an der
 *             tieferen Fusslinie.
 *   frei      immer in Ordnung (Pokale, R1).
 *   haengt    gibt es noch nicht; wer es braucht, baut es hier.
 *
 * Bewegliche Unterlagen sind ein Verstoss (R6), bis Mitfahren gebaut ist.
 * Und was in einen festen Koerper ragt - ein Halm unter dem Steg, eine
 * Sode in der Kante, ein Torfblock im anderen -, steht nicht, sondern
 * steckt fest. Eine Ueberlappung, die nur aufginge, wenn eines VOR dem
 * anderen stuende, gibt es nicht (entschieden 18.12.: im Level aufloesen).
 */
export function auflage(teil: AuflageTeil, x: number, flaechen: readonly Flaeche[],
                        wahl?: Wahl): AuflageErgebnis {
  // Nur fuer Meldungen - erst gebaut, wenn es eine gibt.
  const wo = () => `${teil.name} bei ${zahl(x, 2).replace(/0$/, "")}`;
  const nein = (grund: string, rest: Partial<AuflageErgebnis> = {}): AuflageErgebnis =>
    ({ ok: false, y: null, getragenAnteil: 0, luftPx: 0, unterlage: "",
       ebenen: 0, ...rest, grund: `${wo()}: ${grund}` });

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
  const tiefeIn = (u: Untergrund): number | string => {
    const t = teil.eintauchen?.[u];
    return t === undefined
      ? `steckt im ${u === "wasser" ? "Wasser" : "Land"}, aber ohne \`eintauchen.${u}\``
      : t;
  };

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
      const t = tiefeIn("wasser");
      if (typeof t === "string") return nein(t);
      tiefe = t;
    }
    const yFuss = spiegel + tiefe;
    const ergebnis: AuflageErgebnis = { ok: true, y: yFuss + fussUnten,
      getragenAnteil: wasserAnteil, luftPx: 0, unterlage: quellen(wasserStuecke), ebenen: 1,
      ...(teil.auflage === "steckt" ? { steckt: { in: "wasser" as const, px: tiefe } } : {}) };
    const g = ragtIn(yFuss, spiegel);
    if (g) return { ...ergebnis, ok: false, grund: `${wo()}: ${ragtText(g)}` };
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
  if (wahl === "mitte" && ebenen.length < 3)
    return nein(`Wahl "mitte", aber unter dem Fuss liegen nur ${ebenen.length} Ebenen`, { ebenen: ebenen.length });
  const ebene = wahl === "mitte" ? ebenen[1]! : wahl === "unten" ? ebenen[ebenen.length - 1]! : ebenen[0]!;
  const tragen = stuecke.filter((s) => s.f.oben >= ebene && s.f.oben <= ebene + HOECHSTE_LUFT);
  let tiefe = 0;
  if (teil.auflage === "steckt") {
    const t = tiefeIn("land");
    if (typeof t === "string") return nein(t);
    tiefe = t;
  }
  const yFuss = ebene + tiefe;

  /*
   * Was traegt, Spalte fuer Spalte. Eine gerade Flaeche (Ding, Steg) traegt
   * ueber ihre ganze freie Spanne - sie liegt ja auf dieser Ebene. Auf
   * Gelaende entscheidet die gemalte Narbe: ueber einer Kerbe oder dem
   * abfallenden Abschluss liegt der Fuss nicht auf, auch wenn der Koerper
   * darunter weitergeht.
   */
  const getragen: [number, number][] = [];
  const kerben: Array<[number, number, number]> = [];
  let luft = 0;
  for (const s of tragen) {
    if (!s.f.narbe) {
      getragen.push([s.von, s.bis]);
      luft = Math.max(luft, s.f.oben - ebene);
      continue;
    }
    for (let gx = Math.floor(s.von); gx < s.bis; gx++) {
      const a = Math.max(s.von, gx), b = Math.min(s.bis, gx + 1);
      if (b <= a) continue;
      const n = s.f.narbe(gx);
      const l = n === null ? Infinity : n - yFuss;
      if (l <= HOECHSTE_LUFT) {
        // Anliegende Spalten gleich zusammen: vereinigen kaeme auf dieselben Strecken, nur langsamer.
        const z = getragen[getragen.length - 1];
        if (z && z[0] <= a && a <= z[1]) z[1] = Math.max(z[1], b);
        else getragen.push([a, b]);
        luft = Math.max(luft, l);
      }
      else kerben.push([a, b, l]);
    }
  }
  const anteil = laenge(vereinigen(getragen)) / spanne;
  const ergebnis: AuflageErgebnis = { ok: true, y: yFuss + fussUnten,
    getragenAnteil: anteil, luftPx: luft, unterlage: quellen(tragen), ebenen: ebenen.length,
    ...(teil.auflage === "steckt" ? { steckt: { in: "land" as const, px: tiefe } } : {}) };

  const beweglich = tragen.find((s) => s.f.beweglich);
  if (beweglich) {
    // Nur wenn es sonst richtig laege, ist "faehrt mit" eine Antwort.
    const sonstRichtig = genug(anteil) && !ragtIn(yFuss, ebene);
    return { ...ergebnis, ok: false,
      ...(sonstRichtig ? { aufBeweglichem: beweglich.f.quelle } : {}),
      grund: `${wo()}: steht auf ${beweglich.f.quelle} - beweglich; mitfahren `
        + `koennen bisher nur Baelle (R6)` };
  }
  if (!genug(anteil)) {
    const teile: string[] = [];
    const boden = woEsFehlt(fv, fb, vereinigen(tragen.map((s) => [s.von, s.bis])));
    if (boden) teile.push(boden);
    // Zusammenhaengende Kerbspalten als EINE Angabe, mit ihrer tiefsten Stelle.
    const zusammen: Array<[number, number, number]> = [];
    for (const [a, b, l] of kerben.sort((p, q) => p[0] - q[0])) {
      const z = zusammen[zusammen.length - 1];
      if (z && a <= z[1] + 1e-9) { z[1] = b; z[2] = Math.max(z[2], l); }
      else zusammen.push([a, b, l]);
    }
    for (const [a, b, l] of zusammen)
      teile.push(l === Infinity
        ? `keine sichtbare Narbe bei ${kachelText(a, 2)}-${kachelText(b, 2)}`
        : `Narbe bis ${zahl(l)} px unter dem Fuss bei ${kachelText(a, 2)}-${kachelText(b, 2)}`);
    return { ...ergebnis, ok: false, grund: `${wo()}: nur ${Math.round(anteil * 100)} % `
      + `des Fusses haben Boden (${teile.join(", ")})` };
  }
  const g = ragtIn(yFuss, ebene);
  if (g) return { ...ergebnis, ok: false, grund: `${wo()}: ${ragtText(g)}` };
  return ergebnis;
}

// --- Das ganze Level platzieren -----------------------------------------

/** Ein platziertes Teil - das, was die Szene zeichnet und die Pruefung meldet. */
export interface Platz {
  tabelle: Tabelle;
  /** Zeile in der Tabelle, ab 0. */
  nr: number;
  name: string;
  /** x wie in der Tabelle: linke Bildkante; bei RETTUNG der Punkt, an dem der Mast steht. */
  x: number;
  /** Linke Bildkante in Kacheln - immer. */
  xLinks: number;
  wahl?: Wahl;
  auflage: AuflageArt;
  /**
   * Bildunterkante in Spielpixeln. Bei `frei` die getippte Hoehe. null nur,
   * wenn die Regel gar keine Hoehe findet - dann zeichnet die Szene das
   * Teil auf die Bodenzeile und markiert es (R5).
   */
  y: number | null;
  ergebnis: AuflageErgebnis;
  /** null = in Ordnung. */
  verstoss: string | null;
  /** Begruendung, wenn der Verstoss eine bekannte Ausnahme ist (AUSNAHMEN). */
  ausnahme: string | null;
  /**
   * Ein Ball auf Klappe oder Kahn: kein Verstoss, er faehrt mit (R6). Steht
   * trotzdem in jeder Pruefung - wer liest, soll wissen, dass er sich bewegt.
   */
  faehrtMit: string | null;
}

export interface Platzierung {
  teile: Platz[];
  /** Alle Flaechen nach dem Platzieren: Grund, Dinge, Schranke. */
  flaechen: Flaeche[];
  /** Unterkante des Stadiontors - Schranke und Torkoerper haengen daran. */
  torY: number;
  /** Ausnahmen, zu denen es keinen Verstoss gibt (selbst ein Fehler). */
  verwaist: Ausnahme[];
}

/** Die Masse eines Teils, wie auflage() sie braucht. Der Levelmaker setzt damit Teile auf tragende Stellen. */
export function auflageTeil(name: string, t: TeilMasse, art?: AuflageArt): AuflageTeil {
  if (typeof t.eintauchen === "number")
    throw new Error(`kulisse-teile.json ist veraltet: "${name}" hat eintauchen als Zahl `
      + `statt { wasser, land } - erst \`npm run kulisse\``);
  return { name, breite: t.breite, hoehe: t.hoehe, auflage: art ?? t.auflage ?? "steht",
    ...(t.fussUnten !== undefined ? { fussUnten: t.fussUnten } : {}),
    ...(t.fussVon !== undefined ? { fussVon: t.fussVon } : {}),
    ...(t.fussBis !== undefined ? { fussBis: t.fussBis } : {}),
    ...(t.eintauchen !== undefined ? { eintauchen: t.eintauchen } : {}),
    oberkante: t.oberkante, tragend: t.tragend };
}

const LEER: AuflageErgebnis = { ok: false, y: null, getragenAnteil: 0, luftPx: 0,
  unterlage: "", ebenen: 0 };

/**
 * DAS LEVEL NACH DER REGEL - in zwei Durchgaengen, weil manches auf dem
 * steht, was die Regel erst platziert.
 *
 *   1. Auf den GRUND (grundFlaechen): DINGE und das Stadiontor. Ein Pfahl steckt im Wasser, ein Torfblock steht auf dem
 *      Gelaende - ihre Hoehe haengt an nichts, was hier erst entsteht.
 *      Danach sind ihre Koerper bekannt: die Flaechen der Dinge und die
 *      Schranke, die am Tor haengt.
 *   2. Auf ALLES: SCHMUCK, BAELLE, die Eckfahnen. Ein Ball liegt auf dem Pfahl, und
 *      der Pfahl steht seit Durchgang 1 fest. Schmuck darf auf einem Ding
 *      stehen (Heide auf einem Torfblock), wenn das Level es so will.
 *
 * Und dann noch einmal die Dinge, diesmal gegen alles: Ein Ding, das in
 * einem anderen steckt oder auf ihm stuende, kommt zwischen allen Teilen
 * anders heraus als auf dem Grund allein - das ist genau die Ueberlappung,
 * die nur in der Tiefe aufginge (Moortreppe, entschieden 18.12.: im Level
 * aufloesen). Ein Ding AUF einem Ding gibt es damit nicht; braucht ein
 * Level das, bekommt es einen dritten Durchgang, keinen Sonderfall.
 *
 * POKALE sind `frei` und behalten ihre getippte Hoehe - so, wie die Szene
 * sie bisher setzte: im Kanal um WASSER_UNTER_KANTE tiefer, dazu die
 * oberkante des Pokalbilds.
 */
export function levelPlatzieren(level: LevelDaten, teile: Teile): Platzierung {
  const L = level;
  const grund = grundFlaechen(L, teile);
  const aus: Platz[] = [];
  const ausnahmen = [...(L.AUSNAHMEN ?? [])];
  const benutzt = new Set<Ausnahme>();

  const setzen = (tabelle: Tabelle, nr: number, name: string, x: number, xLinks: number,
                  flaechen: readonly Flaeche[], wahl?: Wahl, art?: AuflageArt): Platz => {
    const t = teile[name];
    if (!t) {
      return { tabelle, nr, name, x, xLinks, ...(wahl ? { wahl } : {}), auflage: art ?? "steht",
        y: null, ergebnis: LEER, ausnahme: null, faehrtMit: null,
        verstoss: `${name} bei ${zahl(x)}: fehlt in kulisse-teile.json` };
    }
    const at = auflageTeil(xLinks === x ? name : `${name} (Punkt ${zahl(x)})`, t, art);
    const e = auflage(at, xLinks, flaechen, wahl);
    return { tabelle, nr, name, x, xLinks, ...(wahl ? { wahl } : {}), auflage: at.auflage,
      y: e.y, ergebnis: e, verstoss: e.ok ? null : (e.grund ?? "Verstoss ohne Grund"),
      ausnahme: null, faehrtMit: null };
  };

  // --- Durchgang 1: auf den Grund.
  const dinge = L.DINGE.map(([x, name, wahl], i) =>
    setzen("DINGE", i, name, x, x, grund, wahl));
  const tor = setzen("STADION", 0, "stadiontor", L.STADION.x, L.STADION.x, grund);
  const torY = tor.y ?? k(L.BODEN_ZEILE);
  const dingFlaechen: Flaeche[] = [];
  for (const p of dinge) {
    const t = teile[p.name];
    if (!t || p.y === null || (t.rolle !== "plattform" && t.rolle !== "boden")) continue;
    dingFlaechen.push(dingFlaeche(`ding:${p.nr}`, p.name, p.x, p.y, t));
  }
  const alle = [...grund, ...dingFlaechen, schrankeFlaeche(L, teile, torY)];

  // Die Dinge noch einmal, gegen alles (siehe oben).
  for (const p of [...dinge, tor]) {
    if (p.verstoss || p.y === null) continue;
    const eigen = p.tabelle === "DINGE" ? `ding:${p.nr}` : "schranke";
    const nochmal = setzen(p.tabelle, p.nr, p.name, p.x, p.xLinks,
      alle.filter((f) => f.id !== eigen), p.wahl);
    if (nochmal.verstoss === null && nochmal.y !== null && Math.abs(nochmal.y - p.y) < 0.01)
      continue;
    p.verstoss = `${p.name} bei ${zahl(p.x, 2).replace(/0$/, "")}: ueberlappt ein anderes Teil - `
      + `auf dem Grund allein Unterkante ${zahl(p.y)}, zwischen allen Teilen: `
      + (nochmal.verstoss ?? `Unterkante ${zahl(nochmal.y ?? NaN)} auf ${nochmal.ergebnis.unterlage}`);
  }

  // --- Durchgang 2: auf alles.
  const schmuck = L.SCHMUCK.map(([x, name, wahl], i) =>
    setzen("SCHMUCK", i, name, x, x, alle, wahl));
  /*
   * Ein Ball auf Klappe oder Kahn faehrt mit (R6): Die Szene
   * erkennt ihn beim Start an seiner LAGE - Fuss zwischen Koerperoberkante
   * und sichtbarem Deck, +-2 px - und legt ihn auf das Deck. Die Regel legt
   * ihn auf die Koerperoberkante, das liegt in diesem Fenster.
   */
  const baelle = L.BAELLE.map(([x, wahl], i) => {
    const p = setzen("BAELLE", i, "ball", x, x, alle, wahl, "steht");
    if (p.verstoss && p.ergebnis.aufBeweglichem) {
      p.faehrtMit = `faehrt mit ${p.ergebnis.aufBeweglichem} (R6, gebaut)`;
      p.verstoss = null;
    }
    return p;
  });
  const zettel = (L.ZETTEL ?? []).map(([x, art, wahl], i) => setzen("ZETTEL", i, art, x, x, alle, wahl));
  /*
   * RETTUNG ist ein PUNKT - dort setzt der Sturz den Wolf wieder ein. Die
   * Fahne steht mit ihrem Mast darauf: Beide Fahnenbilder tragen den Mast
   * am linken Rand (fussVon-fussBis), und die Szene setzt sie mit der
   * linken Kante - so bleibt der Mast stehen, wenn eine erloschene Fahne
   * aufflammt und ihr Bild wechselt.
   */
  const fahnen = L.RETTUNG.map((x, i) => {
    const name = i === 0 ? "eckfahne-an" : "eckfahne-aus";
    const t = teile[name];
    const mast = t ? ((t.fussVon ?? 0) + (t.fussBis ?? t.breite)) / 2 : 0;
    return setzen("RETTUNG", i, name, x, x - mast / KACHEL, alle);
  });

  /*
   * DIE PFOSTEN DER STEGE stehen auf dem Boden unter dem Steg - auch sie
   * sind Teile, die auf etwas stehen, und auch unter ihnen hat die Narbe
   * Kerben (Pfosten 155,8 stand 2,5 px ueber einer, B0). Wo sie sitzen,
   * bestimmt der Steg (stegPfosten); hier wird nur ihre Unterkante
   * gerechnet: Sie stecken wie ein Pfahl im Boden (AUFLAGE "pfahl", land).
   * Ihr Bild wird bis ans Brett gezogen - geprueft wird darum nur der Fuss,
   * mit einer Hoehe von einem Pixel, sonst "ragte" jeder Pfosten in seinen
   * eigenen Steg. Die Wahl ist "unten": Ueber dem Pfosten liegt der Steg.
   */
  const pfahl = teile["pfahl"];
  const pfostenVon = (tabelle: "NIEDRIG" | "EINWEG", stege: ReadonlyArray<readonly [number, number, ...unknown[]]>): Platz[] =>
    stege.flatMap(([von, bis], i) =>
      stegPfosten(k(von), k(bis)).map((p, j): Platz => {
        const x = p.links / KACHEL;
        if (!pfahl) {
          return { tabelle, nr: i * 2 + j, name: "pfahl", x, xLinks: x,
            auflage: "steckt", y: null, ergebnis: LEER, ausnahme: null, faehrtMit: null,
            verstoss: "pfahl fehlt in kulisse-teile.json" };
        }
        const at: AuflageTeil = { name: "Steg-Pfosten", breite: p.breite, hoehe: 1,
          auflage: "steckt", oberkante: 0, tragend: 1,
          ...(pfahl.eintauchen ? { eintauchen: pfahl.eintauchen } : {}) };
        const e = auflage(at, x, alle, "unten");
        return { tabelle, nr: i * 2 + j, name: "pfahl", x, xLinks: x,
          wahl: "unten", auflage: "steckt", y: e.y, ergebnis: e, ausnahme: null, faehrtMit: null,
          verstoss: e.ok ? null : (e.grund ?? "Verstoss ohne Grund") };
      }));
  const pfosten = pfostenVon("NIEDRIG", L.NIEDRIG);
  // Die Stege aus dem Levelmaker (STEG_ART) stehen genauso auf Pfosten. Die Nummer zaehlt
  // nur diese Stege, in ihrer Reihenfolge in EINWEG - so findet die Szene sie wieder.
  const stegPfaehle = pfostenVon("EINWEG", (L.EINWEG ?? []).filter((e) => e[3] === STEG_ART));

  // --- Frei: getippte Hoehe.
  const imKanal = (x: number) => L.KANAL.some(([von, bis]) => x > von && x < bis);
  const pokale = L.POKALE.map(([x, z, art], i): Platz => {
    const name = `pokal-${art}`;
    const p = setzen("POKALE", i, name, x, x, alle);
    if (p.verstoss) return p;
    p.y = k(z) + (imKanal(x) ? WASSER_UNTER_KANTE : 0) + (teile[name]?.oberkante ?? 0);
    return p;
  });

  aus.push(...schmuck, ...dinge, ...baelle, ...zettel, ...pokale, ...fahnen, ...pfosten, ...stegPfaehle, tor);
  for (const p of aus) {
    if (!p.verstoss) continue;
    const a = ausnahmen.find((n) => n.tabelle === p.tabelle && n.x === p.x);
    if (!a) continue;
    p.ausnahme = a.grund;
    benutzt.add(a);
  }
  return { teile: aus, flaechen: alle, torY,
    verwaist: ausnahmen.filter((a) => !benutzt.has(a)) };
}

/** Alle Flaechen des Levels, wie die Szene sie baut - nach dem Platzieren. */
export function oberflaechen(level: LevelDaten, teile: Teile): Flaeche[] {
  return levelPlatzieren(level, teile).flaechen;
}

// --- Die Pruefung ueber ein ganzes Level --------------------------------

export type Befund = Platz;

/** Jedes platzierte Teil mit seinem Ergebnis - auch die, die in Ordnung sind. */
export function befundeLevel(level: LevelDaten, teile: Teile): Befund[] {
  return befundeAus(levelPlatzieren(level, teile));
}

/** Wie befundeLevel, aus einer schon gerechneten Platzierung - wer auch die Flaechen braucht, platziert nur einmal. */
export function befundeAus(p: Platzierung): Befund[] {
  return [...p.teile, ...p.verwaist.map((a, i): Befund => ({
    tabelle: "AUSNAHMEN", nr: i, name: a.tabelle, x: a.x, xLinks: a.x, auflage: "steht",
    y: null, ergebnis: LEER, ausnahme: null, faehrtMit: null,
    verstoss: `Ausnahme ${a.tabelle} bei ${zahl(a.x, 3)} hat keinen Verstoss (mehr) - `
      + `sie gehoert weg ("${a.grund}")` }))];
}

/**
 * Was nicht einfach steht - Verstoesse, bekannte Ausnahmen und was
 * mitfaehrt. Nur ein Verstoss haelt den Bau an (`sperrend`); die anderen
 * werden immer mit aufgezaehlt: Still gruen waere gelogen.
 */
export function pruefeLevel(level: LevelDaten, teile: Teile): Befund[] {
  return befundeLevel(level, teile).filter((b) => b.verstoss !== null || b.faehrtMit !== null);
}

/** Nur was den Bau anhalten muss (R5, R7). */
export const sperrend = (befunde: readonly Befund[]): Befund[] =>
  befunde.filter((b) => b.verstoss !== null && b.ausnahme === null);
