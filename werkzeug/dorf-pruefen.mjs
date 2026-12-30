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
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";

const DT = 1 / 60, BODEN = 13;
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
/**
 * Die Regeln gelten an jeder Querstrasse, auch an einer mit eigenem Takt
 * (beim Boesseln kommt seltener ein Auto, ADR 0090). Darum laufen sie fuer
 * den Takt des Dorfs und fuer jeden anderen, den ein Level setzt.
 */
function regeln(Q) {
  console.log(`  Takt ${D.autoTakt(Q)} s:`);
  /** Rennt ohne Warten hinueber. Rot gesehen? Nur gehupt worden? */
  function anlauf(p0, richtung = 1) {
    const a = { p: p0, haelt: 0, steht: 0 };
    const ende = Q.x + D.STRASSE_BREIT;
    let x = richtung > 0 ? Q.x - 1 : ende + 1, rot = false, hupe = false;
    for (; !rot && (richtung > 0 ? x < ende + 2 : x > Q.x - 2);) {
      x += richtung * RENN_TEMPO / KACHEL * DT;
      D.autoSchritt(a, Q, DT, x, false);
      const d = D.autoDroht(a, Q, x, BODEN, BODEN);
      rot ||= d === "rot"; hupe ||= d === "hupe";
    }
    return { rot, hupe };
  }
  const phasen = Array.from({ length: 104 }, (_, i) => i * D.autoTakt(Q) / 104);

  const laeufe = phasen.map((p) => anlauf(p)), anteil = (f) => laeufe.filter(f).length / laeufe.length;
  const blind = anteil((l) => l.rot), knapp = anteil((l) => l.hupe && !l.rot);
  pruefe(blind > 0.1 && blind < 0.4, `Wer blind losrennt, sieht in ${Math.round(blind * 100)} % der Faelle Rot (10 bis 40 %)`);
  pruefe(knapp < blind / 2, `Gehupt und trotzdem davongekommen: ${Math.round(knapp * 100)} % - die Hupe ist keine leere Drohung`);
  {
    // Wer auf der Fahrbahn stehen bleibt, kommt nie davon: Nach jeder Hupe folgt Rot.
    const a = { p: 0, haelt: 0, steht: 0 }; let gehupt = 0, rotNach = -1;
    for (let t = 0; t < D.autoTakt(Q) && rotNach < 0; t += DT) {
      D.autoSchritt(a, Q, DT, Q.x + 1, true);
      const d = D.autoDroht(a, Q, Q.x + 1, BODEN, BODEN);
      if (d === "hupe") gehupt += DT; else if (d === "rot") rotNach = gehupt;
    }
    pruefe(rotNach > 0.25, `Wer auf der Fahrbahn stehen bleibt, hoert ${rotNach.toFixed(2)} s die Hupe und sieht dann Rot`);
  }

  // Wer steht, bis das Auto steht oder keins da ist, kommt immer heil hinueber.
  for (const [name, r] of [["nach rechts", 1], ["zurueck", -1]]) {
    let schlimm = 0, laengste = 0;
    for (const p0 of phasen) {
      const a = { p: p0, haelt: 0, steht: 0 }, start = r > 0 ? Q.x - 1 : Q.x + D.STRASSE_BREIT + 1;
      let t = 0;
      for (; t < D.autoTakt(Q) + 2 && !(a.haelt && a.p >= D.AUTO.HALT - 1e-9); t += DT) D.autoSchritt(a, Q, DT, start, true);
      laengste = Math.max(laengste, t);
      for (let x = start; r > 0 ? x < Q.x + D.STRASSE_BREIT + 2 : x > Q.x - 2; x += r * 130 / KACHEL * DT) {   // im Kriechgang
        D.autoSchritt(a, Q, DT, x, false);
        if (D.autoDroht(a, Q, x, BODEN, BODEN)) schlimm++;
      }
    }
    pruefe(!schlimm, `Wer wartet, bis es haelt, kommt ${name} auch kriechend heil hinueber (laengste Wartezeit ${laengste.toFixed(1)} s)`);
    pruefe(laengste <= D.autoTakt(Q) + D.WARTEN_LANG + DT, `... und wartet hoechstens einen Takt und den Augenblick, bis er bemerkt wird`);
  }
}
const TAKTE = [...new Set([undefined, ...ALLE_LEVEL.flatMap(({ daten }) => (daten.QUERUNGEN ?? []).map((q) => q.takt))])];
for (const takt of TAKTE) regeln({ x: 100, ...(takt === undefined ? {} : { takt }) });
const Q = { x: 100 };

{
  const a = { p: 0.5, haelt: 0, steht: 0 };
  for (let t = 0; t < 20; t += DT) D.autoSchritt(a, Q, DT, Q.x - 1, true);
  pruefe(a.p === D.AUTO.HALT, "Solange einer am Bordstein steht, bleibt das Auto stehen");
  for (let t = 0; t < 1.5; t += DT) D.autoSchritt(a, Q, DT, Q.x - 8, false);
  pruefe(a.p !== D.AUTO.HALT, "Geht er weg, faehrt es weiter");
  // Hinueber, auf der anderen Kante umgekehrt und zurueck: dasselbe Auto wartet noch.
  const b = { p: 0.5, haelt: 0, steht: 0 }; let boese = 0;
  for (let t = 0; t < 4; t += DT) D.autoSchritt(b, Q, DT, Q.x - 1, true);
  const ende = Q.x + D.STRASSE_BREIT;
  for (let x = Q.x - 1, r = 1; x >= Q.x - 1;) {
    x += r * RENN_TEMPO / KACHEL * DT; if (x > ende + 0.8) r = -1;
    D.autoSchritt(b, Q, DT, x, false); if (D.autoDroht(b, Q, x, BODEN, BODEN)) boese++;
  }
  pruefe(!boese, "Wer drueben auf der Kante umkehrt, sieht nicht Rot");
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
