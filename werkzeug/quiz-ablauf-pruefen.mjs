#!/usr/bin/env node
/**
 * DAS BONUS-QUIZ IM BROWSER (ADR 0087) - vom Ziel bis zum Bonus.
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5330/ node werkzeug/quiz-ablauf-pruefen.mjs [--port 9871] [--fotos <ordner>]
 *
 *   1. Allein geschafft: "Bonus holen?" steht unter der Tafel, nichts deckt sich.
 *   2. B oeffnet das Quiz, das Level haelt an. Ohne Klasse fragt es das Kind nicht: Der
 *      Start sagt "Frag deine Eltern", bis dahin gilt Klasse 1, gemerkt wird nichts.
 *      Die Klasse aendern geht nur durch die Elternschranke (ADR 0087, Nachtrag
 *      „Klasse“): "Klasse ändern" zeigt keine Klassen, Enter heisst "Zurück", eine
 *      falsche Zahl fuehrt zurueck, ohne etwas zu aendern.
 *   3. Fuenf Fragen: richtig mit Taste und Klick, eine daneben ("Fast! So geht's:",
 *      kein "Falsch"), Ergebnis mit "+N Bonus". Der Bonus steht im Bonuskonto und
 *      am Zaehler; Enter auf "Fertig" rutscht nicht ins naechste Level.
 *   4. Aufhoeren mit Esc: kein Bonus, die Runde zaehlt nicht, der Knopf kommt wieder.
 *   5. Nach zehn Bonusrunden am Tag: "Quiz üben?", Ueben ohne Punkte.
 *   6. Ein Lauf ohne Punkte: kein Bonus, Ueben geht trotzdem. Die Klasse dieses Profils
 *      stellt die richtige Zahl der Schranke ein (mit der Tastatur).
 *   7. Zu zweit: kein Knopf. Quiz aus (Elternbereich): kein Knopf.
 *   8. Mit dem Finger: Knopf neben ▶▶, keine Taste genannt, Antippen oeffnet.
 *   9. Menue: Klasse in den Einstellungen, nur durch die Schranke (falsch, richtig), im Elternbereich je Profil Klasse,
 *      Jugend, Fragen und die Woche; Quiz an und aus. Vorschule und G-Jugend:
 *      nur Mathe, die Fragenwahl grau mit Hinweis.
 *  10. Mit --fotos: die Ansichten auf Tablet (1280 x 800) und Handy quer (844 x 390),
 *      und bei beiden: kein Text ueber dem Rand seiner Tafel oder seines Knopfs.
 *
 * Exit 0 gruen, 1 rot.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { bonusFuer } from "../src/logik/quiz.ts";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9871)), FOTOS = arg("--fotos", null);
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

const { werten, ws } = await messChrome({ url: SPIEL_URL, level: "probe", port: PORT });
let nr = 1e6;
const cdp = (method, params) => new Promise((r) => {
  const i = ++nr;
  const h = (e) => { const n = JSON.parse(e.data); if (n.id === i) { ws.removeEventListener("message", h); r(n.result); } };
  ws.addEventListener("message", h);
  ws.send(JSON.stringify({ id: i, method, params }));
});
const P = `messhaken.scene.getScene("probe")`, Q = `messhaken.scene.getScene("quiz")`, M = `messhaken.scene.getScene("menue")`;
const frage = (js) => werten(`(() => { const g = messhaken, s = ${P}, q = ${Q}, m = ${M}; return (${js}); })()`);
const bis = async (js, frist = 8000) => {
  const ab = Date.now();
  while (Date.now() - ab < frist) { if (await frage(js)) return true; await schlaf(50); }
  return false;
};
/** Ein Modul des Spiels, dieselbe Instanz wie im Spiel. */
const MOD = (pfad) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes("/${pfad}.ts")) ?? "/${pfad}.ts")`;
const mit = (pfad, js) => werten(`${MOD(pfad)}.then((x) => (${js}))`);

const TASTEN = { Enter: [13, "Enter"], Escape: [27, "Escape"], KeyB: [66, "b"], ArrowRight: [39, "ArrowRight"], KeyL: [76, "l"],
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => [`Digit${d}`, [48 + d, String(d)]])) };
const taste = async (code, art) => { const [vk, key] = TASTEN[code]; await cdp("Input.dispatchKeyEvent", { type: art, code, key, windowsVirtualKeyCode: vk }); };
const druck = async (code, halten = 90) => { await taste(code, "keyDown"); await schlaf(halten); await taste(code, "keyUp"); await schlaf(120); };
/** Wo ein Punkt der Buehne (1280 breit, mittig) auf der Seite liegt. `fest`: ohne Buehnenversatz (scrollFactor 0 im Level). */
const seitenPunkt = (x, y, fest = false) => werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(), b = messhaken.scale.width;
  const lx = ${x} + (${fest} ? 0 : (b - 1280) / 2); return { x: r.left + lx * r.width / b, y: r.top + ${y} * r.height / messhaken.scale.height }; })()`);
