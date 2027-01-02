#!/usr/bin/env node
/**
 * HAUPTMENUE, EINSTELLUNGEN UND ELTERNSCHRANKE (ADR 0045) - Regel und Bedienung.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5203/ node werkzeug/menue-pruefen.mjs [--port 9710] [--fotos <ordner>]
 *
 *   1. Die Regel (logik/menue.ts, logik/einstellungen.ts) ohne Browser.
 *   2. Das Spiel mit echten Tastendruecken und Mausklicks: Weiter/Los!
 *      mit der Namenswahl beim ersten Mal, Level, Hilfe mit ihren Reitern,
 *      Einstellungen mit dem Landschafts-Schalter (Taste H gibt es nicht
 *      mehr), Ueber mit Stand, Impressum, Datenschutz und Spenden (nur, wo der
 *      Bau sie hat, ADR 0070) und „Für Erwachsene" unter dem Zahnrad,
 *      je mit der Elternschranke falsch und richtig, Esc zurueck. Im ersten Level
 *      der Auftrag (geht beim ersten Schritt) und der Dreh-Hinweis auf einem
 *      emulierten Handy (ADR 0068). Kennt der Bau etwas, das online geht, auch
 *      der eine Schalter „Online" (ADR 0066): Wahl auf dem, was gilt, Text ohne
 *      Adressen und Fachwoerter, An und Aus. Profile im Einzelnen prueft werkzeug/profile-pruefen.mjs.
 *      Der Tipp „anderer Browser" (ADR 0084) auf einem Tablet mit WebView-Kennung: einmal, nicht wieder,
 *      dauerhaft unter „Für Erwachsene"; mit Chrome und Meldung des Browsers das App-Angebot statt des Tipps.
 *      Auf Android unter „Für Erwachsene" der Knopf „Family Link" (ADR 0105): drei Schritte, Tastatur,
 *      Esc und „Zurück" zur Frage, ohne Ueberlauf auf 1280 x 800, 844 x 390 und 390 x 844.
 *   3. Die Pause im Level (ADR 0069): Esc haelt an, drei Knoepfe mit Tasten und
 *      Maus, die Uhr steht, zu zweit stehen beide - und ein Lauf mit Pause ist
 *      Bild fuer Bild derselbe wie einer ohne.
 *
 * Mit --fotos legt es von jeder Seite ein Bild in voller Groesse ab.
 * Exit 0 gruen, 1 rot.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { aufgabeText, aufgabeZiehen, naechster, richtig, tippen, weiterKachel, zahlwort } from "../src/logik/menue.ts";
import { aendern, lesen, VOR } from "../src/logik/einstellungen.ts";
import { LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { QUELLCODE, spendenDa, spendenWege } from "../src/logik/spenden.ts";
import { KEINE_PIN, PIN_VERGESSEN_MS, pinAufraeumen, pinGueltig, pinLesen, pinPruefen, pinSchreiben, pinSetzen, pinVergessen, wartezeit }
  from "../src/logik/eltern-pin.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9710)), FOTOS = arg("--fotos", null);
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("1. Die Regel");
{
  const R = ["a", "b", "c"], eins = eintragen(keine(), "a", { rang: "bronze", baelle: 5, zeit: 40 });
  pruefe(gleich(weiterKachel(keine(), R), { wort: "Los!", level: "a" }), "ohne Fortschritt heisst die Kachel „Los!“ und startet das erste Level");
  pruefe(gleich(weiterKachel(eins, R), { wort: "Weiter", level: "b" }), "mit Fortschritt „Weiter“ ins naechste offene Level");
  pruefe(weiterKachel(eintragen(keine(), "fremd", { rang: "gold", baelle: 1, zeit: 1 }), R).wort === "Los!", "ein Level, das dieses Spiel nicht kennt, ist kein Fortschritt");

  // Die Elternschranke (ADR 0074): eine vierstellige Zahl als Wort, in Ziffern zu tippen.
  pruefe(["eins", "zwölf", "sechzehn", "siebzehn", "einundzwanzig", "dreißig", "sechsundsechzig", "siebenundsiebzig", "einhunderteins",
    "eintausend", "dreitausendsiebenundvierzig", "fünftausenddreihundertvierundneunzig", "neuntausendneunhundertneunundneunzig"]
    .every((w, i) => zahlwort([1, 12, 16, 17, 21, 30, 66, 77, 101, 1000, 3047, 5394, 9999][i]) === w),
    "Zahlwoerter wie im Duden: eins, zwölf, sechzehn, siebzehn, einundzwanzig, dreitausendsiebenundvierzig ...");
  const klein = aufgabeZiehen(() => 0), gross = aufgabeZiehen(() => 0.99999);
  pruefe(gleich(klein, { zahl: 1021 }) && gleich(gross, { zahl: 9999 }) && aufgabeText(klein) === "eintausendeinundzwanzig",
    "die Zahl liegt zwischen 1021 und 9999; 1021 heisst „eintausendeinundzwanzig“");
  let alle = true, ohneHunderter = 0;
  for (let i = 0; i < 4000; i++) {
    const f = aufgabeZiehen(Math.random), w = aufgabeText(f);
    alle &&= f.zahl >= 1021 && f.zahl <= 9999 && f.zahl % 10 > 0 && f.zahl % 100 > 20 && w.includes("und") && w.includes("tausend");
    if (Math.floor(f.zahl / 100) % 10 === 0) ohneHunderter++;
  }
  pruefe(alle, "4000 gezogene Zahlen: vierstellig, mit „und“ zwischen Einern und Zehnern");
  pruefe(ohneHunderter > 700 && ohneHunderter < 1300, `etwa jede vierte ohne Hunderter, eine Null im Wort unsichtbar (${ohneHunderter} von 4000)`);
  let nieGleich = true;
  for (let i = 0; i < 500; i++) {
    const vorher = aufgabeZiehen(Math.random), neu = aufgabeZiehen(Math.random, vorher);
    nieGleich &&= !gleich(vorher, neu) && neu.zahl >= 1021 && neu.zahl <= 9999;
  }
  const stur = aufgabeZiehen(() => 0, { zahl: 1021 }), stur9 = aufgabeZiehen(() => 0.99999, { zahl: 9999 });
  pruefe(nieGleich && gleich(stur, { zahl: 1022 }) && gleich(stur9, { zahl: 9991 }),
    "nach einer falschen Antwort kommt eine andere Zahl, auch wenn der Zufall dieselbe zieht");
  pruefe(richtig({ zahl: 3047 }, "3047") && !richtig({ zahl: 3047 }, "3470") && !richtig({ zahl: 3047 }, "") && !richtig({ zahl: 3047 }, "3047x"),
    "3047: 3047 ist richtig, 3470, leer und Unsinn nicht");
  pruefe(tippen(tippen(tippen(tippen(tippen("", 1), 2), 3), 4), 5) === "1234" && tippen("0", 5) === "5" && tippen("1", 12) === "1", "die Eingabe hat hoechstens vier Ziffern, keine fuehrende Null");

  // Die Eltern-PIN (ADR 0106): freiwillig, vier Ziffern, Wartezeit nach drei falschen, vergessen nach 24 Stunden weg.
  {
    pruefe(pinGueltig("0123") && !pinGueltig("123") && !pinGueltig("12345") && !pinGueltig("12a4"), "eine PIN hat genau vier Ziffern, auch mit 0 vorn");
    pruefe(gleich(pinLesen(null), KEINE_PIN) && gleich(pinLesen("{kaputt"), KEINE_PIN) && pinLesen('{"pin":"12"}').pin === null
      && pinLesen(pinSchreiben(pinSetzen("4711"))).pin === "4711", "gelesen wird streng: Unsinn heisst keine PIN, eine gespeicherte kommt zurueck");
    const s = pinSetzen("4711"), t0 = 1_000_000;
    pruefe(pinPruefen(s, "4711", t0).ergebnis === "richtig" && pinPruefen(KEINE_PIN, "4711", t0).ergebnis === "falsch", "die richtige PIN ist richtig; ohne PIN zaehlt keine");
    let z = s;
    for (let i = 0; i < 2; i++) z = pinPruefen(z, "0000", t0).stand;
    pruefe(z.fehler === 2 && z.gesperrtBis === 0, "zwei falsche: noch keine Wartezeit");
    z = pinPruefen(z, "0000", t0).stand;
    pruefe(z.gesperrtBis === t0 + 60_000 && pinPruefen(z, "4711", t0 + 59_999).ergebnis === "gesperrt",
      "der dritte falsche: eine Minute warten, auch die richtige zaehlt dann nicht");
    const danach = pinPruefen(z, "0000", t0 + 60_000).stand;
    pruefe(danach.gesperrtBis === t0 + 60_000 + 120_000 && wartezeit(20) === 15 * 60_000,
      "jeder weitere falsche verdoppelt die Wartezeit, hoechstens 15 Minuten");
    const gut = pinPruefen(z, "4711", t0 + 60_000).stand;
    pruefe(gut.fehler === 0 && gut.gesperrtBis === 0, "nach der Wartezeit: richtig setzt die Fehler zurueck");
    const v = pinVergessen(s, t0);
    pruefe(v.wegAb === t0 + PIN_VERGESSEN_MS && pinVergessen(v, t0 + 5).wegAb === v.wegAb && pinAufraeumen(v, t0 + PIN_VERGESSEN_MS - 1).pin === "4711",
      "vergessen: die PIN gilt noch 24 Stunden, ein zweites Melden verlaengert nicht");
    const weg = pinAufraeumen(v, t0 + PIN_VERGESSEN_MS);
    pruefe(weg.pin === null && weg.geloeschtAm === t0 + PIN_VERGESSEN_MS, "nach 24 Stunden ist sie weg, und wann, bleibt fuer den Satz unter „Für Erwachsene“");
    pruefe(pinPruefen(v, "4711", t0 + 10).stand.wegAb === null, "wer sie vorher richtig eingibt, behaelt sie");
  }

  // Drei Kacheln in einer Reihe, darueber rechts zwei Eckknoepfe.
  const K = [{ x: 316, y: 376 }, { x: 640, y: 376 }, { x: 964, y: 376 }, { x: 1100, y: 74 }, { x: 1200, y: 74 }];
  pruefe(naechster(K, 0, "rechts") === 1 && naechster(K, 1, "rechts") === 2 && naechster(K, 2, "rechts") === 2, "rechts: der Nachbar in der Reihe, am Rand bleibt es stehen");
  pruefe(naechster(K, 2, "hoch") === 3 && naechster(K, 3, "rechts") === 4 && naechster(K, 4, "runter") === 2, "hoch zum Zahnrad, weiter zum „i“, runter zurueck zu den Kacheln");
  // Wie heute: vier Kacheln (drei oben, eine darunter), oben rechts Hilfe, Zahnrad, i.
  const V = [{ x: 378, y: 282 }, { x: 640, y: 282 }, { x: 902, y: 282 }, { x: 640, y: 504 },
             { x: 1000, y: 74 }, { x: 1100, y: 74 }, { x: 1200, y: 74 }];
  pruefe(naechster(V, 2, "hoch") === 4 && naechster(V, 4, "rechts") === 5 && naechster(V, 5, "rechts") === 6
    && naechster(V, 4, "runter") === 2 && naechster(V, 1, "hoch") === 1,
    "vier Kacheln: hoch von der rechten zur Hilfe, rechts weiter zu Zahnrad und „i“, runter zurueck; von der mittleren geht hoch nichts");

  // Spendenwege (ADR 0070): nur mit echter https-Adresse, der Quellcode nie allein.
  pruefe(gleich(spendenWege({}), []) && !spendenDa(spendenWege({})), "ohne Spendenadresse: keine Karte, kein Knopf „Spenden“ (auch nicht fuer den Quellcode allein)");
  pruefe(gleich(spendenWege({ entwicklung: "http://example.org/x", verein: "kommt bald" }), []) && gleich(spendenWege({ verein: " " }), []),
    "http, Unsinn und Leerzeichen zaehlen nicht als Spendenweg");
  pruefe(gleich(spendenWege({ verein: "https://example.org/v" }).map((w) => w.id), ["verein", "quellcode"])
    && gleich(spendenWege({ entwicklung: "https://example.org/e", verein: "https://example.org/v" }).map((w) => w.id), ["entwicklung", "verein", "quellcode"])
    && spendenWege({ verein: "https://example.org/v" })[1].adresse === QUELLCODE,
    "mit Adresse: die Wege in fester Reihenfolge, der Quellcode mit seinem echten Link dahinter");
  pruefe(gleich(lesen(null), VOR), "nichts gespeichert: Voreinstellung (Landschaft an, Touch auto)");
  pruefe(lesen(null, { landschaft: "aus" }).landschaft === false, "wer die Landschaft frueher mit H ausgeschaltet hat, behaelt sie aus");
  pruefe(lesen(JSON.stringify(aendern(VOR, { landschaft: true })), { landschaft: "aus" }).landschaft === true, "gibt es den neuen Schluessel, gilt er, nicht der alte Merker");
  pruefe(["{kaputt", "7", "[]", "null"].every((t) => gleich(lesen(t), VOR)), "kaputter Speicher heisst Voreinstellung");
  pruefe(lesen('{"version":1,"touch":"vielleicht","neu":3}').touch === "auto" && lesen('{"version":1,"neu":3}').neu === 3,
    "eine unbekannte Touch-Wahl faellt auf auto, unbekannte Felder bleiben stehen");
  pruefe(lesen('{"version":9}') === null, "Einstellungen einer neueren Fassung werden nicht angefasst");

  // Ein Schalter „Online" statt drei (ADR 0066): Wer einen der alten an hatte, behaelt die Funktion.
  const alt = (o) => lesen(JSON.stringify({ version: 1, landschaft: true, touch: "auto", ...o })).online;
  pruefe(alt({ abgleich: true }) && alt({ bestenliste: true, abgleich: true }) && alt({ online: true }) && alt({ online: true, abgleich: true, bestenliste: true }),
    "Migration: war Weiterspielen, Bestenliste oder Online zu zweit an, ist Online an");
  pruefe(!alt({}) && !alt({ abgleich: false, online: false, bestenliste: false }) && !lesen(null).online, "war nichts an, ist Online aus; zuerst aus");
  const an = aendern(VOR, { online: true }), aus = aendern(lesen(JSON.stringify({ version: 1, abgleich: true })), { online: false });
  pruefe(an.abgleich === true && an.bestenliste === true && aus.abgleich === false && aus.bestenliste === false && aus.online === false,
    "die alten Felder werden mitgeschrieben, gleich Online: Eine aeltere Fassung liest dasselbe");
  pruefe(lesen(JSON.stringify(aus)).online === false, "ausgeschaltet bleibt aus: Ein altes „abgleich: true“ schaltet nichts wieder ein");
}

console.log("2. Das Spiel");
const ERFOLGE = "fehntjer-woelfe:erfolge", EINST = "fehntjer-woelfe:einstellungen", ALT = "fehntjer-woelfe:hintergrund";
const [erstes, zweites] = LEVEL_LISTE;
const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
let nr = 1e6;
const cdp = (method, params) => ws.send(JSON.stringify({ id: ++nr, method, params }));
// Der Auftrag mit Stand (Taste I oder ?): Haken, wenn es reicht, sonst was fehlt - erst, wenn etwas geschafft ist.
  {
    const G = { bronze: 38, silber: 60, gold: 80, torBaelle: 8 };
    // logik/fortschritt.ts holt werte.js; das laedt Node nicht ohne Vite - darum im Browser gerechnet.
    const FAELLE = [{}, { getreten: 8, gefuellt: 26 }, { getreten: 7, gefuellt: 37 }, { touch: true }, { touch: true, ohneSteuer: true }];
    const texte = await werten(`import("/logik/fortschritt.ts").then((f) => ${jsWert(FAELLE)}.map((o) =>
      f.torHinweis({ auftrag: true, gefuellt: 0, getreten: 0, kachelnBisTor: 999, seitOffen: null, ...o }, ${jsWert(G)})))`);
    const auftrag = (o) => texte[FAELLE.findIndex((x) => gleich(x, o))];
    pruefe(auftrag({}).includes("Tritt 8 Bälle mit X oder K weg.\nFüll den Pokal bis Bronze.") && !auftrag({}).includes("Noch"),
      "am Anfang der Auftrag ohne Stand");
    pruefe(auftrag({ getreten: 8, gefuellt: 26 }).includes("Tritt 8 Bälle mit X oder K weg.  ✓\nFüll den Pokal bis Bronze.  Noch 12 Punkte."),
      "mitten im Level: „8 Bälle ✓“ und „Noch 12 Punkte“");
    pruefe(auftrag({ getreten: 7, gefuellt: 37 }).includes("weg.  Noch 1 Ball.\nFüll den Pokal bis Bronze.  Noch 1 Punkt."), "Einzahl: noch 1 Ball, noch 1 Punkt");
    pruefe(auftrag({ touch: true }).includes("Tritt 8 Bälle mit dem Ball-Knopf weg.") && auftrag({ touch: true }).includes("?-Knopf"),
      "mit dem Finger: Ball-Knopf und ?-Knopf");
    const aus = auftrag({ touch: true, ohneSteuer: true });
    pruefe(aus.includes("Tritt 8 Bälle weg.") && !aus.includes("Ball-Knopf") && aus.includes("?-Knopf") && !/Taste/.test(aus),
      "„Knöpfe: Aus“ mit dem Finger: kein Ball-Knopf, der fehlt, und keine Taste");
  }


const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const bis = async (ausdruck, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) {
    if (await werten(`(() => { try { const g = messhaken, m = g.scene.getScene("menue"), s = g.scene.getScene("probe");
      return !!(${ausdruck}); } catch { return false; } })()`)) return true;
    await schlaf(50);
  }
  return false;
};
/**
 * WENIGSTENS ZWEI BILDER ZWISCHEN DRUECKEN UND LOSLASSEN. Phaser liest die
 * Tastatur einmal je Bild. Kommen Druecken und Loslassen im selben Bild an,
 * war die Taste nie unten - so ging das Esc direkt nach dem Levelstart in der
 * CI verloren, wo die ersten Bilder eines Levels laenger als 80 ms dauern.
 */
