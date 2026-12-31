/**
 * REGIE FUER DIE BAUSTEINE ZU ZWEIT IM LEVELMAKER (ADR 0097).
 *
 * werkzeug/levelmaker-alle-browser.mjs baut je Baustein ein kleines Beispiellevel mit dem Finger:
 * drei Baelle bei 8, 10 und 12, den Baustein, das Ziel dahinter. Fuer die Bausteine, die nur mit
 * einer abgestimmten Folge beider Spieler durchgehen, steht hier die Regie (Schritte wie in
 * regie/schleuse.mjs, Sprache in werkzeug/regie-lauf.mjs). Sie erzeugt mit `--regie` die feste
 * Folge in probe/levelmaker-zuzweit.json; die Pruefung spielt danach nur noch diese Folge ab.
 *
 * Jede Regie bekommt die Tabelleneintraege ihres Teils (`e`, wie teilEintraege sie schreibt) und
 * das Ziel (x des Stadions). So bleibt sie richtig, wenn der Baustein woanders steht.
 * `beweis` ist ein Ausdruck (Szene s, Koop-Stand k), der nach dem Nachspielen gelten muss: Die
 * Stelle ist wirklich benutzt worden und nicht nur umgangen.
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
/** Zum Schluss: beide ins Stadion, bis das Spiel "geschafft" meldet. */
const insStadion = (ziel) => ({ was: "ab ins Stadion", tasten: beide(ziel + 4, ziel + 4), tritt: true, bis: "false", frist: 3000 });
/** Erst beide los und die Baelle bei 8, 10 und 12 treten, bis jeder an seiner Stelle steht. */
const los = (za, zb, frist = 900) => ({ was: "beide laufen los, Baelle unterwegs", tasten: beide(za, zb), tritt: true,
  bis: `${da("a", za)} && ${da("b", zb, 0.4)}`, frist });
/**
 * Raeuberleiter ueber eine Mauer von `von` bis `bis`: Spieler 1 hockt davor, Spieler 2 springt ihm
 * auf den Kopf und hinueber (wie regie/wallhecken.mjs).
 */
const ueberDieMauer = (von, bis) => [
  { was: "Spieler 1 hockt vor der Mauer", t: "D|", n: 15 },
  { t: "D|R", n: 14 },
  { was: "Spieler 2 springt ihm auf den Kopf und hinueber", tasten: `b.x < ${von + 0.5} ? "D|RJ" : "D|R"`,
    bis: `b.x > ${bis + 0.4} && b.boden`, frist: 300 },
];

