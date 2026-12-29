#!/usr/bin/env node
/**
 * RECHNET DER FANSHOP RICHTIG? - logik/fanshop.ts und logik/umfaerben.ts ohne Browser.
 *
 * Aufruf: node werkzeug/fanshop-pruefen.mjs
 *
 * Geprueft wird, worauf sich ein Kind verlassen muss: Punkte kommen nur vom
 * Spielen, der erste Artikel ist nach ein, zwei Leveln erreichbar, gekauft ist
 * gekauft, und nichts Kaputtes im Speicher haelt das Spiel an. Dazu der
 * Katalog (jede Zeichnung da?) und das Umfaerben (Augen bleiben blau, bis
 * ein Kind eine Augenfarbe anzieht - dann ohne blauen Saum, ADR 0071).
 * Exit 0 gruen, 1 rot.
 */
import { existsSync } from "node:fs";
import * as F from "../src/logik/fanshop.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { faerben, faerbenKompakt, bereicheKurz, rotKurz, tafel, VORLAGE, rgb, SCHWELLE, IRIS } from "../src/logik/umfaerben.ts";
import { bereichVon } from "../kunst/ausstattung.mjs";
import { mengeZusammen, teilZusammen } from "../src/logik/abgleich.ts";

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const REIHE = LEVEL_LISTE.map((l) => l.name);
const lauf = (rang) => ({ rang, baelle: 10, zeit: 60 });
const mit = (...r) => r.reduce((e, [n, rang]) => eintragen(e, n, lauf(rang)), keine());
const artikel = (id) => KATALOG.find((a) => a.id === id);

console.log("\n  Punkte");
const billigster = Math.min(...KATALOG.filter((a) => !a.grund).map((a) => a.preis));
const nachEinem = (rang) => F.kontostand(F.abschlussZaehlen(F.leer(), REIHE[0]), mit([REIHE[0], rang]), REIHE);
const nachZwei = F.kontostand(F.abschlussZaehlen(F.abschlussZaehlen(F.leer(), REIHE[0]), REIHE[1]),
                              mit([REIHE[0], "bronze"], [REIHE[1], "bronze"]), REIHE);
pruefe(F.kontostand(F.leer(), keine(), REIHE) === 0, "ohne Spielen keine Punkte");
pruefe(nachEinem("bronze") < billigster, `ein Level Bronze (${nachEinem("bronze")}) reicht noch nicht fuer den billigsten Artikel (${billigster})`);
pruefe(nachEinem("silber") >= billigster, `ein Level Silber (${nachEinem("silber")}) reicht fuer den billigsten Artikel`);
pruefe(nachZwei >= billigster, `zwei Level Bronze (${nachZwei}) reichen fuer den billigsten Artikel`);
pruefe(F.rangPunkte("gold") === 35 && F.rangPunkte("platin") === 60, "Rang schliesst die darunter ein (Gold 35, Platin 60)");
{
  const e = mit([REIHE[0], "gold"]);
  const zweimal = F.kontostand(F.abschlussZaehlen(F.abschlussZaehlen(F.leer(), REIHE[0]), REIHE[0]), e, REIHE);
  const einmal = F.kontostand(F.abschlussZaehlen(F.leer(), REIHE[0]), e, REIHE);
  pruefe(zweimal - einmal === F.ABSCHLUSSPUNKTE, "Wiederholen bringt ein wenig (Abschlusspunkte)");
  pruefe(F.verdient(e, REIHE, {}).meilensteine === 10, "erstes Gold ist ein Meilenstein");
  pruefe(F.kontostand(F.leer(), mit(["unbekannt", "platin"]), REIHE) === 0, "Level einer neueren Fassung bringen nichts");
}
{
  const alles = mit(...REIHE.map((n) => [n, "platin"]));
  const v = F.verdient(alles, REIHE, {});
  pruefe(v.meilensteine === F.MEILENSTEINE.reduce((s, m) => s + m.punkte, 0), "alles Platin: jeder Meilenstein zaehlt");
  const katalog = KATALOG.reduce((s, a) => s + a.preis, 0);
  console.log(`         alles Platin ohne Wiederholen: ${v.summe} Punkte, Katalog kostet ${katalog}`);
}

