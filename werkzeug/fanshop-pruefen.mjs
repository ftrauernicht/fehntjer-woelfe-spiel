#!/usr/bin/env node
/**
 * RECHNET DER FANSHOP RICHTIG? - logik/fanshop.ts und logik/umfaerben.ts ohne Browser.
 *
 * Aufruf: node werkzeug/fanshop-pruefen.mjs
 *
 * Geprueft wird, worauf sich ein Kind verlassen muss: Punkte kommen nur vom
 * Spielen, der erste Artikel ist nach ein, zwei Leveln erreichbar, gekauft ist
 * gekauft, und nichts Kaputtes im Speicher haelt das Spiel an. Dazu der
 * Katalog (jede Zeichnung da?) und das Umfaerben (Augen bleiben blau).
 * Exit 0 gruen, 1 rot.
 */
import { existsSync } from "node:fs";
import * as F from "../src/logik/fanshop.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { faerben, tafel, VORLAGE, rgb, SCHWELLE } from "../src/logik/umfaerben.ts";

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

console.log("\n  Kaufen und Anlegen");
{
  const k = artikel("kappe");
  const nein = F.kaufen(F.leer(), k, k.preis - 1);
  pruefe(!nein.ok && nein.grund === "zu-teuer" && nein.fehlt === 1, "zu teuer: es fehlt genau die Differenz");
  pruefe(F.fehltText(40) === "noch 40 Punkte" && F.fehltText(1) === "noch 1 Punkt", "\"noch 40 Punkte\", \"noch 1 Punkt\"");
  const ja = F.kaufen(F.leer(), k, k.preis);
  pruefe(ja.ok && ja.stand.besitz.kappe === k.preis, "genug Punkte: gekauft, Preis vermerkt");
  pruefe(ja.ok && F.getragen(ja.stand, KATALOG, "kopf")?.id === "kappe", "gekauft heisst gleich angelegt");
  const nochmal = F.kaufen(ja.stand, k, 999);
  pruefe(!nochmal.ok && nochmal.grund === "schon-da", "zweimal kaufen geht nicht");
  const e = mit([REIHE[0], "gold"], [REIHE[1], "gold"]);
  const s = F.abschlussZaehlen(F.leer(), REIHE[0]);
  const vorher = F.kontostand(s, e, REIHE);
  const nach = F.kaufen(s, k, vorher);
  pruefe(nach.ok && F.kontostand(nach.stand, e, REIHE) === vorher - k.preis, "Kauf zieht den Preis vom Kontostand ab");
  pruefe(nach.ok && F.kontostand(nach.stand, keine(), REIHE) === 0, "nach \"Neues Spiel\" nie unter null");
  pruefe(F.anlegen(F.leer(), artikel("fell-blau")) .angelegt.fellfarbe === undefined, "Anlegen geht nur, was man hat");
  const grau = F.anlegen({ ...F.leer(), besitz: { "fell-blau": 60 }, angelegt: { fellfarbe: "fell-blau" } }, artikel("fell-grau"));
  pruefe(F.getragen(grau, KATALOG, "fellfarbe")?.id === "fell-grau" && !("fellfarbe" in grau.angelegt), "Grundausstattung anlegen leert den Platz");
  pruefe(F.getragen(F.ablegen(ja.stand, "kopf"), KATALOG, "kopf") === undefined, "Muetze ab: nichts auf dem Kopf");
  pruefe(F.getragen({ ...F.leer(), angelegt: { kopf: "kappe" } }, KATALOG, "kopf") === undefined, "angelegt, aber nicht besessen, zaehlt nicht");
  const l = F.look({ ...F.leer(), besitz: { "fell-braun": 30, "muster-streifen": 50, kappe: 25 },
                     angelegt: { fellfarbe: "fell-braun", fellmuster: "muster-streifen", kopf: "kappe" } }, KATALOG);
  pruefe(l.fell?.mittel === "#8A5D3E" && l.muster?.name === "streifen" && l.kopf === "kappe" && !l.trikot,
         "Look: Fell, Muster und Kappe zugleich, Trikot wie die Vorlage");
  pruefe(F.lookSchluessel(F.look(F.leer(), KATALOG)) === F.lookSchluessel({}), "Grundausstattung = Vorlage, nichts zu faerben");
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

console.log("\n  Speicher");
{
  pruefe(JSON.stringify(F.lesen(null)) === JSON.stringify(F.leer()), "nichts gespeichert: leer");
  pruefe(JSON.stringify(F.lesen("{kaputt")) === JSON.stringify(F.leer()), "kaputter Text: leer, kein Absturz");
  pruefe(F.lesen(JSON.stringify({ version: F.VERSION + 1 })) === null, "neuere Fassung: nicht lesen, nicht ueberschreiben");
  const s = F.lesen(JSON.stringify({ version: 1, besitz: { kappe: 25, boese: -5, wort: "x" }, angelegt: { kopf: "kappe", fluegel: "x" },
                                      gesehen: ["kappe", 7], abschluesse: { probe: 3, wieke: "zwei" } }));
  pruefe(s.besitz.kappe === 25 && !("boese" in s.besitz) && !("wort" in s.besitz), "Besitz: Kaputtes faellt weg");
  pruefe(s.angelegt.kopf === "kappe" && !("fluegel" in s.angelegt), "Angelegt: unbekannter Platz faellt weg");
  pruefe(s.gesehen.length === 1 && s.abschluesse.probe === 3 && !("wieke" in s.abschluesse), "Gesehen und Abschluesse: nur Gueltiges");
  const hin = F.abschlussZaehlen(F.kaufen(F.leer(), artikel("muetze"), 99).stand, "probe");
  pruefe(JSON.stringify(F.lesen(JSON.stringify(hin))) === JSON.stringify(hin), "Schreiben und Lesen ergibt dasselbe");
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
}

console.log(`\n  ${rot ? `${rot} ROT` : "alles GRUEN"}\n`);
process.exit(rot ? 1 : 0);
