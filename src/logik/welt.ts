/**
 * DIE REGELN DER WELT - ohne Phaser, ohne Zeichnen, ohne Zustand.
 *
 * Alles hier ist eine Funktion von Zahlen auf Zahlen. Die Klappbruecke
 * weiss nicht, dass sie ein Sprite ist; sie weiss nur, wie weit sie zu
 * einem Zeitpunkt offen steht. Damit laesst sich jede dieser Regeln an
 * einem Schreibtisch nachrechnen, statt sie im laufenden Spiel zu erraten
 * ([ADR 0006](../../decisions/0006-phaser-statt-eigenbau.md)).
 */
import * as W from "./werte.js";

/** Ein waagerechter Abschnitt des Levels, in Kacheln. */
export type Spanne = { von: number; bis: number };

/**
 * Faellt der Wolf ins Wasser?
 *
 * Gefragt wird nach den FUESSEN, nicht nach der Mitte - sonst zaehlt ein
 * Sprung ueber eine schmale Stelle als Sturz, obwohl die Pfoten nie nass
 * geworden sind. Und erst ein Stueck UNTER der Oberflaeche, damit ein Satz
 * dicht ueber dem Wasser noch erlaubt ist.
 */
export function imWasser(
  fussX: number, fussY: number, kanaele: Spanne[], wasserY: number,
): boolean {
  if (fussY < wasserY + W.WASSER_TIEFE) return false;
  const x = fussX / W.KACHEL;
  return kanaele.some((k) => x > k.von && x < k.bis);
}

// --- Klappbruecke --------------------------------------------------------

/**
 * Wie weit steht die Klappe offen? 0 = flach und begehbar, 1 = ganz oben.
 *
 * Der Zyklus ist bewusst unsymmetrisch: Die Bruecke steht LANG zu und nur
 * kurz offen. Eine Bruecke, die haelftig offen ist, laesst sich nicht
 * lesen - man wartet, ohne zu wissen, worauf.
 */
export function klappeAuf(t: number): number {
  const zyklus = W.BRUECKE_ZU + W.BRUECKE_SCHWENK + W.BRUECKE_OFFEN + W.BRUECKE_SCHWENK;
  let s = t % zyklus;
  if (s < W.BRUECKE_ZU) return 0;
  s -= W.BRUECKE_ZU;
  if (s < W.BRUECKE_SCHWENK) return weich(s / W.BRUECKE_SCHWENK);
  s -= W.BRUECKE_SCHWENK;
  if (s < W.BRUECKE_OFFEN) return 1;
  return weich(1 - (s - W.BRUECKE_OFFEN) / W.BRUECKE_SCHWENK);
}

/**
 * Traegt die Klappe gerade?
 *
 * Nicht "auf == 0", sondern eine Schwelle: Die letzten Grad vor dem
 * Anschlag sind flach genug zum Stehen, und wer in dem Augenblick
 * herunterfaellt, in dem die Bruecke sich zu heben BEGINNT, empfindet das
 * zu Recht als unfair. Das Schliessen hingegen soll sofort tragen.
 */
export function klappeTraegt(auf: number): boolean {
  return auf < W.BRUECKE_TRAEGT_BIS;
}

/** Eine Bewegung, die nicht ruckartig anfaengt und nicht ruckartig aufhoert. */
function weich(p: number): number {
  const q = Math.min(1, Math.max(0, p));
  return q * q * (3 - 2 * q);
}

// --- Torfkahn ------------------------------------------------------------

/**
 * Wo liegt der Kahn? Er treibt zwischen zwei Punkten hin und her.
 *
 * Auch hier weich an den Enden - ein Boot, das an der Umkehr abrupt die
 * Richtung wechselt, sieht aus wie ein Fahrstuhl.
 */
export function kahnX(t: number, von: number, bis: number): number {
  const strecke = bis - von;
  const dauer = Math.abs(strecke) / W.KAHN_TEMPO;
  const p = (t % (dauer * 2)) / dauer;
  return von + strecke * (p < 1 ? weich(p) : weich(2 - p));
}

// --- Die Flanke ------------------------------------------------------------

