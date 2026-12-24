/**
 * REGIE FUER "AN DER SCHLEUSE": beide Spieler vom Start bis ins Stadion (ADR 0053).
 * Erzeugt mit werkzeug/folge-zuzweit.mjs die feste Folge probe/schleuse-zuzweit.json -
 * den Nachweis, dass das Level zu zweit zu schaffen ist.
 *
 * Schritte wie in regie/koop-probe.mjs. Die meisten Wege sind hier Ausdruecke
 * (`tasten`): Jeder laeuft zu seinem Ziel und springt an den Absprungstellen.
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
/** Die Klappbruecke bei `versatz` ist zu und bleibt es noch `rest` Sekunden. */
const klappeZu = (versatz, rest = 2.5) => `(((uhr + ${versatz}) % 8.4) < ${4 - rest})`;

/** Absprungstellen: Klappe hinauf, von der Klappe an Land, Buelte im Graben, Torfstufe, Ufer. */
const SPRUNG = {
  klappe1: [[25.6, 0.8], [31.4, 0.9]],
  graben: [[73.6, 0.8], [78, 0.6]],
  ufer: [[113.2, 0.8], [117.6, 0.6]],
  klappe3: [[151.6, 0.8], [157.4, 0.9]],
  tjalk: [[199.4, 0.8], [216.2, 0.8]],
};

