/**
 * BILDER MIT FINGERABDRUCK IM NAMEN (ADR 0056) - ein Vite-Plugin.
 *
 * Die Bilder und JSON-Dateien des Spiels entstehen in ausgabe/atlas/ (publicDir)
 * und hiessen ausgeliefert wie dort: /wolf.png, /kulisse.png. Ohne Hash im
 * Namen musste deploy/Caddyfile sie mit `no-cache` ausliefern, damit Code und
 * Atlas zusammenpassen - jeder Besuch fragte jede Datei neu nach.
 *
 * Jetzt bekommt jede Datei im Bau einen Fingerabdruck ihres Inhalts:
 * assets/wolf-3f9a1c2b7e.webp. Aendert sich das Bild, aendert sich der Name;
 * darum darf es ein Jahr `immutable` im Zwischenspeicher liegen (die Regel
 * fuer assets/ steht schon im Caddyfile). Welcher Name zu welcher Datei
 * gehoert, steht im Modul `virtual:dateien`, das mit in den Code gebaut wird -
 * keine zusaetzliche Anfrage, kein Manifest, das veralten koennte.
 *
 * Was NICHT so ausgeliefert wird:
 *   manifest.webmanifest, symbol-*.png   feste Namen: index.html, das Manifest
 *                                        und der Home-Bildschirm verweisen darauf
 *   kulisse.png/.json, kulisse-vorrat.*, wolf.png, jedes PNG mit WebP daneben
 *                                        Werkzeug-Blaetter; ausgeliefert wird das WebP
 *
 * Im Entwicklungsserver bleibt alles unter seinem Namen; das Modul sagt dort
 * nur, welches PNG ein WebP hat und wie gross jede Datei ist (fuer den
 * Fortschrittsbalken).
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const MODUL = "virtual:dateien";
const AUFGELOEST = "\0" + MODUL;

export const FESTER_NAME = (d) => d === "manifest.webmanifest" || d === "link-vorschau.png" || /^symbol-.*\.png$/.test(d);
const WERKZEUGBLATT = (d, alle) => d === "kulisse.png" || d === "kulisse.json" || d.startsWith("kulisse-vorrat.")
  || (d.endsWith(".png") && !FESTER_NAME(d) && alle.has(d.replace(/\.png$/, ".webp")));

/** Was ausgeliefert wird: logischer Name -> [Adresse, Bytes]. */
export function dateienVerzeichnis(ordner, gehasht) {
  const alle = new Set(readdirSync(ordner, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name));
  const liste = {};
  const dateien = [];
  for (const d of [...alle].sort()) {
    if (FESTER_NAME(d) || WERKZEUGBLATT(d, alle)) continue;
    const pfad = join(ordner, d);
    let adresse = d, bytes;
    if (gehasht) {
      // Groesse und Fingerabdruck aus denselben gelesenen Bytes - nicht aus
      // einem stat() davor, nach dem die Datei schon eine andere sein koennte.
      const inhalt = readFileSync(pfad);
      bytes = inhalt.length;
      const punkt = d.lastIndexOf(".");
      adresse = `assets/${d.slice(0, punkt)}-${createHash("sha256").update(inhalt).digest("hex").slice(0, 10)}${d.slice(punkt)}`;
      dateien.push({ adresse, inhalt });
    } else bytes = statSync(pfad).size;
    liste[d] = [adresse, bytes];
    // Der Code fragt nach dem PNG; wo es ein WebP gibt, bekommt er das.
    if (d.endsWith(".webp")) liste[d.replace(/\.webp$/, ".png")] = [adresse, bytes];
  }
  const fest = [...alle].filter(FESTER_NAME).map((d) => ({ adresse: d, inhalt: readFileSync(join(ordner, d)) }));
  return { liste, dateien, fest };
}

export function auslieferung() {
  let ordner = "", bau = false, verzeichnis = null;
  return {
    name: "fehntjer-auslieferung",
    config: (_c, { command }) => (command === "build" ? { build: { copyPublicDir: false } } : undefined),
    configResolved(c) { ordner = resolve(c.publicDir); bau = c.command === "build"; },
    // Baut `npm run atlas` neu, waehrend der Entwicklungsserver laeuft, gilt das
    // Verzeichnis beim naechsten Laden der Seite.
    configureServer(server) {
      const neu = (f) => { if (resolve(f).startsWith(ordner)) { const m = server.moduleGraph.getModuleById(AUFGELOEST); if (m) server.moduleGraph.invalidateModule(m); } };
      server.watcher.on("add", neu); server.watcher.on("unlink", neu);
    },
    resolveId: (id) => (id === MODUL ? AUFGELOEST : undefined),
    load(id) {
      if (id !== AUFGELOEST) return undefined;
      verzeichnis = dateienVerzeichnis(ordner, bau);
      return `export default ${JSON.stringify(verzeichnis.liste)};`;
    },
    generateBundle() {
      if (!verzeichnis) throw new Error(`${MODUL} wurde nicht gebaut - importiert src/spiel/dateien.ts es nicht mehr?`);
      for (const { adresse, inhalt } of [...verzeichnis.dateien, ...verzeichnis.fest])
        this.emitFile({ type: "asset", fileName: adresse, source: inhalt });
    },
  };
}