/**
 * MIT WELCHEM AUFWAERTSSTOSS KOMMT DER BALL AUF KOPFHOEHE AN?
 *
 * Eine Flanke mit festem Hub ist ein Lupfer: 430 px/s Stoss ergeben bei
 * 2000 px/s² Schwerkraft ganze 46 Punkte Scheitelhoehe - der Ball ist
 * nach zwei Kacheln wieder unten. Darunter kann sich niemand ducken.
 *
 * Statt die Zahl groesser zu raten, wird sie ausgerechnet: Bei fester
 * Waagerechtgeschwindigkeit steht die Flugzeit fest, und damit auch der
 * Stoss, der den Ball genau am Ziel auf der gewuenschten Hoehe ankommen
 * laesst. Der Fuchs zielt also - und wer stehen bleibt, kriegt ihn.
 *
 * Negativ ist nach oben, wie ueberall hier.
 */
export function flankenHub(
  dx: number, dy: number, tempo: number, schwerkraft: number, hoechstens: number,
): number {
  const t = Math.max(0.12, Math.abs(dx) / tempo);
  const hub = -(dy - 0.5 * schwerkraft * t * t) / t;
  // Nach oben begrenzt, damit aus grosser Ferne kein Mondschuss wird.
  return Math.max(-hoechstens, Math.min(0, -hub));
}

// --- Rueckstoss nach einem Treffer -----------------------------------------

/**
 * Ein fester Koerper, so weit die Regel ihn braucht: links, rechts, Oberkante
 * (Bildpunkte, y nach unten) und ob er gerade traegt. Ein StaticBody von
 * Arcade passt so, wie er ist - die Regel selbst kennt Phaser nicht.
 */
export type Traeger = { readonly x: number; readonly right: number; readonly y: number; readonly enable: boolean };

/**
 * Wie weit eine Oberkante ueber der Sohle liegen darf und trotzdem als Grund
 * unter dem Wolf zaehlt. Arcade trennt auf Bruchteile eines Bildpunkts genau,
 * aber nicht auf null - ein paar Bildpunkte Luft, mehr nicht. Was hoeher
 * liegt, ist eine Wand, und gegen die stoesst er ohnehin.
 */
export const GRUND_SPIEL = 4;

/**
 * Liegt unter der Strecke `von`..`bis` (Bildpunkte) irgendetwas, das traegt -
 * in beliebiger Tiefe? Fuer einen einzelnen Punkt sind `von` und `bis` gleich.
 *
 * Beliebig tief mit Absicht: Eine Stufe hinab (von der Moortreppe auf die
 * Stufe darunter) ist kein Abgrund. Abgrund ist nur, wo unten GAR NICHTS
 * liegt: Wasser, ein Loch, der Rand der Welt.
 */
export function grundUnter(von: number, bis: number, fuss: number, traeger: Iterable<Traeger>): boolean {
  for (const t of traeger)
    if (t.enable && t.x <= bis && t.right >= von && t.y >= fuss - GRUND_SPIEL) return true;
  return false;
}

/**
 * DER RUECKSTOSS ENDET AN DER KANTE (ADR 0073).
 *
 * Ein Treffer kostet weiter fuenf Punkte, eine Karte und eine halbe Sekunde
 * Taumeln ohne Steuerung. Aber der Stoss traegt den Wolf nicht mehr von
 * festem Grund ueber die Kante ins Wasser: Wo er getragen wird und der
 * naechste Schritt ueber nichts fuehrt, bleibt er stehen.
 *
 *   getragen    er steht, oder unter irgendeinem Teil seines Koerpers liegt
 *               Grund (auch im Flug: er landet gerade am Ufer)
 *   grundDort   unter seiner Mitte nach diesem Schritt liegt Grund
 *
 * Gemessen wird an der Mitte, nicht an der Koerperkante: So bleibt er mit
 * halbem Koerper auf dem Ufer stehen, statt mit einer Zehe daran zu haengen.
 * Haelt die Regel ihn an, waehrend seine Mitte schon ueber dem Wasser ist,
 * faellt er senkrecht - auf das Stueck Ufer, ueber dem er noch ist.
 *
 * Wer ganz ueber dem Wasser ist (ein Treffer mitten im Sprung), fliegt wie
 * vorher - der Stoss kann ihn dann sogar zurueck ans Ufer tragen, und das
 * soll er auch weiter duerfen.
 */
export function rueckstossAnDerKante(vx: number, getragen: boolean, grundDort: boolean): number {
  return getragen && !grundDort ? 0 : vx;
}
