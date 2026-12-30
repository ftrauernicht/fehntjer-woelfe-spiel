/**
 * REGIE FUER "IM WALLHECKENLAND": beide Spieler vom Start bis ins Stadion (ADR 0053).
 * Erzeugt mit werkzeug/folge-zuzweit.mjs die feste Folge probe/wallhecken-zuzweit.json -
 * den Nachweis, dass das Level zu zweit zu schaffen ist, mit allen drei Pokalen.
 *
 * Aufgebaut wie regie/schleuse.mjs: Die meisten Wege sind Ausdruecke (`tasten`), jeder
 * Spieler laeuft zu seinem Ziel und springt an den Absprungstellen.
 */

/** Ein Spieler (a oder b) laeuft bis `ziel` und springt, wenn er kurz vor einer Absprungstelle ist. */
const lauf = (w, ziel, spruenge = [], treten = true) => {
  // Die Taste gilt nur an der Absprungstelle; wie lange sie gedrueckt bleibt, bestimmt die
  // Sprungweite (kurz auf die Buelte, weit auf den Esch). Wer schon mit gedrueckter Taste dort
  // landet (vom Heuballen vor den Heuwagen), springt nicht noch einmal: Am Boden wird die Taste
  // darum alle paar Bilder losgelassen - nur nicht im ersten Bild an der Stelle, sonst springt
  // er zu spaet und zu kurz.
  const springt = spruenge.map(([x, vor = 1.0]) =>
    `(${w}.x > ${x - vor} && ${w}.x < ${x} && (!${w}.boden || ${w}.x < ${x - vor + 0.2} || bild % 6 < 4))`).join(" || ") || "false";
  // Alle sechs Bilder ein Tritt: Ein Ball, an den der Wolf stoesst, muss bald weg, sonst verblasst er.
  // Nur nicht, wenn ein Fuchs vor dem Fuss steht - ein Tritt gegen den Fuchs ist ein Foul (Rote Karte).
  const tritt = treten ? `(bild % 6 < 2 && fuchs(${w}.x - 1.5, ${w}.x + 3) === null ? "S" : "")` : `""`;
  return `(geh(${w}, ${ziel}) === "R" ? "R" + ((${springt}) ? "J" : "") + ${tritt} : geh(${w}, ${ziel}))`;
};
/** Beide laufen, jeder zu seinem Ziel, mit denselben Absprungstellen. */
const beide = (za, zb, spruenge = []) => `${lauf("a", za, spruenge)} + "|" + ${lauf("b", zb, spruenge)}`;
/** Steht ein Spieler am Ziel (auf dem Boden)? */
const da = (w, x, tol = 0.2) => `(Math.abs(${w}.x - ${x}) <= ${tol} && ${w}.boden)`;
/**
 * Spieler 1 geht voran, Spieler 2 drei Kacheln dahinter. Kommt ein Fuchs in Reichweite, springt
 * Spieler 1 ihm auf den Kopf: am Boden aus gut einer bis zwei Kacheln Abstand, in der Luft lenkt
 * er ueber den Fuchs. Steht der Fuchs zu nah, tritt er erst zurueck. Spieler 2 wartet, bis der
 * Fuchs weg ist - auch einer, ueber den Spieler 1 hinweggesprungen ist, liefe ihm sonst in die Arme.
 */
const fuchsSchritte = (was, ziel, spruenge = [], reichweite = 3) => {
  const f = `fuchs(a.x - 6, ${ziel + 1})`;
  const sprung = `(() => { const f = ${f}; if (f === null) return "|"; const d = f - a.x, r = d > 0 ? "R" : "L";
    if (!a.boden) return (Math.abs(d) < 0.15 ? "" : r) + "J|";
    if (Math.abs(d) <= 0.9) return (d > 0 ? "L" : "R") + "|";
    return (Math.abs(d) < 2.4 ? r + "J" : r) + "|"; })()`;
  return [
    { was: `${was}: Spieler 1 geht voran`, tasten: `${lauf("a", ziel, spruenge)} + "|" + ${lauf("b", "a.x - 3", spruenge)}`,
      bis: `fuchs(a.x - 1, a.x + ${reichweite}) !== null || ${f} === null`, frist: 900 },
    { was: `${was}: Kopfsprung`, tasten: sprung, bis: `${f} === null && a.boden`, frist: 600 },
  ];
};
/** Raeuberleiter an einer Wallhecke von `von` bis `bis`: Spieler 1 hockt davor, Spieler 2 springt hinueber. */
const leiter = (was, von, bis, sperre, spruenge = []) => [
  { was: `${was}: beide vor den Wall`, tasten: beide(von - 0.8, von - 4.5, spruenge), bis: `${da("a", von - 0.8)} && ${da("b", von - 4.5, 0.4)}`, frist: 900 },
  { was: `${was}: Spieler 1 hockt`, t: "D|", n: 15 },
  { t: "D|R", n: 14 },
  { was: `${was}: Spieler 2 springt ihm auf den Kopf und oben auf den Wall`, tasten: `b.x < ${von + 0.5} ? "D|RJ" : "D|R" + (seit % 12 < 2 ? "S" : "")`, bis: `b.x > ${bis + 0.4} && b.boden`, frist: 300 },
  { was: `${was}: drueben schiebt er den Riegel am Hecktor auf`, t: "D|R", bis: `k.sperren[${sperre}].offen`, frist: 120 },
];
/**
 * Raeuberleiter auf einen Turm (`x` bis `x + breite`): Spieler 1 hockt darunter, Spieler 2 springt
 * hinauf, holt den Pokal (`pokal`: Nummer in POKALE, null fuer keinen) und tritt die Baelle hinunter.
 */
