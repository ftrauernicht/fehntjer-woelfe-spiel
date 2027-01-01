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
import { abschlussZaehlen, alsText, kontostand, leer, lesen, look, marktGeschafft, marktSchonGeschafft, type FanshopStand, type Look } from "../logik/fanshop.js";
import { KATALOG } from "../logik/fanshop-katalog.js";
import { lookKennungen } from "../logik/look-teilen.js";
import { keine } from "../logik/erfolge.js";
import { KOOP_LEVEL, LEVEL_LISTE } from "../logik/level-liste.js";
import { erfolge, erfolgeVon, zusammen, zusammenVon } from "./erfolge-ablage.js";
import { aktiv, beiWechsel, profilTeilLesen, profilTeilSchreiben, teilLesen, teilSchreiben } from "./profil-ablage.js";
import { abgleichBald } from "./abgleich-ablage.js";
import { betreiberPunkte } from "./betreiber-ablage.js";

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

/**
 * Ein Level aus dem Markt geschafft (ADR 0099): Beim ersten Mal gibt es MARKT_PUNKTE, danach
 * nichts mehr. `id`: das Profil (Spieler 2 hat ein eigenes). true, wenn es diesmal Punkte gab.
 */
export function marktAbschlussMerken(id: string, level: string): boolean {
  const f = fanshopVon(id);
  if (!f || marktSchonGeschafft(f, level)) return false;
  const neu = marktGeschafft(f, level);
  if (neu === f) return false;
  if (id === aktiv().id) { fanshopMerken(neu); return true; }
  profilTeilSchreiben(id, TEIL, alsText(neu, Date.now()));
  abgleichBald(id);
  return true;
}

/** Was das aktive Profil gerade ausgeben kann - mit den Gutschriften des Betreibers (ADR 0096). */
export const punkte = (): number => kontostand(fanshopStand(), erfolge(), LEVEL_LISTE.map((l) => l.name),
  zusammen(), KOOP_LEVEL.map((l) => l.name), betreiberPunkte());

// --- SPIELER 2 MIT EIGENEM PROFIL (ADR 0083) ------------------------------------
// Ohne Zwischenspeicher: Er ist nie das aktive Profil, und gelesen wird nur am Ziel.

/** Der Fanshop-Stand eines bestimmten gespeicherten Profils; null: eine neuere Fassung hat geschrieben. */
function fanshopVon(id: string): FanshopStand | null {
  return id === aktiv().id ? fanshopStand() : lesen(profilTeilLesen(id, TEIL));
}

/** Wie `abschlussMerken`, fuer das Profil von Spieler 2. */
export function abschlussMerkenFuer(id: string, level: string): void {
  if (id === aktiv().id) { abschlussMerken(level); return; }
  const f = fanshopVon(id);
  if (!f) return;
  profilTeilSchreiben(id, TEIL, alsText(abschlussZaehlen(f, level), Date.now()));
  abgleichBald(id);
}

/** Was ein bestimmtes Profil ausgeben kann - fuer "+N" bei Spieler 2. */
export function punkteVon(id: string): number {
  if (id === aktiv().id) return punkte();
  return kontostand(fanshopVon(id) ?? leer(), erfolgeVon(id), LEVEL_LISTE.map((l) => l.name),
    zusammenVon(id) ?? keine(), KOOP_LEVEL.map((l) => l.name), betreiberPunkte(id));
}

/** Was der Wolf des aktiven Profils traegt. */
export const meinLook = (): Look => look(fanshopStand(), KATALOG);

/** Dasselbe als Kennungen der Artikel - so geht es online ueber die Leitung (ADR 0086). */
export const meineLookKennungen = (): string[] => lookKennungen(fanshopStand(), KATALOG);

/**
 * Was der Wolf eines bestimmten Profils traegt - fuer Spieler 2 mit eigenem
 * Profil am selben Geraet (ADR 0086). Hat eine neuere Fassung seinen Stand
 * geschrieben, laeuft er im ausgelieferten Look.
 */
export const lookVon = (id: string): Look => look(fanshopVon(id) ?? leer(), KATALOG);

/** Dasselbe als Kennungen - so geht der Look eines Laufs mit in die Bestenliste (ADR 0100). */
export const lookKennungenVon = (id: string): string[] => lookKennungen(fanshopVon(id) ?? leer(), KATALOG);
