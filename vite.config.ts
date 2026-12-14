import { defineConfig } from "vite";

/**
 * Die Spielquellen liegen in src/, die gebauten Bilder in ausgabe/atlas/.
 *
 * `publicDir` zeigt auf das Atlasverzeichnis, damit wolf.png und die beiden
 * JSON-Dateien unter / erreichbar sind, ohne dass erzeugte Dateien im
 * Quellbaum liegen. Das Atlasverzeichnis ist in .gitignore - erzeugte
 * Binaerdateien gehoeren nicht in die Versionsgeschichte. Deshalb laeuft
 * `npm run atlas` vor jedem Start und vor jedem Bau.
 */
export default defineConfig({
  root: "src",
  publicDir: "../ausgabe/atlas",
  base: "./",
  build: { outDir: "../ausgabe/spiel", emptyOutDir: true },
  server: { open: false },
});