export const REGIE = {
  /** Raeuberleiter: Mauer oder Wallhecke, die Pforte geht nur von hinten auf. */
  leiter: ({ LEITERN: [e] }, ziel) => ({
    schritte: [
      los(e.x - 0.8, e.x - 4.5),
      ...ueberDieMauer(e.x, e.x + e.breite),
      { was: "drueben schiebt er den Riegel an der Pforte auf", t: "D|R", bis: "k.sperren[0].offen", frist: 120 },
      insStadion(ziel),
    ],
    beweis: "k.sperren[0].offen",
  }),

  /** Doppelpass: Spieler 1 spielt zu, Spieler 2 schiesst ins Tor, dann geht das Tor dahinter auf. */
  pass: ({ PAESSE: [e] }, ziel) => ({
    schritte: [
      // Weiter hinten stehen bleiben: Spieler 1 muss von links an den Ball kommen, sonst schaut er nach links.
      los(e.ball - 3.5, e.ball - 5),
      { was: "Spieler 2 stellt sich hinter den Ball", tasten: `"|" + ${lauf("b", e.ball + 2.3)}`, bis: da("b", e.ball + 2.3, 0.2), frist: 300 },
      { was: "Spieler 1 an den Ball", tasten: `${lauf("a", e.ball - 1.4)} + "|"`, bis: da("a", e.ball - 1.4, 0.15), frist: 300 },
      { was: "Spieler 1 spielt zu", t: "S|", n: 6 },
      { was: "der Ball rollt aus", t: "|", bis: "ball(0).x > b.x + 0.6 && Math.abs(ball(0).vx) < 40", frist: 240 },
      { was: "Spieler 2 geht hin", t: "|R", bis: "ball(0).x - b.x > 0.4 && ball(0).x - b.x < 1.25", frist: 240 },
      { was: "und schiesst ins Tor", t: "|S", n: 6 },
      { was: "Doppelpass - Tor!", t: "|", bis: "k.paesse[0].treffer", frist: 240 },
      { was: "das Tor dahinter geht auf", t: "|", bis: "k.sperren[0].auf >= 0.99", frist: 240 },
      insStadion(ziel),
    ],
    beweis: "k.paesse[0].treffer && k.sperren[0].offen",
  }),

  /**
   * Schleusenkammer: aufs obere Ufer, jeder auf eine Platte, das obere Tor senkt sich, beide hinein,
   * der Kammerboden faehrt hinunter, unten geht das Tor auf.
   */
  kammer: ({ KAMMERN: [e] }, ziel) => {
    const [p, q] = [Math.min(...e.platten), Math.max(...e.platten)], ufer = e.von - 17;
    return {
      schritte: [
        los(ufer - 1.5, ufer - 3.5),
        { was: "hinauf aufs obere Ufer", tasten: beide(q + 1.5, p + 1.5, [[ufer - 0.1, 1.1]]),
          bis: `${da("a", q + 1.5, 0.3)} && ${da("b", p + 1.5, 0.3)}`, frist: 600 },
        { was: "beide auf den Platten: das obere Tor senkt sich", t: "|", bis: "k.sperren[0].auf >= 0.99", frist: 300 },
        { was: "beide hinein in die Kammer", tasten: beide(e.bis - 3, e.von + 3.5),
          bis: `${da("a", e.bis - 3, 0.3)} && ${da("b", e.von + 3.5, 0.3)}`, frist: 600 },
        { was: "Alle an Bord! Der Kammerboden faehrt hinunter", t: "|", bis: "k.kammern[0].faehrt", frist: 400 },
        { was: "unten: das untere Tor geht auf", t: "|", bis: "k.kammern[0].unten && k.sperren[1].auf >= 0.99", frist: 400 },
        insStadion(ziel),
      ],
      beweis: "k.kammern[0].unten && k.sperren[1].offen",
    };
  },

  /**
   * Sackaufzug (wie in der Koop-Probe): Spieler 2 wartet unten in Korb B, Spieler 1 steigt oben in
   * Korb A und faehrt hinunter, Spieler 2 kommt herauf und schiebt den Riegel der Tuer auf; Spieler 1
   * steigt die Treppe hinauf und kommt durch die Tuer nach.
   */
  aufzug: ({ AUFZUEGE: [e], TUEREN: [t] }, ziel) => {
    const stufe = (x, zeile, was) => ({ was, tasten: `(Math.abs(a.x - ${x}) > 0.2 && a.boden ? geh(a, ${x}) : (a.boden || a.vy < 0 ? "J" : "")) + "|"`,
      bis: `Math.abs(a.unten - ${zeile}) < 0.05 && a.boden`, frist: 300 });
    // Die Treppe unter dem Absatz an Korb A: zur Stelle gehen, senkrecht durch das naechste Brett springen.
    const treppe = () => [stufe(e.b + 15.8, e.unten - 2, "auf die erste Stufe"), stufe(e.b + 17.2, e.unten - 4, "auf die zweite"),
      stufe(e.b + 18.6, e.oben, "auf den Absatz")];
    return {
      schritte: [
        los(t.x, e.b + 1),
        ...treppe(),
        { was: "Spieler 1 steigt oben in Korb A", tasten: `geh(a, ${e.a + 1}) + "|"`, bis: "k.aufzuege[0].s > 0.05", frist: 300 },
        { was: "einer runter, einer rauf", t: "|", bis: "k.aufzuege[0].s >= 1", frist: 300 },
        { was: "oben: Spieler 2 schiebt den Riegel auf", tasten: `"|" + geh(b, ${t.riegel + 0.5})`, bis: "k.sperren[0].offen", frist: 300 },
        ...treppe(),
        { was: "Spieler 1 durch die Tuer zu Spieler 2", tasten: `geh(a, ${t.x - 3}) + "|"`,
          bis: `${da("a", t.x - 3, 0.4)} && Math.abs(a.unten - ${e.oben}) < 0.05`, frist: 600 },
        insStadion(ziel),
      ],
      beweis: "k.sperren[0].offen",
    };
  },

  /** Tuer mit Riegel: Raeuberleiter ueber die Wand, drueben den Riegel auf, der andere kommt durch die Tuer. */
  tuer: ({ TUEREN: [t], WAENDE: [w] }, ziel) => ({
    schritte: [
      los(t.x - 0.8, t.x - 4.5),
      ...ueberDieMauer(w[0], w[1]),
      { was: "drueben schiebt er den Riegel auf", tasten: `"D|" + geh(b, ${t.riegel + 0.5})`, bis: "k.sperren[0].offen", frist: 200 },
      insStadion(ziel),
    ],
    beweis: "k.sperren[0].offen",
  }),
};
