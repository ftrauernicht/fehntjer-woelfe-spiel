/**
 * Die ganze Kette von den Vorlagen bis zur fertigen Figur.
 *
 * WARUM ES DAS GIBT
 *
 * Die Schritte haben Stellschrauben, und die sind NICHT fuer alle Vorlagen
 * gleich. Wer sie beim Aufruf von Hand eintippt, trifft beim naechsten Mal
 * andere Werte und wundert sich ueber ein anderes Ergebnis. Hier stehen
 * sie an einer Stelle, mit der Messung daneben.
 *
 *   npm run figur
 *
 * REIHENFOLGE IST PFLICHT
 *
 * `teile-mischen` kopiert zuerst ALLE Teile aus kunst/teile-rig nach
 * kunst/teile-rig-figur und legt dann die uebernommenen darueber. Damit
 * sind alle vorher gefuellten Loecher wieder weg. `loecher-fuellen` muss
 * deshalb nach JEDEM Mischen laufen, nicht einmal am Anfang.
 */
import { spawnSync } from "node:child_process";

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/**
 * `flecken` tilgt zusammenhaengende Flaechen unter N Pixeln.
 *
 * Die Werte sind gemessen, nicht geschaetzt:
 *
 *   SCHWANZ (698 px breit): Fell, nur grosse Flaechen. Die Ditherwolke im
 *   Verlauf hat rund 2000 px. Unter 2500 bleibt sie stehen, ueber 6000
 *   faellt der helle Saum am Aussenrand mit. 2500 ist die Mitte.
 *
 *   RIG (608 px breit): AUS. Die Figur lebt von kleinen Teilen - Finger,
 *   Schuhstreifen, Krause, Zaehne. Schon bei 250 px halbiert sich die
 *   Zeichnung (Kopf 50 -> 26 Pfade, Hand 19 -> 8), bei 1886 bleibt von
 *   der Hand ein einziger Pfad uebrig. Der Mehrheitsfilter allein haelt
 *   das Rig sauber genug.
 *
 * Merksatz: Je feiner die Vorlage, desto kleiner die Schwelle. Eine
 * gemeinsame taugt nicht.
 */
const KETTE = [
  ["werkzeug/vektorisieren.mjs", "kunst/vorlage/schwanz-quelle.png", "schwanz",
   "--palette", "--flecken=2500"],
  ["werkzeug/zerschneiden.mjs", "kunst/vorlage/schwanz.svg",
   "kunst/vorlage/regeln-schwanz.mjs", "kunst/teile-schwanz"],

  ["werkzeug/vektorisieren.mjs", "kunst/vorlage/rig-klein.png", "rig",
   "--palette", "--flecken=0"],
  ["werkzeug/zerschneiden.mjs", "kunst/vorlage/rig.svg",
   "kunst/vorlage/regeln-rig.mjs", "kunst/teile-rig"],

  ["werkzeug/teile-mischen.mjs", "kunst/vorlage/rezept-rig.mjs"],
  // --vorlage: woher die Farbe eines Lochs kommt. Ohne sie wird geraten,
  // mit ihr nachgesehen - siehe loecher-fuellen.mjs.
  ["werkzeug/loecher-fuellen.mjs", "kunst/teile-rig-figur",
   "kunst/vorlage/regeln-rig.mjs", "--vorlage=kunst/vorlage/rig.svg"],

  // NACH dem Loecherfuellen: Das Strichwerk gehoert nach oben, die Flicken
  // nach unten, und das Fuellen soll Loecher am Farbbild erkennen, nicht
  // am schon aufgetragenen Schwarz.
  ["werkzeug/strichwerk.mjs", "kunst/teile-rig-figur",
   "kunst/vorlage/regeln-rig.mjs", "kunst/vorlage/rig.svg"],

  ["werkzeug/rig-pruefen.mjs", "kunst/vorlage/regeln-rig.mjs"],
  ["werkzeug/animation-schau.mjs"],
];

for (const [skript, ...rest] of KETTE) {
  console.log(`\n--- ${skript.replace("werkzeug/", "")} ${rest.join(" ")}`);
  const lauf = spawnSync(process.execPath, [ORT + skript, ...rest],
    { cwd: ORT, stdio: "inherit" });
  if (lauf.status !== 0) {
    console.error(`\nAbbruch: ${skript} endete mit ${lauf.status}`);
    process.exit(lauf.status ?? 1);
  }
}
console.log("\nFertig. ausgabe/animation-schau.html ansehen.");
