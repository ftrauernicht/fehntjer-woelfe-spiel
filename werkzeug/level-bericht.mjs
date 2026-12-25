#!/usr/bin/env node
/**
 * DER ENTWURFSBERICHT EINES LEVELS - je Luecke eine Zahl.
 *
 * Aufruf: level-bericht.mjs [szene] [vonKachel] [bisKachel]
 *         z.B. level-bericht.mjs probe 0 320
 *
 * WOFUER DAS DA IST
 *
 * Nicht "schafft der Bot das Level". Ein Bot, der nur reagiert, misst
 * immer sich selbst: Am 16.12.2026 meldete er fuer Kachel 183 "unmoeglich"
 * (Spielraum in Wahrheit unbegrenzt) und fuer 52-70 nur 13-38 Prozent
 * (Spielraum in Wahrheit 483 ms). Zweimal fast eine Empfehlung, ein
 * gesundes Level kaputtzuaendern.
 *
 * Darum wird hier NICHT gefragt, ob jemand klug genug ist, sondern wie eng
 * eine Luecke ueberhaupt ist. Abgespielt wird eine feste Tastenfolge, und
 * gemessen wird, wie weit man den entscheidenden Druck verschieben darf,
 * bevor es bricht.
 *
 * DIE ZAHL UND WAS SIE BEDEUTET
 *
 *   unter  60 ms   SEHR ENG   Glueckssache, auch fuer Geuebte
 *      60-120 ms   ENG        fuer Geuebte, nicht fuer Gelegenheitsspieler
 *     120-400 ms   GUT        spuerbar, aber fair
 *     ueber 400 ms LASCH      niemand merkt, dass da eine Huerde war
 *
 * Menschliche Reaktionszeiten liegen bei 0,2 bis 0,3 s, aber ein geprobter
 * Sprung ist keine Reaktion - deshalb sind 100 ms treffbar.
 *
 * Gemessen wird das laengste ZUSAMMENHAENGENDE Stueck. Ein Fenster von
 * "200 ms mit 14 Loechern" ist kein Fenster, sondern ein Kamm - wer darin
 * danebengreift, faellt. Erst der zusammenhaengende Teil sagt, was man
 * wirklich treffen kann.
 *
 * GENERATIONEN
 *
 * Findet eine Generation keine Folge, kommt die naechste mit groesserem
 * Vorrat. Erst dann heisst es "geht nicht":
 *
 *   0  gar nicht springen, nur laufen. Liegt der naechste Tritt TIEFER,
 *      traegt der Lauf oft ueber die Luecke, und sie ist gar keine Huerde.
 *      Diese Generation fehlte zuerst - dadurch wurde bei Luecke 61,73-63
 *      "25 ms, SEHR ENG" gemeldet, obwohl bloszes Rechtslaufen genuegt.
 *      Gemessen worden war, wann ein Sprung nicht STOERT.
 *   1  ein Sprung
 *   2  zwei Spruenge
 *   3  drei Spruenge
 *   4  erst zurueck, dann Anlauf (mehr Tempo an der Kante)
 *   5  warten statt springen (an einer hoeheren Stufe anstossen)
 *   6  fragen - ein Modell bekommt Gelaende, Regeln und die gescheiterten
 *      Versuche und schlaegt einen ANDEREN ANSATZ vor, keinen anderen
 *      Zeitpunkt. Siehe luecke-fragen.mjs. Ohne ANTHROPIC_API_KEY wird die
 *      Frage nur abgelegt und beim naechsten Lauf die Antwort gelesen.
 *
 * Bleibt es dabei, ist die Luecke ein Entwurfsfehler - oder sie verlangt
 * etwas, das in diesem Vorrat nicht vorkommt. Dann gehoert sie angesehen.
 */
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";
import { frageBauen, fragenPerApi, frageAblegen, antwortLesen }
  from "./luecke-fragen.mjs";

