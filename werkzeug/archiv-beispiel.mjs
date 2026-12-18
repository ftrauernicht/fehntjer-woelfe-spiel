#!/usr/bin/env node
/**
 * EIN BEISPIELARCHIV DES LERNERS - zum Bauen, nicht zum Glauben.
 *
 * Aufruf: node werkzeug/archiv-beispiel.mjs [--anteil 0.8] [--alt <sek>]
 *                                           [--fertig] [--laufen] [--ziel <pfad>]
 *
 *   --anteil  wie weit der erfundene Lauf schon ist (0..1, Standard 1)
 *   --alt     "stand" liegt so viele Sekunden zurueck (fuer die Warnung)
 *   --fertig  laeuft: false
 *   --laufen  schreibt alle 2 s neu und laesst den Lauf weiterkommen, bis
 *             man abbricht - dann veraltet die Datei wie bei einem Lerner,
 *             der haengt. Damit sieht man die Lernkarte arbeiten.
 *   --ziel    Standard probe/beispiel/probe-archiv-durchkommer.json
 *
 * WOFUER: Bericht und Lernkarte (Paket A5) werden gebaut, bevor es den
 * Lerner gibt. Gegen ein leeres Schema baut man nur, was man sich
 * vorstellt; gegen Daten sieht man, was fehlt. Darum ein Archiv, das so
 * aussieht, wie ein echtes aussehen wird - nach probe/archiv-schema.md,
 * mit allen Gruenden, einigen "unbekannt", einem Eintrag in `veraendert`
 * und zwei Arbeitern.
 *
 * WIE GLAUBWUERDIG: Die Wege sind nicht gespielt, sondern ueber die echten
 * Oberkanten des Levels gelegt (lern-level.mjs) - mit Sprungboegen nach
 * den Werten aus werte.ts. Und sie haben die Eigenschaft, auf die der
 * Bericht baut: Die Folge einer Zelle hinter einer Stelle beginnt mit der
 * Folge der Zellen, durch die sie gekommen ist. Was der Bericht daraus als
 * "Loesungen" zaehlt, stimmt also fuer diese Daten - die Zahlen der Tode
 * und das Gewaehlt dagegen sind erfunden, nach Augenmass.
 *
 * Jede Datei traegt "beispiel": true. Ein Werkzeug, das sie liest, muss
 * das anzeigen - eine Lernkarte mit erfundenen Toden, die aussieht wie
 * eine echte, fuehrt jemanden in die Irre, der das Level umbaut.
 */
import { mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { levelLaden, ORT } from "./lern-level.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const LAUFEN = process.argv.includes("--laufen");
const ANTEIL = Math.min(1, Math.max(0.05, Number(schalter("--anteil", LAUFEN ? 0.6 : 1))));
const ALT = Number(schalter("--alt", 0));
const FERTIG = process.argv.includes("--fertig");
const ZIEL = schalter("--ziel", join(ORT, "probe", "beispiel", "probe-archiv-durchkommer.json"));

// Physik aus werte.ts, in Kacheln und Sekunden.
const W = await import("file://" + ORT + "src/logik/werte.ts");
const G = W.SCHWERKRAFT / W.KACHEL;
const LAUF = W.RENN_TEMPO / W.KACHEL;
const SPRUNG_MAX = W.SPRUNG_HOEHE / W.KACHEL;

/** Fester Zufall: dasselbe Beispiel bei jedem Aufruf (mulberry32). */
function zufallMit(saat) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const zufall = zufallMit(7);
const zw = (a, b) => a + (b - a) * zufall();

const geo = await levelLaden("probe");
const ENDE = 239.6;          // hier laeuft der erfundene Lerner gegen die hohe Kante
const WASSER_Y = geo.bodenZeile + geo.wasserUnterKante + 0.4;

// ---------------------------------------------------------------- Wege --

/**
 * Eine BAHN ist eine Auswahl tragender Flaechen. Der Stamm nimmt unten
 * die Pfaehle und duckt sich unter dem Steg; die anderen Bahnen weichen an
 * genau einer Stelle davon ab. Weil sie sonst dieselben Eingaben machen,
 * beginnen ihre Folgen gleich - so wie bei einem echten Lerner, der von
 * einer archivierten Zelle aus etwas anderes probiert.
 */
const BAHNEN = {
  stamm: { ende: ENDE, nimm: (f) => f.art !== "steg" && f.name !== "bohlen-kurz" },
  bohlen: { ende: 124, nimm: (f) => f.art !== "steg" },
  steg: { ende: 168, nimm: (f) => f.name !== "bohlen-kurz" },
  weit: { ende: ENDE - 3, nimm: (f) => f.art !== "steg" && f.name !== "bohlen-kurz"
            && !(f.name === "seerose" && f.von > 214 && f.von < 232) },
};

/** Oberkante je 0,05 Kacheln, zu Stuecken gleicher Hoehe zusammengefasst. */
function profil(nimm, bis) {
  const stuecke = [];
  for (let i = 0; i * 0.05 < bis + 2; i++) {
    const x = i * 0.05;
    let oben = null;
    for (const f of geo.flaechen)
      if (nimm(f) && x >= f.von && x < f.bis && (oben === null || f.oben < oben)) oben = f.oben;
    const l = stuecke.at(-1);
    if (l && l.oben === oben) l.bis = x + 0.05;
    else stuecke.push({ von: x, bis: x + 0.05, oben });
  }
  return stuecke;
}

/** Halte an x: so viele Bilder mit diesen Tasten (Ball wegtreten, warten). */
const HALTE = [
  [5.1, "S", 14], [10.1, "S", 14], [53.8, "", 80], [64.5, "", 40],
  [40.8, "", 30], [88.5, "", 24], [126.2, "", 36], [194.5, "", 28], [233.2, "", 50],
];

function wegLaufen(bahn, kurzBei = null) {
  const { ende, nimm } = BAHNEN[bahn];
  const st = profil(nimm, ende);
  const tasten = [];        // je Bild
  const orte = [];          // je Bild {x, y, boden}
  let x = 2.5, y = geo.bodenZeile;
  const halte = HALTE.map(([hx, t, n]) => ({ hx, t, n, getan: false }));
  const geduckt = (xx) => bahn !== "steg"
    && geo.niedrig.some((n) => xx > n.von - 0.7 && xx < n.bis + 0.2);
  const bild = (t, boden) => { tasten.push(t); orte.push({ x, y, boden }); };

  const gehen = (bis) => {
    while (x < bis - 1e-9 && x < ende) {
      for (const h of halte) if (!h.getan && x >= h.hx) {
        h.getan = true; for (let i = 0; i < h.n; i++) bild(h.t, true);
      }
      x = Math.min(bis, x + LAUF / 60);
      bild(geduckt(x) ? "RD" : "R", true);
    }
  };
  /** Bogen von hier nach (x1, y1). Steigt er, wird gesprungen. */
  const bogen = (x1, y1, springen) => {
    let gipfel = springen ? Math.min(y, y1) - 0.9 : y;
    let tAuf, tAb, T;
    for (let i = 0; i < 40; i++) {
      tAuf = Math.sqrt(2 * (y - gipfel) / G);
      tAb = Math.sqrt(2 * Math.max(0, y1 - gipfel) / G);
      T = tAuf + tAb;
      if (!springen || (x1 - x) / T <= LAUF || y - gipfel >= SPRUNG_MAX) break;
      gipfel -= 0.1;
    }
    const v0 = Math.sqrt(2 * G * (y - gipfel));
    const x0 = x, y0 = y, vx = Math.min(LAUF, (x1 - x0) / Math.max(T, 1 / 60));
    const n = Math.max(1, Math.round(T * 60));
    for (let i = 1; i <= n; i++) {
      const t = i / 60;
      x = x0 + vx * t;
      y = t < tAuf ? y0 - (v0 * t - G * t * t / 2) : gipfel + G * (t - tAuf) ** 2 / 2;
      bild(springen && t < tAuf ? "RJ" : "R", false);
    }
    x = x1; y = y1;
  };

  let i = st.findIndex((s) => x >= s.von && x < s.bis);
  while (x < ende) {
    const p = st[i];
    let j = i + 1;
    while (j < st.length && st[j].oben === null) j++;
    const q = st[j];
    if (!q) { gehen(ende); break; }
    const luecke = j > i + 1;
    if (luecke || q.oben < p.oben - 0.2) {
      const ab = luecke ? p.bis - 0.25 : q.von - 0.9;
      gehen(Math.max(x, ab));
      if (x >= ende) break;
      if (luecke && kurzBei !== null && Math.abs(p.bis - kurzBei) < 0.6) {
        // Der Fehlversuch: zu kurz, mitten in die Luecke.
        bogen((p.bis + q.von) / 2, WASSER_Y, true);
        return { tasten, orte, tot: true };
      }
      bogen(q.von + Math.min(0.45, (q.bis - q.von) / 2), q.oben, true);
    } else if (q.oben > p.oben + 0.2) {
      gehen(p.bis);
      if (x >= ende) break;
      bogen(Math.min(q.bis, p.bis + 0.6), q.oben, false);
    } else {
      gehen(q.von);
    }
    i = j;
  }
  return { tasten, orte, tot: false };
}

/** Bild fuer Bild -> Abschnitte, wie im Schema. */
function verdichten(tasten, bis) {
  const folge = [];
  for (let i = 0; i < bis; i++) {
    const l = folge.at(-1);
    if (l && l.t === tasten[i]) l.n++; else folge.push({ t: tasten[i], n: 1 });
  }
  return folge;
}
const schluessel = (o) =>
  `${Math.floor(o.x)}|${Math.round(o.y * 2)}|${o.boden ? "b" : "l"}`;

// ------------------------------------------------------ Schwierigkeit --

/**
 * Wie zaeh eine Stelle fuer den erfundenen Lerner ist. Daraus folgen
 * Fundzeit, Gewaehlt und wann die Ereignisse passieren - damit die
 * Stellen, an denen viele sterben, auch die sind, an denen er lange sass.
 */
const ZAEH = [[15, 24, 3], [33, 44, 2], [54, 77, 6], [86, 95, 2], [95, 113, 8],
  [116, 138, 3], [140, 148, 3], [152, 165, 5], [194, 212, 2], [212, 232, 12],
  [232, 240, 10]];
const zaeh = (x) => 1 + ZAEH.filter(([a, b]) => x >= a && x < b)
  .reduce((s, [, , w]) => s + w, 0);
const SUMME = [];
for (let x = 0, s = 0; x <= 241; x += 0.5) { s += zaeh(x) * 0.5; SUMME.push(s); }
/** 0..1: Anteil des Laufs, nach dem die Front bei x stand. */
const frontBei = (x) => SUMME[Math.min(SUMME.length - 1, Math.max(0, Math.round(x * 2)))]
  / SUMME[Math.round(ENDE * 2)];

// ------------------------------------------------------------- Zellen --

const zellen = new Map();   // schluessel -> {folge-Bilder, d, ...}
function eintragen(weg, verspaetung) {
  for (let f = 6; f <= weg.orte.length; f += 6) {
    const o = weg.orte[f - 1];
    const k = schluessel(o);
    const d = Math.min(1, frontBei(o.x) * 0.97 + verspaetung());
    const alt = zellen.get(k);
    if (alt && alt.bilder <= f) { alt.d = Math.min(alt.d, d); continue; }
    zellen.set(k, { x: o.x, bilder: f, folge: verdichten(weg.tasten, f),
                    d: alt ? Math.min(alt.d, d) : d });
  }
}
const stamm = wegLaufen("stamm");
eintragen(stamm, () => zw(0, 0.01));
eintragen(wegLaufen("bohlen"), () => zw(0.03, 0.25));
eintragen(wegLaufen("steg"), () => zw(0.05, 0.35));
eintragen(wegLaufen("weit"), () => zw(0.02, 0.12));
// Fehlversuche, die im Wasser enden - auch sie hinterlassen Zellen.
for (const kurz of [15, 36, 95, 104.77, 140, 214, 220.5, 228.77])
  eintragen(wegLaufen("stamm", kurz), () => zw(0, 0.15));

for (const [k, z] of zellen) {
  const w = zaeh(z.x);
  const anFront = z.x > 225 ? Math.round(zw(10, 45)) : 0;
  z.gewaehlt = Math.max(1, Math.round(w * zw(0.4, 2.2))) + anFront;
  z.neuDaraus = Math.min(z.gewaehlt, Math.round(z.gewaehlt * zw(0.05, 0.4)));
  z.geprueftAnteil = Math.min(1, z.d + zw(0, 0.3));
}

// ---------------------------------------------------------- Ereignisse --

const VERSUCHE = 2400;
/**
 * Je Stelle: Bereich, Hoehe, Art, Grund, Anzahl im ganzen Lauf. Nach
 * Augenmass - Wasser dort, wo Luecken sind; Fuchs, wo Fuechse gehen;
 * "unbekannt" an Klappe und Kahn, wo eine Szene ohne Grundbuch am ehesten
 * passen muesste, weil sich dort der Boden selbst bewegt.
 */
const QUELLEN = [
  [15, 24, WASSER_Y, "tod", "wasser", 38],
  [33.5, 36.5, 10.1, "treffer", "fuchs", 12], [33.5, 36.5, 10.1, "treffer", "ball-flach", 6],
  [33.5, 36.5, 10.1, "tod", "gegner", 3],
  [36, 41, WASSER_Y, "tod", "wasser", 9],
  [41.5, 44, 13, "treffer", "fuchs", 20], [41.5, 44, 13, "treffer", "ball-flach", 9],
  [41.5, 44, 13, "treffer", "ball-flanke", 7], [41.5, 44, 13, "tod", "gegner", 6],
  [56, 62, WASSER_Y, "tod", "wasser", 25], [56, 61.5, 11.85, "steckt", "unbekannt", 6],
  [57, 61, WASSER_Y, "tod", "unbekannt", 2],
  [62, 77, WASSER_Y, "tod", "wasser", 40], [65, 75, WASSER_Y, "tod", "unbekannt", 5],
  [81.4, 81.95, 13, "steckt", "wand", 14],
  [86, 93.5, 10, "treffer", "fuchs", 11], [86, 93.5, 10, "treffer", "ball-flanke", 10],
  [86, 93.5, 10, "tod", "gegner", 4], [95, 97, WASSER_Y, "tod", "wasser", 8],
  [95, 113, WASSER_Y, "tod", "wasser", 70], [94.4, 94.9, 10, "steckt", "kante", 6],
  [128, 138, 13, "treffer", "keiler", 16], [116, 128, 13, "treffer", "fuchs", 8],
  [116, 128, 13, "treffer", "ball-flach", 5], [120, 136, 13, "tod", "gegner", 4],
  [140, 148, WASSER_Y, "tod", "wasser", 22], [146.5, 147.9, WASSER_Y + 1.5, "tod", "loch", 2],
  [154.3, 155.2, 13, "steckt", "decke", 26],
  [152, 162, 13, "treffer", "fuchs", 10], [152, 162, 13, "treffer", "ball-flach", 6],
  [163.3, 163.95, 13, "steckt", "wand", 9],
  [178, 186, WASSER_Y, "tod", "wasser", 7],
  [198, 212, 13, "treffer", "keiler", 14], [188, 200, 13, "treffer", "fuchs", 9],
  [188, 200, 13, "treffer", "ball-flanke", 4], [190, 210, 13, "tod", "gegner", 3],
  [214, 232, WASSER_Y, "tod", "wasser", 160], [213.5, 213.95, 13, "steckt", "kante", 18],
  [218, 228, WASSER_Y, "tod", "unbekannt", 4],
  [234, 239.6, 13, "treffer", "fuchs", 22], [234, 239.6, 13, "treffer", "ball-flach", 14],
  [234, 239.6, 13, "treffer", "ball-flanke", 12], [234, 239.6, 13, "tod", "gegner", 9],
  [239.45, 239.62, 13, "steckt", "wand", 55],
  // Fortschritt
  [5.6, 6.2, 13, "fortschritt", "ball-getreten", 30], [10.6, 11.2, 13, "fortschritt", "ball-getreten", 22],
  [20, 24, 12.4, "fortschritt", "ball-verloren", 5],
  [34.2, 34.6, 10.1, "fortschritt", "pokal", 2],
  [114, 114.6, 13, "fortschritt", "rettung", 40], [234, 234.6, 13, "fortschritt", "rettung", 12],
];
const stammBild = (x) => {
  const i = stamm.orte.findIndex((o) => o.x >= x);
  return i < 0 ? stamm.orte.length : i;
};
const ereignisse = [];
for (const [von, bis, y, art, grund, n] of QUELLEN) {
  for (let i = 0; i < n; i++) {
    const x = +zw(von, bis).toFixed(2);
    const yy = +(y + (art === "tod" && grund !== "gegner" ? 0 : zw(-0.02, 0.02))).toFixed(2);
    const boden = !(art === "tod" && grund !== "gegner");
    const ab = frontBei(Math.max(2, von - 1));
    // Meistens, als die Stelle die Front war; spaeter seltener (Rueckkehr).
    const anteil = Math.min(1, ab + (1 - ab) * zufall() ** 3);
    ereignisse.push({
      zelle: `${Math.floor(x)}|${Math.round(yy * 2)}|${boden ? "b" : "l"}`,
      bild: stammBild(x) + Math.round(zw(0, 240)),
      x, y: yy, art, grund,
      versuch: Math.max(1, Math.round(anteil * VERSUCHE)),
    });
  }
}
ereignisse.sort((a, b) => a.versuch - b.versuch || a.bild - b.bild);

// ------------------------------------------------------------ Schreiben --

const zweistellig = (n) => String(n).padStart(2, "0");
/** Ortszeit ohne Zone, wie im Schema ("2026-12-18T14:03:00"). */
const ortszeit = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${zweistellig(d.getMonth() + 1)}-${zweistellig(d.getDate())}`
    + `T${zweistellig(d.getHours())}:${zweistellig(d.getMinutes())}:${zweistellig(d.getSeconds())}`;
};
const DAUER = 3 * 3600 * 1000;    // der erfundene Lauf dauert drei Stunden

const arbeiterZelle = { 9410: null, 9411: null };
const arbeiterSeit = { 9410: 0, 9411: 0 };

function archivBauen(anteil, jetzt) {
  const anfang = jetzt - anteil * DAUER;
  const versuche = Math.round(anteil * VERSUCHE);
  const drin = [...zellen].filter(([, z]) => z.d <= anteil)
    .sort((a, b) => a[1].x - b[1].x);
  const zObj = {};
  for (const [k, z] of drin) zObj[k] = {
    folge: z.folge, bilder: z.bilder, gewaehlt: Math.max(1, Math.round(z.gewaehlt * anteil)),
    neuDaraus: Math.round(z.neuDaraus * anteil),
    gefunden: ortszeit(anfang + z.d * DAUER),
    geprueft: ortszeit(anfang + Math.min(anteil, z.geprueftAnteil) * DAUER),
  };
  // Bestwert: die weiteste Zelle AM BODEN - in der Luft ueber Wasser ist
  // kein Ort, an dem man "steht".
  const weiteste = drin.filter(([k]) => k.endsWith("|b")).at(-1);
  const [bk, bz] = weiteste;
  const amEnde = anteil >= 0.999;
  const bestwert = { x: +Math.min(bz.x, ENDE).toFixed(2), zelle: bk,
    ende: amEnde ? "steckt" : "tod", grund: amEnde ? "wand" : "wasser" };

  // Zwei Arbeiter: einer an der Front, einer ein Stueck davor. Sie
  // wechseln die Zelle nicht in jedem Durchgang - sonst saehe "seit"
  // immer frisch aus, und die Anzeige "steht seit" waere nie zu pruefen.
  const vorn = drin.filter(([k]) => k.endsWith("|b")).slice(-6);
  const mitte = drin.filter(([, z]) => z.x > bz.x - 18 && z.x < bz.x - 8);
  for (const [port, aus] of [[9410, vorn], [9411, mitte.length ? mitte : vorn]]) {
    if (!arbeiterZelle[port] || zufall() < 0.3 || !zObj[arbeiterZelle[port]]) {
      arbeiterZelle[port] = aus[Math.floor(zufall() * aus.length)][0];
      arbeiterSeit[port] = jetzt - Math.round(zw(1, 20)) * 1000;
    }
  }
  const laeuft = !FERTIG;

  return {
    beispiel: true,
    hinweis: "ERFUNDENE DATEN aus werkzeug/archiv-beispiel.mjs - zum Bauen von "
      + "Bericht und Lernkarte, keine Aussage ueber das Level. Die Wege liegen auf "
      + "den echten Oberkanten, Tode und Gewaehlt sind nach Augenmass. "
      + "ereignisZaehler steht nur drin, damit der Pfad dafuer geprueft wird.",
    level: "probe",
    levelPruefsumme: "beispiel",
    persona: "durchkommer",
    startwert: 7,
    startKachel: 2,
    stand: ortszeit(jetzt),
    laeuft,
    versuche,
    zellen: zObj,
    ereignisse: ereignisse.filter((e) => e.versuch <= versuche).slice(-5000),
    ereignisZaehler: {
      "15|27|l": { "tod:wasser": 41 },
      "16|25|b": { "steckt:kante": 3 },
      "42|26|b": { "treffer:fuchs": 12, "tod:gegner": 2 },
    },
    bestwert,
    veraendert: [
      { zelle: "47|24|b", war: "erreicht", ist: "nicht mehr",
        erkannt: ortszeit(anfang + 0.02 * DAUER).slice(0, 10) },
    ],
    arbeiter: laeuft ? [9410, 9411].map((port) => ({
      port, zelle: arbeiterZelle[port], seit: ortszeit(arbeiterSeit[port]) })) : [],
  };
}

/**
 * Eine Zelle, ein Ereignis je Zeile. Voll eingerueckt waren es 1,7 MB, weil
 * jeder Abschnitt einer Folge vier Zeilen bekam - so ist die Datei kleiner
 * und in einem Diff noch lesbar.
 */
function jsonZeilen(a) {
  const teile = Object.entries(a).map(([k, v]) => {
    if (k === "zellen") return `"zellen": {\n` + Object.entries(v)
      .map(([zk, z]) => `  ${JSON.stringify(zk)}: ${JSON.stringify(z)}`).join(",\n") + "\n }";
    if (Array.isArray(v) && v.length && typeof v[0] === "object")
      return `${JSON.stringify(k)}: [\n` + v.map((e) => "  " + JSON.stringify(e)).join(",\n") + "\n ]";
    return `${JSON.stringify(k)}: ${JSON.stringify(v)}`;
  });
  return "{\n " + teile.join(",\n ") + "\n}\n";
}

/** Atomar, wie es das Schema verlangt: erst .tmp, dann umbenennen. */
function schreiben(archiv) {
  mkdirSync(dirname(ZIEL), { recursive: true });
  const tmp = ZIEL + ".tmp";
  writeFileSync(tmp, jsonZeilen(archiv));
  // Unter Windows kann das Umbenennen scheitern, solange ein Leser die
  // Datei gerade offen hat. Dann kurz warten statt abbrechen.
  for (let i = 0; ; i++) {
    try { renameSync(tmp, ZIEL); return; }
    catch (f) { if (i > 20) throw f; const t = Date.now(); while (Date.now() - t < 25); }
  }
}

const zeile = (a) => `${a.stand}  Versuch ${a.versuche}  ${Object.keys(a.zellen).length} Zellen  `
  + `${a.ereignisse.length} Ereignisse  Bestwert ${a.bestwert.x}`;

if (!LAUFEN) {
  const a = archivBauen(ANTEIL, Date.now() - ALT * 1000);
  schreiben(a);
  console.log(`${ZIEL}\n${zeile(a)}`);
} else {
  let anteil = ANTEIL;
  console.log(`Schreibe alle 2 s nach ${ZIEL} - Abbruch mit Strg+C `
    + `(danach veraltet die Datei wie bei einem haengenden Lerner).`);
  const takt = () => {
    const a = archivBauen(anteil, Date.now());
    schreiben(a);
    console.log(zeile(a));
    anteil = Math.min(1, anteil + 0.008);
  };
  takt();
  setInterval(takt, 2000);
}
