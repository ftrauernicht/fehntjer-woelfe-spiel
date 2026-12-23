/**
 * DAS LEVEL ALS FLAECHEN - fuer Bericht, Lernkarte und Beispielarchiv.
 *
 * Aufruf: nur als Modul. `levelLaden("probe")` liefert die Leveldaten aus
 * src/logik/level-<level>.ts, umgerechnet in das, was die drei Werkzeuge
 * brauchen: Wo kann man STEHEN (Oberkante jeder tragenden Flaeche, in
 * Kacheln), wo ist Wasser, wo ist eine Decke.
 *
 * Warum ein eigenes Modul und nicht dreimal dieselbe Rechnung: Wo ein Teil
 * steht, rechnet seit dem 18.12.2026 die Auflage-Regel aus Gelaende, Wasser
 * und Bildmassen (levelPlatzieren in src/logik/auflage.ts) - dieselbe
 * Funktion, mit der die Szene platziert. Hier wird sie aufgerufen, nicht
 * nachgerechnet; abgeschrieben ist nur noch, was die Szene fuer Klappe,
 * Kahn und Steg selbst rechnet.
 *
 * Die Bildmasse kommen aus ausgabe/atlas/kulisse-teile.json. Das liegt nicht
 * im Repo (es wird gebaut). Fehlt es, wird jedes Teil als eine Kachel breit
 * und eine hoch angenommen, auf die Bodenzeile gestellt (im Kanal eine
 * halbe Kachel tiefer) und das Ergebnis als GESCHAETZT gekennzeichnet -
 * eine Karte mit falschen Massen, die nicht sagt, dass sie falsch ist,
 * waere schlimmer als keine.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";

export const ORT = new URL("..", import.meta.url).pathname
  .replace(/^\/([A-Za-z]:)/, "$1");

/** Nur Kleinbuchstaben, Ziffern, Bindestrich - der Name wird zum Pfad. */
export const NAME_OK = /^[a-z0-9-]+$/;

/**
 * WO DAS ARCHIV EINER PERSONA LIEGT. `quelle` "frisch" ist ein Lauf ohne
 * Archiv (--ohne-archiv): Er bekommt eine eigene Datei daneben, damit ein
 * Neuanfang nie das gewachsene Archiv ueberschreibt (Debug-Menue, README).
 */
export function archivDatei(ordner, level, persona, quelle = "archiv") {
  if (!NAME_OK.test(level) || !NAME_OK.test(persona)) throw new Error("level/persona: nur a-z, 0-9, -");
  return join(ordner, `${level}-archiv-${persona}${quelle === "frisch" ? "-frisch" : ""}.json`);
}

