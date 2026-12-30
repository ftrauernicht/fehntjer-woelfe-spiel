#!/usr/bin/env node
/**
 * WAS DER LERNER UEBER EIN LEVEL HERAUSGEFUNDEN HAT - je Stelle, lesbar.
 *
 * Aufruf: node werkzeug/lern-bericht.mjs <level> [persona] [--beispiel]
 *         z.B. lern-bericht.mjs probe              -> probe/probe-erkenntnisse.md
 *              lern-bericht.mjs probe sammler      -> probe/probe-erkenntnisse-sammler.md
 *              lern-bericht.mjs probe --beispiel   -> probe/beispiel/probe-erkenntnisse.md
 *
 * Liest probe/<level>-archiv-<persona>.json (Schema: probe/archiv-schema.md),
 * den Lueckenbericht probe/<level>-abschnitte.json und, wenn vorhanden, den
 * menschlichen Spielraum probe/<level>-spielraum.json (werkzeug/spielraum.mjs).
 *
 * WOFUER DAS DA IST
 *
 * Das Archiv ist fuer den Lerner gemacht: Zellen, Folgen, Zaehler. Wer das
 * Level BAUT, fragt anders - "wo haengt es, warum, wie oft, auf wie viele
 * Arten kommt man durch, und hat die letzte Aenderung das verschoben?"
 * Dieser Bericht uebersetzt das eine in das andere, Stelle fuer Stelle.
 *
 * WAS EINE STELLE IST
 *
 * Nicht eine Zelle - die ist eine Kachel breit, und eine Huerde ist
 * breiter. Stellen werden aus dem Level selbst gebildet, nicht aus dem
 * Archiv: jeder Kanal (mit anderthalb Kacheln Ufer davor, denn wer an der
 * Kante stehen bleibt, scheitert am Kanal), jeder niedrige Steg, jede
 * Gelaendekante ab anderthalb Kacheln Hoehe. Was dann noch an Toden und
 * Treffern uebrig ist und sich haeuft, wird eine eigene Stelle - meist ein
 * Fuchs. So bleibt eine Stelle von Bericht zu Bericht dieselbe, und die
 * Veraenderung ist vergleichbar.
 *
 * DIE VIER ZAHLEN JE STELLE
 *
 *   Grund        der haeufigste Tod oder Halt, wie ihn die Szene meldet
 *   Loesungen    wie viele VERSCHIEDENE Wege durchkamen (MAP-Elites-
 *                Gedanke): Eine Stelle mit einem Weg ist eine andere
 *                Aussage als eine mit fuenf
 *   Suchaufwand  wie oft der Lerner hier ansetzen musste (Summe "gewaehlt")
 *                und wie lange es bis zur ersten Zelle dahinter dauerte -
 *                Schwierigkeit als Suchaufwand, nach der A*-Arbeit
 *   Fehlschlaege je Ansatz  danach geht die Rangliste "schwerste Stellen":
 *                Suchaufwand allein misst auch, wie VIELE Zellen es dort gibt
 *   Spielraum    wie eng es fuer einen MENSCHEN ist (Paket A6,
 *                werkzeug/spielraum.mjs): Fenster in ms und Erfolgsquote
 *                bei Ungenauigkeit je Persona, an der besten gemessenen
 *                Loesung. Daneben der Wert des Lueckenberichts - er misst
 *                nur Wasserluecken und mit seiner eigenen festen Folge
 *
 * WIE "LOESUNGEN" GEZAEHLT WERDEN
 *
 * In einer wiederholbaren Welt gilt: Beginnt die Folge einer Zelle B mit
 * der vollstaendigen Folge einer Zelle A, dann ist der Weg nach B durch A
 * gegangen. Fuer jede Zelle gleich hinter der Stelle sammelt der Bericht so die
 * Zellen IN der Stelle, durch die ihr Weg fuehrte, und daraus die Tritte
 * (auf welchem Pfahl, welcher Bohle stand er). Gleiche Tritte = gleiche
 * Loesung. Das ist streng, aber unvollstaendig: Ist eine Zelle unterwegs
 * spaeter auf einem KUERZEREN Weg erreicht worden, steht im Archiv dieser,
 * und sie faellt aus der Spur. Eine Loesung kann dann weniger Tritte
 * zeigen, als sie hatte - gezaehlt wird sie trotzdem.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { folgenAufloesen, gelaendeOben, levelLaden, NAME_OK, ORT, zelleLesen } from "./lern-level.mjs";


// ------------------------------------------------------------ Wortschatz --

const GRUND = {
  wasser: "ins Wasser", loch: "durch ein Loch", gegner: "dritter Treffer",
  zeit: "Zeit abgelaufen", unbekannt: "UNBEKANNT",
  fuchs: "Fuchs", keiler: "Keiler", "ball-flach": "Ball flach", "ball-flanke": "Ball als Flanke", auto: "vors Auto gelaufen", kugel: "Boßelkugel", "kugel-stoss": "Kugel stößt",
  wand: "Wand", decke: "Decke", kante: "an der Kante stehen geblieben",
  rettung: "Eckfahne", "ball-getreten": "Ball getreten", "ball-verloren": "Ball verloren",
  pokal: "Pokal", ziel: "Ziel",
};
const ART = { tod: "Tod", treffer: "Treffer", steckt: "steckt", fortschritt: "Fortschritt" };
const TASTE = { J: "Springen", D: "Ducken", L: "Zurück", S: "Schießen" };
/** Deutsch, ohne nachlaufende Nullen: 238,4 statt 238,40. */
const zahl = (x, n = 1) => String(+Number(x).toFixed(n)).replace(".", ",");
const prozent = (a, b) => (b ? (100 * a / b).toFixed(1).replace(".", ",") : "0") + " %";
const minuten = (ms) => ms < 90_000 ? `${Math.round(ms / 1000)} s`
  : ms < 5_400_000 ? `${Math.round(ms / 60_000)} min` : `${zahl(ms / 3_600_000)} h`;

// ------------------------------------------------------------- Folgen --

const laenge = (folge) => folge.reduce((s, a) => s + a.n, 0);
/** Ist a der Anfang von b? Dann ging der Weg nach b durch die Zelle von a. */
function istAnfang(a, b) {
  if (a.length > b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].t !== b[i].t) return false;
    if (i < a.length - 1 ? a[i].n !== b[i].n : a[i].n > b[i].n) return false;
  }
  return true;
}
/**
 * Welche Tasten kommen zwischen Bild `von` und Bild `bis` vor - und zwar
 * mindestens MINDEST Bilder lang? Ohne die Schwelle meldete die Kante bei
 * 164 "Ducken in allen Loesungen": Der Weg duckte sich noch zwei Bilder
 * lang unter dem Steg davor, und die lagen schon in der Stelle.
 */