const turm = (was, x, breite, hoch, pokal, foto) => {
  const mitte = x + breite / 2;
  return [
    { was: `${was}: Spieler 1 darunter`, tasten: `${lauf("a", mitte)} + "|" + ${lauf("b", x - 2)}`, bis: `${da("a", mitte, 0.3)} && b.boden && Math.abs(b.vx) < 60 && b.x < ${x - 1}`, frist: 300, foto: `${was}-unten` },
    { was: `${was}: Spieler 1 hockt`, t: "D|", n: 15 },
    { was: `${was}: Raeuberleiter hinauf`, tasten: `"D|" + (b.x < ${x + 0.4} ? "R" : geh(b, ${mitte}) + "J")`, bis: `b.unten < ${13 - hoch + 0.15} && b.boden`, frist: 300, foto },
    ...(pokal === null ? [] : [{ was: `${was}: oben der Pokal`, tasten: `"D|" + geh(b, ${mitte})`, bis: `s.pokale[${pokal}].bild.visible === false`, frist: 120 }]),
    { was: `${was}: die Baelle oben hinuntertreten`, tasten: `"D|" + geh(b, ${x + breite - 0.35}) + (seit % 12 < 2 ? "S" : "")`, bis: da("b", x + breite - 0.35, 0.2), frist: 200 },
  ];
};
/** Doppelpass am Ball `ball` (Mitte), `nr`: welcher Pass-Ball. Spieler 1 spielt zu, Spieler 2 schiesst. */
const doppelpass = (was, ball, nr, foto) => [
  { was: `${was}: Spieler 2 stellt sich hinter den Ball`, tasten: `"|" + ${lauf("b", ball + 2.3, [], false)}`, bis: da("b", ball + 2.3, 0.2), frist: 300 },
  { was: `${was}: Spieler 1 an den Ball`, tasten: `${lauf("a", ball - 1.4, [], false)} + "|"`, bis: da("a", ball - 1.4, 0.15), frist: 300 },
  { was: `${was}: Spieler 1 spielt zu`, t: "S|", n: 6 },
  { was: `${was}: der Ball rollt aus`, t: "|", bis: `ball(${nr}).x > b.x + 0.6 && Math.abs(ball(${nr}).vx) < 40`, frist: 240 },
  { was: `${was}: Spieler 2 geht hin`, t: "|R", bis: `ball(${nr}).x - b.x > 0.4 && ball(${nr}).x - b.x < 1.25`, frist: 240 },
  { was: `${was}: und schiesst ins Tor`, t: "|S", n: 6 },
  { was: `${was}: Doppelpass - Tor!`, t: "|", bis: `k.paesse[${nr}].treffer`, frist: 240, foto },
];

/** Absprungstellen: auf die Buelte im Graben und wieder hinunter, Heuballen, der Esch, der Heuwagen. */
const graben = (x) => [[x - 0.4, 0.8], [x + 4, 0.6]];
const SPRUNG = {
  graben1: graben(24), heu1: [[49, 1.2]], graben2: graben(98), esch: [[114, 1.2], [128, 1.2]],
  heuwagen: [[178.5, 1.2], [181.3, 1.0]], graben3: graben(196), scheune: [[232, 1.2], [236, 1.2]],
  graben4: graben(350), graben5: graben(412), graben6: graben(456),
  wallweg: [],
};

