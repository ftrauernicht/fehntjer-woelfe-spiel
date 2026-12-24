/**
 * WO DER FANSHOP-STAND LIEGT: im Browser, unter EINEM Schluessel (ADR 0048).
 *
 * Dies ist die einzige Stelle, die ihn liest und schreibt. Profile (Plan
 * Stufe 4) haengen hier ein: `ablageSchluessel` bekommt dann das Profil, und
 * jeder Aufrufer bleibt, wie er ist. Gerechnet wird nicht hier, sondern in
 * logik/fanshop.ts.
 *
 * Wie bei den Erfolgen (erfolge-ablage.ts): Im privaten Fenster oder bei vollem
 * Speicher gilt der Stand bis zum Neuladen, und was eine neuere Fassung
 * geschrieben hat, wird nicht ueberschrieben.
 */
import { abschlussZaehlen, leer, lesen, type FanshopStand } from "../logik/fanshop.js";

const SCHLUESSEL = "fehntjer-woelfe:fanshop";

/** Der Speicherschluessel. Mit Profilen: einer je Profil. */
export const ablageSchluessel = (): string => SCHLUESSEL;

let stand: FanshopStand | null = null;
let nurLesen = false;

export function fanshopStand(): FanshopStand {
  if (!stand) {
    let text: string | null = null;
    try { text = localStorage.getItem(ablageSchluessel()); } catch { /* gesperrt: ohne Gedaechtnis */ }
    const gelesen = lesen(text);
    nurLesen = gelesen === null;
    stand = gelesen ?? leer();
  }
  return stand;
}

export function fanshopMerken(neu: FanshopStand): void {
  stand = neu;
  if (nurLesen) return;
  try { localStorage.setItem(ablageSchluessel(), JSON.stringify(neu)); } catch { /* siehe oben */ }
}

/** Ein Level ist geschafft. Aufzurufen dort, wo auch erfolgMerken steht. */
export function abschlussMerken(level: string): void {
  fanshopMerken(abschlussZaehlen(fanshopStand(), level));
}

/** Fuer einen Profilwechsel: beim naechsten Zugriff neu lesen. */
export function fanshopVergessen(): void {
  stand = null;
  nurLesen = false;
}
