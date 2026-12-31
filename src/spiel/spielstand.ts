import Phaser from "phaser";
import type { Zufall } from "../logik/zufall.js";
import type { DorfStand } from "../logik/dorf.js";
import type { HafenStand } from "../logik/hafen.js";
import type { MeerStand } from "../logik/meer.js";
import type { BosselnStand } from "../logik/bosseln.js";
import type { MoorStand } from "../logik/moor.js";
import type { MarktStand } from "../logik/markt.js";
import type { KoopStand } from "../logik/koop-stellen.js";
import { WOLF_FELDER, WOLF_WERTE, type WolfZustand } from "./woelfe.js";

/**
 * SPIELSTAND SICHERN UND LADEN - zurueckkehren, ohne den Weg nachzuspielen.
 *
 * Der Lerner (Go-Explore) kehrt immer wieder zu Stellen aus seinem Archiv
 * zurueck. Den Weg dorthin vom Levelanfang abzuspielen ist korrekt, aber es
 * kostet bei Kachel 250 Tausende Bilder - jedes Mal. Ein Spielstand kostet
 * einen Aufruf.
 *
 * DAS RISIKO IST EIN VERGESSENES FELD. Ein Stand, dem etwas fehlt, laedt
 * ohne Fehler - und der Lauf danach ist ein anderer Lauf, ohne dass es
 * jemand merkt. Darum ist hier dreierlei anders, als man es zuerst
 * schreiben wuerde:
 *
 * 1. Die Szene wird VOLLSTAENDIG eingeordnet. Jedes Feld der Szene steht
 *    in genau einer Liste unten - gesichert, Inhalt, nur Anzeige, oder
 *    bewusst nicht. Kommt ein neues Feld dazu, weigert sich `sichern` mit
 *    seinem Namen, statt es still zu uebergehen.
 * 2. Die Phaser-Koerper werden NICHT Feld fuer Feld von Hand gesichert,
 *    sondern ALLE ihre einfachen Felder. Was Arcade sich zwischen zwei
 *    Bildern merkt (blocked, touching, wasTouching, Groesse, Versatz,
 *    Schwerkraft, Drall ...), kann so nicht fehlen. Ein Feld, das kein
 *    einfacher Wert ist und nicht ausdruecklich uebersprungen wird, bricht
 *    das Sichern ab.
 * 3. Auch die REIHENFOLGEN werden gesichert: welcher Koerper in der Welt
 *    vor welchem steht, und der Suchbaum der festen Koerper. Arcade loest
 *    Kollisionen in dieser Reihenfolge auf; zwei Laeufe mit denselben
 *    Koerpern in anderer Folge gehen in der zwoelften Stelle auseinander.
 *
 * Nachgewiesen wird die Treue mit werkzeug/stand-treue.mjs.
 *
 * Was NICHT dazugehoert: der Bot (BotFahrer), die Tastatur des Menschen und
 * die Schalter einer Messung (`verwundbar`, `pruefTakt`). Ein Stand ist die
 * WELT, nicht der, der in ihr spielt.
 */

/** Was dieses Modul von der Szene braucht - deren Felder sind sonst privat. */
export interface SzeneIntern {
  sys: Phaser.Scenes.Systems;
  physics: Phaser.Physics.Arcade.ArcadePhysics;
  time: Phaser.Time.Clock;
  tweens: Phaser.Tweens.TweenManager;
  cameras: Phaser.Cameras.Scene2D.CameraManager;
  anims: Phaser.Animations.AnimationManager;
  wolf: Phaser.Physics.Arcade.Sprite;
  beute: Phaser.Physics.Arcade.Group;
  gegner: Phaser.Physics.Arcade.Group;
  fuechse: Phaser.Physics.Arcade.Group;
  levelName: string;
  klappen: Array<{ bild: Phaser.GameObjects.Image }>;
  kaehne: Array<{ bild: Phaser.GameObjects.Image }>;
  schranke: Phaser.GameObjects.Image;
  pokale: Array<{ bild: Phaser.GameObjects.Image }>;
  fahnen: Array<{ bild: Phaser.GameObjects.Image }>;
  ausText: Phaser.GameObjects.Text;
  zufall: Zufall;
  /** Ereignisbuch und Steckwaechter (logik/ereignisse.ts) - reine Daten. */
  buch: object;
  steckWache: object;
  /** Autos, Wagen, Einkaufszettel (spiel/dorf.ts); null, wo es nichts davon gibt. */
  dorf: { stand: DorfStand; nachLaden(): void } | null;
  /** Waage und Dosen auf dem Gallimarkt (spiel/markt.ts); was dort faehrt, folgt der Uhr. */
  markt: { stand: MarktStand; nachLaden(uhr: number): void } | null;
  /** Broetchen, Moewe, Schiff (spiel/hafen.ts); Netzbaum und Kran folgen der Uhr. */
  hafen: { stand: HafenStand; nachLaden(uhr: number): void } | null;
  /** Die Jollen am Timmeler Meer (spiel/meer.ts); Tretboote und Wind folgen der Uhr. */
  meer: { stand: MeerStand; nachLaden(uhr: number): void } | null;
  /** Welcher Wurf welchen Wolf schon gestossen hat und welcher fuer ein Auto ausfiel (spiel/bosseln.ts); Eis und Kugeln folgen der Uhr. */
  bosseln: { stand: BosselnStand; nachLaden(uhr: number): void } | null;
  /** Wie tief die Soden stehen und wo die Loren sind (spiel/moor.ts). */
  moor: { stand: MoorStand; nachLaden(uhr: number): void } | null;
  bot?: { versetzt(): void };
  karteZeigen(): void;
  /** Alle Woelfe; Spieler 1 ist `wolf`. */
  woelfe: WolfZustand[];
  /** Nur im Koop-Level (spiel/koop-stellen.ts): Tore, Paesse, Schwung - und die Pass-Baelle. */
  koopStellen: { stand: KoopStand; baelle: Array<{ bild: MitBild }>; nachLaden(): void } | null;
}

/**
 * EINFACHE FELDER DER SZENE, die gesichert und geladen werden.
 *
 * `baelleGesamt` aendert sich nie, steht aber hier statt bei den
 * Festwerten: Ein anderes Level mit anderer Ballzahl soll seinen Wert
 * mitbringen, nicht an der Pruefung scheitern.
 */
