#!/usr/bin/env node
/**
 * STIMMT DIE SPRUNG-HUELLE? - gegen das echte Spiel (ADR 0094).
 *
 * Aufruf (Entwicklungsserver mit eigenem Port):
 *   SPIEL_URL=http://localhost:5342/ node werkzeug/sprung-huelle-pruefen.mjs [--port 9272] [--sichtbar] [--kurz]
 *
 * src/logik/sprung-huelle.ts rechnet aus den Physikwerten, wie weit und wie hoch
 * ein Wolf springt. Hier wird das nicht noch einmal gerechnet, sondern gespielt:
 * Fuer jeden Fall entsteht ein Bauplan (Absprungflaeche, Wasser, Landeflaeche),
 * das Spiel liest ihn mit dem strengen Leser wie einen aus dem Netz und spielt
 * ihn mit festen Tasten:
 *
 *   knapp innerhalb   Luecke = sprungWeite (bzw. Hoehe = sprungHoehe):
 *                     mindestens ein Absprungbild landet drueben.
 *   knapp ausserhalb  ein Spielpixel mehr: kein Absprungbild landet drueben.
 *
 * Mit Anlauf rennt der Wolf von einem von vier Startpunkten los, die um je zwei
 * Spielpixel versetzt sind - so kommt er in vier Phasen an die Kante (siehe
 * sprung-huelle.ts). Gemessen wird die Phase im Spiel, gerechnet die Weite fuer
 * genau diese Phase (`sprungWeiteBei`), und Springen wird in jedem Bild rund um
 * die Kante einmal gedrueckt (Kojotenzeit eingeschlossen). Aus dem Stand steht
 * er mit der Mitte an der Kante (STAND_VOR) und drueckt rechts und Springen zugleich.
 * Drueben heisst: am Boden, Sohle auf der Oberkante der Landeflaeche, Koerper
 * ueber ihr. `--kurz` nimmt zwei Phasen auf gleicher Hoehe und die
 * Sprunghoehe (fuer die CI).
 *
 * Die Raeuberleiter (zu zweit) prueft dieses Werkzeug nicht: Sie steht in den
 * festen Folgen der Koop-Level (probe/<level>-zuzweit.json), deren Mauern unter
 * raeuberHoehe() liegen.
 *
 * Exit 0 gruen, 1 rot.
 */
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { KACHEL, KOERPER_BREIT } from "../src/logik/werte.ts";
import { sprungHoehe, sprungWeite, sprungWeiteBei, STAND_VOR } from "../src/logik/sprung-huelle.ts";

const schalter = (n, vor) => { const i = process.argv.indexOf(n); return i < 0 ? vor : (process.argv[i + 1] ?? vor); };
const PORT = Number(schalter("--port", 9272));
const SICHTBAR = process.argv.includes("--sichtbar");
const KURZ = process.argv.includes("--kurz");
const KANTE = 20, BODEN = 13;

/** Ein Bauplan: Absprung bis KANTE, Luecke `g` (Kacheln, Wasser), Landeflaeche `dy` hoeher (negativ: tiefer). */
function bauplan(g, dy) {
  const zA = dy < 0 ? BODEN + dy : BODEN, zB = dy < 0 ? BODEN : BODEN - dy;
  const bis = KANTE + g + 40;
  return {
    art: "fehntjer-woelfe-bauplan", version: 1,
    kopf: { typ: "allein", kulisse: "spetzerfehn", groesse: 250, name: [0, 0] },
    level: {
      LEVEL_BREITE: 250, BODEN_ZEILE: BODEN, OBEN: 6,
      GELAENDE: [[0, KANTE, zA], [KANTE + g, bis, zB], [bis, 250, BODEN]],
      KANAL: g > 0 ? [[KANTE, KANTE + g]] : [],
      NIEDRIG: [], DINGE: [], SCHMUCK: [], POKALE: [], BAELLE: [], KLAPPEN: [], KAEHNE: [],
      FUECHSE: [], KEILER: [], RETTUNG: [2], STADION: { x: 240 },
      GRENZEN: { bronze: 10, silber: 20, gold: 30, torBaelle: 1 },
    },
  };
}

const { werten, schliessen } = await messChrome({ level: "probe", port: PORT, sichtbar: SICHTBAR });

/** Bauplan eintragen, Szene darauf starten, warten bis sie steht. */
async function laden(b) {
  return werten(`(async () => {
    const m = await import("/spiel/bauplan-laden.ts");
    const r = m.bauplanEintragen(${jsWert(b)}, "netz");
    if (!r.ok) return { fehler: r.fehler };
    const g = globalThis.messhaken;
    const alt = g.scene.getScene("probe");
    await new Promise((fertig) => { alt.events.once("create", fertig); g.scene.start("probe", { level: r.name, spieler: 1 }); });
    const s = g.scene.getScene("probe");
    return { name: r.name, herkunft: s.levelHerkunft, summe: s.levelSumme };
  })()`, 120_000);
}

