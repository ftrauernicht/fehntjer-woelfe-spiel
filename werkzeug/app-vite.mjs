/**
 * DER SERVICE WORKER IM BAU (ADR 0079) - ein Vite-Plugin.
 *
 * Schreibt nach dem Bau /sw.js: oben der Stand und die Liste aller
 * ausgelieferten Dateien, darunter src/sw-vorlage.js. Die Liste kommt aus dem
 * fertigen Bundle - Code, Atlas und Kulisse mit Fingerabdruck unter assets/
 * (ADR 0056), index.html, Impressum und Datenschutz, wenn der Bau sie hat
 * (ADR 0070), Manifest und Symbole. Was es nicht gibt, steht nicht darin.
 *
 * Der Stand ist ein Fingerabdruck ueber Namen UND Inhalt aller dieser Dateien:
 * Aendert sich irgendetwas, aendert sich sw.js, und der Browser holt beim
 * naechsten Start den neuen Stand. Bleibt alles gleich, bleibt auch sw.js
 * Byte fuer Byte gleich - dann laedt kein Geraet etwas neu.
 *
 * Nicht in der Liste: sw.js selbst und link-vorschau.png (nur fuer geteilte
 * Links, im Spiel nie gebraucht).
 *
 * writeBundle statt generateBundle: Erst dort hat Vite auch die HTML-Seiten im
 * Bundle (wie bei werkzeug/rechtliches-vite.mjs). sw.js liegt nicht unter
 * assets/: Der Server liefert es mit "no-cache" aus (deploy/Caddyfile), und der
 * Name muss fest bleiben - unter ihm ist der Service Worker angemeldet.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const SW_DATEI = "sw.js";
/** Was der Service Worker nicht vorab holt. */
export const NICHT_VORAB = (d) => d === SW_DATEI || d === "link-vorschau.png" || d.endsWith(".map");

/** Die Kopfzeilen vor der Vorlage: aus ihnen liest auch werkzeug/app-pruefen.mjs die Liste zurueck. */
export function swQuelle(stand, vorab, vorlage) {
  return `// Gebaut von werkzeug/app-vite.mjs (ADR 0079) - nicht von Hand aendern.\n`
    + `const STAND = ${JSON.stringify(stand)};\n`
    + `const VORAB = ${JSON.stringify(vorab)};\n`
    + vorlage;
}

/** Liest STAND und VORAB aus einer gebauten sw.js (fuer die Pruefungen). */
export function swLesen(quelle) {
  const stand = /^const STAND = (".*");$/m.exec(quelle);
  const vorab = /^const VORAB = (\[.*\]);$/m.exec(quelle);
  return stand && vorab ? { stand: JSON.parse(stand[1]), vorab: JSON.parse(vorab[1]) } : null;
}

export function app() {
  let bau = false, aus = false, vorlage = "";
  return {
    name: "fehntjer-app",
    config(_c, { command, mode }) {
      bau = command === "build";
      // Die Pruefseite der Bestenliste (ADR 0060) ist keine App.
      aus = mode === "pruefen";
    },
    buildStart() {
      if (bau && !aus) vorlage = readFileSync(new URL("../src/sw-vorlage.js", import.meta.url), "utf8");
    },
    writeBundle(ausgabe, bundle) {
      if (!bau || aus) return;
      const vorab = Object.keys(bundle).filter((d) => !NICHT_VORAB(d)).sort();
      if (!vorab.includes("index.html")) this.error("sw.js: index.html fehlt im Bundle - die App startete offline nicht (ADR 0079).");
      const h = createHash("sha256");
      for (const d of vorab) {
        const t = bundle[d];
        h.update(d).update("\0").update(t.type === "chunk" ? t.code : t.source).update("\0");
      }
      writeFileSync(join(ausgabe.dir, SW_DATEI), swQuelle(h.digest("hex").slice(0, 16), vorab, vorlage));
    },
  };
}
