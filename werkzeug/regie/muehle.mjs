/**
 * REGIE FUER "IN DER MÜHLE": beide Spieler vom Start bis ins Stadion (ADR 0053, ADR 0089).
 * Erzeugt mit werkzeug/folge-zuzweit.mjs die feste Folge probe/muehle-zuzweit.json -
 * den Nachweis, dass das Level zu zweit zu schaffen ist, mit allen drei Pokalen.
 *
 * Schritte wie in regie/schleuse.mjs. Sperren in diesem Level: 0 das Tor hinter dem
 * Doppelpass, 1 die Tuer in die Muehle, 2 und 3 die Tueren in den Sackaufzuegen.
 */

/** Ein Spieler (a oder b) laeuft bis `ziel` und springt, wenn er kurz vor einer Absprungstelle ist. */
const lauf = (w, ziel, spruenge = []) => {
  const springt = spruenge.map(([x, vor = 1.0]) => `(${w}.x > ${x - vor} && ${w}.x < ${x})`).join(" || ") || "false";
  return `(geh(${w}, ${ziel}) === "R" ? "R" + ((${springt}) ? "J" : "") : geh(${w}, ${ziel}))`;
};
/** Beide laufen, jeder zu seinem Ziel, mit denselben Absprungstellen. */
const beide = (za, zb, spruenge = []) => `${lauf("a", za, spruenge)} + "|" + ${lauf("b", zb, spruenge)}`;
/** Steht ein Spieler am Ziel (auf dem Boden)? */
const da = (w, x, tol = 0.2) => `(Math.abs(${w}.x - ${x}) <= ${tol} && ${w}.boden)`;
/**
 * Spieler 1 geht voran, Spieler 2 zwei Kacheln dahinter. Kommt ein Fuchs in Reichweite,
 * springt Spieler 1 ihm auf den Kopf (`n` Bilder Sprung), dann gehen beide weiter bis `ziel`.
 */
const fuchsSchritte = (was, ziel, spruenge = [], reichweite = 2.2, n = 26) => [
  { was: `${was}: Spieler 1 geht voran`, tasten: `${lauf("a", ziel, spruenge)} + "|" + ${lauf("b", "a.x - 2.2", spruenge)}`, tritt: true,
    bis: `fuchs(a.x + 0.2, a.x + ${reichweite}) !== null || fuchs(a.x - 1, ${ziel + 1}) === null`, frist: 900 },
  { was: `${was}: Kopfsprung`, tasten: `(fuchs(a.x - 1, ${ziel + 1}) === null ? "" : "RJ") + "|" + ${lauf("b", "a.x - 2.2", spruenge)}`,
    bis: `seit >= ${n} || fuchs(a.x - 1, ${ziel + 1}) === null`, frist: 999 },
];
/** Die Klappbruecke ist zu und bleibt es noch `rest` Sekunden. */
const klappeZu = (versatz, rest = 2.5) => `(((uhr + ${versatz}) % 8.4) < ${4 - rest})`;
/** Eine Stufe der Treppe unter einem Absatz: zur Stelle gehen, senkrecht durch das naechste Brett springen. */
const stufe = (w, x, zeile, was) => ({ was, tasten: `(Math.abs(${w}.x - ${x}) > 0.2 && ${w}.boden ? geh(${w}, ${x}) : (${w}.boden || ${w}.vy < 0 ? "J" : "")) + "|"`,
  bis: `Math.abs(${w}.unten - ${zeile}) < 0.05 && ${w}.boden`, frist: 300 });
/** Die Treppen zu den Absaetzen an Korb A (Erdboden -> 7, Steinboden -> 1). */
const treppe1 = (w) => [stufe(w, 166.4, 11, "auf die erste Stufe"), stufe(w, 165, 9, "auf die zweite"), stufe(w, 163.4, 7, "auf den Absatz")];
const treppe2 = (w) => [stufe(w, 190.4, 5, "auf die erste Stufe"), stufe(w, 189, 3, "auf die zweite"), stufe(w, 187.4, 1, "auf den Absatz")];

/** Absprungstellen: Klappe hinauf und hinunter, Tjalk, die Schaechte der Koerbe B, Graben, Heu. */
const SPRUNG = {
  klappe: [[23.6, 0.8], [29.4, 0.9]],
  tjalk: [[69.4, 0.8], [86.2, 0.8]],
  schacht1: [[180, 0.6]],
  schacht2: [[204, 0.6]],
  graben: [[299.8, 0.7], [304.1, 0.6]],
  heu: [[365.4, 0.8], [383.8, 0.8]],
};

