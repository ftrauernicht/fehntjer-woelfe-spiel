/**
 * WELCHES KULISSENTEIL IN WELCHES PAKET (ADR 0056).
 *
 * Der Kulissen-Atlas war ein Blatt von 12 MB, und das Hauptmenue wartete auf
 * alles davon - obwohl es fuenfzehn Teile zeigt. Jetzt gibt es Pakete:
 *
 *   menue     was Menue, Levelauswahl und Fanshop zeigen. Von Hand gefuehrt
 *             (MENUE), weil die Menueseiten Woerter wie "muehle" auch fuer
 *             gezeichnete Formen benutzen - eine Textsuche hielte sie fuer Teile.
 *   <level>   was nur die Daten DIESES Levels nennen (src/logik/level-<name>.ts).
 *             Ebenso, was nur Code nennt, der allein in diesem Level laeuft
 *             (EIGENER_CODE): Tretboot, Jolle, Verleiherin und Wasservoegel
 *             am Timmeler Meer braucht kein anderes Level.
 *   gemein    was mehrere Level nennen, und was nur der Code nennt: die
 *             Levelszene (Fuchs, Keiler, Stadiontor), die Bausteine fuer Dorf,
 *             Markt und Hafen. Die laufen in JEDEM Level, dessen Daten es
 *             verlangen - der Heuwagen etwa faehrt im Dorf und auf dem Markt,
 *             obwohl ihn nur spiel/dorf.ts beim Namen nennt.
 *   vorrat    was keine Datei unter src/ nennt: Teile aus der Zeit vor den
 *             Leveln (Boden, Plattformen, Kisten, Huerden ...). Gebaut, aber von
 *             keiner Szene geladen. Nennt ein Level eines, wandert es von selbst
 *             in dessen Paket.
 *
 * Ein Level laedt menue + gemein + sein eigenes Paket. Ein neues Level
 * bekommt sein Paket von selbst, sobald seine Datei level-<name>.ts heisst.
 * Faellt die Zuordnung einmal falsch aus, sagt es der Entwicklungsbau laut
 * (spiel/laden.ts), werkzeug/pakete-pruefen.mjs beim Aufbau jedes Levels und
 * die Bestweg-Pruefung im Spiel.
 */
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Was die Menueseiten aus dem Atlas zeigen (szene-menue, szene-auswahl, szene-fanshop). */
export const MENUE = [
  "moor-links", "moor-mitte", "moor-rechts", "ball", "pokal-bronze", "pokal-silber", "pokal-gold",
  "birke", "eckfahne-an", "heuballen", "tee", "trecker", "moewe-auf", "seehund", "katze",
];

/** Code, der nur in EINEM Level laeuft (spiel/meer.ts nur, wenn die Daten Boote haben). */
const EIGENER_CODE = { "spiel/meer.ts": "meer", "logik/meer-zier.ts": "meer", "spiel/moor.ts": "moor", "logik/moor-zier.ts": "moor" };
/**
 * Teile, die ein Level in seinen Daten nennt UND Code fuer andere Level zeigt: Der Heuwagen steht im
 * Wallheckenland als Ding und faehrt in spiel/dorf.ts als Anhaenger durch Dorf und Gallimarkt. Nach
 * der Regel unten kaeme er ins Paket des Wallheckenlands, und Dorf und Gallimarkt fehlte er.
 */
const GEMEIN = ["heuwagen"];
/** Nennt Teile nur, um ihre Masse aus kulisse-teile.json zu lesen - zeigt nichts aus dem Atlas. */
const NUR_MASSE = ["logik/auflage.ts"];
/**
 * Der Levelmaker nennt Teile ALLER Level (Werkzeugbilder, Dinge je Kulisse), zeigt sie aber nur aus
 * den Paketen, die ein Level seiner Kulisse ohnehin laedt (spiel/laden.ts, levelPakete). Zaehlte er
 * hier mit, wanderten Tretboot, Lore und Co. nach "gemein" - und das Menue luede sie mit.
 */
const LEVELMAKER = ["logik/levelmaker.ts", "logik/levelmaker-teile.ts", "spiel/szene-levelmaker.ts", "spiel/bauplan-zier.ts"];

const SRC = fileURLToPath(new URL("../src/", import.meta.url));

function quellen() {
  const alle = [];
  const gehe = (ordner) => {
    for (const e of readdirSync(SRC + ordner, { withFileTypes: true })) {
      if (e.isDirectory()) gehe(`${ordner}${e.name}/`);
      else if (/\.ts$/.test(e.name)) alle.push(`${ordner}${e.name}`);
    }
  };
  gehe("");
  return alle.filter((datei) => !LEVELMAKER.includes(datei)).map((datei) => ({ datei, text: readFileSync(SRC + datei, "utf8"),
    level: /^logik\/level-(.+)\.ts$/.exec(datei)?.[1] ?? null }));
}

/** Die Level mit eigener Datendatei - ohne die Hilfsdateien level-liste, level-pruefsumme. */
const istLevel = (q) => q.level !== null && /\bexport const\s+GRENZEN\b|\bLEVEL_BREITE\b/.test(q.text);

/** Ein Text woertlich im RegExp: alle Metazeichen samt Backslash maskiert. */
const alsMuster = (text) => text.replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");

/** name -> Paket, fuer alle Teile in `namen`. */
export function paketeZuordnen(namen) {
  const q = quellen();
  const zuordnung = {};
  for (const name of namen) {
    if (MENUE.includes(name)) { zuordnung[name] = "menue"; continue; }
    if (GEMEIN.includes(name)) { zuordnung[name] = "gemein"; continue; }
    const muster = new RegExp(`["'\`]${alsMuster(name)}["'\`]`);
    const wo = q.filter((x) => muster.test(x.text));
    const level = new Set(wo.filter(istLevel).map((x) => x.level));
    const eigen = new Set(wo.filter((x) => !NUR_MASSE.includes(x.datei)).map((x) => EIGENER_CODE[x.datei] ?? "?"));
    zuordnung[name] = level.size === 1 ? [...level][0]
      : level.size === 0 && eigen.size === 1 && !eigen.has("?") ? [...eigen][0] : wo.length ? "gemein" : "vorrat";
  }
  return zuordnung;
}

/** Die Pakete in Ladereihenfolge: menue, gemein, dann jedes Level; vorrat zuletzt. */
export function paketListe() {
  return ["menue", "gemein", ...quellen().filter(istLevel).map((x) => x.level).sort(), "vorrat"];
}
