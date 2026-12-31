/**
 * EINE REGIE IM SPIEL LAUFEN LASSEN - der gemeinsame Teil von folge-zuzweit.mjs
 * (eingebaute Level) und levelmaker-alle-browser.mjs (Bausteine zu zweit, ADR 0097).
 *
 * Eine Regie ist eine Liste von Schritten: diese Tasten halten, bis eine Bedingung
 * gilt oder n Bilder lang. Die Bedingung darf auf beide Woelfe schauen (a, b: x, y,
 * unten in Kacheln, boden, lebt, blase, vx, vy), auf die Koop-Stellen (k) und auf
 * die Szene (s). Statt fester Tasten `t` darf ein Schritt `tasten` haben: einen
 * Ausdruck, der je Bild die Tasten liefert, mit den Helfern geh(w, x) ("R", "L"
 * oder "" - zur Kachel x hin), uhr (Spieluhr), fuchs(von, bis) (x des unbesiegten
 * Fuchses dort, sonst null) und ball(i) (Doppelpass-Ball i: x, vx). `tritt` tippt
 * alle 12 Bilder den Schuss dazu.
 *
 * Gespielt wird mit `botRegie`, im Spieltakt, verwundbar, ohne Einsetzen - wie ein
 * Mensch vom Start an. Heraus kommt die feste Folge; bewiesen ist sie erst, wenn
 * sie ohne Regie dasselbe Spiel ergibt.
 *
 * `regieAusdruck` liefert den Ausdruck, den die Seite auswertet. Er gibt zurueck:
 * { fehler, protokoll, folge, erg }, `erg` ist der Ausdruck `auswerten` (sieht e und s).
 */
import { jsWert } from "./mess-chrome.mjs";

export function regieAusdruck(szene, schritte, { max = 20000, startwert = 7, auswerten = "null" } = {}) {
  return `(async () => {
    const s = ${szene};
    const schritte = ${jsWert(schritte)};
    const lage = (z) => { const k = z.wolf.body; return { x: z.wolf.x / 48, y: z.wolf.y / 48, unten: k.bottom / 48,
      boden: k.blocked.down || k.touching.down, lebt: z.lebt, blase: !!z.blase, vx: k.velocity.x, vy: k.velocity.y }; };
    const geh = (w, x) => w.x < x - 0.12 ? "R" : w.x > x + 0.12 ? "L" : "";
    const fuchs = (von, bis) => { for (const f of s.fuechse.getChildren()) if (f.active && !f.getData("heim") && f.x / 48 > von && f.x / 48 < bis) return f.x / 48; return null; };
    const ball = (i) => { const B = s.koopStellen.baelle[i].bild; return { x: B.x / 48, vx: B.body.velocity.x }; };
    const PARAM = ["a", "b", "k", "s", "bild", "seit", "geh", "fuchs", "ball", "uhr"];
    const tests = schritte.map((st) => st.bis ? new Function(...PARAM, "return (" + st.bis + ");") : null);
    const tasten = schritte.map((st) => st.tasten ? new Function(...PARAM, "return (" + st.tasten + ");") : null);
    const werte = (i, seit) => [lage(s.woelfe[0]), lage(s.woelfe[1]), s.koopStellen?.stand, s, i, seit, geh, fuchs, ball, s.uhr];
    let j = 0, ab = 0, fehler = null;
    const protokoll = [];
    const mitTritt = (t) => { const [e, z = ""] = t.split("|"); return (e.includes("S") ? e : e + "S") + "|" + (z.includes("S") ? z : z + "S"); };
    const waehle = (i) => {
      for (;;) {
        if (j >= schritte.length) return null;
        const st = schritte[j], seit = i - ab;
        let weiter;
        if (st.bis) {
          weiter = tests[j](...werte(i, seit));
          if (!weiter && seit >= (st.frist ?? 1200)) {
            fehler = "Schritt " + j + " (" + (st.was ?? st.bis) + ") nach " + seit + " Bildern nicht erreicht; Woelfe bei "
              + s.woelfe.map((z) => (z.wolf.x / 48).toFixed(2) + "/" + (z.wolf.y / 48).toFixed(2)).join(" und ")
              + " " + JSON.stringify(s.woelfe.map(lage));
            return null;
          }
        } else weiter = seit >= st.n;
        if (!weiter) {
          const t = tasten[j] ? tasten[j](...werte(i, seit)) : st.t;
          return st.tritt && seit % 12 < 2 ? mitTritt(t) : t;
        }
        protokoll.push({ schritt: j, was: st.was ?? "", bild: i,
          wo: s.woelfe.map((z) => (z.wolf.x / 48).toFixed(1) + "/" + (z.wolf.body.bottom / 48).toFixed(1)).join(" "),
          punkte: s.gefuellt, getreten: s.getreten });
        j++; ab = i;
      }
    };
    const e = await s.botRegie(waehle, ${Number(max)}, { startwert: ${Number(startwert)}, abbrechenBeiTod: false, abbrechenBeiZiel: true, zellenAlle: 0 });
    return { fehler, protokoll, folge: e.folge, erg: (${auswerten}) };
  })()`;
}

/** Das Protokoll einer Regie Zeile fuer Zeile (nur Schritte mit `was`). */
export function protokollZeilen(protokoll, einzug = "  ") {
  return protokoll.filter((p) => p.was).map((p) =>
    `${einzug}Bild ${String(p.bild).padStart(5)}  ${p.was.padEnd(48)} [${p.wo}; ${p.getreten} Baelle, ${p.punkte} P.]`);
}
