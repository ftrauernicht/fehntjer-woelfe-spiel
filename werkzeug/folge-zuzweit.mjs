#!/usr/bin/env node
/**
 * EINE FESTE FOLGE FUER ZWEI - der Nachweis, dass ein Level zu zweit geht (ADR 0053).
 *
 * Aufruf (Spielserver muss laufen):
 *   SPIEL_URL=http://localhost:5213/ node werkzeug/folge-zuzweit.mjs --regie werkzeug/regie/<level>.mjs [--port 9838]
 *   SPIEL_URL=http://localhost:5213/ node werkzeug/folge-zuzweit.mjs --pruefen probe/<level>-zuzweit.json [--port 9838]
 *
 * Der Lerner spielt nur allein. Zu zweit beweist eine feste Tastenfolge, dass
 * ein Level zu schaffen ist: Bild fuer Bild die Tasten beider Spieler, in der
 * Schreibweise der Folgen mit einem Strich vor Spieler 2 ("RJ|LS").
 *
 * --regie  ERZEUGT die Folge. Eine Regie (werkzeug/regie/*.mjs) ist eine Liste
 *          von Schritten: diese Tasten halten, bis eine Bedingung gilt oder n
 *          Bilder lang. Die Bedingung darf auf beide Woelfe schauen (a, b: x, y,
 *          unten in Kacheln, boden, lebt, blase, vx, vy), auf die Koop-Stellen (k)
 *          und auf die Szene (s). Gespielt wird mit `botRegie`, im Spieltakt,
 *          verwundbar, ohne Einsetzen - wie ein Mensch vom Start an.
 *          Heraus kommt probe/<level>-zuzweit.json. Danach wird sofort geprueft.
 * --pruefen spielt die gespeicherte Folge OHNE Regie ab: zweimal schnell, einmal
 *          mit Zeichnen. Gruen heisst: geschafft, und alle drei Laeufe enden mit
 *          derselben Pruefsumme wie die Aufnahme.
 *
 * Exit 0 gruen, 1 rot.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { messChrome } from "./mess-chrome.mjs";

const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const PORT = Number(arg("--port", 9838));
const REGIE = arg("--regie", null), PRUEFEN = arg("--pruefen", null);
const SPIEL_URL = process.env.SPIEL_URL ?? "http://localhost:5180/";
if (!REGIE && !PRUEFEN) { console.error("--regie <datei> oder --pruefen <datei>"); process.exit(2); }

const regie = REGIE ? (await import(pathToFileURL(resolve(REGIE)).href)).default : null;
const datei = PRUEFEN ? JSON.parse(readFileSync(PRUEFEN, "utf8")) : null;
const level = regie?.level ?? datei.level;
const url = new URL(SPIEL_URL);
url.searchParams.set("level", level);
url.searchParams.set("spieler", "2");
const { werten, schliessen } = await messChrome({ url: url.href, level, port: PORT });
const S = `messhaken.scene.getScene("probe")`;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

/** Was am Ende eines Laufs zaehlt. */
const AUSWERTEN = `({ ende: e.ende, bilder: e.bilder, sekunden: +(e.bilder / 60).toFixed(1),
  endPruefsumme: e.endPruefsumme, getreten: s.getreten, baelle: s.baelleGesamt, gefuellt: s.gefuellt,
  pokale: s.pokale.filter((p) => !p.bild.visible).length, stuerze: s.stuerze,
  woelfe: s.woelfe.map((z) => +(z.wolf.x / 48).toFixed(2)) })`;