const MINDEST = 6;
function tastenIn(folge, von, bis) {
  const bilder = {};
  let t = 0;
  for (const a of folge) {
    const n = Math.min(t + a.n, bis) - Math.max(t, von);
    if (n > 0) for (const z of a.t) bilder[z] = (bilder[z] ?? 0) + n;
    t += a.n;
    if (t >= bis) break;
  }
  return new Set(Object.keys(bilder).filter((z) => bilder[z] >= MINDEST));
}

// ------------------------------------------------------------- Stellen --

function stellenBilden(geo, ereignisse) {
  const st = [];
  for (const k of geo.kanal) {
    const tritte = geo.dinge.filter((d) => d.x > k.von && d.x < k.bis
      && (d.rolle === "plattform" || d.rolle === "boden"));
    st.push({ id: `kanal-${k.von}-${k.bis}`, art: "kanal", von: k.von - 1.5, bis: k.bis,
      titel: `Kanal ${zahl(k.von)}–${zahl(k.bis)}`,
      info: `${zahl(k.bis - k.von)} Kacheln Wasser, ${tritte.length} Tritt${tritte.length === 1 ? "" : "e"}`
        + (tritte.length ? ` (${[...new Set(tritte.map((d) => d.name))].join(", ")})` : "") });
  }
  for (const n of geo.niedrig)
    st.push({ id: `steg-${n.von}-${n.bis}`, art: "steg", von: n.von - 1, bis: n.bis,
      titel: `Niedriger Steg ${zahl(n.von)}–${zahl(n.bis)}`,
      info: `unten nur geduckt (Unterkante ${zahl(n.unterkante)}), oben begehbar (${zahl(n.oben)})` });
  let vorher = null;
  for (let i = 0; i <= geo.breite * 10; i++) {
    const x = i / 10, oben = gelaendeOben(geo, x);
    if (vorher !== null && oben !== null && vorher - oben >= 1.5)
      st.push({ id: `kante-${zahl(x)}`, art: "kante", von: x - 3, bis: x + 0.5,
        titel: `Kante bei ${zahl(x)}`, info: `${zahl(vorher - oben)} Kacheln hoch` });
    vorher = oben;
  }

  // Haeufungen ausserhalb: Tode, Treffer, Halte in 4-Kachel-Faechern.
  const drin = (x) => st.some((s) => x >= s.von && x < s.bis);
  const frei = ereignisse.filter((e) => e.art !== "fortschritt" && !drin(e.x));
  // 1,5 % aller Tode und Treffer, mindestens acht. Bei 3 % verschwand der
  // Fuchs auf der Hochmoorkante (25 Treffer auf sieben Kacheln) im Rauschen.
  const schwelle = Math.max(8, 0.015 * ereignisse.filter((e) => e.art !== "fortschritt").length);
  const fach = new Map();
  for (const e of frei) { const f = Math.floor(e.x / 4); fach.set(f, (fach.get(f) ?? 0) + 1); }
  const voll = [...fach].filter(([, n]) => n >= schwelle).map(([f]) => f).sort((a, b) => a - b);
  for (let i = 0; i < voll.length;) {
    let j = i;
    while (j + 1 < voll.length && voll[j + 1] === voll[j] + 1) j++;
    const von = voll[i] * 4, bis = voll[j] * 4 + 4;
    const wer = [
      ...geo.fuechse.filter((f) => f.bis >= von - 1 && f.von <= bis + 1).map((f) => `Fuchs ${zahl(f.x)}`),
      ...geo.keiler.filter((f) => f.bis >= von - 1 && f.von <= bis + 1).map((f) => `Keiler ${zahl(f.x)}`),
    ];
    st.push({ id: `haeufung-${von}-${bis}`, art: "haeufung", von, bis,
      titel: `Häufung ${von}–${bis}` + (wer.length ? ` (${wer.join(", ")})` : ""),
      info: wer.length ? `Revier von ${wer.join(" und ")}` : "kein Gegner in der Nähe" });
    i = j + 1;
  }
  return st.sort((a, b) => a.von - b.von);
}

/** Auf welcher Flaeche steht eine Bodenzelle? Fuer die Tritte einer Loesung. */
function trittName(geo, z) {
  const passt = geo.flaechen.filter((f) => f.von < z.kachel + 1 && f.bis > z.kachel
    && Math.abs(f.oben - z.y) <= 0.3);
  if (!passt.length) return `Höhe ${zahl(z.y)}`;
  const f = passt.sort((a, b) => Math.abs(a.oben - z.y) - Math.abs(b.oben - z.y))[0];
  if (f.art === "gelaende") return f.oben < geo.bodenZeile - 0.5 ? `Kante ${zahl(f.von)}` : "Boden";
  if (f.art === "ding") return `${f.name} ${zahl(f.von)}`;
  return f.name === "Steg" ? "Steg oben" : f.name;
}

// ---------------------------------------------------------- Auswertung --

/**
 * WO EINE VERAENDERUNG LIEGT. Der Lerner schreibt seit dem 18.12. die
 * Stelle, an der der Weg zuerst von seiner alten Lage abwich (`x`), und
 * daneben die erste Zelle, die nicht mehr erreicht wird (`zelle`). Die
 * Zelle liegt oft weit dahinter - ein Ball mehr im Pokal zeigt sich am
 * Schluessel erst an der naechsten Fuellstufe. Gezaehlt wird darum am Ort.
 */
const veraendertOrt = (v) => (typeof v.x === "number" ? v.x : zelleLesen(v.zelle).kachel + 0.5);


