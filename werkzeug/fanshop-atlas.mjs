#!/usr/bin/env node
/**
 * KARTEN UND ARTIKELBILDER FUER DEN FANSHOP - aus dem Rig, wie der Atlas (ADR 0048).
 *
 * Der Wolf wird im Spiel umgefaerbt, nicht je Aussehen neu gezeichnet. Dafuer
 * braucht das Spiel drei Dinge, die nur das Rig weiss:
 *
 *   wolf-bereiche.png       je Bildpunkt des Atlas: wie viel ist Fell (Rot),
 *                           Trikot (Gruen), Schuh (Blau)
 *   wolf-muster-<name>.png  je Fellmuster: wo liegt es (Grau)
 *   wolf-augen.png          wo liegt die Iris (Grau, ADR 0071)
 *   artikel-<name>.png      je Kopf-Artikel ein Bild, das der Kopfmatrix folgt
 *   wolf-ausstattung.json   je Atlasbild: wo steht der Kopf (Matrix); dazu die
 *                           Namen der Karten und Lage der Artikelbilder
 *   fanshop-bilder.png/json die Bilder auf Reitern und Karten des Ladens: je
 *                           Artikel das Stueck Wolf, das er aendert (Schuh,
 *                           Kopf, Rumpf), in seinen Farben
 *
 * Karten und Atlas liegen Bildpunkt fuer Bildpunkt aufeinander: gleicher
 * Ausschnitt, gleiche Bildfolge (kunst/atlas-raster.mjs), gleicher Renderer.
 *
 * Laeuft mit `npm run atlas`, gleich nach werkzeug/atlas.mjs. Jede Karte
 * kostet rund zwei Minuten; darum:
 *   - Zwischengespeichert: In wolf-ausstattung.json steht ein Fingerabdruck
 *     aller Quellen (der fertige Atlas, Muster, Artikel, dieses Werkzeug, die
 *     Rechnung). Stimmt er und liegen alle Dateien da, gibt es nichts zu tun.
 *     Der Atlas selbst steht fuer das Rig: Aendert sich ein Teil, eine Farbe
 *     oder eine Pose, aendert sich wolf.png.
 *   - Gleichzeitig: Jede Karte und die Kopfpruefung laufen in einem eigenen
 *     Prozess. Auf einem Rechner mit vier Kernen dauert ein Neubau so lange
 *     wie die langsamste Karte.
 *
 * Aufruf:
 *   node werkzeug/fanshop-atlas.mjs                  alles nach ausgabe/atlas/, wenn noetig
 *   node werkzeug/fanshop-atlas.mjs --neu            alles, auch wenn sich nichts geaendert hat
 *   node werkzeug/fanshop-atlas.mjs --muster <ordner> Musterbilder zum Ansehen
 *                                                    (braucht ausgabe/atlas/wolf.png)
 *   node werkzeug/fanshop-atlas.mjs --kopf           nur pruefen, ob die Kopf-Artikel sitzen
 *   node werkzeug/fanshop-atlas.mjs --laden <ordner> die Ladenbilder einzeln, zum Ansehen
 */