export default {
  level: "schleuse",
  startwert: 7,
  max: 30000,
  schritte: [
    // --- 1. Am Kanal entlang
    { was: "beide laufen los, Baelle unterwegs", tasten: beide(23.8, 22.4), tritt: true, bis: `${da("a", 23.8)} && ${da("b", 22.4)}`, frist: 900 },
    { was: "warten, bis die Klappe gerade zu ist", t: "|", bis: klappeZu(0, 3.4), frist: 600 },
    { was: "ueber die Klappbruecke", tasten: beide(37, 35.5, SPRUNG.klappe1), tritt: true, bis: `${da("a", 37, 0.4)} && ${da("b", 35.5, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs am Garten", 63.2),
    { was: "zur Gartenmauer", tasten: beide(63.2, 59.5), tritt: true, bis: `${da("a", 63.2)} && ${da("b", 59.5, 0.4)}`, frist: 900 },
    { was: "Spieler 1 hockt an der Mauer", t: "D|", n: 15 },
    { t: "D|R", n: 14 },
    { was: "Spieler 2 springt ihm auf den Kopf und ueber die Mauer", tasten: `b.x < 66.4 ? "D|RJ" : "D|R"`, bis: "b.x > 67.4 && b.boden", frist: 200 },
    { was: "drueben schiebt er den Riegel auf", t: "D|R", bis: "k.sperren[0].offen", frist: 120 },
    { was: "durch die Pforte, ueber den Graben", tasten: beide(84, 82, SPRUNG.graben), tritt: true, bis: `${da("a", 84, 0.4)} && ${da("b", 82, 0.4)}`, frist: 900 },
    ...fuchsSchritte("Fuchs am Weg", 111.5),
    { was: "bis vor die Torfstufe", tasten: beide(111.5, 109.5), tritt: true, bis: `${da("a", 111.5, 0.4)} && ${da("b", 109.5, 0.4)}`, frist: 900 },
    { was: "hinauf aufs obere Ufer", tasten: beide(121, 119.5, SPRUNG.ufer), tritt: true, bis: `${da("a", 121, 0.4)} && ${da("b", 119.5, 0.4)}`, frist: 600 },
    // --- 2. Die Schleuse
    { was: "jeder auf eine Platte", tasten: beide(129.5, 124.5), bis: `${da("a", 129.5, 0.3)} && ${da("b", 124.5, 0.3)}`, frist: 600, foto: "1-platten" },
    { was: "das obere Tor senkt sich", t: "|", bis: "k.sperren[4].auf >= 0.99", frist: 300 },
    { was: "beide hinein in die Kammer", tasten: beide(144, 139.5), bis: `${da("a", 144, 0.3)} && ${da("b", 139.5, 0.3)}`, frist: 600 },
    { was: "Alle an Bord! Der Kammerboden faehrt hinunter", t: "|", bis: "k.kammern[0].faehrt", frist: 400, foto: "2-alle-an-bord" },
    { was: "unten: das untere Tor geht auf", t: "|", bis: "k.kammern[0].unten && k.sperren[5].auf >= 0.99", frist: 400, foto: "3-unten" },
    { was: "hinaus, bis vor die Klappbruecke", tasten: beide(150.6, 149.2), tritt: true, bis: `${da("a", 150.6, 0.3)} && ${da("b", 149.2, 0.4)}`, frist: 600 },
    { was: "warten, bis die Klappe gerade zu ist", t: "|", bis: klappeZu(3, 3.4), frist: 600 },
    { was: "ueber die Klappbruecke", tasten: beide(163, 161.5, SPRUNG.klappe3), tritt: true, bis: `${da("a", 163, 0.4)} && ${da("b", 161.5, 0.4)}`, frist: 600 },
    ...fuchsSchritte("Fuchs am Kanal", 197),
    { was: "bis ans Hafenbecken", tasten: beide(197.5, 196), tritt: true, bis: `${da("a", 197.5, 0.4)} && ${da("b", 196, 0.4)}`, frist: 900 },
    { was: "ueber das Torfschiff", tasten: beide(221, 219.5, SPRUNG.tjalk), tritt: true, bis: `${da("a", 221, 0.4)} && ${da("b", 219.5, 0.4)}`, frist: 600 },
    // --- 3. Am Museum: Doppelpass vor dem Scheunentor
    { was: "Spieler 2 stellt sich hinter den Ball", tasten: `"|" + ${lauf("b", 228.8)}`, bis: da("b", 228.8, 0.2), frist: 300 },
    { was: "Spieler 1 an den Ball", tasten: `${lauf("a", 225.1)} + "|"`, bis: da("a", 225.1, 0.15), frist: 300 },
    { was: "Spieler 1 spielt zu", t: "S|", n: 6 },
    { was: "der Ball rollt aus", t: "|", bis: "ball(0).x > b.x + 0.6 && Math.abs(ball(0).vx) < 40", frist: 240 },
    { was: "Spieler 2 geht hin", t: "|R", bis: "ball(0).x - b.x > 0.4 && ball(0).x - b.x < 1.25", frist: 240 },
    { was: "und schiesst ins Tor", t: "|S", n: 6 },
    { was: "Doppelpass - Tor!", t: "|", bis: "k.paesse[0].treffer", frist: 240, foto: "4-doppelpass" },
    { was: "das Scheunentor geht auf", t: "|", bis: "k.sperren[2].auf >= 0.99", frist: 240 },
    { was: "ins Museum", tasten: beide(256.3, 251, [[240.2, 0.8]]), tritt: true, bis: `${da("a", 256.3, 0.15)} && ${da("b", 251, 0.4)}`, frist: 600 },
    { was: "Spieler 1 hockt unter dem Pokal", t: "D|", n: 15 },
    { was: "Raeuberleiter zum Pokal unterm Dach", tasten: `"D|" + (b.x < 254.6 ? "R" : geh(b, 256.3) + "J")`, bis: "s.pokale[1].bild.visible === false", frist: 300, foto: "5-museum" },
    { was: "wieder hinunter", tasten: `"D|" + geh(b, 254.5)`, bis: da("b", 254.5, 0.3), frist: 300 },
    ...fuchsSchritte("Fuchs hinter dem Museum", 298),
    { was: "bis an den Graben", tasten: beide(298.8, 297.4), tritt: true, bis: `${da("a", 298.8, 0.4)} && ${da("b", 297.4, 0.4)}`, frist: 900 },
    // --- 4. Ans Fehntjer Tief
    { was: "ueber die Buelte in die Wiesen", tasten: beide(323, 321, [[299.8, 0.7], [304.1, 0.6]]), tritt: true, bis: `${da("a", 323, 0.4)} && ${da("b", 321, 0.4)}`, frist: 600 },
    { was: "Spieler 1 unter den Turm", tasten: `${lauf("a", 327.6)} + "|" + ${lauf("b", 323.5)}`, bis: `${da("a", 327.6, 0.15)} && ${da("b", 323.5, 0.4)}`, frist: 300 },
    { was: "Spieler 1 hockt", t: "D|", n: 15 },
    { was: "Raeuberleiter auf den Aussichtsturm", tasten: `"D|" + (b.x < 326 ? "R" : geh(b, 327.6) + "J")`, bis: "b.unten < 8.6 && b.boden", frist: 300, foto: "6-turm" },
    { was: "oben: der Gold-Pokal", t: "D|", bis: "s.pokale[2].bild.visible === false", frist: 120 },
    { was: "wieder hinunter, weiter", tasten: beide(338.8, 337.4), tritt: true, bis: `${da("a", 338.8, 0.4)} && ${da("b", 337.4, 0.4)}`, frist: 900 },
    { was: "ueber den Graben zum Siel", tasten: beide(361, 356, [[339.8, 0.7], [343.6, 0.6]]), tritt: true, bis: `${da("a", 361, 0.3)} && ${da("b", 356, 0.3)}`, frist: 900 },
    { was: "beide auf den Platten: das Siel geht auf", t: "|", bis: "k.sperren[1].auf >= 0.99", frist: 300, foto: "7-siel" },
    ...fuchsSchritte("Fuchs in der Wiese", 398, [[367.2, 0.8], [389.6, 0.8]]),
    { was: "bis an den letzten Graben", tasten: beide(398.8, 397.4, [[367.2, 0.8], [389.6, 0.8]]), tritt: true, bis: `${da("a", 398.8, 0.4)} && ${da("b", 397.4, 0.4)}`, frist: 900 },
    { was: "ueber die Buelte", tasten: beide(409, 407.5, [[399.8, 0.7], [404.1, 0.6]]), tritt: true, bis: `${da("a", 409, 0.4)} && ${da("b", 407.5, 0.4)}`, frist: 600 },
    // Der letzte Doppelpass: weiter zum Tor.
    { was: "Spieler 2 stellt sich hinter den Ball", tasten: `"|" + ${lauf("b", 417.3)}`, bis: da("b", 417.3, 0.2), frist: 300 },
    { was: "Spieler 1 an den Ball", tasten: `${lauf("a", 413.6)} + "|"`, bis: da("a", 413.6, 0.15), frist: 300 },
    { was: "Spieler 1 spielt zu", t: "S|", n: 6 },
    { was: "der Ball rollt aus", t: "|", bis: "ball(1).x > b.x + 0.6 && Math.abs(ball(1).vx) < 40", frist: 240 },
    { was: "Spieler 2 geht hin", t: "|R", bis: "ball(1).x - b.x > 0.4 && ball(1).x - b.x < 1.25", frist: 240 },
    { was: "und schiesst ins Tor", t: "|S", n: 6 },
    { was: "Doppelpass - Tor!", t: "|", bis: "k.paesse[1].treffer", frist: 240 },
    { was: "das Tor geht auf, ab ins Stadion", tasten: beide(470, 470), tritt: true, bis: "false", frist: 3000, foto: "8-stadion" },
  ],
};