console.log("\n  Zusammen geschafft (ADR 0078)");
{
  const KOOP = KOOP_LEVEL.map((l) => l.name), ab = (...n) => n.reduce((s, l) => F.abschlussZaehlen(s, l), F.leer());
  const zu = (...r) => mit(...r);
  pruefe(F.kontostand(ab(REIHE[0]), keine(), REIHE, zu([REIHE[0], "silber"]), KOOP) === nachEinem("silber"),
    "zu zweit Silber bringt so viel wie allein Silber");
  pruefe(F.kontostand(ab(REIHE[0], REIHE[0]), mit([REIHE[0], "gold"]), REIHE, zu([REIHE[0], "gold"]), KOOP)
    === F.kontostand(ab(REIHE[0], REIHE[0]), mit([REIHE[0], "gold"]), REIHE),
    "jede Medaille nur einmal: allein Gold und zu zweit Gold sind 35, nicht 70 (nur die Abschluesse zaehlen beide)");
  pruefe(F.verdient(mit([REIHE[0], "bronze"]), REIHE, {}, zu([REIHE[0], "platin"]), KOOP).raenge === F.rangPunkte("platin"),
    "allein Bronze, zu zweit Platin: die Raenge bis Platin zaehlen einmal");
  pruefe(F.verdient(keine(), REIHE, {}, mit(...REIHE.map((n) => [n, "platin"])), KOOP).meilensteine === 0,
    "Meilensteine gibt es nur allein - zu zweit alles Platin ist kein \"Alles in Platin\"");
  pruefe(KOOP.length > 0 && F.verdient(keine(), REIHE, ab(KOOP[0]).abschluesse, zu([KOOP[0], "gold"]), KOOP).summe === F.rangPunkte("gold") + F.ABSCHLUSSPUNKTE,
    `Koop-Level (${KOOP[0]}) bringen Medaillen- und Abschlusspunkte`);
  pruefe(F.kontostand(ab(KOOP[0]), keine(), REIHE, zu([KOOP[0], "gold"])) === 0,
    "ohne Koop-Reihe (aeltere Rechnung) bringen Koop-Level nichts - kein Absturz, nichts erfunden");
  pruefe(F.kontostand(ab(REIHE[0]), mit([REIHE[0], "gold"]), REIHE) === F.kontostand(ab(REIHE[0]), mit([REIHE[0], "gold"]), REIHE, keine(), KOOP),
    "ohne Zusammen-Stand: dieselben Punkte wie vorher");
  const alles = F.verdient(mit(...REIHE.map((n) => [n, "platin"])), REIHE, {}, mit(...[...REIHE, ...KOOP].map((n) => [n, "platin"])), KOOP);
  console.log(`         alles Platin allein und zu zweit, ohne Wiederholen: ${alles.summe} Punkte`);
  pruefe(alles.summe === F.verdient(mit(...REIHE.map((n) => [n, "platin"])), REIHE, {}).summe + KOOP.length * F.rangPunkte("platin"),
    "obendrauf kommen nur die Koop-Level - die Saison bringt zu zweit nichts doppelt");
}