export async function levelLaden(level = "probe") {
  if (!NAME_OK.test(level)) throw new Error(`Unzulaessiger Levelname: ${level}`);
  const datei = join(ORT, "src", "logik", `level-${level}.ts`);
  if (!existsSync(datei)) throw new Error(`Kein Level unter ${datei}`);
  // Mit dem Aenderungszeitpunkt: Sonst gaebe Node nach einer Levelaenderung weiter die alte Fassung heraus.
  const L = await import(`${pathToFileURL(datei).href}?stand=${statSync(datei).mtimeMs}`);
  const W = await import(pathToFileURL(join(ORT, "src", "logik", "werte.ts")).href);
  const A = await import(pathToFileURL(join(ORT, "src", "logik", "auflage.ts")).href);
  const K = W.KACHEL;

  const atlasPfad = join(ORT, "ausgabe", "atlas", "kulisse-teile.json");
  const atlas = existsSync(atlasPfad)
    ? JSON.parse(readFileSync(atlasPfad, "utf8")).teile : null;
  /** Masse eines Teils in Kacheln; ohne Atlas eine Kachel im Quadrat. */
  const mass = (name) => {
    const t = atlas?.[name];
    if (!t) return { breite: 1, hoehe: 1, tragend: 1, oberkante: 0,
                     rolle: "plattform", geschaetzt: true };
    return { breite: t.breite / K, hoehe: t.hoehe / K, tragend: t.tragend / K,
             oberkante: t.oberkante / K, rolle: t.rolle, geschaetzt: false };
  };

  const unter = W.WASSER_UNTER_KANTE / K;
  const imKanal = (x) => L.KANAL.some(([v, b]) => x > v && x < b);
  const fussVon = (x, zeile) => zeile + (imKanal(x) ? unter : 0);

  const gelaende = L.GELAENDE.map(([von, bis, zeile]) => ({ von, bis, zeile }));
  const kanal = L.KANAL.map(([von, bis]) => ({ von, bis }));

  // Ein Steg ist genau das Brett: oben begehbar, unten Decke (szene-probe.ts,
  // "NIEDRIGE BALKEN"). Seine Oberkante liegt eine Bretthoehe ueber der
  // Unterkante - bei 11,3 also auf 8,8, buendig mit der hohen Kante.
  const brett = mass("bohlen-mittel");
  const niedrig = L.NIEDRIG.map(([von, bis, unterkante]) => ({
    von, bis, unterkante, oben: unterkante - brett.hoehe }));

  /** Unterkante (in Kacheln) jedes Teils nach der Regel - ohne Atlas geschaetzt. */
  const platz = atlas ? A.levelPlatzieren(L, atlas).teile : null;
  const fussVonPlatz = (tabelle, nr, x) => {
    const p = platz?.find((t) => t.tabelle === tabelle && t.nr === nr);
    return p?.y != null ? p.y / K : fussVon(x, L.BODEN_ZEILE);
  };

  const dinge = L.DINGE.map(([x, name], nr) => {
    const m = mass(name);
    const fuss = fussVonPlatz("DINGE", nr, x);
    return { name, x, von: x, bis: x + m.breite, fuss,
             oben: fuss - m.hoehe + m.oberkante, rolle: m.rolle,
             hoehe: m.hoehe, geschaetzt: m.geschaetzt };
  });

  const kl = mass("bruecken-klappe");
  const klappen = L.KLAPPEN.map((e) => ({ von: e.x, bis: e.x + kl.breite, oben: e.zeile + kl.oberkante }));
  const kh = mass("kahn-beladen");
  const kaehne = L.KAEHNE.map((e) => ({ von: e.von, bis: e.bis, breite: kh.breite,
    oben: e.zeile + unter - kh.hoehe + kh.oberkante, fuss: e.zeile + unter }));
  const tor = mass("stadiontor");
  const muehlen = (L.MUEHLEN ?? []).map((m) => ({ x: m.x, nabe: m.nabe, laenge: m.laenge,
    von: m.galerie[0], bis: m.galerie[1], oben: m.galerie[2] }));
  const daecher = (L.DAECHER ?? []).map((d) => ({ ...d }));

  /**
   * ALLE TRAGENDEN FLAECHEN in einer Liste - das, worauf ein Fuss landen
   * kann. Der Kahn steht hier in der MITTE seiner Fahrt: Fuer eine Karte
   * und einen Bericht reicht das, fuer eine Flugbahn nicht.
   */
  const flaechen = [
    ...gelaende.map((g) => ({ von: g.von, bis: g.bis, oben: g.zeile,
                              art: "gelaende", name: "Gelaende" })),
    ...dinge.filter((d) => d.rolle === "plattform" || d.rolle === "boden")
      .map((d) => ({ von: d.von, bis: d.bis, oben: d.oben, art: "ding", name: d.name })),
    ...niedrig.map((n) => ({ von: n.von, bis: n.bis, oben: n.oben,
                             art: "steg", name: "Steg" })),
    ...klappen.map((e) => ({ von: e.von, bis: e.bis, oben: e.oben, art: "klappe", name: "Klappbruecke" })),
    ...kaehne.map((e) => ({ von: (e.von + e.bis) / 2, bis: (e.von + e.bis) / 2 + e.breite,
      oben: e.oben, art: "kahn", name: "Kahn" })),
    ...L.KLAPPEN.map((e) => { const von = e.x + kl.breite - 5 / 48, af = mass("bruecken-auffahrt");
      return { von, bis: von + af.breite, oben: e.zeile + af.oberkante, art: "plattform", name: "Auffahrt" }; }),
    ...muehlen.map((m) => ({ von: m.von, bis: m.bis, oben: m.oben, art: "einweg", name: "Galerie" })),
    ...daecher.map((d) => ({ von: d.von, bis: d.bis, oben: d.zeile, art: "einweg", name: "First" })),
    ...(L.EINWEG ?? []).map(([von, bis, oben, name]) => ({ von, bis, oben, art: "einweg", name })),
    ...[["ANHAENGER", "heuwagen"], ["WAGEN", "einkaufswagen"]].flatMap(([tab, name]) => (L[tab] ?? []).map((e) => {
      const m = mass(name), von = tab === "WAGEN" ? e.von : (e.von + e.bis) / 2;
      return { von, bis: von + m.breite, oben: L.BODEN_ZEILE - m.hoehe + m.oberkante, art: "einweg", name }; })),
    // Der Gallimarkt: was faehrt, in der Mitte oder an seinem tiefsten Punkt.
    ...(L.SCOOTER ?? []).map((e) => ({ von: e.von, bis: e.bis + mass("autoscooter").breite,
      oben: L.BODEN_ZEILE - mass("autoscooter").hoehe, art: "einweg", name: "Autoscooter" })),
    ...(L.RAEDER ?? []).flatMap((r) => [[0, r.radius], [0, -r.radius], [r.radius, 0], [-r.radius, 0]].map(([dx, dy]) =>
      ({ von: r.x + dx - 1.25, bis: r.x + dx + 1.25, oben: r.nabe + dy, art: "einweg", name: "Gondel" }))),
    ...(L.WAAGEN ?? []).map((w) => ({ von: w.platte[0], bis: w.platte[1], oben: L.BODEN_ZEILE - 0.5, art: "einweg", name: "Waage" })),
    ...(L.MAUERN ?? []).map(([von, bis, oben, unten]) => ({ von, bis, oben, ...(unten === undefined ? {} : { unten }), art: "ding", name: "Mauer" })),
    // Der Hafen: Netzbaum und Kran an ihrem tiefsten Punkt, das Schiff ueber seine ganze Fahrt.
    ...(L.KURREN ?? []).map((e) => ({ von: e.x, bis: e.x + mass("kurre").breite, oben: e.tief, art: "einweg", name: "Netzbaum" })),
    ...(L.KRAENE ?? []).map((e) => ({ von: e.weg[0][0], bis: e.weg[0][0] + mass("krankiste").breite, oben: e.weg[0][1], art: "einweg", name: "Kran" })),
    ...(L.SCHIFFE ?? []).map((e) => ({ von: e.von, bis: e.bis + e.breit, oben: e.boeden[0][1], art: "einweg", name: "Schiff" })),
    ...(L.RUEMPFE ?? []).map((e) => ({ von: e.von, bis: e.bis, oben: e.oben, art: "ding", name: "Rumpf" })),
  ];

  return {
    level,
    breite: L.LEVEL_BREITE,
    bodenZeile: L.BODEN_ZEILE,
    /** Wie weit die Welt ueber Zeile 0 hinausreicht. */
    nachOben: L.OBEN ?? 0,
    wasserUnterKante: unter,
    massQuelle: atlas ? "atlas" : "geschaetzt",
    gelaende, kanal, niedrig, dinge, flaechen, klappen, kaehne, muehlen, daecher,
    grenzen: L.GRENZEN,
    // x ist die linke Bildkante (wie in den Daten), mitte die Mitte, zeile
    // die Unterkante - der Ball liegt dort auf.
    baelle: L.BAELLE.map(([x], nr) => ({ x, mitte: x + mass("ball").breite / 2,
                                         zeile: fussVonPlatz("BAELLE", nr, x) })),
    zettel: (L.ZETTEL ?? []).map(([x, art], nr) => ({ x, art, zeile: fussVonPlatz("ZETTEL", nr, x) })),
    querungen: (L.QUERUNGEN ?? []).map((q) => q.x),
    pokale: L.POKALE.map(([x, zeile, art]) => ({ x, zeile, art })),
    fuechse: L.FUECHSE.map(([x, zeile, von, bis]) => ({ x, zeile, von, bis })),
    keiler: L.KEILER.map(([x, zeile, von, bis]) => ({ x, zeile, von, bis })),
    rettung: [...L.RETTUNG],
    stadion: { x: L.STADION.x, zeile: fussVonPlatz("STADION", 0, L.STADION.x), breite: tor.breite,
               hoehe: tor.hoehe },
  };
}

