/**
 * TEIL 2 VON levelmaker-alle-pruefen.mjs: im Browser, wie ein Kind mit dem Finger (ADR 0097).
 *
 *   a) Jedes eingebaute Level im Levelmaker oeffnen (nur Entwicklungsbau, Seite "Eingebaut (DEV)") und
 *      unveraendert sichern: derselbe Bauplan, dieselbe Pruefsumme.
 *   b) Fuer jedes Werkzeug ein kleines Beispiellevel (250 Kacheln, die Kulissen reihum), nur angetippt und
 *      gezogen: drei Baelle, das Werkzeug, noch ein Tipp fuer die naechste Stufe, das Ziel. Dann Probieren
 *      mit fester Tastenfolge (zu zweit eine je Spieler) und auf der Pruefseite zweimal nachspielen: Ende,
 *      Bilder und Endpruefsumme gleich wie im Levelmaker.
 *      Kommt die einfache Folge nicht ans Ziel (ein Boot ist gerade drueben), sucht die Pruefung eine
 *      Variante: weiter hinten anlaufen, warten, aufspringen und mitfahren. Die gefundene Folge steht im
 *      Bericht und mit Bauplan und Ergebnis in alle-beispiel-<werkzeug>.json.
 *      Jedes Beispiel muss ins Ziel kommen, auch zu zweit. Wo es dafuer eine abgestimmte Folge beider
 *      Spieler braucht (Raeuberleiter, Doppelpass, Schleusenkammer, Sackaufzug, Tuer mit Riegel), steht
 *      sie fest in probe/levelmaker-zuzweit.json; die Pruefung spielt nur diese Folge ab, und die Stelle
 *      muss dabei benutzt sein (das Tor offen, die Kammer unten). Erzeugt wird sie mit --regie aus
 *      werkzeug/regie/levelmaker.mjs; aendert sich ein Beispiel, ist die Pruefung rot, bis die Folge neu
 *      aufgenommen ist.
 *
 * Mit --fotos: je Reiter die Werkzeugleiste, je Werkzeug das Level im Levelmaker und beim Probieren.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { jsWert, messChrome } from "./mess-chrome.mjs";
import { protokollZeilen, regieAusdruck } from "./regie-lauf.mjs";
import { REGIE } from "./regie/levelmaker.mjs";
import { chromiumStarten } from "../server/pruefer/chromium.mjs";
import { folgeLeser } from "../src/spiel/bot-folge.ts";
import { alsByte } from "../src/logik/eingabe.ts";
import * as LAUF from "../src/logik/lauf.ts";
import { bauplanAusLevel, bauplanLesen } from "../src/logik/bauplan.ts";
import { entwurfLesen } from "../src/logik/entwurf.ts";
import { ALLE_LEVEL, KULISSEN } from "../src/logik/level-liste.ts";
import { levelPruefsumme } from "../src/logik/level-pruefsumme.ts";
import * as LM from "../src/logik/levelmaker.ts";
import * as LT from "../src/logik/levelmaker-teile.ts";

const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Wo das Werkzeug im Beispiel steht (Kacheln) und was vorher gebaut wird. Nah am Start, damit es beim
 * Probieren gleich im Bild ist; die Baelle liegen davor.
 */
const BEISPIEL = {
  kahn: { x: 16 }, tretboot: { x: 17 }, rumpf: { x: 22 }, sode: { wasser: [16, 28], x: [19, 23] },
  klappe: { x: 16 }, jolle: { x: 16 }, lore: { x: 16 }, schiff: { x: 17 },
  kammer: { x: 14 }, wind: { x: 18 },
  // Wer Hunger hat, wartet auf ein Broetchen aus der Fischbude: Sie steht davor.
  hungrig: { dazu: [["bude", 15]] },
};
/** Die feste Folge: laufen, kurz treten, springen - immer wieder (wie levelmaker-pruefen.mjs). */
const FOLGE = Array.from({ length: 90 }, () => [{ t: "R", n: 20 }, { t: "RS", n: 4 }, { t: "RJ", n: 16 }]).flat();
const BILDER = 3000;
/**
 * WELCHE FESTE FOLGE: Die einfache Folge oben laeuft an manchem Baustein vorbei ins Wasser (der Kahn ist
 * gerade drueben). Dann probiert die Pruefung Varianten: bis kurz vor den Baustein laufen, eine Weile
 * warten, dann wie oben. Die erste, die ins Ziel kommt, ist DIE feste Folge dieses Beispiels; sie steht
 * mit Bauplan und Ergebnis in alle-beispiel-<werkzeug>.json. Zu zweit: je Spieler eine Folge, fuer die
 * zwei Platten so, dass jeder auf seiner Platte wartet und beide durchs offene Tor laufen.
 */
