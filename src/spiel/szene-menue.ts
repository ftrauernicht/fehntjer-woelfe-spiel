/**
 * DAS HAUPTMENUE - der Startbildschirm (ADR 0045).
 *
 * Kinder von 6 bis 12 lesen hier wenig: Jede Kachel hat ein Bild und EIN
 * Wort. Was nur Erwachsene angeht, liegt hinter der Elternschranke (ADR 0065, 0074):
 * die Schalter (Profile, Online) unter dem Zahnrad bei den
 * Einstellungen, die Spendenwege unter "i" bei den Infos.
 *
 * Eine Szene, mehrere Seiten: Die Landschaft dahinter bleibt stehen, nur der
 * Vordergrund wird neu gebaut. Entschieden wird hier nichts - was "Weiter"
 * startet und ob die Elternschranke aufgeht, rechnet logik/menue.ts.
 *
 * Bedienung: Maus und Finger loesen beim LOSLASSEN aus, und nur auf dem Knopf,
 * auf dem sie heruntergingen. Wer sich vertippt, kann so noch wegziehen - und
 * ein Druck, der eine neue Seite oeffnet, trifft dort nicht gleich den
 * naechsten Knopf. Tastatur: Pfeile oder WASD, Enter oder Leertaste, Esc zurueck.
 *
 * Profile (ADR 0047): Gibt es mehrere oder hat eines einen Bildcode, waehlt
 * zuerst jedes Kind sich selbst ("Wer spielt?"). Auf einem frischen Geraet
 * fragt "Los!" nach dem Namen - gewuerfelt aus den Wortlisten, nie getippt.
 * Loeschen liegt hinter der Elternschranke.
 *
 * Weiterspielen auf anderen Geraeten (ADR 0052): nur, wenn der Bau eine
 * Dienstadresse hat. Die Karte zum Weiterspielen und "Neue Karte" liegen hinter der
 * Elternschranke; "Ich hab schon einen Wolf" steht bei "Wer spielt?".
 *
 * Online (ADR 0066): EIN Schalter fuer Weiterspielen, Online zu zweit und
 * Bestenliste, dazu oeffnet er den Fanshop. Ist er aus, zeigt die Kachel
 * "Fanshop" ein Schloss. Kinder werden an Erwachsene verwiesen, nie zum
 * Einschalten gedraengt.
 */
import Phaser from "phaser";
import * as W from "../logik/werte.js";
import { LEVEL_LISTE } from "../logik/level-liste.js";
import { TOUCH_WAHLEN, type TouchWahl } from "../logik/einstellungen.js";
import {
  aufgabeText, naechster, tippen, weiterKachel,
  type Aufgabe, type Richtung,
} from "../logik/menue.js";
import {
  pinFestlegen, pinGesetzt, pinStand, pinVergessenMelden, SCHRANKE_FRAGE, SCHRANKE_KIND, SCHRANKE_PIN_FRAGE, SCHRANKE_TITEL,
  schrankePruefen, schrankeZiehen, uhrzeitText, zeitpunktText,
} from "./elternschranke.js";
import { PIN_STELLEN } from "../logik/eltern-pin.js";
import { lupeMoeglich, lupeStellen, SPALTE } from "./hochkant-lupe.js";
import {
  BILDZEICHEN, CODE_LAENGE, codeStimmt, FARBEN, freieFarbe, mitspielerWahl, voll, zeilen, type Bildzeichen, type Profil,
} from "../logik/profile.js";
import { geschafft } from "./erfolge-ablage.js";
import { gibtNeues } from "../logik/fanshop.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { fanshopStand, lookVon, meinLook, punkte } from "./fanshop-ablage.js";
import type { Look } from "../logik/fanshop.js";
import { punkteBild } from "./punkte-bild.js";
import { istVorlage, lookLaden, lookTextur, lookTexturName } from "./wolf-look.js";
import { ProfilWoelfe, TITEL_BILDER } from "./profil-wolf.js";
import { KOPPEL_LAENGE, KOPPELZEICHEN, linkLesen, type Koppelzeichen } from "../logik/kopplung.js";
import { qrCode, qrSvg } from "../logik/qr.js";
import {
  abgleichBald, beiAenderung, beimDienstLoeschen, codeEinloesen, dienstDa, eingeschaltet, karteEinloesen, loeschenOffen, verbunden,
  karteErneuern, kopplungHolen, linkVergessen, wartenderLink, zustand, type EinloesErgebnis, type KopplungErgebnis,
} from "./abgleich-ablage.js";
import { karteDrucken } from "./karte-druck.js";
import { kameraDa, kameraScannen } from "./qr-kamera.js";
import {
  aktiv, angemeldet, codeSetzen, gespeichert, keinProfil, mitspieler, mitspielerSetzen, namensVorschlag, profilAnlegen, profile,
  profilLoeschen, profilWaehlen,
} from "./profil-ablage.js";
import { beiNamenGeprueft, profilName, profilZeilen } from "./betreiber-ablage.js";
import { rueckfrageHolen, rueckfrageNeu } from "./rueckfrage-ablage.js";
import { rueckfrageText } from "../logik/rueckfrage.js";
import { einstellen, einstellungen } from "./einstellungen.js";
import { flaecheKacheln } from "./kulisse-bauen.js";
import { Hintergrund, hintergrundLaden } from "./hintergrund.js";
import { menueLaden, vorholen, winkenLaden } from "./laden.js";
import { ladeanzeigeAnhaengen } from "./ladeanzeige.js";
import { levelLaden } from "./szene-probe.js";
import { mittigHalten, RAND } from "./buehne.js";
import { vollbildMoeglich, vollbildUmschalten } from "./vollbild.js";
import { beiWechsel, eingabeart, eingabeGemeldet, tastenHinweise } from "./eingabeart.js";
import { bestenlisteDa, einreichenBald, laeufeVergessen, listeAn } from "./lauf-ablage.js";
import { fernEndeText, fernSitzung, fernStarten, fernVergessen, fernZeichen, treffDa } from "./fern-spiel.js";
import { VerbindungsZeichen } from "./verbindung-zeichen.js";
import { fanshopOffen, hinweisEinmal, onlineAn, onlineAusUndLoeschen, onlineGebaut, onlineRuht, onlineSchalten } from "./online.js";
import { einwilligung } from "./einwilligung.js";
import { rechtliches, seiteOeffnen, spenden } from "./fuer-eltern.js";
import { fehlerberichteGebaut } from "./fehlerbericht.js";
import { APP_SATZ, appAngebot, appDialog, appKachelDa } from "./app-dialog.js";
import { appWeg, beiAppAenderung } from "./app.js";
import { ANGEBOT_WEGE } from "../logik/app.js";
import { spendenDa } from "../logik/spenden.js";
import { RAUM_LAENGE, RAUM_WORT, type Raumzeichen } from "../logik/fern-protokoll.js";
import { raumZeichenMalen } from "./raum-bilder.js";
import { ZEICHEN, zeichenMalen } from "./touch-knoepfe.js";
import { medaille } from "./punkte-bild.js";
import type { Schalter } from "../logik/eingabe.js";
import { STUFEN, STUFE_KURZ, stufeText, type Stufe } from "../logik/quiz-frage.js";
import { JUGENDEN } from "../logik/quiz-fussball.js";
import { fussballFuer, jugendAus, MISCHUNGEN, nurMathe, woche, wochentag, type Mischung, type QuizStand } from "../logik/quiz.js";
import { elternFrei, elternFreigeben, entwuerfeDa, levelmakerOnline, levelmakerSichtbar, levelmakerStand } from "./levelmaker-ablage.js";
import { nochText } from "../logik/levelmaker-frei.js";
import { levelmakerOeffnen, type LevelmakerProbe } from "./levelmaker-tuer.js";
import { levelmarktOeffnen, type MarktSpiel } from "./levelmarkt-tuer.js";
import { marktAn, marktDa } from "./levelmarkt-ablage.js";
import { herz } from "./markt-bild.js";

/** Ein Level aus dem Markt zu zweit (ADR 0099): erst waehlt Spieler 2 sein Profil, dann geht es hinein. */
export interface MarktProbe { readonly level: string; readonly spieler: 2; readonly markt: MarktSpiel }
import { heute, KATALOG as QUIZ_KATALOG, klasseSetzen, quizAendernFuer, quizAn, quizStand, quizStandVon } from "./quiz-ablage.js";

const SCHRIFT = "system-ui, sans-serif";
const ROT = 0xbf0b02, SCHWARZ = 0x18181b, GRAU = 0x8a9099, WEISS = 0xffffff;
const BODEN_Y = 640;
/**
 * Die Wolfsbilder des Menues kommen aus dem kleinen Atlas (ADR 0056): Er ist
 * sofort da und hat Mipmaps - im Profilschild steht der Wolf auf ein Viertel
 * verkleinert, und ohne verkleinerte Stufen zerfasert er dort zu Pixelbrei.
 */
const WOLF = "wolf-titel";
/** Das Winken der Ersteinrichtung, ein eigenes kleines Blatt (werkzeug/atlas.mjs). */
const WINKEN = "wolf-winken";
/**
 * Fuer Kinder, wo etwas "Online" braucht (Fanshop, Levelmaker, zu zweit online; Markt und Bestenliste sagen es
 * genauso). "Braucht eine Internetverbindung" stimmte nicht mit dem Geraet ueberein, das ja Internet hat:
 * Gemeint ist der Schalter (Testrunde 01.01.2027).
 */
export const ONLINE_FEHLT = "Dafür muss ein Erwachsener „Online“ einschalten.";
/** Die Tafel, auf der jede Unterseite steht. */
const TAFEL = { x: 640, y: 372, breite: 1000, hoehe: 556 };
/** Die Werbung fuer den Fanshop: der ausgelieferte Wolf mit Kappe, fuer kein Profil (ADR 0100). */
const KAPPEN_LOOK: Look = { aufsaetze: ["kappe"] };
/** Fuer werkzeug/menue-start-messen.mjs: das erste Menuebild nach dem Laden der Seite (ADR 0100). */
let ersteMarke = false;

export type Seite = "start" | "einstellungen" | "hilfe" | "ueber" | "schranke" | "erwachsene" | "spenden"
  | "profile" | "profilneu" | "code" | "codeneu" | "codealt" | "geheimfrage" | "verwalten" | "elternprofil" | "loeschen" | "rueckfrage"
  | "karte" | "erneuern" | "schonda" | "linkfrage"
  | "onlineschalter" | "onlinemehr" | "onlinepin" | "onlineaus" | "onlinefrage" | "fanshopzu" | "zuzweitfrage" | "zuzweit" | "onlinezu" | "spieler2"
  | "online" | "fernraum" | "fernbeitreten" | "fernwarten" | "fernende"
  | "klasse" | "klassefrage" | "quiz" | "quizprofil" | "fehlerberichte"
  | "einrichtung" | "einrichtunghand" | "einrichtungeltern" | "einrichtungpin" | "einrichtunglos"
  | "levelmakerzu" | "levelmakeronline" | "levelmakereltern"
  | "pin" | "pinneu" | "pinvergessen";
/**
 * Die Seiten fuer Eltern, die hochkant in einer schmalen Spalte stehen (ADR 0107, spiel/hochkant-lupe.ts):
 * der Weg der Ersteinrichtung mit allem, was von dort aus aufgeht, und die Eltern-PIN.
 */
const HOCHKANT: ReadonlySet<Seite> = new Set<Seite>(["einrichtunghand", "schranke", "einrichtungeltern", "einrichtungpin", "onlineschalter", "onlinemehr",
  // Vor dem Einschalten die Eltern-PIN, beim Ausschalten die Frage nach dem Loeschen, nach einer neuen Fassung die Frage (ADR 0109).
  "onlinepin", "onlineaus", "onlinefrage",
  "klasse", "pin", "pinneu", "pinvergessen", "erwachsene", "levelmakereltern",
  // Alles, was unter "Für Erwachsene" aufgeht: Profile (mit Rueckfragenummer, Loeschen, Karte), Bonus-Quiz, Fehlerberichte.
  "verwalten", "elternprofil", "loeschen", "rueckfrage", "karte", "erneuern", "quiz", "quizprofil", "fehlerberichte",
  // Die Spenden liegen hinter der Schranke wie alles fuer Erwachsene.
  "spenden"]);
/** Die Tafel hochkant: so breit wie die Spalte, fast so hoch wie das Bild. Links und rechts davon Text bis zum Rand. */
const HK = { breite: SPALTE - 20, links: 640 - (SPALTE - 20) / 2 + 24, rechts: 640 + (SPALTE - 20) / 2 - 24, text: SPALTE - 68 };
/**
 * Wohin Esc und "Zurück" fuehren. Die Elternschranke faellt auf die Einstellungen
 * zurueck; zu den Spenden fuehrt sie mit `nachSchranke` und faellt auf "Über" zurueck.
 */
const ZURUECK: Readonly<Partial<Record<Seite, Seite>>> =
  { einstellungen: "start", hilfe: "start", ueber: "start", schranke: "einstellungen", erwachsene: "einstellungen",
    spenden: "ueber",
    profile: "start", profilneu: "profile", code: "profile", codeneu: "einstellungen", codealt: "einstellungen",
    verwalten: "erwachsene", elternprofil: "verwalten", loeschen: "elternprofil", rueckfrage: "elternprofil",
    karte: "elternprofil", erneuern: "karte", schonda: "profile", linkfrage: "start",
    fanshopzu: "start", online: "zuzweit", zuzweitfrage: "zuzweit", onlinemehr: "onlineschalter", onlinefrage: "start",
    zuzweit: "start", onlinezu: "zuzweit", spieler2: "zuzweit",
    klasse: "einstellungen", klassefrage: "einstellungen", quiz: "erwachsene", quizprofil: "quiz", fehlerberichte: "erwachsene",
    levelmakerzu: "start", levelmakeronline: "start", levelmakereltern: "erwachsene", pinneu: "pin" };
/** Zurueck steht die Wahl auf dem Knopf, der hierher fuehrte. */
const HERKUNFT: Readonly<Partial<Record<Seite, string>>> =
  { einstellungen: "einstellungen", hilfe: "hilfe", ueber: "ueber", schranke: "erwachsene", erwachsene: "erwachsene",
    spenden: "spenden",
    profile: "profil", profilneu: "profil-neu", codeneu: "code-an", verwalten: "profile", loeschen: "loeschen",
    karte: "karte", erneuern: "erneuern", schonda: "schonda", onlineschalter: "online", fanshopzu: "fanshop",
    zuzweitfrage: "zuzweit-hier", onlinemehr: "mehr", onlineaus: "online-aus", zuzweit: "zuzweit", onlinezu: "zuzweit-online", online: "zuzweit-online",
    spieler2: "zuzweit-hier", klasse: "klasse", klassefrage: "klasse", quiz: "quiz", fehlerberichte: "fehlerberichte",
    levelmakerzu: "levelmaker", levelmakeronline: "levelmaker", levelmakereltern: "levelmaker", pin: "pin", pinneu: "pin-neu" };

/**
 * Die Farbe je Profil: hinter dem Wolf, nicht AUF ihm - der Wolf bleibt, wie
 * die Marke ihn will. Rot zuerst, das ist das Vereinsrot.
 */
const PROFILFARBEN: readonly number[] = [ROT, 0x2f6fd6, 0x3a9b4a, 0xf2c230, 0x8a4fc7, 0xf08a24, 0x22a6a6, 0xe0559b];
/** Bildcode: wie ein Telefon, 1 2 3 oben. Die Ziffern der Tastatur tippen dasselbe Feld. */
const CODE_FELD = { spalten: [720, 850, 980], reihen: [226, 342, 458], b: 112, h: 104 };

type KachelId = "weiter" | "level" | "zuzweit" | "fanshop" | "bestenliste" | "levelmaker" | "markt" | "freunde";
/**
 * Die Kacheln des Startbildschirms in Lesereihenfolge. Was `da: false` hat,
 * steht im Plan, aber noch nicht im Spiel - und wird darum gar nicht gezeigt,
 * auch nicht ausgegraut. Einblenden: `da` auf true und in `kachelTun` den Fall
 * ausfuellen. Das Raster richtet sich nach der Zahl der sichtbaren Kacheln.
 */
const KACHELN: ReadonlyArray<{ id: KachelId; da: boolean }> = [
  { id: "weiter", da: true },
  { id: "level", da: true },
  { id: "zuzweit", da: true },    // Stufe 6: lokaler Koop (ADR 0049)
  { id: "fanshop", da: true },    // Stufe 5 (ADR 0048)
  // Die weltweite Bestenliste (ADR 0060): nur im Bau mit VITE_BESTENLISTE, siehe `kachelDa`.
  { id: "bestenliste", da: true },
  // Der Levelmaker (ADR 0094, fuer alle seit ADR 0104): weg nur mit dem Notausschalter `?levelmaker=aus`, siehe `kachelDa`.
  { id: "levelmaker", da: true },
  // Der Markt fuer Level aus dem Levelmaker (ADR 0099): nur im Bau mit VITE_MARKT und wo der Levelmaker zu sehen ist.
  { id: "markt", da: true },
  { id: "freunde", da: false },   // Stufe 7: erst, wenn es den Server gibt
  // Online zu zweit (ADR 0058) hat keine eigene Kachel mehr: Es steht unter "Zu zweit" (ADR 0076).
];
/** Gibt es hinter "Für Erwachsene" etwas? Profile, Online oder "Als App installieren" (ADR 0065, 0066, 0079). */
const erwachsenenDa = (): boolean => gespeichert() || onlineGebaut() || appKachelDa();
/** Von wo der Schalter "Online" geoeffnet wurde: Dorthin fuehrt "Zurück", und nach "An" geht es dort weiter. */
type OnlineVon = "erwachsene" | "schonda" | "linkfrage" | "bestenliste" | "fanshop" | "zuzweit" | "einrichtung" | "levelmaker" | "markt"
  | "levelmakereltern" | "frage";
/**
 * "Als App installieren" in der Ersteinrichtung nur, wo es mit einem Tipp oder zwei Bildern geht
 * (ADR 0079, `ANGEBOT_WEGE`): Ein Hinweis aufs Browsermenue waere fuer den ersten Start zu viel.
 * Unter "Für Erwachsene" steht die Kachel weiter auch fuer die anderen Wege.
 */
const appMoeglich = (): boolean => appKachelDa() && ANGEBOT_WEGE.includes(appWeg());
const kachelDa = (k: { id: KachelId; da: boolean }): boolean => k.da && (k.id !== "bestenliste" || bestenlisteDa())
  && (k.id !== "levelmaker" || levelmakerSichtbar()) && (k.id !== "markt" || (marktDa() && levelmakerSichtbar()));
const WORT: Record<Exclude<KachelId, "weiter">, string> =
  { level: "Level", zuzweit: "Zu zweit", fanshop: "Fanshop", bestenliste: "Bestenliste", levelmaker: "Levelmaker", markt: "Markt", freunde: "Freunde" };

/**
 * DIE HILFE in fuenf Reitern - eine Seite mit allem waere fuer ein Kind zu
 * viel Text. Was dort ueber Tasten, Knoepfe und Gamepad steht, kommt aus
 * spiel/eingabe-quellen.ts (BELEGUNG_*, GamepadQuelle) und
 * spiel/touch-knoepfe.ts; wer dort etwas aendert, aendert es hier mit.
 */
type HilfeTeil = "ziel" | "tasten" | "zuzweit" | "tablet" | "gamepad";
const HILFE_TEILE: ReadonlyArray<[HilfeTeil, string]> =
  [["ziel", "Ziel"], ["tasten", "Tastatur"], ["zuzweit", "Zu zweit"], ["tablet", "Finger"], ["gamepad", "Controller"]];
/**
 * Die Reiter in der Reihenfolge fuer dieses Geraet: Gleich nach "Ziel" steht,
 * womit gerade gespielt wird. Am Tablet stand dort "Tastatur", und "Finger"
 * kam erst als vierter Reiter (Testrunde 29.12.2026). Getauscht wird nur
 * dieser eine Platz, der Rest bleibt, wo man ihn kennt.
 */
function hilfeTeile(): ReadonlyArray<[HilfeTeil, string]> {
  const art = eingabeart(), vorn: HilfeTeil = art === "touch" ? "tablet" : art === "pad" ? "gamepad" : "tasten";
  const liste = [...HILFE_TEILE], i = liste.findIndex(([t]) => t === vorn);
  [liste[1], liste[i]] = [liste[i]!, liste[1]!];
  return liste;
}

/** Ein Gamepad, das der Browser gerade kennt? Dann kann Spieler 2 damit spielen. */
const gamepadDa = (): boolean =>
  typeof navigator !== "undefined" && !!navigator.getGamepads && [...navigator.getGamepads()].some((p) => !!p?.connected);

/**
 * DIE ERSTEINRICHTUNG (ADR 0092): Liegt auf dem Geraet noch kein Profil, beginnt das Menue
 * mit dem Namen des Wolfs, dann kommen kurz die Eltern dran. Im Entwicklungsserver nur mit
 * `?einrichtung` in der Adresse: Die Pruefwerkzeuge starten mit leerem Speicher und erwarten
 * dort das Menue wie vorher (siehe `erstProfil`). Das gebaute Spiel zeigt sie immer.
 */
const EINRICHTUNG_GEWOLLT = !import.meta.env.DEV || new URLSearchParams(location.search).has("einrichtung");
const einrichtungNoetig = (): boolean => EINRICHTUNG_GEWOLLT && keinProfil();
/** Die Schritte der Einrichtung, wie sie `data-einrichtung` an <html> nennt (fuer werkzeug/ersteinrichtung-pruefen.mjs). */
const EINRICHTUNG_SCHRITT: Readonly<Partial<Record<Seite, string>>> =
  { einrichtung: "name", einrichtunghand: "hand", einrichtungeltern: "eltern", einrichtungpin: "pin", einrichtunglos: "los" };

/** Bis drei Kacheln eine Reihe, darueber zwei; ab sieben vier je Reihe (ADR 0099). Mittelpunkt und Groesse je Kachel. */
function raster(n: number): Array<{ x: number; y: number; b: number; h: number }> {
  const jeReihe = n > 6 ? 4 : Math.min(3, n), reihen = Math.ceil(n / jeReihe);
  // Zwei Reihen beginnen so tief, dass das Zahnrad von der rechten Kachel aus
  // noch "hoch" liegt (hoechstens 45 Grad, logik/menue.ts).
  const [b, h, abstand, obenY] = reihen === 1 ? [284, 284, 40, 376] : [236, 196, 26, 282];
  return Array.from({ length: n }, (_, i) => {
    const inReihe = Math.min(jeReihe, n - Math.floor(i / jeReihe) * jeReihe);
    const breit = inReihe * b + (inReihe - 1) * abstand;
    return { b, h,
      x: (W.BILD.breite - breit) / 2 + (i % jeReihe) * (b + abstand) + b / 2,
      y: obenY + Math.floor(i / jeReihe) * (h + abstand) };
  });
}

/** "14:32" - fuer "Die Bilder gelten bis ...". */
const uhrzeit = (ms: number): string => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

interface Knopf {
  name: string;
  x: number; y: number;
  rahmen: Phaser.GameObjects.Rectangle | Phaser.GameObjects.Arc;
  /**
   * Der rote Ring um den gewaehlten Knopf, mit Abstand. Ein Rahmen AUF dem Knopf
   * verschwand auf einem rot gefuellten (der geltenden Wahl in An/Aus).
   */
  ring: Phaser.GameObjects.Rectangle | Phaser.GameObjects.Arc;
  tun: () => void;
}
/** So weit steht der Ring vom Knopf ab, und so dick ist er. */
const RING = { abstand: 6, dicke: 6 };
/** Welche Zeichen der Hilfe die gezeichneten Touch-Knoepfe sind. */
const TOUCH_FORM: Readonly<Record<string, Schalter>> = { "◀": "links", "▶": "rechts", "▼": "hocken", "⤒": "springen" };
interface SchriftWahl { farbe?: string; fett?: boolean; breite?: number; ursprung?: [number, number]; mitte?: boolean }

export class SzeneMenue extends Phaser.Scene {
  /** Fuer werkzeug/menue-pruefen.mjs lesbar: wo man steht, was gewaehlt ist. */
  seite: Seite = "start";
  knoepfe: Knopf[] = [];
  wahl = 0;
  aufgabe: Aufgabe = { zahl: 0 };
  eingabe = "";
  /** "Neues Profil": was gerade gewuerfelt ist. */
  entwurf: { name: string; zahl: number; farbe: number } | null = null;
  /** Der Bildcode, so weit getippt. */
  codeEingabe: Bildzeichen[] = [];
  /** Beim Einrichten: die erste Eingabe, die die zweite bestaetigen muss. */
  private codeErst: Bildzeichen[] | null = null;
  /** Um welches Profil es auf "code", "elternprofil" und "loeschen" geht. */
  private profilId: string | null = null;
  /**
   * Zu zweit am Geraet (ADR 0083): "Neues Profil" und die Geheimbilder gelten gerade
   * Spieler 2. Gesetzt auf "Wer ist Spieler 2?", geloescht auf "Wer spielt?" und im Menue.
   */
  private fuerSpieler2 = false;
  /** Probieren zu zweit aus dem Levelmaker: Nach "Wer ist Spieler 2?" geht es in dieses Level statt in die Auswahl. */
  private levelmakerProbe: LevelmakerProbe | null = null;
  /** Ein Markt-Level zu zweit: wartet, bis Spieler 2 sein Profil gewaehlt hat (ADR 0099). */
  private marktProbe: MarktProbe | null = null;
  /** Kam die Elternseite des Levelmakers von seiner Kachel (dann fuehrt Zurueck dorthin) oder von "Für Erwachsene"? */
  private levelmakerVonKachel = false;
  /** Gamepad 2 auf "Wer ist Spieler 2?": was im letzten Bild gedrueckt war (wie in der Bestenliste). */
  private pad2 = { richtung: null as Richtung | null, seit: 0, a: true, b: true };
  /** Wohin es nach "Neues Profil" geht, wenn "Los!" oder "Level" danach gefragt hat. */
  private nachProfil: (() => void) | null = null;
  private codeSlots: Phaser.GameObjects.Container | null = null;
  /** Wo die drei Felder des Bildcodes stehen: nach einem falschen Versuch hoeher, damit die Hilfe Platz hat. */
  private codeSlotY = 462;
  /** "Erst die alten Bilder" (codealt): danach neue einrichten oder ausschalten. */
  private codeAltDann: "neu" | "aus" = "neu";
  /** Beim neuen Profil: wohin es nach den Geheimbildern (oder "Später") weitergeht. */
  private nachCode: (() => void) | null = null;
  /** Weiterspielen (ADR 0052): die Karte, wie der Dienst sie zuletzt gab, und die getippten acht Bilder. */
  karte: KopplungErgebnis | "laden" | null = null;
  koppelEingabe: Koppelzeichen[] = [];
  private koppelMeldung: string | null = null;
  /**
   * Was nach richtig geloester Elternschranke kommt, wenn nicht "Für Erwachsene" -
   * und wohin es bei Falsch oder Zurueck geht (statt zu den Einstellungen), mit
   * der Wahl auf `auf`.
   */
  private nachSchranke: { dann: () => void; zurueck: Seite; auf?: string; beiFalsch?: () => void } | null = null;
  /** Von wo der Schalter "Online" kam (ADR 0066). */
  onlineVon: OnlineVon = "erwachsene";
  private schonDaZurueck: Seite = "profile";
  /** Welcher Reiter der Hilfe offen ist. */
  hilfeTeil: HilfeTeil = "ziel";
  /** Das Wolkenzeichen am Profilschild: noch nicht abgeglichen. */
  private wolke: Phaser.GameObjects.Graphics | null = null;
  /** Online zu zweit: die drei Bilder, so weit getippt, und wer auf Aenderungen der Sitzung hoert. */
  fernEingabe: Raumzeichen[] = [];
  private fernAbmelden: (() => void) | null = null;
  /** Beim Eintippen: warum der letzte Versuch nicht ging (falsche Bilder), oder null. */
  private fernMeldung: string | null = null;
  /** Woher die Klassenwahl kam - dorthin geht es danach zurueck (ADR 0087, Nachtrag „Klasse“). */
  private klasseVon: "einstellungen" | "einrichtung" = "einstellungen";
  /** Gamepad 1 auf allen anderen Seiten: was im letzten Bild gedrueckt war. */
  private pad1 = { richtung: null as Richtung | null, seit: 0, a: true, b: true };
  /** Der stehende Wolf der Einrichtung, solange das Blatt mit dem Winken noch unterwegs ist. */
  private winkPlatz: Phaser.GameObjects.Image | null = null;
  /** Steht diese Seite hochkant in der schmalen Spalte (ADR 0107)? Fuer die Pruefwerkzeuge lesbar. */
  hoch = false;
  /** Dieselbe Seite nur neu legen (Handy gedreht): Aufgabe, Eingabe und Blatt bleiben. */
  private behalten = false;
  /** Die Schranke fragt die Zahl als Wort, obwohl eine PIN gilt: "PIN vergessen?" (ADR 0106). Fuer die Pruefwerkzeuge lesbar. */
  mitZahl = false;
  /** Eine Zeile auf der Schranke (Wartezeit) oder auf "Eltern-PIN" (gespeichert, andere PIN). */
  private pinMeldung: string | null = null;
  /** Beim Festlegen: die erste Eingabe, die die zweite bestaetigen muss. */
  private pinErst: string | null = null;
  /** Woher die neue PIN kam: "Für Erwachsene" (dorthin fuehrt "Zurück") oder der Schritt der Ersteinrichtung. */
  private pinVon: "erwachsene" | "einrichtung" | "online" = "erwachsene";
  /** Woher die Frage "Online ausschalten" kam (ADR 0109): Dorthin fuehrt "Zurück". */
  private ausVon: Seite = "onlineschalter";
  /** Nach "PIN vergessen": wohin "OK" fuehrt - dorthin, wo die Schranke aufging, nicht hinter sie. */
  private vergessenZurueck: { seite: Seite; auf?: string } = { seite: "einstellungen" };
  /** "Mehr zu Online" in Blaettern (Testrunde 01.01.2027): welches gerade offen ist. */
  mehrBlatt = 0;
  /** "i" auf dem Namensbild der Ersteinrichtung (K1): Zurueck fuehrt wieder zum Namen, nicht ins Menue. */
  private ueberVonEinrichtung = false;
  /** Wo die Tafel der Seite steht - fuer die Pruefwerkzeuge (Text innerhalb der Tafel, auch hochkant und bei der hohen Tafel). */
  tafelMass = { links: TAFEL.x - TAFEL.breite / 2, rechts: TAFEL.x + TAFEL.breite / 2, oben: TAFEL.y - TAFEL.hoehe / 2, unten: TAFEL.y + TAFEL.hoehe / 2 };

  private ebene!: Phaser.GameObjects.Container;
  private landschaft!: Hintergrund;
  private eingabeText: Phaser.GameObjects.Text | null = null;
  /**
   * Welcher Finger (oder die Maus) auf welchem Knopf herunterging - je Zeiger.
   * Mit nur einem Merker verlor ein Kind seinen Tipp, wenn ein zweiter Finger
   * oder der Handballen irgendwo anders auf- und wieder abging, bevor es den
   * ersten Finger hob.
   */
  private gedrueckt = new Map<number, Knopf>();
  private masz = 1;
  /** Die Profil-Woelfe in ihrem Look (ADR 0100) und der stehende Wolf unten links. */
  woelfe!: ProfilWoelfe;
  private standWolf!: Phaser.GameObjects.Image;
  private wolfMasz = 1;
  private wolfAnker = { x: 0.5, y: 1 };

  constructor() { super("menue"); }

  preload(): void {
    ladeanzeigeAnhaengen(this, "menue");
    menueLaden(this);
    hintergrundLaden(this, "spetzerfehn");
    // Fuer die Fanshop-Kachel: der Wolf mit Kappe (klein, nichts umzufaerben).
    lookLaden(this, [KAPPEN_LOOK]);
  }

