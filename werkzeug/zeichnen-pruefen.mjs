#!/usr/bin/env node
/**
 * SPIELT DER BOT DASSELBE SPIEL, OB GEZEICHNET WIRD ODER NICHT?
 *
 *   SPIEL_URL=http://localhost:5198/ node werkzeug/zeichnen-pruefen.mjs <level> [--port 9480] [--archiv <pfad>]
 *
 * Anlass (19.12.2026): Beim Lernen zu zeichnen kostet Zeit. Weglassen darf man
 * es nur, wenn die Welt danach auf die letzte Stelle dieselbe ist.
 *
 * Dieselben Tastenfolgen laufen einmal mit und einmal ohne Bild. Nach JEDEM
 * Bild wird die Pruefsumme der ganzen Welt verglichen: Wolf, Gegner, Baelle,
 * Kaehne, Klappen, Uhr, Zufall. Zwei Folgen:
 *   - der weiteste Weg aus dem Archiv des Sammlers
 *   - wildes Druecken mit fester Saat, ueber Stuerze und Treffer hinweg
 *
 * Dazu ein Lauf mit ganz abgeschalteter Grafik (OHNE_BILD) - so uebt der
 * Lerner, und so muss es auch geprueft sein.
 *
 * GEGENPROBE: Ein weiterer Lauf zieht mittendrin eine Zufallszahl zu viel. Meldet
 * die Pruefung das nicht, taugt sie nichts, und das Ergebnis ist ROT.
 */
import { readFileSync } from "node:fs";
import { messChrome, MIT_BILD, OHNE_BILD } from "./mess-chrome.mjs";
import { folgenAufloesen } from "./lern-level.mjs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const LEVEL = process.argv[2] ?? "probe", STOERUNG = 500;
const archiv = JSON.parse(readFileSync(arg("--archiv", new URL(`../probe/${LEVEL}-archiv-sammler.json`, import.meta.url)), "utf8"));
folgenAufloesen(archiv);
const weitester = archiv.ziel ?? Object.values(archiv.zellen).reduce((a, b) => (b.x > a.x ? b : a));

let saat = 4711;
const z = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
const wild = [];
for (let n = 0; n < 9000;) {
  const t = z() < 0.1 ? "L" : "R" + (z() < 0.45 ? "J" : z() < 0.15 ? "D" : z() < 0.35 ? "S" : "");
  const k = 4 + Math.floor(z() * 30); wild.push({ t, n: k }); n += k;
}
const FOLGEN = [["weitester Weg", weitester.folge, true], ["wildes Druecken", wild, false]];

let rot = 0;
const urteil = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const { werten, schliessen } = await messChrome({ level: LEVEL, port: Number(arg("--port", 9480)) });
const lauf = (folge, beiTod, art) => werten(`(async () => {
  const g = messhaken, hol = () => g.scene.getScene("probe"), sys = hol().sys;
  let bilder = 0, n = 0; const zaehl = () => bilder++;
  g.events.on("postrender", zaehl);
  const roh = Object.getPrototypeOf(sys).step;
  sys.step = function (t, d) {
    roh.call(this, t, d); n++;
    if (${art === "stoerung"} && n === ${STOERUNG}) hol().zufall.zahl ? hol().zufall.zahl() : hol().zufall();
    if (${art === "mit"}) { const r = g.renderer; r.preRender(); g.scene.render(r); r.postRender(); g.events.emit("postrender", r, t, d); }
  };
  const dabei = new Set();
  try {
    const e = await hol().botFolge(${JSON.stringify(archiv.startKachel)}, ${JSON.stringify(folge)}, { startwert: ${archiv.startwert}, persona: "sammler", verwundbar: true,
      abbrechenBeiTod: ${beiTod}, pruefAlle: 1, zellenAlle: 1, beiZelle: (b, zelle, l) => { const s = hol();
        if (l.treffer) dabei.add("Treffer"); if (l.stuerze) dabei.add("Sturz"); if (l.getreten) dabei.add("Tritt");
        if (s.schraegenTritt || s.schraege) dabei.add("Schraege");
        const w = s.wolf; if (l.amBoden) for (const t of s.traeger) if (w.x > t.bild.x && w.x < t.bild.x + t.bild.displayWidth
          && Math.abs(w.body.bottom - t.koerper.body.y) < 4) dabei.add(t.name.replace(/\\d+/, "")); } });
    return { gezeichnet: bilder, gerechnet: n, ende: e.ende, x: e.x, bilder: e.bilder, summen: e.pruefsummen, dabei: [...dabei] };
  } finally { delete sys.step; g.events.off("postrender", zaehl); }
})()`, 600_000);
const erste = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) return i; return -1; };
try {
  for (const [name, folge, beiTod] of FOLGEN) {
    const ohne = await lauf(folge, beiTod, "ohne"), mit = await lauf(folge, beiTod, "mit");
    await werten(OHNE_BILD);
    const aus = await lauf(folge, beiTod, "ohne");
    await werten(MIT_BILD);
    const gestoert = await lauf(folge, beiTod, "stoerung");
    console.log(`${LEVEL}, ${name}: ${ohne.bilder} Bilder bis Kachel ${ohne.x} (${ohne.ende}); dabei: ${ohne.dabei.join(", ")}`);
    urteil(mit.gezeichnet >= mit.gerechnet && mit.gerechnet > 0, `mit Bild: ${mit.gezeichnet} gezeichnet bei ${mit.gerechnet} gerechneten; ohne: ${ohne.gezeichnet} gezeichnet`);
    const i = erste(ohne.summen, mit.summen);
    urteil(ohne.summen?.length > 100 && i < 0, i < 0 ? `${ohne.summen.length} Pruefsummen, alle gleich` : `weicht ab bei Pruefsumme ${i} von ${ohne.summen.length}`);
    const k = erste(mit.summen, aus.summen);
    urteil(aus.summen?.length > 100 && k < 0, k < 0 ? `Grafik ganz aus: ${aus.summen.length} Pruefsummen, alle gleich` : `Grafik ganz aus: weicht ab bei Pruefsumme ${k}`);
    const j = erste(ohne.summen, gestoert.summen);
    urteil(j >= 0, j >= 0 ? `Gegenprobe erkannt, ab Pruefsumme ${j} (gestoert in Bild ${STOERUNG})` : "Gegenprobe NICHT erkannt - die Pruefung ist blind");
  }
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: mit und ohne Bild dasselbe Spiel.");
process.exit(rot ? 1 : 0);