export function auswerten(archiv, geo, abschnitte, alt, spielraum = null) {
  const zellen = Object.entries(archiv.zellen ?? {}).map(([k, z]) => ({
    k, ...zelleLesen(k), ...z, lang: laenge(z.folge ?? []),
    gef: z.gefunden ? Date.parse(z.gefunden) : NaN }));
  const ereignisse = archiv.ereignisse ?? [];
  // Verdichtete Zaehler wie Ereignisse behandeln - ohne Ort im Detail,
  // aber mit der Kachel ihrer Zelle.
  const gezaehlt = [];
  for (const [k, z] of Object.entries(archiv.ereignisZaehler ?? {}))
    for (const [ag, n] of Object.entries(z)) {
      const [art, grund] = ag.split(":");
      gezaehlt.push({ x: zelleLesen(k).kachel + 0.5, art, grund, n });
    }
  const alle = [...ereignisse.map((e) => ({ ...e, n: 1 })), ...gezaehlt];
  const stellen = stellenBilden(geo, ereignisse);
  // Ohne Bestwert im Archiv: die weiteste Zelle - ausdruecklich als Ersatz.
  const weiteste = [...zellen].sort((a, b) => b.kachel - a.kachel)[0];
  const best = archiv.bestwert ?? { x: weiteste?.kachel ?? 0, zelle: weiteste?.k,
                                    ende: "kein Bestwert im Archiv, weiteste Zelle" };
  const altStellen = alt?.stellen ?? {};

  for (const s of stellen) {
    const innen = zellen.filter((z) => z.kachel + 0.5 >= s.von && z.kachel + 0.5 < s.bis);
    const dahinter = zellen.filter((z) => z.kachel >= s.bis);
    s.erreicht = innen.length > 0 || best.x >= s.von;
    s.durch = dahinter.length > 0;
    s.zellen = innen.length;

    // Grund
    const g = {};
    for (const e of alle.filter((e) => e.x >= s.von && e.x < s.bis && e.art !== "fortschritt"))
      g[`${e.art}:${e.grund}`] = (g[`${e.art}:${e.grund}`] ?? 0) + e.n;
    s.gruende = Object.entries(g).sort((a, b) => b[1] - a[1]);
    s.fehlschlaege = s.gruende.filter(([ag]) => !ag.startsWith("treffer"))
      .reduce((n, [, c]) => n + c, 0);
    s.treffer = s.gruende.filter(([ag]) => ag.startsWith("treffer")).reduce((n, [, c]) => n + c, 0);

    // Suchaufwand
    s.gewaehlt = innen.reduce((n, z) => n + (z.gewaehlt ?? 0), 0);
    const ersteInnen = Math.min(...innen.map((z) => z.gef).filter(Number.isFinite));
    const ersteDahinter = Math.min(...dahinter.map((z) => z.gef).filter(Number.isFinite));
    s.dauer = Number.isFinite(ersteInnen) && Number.isFinite(ersteDahinter)
      ? Math.max(0, ersteDahinter - ersteInnen) : null;
    // Seit der Lerner je Zelle den Versuch ihres Fundes mitschreibt, geht es
    // auch in Versuchen statt nur in Zeit - die A*-Idee "Schwierigkeit =
    // Suchaufwand" ohne den Umweg ueber die Uhr.
    const vInnen = Math.min(...innen.map((z) => z.versuch).filter(Number.isFinite));
    const vDahinter = Math.min(...dahinter.map((z) => z.versuch).filter(Number.isFinite));
    s.versucheBis = Number.isFinite(vInnen) && Number.isFinite(vDahinter)
      ? Math.max(0, vDahinter - vInnen) : null;

    // Loesungen
    const vorn = Math.ceil(s.bis);
    const ziele = dahinter.filter((z) => z.kachel < vorn + 3);
    const loesungen = new Map();
    for (const h of ziele) {
      const spur = innen.filter((z) => z.lang <= h.lang && istAnfang(z.folge, h.folge))
        .sort((a, b) => a.lang - b.lang);
      const tritte = [];
      for (const z of spur.filter((z) => z.boden)) {
        const n = trittName(geo, z);
        if (tritte.at(-1) !== n) tritte.push(n);
      }
      const sig = tritte.length ? tritte.join(" → ") : "ohne Tritt in der Stelle";
      const ab = spur.length ? spur[0].lang : Math.max(0, h.lang - 120);
      const tasten = tastenIn(h.folge, ab, h.lang);
      const l = loesungen.get(sig);
      // `bsp`: die Zelle mit dem kuerzesten Weg dieser Loesung - an ihr misst
      // werkzeug/spielraum.mjs, wie eng die Loesung fuer einen Menschen ist.
      if (l) {
        l.ziele++; for (const t of tasten) l.tasten.add(t);
        if (h.lang < l.bspLang) { l.bsp = h.k; l.bspLang = h.lang; }
      } else loesungen.set(sig, { sig, ziele: 1, tasten, spur: spur.length, bsp: h.k, bspLang: h.lang });
    }
    s.loesungen = [...loesungen.values()].sort((a, b) => b.ziele - a.ziele);
    const alleTasten = s.loesungen.map((l) => l.tasten);
    s.erzwungen = Object.keys(TASTE).filter((t) => alleTasten.length
      && alleTasten.every((m) => m.has(t)));
    s.verzichtbar = Object.keys(TASTE).filter((t) => alleTasten.some((m) => m.has(t))
      && !s.erzwungen.includes(t));

    // Spielraum aus dem Lueckenbericht, und fuer Menschen aus A6
    s.luecken = (abschnitte?.luecken ?? []).filter((l) => l.von < s.bis && l.bis > s.von);
    s.mensch = spielraum?.stellen?.[s.id] ?? null;

    // Veraenderung
    s.veraendert = (archiv.veraendert ?? []).filter((v) => {
      const k = veraendertOrt(v); return k >= s.von && k < s.bis; });
    s.vorher = altStellen[s.id] ?? null;

    s.duenn = s.erreicht && (s.zellen < 3 || s.fehlschlaege + s.treffer + s.gewaehlt < 15);
    /*
     * SCHWER IST, WO ES SCHIEFGEHT - nicht, wo viel gesucht wurde. Bis zum
     * 19.12. ging die Rangliste nach Suchaufwand. Beim Sammler stand damit
     * Kanal 95-113 auf Platz 2, obwohl dort nur jeder 25. Ansatz scheiterte:
     * Er hat dort viele Zellen (je Ballzahl eine), also wurde oft gewaehlt.
     * Ein Ansatz kann mehrfach scheitern (erst Treffer, dann Wasser), darum
     * darf die Quote ueber 1 liegen. Unter 100 Ansaetzen zaehlt sie gedaempft.
     */
    s.quote = s.fehlschlaege / Math.max(1, s.gewaehlt);
    s.schwere = !s.erreicht ? -1 : (!s.durch ? 1e9 : 0) + s.fehlschlaege / Math.max(100, s.gewaehlt);
  }

  // --- Das Tor: Woher kam der Pokal auf dem Zielweg, und wer stand davor?
  const { bronze: TOR_BRAUCHT, torBaelle: TOR_BAELLE } = geo.grenzen;
  const tor = { braucht: TOR_BRAUCHT, baelle: TOR_BAELLE, weg: null, davor: null, feldAb: geo.stadion.x - 14 };
  if (archiv.ziel?.folge) {
    const spur = zellen.filter((z) => z.folge && istAnfang(z.folge, archiv.ziel.folge))
      .sort((a, b) => a.lang - b.lang);
    const schritte = [];
    let vorher = { gefuellt: 0, karten: 0 };
    for (const z of spur) {
      if ((z.gefuellt ?? 0) !== vorher.gefuellt || (z.karten ?? 0) !== vorher.karten)
        schritte.push({ x: z.x ?? z.kachel, bild: z.lang, von: vorher.gefuellt, auf: z.gefuellt ?? 0,
                        karten: z.karten ?? 0 });
      vorher = { gefuellt: z.gefuellt ?? 0, karten: z.karten ?? 0 };
    }
    tor.weg = { bilder: archiv.ziel.bilder, gefuellt: archiv.ziel.gefuellt, schritte,
                zellen: spur.length };
  }
  const feld = zellen.filter((z) => z.kachel >= geo.stadion.x - 14);
  if (feld.length) {
    const stufen = {};
    for (const z of feld) { const f = String(z.k).split("|")[3] ?? "?"; stufen[f] = (stufen[f] ?? 0) + 1; }
    // Getretene Baelle stehen beim Sammler im Schluessel, beim Durchkommer in
    // der Zelle - in Archiven von vor der Ballpflicht fehlen sie dort.
    const getreten = (z) => archiv.persona === "sammler" ? Number(String(z.k).split("|")[3]) : z.getreten;
    const zu = feld.filter((z) => (z.gefuellt ?? 0) < TOR_BRAUCHT
      || (getreten(z) != null && getreten(z) < TOR_BAELLE));
    tor.davor = { zellen: feld.length, stufen, zu: zu.length,
                  weitesteZu: zu.length ? Math.max(...zu.map((z) => z.x ?? z.kachel)) : null };
  }

  const zaehlbar = alle.filter((e) => ["tod", "treffer", "steckt"].includes(e.art));
  const unbekannt = zaehlbar.filter((e) => e.grund === "unbekannt");
  const ziel = geo.stadion.x;
  const erreicht = best.ende === "ziel"
    || ereignisse.some((e) => e.art === "fortschritt" && e.grund === "ziel");

  return {
    archiv, zellen, ereignisse, gezaehlt, stellen, best, ziel, erreicht,
    zaehlbar: zaehlbar.reduce((n, e) => n + e.n, 0),
    unbekannt: unbekannt.reduce((n, e) => n + e.n, 0), unbekanntListe: unbekannt,
    schwerste: stellen.filter((s) => s.erreicht).sort((a, b) => b.schwere - a.schwere).slice(0, 3),
    spielraum,
    // Fuer ein Kind: die niedrigste Quote der BESTEN gemessenen Loesung - nicht
    // die des Zielwegs, denn ein Mensch nimmt nicht den Weg des Lerners.
    kindSchwerste: spielraum ? stellen.filter((s) => s.mensch?.beste)
      .sort((a, b) => kindQuote(a) - kindQuote(b)).slice(0, 3) : [],
    tor,
  };
}

