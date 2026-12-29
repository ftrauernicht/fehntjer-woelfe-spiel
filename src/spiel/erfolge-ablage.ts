/**
 * WO DER SPIELFORTSCHRITT LIEGT: im Browser des Spielers, sonst nirgends
 * (ADR 0034), und dort im Namensraum des Profils, das gerade spielt
 * (ADR 0047, spiel/profil-ablage.ts). Kein Konto; ins Netz nur, wenn
 * "Weiterspielen" eingeschaltet ist (ADR 0052, spiel/abgleich-ablage.ts). Im privaten
 * Fenster oder bei vollem Speicher gilt er bis zum Neuladen - das Spiel
 * laeuft trotzdem.
 *
 * Geloescht wird hier nichts: "Neues Spiel" gibt es nicht mehr (ADR 0047).
 * Wer von vorn will, legt ein neues Profil an. So waechst der Fortschritt nur
 * und laesst sich spaeter zwischen Geraeten zusammenfuehren.
 *
 * Zwei Teile in derselben Form (logik/erfolge.ts): "erfolge" fuer allein,
 * "zusammen" fuer zu zweit (ADR 0078). Beide wachsen nur und gehen beim
 * Abgleich gleich zusammen (logik/abgleich.ts, TEIL_ART).
 *
 * Zu zweit am selben Geraet kann Spieler 2 ein eigenes Profil haben
 * (ADR 0083). Dessen Teil "zusammen" wird ohne Zwischenspeicher gelesen und
 * geschrieben (`zusammenVon`, `zusammenMerkenFuer`): Er spielt nur mit und
 * ist nie das aktive Profil.
 */
import { eintragen, keine, lesen, vereint, type Erfolg, type Erfolge } from "../logik/erfolge.js";
import { aktiv, beiWechsel, profilTeilLesen, profilTeilSchreiben, teilLesen, teilSchreiben } from "./profil-ablage.js";
import { abgleichBald } from "./abgleich-ablage.js";

/** Ein Teil in der Form von logik/erfolge.ts: lesen, merken, und nie ueberschreiben, was eine neuere Fassung schrieb. */
function ablage(teil: string): { stand: () => Erfolge; merken: (level: string, erfolg: Erfolg) => void } {
  let stand: Erfolge | null = null;
  /** Hat eine neuere Fassung des Spiels hier geschrieben, wird nichts ueberschrieben. */
  let nurLesen = false;
  beiWechsel(() => { stand = null; nurLesen = false; });
  const lesenOderLeer = (): Erfolge => {
    if (!stand) {
      const gelesen = lesen(teilLesen(teil));
      nurLesen = gelesen === null;
      stand = gelesen ?? keine();
    }
    return stand;
  };
  return {
    stand: lesenOderLeer,
    merken: (level, erfolg) => {
      stand = eintragen(lesenOderLeer(), level, erfolg, Date.now());
      if (!nurLesen) teilSchreiben(teil, JSON.stringify(stand));
      abgleichBald();   // nur, wenn eingeschaltet und kein ?level= (ADR 0052)
    },
  };
}

const allein = ablage("erfolge");
const zuZweit = ablage("zusammen");

/** Was das aktive Profil allein geschafft hat. */
export const erfolge = (): Erfolge => allein.stand();
export const erfolgMerken = (level: string, erfolg: Erfolg): void => allein.merken(level, erfolg);

/**
 * Was das aktive Profil zusammen mit jemandem geschafft hat - lokal zu zweit
 * oder online (ADR 0078). Bringt Punkte, aber keine Medaille allein.
 */
export const zusammen = (): Erfolge => zuZweit.stand();
export const zusammenMerken = (level: string, erfolg: Erfolg): void => zuZweit.merken(level, erfolg);

/**
 * Was das aktive Profil geschafft hat, allein oder zusammen (ADR 0083): Danach
 * richtet sich, welche Level offen sind und wo "Weiter" beginnt. Fuer Medaillen
 * und Meilensteine allein bleibt es bei `erfolge()`.
 */
export const geschafft = (): Erfolge => vereint(erfolge(), zusammen());

/**
 * Der Teil "zusammen" eines BESTIMMTEN gespeicherten Profils. null: eine
 * neuere Fassung hat ihn geschrieben - dann wird er auch nicht ueberschrieben.
 */
export function zusammenVon(id: string): Erfolge | null {
  return id === aktiv().id ? zusammen() : lesen(profilTeilLesen(id, "zusammen"));
}
export function erfolgeVon(id: string): Erfolge {
  return id === aktiv().id ? erfolge() : lesen(profilTeilLesen(id, "erfolge")) ?? keine();
}

/** Spieler 2 mit eigenem Profil am Ziel (ADR 0083): dasselbe wie `zusammenMerken`, nur in seinem Namensraum. */
export function zusammenMerkenFuer(id: string, level: string, erfolg: Erfolg): void {
  if (id === aktiv().id) { zusammenMerken(level, erfolg); return; }
  const stand = zusammenVon(id);
  if (!stand) return;
  profilTeilSchreiben(id, "zusammen", JSON.stringify(eintragen(stand, level, erfolg, Date.now())));
  abgleichBald(id);
}