export default {
  level: "muehle",
  startwert: 7,
  max: 30000,
  schritte: [
    // --- 1. Am Kanal
    { was: "beide laufen los, Baelle unterwegs", tasten: beide(21.8, 20.4), tritt: true, bis: `${da("a", 21.8)} && ${da("b", 20.4)}`, frist: 900 },
    { was: "warten, bis die Klappe gerade zu ist", t: "|", bis: klappeZu(0, 3.4), frist: 600 },
    { was: "ueber die Klappbruecke", tasten: beide(35, 33.5, SPRUNG.klappe), tritt: true, bis: `${da("a", 35, 0.4)} && ${da("b", 33.5, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs am Kai", 56),
    { was: "beide hinauf auf die Mehlsaecke", tasten: beide(62.3, 61.2, [[59.8, 0.8]]), tritt: true,
      bis: `${da("a", 62.3, 0.15)} && ${da("b", 61.2, 0.4)} && a.unten < 11 && b.unten < 11`, frist: 600 },
    { was: "Spieler 1 hockt auf den Saecken", t: "D|", n: 15 },
    { was: "Spieler 2 neben ihn", tasten: `"D|" + geh(b, 62.3)`, bis: da("b", 62.3, 0.2), frist: 120 },
    { was: "Raeuberleiter zum Bronze-Pokal", t: "D|J", bis: "s.pokale[0].bild.visible === false", frist: 200, foto: "1-bronze" },
    { was: "hinunter und ueber die Tjalk", tasten: beide(92, 90.5, SPRUNG.tjalk), tritt: true, bis: `${da("a", 92, 0.4)} && ${da("b", 90.5, 0.4)}`, frist: 900 },
    ...fuchsSchritte("Fuchs an der Weide", 117),
    // --- 2. Galerie und Fluegel: Raeuberleiter auf den Ast, einer loest die Bremse, der Fluegel holt den anderen.
    { was: "beide zur Weide", tasten: `${lauf("a", 150.1)} + "|" + ${lauf("b", 147.5)}`, tritt: true,
      bis: `${da("a", 150.1, 0.15)} && ${da("b", 147.5, 0.4)}`, frist: 900 },
    { was: "Spieler 1 hockt unter dem Ast", t: "D|", n: 15 },
    { was: "Spieler 2 neben ihn", tasten: `"D|" + geh(b, 150.1)`, bis: da("b", 150.1, 0.2), frist: 120 },
    { was: "Raeuberleiter auf den Ast", t: "D|J", bis: "b.unten < 8.4 && b.boden", frist: 200 },
    { was: "Spieler 1 zur Platte: Bremse los", tasten: `${lauf("a", 131.5)} + "|" + geh(b, 150)`, bis: da("a", 131.5, 0.3), frist: 600 },
    { was: "der Fluegel holt Spieler 2 vom Ast", t: "|", bis: "b.unten < 8.0", frist: 400, foto: "2-fluegel" },
    { was: "oben zur Nabe laufen, auf die Galerie", tasten: `"|" + (b.unten < 4 ? "L" : "")`,
      bis: "Math.abs(b.unten - 4.5) < 0.05 && b.boden && b.x < 150.4 && Math.abs(b.vy) < 1", frist: 400 },
    { was: "auf der Galerie zum Silber-Pokal", tasten: `"|" + geh(b, 139.6)`, tritt: true, bis: "s.pokale[1].bild.visible === false", frist: 400, foto: "3-galerie" },
    { was: "zurueck zum Hebel: die Tuer geht auf", tasten: `"|" + geh(b, 148.5)`, bis: "k.sperren[1].offen", frist: 400 },
    // --- 3. Die Boeden: zwei Sackaufzuege
    { was: "in die Muehle: Spieler 2 in Korb B, Spieler 1 zur Treppe", tasten: `${lauf("a", 167)} + "|" + ${lauf("b", 181)}`, tritt: true,
      bis: `${da("a", 167, 0.4)} && ${da("b", 181, 0.2)}`, frist: 900 },
    ...treppe1("a"),
    { was: "Spieler 1 steigt oben in Korb A", tasten: `geh(a, 161) + "|"`, bis: "k.aufzuege[0].s > 0.05", frist: 300 },
    { was: "einer runter, einer rauf", t: "|", bis: "k.aufzuege[0].s >= 1", frist: 300, foto: "4-sackaufzug" },
    { was: "Spieler 2 schiebt den Riegel auf", tasten: `"|" + geh(b, 169.3)`, tritt: true, bis: "k.sperren[2].offen", frist: 400 },
    ...treppe1("a"),
    { was: "Spieler 1 durch die Tuer auf den Steinboden", tasten: `geh(a, 171) + "|"`, bis: `${da("a", 171, 0.4)} && Math.abs(a.unten - 7) < 0.05`, frist: 600 },
    { was: "Spieler 2 in den zweiten Korb B, Spieler 1 zur Treppe", tasten: `${lauf("a", 191, SPRUNG.schacht1)} + "|" + ${lauf("b", 205, SPRUNG.schacht1)}`, tritt: true,
      bis: `${da("a", 191, 0.4)} && ${da("b", 205, 0.2)} && Math.abs(a.unten - 7) < 0.05 && Math.abs(b.unten - 7) < 0.05`, frist: 900 },
    ...treppe2("a"),
    { was: "Spieler 1 steigt oben in Korb A", tasten: `geh(a, 185) + "|"`, bis: "k.aufzuege[1].s > 0.05", frist: 300 },
    { was: "einer runter, einer rauf zum Kappenboden", t: "|", bis: "k.aufzuege[1].s >= 1", frist: 300 },
    { was: "Spieler 2 schiebt den Riegel auf", tasten: `"|" + geh(b, 193.3)`, tritt: true, bis: "k.sperren[3].offen", frist: 400 },
    ...treppe2("a"),
    { was: "Spieler 1 durch die Tuer auf den Kappenboden", tasten: `geh(a, 198.1) + "|"`, bis: `${da("a", 198.1, 0.15)} && Math.abs(a.unten - 1) < 0.05`, frist: 600 },
    { was: "Spieler 1 hockt unter dem Balken", t: "D|", n: 15 },
    { was: "Spieler 2 neben ihn", tasten: `"D|" + geh(b, 198.1)`, bis: da("b", 198.1, 0.2), frist: 300 },
    { was: "Raeuberleiter zum Gold-Pokal", t: "D|J", bis: "s.pokale[2].bild.visible === false", frist: 200, foto: "5-gold" },
    // --- 4. Hinaus zum Stadion
    { was: "hinaus ueber das Dach des Muellerhauses", tasten: beide(232, 230.5, SPRUNG.schacht2), tritt: true,
      bis: `${da("a", 232, 0.4)} && ${da("b", 230.5, 0.4)}`, frist: 1200, foto: "6-muellerhaus" },
    ...fuchsSchritte("Fuchs am Weg", 262),
    { was: "Spieler 2 stellt sich hinter den Ball", tasten: `"|" + ${lauf("b", 270.3)}`, bis: da("b", 270.3, 0.2), frist: 300 },
    { was: "Spieler 1 an den Ball", tasten: `${lauf("a", 266.6)} + "|"`, bis: da("a", 266.6, 0.15), frist: 300 },
    { was: "Spieler 1 spielt zu", t: "S|", n: 6 },
    { was: "der Ball rollt aus", t: "|", bis: "ball(0).x > b.x + 0.6 && Math.abs(ball(0).vx) < 40", frist: 240 },
    { was: "Spieler 2 geht hin", t: "|R", bis: "ball(0).x - b.x > 0.4 && ball(0).x - b.x < 1.25", frist: 240 },
    { was: "und schiesst ins Tor", t: "|S", n: 6 },
    { was: "Doppelpass - Tor!", t: "|", bis: "k.paesse[0].treffer", frist: 240, foto: "7-doppelpass" },
    { was: "das Tor geht auf, bis an den Graben", tasten: beide(298.8, 297.4), tritt: true, bis: `${da("a", 298.8, 0.4)} && ${da("b", 297.4, 0.4)}`, frist: 900 },
    { was: "ueber die Buelte in die Wiesen", tasten: beide(318, 316.5, SPRUNG.graben), tritt: true, bis: `${da("a", 318, 0.4)} && ${da("b", 316.5, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs in der Wiese", 360),
    ...fuchsSchritte("Fuchs am Heu", 404, SPRUNG.heu),
    { was: "ab ins Stadion", tasten: beide(460, 460), tritt: true, bis: "false", frist: 3000, foto: "8-stadion" },
  ],
};
