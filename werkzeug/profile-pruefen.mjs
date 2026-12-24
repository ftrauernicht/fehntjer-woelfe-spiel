#!/usr/bin/env node
/**
 * PROFILE UND NAMEN (ADR 0044, ADR 0047) - Regel und Speicher.
 *
 * Aufruf (fuer Teil 3 muss der Entwicklungsserver laufen):
 *   SPIEL_URL=http://localhost:5211/ node werkzeug/profile-pruefen.mjs [--port 9812] [--ohne-browser]
 *
 *   1. Die Namen (logik/namen.ts): genug, richtig gebeugt, nichts Gestrichenes.
 *   2. Die Profilregel (logik/profile.ts) ohne Browser.
 *   3. Der Speicher im Spiel: Umstellung des alten Fortschritts, nichts
 *      geschrieben ohne Anlass, kaputte Liste, neuere Fassung, Wechsel und
 *      Loeschen eines Profils samt Namensraum.
 *
 * Exit 0 gruen, 1 rot.
 */
import { messChrome } from "./mess-chrome.mjs";
import { GESTRICHEN } from "./namen-uebersicht.mjs";
import { ADJEKTIVE, GESPERRTE_PAARE, GESPERRTE_ZAHLEN, NOMEN, alleNamen, gebeugt, nameAus, nameWuerfeln, zahlWuerfeln } from "../src/logik/namen.ts";
import {
  anlegen, codeStimmt, entfernen, ERSATZNAME, freieFarbe, HOECHSTENS, idAus, leer, lesen, mussWaehlen, neueId,
  schluessel, umstellen, waehlen, wiederfinden,
} from "../src/logik/profile.ts";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { zufallAus } from "../src/logik/zufall.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9812));
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("1. Die Namen");
{
  const namen = alleNamen();
  pruefe(namen.length >= 3000, `${namen.length} Namen ohne Zahl (mindestens 3000)`);
  pruefe(new Set(namen).size === namen.length, "kein Name doppelt");
  const woerter = NOMEN.map((n) => n.wort);
  pruefe(new Set(ADJEKTIVE).size === ADJEKTIVE.length && new Set(woerter).size === woerter.length, "kein Wort doppelt in seiner Liste");
  const wolf = NOMEN.find((n) => n.wort === "Wolf"), moewe = NOMEN.find((n) => n.wort === "Möwe"), reh = NOMEN.find((n) => n.wort === "Reh");
  pruefe(nameAus("flink", wolf) === "Flinker Wolf" && nameAus("flink", moewe) === "Flinke Möwe" && nameAus("flink", reh) === "Flinkes Reh",
    "Beugung: Flinker Wolf, Flinke Möwe, Flinkes Reh");
  pruefe(gebeugt("golden", "m") === "Goldener" && gebeugt("munter", "f") === "Muntere" && gebeugt("clever", "n") === "Cleveres",
    "Beugung auf -en und -er: Goldener, Muntere, Cleveres");
  pruefe(ADJEKTIVE.every((a) => /^[a-zäöüß]+$/.test(a) && !/(e|el)$/.test(a) && a !== "hoch"),
    "kein Adjektiv mit Sonderbeugung (auf -e, -el, hoch), alle klein");
  pruefe(NOMEN.every((n) => /^[A-ZÄÖÜ][a-zäöüß]+$/.test(n.wort) && ["m", "f", "n"].includes(n.g)), "jedes Nomen ein Wort, gross, mit Geschlecht");
  const gestrichenA = GESTRICHEN.adjektive.flatMap(([w]) => w).filter((w) => ADJEKTIVE.includes(w));
  const gestrichenN = GESTRICHEN.nomen.flatMap(([w]) => w).filter((w) => woerter.includes(w));
  pruefe(!gestrichenA.length && !gestrichenN.length, `nichts Gestrichenes ist zurueck${[...gestrichenA, ...gestrichenN].length ? `: ${[...gestrichenA, ...gestrichenN]}` : ""}`);
  pruefe(GESPERRTE_PAARE.every(([a, n]) => ADJEKTIVE.includes(a) && woerter.includes(n)
    && !namen.includes(`${gebeugt(a, NOMEN.find((x) => x.wort === n).g)} ${n}`)), `die ${GESPERRTE_PAARE.length} gesperrten Paare kommen nicht vor`);
  const zeilen = Math.max(...ADJEKTIVE.map((a) => gebeugt(a, "n").length)), nomenLang = Math.max(...woerter.map((w) => w.length));
  pruefe(zeilen <= 14 && nomenLang + 3 <= 16, `auf der Kachel in zwei Zeilen: hoechstens ${zeilen} und ${nomenLang + 3} Zeichen`);
  pruefe(nameWuerfeln(() => 0) === namen[0] && nameWuerfeln(() => 0.9999999) === namen.at(-1), "Wuerfeln erreicht den ersten und den letzten Namen");
  const z = zufallAus(7);
  let zahlenGut = true;
  for (let i = 0; i < 3000; i++) { const n = zahlWuerfeln([1, 2, 3], z); zahlenGut &&= n >= 4 && n <= 99 && !GESPERRTE_ZAHLEN.includes(n); }
  pruefe(zahlenGut, `3000 Zahlen: 1 bis 99, nie ${GESPERRTE_ZAHLEN.join(", ")}, nie eine vergebene`);
}