export default {
  level: "wallhecken",
  startwert: 7,
  max: 30000,
  schritte: [
    // --- 1. Am Glockenhaus
    { was: "beide laufen los, ueber den ersten Graben", tasten: beide(33, 31.5, SPRUNG.graben1), bis: `${da("a", 33, 0.4)} && ${da("b", 31.5, 0.4)}`, frist: 900 },
    ...fuchsSchritte("Fuchs am Dorfrand", 55, SPRUNG.heu1),
    ...leiter("Erste Wallhecke", 60, 64, 0, SPRUNG.heu1),
    ...turm("Strohmiete auf der Weide", 80, 3, 4.4, null, "1-strohmiete"),
    { was: "wieder hinunter, ueber die Weide zum Graben", tasten: beide(96.5, 95, SPRUNG.graben2), bis: `${da("a", 96.5, 0.4)} && ${da("b", 95, 0.4)}`, frist: 900 },
    // --- 2. Auf dem Esch
    { was: "ueber den Graben, hinauf auf den Esch", tasten: beide(131, 129.5, [...SPRUNG.graben2, ...SPRUNG.esch]), bis: `${da("a", 131, 0.5)} && ${da("b", 129.5, 0.5)}`, frist: 900 },
    ...fuchsSchritte("Fuchs auf dem Esch", 153),
    { was: "jeder auf eine Platte am Gatter", tasten: beide(162.5, 157.5), bis: `${da("a", 162.5, 0.3)} && ${da("b", 157.5, 0.3)}`, frist: 600, foto: "2-gatter" },
    { was: "das Gatter geht auf", t: "|", bis: "k.sperren[3].auf >= 0.99", frist: 300 },
    { was: "hindurch, hinauf auf den Heuwagen", tasten: beide(184.5, 183, SPRUNG.heuwagen), bis: `${da("a", 184.5, 0.4)} && ${da("b", 183, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs hinter dem Heuwagen", 194.5),
    { was: "bis an den Graben", tasten: beide(194.5, 193), bis: `${da("a", 194.5, 0.4)} && ${da("b", 193, 0.4)}`, frist: 900 },
    // --- 3. Am Hof
    { was: "ueber den Graben auf die Weide am Hof", tasten: beide(208, 206.5, SPRUNG.graben3), bis: `${da("a", 208, 0.4)} && ${da("b", 206.5, 0.4)}`, frist: 600 },
    ...doppelpass("Weide am Hof", 213, 0, "3-doppelpass"),
    { was: "die grosse Tuer geht auf", t: "|", bis: "k.sperren[5].auf >= 0.99", frist: 240 },
    { was: "in die Scheune, ueber das Heu", tasten: beide(240.8, 239.4, SPRUNG.scheune), bis: `${da("a", 240.8, 0.4)} && ${da("b", 239.4, 0.4)}`, frist: 600 },
    ...turm("Heuboden", 243, 4, 4.6, 1, "4-heuboden"),
    { was: "wieder hinunter, durch die Scheune", tasten: beide(256, 253), bis: `${da("a", 256, 0.4)} && ${da("b", 253, 0.6)}`, frist: 600 },
    ...fuchsSchritte("Fuchs auf dem Hofplatz", 300),
    ...leiter("Zweite Wallhecke", 306, 309, 1),
    ...turm("Strohmiete am Weg", 326, 3, 4.4, null, "5-strohmiete"),
    { was: "wieder hinunter, weiter den Weg entlang", tasten: beide(330.5, 329), bis: `${da("a", 330.5, 0.4)} && ${da("b", 329, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs am Wallheckenweg", 348),
    { was: "bis an den Graben", tasten: beide(348.5, 347), bis: `${da("a", 348.5, 0.4)} && ${da("b", 347, 0.4)}`, frist: 900 },
    // --- 4. Zum Sportplatz
    { was: "ueber den Graben", tasten: beide(359, 357.5, SPRUNG.graben4), bis: `${da("a", 359, 0.4)} && ${da("b", 357.5, 0.4)}`, frist: 600 },
    ...leiter("Hohe Wallhecke", 367, 371, 2),
    { was: "durchs Hecktor zur alten Eiche", tasten: beide(388, 386.5), bis: `${da("a", 388, 0.4)} && ${da("b", 386.5, 0.4)}`, frist: 600, foto: "6-wallhecke" },
    ...turm("Baumhaus", 391, 3, 4.6, 2, "7-baumhaus"),
    { was: "wieder hinunter, bis an den Graben", tasten: beide(410.5, 409), bis: `${da("a", 410.5, 0.4)} && ${da("b", 409, 0.4)}`, frist: 900 },
    { was: "ueber den Graben zum zweiten Gatter", tasten: beide(433.5, 427.5, SPRUNG.graben5), bis: `${da("a", 433.5, 0.3)} && ${da("b", 427.5, 0.3)}`, frist: 900 },
    { was: "beide auf den Platten: das Gatter geht auf", t: "|", bis: "k.sperren[4].auf >= 0.99", frist: 300, foto: "8-gatter" },
    ...fuchsSchritte("Fuchs auf der Weide", 452.5),
    { was: "bis an den letzten Graben, mit Anlauf", tasten: beide(452.5, 451), bis: `${da("a", 452.5, 0.4)} && ${da("b", 451, 0.4)}`, frist: 900 },
    { was: "ueber die Buelte", tasten: beide(465, 463.5, SPRUNG.graben6), bis: `${da("a", 465, 0.4)} && ${da("b", 463.5, 0.4)}`, frist: 600 },
    // Der letzte Doppelpass: weiter zum Tor.
    { was: "weiter zum langen Doppelpass", tasten: beide(476, 474.5), bis: `${da("a", 476, 0.4)} && ${da("b", 474.5, 0.4)}`, frist: 600 },
    ...doppelpass("Vor dem Sportplatz", 485, 1),
    { was: "das Tor geht auf, ab ins Stadion", tasten: beide(535, 535), bis: "false", frist: 3000, foto: "9-stadion" },
  ],
};
