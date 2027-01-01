import Phaser from "phaser";
import { erdKachel, flaecheKacheln, stegBauen } from "./kulisse-bauen";
import { bildWechseln } from "./sprite-hilfen";
import { BotFahrer, kampagne, type ProbeAuftrag } from "./bot-anschluss";
import { KOENNEN, STANDARD, type Modus, type Stellschrauben } from "../logik/bot";
import * as W from "../logik/werte.js";
import { zufallAus, freierStartwert, type Zufall } from "../logik/zufall.js";
import * as G from "../logik/gleich-rechnen.js";
import "./gleich-physik.js";   // Phasers Kreis-Trennung mit gleich-rechnen (ADR 0050)
import type { Level } from "../logik/level.js";
import { ausBauplan, KOOP_LEVEL, LEVEL_LISTE, levelEintrag, naechstesLevel } from "../logik/level-liste.js";
import { statistikZaehlen } from "./statistik-ablage.js";
import type { Zaehlung } from "../logik/statistik.js";
import { ausByte, type Eingabe, KEINE_EINGABE, SCHALTER, type Schalter } from "../logik/eingabe.js";
import { FernAnzeige } from "./fern-anzeige.js";
import { fernLaeuft, fernSitzung, fernSzeneDa, type FernSzenenAnschluss } from "./fern-spiel.js";
import { TouchKnoepfe, touchModusLesen } from "./touch-knoepfe.js";
import { eingabeart } from "./eingabeart.js";
import { fuellFarbe, PokalAnzeige, PunkteFlug } from "./pokal-anzeige.js";
import { BELEGUNG_ALLEIN, BELEGUNG_SPIELER_1, BELEGUNG_SPIELER_2, Buendel, type EingabeQuelle, GamepadQuelle,
         TastaturQuelle, TouchQuelle } from "./eingabe-quellen.js";
import { WOLF_FELDER, wolfZustand, type WolfZustand } from "./woelfe.js";
import { KoopKamera } from "./koop-kamera.js";
import { KoopStellen } from "./koop-stellen.js";
import { bautenMalen, kiebitzeStellen, type Kiebitz } from "./koop-bauten.js";
import { levelGemalt } from "./bauplan-zier.js";
import { blasePlatzt, blaseSchritt, blaseStart, blaseZiel, einsetzKachel, kameraZiel, KOOP, MAX_ABSTAND, naechster, zuWeit,
         type Punkt } from "../logik/koop.js";
import { hatKoopStellen, startbar } from "../logik/koop-stellen.js";
import { erfolgMerken, zusammenMerken, zusammenMerkenFuer } from "./erfolge-ablage.js";
import { abschlussMerken, abschlussMerkenFuer, lookKennungenVon, lookVon, marktAbschlussMerken, meineLookKennungen, meinLook, punkte, punkteVon } from "./fanshop-ablage.js";
import { animationenAnlegen, animName, lookLaden, lookTextur, lookTexturenAufraeumen } from "./wolf-look.js";
import type { Look } from "../logik/fanshop.js";
import { allesLaden, vorholen } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { spielMerken } from "./fehlerbericht.js";
import { bildrateText } from "./aufloesung.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { Tageslauf, tageslaufLaden } from "./tageslauf.js";
import { Dorf, dorfLaden } from "./dorf.js";
import { hatDorf, KASSE, pflasterBis } from "../logik/dorf.js";
import { Hafen, hafenLaden } from "./hafen.js";
import { hatHafen } from "../logik/hafen.js";
import { Meer, meerLaden } from "./meer.js";
import { hatMeer } from "../logik/meer.js";
import { Bosseln, bosselnLaden } from "./bosseln.js";
import { griff, hatBosseln } from "../logik/bosseln.js";
import { Moor, moorLaden } from "./moor.js";
import { hatMoor } from "../logik/moor.js";
import { Fluessig } from "./fluessig.js";
import { Markt, marktLaden } from "./markt.js";
import { hatMarkt } from "../logik/markt.js";
import { MARKT_PFLASTER } from "../logik/markt-zier.js";
import { levelPruefsumme } from "../logik/level-pruefsumme.js";
import { folgeAbspielen, abspielen, tastenAus, folgeVerdichten, BILD_MS,
         type Folge, type FolgeAnschluss, type FolgeLage,
         type FolgeOptionen } from "./bot-folge";
import { Mitschnitt, mitschnittHerunterladen, mitschnittPruefen,
         mitschnittAbspielen as mitschnittNachspielen, mitschnittAlsFolgeMessen,
         type MitschnittAnschluss, type MitschnittDaten } from "./mitschnitt";
import { FEST_MS, laufAusFern, laufPruefen, maskeBei, rangAmTor, REGEL, regelVon, type Nachgespielt, type Regel }
  from "../logik/lauf.js";

/** Sprung und Blase einzeln nach einer Regelfassung (nur fuer Werkzeuge, siehe mitRegel). */
type RegelTeile = { sprung: Regel; blase: Regel };
import { Laufbuch } from "./laufbuch.js";
import { Schiri } from "./schiri.js";
import type { PausenDaten, PausenWahl } from "./szene-pause.js";
import { levelmakerOeffnen, type Probieren } from "./levelmaker-tuer.js";
import { levelmarktOeffnen, type MarktSpiel } from "./levelmarkt-tuer.js";
import { marktDa } from "./levelmarkt-ablage.js";
import type { Lauf } from "../logik/lauf.js";
import type { QuizDaten } from "./szene-quiz.js";
import { BonusKnopf } from "./bonus-knopf.js";
import { quizAn, quizLage } from "./quiz-ablage.js";
import { bestenlisteDa, laufMerken } from "./lauf-ablage.js";
import { aktiv, gespeichert, mitspieler } from "./profil-ablage.js";
import { profilName } from "./betreiber-ablage.js";
import type { Profil } from "../logik/profile.js";
import { drehHinweisWieder } from "./dreh-hinweis.js";
import { EINWEG_DICKE, levelPlatzieren, STEG_ART, traegerName, type Platz, type Platzierung, type Teile }
  from "../logik/auflage.js";
import { schraegen, landetAuf, anteilBei, punktAuf, neigung, fluegelWinkel, FLUEGEL_ZAHL,
         RUTSCH_TEMPO, RUTSCH_ZUG, type MuehlenEintrag } from "../logik/schraegen.js";
import { BRUECKE, waageStellung } from "../logik/bruecke.js";
import { imWasser, klappeAuf, klappeTraegt, kahnX, flankenHub, grundUnter, rueckstossAnDerKante } from "../logik/welt.js";
import { type Pokalart, metall, stadionOffen, torFehlt, torHinweis, torTafel, torText }
  from "../logik/fortschritt.js";
import { animationFuer, blickFuer, type Lage } from "../logik/bewegung.js";
import { type Anschlag, type Deck, type Lage as TraegerLage, inWelt, ruhelage, liegtAuf,
         rollen, abgerollt, abwurf, deckOben, endAnschlag, leisteAn }
  from "../logik/mitfahren.js";
import { spielstandSichern, spielstandLaden, type Spielstand, type SzeneIntern }
  from "./spielstand.js";
import { Ereignisbuch, Steckwaechter, sturzGrund, beruehrGrund, ballGrund, steckGrund,
         type Ereignis, type Was, type TodGrund, type TrefferGrund, type SteckLage }
  from "../logik/ereignisse.js";

/** Nach einem Lauf "Ab hier" aus dem Levelmaker: Nur "Von vorn" bringt ein Level in den Markt. */
const NUR_VON_VORN = "Für den Markt zählt nur „Von vorn“.";

/** Was werkzeug/atlas.mjs in wolf-animationen.json schreibt. */
type AtlasInfo = {
  hoeheImStand: number; kachel: number; zoom: number;
  bild: { breite: number; hoehe: number };
  anker: { x: number; y: number };
  animationen: Record<string, { bilder: string[]; dauer: number; schleife: boolean; bildrate: number }>;
};

/**
 * Was werkzeug/kulisse-bauen.mjs in kulisse-teile.json schreibt - die
 * Masse je Teil beschreibt logik/auflage.ts (TeilMasse), weil die
 * Auflage-Regel mit genau diesen Zahlen platziert.
 */
type KulisseInfo = { kachel: number; zoom: number; teile: Teile };

/** Die tiefste Torfschicht in moor-mitte, als Median gemessen. */
/** Punkte, die die Erde ueber die Bildunterkante greift (deckt den Rand). */
const UNTERKANTE_DECKEN = 16;

/** Breite des Tritts unter dem Wolf auf einer Schraege, in Spielpixeln. */
const TRITT_BREITE = 34;

/** Ein Einwegboden: Er traegt von oben, sonst ist er Luft. */
const nurVonOben = (b: Phaser.Physics.Arcade.StaticBody) => {
  b.checkCollision.down = b.checkCollision.left = b.checkCollision.right = false;
};

/** Zu zweit: so weit stehen die Kartenreihen der Spieler nebeneinander (Bildpunkte). */
const KARTEN_ABSTAND = 84;
/**
 * So weit darf die Kamera am Touch-Geraet links ueber den Levelrand
 * hinaus (kameraRandStellen): Die Knoepfe links unten reichen bis x 276, der
 * Wolf startet bei etwa x 100. Mit diesem Rand steht er rechts daneben.
 */
const KAMERA_RAND_TOUCH = 200;

/** Wie lange die Baelle eines besiegten Gegners wegschrumpfen, in Sekunden. */
const SCHWINDEN_DAUER = 0.22;

/** Zeichenreihenfolge. Der Wolf liegt unter dem Wassersaum, nicht darueber. */
const TIEFE_WOLF = 4;
/** Muehlenturm und Gulfhof: hinter allem, auch hinter dem, was im Boden steckt. */
const TIEFE_HOF = -3;
/** Die Fluegel drehen sich vor dem Turm, aber hinter Galerie, Ball und Wolf. */
const TIEFE_FLUEGEL = -2;
/**
 * Wo im Bild der Punkt liegt, an dem ein Bau haengt - Anteile von Breite und
 * Hoehe, an den Boegen gemessen: die Nabe der Muehle, das Nabenende auf der
 * Mitte der Rute, der linke Anfang der Firstlinie.
 */
const ANKER_NABE = [0.5, 0.1067] as const;
const ANKER_FLUEGEL = [0.007, 0.28] as const;
const ANKER_FIRST = [0.01, 0.0367] as const;
/**
 * Was an Land STECKT (Buelten, Eckfahnen), liegt hinter dem Gelaende - so
 * wie im Kanal der Wassersaum ueber dem liegt, was darin steckt. Sonst
 * laege der eingetauchte Fuss vor der Torfwand, und "steckt im Boden"
 * saehe aus wie "klebt vor dem Boden".
 */
const TIEFE_IM_BODEN = -1;

/** Ob die Auflage-Verstoesse in diesem Seitenaufruf schon in der Konsole stehen. */
let auflageGemeldet = false;
const TIEFE_WASSER = 5;
/** Moorwasser: dunkel und braunstichig, nicht Schwimmbadblau. */
const WASSER = 0x273b33;
const WASSER_OBEN = 0x4e6f5c;
/** Das Timmeler Meer ist moorbraun, fast schwarz mit rotbraunem Glanz: so auf allen Bildern vom See. */
const MEERWASSER = 0x2a1b12, MEERWASSER_OBEN = 0x6b4630;

/**
 * WAS JEDE GEGNERART AN BILDERN HAT - UND WIE BREIT IHR KOERPER IST.
 *
 * Hier stand nichts: Jede Stelle im Verhaltenscode nannte ihre
 * Bildnamen selbst. Das ging zweimal schief, beim zweiten Mal sichtbar
 * im Spiel - der Jubel nach einem Treffer lief ueber ALLE Gegner, nicht
 * nur ueber Fuechse. Ein Keiler in der Naehe bekam damit das Fuchsbild
 * "fuchs-freut" und wurde danach auf "fuchs" zurueckgesetzt: Aus dem
 * Torwart wurde ein Fuchs, dauerhaft.
 *
 * Fuechse und Keiler stehen mit Absicht in derselben Gruppe - damit
 * Patrouille, Schwerkraft und Kollision fuer beide gelten. Dann muss
 * aber jede Stelle, die sie UNTERSCHEIDET, es auch wirklich tun. Statt
 * das an acht Stellen von Hand richtig zu machen, steht es einmal hier.
 *
 * `freut` fehlt dem Keiler absichtlich: Ein Torwart hat kein Bild zum
 * Hohnlachen, und eines zu erfinden waere der falsche Weg herum. Wer
 * keines hat, jubelt eben nicht.
 */
const GEGNER_ART = {
  fuchs: { ruhe: "fuchs", aua: "fuchs-aua", freut: "fuchs-freut",
           fang: null as string | null, breite: 0.52 },
  keiler: { ruhe: "keiler", aua: "keiler-aua", freut: null as string | null,
            fang: "keiler-fang" as string | null, breite: 0.6 },
} as const;

/** Die Bilder der Art, zu der dieser Gegner gehoert. */
function artVon(
  g: Phaser.GameObjects.GameObject,
): (typeof GEGNER_ART)["fuchs"] | (typeof GEGNER_ART)["keiler"] {
  return g.getData("art") === "keiler" ? GEGNER_ART.keiler : GEGNER_ART.fuchs;
}

type Taste = "links" | "rechts" | "springen" | "hocken" | "schiessen" | "nochmal" | "weiter" | "auswahl";
/** Was ein Mensch drueckt und ein Bot nie: Es verlaesst den Lauf, statt ihn zu spielen. */
type Laufende = "nochmal" | "weiter" | "auswahl";
/** Was ein Rechenschritt je Wolf mitfuehrt (SzeneProbe.schritt). */
interface WolfLage {
  z: WolfZustand; koerper: Phaser.Physics.Arcade.Body; amBoden: boolean;
  /** Aus `bewegen`, fuer Steckwache und Animation. */
  vx: number; hockt: boolean; richtung: number;
}
const VERLAESST: ReadonlySet<Taste> = new Set<Laufende>(["nochmal", "weiter", "auswahl"]);

/**
 * EINE MESSUNG KUENDIGT SICH AN, BEVOR DIE SZENE NEU STARTET.
 *
 * Zwei Dinge muessen schon in create() feststehen, nicht erst im Botlauf:
 * der Startwert des Zufalls, und dass die Browserschleife nicht
 * weiterlaeuft. Sonst tickt sie zwischen `scene.restart()` und dem ersten
 * Bot-Schritt eine Handvoll Bilder - wie viele, haengt an der Rechnerlast -,
 * und die Fuechse stehen beim Start jedes Mal woanders.
 *
 * Gilt fuer genau EINEN Neustart; danach spielt das Spiel wieder frei.
 */
let ANGEKUENDIGT: { startwert: number } | null = null;

/** Ob die Debugzeilen oben links zu sehen sind - siehe `anzeigeSichtbar`. */
const ANZEIGE_MERKER = "fehntjer-woelfe:einblendung";
let anzeigeAn: boolean | null = null;
function anzeigeGemerkt(): boolean {
  if (anzeigeAn === null) {
    anzeigeAn = new URLSearchParams(location.search).has("debug");
    if (!anzeigeAn && import.meta.env.DEV)
      try { anzeigeAn = localStorage.getItem(ANZEIGE_MERKER) === "an"; } catch { /* privat: dann aus */ }
  }
  return anzeigeAn;
}

/** Wann die Debugzeilen zuletzt neu geschrieben wurden (Wanduhr, nur Anzeige). */
let anzeigeZuletzt = 0;
function anzeigeFaellig(): boolean {
  const t = performance.now();
  if (t - anzeigeZuletzt < 250) return false;
  anzeigeZuletzt = t;
  return true;
}

/**
 * DAS SPIEL - fuer jedes Level dieselbe Szene. Der Szenenschluessel heisst aus
 * der Zeit des ersten Levels "probe"; er meint die Spielszene, nicht das Level
 * "probe". Welches Level laeuft, steht in `levelName` (ADR 0033).
 */
/**
 * Was ein Level laedt (preload) - als eigene Funktion, weil das Menue sie
 * auch braucht: Es holt damit das naechste Level im Hintergrund voraus
 * (laden.ts, `vorholen`, ADR 0056).
 */
export function levelLaden(szene: Phaser.Scene, levelName: string, looks: readonly Look[] = [meinLook()]): void {
  const l = levelEintrag(levelName)!;
  allesLaden(szene, levelName);
  // Jeder Wolf in seinem Look (ADR 0048, 0086): Spieler 1 im Look des aktiven
  // Profils, Spieler 2 in dem seines Profils oder, online, in dem des anderen Geraets.
  lookLaden(szene, looks);
  hintergrundLaden(szene, l.kulisse);
  if (l.tag) tageslaufLaden(szene);
  if (hatMarkt(l.daten)) marktLaden(szene, levelName, l.daten);
  if (hatHafen(l.daten)) hafenLaden(szene, levelName, l.daten);
  if (hatMeer(l.daten)) meerLaden(szene, levelName, l.daten);
  if (hatBosseln(l.daten)) bosselnLaden(szene, levelName, l.daten);
  if (hatMoor(l.daten)) moorLaden(szene, levelName, l.daten);
  dorfLaden(szene, levelName, l.daten);
}

export class SzeneProbe extends Phaser.Scene {
  /** Woher die Leveldaten kommen: aus dem Levelmodul oder aus einem Bauplan (ADR 0094). Fuer Werkzeuge. */
  levelHerkunft: "modul" | "bauplan" = "modul";
  /** Das Level, das laeuft: gesetzt in init(), gleich ueber jeden Neustart. */
  levelName = "";
  private level!: Level;
  /** Fuer Mitschnitt und Archiv: fuer welche Leveldaten ein Weg galt. */
  levelSumme = "";
  /** Dieselben Kanaele, in der Form, die die frameworkfreie Logik erwartet. */
  private kanaele: Array<{ von: number; bis: number }> = [];
  /**
   * DIE WOELFE - allein einer, zu zweit zwei (ADR 0049). Was jeder fuer sich
   * hat (Lage, Sprung, Karten, ...), steht in seinem WolfZustand (woelfe.ts);
   * die Felder `wolf`, `lebt`, `taumel` ... unten leiten auf `w`, den Wolf, der
   * gerade dran ist. Ausserhalb eines Bildes ist das immer Spieler 1.
   */
  private w: WolfZustand = wolfZustand(0);
  private woelfe: WolfZustand[] = [this.w];
  /** Wie viele spielen: gesetzt mit `scene.start("probe", { spieler })`, gleich ueber jeden Neustart. */
  spielerZahl = 1;
  /** Zu zweit: die Kameras fuer Zoom und Anzeige (koop-kamera.ts); allein null. */
  private koopKamera: KoopKamera | null = null;
  /** Nur im Koop-Level: Raeuberleiter, Platten, Doppelpass (koop-stellen.ts, ADR 0053); sonst null. */
  private koopStellen: KoopStellen | null = null;
  /** Kiebitze am Weg in einem Level ohne Koop-Stellen (nur aus dem Levelmaker; die Koop-Stellen haben ihre eigenen). */
  private kiebitze: Kiebitz[] = [];
  private declare wolf: Phaser.Physics.Arcade.Sprite;
  private info!: AtlasInfo;
  /** Nur noch die Tasten, die den Lauf verlassen; was gespielt wird, kommt aus `spieler`. */
  private tasten!: Record<Laufende, Phaser.Input.Keyboard.Key[]>;
  /** Je Spieler eine Eingabequelle (spiel/eingabe-quellen.ts). Allein: ein Buendel aller Geraete. */
  private spieler: EingabeQuelle[] = [];
  /** Was die Touch-Knoepfe druecken - fuer Stufe 2 des Plans. */
  readonly touch = new TouchQuelle();
  private touchKnoepfe: TouchKnoepfe | null = null;
  /** Spielt das Spiel selbst, um Reibung zu finden. Siehe bot-anschluss.ts. */
  private bot?: BotFahrer;
  /** Eigene Uhr fuer den Schnelllauf, unabhaengig vom Bildtakt. */
  private botTakt = 0;
  private declare blick: 1 | -1;
  private declare seitBoden: number;      // Sekunden seit dem letzten Bodenkontakt
  private declare seitSprungtaste: number;
  /** Hielt dieser Wolf im letzten Rechenschritt Springen? Gesprungen wird nur beim neuen Druck (ADR 0082). */
  private declare sprungGehalten: boolean;
  private declare seitAbsprung: number | null;
  private declare seitAufsetzen: number | null;
  private declare warAmBoden: boolean;
  private anzeige!: Phaser.GameObjects.Text;
  /** Klappbruecken und Kaehne, in der Reihenfolge der Leveldaten. Auch keine. */
  private klappen: Array<{ bild: Phaser.GameObjects.Image; koerper: Phaser.GameObjects.Rectangle;
                           versatz: number;
                           /** Balken und Kette: Schmuck, aus dem Winkel der Klappe gerechnet. */
                           gestell: { waage: Phaser.GameObjects.Image; kette: Phaser.GameObjects.Image } }> = [];
  private kaehne: Array<{ bild: Phaser.GameObjects.Image; koerper: Phaser.GameObjects.Rectangle;
                          von: number; bis: number; versatz: number }> = [];
  /**
   * WAS SICH BEWEGT UND TRAGEN KANN, mit seinem Deck im eigenen Rahmen
   * (logik/mitfahren.ts). Ein Ball, der auf einem davon liegt, traegt in
   * seinen Daten den Namen ("traeger") und seinen Platz am Deck ("u") -
   * damit ist er im Spielstand, ohne dass die Szene ein Feld dafuer braucht.
   * `leisten` sind die Bilder der Leisten am Deck, mit ihrem Platz darauf.
   */
  private traeger: Array<{ name: string; bild: Phaser.GameObjects.Image;
                           koerper: Phaser.GameObjects.Rectangle; deck: Deck;
                           leisten: Array<{ bild: Phaser.GameObjects.Image; u: number; v: number }>
                         }> = [];
  /** Die drehenden Kreuze der Muehlen - Anzeige, aus der Uhr gerechnet. */
  /** Himmel und Landschaft dahinter: nur Zierde (hintergrund.ts). */
  private landschaft!: Hintergrund;
  /** Morgen bis Nacht, wo ein Tag vergeht (tageslauf.ts); auch das nur Zierde. */
  private tageslauf: Tageslauf | null = null;
  /** Autos, Wagen, Kugeln, Einkaufszettel (spiel/dorf.ts) - null, wo das Level nichts davon hat. */
  private dorf: Dorf | null = null;
  /** Riesenrad, Autoscooter, Wildwasserbahn, Waage, Dosen (spiel/markt.ts) - null, wo es nichts davon gibt. */
  private markt: Markt | null = null;
  /** Moewe, Netzbaeume, Kran, Schiff (spiel/hafen.ts) - null, wo es nichts davon gibt. */
  private hafen: Hafen | null = null;
  /** Tretboote, Jollen, Wind und Fahnen (spiel/meer.ts) - null, wo es nichts davon gibt. */
  private meer: Meer | null = null;
  /** Eis, Kugeln und Raureif (spiel/bosseln.ts) - null, wo es nichts davon gibt. */
  private bosseln: Bosseln | null = null;
  /** Sinkende Soden, Loren und Moorwasser (spiel/moor.ts) - null, wo es nichts davon gibt. */
  private moor: Moor | null = null;
  /** Zwischenbilder auf Bildschirmen ueber 60 Hz (spiel/fluessig.ts). */
  private fluessig!: Fluessig;
  /** Zeit aus Bildern ohne Rechenschritt, in ms. */
  private angespart = 0;
  /**
   * Spielt gerade ein Mitschnitt nach, mit den Bildlaengen eines Menschen? Dann rechnet die Szene
   * wie beim Menschen: Bilder ohne Physikschritt rechnen nicht, ihre Zeit bleibt liegen. Der Bot
   * mit festen Bildern rechnet dagegen jedes Bild (ADR 0041) - galt das auch hier, lief jede
   * Wiedergabe ab dem ersten kurzen Bild davon (gefunden mit git bisect, 24.12.2026).
   */
  private menschTakt = false;
  /**
   * NACH WELCHER REGELFASSUNG GERECHNET WIRD (logik/lauf.ts, ADR 0082). Immer die
   * aktuelle, ausser waehrend `laufAbspielen` einen Lauf einer aelteren Fassung
   * nachspielt - oder ein Werkzeug sie fuer eine Folge ausdruecklich verlangt.
   */
  private regelSprung: Regel = REGEL;
  /** Ebenso fuer die Blase (koerperNachziehen); getrennt nur, damit Werkzeuge beides einzeln stellen koennen. */
  private regelBlase: Regel = REGEL;
  private fluegelkreuze: Array<{ m: MuehlenEintrag; fluegel: Phaser.GameObjects.Image[] }> = [];
  /** Auf welcher Schraege der Wolf steht (logik/schraegen.ts), sonst null. */
  private declare schraege: string | null;
  /** Der kleine Boden, der ihm dort unter die Sohlen geschoben wird. Nur in Leveln mit Schraegen. */
  private declare schraegenTritt: Phaser.GameObjects.Rectangle | null;
  private uhr = 0;
  private declare lebt: boolean;
  private declare seitAus: number;
  private stuerze = 0;
  private ausText!: Phaser.GameObjects.Text;
  private beute!: Phaser.Physics.Arcade.Group;
  private pokale: Array<{ bild: Phaser.GameObjects.Image; art: Pokalart }> = [];
  private gefuellt = 0;
  /** Wie viele Baelle das Level ueberhaupt hat. */
  private baelleGesamt = 0;
  /** Wie viele davon WEGGETRETEN wurden - nicht verloren, nicht ertrunken. */
  private getreten = 0;
  /**
   * Ist Platin noch moeglich? Faellt auf false, sobald der erste Ball
   * verloren geht, und kommt in diesem Anlauf nicht zurueck.
   */
  private platinMoeglich = true;
  /** Hat in diesem Anlauf ein Bot gespielt? Dann zaehlt er nicht als Erfolg des Spielers. */
  private botDabei = false;
  /** Pokal, Medaillen, Platin-Funkeln und die Tafel "Gold!" oben links (spiel/pokal-anzeige.ts). Nur Anzeige. */
  private pokalSchau!: PokalAnzeige;
  /** Die Punkte fuer den Fanshop am Levelende, allein und zu zweit (ADR 0078). Nur Anzeige. */
  private punkteFlug!: PunkteFlug;
  /** Zu zweit am selben Geraet, wenn Spieler 2 ein Profil hat: sein "+N" (ADR 0083). */
  private punkteFlug2!: PunkteFlug;
  /** "Bonus holen?" am Ziel (ADR 0087), solange das Quiz noch nicht gespielt ist. */
  private bonusKnopf: BonusKnopf | null = null;
  /**
   * Zu zweit am selben Geraet: das Profil von Spieler 2, oder null (ohne Profil,
   * allein, online). Gelesen in init(), damit es sich im Lauf nicht aendert.
   */
  private profil2: Profil | null = null;
  /** Die Textur je Wolf, Spieler 1 zuerst (ADR 0086) - aus `looks()`, in create() gerechnet. */
  private texturen: string[] = [];
  /**
   * WAS DAS TOR VERLANGT, dreimal gesagt (ADR 0032): als Liste oben links die
   * ganze Zeit, als Hinweis in der Bildmitte am Anfang und vor dem Tor, und
   * auf dem Tuch ueber dem Tor. Alles nur Anzeige, aus `gefuellt` und
   * `getreten` gerechnet; die Regel steht in logik/fortschritt.ts.
   */
  private torListe: { zettel: Phaser.GameObjects.Text[]; baelle: Phaser.GameObjects.Text | null;
                     punkte: Phaser.GameObjects.Text } | null = null;
  private torTuch!: Phaser.GameObjects.Text;
  private hinweisText!: Phaser.GameObjects.Text;
  /** So weit darf die Kamera gerade links ueber den Levelrand hinaus (kameraRandStellen). Reine Anzeige. */
  private kameraLinks = 0;
  /** Bis zu dieser Uhrzeit steht der Auftrag nochmal da - Taste I. Reine Anzeige. */
  private auftragBis = 0;
  /**
   * DER AUFTRAG GEHT BEIM ERSTEN SCHRITT (Rueckmeldung 28.12.2026): Er stand mitten im Bild,
   * bis der Wolf ein paar Kacheln weit war, und kam nach jedem Neustart wieder. Jetzt steht er,
   * bis jemand zum ersten Mal laeuft, springt, hockt oder tritt; Taste I und der ?-Knopf holen
   * ihn bis zur naechsten Bewegung zurueck. Reine Anzeige - die Spielrechnung sieht nichts davon.
   */
  private auftragWeg = false;
  /** Was im letzten Bild gedrueckt war, je Spieler; null bis zum ersten Bild des Laufs. */
  private auftragTasten: Eingabe[] | null = null;
  /** Neustart (R, ↻) nach dem ersten Schritt: Im selben Level kommt der Auftrag nicht wieder gross. */
  private auftragNichtWieder = false;
  /** Spieluhr, seit der das Tor offen ist - nur fuer die Meldung. */
  private torOffenAb: number | null = null;
  private gegner!: Phaser.Physics.Arcade.Group;
  private tragend!: Phaser.Physics.Arcade.StaticGroup;
  private fuechse!: Phaser.Physics.Arcade.Group;
  /** Hoehe der Pokalzeichnung im Atlas. Liest nur noch der Spielstand: als Festwert, der zwei Baue unterscheidet. */
  pokalHoehe = 1;
  private torSchranke!: Phaser.GameObjects.Rectangle;
  private geschafft = false;
  private koerperH = 0;
  private koerperB = 0;
  private ankerX = 0;
  private ankerY = 0;
  private declare geduckt: boolean;
  private schranke!: Phaser.GameObjects.Image;
  private schrankeAuf = 0;
  private declare seitSchuss: number | null;
  private declare schonfrist: number;
  private declare taumel: number;
  private declare seitAutsch: number | null;
  private declare treffer_zahl: number;
  private declare karten: Phaser.GameObjects.Rectangle[];
  private fahnen: Array<{ bild: Phaser.GameObjects.Image; x: number }> = [];
  private letzteRettung = 0;
  /**
   * PROBIEREN AUS DEM LEVELMAKER (ADR 0094, Stufe 2): wo der Lauf beginnt und wohin es
   * danach zurueckgeht. Ein Probelauf zaehlt nicht - keine Punkte, kein Erfolg, kein
   * Fortschritt in der Saison, nichts fuer die Bestenliste. null: ein Level wie jedes.
   */
  private probieren: Probieren | null = null;
  /**
   * EIN LEVEL AUS DEM MARKT (ADR 0099): Es zaehlt nicht fuer die Saison, die Bestenliste oder das
   * Quiz. Beim ersten Schaffen gibt es Fanshop-Punkte, im eigenen Level nicht. null: kein Markt-Level.
   */
  private marktLevel: MarktSpiel | null = null;
  /** Probieren vom Start bis ins Ziel geschafft: der Lauf dazu, fuer den Markt (ADR 0099). */
  private durchgespielt: Lauf | null = null;
  private masz = 0.5;
  /** Die EINE Zufallsquelle des Spiels. Siehe logik/zufall.ts. */
  private zufall: Zufall = zufallAus(1);
  private startwert = 1;
  /** Treffer durch Gegner zaehlen - fuer Durchlaeufe an, fuer Stellenmessungen aus. */
  private verwundbar = true;
  /** Was in diesem Lauf passiert ist, mit Grund. Siehe logik/ereignisse.ts. */
  private buch = new Ereignisbuch();
  private steckWache = new Steckwaechter();
  /** Taste M im Entwicklungsbau. Lebt ueber den Neustart hinweg. Siehe mitschnitt.ts. */
  private mitschnitt?: Mitschnitt;
  /** Schreibt jeden Lauf fuer die Bestenliste mit (ADR 0060) - nur, wenn der Bau sie hat. Siehe laufbuch.ts. */
  private laufbuch?: Laufbuch;
  /** Wie viele Messlaeufe gerade laufen. Dann zaehlt kein Lauf fuer die Bestenliste. */
  private messend = 0;
  /**
   * Online zu zweit (ADR 0058): Anzeige und Eingabe dieses Geraets, solange ein
   * Lauf online laeuft; sonst null. Gesetzt in init(), angelegt in create().
   */
  private fern: FernAnzeige | null = null;
  /** Karten, verlorene Punkte, der Weg zurueck an die Fahne - reine Anzeige (spiel/schiri.ts, ADR 0069). */
  private schiri!: Schiri;
  /** War Start am Gamepad im letzten Bild gedrueckt? Er oeffnet die Pause beim Druecken, nicht beim Halten. */
  private padStartVorher = true;

  constructor(level: string = LEVEL_LISTE[0]!.name, spieler = 1) {
    super("probe");
    this.levelSetzen(level);
    this.spielerZahl = startbar(this.level, spieler) ? spieler : 2;
  }

  /**
   * `scene.start("probe", { level })` waehlt; ein `restart()` ohne Angabe bleibt im Level.
   * Wer ein Level nennt und keine Spielerzahl, spielt allein.
   */
  init(daten?: { level?: string; spieler?: number; fern?: boolean; probieren?: Probieren; markt?: MarktSpiel }): void {
    // Ein restart() ohne Angabe bekommt dieselben Daten wieder (Phaser): "Nochmal" probiert an derselben Stelle.
    this.probieren = daten?.probieren ?? null;
    this.marktLevel = daten?.markt ?? null;
    this.durchgespielt = null;
    // Online nur mit laufender Sitzung (spiel/fern-spiel.ts) - nie aus einer Adresszeile.
    this.fern = daten?.fern === true && fernLaeuft() ? new FernAnzeige() : null;
    // Auch bei gleichem Namen neu, wenn inzwischen ein Bauplan an der Stelle des Levels steht (ADR 0094).
    if (daten?.level && (daten.level !== this.levelName || levelEintrag(daten.level)?.daten !== this.level)) this.levelSetzen(daten.level);
    if (daten?.spieler) this.spielerZahl = Math.max(1, Math.min(2, Math.floor(daten.spieler)));
    else if (daten?.level) this.spielerZahl = 1;
    // Ein Koop-Level startet nur zu zweit (ADR 0053) - wer es direkt aufruft, spielt es zu zweit.
    if (!startbar(this.level, this.spielerZahl)) this.spielerZahl = 2;
    this.profil2 = !this.fern && this.spielerZahl > 1 ? mitspieler() : null;
  }

  private levelSetzen(name: string): void {
    const l = levelEintrag(name);
    if (!l) throw new Error(`Level "${name}" steht nicht in level-liste.ts`);
    this.levelName = l.name;
    this.level = l.daten;
    this.levelHerkunft = ausBauplan(l.name) ? "bauplan" : "modul";
    this.levelSumme = levelPruefsumme(l.daten as unknown as Record<string, unknown>);
    this.kanaele = l.daten.KANAL.map(([von, bis]) => ({ von, bis }));
  }

  /**
   * Vor `scene.restart()` aufrufen. Legt den Zufall fest und laesst die
   * Browserschleife schon ab create() schlafen.
   */
  messungAnkuendigen(startwert = 1): string {
    ANGEKUENDIGT = { startwert: startwert >>> 0 };
    // Schlaeft die Schleife noch von einem abgebrochenen Lauf, wuerde der
    // Neustart nie bearbeitet. Geweckt wird VOR dem Neustart - das Bild,
    // das `wake()` dabei rechnet, gehoert noch zur alten Szene.
    this.schleifeWecken();
    return `Messung angekuendigt, Startwert ${startwert >>> 0}`;
  }

