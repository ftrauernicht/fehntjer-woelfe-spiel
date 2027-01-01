/**
 * DIE RUECKFRAGENUMMER AUF DEM GERAET (ADR 0103, logik/rueckfrage.ts). Ohne Phaser.
 *
 * Sie entsteht erst, wenn Eltern sie im Elternbereich ansehen, und liegt als Teil
 * "rueckfrage" im Stand des Profils - so kommt sie mit dem Abgleich zum Dienst, wo der
 * Betreiber sie im Leitstand suchen kann. "Neue Nummer" ersetzt sie; die alte findet
 * dann nichts mehr. Ohne "Online" gibt es sie nicht (dann kennt sie niemand ausser dem Geraet).
 */
import { RUECKFRAGE_RAUM, rueckfrageAus, rueckfrageLesen, TEIL_RUECKFRAGE, type Rueckfrage } from "../logik/rueckfrage.js";
import { abgleichBald } from "./abgleich-ablage.js";
import { profilTeilLesen, profilTeilSchreiben } from "./profil-ablage.js";

/** Gleichverteilt 0 .. RUECKFRAGE_RAUM-1 aus dem Zufall des Browsers (Verwerfen statt Modulo-Schiefe). */
function zufall(): number {
  const grenze = Math.floor(0x1_0000_0000 / RUECKFRAGE_RAUM) * RUECKFRAGE_RAUM;
  const z = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(z);
    if (z[0]! < grenze) return z[0]! % RUECKFRAGE_RAUM;
  }
}

export function rueckfrageVon(id: string): Rueckfrage | null {
  const t = profilTeilLesen(id, TEIL_RUECKFRAGE);
  if (!t) return null;
  try { return rueckfrageLesen(JSON.parse(t)); } catch { return null; }
}

/** Eine neue Nummer fuer dieses Profil, gleich zum Dienst. null: nicht gespeichert (etwa Speicher voll). */
export function rueckfrageNeu(id: string): Rueckfrage | null {
  const r = rueckfrageAus(zufall(), Date.now());
  if (!profilTeilSchreiben(id, TEIL_RUECKFRAGE, JSON.stringify(r))) return null;
  void abgleichBald(id);
  return r;
}

/** Die Nummer dieses Profils; gibt es noch keine, eine neue. */
export const rueckfrageHolen = (id: string): Rueckfrage | null => rueckfrageVon(id) ?? rueckfrageNeu(id);
