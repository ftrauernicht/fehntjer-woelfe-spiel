/**
 * QUELLKARTEN IM BAU (ADR 0088) - ein Vite-Plugin.
 *
 * Ein Fehlerbericht nennt die Stelle im gebauten Code ("index-Ab12.js:1:84213").
 * Lesbar wird sie erst mit der Quellkarte (Source Map) dieses Baus:
 * werkzeug/fehler-aufloesen.mjs macht daraus Quelldatei, Zeile und Funktion.
 *
 * Vite schreibt die Karten `hidden`: ohne Verweis (sourceMappingURL) im Code.
 * Dieses Plugin nimmt sie nach dem Schreiben aus dem Bau heraus und legt sie
 * neben ihn - ausgabe/spiel -> ausgabe/quellkarten, jeder andere Ordner X ->
 * X-quellkarten. So liegen sie weder im Image noch hinter Caddy noch in der
 * Liste des Service Workers (app-vite.mjs laesst *.map ohnehin aus). Die CI
 * veroeffentlicht sie als eigenes Image fuer den Leitstand (ADR 0108) und als
 * Artefakt (images.yml, 90 Tage).
 *
 * Warum ausliefern nicht in Frage kommt: Die Karten enthalten den ganzen
 * Quelltext. Der ist zwar oeffentlich (ADR 0055), aber jedes Kindergeraet
 * wuerde sie beim Oeffnen der Entwicklerwerkzeuge laden - und sie sind
 * groesser als das Spiel selbst.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";

/** Wohin die Karten eines Baus in `ausgabeOrdner` kommen. */
export function quellkartenOrdner(ausgabeOrdner) {
  const name = basename(ausgabeOrdner);
  return join(dirname(ausgabeOrdner), name === "spiel" ? "quellkarten" : `${name}-quellkarten`);
}

export function quellkarten() {
  let an = false, ziel = "";
  return {
    name: "fehntjer-quellkarten",
    config(_c, { command, mode }) {
      an = command === "build" && mode !== "pruefen";
      // `hidden`: Karten schreiben, aber im Code nicht auf sie verweisen.
      if (an) return { build: { sourcemap: "hidden" } };
    },
    configResolved(c) {
      if (an) ziel = quellkartenOrdner(resolve(c.root, c.build.outDir));
    },
    buildStart() {
      if (an) rmSync(ziel, { recursive: true, force: true });
    },
    writeBundle(ausgabe, bundle) {
      if (!an) return;
      let n = 0;
      for (const datei of Object.keys(bundle)) {
        if (datei.endsWith(".map")) {
          const von = join(ausgabe.dir, datei), nach = join(ziel, datei);
          if (!existsSync(von)) continue;
          mkdirSync(dirname(nach), { recursive: true });
          renameSync(von, nach);
          n++;
          continue;
        }
        // Ein Verweis im Code liesse den Browser nach der Karte fragen - die es dort nicht gibt.
        if (datei.endsWith(".js") && /\/\/# sourceMappingURL=/.test(readFileSync(join(ausgabe.dir, datei), "utf8")))
          this.error(`${datei} verweist auf eine Quellkarte - sourcemap muss "hidden" sein (ADR 0088).`);
      }
      if (!n) this.warn("keine Quellkarten im Bau - Fehlerberichte lassen sich dann nicht aufloesen (ADR 0088).");
    },
  };
}
