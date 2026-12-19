#!/usr/bin/env node
/**
 * FESTE FAELLE FUER auflage() - ohne Browser, in einer Sekunde.
 *
 * Aufruf: node werkzeug/auflage-faelle.mjs
 *
 * Laeuft auch in jedem Bau mit: werkzeug/schweben-pruefen.mjs importiert
 * faelleRechnen() und haelt `npm run spiel:bauen` an, sobald ein Fall rot ist.
 *
 * Jeder Fall nennt, was herauskommen MUSS. Zwei Sorten:
 *
 *   - gegen die ECHTEN Flaechen des Probelevels (oberflaechen() aus
 *     level-probe.ts und kulisse-teile.json, samt gemalter Narbe) - dort,
 *     wo die Befunde aus dem Plan sitzen und wo es im Level eng wird;
 *   - gegen AUSGEDACHTE Flaechen, wo eine Grenze auf den Pixel genau sitzen
 *     soll. Bis zum 18.12.2026 liefen auch die gegen den echten Lauf 0-15;
 *     seit die Regel die gemalte Narbe prueft, hat der Kerben, und ein
 *     "genau 80 %" laege dann an der Zeichnung statt an der Regel. Der
 *     ausgedachte Lauf hat dieselbe Spanne (0-15, Zeile 13), nur keine Narbe.
 *     Was die Narbe selbst tut, pruefen eigene Faelle mit ausgedachter
 *     Kerbe - und die Befunde des Plans an den echten Stellen.
 *
 * Die Teile sind ausgedacht oder tragen die Masse aus kulisse-teile.json.
 *
 * Exit 1, sobald ein Fall ROT ist.
 */
import { readFileSync } from "node:fs";
import { auflage, levelPlatzieren, oberflaechen, HOECHSTE_LUFT, MINDEST_AUFLAGE }
  from "../src/logik/auflage.ts";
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
/** Masse aus dem Atlas, mit der gemessenen Fussspanne. */
const ausAtlas = (name, art, extra = {}) => {
  const t = T[name];
  return teil(name, t.breite, t.hoehe, art, { oberkante: t.oberkante, tragend: t.tragend,
    fussVon: t.fussVon, fussBis: t.fussBis, fussUnten: t.fussUnten, ...extra });
};
/** Dasselbe, aber das ganze Bild als Fuss - so rechnete der Plan (B0), bevor es Fusswerte gab. */
const ohneFuss = (name, art) => {
  const t = T[name];
  return teil(name, t.breite, t.hoehe, art, { oberkante: t.oberkante, tragend: t.tragend });
};
const klotz = (art = "steht", extra = {}) => teil("klotz", 48, 48, art, extra);

/** Ausgedachte Flaechen fuer Grenzfaelle - in Pixeln, Kachel 48. */
const flaeche = (id, von, bis, oben, extra = {}) => ({ id, art: "ding", quelle: id,
  von, bis, oben, unten: oben + 40, wasser: false, beweglich: false, ...extra });

/** Der Lauf 0-15 auf Zeile 13 - ohne Narbe, wie ein Koerper ihn haette. */
const LAUF = [flaeche("lauf", 0, 720, 624, { art: "gelaende", quelle: "Lauf 0,0-15,0", unten: 720 })];
/** Lauf 0-20 und darauf eine Kante ab 10 (Zeile 10), wie Lauf 77-95 und Kante 82-95. */
const STUFE = [
  flaeche("unten", 0, 960, 624, { art: "gelaende", quelle: "Lauf 0,0-20,0", unten: 720 }),
  flaeche("kante", 480, 960, 480, { art: "gelaende", quelle: "Kante 10,0-20,0", unten: 720 }),
];
/** Ein Lauf mit gemalter Narbe auf der Koerperlinie und einer Kerbe bei 120-130 px. */
const kerbe = (tief) => [flaeche("narbig", 0, 720, 624, { art: "gelaende", quelle: "Lauf 0,0-15,0",
  unten: 720, narbe: (gx) => (gx >= 120 && gx < 130 ? 624 + tief : 624) })];

