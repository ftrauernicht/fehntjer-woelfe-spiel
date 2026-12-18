/**
 * WAS AUF EINER BEWEGLICHEN UNTERLAGE LIEGT, FAEHRT MIT - ohne Phaser.
 *
 * Plan "nichts schwebt", R6 (plaene/2026-12-18-nichts-schwebt.md),
 * entschieden am 18.12.: Baelle auf Klappe und Kahn fahren mit. Vorher
 * hingen sie still in der Welt, und die Unterlage fuhr unter ihnen weg:
 * Bei offener Klappe hing Ball 58,5 allein in der Luft, Ball 66,4 schwebte
 * ueber dem Wasser, wo eben noch der Kahn war.
 *
 * DIE REGEL: Was liegt, wird KIND seiner Unterlage. Es merkt sich nicht
 * seine Weltlage, sondern seine Lage IM RAHMEN der Unterlage - wie weit am
 * Deck entlang (u) es liegt. Wo es in der Welt ist, folgt dann jeden Takt
 * aus der Lage der Unterlage. Das ist fuer einen treibenden Kahn dieselbe
 * Rechnung wie fuer eine Klappe, die sich um ihr Scharnier dreht - eine
 * Rechnung fuer jede Unterlage, keine zwei Sonderfaelle.
 *
 * Dazu genau EIN Stueck Physik, weil es ohne nicht glaubhaft ist: Neigt
 * sich das Deck, rollt der Ball bergab (`rollen`) - bis an den naechsten
 * ANSCHLAG, nicht darueber hinaus. Ein Ball, der auf einer 72 Grad steilen
 * Klappe frei liegen bleibt, klebt; das sieht jeder. Einer, der an einer
 * Leiste lehnt, nicht (LEISTE).
 *
 * Bewusst NICHT gerechnet - und warum es nicht fehlt:
 *
 *   Traegheit beim Anfahren. Ein Ball auf einem anfahrenden Boot rollt
 *   eigentlich nach hinten. Der Kahn beschleunigt aber hoechstens mit
 *   6 * 144 / 2,62^2 = 126 px/s^2 (weich() in welt.ts, KAHN_TEMPO 55), das
 *   sind 6 % der Schwerkraft - und er bremst auf derselben Strecke wieder.
 *   Die Klappe kippt den Ball mit bis zu 0,6 * 2000 * sin 60 = 1040 px/s^2
 *   bergab. Was hier rollt, ist das Gefaelle, nicht das Anfahren.
 *   Fliehkraft der drehenden Klappe. Bei hoechstens 1,57 rad/s (72 Grad in
 *   1,2 s, weich) und 120 px Abstand zum Scharnier sind das 296 px/s^2,
 *   und nur in der Mitte des Schwenks; sie verzoegert das Abrollen um ein
 *   paar Bilder, aendert aber nicht, DASS und WOHIN der Ball rollt.
 *   Der Ruck, mit dem die Klappe ihren Schwenk beendet. Der ist NICHT
 *   klein - 120 px vom Scharnier hebt er den Ball fast vom Deck. Darum ist
 *   die Leiste so hoch, dass er nichts ausmacht; die Rechnung steht bei
 *   LEISTE.
 *
 * Rahmen einer Unterlage: Ursprung ist ihr Bezugspunkt (der Ursprung des
 * Bildes - beim Kahn die linke Unterkante, bei der Klappe das Scharnier),
 * u laeuft entlang ihrer Bildwaagerechten, v nach unten wie Bild-y. Alles
 * in Spielpixeln. Winkel im Bogenmass und mit Phasers Vorzeichen: positiv
 * dreht im Uhrzeigersinn, weil y nach unten zeigt.
 *
 * Node 25 laedt diese Datei direkt; darum `.ts` an den Importen.
 */
import { HOECHSTE_LUFT } from "./auflage.ts";
import { BALL_ABPRALL, SCHWERKRAFT } from "./werte.ts";

/** Wo eine bewegliche Unterlage gerade steht. */
export type Lage = { x: number; y: number; winkel: number };