// ------------------------------------------------------------ Schreiben --

function grundText(gruende, nurTreffer) {
  const g = gruende.filter(([ag]) => ag.startsWith("treffer") === nurTreffer);
  if (!g.length) return "—";
  return g.slice(0, 3).map(([ag, n]) => {
    const [art, grund] = ag.split(":");
    return `${GRUND[grund] ?? grund}${nurTreffer ? "" : ` (${ART[art]})`} ${n}×`;
  }).join(", ") + (g.length > 3 ? `, +${g.length - 3} weitere` : "");
}

/** Die Persona, nach der "am schwersten" geht: die letzte, die unsicherste (Kind). */
const KIND = (sp) => Object.keys(sp?.annahmen?.personen ?? { kind: 4 }).at(-1);
const kindQuote = (s) => s.mensch?.beste?.quoten?.[Object.keys(s.mensch.beste.quoten).at(-1)] ?? 1;
const PERSONA_KURZ = { erwachsen: "Erw.", kind: "Kind" };
const quotenText = (q) => Object.entries(q ?? {}).map(([n, x]) => `${PERSONA_KURZ[n] ?? n} ${Math.round(100 * x)} %`).join(" · ");
const fensterText = (f) => f ? `${f.urteil}${f.ms != null ? ` ${f.urteil === "LASCH" ? "≥" : ""}${f.ms} ms` : ""}` : "—";

function lueckeKurz(s) {
  const mit = s.luecken.filter((l) => l.spielraumMs != null);
  if (!s.luecken.length) return null;
  if (!mit.length) return "keine Hürde";
  const eng = [...mit].sort((a, b) => a.spielraumMs - b.spielraumMs)[0];
  return `${eng.urteil} ${eng.spielraumMs} ms`;
}
function spielraumKurz(s) {
  const lk = lueckeKurz(s);
  const b = s.mensch?.beste;
  if (!b) return lk ?? "—";
  return `${fensterText(b.fenster)} · ${quotenText(b.quoten)}` + (lk ? ` (Lücke: ${lk})` : "");
}

function veraenderungKurz(s, vergleichbar) {
  const t = [];
  if (s.veraendert.length) t.push(`${s.veraendert.length} Zelle(n) nicht mehr erreicht`);
  const v = s.vorher;
  if (!v || !vergleichbar) return t.join("; ") || (v ? "—" : "neu");
  if (!v.durch && s.durch) t.push("neu durch");
  if (v.durch && !s.durch) t.push("NICHT MEHR DURCH");
  if (v.loesungen !== s.loesungen.length) t.push(`Lösungen ${v.loesungen} → ${s.loesungen.length}`);
  const df = s.fehlschlaege - v.fehlschlaege;
  if (df) t.push(`Fehlschläge ${df > 0 ? "+" : ""}${df}`);
  return t.join("; ") || "unverändert";
}

/** Der A6-Abschnitt einer Stelle: beste Loesung, Zielweg, je Loesung eine Zeile. */
function spielraumZeilen(L, s, sp) {
  const m = s.mensch, b = m.beste;
  const kind = KIND(sp);
  const sig = Object.entries(sp.annahmen.personen).map(([n, x]) => `${n} σ ${x} Bilder`).join(", ");
  if (!b) { L.push(`- **Spielraum für Menschen:** keine Lösung messbar (${m.loesungen.map((l) => l.fehler).filter(Boolean).join("; ")})`); return; }
  L.push(`- **Spielraum für Menschen** (A6; ${sig} — Annahmen): beste Lösung „${b.loesung}"${b.art === "roh" ? "" : " (geglättet)"}`
    + ` — Fenster ${fensterText(b.fenster)} (${b.fenster.ereignis}), ${quotenText(b.quoten)}`);
  for (const l of m.loesungen) {
    if (l.fehler) { L.push(`  - ${l.loesung}: nicht gemessen — ${l.fehler}`); continue; }
    const enden = (v) => { const e = Object.entries(v.quoten[kind]?.enden ?? {}).slice(0, 2);
      return e.length ? `; Kind scheitert meist ${e.map(([k, n]) => `${k.startsWith("tod") ? "tot" : "hängt"} bei ${k.split("@")[1]} (${n}×)`).join(", ")}` : ""; };
    const q = (v) => quotenText(Object.fromEntries(Object.entries(v.quoten).map(([n, x]) => [n, x.quote])));
    L.push(`  - ${l.loesung}: Fenster ${fensterText(l.fenster)} (${l.fenster.ereignis}), ${q(l)}${enden(l)}`
      + (l.glatt ? ` · geglättet (${l.glatt.entfernt.length} ${l.glatt.entfernt.length === 1 ? "Taste" : "Tasten"} weg): ${fensterText(l.glatt.fenster)}, ${q(l.glatt)}${enden(l.glatt)}` : ""));
  }
}

