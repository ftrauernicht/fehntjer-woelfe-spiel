import Phaser from "phaser";

/**
 * BAUREGELN FUER KULISSE - LEVELUNABHAENGIG.
 *
 * Hier steht, WIE aus Kulissenteilen eine Flaeche oder ein Steg wird,
 * nicht WO im Level einer steht. Das Wo gehoert in die Leveldaten, das
 * Wie hierher - sonst muss jedes weitere Level dieselben Fehler noch
 * einmal machen.
 *
 * Alle Zahlen in diesen Funktionen sind AM BILD GEMESSEN, nicht
 * geschaetzt, und jede steht mit ihrer Messung im Kommentar daneben.
 */

/** Die drei Teile, aus denen eine durchgehende Flaeche gebaut wird. */
export interface Dreiteiler {
  /** Abschluss links, mit sichtbarer Schnittflaeche. */
  links: string;
  /** Beliebig oft wiederholbares Mittelstueck OHNE Rand an den Seiten. */
  mitte: string;
  /** Abschluss rechts. */
  rechts: string;
}

/**
 * EINE KACHELNDE FLAECHE IST EIN TileSprite, KEINE REIHE STICKER.
 *
 * Das hat drei Anlaeufe gebraucht, und die ersten zwei waren beide
 * Varianten desselben Denkfehlers - Einzelbilder nebeneinander setzen
 * und hoffen, dass die Fuge verschwindet:
 *
 *   Stoss an Stoss            -> gemessen 0 Punkte Ueberlappung, und
 *                                dazwischen scheint der Himmel durch.
 *                                Zwei Flaechen, die sich genau
 *                                beruehren, beruehren sich nicht.
 *   Zwei Punkte Ueberlappung  -> die Fuge ist zu, dafuer sieht man die
 *                                Ueberlappung: Das Grasprofil springt,
 *                                der Stoss wird als Strich sichtbar.
 *
 * Beides ist dieselbe Falle: Die GESPEICHERTE Breite eines Teils und die
 * GEZEICHNETE sind nicht dieselbe Zahl (gemessen 273 gegen 272,5), und
 * jede Rundung dazwischen entscheidet, ob es klafft oder doppelt. Man
 * kann das nicht ausrechnen - man darf es gar nicht erst entstehen
 * lassen.
 *
 * Ein TileSprite wiederholt die Textur in der GRAFIKKARTE. Da gibt es
 * keine Fuge, weil es keine zwei Objekte gibt - bei jeder Breite, in
 * jedem Level, ohne eine einzige Zahl von Hand.
 *
 * ZUERST die Abschluesse, DANN die Kachelflaeche DARUEBER. Auch die
 * Reihenfolge war erst falsch herum, und das kostete den dritten
 * Anlauf: Die Abschlussstuecke haben einen weissen Stickerrand
 * rundherum - aussen gewollt, innen nicht. Lagen sie obenauf, zog ihr
 * INNENRAND einen weissen Strich senkrecht durch die Flaeche. (Die
 * erste Messung fand ihn nicht, weil sie auf Erdhoehe abtastete, wo er
 * fehlt. Im Gras ist er da. Gesehen hat ihn erst die Nahaufnahme.)
 * Jetzt deckt die Flaeche beide Innenraender zu; sichtbar bleibt von
 * jedem Abschluss nur, was aussen vor ihr liegt: seine Schnittflaeche.
 *
 * Voraussetzung, und sie ist pruefbar: Das Mittelstueck darf an seinen
 * SEITENkanten keinen Rand haben. Fuer moor-mitte nachgemessen - die
 * Randpunkte sind dunkle Erde (31/25/25 links, 29/25/24 rechts). Wer
 * neue Kulissenteile schneidet, misst das nach, statt es anzunehmen.
 *
 * REGEL: Was sich horizontal wiederholt, wird gekachelt, nicht gereiht.
 * Gereiht wird nur, was einen Anfang und ein Ende hat.
 */
