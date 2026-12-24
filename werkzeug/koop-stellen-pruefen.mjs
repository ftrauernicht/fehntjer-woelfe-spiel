#!/usr/bin/env node
/**
 * RECHNEN DIE KOOP-STELLEN RICHTIG? - logik/koop-stellen.ts ohne Browser (ADR 0053).
 *
 * Aufruf: node werkzeug/koop-stellen-pruefen.mjs
 *
 * Geprueft wird, was die drei Stellen fair macht: Die Raeuberleiter-Mauer ist
 * allein zu hoch und zu zweit sicher zu schaffen, das Schleusentor schliesst
 * nie auf jemandem und bleibt lange genug offen, ein Doppelpass zaehlt nur mit
 * zwei verschiedenen Woelfen in der Zeit - und was nur zu zweit geht, steht
 * nur in Koop-Leveln. Exit 0 gruen, 1 rot.
 *
 * Im Browser, mit echten Tastendruecken: werkzeug/koop-buehne-pruefen.mjs.
 */
import * as K from "../src/logik/koop-stellen.ts";
import * as Probe from "../src/logik/level-koop-probe.ts";
import * as Schleuse from "../src/logik/level-schleuse.ts";
import { ALLE_LEVEL, BUEHNEN, KOOP_LEVEL, LEVEL_LISTE } from "../src/logik/level-liste.ts";
import { ABSPRUNG, KACHEL, SCHWERKRAFT, k } from "../src/logik/werte.ts";
import { tastenAus, tastenZeichen, folgeVerdichten } from "../src/spiel/bot-folge.ts";

let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };
const DT = 1 / 60;

console.log("Leveltyp");
{
  const allein = LEVEL_LISTE[0].daten;
  pruefe(K.leveltyp(allein) === "allein" && K.startbar(allein, 1) && K.startbar(allein, 2), "ein Level ohne Angabe ist allein und startet allein und zu zweit");
  pruefe(K.leveltyp(Probe) === "zuzweit" && !K.startbar(Probe, 1) && K.startbar(Probe, 2), "ein Koop-Level startet nur zu zweit");
  pruefe(LEVEL_LISTE.every((l) => K.leveltyp(l.daten) === "allein" && !K.hatKoopStellen(l.daten)),
    `die Saison (${LEVEL_LISTE.length} Level) ist allein und ohne Koop-Stellen`);
  pruefe(KOOP_LEVEL.every((l) => K.leveltyp(l.daten) === "zuzweit") && BUEHNEN.some((l) => l.name === "koop-probe"),
    `Koop-Level zu zweit (${KOOP_LEVEL.length}), die Koop-Probe steht bei den Testbuehnen`);
  pruefe(new Set(ALLE_LEVEL.map((l) => l.name)).size === ALLE_LEVEL.length, "kein Name doppelt ueber Saison, Koop-Level und Buehnen");
}

console.log("Raeuberleiter");
{
  const unten = { x: 500, kopf: 600, hockt: true, amBoden: true };
  const fall = (dx, vy, fuss) => ({ x: 500 + dx, fuss, fussVorher: fuss - vy * DT, vy });
  pruefe(K.raeuberleiter(unten, fall(0, 300, 604)), "wer von oben auf den Kopf des Hockenden faellt, springt ab");
  pruefe(K.raeuberleiter(unten, fall(10, 1200, 612)), "auch im schnellsten Fall (1200 px/s, 20 px je Schritt) faellt er nicht hindurch");
  pruefe(!K.raeuberleiter({ ...unten, hockt: false }, fall(0, 300, 604)), "steht der untere, ist er keine Leiter");
  pruefe(!K.raeuberleiter({ ...unten, amBoden: false }, fall(0, 300, 604)), "springt der untere gerade, auch nicht");
  pruefe(!K.raeuberleiter(unten, fall(K.RAEUBER.NAH + 5, 300, 604)), `waagerecht mehr als ${K.RAEUBER.NAH} px daneben: nicht`);
  pruefe(!K.raeuberleiter(unten, fall(0, -300, 604)), "im Aufstieg: nicht");
  pruefe(!K.raeuberleiter(unten, fall(0, 300, 640)), "schon tiefer als der Kopf (laeuft durch ihn hindurch): nicht");
  // Steighoehe wie im Spiel: 60 Schritte je Sekunde, Schwerkraft voll, solange es aufwaerts geht.
  const steigt = (v) => { let y = 0, vy = -v, hoch = 0; while (vy < 0) { vy += SCHWERKRAFT * DT; y += vy * DT; hoch = Math.min(hoch, y); } return -hoch / KACHEL; };
  const allein = steigt(ABSPRUNG), zuZweit = K.RAEUBER.KOPF + steigt(K.RAEUBER.SCHWUNG);
  pruefe(allein <= K.SOLO_HOEHE && allein > K.SOLO_HOEHE - 0.2 && zuZweit >= K.RAEUBER_HOEHE - 0.02 && zuZweit < K.RAEUBER_HOEHE + 0.2,
    `Sprunghoehe allein ${allein.toFixed(2)} (Regel hoechstens ${K.SOLO_HOEHE.toFixed(2)}), zu zweit ${zuZweit.toFixed(2)} (Regel mindestens ${K.RAEUBER_HOEHE.toFixed(2)}) Kacheln`);
  pruefe(K.SPERRE.HOCH >= K.RAEUBER_HOEHE + 0.5, `ein Schleusentor (${K.SPERRE.HOCH}) ist auch mit Raeuberleiter nicht zu ueberspringen - wer allein hinueber kaeme, kaeme nicht zurueck`);
  const e = { x: 14, breite: 2, hoch: 4.3 };
  pruefe(K.amRiegel(e, k(16.5), true) && !K.amRiegel(e, k(13), true) && !K.amRiegel(e, k(16.5), false) && !K.amRiegel(e, k(19), true),
    "den Riegel schiebt nur auf, wer hinter der Mauer an der Pforte steht");
  pruefe(K.PFORTE_HOCH * KACHEL > 96 + 8, `durch die Pforte (${K.PFORTE_HOCH} Kacheln) passt ein stehender Wolf (2 Kacheln)`);
}

