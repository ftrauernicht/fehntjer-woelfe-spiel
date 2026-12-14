/**
 * Fuellt, was beim Ausschneiden fehlt, weil ein anderes Teil davor lag.
 *
 * DAS PROBLEM
 *
 * Die Vorlage ist eine flache Zeichnung. Was darin verdeckt ist, wurde nie
 * gezeichnet: Wo die Pfote vor dem Schwanz liegt, hat der Schwanz ein
 * pfotenfoermiges Loch. Solange die Pfote davor bleibt, sieht man nichts -
 * sobald der Arm sich bewegt, klafft der Biss auf.
 *
 * Der Betreiber hat es am Schwanz gesehen und richtig beschrieben:
 * "der schwanz hat einen direkten Ausschnitt von der pfote, da fehlt was
 * zwischen generiert". Es betrifft jedes Teil, vor dem ein anderes liegt.
 *
 * DIE LOESUNG
 *
 * Das Loch laesst sich eingrenzen, ohne zu raten:
 *
 *   Flicken = Schliessung(Teil) UND Flaeche-der-Teile-davor UND NICHT Teil
 *
 * Die *Schliessung* (erst ausdehnen, dann wieder abtragen) ueberbrueckt
 * Einbuchtungen bis zur Radiusgroesse und beschreibt damit, wie das Teil
 * ohne den Biss aussaehe. Sie allein wuerde auch echte Einbuchtungen
 * zuschmieren - etwa zwischen zwei Schwanzlappen. Deshalb der zweite
 * Faktor: Gefuellt wird NUR, wo tatsaechlich ein anderes Teil davorliegt.
 * Wo nichts verdeckt, war auch nie etwas zu verdecken.
 *
 * Die Farbe wird aus der Nachbarschaft des Lochs genommen, nicht geraten.
 * Flach, ohne Schattierung - aber ein flacher Fleck ist allemal besser als
 * ein Loch, und im Normalfall liegt das verdeckende Teil ohnehin davor.
 */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";

import { KONTUR } from "../kunst/figur-bau.mjs";

const require = createRequire(import.meta.url);
const { Resvg } = require("@resvg/resvg-js");
const { vectorize, ColorMode, Hierarchical, PathSimplifyMode } =
  require("@neplex/vectorizer");

/** Groesster Wert im Fenster, waagerecht dann senkrecht. Ausdehnen. */
function dehnen(m, b, h, r) {
  const a = new Uint8Array(m.length), e = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    let v = 0;
    for (let i = Math.max(0, x - r); i <= Math.min(b - 1, x + r); i++)
      if (m[y * b + i]) { v = 1; break; }
    a[y * b + x] = v;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    let v = 0;
    for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++)
      if (a[j * b + x]) { v = 1; break; }
    e[y * b + x] = v;
  }
  return e;
}

/** Abtragen ist Ausdehnen des Gegenteils. */
function abtragen(m, b, h, r) {
  const inv = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) inv[i] = m[i] ? 0 : 1;
  const d = dehnen(inv, b, h, r);
  const o = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) o[i] = d[i] ? 0 : 1;
  return o;
}

const schliessen = (m, b, h, r) => abtragen(dehnen(m, b, h, r), b, h, r);

/**
 * Liegt ein Punkt INNERHALB des Teils?
 *
 * Gemessen daran, in wie vielen der vier Richtungen noch Material des
 * Teils folgt. Vier von vier heisst: ringsum eingeschlossen.
 *
 * WARUM DAS NOETIG IST: Der erste Versuch fuellte auch Bisse am
 * Silhouetten-RAND. Dort gibt es nichts zu rekonstruieren - die
 * Schliessung erfindet eine Form, die nie gezeichnet war. Am Rumpf kam so
 * ein weisser Kasten heraus, der zwischen Schwanz und Trikot hervorstand.
 *
 * Ein Loch im Inneren ist etwas anderes: Dort SASS einmal Zeichnung, und
 * ringsum steht noch genug, um zu wissen wie sie aussah.
 */
