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
 * nur in Koop-Leveln. Dazu Sackaufzug und Fluegelbremse (ADR 0089): Allein
 * faehrt man nur hinunter, und eine gebremste Muehle traegt niemanden hinauf.
 * Exit 0 gruen, 1 rot.
 *
 * Im Browser, mit echten Tastendruecken: werkzeug/koop-buehne-pruefen.mjs.
 */
import * as K from "../src/logik/koop-stellen.ts";
import * as Probe from "../src/logik/level-koop-probe.ts";
import * as Schleuse from "../src/logik/level-schleuse.ts";
import { schraegen } from "../src/logik/schraegen.ts";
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
  pruefe(s.sperren.length === 5 && s.paesse.length === 1 && s.schwung.length === 2 && s.aufzuege.length === 1 && s.bremsen.length === 1,
    "fuenf Tore (drei Stellen, zwei Tueren), ein Pass, ein Aufzug, eine Bremse, zwei Woelfe im Stand");
  const alt = K.koopStart(Schleuse, 2);
  pruefe(!("aufzuege" in alt) && !("bremsen" in alt), "ohne Aufzug und Bremse bleibt der Stand wie vorher (Pruefsummen der Schleuse)");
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

console.log("Sackaufzug");
{
  const E = Probe.AUFZUEGE[0], H = E.unten - E.oben;
  const lauf = (st, lage, sek) => { for (let i = 0; i < Math.round(sek * 60); i++) K.aufzugSchritt(st, E, { freiA: Infinity, freiB: Infinity, ...lage }, DT); };
  const a = K.aufzugStart();
  pruefe(K.aufzugHoehen(E, a).a === E.oben && K.aufzugHoehen(E, a).b === E.unten, "in Ruhe: A oben, B unten");
  lauf(a, { aufA: 1, aufB: 0 }, H / K.AUFZUG.TEMPO + 0.1);
  pruefe(a.s === 1, "wer allein oben einsteigt, faehrt hinunter - und der leere Korb B steht oben");
  lauf(a, { aufA: 0, aufB: 0 }, 0.5);
  pruefe(a.s === 1, `steigt er aus, wartet der Aufzug noch (${K.AUFZUG.WARTEN} s)`);
  lauf(a, { aufA: 0, aufB: 0 }, K.AUFZUG.WARTEN + H / K.AUFZUG.ZURUECK);
  pruefe(a.s === 0, "dann fahren beide leer zurueck in die Ruhelage");
  const b = K.aufzugStart();
  lauf(b, { aufA: 0, aufB: 1 }, 1);
  pruefe(b.s === 0, "wer allein unten wartet, faehrt nirgends hin");
  lauf(b, { aufA: 1, aufB: 1 }, H / K.AUFZUG.TEMPO + 0.1);
  pruefe(b.s === 1, "einer wartet unten, der andere steigt oben ein: oben kommt der untere an");
  lauf(b, { aufA: 1, aufB: 1 }, 3);
  pruefe(b.s === 1, "bleiben beide stehen, bleibt es so - kein Hin und Her");
  lauf(b, { aufA: 1, aufB: 0 }, 1);
  pruefe(b.s === 1, "der obere steigt aus: der untere bleibt unten, er ist ja schwerer");
  lauf(b, { aufA: 0, aufB: 1 }, H / K.AUFZUG.TEMPO + 0.1);
  pruefe(b.s === 0, "wer allein oben im Korb B bleibt, faehrt wieder hinunter");
  const c = K.aufzugStart();
  lauf(c, { aufA: 1, aufB: 0 }, 0.5);
  const halb = c.s;
  lauf(c, { aufA: 1, aufB: 1 }, 0.3);
  pruefe(c.s < halb, "springt einer unterwegs auf den steigenden Korb, kehrt es um: Wer zuletzt einsteigt, sinkt");
  // Ein Kopf 2 Kacheln unter Korb A in Ruhe: Der Platz wird kleiner, je tiefer der Korb kommt.
  const d = K.aufzugStart();
  for (let i = 0; i < 300; i++) K.aufzugSchritt(d, E, { aufA: 1, aufB: 0, freiA: 2 - (K.aufzugHoehen(E, d).a - E.oben), freiB: Infinity }, DT);
  const tiefA = K.aufzugHoehen(E, d).a;
  pruefe(Math.abs((tiefA - E.oben) - (2 - K.AUFZUG.LUFT)) < 1e-9, `steht einer unter Korb A, haelt der ${K.AUFZUG.LUFT} Kacheln ueber seinem Kopf an`);
  const e = { s: 1, zuletzt: -1, vorA: 0, vorB: 0, leer: 5 };
  lauf(e, { aufA: 0, aufB: 0, freiB: 0.1 }, 5);
  pruefe(e.s === 1, "auch leer faehrt kein Korb auf einen Wolf");
  pruefe(K.amTuerRiegel(Probe.TUEREN[1], k(133), k(7), true) && !K.amTuerRiegel(Probe.TUEREN[1], k(133), k(13), true)
    && !K.amTuerRiegel(Probe.TUEREN[1], k(136), k(7), true) && !K.amTuerRiegel(Probe.TUEREN[1], k(133), k(7), false),
    "den Riegel schiebt nur auf, wer drueben auf dem Boden davor steht");
}

