/**
 * ALLE BAUSTEINE DES LEVELMAKERS (ADR 0097) - ohne Phaser.
 *
 * Regel des Betreibers (31.12.2026): Jedes Element, das in einem eingebauten
 * Level vorkommt, steht auch im Levelmaker zur Verfuegung. Darum gibt es hier
 * zwei Listen, die werkzeug/levelmaker-alle-pruefen.mjs gegen das Schema des
 * Bauplans (logik/bauplan.ts) und gegen alle eingebauten Level haelt:
 *
 *   TEIL_ARTEN    die Werkzeuge: was ein Kind antippt oder zieht, und welche
 *                 Tabellen eines Levels daraus werden. Fehlt fuer eine Tabelle
 *                 ein Werkzeug, ist die Pruefung rot.
 *   bilderVon     fuer JEDE Tabelle, wie ein Eintrag im Levelmaker aussieht
 *                 (Atlasteile, Kaesten, Wege). Damit zeigt der Levelmaker auch
 *                 ein eingebautes Level ganz, das er als Bauplan oeffnet.
 *
 * Ein gesetzter Baustein ist ein `Teil`: Werkzeug, Anker, Stufe. Erst
 * `teilEintraege` macht daraus Tabelleneintraege, mit allem, was dazugehoert
 * (der Kahn faehrt in seinem Graben, die Fluegelbremse bringt ihre Muehle mit,
 * die Dosen ihren Pokal). So bleiben Baustein und Bauplan getrennt: Der Bauplan
 * ist ein gewoehnliches Level, der Teil nur die Erinnerung des Levelmakers, was
 * zusammengehoert (Radierer, erneutes Antippen).
 *
 * Die Vorlagen stammen aus den eingebauten Leveln: Abstaende, Hoehen und Takte,
 * die dort gespielt und geprueft sind, nur verschoben. Parameter gibt es als
 * wenige feste Stufen; erneutes Antippen nimmt die naechste.
 */
import type { Teile } from "./auflage.ts";
import { ALLE_LEVEL, type Kulisse } from "./level-liste.ts";
import { AUFZUG, PLATTE_BREIT, SPERRE, TUER_HOCH } from "./koop-stellen.ts";
import { LORE_BREIT, LORE_HOCH, SODE_BREIT } from "./moor.ts";
import { GONDEL_BREIT, WAAGE_RUHE } from "./markt.ts";
import { STRASSE_BREIT } from "./dorf.ts";
import { k, KACHEL, WASSER_UNTER_KANTE } from "./werte.ts";

// --- Was ein gesetzter Baustein ist ---------------------------------------------------

/** Ein Eintrag aus einem eingebauten Level, so wie er ist (nur beim Oeffnen eines eingebauten Levels, DEV). */
export const ROH = "roh";

export interface Teil {
  /** Werkzeug aus TEIL_ARTEN oder ROH. */
  readonly art: string;
  /** Anker in Kacheln (linke Kante oder Mitte, je nach Werkzeug). */
  readonly x: number;
  /** Gewaehlte Stufe (0 ...). */
  readonly stufe: number;
  /** Ende eines gezogenen Streifens (Kacheln). */
  readonly bis?: number;
  /** Teilname, wo das Werkzeug mehrere Bilder kennt (Zier). */
  readonly name?: string;
  /** Nur ROH: Tabelle und Eintrag, unveraendert. */
  readonly roh?: { readonly tabelle: string; readonly eintrag: unknown };
}

export type Reiter = "boden" | "wasser" | "bewegt" | "gegner" | "sammeln" | "spezial" | "zier" | "zuzweit";
/** Die Reiter der Werkzeugleiste, in dieser Reihenfolge; "Zu zweit" nur in Leveln zu zweit. */
export const REITER: ReadonlyArray<{ readonly id: Reiter; readonly wort: string; readonly bild: string }> = [
  { id: "boden", wort: "Boden", bild: "moor-mitte" },
  { id: "wasser", wort: "Am Wasser", bild: "kahn-beladen" },
  { id: "bewegt", wort: "Bewegt", bild: "heuwagen" },
  { id: "gegner", wort: "Gefahr", bild: "fuchs" },
  { id: "sammeln", wort: "Sammeln", bild: "ball" },
  { id: "spezial", wort: "Spezial", bild: "muehle" },
  { id: "zier", wort: "Zier", bild: "birke" },
  { id: "zuzweit", wort: "Zu zweit", bild: "waagplatte" },
];

/** Tabellen, die nur einen Wert haben statt einer Liste. */
export const EINZELWERT = new Set(["BOLLERWAGEN", "VERLEIH"]);

/** Was ein Werkzeug fuer seine Eintraege wissen darf. */
export interface Umgebung {
  /** So viele Eintraege hat die Tabelle schon, bevor dieser Teil seine anhaengt (fuer Verweise). */
  readonly nr: (tabelle: string) => number;
  readonly boden: number;
}

/** Ein Hinweis fuer das Kind oder null, wenn der Teil so stehen kann. */
export type Pruefung = (t: Teil, ctx: PruefUmgebung) => string | null;
export interface PruefUmgebung {
  readonly groesse: number;
  readonly typ: "allein" | "zuzweit";
  /** Wasser bei x (Kacheln)? */
  readonly nass: (x: number) => boolean;
  /** Der Graben bei x oder null. */
  readonly graben: (x: number) => readonly [number, number] | null;
  /** Trockenes, flaches Land auf der Bodenzeile ueber die ganze Spanne? */
  readonly land: (von: number, bis: number) => boolean;
}

export interface TeilArt {
  readonly id: string;
  readonly wort: string;
  readonly reiter: Reiter;
  /** Kartenbild aus dem Atlas; leer: gezeichnet. */
  readonly bild: string;
  /** Welche Tabellen dieser Baustein fuellt (fuer das CI-Tor, levelmaker-alle-pruefen.mjs). */
  readonly tabellen: readonly string[];
  /** Nur in Zu-zweit-Leveln. */
  readonly zuzweit?: true;
  /**
   * Das Levelpaket mit seinen Bildern, wenn sie nicht in "menue" oder "gemein" liegen (kunst/kulisse-pakete.mjs).
   * Muss zu PAKET_JE_TABELLE passen (logik/level-liste.ts); das prueft levelmaker-alle-pruefen.mjs.
   */
  readonly paket?: string;
  /** Wird als Streifen gezogen; sonst gesetzt mit einem Tipp. */
  readonly gezogen?: { readonly min: number; readonly standard: number; readonly max: number };
  /** Die Stufen in Kinderworten; erneutes Antippen nimmt die naechste. */
  readonly stufen: readonly string[];
  readonly hoechstens: number;
  /** Rastet auf ganze (1) oder halbe (0.5) Kacheln. */
  readonly raster: 1 | 0.5;
  /** Wie der Teil aus dem Tipp wird: Anker relativ zum Finger (Kacheln). */
  readonly versatz?: number;
  /** Graebt oder fuellt Gelaende, das der Baustein braucht (Kanal fuer die Klappe ...). */
  readonly gelaende?: { readonly wasser?: (t: Teil) => ReadonlyArray<readonly [number, number]>;
    readonly land?: (t: Teil) => ReadonlyArray<readonly [number, number]>;
    readonly huegel?: (t: Teil) => ReadonlyArray<readonly [number, number, number]> };
  readonly pruefen?: Pruefung;
  /** Die Tabelleneintraege dieses Teils. */
  eintraege(t: Teil, u: Umgebung): Readonly<Record<string, unknown>>;
}

// --- Die Vorlagen ----------------------------------------------------------------------