/**
 * Das Deck einer Unterlage in ihrem eigenen Rahmen.
 *
 * `oben` ist die SICHTBARE Oberflaeche, je Spielspalte ab `links` - eine
 * Zahl, wenn das Deck flach ist. `koerper` ist die Oberkante des
 * Arcade-Koerpers. Die beiden sind nicht dasselbe: Am Bug des Kahns liegt
 * die Bordwand 14 px unter dem Koerper, der fuer die Ladung bemessen ist.
 * (Auf der Klappe lagen die Bohlen bis zum 18.12. 11 px darunter; seitdem
 * beginnt ihr Koerper auf ihnen.) Was liegt, liegt auf dem, was man sieht.
 */
export type Deck = {
  links: number;
  breite: number;
  oben: number | readonly number[];
  koerper: number;
  /** Woran ein rollender Ball haltmacht. Siehe `rollen`. */
  anschlaege: readonly Anschlag[];
};

/**
 * EIN ANSCHLAG AM DECK: etwas, das von u = von bis u = bis aufragt, `hoehe`
 * Pixel ueber die sichtbare Oberflaeche. Unendlich hoch ist eine Wand -
 * so das gelagerte Ende einer Klappe, das am Bock haengt.
 */
export type Anschlag = { von: number; bis: number; hoehe: number };

/**
 * Das gelagerte Ende als Anschlag: Ein Deck, das sich dreht, haengt an
 * seinem Drehpunkt an etwas - bei der Klappe am Bock, dessen Bein und
 * Querholz genau dort stehen.
 */
export function endAnschlag(deck: { links: number; breite: number },
                            seite: "links" | "rechts"): Anschlag {
  return seite === "links"
    ? { von: -Infinity, bis: deck.links, hoehe: Infinity }
    : { von: deck.links + deck.breite, bis: Infinity, hoehe: Infinity };
}

/**
 * WIE WEIT DIE BALLMITTE VOM ANSCHLAG BLEIBT, waagerecht am Deck gemessen.
 *
 * Ist der Anschlag mindestens so hoch wie der Ball dick bis zur Mitte,
 * beruehrt er ihn mit der Flanke: r. Ist er niedriger, beruehrt er ihn mit
 * seiner oberen Kante, und die sitzt naeher an der Mitte: Die Mitte liegt
 * r ueber dem Deck, die Kante `hoehe` - der Rest ist Pythagoras.
 */
export function abstand(r: number, hoehe: number): number {
  return hoehe >= r ? r : Math.sqrt(2 * r * hoehe - hoehe * hoehe);
}

/**
 * BIS ZU WELCHER NEIGUNG HAELT EIN ANSCHLAG den Ball, der an ihm lehnt?
 *
 * Der Ball kippt ueber die Kante, sobald die Schwerkraft durch seine Mitte
 * an der Kante vorbeizeigt: wenn tan(Neigung) groesser wird als
 * abstand / (r - hoehe). Das ist acos((r - hoehe) / r). Ab hoehe = r ist es
 * eine Wand: 90 Grad.
 */
export function kippWinkel(r: number, hoehe: number): number {
  return hoehe >= r ? Math.PI / 2 : Math.acos((r - hoehe) / r);
}