  /** `auf`: Wer aus dem Fanshop zurueckkommt, steht wieder auf dessen Kachel. */
  create(daten?: { auf?: string; fern?: "warten" | "ende"; eltern?: "bestenliste" | "markt"; levelmakerProbe?: LevelmakerProbe; marktProbe?: MarktProbe }): void {
    const { zoom, teile } = this.cache.json.get("kulisse-info") as
      { zoom: number; teile: Record<string, { oberkante: number }> };
    const wolf = this.cache.json.get("wolf-info") as { zoom: number; anker: { x: number; y: number } };
    this.masz = 1 / zoom; this.wolfMasz = 1 / wolf.zoom; this.wolfAnker = wolf.anker;
    this.cameras.main.setBackgroundColor("#8fc5e8");
    mittigHalten(this);
    if (!ersteMarke) {
      ersteMarke = true;
      this.game.events.once(Phaser.Core.Events.POST_RENDER, () => performance.mark("menue-erstes-bild"));
    }
    // Was "Los!" startet, schon holen, waehrend das Kind noch schaut (ADR 0056).
    vorholen(this.game, (s) => levelLaden(s, weiterKachel(geschafft(), LEVEL_LISTE.map((l) => l.name)).level));

    // Dieselbe Buehne wie die Levelauswahl: Wer von dort zurueckkommt, sieht keinen Sprung.
    this.landschaft = new Hintergrund(this, "spetzerfehn", 8000);
    flaecheKacheln(this, "kulisse", { links: "moor-links", mitte: "moor-mitte", rechts: "moor-rechts" },
      -40 - RAND, W.BILD.breite + 40 + RAND, BODEN_Y - teile["moor-links"]!.oberkante, this.masz);
    // Jeder Wolf, der fuer ein Profil steht, in dessen Look (ADR 0100). Geladen wird, was dafuer fehlt,
    // erst nach dem ersten Bild - vorgemerkt fuer alle Profile, damit "Wer spielt?" und ein Wechsel gleich stehen.
    this.woelfe = new ProfilWoelfe(this, TITEL_BILDER, "menue-look");
    this.woelfe.vormerken(profile().liste.map((p) => lookVon(p.id)));
    this.standWolf = this.add.image(120, BODEN_Y, WOLF, "idle-00").setScale(this.wolfMasz).setOrigin(wolf.anker.x, wolf.anker.y)
      .setName("stand-wolf");

    this.ebene = this.add.container(0, 0).setDepth(10);
    this.gedrueckt.clear();
    this.fuerSpieler2 = false;
    this.mitZahl = false; this.behalten = false; this.ueberVonEinrichtung = false; this.pinMeldung = null; this.pinErst = null;
    this.levelmakerProbe = daten?.levelmakerProbe ?? null;
    this.marktProbe = daten?.marktProbe ?? null;
    // Einmalige Auftraege nicht stehen lassen: Phaser gibt einem spaeteren scene.start("menue") ohne Daten
    // die alten wieder mit, und dann stuende man erneut vor der Schranke oder vor "Wer ist Spieler 2?".
    if (daten && (daten.eltern || daten.levelmakerProbe || daten.marktProbe)) {
      const { eltern: _e, levelmakerProbe: _l, marktProbe: _m, ...rest } = daten;
      this.sys.settings.data = rest;
    }
    this.pad1 = { richtung: null, seit: 0, a: true, b: true };   // A, das ins Menue fuehrte, nicht gleich werten
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => { this.gedrueckt.delete(p.id); });
    this.input.keyboard!.on("keydown", (ev: KeyboardEvent) => this.taste(ev));
    // Stufe 3 (ADR 0103): Ein Name vom Betreiber erscheint erst nach der Pruefung seiner Signatur - dann neu zeichnen.
    this.events.once("shutdown", beiNamenGeprueft(() => {
      if (["start", "profile", "verwalten", "elternprofil", "rueckfrage"].includes(this.seite)) this.zeigen(this.seite, { auf: this.knoepfe[this.wahl]?.name });
    }));
    this.events.once("shutdown", beiAenderung(() => {
      if (this.seite === "rueckfrage") this.zeigen("rueckfrage", { auf: this.knoepfe[this.wahl]?.name });
      // Ein Loeschauftrag ist durch (ADR 0109): Der Satz "steht noch aus" geht weg.
      if (this.seite === "onlineschalter") { this.behalten = true; this.zeigen("onlineschalter", { auf: this.knoepfe[this.wahl]?.name }); }
      this.wolkeStellen();
      // Die Karte als Link, waehrend das Spiel schon offen war.
      if (wartenderLink() && this.seite !== "linkfrage" && this.seite !== "schranke" && this.seite !== "onlineschalter"
        && this.seite !== "onlinemehr" && this.seite !== "onlinepin" && this.seite !== "onlineaus") this.zeigen("linkfrage");
    }));
    // Meldet sich der Browser erst spaeter mit der Installation, kommt "Als App" in der Einrichtung dazu.
    this.events.once("shutdown", beiAppAenderung(() => {
      if (this.seite === "einrichtungeltern" || this.seite === "einrichtunghand") this.zeigen(this.seite, { auf: this.knoepfe[this.wahl]?.name });
    }));
    abgleichBald();
    void einreichenBald();
    this.fernAbmelden = null;
    this.events.once("shutdown", () => {
      this.fernAbmelden?.(); this.fernAbmelden = null;
      delete document.documentElement.dataset["einrichtung"];
      this.hoch = lupeStellen(this.game, false);
    });
    // Hochkant gedreht oder quer (ADR 0107): Eine Elternseite legt sich neu, mit demselben Stand.
    const gedreht = (): void => {
      if (HOCHKANT.has(this.seite) && lupeMoeglich() !== this.hoch) {
        this.behalten = true;
        this.zeigen(this.seite, { auf: this.knoepfe[this.wahl]?.name });
      }
    };
    this.scale.on("resize", gedreht);
    this.events.once("shutdown", () => this.scale.off("resize", gedreht));
    // Tastenzeile und Hilfe richten sich danach, womit gespielt wird (spiel/eingabeart.ts).
    this.events.once("shutdown", beiWechsel(() => {
      // Hilfe (Reiter, Knopfbilder) und Einstellungen (ob "Aus" angeboten wird) haengen daran.
      if (this.seite === "hilfe" || this.seite === "einstellungen") this.zeigen(this.seite, { auf: this.knoepfe[this.wahl]?.name });
      else this.tastenZeile?.setVisible(tastenHinweise() && !this.hoch);
    }));
    const f = fernSitzung();
    // Zurueck aus einer Sitzung online: Warten auf die Levelwahl, oder warum sie endete.
    if (daten?.fern === "warten" && f) { this.fernHoeren(); this.zeigen("fernwarten"); }
    // Falsche Bilder: gleich noch einmal tippen, statt ueber "OK" und "Bilder eintippen" zurueckzumuessen.
    else if (daten?.fern === "ende" && f && f.zustand.platz === null && f.zustand.fehler === "unbekannt") {
      fernVergessen();
      this.fernEingabe = [];
      this.fernMeldung = "Diesen Raum gibt es nicht. Stimmen die drei Bilder?";
      this.zeigen("fernbeitreten");
    }
    else if (daten?.fern === "ende" && f && f.zustand.ende !== "verlassen" && f.zustand.ende !== "fertig") this.zeigen("fernende");
    else if (daten?.fern) { fernVergessen(); this.zeigen("online", { auf: "raum-oeffnen" }); }
    else if (wartenderLink()) this.zeigen("linkfrage");
    // Probieren zu zweit aus dem Levelmaker (ADR 0094): erst waehlt Spieler 2 sein Profil, wie vor jedem Level zu zweit.
    else if (this.levelmakerProbe || this.marktProbe) this.zeigen("spieler2");
    // Aus dem Markt mit Online aus: wie aus der Bestenliste, danach zurueck in den Markt.
    else if (daten?.eltern === "markt") this.zurSchranke("markt", "start", "markt");
    else if (daten?.eltern === "bestenliste") {
      // Aus der Bestenliste: erst die Schranke, dann der Schalter "Online"; "An" und "Zurück" fuehren in die Liste.
      this.zurSchranke("bestenliste", "start", "bestenliste");
    }
    // Noch kein Profil auf dem Geraet: die Ersteinrichtung (ADR 0092). `zeigen` leitet "start" dorthin um.
    else this.zeigen("start", daten?.auf ? { auf: daten.auf } : {});
  }

  update(zeit: number): void {
    this.landschaft.stellen(zeit / 1000);
    if (this.seite === "spieler2") this.gamepad2(zeit);
    else this.gamepad1(zeit);
  }

  // --- SEITEN ----------------------------------------------------------------

  /** Baut eine Seite neu. `auf`: der Knopf, der vorgewaehlt ist (sonst der Seite ihr eigener). */
  zeigen(seite: Seite, wie: { auf?: string; falsch?: boolean } = {}): void {
    // Noch kein Profil: Statt des Startbildschirms kommt die Ersteinrichtung (ADR 0092).
    if (seite === "start" && einrichtungNoetig()) seite = "einrichtung";
    // Ein Profil mit Bildcode ist nie offen, nur weil es zuletzt gespielt hat.
    if (seite === "start" && !angemeldet()) seite = "profile";
    // Online ruht, weil die Einwilligung fehlt oder alt ist (ADR 0109): einmal je Sitzung die Frage an die Eltern.
    if (seite === "start" && onlineRuht() && hinweisEinmal("einwilligung")) seite = "onlinefrage";
    this.winkPlatz = null;
    // Unten links steht immer der Wolf des Profils, das gerade spielt - nach einem Wechsel gleich im neuen Look.
    this.woelfe.bild(this.standWolf, this.eigenerLook());
    this.ebene.removeAll(true);
    this.knoepfe = [];
    this.gedrueckt.clear();
    this.eingabeText = null;
    this.codeSlots = null;
    this.wolke = null;
    this.seite = seite;
    // Erst festlegen, dann stellen: Die Lupe meldet ein resize, und `gedreht` soll dann nichts mehr zu tun haben.
    this.hoch = HOCHKANT.has(seite) && lupeMoeglich();
    lupeStellen(this.game, this.hoch);
    // Fuer die Pruefung im gebauten Spiel, das keinen Messhaken hat: welcher Schritt der Einrichtung gerade steht.
    const schritt = EINRICHTUNG_SCHRITT[seite];
    if (schritt) document.documentElement.dataset["einrichtung"] = schritt;
    else delete document.documentElement.dataset["einrichtung"];
    let vor = 0;
    if (seite === "start") this.startSeite();
    else if (seite === "einstellungen") this.einstellungsSeite(wie.falsch ?? false);
    else if (seite === "hilfe") vor = this.hilfeSeite();
    else if (seite === "ueber") this.ueberSeite(wie.falsch ?? false);
    else if (seite === "schranke") { this.schrankenSeite(); vor = Math.max(0, this.knoepfe.findIndex((k) => k.name === "ziffer-1")); }
    else if (seite === "erwachsene") this.erwachsenenSeite();
    else if (seite === "spenden") this.spendenSeite();
    else if (seite === "profile" || seite === "verwalten") vor = this.profilSeite(seite === "verwalten");
    else if (seite === "profilneu") vor = this.neuesProfilSeite();
    else if (seite === "code" || seite === "codeneu" || seite === "codealt") this.codeSeite(seite, wie.falsch ?? false);
    else if (seite === "geheimfrage") vor = this.geheimFrageSeite();
    else if (seite === "elternprofil") this.elternProfilSeite();
    else if (seite === "rueckfrage") vor = this.rueckfrageSeite();
    else if (seite === "karte") this.karteSeite();
    else if (seite === "erneuern") vor = this.erneuernSeite();
    else if (seite === "schonda") this.schonDaSeite(wie.falsch ?? false);
    else if (seite === "linkfrage") this.linkFrageSeite();
    else if (seite === "onlineschalter") vor = this.onlineSchalterSeite();
    else if (seite === "onlinemehr") vor = this.onlineMehrSeite();
    else if (seite === "onlinepin") vor = this.onlinePinSeite();
    else if (seite === "onlineaus") vor = this.onlineAusSeite();
    else if (seite === "onlinefrage") vor = this.onlineFrageSeite(wie.falsch ?? false);
    else if (seite === "fanshopzu") vor = this.fanshopZuSeite(wie.falsch ?? false);
    else if (seite === "zuzweitfrage") vor = this.zuZweitFrageSeite();
    else if (seite === "zuzweit") vor = this.zuZweitSeite();
    else if (seite === "spieler2") vor = this.spieler2Seite();
    else if (seite === "onlinezu") vor = this.onlineZuSeite(wie.falsch ?? false);
    else if (seite === "online") vor = this.onlineSeite();
    else if (seite === "fernraum") this.fernRaumSeite();
    else if (seite === "fernbeitreten") this.fernBeitretenSeite();
    else if (seite === "fernwarten") vor = this.fernWartenSeite();
    else if (seite === "fernende") this.fernEndeSeite();
    else if (seite === "klasse") vor = this.klassenSeite();
    else if (seite === "klassefrage") vor = this.klasseFrageSeite(wie.falsch ?? false);
    else if (seite === "einrichtung") vor = this.neuesProfilSeite(true);
    else if (seite === "einrichtunghand") vor = this.einrichtungHandSeite(wie.falsch ?? false);
    else if (seite === "einrichtungeltern") vor = this.einrichtungElternSeite();
    else if (seite === "einrichtungpin") vor = this.einrichtungPinSeite();
    else if (seite === "einrichtunglos") vor = this.einrichtungLosSeite();
    else if (seite === "quiz") vor = this.quizElternSeite();
    else if (seite === "quizprofil") this.quizProfilSeite();
    else if (seite === "fehlerberichte") vor = this.fehlerberichteSeite();
    else if (seite === "levelmakerzu") vor = this.levelmakerZuSeite(wie.falsch ?? false);
    else if (seite === "levelmakeronline") vor = this.levelmakerOnlineSeite(wie.falsch ?? false);
    else if (seite === "levelmakereltern") vor = this.levelmakerElternSeite();
    else if (seite === "pin") vor = this.pinSeite();
    else if (seite === "pinneu") { this.pinNeuSeite(); vor = Math.max(0, this.knoepfe.findIndex((k) => k.name === "ziffer-1")); }
    else if (seite === "pinvergessen") vor = this.pinVergessenSeite();
    else vor = this.loeschSeite();
    this.behalten = false;
    // Look-Texturen, die auf dieser Seite keiner traegt, wieder frei (je eine kostet gut 1 MB).
    this.woelfe.aufraeumen([lookTexturName(KAPPEN_LOOK, ["idle-00"], WOLF)]);
    this.hinweis(seite === "start" ? "Pfeile: wählen   ·   Enter: los"
      : seite === "schranke" || seite === "pinneu" ? "Ziffern tippen   ·   Enter: prüfen   ·   Esc: zurück"
      : seite === "code" || seite === "codeneu" || seite === "codealt" ? "Bilder antippen oder Ziffern 1 bis 9   ·   Esc: zurück"
      : seite === "schonda" && eingeschaltet() ? "Bilder antippen   ·   Esc: zurück"
      : seite === "fernbeitreten" ? "Bilder antippen   ·   Esc: zurück"
      : seite === "fernraum" ? "Esc: Raum verlassen"
      : seite === "fernwarten" ? "Pfeile: wählen   ·   Enter: los"
      : seite === "profile" && !angemeldet() ? "Pfeile: wählen   ·   Enter: das bin ich"
      : seite === "einrichtung" ? "Pfeile: wählen   ·   Enter: los"
      : seite === "einrichtunghand" ? "Pfeile: wählen   ·   Enter: los   ·   Esc: später"
      : seite === "einrichtungeltern" ? "Pfeile: wählen   ·   Enter: los   ·   Esc: fertig"
      : seite === "einrichtungpin" ? (pinGesetzt() ? "Enter: weiter" : "Pfeile: wählen   ·   Enter: los   ·   Esc: später")
      : seite === "einrichtunglos" ? "Enter: los   ·   Esc: zum Menü"
      : seite === "onlinefrage" ? "Pfeile: wählen   ·   Enter: los   ·   Esc: später"
      : seite === "spieler2" ? "Spieler 2: Pfeile wählen   ·   Enter oder L: das bin ich   ·   Esc: zurück"
      : seite === "hilfe" ? "Pfeile: wählen   ·   Enter: zeigen   ·   Esc: zurück"
      : "Pfeile: wählen   ·   Enter: los   ·   Esc: zurück");
    const i = this.knoepfe.findIndex((k) => k.name === wie.auf);
    this.fokus(i >= 0 ? i : vor);
  }

  private startSeite(): void {
    this.schrift(W.BILD.breite / 2, 78, "Fehntjer Wölfe", 60, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 10);
    const reihe = LEVEL_LISTE.map((l) => l.name);
    const weiter = weiterKachel(geschafft(), reihe);
    const sichtbar = KACHELN.filter(kachelDa);
    for (const [i, platz] of raster(sichtbar.length).entries()) {
      const id = sichtbar[i]!.id;
      this.kachel(id, platz.x, platz.y, platz.b, platz.h, id === "weiter" ? weiter.wort : WORT[id],
        () => this.kachelTun(id, weiter.level));
      this.kachelBild(id, platz.x, platz.y - platz.h * 0.1, platz.b * 0.66, platz.h * 0.52);
      // Offen zeigt der Fanshop oben links den Punktestand (ADR 0066).
      if (id === "fanshop" && fanshopOffen()) this.punkteStand(platz.x - platz.b / 2 + 18, platz.y - platz.h / 2 + 26, punkte());
      // Gesperrt steht oben, wie viele Level noch fehlen.
      const lm = id === "levelmaker" ? levelmakerStand() : null;
      if (lm && !lm.frei) this.passend(this.schrift(platz.x, platz.y - platz.h / 2 + 24, nochText(lm.fehlen), 24, { fett: true, farbe: "#3a3f46" })
        .setName("levelmaker-noch"), platz.b - 28);
    }
    // Klein in der Ecke, aber gross genug fuer einen Finger (80 px).
    this.rundKnopf("einstellungen", 1100, 74, () => this.zeigen("einstellungen"), (x, y) => this.zahnrad(x, y));
    this.rundKnopf("ueber", 1200, 74, () => this.zeigen("ueber"),
      (x, y) => this.schrift(x, y + 2, "i", 52, { fett: true, farbe: "#18181b" }).setFontFamily("Georgia, serif"));
    // Links vom Zahnrad: Von „Zu zweit“ fuehrt Pfeil hoch jetzt hierher, Pfeil rechts weiter zum Zahnrad.
    this.rundKnopf("hilfe", 1000, 74, () => { this.hilfeTeil = "ziel"; this.zeigen("hilfe"); },
      (x, y) => this.schrift(x, y + 1, "?", 52, { fett: true, farbe: "#18181b" }));
    // Vollbild oben links, nur wo der Browser es kann (nicht auf dem iPhone, siehe vollbild.ts).
    // Nicht rechts bei den anderen: Dort fing er den Pfeil nach oben von „Level“ zum Zahnrad ab.
    if (vollbildMoeglich()) this.rundKnopf("vollbild", 80, 74, () => vollbildUmschalten(), (x, y) => this.vollbildZeichen(x, y));
    // Wer spielt: zwischen Vollbild und Titel. Erst da, wenn es ein Profil gibt.
    if (gespeichert()) this.profilSchild();
    // "Als App auf diesem Geraet?" - einmal, auf Tablet und Handy, nach dem ersten geschafften Level (ADR 0079).
    appAngebot(this, () => this.seite === "start");
  }

  private kachelTun(id: KachelId, weiterLevel: string): void {
    switch (id) {
      case "weiter": this.erstProfil(() => this.scene.start("probe", { level: weiterLevel })); return;
      case "level": this.erstProfil(() => this.scene.start("auswahl", {})); return;
      // Mit Treff im Bau erst die Wahl: hier am Geraet oder online (ADR 0076). Ohne gleich hier.
      case "zuzweit": if (treffDa()) this.zeigen("zuzweit"); else this.zuZweitHier(); return;
      // Ohne Online ein Schloss (ADR 0066): Antippen erklaert es, in den Laden geht es nicht.
      case "fanshop": if (fanshopOffen()) this.erstProfil(() => this.scene.start("fanshop")); else this.zeigen("fanshopzu"); return;
      case "bestenliste": this.erstProfil(() => this.scene.start("bestenliste", {})); return;
      // Gesperrt: warum und wie lange noch. Ohne Online: grau, mit dem Weg zu einem Erwachsenen (ADR 0066).
      case "levelmaker":
        if (!levelmakerStand().frei) this.zeigen("levelmakerzu");
        else if (!levelmakerOnline()) this.zeigen("levelmakeronline");
        else this.erstProfil(() => void levelmakerOeffnen(this));
        return;
      // Spielen braucht nur Online; ist es aus, sagt der Markt selbst, wer es einschalten kann (ADR 0066).
      case "markt": this.erstProfil(() => void levelmarktOeffnen(this)); return;
      case "freunde": return;   // spaetere Stufe
    }
  }

  /** Zu zweit an diesem Geraet. Am Tablet ohne Gamepad: erst ein Satz, was Spieler 2 braucht. Weiter geht es trotzdem. */
  private zuZweitHier(): void {
    if (eingabeart() === "touch" && !gamepadDa()) this.zeigen("zuzweitfrage");
    else this.zuZweitStarten();
  }

  /** Erst waehlt Spieler 2 sein Profil (ADR 0083), dann geht es in die Levelauswahl zu zweit. */
  private zuZweitStarten(): void { this.erstProfil(() => this.zeigen("spieler2")); }

  private zuZweitLos(): void {
    this.fuerSpieler2 = false;
    const probe = this.levelmakerProbe, markt = this.marktProbe;
    this.levelmakerProbe = null; this.marktProbe = null;
    if (probe) this.scene.start("probe", probe);
    else if (markt) this.scene.start("probe", markt);
    else this.scene.start("auswahl", { spieler: 2 });
  }

  /**
   * WER IST SPIELER 2? (ADR 0083) Je Profil auf diesem Geraet eine Kachel, ausser
   * dem von Spieler 1, dazu "Ohne Profil" und "Neu". Oben steht, wer Spieler 1 ist,
   * im Rot seines Schilds im Level. Vorgewaehlt ist, wen Spieler 2 zuletzt gewaehlt
   * hat, sonst "Ohne Profil": So bekommt niemand aus Versehen Punkte.
   * Spieler 2 bedient mit seinen Tasten (Pfeile, Enter oder L), seinem Controller
   * (Gamepad 2) oder dem Finger. Geheimbilder fragt die Seite wie "Wer spielt?".
   */
  private spieler2Seite(): number {
    this.fuerSpieler2 = true;
    this.pad2 = { richtung: null, seit: 0, a: true, b: true };   // gehaltene Knoepfe von vorher nicht werten
    const s = profile(), eins = aktiv(), andere = mitspielerWahl(s, eins.id), neu = !voll(s);
    this.schrift(W.BILD.breite / 2, 78, "Wer ist Spieler 2?", 56, { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 10);
    this.neu(this.add.text(W.BILD.breite / 2, 150, `Spieler 1: ${profilName(eins)}`, {
      fontFamily: SCHRIFT, fontSize: "24px", fontStyle: "bold", color: "#ffffff", backgroundColor: "#bf0b02",
      padding: { x: 12, y: 5 } }).setOrigin(0.5));
    const n = andere.length + 1 + (neu ? 1 : 0);
    const jeReihe = n <= 4 ? n : Math.ceil(n / 2), B = 200, H = 200, ABSTAND = 24;
    const platz = (i: number) => {
      const reihe = Math.floor(i / jeReihe), inReihe = Math.min(jeReihe, n - reihe * jeReihe);
      const breit = inReihe * B + (inReihe - 1) * ABSTAND;
      return { x: (W.BILD.breite - breit) / 2 + (i % jeReihe) * (B + ABSTAND) + B / 2,
               y: n <= jeReihe ? 390 : 300 + reihe * (H + ABSTAND) };
    };
    for (const [i, p] of andere.entries()) {
      const { x, y } = platz(i);
      this.profilKachel(p, x, y, B, H, () => {
        if (p.code) { this.profilId = p.id; this.codeEingabe = []; this.zeigen("code"); return; }
        mitspielerSetzen(p.id);
        this.zuZweitLos();
      });
    }
    {
      // Ohne Profil: der Wolf vor Grau, wie ein Gast. Er spielt mit, Punkte bekommt nur Spieler 1.
      const { x, y } = platz(andere.length);
      const rahmen = this.neu(this.add.rectangle(x, y, B, H, WEISS).setRounded(22));
      const r = H * 0.27;
      this.neu(this.add.circle(x, y - H * 0.16, r, 0xd5dade).setStrokeStyle(Math.max(2, r / 20), SCHWARZ));
      this.einpassen(this.neu(this.add.image(x, y - H * 0.16 + r * 0.08, WOLF, "idle-00")), r * 1.5, r * 1.7);
      this.schrift(x, y + H * 0.24, "Ohne", 23, { fett: true });
      this.schrift(x, y + H * 0.38, "Profil", 23);
      this.anmelden("ohne", rahmen, this.eckRing(x, y, B, H, 22), () => { mitspielerSetzen(null); this.zuZweitLos(); });
    }
    if (neu) {
      const { x, y } = platz(andere.length + 1);
      const rahmen = this.neu(this.add.rectangle(x, y, B, H, WEISS).setRounded(22));
      const g = this.neu(this.add.graphics()).fillStyle(SCHWARZ);
      g.fillRoundedRect(x - 40, y - 42, 80, 16, 8).fillRoundedRect(x - 8, y - 74, 16, 80, 8);
      this.schrift(x, y + 58, "Neu", 34, { fett: true });
      this.anmelden("profil-neu", rahmen, this.eckRing(x, y, B, H, 22), () => {
        this.nachProfil = null; this.entwurf = null; this.zeigen("profilneu");
      });
    }
    this.rundKnopf("zurueck", 80, 74, () => this.zurueck(), (x, y) => this.pfeil(x - 9, y));
    const zuletzt = mitspieler();
    return Math.max(0, this.knoepfe.findIndex((k) => k.name === (zuletzt ? `profil-${zuletzt.id}` : "ohne")));
  }

  /**
   * Gamepad 2 auf "Wer ist Spieler 2?": Steuerkreuz oder linker Stick waehlen, A
   * waehlt, B geht zurueck - wie in der Bestenliste, aber nur das zweite Pad: Mit
   * ihm spielt Spieler 2 auch im Level (szene-probe.ts, GamepadQuelle(1)).
   */
  private gamepad2(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads()[1] : null;
    if (pad?.connected) this.padSteuern(pad, this.pad2, zeit);
  }

  /**
   * Gamepad 1 auf allen anderen Seiten des Menues, wie in Bestenliste, Fanshop und
   * Quiz: Steuerkreuz oder linker Stick waehlen, A nimmt, B geht zurueck. Seit der
   * Ersteinrichtung (ADR 0092), die als Erstes erscheint: Wer mit dem Controller
   * spielt, kommt sonst nicht ins Spiel.
   */
  private gamepad1(zeit: number): void {
    const pad = typeof navigator !== "undefined" && navigator.getGamepads
      ? [...navigator.getGamepads()].find((p) => !!p && p.connected && p.mapping === "standard") ?? null : null;
    if (!pad) return;
    if (this.padSteuern(pad, this.pad1, zeit)) eingabeGemeldet("pad");
  }

  /** Ein Gamepad fuer ein Bild auswerten. true: Es wurde etwas gedrueckt. */
  private padSteuern(pad: Gamepad, z: { richtung: Richtung | null; seit: number; a: boolean; b: boolean }, zeit: number): boolean {
    const knopf = (i: number) => !!pad.buttons[i]?.pressed;
    const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0;
    const r: Richtung | null = knopf(14) || x < -0.5 ? "links" : knopf(15) || x > 0.5 ? "rechts"
      : knopf(12) || y < -0.5 ? "hoch" : knopf(13) || y > 0.5 ? "runter" : null;
    if (r !== z.richtung) { z.richtung = r; z.seit = zeit + 400; if (r) this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    else if (r && zeit >= z.seit) { z.seit = zeit + 180; this.fokus(naechster(this.knoepfe, this.wahl, r)); }
    const a = knopf(0), b = knopf(1), warA = z.a, warB = z.b;
    z.a = a; z.b = b;
    if (a && !warA) this.knoepfe[this.wahl]?.tun();
    else if (b && !warB) this.zurueck();
    return !!r || (a && !warA) || (b && !warB);
  }

  /**
   * ZU ZWEIT: HIER ODER ONLINE (ADR 0076). Vorher stand "Zu zweit online" als
   * eigene Kachel im Menue, und dass "Zu zweit" am selben Tablet geht, sah man
   * nicht (Rueckmeldung nach dem ersten Spiel online). Jetzt zwei grosse
   * Kacheln mit Bild: zwei Woelfe an einem Geraet, oder je einer an zwei
   * Geraeten mit Funkboegen dazwischen. Ist "Online" aus, steht die zweite
   * blass mit Schloss da, wie der Fanshop, und erklaert sich beim Antippen.
   */
  private zuZweitSeite(): number {
    this.tafel();
    this.schrift(640, 140, "Zu zweit", 44, { fett: true });
    const b = 400, h = 300, y = 360;
    this.kachel("zuzweit-hier", 420, y, b, h, "Hier am Gerät", () => this.zuZweitHier());
    this.geraetBild(420, y - 40, [-34, 34], false, this.zweiLooks()).forEach((t, i) => { if (i) t.setName(`geraet-wolf-${i}`); });
    this.kachel("zuzweit-online", 860, y, b, h, "Online", () => {
      if (onlineAn()) this.erstProfil(() => this.zeigen("online"));
      else this.zeigen("onlinezu");
    });
    const zu = !onlineAn();
    // Online: links der eigene Wolf, rechts der andere - wie er aussieht, weiss das Geraet erst im Raum.
    const teile = [this.geraetBild(790, y - 40, [0], false, [this.eigenerLook()]), this.geraetBild(930, y - 40, [0], true)].flat();
    const g = this.neu(this.add.graphics()).lineStyle(5, ROT);
    for (const r of [9, 18, 27]) {
      g.beginPath().arc(856, y - 40, r, -0.75, 0.75).strokePath();
      g.beginPath().arc(864, y - 40, r, Math.PI - 0.75, Math.PI + 0.75).strokePath();
    }
    if (zu) {
      for (const t of [...teile, g]) (t as unknown as Phaser.GameObjects.Components.Alpha).setAlpha(0.35);
      this.schloss(950, y - 92, 2.4).setName("online-schloss");
    }
    this.zurueckKnopf(586);
    return 0;
  }

  /**
   * Ein Geraet von vorn (Tablet quer) mit Woelfen darin, bei `x` um die Woelfe
   * versetzt. Bild fuer "Hier am Gerät" und "Online". Gibt die Teile zurueck.
   */
  private geraetBild(x: number, y: number, woelfe: number[], spiegeln = false, looks: readonly Look[] = []): Phaser.GameObjects.GameObject[] {
    const breit = woelfe.length > 1 ? 210 : 110, hoch = woelfe.length > 1 ? 130 : 110;
    const rahmen = this.neu(this.add.rectangle(x, y, breit, hoch, 0xdff1fb).setRounded(16).setStrokeStyle(6, SCHWARZ));
    const teile: Phaser.GameObjects.GameObject[] = [rahmen];
    for (const [i, dx] of woelfe.entries())
      teile.push(this.profilWolf(this.neu(this.add.image(x + dx, y + hoch / 2 - 10, WOLF, "idle-00").setScale(this.wolfMasz * (hoch - 30) / 118)
        .setOrigin(this.wolfAnker.x, this.wolfAnker.y).setFlipX(spiegeln || dx > 0)), looks[i] ?? {}));
    return teile;
  }

  /**
   * Die beiden Woelfe zu zweit am Geraet (ADR 0100): Spieler 1 im eigenen Look, Spieler 2 in dem
   * des Profils, das zuletzt Spieler 2 war - ohne Wahl wie ein Gast im ausgelieferten.
   */
  private zweiLooks(): [Look, Look] {
    const zwei = gespeichert() ? mitspieler() : null;
    return [this.eigenerLook(), this.lookVonProfil(zwei?.id)];
  }

  /**
   * Online ist aus (ADR 0066): fuer das Kind ein Bild und ein Satz, und der Weg
   * zu einem Erwachsenen, wie beim Fanshop. Vorgewaehlt ist "Zurück".
   */
  private onlineZuSeite(falsch: boolean): number {
    this.tafel();
    this.schrift(640, 132, "Online zu zweit", 44, { fett: true });
    this.geraetBild(300, 330, [0]); this.geraetBild(440, 330, [0], true);
    this.schloss(370, 250, 3);
    this.schrift(820, 320, `Online spielst du mit einem Kind an einem anderen Gerät.\n${ONLINE_FEHLT}`, 32, { fett: true, breite: 560 })
      .setName("online-fehlt");
    const z = this.zurueckKnopf(586, 500);
    this.knopf("erwachsene", 820, 586, 320, 84, "Für Erwachsene", () => this.zurSchranke("zuzweit", "onlinezu", "erwachsene"));
    if (falsch) this.falschZeile(820, 470);
    return this.knoepfe.indexOf(z);
  }
  /**
   * ZU ZWEIT AM TABLET: Es gibt nur einen Knopfsatz, Spieler 2 braucht eine
   * Tastatur oder einen Controller (Testrunde 29.12.2026). Ein Satz mit Bild,
   * dann "Weiter" - vorgewaehlt, denn blockiert wird nichts.
   */
  private zuZweitFrageSeite(): number {
    this.tafel();
    this.schrift(640, 140, "Zu zweit", 44, { fett: true });
    const looks = this.zweiLooks();
    for (const s of [-1, 1])
      this.profilWolf(this.neu(this.add.image(330 + s * 70, 470, WOLF, "idle-00").setScale(this.wolfMasz * 1.2)
        .setOrigin(this.wolfAnker.x, this.wolfAnker.y).setFlipX(s > 0)), looks[s < 0 ? 0 : 1]);
    this.schrift(800, 250, "Spieler 2 braucht eine Tastatur oder einen Controller.", 34, { fett: true, breite: 600 });
    // Spieler 2 spielt mit den Pfeilen (Hilfe, Reiter "Zu zweit") oder einem eigenen Controller.
    this.tastenReihe(606, 400, ["←", "↑", "→"]);
    this.schrift(836, 400, "oder", 26, { farbe: "#3a3f46" });
    this.steuerkreuz(920, 400);
    this.knopfRaute(1010, 400, ["unten"]);
    this.zurueckKnopf(586, 500);
    this.knopf("weiter", 820, 586, 320, 84, "Weiter", () => this.zuZweitStarten());
    return this.knoepfe.length - 1;
  }

  /** "Das war leider nicht richtig." nach falsch gerechneter Elternschranke: gross genug und mit Luft. */
  private falschZeile(x: number, y: number): void {
    this.schrift(x, y, "Das war leider nicht richtig.", 26, { farbe: "#bf0b02", fett: true }).setName("falsch");
  }

  /** Auf einem frischen Geraet: erst der Name, dann das Spiel. */
  private erstProfil(dann: () => void): void {
    if (gespeichert()) { dann(); return; }
    this.nachProfil = dann;
    this.entwurf = null;
    this.zeigen("profilneu");
  }

  private einstellungsSeite(falsch: boolean): void {
    this.tafel();
    this.schrift(640, 140, "Einstellungen", 44, { fett: true });
    const e = einstellungen();
    // Wie beim Schalter "Online": Was gilt, ist rot gefuellt und hat einen Haken.
    const wahl = (wort: string, an: boolean): string => (an ? `✓ ${wort}` : wort);
    // Die Knoepfe stehen rechts in einer Flucht; die Zeilen etwas enger als frueher, damit unter
    // der letzten Platz fuer "Das war leider nicht richtig." bleibt, ohne am Knopf zu kleben.
    const SPALTE = [660, 848, 1036], B = 176;
    // Mit der Klasse fuers Quiz (ADR 0087) sind es vier Zeilen: dann enger, sonst wie zuvor.
    // Die Knoepfe dann 70 statt 84 hoch, sonst stiessen sie aneinander oder an die Ueberschrift, und
    // unter der letzten Zeile bliebe kein Platz fuer "Das war leider nicht richtig." (unter Linux ist die
    // Schrift hoeher als unter Windows: dort reichten 8 px Abstand nicht).
    const klasseDa = quizAn(), vier = klasseDa && gespeichert();
    const Y = vier ? [206, 284, 362, 440] : [218, 326, 434], H = vier ? 70 : 84;

    // Landschaft: ein Stueck davon als Bild. Fuer Kinder heisst sie "Hintergrund".
    const y1 = Y[0]!;
    this.landschaftBild(232, y1);
    this.schrift(300, y1, "Hintergrund", 36, { fett: true, ursprung: [0, 0.5] });
    for (const [i, an] of [true, false].entries())
      this.knopf(`landschaft-${an ? "an" : "aus"}`, SPALTE[i]!, y1, B, H, wahl(an ? "An" : "Aus", e.landschaft === an),
        () => { this.landschaft.umschalten(an); this.zeigen("einstellungen", { auf: `landschaft-${an ? "an" : "aus"}` }); },
        e.landschaft === an);

    // Touch: die Knoepfe auf dem Bildschirm. Gebaut werden sie anderswo, gemerkt hier.
    // "Aus" gibt es nicht, solange mit dem Finger gespielt wird: Ohne Knoepfe laeuft der Wolf
    // auf einem Tablet nicht, und ein Kind hatte sich so ausgesperrt (Testrunde 29.12.2026).
    // Steht "Aus" schon gespeichert, bleibt der Knopf da - sonst kaeme man nicht zurueck.
    const y2 = Y[1]!;
    this.fingerBild(232, y2);
    this.schrift(300, y2 - 14, "Knöpfe", 36, { fett: true, ursprung: [0, 0.5] });
    this.schrift(300, y2 + 26, "zum Antippen", 20, { farbe: "#3a3f46", ursprung: [0, 0.5] });
    const WORTE: Record<TouchWahl, string> = { auto: "Von selbst", an: "An", aus: "Aus" };
    const angeboten = TOUCH_WAHLEN.filter((w) => w !== "aus" || eingabeart() !== "touch" || e.touch === "aus");
    for (const [i, w] of angeboten.entries())
      this.knopf(`touch-${w}`, SPALTE[i]!, y2, B, H, wahl(WORTE[w], e.touch === w),
        () => { einstellen({ touch: w }); this.zeigen("einstellungen", { auf: `touch-${w}` }); }, e.touch === w);

    // Bildcode ("Geheimbilder"): gehoert dem Profil, nicht dem Geraet - darum steht der Name dabei.
    if (gespeichert()) {
      const y3 = Y[2]!, p = aktiv();
      this.schloss(232, y3 + 4, 2);
      this.schrift(300, y3 - 14, "Geheimbilder", 36, { fett: true, ursprung: [0, 0.5] });
      this.passend(this.schrift(300, y3 + 26, `für ${profilName(p)}`, 20, { farbe: "#3a3f46", ursprung: [0, 0.5] }), 260);
      // Hat das Profil schon Bilder, fragt Aendern wie Ausschalten erst nach den alten (codealt).
      const aendern = (dann: "neu" | "aus"): void => {
        if (p.code) { this.codeAltDann = dann; this.zeigen("codealt"); return; }
        if (dann === "neu") { this.codeErst = null; this.zeigen("codeneu"); }
        else this.zeigen("einstellungen", { auf: "code-aus" });
      };
      this.knopf("code-an", SPALTE[0]!, y3, B, H, wahl("An", p.code !== null), () => aendern("neu"), p.code !== null);
      this.knopf("code-aus", SPALTE[1]!, y3, B, H, wahl("Aus", p.code === null), () => aendern("aus"), p.code === null);
    }

    // Die Klasse fuers Quiz: gehoert dem Profil. Sehen darf das Kind sie hier, aendern nur ein Erwachsener.
    if (klasseDa) {
      const y4 = gespeichert() ? Y[3]! : Y[2]!, p = aktiv(), k = quizStand().klasse;
      this.tafelBild(232, y4);
      this.schrift(300, y4 - 14, "Klasse", 36, { fett: true, ursprung: [0, 0.5] });
      this.passend(this.schrift(300, y4 + 26, `für ${profilName(p)}`, 20, { farbe: "#3a3f46", ursprung: [0, 0.5] }), 260);
      // Stellen nur Erwachsene (ADR 0087, Nachtrag „Klasse“): erst "Frag deine Eltern", dann die Schranke.
      this.knopf("klasse", (SPALTE[0]! + SPALTE[1]!) / 2, y4, B * 2 + 12, H, k === null ? "Klasse 1 (nicht gewählt)" : stufeText(k),
        () => this.zeigen("klassefrage"));
    }

    // Die Schalter fuer Erwachsene (ADR 0065): hinter der Elternschranke, nur wenn es dort etwas gibt.
    if (erwachsenenDa()) {
      this.zurueckKnopf(586, 470);
      this.knopf("erwachsene", 810, 586, 320, 84, "Für Erwachsene", () => this.zeigen("schranke"));
      // mittig zwischen letzter Zeile (bis 476, mit der Klasse bis 475) und den Knoepfen (ab 544)
      if (falsch) this.falschZeile(810, 510);
    } else this.zurueckKnopf(586);
  }

  /**
   * DIE HILFE: wie man spielt, in fuenf Reitern. Gross, kurz, mit Bildern statt
   * Saetzen - die Tasten als Tasten, die Touch-Knoepfe so, wie sie im Spiel
   * aussehen. Gibt den Knopf des offenen Reiters zurueck (vorgewaehlt).
   */
  private hilfeSeite(): number {
    this.tafel();
    this.schrift(640, 140, "Hilfe", 44, { fett: true });
    const teile = hilfeTeile();
    for (const [i, [teil, wort]] of teile.entries())
      this.knopf(`hilfe-${teil}`, 260 + i * 190, 216, 176, 76, wort,
        () => { this.hilfeTeil = teil; this.zeigen("hilfe", { auf: `hilfe-${teil}` }); }, this.hilfeTeil === teil);
    const links = 196, text = 400, zeile = (y: number, wort: string, groesse = 28) =>
      this.passend(this.schrift(text, y, wort, groesse, { fett: groesse >= 28, ursprung: [0, 0.5], mitte: false }), 1110 - text);
    switch (this.hilfeTeil) {
      case "ziel": {
        const y = [284, 332, 380, 428, 476, 524];
        this.einpassen(this.neu(this.add.image(links + 34, y[0]!, "kulisse", "ball")), 40, 40);
        zeile(y[0]!, "Tritt die Bälle weg, die im Weg liegen.");
        this.einpassen(this.neu(this.add.image(links + 34, y[1]!, "kulisse", "pokal-gold")), 40, 44);
        zeile(y[1]!, "Hol dir Bronze, Silber oder Gold!");
        // Platin verlangt jeden Ball weggetreten, keiner verloren (ADR 0026, logik/lauf.ts rangAmTor).
        this.neu(medaille(this, links + 34, y[2]! + 8, 13, "platin"));
        zeile(y[2]!, "Tritt jeden Ball im Level weg. Dann gibt es Platin!");
        this.torBild(links + 34, y[3]!);
        zeile(y[3]!, "Genug Bälle weggetreten und Bronze? Ab ins Stadion!");
        for (const [i, farbe] of [0xf2c200, 0xf2c200, 0xd6202a].entries())
          this.neu(this.add.rectangle(links + 8 + i * 24, y[4]!, 16, 24, farbe).setStrokeStyle(1.5, SCHWARZ));
        this.einpassen(this.neu(this.add.image(links + 112, y[4]! + 22, "kulisse", "eckfahne-an")), 36, 44, 0.5, 1);
        zeile(y[4]!, "Pass auf! Bei Rot geht es zurück zur Eckfahne.");
        // Der Knopf, den es auf diesem Geraet gibt: die Taste I oder der ?-Knopf oben rechts.
        if (eingabeart() === "touch") this.touchZeichen(links + 34, y[5]!, "?");
        else this.kappe(links + 34, y[5]!, "I");
        zeile(y[5]!, "zeigt dir, was du im Level tun sollst.");
        break;
      }
      case "tasten": {
        // Wie "Zu zweit": was man tut links, die Tasten daneben. Pfeile und Buchstaben mit "oder".
        const reihen: Array<[number, string, string[], string[]]> = [
          [298, "laufen", ["←", "→"], ["A", "D"]], [358, "springen", ["↑", "W", "Leertaste"], []],
          [418, "ducken", ["↓", "S"], []], [478, "Ball treten", ["X", "K"], []]];
        for (const [y, wort, tasten, oder] of reihen) {
          this.schrift(links, y, wort, 28, { fett: true, ursprung: [0, 0.5], mitte: false });
          this.tastenReihe(440, y, tasten, oder);
        }
        this.schrift(640, 536, "R: nochmal   ·   Esc: Pause   ·   I: Aufgabe", 22, { farbe: "#3a3f46" });
        break;
      }
      case "zuzweit": {
        const sp1 = 560, sp2 = 860;
        for (const [x, wort, farbe] of [[sp1, "Spieler 1", ROT], [sp2, "Spieler 2", SCHWARZ]] as const) {
          this.neu(this.add.rectangle(x, 278, 170, 44, farbe).setRounded(10));
          this.schrift(x, 278, wort, 26, { fett: true, farbe: "#ffffff" });
        }
        const reihen: Array<[number, string, string[], string[]]> = [
          [328, "laufen", ["A", "D"], ["←", "→"]], [382, "springen", ["W"], ["↑"]],
          [436, "ducken", ["S"], ["↓"]], [490, "Ball treten", ["F"], ["L"]]];
        for (const [y, wort, eins, zwei] of reihen) {
          this.schrift(links, y, wort, 28, { fett: true, ursprung: [0, 0.5], mitte: false });
          this.tastenReihe(sp1, y, eins, [], true);
          this.tastenReihe(sp2, y, zwei, [], true);
        }
        // Am Tablet gibt es nur einen Knopfsatz (spiel/touch-knoepfe.ts): Spieler 2 braucht dort Tasten oder Controller.
        this.schrift(640, 544, eingabeart() === "touch" ? "Am Tablet braucht Spieler 2 eine Tastatur oder einen Controller."
          : "Mit zwei Controllern hat jeder seinen eigenen.", 22, { farbe: "#3a3f46" });
        break;
      }
      case "tablet": {
        const y = [300, 384, 468];
        const gruppen: Array<[number, string, Array<[string, string]>]> = [
          [y[0]!, "Links unten", [["◀", ""], ["▶", "laufen"], ["▼", "ducken"]]],
          [y[1]!, "Rechts unten", [["⤒", "springen"], ["ball", "Ball treten"]]],
          [y[2]!, "Oben rechts", [["?", "Aufgabe"], ["↻", "nochmal"], ["☰", "Pause"]]]];
        for (const [gy, kopf, knoepfe] of gruppen) {
          this.schrift(links, gy, kopf, 28, { fett: true, ursprung: [0, 0.5], mitte: false });
          let x = 430;
          for (const [zeichen, wort] of knoepfe) {
            this.touchZeichen(x, gy, zeichen);
            x += 34;
            // Nach einem Wort Luft bis zum naechsten Knopf; ohne Wort gehoeren zwei Knoepfe zusammen.
            if (wort) x += this.schrift(x, gy, wort, 26, { ursprung: [0, 0.5], mitte: false }).width + 24 + 34;
            else x += 20;
          }
        }
        this.schrift(640, 536, "Auf Handy und Tablet sind die Knöpfe gleich da.", 22, { farbe: "#3a3f46" });
        break;
      }
      case "gamepad": {
        const y = [300, 384, 468];
        this.steuerkreuz(links + 34, y[0]!);
        zeile(y[0]!, "Steuerkreuz oder linker Stick: laufen und ducken");
        this.knopfRaute(links + 34, y[1]!, ["unten"]);
        zeile(y[1]!, "Der untere Knopf springt.");
        this.knopfRaute(links + 34, y[2]!, ["links", "rechts"]);
        zeile(y[2]!, "Linker oder rechter Knopf: Ball treten");
        this.schrift(640, 536, "Drück einmal einen Knopf. Dann kennt das Spiel deinen Controller.", 22, { farbe: "#3a3f46" });
        break;
      }
    }
    this.zurueckKnopf(600);
    return teile.findIndex(([t]) => t === this.hilfeTeil);
  }

  /**
   * UEBER DAS SPIEL: wer es macht, Dank, Stand. Fuer Eltern Impressum und
   * Datenschutz als eigene Seiten (ADR 0070) - nur, wenn der Bau sie hat. Sie
   * liegen NICHT hinter der Elternschranke: Ein Impressum muss ohne Huerde zu
   * erreichen sein, und dort steht nichts, was ein Kind nicht sehen darf.
   */
  private ueberSeite(falsch: boolean): void {
    this.tafel();
    this.schrift(640, 140, "Über das Spiel", 44, { fett: true });
    const [j, m, t] = __SPIEL_STAND__.split("-");
    this.schrift(TAFEL.x + TAFEL.breite / 2 - 28, 124, `Stand ${t}.${m}.${j}`, 18, { farbe: "#5b616a", ursprung: [1, 0.5] });
    this.neu(this.add.image(300, 470, WOLF, "jubel-06").setScale(this.wolfMasz * 1.5).setOrigin(this.wolfAnker.x, this.wolfAnker.y));
    const links = 440, breite = 640, r = rechtliches();
    /*
     * Solange die Datenschutzerklaerung nicht ausgeliefert wird (ADR 0070), fragten
     * Eltern hier vergeblich, was mit den Daten ihres Kindes passiert (Testrunde
     * 29.12.2026). Dann steht hier ein kurzer Absatz dazu, und die Saetze darueber
     * ruecken etwas zusammen. Mit Datenschutzerklaerung fuehrt ihr Knopf dorthin.
     */
    const absatz = !r.datenschutz, gross = absatz ? 26 : 28;
    // Geschuetzte Leerzeichen: "SV Großefehn" und "e. V." brechen nicht auseinander.
    this.schrift(links, absatz ? 176 : 192, "Ein Spiel von Eltern und Fans für die Jugend des SV\u00a0Großefehn, mit Wissen des Vereins.", gross,
      { breite, ursprung: [0, 0], mitte: false });
    // Falsch gerechnet (Spenden): die Zeile steht dort, wo sonst der Dank steht - mit Luft zu allen Knoepfen.
    if (falsch) this.falschZeile(links + breite / 2, absatz ? 282 : 306);
    else this.schrift(links, absatz ? 254 : 284, "Danke an alle Kinder, die mitgespielt und gesagt haben, was ihnen gefällt!", gross,
      { breite, ursprung: [0, 0], mitte: false });
    if (absatz) {
      // Die Fakten stehen so auch beim Schalter "Online" und in src/datenschutz.html; wer hier etwas aendert, prueft es dort.
      // "Fanshop" liess Eltern kurz an Kaeufe denken (Testrunde 01.01.2027): Er kostet nur Punkte aus dem Spiel.
      const kein = "Das Spiel ist kostenlos und ohne Werbung. Im Fanshop zahlt man nur mit Punkten aus dem Spiel, nie mit Geld. "
        + "Einen Chat gibt es nicht, und jedes Kind spielt unter einem ausgewürfelten Namen.";
      this.schrift(links, 334, onlineGebaut()
        ? `${kein} Ohne „Online“ bleiben Spielstand und Profile auf diesem Gerät. Was mit „Online“ ins Internet geht, steht unter Zahnrad → Für Erwachsene → Online.`
        : `${kein} Alles bleibt auf diesem Gerät.`, 22, { farbe: "#3a3f46", breite, ursprung: [0, 0], mitte: false }).setName("eltern-absatz");
    }
    // Unten eine Reihe: Zurueck zuerst - er ist vorgewaehlt, ein Kind mit Enter landet nicht auf einer
    // fremden Seite. Mit dem Absatz steht "Impressum" mit in dieser Reihe, sonst waere es zu eng.
    const unten = 556, mitSpenden = spendenDa(spenden()), mitImpressum = absatz && r.impressum;
    const reihe: Array<[string, number]> = [["zurueck", 240], ...(mitImpressum ? [["impressum", 240] as [string, number]] : []),
      ...(mitSpenden ? [["spenden", 280] as [string, number]] : [])];
    const gesamt = reihe.reduce((a, [, b]) => a + b, 0) + (reihe.length - 1) * 30;
    let x = 640 - gesamt / 2;
    for (const [name, b] of reihe) {
      const mitte = x + b / 2;
      x += b + 30;
      if (name === "zurueck") this.zurueckKnopf(unten, mitte);
      else if (name === "impressum") this.knopf("impressum", mitte, unten, b, 84, "Impressum", () => seiteOeffnen("impressum.html"));
      // Spenden nur hinter der Elternschranke (ADR 0045) und nur mit einem echten Spendenweg (ADR 0070).
      else this.knopf("spenden", mitte, unten, b, 84, "Spenden", () => {
        this.nachSchranke = { dann: () => this.zeigen("spenden"), zurueck: "ueber", auf: "spenden" };
        this.zeigen("schranke");
      });
    }
    if (r.impressum) {
      if (!absatz) {
        // Auch mit Datenschutzerklaerung: Der Fanshop kostet kein Geld (K8, Testrunde 01.01.2027).
        this.schrift(links, 394, "Eltern lesen hier, wer das Spiel macht und was es speichert. Im Fanshop zahlt man nur mit Punkten, nie mit Geld.", 19,
          { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite });
        this.knopf("impressum", links + 120, 476, 240, 64, "Impressum", () => seiteOeffnen("impressum.html"));
        this.knopf("datenschutz", links + 400, 476, 260, 64, "Datenschutz", () => seiteOeffnen("datenschutz.html"));
      }
    }
  }

  /**
   * DIE ELTERNSCHRANKE (ADR 0074). Eine Zahl als Wort, in Ziffern zu tippen:
   * Ein Erwachsener liest sie in einem Augenblick, ein Kind bis etwa zehn
   * kommt an "dreitausendsiebenundvierzig" nicht schnell vorbei. Falsch
   * fuehrt zurueck (ADR 0065), und beim naechsten Mal steht eine andere Zahl
   * da: Raten soll sich nicht lohnen.
   *
   * Das Wort steht ueber die ganze Breite, die Ziffern darunter in zwei
   * Reihen zu sechs. Am Handy hochkant ist das ganze Spielbild nur so hoch
   * wie ein Drittel des Schirms; im Raster 3 x 4 wie am Telefon waren die
   * Tasten dort gut 30 Bildpunkte gross (Testrunde 2). Zwei breite Reihen
   * geben jeder Taste fast die halbe Hoehe der Tafel.
   */
  private schrankenSeite(): void {
    // Neu gelegt (gedreht) oder nach "Zu oft falsch": dieselbe Aufgabe, die Eingabe von vorn.
    if (!this.behalten) this.aufgabe = schrankeZiehen();
    this.eingabe = "";
    // Mit Eltern-PIN fragt die Schranke sie statt der Zahl (ADR 0106) - ausser nach "PIN vergessen?".
    const pin = pinGesetzt() && !this.mitZahl, s = pinStand(), jetzt = Date.now();
    const titel = this.mitZahl ? "PIN vergessen" : SCHRANKE_TITEL, frage = pin ? SCHRANKE_PIN_FRAGE : SCHRANKE_FRAGE;
    const info = !pin ? null : s.gesperrtBis > jetzt ? `Zu oft falsch. Neuer Versuch ab ${uhrzeitText(s.gesperrtBis)} Uhr.`
      : s.wegAb !== null ? `Vergessen gemeldet: Die PIN wird am ${zeitpunktText(s.wegAb)} gelöscht.` : null;
    const vergessen = (): void => { this.mitZahl = true; this.behalten = false; this.zeigen("schranke"); };
    if (this.hoch) {
      this.tafelHoch();
      this.rundKnopf("zurueck", HK.links + 30, 62, () => this.zurueck(), (x, y) => this.pfeil(x - 9, y));
      this.schrift(660, 62, titel, 34, { fett: true });
      this.schrift(640, 128, frage, 22, { farbe: "#3a3f46" });
      if (!pin) this.passend(this.schrift(640, 184, aufgabeText(this.aufgabe), 44, { fett: true }).setName("zahlwort"), HK.text);
      else if (!this.mitZahl) this.knopf("vergessen", 640, 184, 280, 58, "PIN vergessen?", vergessen);
      this.neu(this.add.rectangle(640, 258, 240, 76, WEISS).setRounded(14).setStrokeStyle(4, GRAU));
      this.eingabeText = this.schrift(640, 258, "", 48, { fett: true });
      this.schrift(640, 322, info ?? SCHRANKE_KIND, 19, { farbe: info ? "#bf0b02" : "#5b616a", fett: !!info, breite: HK.text })
        .setName(info ? "pin-info" : "kind-satz");
      this.ziffernFeld(3, 150, 78, 12, 392, () => this.pruefen());
      return;
    }
    this.tafel();
    this.schrift(640, 128, titel, 40, { fett: true });
    this.schrift(640, 184, frage, 24, { farbe: "#3a3f46" });
    if (!pin) this.passend(this.schrift(640, 240, aufgabeText(this.aufgabe), 50, { fett: true }).setName("zahlwort"), 940);
    else if (info) this.schrift(640, 240, info, 24, { farbe: "#bf0b02", fett: true }).setName("pin-info");
    if (pin && !this.mitZahl) this.knopf("vergessen", 1010, 128, 240, 56, "PIN vergessen?", vergessen);
    this.neu(this.add.rectangle(640, 330, 280, 88, WEISS).setRounded(14).setStrokeStyle(4, GRAU));
    this.eingabeText = this.schrift(640, 330, "", 56, { fett: true });
    this.schrift(980, 330, SCHRANKE_KIND, 20, { farbe: "#5b616a", breite: 250 });
    this.ziffernFeld(6, 148, 120, 14, 446, () => this.pruefen());
    this.zurueckKnopf(330, 300);
  }

  /**
   * Die Ziffern der Schranke und der Eltern-PIN. Quer zwei Reihen zu sechs (ADR 0074),
   * hochkant drei Spalten wie am Telefon: In der schmalen Spalte ist Hoehe da, aber keine Breite.
   */
  private ziffernFeld(spalten: 3 | 6, b: number, h: number, abstand: number, obenY: number, ok: () => void): void {
    const folge: Array<[string, string, () => void]> = [];
    for (let z = 1; z <= 9; z++) folge.push([`ziffer-${z}`, String(z), () => this.tippe(z)]);
    const null_: [string, string, () => void] = ["ziffer-0", "0", () => this.tippe(0)];
    const weg: [string, string, () => void] = ["loeschen", "⌫", () => this.tippe(-1)];
    const okTaste: [string, string, () => void] = ["pruefen", "OK", ok];
    // Quer: 1-6, dann 7 8 9 0 ⌫ OK. Hochkant: 1-9, dann ⌫ 0 OK.
    folge.push(...(spalten === 6 ? [null_, weg, okTaste] : [weg, null_, okTaste]));
    for (const [i, [name, wort, tun]] of folge.entries()) {
      const x = 640 - (spalten * b + (spalten - 1) * abstand) / 2 + b / 2 + (i % spalten) * (b + abstand);
      this.knopf(name, x, obenY + Math.floor(i / spalten) * (h + abstand), b, h, wort, tun);
    }
  }

  private tippe(ziffer: number): void {
    // Die Eltern-PIN steht als Punkte da: Wer zuschaut, liest sie nicht mit (ADR 0106). Sie darf mit 0 anfangen.
    const verdeckt = this.seite === "pinneu" || (this.seite === "schranke" && pinGesetzt() && !this.mitZahl);
    this.eingabe = ziffer < 0 ? this.eingabe.slice(0, -1)
      : verdeckt ? (this.eingabe.length < PIN_STELLEN ? this.eingabe + ziffer : this.eingabe) : tippen(this.eingabe, ziffer);
    this.eingabeText?.setText(verdeckt ? "●".repeat(this.eingabe.length) : this.eingabe);
  }

  private pruefen(): void {
    const mitZahl = this.mitZahl || !pinGesetzt();
    const ergebnis = schrankePruefen(this.aufgabe, this.eingabe, mitZahl);
    // Zu oft falsch: Die Seite bleibt und sagt, bis wann. Nichts fuehrt weiter, nichts zurueck.
    if (ergebnis === "gesperrt") { this.behalten = true; this.zeigen("schranke", { auf: "pruefen" }); return; }
    const nach = this.nachSchranke;
    this.nachSchranke = null;
    const vergessen = this.mitZahl && pinGesetzt();
    this.mitZahl = false;
    // "PIN vergessen?" geloest: Das Loeschen ist angestossen, hinter die Schranke fuehrt es nicht.
    if (ergebnis === "richtig" && vergessen) {
      pinVergessenMelden();
      this.vergessenZurueck = nach ? { seite: nach.zurueck, ...(nach.auf ? { auf: nach.auf } : {}) } : { seite: "einstellungen", auf: "erwachsene" };
      this.zeigen("pinvergessen");
      return;
    }
    if (ergebnis === "falsch") {
      if (nach?.beiFalsch) nach.beiFalsch();
      else if (nach) this.zeigen(nach.zurueck, { falsch: true, auf: nach.auf });
      else this.zeigen("einstellungen", { falsch: true, auf: "erwachsene" });
    } else if (nach) nach.dann();
    else this.zeigen("erwachsene");
  }

  /**
   * Die Spendenwege, unter "i" hinter der Elternschranke. Zwei Wege, getrennt
   * beschriftet (ADR 0003), und der Quellcode (ADR 0044). Nur Karten mit echtem
   * Ziel (ADR 0070, logik/spenden.ts); jede oeffnet ihre Seite in einem eigenen Fenster.
   */
  private spendenSeite(): void {
    const wege = spenden();
    if (!spendenDa(wege)) { this.zeigen("ueber"); return; }
    if (this.hoch) {
      // Hochkant (ADR 0107): die Wege untereinander, je Titel und Satz links, "Öffnen" rechts daneben.
      this.tafelHoch();
      this.schrift(640, 50, "Spenden", 36, { fett: true });
      // Ein Satz darf vier Zeilen haben (Linux und Android brechen breiter um), die Karte waechst nicht mit.
      for (const [i, w] of wege.entries()) {
        const y = 164 + i * 150, links = 408;
        this.neu(this.add.rectangle(640, y, 504, 142, 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
        this.passend(this.schrift(links, y - 46, w.titel, 24, { fett: true, ursprung: [0, 0.5], mitte: false }), 310);
        this.hoechstens(this.schrift(links, y - 26, w.text, 19, { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: 316 }), 92, 18);
        this.knopf(`spende-${w.id}`, 808, y, 136, 60, "Öffnen", () => seiteOeffnen(w.adresse));
      }
      this.absatz(164 + wege.length * 150 - 62, "Das Spiel zeigt keine Werbung und verkauft nichts. Eine Spende schaltet nichts frei.",
        20, { farbe: "#3a3f46" });
      this.zurueckKnopf(656);
      return;
    }
    this.tafel();
    this.schrift(640, 132, "Spenden", 44, { fett: true });
    for (const [i, w] of wege.entries()) {
      const x = 640 + (i - (wege.length - 1) / 2) * 310, y = 318;
      this.neu(this.add.rectangle(x, y, 286, 236, 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
      this.schrift(x, y - 78, w.titel, 24, { fett: true, breite: 250 });
      this.schrift(x, y - 6, w.text, 19, { farbe: "#3a3f46", breite: 250 });
      this.knopf(`spende-${w.id}`, x, y + 76, 190, 60, "Öffnen", () => seiteOeffnen(w.adresse));
    }
    this.schrift(640, 478, "Das Spiel zeigt keine Werbung und verkauft nichts. Eine Spende schaltet nichts frei.",
      20, { farbe: "#3a3f46", breite: 900 });
    this.zurueckKnopf(586);
  }

  /**
   * Die Schalter fuer Erwachsene, unter dem Zahnrad hinter der Elternschranke
   * (ADR 0065). Je Zeile ein Knopf und ein Satz, was er tut; darunter, ob
   * gerade etwas ins Internet geht.
   */
  private erwachsenenSeite(): void {
    const zeilen: Array<[name: string, wort: string, satz: string, tun: () => void]> = [];
    // Loeschen nur hier, hinter der Schranke: Geschwister loeschen sich nicht gegenseitig.
    if (gespeichert()) zeilen.push(["profile", "Profile", "Geheimbilder ausschalten oder Profile löschen.",
      () => this.zeigen("verwalten")]);
    if (onlineGebaut()) zeilen.push(["online", "Online", this.onlineUmfang(),
      () => { this.onlineVon = "erwachsene"; this.onlineOeffnen(); }]);
    // Die Eltern-PIN (ADR 0106): statt der Zahl-Aufgabe, fuer dieses Geraet.
    zeilen.push(["pin", "Eltern-PIN", this.pinSatz(), () => { this.pinVon = "erwachsene"; this.pinMeldung = null; this.zeigen("pin"); }]);
    // Weg, sobald das Spiel als App auf dem Geraet liegt (ADR 0079). Die Seite dazu ist HTML ueber dem Spiel.
    if (appKachelDa()) zeilen.push(["app", "Als App installieren", APP_SATZ,
      () => appDialog(this, () => { if (this.seite === "erwachsene") this.zeigen("erwachsene", { auf: "app" }); })]);
    // Das Bonus-Quiz nach dem Level (ADR 0087): an oder aus, und je Profil Klasse, Jugend und Fragen.
    zeilen.push(["quiz", "Bonus-Quiz", "An oder aus. Klasse und Fragen für jedes Profil.", () => this.zeigen("quiz")]);
    // Fehlerberichte (ADR 0088): nur im Bau, der sie senden kann.
    if (fehlerberichteGebaut()) zeilen.push(["fehlerberichte", "Fehlerberichte", "An oder aus. Hilft, Fehler im Spiel zu finden.",
      () => this.zeigen("fehlerberichte")]);
    // Der Levelmaker (ADR 0094): frueher freischalten, nur wo es die Kachel schon gibt.
    if (levelmakerSichtbar()) zeilen.push(["levelmaker-eltern", "Levelmaker",
      marktDa() ? "Früher freischalten, Level im Markt teilen." : "Früher freischalten, für alle Profile hier.",
      () => { this.levelmakerVonKachel = false; this.zeigen("levelmakereltern"); }]);
    if (this.hoch) {
      // Hochkant (ADR 0107): die Knoepfe untereinander ueber die Spalte, die Saetze dazu nur quer - was
      // dahinter liegt, sagt jede Seite selbst. Der Satz zu "Online" bleibt unten stehen.
      this.tafelHoch();
      this.schrift(640, 50, "Für Erwachsene", 36, { fett: true });
      // Sieben Zeilen Knoepfe lassen unten Platz fuer vier Zeilen Satz: Linux und Android brechen breiter um.
      const abstand = Math.min(70, 400 / zeilen.length);
      for (const [i, [name, wort, , tun]] of zeilen.entries()) this.knopf(name, 640, 116 + i * abstand, HK.breite - 60, abstand - 8, wort, tun);
      this.absatz(116 + zeilen.length * abstand - abstand / 2 + 8, this.ohneOnlineSatz(), 18, { farbe: "#3a3f46" });
      this.zurueckKnopf(656);
      return;
    }
    // Vier Zeilen passen nur enger zwischen Ueberschrift und den Satz unten, fuenf bis sieben noch enger.
    const eng = zeilen.length > 3, fuenf = zeilen.length > 4, sechs = zeilen.length > 5, sieben = zeilen.length > 6;
    // Sieben Zeilen (seit der Eltern-PIN, ADR 0106) bekommen die hohe Tafel: bis knapp ueber die Tastenzeile.
    if (sieben) this.tafel(TAFEL.breite, 612, 362); else this.tafel();
    this.schrift(640, sieben ? 96 : 132, "Für Erwachsene", sieben ? 40 : 44, { fett: true });
    const oben = sieben ? 160 : sechs ? 184 : fuenf ? 194 : eng ? 214 : 236, abstand = sieben ? 54 : sechs ? 56 : fuenf ? 66 : eng ? 82 : 96,
      hoehe = sieben ? 48 : sechs ? 50 : fuenf ? 58 : eng ? 72 : 80;
    for (const [i, [name, wort, satz, tun]] of zeilen.entries()) {
      const y = oben + i * abstand;
      this.knopf(name, 330, y, 300, hoehe, wort, tun);
      const t = this.schrift(510, y, satz, 22, { farbe: "#3a3f46", ursprung: [0, 0.5], mitte: false, breite: 600 }).setName(`satz-${name}`);
      // Sieben Zeilen: Ein Satz, der umbricht, darf nicht in die naechste Zeile ragen.
      for (let g = 21; sieben && t.displayHeight > abstand - 2 && g >= 18; g--) t.setFontSize(g);
    }
    this.schrift(640, sieben ? 540 : eng ? 528 : 512, this.ohneOnlineSatz(), 20, { farbe: "#3a3f46", breite: 900 }).setName("online-satz");
    this.zurueckKnopf(sieben ? 614 : 596);
  }

  /**
   * DER SCHALTER "FEHLERBERICHTE" (ADR 0088), hinter der Schranke. Zuerst an.
   * Ein Satz fuer Eltern, was dann passiert; die Einzelheiten stehen in der
   * Datenschutzerklaerung, sobald sie ausgeliefert wird. Was gilt, ist rot
   * gefuellt mit Haken, und die Wahl steht beim Oeffnen darauf (wie "Online").
   */
  private fehlerberichteSeite(): number {
    const an = einstellungen().fehlerberichte;
    const satz = "Hängt das Spiel oder stürzt es ab, schickt es eine kurze technische Meldung an den Server des Spiels. "
      + "Namen, Spielstand und Profile sind nicht dabei.";
    if (this.hoch) {
      // Hochkant (ADR 0107): Wort und Schalter in einer Zeile, der Satz darunter, unten Datenschutz und Zurück.
      this.tafelHoch();
      this.schrift(640, 50, "Fehlerberichte", 36, { fett: true });
      this.anAusHoch(126, "Fehlerberichte senden", "fehler", an, (w) => einstellen({ fehlerberichte: w }));
      this.schrift(640, 184, satz, 22, { farbe: "#3a3f46", breite: HK.text, ursprung: [0.5, 0] }).setName("fehler-satz");
      if (rechtliches().datenschutz) this.knopf("datenschutz", 640, 566, HK.breite - 120, 72, "Datenschutz", () => seiteOeffnen("datenschutz.html"));
      this.zurueckKnopf(656);
      return an ? 0 : 1;
    }
    this.tafel();
    this.schrift(640, 132, "Fehlerberichte", 44, { fett: true });
    const y = 250;
    this.passend(this.schrift(160, y, "Fehlerberichte senden", 30, { fett: true, ursprung: [0, 0.5], mitte: false }), 520);
    for (const [i, w] of [true, false].entries())
      this.knopf(`fehler-${w ? "an" : "aus"}`, 780 + i * 190, y, 176, 76, an === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
        () => { einstellen({ fehlerberichte: w }); this.zeigen("fehlerberichte", { auf: `fehler-${w ? "an" : "aus"}` }); }, an === w);
    this.schrift(640, 400, satz, 24, { farbe: "#3a3f46", breite: 900 }).setName("fehler-satz");
    this.zurueckKnopf(586);
    if (rechtliches().datenschutz) this.knopf("datenschutz", 950, 586, 260, 76, "Datenschutz", () => seiteOeffnen("datenschutz.html"));
    return an ? 0 : 1;
  }

  // --- DAS BONUS-QUIZ (ADR 0087) -----------------------------------------------------

  /**
   * Die Klasse des Profils, das spielt. Nur noch hinter der Elternschranke (ADR 0087,
   * Nachtrag „Klasse“): aus den Einstellungen ueber "klassefrage", aus der
   * Ersteinrichtung (ADR 0092) von der Elternseite. Alle Profile stehen unter "Bonus-Quiz".
   */
  private klassenSeite(): number {
    const jetzt = quizStand().klasse, p = aktiv();
    const zurueck = (): void => this.zeigen(this.klasseVon === "einrichtung" ? "einrichtungeltern" : "einstellungen", { auf: "klasse" });
    const h = this.hoch;
    if (h) this.tafelHoch(); else this.tafel();
    this.passend(this.schrift(640, h ? 56 : 150, `Klasse für ${profilName(p)}`, h ? 34 : 44, { fett: true }), h ? HK.text : 920);
    this.schrift(640, h ? 112 : 206, "Dann passen die Fragen im Bonus-Quiz.", h ? 22 : 26, { farbe: "#3a3f46", breite: h ? HK.text : 900 });
    // Hochkant zwei Spalten zu drei (ADR 0107), quer drei Spalten zu zwei.
    for (const [i, st] of STUFEN.entries()) {
      const x = h ? 640 + ((i % 2) - 0.5) * 246 : 640 + ((i % 3) - 1) * 300, y = h ? 212 + Math.floor(i / 2) * 116 : 310 + Math.floor(i / 3) * 124;
      const wort = st === 0 ? "Vorschule" : st === 5 ? "Klasse 5 oder 6" : `Klasse ${st}`;
      this.knopf(`klasse-${st}`, x, y, h ? 230 : 270, 100, jetzt === st ? `✓ ${wort}` : wort, () => {
        klasseSetzen(st);
        zurueck();
      }, jetzt === st);
    }
    this.zurueckKnopf(h ? 652 : 586);
    return Math.max(0, jetzt === null ? 1 : STUFEN.indexOf(jetzt));
  }

  /** Hinter der Schranke: das Quiz an oder aus, darunter jedes Profil des Geraets mit seiner Klasse. */
  private quizElternSeite(): number {
    const an = quizAn();
    if (this.hoch) {
      // Hochkant (ADR 0107): der Schalter oben, darunter je Profil ein Knopf ueber die ganze Spalte.
      this.tafelHoch();
      this.schrift(640, 50, "Bonus-Quiz", 36, { fett: true });
      this.anAusHoch(120, "Nach jedem Level", "quiz", an, (w) => einstellen({ quiz: w }));
      const liste = profile().liste, abstand = Math.min(72, 440 / Math.max(1, liste.length));
      if (!liste.length) this.absatz(200, "Noch kein Profil auf diesem Gerät.", 24, { farbe: "#3a3f46" });
      for (const [i, p] of liste.entries()) {
        const k = quizStandVon(p.id)?.klasse ?? null;
        this.knopf(`qprofil-${p.id}`, 640, 166 + abstand / 2 + i * abstand, HK.breite - 60, abstand - 8,
          `${profilName(p)}  ·  ${k === null ? "Klasse offen" : stufeText(k)}`, () => { this.profilId = p.id; this.zeigen("quizprofil"); });
      }
      this.zurueckKnopf(656);
      return 0;
    }
    this.tafel();
    this.schrift(640, 136, "Bonus-Quiz", 44, { fett: true });
    this.schrift(160, 214, "Nach jedem Level", 30, { fett: true, ursprung: [0, 0.5], mitte: false });
    for (const [i, w] of [true, false].entries())
      this.knopf(`quiz-${w ? "an" : "aus"}`, 760 + i * 190, 214, 176, 76, an === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
        () => { einstellen({ quiz: w }); this.zeigen("quiz", { auf: `quiz-${w ? "an" : "aus"}` }); }, an === w);
    const liste = profile().liste;
    if (!liste.length) this.schrift(640, 380, "Noch kein Profil auf diesem Gerät.", 26, { farbe: "#3a3f46" });
    for (const [i, p] of liste.entries()) {
      const x = i < 4 || liste.length <= 4 ? (liste.length <= 4 ? 640 : 410) : 870, y = 300 + (i % 4) * 66;
      const k = quizStandVon(p.id)?.klasse ?? null;
      this.knopf(`qprofil-${p.id}`, x, y, liste.length <= 4 ? 620 : 440, 58,
        `${profilName(p)}  ·  ${k === null ? "Klasse offen" : stufeText(k)}`, () => { this.profilId = p.id; this.zeigen("quizprofil"); });
    }
    this.zurueckKnopf(596);
    return 0;
  }

  /** Ein Profil: Klasse, Altersklasse der Jugend, welche Fragen, und was diese Woche geuebt wurde. */
  private quizProfilSeite(): void {
    const p = profile().liste.find((q) => q.id === this.profilId), s = p ? quizStandVon(p.id) : null;
    if (!p || !s) { this.zeigen("quiz"); return; }
    if (this.hoch) { this.quizProfilHoch(p, s); return; }
    this.tafel();
    this.passend(this.schrift(640, 132, `${profilName(p)}`, 40, { fett: true }), 800);
    const zeile = (y: number, wort: string) => this.schrift(170, y, wort, 26, { fett: true, ursprung: [0, 0.5], mitte: false });
    zeile(204, "Klasse");
    // "Vorschule" ist das laengste Wort: sein Knopf breiter, damit es nicht klein gedrueckt wird.
    for (const [i, st] of STUFEN.entries())
      this.knopf(`q-klasse-${st}`, i === 0 ? 405 : 432 + i * 116, 204, i === 0 ? 168 : 104, 64, STUFE_KURZ[st], () => {
        quizAendernFuer(p.id, { klasse: st as Stufe }); this.zeigen("quizprofil", { auf: `q-klasse-${st}` });
      }, s.klasse === st);
    zeile(290, "Jugend");
    const passend = s.klasse === null ? null : jugendAus(s.klasse);
    this.knopf("q-jugend", 486, 290, 244, 64, passend ? `Wie Klasse: ${passend}` : "Wie Klasse", () => {
      quizAendernFuer(p.id, { jugend: null }); this.zeigen("quizprofil", { auf: "q-jugend" });
    }, s.jugend === null);
    for (const [i, j] of JUGENDEN.entries())
      this.knopf(`q-jugend-${j}`, 680 + i * 124, 290, 112, 64, j, () => {
        quizAendernFuer(p.id, { jugend: j }); this.zeigen("quizprofil", { auf: `q-jugend-${j}` });
      }, s.jugend === j);
    zeile(376, "Fragen");
    const WORT: Record<Mischung, string> = { mathe: "Mathe", fussball: "Fußball", beides: "Beides" };
    if (nurMathe(s)) {
      // Vorschule und G-Jugend bekommen nur Mathe (logik/quiz.ts). Die Wahl steht
      // grau da statt zu fehlen, damit sichtbar bleibt, dass es sie spaeter gibt.
      for (const [i, m] of MISCHUNGEN.entries()) {
        const x = 486 + i * 210, an = m === "mathe";
        this.neu(this.add.rectangle(x, 376, 196, 64, an ? GRAU : 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
        this.passend(this.schrift(x, 376, WORT[m], 32, { fett: true, farbe: an ? "#ffffff" : "#8a9099" }), 168);
      }
      // Kurz und mit Hoechstbreite: Auf dem Linux-Laeufer der CI ist die Ersatzschrift
      // deutlich breiter als unter Windows, ein langer Satz stiess dort an die Tafel.
      this.passend(this.schrift(486 - 98, 428, s.klasse === 0 ? "Nur Mathe. Fußball gibt es ab Klasse 1."
        : "Nur Mathe. Fußball gibt es ab der F-Jugend.", 24,
        { farbe: "#3a3f46", ursprung: [0, 0.5], mitte: false }).setName("nur-mathe"), 680);
    } else for (const [i, m] of MISCHUNGEN.entries())
      this.knopf(`q-mischung-${m}`, 486 + i * 210, 376, 196, 64, WORT[m], () => {
        quizAendernFuer(p.id, { mischung: m }); this.zeigen("quizprofil", { auf: `q-mischung-${m}` });
      }, s.mischung === m);
    if (!nurMathe(s) && s.mischung !== "mathe" && fussballFuer(QUIZ_KATALOG, s.klasse ?? 1, heute().iso).length === 0)
      this.schrift(486 - 98, 428, "Fußballfragen kommen noch. Bis dahin gibt es nur Mathe.", 24,
        { farbe: "#3a3f46", ursprung: [0, 0.5], mitte: false }).setName("fussball-noch-nicht");
    // Die Woche: je Tag, wie viele Runden und wie viele Fragen richtig.
    zeile(488, "Diese Woche");
    this.schrift(170, 524, "richtig", 24, { farbe: "#3a3f46", ursprung: [0, 0.5], mitte: false });
    for (const [i, t] of woche(s, heute().tag).entries()) {
      const x = 420 + i * 104;
      this.schrift(x, 488, wochentag(t.tag), 24, { fett: true });
      this.schrift(x, 524, t.runden ? `${t.richtig} von ${t.fragen}` : "–", 24, { farbe: "#3a3f46" });
    }
    this.zurueckKnopf(600);
  }

  /**
   * Ein Profil im Bonus-Quiz hochkant (ADR 0107): dieselben Wahlen wie quer, jede Zeile mit dem Wort darueber
   * und den Knoepfen darunter ueber die ganze Spalte. Die Woche steht in sieben schmalen Spalten.
   */
  private quizProfilHoch(p: Profil, s: QuizStand): void {
    this.tafelHoch();
    this.passend(this.schrift(640, 46, profilName(p), 34, { fett: true }), HK.text);
    const zeile = (y: number, wort: string) => this.schrift(HK.links, y, wort, 24, { fett: true, ursprung: [0, 0.5], mitte: false });
    // Drei Knoepfe nebeneinander ueber die Spalte (HK.links bis HK.rechts).
    const drei = (i: number): number => 640 + ((i % 3) - 1) * 170, B3 = 152, H = 48;
    zeile(88, "Klasse");
    for (const [i, st] of STUFEN.entries())
      this.knopf(`q-klasse-${st}`, drei(i), 132 + Math.floor(i / 3) * 58, B3, H, STUFE_KURZ[st], () => {
        quizAendernFuer(p.id, { klasse: st as Stufe }); this.zeigen("quizprofil", { auf: `q-klasse-${st}` });
      }, s.klasse === st);
    zeile(236, "Jugend");
    const passend = s.klasse === null ? null : jugendAus(s.klasse);
    this.knopf("q-jugend", HK.links + 100, 280, 200, H, passend ? `Wie Klasse: ${passend}` : "Wie Klasse", () => {
      quizAendernFuer(p.id, { jugend: null }); this.zeigen("quizprofil", { auf: "q-jugend" });
    }, s.jugend === null);
    for (const [i, j] of JUGENDEN.entries())
      this.knopf(`q-jugend-${j}`, HK.links + 242 + i * 73, 280, 61, H, j, () => {
        quizAendernFuer(p.id, { jugend: j }); this.zeigen("quizprofil", { auf: `q-jugend-${j}` });
      }, s.jugend === j);
    zeile(328, "Fragen");
    const WORT: Record<Mischung, string> = { mathe: "Mathe", fussball: "Fußball", beides: "Beides" };
    const satz = (text: string, name: string): void => {
      this.schrift(HK.links, 402, text, 20, { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: HK.text }).setName(name);
    };
    if (nurMathe(s)) {
      // Wie quer: Die Wahl steht grau da statt zu fehlen (logik/quiz.ts).
      for (const [i, m] of MISCHUNGEN.entries()) {
        const x = drei(i), an = m === "mathe";
        this.neu(this.add.rectangle(x, 372, B3, H, an ? GRAU : 0xf3f4f6).setRounded(13).setStrokeStyle(3, GRAU));
        this.passend(this.schrift(x, 372, WORT[m], 32, { fett: true, farbe: an ? "#ffffff" : "#8a9099" }), B3 - 28);
      }
      satz(s.klasse === 0 ? "Nur Mathe. Fußball gibt es ab Klasse 1." : "Nur Mathe. Fußball gibt es ab der F-Jugend.", "nur-mathe");
    } else for (const [i, m] of MISCHUNGEN.entries())
      this.knopf(`q-mischung-${m}`, drei(i), 372, B3, H, WORT[m], () => {
        quizAendernFuer(p.id, { mischung: m }); this.zeigen("quizprofil", { auf: `q-mischung-${m}` });
      }, s.mischung === m);
    if (!nurMathe(s) && s.mischung !== "mathe" && fussballFuer(QUIZ_KATALOG, s.klasse ?? 1, heute().iso).length === 0)
      satz("Fußballfragen kommen noch. Bis dahin gibt es nur Mathe.", "fussball-noch-nicht");
    // Die Woche: je Tag, wie viele Fragen richtig. Quer steht "richtig" links davor; hier ist dafuer kein Platz.
    zeile(468, "Richtige Antworten diese Woche");
    const spalte = HK.text / 7;
    for (const [i, t] of woche(s, heute().tag).entries()) {
      const x = HK.links + spalte * (i + 0.5);
      this.schrift(x, 502, wochentag(t.tag), 20, { fett: true });
      this.schrift(x, 520, t.runden ? `${t.richtig} von ${t.fragen}` : "–", 18, { farbe: "#3a3f46", breite: spalte - 4, ursprung: [0.5, 0] });
    }
    this.zurueckKnopf(656);
  }

  /** Eine kleine Schiefertafel mit 1+2: das Bild fuer die Klasse. */
  private tafelBild(x: number, y: number): void {
    this.neu(this.add.rectangle(x, y, 64, 48, 0x2f4f3a).setRounded(6).setStrokeStyle(4, 0x8a5a2b));
    this.schrift(x, y, "1+2", 20, { fett: true, farbe: "#ffffff" });
  }

  /**
   * Was gerade ins Internet geht, ein Satz fuer "Für Erwachsene". Fehlerberichte sind zuerst an und gehen
   * auch ohne "Online" (ADR 0088): Dann sagt der Satz das, statt "braucht kein Internet" (Testrunde 01.01.2027).
   */
  private ohneOnlineSatz(): string {
    if (onlineAn()) return "Online ist an. Was dabei ins Internet geht, steht unter „Online“.";
    const fehler = fehlerberichteGebaut() && einstellungen().fehlerberichte;
    const satz = fehler
      ? "Spielstand und Profile bleiben in diesem Browser. Ins Internet gehen nur Fehlerberichte, wenn das Spiel hängt oder abstürzt. Die haben einen eigenen Schalter."
      : "Das Spiel schickt nichts ins Internet. Spielstand und Profile bleiben in diesem Browser.";
    // Ohne Einwilligung in der Fassung dieses Baus ruht es (ADR 0109): wie aus, bis jemand zustimmt.
    if (onlineRuht()) return fehler ? "Online ruht, bis Sie unter „Online“ zustimmen. Bis dahin gehen nur Fehlerberichte ins Internet."
      : "Online ruht, bis Sie unter „Online“ zustimmen. Bis dahin geht nichts ins Internet.";
    return onlineGebaut() ? `Online ist aus. ${satz}` : satz;
  }

  /** Was der Schalter "Online" in diesem Bau alles anschaltet, in einem Satz. Der Levelmaker braucht ihn auch (ADR 0094). */
  private onlineUmfang(): string {
    const teile = [...(dienstDa() ? ["auf anderen Geräten weiterspielen"] : []), ...(treffDa() ? ["zu zweit online spielen"] : []),
      ...(bestenlisteDa() ? ["Bestenliste"] : []), ...(levelmakerSichtbar() ? ["Levelmaker"] : []),
      ...(marktDa() && levelmakerSichtbar() ? ["Markt"] : []), "Fanshop"];
    const satz = teile.length > 1 ? `${teile.slice(0, -1).join(", ")} und ${teile.at(-1)!}.` : `${teile[0]!}.`;
    return satz[0]!.toUpperCase() + satz.slice(1);
  }

  // --- ONLINE (ADR 0066) -----------------------------------------------------------

  /** Erst die Elternschranke, dann der Schalter "Online". Falsch und Zurueck fuehren nach `zurueck`. */
  private zurSchranke(von: OnlineVon, zurueck: Seite, auf?: string): void {
    this.nachSchranke = { dann: () => { this.onlineVon = von; this.onlineOeffnen(); }, zurueck, auf };
    this.zeigen("schranke");
  }

  /**
   * Der Weg zum Schalter "Online" von ueberall her (ADR 0109): Ist Online noch nicht an und gibt es
   * keine Eltern-PIN, kommt davor die Empfehlung, eine festzulegen (ADR 0106). Ein Zwang ist es nicht.
   */
  private onlineOeffnen(): void {
    this.zeigen(!onlineAn() && !pinGesetzt() ? "onlinepin" : "onlineschalter");
  }

  /**
   * DER SCHALTER "ONLINE" IST DIE EINWILLIGUNG (ADR 0066, 0109), hinter der Schranke.
   *
   * Aus (oder ruhend, weil die Einwilligung fehlt): "Online einschalten?" und darunter, was dann an den
   * Server geht - je Punkt ein kurzer Satz in Alltagssprache, nur was dieser Bau kennt, dazu der Schalter
   * fuers Teilen im Markt. Eingeschaltet wird mit einem Knopf, der den bestaetigenden Satz selbst traegt;
   * dabei merkt sich das Geraet Zeitpunkt und Fassung (spiel/einwilligung.ts). Die Saetze und
   * EINWILLIGUNG_FASSUNG (logik/einwilligung.ts) aendern sich nur gemeinsam. Vorgewaehlt ist "Zurück":
   * Ein Enter aus Versehen schaltet nichts ein.
   *
   * An: seit wann, dieselbe Liste, und "Ausschalten" fuehrt zur Frage, ob die Kopie auf dem Server
   * bleiben oder geloescht werden soll (`onlineAusSeite`).
   *
   * Die genauen Saetze stehen eine Seite weiter unter "Mehr dazu": Mit allen Einzelheiten auf einer
   * Seite war sie Eltern zu dicht und zu technisch (Testrunde 2).
   */
  private onlineSchalterSeite(): number {
    const teile = this.onlineTeile(), an = onlineAn(), ruht = onlineRuht(), h = this.hoch;
    const seit = einwilligung()?.zeit;
    const einschalten = (): void => { onlineSchalten(true); this.onlineWeiter(true); };
    const ausschalten = (): void => {
      if (this.serverKopien() > 0) { this.ausVon = "onlineschalter"; this.zeigen("onlineaus"); return; }
      onlineSchalten(false); this.zeigen("onlineschalter", { auf: "zurueck" });
    };
    const titel = an ? "Online ist an" : "Online einschalten?";
    const vorweg = an ? (seit ? `Seit ${new Date(seit).toLocaleDateString("de-DE")} geht an den Server des Spiels:` : "Dabei geht an den Server des Spiels:")
      : ruht ? "Online ruht, bis Sie zustimmen. Dann geht an den Server des Spiels:" : "Dann geht an den Server des Spiels:";
    const offen = loeschenOffen();
    const nachsatz = offen ? "Löschen auf dem Server steht noch aus. Das Spiel versucht es wieder, sobald es Internet hat." : "";
    const markt = marktDa() && levelmakerSichtbar();
    const ds = rechtliches().datenschutz;
    const mehr = (): void => { this.mehrBlatt = 0; this.zeigen("onlinemehr"); };
    const teilenSetzen = (w: boolean): void => { einstellen({ marktTeilen: w }); };

    if (h) {
      // Hochkant (ADR 0107): Alles muss in die Spalte, die Schrift bleibt dabei mindestens 18 Spielpixel (durch
      // die Lupe gut 12 Bildpunkte). Darum unten drei kleine Knoepfe in einer Reihe statt des grossen "Zurück".
      this.tafelHoch();
      this.schrift(640, 36, titel, 32, { fett: true });
      const OBEN = 88, UNTEN = markt ? 516 : 570;
      const kopf = this.schrift(HK.links, 58, vorweg, 18, { fett: true, farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: HK.text }).setName("vorweg");
      const texte = teile.map((t) => this.schrift(HK.links + 46, 0, t.kurz, 20, { ursprung: [0, 0], mitte: false, breite: HK.text - 46 }));
      const schluss = nachsatz ? this.schrift(HK.links, 0, nachsatz, 18, { fett: true, farbe: "#bf0b02", ursprung: [0, 0], mitte: false, breite: HK.text })
        .setName("loeschen-offen") : null;
      const oben = (): number => Math.max(OBEN, 58 + kopf.displayHeight + 8);
      const gesamt = (): number => texte.reduce((s, t) => s + Math.max(t.displayHeight, 30) + 5, -5) + (schluss ? schluss.displayHeight + 6 : 0);
      for (let g = 19; g >= 18 && gesamt() > UNTEN - oben(); g--) for (const t of texte) t.setFontSize(g);
      let y = oben();
      texte.forEach((t, i) => {
        const hh = Math.max(t.displayHeight, 30);
        t.setY(y + (hh - t.displayHeight) / 2).setName(`punkt-${i}`);
        teile[i]!.bild(HK.links + 18, y + hh / 2);
        y += hh + 5;
      });
      schluss?.setY(y + 1);
      if (markt) {
        const gilt = einstellungen().marktTeilen, ym = 548;
        this.passend(this.schrift(HK.links, ym, "Level im Markt teilen", 22, { fett: true, ursprung: [0, 0.5], mitte: false }), 660 - HK.links);
        for (const [i, w] of [true, false].entries())
          this.knopf(`markt-teilen-${w ? "an" : "aus"}`, 728 + i * 110, ym, 100, 48, gilt === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
            () => { teilenSetzen(w); this.zeigen("onlineschalter", { auf: `markt-teilen-${w ? "an" : "aus"}` }); }, gilt === w);
      }
      if (an) this.knopf("online-aus", 640, 606, HK.text, 56, "Online ausschalten", ausschalten);
      else if (ruht) {
        this.knopf("online-an", 570, 606, 352, 56, "Ich bin erwachsen und schalte Online ein", einschalten);
        this.knopf("online-aus", 820, 606, 132, 56, "Aus", ausschalten);
      } else this.knopf("online-an", 640, 606, HK.text, 56, "Ich bin erwachsen und schalte Online ein", einschalten);
      const B = ds ? 152 : 236, X = ds ? [HK.links + B / 2, 640, HK.rechts - B / 2] : [HK.links + B / 2, HK.rechts - B / 2];
      this.knopf("mehr", X[0]!, 672, B, 60, "Mehr dazu", mehr);
      if (ds) this.knopf("datenschutz", X[1]!, 672, B, 60, "Datenschutz", () => seiteOeffnen("datenschutz.html"));
      return this.knoepfe.indexOf(this.knopf("zurueck", X.at(-1)!, 672, B, 60, "Zurück", () => this.zurueck()));
    }
    // Quer: die hohe Tafel (wie "Für Erwachsene" mit vielen Zeilen), die Liste in zwei Spalten nebeneinander.
    this.tafel(TAFEL.breite, 612, 362);
    this.schrift(640, 90, titel, 40, { fett: true });
    const kopf = this.schrift(170, 122, vorweg, 21, { fett: true, farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: 940 }).setName("vorweg");
    const SP = [{ x: 220, b: 400 }, { x: 700, b: 400 }], OBEN = 160, UNTEN = markt ? 450 : 490;
    const haelfte = Math.ceil(teile.length / 2);
    const texte = teile.map((t, i) => {
      const s = SP[i < haelfte ? 0 : 1]!;
      return this.schrift(s.x, 0, t.kurz, 20, { ursprung: [0, 0], mitte: false, breite: s.b });
    });
    const spalte = (von: number, bis: number): number => texte.slice(von, bis).reduce((s, t) => s + Math.max(t.displayHeight, 36) + 8, -8);
    const hoehe = (): number => Math.max(spalte(0, haelfte), spalte(haelfte, teile.length));
    for (let g = 19; g >= 16 && hoehe() > UNTEN - OBEN; g--) for (const t of texte) t.setFontSize(g);
    let rechtsUnten = OBEN;
    for (const [von, bis] of [[0, haelfte], [haelfte, teile.length]] as const) {
      let y = Math.max(OBEN, 122 + kopf.displayHeight + 10);
      for (let i = von; i < bis; i++) {
        const t = texte[i]!, hh = Math.max(t.displayHeight, 36);
        t.setY(y + (hh - t.displayHeight) / 2).setName(`punkt-${i}`);
        teile[i]!.bild(t.x - 30, y + hh / 2);
        y += hh + 8;
      }
      rechtsUnten = y;
    }
    // Ein Loeschauftrag steht noch aus: unter der rechten Spalte, die kuerzer ist.
    if (nachsatz) this.hoechstens(this.schrift(SP[1]!.x - 30, rechtsUnten + 4, nachsatz, 18, { fett: true, farbe: "#bf0b02", breite: SP[1]!.b + 30, ursprung: [0, 0], mitte: false }),
      Math.max(24, (markt ? 456 : 516) - rechtsUnten - 4), 16).setName("loeschen-offen");
    if (markt) {
      const gilt = einstellungen().marktTeilen, y = 482;
      this.schrift(190, y, "Level im Markt teilen", 24, { fett: true, ursprung: [0, 0.5], mitte: false });
      for (const [i, w] of [true, false].entries())
        this.knopf(`markt-teilen-${w ? "an" : "aus"}`, 560 + i * 130, y, 110, 52, gilt === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
          () => { teilenSetzen(w); this.zeigen("onlineschalter", { auf: `markt-teilen-${w ? "an" : "aus"}` }); }, gilt === w);
    }
    if (an) this.knopf("online-aus", 640, 546, 560, 64, "Online ausschalten", ausschalten);
    else if (ruht) {
      this.knopf("online-an", 560, 546, 560, 64, "Ich bin erwachsen und schalte Online ein", einschalten);
      this.knopf("online-aus", 960, 546, 180, 64, "Aus", ausschalten);
    } else this.knopf("online-an", 640, 546, 620, 64, "Ich bin erwachsen und schalte Online ein", einschalten);
    this.knopf("mehr", 330, 620, 260, 76, "Mehr dazu", mehr);
    const z = this.zurueckKnopf(620);
    // Die Datenschutzerklaerung, sobald sie ausgeliefert wird (ADR 0070); sonst kein Knopf, der ins Leere fuehrt.
    if (ds) this.knopf("datenschutz", 950, 620, 260, 76, "Datenschutz", () => seiteOeffnen("datenschutz.html"));
    return this.knoepfe.indexOf(z);
  }

  /** Wie viele Profile dieses Geraets eine Kopie auf dem Server haben (verbunden, ADR 0052). */
  private serverKopien(): number {
    return dienstDa() ? profile().liste.filter((p) => verbunden(p.id)).length : 0;
  }

  /**
   * EMPFOHLEN: ELTERN-PIN (ADR 0106, 0109). Vor dem Einschalten von "Online", solange keine PIN
   * festgelegt ist: Die Zahl-Aufgabe der Schranke schaffen manche Kinder selbst - und hinter ihr
   * liegt jetzt eine Einwilligung. Ein Zwang ist es nicht: "Ohne PIN weiter" fuehrt zum Schalter.
   */
  private onlinePinSeite(): number {
    const titel = "Empfohlen: Eltern-PIN festlegen";
    const satz = "Dann kommt an „Online“ und die anderen Schalter für Erwachsene nur, wer die PIN kennt. "
      + "Die Zahl-Aufgabe schaffen manche Kinder auch allein.";
    const klein = "Die PIN gilt nur für dieses Gerät und verlässt es nie.";
    const festlegen = (): void => { this.pinVon = "online"; this.pinErst = null; this.pinMeldung = null; this.zeigen("pinneu"); };
    const ohne = (): void => this.zeigen("onlineschalter");
    if (this.hoch) {
      this.tafelHoch();
      let y = this.absatz(48, titel, 34, { fett: true }) + 24;
      this.schloss(640, y + 40, 2.4);
      y = this.absatz(y + 100, satz, 24, { farbe: "#3a3f46" }) + 20;
      this.absatz(y, klein, 21, { farbe: "#3a3f46" });
      this.knopf("ohne-pin", 515, 664, 220, 72, "Ohne PIN weiter", ohne);
      return this.knoepfe.indexOf(this.knopf("pin-festlegen", 765, 664, 220, 72, "PIN festlegen", festlegen));
    }
    this.tafel();
    this.schrift(640, 150, titel, 42, { fett: true });
    this.schloss(260, 330, 2.6);
    this.schrift(700, 300, satz, 28, { farbe: "#3a3f46", breite: 740 }).setName("pin-empfehlung");
    this.schrift(700, 430, klein, 22, { farbe: "#3a3f46", breite: 740 });
    this.knopf("ohne-pin", 500, 586, 300, 84, "Ohne PIN weiter", ohne);
    return this.knoepfe.indexOf(this.knopf("pin-festlegen", 840, 586, 300, 84, "PIN festlegen", festlegen));
  }

  /**
   * ONLINE AUSSCHALTEN (ADR 0109): Nur ausschalten - die Kopie auf dem Server bleibt bis zur
   * Aufraeumfrist - oder ausschalten und die Profile dieses Geraets auf dem Server loeschen, ueber die
   * Warteschlange (spiel/abgleich-ablage.ts), also auch ohne Netz sicher. Vorgewaehlt ist "Zurück".
   */
  private onlineAusSeite(): number {
    const fehler = fehlerberichteGebaut() && einstellungen().fehlerberichte;
    const satz = fehler ? "Danach schickt das Spiel nichts mehr, nur Fehlerberichte mit eigenem Schalter."
      : "Danach schickt das Spiel nichts mehr.";
    const nur = "Die Kopie auf dem Server bleibt. Nach 18 Monaten ohne Spielen löscht der Server sie von selbst.";
    const weg = "Löscht die Profile dieses Geräts auf dem Server, mit Bestenliste und Markt-Leveln. Auf diesem Gerät bleibt alles.";
    const fertig = (): void => {
      if (this.ausVon === "einrichtungeltern") { this.zeigen("einrichtungeltern", { auf: "online-aus" }); return; }
      this.zeigen("onlineschalter", { auf: "zurueck" });
    };
    const nurAus = (): void => { onlineSchalten(false); fertig(); };
    const loeschen = (): void => { onlineAusUndLoeschen(); fertig(); };
    if (this.hoch) {
      this.tafelHoch();
      let y = this.absatz(44, "Online ausschalten", 34, { fett: true }) + 14;
      y = this.absatz(y, satz, 21, { farbe: "#3a3f46" }) + 26;
      this.knopf("nur-aus", 640, y + 34, HK.text, 68, "Nur ausschalten", nurAus);
      y = this.absatz(y + 80, nur, 20, { farbe: "#3a3f46" }) + 30;
      this.knopf("aus-loeschen", 640, y + 34, HK.text, 68, "Ausschalten und online löschen", loeschen);
      this.absatz(y + 80, weg, 20, { farbe: "#3a3f46" });
      return this.knoepfe.indexOf(this.zurueckKnopf(666));
    }
    this.tafel();
    this.schrift(640, 124, "Online ausschalten", 42, { fett: true });
    this.schrift(640, 178, satz, 24, { farbe: "#3a3f46", breite: 900 });
    this.knopf("nur-aus", 400, 270, 420, 76, "Nur ausschalten", nurAus);
    this.schrift(400, 320, nur, 21, { farbe: "#3a3f46", breite: 420, ursprung: [0.5, 0] });
    this.knopf("aus-loeschen", 880, 270, 420, 76, "Ausschalten und online löschen", loeschen);
    this.schrift(880, 320, weg, 21, { farbe: "#3a3f46", breite: 420, ursprung: [0.5, 0] });
    return this.knoepfe.indexOf(this.zurueckKnopf(586));
  }

  /**
   * ONLINE RUHT (ADR 0109): Eingeschaltet, aber ohne Einwilligung in der Fassung dieses Baus - ein
   * Geraet von vor der Einwilligung, oder es geht seitdem mehr an den Server. Einmal je Sitzung beim
   * Start: Das Kind gibt das Geraet weiter, ein Erwachsener sieht nach. "Später": Online ruht weiter.
   */
  private onlineFrageSeite(falsch: boolean): number {
    const weiterTun = (): void => {
      this.onlineVon = "frage";
      this.nachSchranke = { dann: () => this.onlineOeffnen(), zurueck: "onlinefrage", auf: "weiter" };
      this.zeigen("schranke");
    };
    const satz = "„Online“ ruht, bis ein Erwachsener zustimmt. Auf diesem Gerät bleibt alles.";
    if (this.hoch) {
      this.tafelHoch();
      let y = this.absatz(24, "Gib das Gerät kurz deinen Eltern", 34, { fett: true }) + 16;
      this.neu(this.add.rectangle(640, y + 62, 180, 124, 0xdff1fb).setRounded(16).setStrokeStyle(6, SCHWARZ));
      this.profilWolf(this.neu(this.add.image(640, y + 114, WOLF, "jubel-06").setScale(this.wolfMasz * 0.8).setOrigin(this.wolfAnker.x, this.wolfAnker.y)),
        this.eigenerLook());
      y = this.absatz(y + 142, "Sie sollen kurz auf „Online“ schauen.", 27, { fett: true }) + 12;
      y = this.absatz(y, satz, 22, { farbe: "#3a3f46" }) + 12;
      if (falsch) this.falschZeile(640, Math.min(y + 24, 606));
      this.knopf("spaeter", 515, 664, 220, 72, "Später", () => this.zeigen("start"));
      return this.knoepfe.indexOf(this.knopf("weiter", 765, 664, 220, 72, "Weiter", weiterTun));
    }
    this.tafel();
    this.schrift(640, 140, "Gib das Gerät kurz deinen Eltern", 44, { fett: true });
    this.neu(this.add.rectangle(330, 320, 260, 180, 0xdff1fb).setRounded(20).setStrokeStyle(7, SCHWARZ));
    this.profilWolf(this.neu(this.add.image(330, 396, WOLF, "jubel-06").setScale(this.wolfMasz * 1.15).setOrigin(this.wolfAnker.x, this.wolfAnker.y)),
      this.eigenerLook());
    this.schrift(820, 260, "Sie sollen kurz auf „Online“ schauen.", 32, { fett: true, breite: 560 });
    this.schrift(820, 372, satz, 22, { farbe: "#3a3f46", breite: 560 }).setName("eltern-satz");
    if (falsch) this.falschZeile(640, 512);
    this.knopf("spaeter", 500, 586, 260, 84, "Später", () => this.zeigen("start"));
    return this.knoepfe.indexOf(this.knopf("weiter", 820, 586, 320, 84, "Weiter", weiterTun));
  }

  /**
   * "MEHR DAZU": je Funktion, was sie bringt und was dafuer ins Internet geht -
   * die genauen Saetze, die frueher auf dem Schalter standen. Wer die Saetze
   * aendert, prueft sie gegen src/datenschutz.html (und umgekehrt).
   *
   * In Blaettern: Alles auf einer Seite war am Handy quer 8 bis 9 Bildpunkte
   * klein gesetzt (Testrunde 01.01.2027). Jetzt bleibt die Schrift gross
   * (quer 26, hochkant 22 Spielpixel), und was nicht passt, steht auf dem
   * naechsten Blatt. Wie viele Blaetter es werden, ergibt sich aus den Saetzen.
   */
  private onlineMehrSeite(): number {
    const h = this.hoch, teile = this.onlineTeile();
    const X = h ? HK.links + 56 : 250, BREIT = h ? HK.text - 56 : 880, GROESSE = h ? 22 : 26, OBEN = h ? 96 : 178, UNTEN = h ? 596 : 526;
    if (h) this.tafelHoch(); else this.tafel();
    this.schrift(640, h ? 50 : 132, "Mehr zu Online", h ? 36 : 44, { fett: true });
    // Erst messen, dann auf Blaetter verteilen: ein Satz je Funktion, nie ueber zwei Blaetter.
    const texte = teile.map((t) => this.schrift(X, 0, t.genau, GROESSE, { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: BREIT }));
    const blaetter: number[][] = [[]];
    let frei = UNTEN - OBEN;
    texte.forEach((t, i) => {
      const hoehe = Math.max(t.displayHeight, 44) + 14;
      if (blaetter.at(-1)!.length && hoehe > frei) { blaetter.push([]); frei = UNTEN - OBEN; }
      blaetter.at(-1)!.push(i);
      frei -= hoehe;
    });
    this.mehrBlatt = Math.max(0, Math.min(this.mehrBlatt, blaetter.length - 1));
    const jetzt = blaetter[this.mehrBlatt]!;
    let oben = OBEN;
    texte.forEach((t, i) => {
      if (!jetzt.includes(i)) { t.destroy(); return; }
      t.setY(oben).setName(`mehr-${i}`);
      teile[i]!.bild(X - 46, oben + Math.min(t.displayHeight, 56) / 2);
      oben += Math.max(t.displayHeight, 44) + 14;
    });
    const mehrere = blaetter.length > 1, blatt = (d: number) => (): void => {
      this.mehrBlatt += d; this.zeigen("onlinemehr", { auf: d < 0 ? "blatt-zurueck" : "blatt-vor" });
    };
    if (mehrere) this.schrift(h ? HK.rechts : TAFEL.x + TAFEL.breite / 2 - 30, h ? 50 : 132, `${this.mehrBlatt + 1} / ${blaetter.length}`, h ? 20 : 24,
      { farbe: "#5b616a", ursprung: [1, 0.5] }).setName("blatt-stand");
    const y = h ? 660 : 586;
    if (mehrere && this.mehrBlatt > 0) this.knopf("blatt-zurueck", h ? 430 : 360, y, h ? 100 : 240, h ? 72 : 76, h ? "◀" : "◀ Vorige", blatt(-1));
    const z = this.zurueckKnopf(y);
    // Vorgewaehlt ist "Nächste", solange es weitergeht: Enter blaettert, wie man liest.
    if (mehrere && this.mehrBlatt < blaetter.length - 1)
      return this.knoepfe.indexOf(this.knopf("blatt-vor", h ? 850 : 920, y, h ? 100 : 240, h ? 72 : 76, h ? "▶" : "Nächste ▶", blatt(1)));
    return this.knoepfe.indexOf(z);
  }

  /**
   * Was mit "Online" an den Server geht, in diesem Bau (ADR 0066, 0109): je Punkt ein Bild, ein kurzer
   * Satz fuer die Einwilligung und der genaue fuer "Mehr dazu". Die Saetze sind gegen den Code und
   * src/datenschutz.html geprueft; sie werden nur gemeinsam mit dem Verhalten geaendert - und kommt ein
   * Punkt dazu, steigt EINWILLIGUNG_FASSUNG (logik/einwilligung.ts), damit Eltern neu gefragt werden.
   */
  private onlineTeile(): Array<{ bild: (x: number, y: number) => void; kurz: string; genau: string }> {
    const teile: Array<{ bild: (x: number, y: number) => void; kurz: string; genau: string }> = [];
    if (dienstDa()) teile.push({
      bild: (x, y) => this.wolkeZeichnen(this.neu(this.add.graphics()), x, y, 1.3),
      kurz: "Weiterspielen: Profil mit ausgewürfeltem Namen, Fortschritt, Fanshop, Klasse und Jugend fürs Quiz.",
      genau: "Auf einem anderen Gerät weiterspielen. Dafür liegen der ausgewürfelte Spielname, die Farbe, die Geheimbilder, "
        + "die Pokale, die Sachen aus dem Fanshop und fürs Bonus-Quiz die Klasse, die Jugend und welche Fragen schon dran waren "
        + "auch auf dem Server des Spiels. Echte Namen, E-Mail- und IP-Adressen liegen dort nicht.",
    });
    // Eingereicht wird nur ein neuer bester Lauf je Level (spiel/lauf-ablage.ts), nicht jeder geschaffte.
    if (bestenlisteDa()) teile.push({
      bild: (x, y) => this.einpassen(this.neu(this.add.image(x, y, "kulisse", "pokal-gold")), 34, 40),
      kurz: "Bestenliste: gute Läufe, für alle sichtbar mit dem ausgewürfelten Namen.",
      genau: "In die Bestenliste kommen. Für einen neuen besten Lauf schickt das Spiel das Level und welche Tasten wann gedrückt "
        + "waren. Der Server spielt den Lauf nach und trägt nur das Ergebnis ein, mit Spielname, Nummer und dem Wolf, "
        + "wie er angezogen war. Die Bestenliste sieht jeder, der das Spiel spielt.",
    });
    if (treffDa()) teile.push({
      bild: (x, y) => { for (const s of [-1, 1]) this.einpassen(this.neu(this.add.image(x + s * 11, y, WOLF, "idle-00")), 24, 36).setFlipX(s > 0); },
      kurz: "Zu zweit online: Tasten und Spielname, nur während des Spiels. Kein Chat.",
      genau: "Zu zweit online spielen. Mitspielen kann, wer die drei Bilder kennt, die Ihr Kind nennt. Dabei gehen nur die Tasten, "
        + "der Stand im Level, der Spielname, wie der Wolf angezogen ist, und drei feste Zurufe wie „Super!“ hin und her. "
        + "Einen Chat gibt es nicht. Gespeichert wird davon nichts.",
    });
    // Der Markt (ADR 0099): was beim Einreichen, Bewerten, Merken und Melden hingeht. Gleich mit src/datenschutz.html.
    if (marktDa() && levelmakerSichtbar()) teile.push({
      bild: (x, y) => this.neu(herz(this, x, y, 30, true)),
      kurz: "Markt: Selbst gebaute Level sieht jeder. Teilen ist an und lässt sich hier ausschalten.",
      genau: "Levelmaker und Markt. Eigene Level bauen geht nur mit „Online“. "
        + "Für ein eingereichtes Level gehen das Level und die Tasten, mit denen Ihr Kind "
        + "es selbst geschafft hat, an den Server; das Level sehen dann alle im Markt, mit Spielname. Dazu gehen Fußbälle, Favoriten "
        + "und Meldungen hin, mit Spielname und Nummer; wem Ihr Kind Fußbälle gibt oder wen es meldet, sieht niemand sonst. "
        + "Namen und Merkmale der Level kommen aus festen Wortlisten, Freitext gibt es nicht. Teilen ist zuerst an; "
        + "ausschalten lässt es sich auf der Seite „Online“ oder unter „Für Erwachsene“ beim Levelmaker.",
    });
    // Die anonymen Zaehler (ADR 0103): ohne Profil, ohne IP, je Tag und Level.
    if (dienstDa()) teile.push({
      bild: (x, y) => {
        const g = this.neu(this.add.graphics());
        g.fillStyle(0x3a3f46);
        for (const [i, hh] of [12, 22, 16].entries()) g.fillRect(x - 13 + i * 10, y + 12 - hh, 7, hh);
      },
      kurz: "Anonyme Zähler: wo Level zu schwer sind.",
      genau: "Anonyme Zähler. Das Spiel zählt je Tag und Level, wie oft es versucht und geschafft wurde und wo der Wolf "
        + "„Aus!“ war. Ohne Profil, ohne Namen, ohne IP-Adresse. Gezeigt wird eine Zahl erst ab 5 Meldungen.",
    });
    // Die Rueckfragenummer (ADR 0102): je Profil, reist mit dem Abgleich.
    if (dienstDa()) teile.push({
      bild: (x, y) => { this.schrift(x, y, "#", 28, { fett: true, farbe: "#3a3f46" }); },
      kurz: "Eine Rückfragenummer je Profil, für Ihre Fragen an den Betreiber.",
      genau: "Die Rückfragenummer. Jedes Profil bekommt eine Nummer, die auch auf dem Server liegt. Nennen Sie sie bei Fragen "
        + "oder für eine Löschung: Dann findet der Betreiber das Profil ohne Namen. Sie steht unter „Für Erwachsene“ bei „Profile“.",
    });
    // Einsicht und Korrektur durch den Betreiber (ADR 0096): Leitstand, jede Profilansicht steht im Protokoll.
    if (dienstDa()) teile.push({
      bild: (x, y) => {
        const g = this.neu(this.add.graphics());
        g.lineStyle(4, 0x3a3f46).strokeCircle(x - 3, y - 3, 9).lineBetween(x + 4, y + 4, x + 12, y + 12);
      },
      kurz: "Der Betreiber kann Profile ansehen und Einträge in der Bestenliste berichtigen.",
      genau: "Einsicht. Der Betreiber kann ein Profil ansehen und korrigieren, etwa den Namen oder einen Eintrag in der "
        + "Bestenliste, wenn Sie ihn darum bitten oder etwas nicht stimmt. Das Ansehen eines Profils wird protokolliert.",
    });
    // Der Levelmaker braucht "Online" (ADR 0094) - das stand hier nicht, und das Freischalten wirkte kaputt (Testrunde 01.01.2027).
    // Im Laden gibt es mehr als Kleidung: auch Augen, Fellfarbe und Fellmuster (logik/fanshop-katalog.ts).
    teile.push({
      bild: (x, y) => this.einpassen(this.neu(this.add.image(x, y, this.kappenWolf(), "idle-00")), 34, 40),
      kurz: levelmakerSichtbar() ? "Dazu gehen Fanshop und Levelmaker auf." : "Dazu geht der Fanshop auf.",
      genau: "Der Fanshop geht auf. Mit seinen Punkten holt sich Ihr Kind dort Sachen für den Wolf, vom Trikot bis zur Fellfarbe."
        + (levelmakerSichtbar() && !(marktDa()) ? " Auch der Levelmaker geht auf: Eigene Level bauen geht nur mit „Online“." : ""),
    });
    return teile;
  }

  /**
   * Vom Schalter "Online" weiter. "Zurück" fuehrt dorthin, woher er kam. Nach
   * "An" geht es gleich dorthin, wohin das Kind wollte; nur von "Für
   * Erwachsene" aus bleibt die Seite stehen und zeigt, was jetzt gilt.
   */
  private onlineWeiter(angeschaltet: boolean): void {
    if (angeschaltet && wartenderLink()) { this.zeigen("linkfrage"); this.linkEinloesen(); return; }
    switch (this.onlineVon) {
      case "erwachsene": this.zeigen(angeschaltet ? "onlineschalter" : "erwachsene", { auf: angeschaltet ? "zurueck" : "online" }); return;
      case "schonda": this.koppelEingabe = []; this.koppelMeldung = null; this.zeigen("schonda"); return;
      case "linkfrage": this.zeigen("linkfrage", { auf: "ja" }); return;
      case "bestenliste": this.scene.start("bestenliste", {}); return;
      case "fanshop":
        if (angeschaltet) this.erstProfil(() => this.scene.start("fanshop"));
        else this.zeigen("fanshopzu", { auf: "erwachsene" });
        return;
      case "zuzweit":
        if (angeschaltet) this.erstProfil(() => this.zeigen("online"));
        else this.zeigen("onlinezu", { auf: "erwachsene" });
        return;
      case "levelmaker":
        if (angeschaltet) this.erstProfil(() => void levelmakerOeffnen(this));
        else this.zeigen("levelmakeronline", { auf: "erwachsene" });
        return;
      case "markt": this.erstProfil(() => void levelmarktOeffnen(this)); return;
      // Von der Elternseite des Levelmakers (Online fehlte dort): zurueck dorthin, jetzt ohne den Hinweis.
      case "levelmakereltern": this.zeigen("levelmakereltern", { auf: angeschaltet ? "levelmaker-an" : "online-einschalten" }); return;
      // Aus der Ersteinrichtung (ADR 0092): zurueck auf die Elternseite, die Wahl auf dem, was jetzt gilt.
      case "einrichtung": this.zeigen("einrichtungeltern", { auf: onlineAn() ? "online-an" : "online-aus" }); return;
      // Nach der Frage beim Start (ADR 0109): ins Menue.
      case "frage": this.zeigen("start"); return;
    }
  }

  /**
   * DER LEVELMAKER IST NOCH ZU (ADR 0094, Stufe 2): Er geht auf, wenn alle Level der
   * Saison einmal geschafft sind. Ein Bild, ein Satz, wie viele noch fehlen, und
   * der Weg zu einem Erwachsenen, der ihn frueher freischalten kann.
   */
  private levelmakerZuSeite(falsch: boolean): number {
    this.tafel();
    this.schrift(640, 132, "Levelmaker", 44, { fett: true });
    this.levelmakerBild(350, 400);
    this.schloss(470, 300, 3.2);
    const fehlen = levelmakerStand().fehlen;
    this.schrift(820, 300, "Hier baust du eigene Level.\nSchaff dafür erst jedes Level einmal.", 32, { fett: true, breite: 560 });
    this.schrift(820, 420, `${nochText(fehlen)}.`, 30, { farbe: "#3a3f46" }).setName("levelmaker-noch-satz");
    const z = this.zurueckKnopf(586, 500);
    this.knopf("erwachsene", 820, 586, 320, 84, "Für Erwachsene", () => {
      this.nachSchranke = { dann: () => { this.levelmakerVonKachel = true; this.zeigen("levelmakereltern"); }, zurueck: "levelmakerzu", auf: "erwachsene" };
      this.zeigen("schranke");
    });
    if (falsch) this.falschZeile(820, 500);
    return this.knoepfe.indexOf(z);
  }

  /** Frei, aber Online ist aus (ADR 0066): grau, und wer schon Entwuerfe hat, baut daran weiter. */
  private levelmakerOnlineSeite(falsch: boolean): number {
    this.tafel();
    this.schrift(640, 132, "Levelmaker", 44, { fett: true });
    this.levelmakerBild(350, 400);
    this.schrift(820, 300, `Hier baust du eigene Level.\n${ONLINE_FEHLT}`, 32, { fett: true, breite: 560 }).setName("online-fehlt");
    // Was schon da ist, laesst sich ohne Internet weiterbauen: dann drei Knoepfe, sonst zwei in der Mitte.
    const da = entwuerfeDa();
    const z = this.zurueckKnopf(586, da ? 300 : 480);
    this.knopf("erwachsene", da ? 620 : 820, 586, 300, 84, "Für Erwachsene", () => this.zurSchranke("levelmaker", "levelmakeronline", "erwachsene"));
    if (da) this.knopf("entwuerfe", 960, 586, 320, 84, "Meine Level", () => this.erstProfil(() => void levelmakerOeffnen(this)));
    if (falsch) this.falschZeile(820, 470);
    return this.knoepfe.indexOf(z);
  }

  /** Hinter der Schranke: den Levelmaker frueher freischalten, fuer alle Profile auf diesem Geraet. */
  private levelmakerElternSeite(): number {
    if (this.hoch) return this.levelmakerElternHoch();
    this.tafel();
    this.schrift(640, 132, "Levelmaker", 44, { fett: true });
    // Ohne "Online" ruecken die Zeilen etwas hoch: Unten steht dann noch der rote Satz.
    const hoeher = onlineGebaut() && !onlineAn() && marktDa() ? 20 : 0;
    const an = elternFrei(), y = 250 - hoeher;
    this.passend(this.schrift(160, y, "Schon jetzt freischalten", 30, { fett: true, ursprung: [0, 0.5], mitte: false }), 560);
    for (const [i, w] of [true, false].entries())
      this.knopf(`levelmaker-${w ? "an" : "aus"}`, 780 + i * 190, y, 176, 76, an === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
        () => { elternFreigeben(w); this.zeigen("levelmakereltern", { auf: `levelmaker-${w ? "an" : "aus"}` }); }, an === w);
    // Bauen braucht "Online" (ADR 0094). Ist es aus, steht das hier, mit dem Weg dorthin - sonst wirkte
    // das Freischalten kaputt: Die Kachel blieb blass (Testrunde 01.01.2027).
    const onlineFehlt = onlineGebaut() && !onlineAn();
    const onlineZeile = (y: number): void => {
      this.schrift(640, y, "Bauen geht nur mit „Online“, und „Online“ ist aus.", 24, { fett: true, farbe: "#bf0b02", breite: 900 })
        .setName("levelmaker-online");
    };
    const unten = (): void => {
      if (!onlineFehlt) { this.zurueckKnopf(586); return; }
      this.zurueckKnopf(586, 470);
      this.knopf("online-einschalten", 790, 586, 320, 84, "Online einschalten", () => { this.onlineVon = "levelmakereltern"; this.onlineOeffnen(); });
    };
    if (!marktDa()) {
      this.schrift(640, onlineFehlt ? 360 : 400, "Sonst geht der Levelmaker auf, wenn ein Kind jedes Level einmal geschafft hat. "
        + "Eigene Level bleiben auf diesem Gerät.", 24, { farbe: "#3a3f46", breite: 900 });
      if (onlineFehlt) onlineZeile(460);
      unten();
      return an ? 0 : 1;
    }
    // DER MARKT (ADR 0099): Einreichen zuerst an. Aus heisst: bauen und Level aus dem Markt spielen ja, teilen nein.
    this.schrift(640, 318 - hoeher, "Sonst geht er auf, wenn ein Kind jedes Level einmal geschafft hat.", 22, { farbe: "#3a3f46", breite: 900 });
    const teilen = einstellungen().marktTeilen, y2 = 400 - hoeher;
    this.passend(this.schrift(160, y2, "Level im Markt teilen", 30, { fett: true, ursprung: [0, 0.5], mitte: false }), 560);
    for (const [i, w] of [true, false].entries())
      this.knopf(`markt-teilen-${w ? "an" : "aus"}`, 780 + i * 190, y2, 176, 76, teilen === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
        () => { einstellen({ marktTeilen: w }); this.zeigen("levelmakereltern", { auf: `markt-teilen-${w ? "an" : "aus"}` }); }, teilen === w);
    this.schrift(640, onlineFehlt ? 446 : 482, teilen
      ? "Ein Kind kann eigene Level in den Markt stellen, wenn es sie selbst geschafft hat. Name und Merkmale nur aus Wortlisten."
      : "Eigene Level bleiben auf diesem Gerät. Level aus dem Markt spielen geht weiter.", 22, { farbe: "#3a3f46", breite: 900 });
    if (onlineFehlt) onlineZeile(510);
    unten();
    return an ? 0 : 1;
  }

  /** Die Elternseite des Levelmakers hochkant (ADR 0107): dieselben Schalter und Saetze, untereinander in der Spalte. */
  private levelmakerElternHoch(): number {
    this.tafelHoch();
    this.schrift(640, 50, "Levelmaker", 36, { fett: true });
    const an = elternFrei(), onlineFehlt = onlineGebaut() && !onlineAn();
    this.anAusHoch(112, "Schon jetzt freischalten", "levelmaker", an, (w) => elternFreigeben(w));
    let y = this.absatz(148, marktDa() ? "Sonst geht er auf, wenn ein Kind jedes Level einmal geschafft hat."
      : "Sonst geht der Levelmaker auf, wenn ein Kind jedes Level einmal geschafft hat. Eigene Level bleiben auf diesem Gerät.",
    20, { farbe: "#3a3f46" }) + 46;
    if (marktDa()) {
      const teilen = einstellungen().marktTeilen;
      this.anAusHoch(y, "Level im Markt teilen", "markt-teilen", teilen, (w) => einstellen({ marktTeilen: w }));
      y = this.absatz(y + 36, teilen
        ? "Ein Kind kann eigene Level in den Markt stellen, wenn es sie selbst geschafft hat. Name und Merkmale nur aus Wortlisten."
        : "Eigene Level bleiben auf diesem Gerät. Level aus dem Markt spielen geht weiter.", 20, { farbe: "#3a3f46" }) + 24;
    }
    if (onlineFehlt) {
      this.schrift(640, y, "Bauen geht nur mit „Online“, und „Online“ ist aus.", 21, { fett: true, farbe: "#bf0b02", breite: HK.text, ursprung: [0.5, 0] })
        .setName("levelmaker-online");
      this.knopf("online-einschalten", 640, 570, HK.breite - 80, 72, "Online einschalten", () => { this.onlineVon = "levelmakereltern"; this.onlineOeffnen(); });
    }
    this.zurueckKnopf(656);
    return an ? 0 : 1;
  }

  /**
   * Hochkant (ADR 0107): ein Wort links, "An" und "Aus" rechts daneben, in einer Zeile der Spalte.
   * Ein Tipp stellt um und legt dieselbe Seite neu, die Wahl auf dem getippten Knopf.
   */
  private anAusHoch(y: number, wort: string, name: string, gilt: boolean, setzen: (w: boolean) => void): void {
    this.passend(this.schrift(HK.links, y, wort, 24, { fett: true, ursprung: [0, 0.5], mitte: false }), 700 - 55 - HK.links - 12);
    for (const [i, w] of [true, false].entries())
      this.knopf(`${name}-${w ? "an" : "aus"}`, 700 + i * 130, y, 110, 56, gilt === w ? `✓ ${w ? "An" : "Aus"}` : w ? "An" : "Aus",
        () => { setzen(w); this.zeigen(this.seite, { auf: `${name}-${w ? "an" : "aus"}` }); }, gilt === w);
  }

  // --- DIE ELTERN-PIN (ADR 0106) ------------------------------------------------------

  /** Der Satz zur PIN fuer "Für Erwachsene" und die Ersteinrichtung: was gilt, und ob eine vergessene geloescht wurde. */
  private pinSatz(): string {
    const s = pinStand();
    if (s.pin && s.wegAb !== null) return `Vergessen gemeldet. Sie wird am ${zeitpunktText(s.wegAb)} gelöscht.`;
    if (s.pin) return "Festgelegt. Die Schranke fragt die PIN statt der Zahl.";
    if (s.geloeschtAm !== null) return `Am ${zeitpunktText(s.geloeschtAm)} gelöscht, weil sie vergessen war.`;
    return "Sicherer als die Zahl-Aufgabe. Gilt für dieses Gerät.";
  }

  /**
   * "ELTERN-PIN": was sie tut, ob eine gilt, festlegen, aendern, loeschen. Hinter der Schranke -
   * wer hier steht, hat sie (oder die Zahl) schon geloest. Zurueck geht es dorthin, woher es kam.
   */
  private pinSeite(): number {
    const s = pinStand(), da = s.pin !== null;
    const erklaerung = "Mit einer eigenen PIN kommt in diesen Bereich nur, wer sie kennt. Sie gilt für dieses Gerät und ersetzt die Zahl-Aufgabe.";
    const stand = da ? "Eine PIN ist festgelegt." : "Keine PIN festgelegt.";
    const neu = (): void => { this.pinErst = null; this.pinMeldung = null; this.zeigen("pinneu"); };
    const loeschen = (): void => { pinFestlegen(null); this.pinMeldung = "Die PIN ist gelöscht. Es gilt wieder die Zahl-Aufgabe."; this.zeigen("pin", { auf: "pin-neu" }); };
    const meldung = this.pinMeldung;
    // Der Satz unter dem Stand nur, wenn er mehr sagt als "festgelegt": vergessen gemeldet oder geloescht.
    const zusatz = s.wegAb !== null || (!da && s.geloeschtAm !== null) ? this.pinSatz() : "";
    if (this.hoch) {
      this.tafelHoch();
      this.schrift(640, 56, "Eltern-PIN", 38, { fett: true });
      let y = this.absatz(104, erklaerung, 23, { farbe: "#3a3f46" }) + 26;
      y = this.absatz(y, stand, 28, { fett: true }) + 8;
      if (zusatz) y = this.absatz(y, zusatz, 21, { farbe: "#3a3f46" });
      y += 30;
      this.knopf("pin-neu", 640, y + 38, 360, 76, da ? "PIN ändern" : "PIN festlegen", neu);
      if (da) this.knopf("pin-weg", 640, y + 132, 360, 76, "PIN löschen", loeschen);
      if (meldung) this.absatz(y + (da ? 190 : 96), meldung, 21, { fett: true });
      this.zurueckKnopf(652);
      return 0;
    }
    this.tafel();
    this.schrift(640, 132, "Eltern-PIN", 44, { fett: true });
    this.schrift(640, 222, erklaerung, 26, { farbe: "#3a3f46", breite: 860 });
    this.schrift(640, 312, stand, 32, { fett: true });
    if (zusatz) this.schrift(640, 358, zusatz, 22, { farbe: "#3a3f46", breite: 860 });
    this.knopf("pin-neu", da ? 500 : 640, 444, 320, 80, da ? "PIN ändern" : "PIN festlegen", neu);
    if (da) this.knopf("pin-weg", 840, 444, 280, 80, "PIN löschen", loeschen);
    if (meldung) this.schrift(640, 512, meldung, 22, { fett: true }).setName("pin-meldung");
    this.zurueckKnopf(586);
    return 0;
  }

  /** Eine neue PIN: vier Ziffern, zweimal zur Probe. Die Ziffern wie an der Schranke, als Punkte. */
  private pinNeuSeite(): void {
    this.eingabe = "";
    const titel = this.pinErst ? "Noch einmal" : "Neue Eltern-PIN";
    const satz = this.pinErst ? "Zur Probe dieselben vier Ziffern." : "Vier Ziffern, die Ihr Kind nicht kennt.";
    const meldung = this.pinMeldung;
    this.pinMeldung = null;
    if (this.hoch) {
      this.tafelHoch();
      this.rundKnopf("zurueck", HK.links + 30, 62, () => this.zurueck(), (x, y) => this.pfeil(x - 9, y));
      this.schrift(660, 62, titel, 32, { fett: true });
      this.schrift(640, 128, satz, 22, { farbe: "#3a3f46", breite: HK.text });
      if (meldung) this.schrift(640, 184, meldung, 20, { farbe: "#bf0b02", fett: true, breite: HK.text }).setName("pin-meldung");
      this.neu(this.add.rectangle(640, 258, 240, 76, WEISS).setRounded(14).setStrokeStyle(4, GRAU));
      this.eingabeText = this.schrift(640, 258, "", 48, { fett: true });
      this.ziffernFeld(3, 150, 78, 12, 392, () => this.pinOk());
      return;
    }
    this.tafel();
    this.schrift(640, 128, titel, 40, { fett: true });
    this.schrift(640, 184, satz, 24, { farbe: "#3a3f46" });
    if (meldung) this.schrift(640, 240, meldung, 24, { farbe: "#bf0b02", fett: true }).setName("pin-meldung");
    this.neu(this.add.rectangle(640, 330, 280, 88, WEISS).setRounded(14).setStrokeStyle(4, GRAU));
    this.eingabeText = this.schrift(640, 330, "", 56, { fett: true });
    this.ziffernFeld(6, 148, 120, 14, 446, () => this.pinOk());
    this.zurueckKnopf(330, 300);
  }

  /** OK beim Festlegen: erst merken, dann vergleichen. Weniger als vier Ziffern zaehlen nicht. */
  private pinOk(): void {
    if (this.eingabe.length !== PIN_STELLEN) return;
    if (!this.pinErst) { this.pinErst = this.eingabe; this.zeigen("pinneu"); return; }
    const gleich = this.pinErst === this.eingabe;
    this.pinErst = null;
    if (!gleich) { this.pinMeldung = "Das war eine andere PIN. Noch mal von vorn."; this.zeigen("pinneu"); return; }
    pinFestlegen(this.eingabe);
    // Aus der Ersteinrichtung zurueck auf deren Schritt, der jetzt "festgelegt" sagt und weiterfuehrt.
    if (this.pinVon === "einrichtung") { this.zeigen("einrichtungpin", { auf: "weiter" }); return; }
    // Vor dem Einschalten von "Online" empfohlen (ADR 0109): gleich weiter auf die Seite zum Einschalten.
    if (this.pinVon === "online") { this.zeigen("onlineschalter", { auf: "online-an" }); return; }
    this.pinMeldung = "Gespeichert. Ab jetzt fragt die Schranke diese PIN.";
    this.zeigen("pin", { auf: "zurueck" });
  }

  /** Nach "PIN vergessen?" und geloestem Zahlwort: wann die PIN weg ist, und dass sie bis dahin gilt. */
  private pinVergessenSeite(): number {
    const weg = pinStand().wegAb;
    const satz = weg === null ? "Es gilt keine PIN mehr." : `Die PIN wird am ${zeitpunktText(weg)} gelöscht. Bis dahin gilt sie weiter. `
      + "Wer sie vorher richtig eingibt, behält sie.";
    const danach = "Danach fragt die Schranke wieder die Zahl-Aufgabe, und unter „Für Erwachsene“ steht, dass die PIN gelöscht wurde.";
    if (this.hoch) {
      this.tafelHoch();
      this.schrift(640, 56, "PIN vergessen", 38, { fett: true });
      const y = this.absatz(120, satz, 25, { fett: true });
      this.absatz(y + 24, danach, 22, { farbe: "#3a3f46" });
      return this.knoepfe.indexOf(this.knopf("ok", 640, 652, 280, 80, "OK", () => this.zurueck()));
    }
    this.tafel();
    this.schrift(640, 132, "PIN vergessen", 44, { fett: true });
    this.schrift(640, 266, satz, 30, { fett: true, breite: 860 }).setName("vergessen-satz");
    this.schrift(640, 410, danach, 24, { farbe: "#3a3f46", breite: 860 });
    return this.knoepfe.indexOf(this.knopf("ok", 640, 586, 280, 84, "OK", () => this.zurueck()));
  }

  /** Das Bild der Kachel, gross: Boden, Heuballen, Ball und Fahne. */
  private levelmakerBild(x: number, y: number): void {
    const t = (frame: string, dx: number, dy: number, b: number, h: number, ox = 0.5) =>
      this.einpassen(this.neu(this.add.image(x + dx, y + dy, "kulisse", frame)), b, h, ox, 1);
    t("moor-links", -150, 120, 160, 110, 0); t("moor-rechts", 150, 120, 160, 110, 1);
    t("heuballen", -60, 60, 90, 90); t("ball", 30, 56, 48, 48); t("eckfahne-an", 100, 60, 70, 150, 0.2);
  }

  /**
   * Der Fanshop ist zu, solange Online aus ist (ADR 0066). Fuer das Kind ein
   * Bild und ein Satz, und der Weg zu einem Erwachsenen. Vorgewaehlt ist
   * "Zurück": Wer aus Versehen Enter drueckt, landet nicht bei der Elternschranke.
   */
  private fanshopZuSeite(falsch: boolean): number {
    this.tafel();
    this.schrift(640, 132, "Fanshop", 44, { fett: true });
    this.neu(this.add.image(350, 520, this.kappenWolf(), "idle-00").setScale(this.wolfMasz * 2)
      .setOrigin(this.wolfAnker.x, this.wolfAnker.y));
    this.schloss(480, 300, 3.2);
    this.schrift(820, 320, `Hier holst du dir Sachen für deinen Wolf.\n${ONLINE_FEHLT}`, 32, { fett: true, breite: 560 }).setName("online-fehlt");
    const z = this.zurueckKnopf(586, 500);
    this.knopf("erwachsene", 820, 586, 320, 84, "Für Erwachsene", () => this.zurSchranke("fanshop", "fanshopzu", "erwachsene"));
    if (falsch) this.falschZeile(820, 470);
    return this.knoepfe.indexOf(z);
  }

  /** Der Wolf mit der Kappe aus dem Laden, wenn ihr Bild schon da ist. */
  private kappenWolf(): string {
    return this.textures.exists("artikel-kappe") ? lookTextur(this, KAPPEN_LOOK, ["idle-00"], WOLF) : WOLF;
  }

  /**
   * Der Punktestand: goldene Medaille und Zahl, ab (x, y) nach rechts - dasselbe
   * Punkte-Bild wie im Fanshop und am Levelende (spiel/punkte-bild.ts, ADR 0067).
   */
  private punkteStand(x: number, y: number, wert: number): void {
    const bild = punkteBild(this, 0, y, wert, { hoehe: 36 });
    // punkteBild mittelt um x; hier beginnt das Ganze bei x.
    bild.ding.setX(x + bild.ding.getBounds().width / 2).setName("fanshop-punkte");
    this.neu(bild.ding);
  }

  // --- ONLINE ZU ZWEIT (ADR 0058) ------------------------------------------------

  /** Raum oeffnen oder Code eingeben. */
  private onlineSeite(): number {
    this.tafel();
    this.schrift(640, 140, "Online zu zweit", 44, { fett: true });
    this.schrift(640, 206, "Ein Kind öffnet einen Raum und sagt die drei Bilder. Das andere tippt sie ein.", 24,
      { farbe: "#3a3f46", breite: 860 });
    this.knopf("raum-oeffnen", 420, 372, 380, 150, "Raum öffnen", () => {
      this.fernHoeren(fernStarten(this.game, { art: "oeffnen" }));
      this.zeigen("fernraum");
    });
    this.knopf("code-eingeben", 860, 372, 380, 150, "Bilder eintippen", () => {
      this.fernEingabe = []; this.fernMeldung = null; this.zeigen("fernbeitreten");
    });
    this.zurueckKnopf(586);
    return 0;
  }

  /** Oben ueber der Tafel: ob der andere da ist (ADR 0076). Fragt jedes Bild selbst nach. */
  private verbindungZeigen(): void {
    this.neu(new VerbindungsZeichen(this, 640, 46, fernZeichen, { textur: WOLF, tiefe: 11 }).ding);
  }

  /** Auf Aenderungen der Sitzung hoeren: Die Seite baut sich dann neu. */
  private fernHoeren(f = fernSitzung()): void {
    this.fernAbmelden?.();
    this.fernAbmelden = f?.beobachten(() => {
      if (this.seite === "fernraum" || this.seite === "fernbeitreten" || this.seite === "fernwarten")
        this.zeigen(this.seite, { auf: this.knoepfe[this.wahl]?.name });
    }) ?? null;
  }

  /** Ein Raumbild mit seinem Wort darunter. */
  private raumBild(z: Raumzeichen, x: number, y: number, g: number): void {
    this.neu(this.add.rectangle(x, y, g * 1.35, g * 1.3, 0xf3f4f6).setRounded(16).setStrokeStyle(3, GRAU));
    this.zeichenBild(z, x, y, g);
    this.schrift(x, y + g * 0.65 + 26, RAUM_WORT[z], 24, { fett: true });
  }

  private fernRaumSeite(): void {
    const z = fernSitzung()?.zustand;
    this.tafel();
    this.verbindungZeigen();
    this.schrift(640, 132, "Dein Raum", 44, { fett: true });
    if (z?.code) {
      for (const [i, c] of z.code.entries()) this.raumBild(c, 440 + i * 200, 290, 110);
      this.schrift(640, 438, "Sag dem anderen Kind diese drei Bilder.", 26, { farbe: "#3a3f46" });
      this.schrift(640, 492, "Warte auf den zweiten Wolf …", 24, { fett: true, farbe: "#5b616a" });
    } else this.schrift(640, 320, "Verbinde …", 30, { fett: true, farbe: "#5b616a" });
    this.zurueckKnopf(586);
  }

  private fernBeitretenSeite(): void {
    const f = fernSitzung();
    this.tafel();
    this.schrift(640, 132, "Bilder eintippen", 44, { fett: true });
    this.schrift(380, 214, "Tippe die drei Bilder, die das andere Kind sagt.", 22, { farbe: "#3a3f46", breite: 440 });
    this.codeSlots = this.neu(this.add.container(0, 0));
    this.fernSlotsZeichnen();
    const verbindet = !!f && f.zustand.phase !== "ende";
    if (verbindet) { this.schrift(380, 440, "Verbinde …", 24, { fett: true, farbe: "#5b616a" }); this.verbindungZeigen(); }
    else if (this.fernMeldung) this.schrift(380, 450, this.fernMeldung, 24, { fett: true, farbe: "#bf0b02", breite: 440 });
    // Unter jedem Bild sein Wort, wie beim anderen Kind auf "Dein Raum": Es sagt "Eckfahne", nicht "die rote Fahne".
    const spalten = [700, 810, 920, 1030], reihen = [214, 310, 406, 502];
    for (const [i, z] of KOPPELZEICHEN.entries()) {
      const x = spalten[i % 4]!, y = reihen[Math.floor(i / 4)]!;
      this.knopf(`raum-${z}`, x, y, 100, 86, "", () => this.fernTippen(z));
      this.zeichenBild(z, x, y - 9, 52);
      this.passend(this.schrift(x, y + 29, RAUM_WORT[z], 15, { fett: true }), 94);
    }
    this.zurueckKnopf(590, 296);
    this.knopf("raum-weg", 486, 590, 110, 84, "⌫", () => this.fernTippen(null));
  }

  private fernSlotsZeichnen(): void {
    const c = this.codeSlots;
    if (!c) return;
    c.removeAll(true);
    for (let i = 0; i < RAUM_LAENGE; i++) {
      const x = 380 + (i - 1) * 120, y = 324;
      c.add(this.add.rectangle(x, y, 104, 104, 0xf3f4f6).setRounded(14).setStrokeStyle(3, GRAU));
      const z = this.fernEingabe[i];
      if (z) for (const o of this.zeichenBild(z, x, y, 76, false)) c.add(o);
    }
  }

  private fernTippen(z: Raumzeichen | null): void {
    if (fernSitzung() && fernSitzung()!.zustand.phase !== "ende") return;   // es wird schon verbunden
    // Die Meldung zum letzten Versuch geht weg, sobald neu getippt wird.
    if (this.fernMeldung) { this.fernMeldung = null; this.zeigen("fernbeitreten", { auf: this.knoepfe[this.wahl]?.name }); }
    if (!z) { this.fernEingabe.pop(); this.fernSlotsZeichnen(); return; }
    if (this.fernEingabe.length >= RAUM_LAENGE) return;
    this.fernEingabe.push(z);
    this.fernSlotsZeichnen();
    if (this.fernEingabe.length < RAUM_LAENGE) return;
    const code = [...this.fernEingabe];
    this.time.delayedCall(260, () => {
      if (this.seite !== "fernbeitreten") return;
      this.fernHoeren(fernStarten(this.game, { art: "beitreten", code }));
      this.zeigen("fernbeitreten");
    });
  }

  /**
   * DER RAUM ZWISCHEN DEN LEVELN (ADR 0076). Beide Woelfe mit ihren Namen, oben
   * die Verbindungsanzeige. Der Gast wartet hier, bis der Gastgeber ein Level
   * waehlt; der Gastgeber kommt aus der Levelwahl hierher zurueck und geht mit
   * "Level wählen" wieder hin. "Raum verlassen" ist der einzige Weg hinaus.
   */
  private fernWartenSeite(): number {
    const f = fernSitzung(), z = f?.zustand, namen = f?.namen();
    this.tafel();
    this.verbindungZeigen();
    this.schrift(640, 132, "Euer Raum", 44, { fett: true });
    const wer = z?.partner ?? "Der andere Wolf";
    // Beide Woelfe in ihrem Look: der andere aus den Kennungen seines "hallo" (ADR 0086, 0100).
    const looks = f?.looks();
    if (namen) for (const nr of [0, 1] as const) {
      const x = nr === namen.ich ? 470 : 810;
      this.profilWolf(this.neu(this.add.image(x, 360, WOLF, "idle-00").setScale(this.wolfMasz * 1.1).setOrigin(this.wolfAnker.x, this.wolfAnker.y)
        .setFlipX(nr !== namen.ich)), looks?.[nr] ?? {}).setName(`raum-wolf-${nr}`);
      // Die Farbe wie das Schild ueber dem Wolf im Level: Gastgeber rot, Gast schwarz.
      this.neu(this.add.text(x, 392, nr === namen.ich ? `Du · ${namen.namen[nr]}` : namen.namen[nr], {
        fontFamily: SCHRIFT, fontSize: "22px", fontStyle: "bold", color: "#ffffff", backgroundColor: nr === 0 ? "#bf0b02" : "#18181b",
        padding: { x: 10, y: 4 } }).setOrigin(0.5));
    }
    if (f?.sitzung?.gastgeber) {
      this.knopf("levelwahl", 470, 560, 360, 96, "Level wählen", () => fernSitzung()?.zurLevelwahl());
      this.knopf("verlassen", 840, 560, 300, 84, "Raum verlassen", () => fernSitzung()?.verlassen());
      return 0;
    }
    this.schrift(640, 466, `${wer} wählt das Level.`, 26, { farbe: "#3a3f46" });
    this.knopf("verlassen", 640, 568, 320, 84, "Raum verlassen", () => fernSitzung()?.verlassen());
    return 0;
  }

  /** Warum die Sitzung endete. */
  private fernEndeSeite(): void {
    const z = fernSitzung()?.zustand;
    const text = fernEndeText(z ?? null);
    this.tafel();
    // Waren beide schon zusammen, steht oben dieselbe Anzeige wie vorher, jetzt rot.
    if (z?.partner) this.verbindungZeigen();
    this.schrift(640, 140, "Online zu zweit", 44, { fett: true });
    this.schrift(640, 320, text, 30, { fett: true, breite: 820 });
    this.knopf("ok", 640, 560, 240, 84, "OK", () => { fernVergessen(); this.zeigen("online", { auf: "raum-oeffnen" }); });
  }

  // --- PROFILE (ADR 0047) ------------------------------------------------------

  /** Oben links im Startbildschirm: wer gerade spielt. Antippen heisst: jemand anderes. */
  private profilSchild(): void {
    const p = aktiv(), x = 285, y = 74, b = 270, h = 84;
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, WEISS).setRounded(20));
    this.profilBild(p.farbe, x - b / 2 + 42, y, 30, p.id);
    const [oben, unten] = profilZeilen(p);
    this.passend(this.schrift(x - b / 2 + 84, y - 14, oben, 21, { fett: true, ursprung: [0, 0.5] }), b - 96);
    this.passend(this.schrift(x - b / 2 + 84, y + 14, unten, 21, { ursprung: [0, 0.5] }), b - 96);
    this.anmelden("profil", rahmen, this.eckRing(x, y, b, h, 20), () => this.zeigen("profile"));
    this.wolke = this.neu(this.add.graphics());
    this.wolkeZeichnen(this.wolke, x + b / 2 - 12, y - h / 2 + 6, 1.1);
    this.wolkeStellen();
  }

  /** Die Wolke zeigt sich, solange etwas noch nicht beim Dienst ist - leise, ohne Meldung. */
  private wolkeStellen(): void {
    if (!this.wolke?.active) return;
    const z = zustand();
    this.wolke.setVisible(z === "offen" || z === "getrennt");
  }

  /**
   * "Wer spielt?" - je Profil eine Kachel mit Wolf in seiner Farbe und Namen,
   * dazu "Neu", solange Platz ist. `eltern`: dieselben Kacheln hinter der
   * Elternschranke, zum Verwalten statt zum Spielen.
   */
  private profilSeite(eltern: boolean): number {
    this.fuerSpieler2 = false;
    const liste = profile().liste;
    if (eltern && this.hoch) return this.verwaltenHoch();
    this.schrift(W.BILD.breite / 2, 78, eltern ? "Profile verwalten" : "Wer spielt?", 56, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 10);
    const neu = !eltern && liste.length < FARBEN;
    const n = liste.length + (neu ? 1 : 0);
    const jeReihe = n <= 4 ? n : Math.ceil(n / 2), B = 200, H = 200, ABSTAND = 24;
    const platz = (i: number) => {
      const reihe = Math.floor(i / jeReihe), inReihe = Math.min(jeReihe, n - reihe * jeReihe);
      const breit = inReihe * B + (inReihe - 1) * ABSTAND;
      return { x: (W.BILD.breite - breit) / 2 + (i % jeReihe) * (B + ABSTAND) + B / 2,
               y: n <= jeReihe ? 380 : 272 + reihe * (H + ABSTAND) };
    };
    for (const [i, p] of liste.entries()) {
      const { x, y } = platz(i);
      this.profilKachel(p, x, y, B, H, () => {
        this.profilId = p.id;
        if (eltern) this.zeigen("elternprofil");
        else if (p.code) { this.codeEingabe = []; this.zeigen("code"); }
        else { profilWaehlen(p.id); this.zeigen("start", { auf: "profil" }); }
      });
    }
    if (neu) {
      const { x, y } = platz(liste.length);
      const rahmen = this.neu(this.add.rectangle(x, y, B, H, WEISS).setRounded(22));
      const g = this.neu(this.add.graphics()).fillStyle(SCHWARZ);
      g.fillRoundedRect(x - 40, y - 42, 80, 16, 8).fillRoundedRect(x - 8, y - 74, 16, 80, 8);
      this.schrift(x, y + 58, "Neu", 34, { fett: true });
      this.anmelden("profil-neu", rahmen, this.eckRing(x, y, B, H, 22), () => { this.nachProfil = null; this.entwurf = null; this.zeigen("profilneu"); });
    }
    if (eltern || angemeldet()) this.rundKnopf("zurueck", 80, 74, () => this.zurueck(), (x, y) => this.pfeil(x - 9, y));
    // Oben rechts, damit die Kacheln stehen bleiben, wo sie sind (ADR 0052).
    if (!eltern && dienstDa()) this.schonDaKnopf(74, "profile");
    // Ein Hinweis auf Online, von sich aus nur einmal je Sitzung (ADR 0066). Er blockiert nichts.
    if (!eltern && dienstDa() && !eingeschaltet() && liste.length && hinweisEinmal("profile"))
      this.schrift(W.BILD.breite / 2, n <= jeReihe ? 560 : 618, "Mit Online spielst du auch auf einem anderen Gerät weiter. Frag einen Erwachsenen.", 22,
        { fett: true, farbe: "#ffffff" }).setStroke("#18181b", 5).setName("online-hinweis");
    return Math.max(0, liste.findIndex((p) => p.id === aktiv().id));
  }

  /**
   * "Profile verwalten" hochkant (ADR 0107): dieselben Kacheln auf einer Tafel in der Spalte, bis vier zu
   * zweit nebeneinander, ab fuenf (bis acht, `FARBEN`) kleiner zu dritt. Zurueck unten wie auf jeder Elternseite.
   */
  private verwaltenHoch(): number {
    const liste = profile().liste, n = liste.length;
    this.tafelHoch();
    this.schrift(640, 50, "Profile verwalten", 36, { fett: true });
    const spalten = n > 4 ? 3 : 2, B = n > 4 ? 150 : 200, L = n > 4 ? 14 : 24;
    const reihen = Math.ceil(n / spalten), OBEN = 96, UNTEN = 604;
    const y0 = OBEN + (UNTEN - OBEN - (reihen * B + (reihen - 1) * L)) / 2 + B / 2;
    for (const [i, p] of liste.entries()) {
      const reihe = Math.floor(i / spalten), inReihe = Math.min(spalten, n - reihe * spalten);
      const x = 640 - (inReihe * B + (inReihe - 1) * L) / 2 + B / 2 + (i % spalten) * (B + L);
      this.profilKachel(p, x, y0 + reihe * (B + L), B, B, () => { this.profilId = p.id; this.zeigen("elternprofil"); }, n > 4);
    }
    this.zurueckKnopf(656);
    return Math.max(0, liste.findIndex((p) => p.id === aktiv().id));
  }

  /**
   * "Neues Profil": Name gewuerfelt, Farbe gewaehlt. Vorgewaehlt ist "Das bin ich!".
   *
   * `einrichtung`: der erste Schritt der Ersteinrichtung (ADR 0092). Dieselben Bausteine,
   * aber der Wolf winkt, die Frage heisst "Hallo! Wie heißt dein Wolf?", und statt
   * "Zurück" (es gibt nichts davor) steht links klein der Weg fuer Kinder, die schon
   * auf einem anderen Geraet spielen. "Das bin ich!" legt das Profil an: Ab da ist
   * die Einrichtung durch, auch wenn jemand jetzt neu laedt.
   */
  private neuesProfilSeite(einrichtung = false): number {
    this.entwurf ??= { ...namensVorschlag(), farbe: freieFarbe(profile()) };
    const e = this.entwurf, seite: Seite = einrichtung ? "einrichtung" : "profilneu";
    this.tafel();
    if (einrichtung) {
      this.schrift(640, 140, "Hallo! Wie heißt dein Wolf?", 44, { fett: true });
      this.winkeWolf(e.farbe, 330, 300, 100);
      // Fuer Eltern, schon vor dem ersten Wolf: "Über das Spiel" mit Impressum (Testrunde 01.01.2027). Zurueck fuehrt wieder hierher.
      this.rundKnopf("ueber", 1078, 154, () => { this.ueberVonEinrichtung = true; this.zeigen("ueber"); },
        (x, y) => this.schrift(x, y + 2, "i", 52, { fett: true, farbe: "#18181b" }).setFontFamily("Georgia, serif"));
    } else {
      // Auf einem frischen Geraet der einzige Weg zu "Ich spiele schon" (ADR 0052). In der Kopfzeile der
      // Tafel, rechts neben dem Titel: Ueber der Tafel ragte er aus dem Kasten heraus (Testrunde 29.12.2026).
      if (dienstDa() && !this.fuerSpieler2) {
        this.schrift(180, 140, "Dein Name im Spiel", 44, { fett: true, ursprung: [0, 0.5] });
        this.schonDaKnopf(140, "profilneu", TAFEL.x + TAFEL.breite / 2 - 20 - 190);
      } else this.schrift(640, 140, "Dein Name im Spiel", 44, { fett: true });
      this.profilBild(e.farbe, 330, 300, 100);
    }
    const [oben, unten] = zeilen(e);
    this.passend(this.schrift(790, 262, oben, 56, { fett: true }), 560);
    this.passend(this.schrift(790, 336, unten, 56), 560);
    for (let f = 0; f < FARBEN; f++) {
      const x = 640 + (f - (FARBEN - 1) / 2) * 92;
      this.rundKnopf(`farbe-${f}`, x, 470, () => { e.farbe = f; this.zeigen(seite, { auf: `farbe-${f}` }); }, (x, y) => {
        const g = this.neu(this.add.graphics()).fillStyle(PROFILFARBEN[f]!).fillCircle(x, y, 30);
        if (f === e.farbe) g.fillStyle(WEISS).fillCircle(x, y, 10);
      });
    }
    if (!einrichtung) this.zurueckKnopf(586, 330);
    else if (dienstDa()) {
      // Klein und zweizeilig, damit es nicht wie der Hauptweg aussieht. Fuehrt in das vorhandene Zurueckholen.
      const k = this.knopf("schonda", 330, 586, 280, 84, "", () => {
        this.schonDaZurueck = "einrichtung"; this.koppelEingabe = []; this.koppelMeldung = null; this.zeigen("schonda");
      });
      this.passend(this.schrift(k.x, k.y, "Schon auf einem anderen\nGerät gespielt?", 21, { fett: true }), 252);
    }
    const w = this.knopf("wuerfeln", 640, 586, 280, 84, "", () => {
      this.entwurf = { ...namensVorschlag(), farbe: e.farbe };
      this.zeigen(seite, { auf: "wuerfeln" });
    });
    this.wuerfel(w.x - 96, w.y);
    this.schrift(w.x + 22, w.y, "Neu würfeln", 30, { fett: true });
    this.knopf("fertig", 950, 586, 280, 84, "Das bin ich!", () => {
      // Spieler 2 legt sich an (ADR 0083): Spieler 1 bleibt, Geheimbilder spaeter, wenn er selbst Spieler 1 ist.
      if (this.fuerSpieler2) { this.entwurf = null; profilAnlegen(e, true); this.zuZweitLos(); return; }
      if (einrichtung) {
        // Klappt das Anlegen nicht (Speicher gesperrt), spielt das Kind trotzdem: Das Profil gilt dann bis zum Neuladen.
        profilAnlegen(e);
        this.entwurf = null;
        this.zeigen(this.elternWorum().length ? "einrichtunghand" : "einrichtunglos");
        return;
      }
      const geschwister = profile().liste.length > 0;
      const neu = profilAnlegen(e);    // null nur, wenn das Geraet voll ist oder eine neuere Fassung die Liste hat
      this.entwurf = null;
      const dann = this.nachProfil;
      this.nachProfil = null;
      // Gibt es schon ein anderes Profil, kurz die Geheimbilder anbieten (ueberspringbar).
      if (neu && geschwister) { this.nachCode = dann; this.zeigen("geheimfrage"); return; }
      if (dann) dann(); else this.zeigen("start", { auf: "profil" });
    }, true);
    return this.knoepfe.length - 1;
  }

  /**
   * Der Wolf vor seiner Farbe, und er winkt (Animation "winken", ADR 0012): einmal,
   * dann steht er knapp zwei Sekunden, dann wieder - ohne Pause wuerde aus dem Gruss
   * ein Dauerwedeln. Anfang und Ende des Winkens sind das Standbild, darum steht er
   * in der Pause genau so da wie im Profilbild.
   *
   * Das Winken ist ein eigenes Blatt (rund 250 KB), und die Einrichtung ist der erste
   * Bildschirm eines neuen Geraets. Darauf zu warten hiesse, den ersten Start um so
   * viel zu verzoegern - mit langsamem Netz gut eine Sekunde. Darum steht der Wolf
   * zuerst im Standbild aus wolf-titel und faengt an zu winken, sobald das Blatt da
   * ist. Kommt es nicht (kein Netz), bleibt er einfach stehen.
   *
   * Das Blatt gibt es nur im Standard-Look (kunst/atlas-raster.mjs, NUR_BLATT). Ein
   * frisches Profil hat keinen anderen. Traegt das Profil doch einen, bleibt der Wolf
   * stehen, statt im falschen Look zu winken - im Standbild in seinem Look (ADR 0100).
   */
  private winkeWolf(farbe: number, x: number, y: number, r: number, id?: string): void {
    this.neu(this.add.circle(x, y, r, PROFILFARBEN[farbe] ?? ROT).setStrokeStyle(Math.max(2, r / 20), SCHWARZ));
    // Derselbe Kasten wie im Profilbild: Das erste Bild des Winkens IST dort das Standbild.
    const look = this.lookVonProfil(id);
    const platz = this.profilWolf(this.einpassen(this.neu(this.add.image(x, y + r * 0.08, WOLF, "idle-00")), r * 1.5, r * 1.7), look);
    if (!istVorlage(look)) return;
    if (this.textures.exists(WINKEN)) { this.winkeStatt(platz); return; }
    this.winkPlatz = platz;
    if (this.load.isLoading() || this.load.list.size) return;
    winkenLaden(this);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      const p = this.winkPlatz;
      this.winkPlatz = null;
      if (p?.active && this.textures.exists(WINKEN)) this.winkeStatt(p);
    });
    this.load.start();
  }

  /** Das Standbild gegen den winkenden Wolf tauschen: gleiche Stelle, gleiche Groesse, gleiche Ebene. */
  private winkeStatt(platz: Phaser.GameObjects.Image): void {
    const key = `${WINKEN}:winken`;
    if (!this.anims.exists(key)) {
      // Bilder und Bildrate stehen im Blatt selbst (werkzeug/atlas.mjs), Phaser legt sie in customData ab.
      const a = (this.textures.get(WINKEN).customData as { animation?: { bilder: string[]; bildrate: number } }).animation;
      if (!a?.bilder.length) return;
      this.anims.create({ key, frames: a.bilder.map((frame) => ({ key: WINKEN, frame })), frameRate: a.bildrate });
    }
    const wolf = this.add.sprite(platz.x, platz.y, WINKEN, "winken-00").setOrigin(platz.originX, platz.originY);
    wolf.setScale(platz.scaleX * platz.width / wolf.width);
    this.ebene.addAt(wolf, this.ebene.getIndex(platz));
    platz.destroy();
    wolf.play({ key, repeat: -1, repeatDelay: 1800, delay: 300 });
  }

  /**
   * Den Bildcode tippen. Kinder lesen "Geheimbilder". Er ist ein Schutz vor
   * Verwechslung, kein Schloss: Der Satz sagt darum nur, wovor er schuetzt.
   *
   *   - "code": sich anmelden. Falsch? Dann steht da, dass ein Erwachsener die
   *     Bilder ausschalten kann, und der Knopf dorthin gleich daneben: Von
   *     "Wer spielt?" aus gibt es kein Zahnrad, ein vergessener Code sperrte
   *     sonst ein Kind aus seinem Wolf aus.
   *   - "codeneu": einrichten, zweimal zur Probe.
   *   - "codealt": Ein Profil hat schon Bilder, und unter dem Zahnrad will
   *     jemand sie aendern oder ausschalten. Erst die alten Bilder (oder die
   *     Elternschranke): Sonst stellte ein Geschwister, das gerade am Geraet
   *     sass, dem angemeldeten Profil eigene Bilder ein (Testrunde 2).
   */
  private codeSeite(art: "code" | "codeneu" | "codealt", falsch: boolean): void {
    this.tafel();
    const neu = art === "codeneu";
    const p = art === "code" ? profile().liste.find((q) => q.id === this.profilId) ?? aktiv() : aktiv();
    this.codeEingabe = [];
    // Falsch beim Anmelden: zwei Saetze mehr, darum ruecken Bild und Feld nach oben.
    const hilfe = falsch && art !== "codeneu", slotY = hilfe ? 384 : 462;
    this.codeSlotY = slotY;
    this.schrift(640, 140, neu ? (this.codeErst ? "Noch einmal tippen" : "Such dir Geheimbilder aus")
      : art === "codealt" ? "Erst die alten Bilder" : "Deine Geheimbilder", 44, { fett: true });
    if (neu) {
      this.schrift(330, 290, "Merk dir drei Bilder. Dann spielt keiner aus Versehen mit deinem Wolf.", 22,
        { farbe: "#3a3f46", breite: 360 });
    } else if (hilfe) {
      this.profilBild(p.farbe, 330, 230, 52, p.id);
      this.passend(this.schrift(330, 306, `${profilName(p)}`, 24, { fett: true }), 380);
    } else {
      this.profilBild(p.farbe, 330, 262, 74, p.id);
      this.passend(this.schrift(330, 372, `${profilName(p)}`, 26, { fett: true }), 380);
    }
    this.codeSlots = this.neu(this.add.container(0, 0));
    this.slotsZeichnen();
    if (falsch && neu) this.schrift(330, 528, "Das waren andere Bilder. Noch mal von vorn.", 22, { farbe: "#bf0b02", fett: true });
    if (hilfe) {
      this.schrift(330, 452, "Das waren nicht deine Bilder.", 22, { farbe: "#bf0b02", fett: true }).setName("falsch");
      this.schrift(330, 500, "Vergessen? Ein Erwachsener kann sie unter „Für Erwachsene“ ausschalten.", 20,
        { farbe: "#3a3f46", breite: 360 }).setName("vergessen");
    }
    const { spalten, reihen, b, h } = CODE_FELD;
    for (const [i, z] of BILDZEICHEN.entries()) {
      const x = spalten[i % 3]!, y = reihen[Math.floor(i / 3)]!;
      this.knopf(`zeichen-${z}`, x, y, b, h, "", () => this.zeichenTippen(z));
      this.zeichenBild(z, x, y, 72);
    }
    this.knopf("zeichen-weg", spalten[2]!, 574, b, 84, "⌫", () => this.zeichenTippen(null));
    this.zurueckKnopf(590, 330);
    // Der Weg fuer Erwachsene, ab dem ersten falschen Versuch: die Schranke, dann dasselbe wie mit den richtigen Bildern.
    if (hilfe) this.knopf("erwachsene", 780, 574, 250, 84, "Für Erwachsene", () => {
      const id = p.id;
      this.nachSchranke = {
        dann: art === "code" ? () => { this.profilId = id; this.zeigen("elternprofil", { auf: "code-weg" }); } : () => this.codeAltWeiter(),
        zurueck: art, auf: "erwachsene",
        // Falsch getippt: dieselbe Seite mit Knopf, die rote Zeile sagt dann, dass die Zahl nicht stimmte.
        beiFalsch: () => {
          this.zeigen(art, { falsch: true, auf: "erwachsene" });
          (this.ebene.getByName("falsch") as Phaser.GameObjects.Text | null)?.setText("Das war leider nicht richtig.");
        },
      };
      this.zeigen("schranke");
    });
  }

  private slotsZeichnen(): void {
    const c = this.codeSlots;
    if (!c) return;
    c.removeAll(true);
    for (let i = 0; i < CODE_LAENGE; i++) {
      const x = 330 + (i - 1) * 96, y = this.codeSlotY;
      c.add(this.add.rectangle(x, y, 80, 80, 0xf3f4f6).setRounded(14).setStrokeStyle(3, GRAU));
      const z = this.codeEingabe[i];
      if (z) for (const o of this.zeichenBild(z, x, y, 58, false)) c.add(o);
    }
  }

  /** Ein Bildzeichen dazu (null: das letzte weg). Beim dritten wird geprueft. */
  private zeichenTippen(z: Bildzeichen | null): void {
    if (this.codeEingabe.length >= CODE_LAENGE && z) return;
    if (!z) { this.codeEingabe.pop(); this.slotsZeichnen(); return; }
    this.codeEingabe.push(z);
    this.slotsZeichnen();
    if (this.codeEingabe.length < CODE_LAENGE) return;
    const code = [...this.codeEingabe], seite = this.seite;
    // Einen Augenblick stehen lassen: Das Kind soll sein drittes Bild noch sehen.
    this.time.delayedCall(260, () => { if (this.seite === seite) this.codeFertig(code); });
  }

  private codeFertig(code: Bildzeichen[]): void {
    if (this.seite === "codeneu") {
      if (!this.codeErst) { this.codeErst = code; this.zeigen("codeneu"); return; }
      const gleich = this.codeErst.every((z, i) => code[i] === z);
      this.codeErst = null;
      if (!gleich) { this.zeigen("codeneu", { falsch: true }); return; }
      codeSetzen(aktiv().id, code);
      if (this.nachCode) this.nachCodeWeiter();
      else this.zeigen("einstellungen", { auf: "code-an" });
      return;
    }
    if (this.seite === "codealt") {
      if (codeStimmt(aktiv(), code)) this.codeAltWeiter();
      else this.zeigen("codealt", { falsch: true });
      return;
    }
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (p && codeStimmt(p, code) && this.fuerSpieler2) { mitspielerSetzen(p.id); this.zuZweitLos(); }
    else if (p && codeStimmt(p, code)) { profilWaehlen(p.id); this.zeigen("start", { auf: "profil" }); }
    else this.zeigen("code", { falsch: true });
  }

  /** Die alten Bilder stimmen (oder die Schranke war richtig): neue einrichten oder ausschalten. */
  private codeAltWeiter(): void {
    if (this.codeAltDann === "neu") { this.codeErst = null; this.zeigen("codeneu"); return; }
    codeSetzen(aktiv().id, null);
    this.zeigen("einstellungen", { auf: "code-aus" });
  }

  /** Nach "Geheimbilder?" beim neuen Profil: dorthin, wohin das Kind ohnehin wollte. */
  private nachCodeWeiter(): void {
    const dann = this.nachCode;
    this.nachCode = null;
    this.codeErst = null;
    if (dann) dann(); else this.zeigen("start", { auf: "profil" });
  }

  /**
   * NEUES PROFIL NEBEN EINEM ANDEREN: kurz Geheimbilder anbieten. Wer schon
   * Geschwister auf dem Geraet hat, braucht sie; wer allein spielt, wird
   * nicht gefragt. "Später" fuehrt weiter, wohin das Kind wollte.
   */
  private geheimFrageSeite(): number {
    this.tafel();
    this.schrift(640, 140, "Geheimbilder", 44, { fett: true });
    const p = aktiv();
    this.profilBild(p.farbe, 330, 330, 100, p.id);
    this.schloss(410, 410, 2.4);
    this.schrift(820, 320, "Mit Geheimbildern spielt keiner aus Versehen mit deinem Wolf. Willst du welche?", 32,
      { fett: true, breite: 560 });
    this.knopf("spaeter", 586, 586, 260, 84, "Später", () => this.nachCodeWeiter());
    this.knopf("aussuchen", 880, 586, 280, 84, "Aussuchen", () => { this.codeErst = null; this.zeigen("codeneu"); });
    return 1;
  }

  // --- DIE ERSTEINRICHTUNG (ADR 0092) ---------------------------------------------

  /** Was die Eltern in der Einrichtung einstellen koennen, je nachdem, was der Bau kennt. */
  private einrichtungTeile(): { online: boolean; klasse: boolean; fehler: boolean; app: boolean } {
    return { online: onlineGebaut(), klasse: quizAn(), fehler: fehlerberichteGebaut(), app: appMoeglich() };
  }

  /** Worum es auf der Elternseite geht, als Woerter fuer den Satz. Leer: Die Eltern braucht es nicht. */
  private elternWorum(): string[] {
    const t = this.einrichtungTeile();
    return [...(t.online ? ["Online"] : []), ...(t.klasse ? ["die Klasse fürs Bonus-Quiz"] : []),
      ...(t.fehler ? ["Fehlerberichte"] : []), ...(t.app ? ["das Spiel als App"] : []), "eine Eltern-PIN"];
  }

  /**
   * "GIB DAS GERAET KURZ DEINEN ELTERN": oben fuer das Kind, darunter ein Satz fuer
   * die Eltern, worum es geht. "Weiter" fuehrt durch die Elternschranke (dieselbe wie
   * unter dem Zahnrad), "Später" laesst alles bei den Grundeinstellungen - so kommt
   * ein Kind auch ohne Erwachsenen ins Spiel. Das Profil gibt es da schon.
   */
  private einrichtungHandSeite(falsch: boolean): number {
    const worum = this.elternWorum();
    const liste = worum.length > 1 ? `${worum.slice(0, -1).join(", ")} und ${worum.at(-1)!}` : worum[0] ?? "";
    const weiterTun = (): void => {
      this.nachSchranke = { dann: () => this.zeigen("einrichtungeltern"), zurueck: "einrichtunghand", auf: "weiter" };
      this.zeigen("schranke");
    };
    if (this.hoch) {
      // Hochkant (ADR 0107): alles untereinander, die Saetze gross genug fuer Eltern, die das Handy so halten.
      this.tafelHoch();
      let y = this.absatz(24, "Gib das Gerät kurz deinen Eltern", 34, { fett: true }) + 16;
      this.neu(this.add.rectangle(640, y + 62, 180, 124, 0xdff1fb).setRounded(16).setStrokeStyle(6, SCHWARZ));
      this.profilWolf(this.neu(this.add.image(640, y + 114, WOLF, "jubel-06").setScale(this.wolfMasz * 0.8).setOrigin(this.wolfAnker.x, this.wolfAnker.y)),
        this.eigenerLook());
      y = this.absatz(y + 142, "Sie stellen noch etwas für dich ein.", 27, { fett: true }) + 12;
      const satz = this.schrift(640, y, `Es geht um ${liste}. Das dauert etwa eine Minute.`, 22, { farbe: "#3a3f46", breite: HK.text, ursprung: [0.5, 0] })
        .setName("eltern-satz");
      y += satz.displayHeight + 12;
      y = this.absatz(y, "Mit „Später“ bleiben die Grundeinstellungen. Ändern lässt sich alles beim Zahnrad unter „Für Erwachsene“.", 20,
        { farbe: "#3a3f46" });
      if (falsch) this.falschZeile(640, Math.min(y + 24, 606));
      this.knopf("spaeter", 515, 664, 220, 72, "Später", () => this.zeigen("einrichtunglos"));
      return this.knoepfe.indexOf(this.knopf("weiter", 765, 664, 220, 72, "Weiter", weiterTun));
    }
    this.tafel();
    this.schrift(640, 140, "Gib das Gerät kurz deinen Eltern", 44, { fett: true });
    // Ein Tablet mit dem Wolf darin, wie bei "Zu zweit": Das Geraet wandert.
    this.neu(this.add.rectangle(330, 320, 260, 180, 0xdff1fb).setRounded(20).setStrokeStyle(7, SCHWARZ));
    this.profilWolf(this.neu(this.add.image(330, 396, WOLF, "jubel-06").setScale(this.wolfMasz * 1.15).setOrigin(this.wolfAnker.x, this.wolfAnker.y)),
      this.eigenerLook());
    this.schrift(820, 248, "Sie stellen noch etwas für dich ein.", 32, { fett: true, breite: 560 });
    this.schrift(820, 352, `Es geht um ${liste}. Das dauert etwa eine Minute.`, 22, { farbe: "#3a3f46", breite: 560 })
      .setName("eltern-satz");
    this.schrift(640, 466, "Mit „Später“ bleiben die Grundeinstellungen.\nÄndern lässt sich alles beim Zahnrad unter „Für Erwachsene“.",
      20, { farbe: "#3a3f46", breite: 900 });
    if (falsch) this.falschZeile(640, 512);
    this.knopf("spaeter", 500, 586, 260, 84, "Später", () => this.zeigen("einrichtunglos"));
    const weiter = this.knopf("weiter", 820, 586, 320, 84, "Weiter", weiterTun);
    return this.knoepfe.indexOf(weiter);
  }

  /**
   * DIE SEITE FUER DIE ELTERN, nach der Schranke: je Punkt ein Wort, ein Satz und ein
   * Schalter, nur fuer das, was dieser Bau kennt. Nichts davon ist neu gebaut:
   *   Online           "An" fuehrt auf den vorhandenen Schalter "Online" mit seinen
   *                    Erklaerungen und "Mehr dazu" (ADR 0066), "Aus" schaltet gleich aus.
   *   Klasse           die Klassenwahl aus den Einstellungen (ADR 0087).
   *   Fehlerberichte   An oder Aus wie unter "Für Erwachsene" (ADR 0088), zuerst an.
   *   Als App          der Kasten "Als App installieren" (ADR 0079), nur wo das geht.
   * Was gilt, ist rot gefuellt mit Haken, wie auf allen Schaltern des Menues.
   */
  private einrichtungElternSeite(): number {
    const t = this.einrichtungTeile();
    const zeilen: Array<{ name: string; wort: string; satz: string; schalter: (y: number) => void }> = [];
    const h = this.hoch;
    // Quer stehen die Schalter rechts neben Wort und Satz, hochkant rechts neben dem Wort, der Satz darunter (ADR 0107).
    const KNOPF = h ? 56 : 62, AN_X = h ? 700 : 880, AUS_X = h ? 830 : 1045, AN_B = h ? 110 : 150, EIN_X = h ? 790 : 962, EIN_B = h ? 192 : 316;
    const anAus = (name: string, y: number, an: boolean, tunAn: () => void, tunAus: () => void): void => {
      this.knopf(`${name}-an`, AN_X, y, AN_B, KNOPF, an ? "✓ An" : "An", tunAn, an);
      this.knopf(`${name}-aus`, AUS_X, y, AN_B, KNOPF, an ? "Aus" : "✓ Aus", tunAus, !an);
    };
    if (t.online) {
      // Ohne Netz bleibt der Schalter: Eingeschaltet holt das Spiel nach, sobald es wieder Internet hat.
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      zeilen.push({ name: "online", wort: "Online", satz: offline ? "Gerade gibt es kein Internet. Eingeschaltet wirkt es, sobald es wieder da ist."
        : this.onlineUmfang(),
      schalter: (y) => anAus("online", y, onlineAn(),
        () => { this.onlineVon = "einrichtung"; this.onlineOeffnen(); },
        // Aus: Lag schon etwas auf dem Server, erst die Frage, ob es dort geloescht werden soll (ADR 0109).
        () => {
          if (this.serverKopien() > 0) { this.onlineVon = "einrichtung"; this.ausVon = "einrichtungeltern"; this.zeigen("onlineaus"); return; }
          onlineSchalten(false); this.zeigen("einrichtungeltern", { auf: "online-aus" });
        }) });
    }
    if (t.klasse) {
      const q = quizStand(), k = q.klasse;
      zeilen.push({ name: "klasse", wort: "Klasse", satz: k !== null && nurMathe(q) ? "In der Vorschule nur Mathe. Fußball gibt es ab Klasse 1."
        : "Für die Fragen im Bonus-Quiz. Ohne Wahl gilt Klasse 1.",
      schalter: (y) => this.knopf("klasse", EIN_X, y, EIN_B, KNOPF, k === null ? "Wählen" : stufeText(k),
        () => { this.klasseVon = "einrichtung"; this.zeigen("klasse"); }) });
    }
    if (t.fehler) {
      const an = einstellungen().fehlerberichte;
      zeilen.push({ name: "fehler", wort: "Fehlerberichte", satz: "Stürzt das Spiel ab, meldet es das kurz. Ohne Namen und Spielstand.",
        schalter: (y) => anAus("fehler", y, an,
          () => { einstellen({ fehlerberichte: true }); this.zeigen("einrichtungeltern", { auf: "fehler-an" }); },
          () => { einstellen({ fehlerberichte: false }); this.zeigen("einrichtungeltern", { auf: "fehler-aus" }); }) });
    }
    if (t.app) zeilen.push({ name: "app", wort: "Als App", satz: APP_SATZ,
      schalter: (y) => this.knopf("app", EIN_X, y, EIN_B, KNOPF, "Installieren",
        () => appDialog(this, () => { if (this.seite === "einrichtungeltern") this.zeigen("einrichtungeltern", { auf: "app" }); })) });
    // Die Eltern-PIN (ADR 0106, Nachtrag) steht nicht hier, sondern bekommt nach "Fertig" einen eigenen Schritt.
    if (h) {
      // Hochkant: Wort und Schalter in einer Zeile, der Satz darunter ueber die ganze Spalte.
      this.tafelHoch();
      this.schrift(640, 44, "Für Erwachsene", 36, { fett: true });
      const OBEN = 84, UNTEN = 618, LUECKE = 12;
      const teile = zeilen.map((z) => ({ z,
        wort: this.passend(this.schrift(HK.links, 0, z.wort, 26, { fett: true, ursprung: [0, 0.5], mitte: false }), AN_X - AN_B / 2 - HK.links - 12),
        satz: this.schrift(HK.links, 0, z.satz, 21, { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: HK.text }).setName(`satz-${z.name}`) }));
      const zeile = (t: (typeof teile)[number]): number => KNOPF + 4 + t.satz.displayHeight;
      const gesamt = (): number => teile.reduce((s, t) => s + zeile(t) + LUECKE, -LUECKE);
      for (let g = 20; g >= 17 && gesamt() > UNTEN - OBEN; g--) for (const t of teile) t.satz.setFontSize(g);
      let y = OBEN + Math.max(0, (UNTEN - OBEN - gesamt()) / 3);
      for (const t of teile) {
        t.wort.setY(y + KNOPF / 2);
        t.z.schalter(y + KNOPF / 2);
        t.satz.setY(y + KNOPF + 4);
        y += zeile(t) + LUECKE;
      }
      return this.knoepfe.indexOf(this.knopf("fertig", 640, 664, 280, 64, "Fertig", () => this.einrichtungElternFertig()));
    }
    // Untereinander, so hoch wie Wort und Satz: Ein Satz, der umbricht, schiebt die naechste Zeile nach unten.
    // Passt alles in 22 px nicht bis ueber den Satz unten (Linux-Schrift, Bau mit allem), wird sie kleiner.
    // Mehr als vier Zeilen (eine neue kaeme dazu) bekommen die hohe Tafel: fast die ganze Hoehe des Bildes.
    const viel = zeilen.length > 4;
    // Unten endet sie ueber der Tastenzeile (y 690).
    if (viel) this.tafel(TAFEL.breite, 612, 362); else this.tafel();
    this.schrift(640, viel ? 92 : 132, "Für Erwachsene", viel ? 40 : 44, { fett: true });
    const OBEN = viel ? 126 : 180, UNTEN = viel ? 554 : 516, LUECKE = viel ? 10 : 12;
    const teile = zeilen.map((z) => ({ z,
      wort: this.passend(this.schrift(170, 0, z.wort, 28, { fett: true, ursprung: [0, 0], mitte: false }), 600),
      satz: this.schrift(170, 0, z.satz, 22, { farbe: "#3a3f46", ursprung: [0, 0], mitte: false, breite: 600 }).setName(`satz-${z.name}`) }));
    const hoch = (t: (typeof teile)[number]): number => Math.max(KNOPF, t.wort.displayHeight + 2 + t.satz.displayHeight);
    const gesamt = (): number => teile.reduce((s, t) => s + hoch(t) + LUECKE, -LUECKE);
    for (let g = 21; g >= 17 && gesamt() > UNTEN - OBEN; g--) for (const t of teile) t.satz.setFontSize(g);
    // Wenige Zeilen stehen etwas tiefer, damit unter der Ueberschrift nichts klafft.
    let y = OBEN + Math.max(0, (UNTEN - OBEN - gesamt()) / 3);
    for (const t of teile) {
      const zh = hoch(t), mitte = y + zh / 2, text = t.wort.displayHeight + 2 + t.satz.displayHeight;
      t.wort.setY(mitte - text / 2);
      t.satz.setY(mitte - text / 2 + t.wort.displayHeight + 2);
      t.z.schalter(mitte);
      y += zh + LUECKE;
    }
    this.schrift(640, viel ? 574 : 542, "Alles lässt sich später beim Zahnrad unter „Für Erwachsene“ ändern.", 20, { farbe: "#3a3f46", breite: 900 });
    const fertig = this.knopf("fertig", 640, viel ? 624 : 602, 280, viel ? 60 : 72, "Fertig", () => this.einrichtungElternFertig());
    return this.knoepfe.indexOf(fertig);
  }

  /** "Fertig" auf der Elternseite: erst die Frage nach der Eltern-PIN, solange es keine gibt, dann "Alles fertig!". */
  private einrichtungElternFertig(): void {
    this.zeigen(pinGesetzt() ? "einrichtunglos" : "einrichtungpin");
  }

  /**
   * "ELTERN-PIN FESTLEGEN?" (ADR 0106, Nachtrag): ein kurzer eigener Schritt nach der Elternseite,
   * nur solange es keine PIN gibt. "Später" geht ohne PIN weiter, "Festlegen" fuehrt auf die Ziffern
   * und danach hierher zurueck: Dann steht da, dass sie gilt, und "Weiter".
   */
  private einrichtungPinSeite(): number {
    const da = pinGesetzt();
    const titel = da ? "Eltern-PIN festgelegt" : "Eltern-PIN festlegen?";
    const satz = da ? "Ab jetzt fragt die Schranke diese PIN. Ändern lässt sie sich beim Zahnrad unter „Für Erwachsene“."
      : "Dann kommt in den Bereich für Erwachsene nur, wer die PIN kennt. Das ist sicherer als die Zahl-Aufgabe.";
    const klein = da ? "" : "Sie gilt nur für dieses Gerät und verlässt es nie.";
    const festlegen = (): void => { this.pinVon = "einrichtung"; this.pinErst = null; this.pinMeldung = null; this.zeigen("pinneu"); };
    const weiter = (): void => this.zeigen("einrichtunglos");
    if (this.hoch) {
      this.tafelHoch();
      let y = this.absatz(48, titel, 36, { fett: true }) + 36;
      y = this.absatz(y, satz, 25, { farbe: "#3a3f46" }) + 24;
      if (klein) this.absatz(y, klein, 22, { farbe: "#3a3f46" });
      if (da) return this.knoepfe.indexOf(this.knopf("weiter", 640, 652, 300, 80, "Weiter", weiter));
      this.knopf("spaeter", 515, 664, 220, 72, "Später", weiter);
      return this.knoepfe.indexOf(this.knopf("festlegen", 765, 664, 220, 72, "Festlegen", festlegen));
    }
    this.tafel();
    this.schrift(640, 150, titel, 44, { fett: true });
    this.schrift(640, 280, satz, 30, { farbe: "#3a3f46", breite: 860 }).setName("pin-frage");
    if (klein) this.schrift(640, 400, klein, 24, { farbe: "#3a3f46", breite: 860 });
    if (da) return this.knoepfe.indexOf(this.knopf("weiter", 640, 586, 320, 84, "Weiter", weiter));
    this.knopf("spaeter", 500, 586, 260, 84, "Später", weiter);
    return this.knoepfe.indexOf(this.knopf("festlegen", 820, 586, 320, 84, "Festlegen", festlegen));
  }

  /**
   * "LOS GEHT'S": Das Geraet ist wieder beim Kind. Der Wolf winkt noch einmal, darunter
   * sein Name, und der Knopf startet gleich das erste Level - das, was "Los!" im Menue
   * ebenfalls taete. Ins Menue kommt das Kind nach dem Level von selbst (ADR 0092).
   */
  private einrichtungLosSeite(): number {
    const p = aktiv();
    this.tafel();
    this.schrift(640, 140, "Alles fertig!", 44, { fett: true });
    this.winkeWolf(p.farbe, 640, 300, 96, p.id);
    this.passend(this.schrift(640, 448, `${profilName(p)}`, 40, { fett: true }), 800);
    const los = this.knopf("los", 640, 572, 400, 104, "Los geht's!", () => {
      const weiter = weiterKachel(geschafft(), LEVEL_LISTE.map((l) => l.name));
      this.scene.start("probe", { level: weiter.level });
    }, true);
    // Klein daneben ins Menue: Eltern wollen dort "i" und Impressum finden, ohne erst ein Level anzufangen (Testrunde 01.01.2027).
    this.knopf("menue", 1000, 586, 220, 68, "Zum Menü", () => this.zeigen("start"));
    return this.knoepfe.indexOf(los);
  }

  /**
   * DIE KLASSE STELLEN DIE ELTERN EIN (ADR 0087, Nachtrag „Klasse“): Wer unter dem
   * Zahnrad "Klasse" antippt, sieht zuerst diesen Satz und den Weg zur Elternschranke.
   * Vorgewaehlt ist "Zurück", wie beim Fanshop mit Schloss.
   */
  private klasseFrageSeite(falsch: boolean): number {
    const p = aktiv();
    this.tafel();
    this.schrift(640, 132, "Klasse", 44, { fett: true });
    this.profilBild(p.farbe, 330, 320, 96, p.id);
    this.tafelBild(410, 402);
    this.schrift(820, 300, "Die Klasse stellen deine Eltern ein. Frag sie kurz.", 34, { fett: true, breite: 560 });
    const z = this.zurueckKnopf(586, 500);
    this.knopf("erwachsene", 820, 586, 320, 84, "Für Erwachsene", () => {
      this.nachSchranke = { dann: () => { this.klasseVon = "einstellungen"; this.zeigen("klasse"); }, zurueck: "klassefrage", auf: "erwachsene" };
      this.zeigen("schranke");
    });
    if (falsch) this.falschZeile(820, 470);
    return this.knoepfe.indexOf(z);
  }

  /** Hinter der Schranke: ein Profil, und was Erwachsene damit tun koennen. */
  private elternProfilSeite(): void {
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (!p) { this.zeigen("verwalten"); return; }
    // Hochkant (ADR 0107): Wolf, Name und Stand oben mittig, die Knoepfe darunter, Zurueck unten.
    const hoch = this.hoch, mx = hoch ? 640 : 380;
    if (hoch) this.tafelHoch(); else this.tafel();
    this.schrift(640, hoch ? 50 : 140, "Profil", hoch ? 36 : 44, { fett: true });
    this.profilBild(p.farbe, mx, hoch ? 150 : 320, hoch ? 62 : 100, p.id);
    this.passend(this.schrift(mx, hoch ? 240 : 470, `${profilName(p)}`, 30, { fett: true }), hoch ? HK.text : 420);
    this.schrift(mx, hoch ? 276 : 512, p.code ? "mit Geheimbildern" : "ohne Geheimbilder", hoch ? 21 : 22, { farbe: "#5b616a" });
    const z = zustand(p.id);
    if (z !== "aus") this.schrift(mx, hoch ? 306 : 548, z === "gleich" ? "auf dem Server aktuell" : z === "offen" ? "noch nicht auf dem Server"
      : "nicht mehr verbunden, Karte neu einlesen", hoch ? 21 : 22, { farbe: z === "getrennt" ? "#bf0b02" : "#5b616a", ...(hoch ? { breite: HK.text } : {}) });
    // Unter dem Titel (bis y 162): Die Knoepfe sind so breit wie "Karte zum Weiterspielen". Mit Online und
    // Geheimbildern sind es vier, dann etwas enger (bis ueber "Zurück" ab y 544).
    const online = eingeschaltet(), vier = online && !!p.code, h = hoch ? 58 : vier ? 76 : 84;
    const y = hoch ? [368, 436, 504, 572] : !online ? [318, 420] : vier ? [214, 302, 390, 478] : [216, 318, 420];
    const kx = hoch ? 640 : 840;
    let i = 0;
    if (online) this.knopf("karte", kx, y[i++]!, 400, h, "Karte zum Weiterspielen", () => this.karteHolen(p.id));
    // Die Rueckfragenummer (ADR 0103): nur mit Online, sonst kennt sie niemand ausser diesem Geraet.
    if (online) this.knopf("rueckfrage", kx, y[i++]!, 400, h, "Rückfragenummer", () => this.zeigen("rueckfrage"));
    // Wer seinen Bildcode vergessen hat, verliert darum nicht sein Profil.
    if (p.code) this.knopf("code-weg", kx, y[i++]!, 400, h, "Geheimbilder aus", () => { codeSetzen(p.id, null); this.zeigen("elternprofil", { auf: "loeschen" }); });
    this.knopf("loeschen", kx, online || hoch ? y[i]! : 420, 400, h, "Löschen", () => this.zeigen("loeschen"));
    if (hoch) this.zurueckKnopf(656); else this.zurueckKnopf(586, 840);
  }

  /**
   * DIE RUECKFRAGENUMMER (ADR 0103): neun Ziffern in drei Gruppen, zum Vorlesen am Telefon oder
   * zum Abschreiben in eine Nachricht an den Betreiber. Sie entsteht beim ersten Ansehen;
   * "Neue Nummer" ersetzt sie (die alte findet dann nichts mehr).
   */
  private rueckfrageSeite(): number {
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (!p || !eingeschaltet()) { this.zeigen(p ? "elternprofil" : "verwalten"); return 0; }
    const r = rueckfrageHolen(p.id);
    if (this.hoch) return this.rueckfrageHoch(p, r ? rueckfrageText(r.nummer) : "–");
    this.tafel();
    this.schrift(640, 140, "Rückfragenummer", 44, { fett: true });
    this.profilBild(p.farbe, 250, 252, 56, p.id);
    this.passend(this.schrift(320, 252, profilName(p), 30, { fett: true, ursprung: [0, 0.5] }), 620);
    this.neu(this.add.rectangle(640, 350, 620, 104, 0xf3f4f6).setRounded(18).setStrokeStyle(2, GRAU));
    this.schrift(640, 350, r ? rueckfrageText(r.nummer) : "–", 64, { fett: true }).setName("rueckfrage-nummer");
    this.schrift(640, 446, "Für Fragen zu diesem Profil an den Betreiber des Spiels. "
      + "Mit dieser Nummer findet er es, ganz ohne Namen.", 24, { farbe: "#3a3f46", breite: 860 });
    const z = zustand(p.id);
    if (z !== "gleich") this.schrift(640, 500, z === "getrennt" ? "Dieses Profil ist nicht mehr verbunden. Die Nummer gilt erst nach dem Neu-Einlesen der Karte."
      : "Kommt mit dem nächsten Abgleich auf den Server.", 20, { farbe: z === "getrennt" ? "#bf0b02" : "#5b616a", breite: 860 });
    this.knopf("neu", 900, 586, 300, 84, "Neue Nummer", () => { rueckfrageNeu(p.id); this.zeigen("rueckfrage", { auf: "neu" }); });
    // Vorgewaehlt ist "Zurück": Ein Enter aus Versehen ersetzt keine Nummer, die schon jemand kennt.
    return this.knoepfe.indexOf(this.zurueckKnopf(586, 380));
  }

  /** Die Rueckfragenummer hochkant (ADR 0107): untereinander in der Spalte, "Neue Nummer" ueber "Zurück". */
  private rueckfrageHoch(p: Profil, nummer: string): number {
    this.tafelHoch();
    this.schrift(640, 50, "Rückfragenummer", 36, { fett: true });
    this.profilBild(p.farbe, HK.links + 40, 128, 40, p.id);
    this.passend(this.schrift(HK.links + 96, 128, profilName(p), 28, { fett: true, ursprung: [0, 0.5] }), HK.rechts - HK.links - 96);
    this.neu(this.add.rectangle(640, 236, HK.breite - 60, 100, 0xf3f4f6).setRounded(18).setStrokeStyle(2, GRAU));
    this.passend(this.schrift(640, 236, nummer, 60, { fett: true }).setName("rueckfrage-nummer"), HK.breite - 100);
    let y = this.absatz(310, "Für Fragen zu diesem Profil an den Betreiber des Spiels. "
      + "Mit dieser Nummer findet er es, ganz ohne Namen.", 22, { farbe: "#3a3f46" }) + 16;
    const z = zustand(p.id);
    if (z !== "gleich") y = this.absatz(y, z === "getrennt" ? "Dieses Profil ist nicht mehr verbunden. Die Nummer gilt erst nach dem Neu-Einlesen der Karte."
      : "Kommt mit dem nächsten Abgleich auf den Server.", 20, { farbe: z === "getrennt" ? "#bf0b02" : "#5b616a" });
    this.knopf("neu", 640, 566, 360, 72, "Neue Nummer", () => { rueckfrageNeu(p.id); this.zeigen("rueckfrage", { auf: "neu" }); });
    // Wie quer: "Zurück" vorgewaehlt.
    return this.knoepfe.indexOf(this.zurueckKnopf(656));
  }

  /** "Löschen?" - wie jede Frage, die etwas wegnimmt: Nein ist vorgewaehlt. */
  private loeschSeite(): number {
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (!p) { this.zeigen("verwalten"); return 0; }
    // Hochkant (ADR 0107): dieselbe Frage auf einer Tafel so breit wie die Spalte, der Satz umbrochen.
    const y = 360, hoch = this.hoch;
    this.tafel(hoch ? HK.breite : 760, hoch ? 540 : 470, y);
    this.profilBild(p.farbe, 640, y - (hoch ? 170 : 110), 64, p.id);
    this.passend(this.schrift(640, y + (hoch ? -70 : 8), `„${profilName(p)}“ löschen?`, hoch ? 36 : 40, { fett: true }), hoch ? HK.text : 700);
    // "Auch auf dem Server" nur, wo dort eine Kopie liegt - dann auch mit Online aus. Ohne Netz steht der
    // Auftrag in der Warteschlange und geht beim naechsten Start oder mit Internet hinaus (ADR 0109).
    this.schrift(640, y + (hoch ? -36 : 62), dienstDa() && verbunden(p.id)
      ? "Alle Pokale dieses Profils sind dann weg, auch auf dem Server. Ohne Internet holt das Spiel das dort nach."
      : "Alle Pokale dieses Profils sind dann weg.", hoch ? 24 : 24,
    { farbe: "#3a3f46", breite: hoch ? HK.text : 700, ...(hoch ? { ursprung: [0.5, 0] as [number, number] } : {}) }).setName("loeschen-satz");
    this.knopf("ja", 520, y + 160, 200, 96, "Ja", () => {
      beimDienstLoeschen(p.id);        // liest das Geheimnis sofort, bevor es mit dem Profil verschwindet
      void laeufeVergessen(p.id);      // die Laeufe fuer die Bestenliste auf diesem Geraet (beim Dienst: mit dem Profil)
      profilLoeschen(p.id);
      this.profilId = null;
      this.zeigen(gespeichert() ? "verwalten" : "erwachsene", { auf: "profile" });
    });
    this.knopf("nein", 760, y + 160, 200, 96, "Nein", () => this.zeigen("elternprofil", { auf: "loeschen" }));
    return 1;
  }

  /**
   * Eine Kachel fuer ein Profil: Wolf vor seiner Farbe, Name in zwei Zeilen, Schloss bei Bildcode.
   * `klein`: die kleinen Kacheln hochkant (ADR 0107) - Kreis etwas kleiner, Name etwas kleiner, damit die
   * zwei Zeilen nicht ineinander laufen.
   */
  private profilKachel(p: Profil, x: number, y: number, b: number, h: number, tun: () => void, klein = false): Knopf {
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, WEISS).setRounded(22));
    this.profilBild(p.farbe, x, y - h * (klein ? 0.2 : 0.16), h * (klein ? 0.24 : 0.27), p.id);
    const [oben, unten] = profilZeilen(p);
    this.passend(this.schrift(x, y + h * (klein ? 0.18 : 0.24), oben, klein ? 20 : 23, { fett: true }), b - 18);
    this.passend(this.schrift(x, y + h * (klein ? 0.36 : 0.38), unten, klein ? 20 : 23), b - 18);
    if (p.code) this.schloss(x + b / 2 - 28, y - h / 2 + 28);
    return this.anmelden(`profil-${p.id}`, rahmen, this.eckRing(x, y, b, h, 22), tun);
  }

  /**
   * Der Wolf vor einem Kreis in der Farbe des Profils, im Look dieses Profils (ADR 0100).
   * Ohne `id` (ein Profil, das es noch nicht gibt) der ausgelieferte Wolf.
   */
  private profilBild(farbe: number, x: number, y: number, r: number, id?: string): void {
    this.neu(this.add.circle(x, y, r, PROFILFARBEN[farbe] ?? ROT).setStrokeStyle(Math.max(2, r / 20), SCHWARZ));
    this.profilWolf(this.einpassen(this.neu(this.add.image(x, y + r * 0.08, WOLF, "idle-00")), r * 1.5, r * 1.7), this.lookVonProfil(id))
      .setName(id ? `profil-wolf-${id}` : "profil-wolf");
  }

  /** Was der Wolf dieses Profils traegt; ohne Profil der ausgelieferte (ADR 0100). */
  private lookVonProfil(id: string | null | undefined): Look {
    return id && profile().liste.some((p) => p.id === id) ? lookVon(id) : {};
  }

  /** Der Look des Profils, das gerade spielt - auf einem Geraet ohne Profil der ausgelieferte. */
  private eigenerLook(): Look { return gespeichert() ? meinLook() : {}; }

  /** Ein Wolfsbild aus wolf-titel, das fuer ein Profil steht: im Look, sobald er da ist (spiel/profil-wolf.ts). */
  private profilWolf<T extends Phaser.GameObjects.Image>(bild: T, look: Look): T { return this.woelfe.bild(bild, look); }

  /**
   * Zu breite Schrift wird kleiner statt umzubrechen: Ein Name bleibt eine Zeile.
   * Auch das breiteste Zahlwort der Elternschranke ("siebentausendsiebenhundert-
   * siebenundzwanzig") bleibt eine Zeile: Zwischen Frage und Eingabefeld ist
   * gut 80 px Platz. Zwei Zeilen haetten dort knapp 30 px, eine Zeile auf die
   * Breite verkleinert hat mit der Windows-Schrift 42 px - auch am Handy
   * hochkant die groesste Schrift unter der Ueberschrift (gemessen 29.12.2026).
   *
   * Skaliert wird auf einen Hundertstel Bildpunkt unter `breite`: Genau
   * `breite / width` ergibt mal `width` gerechnet fuer jede zehnte Breite
   * 940.0000000000001 statt 940 - zu sehen ist das nicht, aber eine Pruefung
   * mit `<= breite` wird davon zufaellig rot (CI 29.12.2026).
   */
  private passend(t: Phaser.GameObjects.Text, breite: number): Phaser.GameObjects.Text {
    if (t.width > breite) t.setScale((breite - 0.01) / t.width);
    return t;
  }

  // --- WEITERSPIELEN AUF ANDEREN GERAETEN (ADR 0052) -----------------------------

  /** Den Kurzcode beim Dienst holen und die Karte zeigen. Laeuft er ab, gibt es einen neuen. */
  private karteHolen(id: string): void {
    this.profilId = id;
    this.karte = "laden";
    this.zeigen("karte", { auf: "zurueck" });
    void kopplungHolen(id).then((k) => {
      if (this.seite !== "karte" && this.seite !== "erneuern") return;
      if (this.profilId !== id) return;
      this.karte = k;
      if (this.seite === "karte") this.zeigen("karte", { auf: this.knoepfe[this.wahl]?.name });
      if (typeof k === "object")
        this.time.delayedCall(Math.max(1000, k.bis - Date.now()), () => {
          if (this.seite === "karte" && this.karte === k) this.karteHolen(id);
        });
    });
  }

  /**
   * DIE SPIELERKARTE: links Wolf, Name und die acht Bildzeichen (zum Abtippen,
   * 10 Minuten gueltig), rechts der QR-Code (ein Link, gilt bis zum Erneuern).
   * Links-oben bis rechts-unten ist genau, was gedruckt wird.
   */
  private karteSeite(): void {
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (!p) { this.zeigen("verwalten"); return; }
    if (this.hoch) { this.karteHoch(p); return; }
    this.tafel();
    this.schrift(640, 140, "Karte zum Weiterspielen", 44, { fett: true });
    this.profilBild(p.farbe, 250, 268, 76, p.id);
    const [oben, unten] = profilZeilen(p);
    this.passend(this.schrift(350, 248, oben, 40, { fett: true, ursprung: [0, 0.5] }), 330);
    this.passend(this.schrift(350, 294, unten, 40, { ursprung: [0, 0.5] }), 330);
    const k = this.karte;
    if (typeof k === "object" && k) {
      for (const [i, z] of k.code.entries()) {
        const x = 214 + (i % 4) * 92 + (i % 4 >= 2 ? 24 : 0), y = 386 + Math.floor(i / 4) * 84;
        this.neu(this.add.rectangle(x, y, 80, 76, 0xf3f4f6).setRounded(12).setStrokeStyle(2, GRAU));
        this.zeichenBild(z, x, y, 60);
      }
      this.schrift(380, 518, `Die Bilder gelten bis ${uhrzeit(k.bis)} Uhr.`, 20, { farbe: "#5b616a" });
      const qr = qrCode(k.link);
      if (qr) {
        const n = qr.groesse + 8, m = Math.floor(300 / n), x0 = 930 - (n * m) / 2, y0 = 330 - (n * m) / 2;
        const g = this.neu(this.add.graphics());
        g.fillStyle(WEISS).fillRect(x0, y0, n * m, n * m).fillStyle(0x000000);
        for (let y = 0; y < qr.groesse; y++) for (let x = 0; x < qr.groesse; x++)
          if (qr.module[y]![x]) g.fillRect(x0 + (x + 4) * m, y0 + (y + 4) * m, m, m);
        this.schrift(930, y0 + n * m + 18, "Mit der Kamera scannen", 18, { farbe: "#5b616a" });
      }
      this.knopf("drucken", 640, 586, 240, 84, "Drucken", () => this.karteDruckenTun(p.name, p.zahl, k));
      this.knopf("erneuern", 940, 586, 300, 84, "Neue Karte", () => this.zeigen("erneuern"));
    } else {
      const text = k === "getrennt" ? "Auf einem anderen Gerät gibt es eine neue Karte, oder das Profil wurde dort gelöscht. "
        + "Dieses Gerät ist darum nicht mehr verbunden."
        : k === "fehler" ? "Der Server des Spiels antwortet gerade nicht. Bitte später noch einmal versuchen."
        : "Einen Augenblick …";
      this.schrift(640, 440, text, 24, { farbe: k === "laden" ? "#3a3f46" : "#bf0b02", breite: 800 });
    }
    this.zurueckKnopf(586, 330);
  }

  /**
   * Die Karte hochkant (ADR 0107): oben Wolf und Name, darunter die acht Bilder, dann der QR-Code, "Drucken"
   * und "Neue Karte" nebeneinander und Zurueck unten wie auf jeder Elternseite. Was "Drucken" mitnimmt,
   * steht in karteDruckenTun.
   */
  private karteHoch(p: Profil): void {
    this.tafelHoch();
    this.passend(this.schrift(640, 46, "Karte zum Weiterspielen", 32, { fett: true }), HK.text);
    this.profilBild(p.farbe, HK.links + 44, 118, 38, p.id);
    const [oben, unten] = profilZeilen(p);
    // 40 Punkte Abstand: Linux und Android setzen die Zeilen hoeher als Windows.
    this.passend(this.schrift(HK.links + 100, 98, oben, 28, { fett: true, ursprung: [0, 0.5] }), HK.rechts - HK.links - 100);
    this.passend(this.schrift(HK.links + 100, 138, unten, 28, { ursprung: [0, 0.5] }), HK.rechts - HK.links - 100);
    const k = this.karte;
    if (typeof k === "object" && k) {
      for (const [i, z] of k.code.entries()) {
        const x = 640 - 144 + (i % 4) * 92 + (i % 4 >= 2 ? 24 : 0), y = 206 + Math.floor(i / 4) * 74;
        this.neu(this.add.rectangle(x, y, 80, 66, 0xf3f4f6).setRounded(12).setStrokeStyle(2, GRAU));
        this.zeichenBild(z, x, y, 52);
      }
      this.schrift(640, 332, `Die Bilder gelten bis ${uhrzeit(k.bis)} Uhr.`, 20, { farbe: "#5b616a" });
      const qr = qrCode(k.link);
      if (qr) {
        const n = qr.groesse + 8, m = Math.floor(168 / n), x0 = 640 - (n * m) / 2, y0 = 434 - (n * m) / 2;
        const g = this.neu(this.add.graphics());
        g.fillStyle(WEISS).fillRect(x0, y0, n * m, n * m).fillStyle(0x000000);
        for (let y = 0; y < qr.groesse; y++) for (let x = 0; x < qr.groesse; x++)
          if (qr.module[y]![x]) g.fillRect(x0 + (x + 4) * m, y0 + (y + 4) * m, m, m);
        this.schrift(640, y0 + n * m + 12, "Mit der Kamera scannen", 18, { farbe: "#5b616a" });
      }
      this.knopf("drucken", 515, 570, 230, 52, "Drucken", () => this.karteDruckenTun(p.name, p.zahl, k));
      this.knopf("erneuern", 765, 570, 230, 52, "Neue Karte", () => this.zeigen("erneuern"));
    } else {
      const text = k === "getrennt" ? "Auf einem anderen Gerät gibt es eine neue Karte, oder das Profil wurde dort gelöscht. "
        + "Dieses Gerät ist darum nicht mehr verbunden."
        : k === "fehler" ? "Der Server des Spiels antwortet gerade nicht. Bitte später noch einmal versuchen."
        : "Einen Augenblick …";
      this.absatz(230, text, 22, { farbe: k === "laden" ? "#3a3f46" : "#bf0b02" });
    }
    this.zurueckKnopf(656);
  }

  /** Druckansicht: das Fenster sofort (sonst blockt der Browser), den Inhalt nach dem naechsten Bild. */
  private karteDruckenTun(name: string, zahl: number, k: Exclude<KopplungErgebnis, string>): void {
    const fenster = window.open("", "_blank");
    const qr = qrCode(k.link);
    if (!fenster || !qr) return;
    // Wolf, Name, Bildzeichen und "gilt bis" - ohne den Rand der Tafel und ohne den QR-Code (der kommt als SVG).
    // Hochkant steht dasselbe in der Spalte (karteHoch).
    const a = this.hoch ? { x: 384, y: 70, b: 520, h: 276 } : { x: 152, y: 186, b: 540, h: 342 };
    const cam = this.cameras.main, links = a.x - cam.scrollX, oben = a.y - cam.scrollY;
    this.game.renderer.snapshotArea(Math.round(links), Math.round(oben), a.b, a.h, (bild) => {
      if (!(bild instanceof HTMLImageElement)) { fenster.close(); return; }
      karteDrucken(fenster, { name: `${name} ${zahl}`, bild: bild.src, qrSvg: qrSvg(qr), bis: uhrzeit(k.bis) });
    });
  }

  /** "Karte erneuern?" - nimmt den anderen Geraeten die Verbindung, darum Nein vorgewaehlt. */
  private erneuernSeite(): number {
    const p = profile().liste.find((q) => q.id === this.profilId);
    if (!p) { this.zeigen("verwalten"); return 0; }
    // Hochkant (ADR 0107): die Tafel so breit wie die Spalte, der Satz darunter in mehr Zeilen.
    const y = 360, hoch = this.hoch;
    this.tafel(hoch ? HK.breite : 860, hoch ? 540 : 470, y);
    this.passend(this.schrift(640, y - (hoch ? 196 : 150), "Neue Karte erstellen?", hoch ? 36 : 40, { fett: true }), hoch ? HK.text : 740);
    this.schrift(640, y - (hoch ? 150 : 40), "Die alte Karte gilt dann nicht mehr. Andere Geräte mit diesem Profil behalten ihren Spielstand. "
      + "Sie tauschen ihn aber erst wieder aus, wenn sie die neue Karte einlesen.", hoch ? 23 : 24,
    { farbe: "#3a3f46", breite: hoch ? HK.text : 740, ...(hoch ? { ursprung: [0.5, 0] as [number, number] } : {}) });
    this.knopf("ja", 520, y + 160, 200, 96, "Ja", () => {
      const id = p.id;
      this.karte = "laden";
      this.zeigen("karte", { auf: "zurueck" });
      void karteErneuern(id).then((ok) => {
        if (ok) this.karteHolen(id);
        else if (this.seite === "karte") { this.karte = "fehler"; this.zeigen("karte", { auf: "zurueck" }); }
      });
    });
    this.knopf("nein", 760, y + 160, 200, 96, "Nein", () => this.zeigen("karte", { auf: "erneuern" }));
    return 1;
  }

  /**
   * "Ich hab schon einen Wolf": die acht Bilder vom anderen Geraet tippen, oder - wo
   * der Browser QR-Codes kennt - die Karte vor die Kamera halten. Ist Online
   * hier noch aus, fuehrt der Weg ueber die Elternschranke (ADR 0066).
   */
  private schonDaKnopf(y: number, von: Seite, x = 1040): void {
    this.knopf("schonda", x, y, 380, 72, "Ich hab schon einen Wolf", () => {
      this.schonDaZurueck = von; this.koppelEingabe = []; this.koppelMeldung = null; this.zeigen("schonda");
    });
  }

  private schonDaSeite(falsch = false): void {
    this.tafel();
    this.schrift(640, 140, "Wolf von einem anderen Gerät", 44, { fett: true });
    if (!eingeschaltet()) {
      this.schloss(640, 250, 2.4);
      this.schrift(640, 360, "Das muss hier erst ein Erwachsener einschalten.", 30,
        { farbe: "#3a3f46", breite: 760 });
      if (falsch) this.falschZeile(640, 450);
      this.zurueckKnopf(560, 500);
      this.knopf("erwachsene", 820, 560, 320, 84, "Für Erwachsene", () => this.zurSchranke("schonda", "schonda", "erwachsene"));
      return;
    }
    this.schrift(380, 214, "Tippe die acht Bilder von der Karte oder vom anderen Gerät.", 22, { farbe: "#3a3f46", breite: 440 });
    this.codeSlots = this.neu(this.add.container(0, 0));
    this.koppelSlotsZeichnen();
    if (this.koppelMeldung) this.schrift(380, 500, this.koppelMeldung, 21, { farbe: "#bf0b02", fett: true, breite: 460 });
    const spalten = [700, 810, 920, 1030], reihen = [214, 310, 406, 502];
    for (const [i, z] of KOPPELZEICHEN.entries()) {
      const x = spalten[i % 4]!, y = reihen[Math.floor(i / 4)]!;
      this.knopf(`zeichen-${z}`, x, y, 100, 86, "", () => this.koppelTippen(z));
      this.zeichenBild(z, x, y, 64);
    }
    this.zurueckKnopf(590, 296);
    this.knopf("zeichen-weg", 486, 590, 110, 84, "⌫", () => this.koppelTippen(null));
    if (kameraDa()) this.rundKnopf("kamera", 600, 590, () => this.kameraTun(), (x, y) => this.kameraZeichen(x, y));
  }

  private koppelSlotsZeichnen(): void {
    const c = this.codeSlots;
    if (!c) return;
    c.removeAll(true);
    // Vier Paare: so tippt und liest es sich leichter ab.
    for (let i = 0; i < KOPPEL_LAENGE; i++) {
      const x = 380 + ((i % 4) - 1.5) * 92 + ((i % 4) >= 2 ? 12 : -12), y = 316 + Math.floor(i / 4) * 92;
      c.add(this.add.rectangle(x, y, 80, 80, 0xf3f4f6).setRounded(14).setStrokeStyle(3, GRAU));
      const z = this.koppelEingabe[i];
      if (z) for (const o of this.zeichenBild(z, x, y, 60, false)) c.add(o);
    }
  }

  private koppelTippen(z: Koppelzeichen | null): void {
    if (!z) { this.koppelEingabe.pop(); this.koppelSlotsZeichnen(); return; }
    if (this.koppelEingabe.length >= KOPPEL_LAENGE) return;
    this.koppelEingabe.push(z);
    this.koppelSlotsZeichnen();
    if (this.koppelEingabe.length < KOPPEL_LAENGE) return;
    const code = [...this.koppelEingabe];
    this.time.delayedCall(260, () => {
      if (this.seite !== "schonda") return;
      void codeEinloesen(code).then((e) => this.eingeloest(e, "schonda"));
    });
  }

  private kameraTun(): void {
    void kameraScannen((t) => linkLesen(t) !== null).then((text) => {
      if (text && this.seite === "schonda") void karteEinloesen(text).then((e) => this.eingeloest(e, "schonda"));
    });
  }

  /** Was beim Einloesen herauskam: weiter ins Menue, oder eine Zeile, warum nicht. */
  private eingeloest(e: EinloesErgebnis, seite: "schonda" | "linkfrage"): void {
    if (this.seite !== seite) return;
    if (e === "ok") {
      linkVergessen(); this.koppelEingabe = []; this.koppelMeldung = null; this.nachProfil = null;
      this.zeigen("start", { auf: "profil" });
      return;
    }
    this.koppelMeldung = e === "unbekannt" ? "Diese Bilder kennt das Spiel nicht. Vielleicht ist die Zeit abgelaufen?"
      : e === "zuviel" ? "Zu viele Versuche. Warte ein paar Minuten."
      : e === "voll" ? "Auf diesem Gerät ist kein Platz mehr für noch einen Wolf."
      : "Gerade gibt es keine Verbindung. Versuch es später noch mal.";
    this.koppelEingabe = [];
    this.zeigen(seite);
  }

  /** Jemand hat die Spielerkarte mit der Handykamera gescannt und ist so hier gelandet. */
  private linkFrageSeite(): void {
    const y = 360;
    this.tafel(860, 470, y);
    this.schrift(640, y - 150, "Karte erkannt", 40, { fett: true });
    this.schrift(640, y - 60, "Mit diesem Wolf hier weiterspielen?", 26, { farbe: "#3a3f46", breite: 740 });
    if (this.koppelMeldung) this.schrift(640, y + 30, this.koppelMeldung, 22, { farbe: "#bf0b02", fett: true, breite: 740 });
    this.knopf("ja", 520, y + 160, 200, 96, "Ja", () => {
      if (eingeschaltet()) { this.linkEinloesen(); return; }
      this.zurSchranke("linkfrage", "linkfrage", "ja");
    });
    this.knopf("nein", 760, y + 160, 200, 96, "Nein", () => { linkVergessen(); this.koppelMeldung = null; this.zeigen("start"); });
  }

  private linkEinloesen(): void {
    const link = wartenderLink();
    if (!link) return;
    this.koppelMeldung = "Einen Augenblick …";
    this.zeigen("linkfrage", { auf: "ja" });
    void karteEinloesen(link).then((e) => this.eingeloest(e, "linkfrage"));
  }

  /** Eine kleine Wolke - fuer "noch nicht abgeglichen" und fuer den Schalter. */
  private wolkeZeichnen(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number): void {
    const kreise = [[-9, 3, 8], [0, -3, 10], [10, 2, 8], [0, 5, 7]] as const;
    g.fillStyle(SCHWARZ);
    for (const [a, b, r] of kreise) g.fillCircle(x + a * s, y + b * s, r * s + 2.5);
    g.fillStyle(0xdfe9f5);
    for (const [a, b, r] of kreise) g.fillCircle(x + a * s, y + b * s, r * s);
  }

  /** Eine Kamera: fuer "Karte mit der Kamera lesen". */
  private kameraZeichen(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 24, y - 14, 48, 32, 6).fillRect(x - 10, y - 20, 20, 8)
      .fillStyle(WEISS).fillCircle(x, y + 2, 10).fillStyle(SCHWARZ).fillCircle(x, y + 2, 5);
  }

  // --- BEDIENUNG ---------------------------------------------------------------

  private taste(ev: KeyboardEvent): void {
    const k = ev.key, c = ev.code;
    const richtung: Richtung | null =
      k === "ArrowLeft" || c === "KeyA" ? "links" : k === "ArrowRight" || c === "KeyD" ? "rechts"
      : k === "ArrowUp" || c === "KeyW" ? "hoch" : k === "ArrowDown" || c === "KeyS" ? "runter" : null;
    if (richtung) { this.fokus(naechster(this.knoepfe, this.wahl, richtung)); return; }
    if (k === "Escape") { this.zurueck(); return; }
    if (this.seite === "code" || this.seite === "codeneu" || this.seite === "codealt") {
      if (/^[1-9]$/.test(k)) { this.zeichenTippen(BILDZEICHEN[Number(k) - 1]!); return; }
      if (k === "Backspace") { this.zeichenTippen(null); return; }
    }
    if (this.seite === "spieler2" && c === "KeyL" && !ev.repeat) { this.knoepfe[this.wahl]?.tun(); return; }
    if (this.seite === "schonda" && k === "Backspace") { this.koppelTippen(null); return; }
    if (this.seite === "fernbeitreten" && k === "Backspace") { this.fernTippen(null); return; }
    if (this.seite === "schranke" || this.seite === "pinneu") {
      if (/^[0-9]$/.test(k)) { this.tippe(Number(k)); return; }
      if (k === "Backspace") { this.tippe(-1); return; }
      // Enter prueft immer, egal welche Taste gerade gewaehlt ist: Wer die Zahl tippt, will sie abschicken.
      if (k === "Enter" && !ev.repeat) { if (this.seite === "pinneu") this.pinOk(); else this.pruefen(); return; }
    }
    if ((k === "Enter" || k === " ") && !ev.repeat) this.knoepfe[this.wahl]?.tun();
  }

  private zurueck(): void {
    // Vom Probieren zu zweit zurueck in den Levelmaker, an dieselbe Stelle.
    if (this.seite === "spieler2" && this.levelmakerProbe) {
      const zurueck = this.levelmakerProbe.probieren.zurueck;
      this.levelmakerProbe = null; this.fuerSpieler2 = false;
      void levelmakerOeffnen(this, { zurueck });
      return;
    }
    // Vom Markt-Level zu zweit zurueck in den Markt, an dasselbe Level.
    if (this.seite === "spieler2" && this.marktProbe) {
      const level = this.marktProbe.markt.id;
      this.marktProbe = null; this.fuerSpieler2 = false;
      void levelmarktOeffnen(this, { level });
      return;
    }
    if (this.seite === "levelmakereltern" && this.levelmakerVonKachel) { this.zeigen("start", { auf: "levelmaker" }); return; }
    // Die Eltern-PIN (ADR 0106): zurueck dorthin, woher sie kam.
    if (this.seite === "pin") { this.pinMeldung = null; this.zeigen("erwachsene", { auf: "pin" }); return; }
    if (this.seite === "pinneu") {
      this.pinErst = null; this.pinMeldung = null;
      if (this.pinVon === "einrichtung") this.zeigen("einrichtungpin", { auf: "festlegen" });
      else if (this.pinVon === "online") this.zeigen("onlinepin", { auf: "pin-festlegen" });
      else this.zeigen("pin", { auf: "pin-neu" });
      return;
    }
    if (this.seite === "pinvergessen") { this.zeigen(this.vergessenZurueck.seite, this.vergessenZurueck.auf ? { auf: this.vergessenZurueck.auf } : {}); return; }
    // "Wer spielt?" ohne gewaehltes Profil hat kein Zurueck: Erst waehlt man sich.
    if (this.seite === "profile" && !angemeldet()) return;
    // Die Ersteinrichtung (ADR 0092): Vor dem Namen gibt es nichts. Danach heisst Zurueck "Später" bzw. "Fertig",
    // wie bei "Geheimbilder?"; auf der letzten Seite fuehrt es ins Menue statt ins Level.
    if (this.seite === "einrichtung") return;
    if (this.seite === "ueber" && this.ueberVonEinrichtung) { this.ueberVonEinrichtung = false; this.zeigen("einrichtung", { auf: "ueber" }); return; }
    if (this.seite === "einrichtunghand" || this.seite === "einrichtungpin") { this.zeigen("einrichtunglos"); return; }
    if (this.seite === "einrichtungeltern") { this.einrichtungElternFertig(); return; }
    if (this.seite === "einrichtunglos") { this.zeigen("start"); return; }
    if (this.seite === "klasse") { this.zeigen(this.klasseVon === "einrichtung" ? "einrichtungeltern" : "einstellungen", { auf: "klasse" }); return; }
    if (this.seite === "profilneu" && this.nachProfil) { this.nachProfil = null; this.zeigen("start"); return; }
    if (this.fuerSpieler2 && (this.seite === "profilneu" || this.seite === "code")) {
      this.zeigen("spieler2", { auf: this.seite === "code" ? `profil-${this.profilId}` : "profil-neu" });
      return;
    }
    // "PIN vergessen?" zurueck: wieder die PIN.
    if (this.seite === "schranke" && this.mitZahl) { this.mitZahl = false; this.zeigen("schranke", { auf: "vergessen" }); return; }
    if (this.seite === "schranke" && this.nachSchranke) {
      const { zurueck, auf } = this.nachSchranke;
      this.nachSchranke = null;
      this.zeigen(zurueck, { auf });
      return;
    }
    // Neues Profil: Zurueck bei "Geheimbilder?" und beim Aussuchen heisst "Später".
    if (this.seite === "geheimfrage" || (this.seite === "codeneu" && this.nachCode)) { this.nachCodeWeiter(); return; }
    if (this.seite === "codealt") { this.zeigen("einstellungen", { auf: this.codeAltDann === "neu" ? "code-an" : "code-aus" }); return; }
    if (this.seite === "linkfrage") linkVergessen();
    if (this.seite === "onlineschalter" || this.seite === "onlinepin") { this.onlineWeiter(false); return; }
    if (this.seite === "onlineaus") { this.zeigen(this.ausVon, { auf: "online-aus" }); return; }
    if (this.seite === "schonda") { this.zeigen(this.schonDaZurueck, { auf: "schonda" }); return; }
    if (this.seite === "fernraum" || this.seite === "fernbeitreten" || this.seite === "fernende") {
      fernVergessen();
      this.zeigen("online", { auf: this.seite === "fernbeitreten" ? "code-eingeben" : "raum-oeffnen" });
      return;
    }
    // Im Raum fuehrt Esc nicht hinaus, es waehlt nur "Raum verlassen": Hinaus geht es mit Absicht (ADR 0076).
    if (this.seite === "fernwarten") { this.fokus(Math.max(0, this.knoepfe.findIndex((k) => k.name === "verlassen"))); return; }
    // Ohne Treff im Bau gibt es die Wahl "Hier oder online" nicht: Zurueck geht dann gleich ins Menue.
    const z = ZURUECK[this.seite] === "zuzweit" && !treffDa() ? "start" : ZURUECK[this.seite];
    if (!z) return;
    const auf = this.seite === "quizprofil" ? `qprofil-${this.profilId}`
      : this.seite === "code" || this.seite === "elternprofil" ? `profil-${this.profilId}`
      : this.seite === "karte" ? "karte" : z === "start" && HERKUNFT[this.seite]?.startsWith("zuzweit") ? "zuzweit" : HERKUNFT[this.seite];
    this.zeigen(z, { auf });
  }

  private fokus(i: number): void {
    this.wahl = i;
    for (const [n, k] of this.knoepfe.entries()) k.ring.setVisible(n === i);
  }

  // --- BAUSTEINE ---------------------------------------------------------------

  private neu<T extends Phaser.GameObjects.GameObject>(ding: T): T { this.ebene.add(ding); return ding; }

  private schrift(x: number, y: number, text: string, groesse: number, wahl: SchriftWahl = {}): Phaser.GameObjects.Text {
    return this.neu(this.add.text(x, y, text, {
      fontFamily: SCHRIFT, fontSize: `${groesse}px`, color: wahl.farbe ?? "#18181b",
      fontStyle: wahl.fett ? "bold" : "normal", align: wahl.mitte === false ? "left" : "center",
      lineSpacing: Math.round(groesse * 0.2),
      ...(wahl.breite ? { wordWrap: { width: wahl.breite } } : {}),
    }).setOrigin(...(wahl.ursprung ?? [0.5, 0.5])));
  }

  private tafel(breite = TAFEL.breite, hoehe = TAFEL.hoehe, y = TAFEL.y): void {
    this.tafelMass = { links: TAFEL.x - breite / 2, rechts: TAFEL.x + breite / 2, oben: y - hoehe / 2, unten: y + hoehe / 2 };
    this.neu(this.add.rectangle(TAFEL.x, y, breite, hoehe, WEISS, 0.97).setRounded(24).setStrokeStyle(4, SCHWARZ));
  }

  /** Die Tafel hochkant (ADR 0107): die ganze Spalte, fast die ganze Hoehe. */
  private tafelHoch(): void { this.tafel(HK.breite, 704, 360); }

  /**
   * Hochkant Text untereinander: mittig in der Spalte, oben an `y`, umbrochen auf die Spaltenbreite.
   * Gibt zurueck, wo er unten aufhoert.
   */
  /** Hochkant: Bricht ein Satz in einer anderen Schrift (Linux, Android) in mehr Zeilen um, wird er etwas kleiner statt in den Knopf
   *  darunter zu laufen - nie unter `klein`, damit er durch die Lupe mindestens 12 Bildpunkte hoch bleibt (ADR 0107). */
  private hoechstens(t: Phaser.GameObjects.Text, hoehe: number, klein: number): Phaser.GameObjects.Text {
    for (let g = Number.parseInt(String(t.style.fontSize), 10) - 1; g >= klein && t.displayHeight > hoehe; g--) t.setFontSize(g);
    return t;
  }

  private absatz(y: number, text: string, groesse: number, wahl: SchriftWahl = {}): number {
    const t = this.schrift(640, y, text, groesse, { breite: HK.text, ...wahl, ursprung: [0.5, 0] });
    return y + t.displayHeight;
  }

  /** Die Tastenzeile unten. Auf Handy, Tablet und mit Gamepad bleibt sie weg: Dort nennt sie Tasten, die es nicht gibt. */
  private tastenZeile: Phaser.GameObjects.Text | null = null;
  private hinweis(text: string): void {
    this.tastenZeile = this.schrift(W.BILD.breite / 2, 690, text, 20, { fett: true, farbe: "#ffffff" })
      .setStroke("#18181b", 5).setVisible(tastenHinweise() && !this.hoch);
  }

  /** Ein Knopf mit Rahmen. `an`: in einer Wahlreihe (An/Aus) der, der gilt - rot gefuellt. */
  private knopf(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void, an = false): Knopf {
    const rund = Math.min(18, h / 4);
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, an ? ROT : WEISS).setRounded(rund));
    // Ein langes Wort ("Ich hab schon einen Wolf") wird kleiner, statt ueber den Rand zu laufen.
    this.passend(this.schrift(x, y, wort, h >= 90 ? 40 : 32, { fett: true, farbe: an ? "#ffffff" : "#18181b" }), b - 28);
    return this.anmelden(name, rahmen, this.eckRing(x, y, b, h, rund), tun);
  }

  private kachel(name: string, x: number, y: number, b: number, h: number, wort: string, tun: () => void): Knopf {
    const rahmen = this.neu(this.add.rectangle(x, y, b, h, WEISS).setRounded(22));
    // "Zu zweit online" ist breiter als die Kachel: kleiner statt ueber den Rand.
    this.passend(this.schrift(x, y + h / 2 - h * 0.16, wort, b > 250 ? 42 : 36, { fett: true }), b - 24);
    return this.anmelden(name, rahmen, this.eckRing(x, y, b, h, 22), tun);
  }

  private rundKnopf(name: string, x: number, y: number, tun: () => void, bild: (x: number, y: number) => void): Knopf {
    const rahmen = this.neu(this.add.circle(x, y, 40, WEISS));
    bild(x, y);
    return this.anmelden(name, rahmen, this.neu(this.add.circle(x, y, 40 + RING.abstand)), tun);
  }

  private eckRing(x: number, y: number, b: number, h: number, rund: number): Phaser.GameObjects.Rectangle {
    const a = RING.abstand;
    return this.neu(this.add.rectangle(x, y, b + 2 * a, h + 2 * a).setRounded(rund + a));
  }

  private zurueckKnopf(y: number, x = 640): Knopf {
    const k = this.knopf("zurueck", x, y, 240, 84, "", () => this.zurueck());
    this.pfeil(x - 72, y);
    this.schrift(x + 18, y, "Zurück", 32, { fett: true });
    return k;
  }

  private anmelden(name: string, rahmen: Knopf["rahmen"], ring: Knopf["ring"], tun: () => void): Knopf {
    const i = this.knoepfe.length;
    const k: Knopf = { name, x: rahmen.x, y: rahmen.y, rahmen, ring, tun };
    this.knoepfe.push(k);
    rahmen.setStrokeStyle(3, SCHWARZ);
    ring.setStrokeStyle(RING.dicke, ROT).setVisible(false);
    k.rahmen.setInteractive({ useHandCursor: true });
    k.rahmen.on("pointerover", () => this.fokus(i));
    k.rahmen.on("pointerdown", (p: Phaser.Input.Pointer) => { this.gedrueckt.set(p.id, k); this.fokus(i); });
    k.rahmen.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (this.gedrueckt.get(p.id) === k) { this.gedrueckt.delete(p.id); k.tun(); }
    });
    return k;
  }

  /** Ein Bild so gross wie moeglich in einen Kasten, ohne es zu verzerren. */
  private einpassen<T extends Phaser.GameObjects.Image>(bild: T, b: number, h: number, ox = 0.5, oy = 0.5): T {
    return bild.setOrigin(ox, oy).setScale(Math.min(b / bild.width, h / bild.height));
  }

  private kachelBild(id: KachelId, x: number, y: number, b: number, h: number): void {
    const wolf = (rx: number, frame: string, mass = 1, look: Look = {}) => this.profilWolf(this.neu(this.add.image(x + rx, y + h / 2, WOLF, frame)
      .setScale(Math.min(h / 118, 1.6) * this.wolfMasz * mass).setOrigin(this.wolfAnker.x, this.wolfAnker.y)), look);
    switch (id) {
      // "Los!" und "Weiter": der eigene Wolf (ADR 0100).
      case "weiter": wolf(0, "rennen-03", 1, this.eigenerLook()).setName("kachel-wolf"); return;
      case "level":
        for (const [i, p] of (["pokal-bronze", "pokal-gold", "pokal-silber"] as const).entries())
          this.einpassen(this.neu(this.add.image(x + (i - 1) * b * 0.34, y + h / 2, "kulisse", p)), b * 0.32, h * (i === 1 ? 0.92 : 0.72), 0.5, 1);
        return;
      case "zuzweit": {
        // Spieler 1 und Spieler 2, wie zuletzt gewaehlt; ohne Wahl steht der zweite wie ein Gast im ausgelieferten Look.
        const [eins, zwei] = this.zweiLooks();
        wolf(-b * 0.2, "idle-00", 0.8, eins).setName("kachel-wolf-1");
        wolf(b * 0.2, "idle-00", 0.8, zwei).setFlipX(true).setName("kachel-wolf-2");
        return;
      }
      case "fanshop": {
        // Der Wolf mit der Kappe aus dem Laden, daneben ein Ball. Ein roter Punkt, wenn es dort etwas Neues gibt.
        const wolfBild = this.neu(this.add.image(x - b * 0.1, y + h / 2, this.kappenWolf(), "idle-00")
          .setScale(Math.min(h / 118, 1.6) * this.wolfMasz).setOrigin(this.wolfAnker.x, this.wolfAnker.y));
        const ball = this.einpassen(this.neu(this.add.image(x + b * 0.22, y + h * 0.36, "kulisse", "ball")), b * 0.2, h * 0.28);
        if (!fanshopOffen()) {
          // Zu, bis Online an ist (ADR 0066): blasser Laden, davor ein grosses Schloss.
          wolfBild.setAlpha(0.4); ball.setAlpha(0.4);
          this.schloss(x + b * 0.26, y + h * 0.05, Math.min(2.6, h / 44)).setName("fanshop-schloss");
          return;
        }
        if (gibtNeues(fanshopStand(), KATALOG, punkte())) {
          this.neu(this.add.circle(x + b * 0.62, y - h * 0.42, 16, ROT).setStrokeStyle(3, WEISS)).setName("fanshop-neu");
        }
        return;
      }
      case "bestenliste": {
        // Ein Siegertreppchen 2-1-3, oben der goldene Pokal.
        const g = this.neu(this.add.graphics());
        const boden = y + h / 2, breite = b * 0.24;
        for (const [stelle, hoehe, platz] of [[-1, 0.3, "2"], [0, 0.44, "1"], [1, 0.2, "3"]] as const) {
          const sx = x + stelle * breite, sh = h * hoehe;
          g.fillStyle(platz === "1" ? ROT : 0xdfe2e6).fillRect(sx - breite / 2, boden - sh, breite, sh)
            .lineStyle(3, SCHWARZ).strokeRect(sx - breite / 2, boden - sh, breite, sh);
          const ziffer = this.schrift(sx, boden - sh / 2, platz, Math.round(sh * 0.5), { fett: true, farbe: platz === "1" ? "#ffffff" : "#18181b" });
          if (!listeAn()) ziffer.setAlpha(0.4);
        }
        const pokal = this.einpassen(this.neu(this.add.image(x, boden - h * 0.44, "kulisse", "pokal-gold")), breite * 0.9, h * 0.5, 0.5, 1);
        // Ohne "Online" blass mit Schloss, wie der Fanshop: Alle Kacheln, die "Online" brauchen, sehen gleich aus (Testrunde 01.01.2027).
        if (!listeAn()) { g.setAlpha(0.4); pokal.setAlpha(0.4); this.schloss(x + b * 0.26, y + h * 0.05, Math.min(2.6, h / 44)).setName("bestenliste-schloss"); }
        return;
      }
      case "freunde": wolf(-b * 0.2, "jubel-06", 0.8); wolf(b * 0.2, "jubel-06", 0.8).setFlipX(true); return;
      case "markt": {
        // Ein Marktstand: Dach mit roten und weissen Streifen, darunter Ball und Herz - Level zum Tauschen und Mögen.
        const g = this.neu(this.add.graphics()), dachY = y - h * 0.32, breit = b * 0.8, streifen = 5;
        for (let i = 0; i < streifen; i++)
          g.fillStyle(i % 2 ? WEISS : ROT).fillRect(x - breit / 2 + (i * breit) / streifen, dachY, breit / streifen, h * 0.2);
        g.lineStyle(3, SCHWARZ).strokeRect(x - breit / 2, dachY, breit, h * 0.2);
        g.fillStyle(0x8b5a2b).fillRect(x - breit / 2 + 4, dachY + h * 0.2, 8, h * 0.62).fillRect(x + breit / 2 - 12, dachY + h * 0.2, 8, h * 0.62);
        g.fillStyle(0xdfe2e6).fillRect(x - breit / 2, y + h * 0.34, breit, h * 0.16).lineStyle(3, SCHWARZ).strokeRect(x - breit / 2, y + h * 0.34, breit, h * 0.16);
        const ball = this.einpassen(this.neu(this.add.image(x - b * 0.16, y + h * 0.34, "kulisse", "ball")), b * 0.2, h * 0.3, 0.5, 1);
        const hz = this.neu(herz(this, x + b * 0.16, y + h * 0.18, Math.min(b * 0.22, h * 0.3), true)).setName("markt-herz");
        if (!marktAn()) { g.setAlpha(0.4); ball.setAlpha(0.4); hz.setAlpha(0.4); this.schloss(x + b * 0.26, y + h * 0.05, Math.min(2.6, h / 44)).setName("markt-schloss"); }
        return;
      }
      case "levelmaker": {
        // Ein kleines Level: ein Stueck Boden, darauf ein Heuballen, ein Ball und eine Fahne. Alles aus dem Menuepaket.
        const boden = y + h / 2, bilder = [
          this.einpassen(this.neu(this.add.image(x - b * 0.42, boden, "kulisse", "moor-links")), b * 0.5, h * 0.36, 0, 1),
          this.einpassen(this.neu(this.add.image(x + b * 0.42, boden, "kulisse", "moor-rechts")), b * 0.5, h * 0.36, 1, 1),
          this.einpassen(this.neu(this.add.image(x - b * 0.18, boden - h * 0.2, "kulisse", "heuballen")), b * 0.26, h * 0.4, 0.5, 1),
          this.einpassen(this.neu(this.add.image(x + b * 0.1, boden - h * 0.22, "kulisse", "ball")), b * 0.16, h * 0.2, 0.5, 1),
          this.einpassen(this.neu(this.add.image(x + b * 0.3, boden - h * 0.2, "kulisse", "eckfahne-an")), b * 0.2, h * 0.56, 0.2, 1),
        ];
        const stand = levelmakerStand();
        for (const i of bilder) i.setName("levelmaker-bild");
        if (!stand.frei || !levelmakerOnline()) for (const i of bilder) i.setAlpha(0.4);
        // Ein Schloss, solange man nicht hinein kann: noch nicht frei oder ohne "Online" (wie Fanshop, Markt, Bestenliste).
        if (!stand.frei) this.schloss(x + b * 0.3, y + h * 0.02, Math.min(2.2, h / 52)).setName("levelmaker-schloss");
        else if (!levelmakerOnline()) this.schloss(x + b * 0.26, y + h * 0.05, Math.min(2.6, h / 44)).setName("levelmaker-schloss");
        return;
      }
    }
  }

  /** Vier Ecken, die nach aussen zeigen: das uebliche Zeichen fuer Vollbild. */
  private vollbildZeichen(x: number, y: number): void {
    const g = this.neu(this.add.graphics()).lineStyle(6, SCHWARZ);
    const a = 20, l = 11;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const)
      g.beginPath().moveTo(x + sx * a, y + sy * (a - l)).lineTo(x + sx * a, y + sy * a).lineTo(x + sx * (a - l), y + sy * a).strokePath();
  }

  /** Zahnrad aus acht Zaehnen, gezeichnet: Im Atlas gibt es keins. */
  private zahnrad(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    const punkte: Phaser.Math.Vector2[] = [];
    const zaehne = 8, aussen = 27, innen = 20;
    for (let i = 0; i < zaehne * 4; i++) {
      const w = (i / (zaehne * 4)) * Math.PI * 2 - Math.PI / (zaehne * 4);
      const r = i % 4 === 0 || i % 4 === 1 ? aussen : innen;
      punkte.push(new Phaser.Math.Vector2(x + Math.cos(w) * r, y + Math.sin(w) * r));
    }
    g.fillStyle(SCHWARZ).fillPoints(punkte, true).fillStyle(WEISS).fillCircle(x, y, 8);
  }

  /**
   * Ein Fensterchen ins Fehn: Himmel, Wolke, Wiese, Birke - fuer "Landschaft".
   * Eine Muehle ohne Fluegel las sich in dieser Groesse als Leuchtturm.
   */
  private landschaftBild(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 40, y - 30, 80, 60, 10)
      .fillStyle(0x8fc5e8).fillRect(x - 32, y - 23, 64, 46)
      .fillStyle(WEISS).fillCircle(x - 16, y - 10, 7).fillCircle(x - 7, y - 13, 9).fillCircle(x + 3, y - 9, 6)
      .fillStyle(0x7fae5a).fillRect(x - 32, y + 11, 64, 12);
    this.einpassen(this.neu(this.add.image(x + 17, y + 15, "kulisse", "birke")), 30, 38, 0.5, 1);
  }

  /** Ein Tablet mit einem Fingertupfer - fuer "Touch". */
  private fingerBild(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 40, y - 30, 80, 60, 10)
      .fillStyle(0x8fc5e8).fillRect(x - 32, y - 23, 64, 46)
      .fillStyle(ROT).fillCircle(x + 10, y + 4, 9)
      .lineStyle(3, ROT, 0.5).strokeCircle(x + 10, y + 4, 16);
  }

  /** So breit wird die Taste mit diesem Wort. */
  private kappenBreite(wort: string): number {
    const t = this.make.text({ text: wort, style: { fontFamily: SCHRIFT, fontSize: "24px", fontStyle: "bold" } }, false);
    const b = Math.max(46, t.width + 26);
    t.destroy();
    return b;
  }

  /** Eine Taste der Tastatur, wie sie aussieht: hell, mit Kante und Schatten. Gibt ihre Breite zurueck. */
  private kappe(x: number, y: number, wort: string, links = false): number {
    const t = this.schrift(0, 0, wort, 24, { fett: true });
    const b = this.kappenBreite(wort), mx = links ? x + b / 2 : x;
    this.neu(this.add.rectangle(mx, y + 4, b, 46, GRAU).setRounded(8));
    this.neu(this.add.rectangle(mx, y, b, 46, 0xf4f4f2).setRounded(8).setStrokeStyle(2.5, SCHWARZ));
    this.ebene.bringToTop(t.setPosition(mx, y));
    return b;
  }

  /** Tasten nebeneinander ab x; `oder`: eine zweite Gruppe, mit "oder" davor. `mitte`: um x herum. */
  private tastenReihe(x: number, y: number, tasten: string[], oder: string[] = [], mitte = false): void {
    if (mitte) x -= (tasten.reduce((a, w) => a + this.kappenBreite(w), 0) + (tasten.length - 1) * 8) / 2;
    for (const w of tasten) x += this.kappe(x, y, w, true) + 8;
    if (!oder.length) return;
    x += this.schrift(x + 6, y, "oder", 22, { farbe: "#3a3f46", ursprung: [0, 0.5], mitte: false }).width + 20;
    for (const w of oder) x += this.kappe(x, y, w, true) + 8;
  }

  /** Ein Touch-Knopf, wie im Spiel (spiel/touch-knoepfe.ts): dunkler Kreis, helles Zeichen. */
  private touchZeichen(x: number, y: number, zeichen: string): void {
    this.neu(this.add.circle(x, y, 24, SCHWARZ, 0.85).setStrokeStyle(2.5, SCHWARZ));
    // Laufen, ducken, springen sehen aus wie die Knoepfe im Level (touch-knoepfe.ts, ZEICHEN).
    const wie = TOUCH_FORM[zeichen], form = wie && ZEICHEN[wie];
    if (zeichen === "ball") this.einpassen(this.neu(this.add.image(x, y, "kulisse", "ball")), 30, 30);
    else if (form) this.neu(zeichenMalen(this.add.graphics(), form, x, y, 24));
    else this.schrift(x, y, zeichen, 24, { fett: true, farbe: "#ffffff" });
  }

  /** Ein Fussballtor mit Netz - fuer "ins Stadion". */
  private torBild(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.lineStyle(1.5, GRAU);
    for (let i = 1; i < 6; i++) g.lineBetween(x - 26 + i * 52 / 6, y - 16, x - 26 + i * 52 / 6, y + 20);
    for (let i = 1; i < 4; i++) g.lineBetween(x - 26, y - 18 + i * 9.5, x + 26, y - 18 + i * 9.5);
    g.lineStyle(5, SCHWARZ).beginPath().moveTo(x - 26, y + 20).lineTo(x - 26, y - 18)
      .lineTo(x + 26, y - 18).lineTo(x + 26, y + 20).strokePath();
  }

  /** Das Steuerkreuz eines Gamepads. */
  private steuerkreuz(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillRoundedRect(x - 9, y - 26, 18, 52, 4).fillRoundedRect(x - 26, y - 9, 52, 18, 4)
      .fillStyle(WEISS).fillTriangle(x, y - 22, x - 5, y - 15, x + 5, y - 15).fillTriangle(x, y + 22, x - 5, y + 15, x + 5, y + 15)
      .fillTriangle(x - 22, y, x - 15, y - 5, x - 15, y + 5).fillTriangle(x + 22, y, x + 15, y - 5, x + 15, y + 5);
  }

  /**
   * Die vier Knoepfe rechts am Gamepad; die genannten rot. Ohne Buchstaben: Die
   * stehen auf jedem Controller anders, die Lage ist auf allen gleich.
   */
  private knopfRaute(x: number, y: number, an: ReadonlyArray<"unten" | "links" | "rechts">): void {
    const lage: Array<["oben" | "unten" | "links" | "rechts", number, number]> =
      [["oben", 0, -24], ["links", -24, 0], ["rechts", 24, 0], ["unten", 0, 24]];
    for (const [wo, dx, dy] of lage) {
      const rot = (an as readonly string[]).includes(wo);
      this.neu(this.add.circle(x + dx, y + dy, 14, rot ? ROT : WEISS).setStrokeStyle(2.5, SCHWARZ));
    }
  }

  private pfeil(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(SCHWARZ).fillTriangle(x - 16, y, x + 2, y - 16, x + 2, y + 16).fillRect(x, y - 6, 18, 12);
  }

  /** Ein Bildzeichen des Bildcodes (spiel/raum-bilder.ts). `insBild`: false, wenn ein Behaelter sie aufnimmt. */
  private zeichenBild(z: Koppelzeichen, x: number, y: number, g: number, insBild = true): Phaser.GameObjects.GameObject[] {
    const o = raumZeichenMalen(this, z, x, y, g, WOLF);
    if (insBild) for (const d of o) this.neu(d);
    return o;
  }

  /** Ein Wuerfel mit fuenf Augen - fuer "Neu würfeln". */
  private wuerfel(x: number, y: number): void {
    const g = this.neu(this.add.graphics());
    g.fillStyle(WEISS).fillRoundedRect(x - 20, y - 20, 40, 40, 8).lineStyle(3, SCHWARZ).strokeRoundedRect(x - 20, y - 20, 40, 40, 8)
      .fillStyle(SCHWARZ);
    for (const [a, b] of [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]] as const) g.fillCircle(x + a, y + b, 4);
  }

  /** Ein kleines Schloss: Dieses Profil hat einen Bildcode. */
  private schloss(x: number, y: number, s = 1): Phaser.GameObjects.Graphics {
    const g = this.neu(this.add.graphics());
    return g.lineStyle(5 * s, SCHWARZ).beginPath().arc(x, y - 6 * s, 9 * s, Math.PI, 0).strokePath()
      .fillStyle(0xf2c230).fillRoundedRect(x - 14 * s, y - 6 * s, 28 * s, 22 * s, 5 * s)
      .lineStyle(3 * s, SCHWARZ).strokeRoundedRect(x - 14 * s, y - 6 * s, 28 * s, 22 * s, 5 * s);
  }
}
