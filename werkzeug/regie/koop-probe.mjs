/**
 * REGIE FUER DIE KOOP-PROBE: beide Spieler vom Start bis ins Stadion.
 * Erzeugt mit werkzeug/folge-zuzweit.mjs die feste Folge probe/koop-probe-zuzweit.json.
 *
 * Schritte: Tasten "Spieler1|Spieler2" halten, bis `bis` gilt (frist in Bildern)
 * oder n Bilder lang. `tritt` tippt alle 12 Bilder den Schuss dazu.
 */
const ballFrei = "(() => { const B = s.koopStellen.baelle[0].bild; return B.x > s.woelfe[1].wolf.x + 30 && Math.abs(B.body.velocity.x) < 40; })()";
const ballVorFuss = "(() => { const d = s.koopStellen.baelle[0].bild.x - s.woelfe[1].wolf.x; return d > 20 && d < 60; })()";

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
    { was: "das Tor dahinter geht auf, ab ins Stadion", t: "R|R", tritt: true, bis: "false", frist: 3000 },
  ],
};
