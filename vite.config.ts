import { defineConfig } from "vite";
import paket from "./package.json" with { type: "json" };
import { bauKennung } from "./werkzeug/bau-kennung.mjs";
import { debugSchnittstelle } from "./werkzeug/debug-schnittstelle.mjs";
import { auslieferung } from "./werkzeug/auslieferung-vite.mjs";
import { rechtliches } from "./werkzeug/rechtliches-vite.mjs";
import { app } from "./werkzeug/app-vite.mjs";
import { quellkarten } from "./werkzeug/quellkarten-vite.mjs";

/**
 * Die Spielquellen liegen in src/, die gebauten Bilder in ausgabe/atlas/.
 *
 * `publicDir` zeigt auf das Atlasverzeichnis, damit wolf.png und die beiden
 * JSON-Dateien unter / erreichbar sind, ohne dass erzeugte Dateien im
 * Quellbaum liegen. Das Atlasverzeichnis ist in .gitignore - erzeugte
 * Binaerdateien gehoeren nicht in die Versionsgeschichte. Deshalb laeuft
 * `npm run atlas` vor jedem Start und vor jedem Bau.
 *
 * Ausgeliefert werden diese Dateien NICHT unter ihrem Namen, sondern mit
 * Fingerabdruck unter assets/ (`auslieferung`, ADR 0056): Dann duerfen sie
 * ein Jahr im Zwischenspeicher liegen. Im Entwicklungsserver bleibt es bei /.
 *
 * `debugSchnittstelle` gibt es nur im Entwicklungsserver (`apply: "serve"`):
 * Sie startet und beobachtet den Lerner fuer das Debug-Menue (F2).
 *
 * `__SPIEL_STAND__` ist der Tag des Baus (JJJJ-MM-TT), fuer "Ueber das Spiel"
 * (ADR 0070). Eingesetzt beim Bauen: Das Spiel fragt dafuer nichts nach. Die
 * Version aus package.json zeigt das Spiel nicht mehr - "0.0.1" las sich fuer
 * Eltern wie "unfertig" und sagte nichts darueber, wie alt der Stand ist.
 *
 * `rechtliches` baut Impressum und Datenschutz als eigene Seiten mit - aber nur,
 * wenn die Angaben des Betreibers vollstaendig sind (ADR 0070).
 *
 * `app` schreibt nach dem Bau sw.js, den Service Worker mit der Liste aller
 * ausgelieferten Dateien: Als App startet das Spiel auch ohne Internet (ADR 0079).
 *
 * `quellkarten` laesst Vite Quellkarten schreiben (`hidden`, ohne Verweis im Code)
 * und legt sie NEBEN den Bau, nach ausgabe/quellkarten: ausgeliefert werden sie nie,
 * aber mit ihnen wird die Stelle aus einem Fehlerbericht lesbar (ADR 0088).
 *
 * `__SPIEL_BAU__` kennzeichnet den Bau fuer Online zu zweit (ADR 0058): Version plus
 * ein Fingerabdruck ueber alle Quellen in src/. Zwei Geraete spielen nur zusammen,
 * wenn er gleich ist - ein Geraet mit altem Bau im Zwischenspeicher rechnet sonst
 * vielleicht ein anderes Spiel. Kein Commit-Hash: Der Bau im Container hat kein .git.
 *
 * `/api/...` reicht der Entwicklungsserver ohne das Praefix an den lokalen
 * Abgleich-Dienst weiter (ADR 0052): Mit `VITE_ABGLEICH_DIENST=/api` fragt das
 * Spiel lokal seinen eigenen Host und braucht kein CORS. Im Betrieb hat der Dienst
 * einen eigenen Host (ADR 0054). Ohne die Angabe fragt das Spiel nie.
 */

/*
 * `vite build --mode pruefen` baut statt des Spiels die Pruefseite der Bestenliste
 * (src/pruefen.html, ADR 0060) nach ausgabe/pruefen/ - dieselbe Spielszene, aber
 * ohne Menue, als EINE Datei, die der Pruef-Arbeiter laedt. Das ausgelieferte
 * Spiel aendert sich dadurch nicht.
 */
export default defineConfig(({ mode }) => ({
  root: "src",
  publicDir: "../ausgabe/atlas",
  base: "./",
  build: mode === "pruefen"
    ? { outDir: "../ausgabe/pruefen", emptyOutDir: true,
        rollupOptions: { input: "src/pruefen.html", output: { inlineDynamicImports: true } } }
    // Ohne Polyfill fuer modulepreload: Seit Impressum und Datenschutz ein eigenes Skript laden
    // (rechtliches.ts), legte Vite ihn als eigene Datei ohne Quellkarte an, und die Pruefung
    // "Quellkarten passen zum Image" (images.yml, ADR 0088) schlug fehl. Browser ohne modulepreload
    // laden die Module trotzdem, nur ohne Vorladen.
    : { outDir: "../ausgabe/spiel", emptyOutDir: true, modulePreload: { polyfill: false } },
  // ABGLEICH_ZIEL: wohin /api geht, wenn der Dienst nicht auf 5290 laeuft (Pruefwerkzeuge mit eigenem Port).
  server: { open: false, proxy: { "/api": { target: (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.ABGLEICH_ZIEL ?? "http://127.0.0.1:5290", rewrite: (p) => p.replace(/^\/api/, "") } } },
  define: { __SPIEL_STAND__: JSON.stringify(new Date().toISOString().slice(0, 10)), __SPIEL_BAU__: JSON.stringify(bauKennung(paket.version)) },
  plugins: [debugSchnittstelle(), auslieferung(), rechtliches(), app(), quellkarten()],
}));