// Bis gut eine Runde des langsamsten Pendels (Tretboot "Weit": hin, Rast, her, Rast, gut 10 s).
const WARTEN = Array.from({ length: 23 }, (_, i) => i * 30);
/** Die festen Folgen zu zweit (ADR 0097): je Baustein mit Regie eine, fuer das Beispiel mit dieser Levelpruefsumme. */
const FOLGEN_DATEI = new URL("../probe/levelmaker-zuzweit.json", import.meta.url);
const STARTWERT = 7;

/** Eine Folge zu zweit ("R|LJ") in die beiden Folgen der Spieler zerlegen. */
const zerlegen = (folge) => [0, 1].map((i) => folge.map((a) => ({ t: a.t.split("|")[i] ?? "", n: a.n })));
/** Die Datei mit einer Zeile je Abschnitt, wie probe/<level>-zuzweit.json. */
const folgenText = (d) => `{"art":"folgen-levelmaker-zuzweit","version":1,"startwert":${d.startwert},"folgen":{\n${
  Object.entries(d.folgen).map(([id, f]) => `${JSON.stringify(id)}:{"wort":${JSON.stringify(f.wort)},"kulisse":${JSON.stringify(f.kulisse)},"levelPruefsumme":${
    JSON.stringify(f.levelPruefsumme)},"ergebnis":${JSON.stringify(f.ergebnis)},"folge":[\n${f.folge.map((a) => JSON.stringify(a)).join(",\n")}]}`).join(",\n")}}}\n`;

