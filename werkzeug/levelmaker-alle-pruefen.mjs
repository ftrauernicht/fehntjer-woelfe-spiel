#!/usr/bin/env node
/**
 * ALLE ELEMENTE IM LEVELMAKER (ADR 0097).
 *
 * Regel des Betreibers (31.12.2026): Jedes Element, das in einem eingebauten Level
 * vorkommt, steht auch im Levelmaker zur Verfuegung. Diese Pruefung haelt die Regel:
 *
 *   1. Die Rechnung (ohne Browser, das CI-Tor):
 *      - jede Tabelle des Bauplan-Schemas und jedes eingebauten Levels hat ein Werkzeug
 *        (logik/levelmaker-teile.ts) oder rechnet der Levelmaker selbst (GRUND_TABELLEN);
 *        eine neue Mechanik ohne Werkzeug macht diese Pruefung ROT
 *      - jede Tabelle hat ein Bild im Levelmaker, jeder Eintrag der eingebauten Level zeigt etwas
 *      - jedes Ding und jede Pflanze der eingebauten Level gibt es in ihrer Kulisse
 *      - jedes Werkzeug setzt ein Teil, das den strengen Leser (Herkunft netz) und die Regeln
 *        des Levelmakers ohne Rot besteht, als Entwurf gleich wieder herauskommt und nur Bilder
 *        aus "menue", "gemein" oder seinem Paket braucht
 *      - jedes eingebaute Level oeffnet sich als Bauplan und kommt mit derselben Pruefsumme heraus
 *      - die Regeln des Levelmakers melden fuer kein eingebautes Level etwas Rotes ausser dem,
 *        was dort ausdruecklich anders ist (Groesse; gemalte Einwegboeden), und die Sprunganzeige
 *        zeigt dort keinen roten Bogen
 *   2. Im Browser (--browser), wie ein Kind mit dem Finger: jedes eingebaute Level im
 *      Levelmaker oeffnen (nur Entwicklungsbau) und unveraendert sichern; fuer jedes Werkzeug
 *      ein kleines Beispiellevel antippen, probieren, mit fester Tastenfolge spielen (zu zweit:
 *      eine Folge je Spieler) und auf der Pruefseite zweimal bitgleich nachspielen. Jedes Beispiel muss ins
 *      Ziel; Bausteine zu zweit mit Regie spielen ihre feste Folge aus probe/levelmaker-zuzweit.json,
 *      --regie nimmt sie neu auf (werkzeug/regie/levelmaker.mjs).
 *
 *   node werkzeug/levelmaker-alle-pruefen.mjs
 *   SPIEL_URL=http://localhost:5173/ node werkzeug/levelmaker-alle-pruefen.mjs --browser [--port 9311]
 *       [--fotos ordner] [--breite 1280 --hoehe 800] [--nur kahn,klappe] [--ohne-beispiele] [--ohne-eingebaut] [--regie]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { paketeZuordnen } from "../kunst/kulisse-pakete.mjs";
import { BAUPLAN_TABELLEN, bauplanAusLevel, bauplanLesen } from "../src/logik/bauplan.ts";
import { levelPlatzieren } from "../src/logik/auflage.ts";
import { marktRegeln } from "../src/logik/bauregeln.ts";
import { entwurfLesen, entwurfMachen, entwurfText } from "../src/logik/entwurf.ts";
import { leveltyp } from "../src/logik/koop-stellen.ts";
import { ALLE_LEVEL, KULISSEN, PAKET_JE_TABELLE } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import * as LM from "../src/logik/levelmaker.ts";
import * as LT from "../src/logik/levelmaker-teile.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const BROWSER = process.argv.includes("--browser");
const TEILE = JSON.parse(readFileSync(new URL("../ausgabe/atlas/kulisse-teile.json", import.meta.url), "utf8")).teile;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gefuellt = (w) => Array.isArray(w) ? w.length > 0 : w !== undefined;

/** Tabellen ohne Bild im Levelmaker: Zahlen und Kopf; RETTUNG und STADION zeichnet der Levelmaker an ihrem Platz. */
const OHNE_BILD = new Set(["LEVEL_BREITE", "BODEN_ZEILE", "OBEN", "LEVELTYP", "GRENZEN", "AUSNAHMEN", "RETTUNG", "STADION"]);
/**
 * Was die Regeln des Levelmakers fuer ein eingebautes Level rot melden DUERFEN, weil es dort wirklich anders ist:
 * die Groesse (eingebaute Level sind frei lang) und Einwegboeden, die zu gemalten Bildern gehoeren (Dach, Balkon).
 */
