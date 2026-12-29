/**
 * DER KATALOG DES FANSHOPS - nur Daten (ADR 0048, Baukasten ADR 0081).
 *
 * Ein neuer Artikel ist ein Eintrag hier, bei einem neuen Muster oder Aufsatz
 * dazu eine Zeichnung in kunst/muster/ bzw. kunst/artikel/. Code braucht er
 * nicht. Wie das geht, steht in docs/fanshop-artikel-anlegen.md;
 * werkzeug/fanshop-pruefen.mjs prueft Eintraege, Zeichnungen und jede
 * Kombination.
 *
 * Jeder Platz ist von jedem anderen unabhaengig: Was hier steht, laesst sich
 * mit allem auf den anderen Plaetzen kombinieren. Wo zwei Dinge sich doch
 * beissen, steht es am Artikel (`nichtMit`), nicht im Code.
 *
 * Preise: Der erste Artikel ist nach ein, zwei Leveln erreichbar (Plan
 * Stufe 5) - ein Level mit Silber bringt 22 Punkte, zwei mit Bronze 24.
 * Kleine Stuecke (Schuhe, Augen, Kappe) 15 bis 25, Fellfarbe 30, Trikot 40,
 * Muster 50, das auffaellige Blau 60.
 *
 * Farben: keine echten Vereine, keine Marken (CLAUDE.md). Fellfarben duerfen
 * frei sein (ADR 0044). Ein Verlauf nennt drei Toene - Schatten, Grundton,
 * Licht -, die an die Stelle der drei Toene der Vorlage treten. Ein Muster
 * nimmt seinen Ton aus der Fellfarbe (`ton`), so passt es auf jedes Fell.
 *
 * STAND: Auswahl und Preise freigegeben am 24.12.2026 (ADR 0048). Die
 * Augenfarben kamen am 28.12.2026 dazu (ADR 0071). Blaue Schuhe, lila Augen
 * und helle Flecken sind am 29.12.2026 als Beleg des Baukastens dazugekommen
 * (ADR 0081); ihre Preise folgen den Stufen oben.
 */
import type { Artikel, Bereich } from "./fanshop.ts";

/**
 * DER AUFBAU DES LADENS: grosse Reiter, darunter je Platz ein Unterreiter.
 * `bild` ist die Kennung eines Artikels, dessen Kartenbild dort steht. Ein
 * neuer Platz (etwa "brille") ist hier eine Zeile im passenden Bereich.
 */
export const BEREICHE: readonly Bereich[] = [
  { id: "trikot", name: "Trikot", bild: "trikot-heim", plaetze: [{ platz: "trikot", name: "Trikot", bild: "trikot-heim" }] },
  { id: "schuhe", name: "Schuhe", bild: "schuhe-rot", plaetze: [{ platz: "schuhe", name: "Schuhe", bild: "schuhe-rot" }] },
  { id: "kopf", name: "Kopf", bild: "kappe", plaetze: [
    { platz: "kopf", name: "Mützen", bild: "kappe" },
    { platz: "augen", name: "Augen", bild: "augen-gruen" },
  ] },
  { id: "fell", name: "Fell", bild: "fell-grau", plaetze: [
    { platz: "fellfarbe", name: "Farbe", bild: "fell-blau" },
    { platz: "fellmuster", name: "Muster", bild: "muster-streifen" },
  ] },
];

