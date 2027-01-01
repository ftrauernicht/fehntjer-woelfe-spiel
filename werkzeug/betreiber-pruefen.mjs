#!/usr/bin/env node
/**
 * Prueft den Teil "betreiber" ohne Datenbank und ohne Browser (ADR 0096, Stufe 2):
 * Namensregel, strenges Lesen, wie gesetzte Levelwerte ueber den Erfolgen liegen und
 * wann ein nachgespielter Lauf wieder zaehlt, Zusammenfuehren beim Abgleich, Punkte im
 * Kontostand und die Signatur der Namen (Node signiert, Web Crypto prueft). Dazu die Skizze
 * eines Marktlevels fuer die Moderation im Leitstand (ADR 0101).
 *
 *   node werkzeug/betreiber-pruefen.mjs
 */
import { generateKeyPairSync } from "node:crypto";
import {
  betreiberAlsTeil, betreiberBauen, betreiberLesen, betreiberNameGilt, levelmakerFrei, nachgespieltFuer, nachgespieltSchluessel,
  nameKennung, nameSignaturGilt, nameVorbereiten, nameZeilen, saisonFrei, schluesselAus, wirksam, zusammenFrei,
} from "../src/logik/betreiber.ts";
import { profilZusammen, teilZusammen } from "../src/logik/abgleich.ts";
import { kontostand, leer } from "../src/logik/fanshop.ts";
import { LEVEL_LISTE, KOOP_LEVEL } from "../src/logik/level-liste.ts";
import { anzeigeName, unterscheidung } from "../src/logik/bestenliste.ts";
import { signiererAus } from "../server/leitstand/signatur.mjs";
import { mitBetreiber, ohneBetreiber, geraetNr } from "../server/betreiber-teil.mjs";
import { marktSkizze, marktTitel, merkmalNamen } from "../server/leitstand/markt-bild.mjs";
import { beispielBauplan } from "./markt-beispiel.mjs";
import { levelName } from "../src/logik/levelnamen.ts";

let fehler = 0, gut = 0;
const pruefe = (ok, text) => { if (ok) gut++; else fehler++; console.log(`  ${ok ? "gruen" : "ROT  "}  ${text}`); };
const abschnitt = (t) => console.log(`\n${t}`);
const [L1, L2, L3] = LEVEL_LISTE.map((l) => l.name);
const K1 = KOOP_LEVEL[0]?.name;

abschnitt("1. Namensregel");
for (const n of ["Sturmwolf", "Mo", "Jörg-Peter", "Ana Lucía", "O'Neill", "Wolf 7", "Ä.B.", "Zoë", "x".repeat(24)])
  pruefe(betreiberNameGilt(n), `erlaubt: "${n}"`);
for (const [n, warum] of [["A", "zu kurz"], ["x".repeat(25), "zu lang"], [" Wolf", "Leerzeichen am Anfang"], ["Wolf ", "am Ende"], ["Wolf  Mond", "doppeltes Leerzeichen"],
  ["<b>Wolf</b>", "spitze Klammern"], ["Wolf\u202Eabc", "Schreibrichtung"], ["Wo\u200Blf", "unsichtbares Zeichen"], ["Wolf\n", "Zeilenumbruch"], ["Wolf🐺", "Emoji"],
  ["-Wolf", "Bindestrich am Anfang"], ["Wolf\u0301", "nicht NFC"], ["Вольф", "kyrillisch"], [42, "keine Zeichenkette"], ["Wolf&Co", "kaufmaennisches und"]])
  pruefe(!betreiberNameGilt(n), `abgelehnt: ${warum}`);
pruefe(nameVorbereiten("  Sturm   wolf ") === "Sturm wolf" && betreiberNameGilt(nameVorbereiten("  Sturm   wolf ")), "vorbereiten: Raender weg, Leerzeichen einfach");
pruefe(nameVorbereiten("Zoe\u0308") === "Zoë", "vorbereiten: NFC");
pruefe(JSON.stringify(nameZeilen("Sturmwolf")) === '["Sturmwolf",""]' && JSON.stringify(nameZeilen("Der kleine Wolf")) === '["Der kleine","Wolf"]', "zwei Zeilen fuer die Kachel");

abschnitt("2. Lesen ist streng");
pruefe(betreiberLesen(null) === null && betreiberLesen("x") === null && betreiberLesen([]) === null && betreiberLesen({}) === null, "Unsinn: null");
pruefe(betreiberLesen({ version: 2, nr: 1 }) === null, "neuere Fassung: gilt nicht (das Spiel laeuft wie ohne Eingriff)");
const b0 = betreiberLesen({ nr: 3, punkte: 1e12, name: { text: "<script>", seit: 1, schluessel: 0 }, level: { erfolge: { [L1]: { k: 2, e: { rang: "gold", baelle: 3, zeit: 60 } },
  "../x": { k: 1, e: null }, [L2]: { k: 1, e: { rang: "diamant", baelle: 3, zeit: 60 } } } }, frei: { saison: [L3, L3, "<x>"], levelmaker: "ja" } });
