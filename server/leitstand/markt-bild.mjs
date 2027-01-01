/**
 * EIN LEVEL AUS DEM MARKT ALS SKIZZE FUER DEN LEITSTAND (ADR 0101).
 *
 * Der Betreiber soll ein gemeldetes Level beurteilen koennen, ohne es zu spielen: Wo ist Boden,
 * wo Wasser, wo liegen Baelle, wo stehen Gegner, wo ist das Ziel. Eine schlichte Seitenansicht in
 * Kacheln genuegt (Entscheidung des Betreibers: keine Bilder des Spiels). Gerechnet wird hier auf
 * dem Dienst; die Seite zeichnet nur Rechtecke und Punkte als SVG.
 *
 * Der Bauplan wurde beim Einreichen streng gelesen (logik/bauplan.ts). Trotzdem liest diese Datei
 * vorsichtig: nur endliche Zahlen, jede Liste gekappt. Was sie nicht kennt, zaehlt sie nur.
 */
import { DINGE, EIGENSCHAFTEN, levelName, MERKMALE } from "../../src/logik/levelnamen.ts";

const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const liste = (v, n = 400) => (Array.isArray(v) ? v.slice(0, n) : []);
const runden = (v) => Math.round(v * 100) / 100;

/** Der Name eines Levels aus seinen zwei Nummern ("Nasse Wieke"); unbekannte Nummern: null. */
export function marktTitel(eigenschaft, ding) {
  const e = Number(eigenschaft), d = Number(ding);
  if (!Number.isInteger(e) || !Number.isInteger(d) || !EIGENSCHAFTEN[e] || !DINGE[d]) return null;
  return levelName(e, d);
}

/** "1,3" -> ["Für Anfänger", ...] */
export const merkmalNamen = (text) => String(text ?? "").split(",").filter(Boolean).map(Number).filter((n) => Number.isInteger(n) && MERKMALE[n])
  .map((n) => MERKMALE[n]);

/** Diese Tabellen zeichnet die Skizze; alle anderen nennt sie nur mit ihrer Zahl. */
const GEZEICHNET = new Set(["LEVEL_BREITE", "BODEN_ZEILE", "GELAENDE", "KANAL", "NIEDRIG", "BOEDEN", "EINWEG", "EIS", "WAENDE", "MAUERN",
  "BAELLE", "FUECHSE", "KEILER", "POKALE", "STADION", "DINGE", "GRENZEN", "SCHMUCK", "LEVELTYP", "OBEN", "RETTUNG", "KLAPPEN", "KAEHNE"]);

/**
 * Aus dem Bauplan (Objekt oder JSON-Text) die Skizze:
 *   { breite, oben, unten, boden, flaechen: [{art, x, y, b, h}], punkte: [{art, x, y}], weitere: {TABELLE: n}, zahlen }
 * Koordinaten in Kacheln, y waechst nach unten (wie die Zeilen im Spiel). null, wenn nichts zu lesen ist.
 */
