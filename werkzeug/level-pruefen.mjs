#!/usr/bin/env node
/**
 * STIMMT EIN LEVEL IN SICH? - die zweite Bauprobe, ohne Browser (ADR 0033).
 *
 * Aufruf: node werkzeug/level-pruefen.mjs [--leise]     (oder: npm run level:pruefen)
 *
 * schweben-pruefen.mjs fragt, ob jedes Teil aufliegt. Hier geht es um das,
 * was man beim Bauen eines NEUEN Levels vergisst und erst beim Spielen merkt:
 *
 *   Pokal     Gold liegt ueber dem, was ohne einen Ball geht - sonst sind die
 *             Baelle fuers Ergebnis ohne Bedeutung. Und Gold ist erreichbar.
 *   Tor       Es liegen mehr Baelle im Level, als das Tor verlangt, und genug
 *             Punkte VOR dem Stadion: Hinter dem Tor ist nichts mehr zu holen.
 *   Boden     Wo kein Gelaende ist, ist ein Kanal; jedes Stueck ist lang genug
 *             fuer seine beiden Enden; das Stadion passt ins Level.
 *   Figuren   Gegner stehen in ihrem Revier, Rettungspunkte an Land.
 *   Koop      Was nur zu zweit geht, steht nur in Koop-Leveln (ADR 0044, 0053);
 *             die Saison ist allein, KOOP_LEVEL zu zweit. Eine Raeuberleiter-
 *             Mauer ist allein zu hoch und zu zweit sicher zu schaffen. An
 *             keiner Koop-Stelle laeuft ein Fuchs (Betreiber, 24.12.2026).
 *   Laenge    Der Platin-Weg des Lerners dauert LAENGE Sekunden (ADR 0036).
 *             Nur ein Weg fuer genau diese Leveldaten zaehlt; ohne ihn steht
 *             da "nicht gemessen", und der Bau laeuft weiter - ein Level im
 *             Entstehen hat noch keinen. Ein Koop-Level hat keinen Lerner; dort
 *             zaehlt die feste Folge zu zweit (probe/<name>-zuzweit.json,
 *             werkzeug/folge-zuzweit.mjs), und sie muss das Level schaffen.
 *
 * Was es NICHT sagt: ob man durchkommt. Das beweist nur der Lerner.
 *
 * Die Regeln stehen in src/logik/bauregeln.ts (levelRegeln fuer jedes Level,
 * eingebautRegeln fuer Saison, Koop und Laenge); dieses Werkzeug liest Atlas und
 * Messungen und gibt aus.
 *
 * Exit 0 gruen, 1 rot, 2 nicht pruefbar (Atlas fehlt).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { ALLE_LEVEL, BUEHNEN, KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { eingebautRegeln, levelRegeln } from "../src/logik/bauregeln.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";

// Die Regeln selbst stehen in src/logik/bauregeln.ts (ADR 0094): Der Levelmaker
// prueft im Browser mit denselben. Hier bleibt, was Dateien braucht - der Atlas,
// die Leveldateien und die Messungen der Laenge.
const LEISE = process.argv.includes("--leise");
const ort = (p) => new URL(`../${p}`, import.meta.url);
const TEILE = "ausgabe/atlas/kulisse-teile.json";
if (!existsSync(ort(TEILE))) { console.log(`NICHT PRUEFBAR: ${TEILE} fehlt - erst \`npm run kulisse\`.`); process.exit(2); }
const teile = JSON.parse(readFileSync(ort(TEILE), "utf8")).teile;
const json = (p) => existsSync(ort(p)) ? JSON.parse(readFileSync(ort(p), "utf8")) : null;

let rot = 0;
const namen = new Set();
for (const { name, titel, daten: L, laengstens } of ALLE_LEVEL) {
  const zeilen = [];
  const pruefe = (ok, text) => { if (!ok) rot++; if (!ok || !LEISE) zeilen.push(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

  pruefe(/^[a-z0-9-]+$/.test(name) && !namen.has(name) && existsSync(ort(`src/logik/level-${name}.ts`)),
    `Name "${name}" ist einmalig, und src/logik/level-${name}.ts gibt es`);
  namen.add(name);

  // Laenge: aus dem Archiv des Sammlers bzw. der festen Folge zu zweit - nur, wenn sie zu diesen Daten gehoeren.
  const summe = levelPruefsumme(L);
  const a = json(`probe/${name}-archiv-sammler.json`);
  const f = json(`probe/${name}-zuzweit.json`);
  const messung = {
    platin: a?.levelPruefsumme === summe && a.ziel?.getreten === L.BAELLE.length ? a.ziel.bilder / 60 : null,
    zuzweit: f?.levelPruefsumme === summe
      ? { ende: f.ergebnis.ende, sekunden: f.ergebnis.bilder / 60, ...(f.ergebnis.getreten !== undefined ? { getreten: f.ergebnis.getreten } : {}) }
      : null,
  };
  const liste = BUEHNEN.some((e) => e.name === name) ? "buehne" : KOOP_LEVEL.some((e) => e.name === name) ? "koop"
    : LEVEL_LISTE.some((e) => e.name === name) ? "saison" : null;
  if (!liste) { rot++; zeilen.push(`  ROT    "${name}" steht in keiner Liste (Saison, Koop, Buehne)`); }

  for (const b of [...levelRegeln(L, teile), ...(liste ? eingebautRegeln({ name, daten: L, liste, laengstens }, messung) : [])]) {
    if (b.stufe === "regel") pruefe(b.ok, b.text);
    else if (b.stufe === "hinweis" || !LEISE) zeilen.push(`  ${b.text}`);
  }

  console.log(`Level "${name}" (${titel}), ${L.LEVEL_BREITE} Kacheln:${zeilen.length ? `\n${zeilen.join("\n")}` : " gruen"}`);
}
// Eine Leveldatei, die keiner spielt, veraltet unbemerkt.
const KEINE_LEVEL = new Set(["level-liste.ts", "level-pruefsumme.ts"]);
for (const d of readdirSync(ort("src/logik/")).filter((d) => /^level-.+\.ts$/.test(d) && !KEINE_LEVEL.has(d)))
  if (!namen.has(d.slice(6, -3))) { rot++; console.log(`  ROT    ${d} steht nicht in level-liste.ts`); }
console.log(rot ? `ROT: ${rot} - der Bau haelt hier an.` : `GRUEN: ${ALLE_LEVEL.length} Level stimmen in sich (${LEVEL_LISTE.length} der Saison).`);
process.exit(rot ? 1 : 0);
