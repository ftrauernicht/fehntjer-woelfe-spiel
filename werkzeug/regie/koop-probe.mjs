/**
 * REGIE FUER DIE KOOP-PROBE: beide Spieler vom Start bis ins Stadion.
 * Erzeugt mit werkzeug/folge-zuzweit.mjs die feste Folge probe/koop-probe-zuzweit.json.
 *
 * Schritte: Tasten "Spieler1|Spieler2" halten, bis `bis` gilt (frist in Bildern)
 * oder n Bilder lang. `tritt` tippt alle 12 Bilder den Schuss dazu.
 */
const ballFrei = "(() => { const B = s.koopStellen.baelle[0].bild; return B.x > s.woelfe[1].wolf.x + 30 && Math.abs(B.body.velocity.x) < 40; })()";
const ballVorFuss = "(() => { const d = s.koopStellen.baelle[0].bild.x - s.woelfe[1].wolf.x; return d > 20 && d < 60; })()";

/** Ein Spieler (a oder b) laeuft bis `ziel` und springt kurz vor jeder Absprungstelle (wie regie/schleuse.mjs). */
const lauf = (w, ziel, spruenge = []) => {
  const springt = spruenge.map(([x, vor = 1.0]) => `(${w}.x > ${x - vor} && ${w}.x < ${x})`).join(" || ") || "false";
  return `(geh(${w}, ${ziel}) === "R" ? "R" + ((${springt}) ? "J" : "") : geh(${w}, ${ziel}))`;
};
const da = (w, x, tol = 0.2) => `(Math.abs(${w}.x - ${x}) <= ${tol} && ${w}.boden)`;
/** Die Treppe unter dem Absatz am Korb A: zur Stelle gehen, senkrecht durch das naechste Brett springen. */
const stufe = (w, x, zeile, was) => ({ was, tasten: `(Math.abs(${w}.x - ${x}) > 0.2 && ${w}.boden ? geh(${w}, ${x}) : (${w}.boden || ${w}.vy < 0 ? "J" : "")) + "|"`,
  bis: `Math.abs(${w}.unten - ${zeile}) < 0.05 && ${w}.boden`, frist: 300 });
const treppe = (w) => [stufe(w, 135.8, 11, "auf die erste Stufe"), stufe(w, 137.2, 9, "auf die zweite"), stufe(w, 138.6, 7, "auf den Absatz")];

export default {
  level: "koop-probe",
  startwert: 7,
  schritte: [
    { was: "beide laufen los, Baelle unterwegs", t: "R|R", tritt: true, bis: "b.x > 9.2", frist: 600 },
    { was: "Spieler 1 an die Mauer", t: "R|", bis: "a.x > 13.2 && a.boden", frist: 300 },
    { was: "Spieler 1 hockt", t: "D|", n: 15 },
    { t: "D|R", n: 14 },
    { was: "Spieler 2 springt ihm auf den Kopf und ueber die Mauer", t: "D|RJ", bis: "b.x > 17.3 && b.boden", frist: 200 },
    { was: "drueben schiebt er den Riegel auf", t: "D|R", bis: "k.sperren[0].offen", frist: 120 },
    { was: "Spieler 1 durch die Pforte, beide zu den Platten", t: "R|R", tritt: true, bis: "a.x > 27.2 || b.x > 32.3", frist: 900 },
    { was: "Spieler 1 auf die erste Platte", t: "R|", bis: "a.x > 27.2", frist: 600 },
    { was: "Spieler 2 auf die zweite Platte", t: "|R", bis: "b.x > 32.3", frist: 600 },
    { was: "beide stehen: das Schleusentor senkt sich", t: "|", bis: "k.sperren[1].auf >= 0.99", frist: 240 },
    { was: "beide hindurch", t: "R|R", bis: "a.x > 37.6 && b.x > 37.6", frist: 300 },
    { was: "weiter zum Doppelpass", t: "R|R", tritt: true, bis: "b.x > 44", frist: 600 },
    { was: "Spieler 2 stellt sich hinter den Ball", t: "|R", bis: "b.x > 50.3", frist: 300 },
    { was: "Spieler 1 an den Ball", t: "R|", bis: "a.x > 46.6", frist: 300 },
    { was: "Spieler 1 spielt zu", t: "S|", n: 6 },
    { was: "der Ball rollt aus", t: "|", bis: ballFrei, frist: 240 },
    { was: "Spieler 2 geht hin", t: "|R", bis: ballVorFuss, frist: 240 },
    { was: "und schiesst ins Tor", t: "|S", n: 6 },
    { was: "Doppelpass - Tor!", t: "|", bis: "k.paesse[0].treffer", frist: 240 },
    // --- Fluegelbremse (ADR 0089): Raeuberleiter auf den Ast, einer loest die Bremse, der Fluegel holt den anderen.
    { was: "das Tor dahinter geht auf, beide zur Weide", tasten: `${lauf("a", 110.1)} + "|" + ${lauf("b", 107.5)}`, tritt: true,
      bis: `${da("a", 110.1, 0.15)} && ${da("b", 107.5, 0.4)}`, frist: 900 },
    { was: "Spieler 1 hockt unter dem Ast", t: "D|", n: 15 },
    { was: "Spieler 2 neben ihn", tasten: `"D|" + geh(b, 110.1)`, bis: da("b", 110.1, 0.2), frist: 120 },
    { was: "Raeuberleiter auf den Ast", t: "D|J", bis: "b.unten < 8.4 && b.boden", frist: 200 },
    { was: "Spieler 1 zur Platte: Bremse los", tasten: `${lauf("a", 91.5)} + "|" + geh(b, 110)`, bis: da("a", 91.5, 0.3), frist: 600 },
    { was: "der Fluegel holt Spieler 2 vom Ast", t: "|", bis: "b.unten < 8.0", frist: 400 },
    { was: "oben zur Nabe laufen, auf die Galerie", tasten: `"|" + (b.unten < 4 ? "L" : "")`, bis: "Math.abs(b.unten - 4.5) < 0.05 && b.boden && b.x < 110.4 && Math.abs(b.vy) < 1", frist: 400 },
    { was: "auf der Galerie zum Hebel: die Tuer geht auf", tasten: `"|" + geh(b, 108.5)`, bis: "k.sperren[3].offen", frist: 300 },
    { was: "Spieler 2 in Korb B, Spieler 1 zur Treppe", tasten: `${lauf("a", 134)} + "|" + ${lauf("b", 121)}`, tritt: true,
      bis: `${da("a", 134, 0.4)} && ${da("b", 121, 0.2)}`, frist: 900 },
    // --- Sackaufzug (ADR 0089): Spieler 2 wartet unten in Korb B, Spieler 1 steigt oben in Korb A.
    ...treppe("a"),
    { was: "Spieler 1 steigt oben in Korb A", tasten: `geh(a, 141) + "|"`, bis: "k.aufzuege[0].s > 0.05", frist: 300 },
    { was: "einer runter, einer rauf", t: "|", bis: "k.aufzuege[0].s >= 1", frist: 300 },
    { was: "oben: Spieler 2 schiebt den Riegel auf", tasten: `"|" + geh(b, 133)`, bis: "k.sperren[4].offen", frist: 300 },
    ...treppe("a"),
    { was: "Spieler 1 durch die Tuer zu Spieler 2", tasten: `geh(a, 131) + "|"`, bis: `${da("a", 131, 0.4)} && Math.abs(a.unten - 7) < 0.05`, frist: 600 },
    { was: "ab ins Stadion", t: "R|R", tritt: true, bis: "false", frist: 3000 },
  ],
};
