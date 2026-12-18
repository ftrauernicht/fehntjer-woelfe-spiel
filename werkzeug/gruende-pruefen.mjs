#!/usr/bin/env node
/**
 * GRUENDE PRUEFEN - meldet das Spiel den richtigen Grund?
 *
 * Aufruf:
 *   SPIEL_URL=http://localhost:5181/ node werkzeug/gruende-pruefen.mjs
 *        [--port 9412] [--startwert 7] [--zeigen] [--sichtbar]
 *
 * Das Ereignisbuch (logik/ereignisse.ts) ist nur so viel wert wie seine
 * Gruende. Ob "wasser" wirklich Wasser heisst, laesst sich nicht am Code
 * ablesen, sondern nur am Spiel: Hier wird jeder Fall ABSICHTLICH
 * herbeigefuehrt - ins Wasser laufen, in einen Fuchs, gegen den Steg,
 * gegen eine Stufe, einen Ball treten - und verglichen, was das Buch dazu
 * sagt.
 *
 * Jeder Fall ist ein angekuendigter Botlauf (fester Startwert), also
 * wiederholbar: Ein roter Fall ist beim naechsten Aufruf genauso rot.
 *
 * Die Stellen fuer "steckt" laufen UNVERWUNDBAR. Dort soll die Stelle
 * gemessen werden, nicht der Fuchs, der zufaellig gerade schiesst und den
 * Wolf vom Hindernis wegstoesst.
 *
 * Zwei Faelle brauchen etwas anderes als "rechts halten" und laufen darum
 * als Drehbuch (`botDrehbuch`, feste Tasten): der Steg, weil sein Duckgang
 * am Boden nur von RECHTS zu erreichen ist (von links steht der
 * Heuballenstapel 153,4-154,9 direkt davor, und von dessen Oberkante aus
 * ist der Steg eine Wand), und die Kante, weil dort gerade NICHTS
 * gedrueckt werden soll. Das Drehbuch gibt kein Buch zurueck; es wird
 * vorher geleert und hinterher gelesen.
 *
 * `--zeigen` druckt zu jedem Fall das ganze Buch.
 * Exit-Code 1, sobald ein Fall rot ist.
 */
import { messChrome } from "./mess-chrome.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9412));
const STARTWERT = Number(schalter("--startwert", 7));
const ZEIGEN = process.argv.includes("--zeigen");
const SICHTBAR = process.argv.includes("--sichtbar");

const kurz = (e) => `${e.art}/${e.grund}@${e.x}`;
const letztes = (buch, art) => [...buch].reverse().find((e) => e.art === art) ?? null;

/**
 * DIE FAELLE. `kachel` ist der Einsetzpunkt, `marken` wie im Durchlauf
 * (rechts wird immer gehalten). Die Stellen stammen aus level-probe.ts und
 * sind mit `gelaende-lesen.mjs` nachgesehen.
 */