/** Eine Folge spielen; gelandet, wenn ein Bild am Boden auf der Landeflaeche steht. */
async function spielen(start, folge, b0, zB) {
  return werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene("probe");
    const e = await s.botFolge(${start}, ${jsWert(folge)},
      { startwert: 1, verwundbar: true, abbrechenBeiTod: true, abbrechenBeiZiel: false, spur: true, zellenAlle: 0 });
    const drueben = e.spur.some((p) => p.b && Math.abs(p.y - ${zB}) < 0.02 && p.x + ${KOERPER_BREIT / 2} > ${b0});
    // Das letzte Bild auf der Kante: wann und wo (linke Koerperkante zur Kante, px) - die Phase.
    const i = e.spur.findIndex((p, j) => j > 0 && e.spur[j - 1].b && !p.b) - 1;
    return { drueben, ende: e.ende, kante: i >= 0 ? i : null,
             phase: i >= 0 ? (e.spur[i].x - ${KOERPER_BREIT / 2} - ${KANTE}) * ${KACHEL} : null };
  })()`, 300_000);
}

/** Je Startpunkt: in welchem Bild und in welcher Phase der rennende Wolf die Kante verlaesst. */
const kanten = new Map();
async function kanteVon(start) {
  if (!kanten.has(start)) {
    await laden(bauplan(10, 0));
    const r = await spielen(start, [{ t: "R", n: 200 }], KANTE + 10, BODEN);
    if (r.kante === null) throw new Error(`Start ${start}: Der Wolf verlaesst die Kante nicht`);
    kanten.set(start, { bild: r.kante, phase: r.phase });
  }
  return kanten.get(start);
}

/**
 * Gelingt der Sprung? Mit Anlauf vom Startpunkt `start` (Kacheln), Springen in jedem Bild rund
 * um die Kante einmal gedrueckt; aus dem Stand (start null) mit der Mitte an der Kante.
 */
async function gelingt(g, dy, start) {
  const b = bauplan(g, dy);
  const l = await laden(b);
  if (l.fehler) throw new Error(`Bauplan abgelehnt: ${JSON.stringify(l.fehler)}`);
  if (l.herkunft !== "bauplan") throw new Error("Die Szene spielt nicht den Bauplan");
  const zB = dy < 0 ? BODEN : BODEN - dy, b0 = KANTE + g;
  if (start === null) return (await spielen(KANTE - STAND_VOR, [{ t: "RJ", n: 150 }], b0, zB)).drueben;
  const { bild } = await kanteVon(start);
  // Das Folgenbild f+1 drueckt; Bild `bild` der Spur ist das letzte auf der Kante (Spur ab Bild 1).
  for (let f = Math.max(1, bild - 12); f <= bild + 9; f++)
    if ((await spielen(start, [{ t: "R", n: f }, { t: "RJ", n: 150 }], b0, zB)).drueben) return true;
  return false;
}

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const px = 1 / KACHEL;
const f = (n) => n.toFixed(3);

try {
  // --suchen <dy> [--stand]: die groesste Luecke im Spiel suchen, Pixel fuer Pixel um die Huelle herum (zum Nachmessen).
  if (process.argv.includes("--suchen")) {
    const dy = Number(schalter("--suchen", 0)), stand = process.argv.includes("--stand");
    const start = stand ? null : 3, ph = stand ? null : (await kanteVon(3)).phase;
    const w = stand ? sprungWeite(dy, false) : sprungWeiteBei(dy, ph);
    if (ph !== null) console.log(`  Phase ${ph.toFixed(3)} px`);
    for (let d = -8; d <= 4; d++) console.log(`  Luecke ${f(w + d * px)} (${d >= 0 ? "+" : ""}${d} px): ${await gelingt(w + d * px, dy, start) ? "gelingt" : "scheitert"}`);
    process.exit(0);
  }
  // Mit Anlauf: vier Startpunkte, also vier Phasen; aus dem Stand eine Stellung.
  const STARTS = KURZ ? [3, 3 + 4 / KACHEL] : [3, 3 + 2 / KACHEL, 3 + 4 / KACHEL, 3 + 6 / KACHEL];
  const HOEHEN = KURZ ? [0] : [-2, -1, 0, 1, 2, 2.5, 3];
  const STAND = KURZ ? [] : [-1, 0, 1, 2];
  console.log(`Sprung-Huelle gegen das Spiel: je Fall die Luecke der Huelle (gelingt) und einen Spielpixel mehr (scheitert)`);
  for (const start of STARTS) {
    const { phase } = await kanteVon(start);
    for (const dy of HOEHEN) {
      const w = sprungWeiteBei(dy, phase);
      const innen = await gelingt(w, dy, start), aussen = await gelingt(w + px, dy, start);
      pruefe(innen && !aussen, `mit Anlauf, Phase ${phase.toFixed(2)} px, ${dy >= 0 ? "+" : ""}${dy} hoch: Luecke ${f(w)} gelingt (${innen ? "ja" : "NEIN"}), `
        + `${f(w + px)} scheitert (${aussen ? "NEIN, gelingt" : "ja"})`);
      pruefe(sprungWeite(dy) <= w, `  ... und die Huelle fuer jede Phase (${f(sprungWeite(dy))}) liegt nicht darueber`);
    }
  }
  for (const dy of STAND) {
    const w = sprungWeite(dy, false);
    const innen = await gelingt(w, dy, null), aussen = await gelingt(w + px, dy, null);
    pruefe(innen && !aussen, `aus dem Stand, ${dy >= 0 ? "+" : ""}${dy} hoch: Luecke ${f(w)} gelingt (${innen ? "ja" : "NEIN"}), `
      + `${f(w + px)} scheitert (${aussen ? "NEIN, gelingt" : "ja"})`);
  }
  for (const start of KURZ ? [3] : [3, null]) {
    const h = sprungHoehe(start !== null);
    const innen = await gelingt(0, h, start), aussen = await gelingt(0, h + px, start);
    pruefe(innen && !aussen, `Sprunghoehe ${start !== null ? "mit Anlauf" : "aus dem Stand"}: ${f(h)} Kacheln gelingt (${innen ? "ja" : "NEIN"}), `
      + `${f(h + px)} scheitert (${aussen ? "NEIN, gelingt" : "ja"})`);
  }
} finally {
  await schliessen();
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Die Sprung-Huelle stimmt mit dem Spiel ueberein.");
process.exit(rot ? 1 : 0);
