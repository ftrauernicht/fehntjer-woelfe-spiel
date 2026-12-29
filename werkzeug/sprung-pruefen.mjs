#!/usr/bin/env node
/**
 * SPRUNG-PRUEFUNG - springt der Wolf nur bei einem neuen Druck? (ADR 0082)
 *
 * Aufruf (Spielserver mit eigenem Port, wie die Bestwege):
 *   SPIEL_URL=http://localhost:5216/ node werkzeug/sprung-pruefen.mjs [--port 9867] [--sichtbar]
 *
 * Feste Tastenfolgen in Level 1 ("Durchs Fehn"), vom Levelanfang, Startwert 7,
 * auf dem flachen Stueck am Start. Der Bot entscheidet nichts. Gezaehlt werden
 * Absprunge: ein Bild am Boden, das naechste in der Luft. In der Spur steht
 * der Wolf ein Bild nach dem Druck in der Luft (die Physik bewegt ihn im
 * naechsten Schritt), und nach einer Landung springt er fruehestens im Bild
 * danach (der vorige Absprung wird erst am Boden verbucht) - wie vor ADR 0082.
 *
 *   halten    Springen 150 Bilder lang gehalten: genau ein Sprung, nach der
 *             Landung keiner mehr.
 *   neu       Gehalten bis nach der Landung, ein Bild los, wieder gedrueckt:
 *             ein zweiter Sprung.
 *   puffer    Im Flug losgelassen und kurz vor der Landung (4 Bilder) neu
 *             gedrueckt: Der Sprungpuffer greift, der zweite Sprung geht
 *             gleich beim Aufsetzen los.
 *   zu frueh  Dasselbe 12 Bilder vor der Landung (laenger als der Puffer von
 *             0,12 s) und dann gehalten: kein zweiter Sprung.
 *   regel 1   "halten" nach der alten Regelfassung, in der Laeufe vor ADR 0082
 *             nachgespielt werden: Der Wolf huepft weiter.
 *   tastatur  Die echte Leertaste ueber CDP, 1,5 s gehalten, im laufenden Spiel:
 *             ein Sprung. (Finger: auswahl-pruefen.mjs, "sprung-gehalten".)
 *
 * Zum Schluss laeuft "neu" ein zweites Mal und muss bitgleich sein.
 */
import { jsWert, messChrome } from "./mess-chrome.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9867));
const SICHTBAR = process.argv.includes("--sichtbar");
const STARTWERT = 7;
const VOR = { t: "", n: 10 };

const { werten, schliessen, ws } = await messChrome({ level: "probe", port: PORT, sichtbar: SICHTBAR });
const lauf = (folge, regel = 2) => werten(`(async () => {
  const s = globalThis.messhaken.scene.getScene("probe");
  const e = await s.botFolge(null, ${jsWert(folge)},
    { startwert: ${STARTWERT}, verwundbar: true, abbrechenBeiTod: true, spur: true, pruefAlle: 60 }, ${regel});
  return { ende: e.ende, bilder: e.bilder, spur: e.spur.map((p) => p.b), pruefsummen: e.pruefsummen,
           endPruefsumme: e.endPruefsumme };
})()`, 600_000);

/** Bildnummern (ab 1) der Absprunge und Landungen. */
function spruenge(boden) {
  const ab = [], landung = [];
  for (let i = 1; i < boden.length; i++) {
    if (boden[i - 1] && !boden[i]) ab.push(i + 1);
    if (!boden[i - 1] && boden[i]) landung.push(i + 1);
  }
  return { ab, landung };
}

let fehler = 0;
const pruefe = (ok, text) => {
  console.log(`  ${ok ? "ok    " : "FEHLER"} ${text}`);
  if (!ok) fehler++;
};