pruefe(b0 && b0.punkte === 10_000_000, "Punkte in einem festen Rahmen");
pruefe(b0.name === null, "ein Name, der die Regel nicht besteht, gilt nie");
pruefe(Object.keys(b0.level.erfolge).join() === L1, "unbekannte Level und kaputte Werte fallen weg");
pruefe(JSON.stringify(b0.frei.saison) === JSON.stringify([L3]) && b0.frei.levelmaker === false, "Freischaltungen: nur gueltige Namen, einmal; levelmaker nur mit true");

abschnitt("3. Bauen aus den Zeilen des Leitstands");
const b = betreiberBauen([
  { nr: 1, art: "punkte", inhalt: { wert: 50 } }, { nr: 2, art: "punkte", inhalt: { wert: -20 } }, { nr: 3, art: "punkte", inhalt: { wert: 99999 } },
  { nr: 4, art: "name", inhalt: { text: "Sturmwolf", seit: 10, schluessel: 0 }, signatur: null },
  { nr: 5, art: "level", inhalt: { teil: "erfolge", level: L1, wert: { rang: "bronze", baelle: 1, zeit: 99 } } },
  { nr: 6, art: "level", inhalt: { teil: "zusammen", level: L2, wert: null } },
  { nr: 7, art: "frei", inhalt: { art: "saison", level: L3 } }, { nr: 8, art: "frei", inhalt: { art: "levelmaker" } },
  ...(K1 ? [{ nr: 9, art: "frei", inhalt: { art: "zusammen", level: K1 } }] : []),
], 12, 1234);
pruefe(b.punkte === 30, "Punkte: Summe, ein Eintrag ueber der Grenze zaehlt nicht");
pruefe(b.name?.text === "Sturmwolf" && b.nr === 12 && b.geaendert === 1234, "Name, nr, geaendert");
pruefe(b.level.erfolge[L1]?.k === 5 && b.level.zusammen[L2]?.e === null, "gesetzte Werte mit der Nummer ihrer Zeile, auch 'nicht geschafft'");
pruefe(saisonFrei(b, L3) && !saisonFrei(b, L2) && levelmakerFrei(b) && (!K1 || zusammenFrei(b, K1)), "Freischaltungen");
pruefe(JSON.stringify(betreiberLesen(JSON.parse(JSON.stringify(betreiberAlsTeil(b))))) === JSON.stringify(b), "als Teil gespeichert und wieder gelesen: gleich");

abschnitt("4. Gesetzte Werte liegen beim Lesen ueber den Erfolgen");
const gespielt = { version: 1, level: { [L1]: { rang: "gold", baelle: 5, zeit: 70 }, [L2]: { rang: "silber", baelle: 3, zeit: 80 } } };
let w = wirksam(gespielt, b, null, "erfolge");
pruefe(w.level[L1].rang === "bronze" && w.level[L2].rang === "silber", "gesenkt: gilt Bronze statt Gold; anderes Level unberuehrt");
pruefe(gespielt.level[L1].rang === "gold", "gespeichert bleibt, was gespielt wurde");
pruefe(wirksam(gespielt, null, null, "erfolge") === gespielt, "ohne Eingriff: dasselbe Objekt");
const schluessel = nachgespieltFuer(b, "erfolge", L1);
pruefe(schluessel === nachgespieltSchluessel("erfolge", L1, 5) && nachgespieltFuer(b, "erfolge", L3) === null, "nur fuer gesetzte Level wird nachgespielt vermerkt");
w = wirksam(gespielt, b, { version: 1, level: { [schluessel]: { rang: "silber", baelle: 2, zeit: 90 } } }, "erfolge");
pruefe(w.level[L1].rang === "silber", "danach besser gespielt: zaehlt wieder (Silber)");
w = wirksam(gespielt, b, { version: 1, level: { [nachgespieltSchluessel("erfolge", L1, 4)]: { rang: "platin", baelle: 9, zeit: 30 } } }, "erfolge");
pruefe(w.level[L1].rang === "bronze", "was vor dem Setzen gespielt wurde, zaehlt nicht (andere Nummer)");
const zu = wirksam({ version: 1, level: { [L2]: { rang: "gold", baelle: 1, zeit: 1 } } }, b, null, "zusammen");
pruefe(!(L2 in zu.level), "'nicht geschafft' nimmt das Level heraus");

