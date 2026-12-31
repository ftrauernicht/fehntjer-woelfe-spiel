/**
 * BEISPIEL-BAUPLAENE fuer die Pruefungen des Levelmakers (ADR 0094).
 *
 *   kleinerBauplan()  ein gueltiges Allein-Level, 250 Kacheln: Boden, zwei
 *                     Kanaele, eine Stufe, Kisten, Baelle, ein Fuchs.
 *   dichterBauplan()  ein gueltiges Level mit 450 Kacheln, so voll, wie der
 *                     Levelmaker es zulaesst: alle elf Kacheln ein Kanal, eine
 *                     Stufe, Kisten, Baelle, Gegner. Daran wird gemessen, wie
 *                     lange die Regeln brauchen (werkzeug/regeln-zeit.mjs).
 *
 * Beide gehen durch bauplanLesen (Netz) und marktRegeln ohne roten Befund -
 * bauplan-einheit.mjs prueft das. Wer sie aendert, aendert die Messgrundlage.
 */
import { FUCHS_WERT, KEILER_ANSTOSS, KEILER_WERT } from "../src/logik/werte.ts";

const kopf = (groesse, typ = "allein") => ({ typ, kulisse: "spetzerfehn", groesse, name: [0, 0] });

/** Schwellen, die zu den Baellen und Gegnern passen: Gold geht nur mit Baellen. */
function grenzen(baelle, fuechse, keiler) {
  const ohne = fuechse * FUCHS_WERT + keiler * (KEILER_WERT + KEILER_ANSTOSS);
  const gold = ohne + Math.ceil(baelle * 0.8);
  return { bronze: Math.floor(gold / 3), silber: Math.floor((gold * 2) / 3), gold, torBaelle: Math.max(1, Math.floor(baelle / 4)) };
}

export function kleinerBauplan() {
  const BAELLE = [[12], [16], [30.15], [45], [60], [62], [91], [123], [150], [180]];
  const FUECHSE = [[100, 13, 95, 110]];
  return {
    art: "fehntjer-woelfe-bauplan", version: 1, kopf: kopf(250),
    level: {
      LEVEL_BREITE: 250, BODEN_ZEILE: 13, OBEN: 6, LEVELTYP: "allein",
      GELAENDE: [[0, 40, 13], [44, 80, 13], [55, 65, 11], [84, 250, 13]],
      KANAL: [[40, 44], [80, 84]],
      NIEDRIG: [], DINGE: [[30, "kiste"]], SCHMUCK: [[20, "busch"]], POKALE: [], BAELLE,
      KLAPPEN: [], KAEHNE: [], FUECHSE, KEILER: [], RETTUNG: [2, 46, 86], STADION: { x: 230 },
      GRENZEN: grenzen(BAELLE.length, FUECHSE.length, 0),
    },
  };
}

export function dichterBauplan() {
  const BREITE = 450, BLOCK = 11, GELAENDE = [], KANAL = [], DINGE = [], SCHMUCK = [], BAELLE = [], FUECHSE = [],
    KEILER = [], RETTUNG = [], NIEDRIG = [];
  const bloecke = Math.floor((BREITE - 30) / BLOCK);
  for (let i = 0; i < bloecke; i++) {
    const x = i * BLOCK;
    GELAENDE.push([x, x + 8, 13]);
    KANAL.push([x + 8, x + BLOCK]);
    // Am Start keine Stufe: Dort steht der Wolf (x = 3).
    if (i > 0) GELAENDE.push([x + 2, x + 5, 11 - (i % 3) * 0.5]);
    // Die Abstaende im Block sind so gewaehlt, dass alles auf der Grasnarbe aufliegt (auflage.ts).
    DINGE.push([x + 5.6, "kiste"]);
    SCHMUCK.push([x + 0.5, "busch"]);
    BAELLE.push([x + 0.6], [x + 5.75], [x + 4.2]);
    if (i > 0) BAELLE.push([x + 3]);
    if (i % 2 === 0) RETTUNG.push(x + 1);
    if (i > 1 && i % 3 === 0) FUECHSE.push([x + 1, 13, x + 0.5, x + 2]);
    if (i > 1 && i % 9 === 4) KEILER.push([x + 1.5, 13, x + 0.5, x + 2]);
  }
  const ende = bloecke * BLOCK;
  GELAENDE.push([ende, BREITE, 13]);
  // Vor dem Tor eine Reihe Baelle, dort, wo die Narbe des langen Laufs sie traegt.
  for (const x of [420, 421.5, 423, 426, 427.5, 429, 430.5, 432, 436, 437.5]) BAELLE.push([x]);
  return {
    art: "fehntjer-woelfe-bauplan", version: 1, kopf: kopf(BREITE),
    level: {
      LEVEL_BREITE: BREITE, BODEN_ZEILE: 13, OBEN: 6, LEVELTYP: "allein",
      GELAENDE, KANAL, NIEDRIG, DINGE, SCHMUCK, POKALE: [], BAELLE,
      KLAPPEN: [], KAEHNE: [], FUECHSE, KEILER, RETTUNG, STADION: { x: BREITE - 12 },
      GRENZEN: grenzen(BAELLE.length, FUECHSE.length, KEILER.length),
    },
  };
}