const BODEN = 13;
const r = (x: number, n = 3): number => Number(x.toFixed(n));
const stufeVon = <T>(t: Teil, liste: readonly T[]): T => liste[Math.min(liste.length - 1, Math.max(0, t.stufe))]!;
/** Nur wenn er gesetzt ist: Ein Versatz von 0 steht in keinem eingebauten Level. */
const mitVersatz = (v: number | undefined) => (v ? { versatz: v } : {});

const anLand = (breite: number, was = "Das"): Pruefung => (t, u) =>
  u.land(t.x, t.x + breite) ? null : `${was} braucht flachen Boden.`;
const zuZweit: Pruefung = (_t, u) => u.typ === "zuzweit" ? null : "Das geht nur in einem Level zu zweit.";
const und = (...p: Pruefung[]): Pruefung => (t, u) => { for (const f of p) { const h = f(t, u); if (h) return h; } return null; };

/**
 * So hoch ist die Mauer der Raeuberleiter (wie in der Koop-Probe und an der Schleuse) und die Wand ueber der Tuer mit
 * Riegel: allein zu hoch, mit Raeuberleiter sicher (koopRegeln: SOLO_HOEHE + 0,4 bis RAEUBER_HOEHE - 0,6).
 */
const MAUER_HOCH = 4.3;
/** So breit ist die Mauer der Raeuberleiter und die Mauer ueber der Tuer mit Riegel (Kacheln). */
const MAUER_BREIT = 3;
/** So viel weiter rechts (Kacheln) als die Tuer beginnt die Mauer ueber ihr: 2,4 Spielpixel. */
const TUER_FUGE = 0.05;
/** So lang ist der Kahn (kahn-beladen, 421 Spielpixel), in Kacheln. */
const KAHN_LANG = 421 / KACHEL;

const ARTEN: TeilArt[] = [];
const art = (a: TeilArt): void => { ARTEN.push(a); };

// ---- Boden & Wasser
art({ id: "niedrig", wort: "Fester Steg", reiter: "boden", bild: "bohlen-mittel", tabellen: ["NIEDRIG"],
  gezogen: { min: 4, standard: 5, max: 8 }, stufen: ["Hoch", "Mittel", "Tief"], hoechstens: 20, raster: 1,
  pruefen: (t, u) => u.land(t.x, t.bis ?? t.x + 5) ? null : "Unter einen festen Steg gehört Boden.",
  // Wie in "Durchs Fehn": 11,3 nur geduckt, 10,3 und 9,5 aufrecht darunter durch.
  eintraege: (t) => ({ NIEDRIG: [[t.x, t.bis ?? t.x + 5, stufeVon(t, [9.5, 10.3, 11.3])]] }) });
art({ id: "eis", wort: "Glatteis", reiter: "boden", bild: "", tabellen: ["EIS"],
  gezogen: { min: 4, standard: 8, max: 20 }, stufen: [], hoechstens: 20, raster: 1,
  pruefen: (t, u) => u.land(t.x, t.bis ?? t.x + 8) ? null : "Eis gehört auf festen Boden.",
  eintraege: (t) => ({ EIS: [[t.x, t.bis ?? t.x + 8]] }) });
art({ id: "mauer", wort: "Mauer", reiter: "boden", bild: "", tabellen: ["MAUERN"], stufen: ["Mit Spalt", "Niedrig"],
  hoechstens: 20, raster: 1, pruefen: anLand(1, "Eine Mauer"),
  // Mit Spalt wie am Eingang der Geisterbahn: nur geduckt kommt man unten durch.
  eintraege: (t) => ({ MAUERN: [t.stufe === 1 ? [t.x, t.x + 1, 11] : [t.x, t.x + 1, 7.5, 11.3]] }) });

// ---- Bewegtes
art({ id: "klappe", wort: "Klappbrücke", reiter: "wasser", bild: "bruecken-klappe", tabellen: ["KLAPPEN"],
  stufen: ["Gleich", "Später", "Viel später"], hoechstens: 10, raster: 1,
  // Wie an der Wieke: acht Kacheln Wasser hinter dem Scharnier.
  gelaende: { wasser: (t) => [[t.x, t.x + 8]] },
  eintraege: (t) => ({ KLAPPEN: [{ x: t.x, zeile: 12, ...mitVersatz(stufeVon(t, [0, 1.4, 2.8])) }] }) });
art({ id: "kahn", wort: "Kahn", reiter: "wasser", bild: "kahn-beladen", tabellen: ["KAEHNE"], stufen: ["Kurz", "Weit"],
  hoechstens: 10, raster: 0.5,
  // Der Kahn graebt seinen Graben selbst, genau so lang, dass er links und rechts ans Ufer stoesst:
  // Man steigt am einen Ende ein und am anderen aus (wie in "Durchs Fehn").
  gelaende: { wasser: (t) => [[t.x, Math.ceil(t.x + stufeVon(t, [3, 6]) + KAHN_LANG)]] },
  eintraege: (t) => ({ KAEHNE: [{ von: t.x, bis: t.x + stufeVon(t, [3, 6]), zeile: 13.6 }] }) });
art({ id: "heuwagen", wort: "Heuwagen", reiter: "bewegt", bild: "heuwagen", tabellen: ["ANHAENGER"], stufen: ["Kurz", "Weit"],
  hoechstens: 6, raster: 1, pruefen: (t, u) => u.land(t.x, t.x + stufeVon(t, [12, 20]) + 6.5) ? null : "Der Heuwagen braucht einen flachen Weg.",
  eintraege: (t) => ({ ANHAENGER: [{ von: t.x, bis: t.x + stufeVon(t, [12, 20]) }] }) });
art({ id: "einkaufswagen", wort: "Einkaufswagen", reiter: "bewegt", bild: "einkaufswagen", tabellen: ["WAGEN"],
  stufen: ["Kurz", "Weit"], hoechstens: 6, raster: 1,
  pruefen: (t, u) => u.land(t.x, t.x + stufeVon(t, [10, 14]) + 3) ? null : "Der Wagen braucht einen flachen Weg.",
  eintraege: (t) => ({ WAGEN: [{ von: t.x, bis: t.x + stufeVon(t, [10, 14]) }] }) });
art({ id: "riesenrad", wort: "Riesenrad", reiter: "bewegt", bild: "gondel", tabellen: ["RAEDER"], stufen: ["Groß", "Klein"],
  hoechstens: 3, raster: 1,
  pruefen: (t, u) => u.land(t.x - stufeVon(t, [6, 4]) - 1, t.x + stufeVon(t, [6, 4]) + 2) ? null : "Ein Riesenrad braucht flachen Boden.",
  // Wie auf dem Gallimarkt: Die unterste Gondel haengt knapp ueber dem Boden.
  eintraege: (t) => {
    const [radius, gondeln] = stufeVon(t, [[6, 8], [4, 6]] as const);
    return { RAEDER: [{ x: t.x, nabe: r(11.6 - radius), radius, gondeln }] };
  } });
art({ id: "scooter", wort: "Autoscooter", reiter: "bewegt", bild: "autoscooter", tabellen: ["SCOOTER"], stufen: ["Gleich", "Später"],
  hoechstens: 8, raster: 0.5, pruefen: anLand(8.5, "Ein Autoscooter"),
  eintraege: (t) => ({ SCOOTER: [{ von: t.x, bis: t.x + 6, ...mitVersatz(stufeVon(t, [0, 1.304])) }] }) });