const FELDER = [
  "blick", "seitBoden", "seitSprungtaste", "sprungGehalten", "seitAbsprung", "seitAufsetzen",
  "warAmBoden", "uhr", "lebt", "seitAus", "stuerze", "gefuellt", "baelleGesamt",
  "getreten", "platinMoeglich", "geschafft", "geduckt", "schrankeAuf",
  "seitSchuss", "schonfrist", "taumel", "seitAutsch", "treffer_zahl",
  "letzteRettung", "startwert", "schraege",
  // Zeit aus Bildern ohne Rechenschritt (spiel/fluessig.ts). Stand einmal unter
  // "nicht im Stand", mit der Begruendung "nie beim Bot" - das stimmte nicht:
  // Nach einem Tod blieben 13 ms liegen, und der naechste geladene Stand lief
  // ihnen voraus. Der Lerner fand im Hafen dadurch Wege, die es nicht gibt.
  "angespart",
] as const;

/**
 * Werte, die create() aus den Atlasdaten rechnet und die sich danach nie
 * aendern. Sie werden nicht geladen, sondern VERGLICHEN: Weichen sie ab,
 * stammt der Stand aus einem anderen Bau, und Laden waere Raten.
 */
const FESTWERTE = ["koerperH", "koerperB", "ankerX", "ankerY", "masz", "pokalHoehe"] as const;

/** Felder, deren INHALT unten gesichert wird (Koerper, Bilder, Gruppen). */
const INHALT = new Set([
  "wolf", "beute", "gegner", "fuechse", "tragend", "klappen", "kaehne",
  "levelName", "schranke", "torSchranke", "pokale", "fahnen",
  "ausText", "zufall", "buch", "steckWache", "schraegenTritt", "dorf", "markt", "hafen", "meer", "bosseln", "moor",
  // Zu zweit (ADR 0049): Spieler 1 steht wie immer unter FELDER und "wolf", jeder
  // weitere Wolf unter `weitere`. Allein ist die Liste leer und der Stand wie vorher.
  "woelfe",
  // Nur im Koop-Level (ADR 0053); sonst null, und der Stand ist wie vorher.
  "koopStellen",
]);

/**
 * Nur Anzeige: Jedes Bild wird aus den gesicherten Feldern neu gezeichnet
 * (Pokalfuellung, Medaillen, Platin-Funkeln, Textzeile) oder nach dem Laden neu
 * eingefaerbt (Karten). Nichts davon wirkt auf das Spiel zurueck.
 */
const NUR_ANZEIGE = new Set(["anzeige", "pokalSchau", "punkteFlug", "punkteFlug2", "karten",
                             // "Bonus holen?" am Ziel (ADR 0087): erscheint erst nach dem Lauf, wirkt nicht aufs Spiel.
                             "bonusKnopf",
                             "torListe", "torTuch", "hinweisText", "auftragBis", "torOffenAb",
                             // Der Auftrag geht beim ersten Schritt (ADR 0068): nur, ob er in der Mitte steht.
                             "auftragWeg", "auftragTasten", "auftragNichtWieder", "fluegelkreuze", "landschaft", "tageslauf", "fluessig",
                             // Zu zweit: Zoom und Kameras folgen jedes Bild den Woelfen.
                             "koopKamera",
                             // Kiebitze am Weg ohne Koop-Stelle (nur aus dem Levelmaker): folgen jedes Bild Uhr und Woelfen.
                             "kiebitze",
                             // Allein am Touch-Geraet: wie weit die Kamera links ueber den Rand darf; folgt jedes Bild den Knoepfen.
                             "kameraLinks",
                             // Karten, verlorene Punkte, Weg zur Fahne (spiel/schiri.ts): laeuft nach der Uhr aus.
                             "schiri"]);

/** Bewusst NICHT im Stand - mit Grund. */
const NICHT_IM_STAND: Record<string, string> = {
  info: "Atlasdaten, in jedem Lauf gleich",
  level: "die Leveldaten zu levelName - der Name steht im Stand und wird verglichen",
  levelSumme: "aus den Leveldaten gerechnet",
  levelHerkunft: "ob die Leveldaten aus Modul oder Bauplan kommen (ADR 0094) - gleiche Daten, gleiche Summe; verglichen wird die Summe",
  kanaele: "aus den Leveldaten gerechnet",
  tasten: "Tastatur des Menschen (nur noch Nochmal, Weiter, Auswahl)",
  spieler: "die Eingabequellen - der Spieler, nicht die Welt",
  touch: "was die Touch-Knoepfe druecken - der Spieler, nicht die Welt",
  touchKnoepfe: "die Knoepfe dazu, reine Bedienung",
  bot: "der Spieler, nicht die Welt",
  fern: "Online zu zweit: Anzeige und Eingabe dieses Geraets, nicht die Welt - "
    + "die Tasten beider kommen ueber den Bot in die Rechnung (ADR 0058)",
  menschTakt: "wie eine Wiedergabe getaktet wird, nicht die Welt - gilt nur waehrend mitschnittAbspielen",
  botDabei: "wer gespielt hat, nicht die Welt - entscheidet nur, ob ein Erfolg zaehlt",
  profil2: "wer als Spieler 2 am Geraet mitspielt (ADR 0083), nicht die Welt - entscheidet nur, wem ein Erfolg zaehlt",
  texturen: "der Look je Wolf (ADR 0086), nur Anzeige - die Texturen haben dieselben Bilder und Groessen wie der Atlas",
  botTakt: "Uhr der Messung; die Spiellogik rechnet nur mit dem Bildabstand",
  pruefTakt: "Schalter der Messung",
  padStartVorher: "Start am Gamepad im letzten Bild - Bedienung der Pause, nicht die Welt",
  schleifeSchlaeft: "Zustand der Browserschleife, nicht der Welt",
  verwundbar: "Schalter des Laufs - der Lerner setzt ihn selbst",
  regelSprung: "Regelfassung des Laufs (ADR 0082), ein Schalter wie verwundbar - anders als die "
    + "aktuelle nur, solange ein alter Lauf der Bestenliste nachgespielt wird",
  regelBlase: "wie regelSprung",
  w: "Zeiger auf den Wolf, der gerade rechnet - ausserhalb eines Bildes immer Spieler 1, "
    + "und dessen Werte stehen unter FELDER",
  spielerZahl: "wie viele spielen - kommt mit scene.start; der Stand prueft, ob die Zahl der Woelfe passt",
  laufbuch: "Aufnahme fuer die Bestenliste (Tasten und Bildlaengen), nicht die Welt",
  probieren: "Probelauf aus dem Levelmaker (ADR 0094): wo er begann und wohin es zurueckgeht - "
    + "kommt mit scene.start wie spielerZahl, nicht die Welt",
  marktLevel: "Level aus dem Markt (ADR 0099): welches und wohin es zurueckgeht - kommt mit scene.start, nicht die Welt",
  durchgespielt: "der Lauf eines geschafften Probelaufs fuer das Einreichen (ADR 0099), nicht die Welt",
  messend: "Zaehler laufender Messungen, nur damit sie nicht in die Bestenliste geraten",
  mitschnitt: "Aufnahme deiner Tasten (Taste M), nicht die Welt - und ein Laden "
    + "mitten in eine Aufnahme waere ohnehin ein anderer Lauf",
  traeger: "Verweise auf Klappe und Kahn samt Deck aus den Atlasdaten, dazu die Bilder "
    + "der Leisten mit ihrem Platz am Deck - in create() aus den Startlagen der Baelle "
    + "gebaut und in jedem Lauf gleich. Was sich daran aendert, steht anderswo im "
    + "Stand: die Lage der Unterlagen in klappen/kaehne, wer mitfaehrt und wo am Deck "
    + "(traeger, u, vu) in den Daten der Baelle.",
};

