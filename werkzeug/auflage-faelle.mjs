#!/usr/bin/env node
/**
 * FESTE FAELLE FUER auflage() - ohne Browser, in einer Sekunde.
 *
 * Aufruf: node werkzeug/auflage-faelle.mjs
 *
 * Jeder Fall nennt, was herauskommen MUSS. Die meisten laufen gegen die
 * echten Flaechen des Probelevels (oberflaechen() aus level-probe.ts und
 * kulisse-teile.json), damit sie die Stellen treffen, an denen es im Level
 * eng wird; wo eine Grenze auf den Pixel genau sitzen soll, mit
 * ausgedachten Flaechen. Die Teile sind ausgedacht oder tragen die Masse
 * aus kulisse-teile.json - ohne Fusswerte, solange der Atlasbau sie nicht
 * misst.
 *
 * Exit 1, sobald ein Fall ROT ist.
 */
import { readFileSync } from "node:fs";
import { auflage, oberflaechen, HOECHSTE_LUFT, MINDEST_AUFLAGE } from "../src/logik/auflage.ts";
import * as L from "../src/logik/level-probe.ts";

const T = JSON.parse(readFileSync(
  new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;
const F = oberflaechen(L, T);
/** Ein Teil, das selbst eine Flaeche bildet, steht nicht auf sich selbst. */
const ohne = (quelle) => {
  const f = F.find((g) => g.quelle === quelle);
  if (!f) throw new Error(`Keine Flaeche "${quelle}" im Modell`);
  return F.filter((g) => g !== f);
};
const teil = (name, breite, hoehe, art, extra = {}) =>
  ({ name, breite, hoehe, auflage: art, ...extra });
const ausAtlas = (name, art, extra = {}) => {
  const t = T[name];
  return teil(name, t.breite, t.hoehe, art,
    { oberkante: t.oberkante, tragend: t.tragend, ...extra });
};
const klotz = (art = "steht", extra = {}) => teil("klotz", 48, 48, art, extra);

/** Ausgedachte Flaechen fuer Grenzfaelle - in Pixeln, Kachel 48. */
const flaeche = (id, von, bis, oben, extra = {}) => ({ id, art: "ding", quelle: id,
  von, bis, oben, unten: oben + 40, wasser: false, beweglich: false, ...extra });

const faelle = [
  // --- Boden und Kante ------------------------------------------------
  { name: "Mitte eines Bodens (Lauf 0-15)",
    r: () => auflage(klotz(), 5, F), ok: true, y: 624, anteil: 1, luft: 0 },
  { name: "Ueberhang 10 % an der Kante 15,0",
    r: () => auflage(klotz(), 14.1, F), ok: true, y: 624, anteil: 0.9 },
  { name: "Ueberhang 20 % - genau die Grenze von 80 %",
    r: () => auflage(klotz(), 14.2, F), ok: true, y: 624, anteil: 0.8 },
  { name: "Ueberhang 21 % - knapp drueber",
    r: () => auflage(klotz(), 14.21, F), ok: false, enthaelt: ["79 %", "Boden endet bei 15,0"] },
  { name: "Ueberhang 30 %",
    r: () => auflage(klotz(), 14.3, F), ok: false,
    gleich: "klotz bei 14,3: nur 70 % des Fusses haben Boden (Boden endet bei 15,0)" },
  // Nicht bei 36,5: Dort ragt torf-3 (32,5-37,0) noch ueber das Wasser.
  { name: "Fuss komplett ueber Wasser (Torfstich 36-41, hinter der Sode)",
    r: () => auflage(teil("wollgras", 40, 48, "steht"), 39.9, F), ok: false,
    enthaelt: ["kein Boden", "Wasser 36,0-41,0"] },
  { name: "wollgras bei 55,9, untere Ebene - die Meldung aus dem Plan",
    r: () => auflage(ausAtlas("wollgras", "steht"), 55.9, F, "unten"), ok: false,
    gleich: "wollgras bei 55,9: nur 12 % des Fusses haben Boden (Boden endet bei 56,0)" },
  { name: "wollgras bei 55,9 ohne Wahl - hoechste Flaeche ist die Klappe (R6)",
    r: () => auflage(ausAtlas("wollgras", "steht"), 55.9, F), ok: false,
    enthaelt: ["Klappe", "R6"] },

  // --- Kanal --------------------------------------------------------------
  { name: "seerose schwimmt (Kanal 56-77, Spiegel 640)",
    r: () => auflage(ausAtlas("seerose", "schwimmt"), 63, ohne("seerose bei 63,0")),
    ok: true, y: 640, anteil: 1 },
  { name: "seerose halb an Land (55,5) schwimmt nicht",
    r: () => auflage(ausAtlas("seerose", "schwimmt"), 55.5, F), ok: false,
    enthaelt: ["ueber Wasser", "Boden beginnt erst bei 56,0"] },
  { name: "pfahl steckt 28,8 px tief (Kanal 15-24) = heutige Hoehe 668,8",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: 28.8 }), 21.5,
      ohne("pfahl bei 21,5")), ok: true, y: 668.8 },
  { name: "pfahl steckt an Land 10 px in den Boden",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: 10 }), 5, F), ok: true, y: 634 },
  { name: "steckt ohne eintauchen ist ein Fehler",
    r: () => auflage(ausAtlas("pfahl", "steckt"), 21.5, ohne("pfahl bei 21,5")), ok: false,
    enthaelt: ["eintauchen"] },
  { name: "pfahl bei 76 - der Kahn faehrt hinein",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: 28.8 }), 76,
      ohne("pfahl bei 76,0")), ok: false, enthaelt: ["ragt in Kahn", "beweglich"] },

  // --- Zwei Ebenen ------------------------------------------------------
  { name: "Steg 155-161 ohne Wahl: oben auf dem Brett (Zeile 8,8)",
    r: () => auflage(teil("ball", 34, 34, "steht"), 157, F), ok: true, y: 422.4 },
  { name: "Steg 155-161, Wahl oben",
    r: () => auflage(teil("ball", 34, 34, "steht"), 157, F, "oben"), ok: true, y: 422.4 },
  { name: "Steg 155-161, Wahl unten: auf dem Boden darunter",
    r: () => auflage(teil("ball", 34, 34, "steht"), 157, F, "unten"), ok: true, y: 624 },
  { name: "Steg 155-161, Wahl unten, Birke zu hoch fuer die lichte Hoehe",
    r: () => auflage(ausAtlas("birke", "steht"), 157, F, "unten"), ok: false,
    enthaelt: ["ragt in Steg 155,0-161,0"] },
  { name: "Hochmoorkante 82-95 (Zeile 10): oben drauf",
    r: () => auflage(klotz(), 85, F), ok: true, y: 480 },
  { name: "Hochmoorkante: Wahl unten - der Lauf darunter steckt in der Kante",
    r: () => auflage(klotz(), 85, F, "unten"), ok: false, enthaelt: ["nur eine Ebene"] },
  { name: "Lauf vor der Hochmoorkante (77,5): unten",
    r: () => auflage(klotz(), 77.5, F), ok: true, y: 624 },
  { name: "Halb auf der Stufe zur Kante (81,5)",
    r: () => auflage(klotz(), 81.5, F), ok: false, enthaelt: ["50 %"] },

  // --- Bewegliches, Frei, Haengt ----------------------------------------
  { name: "Pokal frei in der Luft (ueber dem Kanal)",
    r: () => auflage(ausAtlas("pokal-gold", "frei"), 20, F), ok: true, y: null },
  { name: "Teil auf dem Kahn (R6)",
    r: () => auflage(klotz(), 67, F), ok: false, enthaelt: ["Kahn", "R6"] },
  { name: "Teil auf der geschlossenen Klappe (R6)",
    r: () => auflage(klotz(), 58, F), ok: false, enthaelt: ["Klappe", "R6"] },
  { name: "haengt gibt es noch nicht",
    r: () => auflage(klotz("haengt"), 5, F), ok: false, enthaelt: ["noch nicht gebaut"] },

  // --- Grenzen der Regel, mit ausgedachten Flaechen ----------------------
  { name: `${HOECHSTE_LUFT} px Hoehenunterschied sind eine Ebene`,
    r: () => auflage(klotz(), 80 / 48, [flaeche("a", 0, 100, 100), flaeche("b", 100, 200, 102)]),
    ok: true, y: 100, anteil: 1, luft: 2 },
  { name: `${HOECHSTE_LUFT + 1} px sind zwei Ebenen - die hoehere traegt nur 20 von 48 px`,
    r: () => auflage(klotz(), 80 / 48, [flaeche("a", 0, 100, 100), flaeche("b", 100, 200, 103)]),
    ok: false, enthaelt: ["42 %", "Boden endet bei 2,1"] },
  { name: "Fussspanne statt Bildbreite: schmaler Fuss ueber der Kante",
    r: () => auflage(klotz("steht", { fussVon: 20, fussBis: 30 }), 14.5, F), ok: false,
    enthaelt: ["40 %"] },
  { name: "Fussspanne statt Bildbreite: Fuss ganz auf dem Boden, Bild ragt ueber",
    r: () => auflage(klotz("steht", { fussVon: 0, fussBis: 20 }), 14.5, F), ok: true,
    y: 624, anteil: 1 },
  { name: "fussUnten: durchsichtiger Rand senkt die Bildunterkante",
    r: () => auflage(klotz("steht", { fussUnten: 3 }), 5, F), ok: true, y: 627 },
];