art({ id: "stammbahn", wort: "Stammbahn", reiter: "bewegt", bild: "baumstamm", tabellen: ["BAHNEN"], stufen: [], hoechstens: 2,
  raster: 1, pruefen: anLand(56, "Die Stammbahn"),
  // Die Fahrt vom Gallimarkt: hinauf, oben ein Stueck, im Bogen hinunter.
  eintraege: (t) => ({ BAHNEN: [{ weg: [[0, 11.8, 5], [3, 11.8, 5], [19, 3.6, 5], [27, 3.6, 13], [39, 11.4, 10], [53, 11.4, 1]]
    .map(([dx, z, v]) => [t.x + dx!, z, v]), staemme: 3 }] }) });
art({ id: "waage", wort: "Waage", reiter: "bewegt", bild: "waagschale", tabellen: ["WAAGEN"], stufen: ["2 Bälle", "3 Bälle"],
  hoechstens: 4, raster: 0.5, pruefen: anLand(11, "Die Waage"),
  eintraege: (t) => ({ WAAGEN: [{ schale: [t.x, t.x + 3], platte: [t.x + 7.5, t.x + 10.5], braucht: stufeVon(t, [2, 3]), hub: stufeVon(t, [3.45, 2.3]) }] }) });
art({ id: "kurre", wort: "Netzbaum", reiter: "bewegt", bild: "kurre", tabellen: ["KURREN"], stufen: ["Hoch", "Höher"],
  hoechstens: 8, raster: 0.5,
  eintraege: (t) => ({ KURREN: [{ x: t.x, tief: 11.8, hoch: stufeVon(t, [6.4, 4.8]) }] }) });
art({ id: "kran", wort: "Kran", reiter: "bewegt", bild: "krankiste", tabellen: ["KRAENE"], stufen: ["Hoch", "Niedrig"], hoechstens: 6,
  raster: 0.5, pruefen: anLand(9, "Der Kran"),
  eintraege: (t) => { const z = stufeVon(t, [4.2, 6.4]); return { KRAENE: [{ weg: [[t.x, 11.7], [t.x, z], [t.x + 6, z]] }] }; } });
art({ id: "schiff", wort: "Kutter", reiter: "wasser", bild: "korso-rumpf", paket: "hafen", tabellen: ["SCHIFFE"], stufen: [], hoechstens: 2,
  raster: 1, gelaende: { wasser: (t) => [[t.x - 1, t.x + 40]] },
  // Der Kutter aus dem Hafen: Rumpf, Ruderhaus, Ausguck und Kiste, auf denen man mitfaehrt.
  eintraege: (t) => ({ SCHIFFE: [{ von: t.x, bis: t.x + 23, breit: 16,
    boeden: [[0, 12, "korso-rumpf"], [2, 9.2, "korso-haus"], [3, 6.3, "korso-ausguck"], [11, 10.4, "korso-kiste"]] }] }) });
art({ id: "tretboot", wort: "Tretboot", reiter: "wasser", bild: "tretboot", paket: "meer", tabellen: ["TRETBOOTE"], stufen: ["Kurz", "Weit"],
  hoechstens: 8, raster: 0.5,
  // Auch das Tretboot bringt sein Wasser mit, so lang, dass es an beiden Enden buendig anlegt (3 Kacheln
  // lang): einsteigen, mitfahren, drueben aussteigen, wie an der Badeinsel im Timmeler Meer.
  gelaende: { wasser: (t) => [[t.x, Math.ceil(t.x + stufeVon(t, [6, 10]) + 3)]] },
  eintraege: (t) => ({ TRETBOOTE: [{ von: t.x, bis: t.x + stufeVon(t, [6, 10]), zeile: 12.4 }] }) });
art({ id: "jolle", wort: "Segeljolle", reiter: "wasser", bild: "jolle", paket: "meer", tabellen: ["JOLLEN"], stufen: [], hoechstens: 4, raster: 1,
  // Ein Graben, zu breit zum Springen: Die Jolle wartet am Anfang und faehrt hinueber.
  gelaende: { wasser: (t) => [[t.x, t.x + 24]] },
  eintraege: (t) => ({ JOLLEN: [{ von: t.x + 0.4, bis: t.x + 18, breit: 6, zeile: 12.4 }] }) });
art({ id: "lore", wort: "Lore", reiter: "wasser", bild: "moorlore", paket: "moor", tabellen: ["LOREN"], stufen: [], hoechstens: 4, raster: 1,
  gelaende: { wasser: (t) => [[t.x, t.x + 14]] },
  eintraege: (t) => ({ LOREN: [{ von: t.x, bis: r(t.x + 14 - LORE_BREIT) }] }) });
art({ id: "sode", wort: "Moorpolster", reiter: "wasser", bild: "moorsode", paket: "moor", tabellen: ["SODEN"], stufen: [], hoechstens: 40, raster: 0.5,
  versatz: -1, pruefen: (t, u) => u.nass(t.x + 1) ? null : "Moorpolster schwimmen im Wasser. Grab erst einen Graben.",
  eintraege: (t) => ({ SODEN: [[t.x]] }) });

// ---- Gefahr
art({ id: "auto", wort: "Straße", reiter: "gegner", bild: "lieferwagen", tabellen: ["QUERUNGEN"], stufen: ["Oft ein Auto", "Selten"],
  hoechstens: 8, raster: 1, pruefen: anLand(STRASSE_BREIT, "Eine Straße"),
  eintraege: (t) => ({ QUERUNGEN: [{ x: t.x, ...(t.stufe === 1 ? { takt: 11 } : {}) }] }) });
art({ id: "kugel", wort: "Rollkugel", reiter: "gegner", bild: "bosselkugel", tabellen: ["KUGELN"], stufen: ["Oft", "Selten"],
  hoechstens: 8, raster: 1, pruefen: anLand(20, "Die Kugel"),
  // Wie im Dorf: Sie rollt dem Wolf entgegen, von rechts nach links.
  eintraege: (t) => ({ KUGELN: [{ von: t.x + 20, bis: t.x, takt: stufeVon(t, [1.9, 2.4]) }] }) });
art({ id: "bossler", wort: "Boßler", reiter: "gegner", bild: "bosseler-bereit", tabellen: ["WUERFE"], stufen: ["Oft", "Selten"],
  hoechstens: 8, raster: 1, pruefen: anLand(21, "Der Boßler"),
  eintraege: (t) => ({ WUERFE: [{ wurf: t.x + 20, bis: t.x, takt: stufeVon(t, [7, 9]) }] }) });
art({ id: "wind", wort: "Wind", reiter: "gegner", bild: "eckfahne-aus", tabellen: ["WINDE", "FAHNEN"],
  gezogen: { min: 10, standard: 24, max: 90 }, stufen: ["Rückenwind", "Gegenwind", "Wechselt"], hoechstens: 8, raster: 1,
  pruefen: (t, u) => u.land(t.x - 3, t.x - 2) ? null : "Vor den Wind gehört eine Fahne auf festen Boden.",
  // Die Fahne vorn zeigt den Wind, bevor man hineinlaeuft (WIND_VORLAUF).
  eintraege: (t) => ({ WINDE: [{ von: t.x, bis: t.bis ?? t.x + 24, richtung: stufeVon(t, [1, -1, 0]) }], FAHNEN: [[t.x - 3, BODEN, "wimpel"]] }) });

// ---- Sammeln
art({ id: "zettel", wort: "Einkaufszettel", reiter: "sammeln", bild: "tee", paket: "dorf", tabellen: ["ZETTEL"], stufen: ["Tee", "Kluntje", "Sahne"],
  hoechstens: 3, raster: 0.5,
  eintraege: (t) => ({ ZETTEL: [[t.x, stufeVon(t, ["tee", "kluntje", "sahne"] as const)]] }) });