/**
 * Was ein Wolf (spiel/woelfe.ts) ausser den WOLF_FELDERN hat, und wo es steht.
 * Die WOLF_FELDER selbst stehen fuer Spieler 1 unter FELDER, `wolf` und `karten`,
 * fuer jeden weiteren unter `weitere`.
 */
const WOLF_SONST: Record<string, string> = {
  nr: "der Platz des Wolfs, fest",
  blase: "Spieler 1 unter `blase`, jeder weitere unter `weitere`",
  schubs: "Spieler 1 im Stand des Markts, jeder weitere unter `weitere`",
  aussehen: "Textur und Schild, fest je Platz",
  schild: "nur Anzeige, aus der Lage des Wolfs gestellt",
  blasenBild: "nur Anzeige, aus `blase` und der Lage des Wolfs gestellt",
};

/** Was Arcade-Koerper an Verweisen tragen - die gehoeren nicht in einen Stand. */
const KOERPER_VERWEISE = new Set([
  "world", "gameObject", "customBoundsRectangle", "_bounds", "physicsType", "isBody",
]);

/**
 * Einfache Felder eines Koerpers, die nicht in den Stand gehoeren: `angle` legt
 * Phasers `Body.update` mit dem eingebauten `Math.atan2` ab, gelesen wird es nie
 * (Body.js; das `angle` in `Body.preUpdate` ist das des Bildes). Gesichert waere
 * es das einzige Feld, in dem sich die Staende zweier Engines unterscheiden
 * (ADR 0058, Befund C1). Das naechste `Body.update` schreibt es ohnehin neu.
 */
const KOERPER_UNGELESEN = new Set(["angle"]);

/** Verweise in Phasers AnimationState; der Rest sind Zahlen und Schalter. */
const ANIM_VERWEISE = new Set([
  "parent", "animationManager", "textureManager", "anims", "currentAnim",
  "currentFrame", "nextAnim", "nextAnimsQueue",
]);

type Einfach = number | boolean | string | null;
type Flach = Record<string, Einfach>;
type KoerperStand = Record<string, Einfach | Flach>;
type DatenWert = Einfach | { feind: number } | { feindWeg: true };

interface BildStand {
  x: number; y: number; r: number; sx: number; sy: number;
  alpha: number; sicht: boolean; aktiv: boolean; fx: boolean; fy: boolean;
  tiefe: number; ox: number; oy: number;
  tex: string; bild: string | number;
  tint: [number, number, number, number]; tintModus: number;
}
interface AnimStand { key: string | null; bild: number; werte: Flach }
interface ObjektStand {
  bild: BildStand; koerper: KoerperStand;
  daten: Array<[string, DatenWert]> | null; anim: AnimStand | null;
}
interface BaumKnoten { h: number; blatt: boolean; r: number[]; k: Array<BaumKnoten | number> }

interface Inhalt {
  level: string;
  felder: Record<string, Einfach>;
  festwerte: Record<string, number>;
  zufall: number;
  wolf: ObjektStand;
  gruppen: Record<GruppenName, ObjektStand[]>;
  /** Die Folge der Koerper in world.bodies: "wolf" oder "gruppe:index". */
  koerperFolge: string[];
  statisch: {
    koerper: KoerperStand[];
    lage: Array<[number, number]>;
    baum: BaumKnoten;
  };
  feste: {
    klappen: BildStand[]; kaehne: BildStand[]; schranke: BildStand;
    pokale: BildStand[]; fahnen: BildStand[];
    ausText: { text: string; sicht: boolean };
  };
  welt: { elapsed: number; stepsLastFrame: number };
  /** `wolf`: wessen Toenung endet - nur bei Spieler 2 und folgenden, allein fehlt es. */
  zeitereignisse: Array<{ delay: number; elapsed: number; wolf?: number }>;
  /** Ereignisbuch samt Bildzaehler, Steckwaechter samt Haltezeit. */
  buecher: { buch: Record<string, unknown>; steckWache: Record<string, unknown> };
  dorf: DorfStand | null;
  markt: MarktStand | null;
  hafen: HafenStand | null;
  /** Nur am Timmeler Meer; sonst fehlt das Feld, und der Stand sieht aus wie vorher. */
  meer?: MeerStand;
  /** Nur beim Boesseln (Level 7); sonst fehlt das Feld. */
  bosseln?: BosselnStand;
  /** Nur im Moor (Level 8); sonst fehlt das Feld. */
  moor?: MoorStand;
  kamera: { sx: number; sy: number; mx: number; my: number;
            dx: number | null; dy: number | null; fd: number };
  /** Koop-Level: der Stand der Stellen und die Pass-Baelle. Sonst fehlt das Feld. */
  koop?: { stand: KoopStand; baelle: ObjektStand[] };
  /** Zu zweit: Spieler 2 und folgende. Allein fehlt das Feld. */
  weitere?: Array<{ werte: Record<string, Einfach>; objekt: ObjektStand; blase: number | null; schubs: number }>;
  /**
   * Zu zweit: die Blase von Spieler 1 (seine anderen Werte stehen unter `felder`).
   * Fehlte bis zum 29.12.2026: Lud der Gast online den Stand des Gastgebers, behielt
   * Spieler 1 seine alte Blase - oder bekam keine, obwohl er beim Gastgeber in einer
   * flog. Allein fehlt das Feld.
   */
  blase?: number | null;
}