export function berichtSchreiben(a, quelle, alt) {
  const ar = a.archiv;
  const vergleichbar = !!alt && alt.beispiel === !!ar.beispiel
    && (alt.versuche ?? 0) <= (ar.versuche ?? 0);
  const L = [];
  L.push(`# Erkenntnisse des Lerners: ${ar.level} · ${ar.persona}`, "");
  if (ar.beispiel) L.push("> **BEISPIELDATEN.** Das Archiv ist erfunden (`werkzeug/archiv-beispiel.mjs`)."
    + " Es dient zum Bauen dieses Berichts und der Lernkarte. **Keine Zahl hier sagt etwas über das Level.**", "");
  L.push(`*Erzeugt von \`werkzeug/lern-bericht.mjs\` aus \`${quelle}\`, Stand des Archivs`
    + ` ${ar.stand ?? "?"} (${ar.laeuft ? "Lerner lief noch" : "Lerner war fertig"}).`
    + ` Wie man ihn liest: Kopf von \`werkzeug/lern-bericht.mjs\`.*`, "");

  // Zusammenfassung
  const b = a.best;
  const bestStelle = a.stellen.find((s) => b.x >= s.von && b.x < s.bis);
  L.push("## Zusammenfassung", "", "| | |", "|---|---|");
  L.push(`| Bestwert | **Kachel ${zahl(b.x, 2)}** (Zelle \`${b.zelle ?? "?"}\`)`
    + (b.ende ? `, Ende: ${b.ende}${b.grund ? ` · ${GRUND[b.grund] ?? b.grund}` : ""}` : "")
    + (bestStelle ? ` — an der Stelle „${bestStelle.titel}"` : "") + " |");
  L.push(`| Stadion erreicht | ${a.erreicht ? "**ja**" : `**nein** — das Tor steht bei ${a.ziel}, es fehlen ${zahl(Math.max(0, a.ziel - b.x))} Kacheln`} |`);
  if (ar.ziel) L.push(`| Pokal am Tor | ${ar.ziel.gefuellt ?? "?"} (Tor braucht ${a.tor.braucht}`
    + `${ar.ziel.getreten != null ? `, dazu ${a.tor.baelle} getretene Bälle — hier ${ar.ziel.getreten}` : ""})`
    + ` — Zielweg ${ar.ziel.bilder} Bilder = ${zahl(ar.ziel.bilder / 60)} s Spielzeit`
    + `${ar.ziel.geprueft ? `, nachgespielt ${ar.ziel.geprueft}` : ", noch nicht vom Levelanfang nachgespielt"} |`);
  else if (b.gefuellt != null) L.push(`| Pokal am Bestwert | ${b.gefuellt} (Tor braucht ${a.tor.braucht}) |`);
  L.push(`| Gründe „unbekannt" | ${a.unbekannt} von ${a.zaehlbar} Toden, Treffern und Halten = **${prozent(a.unbekannt, a.zaehlbar)}**`
    + ` — Ziel Z3 ist 0 ${a.unbekannt ? "(**verfehlt**, siehe unten)"
      : a.zaehlbar ? "(erfüllt)" : "(ohne Ereignisse nicht prüfbar)"} |`);
  L.push(`| Schwerste Stellen | ${a.schwerste.map((s, i) => `${i + 1}. ${s.titel} (${zahl(s.quote, 2)}${s.durch ? "" : ", noch nicht durch"})`).join(" · ") || "—"} |`);
  const sm = ar.sammeln;
  if (sm?.meiste) L.push(`| Gesammelt | höchstens **${sm.meiste.getreten} von ${sm.baelleGesamt} Bällen** (bei Kachel ${zahl(sm.meiste.x)});`
    + (sm.jeBall ? ` lückenlos bis Kachel **${zahl(sm.ohneVerlustBis?.x ?? 0)}** (${sm.ohneVerlustBis?.getreten ?? 0} Bälle) — so weit trägt der Weg zu Platin |`
      : " welche, weiß dieses Archiv noch nicht |"));
  if (sm?.jeBall) {
    const nie = sm.jeBall.filter((b) => !b.getreten).map((b) => b.ball);
    const eng = sm.jeBall.filter((b) => b.getreten && b.liegt)
      .map((b) => ({ ...b, anteil: b.getreten / (b.getreten + b.liegt) })).sort((p, q) => p.anteil - q.anteil).slice(0, 3);
    if (sm.zielFehlt) L.push(`| Auf dem Zielweg liegen geblieben | ${sm.zielFehlt.map((b) => `Ball ${b.replace(".", ",")}`).join(" · ") || "**keiner — Platin**"} |`);
    L.push(`| Bälle, die noch kein Weg geholt hat | ${nie.map((b) => `**${b.replace(".", ",")}**`).join(" · ") || "keine — jeder einzelne ist zu holen"} |`);
    if (eng.length) L.push(`| Am seltensten geholt | ${eng.map((b) => `${b.ball.replace(".", ",")} (in ${prozent(b.getreten, b.getreten + b.liegt)} der Zellen dahinter)`).join(" · ")} |`);
  }
  if (a.kindSchwerste.length) L.push(`| Für ein Kind am schwersten (A6) | ${a.kindSchwerste.map((s, i) =>
    `${i + 1}. ${s.titel} (${quotenText(s.mensch.beste.quoten)})`).join(" · ")} — beste gemessene Lösung, σ sind Annahmen |`);
  if (ar.sitzungen?.length) L.push(`| Sitzungen | ${ar.sitzungen.length}: `
    + ar.sitzungen.map((x) => `#${x.nr ?? "?"} ${x.ohneArchiv ? "frisch" : "aus Archiv"}, ${x.versuche ?? "?"} Versuche`
      + `${x.sekunden != null ? ` in ${minuten(x.sekunden * 1000)}` : ""}`).join(" · ") + " |");
  if (ar.stichproben) L.push(`| Stichproben „geladen = am Stück" | ${ar.stichproben.gut} gut, `
    + `${ar.stichproben.schlecht} schlecht${ar.stichproben.schlecht ? " — **dann sind Folgen keine Beweise**" : ""} |`);
  L.push(`| Umfang | ${ar.versuche ?? "?"} Versuche, ${a.zellen.length} Zellen, ${a.ereignisse.length} Ereignisse`
    + (a.gezaehlt.length ? ` plus ${a.gezaehlt.reduce((n, e) => n + e.n, 0)} verdichtete` : "") + " |");
  L.push(`| Seit dem letzten Bericht | ${!alt ? "erster Bericht — nichts zu vergleichen"
    : !vergleichbar ? `nicht vergleichbar (${alt.beispiel !== !!ar.beispiel ? "einmal Beispiel, einmal echt" : "Archiv neu begonnen"})`
    : `Bestwert ${zahl(alt.bestwert ?? 0, 2)} → ${zahl(b.x, 2)}, Versuche ${alt.versuche} → ${ar.versuche}`
      + `, Stand vorher ${alt.stand}`} |`, "");
  L.push("Die Reihenfolge der schwersten Stellen geht nach **Fehlschlägen je Ansatz** (Tod oder Steckenbleiben;"
    + " ein Ansatz kann mehrfach scheitern, darum sind Werte über 1 möglich)."
    + " Eine Stelle, an der er noch nicht vorbei ist, steht vorn.", "");

  // Das Tor
  const t = a.tor;
  if (t.weg || t.davor) {
    L.push("## Das Stadiontor", "",
      `Das Tor geht erst bei **${t.braucht} im Pokal** und **${a.tor.baelle} getretenen Bällen** auf (\`GRENZEN\` in \`level-${ar.level}.ts\`). Ein Lerner, der nur nach rechts`
      + " belohnt wird, steht davor — darum trägt die Zelle des Durchkommers eine Füllstufe (0–4 je fünf Bälle, 5 = Tor offen).", "");
    if (t.davor) L.push(`- **Auf dem Stadionfeld** (ab Kachel ${zahl(t.feldAb)}): ${t.davor.zellen} Zellen, nach ${ar.persona === "sammler" ? "getretenen Bällen" : "Stufe"} `
      + Object.entries(t.davor.stufen).sort(([x], [y]) => x - y).map(([f, n]) => `${f}: ${n}`).join(", ")
      + (t.davor.zu ? ` — ${t.davor.zu} davon mit geschlossenem Tor (weiteste bei ${zahl(t.davor.weitesteZu, 2)}): Sackgassen, hinter dem letzten Ball füllt nichts mehr.` : "."));
    if (t.weg) {
      L.push(`- **Woher der Pokal auf dem Zielweg kam** (${t.weg.zellen} Archivzellen auf dem Weg, ${t.weg.bilder} Bilder):`, "",
        "| bei Kachel | Bild | Pokal | Karten |", "|---|---|---|---|");
      for (const x of t.weg.schritte)
        L.push(`| ${zahl(x.x, 1)} | ${x.bild} | ${x.von} → ${x.auf} | ${x.karten} |`);
      L.push("", "Die Zeilen stehen dort, wo sich der Pokal zwischen zwei Zellen des Weges geändert hat — auf"
        + " sechs Bilder genau, nicht auf das Bild. Ein Sprung nach unten ist ein Treffer (fünf Bälle).");
    }
    L.push("");
  }

  // Uebersicht
  const erreicht = a.stellen.filter((s) => s.erreicht);
  L.push("## Alle erreichten Stellen", "",
    "| Stelle | Kacheln | durch | häufigster Tod/Halt | Lösungen | Fehlschläge je Ansatz | Spielraum: Mensch (Lückenbericht) | Veränderung |",
    "|---|---|---|---|---|---|---|---|");
  for (const s of erreicht)
    L.push(`| ${s.titel} | ${zahl(s.von)}–${zahl(s.bis)} | ${s.durch ? "ja" : "**nein**"} | ${grundText(s.gruende, false).split(", ")[0]}`
      + ` | ${s.durch ? s.loesungen.length : "—"} | **${zahl(s.quote, 2)}** (${s.fehlschlaege} in ${s.gewaehlt})`
      + ` | ${spielraumKurz(s)} | ${veraenderungKurz(s, vergleichbar)} |`);
  L.push("");

  // Einzeln
  L.push("## Die Stellen einzeln", "");
  for (const s of erreicht) {
    L.push(`### ${s.titel}`, "", `*Kachel ${zahl(s.von)}–${zahl(s.bis)} · ${s.info}*`, "");
    if (s.duenn) L.push(`> **Datenlage dünn:** ${s.zellen} Zellen, ${s.fehlschlaege + s.treffer} Ereignisse,`
      + ` ${s.gewaehlt}× gewählt. Was hier steht, ist vorläufig.`, "");
    L.push(`- **Grund:** ${grundText(s.gruende, false)}`);
    if (s.treffer) L.push(`- **Treffer:** ${grundText(s.gruende, true)}`);
    if (!s.durch) {
      L.push("- **Lösungen:** noch keine — der Lerner ist hier noch nicht vorbeigekommen.");
    } else if (!s.loesungen.length) {
      L.push("- **Lösungen:** dahinter liegen Zellen, aber keine Folge führt nachweisbar durch diese Stelle"
        + " (siehe „Wie Lösungen gezählt werden\" im Kopf des Werkzeugs).");
    } else {
      L.push(`- **Lösungen:** ${s.loesungen.length === 1 ? "eine — nur ein Weg bekannt"
        : `${s.loesungen.length} verschiedene`}`);
      for (const l of s.loesungen)
        L.push(`  - ${l.sig} *(${l.ziele} Zelle${l.ziele === 1 ? "" : "n"} dahinter, Tasten: ${[...l.tasten].map((t) => TASTE[t] ?? (t === "R" ? null : t)).filter(Boolean).join(", ") || "nur laufen"})*`);
      const mech = [];
      if (s.erzwungen.length) mech.push(`in allen Lösungen: ${s.erzwungen.map((t) => TASTE[t]).join(", ")}`);
      if (s.verzichtbar.length) mech.push(`verzichtbar: ${s.verzichtbar.map((t) => TASTE[t]).join(", ")} (mindestens eine Lösung ohne)`);
      if (mech.length) L.push(`- **Mechanik:** ${mech.join("; ")}`);
    }
    L.push(`- **Suchaufwand:** ${s.gewaehlt}× gewählt in ${s.zellen} Zellen, ${s.fehlschlaege} Fehlschläge`
      + (s.versucheBis != null ? `, ${s.versucheBis} Versuche` : "")
      + (s.dauer != null ? `${s.versucheBis != null ? " bzw. " : ", "}${minuten(s.dauer)}` : "")
      + (s.versucheBis != null || s.dauer != null ? " von der ersten Zelle hier bis zur ersten dahinter" : ""));
    if (s.mensch) spielraumZeilen(L, s, a.spielraum);
    else if (a.spielraum) L.push("- **Spielraum für Menschen:** an dieser Stelle nicht gemessen.");
    if (s.luecken.length) {
      const mit = s.luecken.filter((l) => l.spielraumMs != null);
      const ohne = s.luecken.length - mit.length;
      L.push(`- **Spielraum laut Lückenbericht** (${a.abschnitteStand ?? ""}, feste Folge, nur Wasserlücken): `
        + (mit.map((l) => `${zahl(l.von, 2)}–${zahl(l.bis, 2)} ${l.urteil} ${l.spielraumMs} ms`).join(" · ") || "")
        + (ohne ? `${mit.length ? " · " : ""}${ohne} Lücke${ohne === 1 ? "" : "n"} ohne Hürde` : ""));
    } else if (!s.mensch) L.push("- **Spielraum:** keine Lücke im Lückenbericht und keine A6-Messung.");
    const v = veraenderungKurz(s, vergleichbar);
    L.push(`- **Veränderung:** ${v === "neu" ? "im letzten Bericht noch nicht erreicht" : v}`);
    for (const z of s.veraendert)
      L.push(`  - bei ${zahl(veraendertOrt(z), 2)}: ${z.grund ?? "?"}${z.abweichung?.war ? ` (Pokal ${z.abweichung.war.gefuellt}`
        + ` → ${z.abweichung.ist?.gefuellt ?? "?"})` : ""} — erste ungültige Zelle \`${z.zelle}\` ${z.ist},`
        + ` ${z.folgend ?? "?"} Zellen dahinter (erkannt ${z.erkannt ?? "?"})`);
    L.push("");
  }

  // Der Nachweis von A6: dieselbe Kategorie wie der Lueckenbericht?
  if (a.spielraum?.luecken?.length) {
    const T = (u, ms) => (u ? `${u}${ms != null ? ` ${ms} ms` : ""}` : "—");
    const ja = (g) => (g == null ? "—" : g ? "ja" : "**nein**");
    L.push("## Spielraum: Abgleich mit dem Lückenbericht", "",
      "**Methodenprobe** = die feste Folge des Lückenberichts, mit dem Fenster von A6 gemessen (in Klammern ±21 Bilder"
      + " wie dort). Stimmt sie, misst A6 dasselbe. **Zielweg** = der Sprung des Lerners über diese Lücke —"
      + " eine andere Lösung, ein Unterschied dort ist ein Befund über die Lösung, nicht über die Messung.", "",
      "**Nachbau** = die Rechnung des Lückenberichts selbst (1/120-s-Raster, längstes Stück irgendwo) auf dem heutigen Spiel.", "",
      "| Lücke | Lückenbericht | Methodenprobe | gleich | Nachbau | Zielweg | gleich | Sprung des Lerners |", "|---|---|---|---|---|---|---|---|");
    for (const l of a.spielraum.luecken) {
      const p = l.probe;
      const sp = l.sprung ? `hält ${l.sprung.haltenBilder} Bilder, ${zahl(l.sprung.tempoAbsprung, 1)} Kacheln/s beim Absprung`
        + (l.sprung.ohneRechtsInDerLuft ? `, ${l.sprung.ohneRechtsInDerLuft} Bilder ohne „rechts" in der Luft` : "")
        + (l.sprung.stehenIn30Davor ? `, ${l.sprung.stehenIn30Davor} Bilder Stand davor` : "") : (l.zielweg?.grund ?? "");
      L.push(`| ${zahl(l.von, 2)}–${zahl(l.bis, 2)} | ${T(l.lueckenbericht.urteil, l.lueckenbericht.ms)}${l.lueckenbericht.misstEtwasAnderes ? " ¹" : ""}`
        + ` | ${p ? (p.urteil ? T(p.urteil, p.ms) + (p.weit && p.urteil !== "KEINE HUERDE" ? ` (${T(p.weit.urteil, p.weit.ms)})` : "") + (p.abgeschnitten ? " ³" : "") : `— ${p.grund}`) : "—"}`
        + ` | ${ja(l.gleichProbe)} | ${p?.nachbau?.urteil ? T(p.nachbau.urteil, p.nachbau.ms) + (p.nachbau.enthaeltDruck ? "" : " ²") : "—"} | ${l.zielweg?.urteil ? T(l.zielweg.urteil, l.zielweg.ms) : `— ${l.zielweg?.grund ?? ""}`} | ${ja(l.gleichZielweg)} | ${sp} |`);
    }
    L.push("", "¹ Der Lückenbericht sagt selbst, dass seine Fehlschläge hier meist schon vor der Lücke enden — seine Zahl"
      + " misst dort etwas anderes. LASCH heißt bei A6 „mindestens 400 ms“ (weiter wird nicht gemessen).",
      "² Sein längstes Stück enthält seinen eigenen Druck nicht — die Zahl gilt für einen anderen Zeitpunkt.",
      "³ Am Einsetzen abgeschnitten: Früher drücken lässt die Folge nicht zu, das wahre Fenster ist mindestens so breit.", "");
  }

  const offen = a.stellen.filter((s) => !s.erreicht);
  if (offen.length) L.push("## Noch nicht erreicht", "",
    offen.map((s) => `${s.titel} (${zahl(s.von)}–${zahl(s.bis)})`).join(" · "), "");

  // Unbekannt
  L.push("## Wo die Szene keinen Grund kennt", "");
  if (!a.unbekannt) L.push("Nirgends. Ziel Z3 ist erfüllt.", "");
  else {
    const je = new Map();
    for (const e of a.unbekanntListe) {
      const s = a.stellen.find((s) => e.x >= s.von && e.x < s.bis);
      const k = `${s ? s.titel : `Kachel ${Math.floor(e.x)}`} · ${ART[e.art]}`;
      const w = je.get(k) ?? { n: 0, xs: [] };
      w.n += e.n; w.xs.push(e.x); je.set(k, w);
    }
    L.push("Jeder Eintrag hier ist ein Mangel der Szene, nicht des Levels: Dort weiß das Spiel nicht,"
      + " warum es endete, und der Lerner kann nicht gezielt anders probieren.", "");
    for (const [k, w] of [...je].sort((p, q) => q[1].n - p[1].n))
      L.push(`- ${k}: ${w.n}× (Kachel ${zahl(Math.min(...w.xs))}–${zahl(Math.max(...w.xs))})`);
    L.push("");
  }

  if (ar.veraendert?.length) {
    L.push("## Was sich am Level geändert hat (Nachprüfung)", "",
      "Jeder Weg im Archiv wird vom Levelanfang nachgespielt. Die **Stelle** ist, wo er zuerst von der Lage"
      + " abweicht, die beim Finden galt (Ort, Pokal, Karten); die Zellen dahinter, die nicht mehr erreicht"
      + " werden, fliegen aus dem Archiv und werden neu erschlossen.", "",
      "Gruppiert nach Stelle; was in keiner Stelle liegt, je zehn Kacheln.", "",
      "| Sitzung | wo | Kacheln | Wege | Zellen ungültig | häufigster Grund dort | Beispiel |", "|---|---|---|---|---|---|---|");
    const gruppen = new Map();
    for (const v of ar.veraendert) {
      const x = veraendertOrt(v);
      const st = a.stellen.find((s) => x >= s.von && x < s.bis);
      const wo = st ? st.titel : `Kachel ${Math.floor(x / 10) * 10}–${Math.floor(x / 10) * 10 + 10}`;
      const k = `${v.sitzung ?? "?"}|${wo}`;
      const g = gruppen.get(k) ?? { sitzung: v.sitzung ?? "?", wo, von: x, bis: x, n: 0, folgend: 0, gruende: {}, bsp: v };
      g.n++; g.folgend += v.folgend ?? 0; g.von = Math.min(g.von, x); g.bis = Math.max(g.bis, x);
      g.gruende[v.grund ?? "?"] = (g.gruende[v.grund ?? "?"] ?? 0) + 1;
      gruppen.set(k, g);
    }
    for (const g of [...gruppen.values()].sort((p, q) => p.sitzung - q.sitzung || p.von - q.von)) {
      const gr = Object.entries(g.gruende).sort((p, q) => q[1] - p[1])[0];
      const b = g.bsp.abweichung;
      L.push(`| ${g.sitzung} | ${g.wo} | ${zahl(g.von, 2)}–${zahl(g.bis, 2)} | ${g.n} | ${g.folgend} | ${gr[0]} (${gr[1]}×) | `
        + (b ? `Zelle \`${b.zelle}\`: Pokal ${b.war?.gefuellt} → ${b.ist?.gefuellt ?? "?"}, x ${b.war?.x} → ${b.ist?.x}` : `\`${g.bsp.zelle}\` ${g.bsp.ist}`) + " |");
    }
    const letzte = ar.sitzungen?.filter((x) => x.abweichungen && Object.keys(x.abweichungen).length).at(-1);
    if (letzte) L.push("", `Erste genaue Abweichung je nachgespieltem Weg in Sitzung ${letzte.nr}, nach Kachel`
      + ` (auch Wege, die trotzdem noch in ihrer Zelle landen): `
      + Object.entries(letzte.abweichungen).sort((p, q) => p[0] - q[0]).map(([x, n]) => `${x}: ${n}`).join(", "));
    L.push("");
  }

  const sp = a.spielraum;
  L.push("## Was dieser Bericht nicht weiß", "",
    sp ? `- **Spielraum für Menschen** (A6) ist ein Modell: Jeder Tastendruck der Passage streut normalverteilt`
      + ` (σ ${Object.entries(sp.annahmen.personen).map(([n, x]) => `${n} ${x} Bilder`).join(", ")} — **Annahmen**, nicht gemessen),`
      + " und der Mensch drückt blind nach der Uhr: Er gleicht einen verpatzten Sprung nicht beim nächsten aus. Wo der"
      + " Lerner anhält oder wendet, unterschätzt das den Menschen; darum wird jede Lösung auch geglättet gemessen."
      + ` Gemessen am Archivstand ${sp.archivStand}${sp.archivStand !== ar.stand ? ` — **das Archiv ist inzwischen ${ar.stand}, die Werte können veraltet sein**` : ""}.`
      : "- **Spielraum** stammt aus dem Lückenbericht (feste Tastenfolge des Messbots), nicht aus den Wegen des Lerners."
      + " Eigene Werte je Lösung liefert `werkzeug/spielraum.mjs` (A6) — noch nicht gelaufen.",
    "- **Suchaufwand** ist „gewählt\" plus die Versuche (oder, bei älteren Archiven ohne `versuch` je Zelle,"
      + " die Zeit) bis zur ersten Zelle dahinter. Über mehrere Sitzungen zählt der Versuch weiter; ein Wert"
      + " aus einer späteren Sitzung enthält also die Versuche davor.",
    "- **Stecken** sieht der Lerner nur in jeder siebten Erkundung (180–240 Bilder): Die Szene meldet es"
      + " erst nach drei Sekunden ohne Fortschritt. Eine Stelle ohne „Wand\" kann trotzdem eine Wand haben.",
    "- **Lösungen** werden über gemeinsame Folgenanfänge gezählt. Wurde eine Zelle unterwegs später auf"
      + " kürzerem Weg erreicht, fehlt sie in der Spur — die Lösung zählt, zeigt aber weniger Tritte.",
    "", "");

  // Maschinenlesbar fuer den naechsten Bericht
  const daten = {
    stand: ar.stand, versuche: ar.versuche, beispiel: !!ar.beispiel, bestwert: b.x,
    stellen: Object.fromEntries(a.stellen.filter((s) => s.erreicht).map((s) => [s.id, {
      durch: s.durch, loesungen: s.loesungen.length, fehlschlaege: s.fehlschlaege,
      gewaehlt: s.gewaehlt, ...(s.mensch?.beste ? { mensch: s.mensch.beste.quoten } : {}) }])),
  };
  L.push(`<!-- lern-bericht-daten\n${JSON.stringify(daten)}\n-->`, "");
  return L.join("\n");
}

