import Phaser from "phaser";
import { flaechenLage, stegPfosten } from "../logik/flaeche-lage.ts";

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
 * EINE KACHEL MUSS SICH SELBST VERTRAGEN - SONST SIEHT MAN JEDE WIEDERHOLUNG.
 *
 * Das Kacheln hat den Spalt beseitigt und dafuer etwas anderes sichtbar
 * gemacht: Das gemalte Mittelstueck ist nicht wiederholbar. Seine linke
 * Kante passt nicht zu seiner rechten, also springt bei JEDER
 * Wiederholung das Grasprofil. Vorher fiel das nicht auf, weil jedes
 * zweite Stueck gespiegelt gesetzt wurde - dadurch trafen immer zwei
 * GLEICHE Kanten aufeinander.
 *
 * Genau das macht diese Funktion, nur nicht mehr Stueck fuer Stueck,
 * sondern ein fuer alle Mal: Sie baut aus dem Bild A die Kachel
 * `A + gespiegeltes A`. Deren linke Randspalte ist A's Spalte 0 - und
 * ihre rechte Randspalte ist, weil gespiegelt, EBENFALLS A's Spalte 0.
 * Eine solche Kachel stoesst beim Wiederholen immer auf sich selbst.
 * Nahtlos per Bauart, nicht per Zahl.
 *
 * Der Preis ist eine Spiegelsymmetrie alle zwei Stueckbreiten. Bei
 * unruhigem Gras und Erdreich faellt sie nicht auf; bei einem Motiv mit
 * klarer Richtung waere sie das falsche Mittel.
 *
 * REGEL FUER WEITERE KULISSENTEILE: Ein Bild, das sich wiederholen soll,
 * muss entweder von Hand nahtlos gebaut sein - oder es wird hier
 * gespiegelt verdoppelt. Hoffen, dass es passt, ist keine der beiden
 * Moeglichkeiten.
 */
