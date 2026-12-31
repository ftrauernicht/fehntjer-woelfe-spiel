#!/usr/bin/env node
/**
 * PROFILE UND NAMEN (ADR 0044, ADR 0047) - Regel und Speicher.
 *
 * Aufruf (fuer Teil 3 muss der Entwicklungsserver laufen):
 *   SPIEL_URL=http://localhost:5211/ node werkzeug/profile-pruefen.mjs [--port 9812] [--ohne-browser]
 *
 *   1. Die Namen (logik/namen.ts): genug, richtig gebeugt, nichts Gestrichenes.
 *   2. Die Profilregel (logik/profile.ts) ohne Browser.
 *   2b. Zwei Staende desselben Profils zusammenfuehren (logik/abgleich.ts).
 *   3. Der Speicher im Spiel: Umstellung des alten Fortschritts, nichts
 *      geschrieben ohne Anlass, kaputte Liste, neuere Fassung, Wechsel und
 *      Loeschen eines Profils samt Namensraum. Spieler 2 am selben Geraet mit
 *      eigenem Profil (ADR 0083): angelegt ohne Wechsel, Punkte in seinem Namensraum.
 *   4. Die Oberflaeche mit Tasten und Mausklicks: "Wer spielt?", Bildcode
 *      falsch und richtig, Neues Profil, Bildcode einrichten, hinter der
 *      Elternschranke Bildcode aus und Loeschen. --fotos <ordner> legt Bilder ab.
 *   5. "Wer ist Spieler 2?" (ADR 0083): Kacheln ohne Spieler 1, "Ohne Profil", "Neu",
 *      Geheimbilder, vorgewaehlt die letzte Wahl, Pfeile und L, Gamepad 2, Esc.
 *   6. Eingriffe des Betreibers (ADR 0096, Stufe 2): der Teil "betreiber", wie ihn der Abgleich
 *      bringt - Name auf der Kachel, Punkte mit Gutschrift, gesetzter Wert ueber dem Gespielten,
 *      gespeichert bleibt das Gespielte; das Spiel schreibt den Teil nie selbst.
 *
 * Exit 0 gruen, 1 rot.
 */
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { GESTRICHEN } from "./namen-uebersicht.mjs";
import { ADJEKTIVE, GESPERRTE_PAARE, GESPERRTE_ZAHLEN, NOMEN, alleNamen, gebeugt, nameAus, nameWuerfeln, zahlWuerfeln } from "../src/logik/namen.ts";
import {
  anlegen, codeStimmt, entfernen, ERSATZNAME, freieFarbe, HOECHSTENS, idAus, leer, lesen, mitspielerGilt, mitspielerWahl,
  mussWaehlen, neueId, schluessel, umstellen, waehlen, wiederfinden, zeilen,
} from "../src/logik/profile.ts";
import { ABSCHLUSSPUNKTE, rangPunkte } from "../src/logik/fanshop.ts";
import { eintragen, keine, lesen as erfolgeLesen } from "../src/logik/erfolge.ts";
import { erfolgeZusammen, mengeZusammen, profilZusammen, teilZusammen } from "../src/logik/abgleich.ts";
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

  // Spieler 2 am selben Geraet (ADR 0083).
  const mitZweitem = anlegen(eins, { id: "d4e5f6", name: "Flinke Möwe", zahl: 1 }, z);
  pruefe(gleich(mitspielerWahl(mitZweitem, "a1b2c3").map((p) => p.id), ["d4e5f6"]) && mitspielerWahl(eins, "a1b2c3").length === 0,
    "Spieler 2 waehlt aus allen Profilen ausser dem von Spieler 1");
  pruefe(mitspielerGilt(mitZweitem, "a1b2c3", "d4e5f6") === "d4e5f6" && mitspielerGilt(mitZweitem, "d4e5f6", "d4e5f6") === null
    && mitspielerGilt(mitZweitem, "a1b2c3", "zzz999") === null && mitspielerGilt(mitZweitem, "a1b2c3", null) === null,
    "die Wahl gilt nicht mehr, wenn das Profil selbst Spieler 1 ist oder fehlt; null heisst ohne Profil");
}

