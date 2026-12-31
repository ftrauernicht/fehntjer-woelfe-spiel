/**
 * WIE DIE LEVELAUSWAHL IHRE KACHELN STELLT - ohne Phaser (ADR 0006, ADR 0059).
 *
 * Die Szene (spiel/szene-auswahl.ts) zeichnet nur. Wie gross eine Kachel ist,
 * wie viele in eine Reihe passen, wann geblaettert wird und wohin eine
 * Pfeiltaste springt, steht hier und laesst sich ohne Browser pruefen
 * (werkzeug/auswahl-pruefen.mjs).
 *
 * Die Regel: Eine Seite zeigt hoechstens 4 × 3 Kacheln. Was auf eine Seite
 * passt, steht auf einer, so gross es die Flaeche erlaubt. Erst darueber wird
 * geblaettert, und dann gleichmaessig: 14 Kacheln sind zwei Seiten zu 7, nicht
 * 12 und 2. Kleiner als `minBreite` × `minHoehe` wird keine Kachel - auf
 * einem iPad (Spielbild × 0,8) sind das noch gut 190 × 90 Punkte, mehr als
 * das Doppelte dessen, was ein Finger braucht.
 */
import type { Richtung } from "./menue.ts";

export interface Flaeche { readonly x: number; readonly y: number; readonly breite: number; readonly hoehe: number }

export interface KachelRegel {
  readonly minBreite: number; readonly minHoehe: number;
  readonly maxBreite: number; readonly maxHoehe: number;
  readonly abstandX: number; readonly abstandY: number;
  readonly maxSpalten: number; readonly maxZeilen: number;
}

export const KACHEL_REGEL: KachelRegel = {
  minBreite: 240, minHoehe: 110, maxBreite: 300, maxHoehe: 200,
  abstandX: 16, abstandY: 14, maxSpalten: 4, maxZeilen: 3,
};

/**
 * Wo in der Levelauswahl Kacheln stehen duerfen (Spielpixel, 1280 × 720): unter
 * den Reitern (bis 156), zwischen den Blaetterpfeilen links und rechts, ueber
 * den Ohren der Woelfe links unten (ab 545), der Seitenanzeige und dem Band.
 */
export const KACHEL_FLAECHE: Flaeche = { x: 100, y: 172, breite: 1080, hoehe: 366 };

/** Mittelpunkt einer Kachel, auf ihrer Seite. */
export interface Platz { readonly seite: number; readonly zeile: number; readonly spalte: number; readonly x: number; readonly y: number }

export interface Raster {
  readonly spalten: number; readonly zeilen: number;
  /** Kacheln auf der vollsten Seite; die hinteren koennen eine weniger haben. */
  readonly jeSeite: number; readonly seiten: number;
  readonly breite: number; readonly hoehe: number;
  readonly plaetze: readonly Platz[];
}

/**
 * Das Raster fuer `anzahl` Kacheln auf `flaeche`. Jede Kachel liegt ganz in
 * der Flaeche. Eine angefangene letzte Reihe steht mittig, wie die Reihen
 * darueber.
 */
