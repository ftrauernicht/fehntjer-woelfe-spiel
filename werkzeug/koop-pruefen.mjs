#!/usr/bin/env node
/**
 * RECHNET DER KOOP RICHTIG? - logik/koop.ts und autoSchrittAlle ohne Browser (ADR 0049).
 *
 * Aufruf: node werkzeug/koop-pruefen.mjs
 *
 * Geprueft wird, was zwei Kinder an einem Geraet erleben muessen: Die Kamera
 * hat beide im Bild, der Bildrand zieht den hinteren mit, die Blase kommt beim
 * anderen an und platzt erst, wenn er steht, und ein Auto faehrt nicht los,
 * solange einer von beiden noch wartet. Exit 0 gruen, 1 rot.
 *
 * Was im Browser geschieht (zwei Woelfe, Kamera, Blase, gemeinsames Tor),
 * prueft werkzeug/zuzweit-pruefen.mjs.
 */
import * as K from "../src/logik/koop.ts";
import * as D from "../src/logik/dorf.ts";
import { BILD, KACHEL, k } from "../src/logik/werte.ts";

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const DT = 1 / 60;
const WELT = { links: 0, oben: -k(4), rechts: k(500), unten: k(15) };

/** Liegt der ganze Wolf (Fuss bis Kopf) mit Rand im Bild? */
function imBild(blick, w, bild = BILD) {
  const b = bild.breite / blick.zoom, h = bild.hoehe / blick.zoom;
  return w.x > blick.x - b / 2 + k(1) && w.x < blick.x + b / 2 - k(1)
    && w.y - k(2) >= blick.y - h / 2 - 0.01 && w.y <= blick.y + h / 2 + 0.01;
}

console.log("Kamera");
{
  const nah = K.kameraZiel([{ x: k(100), y: k(13) }, { x: k(104), y: k(13) }], WELT);
  pruefe(nah.zoom === 1, `Nah beieinander zoomt sie nicht (Zoom ${nah.zoom})`);
  pruefe(Math.abs(nah.x - k(102)) < 1e-9, "und schaut auf die Mitte zwischen beiden");
  let schlimmster = 1, alleDrin = true;
  for (let d = 0; d <= K.MAX_ABSTAND.x; d += 7) for (const dy of [0, -k(3), -k(6), k(-9)]) {
    const a = { x: k(200), y: k(13) }, b = { x: k(200) + d, y: k(13) + dy };
    const z = K.kameraZiel([a, b], WELT);
    schlimmster = Math.min(schlimmster, z.zoom);
    if (!imBild(z, a) || !imBild(z, b)) alleDrin = false;
  }
  pruefe(alleDrin, `Bis zum groessten Abstand (${(K.MAX_ABSTAND.x / KACHEL).toFixed(1)} Kacheln) sind beide ganz im Bild`);
  pruefe(schlimmster >= K.KOOP.ZOOM_MIN - 1e-9, `Sie zoomt nie weiter heraus als ${K.KOOP.ZOOM_MIN} (kleinster ${schlimmster.toFixed(3)})`);
  const breit = K.kameraZiel([{ x: k(200), y: k(13) }, { x: k(200) + K.MAX_ABSTAND.x, y: k(13) }], WELT, { breite: 1680, hoehe: 720 });
  pruefe(breit.zoom > K.KOOP.ZOOM_MIN, `Auf dem breiten Handybild reicht weniger Zoom (${breit.zoom.toFixed(3)})`);
  const start = K.kameraZiel([{ x: k(3), y: k(13) }, { x: k(1.8), y: k(13) }], WELT);
  const sicht = BILD.breite / start.zoom;
  pruefe(start.x - sicht / 2 >= WELT.links - 1e-9, "Am Levelanfang schaut sie nicht links ueber die Welt hinaus");
  const unten = K.kameraZiel([{ x: k(200), y: k(13) }], WELT);
  pruefe(unten.y + BILD.hoehe / unten.zoom / 2 <= WELT.unten + 1e-9, "und nie unter den Boden");
  pruefe(K.kameraZiel([], WELT) === null, "Ohne Wolf gibt es kein Ziel");
  let j = { x: 0, y: 0, zoom: 1 };
  const ziel = { x: 1000, y: 300, zoom: 0.8 };
  for (let i = 0; i < 120; i++) j = K.kameraFolgen(j, ziel, DT);
  pruefe(Math.abs(j.x - 1000) < 1 && Math.abs(j.zoom - 0.8) < 0.01, `In zwei Sekunden ist sie angekommen (x ${j.x.toFixed(1)}, Zoom ${j.zoom.toFixed(3)})`);
}