const klick = async (x, y, fest = false) => {
  const p = await seitenPunkt(x, y, fest);
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
    await cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 }); await schlaf(60);
  }
  await schlaf(120);
};
const tippen = async (x, y, fest = false) => {
  const p = await seitenPunkt(x, y, fest);
  await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] }); await schlaf(80);
  await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await schlaf(150);
};
const quizKlick = async (name) => {
  const k = await frage(`(() => { const k = q.knoepfe.find((k) => k.name === ${jsWert(name)}); return k && { x: k.x, y: k.y }; })()`);
  if (k) await klick(k.x, k.y);
  return !!k;
};
const menueKlick = async (name) => {
  const k = await frage(`(() => { const k = m.knoepfe.find((k) => k.name === ${jsWert(name)}); return k && { x: k.x, y: k.y }; })()`);
  if (k) await klick(k.x, k.y);
  return !!k;
};
/** Die Zahl der Elternschranke in der Quiz-Szene (q) oder im Menue (m): richtig oder eine andere. */
const schrankeZahl = async (szene, gut) => {
  const z = await frage(`${szene}.aufgabe.zahl`);
  return String(gut ? z : z === 9999 ? 1000 : z + 1);
};
/** Die Zahl mit Klicks auf die Ziffern eingeben und "OK" klicken. */
const schrankeKlicken = async (szene, gut) => {
  const klickeIn = szene === "q" ? quizKlick : menueKlick;
  for (const d of await schrankeZahl(szene, gut)) await klickeIn(`ziffer-${d}`);
  await klickeIn("pruefen");
};
const klasseJetzt = () => mit("spiel/quiz-ablage", "x.quizStand().klasse");
const quizText = (name) => frage(`q.ebene.list.find((o) => o.name === ${jsWert(name)})?.text ?? null`);
const quizTexte = () => frage(`q.ebene.list.filter((o) => typeof o.text === "string").map((o) => o.text)`);
const punkte = () => mit("spiel/fanshop-ablage", "x.punkte()");
const bonusRundenHeute = () => werten(`Promise.all([${MOD("spiel/fanshop-ablage")}, ${MOD("logik/fanshop")}, ${MOD("spiel/quiz-ablage")}])
  .then(([f, l, q]) => l.bonusRunden(f.fanshopStand(), q.geltenderTagJetzt()))`);

/** Neu ins Level (allein oder zu zweit) und durchs Tor: Pokal voll, Wolf vor dem Tor, ein Stueck nach rechts. */
async function insZiel(spieler = 1) {
  // Das Menue (Abschnitt 9) liefe sonst ueber dem Level weiter.
  await frage(`(() => { for (const n of ["menue", "quiz"]) if (g.scene.isActive(n) || g.scene.isPaused(n)) g.scene.stop(n);
    s.scene.start("probe", { level: "probe", spieler: ${spieler} }); })()`);
  await schlaf(400);
  await bis(`s.sys.isActive() && s.wolf?.active && s.uhr > 0.3`, 15000);
  await frage(`(() => { s.gefuellt = 999; s.getreten = 999;
    // Zu zweit laeuft Spieler 2 (Pfeile) durchs Tor, Spieler 1 bleibt kurz davor in Sichtweite.
    for (const [i, z] of s.woelfe.entries()) {
      z.wolf.setPosition(48 * s.level.STADION.x + (${spieler} === 1 ? 100 : i === 0 ? -40 : 120), z.wolf.y - 160); z.wolf.body.setVelocity(0, 0); } })()`);
  await schlaf(spieler === 1 ? 900 : 1500);
  await taste("ArrowRight", "keyDown"); await schlaf(900); await taste("ArrowRight", "keyUp");
  return bis(`s.geschafft`, 4000);
}
/** Eine ganze Runde beantworten: `muster` je Frage richtig (true) oder daneben. */
async function runde(muster) {
  for (const [i, gut] of muster.entries()) {
    await bis(`q.seite === "frage" && q.nr === ${i}`, 3000);
    await frage(`q.antworten(${gut ? "q.fragen[q.nr].richtig" : "(q.fragen[q.nr].richtig + 1) % 3"})`);
    if (gut) await frage(`q.knoepfe.find((k) => k.name.startsWith("antwort-")).tun()`);
    else { await bis(`q.seite === "loesung"`, 2000); await frage(`q.knoepfe.find((k) => k.name === "weiter").tun()`); }
  }
  return bis(`q.seite === "ergebnis"`, 3000);
}

/** Texte, die ueber ihren Rahmen laufen: in der Quiz-Szene die Tafel, in Knoepfen der Knopf. Leer heisst gut. */
const UEBERLAUF = (szene, tafel) => `(() => { const z = ${szene}, aus = [];
  for (const o of z.ebene.list) {
    // Die Tastenzeile unter der Tafel (Menue, y 690) gehoert nicht zur Tafel.
    if (typeof o.text !== "string" || !o.text || !o.visible || o.y > 660) continue;
    const b = o.getBounds();
    if (b.left < ${tafel.l} || b.right > ${tafel.r} || b.top < ${tafel.o} || b.bottom > ${tafel.u}) aus.push("Tafel: " + o.text.replace(/\\n/g, " "));
    for (const k of z.knoepfe) { const r = k.rahmen; if (!r.displayWidth) continue;
      if (Math.abs(o.x - r.x) < r.displayWidth / 2 && Math.abs(o.y - r.y) < r.displayHeight / 2 && o.displayWidth > r.displayWidth - 8 && !k.name.startsWith("aufhoeren"))
        aus.push(k.name + ": " + o.text.replace(/\\n/g, " ")); }
  }
  return aus; })()`;
const randFrei = async (text) => { const aus = await frage(UEBERLAUF(M, MENUE_TAFEL)); pruefe(aus.length === 0, `${text}${aus.length ? ` (${aus.join(" | ")})` : ""}`); };
const QUIZ_TAFEL = { l: 80, r: 1200, o: 64, u: 680 }, MENUE_TAFEL = { l: 140, r: 1140, o: 94, u: 650 };

await werten(`void (globalThis.seitenFehler = [], addEventListener("error", (e) => seitenFehler.push(String(e.message))))`);
await werten(`localStorage.clear()`);