console.log("\n  Kaufen und Anlegen");
{
  const k = artikel("kappe");
  const nein = F.kaufen(F.leer(), k, k.preis - 1, 1000);
  pruefe(!nein.ok && nein.grund === "zu-teuer" && nein.fehlt === 1, "zu teuer: es fehlt genau die Differenz");
  pruefe(F.fehltText(40) === "noch 40 Punkte" && F.fehltText(1) === "noch 1 Punkt", "\"noch 40 Punkte\", \"noch 1 Punkt\"");
  const ja = F.kaufen(F.leer(), k, k.preis, 1000);
  pruefe(ja.ok && ja.stand.besitz.kappe === k.preis, "genug Punkte: gekauft, Preis vermerkt");
  pruefe(ja.ok && F.getragen(ja.stand, KATALOG, "kopf")?.id === "kappe", "gekauft heisst gleich angelegt");
  const nochmal = F.kaufen(ja.stand, k, 999, 2000);
  pruefe(!nochmal.ok && nochmal.grund === "schon-da", "zweimal kaufen geht nicht");
  const e = mit([REIHE[0], "gold"], [REIHE[1], "gold"]);
  const s = F.abschlussZaehlen(F.leer(), REIHE[0]);
  const vorher = F.kontostand(s, e, REIHE);
  const nach = F.kaufen(s, k, vorher, 1000);
  pruefe(nach.ok && F.kontostand(nach.stand, e, REIHE) === vorher - k.preis, "Kauf zieht den Preis vom Kontostand ab");
  pruefe(nach.ok && F.kontostand(nach.stand, keine(), REIHE) === 0, "mehr ausgegeben als verdient (Abgleich): nie unter null");
  pruefe(F.anlegen(F.leer(), artikel("fell-blau"), 1000).angelegt.fellfarbe === undefined, "Anlegen geht nur, was man hat");
  const w = (id) => ({ id, zeit: 5 });
  const grau = F.anlegen({ ...F.leer(), besitz: { "fell-blau": 60 }, angelegt: { fellfarbe: w("fell-blau") } }, artikel("fell-grau"), 1);
  pruefe(F.getragen(grau, KATALOG, "fellfarbe")?.id === "fell-grau" && grau.angelegt.fellfarbe?.id === "", "Grundausstattung anlegen leert den Platz");
  pruefe(grau.angelegt.fellfarbe?.zeit === 6, "eine neue Wahl ist juenger als die alte, auch wenn die Uhr zurueckspringt");
  pruefe(F.getragen(F.ablegen(ja.stand, "kopf", 2000), KATALOG, "kopf")?.id === "kopf-frei", "Muetze ab: nichts auf dem Kopf");
  pruefe(F.look(F.ablegen(ja.stand, "kopf", 2000), KATALOG).kopf === undefined, "ohne Kopf-Artikel steht im Look nichts am Kopf");
  pruefe(F.getragen({ ...F.leer(), angelegt: { kopf: w("kappe") } }, KATALOG, "kopf")?.id === "kopf-frei", "angelegt, aber nicht besessen, zaehlt nicht");
  const l = F.look({ ...F.leer(), besitz: { "fell-braun": 30, "muster-streifen": 50, kappe: 25 },
                     angelegt: { fellfarbe: w("fell-braun"), fellmuster: w("muster-streifen"), kopf: w("kappe") } }, KATALOG);
  pruefe(l.fell?.mittel === "#8A5D3E" && l.muster?.name === "streifen" && l.kopf === "kappe" && !l.trikot,
         "Look: Fell, Muster und Kappe zugleich, Trikot wie die Vorlage");
  pruefe(F.lookSchluessel(F.look(F.leer(), KATALOG)) === F.lookSchluessel({}), "Grundausstattung = Vorlage, nichts zu faerben");
}