import { mkdir, writeFile, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { teileLaden, figurSvg } from "../kunst/figur-teile.mjs";
import * as BAU from "../kunst/vorlage/regeln-rig.mjs";
import { poseBei } from "../kunst/animation.mjs";
import { AUSSCHNITT, BREITE, HOEHE, SPALTEN, auftraege, kachel } from "../kunst/atlas-raster.mjs";
import { KARTENFARBE, AUGENFARBE, teileUmfaerben, bauUmfaerben, musterTeile, gruppenLesen, kopfMatrix,
         bereichVon, helligkeit, artikelBau as bauMitArtikel } from "../kunst/ausstattung.mjs";
import { faerben, tafel, VORLAGE, artikelLage, rgb, mal, aufsatzFaerben, aufsatzFarbe } from "../src/logik/umfaerben.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
import { anprobieren, leer, probieren, TECHNIK } from "../src/logik/fanshop.ts";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { Resvg } = require("@resvg/resvg-js");

const WURZEL = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const ZIEL = WURZEL + "ausgabe/atlas/";

/** Rig-Einheiten -> Bildpunkte der Kachel. resvg skaliert nach der Breite. */
const K = BREITE / AUSSCHNITT.breite;
const ZUR_KACHEL = [K, 0, 0, K, -AUSSCHNITT.x * K, -AUSSCHNITT.y * K];

/**
 * Das Artikelbild umfasst diesen Ausschnitt um den Kopf (Rig-Koordinaten) und
 * ist doppelt so fein wie der Atlas: Im Spiel wird es gedreht und gestaucht,
 * und ein Bild in Atlasgroesse wuerde dabei weich.
 */
const ARTIKEL_RAHMEN = { x: 140, y: 0, breite: 420, hoehe: 300 };
const ARTIKEL_MASZ = K * 2;

const teile = await teileLaden("teile-rig-figur", BAU.REIHENFOLGE);

const MUSTER = await namen("kunst/muster");
const ARTIKEL = await namen("kunst/artikel");

async function namen(ordner) {
  const { readdir } = await import("node:fs/promises");
  return (await readdir(WURZEL + ordner)).filter((n) => n.endsWith(".svg")).map((n) => n.slice(0, -4)).sort();
}

function zeichnen(svg, breite = BREITE, hoehe = HOEHE) {
  const png = new Resvg(svg, { fitTo: { mode: "width", value: breite } }).render().asPng();
  return sharp(png).resize(breite, hoehe, { fit: "fill" }).ensureAlpha().raw().toBuffer();
}
const rahmen = { breite: AUSSCHNITT.breite, hoehe: AUSSCHNITT.hoehe, hintergrund: "none", rahmen: AUSSCHNITT };

/**
 * DIE KARTEN KLEIN MACHEN, OHNE DASS SICH EIN BEREICH AENDERT.
 *
 * Roh war die Bereichskarte 2,8 MB, jede Musterkarte 2 MB - fast so viel wie
 * der Atlas selbst (4,4 MB). Grund: die Kontur. Sie ist in der Karte
 * dunkelgrau und zieht sich mit ihren weichen Kanten durch jedes Bild.
 *
 *  1. Die Kontur abziehen: Von jedem Bildpunkt den kleinsten der drei Kanaele.
 *     Kontur wird Schwarz, Fell bleibt Rot. Genau diesen Abstand liest
 *     logik/umfaerben.ts ohnehin.
 *  2. Je Kanal 16 Stufen. Damit bleiben weniger als 256 Farben, und die Karte
 *     passt verlustfrei in ein PNG mit Farbtafel. Gemessen am ganzen Atlas
 *     wechselt dadurch an 0,35 % der Bereichspunkte die Entscheidung - alle
 *     an Kanten, wo die Schwelle liegt.
 *  3. Eine Musterkarte braucht nur einen Kanal: Grau.
 *
 * Ergebnis: Bereichskarte rund 0,8 MB, Musterkarte rund 0,1 MB.
 */
const STUFE = 255 / 15;
const stufe = (v) => Math.round(Math.round(v / STUFE) * STUFE);
function karteVerdichten(roh) {
  const aus = Buffer.alloc(roh.length);
  for (let i = 0; i < roh.length; i += 4) {
    const u = Math.min(roh[i], roh[i + 1], roh[i + 2]);
    for (let k = 0; k < 3; k++) aus[i + k] = stufe(roh[i + k] - u);
    aus[i + 3] = 255;
  }
  return aus;
}
function musterVerdichten(roh) {
  const aus = Buffer.alloc(roh.length);
  for (let i = 0; i < roh.length; i += 4) {
    aus[i] = aus[i + 1] = aus[i + 2] = stufe(Math.max(0, roh[i] - roh[i + 2]));
    aus[i + 3] = 255;
  }
  return aus;
}

// --- Bereichskarte ------------------------------------------------------------

const karteTeile = teileUmfaerben(teile, (_, __, b) => KARTENFARBE[b]);
const karteBau = bauUmfaerben(BAU, (_, __, b) => KARTENFARBE[b]);
/** Ohne Sticker-Rand (rand 0): Er ist weiss und laege sonst als "alles zugleich" in der Karte. */
const karteSvg = (pose) => figurSvg(karteTeile, pose, karteBau, { ...rahmen, rand: 0 });

/**
 * DIE AUGENKARTE (ADR 0071): Iris rot, alles andere schwarz, ohne Rand - wie
 * eine Musterkarte gelesen (musterVerdichten). Eigene Karte, weil die drei
 * Kanaele der Bereichskarte belegt sind.
 *
 * Die Pupille wandert mit dem Blick, die Iris nicht (PUPILLEN in
 * regeln-rig.mjs). Welche Pfade wandern, entscheidet figurSvg an der Farbe
 * der Vorlage, die teileUmfaerben am Pfad stehen laesst - sonst saesse die
 * Iris der Karte bei jedem Seitenblick ein Stueck neben der des Atlas.
 */
const augenTeile = teileUmfaerben(teile, (_, __, b) => (b === "iris" ? AUGENFARBE.iris : "#000000"));
const augenBau = bauUmfaerben(BAU, () => "#000000");
const augenSvg = (pose) => figurSvg(augenTeile, pose, augenBau, { ...rahmen, rand: 0 });

async function musterDaten(name) {
  const formen = gruppenLesen(await readFile(`${WURZEL}kunst/muster/${name}.svg`, "utf8"));
  const { teile: t, defs } = musterTeile(teile, formen);
  const bau = bauUmfaerben(BAU, () => "#000000");
  return (pose) => figurSvg(t, pose, bau, { ...rahmen, rand: 0 }).replace("<defs>", `<defs>${defs}`);
}

// --- Artikel am Kopf ---------------------------------------------------------

const artikelBau = (mitKoerper) => bauMitArtikel(BAU, mitKoerper);

/**
 * Der Aufsatz als Teil des Rigs. Mit `verlauf` in dieser Farbe (ADR 0095):
 * jede rote Fuellung ueber die Helligkeit in den Verlauf, wie das Spiel die
 * Bildpunkte faerbt (logik/umfaerben.ts, aufsatzFarbe/aufsatzFaerben).
 */
async function artikelTeil(name, verlauf = null) {
  const teil = gruppenLesen(await readFile(`${WURZEL}kunst/artikel/${name}.svg`, "utf8")).artikel ?? "";
  if (!verlauf) return teil;
  const t = tafel(VORLAGE.trikot, verlauf);
  return teil.replace(/fill="(#[0-9A-Fa-f]{6})"/g, (_, f) => `fill="${aufsatzFarbe(f, t)}"`);
}

/** Das Artikelbild umgefaerbt wie im Spiel (spiel/wolf-look.ts, aufsatzQuelle): Bildpunkte, nicht Pfade. */
async function artikelBildGefaerbt(ar, verlauf) {
  if (!verlauf) return ar.png;
  const roh = new Uint8ClampedArray(await sharp(ar.png).ensureAlpha().raw().toBuffer());
  aufsatzFaerben(roh, tafel(VORLAGE.trikot, verlauf));
  return sharp(Buffer.from(roh.buffer), { raw: { width: ar.b, height: ar.h, channels: 4 } }).png().toBuffer();
}

/**
 * DAS ARTIKELBILD: Kopf mit Artikel, minus Kopf ohne Artikel.
 *
 * Der Sticker-Rand des Artikels darf nur AUSSEN um die Figur liegen. Auf dem
 * Kopf waere er ein weisser Strich quer ueber die Stirn - im Rig liegt der
 * Rand aller Teile unter allen Fuellungen. Statt das nachzubauen, wird
 * zweimal gezeichnet und nur behalten, was sich durch den Artikel aendert.
 * Was dann uebrig bleibt, ist genau das, was der Artikel zum Bild beitraegt.
 */
async function artikelBild(name) {
  const teil = await artikelTeil(name);
  const b = Math.round(ARTIKEL_RAHMEN.breite * ARTIKEL_MASZ), h = Math.round(ARTIKEL_RAHMEN.hoehe * ARTIKEL_MASZ);
  const opt = { breite: ARTIKEL_RAHMEN.breite, hoehe: ARTIKEL_RAHMEN.hoehe, hintergrund: "none", rahmen: ARTIKEL_RAHMEN };
  const mit = await zeichnen(figurSvg({ ...teile, artikel: teil }, {}, artikelBau(false), opt), b, h);
  const ohne = await zeichnen(figurSvg(teile, {}, artikelBau(false), opt), b, h);
  const aus = Buffer.alloc(mit.length);
  for (let i = 0; i < mit.length; i += 4) {
    if (mit[i] !== ohne[i] || mit[i + 1] !== ohne[i + 1] || mit[i + 2] !== ohne[i + 2] || mit[i + 3] !== ohne[i + 3])
      mit.copy(aus, i, i, i + 4);
  }
  return { png: await sharp(aus, { raw: { width: b, height: h, channels: 4 } }).png().toBuffer(), b, h };
}

const kopfImBild = (a) => mal(ZUR_KACHEL, kopfMatrix(poseBei(a.anim, a.t), BAU, AUSSCHNITT));

// --- Alles bauen ---------------------------------------------------------------

async function blatt(datei, auftrag, svgVon, verdichten) {
  const kacheln = [];
  for (const [k, a] of auftrag.entries()) {
    const roh = verdichten(await zeichnen(svgVon(poseBei(a.anim, a.t))));
    const { links, oben } = kachel(k);
    kacheln.push({ input: roh, raw: { width: BREITE, height: HOEHE, channels: 4 }, left: links, top: oben });
  }
  const zeilen = Math.ceil(auftrag.length / SPALTEN);
  const b = SPALTEN * BREITE, h = zeilen * HOEHE;
  const ganz = await sharp({ create: { width: b, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 255 } } })
    .composite(kacheln).raw().toBuffer();
  // Ohne Alpha: Ein Canvas speichert vormultipliziert, und bei Alpha 0 waeren
  // die Kanaele verloren. Die Karte ist ueberall deckend, schwarz heisst "nichts".
  await sharp(ganz, { raw: { width: b, height: h, channels: 4 } }).removeAlpha()
    .png({ palette: true, colours: 256, dither: 0, compressionLevel: 9, effort: 10 }).toFile(ZIEL + datei);
  return (await stat(ZIEL + datei)).size;
}