console.log("1. Allein geschafft: der Knopf");
let laufPunkte = 0;
{
  const vorher = await punkte();
  pruefe(await insZiel(), "allein durchs Tor: geschafft");
  laufPunkte = (await punkte()) - vorher;
  pruefe(await bis(`!!s.bonusKnopf && s.bonusKnopf.ding.visible`, 2000), "neben „Weiter“ steht ein Knopf");
  pruefe(await frage(`s.bonusKnopf?.wort`) === "Bonus holen?", `er heisst „Bonus holen?“ (der Lauf brachte ${laufPunkte} Punkte)`);
  const frei = await frage(`(() => { const k = s.bonusKnopf.ding.getBounds(), t = s.ausText.getBounds();
    return k.top > t.bottom && k.left >= 0 && k.right <= s.scale.width && k.bottom <= s.scale.height; })()`);
  pruefe(frei, "er steht unter der Tafel „Geschafft!“ und ganz im Bild");
  pruefe(await frage(`s.ausText.text.includes("Enter")`), "Weiter, Nochmal und Levelauswahl stehen wie immer da");
}

console.log("2. B oeffnet das Quiz; die Klasse stellen Erwachsene ein");
{
  await druck("KeyB");
  pruefe(await bis(`g.scene.isActive("quiz") && g.scene.isPaused("probe")`, 3000), "B: das Quiz ist offen, das Level steht still");
  pruefe(await frage(`q.seite`) === "start", "ohne Klasse fragt es das Kind nicht: gleich der Start");
  pruefe(await quizText("klasse-offen") === "Frag deine Eltern, in welche Klasse du gehst. Bis dahin gilt Klasse 1.",
    "darunter: „Frag deine Eltern, in welche Klasse du gehst. Bis dahin gilt Klasse 1.“");
  pruefe(await klasseJetzt() === null, "vorlaeufig Klasse 1, gemerkt wird nichts");
  pruefe(await quizText("rest") === "Heute noch 10 Bonusrunden", "„Heute noch 10 Bonusrunden“ mit zehn Sternen");
  pruefe(await frage(`q.knoepfe[q.wahl].name`) === "los", "vorgewaehlt ist „Los!“");

  // Ohne Schranke kein Weg zur Klasse: weder Klick noch Taste.
  await quizKlick("klasse");
  pruefe(await frage(`q.seite`) === "klassefrage" && await quizText("frag-eltern") === "Die Klasse stellen deine Eltern ein. Frag sie kurz.",
    "„Klasse ändern“: zuerst „Die Klasse stellen deine Eltern ein. Frag sie kurz.“");
  pruefe(await frage(`!q.knoepfe.some((k) => k.name.startsWith("klasse-")) && q.knoepfe.map((k) => k.name).join() === "zurueck,erwachsene"`),
    "dort keine Klassen, nur „Zurück“ und „Für Erwachsene“");
  pruefe(await frage(`q.knoepfe[q.wahl].name`) === "zurueck", "vorgewaehlt ist „Zurück“");
  await druck("Digit1"); await druck("Digit0");
  pruefe(await frage(`q.seite`) === "klassefrage" && await klasseJetzt() === null, "Zifferntasten dort: nichts passiert");
  await druck("Enter");
  pruefe(await frage(`q.seite`) === "start" && await klasseJetzt() === null, "Enter: zurueck zum Start, die Klasse bleibt offen");
  await quizKlick("klasse");
  await quizKlick("erwachsene");
  pruefe(await frage(`q.seite`) === "schranke" && (await quizText("zahlwort"))?.length > 3, "„Für Erwachsene“: die Elternschranke wie im Menue");
  await schrankeKlicken("q", false);
  pruefe(await frage(`q.seite`) === "klassefrage" && await quizText("falsch") === "Das war leider nicht richtig.",
    "falsche Zahl: zurueck, „Das war leider nicht richtig.“");
  pruefe(await klasseJetzt() === null, "die Klasse bleibt offen");
  await quizKlick("erwachsene");
  await druck("Escape");
  pruefe(await frage(`q.seite`) === "klassefrage", "Esc in der Schranke: zurueck zu „Frag deine Eltern“");
  await druck("Escape");
  pruefe(await frage(`q.seite`) === "start" && await frage(`q.knoepfe[q.wahl].name`) === "klasse", "Esc noch einmal: der Start, die Wahl auf der Klasse");
  await frage(`q.fokus(q.knoepfe.findIndex((k) => k.name === "los"))`);
}

