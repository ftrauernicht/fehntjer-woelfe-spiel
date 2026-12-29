/**
 * DER KATALOG DES FANSHOPS - nur Daten (ADR 0048).
 *
 * Ein neuer Artikel ist ein Eintrag hier, bei Muster und Kopf-Artikeln dazu
 * eine Zeichnung in kunst/muster/ bzw. kunst/artikel/. Code braucht er nicht.
 * werkzeug/fanshop-pruefen.mjs prueft Eintraege und Zeichnungen.
 *
 * Preise: Der erste Artikel ist nach ein, zwei Leveln erreichbar (Plan
 * Stufe 5) - ein Level mit Silber bringt 22 Punkte, zwei mit Bronze 24.
 *
 * Farben: keine echten Vereine, keine Marken (CLAUDE.md). Fellfarben duerfen
 * frei sein (ADR 0044). Ein Verlauf nennt drei Toene - Schatten, Grundton,
 * Licht -, die an die Stelle der drei Toene der Vorlage treten.
 *
 * STAND: Auswahl und Preise freigegeben am 24.12.2026 (ADR 0048). Die
 * Augenfarben kamen am 28.12.2026 dazu (ADR 0071); ihre Preise liegen wie
 * Schuhe und Kappe bei 20 bis 25.
 */
import type { Artikel } from "./fanshop.ts";

export const KATALOG: readonly Artikel[] = [
  // --- Trikot
  { id: "trikot-heim", kategorie: "trikot", platz: "trikot", name: "Heim", preis: 0, grund: true,
    aussehen: { art: "vorlage" } },
  { id: "trikot-blau", kategorie: "trikot", platz: "trikot", name: "Auswärts", preis: 40,
    aussehen: { art: "trikot", verlauf: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" } } },

  // --- Schuhe
  { id: "schuhe-rot", kategorie: "schuhe", platz: "schuhe", name: "Rot", preis: 0, grund: true,
    aussehen: { art: "vorlage" } },
  { id: "schuhe-gelb", kategorie: "schuhe", platz: "schuhe", name: "Gelb", preis: 20,
    aussehen: { art: "schuhe", verlauf: { dunkel: "#C98A00", mittel: "#F2B705", hell: "#FFD95C" } } },
  { id: "schuhe-schwarz", kategorie: "schuhe", platz: "schuhe", name: "Schwarz", preis: 20,
    aussehen: { art: "schuhe", verlauf: { dunkel: "#1E1F24", mittel: "#2E3038", hell: "#555863" } } },

  // --- Kopf
  { id: "kopf-frei", kategorie: "kopf", platz: "kopf", name: "Ohne", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "muetze", kategorie: "kopf", platz: "kopf", name: "Mütze", preis: 15, aussehen: { art: "kopf", bild: "muetze" } },
  { id: "kappe", kategorie: "kopf", platz: "kopf", name: "Kappe", preis: 25, aussehen: { art: "kopf", bild: "kappe" } },

  // --- Augen (im Reiter Kopf, zweite Reihe; ADR 0071). Blau ist die Grundausstattung.
  { id: "augen-blau", kategorie: "kopf", platz: "augen", name: "Blau", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "augen-braun", kategorie: "kopf", platz: "augen", name: "Braun", preis: 20, aussehen: { art: "augen", farbe: "#8B5A2B" } },
  { id: "augen-gruen", kategorie: "kopf", platz: "augen", name: "Grün", preis: 20, aussehen: { art: "augen", farbe: "#3FA34D" } },
  // Die id bleibt "augen-bernstein": sie steht in Speicherstaenden und auf dem Server.
  { id: "augen-bernstein", kategorie: "kopf", platz: "augen", name: "Gold", preis: 25,
    aussehen: { art: "augen", farbe: "#E0A020" } },

  // --- Fell
  { id: "fell-grau", kategorie: "fell", platz: "fellfarbe", name: "Wolfsgrau", preis: 0, grund: true,
    aussehen: { art: "vorlage" } },
  { id: "fell-braun", kategorie: "fell", platz: "fellfarbe", name: "Braun", preis: 30,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" } } },
  { id: "fell-schwarz", kategorie: "fell", platz: "fellfarbe", name: "Schwarz", preis: 30,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" } } },
  { id: "fell-blau", kategorie: "fell", platz: "fellfarbe", name: "Blau", preis: 60,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#3D6BA6", mittel: "#4F84C2", hell: "#6C9FDB" } } },
  { id: "muster-ohne", kategorie: "fell", platz: "fellmuster", name: "Ohne Muster", preis: 0, grund: true,
    aussehen: { art: "vorlage" } },
  { id: "muster-flecken", kategorie: "fell", platz: "fellmuster", name: "Flecken", preis: 50,
    aussehen: { art: "fellmuster", muster: "flecken", verlauf: { dunkel: "#33353B", mittel: "#43464E", hell: "#565A63" } } },
  { id: "muster-streifen", kategorie: "fell", platz: "fellmuster", name: "Streifen", preis: 50,
    aussehen: { art: "fellmuster", muster: "streifen", verlauf: { dunkel: "#3A281C", mittel: "#4A3324", hell: "#5B402E" } } },
];