/** Eine Karte: "bereiche", "augen" oder "muster:<name>". Laeuft im eigenen Prozess (siehe allesBauen). */
async function einBlatt(was) {
  await mkdir(ZIEL, { recursive: true });
  const auftrag = auftraege();
  if (was === "bereiche") return blatt("wolf-bereiche.png", auftrag, karteSvg, karteVerdichten);
  if (was === "augen") return blatt("wolf-augen.png", auftrag, augenSvg, musterVerdichten);
  const m = was.slice("muster:".length);
  if (!MUSTER.includes(m)) throw new Error(`Kein Muster: ${m}`);
  return blatt(`wolf-muster-${m}.png`, auftrag, await musterDaten(m), musterVerdichten);
}

/** Fingerabdruck aller Quellen der Karten. Aendert sich einer davon, wird neu gebaut. */
async function fingerabdruck() {
  const h = createHash("sha256");
  const dateien = [
    "ausgabe/atlas/wolf.png", "ausgabe/atlas/wolf.json", "ausgabe/atlas/wolf-animationen.json",
    "werkzeug/fanshop-atlas.mjs", "kunst/ausstattung.mjs", "kunst/atlas-raster.mjs", "src/logik/umfaerben.ts",
    // Wie figurSvg zeichnet, kann sich aendern, ohne dass sich der Atlas aendert (etwa was mit dem Blick wandert).
    "kunst/figur-bau.mjs",
    // Der Katalog und wie aus ihm ein Look wird (etwa der Ton eines Musters aus der Fellfarbe, ADR 0081).
    "src/logik/fanshop-katalog.ts", "src/logik/fanshop.ts",
    ...MUSTER.map((m) => `kunst/muster/${m}.svg`), ...ARTIKEL.map((a) => `kunst/artikel/${a}.svg`),
  ];
  for (const d of dateien) h.update(d).update(await readFile(WURZEL + d));
  return h.digest("hex").slice(0, 16);
}

/** Die Dateien, die ein fertiger Bau hinterlaesst. */
const ERGEBNIS = () => ["wolf-ausstattung.json", "wolf-bereiche.png", "wolf-augen.png", ...MUSTER.map((m) => `wolf-muster-${m}.png`),
                        ...ARTIKEL.map((a) => `artikel-${a}.png`), "fanshop-bilder.png", "fanshop-bilder.json"];