console.log("2. Die Profilregel");
{
  const z = zufallAus(11);
  pruefe([null, "", "{kaputt", "7", "[]", "null"].every((t) => gleich(lesen(t), leer())), "leere und kaputte Liste: keine Profile, kein Absturz");
  pruefe(lesen('{"version":2,"liste":[]}') === null, "Liste einer neueren Fassung wird nicht angefasst");
  const roh = { version: 1, aktiv: "weg000", neu: 5, liste: [
    { id: "abc123", name: "Flinker Wolf", zahl: 7, farbe: 2, code: ["ball", "wolf", "stern"], hut: "rot" },
    { id: "abc123", name: "Doppelt", zahl: 1, farbe: 0, code: null },
    { id: "XYZ!", name: "Kaputt", zahl: 1, farbe: 0 },
    { id: "def456", name: "<b>frei</b>", zahl: 500, farbe: 99, code: ["ball", "rakete", "stern"] },
  ] };
  const g = lesen(JSON.stringify(roh));
  pruefe(g.liste.length === 2 && g.liste[0].hut === "rot" && g.neu === 5, "kaputte und doppelte Eintraege fallen weg, Unbekanntes bleibt stehen");
  pruefe(g.aktiv === null, "aktiv zeigt auf ein Profil, das es nicht gibt: niemand gewaehlt");
  pruefe(gleich(g.liste[1], { id: "def456", name: ERSATZNAME, zahl: 1, farbe: 0, code: null }),
    `unlesbarer Name, Zahl, Farbe und Code: „${ERSATZNAME} 1“, ohne Code`);

  let s = leer();
  const farben = [];
  for (let i = 0; i < HOECHSTENS; i++) { s = anlegen(s, { id: neueId(s, z), name: "Flinker Wolf", zahl: 7 }, z); farben.push(s.liste.at(-1).farbe); }
  pruefe(s.liste.length === HOECHSTENS && anlegen(s, { id: "neu999", name: "Flinker Wolf", zahl: 7 }, z) === null, `${HOECHSTENS} Profile gehen, ein neuntes nicht`);
  pruefe(new Set(s.liste.map((p) => p.zahl)).size === HOECHSTENS && s.liste[0].zahl === 7, "achtmal derselbe Name: acht verschiedene Zahlen, der erste behaelt seine");
  pruefe(new Set(farben).size === HOECHSTENS, "jedes Profil eine eigene Farbe");
  pruefe(s.aktiv === s.liste.at(-1).id && new Set(s.liste.map((p) => p.id)).size === HOECHSTENS, "das neue ist das aktive, alle IDs verschieden");
  const zwei = s.liste[1].id;
  s = waehlen(s, zwei);
  pruefe(s.aktiv === zwei && waehlen(s, "gibtsnicht").aktiv === zwei, "waehlen: nur ein Profil, das es gibt");
  s = entfernen(s, zwei);
  pruefe(s.aktiv === null && s.liste.length === HOECHSTENS - 1 && freieFarbe(s) === farben[1], "entfernen: weg, niemand gewaehlt, seine Farbe wieder frei");

  const mitCode = { id: "a1b2c3", name: "Flinker Wolf", zahl: 1, farbe: 0, code: ["ball", "wolf", "stern"] };
  pruefe(codeStimmt(mitCode, ["ball", "wolf", "stern"]) && !codeStimmt(mitCode, ["ball", "stern", "wolf"]) && !codeStimmt(mitCode, ["ball", "wolf"]),
    "Bildcode: nur die richtige Folge");
  pruefe(codeStimmt({ ...mitCode, code: null }, []), "ohne Bildcode stimmt alles");
  const eins = anlegen(leer(), { id: "a1b2c3", name: "Flinker Wolf", zahl: 1 }, z);
  pruefe(!mussWaehlen(leer()) && !mussWaehlen(eins) && mussWaehlen(anlegen(leer(), { ...mitCode }, z))
    && mussWaehlen(anlegen(eins, { id: "d4e5f6", name: "Flinke Möwe", zahl: 1 }, z)),
    "Profilwahl beim Start: nicht bei keinem oder einem ohne Code, sonst ja");
  pruefe(eins.liste[0].code === null, "der Bildcode ist zuerst aus");

  pruefe(idAus(schluessel("a1b2c3", "erfolge")) === "a1b2c3" && idAus("fehntjer-woelfe:erfolge") === null && idAus("fehntjer-woelfe:profile") === null,
    "Schluessel und ID gehen hin und zurueck, andere Schluessel gehoeren keinem Profil");
  let wirft = 0;
  for (const [id, teil] of [["A:B", "erfolge"], ["a1b2c3", "x:y"]]) { try { schluessel(id, teil); } catch { wirft++; } }
  pruefe(wirft === 2, "ein Schluessel mit fremden Zeichen wird nicht gebaut");
  const w = wiederfinden(eins, ["a1b2c3", "zzz999", "zzz999", "Nein!"], z);
  pruefe(w.liste.length === 2 && w.liste[1].id === "zzz999" && w.aktiv === eins.aktiv, "verwaiste Daten: ein Profil mehr, die Wahl bleibt");
  pruefe(wiederfinden(eins, ["a1b2c3"], z) === eins, "nichts verwaist: alles bleibt, wie es ist");
  const u = umstellen(leer(), "alt000", z);
  pruefe(u.liste.length === 1 && u.aktiv === "alt000", "Umstellung: ein erstes Profil, und es ist gewaehlt");
}

