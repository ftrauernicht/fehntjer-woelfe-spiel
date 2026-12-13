/**
 * Findet verdaechtige Pfade in einem Teilesatz.
 *
 * Fehlzuordnungen wurden bisher gefunden, indem ich gedrehte Posen ansah und
 * nach fliegenden Splittern suchte. Das ist langsam und findet nur, was
 * auffaellt. Dieses Werkzeug sucht stattdessen nach dem Muster, das allen
 * bisherigen Fehlern gemeinsam war:
 *
 *   Ein Pfad gehoert zu einem Teil, liegt aber weit ausserhalb der Masse
 *   dieses Teils. Beim Drehen faehrt er davon.
 *
 * Gemessen wird gegen den MEDIAN-Mittelpunkt des Teils, nicht gegen seine
 * Begrenzung - sonst zoegen die Ausreisser die Begrenzung selbst mit und
 * faenden sich nicht mehr.
 *
 * Aufruf: node werkzeug/teile-pruefen.mjs <teileordner> [schwelle]
 */
import { readdir, readFile } from "node:fs/promises";

const ORT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Begrenzung eines Pfades, Verschiebung eingerechnet. */
function masse(p) {
  const d = p.match(/\sd="([^"]+)"/)?.[1];
  if (!d) return null;
  const z = d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let xi = Infinity, yi = Infinity, xa = -Infinity, ya = -Infinity;
  for (let i = 0; i + 1 < z.length; i += 2) {
    const x = z[i], y = z[i + 1];
    if (x < xi) xi = x; if (x > xa) xa = x;
    if (y < yi) yi = y; if (y > ya) ya = y;
  }
  if (!Number.isFinite(xi)) return null;
  const t = p.match(/translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/);
  const ox = t ? Number(t[1]) : 0, oy = t ? Number(t[2]) : 0;
  return {
    xi: xi + ox, yi: yi + oy, xa: xa + ox, ya: ya + oy,
    mx: (xi + xa) / 2 + ox, my: (yi + ya) / 2 + oy,
    b: xa - xi, h: ya - yi, fuellung: p.match(/fill="([^"]+)"/)?.[1] ?? "",
  };
}

const median = (w) => {
  const s = [...w].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2]
    : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

export async function pruefen(verzeichnis, schwelle = 2.5) {
  const ordner = ORT + verzeichnis.replace(/^(\.\/)?/, "");
  const berichte = [];
  for (const datei of (await readdir(ordner)).filter((f) => f.endsWith(".svg"))) {
    const teil = datei.replace(/\.svg$/, "");
    const roh = await readFile(`${ordner}/${datei}`, "utf8");
    const stuecke = [...roh.matchAll(/<path\b[^>]*>/g)]
      .map((m) => masse(m[0])).filter(Boolean);
    if (stuecke.length < 4) continue;

    const mx = median(stuecke.map((s) => s.mx));
    const my = median(stuecke.map((s) => s.my));
    // Streuung als mittlerer Abstand vom Median - robuster als die Spanne.
    const abstaende = stuecke.map((s) => Math.hypot(s.mx - mx, s.my - my));
    const typisch = median(abstaende) || 1;

    const auffaellig = stuecke
      .map((s, i) => ({ s, weit: abstaende[i] / typisch }))
      .filter(({ weit }) => weit > schwelle)
      .sort((a, b) => b.weit - a.weit);

    if (auffaellig.length) {
      berichte.push({ teil, pfade: stuecke.length, mitte: { mx, my }, typisch, auffaellig });
    }
  }
  return berichte;
}

if (process.argv[1] && import.meta.url.endsWith("teile-pruefen.mjs")) {
  const verzeichnis = process.argv[2] ?? "kunst/teile-seite-figur";
  const schwelle = Number(process.argv[3] ?? 2.5);
  const berichte = await pruefen(verzeichnis, schwelle);
  if (!berichte.length) { console.log(`ok: ${verzeichnis} - nichts Auffaelliges`); }
  for (const b of berichte) {
    console.log(`\n${b.teil}  (${b.pfade} Pfade, Mitte ${Math.round(b.mitte.mx)},`
      + `${Math.round(b.mitte.my)}, typischer Abstand ${Math.round(b.typisch)} px)`);
    for (const { s, weit } of b.auffaellig.slice(0, 6)) {
      console.log(`    ${weit.toFixed(1)}x weit  ${s.fuellung}  `
        + `bei ${Math.round(s.xi)},${Math.round(s.yi)}  ${Math.round(s.b)}x${Math.round(s.h)}`);
    }
  }
}
