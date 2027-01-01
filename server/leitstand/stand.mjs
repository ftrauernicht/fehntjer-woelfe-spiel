/**
 * EIN GESPEICHERTER STAND, wie ihn der Leitstand liest (ADR 0096): nachsichtig wie im
 * Spiel, mit denselben Lesern aus src/logik/. Kaputtes: null.
 */
import { lesen as erfolgeLesen } from "../../src/logik/erfolge.ts";
import { lesen as fanshopLesen } from "../../src/logik/fanshop.ts";
import { profilAus } from "../../src/logik/profile.ts";
import { rueckfrageLesen, TEIL_RUECKFRAGE } from "../../src/logik/rueckfrage.ts";

export function standLesen(text) {
  let s;
  try { s = JSON.parse(text); } catch { return null; }
  if (!s || typeof s !== "object") return null;
  const teil = (n) => (s.teile && typeof s.teile === "object" && s.teile[n] ? JSON.stringify(s.teile[n]) : null);
  return {
    profil: profilAus(s.profil),
    erfolge: erfolgeLesen(teil("erfolge")),
    zusammen: erfolgeLesen(teil("zusammen")),
    // Was nach einem Eingriff des Betreibers gespielt wurde (Stufe 2, logik/betreiber.ts).
    nachgespielt: erfolgeLesen(teil("nachgespielt")),
    fanshop: fanshopLesen(teil("fanshop")),
    // Die Rueckfragenummer aus dem Elternbereich (Stufe 3, logik/rueckfrage.ts).
    rueckfrage: rueckfrageLesen(s.teile && typeof s.teile === "object" ? s.teile[TEIL_RUECKFRAGE] : null),
    teile: s.teile && typeof s.teile === "object" ? Object.keys(s.teile).sort() : [],
  };
}