if (process.argv.includes("--ohne-browser")) {
  console.log(rot ? `ROT: ${rot}` : "GRUEN: Namen und Profilregel stimmen.");
  process.exit(rot ? 1 : 0);
}

console.log("3. Der Speicher im Spiel");
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (ausdruck, frist = 20000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    if (await werten(`(() => { try { const g = messhaken, m = g.scene.getScene("menue"); return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await schlaf(50);
  }
  return false;
};
const neuLaden = async (vorher = "") => {
  await werten(`void (globalThis.alteSeite = true)`);
  if (vorher) await werten(vorher);
  cdp("Page.reload", {});
  return bis(`!globalThis.alteSeite && g.scene.isActive("menue") && m.knoepfe.length > 0`);
};
const alles = () => werten(`Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)]))`);
const liste = async () => JSON.parse((await alles())["fehntjer-woelfe:profile"] ?? "null");
const steht = (wort) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.text === ${JSON.stringify(wort)})`);
/** Die Ablage selbst, aus derselben Quelle wie im Spiel (nur der Entwicklungsserver liefert sie so). */
const ablage = (aufruf) => werten(`import("/spiel/profil-ablage.ts").then((a) => import("/spiel/erfolge-ablage.ts").then((e) => (${aufruf})(a, e)))`);
const ERSTES = (await import("../src/logik/level-liste.ts")).LEVEL_LISTE[0].name;

