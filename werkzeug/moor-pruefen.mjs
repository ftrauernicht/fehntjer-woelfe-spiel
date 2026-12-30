#!/usr/bin/env node
/**
 * GIBT DER BODEN FAIR NACH? - ohne Browser, aus den Leveldaten (ADR 0093).
 *
 * Aufruf: node werkzeug/moor-pruefen.mjs     (laeuft in `npm run level:pruefen` mit)
 *
 * Fuer jedes Level mit SODEN oder LOREN:
 *
 *   1. Eine frische Sode traegt einen, der stehen bleibt, mindestens FRIST
 *      Sekunden, bevor die Pfoten nass sind, und taucht in hoechstens zwei
 *      Sekunden wieder ganz auf. In Schritten von 1/60 s nachgerechnet: Sie
 *      sinkt nur unter Last, steigt nur ohne, nie ueber den Anfang hinaus.
 *   2. Jede Sode liegt ganz in einer weichen Stelle (KANAL): Sie sinkt ins
 *      Wasser, nicht in den Boden.
 *   3. Von Stand zu Stand (Ufer, Sode, Bohlenweg) sind es hoechstens LUECKE
 *      Kacheln: Auch wer auf einer Sode erst stehen bleibt und dann ohne Anlauf
 *      springt, kommt hinueber. Neben einer Sode mindestens eine halbe Kachel,
 *      damit man das Wasser dazwischen sieht; der Bohlenweg darf am Ufer anstossen.
 *   4. Vor jeder weichen Stelle mit Soden oder Lore steht ein Rettungspunkt an
 *      Land, hoechstens VOR Kacheln davor und hinter der vorigen.
 *   5. Kein Fuchs und kein Keiler hat sein Revier ueber einer weichen Stelle
 *      mit Soden oder Lore, keiner naeher als zwei Kacheln am Ufer davor und
 *      keiner in den drei Kacheln dahinter: Wer dort ansetzt, soll auf die Soden
 *      schauen, nicht auf den Fuchs, und wer ankommt, landet nicht auf ihm.
 *   6. Eine Lore faehrt von Ufer zu Ufer derselben Stelle und hat dort keine
 *      Soden neben sich. Die Stelle ist breiter als der weiteste Sprung (dann
 *      braucht man sie wirklich).
 *   7. Kein Ball liegt auf einer Sode: Er sinke mit ihr unter.
 *
 * Exit 0 gruen, 1 rot.
 */
import { ALLE_LEVEL } from "../src/logik/level-liste.ts";
import { LORE_BREIT, SODE_BREIT, SODE_GANZ, SODE_NASS, SODE_STEIGT, sodeFrist, sodeSchritt } from "../src/logik/moor.ts";
import { GEMESSEN, KACHEL } from "../src/logik/werte.ts";

const FRIST = 2, LUECKE = 2.5, VOR = 30;
const WEITESTER = GEMESSEN.sprungWeite / KACHEL;

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

// 1. Die Sode selbst, unabhaengig vom Level.
{
  console.log(`Die Sode (sinkt in ${sodeFrist().toFixed(2)} s bis zum Wasser, taucht in ${(SODE_GANZ / SODE_STEIGT).toFixed(2)} s auf):`);
  pruefe(sodeFrist() >= FRIST, `Frist ${sodeFrist().toFixed(2)} s bis nasse Pfoten (mindestens ${FRIST} s)`);
  pruefe(SODE_GANZ / SODE_STEIGT <= 2, `ganz unten bis ganz oben in ${(SODE_GANZ / SODE_STEIGT).toFixed(2)} s (hoechstens 2 s)`);
  let t = 0, ok = true, bis = null;
  for (let i = 0; i < 600; i++) {
    const last = i < 300, neu = sodeSchritt(t, last, 1 / 60);
    if (last ? neu < t : neu > t) ok = false;
    if (neu < 0 || neu > SODE_GANZ) ok = false;
    if (last && bis === null && neu >= SODE_NASS) bis = (i + 1) / 60;
    t = neu;
  }
  pruefe(ok && t === 0, "sinkt nur unter Last, steigt nur ohne, bleibt zwischen 0 und ganz unten, kommt ganz zurueck");
  pruefe(bis !== null && Math.abs(bis - sodeFrist()) < 1 / 30, `in 1/60-s-Schritten nass nach ${bis?.toFixed(3)} s`);
}