/**
 * DIE LEISTE, die einen Ball auf einem drehenden Deck haelt.
 *
 * Entschieden am 18.12. (Eigner): Ball 58,5 soll nicht zum Scharnier
 * rollen, wenn die Klappe aufgeht, sondern bleiben, wo er liegt - "eine
 * Leiste am Deck, an der er festhaengen bleibt". Die Leiste sitzt an der
 * TALSEITE des Balls, also zum gelagerten Ende hin, und beruehrt ihn
 * schon, wenn die Klappe zu ist: Er hat keinen Anlauf, nichts prallt.
 *
 * WARUM 16 PX HOCH (der Ball hat r = 16,8):
 *   Ruhig betrachtet haelt eine Leiste bis kippWinkel. Die Klappe steht
 *   offen 72 Grad (BRUECKE_WINKEL); das schafft ab 11,6 px Hoehe
 *   (r (1 - cos 72)), mit 12 px bis 73,4 Grad - knapp.
 *   Aber die Klappe steht nicht ruhig. weich() bremst den Schwenk am Ende
 *   mit 6 * 72 Grad / 1,2 s^2 = 5,2 rad/s^2 ab; 120 px vom Scharnier sind
 *   das 628 px/s^2 vom Deck weg, und senkrecht drueckt die Schwerkraft bei
 *   72 Grad nur noch mit 2000 cos 72 = 618 px/s^2 aufs Deck. Im Augenblick
 *   des Anschlags (und noch einmal, wenn die Klappe zu fallen beginnt) ist
 *   der Ball also fast gewichtslos gegen das Deck - und eine niedrige
 *   Leiste haelt ihn dann nicht. Durchgerechnet als starre Hohlkugel, die
 *   um die Leistenkante kippt, einen ganzen Zyklus lang: Mit 12, 13 und
 *   14 px rollt er darueber, mit 15 px hebt er sich 4,4 px, mit 16 px
 *   0,3 px, mit 16,8 (= r) gar nicht. 16 ist die niedrigste ganze Hoehe,
 *   bei der ein echter Ball dort bliebe, ohne sichtbar zu wackeln.
 *   Gerechnet wird dieser Ruck hier NICHT (siehe oben, "Bewusst nicht
 *   gerechnet") - die Hoehe ist so gewaehlt, dass es nicht noetig ist.
 *
 * 10 px breit, gut so breit wie ein Gelaenderpfosten der Klappe, aus dessen
 * Holz sie im Atlas geschnitten ist (kulisse-bauen.mjs).
 *
 * Gemessen wird bis zur AUSSENKANTE DES DUNKLEN UMRISSES, nicht bis zum
 * weissen Aufkleberrand darum. Der Rand steht vor dem weissen Grund des
 * Gelaenders und ist dort unsichtbar; zaehlte er mit, laege der Ball fuer
 * das Auge 3 px vor der Leiste in der Luft - ausprobiert am 18.12., bei
 * offener Klappe sah er aus, als schwebe er ueber ihr. Der Ball dagegen
 * zaehlt mit seinem Rand, der ist 0,8 px schmal.
 */
export const LEISTE = { hoehe: 16, breite: 10 } as const;

/** Die Leiste fuer einen Ball, der bei u liegt, zur Seite `tal` hin. */
export function leisteAn(u: number, r: number, tal: "links" | "rechts"): Anschlag {
  const d = abstand(r, LEISTE.hoehe);
  return tal === "links"
    ? { von: u - d - LEISTE.breite, bis: u - d, hoehe: LEISTE.hoehe }
    : { von: u + d, bis: u + d + LEISTE.breite, hoehe: LEISTE.hoehe };
}

/**
 * Wie stark ein Ball am Gefaelle beschleunigt, als Anteil von g sin(Winkel).
 *
 * Ein rollender Koerper steckt einen Teil der Lageenergie in seine
 * Drehung: a = g sin(a) / (1 + I / (m r^2)). Ein Fussball ist eine duenne
 * Hohlkugel, I = 2/3 m r^2, also 3/5. (Eine Vollkugel waere 5/7, ein
 * gleitender Klotz 1 - der Unterschied ist sichtbar: Mit 3/5 erreicht
 * Ball 58,5 den Anschlag am Scharnier 0,87 s nach Schwenkbeginn mit
 * 408 px/s, mit 1 schon nach 0,75 s mit 490 px/s.)
 */
export const ROLL_ANTEIL = 3 / 5;

/** Ein Punkt im Rahmen der Unterlage -> Welt. */
export function inWelt(lage: Lage, u: number, v: number): { x: number; y: number } {
  const c = Math.cos(lage.winkel), s = Math.sin(lage.winkel);
  return { x: lage.x + c * u - s * v, y: lage.y + s * u + c * v };
}

/** Ein Punkt der Welt -> Rahmen der Unterlage. */
export function imRahmen(lage: Lage, x: number, y: number): { u: number; v: number } {
  const c = Math.cos(lage.winkel), s = Math.sin(lage.winkel);
  const dx = x - lage.x, dy = y - lage.y;
  return { u: c * dx + s * dy, v: -s * dx + c * dy };
}

/** Sichtbare Oberflaeche bei u; NaN neben dem Deck. */
export function deckOben(deck: Deck, u: number): number {
  if (u < deck.links || u > deck.links + deck.breite) return NaN;
  if (typeof deck.oben === "number") return deck.oben;
  const i = Math.min(deck.oben.length - 1, Math.floor(u - deck.links));
  return deck.oben[i] ?? NaN;
}