console.log("3. Fuenf Fragen");
{
  await druck("Enter");
  pruefe(await bis(`q.seite === "frage" && q.fragen.length === 5`, 2000), "Enter (beim Loslassen): fuenf Fragen, die erste steht da");
  const fr = await frage(`q.fragen.map((f) => ({ fach: f.fach, stufe: f.stufe, n: f.antworten.length, richtig: f.richtig }))`);
  // Ob Fussball dabei sein darf, haengt am Katalog: nur freigegebene Fragen fuer Klasse 1.
  const fussballK1 = await werten(`Promise.all([${MOD("logik/quiz")}, ${MOD("spiel/quiz-ablage")}]).then(([l, a]) => l.fussballFuer(a.KATALOG, 1, a.heute().iso).length)`);
  pruefe(fr.every((f) => (f.fach === "mathe" || (fussballK1 > 0 && f.fach === "fussball")) && f.n === 3 && f.richtig >= 0 && f.richtig < 3),
    fussballK1 > 0 ? `Mathe und freigegebener Fussball (${fussballK1} Fragen fuer Klasse 1), je drei Antworten`
      : "ohne freigegebene Fussballfragen: nur Mathe, je drei Antworten");
  pruefe(fr.every((f) => f.stufe === 1), "alle aus Klasse 1, der vorlaeufigen (noch keine Antworten fuer die Anpassung)");
  pruefe(await frage(`q.knoepfe.filter((k) => k.name.startsWith("antwort-")).every((k) => k.rahmen.displayWidth >= 300 && k.rahmen.displayHeight >= 120)`),
    "drei grosse Antwortknoepfe");
  // Frage 1 richtig mit der Zifferntaste.
  const r0 = await frage(`q.fragen[0].richtig`);
  await druck(`Digit${r0 + 1}`);
  pruefe(await quizText("richtig") === "Richtig!", `Taste ${r0 + 1}: „Richtig!“`);
  pruefe(await bis(`q.nr === 1 && q.seite === "frage"`, 2500), "die naechste Frage kommt von selbst");
  // Frage 2 bis 4 richtig per Klick.
  for (let i = 1; i < 4; i++) {
    const r = await frage(`q.fragen[q.nr].richtig`);
    await quizKlick(`antwort-${r}`);
    await quizKlick(`antwort-${r}`);   // Klick waehrend "Richtig!": sofort weiter
    await bis(`q.nr === ${i + 1}`, 2500);
  }
  pruefe(await frage(`q.nr === 4 && q.ergebnisse.join() === "true,true,true,true"`), "Frage 2 bis 4 richtig per Klick, ein Klick mehr bringt gleich die naechste");
  // Frage 5 daneben.
  const r4 = await frage(`q.fragen[4].richtig`);
  await druck(`Digit${((r4 + 1) % 3) + 1}`);
  pruefe(await bis(`q.seite === "loesung"`, 1500), "daneben: die Seite „So geht's“");
  const texte = await quizTexte();
  pruefe(texte.includes("Fast! So geht's:") && !texte.some((t) => /falsch/i.test(t)), "„Fast! So geht's:“, nirgends „Falsch“");
  pruefe(await quizText("loesung") === await frage(`q.fragen[4].antworten[q.fragen[4].richtig]`), "die richtige Loesung steht gross da");
  pruefe(await frage(`q.ebene.list.every((o) => o.fillColor !== 0xbf0b02 || o === q.knoepfe.find((k) => k.name === "weiter")?.rahmen)`),
    "kein Rot auf der Seite (nur der Ring um den gewaehlten Knopf)");
  const vorher = await punkte();
  await druck("Enter");
  pruefe(await bis(`q.seite === "ergebnis"`, 1500), "Weiter: das Ergebnis");
  const soll = bonusFuer(laufPunkte, 4);
  pruefe(await quizText("titel") === "4 von 5 richtig!", "„4 von 5 richtig!“");
  pruefe(await quizText("bonus") === "Bonus" && await frage(`q.bonus`) === soll, `„+${soll} Bonus“ (4 % je richtige auf ${laufPunkte} Punkte)`);
  pruefe((await punkte()) - vorher === soll, `das Konto hat ${soll} Punkte mehr`);
  pruefe(await bonusRundenHeute() === 1, "im Bonuskonto steht eine Bonusrunde fuer heute");
  pruefe(await quizText("rest") === "Heute noch 9 Bonusrunden", "„Heute noch 9 Bonusrunden“");
  const stand = await mit("spiel/quiz-ablage", "x.quizStand()");
  pruefe(stand.runde === 1 && Object.keys(stand.karten).length > 0 && stand.verlauf === "11110", "Lernkartei und Verlauf haben die fuenf Antworten");
  await druck("Enter", 250);
  pruefe(await bis(`!g.scene.isActive("quiz") && g.scene.isActive("probe") && !g.scene.isPaused("probe")`, 2000), "Fertig (Enter): zurueck am Ziel");
  await schlaf(600);
  pruefe(await frage(`s.levelName === "probe" && s.geschafft`), "die Enter-Taste rutscht nicht ins naechste Level");
  pruefe(await frage(`s.children.list.some((o) => o.name === "bonus-schild" && o.text === "+${soll} Bonus")`), `am Zaehler steht „+${soll} Bonus“`);
  pruefe(await frage(`s.bonusKnopf === null`), "der Knopf ist weg: ein Quiz je Lauf");
}

console.log("4. Aufhoeren zaehlt nicht");
{
  await mit("spiel/quiz-ablage", "x.klasseSetzen(4)");
  pruefe(await insZiel(), "noch einmal geschafft");
  const k = await frage(`({ x: s.bonusKnopf.ding.x, y: s.bonusKnopf.ding.y })`);
  await klick(k.x, k.y, true);
  pruefe(await bis(`g.scene.isActive("quiz") && q.seite === "start"`, 2000), "Klick auf den Knopf: Start (die Klasse steht schon)");
  await druck("Enter");
  await bis(`q.seite === "frage"`, 1500);
  const st = await frage(`q.fragen.map((f) => f.stufe)`);
  pruefe(st.every((x) => x >= 3 && x <= 5) && st.includes(4), `Klasse 4: Aufgaben aus Klasse 4, ab und zu eine Nachbarklasse (${st.join(" ")})`);
  await druck("Escape");
  pruefe(await bis(`!g.scene.isActive("quiz") && !g.scene.isPaused("probe")`, 1500), "Esc: das Quiz ist zu");
  pruefe(await bonusRundenHeute() === 1, "ohne Bonus, und die Runde zaehlt nicht");
  pruefe(await bis(`!!s.bonusKnopf`, 1000), "der Knopf ist wieder da");
}

