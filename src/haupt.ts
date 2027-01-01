// Zuerst: Die Startwache muss stehen, bevor irgendein anderes Modul laeuft und scheitern kann.
import { kontextBewachen } from "./spiel/start-wache.js";
import Phaser from "phaser";
import * as W from "./logik/werte.js";
import { levelEintrag } from "./logik/level-liste.js";
import { bauplanAusAdresse } from "./spiel/bauplan-laden.js";
import { sichtbarAusAdresse } from "./spiel/levelmaker-ablage.js";
import { bildBreite } from "./logik/bildformat.js";
import { SzeneAuswahl } from "./spiel/szene-auswahl.js";
import { SzeneFanshop } from "./spiel/szene-fanshop.js";
import { SzeneMenue } from "./spiel/szene-menue.js";
import { SzeneProbe } from "./spiel/szene-probe.js";
import { SzeneBestenliste } from "./spiel/szene-bestenliste.js";
import { SzenePause } from "./spiel/szene-pause.js";
import { SzeneQuiz } from "./spiel/szene-quiz.js";
import { bestenlisteDa } from "./spiel/lauf-ablage.js";
import { vollbildBeimErstenTippen } from "./spiel/vollbild.js";
import { appVorbereiten } from "./spiel/app.js";
import { eingabeartBeobachten } from "./spiel/eingabeart.js";
import { eingabeBewachen } from "./spiel/eingabe-quellen.js";
import { drehHinweisEinbauen } from "./spiel/dreh-hinweis.js";
import { adressenEinsetzen } from "./spiel/dateien.js";
import { kulisseZusammenfuehren } from "./spiel/laden.js";
import { scharfZeichnen, texteScharf } from "./spiel/aufloesung.js";
import { namenPruefen } from "./spiel/betreiber-ablage.js";
import { beiAenderung } from "./spiel/abgleich-ablage.js";
import { statistikStarten } from "./spiel/statistik-ablage.js";

/**
 * Ohne Angabe beginnt das Spiel mit dem Hauptmenue (ADR 0045). `?level=<name>`
 * fuehrt direkt ins Level - so starten alle Messwerkzeuge (mess-chrome.mjs).
 * `&spieler=2` spielt es zu zweit (ADR 0049). Phaser startet die erste Szene
 * der Liste von selbst.
 */
const adresse = new URLSearchParams(location.search);
// Nur in der Entwicklung: `?bauplan=<name>` spielt ein Level aus einem Bauplan (ADR 0094). Im Bau faellt der Zweig weg.
const bauplanLevel = import.meta.env.DEV ? bauplanAusAdresse(adresse) : null;
const direkt = levelEintrag(bauplanLevel ?? adresse.get("level"));
const spieler = adresse.get("spieler") === "2" ? 2 : 1;
// Der Levelmaker ist fuer alle da (ADR 0104): `?levelmaker=aus` blendet seine Kachel auf diesem Geraet aus, `?levelmaker` holt sie zurueck.
sichtbarAusAdresse(adresse);

// Als App: erkennen, ob sie es schon ist, die Installation abfangen, Service Worker (ADR 0079).
// Vor allem anderen, sonst ist die Meldung des Browsers vielleicht schon vorbei.
appVorbereiten();
// Jede Datei unter ihrer ausgelieferten Adresse (WebP, Fingerabdruck; ADR 0056).
adressenEinsetzen();
// Texte in der Aufloesung des Bildschirms, nicht der Spielpixel (ADR 0057).
texteScharf();
// Namen vom Betreiber pruefen (Signatur, ADR 0103): jetzt und nach jedem Abgleich. Wartet nicht.
void namenPruefen();
beiAenderung(() => void namenPruefen());
// Die anonymen Zaehler (ADR 0103): abgeschlossene Tage senden, wenn "Online" an ist. Wartet nicht.
statistikStarten();

/**
 * Die Schwerkraft steht hier auf 0: Sie wird in der Szene je Bild gesetzt,
 * damit der Fall schwerer wiegen kann als der Stieg (siehe FALL_FAKTOR).
 * Arcade kann das nicht von sich aus.
 */