/**
 * Die Oberflaeche des GELAENDES an x (kleinste Zeile = hoechster Boden),
 * oder null ueber Wasser. Dinge zaehlen hier nicht - das ist der Boden,
 * auf dem eine Kante "steht".
 */
export function gelaendeOben(geo, x) {
  let best = null;
  for (const g of geo.gelaende)
    if (x >= g.von && x < g.bis && (best === null || g.zeile < best)) best = g.zeile;
  return best;
}

/** Zellschluessel "<kachel>|<hoehe>|<boden>[|...]" zerlegen. */
export function zelleLesen(schluessel) {
  const [k, h, b] = String(schluessel).split("|");
  return { kachel: Number(k), hoehe: Number(h), boden: b === "b", y: Number(h) / 2 };
}

/**
 * DIE FOLGEN EINES ARCHIVS AUSSCHREIBEN (Schema Abschnitt 4, "wege").
 *
 * Der Lerner schreibt nicht je Zelle die ganze Folge, sondern einen Baum
 * aus Wegen: Weg = erste `ab` Bilder von Weg `von`, dann `rest`; Zelle =
 * erste `bilder` Bilder von Weg `weg`. Wer Folgen braucht (Bericht,
 * Bestlauf), ruft das hier einmal auf und hat danach `z.folge` wie frueher.
 * Archive, die schon `folge` tragen (Beispielarchiv), bleiben, wie sie sind.
 */