console.log("Fluegelbremse");
{
  const M = Probe.MUEHLEN[0], E = Probe.BREMSEN[0];
  const b = { zeit: 0, vorher: 0 };
  for (let i = 0; i < 60; i++) K.bremsSchritt(b, false, DT);
  pruefe(b.zeit === 0, "niemand auf der Platte: Die Muehle steht");
  for (let i = 0; i < 90; i++) K.bremsSchritt(b, true, DT);
  pruefe(Math.abs(b.zeit - 1.5) < 1e-9 && b.vorher < b.zeit, "auf der Platte dreht sie sich mit dem Wind");
  let t = 0;
  while (b.zeit % K.BREMSE.VIERTEL !== 0 && t < 5) { K.bremsSchritt(b, false, DT); t += DT; }
  pruefe(b.zeit === K.BREMSE.VIERTEL && t <= K.BREMSE.VIERTEL / K.BREMSE.NACHLAUF + DT,
    `herunter: Sie laeuft ${t.toFixed(2)} s nach und steht genau in der naechsten Ruhelage`);
  const n = b.zeit;
  for (let i = 0; i < 120; i++) K.bremsSchritt(b, false, DT);
  pruefe(b.zeit === n && b.vorher === n, "und bleibt dort stehen");
  // Im Nachlauf kommt keiner von der Platte bis zum Ast: dort laeuft man RENN_TEMPO.
  const weg = (E.ast[0] - (E.platte + K.PLATTE_BREIT)) * KACHEL / 430;
  pruefe(weg > K.BREMSE.VIERTEL / K.BREMSE.NACHLAUF, `von der Platte zum Ast ${weg.toFixed(2)} s, der Nachlauf hoechstens ${(K.BREMSE.VIERTEL / K.BREMSE.NACHLAUF).toFixed(2)} s`);
  const ruhe = schraegen([M], [], 0), tief = Math.max(...ruhe.map((f) => Math.max(f.ay, f.by))) / KACHEL;
  pruefe(ruhe.length === 2 && tief < E.ast[2] - K.SOLO_HOEHE - 0.5,
    `in Ruhe tragen nur die zwei waagerechten Fluegel, oben in Nabenhoehe (Zeile ${tief.toFixed(2)}) - vom Ast unerreichbar`);
  const s = K.koopStart(Probe, 2);
  s.bremsen[0].zeit = 1; s.bremsen[0].vorher = 0.98;
  const z = K.muehlenZeiten(Probe, s, false, 1), v = K.muehlenZeiten(Probe, s, true, 1);
  pruefe(z[0] === 1 && v[0] === 0.98 && K.muehlenZeiten(Schleuse, K.koopStart(Schleuse, 2), false, 2).every((x) => x === undefined),
    "die Szene bekommt die Zeit der gebremsten Muehle; ohne Bremse keine");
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
  const A = Probe.AUFZUEGE[0], B = Probe.BREMSEN[0];
  pruefe(rotBei({ ...Probe, AUFZUEGE: [{ ...A, unten: 12 }] }, "Sackaufzug"), "ein Aufzug, so kurz, dass die Raeuberleiter reicht: rot");
  pruefe(rotBei({ ...Probe, WAENDE: [] }, "Wand bis unters Dach"), "ein Aufzug ohne Wand ueber der Tuer: rot");
  pruefe(rotBei({ ...Probe, TUEREN: [Probe.TUEREN[0], { ...Probe.TUEREN[1], riegel: 136 }] }, "Riegel liegt drueben"), "ein Riegel auf der Seite der Treppe: rot");
  pruefe(rotBei({ ...Probe, TUEREN: [Probe.TUEREN[0]] }, "eine Tuer, durch die"), "ein Aufzug ohne Tuer fuer den anderen: rot");
  pruefe(rotBei({ ...Probe, BREMSEN: [{ ...B, platte: 104 }] }, "vom Ast"), "eine Bremsplatte gleich neben dem Ast: rot");
  pruefe(rotBei({ ...Probe, BREMSEN: [{ ...B, ast: [110, 111.6, 10] }] }, "Ast"), "ein Ast, auf den man allein springt: rot");
  pruefe(rotBei({ ...Probe, MUEHLEN: [{ ...Probe.MUEHLEN[0], galerie: [95.5, 112.5, 7.5] }] }, "Galerie"), "eine Galerie, auf die die Raeuberleiter reicht: rot");
  pruefe(rotBei({ ...Probe, MUEHLEN: [{ ...Probe.MUEHLEN[0], nabe: 2.5 }] }, "Boden so nah"), "Fluegel, die man vom Boden aus erreicht: rot");
  pruefe(rotBei({ ...Probe, MUEHLEN: [{ ...Probe.MUEHLEN[0], versatz: 1 }] }, "Ruhelage"), "eine gebremste Muehle, die nicht in Ruhelage startet: rot");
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

console.log(rot ? `ROT: ${rot}` : "GRUEN: Raeuberleiter, Platten, Doppelpass, Schleusenkammer, Sackaufzug und Fluegelbremse rechnen richtig.");
process.exit(rot ? 1 : 0);