/**
 * Der Stand, wie er ueber CDP aus dem Browser kommt und wieder hinein geht.
 *
 * Reines JSON. Zahlen, die JSON nicht kennt (-0, Unendlich, NaN), stehen
 * als `{"§": "-0"}` darin - JSON.stringify machte aus -0 still eine 0 und
 * aus Unendlich still null, und das waere genau die Sorte Abweichung, nach
 * der man tagelang sucht.
 */
export interface Spielstand {
  art: "spielstand";
  fassung: 1;
  inhalt: unknown;
}

type GruppenName = "beute" | "gegner" | "fuechse";
const GRUPPEN: GruppenName[] = ["beute", "gegner", "fuechse"];

/** Ein Fehler, der sagt, was fehlt - statt still falsch zu laden. */
function nein(was: string): never {
  throw new Error(`Spielstand: ${was}`);
}

// --- Die Szene vollstaendig einordnen ----------------------------------------

function felderPruefen(s: SzeneIntern): void {
  const roh = s as unknown as Record<string, unknown>;
  const phaser = new Set<string>(["sys", ...Object.values(
    s.sys.settings.map as Record<string, string>)]);
  const bekannt = new Set<string>([...FELDER, ...FESTWERTE, ...INHALT,
                                   ...NUR_ANZEIGE, ...Object.keys(NICHT_IM_STAND)]);
  const fremd = Object.keys(roh).filter((k) => !bekannt.has(k) && !phaser.has(k));
  if (fremd.length)
    nein(`Die Szene hat Felder, die hier nicht eingeordnet sind: ${fremd.join(", ")}. `
      + "In src/spiel/spielstand.ts entscheiden, ob sie in den Stand gehoeren.");
  const fehlt = [...FELDER, ...FESTWERTE, ...INHALT].filter((k) => !(k in roh));
  if (fehlt.length) nein(`Felder fehlen in der Szene (umbenannt?): ${fehlt.join(", ")}`);
  // Dasselbe fuer jeden Wolf: Ein neues Feld soll hier auffallen, nicht online als Abweichung.
  const wolfBekannt = new Set<string>([...WOLF_FELDER, ...Object.keys(WOLF_SONST)]);
  const wolfFremd = Object.keys(s.woelfe[0] ?? {}).filter((k) => !wolfBekannt.has(k));
  if (wolfFremd.length)
    nein(`Ein Wolf hat Felder, die hier nicht eingeordnet sind: ${wolfFremd.join(", ")}. `
      + "In src/spiel/spielstand.ts (WOLF_SONST) entscheiden, wo sie in den Stand gehoeren.");
}

// --- Einzelteile ---------------------------------------------------------------

function istEinfach(v: unknown): v is Einfach {
  return v === null || ["number", "boolean", "string"].includes(typeof v);
}

/**
 * ALLE einfachen Felder eines Arcade-Koerpers, eine Ebene tief.
 *
 * Absichtlich nicht von Hand aufgezaehlt: Was Arcade sich ueber ein Bild
 * hinweg merkt, steht in Feldern, die man beim Aufzaehlen vergisst -
 * `wasTouching` etwa, oder `_sx`, an dem Arcade erkennt, dass sich die
 * Groesse geaendert hat.
 */
function koerperSichern(b: object): KoerperStand {
  const aus: KoerperStand = {};
  for (const [k, v] of Object.entries(b)) {
    if (KOERPER_VERWEISE.has(k) || KOERPER_UNGELESEN.has(k) || typeof v === "function") continue;
    if (v === undefined) nein(`Koerperfeld ${k} ist undefined`);
    if (istEinfach(v)) { aus[k] = v; continue; }
    const flach: Flach = {};
    for (const [k2, v2] of Object.entries(v as object)) {
      if (!istEinfach(v2)) nein(`Koerperfeld ${k}.${k2} ist kein einfacher Wert`);
      flach[k2] = v2;
    }
    aus[k] = flach;
  }
  return aus;
}

function koerperLaden(b: object, st: KoerperStand): void {
  const ziel = b as Record<string, unknown>;
  for (const [k, v] of Object.entries(st)) {
    if (istEinfach(v)) { ziel[k] = v; continue; }
    const z = ziel[k];
    if (z === null || typeof z !== "object") nein(`Koerperfeld ${k} ist kein Objekt mehr`);
    Object.assign(z as object, v);
  }
}

type MitBild = Phaser.GameObjects.Image | Phaser.GameObjects.Sprite;

function bildSichern(o: MitBild): BildStand {
  return {
    x: o.x, y: o.y,
    // Der Rohwert: Der Setter von `rotation` wickelt den Winkel neu, und
    // das ist in der letzten Stelle nicht dieselbe Zahl.
    r: (o as unknown as { _rotation: number })._rotation,
    sx: o.scaleX, sy: o.scaleY, alpha: o.alpha, sicht: o.visible,
    aktiv: o.active, fx: o.flipX, fy: o.flipY, tiefe: o.depth,
    ox: o.originX, oy: o.originY,
    tex: o.texture.key, bild: o.frame.name,
    tint: [o.tintTopLeft, o.tintTopRight, o.tintBottomLeft, o.tintBottomRight],
    tintModus: o.tintMode,
  };
}

function bildLaden(o: MitBild, b: BildStand): void {
  if (o.texture.key !== b.tex || o.frame.name !== b.bild) o.setTexture(b.tex, b.bild);
  // Nach dem Bild: setTexture rechnet den Ursprung aus der Bildgroesse neu.
  o.setOrigin(b.ox, b.oy);
  o.x = b.x; o.y = b.y;
  (o as unknown as { _rotation: number })._rotation = b.r;
  o.scaleX = b.sx; o.scaleY = b.sy;
  o.alpha = b.alpha; o.visible = b.sicht; o.active = b.aktiv;
  o.flipX = b.fx; o.flipY = b.fy; o.depth = b.tiefe;
  [o.tintTopLeft, o.tintTopRight, o.tintBottomLeft, o.tintBottomRight] = b.tint;
  o.tintMode = b.tintModus as Phaser.TintModes;
}