console.log("\n  Augen (ADR 0071)");
{
  const w = (id) => ({ id, zeit: 5 });
  const blau = F.getragen(F.leer(), KATALOG, "augen");
  pruefe(blau?.id === "augen-blau" && blau.grund && blau.aussehen.art === "vorlage", "Grundausstattung sind blaue Augen, so wie der Wolf ausgeliefert wird");
  pruefe(F.look(F.leer(), KATALOG).augen === undefined, "ohne Augenfarbe steht im Look nichts: nichts zu faerben, die Augen bleiben blau");
  const augen = KATALOG.filter((a) => a.platz === "augen");
  pruefe(augen.length >= 4 && augen.length <= 4 && augen.every((a) => a.kategorie === "kopf"),
         `vier Augenfarben im Reiter „Kopf“, eine Reihe (${augen.map((a) => a.name).join(", ")})`);
  pruefe(augen.filter((a) => !a.grund).every((a) => a.preis >= billigster && a.preis <= 30), "Augen kosten so viel wie Schuhe oder Kappe (20 bis 25)");
  const gruen = artikel("augen-gruen");
  const k = F.kaufen(F.leer(), gruen, gruen.preis, 1000);
  pruefe(k.ok && F.look(k.stand, KATALOG).augen === "#3FA34D", "gekauft und angezogen: der Look traegt gruene Augen");
  pruefe(k.ok && F.angebot(k.stand, KATALOG, gruen, 0).art === "traegt", "Augen lassen sich nicht ausziehen, nur wechseln (wie das Fell)");
  pruefe(k.ok && F.angebot(k.stand, KATALOG, blau, 0).art === "anziehen", "zurueck zu Blau geht jederzeit, kostenlos");
  const mitKappe = F.kaufen(k.stand, artikel("kappe"), 99, 2000);
  const l = mitKappe.ok && F.look(mitKappe.stand, KATALOG);
  pruefe(l && l.kopf === "kappe" && l.augen === "#3FA34D", "Kappe und Augenfarbe zugleich: zwei Plaetze in einem Reiter");
  pruefe(F.lookSchluessel({ kopf: "kappe" }) === JSON.stringify([undefined, undefined, undefined, undefined, "kappe"]),
         "ein Look ohne Augen behaelt seinen alten Schluessel (Texturname)");
  pruefe(F.lookSchluessel({ augen: "#3FA34D" }) !== F.lookSchluessel({}), "andere Augen sind ein eigener Look");
  // Ein Speicherstand von vor den Augen: gilt unveraendert, die Augen sind blau.
  const alt = JSON.stringify({ version: 1, dinge: ["hat:kappe:25", "sah:kappe", "trage:kopf:7:kappe", "ziel:probe:2"], geaendert: 9 });
  const s = F.lesen(alt);
  pruefe(s && s.besitz.kappe === 25 && F.look(s, KATALOG).kopf === "kappe" && F.look(s, KATALOG).augen === undefined,
         "alter Speicherstand ohne Augen: gelesen wie vorher, Augen blau");
  pruefe(s && F.alsText(s, 9) === alt, "alter Speicherstand: unveraendert zurueckgeschrieben");
  const text = F.alsText(mitKappe.stand, 3000);
  pruefe(/"trage:augen:\d+:augen-gruen"/.test(text) && text.includes("hat:augen-gruen:20"), "gespeichert als hat:augen-gruen und trage:augen");
  pruefe(JSON.stringify(F.lesen(text)) === JSON.stringify(mitKappe.stand), "Augen: Schreiben und Lesen ergibt dasselbe");
  // Zwei Geraete: eines gruen, eines spaeter Bernstein - die juengste Wahl gilt, beide gekauft.
  const b = F.kaufen(F.leer(), artikel("augen-bernstein"), 99, 4000).stand;
  const z = F.lesen(JSON.stringify(mengeZusammen(JSON.parse(F.alsText(k.stand, 1)), JSON.parse(F.alsText(b, 2)))));
  pruefe(z.besitz["augen-gruen"] === 20 && z.besitz["augen-bernstein"] === 25 && F.look(z, KATALOG).augen === "#E0A020",
         "Abgleich: beide Augenfarben gehoeren dem Profil, die juengere ist angezogen");
  pruefe(F.getragen({ ...F.leer(), angelegt: { augen: w("augen-gruen") } }, KATALOG, "augen")?.id === "augen-blau",
         "angelegt, aber nicht besessen: blau");
  pruefe(F.katalogFehler([{ ...gruen, id: "augen-x", aussehen: { art: "augen", farbe: "gruen" } }]).length > 0, "Pruefung findet eine kaputte Augenfarbe");
}

