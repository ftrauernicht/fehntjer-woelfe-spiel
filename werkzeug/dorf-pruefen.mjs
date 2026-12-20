#!/usr/bin/env node
/**
 * HALTEN SICH DIE AUTOS AN DIE REGELN? - logik/dorf.ts ohne Browser.
 *
 * Aufruf: node werkzeug/dorf-pruefen.mjs
 *
 * Geprueft wird, was ein Kind im Spiel lernt und worauf sich ein Spieler
 * verlassen muss. Jede Aussage wird ueber den ganzen Takt durchprobiert,
 * nicht an einem guenstigen Augenblick. Exit 0 gruen, 1 rot.
 */
import * as D from "../src/logik/dorf.ts";
import { KACHEL, RENN_TEMPO, SPRUNG_HOEHE } from "../src/logik/werte.ts";

const DT = 1 / 60, Q = { x: 100 }, BODEN = 13;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
/** Ein Anlauf: wartet `warten` Sekunden am Bordstein, rennt dann hinueber. Getroffen? Wie lange dauert es? */
function anlauf(p0, warten, richtung = 1) {
  const a = { p: p0, haelt: 0, steht: 0 };
  const ende = Q.x + D.STRASSE_BREIT;
  let x = richtung > 0 ? Q.x - 1 : ende + 1, getroffen = false, t = 0;
  for (; richtung > 0 ? x < ende + 2 : x > Q.x - 2; t += DT) {
    const steht = t < warten;
    if (!steht) x += richtung * RENN_TEMPO / KACHEL * DT;
    D.autoSchritt(a, Q, DT, x, steht);
    if (D.autoTrifft(a, Q, x, BODEN, BODEN)) getroffen = true;
  }
  return { getroffen, a };
}
const phasen = Array.from({ length: 104 }, (_, i) => i * D.AUTO.TAKT / 104);

const blind = phasen.filter((p) => anlauf(p, 0).getroffen).length / phasen.length;
pruefe(blind > 0.1 && blind < 0.4, `Wer blind losrennt, wird in ${Math.round(blind * 100)} % der Faelle erwischt (10 bis 40 %)`);

// Wer steht, bis das Auto steht oder keins da ist, kommt immer heil hinueber.
for (const [name, r] of [["nach rechts", 1], ["zurueck", -1]]) {
  let schlimm = 0, laengste = 0;
  for (const p0 of phasen) {
    const a = { p: p0, haelt: 0, steht: 0 }, start = r > 0 ? Q.x - 1 : Q.x + D.STRASSE_BREIT + 1;
    let t = 0;
    for (; t < 10 && !(a.haelt && a.p >= D.AUTO.HALT - 1e-9); t += DT) D.autoSchritt(a, Q, DT, start, true);
    laengste = Math.max(laengste, t);
    for (let x = start; r > 0 ? x < Q.x + D.STRASSE_BREIT + 2 : x > Q.x - 2; x += r * 130 / KACHEL * DT) {   // im Kriechgang
      D.autoSchritt(a, Q, DT, x, false);
      if (D.autoTrifft(a, Q, x, BODEN, BODEN)) schlimm++;
    }
  }
  pruefe(!schlimm, `Wer wartet, bis es haelt, kommt ${name} auch kriechend heil hinueber (laengste Wartezeit ${laengste.toFixed(1)} s)`);
  pruefe(laengste <= D.AUTO.TAKT + D.WARTEN_LANG + DT, `... und wartet hoechstens einen Takt und den Augenblick, bis er bemerkt wird`);
}
{
  const a = { p: 0.5, haelt: 0, steht: 0 };
  for (let t = 0; t < 20; t += DT) D.autoSchritt(a, Q, DT, Q.x - 1, true);
  pruefe(a.p === D.AUTO.HALT, "Solange einer am Bordstein steht, bleibt das Auto stehen");
  for (let t = 0; t < 1.5; t += DT) D.autoSchritt(a, Q, DT, Q.x - 8, false);
  pruefe(a.p !== D.AUTO.HALT, "Geht er weg, faehrt es weiter");
}
pruefe(D.AUTO_HOCH * KACHEL > SPRUNG_HOEHE, `Ein Auto ist nicht zu ueberspringen: ${D.AUTO_HOCH} Kacheln gegen ${SPRUNG_HOEHE / KACHEL} Sprunghoehe`);
pruefe(D.KUGEL_RADIUS * 2 * KACHEL < SPRUNG_HOEHE / 2, "Eine Bosselkugel ist leicht zu ueberspringen");

{
  const e = { von: 10, bis: 20 }, w = { x: 10 * KACHEL, v: 0, leer: 0 };
  let t = 0;
  for (; t < 10 && w.x < 20 * KACHEL; t += DT) D.wagenSchritt(w, e, DT, true);
  pruefe(w.x === 20 * KACHEL && t < 4, `Der Einkaufswagen faehrt mit einem darauf in ${t.toFixed(1)} s ans Ziel`);
  for (t = 0; t < 15 && w.x > 10 * KACHEL; t += DT) D.wagenSchritt(w, e, DT, false);
  pruefe(w.x === 10 * KACHEL && t < 8, `Leer steht er nach ${t.toFixed(1)} s wieder an seinem Platz`);
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Die Autos halten sich an die Regeln.");
process.exit(rot ? 1 : 0);
