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
import { BEREICHE, KATALOG } from "../src/logik/fanshop-katalog.ts";
import { KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { abstufen, faerben, faerbenKompakt, bereicheKurz, rotKurz, tafel, VORLAGE, rgb, SCHWELLE, IRIS, AKZENT_AB,
         aufsatzFaerben, aufsatzFarbe, istAufsatzRot } from "../src/logik/umfaerben.ts";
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
  pruefe(F.look(F.ablegen(ja.stand, "kopf", 2000), KATALOG).aufsaetze === undefined, "ohne Kopf-Artikel steht im Look nichts am Kopf");
  pruefe(F.getragen({ ...F.leer(), angelegt: { kopf: w("kappe") } }, KATALOG, "kopf")?.id === "kopf-frei", "angelegt, aber nicht besessen, zaehlt nicht");
  const l = F.look({ ...F.leer(), besitz: { "fell-braun": 30, "muster-streifen": 50, kappe: 25 },
                     angelegt: { fellfarbe: w("fell-braun"), fellmuster: w("muster-streifen"), kopf: w("kappe") } }, KATALOG);
  pruefe(l.fell?.mittel === "#8A5D3E" && l.muster?.name === "streifen" && l.aufsaetze?.join() === "kappe" && !l.trikot,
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
  pruefe(augen.length >= 4 && F.bereichVon(BEREICHE, "augen")?.id === "kopf",
         `Augenfarben im Reiter „Kopf“, eigener Unterreiter (${augen.map((a) => a.name).join(", ")})`);
  pruefe(augen.filter((a) => !a.grund).every((a) => a.preis >= billigster && a.preis <= 30), "Augen kosten so viel wie Schuhe oder Kappe (20 bis 25)");
  const gruen = artikel("augen-gruen");
  const k = F.kaufen(F.leer(), gruen, gruen.preis, 1000);
  pruefe(k.ok && F.look(k.stand, KATALOG).augen === "#3FA34D", "gekauft und angezogen: der Look traegt gruene Augen");
  pruefe(k.ok && F.angebot(k.stand, KATALOG, gruen, 0).art === "traegt", "Augen lassen sich nicht ausziehen, nur wechseln (wie das Fell)");
  pruefe(k.ok && F.angebot(k.stand, KATALOG, blau, 0).art === "anziehen", "zurueck zu Blau geht jederzeit, kostenlos");
  const mitKappe = F.kaufen(k.stand, artikel("kappe"), 99, 2000);
  const l = mitKappe.ok && F.look(mitKappe.stand, KATALOG);
  pruefe(l && l.aufsaetze?.join() === "kappe" && l.augen === "#3FA34D", "Kappe und Augenfarbe zugleich: zwei Plaetze in einem Reiter");
  pruefe(F.lookSchluessel({ aufsaetze: ["kappe"] }) === JSON.stringify([undefined, undefined, undefined, undefined, "kappe"]),
         "ein Look ohne Augen behaelt seinen alten Schluessel (Texturname)");
  pruefe(F.lookSchluessel({ augen: "#3FA34D" }) !== F.lookSchluessel({}), "andere Augen sind ein eigener Look");
  // Ein Speicherstand von vor den Augen: gilt unveraendert, die Augen sind blau.
  const alt = JSON.stringify({ version: 1, dinge: ["hat:kappe:25", "sah:kappe", "trage:kopf:7:kappe", "ziel:probe:2"], geaendert: 9 });
  const s = F.lesen(alt);
  pruefe(s && s.besitz.kappe === 25 && F.look(s, KATALOG).aufsaetze?.join() === "kappe" && F.look(s, KATALOG).augen === undefined,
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
  const s = F.ansehen(F.leer(), k, billig.platz, billigster);
  pruefe(!F.istNeu(s, billig, billigster), "nach dem Ansehen des Unterreiters nicht mehr neu");
  pruefe(F.ansehen(s, k, billig.platz, billigster) === s, "zweimal ansehen aendert nichts");
  const teuer = k.find((a) => a.preis > billigster && a.platz !== billig.platz);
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
  pruefe(s.angelegt.kopf?.id === "kappe" && !("fluegel" in s.angelegt), "Angelegt: unbekannter Platz wird nicht angelegt");
  pruefe(s.fremd.includes("trage:fluegel:1:x") && F.alsText(s, 1).includes("trage:fluegel:1:x"),
    "... aber behalten: ein Platz einer neueren Fassung (etwa eine Brille) geht beim Schreiben nicht verloren");
  pruefe(s.gesehen.length === 1 && s.abschluesse.probe === 3 && !("wieke" in s.abschluesse), "Gesehen und Abschluesse: nur Gueltiges");
  pruefe(s.fremd.length === 2 && F.alsText(s, 1).includes("glitzer:neu"), "Eintrag einer neueren Fassung bleibt beim Schreiben erhalten");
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
  const b = F.bereicheFehler(BEREICHE, KATALOG);
  pruefe(!b.length, `Aufbau des Ladens ohne Fehler${b.length ? ": " + b.join("; ") : ""}`);
  for (const r of BEREICHE) for (const u of r.plaetze)
    pruefe(KATALOG.some((a) => a.platz === u.platz && !a.grund), `Reiter "${r.name}" › "${u.name}" hat etwas zu kaufen`);
  const wurzel = new URL("..", import.meta.url);
  for (const a of KATALOG) {
    const d = a.aussehen.art === "fellmuster" ? `kunst/muster/${a.aussehen.muster}.svg`
      : a.aussehen.art === "aufsatz" ? `kunst/artikel/${a.aussehen.bild}.svg` : null;
    if (d) pruefe(existsSync(new URL(d, wurzel)), `${a.id}: Zeichnung ${d} ist da`);
  }
  pruefe(F.katalogFehler([...KATALOG, KATALOG[1]]).some((x) => x.includes("doppelt")), "Pruefung findet doppelte Kennungen");
  pruefe(F.katalogFehler([{ ...KATALOG[1], id: "x", aussehen: { art: "aufsatz", bild: "kappe" } }]).length > 0, "Pruefung findet Aussehen auf falschem Platz");
  const fm = artikel("muster-flecken");
  pruefe(F.katalogFehler([fm, { ...fm, id: "m2", aussehen: { art: "fellmuster", muster: "flecken" } }]).some((x) => x.includes("ton oder verlauf")),
    "Pruefung: ein Muster ohne Ton und ohne Farbe");
  pruefe(F.katalogFehler([artikel("muster-ohne"), fm, { ...fm, id: "m3", nichtMit: ["gibts-nicht"] }]).some((x) => x.includes("gibt es nicht")),
    "Pruefung: ein Konflikt mit etwas, das es nicht gibt");
  pruefe(F.katalogFehler([artikel("muster-ohne"), fm, { ...fm, id: "m4", nichtMit: ["augen-blau"] }, artikel("augen-blau")]).some((x) => x.includes("Grundausstattung")),
    "Pruefung: ein Konflikt mit der Grundausstattung (auf die faellt ein Platz zurueck)");
  pruefe(F.katalogFehler([fm]).some((x) => x.includes("keine Grundausstattung")), "Pruefung: ein Platz ohne Grundausstattung");
  pruefe(F.bereicheFehler([...BEREICHE, { id: "x", name: "X", bild: "kappe", plaetze: [{ platz: "kopf", name: "K", bild: "kappe" }] }], KATALOG)
    .some((x) => x.includes("Platz kopf")), "Pruefung: ein Platz in zwei Bereichen");
  pruefe(F.bereicheFehler(BEREICHE.filter((r) => r.id !== "fell"), KATALOG).some((x) => x.includes("in keinem Bereich")),
    "Pruefung: ein Platz, der in keinem Reiter steht");
}

console.log("\n  Baukasten (ADR 0081)");
{
  const w = (id, zeit = 5) => ({ id, zeit });
  // Muster sind Masken auf jeder Fellfarbe; ihr Ton ist eine Stufe dieser Farbe.
  const blauStreifen = F.look({ ...F.leer(), besitz: { "fell-blau": 60, "muster-streifen": 50 },
    angelegt: { fellfarbe: w("fell-blau"), fellmuster: w("muster-streifen") } }, KATALOG);
  const [r, g, b] = rgb(blauStreifen.muster?.verlauf.mittel ?? "#000000"), [fr, , fb] = rgb(artikel("fell-blau").aussehen.verlauf.mittel);
  pruefe(blauStreifen.fell?.mittel === "#4F84C2" && b > r + 40 && b > g && b < fb && r < fr,
    `blaues Fell mit Streifen: die Streifen sind dunkelblau (${blauStreifen.muster?.verlauf.mittel})`);
  const nah = (x, y, d = 3) => rgb(x).every((v, i) => Math.abs(v - rgb(y)[i]) <= d);
  const grauFlecken = F.look({ ...F.leer(), besitz: { "muster-flecken": 50 }, angelegt: { fellmuster: w("muster-flecken") } }, KATALOG);
  const braunStreifen = F.look({ ...F.leer(), besitz: { "fell-braun": 30, "muster-streifen": 50 },
    angelegt: { fellfarbe: w("fell-braun"), fellmuster: w("muster-streifen") } }, KATALOG);
  pruefe(nah(grauFlecken.muster.verlauf.mittel, "#43464E") && nah(braunStreifen.muster.verlauf.mittel, "#4A3324"),
    `wo es sie vorher gab, sehen die Muster aus wie vorher: graue Flecken ${grauFlecken.muster.verlauf.mittel}, braune Streifen ${braunStreifen.muster.verlauf.mittel}`);
  const hell = F.look({ ...F.leer(), besitz: { "muster-hell": 50, "fell-schwarz": 30 },
    angelegt: { fellmuster: w("muster-hell"), fellfarbe: w("fell-schwarz") } }, KATALOG);
  pruefe(hell.muster?.name === "flecken" && rgb(hell.muster.verlauf.mittel)[0] > rgb("#3A3D45")[0] + 60,
    `helle Flecken: dieselbe Maske wie die Flecken, heller als das Fell (${hell.muster?.verlauf.mittel} auf #3A3D45)`);
  pruefe(JSON.stringify(abstufen(VORLAGE.fell, -1)) === JSON.stringify({ dunkel: "#000000", mittel: "#000000", hell: "#000000" })
    && abstufen(VORLAGE.fell, 1).mittel === "#FFFFFF" && abstufen(VORLAGE.fell, 0.0001).mittel === "#9AA1AA",
    "abstufen: -1 ist Schwarz, 1 ist Weiss, fast 0 die Farbe selbst");
  const eigen = F.look({ ...F.leer(), besitz: { m: 1, "fell-blau": 60 }, angelegt: { fellmuster: w("m"), fellfarbe: w("fell-blau") } },
    [...KATALOG, { id: "m", platz: "fellmuster", name: "Gold", preis: 1, aussehen: { art: "fellmuster", muster: "streifen", verlauf: { dunkel: "#C98A00", mittel: "#F2B705", hell: "#FFD95C" } } }]);
  pruefe(eigen.muster?.verlauf.mittel === "#F2B705", "ein Muster mit eigener Farbe behaelt sie auf jedem Fell");

  // Zur Probe: der ganze Wolf, auch was man noch nicht hat - und jeder Platz fuer sich.
  let p = F.probieren({}, artikel("muetze"));
  p = F.probieren(p, artikel("augen-gruen"));
  const probe = F.look(F.leer(), KATALOG, p);
  pruefe(probe.aufsaetze?.join() === "muetze" && probe.augen === "#3FA34D",
    "Muetze zur Probe, dann gruene Augen zur Probe: die Vorschau zeigt beides");
  pruefe(F.look(F.leer(), KATALOG).aufsaetze === undefined && F.getragen(F.leer(), KATALOG, "kopf")?.id === "kopf-frei",
    "die Probe aendert am Stand nichts");
  const mitKappe = F.kaufen(F.leer(), artikel("kappe"), 99, 1000).stand;
  pruefe(F.look(mitKappe, KATALOG, F.probieren({}, artikel("kopf-frei"))).aufsaetze === undefined
    && F.look(mitKappe, KATALOG, F.probieren({}, artikel("augen-lila"))).aufsaetze?.join() === "kappe",
    "„Ohne“ zur Probe nimmt die Kappe ab; Augen zur Probe lassen sie auf");
  pruefe(F.angebot(mitKappe, KATALOG, artikel("kappe"), 0).art === "ausziehen"
    && F.angebot(F.kaufen(F.leer(), artikel("muster-hell"), 99, 1).stand, KATALOG, artikel("muster-hell"), 0).art === "ausziehen"
    && F.angebot(F.kaufen(F.leer(), artikel("fell-blau"), 99, 1).stand, KATALOG, artikel("fell-blau"), 0).art === "traegt",
    "Ausziehen, wo die Grundausstattung „nichts“ ist (Kopf, Muster) - beim Fell nicht");

  // Konflikte stehen im Katalog. Eine Probebrille, die sich mit gruenen Augen nicht vertraegt.
  const K = [...KATALOG, { id: "probebrille", platz: "kopf", name: "Brille", preis: 1, nichtMit: ["augen-gruen"], aussehen: { art: "aufsatz", bild: "kappe" } }];
  pruefe(!F.katalogFehler(K).length, "ein Katalog mit Konflikt ist gueltig");
  const s0 = { ...F.leer(), besitz: { probebrille: 1, "augen-gruen": 20 } };
  const s1 = { ...s0, angelegt: { augen: w("augen-gruen", 1), kopf: w("probebrille", 2) } };
  const s2 = { ...s0, angelegt: { augen: w("augen-gruen", 3), kopf: w("probebrille", 2) } };
  pruefe(F.getragen(s1, K, "augen")?.id === "augen-blau" && F.getragen(s1, K, "kopf")?.id === "probebrille",
    "Konflikt: die zuletzt angelegte Brille bleibt, die Augen fallen auf Blau");
  pruefe(F.getragen(s2, K, "kopf")?.id === "kopf-frei" && F.getragen(s2, K, "augen")?.id === "augen-gruen",
    "Konflikt: danach gruene Augen angelegt - die Brille faellt ab");
  pruefe(F.getragen(s1, K, "kopf", F.probieren({}, K.find((a) => a.id === "augen-gruen")))?.id === "kopf-frei",
    "Konflikt auch zur Probe: die Probe ist juenger als alles Angelegte");
  pruefe(F.getragen({ ...s1, angelegt: { ...s1.angelegt, augen: w("augen-braun", 9) } }, K, "kopf")?.id === "probebrille",
    "braune Augen vertragen sich mit der Brille - die Regel nennt nur Gruen");

  // JEDE KOMBINATION aus je einem Artikel pro Platz ist ein eigener, vollstaendiger Look.
  const plaetze = F.PLAETZE.filter((pl) => KATALOG.some((a) => a.platz === pl));
  const je = plaetze.map((pl) => KATALOG.filter((a) => a.platz === pl));
  const besitz = Object.fromEntries(KATALOG.filter((a) => !a.grund).map((a) => [a.id, a.preis]));
  let anzahl = 0, falsch = [];
  const schluessel = new Set();
  const erwartet = (a) => a.aussehen.art === "vorlage" ? undefined : a.aussehen;
  const rekursiv = (i, wahl) => {
    if (i === plaetze.length) {
      anzahl++;
      const angelegt = Object.fromEntries(wahl.map((a, n) => [a.platz, w(a.grund ? "" : a.id, n)]));
      const s = { ...F.leer(), besitz, angelegt };
      const l = F.look(s, KATALOG);
      for (const a of wahl) {
        const au = erwartet(a);
        const ok = F.getragen(s, KATALOG, a.platz)?.id === a.id && (
          a.platz === "fellfarbe" ? l.fell === au?.verlauf
          : a.platz === "fellmuster" ? (au ? l.muster?.name === au.muster && !!l.muster.verlauf : l.muster === undefined)
          : a.platz === "trikot" ? l.trikot === au?.verlauf
          : a.platz === "schuhe" ? l.schuhe === au?.verlauf
          : a.platz === "augen" ? l.augen === au?.farbe
          : a.platz === "kopf" ? (au ? l.aufsaetze?.includes(au.bild) && l.aufsatzVerlauf?.[au.bild] === au.verlauf : !l.aufsaetze) : false);
        if (!ok && falsch.length < 5) falsch.push(`${wahl.map((x) => x.id).join("+")}: ${a.id}`);
      }
      schluessel.add(F.lookSchluessel(l));
      return;
    }
    for (const a of je[i]) rekursiv(i + 1, [...wahl, a]);
  };
  rekursiv(0, []);
  pruefe(!falsch.length, `alle ${anzahl} Kombinationen (je ein Artikel pro Platz) tragen jeden ihrer Artikel${falsch.length ? " - falsch: " + falsch.join("; ") : ""}`);
  pruefe(schluessel.size === anzahl, `und jede sieht anders aus: ${schluessel.size} verschiedene Looks`);

  // Alte Speicherstaende: dieselben Kennungen, nichts zu uebersetzen.
  const alt = JSON.stringify({ version: 1, dinge: ["hat:augen-bernstein:25", "hat:muster-streifen:50", "trage:augen:3:augen-bernstein",
    "trage:fellmuster:4:muster-streifen"], geaendert: 9 });
  const s = F.lesen(alt), l = s && F.look(s, KATALOG);
  pruefe(l && l.augen === "#E0A020" && l.muster?.name === "streifen" && F.alsText(s, 9) === alt,
    "ein Stand von vorher (augen-bernstein, Streifen) gilt unveraendert und wird unveraendert zurueckgeschrieben");
}

console.log("\n  Vereinsfarben und Farbvarianten (ADR 0095)");
{
  const name = (id) => artikel(id)?.name;
  pruefe(name("trikot-heim") === "Heim" && name("trikot-auswaerts") === "Auswärts" && name("trikot-ausweich") === "Ausweich"
    && name("trikot-blau") === "Blau", "Heim, Auswärts, Ausweich; das blaue Trikot heisst jetzt „Blau“ (Kennung trikot-blau bleibt)");
  const v = (id) => artikel(id).aussehen.verlauf;
  pruefe(v("trikot-auswaerts").mittel === "#8A9099", `Auswärts in Wolfsgrau (${v("trikot-auswaerts").mittel})`);
  const hellig = (f) => { const [r, g, b] = rgb(f); return 0.299 * r + 0.587 * g + 0.114 * b; };
  const aw = v("trikot-ausweich"), sw = v("trikot-schwarz");
  pruefe(hellig(aw.mittel) - hellig(sw.mittel) >= 25 && hellig(aw.hell) - hellig(aw.dunkel) >= 50,
    `Ausweich (${aw.mittel}) klar heller als Schwarz (${sw.mittel}), mit sichtbaren Falten (${aw.dunkel} bis ${aw.hell})`);
  const trikots = KATALOG.filter((a) => a.platz === "trikot");
  pruefe(trikots.length === 8 && trikots.filter((a) => !a.grund).every((a) => a.preis === 40),
    `${trikots.length} Trikots, jedes 40 (${trikots.map((a) => a.name).join(", ")})`);
  const kopf = KATALOG.filter((a) => a.platz === "kopf" && !a.grund);
  const formen = (b) => kopf.filter((a) => a.aussehen.bild === b);
  pruefe(formen("muetze").length === 7 && formen("kappe").length === 7 && formen("muetze").every((a) => a.preis === 15)
    && formen("kappe").every((a) => a.preis === 25), "je sieben Mützen (15) und Kappen (25)");
  pruefe(artikel("muetze").aussehen.verlauf === undefined && artikel("kappe").aussehen.verlauf === undefined,
    "die roten behalten Kennung und Zeichnung (muetze, kappe, ohne Umfaerben)");
  pruefe(F.katalogFehler([{ id: "x", platz: "schuhe", name: "X", preis: 1, aussehen: { art: "schuhe", verlauf: { ...v("trikot-blau"), akzent: "#FFFFFF" } } }])
    .some((x) => x.includes("akzent")), "Pruefung: einen Akzent gibt es nur am Trikot");

  // Bestehende Profile: gekauftes trikot-blau, kappe und muetze laden unveraendert.
  const alt = JSON.stringify({ version: 1, dinge: ["hat:kappe:25", "hat:muetze:15", "hat:trikot-blau:40", "sah:kappe",
    "trage:kopf:8:kappe", "trage:trikot:7:trikot-blau"], geaendert: 9 });
  const s = F.lesen(alt), l = s && F.look(s, KATALOG);
  pruefe(l && l.trikot?.mittel === "#1B4FA6" && l.aufsaetze?.join() === "kappe" && l.aufsatzVerlauf === undefined,
    "ein Stand mit trikot-blau und Kappe: blaues Trikot, rote Kappe wie vorher");
  pruefe(l && F.lookSchluessel(l) === JSON.stringify([undefined, undefined, { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" }, undefined, "kappe"]),
    "... mit demselben Look-Schluessel wie vorher (gleiche Textur)");
  pruefe(s && F.alsText(s, 9) === alt && F.angebot(s, KATALOG, artikel("muetze"), 0).art === "anziehen",
    "... unveraendert zurueckgeschrieben; die Muetze gehoert ihm weiter");
  const gelb = F.look({ ...F.leer(), besitz: { "kappe-gelb": 25 }, angelegt: { kopf: { id: "kappe-gelb", zeit: 1 } } }, KATALOG);
  pruefe(gelb.aufsaetze?.join() === "kappe" && gelb.aufsatzVerlauf?.kappe?.mittel === "#F2B705"
    && F.lookSchluessel(gelb) !== F.lookSchluessel({ aufsaetze: ["kappe"] }), "die gelbe Kappe: dieselbe Zeichnung, eigene Farbe, eigener Look");

  // Der Akzent: nur reines Weiss im Trikot wird zur Streifenfarbe.
  const weiss = v("trikot-weiss"), tw = tafel(VORLAGE.trikot, weiss), to = tafel(VORLAGE.trikot, { ...weiss, akzent: undefined });
  const bei = (t, l) => [t[l * 3], t[l * 3 + 1], t[l * 3 + 2]].join();
  pruefe(bei(tw, 255) === rgb(weiss.akzent).join() && bei(tw, 254) !== bei(to, 254), `Weiss wird ${weiss.akzent}: die Streifen am weissen Trikot sind rot`);
  pruefe([0, 47, 64, 139, 200, AKZENT_AB].every((l) => bei(tw, l) === bei(to, l)),
    `darunter (bis ${AKZENT_AB}) wie ohne Akzent - kein roter Saum am Brustfell`);
  pruefe(bereichVon("rumpf", "#FFFFFF") === "trikot" && bereichVon("arm-vorn", "#FFFFFF") === "trikot" && bereichVon("arm-hinten", "#FEFEFE") === "trikot"
    && bereichVon("arm-vorn", "#EFEDE8") === "sonst" && bereichVon("rumpf", "#EEECE7") === "sonst" && bereichVon("kopf", "#FFFFFF") === "sonst"
    && bereichVon("bein-vorn", "#FFFFFF") === "sonst", "die weissen Streifen gehoeren zum Trikot; Pfoten, Brustfell, Schnauze und Schuhweiss nicht");

  // Aufsatz umfaerben: die drei Rottoene der Zeichnung werden die drei Toene des Verlaufs.
  const gruen = artikel("muetze-gruen").aussehen.verlauf, tg = tafel(VORLAGE.trikot, gruen);
  pruefe(aufsatzFarbe("#BF0B02", tg) === gruen.mittel && aufsatzFarbe("#8F0801", tg) === gruen.dunkel && aufsatzFarbe("#E4675C", tg) === gruen.hell,
    `Rot, Schatten und Licht der Mütze werden ${gruen.mittel}, ${gruen.dunkel}, ${gruen.hell}`);
  pruefe(["#FFFFFF", "#E6E4DE", "#1A1A1D", "#9AA1AA", "#B9BFC7", "#EEECE7"].every((f) => aufsatzFarbe(f, tg) === f),
    "Bommel, Umschlag, Schatten am Bommel, Kontur, Fell und Creme bleiben");
  const px = new Uint8ClampedArray([191, 11, 2, 255, 255, 255, 255, 255, 242, 206, 204, 255, 191, 11, 2, 0, 26, 26, 29, 128]);
  aufsatzFaerben(px, tg);
  pruefe(px.slice(0, 3).join() === rgb(gruen.mittel).join() && px.slice(4, 7).join() === "255,255,255" && px[8] < 242
    && px.slice(12, 15).join() === "191,11,2" && px.slice(16, 19).join() === "26,26,29",
    `Bildpunkte: Rot wird Grün, Weiss bleibt, ein rosa Kantenpunkt wird mitgefaerbt (${px.slice(8, 11).join()}), Durchsichtiges und Kontur bleiben`);
  pruefe(istAufsatzRot(242, 206, 204) && !istAufsatzRot(238, 236, 231), "ein Fuenftel Rot zaehlt, Creme nicht");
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