export function flaecheKacheln(
  szene: Phaser.Scene,
  bild: string,
  teile: Dreiteiler,
  x0: number,
  x1: number,
  obenY: number,
  masz: number,
  /** Wieviel von jedem Abschluss sichtbar bleibt, in Punkten. */
  kappe: number,
): void {
  const li = szene.add.image(x0, obenY, bild, teile.links)
    .setOrigin(0, 0).setScale(masz);
  const re = szene.add.image(0, obenY, bild, teile.rechts)
    .setOrigin(0, 0).setScale(masz);
  re.x = Math.round(x1 - re.displayWidth);
  const sx = Math.round(x0 + kappe);
  const sb = Math.round(x1 - kappe) - sx;
  if (sb <= 0) return;
  const mitte = szene.add.tileSprite(sx, obenY, sb, li.displayHeight,
    bild, teile.mitte).setOrigin(0, 0);
  mitte.tileScaleX = masz;
  mitte.tileScaleY = masz;
}

/**
 * Am Bohlenbild gemessen (Alphakanal abgetastet, unterste Zeile,
 * bohlen-mittel 551x240): Die Pfostenmitten liegen bei 13,34 % und
 * 86,3 % der Breite, jeder gut 10 % breit. Das durchgehende Brettband
 * oben nimmt 84 von 240 Bildpunkten ein.
 */
const PFOSTEN_MITTE = [0.1334, 0.863];
const PFOSTEN_BREITE = 0.1034;
const BRETTBAND = 84 / 240;

/**
 * EIN STEG WIRD AUF SEINE SPANNE GEZOGEN UND STEHT AUF DEM BODEN.
 *
 * Zwei Fehler, die beide nur im Bild zu sehen waren und die jedes
 * weitere Level sonst wiederholt:
 *
 * Erstens hing der Steg in der Luft. Die lichte Hoehe darunter richtet
 * sich nach der Spielmechanik (hier: 82 Punkte, damit ein geduckter
 * Wolf durchpasst) - genau so viele Punkte Pfosten endeten im Nichts.
 * Das Bild kann die lichte Hoehe nicht kennen. Also werden die Pfosten
 * mit eigenen Pfahlstuecken bis auf den Boden darunter verlaengert.
 *
 * Zweitens stand er ueber: Ein Bohlenbild ist so breit, wie es gemalt
 * wurde, nicht so breit wie die Spanne. Darum wird es auf die Spanne
 * GEZOGEN, nicht beschnitten - ein beschnittenes Bild meldet weiterhin
 * seine volle Breite, da ist jede Messung blind.
 *
 * Und der Pfahl uebernimmt den GANZEN Pfosten, nicht nur das Stueck
 * darunter: Nur verlaengert sah man die Naht - oben der gemalte
 * Pfosten, unten der Pfahl, mit Versatz in Farbe und Breite. Jetzt
 * setzt er am Brettband an und laeuft durch bis zum Boden, etwas
 * breiter als der gemalte, damit nichts darunter hervorschaut.
 */
export function stegBauen(
  szene: Phaser.Scene,
  bild: string,
  teile: { bohle: string; pfahl: string },
  /** Linke und rechte Kante der Spanne, in Punkten. */
  vonX: number,
  bisX: number,
  /** Unterkante des Stegs - darunter ist die lichte Hoehe. */
  untenY: number,
  /** Boden unter dem Steg: Dorthin reichen die Pfosten. */
  bodenY: number,
  /** Hoehe des Bohlenbildes in Punkten. */
  bohleHoehe: number,
  tiefe: number,
): Phaser.GameObjects.Rectangle {
  const breite = bisX - vonX;
  szene.add.image(vonX, untenY, bild, teile.bohle)
    .setOrigin(0, 1).setDisplaySize(breite, bohleHoehe)
    .setDepth(tiefe + 2);
  const brettY = untenY - bohleHoehe * (1 - BRETTBAND);
  for (const anteil of PFOSTEN_MITTE) {
    szene.add.image(vonX + breite * anteil, bodenY, bild, teile.pfahl)
      .setOrigin(0.5, 1)
      .setDisplaySize(breite * PFOSTEN_BREITE * 1.18, bodenY - brettY)
      .setDepth(tiefe + 3);
  }
  // Der tragende Koerper ist GENAU das Brett. Lag er einmal ueber die
  // ganze Bildhoehe, war der Steg eine Decke, auf die man nicht kam.
  return szene.add.rectangle(vonX, untenY - bohleHoehe, breite, bohleHoehe)
    .setOrigin(0, 0).setVisible(false);
}