let rot = 0;
const nah = (a, b) => Math.abs(a - b) < 1e-6;
console.log(`auflage() - ${faelle.length} feste Faelle `
  + `(Mindestauflage ${MINDEST_AUFLAGE * 100} %, hoechstens ${HOECHSTE_LUFT} px Luft)`);
for (const f of faelle) {
  const e = f.r();
  const fehler = [];
  if (e.ok !== f.ok) fehler.push(`ok ${e.ok} statt ${f.ok}`);
  if ("y" in f && !(f.y === null ? e.y === null : e.y !== null && nah(e.y, f.y)))
    fehler.push(`y ${e.y} statt ${f.y}`);
  if ("anteil" in f && !nah(e.getragenAnteil, f.anteil))
    fehler.push(`Anteil ${e.getragenAnteil} statt ${f.anteil}`);
  if ("luft" in f && !nah(e.luftPx, f.luft)) fehler.push(`Luft ${e.luftPx} statt ${f.luft}`);
  for (const t of f.enthaelt ?? [])
    if (!(e.grund ?? "").includes(t)) fehler.push(`Grund ohne "${t}"`);
  if (f.gleich && e.grund !== f.gleich) fehler.push(`Grund weicht ab`);
  if (fehler.length) rot++;
  console.log(`  ${fehler.length ? "ROT  " : "GRUEN"}  ${f.name}`);
  if (e.grund) console.log(`           -> ${e.grund}`);
  for (const x of fehler) console.log(`           !! ${x}`);
}
console.log(rot ? `ROT: ${rot} von ${faelle.length} Faellen.` : `GRUEN: alle ${faelle.length} Faelle.`);
process.exit(rot ? 1 : 0);
