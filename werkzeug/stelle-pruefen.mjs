#!/usr/bin/env node
/**
 * IST DIESE STELLE UEBERHAUPT ZU SCHAFFEN - und mit wieviel Spielraum?
 *
 * Der Bot denkt hier NICHT mit: er spielt eine feste Tastenfolge ab.
 * Scheitert auch die, liegt es am Level. Klappt sie, lag es am Bot.
 *
 * Gesucht wird stufenweise - erst der Absprung, der auf dem naechsten Tritt
 * landet, dann von dort der naechste. Danach wird jeder Druck einzeln
 * verschoben, bis es bricht: diese Breite in Millisekunden ist die Zahl,
 * die ein Mensch treffen muss.
 */
const PORT = Number(process.argv[2] ?? 9323);
const START = Number(process.argv[3] ?? 176);
const HALTEN = Number(process.argv[4] ?? 0.22);

const liste = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const seite = liste.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
if (!seite) { console.error("Keine Seite auf diesem Port."); process.exit(2); }
const ws = new WebSocket(seite.webSocketDebuggerUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
let id = 0; const offen = new Map();
ws.onmessage = (e) => { const n = JSON.parse(e.data);
  if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
const werten = (a, frist = 600_000) => new Promise((r, f) => {
  const i = ++id;
  offen.set(i, (x) => { const e = x.result?.exceptionDetails;
    if (e) f(new Error(e.exception?.description ?? e.text));
    else r(x.result?.result?.value); });
  ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate",
    params: { expression: a, awaitPromise: true, returnByValue: true, timeout: frist } }));
});

/** Eine Reihe von Folgen fahren. `drucke` ist je Folge eine Liste von Zeiten. */
async function fahren(folgen, sekunden = 4) {
  return werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene("probe");
    const aus = [];
    for (const drucke of ${JSON.stringify(folgen)}) {
      const schritte = [{ ab: 0, tasten: ["rechts"] }];
      for (const t of drucke) {
        schritte.push({ ab: t, tasten: ["rechts", "springen"] });
        schritte.push({ ab: +(t + ${HALTEN}).toFixed(3), tasten: ["rechts"] });
      }
      const e = await s.botDrehbuch(${START}, schritte, ${sekunden});
      aus.push({ drucke, ende: e.ende, landungen: e.landungen,
                 weitestens: e.weitestens });
    }
    return aus;
  })()`);
}

const reihe = (von, bis, schritt) => {
  const a = [];
  for (let t = von; t <= bis + 1e-9; t += schritt) a.push(+t.toFixed(4));
  return a;
};
/** Wie breit ist das Fenster, und hat es Loecher? */
function fenster(treffer, alle) {
  if (!treffer.length) return null;
  const von = Math.min(...treffer), bis = Math.max(...treffer);
  const loch = alle.filter((t) => t > von && t < bis && !treffer.includes(t)).length;
  return { von, bis, ms: Math.round((bis - von) * 1000), loch };
}

console.log(`Start auf Kachel ${START}, Sprungtaste je ${HALTEN} s gehalten.\n`);

// --- Stufe 1: ein Druck. Wo landet er?
const t1e = reihe(0.0, 0.8, 1 / 60);
const a1 = await fahren(t1e.map((t) => [t]));
const gelandet = a1.filter((x) => x.landungen.length > 0);
console.log(`Stufe 1 - ein Sprung: ${gelandet.length} von ${a1.length} landen irgendwo.`);
const ziele = new Map();
for (const x of gelandet) {
  const k = x.landungen[0].toFixed(1);
  if (!ziele.has(k)) ziele.set(k, []);
  ziele.get(k).push(x.drucke[0]);
}
for (const [wo, wann] of [...ziele].sort((a, b) => +a[0] - +b[0])) {
  const f = fenster(wann, t1e);
  console.log(`   Landung bei ${wo}: Druck ${f.von.toFixed(3)}-${f.bis.toFixed(3)} s`
    + ` = ${f.ms} ms${f.loch ? ` (${f.loch} Loecher)` : ""}`);
}
const schonDurch = a1.filter((x) => x.ende === "geschafft");
if (schonDurch.length) {
  const f = fenster(schonDurch.map((x) => x.drucke[0]), t1e);
  console.log(`\n   MIT EINEM EINZIGEN SPRUNG DURCH: Druck ${f.von.toFixed(3)}`
    + `-${f.bis.toFixed(3)} s = ${f.ms} ms Spielraum.`);
}

// --- Stufe 2 und 3: auf dem besten ersten Sprung aufbauen
const bester = [...ziele].sort((a, b) => b[1].length - a[1].length)[0];
if (!bester) { console.log("Kein erster Sprung landet - hier ist nichts zu holen."); ws.close(); process.exit(0); }
const mitte = bester[1].sort((a, b) => a - b)[Math.floor(bester[1].length / 2)];
console.log(`\nWeiter mit erstem Druck ${mitte} s (Landung ${bester[0]}).`);

let folge = [mitte];
for (const stufe of [2, 3, 4]) {
  const naechste = reihe(folge[folge.length - 1] + 0.10,
                         folge[folge.length - 1] + 0.90, 1 / 60);
  const a = await fahren(naechste.map((t) => [...folge, t]));
  const durch = a.filter((x) => x.ende === "geschafft").map((x) => x.drucke[stufe - 1]);
  if (durch.length) {
    const f = fenster(durch, naechste);
    console.log(`\nStufe ${stufe} - MIT ${stufe} SPRUENGEN DURCH.`);
    console.log(`   Spielraum fuer den ${stufe}. Druck: ${f.von.toFixed(3)}`
      + `-${f.bis.toFixed(3)} s = ${f.ms} ms${f.loch ? ` (${f.loch} Loecher)` : ""}`);
    folge = [...folge, durch[Math.floor(durch.length / 2)]];
    console.log(`   Ganze Folge: ${folge.map((t) => t.toFixed(3)).join(" / ")} s`);
    break;
  }
  const weiter = a.filter((x) => x.landungen.length > folge.length - 1 + 1);
  if (!weiter.length) { console.log(`\nStufe ${stufe}: kein Druck bringt ihn weiter.`); break; }
  const beste2 = weiter.sort((x, y) => y.weitestens - x.weitestens)[0];
  folge = beste2.drucke;
  console.log(`Stufe ${stufe}: weiter bis ${beste2.weitestens}`
    + ` (Landungen ${JSON.stringify(beste2.landungen)}), Druck ${folge[stufe - 1]} s`);
}
ws.close();