/** Dieses Werkzeug noch einmal, mit anderen Argumenten, als eigener Prozess. */
function prozess(argumente) {
  return new Promise((gut, schlecht) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), ...argumente], { stdio: ["ignore", "pipe", "inherit"] });
    let aus = "";
    p.stdout.on("data", (d) => { aus += d; });
    p.on("exit", (code) => (code === 0 ? gut(aus) : schlecht(new Error(`${argumente.join(" ")}: Exit ${code}\n${aus}`))));
  });
}

async function allesBauen() {
  await mkdir(ZIEL, { recursive: true });
  if (!existsSync(ZIEL + "wolf.png")) throw new Error("Erst den Atlas bauen: node werkzeug/atlas.mjs");
  const quelle = await fingerabdruck();
  if (!process.argv.includes("--neu") && ERGEBNIS().every((d) => existsSync(ZIEL + d))) {
    const alt = JSON.parse(await readFile(ZIEL + "wolf-ausstattung.json", "utf8"));
    if (alt.quelle === quelle) { console.log("  Fanshop-Karten: unveraendert, nichts zu tun"); return; }
  }
  const auftrag = auftraege();
  const uhr = Date.now();
  // Die Karten und die Kopfpruefung gleichzeitig; die Artikel sind klein und laufen hier.
  const blaetter = ["bereiche", "augen", ...MUSTER.map((m) => `muster:${m}`)];
  const laeufe = [...blaetter.map((b) => prozess(["--blatt", b])), prozess(["--kopf"])];
  const groesse = {};
  const artikel = {};
  for (const a of ARTIKEL) {
    const { png, b, h } = await artikelBild(a);
    await writeFile(`${ZIEL}artikel-${a}.png`, png);
    groesse[`artikel-${a}.png`] = png.length;
    artikel[a] = { bild: `artikel-${a}.png`, breite: b, hoehe: h,
                   ecke: { x: ARTIKEL_RAHMEN.x, y: ARTIKEL_RAHMEN.y }, massstab: ARTIKEL_MASZ };
  }
  const laden = await ladenBlatt();
  groesse["fanshop-bilder.png"] = laden;
  const ausgaben = await Promise.all(laeufe);
  for (const b of blaetter) {
    const d = b === "bereiche" ? "wolf-bereiche.png" : b === "augen" ? "wolf-augen.png" : `wolf-muster-${b.slice(7)}.png`;
    groesse[d] = (await stat(ZIEL + d)).size;
  }
  const kopf = Object.fromEntries(auftrag.map((a) => [a.schluessel, kopfImBild(a).map((z) => +z.toFixed(4))]));
  // Zuletzt, mit Fingerabdruck: Erst wenn alles da ist, gilt der Bau als fertig.
  await writeFile(ZIEL + "wolf-ausstattung.json", JSON.stringify({
    hinweis: "Erzeugt von werkzeug/fanshop-atlas.mjs (ADR 0048). Nicht von Hand aendern.",
    quelle,
    karte: "wolf-bereiche.png", augen: "wolf-augen.png", muster: Object.fromEntries(MUSTER.map((m) => [m, `wolf-muster-${m}.png`])),
    artikel, kopf,
  }) + "\n");
  console.log(`\n  Fanshop-Karten: ${auftrag.length} Bilder, ${((Date.now() - uhr) / 1000).toFixed(0)} s (${laeufe.length} Prozesse)`);
  for (const [n, g] of Object.entries(groesse)) console.log(`    ${n.padEnd(26)} ${(g / 1024).toFixed(0).padStart(6)} KB`);
  process.stdout.write(ausgaben.at(-1));
  console.log("");
}

// --- Musterbilder zum Ansehen ------------------------------------------------