for (const { name, daten: L } of ALLE_LEVEL) {
  if (!L.SODEN?.length && !L.LOREN?.length) continue;
  console.log(`Soden und Loren in "${name}":`);
  const boden = L.BODEN_ZEILE;
  const stelleVon = (a, b) => L.KANAL.find(([v, w]) => a >= v && b <= w);
  const gegner = [...L.FUECHSE, ...L.KEILER];
  const soden = (L.SODEN ?? []).map(([x, zeile = boden]) => ({ von: x, bis: x + SODE_BREIT, zeile }));

  // 2.
  for (const s of soden) {
    const k = stelleVon(s.von, s.bis);
    pruefe(!!k && s.zeile === boden, `Sode ${s.von}: ${k ? `im Moor ${k[0]}-${k[1]}` : "NICHT ganz im Moor"}${s.zeile === boden ? "" : `, Zeile ${s.zeile} statt ${boden}`}`);
  }

  const stellen = L.KANAL.filter(([v, w]) => soden.some((s) => s.von >= v && s.bis <= w) || (L.LOREN ?? []).some((e) => e.von >= v && e.bis + LORE_BREIT <= w + 1e-9));
  for (const [v, w] of stellen) {
    const hier = soden.filter((s) => s.von >= v && s.bis <= w);
    const lore = (L.LOREN ?? []).find((e) => e.von >= v - 1e-9 && e.bis + LORE_BREIT <= w + 1e-9);

    // 3. Von Stand zu Stand.
    if (hier.length) {
      const bohlen = (L.EINWEG ?? []).filter(([a, b, z]) => z === boden && a >= v && b <= w).map(([a, b]) => ({ von: a, bis: b }));
      const staende = [{ von: v - 1, bis: v }, ...hier.map((s) => ({ ...s, sode: true })), ...bohlen, { von: w, bis: w + 1 }].sort((p, q) => p.von - q.von);
      const paare = staende.slice(1).map((s, i) => ({ l: +(s.von - staende[i].bis).toFixed(3), sode: s.sode || staende[i].sode }));
      const ok = paare.every((p) => p.l <= LUECKE && (p.sode ? p.l >= 0.5 : p.l >= 0));
      pruefe(ok, `Moor ${v}-${w}: ${hier.length} Soden, Luecken ${paare.map((p) => p.l).join(" / ")} Kacheln (an einer Sode 0,5 bis ${LUECKE})`);
    }

    // 4. Rettungspunkt davor.
    const vorige = Math.max(-Infinity, ...L.KANAL.filter(([, b]) => b <= v && !(b === v)).map(([, b]) => b));
    const rettung = L.RETTUNG.filter((r) => r < v && r > vorige && r >= v - VOR);
    pruefe(rettung.length > 0, `Moor ${v}-${w}: ${rettung.length ? `Rettungspunkt bei ${rettung.at(-1)}, ${(v - rettung.at(-1)).toFixed(1)} Kacheln davor` : `KEIN Rettungspunkt in den ${VOR} Kacheln davor`}`);

    // 5. Gegner.
    const nah = gegner.filter(([, , a, b]) => a < w + 3 && b > v - 2);
    pruefe(!nah.length, `Moor ${v}-${w}: ${nah.length ? `Gegner zu nah: ${nah.map((g) => g[0]).join(", ")}` : "kein Gegner darueber, am Ufer davor oder an der Landung"}`);

    // 6. Lore.
    if (lore) {
      const ufer = Math.abs(lore.von - v) < 1e-9 && Math.abs(lore.bis + LORE_BREIT - w) < 1e-9;
      pruefe(ufer && !hier.length, `Lore ${lore.von}-${(lore.bis + LORE_BREIT).toFixed(1)}: ${ufer ? "von Ufer zu Ufer" : "NICHT buendig an beiden Ufern"}${hier.length ? ", aber Soden daneben" : ""}`);
      pruefe(w - v > WEITESTER, `Lore ${lore.von}: Moor ${w - v} Kacheln breit, weiter als der weiteste Sprung (${WEITESTER.toFixed(1)})`);
    }
  }

  // 7. Keine Baelle auf Soden.
  const drauf = L.BAELLE.filter(([x]) => soden.some((s) => x + 0.35 > s.von && x + 0.35 < s.bis)
    && !(L.EINWEG ?? []).some(([a, b, z]) => x + 0.35 > a && x + 0.35 < b && z < boden));
  pruefe(!drauf.length, drauf.length ? `Ball auf einer Sode: ${drauf.map((b) => b[0]).join(", ")}` : "kein Ball liegt auf einer Sode");
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Der Boden gibt fair nach.");
process.exit(rot ? 1 : 0);