export function spiegelKachel(
  szene: Phaser.Scene,
  bild: string,
  teil: string,
): string {
  const schluessel = `kachel:${bild}:${teil}`;
  if (szene.textures.exists(schluessel)) return schluessel;
  const f = szene.textures.getFrame(bild, teil);
  // Gebaut wird auf einer Leinwand, nicht in einer RenderTexture: Die
  // RenderTexture von Phaser 4 lieferte eine leere Flaeche (das Gelaende
  // verschwand), und sie laesst sich auch nicht nachmessen, weil sie nur
  // in der Grafikkarte liegt. Die Leinwand kann man auslesen - und das
  // tut die Probe unten auch.
  const leinwand = szene.textures.createCanvas(
    schluessel, f.width * 2, f.height);
  if (!leinwand) return teil;
  const ctx = leinwand.getContext();
  // Die Quelle DES TEILS: "kulisse" hat mehrere Seiten (spiel/laden.ts, ADR 0056).
  const quelle = szene.textures.get(bild).getSourceImage(teil) as CanvasImageSource;
  ctx.clearRect(0, 0, f.width * 2, f.height);
  ctx.drawImage(quelle, f.cutX, f.cutY, f.width, f.height,
    0, 0, f.width, f.height);
  ctx.save();
  ctx.translate(f.width * 2, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(quelle, f.cutX, f.cutY, f.width, f.height,
    0, 0, f.width, f.height);
  ctx.restore();
  leinwand.refresh();
  return schluessel;
}

/**
 * DIE ERDE UNTER EINER HOCHKANTE IST ERDE, KEIN SCHWARZES RECHTECK.
 *
 * Steht ein Lauf hoeher als das Bild hoch ist, bleibt darunter eine
 * Luecke bis zum naechsten Boden. Die war mit der Torffarbe gefuellt -
 * einfarbig, und im Bild sah man genau das: einen schwarzen Kasten,
 * auf dem eine Grasscholle liegt.
 *
 * Gefuellt wird jetzt mit der Erde des Gelaendes selbst, als Kachel.
 * Ausgeschnitten wird ein Streifen aus der MITTE des Erdreichs
 * (Vorgabe 74 % bis 95 % der Bildhoehe): oben waere Gras darin, unten
 * der weisse Stickerrand des Bildes - beides wuerde sich bei jeder
 * Wiederholung zeigen. Am Bild abgetastet: Der Rand unten ist 7 von 288
 * Punkten hoch, die Erde reicht also bis 97,6 %. Und sie wird nach
 * unten dunkler - bei 55 % misst sie 51/44/38, bei 82 % nur noch
 * 29/29/29. Darum wird UNTEN ausgeschnitten: Dort passt sie zu der
 * Kante, an die sie ansetzt. Aus der Mitte geschnitten gab es an der
 * Ansatzstelle einen sichtbaren Tonsprung. Gespiegelt verdoppelt wird sie aus demselben
 * Grund wie jede andere Kachel.
 */
export function erdKachel(
  szene: Phaser.Scene,
  bild: string,
  teil: string,
  vonAnteil = 0.74,
  bisAnteil = 0.95,
): string {
  const schluessel = `erde:${bild}:${teil}`;
  if (szene.textures.exists(schluessel)) return schluessel;
  const f = szene.textures.getFrame(bild, teil);
  const oben = Math.round(f.height * vonAnteil);
  const hoehe = Math.round(f.height * bisAnteil) - oben;
  const leinwand = szene.textures.createCanvas(
    schluessel, f.width * 2, hoehe);
  if (!leinwand) return teil;
  const ctx = leinwand.getContext();
  // Die Quelle DES TEILS: "kulisse" hat mehrere Seiten (spiel/laden.ts, ADR 0056).
  const quelle = szene.textures.get(bild).getSourceImage(teil) as CanvasImageSource;
  ctx.clearRect(0, 0, f.width * 2, hoehe);
  ctx.drawImage(quelle, f.cutX, f.cutY + oben, f.width, hoehe,
    0, 0, f.width, hoehe);
  ctx.save();
  ctx.translate(f.width * 2, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(quelle, f.cutX, f.cutY + oben, f.width, hoehe,
    0, 0, f.width, hoehe);
  ctx.restore();
  leinwand.refresh();
  return schluessel;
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
): void {
  const li = szene.add.image(x0, obenY, bild, teile.links)
    .setOrigin(0, 0).setScale(masz);
  const re = szene.add.image(0, obenY, bild, teile.rechts)
    .setOrigin(0, 0).setScale(masz);
  // Die Lage rechnet logik/flaeche-lage.ts - dieselbe Rechnung, mit der
  // die Auflage-Regel die sichtbare Narbe nachbildet.
  const lage = flaechenLage(x0, x1, re.displayWidth);
  re.x = lage.rechts;
  const sx = lage.mitteVon;
  const sb = lage.mitteBis - sx;
  if (sb <= 0) return;
  const mitte = szene.add.tileSprite(sx, obenY, sb, li.displayHeight,
    spiegelKachel(szene, bild, teile.mitte)).setOrigin(0, 0);
  mitte.tileScaleX = masz;
  mitte.tileScaleY = masz;
}

/**
 * Am Bohlenbild gemessen (bohlen-mittel 551x240): Das durchgehende
 * Brettband oben nimmt 84 von 240 Bildpunkten ein. Wo die Pfosten sitzen,
 * steht in logik/flaeche-lage.ts (stegPfosten) - die Auflage-Regel prueft
 * sie mit.
 */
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
  /**
   * Unterkante jedes Pfostens (stegPfosten-Reihenfolge) - der Boden unter
   * dem Steg, plus wie tief der Pfosten darin steckt. Rechnet die
   * Auflage-Regel (levelPlatzieren, Tabelle NIEDRIG).
   */
  bodenY: readonly number[],
  /** Hoehe des Bohlenbildes in Punkten. */
  bohleHoehe: number,
  tiefe: number,
): Phaser.GameObjects.Rectangle {
  const breite = bisX - vonX;
  szene.add.image(vonX, untenY, bild, teile.bohle)
    .setOrigin(0, 1).setDisplaySize(breite, bohleHoehe)
    .setDepth(tiefe + 2);
  const brettY = untenY - bohleHoehe * (1 - BRETTBAND);
  for (const [i, p] of stegPfosten(vonX, bisX).entries()) {
    const y = bodenY[i]!;
    szene.add.image(p.links, y, bild, teile.pfahl)
      .setOrigin(0, 1)
      .setDisplaySize(p.breite, y - brettY)
      .setDepth(tiefe + 3);
  }
  // Der tragende Koerper ist GENAU das Brett. Lag er einmal ueber die
  // ganze Bildhoehe, war der Steg eine Decke, auf die man nicht kam.
  return szene.add.rectangle(vonX, untenY - bohleHoehe, breite, bohleHoehe)
    .setOrigin(0, 0).setVisible(false);
}