try {
  // --- Nichts gespeichert: nichts geschrieben.
  await neuLaden(`localStorage.clear()`);
  pruefe(gleich(await alles(), {}), "frisch geoeffnet: nichts im Speicher, auch keine Profilliste");

  // --- Die Umstellung des alten Fortschritts.
  const alt = JSON.stringify(eintragen(keine(), ERSTES, { rang: "gold", baelle: 20, zeit: 50 }));
  await neuLaden(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:erfolge", ${JSON.stringify(alt)}); })()`);
  let l = await liste(), a = await alles();
  pruefe(l?.liste.length === 1 && l.aktiv === l.liste[0].id, `der alte Fortschritt ist das erste Profil: „${l?.liste[0]?.name} ${l?.liste[0]?.zahl}“, gewaehlt`);
  const id1 = l.liste[0].id;
  pruefe(a[`fehntjer-woelfe:profil:${id1}:erfolge`] === alt && !("fehntjer-woelfe:erfolge" in a), "sein Fortschritt liegt in seinem Namensraum, unveraendert; der alte Schluessel ist weg");
  pruefe(await steht("Weiter"), "im Menue steht „Weiter“: nichts verloren");
  await neuLaden();
  pruefe(gleich(await liste(), l), "nach dem Neuladen: dieselbe Liste, keine zweite Umstellung");

  // --- Ein zweites Profil, Wechsel, Loeschen.
  const nach = await ablage(`(a, e) => { const p = a.profilAnlegen(a.namensVorschlag()); return { id: p.id, weiter: Object.keys(e.erfolge().level).length }; }`);
  pruefe(nach.weiter === 0, "ein neues Profil beginnt ohne Fortschritt");
  await ablage(`(a, e) => e.erfolgMerken("${ERSTES}", { rang: "bronze", baelle: 1, zeit: 99 })`);
  a = await alles();
  pruefe(JSON.parse(a[`fehntjer-woelfe:profil:${nach.id}:erfolge`]).level[ERSTES].rang === "bronze"
    && JSON.parse(a[`fehntjer-woelfe:profil:${id1}:erfolge`]).level[ERSTES].rang === "gold", "jedes Profil merkt in seinem eigenen Namensraum");
  const zurueck = await ablage(`(a, e) => { a.profilWaehlen("${id1}"); return e.erfolge().level["${ERSTES}"]?.rang; }`);
  pruefe(zurueck === "gold", "zurueck zum ersten Profil: sein Gold ist da");
  await werten(`localStorage.setItem("fehntjer-woelfe:profil:${nach.id}:punkte", "42")`);
  await ablage(`(a) => a.profilLoeschen("${nach.id}")`);
  a = await alles(); l = await liste();
  pruefe(!Object.keys(a).some((k) => k.includes(nach.id)) && l.liste.length === 1 && l.aktiv === id1,
    "Loeschen raeumt den ganzen Namensraum, auch Teile, die die Ablage nicht kennt");

  // --- Kaputte Liste: Die Daten bleiben und finden ihr Profil wieder.
  await neuLaden(`localStorage.setItem("fehntjer-woelfe:profile", "{kaputt")`);
  l = await liste();
  pruefe(l?.liste.length === 1 && l.liste[0].id === id1 && await steht("Weiter"), "kaputte Liste: das Profil kommt mit neuem Namen wieder, sein Fortschritt ist da");

  // --- Eine neuere Fassung hat die Liste geschrieben.
  const neuer = JSON.stringify({ version: 99, liste: [{ id: id1 }] });
  await neuLaden(`localStorage.setItem("fehntjer-woelfe:profile", ${JSON.stringify(neuer)})`);
  const vorher = await alles();
  const geschrieben = await ablage(`(a, e) => { e.erfolgMerken("${ERSTES}", { rang: "platin", baelle: 9, zeit: 9 });
    return [a.teilSchreiben("punkte", "1"), a.profilAnlegen({ name: "Flinker Wolf", zahl: 1 })]; }`);
  pruefe(gleich(geschrieben, [false, null]) && gleich(await alles(), vorher), "Liste einer neueren Fassung: nichts wird geschrieben, auch kein Fortschritt");
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Namen, Profilregel und Speicher stimmen.");
process.exit(rot ? 1 : 0);