art({ id: "dosen", wort: "Dosenwerfen", reiter: "sammeln", bild: "dose", tabellen: ["DOSEN", "POKALE"], stufen: [], hoechstens: 2,
  raster: 0.5, pruefen: anLand(4, "Der Dosenturm"),
  // Wie auf dem Gallimarkt: Faellt der Turm, liegt der Pokal frei.
  eintraege: (t, u) => ({ DOSEN: [{ von: t.x, bis: t.x + 2, pokal: u.nr("POKALE") }], POKALE: [[t.x + 2.3, 12.8, "bronze"]] }) });
art({ id: "bude", wort: "Fischbude", reiter: "sammeln", bild: "broetchen", tabellen: ["BUDEN"], stufen: [], hoechstens: 6, raster: 1,
  pruefen: anLand(3, "Die Bude"), eintraege: (t) => ({ BUDEN: [[t.x, 10]] }) });
art({ id: "hungrig", wort: "Hungrig", reiter: "sammeln", bild: "katze", paket: "hafen", tabellen: ["HUNGRIGE", "POKALE"],
  stufen: ["Katze", "Fischer", "Seehund"], hoechstens: 3, raster: 0.5, pruefen: anLand(4, "Wer Hunger hat,"),
  // Wie im Hafen: Wer satt ist, gibt den Pokal neben sich her.
  eintraege: (t, u) => ({ HUNGRIGE: [{ x: t.x, zeile: BODEN, art: stufeVon(t, ["katze", "fischer", "seehund"] as const), pokal: u.nr("POKALE") }],
    POKALE: [[t.x + 3.3, 12.8, "bronze"]] }) });
art({ id: "netz", wort: "Netz mit Winde", reiter: "sammeln", bild: "winde", tabellen: ["NETZE", "POKALE"], stufen: [], hoechstens: 2,
  raster: 0.5, pruefen: anLand(10, "Das Netz"),
  // Ein Schuss auf die Winde oeffnet das Netz, der Pokal faellt heraus.
  eintraege: (t, u) => ({ NETZE: [{ x: t.x + 8.7, zeile: 12, netz: [t.x, 9], pokal: u.nr("POKALE") }], POKALE: [[t.x - 1, 12.3, "bronze"]] }) });
art({ id: "bollerwagen", wort: "Bollerwagen", reiter: "zier", bild: "", tabellen: ["BOLLERWAGEN"], stufen: [], hoechstens: 1,
  raster: 1, pruefen: anLand(3, "Der Bollerwagen"), eintraege: (t) => ({ BOLLERWAGEN: t.x }) });

// ---- Spezial: Muehle, Hof, Hafen, Meer, Markt
art({ id: "muehle", wort: "Mühle", reiter: "spezial", bild: "muehle", tabellen: ["MUEHLEN"], stufen: ["Dreht", "Dreht später"],
  hoechstens: 4, raster: 0.5, pruefen: anLand(1, "Die Mühle"),
  // Wie an der Wieke: Galerie auf Zeile 9, auf den Fluegeln faehrt man mit.
  eintraege: (t) => ({ MUEHLEN: [{ x: t.x, nabe: 3, laenge: 6, galerie: [r(t.x - 4.15), r(t.x + 4.15), 9], ...mitVersatz(stufeVon(t, [0, 2.67])) }] }) });
art({ id: "gulfhof", wort: "Gulfhof", reiter: "spezial", bild: "gulfhof", tabellen: ["DAECHER"], stufen: [], hoechstens: 3, raster: 0.5,
  pruefen: anLand(27, "Der Hof"),
  eintraege: (t) => ({ DAECHER: [{ von: t.x, bis: r(t.x + 17.7), zeile: 1.5, fuss: r(t.x + 26.3), traufe: 9.7 }] }) });
art({ id: "haus", wort: "Haus", reiter: "zier", bild: "", tabellen: ["HAEUSER"], stufen: ["Haus", "Teeladen", "Hofladen"],
  hoechstens: 12, raster: 0.5, pruefen: anLand(7, "Ein Haus"),
  eintraege: (t) => ({ HAEUSER: [[t.x, t.x + stufeVon(t, [6.5, 11.2, 22]), stufeVon(t, [7.4, 7.2, 5.4]), stufeVon(t, ["haus", "teeladen", "hofladen"])]] }) });
art({ id: "geisterbahn", wort: "Geisterbahn", reiter: "spezial", bild: "gondeldach", tabellen: ["DUNKEL", "MAUERN"], stufen: [],
  hoechstens: 2, raster: 1, pruefen: anLand(26, "Die Geisterbahn"),
  // Wie auf dem Gallimarkt: Eingang mit Spalt, drinnen dunkel.
  eintraege: (t) => ({ DUNKEL: [[t.x + 1, t.x + 25, 7.5]], MAUERN: [[t.x, t.x + 1, 7.5, 11.3]] }) });
art({ id: "rumpf", wort: "Kutter an Land", reiter: "spezial", bild: "", tabellen: ["RUEMPFE"], stufen: [], hoechstens: 2,
  raster: 1,
  // Flach bis auf die eigene Treppe drinnen (die Treppe davor liegt vor x).
  pruefen: (t, u) => u.land(t.x, t.x + 13) && u.land(t.x + 17, t.x + 22) ? null : "Der Kutter braucht flachen Boden.",
  // Die Bordwand ist 5 Kacheln hoch, hoeher als ein Sprung. Im Hafen steht davor der Lastwagen und drinnen
  // die Koje (gemalt); hier bringt der Kutter dafuer zwei kleine Treppen aus Boden mit (2 und 1 Kachel,
  // dann 2 hinauf aufs Deck): davor hinauf, drinnen wieder hinaus durch die Luke.
  gelaende: { huegel: (t) => [[t.x - 6, t.x - 3, 11], [t.x - 3, t.x, 10], [t.x + 13, t.x + 15, 11], [t.x + 15, t.x + 17, 10]] },
  eintraege: (t) => ({ RUEMPFE: [{ von: t.x, bis: t.x + 22, oben: 8, luke: [t.x + 9, t.x + 12] }] }) });
art({ id: "bootshaus", wort: "Bootshaus", reiter: "spezial", bild: "", tabellen: ["BOOTSHAEUSER"], stufen: [],
  hoechstens: 3, raster: 1, pruefen: anLand(6, "Das Bootshaus"),
  eintraege: (t) => ({ BOOTSHAEUSER: [{ von: t.x, bis: t.x + 6, oben: 10.2, tuer: 11.3 }] }) });
art({ id: "verleih", wort: "Bootsverleih", reiter: "spezial", bild: "verleiher-zeigt", paket: "meer", tabellen: ["VERLEIH"], stufen: [], hoechstens: 1,
  raster: 0.5, pruefen: anLand(1, "Der Verleiher"), eintraege: (t) => ({ VERLEIH: [t.x, BODEN] }) });
art({ id: "fahne", wort: "Fahne", reiter: "zier", bild: "eckfahne-aus", tabellen: ["FAHNEN"], stufen: ["Wimpel", "Badeflagge"],
  hoechstens: 20, raster: 0.5, pruefen: anLand(0.5, "Eine Fahne"),
  eintraege: (t) => ({ FAHNEN: [[t.x, BODEN, stufeVon(t, ["wimpel", "badeflagge"] as const)]] }) });

// ---- Zier: Schmuck und Bauten (Dinge sind ein Grundbaustein, logik/levelmaker.ts)
art({ id: "schmuck", wort: "Pflanzen", reiter: "zier", bild: "birke", tabellen: ["SCHMUCK"], stufen: [], hoechstens: 60, raster: 0.5,
  eintraege: (t) => ({ SCHMUCK: [[t.x, t.name ?? "busch"]] }) });
