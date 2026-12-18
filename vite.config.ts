import { defineConfig } from "vite";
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
 */
export default defineConfig({
  root: "src",
  publicDir: "../ausgabe/atlas",
  base: "./",
  build: { outDir: "../ausgabe/spiel", emptyOutDir: true },
  server: { open: false },
  plugins: [debugSchnittstelle()],
});