console.log("Der Bildrand zieht nach");
{
  const a = { x: k(300), y: k(13) };
  pruefe(K.zuWeit([a, { x: k(300) - K.MAX_ABSTAND.x + 1, y: k(13) }]) === null, "Knapp innerhalb: niemand wird gezogen");
  const z = K.zuWeit([a, { x: k(300) - K.MAX_ABSTAND.x - 30, y: k(13) }]);
  pruefe(z?.art === "ziehen" && z.nr === 1 && Math.abs(z.x - (k(300) - K.MAX_ABSTAND.x)) < 1e-9,
    "Zu weit hinten: Spieler 2 wird genau an die Grenze gezogen");
  const z1 = K.zuWeit([{ x: k(10), y: k(13) }, { x: k(10) + K.MAX_ABSTAND.x + 5, y: k(13) }]);
  pruefe(z1?.nr === 0, "Ist Spieler 1 hinten, wird Spieler 1 gezogen - es zaehlt, wer zurueck ist, nicht die Nummer");
  const hoch = K.zuWeit([a, { x: k(299), y: k(13) - K.MAX_ABSTAND.y - 10 }]);
  pruefe(hoch?.art === "blase" && hoch.nr === 1, "Weit uebereinander: der hintere kommt in die Blase");
  pruefe(K.zuWeit([a, null]) === null, "Wer in der Blase ist, wird nicht gezogen");
  pruefe(K.zuWeit([a]) === null, "Allein gibt es nichts zu ziehen");
  const breiteste = K.kameraZiel([a, { x: a.x - K.MAX_ABSTAND.x, y: a.y }], WELT);
  pruefe(imBild(breiteste, { x: a.x - K.MAX_ABSTAND.x, y: a.y }), "Wer an der Grenze steht, ist noch ganz im Bild");
}

console.log("Wer ist gemeint?");
{
  const w = [{ x: 100, y: 0 }, { x: 300, y: 0 }];
  pruefe(K.naechster(120, w) === 0 && K.naechster(260, w) === 1, "Ein Fuchs schaut auf den Naeheren");
  pruefe(K.naechster(200, w) === 0, "Bei Gleichstand auf Spieler 1");
  pruefe(K.naechster(120, [null, { x: 300, y: 0 }]) === 1, "Wer in der Blase ist, wird nicht beschossen");
  pruefe(K.naechster(120, [null, null]) === 0, "Steht keiner, ist es Spieler 1");
  pruefe(K.einsetzKachel(40, 0) === 40 && K.einsetzKachel(40, 1) === 40 - K.KOOP.VERSATZ && K.einsetzKachel(1.5, 1) === 1,
    "Spieler 2 wird an der Eckfahne etwas dahinter eingesetzt, nie vor dem Levelanfang");
}