export const BAUTEN_ARTEN = ["laterne", "kiebitz", "kuh", "weide", "verlaatshus", "museum", "glockenhaus", "gulfhof", "muellerhaus"] as const;
art({ id: "bauten", wort: "Am Weg", reiter: "zier", bild: "eckfahne-an", tabellen: ["BAUTEN"],
  stufen: ["Laterne", "Kiebitz", "Kuh", "Weide", "Schleusenhaus", "Museum", "Glockenhaus", "Gulfhof", "Müllerhaus"],
  hoechstens: 30, raster: 0.5, pruefen: anLand(1, "Das"),
  // Was eine Laenge hat (Weide, Museum, Hof, Muellerhaus), bekommt sie wie in den Koop-Leveln.
  eintraege: (t) => {
    const a = stufeVon(t, BAUTEN_ARTEN), lang = { weide: 24, museum: 24.5, gulfhof: 36, muellerhaus: 12 } as Record<string, number>;
    return { BAUTEN: [lang[a] ? [t.x, a, t.x + lang[a]!] : [t.x, a]] };
  } });

// ---- Zu zweit
art({ id: "leiter", wort: "Räuberleiter", reiter: "zuzweit", bild: "", tabellen: ["LEITERN"], zuzweit: true,
  stufen: ["Mauer", "Wallhecke"], hoechstens: 8, raster: 1, pruefen: und(zuZweit, (t, u) => u.land(t.x - 3, t.x + 7) ? null : "Vor und hinter die Mauer gehört Boden."),
  eintraege: (t) => ({ LEITERN: [t.stufe === 1 ? { x: t.x, breite: 4, hoch: 4, art: "wallhecke" } : { x: t.x, breite: MAUER_BREIT, hoch: MAUER_HOCH }] }) });
art({ id: "platten", wort: "Zwei Platten", reiter: "zuzweit", bild: "waagplatte", tabellen: ["PLATTEN"], zuzweit: true,
  stufen: ["Schleusentor", "Gatter"], hoechstens: 8, raster: 0.5, pruefen: und(zuZweit, anLand(13, "Die Platten")),
  eintraege: (t) => ({ PLATTEN: [{ a: t.x, b: t.x + 5, sperre: t.x + 11, ...(t.stufe === 1 ? { art: "gatter" } : {}) }] }) });
art({ id: "pass", wort: "Doppelpass", reiter: "zuzweit", bild: "tor", tabellen: ["PAESSE"], zuzweit: true,
  stufen: ["Schleuse", "Scheune", "Hof"], hoechstens: 6, raster: 0.5, pruefen: und(zuZweit, (t, u) => u.land(t.x - 6, t.x + 19) ? null : "Für den Doppelpass braucht es ein Stück Wiese."),
  eintraege: (t) => ({ PAESSE: [stufeVon(t, [{ ball: t.x, tor: t.x + 11, sperre: t.x + 17 }, { ball: t.x, tor: t.x + 7, sperre: t.x + 12, art: "scheune" },
    { ball: t.x, tor: t.x + 7, sperre: t.x + 12.5, art: "hof" }])] }) });
art({ id: "kammer", wort: "Schleusenkammer", reiter: "zuzweit", bild: "bruecken-portal", tabellen: ["KAMMERN"], zuzweit: true, stufen: [],
  hoechstens: 3, raster: 1,
  // Das obere Ufer schuettet der Baustein selbst auf; flach sein muss nur der Boden der Kammer.
  pruefen: und(zuZweit, (t, u) => u.land(t.x + 17, t.x + 29) ? null : "Die Schleuse braucht flachen Boden."),
  // Wie an der Schleuse: oben ein Ufer auf Zeile 10, die Kammer faehrt bis zum Boden hinunter.
  gelaende: { huegel: (t) => [[t.x, t.x + 17, 10]] },
  eintraege: (t) => ({ KAMMERN: [{ platten: [t.x + 5, t.x + 10], von: t.x + 17, bis: t.x + 29, oben: 10, unten: BODEN }] }) });
art({ id: "turm", wort: "Turm", reiter: "zuzweit", bild: "heuballen-stapel", tabellen: ["TUERME"], zuzweit: true,
  stufen: ["Aussicht", "Heuboden", "Baumhaus", "Strohmiete"], hoechstens: 8, raster: 1,
  pruefen: und(zuZweit, (t, u) => u.land(t.x - 2, t.x + 6) ? null : "Ein Turm braucht festen Boden."),
  eintraege: (t) => ({ TUERME: [stufeVon(t, [{ x: t.x, breite: 3, hoch: 4.6 }, { x: t.x, breite: 4, hoch: 4.6, art: "heuboden" },
    { x: t.x, breite: 3, hoch: 4.6, art: "baumhaus" }, { x: t.x, breite: 3, hoch: 4.4, art: "strohmiete" }])] }) });
art({ id: "aufzug", wort: "Sackaufzug", reiter: "zuzweit", bild: "mehlsack", tabellen: ["AUFZUEGE", "BOEDEN", "TUEREN", "WAENDE"],
  zuzweit: true, stufen: [], hoechstens: 2, raster: 1, pruefen: und(zuZweit, anLand(22, "Der Aufzug")),
  // Wie in der Koop-Probe: Korb B unten links, oben die Tuer, durch die der andere nachkommt.
  eintraege: (t) => ({
    AUFZUEGE: [{ a: t.x + 20, b: t.x, oben: 7, unten: BODEN, schild: t.x + 4.5 }],
    BOEDEN: [[t.x + 2, t.x + 14, 7], [t.x + 15, t.x + 18.5, 11], [t.x + 16.5, t.x + 20, 9], [t.x + 14.7, t.x + 20, 7]],
    TUEREN: [{ x: t.x + 14, zeile: 7, riegel: t.x + 12.5 }],
    WAENDE: [[t.x + 14, t.x + 14.7, 1, 3.4]] }) });
art({ id: "bremse", wort: "Flügelbremse", reiter: "zuzweit", bild: "muehlenfluegel", tabellen: ["BREMSEN", "MUEHLEN"], zuzweit: true,
  stufen: [], hoechstens: 2, raster: 1, pruefen: und(zuZweit, anLand(24, "Die Mühle")),
  // Wie in der Koop-Probe: Die Platte loest die Bremse, vom Ast holt der Fluegel einen ab.
  eintraege: (t, u) => ({
    MUEHLEN: [{ x: t.x + 14, nabe: 1.5, laenge: 9.2, galerie: [t.x + 7.5, t.x + 20.5, 4.5], traegtBis: 5, gemalt: "ostgrossefehn" }],
    BREMSEN: [{ platte: t.x, muehle: u.nr("MUEHLEN"), ast: [r(t.x + 19.4), r(t.x + 20.6), 8.25] }] }) });
art({ id: "bretter", wort: "Bretterboden", reiter: "zuzweit", bild: "bohlen-mittel", tabellen: ["BOEDEN"], zuzweit: true,
  gezogen: { min: 2, standard: 4, max: 12 }, stufen: ["Unten", "Mitte", "Oben"], hoechstens: 30, raster: 0.5, pruefen: zuZweit,
  eintraege: (t) => ({ BOEDEN: [[t.x, t.bis ?? t.x + 4, stufeVon(t, [11, 9, 7])]] }) });
