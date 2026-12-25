#!/usr/bin/env node
/**
 * SENKT DAS SPIEL DIE ZEICHENAUFLOESUNG ZUR RICHTIGEN ZEIT? - ohne Browser (ADR 0063).
 *
 * Aufruf: node werkzeug/bildrate-pruefen.mjs     (laeuft in `npm run level:pruefen` mit)
 *
 * Rechnet logik/bildrate.ts mit erfundenen Bilddauern nach: 60 und 120 Hz sind
 * fluessig, 40 Bilder je Sekunde nicht, Pausen und einzelne Ruckler loesen
 * nichts aus, entschieden wird erst nach vollem Fenster, gesenkt in Stufen bis 1.
 *
 * Exit 0 gruen, 1 rot.
 */
import { Bildrate, FENSTER_MS, stufeDarunter, bildrateZeile } from "../src/logik/bildrate.ts";

let fehler = 0;
const pruef = (ok, was) => { if (!ok) { fehler++; console.log(`ROT: ${was}`); } };
const lauf = (dauern) => { const r = new Bildrate(); for (const d of dauern) r.bild(d); return r; };
const wieder = (ms, sekunden) => Array.from({ length: Math.ceil(sekunden * 1000 / ms) }, () => ms);

pruef(!lauf(wieder(1000 / 60, 10)).zuLangsam(), "60 Hz gilt als zu langsam");
pruef(!lauf(wieder(1000 / 120, 10)).zuLangsam(), "120 Hz gilt als zu langsam");
pruef(lauf(wieder(25, 4)).zuLangsam(), "40 Bilder je Sekunde gelten nicht als zu langsam");
pruef(!lauf(wieder(25, FENSTER_MS / 1000 * 0.9)).zuLangsam(), "entschieden vor vollem Fenster");
// Ein Ladestoss: lauter Pausen und einzelne lange Bilder zwischen fluessigen.
const stoss = [...wieder(1000 / 60, 2), 900, 400, 1200, 40, 60, ...wieder(1000 / 60, 3)];
pruef(!lauf(stoss).zuLangsam(), "Pausen und einzelne Ruckler loesen das Senken aus");
// Erst langsam, dann fluessig: Das Fenster vergisst das Alte.
pruef(!lauf([...wieder(30, 5), ...wieder(1000 / 60, 4)]).zuLangsam(), "das Fenster vergisst alte Bilder nicht");

// Nach neu() erst wieder nach vollem Fenster, die Anzeige bleibt.
const n = lauf(wieder(25, 4)); n.neu();
pruef(!n.zuLangsam() && n.messung().bilder === 40, "neu() entscheidet sofort oder leert die Anzeige");
for (const d of wieder(25, 3)) n.bild(d);
pruef(n.zuLangsam(), "nach neu() und vollem Fenster nicht mehr zu langsam erkannt");

const m = lauf(wieder(1000 / 60, 3)).messung();
pruef(m.bilder >= 59 && m.bilder <= 61, `60 Hz misst ${m.bilder} Bilder je Sekunde`);
pruef(m.aussetzer === 0, "60 Hz hat Aussetzer");
const r = lauf([...wieder(1000 / 60, 1), 50, 50]).messung();
pruef(r.aussetzer === 2 && Math.round(r.laengstes) === 50, `Aussetzer ${r.aussetzer}, laengstes ${r.laengstes}`);
pruef(new Bildrate().messung().bilder === 0, "ohne Bilder nicht 0");

const stufen = []; for (let f = 2; f > 1; f = stufeDarunter(f)) stufen.push(f);
pruef(stufen.join() === "2,1.75,1.5,1.25", `Stufen ${stufen.join()}`);
pruef(stufeDarunter(1.86) === 1.75 && stufeDarunter(1) === 1, "Stufe unter 1,86 oder 1");

const zeile = bildrateZeile(m, 1.5, 2, "gesenkt");
pruef(/^60 Bilder\/s .* Zeichnen 1,5×, gesenkt von 2×$/.test(zeile), `Zeile: ${zeile}`);

console.log(fehler ? `bildrate-pruefen: ROT (${fehler})` : "bildrate-pruefen: GRUEN");
process.exit(fehler ? 1 : 0);