abschnitt("5. Punkte im Kontostand");
const reihe = LEVEL_LISTE.map((l) => l.name), koop = KOOP_LEVEL.map((l) => l.name);
const ohne = kontostand(leer(), gespielt, reihe, undefined, koop);
pruefe(kontostand(leer(), gespielt, reihe, undefined, koop, 50) === ohne + 50, "eine Gutschrift kommt dazu");
pruefe(kontostand(leer(), gespielt, reihe, undefined, koop, -1e6) === 0, "ein Abzug faellt nie unter 0");

abschnitt("6. Zusammenfuehren beim Abgleich");
const t1 = betreiberAlsTeil(betreiberBauen([{ nr: 1, art: "punkte", inhalt: { wert: 5 } }], 1, 100));
const t2 = betreiberAlsTeil(betreiberBauen([], 2, 50));
pruefe(teilZusammen("betreiber", t1, t2) === t2 && teilZusammen("betreiber", t2, t1) === t2, "es gilt die hoehere nr (auch wenn geaendert kleiner ist)");
pruefe(teilZusammen("betreiber", undefined, t1) === t1 && teilZusammen("betreiber", t1, undefined) === t1, "fehlt er auf einer Seite, bleibt der andere");
const n1 = { version: 1, level: { a: { rang: "bronze", baelle: 1, zeit: 9 } } }, n2 = { version: 1, level: { a: { rang: "gold", baelle: 1, zeit: 9 } } };
pruefe(teilZusammen("nachgespielt", n1, n2).level.a.rang === "gold", "nachgespielt: das Beste zaehlt (wie die Erfolge)");
const id = "abcdef123456";
const geraet = { profil: { id, name: "Flinker Wolf", zahl: 1, farbe: 0, code: null, geaendert: 1 }, teile: { erfolge: gespielt, betreiber: { ...t1, punkte: 99999, nr: 999 } } };
pruefe(geraetNr(geraet) === 999 && !("betreiber" in ohneBetreiber(geraet).teile), "der Dienst liest nur die nr der Kopie und speichert sie nicht");
const antwort = mitBetreiber(geraet, t2);
pruefe(antwort.teile.betreiber === t2 && antwort.teile.erfolge === gespielt, "die Antwort traegt den frischen Teil");
pruefe(profilZusammen(geraet, antwort).teile.betreiber.nr === 999, "ein gefaelschter Teil bleibt nur auf seinem eigenen Geraet (hoehere nr)");

abschnitt("7. Name in der Bestenliste");
pruefe(anzeigeName({ name: "Flinker Wolf", zahl: 1 }, id, "Sturmwolf") === `Sturmwolf · ${unterscheidung(id)}`, "der Name vom Betreiber, mit derselben Nummer");
pruefe(anzeigeName({ name: "Flinker Wolf", zahl: 1 }, id) === `Flinker Wolf 1 · ${unterscheidung(id)}`, "ohne: wie bisher");

abschnitt("8. Signatur der Namen");
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const s = signiererAus({ ...privateKey.export({ format: "jwk" }), kid: "3" });
const pub = publicKey.export({ format: "jwk" }), schluesselListe = { 3: { x: pub.x, y: pub.y } };
const name = { text: "Sturmwolf", seit: 1767225600000, schluessel: 3 };
const sig = s.signieren(name);
pruefe(/^[A-Za-z0-9_-]{86}$/.test(sig), "64 Byte, base64url");
pruefe(await nameSignaturGilt({ ...name, signatur: sig }, schluesselListe), "Web Crypto prueft die Signatur von Node");
pruefe(!(await nameSignaturGilt({ ...name, text: "Mondwolf", signatur: sig }, schluesselListe)), "ein anderer Name: ungueltig");
pruefe(!(await nameSignaturGilt({ ...name, seit: name.seit + 1, signatur: sig }, schluesselListe)), "eine andere Zeit: ungueltig");
pruefe(!(await nameSignaturGilt({ ...name, signatur: sig }, {})), "unbekannter Schluessel: ungueltig");
pruefe(!(await nameSignaturGilt({ ...name, signatur: null }, schluesselListe)), "ohne Signatur: ungueltig");
let geworfen = false;
try { signiererAus({ kty: "EC", crv: "P-256", kid: "1" }); } catch { geworfen = true; }
pruefe(geworfen, "ein Schluessel ohne privaten Teil wird abgelehnt");