type AnimIntern = Record<string, unknown> & {
  currentAnim: Phaser.Animations.Animation | null;
  currentFrame: Phaser.Animations.AnimationFrame | null;
  nextAnim: unknown; nextAnimsQueue: unknown[]; anims: unknown;
  setCurrentFrame(f: Phaser.Animations.AnimationFrame): unknown;
};

/**
 * Die Animation zaehlt mit: Ihr Bild bestimmt Groesse und Ursprung des
 * Sprites, und Arcade rechnet die Koerperlage aus dem Ursprung.
 */
function animSichern(o: MitBild): AnimStand | null {
  const a = (o as Phaser.GameObjects.Sprite).anims as unknown as AnimIntern | undefined;
  if (!a) return null;
  if (a.nextAnim || a.nextAnimsQueue.length || a.anims)
    nein("Animation mit Warteschlange oder eigener Animationsliste - nicht vorgesehen");
  const werte: Flach = {};
  for (const [k, v] of Object.entries(a)) {
    if (ANIM_VERWEISE.has(k) || typeof v === "function") continue;
    if (!istEinfach(v)) nein(`Animationsfeld ${k} ist kein einfacher Wert`);
    werte[k] = v;
  }
  const anim = a.currentAnim;
  return { key: anim ? anim.key : null,
           bild: anim && a.currentFrame ? anim.frames.indexOf(a.currentFrame) : -1, werte };
}

function animLaden(s: SzeneIntern, o: MitBild, st: AnimStand): void {
  const a = (o as Phaser.GameObjects.Sprite).anims as unknown as AnimIntern;
  // Ein ausstehendes Anhalten wuerde sonst beim Bildsetzen ausgeloest.
  a["_pendingStop"] = 0;
  if (st.key === null) {
    a.currentAnim = null; a.currentFrame = null;
  } else {
    const anim = s.anims.get(st.key);
    const bild = anim?.frames[st.bild];
    if (!anim || !bild) nein(`Animation ${st.key} Bild ${st.bild} gibt es nicht`);
    a.currentAnim = anim;
    a.setCurrentFrame(bild);
  }
  Object.assign(a, st.werte);
}

/** Ein Gegner, der laengst weg ist - ihm kann kein lebender mehr gleichen. */
const VERSCHWUNDEN = Object.freeze({ verschwunden: true });

function datenSichern(o: Phaser.GameObjects.GameObject,
                      feinde: Map<unknown, number>): Array<[string, DatenWert]> | null {
  if (!o.data) return null;
  return Object.entries(o.data.list as Record<string, unknown>).map(([k, v]) => {
    if (istEinfach(v)) return [k, v];
    // Der Vater eines Gegnerballs ist ein Objekt - ueber seinen Platz in der
    // Gruppe abgebildet. Ist er schon geloescht, gleicht er keinem mehr.
    if (k === "vater" && v && typeof v === "object")
      return [k, feinde.has(v) ? { feind: feinde.get(v)! } : { feindWeg: true }];
    return nein(`Datenwert ${k} ist kein einfacher Wert`);
  });
}

function datenWert(v: DatenWert, feinde: Phaser.GameObjects.GameObject[]): unknown {
  if (istEinfach(v)) return v;
  if ("feind" in v) return feinde[v.feind] ?? nein(`Feind ${v.feind} fehlt`);
  return VERSCHWUNDEN;
}

function objektSichern(o: MitBild, feinde: Map<unknown, number>): ObjektStand {
  const b = o.body;
  if (!b) nein("Objekt ohne Koerper");
  return { bild: bildSichern(o), koerper: koerperSichern(b),
           daten: datenSichern(o, feinde), anim: animSichern(o) };
}

/**
 * EIN OBJEKT AUS REINEN DATEN, ganz - nicht Feld fuer Feld.
 *
 * Ereignisbuch und Steckwaechter merken sich, was zwischen zwei Bildern
 * weiterwirkt: den Bildzaehler (er steht in jedem neuen Eintrag), die
 * Haltezeit des Waechters und ob er schon gemeldet hat. Fehlte davon etwas,
 * stuende nach dem Laden ein anderes Ereignis im Buch als im Original -
 * und die Pruefsumme saehe es nicht. Wer den Klassen ein Feld gibt, das
 * keine reinen Daten sind, bekommt hier einen Fehler statt eines Stands.
 */
function reineDaten(x: unknown, wo: string): unknown {
  if (x === undefined || istEinfach(x)) return x;
  if (Array.isArray(x)) return x.map((v, i) => reineDaten(v, `${wo}[${i}]`));
  if (typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype) {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x)) o[k] = reineDaten(v, `${wo}.${k}`);
    return o;
  }
  return nein(`${wo} ist keine reine Daten`);
}

function datenObjektSichern(o: object, wo: string): Record<string, unknown> {
  const aus: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === "function") continue;
    aus[k] = reineDaten(v, `${wo}.${k}`);
  }
  return aus;
}

function datenObjektPruefen(o: object, st: Record<string, unknown>, wo: string): void {
  const ziel = o as Record<string, unknown>;
  const fehlt = Object.keys(ziel).filter((k) => typeof ziel[k] !== "function" && !(k in st));
  if (fehlt.length) nein(`${wo}: der Stand kennt ${fehlt.join(", ")} nicht - aelterer Stand?`);
}

function datenObjektLaden(o: object, st: Record<string, unknown>): void {
  // Kopien, damit derselbe Stand mehrmals geladen werden kann.
  for (const [k, v] of Object.entries(st)) (o as Record<string, unknown>)[k] = structuredClone(v);
}

// --- Der Suchbaum der festen Koerper -----------------------------------------

type RKnoten = { children: unknown[]; height: number; leaf: boolean;
                 minX: number; minY: number; maxX: number; maxY: number };

/**
 * Der Baum, in dem Arcade die festen Koerper sucht, haengt an seiner
 * GESCHICHTE: Der Kahn wird jedes Bild herausgenommen und neu eingefuegt.
 * Welcher Koerper bei einer Ecke zuerst trennt, folgt der Reihenfolge der
 * Suchtreffer - also diesem Baum. Darum wird er mitgesichert, so wie er ist.
 */