/** Stellungen zaehlen nur die, die keine Schalter sind. */
const ARG = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const LEVEL = ARG[0] ?? "probe";
/** Die Spielszene heisst immer so, egal welches Level laeuft (ADR 0033). */
const SZENE = "probe";
/**
 * SICHTBAR IST DER STANDARD.
 *
 * Nicht zur Unterhaltung: Wenn das Werkzeug irgendwo haengt und die Ausgabe
 * es nicht verraet, soll man es SEHEN koennen. Kopflos nur auf Verlangen.
 */
const SICHTBAR = !process.argv.includes("--kopflos");
/**
 * Hoechstzeit je Luecke. Laeuft eine laenger, wird sie abgebrochen und als
 * abgebrochen GEMELDET - ein Werkzeug, das stumm haengt, ist schlimmer als
 * eines, das aufgibt und sagt warum.
 */
const FRIST_JE_LUECKE = 180_000;
const VON = Number(ARG[1] ?? 0);
const BIS = Number(ARG[2] ?? 320);
/** Eigener Port, damit zwei Messungen nebeneinander laufen koennen. */
const PORT = Number(schalter("--port", 9344));
/** Mit --nicht-speichern bleibt das Gedaechtnis unveraendert (fuer Vergleiche). */
const SPEICHERN = !process.argv.includes("--nicht-speichern");
const HALTEN = 0.22;

/** Die Schwellen aus dem Kopf dieser Datei, an einer Stelle. */
function urteilen(ms) {
  return ms < 60 ? "SEHR ENG" : ms < 120 ? "ENG" : ms < 400 ? "GUT" : "LASCH";
}

const { werten, schliessen } = await messChrome({ level: LEVEL, port: PORT, sichtbar: SICHTBAR });