try {
  await werten(`(async () => { for (let i = 0; i < 300; i++) { const s = ${S}; if (s?.woelfe?.length === 2 && s.schleifeSchlaeft !== undefined) return; await new Promise((r) => setTimeout(r, 50)); } throw new Error("Szene mit zwei Woelfen kam nicht hoch"); })()`);
  const levelSumme = await werten(`${S}.levelSumme`);
  let folge, startwert, aufnahme;

  if (regie) {
    console.log(`Regie fuer ${level}: ${regie.schritte.length} Schritte`);
    startwert = regie.startwert ?? 7;
    const r = await werten(`(async () => {
      const s = ${S};
      const schritte = ${JSON.stringify(regie.schritte)};
      const lage = (z) => { const k = z.wolf.body; return { x: z.wolf.x / 48, y: z.wolf.y / 48, unten: k.bottom / 48,
        boden: k.blocked.down || k.touching.down, lebt: z.lebt, blase: !!z.blase, vx: k.velocity.x, vy: k.velocity.y }; };
      const tests = schritte.map((st) => st.bis ? new Function("a", "b", "k", "s", "bild", "seit", "return (" + st.bis + ");") : null);
      let j = 0, ab = 0, fehler = null;
      const protokoll = [];
      const mitTritt = (t) => { const [e, z = ""] = t.split("|"); return (e.includes("S") ? e : e + "S") + "|" + (z.includes("S") ? z : z + "S"); };
      const waehle = (i) => {
        for (;;) {
          if (j >= schritte.length) return null;
          const st = schritte[j], seit = i - ab;
          let weiter;
          if (st.bis) {
            weiter = tests[j](lage(s.woelfe[0]), lage(s.woelfe[1]), s.koopStellen?.stand, s, i, seit);
            if (!weiter && seit >= (st.frist ?? 1200)) {
              fehler = "Schritt " + j + " (" + (st.was ?? st.bis) + ") nach " + seit + " Bildern nicht erreicht; Woelfe bei "
                + s.woelfe.map((z) => (z.wolf.x / 48).toFixed(2) + "/" + (z.wolf.y / 48).toFixed(2)).join(" und ");
              return null;
            }
          } else weiter = seit >= st.n;
          if (!weiter) return st.tritt && seit % 12 < 2 ? mitTritt(st.t) : st.t;
          protokoll.push({ schritt: j, was: st.was ?? "", bild: i });
          j++; ab = i;
        }
      };
      const e = await s.botRegie(waehle, ${regie.max ?? 20000}, { startwert: ${startwert}, abbrechenBeiTod: false, abbrechenBeiZiel: true, zellenAlle: 0 });
      return { fehler, protokoll, folge: e.folge, erg: ${AUSWERTEN} };
    })()`);
    for (const p of r.protokoll) if (p.was) console.log(`  Bild ${String(p.bild).padStart(5)}  ${p.was}`);
    if (r.fehler) { console.log(`ROT: ${r.fehler}`); process.exitCode = 1; throw new Error("Regie gescheitert"); }
    console.log(`  Regie: ${r.erg.ende} nach ${r.erg.sekunden} s, ${r.erg.getreten}/${r.erg.baelle} Baelle, ${r.erg.pokale} Pokale, ${r.erg.gefuellt} im Pokal`);
    folge = r.folge;
    aufnahme = r.erg;
    const ziel = arg("--aus", `probe/${level}-zuzweit.json`);
    writeFileSync(ziel, JSON.stringify({ art: "folge-zuzweit", version: 1, level, levelPruefsumme: levelSumme,
      spieler: 2, startwert, ergebnis: aufnahme, folge }, null, 0).replace(/\},\{/g, "},\n{") + "\n");
    console.log(`  geschrieben: ${ziel} (${folge.length} Abschnitte)`);
  } else {
    folge = datei.folge; startwert = datei.startwert; aufnahme = datei.ergebnis;
    if (datei.levelPruefsumme !== levelSumme)
      console.log(`  WARNUNG: Leveldaten geaendert (Aufnahme ${datei.levelPruefsumme}, jetzt ${levelSumme})`);
  }

  console.log("Nachweis: die feste Folge, ohne Regie");
  const lauf = (opt) => werten(`(async () => { const s = ${S};
    const e = await s.botFolge(null, ${JSON.stringify(folge)}, ${JSON.stringify({ startwert, abbrechenBeiTod: false, abbrechenBeiZiel: true, zellenAlle: 0, ...opt })});
    return ${AUSWERTEN}; })()`);
  const laeufe = [await lauf({}), await lauf({}), await lauf({ echtzeit: true, tempo: 6 })];
  laeufe.forEach((l, i) => console.log(`  Lauf ${i + 1}${i === 2 ? " (gezeichnet)" : ""}: ${l.ende}, ${l.sekunden} s, `
    + `${l.getreten}/${l.baelle} Baelle, ${l.pokale} Pokale, ${l.gefuellt} im Pokal, Pruefsumme ${l.endPruefsumme}`));
  pruefe(laeufe.every((l) => l.ende === "geschafft"), "die Folge schafft das Level, zu zweit");
  pruefe(laeufe.every((l) => l.endPruefsumme === aufnahme.endPruefsumme && l.bilder === aufnahme.bilder),
    `GLEICH: alle drei Laeufe enden wie die Aufnahme (${aufnahme.bilder} Bilder, ${aufnahme.endPruefsumme})`);
} catch (e) {
  if (!process.exitCode) { console.log(`ROT: ${e.message}`); process.exitCode = 1; }
} finally {
  await schliessen();
}
if (!process.exitCode) {
  console.log(rot ? `ROT: ${rot}` : "GRUEN: Die Folge schafft das Level zu zweit, Bild fuer Bild gleich.");
  process.exitCode = rot ? 1 : 0;
}