console.log("Schleusentor");
{
  const s = { auf: 0, frei: 0, offen: false };
  let t = 0;
  while (!K.durchlaessig(s) && t < 3) { K.sperreSchritt(s, true, false, DT); t += DT; }
  pruefe(K.durchlaessig(s) && t <= K.SPERRE.AUF, `beide Platten besetzt: nach ${t.toFixed(2)} s kommt man durch`);
  for (let i = 0; i < 60; i++) K.sperreSchritt(s, true, false, DT);
  t = 0;
  while (K.durchlaessig(s) && t < 10) { K.sperreSchritt(s, false, false, DT); t += DT; }
  pruefe(t >= K.SPERRE.NACHLAUF, `einer geht von der Platte: es bleibt noch ${t.toFixed(2)} s offen (Nachlauf ${K.SPERRE.NACHLAUF} s)`);
  const d = { auf: 1, frei: 0, offen: false };
  for (let i = 0; i < 600; i++) K.sperreSchritt(d, false, true, DT);
  pruefe(d.auf === 1, "steht jemand darunter, schliesst es nie");
  const o = { auf: 1, frei: 0, offen: true };
  for (let i = 0; i < 600; i++) K.sperreSchritt(o, false, false, DT);
  pruefe(o.auf === 1, "sind beide durch, bleibt es offen");
  const z = { auf: 0, frei: 0, offen: false };
  for (let i = 0; i < 600; i++) K.sperreSchritt(z, false, false, DT);
  pruefe(z.auf === 0, "niemand auf den Platten: es bleibt zu");
  pruefe(K.aufPlatte(26, k(26.2), true, true) && K.aufPlatte(26, k(28.9), true, true) && !K.aufPlatte(26, k(29.3), true, true)
    && !K.aufPlatte(26, k(27), false, true) && !K.aufPlatte(26, k(27), true, false), "auf der Platte heisst: darauf stehen, nicht daneben, nicht im Sprung");
}

console.log("Doppelpass");
{
  const p = K.passStart();
  K.passGetreten(p, 0, 10); K.passGetreten(p, 1, 11.5);
  pruefe(K.passZaehlt(p, 13), "Spieler 1 zu Spieler 2, dann ins Tor: zaehlt");
  pruefe(!K.passZaehlt(p, 11.5 + K.PASS.ZEIT + 0.1), `vom zweiten Tritt ins Tor laenger als ${K.PASS.ZEIT} s: zaehlt nicht`);
  const q = K.passStart();
  K.passGetreten(q, 0, 10); K.passGetreten(q, 0, 11);
  pruefe(!K.passZaehlt(q, 11.5), "zweimal derselbe Wolf: kein Doppelpass");
  const r = K.passStart();
  K.passGetreten(r, 0, 10); K.passGetreten(r, 1, 10 + K.PASS.ZEIT + 0.5);
  pruefe(!K.passZaehlt(r, 10 + K.PASS.ZEIT + 1), "zu langsam zugespielt: zaehlt nicht");
  K.passGetreten(r, 0, 10 + K.PASS.ZEIT + 1.5);
  pruefe(K.passZaehlt(r, 10 + K.PASS.ZEIT + 2), "gleich zurueckgespielt zaehlt: es zaehlen die letzten beiden Tritte");
  pruefe(K.imTor(58, 13, k(59.5), k(12.5)) && !K.imTor(58, 13, k(57.5), k(12.5)) && !K.imTor(58, 13, k(59.5), k(8)),
    "im Tor heisst: in der Oeffnung, nicht davor und nicht drueber");
}