const faelle = [
  // --- Boden und Kante (ausgedacht, ohne Narbe) -------------------------
  { name: "Mitte eines Bodens",
    r: () => auflage(klotz(), 5, LAUF), ok: true, y: 624, anteil: 1, luft: 0 },
  { name: "Ueberhang 10 % an der Kante 15,0",
    r: () => auflage(klotz(), 14.1, LAUF), ok: true, y: 624, anteil: 0.9 },
  { name: "Ueberhang 20 % - genau die Grenze von 80 %",
    r: () => auflage(klotz(), 14.2, LAUF), ok: true, y: 624, anteil: 0.8 },
  { name: "Ueberhang 21 % - knapp drueber",
    r: () => auflage(klotz(), 14.21, LAUF), ok: false, enthaelt: ["79 %", "Boden endet bei 15,0"] },
  { name: "Ueberhang 30 %",
    r: () => auflage(klotz(), 14.3, LAUF), ok: false,
    gleich: "klotz bei 14,3: nur 70 % des Fusses haben Boden (Boden endet bei 15,0)" },
  { name: "Lauf vor einer Kante: unten",
    r: () => auflage(klotz(), 8.5, STUFE), ok: true, y: 624 },
  { name: "auf der Kante: oben",
    r: () => auflage(klotz(), 12, STUFE), ok: true, y: 480 },
  { name: "auf der Kante, Wahl unten - der Lauf darunter steckt in der Kante",
    r: () => auflage(klotz(), 12, STUFE, "unten"), ok: false, enthaelt: ["nur eine Ebene"] },
  { name: "Halb auf der Stufe zur Kante",
    r: () => auflage(klotz(), 9.5, STUFE), ok: false, enthaelt: ["50 %"] },

  // --- Die gemalte Narbe ---------------------------------------------------
  { name: "Kerbe 2 px tief - noch innerhalb der Luft, die gilt",
    r: () => auflage(klotz(), 2, kerbe(2)), ok: true, y: 624, anteil: 1, luft: 2 },
  { name: "Kerbe 3 px tief, 10 von 48 px - 79 %, und die Meldung sagt wo",
    r: () => auflage(klotz(), 2, kerbe(3)), ok: false,
    gleich: "klotz bei 2,0: nur 79 % des Fusses haben Boden (Narbe bis 3,0 px unter dem Fuss bei 2,50-2,71)" },
  { name: "Narbe HOEHER als der Koerper (Gras ueber der Linie) - der Fuss steht darin",
    r: () => auflage(klotz(), 2, kerbe(-4)), ok: true, y: 624, anteil: 1 },
  { name: "Fussspanne zaehlt auch bei der Narbe: Kerbe neben dem schmalen Fuss",
    r: () => auflage(klotz("steht", { fussVon: 0, fussBis: 20 }), 2, kerbe(8)), ok: true, anteil: 1 },
  // Die Befunde aus dem Plan (Abschnitt 6) an ihren echten Stellen:
  { name: "Birke bei 6: Kerbe im Stickerrand unter dem Stamm (Befund B0)",
    r: () => auflage(ausAtlas("birke", "steht"), 6, F), ok: false,
    gleich: "birke bei 6,0: nur 0 % des Fusses haben Boden (Narbe bis 4,0 px unter dem Fuss bei 6,79-7,17)" },
  { name: "Schilfkolben bei 41,3: auf dem abgerundeten Laufanfang (Befund B0)",
    r: () => auflage(ausAtlas("schilfkolben", "steht"), 41.3, F), ok: false,
    enthaelt: ["Narbe bis", "unter dem Fuss bei 41,"] },
  { name: "Schilfkolben bei 41,6 - wo er jetzt steht",
    r: () => auflage(ausAtlas("schilfkolben", "steht"), 41.6, F), ok: true, y: 624 },

  // --- Wasser und Ueberhang am echten Level --------------------------------
  // Nicht direkt hinter dem Ufer: Dort ragt torf-3 (bis 34,9) noch ins Bild.
  { name: "Fuss komplett ueber Wasser (Torfstich 36-41, hinter der Sode)",
    r: () => auflage(teil("wollgras", 40, 48, "steht"), 39.9, F), ok: false,
    enthaelt: ["kein Boden", "Wasser 36,0-41,0"] },
  // Die Meldung aus dem Plan hiess "nur 12 % ... (Boden endet bei 56,0)" -
  // das war der Koerper, mit dem ganzen Bild als Fuss. Gegen die Narbe
  // traegt am Laufende gar nichts mehr.
  // Gefragt am ersten Kanal: Bei 56 schliesst seit dem 19.12. die Klappe
  // buendig ans Ufer an, dort endet der Boden nicht mehr.
  { name: "wollgras bei 14,9, am Ufer - die Meldung aus dem Plan",
    r: () => auflage(ohneFuss("wollgras", "steht"), 14.9, F), ok: false,
    gleich: "wollgras bei 14,9: nur 0 % des Fusses haben Boden (Boden endet bei 15,0, "
      + "Narbe bis 11,5 px unter dem Fuss bei 14,90-15,00)" },
  { name: "wollgras bei 55,9 ohne Wahl - hoechste Flaeche ist die Klappe (R6)",
    r: () => auflage(ohneFuss("wollgras", "steht"), 55.9, F), ok: false,
    enthaelt: ["Klappe", "R6"] },

  // --- Kanal --------------------------------------------------------------
  { name: "seerose schwimmt (Kanal 95-113, Spiegel 640)",
    r: () => auflage(ausAtlas("seerose", "schwimmt"), 106.5, ohne("seerose bei 106,5")),
    ok: true, y: 640, anteil: 1 },
  { name: "seerose halb an Land (55,5) schwimmt nicht",
    r: () => auflage(ausAtlas("seerose", "schwimmt"), 55.5, F), ok: false,
    enthaelt: ["ueber Wasser", "Boden beginnt erst bei 56,0"] },
  { name: "pfahl steckt 28,8 px tief (Kanal 15-24) = Hoehe 668,8 wie vor der Regel",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: { wasser: 28.8 } }), 21.5,
      ohne("pfahl bei 21,5")), ok: true, y: 668.8 },
  { name: "pfahl steckt an Land 10 px in den Boden",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: { land: 10 } }), 5, LAUF),
    ok: true, y: 634 },
  { name: "steckt ohne eintauchen ist ein Fehler",
    r: () => auflage(ausAtlas("pfahl", "steckt"), 21.5, ohne("pfahl bei 21,5")), ok: false,
    enthaelt: ["eintauchen.wasser"] },
  { name: "steckt nur fuers Wasser vermessen, aber an Land - ein Fehler, keine Null",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: { wasser: 28.8 } }), 5, LAUF),
    ok: false, gleich: "pfahl bei 5,0: steckt im Land, aber ohne `eintauchen.land`" },
  { name: "Buelte an Land: steckt 6 px (AUFLAGE in regeln-kulisse.mjs)",
    r: () => auflage(ausAtlas("buelte-klein", "steckt", { eintauchen: T["buelte-klein"].eintauchen }),
      47, ohne("buelte-klein bei 47,0")), ok: true, y: 630 },
  // Der Steg-Pfosten 155,8 stand 2,5 px ueber einer Kerbe der Narbe (B0).
  { name: "Steg-Pfosten 155,8 ohne Einstecken - ueber der Kerbe",
    r: () => auflage({ name: "Steg-Pfosten", breite: 35.1, hoehe: 1, auflage: "steckt",
      eintauchen: { land: 0 } }, 155.434, F, "unten"), ok: false, enthaelt: ["Narbe bis 2,5 px"] },
  { name: "Steg-Pfosten 155,8 in der Platzierung: steckt 3 px, steht",
    r: () => levelPlatzieren(L, T).teile.find((t) => t.tabelle === "NIEDRIG" && t.nr === 0).ergebnis,
    ok: true, y: 627 },
  // Der Pfahl ist seit dem 18.12. aus dem Level genommen - gerade darum:
  // Wer ihn wieder hinsetzt, muss genau diese Meldung bekommen.
  { name: "pfahl bei 76 - der Kahn faehrt hinein",
    r: () => auflage(ausAtlas("pfahl", "steckt", { eintauchen: { wasser: 28.8 } }), 76, F),
    ok: false, enthaelt: ["ragt in Kahn", "beweglich"] },

  // --- Zwei Ebenen am echten Level ----------------------------------------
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
  { name: "Heide auf torf-2 (Moortreppe) - der Block deckt den Boden, eine Ebene",
    r: () => auflage(ausAtlas("heide", "steht"), 26.75, F), ok: true, y: 533 },

  // --- Bewegliches, Frei, Haengt ----------------------------------------
  { name: "Pokal frei in der Luft (ueber dem Kanal)",
    r: () => auflage(ausAtlas("pokal-gold", "frei"), 20, F), ok: true, y: null },
  { name: "Teil auf dem Kahn (R6)",
    r: () => auflage(klotz(), 67, F), ok: false, enthaelt: ["Kahn", "R6"] },
  { name: "Teil auf der geschlossenen Klappe (R6)",
    r: () => auflage(klotz(), 58, F), ok: false, enthaelt: ["Klappe", "R6"] },
  // Ein BALL darf auf Klappe und Kahn liegen - er faehrt mit (R6, s8b).
  // Gefragt wird die Platzierung des ganzen Levels, nicht auflage() allein:
  // Die entscheidet nur, dass er sonst richtig laege.
  ...[[7, "Klappe"], [8, "Kahn"]].map(([nr, worauf]) => ({
    name: `Ball ${nr} auf der ${worauf}: kein Verstoss, faehrt mit`,
    r: () => {
      const p = levelPlatzieren(L, T).teile.find((t) => t.tabelle === "BAELLE" && t.nr === nr);
      return { ...p.ergebnis, ok: p.verstoss === null, grund: p.verstoss ?? p.faehrtMit };
    },
    ok: true, enthaelt: [worauf, "faehrt mit", "R6, gebaut"] })),
  // "ok" heisst hier: auflage() bietet "faehrt mit" an (aufBeweglichem).
  { name: "Ball halb neben der Klappe - auflage() bietet kein Mitfahren an",
    r: () => { const e = auflage(ausAtlas("ball", "steht"), 55.6, F);
               return { ...e, ok: e.aufBeweglichem !== undefined }; },
    ok: false },
  { name: "Ball ganz auf der Klappe - auflage() bietet Mitfahren an",
    r: () => { const e = auflage(ausAtlas("ball", "steht"), 58.151, F);
               return { ...e, ok: e.aufBeweglichem !== undefined }; },
    // 624: Die Bohlen liegen buendig mit dem Ufer (Zeile 13).
    ok: true, y: 624 },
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
    r: () => auflage(klotz("steht", { fussVon: 20, fussBis: 30 }), 14.5, LAUF), ok: false,
    enthaelt: ["40 %"] },
  { name: "Fussspanne statt Bildbreite: Fuss ganz auf dem Boden, Bild ragt ueber",
    r: () => auflage(klotz("steht", { fussVon: 0, fussBis: 20 }), 14.5, LAUF), ok: true,
    y: 624, anteil: 1 },
  { name: "fussUnten: durchsichtiger Rand senkt die Bildunterkante",
    r: () => auflage(klotz("steht", { fussUnten: 3 }), 5, LAUF), ok: true, y: 627 },
];