export function rasterRechnen(anzahl: number, flaeche: Flaeche, regel: KachelRegel = KACHEL_REGEL): Raster {
  const n = Math.max(0, Math.floor(anzahl));
  const gross = (spalten: number, zeilen: number) => ({
    breite: Math.floor(Math.min(regel.maxBreite, (flaeche.breite - (spalten - 1) * regel.abstandX) / spalten)),
    hoehe: Math.floor(Math.min(regel.maxHoehe, (flaeche.hoehe - (zeilen - 1) * regel.abstandY) / zeilen)),
  });
  const passt = (k: { breite: number; hoehe: number }) => k.breite >= regel.minBreite && k.hoehe >= regel.minHoehe;

  // Wie viele Kacheln eine Seite hoechstens traegt - so viele, wie in Mindestgroesse hineingehen.
  let fassung = 1;
  for (let s = 1; s <= regel.maxSpalten; s++)
    for (let z = 1; z <= regel.maxZeilen; z++) if (passt(gross(s, z))) fassung = Math.max(fassung, s * z);
  const seiten = Math.max(1, Math.ceil(n / fassung));
  const jeSeite = Math.max(1, Math.ceil(n / seiten));

  // Die groesste Kachel, die jeSeite fasst; bei gleicher Groesse die mit den wenigsten Luecken.
  let best = { spalten: 1, zeilen: 1, ...gross(1, 1) }, bestWert = -1, bestLuecken = Infinity;
  for (let s = 1; s <= regel.maxSpalten; s++) {
    const z = Math.ceil(jeSeite / s);
    if (z > regel.maxZeilen) continue;
    const k = gross(s, z);
    if (!passt(k) && s * z > 1) continue;
    const wert = k.breite * k.hoehe, luecken = s * z - jeSeite;
    if (wert > bestWert || (wert === bestWert && luecken < bestLuecken)) {
      best = { spalten: s, zeilen: z, ...k }; bestWert = wert; bestLuecken = luecken;
    }
  }
  const { spalten, zeilen, breite, hoehe } = best;

  const block = zeilen * hoehe + (zeilen - 1) * regel.abstandY;
  const oben = flaeche.y + (flaeche.hoehe - block) / 2;
  // Die vorderen Seiten tragen je eine mehr, bis es aufgeht: 25 sind 9 + 8 + 8, nicht 9 + 9 + 7.
  const aufSeite = (s: number) => Math.floor(n / seiten) + (s < n % seiten ? 1 : 0);
  const plaetze: Platz[] = [];
  for (let seite = 0; seite < seiten; seite++) {
    const aufDieserSeite = aufSeite(seite);
    for (let j = 0; j < aufDieserSeite; j++) {
      const zeile = Math.floor(j / spalten), spalte = j % spalten;
      const inReihe = Math.min(spalten, aufDieserSeite - zeile * spalten);
      const reihe = inReihe * breite + (inReihe - 1) * regel.abstandX;
      plaetze.push({
        seite, zeile, spalte,
        x: flaeche.x + (flaeche.breite - reihe) / 2 + spalte * (breite + regel.abstandX) + breite / 2,
        y: oben + zeile * (hoehe + regel.abstandY) + hoehe / 2,
      });
    }
  }
  return { spalten, zeilen, jeSeite, seiten, breite, hoehe, plaetze };
}

/**
 * Wohin eine Pfeiltaste von Kachel `von` springt.
 *
 * Links und rechts gehen in Spielreihenfolge zur vorigen und naechsten
 * Kachel - auch ueber den Seitenrand: Rechts auf der letzten Kachel einer
 * Seite blaettert um. So erreicht man mit einer Taste jedes Level.
 * Hoch und runter bleiben auf der Seite und nehmen in der Reihe darueber oder
 * darunter die Kachel, die am naechsten steht.
 *
 * `null`: Es gibt dort nichts. Fuer "hoch" aus der obersten Reihe heisst das
 * in der Szene: hinauf zu den Reitern.
 */
export function rasterSchritt(raster: Raster, von: number, richtung: Richtung): number | null {
  const p = raster.plaetze, jetzt = p[von];
  if (!jetzt) return null;
  if (richtung === "links") return von > 0 ? von - 1 : null;
  if (richtung === "rechts") return von < p.length - 1 ? von + 1 : null;
  const zeile = jetzt.zeile + (richtung === "hoch" ? -1 : 1);
  // Steht eine angefangene Reihe mittig, liegen oft zwei gleich nah: Dann gilt die mit derselben Spalte.
  let best: number | null = null, bestAbstand = Infinity;
  for (const [i, q] of p.entries()) {
    if (q.seite !== jetzt.seite || q.zeile !== zeile) continue;
    const abstand = Math.abs(q.x - jetzt.x) - (q.spalte === jetzt.spalte ? 0.5 : 0);
    if (abstand < bestAbstand) { best = i; bestAbstand = abstand; }
  }
  return best;
}

// --- ABSCHNITTE ------------------------------------------------------------------

export type AbschnittName = "saison" | "zuzweit" | "favoriten" | "proben";

export interface Abschnitt<T> { readonly name: AbschnittName; readonly titel: string; readonly eintraege: readonly T[] }

/**
 * Die Reiter der Auswahl: die Saison (fuer Kinder "Level"), was nur zu zweit geht
 * ("Zusammen", ADR 0053), die Favoriten aus dem Markt (ADR 0099) und -
 * nur mit `?buehnen` - die Testbuehnen. Ein leerer Abschnitt bekommt keinen Reiter.
 */
export function abschnitte<T>(saison: readonly T[], zuZweit: readonly T[], proben: readonly T[], favoriten: readonly T[] = []): Abschnitt<T>[] {
  const alle: Abschnitt<T>[] = [
    { name: "saison", titel: "Level", eintraege: saison },
    { name: "zuzweit", titel: "Zusammen", eintraege: zuZweit },
    { name: "favoriten", titel: "Favoriten", eintraege: favoriten },
    { name: "proben", titel: "Probebühnen", eintraege: proben },
  ];
  return alle.filter((a) => a.eintraege.length > 0);
}