try {
  console.log(`Level 1, Startwert ${STARTWERT}, vom Levelanfang`);

  const halten = await lauf([VOR, { t: "J", n: 150 }]);
  const h = spruenge(halten.spur);
  console.log(`halten: Absprung ${h.ab.join(",") || "-"}, Landung ${h.landung.join(",") || "-"}`);
  pruefe(h.ab.length === 1 && h.landung.length === 1 && h.landung[0] < 150,
         `Springen gehalten: genau ein Sprung, nach der Landung (Bild ${h.landung[0]}) keiner mehr`);
  const L = h.landung[0] ?? 60;

  // Bis 5 Bilder nach der Landung halten, ein Bild los, neu druecken.
  const nachLandung = L - VOR.n + 5;
  const neuFolge = [VOR, { t: "J", n: nachLandung }, { t: "", n: 1 }, { t: "J", n: 80 }];
  const neu = await lauf(neuFolge);
  const n = spruenge(neu.spur);
  console.log(`neu: Absprung ${n.ab.join(",")}`);
  // Bild VOR.n + nachLandung + 1 ist los, das naechste drueckt; in der Spur steht er ein Bild spaeter in der Luft.
  pruefe(n.ab.length === 2 && n.ab[1] === VOR.n + nachLandung + 3,
         `losgelassen und neu gedrueckt: ein zweiter Sprung, gleich mit dem Druck (Bild ${n.ab[1]})`);

  // 20 Bilder halten, los, 4 Bilder vor der Landung neu druecken. Losgelassen
  // wird schon im Steigen: Der Sprung ist kuerzer, darum die Landung neu messen.
  const kurz = await lauf([VOR, { t: "J", n: 20 }, { t: "", n: 120 }]);
  const K = spruenge(kurz.spur).landung[0];
  const puffer = await lauf([VOR, { t: "J", n: 20 }, { t: "", n: K - 4 - VOR.n - 20 - 1 }, { t: "J", n: 10 }, { t: "", n: 60 }]);
  const p = spruenge(puffer.spur);
  console.log(`puffer: Landung ${K}, Absprung ${p.ab.join(",")}`);
  // Frueher geht es nicht: Im Bild der Landung ist der letzte Absprung erst danach verbucht.
  pruefe(p.ab.length === 2 && p.ab[1] <= K + 2,
         `4 Bilder vor der Landung gedrueckt: Der Puffer greift, Absprung beim Aufsetzen (Bild ${p.ab[1]})`);

  const frueh = await lauf([VOR, { t: "J", n: 20 }, { t: "", n: K - 12 - VOR.n - 20 - 1 }, { t: "J", n: 80 }]);
  const f = spruenge(frueh.spur);
  pruefe(f.ab.length === 1, `12 Bilder vor der Landung gedrueckt und gehalten: kein zweiter Sprung (${f.ab.length} Absprung)`);

  const alt = await lauf([VOR, { t: "J", n: 150 }], 1);
  const a = spruenge(alt.spur);
  pruefe(a.ab.length >= 3, `Regelfassung 1 (alte Laeufe): gehalten huepft er weiter (${a.ab.length} Absprunge)`);

  const nochmal = await lauf(neuFolge);
  const sig = (e) => `${e.pruefsummen.join(",")}|${e.endPruefsumme}`;
  pruefe(sig(nochmal) === sig(neu), `neu ein zweites Mal: bitgleich (Ende ${neu.endPruefsumme})`);

  // Die echte Leertaste im laufenden Spiel: Die Messlaeufe sind vorbei, das Spiel laeuft nach der Uhr.
  await werten(`(async () => { const s = messhaken.scene.getScene("probe"); s.scene.restart();
    await new Promise((r) => setTimeout(r, 800)); })()`);
  await werten(`(() => { const s = messhaken.scene.getScene("probe");
    globalThis.__abspruenge = 0; let war = true;
    globalThis.__zaehler = setInterval(() => { const b = s.wolf.body, unten = b.blocked.down || b.touching.down;
      if (war && !unten && b.velocity.y < 0) __abspruenge++; war = unten; }, 4); })()`);
  let id = 900_000;
  const taste = (type) => ws.send(JSON.stringify({ id: id++, method: "Input.dispatchKeyEvent",
    params: { type, code: "Space", key: " ", windowsVirtualKeyCode: 32 } }));
  taste("keyDown");
  await new Promise((r) => setTimeout(r, 1500));
  const gehalten = await werten(`messhaken.scene.getScene("probe").spieler[0].lesen().springen`);
  taste("keyUp");
  await new Promise((r) => setTimeout(r, 200));
  const zahl = await werten(`(clearInterval(__zaehler), __abspruenge)`);
  pruefe(gehalten && zahl === 1, `Leertaste 1,5 s gehalten: ein Sprung (${zahl}, Taste ${gehalten ? "unten" : "nicht unten"})`);
} finally {
  await schliessen();
}
console.log(fehler ? `FEHLER: ${fehler} Pruefung(en) nicht bestanden.` : "ALLES GRUEN.");
process.exit(fehler ? 1 : 0);