const DARF_ROT = [/^Groesse \d+ ist eine der Groessen/, /^EINWEG nur als bohlensteg/];

/** Ein Beispiel je Werkzeug: Was vorher gebaut wird, wo es steht, ob ein zweiter Tipp die Stufe wechselt. */
const BEISPIEL = {
  sode: { wasser: [38, 50], x: [41, 45] },
  // Wer Hunger hat, wartet auf ein Broetchen aus der Fischbude (ohne Bude ist die Regel rot, siehe unten).
  hungrig: { dazu: [["bude", 36]] },
  schmuck: { name: "busch" },
};

console.log("1. Die Rechnung");
{
  // --- Jede Tabelle hat ein Werkzeug.
  const inLeveln = new Map();
  for (const e of ALLE_LEVEL) for (const [t, w] of Object.entries(e.daten)) if (gefuellt(w)) {
    if (!inLeveln.has(t)) inLeveln.set(t, []);
    inLeveln.get(t).push(e.name);
  }
  const alle = [...new Set([...BAUPLAN_TABELLEN, ...inLeveln.keys()])].sort();
  const werkzeugFuer = (t) => LT.TEIL_ARTEN.filter((a) => a.tabellen.includes(t)).map((a) => a.wort);
  const ohne = alle.filter((t) => !LT.GRUND_TABELLEN[t] && !werkzeugFuer(t).length);
  console.log("     Tabelle          Level                                   im Levelmaker");
  for (const t of alle) console.log(`     ${t.padEnd(16)} ${(inLeveln.get(t) ?? ["(nur Schema)"]).join(", ").slice(0, 38).padEnd(39)} ${
    LT.GRUND_TABELLEN[t] ?? (werkzeugFuer(t).join(", ") || "FEHLT")}`);
  pruefe(!ohne.length, `jede der ${alle.length} Tabellen hat ein Werkzeug oder rechnet der Levelmaker selbst${ohne.length ? ` - es fehlt: ${ohne.join(", ")}` : ""}`);

  // --- Jede Tabelle hat ein Bild, jeder Eintrag zeigt etwas.
  const ohneBild = alle.filter((t) => !OHNE_BILD.has(t) && !LT.GEZEICHNETE_TABELLEN.includes(t));
  pruefe(!ohneBild.length, `jede Tabelle hat ein Bild im Levelmaker${ohneBild.length ? ` - es fehlt: ${ohneBild.join(", ")}` : ""}`);
  const leer = [];
  for (const e of ALLE_LEVEL) for (const [t, w] of Object.entries(e.daten)) {
    if (OHNE_BILD.has(t) || !gefuellt(w)) continue;
    for (const x of LT.EINZELWERT.has(t) ? [w] : w) if (!LT.bilderVon(t, x, TEILE).length) leer.push(`${e.name}:${t}`);
  }
  pruefe(!leer.length, `jeder Eintrag der eingebauten Level zeigt etwas im Levelmaker${leer.length ? ` - leer: ${[...new Set(leer)].join(", ")}` : ""}`);

  // --- Dinge und Pflanzen in ihrer Kulisse.
  const fehlen = [];
  for (const e of ALLE_LEVEL) {
    const da = new Set([...LM.dingeJeKulisse(e.kulisse, TEILE), ...LM.pflanzenJeKulisse(e.kulisse, TEILE)]);
    for (const [, n] of [...e.daten.DINGE, ...e.daten.SCHMUCK]) if (!da.has(n)) fehlen.push(`${n} (${e.name}, ${e.kulisse})`);
  }
  pruefe(!fehlen.length, `jedes Ding und jede Pflanze der eingebauten Level gibt es in ihrer Kulisse${fehlen.length ? ` - es fehlt: ${[...new Set(fehlen)].join(", ")}` : ""}`);

  // --- Jedes Werkzeug: setzen, lesen, Regeln, Entwurf, Pakete.
  const namen = new Set(Object.keys(TEILE));
  const paket = paketeZuordnen([...namen]);
  for (const a of LT.TEIL_ARTEN) {
    const b = BEISPIEL[a.id] ?? {};
    let bau = LM.neuerBau(a.zuzweit ? "zuzweit" : "allein", "spetzerfehn", 250, [0, 0]);
    const tue = (r) => { if ("hinweis" in r) throw new Error(r.hinweis); bau = r.bau; };
    try {
      if (b.wasser) tue(LM.wasserZiehen(bau, b.wasser[0], b.wasser[1], TEILE));
      for (const [w, x] of b.dazu ?? []) tue(LM.teilSetzen(bau, w, x, 12, null, TEILE));
      for (const x of [b.x ?? 40].flat()) tue(LM.teilSetzen(bau, a.id, x, 12, a.gezogen ? x + 12 : null, TEILE, b.name));
      if (a.stufen.length > 1) {
        const q = LM.teilKasten(bau, bau.teile.at(-1), TEILE);
        tue(LM.teilSetzen(bau, a.id, (q.von + q.bis) / 2, (q.oben + q.unten) / 2, null, TEILE));
      }
      for (const x of [12, 16, 20]) tue(LM.ballSetzen(bau, x, 12, TEILE));
      tue(LM.zielSetzen(bau, 200, TEILE));
    } catch (e) { pruefe(false, `${a.wort}: laesst sich nicht setzen (${e.message})`); continue; }
    const plan = LM.bauZuBauplan(bau, TEILE);
    const r = bauplanLesen(JSON.stringify(plan), { herkunft: "netz" });
    const regeln = r.ok ? marktRegeln(r.bauplan, TEILE).filter((f) => !f.ok && f.stufe !== "hinweis") : [];
    const ent = r.ok ? entwurfLesen(entwurfText(entwurfMachen("abcd1234", "p", 1, true, r.bauplan, bau.teile))) : { ok: false };
    const zurueck = ent.ok && levelPruefsumme(LM.bauZuLevel(ent.bau, TEILE)) === levelPruefsumme(plan.level)
      && JSON.stringify(ent.bau.teile) === JSON.stringify(bau.teile);
    // Ohne die Teile (alter Entwurf): jeder Eintrag ein Teil fuer sich, das Level dasselbe.
    const roh = r.ok ? entwurfLesen(entwurfText(entwurfMachen("abcd1234", "p", 1, true, r.bauplan))) : { ok: false };
    const rohGleich = roh.ok && levelPruefsumme(LM.bauZuLevel(roh.bau, TEILE)) === levelPruefsumme(plan.level);
    // Radiert: weg, und das Level ist wieder ohne die Tabellen dieses Werkzeugs.
    const q = LM.teilKasten(bau, bau.teile.at(-1), TEILE);
    const weg = LM.radieren(bau, (q.von + q.bis) / 2, (q.oben + q.unten) / 2, TEILE);
    const radiert = !("hinweis" in weg) && weg.bau.teile.length === bau.teile.length - 1;
    // Die Bilder: aus "menue", "gemein" oder dem Paket des Werkzeugs - und dieses Paket laedt ein Level mit diesen Tabellen.
    const eintraege = LT.teilEintraege(bau.teile.at(-1), { nr: () => 0, boden: 13 });
    const bilder = [a.bild, ...Object.entries(eintraege).flatMap(([t, w]) => (LT.EINZELWERT.has(t) ? [w] : w)
      .flatMap((x) => LT.bilderVon(t, x, TEILE)).filter((p) => p.a === "teil").map((p) => p.name))].filter(Boolean);
    const fremd = bilder.filter((n) => !["menue", "gemein", a.paket].includes(paket[n]));
    const paketTabellen = a.paket ? a.tabellen.filter((t) => PAKET_JE_TABELLE[t] === a.paket) : [];
    const paketOk = !a.paket || paketTabellen.length > 0;
    pruefe(r.ok && !regeln.length && zurueck && rohGleich && radiert && !fremd.length && paketOk,
      `${a.wort.padEnd(16)} ${a.tabellen.join("+")}: ${r.ok ? "liest" : `LIEST NICHT ${JSON.stringify(r.fehler).slice(0, 200)}`}, ${
        regeln.length ? `ROT ${regeln.map((f) => f.text).join(" | ").slice(0, 200)}` : "keine rote Regel"}, Entwurf ${zurueck ? "gleich" : "ANDERS"}, ohne Teile ${
        rohGleich ? "gleich" : "ANDERS"}, Radierer ${radiert ? "ok" : "NEIN"}, Bilder ${fremd.length ? `FREMD ${fremd.map((n) => `${n}:${paket[n]}`).join(",")}` : "ok"}${
        a.paket ? `, Paket ${a.paket}${paketOk ? "" : " FEHLT in PAKET_JE_TABELLE"}` : ""}`);
  }

  // --- Jedes eingebaute Level oeffnet sich und kommt gleich wieder heraus.
  for (const e of ALLE_LEVEL) {
    const r = bauplanLesen(JSON.stringify(bauplanAusLevel(e)), { herkunft: "eingebaut" });
    if (!r.ok) { pruefe(false, `${e.name}: liest sich nicht als Bauplan`); continue; }
    const bau = LM.bauAusEingebautem(r.bauplan, TEILE);
    const aus = LM.bauZuBauplan(bau, TEILE), r2 = bauplanLesen(JSON.stringify(aus), { herkunft: "eingebaut" });
    const a = levelPruefsumme(r.bauplan.level), z = levelPruefsumme(aus.level);
    pruefe(a === z && r2.ok, `${e.name.padEnd(14)} geoeffnet und gesichert: ${a} -> ${z}, ${bau.teile.length} Teile, fest: ${Object.keys(bau.fest).join(", ")}`);
  }

  // --- Und rot, wo es rot sein muss: Wer Hunger hat, ohne Fischbude, gibt seinen Pokal nie her.
  {
    let bau = LM.neuerBau("allein", "spetzerfehn", 250, [0, 0]);
    for (const r of [LM.teilSetzen(bau, "hungrig", 40, 12, null, TEILE)]) if (!("hinweis" in r)) bau = r.bau;
    for (const x of [12, 16, 20]) { const r = LM.ballSetzen(bau, x, 12, TEILE); if (!("hinweis" in r)) bau = r.bau; }
    const r = LM.zielSetzen(bau, 200, TEILE); if (!("hinweis" in r)) bau = r.bau;
    const plan = LM.bauZuBauplan(bau, TEILE);
    const rot = marktRegeln({ kopf: plan.kopf, level: plan.level }, TEILE).filter((f) => !f.ok && f.stufe !== "hinweis").map((f) => f.kind);
    pruefe(rot.includes("Wer Hunger hat, braucht eine Fischbude."), `Hungrig ohne Fischbude: rot (${rot.join(" | ") || "nichts"})`);
  }

  // --- Keine falschen roten Meldungen fuer das, was in eingebauten Leveln steht.
  for (const e of ALLE_LEVEL) {
    const L = e.daten;
    const rote = marktRegeln({ kopf: { typ: leveltyp(L), groesse: L.LEVEL_BREITE }, level: L }, TEILE)
      .filter((f) => !f.ok && f.stufe !== "hinweis" && !DARF_ROT.some((m) => m.test(f.text)));
    pruefe(!rote.length, `${e.name.padEnd(14)} keine rote Regel des Levelmakers ausser Groesse und gemalten Einwegboeden${rote.length ? `: ${rote.map((f) => f.text).join(" | ").slice(0, 300)}` : ""}`);
    // Dasselbe fuer die Sprunganzeige: Wer ein eingebautes Level im Levelmaker oeffnet, sieht keinen roten Bogen.
    const marken = LM.sprungmarken(levelPlatzieren(L, TEILE).flaechen, L, TEILE).filter((m) => !m.ok);
    pruefe(!marken.length, `${e.name.padEnd(14)} kein roter Sprung${marken.length ? `: ${marken.map((m) => `${m.text} bei ${m.von.x.toFixed(1)}`).join(" | ")}` : ""}`);
  }
  // --- Jede Kulisse hat Dinge und Pflanzen, jedes Werkzeug gibt es in jeder Kulisse.
  pruefe(KULISSEN.every((k) => LM.dingeJeKulisse(k, TEILE).length >= 4 && LM.pflanzenJeKulisse(k, TEILE).length >= 4),
    `jede Kulisse hat Dinge und Pflanzen (${KULISSEN.map((k) => `${k} ${LM.dingeJeKulisse(k, TEILE).length}/${LM.pflanzenJeKulisse(k, TEILE).length}`).join(", ")})`);
}

if (BROWSER) await (await import("./levelmaker-alle-browser.mjs")).imBrowser({ pruefe, TEILE, arg });

if (rot) { console.log(`\n${rot} ROT`); process.exit(1); }
console.log("\nalles GRUEN");