export async function imBrowser({ pruefe, TEILE, arg }) {
  const PORT = Number(arg("--port", 9311)), FOTOS = arg("--fotos", null);
  const BREITE = Number(arg("--breite", 1280)), HOEHE = Number(arg("--hoehe", 800));
  const NUR = arg("--nur", null)?.split(",") ?? null;
  const OHNE_BEISPIELE = process.argv.includes("--ohne-beispiele");
  const REGIE_NEU = process.argv.includes("--regie");
  // Ohne vorherige Existenzpruefung lesen (kein Pruefen-dann-Benutzen): fehlt die Datei, beginnt die Aufnahme leer.
  let folgen;
  try { folgen = JSON.parse(readFileSync(FOLGEN_DATEI, "utf8")); }
  catch (e) { if (e.code !== "ENOENT") throw e; folgen = { startwert: STARTWERT, folgen: {} }; }
  let neueFolgen = 0;
  const URL_SPIEL = process.env.SPIEL_URL ?? "http://localhost:5180/";
  console.log(`2. Im Browser (${BREITE} × ${HOEHE})`);
  const { werten, schliessen, ws } = await messChrome({ port: PORT, level: null });
  let nr = 3e6;
  const warten = new Map();
  ws.addEventListener("message", (e) => { const n = JSON.parse(e.data); if (warten.has(n.id)) { warten.get(n.id)(n.result); warten.delete(n.id); } });
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++nr; warten.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const KOPF = `const g = messhaken, m = g.scene.getScene("menue"), l = g.scene.getScene("levelmaker"), s = g.scene.getScene("probe");`;
  const bis = async (ausdruck, frist = 10000) => {
    const ab = Date.now();
    while (Date.now() - ab < frist) {
      if (await werten(`(() => { try { ${KOPF} return !!(${ausdruck}); } catch { return false; } })()`)) return true;
      await schlaf(50);
    }
    return false;
  };
  const wert = (ausdruck) => werten(`(() => { ${KOPF} return ${ausdruck}; })()`);
  const modul = (pfad) => `import(performance.getEntriesByType("resource").map((e) => e.name).find((n) => n.includes(${jsWert(pfad)})) ?? ${jsWert(pfad)})`;
  const zweiBilder = async () => { const von = await werten(`messhaken.loop.frame`), ab = Date.now();
    while (Date.now() - ab < 1500 && (await werten(`messhaken.loop.frame`)) < von + 2) await schlaf(16); };
  const aufSeite = (x, y, szene = "levelmaker") => werten(`(() => { const r = messhaken.canvas.getBoundingClientRect(), s = messhaken.scale;
    const k = messhaken.scene.getScene(${jsWert(szene)}).cameras.main;
    return { x: r.left + (${x} - k.scrollX) * r.width / s.width, y: r.top + (${y} - k.scrollY) * r.height / s.height }; })()`);
  const tipp = async (x, y, szene) => {
    const p = await aufSeite(x, y, szene);
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
    await zweiBilder();
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await zweiBilder();
  };
  const ziehen = async (a, b, schritte = 8) => {
    const p = await aufSeite(a.x, a.y), q = await aufSeite(b.x, b.y);
    await cdp("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
    await zweiBilder();
    for (let i = 1; i <= schritte; i++) {
      await cdp("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x + (q.x - p.x) * i / schritte, y: p.y + (q.y - p.y) * i / schritte }] });
      await zweiBilder();
    }
    await cdp("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await zweiBilder();
  };
  const menueKnopf = async (name) => { const k = await wert(`m.knoepfe.filter((k) => k.name === ${jsWert(name)}).map((k) => ({ x: k.x, y: k.y }))[0]`);
    if (!k) throw new Error(`Kein Knopf ${name} im Menue`); await tipp(k.x, k.y, "menue"); };
  const lmNamen = () => wert(`l.knoepfe.map((k) => k.name)`);
  const lmKnopf = async (name) => {
    await bis(`l.knoepfe.some((k) => k.name === ${jsWert(name)})`, 15000);
    const k = await wert(`(({ x, y }) => ({ x, y }))(l.knoepfe.find((k) => k.name === ${jsWert(name)}))`).catch(() => null);
    if (!k) throw new Error(`Kein Knopf ${name} im Levelmaker (${(await lmNamen()).join(", ")})`);
    await tipp(k.x, k.y);
  };
  const weltPunkt = async (x, z) => {
    let p = await wert(`l.weltPunkt(${x}, ${z})`);
    const breit = await werten(`messhaken.scale.width`);
    if (p.x < 120 || p.x > breit - 120) { await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${x * 48})`); await zweiBilder(); p = await wert(`l.weltPunkt(${x}, ${z})`); }
    return p;
  };
  const weltTipp = async (x, z) => { const p = await weltPunkt(x, z); await tipp(p.x, p.y); };
  const weltZiehen = async (x1, x2, z) => { const a = await weltPunkt(x1, z); const b = await wert(`l.weltPunkt(${x2}, ${z})`); await ziehen(a, b); };
  const werkzeug = async (w) => {
    if (!(await lmNamen()).includes(`werkzeug-${w}`)) {
      const r = await wert(`l.reiterFuer(${jsWert(w)})`);
      await lmKnopf(`reiter-${r}`);
      await bis(`l.reiter === ${jsWert(r)} && l.knoepfe.some((k) => k.name === ${jsWert(`werkzeug-${w}`)})`, 15000);
    }
    await lmKnopf(`werkzeug-${w}`);
    return bis(`l.werkzeug === ${jsWert(w)} && l.knoepfe.some((k) => k.name === "probieren" || k.name === "sichern")`, 15000);
  };
  const bau = () => wert(`l.bau`);
  const regeln = async () => { await werten(`messhaken.scene.getScene("levelmaker").regelnJetzt()`); return wert(`({ befunde: l.befunde, marken: l.marken })`); };
  const neuLaden = async () => {
    await werten(`void (globalThis.alteSeite = true)`);
    await cdp("Page.navigate", { url: URL_SPIEL });
    return bis(`!globalThis.alteSeite && g.scene.isActive("menue") && m.knoepfe.length > 0`, 20000);
  };
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
  const foto = async (name) => {
    if (!FOTOS) return;
    await schlaf(300); await zweiBilder();
    const b = await cdp("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(FOTOS, `alle-${BREITE}x${HOEHE}-${name}.png`), Buffer.from(b.data, "base64"));
  };
  const zumLevelmaker = async () => {
    await werten(`(() => { const g = messhaken; for (const s of g.scene.getScenes(true)) if (s.scene.key !== "levelmaker") s.scene.stop();
      g.scene.start("levelmaker", {}); })()`);
    return bis(`g.scene.isActive("levelmaker") && l.seite === "liste" && l.knoepfe.some((k) => k.name === "neu")`, 20000);
  };

  let pruefseite = null;
  try {
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await cdp("Emulation.setDeviceMetricsOverride", { width: BREITE, height: HOEHE, deviceScaleFactor: 1, mobile: true });
    await werten(`localStorage.clear()`);
    pruefe(await neuLaden(), "das Hauptmenue steht");
    await werten(`${modul("/spiel/profil-ablage.ts")}.then((p) => p.profilAnlegen({ name: "Fiete", zahl: 7 }))`);
    await werten(`${modul("/spiel/levelmaker-ablage.ts")}.then((a) => a.elternFreigeben(true))`);
    await neuLaden();
    await menueKnopf("levelmaker");
    pruefe(await bis(`g.scene.isActive("levelmaker") && l.seite === "liste"`, 20000), "der Levelmaker steht");

    // --- a) Jedes eingebaute Level oeffnen und unveraendert sichern.
    if (!process.argv.includes("--ohne-eingebaut")) {
    await lmKnopf("eingebaut");
    pruefe(await bis(`l.seite === "eingebaut"`), "im Entwicklungsbau: die Seite „Eingebaut (DEV)“");
    await foto("eingebaut-liste");
    for (const e of ALLE_LEVEL) {
      await lmKnopf(`eingebaut-${e.name}`);
      const offen = await bis(`l.seite === "bau" && l.bau?.eingebaut === ${jsWert(e.name)} && l.knoepfe.some((k) => k.name === "sichern")`, 20000);
      const text = offen ? await wert(`l.bauplanText()`) : null;
      const r = text ? bauplanLesen(text, { herkunft: "eingebaut" }) : { ok: false };
      const soll = levelPruefsumme(bauplanAusLevel(e).level);
      const fehlt = await werten(`globalThis.kulisseFehlt ?? []`);
      pruefe(r.ok && levelPruefsumme(r.bauplan.level) === soll && !fehlt.length,
        `${e.name.padEnd(14)} im Levelmaker geoeffnet und gesichert: ${r.ok ? levelPruefsumme(r.bauplan.level) : "kein Bauplan"} (soll ${soll})${fehlt.length ? `, FEHLT im Atlas: ${fehlt}` : ""}`);
      if (["probe", "gallimarkt", "muehle"].includes(e.name)) {
        await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${e.name === "probe" ? 60 * 48 : e.name === "gallimarkt" ? 225 * 48 : 110 * 48})`);
        await foto(`eingebaut-${e.name}`);
      }
      await lmKnopf("fertig");
      await bis(`l.seite === "eingebaut"`);
    }
    await lmKnopf("zurueck");
    await bis(`l.seite === "liste"`);
    }

    if (OHNE_BEISPIELE) return;
    pruefseite = await chromiumStarten({ url: new URL("pruefen.html", URL_SPIEL).href, port: PORT + 1, bereit: "!!globalThis.__pruefseite?.bereit()" });

    // --- b) Je Werkzeug ein Beispiellevel.
    let fotoReiter = new Set();
    const arten = LT.TEIL_ARTEN.filter((a) => !NUR || NUR.includes(a.id));
    for (const a of arten) {
      const b = BEISPIEL[a.id] ?? {};
      // Die Kulisse nach der Stelle in der ganzen Liste: Mit --nur entsteht dasselbe Beispiel wie im ganzen Lauf.
      const kulisse = KULISSEN[LT.TEIL_ARTEN.indexOf(a) % KULISSEN.length], typ = a.zuzweit ? "zuzweit" : "allein";
      await zumLevelmaker();
      // Hoechstens 11 Entwuerfe je Profil: das Beispiel davor mit dem Finger loeschen (Kreuz, "Ja, loeschen").
      if ((await lmNamen()).includes("weg-0")) {
        await lmKnopf("weg-0"); await bis(`l.seite === "loeschen"`);
        await lmKnopf("ja"); await bis(`l.seite === "liste"`);
      }
      await lmKnopf("neu"); await bis(`l.seite === "anlegen"`);
      await lmKnopf("groesse-250"); await lmKnopf(`kulisse-${kulisse}`); await lmKnopf(`typ-${typ}`);
      await lmKnopf("weiter"); await bis(`l.seite === "name"`);
      await lmKnopf("bauen"); await bis(`l.seite === "bau" && l.knoepfe.some((k) => k.name === "probieren")`, 20000);
      await werkzeug("ball"); for (const x of [8, 10, 12]) await weltTipp(x, 12);
      if (b.wasser) { await werkzeug("wasser"); await weltZiehen(b.wasser[0], b.wasser[1], 13); }
      for (const [w, x] of b.dazu ?? []) { await werkzeug(w); await weltTipp(x, 12); }
      await werkzeug(a.id);
      if (!fotoReiter.has(a.reiter)) { fotoReiter.add(a.reiter); await foto(`reiter-${a.reiter}`); }
      for (const x of [b.x ?? 18].flat()) {
        if (a.gezogen) await weltZiehen(x, x + 12, a.id === "bretter" ? 11 : 13);
        else await weltTipp(x, 12);
      }
      let bb = await bau();
      const gesetzt = bb.teile.filter((t) => t.art === a.id).length === [b.x ?? 18].flat().length;
      let stufe = "";
      if (gesetzt && a.stufen.length > 1) {
        const q = LM.teilKasten(bb, bb.teile.at(-1), TEILE);
        // Bauten am Weg waehlt man in der Auswahlleiste: erst den naechsten waehlen, dann noch einmal tippen.
        if (a.id === "bauten") await lmKnopf(`wahl-${LT.BAUTEN_ARTEN[1]}`);
        // Nicht zu weit oben tippen: Dort liegt die Regelanzeige ueber der Sicht (Muehle, Riesenrad).
        await weltTipp((q.von + q.bis) / 2, Math.min(12.5, Math.max(8, (q.oben + q.unten) / 2)));
        bb = await bau();
        stufe = bb.teile.at(-1)?.stufe === 1 ? ` naechste Stufe „${await wert("l.letzterHinweis")}“` : " STUFE NICHT GEWECHSELT";
      }
      const q = gesetzt ? LM.teilKasten(bb, bb.teile.at(-1), TEILE) : { bis: 30 };
      await werkzeug("ziel"); await weltTipp(Math.max(60, Math.ceil(q.bis) + 14), 12);
      bb = await bau();
      const r = await regeln();
      const rote = r.befunde.filter((x) => x.rot).map((x) => x.text);
      // Rueckgaengig und Wiederholen auch fuer diesen Baustein.
      await lmKnopf("rueckgaengig"); await bis(`l.bau.ziel === null`);
      await lmKnopf("rueckgaengig");
      const zurueck = await wert(`l.bau.teile.length`);
      await lmKnopf("wiederholen"); await lmKnopf("wiederholen");
      const wieder = await bis(`JSON.stringify(l.bau) === ${jsWert(JSON.stringify(bb))}`);
      await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(${(q.von ?? 18) * 48 + 300})`);
      await foto(`${a.id}-editor`);
      pruefe(gesetzt && bb.ziel !== null && !rote.length && wieder && (a.stufen.length < 2 || stufe.includes("naechste")),
        `${a.wort.padEnd(16)} angetippt in ${kulisse}${typ === "zuzweit" ? " (zu zweit)" : ""}:${stufe}, ${rote.length ? `ROT ${rote.join(" | ")}` : "keine rote Regel"}, Rueckgaengig/Wiederholen ${wieder ? "ok" : "NEIN"} (${zurueck} -> ${bb.teile.length} Teile)`);
      if (!gesetzt) continue;

      // Der Entwurf im Speicher, streng gelesen: genau dieses Level, mitsamt den Teilen.
      const texte = await werten(`Object.entries(localStorage).filter(([k]) => k.startsWith("fehntjer-woelfe:entwurf:")).map(([, v]) => v)`);
      const ent = texte.map((t) => entwurfLesen(t)).find((x) => x.ok && JSON.stringify(x.bau.teile) === JSON.stringify(bb.teile) && x.bau.ziel === bb.ziel);
      if (!ent) { pruefe(false, `${a.wort}: kein passender Entwurf im Speicher`); continue; }
      const plan = ent.entwurf.bauplan;
      const zwei = typ === "zuzweit";
      const summe = bauplanLesen(plan).pruefsumme;
      const laufAus = (f1, f2, bilder = BILDER) => {
        const l1 = folgeLeser(f1), l2 = folgeLeser(f2 ?? f1);
        const masken = Uint8Array.from({ length: bilder * (zwei ? 2 : 1) }, (_, k) =>
          zwei ? alsByte((k % 2 ? l2 : l1)(Math.floor(k / 2))) : alsByte(l1(k)));
        return LAUF.laufBauen({ bau: "werkzeug", level: "bauplan", levelPruefsumme: summe, spieler: zwei ? 2 : 1, startwert: 7,
          physikRest: 0, masken, deltaMs: null });
      };
      await werten(`messhaken.scene.getScene("levelmaker").sichtSetzen(0)`);
      await lmKnopf("probieren");
      if (zwei) { await bis(`g.scene.isActive("menue") && m.seite === "spieler2"`, 20000); await menueKnopf("ohne"); }
      const laeuft = await bis(`g.scene.isActive("probe") && s.wolf?.body && s.probieren?.ab === 0 && (s.woelfe?.length ?? 1) === ${zwei ? 2 : 1}`, 30000);
      if (!laeuft) { pruefe(false, `${a.wort}: Probieren startet nicht`); continue; }
      await schlaf(600);
      await foto(`${a.id}-probieren`);
      const spielen = (lauf) => werten(`messhaken.scene.getScene("probe").laufAbspielen(${JSON.stringify(lauf)})`, 600_000);
      /**
       * Hinlaufen und dabei alle 20 Bilder treten (die Baelle liegen bei 8, 10 und 12). Ohne getretenen
       * Ball bleibt das Stadion zu ("Tritt 1 Ball weg"), auch wenn er drueben ankommt.
       */
      const vorlauf = (m) => {
        const aus = [];
        for (let i = 0; i < m; i += 20) aus.push({ t: "R", n: Math.min(16, m - i) }, ...(m - i > 16 ? [{ t: "RS", n: Math.min(4, m - i - 16) }] : []));
        return aus;
      };
      /** Wie viele Bilder "R" bringen den Wolf (Spieler nr) bis x? Gemessen, nicht gerechnet: Er beschleunigt. */
      const bilderBis = async (x) => {
        let lo = 1, hi = 600;
        while (hi - lo > 4) {
          const mitte = Math.floor((lo + hi) / 2);
          // Kurz: Nach 90 Bildern steht er (oder liegt im Wasser, dann ist er zu weit).
          await spielen(laufAus([...vorlauf(mitte), { t: "", n: 1 }], undefined, mitte + 91));
          // Wer zu weit laeuft, faellt ins Wasser und steht wieder am Start: auch das ist "zu weit".
          const wx = await wert(`s.wolf.x / 48`);
          if (wx < x && wx > 4.5) lo = mitte; else hi = mitte;
        }
        return lo;
      };
      // Gewartet wird vor dem Baustein - oder vor seinem Graben, wenn der frueher beginnt.
      const graben = bb.wasser.find(([v, w]) => w > 6 && v < q.bis);
      const vorn = Math.max(6, Math.min(q.von, graben ? graben[0] : Infinity) - 1.2);
      const regie = zwei && REGIE[a.id];
      let lauf, imSpiel, folge = "einfach", beweis = null;
      if (regie) {
        // DIE FESTE FOLGE ZU ZWEIT: aus der Datei, oder mit --regie neu aufgenommen.
        const R = regie(LT.teilEintraege(bb.teile.at(-1), { nr: () => 0, boden: 13 }), bb.ziel);
        const levelSumme = levelPruefsumme(plan.level);
        let f = folgen.folgen[a.id], regieEnde = null;
        if (REGIE_NEU) {
          const r = await werten(regieAusdruck(`messhaken.scene.getScene("probe")`, R.schritte, { max: R.max ?? 6000, startwert: folgen.startwert,
            auswerten: "({ ende: e.ende, bilder: e.bilder, endPruefsumme: e.endPruefsumme })" }), 600_000);
          for (const z of protokollZeilen(r.protokoll, "         ")) console.log(z);
          if (r.fehler || r.erg.ende !== "geschafft") {
            pruefe(false, `${a.wort.padEnd(16)} Regie gescheitert: ${r.fehler ?? r.erg.ende}`);
            continue;
          }
          f = { wort: a.wort, kulisse, levelPruefsumme: levelSumme, ergebnis: null, folge: r.folge };
          regieEnde = r.erg.endPruefsumme;
          console.log(`         Regie: ${r.erg.ende}, ${r.erg.bilder} Bilder, Ende ${r.erg.endPruefsumme}`);
        } else if (!f || f.levelPruefsumme !== levelSumme) {
          pruefe(false, `${a.wort.padEnd(16)} ${f ? `das Beispiel hat sich geaendert (Level ${levelSumme}, Folge fuer ${f.levelPruefsumme})`
            : "keine feste Folge"} - neu aufnehmen: levelmaker-alle-pruefen.mjs --browser --nur ${a.id} --regie`);
          continue;
        }
        const [f1, f2] = zerlegen(f.folge);
        lauf = laufAus(f1, f2, f.folge.reduce((n, x) => n + x.n, 0));
        imSpiel = await spielen(lauf);
        beweis = await wert(`(() => { const k = s.koopStellen.stand; return !!(${R.beweis}); })()`);
        const felder = ["ende", "bilder", "rang", "baelle", "endPruefsumme"];
        const wieAufgenommen = !f.ergebnis || felder.every((x) => f.ergebnis[x] === imSpiel[x]);
        folge = `fest (${f.folge.length} Abschnitte${wieAufgenommen ? "" : `, ANDERS als aufgenommen: ${f.ergebnis.ende}/${f.ergebnis.endPruefsumme}`}), Stelle ${
          beweis ? "benutzt" : `NICHT BENUTZT (${R.beweis})`}`;
        if (!wieAufgenommen) beweis = false;
        // Neu aufgenommen wird nur, was ohne Regie genauso endet und die Stelle benutzt.
        if (REGIE_NEU && (imSpiel.endPruefsumme !== regieEnde || imSpiel.ende !== "geschafft")) {
          beweis = false; folge += `, ohne Regie ANDERS (Regie ${regieEnde})`;
        }
        if (REGIE_NEU && beweis) {
          f.ergebnis = felder.reduce((o, x) => ({ ...o, [x]: imSpiel[x] }), {});
          folgen.folgen[a.id] = f; neueFolgen++;
        }
      } else {
        lauf = laufAus(FOLGE); imSpiel = await spielen(lauf);
      }
      if (imSpiel.ende !== "geschafft" && !zwei) {
        // Die einfache Folge laeuft 20 Bilder an, bevor sie springt: Wer direkt an der Kante wartet, laeuft ins
        // Wasser. Darum mit Anlauf von weiter hinten, und erst ohne, dann mit Aufspringen und Mitfahren.
        // Erst ohne Warten aus verschiedenen Stellen anlaufen: Dann springt die Folge an anderen Orten
        // (Stufe vor dem Kutter, Mauer). Bewegt sich nichts, reicht das.
        phase: for (let ab = 0; ab <= 6; ab += 0.5) {
          const st = vorn - ab, n = await bilderBis(st);
          const l2 = laufAus([...vorlauf(n), ...FOLGE]), e2 = await spielen(l2);
          if (process.env.LM_DEBUG) console.log(`         ${a.id}: bis ${st.toFixed(1)}, gleich weiter: ${e2.ende} ${e2.bilder}`);
          if (e2.ende === "geschafft") { lauf = l2; imSpiel = e2; folge = `bis ${st.toFixed(1)}, gleich weiter`; break phase; }
        }
        // Einmal hochspringen, dann nur laufen: Das Broetchen haengt ueber der Fischbude, der Pokal steht
        // dahinter am Boden - ueber den springt die feste Folge sonst gerade hinweg.
        if (imSpiel.ende !== "geschafft") einmal: for (let ab = 0; ab <= 6; ab += 0.5) {
          const st = vorn - ab, n = await bilderBis(st);
          const l2 = laufAus([...vorlauf(n), { t: "RJ", n: 16 }, { t: "R", n: BILDER }]), e2 = await spielen(l2);
          if (process.env.LM_DEBUG) console.log(`         ${a.id}: bis ${st.toFixed(1)}, einmal springen: ${e2.ende} ${e2.bilder}`);
          if (e2.ende === "geschafft") { lauf = l2; imSpiel = e2; folge = `bis ${st.toFixed(1)}, einmal springen, dann laufen`; break einmal; }
        }
        const stellen = [vorn - 1.5, vorn - 3, vorn - 4.5];
        const ns = [];
        for (const st of stellen) ns.push(await bilderBis(st));
        if (imSpiel.ende !== "geschafft") suche: for (const [i, st] of stellen.entries()) for (const w of WARTEN) {
          const f = [...vorlauf(ns[i]), ...(w ? [{ t: "", n: w }] : []), ...FOLGE];
          const l2 = laufAus(f), e2 = await spielen(l2);
          if (process.env.LM_DEBUG) console.log(`         ${a.id}: bis ${st.toFixed(1)}, warten ${w}: ${e2.ende} ${e2.bilder}`);
          if (e2.ende === "geschafft") { lauf = l2; imSpiel = e2; folge = `bis ${st.toFixed(1)}, ${w} Bilder warten`; break suche; }
        }
        // Geduckt durch (Eingang der Geisterbahn, Bootshaus): vor dem Baustein hocken und hineinlaufen.
        if (imSpiel.ende !== "geschafft") geduckt: for (const [i, st] of stellen.entries()) for (const m of [40, 70, 100, 130, 160]) {
          const f = [...vorlauf(ns[i]), { t: "RD", n: m }, ...FOLGE];
          const l2 = laufAus(f), e2 = await spielen(l2);
          if (process.env.LM_DEBUG) console.log(`         ${a.id}: bis ${st.toFixed(1)}, ${m} Bilder geduckt: ${e2.ende} ${e2.bilder}`);
          if (e2.ende === "geschafft") { lauf = l2; imSpiel = e2; folge = `bis ${st.toFixed(1)}, ${m} Bilder geduckt`; break geduckt; }
        }
        // Mitfahren (Tretboot, Lore, Jolle ...): erst eine Folge suchen, nach der der Wolf auf dem Fahrzeug steht,
        // dann stehen bleiben, bis es drueben ist, und weiter wie oben.
        const ueberWasser = graben ? graben[0] : q.von;
        const steht = `(() => { const w = s.wolf, b = w.body; return (b.blocked.down || b.touching.down) && w.y / 48 < 12.7 && w.x / 48 > ${ueberWasser}; })()`;
        if (imSpiel.ende !== "geschafft") aufsteigen: for (const [i] of stellen.entries()) for (const w of WARTEN)
          for (const [r, j] of [[6, 10], [12, 10], [18, 10], [6, 16], [12, 16], [18, 16]]) {
            const auf = [...vorlauf(ns[i]), ...(w ? [{ t: "", n: w }] : []), { t: "R", n: r }, { t: "RJ", n: j }, { t: "", n: 40 }];
            const bis = auf.reduce((x, y) => x + y.n, 0);
            await spielen(laufAus(auf, undefined, bis));
            if (!(await wert(steht))) continue;
            for (let mit = 30; mit <= 660; mit += 30) {
              const l2 = laufAus([...auf, { t: "", n: mit }, ...FOLGE]), e2 = await spielen(l2);
              if (process.env.LM_DEBUG) console.log(`         ${a.id}: aufgestiegen (${i}, ${w}, ${r}, ${j}), ${mit} mitfahren: ${e2.ende} ${e2.bilder}`);
              if (e2.ende === "geschafft") {
                lauf = l2; imSpiel = e2;
                folge = `bis ${stellen[i].toFixed(1)}, ${w} Bilder warten, aufspringen, ${mit} Bilder mitfahren`;
                break aufsteigen;
              }
            }
          }
      }
      if (imSpiel.ende !== "geschafft" && zwei && a.id === "platten") {
        const e = bb.teile.at(-1), n1 = await bilderBis(e.x + 1.5);
        const n2 = await bilderBis(e.x + 6.5);
        for (const w of WARTEN) {
          const f1 = [...vorlauf(n1), { t: "", n: n2 + 30 + w }, ...FOLGE], f2 = [{ t: "", n: 30 }, ...vorlauf(n2), { t: "", n: 30 + w }, ...FOLGE];
          const l2 = laufAus(f1, f2), e2 = await spielen(l2);
          if (e2.ende === "geschafft") { lauf = l2; imSpiel = e2; folge = `beide auf ihrer Platte, ${w} Bilder warten`; break; }
        }
      }
      const fehlt = await werten(`globalThis.kulisseFehlt ?? []`);
      const nach = () => pruefseite.werten(`__pruefseite.nachspielen(${JSON.stringify(lauf)}, ${JSON.stringify(plan)})`, 600_000);
      const p1 = await nach(), p2 = await nach();
      const felder = ["ende", "bilder", "rang", "baelle", "endPruefsumme"];
      const gleich = p1.herkunft === "bauplan" && felder.every((f) => p1[f] === p2[f] && p1[f] === imSpiel[f]);
      pruefe(gleich && !fehlt.length && imSpiel.ende === "geschafft" && beweis !== false,
        `${a.wort.padEnd(16)} probiert${zwei ? " (zwei Folgen)" : ""}, Folge ${folge}: ${imSpiel.ende}, ${imSpiel.bilder} Bilder, ${imSpiel.rang ?? "-"}, Ende ${imSpiel.endPruefsumme}; Pruefseite zweimal ${gleich ? "bitgleich" : `ANDERS (${p1.ende ?? p1.fehler}/${p1.endPruefsumme}, ${p2.endPruefsumme})`}${fehlt.length ? `, FEHLT im Atlas: ${fehlt}` : ""}`);
      if (FOTOS) writeFileSync(join(FOTOS, `alle-beispiel-${a.id}.json`), JSON.stringify({ bauplan: plan, teile: bb.teile, folge,
        ergebnis: felder.reduce((o, f) => ({ ...o, [f]: imSpiel[f] }), {}) }));
    }
    if (neueFolgen) {
      const sortiert = Object.fromEntries(LT.TEIL_ARTEN.filter((a) => folgen.folgen[a.id]).map((a) => [a.id, folgen.folgen[a.id]]));
      writeFileSync(FOLGEN_DATEI, folgenText({ startwert: folgen.startwert, folgen: sortiert }));
      console.log(`  geschrieben: probe/levelmaker-zuzweit.json (${neueFolgen} neu aufgenommen)`);
    }
  } finally {
    if (pruefseite) await pruefseite.schliessen();
    await schliessen();
  }
}