abschnitt("8b. Der oeffentliche Schluessel im Bau (Stufe 3, VITE_BETREIBER_SCHLUESSEL)");
const alsJson = JSON.stringify(schluesselListe);
pruefe(JSON.stringify(schluesselAus(alsJson)) === alsJson, "eine Zeile JSON wie aus einrichten.mjs schluessel: gelesen");
pruefe(await nameSignaturGilt({ ...name, signatur: sig }, schluesselAus(alsJson)), "damit gilt der signierte Name");
pruefe(JSON.stringify(schluesselAus(JSON.stringify({ ...schluesselListe, 4: { x: pub.y, y: pub.x } }))).includes('"4"'), "mehrere Nummern (Wechsel des Schluessels)");
for (const [was, t] of [["leer", ""], ["undefined", undefined], ["kaputt", "{"], ["Liste", "[1]"], ["Nummer 0", JSON.stringify({ 0: schluesselListe[3] })],
  ["x zu kurz", JSON.stringify({ 3: { x: "abc", y: pub.y } })], ["ohne y", JSON.stringify({ 3: { x: pub.x } })],
  ["ein guter und ein kaputter", JSON.stringify({ ...schluesselListe, 5: { x: 1, y: 2 } })]])
    if (Object.keys(schluesselAus(t)).length !== 0) pruefe(false, `${was}: muss leer sein`);
pruefe(true, "leer, kaputt oder nur halb richtig: gar kein Schluessel (dann wie bisher ungeprueft)");
pruefe(nameKennung({ ...name, signatur: sig }) !== nameKennung({ ...name, signatur: null }) && nameKennung({ ...name, signatur: sig }) !== nameKennung({ ...name, text: "X", signatur: sig }),
  "die Kennung fuer das Merken der Pruefung haengt an Text, Zeit, Nummer und Signatur");

abschnitt("Markt-Moderation: Skizze und Name eines Levels (ADR 0101)");
{
  const sk = marktSkizze(beispielBauplan());
  pruefe(sk?.breite === 250 && sk.boden === 13, "Breite und Bodenzeile aus dem Bauplan");
  pruefe(sk.flaechen.filter((f) => f.art === "wasser").length === 2 && !sk.flaechen.some((f) => f.art === "boden" && f.x < 34 && f.x + f.b > 30),
    "zwei Graeben, darueber kein Boden");
  pruefe(sk.flaechen.some((f) => f.art === "gelaende") && sk.flaechen.some((f) => f.art === "steg"), "Huegel und Stege");
  pruefe(sk.punkte.filter((p) => p.art === "ball").length === 8 && sk.zahlen.baelle === 8 && sk.zahlen.gegner === 2 && sk.zahlen.pokale === 1,
    "acht Baelle, zwei Gegner, ein Pokal");
  const huegelBall = sk.punkte.find((p) => p.art === "ball" && p.x === 70);
  pruefe(huegelBall && huegelBall.y < 11, "ein Ball auf dem Huegel liegt auf dem Huegel, nicht im Boden");
  pruefe(sk.punkte.find((p) => p.art === "ziel")?.x === 230 && sk.punkte.some((p) => p.art === "ding"), "Ziel (Stadion) und Dinge");
  pruefe(JSON.stringify(marktSkizze(JSON.stringify(beispielBauplan()))) === JSON.stringify(sk), "auch aus dem Text der Datenbank");
  pruefe([null, "", "{kaputt", 5, [], {}, { level: null }, { level: { LEVEL_BREITE: -3 } }, { level: { LEVEL_BREITE: 1e9 } }].every((x) => marktSkizze(x) === null),
    "Unsinn ergibt keine Skizze (null), statt zu werfen");
  const boese = beispielBauplan();
  boese.level.BAELLE = Array.from({ length: 5000 }, (_, i) => [i % 250]);
  boese.level.KANAL = [["x", 5], [Infinity, 9], [20, 10]];
  boese.level.UNBEKANNT = [[1], [2]];
  const sb = marktSkizze(boese);
  pruefe(sb && sb.punkte.filter((p) => p.art === "ball").length <= 400 && sb.flaechen.every((f) => [f.x, f.y, f.b, f.h].every(Number.isFinite))
    && sb.weitere.UNBEKANNT === 2, "lange Listen gekappt, kaputte Zahlen uebergangen, Unbekanntes nur gezaehlt");
  pruefe(marktTitel(1, 2) === levelName(1, 2) && marktTitel(999, 0) === null && marktTitel("x", 1) === null, "der Levelname aus den Wortlisten; unbekannt: null");
  pruefe(merkmalNamen("0,3").length === 2 && merkmalNamen("").length === 0 && merkmalNamen("99,a").length === 0, "Merkmale als Woerter");
}

console.log(`\nbetreiber-pruefen: ${fehler ? `ROT (${fehler} von ${gut + fehler})` : `GRUEN (${gut} Pruefungen)`}`);
process.exit(fehler ? 1 : 0);