const nah = (a, b) => Math.abs(a - b) < 1e-6;

/**
 * Alle Faelle rechnen, ohne zu drucken. Exportiert, weil die Bauprobe
 * (werkzeug/schweben-pruefen.mjs) dieselben Faelle im selben Prozess
 * braucht: Ein zweiter Node-Start kostete mehr als alle Faelle zusammen,
 * und eine zweite Liste waere eine zweite Wahrheit.
 *
 * @returns {Array<{ name: string, grund: string | undefined, fehler: string[] }>}
 */
export function faelleRechnen() {
  return faelle.map((f) => {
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
    return { name: f.name, grund: e.grund, fehler };
  });
}

if (import.meta.main) {
  console.log(`auflage() - ${faelle.length} feste Faelle `
    + `(Mindestauflage ${MINDEST_AUFLAGE * 100} %, hoechstens ${HOECHSTE_LUFT} px Luft)`);
  const ergebnisse = faelleRechnen();
  for (const { name, grund, fehler } of ergebnisse) {
    console.log(`  ${fehler.length ? "ROT  " : "GRUEN"}  ${name}`);
    if (grund) console.log(`           -> ${grund}`);
    for (const x of fehler) console.log(`           !! ${x}`);
  }
  const rot = ergebnisse.filter((r) => r.fehler.length).length;
  console.log(rot ? `ROT: ${rot} von ${faelle.length} Faellen.` : `GRUEN: alle ${faelle.length} Faelle.`);
  process.exit(rot ? 1 : 0);
}
