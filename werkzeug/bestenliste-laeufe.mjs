/**
 * LAEUFE FUER DIE BESTENLISTE AUS DEN GELERNTEN WEGEN (ADR 0060) - nur als Modul.
 *
 * Die Pruefwerkzeuge brauchen echte Laeufe, die durchs Tor gehen, und
 * gefaelschte, die es nicht duerfen. Echte gibt es im Repo genug: die Zielwege
 * des Lerners (probe/<level>-archiv-<persona>.json) und die festen Folgen zu
 * zweit (probe/<level>-zuzweit.json). Beide spielen im festen Takt (1/60 s je
 * Bild) vom Levelanfang; hier werden sie in das Format aus src/logik/lauf.ts
 * gebracht - mit genau so vielen Bildern, wie der Weg bis zum Tor braucht.
 *
 *   laufAusArchiv(level, persona)   Zielweg des Lerners, allein
 *   laufAusZuzweit(level)           feste Folge zu zweit
 *   fernLaufAus(level)              dieselbe Folge zu zweit als Aufzeichnung von
 *                                   "Online zu zweit" (fern-lauf, ADR 0058) - so,
 *                                   wie Gleichlauf.aufzeichnung sie schreibt
 *   faelschungen(lauf)              dieselben Daten, je einmal verfaelscht
 *
 * Die Zahl der Bilder bis zum Tor steht im Archiv (`ziel.bilder`, zu zweit
 * `ergebnis.bilder`). Ist der Weg laenger als das (die Folge zu zweit laeuft
 * ueber das Tor hinaus), wird gekuerzt.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { folgenAufloesen, ORT } from "./lern-level.mjs";

const modul = (pfad) => import(pathToFileURL(join(ORT, ...pfad.split("/"))).href);
const LAUF = await modul("src/logik/lauf.ts");
const { alsByte } = await modul("src/logik/eingabe.ts");
const { tastenAus, folgeLeser } = await modul("src/spiel/bot-folge.ts");
const { levelPruefsumme } = await modul("src/logik/level-pruefsumme.ts");
const { levelEintrag } = await modul("src/logik/level-liste.ts");
const { bildZeichen } = await modul("src/logik/fern.ts");

export { LAUF };

/** Die Pruefsumme der Leveldaten, wie das Spiel sie rechnet. */
export const levelSumme = (level) => levelPruefsumme(levelEintrag(level).daten);

/** Eine Folge (`[{t, n}]`) als Masken, `bilder` lang. */
function masken(folge, spieler, bilder) {
  const lesen = folgeLeser(folge), m = new Uint8Array(bilder * spieler);
  for (let i = 0; i < bilder; i++) {
    const t = lesen(i);
    m[i * spieler] = alsByte(t);
    if (spieler === 2) m[i * spieler + 1] = alsByte(t.zwei ?? tastenAus(""));
  }
  return m;
}

export function laufAusArchiv(level, persona = "durchkommer", { bau = "werkzeug" } = {}) {
  const a = folgenAufloesen(JSON.parse(readFileSync(join(ORT, "probe", `${level}-archiv-${persona}.json`), "utf8")));
  if (!a.ziel?.folge) throw new Error(`${level}/${persona}: kein Zielweg im Archiv`);
  if (a.startKachel != null) throw new Error(`${level}/${persona}: Zielweg beginnt nicht am Levelanfang`);
  return LAUF.laufBauen({ bau, level, levelPruefsumme: levelSumme(level), spieler: 1, startwert: a.startwert,
                          physikRest: 0, masken: masken(a.ziel.folge, 1, a.ziel.bilder), deltaMs: null });
}

/**
 * Ein Lauf von vor ADR 0082: der alte Zielweg von probe/durchkommer, der Springen
 * ueber Landungen haelt, ohne Feld `regel` - so, wie ein Geraet mit altem Stand ihn
 * einreicht. Nach Regelfassung 1 geschafft in 4423 Bildern, nach Fassung 2 nicht.
 */
export function laufNachRegel1({ bau = "alt" } = {}) {
  const z = JSON.parse(readFileSync(join(ORT, "probe", "regel1-probe-durchkommer.json"), "utf8"));
  const l = LAUF.laufBauen({ bau, level: z.level, levelPruefsumme: levelSumme(z.level), spieler: 1, startwert: z.startwert,
                             physikRest: 0, masken: masken(z.folge, 1, z.bilder), deltaMs: null });
  delete l.regel;
  return l;
}

export function laufAusZuzweit(level, { bau = "werkzeug" } = {}) {
  const z = JSON.parse(readFileSync(join(ORT, "probe", `${level}-zuzweit.json`), "utf8"));
  return LAUF.laufBauen({ bau, level, levelPruefsumme: levelSumme(level), spieler: 2, startwert: z.startwert,
                          physikRest: 0, masken: masken(z.folge, 2, z.ergebnis.bilder), deltaMs: null });
}