console.log("5. Zehn Bonusrunden am Tag, dann nur Ueben");
{
  await werten(`Promise.all([${MOD("spiel/fanshop-ablage")}, ${MOD("logik/fanshop")}, ${MOD("spiel/quiz-ablage")}]).then(([f, l, q]) => {
    let st = f.fanshopStand(); const tag = q.geltenderTagJetzt();
    for (let i = 0; i < 9; i++) st = l.bonusGutschreiben(st, tag, Date.now() + i, 3);
    f.fanshopMerken(st); })`);
  pruefe(await bonusRundenHeute() === 10, "zehn Bonusrunden stehen fuer heute");
  pruefe(await insZiel(), "geschafft");
  pruefe(await frage(`s.bonusKnopf?.wort`) === "Quiz üben?", "der Knopf heisst jetzt „Quiz üben?“");
  await druck("KeyB");
  await bis(`q.seite === "start"`, 2000);
  pruefe(await quizText("rest") === "Heute keine Bonusrunde mehr" && /aufgebraucht\. Üben geht immer/.test(await quizText("satz")),
    "„Heute keine Bonusrunde mehr“, Ueben geht immer");
  const vorher = await punkte();
  await frage(`q.knoepfe.find((k) => k.name === "los").tun()`);
  pruefe(await runde([true, true, true, true, true]), "fuenf richtig geuebt");
  pruefe(await quizText("bonus") === "Geübt, ohne Bonus." && (await punkte()) === vorher && await bonusRundenHeute() === 10,
    "„Geübt, ohne Bonus.“: keine Punkte, keine elfte Bonusrunde");
  await frage(`q.knoepfe.find((k) => k.name === "fertig").tun()`);
  // Die Uhr einen Tag zurueckgestellt: Es gilt weiter heute (logik/quiz.ts, geltenderTag).
  const zurueck = await werten(`Promise.all([${MOD("spiel/fanshop-ablage")}, ${MOD("logik/quiz")}, ${MOD("spiel/quiz-ablage")}]).then(([f, l, q]) =>
    l.lage(30, f.fanshopStand(), l.geltenderTag(l.tagPlus(q.heute().tag, -1), f.fanshopStand())).art)`);
  pruefe(zurueck === "grenze", "die Uhr auf gestern gestellt: die zehn bleiben voll");
}

console.log("6. Ein Lauf ohne Punkte");
{
  // Ein zweites Profil ohne Bonusrunden; ein Lauf allein bringt sonst immer die Abschlusspunkte.
  await mit("spiel/profil-ablage", `x.profilAnlegen({ name: "Flinke Möwe", zahl: 3 })`);
  pruefe(await insZiel(), "das neue Profil schafft das Level");
  await frage(`s.bonusKnopfZeigen(0)`);
  pruefe(await frage(`s.bonusKnopf.wort`) === "Quiz üben?", "Lauf ohne Punkte: „Quiz üben?“");
  await druck("KeyB");
  await bis(`q.seite === "start"`, 2000);
  pruefe(await quizText("klasse-offen") !== null, "neues Profil: wieder „Frag deine Eltern …“");
  // Ein Erwachsener stellt die Klasse ein: richtige Zahl mit der Tastatur, Enter.
  await quizKlick("klasse");
  await quizKlick("erwachsene");
  for (const d of await schrankeZahl("q", true)) await druck(`Digit${d}`);
  pruefe(await frage(`q.ebene.list.find((o) => o.name === "eingabe")?.text`) === await schrankeZahl("q", true), "die Ziffern stehen im Feld");
  await druck("Enter");
  pruefe(await frage(`q.seite`) === "klasse", "richtige Zahl, Enter: die Klassenwahl");
  pruefe(await frage(`q.ebene.list.some((o) => o.text === "Klasse für Flinke Möwe 3")`), "oben steht, fuer wen: „Klasse für Flinke Möwe 3“");
  await quizKlick("klasse-0");
  pruefe(await frage(`q.seite`) === "start" && await klasseJetzt() === 0 && await quizText("klasse-offen") === null,
    "Vorschule gewaehlt: gemerkt, zurueck zum Start, kein Hinweis mehr");
  pruefe(await quizText("satz") === "Diesmal gibt es keinen Bonus. Üben geht trotzdem." && await quizText("rest") === "Heute noch 10 Bonusrunden",
    "„Diesmal gibt es keinen Bonus. Üben geht trotzdem.“, die zehn Runden bleiben");
  await frage(`q.knoepfe.find((k) => k.name === "los").tun()`);
  await bis(`q.seite === "frage"`, 1500);
  pruefe(await frage(`q.fragen.every((f) => f.stufe === 0 && !!f.bild)`), "Vorschule: jede Aufgabe mit Bild");
  pruefe(await runde([true, false, true, false, true]), "geuebt");
  pruefe(await frage(`q.bonus`) === 0 && await bonusRundenHeute() === 0, "kein Bonus, keine Bonusrunde verbraucht");
  await frage(`q.knoepfe.find((k) => k.name === "fertig").tun()`);
}

console.log("7. Zu zweit und Quiz aus: kein Knopf");
{
  pruefe(await insZiel(2), "zu zweit durchs Tor");
  await schlaf(300);
  pruefe(await frage(`s.spielerZahl === 2 && s.bonusKnopf === null`), "zu zweit gibt es kein Quiz");
  await mit("spiel/einstellungen", "x.einstellen({ quiz: false })");
  pruefe(await insZiel(), "allein geschafft, Quiz aus");
  pruefe(await frage(`s.bonusKnopf === null`), "Quiz aus: kein Knopf");
  await mit("spiel/einstellungen", "x.einstellen({ quiz: true })");
}