console.log("2b. Zwei Staende zusammenfuehren (fuer den spaeteren Server-Abgleich)");
{
  const e = (rang, baelle, zeit) => ({ rang, baelle, zeit });
  const a = { version: 1, level: { probe: e("gold", 30, 80), wieke: e("bronze", 5, 99) }, geaendert: 100 };
  const b = { version: 1, level: { probe: e("silber", 40, 70), dorf: e("platin", 49, 109) }, geaendert: 200 };
  const ab = erfolgeZusammen(a, b);
  pruefe(gleich(ab.level.probe, e("gold", 40, 70)) && ab.level.wieke && ab.level.dorf && ab.geaendert === 200,
    "Fortschritt: je Level bester Rang, meiste Baelle, beste Zeit; nichts faellt weg; juengster Zeitpunkt");
  pruefe(gleich(erfolgeZusammen(a, b), erfolgeZusammen(b, a)) && gleich(erfolgeZusammen(ab, ab), ab)
    && gleich(erfolgeZusammen(erfolgeZusammen(a, b), a), ab), "vertauschbar, zweimal dasselbe aendert nichts");
  const m1 = { version: 1, dinge: ["trikot-retro", "ball-gold"], geaendert: 5 }, m2 = { version: 1, dinge: ["ball-gold", "schal"], geaendert: 9 };
  pruefe(gleich(mengeZusammen(m1, m2), { version: 1, dinge: ["ball-gold", "schal", "trikot-retro"], geaendert: 9 })
    && gleich(mengeZusammen(m1, m2), mengeZusammen(m2, m1)), "Besitz: Vereinigung, vertauschbar");
  const p = { id: "abc123", name: "Flinker Wolf", zahl: 7, farbe: 1, code: null, geaendert: 10 };
  const pNeu = { ...p, farbe: 4, code: ["ball", "wolf", "stern"], geaendert: 20 };
  const sa = { profil: p, teile: { erfolge: a, fanshop: m1, fremd: { wert: 1, geaendert: 1 } } };
  const sb = { profil: pNeu, teile: { erfolge: b, fanshop: m2, fremd: { wert: 2, geaendert: 2 }, punkte: { x: 1 } } };
  const z = profilZusammen(sa, sb);
  pruefe(gleich(z, profilZusammen(sb, sa)) && gleich(profilZusammen(z, z), z), "ganzer Profilstand: vertauschbar, wiederholbar");
  pruefe(z.profil.farbe === 4 && gleich(z.teile.erfolge, ab) && z.teile.fanshop.dinge.length === 3 && z.teile.fremd.wert === 2 && z.teile.punkte,
    "Name, Farbe, Code und unbekannte Teile: der juengere Stand; Teile nur auf einer Seite bleiben");
  const neuer = { version: 9, level: {}, ganzNeu: true };
  pruefe(teilZusammen("erfolge", a, neuer) === neuer, "Fortschritt einer neueren Fassung: unangetastet uebernommen");
  let wirft = false;
  try { profilZusammen(sa, { ...sb, profil: { ...pNeu, id: "anders1" } }); } catch { wirft = true; }
  pruefe(wirft, "zwei verschiedene Profile werden nie zusammengefuehrt");
  pruefe(gleich(eintragen(keine(), "probe", e("gold", 1, 2), 1234).geaendert, 1234) && lesen(null).liste.length === 0
    && erfolgeLesen(JSON.stringify(eintragen(keine(), "probe", e("gold", 1, 2), 77))).geaendert === 77,
    "der Fortschritt traegt seinen Zeitpunkt, auch durch Speichern und Lesen");
  pruefe(gleich(zeilen({ name: "Pfeilschnelles Glühwürmchen", zahl: 99 }), ["Pfeilschnelles", "Glühwürmchen 99"]), "auf der Kachel: Adjektiv oben, Nomen und Zahl darunter");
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
const steht = (wort) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.text === ${jsWert(wort)})`);
const seite = () => werten(`messhaken.scene.getScene("menue").seite`);
const namen = () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
const onlineHinweis = () => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "online-hinweis")`);
const gewaehlt = () => werten(`(() => { const m = messhaken.scene.getScene("menue"); return m.knoepfe[m.wahl]?.name; })()`);
const TASTEN = { Enter: 13, Escape: 27, ArrowLeft: 37, ArrowRight: 39, KeyL: 76 };
const druck = async (code) => {
  const ziffer = /^Digit(\d)$/.exec(code)?.[1];
  const t = { code, key: ziffer ?? code, windowsVirtualKeyCode: ziffer ? 48 + Number(ziffer) : TASTEN[code] };
  cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t }); await schlaf(70);
  cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t }); await schlaf(60);
};
/** Ein Klick an eine Stelle im Spielbild (1280 × 720), umgerechnet auf die Seite - wie ein Finger. */
const klick = async (x, y) => {
  const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(), c = messhaken.scene.getScene("menue").cameras.main;
    return { x: r.left + (${x} - c.scrollX) * r.width / messhaken.scale.width, y: r.top + ${y} * r.height / messhaken.scale.height }; })()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(70);
  }
  await schlaf(120);
};
const klickAuf = async (name) => {
  const k = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === ${jsWert(name)}); return k && { x: k.x, y: k.y }; })()`);
  if (!k) { pruefe(false, `Knopf „${name}“ ist nicht da`); return; }
  await klick(k.x, k.y);
};
const FOTOS = arg("--fotos", null);
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(300);
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  (await import("node:fs")).writeFileSync(`${FOTOS}/${name}.png`, Buffer.from(b, "base64"));
};
/**
 * Die Ablage selbst - genau das Modul, das das Spiel geladen hat. Nur der Entwicklungsserver
 * liefert es so, und nach einer Aenderung haengt er "?t=..." an: Ohne diese Adresse kaeme ein
 * zweites Modul mit eigenem Zustand.
 */
const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;
const ablage = (aufruf) => werten(`${MODUL("profil-ablage")}.then((a) => ${MODUL("erfolge-ablage")}.then((e) => (${aufruf})(a, e)))`);
const ERSTES = (await import("../src/logik/level-liste.ts")).LEVEL_LISTE[0].name;

try {
  // --- Nichts gespeichert: nichts geschrieben.
  await neuLaden(`localStorage.clear()`);
  pruefe(gleich(await alles(), {}), "frisch geoeffnet: nichts im Speicher, auch keine Profilliste");

  // --- Die Umstellung des alten Fortschritts.
  const alt = JSON.stringify(eintragen(keine(), ERSTES, { rang: "gold", baelle: 20, zeit: 50 }));
  await neuLaden(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:erfolge", ${jsWert(alt)}); })()`);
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
  await ablage(`(a, e) => e.erfolgMerken(${jsWert(ERSTES)}, { rang: "bronze", baelle: 1, zeit: 99 })`);
  a = await alles();
  pruefe(JSON.parse(a[`fehntjer-woelfe:profil:${nach.id}:erfolge`]).level[ERSTES].rang === "bronze"
    && JSON.parse(a[`fehntjer-woelfe:profil:${id1}:erfolge`]).level[ERSTES].rang === "gold", "jedes Profil merkt in seinem eigenen Namensraum");
  const zurueck = await ablage(`(a, e) => { a.profilWaehlen(${jsWert(id1)}); return e.erfolge().level[${jsWert(ERSTES)}]?.rang; }`);
  pruefe(zurueck === "gold", "zurueck zum ersten Profil: sein Gold ist da");
  await werten(`localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${nach.id}:punkte`)}, "42")`);
  await ablage(`(a) => a.profilLoeschen(${jsWert(nach.id)})`);
  a = await alles(); l = await liste();
  pruefe(!Object.keys(a).some((k) => k.includes(nach.id)) && l.liste.length === 1 && l.aktiv === id1,
    "Loeschen raeumt den ganzen Namensraum, auch Teile, die die Ablage nicht kennt");

  // --- Spieler 2 am selben Geraet (ADR 0083): ein eigenes Profil, ohne dass Spieler 1 wechselt.
  const zwei = await ablage(`(a) => { const p = a.profilAnlegen(a.namensVorschlag(), true);
    return { id: p.id, aktiv: a.aktiv().id, mit: a.mitspieler()?.id ?? null }; }`);
  l = await liste();
  pruefe(zwei.aktiv === id1 && zwei.mit === zwei.id && l.aktiv === id1 && l.liste.length === 2,
    "Spieler 2 legt sich ein Profil an: Spieler 1 bleibt aktiv, das neue spielt als Spieler 2");
  const platin = `{ rang: "platin", baelle: 9, zeit: 80 }`;
  const konten = await werten(`Promise.all([${MODUL("fanshop-ablage")}, ${MODUL("erfolge-ablage")}]).then(([f, e]) => {
    const vorher = [f.punkte(), f.punkteVon(${jsWert(zwei.id)})];
    e.zusammenMerkenFuer(${jsWert(zwei.id)}, ${jsWert(ERSTES)}, ${platin}); f.abschlussMerkenFuer(${jsWert(zwei.id)}, ${jsWert(ERSTES)});
    return { vorher, nachher: [f.punkte(), f.punkteVon(${jsWert(zwei.id)})], allein1: e.erfolge().level[${jsWert(ERSTES)}]?.rang,
      zusammen1: e.zusammen().level[${jsWert(ERSTES)}]?.rang ?? null }; })`);
  a = await alles();
  pruefe(konten.nachher[1] - konten.vorher[1] === rangPunkte("platin") + ABSCHLUSSPUNKTE && konten.nachher[0] === konten.vorher[0]
    && JSON.parse(a[`fehntjer-woelfe:profil:${zwei.id}:zusammen`]).level[ERSTES].rang === "platin" && konten.zusammen1 === null,
    `Punkte fuer Spieler 2 landen in seinem Namensraum (+${konten.nachher[1] - konten.vorher[1]}), Spieler 1 bleibt unberuehrt`);
  const danach = await ablage(`(a) => { a.mitspielerSetzen(${jsWert(id1)}); const selbst = a.mitspieler()?.id ?? null;
    a.mitspielerSetzen(${jsWert(zwei.id)}); a.profilWaehlen(${jsWert(zwei.id)}); const getauscht = a.mitspieler()?.id ?? null;
    a.profilWaehlen(${jsWert(id1)}); return { selbst, getauscht, spaeter: a.mitspieler()?.id ?? null }; }`);
  pruefe(gleich(danach, { selbst: null, getauscht: null, spaeter: null }),
    "Spieler 1 kann nicht zugleich Spieler 2 sein; wird das Profil von Spieler 2 selbst Spieler 1, ist die Wahl weg");
  await ablage(`(a) => a.profilLoeschen(${jsWert(zwei.id)})`);

  // --- Kaputte Liste: Die Daten bleiben und finden ihr Profil wieder.
  await neuLaden(`localStorage.setItem("fehntjer-woelfe:profile", "{kaputt")`);
  l = await liste();
  pruefe(l?.liste.length === 1 && l.liste[0].id === id1 && await steht("Weiter"), "kaputte Liste: das Profil kommt mit neuem Namen wieder, sein Fortschritt ist da");

  // --- Eine neuere Fassung hat die Liste geschrieben.
  const neuer = JSON.stringify({ version: 99, liste: [{ id: id1 }] });
  await neuLaden(`localStorage.setItem("fehntjer-woelfe:profile", ${jsWert(neuer)})`);
  const vorher = await alles();
  const geschrieben = await ablage(`(a, e) => { e.erfolgMerken(${jsWert(ERSTES)}, { rang: "platin", baelle: 9, zeit: 9 });
    return [a.teilSchreiben("punkte", "1"), a.profilAnlegen({ name: "Flinker Wolf", zahl: 1 })]; }`);
  pruefe(gleich(geschrieben, [false, null]) && gleich(await alles(), vorher), "Liste einer neueren Fassung: nichts wird geschrieben, auch kein Fortschritt");

  // --- 4. Die Oberflaeche: Wer spielt?, Bildcode, Neues Profil, Verwalten hinter der Schranke.
  console.log("4. Die Profilwahl");
  const P1 = { id: "erst111", name: "Flinker Wolf", zahl: 7, farbe: 1, code: null };
  const P2 = { id: "zweit22", name: "Flinke Möwe", zahl: 12, farbe: 3, code: ["ball", "wolf", "stern"] };
  const gold = JSON.stringify(eintragen(keine(), ERSTES, { rang: "gold", baelle: 20, zeit: 50 }));
  await neuLaden(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:profile", ${jsWert(JSON.stringify({ version: 1, aktiv: P2.id, liste: [P1, P2] }))});
    localStorage.setItem(${jsWert(`fehntjer-woelfe:profil:${P2.id}:erfolge`)}, ${jsWert(gold)}); })()`).catch(() => {});
  await bis(`g.scene.isActive("menue") && m.seite === "profile"`);
  pruefe((await seite()) === "profile" && !(await namen()).includes("zurueck"), "zwei Profile, eines mit Bildcode: Es beginnt mit „Wer spielt?“, ohne Zurück");
  // "schonda" (Ich spiele schon, ADR 0052) gibt es nur, wenn der Bau einen Abgleich-Dienst kennt.
  pruefe(gleich((await namen()).filter((n) => n !== "schonda"), [`profil-${P1.id}`, `profil-${P2.id}`, "profil-neu"]) && (await gewaehlt()) === `profil-${P2.id}`,
    "je Profil eine Kachel und „Neu“; gewaehlt ist, wer zuletzt gespielt hat");
  {
    const dienstDa = () => werten(`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/abgleich-ablage.ts")) ?? "/spiel/abgleich-ablage.ts").then((ab) => ab.dienstDa())`);
    const da = await dienstDa();
    pruefe((await namen()).includes("schonda") === da,
      da ? "der Bau kennt einen Abgleich-Dienst: „Ich hab schon einen Wolf“ ist da" : "Bau ohne Abgleich-Dienst (Phase 1): kein „Ich hab schon einen Wolf“");
    // Ein Hinweis auf Online, von sich aus nur einmal je Sitzung (ADR 0066).
    pruefe((await onlineHinweis()) === da, da ? "Online aus: unten der Hinweis, dass es mit Online auch auf einem anderen Geraet geht"
      : "ohne Weiterspielen im Bau: kein Hinweis auf Online");
  }
  await druck("Escape");
  pruefe((await seite()) === "profile", "Esc fuehrt nicht am Bildcode vorbei");
  await foto("profile-wer");
  await druck("Enter");
  pruefe((await seite()) === "code" && await steht("Deine Geheimbilder"), "ein Profil mit Bildcode fragt nach seinen Geheimbildern");
  await druck("Digit3"); await druck("Digit2"); await druck("Digit1"); await schlaf(500);
  pruefe((await seite()) === "code" && await steht("Das waren nicht deine Bilder."), "falsche Bilder: bleibt, mit Hinweis");
  pruefe(await steht("Vergessen? Ein Erwachsener kann sie unter „Für Erwachsene“ ausschalten.") && (await namen()).includes("erwachsene"),
    "dazu der Satz, dass ein Erwachsener sie ausschalten kann, und der Knopf „Für Erwachsene“ gleich daneben");
  await foto("profile-code-falsch");
  await klickAuf("erwachsene");
  pruefe((await seite()) === "schranke", "„Für Erwachsene“ fuehrt zur Elternschranke");
  { const f = await werten(`messhaken.scene.getScene("menue").aufgabe`);
    for (const z of String(f.zahl === 9999 ? 1000 : f.zahl + 1)) await druck(`Digit${z}`); }
  await druck("Enter");
  pruefe((await seite()) === "code" && await steht("Das war leider nicht richtig.") && !(await steht("Das waren nicht deine Bilder.")),
    "falsch getippt: zurueck zu den Geheimbildern, die Meldung sagt, dass die Zahl falsch war");
  await klickAuf("erwachsene");
  { const f = await werten(`messhaken.scene.getScene("menue").aufgabe`);
    for (const z of String(f.zahl)) await druck(`Digit${z}`); }
  await druck("Enter");
  pruefe((await seite()) === "elternprofil" && await steht("Geheimbilder aus") && (await liste()).liste.find((p) => p.id === P2.id).code !== null,
    "richtig: gleich das Profil hinter der Schranke, mit „Geheimbilder aus“ - ausgeschaltet ist noch nichts");
  await druck("Escape"); await druck("Escape"); await druck("Escape"); await druck("Escape");
  await bis(`m.seite === "profile"`);
  await druck("Enter"); await bis(`m.seite === "code"`);
  await druck("Digit1"); await druck("Digit2"); await druck("Digit3");
  pruefe(await bis(`m.seite === "start"`) && await steht("Weiter") && await steht("Flinke"), "richtiger Code: Menue mit „Weiter“ fuer dieses Profil");

  // Wechsel mit der Maus auf das Profil ohne Code.
  await klickAuf("profil");
  pruefe((await seite()) === "profile" && (await namen()).includes("zurueck"), "das Schild oben links fuehrt zu „Wer spielt?“, jetzt mit Zurück");
  pruefe(!(await onlineHinweis()), "der Hinweis auf Online kommt in dieser Sitzung nicht noch einmal");
  await klickAuf(`profil-${P1.id}`);
  pruefe((await seite()) === "start" && await steht("Los!") && (await liste()).aktiv === P1.id, "Mausklick auf das Profil ohne Code: sofort dran, ohne Fortschritt „Los!“");

  // Neues Profil von der Profilwahl aus.
  await klickAuf("profil"); await klickAuf("profil-neu");
  pruefe((await seite()) === "profilneu" && (await gewaehlt()) === "fertig", "„Neu“ fuehrt zur Namenswahl");
  const farbe = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === "farbe-6"); return { x: k.x, y: k.y }; })()`);
  await klick(farbe.x, farbe.y);
  const entwurf = await werten(`messhaken.scene.getScene("menue").entwurf`);
  await klickAuf("fertig");
  // Es gibt schon andere Profile: kurz die Geheimbilder anbieten, "Später" fuehrt weiter.
  pruefe((await seite()) === "geheimfrage" && (await gewaehlt()) === "aussuchen" && gleich(await namen(), ["spaeter", "aussuchen"]),
    "neues Profil neben anderen: „Geheimbilder?“ mit „Später“ und „Aussuchen“");
  await foto("profile-geheimfrage");
  await klickAuf("spaeter");
  const l3 = await liste();
  pruefe((await seite()) === "start" && l3.liste.length === 3 && l3.liste[2].name === entwurf.name && l3.liste[2].farbe === 6 && l3.aktiv === l3.liste[2].id,
    `angelegt: „${entwurf.name} ${entwurf.zahl}“ in der gewaehlten Farbe, und es spielt`);

  // Bildcode einschalten: zweimal tippen, beim zweiten Mal falsch, dann richtig.
  await klickAuf("einstellungen");
  pruefe((await namen()).includes("code-aus") && (await gewaehlt()) !== "code-an", "Einstellungen: Bildcode fuer dieses Profil, zuerst aus");
  await klickAuf("code-an");
  pruefe((await seite()) === "codeneu" && await steht("Such dir Geheimbilder aus")
    && await steht("Merk dir drei Bilder. Dann spielt keiner aus Versehen mit deinem Wolf."), "„An“ fuehrt zu „Such dir Geheimbilder aus“");
  await foto("profile-codeneu");
  for (const d of ["7", "8", "9"]) await druck(`Digit${d}`);
  await bis(`m.seite === "codeneu" && m.codeEingabe.length === 0`); await schlaf(300);
  pruefe(await steht("Noch einmal tippen"), "zur Probe: „Noch einmal tippen“");
  for (const d of ["7", "8", "1"]) await druck(`Digit${d}`);
  await schlaf(500);
  pruefe(await steht("Das waren andere Bilder. Noch mal von vorn.") && (await liste()).liste[2].code === null, "zweites Mal anders: nichts gemerkt, von vorn");
  for (const d of ["7", "8", "9", "7", "8", "9"]) { await druck(`Digit${d}`); if (d === "9") await schlaf(450); }
  await bis(`m.seite === "einstellungen"`);
  pruefe(gleich((await liste()).liste[2].code, ["sonne", "schuh", "boot"]), "zweimal gleich: Bildcode Sonne, Schuh, Boot gemerkt");

  // Hat das Profil Bilder, fragen "An" (aendern) und "Aus" erst nach den alten - sonst stellt ein Geschwister sie um.
  await klickAuf("code-an");
  pruefe((await seite()) === "codealt" && await steht("Erst die alten Bilder"), "Geheimbilder aendern: erst die alten Bilder");
  for (const d of ["1", "2", "3"]) await druck(`Digit${d}`);
  await schlaf(500);
  pruefe((await seite()) === "codealt" && await steht("Das waren nicht deine Bilder.") && (await namen()).includes("erwachsene")
    && gleich((await liste()).liste[2].code, ["sonne", "schuh", "boot"]), "falsche alte Bilder: nichts geaendert, Hinweis und „Für Erwachsene“");
  await foto("profile-codealt-falsch");
  for (const d of ["7", "8", "9"]) await druck(`Digit${d}`);
  pruefe(await bis(`m.seite === "codeneu"`) && await steht("Such dir Geheimbilder aus"), "die richtigen alten Bilder: neue aussuchen");
  await druck("Escape");
  pruefe(await bis(`m.seite === "einstellungen"`) && gleich((await liste()).liste[2].code, ["sonne", "schuh", "boot"]), "Esc: zurueck, die alten Bilder gelten weiter");
  await klickAuf("code-aus");
  pruefe((await seite()) === "codealt", "Geheimbilder ausschalten: auch erst die alten Bilder");
  for (const d of ["4", "5", "6"]) await druck(`Digit${d}`);
  await schlaf(500);
  await klickAuf("erwachsene");
  pruefe((await seite()) === "schranke", "oder ein Erwachsener: „Für Erwachsene“ fuehrt zur Elternschranke");
  { const f = await werten(`messhaken.scene.getScene("menue").aufgabe`);
    for (const z of String(f.zahl)) await druck(`Digit${z}`); }
  await druck("Enter");
  pruefe(await bis(`m.seite === "einstellungen"`) && (await liste()).liste[2].code === null && (await gewaehlt()) === "code-aus",
    "nach der Schranke: Geheimbilder aus, zurueck in den Einstellungen");
  await klickAuf("code-an");
  pruefe((await seite()) === "codeneu", "ohne Bilder geht „An“ gleich zum Aussuchen");
  await druck("Escape"); await bis(`m.seite === "einstellungen"`);

  // Nach dem Neuladen waehlt man wieder; hinter der Schranke Bildcode aus und Loeschen.
  await neuLaden().catch(() => {}); await bis(`g.scene.isActive("menue") && m.seite === "profile"`);
  pruefe((await seite()) === "profile", "nach dem Neuladen: wieder „Wer spielt?“");
  await klickAuf(`profil-${P1.id}`);
  await klickAuf("einstellungen"); await klickAuf("erwachsene");
  const f = await werten(`messhaken.scene.getScene("menue").aufgabe`);
  for (const z of String(f.zahl)) await druck(`Digit${z}`);
  await druck("Enter");
  await klickAuf("profile");
  pruefe((await seite()) === "verwalten" && (await namen()).filter((n) => n.startsWith("profil-")).length === 3, "hinter der Schranke: „Profile“ mit allen drei");
  await klickAuf(`profil-${P2.id}`);
  await foto("profile-eltern");
  pruefe(await steht("mit Geheimbildern") && await steht("Geheimbilder aus"), "hinter der Schranke: „mit Geheimbildern“ und der Knopf „Geheimbilder aus“");
  pruefe(gleich(await werten(`messhaken.scene.getScene("menue").ebene.list.map((o) => o.text ?? "").filter((t) => /Dienst|bgleich/.test(t))`), []),
    "beim Profil hinter der Schranke kein „Dienst“ und kein „abgeglichen“ (ADR 0066)");
  await klickAuf("code-weg");
  pruefe((await liste()).liste.find((p) => p.id === P2.id).code === null, "Bildcode vergessen? Erwachsene schalten ihn aus, das Profil bleibt");
  await klickAuf("loeschen");
  pruefe((await seite()) === "loeschen" && (await gewaehlt()) === "nein", "„Löschen“ fragt nach, „Nein“ ist vorgewaehlt");
  await druck("Enter");
  pruefe((await seite()) === "elternprofil" && (await liste()).liste.length === 3, "Nein: nichts geloescht");
  await klickAuf("loeschen"); await klickAuf("ja");
  const nachher = await alles();
  pruefe((await seite()) === "verwalten" && (await liste()).liste.length === 2 && !Object.keys(nachher).some((k) => k.includes(P2.id)),
    "Ja: Profil weg, samt Fortschritt");

  // --- 5. Wer ist Spieler 2? (ADR 0083)
  console.log("5. Wer ist Spieler 2?");
  {
    const A = { id: "aaaa11", name: "Flinker Wolf", zahl: 7, farbe: 0, code: null };
    const B = { id: "bbbb22", name: "Flinke Möwe", zahl: 12, farbe: 3, code: ["ball", "wolf", "stern"] };
    const C = { id: "cccc33", name: "Muntere Ente", zahl: 4, farbe: 2, code: null };
    await neuLaden(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:profile",
      ${jsWert(JSON.stringify({ version: 1, aktiv: A.id, liste: [A, B, C] }))}); })()`).catch(() => {});
    await bis(`g.scene.isActive("menue") && m.seite === "profile"`);
    await klickAuf(`profil-${A.id}`);
    const mit = () => ablage(`(a) => ({ aktiv: a.aktiv().id, mit: a.mitspieler()?.id ?? null, zahl: a.profile().liste.length })`);
    // Mit Treff liegt dazwischen die Seite "Zu zweit" (ADR 0076); Esc fuehrt von "Wer ist Spieler 2?" dorthin zurueck.
    const zuZweit = async () => {
      if (await seite() !== "zuzweit") { await bis(`m.seite === "start"`); await klickAuf("zuzweit"); }
      if (await seite() === "zuzweit") await klickAuf("zuzweit-hier");
      return bis(`m.seite === "spieler2"`);
    };
    const zurueckInsMenue = async () => {
      await werten(`void messhaken.scene.getScene("auswahl").scene.start("menue")`);
      return bis(`g.scene.isActive("menue") && m.seite === "start"`);
    };
    const inAuswahl = () => bis(`g.scene.isActive("auswahl") && g.scene.getScene("auswahl").spieler === 2`);
    pruefe(await zuZweit(), "„Zu zweit“ am Geraet fragt „Wer ist Spieler 2?“");
    pruefe(gleich(await namen(), [`profil-${B.id}`, `profil-${C.id}`, "ohne", "profil-neu", "zurueck"]) && (await gewaehlt()) === "ohne"
      && await steht(`Spieler 1: ${A.name} ${A.zahl}`),
      "Kacheln fuer die anderen Profile (nicht Spieler 1), „Ohne Profil“ und „Neu“; vorgewaehlt „Ohne Profil“; oben steht Spieler 1");
    await foto("spieler2-wahl");
    await druck("Escape");
    pruefe(["zuzweit", "start"].includes(await seite()), "Esc fuehrt zurueck");
    await zuZweit();
    await druck("ArrowLeft"); await druck("ArrowLeft");
    pruefe((await gewaehlt()) === `profil-${B.id}`, "Pfeil links, links: das Profil mit Geheimbildern");
    await druck("Enter");
    pruefe((await seite()) === "code" && await steht("Deine Geheimbilder"), "ein Profil mit Geheimbildern fragt auch Spieler 2 danach");
    for (const d of ["3", "2", "1"]) await druck(`Digit${d}`);
    await schlaf(500);
    pruefe((await seite()) === "code" && await steht("Das waren nicht deine Bilder.") && (await mit()).mit === null,
      "falsche Bilder: bleibt, niemand ist Spieler 2");
    await druck("Escape");
    pruefe((await seite()) === "spieler2" && (await gewaehlt()) === `profil-${B.id}`, "Esc: zurueck zu „Wer ist Spieler 2?“, auf demselben Profil");
    await druck("Enter");
    for (const d of ["1", "2", "3"]) await druck(`Digit${d}`);
    pruefe(await inAuswahl(), "die richtigen Bilder: weiter in die Levelauswahl zu zweit");
    pruefe(gleich(await mit(), { aktiv: A.id, mit: B.id, zahl: 3 }), "Spieler 1 bleibt, Spieler 2 ist das gewaehlte Profil");

    await zurueckInsMenue(); await zuZweit();
    pruefe((await gewaehlt()) === `profil-${B.id}`, "beim naechsten Mal ist die letzte Wahl vorgewaehlt");
    await druck("ArrowRight"); await druck("KeyL");
    pruefe(await inAuswahl() && (await mit()).mit === C.id, "Pfeil rechts und L (die Schusstaste von Spieler 2) waehlen das Profil ohne Geheimbilder");

    // Gamepad 2: ein nachgebautes Pad an zweiter Stelle, wie es der Browser liefert.
    await zurueckInsMenue(); await zuZweit();
    await werten(`(() => { const knoepfe = Array.from({ length: 17 }, () => ({ pressed: false }));
      globalThis.pad2 = { connected: true, mapping: "standard", buttons: knoepfe, axes: [0, 0] };
      globalThis.echteGamepads = navigator.getGamepads.bind(navigator);
      navigator.getGamepads = () => [null, globalThis.pad2]; })()`);
    const padDruck = async (i) => {
      await werten(`void (pad2.buttons[${i}].pressed = true)`); await schlaf(150);
      await werten(`void (pad2.buttons[${i}].pressed = false)`); await schlaf(150);
    };
    await schlaf(150);
    await padDruck(15);
    pruefe((await gewaehlt()) === "ohne", "Gamepad 2: Steuerkreuz rechts waehlt „Ohne Profil“");
    await padDruck(0);
    pruefe(await inAuswahl() && (await mit()).mit === null, "A: Spieler 2 spielt ohne Profil");
    await werten(`void (navigator.getGamepads = globalThis.echteGamepads)`);

    // Neu: der vorhandene Weg "Dein Name im Spiel", Spieler 1 bleibt.
    await zurueckInsMenue(); await zuZweit();
    await klickAuf("profil-neu");
    pruefe((await seite()) === "profilneu" && !(await namen()).includes("schonda"), "„Neu“ fuehrt zu „Dein Name im Spiel“, ohne „Ich hab schon einen Wolf“");
    await foto("spieler2-neu");
    await druck("Escape");
    pruefe((await seite()) === "spieler2" && (await gewaehlt()) === "profil-neu", "Esc: zurueck zu „Wer ist Spieler 2?“");
    await klickAuf("profil-neu"); await klickAuf("fertig");
    const neu = await mit();
    pruefe(await inAuswahl() && neu.zahl === 4 && neu.aktiv === A.id && neu.mit !== null && ![A.id, B.id, C.id].includes(neu.mit),
      "„Das bin ich!“: ein viertes Profil, es spielt als Spieler 2, Spieler 1 bleibt");
  }

  // --- 6. Eingriffe des Betreibers (ADR 0096)
  console.log("6. Eingriffe des Betreibers");
  {
    const { betreiberBauen } = await import("../src/logik/betreiber.ts");
    const { kontostand, leer: fanshopLeer } = await import("../src/logik/fanshop.ts");
    const { LEVEL_LISTE, KOOP_LEVEL } = await import("../src/logik/level-liste.ts");
    const D = { id: "dddd44", name: "Flinker Wolf", zahl: 9, farbe: 0, code: null };
    const E = { id: "eeee55", name: "Flinke Möwe", zahl: 3, farbe: 3, code: ["ball", "wolf", "stern"] };
    const teil = JSON.stringify(betreiberBauen([
      { nr: 1, art: "punkte", inhalt: { wert: 500 } },
      { nr: 2, art: "name", inhalt: { text: "Sturm Wolf", seit: 1, schluessel: 0 }, signatur: null },
      { nr: 3, art: "level", inhalt: { teil: "erfolge", level: ERSTES, wert: { rang: "bronze", baelle: 1, zeit: 99 } } },
    ], 3, Date.now()));
    const gespielt = JSON.stringify(eintragen(keine(), ERSTES, { rang: "gold", baelle: 20, zeit: 50 }));
    const K = (id, t) => `fehntjer-woelfe:profil:${id}:${t}`;
    await neuLaden(`(() => { localStorage.clear(); localStorage.setItem("fehntjer-woelfe:profile", ${jsWert(JSON.stringify({ version: 1, aktiv: E.id, liste: [D, E] }))});
      localStorage.setItem(${jsWert(K(D.id, "erfolge"))}, ${jsWert(gespielt)}); localStorage.setItem(${jsWert(K(D.id, "betreiber"))}, ${jsWert(teil)}); })()`).catch(() => {});
    await bis(`g.scene.isActive("menue") && m.seite === "profile"`);
    pruefe(await steht("Sturm") && await steht("Wolf") && !(await steht("Flinker")), "die Kachel zeigt den Namen vom Betreiber (in zwei Zeilen), nicht den gewuerfelten");
    await foto("betreiber-kachel");
    const sicht = await werten(`${MODUL("erfolge-ablage")}.then((e) => ${MODUL("fanshop-ablage")}.then((f) => ({ erfolge: e.erfolgeVon(${jsWert(D.id)}), punkte: f.punkteVon(${jsWert(D.id)}) })))`);
    pruefe(sicht.erfolge.level[ERSTES]?.rang === "bronze", "der gesetzte Wert (Bronze) gilt ueber dem gespielten Gold");
    const erwartet = kontostand(fanshopLeer(), sicht.erfolge, LEVEL_LISTE.map((l) => l.name), keine(), KOOP_LEVEL.map((l) => l.name), 500);
    pruefe(sicht.punkte === erwartet && erwartet >= 500, `die Punkte rechnen mit der Gutschrift (+500) und dem gesetzten Wert: ${sicht.punkte}`);
    const danach = await alles();
    pruefe(danach[K(D.id, "erfolge")] === gespielt && danach[K(D.id, "betreiber")] === teil, "gespeichert bleibt das Gespielte; den Teil schreibt das Spiel nicht");
    await neuLaden(`localStorage.setItem(${jsWert(K(D.id, "betreiber"))}, ${jsWert(JSON.stringify({ ...JSON.parse(teil), version: 99 }))})`).catch(() => {});
    await bis(`g.scene.isActive("menue") && m.seite === "profile"`);
    pruefe(await steht("Flinker") && await steht(`Wolf ${D.zahl}`) && !(await steht("Sturm")), "ein Teil einer neueren Fassung gilt nicht: der gewuerfelte Name steht wieder da");
  }
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Namen, Profilregel und Speicher stimmen.");
process.exit(rot ? 1 : 0);
