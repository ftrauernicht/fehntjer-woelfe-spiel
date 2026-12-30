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
 * Exit 0 gruen, 1 rot, 2 nicht pruefbar (Atlas fehlt).
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { STRASSE_BREIT } from "../src/logik/dorf.ts";
import { ALLE_LEVEL, BUEHNEN, KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { koopRegeln, leveltyp } from "../src/logik/koop-stellen.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import { FUCHS_WERT, FUND_WERT, KEILER_ANSTOSS, KEILER_WERT } from "../src/logik/werte.ts";

/**
 * WIE LANG EIN LEVEL IST, in Sekunden Spielzeit auf dem Platin-Weg: alle
 * Baelle, durchs Tor, kein Sturz. Das schafft ein Mensch erst nach einigen
 * Anlaeufen; beim ersten Mal braucht er zwei- bis dreimal so lang.
 */
const LAENGE = [90, 120];

const LEISE = process.argv.includes("--leise");
const ort = (p) => new URL(`../${p}`, import.meta.url);
const TEILE = "ausgabe/atlas/kulisse-teile.json";
if (!existsSync(ort(TEILE))) { console.log(`NICHT PRUEFBAR: ${TEILE} fehlt - erst \`npm run kulisse\`.`); process.exit(2); }
const teile = JSON.parse(readFileSync(ort(TEILE), "utf8")).teile;
const breit = (name) => teile[name].breite / 48;

let rot = 0;
const namen = new Set();
for (const { name, titel, daten: L, laengstens = LAENGE[1] } of ALLE_LEVEL) {
  const zeilen = [];
  const pruefe = (ok, text) => { if (!ok) rot++; if (!ok || !LEISE) zeilen.push(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

  pruefe(/^[a-z0-9-]+$/.test(name) && !namen.has(name) && existsSync(ort(`src/logik/level-${name}.ts`)),
    `Name "${name}" ist einmalig, und src/logik/level-${name}.ts gibt es`);
  namen.add(name);

  // --- Pokal und Tor
  const g = L.GRENZEN;
  const baelle = L.BAELLE.length;
  const fuechse = L.FUECHSE.length * FUCHS_WERT, keiler = L.KEILER.length * (KEILER_WERT + KEILER_ANSTOSS);
  const funde = L.POKALE.reduce((n, p) => n + FUND_WERT[p.at(-1)] , 0);
  const ohne = fuechse + keiler + funde, alles = ohne + baelle;
  pruefe(g.bronze < g.silber && g.silber < g.gold, `Schwellen steigen: ${g.bronze} < ${g.silber} < ${g.gold}`);
  pruefe(ohne < g.gold, `Gold geht nicht ohne Baelle: ${ohne} ohne (Fuechse ${fuechse}, Keiler ${keiler}, Funde ${funde}) < ${g.gold}`);
  pruefe(g.gold <= alles, `Gold ist erreichbar: ${g.gold} <= ${alles} (dazu ${baelle} Baelle)`);
  const zettel = L.ZETTEL ?? [];
  if (zettel.length) pruefe(g.torBaelle === 0 && new Set(zettel.map((z) => z[1])).size === zettel.length,
    `Das Tor verlangt den Einkaufszettel (${zettel.map((z) => z[1]).join(", ")}) statt einer Ballzahl`);
  else pruefe(g.torBaelle > 0 && g.torBaelle <= baelle / 2,
    `Das Tor verlangt ${g.torBaelle} von ${baelle} Baellen - hoechstens die Haelfte, Verpassen ist erlaubt`);
  const hinten = [...L.BAELLE, ...zettel, ...L.POKALE, ...L.FUECHSE, ...L.KEILER].filter((e) => e[0] >= L.STADION.x);
  pruefe(!hinten.length, `Nichts zu holen liegt hinter dem Tor bei ${L.STADION.x}${hinten.length ? `: ${JSON.stringify(hinten)}` : ""}`);

  // --- Boden: auf der Bodenzeile wechseln sich Land und Kanal lueckenlos ab
  const land = L.GELAENDE.filter(([, , z]) => z === L.BODEN_ZEILE).map(([v, b]) => [v, b, "Land"]);
  const spannen = [...land, ...L.KANAL.map(([v, b]) => [v, b, "Kanal"])].sort((a, b) => a[0] - b[0]);
  let x = 0; const bruch = [];
  for (const [v, b, art] of spannen) { if (Math.abs(v - x) > 1e-6) bruch.push(`${x}->${v} (${art})`); x = b; }
  if (Math.abs(x - L.LEVEL_BREITE) > 1e-6) bruch.push(`endet bei ${x}, Level bei ${L.LEVEL_BREITE}`);
  pruefe(!bruch.length, `Land und Kanal decken 0 bis ${L.LEVEL_BREITE} ohne Luecke und Ueberlappung${bruch.length ? `: ${bruch.join(", ")}` : ""}`);
  const enden = breit("moor-links") + breit("moor-rechts");
  // Der erste und der letzte Lauf reichen ueber den Bildrand - ihnen fehlt ein Ende, nicht Platz.
  const kurz = land.filter(([v, b]) => b - v < enden - 1e-6);
  if (!LEISE && kurz.length) zeilen.push(`  HINWEIS Laeufe unter ${enden.toFixed(1)} Kacheln (ihre Enden ueberlappen): ${kurz.map(([v, b]) => `${v}-${b}`).join(", ")}`);
  pruefe(L.STADION.x + breit("stadiontor") + 2 <= L.LEVEL_BREITE, `Das Stadion (${L.STADION.x}) passt vor das Levelende ${L.LEVEL_BREITE}`);

  // --- Figuren
  const raus = [...L.FUECHSE, ...L.KEILER].filter(([gx, , v, b]) => !(v <= gx && gx <= b));
  pruefe(!raus.length, `Jeder Gegner beginnt in seinem Revier${raus.length ? `: ${JSON.stringify(raus)}` : ""}`);
  const rettung = L.RETTUNG.map((r) => Array.isArray(r) ? r[0] : r);
  const nass = rettung.filter((r) => L.KANAL.some(([v, b]) => r > v && r < b));
  pruefe(rettung.length > 0 && !nass.length && rettung.every((r, i) => !i || r > rettung[i - 1]),
    `Rettungspunkte an Land und in Reihenfolge: ${rettung.join(", ")}${nass.length ? ` - im Wasser: ${nass.join(", ")}` : ""}`);

  // --- Strasse: Wo Autos fahren und Kugeln rollen, liegt nichts, was man holen soll, und niemand laeuft dort.
  const fahrbahn = [...(L.QUERUNGEN ?? []).map((q) => [q.x, q.x + STRASSE_BREIT]),
    ...(L.KUGELN ?? []).map((e) => [Math.min(e.von, e.bis), Math.max(e.von, e.bis)]),
    ...(L.SCOOTER ?? []).map((e) => [e.von, e.bis + breit("autoscooter")])];
  if (fahrbahn.length) {
    const drauf = (v, b) => fahrbahn.some(([a, c]) => b > a && v < c);
    const falsch = [...[...L.BAELLE, ...zettel, ...L.DINGE, ...L.SCHMUCK].filter((e) => e.at(-1) !== "oben" && e.at(-1) !== "mitte" && drauf(e[0], e[0] + breit(typeof e[1] === "string" && teile[e[1]] ? e[1] : "ball"))),
      ...[...L.FUECHSE, ...L.KEILER].filter((f) => drauf(f[2], f[3])), ...rettung.filter((r) => drauf(r, r + 0.5)).map((r) => [r, "rettung"])];
    pruefe(!falsch.length, `Auf der Fahrbahn liegt, steht und laeuft nichts${falsch.length ? `: ${JSON.stringify(falsch)}` : ""}`);
  }

  // --- Koop: allein oder zu zweit, und was dazu passt.
  if (LEVEL_LISTE.some((e) => e.name === name)) pruefe(leveltyp(L) === "allein", `Saison-Level ist allein zu schaffen (LEVELTYP "${leveltyp(L)}")`);
  if (KOOP_LEVEL.some((e) => e.name === name)) pruefe(leveltyp(L) === "zuzweit", `Koop-Level hat LEVELTYP "zuzweit"`);
  for (const b of koopRegeln(L, L.KANAL)) pruefe(b.ok, b.text);
  // Vom Schild (3,5 Kacheln vor der Stelle) bis hinter das Tor laeuft kein Fuchs: Wer dort zu zweit
  // knobelt, soll nicht nebenbei ausweichen muessen.
  const stellen = [
    ...(L.LEITERN ?? []).map((e) => [e.x - 4, e.x + e.breite + 2]),
    ...(L.PLATTEN ?? []).map((e) => [Math.min(e.a, e.b) - 4, e.sperre + 2]),
    ...(L.PAESSE ?? []).map((e) => [e.ball - 6, Math.max(e.tor + 4, e.sperre + 2)]),
    ...(L.KAMMERN ?? []).map((e) => [Math.min(...e.platten) - 4, e.bis + 2]),
    ...(L.TUERME ?? []).map((e) => [e.x - 4, e.x + e.breite + 2]),
    // Sackaufzug: vom Schild ueber beide Koerbe; Fluegelbremse: von der Platte bis hinter die Galerie.
    ...(L.AUFZUEGE ?? []).map((e) => [Math.min(e.a, e.b, e.schild ?? e.b - 3.5) - 1, Math.max(e.a, e.b) + 4]),
    ...(L.BREMSEN ?? []).map((e) => { const m = L.MUEHLEN[e.muehle]; return [Math.min(e.platte, m.galerie[0]) - 4, Math.max(e.ast[1], m.galerie[1]) + 2]; }),
  ];
  if (stellen.length) {
    const dort = [...L.FUECHSE, ...L.KEILER].filter((f) => stellen.some(([a, b]) => f[3] > a && f[2] < b));
    pruefe(!dort.length, `Kein Gegner an einer Koop-Stelle${dort.length ? `: ${JSON.stringify(dort)}` : ""}`);
  }

  // --- Laenge: aus dem Archiv des Sammlers, wenn es zu diesen Daten gehoert
  const archiv = ort(`probe/${name}-archiv-sammler.json`);
  const a = existsSync(archiv) ? JSON.parse(readFileSync(archiv, "utf8")) : null;
  const platin = a?.levelPruefsumme === levelPruefsumme(L) && a.ziel?.getreten === baelle ? a.ziel.bilder / 60 : null;
  if (BUEHNEN.some((e) => e.name === name)) { /* Testbuehne: keine Laenge, kein Lerner */ }
  else if (KOOP_LEVEL.some((e) => e.name === name)) {
    // Zu zweit: Die feste Folge muss zu genau diesen Daten gehoeren und das Ziel erreichen.
    const datei = ort(`probe/${name}-zuzweit.json`);
    const f = existsSync(datei) ? JSON.parse(readFileSync(datei, "utf8")) : null;
    if (f?.levelPruefsumme !== levelPruefsumme(L))
      zeilen.push(`  HINWEIS Zu zweit nicht nachgewiesen: keine Folge fuer diese Leveldaten (folge-zuzweit.mjs --regie werkzeug/regie/${name}.mjs)`);
    else {
      const e = f.ergebnis, s = e.bilder / 60;
      pruefe(e.ende === "geschafft", `Zu zweit geschafft mit fester Folge: ${s.toFixed(0)} s, ${e.getreten ?? "?"} Baelle im Tor`);
      pruefe(s >= LAENGE[0] && s <= laengstens, `Laenge zu zweit: ${s.toFixed(0)} s, soll ${LAENGE[0]} bis ${laengstens} s`);
    }
  }
  else if (platin === null) zeilen.push(`  HINWEIS Laenge nicht gemessen: kein Platin-Weg fuer diese Leveldaten (lerner.mjs ${name} sammler)`);
  else pruefe(platin >= LAENGE[0] && platin <= laengstens, `Laenge: Platin-Weg ${platin.toFixed(0)} s, soll ${LAENGE[0]} bis ${laengstens} s`);

  console.log(`Level "${name}" (${titel}), ${L.LEVEL_BREITE} Kacheln:${zeilen.length ? `\n${zeilen.join("\n")}` : " gruen"}`);
}
// Eine Leveldatei, die keiner spielt, veraltet unbemerkt.
const KEINE_LEVEL = new Set(["level-liste.ts", "level-pruefsumme.ts"]);
for (const d of readdirSync(ort("src/logik/")).filter((d) => /^level-.+\.ts$/.test(d) && !KEINE_LEVEL.has(d)))
  if (!namen.has(d.slice(6, -3))) { rot++; console.log(`  ROT    ${d} steht nicht in level-liste.ts`); }
console.log(rot ? `ROT: ${rot} - der Bau haelt hier an.` : `GRUEN: ${ALLE_LEVEL.length} Level stimmen in sich (${LEVEL_LISTE.length} der Saison).`);
process.exit(rot ? 1 : 0);