/** Die Proben, die der Spike zeigen soll. Farben sind Vorschlaege, kein Katalog. */
const PROBEN = {
  grau: {},
  braun: { fell: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" } },
  schwarz: { fell: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" } },
  blau: { fell: { dunkel: "#3D6BA6", mittel: "#4F84C2", hell: "#6C9FDB" } },
  flecken: { muster: ["flecken", { dunkel: "#33353B", mittel: "#43464E", hell: "#565A63" }] },
  streifen: { fell: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" },
              muster: ["streifen", { dunkel: "#3A281C", mittel: "#4A3324", hell: "#5B402E" }] },
  "trikot-blau": { trikot: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" } },
  kappe: { artikel: "kappe" },
  muetze: { artikel: "muetze" },
  // ADR 0095: Aufsaetze in Farbe, Trikots in Vereinsfarben und Weiss mit Akzent.
  "kappe-gelb": { artikel: "kappe", artikelVerlauf: { dunkel: "#C98A00", mittel: "#F2B705", hell: "#FFD95C" } },
  "muetze-grau": { artikel: "muetze", artikelVerlauf: { dunkel: "#656B74", mittel: "#8A9099", hell: "#B6BCC4" } },
  "trikot-weiss": { trikot: { dunkel: "#B4BAC3", mittel: "#E9ECF0", hell: "#FFFFFF", akzent: "#BF0B02" } },
  zusammen: { fell: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" },
              trikot: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" }, artikel: "kappe" },
  "augen-braun": { augen: "#8B5A2B" },
  "augen-gruen": { augen: "#3FA34D" },
  "augen-bernstein": { augen: "#E0A020" },
  "augen-fell": { augen: "#3FA34D", fell: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" } },
};
const POSEN = { stand: "idle-00", rennen: "rennen-05", sprung: "scheitel-02", hocke: "ducken-06", autsch: "autsch-03" };

/**
 * Der Vergleich: dasselbe Aussehen, aber direkt aus dem Rig gezeichnet - mit
 * umgefaerbten Pfaden und dem Artikel als Teil. So saehe der Wolf aus, wenn
 * man fuer jedes Aussehen einen eigenen Atlas baute. Der Abstand dazu ist das
 * Mass fuer den Weg ueber die Karte.
 */
function echtSvg(pose, probe) {
  const neu = umfaerber(probe);
  return { teile: teileUmfaerben(teile, neu), bau: bauUmfaerben(BAU, neu) };
}

/**
 * Die Fuellfarben eines Aussehens, Pfad fuer Pfad: dieselbe Rechnung wie im
 * Spiel (Helligkeit -> Verlauf), nur auf den Farben der Zeichnung statt auf
 * Bildpunkten. Fuer teileUmfaerben/bauUmfaerben.
 */
function umfaerber({ fell, trikot, schuhe, augen }) {
  const tf = fell && tafel(VORLAGE.fell, fell);
  const tt = trikot && tafel(VORLAGE.trikot, trikot);
  // Schuh und Stutzenring tragen dieselben Rottoene wie das Trikot (src/spiel/wolf-look.ts).
  const ts = schuhe && tafel(VORLAGE.trikot, schuhe);
  return (_, f, b) => {
    // Die Iris ist flach: Jeder ihrer Pfade bekommt die neue Farbe (ADR 0071).
    if (b === "iris") return augen;
    const t = b === "fell" ? tf : b === "trikot" ? tt : b === "schuh" ? ts : null;
    if (!t) return undefined;
    const l = (Math.round(helligkeit(rgb(f))) | 0) * 3;
    return "#" + [t[l], t[l + 1], t[l + 2]].map((z) => z.toString(16).padStart(2, "0")).join("");
  };
}

/**
 * Ein Atlasbild mit einem Aussehen - einmal auf dem Weg des Spiels (Atlas
 * umfaerben, Artikel mit der Kopfmatrix daraufzeichnen), einmal aus dem Rig.
 * Ergibt beide Bilder und den Anteil der Bildpunkte, die sichtbar abweichen.
 */
async function probeRechnen(a, basis, probe, quellen) {
  const pose = poseBei(a.anim, a.t);
  const bild = new Uint8ClampedArray(basis);
  const mk = probe.muster ? new Uint8ClampedArray(musterVerdichten(await zeichnen(quellen.musterSvg[probe.muster[0]](pose)))) : null;
  const ak = probe.augen ? new Uint8ClampedArray(musterVerdichten(await zeichnen(augenSvg(pose)))) : null;
  faerben(bild, new Uint8ClampedArray(karteVerdichten(await zeichnen(karteSvg(pose)))), mk, {
    fell: probe.fell && tafel(VORLAGE.fell, probe.fell),
    trikot: probe.trikot && tafel(VORLAGE.trikot, probe.trikot),
    muster: probe.muster && tafel(VORLAGE.fell, probe.muster[1]),
    augen: probe.augen && rgb(probe.augen),
  }, ak);
  let laufzeit = await sharp(Buffer.from(bild.buffer), { raw: { width: BREITE, height: HOEHE, channels: 4 } }).png().toBuffer();
  if (probe.artikel) {
    // So, wie das Spiel es zeichnet: das Artikelbild (umgefaerbt) mit einer Matrix (Canvas setTransform).
    const ar = quellen.artikel[probe.artikel];
    const png = await artikelBildGefaerbt(ar, probe.artikelVerlauf);
    const m = artikelLage(kopfImBild(a), { x: ARTIKEL_RAHMEN.x, y: ARTIKEL_RAHMEN.y }, ARTIKEL_MASZ);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${BREITE}" height="${HOEHE}">`
      + `<image width="${BREITE}" height="${HOEHE}" href="data:image/png;base64,${laufzeit.toString("base64")}"/>`
      + `<image width="${ar.b}" height="${ar.h}" transform="matrix(${m.join(" ")})" href="data:image/png;base64,${png.toString("base64")}"/></svg>`;
    laufzeit = new Resvg(svg).render().asPng();
  }
  // Aus dem Rig, ohne Muster: das gibt es nur ueber die Karte. Der Aufsatz mit umgefaerbten Pfaden.
  const e = echtSvg(pose, probe);
  const bau = probe.artikel ? { ...artikelBau(true), SCHEIBEN: e.bau.SCHEIBEN } : e.bau;
  const teil = probe.artikel && (probe.artikelVerlauf ? await artikelTeil(probe.artikel, probe.artikelVerlauf) : quellen.artikel[probe.artikel].teil);
  const echt = await zeichnen(figurSvg(probe.artikel ? { ...e.teile, artikel: teil } : e.teile, pose, bau, rahmen));
  const lauf = await sharp(laufzeit).ensureAlpha().raw().toBuffer();
  let abw = 0, sicht = 0;
  for (let i = 0; i < lauf.length; i += 4) {
    if (lauf[i + 3] < 8 && echt[i + 3] < 8) continue;
    sicht++;
    const d = Math.max(Math.abs(lauf[i] - echt[i]), Math.abs(lauf[i + 1] - echt[i + 1]),
                       Math.abs(lauf[i + 2] - echt[i + 2]), Math.abs(lauf[i + 3] - echt[i + 3]));
    if (d > 48) abw++;
  }
  return { laufzeit, echt: await sharp(echt, { raw: { width: BREITE, height: HOEHE, channels: 4 } }).png().toBuffer(),
           abweichend: probe.muster ? null : 100 * abw / sicht };
}

async function quellenLaden() {
  const artikel = {};
  for (const a of ARTIKEL) artikel[a] = { ...(await artikelBild(a)), teil: await artikelTeil(a) };
  return { artikel, musterSvg: Object.fromEntries(await Promise.all(MUSTER.map(async (m) => [m, await musterDaten(m)]))) };
}

async function kachelAusAtlas(info, schluessel) {
  const f = info.frames[schluessel].frame;
  return sharp(ZIEL + "wolf.png").extract({ left: f.x, top: f.y, width: f.w, height: f.h }).raw().toBuffer();
}

/**
 * SITZT DER ARTIKEL IN JEDER ANIMATION? Von jeder Animation das erste, das
 * mittlere und das letzte Bild wird mit jedem Kopf-Artikel auf beiden Wegen
 * gezeichnet. Laeuft kopfMatrix der
 * Kette in figurSvg davon, rutscht der Artikel, und die Abweichung springt.
 */
async function kopfPruefen() {
  const info = JSON.parse(await readFile(ZIEL + "wolf.json", "utf8"));
  const quellen = await quellenLaden();
  let schlimmste = { abweichend: 0 };
  const alle = auftraege();
  const proben = alle.filter((a) => {
    const reihe = alle.filter((x) => x.name === a.name);
    return a.i === 0 || a.i === reihe.length - 1 || a.i === Math.floor(reihe.length / 2);
  });
  for (const a of proben) {
    const basis = await kachelAusAtlas(info, a.schluessel);
    for (const art of ARTIKEL) {
      const r = await probeRechnen(a, basis, { artikel: art }, quellen);
      if (r.abweichend > schlimmste.abweichend) schlimmste = { abweichend: r.abweichend, bild: a.schluessel, art };
    }
  }
  console.log(`  Kopf-Artikel gegen Rig: hoechstens ${schlimmste.abweichend.toFixed(2)} % abweichend`
    + (schlimmste.bild ? ` (${schlimmste.art} in ${schlimmste.bild})` : ""));
  if (schlimmste.abweichend > 3) throw new Error("Ein Kopf-Artikel sitzt nicht, wo der Kopf ist - kopfMatrix pruefen");
  // Jede Farbe eines Aufsatzes (ADR 0095): Bildpunkte umgefaerbt (Spiel) gegen Pfade umgefaerbt (Rig).
  // Die Lage ist dieselbe wie oben; es reichen Ruhe, Sprung und Jubel.
  let farbig = { abweichend: 0 };
  const farbProben = alle.filter((a) => ["idle-00", "scheitel-02", "jubel-08"].includes(a.schluessel));
  for (const a of farbProben) {
    const basis = await kachelAusAtlas(info, a.schluessel);
    for (const k of KATALOG.filter((x) => x.aussehen.art === "aufsatz" && x.aussehen.verlauf)) {
      const r = await probeRechnen(a, basis, { artikel: k.aussehen.bild, artikelVerlauf: k.aussehen.verlauf }, quellen);
      if (r.abweichend > farbig.abweichend) farbig = { abweichend: r.abweichend, bild: a.schluessel, art: k.id };
    }
  }
  console.log(`  Kopf-Artikel in Farbe gegen Rig: hoechstens ${farbig.abweichend.toFixed(2)} % abweichend`
    + (farbig.bild ? ` (${farbig.art} in ${farbig.bild})` : ""));
  if (farbig.abweichend > 3) throw new Error("Ein umgefaerbter Kopf-Artikel weicht vom Rig ab - aufsatzFaerben pruefen");
}

async function musterBilder(ordner) {
  await mkdir(ordner, { recursive: true });
  const info = JSON.parse(await readFile(ZIEL + "wolf.json", "utf8"));
  const auftrag = auftraege();
  const quellen = await quellenLaden();
  const himmel = "#8fc5e8", GROSS = 3;
  const gross = (png) => sharp(png).resize(BREITE * GROSS, HOEHE * GROSS, { kernel: "lanczos3" })
    .flatten({ background: himmel }).png().toBuffer();
  const bericht = [];

  for (const [pname, schluessel] of Object.entries(POSEN)) {
    const a = auftrag.find((x) => x.schluessel === schluessel);
    const basis = await kachelAusAtlas(info, schluessel);
    for (const [name, probe] of Object.entries(PROBEN)) {
      const r = await probeRechnen(a, basis, probe, quellen);
      if (r.abweichend !== null) bericht.push({ name, pose: pname, abweichend: r.abweichend.toFixed(2) });
      await writeFile(`${ordner}/${name}-${pname}.png`, await gross(r.laufzeit));
      if (name === "zusammen" || name === "braun" || name === "kappe" || name === "augen-gruen")
        await writeFile(`${ordner}/vergleich-rig-${name}-${pname}.png`, await gross(r.echt));
    }
  }

  // Bewegung als Bewegung: ganze Animationen als laufendes Bild.
  for (const [name, anims] of Object.entries({ zusammen: ["rennen", "abdruck", "scheitel", "fallen", "landung"],
                                               muetze: ["idle", "jubel"], streifen: ["rennen", "ducken"],
                                               // Blick, Lidschluss (autsch) und Kopfdrehung: Die Iris muss mitgehen.
                                               "augen-gruen": ["idle", "rennen", "autsch", "jubel"] })) {
    const bilder = [], pausen = [];
    for (const anim of anims) {
      const reihe = auftrag.filter((x) => x.name === anim);
      const takt = Math.round(1000 / JSON.parse(await readFile(ZIEL + "wolf-animationen.json", "utf8")).animationen[anim].bildrate);
      for (const a of reihe) {
        const r = await probeRechnen(a, await kachelAusAtlas(info, a.schluessel), PROBEN[name], quellen);
        bilder.push(await sharp(await gross(r.laufzeit)).resize(BREITE * 2).png().toBuffer());
        pausen.push(takt);
      }
    }
    await sharp(bilder, { join: { animated: true } }).webp({ loop: 0, delay: pausen }).toFile(`${ordner}/lauf-${name}.webp`);
  }

  console.log("\n  Abweichung Laufzeitweg gegen eigenen Atlas aus dem Rig (Anteil sichtbarer Bildpunkte, Kanal > 48):");
  for (const b of bericht) console.log(`    ${b.name.padEnd(12)} ${b.pose.padEnd(7)} ${b.abweichend.padStart(5)} %`);
  console.log(`\n  ${Object.keys(PROBEN).length * Object.keys(POSEN).length} Bilder und 4 laufende in ${ordner}\n`);
}

// --- Bilder fuer den Laden ----------------------------------------------------

/**
 * DIE BILDER AUF REITERN UND KARTEN - aus dem Rig, nicht frei gezeichnet.
 *
 * Frei gezeichnete Schuhe waren "klobige Kaesten, die nicht wie die
 * Turnschuhe des Wolfs aussehen" (Betreiber). Jetzt zeigt jede Karte das
 * Stueck Wolf, das der Artikel aendert, in den Farben des Artikels:
 *
 *   schuh   das nahe Bein ab dem Stutzen, Seitenansicht; der Unterschenkel ist
 *           um 20 Grad gedreht, damit die Sohle waagerecht steht
 *   kopf    der Kopf mit Augen - fuer Kopf-Artikel mit dem Artikel darauf,
 *           fuer Fellfarbe und Muster im neuen Fell
 *   augen   die Augen aus der Naehe, in einem Oval wie unter der Lupe: Am
 *           ganzen Kopf ist die Iris auf der Karte keine zehn Punkte gross
 *           (ADR 0071)
 *
 * Das Trikot bleibt gezeichnet (szene-fanshop.ts): Aus dem Rig waere es ein
 * Rumpf ohne Kopf - das will auf einer Kinderkarte niemand sehen.
 *
 * Gefaerbt wird ueber die Pfadfarben (umfaerber), das Muster ueber seine
 * Maske - beides dieselbe Einteilung wie die Karten fuers Spiel.
 *
 * Die Ausschnitte sind Rig-Koordinaten der Ruhelage. Gezeichnet wird so,
 * dass ein Bild LADEN_BREITE Bildpunkte breit wird; danach wird der leere
 * Rand abgeschnitten. Das Spiel passt jedes Bild in seinen Platz ein - wie
 * gross es dort erscheint, entscheidet die Szene, nicht dieses Blatt.
 */
const LADEN_BREITE = 320;
const LADEN_AUSSCHNITT = {
  schuh: { teile: ["bein-vorn"], pose: { "bein-vorn-u": 20 }, rahmen: { x: 360, y: 646, breite: 204, hoehe: 150 } },
  kopf: { teile: ["kopf", "auge-hinten", "auge-vorn", "artikel"], rahmen: { x: 160, y: 20, breite: 410, hoehe: 444 } },
  augen: { teile: ["kopf", "auge-hinten", "auge-vorn"], rahmen: { x: 293, y: 199, breite: 214, hoehe: 136 }, oval: true },
};
/** Je Technik eines Platzes (logik/fanshop.ts, TECHNIK): Ein neuer Platz mit vorhandener Technik bekommt so seine Bilder. */
const AUSSCHNITT_FUER = { schuhe: "schuh", aufsatz: "kopf", fellfarbe: "kopf", fellmuster: "kopf", augen: "augen" };
/** Der Ring um das Oval, in Bildpunkten des Ladenbilds. */
const OVAL_RING = 8;

/** Ein Ladenbild: `look` wie im Spiel (logik/fanshop.ts), `art` ein LADEN_AUSSCHNITT. */
async function ladenBild(look, art) {
  const { teile: welche, rahmen: r, pose = {}, oval = false } = LADEN_AUSSCHNITT[art];
  // Ohne Gelenkscheiben: Ohne den Rumpf davor stuende die Kniescheibe als graue Kugel am Schuh.
  const nur = (bau) => ({ ...bau, REIHENFOLGE: bau.REIHENFOLGE.filter((n) => welche.includes(n)), SCHEIBEN: {} });
  const opt = { breite: r.breite, hoehe: r.hoehe, hintergrund: "none", rahmen: r };
  const b = LADEN_BREITE, h = Math.round((LADEN_BREITE * r.hoehe) / r.breite);
  const svgMit = async (farben) => {
    const neu = umfaerber(farben);
    let t = teileUmfaerben(teile, neu);
    // Die Karte zeigt einen Aufsatz allein (anprobiert am Wolf der Vorlage), also hoechstens einen - in seiner Farbe.
    const auf = look.aufsaetze?.[0];
    if (auf && welche.includes("artikel")) t = { ...t, artikel: await artikelTeil(auf, look.aufsatzVerlauf?.[auf]) };
    return figurSvg(t, pose, nur(bauUmfaerben(artikelBau(true), neu)), opt);
  };
  const bild = await zeichnen(await svgMit(look), b, h);
  if (look.muster) {
    // Wie im Spiel: wo die Musterkarte traegt, gilt der Verlauf des Musters statt des Fells.
    const formen = gruppenLesen(await readFile(`${WURZEL}kunst/muster/${look.muster.name}.svg`, "utf8"));
    const { teile: mt, defs } = musterTeile(teile, formen);
    const maske = musterVerdichten(await zeichnen(
      figurSvg(mt, pose, nur(bauUmfaerben(BAU, () => "#000000")), { ...opt, rand: 0 }).replace("<defs>", `<defs>${defs}`), b, h));
    const gemustert = await zeichnen(await svgMit({ ...look, fell: look.muster.verlauf }), b, h);
    for (let i = 0; i < bild.length; i += 4) {
      const m = maske[i] / 255;
      for (let k = 0; k < 3; k++) bild[i + k] = Math.round(bild[i + k] * (1 - m) + gemustert[i + k] * m);
    }
  }
  if (oval) return ovalFassen(bild, b, h);
  return sharp(bild, { raw: { width: b, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer({ resolveWithObject: true });
}

/**
 * Das Bild in ein Oval mit dunklem Ring: Der Ausschnitt schneidet mitten
 * durchs Fell, und eine gerade Schnittkante sieht aus wie ein Fehler. Die
 * Kante des Ovals wird vierfach abgetastet, damit sie so weich ist wie die
 * Zeichnung.
 */
async function ovalFassen(bild, b, h) {
  const cx = b / 2, cy = h / 2, rx = b / 2 - OVAL_RING / 2, ry = h / 2 - OVAL_RING / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    let drin = 0;
    for (let u = 0; u < 4; u++) for (let v = 0; v < 4; v++) {
      const dx = (x + (u + 0.5) / 4 - cx) / rx, dy = (y + (v + 0.5) / 4 - cy) / ry;
      if (dx * dx + dy * dy <= 1) drin++;
    }
    const i = (y * b + x) * 4;
    bild[i + 3] = Math.round((bild[i + 3] * drin) / 16);
  }
  const ring = `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}">`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#18181B" stroke-width="${OVAL_RING}"/></svg>`;
  return sharp(bild, { raw: { width: b, height: h, channels: 4 } })
    .composite([{ input: Buffer.from(ring) }]).png().toBuffer({ resolveWithObject: true });
}

/**
 * Alle Ladenbilder: je Artikel eines. Reiter und Unterreiter zeigen das Bild
 * eines ihrer Artikel (BEREICHE im Katalog), brauchen also keine eigenen.
 */
async function ladenBilder() {
  const stand = leer();
  const auftrag = KATALOG.filter((a) => AUSSCHNITT_FUER[TECHNIK[a.platz]])
    .map((a) => [a.id, anprobieren(stand, KATALOG, a), AUSSCHNITT_FUER[TECHNIK[a.platz]]]);
  // Ein Fellmuster ist eine Maske mit dem Ton der Fellfarbe (ADR 0081): seine
  // Karte zusaetzlich in jeder Fellfarbe, als "<muster>@<fell>". Der Laden zeigt
  // die, deren Fell der Wolf gerade hat; ohne Fellfarbe das Bild auf Grau.
  const fellPlatz = Object.keys(TECHNIK).find((p) => TECHNIK[p] === "fellfarbe");
  for (const fell of KATALOG.filter((f) => f.platz === fellPlatz && !f.grund)) {
    for (const m of KATALOG.filter((a) => TECHNIK[a.platz] === "fellmuster"))
      auftrag.push([`${m.id}@${fell.id}`, anprobieren(stand, KATALOG, m, probieren({}, fell)), AUSSCHNITT_FUER.fellmuster]);
  }
  return Promise.all(auftrag.map(async ([name, look, art]) => ({ name, ...(await ladenBild(look, art)) })));
}

/**
 * Alle Ladenbilder auf ein Blatt, mit einer Liste im Format, das Phaser als
 * Atlas laedt (JSON-Hash). Zurueck kommt die Groesse der PNG-Datei.
 */
async function ladenBlatt() {
  const bilder = await ladenBilder();
  const BLATT = 1600, LUFT = 4;
  let x = 0, y = 0, zeile = 0;
  const frames = {}, teile = [];
  for (const { name, data, info } of bilder) {
    if (x + info.width > BLATT) { x = 0; y += zeile + LUFT; zeile = 0; }
    frames[name] = { frame: { x, y, w: info.width, h: info.height }, rotated: false, trimmed: false,
                     spriteSourceSize: { x: 0, y: 0, w: info.width, h: info.height },
                     sourceSize: { w: info.width, h: info.height } };
    teile.push({ input: data, left: x, top: y });
    x += info.width + LUFT;
    zeile = Math.max(zeile, info.height);
  }
  const hoehe = y + zeile;
  await sharp({ create: { width: BLATT, height: hoehe, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(teile).png({ compressionLevel: 9, effort: 10 }).toFile(ZIEL + "fanshop-bilder.png");
  await writeFile(ZIEL + "fanshop-bilder.json", JSON.stringify({
    frames, meta: { image: "fanshop-bilder.png", size: { w: BLATT, h: hoehe }, scale: "1",
                    hinweis: "Erzeugt von werkzeug/fanshop-atlas.mjs (ADR 0048). Nicht von Hand aendern." },
  }) + "\n");
  return (await stat(ZIEL + "fanshop-bilder.png")).size;
}

/** Die Ladenbilder einzeln, in voller Groesse auf Weiss - zum Ansehen. */
async function ladenBilderAnsehen(ordner) {
  await mkdir(ordner, { recursive: true });
  for (const { name, data } of await ladenBilder()) {
    await writeFile(`${ordner}/${name}.png`, await sharp(data).flatten({ background: "#ffffff" }).png().toBuffer());
  }
  console.log(`  Ladenbilder in ${ordner}`);
}

// Schutz gegen stilles Auseinanderlaufen: Die Fellpfade muessen in der Karte
// auch wirklich als Fell ankommen.
if (bereichVon("kopf", "#B9BFC7") !== "fell") throw new Error("Fellgrau wird nicht als Fell erkannt");

const i = process.argv.indexOf("--muster");
const j = process.argv.indexOf("--laden");
if (i > 0) await musterBilder(process.argv[i + 1] ?? "muster");
else if (j > 0) await ladenBilderAnsehen(process.argv[j + 1] ?? "laden");
else if (process.argv.includes("--kopf")) await kopfPruefen();
else if (process.argv.includes("--blatt")) await einBlatt(process.argv[process.argv.indexOf("--blatt") + 1]);
else await allesBauen();
