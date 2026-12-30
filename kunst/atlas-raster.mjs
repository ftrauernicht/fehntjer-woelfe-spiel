/**
 * DAS RASTER DES WOLF-ATLAS - an einer Stelle, weil es zwei Werkzeuge brauchen.
 *
 * werkzeug/atlas.mjs zeichnet daraus den Atlas, werkzeug/fanshop-atlas.mjs die
 * Karten fuer den Fanshop (ADR 0048). Die Karten muessen Bildpunkt fuer
 * Bildpunkt auf dem Atlas liegen. Stuende der Ausschnitt oder die Bildzahl in
 * beiden Werkzeugen, liefen sie beim ersten Nachstellen auseinander, und ein
 * umgefaerbter Wolf bekaeme ein Fell, das neben ihm her laeuft.
 *
 * Alle Masse stammen aus ADR 0013 und sind dort begruendet.
 */
import { ANIMATIONEN } from "./animationen.mjs";

/** Scheitel bis Sohle im Rig. Gemessen, nicht geschaetzt. @see ADR 0013 */
export const STAND_IM_RIG = 731;
/** Spielpixel im Stand. @see ADR 0013 */
export const STAND_IM_SPIEL = 96;
/** Doppelt rendern, im Spiel halb anzeigen - sonst ist der Wolf auf
 *  hochaufloesenden Bildschirmen weich. */
export const ZOOM = 2;

/**
 * Der Bildausschnitt, in Rig-Koordinaten.
 *
 * Gemessen ueber ALLE dreizehn Animationen: x -34..619, y -65..821.
 * Oben ragt `abdruck` heraus (die Streckung beim Absprung), unten `gehen`
 * und `landung`. Plus sechs Pixel Luft, damit kein Saum am Rand klebt.
 *
 * Jedes Bild benutzt DENSELBEN Ausschnitt. Das ist der ganze Trick: Die
 * Figur liegt dadurch in allen 160 Bildern an derselben Stelle, und der
 * Sprite zappelt beim Animationswechsel nicht.
 */
export const AUSSCHNITT = { x: -40, y: -71, breite: 666, hoehe: 899 };

/** Bodenkontakt im Stand, in Rig-Koordinaten. @see ADR 0013 */
export const SOHLE_Y = 779;
/** Mitte der Standflaeche (wo die Schuhe aufsetzen), in Rig-Koordinaten. */
export const SOHLE_X = 363;

/**
 * Wie viele Bilder je Animation.
 *
 * Die Zahl haengt daran, WIE VIEL sich bewegt, nicht wie lange es dauert.
 * RUHIGE BEWEGUNG BRAUCHT NICHT WENIGER BILDER. Hier stand einmal das
 * Gegenteil, und `idle` lief mit 4,4 Bildern je Sekunde: Am Schwanz sah der
 * Betreiber jeden Sprung. Seitdem mindestens 16 je Sekunde, im Lauf 30.
 * Nach oben begrenzt das Blatt: 4096 Punkte Hoehe, das sind 17 Zeilen.
 *
 * Diese Werte sind ein Anfang. Sie werden am laufenden Spiel nachgestellt,
 * nicht an dieser Tabelle - genau wie die Zeiten selbst (ADR 0010).
 */
export const BILDER = {
  idle: 72, gehen: 18, rennen: 16,
  hocke: 4, ducken: 7, abdruck: 4, scheitel: 6, fallen: 8, landung: 5, schuss: 12, autsch: 10, jubel: 18,
  fragen: 38, uhr: 61, strecken: 35, "fuss-wippen": 32, umsehen: 38,
  // 27, nicht mehr: Damit fuellt winken die vier freien Plaetze der letzten
  // Zeile und genau eine neue Zeile (180 + 27 = 9 x 23). 16,9 Bilder je Sekunde.
  winken: 27,
};

export const MASZ = (STAND_IM_SPIEL / STAND_IM_RIG) * ZOOM;
export const BREITE = Math.round(AUSSCHNITT.breite * MASZ);
export const HOEHE = Math.round(AUSSCHNITT.hoehe * MASZ);

/**
 * Bei einer SCHLEIFE ist das letzte Bild dasselbe wie das erste - es wird
 * weggelassen, sonst stockt der Zyklus eine Bildlaenge lang. Bei einer
 * EINMALIGEN Animation gehoert das Schlussbild dazu, denn dort steht die
 * Figur danach.
 */
export function zeiten(anim, n) {
  const t = [];
  for (let i = 0; i < n; i++) t.push(anim.schleife ? i / n : i / (n - 1));
  return t;
}

/**
 * WAS DAS SPIEL ZEIGT - nur das kommt in den Atlas (ADR 0056).
 *
 * fragen, uhr, strecken, fuss-wippen und umsehen sind abgenommen
 * (ADR 0012), aber keine Szene spielt sie: Die Spiellogik waehlt zwischen
 * Stand, Gehen, Rennen, Sprung, Landung, Ducken, Schuss, Autsch und Jubel
 * (logik/bewegung.ts, szene-probe.ts). Sie waren 204 der 384 Bilder - mehr
 * als die Haelfte des Atlas, die jedes Kind herunterlud und keines sah, und
 * mehr als die Haelfte jeder umgefaerbten Fanshop-Textur im Speicher.
 * Sie bleiben im Rig und in der Animations-Schau. Wer eine davon ins Spiel
 * holt, traegt sie hier ein.
 *
 * `winken` zeigt bisher nur die Ersteinrichtung, und zwar aus einem eigenen
 * kleinen Blatt (wolf-winken, werkzeug/atlas.mjs) - das Menue wartet nicht auf
 * den ganzen Atlas. Im Atlas steht es trotzdem: Nur was hier steht, bekommt
 * Fanshop-Karten und eine Kopfmatrix je Bild (werkzeug/fanshop-atlas.mjs), und
 * ein Winken, das im eigenen Look oder mit Kappe nicht geht, waere nur halb da.
 * Das kostet eine Zeile im Blatt (236 px Hoehe).
 */
export const IM_SPIEL = ["idle", "gehen", "rennen", "hocke", "ducken", "abdruck", "scheitel",
  "fallen", "landung", "schuss", "autsch", "jubel", "winken"];

/** Die Animationen des Atlas, in Blattreihenfolge. */
export const atlasAnimationen = () => Object.entries(ANIMATIONEN).filter(([name]) => IM_SPIEL.includes(name));

/** Jedes Bild des Atlas, in Blattreihenfolge: Name, Animation, Zeitpunkt, Schluessel. */
export function auftraege() {
  const auftrag = [];
  for (const [name, anim] of atlasAnimationen()) {
    const n = BILDER[name];
    if (!n) throw new Error(`Keine Bildzahl fuer "${name}" - BILDER in kunst/atlas-raster.mjs ergaenzen`);
    for (const [i, t] of zeiten(anim, n).entries())
      auftrag.push({ name, anim, i, t, schluessel: `${name}-${String(i).padStart(2, "0")}` });
  }
  return auftrag;
}

/**
 * Spalten so, dass das Blatt unter 4096 px breit bleibt - darunter kann
 * jede Grafikkarte der letzten zehn Jahre es als eine Textur halten.
 */
export const SPALTEN = Math.max(1, Math.floor(4096 / BREITE));

/** Wo Bild Nummer k im Blatt liegt. */
export const kachel = (k) => ({ links: (k % SPALTEN) * BREITE, oben: Math.floor(k / SPALTEN) * HOEHE });
