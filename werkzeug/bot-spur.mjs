#!/usr/bin/env node
/**
 * EINE SPUR FAHREN - wo springt er ab, wo setzt er auf.
 *
 * Nutzt eine schon laufende Chrome-Instanz des Treibers (Standard 9323).
 * Die Kampagne sagt, WIE OFT es klappte; diese Spur sagt, WARUM.
 */
const PORT = Number(process.argv[2] ?? 9323);
const KACHEL = Number(process.argv[3] ?? 178);

const liste = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
const seite = liste.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
if (!seite) { console.error("Keine Seite auf diesem Port."); process.exit(2); }

const ws = new WebSocket(seite.webSocketDebuggerUrl);
await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
let id = 0;
const offen = new Map();
ws.onmessage = (e) => {
  const n = JSON.parse(e.data);
  if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
};
const werten = (ausdruck) => new Promise((r, f) => {
  const i = ++id;
  offen.set(i, (a) => {
    const x = a.result?.exceptionDetails;
    if (x) f(new Error(x.exception?.description ?? x.text));
    else r(a.result?.result?.value);
  });
  ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate",
    params: { expression: ausdruck, awaitPromise: true,
              returnByValue: true, timeout: 120_000 } }));
});

const STUFEN = [
  { name: "maschine  (reaktion 0)",    reaktion: 0 },
  { name: "geuebt    (reaktion 0.08)", reaktion: 0.08 },
  { name: "normal    (reaktion 0.16)", reaktion: 0.16 },
  { name: "anfaenger (reaktion 0.28)", reaktion: 0.28 },
];

for (const st of STUFEN) {
  const sch = { haltedauer: 0.22, absprungVor: 0.5, modus: "durchkommen",
                reaktion: st.reaktion, zittern: 0 };
  const e = await werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene("probe");
    return JSON.parse(JSON.stringify(
      await s.botSpur(${KACHEL}, ${JSON.stringify(sch)}, 4)));
  })()`);
  console.log(`${st.name}: ${e.ende.padEnd(10)} `
    + `Absprung ${JSON.stringify(e.abspruenge)}  `
    + `Landung ${JSON.stringify(e.landungen)}  `
    + `weitestens ${e.weitestens}`);
  if (process.argv.includes("--spur")) {
    console.log("   " + e.spur.map((p) => `${p.t}:${p.x}/${p.y}${p.boden ? "B" : "-"}`).join("  "));
  }
}
ws.close();