export const KATALOG: readonly Artikel[] = [
  // --- Trikot
  { id: "trikot-heim", platz: "trikot", name: "Heim", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "trikot-blau", platz: "trikot", name: "Auswärts", preis: 40,
    aussehen: { art: "trikot", verlauf: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" } } },

  // --- Schuhe
  { id: "schuhe-rot", platz: "schuhe", name: "Rot", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "schuhe-gelb", platz: "schuhe", name: "Gelb", preis: 20,
    aussehen: { art: "schuhe", verlauf: { dunkel: "#C98A00", mittel: "#F2B705", hell: "#FFD95C" } } },
  { id: "schuhe-schwarz", platz: "schuhe", name: "Schwarz", preis: 20,
    aussehen: { art: "schuhe", verlauf: { dunkel: "#1E1F24", mittel: "#2E3038", hell: "#555863" } } },
  // Dieselben Toene wie das Auswaertstrikot: Beides zusammen ist ein Satz.
  { id: "schuhe-blau", platz: "schuhe", name: "Blau", preis: 20,
    aussehen: { art: "schuhe", verlauf: { dunkel: "#0F2F6E", mittel: "#1B4FA6", hell: "#5F8FDA" } } },

  // --- Kopf: was auf dem Kopf sitzt
  { id: "kopf-frei", platz: "kopf", name: "Ohne", preis: 0, grund: true, leer: true, aussehen: { art: "vorlage" } },
  { id: "muetze", platz: "kopf", name: "Mütze", preis: 15, aussehen: { art: "aufsatz", bild: "muetze" } },
  { id: "kappe", platz: "kopf", name: "Kappe", preis: 25, aussehen: { art: "aufsatz", bild: "kappe" } },

  // --- Kopf: Augen (ADR 0071). Blau ist die Grundausstattung.
  { id: "augen-blau", platz: "augen", name: "Blau", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "augen-braun", platz: "augen", name: "Braun", preis: 20, aussehen: { art: "augen", farbe: "#8B5A2B" } },
  { id: "augen-gruen", platz: "augen", name: "Grün", preis: 20, aussehen: { art: "augen", farbe: "#3FA34D" } },
  // Die id bleibt "augen-bernstein": sie steht in Speicherstaenden und auf dem Server.
  { id: "augen-bernstein", platz: "augen", name: "Gold", preis: 25, aussehen: { art: "augen", farbe: "#E0A020" } },
  { id: "augen-lila", platz: "augen", name: "Lila", preis: 25, aussehen: { art: "augen", farbe: "#8E5BD0" } },

  // --- Fell: Farbe
  { id: "fell-grau", platz: "fellfarbe", name: "Wolfsgrau", preis: 0, grund: true, aussehen: { art: "vorlage" } },
  { id: "fell-braun", platz: "fellfarbe", name: "Braun", preis: 30,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#6B4630", mittel: "#8A5D3E", hell: "#A9794F" } } },
  { id: "fell-schwarz", platz: "fellfarbe", name: "Schwarz", preis: 30,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#2B2D33", mittel: "#3A3D45", hell: "#4E525C" } } },
  { id: "fell-blau", platz: "fellfarbe", name: "Blau", preis: 60,
    aussehen: { art: "fellfarbe", verlauf: { dunkel: "#3D6BA6", mittel: "#4F84C2", hell: "#6C9FDB" } } },

  // --- Fell: Muster. Eine Maske je Zeichnung; der Ton ist eine Stufe der Fellfarbe.
  { id: "muster-ohne", platz: "fellmuster", name: "Ohne Muster", preis: 0, grund: true, leer: true, aussehen: { art: "vorlage" } },
  // Auf Wolfsgrau so dunkel wie die festen Flecken bis 12/2026 (#43464E).
  { id: "muster-flecken", platz: "fellmuster", name: "Flecken", preis: 50, aussehen: { art: "fellmuster", muster: "flecken", ton: -0.56 } },
  // Auf Braun so dunkel wie die festen Streifen bis 12/2026 (#4A3324).
  { id: "muster-streifen", platz: "fellmuster", name: "Streifen", preis: 50, aussehen: { art: "fellmuster", muster: "streifen", ton: -0.46 } },
  // Dieselbe Maske wie die Flecken, nur heller statt dunkler: kein neues Bild.
  { id: "muster-hell", platz: "fellmuster", name: "Helle Flecken", preis: 50, aussehen: { art: "fellmuster", muster: "flecken", ton: 0.55 } },
];
