/**
 * WO DER FANSHOP-STAND LIEGT: im Namensraum des Profils, das gerade spielt,
 * als Teil "fanshop" (ADR 0047, ADR 0048; spiel/profil-ablage.ts).
 *
 * Dies ist die einzige Stelle, die ihn liest und schreibt. Gerechnet wird
 * nicht hier, sondern in logik/fanshop.ts. Gespeichert wird eine Menge, wie
 * logik/abgleich.ts sie zusammenfuehrt; der Kontostand steht nirgends - er
 * ergibt sich aus dem Fortschritt und dem Besitz.
 *
 * Wie bei den Erfolgen (erfolge-ablage.ts): Im privaten Fenster oder bei vollem
 * Speicher gilt der Stand bis zum Neuladen, und was eine neuere Fassung
 * geschrieben hat, wird nicht ueberschrieben.
 */
import { abschlussZaehlen, alsText, kontostand, leer, lesen, look, type FanshopStand, type Look } from "../logik/fanshop.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { KOOP_LEVEL, LEVEL_LISTE } from "../logik/level-liste.js";
import { erfolge, zusammen } from "./erfolge-ablage.js";
import { beiWechsel, teilLesen, teilSchreiben } from "./profil-ablage.js";
import { abgleichBald } from "./abgleich-ablage.js";

const TEIL = "fanshop";

let stand: FanshopStand | null = null;
let nurLesen = false;
beiWechsel(() => { stand = null; nurLesen = false; });

export function fanshopStand(): FanshopStand {
  if (!stand) {
    const gelesen = lesen(teilLesen(TEIL));
    nurLesen = gelesen === null;
    stand = gelesen ?? leer();
  }
  return stand;
}

export function fanshopMerken(neu: FanshopStand): void {
  if (neu === stand) return;
  stand = neu;
  if (!nurLesen) teilSchreiben(TEIL, alsText(neu, Date.now()));
  abgleichBald();   // nur, wenn eingeschaltet und kein ?level= (ADR 0052)
}

/** Ein Level ist geschafft, allein oder zusammen (ADR 0078). Aufzurufen dort, wo auch erfolgMerken oder zusammenMerken steht. */
export function abschlussMerken(level: string): void {
  fanshopMerken(abschlussZaehlen(fanshopStand(), level));
}

/** Was das aktive Profil gerade ausgeben kann. */
export const punkte = (): number => kontostand(fanshopStand(), erfolge(), LEVEL_LISTE.map((l) => l.name),
  zusammen(), KOOP_LEVEL.map((l) => l.name));

/** Was der Wolf des aktiven Profils traegt. */
export const meinLook = (): Look => look(fanshopStand(), KATALOG);