export function folgenAufloesen(archiv) {
  const wege = archiv.wege ?? {};
  const merk = new Map();
  const anfang = (f, n) => {
    const aus = [];
    for (const a of f) { if (n <= 0) break; const k = Math.min(a.n, n); aus.push({ t: a.t, n: k }); n -= k; }
    return aus;
  };
  const verketten = (a, b) => {
    const aus = a.map((x) => ({ ...x }));
    for (const x of b) { const l = aus.at(-1); if (l && l.t === x.t) l.n += x.n; else aus.push({ ...x }); }
    return aus;
  };
  // Je Weg einmal voll ausgeschrieben; eine Zelle schneidet davon ab.
  const voll = (id) => {
    if (merk.has(id)) return merk.get(id);
    const w = wege[id];
    if (!w) throw new Error(`Weg ${id} fehlt im Archiv`);
    const f = w.von == null ? w.rest : verketten(anfang(voll(w.von), w.ab), w.rest);
    merk.set(id, f);
    return f;
  };
  for (const z of Object.values(archiv.zellen ?? {}))
    if (!z.folge && z.weg != null) z.folge = anfang(voll(z.weg), z.bilder);
  if (archiv.ziel && !archiv.ziel.folge && archiv.ziel.weg != null)
    archiv.ziel.folge = anfang(voll(archiv.ziel.weg), archiv.ziel.bilder);
  return archiv;
}