/**
 * WO LIEGT DIE MITTE EINES BALLS, der bei u auf dem Deck ruht?
 *
 * Ein Kreis auf einer unebenen Linie sitzt auf ihrem hoechsten Punkt unter
 * ihm - nicht zwingend genau unter seiner Mitte. Gerechnet wird darum je
 * Spalte unter dem Kreis, wie hoch die Mitte stehen muesste, damit er
 * diese Spalte gerade beruehrt; die hoechste dieser Lagen gilt (in v also
 * die kleinste). Auf einem flachen Deck ist das einfach oben - r.
 *
 * Spalten neben dem Deck zaehlen nicht: Ueber die Kante haengen darf er,
 * das ist eine Frage der Fuss-Auflage, nicht der Hoehe.
 */
export function ruhelage(deck: Deck, u: number, r: number): number {
  if (typeof deck.oben === "number") return deck.oben - r;
  let mitte = Infinity;
  const von = Math.max(0, Math.floor(u - r - deck.links));
  const bis = Math.min(deck.oben.length - 1, Math.ceil(u + r - deck.links));
  for (let i = von; i <= bis; i++) {
    const du = deck.links + i + 0.5 - u;
    if (Math.abs(du) >= r) continue;
    const v = deck.oben[i]! - Math.sqrt(r * r - du * du);
    if (v < mitte) mitte = v;
  }
  return Number.isFinite(mitte) ? mitte : NaN;
}

/**
 * LIEGT EIN BALL AUF DIESEM DECK? Wenn ja: bei welchem u.
 *
 * Abgeleitet aus der Lage, nicht aus einer Liste: Wer einen Ball auf einen
 * neuen Kahn legt, muss nichts eintragen. Er liegt auf, wenn seine Mitte
 * ueber dem Deck ist und sein Fuss zwischen Koerperoberkante und sichtbarer
 * Oberflaeche sitzt, mit HOECHSTE_LUFT Spiel (R4). Beides zaehlt, weil die
 * Leveldaten Baelle bisher auf den KOERPER gelegt haben - der Ball am Bug
 * sass 0,5 px ueber dem Koerper und 14 px ueber der Bordwand.
 */
export function liegtAuf(deck: Deck, lage: Lage, x: number, y: number, r: number): number | null {
  const { u, v } = imRahmen(lage, x, y);
  if (u < deck.links || u > deck.links + deck.breite) return null;
  const fuss = v + r;
  const sichtbar = ruhelage(deck, u, r) + r;
  if (!Number.isFinite(sichtbar)) return null;
  const hoch = Math.min(deck.koerper, sichtbar) - HOECHSTE_LUFT;
  const tief = Math.max(deck.koerper, sichtbar) + HOECHSTE_LUFT;
  return fuss >= hoch && fuss <= tief ? u : null;
}

/**
 * EIN TAKT ROLLEN auf einem Deck, das um `winkel` geneigt ist.
 *
 * Die Hangabtriebskraft entlang u ist g sin(winkel): Die Klappe hebt ihr
 * freies Ende (Winkel negativ), also rollt der Ball zum Scharnier (u
 * faellt). Auf einem waagerechten Deck - dem Kahn, der geschlossenen
 * Klappe - ist sin 0 = 0, und es rollt nichts. Erst die Geschwindigkeit,
 * dann der Ort (semi-implizit), wie Arcade es auch tut.
 *
 * AN EINEM ANSCHLAG IST SCHLUSS - am gelagerten Ende wie an einer Leiste,
 * dieselbe Regel. Der Ball rollt, bis er ihn beruehrt (`abstand`), und
 * prallt ab wie jeder Ball im Spiel, mit BALL_ABPRALL. Ohne Leiste kam
 * Ball 58,5 mit rund 400 px/s am Scharnier an, sprang 27 px zurueck den
 * Hang hinauf, dann 9, dann 3 - und lag. Ohne Abprall blieb er aus vollem
 * Lauf auf den Pixel stehen; das sah aus wie ein Magnet, nicht wie ein
 * Ball. Ueber einen Anschlag hinweg kippt er hier nie: Wo einer steht, muss
 * er hoch genug sein (kippWinkel, LEISTE).
 *
 * Warum nicht einfach herunterrollen lassen, wie es die Schwerkraft
 * wollte? Ausprobiert am 18.12.: Ball 58,5 erreicht das Scharnier 0,9 s
 * nach Schwenkbeginn mit 440 px/s, faellt aufs Ufer, rollt bis an die
 * Buelte, prallt zurueck und liegt 7,5 s nach Levelstart im Kanal. Die
 * Klappe geht zum ersten Mal nach 4 s auf - kein Spieler ist dann schon
 * da. Das Level baute sich selbst ab, und Platin war in jedem Lauf
 * verloren, bevor jemand den Ball gesehen hatte. Genau das verbietet die
 * Regel, nach der liegende Baelle schlafen (szene-probe.ts, ballWecken):
 * Geweckt wird ein Ball durch etwas, das ihn anfasst - nicht durch die
 * Welt allein.
 */