console.log("Die Blase");
{
  for (const [name, wo] of [["aus dem Kanal links", { x: k(80), y: k(15) }], ["von weit rechts oben", { x: k(140), y: k(2) }],
                            ["von gleich nebenan", { x: k(101), y: k(13) }]]) {
    const anderer = { x: k(100), y: k(13) }, b = { seit: 0 };
    let p = K.blaseStart(wo, anderer), t = 0, geplatzt = false;
    for (; t < 10 && !geplatzt; t += DT) {
      p = K.blaseSchritt(b, p, K.blaseZiel(anderer), DT);
      geplatzt = K.blasePlatzt(b, p, K.blaseZiel(anderer), true);
    }
    pruefe(geplatzt && t < 4.5, `${name}: nach ${t.toFixed(1)} s beim anderen geplatzt`);
  }
  {
    const anderer = { x: k(100), y: k(13) }, b = { seit: 0 };
    let p = { x: k(101), y: k(12) };
    for (let t = 0; t < 3; t += DT) p = K.blaseSchritt(b, p, K.blaseZiel(anderer), DT);
    pruefe(!K.blasePlatzt(b, p, K.blaseZiel(anderer), false), "Springt der andere gerade, wartet sie");
    pruefe(K.blasePlatzt(b, p, K.blaseZiel(anderer), true), "Steht er wieder, platzt sie");
    const kurz = { seit: 0.2 };
    pruefe(!K.blasePlatzt(kurz, K.blaseZiel(anderer), K.blaseZiel(anderer), true), "Nie im ersten Augenblick - man soll sie sehen");
  }
  const s = K.blaseStart({ x: k(10), y: k(13) }, { x: k(200), y: k(13) });
  pruefe(k(200) - s.x <= K.MAX_ABSTAND.x + 1e-9, "Eine Blase beginnt nie ausserhalb dessen, was die Kamera zeigt");
  let schnellste = 0, p = { x: 0, y: 0 };
  const b = { seit: 1 };
  for (let i = 0; i < 300; i++) { const n = K.blaseSchritt(b, p, { x: k(80), y: 0 }, DT); schnellste = Math.max(schnellste, (n.x - p.x) / DT); p = n; }
  pruefe(schnellste <= k(K.KOOP.BLASE_TEMPO) + 1e-6, `Sie fliegt hoechstens ${K.KOOP.BLASE_TEMPO} Kacheln/s (gemessen ${(schnellste / KACHEL).toFixed(1)})`);
}

console.log("Autos bei zwei Woelfen");
{
  const Q = { x: 100 }, ende = Q.x + D.STRASSE_BREIT, BODEN = 13;
  // Beide warten links. Der erste geht hinueber, der zweite wartet weiter: Das Auto darf nicht losfahren.
  for (const p0 of [0, 0.5, 1.0, 1.5]) {
    const a = { p: p0, haelt: 0, steht: 0 };
    let t = 0;
    for (; t < 10 && !(a.haelt && a.p >= D.AUTO.HALT - 1e-9); t += DT)
      D.autoSchrittAlle(a, Q, DT, [{ x: Q.x - 1, ruht: true }, { x: Q.x - 2, ruht: true }]);
    let x1 = Q.x - 1, schlimm = 0;
    for (; x1 < ende + 6; x1 += 130 / KACHEL * DT) {
      D.autoSchrittAlle(a, Q, DT, [{ x: x1, ruht: false }, { x: Q.x - 2, ruht: true }]);
      if (D.autoDroht(a, Q, x1, BODEN, BODEN)) schlimm++;
    }
    // Jetzt geht auch der zweite, kriechend.
    let x2 = Q.x - 2;
    for (; x2 < ende + 2; x2 += 130 / KACHEL * DT) {
      D.autoSchrittAlle(a, Q, DT, [{ x: x1, ruht: true }, { x: x2, ruht: false }]);
      if (D.autoDroht(a, Q, x2, BODEN, BODEN)) schlimm++;
    }
    pruefe(!schlimm, `Auto ab ${p0} s: Erst geht der eine hinueber, dann der andere - keinem droht etwas`);
  }
  // Mit einem Wolf rechnet autoSchrittAlle genau wie autoSchritt.
  let gleich = true;
  for (const p0 of [0, 1.1, 2.3, 4.0]) {
    const a = { p: p0, haelt: 0, steht: 0 }, b = { p: p0, haelt: 0, steht: 0 };
    for (let i = 0; i < 1200; i++) {
      const x = Q.x - 2 + Math.floor(i / 300) * 3 + (i % 300) / 300, ruht = i % 300 < 120;
      D.autoSchritt(a, Q, DT, x, ruht); D.autoSchrittAlle(b, Q, DT, [{ x, ruht }]);
      if (a.p !== b.p || a.haelt !== b.haelt || a.steht !== b.steht) gleich = false;
    }
  }
  pruefe(gleich, "Mit einem Wolf rechnet autoSchrittAlle bitgleich wie autoSchritt");
}

console.log(rot ? `\n${rot} ROT` : "\nAlles gruen.");
process.exit(rot ? 1 : 0);