console.log("\n  Neu");
{
  const k = KATALOG;
  pruefe(!F.gibtNeues(F.leer(), k, 0), "ohne Punkte ist nichts neu (kein Punkt auf der Kachel)");
  pruefe(F.gibtNeues(F.leer(), k, billigster), "kann man sich etwas leisten, ist es neu");
  const billig = k.find((a) => !a.grund && a.preis === billigster);
  const s = F.ansehen(F.leer(), k, billig.kategorie, billigster);
  pruefe(!F.istNeu(s, billig, billigster), "nach dem Ansehen des Reiters nicht mehr neu");
  pruefe(F.ansehen(s, k, billig.kategorie, billigster) === s, "zweimal ansehen aendert nichts");
  const teuer = k.find((a) => a.preis > billigster && a.kategorie !== billig.kategorie);
  pruefe(F.istNeu(s, teuer, teuer.preis), "wird spaeter ein teurerer erreichbar, ist der neu");
  pruefe(!F.istNeu(F.leer(), k.find((a) => a.grund), 999), "Grundausstattung ist nie neu");
}

console.log("\n  Speicher (Menge fuer den Abgleich)");
{
  const leerText = JSON.stringify(F.leer());
  pruefe(JSON.stringify(F.lesen(null)) === leerText, "nichts gespeichert: leer");
  pruefe(JSON.stringify(F.lesen("{kaputt")) === leerText, "kaputter Text: leer, kein Absturz");
  pruefe(F.lesen(JSON.stringify({ version: F.VERSION + 1, dinge: [] })) === null, "neuere Fassung: nicht lesen, nicht ueberschreiben");
  const s = F.lesen(JSON.stringify({ version: 1, dinge: ["hat:kappe:25", "hat:boese:-5", "hat:wort:x", "trage:kopf:7:kappe",
    "trage:fluegel:1:x", "sah:kappe", 7, "ziel:probe:3", "ziel:wieke:zwei", "glitzer:neu"] }));
  pruefe(s.besitz.kappe === 25 && !("boese" in s.besitz) && !("wort" in s.besitz), "Besitz: Kaputtes faellt weg");
  pruefe(s.angelegt.kopf?.id === "kappe" && !("fluegel" in s.angelegt), "Angelegt: unbekannter Platz faellt weg");
  pruefe(s.gesehen.length === 1 && s.abschluesse.probe === 3 && !("wieke" in s.abschluesse), "Gesehen und Abschluesse: nur Gueltiges");
  pruefe(s.fremd.length === 1 && F.alsText(s, 1).includes("glitzer:neu"), "Eintrag einer neueren Fassung bleibt beim Schreiben erhalten");
  const hin = F.abschlussZaehlen(F.kaufen(F.leer(), artikel("muetze"), 99, 1000).stand, "probe");
  const text = F.alsText(hin, 1234);
  pruefe(JSON.stringify(F.lesen(text)) === JSON.stringify(hin), "Schreiben und Lesen ergibt dasselbe");
  const m = JSON.parse(text);
  pruefe(m.version === F.VERSION && Array.isArray(m.dinge) && m.geaendert === 1234, "gespeichert als Menge {version, dinge, geaendert}");
  pruefe(!text.includes("kontostand") && !text.includes("punkte"), "der Kontostand wird nicht gespeichert");

  // Zwei Geraete desselben Profils, wie logik/abgleich.ts sie zusammenlegt.
  const a0 = F.abschlussZaehlen(F.abschlussZaehlen(F.leer(), "probe"), "probe");
  const a = F.kaufen(a0, artikel("kappe"), 99, 1000).stand;
  const b0 = F.abschlussZaehlen(F.leer(), "probe");
  const b = F.anlegen(F.kaufen(b0, artikel("fell-braun"), 99, 2000).stand, artikel("muetze"), 3000); // muetze nicht besessen
  const b2 = F.kaufen(b, artikel("muetze"), 99, 4000).stand;
  const ab = mengeZusammen(JSON.parse(F.alsText(a, 5000)), JSON.parse(F.alsText(b2, 6000)));
  const ba = mengeZusammen(JSON.parse(F.alsText(b2, 6000)), JSON.parse(F.alsText(a, 5000)));
  const z = F.lesen(JSON.stringify(ab));
  pruefe(JSON.stringify(ab) === JSON.stringify(ba), "Abgleich: egal, welches Geraet zuerst");
  pruefe(z.besitz.kappe === 25 && z.besitz["fell-braun"] === 30 && z.besitz.muetze === 15, "Abgleich: Besitz beider Geraete");
  pruefe(z.abschluesse.probe === 2, "Abgleich: Abschluesse zaehlen nicht doppelt (groesste Zahl)");
  pruefe(z.angelegt.kopf?.id === "muetze", "Abgleich: die juengste Wahl je Platz gilt");
  pruefe(JSON.stringify(F.lesen(JSON.stringify(mengeZusammen(ab, ab)))) === JSON.stringify(z), "Abgleich: zweimal dasselbe aendert nichts");
  pruefe(teilZusammen("fanshop", JSON.parse(F.alsText(a, 1)), JSON.parse(F.alsText(b2, 2))).dinge.length === ab.dinge.length,
         "logik/abgleich.ts fuehrt den Teil \"fanshop\" als Menge");
  // Der Teil "zusammen" (ADR 0078) geht wie "erfolge": je Level das Beste, jede Zahl fuer sich.
  const zA = eintragen(keine(), "schleuse", { rang: "gold", baelle: 3, zeit: 90 }, 1);
  const zB = eintragen(eintragen(keine(), "schleuse", { rang: "silber", baelle: 5, zeit: 80 }, 2), "probe", lauf("bronze"), 2);
  const zz = teilZusammen("zusammen", zA, zB), zr = teilZusammen("zusammen", zB, zA);
  pruefe(JSON.stringify(zz) === JSON.stringify(zr) && zz.level.schleuse.rang === "gold" && zz.level.schleuse.baelle === 5
    && zz.level.schleuse.zeit === 80 && zz.level.probe?.rang === "bronze",
    "logik/abgleich.ts fuehrt den Teil \"zusammen\" wie die Erfolge (bester Rang, meiste Baelle, beste Zeit)");
}