function baumSichern(k: RKnoten, nr: Map<unknown, number>): BaumKnoten {
  return {
    h: k.height, blatt: k.leaf, r: [k.minX, k.minY, k.maxX, k.maxY],
    k: k.children.map((c) => k.leaf
      ? (nr.get(c) ?? nein("Suchbaum enthaelt einen unbekannten Koerper"))
      : baumSichern(c as RKnoten, nr)),
  };
}

function baumLaden(k: BaumKnoten, koerper: unknown[]): RKnoten {
  return {
    children: k.k.map((c) => typeof c === "number"
      ? (koerper[c] ?? nein(`fester Koerper ${c} fehlt`)) : baumLaden(c, koerper)),
    height: k.h, leaf: k.blatt,
    minX: k.r[0]!, minY: k.r[1]!, maxX: k.r[2]!, maxY: k.r[3]!,
  };
}

// --- JSON, das wirklich zurueckkommt -------------------------------------------

function kodieren(x: unknown): unknown {
  if (typeof x === "number") {
    if (Object.is(x, -0)) return { "§": "-0" };
    if (!Number.isFinite(x)) return { "§": String(x) };
    return x;
  }
  if (x === undefined) return { "§": "undefined" };
  if (Array.isArray(x)) return x.map(kodieren);
  if (x && typeof x === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x)) o[k] = kodieren(v);
    return o;
  }
  return x;
}

function dekodieren(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(dekodieren);
  if (x && typeof x === "object") {
    const e = Object.entries(x);
    if (e.length === 1 && e[0]![0] === "§") {
      const m = e[0]![1];
      if (m === "-0") return -0;
      if (m === "undefined") return undefined;
      return Number(m);   // Infinity, -Infinity, NaN
    }
    const o: Record<string, unknown> = {};
    for (const [k, v] of e) o[k] = dekodieren(v);
    return o;
  }
  return x;
}

// --- Sichern -------------------------------------------------------------------

type WeltIntern = Phaser.Physics.Arcade.World & {
  _elapsed: number; _treeDirty: boolean; useTree: boolean;
  bodies: Set<Phaser.Physics.Arcade.Body>;
  staticBodies: Set<Phaser.Physics.Arcade.StaticBody>;
  pendingDestroy: Set<unknown>;
  staticTree: { data: RKnoten };
};
type UhrIntern = { _active: TimerIntern[]; _pendingInsertion: TimerIntern[];
                   _pendingRemoval: TimerIntern[] };
type TimerIntern = Phaser.Time.TimerEvent & { callback?: unknown };
type KameraIntern = Phaser.Cameras.Scene2D.Camera & { _followDelta: number };

function kinder(g: Phaser.Physics.Arcade.Group): MitBild[] {
  return g.getChildren() as MitBild[];
}

export function spielstandSichern(s: SzeneIntern): Spielstand {
  felderPruefen(s);
  const roh = s as unknown as Record<string, unknown>;
  const welt = s.physics.world as WeltIntern;

  /**
   * Ein laufender Tween liesse sich nicht treu sichern: Phasers Tweens
   * rechnen mit der Wanduhr (TweenManager.getDelta, Date.now), nicht mit
   * dem Bildabstand. Die Szene hat darum keine mehr - kommt einer dazu,
   * soll es hier auffallen, nicht im Lauf danach.
   */
  if (s.tweens.getTweens().length) nein("Es laeuft ein Tween - der ist nicht sicherbar");

  const feinde = new Map<unknown, number>();
  kinder(s.fuechse).forEach((f, i) => feinde.set(f, i));

  const felder: Record<string, Einfach> = {};
  for (const k of FELDER) {
    const v = roh[k];
    if (!istEinfach(v)) nein(`Feld ${k} ist kein einfacher Wert`);
    felder[k] = v;
  }
  const festwerte: Record<string, number> = {};
  for (const k of FESTWERTE) festwerte[k] = roh[k] as number;

  const gruppen = {} as Record<GruppenName, ObjektStand[]>;
  const marke = new Map<unknown, string>([[s.wolf.body, "wolf"]]);
  s.woelfe.slice(1).forEach((z, i) => marke.set(z.wolf.body, `wolf:${i + 1}`));
  s.koopStellen?.baelle.forEach((b, i) => marke.set(b.bild.body, `koop:${i}`));
  for (const name of GRUPPEN) {
    const g = roh[name] as Phaser.Physics.Arcade.Group;
    gruppen[name] = kinder(g).map((o, i) => {
      marke.set(o.body, `${name}:${i}`);
      return objektSichern(o, feinde);
    });
  }
  const koerperFolge: string[] = [];
  for (const b of welt.bodies) {
    // Was schon zum Loeschen vorgemerkt ist, faellt beim naechsten Bild weg.
    if (welt.pendingDestroy.has(b)) continue;
    koerperFolge.push(marke.get(b) ?? nein("Ein Koerper in der Welt gehoert zu nichts Bekanntem"));
  }

  const statische = [...welt.staticBodies];
  const nr = new Map<unknown, number>(statische.map((b, i) => [b, i]));
  const statisch = {
    koerper: statische.map((b) => koerperSichern(b)),
    lage: statische.map((b): [number, number] => {
      const o = b.gameObject as Phaser.GameObjects.Rectangle;
      return [o.x, o.y];
    }),
    baum: baumSichern(welt.staticTree.data, nr),
  };

  const uhr = s.time as unknown as UhrIntern;
  const erledigt = new Set(uhr._pendingRemoval);
  const zeitereignisse = [...uhr._active, ...uhr._pendingInsertion]
    .filter((e) => !erledigt.has(e))
    .map((e) => {
      /**
       * Den Rueckruf kann kein Stand tragen. Die Szene hat genau einen
       * Zeitgeber - das Ende der roten Toenung nach einem Treffer -, und nur
       * den kann `laden` neu anlegen. Alles andere bricht ab.
       */
      if (!String(e.callback).includes("clearTint") || e.repeatCount !== 0
          || e.loop || e.paused || e.timeScale !== 1)
        nein("Unbekanntes Zeitereignis - in spielstand.ts nachtragen");
      // Der Wolf kommt als Wert mit (treffer); zu zweit steht im Stand, welcher.
      const nr = s.woelfe.findIndex((z) => z.wolf === (e as unknown as { args: unknown[] }).args?.[0]);
      if (nr < 0) nein("Ein Zeitereignis gehoert zu keinem Wolf");
      return nr ? { delay: e.delay, elapsed: e.elapsed, wolf: nr } : { delay: e.delay, elapsed: e.elapsed };
    });

  const k = s.cameras.main as KameraIntern;
  const inhalt: Inhalt = {
    level: s.levelName, felder, festwerte, zufall: s.zufall.zustand(),
    wolf: objektSichern(s.wolf, feinde),
    gruppen, koerperFolge, statisch,
    feste: {
      klappen: s.klappen.map((t) => bildSichern(t.bild)),
      kaehne: s.kaehne.map((t) => bildSichern(t.bild)),
      schranke: bildSichern(s.schranke),
      pokale: s.pokale.map((p) => bildSichern(p.bild)),
      fahnen: s.fahnen.map((f) => bildSichern(f.bild)),
      ausText: { text: s.ausText.text, sicht: s.ausText.visible },
    },
    welt: { elapsed: welt._elapsed, stepsLastFrame: welt.stepsLastFrame },
    zeitereignisse,
    buecher: { buch: datenObjektSichern(s.buch, "buch"),
               steckWache: datenObjektSichern(s.steckWache, "steckWache") },
    dorf: s.dorf ? structuredClone(s.dorf.stand) : null,
    markt: s.markt ? structuredClone(s.markt.stand) : null,
    hafen: s.hafen ? structuredClone(s.hafen.stand) : null,
    ...(s.meer ? { meer: structuredClone(s.meer.stand) } : {}),
    ...(s.bosseln ? { bosseln: structuredClone(s.bosseln.stand) } : {}),
    ...(s.moor ? { moor: structuredClone(s.moor.stand) } : {}),
    kamera: { sx: k.scrollX, sy: k.scrollY, mx: k.midPoint.x, my: k.midPoint.y,
              dx: k.deadzone ? k.deadzone.x : null, dy: k.deadzone ? k.deadzone.y : null,
              fd: k._followDelta },
  };
  if (s.koopStellen)
    inhalt.koop = { stand: structuredClone(s.koopStellen.stand), baelle: s.koopStellen.baelle.map((b) => objektSichern(b.bild, feinde)) };
  if (s.woelfe.length > 1) inhalt.blase = s.woelfe[0]!.blase?.seit ?? null;
  if (s.woelfe.length > 1)
    inhalt.weitere = s.woelfe.slice(1).map((z) => {
      const roh = z as unknown as Record<string, unknown>, werte: Record<string, Einfach> = {};
      for (const f of WOLF_WERTE) {
        if (!istEinfach(roh[f])) nein(`Wolffeld ${f} ist kein einfacher Wert`);
        werte[f] = roh[f] as Einfach;
      }
      return { werte, objekt: objektSichern(z.wolf, feinde), blase: z.blase?.seit ?? null, schubs: z.schubs };
    });
  return { art: "spielstand", fassung: 1, inhalt: kodieren(inhalt) };
}