art({ id: "tuer", wort: "Tür mit Riegel", reiter: "zuzweit", bild: "tor", tabellen: ["TUEREN", "WAENDE"], zuzweit: true, stufen: [],
  hoechstens: 6, raster: 0.5, pruefen: und(zuZweit, anLand(MAUER_BREIT + 2, "Die Tür")),
  // Vorn die Tuer, darueber eine Mauer so breit und hoch wie die der Raeuberleiter, unter ihr der Durchgang; der Riegel
  // liegt dahinter: Nur wer drueben ist, macht dem anderen auf. Hinueber kommt einer mit Raeuberleiter. (Eine Wand bis
  // hoch hinauf wie in der Muehle braucht einen zweiten Weg zum Riegel, den der Baustein allein nicht hat.)
  // Die Mauer beginnt eine Spur rechts der Tuer (TUER_FUGE): Wer vom Kopf des anderen an der Tuer hochspringt und dabei
  // zur Tuer drueckt, stiesse sonst von unten an die Mauer und blieb wie unter einer Decke an der Fuge haengen.
  eintraege: (t) => ({ TUEREN: [{ x: t.x, zeile: BODEN, riegel: t.x + MAUER_BREIT + 0.2 }],
    WAENDE: [[r(t.x + TUER_FUGE), t.x + MAUER_BREIT, r(BODEN - MAUER_HOCH), r(BODEN - TUER_HOCH)]] }) });

export const TEIL_ARTEN: readonly TeilArt[] = ARTEN;
export const teilArt = (id: string): TeilArt | undefined => ARTEN.find((a) => a.id === id);

/**
 * DIE TABELLEN, DIE DER LEVELMAKER SELBST RECHNET ODER MIT DEN GRUNDBAUSTEINEN FUELLT
 * (logik/levelmaker.ts) - und die eine, die es im Levelmaker nie gibt. Alle anderen Tabellen des
 * Schemas brauchen ein Werkzeug in TEIL_ARTEN; das prueft levelmaker-alle-pruefen.mjs.
 */
export const GRUND_TABELLEN: Readonly<Record<string, string>> = {
  LEVEL_BREITE: "Größe beim Anlegen", BODEN_ZEILE: "fest 13", OBEN: "fest", LEVELTYP: "Allein oder zu zweit beim Anlegen",
  GRENZEN: "rechnet der Levelmaker aus Bällen, Gegnern und Pokalen", RETTUNG: "setzt der Levelmaker selbst",
  STADION: "Werkzeug Ziel", GELAENDE: "Werkzeuge Boden und Plattform", KANAL: "Werkzeug Wasser", EINWEG: "Werkzeug Steg",
  DINGE: "Werkzeug Dinge", POKALE: "Werkzeug Pokal", BAELLE: "Werkzeug Ball", FUECHSE: "Werkzeug Fuchs", KEILER: "Werkzeug Keiler",
  AUSNAHMEN: "nie: Ausnahmen tragen Freitext und gelten nur für eingebaute Level (bauplan.ts, Herkunft netz)",
};

/** Die Tabellen, die ein Werkzeug fuellen kann - fuer marktRegeln (Grundbausteine). */
export function werkzeugTabellen(zuzweit: boolean): string[] {
  return [...new Set(ARTEN.filter((a) => zuzweit || !a.zuzweit).flatMap((a) => a.tabellen))];
}

// --- Dinge und Pflanzen je Kulisse ---------------------------------------------------------

/**
 * Was in den eingebauten Leveln einer Kulisse steht, kann man dort auch bauen; dazu kommt,
 * was in Leveln mehrerer Kulissen steht. So liegt jedes Teil in einem Paket, das ein Level
 * dieser Kulisse ohnehin laedt (kunst/kulisse-pakete.mjs: ein Teil aus nur einem Level liegt
 * in dessen Paket, eins aus mehreren in "gemein").
 */
export function zierJeKulisse(teile: Teile, tabelle: "DINGE" | "SCHMUCK", kulisse: Kulisse, dazu: readonly string[] = []): string[] {
  const rollen = tabelle === "DINGE" ? ["plattform", "hindernis"] : ["schmuck"];
  const kulissen = new Map<string, Set<Kulisse>>();
  for (const l of ALLE_LEVEL) for (const e of [...l.daten.DINGE, ...l.daten.SCHMUCK]) {
    const n = e[1];
    if (!kulissen.has(n)) kulissen.set(n, new Set());
    kulissen.get(n)!.add(l.kulisse);
  }
  const aus = [...dazu];
  for (const [n, s] of kulissen) if ((s.has(kulisse) || s.size > 1) && !aus.includes(n)) aus.push(n);
  return aus.filter((n) => rollen.includes(teile[n]?.rolle ?? ""));
}

// --- Wie ein Eintrag aussieht ---------------------------------------------------------------

/** Was der Levelmaker fuer einen Eintrag zeichnet, in Spielpixeln der Welt. */
export type Bild =
  | { readonly a: "teil"; readonly name: string; readonly x: number; readonly y: number; readonly ux?: number; readonly uy?: number;
      readonly masz?: number; readonly winkel?: number; readonly alpha?: number }
  | { readonly a: "kasten"; readonly x: number; readonly y: number; readonly b: number; readonly h: number; readonly farbe: number;
      readonly alpha?: number }
  | { readonly a: "weg"; readonly punkte: ReadonlyArray<readonly [number, number]>; readonly pfeil?: boolean }
  | { readonly a: "kreis"; readonly x: number; readonly y: number; readonly r: number; readonly farbe: number };

const HOLZ = 0x8a5a2b, STEIN = 0x9b3b2a, GRAU = 0x8a9099, DUNKEL = 0x18181b, EIS = 0xbfe6f5, WEISS = 0xffffff, MOOS = 0x6b8e3a;

/** Ein Atlasteil mit Fuss auf (x, y); ohne Masse im Atlas ein grauer Kasten an seiner Stelle. */
function teil(T: Teile, name: string, x: number, y: number, ux = 0, uy = 1, mehr: { masz?: number; winkel?: number } = {}): Bild[] {
  const m = T[name];
  if (!m) return [{ a: "kasten", x: x - 24 * ux, y: y - 48 * uy, b: 48, h: 48, farbe: GRAU, alpha: 0.6 }];
  return [{ a: "teil", name, x, y, ux, uy, ...mehr }];
}
const kasten = (x: number, y: number, b: number, h: number, farbe: number, alpha = 0.85): Bild =>
  ({ a: "kasten", x, y, b, h, farbe, alpha });
const weg = (...punkte: Array<readonly [number, number]>): Bild => ({ a: "weg", punkte, pfeil: true });