const FAELLE = [
  {
    name: "1 ins Wasser laufen",
    // Vom Start nur rechts: Der erste Kanal beginnt bei 15.
    kachel: 2, marken: [], sekunden: 12, verwundbar: true,
    pruefen: (r) => {
      const t = letztes(r.ereignisse, "tod");
      return r.ende === "gestorben" && t?.grund === "wasser"
        ? null : `erwartet gestorben + tod/wasser, war ${r.ende} + ${t ? kurz(t) : "kein tod"}`;
    },
  },
  {
    name: "2 in einen Fuchs laufen (drei Karten)",
    // Der lange flache Lauf 186-214: Der Fuchs bei 196 patrouilliert
    // 188-212, und es gibt kein Wasser in Rueckstossweite - der Wolf
    // laeuft nach jedem Stoss wieder hinein, bis die dritte Karte faellt.
    kachel: 190, marken: [], sekunden: 25, verwundbar: true,
    pruefen: (r) => {
      const treffer = r.ereignisse.filter((e) => e.art === "treffer");
      const fuchs = treffer.filter((e) => e.grund === "fuchs");
      const t = letztes(r.ereignisse, "tod");
      if (!fuchs.length) return `kein treffer/fuchs (Treffer: ${treffer.map(kurz).join(", ") || "keine"})`;
      if (r.ende !== "gestorben" || t?.grund !== "gegner")
        return `erwartet gestorben + tod/gegner, war ${r.ende} + ${t ? kurz(t) : "kein tod"}`;
      // Die dritte Karte ist das letzte Ereignis - nichts darf danach kommen.
      const zuletzt = r.ereignisse[r.ereignisse.length - 1];
      if (zuletzt !== undefined && (zuletzt.art !== "tod" || zuletzt.grund !== "gegner"))
        return `nach dem Platzverweis kam noch ${kurz(zuletzt)}`;
      if (treffer.length < 3) return `tod/gegner nach nur ${treffer.length} Treffern`;
      return null;
    },
  },
  {
    name: "3 stehend unter den niedrigen Steg",
    // NIEDRIG [155, 161, 11.3]: Unterkante 1,7 Kacheln ueber dem Boden.
    // Von rechts, am Boden, ohne zu ducken nach links hinein.
    drehbuch: [{ ab: 0, tasten: ["links"] }], kachel: 161.6, sekunden: 5,
    pruefen: (r) => {
      const s = letztes(r.ereignisse, "steckt");
      return s?.grund === "decke" ? null : `erwartet steckt/decke, war ${s ? kurz(s) : "kein steckt"}`;
    },
  },
  {
    name: "4 gegen eine Stufe ohne Sprung",
    // Die Hochmoorkante [82, 95, 10] steht drei Kacheln hoch auf [77, 95, 13].
    kachel: 78, marken: [], sekunden: 10, verwundbar: false,
    pruefen: (r) => {
      const s = letztes(r.ereignisse, "steckt");
      return r.ende === "steckt" && s?.grund === "wand"
        ? null : `erwartet steckt + steckt/wand, war ${r.ende} + ${s ? kurz(s) : "kein steckt"}`;
    },
  },
  {
    name: "5 einen Ball treten",
    // Der erste Ball liegt bei 6 - eine Kachel davor wird geschossen.
    kachel: 2, marken: [{ beiX: 4.6, halten: 0.3, art: "schiessen" }],
    sekunden: 3, verwundbar: true,
    pruefen: (r) => r.ereignisse.some((e) => e.art === "fortschritt" && e.grund === "ball-getreten")
      ? null : "kein fortschritt/ball-getreten im Buch",
  },
  {
    name: "6 an der Kante stehen bleiben",
    // Der erste Kanal beginnt bei 15. Eingesetzt bei 14,5, keine Taste.
    drehbuch: [{ ab: 0, tasten: [] }], kachel: 14.5, sekunden: 5,
    pruefen: (r) => {
      const s = letztes(r.ereignisse, "steckt");
      return s?.grund === "kante" ? null : `erwartet steckt/kante, war ${s ? kurz(s) : "kein steckt"}`;
    },
  },
];

const { werten, schliessen } = await messChrome({ port: PORT, sichtbar: SICHTBAR });
let rot = 0;
try {
  for (const f of FAELLE) {
    const r = await werten(`(async () => {
      const hol = () => globalThis.messhaken.scene.getScene("probe");
      const s = hol();
      s.messungAnkuendigen(${STARTWERT});
      s.scene.restart();
      for (let i = 0; i < 200; i++) {
        await new Promise(r => setTimeout(r, 20));
        const t = hol();
        if (t && t.wolf && t.wolf.body) break;
      }
      const s2 = hol();
      if (!s2 || !s2.wolf || !s2.wolf.body) throw new Error("Szene kam nach 4 s nicht hoch");
      ${f.drehbuch ? `
      s2.ereignisbuchLeeren();
      const r = await s2.botDrehbuch(${f.kachel}, ${JSON.stringify(f.drehbuch)}, ${f.sekunden});
      return { ...r, ereignisse: s2.ereignisbuch() };` : `
      return await s2.botLauf(${f.kachel}, ${JSON.stringify(f.marken)}, ${f.sekunden},
                              undefined, false, 1, ${f.verwundbar});`}
    })()`, 300_000);
    const fehler = Array.isArray(r?.ereignisse) ? f.pruefen(r) : "kein Ereignisbuch im Ergebnis";
    if (fehler) rot++;
    console.log(`${fehler ? "ROT " : "GRUEN"}  ${f.name.padEnd(40)} ende ${String(r?.ende).padEnd(9)}`
      + ` bei ${r?.weitestens}` + (fehler ? `  - ${fehler}` : ""));
    const buch = r?.ereignisse ?? [];
    if (ZEIGEN || fehler)
      for (const e of buch) console.log(`         bild ${String(e.bild).padStart(5)}  `
        + `${e.art}/${e.grund}  x ${e.x}  y ${e.y}`);
    else console.log(`         ${buch.map(kurz).join("  ") || "(leer)"}`);
  }
} finally {
  await schliessen();
}
console.log(rot ? `ROT: ${rot} von ${FAELLE.length} Faellen falsch.`
                : `GRUEN: alle ${FAELLE.length} Faelle melden den richtigen Grund.`);
process.exit(rot ? 1 : 0);