console.log("8. Mit dem Finger");
{
  pruefe(await insZiel(), "geschafft");
  // Durchs Tor ging es mit der Pfeiltaste; jetzt spielt der Finger weiter.
  await mit("spiel/eingabeart", `x.eingabeGemeldet("touch")`);
  await bis(`!!s.bonusKnopf && !!s.touchKnoepfe?.sichtbar`, 2000);
  const lage = await frage(`(() => { const k = s.bonusKnopf.ding, b = k.getBounds();
    const andere = s.touchKnoepfe.knoepfe.filter((x) => x.bild.visible).map((x) => ({ was: x.was, b: x.bild.getBounds() }));
    const ueber = andere.filter((a) => a.b.left < b.right && b.left < a.b.right && a.b.top < b.bottom && b.top < a.b.bottom).map((a) => a.was);
    return { x: k.x, mitte: s.scale.width / 2, kappe: k.list[3].visible, ueber, unterTafel: b.top > s.ausText.getBounds().bottom }; })()`);
  pruefe(lage.x === lage.mitte + 300 && lage.ueber.length === 0, `der Knopf rueckt neben ▶▶ und deckt keinen Fingerknopf${lage.ueber.length ? ` (deckt ${lage.ueber})` : ""}`);
  pruefe(!lage.kappe && lage.unterTafel, "keine Taste auf dem Knopf, unter der Tafel");
  if (lage.x !== lage.mitte + 300 || lage.ueber.length) console.log("       ", JSON.stringify(lage));
  await tippen(lage.x, await frage(`s.bonusKnopf.ding.y`), true);
  pruefe(await bis(`g.scene.isActive("quiz")`, 2000), "Antippen oeffnet das Quiz");
  await bis(`q.seite === "start"`, 1500);
  await frage(`q.knoepfe.find((k) => k.name === "los").tun()`);
  await bis(`q.seite === "frage"`, 1500);
  pruefe(await frage(`!q.ebene.list.some((o) => o.name === "kappe")`), "keine Zifferntasten auf den Antworten");
  await tippen(1140, 104);
  pruefe(await bis(`!g.scene.isActive("quiz")`, 1500), "✕ antippen: aufgehoert");
  await mit("spiel/eingabeart", `x.eingabeGemeldet("tasten")`);
}

console.log("9. Im Menue: Klasse und Elternbereich");
{
  await frage(`void g.scene.start("menue")`);
  await bis(`g.scene.isActive("menue") && m.knoepfe?.length > 0`, 8000);
  await frage(`m.zeigen("einstellungen")`);
  pruefe(await frage(`m.knoepfe.some((k) => k.name === "klasse")`), "Einstellungen: eine Zeile „Klasse“ fuer das eigene Profil");
  await menueKlick("klasse");
  pruefe(await frage(`m.seite`) === "klassefrage" && !(await frage(`m.knoepfe.some((k) => k.name.startsWith("klasse-"))`)),
    "Klick: zuerst „Frag deine Eltern“, keine Klassen");
  pruefe(await frage(`m.knoepfe[m.wahl].name`) === "zurueck", "vorgewaehlt ist „Zurück“");
  await randFrei("nichts laeuft ueber");
  await druck("Escape");
  pruefe(await frage(`m.seite`) === "einstellungen", "Esc: zurueck in die Einstellungen");
  const vorMenue = await klasseJetzt();
  await menueKlick("klasse");
  await menueKlick("erwachsene");
  pruefe(await frage(`m.seite`) === "schranke", "„Für Erwachsene“: die Elternschranke");
  await schrankeKlicken("m", false);
  pruefe(await frage(`m.seite`) === "klassefrage" && await klasseJetzt() === vorMenue
    && await frage(`m.ebene.list.some((o) => o.text === "Das war leider nicht richtig.")`), "falsch: zurueck, rot, die Klasse unveraendert");
  await randFrei("nichts laeuft ueber, auch mit der roten Zeile");
  await menueKlick("erwachsene");
  await schrankeKlicken("m", true);
  pruefe(await frage(`m.seite`) === "klasse", "richtig: die Klassenwahl");
  await randFrei("nichts laeuft ueber");
  await menueKlick("klasse-2");
  pruefe(await frage(`m.seite`) === "einstellungen" && (await mit("spiel/quiz-ablage", "x.quizStand().klasse")) === 2, "Klasse 2 gemerkt, zurueck in den Einstellungen");
  pruefe(await frage(`m.ebene.list.some((o) => o.text === "Klasse 2")`), "dort steht jetzt „Klasse 2“");
  await frage(`m.zeigen("erwachsene")`);
  pruefe(await frage(`m.knoepfe.some((k) => k.name === "quiz")`), "Fuer Erwachsene: eine Zeile „Bonus-Quiz“");
  await randFrei("nichts laeuft ueber, auch mit vier Zeilen");
  await menueKlick("quiz");
  const zeilen = await frage(`m.knoepfe.filter((k) => k.name.startsWith("qprofil-")).length`);
  pruefe(await frage(`m.seite`) === "quiz" && zeilen === 2, `je Profil des Geraets eine Zeile mit seiner Klasse (${zeilen})`);
  const id = await mit("spiel/profil-ablage", "x.profile().liste[0].id");
  await menueKlick(`qprofil-${id}`);
  pruefe(await frage(`m.seite`) === "quizprofil", "ein Profil: Klasse, Jugend, Fragen, Woche");
  // Vorschule und G-Jugend: nur Mathe (Betreiber 30.12.2026). Die Wahl steht grau da, ohne Knopf.
  const nurMatheText = `m.ebene.list.find((o) => o.name === "nur-mathe" && o.visible)?.text ?? ""`;
  const ohneWahl = `!m.knoepfe.some((k) => k.name.startsWith("q-mischung-"))`;
  await menueKlick("q-klasse-0");
  pruefe(await frage(ohneWahl) && (await frage(nurMatheText)) === "Nur Mathe. Fußball gibt es ab Klasse 1.",
    "Vorschule: keine Wahl der Fragen, dafuer „Nur Mathe. Fußball gibt es ab Klasse 1.“");
  await randFrei("nichts laeuft ueber, auch mit dem Hinweis");
  await menueKlick("q-klasse-1");
  pruefe(!(await frage(ohneWahl)) && (await frage(nurMatheText)) === "", "Klasse 1: die Wahl ist wieder da");
  await menueKlick("q-jugend-G");
  pruefe(await frage(ohneWahl) && (await frage(nurMatheText)) === "Nur Mathe. Fußball gibt es ab der F-Jugend.",
    "Jugend G festgelegt: auch nur Mathe, mit eigenem Satz");
  await randFrei("nichts laeuft ueber, auch mit dem G-Satz");
  await menueKlick("q-klasse-3");
  await menueKlick("q-jugend-D");
  await menueKlick("q-mischung-beides");
  const s1 = await mit("spiel/quiz-ablage", `x.quizStandVon(${jsWert(id)})`);
  pruefe(s1.klasse === 3 && s1.jugend === "D" && s1.mischung === "beides", "Klasse 3, Jugend D, beides: fuer dieses Profil gemerkt");
  const fussballK3 = await werten(`Promise.all([${MOD("logik/quiz")}, ${MOD("spiel/quiz-ablage")}]).then(([l, a]) => l.fussballFuer(a.KATALOG, 3, a.heute().iso).length)`);
  pruefe(await frage(`m.ebene.list.some((o) => o.name === "fussball-noch-nicht" && o.visible)`) === (fussballK3 === 0),
    fussballK3 === 0 ? "ohne freigegebene Fussballfragen steht: kommt noch, bis dahin Mathe"
      : `mit freigegebenen Fussballfragen (${fussballK3} fuer Klasse 3) steht kein „kommt noch“`);
  pruefe(await frage(`m.ebene.list.some((o) => typeof o.text === "string" && / von \\d+$/.test(o.text))`), "die Woche zeigt richtige Antworten von heute");
  await randFrei("nichts laeuft ueber");
  await menueKlick("q-jugend");
  pruefe((await mit("spiel/quiz-ablage", `x.quizStandVon(${jsWert(id)})`)).jugend === null, "„Wie Klasse“: die Jugend kommt wieder aus der Klasse");
  await frage(`m.zeigen("quiz")`);
  await menueKlick("quiz-aus");
  pruefe((await mit("spiel/einstellungen", "x.einstellungen().quiz")) === false, "Quiz aus");
  await frage(`m.zeigen("einstellungen")`);
  pruefe(!(await frage(`m.knoepfe.some((k) => k.name === "klasse")`)), "mit Quiz aus keine Zeile „Klasse“");
  await frage(`m.zeigen("quiz")`);
  await menueKlick("quiz-an");
  pruefe((await mit("spiel/einstellungen", "x.einstellungen().quiz")) === true, "Quiz wieder an");
}