type Zeichner = (e: unknown, T: Teile, boden: number) => Bild[];
/* eslint-disable @typescript-eslint/no-explicit-any */
const Z: Record<string, Zeichner> = {
  KLAPPEN: (e: any, T) => teil(T, "bruecken-klappe", k(e.x), k(e.zeile), 0, 0),
  KAEHNE: (e: any, T) => {
    const b = T["kahn-beladen"]?.breite ?? 421, fuss = k(e.zeile) + WASSER_UNTER_KANTE;
    return [...teil(T, "kahn-beladen", k(e.von), fuss), weg([k(e.von), fuss - 20], [k(e.bis) + b, fuss - 20])];
  },
  NIEDRIG: (e: any, T) => {
    const h = T["bohlen-mittel"]?.hoehe ?? 120;
    return [kasten(k(e[0]), k(e[2]) - h, k(e[1] - e[0]), h, HOLZ)];
  },
  EIS: (e: any, _T, boden) => [kasten(k(e[0]), k(e[2] ?? boden) - 6, k(e[1] - e[0]), 12, EIS, 0.95)],
  MAUERN: (e: any, _T, boden) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), k((e[3] ?? boden) - e[2]), STEIN)],
  DUNKEL: (e: any, _T, boden) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), k(boden - e[2]), DUNKEL, 0.45)],
  DAECHER: (e: any, T) => teil(T, "gulfhof", k(e.von), k(e.zeile), 0.01, 0.0367),
  MUEHLEN: (e: any, T) => [...teil(T, "muehle", k(e.x), k(e.nabe), 0.5, 0.1067),
    ...[0, 90, 180, 270].flatMap((w) => teil(T, "muehlenfluegel", k(e.x), k(e.nabe), 0.007, 0.28, { winkel: w, masz: e.laenge / 6 })),
    kasten(k(e.galerie[0]), k(e.galerie[2]), k(e.galerie[1] - e.galerie[0]), 10, HOLZ)],
  HAEUSER: (e: any, _T, boden) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), k(boden - e[2]), 0xc9b79c, 0.9),
    kasten(k(e[0]) - 10, k(e[2]) - 20, k(e[1] - e[0]) + 20, 24, 0x6e2a1f, 0.95)],
  ANHAENGER: (e: any, T, boden) => [...teil(T, "heuwagen", k(e.von), k(boden)),
    weg([k(e.von), k(boden) - 30], [k(e.bis) + (T["heuwagen"]?.breite ?? 312), k(boden) - 30])],
  WAGEN: (e: any, T, boden) => [...teil(T, "einkaufswagen", k(e.von), k(boden)),
    weg([k(e.von), k(boden) - 20], [k(e.bis) + (T["einkaufswagen"]?.breite ?? 144), k(boden) - 20])],
  QUERUNGEN: (e: any, T, boden) => [kasten(k(e.x), k(boden) - 4, k(STRASSE_BREIT), 16, 0x55595f, 0.95),
    ...teil(T, "lieferwagen", k(e.x + STRASSE_BREIT / 2), k(boden) - 20, 0.5, 1, { masz: 0.6 })],
  KUGELN: (e: any, T, boden) => [...teil(T, "bosselkugel", k(e.von), k(boden), 0.5, 1), weg([k(e.von), k(boden) - 50], [k(e.bis), k(boden) - 50])],
  ZETTEL: (e: any, T, boden) => teil(T, e[1], k(e[0]), k(boden) - (e[2] === "oben" ? k(5) : e[2] === "mitte" ? k(2.5) : 0)),
  RAEDER: (e: any, T) => [{ a: "kreis", x: k(e.x), y: k(e.nabe), r: k(e.radius), farbe: GRAU },
    ...Array.from({ length: e.gondeln }, (_, i) => {
      const w = (i / e.gondeln) * Math.PI * 2;
      return teil(T, "gondel", k(e.x + Math.cos(w) * e.radius - GONDEL_BREIT / 2), k(e.nabe + Math.sin(w) * e.radius) + 40);
    }).flat()],
  SCOOTER: (e: any, T, boden) => [...teil(T, "autoscooter", k(e.von), k(boden)),
    weg([k(e.von), k(boden) - 20], [k(e.bis) + (T["autoscooter"]?.breite ?? 120), k(boden) - 20])],
  BAHNEN: (e: any, T) => [{ a: "weg", punkte: e.weg.map(([x, z]: number[]) => [k(x!), k(z!)] as const) },
    ...teil(T, "baumstamm", k(e.weg[0][0]), k(e.weg[0][1]))],
  WAAGEN: (e: any, T, boden) => [...teil(T, "waagschale", k(e.schale[0]), k(boden)),
    ...teil(T, "waagplatte", k(e.platte[0]), k(boden - WAAGE_RUHE) + 24)],
  DOSEN: (e: any, T, boden) => [0, 1, 2].flatMap((i) => teil(T, "dose", k(e.von) + i * 30, k(boden) - (i === 2 ? 36 : 0), 0, 1)),
  KURREN: (e: any, T) => [...teil(T, "kurre", k(e.x), k(e.tief), 0, 0), weg([k(e.x) + 70, k(e.tief)], [k(e.x) + 70, k(e.hoch)])],
  KRAENE: (e: any, T) => [{ a: "weg", punkte: e.weg.map(([x, z]: number[]) => [k(x!) + 72, k(z!)] as const), pfeil: true },
    ...teil(T, "krankiste", k(e.weg[0][0]), k(e.weg[0][1]), 0, 0)],
  SCHIFFE: (e: any, T) => [...e.boeden.flatMap(([dx, z, n]: [number, number, string]) => teil(T, n, k(e.von + dx), k(z), 0, 0)),
    weg([k(e.von), k(12) + 60], [k(e.bis + e.breit), k(12) + 60])],
  BUDEN: (e: any, T, boden) => [kasten(k(e[0]) - 30, k(e[1]), 130, k(boden - e[1]), 0xd9c9b0, 0.9), ...teil(T, "broetchen", k(e[0]), k(e[1]))],
  HUNGRIGE: (e: any, T) => teil(T, e.art, k(e.x), k(e.zeile), 0.5, 1),
  NETZE: (e: any, T) => [...teil(T, "winde", k(e.x), k(e.zeile), 0.5, 1), { a: "kreis", x: k(e.netz[0]), y: k(e.netz[1]), r: 40, farbe: HOLZ }],
  RUEMPFE: (e: any, _T, boden) => [kasten(k(e.von), k(e.oben), k(e.luke[0] - e.von), k(boden - e.oben), 0x2f4f6f),
    kasten(k(e.luke[1]), k(e.oben), k(e.bis - e.luke[1]), k(boden - e.oben), 0x2f4f6f)],
  WINDE: (e: any, _T, boden) => [kasten(k(e.von), k(boden - 6), k(e.bis - e.von), k(6), 0xdfefff, 0.35),
    weg(...(e.richtung < 0 ? [[k(e.bis), k(boden - 5)], [k(e.von), k(boden - 5)]] as const : [[k(e.von), k(boden - 5)], [k(e.bis), k(boden - 5)]] as const))],
  TRETBOOTE: (e: any, T) => [...teil(T, "tretboot", k(e.von), k(e.zeile) + (T["tretboot"]?.hoehe ?? 64) - 4),
    weg([k(e.von), k(e.zeile) - 10], [k(e.bis) + (T["tretboot"]?.breite ?? 144), k(e.zeile) - 10])],
  JOLLEN: (e: any, T) => [...teil(T, "jolle", k(e.von), k(e.zeile) + 20), weg([k(e.von), k(e.zeile) - 10], [k(e.bis + e.breit), k(e.zeile) - 10])],
  BOOTSHAEUSER: (e: any, _T, boden) => [kasten(k(e.von), k(e.oben), k(e.bis - e.von), k(e.tuer - e.oben), 0x8f3b2b),
    kasten(k(e.von), k(e.tuer), k(e.bis - e.von), k(boden - e.tuer), DUNKEL, 0.3)],
  FAHNEN: (e: any, T) => teil(T, "eckfahne-aus", k(e[0]), k(e[1]), 0.5, 1),
  VERLEIH: (e: any, T) => teil(T, "verleiher-zeigt", k(e[0]), k(e[1]), 0.5, 1),
  LEITERN: (e: any, _T, boden) => [kasten(k(e.x), k(boden - e.hoch), k(e.breite), k(e.hoch), e.art === "wallhecke" ? MOOS : STEIN)],
  PLATTEN: (e: any, T, boden) => [...teil(T, "waagplatte", k(e.a), k(boden), 0, 1, { masz: k(PLATTE_BREIT) / (T["waagplatte"]?.breite ?? 144) }),
    ...teil(T, "waagplatte", k(e.b), k(boden), 0, 1, { masz: k(PLATTE_BREIT) / (T["waagplatte"]?.breite ?? 144) }),
    kasten(k(e.sperre), k(boden - SPERRE.HOCH), k(SPERRE.BREIT), k(SPERRE.HOCH), HOLZ)],
  PAESSE: (e: any, T, boden) => [...teil(T, "ball", k(e.ball), k(boden)), ...teil(T, "tor", k(e.tor), k(boden)),
    kasten(k(e.sperre), k(boden - SPERRE.HOCH), k(SPERRE.BREIT), k(SPERRE.HOCH), HOLZ)],
  KAMMERN: (e: any, _T) => [kasten(k(e.von), k(e.oben), k(e.bis - e.von), k(e.unten - e.oben), 0x273b33, 0.7),
    kasten(k(e.platten[0]), k(e.oben) - 8, k(PLATTE_BREIT), 8, GRAU), kasten(k(e.platten[1]), k(e.oben) - 8, k(PLATTE_BREIT), 8, GRAU)],
  TUERME: (e: any, _T, boden) => [kasten(k(e.x), k(boden - e.hoch), k(e.breite), 14, HOLZ),
    kasten(k(e.x) + 10, k(boden - e.hoch) + 14, k(e.breite) - 20, k(e.hoch) - 14, 0xb08a5a, 0.6)],
  BAUTEN: (e: any, _T, boden) => {
    const breit = e[2] !== undefined ? e[2] - e[0] : e[1] === "laterne" ? 0.5 : e[1] === "kiebitz" ? 1 : e[1] === "kuh" ? 3 : 8;
    const hoch = e[1] === "laterne" ? 4 : e[1] === "kiebitz" ? 1 : e[1] === "kuh" ? 2 : e[1] === "weide" ? 1.5 : 7;
    return [kasten(k(e[0]), k(boden - hoch), k(breit), k(hoch), e[1] === "kiebitz" || e[1] === "kuh" ? WEISS : STEIN, 0.75)];
  },
  BOEDEN: (e: any) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), 14, HOLZ)],
  WAENDE: (e: any) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), k(e[3] - e[2]), 0x6e5a40)],
  TUEREN: (e: any) => [kasten(k(e.x), k(e.zeile - TUER_HOCH), k(SPERRE.BREIT), k(TUER_HOCH), HOLZ),
    kasten(k(e.riegel), k(e.riegelZeile ?? e.zeile) - 30, k(1), 30, 0xd2b04c)],
  AUFZUEGE: (e: any) => [kasten(k(e.a), k(e.oben), k(AUFZUG.BREIT), k(AUFZUG.DICKE), HOLZ), kasten(k(e.b), k(e.unten) - k(AUFZUG.DICKE), k(AUFZUG.BREIT), k(AUFZUG.DICKE), HOLZ),
    { a: "weg", punkte: [[k(e.a + 1), k(e.oben)], [k(e.a + 1), k(Math.min(e.oben, e.unten) - 2)], [k(e.b + 1), k(Math.min(e.oben, e.unten) - 2)], [k(e.b + 1), k(e.unten)]] }],
  BREMSEN: (e: any, T, boden) => [...teil(T, "waagplatte", k(e.platte), k(boden), 0, 1, { masz: k(PLATTE_BREIT) / (T["waagplatte"]?.breite ?? 144) }),
    kasten(k(e.ast[0]), k(e.ast[2]), k(e.ast[1] - e.ast[0]), 12, HOLZ)],
  WUERFE: (e: any, T, boden) => [...teil(T, "bosseler-bereit", k(e.wurf), k(e.zeile ?? boden), 0.5, 1), weg([k(e.wurf), k(boden) - 30], [k(e.bis), k(boden) - 30])],
  BOLLERWAGEN: (e: any, _T, boden) => [kasten(k(e as number), k(boden - 1.6), k(3), k(1.2), 0x3b6ea5), kasten(k(e as number) + 10, k(boden - 0.5), k(2.6), k(0.5), DUNKEL)],
  SODEN: (e: any, T, boden) => teil(T, "moorsode", k(e[0]), k(e[1] ?? boden) + (T["moorsode"]?.hoehe ?? 60) - 14, 0, 1, { masz: k(SODE_BREIT) / (T["moorsode"]?.breite ?? 96) }),
  LOREN: (e: any, T, boden) => [...teil(T, "moorlore", k(e.von), k(boden - LORE_HOCH) + 40), weg([k(e.von), k(boden - LORE_HOCH) - 10], [k(e.bis + LORE_BREIT), k(boden - LORE_HOCH) - 10])],
  // Gruende, die der Levelmaker selbst zeichnet (Boden, Wasser, Steg, Teile nach der Auflage): nur ein Kasten fuer den Radierer.
  EINWEG: (e: any) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), 14, HOLZ, e[3] === "bohlensteg" ? 0 : 0.5)],
  DINGE: (e: any, T, boden) => teil(T, e[1], k(e[0]), k(boden)),
  SCHMUCK: (e: any, T, boden) => teil(T, e[1], k(e[0]), k(boden)),
  BAELLE: (e: any, T, boden) => teil(T, "ball", k(e[0]), k(boden)),
  POKALE: (e: any, T) => teil(T, `pokal-${e[2]}`, k(e[0]), k(e[1])),
  FUECHSE: (e: any, T) => teil(T, "fuchs", k(e[0]), k(e[1]), 0.5, 1),
  KEILER: (e: any, T) => teil(T, "keiler", k(e[0]), k(e[1]), 0.5, 1),
  GELAENDE: (e: any, _T, boden) => [kasten(k(e[0]), k(e[2]), k(e[1] - e[0]), k(boden + 3 - e[2]), MOOS, 0)],
  KANAL: (e: any, _T, boden) => [kasten(k(e[0]), k(boden), k(e[1] - e[0]), k(3), 0x273b33, 0)],
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Alle Tabellen, fuer die der Levelmaker ein Bild hat. */
export const GEZEICHNETE_TABELLEN: readonly string[] = Object.keys(Z);