console.log("Getrennt");
{
  const s = K.koopStart(Probe, 2);
  pruefe(s.sperren.length === 3 && s.paesse.length === 1 && s.schwung.length === 2, "drei Tore, ein Pass, zwei Woelfe im Stand");
  pruefe(K.getrennt(Probe, s, k(10), k(20)) === k(14), "die geschlossene Pforte trennt 10 und 20");
  pruefe(K.getrennt(Probe, s, k(20), k(30)) === null, "zwischen 20 und 30 steht nichts");
  pruefe(K.grenze(Probe, s, k(50)) === k(14), "Eckfahnen zaehlen nur bis zum ersten geschlossenen Tor");
  s.sperren[0].auf = 1;
  pruefe(K.getrennt(Probe, s, k(10), k(20)) === null && K.grenze(Probe, s, k(50)) === k(36), "offen trennt sie nicht mehr, die Grenze rueckt zum naechsten Tor");
}

console.log("Schleusenkammer");
{
  const E = Schleuse.KAMMERN[0], s = K.koopStart(Schleuse, 2);
  const n = (Schleuse.LEITERN.length + Schleuse.PLATTEN.length + Schleuse.PAESSE.length);
  const A = s.sperren[n], B = s.sperren[n + 1], km = s.kammern[0];
  pruefe(s.sperren.length === n + 2 && s.kammern.length === 1, "je Kammer zwei Tore und ein Kammerstand");
  const lage = (o = {}) => ({ platten: false, innen: false, alleAnBord: false, unterA: false, unterB: false, alleOben: false, ...o });
  const takt = (o, t) => { let los = false; for (let i = 0; i < Math.round(t * 60); i++) los = K.kammerSchritt(km, A, B, lage(o), DT) || los; return los; };
  takt({ platten: true }, 1.5);
  pruefe(A.auf >= 0.99 && B.auf === 0, "beide Platten: das obere Tor ist offen, das untere zu");
  takt({}, K.SPERRE.NACHLAUF + K.SPERRE.ZU + 0.2);
  pruefe(A.auf === 0 && !km.faehrt, "beide herunter: es schliesst nach dem Nachlauf, und ohne alle an Bord faehrt nichts");
  takt({ innen: true }, 1.0);
  pruefe(A.auf > 0.9, "wer drinnen am Tor auf den anderen wartet, haelt es offen");
  takt({ alleAnBord: true, unterA: true }, 4);
  pruefe(A.auf > 0 && !km.faehrt, "steht jemand unter dem Tor, schliesst es nicht - und gefahren wird erst danach");
  const los = takt({ alleAnBord: true }, K.SPERRE.ZU + 0.1);
  pruefe(los && km.faehrt && A.auf === 0, "Tor zu und alle an Bord: Der Kammerboden faehrt los (\"Alle an Bord!\")");
  takt({ alleAnBord: true, platten: true }, 0.5);
  pruefe(A.auf === 0, "waehrend der Fahrt bleibt das obere Tor zu, auch auf den Platten");
  takt({ alleAnBord: true }, K.KAMMER.SINKEN);
  pruefe(km.unten && km.tiefe === 1, `nach ${K.KAMMER.SINKEN} s ist der Boden unten`);
  takt({}, 1.5);
  pruefe(B.offen && B.auf >= 0.99, "unten geht das untere Tor auf und bleibt offen");
  pruefe(Math.abs(K.kammerBoden(E, km) - (E.unten - K.KAMMER.DECK / KACHEL)) < 1e-9 && K.kammerBoden(E, { tiefe: 0 }) === E.oben,
    "der Boden faehrt von Uferhoehe bis knapp ueber den Grund");
  for (let i = 0; i < n; i++) Object.assign(s.sperren[i], { auf: 1, offen: true });   // die anderen Stellen: geschafft
  pruefe(!K.sperreTrennt(Schleuse, s, n) && K.getrennt(Schleuse, s, k(130), k(150)) === null && K.grenze(Schleuse, s, k(200)) >= k(200),
    "das obere Tor liegt nach der Fahrt hinter beiden: Es trennt nicht, und die Fahnen dahinter zaehlen");
  takt({ alleOben: true }, DT);
  pruefe(!km.unten && km.tiefe === 0 && !B.offen, "stehen nach einem Sturz alle wieder oben, ist die Schleuse wie am Anfang");
  const t = K.koopStart(Schleuse, 2);
  pruefe(K.sperreTrennt(Schleuse, t, n) && K.getrennt(Schleuse, t, k(130), k(150)) === k(E.von),
    "am Anfang trennt das obere Tor das Ufer von der Kammer");
  const lagen = K.sperrenLage(Schleuse);
  pruefe(lagen[n].links === E.oben && lagen[n + 1].rechts === E.unten, "wer vor den Toren wartet, steht auf der richtigen Hoehe");
}