console.log("\n  Katalog");
{
  const f = F.katalogFehler(KATALOG);
  pruefe(!f.length, `Katalog ohne Fehler${f.length ? ": " + f.join("; ") : ""}`);
  for (const kat of F.KATEGORIEN) pruefe(KATALOG.some((a) => a.kategorie === kat), `Reiter "${kat}" ist nicht leer`);
  const wurzel = new URL("..", import.meta.url);
  for (const a of KATALOG) {
    const d = a.aussehen.art === "fellmuster" ? `kunst/muster/${a.aussehen.muster}.svg`
      : a.aussehen.art === "kopf" ? `kunst/artikel/${a.aussehen.bild}.svg` : null;
    if (d) pruefe(existsSync(new URL(d, wurzel)), `${a.id}: Zeichnung ${d} ist da`);
  }
  pruefe(F.katalogFehler([...KATALOG, KATALOG[1]]).some((x) => x.includes("doppelt")), "Pruefung findet doppelte Kennungen");
  pruefe(F.katalogFehler([{ ...KATALOG[1], id: "x", aussehen: { art: "kopf", bild: "kappe" } }]).length > 0, "Pruefung findet Aussehen auf falschem Platz");
}

console.log("\n  Umfaerben");
{
  const ziel = { dunkel: "#102030", mittel: "#405060", hell: "#708090" };
  const t = tafel(VORLAGE.fell, ziel);
  const an = (f) => { const [r, g, b] = rgb(f); const l = (77 * r + 150 * g + 29 * b) >> 8; return [t[l * 3], t[l * 3 + 1], t[l * 3 + 2]]; };
  pruefe(JSON.stringify(an(VORLAGE.fell.mittel)) === JSON.stringify(rgb(ziel.mittel)), "Grundton der Vorlage wird Grundton des Ziels");
  pruefe(t[0] === 0 && t[1] === 0 && t[2] === 0 && t[765] === 255, "Schwarz bleibt schwarz, Weiss bleibt weiss");
  // Ein Bildpunkt je Fall: Fell, Trikot, Schuh, Auge (sonst), Kontur, durchsichtig
  const bild = new Uint8ClampedArray([185, 191, 199, 255, 191, 11, 2, 255, 191, 11, 2, 255, 66, 149, 205, 255, 26, 26, 29, 255, 185, 191, 199, 0]);
  const karte = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 0, 0, 0, 255, 26, 26, 29, 255, 255, 0, 0, 255]);
  const vorher = [...bild];
  faerben(bild, karte, null, {});
  pruefe(JSON.stringify([...bild]) === JSON.stringify(vorher), "ohne Faerbung bleibt jeder Bildpunkt gleich");
  const tr = tafel(VORLAGE.trikot, ziel);
  faerben(bild, karte, null, { fell: t, trikot: tr });
  pruefe(bild[0] !== 185 && bild[4] !== 191 && bild[8] === 191, "Fell und Trikot gefaerbt, Schuh nicht verlangt und gleich");
  pruefe(bild[12] === 66 && bild[13] === 149 && bild[14] === 205, "das Auge bleibt blau");
  pruefe(bild[16] === 26 && bild[20] === 185, "Kontur und Durchsichtiges bleiben");
  const knapp = new Uint8ClampedArray([185, 191, 199, 255]);
  faerben(knapp, new Uint8ClampedArray([26 + SCHWELLE - 1, 26, 26, 255]), null, { fell: t });
  pruefe(knapp[0] === 185, "unter der Schwelle ist es Kontur, nicht Fell");
  const fleck = new Uint8ClampedArray([185, 191, 199, 255]);
  const mt = tafel(VORLAGE.fell, { dunkel: "#000000", mittel: "#000000", hell: "#FF0000" });
  faerben(fleck, new Uint8ClampedArray([255, 0, 0, 255]), new Uint8ClampedArray([255, 0, 0, 255]), { muster: mt });
  pruefe(fleck[0] === 255 && fleck[1] === 0, "Muster ohne Fellfarbe: der Fleck sitzt auf dem grauen Fell");

  // Augen: eigene Karte; der Iris-Anteil eines Punktes wird gegen die neue Farbe getauscht.
  pruefe(["#4295CD", "#4A96CA", "#3D97D3", "#4895CA"].every((f) => bereichVon("auge-vorn", f) === "iris" && bereichVon("auge-hinten", f) === "iris"),
         "alle vier Blautoene der Iris gehoeren zur Iris");
  pruefe(["#18181B", "#1E1E22", "#BABFC5", "#BFC3C7", "#F5F5F6", "#F9F9F9"].every((f) => bereichVon("auge-vorn", f) === "sonst"),
         "Pupille, Ring, Lederhaut und Glanzlicht nicht");
  pruefe(bereichVon("kopf", "#4295CD") !== "iris", "Iris gibt es nur im Augenteil");
  const zielFarbe = "#3FA34D", z0 = rgb(zielFarbe), ta = z0, iris = rgb(IRIS);
  // Iris; Iris halb mit Schwarz (Pupille), halb mit Weiss (Lederhaut), ein Viertel mit Grau
  // (Lederhautschatten); Lederhaut; Fell
  const grau = rgb("#BABFC5");
  const mix = (c, m, a = 0.5) => c.map((v, k) => Math.round(v * a + m[k] * (1 - a)));
  const augenBild = () => new Uint8ClampedArray([...iris, 255, ...mix(iris, [0, 0, 0]), 255, ...mix(iris, [255, 255, 255]), 255,
                                                 ...mix(iris, grau, 0.25), 255, 245, 245, 246, 255, 185, 191, 199, 255]);
  const augenKarte = new Uint8ClampedArray([255, 255, 255, 255, 128, 128, 128, 255, 128, 128, 128, 255, 64, 64, 64, 255,
                                            0, 0, 0, 255, 0, 0, 0, 255]);
  const ab = augenBild();
  faerben(ab, null, null, { augen: ta }, augenKarte);
  const nah = (a, b, d = 3) => a.every((v, k) => Math.abs(v - b[k]) <= d);
  const px = (b, i) => [b[i * 4], b[i * 4 + 1], b[i * 4 + 2]];
  pruefe(nah(px(ab, 0), z0, 0), "die Iris wird die neue Farbe");
  pruefe(nah(px(ab, 1), mix(z0, [0, 0, 0])), `Kante zur Pupille: halb neue Farbe, halb Schwarz - kein blauer Saum (${px(ab, 1)})`);
  pruefe(nah(px(ab, 2), mix(z0, [255, 255, 255])), `Kante zur Lederhaut: halb neue Farbe, halb Weiss (${px(ab, 2)})`);
  pruefe(nah(px(ab, 3), mix(z0, grau, 0.25)), `wenig Iris im grauen Schatten: bleibt grau mit einem Hauch Gruen (${px(ab, 3)})`);
  pruefe(ab[16] === 245 && ab[20] === 185, "Lederhaut und Fell bleiben, ohne Bereichskarte wird nur die Iris gefaerbt");
  const ohneKarte = augenBild();
  faerben(ohneKarte, null, null, { augen: ta }, null);
  pruefe(ohneKarte[0] === iris[0] && ohneKarte[2] === iris[2], "ohne Augenkarte bleibt die Iris blau");
  const zusammen = augenBild();
  faerben(zusammen, new Uint8ClampedArray([0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 0, 0, 255]),
          null, { augen: ta, fell: t }, augenKarte);
  pruefe(nah(px(zusammen, 0), z0, 0) && zusammen[20] !== 185, "Augen und Fell zugleich: beide gefaerbt");

  // Die Vorschau im Laden rechnet mit faerbenKompakt (Karten ein Byte je Bildpunkt,
  // spiel/look-probe.ts). Sie muss Bildpunkt fuer Bildpunkt liefern, was faerben
  // fuer den Wolf im Level liefert - auf Zufallsdaten mit Werten rund um die
  // Schwelle, fuer jede Mischung aus Fell, Muster, Trikot, Schuh und Augen.
  let x = 12345;
  const zufall = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 16) & 255;
  const n = 4 * 20000;
  const um = (v) => (zufall() < 96 ? Math.max(0, Math.min(255, 26 + SCHWELLE + (zufall() % 5) - 2)) : v);
  const atlas = Uint8ClampedArray.from({ length: n }, (_, i) => (i % 4 === 3 ? (zufall() < 40 ? 0 : zufall()) : zufall()));
  const kk = Uint8ClampedArray.from({ length: n }, () => um(zufall()));
  const mk = Uint8ClampedArray.from({ length: n }, () => um(zufall()));
  const ak = Uint8ClampedArray.from({ length: n }, () => (zufall() < 128 ? 0 : zufall()));
  const teile = { fell: t, muster: tafel(VORLAGE.fell, { dunkel: "#3A281C", mittel: "#4A3324", hell: "#5B402E" }),
                  trikot: tr, schuh: tafel(VORLAGE.trikot, { dunkel: "#B08A00", mittel: "#E0B400", hell: "#FFE066" }), augen: z0 };
  const namen = Object.keys(teile);
  let gleich = 0, faelle = 0;
  for (let maske = 0; maske < 1 << namen.length; maske++) {
    const f = Object.fromEntries(namen.filter((_, i) => maske & (1 << i)).map((k) => [k, teile[k]]));
    for (const mitKarte of [true, false]) {
      const a = atlas.slice(), b = atlas.slice();
      faerben(a, mitKarte ? kk : null, mk, f, ak);
      faerbenKompakt(b, mitKarte ? bereicheKurz(kk) : null, rotKurz(mk), f, rotKurz(ak));
      faelle++;
      if (a.every((v, i) => v === b[i])) gleich++;
    }
  }
  pruefe(gleich === faelle, `faerbenKompakt = faerben, Bildpunkt fuer Bildpunkt (${gleich} von ${faelle} Mischungen)`);
}

console.log(`\n  ${rot ? `${rot} ROT` : "alles GRUEN"}\n`);
process.exit(rot ? 1 : 0);