/**
 * Eine feste Folge zu zweit als `fern-lauf` (probe/archiv-schema.md, Abschnitt 5):
 * Tasten je Bild ueber `bildZeichen` verdichtet wie in `Gleichlauf.aufzeichnung`,
 * bis einschliesslich des Bildes am Tor. Online laeuft dieselbe Folge bitgleich
 * (werkzeug/fern-pruefen.mjs, Lauf "schleuse").
 */
export function fernLaufAus(level, { bau = "werkzeug", platz = 0 } = {}) {
  const z = JSON.parse(readFileSync(join(ORT, "probe", `${level}-zuzweit.json`), "utf8"));
  const m = masken(z.folge, 2, z.ergebnis.bilder), folge = [];
  for (let i = 0; i < z.ergebnis.bilder; i++) {
    const t = bildZeichen(m[i * 2], m[i * 2 + 1]), letzter = folge[folge.length - 1];
    if (letzter && letzter.t === t) letzter.n++;
    else folge.push({ t, n: 1 });
  }
  return {
    art: "fern-lauf", version: 1, level, levelPruefsumme: levelSumme(level), spieler: 2, startwert: z.startwert,
    bau, verzoegerung: 4, platz,
    ergebnis: { ende: "geschafft", bilder: z.ergebnis.bilder, endPruefsumme: z.ergebnis.endPruefsumme ?? "",
                pruefsummen: [], allein: null, neuSynchronisiert: 0 },
    folge,
  };
}

/**
 * Ein Lauf im Takt "mensch" aus einem festen: dieselben Tasten, aber jedes
 * Bild mit der Laenge aus `laengen(i)`. Fuer die Form- und Rechenpruefung -
 * durchs Tor kommt er nur, wenn die Laengen 1/60 s sind (dann ist es derselbe Lauf).
 */
export function alsMensch(lauf, laengen = () => LAUF.FEST_MS) {
  const d = LAUF.laufPruefen(lauf);
  if (!d.ok) throw new Error(`Lauf ungueltig: ${d.fehler}`);
  const ms = Float64Array.from({ length: lauf.bilder }, (_, i) => laengen(i));
  return { ...lauf, takt: "mensch", deltaMs: LAUF.zahlenAus(ms) };
}

/**
 * Dieselben Daten, je einmal verfaelscht - was ein Betrueger versuchen koennte.
 * Jede Faelschung nennt, was der Dienst daraus machen muss: Status und Grund,
 * beim ersten (nur die Angaben des Geraets geaendert) die Zeit, die eingetragen wird.
 */
export function faelschungen(lauf) {
  const d = LAUF.laufPruefen(lauf);
  if (!d.ok) throw new Error(`Lauf ungueltig: ${d.fehler}`);
  const m = Uint8Array.from(d.daten.masken);
  const kopie = (aenderung) => ({ ...lauf, ...aenderung });
  const mitMasken = (f) => { const x = Uint8Array.from(m); f(x); return kopie({ eingaben: LAUF.base64Aus(x) }); };
  const sp = lauf.spieler;
  // Ab einem Viertel des Wegs nichts mehr druecken: Der Wolf bleibt stehen.
  const ab = Math.floor(lauf.bilder / 4);
  return [
    { name: "Zeit vom Geraet halbiert", lauf: kopie({ geraet: { rang: "platin", baelle: 99, zeitMs: Math.round(d.daten.zeitMs / 2) } }),
      erwartet: { status: "eingetragen", zeitMs: d.daten.zeitMs } },
    { name: "Eingaben ab einem Viertel geleert", lauf: mitMasken((x) => x.fill(0, ab * sp)), erwartet: { status: "abgelehnt", grund: "nicht-geschafft" } },
    { name: "jede zweite Sekunde ohne Sprung", lauf: mitMasken((x) => { for (let i = 0; i < lauf.bilder; i++) if (Math.floor(i / 60) % 2) x[i * sp] &= ~4; }),
      erwartet: { status: "abgelehnt", grund: "nicht-geschafft" } },
    { name: "200 Bilder am Ende abgeschnitten", lauf: kopie({ bilder: lauf.bilder - 200, eingaben: LAUF.base64Aus(m.subarray(0, (lauf.bilder - 200) * sp)) }),
      erwartet: { status: "abgelehnt", grund: "nicht-geschafft" } },
    { name: "60 leere Bilder angehaengt", lauf: kopie({ bilder: lauf.bilder + 60, eingaben: LAUF.base64Aus(Uint8Array.from([...m, ...new Uint8Array(60 * sp)])) }),
      erwartet: { status: "abgelehnt", grund: "laenge" } },
    { name: "falsche Leveldaten-Pruefsumme", lauf: kopie({ levelPruefsumme: "00000000" }), erwartet: { status: "abgelehnt", grund: "leveldaten" } },
    { name: "Takt mensch mit halb so langen Bildern", lauf: alsMensch(lauf, () => LAUF.FEST_MS / 2), erwartet: { status: "abgelehnt", grund: "nicht-geschafft" } },
  ];
}