  /**
   * EINE PRUEFSUMME UEBER DIE GANZE WELT.
   *
   * Nicht nur der Wolf: Fuechse, Keiler, deren Baelle, die eigenen Baelle,
   * Kahn, Klappe, Uhr, Zaehler, Zufall - und die Daten, in denen die Gegner
   * ihre Entscheidungen merken. Weicht ein Lauf vom anderen ab, zeigt das
   * die erste abweichende Summe, und zwar auch dann, wenn der Wolf zufaellig
   * am selben Ort ankommt.
   *
   * Gerechnet wird mit den vollen Gleitkommazahlen, nicht gerundet: Ein
   * Unterschied in der zwoelften Stelle ist ein echter Unterschied.
   */
  zustandsPruefsumme(): string {
    const teile = this.zustandsTeile();
    // FNV-1a, 32 Bit - fuer einen Vergleich, nicht fuer Sicherheit.
    let h = 0x811c9dc5;
    const t = teile.join("|");
    for (let i = 0; i < t.length; i++) {
      h ^= t.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, "0");
  }

  /** Die Einzelteile der Pruefsumme - um zu sehen, WAS abweicht. */
  zustandsTeile(): string[] {
    const teile: string[] = [];
    const koerper = (o: Phaser.GameObjects.GameObject) => {
      const b = o.body as Phaser.Physics.Arcade.Body | null;
      return b ? `${b.x},${b.y},${b.velocity.x},${b.velocity.y}` : "-";
    };
    const daten = (o: Phaser.GameObjects.GameObject) => {
      const l = (o.data?.list ?? {}) as Record<string, unknown>;
      return Object.keys(l).sort()
        .filter((k) => ["number", "boolean", "string"].includes(typeof l[k]))
        .map((k) => `${k}=${String(l[k])}`).join(";");
    };
    const gruppe = (name: string, g: Phaser.Physics.Arcade.Group) => {
      for (const o of g.getChildren())
        teile.push(`${name}:${o.active ? 1 : 0}:${koerper(o)}:${daten(o)}`);
    };
    teile.push(`wolf:${koerper(this.wolf)}:${this.lebt}:${this.geduckt}`);
    // Zu zweit auch die Blase von Spieler 1 - nur, solange er in einer ist: Sonst blieben
    // die Summen aller Laeufe zu zweit, in denen er nie in einer ist, wie sie waren.
    if (this.woelfe.length > 1 && this.w.blase) teile.push(`blase:${this.w.blase.seit}`);
    // Zu zweit kommen die weiteren Woelfe dazu; allein bleibt die Summe, wie sie war.
    for (const z of this.woelfe.slice(1))
      teile.push(`wolf${z.nr}:${koerper(z.wolf)}:${z.lebt}:${z.geduckt}:${z.treffer_zahl}:${z.schonfrist}:${z.taumel}:${z.blase?.seit ?? "-"}`);
    gruppe("feind", this.fuechse);
    gruppe("feindball", this.gegner);
    gruppe("ball", this.beute);
    for (const t of this.kaehne) teile.push(`kahn:${t.bild.x}`);
    if (this.dorf) teile.push(`dorf:${JSON.stringify(this.dorf.stand)}`);
    if (this.markt) teile.push(`markt:${JSON.stringify(this.markt.stand)}`);
    if (this.hafen) teile.push(`hafen:${JSON.stringify(this.hafen.stand)}`);
    if (this.meer) teile.push(`meer:${JSON.stringify(this.meer.stand)}`);
    if (this.bosseln) teile.push(`bosseln:${JSON.stringify(this.bosseln.stand)}`);
    if (this.moor) teile.push(`moor:${JSON.stringify(this.moor.stand)}`);
    if (this.koopStellen) teile.push(`koop:${JSON.stringify(this.koopStellen.stand)}`,
      ...this.koopStellen.baelle.map((b, i) => `passball${i}:${koerper(b.bild)}`));
    for (const t of this.klappen) teile.push(`klappe:${t.bild.angle}`);
    teile.push(`uhr:${this.uhr}`, `stuerze:${this.stuerze}`, `treffer:${this.treffer_zahl}`,
      `gefuellt:${this.gefuellt}`, `getreten:${this.getreten}`,
      `schonfrist:${this.schonfrist}`, `taumel:${this.taumel}`,
      `zufall:${this.zufall.zustand()}`);
    return teile;
  }

  /**
   * SPIELSTAND - an eine Stelle zurueckkehren, ohne den Weg dorthin
   * nachzuspielen. Was dazugehoert und warum, steht in spielstand.ts;
   * dass ein geladener Lauf derselbe Lauf ist, prueft
   * werkzeug/stand-treue.mjs. Reines JSON, damit er ueber CDP hinaus und
   * wieder hinein kann.
   */
  standSichern(): Spielstand {
    return spielstandSichern(this as unknown as SzeneIntern);
  }

  standLaden(s: Spielstand): void {
    spielstandLaden(this as unknown as SzeneIntern, s);
  }

  /** Alle wie viele Bilder botLauf eine Pruefsumme mitschreibt; 0 = nie. */
  private pruefTakt = 0;
  pruefsummenAlle(bilder: number): string {
    this.pruefTakt = Math.max(0, Math.floor(bilder));
    return `Pruefsumme alle ${this.pruefTakt} Bilder`;
  }

  /**
   * DAS EREIGNISBUCH - was passiert ist und warum (probe/archiv-schema.md, 2).
   *
   * `bild` zaehlt ab dem letzten Leeren: im Botlauf ab seinem ersten
   * Schritt, im freien Spiel ab create().
   */
  ereignisbuch(): Ereignis[] { return this.buch.liste(); }

  ereignisbuchLeeren(): string {
    this.buch.leeren();
    // Ein neuer Lauf faengt ohne Vorgeschichte an - auch ohne halb
    // abgelaufene Haltezeit aus dem alten.
    this.steckWache.zuruecksetzen();
    return "Ereignisbuch leer";
  }

  private bildZaehlen(): void { this.buch.takt(); }

  /** Die Animation `name` fuer den Wolf, der gerade dran ist - in seinem Look. */
  private anim(name: string): string { return animName(this.w.aussehen.textur, name); }

  /** Ins Buch, am Ort des Wolfs - dort, wo der Lerner seine Zelle hat. */
  private melden(was: Was): void { this.buch.eintragen(was, this.wolf.x, this.wolf.y); }

  /**
   * Die anonymen Zaehler (ADR 0103, spiel/statistik-ablage.ts): nur Level des Spiels (kein Bauplan,
   * kein Probieren, kein Markt), kein Bot. Ob "Online" an ist, prueft die Ablage.
   */
  private zaehlen(was: Zaehlung): void {
    if (this.probieren || this.marktLevel || this.levelHerkunft !== "modul" || this.bot?.aktiv || this.botDabei) return;
    const zusammen = this.spielerZahl > 1 || this.fern !== null;
    if (!(LEVEL_LISTE.some((l) => l.name === this.levelName) || (zusammen && KOOP_LEVEL.some((l) => l.name === this.levelName)))) return;
    statistikZaehlen({ level: this.levelName, teil: zusammen ? "zusammen" : "allein", summe: this.levelSumme }, was);
  }