function innenGrad(m, b, h) {
  const g = new Uint8Array(m.length);
  const setz = (i) => { g[i] += 1; };
  for (let y = 0; y < h; y++) {           // von links
    let da = false;
    for (let x = 0; x < b; x++) { const i = y*b+x; if (m[i]) da = true; else if (da) setz(i); }
  }
  for (let y = 0; y < h; y++) {           // von rechts
    let da = false;
    for (let x = b-1; x >= 0; x--) { const i = y*b+x; if (m[i]) da = true; else if (da) setz(i); }
  }
  for (let x = 0; x < b; x++) {           // von oben
    let da = false;
    for (let y = 0; y < h; y++) { const i = y*b+x; if (m[i]) da = true; else if (da) setz(i); }
  }
  for (let x = 0; x < b; x++) {           // von unten
    let da = false;
    for (let y = h-1; y >= 0; y--) { const i = y*b+x; if (m[i]) da = true; else if (da) setz(i); }
  }
  return g;
}

/**
 * Wie viel vom Rand eines Lochs grenzt an eigenes Material?
 *
 * DAS IST DER UNTERSCHEIDENDE TEST, und er hat zwei Fehlversuche gekostet:
 *
 *  - "in drei von vier Richtungen umgeben" liess den Biss am Rumpfrand
 *    durch; dort entstand ein weisser Kasten, der zwischen Schwanz und
 *    Trikot hervorstand.
 *  - "in allen vier Richtungen" verwarf auch den echten Biss im Schwanz.
 *
 * Richtig ist, den RAND des Lochs zu betrachten. Ein Loch, das einmal
 * Zeichnung war, ist fast ringsum von Zeichnung umgeben - da laesst sich
 * rekonstruieren. Ein Biss am Silhouettenrand grenzt zu grossen Teilen an
 * nichts, und was an nichts grenzt, war auch nie da.
 */
function randAnteil(feld, m, b, h) {
  const imFeld = new Set(feld);
  let rand = 0, anTeil = 0;
  for (const i of feld) {
    const x = i % b, y = (i / b) | 0;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= b || ny >= h) { rand++; continue; }
      const j = ny * b + nx;
      if (imFeld.has(j)) continue;
      rand++;
      if (m[j]) anTeil++;
    }
  }
  return rand ? anTeil / rand : 0;
}

/** Zusammenhaengende Flecken, kleine verworfen. */
function flecken(m, b, h, mindest) {
  const marke = new Int32Array(m.length).fill(-1);
  const liste = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || marke[s] >= 0) continue;
    const nr = liste.length, stapel = [s], feld = [];
    marke[s] = nr;
    while (stapel.length) {
      const i = stapel.pop(); feld.push(i);
      const x = i % b, y = (i / b) | 0;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
        const j = ny * b + nx;
        if (m[j] && marke[j] < 0) { marke[j] = nr; stapel.push(j); }
      }
    }
    liste.push(feld);
  }
  return liste.filter((f) => f.length >= mindest);
}

async function maske(datei, b, h) {
  const svg = await readFile(datei, "utf8");
  const png = new Resvg(svg, { fitTo: { mode: "width", value: b } }).render().asPng();
  return png;
}