console.log("Regeln fuer level:pruefen");
{
  const gut = K.koopRegeln(Probe, Probe.KANAL);
  pruefe(gut.length > 0 && gut.every((b) => b.ok), `die Koop-Probe ist in Ordnung (${gut.length} Befunde)`);
  const rotBei = (L, was) => K.koopRegeln(L, L.KANAL ?? []).some((b) => !b.ok && b.text.includes(was));
  pruefe(rotBei({ ...Probe, LEVELTYP: undefined }, "nur im Koop-Level"), "Koop-Stellen in einem Einzellevel: rot");
  pruefe(rotBei({ ...Probe, LEITERN: [{ x: 14, breite: 2, hoch: 3.2 }] }, "Raeuberleiter"), "eine Mauer, ueber die man allein kommt: rot");
  pruefe(rotBei({ ...Probe, LEITERN: [{ x: 14, breite: 2, hoch: 5.3 }] }, "Raeuberleiter"), "eine Mauer, die auch zu zweit knapp wird: rot");
  pruefe(rotBei({ ...Probe, PLATTEN: [{ a: 26, b: 38, sperre: 36 }] }, "Zwei Platten"), "eine Platte hinter dem Tor: rot");
  pruefe(rotBei({ ...Probe, PLATTEN: [{ a: 26, b: 31, sperre: 36 }], KANAL: [[30, 33]] }, "an Land"), "eine Platte im Wasser: rot");
  pruefe(rotBei({ ...Probe, PAESSE: [{ ball: 55, tor: 58, sperre: 64 }] }, "Doppelpass"), "kein Platz zum Zuspielen: rot");
  const sg = K.koopRegeln(Schleuse, Schleuse.KANAL);
  pruefe(sg.every((b) => b.ok) && sg.some((b) => b.text.startsWith("Schleuse")) && sg.some((b) => b.text.startsWith("Turm")),
    `"An der Schleuse" ist in Ordnung, mit Kammer und Turm (${sg.length} Befunde)`);
  const E = Schleuse.KAMMERN[0];
  pruefe(rotBei({ ...Schleuse, KAMMERN: [{ ...E, oben: 8 }] }, "nicht zu ueberspringen"), "ein Kammertor, ueber das die Raeuberleiter kommt: rot");
  pruefe(rotBei({ ...Schleuse, KAMMERN: [{ ...E, platten: [123, 125] }] }, "Platten"), "zwei Platten, die sich ueberlappen: rot");
  pruefe(rotBei({ ...Schleuse, KAMMERN: [{ ...E, bis: E.von + 6 }] }, "passen beide"), "eine Kammer, zu eng fuer zwei: rot");
  pruefe(rotBei({ ...Schleuse, TUERME: [{ x: 326, breite: 3, hoch: 3.2 }] }, "Turm"), "ein Turm, auf den man allein kommt: rot");
}

console.log("Folgen zu zweit");
{
  const t = tastenAus("RJ|LS");
  pruefe(t.rechts && t.springen && !t.links && t.zwei?.links && t.zwei?.schiessen && !t.zwei?.rechts,
    "\"RJ|LS\": Spieler 1 rechts und springen, Spieler 2 links und schiessen");
  pruefe(tastenZeichen(t) === "RJ|LS" && tastenZeichen(tastenAus("R|")) === "R" && tastenZeichen(tastenAus("|D")) === "|D",
    "zurueckgeschrieben steht dasselbe da; ohne Taste von Spieler 2 kein Strich (alte Folgen bleiben gleich)");
  pruefe(tastenAus("RJ").zwei === undefined && tastenZeichen(tastenAus("RJ")) === "RJ", "eine Folge fuer einen Spieler liest sich wie vorher");
  let falsch = 0;
  for (const x of ["R|L|J", "R|X"]) { try { tastenAus(x); } catch { falsch++; } }
  pruefe(falsch === 2, "zwei Striche oder ein unbekanntes Zeichen sind ein Fehler, keine stille Taste");
  pruefe(JSON.stringify(folgeVerdichten(["R|L", "R|L", "R"])) === JSON.stringify([{ t: "R|L", n: 2 }, { t: "R", n: 1 }]),
    "verdichtet wird nach beiden Spielern");
}

console.log(rot ? `ROT: ${rot}` : "GRUEN: Raeuberleiter, Platten, Doppelpass und Schleusenkammer rechnen richtig.");
process.exit(rot ? 1 : 0);