console.log("10. Ansichten und Raender");
for (const [b, h] of [[1280, 800], [844, 390]]) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: b, height: h, deviceScaleFactor: 1, mobile: true, screenOrientation: { type: "landscapePrimary", angle: 90 } });
  await schlaf(500);
  const groesse = `${b}x${h}`;
  const foto = async (name) => {
    if (!FOTOS) return;
    await schlaf(350);
    const r = await cdp("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(FOTOS, `quiz-${name}-${groesse}.png`), Buffer.from(r.data, "base64"));
  };
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
  // Das zweite Profil hat alle zehn Bonusrunden: dort steht "Bonus holen?".
  await insZiel();
  await bis(`!!s.bonusKnopf`, 2000);
  await schlaf(2200);   // die Punkte sind in den Zaehler geflogen
  await foto("ziel");
  await druck("KeyB");
  await bis(`q.seite === "start"`, 2000);
  const ansicht = async (name, js) => {
    await frage(js);
    await schlaf(150);
    const aus = await frage(UEBERLAUF(Q, QUIZ_TAFEL));
    pruefe(aus.length === 0, `${groesse} ${name}: nichts laeuft ueber${aus.length ? ` (${aus.join(" | ")})` : ""}`);
    await foto(name);
  };
  await ansicht("start", `q.zeigen("start")`);
  const pidQ = await mit("spiel/profil-ablage", "x.aktiv().id");
  const klasseQ = (await mit("spiel/quiz-ablage", `x.quizStandVon(${jsWert(pidQ)})`)).klasse;
  await mit("spiel/quiz-ablage", `x.quizAendernFuer(${jsWert(pidQ)}, { klasse: null })`);
  await ansicht("start-ohne-klasse", `q.zeigen("start")`);
  await mit("spiel/quiz-ablage", `x.quizAendernFuer(${jsWert(pidQ)}, { klasse: ${jsWert(klasseQ)} })`);
  await ansicht("klassefrage", `q.zeigen("klassefrage")`);
  await ansicht("klassefrage-falsch", `(q.zeigen("schranke"), q.eingabe = "0", q.pruefen())`);
  await ansicht("schranke", `q.zeigen("schranke")`);
  await ansicht("klasse", `q.zeigen("klasse")`);
  // Feste Aufgaben, damit die Bilder vergleichbar sind: Zwanzigerfeld (Klasse 1), Teilen (Klasse 4), Uhr (Klasse 3).
  const setzen = (stufe, art, seed) => `${MOD("logik/quiz-mathe")}.then((x) => { const z = (() => { let a = ${seed}; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
    const q = messhaken.scene.getScene("quiz"); q.fragen = [0, 1, 2, 3, 4].map(() => x.matheFrage(${stufe}, z, new Set(), ${jsWert(art)})); q.nr = 0; q.ergebnisse = []; })`;
  await werten(setzen(1, "zwanzigerfeld", 7));
  await ansicht("frage-klasse1", `q.zeigen("frage")`);
  await werten(setzen(0, "vergleichen", 11));
  await ansicht("frage-vorschule", `q.zeigen("frage")`);
  await werten(setzen(4, "teilen", 5));
  await ansicht("frage-klasse4", `q.zeigen("frage")`);
  await werten(setzen(4, "stellenwert", 9));
  await ansicht("frage-klasse4-stellen", `q.zeigen("frage")`);
  await werten(setzen(3, "uhr", 3));
  await ansicht("fast-uhr", `(q.ergebnisse = [true, false], q.nr = 2, q.zeigen("loesung"))`);
  await werten(setzen(1, "zwanzigerfeld", 7));
  await ansicht("fast", `(q.ergebnisse = [true, true, false], q.nr = 3, q.zeigen("loesung"))`);
  // Fussball (Katalog, noch nicht freigegeben): die laengsten Texte, damit nichts ueberlaeuft, und ein Bild-Schluessel ohne Bild.
  await werten(`Promise.all([${MOD("logik/quiz-fussball")}, ${MOD("spiel/quiz-ablage")}]).then(([f, a]) => {
    const q = messhaken.scene.getScene("quiz"), lang = (x) => Math.max(x.richtig.length, ...x.falsch.map((t) => t.length)) * 4 + x.frage.length + x.erklaerung.length;
    const alle = [...a.KATALOG].sort((x, y) => lang(y) - lang(x));
    const mitBild = alle.find((x) => x.bild) ?? alle[0];
    q.fragen = [alle[0], mitBild, alle[1], alle[2], alle[3]].map((x) => f.alsFrage(x, 3, Math.random)); q.nr = 0; q.ergebnisse = []; })`);
  await ansicht("frage-fussball", `q.zeigen("frage")`);
  await ansicht("fast-fussball", `(q.ergebnisse = [false], q.nr = 0, q.zeigen("loesung"))`);
  await ansicht("frage-fussball-bildschluessel", `(q.ergebnisse = [], q.nr = 1, q.zeigen("frage"))`);
  await ansicht("ergebnis", `(q.ergebnisse = [true, true, true, true, false], q.bonus = 7, q.lage = { art: "bonus", rest: 9 }, q.zeigen("ergebnis"))`);
  await frage(`q.knoepfe.find((k) => k.name === "fertig").tun()`);
  await bis(`!g.scene.isActive("quiz")`, 1500);
  if (b === 1280) { await frage(`s.punkteFlug.bonus(7)`); await schlaf(500); await foto("ziel-bonus"); }
  await frage(`void g.scene.start("menue")`);
  await bis(`g.scene.isActive("menue") && m.knoepfe?.length > 0`, 8000);
  for (const [name, js] of [["einstellungen", `m.zeigen("einstellungen")`], ["klassefrage", `m.zeigen("klassefrage")`],
                            ["klassefrage-falsch", `m.zeigen("klassefrage", { falsch: true })`], ["klassenwahl", `m.zeigen("klasse")`], ["erwachsene", `m.zeigen("erwachsene")`],
                            ["eltern", `m.zeigen("quiz")`], ["eltern-profil", `(m.profilId = ${jsWert(await mit("spiel/profil-ablage", "x.profile().liste[0].id"))}, m.zeigen("quizprofil"))`]]) {
    await frage(js);
    await schlaf(150);
    const aus = await frage(UEBERLAUF(M, MENUE_TAFEL));
    pruefe(aus.length === 0, `${groesse} Menue ${name}: nichts laeuft ueber${aus.length ? ` (${aus.join(" | ")})` : ""}`);
    await foto(`menue-${name}`);
  }
  // Ein Vorschulprofil im Elternbereich: die Fragenwahl grau, darunter der Hinweis.
  const pid = await mit("spiel/profil-ablage", "x.profile().liste[0].id");
  const vorher = (await mit("spiel/quiz-ablage", `x.quizStandVon(${jsWert(pid)})`)).klasse;
  await mit("spiel/quiz-ablage", `x.quizAendernFuer(${jsWert(pid)}, { klasse: 0 })`);
  await frage(`(m.profilId = ${jsWert(pid)}, m.zeigen("quizprofil"))`);
  await schlaf(150);
  const ausV = await frage(UEBERLAUF(M, MENUE_TAFEL));
  pruefe(ausV.length === 0, `${groesse} Menue Elternbereich mit Vorschulprofil: nichts laeuft ueber${ausV.length ? ` (${ausV.join(" | ")})` : ""}`);
  await foto("menue-eltern-profil-vorschule");
  await mit("spiel/quiz-ablage", `x.quizAendernFuer(${jsWert(pid)}, { klasse: ${jsWert(vorher)} })`);
}

const fehler = await werten(`globalThis.seitenFehler`);
pruefe(fehler.length === 0, `keine Fehler in der Seite${fehler.length ? `: ${fehler.join(" | ")}` : ""}`);
console.log(rot ? `\n${rot} ROT` : "\nAlles gruen.");
process.exit(rot ? 1 : 0);