export async function loecherFuellen(teilePfad, regelnPfad,
                                     { radius = 95, mindest = 300,
                                       randLuft = 12, fuge = 4,
                                       /* `ausdehnung` ist AUS, und das ist ein
                                          Ergebnis, kein Versaeumnis - siehe unten
                                          bei `weiter`. */
                                       schwelle = 0.55, ausdehnung = 0,
                                       vorlage = null, dunkel = 70 } = {}) {
  const sharp = require("sharp");
  const regeln = await import(pathToFileURL(regelnPfad).href);
  const namen = regeln.REIHENFOLGE;

  // Alle Teile auf dieselbe Flaeche rendern.
  const erste = await readFile(`${teilePfad}/${namen[0]}.svg`, "utf8");
  const b = +erste.match(/width="(\d+)"/)[1], h = +erste.match(/height="(\d+)"/)[1];

  const roh = {}, masken = {};
  for (const n of namen) {
    const png = await maske(`${teilePfad}/${n}.svg`, b, h);
    const { data } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    roh[n] = data;
    const m = new Uint8Array(b * h);
    for (let i = 0; i < b * h; i++) m[i] = data[i * 4 + 3] > 8 ? 1 : 0;
    masken[n] = m;
  }

  /**
   * DIE VORLAGE WEISS NOCH, WAS IM LOCH STAND.
   *
   * Zwei Anlaeufe haben die Farbe GERATEN - erst die haeufigste in einem
   * Kasten von +-14 px, dann die des naechsten echten Nachbarn. Beide
   * ergaben an der Achsel Weiss, weil der weisse Aermelbesatz dort der
   * naechste Nachbar ist. In der Vorlage steht da ein breiter SCHWARZER
   * Schattenkeil. Der Betreiber hat die helle Schuerze zweimal gemeldet.
   *
   * Raten war die ganze Zeit unnoetig. Das Loch entsteht nicht, weil die
   * Stelle unbekannt waere, sondern weil beim Zerschneiden die schwarze
   * Silhouette wegfaellt - der Pfad, der unter allen Farben liegt und aus
   * dem jeder Strich und jeder Schatten der Zeichnung besteht. Die
   * Vorlage hat ihn noch.
   *
   * Also: nachsehen statt raten. Ist die Stelle in der Vorlage DUNKEL,
   * war dort Strich oder Schatten, und sie bekommt die Konturfarbe. Nur
   * wo die Vorlage etwas anderes zeigt - weil dort wirklich ein anderes
   * Teil davorlag, etwa die Pfote vor dem Schwanz - wird weiter aus der
   * Nachbarschaft ergaenzt.
   *
   * Ohne `vorlage` bleibt es beim Nachbarn; das Werkzeug ist auch so
   * brauchbar, nur schlechter.
   */
  let vorlageRoh = null;
  if (vorlage) {
    const png = await maske(vorlage, b, h);
    vorlageRoh = (await sharp(png).ensureAlpha().raw()
      .toBuffer({ resolveWithObject: true })).data;
  }

  const bericht = [];
  for (let i = 0; i < namen.length - 1; i++) {
    const n = namen[i], m = masken[n];
    /**
     * MANCHMAL LIEGT DAS VERDECKENDE TEIL DAHINTER.
     *
     * Die Regel "nur fuellen, wo ein anderes Teil DAVOR liegt" ist die
     * richtige Vorgabe - sie verhindert, dass irgendwo eine Schuerze
     * waechst, die man dann sieht. Eine Stelle an dieser Figur bricht sie:
     *
     * Der Rumpf hoert an der Achsel nicht auf. Er geht hinter dem fernen
     * Arm weiter; in der Vorlage steht dort ein breiter schwarzer
     * Schattenkeil, wo Arm und Trikot aneinanderstossen. Dieser Keil
     * steckt im grossen Umrisspfad, den das Zerschneiden verwirft (er
     * kann sich nicht mit einem Glied mitbewegen) - uebrig blieb ein
     * Loch zwischen Arm und Oberkoerper, in dem der Zwickel des Trikots
     * als freischwebende Insel mit eigenem weissen Rand hing.
     *
     * Dass der Arm HINTER dem Rumpf gezeichnet wird, aendert nichts
     * daran, dass der Rumpf dort weitergeht. Wird er geschlossen, deckt
     * er den Arm an der Achsel ab - genau wie in der Vorlage - und beim
     * Ausschwingen kommt eine saubere Rumpfkante zum Vorschein.
     *
     * Nicht allgemein auf "alle anderen Teile" erweitert: Dann wuerde
     * zum Beispiel der Kopf dort wachsen, wo der Schwanz hinter ihm
     * liegt. Es steht Teil fuer Teil im Rig.
     */
    const auchHinter = (regeln.AUCH_HINTER ?? {})[n] ?? [];
    const obenRoh = new Uint8Array(b * h);
    for (let j = 0; j < namen.length; j++) {
      if (j === i || (j < i && !auchHinter.includes(namen[j]))) continue;
      const o = masken[namen[j]];
      for (let k = 0; k < b * h; k++) if (o[k]) obenRoh[k] = 1;
    }
    /**
     * Die Flaeche der Teile davor etwas AUFWEITEN.
     *
     * Der Biss ist groesser als das verdeckende Teil: Um jede Figur lag in
     * der Vorlage ein weisser Sticker-Rand, und der hat beim Nachzeichnen
     * ebenfalls Material weggenommen. Ohne diese Zugabe blieb ein schmaler
     * Saum des Lochs ungefuellt - am Schwanz deutlich sichtbar.
     */
    const oben = dehnen(obenRoh, b, h, randLuft);
    /**
     * ZWEI ARTEN FEHLENDER FLAECHE, und die Schliessung kennt nur eine.
     *
     * Die Schliessung ueberbrueckt, was auf BEIDEN Seiten Material hat -
     * ein Loch mitten im Teil. Am Rand der Silhouette versagt sie: Dort ist
     * die Luecke nach aussen offen, es gibt nichts zum Ueberbruecken, und
     * sie laesst den Biss stehen.
     *
     * Am Schwanz blieb so eine rechteckige Kerbe, die bei einem Armwinkel
     * von 34 Grad - einer gewoehnlichen Laufpose - offen zutage lag.
     *
     * Ein zweites Modell dafuer ist VERSUCHT UND VERWORFEN: "Wo ein
     * anderes Teil mich verdeckt, geht meine Form darunter weiter",
     * umgesetzt als Ausdehnung um bis zu 45 px. Am Bild gemessen war das
     * klar schlechter als der verbliebene Biss: An Schulter, Knie und
     * Rumpf entstanden grosse helle Schuerzen in falscher Farbe, weil die
     * Farbe aus der naechsten Nachbarschaft kam und das dort haeufig
     * Trikotweiss ist.
     *
     * `ausdehnung` bleibt deshalb auf 0. Wer es wieder versuchen will,
     * braucht zuerst eine bessere Farbwahl als "haeufigste Farbe in der
     * Naehe" - zum Beispiel die Farbe entlang der Schnittkante.
     *
     * Der saubere Weg fuer den Rest ist ohnehin ein anderer und steht
     * schon in ADR 0008: das Teil aus einer Vorlage ernten, in der es
     * FREI liegt, statt Verdecktes zu erfinden.
     */
    const zu = schliessen(m, b, h, radius);
    const weiter = dehnen(m, b, h, ausdehnung);
    const loch = new Uint8Array(b * h);
    for (let k = 0; k < b * h; k++)
      loch[k] = ((zu[k] || weiter[k]) && oben[k] && !m[k]) ? 1 : 0;

    // Nur echte Innenloecher.
    const alle = flecken(loch, b, h, mindest);
    if (process.env.LOCH_MESSEN) for (const feld of alle)
      console.log(`      ${n}: Fleck ${feld.length} px, Rand an Teil `
        + `${(randAnteil(feld, m, b, h) * 100).toFixed(0)}%`);
    const f = alle.filter((feld) => randAnteil(feld, m, b, h) >= schwelle);
    const verworfen = alle.length - f.length;
    if (!f.length) { bericht.push([n, 0, 0, verworfen]); continue; }

    /**
     * Ist die Stelle in der Vorlage dunkel, war dort Strich oder Schatten.
     * Begruendung oben bei `vorlageRoh`.
     */
    const istStrich = (idx) => {
      if (!vorlageRoh) return false;
      if (vorlageRoh[idx*4+3] < 128) return false;
      // Hellster Kanal, nicht Helligkeit: Das Vereinsrot gilt sonst als
      // dunkel und wird schwarz uebermalt. Siehe strichwerk.mjs.
      return Math.max(vorlageRoh[idx*4], vorlageRoh[idx*4+1],
                      vorlageRoh[idx*4+2]) < dunkel;
    };
    const sr = parseInt(KONTUR.farbe.slice(1, 3), 16);
    const sg = parseInt(KONTUR.farbe.slice(3, 5), 16);
    const sb = parseInt(KONTUR.farbe.slice(5, 7), 16);

    const quelle = new Int32Array(b * h).fill(-1);
    const schlange = [];
    for (let k = 0; k < b * h; k++) if (m[k]) { quelle[k] = k; schlange.push(k); }
    for (let kopf = 0; kopf < schlange.length; kopf++) {
      const i = schlange[kopf], x = i % b, y = (i / b) | 0;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= b || ny >= h) continue;
        const j = ny * b + nx;
        if (quelle[j] >= 0) continue;
        quelle[j] = quelle[i]; schlange.push(j);
      }
    }

    const bild = Buffer.alloc(b * h * 4);
    for (const feld of f) for (const idx of feld) {
      const q = quelle[idx];
      if (q < 0) continue;
      const strichHier = istStrich(idx);
      bild[idx*4]   = strichHier ? sr : roh[n][q*4];
      bild[idx*4+1] = strichHier ? sg : roh[n][q*4+1];
      bild[idx*4+2] = strichHier ? sb : roh[n][q*4+2];
      bild[idx*4+3] = 255;
    }

    // Den Flicken ausdehnen, damit keine Haarfuge zum Teil bleibt. Das
    // Nachzeichnen schrumpft eine Flaeche um Bruchteile eines Pixels; ohne
    // Zugabe bleibt eine helle Linie entlang der Naht stehen.
    const breiter = dehnen(loch, b, h, fuge);
    for (let k = 0; k < b * h; k++) {
      if (breiter[k] && !bild[k*4+3]) {
        // naechste gesetzte Farbe suchen
        const x = k % b, y = (k / b) | 0;
        suche: for (let rr = 1; rr <= 3; rr++)
          for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
            const j = (y+dy) * b + (x+dx);
            if (j >= 0 && j < b*h && bild[j*4+3]) {
              bild[k*4] = bild[j*4]; bild[k*4+1] = bild[j*4+1];
              bild[k*4+2] = bild[j*4+2]; bild[k*4+3] = 255; break suche;
            }
          }
      }
    }

    const png = await sharp(bild, { raw: { width: b, height: h, channels: 4 } })
      .png().toBuffer();
    const svg = await vectorize(png, {
      colorMode: ColorMode.Color, colorPrecision: 8, filterSpeckle: 4,
      spliceThreshold: 45, cornerThreshold: 60, hierarchical: Hierarchical.Stacked,
      mode: PathSimplifyMode.Spline, layerDifference: 16, lengthThreshold: 4,
      maxIterations: 10,
    });
    const pfade = (svg.match(/<path\b[^>]*\sd="[^"]+"[^>]*>/g) ?? []).join("");
    if (!pfade) { bericht.push([n, f.length, 0, verworfen]); continue; }

    // GANZ NACH VORN in der Datei: Der Flicken gehoert UNTER die echten
    // Pfade des Teils, sonst deckt er dessen Zeichnung zu.
    const alt = await readFile(`${teilePfad}/${n}.svg`, "utf8");
    if (alt.includes("<!--flicken-->")) {
      bericht.push([n, f.length, -1, verworfen]); continue;
    }
    const neu = alt.replace(/(<svg\b[^>]*>)/, `$1<!--flicken-->${pfade}<!--/flicken-->`);
    await writeFile(`${teilePfad}/${n}.svg`, neu, "utf8");
    bericht.push([n, f.length, f.reduce((a, c) => a + c.length, 0), verworfen]);
  }
  return bericht;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [teile, regeln, ...rest] = process.argv.slice(2);
  const vorlage = (rest.find((a) => a.startsWith("--vorlage=")) ?? "").slice(10) || null;
  loecherFuellen(teile, regeln, { vorlage }).then((b) => {
    console.log(`  Loecher gefuellt in ${teile}`);
    for (const [n, anzahl, px, rand = 0] of b) {
      const nach = rand ? `  (${rand} am Rand, nicht gefuellt)` : "";
      if (px === -1) console.log(`    ${n.padEnd(13)} schon geflickt, uebersprungen`);
      else if (!anzahl) console.log(`    ${n.padEnd(13)} kein Innenloch${nach}`);
      else console.log(`    ${n.padEnd(13)} ${anzahl} Innenloch/-loecher, ${px} px gefuellt${nach}`);
    }
  });
}