export function marktSkizze(bauplan) {
  let b = bauplan;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { return null; } }
  const L = b?.level;
  if (!L || typeof L !== "object") return null;
  const breite = zahl(L.LEVEL_BREITE) ?? zahl(b.kopf?.groesse);
  const boden = zahl(L.BODEN_ZEILE) ?? 13;
  if (!breite || breite <= 0 || breite > 1000) return null;
  const UNTEN = 16;
  const flaechen = [], punkte = [];
  const flaeche = (art, x0, x1, y0, y1) => {
    const [a, e, o, u] = [zahl(x0), zahl(x1), zahl(y0), zahl(y1)];
    if (a === null || e === null || o === null || u === null || e <= a) return;
    flaechen.push({ art, x: runden(a), y: runden(Math.min(o, u)), b: runden(e - a), h: runden(Math.max(Math.abs(u - o), 0.25)) });
  };

  // Der Boden durchgehend, ausser ueber Wasser (KANAL).
  const wasser = liste(L.KANAL).map((k) => [zahl(k?.[0]), zahl(k?.[1])]).filter(([a, e]) => a !== null && e !== null && e > a).sort((p, q) => p[0] - q[0]);
  let x = 0;
  for (const [a, e] of wasser) { if (a > x) flaeche("boden", x, Math.min(a, breite), boden, UNTEN); x = Math.max(x, e); }
  if (x < breite) flaeche("boden", x, breite, boden, UNTEN);
  for (const [a, e] of wasser) flaeche("wasser", a, e, boden + 0.6, UNTEN);
  // Was man betreten kann; gemerkt als Oberkanten fuer Baelle und Gegner.
  const oberkanten = [];
  const betretbar = (art, a, e, y, dicke) => { flaeche(art, a, e, y, y + dicke); if (zahl(a) !== null && zahl(e) !== null && zahl(y) !== null) oberkanten.push([a, e, y]); };
  for (const g of liste(L.GELAENDE)) betretbar("gelaende", g?.[0], g?.[1], g?.[2], UNTEN - (zahl(g?.[2]) ?? UNTEN));
  for (const s of liste(L.NIEDRIG)) betretbar("steg", s?.[0], s?.[1], (zahl(s?.[2]) ?? 0) - 0.4, 0.4);
  for (const s of liste(L.BOEDEN)) betretbar("steg", s?.[0], s?.[1], s?.[2], 0.4);
  for (const s of liste(L.EINWEG)) betretbar("steg", s?.[0], s?.[1], s?.[2], 0.3);
  for (const s of liste(L.EIS)) betretbar("eis", s?.[0], s?.[1], s?.[2], 0.4);
  for (const w of liste(L.WAENDE)) flaeche("wand", w?.[0], w?.[1], w?.[2], w?.[3]);
  for (const m of liste(L.MAUERN)) flaeche("wand", m?.[0], m?.[1], m?.[2], m?.[3] ?? boden);

  /** Die Oberkanten an einer Stelle, von oben nach unten; der Boden zaehlt, wenn dort kein Wasser ist. */
  const ebenen = (px) => {
    const e = oberkanten.filter(([a, b2]) => px >= a && px <= b2).map(([, , y]) => y);
    if (!wasser.some(([a, b2]) => px >= a && px < b2)) e.push(boden);
    return [...new Set(e)].sort((p, q) => p - q);
  };
  const auf = (px, wahl) => {
    const e = ebenen(px);
    if (!e.length) return boden;
    return wahl === "unten" ? e[e.length - 1] : wahl === "mitte" && e.length > 2 ? e[1] : e[0];
  };
  const punkt = (art, px, py) => { if (zahl(px) !== null && zahl(py) !== null) punkte.push({ art, x: runden(px), y: runden(py) }); };
  for (const ball of liste(L.BAELLE)) { const px = zahl(ball?.[0]); if (px !== null) punkt("ball", px, auf(px, ball?.[1]) - 0.6); }
  for (const [tabelle, art] of [["FUECHSE", "fuchs"], ["KEILER", "keiler"]])
    for (const g of liste(L[tabelle], 120)) punkt(art, g?.[0], (zahl(g?.[1]) ?? boden) - 0.6);
  for (const p of liste(L.POKALE, 120)) punkt("pokal", p?.[0], (zahl(p?.[1]) ?? boden) - 0.6);
  for (const d of liste(L.DINGE)) { const px = zahl(d?.[0]); if (px !== null) punkt("ding", px, auf(px, d?.[2]) - 0.5); }
  const ziel = zahl(L.STADION?.x);
  if (ziel !== null) punkt("ziel", ziel, auf(ziel) - 1);
  punkt("start", 1, auf(1) - 1);

  const weitere = {};
  for (const [k, v] of Object.entries(L)) if (!GEZEICHNET.has(k) && Array.isArray(v) && v.length) weitere[k] = v.length;
  const ys = [...flaechen.map((f) => f.y), ...punkte.map((p) => p.y)];
  return {
    breite, boden, oben: Math.floor(Math.min(boden - 4, ...ys) - 1), unten: UNTEN, flaechen, punkte, weitere,
    zahlen: { baelle: liste(L.BAELLE).length, gegner: liste(L.FUECHSE).length + liste(L.KEILER).length, pokale: liste(L.POKALE).length,
              wasser: wasser.length, ziel: ziel !== null },
  };
}