/** Wie ein Eintrag der Tabelle aussieht. Eine Tabelle ohne Bild ist ein Fehler (levelmaker-alle-pruefen.mjs). */
export function bilderVon(tabelle: string, eintrag: unknown, T: Teile, boden = BODEN): Bild[] {
  const z = Z[tabelle];
  return z ? z(eintrag, T, boden) : [];
}

/** Der umschliessende Kasten mehrerer Bilder in Spielpixeln, oder null. */
export function bilderKasten(bilder: readonly Bild[], T: Teile): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const mit = (a: number, b: number, c: number, d: number) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
  for (const b of bilder) {
    if (b.a === "kasten") mit(b.x, b.y, b.x + b.b, b.y + b.h);
    else if (b.a === "kreis") mit(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r);
    else if (b.a === "weg") for (const [x, y] of b.punkte) mit(x - 8, y - 8, x + 8, y + 8);
    else {
      const m = T[b.name], w = (m?.breite ?? 48) * (b.masz ?? 1), h = (m?.hoehe ?? 48) * (b.masz ?? 1);
      if (b.winkel) mit(b.x - w, b.y - w, b.x + w, b.y + w);
      else mit(b.x - w * (b.ux ?? 0), b.y - h * (b.uy ?? 1), b.x + w * (1 - (b.ux ?? 0)), b.y + h * (1 - (b.uy ?? 1)));
    }
  }
  return x0 === Infinity ? null : { x0, y0, x1, y1 };
}

/** Die Tabelleneintraege eines Teils; ROH gibt seinen Eintrag unveraendert zurueck. */
export function teilEintraege(t: Teil, u: Umgebung): Readonly<Record<string, unknown>> {
  if (t.art === ROH) {
    if (!t.roh) return {};
    return EINZELWERT.has(t.roh.tabelle) ? { [t.roh.tabelle]: t.roh.eintrag } : { [t.roh.tabelle]: [t.roh.eintrag] };
  }
  return teilArt(t.art)?.eintraege(t, u) ?? {};
}

/** Pixel einer Kachel, fuer Aufrufer ohne werte.ts. */
export const KACHEL_PX = KACHEL;