/** Die Zahlen des vorigen Berichts - aus seinem Datenblock am Ende. */
export function altLesen(pfad) {
  if (!existsSync(pfad)) return null;
  const m = readFileSync(pfad, "utf8").match(/<!-- lern-bericht-daten\r?\n([\s\S]*?)\r?\n-->/);
  try { return m ? JSON.parse(m[1]) : null; } catch { return null; }
}

// --------------------------------------------------------------- Aufruf --

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const ARG = process.argv.slice(2).filter((x) => !x.startsWith("--"));
  const LEVEL = ARG[0] ?? "probe";
  const PERSONA = ARG[1] ?? "durchkommer";
  if (!NAME_OK.test(LEVEL) || !NAME_OK.test(PERSONA)) {
    console.error("Aufruf: lern-bericht.mjs <level> [persona] [--beispiel]"); process.exit(2);
  }
  const ordner = join(ORT, "probe", process.argv.includes("--beispiel") ? "beispiel" : "");
  const archivPfad = join(ordner, `${LEVEL}-archiv-${PERSONA}.json`);
  const ausPfad = join(ordner, PERSONA === "durchkommer"
    ? `${LEVEL}-erkenntnisse.md` : `${LEVEL}-erkenntnisse-${PERSONA}.md`);
  if (!existsSync(archivPfad)) {
    console.error(`Kein Archiv unter ${archivPfad}.\nDer Lerner schreibt es; zum Ausprobieren:`
      + ` node werkzeug/archiv-beispiel.mjs, dann mit --beispiel.`);
    process.exit(1);
  }
  const archiv = folgenAufloesen(JSON.parse(readFileSync(archivPfad, "utf8")));
  const geo = await levelLaden(LEVEL);
  const abPfad = join(ORT, "probe", `${LEVEL}-abschnitte.json`);
  const abschnitte = existsSync(abPfad) ? JSON.parse(readFileSync(abPfad, "utf8")) : null;
  const alt = altLesen(ausPfad);
  const spPfad = join(ORT, "probe", `${LEVEL}-spielraum.json`);
  const spielraum = PERSONA === "durchkommer" && existsSync(spPfad) ? JSON.parse(readFileSync(spPfad, "utf8")) : null;
  const a = auswerten(archiv, geo, abschnitte, alt, spielraum);
  a.abschnitteStand = abschnitte?.stand ?? "";
  const md = berichtSchreiben(a, relative(ORT, archivPfad).replaceAll("\\", "/"), alt);
  mkdirSync(dirname(ausPfad), { recursive: true });
  writeFileSync(ausPfad, md);
  console.log(`${ausPfad}\nBestwert ${a.best.x}, ${a.stellen.filter((s) => s.erreicht).length} Stellen erreicht,`
    + ` unbekannt ${prozent(a.unbekannt, a.zaehlbar)}, schwerste: ${a.schwerste.map((s) => s.titel).join(" · ")}`);
  if (geo.massQuelle !== "atlas") console.log("Achtung: ohne ausgabe/atlas - Tritte nach geschaetzten Massen.");
}
