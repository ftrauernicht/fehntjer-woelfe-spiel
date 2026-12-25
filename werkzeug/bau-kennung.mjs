/**
 * DIE KENNUNG EINES BAUS fuer Online zu zweit (ADR 0058): Version plus ein
 * Fingerabdruck ueber alle Dateien in src/. Zwei Geraete spielen nur zusammen,
 * wenn sie gleich ist - ein Geraet mit altem Bau im Zwischenspeicher rechnet
 * sonst vielleicht ein anderes Spiel. Kein Commit-Hash: Der Bau im Container
 * hat kein .git. Gebraucht von vite.config.ts (`__SPIEL_BAU__`).
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = fileURLToPath(new URL("..", import.meta.url));

/** Alle Dateien unter `ordner`, sortiert: Der Fingerabdruck haengt nicht an der Reihenfolge des Dateisystems. */
function dateienUnter(ordner) {
  return readdirSync(ordner, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap((e) => (e.isDirectory() ? dateienUnter(join(ordner, e.name)) : [join(ordner, e.name)]));
}

export function bauKennung(version) {
  const h = createHash("sha256");
  for (const d of dateienUnter(join(WURZEL, "src"))) {
    // Zeilenenden gleich machen: Ein Checkout unter Windows ergibt dieselbe Kennung wie einer unter Linux.
    const inhalt = readFileSync(d).toString("latin1").replaceAll("\r\n", "\n");
    h.update(relative(WURZEL, d).replaceAll("\\", "/")).update("\0").update(inhalt, "latin1").update("\0");
  }
  return `${version}-${h.digest("hex").slice(0, 12)}`;
}