export function rollen(deck: Deck, u: number, vu: number, winkel: number, dt: number,
                       r: number): { u: number; vu: number } {
  let vu2 = vu + ROLL_ANTEIL * SCHWERKRAFT * Math.sin(winkel) * dt;
  let u2 = u + vu2 * dt;
  // Gefragt wird, auf welcher Seite er VOR dem Takt lag: Ein Anschlag
  // haelt von beiden Seiten, aber nur gegen den, der von dort kommt. Ein
  // Hauch Spiel, weil ein Ball, der genau anliegt (leisteAn), sonst durch
  // eine Rundung von 1e-14 auf der falschen Seite stuende.
  const SPIEL = 1e-6;
  for (const a of deck.anschlaege) {
    const d = abstand(r, a.hoehe);
    if (u >= a.bis + d - SPIEL && u2 < a.bis + d) { u2 = a.bis + d; vu2 = abprall(vu2); }
    if (u <= a.von - d + SPIEL && u2 > a.von - d) { u2 = a.von - d; vu2 = -abprall(vu2); }
  }
  return { u: u2, vu: vu2 };
}

/**
 * Wie schnell er vom Anschlag zurueckkommt - und wann er einfach liegt.
 *
 * Unter RUHT_UNTER gilt er als liegend. Sonst prallte ein Ball, den die
 * Schwerkraft jeden Takt gegen den Anschlag drueckt, ewig um Zehntelpixel
 * hin und her, und seine Drehung zitterte mit.
 */
function abprall(v: number): number {
  const zurueck = Math.abs(v) * BALL_ABPRALL;
  return zurueck < RUHT_UNTER ? 0 : zurueck;
}

/**
 * Langsamer als das, rollt ein Ball nicht mehr, er liegt (px/s). Dieselbe
 * Schwelle, an der die Szene einen Gegnerball "ausgerollt" nennt
 * (szene-probe.ts, Ausmisten).
 */
export const RUHT_UNTER = 12;

/**
 * Ist der Beruehrpunkt ueber das FREIE Ende gerollt? Dann ist der Ball
 * nicht mehr Kind seiner Unterlage.
 */
export function abgerollt(deck: Deck, u: number): boolean {
  return u < deck.links || u > deck.links + deck.breite;
}

/**
 * MIT WELCHER GESCHWINDIGKEIT VERLAESST ER DIE UNTERLAGE?
 *
 * Seine eigene am Deck entlang plus die, mit der sich sein Platz auf der
 * Unterlage gerade durch die Welt bewegt (gerechnet aus zwei Lagen, so
 * gilt es fuer Schieben wie fuer Drehen). Sonst stuende ein Ball, der von
 * einem fahrenden Kahn rollt, im ersten Augenblick still in der Luft.
 */
export function abwurf(vorher: Lage, jetzt: Lage, u: number, v: number, vu: number,
                       dt: number): { vx: number; vy: number } {
  const a = inWelt(vorher, u, v), b = inWelt(jetzt, u, v);
  return {
    vx: vu * Math.cos(jetzt.winkel) + (dt > 0 ? (b.x - a.x) / dt : 0),
    vy: vu * Math.sin(jetzt.winkel) + (dt > 0 ? (b.y - a.y) / dt : 0),
  };
}