  preload(): void {
    ladeanzeigeAnhaengen(this, "level");
    // Fuer einen Fehlerbericht (ADR 0088): welches Level und wie gespielt wird, sonst nichts vom Lauf.
    spielMerken(this.levelName, this.fern ? "online" : this.spielerZahl > 1 ? "zuzweit" : "allein");
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => spielMerken(null, null));
    levelLaden(this, this.levelName, this.looks());
  }

  /**
   * WAS JEDER WOLF TRAEGT (ADR 0086), Spieler 1 zuerst. Allein: der Look des
   * aktiven Profils. Am selben Geraet traegt Spieler 2 den Look seines Profils;
   * spielt er ohne Profil, laeuft er wie ausgeliefert, und nur Schild und Farbe
   * (schwarz, "Spieler 2") unterscheiden ihn. Online kommt der Look des anderen
   * als Kennungen ueber die Leitung (spiel/fern-spiel.ts). Nur Anzeige: Die
   * Texturen haben dieselben Bildnamen und -groessen, Koerper und Rechnung
   * bleiben, wie sie sind.
   */
  private looks(): Look[] {
    if (this.fern) return fernSitzung()?.looks() ?? [{}, {}];
    if (this.spielerZahl < 2) return [meinLook()];
    return [meinLook(), this.profil2 ? lookVon(this.profil2.id) : {}];
  }

  create(): void {
    /**
     * ZURUECK AUF NULL.
     *
     * Phaser verwendet beim Neustart DIESELBE Szeneninstanz wieder -
     * create() laeuft noch einmal, die Feldinitialisierungen oben aber
     * nicht. Ohne diesen Block faengt ein Neustart mit dem Punktestand,
     * den Karten und dem "geschafft" des letzten Laufs an.
     *
     * Die Woelfe fangen neu an: Spieler 1 hier, Spieler 2 am Ende von create().
     */
    // Das naechste Level schon in den Zwischenspeicher, waehrend dieses laeuft (ADR 0056).
    const danach = naechstesLevel(this.levelName);
    if (danach) vorholen(this.game, (s) => levelLaden(s, danach.name));

    this.woelfe = [wolfZustand(0)];
    this.w = this.woelfe[0]!;
    this.koopKamera = null;
    this.koopStellen = null;
    this.seitBoden = 99; this.seitSprungtaste = 99; this.warAmBoden = true;
    // Am Anfang gilt die Taste als gehalten: Wer vom Menue her noch drueckt, springt nicht gleich los.
    this.sprungGehalten = true;
    this.seitAbsprung = null; this.seitAufsetzen = null; this.seitSchuss = null;
    this.seitAutsch = null; this.blick = 1;
    this.uhr = 0; this.lebt = true; this.seitAus = 0; this.stuerze = 0;
    this.gefuellt = 0; this.geschafft = false; this.geduckt = false;
    this.baelleGesamt = this.level.BAELLE.length; this.getreten = 0;
    this.platinMoeglich = true; this.botDabei = false;
    this.schrankeAuf = 0; this.schonfrist = 0; this.taumel = 0;
    this.torOffenAb = null;
    this.treffer_zahl = 0; this.letzteRettung = 0;
    this.schraege = null; this.schraegenTritt = null; this.fluegelkreuze = [];
    this.pokale = []; this.karten = []; this.fahnen = [];
    this.ereignisbuchLeeren();
    this.zaehlen({ art: "start" });
    /*
     * Das Bild wird VOR der Physik gezaehlt, nicht in update(): Treffer und
     * dritte Karte fallen in den Ueberlappungen, und die laufen vor
     * update(). Abgemeldet wird vorher, weil ein Neustart create() erneut
     * ausfuehrt, die Szenenereignisse aber behaelt - sonst zaehlte jedes
     * Bild doppelt.
     */
    this.events.off(Phaser.Scenes.Events.PRE_UPDATE, this.bildZaehlen, this);
    this.events.on(Phaser.Scenes.Events.PRE_UPDATE, this.bildZaehlen, this);
    const messung = ANGEKUENDIGT;
    ANGEKUENDIGT = null;
    // `__naechsterStartwert`: nur im Entwicklungsbau, fuer werkzeug/bestenliste-spiel-pruefen.mjs -
    // ein "menschlicher" Lauf mit dem Startwert eines gelernten Weges, ohne dass er als Messung gilt.
    const vorgabe = import.meta.env.DEV ? (globalThis as { __naechsterStartwert?: number }).__naechsterStartwert : undefined;
    this.startwert = messung ? messung.startwert : vorgabe ?? freierStartwert();
    this.zufall = zufallAus(this.startwert);

    this.info = this.cache.json.get("wolf-info") as AtlasInfo;

    // --- Animationen aus den Daten, nicht von Hand. Aendert sich eine
    //     Animation im Rig, reicht `npm run atlas`.
    // Die Animationen gehoeren dem Spiel, nicht der Szene: Beim naechsten Levelstart sind sie schon da,
    // und ein zweites create meldete je Animation "AnimationManager key already exists" (Testrunde 01.01.2027).
    for (const [name, a] of Object.entries(this.info.animationen)) {
      if (this.anims.exists(name)) continue;
      this.anims.create({
        key: name,
        frames: a.bilder.map(b => ({ key: "wolf", frame: b })),
        frameRate: a.bildrate,
        repeat: a.schleife ? -1 : 0,
      });
    }
    // Der Look aus dem Fanshop: eine eigene Textur mit denselben Bildern je Wolf.
    // Ohne Look bleibt es der Atlas "wolf" (ADR 0048); gleiche Looks teilen sich
    // eine Textur. Spieler 2 bekommt seine, sobald es ihn gibt (unten bei den Karten).
    this.texturen = this.looks().map((l) => lookTextur(this, l));
    for (const t of new Set(this.texturen)) animationenAnlegen(this, t, this.info);
    lookTexturenAufraeumen(this, this.texturen);
    this.w.aussehen = { ...this.w.aussehen, textur: this.texturen[0] ?? "wolf" };

    const breite = W.k(this.level.LEVEL_BREITE), hoehe = W.k(this.level.BODEN_ZEILE + 2);
    // Ein Level kann nach oben weiterreichen (OBEN). Die Kamera folgt erst,
    // wenn der Wolf in die obere Bildhaelfte kommt - unten bleibt alles gleich.
    const oben = W.k(this.level.OBEN ?? 0);
    this.physics.world.setBounds(0, -oben, breite, hoehe + oben);
    this.cameras.main.setBounds(0, -oben, breite, hoehe + oben);
    this.cameras.main.setBackgroundColor("#8fc5e8");
    this.landschaft = new Hintergrund(this, levelEintrag(this.levelName)!.kulisse, breite);
    this.tageslauf = levelEintrag(this.levelName)!.tag ? new Tageslauf(this) : null;

    const k = this.cache.json.get("kulisse-info") as KulisseInfo;
    const masz = 1 / k.zoom;
    this.masz = masz;
    /**
     * SCHWERKRAFT GILT FUER ALLE, nicht nur fuer den Wolf.
     *
     * Hier war sie null, und jeder Koerper trug sie selbst - der Wolf tat
     * das von Hand, alle anderen gar nicht. Ein weggetretener Ball stieg
     * darum ewig weiter, ein Gegnerball flog kerzengerade durch die Luft,
     * auch ueber dem Wasser. Gemessen: vy blieb konstant bei -553 bzw. 0.
     *
     * Die Zeile im Wolf rechnet die Weltschwerkraft bereits heraus
     * (`g - world.gravity.y`), die Sprunghoehe bleibt also auf den Punkt.
     * Alle Plattformen sind statisch und faellt nichts davon.
     */
    this.physics.world.gravity.y = W.SCHWERKRAFT;

    const tragend = this.physics.add.staticGroup();
    this.tragend = tragend;

    /** Ein unsichtbarer Koerper. Die Grafik traegt nicht, der Kasten traegt. */
    const koerper = (x: number, y: number, b: number, h: number) => {
      const r = this.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    };

    /**
     * --- WASSER ZUERST, es liegt hinter allem.
     *
     * Zwei Dinge, die vorher falsch waren und beide erst in der
     * Nahaufnahme auffielen:
     *
     * ERSTENS lag die Wasserkante genau auf der Lauflinie. Das Wasser
     * stand damit NEBEN dem Land, nicht darunter: Die Torfkante hatte
     * keine sichtbare Boeschung. Jetzt liegt der Spiegel ein Drittel
     * Kachel tiefer, und man sieht die Kante als Kante.
     *
     * ZWEITENS endete das Wasser genau an der Kanalgrenze - und das
     * Gelaendebild endet einen Punkt davor, mit seinem weissen
     * Stickerrand. Dazwischen schien der HIMMEL durch, ein heller Spalt
     * zwischen Ufer und Wasser. Darum reicht das hintere Wasser jetzt
     * UNTER das Land hinein.
     */
    const unten = W.k(16);
    const wasserY = W.k(this.level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE;
    const [wasser, wasserOben] = levelEintrag(this.levelName)!.kulisse === "timmel" ? [MEERWASSER, MEERWASSER_OBEN] : [WASSER, WASSER_OBEN];
    const UNTERGRIFF = 10;
    for (const [von, bis] of this.level.KANAL) {
      this.add.rectangle(W.k(von) - UNTERGRIFF, wasserY,
        W.k(bis - von) + UNTERGRIFF * 2, unten - wasserY, wasser).setOrigin(0, 0);
      this.add.rectangle(W.k(von) - UNTERGRIFF, wasserY,
        W.k(bis - von) + UNTERGRIFF * 2, 5, wasserOben).setOrigin(0, 0);
    }

    // --- Gelaende. Jeder Lauf: linker Abschluss, Mittelstuecke, rechter
    //     Abschluss - und darunter bis zum Bildrand die tiefe Torffarbe,
    //     damit unter einer hohen Kante kein Himmel durchscheint.
    //
    //     Das BILD sitzt um die Narbe hoeher als die Oberflaeche: Es hoert
    //     oben bei der hoechsten Grasspitze auf, nicht beim Boden.
    // Nur noch fuer Narbe und Hoehe gebraucht - die BREITEN kommen jetzt
    // von den gezeichneten Bildern selbst, siehe unten.
    const ml = k.teile["moor-links"]!;
    /**
     * VON OBEN NACH UNTEN ZEICHNEN, nicht in Levelreihenfolge.
     *
     * Eine Hochkante und die Erde darunter muessen VOR dem Boden
     * gezeichnet werden, vor dem sie steht - sonst endet die Erde mit
     * einer weissen Haarlinie ueber dem Gras davor, statt dahinter zu
     * verschwinden. Hoch zuerst heisst hinten zuerst.
     */
    const nachHoehe = [...this.level.GELAENDE].sort((a, b) => a[2] - b[2]);
    for (const [von, bis, zeile] of nachHoehe) {
      const x0 = W.k(von), x1 = W.k(bis), y = W.k(zeile);
      const bildY = y - ml.oberkante;
      /**
       * Die Torffarbe fuellt nur bis zum NAECHSTEN Boden darunter.
       *
       * Vorher lief sie bei jedem Lauf bis zum Bildrand. Unter einer
       * Hochkante, die auf einem Boden steht, malte sie damit einen
       * schwarzen Block ueber dessen Gras - und ueber alles, was dort
       * lag. Die Fuchsgasse sah aus, als klaffe ein Loch im Level.
       *
       * Gemeint war nur: Unter einer hohen Kante soll kein Himmel
       * durchscheinen. Dafuer genuegt es, bis zur Grasspitze des Laufs
       * darunter zu fuellen - zwei Punkte darueber hinaus gegen die
       * Haarlinie.
       */
      const drunter = this.level.GELAENDE
        .filter(([v, b2, z]) => z > zeile && b2 > von && v < bis)
        .map(([, , z]) => W.k(z) - ml.oberkante);
      // Grosszuegig IN den Boden darunter hinein: Weil hoch zuerst
      // gezeichnet wird, deckt dessen Gras das Ende zu. Vorher waren es
      // zwei Punkte, und genau dort blieb die Haarlinie stehen.
      const bisY = drunter.length ? Math.min(...drunter) + W.k(0.9) : unten;
      // Wie eine durchgehende Flaeche gebaut wird, steht in
      // kulisse-bauen.ts - mitsamt der Begruendung. KAPPE sagt nur, wie
      // viel von der Schnittflaeche jedes Abschlusses sichtbar bleibt.
      // Wo Pflaster liegt (kunst/dorf-kulisse.mjs), waechst kein Gras: Seine
      // Halme staechen sonst durch die Steine. Dort ist gleich Erde.
      // Pflaster gibt es nur gemalt, also nur in eingebauten Leveln (spiel/bauplan-zier.ts).
      const grasAb = !levelGemalt(this.levelName) ? x0 : Math.max(x0, Math.min(x1, hatMarkt(this.level)
        ? (von >= MARKT_PFLASTER[0] && bis <= MARKT_PFLASTER[1] ? x1 : x0) : W.k(pflasterBis(this.level))));
      if (grasAb < x1)
        flaecheKacheln(this, "kulisse",
          { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
          grasAb, x1, bildY, masz);
      /**
       * Die Erde darunter kommt NACH dem Gelaende, nicht davor.
       *
       * Vorher lag ein einfarbiges Rechteck unter dem Bild, und das Bild
       * darueber brachte seinen weissen Stickerrand mit: Im Spiel sah
       * eine Hochkante aus wie eine Grasscholle, die auf einem schwarzen
       * Kasten liegt - "einfach uebereinander gelegt". Jetzt faengt die
       * Erde ein paar Punkte HOEHER an und deckt den unteren Rand zu,
       * und sie ist aus dem Erdreich des Gelaendes gekachelt statt
       * einfarbig. Damit geht die Kante in die Erde ueber, statt auf ihr
       * zu liegen.
       */
      const erdeOben = bildY + ml.hoehe - UNTERKANTE_DECKEN;
      for (const [x0e, x1e, oben] of [[x0, grasAb, y + 12], [grasAb, x1, erdeOben]] as const) {
        const erdeHoch = bisY - oben;
        if (erdeHoch <= 0 || x1e <= x0e) continue;
        // Etwas schmaler als der Lauf: Die Schnittflaechen links und
        // rechts laufen nach unten leicht nach innen, und ihr Rand soll
        // sichtbar bleiben.
        const einzug = 4;
        const erde = this.add.tileSprite(x0e + einzug, oben,
          x1e - x0e - einzug * 2, erdeHoch,
          erdKachel(this, "kulisse", "moor-mitte")).setOrigin(0, 0);
        erde.tileScaleX = masz;
        erde.tileScaleY = masz;
      }
      koerper(x0, y, x1 - x0, unten - y);
    }

    /**
     * WAS STEHT, STEHT AUF ETWAS (ADR 0030).
     *
     * Keine Zeile in den Leveldaten sagt mehr, wie hoch ein Teil steht.
     * levelPlatzieren() rechnet es aus Gelaende, Wasser und den Bildmassen
     * - dieselbe Rechnung, mit der werkzeug/auflage-vorab.mjs prueft. Auch
     * dass ein Pfahl im Kanal tiefer sitzt als einer an Land, steht dort
     * (AUFLAGE in regeln-kulisse.mjs) und nicht mehr hier als Sonderregel.
     */
    const platz = levelPlatzieren(this.level, k.teile);
    const teileVon = (tabelle: Platz["tabelle"]) => platz.teile.filter((p) => p.tabelle === tabelle);
    /** Wo die Regel keine Hoehe findet, steht das Teil sichtbar falsch auf der Bodenzeile. */
    const unterkante = (p: Platz) => p.y ?? W.k(this.level.BODEN_ZEILE);
    const bild = (p: Platz, tiefe = 0) => this.add.image(W.k(p.xLinks), unterkante(p), "kulisse", p.name)
      .setOrigin(0, 1).setScale(masz)
      .setDepth(p.ergebnis.steckt?.in === "land" ? TIEFE_IM_BODEN : tiefe);
    this.auflageMelden(platz, k.teile);

    this.hofUndMuehleBauen(tragend);
    this.dorf = !hatDorf(this.level) ? null : new Dorf(this, this.levelName, this.level, k.teile, masz,
      (von, bis, zeile) => this.einwegBauen(tragend, von, bis, zeile),
      teileVon("ZETTEL").map((p) => ({ art: p.name, x: W.k(p.xLinks), y: unterkante(p) })));
    this.markt = !hatMarkt(this.level) ? null : new Markt(this, this.levelName, this.level, k.teile, masz,
      (von, bis, zeile) => this.einwegBauen(tragend, von, bis, zeile), koerper);
    this.hafen = !hatHafen(this.level) ? null : new Hafen(this, this.levelName, this.level, k.teile, masz,
      (von, bis, zeile) => this.einwegBauen(tragend, von, bis, zeile), koerper);
    this.meer = !hatMeer(this.level) ? null : new Meer(this, this.levelName, this.level, k.teile, masz,
      (von, bis, zeile) => this.einwegBauen(tragend, von, bis, zeile), koerper);
    // Nach dem Gelaende: Der Raureif legt sich auf das, was schon gekachelt ist.
    this.bosseln = !hatBosseln(this.level) ? null : new Bosseln(this, this.levelName, this.level, masz,
      () => this.dorf?.stand.autos ?? []);
    this.moor = !hatMoor(this.level) ? null : new Moor(this, this.levelName, this.level, k.teile, masz,
      (von, bis, zeile) => this.einwegBauen(tragend, von, bis, zeile));

    // --- Was traegt. Der Koerper umfasst nur die TRAGENDE Flaeche zwischen
    //     Narbe und Pfostenansatz - sonst stiesse der Wolf seitlich an einen
    //     Pfahl wie an eine Wand oder staende auf einem Grashalm.
    for (const p of teileVon("DINGE")) {
      const t = k.teile[p.name];
      if (!t) continue;
      bild(p);
      // Nur was TRAEGT bekommt einen Koerper. Ein Hindernis traegt nicht
      // (siehe ROLLE): Sonst stuende der Wolf auf der vollen Bildbreite, auch
      // dort, wo das Bild eine Oeffnung hat.
      if (t.rolle === "plattform" || t.rolle === "boden")
        koerper(W.k(p.xLinks), unterkante(p) - t.hoehe + t.oberkante, t.breite, t.tragend - t.oberkante);
      if (p.name === KASSE)
        this.dorf?.baender.push({ x: W.k(p.xLinks), y: unterkante(p) - t.hoehe + t.oberkante, width: t.breite });
    }

    // --- Die Klappe der Bruecke. Der Drehpunkt sitzt oben an der Fahrbahn,
    //     nicht an der unteren Bildecke: Ein Klapptor haengt an der Fahrbahn,
    //     nicht 55 px darunter am Beschlag. Genauer: an der Unterkante des
    //     Gelaenders (drehpunkt, regeln-kulisse.mjs GELAENDER) - dort ist der
    //     Schwenk abgenommen. Der KOERPER beginnt 11 px tiefer auf den
    //     Bohlen (oberkante, gemessen): Dort laeuft der Wolf, nicht auf dem
    //     weissen Band unter dem Holm. Die Bildoberkante steht bei der Zeile.
    const kl = k.teile["bruecken-klappe"]!;
    const drehpunkt = kl.drehpunkt ?? kl.oberkante;
    this.klappen = this.level.KLAPPEN.map((e) => {
      const bild = this.add.image(W.k(e.x), W.k(e.zeile) + drehpunkt, "kulisse", "bruecken-klappe")
        .setOrigin(0, drehpunkt / kl.hoehe).setScale(masz);
      const koerper = this.add.rectangle(W.k(e.x), W.k(e.zeile) + kl.oberkante,
        kl.breite, kl.tragend - kl.oberkante).setOrigin(0, 0).setVisible(false);
      tragend.add(koerper);
      (koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      return { bild, koerper, versatz: e.versatz ?? 0, gestell: this.brueckeBauen(tragend, bild, kl.breite) };
    });
    for (const t of this.klappen) this.waageStellen(t);

    // --- Der Kahn. Sein Koerper wird jeden Takt mitgezogen; wer darauf
    //     steht, wird mitgenommen (siehe update).
    const kh = k.teile["kahn-beladen"]!;
    this.kaehne = this.level.KAEHNE.map((e) => {
      const fuss = W.k(e.zeile) + W.WASSER_UNTER_KANTE;
      const bild = this.add.image(W.k(e.von), fuss, "kulisse", "kahn-beladen")
        .setOrigin(0, 1).setScale(masz);
      const koerper = this.add.rectangle(W.k(e.von), fuss - kh.hoehe + kh.oberkante,
        kh.breite, kh.tragend - kh.oberkante).setOrigin(0, 0).setVisible(false);
      tragend.add(koerper);
      (koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      return { bild, koerper, von: W.k(e.von), bis: W.k(e.bis), versatz: e.versatz ?? 0 };
    });

    // --- Das Stadiontor. Die Schranke ist ein echter Koerper, solange
    //     Bronze oder Baelle fehlen: Das Tor haelt, es taeuscht nicht.
    const st = k.teile["stadiontor"]!;
    // Das Tor selbst aendert sich nie - es braucht kein Feld. Was sich
    // aendert, ist die Schranke davor.
    // Das Tor steht nach der Regel (STADION ist Durchgang 1); Schranke und
    // Torkoerper haengen an seiner Unterkante.
    const torY = platz.torY;
    this.add.image(W.k(this.level.STADION.x), torY, "kulisse", "stadiontor")
      .setOrigin(0, 1).setScale(masz);
    /**
     * DIE SCHRANKE GEHT AUF, sie wird nicht hell.
     *
     * Vorher steckte sie im Bild des Tores fest: Beim Oeffnen wurde das
     * ganze Tor nur etwas heller, und der Wolf jubelte vor einer
     * geschlossenen Schranke. Jetzt ist es ein eigenes Teil, das sich um
     * sein linkes Ende dreht - dort sitzt im Bild der runde Beschlag.
     */
    const ks = k.teile["schranke"]!;
    this.schranke = this.add.image(
      W.k(this.level.STADION.x) + st.breite * 0.21, torY - W.k(1.9),
      "kulisse", "schranke")
      .setOrigin(0.04, 0.5).setScale(masz).setDepth(TIEFE_WOLF + 1);
    this.torSchranke = this.add.rectangle(
      this.schranke.x + ks.breite * 0.45, torY - st.hoehe,
      10, st.hoehe).setOrigin(0, 0).setVisible(false);
    this.physics.add.existing(this.torSchranke, true);
    // Das Tuch ueber dem Durchgang war leer - jetzt sagt es, was noch fehlt.
    this.torTuch = this.add.text(
      W.k(this.level.STADION.x) + st.breite * 0.5, torY - st.hoehe * 0.835, "", {
        fontFamily: "system-ui, sans-serif", fontSize: "21px", fontStyle: "bold",
        color: "#18181b", align: "center", lineSpacing: -3,
      }).setOrigin(0.5);

    // --- BEUTE. Ein Ball ist ein HINDERNIS, kein Bonbon: Er hat einen
    //     Koerper, er ist unverrueckbar, und er haelt den Wolf auf.
    //     Mitnehmen kann man ihn nur, indem man ihn wegtritt.
    this.beute = this.physics.add.group({ allowGravity: false, immovable: true });
    // x in den Daten ist die linke Bildkante, wie bei allem anderen; der
    // Ball selbst wird um seine Mitte gesetzt, weil sein Koerper ein Kreis
    // ist und weggetreten um diese Mitte rollt.
    const kbf = this.textures.getFrame("kulisse", "ball");
    const ballB = kbf.width * masz, ballH = kbf.height * masz;
    for (const p of teileVon("BAELLE")) {
      const b = this.beute.create(W.k(p.xLinks) + ballB / 2, unterkante(p) - ballH / 2,
        "kulisse", "ball") as Phaser.Physics.Arcade.Image;
      // Die Nummer ist die Zeile in BAELLE. Nur damit kann die Probe
      // sagen, WELCHER Ball das Platin gekostet hat - "einer fehlt" ist
      // kein Befund, "Ball 17 bei Kachel 105 ist nicht zu holen" schon.
      b.setData("nr", p.nr).setData("heimKachel", p.x);
      b.setScale(masz).setDepth(TIEFE_WOLF - 1);
      (b.body as Phaser.Physics.Arcade.Body)
        .setCircle(b.width / 2).setImmovable(true).setAllowGravity(false);
    }
    // Pokale sind `frei` (entschieden 18.12.2026) - ihre Hoehe ist getippt.
    for (const p of teileVon("POKALE"))
      this.pokale.push({ art: p.name.replace("pokal-", "") as Pokalart, bild: bild(p) });

    // --- ECKFAHNEN. Jeder Rettungspunkt steht da, wo man ihn sieht: Der
    //     Mast steht auf dem Punkt. Gesetzt mit der linken Kante, weil beide
    //     Fahnenbilder den Mast links tragen - wechselt das Bild beim
    //     Erreichen, bleibt der Mast, wo er war.
    for (const p of teileVon("RETTUNG"))
      this.fahnen.push({ x: p.x, bild: bild(p, TIEFE_WOLF - 2) });

    // --- FUECHSE. Sie gehen auf ihrem Stueck hin und her und schiessen.
    this.gegner = this.physics.add.group({ allowGravity: true });
    this.physics.add.collider(this.gegner, tragend);
    this.fuechse = this.physics.add.group({ allowGravity: true });
    this.physics.add.collider(this.fuechse, tragend);
    /**
     * Hier stand setOrigin(0.5, 1) mit einem verkleinerten Koerper und
     * eigenem Versatz. Das Ergebnis: Der Fuchs hatte Geschwindigkeit
     * (vx -62 gemessen), bewegte sich aber in drei Sekunden null Pixel -
     * sein Koerper steckte im Boden, und die Trennung schob ihn jedes
     * Bild dorthin zurueck. Jetzt: Mittelpunkt als Ursprung, Koerper so
     * gross wie das Bild. Weniger klug, dafuer laeuft er.
     */
    const kf = k.teile["fuchs"]!;
    for (const [x, z, von, bis] of this.level.FUECHSE) {
      const f = this.fuechse.create(W.k(x), W.k(z) - kf.hoehe / 2, "kulisse", "fuchs") as
        Phaser.Physics.Arcade.Sprite;
      f.setScale(masz).setDepth(TIEFE_WOLF - 1);
      // Etwas schmaler als das Bild - der buschige Schwanz soll nirgends
      // anstossen. Mittig, damit der Fuss unten bleibt.
      (f.body as Phaser.Physics.Arcade.Body)
        .setSize(f.width * 0.52, f.height * 0.96, true);
      f.setData("von", W.k(von)).setData("bis", W.k(bis))
       .setData("letzter", -99).setData("heim", 0).setData("richtung", -1)
       /**
        * DIE VORLAGE ZEIGT DEN FUCHS NACH RECHTS.
        *
        * Hier stand `true`, weil der Prompt "all three facing left"
        * verlangt hatte. Das Bildmodell hat sich nicht daran gehalten,
        * und niemand hat nachgesehen: Der Fuchs lief nach rechts und
        * schaute dabei nach links. Aufgefallen ist es erst, als der
        * Keiler daneben stand und es richtig machte.
        *
        * Nachgesehen wurde dann so: zwei Fuechse nebeneinander, einer
        * gespiegelt, einer nicht, und hingeschaut. Der ungespiegelte
        * hat den Schwanz LINKS und die Schnauze rechts.
        */
       .setData("art", "fuchs").setData("blickLinks", false);
    }

    /**
     * --- DIE TORWARTE. Sie stehen in derselben Gruppe wie die Fuechse,
     *     damit Patrouille, Schwerkraft und Kollision gelten - und
     *     verzweigen ueberall dort, wo sie anders sind: Sie schiessen
     *     nicht von sich aus, sie fangen (ballTrifftGegner), und sie
     *     fallen nur durch einen Kopfsprung (gegnerBeruehrt).
     */
    const kk = k.teile["keiler"]!;
    for (const [x, z, von, bis] of this.level.KEILER) {
      const g = this.fuechse.create(W.k(x), W.k(z) - kk.hoehe / 2, "kulisse", "keiler") as
        Phaser.Physics.Arcade.Sprite;
      g.setScale(masz).setDepth(TIEFE_WOLF - 1);
      (g.body as Phaser.Physics.Arcade.Body)
        .setSize(g.width * 0.6, g.height * 0.96, true);
      g.setData("von", W.k(von)).setData("bis", W.k(bis))
       .setData("letzter", -99).setData("heim", 0).setData("richtung", -1)
       // Die Keiler-Vorlage zeigt nach RECHTS. Ohne dieses Flag liefe er
       // rueckwaerts durch sein Revier.
       .setData("art", "keiler").setData("blickLinks", false)
       .setData("faengt", 0);
    }

    // --- Der Wassersaum kommt ZULETZT und liegt ueber allem, was im Kanal
    //     steht. Erst dadurch taucht ein Pfahl ein, statt obenauf zu sitzen,
    //     und der Rumpf des Kahns verschwindet zur Haelfte. Der Wolf liegt
    //     eine Stufe darunter: Wer hineinfaellt, versinkt sichtbar.
    for (const [von, bis] of this.level.KANAL) {
      // Der obere Saum bleibt INNERHALB des Kanals: Er soll ueber dem
      // liegen, was im Wasser steht, nicht ueber dem Ufer.
      this.add.rectangle(W.k(von), wasserY, W.k(bis - von), unten - wasserY, wasser)
        .setOrigin(0, 0).setDepth(TIEFE_WASSER);
      this.add.rectangle(W.k(von), wasserY, W.k(bis - von), 5, wasserOben)
        .setOrigin(0, 0).setDepth(TIEFE_WASSER);
    }

    /**
     * --- NIEDRIGE BALKEN. Hier zahlt sich das Ducken aus.
     *
     * Ein Bohlenweg quer ueber dem Pfad, so tief haengend, dass nur der
     * geduckte Wolf darunter durchkommt.
     *
     * Der Koerper war einmal eine sechs Kacheln hohe Wand ab der
     * Unterkante - eine reine Decke, auf die man nicht treten konnte.
     * Das war falsch, und zwar auf zwei Weisen.
     *
     * Erstens widerspricht es dem Bild. Ein Bohlenweg IST ein Weg; im
     * Fehn laufen sie quer ueber das Moor. Wer ihn malt und dann
     * verbietet, darauf zu laufen, belügt den Spieler mit seiner eigenen
     * Kulisse.
     *
     * Zweitens frass die hohe Wand die Hochmoorkante darunter: Bei Kachel
     * 247 lag die Kante auf Zeile 9, die Decke reichte von 5,3 bis 11,3 -
     * der Wolf lief auf der Kante in eine unsichtbare Wand und blieb bei
     * 245,3 stehen.
     *
     * Jetzt ist der Koerper genau das Brett: oben begehbar, unten immer
     * noch Decke. Der Steg wird damit zur zweiten Route - unten ducken,
     * oben laufen - statt zu einem Hindernis, das aussieht wie ein Weg.
     */
    // Wie ein Steg gebaut wird - auf die Spanne gezogen, Pfosten bis
    // auf den Boden - steht in kulisse-bauen.ts, mitsamt der Begruendung.
    const kbm = k.teile["bohlen-mittel"]!;
    // Wie tief die Pfosten reichen, rechnet die Auflage-Regel (Tabelle
    // NIEDRIG): bis auf den Boden darunter und ein Stueck hinein.
    const pfosten = teileVon("NIEDRIG");
    for (const [i, [von, bis, unten]] of this.level.NIEDRIG.entries()) {
      const r = stegBauen(this, "kulisse",
        { bohle: "bohlen-mittel", pfahl: "pfahl" },
        W.k(von), W.k(bis), W.k(unten),
        [0, 1].map((j) => unterkante(pfosten.find((p) => p.nr === i * 2 + j)!)),
        kbm.hoehe, TIEFE_WOLF);
      tragend.add(r);
      (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    }

    /*
     * --- STEGE AUS DEM LEVELMAKER (ADR 0094, Stufe 2): Einwegboeden mit der Art STEG_ART.
     *     Den Koerper hat das Dorf schon gebaut (von oben tragend, von unten offen); hier
     *     nur das Bild: dieselben Bohlen wie oben, die Brettkante buendig mit der Oberkante
     *     des Koerpers, Pfosten bis in den Boden darunter (levelPlatzieren, Tabelle EINWEG).
     *     Das Rechteck, das stegBauen fuer einen festen Steg liefert, braucht es nicht.
     */
    const stegPfaehle = teileVon("EINWEG");
    for (const [i, [von, bis, zeile]] of (this.level.EINWEG ?? []).filter((e) => e[3] === STEG_ART).entries())
      stegBauen(this, "kulisse", { bohle: "bohlen-mittel", pfahl: "pfahl" },
        W.k(von), W.k(bis), W.k(zeile) - kbm.oberkante + kbm.hoehe,
        [0, 1].map((j) => unterkante(stegPfaehle.find((p) => p.nr === i * 2 + j)!)),
        kbm.hoehe, TIEFE_WOLF).destroy();

    // --- Schmuck steht nur da und wirkt nicht mit.
    for (const p of teileVon("SCHMUCK")) if (k.teile[p.name]) bild(p);

    // --- Der Wolf. Beide Atlanten sind mit demselben Zoom gebaut, `masz`
    //     von oben gilt also auch hier.
    // Der Koerper ist schmaler als das Bild: eine Kachel breit, zwei hoch,
    // mit der Unterkante genau auf der Sohle. Masse in Texturpixeln, weil
    // Phaser den Versatz dort misst - nicht in Spielpixeln.
    const koerperB = W.KACHEL * W.KOERPER_BREIT / masz;
    const koerperH = this.info.hoeheImStand / masz;
    const ankerX = this.info.anker.x * this.info.bild.breite;
    const ankerY = this.info.anker.y * this.info.bild.hoehe;
    this.koerperB = koerperB; this.koerperH = koerperH;
    this.ankerX = ankerX; this.ankerY = ankerY;
    this.wolfAnlegen(W.k(3), TIEFE_WOLF);
    this.physics.add.collider(this.beute, tragend);
    // Baelle stossen sich gegenseitig an: Ein geschossener Ball weckt
    // die, die er trifft.
    this.physics.add.collider(this.beute, this.beute, (a, b) => {
      for (const x of [a, b]) {
        const i = x as Phaser.Physics.Arcade.Image;
        if (!i.getData("weg") && !i.getData("angestossen")) this.ballWecken(i);
      }
    });
    // EIN GETRETENER BALL HAUT FUECHSE UM. Damit sind die eigenen Baelle
    // zugleich die Munition.
    this.physics.add.overlap(this.beute, this.fuechse, (b, f) => {
      this.ballTrifftFuchs(b as Phaser.Physics.Arcade.Image,
                           f as Phaser.Physics.Arcade.Sprite);
    });
    this.wolfTrifftFuechse();

    // Allein folgt die Kamera dem Wolf; zu zweit rechnet logik/koop.ts, wohin (ganz unten in create).
    if (this.spielerZahl === 1) this.cameras.main.startFollow(this.wolf, true, 0.12, 0.12);
    this.fluessig = new Fluessig(this, (d) => this.fallraumVon(d));
    this.angespart = 0;
    if (this.spielerZahl === 1) this.cameras.main.setDeadzone(W.k(4), W.k(3));

    const T = this.input.keyboard!.addKey.bind(this.input.keyboard!);
    // Allein steuern Tastatur, erstes Gamepad und Touch denselben Wolf.
    // Zu zweit teilt sich die Tastatur (WASD+F, Pfeile+L), jeder hat sein Gamepad,
    // und Touch bleibt bei Spieler 1.
    this.touch.loslassen();
    const kb = this.input.keyboard!;
    this.spieler = this.spielerZahl === 1
      ? [new Buendel([new TastaturQuelle(kb, BELEGUNG_ALLEIN), new GamepadQuelle(0), this.touch])]
      : [new Buendel([new TastaturQuelle(kb, BELEGUNG_SPIELER_1), new GamepadQuelle(0), this.touch]),
         new Buendel([new TastaturQuelle(kb, BELEGUNG_SPIELER_2), new GamepadQuelle(1)])];
    this.touchKnoepfe = new TouchKnoepfe(this, this.touch, touchModusLesen(), () => this.geschafft);
    this.kameraLinks = 0;
    this.kameraRandStellen(true);
    this.tasten = {
      // Nochmal. Ohne die Taste blieb nach dem Tor nur Neuladen.
      nochmal:  [T("R")],
      // Nur am Ziel: ins naechste Level (nach dem letzten: zur Auswahl).
      weiter:   [T("ENTER")],
      // Ueberall: zurueck zur Levelauswahl.
      auswahl:  [T("ESC")],
    };
    // Die Hoerer muessen bei jedem create() neu dran: Phaser raeumt beim
    // Neustart alle Tastatur-Hoerer ab.
    // Den Auftrag nochmal lesen, ohne mit R von vorn anzufangen.
    this.auftragBis = 0;
    // Hochkant auf dem Handy: Der Dreh-Hinweis kommt bei jedem Levelstart wieder (ADR 0068).
    drehHinweisWieder();
    this.auftragWeg = this.auftragNichtWieder;
    this.auftragNichtWieder = false;
    this.auftragTasten = null;
    this.input.keyboard!.on("keydown-I", () => { this.auftragBis = this.uhr + W.AUFTRAG_DAUER; });
    // Mitschnitt deiner Eingaben, nur im Entwicklungsbau.
    if (import.meta.env.DEV)
      this.input.keyboard!.on("keydown-M", () => this.mitschnittUmschalten());
    // F3: die Debugzeilen. Gefangen, weil der Browser auf F3 sonst die Suche oeffnet.
    this.input.keyboard!.addCapture("F3");
    this.input.keyboard!.on("keydown-F3", (ev: KeyboardEvent) => {
      if (!ev.repeat) this.anzeigeSichtbar(!this.anzeige.visible);
    });

    /**
     * DIE DEBUGZEILEN: Zustand, Tempo, Tor, Platin, Tasten. Zum Einstellen da,
     * nicht fuer die Kinder - darum zuerst aus (F3, `?debug`, Taste ^ im
     * Debug-Menue). Sie liegen halb durchsichtig UEBER Pokal und Karten: So
     * verschieben sie nichts, und man sieht die Anzeige darunter weiter.
     */
    this.anzeige = this.add.text(10, 8, "", {
      fontFamily: "monospace", fontSize: "15px", color: "#10243a",
      backgroundColor: "#ffffff70", padding: { x: 7, y: 4 },
    }).setScrollFactor(0).setDepth(110).setVisible(anzeigeGemerkt());

    /**
     * DIE POKALANZEIGE.
     *
     * Eine Zahl beantwortet "wie viele", aber nicht "wie weit noch". Ein
     * Pokal, der sich von unten fuellt, beantwortet beides auf einen
     * Blick - und zeigt nebenbei, worum es ueberhaupt geht. An seinen
     * Marken haengen die Medaillen, Platin funkelt (ADR 0067). Gebaut und
     * gestellt in spiel/pokal-anzeige.ts.
     */
    // Oben links in der Ecke, oben mit demselben Abstand wie links (`px`).
    const px = 20, pm = masz * 1.4;
    this.pokalSchau = new PokalAnzeige(this, px, pm);
    this.punkteFlug = new PunkteFlug(this);
    this.punkteFlug2 = new PunkteFlug(this);
    const py = this.pokalSchau.unten;
    /**
     * setCrop rechnet in BILDpunkten, nicht in Spielpunkten.
     *
     * Hier stand die Spielhoehe des Teils (87). Die Zeichnung im Atlas ist
     * aber doppelt so hoch (174), weil sie mit Zoom 2 gebaut wird. Der
     * Ausschnitt lag damit im oberen Drittel: Der Pokal fuellte sich von
     * OBEN - erst der Becher, dann nichts.
     */
    this.pokalHoehe = this.pokalSchau.hoehe;

    /**
     * DIE KARTEN. Zwei gelbe, dann die rote.
     *
     * Kein Herz, kein Balken, keine Zahl - auf einem Fussballplatz heisst
     * "du bist gleich draussen" GELBE KARTE. Das muss niemandem erklaert
     * werden, und man sieht von Anfang an, wie viele man noch hat.
     */
    for (let i = 0; i < W.TREFFER_BIS_AUS; i++)
      this.karten.push(this.add.rectangle(px + i * 20, py + 16, 14, 20, 0x30343c)
        .setOrigin(0, 0).setAlpha(0.4).setStrokeStyle(1.5, 0x18181b)
        .setScrollFactor(0).setDepth(102));
    this.karteZeigen();
    // Zu zweit hat jeder seine Karten - die von Spieler 2 daneben, unter jeder Reihe seine Farbe.
    for (let nr = 1; nr < this.spielerZahl; nr++) {
      const z = wolfZustand(nr);
      z.aussehen = { ...z.aussehen, textur: this.texturen[nr] ?? "wolf" };
      this.woelfe.push(z);
      for (let i = 0; i < W.TREFFER_BIS_AUS; i++)
        z.karten.push(this.add.rectangle(px + nr * KARTEN_ABSTAND + i * 20, py + 16, 14, 20, 0x30343c)
          .setOrigin(0, 0).setAlpha(0.4).setStrokeStyle(1.5, 0x18181b)
          .setScrollFactor(0).setDepth(102));
    }
    if (this.spielerZahl > 1) for (const z of this.woelfe)
      this.add.rectangle(px + z.nr * KARTEN_ABSTAND, py + 40, W.TREFFER_BIS_AUS * 20 - 6, 4, z.aussehen.schild.farbe)
        .setOrigin(0, 0).setScrollFactor(0).setDepth(102);

    /**
     * DIE LISTE FUERS STADION. Der Pokal zeigt, wie weit Bronze ist - aber
     * nicht, dass das Tor Bronze UND getretene Baelle will. Darum steht
     * beides darunter, mit Haken, sobald es reicht. Sie gehoert nicht zu den
     * Debugzeilen (F3): Das ist der Auftrag, keine Messanzeige.
     */
    const ly = py + 50;
    const listenSchrift = { fontFamily: "system-ui, sans-serif", fontSize: "17px", fontStyle: "bold",
                            color: "#ffffff", stroke: "#18181b", strokeThickness: 4 };
    this.add.text(px, ly, "Fürs Stadion:", listenSchrift).setScrollFactor(0).setDepth(102);
    const zeile = (n: number, bild: string) => {
      const mitte = ly + 38 + n * 28;
      const b = this.add.image(px + 11, mitte, "kulisse", bild).setScrollFactor(0).setDepth(102);
      b.setScale(22 / Math.max(b.width, b.height));
      return this.add.text(px + 29, mitte, "", listenSchrift)
        .setOrigin(0, 0.5).setScrollFactor(0).setDepth(102);
    };
    // Mit Einkaufszettel stehen dessen Sachen da, wo sonst die Baelle stehen.
    const zettel = (this.level.ZETTEL ?? []).map(([, art], i) => zeile(i, art));
    this.torListe = { zettel, baelle: zettel.length ? null : zeile(0, "ball"),
                      punkte: zeile(zettel.length || 1, "pokal-bronze") };

    this.hinweisText = this.add.text(W.BILD.breite / 2, 150, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "26px", fontStyle: "bold", color: "#ffffff",
      backgroundColor: "#18181bd9", padding: { x: 22, y: 14 }, align: "center", lineSpacing: 6,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(99).setVisible(false);

    this.ausText = this.add.text(W.BILD.breite / 2, W.BILD.hoehe / 2 - 40, "", {
      fontFamily: "system-ui, sans-serif", fontSize: "44px", fontStyle: "bold", color: "#ffffff",
      stroke: "#18181b", strokeThickness: 8, align: "center",
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100).setVisible(false);

    // Die beiden Texte stehen in der Bildmitte, auch wenn das Bild breiter wird (Handy quer).
    const mittig = (): void => { this.hinweisText.setX(this.scale.width / 2); this.ausText.setX(this.scale.width / 2); };
    mittig();
    this.scale.on("resize", mittig);
    this.events.once("shutdown", () => this.scale.off("resize", mittig));

    // Allein faehrt die Kamera den Weg zurueck an die Fahne mit: Sie folgt kurz einem Punkt auf
    // der Spur, Totzone und Nachziehen bleiben. Ueber `_follow`, weil startFollow die Kamera
    // sofort auf das Ziel setzen wuerde - das waere ein Sprung statt einer Fahrt.
    this.schiri = new Schiri(this, this.spielerZahl === 1
      ? (ziel) => { (this.cameras.main as unknown as { _follow: object | null })._follow = ziel ?? this.wolf; }
      : null);

    // DIE PAUSE (ADR 0069): Geht das Spiel in den Hintergrund (Anruf, anderer Tab), haelt es an.
    this.padStartVorher = true;
    const versteckt = (): void => { this.pauseOeffnen(); };
    this.game.events.on(Phaser.Core.Events.HIDDEN, versteckt);
    this.events.once("shutdown", () => {
      this.game.events.off(Phaser.Core.Events.HIDDEN, versteckt);
      // Verlaesst jemand das Level auf anderem Weg, geht die Pause mit.
      if (this.scene.isActive("pause")) this.scene.stop("pause");
    });

    this.mitfahrerSuchen();
    if (this.spielerZahl > 1) this.koopAnlegen(breite, hoehe, oben);
    // Was am Weg steht (Laterne, Kuh, Kiebitz), malen sonst die Koop-Stellen. Im Levelmaker gibt es das
    // auch allein und ohne Koop-Stelle; kein eingebautes Level hat das. Nur Bild, nichts in der Pruefsumme.
    this.kiebitze = !this.koopStellen && this.level.BAUTEN?.length ? bautenMalen(this, this.level, W.k(this.level.BODEN_ZEILE)) : [];
    if (this.probieren) this.probierenAb(this.probieren.ab);

    // Angekuendigte Messung: ab hier tickt nur noch die Messung selbst.
    if (messung) this.schleifeSchlafen();
    // Die Bestenliste (ADR 0060): ab dem ersten Bild mitschreiben - nur im Bau mit Bestenliste.
    // Je create() ein neues: Dieselbe Szene spielt nacheinander verschiedene Level.
    this.laufbuch?.weg();
    // Probieren vom Start an schreibt auch mit: Ein Lauf bis ins Ziel ist der Beweis fuer den Markt (ADR 0099).
    const fuerListe = bestenlisteDa() && !this.probieren && !this.marktLevel, fuerMarkt = marktDa() && this.probieren?.ab === 0;
    this.laufbuch = !messung && (fuerListe || fuerMarkt) ? new Laufbuch(this.laufbuchAnschluss()) : undefined;
    this.laufbuch?.beginnen();
    // Nur im Entwicklungsbau: Pruefwerkzeuge uebernehmen hier, bevor das erste Bild laeuft.
    if (import.meta.env.DEV) (globalThis as { __nachCreate?: (s: SzeneProbe) => void }).__nachCreate?.(this);
    // Online: Ab hier rechnet die Schleife von spiel/fern-spiel.ts, im Gleichlauf mit dem anderen Geraet.
    if (this.fern && messung) {
      this.fern.anlegen(this, () => this.woelfe.map((z) => z.wolf), this.touch);
      fernSzeneDa(this.fernAnschluss());
    } else this.fern = null;
  }

  /**
   * DER WOLF, DER GERADE DRAN IST, KOMMT INS SPIEL: Bild, Koerper und alles,
   * woran er stoesst. Fuer Spieler 1 an derselben Stelle von create() wie vor
   * dem Koop - die Reihenfolge der Koerper und Kollisionen bestimmt, in welcher
   * Folge Arcade trennt, und damit die zwoelfte Stelle jeder Lage.
   */
  private wolfAnlegen(x: number, tiefe: number): void {
    const z = this.w;
    this.wolf = this.physics.add.sprite(x, W.k(this.level.BODEN_ZEILE), z.aussehen.textur, "idle-00");
    this.wolf.setDepth(tiefe);
    this.wolf.setScale(this.masz).setOrigin(this.info.anker.x, this.info.anker.y);
    this.hocken(false);
    this.wolf.setCollideWorldBounds(true);
    this.physics.add.collider(this.wolf, this.tragend);
    // Der Tritt unter seinen Sohlen, wo er auf einer Schraege steht.
    if (this.level.MUEHLEN?.length || this.level.DAECHER?.length) {
      this.schraegenTritt = this.add.rectangle(0, 0, TRITT_BREITE, EINWEG_DICKE).setOrigin(0, 0).setVisible(false);
      this.physics.add.existing(this.schraegenTritt, true);
      const b = this.schraegenTritt.body as Phaser.Physics.Arcade.StaticBody;
      nurVonOben(b);
      b.enable = false;
      this.physics.add.collider(this.wolf, this.schraegenTritt);
    }
    // Die Schranke faellt, sobald genug Baelle beisammen sind (update).
    this.physics.add.collider(this.wolf, this.torSchranke);
    // Arcade ruft zwischen zwei Bildern zurueck - dann ist Spieler 1 dran, nicht unbedingt dieser.
    this.physics.add.overlap(this.wolf, this.gegner, (_w, g) => {
      this.alsWolf(z, () => this.getroffen(g as Phaser.Physics.Arcade.Image));
    });
    /**
     * BAELLE SIND KEINE TRITTSTUFEN.
     *
     * Sie waren feste, unbewegliche Hindernisse - und damit konnte man
     * auf ihnen stehen und sich an ihnen hochhuepfen. Das war nie
     * gemeint: Ein Ball soll ein Risiko sein, keine Plattform.
     *
     * Jetzt gilt: Wer einen Ball nur anrempelt, STOESST ihn an. Er rollt
     * weg und ist noch BALL_GNADE Sekunden lang zu treten - danach ist
     * er verloren. Wegdruecken bringt nichts, Wegschiessen bringt den
     * Punkt. Und weil es kein fester Koerper mehr ist, faellt man durch
     * ihn hindurch statt auf ihm zu landen.
     */
    this.physics.add.overlap(this.wolf, this.beute, (_w, b) => {
      this.alsWolf(z, () => this.ballAngestossen(b as Phaser.Physics.Arcade.Image));
    });
  }

  private wolfTrifftFuechse(): void {
    const z = this.w;
    this.physics.add.overlap(this.wolf, this.fuechse, (_w, f) => {
      this.alsWolf(z, () => this.fuchsBeruehrt(f as Phaser.Physics.Arcade.Sprite));
    });
  }

  /**
   * Rechnet `f` fuer Wolf `z`: Solange es laeuft, leiten `this.wolf`, `this.lebt`
   * ... auf ihn. Allein ist `z` immer schon dran, und es geschieht nichts.
   */
  private alsWolf<T>(z: WolfZustand, f: () => T): T {
    if (z === this.w) return f();
    const vorher = this.w;
    this.w = z;
    try { return f(); } finally { this.w = vorher; }
  }

  /**
   * ZU ZWEIT: die weiteren Woelfe, ihre Schilder und Blasen, die Kamera.
   *
   * Ganz am Ende von create(), damit fuer Spieler 1 alles in derselben Folge
   * entsteht wie allein. Ihre Kollisionen kommen hinter alle anderen; was
   * Spieler 2 trifft, rechnet Arcade also nach dem, was Spieler 1 trifft.
   */
  private koopAnlegen(breite: number, hoehe: number, oben: number): void {
    for (const z of this.woelfe.slice(1)) this.alsWolf(z, () => {
      this.wolfAnlegen(W.k(einsetzKachel(3, z.nr)), TIEFE_WOLF - 0.01 * z.nr);
      this.wolfTrifftFuechse();
      this.karteZeigen();
    });
    /*
     * Online stehen die Spielnamen ueber den Woelfen (ADR 0076), "Spieler 1" und
     * "Spieler 2" verwirrten zwei Kinder an zwei Geraeten. Die Farben bleiben je
     * Platz (Gastgeber rot, Gast schwarz), auf beiden Geraeten gleich; ueber dem
     * eigenen Wolf steht dazu "Du". Am selben Geraet ebenso, wenn Spieler 2 ein
     * eigenes Profil gewaehlt hat (ADR 0083); sonst bleibt es bei "Spieler 1" und
     * "Spieler 2", wie bei den Tasten.
     */
    const online = this.fern ? fernSitzung()?.namen() ?? null : null;
    const lokal = !this.fern && this.profil2 ? [aktiv(), this.profil2].map((p) => profilName(p)) : null;
    for (const z of this.woelfe) {
      const farbe = `#${z.aussehen.schild.farbe.toString(16).padStart(6, "0")}`;
      const name = online?.namen[z.nr];
      const text = name ? (online!.ich === z.nr ? `Du · ${name}` : name) : lokal?.[z.nr] ?? z.aussehen.schild.text;
      z.schild = this.add.text(0, 0, text, {
        fontFamily: "system-ui, sans-serif", fontSize: "15px", fontStyle: "bold", color: "#ffffff",
        backgroundColor: farbe, padding: { x: 7, y: 3 },
      }).setOrigin(0.5, 1).setDepth(TIEFE_WOLF + 6);
      // Die Blase: hell und durchsichtig, damit man den Wolf darin sieht.
      z.blasenBild = this.add.circle(0, 0, W.k(1.3), 0xffffff, 0.22)
        .setStrokeStyle(4, z.aussehen.schild.farbe, 0.9).setDepth(TIEFE_WOLF + 5).setVisible(false);
    }
    this.koopKamera = new KoopKamera(this, { links: 0, oben: -oben, rechts: breite, unten: hoehe });
    this.koopKamera.randLinks(this.kameraLinks);
    // Die Koop-Stellen zuletzt: Ihre Koerper und Kollisionen kommen hinter alles andere.
    if (hatKoopStellen(this.level))
      this.koopStellen = new KoopStellen(this, this.level, (this.cache.json.get("kulisse-info") as { teile: Teile }).teile,
        this.masz, this.tragend, this.woelfe.length, this.woelfe.map((z) => z.aussehen.schild.farbe));
    this.koopZeigen(0);
  }

  /** Zu zweit, nach jedem Schritt: Kamera, Schilder, Blasen. Reine Anzeige. */
  private koopZeigen(dt: number): void {
    const b = this.physics.world.bounds;
    // Links darf sie am Touch-Geraet ueber den Rand hinaus (kameraRandStellen), sonst nicht.
    this.koopKamera!.stellen(kameraZiel(this.woelfe.map((z) => ({ x: z.wolf.x, y: z.wolf.y })),
      { links: b.x - this.kameraLinks, oben: b.y, rechts: b.right, unten: b.bottom },
      { breite: this.scale.width, hoehe: this.scale.height }), dt);
    for (const [i, z] of this.woelfe.entries()) {
      // Stehen zwei dicht beieinander, ruecken die Schilder uebereinander statt sich zu verdecken.
      const davor = z.blase ? 0 : this.woelfe.slice(0, i).filter((q) => !q.blase
        && Math.abs(q.wolf.x - z.wolf.x) < 100 && Math.abs(q.wolf.y - z.wolf.y) < W.k(1.5)).length;
      z.schild?.setPosition(z.wolf.x, z.wolf.y - W.k(z.blase ? 2.6 : 2.25) - davor * 26);
      z.blasenBild?.setVisible(!!z.blase).setPosition(z.wolf.x, z.wolf.y - W.k(0.9));
    }
  }

  /**
   * IN DIE BLASE - zu zweit, statt vom Platz, solange ein anderer steht.
   * Kein Sturz in der Zaehlung, keine Fahne: Die Blase schwebt zum anderen
   * und platzt ueber seinem Kopf (logik/koop.ts).
   */
  private blaseStarten(): void {
    const z = this.w, anderer = this.woelfe.find((q) => q !== z && q.lebt)!;
    const p = blaseStart({ x: z.wolf.x, y: z.wolf.y }, { x: anderer.wolf.x, y: anderer.wolf.y });
    z.lebt = false; z.seitAus = 0; z.blase = { seit: 0 };
    z.taumel = 0; z.seitAutsch = null; z.seitSchuss = null; z.schubs = 0;
    if (this.geduckt) this.hocken(false);
    this.schraege = null;
    if (this.schraegenTritt) (this.schraegenTritt.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    const k = this.wolf.body as Phaser.Physics.Arcade.Body;
    k.setVelocity(0, 0);
    k.setAllowGravity(false);
    k.enable = false;
    this.wolf.setPosition(p.x, p.y).setRotation(0).setAlpha(0.85);
    this.wolf.anims.play(this.anim("hocke"), true);
  }

  /** Ein Takt in der Blase: zum naechsten, der steht, und platzen, wenn er sicher steht. */
  private blaseFliegt(dt: number): void {
    const z = this.w, wo = { x: z.wolf.x, y: z.wolf.y };
    const anderer = this.woelfe[naechster(wo.x, this.woelfe.map((q) => (q === z ? null : this.steht(q))))]!;
    if (anderer === z || !anderer.lebt) {
      // Steht keiner, und kommt auch keiner von der Fahne zurueck, weil alle in einer
      // Blase sind, holt sie nie jemand ab: Dann ist es fuer alle aus, wie ohne Blase.
      // Im Spiel selbst kommt das nicht vor (aus() steckt nur in die Blase, wenn ein
      // anderer steht), aber ein Stand mit zwei Blasen hielte sonst fuer immer.
      if (this.woelfe.every((q) => q === z || (!q.lebt && q.blase))) this.aus("wasser");
      return;
    }
    // Trennt ein geschlossenes Koop-Tor die beiden, wartet die Blase davor auf ihrer Seite.
    const warte = this.koopStellen?.wartepunkt(wo.x, anderer.wolf.x) ?? null;
    const ziel = warte ?? blaseZiel({ x: anderer.wolf.x, y: anderer.wolf.y });
    const p = blaseSchritt(z.blase!, wo, ziel, dt);
    this.wolf.setPosition(p.x, p.y);
    const ak = anderer.wolf.body as Phaser.Physics.Arcade.Body;
    if (blasePlatzt(z.blase!, p, ziel, warte !== null || ak.blocked.down || ak.touching.down)) this.freilassen(anderer, warte);
  }

  /** Die Blase platzt: Er steht neben dem anderen, mit frischen Karten und kurzer Schonfrist. */
  private freilassen(anderer: WolfZustand, bei: Punkt | null = null): void {
    const z = this.w, k = this.wolf.body as Phaser.Physics.Arcade.Body;
    z.blase = null;
    this.wolf.setPosition(bei?.x ?? anderer.wolf.x, bei?.y ?? anderer.wolf.y - 4).setAlpha(1);
    k.enable = true;
    this.koerperNachziehen(k);
    k.setVelocity(0, 0);
    k.setAllowGravity(true);
    this.lebt = true;
    this.seitBoden = 99;
    this.seitAbsprung = null;
    this.seitAus = 0;
    this.treffer_zahl = 0;
    this.taumel = 0;
    this.schonfrist = W.GEGNER_SCHONFRIST;
    this.blick = anderer.blick;
    this.karteZeigen();
  }

  /**
   * EIN KOERPER, DER AUS WAR, KOMMT DORT AN, WO DAS BILD STEHT.
   *
   * In der Blase ist der Koerper aus, und Arcade rechnet ihn nicht mehr: Lage und
   * Lage im Bild davor bleiben, wie sie im Augenblick des Einfangens waren. Wird er
   * im selben Bild wieder eingeschaltet, schlaegt Arcade nach update() den Weg
   * zwischen beiden dem Bild auf (Body.postUpdate) - den letzten Fallschritt vor
   * dem Einfangen. Wer in den Kanal gesprungen war, stand dann um diesen Schritt
   * tiefer (oft zehn Punkte und mehr), mit den Fuessen im Boden unter dem anderen.
   * Mehr als vier Punkte tief trennt Arcade nicht mehr: Er fiel hindurch, kam unten
   * wieder in die Blase, platzte wieder beim anderen, fiel wieder (Online,
   * 29.12.2026). Darum hier der Koerper auf das Bild und kein Weg mehr offen.
   *
   * Gehoert zur Regelfassung 2 (logik/lauf.ts, ADR 0082): Ein Lauf zu zweit von
   * vorher, der so einen Fallschritt enthielt, rechnet beim Nachspielen weiter so,
   * wie er gespielt wurde.
   */
  private koerperNachziehen(k: Phaser.Physics.Arcade.Body): void {
    if (this.regelBlase === 1) return;
    k.updateFromGameObject();
    k.prev.copy(k.position);
    k.prevFrame.copy(k.position);
  }

  /**
   * DER BILDRAND NIMMT MIT (logik/koop.ts, zuWeit): Wer zu weit zurueckliegt,
   * wird an die Grenze geschoben. Stuende er dort in einer Wand oder liegen
   * beide zu weit uebereinander, kommt er in die Blase.
   */
  private zusammenhalten(): void {
    if (this.koopStellen && this.vorGeschlossenemTor()) return;
    const urteil = zuWeit(this.woelfe.map((z) => this.steht(z)));
    if (!urteil) return;
    this.alsWolf(this.woelfe[urteil.nr]!, () => {
      const k = this.wolf.body as Phaser.Physics.Arcade.Body;
      if (urteil.art === "ziehen") {
        const dx = urteil.x - this.wolf.x;
        const wand = this.physics.overlapRect(k.x + dx, k.y + 2, k.width, k.height - 4, false, true)
          .some((o) => o.enable && o.checkCollision.left && o.checkCollision.right);
        if (!wand) {
          this.wolf.x = urteil.x;
          if (k.velocity.x < 0) k.setVelocityX(0);
          return;
        }
      }
      this.blaseStarten();
    });
  }

  /**
   * IM KOOP-LEVEL HAELT EIN GESCHLOSSENES TOR DIE BEIDEN ZUSAMMEN: Der vordere
   * kommt nicht weiter als der Bildrand, statt den hinteren mitzunehmen oder in
   * die Blase zu stecken - sonst kaeme der in der Blase hinueber, und die
   * Stelle waere keine mehr. Gibt zurueck, ob ein Tor trennt.
   */
  private vorGeschlossenemTor(): boolean {
    const da = this.woelfe.filter((z) => z.lebt);
    if (da.length < 2) return false;
    const vorn = da.reduce((a, b) => (b.wolf.x > a.wolf.x ? b : a)), hinten = da.reduce((a, b) => (b.wolf.x < a.wolf.x ? b : a));
    if (this.koopStellen!.getrennt(hinten.wolf.x, vorn.wolf.x) === null) return false;
    if (vorn.wolf.x - hinten.wolf.x > MAX_ABSTAND.x) {
      vorn.wolf.x = hinten.wolf.x + MAX_ABSTAND.x;
      const k = vorn.wolf.body as Phaser.Physics.Arcade.Body;
      if (k.velocity.x > 0) k.setVelocityX(0);
    }
    return true;
  }

  /** Steht dieser Wolf im Spiel - nicht in der Blase, nicht im Aus? */
  private steht(z: WolfZustand): Punkt | null {
    return z.lebt ? { x: z.wolf.x, y: z.wolf.y } : null;
  }

  /** Der Wolf, der `x` am naechsten im Spiel steht; allein immer Spieler 1. */
  private zielFuer(x: number): WolfZustand {
    return this.woelfe.length === 1 ? this.woelfe[0]! : this.woelfe[naechster(x, this.woelfe.map((z) => this.steht(z)))]!;
  }

  /** Wo eine Unterlage steht: ihr Bildursprung und ihre Drehung. */
  /**
   * Was zur Bruecke gehoert und nicht die Klappe ist (logik/bruecke.ts): die
   * feste Auffahrt drueben - sie traegt immer -, das Portal am Ufer, darauf
   * der Waagebalken mit dem Gegengewicht, vorn die Kette. Der Wolf geht
   * DURCH das Portal: Der vordere Pfosten steht vor ihm, der hintere hinter ihm.
   */
  private brueckeBauen(tragend: Phaser.Physics.Arcade.StaticGroup, klappe: Phaser.GameObjects.Image,
    breite: number): { waage: Phaser.GameObjects.Image; kette: Phaser.GameObjects.Image } {
    const { PORTAL: P, DREHPUNKT: D, BOHLEN, HINTEN, VORN, KETTE, AUFLAGE } = BRUECKE;
    const x = klappe.x, y = klappe.y, oben = y - BOHLEN;
    const teil = (name: string, bx: number, by: number, ox: number, oy: number, tiefe: number) =>
      this.add.image(bx, by, "kulisse", name).setOrigin(ox, oy).setScale(this.masz).setDepth(tiefe);
    const af = (this.cache.json.get("kulisse-info") as KulisseInfo).teile["bruecken-auffahrt"]!;
    const ax = x + breite - AUFLAGE;
    // Unter die Klappe: Sie liegt darauf.
    this.children.moveBelow(teil("bruecken-auffahrt", ax, oben, 0, 0, 0), klappe);
    const koerper = this.add.rectangle(ax, oben + af.oberkante, af.breite, af.tragend - af.oberkante)
      .setOrigin(0, 0).setVisible(false);
    tragend.add(koerper);
    (koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    teil("bruecken-portal", x + D.x, y + D.y, P.x / P.breite, P.y / P.hoehe, TIEFE_IM_BODEN);
    const waage = teil("bruecken-waage", x + D.x, y + D.y, (HINTEN + 12) / (HINTEN + VORN + 24), 0.5, TIEFE_FLUEGEL + 0.5);
    const kette = teil("bruecken-kette", x, y, 0.5, (KETTE + 8) / (KETTE + 16), TIEFE_IM_BODEN);
    teil("bruecken-pfosten", x + D.x, y + D.y, 0.5, P.y / P.hoehe, TIEFE_WOLF + 0.5);
    return { waage, kette };
  }

  /** Balken und Kette folgen der Klappe; sie rechnen nichts zurueck. */
  private waageStellen(t: { bild: Phaser.GameObjects.Image;
    gestell: { waage: Phaser.GameObjects.Image; kette: Phaser.GameObjects.Image } }): void {
    const w = waageStellung(-t.bild.angle);
    t.gestell.waage.setRotation(w.balken);
    t.gestell.kette.setPosition(t.bild.x + w.oeseX, t.bild.y + w.oeseY).setRotation(w.kette);
  }

  private lageVon(bild: Phaser.GameObjects.Image): TraegerLage {
    return { x: bild.x, y: bild.y, winkel: bild.rotation };
  }

  /**
   * WER LIEGT AUF ETWAS, DAS SICH BEWEGT? (R6)
   *
   * Aus der Lage beim Start abgeleitet, nicht aus den Leveldaten: Dort
   * stehen nur x und Zeile, und ein Ball, den jemand auf einen anderen
   * Kahn legt, soll ohne Eintrag mitfahren. Wer aufliegt, kommt sofort auf
   * die SICHTBARE Oberflaeche - am Bug des Kahns 14,5 px tiefer, als die
   * Zeile ihn hinlegte, auf der Klappe auf die Bohlen (dort beginnt auch
   * ihr Koerper; bis auf die Pfosten, die 0,5 px hoeher stehen).
   *
   * Das Deck kommt aus denselben Atlasdaten wie die Koerper: Bildoberkante
   * plus `oberkante` fuer den Koerper, plus `oberflaeche` (je Spalte
   * gemessen, kulisse-bauen.mjs) fuer das, was man sieht.
   *
   * Was sich DREHT, ist an seinem Drehpunkt gelagert, und Phaser dreht um
   * den Bildursprung: Das gelagerte Ende ist das, an dem der Ursprung
   * sitzt - bei der Klappe das Scharnier links ("Der Drehpunkt ist das
   * linke Ende der BOHLENLAGE", oben). Dort ist ein Anschlag. Der Kahn wird
   * nur geschoben und hat keinen.
   *
   * WO EIN BALL AUF EINEM DREHENDEN DECK LIEGT, SITZT EINE LEISTE an seiner
   * Talseite (Betreiber, 18.12.; Masse und Gruende in mitfahren.ts, LEISTE).
   * Auch das folgt aus der Lage, nicht aus einer Liste: Wer einen zweiten
   * Ball auf die Klappe legt, bekommt seine Leiste mit. Sie ist ein Bild
   * ohne Koerper - der Wolf geht ueber die Bruecke, nicht ueber die Leiste;
   * aufhalten soll sie nur den Ball.
   */
  private mitfahrerSuchen(): void {
    const k = this.cache.json.get("kulisse-info") as KulisseInfo;
    const deckVon = (bild: Phaser.GameObjects.Image, anschlaege: Anschlag[]): Deck => {
      const t = k.teile[bild.frame.name]!;
      const bildOben = -bild.originY * bild.displayHeight;
      return {
        links: -bild.originX * bild.displayWidth, breite: bild.displayWidth,
        oben: t.oberflaeche ? t.oberflaeche.map((o) => bildOben + o) : bildOben + t.oberkante,
        koerper: bildOben + t.oberkante,
        anschlaege,
      };
    };
    this.traeger = [];
    /** Nur was sich dreht, hat eine Talseite und braucht Leisten. */
    const dreht = new Map<string, { tal: "links" | "rechts"; anschlaege: Anschlag[] }>();
    for (const [i, { bild, koerper }] of this.klappen.entries()) {
      const name = traegerName("klappe", i), anschlaege: Anschlag[] = [];
      const tal = bild.originX < 0.5 ? "links" : "rechts";
      const deck = deckVon(bild, anschlaege);
      anschlaege.push(endAnschlag(deck, tal));
      dreht.set(name, { tal, anschlaege });
      this.traeger.push({ name, bild, koerper, deck, leisten: [] });
    }
    for (const [i, { bild, koerper }] of this.kaehne.entries())
      this.traeger.push({ name: traegerName("kahn", i), bild, koerper, deck: deckVon(bild, []), leisten: [] });
    for (const f of this.dorf?.fahrende ?? [])
      this.traeger.push({ name: traegerName(f.art, f.nr), bild: f.bild, koerper: f.koerper, deck: deckVon(f.bild, []), leisten: [] });
    for (const f of [...(this.markt?.fahrende ?? []), ...(this.hafen?.fahrende ?? []), ...(this.meer?.fahrende ?? []),
                     ...(this.moor?.fahrende ?? [])])
      this.traeger.push({ name: traegerName(f.art, f.nr), bild: f.bild, koerper: f.koerper, deck: deckVon(f.bild, []), leisten: [] });
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const r = b.displayHeight / 2;
      const t = this.aufsteigen(b);
      if (!t) continue;
      const d = dreht.get(t.name);
      if (d) {
        const a = leisteAn(b.getData("u") as number, r, d.tal);
        d.anschlaege.push(a);
        // Unterkante eine Zeile IN der Bohlen-Umrisslinie, wie im Atlas
        // gebaut (kulisse-bauen.mjs, leisteBauen).
        const mitte = (a.von + a.bis) / 2;
        const bild = this.add.image(0, 0, "kulisse", "klappen-leiste")
          .setOrigin(0.5, 1).setScale(this.masz);
        this.children.moveAbove(bild, t.bild);
        t.leisten.push({ bild, u: mitte, v: deckOben(t.deck, mitte) + 1 });
      }
    }
    this.leistenSetzen();
  }

  /**
   * LIEGT DER BALL AUF ETWAS, DAS SICH BEWEGT? Dann wird er dessen Kind (R6):
   * auf die sichtbare Oberflaeche gelegt, mit seinem Platz am Deck in den
   * Daten. Gibt die Unterlage zurueck, sonst null.
   *
   * Beim Start fuer jeden Ball (mitfahrerSuchen), danach fuer jeden, der
   * irgendwo zur Ruhe kommt: Ein Ball, den ein anderer von der Klappe
   * gestossen hat und der auf ihr liegen bleibt, faehrt genauso mit wie
   * einer, der dort von Anfang an lag. Vorher blieb er an seinem Weltplatz
   * stehen, und die Klappe schwenkte unter ihm weg (siehe Ruhe in update).
   */
  private aufsteigen(b: Phaser.Physics.Arcade.Image): (typeof this.traeger)[number] | null {
    const r = b.displayHeight / 2;
    for (const t of this.traeger) {
      const u = liegtAuf(t.deck, this.lageVon(t.bild), b.x, b.y, r);
      if (u === null) continue;
      const p = inWelt(this.lageVon(t.bild), u, ruhelage(t.deck, u, r));
      b.setPosition(p.x, p.y);
      b.setData("traeger", t.name).setData("u", u).setData("vu", 0);
      return t;
    }
    return null;
  }

  /** Die Leisten dorthin, wo ihr Deck gerade steht - und so gedreht. */
  private leistenSetzen(): void {
    for (const t of this.traeger) {
      const lage = this.lageVon(t.bild);
      for (const l of t.leisten) {
        const p = inWelt(lage, l.u, l.v);
        l.bild.setPosition(p.x, p.y).setRotation(lage.winkel);
      }
    }
  }

  /**
   * MITFAHREN (R6) - jeder liegende Ball auf Klappe oder Kahn, jeden Takt.
   *
   * Er merkt sich nur, wo am Deck er liegt (u) und wie schnell er dort
   * rollt (vu); seine Weltlage folgt aus der Lage der Unterlage. Dreht er
   * sich, dann mit dem Deck UND um das, was er rollt - ein Ball, der
   * rutscht statt rollt, sieht aus wie ein Bild, das verschoben wird.
   *
   * Zum gelagerten Ende rollt er nur bis an den Anschlag (rollen). Rollt
   * er ueber ein FREIES Ende, ist er kein Kind mehr: Er wird geweckt wie
   * von einem Stoss und bekommt die Geschwindigkeit mit, die er hatte. Ab
   * da rechnet Arcade. Heute kommt das nicht vor - der Kahn neigt sich
   * nie, die Klappe hebt ihr freies Ende -, aber ein Deck, das sich
   * andersherum dreht, soll nicht einen Ball in der Luft halten.
   */
  private mitfahren(vorher: Map<string, TraegerLage>, dt: number): void {
    this.leistenSetzen();
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const name = b.getData("traeger") as string | undefined;
      if (!name) continue;
      const t = this.traeger.find((x) => x.name === name)!;
      const jetzt = this.lageVon(t.bild), alt = vorher.get(name)!;
      const r = b.displayHeight / 2;
      const uAlt = b.getData("u") as number;
      const { u, vu } = rollen(t.deck, uAlt, b.getData("vu") as number, jetzt.winkel, dt, r);
      if (abgerollt(t.deck, u)) {
        const kante = Math.min(Math.max(u, t.deck.links), t.deck.links + t.deck.breite);
        const v = ruhelage(t.deck, kante, r);
        const p = inWelt(jetzt, kante, v);
        b.setPosition(p.x, p.y);
        const w = abwurf(alt, jetzt, kante, v, vu, dt);
        this.ballWecken(b);
        (b.body as Phaser.Physics.Arcade.Body).setVelocity(w.vx, w.vy);
        continue;
      }
      const p = inWelt(jetzt, u, ruhelage(t.deck, u, r));
      b.setPosition(p.x, p.y);
      b.rotation += (u - uAlt) / r + (jetzt.winkel - alt.winkel);
      b.setData("u", u).setData("vu", vu);
    }
  }

  /**
   * EIN BALL VERLAESST SEINE UNTERLAGE - geweckt, angestossen, getreten.
   *
   * Ab hier rechnet Arcade, und Arcade kennt nur den KOERPER der Unterlage,
   * nicht ihr Bild. Am Bug des Kahns liegt der Ball auf der Bordwand, 14 px
   * unter dem Koerper, der fuer die Ladung bemessen ist. So tief darin
   * trennt Arcade nicht mehr: Mehr Ueberlappung als Bewegung plus
   * OVERLAP_BIAS (4 px) gilt als eingebettet und wird uebergangen - ein
   * angestossener Ball (130 px/s Hub, 4 px Scheitel) fiele durch den Kahn
   * ins Wasser. Darum kommt er vorher auf den Koerper. Das ist ein Sprung
   * von 14 px im Augenblick des Stosses; im Stoss selbst geht er unter.
   *
   * Nur noch der Kahn braucht das. Auf der Klappe lag der Koerper bis zum
   * 18.12. 11 px ueber den Bohlen, und der Ball sprang genauso; seit der
   * Koerper auf den Bohlen beginnt (GELAENDER in regeln-kulisse.mjs), liegt
   * der Ball auf ihm, und die Bedingung unten greift dort nicht mehr. Beim
   * Kahn waere dasselbe zu tun - ein Koerper, der der Bordwand folgt statt
   * der Ladung -, aber dort steht auch der Wolf auf der Ladungshoehe, und
   * das ist eine eigene Entscheidung.
   */
  private absteigen(b: Phaser.Physics.Arcade.Image): void {
    const name = b.getData("traeger") as string | undefined;
    if (!name) return;
    b.data.remove(["traeger", "u", "vu"]);
    const kb = this.traeger.find((t) => t.name === name)!.koerper.body as
      Phaser.Physics.Arcade.StaticBody;
    const r = b.displayHeight / 2;
    if (kb.enable && b.x > kb.x && b.x < kb.right && b.y + r > kb.y) b.y = kb.y - r;
  }

  /**
   * Ins Wasser gefallen.
   *
   * Zurueck geht es an den Anfang des Abschnitts, in dem der Sturz passiert
   * ist - nicht an den Levelanfang. Wer am letzten Kanal scheitert, soll den
   * Kanal noch einmal versuchen duerfen und nicht das ganze Level.
   */
  /**
   * VERSTOESSE GEGEN DIE AUFLAGE-REGEL - LAUT (ADR 0030).
   *
   * Die Szene korrigiert nichts still: Ein Teil, das nicht steht, steht da,
   * wo die Regel es hinrechnet, und wird gemeldet - in der Konsole mit dem
   * Grund und im Entwicklungsbau als roter Rahmen um das Bild. Wer ein
   * Teil im Level verschiebt, sieht es also sofort an der Stelle, nicht
   * erst in einem Werkzeug. Bekannte Ausnahmen (AUSNAHMEN) bekommen eine
   * Warnung und keinen Rahmen: Sie sind gewusst, aber nicht vergessen.
   *
   * Die Konsole nur einmal je Seitenaufruf - Messungen starten die Szene
   * hunderte Male neu, und dieselbe Liste hundertmal hilft niemandem. Und nur
   * im Entwicklungsbau: Eltern, die das Spiel ausprobierten, fanden die
   * Meldungen in der Konsole der ausgelieferten Seite (ADR 0070).
   * Jeder Bau prueft die Regel ohnehin vorher (npm run level:pruefen).
   */
  private auflageMelden(platz: Platzierung, masse: Teile): void {
    const verstoesse = platz.teile.filter((p) => p.verstoss && !p.ausnahme);
    if (import.meta.env.DEV && !auflageGemeldet) {
      auflageGemeldet = true;
      for (const p of verstoesse)
        console.error(`Auflage-Regel: ${p.tabelle} ${p.nr} - ${p.verstoss}`);
      for (const a of platz.verwaist)
        console.error(`Auflage-Regel: Ausnahme ${a.tabelle} bei ${a.x} hat keinen Verstoss `
          + `(mehr) und gehoert weg - "${a.grund}"`);
      for (const p of platz.teile.filter((t) => t.ausnahme))
        console.warn(`Auflage-Regel, bekannte Ausnahme: ${p.verstoss} - ${p.ausnahme}`);
      for (const p of platz.teile.filter((t) => t.faehrtMit))
        console.info(`Auflage-Regel: ${p.name} ${p.nr} bei ${p.x} ${p.faehrtMit}`);
    }
    if (!import.meta.env.DEV) return;
    for (const p of verstoesse) {
      const t = masse[p.name];
      const b = t?.breite ?? W.KACHEL, h = t?.hoehe ?? W.KACHEL;
      const y = (p.y ?? W.k(this.level.BODEN_ZEILE)) - h;
      this.add.rectangle(W.k(p.xLinks), y, b, h).setOrigin(0, 0)
        .setStrokeStyle(3, 0xff0000).setDepth(TIEFE_WOLF + 10);
      this.add.text(W.k(p.xLinks), y - 4, `${p.name} ${p.x}: ${p.verstoss}`,
        { fontSize: "12px", color: "#ff0000", backgroundColor: "#ffffffcc",
          wordWrap: { width: Math.max(b, 240) } })
        .setOrigin(0, 1).setDepth(TIEFE_WOLF + 10);
    }
  }

  /**
   * Raus - und WARUM, steht dabei.
   *
   * "Aus!" nach einem Sturz und "Platzverweis!" nach der dritten Karte
   * sind zwei verschiedene Dinge, und wer gerade spielt, soll nicht raten
   * muessen, welches davon ihn erwischt hat. Wer vor ein Auto laeuft, sieht
   * die rote Karte sofort, ohne zwei gelbe davor.
   */
  private aus(grund: TodGrund): void {
    // Zu zweit: Steht noch ein anderer, geht es in die Blase statt vom Platz (ADR 0049).
    if (this.woelfe.length > 1 && this.woelfe.some((z) => z !== this.w && z.lebt)) {
      if (grund === "auto") { this.karteZeigen(true); this.karteFliegt(true, W.TREFFER_BIS_AUS - 1); }
      this.blaseStarten();
      return;
    }
    this.lebt = false;
    this.seitAus = 0;
    this.w.blase = null;
    this.stuerze++;
    this.ausText.setText(grund === "auto" ? "Platzverweis!\nErst warten, bis das Auto hält."
      : grund === "gegner" ? "Platzverweis!" : "Aus!").setVisible(true);
    if (grund === "auto") { this.karteZeigen(true); this.karteFliegt(true, W.TREFFER_BIS_AUS - 1); }
    this.melden({ art: "tod", grund });
    this.zaehlen({ art: "tod", kachel: this.wolf.x / W.KACHEL });
    this.steckWache.zuruecksetzen();
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    koerper.setVelocity(0, 0);
    koerper.setAllowGravity(false);
    this.wolf.setAlpha(0.45);
    // Zu zweit: Keiner steht mehr - alle gehen zusammen an die Fahne zurueck.
    for (const z of this.woelfe) if (z !== this.w) {
      z.lebt = false; z.seitAus = 0; z.blase = null;
      const k = z.wolf.body as Phaser.Physics.Arcade.Body;
      k.setVelocity(0, 0);
      k.setAllowGravity(false);
      z.wolf.setAlpha(0.45);
    }
  }

  /** Eine Beruehrung mit einem Gegnerball. */
  private getroffen(ball: Phaser.Physics.Arcade.Image): void {
    // Der Vater kann schon geloescht sein (in die Kabine gelaufen) - dann
    // hat er keine Szene mehr, und seine Daten sind nicht mehr zu fragen.
    const vater = ball.getData("vater") as Phaser.GameObjects.GameObject | undefined;
    const grund = ballGrund(ball.getData("flanke"),
                            vater?.scene ? vater.getData("art") : undefined);
    if (this.treffer(ball.x, grund)) ball.destroy();
  }

  /**
   * EIN TREFFER, egal ob Ball oder Fuchs.
   *
   * Es kostet BAELLE, nicht Leben: Wer zum ersten Mal hineinlaeuft, soll
   * weiterspielen. Aber es soll weh tun, und man soll SEHEN, dass es weh
   * tut - darum fliegen die verlorenen Baelle sichtbar heraus.
   */
  private treffer(vonX: number, grund: TrefferGrund): boolean {
    if (!this.lebt || this.schonfrist > 0 || !this.verwundbar) return false;
    this.schonfrist = W.GEGNER_SCHONFRIST;
    this.taumel = W.TAUMEL_DAUER;

    this.seitAutsch = 0;
    this.treffer_zahl++;
    this.karteZeigen();
    this.karteFliegt(this.treffer_zahl >= W.TREFFER_BIS_AUS, this.treffer_zahl - 1);
    this.melden({ art: "treffer", grund });

    // Der Fuchs, der es war, freut sich - sichtbar und kurz. Ein Keiler
    // hat kein Bild dafuer und jubelt deshalb nicht; vorher bekam er das
    // des Fuchses und blieb danach einer.
    for (const f of this.fuechse.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      if (f.getData("heim") || Math.abs(f.x - vonX) > 80) continue;
      const art = artVon(f);
      if (!art.freut) continue;
      bildWechseln(f, "kulisse", art.freut, art.breite);
      f.setData("freut", this.uhr);
    }

    const verloren = Math.min(this.gefuellt, W.GEGNER_KOSTET);
    const farbe = fuellFarbe(this.gefuellt, this.level.GRENZEN);
    this.gefuellt -= verloren;
    if (verloren > 0) this.schiri.punkteWeg(verloren, this.pokalSchau.umriss, this.uhr, farbe);
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;

    // Die verlorenen Baelle spritzen heraus und sind weg.
    for (let i = 0; i < verloren; i++) {
      const b = this.beute.create(this.wolf.x, koerper.center.y, "kulisse", "ball") as
        Phaser.Physics.Arcade.Image;
      b.setScale(this.masz).setDepth(TIEFE_WOLF + 1).setData("weg", true);
      const bk = b.body as Phaser.Physics.Arcade.Body;
      bk.setImmovable(false).setAllowGravity(true);
      bk.checkCollision.none = true;
      const winkel = -Math.PI * (0.25 + 0.5 * (i + 0.5) / verloren);
      bk.setVelocity(G.cos(winkel) * W.VERLUST_WUCHT * (0.7 + this.zufall() * 0.6),
                     G.sin(winkel) * W.VERLUST_WUCHT * (0.7 + this.zufall() * 0.6));
      bk.setAngularVelocity((this.zufall() * 2 - 1) * W.SCHUSS_DRALL);
    }

    // Der Stoss traegt spuerbar weit - aber nicht mehr ueber eine Kante:
    // Die haelt bewegen() an, solange er taumelt (ADR 0073).
    const weg = Math.sign(this.wolf.x - vonX) || 1;
    koerper.setVelocity(weg * W.GEGNER_RUECKSTOSS, -W.GEGNER_RUECKSTOSS_HOCH);
    this.wolf.setTint(0xff9a8a);
    // Der Wolf geht als Wert mit: Zu zweit ist in einer Sekunde ein anderer dran.
    this.time.delayedCall(W.GEGNER_SCHONFRIST * 1000, (wolf: Phaser.GameObjects.Sprite) => wolf.clearTint(), [this.wolf]);

    // Die dritte Karte ist rot.
    if (this.treffer_zahl >= W.TREFFER_BIS_AUS) this.aus("gegner");
    return true;
  }

  /**
   * DIE KUGEL HAT IHN ERWISCHT (ADR 0090). Kein Treffer: keine Karte, kein
   * Punkt weg, keine Schonfrist. Nur ein Stoss in ihre Richtung, ein Hopser
   * und kurz keine Steuerung. Ueber eine Kante traegt er nicht, weil der Wolf
   * dabei taumelt (ADR 0073, in bewegen).
   */
  private kugelStoss(richtung: 1 | -1): void {
    if (!this.lebt || this.geschafft) return;
    this.taumel = W.BOSSEL_TAUMEL;
    (this.wolf.body as Phaser.Physics.Arcade.Body).setVelocity(richtung * W.BOSSEL_STOSS, -W.BOSSEL_STOSS_HOCH);
    this.melden({ art: "treffer", grund: "kugel-stoss" });
  }

  /**
   * DUCKEN HEISST KLEINER WERDEN, nicht nur anders aussehen.
   *
   * Vorher hielt "hocken" den Wolf bloss an - der Koerper blieb zwei
   * Kacheln hoch, und eine Flanke traf ihn trotzdem. Jetzt schrumpft der
   * Koerper auf 56 %, die Sohle bleibt dabei stehen, wo sie ist.
   *
   * AUFSTEHEN GEHT NUR, WENN PLATZ IST. Ohne diese Abfrage steht man
   * sich durch eine Decke hindurch - heute gibt es keine, aber die
   * Abfrage kostet nichts und die Decke kommt bestimmt.
   */
  private hocken(tief: boolean): void {
    const h = this.koerperH * (tief ? W.HOCKE_ANTEIL : 1);
    const b = this.wolf.body as Phaser.Physics.Arcade.Body;
    b.setSize(this.koerperB, h);
    b.setOffset(this.ankerX - this.koerperB / 2, this.ankerY - h);
    this.geduckt = tief;
  }

  /** Ist ueber dem Kopf Platz zum Aufstehen? */
  private platzZumAufstehen(): boolean {
    const b = this.wolf.body as Phaser.Physics.Arcade.Body;
    const volleHoehe = this.koerperH * this.masz;
    const kopf = b.bottom - volleHoehe;
    for (const k of this.tragend.getChildren()) {
      const t = k.body as Phaser.Physics.Arcade.StaticBody;
      if (!t.enable || b.right < t.left || b.left > t.right) continue;
      if (t.bottom > kopf && t.bottom <= b.top + 2) return false;
    }
    return true;
  }

  /**
   * Was um den Wolf herum liegt - fuer steckGrund(). Liest nur.
   *
   * Gesucht wird in ALLEN festen Koerpern, nicht nur in `tragend`: Die
   * Torschranke ist auch eine Wand, und wer davor steht, soll "wand"
   * lesen und nicht "unbekannt".
   */
  private steckLage(richtung: number): SteckLage {
    const b = this.wolf.body as Phaser.Physics.Arcade.Body;
    const dir = richtung || this.blick;
    const fuss = b.bottom;
    const stehHoehe = this.koerperH * this.masz;
    const vorn = dir > 0 ? b.right : b.left;
    // Eine halbe Kachel vor der Nase: Steht er an der Kante, ist dort nichts.
    const davor = this.wolf.x + dir * (b.width / 2 + W.KACHEL * 0.5);
    let luft: number | null = null, abgrund = true;
    for (const t of this.physics.world.staticBodies) {
      if (!t.enable) continue;
      // Liegt an der Vorderkante an und ragt in die Hoehe eines Stehenden.
      if (vorn >= t.x - 3 && vorn <= t.right + 3
          && t.y < fuss - 1 && t.bottom > fuss - stehHoehe) {
        const l = fuss - t.bottom;
        if (luft === null || l < luft) luft = l;
      }
      // Trittfest davor: hoechstens anderthalb Kacheln ueber der Sohle,
      // beliebig tief darunter. Eine Stufe hinab ist kein Abgrund.
      if (davor >= t.x && davor <= t.right && t.y >= fuss - W.KACHEL * 1.5) abgrund = false;
    }
    return {
      blockiertVorn: dir > 0 ? b.blocked.right || b.touching.right
                             : b.blocked.left || b.touching.left,
      luftUnterHindernis: luft,
      hockHoehe: stehHoehe * W.HOCKE_ANTEIL,
      geduckt: this.geduckt,
      platzZumAufstehen: this.platzZumAufstehen(),
      abgrundVorn: abgrund,
    };
  }

  /** Karten einfaerben: zwei gelbe, dann die rote. */
  private karteZeigen(gleichRot = false): void {
    for (const [i, karte] of this.karten.entries()) {
      const rot = i === W.TREFFER_BIS_AUS - 1;
      const dran = i < this.treffer_zahl || (gleichRot && rot);
      karte.setFillStyle(dran ? (rot ? 0xd6202a : 0xf2c200) : 0x30343c);
      karte.setAlpha(dran ? 1 : 0.4);
    }
  }

  /** Die Karte gross ueber dem Wolf, der gerade dran ist, und dann in ihr Feld `nr` (spiel/schiri.ts). */
  private karteFliegt(rot: boolean, nr: number): void {
    const b = this.wolf.body as Phaser.Physics.Arcade.Body;
    this.schiri.karte(rot, this.aufSchirm(this.wolf.x, b.top - 70), this.karten[nr], this.uhr);
  }

  /** Wo ein Weltpunkt auf dem Bildschirm liegt - allein wie zu zweit (gezoomt). Nur fuer Anzeigen. */
  private aufSchirm(x: number, y: number): { x: number; y: number } {
    if (this.koopKamera) {
      const s = this.koopKamera.sicht();
      return { x: (x - s.x) * s.zoom, y: (y - s.y) * s.zoom };
    }
    const k = this.cameras.main;
    return { x: x - k.scrollX, y: y - k.scrollY };
  }

  /**
   * Der Tritt.
   *
   * Kein Geschoss, sondern Reichweite: Der Wolf tritt, und was in diesem
   * Augenblick vor ihm liegt, fliegt weg. Das ist das, was ein Fussballer
   * tut, und es verlangt, nah heranzugehen - der Tritt hat dadurch einen
   * Preis und ist nicht bloss ein Knopf.
   */
  /**
   * Macht aus einem liegenden Ball einen rollenden.
   *
   * Liegende Baelle schlafen: keine Schwerkraft, unbeweglich. Sonst
   * wuerde das Level sich selbst abbauen - jeder Ball, der auch nur
   * einen Punkt neben seiner Kante sitzt, rollt sonst los, lange bevor
   * ein Spieler in die Naehe kommt. Geweckt wird er erst, wenn ihn
   * etwas anfasst.
   */
  /**
   * Ein Ball ist verloren - und damit Platin fuer diesen Anlauf.
   *
   * Gleich ob er ausgerollt ist, ohne getreten zu werden, oder ob er im
   * Wasser gelandet ist: Platin verlangt, dass JEDER Ball weggetreten
   * wurde. Darum faellt es beim ERSTEN Verlust, sofort und sichtbar -
   * und nicht erst am Tor, wo niemand mehr wuesste, woran es lag.
   */
  private ballVerloren(b: Phaser.Physics.Arcade.Image): void {
    if (!b.getData("weg")) {
      this.platinMoeglich = false;
      this.melden({ art: "fortschritt", grund: "ball-verloren" });
    }
    b.destroy();
  }

  private ballWecken(b: Phaser.Physics.Arcade.Image): void {
    this.absteigen(b);
    const k = b.body as Phaser.Physics.Arcade.Body;
    k.setImmovable(false).setAllowGravity(true);
    k.setBounce(W.BALL_ABPRALL, W.BALL_ABPRALL);
    k.setDragX(W.BALL_REIBUNG);
  }

  /**
   * Der Wolf rempelt einen Ball an: Er rollt weg und die Uhr laeuft.
   *
   * Der Punkt ist damit noch nicht verloren - aber er haengt jetzt
   * daran, dass man dem Ball hinterherkommt und ihn TRITT. Wer einfach
   * weiterlaeuft, verliert ihn.
   */
  private ballAngestossen(b: Phaser.Physics.Arcade.Image): void {
    if (b.getData("weg") || b.getData("angestossen")) return;
    this.ballWecken(b);
    b.setData("angestossen", this.uhr).setData("seit", this.uhr);
    const weg = Math.sign(b.x - this.wolf.x) || this.blick;
    const k = b.body as Phaser.Physics.Arcade.Body;
    k.setVelocity(weg * W.BALL_REMPLER, -W.BALL_REMPLER_HUB);
    k.setAngularVelocity(weg * W.SCHUSS_DRALL * 0.4);
  }

  private tritt(): void {
    const vonX = this.wolf.x + this.blick * 10;
    const inReichweite = (x: number, y: number) => {
      const dx = (x - vonX) * this.blick;
      return dx >= -14 && dx <= W.SCHUSS_WEITE
        && Math.abs(y - this.wolf.y) <= W.SCHUSS_HOEHE;
    };

    /**
     * EIGENE BAELLE: Der Tritt ist das Einsammeln.
     *
     * Sie verschwinden nicht, sie werden WEGGEBALLERT - mit Streuung,
     * damit kein zwei Tritte gleich aussehen, und mit Drall. Wo der Ball
     * landet, ist egal; dass er fliegt, ist der Lohn.
     */
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      if (!b.active || b.getData("weg")) continue;
      if (!inReichweite(b.x, b.y)) continue;
      this.absteigen(b);
      b.setData("weg", true).setData("angestossen", 0);
      this.gefuellt++;
      this.getreten++;
      this.melden({ art: "fortschritt", grund: "ball-getreten" });
      /**
       * Ein getretener Ball ist kein Zaehler, der wegfliegt - er ist ein
       * BALL. Er springt, rollt aus, faellt ins Wasser, und wenn er einen
       * Fuchs trifft, haut er ihn um. Darum bleibt die Kollision AN; nur
       * der Wolf selbst laesst ihn durch, sonst tritt man sich den
       * eigenen Ball sofort wieder vor die Fuesse.
       */
      const koerper = b.body as Phaser.Physics.Arcade.Body;
      koerper.setImmovable(false).setAllowGravity(true);
      koerper.setBounce(W.BALL_ABPRALL, W.BALL_ABPRALL);
      koerper.setDragX(W.BALL_REIBUNG);
      b.setData("seit", this.uhr);
      const streu = () => 1 + (this.zufall() * 2 - 1) * W.SCHUSS_STREUUNG;
      koerper.setVelocity(this.blick * W.SCHUSS_WUCHT * streu(),
                          -W.SCHUSS_HUB * streu());
      koerper.setAngularVelocity(this.blick * W.SCHUSS_DRALL * streu());
    }

    // Koop-Level: der Pass-Ball. Er zaehlt nicht als Ball, er wird zugespielt.
    this.koopStellen?.tritt(this.w.nr, this.uhr, this.blick, inReichweite);

    // GEGNERBAELLE: dasselbe, nur ohne Lohn.
    for (const g of this.gegner.getChildren() as Phaser.Physics.Arcade.Image[]) {
      if (!inReichweite(g.x, g.y)) continue;
      const koerper = g.body as Phaser.Physics.Arcade.Body;
      koerper.checkCollision.none = true;
      koerper.setVelocity(this.blick * W.SCHUSS_WUCHT, -W.SCHUSS_HUB);
      koerper.setAngularVelocity(this.blick * W.SCHUSS_DRALL);
      g.setData("weg", true);
    }
  }

  /**
   * DER TORWART WIRFT DEN GEFANGENEN BALL ZURUECK.
   *
   * Kein Schuss, ein Wurf: hoeher und langsamer als eine Flanke (400
   * statt 700, dazu kraeftiger Hub). Damit bleiben beide Antworten
   * gueltig, die es im Spiel gibt - unterlaufen (ADR 0021) oder
   * volleyen (ADR 0023). Ein Wurf, den man nur erdulden kann, waere
   * kein Gegner, sondern eine Steuer.
   */
  private keilerWirft(keiler: Phaser.Physics.Arcade.Sprite): void {
    const zum = Math.sign(this.wolf.x - keiler.x) || 1;
    const ball = this.gegner.create(keiler.x + zum * 30, keiler.y - W.k(0.6),
      "kulisse", "ball-gegner") as Phaser.Physics.Arcade.Image;
    ball.setScale(this.masz).setDepth(TIEFE_WOLF).setData("vater", keiler);
    const b = ball.body as Phaser.Physics.Arcade.Body;
    b.setCircle(ball.width / 2);
    b.setBounce(W.BALL_ABPRALL, W.BALL_ABPRALL);
    b.setDragX(W.BALL_REIBUNG);
    /**
     * GEZIELT, NICHT GESCHLEUDERT - und zwar aus demselben Grund, aus dem
     * es die Flanke tut.
     *
     * Hier stand erst ein fester Hub. Gemessen aus 3,5 Kacheln: Der Ball
     * kam 98 bis 123 Punkte ueber der Sohle an, der Wolf ist stehend 96 -
     * der Wurf flog also ueber ihn hinweg und war gar keine Bedrohung.
     * Dieselbe Falle, vor der weiter unten schon die Flanke warnt, nur an
     * neuer Stelle.
     *
     * ER ZIELT AUF DEN RUMPF - AUCH AUF EINEN SPRINGENDEN.
     *
     * Ein Fuchs schiesst eine Flanke in den Raum, in dem man STUENDE:
     * Er zielt auf eine feste Standhoehe, und darum ist Ducken dort die
     * Antwort. Ein Torwart haelt den Ball erst 0,75 s in den Haenden -
     * in der Zeit SCHAUT er hin. Dorthin zu werfen, wo man gestanden
     * hat, waere der duemmere Gegner.
     *
     * Darum zielt er auf `wk.center.y`, den tatsaechlichen Rumpf im
     * Augenblick des Wurfs: steht man, kommt der Ball auf Brusthoehe;
     * duckt man sich, kommt er tief; springt man, kommt er hinterher.
     *
     * Das nimmt dem Ducken nichts, es verschiebt nur den Zeitpunkt. Die
     * Haltezeit ist die Ansage, die Flugzeit das Fenster: Wer sich erst
     * bewegt, NACHDEM der Ball fliegt, entkommt ihm - wer vorher zappelt,
     * wirft sich selbst in die Bahn.
     *
     * Ueber den KOERPER, nicht ueber das Bild (der Atlas beschneidet),
     * und KEILER_WURF_HUB bleibt die Obergrenze.
     */
    const wk = this.wolf.body as Phaser.Physics.Arcade.Body;
    const versatz = b.center.y - ball.y;
    b.setVelocity(zum * W.KEILER_WURF_TEMPO, flankenHub(
      this.wolf.x - ball.x, wk.center.y - (ball.y + versatz),
      W.KEILER_WURF_TEMPO, W.SCHWERKRAFT, W.KEILER_WURF_HUB));
    b.setAngularVelocity(zum * W.SCHUSS_DRALL);
  }

  /**
   * EIN GEGNER, DER WEG IST, WIRKT NICHT WEITER.
   *
   * Die Baelle eines besiegten Fuchses rollten vorher munter weiter und
   * trafen noch, als er laengst in der Kabine war. Sie gehen jetzt mit
   * ihm - und zwar sichtbar: Sie schrumpfen weg, statt zu verschwinden,
   * sonst wirkt es wie ein Aussetzer.
   *
   * GESCHRUMPFT WIRD IM SPIELTAKT, nicht mit einem Tween. Phasers Tweens
   * rechnen mit der Wanduhr (TweenManager.getDelta liest Date.now), nicht
   * mit dem Bildabstand: Im Schnelllauf schrumpfte ein Ball darum je nach
   * Rechnerlast ueber hundert Bilder oder ueber drei - und solange er
   * schrumpft, aendert sich mit der Groesse auch sein Koerper. Derselbe
   * Lauf war damit nicht derselbe Lauf, und ein Spielstand haette den
   * halben Tween nicht treu sichern koennen. Jetzt steht der Beginn in den
   * Daten des Balls und laeuft mit `uhr` - beim Spielen sieht es gleich aus.
   */
  private baelleEinsammeln(fuchs: Phaser.Physics.Arcade.Sprite): void {
    for (const g of this.gegner.getChildren() as Phaser.Physics.Arcade.Image[]) {
      if (g.getData("vater") !== fuchs || g.getData("schwindet") !== undefined) continue;
      (g.body as Phaser.Physics.Arcade.Body).checkCollision.none = true;
      g.setData("schwindet", this.uhr);
    }
  }

  /**
   * Die oberste tragende Kante bei x, deren Oberkante zwischen vonY und
   * bisY liegt - oder null, wenn in dem Fenster nichts ist.
   *
   * Ein Fenster und keine Richtung, weil beide Faelle gebraucht werden:
   * nach UNTEN suchen heisst "kann ich da weiterlaufen?", nach OBEN
   * suchen heisst "ist das eine Stufe, die ich schaffe?". Mit nur einer
   * Suchrichtung fand der Fuchs die Stufe nie, vor der er stand.
   */
  private kanteBei(x: number, vonY: number, bisY: number): number | null {
    let beste: number | null = null;
    for (const k of this.tragend.getChildren()) {
      const b = k.body as Phaser.Physics.Arcade.StaticBody;
      if (!b.enable || x < b.left || x > b.right) continue;
      if (b.top < vonY || b.top > bisY) continue;
      if (beste === null || b.top < beste) beste = b.top;
    }
    return beste;
  }

  /** Ein weggetretener Ball erwischt einen Fuchs. */
  private ballTrifftFuchs(ball: Phaser.Physics.Arcade.Image,
                          fuchs: Phaser.Physics.Arcade.Sprite): void {
    if (!ball.getData("weg") || fuchs.getData("heim")) return;
    const bk = ball.body as Phaser.Physics.Arcade.Body;
    // Ein ausgerollter Ball haut niemanden mehr um.
    if (G.hypot(bk.velocity.x, bk.velocity.y) < W.BALL_HAUT_UM_AB) return;
    /**
     * EIN TORWART FAELLT NICHT UM - ER FAENGT.
     *
     * Das ist sein ganzer Zweck: Wer ihn nur beschiesst, kommt nicht an
     * ihm vorbei. Der Ball kostet dabei KEINE Punkte, denn gezaehlt wird
     * beim Tritt (siehe tritt). Der Fang kostet Stellung, nicht
     * Waehrung - sonst waere er doppelt bestrafend und man wuerde ihn
     * einfach meiden, statt ihn anzugehen.
     */
    if (fuchs.getData("art") === "keiler") {
      if (fuchs.getData("faengt")) return;          // haelt schon einen
      ball.destroy();
      fuchs.setData("faengt", this.uhr);
      bildWechseln(fuchs, "kulisse", artVon(fuchs).fang!, artVon(fuchs).breite);
      fuchs.setFlipX(this.wolf.x < fuchs.x);        // Vorlage schaut rechts
      return;
    }
    this.gefuellt += W.FUCHS_WERT;
    fuchs.setData("heim", this.uhr).setData("freut", 0);
    bildWechseln(fuchs, "kulisse", artVon(fuchs).aua, artVon(fuchs).breite);
    fuchs.setFlipX(bk.velocity.x > 0);
    this.baelleEinsammeln(fuchs);
    (fuchs.body as Phaser.Physics.Arcade.Body)
      .setVelocityX(Math.sign(bk.velocity.x) * W.FUCHS_FLUCHT);
  }

  /**
   * Der Wolf beruehrt einen Fuchs.
   *
   * VON OBEN ist es ein Kopfsprung: Der Fuchs haelt sich den Kopf, rennt
   * in die Kabine und kommt nicht wieder. Von der SEITE kostet es, wie
   * ein Gegnerball.
   */
  private fuchsBeruehrt(fuchs: Phaser.Physics.Arcade.Sprite): void {
    if (!this.lebt || fuchs.getData("heim")) return;
    // Waehrend er sich den Kopf haelt, zaehlt kein zweiter Treffer:
    // Sonst gingen beide Kopfspruenge in EINEM Sprung durch - gemessen
    // sprang der Zaehler in einem Anlauf von 0 auf 2 - und der Keiler
    // waere so stark wie ein Fuchs, nur mit mehr Punkten.
    if (this.uhr < ((fuchs.getData("rappeltBis") as number) ?? 0)) return;
    const w = this.wolf.body as Phaser.Physics.Arcade.Body;
    const f = fuchs.body as Phaser.Physics.Arcade.Body;
    // Von oben: Der Wolf faellt, und seine Fuesse sind ueber der Mitte
    // des Fuchses. Beides zusammen - sonst zaehlt jedes Streifen im
    // Fallen als Treffer.
    const vonOben = w.velocity.y > 40 && w.bottom < f.top + f.height * 0.5;
    if (vonOben) {
      const keiler = fuchs.getData("art") === "keiler";
      /**
       * DER KEILER STEHT NACH DEM ERSTEN KOPFSPRUNG WIEDER AUF.
       *
       * Er ist der staerkere Gegner; dass er genauso faellt wie ein
       * Fuchs, nahm ihm genau das. Der erste Treffer bringt ihn nur aus
       * der Fassung - danach ist er SAUER: schneller, aufmerksamer, und
       * er wirft von sich aus statt nur zu fangen. Erst der zweite
       * Kopfsprung legt ihn um.
       */
      if (keiler) {
        const schon = ((fuchs.getData("treffer") as number) ?? 0) + 1;
        fuchs.setData("treffer", schon);
        if (schon < W.KEILER_TREFFER) {
          fuchs.setData("sauer", true).setData("faengt", 0)
               .setData("stutzt", 0);
          bildWechseln(fuchs, "kulisse", artVon(fuchs).aua, artVon(fuchs).breite);
          fuchs.setData("rappeltBis", this.uhr + 0.5);
          this.gefuellt += W.KEILER_ANSTOSS;
          this.baelleEinsammeln(fuchs);
          w.setVelocityY(-W.KOPFSPRUNG_ABPRALL);
          return;
        }
      }
      // EIN BESIEGTER FUCHS BRINGT VIER BAELLE. Ein Treffer kostet fuenf.
      // Die Rechnung sagt damit klar, was sich lohnt: angreifen.
      this.gefuellt += keiler ? W.KEILER_WERT : W.FUCHS_WERT;
      fuchs.setData("heim", this.uhr).setData("faengt", 0);
      bildWechseln(fuchs, "kulisse", artVon(fuchs).aua, artVon(fuchs).breite);
      f.setVelocityX(W.FUCHS_FLUCHT);
      // NICHT die Kollision abschalten - sonst faellt er durch den Boden,
      // statt in die Kabine zu laufen. Dass er den Wolf nicht mehr
      // beruehrt, erledigt die Abfrage auf "heim" am Anfang.
      fuchs.setFlipX(true);
      this.baelleEinsammeln(fuchs);
      w.setVelocityY(-W.KOPFSPRUNG_ABPRALL);
      return;
    }
    this.treffer(fuchs.x, beruehrGrund(fuchs.getData("art")));
  }

  /**
   * DER WOLF KOMMT NUR AN EINER STELLE INS SPIEL.
   *
   * Das war erst zweimal verteilt - einmal hier fuer den Rettungspunkt,
   * einmal in der Botprobe fuer den Anlaufpunkt. Die zweite Fassung
   * vergass, die SCHWERKRAFT wieder einzuschalten, die `aus()` beim
   * Ausscheiden abgeschaltet hatte: Der Wolf stand in der Luft.
   *
   * Aufgefallen ist es nicht einer Messung, sondern dem Zuschauen. Eine
   * Probe, die unter anderen Regeln startet als ein Mensch, misst nicht
   * das Spiel - sie misst sich selbst. Darum gibt es dafuer jetzt genau
   * eine Stelle.
   */
  private einsetzen(kachel: number): void {
    /*
     * Hier stand einmal `schleifeWecken()` als Notbremse. Das war selbst ein
     * Fehler: Phasers `wake()` fuehrt SOFORT einen Schritt mit Browserzeit
     * aus (TimeStep.wake -> tick). Jeder Botlauf begann damit mit einem Bild
     * unbestimmter Laenge - die Uhr, der Kahn und die Klappe liefen bei
     * jedem Lauf um ein paar Millisekunden anders. Und nach jedem Sturz, der
     * ueber `zurueck()` hierher fuehrt, lief die Browserschleife mitten im
     * Schnelllauf wieder mit: doppelt geschaltet, wie vor dem 17.12.
     *
     * Gefunden am 18.12. mit der Gleichlauf-Pruefung: Wolf und Physik
     * bitgleich, Uhr nicht. Die Notbremse sitzt jetzt am ENDE jedes
     * Messlaufs (`messlauf`, finally) und vor jeder angekuendigten Messung.
     */
    const koerper = this.wolf.body as Phaser.Physics.Arcade.Body;
    /**
     * AUF DEN TRITT SETZEN, DER DORT WIRKLICH LIEGT.
     *
     * Vorher ging es immer auf BODEN_ZEILE. Bei jeder Kachel, deren Tritt
     * hoeher liegt, landete der Wolf damit im Leeren und starb im selben
     * Augenblick - gemessen wurde dann nicht die Stelle, sondern das
     * Einsetzen. Aufgefallen ist es, weil eine Messung ab Kachel 56,73
     * (Tritt auf Zeile 11,85) fuer jede Tastenfolge "gestorben, weitestens
     * 56,73, keine Landung" meldete.
     */
    this.schraege = null;
    if (this.schraegenTritt) (this.schraegenTritt.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    this.wolf.setRotation(0);
    const x = W.k(kachel);
    let oben: number | null = null;
    for (const b of this.physics.world.staticBodies) {
      if (!b.enable) continue;
      if (x < b.x || x > b.x + b.width) continue;
      if (oben === null || b.y < oben) oben = b.y;
    }
    this.wolf.setPosition(x, (oben ?? W.k(this.level.BODEN_ZEILE)) - 4);
    // Zu zweit kann er aus der Blase kommen; dort war sein Koerper aus und
    // braucht seine Lage neu, sonst kaeme der alte Fallschritt dazu (koerperNachziehen).
    if (!koerper.enable) { koerper.enable = true; this.koerperNachziehen(koerper); }
    // Wer neu steht, ist in keiner Blase mehr. Sonst bliebe eine alte Blase an
    // ihm haengen und zoege mit ihm bis zur naechsten Fahne mit (Online, 29.12.).
    this.w.blase = null;
    koerper.setVelocity(0, 0);
    koerper.setAllowGravity(true);
    this.wolf.setAlpha(1);
    this.ausText.setVisible(false);
    this.lebt = true;
    this.seitBoden = 99;
    this.seitAbsprung = null;
    this.seitAus = 0;
    // Die Karten gelten fuer einen Anlauf, nicht fuers ganze Spiel -
    // sonst waere der dritte Treffer das Ende statt ein Rueckschritt.
    this.treffer_zahl = 0;
    this.taumel = 0;
    this.schonfrist = 0;
    this.hocken(false);
    this.karteZeigen();
    // Dem Bot sagen, dass er neu steht - sonst haelt er den ganzen Weg
    // zurueck fuer Stillstand und zuckt rueckwaerts.
    this.bot?.versetzt();
  }

  private zurueck(): void {
    // Zurueck an die zuletzt GEHOLTE Fahne - nicht an die naechstgelegene.
    // Zu zweit kommt Spieler 2 etwas dahinter hin.
    const von = { x: this.wolf.x, y: this.wolf.y };
    this.einsetzen(einsetzKachel(this.level.RETTUNG[this.letzteRettung]!, this.w.nr));
    // Den Weg dorthin zeigen - wer ploetzlich woanders steht, soll sehen, warum und wohin (ADR 0069).
    this.schiri.zurueck(von, { x: this.wolf.x, y: this.wolf.y }, this.fahnen[this.letzteRettung]?.bild, this.uhr);
  }

  /**
   * DIE EINZIGE STELLE, AN DER DAS SPIEL NACH EINER TASTE FRAGT.
   *
   * Genau darum laesst sich hier ein Bot anschliessen, ohne irgendwo
   * sonst etwas zu aendern: Laeuft er, antwortet er; laeuft er nicht,
   * antwortet die Tastatur. Das Spiel merkt den Unterschied nicht - und
   * das ist die Voraussetzung dafuer, dass gilt, was der Bot findet.
   */
  private gedrueckt(k: Taste): boolean {
    // Online fuehrt spiel/fern-spiel.ts R, Enter und Esc aus, fuer beide Geraete. Die
    // Szene selbst darf sie nie nehmen: Am Ziel wacht Phasers Schleife beim Szenenwechsel
    // auf, und eine noch gehaltene Taste startete hier ein Level ohne die Sitzung (ADR 0076).
    if (VERLAESST.has(k)) return !this.bot?.aktiv && !this.fern
      && (this.tasten[k as Laufende].some(t => t.isDown) || !!this.touchKnoepfe?.befehl(k as Laufende));
    return this.eingabe(this.w.nr)[k as Schalter];
  }

  /** Was Spieler `nr` gerade will - vom Bot, wenn er faehrt, sonst von den Geraeten. */
  private eingabe(nr: number): Eingabe {
    if (nr === 0 && this.bot?.aktiv) return this.bot.tasten;
    // Faehrt der Bot, spielt auch Spieler 2 nach der Folge, nicht nach der Tastatur.
    if (nr === 1 && this.bot?.aktiv) return this.bot.tastenZwei;
    return this.spieler[nr]?.lesen() ?? KEINE_EINGABE;
  }

  /** Die Welt, wie der Bot sie braucht. */
  private botWelt() {
    return {
      wolf: this.wolf,
      statisch: [...this.physics.world.staticBodies] as Phaser.Physics.Arcade.StaticBody[],
      baelle: this.beute.getChildren() as Phaser.Physics.Arcade.Image[],
      gegner: this.fuechse.getChildren() as Phaser.Physics.Arcade.Sprite[],
      zielX: W.k(this.level.STADION.x) + 200,
      lebt: this.lebt, geschafft: this.geschafft,
      gefuellt: this.gefuellt, treffer: this.treffer_zahl,
      stuerze: this.stuerze, uhr: this.uhr,
      baelleGesamt: this.baelleGesamt, getreten: this.getreten,
      platinMoeglich: this.platinMoeglich,
      zufall: this.zufall,
    };
  }

  /**
   * Bot anwerfen. Nur fuer die Probe gedacht, nicht fuers Spielen.
   *
   * `modus` sagt, WAS er will; `koennen` sagt, wie gut er es trifft.
   * Beides getrennt, damit man hinterher unterscheiden kann, ob eine
   * Stelle unklar war oder nur schwer.
   */
  botStarten(modus: Modus = "durchkommen",
             koennen: keyof typeof KOENNEN = "maschine"): string {
    this.bot ??= new BotFahrer();
    this.bot.starten(this.botWelt(), { ...STANDARD, modus, ...KOENNEN[koennen] });
    return `Bot laeuft - ${modus}, Koennen ${koennen}`;
  }

  botAnhalten(): Record<string, unknown> | string {
    if (!this.bot) return "kein Bot";
    const b = this.bot.bericht();
    this.bot.anhalten();
    return b;
  }

  botBericht(): Record<string, unknown> | string {
    return this.bot ? this.bot.bericht() : "kein Bot";
  }

  /**
   * Eine Stelle so oft anfahren, bis klar ist, wie eng sie ist.
   *
   * Der Wolf wird dafuer an den Anlaufpunkt versetzt - mit Schonfrist,
   * damit nicht ein Gegner das Ergebnis macht, den es bei der naechsten
   * Stellung nicht gibt. Gemessen werden soll die STELLE, nicht der Tag.
   */
  /**
   * EINE EINZELNE STELLE NACHFAHREN UND AUFSCHREIBEN, WO ER LANDET.
   *
   * Die Kampagne zaehlt nur, wie oft es klappte. Warum es klappte, steht
   * nicht darin - und ohne das bleibt jede Erklaerung eine Behauptung.
   * Diese Spur schreibt Bild fuer Bild mit, wo der Wolf war, und meldet
   * jede Landung: so sieht man, ob er auf dem Trittchen aufsetzt oder
   * darueber hinwegfliegt.
   */
  /**
   * EIN DREHBUCH ABSPIELEN - ist die Stelle ueberhaupt zu schaffen?
   *
   * Der Bot entscheidet hier nichts; er drueckt eine feste Folge. Scheitert
   * auch das, liegt es am Level. Klappt es, liegt es am Bot - und dann sagt
   * die Streuung ueber verschobene Zeitpunkte, wieviel Spielraum ein Mensch
   * an dieser Stelle hat.
   */
  private async botDrehbuchKern(kachel: number, schritte: Array<{ ab: number; tasten: string[] }>,
                    sekunden = 4, zielKachel = 188,
                    echtzeit = false): Promise<Record<string, unknown>> {
    this.bot ??= new BotFahrer();
    this.bot.buchLeeren();
    this.einsetzen(kachel);
    this.schonfrist = 99;
    const SCHRITT = 1 / 60;
    // Nur beim Schnelllauf. In Echtzeit SOLL die Schleife takten.
    if (!echtzeit) this.schleifeSchlafen();
    if (!echtzeit)
      for (let i = 0; i < 9; i++) { this.botTakt += SCHRITT * 1000; this.sys.step(this.botTakt, SCHRITT * 1000); }
    const w0 = this.botWelt();
    this.bot.starten(w0, STANDARD);
    this.bot.drehbuchSetzen(schritte);
    const stuerzeVorher = w0.stuerze;
    const landungen: number[] = [];
    let warBoden = true, ende = "laeuft", weitestens = kachel;
    const n = Math.round(sekunden / SCHRITT);
    for (let i = 0; i < n; i++) {
      /**
       * ECHTZEIT heisst: NICHT selbst takten. Das Spiel laeuft dann mit
       * seinem eigenen Bildtakt weiter, und man kann zusehen. Gemessen
       * wird so nicht (dafuer ist der Schnelllauf da) - vorgefuehrt schon.
       */
      if (echtzeit) {
        await new Promise<void>((r) => setTimeout(r, SCHRITT * 1000));
      } else {
        this.botTakt += SCHRITT * 1000;
        this.sys.step(this.botTakt, SCHRITT * 1000);
      }
      const w = this.botWelt();
      const k = w.wolf.body as Phaser.Physics.Arcade.Body;
      const boden = k.blocked.down || k.touching.down;
      const x = +(w.wolf.x / W.KACHEL).toFixed(2);
      if (x > weitestens) weitestens = x;
      if (boden && !warBoden) landungen.push(x);
      warBoden = boden;
      if (w.stuerze > stuerzeVorher) { ende = "gestorben"; break; }
      if (x >= zielKachel) { ende = "geschafft"; break; }
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    this.bot.drehbuchSetzen(null);
    this.bot.anhalten();
    this.schonfrist = 0;
    this.schleifeWecken();
    return { ende, landungen, weitestens };
  }

  /**
   * DIE SPIELSCHLEIFE ANHALTEN, SOLANGE DIE MESSUNG SELBST TAKTET.
   *
   * Beim Schnelllauf ruft die Messung `sys.step` auf - aber die Schleife
   * des Browsers taktet dieselbe Szene weiter. Die Szene bekam also beide
   * Takte, und wie viele echte Bilder dazwischenrutschen, haengt an der
   * Wanduhr: an der Rechnerlast, am Kopfloslaufen, am Zufall.
   *
   * Das war nicht nur Rauschen. Im Gesamtdurchlauf kam derselbe
   * Markensatz einmal bis Kachel 81,6 und einmal nur bis 21,1 - der Kahn
   * stand woanders, die Klappe hing anders, die Gegner hatten sich anders
   * entschieden. Eine Messung, die sich so widerspricht, sagt nichts.
   *
   * Geweckt wird IMMER, auch wenn der Lauf abstuerzt - eine schlafende
   * Schleife laesst das Spiel sonst eingefroren zurueck.
   */
  private schleifeSchlaeft = false;
  private schleifeSchlafen(): void {
    const l = (this.game as unknown as { loop?: { sleep?: () => void } }).loop;
    if (l?.sleep && !this.schleifeSchlaeft) { l.sleep(); this.schleifeSchlaeft = true; }
  }
  private schleifeWecken(): void {
    const l = (this.game as unknown as { loop?: { wake?: () => void } }).loop;
    if (l?.wake && this.schleifeSchlaeft) { l.wake(); this.schleifeSchlaeft = false; }
  }

  /**
   * EIN DURCHLAUF DURCH DAS GANZE LEVEL, mit Ausloesern an Stellen.
   *
   * Rechts wird gehalten, und wo eine Kachelmarke ueberschritten wird,
   * faellt der Sprung - genau einmal je Marke. Das ist der Unterschied zum
   * Drehbuch: Eine Zeitmarke verschiebt sich, sobald irgendetwas den Lauf
   * aufhaelt, und danach sitzt jeder folgende Sprung falsch. Eine
   * Stellenmarke bleibt richtig.
   *
   * Zurueckgegeben wird nicht nur, OB er ankam, sondern WO er stecken
   * blieb und welche Marken bis dahin gegriffen haben - daraus sucht der
   * naechste Durchlauf weiter.
   */
  private async botLaufKern(kachel: number,
                marken: Array<{ beiX: number; halten: number; art?: string }>,
                sekunden = 90, zielKachel = this.level.LEVEL_BREITE - 4,
                echtzeit = false, tempo = 1,
                verwundbar = true): Promise<Record<string, unknown>> {
    this.bot ??= new BotFahrer();
    this.bot.buchLeeren();
    this.einsetzen(kachel);
    /**
     * VERWUNDBAR, ausser es wird ausdruecklich anders verlangt.
     *
     * Hier stand `schonfrist = 99` - uebernommen aus der Stellenmessung,
     * wo es richtig ist. In einem Durchlauf hiess es: kein einziger
     * Gegnertreffer, das ganze Level lang. Der Bot spielte ein anderes
     * Spiel als ein Mensch, und jede Weite war nur fuer das Gelaende wahr.
     */
    this.verwundbar = verwundbar;
    this.schonfrist = 0;
    const SCHRITT = 1 / 60;
    /**
     * DIE SCHLEIFE SCHLAEFT IMMER - auch wenn zugesehen wird.
     *
     * Gezeichnet wird trotzdem, naemlich selbst: `game.step` fuehrt die
     * Aktualisierung UND das Bild aus. Damit ist auch der sichtbare Lauf
     * wiederholbar, und `tempo` sagt, wie viele Spielschritte auf ein
     * Bild kommen - tempo 1 ist Normalgeschwindigkeit, tempo 4 ist
     * viermal so schnell, bei denselben 60 Bildern je Sekunde.
     */
    this.schleifeSchlafen();
    for (let i = 0; i < 9; i++) { this.botTakt += SCHRITT * 1000; this.sys.step(this.botTakt, SCHRITT * 1000); }
    // Erst NACH dem Anlauf leeren: Bild 1 ist der erste Schritt, den der
    // Lauf selbst taktet - derselbe Zaehler wie seine Schleife (i + 1).
    this.ereignisbuchLeeren();
    let seitBild = 0;
    const w0 = this.botWelt();
    this.bot.starten(w0, STANDARD);
    const sort = [...marken].sort((a, b) => a.beiX - b.beiX)
                            .map((m) => ({ ...m, art: m.art ?? "springen",
                                           rest: 0, benutzt: false }));
    const stuerzeVorher = w0.stuerze;
    const pruefsummen: string[] = [];
    let trefferBisher = w0.treffer, trefferZahl = 0;
    const landungen: number[] = [];
    let warBoden = true, ende = "laeuft", weitestens = kachel;
    /** Wo er zuletzt FESTEN BODEN hatte - nicht wo er zuletzt in der Luft war. */
    let letzterBoden = kachel, steht = 0;
    const n = Math.round(sekunden / SCHRITT);
    for (let i = 0; i < n; i++) {
      const w = this.botWelt();
      const k = w.wolf.body as Phaser.Physics.Arcade.Body;
      const boden = k.blocked.down || k.touching.down;
      const x = +(w.wolf.x / W.KACHEL).toFixed(2);

      /**
       * Die Tasten fuer diesen Takt: rechts halten, Marken abarbeiten.
       *
       * NICHT NUR SPRINGEN. Bei 136 haengt ein Tritt 1,17 Kacheln ueber
       * dem Boden, und darunter bleibt zu wenig Luft fuer einen stehenden
       * Wolf - er lief von unten dagegen und blieb bei 135,6 stehen. Mit
       * nur einer Taste im Vorrat war das nicht zu loesen, und das
       * Werkzeug haette "geht nicht" gemeldet, wo ein Mensch sich einfach
       * duckt. Geduckt laeuft er weiter, nur langsamer (HOCKE_TEMPO).
       */
      // SCHIESSEN als Marke, damit ein Lauf einen Ball an einer Stelle
      // treten kann - ohne ihn traf der Durchlauf jeden Ball nur mit dem
      // Koerper, und "ball-getreten" kam in keinem Botlauf je vor.
      let springen = false, hocken = false, schiessen = false;
      for (const m of sort) {
        if (!m.benutzt && x >= m.beiX) { m.benutzt = true; m.rest = m.halten; }
        if (m.rest > 0) {
          m.rest -= SCHRITT;
          if (m.art === "hocken") hocken = true;
          else if (m.art === "schiessen") schiessen = true;
          else springen = true;
        }
      }
      this.bot.tastenSetzen({ rechts: true, springen, hocken, schiessen });

      this.botTakt += SCHRITT * 1000;
      if (echtzeit && ++seitBild >= tempo) {
        // Ein Bild, dann die Uhr abwarten. Je groesser tempo, desto mehr
        // Spielschritte liegen zwischen zwei Bildern.
        seitBild = 0;
        this.game.step(this.botTakt, SCHRITT * 1000);
        await new Promise<void>((r) => setTimeout(r, SCHRITT * 1000));
      } else {
        this.sys.step(this.botTakt, SCHRITT * 1000);
      }
      const w2 = this.botWelt();
      const x2 = +(w2.wolf.x / W.KACHEL).toFixed(2);
      if (x2 > weitestens) weitestens = x2;
      if (this.pruefTakt > 0 && (i + 1) % this.pruefTakt === 0)
        pruefsummen.push(this.zustandsPruefsumme());
      if (w2.treffer > trefferBisher) trefferZahl += w2.treffer - trefferBisher;
      trefferBisher = w2.treffer;
      if (boden) { letzterBoden = x2; if (Math.abs(x2 - x) < 0.01) steht += SCHRITT; else steht = 0; }
      if (boden && !warBoden) landungen.push(x2);
      warBoden = boden;
      if (w2.stuerze > stuerzeVorher) { ende = "gestorben"; break; }
      if (w2.geschafft || x2 >= zielKachel) { ende = "geschafft"; break; }
      /**
       * FESTGEFAHREN IST AUCH EIN ENDE. Wer drei Sekunden lang rechts
       * haelt und sich nicht bewegt, steht vor einer Wand - das als
       * "laeuft noch" zu zaehlen kostet nur Zeit und sagt nichts.
       */
      if (steht > 3) { this.steckenFesthalten(1); ende = "steckt"; break; }
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    this.bot.tastenSetzen(null);
    this.bot.anhalten();
    this.schonfrist = 0;
    this.verwundbar = true;
    this.schleifeWecken();
    return { ende, weitestens, letzterBoden: +letzterBoden.toFixed(2),
             landungen, gegriffen: sort.filter((m) => m.benutzt).length,
             treffer: trefferZahl, startwert: this.startwert,
             ereignisse: this.buch.liste(),
             ...(pruefsummen.length ? { pruefsummen } : {}) };
  }

  /**
   * Der Lauf endet mit "steckt" - dann steht der Grund im Buch, auch wenn
   * der Waechter ihn noch nicht gemeldet hat. Das kann passieren: Der Lauf
   * vergleicht Bild mit Bild, der Waechter laesst einen Spielraum, und
   * beide Uhren starten nicht zwingend im selben Bild.
   */
  private steckenFesthalten(richtung: number): void {
    const grund = this.steckWache.erzwingen(steckGrund(this.steckLage(richtung)));
    if (grund) this.melden({ art: "steckt", grund });
  }

  /**
   * SCHNELLER TAKTEN, WEITER ZUSEHEN - fuer den reagierenden Bot.
   *
   * Der entscheidet selbst, Takt fuer Takt, und lebt darum in der
   * Spielschleife statt in einem Drehbuch. Wer ihm beim Lernen zusehen
   * will, ohne ihm in Echtzeit beim Sterben zuzuschauen, laesst ihn hier
   * takten: Die Browserschleife schlaeft, getaktet wird selbst, und auf je
   * `tempo` Spielschritte kommt ein gezeichnetes Bild.
   *
   * Zurueckgegeben wird, wie weit er kam und wie oft er dabei gestorben
   * ist - der Rest steht in seinem Stellenbuch.
   */
  async botTakten(sekunden: number, tempo = 4): Promise<Record<string, unknown>> {
    const SCHRITT = 1 / 60;
    this.schleifeSchlafen();
    let seitBild = 0, weitestens = 0;
    const stuerzeVorher = this.botWelt().stuerze;
    const n = Math.round(sekunden / SCHRITT) * tempo;
    try {
      for (let i = 0; i < n; i++) {
        this.botTakt += SCHRITT * 1000;
        if (++seitBild >= tempo) {
          seitBild = 0;
          this.game.step(this.botTakt, SCHRITT * 1000);
          await new Promise<void>((r) => setTimeout(r, SCHRITT * 1000));
        } else {
          this.sys.step(this.botTakt, SCHRITT * 1000);
        }
        const w = this.botWelt();
        const x = w.wolf.x / W.KACHEL;
        if (x > weitestens) weitestens = x;
        if (w.geschafft) return { ende: "geschafft",
                                  weitestens: +weitestens.toFixed(2),
                                  stuerze: w.stuerze - stuerzeVorher };
      }
    } finally {
      this.schleifeWecken();
    }
    const w = this.botWelt();
    return { ende: "zeit um", weitestens: +weitestens.toFixed(2),
             jetzt: +(w.wolf.x / W.KACHEL).toFixed(2),
             stuerze: w.stuerze - stuerzeVorher };
  }

  private async botSpurKern(kachel: number, schrauben: Stellschrauben,
                sekunden = 4): Promise<Record<string, unknown>> {
    this.bot ??= new BotFahrer();
    this.bot.buchLeeren();
    this.einsetzen(kachel);
    this.schonfrist = 99;
    const SCHRITT = 1 / 60;
    for (let i = 0; i < 9; i++) { this.botTakt += SCHRITT * 1000; this.sys.step(this.botTakt, SCHRITT * 1000); }
    const w0 = this.botWelt();
    this.bot.starten(w0, schrauben);
    const stuerzeVorher = w0.stuerze;
    const spur: Array<{ t: number; x: number; y: number; boden: boolean }> = [];
    const landungen: number[] = [];
    const abspruenge: number[] = [];
    let warBoden = true, ende = "laeuft";
    const n = Math.round(sekunden / SCHRITT);
    for (let i = 0; i < n; i++) {
      this.botTakt += SCHRITT * 1000;
      this.sys.step(this.botTakt, SCHRITT * 1000);
      const w = this.botWelt();
      const k = w.wolf.body as Phaser.Physics.Arcade.Body;
      const boden = k.blocked.down || k.touching.down;
      const x = +(w.wolf.x / W.KACHEL).toFixed(2);
      spur.push({ t: +(i * SCHRITT).toFixed(2), x,
                  y: +(w.wolf.y / W.KACHEL).toFixed(2), boden });
      if (boden && !warBoden) landungen.push(x);
      if (!boden && warBoden) abspruenge.push(x);
      warBoden = boden;
      if (w.stuerze > stuerzeVorher) { ende = "gestorben"; break; }
      await new Promise<void>((r) => setTimeout(r, 0));
    }
    this.bot.anhalten();
    this.schonfrist = 0;
    const letzte = spur[spur.length - 1];
    return { start: kachel, schrauben: { ...schrauben }, ende,
             abspruenge, landungen,
             weitestens: Math.max(...spur.map((p) => p.x)),
             zuletzt: letzte ? letzte.x : kachel, bilder: spur.length,
             // Jedes sechste Bild - genug, um Flug von Lauf zu unterscheiden.
             spur: spur.filter((_, i) => i % 6 === 0) };
  }

  private async botKampagneKern(auftrag: ProbeAuftrag,
                    art: "echtzeit" | "schnelllauf" = "schnelllauf"): Promise<Record<string, unknown>> {
    this.bot ??= new BotFahrer();
    const versetzen = (kachel: number) => {
      // Derselbe Weg ins Spiel wie nach einem Sturz - nur die Schonfrist
      // ist laenger, damit nicht ein Gegner das Ergebnis macht, den es
      // bei der naechsten Stellung nicht gibt. Gemessen werden soll die
      // STELLE, nicht der Tag.
      this.einsetzen(kachel);
      this.schonfrist = 99;
    };
    /**
     * Im Schnelllauf treibt die Probe die Szene SELBST - ein fester
     * Schritt nach dem anderen. Sonst haengt sie am Bildtakt des
     * Fensters, und ein Fenster, das gerade nicht gemalt wird, rechnet
     * ein Bild je Sekunde. Dann misst man nicht das Level.
     */
    const SCHRITT = 1 / 60;
    const voran = async (sekunden: number) => {
      if (art === "echtzeit") { await new Promise<void>(r => setTimeout(r, sekunden * 1000)); return; }
      const n = Math.max(1, Math.round(sekunden / SCHRITT));
      for (let i = 0; i < n; i++) {
        this.botTakt += SCHRITT * 1000;
        this.sys.step(this.botTakt, SCHRITT * 1000);
      }
      // Dem Fenster Luft zum Malen geben, damit man zusehen kann.
      await new Promise<void>(r => setTimeout(r, 0));
    };
    const e = await kampagne(auftrag, this.bot, () => this.botWelt(),
                             versetzen, voran, art);
    this.schonfrist = 0;
    return e as unknown as Record<string, unknown>;
  }

  /**
   * JEDER MESSLAUF WACHT AM ENDE SICHER WIEDER AUF.
   *
   * Auch wenn er mit einer Ausnahme abbricht - sonst bliebe das Spiel
   * stehen, und der naechste Neustart wuerde nie bearbeitet. `schlafen`
   * sagt, ob der Lauf die Szene selbst taktet; ein Lauf in Echtzeit
   * braucht die Browserschleife und darf sie nicht anhalten.
   *
   * botSpur und botKampagne takteten die Szene selbst, OHNE die Schleife
   * anzuhalten - dort wurde bis zum 18.12. doppelt geschaltet.
   */
  private async messlauf<T>(schlafen: boolean, f: () => Promise<T>): Promise<T> {
    this.messend++;
    this.laufbuch?.weg();
    if (schlafen) this.schleifeSchlafen();
    try { return await f(); } finally { this.messend--; this.schleifeWecken(); }
  }

  botDrehbuch(...a: Parameters<SzeneProbe["botDrehbuchKern"]>) {
    return this.messlauf(!a[4], () => this.botDrehbuchKern(...a));
  }
  botLauf(...a: Parameters<SzeneProbe["botLaufKern"]>) {
    return this.messlauf(true, () => this.botLaufKern(...a));
  }
  botSpur(...a: Parameters<SzeneProbe["botSpurKern"]>) {
    return this.messlauf(true, () => this.botSpurKern(...a));
  }
  botKampagne(...a: Parameters<SzeneProbe["botKampagneKern"]>) {
    return this.messlauf((a[1] ?? "schnelllauf") === "schnelllauf",
                         () => this.botKampagneKern(...a));
  }

  /**
   * DIE DEBUGZEILEN OBEN LINKS zeigen oder verbergen: F3 im Spiel, Taste ^
   * im Debug-Menue (spiel/debug-menue.ts), `?debug` an der Adresse schaltet
   * sie gleich ein. Zuerst aus. Der Schalter lebt im Modul, nicht in der
   * Szene: Er ist Anzeige (NUR_ANZEIGE in spielstand.ts), gehoert weder in
   * einen Spielstand noch in die Pruefsumme, ueberlebt aber Neustart und
   * Levelwechsel. Nur der Entwicklungsbau merkt ihn sich auch im
   * localStorage - ein Kind, das F3 erwischt, soll ihn nach dem Neuladen
   * wieder los sein.
   */
  anzeigeSichtbar(an?: boolean): boolean {
    // Vor dem ersten create() gibt es die Zeilen noch nicht - dann zaehlt, was gemerkt ist.
    const da = this.anzeige as Phaser.GameObjects.Text | undefined;
    if (an !== undefined) {
      anzeigeAn = an;
      if (import.meta.env.DEV)
        try { localStorage.setItem(ANZEIGE_MERKER, an ? "an" : "aus"); } catch { /* privat: dann nur bis zum Neuladen */ }
      da?.setVisible(an);
    }
    return da ? da.visible : anzeigeGemerkt();
  }

  /** Der Startwert des Zufalls in diesem Lauf - beim freien Spiel waehlt create() ihn. */
  startwertAbfragen(): number { return this.startwert; }

  /**
   * EINE EINGABEFOLGE ABSPIELEN (Schema Abschnitt 1). Logik: bot-folge.ts.
   * `startKachel` null heisst: nicht einsetzen, dort weiter, wo der Wolf steht.
   */
  botFolge(startKachel: number | null, folge: Folge, optionen: FolgeOptionen = {}, regel: Regel | RegelTeile = REGEL) {
    return this.mitRegel(regel, () => this.messlauf(true, () =>
      folgeAbspielen(this.folgeAnschluss(), startKachel, folge, optionen)));
  }

  /**
   * Waehrend `lauf` rechnet die Szene nach Regelfassung `regel` (ADR 0082). Gesetzt vor
   * dem Neustart, den der Lauf selbst macht: Die Fassung gilt ab Bild 1. Ein Werkzeug
   * darf Sprung und Blase einzeln stellen (werkzeug/sprung-umstellen.mjs: alte
   * Sprungregel, aber die Blase von heute - so wurden die Folgen zu zweit aufgenommen).
   */
  private async mitRegel<T>(regel: Regel | RegelTeile, lauf: () => Promise<T>): Promise<T> {
    const t = typeof regel === "number" ? { sprung: regel, blase: regel } : regel;
    if (t.sprung === REGEL && t.blase === REGEL) return lauf();
    this.regelSprung = t.sprung;
    this.regelBlase = t.blase;
    try { return await lauf(); } finally { this.regelSprung = REGEL; this.regelBlase = REGEL; }
  }

  /**
   * Zu zweit aufgenommen heisst: zu zweit nachspielen. Mit einem Wolf
   * weniger waere es still ein anderer Lauf - darum laut abbrechen.
   */
  private spielerZahlPruefen(soll: number): void {
    if (soll !== this.woelfe.length)
      throw new Error(`Aufgenommen mit ${soll} Spieler(n), die Szene hat ${this.woelfe.length} - `
        + `mit ?spieler=${soll} laden.`);
  }

  /**
   * EINE FOLGE ERST ERZEUGEN (Regie, werkzeug/folge-zuzweit.mjs).
   *
   * `waehle` sagt vor jedem Bild, welche Tasten gedrueckt sind ("R|LJ" -
   * Spieler 1 rechts, Spieler 2 links und springen), und darf dabei auf die
   * Welt schauen; null beendet. Heraus kommt die feste Folge. Bewiesen ist
   * damit noch nichts: Erst wenn `botFolge` sie ohne `waehle` abspielt und
   * dasselbe Spiel herauskommt, ist sie ein Nachweis.
   */
  botRegie(waehle: (bild: number) => string | null, bilder: number, optionen: FolgeOptionen = {}) {
    const jeBild: string[] = [];
    let fertig = false;
    return this.messlauf(true, async () => {
      const e = await abspielen(this.folgeAnschluss(), {
        bilder,
        tasten: (i) => {
          const t = fertig ? null : waehle(i);
          if (t === null) fertig = true;
          jeBild.push(t ?? "");
          return tastenAus(t ?? "");
        },
        deltaMs: () => BILD_MS,
      }, { kachel: null }, { halt: () => fertig, ...optionen });
      return { ...e, folge: folgeVerdichten(jeBild) };
    });
  }

  /** Mitschnitt starten (wie Taste M, aber ohne Tastatur). Siehe mitschnitt.ts. */
  mitschnittStarten(): string {
    this.mitschnittBereit().starten();
    return "Mitschnitt startet mit einem Neustart";
  }
  /** Beenden; die Daten kommen zurueck, heruntergeladen nur auf Wunsch. */
  mitschnittBeenden(herunterladen = false): MitschnittDaten | null {
    return this.mitschnitt?.beenden("abruf", herunterladen) ?? null;
  }
  /** Nimmt der Mitschnitt gerade auf? (Debug-Menue: Knopf "Aufnahme beenden" statt "starten".) */
  mitschnittLaeuft(): boolean { return !!this.mitschnitt?.aktiv; }
  /** Den zuletzt beendeten Mitschnitt abrufen - fuer Werkzeuge statt Download. */
  mitschnittHolen(): MitschnittDaten | null { return this.mitschnitt?.letzter() ?? null; }

  mitschnittAbspielen(daten: unknown, optionen: FolgeOptionen = {}) {
    const d = mitschnittPruefen(daten);
    this.spielerZahlPruefen(d.start.spieler ?? 1);
    return this.wieMensch(() => this.messlauf(true, () =>
      mitschnittNachspielen(this.folgeAnschluss(), d, this.levelSumme, optionen)));
  }
  mitschnittAlsFolge(daten: unknown, toleranz = 0.25) {
    const d = mitschnittPruefen(daten);
    this.spielerZahlPruefen(d.start.spieler ?? 1);
    return this.wieMensch(() => this.messlauf(true, () =>
      mitschnittAlsFolgeMessen(this.folgeAnschluss(), d, this.levelSumme, toleranz)));
  }

  /**
   * EINEN LAUF DER BESTENLISTE NACHSPIELEN (ADR 0060, logik/lauf.ts).
   *
   * Derselbe Ablauf wie Folge und Mitschnitt (`abspielen`): Neustart mit dem
   * Startwert des Laufs, kein Einsetzen, kein Vorlauf, der Physikrest von
   * vorher. Im Takt "mensch" mit den Bildlaengen des Laufs und wie ein Mensch
   * gerechnet (`wieMensch`), im Takt "fest" wie Bot und Netztakt. Verwundbar,
   * und ein Sturz bricht nicht ab - das Kind hat ja auch weitergespielt.
   * Schluss ist am Tor oder am Ende der Eingaben.
   *
   * Was zaehlt, liest die Szene selbst ab: Pokal und Baelle in dem Bild, in
   * dem das Tor durchschritten ist. Die Pruefseite (src/pruefen.ts) ruft das.
   * Gerechnet wird nach der Regelfassung des Laufs (`regel`, ADR 0082).
   */
  laufAbspielen(roh: unknown, optionen: FolgeOptionen = {}):
      Promise<Nachgespielt & { pruefsummen: string[]; uhr: number; warnungen: string[] }> {
    // Spielt die Szene einen Bauplan (ADR 0094), gilt der Lauf fuer genau dessen Level.
    const p = laufPruefen(roh, this.levelHerkunft === "bauplan" ? { name: this.levelName, daten: this.level } : undefined);
    if (!p.ok) throw new Error(`Kein gueltiger Lauf (${p.fehler}).`);
    const d = p.daten;
    if (d.lauf.level !== this.levelName) throw new Error(`Lauf fuer ${d.lauf.level}, die Szene hat ${this.levelName}.`);
    this.spielerZahlPruefen(d.lauf.spieler);
    const zwei = d.lauf.spieler === 2;
    // Abgelesen wird IM Lauf, solange die Schleife noch schlaeft: Das Wecken danach
    // rechnet sofort ein Bild nach der Uhr dieses Rechners (siehe `beiZelle` in bot-folge.ts).
    const nachspielen = () => this.messlauf(true, async () => {
      const e = await abspielen(this.folgeAnschluss(), {
        bilder: d.lauf.bilder,
        tasten: (i) => ({ ...ausByte(maskeBei(d, i, 0)), ...(zwei ? { zwei: ausByte(maskeBei(d, i, 1)) } : {}) }),
        deltaMs: (i) => d.deltaMs?.[i] ?? BILD_MS,
      }, { kachel: null, physikRest: d.lauf.physikRest }, {
        zellenAlle: 0, pruefAlle: 60, ...optionen,
        abbrechenBeiTod: false, abbrechenBeiZiel: true, startwert: d.lauf.startwert, verwundbar: true,
      });
      return {
        ende: e.ende, bilder: e.bilder, levelPruefsumme: this.levelSumme,
        rang: e.ende === "geschafft" ? rangAmTor(this.torStand(), metall(this.gefuellt, this.level.GRENZEN)) : null,
        baelle: this.getreten, endPruefsumme: e.endPruefsumme, pruefsummen: e.pruefsummen ?? [],
        uhr: this.uhr, warnungen: e.warnungen ?? [],
      };
    });
    // In der Regelfassung, in der das Kind gespielt hat (ADR 0082) - ein alter Lauf nach der alten Regel.
    return this.mitRegel(regelVon(d.lauf), () => d.deltaMs ? this.wieMensch(nachspielen) : nachspielen());
  }

  /** Was am Tor ueber den Pokal entscheidet (logik/lauf.ts, `rangAmTor`). */
  private torStand() {
    return { platinMoeglich: this.platinMoeglich, getreten: this.getreten, baelleGesamt: this.baelleGesamt };
  }

  /** Waehrend `lauf` rechnet die Szene im Takt eines Menschen (siehe `menschTakt`). */
  private async wieMensch<T>(lauf: () => Promise<T>): Promise<T> {
    this.menschTakt = true;
    try { return await lauf(); } finally { this.menschTakt = false; }
  }

  private mitschnittUmschalten(): void {
    const m = this.mitschnittBereit();
    if (m.aktiv) m.beenden("taste"); else m.starten();
  }

  private mitschnittBereit(): Mitschnitt {
    return this.mitschnitt ??= new Mitschnitt(this.mitschnittAnschluss(),
                                              mitschnittHerunterladen);
  }

  /** Liste, Tuch und Hinweis zum Stadiontor neu schreiben - reine Anzeige. */
  private torZeigen(offen: boolean): void {
    if (!offen) this.torOffenAb = null;
    else this.torOffenAb ??= this.uhr;
    const zettel = this.dorf?.zettel();
    const fehlt = torFehlt(this.gefuellt, this.getreten, this.level.GRENZEN, zettel);
    // Die Farbe nur setzen, wenn sie sich aendert: Anders als setText malt setColor den Text
    // jedes Mal neu und laedt ihn als Bild hoch - hier in jedem Schritt, fuer jeden Eintrag.
    // Auf einem gedrosselten Handy war das online ein Vierzehntel der Rechenzeit (ADR 0077).
    const farbe = (t: Phaser.GameObjects.Text, f: string) => { if (t.style.color !== f) t.setColor(f); };
    const eintrag = (t: Phaser.GameObjects.Text, ist: number, soll: number, rest: number) =>
      farbe(t.setText(rest ? `${ist} / ${soll}` : `${ist} / ${soll}  ✓`), rest ? "#ffffff" : "#b6f2a0");
    if (this.torListe) {
      for (const [i, t] of this.torListe.zettel.entries()) {
        const n = zettel!.alle[i]!, da = !zettel!.fehlt.includes(n);
        farbe(t.setText(da ? `${n}  ✓` : n), da ? "#b6f2a0" : "#ffffff");
      }
      if (this.torListe.baelle) eintrag(this.torListe.baelle, this.getreten, this.level.GRENZEN.torBaelle, fehlt.baelle);
      eintrag(this.torListe.punkte, this.gefuellt, this.level.GRENZEN.bronze, fehlt.punkte);
    }
    this.torTuch.setText(torTafel(this.gefuellt, this.getreten, this.level.GRENZEN, zettel));
    this.auftragBewegung();
    // Nach dem Tod und nach dem Tor redet `ausText`.
    const h = this.lebt && !this.geschafft ? torHinweis({
      auftrag: !this.auftragWeg || this.uhr < this.auftragBis,
      touch: !!this.touchKnoepfe?.sichtbar,
      // "Knöpfe: Aus" mit dem Finger: ? steht da, der Ball-Knopf nicht - dann ohne ihn.
      ...(this.touchKnoepfe?.sichtbar && !this.touchKnoepfe.steuerSichtbar ? { ohneSteuer: true } : {}),
      // Nur fuer den Text: Am Gamepad nennt der Hinweis Knoepfe statt Tasten.
      ...(eingabeart() === "pad" ? { pad: true } : {}),
      ...(this.woelfe.length > 1 ? { zuZweit: true } : {}),
      // Koop-Level und Testbuehnen stehen nicht in der Saison und haben keine Nummer.
      titel: LEVEL_LISTE.some((e) => e.name === this.levelName)
        ? `Level ${LEVEL_LISTE.findIndex((e) => e.name === this.levelName) + 1}: ${levelEintrag(this.levelName)!.titel}`
        : levelEintrag(this.levelName)!.titel,
      // Probieren "Ab hier": statt eines Tipps der Satz, dass dieser Lauf nicht fuer den Markt zaehlt.
      ...(this.abHierSatz() ? { tipp: this.abHierSatz()! } : levelEintrag(this.levelName)!.tipp ? { tipp: levelEintrag(this.levelName)!.tipp! } : {}),
      gefuellt: this.gefuellt, getreten: this.getreten,
      kachelnBisTor: this.level.STADION.x - this.wolf.x / W.KACHEL,
      seitOffen: this.torOffenAb === null ? null : this.uhr - this.torOffenAb,
      ...(zettel ? { zettel, ...this.dorf!.hinweis(this.wolf.x / W.KACHEL) } : {}),
    }, this.level.GRENZEN) : null;
    if (h) this.hinweisText.setText(h);
    this.hinweisText.setVisible(h !== null);
  }

  /**
   * Hat gerade jemand eine Bewegungstaste NEU gedrueckt (auch Touch, Gamepad, Bot)? Dann geht
   * der Auftrag weg, auch einer, den I oder ? zurueckgeholt haben. Gezaehlt wird nur der
   * Wechsel von los zu gedrueckt: Ein Gamepad-Knopf, der vom Menue her noch unten ist, raeumt
   * den Auftrag nicht ab, bevor jemand ihn gelesen hat.
   */
  private auftragBewegung(): void {
    const jetzt = this.woelfe.map((z) => this.eingabe(z.nr));
    const vorher = this.auftragTasten;
    this.auftragTasten = jetzt;
    if (!vorher || !jetzt.some((e, i) => SCHALTER.some((s) => e[s] && !vorher[i]?.[s]))) return;
    this.auftragWeg = true;
    this.auftragBis = 0;
  }

  /** Die Lage des Wolfs, wie Folge und Mitschnitt sie lesen. x, y in Kacheln. */
  private folgeLage(): FolgeLage {
    const k = this.wolf.body as Phaser.Physics.Arcade.Body;
    return { x: this.wolf.x / W.KACHEL, y: this.wolf.y / W.KACHEL,
             amBoden: k.blocked.down || k.touching.down, lebt: this.lebt,
             stuerze: this.stuerze, treffer: this.treffer_zahl, geschafft: this.geschafft,
             getreten: this.getreten,
             // Was auf dem Zettel steht, zaehlt fuer den Lerner wie ein Pokal: ein Fund, der haengen bleibt.
             pokale: this.pokale.filter((p) => !p.bild.visible).length + (this.dorf?.stand.zettel.filter(Boolean).length ?? 0),
             ...(this.level.ZETTEL?.length ? { zettel: this.dorf!.stand.zettel.filter(Boolean).length } : {}),
             uhr: this.uhr, geduckt: this.geduckt, schiesst: this.seitSchuss !== null,
             gefuellt: this.gefuellt, torOffen: stadionOffen(this.gefuellt, this.getreten, this.level.GRENZEN, this.dorf?.zettel()) };
  }

  /**
   * DER DUENNE ANSCHLUSS fuer bot-folge.ts: nur Zugriffe, keine Entscheidung.
   *
   * Die Tasten gehen ueber `tastenSetzen` des BotFahrers - derselbe Weg wie
   * bei `botLauf`, und `gedrueckt()` merkt keinen Unterschied.
   */
  private folgeAnschluss(): FolgeAnschluss {
    return {
      neustart: async (startwert) => {
        const alt = this.wolf;
        this.messungAnkuendigen(startwert);
        this.scene.restart();
        for (let i = 0; i < 500; i++) {
          await new Promise<void>((r) => setTimeout(r, 10));
          if (this.wolf !== alt && this.wolf?.body && this.schleifeSchlaeft) return;
        }
        throw new Error("Die Szene kam nach dem Neustart nicht hoch.");
      },
      einsetzen: (kachel) => this.einsetzen(kachel),
      verwundbar: (neu) => {
        if (neu !== undefined) this.verwundbar = neu;
        return this.verwundbar;
      },
      tasten: (t) => {
        this.bot ??= new BotFahrer();
        if (!t) { this.bot.tastenSetzen(null); this.bot.anhalten(); return; }
        if (!this.bot.aktiv) this.bot.starten(this.botWelt(), STANDARD);
        this.bot.tastenSetzen(t);
      },
      schritt: (ms, zeichnen) => {
        this.botTakt += ms;
        if (zeichnen) this.game.step(this.botTakt, ms);
        else this.sys.step(this.botTakt, ms);
      },
      lage: () => this.folgeLage(),
      pruefsumme: () => this.zustandsPruefsumme(),
      startwert: () => this.startwert,
      physikRest: (neu) => {
        const w = this.physics.world as unknown as { _elapsed: number };
        if (neu !== undefined) w._elapsed = neu;
        return w._elapsed;
      },
      tweensLaufen: () => this.tweens.getTweens().length > 0,
      ereignisbuch: () => this.ereignisbuch(),
      ereignisbuchLeeren: () => { this.ereignisbuchLeeren(); },
    };
  }

  /** Der bisher mitgeschriebene Lauf und der Zustand genau danach - fuer die Pruefwerkzeuge. */
  laufbuchStand(): { lauf: ReturnType<Laufbuch["stand"]>; pruefsumme: string } {
    return { lauf: this.laufbuch?.stand() ?? null, pruefsumme: this.zustandsPruefsumme() };
  }

  private laufbuchAnschluss() {
    const f = this.folgeAnschluss();
    return {
      ereignisse: this.events,
      tasten: () => ({
        links: this.gedrueckt("links"), rechts: this.gedrueckt("rechts"),
        springen: this.gedrueckt("springen"), hocken: this.gedrueckt("hocken"),
        schiessen: this.gedrueckt("schiessen"),
        ...(this.woelfe.length > 1 ? { zwei: { ...this.eingabe(1) } } : {}),
      }),
      spieler: () => this.woelfe.length,
      startwert: () => this.startwert,
      physikRest: () => f.physikRest(),
      zaehlt: () => this.messend === 0 && !this.bot?.aktiv && !this.botDabei && this.verwundbar && !this.menschTakt,
      level: this.levelName,
      levelPruefsumme: this.levelSumme,
      bau: __SPIEL_BAU__.replace(/[^A-Za-z0-9._-]/g, "-").slice(0, 40) || "spiel",
      ...(this.levelHerkunft === "bauplan" ? { bauplanLevel: { name: this.levelName, daten: this.level } } : {}),
    };
  }

  /**
   * ONLINE ZU ZWEIT (ADR 0058): was spiel/fern-spiel.ts zum Rechnen braucht.
   * Gerechnet wird ueber den Anschluss der festen Folgen - derselbe Weg wie
   * `botFolge`, darum ist ein Lauf online Bild fuer Bild seine Aufzeichnung.
   */
  private fernAnschluss(): FernSzenenAnschluss {
    const f = this.folgeAnschluss(), anzeige = this.fern!;
    /*
     * ZWISCHENBILDER ONLINE (ADR 0077). spiel/fluessig.ts und die Koop-Kamera lesen aus
     * dem Physik-Rest (`_elapsed`), wie weit das gezeichnete Bild zwischen zwei Schritten
     * liegt. Online rechnet jeder Schritt genau 1/60 s, der Rest ist danach null - die
     * Zeit dazwischen kennt nur fern-spiel.ts. Fuer die Dauer des Zeichnens steht darum
     * dessen Rest dort und danach wieder genau der alte Wert: Der naechste Schritt, der
     * Stand und die Pruefsumme sehen davon nichts.
     */
    const g = this.game, welt = this.physics.world as unknown as { _elapsed: number };
    let rest = 0, gemerkt = 0;
    const vor = (): void => { gemerkt = welt._elapsed; welt._elapsed = rest; };
    const nach = (): void => { welt._elapsed = gemerkt; rest = 0; };
    g.events.on(Phaser.Core.Events.PRE_RENDER, vor);
    g.events.on(Phaser.Core.Events.POST_RENDER, nach);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      g.events.off(Phaser.Core.Events.PRE_RENDER, vor);
      g.events.off(Phaser.Core.Events.POST_RENDER, nach);
    });
    return {
      anzeige,
      rechnen: (m0, m1, zeichnen, r) => {
        f.tasten({ ...ausByte(m0), zwei: ausByte(m1) });
        rest = zeichnen ? r : 0;
        f.schritt(BILD_MS, zeichnen);
      },
      zeichnen: (ms) => {
        rest = ms;
        const r = g.renderer;
        r.preRender();
        g.events.emit(Phaser.Core.Events.PRE_RENDER, r, this.botTakt, 0);
        g.scene.render(r);
        r.postRender();
        g.events.emit(Phaser.Core.Events.POST_RENDER, r, this.botTakt, 0);
      },
      summe: () => this.zustandsPruefsumme(),
      standSichern: () => JSON.stringify(this.standSichern()),
      standLaden: (text) => this.standLaden(JSON.parse(text) as Spielstand),
      geschafft: () => this.geschafft,
      befehl: (k) => !!this.touchKnoepfe?.befehl(k),
      loslassen: () => {
        if (this.bot) { this.bot.tastenSetzen(null); this.bot.anhalten(); }
        this.schleifeWecken();
      },
      verstellen: () => { this.uhr += 1e-9; },
    };
  }

  private mitschnittAnschluss(): MitschnittAnschluss {
    const f = this.folgeAnschluss();
    return {
      ereignisse: this.events,
      neustarten: () => this.scene.restart(),
      // Ueber gedrueckt(), die einzige Stelle, an der das Spiel nach Tasten fragt.
      tasten: () => ({
        links: this.gedrueckt("links"), rechts: this.gedrueckt("rechts"),
        springen: this.gedrueckt("springen"), hocken: this.gedrueckt("hocken"),
        schiessen: this.gedrueckt("schiessen"), nochmal: this.gedrueckt("nochmal"),
        ...(this.woelfe.length > 1 ? { zwei: { ...this.eingabe(1) } } : {}),
      }),
      spieler: () => this.woelfe.length,
      botAktiv: () => !!this.bot?.aktiv,
      startwert: () => this.startwert,
      verwundbar: () => this.verwundbar,
      physikRest: () => f.physikRest(),
      lage: () => this.folgeLage(),
      pruefsumme: () => this.zustandsPruefsumme(),
      ereignisbuch: () => this.ereignisbuch(),
      level: this.levelName,
      levelPruefsumme: this.levelSumme,
    };
  }

  /**
   * MUEHLE UND GULFHOF (logik/schraegen.ts).
   *
   * Beide stehen HINTER dem Weg: Turm und Hauswand halten niemanden auf, man
   * geht davor entlang. Tragen tun nur Galerie und First, und nur von oben.
   */
  private einwegBauen(tragend: Phaser.Physics.Arcade.StaticGroup, von: number, bis: number, zeile: number) {
    const r = this.add.rectangle(W.k(von), W.k(zeile), W.k(bis - von), EINWEG_DICKE)
      .setOrigin(0, 0).setVisible(false);
    tragend.add(r);
    const b = r.body as Phaser.Physics.Arcade.StaticBody;
    b.updateFromGameObject();
    nurVonOben(b);
    return r;
  }

  private hofUndMuehleBauen(tragend: Phaser.Physics.Arcade.StaticGroup): void {
    const einweg = (von: number, bis: number, zeile: number) => this.einwegBauen(tragend, von, bis, zeile);
    for (const d of this.level.DAECHER ?? []) {
      einweg(d.von, d.bis, d.zeile);
      this.bauSetzen("gulfhof", W.k(d.von), W.k(d.zeile), ANKER_FIRST, TIEFE_HOF);
    }
    for (const m of this.level.MUEHLEN ?? []) {
      einweg(...m.galerie);
      // Eine gemalte Muehle (Koop-Level "In der Mühle") malen die Koop-Stellen selbst.
      if (!m.gemalt) this.fluegelkreuze.push({ m, fluegel: this.muehleMalen(m) });
    }
    this.fluegelDrehen();
    this.landschaftStellen();
  }

  /** Ein Bau, mit einem Punkt des Bildes (Anteile) auf einem Punkt der Welt. */
  private bauSetzen(name: string, x: number, y: number, anker: readonly [number, number], tiefe: number) {
    return this.add.image(x, y, "kulisse", name).setOrigin(...anker).setScale(this.masz).setDepth(tiefe);
  }

  private muehleMalen(m: MuehlenEintrag): Phaser.GameObjects.Image[] {
    const x = W.k(m.x), y = W.k(m.nabe);
    this.bauSetzen("muehle", x, y, ANKER_NABE, TIEFE_HOF);
    const fluegel = Array.from({ length: FLUEGEL_ZAHL }, () =>
      this.bauSetzen("muehlenfluegel", x, y, ANKER_FLUEGEL, TIEFE_FLUEGEL));
    // Die Welle haelt die vier Ruten zusammen - und deckt ihre Enden zu.
    this.add.circle(x, y, 17, 0x3a3d42).setStrokeStyle(3, 0x000000).setDepth(TIEFE_FLUEGEL);
    this.add.circle(x, y, 7, 0x6d7177).setStrokeStyle(2, 0x000000).setDepth(TIEFE_FLUEGEL);
    return fluegel;
  }

  /** Landschaft und Tageszeit, in jedem Level und jedem Bild. Nur Zierde. */
  private landschaftStellen(): void {
    this.landschaft.stellen(this.uhr);
    if (this.tageslauf) {
      this.tageslauf.stellen(this.uhr, this.landschaft.sichtbar);
      this.landschaft.faerben(this.tageslauf.farbe, this.tageslauf.lichter);
      this.markt?.beleuchten(this.tageslauf.farbe, this.tageslauf.lichter, this.kaehne.map((t) => t.bild));
    }
  }

  private fluegelDrehen(): void {
    for (const { m, fluegel } of this.fluegelkreuze)
      for (const [nr, f] of fluegel.entries()) f.setAngle(-fluegelWinkel(m, nr, this.uhr));
  }

  /**
   * DER WOLF AUF DER SCHRAEGE, jeden Takt nach der Physik.
   *
   * Steht er darauf, behaelt er seinen Platz auf der Linie und geht mit ihr -
   * mit dem Fluegel hinauf, und gedreht wie er. Traegt sie nicht mehr (zu
   * steil, zu Ende) oder springt er, ist er frei. Sonst wird gefragt, ob er
   * eben auf einer gelandet ist.
   *
   * Gerechnet wird am KOERPER. Das Bild haengt hier noch einen Schritt
   * zurueck: Phaser schlaegt ihm den Weg dieses Bildes (`weg`) erst nach
   * update() auf. Wer es jetzt setzt, muss ihn vorher abziehen.
   */
  private schraegeSchritt(koerper: Phaser.Physics.Arcade.Body, amBoden: boolean, uhrVorher: number): void {
    if (!this.schraegenTritt) return;
    this.fluegelDrehen();
    const M = this.level.MUEHLEN ?? [], D = this.level.DAECHER ?? [];
    // Eine Muehle mit Bremse hat ihre eigene Zeit (ADR 0089), aus dem letzten Schritt der Koop-Stellen.
    const zeiten = this.koopStellen?.muehlenZeiten(M.length);
    const alt = schraegen(M, D, uhrVorher, zeiten?.vorher), neu = schraegen(M, D, this.uhr, zeiten?.jetzt);
    const tb = this.schraegenTritt.body as Phaser.Physics.Arcade.StaticBody;
    let ziel: { id: string; p: number } | null = null;
    if (this.lebt && this.schraege !== null && amBoden && this.seitAbsprung === null) {
      const a = alt.find((s) => s.id === this.schraege);
      const p = a && neu.some((s) => s.id === this.schraege) ? anteilBei(a, koerper.center.x) : null;
      if (p !== null) ziel = { id: this.schraege, p };
    } else if (this.lebt && koerper.velocity.y >= 0) {
      const fuss = { x: koerper.center.x, y: koerper.bottom };
      ziel = landetAuf(alt, neu,
        { x: koerper.prevFrame.x + koerper.halfWidth, y: koerper.prevFrame.y + koerper.height },
        fuss, (this.warAmBoden || amBoden) && this.seitAbsprung === null);
    }
    this.schraege = ziel?.id ?? null;
    if (!ziel) {
      if (tb.enable) tb.enable = false;
      if (this.wolf.rotation !== 0) this.wolf.setRotation(0);
      return;
    }
    const linie = neu.find((s) => s.id === ziel!.id)!;
    const o = punktAuf(linie, ziel.p);
    const weg = { x: koerper.x - koerper.prevFrame.x, y: koerper.y - koerper.prevFrame.y };
    this.wolf.setPosition(o.x - weg.x, o.y - weg.y).setAngle(neigung(linie));
    if (koerper.velocity.y > 0) koerper.setVelocityY(0);
    this.schraegenTritt.setPosition(o.x - TRITT_BREITE / 2, o.y);
    tb.updateFromGameObject();
    tb.enable = true;
  }

  /** Fuer die Anzeige: wie tief ein Wolf noch fallen kann; alles andere faellt frei (null). */
  private fallraumVon(d: object): number | null {
    const z = this.woelfe.find((q) => q.wolf === d);
    return z ? this.alsWolf(z, () => this.fallraum()) : null;
  }

  /** So tief kann der Wolf noch fallen, bis etwas unter ihm traegt (Spielpixel). Nur fuer die Anzeige. */
  private fallraum(): number {
    const b = this.wolf.body as Phaser.Physics.Arcade.Body;
    let raum = Infinity;
    for (const o of this.tragend.getChildren()) {
      const t = o.body as Phaser.Physics.Arcade.StaticBody;
      if (t.enable && t.y >= b.bottom - 2 && t.x < b.right && t.right > b.x) raum = Math.min(raum, t.y - b.bottom);
    }
    return Math.max(0, raum);
  }

  /**
   * DIE PAUSE OEFFNEN (spiel/szene-pause.ts, ADR 0069). Angehalten wird die
   * ganze Szene: Physik, Uhr, Zeitgeber und das Laufbuch stehen, bis
   * weitergespielt wird - der Lauf ist danach Bild fuer Bild derselbe.
   *
   * Nie fuer einen Bot, eine Messung, einen Mitschnitt oder online: Die laufen
   * nach ihrer eigenen Uhr, und online kann einer allein nicht anhalten.
   *
   * Zu zweit an einem Geraet fragt die Pause vor "Nochmal" und "Zu den Leveln"
   * beide (ADR 0076); `frage` oeffnet sie gleich mit dieser Frage (R und ↻).
   */
  pauseOeffnen(frage?: "nochmal"): boolean {
    if (!this.pauseErlaubt()) return false;
    this.touch.loslassen();
    // Der Auftrag in der Mitte stuende unter "Pause"; das naechste Bild nach dem Weiterspielen stellt ihn wieder.
    this.hinweisText.setVisible(false);
    this.scene.pause();
    this.scene.launch("pause", { waehlen: (was: PausenWahl) => this.nachPause(was), zuZweit: this.spielerZahl === 2,
      ...(frage ? { frage } : {}), ...(this.probieren ? { zumBauen: true } : {}), ...(this.marktLevel ? { zumMarkt: true } : {}),
      texturen: this.woelfe.map((z) => z.aussehen.textur) } satisfies PausenDaten);
    return true;
  }

  /** Das Quiz am Ziel: nur im freien Spiel eines Menschen, nicht online, und nur, wenn es auf dem Geraet an ist. */
  private quizErlaubt(): boolean {
    return !this.fern && !this.botDabei && !this.bot?.aktiv && this.messend === 0 && !this.menschTakt
      && quizAn() && !!this.scene.manager.keys["quiz"];
  }

  private bonusKnopfZeigen(laufPunkte: number): void {
    this.bonusKnopf?.weg();
    this.bonusKnopf = new BonusKnopf(this, quizLage(laufPunkte).art === "bonus", () => !!this.touchKnoepfe?.sichtbar,
      () => (this.ausText.visible ? this.ausText.getBounds().bottom : null), () => this.quizOeffnen(laufPunkte));
  }

  /**
   * Das Quiz ueber dem Ziel. Die Szene haelt an wie in der Pause: Der Lauf ist
   * fertig gerechnet und eingetragen, am Spiel aendert sich nichts mehr.
   */
  quizOeffnen(laufPunkte: number): void {
    if (!this.bonusKnopf || !this.geschafft || !this.sys.isActive()) return;
    this.bonusKnopf.weg(); this.bonusKnopf = null;
    this.touch.loslassen();
    this.scene.pause();
    this.scene.launch("quiz", { laufPunkte, fertig: (e) => {
      this.touch.loslassen();
      this.scene.resume();
      if (e.bonus > 0) this.punkteFlug.bonus(e.bonus);
      // Vorher aufgehoert: Der Knopf kommt wieder. Freiwillig heisst auch, es spaeter noch einmal zu versuchen.
      if (!e.gespielt) this.bonusKnopfZeigen(laufPunkte);
    } } satisfies QuizDaten);
  }

  /** Darf jetzt angehalten werden? Nur im freien Spiel eines Menschen, vor dem Tor. */
  pauseErlaubt(): boolean {
    return this.sys.isActive() && !this.fern && !this.geschafft && !this.bot?.aktiv && this.messend === 0
      && !this.menschTakt && !this.schleifeSchlaeft && !!this.scene.manager.keys["pause"];
  }

  private nachPause(was: PausenWahl): void {
    if (was === "weiter") { this.touch.loslassen(); this.scene.resume(); return; }
    // Wie R: Der Auftrag kommt im selben Level nicht wieder gross (ADR 0068).
    if (was === "nochmal") { this.auftragNichtWieder = this.auftragWeg; this.scene.restart(); return; }
    if (this.probieren) { this.zumBauen(); return; }
    if (this.marktLevel) { this.zumMarkt(); return; }
    this.scene.start("auswahl", { level: this.levelName, spieler: this.spielerZahl });
  }

  /**
   * Probieren "Ab hier" (Nachtrag zu ADR 0094) zaehlt nicht fuer den Markt. Das Kind erfaehrt es beim
   * Start im Auftrag und am Ziel; ohne Markt im Bau gibt es nichts zu sagen.
   */
  private abHierSatz(): string | null {
    if (!this.probieren?.ab || !marktDa()) return null;
    return `${this.woelfe.length > 1 ? "Ihr startet" : "Du startest"} an einer Fahne.\n${NUR_VON_VORN}`;
  }

  /** Zurueck in den Levelmaker, an dieselbe Stelle - ganz geschafft mit dem Lauf fuer den Markt. */
  private zumBauen(): void {
    const zurueck = this.probieren?.zurueck;
    if (zurueck) void levelmakerOeffnen(this, { zurueck: { ...zurueck, ...(this.durchgespielt ? { durchgespielt: this.durchgespielt } : {}) } });
  }

  /** Zurueck in den Markt (an dieses Level, zum Bewerten) oder in die Favoriten der Levelauswahl. */
  private zumMarkt(): void {
    const m = this.marktLevel;
    if (!m) return;
    if (m.von === "auswahl") this.scene.start("auswahl", { abschnitt: "favoriten", favorit: m.id, spieler: this.spielerZahl });
    else void levelmarktOeffnen(this, { level: m.id, geschafft: this.geschafft });
  }

  /**
   * DER PROBELAUF BEGINNT AN EINER FAHNE: Sie gilt als geholt, und jeder Wolf steht
   * an ihr, wie nach einem Sturz (`einsetzen`). Die Kamera springt gleich hin.
   */
  private probierenAb(ab: number): void {
    const x = this.level.RETTUNG[ab];
    if (!ab || x === undefined) return;
    this.letzteRettung = ab;
    for (const [i, f] of this.fahnen.entries()) if (i <= ab) f.bild.setTexture("kulisse", "eckfahne-an");
    for (const z of this.woelfe) this.alsWolf(z, () => this.einsetzen(einsetzKachel(x, z.nr)));
    if (this.spielerZahl === 1) this.cameras.main.centerOn(this.wolf.x, this.wolf.y);
  }

  /** Start an einem Gamepad, eben gedrueckt (nicht gehalten). Nur Bedienung, nie Spieleingabe. */
  private padStartGedrueckt(): boolean {
    const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
    const jetzt = [...pads].some((p) => !!p?.connected && !!p.buttons[9]?.pressed);
    const neu = jetzt && !this.padStartVorher;
    this.padStartVorher = jetzt;
    return neu;
  }

  update(_zeit: number, deltaMs: number): void {
    this.kameraRandStellen(false);
    // Der Bot faehrt feste Bilder: Jedes rechnet, und nichts bleibt liegen. Ein
    // Rest aus dem ersten echten Bild nach dem Start lief sonst in jeden Lauf
    // hinein und machte ihn von der Wanduhr abhaengig (ADR 0041).
    // Ein Mitschnitt spielt mit den Bildlaengen des Menschen nach und rechnet darum wie er.
    const rechnen = this.fluessig.rechnen(deltaMs), bot = !!this.bot?.aktiv && !this.menschTakt;
    this.angespart = bot ? deltaMs : this.angespart + deltaMs;
    /*
     * ☰ UND ESC HALTEN AN (ADR 0069) - in jedem Bild gefragt, nicht erst im
     * Rechenschritt: Der Finger auf ☰ zaehlt nur in einem Bild, und in dem
     * rechnet die Welt nicht immer (Schirme ueber 60 Hz, spiel/fluessig.ts;
     * der Wolf im Aus). Die Pause aendert an der Welt nichts, sie haelt sie an.
     */
    const padStart = this.padStartGedrueckt();
    if (!this.geschafft && (padStart || this.gedrueckt("auswahl")) && this.pauseOeffnen()) return;
    // Ohne Rechenschritt fragt `bedienen` hier; mit fragt es der Schritt an seiner alten Stelle.
    if (!bot && !rechnen) { this.bedienen(); return; }
    const dt = Math.min(this.angespart, 50) / 1000;   // ein Ruckler darf nicht durch den Boden werfen
    this.angespart = 0;
    // Der Bot entscheidet VOR allem anderen: Er soll dieselben Tasten
    // druecken wie ein Mensch, nicht auf das Ergebnis reagieren.
    if (this.bot?.aktiv) { this.bot.schritt(this.botWelt(), dt); this.botDabei = true; }
    this.schritt(dt);
    // Pokal, Medaillen, Funkeln und die Punkte am Ende - reine Anzeige, nach der Spieluhr (ADR 0067).
    this.pokalSchau.stellen(this.uhr, this.gefuellt, this.level.GRENZEN, this.platinMoeglich);
    this.punkteFlug.stellen(this.uhr);
    this.punkteFlug2.stellen(this.uhr);
    // Zu zweit: Kamera, Schilder und Blasen - nach allem anderen, reine Anzeige.
    if (this.koopKamera) this.koopZeigen(dt);
  }

  /**
   * DIE KAMERA NEBEN DEN TOUCH-KNOEPFEN - reine Anzeige.
   *
   * Am Levelanfang steht der Wolf ganz links, und die Kamera kann nicht
   * weiter nach links als bis zum Levelrand. Auf Handy und Tablet lagen
   * darum die Knoepfe links unten genau auf dem Wolf (Testrunde 2). Mit
   * sichtbaren Steuerknoepfen darf die Kamera so weit ueber den
   * linken Rand hinaus, dass der Wolf rechts neben den Knoepfen steht. Die
   * Welt bleibt, wie sie ist: Ihre Grenzen (physics.world) aendern sich
   * nicht, der Wolf startet an derselben Stelle, und nichts im Spiel liest
   * die Kamera (Bestweg-Pruefung mit erzwungenem Rand, ADR 0074). Zu zweit
   * gilt derselbe Rand fuer die Kamera fuer zwei (koop-kamera.ts): Am Handy
   * lag sonst der Knopf ▼ ueber den Namensschildern (ADR 0076).
   *
   * `start`: beim Levelstart gleich hinstellen, statt hinzufahren.
   */
  private kameraRandStellen(start: boolean): void {
    // Zu zweit setzt Spieler 2 um KOOP.VERSATZ Kacheln hinter Spieler 1 ein; um so viel
    // weiter muss der Rand reichen, sonst steht er unter dem Knopf ▶.
    const rand = this.touchKnoepfe?.steuerSichtbar
      ? KAMERA_RAND_TOUCH + (this.spielerZahl > 1 ? W.k(KOOP.VERSATZ) : 0) : 0;
    if (rand === this.kameraLinks) return;
    const k = this.cameras.main, b = k.getBounds();
    k.setBounds(b.x + this.kameraLinks - rand, b.y, b.width - this.kameraLinks + rand, b.height);
    // Stand die Kamera am linken Rand, steht sie am neuen.
    if (start && k.scrollX <= b.x + 0.5) k.setScroll(b.x + this.kameraLinks - rand, k.scrollY);
    this.kameraLinks = rand;
    this.koopKamera?.randLinks(rand);
  }

  /**
   * ?, ↻, UND AM ZIEL ▶▶ UND ☰ - in jedem Bild gefragt, wie ☰ vor dem Tor.
   *
   * Ein Fingertipp zaehlt nur in dem einen Bild, in dem der Finger aufsetzt
   * (touch-knoepfe.ts). Bis zum 29.12.2026 stand diese Abfrage nur im
   * Rechenschritt, und der laeuft auf einem 120-Hz-Schirm nur in jedem
   * zweiten Bild (spiel/fluessig.ts): ↻ und ? reagierten dort meist nicht
   * (Testrunde). Jetzt fragt der Schritt an derselben Stelle wie vorher, und
   * in den Bildern ohne Schritt fragt update(). So bleibt ein Bild mit Schritt
   * genau, wie es war - auch fuer den Mitschnitt, der nach einem "nochmal" den
   * Stand nach diesem Bild festhaelt (spiel/mitschnitt.ts). Nichts davon
   * veraendert die Welt: ? stellt nur die Anzeige, die anderen verlassen den
   * Lauf. Faehrt ein Bot, antwortet `gedrueckt` fuer diese Tasten immer nein.
   * Gibt wahr zurueck, wenn die Szene gewechselt wird.
   */
  private bedienen(): boolean {
    if (this.touchKnoepfe?.befehl("auftrag")) this.auftragBis = this.uhr + W.AUFTRAG_DAUER;
    const spieler = this.spielerZahl;
    /*
     * NOCHMAL. Vorher war nach dem Tor Schluss im Wortsinn - es half nur
     * noch Neuladen. Die Taste gibt es ueberall, nicht nur am Ziel: Wer
     * sich verrannt hat, soll nicht erst ins Wasser springen muessen.
     */
    if (this.gedrueckt("nochmal")) {
      /*
       * Zu zweit an einem Geraet nimmt "nochmal" den Lauf auch dem anderen:
       * erst die Frage an beide (ADR 0076). Die Pause haelt nur an, sie aendert
       * nichts, und dieses Bild rechnet zu Ende wie ohne sie (scene.pause wirkt
       * erst vor dem naechsten). Am Ziel ist nichts mehr zu verlieren.
       */
      if (this.spielerZahl === 2 && !this.geschafft && this.pauseErlaubt()) { this.pauseOeffnen("nochmal"); return false; }
      /*
       * Allein mit dem Finger fragt ↻ erst: Es sitzt neben ☰, und beim wilden Tippen verlor ein Kind
       * so seinen Lauf (Testrunde 01.01.2027). Die Pause geht auf, "Nochmal" ist gewaehlt - ein
       * zweiter Tipp dort faengt neu an, "Weiter" spielt weiter. R auf der Tastatur bleibt sofort:
       * Eine Taste drueckt man nicht aus Versehen beim Laufen.
       */
      if (!this.geschafft && this.touchKnoepfe?.befehl("nochmal") && !this.tasten.nochmal.some((t) => t.isDown)
        && this.pauseOeffnen("nochmal")) return false;
      this.auftragNichtWieder = this.auftragWeg; this.scene.restart(); return true;
    }
    if (!this.geschafft) return false;
    // ☰ und Esc halten vor dem Tor an (ADR 0069). Am Ziel ist nichts mehr zu verlieren: zur Auswahl, wie es im Bild steht.
    if (this.probieren && (this.gedrueckt("auswahl") || this.gedrueckt("weiter"))) { this.zumBauen(); return true; }
    if (this.marktLevel && (this.gedrueckt("auswahl") || this.gedrueckt("weiter"))) { this.zumMarkt(); return true; }
    if (this.gedrueckt("auswahl")) { this.scene.start("auswahl", { level: this.levelName, spieler }); return true; }
    if (this.gedrueckt("weiter")) {
      const n = naechstesLevel(this.levelName);
      if (n) this.scene.start("probe", { level: n.name, spieler });
      else this.scene.start("auswahl", { level: this.levelName, spieler });
      return true;
    }
    return false;
  }

  /**
   * EIN RECHENSCHRITT DER WELT.
   *
   * Allein ist es die Rechnung von vor dem Koop, in derselben Reihenfolge:
   * Jede Schleife ueber `lagen` laeuft dann genau einmal, fuer Spieler 1.
   * Zu zweit rechnet jeder Wolf seinen Teil (Sprung, Lauf, Tritt) in seinem
   * eigenen Zustand (`alsWolf`), und die Welt rechnet einmal fuer alle.
   * Faellt allein der Wolf aus, steht die Welt bis zum Wiedereinsetzen -
   * zu zweit nur, wenn keiner mehr steht.
   */
  private schritt(dt: number): void {
    const lagen: WolfLage[] = this.woelfe.map((z) => {
      const koerper = z.wolf.body as Phaser.Physics.Arcade.Body;
      return { z, koerper, amBoden: koerper.blocked.down || koerper.touching.down, vx: 0, hockt: false, richtung: 0 };
    });
    const uhrVorher = this.uhr;
    this.uhr += dt;
    this.schiri.stellen(this.uhr);
    this.landschaftStellen();
    for (const l of lagen) this.alsWolf(l.z, () => this.schraegeSchritt(l.koerper, l.amBoden, uhrVorher));
    // Wo Klappe und Kahn eben noch standen - daraus die Geschwindigkeit
    // eines Balls, der gerade von ihnen herunterrollt (mitfahren).
    const traegerVorher = new Map(this.traeger.map((t) => [t.name, this.lageVon(t.bild)]));

    // --- Die Klappbruecke. Gedreht wird um das Scharnier; der Koerper ist
    //     nur da, solange sie flach genug zum Stehen ist.
    for (const t of this.klappen) {
      const auf = klappeAuf(this.uhr + t.versatz);
      t.bild.setAngle(-auf * W.BRUECKE_WINKEL);
      const traegt = klappeTraegt(auf);
      const kk = t.koerper.body as Phaser.Physics.Arcade.StaticBody;
      if (kk.enable !== traegt) kk.enable = traegt;
      this.waageStellen(t);
    }

    // --- Der Kahn treibt. Wer auf ihm steht, wird mitgenommen: Arcade
    //     nimmt von sich aus niemanden mit, das muss von Hand geschehen.
    for (const t of this.kaehne) {
      const alt = t.bild.x;
      t.bild.x = kahnX(this.uhr + t.versatz, t.von, t.bis);
      t.koerper.x = t.bild.x;
      (t.koerper.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
      for (const { z, koerper, amBoden } of lagen)
        if (z.lebt && amBoden
            && Math.abs(koerper.bottom - t.koerper.y) < 6
            && koerper.right > t.koerper.x
            && koerper.left < t.koerper.x + t.koerper.width) {
          z.wolf.x += t.bild.x - alt;
        }
    }
    this.dorf?.schritt(dt, this.uhr, lagen.map(({ z, koerper, amBoden }) => ({
      lebt: z.lebt && !this.geschafft, amBoden, koerper,
      nehmen: (dx: number) => { z.wolf.x += dx; },
      treffer: (x: number) => { this.alsWolf(z, () => this.treffer(x, "kugel")); },
      platzverweis: () => { this.alsWolf(z, () => { if (this.verwundbar && this.lebt) this.aus("auto"); }); },
    })));
    if (this.markt) for (const { z } of lagen) if (z.nr > 0) z.schubs = Math.max(0, z.schubs - dt);
    this.markt?.schritt(dt, this.uhr, lagen.map(({ z, koerper, amBoden }) => ({
      lebt: z.lebt && !this.geschafft, amBoden, koerper,
      nehmen: (dx: number, dy: number) => { z.wolf.x += dx; z.wolf.y += dy; },
      schubsen: (vx: number, vy: number, taumel: number) => {
        if (z.taumel > 0) return;
        koerper.setVelocity(vx, vy);
        if (z.nr === 0) z.taumel = this.markt!.stand.schubs = taumel;
        else z.taumel = z.schubs = taumel;
      },
    })),
    [...this.beute.getChildren(), ...this.gegner.getChildren()] as Phaser.Physics.Arcade.Image[],
    this.fuechse.getChildren() as Phaser.Physics.Arcade.Sprite[]);
    this.hafen?.schritt(dt, this.uhr, lagen.map(({ z, koerper, amBoden }) => ({
      lebt: z.lebt && !this.geschafft, amBoden, koerper, blick: z.blick,
      nehmen: (dx: number, dy: number) => { z.wolf.x += dx; z.wolf.y += dy; },
    })), this.beute.getChildren() as Phaser.Physics.Arcade.Image[]);
    this.meer?.schritt(dt, this.uhr, lagen.map(({ z, koerper, amBoden }) => ({
      lebt: z.lebt && !this.geschafft, amBoden, koerper,
      nehmen: (dx: number, dy: number) => { z.wolf.x += dx; z.wolf.y += dy; },
    })));
    this.moor?.schritt(dt, this.uhr, lagen.map(({ z, koerper, amBoden }) => ({
      lebt: z.lebt && !this.geschafft, amBoden, koerper,
      nehmen: (dx: number, dy: number) => { z.wolf.x += dx; z.wolf.y += dy; },
    })));
    this.bosseln?.schritt(this.uhr, lagen.map(({ z, koerper }) => ({
      lebt: z.lebt && !this.geschafft, koerper, taumelt: z.taumel > 0,
      stossen: (richtung: 1 | -1) => { this.alsWolf(z, () => this.kugelStoss(richtung)); },
    })));
    // Was auf Klappe und Kahn liegt, faehrt mit - vor dem Ausscheiden
    // unten: Die Welt wartet nicht, bis der Wolf wieder steht.
    this.mitfahren(traegerVorher, dt);

    // --- Aus und zurueck. Wer nicht steht, rechnet diesen Schritt nicht weiter.
    const weiter = lagen.filter((l) => this.alsWolf(l.z, () => this.ausOderWeiter(l, dt)));
    // Wer nicht steht, merkt sich trotzdem, ob er Springen haelt: Wer im Aus oder in der
    // Blase gedrueckt haelt, springt nach dem Wiederkommen erst nach einem neuen Druck.
    for (const l of lagen) if (!weiter.includes(l)) this.alsWolf(l.z, () => { this.sprungtasteNeu(); });
    if (!weiter.length) return;

    // Koop-Level: Raeuberleiter, Platten, Doppelpass - vor dem Bewegen, damit der Schwung zaehlt.
    if (this.kiebitze.length) kiebitzeStellen(this.kiebitze, weiter.map((l) => l.koerper.center.x), this.uhr);
    this.koopStellen?.schritt(dt, this.uhr, weiter.map(({ z, koerper, amBoden }) =>
      ({ nr: z.nr, lebt: z.lebt, amBoden, hockt: z.geduckt, koerper,
         nehmen: (dx: number, dy: number) => { z.wolf.x += dx; z.wolf.y += dy; } })));
    for (const l of weiter) this.alsWolf(l.z, () => this.bewegen(l, dt));
    // Zu zweit: Wer zu weit zurueckliegt, wird vom Bildrand mitgenommen.
    if (lagen.length > 1) this.zusammenhalten();

    /**
     * --- FUECHSE.
     *
     * Wer in die Kabine geht, geht wirklich: Er laeuft bis aus dem Bild
     * und wird dann geloescht. Alle anderen gehen auf ihrem Stueck hin
     * und her und schiessen, wenn der Wolf in Sicht ist.
     */
    for (const f of this.fuechse.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      const fk = f.body as Phaser.Physics.Arcade.Body;
      const heim = f.getData("heim") as number;
      if (heim) {
        // Er laeuft weiter - bis er aus dem Bild ist oder die Zeit um ist.
        fk.setVelocityX(W.FUCHS_FLUCHT);
        if (this.uhr - heim > W.FUCHS_WEG_NACH) f.destroy();
        continue;
      }
      const freut = f.getData("freut") as number;
      if (freut) {
        // Waehrend er sich freut, bleibt er stehen - sonst sieht man das
        // Gesicht nicht, auf das es ankommt.
        fk.setVelocityX(0);
        if (this.uhr - freut > W.FUCHS_FREUT_DAUER) {
          f.setData("freut", 0);
          bildWechseln(f, "kulisse", artVon(f).ruhe, artVon(f).breite);
        }
        continue;
      }
      /**
       * Die Richtung wird JEDES BILD neu gesetzt, nicht nur beim Umkehren.
       *
       * Einmal beim Anlegen gesetzt reichte nicht: Der Fuchs stand still.
       * Gemessen - in 1,2 Sekunden null Pixel gelaufen, vx null. Eine
       * Geschwindigkeit, die man einmal setzt, haelt in Arcade nur, bis
       * irgendetwas sie anfasst.
       */
      let richtung = f.getData("richtung") as number;
      /**
       * Wer festsitzt, bleibt stehen. Siehe FUCHS_KLEMM_PAUSE: Zwei
       * Kehrtwenden ohne Fortschritt dazwischen heissen Klemme, und
       * gegen eine Wand weiterzurudern sieht schlechter aus, als sie
       * anzuschauen.
       */
      const inKlemme =
        this.uhr - (((f.getData("klemmt") as number) ?? 0)) < W.FUCHS_KLEMM_PAUSE;
      /**
       * EIN FUCHS NIMMT GELAENDE.
       *
       * Vorher lief er stur zwischen zwei x-Werten auf einer Ebene hin
       * und her - ein Fuchs auf Schienen. Jetzt schaut er voraus:
       *
       *   Boden da, auch eine Stufe tiefer  -> weiter
       *   Kante, und darunter nichts        -> umdrehen (Wasser)
       *   Stufe im Weg                      -> hinaufhuepfen
       *
       * von/bis bleiben als aeussere Leine: Ein Fuchs soll sein Revier
       * nicht verlassen, sonst steht am Ende das halbe Level voller
       * Fuechse an einer Stelle.
       */
      if (inKlemme) {
        // steht - die Richtung bleibt, wie sie war
      } else if (f.x <= (f.getData("von") as number)) richtung = 1;
      else if (f.x >= (f.getData("bis") as number)) richtung = -1;
      else if (fk.onFloor()) {
        const vorn = f.x + richtung * (f.displayWidth * 0.6);
        /**
         * NUR DAS ZAEHLT, WAS IN LAUFRICHTUNG IM WEG STEHT.
         *
         * Hier stand `blocked.left || blocked.right`, ohne zu fragen,
         * wohin der Fuchs ueberhaupt will. Zwischen zwei Heuballen war
         * immer eine der beiden Seiten blockiert - also kehrte er um,
         * und im naechsten Bild aus demselben Grund wieder zurueck.
         * Sechzig Kehrtwenden je Sekunde am selben Fleck.
         */
        const imWeg = richtung > 0 ? fk.blocked.right : fk.blocked.left;
        /**
         * Und eine Sperre dahinter, als zweites Netz: Wer gerade gekehrt
         * hat, kehrt so bald nicht wieder. Sonst genuegt eine Lage, die
         * in BEIDE Richtungen einen Grund hergibt - ein Ball vorn, eine
         * Wand hinten - und das Zappeln ist zurueck.
         */
        const seitKehrt = (f.getData("seitKehrt") as number) ?? 0;
        const kehren = () => {
          if (this.uhr - seitKehrt < W.FUCHS_KEHRT_PAUSE) return;
          const kehrtX = (f.getData("kehrtX") as number) ?? f.x;
          if (seitKehrt > 0 && Math.abs(f.x - kehrtX) < f.displayWidth * 0.5) {
            f.setData("klemmt", this.uhr);   // zweimal gekehrt, nichts gewonnen
          }
          richtung = -richtung;
          f.setData("seitKehrt", this.uhr);
          f.setData("kehrtX", f.x);
        };
        if (imWeg) {
          // Stufe im Weg - hinauf, wenn sie zu schaffen ist, sonst umkehren.
          const stufe = this.kanteBei(vorn, fk.bottom - W.k(W.FUCHS_STUFE), fk.bottom - 3);
          if (stufe !== null) fk.setVelocityY(-W.FUCHS_SPRUNG);
          else kehren();
        } else if (this.kanteBei(vorn, fk.bottom - 3, fk.bottom + W.k(W.FUCHS_ABSATZ)) === null) {
          kehren();                      // Kante, und darunter nur Wasser
        }
      }
      const keiler = f.getData("art") === "keiler";
      const sauer = !!f.getData("sauer");

      /**
       * VERFOLGUNG - UND WIE MAN SIE SIEHT, OHNE EIN SYMBOL ZU MALEN.
       *
       * Ein Gegner, der nur stur seine Strecke abgeht, ist ein
       * Hindernis, kein Gegner. Also merkt er den Wolf jetzt - aber
       * unter zwei Bedingungen, die zusammengehoeren:
       *
       * ERSTENS verlaesst er dabei NIE seine Strecke. Ein Gegner, der
       * durchs ganze Level folgt, faellt ins Wasser, sammelt sich mit
       * anderen an einer Stelle und nimmt jeder Stelle ihren Charakter.
       * Innerhalb seiner Strecke wird er schnell und gezielt, an ihren
       * Enden bleibt er stehen.
       *
       * ZWEITENS STUTZT er erst. Er haelt an, dreht sich zum Wolf, und
       * dann erst rennt er los. Diese Pause IST das Zeichen - sie liest
       * sich wie eine Reaktion und braucht kein Ausrufezeichen ueber dem
       * Kopf, das nicht zum Stickerstil passt. Wer sie sieht, hat eine
       * knappe halbe Sekunde, etwas zu tun.
       *
       * Die Merkweite ist KUERZER als die Wurfweite: Erst sieht man den
       * Gegner schiessen, dann erst kommt er.
       */
      // Zu zweit schaut er auf den, der ihm am naechsten steht; allein ist das der eine.
      const ziel = this.zielFuer(f.x), zw = ziel.wolf;
      const sicht = keiler && sauer ? W.KEILER_SAUER_SICHT : W.GEGNER_MERKT;
      const abstand = Math.abs(f.x - zw.x) / W.KACHEL;
      const vonX = f.getData("von") as number, bisX = f.getData("bis") as number;
      const wolfAufStrecke = zw.x > vonX - W.k(1.5)
                          && zw.x < bisX + W.k(1.5);
      let jagt = false, stutzt = false;
      if (ziel.lebt && !this.geschafft && !f.getData("faengt")
          && abstand <= sicht && wolfAufStrecke) {
        if (!f.getData("seitGemerkt")) f.setData("seitGemerkt", this.uhr);
        const seit = this.uhr - (f.getData("seitGemerkt") as number);
        richtung = Math.sign(zw.x - f.x) || richtung;
        if (seit < W.GEGNER_STUTZT) stutzt = true;
        else jagt = true;
      } else {
        f.setData("seitGemerkt", 0);
      }
      /**
       * An den Enden der Strecke ist Schluss, auch in der Jagd - UND AN
       * JEDER KANTE.
       *
       * Das zweite fehlte zuerst, und es kostete einen Gegner: Die
       * Abgrundpruefung der Patrouille steht WEITER OBEN, die Jagd
       * ueberschreibt die Richtung aber DANACH. Ein jagender Keiler lief
       * damit ueber die Kante hinaus und fiel durch die Welt - gemessen
       * bei y 555000, also ueber zwanzig Sekunden Fall. Wer eine
       * Entscheidung spaeter trifft, muss ihre Pruefung mitnehmen.
       */
      let amEnde = (richtung > 0 && f.x >= bisX)
                || (richtung < 0 && f.x <= vonX);
      if ((jagt || stutzt) && !amEnde && fk.onFloor()) {
        const vorn = f.x + richtung * (f.displayWidth * 0.6);
        if (this.kanteBei(vorn, fk.bottom - 3,
                          fk.bottom + W.k(W.FUCHS_ABSATZ)) === null) amEnde = true;
      }

      f.setData("richtung", richtung);
      const grund = keiler ? W.KEILER_TEMPO : W.FUCHS_TEMPO;
      const tempo = grund * Math.max(
        jagt ? W.GEGNER_JAGD_TEMPO : 1,
        keiler && sauer ? W.KEILER_SAUER_TEMPO : 1);
      fk.setVelocityX(inKlemme || stutzt || (jagt && amEnde)
        ? 0 : richtung * tempo);
      f.setFlipX(f.getData("blickLinks") ? richtung > 0 : richtung < 0);

      /**
       * Ein Torwart schiesst NICHT von sich aus. Er antwortet nur auf
       * das, was man ihm entgegenschiesst - und bis dahin steht er im
       * Weg. Das macht ihn zum Tor statt zur zweiten Fuchsart.
       */
      if (keiler) {
        // Nach dem ersten Kopfsprung haelt er sich kurz den Kopf, steht
        // dann wieder auf - und ist sauer. Der Rotstich sagt das, ohne
        // dass ein drittes Bild dafuer noetig waere.
        const rappelt = (f.getData("rappeltBis") as number) ?? 0;
        if (rappelt) {
          fk.setVelocityX(0);
          if (this.uhr >= rappelt) {
            f.setData("rappeltBis", 0);
            bildWechseln(f, "kulisse", artVon(f).ruhe, artVon(f).breite);
            f.setTint(0xffb8ab);
          }
          continue;
        }
        const faengt = f.getData("faengt") as number;
        if (faengt) {
          fk.setVelocityX(0);                       // mit Ball bleibt er stehen
          if (this.uhr - faengt >= W.KEILER_FANG_DAUER) {
            f.setData("faengt", 0);
            bildWechseln(f, "kulisse", artVon(f).ruhe, artVon(f).breite);
            this.alsWolf(ziel, () => this.keilerWirft(f));
          }
          continue;
        }
        /**
         * Ein UNGEREIZTER Torwart schiesst nicht von sich aus - er
         * antwortet nur auf das, was man ihm entgegenschiesst. Ein
         * SAUERER wirft auch ohne Anlass: Das ist der Unterschied, den
         * der erste Kopfsprung macht.
         */
        if (sauer && abstand <= W.KEILER_SAUER_SICHT && abstand > 1.6
            && this.uhr - (f.getData("letzter") as number) > W.FUCHS_WURF) {
          f.setData("letzter", this.uhr);
          this.alsWolf(ziel, () => this.keilerWirft(f));
        }
        continue;
      }
      const weit = Math.abs(f.x - zw.x) / W.KACHEL;
      if (weit > W.FUCHS_SICHT || weit < 1.6) continue;
      // Wer am Zebrastreifen wartet, wird nicht beschossen - sonst bestraft
      // das Spiel genau das, was es verlangt. Danach zaehlt die Pause neu.
      if (this.dorf?.wartet()) { f.setData("letzter", this.uhr); continue; }
      if (this.uhr - (f.getData("letzter") as number) < W.FUCHS_WURF) continue;
      f.setData("letzter", this.uhr);
      const zum = Math.sign(zw.x - f.x) || 1;
      const ball = this.gegner.create(f.x + zum * 26, f.y - W.k(0.5),
        "kulisse", "ball-gegner") as Phaser.Physics.Arcade.Image;
      // DER BALL WEISS, VON WEM ER KOMMT. Ohne das ueberlebt er seinen
      // Fuchs, und das Besiegen lohnt sich weniger, als es soll.
      ball.setScale(this.masz).setDepth(TIEFE_WOLF).setData("vater", f);
      const b = ball.body as Phaser.Physics.Arcade.Body;
      b.setCircle(ball.width / 2);
      /**
       * Zwei Schuesse, zwei Antworten: Der Flachschuss rollt und will
       * weggetreten werden, die Flanke fliegt auf Kopfhoehe und will
       * unterlaufen werden.
       */
      if (weit <= W.FLANKE_WEITE && this.zufall() < W.FLANKE_ANTEIL) {
        /**
         * DIE FLANKE ZIELT. Sie kommt dort, wo der Wolf steht, auf
         * Kopfhoehe an - nicht auf gut Glueck. Wer stehen bleibt, kriegt
         * sie; wer sich duckt, laesst sie durch. Erst dadurch ist das
         * Ducken eine Antwort und keine Zierde.
         */
        ball.setData("flanke", true);
        const wk = zw.body as Phaser.Physics.Arcade.Body;
        /**
         * AUF DIE STANDHOEHE ZIELEN, nicht auf die jetzige.
         *
         * Zuerst stand hier wk.height - und damit zielte der Fuchs genau
         * auf den geduckten Kopf. Gemessen: Ducken half bei 3, 5 und 6,5
         * Kacheln kein einziges Mal. Der Ball muss dorthin, wo der Kopf
         * STUENDE; nur dann ist Ducken eine Antwort.
         */
        const kopf = wk.bottom - this.koerperH * this.masz * W.FLANKE_ZIEL;
        /**
         * UEBER DEN KOERPER ZIELEN, nicht ueber das Bild.
         *
         * Der Atlas beschneidet jedes Bild auf seine deckende Flaeche;
         * der Kreiskoerper sitzt darum nicht in der Bildmitte. Gemessen:
         * Eine aufs Bild gezielte Flanke kam 14 px zu hoch an und flog
         * auch ueber den STEHENDEN Wolf hinweg - sie traf nie jemanden.
         */
        const versatz = b.center.y - ball.y;
        b.setVelocity(zum * W.FLANKE_TEMPO, flankenHub(
          zw.x - ball.x, kopf - (ball.y + versatz),
          W.FLANKE_TEMPO, W.SCHWERKRAFT, W.FLANKE_HUB));
      } else {
        b.setVelocityX(zum * W.GEGNER_TEMPO);
      }
      // Ein Ball ROLLT: Abprall, Rollwiderstand, und er dreht sich dabei.
      b.setBounce(W.GEGNER_ABPRALL, W.GEGNER_ABPRALL);
      b.setDragX(W.GEGNER_REIBUNG);
    }

    /**
     * Ausmisten, und ROLLEN.
     *
     * Vorher wurde hier jede Umdrehung auf null gesetzt - der Ball rutschte
     * wie ein Klotz und blieb mit gleicher Geschwindigkeit laufen, egal
     * was unter ihm war. Jetzt dreht er sich mit dem, was er wirklich an
     * Weg zuruecklegt, und der Rollwiderstand bremst ihn aus.
     */
    for (const g of this.gegner.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const gk = g.body as Phaser.Physics.Arcade.Body;
      if (g.y > W.k(16) || g.x < -80 || g.x > W.k(this.level.LEVEL_BREITE) + 80) { g.destroy(); continue; }
      const schwindet = g.getData("schwindet") as number | undefined;
      if (schwindet !== undefined) {
        const p = (this.uhr - schwindet) / SCHWINDEN_DAUER;
        if (p >= 1) { g.destroy(); continue; }
        g.setScale(this.masz * (1 - p)).setAlpha(1 - p);
      }
      if (!g.getData("weg")) g.rotation += (gk.velocity.x / (g.width / 2)) * dt;
      // Ein ausgerollter Ball liegt nur noch im Weg; weg damit.
      if (gk.onFloor() && Math.abs(gk.velocity.x) < 12) g.destroy();
    }
    // Angestossene Baelle: Die Uhr laeuft. Wer sie nicht rechtzeitig
    // tritt, verliert sie - sie rollen aus und verblassen.
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const an = b.getData("angestossen") as number;
      if (!an || b.getData("weg")) continue;
      const bk = b.body as Phaser.Physics.Arcade.Body;
      if (bk.onFloor()) b.rotation += (bk.velocity.x / (b.width / 2)) * dt;
      if (this.uhr - an > W.BALL_GNADE) {
        b.setAlpha(Math.max(0, b.alpha - dt * 1.4));
        if (b.alpha <= 0.02) this.ballVerloren(b);
      }
    }
    /**
     * JEDER WACHE BALL KOMMT ZUR RUHE.
     *
     * Mit Schwerkraft und Abprall federt ein Arcade-Koerper am Boden ewig nach: Jede Landung gibt
     * 0,58 der Fallgeschwindigkeit zurueck, und ein Bild Schwerkraft kommt immer dazu. Das bleibt
     * bei g*dt/(1-0,58), gemessen 51 px/s, stehen - ein Pixel auf und ab, fuer immer. Liegen zwei
     * solche Baelle aneinander, schieben sich die Kreise dabei auch seitwaerts hin und her
     * (Rueckmeldung 23.12.2026: "der Ball zittert und geht immer hin und her").
     * Darum: Am Boden und so langsam federt er nicht mehr, und steht er, RUHT er ganz - ohne
     * Schwerkraft, solange etwas unter ihm ist. Mit Schwerkraft sank er sonst alle zwei, drei
     * Bilder einen halben Pixel ein. Ein Tritt, ein Stoss oder ein fehlender Boden weckt ihn.
     *
     * WAS UNTER IHM IST, MUSS AUCH TRAGEN. Die Klappe schaltet ihren Koerper ab, wenn sie
     * aufgeht (`enable`), bleibt dabei aber im Suchbaum der festen Koerper, und overlapRect
     * fragt nur den Baum. Ohne die Frage nach `enable` hielt ein abgeschalteter Klappenkoerper
     * den Ball, und er hing ueber dem Wasser, wo eben noch die Klappe lag
     * (Rueckmeldung 29.12.2026, Level 2).
     *
     * KOMMT ER AUF ETWAS ZUR RUHE, DAS SICH BEWEGT, faehrt er mit (aufsteigen, R6): Dann liegt
     * er wie ein Ball, der dort von Anfang an lag - fest, ohne Schwerkraft, als Kind des Decks.
     */
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      const bk = b.body as Phaser.Physics.Arcade.Body;
      if (!b.active) continue;
      if (b.getData("ruht")) {
        const traegt = bk.velocity.x === 0 && bk.velocity.y === 0 && !bk.allowGravity
          && this.physics.overlapRect(bk.x + 2, bk.bottom + 0.5, bk.width - 4, 3, true, true)
            .some((o) => o !== bk && o.enable && !this.woelfe.some((z) => o === z.wolf.body));
        if (traegt) continue;
        b.setData("ruht", false);
        bk.setAllowGravity(true);
        bk.bounce.y = W.BALL_ABPRALL;
        continue;
      }
      if (!bk.allowGravity) continue;
      const liegt = bk.blocked.down || bk.touching.down;
      if (liegt && Math.abs(bk.velocity.y) < W.BALL_RUHE_Y) {
        bk.setVelocityY(0);
        bk.bounce.y = 0;
        if (Math.abs(bk.velocity.x) < W.BALL_RUHE_X) {
          bk.setVelocityX(0).setAllowGravity(false).setAngularVelocity(0);
          if (this.aufsteigen(b)) bk.setImmovable(true);
          else b.setData("ruht", true);
        }
      } else if (!liegt) bk.bounce.y = W.BALL_ABPRALL;
    }
    // JEDER Ball ertrinkt. Ein Ball, der ins Wasser faellt, ist weg -
    // egal ob getreten, angestossen oder von einem anderen angerempelt.
    for (const gruppe of [this.beute, this.gegner]) {
      for (const b of gruppe.getChildren() as Phaser.Physics.Arcade.Image[]) {
        if (!b.active) continue;
        const bk = b.body as Phaser.Physics.Arcade.Body;
        if (imWasser(b.x, bk.bottom, this.kanaele,
                     W.k(this.level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE)) {
          if (gruppe === this.beute) this.ballVerloren(b);
          else b.destroy();
        }
      }
    }
    // Weggetretene eigene Baelle: fliegen, dann verschwinden sie.
    for (const b of this.beute.getChildren() as Phaser.Physics.Arcade.Image[]) {
      if (!b.getData("weg")) continue;
      if (b.y > W.k(16) || b.x < -80 || b.x > W.k(this.level.LEVEL_BREITE) + 80) { b.destroy(); continue; }
      const bk = b.body as Phaser.Physics.Arcade.Body;
      // Rollen: die Drehung kommt vom zurueckgelegten Weg, nicht von einer
      // festen Zahl. Ein liegender Ball dreht sich nicht.
      if (bk.onFloor()) b.rotation += (bk.velocity.x / (b.width / 2)) * dt;
      // Erst liegen lassen, dann ausblenden - sonst sieht man das Springen
      // gar nicht, auf das es ankommt.
      if (this.uhr - (b.getData("seit") as number) > W.BALL_BLEIBT) {
        b.setAlpha(Math.max(0, b.alpha - dt * 0.9));
        if (b.alpha <= 0.02) b.destroy();
      }
    }

    /**
     * --- SCHUSS. Auch in der Luft - der Volley.
     *
     * Der Tritt verlangte frueher Bodenkontakt. Das kostete mehr, als es
     * einbrachte: Ein Ball auf einem Heuballen liess sich nur holen,
     * indem man danebensprang, landete und dann trat; eine Flanke auf
     * Kopfhoehe konnte man im Sprung nur erdulden. Beides fuehlt sich
     * falsch an bei einer Figur, deren ganzer Zweck das Treten ist.
     *
     * SCHUSS_DAUER (0,4 s) bleibt die Bremse - ein Tritt je 0,4 s, am
     * Boden wie in der Luft. Das Ducken verliert dadurch nichts: Wer
     * springt, um eine Flanke zu volleyen, ist waehrenddessen in der
     * Luft und kann nicht ausweichen. Die Entscheidung wird dadurch
     * interessanter, nicht leichter.
     */
    for (const l of weiter) if (l.z.lebt) this.alsWolf(l.z, () => {
      if (this.seitSchuss !== null) {
        const vorher = this.seitSchuss;
        this.seitSchuss += dt;
        if (vorher < W.SCHUSS_TRIFFT_AB && this.seitSchuss >= W.SCHUSS_TRIFFT_AB) this.tritt();
        if (this.seitSchuss >= W.SCHUSS_DAUER) this.seitSchuss = null;
      } else if (this.gedrueckt("schiessen") && this.taumel <= 0 && !this.geschafft) {
        this.seitSchuss = 0;
      }
    });

    /**
     * --- ECKFAHNEN ERREICHEN.
     *
     * Die Fahne wird GEHOLT, nicht nur passiert: Erst wenn der Wolf an ihr
     * vorbei ist, geht sie an, und erst dann rettet sie. Das ist der
     * Unterschied zwischen "ich war ungefaehr dort" und "ich habe es bis
     * dahin geschafft".
     */
    // Zu zweit holt sie, wer vorn ist.
    // Im Koop-Level nicht ueber ein geschlossenes Tor hinaus: Dort setzen beide wieder ein.
    const ganzVorn = Math.max(...weiter.filter((l) => l.z.lebt).map((l) => l.z.wolf.x));
    const vorn = this.koopStellen ? this.koopStellen.grenze(ganzVorn) : ganzVorn;
    for (let i = this.letzteRettung + 1; i < this.fahnen.length; i++) {
      const fa = this.fahnen[i]!;
      if (vorn < W.k(fa.x)) break;
      this.letzteRettung = i;
      fa.bild.setTexture("kulisse", "eckfahne-an");
      this.melden({ art: "fortschritt", grund: "rettung" });
    }

    // --- Das Tor. Es oeffnet mit Bronze UND genug getretenen Baellen.
    const offen = stadionOffen(this.gefuellt, this.getreten, this.level.GRENZEN, this.dorf?.zettel());
    const sb = this.torSchranke.body as Phaser.Physics.Arcade.StaticBody;
    if (sb.enable === offen) sb.enable = !offen;
    // Der Balken schwenkt hoch, statt dass das Bild heller wird.
    this.schrankeAuf = Phaser.Math.Clamp(
      this.schrankeAuf + (offen ? 1 : -1) * dt / W.SCHRANKE_DAUER, 0, 1);
    this.schranke.setAngle(W.SCHRANKE_WINKEL * this.schrankeAuf);
    /**
     * DURCHS TOR IST SCHLUSS.
     *
     * Vorher konnte man durchlaufen und wieder zurueckspazieren. Ein
     * Ziel, das man verlassen kann, ist kein Ziel. Jetzt bleibt der Wolf
     * stehen, die Steuerung ist aus, und er tanzt.
     */
    if (offen && !this.geschafft && vorn > W.k(this.level.STADION.x) + 160) {
      this.geschafft = true;
      this.melden({ art: "fortschritt", grund: "ziel" });
      this.zaehlen({ art: "geschafft" });
      /**
       * PLATIN WIRD AM TOR ENTSCHIEDEN, nicht beim letzten Ball.
       *
       * Es zaehlt nur, wenn kein Ball verloren ging UND keiner
       * liegengeblieben ist. Wer zwanzig von sechsundzwanzig tritt und
       * den Rest stehen laesst, hat keinen verloren - aber eben auch
       * nicht alle geholt.
       */
      const alle = this.platinMoeglich && this.getreten >= this.baelleGesamt;
      const m = metall(this.gefuellt, this.level.GRENZEN);
      const rang = alle ? "PLATIN" : m?.toUpperCase();
      // Unter Bronze geht das Tor nicht auf - `m` gibt es hier immer.
      /*
       * WEM ES GUTGESCHRIEBEN WIRD (ADR 0078, 0083). Allein: dem aktiven Profil, als
       * Erfolg. Zu zweit: ebenfalls dem aktiven Profil, aber im eigenen Teil
       * "zusammen" - Platin allein bleibt Platin allein (ADR 0049), Punkte gibt
       * es trotzdem. Lokal ist das Spieler 1, und hat Spieler 2 sich ein Profil
       * gewaehlt, auch seinem, nach denselben Regeln (ADR 0083). Online
       * schreibt jedes Geraet seinem eigenen aktiven Profil gut: Beide rechnen
       * dasselbe Bild, beide kommen hier an.
       * Kein Bot: Online reichen die Tasten beider Geraete ueber den Bot-Anschluss
       * herein, darum gilt dort statt `botDabei` dieselbe Bedingung wie fuer die
       * Bestenliste weiter unten.
       */
      const zuZweit = lagen.length > 1;
      let laufPunkte = 0;
      // Probieren aus dem Levelmaker zaehlt nicht (ADR 0094, Stufe 2). Ein Markt-Level zaehlt eigen (unten).
      if (!this.probieren && !this.marktLevel && (this.fern ? this.verwundbar : !this.botDabei)) {
        const zweiter = zuZweit ? this.profil2 : null;
        const vorher = punkte(), vorher2 = zweiter ? punkteVon(zweiter.id) : 0;
        const erfolg = { rang: rangAmTor(this.torStand(), m), baelle: this.getreten, zeit: this.uhr };
        if (zuZweit) zusammenMerken(this.levelName, erfolg);
        else erfolgMerken(this.levelName, erfolg);
        abschlussMerken(this.levelName);
        if (zweiter) { zusammenMerkenFuer(zweiter.id, this.levelName, erfolg); abschlussMerkenFuer(zweiter.id, this.levelName); }
        // Was neu verdient ist, fliegt vom Wolf in den Zaehler (ADR 0067), zu zweit vom eigenen. Nur Anzeige.
        // Zu zweit zeichnet die Weltkamera das Level, nicht die Hauptkamera (spiel/koop-kamera.ts).
        const cam = this.cameras.main, v = this.koopKamera?.sicht() ?? { x: cam.worldView.x, y: cam.worldView.y, zoom: cam.zoom };
        const imBild = (w: Phaser.GameObjects.Sprite) => { const k = w.getTopCenter(); return { x: (k.x - v.x) * v.zoom, y: (k.y - v.y) * v.zoom }; };
        const meiner = this.woelfe[this.fern ? fernSitzung()?.zustand.platz ?? 0 : 0]?.wolf ?? this.wolf;
        this.pokalSchau.tafelWeg();
        // Online steht oben in der Mitte schon die Zeile mit dem Partner: Der Zaehler rueckt darunter.
        // Mit zwei Profilen am Geraet steht jeder Zaehler zur Seite seines Schilds, Spieler 1 links.
        const zwei = zweiter && this.woelfe[1];
        laufPunkte = punkte() - vorher;
        this.punkteFlug.starten(this.uhr, vorher, laufPunkte, imBild(meiner), this.fern ? 44 : 0,
          zwei ? { x: -140, rand: this.woelfe[0]!.aussehen.schild.farbe, name: this.woelfe[0]!.schild?.text ?? "" } : undefined);
        if (zweiter && zwei) this.punkteFlug2.starten(this.uhr, vorher2, punkteVon(zweiter.id) - vorher2, imBild(zwei.wolf), 0,
          { x: 140, rand: zwei.aussehen.schild.farbe, name: zwei.schild?.text ?? "" });
      }
      /*
       * DAS BONUS-QUIZ (ADR 0087): nur allein und nur fuer einen Menschen. Zu
       * zweit gibt es keins - zwei Kinder in verschiedenen Klassen an einer
       * Frage, und wessen Bonus waere es? Der Knopf aendert am Lauf nichts mehr.
       */
      // EIN LEVEL AUS DEM MARKT (ADR 0099): Punkte nur beim ersten Schaffen, im eigenen gar nicht - je Profil,
      // auch fuer Spieler 2 mit eigenem Profil. Erfolge, Saison und Bestenliste bleiben unberuehrt.
      let marktNeu = false;
      if (this.marktLevel && !this.botDabei && gespeichert()) {
        const zweiter = zuZweit ? this.profil2 : null;
        const vorher = punkte(), vorher2 = zweiter ? punkteVon(zweiter.id) : 0;
        if (!this.marktLevel.eigen) marktNeu = marktAbschlussMerken(aktiv().id, this.marktLevel.id);
        if (zweiter) marktAbschlussMerken(zweiter.id, this.marktLevel.id);
        const cam = this.cameras.main, v = this.koopKamera?.sicht() ?? { x: cam.worldView.x, y: cam.worldView.y, zoom: cam.zoom };
        const imBild = (w: Phaser.GameObjects.Sprite) => { const k = w.getTopCenter(); return { x: (k.x - v.x) * v.zoom, y: (k.y - v.y) * v.zoom }; };
        const zwei = zweiter && this.woelfe[1];
        this.pokalSchau.tafelWeg();
        if (punkte() > vorher) this.punkteFlug.starten(this.uhr, vorher, punkte() - vorher, imBild(this.wolf), 0,
          zwei ? { x: -140, rand: this.woelfe[0]!.aussehen.schild.farbe, name: this.woelfe[0]!.schild?.text ?? "" } : undefined);
        if (zweiter && zwei && punkteVon(zweiter.id) > vorher2) this.punkteFlug2.starten(this.uhr, vorher2, punkteVon(zweiter.id) - vorher2,
          imBild(zwei.wolf), 0, { x: 140, rand: zwei.aussehen.schild.farbe, name: zwei.schild?.text ?? "" });
      }
      if (!zuZweit && !this.probieren && !this.marktLevel && this.quizErlaubt()) this.bonusKnopfZeigen(laufPunkte);
      // Fuer die Bestenliste allein UND zu zweit (ADR 0060): der Lauf bis einschliesslich dieses Bildes.
      const lauf = this.laufbuch?.abschliessen({ rang: rangAmTor(this.torStand(), m), baelle: this.getreten });
      // Zu zweit legt das Geraet den Lauf fuer jedes Profil ab, das mitgespielt hat; der Dienst
      // fuehrt beide zu einem Eintrag zusammen (ADR 0086). Ohne Profil fuer Spieler 2: "& Gast".
      // Probieren vom Start bis ins Ziel: Dieser Lauf darf mit dem Level in den Markt (ADR 0099).
      if (lauf && !this.botDabei && this.probieren?.ab === 0) this.durchgespielt = lauf;
      if (lauf && !this.botDabei && !this.probieren && !this.marktLevel && gespeichert()) {
        // Mit dem Look, den jeder Wolf dabei trug (ADR 0100) - neben dem Lauf, nicht in ihm.
        void laufMerken(aktiv().id, lauf, zuZweit ? { spieler: 1, ...(this.profil2 ? {} : { gast: true as const }) } : undefined,
          meineLookKennungen());
        if (zuZweit && this.profil2) void laufMerken(this.profil2.id, lauf, { spieler: 2 }, lookKennungenVon(this.profil2.id));
      }
      // Online zu zweit (ADR 0058) hat kein Laufbuch: Dort zeichnet der Gleichlauf auf. Seine
      // Aufzeichnung steht erst, wenn dieses Bild fertig gerechnet ist (fern-spiel.ts) - darum danach.
      // Kein Blick auf botDabei: Online reichen die Tasten beider Geraete ueber den Bot-Anschluss herein.
      // Probieren zu zweit aus dem Levelmaker (ADR 0102) zaehlt fuer keine Liste; den Lauf legt der Halter am Entwurf ab.
      if (this.fern && bestenlisteDa() && this.verwundbar && gespeichert() && !this.probieren && !this.marktLevel) {
        const rangHier = rangAmTor(this.torStand(), m), baelle = this.getreten, profil = aktiv().id;
        // Jedes Geraet reicht denselben Lauf fuer sein Profil ein, mit seinem Platz (ADR 0086).
        const spieler = (fernSitzung()?.zustand.platz ?? 0) === 0 ? 1 as const : 2 as const;
        queueMicrotask(() => {
          const f = fernSitzung()?.letzterLauf;
          // Zeit wie auf dem Dienst: Takt "fest", jedes Bild 1/60 s.
          const l = f ? laufAusFern(f, { rang: rangHier, baelle, zeitMs: Math.round(f.ergebnis.bilder * FEST_MS) }) : null;
          if (l && laufPruefen(l).ok) void laufMerken(profil, l, { spieler }, meineLookKennungen());
        });
      }
      const naechstes = naechstesLevel(this.levelName);
      if (this.probieren) this.ausText.setText((rang ? `${zuZweit ? "Zu zweit geschafft" : "Geschafft"}! ${rang}!` : "Geschafft!")
        + (this.durchgespielt && marktDa() ? "\nJetzt kannst du es im Markt zeigen."
          : this.fern && this.probieren?.ab === 0 && marktDa() ? "\nJetzt könnt ihr es im Markt zeigen."
          : this.probieren?.ab && marktDa() ? `\n${NUR_VON_VORN}` : "")
        + (this.touchKnoepfe?.sichtbar ? "\n\nAls Nächstes: zurück zum Bauen" : "\n\nEnter: zurück zum Bauen\nR: nochmal")).setVisible(true);
      else if (this.marktLevel) this.ausText.setText((rang ? `${zuZweit ? "Zu zweit geschafft" : "Geschafft"}! ${rang}!` : "Geschafft!")
        + (marktNeu ? "\nZum ersten Mal geschafft!" : "")
        + (this.touchKnoepfe?.sichtbar ? "\n\nAls Nächstes: zurück zum Markt" : `\n\nEnter: zurück ${this.marktLevel.von === "auswahl" ? "zu den Favoriten" : "zum Markt"}\nR: nochmal`))
        .setVisible(true);
      else this.ausText.setText((rang ? `${zuZweit ? "Zu zweit geschafft" : "Geschafft"}! ${rang}!` : "Geschafft!")
        + (alle ? `\nAlle ${this.baelleGesamt} Bälle weggetreten.` : "")
        // Mit dem Finger stehen die Knoepfe da (▶▶ weiter, ↻ nochmal, ☰ Levels): keine Tasten nennen.
        + (this.touchKnoepfe?.sichtbar
          ? (naechstes ? `\n\nAls Nächstes: „${naechstes.titel}“` : "\n\nDas war das letzte Level!")
          : (naechstes ? `\n\nEnter: weiter zu „${naechstes.titel}“` : "\n\nDas war das letzte Level!")
            + `\nR: nochmal   ·   ${naechstes ? "Esc" : "Enter"}: Levelauswahl`)).setVisible(true);
      for (const l of lagen) l.koerper.setVelocityX(0);
    }

    // --- STECKT ER? Erst nach STECKT_NACH Sekunden ohne Fortschritt, und
    //     nur einmal je Festsitzen (logik/ereignisse.ts). Gefragt wird fuer Spieler 1.
    const erster = weiter.find((l) => l.z.nr === 0);
    if (erster && this.steckWache.schritt(dt, this.wolf.x / W.KACHEL, !this.geschafft)) {
      const grund = this.steckWache.urteil(steckGrund(this.steckLage(erster.richtung)),
                                           erster.richtung !== 0);
      if (grund) this.melden({ art: "steckt", grund });
    }

    if (this.bedienen()) return;

    this.alsWolf(weiter[0]!.z, () => this.torZeigen(offen));

    // --- Darstellung: die Entscheidung faellt in der frameworkfreien Logik
    let soll = "";
    for (const l of weiter) if (l.z.lebt) this.alsWolf(l.z, () => {
      const { amBoden, koerper, vx, hockt } = l;
      const lage: Lage = {
        amBoden, tempo: vx, steigen: koerper.velocity.y,
        seitAbsprung: this.seitAbsprung, seitAufsetzen: this.seitAufsetzen, hockt,
      };
      /**
       * WAS GERADE WICHTIGER IST.
       *
       * Die Reihenfolge ist keine Geschmacksfrage: Jubel schlaegt alles
       * (das Spiel ist vorbei), Autsch schlaegt den Schuss (man kann nicht
       * treten, waehrend man taumelt), und beides schlaegt das Laufen.
       */
      if (this.seitAutsch !== null) {
        this.seitAutsch += dt;
        if (this.seitAutsch >= W.TAUMEL_DAUER) this.seitAutsch = null;
      }
      const jetzt = this.geschafft ? "jubel"
        : this.seitAutsch !== null ? "autsch"
        : this.seitSchuss !== null ? "schuss"
        : this.schraege?.startsWith("dach") && amBoden ? "hocke"
        : animationFuer(lage);
      if (this.wolf.anims.currentAnim?.key !== this.anim(jetzt)) this.wolf.anims.play(this.anim(jetzt), true);
      if (l === weiter[0]) soll = jetzt;
      this.blick = blickFuer(vx, this.blick);
      this.wolf.setFlipX(this.blick === -1);
    });
    const { koerper, amBoden, vx } = weiter[0]!;

    // Verborgen wird nichts geschrieben: Ein Text zeichnet bei jeder Aenderung neu, und niemand liest ihn.
    // Sichtbar viermal je Sekunde: Jedes Neuschreiben laedt eine Textur hoch und verfaelschte die Bildrate darunter.
    if (this.anzeige.visible && anzeigeFaellig()) this.anzeige.setText(
      `${soll.padEnd(9)} vx ${vx.toFixed(0).padStart(4)}  vy ${koerper.velocity.y.toFixed(0).padStart(5)}` +
      `  ${amBoden ? "Boden" : "Luft "}  ${this.klappen.length ? `Bruecke ${this.klappen.map((t) => (t.koerper.body as Phaser.Physics.Arcade.StaticBody).enable ? "zu " : "auf").join("/")}` : ""}` +
      `  Stuerze ${this.stuerze}` +
      `\n${torText(this.gefuellt, this.getreten, this.level.GRENZEN, this.dorf?.zettel())}` +
      `  ·  Pokal ${metall(this.gefuellt, this.level.GRENZEN)?.toUpperCase() ?? "noch keiner"}` +
      `  (${this.gefuellt} Punkte)` +
      `  ·  Platin ${this.platinMoeglich
        ? `noch drin (${this.getreten}/${this.baelleGesamt})`
        : `verspielt (${this.getreten}/${this.baelleGesamt})`}` +
      (lagen.length > 1 ? `\nSpieler 1: WASD, F schiesst  ·  Spieler 2: Pfeile, L schiesst`
        : `\nPfeile oder WASD  ·  Leertaste springt  ·  X schiesst`) +
      `  ·  Baelle liegen im Weg - wegtreten!` +
      `\n${bildrateText()}`);
  }

  /**
   * Faellt er aus, oder steht er noch? Allein endet mit `false` der ganze
   * Schritt - wie vor dem Koop das `return` an dieser Stelle.
   */
  private ausOderWeiter(l: WolfLage, dt: number): boolean {
    const { koerper } = l;
    if (!this.lebt) {
      // Zu zweit: in der Blase unterwegs zum anderen.
      if (this.w.blase) { this.blaseFliegt(dt); return false; }
      this.seitAus += dt;
      this.wolf.anims.play(this.anim("fallen"), true);
      if (this.seitAus >= W.AUS_DAUER) this.zurueck();
      return false;
    }
    const sturz = sturzGrund(this.wolf.x, koerper.bottom, this.kanaele,
      W.k(this.level.BODEN_ZEILE) + W.WASSER_UNTER_KANTE, this.physics.world.bounds.bottom);
    if (sturz) {
      this.aus(sturz);
      return false;
    }
    return true;
  }

  /**
   * IST SPRINGEN EBEN NEU GEDRUECKT? Fuer den Wolf, der gerade dran ist; merkt sich
   * dabei, ob die Taste unten ist. Einmal je Rechenschritt und Wolf aufrufen.
   *
   * Gesprungen wird nur beim Wechsel von los zu gedrueckt (ADR 0082). Vorher hielt
   * ein gedrueckter Knopf den Sprungpuffer jedes Bild frisch, und wer Springen
   * festhielt, huepfte nach jeder Landung von selbst weiter - ein Kind, das den
   * Knopf auf dem Tablet liegen liess, sprang ohne Ende. Die Flanke entsteht hier
   * aus dem Tastenzustand je Bild, den alle Geraete gleich liefern (Tastatur,
   * Finger, Gamepad, Bot, Folge, online die Masken beider): Zwei Geraete, die
   * dieselben Masken rechnen, sehen dieselbe Flanke.
   *
   * Regelfassung 1 (alte Laeufe der Bestenliste): Jedes Bild mit gedrueckter Taste zaehlt.
   */
  private sprungtasteNeu(): boolean {
    const unten = this.gedrueckt("springen") && !this.geschafft;
    const neu = unten && (this.regelSprung === 1 || !this.sprungGehalten);
    this.sprungGehalten = unten;
    return neu;
  }

  /** Sprung, Lauf, Pokal, Zettel - fuer den Wolf, der gerade dran ist. */
  private bewegen(l: WolfLage, dt: number): void {
    const { koerper, amBoden } = l;
    // --- Kojotenzeit und Sprungpuffer. Der Puffer laeuft ab dem letzten NEUEN Druck.
    this.seitBoden = amBoden ? 0 : this.seitBoden + dt;
    this.seitSprungtaste = this.sprungtasteNeu() ? 0 : this.seitSprungtaste + dt;
    if (amBoden && !this.warAmBoden) this.seitAufsetzen = 0;
    else if (this.seitAufsetzen !== null) this.seitAufsetzen += dt;
    if (this.seitAbsprung !== null) this.seitAbsprung += dt;
    this.warAmBoden = amBoden;

    const darfSpringen = this.seitBoden <= W.KOJOTE && this.seitAbsprung === null;
    if (darfSpringen && this.seitSprungtaste <= W.PUFFER) {
      koerper.setVelocityY(-W.ABSPRUNG);
      this.seitAbsprung = 0;
      this.seitBoden = 99;          // nicht zweimal aus demselben Boden springen
      this.seitSprungtaste = 99;    // den Puffer verbrauchen
    }
    if (amBoden && this.seitAbsprung !== null && this.seitAbsprung > 0.1) this.seitAbsprung = null;

    // --- Variable Sprunghoehe: losgelassen heist gekuerzt
    // Wen ein Autoscooter erwischt, der fliegt - er hat ja keine Taste gehalten.
    // Fuer Spieler 1 zaehlt der Markt mit, fuer jeden weiteren dessen eigener Zaehler.
    const geschubst = (this.w.nr === 0 ? this.markt?.stand.schubs ?? 0 : this.w.schubs) > 0
      || (this.koopStellen?.schwingt(this.w.nr) ?? false);
    if (!this.gedrueckt("springen") && koerper.velocity.y < 0 && !geschubst)
      koerper.setVelocityY(koerper.velocity.y * W.SPRUNG_ABBRUCH);

    // --- Schwerkraft von Hand, damit der Fall schwerer wiegt als der Stieg
    const g = W.SCHWERKRAFT * (koerper.velocity.y > 0 ? W.FALL_FAKTOR : 1);
    koerper.setGravityY(g - (this.physics.world.gravity.y ?? 0));
    if (koerper.velocity.y > W.FALL_HOECHST) koerper.setVelocityY(W.FALL_HOECHST);

    // --- Waagerecht
    const hockt = amBoden && this.gedrueckt("hocken") && !this.geschafft;
    // Hinhocken sofort, Aufstehen nur mit Platz ueber dem Kopf.
    if (hockt !== this.geduckt && (hockt || this.platzZumAufstehen())) this.hocken(hockt);
    /**
     * TAUMELN. Eine halbe Sekunde ohne Steuerung nach einem Treffer.
     *
     * Das ist der Teil der Strafe, den man nicht an einer Zahl abliest,
     * sondern in den Fingern merkt: Der Rueckstoss traegt, und man kann
     * nichts dagegen tun. Ueber eine Kante traegt er seit ADR 0073 nicht
     * mehr - wer aber auf Klappe oder Kahn taumelt, kann trotzdem baden.
     */
    this.taumel = Math.max(0, this.taumel - dt);
    const richtung = (this.taumel > 0 || this.geschafft) ? 0
      : (this.gedrueckt("rechts") ? 1 : 0) - (this.gedrueckt("links") ? 1 : 0);
    const anteil = amBoden ? 1 : W.LUFT_ANTEIL;
    let vx = koerper.velocity.x;
    /*
     * AUF EIS (ADR 0090) greifen die Pfoten schlechter: anfahren und bremsen
     * nur mit einem Anteil. Ueber dem Hoechsttempo - wer geduckt aufs Eis
     * schlittert - wird abgebremst statt abgeschnitten: Man rutscht weiter.
     * Ohne Eis ist es die Rechnung von vorher, Zeile fuer Zeile.
     */
    if (amBoden && this.bosseln?.aufEis(koerper)) {
      const g = griff(true), vorher = Math.abs(vx);
      if (richtung !== 0) {
        vx += richtung * W.BESCHLEUNIGUNG * g.anlauf * dt;
        const hoechst = hockt ? W.HOCKE_TEMPO : W.RENN_TEMPO;
        if (Math.abs(vx) > hoechst)
          vx = Math.sign(vx) * (vorher > hoechst ? Math.max(hoechst, vorher - W.BREMSUNG * g.bremse * dt) : hoechst);
      } else if (!geschubst) {
        const ab = W.BREMSUNG * g.bremse * dt;
        vx = Math.abs(vx) <= ab ? 0 : vx - Math.sign(vx) * ab;
      }
    } else if (richtung !== 0) {
      vx += richtung * W.BESCHLEUNIGUNG * anteil * dt;
      // Geduckt wird gekrochen, nicht gerannt.
      const hoechst = hockt ? W.HOCKE_TEMPO : W.RENN_TEMPO;
      vx = Phaser.Math.Clamp(vx, -hoechst, hoechst);
    } else if (!geschubst) {
      const ab = W.BREMSUNG * anteil * dt;
      vx = Math.abs(vx) <= ab ? 0 : vx - Math.sign(vx) * ab;
    }
    // Auf dem Walm rutscht man, ob man will oder nicht. Springen geht.
    if (this.schraege?.startsWith("dach") && amBoden)
      vx = Math.min(RUTSCH_TEMPO, Math.max(0, koerper.velocity.x) + RUTSCH_ZUG * dt);
    /*
     * DER RUECKSTOSS ENDET AN DER KANTE (ADR 0073). Solange er nach einem
     * Treffer taumelt, traegt ihn der Stoss nicht von festem Grund ueber die
     * Kante. Vorher landete er am ersten Ufer von Level 1, wurde vom Ball
     * des ersten Fuchses getroffen und lag im Wasser - Karten leer, zurueck
     * an den Start, und das bei den meisten Testspielern in den ersten
     * fuenfzehn Sekunden. Ein Schubs vom Autoscooter ist kein Treffer und
     * bleibt, wie er ist.
     */
    if (this.taumel > 0 && !geschubst && vx !== 0) {
      const traeger = this.physics.world.staticBodies;
      const fuss = koerper.bottom, dort = koerper.center.x + vx * dt;
      vx = rueckstossAnDerKante(vx, amBoden || grundUnter(koerper.left, koerper.right, fuss, traeger),
                                grundUnter(dort, dort, fuss, traeger));
    }
    koerper.setVelocityX(vx);

    // --- Pokale. Die liegen weiter frei - sie sind der Fund, nicht die
    //     Arbeit, und fuellen auf einen Schlag mit.
    this.schonfrist = Math.max(0, this.schonfrist - dt);
    for (const [i, p] of this.pokale.entries()) {
      // Was noch jemand bewacht, ist blass: sehen ja, nehmen nein.
      if (this.hafen) p.bild.setAlpha(this.hafen.gesperrt(i) ? 0.45 : 1);
      if (!p.bild.visible || this.markt?.gesperrt(i) || this.hafen?.gesperrt(i)) continue;
      if (Phaser.Math.Distance.Between(p.bild.x + p.bild.displayWidth / 2,
            p.bild.y - p.bild.displayHeight / 2, this.wolf.x, koerper.center.y) <= 48) {
        p.bild.setVisible(false);
        this.gefuellt += W.FUND_WERT[p.art];
        this.melden({ art: "fortschritt", grund: "pokal" });
      }
    }
    for (const _ of this.dorf?.einpacken(this.wolf.x, koerper.center.y) ?? [])
      this.melden({ art: "fortschritt", grund: "zettel" });
    l.vx = vx; l.hockt = hockt; l.richtung = richtung;
  }
}

/**
 * Die alten Wolf-Felder der Szene leiten auf den Wolf, der gerade dran ist
 * (`w`, ADR 0049). Sie stehen am Prototyp, nicht am Objekt: Ein Spielstand
 * sieht sie dadurch nicht als eigene Felder, und `declare` oben sorgt dafuer,
 * dass kein Klassenfeld sie verdeckt.
 */
for (const f of WOLF_FELDER)
  Object.defineProperty(SzeneProbe.prototype, f, {
    get(this: { w: Record<string, unknown> }) { return this.w[f]; },
    set(this: { w: Record<string, unknown> }, v: unknown) { this.w[f] = v; },
    configurable: true,
  });
