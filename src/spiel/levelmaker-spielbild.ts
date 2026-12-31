/**
 * DAS SPIELBILD IM LEVELMAKER - was das Spiel zeichnet, zeichnet es hier auch (ADR 0098).
 *
 * Viele Bausteine malt im Spiel eine eigene Klasse: Strasse und Haeuser das Dorf, Riesenrad,
 * Waage und Geisterbahn der Markt, Kran, Kutter und Fischbude der Hafen, Bootshaus und Fahnen
 * das Meer, Glatteis und Bossler das Bosseln, Lore und Soden das Moor, Raeuberleiter, Turm,
 * Schleusenkammer und Sackaufzug die Koop-Stellen, Haus, Kuh und Laterne am Weg koop-bauten.ts.
 * Der Levelmaker zeichnete fuer sie bis dahin Kaesten in ihren Farben.
 *
 * Jetzt stellt er dieselben Klassen auf wie die Probe-Szene (szene-probe.ts, create und
 * koopAnlegen), mit demselben Level, in derselben Reihenfolge und unter denselben Bedingungen.
 * Jeder Baustein steht so in Groesse, Lage und Zeichnung da wie im ersten Bild beim Probieren.
 * Die Koerper, die die Klassen anlegen, kommen in eine eigene Gruppe einer angehaltenen Welt:
 * Hier faellt und faehrt nichts. Gerechnet wird damit nichts, der Bauplan bleibt, wie er ist.
 *
 * Was faehrt, zeigt der Levelmaker zusaetzlich mit seinem Weg (levelmaker-teile.ts, bilderVon).
 */
import Phaser from "phaser";
import { EINWEG_DICKE, type Teile } from "../logik/auflage.js";
import { BAUPLAN_LEVEL } from "../logik/bauplan.js";
import { hatBosseln } from "../logik/bosseln.js";
import { hatDorf } from "../logik/dorf.js";
import { hatHafen } from "../logik/hafen.js";
import { hatKoopStellen } from "../logik/koop-stellen.js";
import type { Level } from "../logik/level.js";
import { hatMarkt } from "../logik/markt.js";
import { hatMeer } from "../logik/meer.js";
import { hatMoor } from "../logik/moor.js";
import * as W from "../logik/werte.js";
import { Bosseln } from "./bosseln.js";
import { Dorf } from "./dorf.js";
import { Hafen } from "./hafen.js";
import { bautenMalen } from "./koop-bauten.js";
import { KoopStellen } from "./koop-stellen.js";
import { Markt } from "./markt.js";
import { Meer } from "./meer.js";
import { Moor } from "./moor.js";
import { Sprechblase } from "./sprechblase.js";

/**
 * Welche Tabellen welche Klasse des Spiels malt. Steht die Klasse, zeichnet der Levelmaker von
 * diesen Tabellen nur noch die Wege. Nicht dabei: Zettel (die Probe-Szene reicht sie dem Dorf
 * schon platziert herein, der Levelmaker zeichnet sie an ihrem Platz), Einwegboeden (das Dorf
 * legt fuer sie nur Koerper an) und Wind (unsichtbar; der Levelmaker zeigt, wo er weht).
 */
export const SPIEL_TABELLEN = {
  dorf: ["ANHAENGER", "WAGEN", "QUERUNGEN", "KUGELN", "HAEUSER"],
  markt: ["RAEDER", "SCOOTER", "BAHNEN", "WAAGEN", "DOSEN", "MAUERN", "DUNKEL"],
  hafen: ["KURREN", "KRAENE", "SCHIFFE", "BUDEN", "HUNGRIGE", "NETZE", "RUEMPFE"],
  meer: ["TRETBOOTE", "JOLLEN", "BOOTSHAEUSER", "VERLEIH", "FAHNEN"],
  bosseln: ["EIS", "WUERFE"],
  moor: ["SODEN", "LOREN"],
  koop: ["LEITERN", "PLATTEN", "PAESSE", "KAMMERN", "TUERME", "WAENDE", "BOEDEN", "TUEREN", "AUFZUEGE", "BREMSEN", "BAUTEN"],
  bauten: ["BAUTEN"],
} as const;

