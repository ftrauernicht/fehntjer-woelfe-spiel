import { defineConfig } from "vite";
import paket from "./package.json" with { type: "json" };
import { debugSchnittstelle } from "./werkzeug/debug-schnittstelle.mjs";

/**
 * Die Spielquellen liegen in src/, die gebauten Bilder in ausgabe/atlas/.
 *
 * `publicDir` zeigt auf das Atlasverzeichnis, damit wolf.png und die beiden
 * JSON-Dateien unter / erreichbar sind, ohne dass erzeugte Dateien im
 * Quellbaum liegen. Das Atlasverzeichnis ist in .gitignore - erzeugte
 * Binaerdateien gehoeren nicht in die Versionsgeschichte. Deshalb laeuft
 * `npm run atlas` vor jedem Start und vor jedem Bau.
 *
 * `debugSchnittstelle` gibt es nur im Entwicklungsserver (`apply: "serve"`):
 * Sie startet und beobachtet den Lerner fuer das Debug-Menue (F2).
 *
 * `__SPIEL_VERSION__` ist die Version aus package.json, fuer "Ueber das Spiel".
 * Eingesetzt beim Bauen: Das Spiel fragt dafuer nichts nach.
 */

export default defineConfig({
  root: "src",
  publicDir: "../ausgabe/atlas",
  base: "./",
  build: { outDir: "../ausgabe/spiel", emptyOutDir: true },
  server: { open: false },
  define: { __SPIEL_VERSION__: JSON.stringify(paket.version) },
  plugins: [debugSchnittstelle()],
});