try {
  const koerper = await werten(`(() => {
    const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
    const K = 48;
    return s.botWelt().statisch.filter(b => b.enable).map(b => ({
      von: +(b.x / K).toFixed(2), bis: +((b.x + b.width) / K).toFixed(2),
      zeile: +(b.y / K).toFixed(2),
    })).sort((a, b) => a.von - b.von);
  })()`);

  // --- Luecken finden: Stellen, an denen gar kein Koerper mehr liegt.
  const luecken = [];
  let rand = null;
  for (const b of koerper) {
    if (b.bis < VON || b.von > BIS) continue;
    if (rand !== null && b.von - rand > 0.3)
      luecken.push({ von: +rand.toFixed(2), bis: +b.von.toFixed(2),
                     breite: +(b.von - rand).toFixed(2) });
    if (rand === null || b.bis > rand) rand = b.bis;
  }

  /**
   * Der Anlauf muss auf FESTEM BODEN beginnen.
   *
   * Vorher wurde blind "fuenf Kacheln vorher" genommen - und der Punkt lag
   * dann selbst in einer Luecke. Dann faellt er sofort, und die Luecke galt
   * als unpassierbar, obwohl eine breitere danebenliegende durchging. Genau
   * so entsteht ein Werkzeug, dem man nicht glauben kann.
   */
  const bodenVor = (x, abstand) => {
    /**
     * Gesucht ist der Tritt, AN DEM DIESE LUECKE ANFAENGT - nicht
     * irgendeiner fuenf Kacheln weiter hinten. Lag der Startpunkt vor
     * einer FRUEHEREN Luecke, musste der Versuch erst die ueberqueren:
     * Bei Luecke 20,6-21,5 endeten die Fehlschlaege dadurch bei 15,9, und
     * gemessen wurde die Luecke davor. Jede Luecke fuer sich heisst: der
     * Anlauf beginnt auf ihrem eigenen Tritt.
     */
    const eigen = koerper.filter((b) => Math.abs(b.bis - x) < 0.02
                                     && b.bis - b.von >= 0.8)
                         .sort((a, b) => a.von - b.von)[0];
    if (eigen) {
      const stelle = Math.max(eigen.von + 0.4, Math.min(x - abstand, eigen.bis - 0.4));
      return +stelle.toFixed(2);
    }
    // Kein eigener Tritt (etwa am Levelanfang) - dann der naechstbeste.
    const ziel = x - abstand;
    let beste = null;
    for (const b of koerper) {
      if (b.bis > x + 0.01) continue;
      if (b.bis - b.von < 0.8) continue;
      const stelle = Math.min(Math.max(ziel, b.von + 0.4), b.bis - 0.4);
      if (beste === null || Math.abs(stelle - ziel) < Math.abs(beste - ziel))
        beste = stelle;
    }
    return beste === null ? ziel : +beste.toFixed(2);
  };

  /**
   * In Haeppchen fahren. Eine einzelne Auswertung mit ueber hundert
   * Ergebnissen kam als `undefined` zurueck und riss den ganzen Lauf ab -
   * ein Werkzeug, dem man glauben soll, darf nicht an der Reihenlaenge
   * scheitern.
   */
  const inHaeppchen = async (liste, f) => {
    const aus = [];
    for (let i = 0; i < liste.length; i += 25) {
      const teil = await f(liste.slice(i, i + 25));
      if (!Array.isArray(teil))
        throw new Error(`Messung lieferte nichts fuer Haeppchen ab ${i}`);
      aus.push(...teil);
    }
    return aus;
  };

  const fahrenTeil = (folgen, start, ziel, sek) => werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
    const aus = [];
    for (const f of ${JSON.stringify(folgen)}) {
      const schritte = [];
      if (f.zurueck) {
        schritte.push({ ab: 0, tasten: ["links"] });
        schritte.push({ ab: f.zurueck, tasten: ["rechts"] });
      } else {
        schritte.push({ ab: 0, tasten: ["rechts"] });
      }
      for (const t of f.drucke) {
        schritte.push({ ab: t, tasten: ["rechts", "springen"] });
        schritte.push({ ab: +(t + ${HALTEN}).toFixed(3), tasten: ["rechts"] });
      }
      const e = await s.botDrehbuch(${start}, schritte, ${sek}, ${ziel});
      aus.push({ f, ende: e.ende, weit: e.weitestens, landungen: e.landungen });
    }
    return aus;
  })()`, 120_000);

  const fahren = (folgen, start, ziel, sek) =>
    inHaeppchen(folgen, (t) => fahrenTeil(t, start, ziel, sek));

  /** Fertige Schrittlisten fahren - so kommen die Vorschlaege aus Gen 6. */
  const fahrenRoh = (listen, start, ziel, sek) => werten(`(async () => {
    const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
    const aus = [];
    for (const schritte of ${JSON.stringify(listen)}) {
      const e = await s.botDrehbuch(${start}, schritte, ${sek}, ${ziel});
      aus.push({ schritte, ende: e.ende, weit: e.weitestens,
                 landungen: e.landungen });
    }
    return aus;
  })()`);

  const reihe = (a, b, s) => { const r = [];
    for (let t = a; t <= b + 1e-9; t += s) r.push(+t.toFixed(4)); return r; };

  /**
   * Die Spielregeln aus dem Spiel lesen, nicht abschreiben. Eine Frage mit
   * veralteten Zahlen bekommt eine Antwort, die nicht zum Spiel passt.
   */
  const regeln = await werten(`(() => {
    const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
    const w = s.botWelt(); const K = 48;
    return {
      tempo: +(430 / K).toFixed(2),
      sprungHoehe: 3, sprungZeit: 0.38, puffer: 0.12, kojote: 0.10,
      halten: ${HALTEN},
      baelle: (w.baelle ?? []).map(b => +(b.x / K).toFixed(1)),
    };
  })()`);

  /**
   * DAS GEDAECHTNIS - und wofuer es NICHT gut ist.
   *
   * Gespeichert wird je Luecke die Folge, die beim letzten Mal durchkam.
   * Sie ersetzt die SUCHE (Generation 0 bis 6), nicht die MESSUNG: Der
   * Spielraum wird danach genauso fein ausgerastert wie ohne Gedaechtnis,
   * sonst stuende am Ende eine Aussage ohne Zahl - schneller, aber leerer.
   *
   * Der eigentliche Gewinn ist nicht das Tempo, sondern dies: Wenn eine
   * Folge, die gestern durchkam, heute scheitert, hat sich an GENAU DIESER
   * Stelle etwas geaendert. Das Werkzeug sagt dann, welche Luecke die
   * Leveländerung getroffen hat - und rastert sie neu.
   */
  const GEDAECHTNIS = process.argv.includes("--ohne-gedaechtnis") ? {} : (() => {
    const pf = `probe/${SZENE}-abschnitte.json`;
    if (!existsSync(pf)) return {};
    try {
      const alt = JSON.parse(readFileSync(pf, "utf8"));
      const m = {};
      for (const e of alt.luecken ?? [])
        if (e.geht && e.folge) m[e.von.toFixed(2)] =
          { drucke: e.folge, zurueck: e.zurueck ?? 0, urteil: e.urteil,
            ms: e.spielraumMs };
      return m;
    } catch { return {}; }
  })();
  const merk = Object.keys(GEDAECHTNIS).length;
  if (merk) console.log(`Gedaechtnis: ${merk} Luecken mit bekannter Folge.`);

  console.log(`${luecken.length} Luecken zwischen Kachel ${VON} und ${BIS}.\n`);
  const ergebnisse = [];
  let ausGedaechtnis = 0, neuGesucht = 0;

  for (const l of luecken) {
    const start = bodenVor(l.von, 5);
    /**
     * DAS ZIEL IST DAS SICHERE STEHEN AUF DEM NAECHSTEN TRITT - nicht
     * "zwei Kacheln weiter".
     *
     * Vorher war es `bis + 2`, und das lag bei Luecke 61,73-63 schon
     * hinter der NAECHSTEN Stufe. Gemessen wurde damit ein Sprung ueber
     * zwei Huerden (25 ms Spielraum) statt ueber diese eine. Jede Luecke
     * muss fuer sich messbar sein, sonst sagt die Zahl nichts darueber,
     * was man an DIESER Stelle aendern muesste.
     */
    const danach = koerper.filter((b) => b.von >= l.bis - 0.01)
                          .sort((a, b) => a.von - b.von)[0];
    const ziel = danach
      ? +Math.min(l.bis + 1.0, Math.max(l.bis + 0.3, danach.bis - 0.2)).toFixed(2)
      : Math.ceil(l.bis) + 2;
    const sek = Math.max(3.5, (ziel - start) / 5 + 2);
    /**
     * FRISCHES LEVEL JE LUECKE.
     *
     * Sonst wandert der Zustand mit: weggetretene Baelle, verschobene
     * Gegner, Klappen. Dieselbe Luecke ergab dadurch einmal "kein Sprung
     * noetig" und im Gesamtlauf "25 ms, sehr eng" - zwei Messungen, die
     * sich widersprechen, und keine davon falsch. Ein Werkzeug, das man
     * zweimal fragen kann und zwei Antworten bekommt, taugt nichts.
     */
    await werten(`(async () => {
      const s = globalThis.messhaken.scene.getScene(${JSON.stringify(SZENE)});
      s.messungAnkuendigen(7);   // fester Zufall, Schleife schlaeft ab create()
      s.scene.restart();
      await new Promise(r => setTimeout(r, 700));
      return true;
    })()`);
    const anlauf = +(l.von - start).toFixed(2);
    process.stdout.write(`Luecke ${l.von}-${l.bis} (${l.breite}, `
      + `${anlauf} Anlauf ab ${start}) ... `);

    let treffer = null, gen = 0, folge = null;
    const gescheitert = [];
    const angefangen = Date.now();

    /**
     * STARTPROBE - traegt der Boden, und kommt er vom Fleck?
     *
     * Der haeufigste stille Fehler dieses Werkzeugs war, von einem Punkt zu
     * messen, an dem die Figur gar nicht steht: Dann scheitern 100 Versuche
     * aus demselben Grund, und am Ende steht eine plausible Zahl, die
     * nichts bedeutet. Das faellt von aussen nur auf, wenn jemand zusieht -
     * also prueft das Werkzeug es jetzt selbst und sagt es laut.
     */
    const probe = await fahren([{ drucke: [], zurueck: 0 }], start,
                               start + 200, 1.6);
    const gelaufen = +(((probe[0]?.weit ?? start) - start)).toFixed(2);
    if (gelaufen < 0.3) {
      console.log(`STARTPUNKT TRAEGT NICHT - bei ${start} kommt die Figur `
        + `nur ${gelaufen} Kacheln weit. Hier wird NICHT gemessen.`);
      ergebnisse.push({ ...l, geht: false, start, ziel, anlauf,
                        fehler: "Startpunkt traegt nicht",
                        gelaufenAbStart: gelaufen });
      continue;
    }

    // Zuerst das Gedaechtnis: klappt die Folge von letztem Mal noch?
    const bekannt = GEDAECHTNIS[l.von.toFixed(2)];
    let gedaechtnisBrach = false;
    if (bekannt) {
      const pr = await fahren([{ drucke: bekannt.drucke,
                                 zurueck: bekannt.zurueck }], start, ziel, sek + 1);
      if (pr[0]?.ende === "geschafft") {
        treffer = pr[0]; folge = { drucke: bekannt.drucke,
                                   zurueck: bekannt.zurueck };
        gen = "Gedaechtnis"; ausGedaechtnis++;
        process.stdout.write("aus dem Gedaechtnis ... ");
      } else {
        gedaechtnisBrach = true;
        process.stdout.write("GEAENDERT (alte Folge faellt durch) - suche neu ... ");
      }
    }

    // Generation 0: nur laufen. Wer hier durchkommt, hat keine Huerde vor sich.
    const ohne = await fahren([{ drucke: [], zurueck: 0 }], start, ziel, sek);
    if (ohne[0]?.ende === "geschafft") {
      console.log("KEIN SPRUNG NOETIG - blosses Laufen traegt hinueber");
      ergebnisse.push({ ...l, geht: true, start, ziel, anlauf, generation: 0,
                        spruenge: 0, spielraumMs: null, urteil: "KEINE HUERDE",
                        hinweis: "Der naechste Tritt liegt tief genug, dass "
                          + "der Lauf allein hinuebertraegt." });
      continue;
    }
    // Generationen 1 bis 3: ein, zwei, drei Spruenge.
    let abgebrochen = false;
    for (let n = 1; n <= 3 && !treffer; n++) {
      if (Date.now() - angefangen > FRIST_JE_LUECKE) { abgebrochen = true; break; }
      gen = n;
      const vorher = folge?.drucke ?? [];
      const ab = n === 1 ? 0 : vorher[vorher.length - 1] + 0.08;
      const kand = reihe(ab, ab + 1.1, 1 / 30)
        .map((t) => ({ drucke: [...vorher, t], zurueck: 0 }));
      process.stdout.write(`[Gen ${n}: ${kand.length} Folgen] `);
      const a = await fahren(kand, start, ziel, sek);
      /**
       * NICHT a.sort() - das sortiert a SELBST um.
       *
       * Danach stand `a` nicht mehr in der Reihenfolge der Absprungzeiten,
       * sondern nach Flugweite. Die Wahl der Folge weiter unten griff
       * damit in eine umsortierte Liste und traf nicht die mittlere
       * ABSPRUNGZEIT, sondern die mittlere FLUGWEITE - etwas voellig
       * anderes, und still falsch.
       */
      for (const x of [...a].sort((p, q) => q.weit - p.weit).slice(0, 4))
        gescheitert.push({ drucke: x.f.drucke, ende: x.ende, weit: x.weit,
                           landungen: x.landungen });
      const gut = a.filter((x) => x.ende === "geschafft");
      if (gut.length) {
        treffer = gut;
        /**
         * DIE MITTE DES BREITESTEN PLATEAUS, nicht die Mitte aller Treffer.
         *
         * Wenn von 34 Absprungzeiten eine einzelne frueh traegt und
         * danach ein breites Band, dann liegt die Mitte ALLER Treffer
         * irgendwo dazwischen - moeglicherweise auf der einsamen Insel.
         * Der Feinraster misst dann den Spielraum dieser Insel und meldet
         * "SEHR ENG", obwohl zwei Kacheln weiter ein bequemer Weg liegt.
         * Genau dieser Fehler fuehrte bei Kachel 183 zu "unmoeglich":
         * aus EINEM Ansatz auf die Stelle geschlossen.
         */
        let bL = 0, bAb = 0, lf = 0;
        for (let m = 0; m < a.length; m++) {
          if (a[m].ende === "geschafft") {
            lf++; if (lf > bL) { bL = lf; bAb = m - lf + 1; }
          } else lf = 0;
        }
        folge = a[bAb + Math.floor(bL / 2)].f;
        if (bL < gut.length)
          process.stdout.write(`(Plateau ${bL} von ${gut.length} Treffern) `);
        break;
      }
      /**
       * Angeknuepft wird an den Versuch, der am weitesten GELANDET ist -
       * nicht an den, der am weitesten FLOG. Wer im Sturz noch zwei
       * Kacheln weit treibt, kam nicht weiter, er fiel nur schraeger.
       * Auf so einem Versuch baut der naechste Sprung ins Leere auf.
       */
      const mitLandung = a.filter((x) => x.landungen.length
                                      && x.landungen[x.landungen.length - 1] > l.von);
      const weiter = (mitLandung.length ? mitLandung : a).sort((x, y) => {
        const lx = x.landungen[x.landungen.length - 1] ?? -1;
        const ly = y.landungen[y.landungen.length - 1] ?? -1;
        return ly - lx || y.weit - x.weit;
      })[0];
      if (!weiter || weiter.weit <= l.von - 1.5) break;
      folge = weiter.f;
    }
    // Generation 4: erst zurueck fuer mehr Anlauf.
    if (!treffer && !abgebrochen
        && Date.now() - angefangen < FRIST_JE_LUECKE) {
      gen = 4;
      const kand = [];
      for (const z of [0.2, 0.4, 0.6])
        for (const t of reihe(z + 0.1, z + 1.2, 1 / 30))
          kand.push({ drucke: [t], zurueck: z });
      const a = await fahren(kand, start, ziel, sek + 1);
      const gut = a.filter((x) => x.ende === "geschafft");
      if (gut.length) { treffer = gut; folge = gut[Math.floor(gut.length / 2)].f; }
    }
    // Generation 5: gar nicht springen, sondern anstossen und dann springen.
    if (!treffer && !abgebrochen
        && Date.now() - angefangen < FRIST_JE_LUECKE) {
      gen = 5;
      const kand = reihe(0.4, 2.4, 1 / 20).map((t) => ({ drucke: [t], zurueck: 0 }));
      const a = await fahren(kand, start, ziel, sek + 2);
      const gut = a.filter((x) => x.ende === "geschafft");
      if (gut.length) { treffer = gut; folge = gut[Math.floor(gut.length / 2)].f; }
    }

    /**
     * GENERATION 6: fragen statt weiter rastern.
     *
     * Fuenf Generationen haben nur ZEITPUNKTE verstellt. Was hier fehlt,
     * ist meist ein anderer Ansatz - und den schlaegt ein Modell vor.
     */
    let ueberlegung = "";
    if (abgebrochen) {
      const dauer = Math.round((Date.now() - angefangen) / 1000);
      console.log(`ABGEBROCHEN nach ${dauer} s - Frist je Luecke `
        + `(${FRIST_JE_LUECKE / 1000} s) ueberschritten. Keine Aussage.`);
      ergebnisse.push({ ...l, geht: false, start, ziel, anlauf,
                        fehler: `abgebrochen nach ${dauer} s` });
      continue;
    }
    if (!treffer) {
      gen = 6;
      const nah = koerper.filter((b) => b.bis > l.von - 8 && b.von < l.bis + 8);
      const frage = frageBauen({
        luecke: l, gelaende: nah, regeln,
        versuche: gescheitert.slice(0, 12), start, ziel,
      });
      let vorschlag = null;
      try { vorschlag = await fragenPerApi(frage); }
      catch (f) { console.log(`\n   Frage scheiterte: ${f.message}`); }
      if (!vorschlag) vorschlag = antwortLesen(SZENE, l);
      if (!vorschlag) {
        const pfad = frageAblegen(SZENE, l, frage);
        console.log(`KEINE FOLGE (5 Gen.) - Frage liegt in ${pfad}`);
        ergebnisse.push({ ...l, geht: false, start, ziel, generationen: 5,
                          frage: pfad });
        continue;
      }
      ueberlegung = vorschlag.ueberlegung;
      const a6 = await fahrenRoh(vorschlag.folgen.map((f) => f.schritte),
                                 start, ziel, sek + 2);
      const gut6 = a6.map((x, n) => ({ ...x, warum: vorschlag.folgen[n]?.warum }))
                     .filter((x) => x.ende === "geschafft");
      if (gut6.length) {
        // Aus den Schritten die Sprungzeiten zurueckgewinnen, damit der
        // Spielraum danach genauso gemessen wird wie sonst.
        const roh = gut6[0].schritte;
        const zeiten = roh.filter((x) => x.tasten.includes("springen"))
                          .map((x) => +x.ab.toFixed(3));
        const zur = roh.find((x) => x.tasten.includes("links"))
          ? (roh.find((x) => !x.tasten.includes("links"))?.ab ?? 0) : 0;
        folge = { drucke: zeiten, zurueck: zur };
        treffer = gut6;
        console.log(`durch Gen 6 (${gut6[0].warum ?? "Vorschlag"}) ... `);
      }
    }
    if (!treffer) {
      console.log("KEINE FOLGE KOMMT DURCH (6 Generationen, auch gefragt)");
      ergebnisse.push({ ...l, geht: false, start, ziel, generationen: 6,
                        ueberlegung });
      continue;
    }

    if (gen !== "Gedaechtnis") neuGesucht++;

    // Spielraum des LETZTEN Drucks fein ausmessen - IMMER, auch aus dem
    // Gedaechtnis. Eine Folge sagt nur "geht", der Raster sagt "wie eng".
    const i = folge.drucke.length - 1;
    const vorher = folge.drucke.slice(0, i);
    const fein = reihe(folge.drucke[i] - 0.35, folge.drucke[i] + 0.35, 1 / 120)
      .map((t) => ({ drucke: [...vorher, t], zurueck: folge.zurueck }));
    const af = await fahren(fein, start, ziel, sek + 1);
    const klappt = af.map((x) => x.ende === "geschafft");
    // Das laengste zusammenhaengende Stueck, nicht von erstem bis letztem
    // Treffer: dazwischen koennen Loecher liegen, und die zaehlen nicht mit.
    let bestL = 0, bestAb = 0, lauf = 0;
    for (let n = 0; n < klappt.length; n++) {
      if (klappt[n]) { lauf++; if (lauf > bestL) { bestL = lauf; bestAb = n - lauf + 1; } }
      else lauf = 0;
    }
    const alle = klappt.filter(Boolean).length;
    /**
     * WORAN ES SCHEITERT, NICHT NUR DASS ES SCHEITERT.
     *
     * Ohne das ist eine Zahl wie "25 ms" nicht zu deuten: Sie kann die
     * Luecke meinen - oder einen Ball, der auf dem Weg liegt und den Wolf
     * aufhaelt, oder eine Stufe davor. Darum wird festgehalten, wo die
     * gescheiterten Versuche steckenbleiben.
     */
    const enden = af.filter((x) => x.ende !== "geschafft")
                    .map((x) => x.weit).sort((a, b) => a - b);
    const hing = enden.length ? enden[Math.floor(enden.length / 2)] : null;
    const vorDerLuecke = hing !== null && hing < l.von - 0.3;
    const vonT = fein[bestAb].drucke[i];
    const bisT = fein[bestAb + bestL - 1].drucke[i];
    const loch = alle - bestL;
    const ms = Math.round((bisT - vonT) * 1000);
    const urteil = urteilen(ms);
    const dauer = Math.round((Date.now() - angefangen) / 1000);
    /**
     * HAT SICH DIE STELLE VERAENDERT? Das ist die Frage, fuer die das
     * Gedaechtnis ueberhaupt da ist - nicht das Tempo.
     */
    let verschoben = null;
    if (bekannt && bekannt.urteil && bekannt.urteil !== urteil)
      verschoben = `war ${bekannt.ms} ms ${bekannt.urteil}, ist jetzt ${ms} ms ${urteil}`;
    else if (gedaechtnisBrach)
      verschoben = "alte Folge faellt durch - hier wurde etwas geaendert";
    console.log(`${folge.drucke.length} Spruenge, ${ms} ms zusammenhaengend - ${urteil}`
      + ` [${dauer} s]`
      + (folge.zurueck ? " (mit Anlauf)" : "")
      + (loch ? ` (+${loch} ausserhalb)` : "")
      + (verschoben ? `\n   >>> VERAENDERT: ${verschoben}` : "")
      + (vorDerLuecke ? `  ACHTUNG: scheitert meist schon bei ${hing}, `
                        + "also VOR der Luecke - die Zahl misst etwas anderes"
                      : hing !== null ? `  (Fehlschlaege enden bei ${hing})` : ""));
    ergebnisse.push({ ...l, geht: true, start, ziel, anlauf, generation: gen,
                      spruenge: folge.drucke.length, spielraumMs: ms,
                      trefferAusserhalb: loch, urteil, mitAnlauf: !!folge.zurueck,
                      ueberlegung: ueberlegung || undefined,
                      fehlschlagEndetBei: hing,
                      misstEtwasAnderes: vorDerLuecke,
                      verschoben: verschoben ?? undefined,
                      folge: folge.drucke.map((t) => +t.toFixed(3)),
                      zurueck: folge.zurueck ?? 0 });
  }

  if (!existsSync("probe")) mkdirSync("probe");
  const pfad = `probe/${SZENE}-abschnitte.json`;
  if (SPEICHERN) writeFileSync(pfad, JSON.stringify({
    szene: SZENE, stand: new Date().toISOString().slice(0, 10),
    schwellen: { sehrEngUnter: 60, engUnter: 120, gutUnter: 400 },
    luecken: ergebnisse,
  }, null, 2));

  console.log(`\n=== ENTWURFSBERICHT ${SZENE} ===`);
  if (merk) console.log(`(${ausGedaechtnis} aus dem Gedaechtnis, `
    + `${neuGesucht} neu gesucht)`);
  console.log("Luecke           breite  Spr.  Spielraum  Urteil");
  for (const e of ergebnisse)
    console.log(`${String(e.von + "-" + e.bis).padEnd(16)} `
      + `${String(e.breite).padEnd(7)} `
      + `${String(e.geht ? e.spruenge : "-").padEnd(5)} `
      + `${String(e.spielraumMs != null ? e.spielraumMs + " ms" : "-").padEnd(10)} `
      + `${e.geht ? e.urteil : "GEHT NICHT - ansehen"}`
      + (e.misstEtwasAnderes ? `  (misst etwas vor der Luecke!)` : ""));
  const eng = ergebnisse.filter((e) => e.spielraumMs != null && e.spielraumMs < 120);
  const lasch = ergebnisse.filter((e) => e.spielraumMs != null && e.spielraumMs >= 400);
  const frei = ergebnisse.filter((e) => e.generation === 0);
  const kaputt = ergebnisse.filter((e) => !e.geht);
  console.log(`\n${ergebnisse.length} Luecken: ${kaputt.length} geht nicht, `
    + `${frei.length} ohne Sprung zu schaffen, ${eng.length} eng, `
    + `${lasch.length} lasch.`);
  console.log(SPEICHERN ? `Geschrieben nach ${pfad}.`
                        : "NICHT gespeichert (--nicht-speichern).");
} finally { schliessen(); }
