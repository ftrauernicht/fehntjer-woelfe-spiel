#!/usr/bin/env node
/**
 * EIN LANGER LAUF UND SEIN BERICHT - wo bleibt er haengen?
 *
 * Die Kampagne sagt nur "0 von 3". Der Bericht sagt, an welcher Kachel er
 * jedesmal stirbt, welche Abschnitte ihn Zeit kosten und was das Buch
 * inzwischen gelernt hat. Ohne das weiss man nur, DASS er scheitert.
 */
const PORT = Number(process.argv[2] ?? 9323);
const START = Number(process.argv[3] ?? 2);
const FRIST = Number(process.argv[4] ?? 180);
const REAKTION = Number(process.argv[5] ?? 0);

const liste = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const seite = liste.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
if (!seite) { console.error("Keine Seite auf diesem Port."); process.exit(2); }
const ws = new WebSocket(seite.webSocketDebuggerUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
let id = 0; const offen = new Map();
ws.onmessage = (e) => { const n = JSON.parse(e.data);
  if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); } };
const werten = (a) => new Promise((r, f) => { const i = ++id;
  offen.set(i, (x) => { const e = x.result?.exceptionDetails;
    if (e) f(new Error(e.exception?.description ?? e.text)); else r(x.result?.result?.value); });
  ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate",
    params: { expression: a, awaitPromise: true, returnByValue: true, timeout: 900000 } })); });

const e = await werten(`(async () => {
  const s = globalThis.messhaken.scene.getScene("probe");
  s.messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
  s.scene.restart();
  await new Promise(r => setTimeout(r, 700));
  const s2 = globalThis.messhaken.scene.getScene("probe");
  const k = await s2.botKampagne({
    name: "langer Lauf", startKachel: ${START}, zielKachel: 300,
    versuche: 1, frist: ${FRIST}, lernen: "durchgehend",
    schrauben: [{ haltedauer: 0.22, absprungVor: 0.5, modus: "durchkommen",
                  reaktion: ${REAKTION}, zittern: 0 }],
  }, "schnelllauf");
  return JSON.parse(JSON.stringify({ kampagne: k, bericht: s2.botBericht() }));
})()`);

const b = e.bericht ?? {};
console.log(`Takt ${e.kampagne.takt}x, Spielzeit ${e.kampagne.spielzeit} s`);
console.log(`weitestens Kachel ${b.weitestens}, Tode ${b.tode}, Treffer ${b.treffer}`);
console.log(`festgefahren ${b.festgefahren}x, Tritte ${b.tritte}`);
if (b.zaehsteAbschnitte?.length) {
  console.log("\nZaehste Abschnitte (Kachel: Sekunden):");
  for (const a of b.zaehsteAbschnitte.slice(0, 8))
    console.log(`   ${JSON.stringify(a)}`);
}
if (b.gelernt?.length) {
  console.log("\nGelernt:");
  for (const g of b.gelernt.slice(0, 14)) console.log(`   ${JSON.stringify(g)}`);
}
if (b.platin) console.log("\nPlatin:", JSON.stringify(b.platin));
ws.close();