const zweiBilder = async (frist = 1500) => {
  const ab = Date.now(), von = await werten(`messhaken.loop.frame`);
  while (Date.now() - ab < frist && (await werten(`messhaken.loop.frame`)) < von + 2) await schlaf(16);
};
const TASTEN = { Enter: 13, Escape: 27, Space: 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, KeyH: 72, KeyI: 73, KeyR: 82, KeyW: 87 };
const druck = async (code) => {
  const ziffer = /^Digit(\d)$/.exec(code)?.[1];
  const key = ziffer ?? (/^Key[A-Z]$/.test(code) ? code.slice(3).toLowerCase() : code === "Space" ? " " : code);
  const t = { code, key, windowsVirtualKeyCode: ziffer ? 48 + Number(ziffer) : TASTEN[code] };
  cdp("Input.dispatchKeyEvent", { type: "keyDown", ...t });
  await schlaf(80);
  await zweiBilder();
  cdp("Input.dispatchKeyEvent", { type: "keyUp", ...t });
  await schlaf(60);
};
/** Ein Klick an eine Stelle im Spielbild (1280 × 720), umgerechnet auf die Seite. */
const klick = async (x, y) => {
  const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect();
    return { x: r.left + ${x} * r.width / 1280, y: r.top + ${y} * r.height / 720 }; })()`);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
    await schlaf(70);
  }
};
const seite = () => werten(`messhaken.scene.getScene("menue").seite`);
/** Die Pause (ADR 0069): offen, das Level angehalten, gewaehlt ist `wahl`. */
const PAUSE = (wahl = "weiter") => `g.scene.isActive("pause") && g.scene.isPaused("probe")
  && g.scene.getScene("pause").knoepfe[g.scene.getScene("pause").wahl]?.name === ${jsWert(wahl)}`;
/** Aus dem Level zur Levelauswahl, wie ein Kind: Esc oeffnet die Pause, rechts, rechts auf „Zu den Leveln“, Enter. */
const levelVerlassen = async () => {
  await druck("Escape"); await bis(PAUSE());
  await druck("ArrowRight"); await druck("ArrowRight"); await bis(PAUSE("levels"));
  await druck("Enter");
  return bis(`g.scene.isActive("auswahl") && !g.scene.isActive("probe") && !g.scene.isActive("pause")`);
};
/** Eine Kachel dort anklicken, wo sie steht - das Raster richtet sich nach der Zahl der Kacheln. */
const kachelKlick = async (name) => {
  const p = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === ${jsWert(name)}); return { x: k.x, y: k.y }; })()`);
  await klick(p.x, p.y);
};
const knopfNamen0 = () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
const gewaehlt = () => werten(`(() => { const m = messhaken.scene.getScene("menue"); return m.knoepfe[m.wahl]?.name; })()`);
const steht = (wort) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.text === ${jsWert(wort)})`);
/**
 * Woerter, die ueber den Rand ihres Knopfes laufen: je Knopf die Texte, deren Mitte darin liegt
 * und die breiter sind als er (abzueglich 12 px Rand). Leer heisst: alles passt.
 */
const zuBreit = () => werten(`(() => { const m = messhaken.scene.getScene("menue");
  return m.knoepfe.flatMap((k) => { const r = k.rahmen, b = r.displayWidth, h = r.displayHeight;
    return m.ebene.list.filter((o) => typeof o.text === "string" && o.text && Math.abs(o.x - r.x) < b / 2 && Math.abs(o.y - r.y) < h / 2
      && o.displayWidth > b - 12).map((o) => k.name + ": " + o.text); }); })()`);
/**
 * DIE MELDUNG „Das war leider nicht richtig.“ steht frei (Testrunde 2): mindestens 24 px gross und mit
 * 8 px Abstand zu jedem Knopf und jedem anderen Text. Liefert, woran sie stoesst; leer heisst frei.
 */
const falschFrei = () => werten(`(() => { const m = messhaken.scene.getScene("menue");
  const f = m.ebene.list.find((o) => o.text === "Das war leider nicht richtig.");
  if (!f) return ["keine Meldung"];
  if (parseFloat(f.style.fontSize) < 24) return ["zu klein: " + f.style.fontSize];
  const b = f.getBounds(), n = 8, ueber = (c) => b.x - n < c.x + c.width && c.x < b.x + b.width + n && b.y - n < c.y + c.height && c.y < b.y + b.height + n;
  return [...m.knoepfe.map((k) => [k.name, k.rahmen]), ...m.ebene.list.filter((o) => o !== f && typeof o.text === "string" && o.text).map((o) => [o.text, o])]
    .filter(([, o]) => ueber(o.getBounds())).map(([name]) => name); })()`);
/** Der Fortschritt liegt im Namensraum des Profils, das spielt (ADR 0047). */
const PROFIL_ERFOLGE = `(() => { const p = JSON.parse(localStorage.getItem("fehntjer-woelfe:profile") ?? "null");
  return p?.aktiv ? "fehntjer-woelfe:profil:" + p.aktiv + ":erfolge" : "-"; })()`;
const speicher = (k) => werten(`localStorage.getItem(${k === ERFOLGE ? PROFIL_ERFOLGE : jsWert(k)})`).then((t) => t && JSON.parse(t));
const neuLaden = async () => {
  await werten(`void (globalThis.alteSeite = true)`);
  cdp("Page.reload", {});
  return bis(`!globalThis.alteSeite && g.scene.isActive("menue") && m.knoepfe.length > 0`, 20000);
};
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const foto = async (name) => {
  if (!FOTOS) return;
  await schlaf(250);
  const b = await werten(`new Promise((r) => messhaken.renderer.snapshot((i) => r(i.src.split(",")[1])))`);
  writeFileSync(join(FOTOS, `menue-${name}.png`), Buffer.from(b, "base64"));
};

try {
  // --- Frisch, mit dem alten Landschafts-Merker auf "aus".
  await werten(`(() => { localStorage.clear(); localStorage.setItem(${jsWert(ALT)}, "aus"); })()`);
  pruefe(await neuLaden(), "ohne ?level= beginnt das Spiel im Hauptmenue");
  // Den Vollbild-Knopf gibt es nur, wo der Browser Vollbild kann (Chrome ja, iPhone nein).
  const vollbild = (await werten(`!!document.fullscreenEnabled`)) ? ["vollbild"] : [];
  // Die Bestenliste (ADR 0060) gibt es nur im Bau mit VITE_BESTENLISTE; ihre Kachel steht dann nach dem Fanshop.
  const listeKachel = (await werten(`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/lauf-ablage.ts")) ?? "/spiel/lauf-ablage.ts").then((la) => la.bestenlisteDa())`))
    ? ["bestenliste"] : [];
  pruefe(gleich(await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`), ["weiter", "level", "zuzweit", "fanshop", ...listeKachel, "levelmaker", "einstellungen", "ueber", "hilfe", ...vollbild]),
    `zu sehen: Weiter, Level, Zu zweit, Fanshop${listeKachel.length ? ", Bestenliste" : ""}, Levelmaker (fuer alle, ADR 0104), Zahnrad, i, Hilfe${vollbild.length ? ", Vollbild" : ""} - kein „Neues Spiel“, noch kein Profil; Freunde nicht, Online erst mit dem Schalter`);
  pruefe(await steht("Los!") && (await gewaehlt()) === "weiter", "ohne Fortschritt steht „Los!“ da und ist gewaehlt");
  pruefe(await werten(`messhaken.scene.getScene("menue").landschaft.sichtbar`) === false, "der alte Merker „Landschaft aus“ gilt weiter");
  await druck("KeyH");
  pruefe((await speicher(EINST)) === null && !(await werten(`messhaken.scene.getScene("menue").landschaft.sichtbar`)),
    "Taste H schaltet nichts mehr: Die Landschaft gibt es nur noch in den Einstellungen");
  const kleinste = await werten(`Math.min(...messhaken.scene.getScene("menue").knoepfe.map((k) => Math.min(k.rahmen.displayWidth, k.rahmen.displayHeight)))`);
  pruefe(kleinste >= 72, `jede Trefferflaeche mindestens 72 px (kleinste: ${kleinste})`);
  await foto("1-los");

  await druck("Enter");
  pruefe((await seite()) === "profilneu" && (await gewaehlt()) === "fertig", "das erste „Los!“ fragt nach dem Namen, „Das bin ich!“ ist gewaehlt");
  // Testrunde 2: „Ich hab schon einen Wolf“ ragte oben aus dem Kasten. Es gibt ihn nur, wenn der Bau Weiterspielen kennt.
  pruefe(await werten(`(() => { const m = messhaken.scene.getScene("menue"), k = m.knoepfe.find((k) => k.name === "schonda");
    if (!k) return true;
    // Der Kasten (TAFEL in szene-menue.ts): 1000 × 556 um (640, 372).
    const r = k.rahmen.getBounds(), titel = m.ebene.list.find((o) => o.text === "Dein Name im Spiel")?.getBounds();
    const drin = r.x >= 140 && r.x + r.width <= 1140 && r.y >= 94 && r.y + r.height <= 650;
    return drin && !!titel && (titel.x + titel.width < r.x || titel.y > r.y + r.height || titel.y + titel.height < r.y); })()`),
    "„Ich hab schon einen Wolf“ (wenn es ihn gibt) liegt ganz im Kasten und stoesst nicht an den Titel");
  const erster = await werten(`messhaken.scene.getScene("menue").entwurf`);
  await foto("1b-name");
  await druck("ArrowLeft"); await druck("Enter");
  const zweiter = await werten(`messhaken.scene.getScene("menue").entwurf`);
  pruefe((await gewaehlt()) === "wuerfeln" && (zweiter.name !== erster.name || zweiter.zahl !== erster.zahl), `„Neu würfeln“: ${erster.name} ${erster.zahl} → ${zweiter.name} ${zweiter.zahl}`);
  await druck("ArrowRight"); await druck("Enter");
  pruefe(await bis(`g.scene.isActive("probe") && s.levelName === ${jsWert(erstes.name)} && s.wolf?.body`), `„Das bin ich!“ startet „${erstes.titel}“`);
  const liste = await speicher("fehntjer-woelfe:profile");
  pruefe(liste?.liste.length === 1 && liste.liste[0].name === zweiter.name && liste.aktiv === liste.liste[0].id, "das Profil ist angelegt und gewaehlt");

  // --- Der Auftrag (ADR 0068): steht am Anfang, geht beim ersten Schritt, I holt ihn bis zur
  //     naechsten Bewegung zurueck, nach R kommt er nicht wieder gross, beim neuen Start schon.
  pruefe(await bis(`s.hinweisText?.visible && s.hinweisText.text.includes("Füll den Pokal bis Bronze.")`), "am Levelstart steht der Auftrag in der Mitte");
  pruefe(await werten(`(() => { const t = messhaken.scene.getScene("probe").hinweisText.text;
    return t.includes("mit X oder K weg.") && t.includes("Taste I zeigt das wieder.") && !/[()]|mindestens|Punkte/.test(t); })()`),
    "der Auftrag mit der Tastatur: „mit X oder K“ wie in der Hilfe, Taste I, keine Klammern, keine Punktzahl");
  await druck("ArrowRight");
  pruefe(await bis(`!s.hinweisText.visible`), "der erste Schritt nimmt den Auftrag weg");
  await druck("KeyI");
  pruefe(await bis(`s.hinweisText.visible && s.hinweisText.text.includes("Füll den Pokal bis Bronze.")`), "Taste I zeigt ihn wieder");
  await druck("ArrowLeft");
  pruefe(await bis(`!s.hinweisText.visible`), "die naechste Bewegung nimmt ihn wieder weg");
  const vorR = await werten(`void (messhaken.scene.getScene("probe").wolf.vorNeustart = true)`);
  await druck("KeyR");
  pruefe(vorR === undefined && await bis(`s.wolf?.body && !s.wolf.vorNeustart && s.uhr > 0.3`) && !(await werten(`messhaken.scene.getScene("probe").hinweisText.visible`)),
    "nach R im selben Level kommt der Auftrag nicht wieder gross");

  // --- Der Dreh-Hinweis (ADR 0068): nur mit dem Finger und hochkant, antippen schiebt ihn weg,
  //     beim naechsten Levelstart und beim Drehen ins Hochformat kommt er wieder.
  const drehen = `getComputedStyle(document.getElementById("drehen")).display !== "none" && !document.getElementById("drehen").classList.contains("weg")`;
  const handy = async (hoch) => {
    cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    cdp("Emulation.setDeviceMetricsOverride", { width: hoch ? 390 : 844, height: hoch ? 844 : 390, deviceScaleFactor: 1, mobile: true,
      screenOrientation: hoch ? { type: "portraitPrimary", angle: 0 } : { type: "landscapePrimary", angle: 90 } });
    await schlaf(400);
  };
  pruefe(!(await werten(drehen)), "am Rechner (Maus, quer) gibt es keinen Dreh-Hinweis");
  await handy(true);
  pruefe(await bis(drehen), "Handy hochkant: der Dreh-Hinweis ist da");
  pruefe(await werten(`(() => { const d = document.getElementById("drehen").getBoundingClientRect(), c = messhaken.canvas.getBoundingClientRect();
    return d.bottom <= c.top + 1 && Math.abs(c.top - (innerHeight - c.bottom)) < 2; })()`),
    "er steht ueber dem Spielbild, das Spielbild mittig");
  await foto("0a-dreh-hinweis");
  await werten(`document.getElementById("drehen").dispatchEvent(new PointerEvent("pointerup", { bubbles: true }))`);
  pruefe(await bis(`!(${drehen})`), "antippen schiebt ihn weg");
  await druck("KeyR");
  pruefe(await bis(drehen), "beim naechsten Levelstart ist er wieder da");
  await handy(false);
  pruefe(await bis(`!(${drehen})`), "quer gedreht verschwindet er");
  await handy(true);
  pruefe(await bis(drehen), "wieder hochkant kommt er zurueck");
  cdp("Emulation.clearDeviceMetricsOverride", {});
  cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
  pruefe(await bis(`!(${drehen}) && innerWidth > innerHeight`), "ohne Handy wieder weg");
  await bis(`s.wolf?.body`);

  // --- Die Pause (ADR 0069): Esc haelt an, statt den Lauf wegzuwerfen.
  await bis(`s.uhr > 0.5`);
  await druck("Escape");
  pruefe(await bis(PAUSE()), "Esc im Level oeffnet die Pause, „Weiter“ ist gewaehlt");
  pruefe(gleich(await werten(`messhaken.scene.getScene("pause").knoepfe.map((k) => k.name)`), ["weiter", "nochmal", "levels"]),
    "drei Knoepfe: Weiter, Nochmal, Zu den Leveln");
  pruefe(await werten(`(() => { const p = messhaken.scene.getScene("pause"), t = p.children.list.filter((o) => typeof o.text === "string");
    return ["Weiter", "Nochmal", "Zu den Leveln"].every((w, i) => { const o = t.find((x) => x.text === w), k = p.knoepfe[i];
      return o && Math.abs(o.x - k.x) < 1 && o.displayWidth <= k.rahmen.displayWidth - 12; }); })()`),
    "die Woerter „Weiter“, „Nochmal“, „Zu den Leveln“ stehen in ihren Knoepfen und passen hinein");
  const kleinstePause = await werten(`Math.min(...messhaken.scene.getScene("pause").knoepfe.map((k) => Math.min(k.rahmen.displayWidth, k.rahmen.displayHeight)))`);
  pruefe(kleinstePause >= 120, `grosse Knoepfe fuer Finger (kleinste Kante ${kleinstePause} px)`);
  const uhrInPause = await werten(`messhaken.scene.getScene("probe").uhr`);
  await schlaf(600);
  pruefe(await werten(`messhaken.scene.getScene("probe").uhr`) === uhrInPause, `in der Pause steht die Uhr (${uhrInPause.toFixed(3)} s)`);
  await foto("3-pause");
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause") && s.uhr > ${uhrInPause}`), "Esc in der Pause spielt weiter, die Uhr laeuft wieder");
  await druck("Escape"); await bis(PAUSE());
  const weiterKnopf = await werten(`(() => { const k = messhaken.scene.getScene("pause").knoepfe[0]; return { x: k.x + (messhaken.scale.width - 1280) / 2, y: k.y }; })()`);
  await druck("ArrowRight");
  pruefe(await bis(PAUSE("nochmal")), "Pfeil rechts waehlt „Nochmal“");
  await klick(weiterKnopf.x, weiterKnopf.y);
  pruefe(await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause")`), "Mausklick auf „Weiter“ spielt weiter");
  await bis(`s.uhr > 1.2`);
  await druck("Escape"); await bis(PAUSE());
  await druck("ArrowRight"); await druck("Enter");
  pruefe(await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause") && s.uhr < 1 && s.levelName === ${jsWert(erstes.name)}`),
    "„Nochmal“ startet das Level neu");
  pruefe(await levelVerlassen(), "Esc, rechts, rechts, Enter: „Zu den Leveln“ fuehrt zur Levelauswahl");
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("menue") && !g.scene.isActive("auswahl")`), "Esc in der Levelauswahl fuehrt ins Hauptmenue");

  pruefe((await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`)).includes("profil") && await steht(zweiter.name.split(" ")[0]),
    "im Menue steht oben links, wer spielt");

  // --- Zu zweit (ADR 0049): die Kachel fuehrt in die Levelauswahl zu zweit, von dort ins Level.
  // Kennt der Bau einen Treff (ADR 0076), fragt sie erst: hier am Geraet oder online.
  await bis(`m.knoepfe.length > 0`);
  const treffDa = await werten(`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/fern-spiel.ts"))
    ?? "/spiel/fern-spiel.ts").then((f) => f.treffDa())`);
  pruefe(!(await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`)).some((n) => n === "online" || n === "zuzweit-online"),
    "im Menue keine eigene Kachel „Zu zweit online“");
  await kachelKlick("zuzweit");
  if (treffDa) {
    const namen = () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
    pruefe(await bis(`m.seite === "zuzweit"`) && gleich(await namen(), ["zuzweit-hier", "zuzweit-online", "zurueck"]) && (await gewaehlt()) === "zuzweit-hier",
      "Bau mit Treff: „Zu zweit“ fragt „Hier am Gerät“ oder „Online“, vorgewaehlt ist „Hier am Gerät“");
    pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "online-schloss")`), "Online ist aus: „Online“ blass, mit Schloss");
    await foto("1b-zu-zweit-wahl");
    await druck("ArrowRight"); await druck("Enter");
    pruefe(await bis(`m.seite === "onlinezu"`) && await steht("Online spielst du mit einem Kind an einem anderen Gerät.\nDafür muss ein Erwachsener „Online“ einschalten.")
      && (await gewaehlt()) === "zurueck" && (await namen()).includes("erwachsene"),
      "Pfeil rechts, Enter: „Dafür muss ein Erwachsener „Online“ einschalten.“, Zurück vorgewaehlt, daneben „Für Erwachsene“");
    await foto("1b-online-zu");
    await kachelKlick("erwachsene");
    pruefe(await bis(`m.seite === "schranke"`), "„Für Erwachsene“ fuehrt zur Elternschranke");
    await druck("Escape");
    pruefe(await bis(`m.seite === "onlinezu"`), "Esc an der Schranke: zurueck zur Seite mit dem Schloss");
    await druck("Escape");
    pruefe(await bis(`m.seite === "zuzweit"`) && (await gewaehlt()) === "zuzweit-online", "Esc: zurueck zur Wahl, auf „Online“");
    await druck("Escape");
    pruefe(await bis(`m.seite === "start"`) && (await gewaehlt()) === "zuzweit", "Esc: zurueck ins Menue, auf „Zu zweit“");
    await kachelKlick("zuzweit");
    await bis(`m.seite === "zuzweit"`);
    await kachelKlick("zuzweit-hier");
  } else pruefe(true, "Bau ohne Treff: „Zu zweit“ fuehrt gleich zum Spiel an diesem Geraet");
  // Erst waehlt Spieler 2 sein Profil (ADR 0083). Hier gibt es nur das von Spieler 1: also „Ohne Profil“ oder „Neu“.
  pruefe(await bis(`m.seite === "spieler2"`) && gleich(await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`), ["ohne", "profil-neu", "zurueck"])
    && (await gewaehlt()) === "ohne", "am Geraet: „Wer ist Spieler 2?“ mit „Ohne Profil“ (vorgewaehlt) und „Neu“");
  await foto("1c-spieler2");
  await kachelKlick("ohne");
  pruefe(await bis(`g.scene.isActive("auswahl") && g.scene.getScene("auswahl").spieler === 2`), "Mausklick auf „Ohne Profil“ oeffnet die Levelauswahl zu zweit");
  await foto("1c-zu-zweit");
  await druck("Enter");
  pruefe(await bis(`g.scene.isActive("probe") && s.spielerZahl === 2 && s.woelfe.length === 2 && s.woelfe[1].wolf?.body`), "Enter startet das Level mit zwei Woelfen");
  await bis(`s.uhr > 0.5`);
  await druck("Escape");
  pruefe(await bis(PAUSE()), "zu zweit: Esc oeffnet die Pause");
  const beide = `(() => { const s = messhaken.scene.getScene("probe");
    return JSON.stringify([s.uhr, ...s.woelfe.map((z) => [z.wolf.x, z.wolf.y, z.wolf.body.velocity.x, z.wolf.body.velocity.y])]); })()`;
  const vorher = await werten(beide);
  await schlaf(500);
  pruefe(await werten(beide) === vorher, "und haelt beide Woelfe an, die Uhr steht");
  await druck("ArrowRight"); await druck("ArrowRight"); await druck("Enter");
  // Zu zweit fragt "Zu den Leveln" beide (ADR 0076): Beide springen fuer ja.
  pruefe(await bis(`g.scene.getScene("pause")?.frage?.was === "levels"`)
    && await werten(`messhaken.scene.getScene("pause").children.list.flatMap((o) => o.list ?? [o]).some((o) => o.text === "Beide springen für Ja.")`),
    "zu zweit: „Zu den Leveln“ fragt erst beide („Beide springen für Ja.“)");
  await druck("KeyW"); await schlaf(300);
  pruefe(await werten(`messhaken.scene.isActive("pause")`), "ein Ja allein reicht nicht");
  await druck("ArrowUp");
  pruefe(await bis(`g.scene.isActive("auswahl") && g.scene.getScene("auswahl").spieler === 2`), "W und Pfeil hoch: „Zu den Leveln“ fuehrt zurueck in die Levelauswahl zu zweit");
  await druck("Escape");
  await bis(`g.scene.isActive("menue") && m.knoepfe.length > 0`);
  await druck("Enter");
  pruefe(await bis(`g.scene.isActive("probe") && s.spielerZahl === 1 && s.woelfe.length === 1`), "„Los!“ danach spielt wieder allein");
  await levelVerlassen();
  await druck("Escape"); await bis(`g.scene.isActive("menue") && m.knoepfe.length > 0`);

  // --- Mit Fortschritt.
  await werten(`localStorage.setItem(${PROFIL_ERFOLGE}, ${jsWert(JSON.stringify(eintragen(keine(), erstes.name, { rang: "gold", baelle: 20, zeit: 50 })))})`);
  await neuLaden();
  pruefe(await steht("Weiter") && !(await steht("Los!")), "mit Fortschritt heisst die Kachel „Weiter“");
  await foto("2-weiter");
  await druck("Space");
  pruefe(await bis(`g.scene.isActive("probe") && s.levelName === ${jsWert(zweites.name)}`), `„Weiter“ (Leertaste) startet „${zweites.titel}“`);
  await levelVerlassen();
  await klick(70, 62);
  pruefe(await bis(`g.scene.isActive("menue") && !g.scene.isActive("auswahl")`), "der Zurueck-Knopf der Levelauswahl fuehrt ins Menue (Mausklick)");
  await kachelKlick("level");
  pruefe(await bis(`g.scene.isActive("auswahl") && !g.scene.isActive("menue")`), "Mausklick auf „Level“ oeffnet die Levelauswahl");
  await druck("Escape"); await bis(`g.scene.isActive("menue") && m.knoepfe.length > 0`);

  // --- Einstellungen.
  // Das Zahnrad steht ueber der rechten Kachel; von dort erreicht es Pfeil hoch (45 Grad, logik/menue.ts).
  await druck("ArrowRight"); await druck("ArrowRight");
  pruefe((await gewaehlt()) === "zuzweit", "Pfeil rechts, rechts: „Zu zweit“, die rechte Kachel");
  await druck("ArrowUp");
  pruefe((await gewaehlt()) === "hilfe", "Pfeil hoch von „Zu zweit“ erreicht die Hilfe");

  // --- Hilfe: fuenf Reiter, mit Pfeilen und Enter, mit der Maus, Esc zurueck.
  await druck("Enter");
  pruefe((await seite()) === "hilfe" && (await gewaehlt()) === "hilfe-ziel" && await steht("Hilfe"),
    "Enter oeffnet die Hilfe, der erste Reiter „Ziel“ ist gewaehlt");
  const hilfeKleinste = await werten(`Math.min(...messhaken.scene.getScene("menue").knoepfe.map((k) => Math.min(k.rahmen.displayWidth, k.rahmen.displayHeight)))`);
  pruefe(hilfeKleinste >= 72, `auch in der Hilfe jede Trefferflaeche mindestens 72 px (kleinste: ${hilfeKleinste})`);
  pruefe(await steht("Tritt die Bälle weg, die im Weg liegen.") && await steht("Hol dir Bronze, Silber oder Gold!"),
    "„Ziel“: Baelle treten, Pokal fuellen, Stadion, Karten, Taste I");
  pruefe(await steht("Tritt jeden Ball im Level weg. Dann gibt es Platin!"), "„Ziel“ erklaert Platin: jeden Ball im Level wegtreten");
  await foto("3a-hilfe-ziel");
  const REITER = [
    ["tasten", ["laufen", "springen", "ducken", "Ball treten", "Leertaste", "X", "K"], "Pfeile oder WASD, Leertaste, X und K"],
    ["zuzweit", ["Spieler 1", "Spieler 2", "F", "L", "W", "↑"], "Spieler 1 WASD und F, Spieler 2 Pfeile und L"],
    ["tablet", ["Links unten", "Rechts unten", "Oben rechts", "springen", "ducken", "nochmal"], "die Touch-Knoepfe, wo sie im Spiel sitzen"],
    ["gamepad", ["Der untere Knopf springt.", "Linker oder rechter Knopf: Ball treten"], "Steuerkreuz oder Stick, unterer Knopf springt, linker oder rechter tritt"],
  ];
  pruefe(gleich(await werten(`messhaken.scene.getScene("menue").knoepfe.filter((k) => k.name.startsWith("hilfe-")).map((k) => k.name)`),
    ["hilfe-ziel", "hilfe-tasten", "hilfe-zuzweit", "hilfe-tablet", "hilfe-gamepad"])
    && await steht("Ziel") && await steht("Tastatur") && await steht("Zu zweit") && await steht("Finger") && await steht("Controller"),
    "die Reiter heissen Ziel, Tastatur, Zu zweit, Finger, Controller");
  pruefe(gleich(await zuBreit(), []), "jedes Wort passt in seinen Knopf (Hilfe)");
  for (const [i, [teil, woerter, was]] of REITER.entries()) {
    await druck("ArrowRight"); await druck("Enter");
    const da = [];
    for (const w of woerter) if (!(await steht(w))) da.push(w);
    pruefe(await werten(`messhaken.scene.getScene("menue").hilfeTeil`) === teil && (await gewaehlt()) === `hilfe-${teil}` && !da.length,
      `Pfeil rechts, Enter: „${teil}“ - ${was}${da.length ? ` (fehlt: ${da.join(", ")})` : ""}`);
    await foto(`3${"bcde"[i]}-hilfe-${teil}`);
  }
  pruefe(!(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => /^[ABXY]$/.test(o.text ?? ""))`)),
    "„Controller“: keine Knopfbuchstaben, die je nach Controller woanders liegen");
  pruefe(!(await steht("F3")) && !(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => /debug/i.test(o.text ?? ""))`)),
    "von den Debugzeilen steht in der Hilfe nichts");
  await kachelKlick("hilfe-ziel");
  pruefe(await werten(`messhaken.scene.getScene("menue").hilfeTeil`) === "ziel", "Mausklick auf „Ziel“ zeigt den ersten Reiter wieder");
  await druck("ArrowDown");
  pruefe((await gewaehlt()) === "zurueck", "Pfeil runter erreicht „Zurück“");
  await druck("Escape");
  pruefe((await seite()) === "start" && (await gewaehlt()) === "hilfe", "Esc: zurueck ins Menue, die Wahl steht auf der Hilfe");

  // --- Einstellungen: von der Hilfe aus Pfeil rechts.
  await druck("ArrowRight");
  pruefe((await gewaehlt()) === "einstellungen", "Pfeil rechts von der Hilfe erreicht das Zahnrad");
  await druck("Enter");
  pruefe((await seite()) === "einstellungen", "Enter oeffnet die Einstellungen");
  await foto("4-einstellungen");
  pruefe(await steht("Hintergrund") && await steht("Knöpfe") && await steht("zum Antippen") && await steht("✓ Von selbst")
    && !(await steht("Landschaft")) && !(await steht("Touch")) && !(await steht("Auto")),
    "Einstellungen mit Kinderwörtern: Hintergrund, Knöpfe zum Antippen, Von selbst");
  pruefe(await werten(`(() => { const m = messhaken.scene.getScene("menue"), haken = m.ebene.list.filter((o) => /^✓ /.test(o.text ?? "")).map((o) => o.text);
    const zeilen = m.knoepfe.some((k) => k.name === "code-an") ? 3 : 2;
    return haken.length === zeilen && haken.includes("✓ Von selbst") && haken.includes(m.landschaft.sichtbar ? "✓ An" : "✓ Aus"); })()`)
    && (await knopfNamen0()).includes("touch-aus"),
    "was gilt, traegt ein Haekchen, eins je Zeile; mit der Tastatur gibt es bei den Knoepfen auch „Aus“");
  pruefe(gleich(await zuBreit(), []), "jedes Wort passt in seinen Knopf (Einstellungen, auch „Von selbst“)");
  await druck("Enter");
  pruefe((await speicher(EINST))?.landschaft === true && await werten(`messhaken.scene.getScene("menue").landschaft.sichtbar`)
    && (await gewaehlt()) === "landschaft-an", "Hintergrund „An“ (vorgewaehlt, Enter): sofort da und im gemeinsamen Schluessel gemerkt");
  await druck("ArrowRight"); await druck("Enter");
  pruefe((await speicher(EINST))?.landschaft === false && !(await werten(`messhaken.scene.getScene("menue").landschaft.sichtbar`))
    && (await gewaehlt()) === "landschaft-aus", "Hintergrund „Aus“: sofort weg und gemerkt, die Wahl bleibt auf dem Knopf");
  await druck("ArrowDown"); await druck("Enter");
  pruefe((await speicher(EINST))?.touch === "an" && (await gewaehlt()) === "touch-an", "Knöpfe „An“ gemerkt");
  await druck("ArrowLeft"); await druck("Enter");
  pruefe((await speicher(EINST))?.touch === "auto", "Knöpfe „Von selbst“ gemerkt");
  await druck("ArrowUp"); await druck("Enter");
  pruefe((await speicher(EINST))?.landschaft === true, "Hintergrund wieder „An“");
  await foto("4b-einstellungen-geaendert");
  await druck("Escape");
  pruefe((await seite()) === "start" && (await gewaehlt()) === "einstellungen", "Esc: zurueck, die Wahl steht auf dem Zahnrad");
  await neuLaden();
  const sortiert = (o) => o && Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  pruefe(gleich(sortiert(await speicher(EINST)), { abgleich: false, appGefragt: false, appSpaeter: 0, bestenliste: false, browserTippGezeigt: false, fehlerberichte: true, landschaft: true, marktTeilen: true, online: false, quiz: true, touch: "auto", version: 1 }),
    "nach dem Neuladen ist alles noch so");

  // --- Ueber das Spiel (ADR 0070): Stand statt Version; Impressum, Datenschutz und Spenden nur, wo es sie gibt.
  // Was ein Bau mit oder ohne Spendenwege und Impressum zeigt, stellt der Pruefhaken in spiel/fuer-eltern.ts ein.
  const eltern = (probe) => werten(`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/fuer-eltern.ts")) ?? "/spiel/fuer-eltern.ts").then((m) => m.fuerElternZurProbe(${jsWert(probe)}))`);
  // Ein neues Fenster oeffnet die Pruefung nicht; sie merkt sich nur, welche Adresse es haben sollte.
  await werten(`void (window.open = (u) => { globalThis.geoeffnet = String(u); return null; })`);
  const geoeffnet = () => werten(`globalThis.geoeffnet ?? null`);
  const knopfNamen = () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
  const stehtMuster = (muster) => werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => ${muster}.test(o.text ?? ""))`);
  await eltern({ spenden: {}, rechtliches: { impressum: false, datenschutz: false } });
  await klick(1200, 74);
  pruefe((await seite()) === "ueber", "Mausklick auf „i“ oeffnet „Über das Spiel“");
  pruefe(await stehtMuster("/^Stand \\d\\d\\.\\d\\d\\.20\\d\\d$/") && !(await stehtMuster("/Version/")), "„Stand TT.MM.JJJJ“ steht da, keine Versionsnummer");
  pruefe(await steht("Ein Spiel von Eltern und Fans für die Jugend des SV\u00a0Großefehn, mit Wissen des Vereins."), "wer das Spiel macht, steht da");
  pruefe(gleich(await knopfNamen(), ["zurueck"]), "Bau ohne Impressum und ohne Spendenweg: nur „Zurück“, kein toter Knopf");
  await foto("5a-ueber-ohne-alles");
  await druck("Escape");
  await eltern({ spenden: { entwicklung: "https://example.org/entwicklung", verein: "https://example.org/verein" },
    rechtliches: { impressum: true, datenschutz: true } });
  await kachelKlick("ueber");
  pruefe(gleich(await knopfNamen(), ["zurueck", "spenden", "impressum", "datenschutz"]) && (await gewaehlt()) === "zurueck",
    "mit allem: „Zurück“ (vorgewaehlt), „Spenden“, „Impressum“, „Datenschutz“");
  const elternAbsatz = () => werten(`messhaken.scene.getScene("menue").ebene.list.find((o) => o.name === "eltern-absatz")?.text ?? null`);
  pruefe((await elternAbsatz()) === null, "mit Datenschutzerklaerung kein eigener Absatz: Das steht dort");
  pruefe(!(await steht("Für Erwachsene")), "unter „i“ kein „Für Erwachsene“, nur „Spenden“");
  await foto("5-ueber");
  for (const [knopf, datei, titel] of [["impressum", "impressum.html", "<h1>Impressum</h1>"], ["datenschutz", "datenschutz.html", "<h1>Datenschutz</h1>"]]) {
    await werten(`void (globalThis.geoeffnet = null)`);
    await kachelKlick(knopf);
    const da = await werten(`fetch(${jsWert(datei)}).then((r) => r.ok ? r.text() : "").then((t) => t.includes(${jsWert(titel)}))`);
    // Mit ?vom=spiel: Dort schliesst "Zum Spiel" nur das Fenster, statt ein zweites Spiel zu laden (src/rechtliches.ts).
    pruefe((await geoeffnet()) === `${datei}?vom=spiel` && da && (await seite()) === "ueber",
      `„${knopf}“ oeffnet ${datei}?vom=spiel in einem eigenen Fenster, das Spiel bleibt auf „Über“`);
  }
  await eltern({ rechtliches: { impressum: true, datenschutz: false } });
  await druck("Escape"); await kachelKlick("ueber");
  pruefe((await knopfNamen()).includes("impressum") && !(await knopfNamen()).includes("datenschutz"),
    "Datenschutzerklaerung noch nicht freigegeben: nur „Impressum“");
  {
    const a = await elternAbsatz() ?? "";
    pruefe(/kostenlos und ohne Werbung/.test(a) && /Chat gibt es nicht/.test(a) && /ausgewürfelten Namen/.test(a)
      && /Zahnrad → Für Erwachsene → Online|Alles bleibt auf diesem Gerät/.test(a),
      "ohne Datenschutzerklaerung ein Absatz fuer Eltern: kostenlos, ohne Werbung, kein Chat, ausgewuerfelte Namen, und wo steht, was online geht");
    pruefe(await werten(`(() => { const m = messhaken.scene.getScene("menue"), a = m.ebene.list.find((o) => o.name === "eltern-absatz").getBounds();
      return m.knoepfe.every((k) => a.y + a.height + 12 <= k.rahmen.getBounds().y); })()`) && gleich(await zuBreit(), []),
      "der Absatz endet ueber den Knoepfen, jedes Wort passt in seinen Knopf");
    await foto("5c-ueber-eltern");
  }
  await eltern({ rechtliches: { impressum: true, datenschutz: true } });
  await druck("Escape"); await kachelKlick("ueber");
  await druck("ArrowRight");
  pruefe((await gewaehlt()) === "spenden", "Pfeil rechts von „Zurück“: „Spenden“");
  await druck("Enter");
  pruefe((await seite()) === "schranke", "„Spenden“ fuehrt zur Elternschranke");
  /*
   * DIE BREITESTEN ZAHLWOERTER, nicht irgendeins (CI 29.12.2026): Welche Zahl kommt, ist Zufall, und
   * „sechstausendsiebenhundertzweiundachtzig“ war in der CI einmal rot. Gemessen wird in der Schrift
   * dieses Browsers, denn system-ui ist unter Linux breiter als unter Windows. Die Szene zieht ihre
   * Zahl mit crypto.getRandomValues (wuerfel in szene-menue.ts); die Pruefung gibt ihr fuer die
   * breitesten Woerter eine feste Folge vor und danach den echten Zufall zurueck.
   */
  {
    const alle = [];
    for (let t = 1; t <= 9; t++) for (let h = 0; h <= 9; h++) for (let z = 2; z <= 9; z++) for (let e = 1; e <= 9; e++)
      alle.push(t * 1000 + h * 100 + z * 10 + e);
    // Je Stelle die Mitte ihres Bereichs, wie aufgabeZiehen zieht; h = 0 heisst: der Wurf unter 0,25.
    const folge = (n) => {
      const mitte = (v, von, bis) => (v - von + 0.5) / (bis - von + 1), h = Math.floor(n / 100) % 10;
      return [mitte(Math.floor(n / 1000), 1, 9), ...(h ? [0.5, mitte(h, 1, 9)] : [0.1]), mitte(Math.floor(n / 10) % 10, 2, 9), mitte(n % 10, 1, 9)];
    };
    pruefe(alle.every((n) => { const q = folge(n); return aufgabeZiehen(() => q.shift()).zahl === n && q.length === 0; }),
      `alle ${alle.length} moeglichen Zahlen lassen sich der Schranke vorgeben`);
    const breiteste = await werten(`(() => { const s = messhaken.scene.getScene("menue").ebene.getByName("zahlwort").style;
      const c = document.createElement("canvas").getContext("2d"); c.font = s.fontStyle + " " + s.fontSize + " " + s.fontFamily;
      return ${jsWert(alle.map((n) => [n, zahlwort(n)]))}.map(([n, w]) => [n, c.measureText(w).width])
        .sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n); })()`);
    const schranke = (n) => werten(`(() => { const folge = ${jsWert(folge(n))};
      crypto.getRandomValues = (a) => { a[0] = Math.floor(folge.shift() * 4294967296); return a; };
      const m = messhaken.scene.getScene("menue");
      try { m.zeigen("schranke"); } finally { delete crypto.getRandomValues; }
      const t = m.ebene.getByName("zahlwort"), b = t.getBounds(), n = 6;
      const stoesst = m.ebene.list.filter((o) => o !== t && o.visible && o.getBounds).map((o) => [o.text ?? o.type, o.getBounds()])
        .filter(([, c]) => !(c.x <= b.x && c.y <= b.y && c.right >= b.right && c.bottom >= b.bottom))
        .filter(([, c]) => b.x - n < c.right && c.x < b.right + n && b.y - n < c.bottom && c.y < b.bottom + n).map(([w]) => w);
      return { zahl: m.aufgabe.zahl, text: t.text, breite: t.displayWidth, groesse: parseFloat(t.style.fontSize) * t.scaleY, stoesst }; })()`);
    for (const n of breiteste) {
      const z = await schranke(n);
      pruefe(z.zahl === n && z.text === zahlwort(n) && z.breite <= 940 && z.groesse >= 30 && gleich(z.stoesst, []),
        `${zahlwort(n)}: passt in die Tafel (${z.breite.toFixed(1)} von 940), eine Zeile, ${z.groesse.toFixed(1)} px gross, stoesst an nichts${z.stoesst.length ? " - " + z.stoesst.join(", ") : ""}`);
      if (n === breiteste[0]) await foto("6a-schranke-breitestes-wort");
    }
    // Und jedes andere Wort so, wie die Schranke es setzt: Auf 940 verkleinert, rechnete der Browser
    // fuer etwa jede zehnte Breite 940.0000000000001 - welche das trifft, haengt an der Schrift.
    const zuBreiteWoerter = await werten(`(() => { const m = messhaken.scene.getScene("menue");
      return ${jsWert(alle.map(zahlwort))}.filter((w) => { const t = m.passend(m.schrift(640, 240, w, 50, { fett: true }), 940);
        const zuBreit = t.displayWidth > 940; t.destroy(); return zuBreit; }); })()`);
    pruefe(gleich(zuBreiteWoerter, []), `alle ${alle.length} Zahlwoerter, so gesetzt wie in der Schranke, sind hoechstens 940 breit${zuBreiteWoerter.length ? ": " + zuBreiteWoerter.slice(0, 3).join(", ") + (zuBreiteWoerter.length > 3 ? ` und ${zuBreiteWoerter.length - 3} weitere` : "") : ""}`);
    // Die Schrift hier hat womoeglich keine solche Breite (Windows: keine, Linux: einige). Darum dasselbe
    // fuer jede ganze Breite von 941 bis 2000, unabhaengig von der Schrift.
    const ueber = await werten(`(() => { const m = messhaken.scene.getScene("menue"), r = [];
      for (let b = 941; b <= 2000; b++) { const t = m.passend(m.add.text(0, 0, "x", { fixedWidth: b }), 940); if (t.displayWidth > 940) r.push(b); t.destroy(); }
      return r; })()`);
    pruefe(gleich(ueber, []), `jede Breite von 941 bis 2000 wird auf hoechstens 940 verkleinert${ueber.length ? ": nicht " + ueber.slice(0, 5).join(", ") : ""}`);
    await werten(`messhaken.scene.getScene("menue").zeigen("schranke")`);
    pruefe((await seite()) === "schranke" && await werten(`crypto.getRandomValues === Crypto.prototype.getRandomValues`), "danach wieder eine Zahl vom Zufall des Browsers");
  }
  const aufgabe = () => werten(`messhaken.scene.getScene("menue").aufgabe`);
  const f = await aufgabe();
  pruefe(f.zahl >= 1021 && f.zahl <= 9999 && await steht(aufgabeText(f)), `Aufgabe: ${aufgabeText(f)} (${f.zahl})`);
  // Die Ziffern in zwei Reihen zu sechs, gross genug fuer den Finger auch am Handy hochkant (ADR 0074).
  pruefe(await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.filter((k) => /^ziffer-|^loeschen$|^pruefen$/.test(k.name));
    return k.length === 12 && k.every((x) => x.rahmen.displayWidth >= 140 && x.rahmen.displayHeight >= 110) && new Set(k.map((x) => x.y)).size === 2; })()`),
    "zwoelf Tasten in zwei Reihen, jede mindestens 140 x 110");
  pruefe(await werten(`(() => { const t = messhaken.scene.getScene("menue").ebene.getByName("zahlwort"); return t.displayWidth <= 940; })()`),
    "das Zahlwort passt in die Tafel");
  const falsch = String(f.zahl === 9999 ? 1000 : f.zahl + 1);
  for (const z of falsch) await druck(`Digit${z}`);
  pruefe(await werten(`messhaken.scene.getScene("menue").eingabe`) === falsch, `getippt: ${falsch}`);
  await foto("6-schranke");
  await druck("Enter");
  pruefe((await seite()) === "ueber" && await steht("Das war leider nicht richtig.") && (await gewaehlt()) === "spenden",
    "falsch: zurueck zu „Über“, mit Hinweis, die Wahl auf „Spenden“");
  { const frei = await falschFrei(); pruefe(gleich(frei, []), `die Meldung ist gross genug und stoesst an nichts (Über)${frei.length ? ": " + frei.join(", ") : ""}`); }
  await foto("5b-ueber-falsch");
  await druck("Enter");
  const s1 = await aufgabe();
  pruefe(!gleich(s1, f), `nach der falschen Antwort eine neue Aufgabe: ${f.zahl}, dann ${s1.zahl}`);
  for (const z of String(s1.zahl)) await druck(`Digit${z}`);
  await druck("Enter");
  pruefe((await seite()) === "spenden", `richtig (${s1.zahl}): die Spendenwege`);
  pruefe(await steht("Für die Entwicklung") && await steht("Für den SV Großefehn") && await steht("Quellcode auf GitHub"),
    "zwei getrennte Spendenwege und der Quellcode stehen da");
  pruefe(await steht("Geht privat an den Macher dieses Spiels, nicht an den Verein. Öffnet PayPal.") && await steht("Geht an den Förderverein des SV Großefehn, der auch die Jugend unterstützt."),
    "jede Karte sagt, wohin das Geld geht: privat an den Macher (und dass PayPal aufgeht) oder an den Förderverein");
  pruefe(!(await steht("kommt bald")) && gleich(await knopfNamen(), ["spende-entwicklung", "spende-verein", "spende-quellcode", "zurueck"]),
    "kein „kommt bald“: jede Karte hat einen Knopf zu ihrem Ziel, keine Schalter auf dieser Seite");
  await foto("7-spenden");
  await kachelKlick("spende-verein");
  pruefe((await geoeffnet()) === "https://example.org/verein" && (await seite()) === "spenden", "„Öffnen“ beim Verein oeffnet dessen Spendenweg in einem eigenen Fenster");
  await druck("Escape");
  pruefe((await seite()) === "ueber" && (await gewaehlt()) === "spenden", "Esc: zurueck zu „Über“, die Wahl auf „Spenden“");
  await eltern({ spenden: { verein: "https://example.org/verein" } });
  await druck("Enter");
  const s2 = await aufgabe();
  for (const z of String(s2.zahl)) await druck(`Digit${z}`);
  await druck("Enter");
  pruefe((await seite()) === "spenden" && gleich(await knopfNamen(), ["spende-verein", "spende-quellcode", "zurueck"]) && !(await steht("Für die Entwicklung")),
    "nur der Spendenweg des Vereins eingerichtet: seine Karte und der Quellcode, sonst nichts");
  await foto("7b-spenden-nur-verein");
  await druck("Escape");
  await druck("Escape");
  pruefe((await seite()) === "start" && (await gewaehlt()) === "ueber", "Esc: zurueck ins Menue, die Wahl steht auf „i“");

  // --- Für Erwachsene unter dem Zahnrad (ADR 0065).
  await kachelKlick("einstellungen");
  pruefe((await seite()) === "einstellungen" && (await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`)).includes("erwachsene"),
    "Einstellungen: unten „Für Erwachsene“ (es gibt ein Profil)");
  await kachelKlick("erwachsene");
  pruefe((await seite()) === "schranke", "„Für Erwachsene“ fuehrt zur Elternschranke");
  const f2 = await aufgabe();
  for (const z of String(f2.zahl === 9999 ? 1000 : f2.zahl + 1)) await druck(`Digit${z}`);
  await druck("Enter");
  pruefe((await seite()) === "einstellungen" && await steht("Das war leider nicht richtig.") && (await gewaehlt()) === "erwachsene",
    "falsch: zurueck zu den Einstellungen, mit Hinweis, die Wahl auf „Für Erwachsene“");
  { const frei = await falschFrei(); pruefe(gleich(frei, []), `die Meldung ist gross genug und stoesst an nichts (Einstellungen)${frei.length ? ": " + frei.join(", ") : ""}`); }
  await druck("Enter");
  const g = await aufgabe();
  // Diesmal mit der Maus auf den Zifferntasten - erst eine falsche, dann loeschen.
  const pos = (name) => werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === ${jsWert(name)}); return { x: k.x, y: k.y }; })()`);
  const tasteKlick = async (name) => { const p = await pos(name); await klick(p.x, p.y); };
  await tasteKlick("ziffer-9"); await tasteKlick("loeschen");
  for (const z of String(g.zahl)) await tasteKlick(`ziffer-${z}`);
  await tasteKlick("pruefen");
  pruefe((await seite()) === "erwachsene", `richtig (${aufgabeText(g)} = ${g.zahl}, mit der Maus getippt): die Seite für Erwachsene`);
  pruefe(!(await steht("Für den SV Großefehn")), "hier keine Spendenwege");
  pruefe(gleich((await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`)).filter((n) => n !== "online" && n !== "fehlerberichte"), ["profile", "pin", "app", "quiz", "levelmaker-eltern", "zurueck"]),
    "„Profile“ (und „Online“, wenn der Bau etwas kennt, das online geht), „Eltern-PIN“ (ADR 0106), „Als App installieren“, „Bonus-Quiz“ (ADR 0087), „Levelmaker“ (fuer alle, ADR 0104), dazu „Zurück“; „Fehlerberichte“ nur mit Dienst (ADR 0088, fehlerbericht-pruefen)");
  // Kennt der Bau Weiterspielen, Online zu zweit oder die Bestenliste? Dann gibt es den einen Schalter „Online“ (ADR 0066).
  const MODUL = (datei) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/${datei}.ts")) ?? "/spiel/${datei}.ts")`;
  const onlineGebaut = await werten(`${MODUL("online")}.then((o) => o.onlineGebaut())`);
  pruefe((await werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`)).includes("online") === onlineGebaut,
    onlineGebaut ? "der Bau kennt etwas, das online geht: ein Knopf „Online“" : "Bau ohne Online: kein Knopf „Online“");
  if (!onlineGebaut) pruefe(!(await steht("Weiterspielen")) && !(await werten(`performance.getEntriesByType("resource").some((e) => /\\/profil(\\/|$)|\\/gesund$|\\/api\\//.test(new URL(e.name).pathname))`)),
    "Bau ohne Online: kein Wort von Weiterspielen, keine Anfrage ins Netz");
  // Was ohne "Online" ins Internet geht, steht da - Fehlerberichte gehen auch dann (ADR 0088, Testrunde 01.01.2027).
  pruefe(await werten(`messhaken.scene.getScene("menue").ebene.list.some((o) => o.name === "online-satz"
      && /^(Online ist aus\. )?(Das Spiel schickt nichts ins Internet\.|Spielstand und Profile bleiben in diesem Browser\. Ins Internet gehen nur Fehlerberichte)/.test(o.text ?? ""))`),
    "Online aus: der Satz sagt, was trotzdem ins Internet geht (nur ein Fehlerbericht, wenn die an sind)");
  /** Woerter, die Eltern nicht verstehen muessen (ADR 0066), und keine Adressen. */
  const fachwoerter = () => werten(`messhaken.scene.getScene("menue").ebene.list.map((o) => o.text ?? "")
    .filter((t) => /Dienst|Treff|bgleich|:\\/\\/|wss?:|https?:|[()]/.test(t))`);
  pruefe(gleich(await fachwoerter(), []), "keine Adressen, kein „Dienst“, „Treff“, „Abgleich“, nichts in Klammern");
  pruefe(gleich(await zuBreit(), []), "jedes Wort passt in seinen Knopf (Für Erwachsene)");
  await foto("8-erwachsene");

  // --- „Als App installieren" (ADR 0079): HTML ueber dem Spiel, das Menue ist solange gesperrt.
  {
    const app = (ausdruck) => werten(`${MODUL("app")}.then((a) => ${ausdruck})`);
    const kasten = () => werten(`(() => { const k = document.getElementById("app-dialog"); if (!k) return null;
      return { art: k.dataset.art, ansicht: k.dataset.ansicht, text: k.querySelector(".tafel").innerText, knoepfe: [...k.querySelectorAll("button")].map((b) => b.dataset.app),
        wolf: !!k.querySelector('.bild image[href^="data:image/png"]'), fokus: document.activeElement?.dataset?.app ?? null }; })()`);
    const knopfImKasten = async (name) => {
      const p = await werten(`(() => { const r = document.querySelector('#app-dialog [data-app="${name}"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) { cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(70); }
      await schlaf(150);
    };
    pruefe(await steht("Als App installieren") && await steht("Startet schneller, auch ohne Internet, ohne Browser."),
      "„Für Erwachsene“: „Als App installieren“ mit einem Satz, was es bringt");
    // Ohne Meldung des Browsers (Firefox, Safari am Mac): ein Hinweis, kein Knopf, der nichts tut. Chrome meldet sich
    // hier vielleicht schon selbst - darum stellt die Probe diesen Fall ein.
    await app(`a.appZurProbe({ weg: "menue" })`);
    await kachelKlick("app");
    let k = await kasten();
    pruefe(k?.art === "eltern" && gleich(k.knoepfe, ["nein"]) && k.text.includes("Zurück") && /im Menü/.test(k.text) && k.text.includes("Geführter Zugriff") && k.text.includes("App anheften") && k.wolf,
      `ohne Meldung des Browsers: der Weg uebers Menue des Browsers, nur „Zurück“, dazu der Satz zu Geführter Zugriff und App anheften (${k?.text.replace(/\n+/g, " | ")})`);
    await druck("Enter");
    pruefe(await kasten() === null && (await seite()) === "erwachsene", "Enter auf „Zurück“ schliesst; das Menue steht noch auf „Für Erwachsene“");
    // Mit Meldung (Chrome, Edge): „Installieren“ loest sie aus.
    await app(`a.appZurProbe({})`);
    await werten(`(() => { window.__gerufen = 0; const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = () => { window.__gerufen++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: "dismissed" }); dispatchEvent(e); })()`);
    await kachelKlick("app");
    k = await kasten();
    pruefe(gleich(k?.knoepfe, ["nein", "ja"]) && k.fokus === "ja" && k.text.includes("Als App auf diesem Gerät?") && k.text.includes("Installieren")
      && !k.text.includes("Family Link") && !(await app(`a.android()`)),
      "mit Meldung des Browsers: „Zurück“ und „Installieren“, die Wahl auf „Installieren“; kein Android, also kein „Family Link“");
    if (FOTOS) {
      const bild = await new Promise((r) => { const i = 9e6 + Math.floor(Math.random() * 1e5);
        const h = (e) => { const n = JSON.parse(e.data); if (n.id === i) { ws.removeEventListener("message", h); r(n.result?.data); } };
        ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Page.captureScreenshot", params: { format: "png" } })); });
      if (bild) writeFileSync(join(FOTOS, "menue-8a-als-app.png"), Buffer.from(bild, "base64"));
    }
    const vorher = await gewaehlt();
    await druck("ArrowLeft");
    pruefe(await werten(`document.activeElement?.dataset?.app`) === "nein" && (await gewaehlt()) === vorher, "Pfeiltasten bewegen die Wahl im Kasten, nicht im Menue dahinter");
    await druck("ArrowRight");
    await knopfImKasten("ja");
    pruefe(await bis(`globalThis.__gerufen === 1`, 3000) && await kasten() === null && (await seite()) === "erwachsene",
      "„Installieren“ ruft die Installation des Browsers; abgelehnt: der Kasten geht zu, „Für Erwachsene“ bleibt");
    pruefe((await speicher(EINST))?.appGefragt !== true, "unter „Für Erwachsene“ merkt sich das Spiel keine Antwort auf das Angebot");
    // Laeuft das Spiel als App, ist die Kachel weg.
    await app(`a.appZurProbe({ installiert: true })`);
    await druck("Escape"); await kachelKlick("erwachsene");
    for (const z of String((await aufgabe()).zahl)) await druck(`Digit${z}`);
    await druck("Enter");
    pruefe((await seite()) === "erwachsene" && !(await knopfNamen0()).includes("app") && !(await steht("Als App installieren")),
      "als App vom Home-Bildschirm: keine Kachel „Als App installieren“");
    pruefe(!(await werten(`${MODUL("vollbild")}.then((v) => v.vollbildMoeglich())`)), "als App: kein Vollbild-Umschalten (kein Knopf, nichts beim ersten Tippen)");
    await app(`a.appZurProbe({})`);
    await druck("Escape"); await kachelKlick("erwachsene");
    for (const z of String((await aufgabe()).zahl)) await druck(`Digit${z}`);
    await druck("Enter");
    pruefe((await seite()) === "erwachsene" && (await knopfNamen0()).includes("app"), "als Webseite wieder mit Kachel");
  }

  if (onlineGebaut) {
    // --- Der eine Schalter „Online" ist die Einwilligung der Eltern (ADR 0066, 0109).
    const EINW = "fehntjer-woelfe:einwilligung", LOESCHEN = "fehntjer-woelfe:loeschen";
    const knoepfe = () => werten(`messhaken.scene.getScene("menue").knoepfe.map((k) => k.name)`);
    const dienstDa = await werten(`${MODUL("abgleich-ablage")}.then((a) => a.dienstDa())`);
    /** Kein Text ragt in einen Knopf, kein Text ueber den Rand der Tafel (hochkant und quer). */
    const ueberlapp = () => werten(`(() => { const m = messhaken.scene.getScene("menue");
      const k = m.knoepfe.map((x) => x.rahmen.getBounds()), t = m.ebene.list.filter((o) => o.text && o.visible && o.type === "Text" && o.getBounds);
      const innen = (o) => k.some((b) => { const r = o.getBounds(); return r.right > b.x + 2 && r.x < b.right - 2 && r.bottom > b.y + 2 && r.y < b.bottom - 2; });
      return t.filter((o) => innen(o) && !k.some((b) => { const r = o.getBounds(); return r.x >= b.x - 1 && r.right <= b.right + 1 && r.y >= b.y - 1 && r.bottom <= b.bottom + 1; }))
        .map((o) => o.text.slice(0, 40)); })()`);
    // Ohne Eltern-PIN zuerst die Empfehlung, eine festzulegen (ADR 0106, 0109). Kein Zwang.
    await kachelKlick("online");
    pruefe((await seite()) === "onlinepin" && await steht("Empfohlen: Eltern-PIN festlegen") && (await gewaehlt()) === "pin-festlegen"
      && gleich(await knoepfe(), ["ohne-pin", "pin-festlegen"]), "ohne Eltern-PIN: erst „Empfohlen: Eltern-PIN festlegen“, die Wahl auf „PIN festlegen“, daneben „Ohne PIN weiter“");
    pruefe(gleich(await ueberlapp(), []) && gleich(await zuBreit(), []), "die Empfehlung: kein Text im Knopf, jedes Wort passt");
    await foto("9p-online-pin");
    await druck("Escape");
    pruefe((await seite()) === "erwachsene" && (await gewaehlt()) === "online" && !(await speicher(EINST))?.online, "Esc: zurueck zu „Für Erwachsene“, Online bleibt aus");
    await kachelKlick("online"); await kachelKlick("ohne-pin");
    pruefe((await seite()) === "onlineschalter" && await steht("Online einschalten?") && await steht("Dann geht an den Server des Spiels:"),
      "„Ohne PIN weiter“: „Online einschalten?“ und was dann an den Server geht");
    const k0 = await knoepfe();
    pruefe((await gewaehlt()) === "zurueck" && k0.includes("online-an") && !k0.includes("online-aus") && await steht("Ich bin erwachsen und schalte Online ein"),
      "der Knopf traegt den bestaetigenden Satz „Ich bin erwachsen und schalte Online ein“; vorgewaehlt ist „Zurück“");
    pruefe(gleich(await fachwoerter(), []), "die Erklaerung ohne Adressen, ohne „Dienst“, „Treff“, „Abgleich“, ohne Klammern");
    // Jeder Punkt, den der Bau kennt, steht VOR dem Einschalten da - nicht erst unter "Mehr dazu".
    const punkte = await werten(`messhaken.scene.getScene("menue").ebene.list.filter((o) => /^punkt-/.test(o.name ?? "")).map((o) => o.text)`);
    const erwartet = [...(dienstDa ? ["Weiterspielen: Profil mit ausgewürfeltem Namen, Fortschritt, Fanshop, Klasse und Jugend fürs Quiz.",
      "Anonyme Zähler: wo Level zu schwer sind.", "Eine Rückfragenummer je Profil, für Ihre Fragen an den Betreiber.",
      "Der Betreiber kann Profile ansehen und Einträge in der Bestenliste berichtigen."] : [])];
    pruefe(erwartet.every((s) => punkte.includes(s)) && punkte.some((s) => /^Dazu gehe?n? (der )?Fanshop/.test(s)),
      `die Punkte stehen auf der Seite (${punkte.length}): ${dienstDa ? "Weiterspielen mit Quiz-Klasse und Jugend, Zaehler, Rueckfragenummer, Einsicht des Betreibers, " : ""}Fanshop`);
    pruefe(gleich(await ueberlapp(), []) && gleich(await zuBreit(), []), "kein Text ragt in einen Knopf, jedes Wort passt in seinen Knopf");
    pruefe(await werten(`(() => { const m = messhaken.scene.getScene("menue"), oben = m.knoepfe.find((k) => k.name === "online-an").rahmen.getBounds().y;
      return m.ebene.list.filter((o) => /^punkt-/.test(o.name ?? "")).every((o) => o.getBounds().bottom <= oben - 4); })()`),
      "die Punkte enden ueber dem Knopf zum Einschalten");
    await foto("9a-online-einwilligung");
    await kachelKlick("mehr");
    const genau = await werten(`messhaken.scene.getScene("menue").onlineTeile().map((t) => t.genau)`);
    pruefe((await seite()) === "onlinemehr" && await steht("Mehr zu Online")
      && genau.some((t) => t.startsWith("Der Fanshop geht auf. Mit seinen Punkten holt sich Ihr Kind dort Sachen für den Wolf, vom Trikot bis zur Fellfarbe.")),
      "„Mehr dazu“: die genauen Saetze, der Fanshop mit allem, was es dort gibt");
    if (dienstDa) pruefe(genau.some((t) => t.startsWith("Anonyme Zähler.")) && genau.some((t) => t.startsWith("Die Rückfragenummer."))
      && genau.some((t) => t.startsWith("Einsicht.")) && genau.some((t) => /Klasse, die Jugend und welche Fragen schon dran waren/.test(t)),
      "„Mehr dazu“ nennt auch die anonymen Zaehler, die Quizdaten, die Rueckfragenummer und die Einsicht des Betreibers");
    pruefe(gleich(await fachwoerter(), []) && await werten(`(() => { const m = messhaken.scene.getScene("menue"), z = m.knoepfe.find((k) => k.name === "zurueck").rahmen.getBounds();
      return m.ebene.list.filter((o) => o.text && o.y > 160 && o.y < 540).every((o) => o.y + o.displayHeight <= z.y - 4); })()`),
      "ohne Adressen und Klammern; der Text endet ueber „Zurück“");
    await foto("9c-online-mehr");
    await druck("Escape");
    pruefe((await seite()) === "onlineschalter" && (await gewaehlt()) === "mehr", "Esc: zurueck zum Schalter, die Wahl auf „Mehr dazu“");
    {
      const ds = await werten(`import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/spiel/fuer-eltern.ts")) ?? "/spiel/fuer-eltern.ts").then((f) => f.rechtliches().datenschutz)`);
      pruefe((await knoepfe()).includes("datenschutz") === ds,
        ds ? "die Datenschutzerklaerung ist da: ein Knopf „Datenschutz“" : "ohne ausgelieferte Datenschutzerklaerung kein Knopf dafuer");
    }
    await druck("Escape");
    pruefe((await seite()) === "erwachsene" && !(await speicher(EINST))?.online && (await speicher(EINW)) === null, "Esc: nichts eingeschaltet, keine Einwilligung gemerkt");
    await kachelKlick("online"); await kachelKlick("ohne-pin");
    await druck("Enter");
    pruefe((await seite()) === "erwachsene" && !(await speicher(EINST))?.online, "Enter auf dem vorgewaehlten „Zurück“ schaltet nichts ein");
    await kachelKlick("online"); await kachelKlick("ohne-pin");
    const vor = Date.now();
    await kachelKlick("online-an");
    const e = await speicher(EINST), w = await speicher(EINW);
    pruefe(e?.online === true && e.abgleich === true && e.bestenliste === true, "mit dem Knopf: Online an (die alten Felder mit)");
    pruefe(w?.fassung === 1 && w.zeit >= vor - 5000 && w.zeit <= Date.now() + 5000 && Object.keys(w).length === 2,
      `die Einwilligung ist gemerkt: Fassung 1 und der Zeitpunkt, sonst nichts (${JSON.stringify(w)})`);
    pruefe((await seite()) === "onlineschalter" && await steht("Online ist an") && (await knoepfe()).includes("online-aus") && !(await knoepfe()).includes("online-an")
      && await stehtMuster(/^Seit \d{1,2}\.\d{1,2}\.\d{4} geht an den Server des Spiels:$/) && (await gewaehlt()) === "zurueck",
      "danach: „Online ist an“, seit wann, „Online ausschalten“; vorgewaehlt „Zurück“");
    pruefe(gleich(await ueberlapp(), []) && gleich(await zuBreit(), []), "an: kein Text im Knopf, jedes Wort passt");
    await foto("9b-online-an");
    await druck("Escape");
    pruefe((await seite()) === "erwachsene" && (await gewaehlt()) === "online" && await steht("Online ist an. Was dabei ins Internet geht, steht unter „Online“."),
      "Esc: zurueck zu „Für Erwachsene“, die Wahl auf „Online“, unten: Online ist an");
    // Ausschalten fragt, ob die Kopie auf dem Server bleiben soll - wenn es eine gibt (ADR 0109).
    const profil = () => werten(`${MODUL("profil-ablage")}.then((p) => p.aktiv().id)`);
    const verbindung = async () => werten(`localStorage.getItem(Object.keys(localStorage).find((k) => k.endsWith(":abgleich") && k.includes(${jsWert(await profil())})) ?? "")`);
    if (dienstDa) {
      await werten(`${MODUL("profil-ablage")}.then((p) => p.profilTeilSchreiben(p.aktiv().id, "abgleich", JSON.stringify({ geheimnis: "a".repeat(26) })))`);
      await kachelKlick("online");
      pruefe((await seite()) === "onlineschalter", "Online an: kein Hinweis auf die PIN mehr, gleich der Schalter");
      await kachelKlick("online-aus");
      pruefe((await seite()) === "onlineaus" && await steht("Online ausschalten") && await steht("Nur ausschalten") && await steht("Ausschalten und online löschen")
        && await steht("Die Kopie auf dem Server bleibt. Nach 18 Monaten ohne Spielen löscht der Server sie von selbst.")
        && await steht("Löscht die Profile dieses Geräts auf dem Server, mit Bestenliste und Markt-Leveln. Auf diesem Gerät bleibt alles.")
        && (await gewaehlt()) === "zurueck", "„Online ausschalten“: nur ausschalten oder auch online loeschen, je mit einem Satz; vorgewaehlt „Zurück“");
      pruefe(gleich(await ueberlapp(), []) && gleich(await zuBreit(), []), "die Frage: kein Text im Knopf, jedes Wort passt");
      await foto("9d-online-aus-frage");
      await druck("Escape");
      pruefe((await seite()) === "onlineschalter" && (await gewaehlt()) === "online-aus" && (await speicher(EINST))?.online === true, "Esc: zurueck, Online bleibt an");
      await kachelKlick("online-aus"); await kachelKlick("nur-aus");
      pruefe((await speicher(EINST))?.online === false && (await seite()) === "onlineschalter" && JSON.parse(await verbindung() || "{}").geheimnis === "a".repeat(26)
        && (await speicher(LOESCHEN)) === null, "„Nur ausschalten“: aus, die Verbindung bleibt, kein Loeschauftrag");
      await kachelKlick("online-an"); await kachelKlick("online-aus"); await kachelKlick("aus-loeschen");
      const auftraege = await speicher(LOESCHEN), pid = await profil();
      pruefe((await speicher(EINST))?.online === false && !(await verbindung()) && Array.isArray(auftraege)
        && auftraege.some((a) => a.id === pid && a.geheimnis === "a".repeat(26)),
        "„Ausschalten und online löschen“: aus, die Verbindung ist weg, ein Loeschauftrag wartet (ohne Dienst bleibt er stehen)");
      pruefe(await stehtMuster(/^Löschen auf dem Server steht noch aus\./), "der Schalter sagt, dass das Loeschen noch aussteht");
      await foto("9e-online-loeschen-offen");
      await werten(`localStorage.removeItem(${jsWert(LOESCHEN)})`);
      await druck("Escape");
    } else {
      await kachelKlick("online"); await kachelKlick("online-aus");
      pruefe((await speicher(EINST))?.online === false && (await seite()) === "onlineschalter", "ohne Kopie auf einem Server: „Online ausschalten“ schaltet gleich aus");
      await druck("Escape");
    }
    // Online an, aber ohne Einwilligung (Geraet von vorher oder neue Fassung): Online ruht (ADR 0109).
    await werten(`${MODUL("einstellungen")}.then((e) => e.einstellen({ online: true }))`);
    await werten(`localStorage.removeItem(${jsWert(EINW)})`);
    pruefe(!(await werten(`${MODUL("online")}.then((o) => o.onlineAn())`)) && await werten(`${MODUL("online")}.then((o) => o.onlineRuht())`)
      && !(await werten(`${MODUL("abgleich-ablage")}.then((a) => a.eingeschaltet())`)),
      "eingeschaltet ohne Einwilligung: Online ruht - kein Abgleich, keine Zaehler, kein Fanshop");
    await werten(`localStorage.setItem(${jsWert(EINW)}, JSON.stringify({ fassung: 0, zeit: 1 }))`);
    pruefe(!(await werten(`${MODUL("online")}.then((o) => o.onlineAn())`)), "eine aeltere Fassung gilt nicht (ruht)");
    await werten(`localStorage.removeItem(${jsWert(EINW)})`);
    await druck("Escape"); await druck("Escape");
    pruefe((await seite()) === "onlinefrage" && await steht("Gib das Gerät kurz deinen Eltern") && await steht("Sie sollen kurz auf „Online“ schauen.")
      && (await gewaehlt()) === "weiter", "zurueck ins Menue: einmal die Frage an die Eltern, die Wahl auf „Weiter“");
    pruefe(gleich(await ueberlapp(), []) && gleich(await zuBreit(), []), "die Frage: kein Text im Knopf, jedes Wort passt");
    await foto("9f-online-frage");
    await kachelKlick("spaeter");
    pruefe((await seite()) === "start" && (await speicher(EINST))?.online === true, "„Später“: ins Menue, Online ruht weiter");
    await kachelKlick("einstellungen"); await druck("Escape");
    pruefe((await seite()) === "start", "in derselben Sitzung fragt es nicht noch einmal");
    await werten(`${MODUL("einstellungen")}.then((e) => e.einstellen({ online: false }))`);
    await kachelKlick("einstellungen"); await kachelKlick("erwachsene");
    for (const z of String((await aufgabe()).zahl)) await druck(`Digit${z}`);
    await druck("Enter");
  }
  await druck("Escape");
  pruefe((await seite()) === "einstellungen" && (await gewaehlt()) === "erwachsene", "Esc: zurueck zu den Einstellungen, die Wahl auf „Für Erwachsene“");
  await druck("Escape");
  pruefe((await seite()) === "start" && (await gewaehlt()) === "einstellungen", "Esc: zurueck ins Menue, die Wahl steht auf dem Zahnrad");

  // --- Womit gespielt wird (spiel/eingabeart.ts): Mit dem Finger nennt kein Hinweis eine Taste.
  pruefe(await werten(`messhaken.scene.getScene("menue").tastenZeile.visible`), "mit der Tastatur steht die Tastenzeile unten");
  cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  const fingerAuf = async (x, y) => {
    const p = await werten(`(() => { const r = messhaken.canvas.getBoundingClientRect();
      return { x: r.left + ${x} * r.width / 1280, y: r.top + ${y} * r.height / 720 }; })()`);
    cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y, id: 1 }] });
    await schlaf(90);
    cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await schlaf(90);
  };
  await fingerAuf(30, 700);
  pruefe(await bis(`!m.tastenZeile.visible`), "nach einer Beruehrung ist die Tastenzeile weg");
  /*
   * DER ERSTE FINGER SCHALTET DAS VOLLBILD EIN (spiel/vollbild.ts): Das Fenster waechst (kopflos von
   * 622 x 384 auf 800 x 600), und das Spielbild rueckt ein, zwei Bilder spaeter nach. Wer den Ort des
   * naechsten Knopfes vorher rechnet, tippt daneben - so ging in der CI „Hilfe“ verloren, und alles
   * danach auf der Hilfeseite mit (CI 29.12.2026). Also abwarten, bis das Vollbild da ist und das
   * Spielbild wieder genau ins Fenster passt.
   */
  pruefe(await bis(`(!document.fullscreenEnabled || !!document.fullscreenElement) && (() => { const r = g.canvas.getBoundingClientRect();
    return Math.abs(r.width - Math.min(innerWidth, innerHeight * g.scale.width / g.scale.height)) < 1.5
      && Math.abs(r.left + r.right - innerWidth) < 1.5 && Math.abs(r.top + r.bottom - innerHeight) < 1.5; })()`),
    "der erste Finger schaltet das Vollbild ein, das Spielbild passt danach ins Fenster");
  const fingerKnopf = async (name) => {
    const k = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === ${jsWert(name)}); return k && { x: k.x, y: k.y }; })()`);
    if (k) await fingerAuf(k.x, k.y);
    return !!k;
  };
  // Hilfe mit dem Finger: "Finger" ist der zweite Reiter, und "Zu zweit" sagt, was Spieler 2 am Tablet braucht.
  await fingerKnopf("hilfe");
  pruefe(await bis(`m.seite === "hilfe"`) && gleich(await werten(`messhaken.scene.getScene("menue").knoepfe.filter((k) => k.name.startsWith("hilfe-")).map((k) => k.name)`),
    ["hilfe-ziel", "hilfe-tablet", "hilfe-zuzweit", "hilfe-tasten", "hilfe-gamepad"]), "Hilfe am Touch-Geraet: „Finger“ ist der zweite Reiter");
  await fingerKnopf("hilfe-zuzweit");
  pruefe(await bis(`m.hilfeTeil === "zuzweit"`) && await steht("Am Tablet braucht Spieler 2 eine Tastatur oder einen Controller."), "„Zu zweit“ am Touch-Geraet: Spieler 2 braucht Tastatur oder Controller");
  await foto("10-hilfe-zuzweit-touch");
  await fingerKnopf("zurueck");
  await bis(`m.seite === "start"`);
  // Einstellungen mit dem Finger: "Aus" fuer die Knoepfe gibt es hier nicht - sonst sperrt sich ein Kind aus.
  await fingerKnopf("einstellungen");
  pruefe(await bis(`m.seite === "einstellungen"`) && (await knopfNamen0()).includes("touch-an") && !(await knopfNamen0()).includes("touch-aus") && await steht("✓ Von selbst"),
    "Einstellungen am Touch-Geraet: Knöpfe „Von selbst“ und „An“, kein „Aus“");
  await foto("10b-einstellungen-touch");
  await fingerKnopf("zurueck");
  await bis(`m.seite === "start"`);
  // Zu zweit am Tablet ohne Controller: ein Hinweis, der nichts sperrt.
  await fingerKnopf("zuzweit");
  if (treffDa) { await bis(`m.seite === "zuzweit"`); await fingerKnopf("zuzweit-hier"); }
  pruefe(await bis(`m.seite === "zuzweitfrage"`) && await steht("Spieler 2 braucht eine Tastatur oder einen Controller.") && (await gewaehlt()) === "weiter",
    "„Zu zweit“ am Touch-Geraet ohne Controller: erst der Hinweis, „Weiter“ ist gewaehlt");
  await foto("10c-zuzweit-hinweis");
  await fingerKnopf("weiter");
  pruefe(await bis(`m.seite === "spieler2"`), "„Weiter“ fuehrt trotzdem weiter, zu „Wer ist Spieler 2?“ (ADR 0083)");
  await fingerKnopf("ohne");
  pruefe(await bis(`g.scene.isActive("auswahl") && g.scene.getScene("auswahl").spieler === 2`), "mit dem Finger auf „Ohne Profil“: die Levelauswahl zu zweit");
  await werten(`messhaken.scene.getScene("auswahl").scene.start("menue")`);
  await bis(`g.scene.isActive("menue") && m.seite === "start" && m.knoepfe.length > 0`);
  const weiterOrt = await werten(`(() => { const k = messhaken.scene.getScene("menue").knoepfe.find((k) => k.name === "weiter"); return { x: k.x, y: k.y }; })()`);
  await fingerAuf(weiterOrt.x, weiterOrt.y);
  pruefe(await bis(`g.scene.isActive("probe") && s.wolf?.body && s.hinweisText?.visible`), "mit dem Finger auf „Weiter“ startet das Level");
  pruefe(await werten(`(() => { const s = messhaken.scene.getScene("probe"), t = s.hinweisText.text;
    return s.touchKnoepfe.sichtbar && t.includes("Ball-Knopf") && t.includes("?-Knopf") && !/Taste/.test(t); })()`),
    "im Level sind die Knoepfe sofort da, und der Auftrag nennt Knoepfe statt Tasten");
  // Die Kamera zeigt am Start links etwas mehr, damit der Wolf rechts neben den Knoepfen steht - die Welt bleibt gleich.
  pruefe(await bis(`s.cameras.main.scrollX < -150 && s.wolf.x - s.cameras.main.scrollX > 290`) && await werten(`(() => { const s = messhaken.scene.getScene("probe");
    return s.physics.world.bounds.x === 0 && s.cameras.main.getBounds().x < -150; })()`),
    "mit Knoepfen steht der Wolf am Start rechts neben ihnen; nur die Kamera reicht weiter nach links, die Welt nicht");
  await foto("10e-level-start-touch");
  // Steht "Aus" schon von frueher im Speicher (oder am Laptop mit Touchscreen gewaehlt), bleiben ?, ↻ und ☰ trotzdem.
  // Der alte Wolf bekommt ein Zeichen: Erst wenn ein Wolf ohne Zeichen steht, ist das Level neu gestartet.
  const EINSTELLEN = (touch) => `${MODUL("einstellungen")}.then((e) => { e.einstellen({ touch: ${jsWert(touch)} });
    const s = messhaken.scene.getScene("probe"); s.wolf.vorNeustart = true; s.scene.restart(); })`;
  await werten(EINSTELLEN("aus"));
  await bis(`s.wolf?.body && !s.wolf.vorNeustart && s.uhr > 0.2`);
  pruefe(await werten(`(() => { const t = messhaken.scene.getScene("probe").touchKnoepfe, da = (w) => !!t.knoepfe.find((k) => k.was === w)?.bild.visible;
    return t.sichtbar && !t.steuerSichtbar && da("auftrag") && da("nochmal") && da("auswahl")
      && !["links", "rechts", "hocken", "springen", "schiessen"].some(da); })()`),
    "Knöpfe „Aus“ mit dem Finger: ?, ↻ und ☰ bleiben, nur die Steuerknoepfe sind weg");
  pruefe(await bis(`s.hinweisText.visible`) && await werten(`(() => { const s = messhaken.scene.getScene("probe"), t = s.hinweisText.text;
    return !t.includes("Ball-Knopf") && t.includes("?-Knopf") && !/Taste/.test(t) && s.cameras.main.getBounds().x === 0; })()`),
    "... und der Auftrag nennt keinen Ball-Knopf, die Kamera bleibt am Levelrand");
  await foto("10d-level-touch-aus");
  await werten(EINSTELLEN("auto"));
  await bis(`s.wolf?.body && !s.wolf.vorNeustart && s.uhr > 0.2 && s.touchKnoepfe.steuerSichtbar`);
  await druck("ArrowLeft");
  pruefe(await bis(`!s.touchKnoepfe.sichtbar`), "eine Taste nimmt die Knoepfe wieder weg");
  cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
  await levelVerlassen();
  await druck("Escape");
  pruefe(await bis(`g.scene.isActive("menue") && m.knoepfe.length > 0 && m.tastenZeile.visible`), "zurueck im Menue mit der Tastatur: die Tastenzeile ist wieder da");

  // --- Der Tipp „anderer Browser" (ADR 0084): ein Tablet mit der Android System WebView (UA per CDP, ohne
  //     Marken wie bei Jelly), Finger, keine Meldung des Browsers. Die Wartezeit auf die Meldung stellt die Probe auf 0.
  {
    const WEBVIEW = "Mozilla/5.0 (Linux; Android 11; SM-T580 Build/RQ3A.211001.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.200 Safari/537.36";
    const CHROME_UA = "Mozilla/5.0 (Linux; Android 11; SM-T580) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    const app = (ausdruck) => werten(`${MODUL("app")}.then((a) => ${ausdruck})`);
    const kasten = () => werten(`(() => { const k = document.getElementById("app-dialog"); if (!k) return null;
      const t = k.querySelector(".tafel"), r = t.getBoundingClientRect();
      return { art: k.dataset.art, ansicht: k.dataset.ansicht, text: t.innerText, knoepfe: [...k.querySelectorAll("button")].map((b) => b.dataset.app),
        bild: !!k.querySelector(".bild svg"), wolf: !!k.querySelector('.bild image[href^="data:image/png"]'), fokus: document.activeElement?.dataset?.app ?? null,
        passt: t.scrollHeight <= t.clientHeight + 1 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5 }; })()`);
    const knopfImKasten = async (name) => {
      await schlaf(500);   // die Sperre gleich nach dem Oeffnen
      const p = await werten(`(() => { const r = document.querySelector('#app-dialog [data-app="${name}"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) { cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(70); }
      await schlaf(150);
    };
    const bildschirm = async (name) => {
      if (!FOTOS) return;
      await schlaf(300);
      const bild = await new Promise((r) => { const i = 9e6 + Math.floor(Math.random() * 1e5);
        const h = (e) => { const n = JSON.parse(e.data); if (n.id === i) { ws.removeEventListener("message", h); r(n.result?.data); } };
        ws.addEventListener("message", h); ws.send(JSON.stringify({ id: i, method: "Page.captureScreenshot", params: { format: "png" } })); });
      if (bild) writeFileSync(join(FOTOS, `menue-${name}.png`), Buffer.from(bild, "base64"));
    };
    const tabletMit = async (ua, marken) => {
      cdp("Emulation.setUserAgentOverride", { userAgent: ua, ...(marken ? { userAgentMetadata: { brands: marken.map((brand) => ({ brand, version: "131" })),
        platform: "Android", platformVersion: "11", architecture: "", model: "SM-T580", mobile: false } } : {}) });
      cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
      await schlaf(200);
      return neuLaden();
    };
    const einstVorher = await werten(`localStorage.getItem(${jsWert(EINST)})`);
    if (!Object.keys((await speicher(ERFOLGE))?.level ?? {}).length)
      await werten(`localStorage.setItem(${PROFIL_ERFOLGE}, ${jsWert(JSON.stringify(eintragen(keine(), erstes.name, { rang: "gold", baelle: 20, zeit: 50 })))})`);
    await werten(`${MODUL("einstellungen")}.then((e) => e.einstellen({ appGefragt: false, browserTippGezeigt: false }))`);

    pruefe(await tabletMit(WEBVIEW, null) && await werten(`matchMedia("(pointer: coarse)").matches && navigator.userAgent.includes("; wv)")`)
      && await app(`a.browserArt()`) === "schwach", "Tablet mit WebView: im Menue, Finger, als schwach erkannt");
    // Das kopflose Chrome meldet sich selbst mit beforeinstallprompt, auch mit fremdem UA. Eine WebView tut das
    // nie - darum stellt die Probe den Weg ohne Meldung ein ("menue"), wie oben bei „Als App installieren“.
    await app(`a.appZurProbe({ weg: "menue" })`);
    await schlaf(1500);
    pruefe((await kasten()) === null, "vor Ende der Wartezeit auf die Meldung des Browsers: noch kein Tipp");
    await app(`a.appZurProbe({ weg: "menue", wartenMs: 0 })`);
    pruefe(await bis(`document.getElementById("app-dialog")?.dataset.art === "tipp"`, 4000), "danach, ohne Meldung des Browsers, kommt der Tipp von selbst");
    let k = await kasten();
    pruefe(!!k && k.ansicht === "tipp" && /Für Eltern/i.test(k.text) && k.text.includes("Tipp zum Browser")
      && k.text.includes("In Chrome oder Firefox läuft das Spiel auf diesem Gerät oft flüssiger und lässt sich als App installieren.")
      && gleich(k.knoepfe, ["verstanden"]) && k.text.includes("Verstanden") && k.fokus === "verstanden" && !/https?:|Store|Play/.test(k.text),
      `an Eltern, ein Satz, nur „Verstanden“, kein Link (${k?.text.replace(/\n+/g, " | ")})`);
    // Mit Dienst nennt der Satz die Karte zum Weiterspielen, ohne bleibt es bei der Tatsache (kein „beginnt neu“).
    const mitDienst = await werten(`${MODUL("abgleich-ablage")}.then((a) => a.dienstDa())`);
    const speicherOk = (t) => t.includes("Der Spielstand bleibt in diesem Browser.") && !/beginnt|neu\b/.test(t)
      && (mitDienst ? t.includes("Mit „Online“ und der Karte zum Weiterspielen nehmen Sie ihn mit") : true);
    pruefe(!!k && speicherOk(k.text), mitDienst ? "dazu, dass der Spielstand in diesem Browser bleibt und wie er mit der Karte zum Weiterspielen mitkommt"
      : "dazu, dass der Spielstand in diesem Browser bleibt (Bau ohne Dienst: keine Karte, kein „beginnt neu“)");
    pruefe(!!k && k.bild && k.wolf && k.passt, "Bild vor Wort (Tablet mit Browserfenster und der Wolf), der Kasten passt ganz auf den Schirm");
    pruefe((await speicher(EINST))?.browserTippGezeigt === true && (await speicher(EINST))?.appGefragt !== true, "gemerkt, sobald er da ist (browserTippGezeigt); das App-Angebot bleibt unberuehrt");
    await bildschirm("11a-browser-tipp-tablet");
    cdp("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
    await schlaf(400);
    pruefe((await kasten())?.passt, "auch auf dem Handy quer (844 × 390) passt der Kasten ganz auf den Schirm");
    await bildschirm("11c-browser-tipp-handy-quer");
    cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
    await schlaf(400);
    await knopfImKasten("verstanden");
    pruefe((await kasten()) === null && await werten(`messhaken.input.enabled`), "„Verstanden“ schliesst, das Menue nimmt wieder Eingaben an");
    pruefe(await neuLaden(), "neu geladen");
    await app(`a.appZurProbe({ weg: "menue", wartenMs: 0 })`);
    await schlaf(2000);
    pruefe((await kasten()) === null, "nach dem Neuladen: kein Tipp mehr");
    // Unter „Für Erwachsene" steht er dauerhaft: im Kasten von „Als App installieren", an Stelle des Hinweises aufs Menue.
    await kachelKlick("einstellungen"); await kachelKlick("erwachsene");
    for (const z of String((await aufgabe()).zahl)) await druck(`Digit${z}`);
    await druck("Enter");
    pruefe((await seite()) === "erwachsene" && (await knopfNamen0()).includes("app"), "„Für Erwachsene“: die Kachel „Als App installieren“ ist da");
    await kachelKlick("app");
    k = await kasten();
    pruefe(k?.art === "eltern" && k.text.includes("Anderer Browser") && k.text.includes("In Chrome oder Firefox läuft das Spiel auf diesem Gerät oft flüssiger")
      && !/im Menü/.test(k.text) && gleich(k.knoepfe, ["nein"]) && k.passt && speicherOk(k.text),
      `dort der Abschnitt „Anderer Browser“, kein Hinweis aufs Menue des Browsers, nur „Zurück“ (${k?.text.replace(/\n+/g, " | ")})`);
    await bildschirm("11b-erwachsene-anderer-browser");
    await druck("Escape");
    pruefe((await kasten()) === null && (await seite()) === "erwachsene", "Esc schliesst");
    await druck("Escape"); await druck("Escape");

    // Chrome mit seinen Marken und der Meldung des Browsers: das App-Angebot, kein Tipp.
    await werten(`${MODUL("einstellungen")}.then((e) => e.einstellen({ appGefragt: false, browserTippGezeigt: false }))`);
    pruefe(await tabletMit(CHROME_UA, ["Google Chrome", "Chromium", "Not_A Brand"]) && await app(`a.browserArt()`) === "gut", "Tablet mit Chrome: als gut erkannt");
    await app(`a.appZurProbe({ weg: "menue", wartenMs: 0 })`);
    await schlaf(2000);
    pruefe((await kasten()) === null, "Chrome ohne Meldung des Browsers: kein Tipp");
    await werten(`(() => { const e = new Event("beforeinstallprompt", { cancelable: true });
      e.prompt = () => Promise.resolve(); e.userChoice = Promise.resolve({ outcome: "dismissed" }); dispatchEvent(e); })()`);
    await app(`a.appZurProbe({ wartenMs: 0, offline: true })`);
    pruefe(await bis(`document.getElementById("app-dialog")?.dataset.art === "angebot"`, 4000), "Chrome mit Meldung: das App-Angebot kommt, an Stelle des Tipps");
    await druck("Escape");
    pruefe((await kasten()) === null && (await speicher(EINST))?.browserTippGezeigt === false, "Esc schliesst; der Tipp ist nicht als gezeigt gemerkt");

    // Family Link (ADR 0105): auf Android unter „Für Erwachsene“ im Kasten „Als App installieren“ ein eigener Knopf,
    // dahinter drei Schritte fuer Eltern. Nicht im Angebot von selbst (oben: nur „Später“ und „Installieren“).
    await kachelKlick("einstellungen"); await kachelKlick("erwachsene");
    for (const z of String((await aufgabe()).zahl)) await druck(`Digit${z}`);
    await druck("Enter");
    pruefe((await seite()) === "erwachsene" && await app(`a.android()`), "Tablet mit Chrome: als Android erkannt, „Für Erwachsene“ steht");
    await kachelKlick("app");
    k = await kasten();
    pruefe(k?.art === "eltern" && gleich(k.knoepfe, ["familylink", "nein", "ja"]) && k.fokus === "ja" && k.text.includes("Family Link") && k.passt,
      `auf Android: „Family Link“ neben „Zurück“ und „Installieren“, die Wahl bleibt auf „Installieren“ (${k?.knoepfe?.join(", ")})`);
    await bildschirm("11d-als-app-android");
    await druck("ArrowLeft"); await druck("ArrowLeft");
    pruefe(await werten(`document.activeElement?.dataset?.app`) === "familylink", "Pfeil links, links: die Wahl auf „Family Link“");
    await druck("Enter");
    k = await kasten();
    const FL = await werten(`${MODUL("app-dialog")}.then((d) => d.FAMILY_LINK)`);
    pruefe(k?.ansicht === "familylink" && /Für Eltern/i.test(k.text) && k.text.includes("Mit Google Family Link")
      && k.text.includes("Auf Android läuft die App in Chrome. Ist Chrome gesperrt, startet auch das Spiel nicht.")
      && k.text.includes("In Family Link bei Ihrem Kind Chrome erlauben.")
      && k.text.includes("Unter „Google Chrome und Web“ „Nur genehmigte Websites erlauben“ wählen.")
      && k.text.includes("games.fehntjer-woelfe.de als genehmigte Website hinzufügen.")
      && k.text.includes("statt der Adresse nur fehntjer-woelfe eintragen") && FL.schritte.length === 3,
      `Enter: der Hinweis mit drei Schritten und dem Ausweg ueber die Domain (${k?.text.replace(/\n+/g, " | ")})`);
    pruefe(!!k && !/https?:|github|Store|Play|\(/i.test(k.text) && !k.text.includes("Geführter Zugriff") && !k.text.includes("App anheften"),
      "kein Link, kein GitHub, kein Store, keine Klammern; der Satz zum Anheften steht nur in der Frage");
    pruefe(!!k && gleich(k.knoepfe, ["zurueck"]) && k.fokus === "zurueck" && k.bild && k.wolf && k.passt,
      "nur „Zurück“, gewaehlt; Bild vor Wort (Handy mit der Einstellung und dem Spiel, der Wolf); passt ganz auf den Schirm (1280 × 800)");
    await bildschirm("11e-family-link-1280x800");
    for (const [b, h, quer] of [[844, 390, true], [390, 844, false]]) {
      cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: 1, mobile: true,
        screenOrientation: quer ? { type: "landscapePrimary", angle: 90 } : { type: "portraitPrimary", angle: 0 } });
      await schlaf(500);
      const kk = await kasten();
      pruefe(kk?.ansicht === "familylink" && kk.passt, `Family Link auf ${b} × ${h}: der Kasten passt ganz auf den Schirm, nichts abgeschnitten`);
      await bildschirm(`11f-family-link-${b}x${h}`);
    }
    cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
    await schlaf(400);
    await druck("Escape");
    k = await kasten();
    pruefe(k?.ansicht === "frage" && k.fokus === "familylink" && (await seite()) === "erwachsene", "Esc im Hinweis: zurueck zur Frage, die Wahl auf „Family Link“");
    for (const [b, h, quer] of [[844, 390, true], [390, 844, false]]) {
      cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: 1, mobile: true,
        screenOrientation: quer ? { type: "landscapePrimary", angle: 90 } : { type: "portraitPrimary", angle: 0 } });
      await schlaf(500);
      const kk = await kasten();
      pruefe(kk?.ansicht === "frage" && gleich(kk.knoepfe, ["familylink", "nein", "ja"]) && kk.passt,
        `die Frage mit drei Knoepfen auf ${b} × ${h}: der Kasten passt ganz auf den Schirm`);
      await bildschirm(`11g-als-app-android-${b}x${h}`);
    }
    cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
    await schlaf(400);
    await druck("Enter");
    await knopfImKasten("zurueck");
    k = await kasten();
    pruefe(k?.ansicht === "frage" && k.fokus === "familylink", "„Zurück“ im Hinweis (angetippt): ebenfalls zurueck zur Frage");
    await druck("Escape");
    pruefe((await kasten()) === null && (await seite()) === "erwachsene" && (await speicher(EINST))?.appGefragt !== true,
      "Esc in der Frage schliesst; „Für Erwachsene“ bleibt, keine Antwort gemerkt");
    await druck("Escape"); await druck("Escape");

    // Aufraeumen: Browser wie vorher, Einstellungen wie vorher.
    await app(`a.appZurProbe({})`);
    cdp("Emulation.setUserAgentOverride", { userAgent: "" });
    cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
    cdp("Emulation.clearDeviceMetricsOverride", {});
    await werten(einstVorher === null ? `localStorage.removeItem(${jsWert(EINST)})` : `localStorage.setItem(${jsWert(EINST)}, ${jsWert(einstVorher)})`);
    await neuLaden();
    pruefe(await werten(`navigator.userAgent.includes("HeadlessChrome") && navigator.userAgentData.brands.some((b) => b.brand === "Google Chrome")`)
      && (await kasten()) === null, "danach wieder der Browser der Pruefung, ohne Kasten");
  }

  console.log("3. Die Pause veraendert den Lauf nicht (ADR 0069)");
  /*
   * Zweimal dasselbe Stueck Spiel, Bild fuer Bild selbst getaktet wie in
   * bestenliste-spiel-pruefen.mjs: gleicher Startwert, je Bild des Levels
   * dieselben Tasten und dieselbe Bildlaenge. Beim zweiten Mal geht in der
   * Mitte die Pause auf, und 150 Bilder vergehen, in denen Tasten gedrueckt
   * sind. Danach muss die Welt dieselbe sein - sonst haette die Pause die
   * Uhr, die Physik oder den Zufall bewegt.
   */
  await werten(`messhaken.scene.getScenes(true)[0].scene.start("probe", { level: ${jsWert(erstes.name)} })`);
  await bis(`g.scene.isActive("probe") && s.wolf?.body && s.uhr > 0.2`, 20000);
  const stueck = (mitPause) => werten(`(async () => {
    const g = messhaken, s = g.scene.getScene("probe");
    globalThis.__naechsterStartwert = 4711;
    await new Promise((fertig) => { globalThis.__nachCreate = () => { delete globalThis.__nachCreate; s.schleifeSchlafen();
      s.physics.world._elapsed = 0; fertig(); }; s.scene.restart(); });
    delete globalThis.__naechsterStartwert;
    const kb = s.input.keyboard, K = [kb.addKey("LEFT"), kb.addKey("RIGHT"), kb.addKey("SPACE"), kb.addKey("DOWN"), kb.addKey("X")];
    let n = 0, t = g.loop.time, gesperrt = null, pausenBilder = 0, inPause = false;
    const zaehlen = () => { n++; };
    s.events.on("preupdate", zaehlen);
    const maske = (i) => (i % 260 < 18 ? 1 : 2) | (i % 50 < 13 ? 4 : 0) | (i % 170 === 90 ? 16 : 0);
    const laenge = (i) => i % 89 === 40 ? 37.3 : 1000 / 60 + ((i * 7919) % 11 - 5) * 0.4;
    for (let schritt = 0; n < 700 && schritt < 2000; schritt++) {
      if (${mitPause} && n === 350 && pausenBilder === 0) {
        gesperrt = s.pauseErlaubt();
        // Die Pruefung taktet selbst (Schleife schlaeft) - dann sperrt pauseErlaubt. Hier gibt sie sich kurz als wach aus.
        s.schleifeSchlaeft = false; const auf = s.pauseOeffnen(); s.schleifeSchlaeft = true;
        if (!auf) { s.schleifeWecken(); return { fehler: "Pause ging nicht auf" }; }
        inPause = true;
      }
      // Phaser haelt die Szene zu Beginn des naechsten Bildes an - ab da zaehlen die Bilder der Pause.
      const imSpiel = !inPause;
      const m = imSpiel ? maske(n) : 31;
      K.forEach((k, b) => { k.isDown = !!(m & (1 << b)); });
      const d = imSpiel ? laenge(n) : 16.7;
      t += d;
      g.step(t, d);
      if (!imSpiel && ++pausenBilder === 150) {
        if (!g.scene.isActive("pause") || g.scene.isActive("probe")) { s.schleifeWecken(); return { fehler: "keine Pause zu sehen" }; }
        g.scene.getScene("pause").waehlen("weiter"); inPause = false;
      }
    }
    s.events.off("preupdate", zaehlen);
    K.forEach((k) => { k.isDown = false; });
    const r = { summe: s.zustandsPruefsumme(), uhr: s.uhr, x: Math.round(s.wolf.x), bilder: n, pausenBilder, gesperrt };
    s.schleifeWecken();
    return r;
  })()`, 120000);
  const ohne = await stueck(false), mit = await stueck(true);
  if (mit.fehler || ohne.fehler) console.log(mit.fehler ?? ohne.fehler);
  pruefe(mit.gesperrt === false, "waehrend sich das Spiel selbst taktet (Bot, Messung, Nachspielen), geht keine Pause auf");
  pruefe(mit.pausenBilder >= 150 && ohne.bilder === mit.bilder, `${mit.pausenBilder} Bilder Pause, beide Laeufe ${mit.bilder} Bilder im Level (Wolf bis x ${mit.x})`);
  pruefe(ohne.summe === mit.summe && ohne.uhr === mit.uhr, `mit und ohne Pause dieselbe Welt: ${mit.summe} / ${ohne.summe}, Uhr ${mit.uhr} / ${ohne.uhr}`);

  // Geht das Spiel in den Hintergrund (Anruf, anderer Tab), haelt es an.
  await bis(`g.scene.isActive("probe") && s.uhr > 0.2`);
  await werten(`(() => { messhaken.events.emit("hidden"); messhaken.events.emit("visible"); })()`);
  pruefe(await bis(PAUSE()), "verschwindet die Seite, geht die Pause auf");
  await druck("Enter");
  pruefe(await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause")`), "Enter auf „Weiter“ spielt weiter");

  console.log("4. Finger-Knoepfe auf einem 120-Hz-Schirm (Testrunde 2)");
  /*
   * Auf 120 Hz rechnet das Level nur jedes zweite Bild (spiel/fluessig.ts). Die Finger-Befehle
   * gelten nur im Bild des Aufsetzens; lag das auf einem Bild ohne Rechenschritt, gingen ↻ und ?
   * verloren. Hier taktet die Pruefung selbst, 8,33 ms je Bild, und setzt einen Finger einmal auf
   * ein Bild ohne und einmal auf eins mit Rechenschritt. Jeder Tipp muss wirken, vor dem Tor und am Ziel.
   * Der Finger ist ein Zeiger des Spiels, gedrueckt fuer zwei Bilder - so liest TouchKnoepfe ihn auch.
   */
  // Erst wenn das neue Level gebaut ist (Pruefhaken in szene-probe.ts); vorher passte die Bedingung noch aufs alte.
  const levelFrisch = async (name = erstes.name) => {
    await werten(`(() => { globalThis.__levelNeu = false; globalThis.__nachCreate = () => { delete globalThis.__nachCreate; globalThis.__levelNeu = true; };
      (messhaken.scene.getScenes(true)[0] ?? messhaken.scene.getScene("probe")).scene.start("probe", { level: ${jsWert(name)} }); })()`);
    return bis(`globalThis.__levelNeu && g.scene.isActive("probe") && !g.scene.isActive("pause") && s.levelName === ${jsWert(name)} && s.wolf?.body && s.uhr > 0.2`, 20000);
  };
  const tippen120 = (was, mitSchritt) => werten(`(() => {
    const g = messhaken, s = g.scene.getScene("probe"), welt = s.physics.world;
    const k = s.touchKnoepfe.knoepfe.find((k) => k.was === ${jsWert(was)});
    if (!k?.bild.visible) return { fehler: "Knopf ${was} nicht zu sehen" };
    const p = g.input.pointers.find((p) => p.id > 0) ?? g.input.addPointer(1)[0];
    s.schleifeSchlafen();
    let t = g.loop.time, neu = false;
    const d = 1000 / 120, bild = () => { t += d; g.step(t, d); };
    s.events.once("shutdown", () => { neu = true; });
    const vorher = s.auftragBis;
    // Bis zum naechsten Bild mit Rechenschritt; danach wechseln Bilder ohne und mit Schritt ab.
    // stepsLastFrame ist nach dem Bild schon wieder 0; einen Schritt verraet der Zeitrest, der faellt.
    const schritt = () => { const rest = welt._elapsed; bild(); return welt._elapsed < rest + d - 0.01; };
    for (let i = 0; i < 8; i++) if (schritt()) break;
    if (${mitSchritt}) bild();
    // ☰ oeffnet die Pause nur, wenn das Spiel nicht selbst getaktet wird; hier gibt es sich kurz als wach aus.
    s.schleifeSchlaeft = false;
    // Ein Finger zaehlt nur, wenn ihn auch der Browser fuehrt (fingerLiegt, spiel/eingabe-quellen.ts):
    // Ein touchstart nur fuers Fenster melden, ohne Aufsteigen - Phasers Hoerer bekommen es nicht.
    const finger = new Touch({ identifier: 77, target: document.body });
    const melden = (art, liegt) => document.dispatchEvent(new TouchEvent(art, { touches: liegt ? [finger] : [], changedTouches: [finger] }));
    melden("touchstart", true);
    p.wasTouch = true; p.isDown = true; p.identifier = 77; p.position.set(k.x, k.y);
    const ohneSchritt = !schritt();
    bild();
    p.isDown = false;
    melden("touchend", false);
    for (let i = 0; i < 6; i++) bild();
    s.schleifeSchlaeft = true;
    const r = { ohneSchritt, neu, pause: g.scene.isActive("pause"), // Die Auswahl laedt nach dem Wechsel noch; Status 1 bis 5 heisst: sie ist unterwegs oder laeuft.
      auswahl: g.scene.getScene("auswahl").sys.settings.status,
      probe: g.scene.isActive("probe"),
      level: s.levelName, auftrag: s.auftragBis > vorher };
    s.schleifeWecken();
    return r;
  })()`);
  const zumZiel = async () => {
    await levelFrisch();
    await werten(`(() => { const s = messhaken.scene.getScene("probe");
      s.gefuellt = 99; s.getreten = s.level.BAELLE.length; s.wolf.setPosition(s.level.STADION.x * 48 + 170, 13 * 48 - 60); })()`);
    const da = await bis(`s.geschafft && s.touchKnoepfe.knoepfe.find((k) => k.was === "weiter").bild.visible`, 10000);
    if (!da) console.log("    am Ziel nicht bereit:", await werten(`(() => { const g = messhaken, s = g.scene.getScene("probe"), t = s.touchKnoepfe;
      return JSON.stringify({ szenen: g.scene.getScenes(true).map((x) => x.sys.settings.key), level: s.levelName, geschafft: s.geschafft,
        x: Math.round(s.wolf?.x ?? -1), sichtbar: t?.sichtbar, weiter: t?.knoepfe.find((k) => k.was === "weiter")?.bild.visible }); })()`));
    return da;
  };
  /** Zweimal tippen, einmal auf ein Bild ohne, einmal auf eins mit Rechenschritt; jedes Mal muss es wirken. */
  const zweimal = async (text, was, wirkt, vor, nach) => {
    const r = [];
    for (const mitSchritt of [false, true]) {
      const bereit = await vor();
      const e = bereit === false ? { fehler: "nicht bereit" } : await tippen120(was, mitSchritt);
      r.push(e);
      if (nach) await nach();
    }
    const fehler = r.find((e) => e.fehler)?.fehler;
    pruefe(!fehler && r[0].ohneSchritt && !r[1].ohneSchritt && r.every(wirkt),
      `120 Hz: ${text} (Bild ohne Schritt: ${fehler ?? (wirkt(r[0]) ? "wirkt" : "wirkt NICHT")}, mit Schritt: ${fehler ?? (wirkt(r[1]) ? "wirkt" : "wirkt NICHT")})`);
  };
  await levelFrisch();
  cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await fingerAuf(640, 150);
  pruefe(await bis(`s.touchKnoepfe.sichtbar`), "ein Finger im Level: die Knoepfe sind da");
  const imLevel = () => bis(`g.scene.isActive("probe") && !g.scene.isActive("pause") && s.wolf?.body && s.uhr > 0.2 && s.touchKnoepfe.sichtbar`, 20000);
  await zweimal("? zeigt den Auftrag", "auftrag", (e) => e.auftrag && !e.neu, imLevel);
  // Allein fragt ↻ erst (Testrunde 01.01.2027): Die Pause geht auf, "Nochmal" ist gewaehlt.
  await zweimal("↻ fragt erst: die Pause geht auf, das Level laeuft weiter", "nochmal", (e) => e.pause && !e.neu, imLevel, async () => {
    const wahl = await werten(`(() => { const p = messhaken.scene.getScene("pause"); return p.knoepfe[p.wahl]?.name ?? null; })()`);
    pruefe(wahl === "nochmal", `in der Pause nach ↻ ist „Nochmal“ gewaehlt (${wahl})`);
    await werten(`messhaken.scene.getScene("pause")?.waehlen?.("weiter")`);
    await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause")`);
  });
  {
    await imLevel();
    await tippen120("nochmal", true);
    await werten(`(() => { globalThis.__levelNeu = false; globalThis.__nachCreate = () => { delete globalThis.__nachCreate; globalThis.__levelNeu = true; };
      messhaken.scene.getScene("pause").waehlen("nochmal"); })()`);
    pruefe(await bis(`globalThis.__levelNeu && g.scene.isActive("probe") && !g.scene.isActive("pause") && s.levelName === ${jsWert(erstes.name)}`, 20000),
      "„Nochmal“ in dieser Pause faengt das Level neu an");
  }
  await zweimal("☰ oeffnet die Pause", "auswahl", (e) => e.pause, imLevel, async () => {
    await werten(`messhaken.scene.getScene("pause")?.waehlen?.("weiter")`);
    await bis(`g.scene.isActive("probe") && !g.scene.isActive("pause")`);
  });
  await zweimal("am Ziel fuehrt ▶▶ ins naechste Level", "weiter", (e) => e.neu && e.level === zweites.name, zumZiel);
  await zweimal("am Ziel faengt ↻ das Level neu an", "nochmal", (e) => e.neu && e.level === erstes.name, zumZiel);
  await zweimal("am Ziel fuehrt ☰ zur Levelauswahl", "auswahl", (e) => e.neu && !e.probe && e.auswahl >= 1 && e.auswahl <= 5, zumZiel);
  cdp("Emulation.setTouchEmulationEnabled", { enabled: false });
} finally { await schliessen(); }
console.log(rot ? `ROT: ${rot}` : "GRUEN: Menue, Einstellungen und Elternschranke stimmen.");
process.exit(rot ? 1 : 0);