// --- Laden ---------------------------------------------------------------------

export function spielstandLaden(s: SzeneIntern, stand: Spielstand): void {
  if (!stand || stand.art !== "spielstand" || stand.fassung !== 1)
    nein("Das ist kein Spielstand dieser Fassung");
  felderPruefen(s);
  const st = dekodieren(stand.inhalt) as Inhalt;
  const roh = s as unknown as Record<string, unknown>;
  const welt = s.physics.world as WeltIntern;

  // --- Erst pruefen, dann aendern: Ein halb geladener Stand ist schlimmer
  //     als keiner.
  if (st.level !== s.levelName) nein(`der Stand gehoert zu Level "${st.level}", hier laeuft "${s.levelName}"`);
  for (const k of FESTWERTE)
    if (!Object.is(roh[k], st.festwerte[k]))
      nein(`${k} ist ${String(roh[k])}, der Stand sagt ${st.festwerte[k]} - anderer Bau?`);
  const statische = [...welt.staticBodies];
  if (statische.length !== st.statisch.koerper.length)
    nein(`${statische.length} feste Koerper, der Stand kennt ${st.statisch.koerper.length} - anderes Level?`);
  statische.forEach((b, i) => {
    const g = st.statisch.koerper[i]!;
    if (b.width !== g["width"] || b.height !== g["height"])
      nein(`fester Koerper ${i} hat eine andere Groesse - anderes Level?`);
  });
  if ((st.weitere?.length ?? 0) !== s.woelfe.length - 1)
    nein(`der Stand hat ${(st.weitere?.length ?? 0) + 1} Woelfe, hier spielen ${s.woelfe.length}`);
  datenObjektPruefen(s.buch, st.buecher.buch, "buch");
  datenObjektPruefen(s.steckWache, st.buecher.steckWache, "steckWache");

  for (const k of FELDER) roh[k] = st.felder[k];
  s.zufall.setzen(st.zufall);

  // --- Feste Koerper: Lage, Schalter (Klappe, Schranke), dann der Suchbaum.
  statische.forEach((b, i) => {
    koerperLaden(b, st.statisch.koerper[i]!);
    const o = b.gameObject as Phaser.GameObjects.Rectangle;
    const [x, y] = st.statisch.lage[i]!;
    o.x = x; o.y = y;
  });
  welt.staticTree.data = baumLaden(st.statisch.baum, statische);

  /**
   * GEGNER UND BAELLE WERDEN NEU ANGELEGT, alle - auch die, die es noch gibt.
   *
   * Nur so stimmt die Reihenfolge in jeder Gruppe, und nach ihr richtet
   * sich die Pruefsumme genauso wie die Kollisionsfolge. Wer einzelne
   * Objekte wiederverwenden wollte, muesste geloeschte an der richtigen
   * Stelle wieder einschieben - das kann eine Phaser-Gruppe nicht.
   */
  s.tweens.killAll();
  const neu = {} as Record<GruppenName, MitBild[]>;
  for (const name of GRUPPEN) (roh[name] as Phaser.Physics.Arcade.Group).clear(true, true);
  // Fuechse zuerst: Die Gegnerbaelle verweisen auf sie.
  for (const name of ["fuechse", "beute", "gegner"] as GruppenName[]) {
    const g = roh[name] as Phaser.Physics.Arcade.Group;
    neu[name] = st.gruppen[name].map((o) => {
      const x = g.create(o.bild.x, o.bild.y, o.bild.tex, o.bild.bild) as Phaser.Physics.Arcade.Sprite;
      bildLaden(x, o.bild);
      if (o.daten) for (const [k, v] of o.daten) x.setData(k, datenWert(v, neu.fuechse ?? []));
      if (o.anim) animLaden(s, x, o.anim);
      koerperLaden(x.body!, o.koerper);
      return x;
    });
  }

  // --- Der Wolf bleibt derselbe; die Animation vor dem Bild, weil sie das
  //     Bild und dessen Ursprung setzt.
  if (st.wolf.anim) animLaden(s, s.wolf, st.wolf.anim);
  bildLaden(s.wolf, st.wolf.bild);
  koerperLaden(s.wolf.body!, st.wolf.koerper);
  if (s.woelfe.length > 1) s.woelfe[0]!.blase = st.blase == null ? null : { seit: st.blase };
  for (const [i, w] of (st.weitere ?? []).entries()) {
    const z = s.woelfe[i + 1]!, roh = z as unknown as Record<string, unknown>;
    for (const f of WOLF_WERTE) roh[f] = w.werte[f];
    z.blase = w.blase === null ? null : { seit: w.blase };
    z.schubs = w.schubs;
    if (w.objekt.anim) animLaden(s, z.wolf, w.objekt.anim);
    bildLaden(z.wolf, w.objekt.bild);
    koerperLaden(z.wolf.body!, w.objekt.koerper);
  }

  // --- Die Folge der Koerper in der Welt, wie sie war.
  welt.bodies.clear();
  for (const m of st.koerperFolge) {
    let o: MitBild | undefined;
    if (m === "wolf") o = s.wolf;
    else if (m.startsWith("wolf:")) o = s.woelfe[Number(m.slice(5))]?.wolf;
    else if (m.startsWith("koop:")) o = s.koopStellen?.baelle[Number(m.slice(5))]?.bild;
    else {
      const [name, i] = m.split(":") as [GruppenName, string];
      o = neu[name]?.[Number(i)];
    }
    const b = o?.body as Phaser.Physics.Arcade.Body | undefined;
    if (!b) nein(`Koerper ${m} fehlt`);
    welt.bodies.add(b);
  }
  welt._elapsed = st.welt.elapsed;
  (welt as unknown as { stepsLastFrame: number }).stepsLastFrame = st.welt.stepsLastFrame;
  welt._treeDirty = welt.useTree;

  s.klappen.forEach((t, i) => bildLaden(t.bild, st.feste.klappen[i]!));
  s.kaehne.forEach((t, i) => bildLaden(t.bild, st.feste.kaehne[i]!));
  bildLaden(s.schranke, st.feste.schranke);
  s.pokale.forEach((p, i) => bildLaden(p.bild, st.feste.pokale[i]!));
  s.fahnen.forEach((f, i) => bildLaden(f.bild, st.feste.fahnen[i]!));
  s.ausText.setText(st.feste.ausText.text).setVisible(st.feste.ausText.sicht);

  // --- Zeitgeber: alte weg, gesicherte mit ihrem Fortschritt neu.
  const uhr = s.time as unknown as UhrIntern;
  for (const e of [...uhr._active, ...uhr._pendingInsertion]) e.destroy();
  uhr._active.length = 0; uhr._pendingInsertion.length = 0; uhr._pendingRemoval.length = 0;
  for (const z of st.zeitereignisse) {
    const wolf = s.woelfe[z.wolf ?? 0]?.wolf ?? nein(`Zeitereignis fuer Wolf ${z.wolf}, den es nicht gibt`);
    const e = s.time.addEvent({ delay: z.delay, callback: (w: Phaser.GameObjects.Sprite) => w.clearTint(), args: [wolf] });
    e.elapsed = z.elapsed;
  }

  // --- Kamera: wirkt nicht aufs Spiel, aber wer zusieht, soll den Ort sehen.
  const k = s.cameras.main as KameraIntern;
  k.scrollX = st.kamera.sx; k.scrollY = st.kamera.sy;
  k.midPoint.set(st.kamera.mx, st.kamera.my);
  if (k.deadzone && st.kamera.dx !== null && st.kamera.dy !== null) {
    k.deadzone.x = st.kamera.dx; k.deadzone.y = st.kamera.dy;
  }
  k._followDelta = st.kamera.fd;

  datenObjektLaden(s.buch, st.buecher.buch);
  datenObjektLaden(s.steckWache, st.buecher.steckWache);

  if (s.dorf && st.dorf) { s.dorf.stand = structuredClone(st.dorf); s.dorf.nachLaden(); }
  if (s.markt && st.markt) { s.markt.stand = structuredClone(st.markt); s.markt.nachLaden(roh["uhr"] as number); }
  if (s.hafen && st.hafen) { s.hafen.stand = structuredClone(st.hafen); s.hafen.nachLaden(roh["uhr"] as number); }
  if (s.meer && st.meer) { s.meer.stand = structuredClone(st.meer); s.meer.nachLaden(roh["uhr"] as number); }
  if (s.bosseln && st.bosseln) { s.bosseln.stand = structuredClone(st.bosseln); s.bosseln.nachLaden(roh["uhr"] as number); }
  if (s.moor && st.moor) { s.moor.stand = structuredClone(st.moor); s.moor.nachLaden(roh["uhr"] as number); }
  if (s.koopStellen && st.koop) {
    s.koopStellen.stand = structuredClone(st.koop.stand);
    s.koopStellen.baelle.forEach((b, i) => {
      bildLaden(b.bild, st.koop!.baelle[i]!.bild);
      koerperLaden(b.bild.body!, st.koop!.baelle[i]!.koerper);
    });
    s.koopStellen.nachLaden();
  }

  s.karteZeigen();
  // Die Karten der weiteren Woelfe faerbt `karteZeigen` fuer den, der dran ist - das ist Spieler 1.
  for (const z of s.woelfe.slice(1))
    for (const [i, karte] of z.karten.entries()) {
      const dran = i < z.treffer_zahl, rot = i === z.karten.length - 1;
      karte.setFillStyle(dran ? (rot ? 0xd6202a : 0xf2c200) : 0x30343c).setAlpha(dran ? 1 : 0.4);
    }
  // Der Bot gehoert nicht zum Stand - er soll aber wissen, dass der Wolf
  // eben versetzt wurde, wie nach einem Sturz.
  s.bot?.versetzt();
}