const spiel = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "spiel",
  width: bildBreite(innerWidth, innerHeight),
  height: W.BILD.hoehe,
  backgroundColor: "#8fc5e8",
  pixelArt: false,
  // Mipmaps fuer jede Textur mit Zweierpotenz-Kanten (WebGL 1 kann es nur dort):
  // Das sind genau die, die das Menue stark verkleinert zeigt - wolf-titel und
  // das Kulissenpaket "menue" (ADR 0057). Alle anderen bleiben, wie sie waren.
  render: { mipmapFilter: "LINEAR_MIPMAP_LINEAR" },
  // Mittig stellt das Raster in index.html (#spiel). Phasers eigene Mitte kam bis zum 28.12.2026
  // dazu und rueckte das Bild doppelt: hochkant auf dem Handy weit unter die Mitte.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.NO_CENTER },
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: 0 }, debug: false } },
  // Vier Finger zugleich, von Anfang an. Phaser kennt sonst nur EINEN: Lag der
  // Handballen schon auf dem Tablet, ging der Tipp des Fingers im Menue verloren.
  // (Die Touch-Knoepfe im Level legten bisher erst dort weitere Zeiger an.)
  input: { activePointers: 4 },
  // Kein "Phaser v4 ..." in der Konsole der ausgelieferten Seite (ADR 0070).
  banner: import.meta.env.DEV,
  // Die Pause steht hinten: Sie liegt ueber dem Level und wird nie von selbst gestartet (ADR 0069).
  scene: direkt ? [new SzeneProbe(direkt.name, spieler), new SzeneAuswahl(), new SzeneMenue(), new SzeneFanshop(), new SzenePause(), new SzeneQuiz()]
    : [new SzeneMenue(), new SzeneAuswahl(), new SzeneProbe(), new SzeneFanshop(),
       // Die weltweite Bestenliste nur im Bau, der sie hat (VITE_BESTENLISTE, ADR 0060).
       ...(bestenlisteDa() ? [new SzeneBestenliste()] : []), new SzenePause(), new SzeneQuiz()],
});

kulisseZusammenfuehren(spiel);
// Ein verlorener WebGL-Kontext (wenig Grafikspeicher) haengt das Spiel stumm auf: dann der Fehlerzustand.
spiel.events.once(Phaser.Core.Events.READY, () => kontextBewachen(spiel.canvas));
// So viele Bildpunkte, wie der Bildschirm hat - die Spielpixel bleiben, wie sie sind (ADR 0057).
spiel.events.once(Phaser.Core.Events.READY, () => scharfZeichnen(spiel));

/**
 * Breiter, wenn das Fenster es ist (Handy quer, siehe logik/bildformat.ts), auch
 * wenn es sich spaeter dreht oder ins Vollbild geht. Die Szenen hoeren auf das
 * resize-Ereignis des Scale Managers und ruecken ihre Anzeigen nach.
 */
addEventListener("resize", () => {
  const b = bildBreite(innerWidth, innerHeight);
  if (b !== spiel.scale.width) spiel.scale.setGameSize(b, W.BILD.hoehe);
});
vollbildBeimErstenTippen();
eingabeartBeobachten();
// Kein Finger und keine Taste bleibt gedrueckt, wenn ihr Loslassen verloren geht (Bildschirm aus).
eingabeBewachen(spiel);
// Hochkant auf dem Handy: ein Handy, das sich quer dreht (ADR 0068).
drehHinweisEinbauen();

/**
 * Nur im Entwicklungslauf: Das Spiel haengt am Fenster, damit sich Sprunghoehe,
 * Sprungweite und Bremswege messen statt schaetzen lassen. Im gebauten Spiel
 * ist dieser Zweig weg - Vite entfernt ihn samt Bedingung.
 */
// NICHT "spiel" nennen: Der Browser legt fuer jedes id-Attribut ein
// gleichnamiges globales Objekt an, und <div id="spiel"> war schneller.
if (import.meta.env.DEV) (globalThis as unknown as { messhaken: Phaser.Game }).messhaken = spiel;

/**
 * Das Debug-Menue (F2) - ebenfalls nur im Entwicklungsbau. Dynamisch
 * geladen: Im Bau ist die Bedingung falsch, der Zweig faellt weg und mit
 * ihm das ganze Modul samt seinem Chunk.
 */
if (import.meta.env.DEV)
  void import("./spiel/debug-menue.js").then((m) => m.debugMenueEinbauen(spiel));

/** Pruefhaken fuer Online zu zweit (werkzeug/fern-pruefen.mjs) - nur im Entwicklungsbau und nur mit Treff. */
if (import.meta.env.DEV && import.meta.env.VITE_TREFF_DIENST)
  void import("./spiel/fern-spiel.js").then((m) => m.fernHakenEinbauen(spiel));