/** Was aufgestellt ist: welche Tabellen das Spiel gemalt hat, und wie man es wieder abraeumt. */
export interface SpielBild {
  /** Diese Tabellen hat eine Klasse des Spiels gezeichnet. */
  readonly tabellen: ReadonlySet<string>;
  /** Die Koop-Stellen stehen: Sie malen auch die gemalten Muehlen (MUEHLEN mit `gemalt`). */
  readonly koop: boolean;
  /** Koerper und Kollisionen weg; die Bilder raeumt ab, wer sie angelegt hat (inDieWelt). */
  weg(): void;
}

/**
 * Stellt alle Klassen des Spiels auf, die dieses Level hat, in der Reihenfolge der Probe-Szene.
 * `wolfDa`: Ohne den ganzen Wolf (Atlas "wolf") bleiben die Koop-Stellen weg, ihre Schilder zeigen ihn.
 */
export function spielBildAufstellen(szene: Phaser.Scene, level: Level, teile: Teile, masz: number, wolfDa: boolean): SpielBild {
  const welt = szene.physics.world;
  welt.pause();
  const tragend = szene.physics.add.staticGroup();
  const fest = (x: number, y: number, b: number, h: number): Phaser.GameObjects.Rectangle => {
    const r = szene.add.rectangle(x, y, b, h).setOrigin(0, 0).setVisible(false);
    tragend.add(r);
    (r.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
    return r;
  };
  const einweg = (von: number, bis: number, zeile: number) => fest(W.k(von), W.k(zeile), W.k(bis - von), EINWEG_DICKE);
  // Neue Kollisionen warten in der Liste, bis die Welt sie aufnimmt; update() nimmt sie gleich auf.
  const kollisionen = () => { welt.colliders.update(); return welt.colliders.getActive(); };
  const vorher = new Set(kollisionen());
  const tabellen = new Set<string>();
  const dinge = new Set(szene.children.list);
  const steht = (art: keyof typeof SPIEL_TABELLEN) => { for (const t of SPIEL_TABELLEN[art]) tabellen.add(t); };

  // Wie szene-probe.ts: Dorf, Markt, Hafen, Meer, Bosseln (nach dem Gelaende: Raureif), Moor.
  let dorf: Dorf | null = null;
  if (hatDorf(level)) { dorf = new Dorf(szene, BAUPLAN_LEVEL, level, teile, masz, einweg, []); steht("dorf"); }
  if (hatMarkt(level)) { new Markt(szene, BAUPLAN_LEVEL, level, teile, masz, einweg, fest); steht("markt"); }
  if (hatHafen(level)) { new Hafen(szene, BAUPLAN_LEVEL, level, teile, masz, einweg, fest); steht("hafen"); }
  if (hatMeer(level)) { new Meer(szene, BAUPLAN_LEVEL, level, teile, masz, einweg, fest); steht("meer"); }
  if (hatBosseln(level)) { new Bosseln(szene, BAUPLAN_LEVEL, level, masz, () => dorf?.stand.autos ?? []); steht("bosseln"); }
  if (hatMoor(level)) { new Moor(szene, BAUPLAN_LEVEL, level, teile, masz, einweg); steht("moor"); }
  // Zu zweit malen die Koop-Stellen auch, was am Weg steht; sonst die Probe-Szene selbst (bautenMalen).
  const koop = wolfDa && hatKoopStellen(level);
  if (koop) { new KoopStellen(szene, level, teile, masz, tragend, 2, []); steht("koop"); }
  else if (level.BAUTEN?.length) { bautenMalen(szene, level, W.k(level.BODEN_ZEILE)); steht("bauten"); }

  const neu = kollisionen().filter((c) => !vorher.has(c));
  // Rufe wie "Kugel kommt!" gehoeren zum Ablauf, nicht zum Bild: Im Editor laeuft keine Zeit.
  for (const o of szene.children.list) if (!dinge.has(o) && o instanceof Sprechblase) o.setVisible(false);
  return {
    tabellen, koop,
    weg: () => {
      for (const c of neu) c.destroy();
      tragend.destroy(false);
    },
  };
}
