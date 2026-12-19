#!/usr/bin/env node
/**
 * STAND-TREUE - ist ein geladener Lauf derselbe Lauf?
 *
 * Aufruf:
 *   SPIEL_URL=http://localhost:5182/ node werkzeug/stand-treue.mjs
 *        [--port 9421] [--startwert 7] [--bilder 24000] [--abstand 120]
 *        [--sichtbar] [--ohne-zeit] [--nur-weg] [--vergessen <pfad>]
 *        [--tritt-alle 45] [--regel-ab 150] [--marken '[[x, sek, "J"], ...]']
 *        [--folge probe/probe-archiv-durchkommer.json]
 *
 * Ein Spielstand, dem ein Feld fehlt, laedt ohne Fehler - der Lauf danach
 * ist nur ein anderer. Darum wird hier nicht geprueft, OB geladen wird,
 * sondern ob danach dasselbe passiert:
 *
 *   1. Angekuendigt starten, eine feste Tastenfolge fahren. An vielen
 *      Stellen (in der Luft, nach einem Treffer mit fliegenden Baellen, auf
 *      dem Kahn, auf Muehlenfluegel und Walm, bei bewegter Klappe, nach einem Sturz, nah und fern von
 *      Gegnern, regelmaessig dazwischen) bei Bild t1 `standSichern()`.
 *   2. Bei t2 = t1 + abstand: Pruefsumme P, die Teile dazu, das
 *      Ereignisbuch und einen zweiten vollen Stand.
 *   3. `standLaden()` in DIESELBE Szene (die gerade woanders steht), dieselben
 *      Tasten von t1 bis t2 -> P'. Und noch einmal in eine FRISCH neu
 *      gestartete Szene mit anderem Startwert -> P''.
 *   4. GRUEN nur, wenn P, Ereignisbuch UND der volle Stand bei t2 gleich
 *      sind. Der volle Stand ist strenger als die Pruefsumme: Er enthaelt
 *      auch Sprungpuffer, Rettungspunkt, Platin, Koerpergroessen - alles,
 *      was die Pruefsumme nicht sieht, aber spaeter wirkt.
 *
 * Die Staende gehen dabei wirklich ueber CDP nach draussen und wieder
 * hinein - so wie beim Lerner.
 *
 * Die Tastenfolge entsteht im ersten Lauf aus einer Regel, die auf die
 * Welt schaut (Marken, an der Wand springen, nach einem Sturz frueher
 * abspringen) - mit 24000 Bildern kommt sie bis ans Stadion. Danach ist
 * sie nur noch eine Folge von Bitmasken; kein Lauf ausser dem ersten
 * entscheidet etwas.
 *
 * Zusaetzlich: ein zweiter Lauf ohne Sichern, um zu zeigen, dass Sichern
 * nichts veraendert; und die Zeit fuer Laden gegen Abspielen vom
 * Levelanfang bis zu Kachel ~150 und ~250.
 */
import { readFileSync } from "node:fs";
import { messChrome } from "./mess-chrome.mjs";
import { folgenAufloesen } from "./lern-level.mjs";

const schalter = (n, vor) => {
  const i = process.argv.indexOf(n);
  return i < 0 ? vor : (process.argv[i + 1] ?? vor);
};
const PORT = Number(schalter("--port", 9421));
/**
 * DIE TASTEN AUS DEM LERNER-ARCHIV (`--folge <archiv>`).
 *
 * Die Regel unten ist ein Fahrer, und ein Fahrer bleibt haengen, wenn das
 * Level sich aendert: Nach dem Platzieren (S8) ertrank er hinter der Klappe
 * bei 62,6, und alles dahinter war nicht mehr geprueft - ein Botbefund,
 * kein Levelbefund. Der Lerner hat dagegen einen Weg, der nachweislich
 * durchkommt (Zielweg, sonst der Weg zum Bestwert). Mit `--folge` wird
 * DIESE Folge der Referenzlauf: dieselben Tasten, derselbe Anfang wie beim
 * Lerner (ohne Einsetzen, ohne Vorlauf, Startwert aus dem Archiv), und
 * gefahren ueber denselben Anschluss wie botFolge - sonst liefe ein anderer
 * Lauf als der, den der Lerner gefunden hat. Kein Tritt nebenher: Die Folge
 * tritt selbst, wo sie treten muss.
 *
 * Der Weg ist kuerzer als 24000 Bilder (gut 2700). Damit trotzdem genug
 * Stellen geprueft werden, liegen sie hier dichter.
 */
const FOLGE_ARCHIV = schalter("--folge", null);
const FOLGE = (() => {
  if (!FOLGE_ARCHIV) return null;
  const a = folgenAufloesen(JSON.parse(readFileSync(FOLGE_ARCHIV, "utf8")));
  const weg = a.ziel?.folge ?? (a.bestwert ? a.zellen[a.bestwert.zelle]?.folge : null);
  if (!weg) throw new Error(`${FOLGE_ARCHIV}: kein Zielweg und kein Bestwert-Weg.`);
  if (a.startKachel !== null && a.startKachel !== undefined)
    throw new Error(`${FOLGE_ARCHIV}: startKachel ${a.startKachel} - hier nur Laeufe vom Levelanfang.`);
  const BIT = { R: 1, L: 2, J: 4, D: 8, S: 16 };
  const masken = [];
  for (const { t, n } of weg) {
    let m = 0;
    for (const z of t) { if (!(z in BIT)) throw new Error(`Tastenzeichen "${z}"`); m |= BIT[z]; }
    for (let i = 0; i < n; i++) masken.push(m);
  }
  return { masken, startwert: a.startwert ?? 7, was: a.ziel ? "Zielweg" : "Weg zum Bestwert" };
})();
const STARTWERT = FOLGE ? FOLGE.startwert : Number(schalter("--startwert", 7));
const BILDER = FOLGE ? FOLGE.masken.length : Number(schalter("--bilder", 24000));
/** Wie oft dieselbe Lage hoechstens eine Stelle bekommt, und wann eine regelmaessige faellig ist. */
const LAGE_ALLE = FOLGE ? 150 : 600;
const REGEL_ALLE = FOLGE ? 120 : 500;
const ABSTAND = Number(schalter("--abstand", 120));
const SICHTBAR = process.argv.includes("--sichtbar");
const MIT_ZEIT = !process.argv.includes("--ohne-zeit");

/**
 * DIE FESTE TASTENFOLGE entsteht im ersten Lauf aus Stellenmarken (die
 * Spruenge des besten bekannten Durchlaufs, probe/probe-durchlauf.json vom
 * 18.12.) und wird Bild fuer Bild mitgeschrieben. Jeder weitere Lauf spielt
 * nur noch diese Bitmasken ab - dieselben Tasten, nicht dieselbe Regel.
 * Dazu alle 45 Bilder ein kurzer Tritt, damit Baelle fliegen, Fuechse
 * umfallen und ein Treffer etwas kostet.
 */
const MARKEN = [
  [14.5, 0.22, "J"], [16.57, 0.22, "J"], [23.75, 0.34, "J"], [29.7, 0.22, "J"],
  [41.2, 0.34, "J"], [49.2, 0.22, "J"], [56.07, 0.34, "J"], [63.08, 0.22, "J"],
  [73.27, 0.22, "J"], [76.8, 0.34, "J"], [79.2, 0.22, "J"], [115.2, 0.22, "J"],
  [119.7, 0.34, "J"], [128.7, 0.22, "J"], [133.5, 0.22, "J"], [139.5, 0.22, "J"],
  [142.77, 0.22, "J"], [145.63, 0.22, "J"], [181.96, 0.22, "J"], [183.27, 0.22, "J"],
  [213.5, 0.22, "J"], [215.77, 0.22, "J"], [219.46, 0.22, "J"], [220.77, 0.22, "J"],
  [226.96, 0.22, "J"], [228.27, 0.22, "J"], [264.27, 0.22, "J"], [271.46, 0.22, "J"],
  [273.27, 0.22, "J"],
];
/** Spielpunkte je Kachel, wie W.KACHEL in src/logik/werte.ts. */
const KACHEL = 48;
const ZUSATZ = JSON.parse(schalter("--marken", "[]"));
/** Ab wo die Regel selbst springt und duckt - davor gelten nur die Marken. */
const REGEL_AB = Number(schalter("--regel-ab", 150));
const TRITT_ALLE = Number(schalter("--tritt-alle", 45));
const NUR_WEG = process.argv.includes("--nur-weg");
/**
 * GEGENPROBE: Taugt die Pruefung ueberhaupt? `--vergessen <pfad>` tut so,
 * als haette der Stand ein Feld vergessen - nach dem Laden in dieselbe
 * Szene bekommt es den Wert zurueck, den es VOR dem Laden hatte. Genau so
 * wirkt ein vergessenes Feld. Pfade wie `seitSprungtaste`,
 * `steckWache.seit`, `wolf.body.wasTouching.down`; dazu `koerperfolge`
 * (Koerper in Erzeugungsfolge statt gesicherter Folge) und `suchbaum`
 * (Baum der festen Koerper neu aufgebaut statt geladen). Erwartet: ROT.
 */
const VERGESSEN = schalter("--vergessen", null);

/** Laeuft in der Seite. Alles, was dort gebraucht wird, an einem Ort. */
const SEITE = `
globalThis.__treue = (() => {
  const SCHRITT_MS = (1 / 60) * 1000;   // genau wie botLaufKern
  const KACHEL = ${KACHEL};
  const hol = () => globalThis.messhaken.scene.getScene("probe");
  const FOLGE_MODUS = ${!!FOLGE};
  // Der Anschluss liegt NEBEN der Szene, nicht an ihr: standSichern weist
  // jedes Szenenfeld ab, das spielstand.ts nicht kennt - zu Recht.
  const anschluss = new WeakMap();
  const anschlussVon = (s) => {
    if (!anschluss.has(s)) anschluss.set(s, s.folgeAnschluss());
    return anschluss.get(s);
  };
  const tasten = (m) => ({ rechts: !!(m & 1), links: !!(m & 2), springen: !!(m & 4),
                           hocken: !!(m & 8), schiessen: !!(m & 16) });
  async function neustart(startwert) {
    if (FOLGE_MODUS) {
      // Wie abspielen() in bot-folge.ts: Neustart, verwundbar, Buch leer.
      await hol().folgeAnschluss().neustart(startwert);
      const s = hol();
      anschlussVon(s).verwundbar(true);
      anschlussVon(s).ereignisbuchLeeren();
      return s;
    }
    let s = hol();
    s.messungAnkuendigen(startwert);
    s.scene.restart();
    for (let i = 0; i < 300; i++) {
      await new Promise((r) => setTimeout(r, 15));
      s = hol();
      if (s && s.wolf && s.wolf.body && s.sys.isActive()) break;
    }
    if (!s.wolf || !s.wolf.body) throw new Error("Szene kam nicht hoch");
    s.botStarten();
    s.bot.tastenSetzen({});
    /*
     * Derselbe Anfang wie botLauf(2): an Kachel 2 einsetzen, neun Bilder
     * ohne Taste. Darauf sind die Marken abgestimmt. Kein Tastendruck,
     * sondern ein fester Start - er gehoert zu jedem Abspielen vom
     * Levelanfang dazu und ist in der Bitmaskenfolge als neun Nullen
     * enthalten.
     */
    s.einsetzen(2);
    return s;
  }
  function schritt(s, m) {
    if (FOLGE_MODUS) {
      const a = anschlussVon(s);
      a.tasten(tasten(m));
      a.schritt(SCHRITT_MS, false);
      return;
    }
    s.bot.tastenSetzen(tasten(m));
    s.botTakt += SCHRITT_MS;
    s.sys.step(s.botTakt, SCHRITT_MS);
  }
  /** Was gerade los ist - danach werden die Stellen ausgesucht. */
  function lage(s, vorher) {
    const W = s.wolf, b = W.body;
    const x = W.x / KACHEL;
    const boden = b.blocked.down || b.touching.down;
    // Ein Level kann keinen, einen oder mehrere Kaehne und Klappen haben.
    const kahnNr = s.kaehne.findIndex(({ koerper: kk }) => boden && s.lebt
      && Math.abs(b.bottom - kk.y) < 6 && b.right > kk.x && b.left < kk.x + kk.width);
    const kahnX = s.kaehne.map((o) => o.bild.x), klappenWinkel = s.klappen.map((o) => o.bild.angle);
    const feinde = s.fuechse.getChildren().filter((f) => f.active && !f.getData("heim"));
    const naechster = feinde.reduce((m, f) => Math.min(m, Math.abs(f.x - W.x) / KACHEL), 1e9);
    const verloren = s.beute.getChildren().some((o) => o.getData("weg") && o.body.checkCollision.none);
    const schwindet = s.gegner.getChildren().some((g) => g.getData("schwindet") !== undefined);
    return {
      x, luft: s.lebt && !boden && Math.abs(b.velocity.y) > 1,
      treffer: s.lebt && s.schonfrist > 0 && verloren,
      kahn: kahnNr >= 0 && vorher && kahnX[kahnNr] !== vorher.kahnX[kahnNr],
      klappe: vorher && s.klappen.some((o, i) => o.bild.angle !== vorher.klappenWinkel[i]
        && Math.abs(W.x - o.bild.x) < 6 * KACHEL),
      fluegel: !!s.schraege?.startsWith("fluegel"), walm: !!s.schraege?.startsWith("dach"),
      sturz: !s.lebt,
      nah: naechster < 5, fern: naechster > 15,
      feindball: s.gegner.getLength() > 0,
      schwindet, kahnX, klappenWinkel,
    };
  }
  return { hol, neustart, schritt, lage };
})();
"ok";
`;

/** Unterschiede zweier JSON-Werte als Pfade. */
function unterschiede(a, b, pfad = "", aus = []) {
  if (aus.length > 40) return aus;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)
      || (a === null) !== (b === null)) { aus.push(`${pfad}: ${kurz(a)} != ${kurz(b)}`); return aus; }
  if (a && typeof a === "object") {
    const ka = Object.keys(a), kb = Object.keys(b);
    for (const k of new Set([...ka, ...kb])) unterschiede(a[k], b[k], `${pfad}.${k}`, aus);
    return aus;
  }
  if (!Object.is(a, b)) aus.push(`${pfad}: ${kurz(a)} != ${kurz(b)}`);
  return aus;
}
const kurz = (v) => { const t = JSON.stringify(v); return t && t.length > 80 ? t.slice(0, 77) + "..." : t; };

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

console.log(`Stand-Treue: ${BILDER} Bilder, Startwert ${STARTWERT}, Pruefung je ${ABSTAND} Bilder `
  + `nach dem Sichern, Port ${PORT}`
  + (FOLGE ? `, Tasten: ${FOLGE.was} aus ${FOLGE_ARCHIV}` : ""));

const { werten, schliessen } = await messChrome({ port: PORT, sichtbar: SICHTBAR });
let rot = 0;
try {
  await werten(SEITE);

  // --- 1. Der Referenzlauf: Tasten mitschreiben, Stellen aussuchen, sichern.
  const ref = await werten(`(async () => {
    const T = __treue;
    const FOLGE_MASKEN = ${FOLGE ? JSON.stringify(FOLGE.masken) : "null"};
    const s = await T.neustart(${STARTWERT});
    const marken = ${JSON.stringify([...MARKEN, ...ZUSATZ])}.sort((a, b) => a[0] - b[0])
      .map(([beiX, halten, art]) => ({ beiX, n: Math.round(halten * 60), art, rest: 0, benutzt: false }));
    const masken = [], stellen = [], offen = [];
    const zuletzt = {};
    let vorher = null, prevX = 3, weitestens = 0;
    // Die Regel, aus der die Folge entsteht, darf auf die Welt schauen -
    // sie laeuft nur hier. Wand vor der Nase: springen. Lange kein
    // Fortschritt: ducken, dann ein Stueck zurueck und neu anlaufen.
    let sprung = 0, duck = 0, zurueck = 0, stehX = 0, steht = 0, versuch = 0;
    // Wer an derselben Stelle ertrinkt, springt beim naechsten Mal frueher
    // ab - jedes Mal ein Stueck anders, bis es traegt.
    let lebte = true;
    const tode = {};
    const NAMEN = ["luft", "treffer", "kahn", "klappe", "fluegel", "walm", "sturz", "nah", "fern", "feindball", "schwindet"];
    for (let f = 0; f < ${BILDER}; f++) {
      const x = s.wolf.x / ${KACHEL};
      const b = s.wolf.body, boden = b.blocked.down || b.touching.down;
      let m = f < 9 ? 0 : zurueck > 0 ? 2 : 1;           // rechts halten
      if (FOLGE_MASKEN) {
        m = FOLGE_MASKEN[f];
      } else {
        // Wie botLauf: jede Marke einmal - nach einem Sturz wieder scharf.
        for (const mk of marken) {
          if (f >= 9 && !mk.benutzt && x >= mk.beiX) { mk.benutzt = true; mk.rest = mk.n; }
          if (mk.benutzt && x < mk.beiX - 3) mk.benutzt = false;
          if (mk.rest > 0) { mk.rest--; m |= mk.art === "D" ? 8 : mk.art === "S" ? 16 : 4; }
        }
        if (lebte && !s.lebt && s.ausText.text === "Aus!") {
          const ort = Math.round(x);
          const n = tode[ort] = (tode[ort] ?? 0) + 1;
          const vor = [0.8, 1.3, 1.8, 2.3, 2.8, 3.3][(n - 1) % 6];
          marken.push({ beiX: x - vor, n: n > 6 ? 12 : 20, art: "J", rest: 0, benutzt: true });
        }
        lebte = s.lebt;
        if (Math.abs(x - stehX) < 0.3) steht++; else { stehX = x; steht = 0; }
        if (!s.lebt) { steht = 0; versuch = 0; }
        const regel = x >= ${REGEL_AB} || steht > 0 && versuch > 0;
        if (regel && boden && b.blocked.right && sprung === 0 && duck === 0) sprung = 21;
        if (f >= 9 && steht === 90) {
          versuch++;
          if (versuch % 3 === 1) duck = 70;
          else {
            zurueck = 30 + 15 * (versuch % 4);
            const vor = [0.5, 1, 1.5, 2, 2.5, 3][versuch % 6];
            marken.push({ beiX: x - vor, n: 20, art: "J", rest: 0, benutzt: true });
          }
          steht = 0;
        }
        if (sprung > 0) { sprung--; if (sprung > 0) m |= 4; }
        if (duck > 0) { duck--; m |= 8; m &= ~4; }
        if (zurueck > 0) zurueck--;
        if (${TRITT_ALLE} > 0 && f >= 9 && f % ${TRITT_ALLE} < 3) m |= 16;   // kurzer Tritt
      }
      prevX = x;
      masken.push(m);
      T.schritt(s, m);
      const t = f + 1;
      const l = T.lage(s, vorher);
      vorher = l;
      if (l.x > weitestens) weitestens = l.x;
      // Faellige t2 abschliessen.
      for (const o of offen.filter((o) => o.t2 === t)) {
        o.P = s.zustandsPruefsumme(); o.teile = s.zustandsTeile();
        o.stand2 = s.standSichern(); o.buch = s.ereignisbuch();
        stellen.push(o);
      }
      for (let i = offen.length - 1; i >= 0; i--) if (offen[i].t2 === t) offen.splice(i, 1);
      if (t + ${ABSTAND} > ${BILDER}) continue;
      // Stellen: jede Lage hoechstens alle 600 Bilder, dazu alle 500 Bilder eine.
      let grund = null;
      for (const n of NAMEN) if (l[n] && t - (zuletzt[n] ?? -1e9) >= ${LAGE_ALLE}) { grund = n; break; }
      if (!grund && t % ${REGEL_ALLE} === 0) grund = "regelmaessig";
      if (grund && offen.length < 6) {
        zuletzt[grund] = t;
        const merk = NAMEN.filter((n) => l[n]);
        offen.push({ t1: t, t2: t + ${ABSTAND}, grund, merk, x: +l.x.toFixed(2),
                     stand1: s.standSichern() });
      }
    }
    return { masken, stellen, weitestens: +weitestens.toFixed(2), geschafft: !!s.geschafft,
             buch: s.ereignisbuch().map((e) => e.art + ":" + e.grund + "@" + e.x) };
  })()`, 900_000);
  const masken = ref.masken;
  console.log(`Referenzlauf: weitestens Kachel ${ref.weitestens}${ref.geschafft ? ", Stadion geschafft" : ""}, `
    + `${ref.stellen.length} Stellen.`);
  console.log(`  Ereignisse im Lauf: ${ref.buch.join(", ") || "-"}`);
  if (NUR_WEG) { await schliessen(); process.exit(0); }

  // --- 2. Derselbe Lauf ohne ein einziges Sichern: Sichern darf nichts aendern.
  const sauber = await werten(`(async () => {
    const T = __treue; const s = await T.neustart(${STARTWERT});
    const masken = ${JSON.stringify(masken)};
    const t2 = new Set(${JSON.stringify(ref.stellen.map((o) => o.t2))});
    const P = {};
    for (let f = 0; f < masken.length; f++) {
      T.schritt(s, masken[f]);
      if (t2.has(f + 1)) P[f + 1] = s.zustandsPruefsumme();
    }
    return P;
  })()`, 900_000);
  const gestoert = ref.stellen.filter((o) => sauber[o.t2] !== o.P);
  console.log(gestoert.length
    ? `ROT  Sichern veraendert den Lauf: ${gestoert.length} Pruefsummen anders als ohne Sichern.`
    : `GRUEN Sichern veraendert nichts: ${ref.stellen.length} Pruefsummen gleich wie ohne Sichern.`);
  if (gestoert.length) rot++;

  // --- 3. Jede Stelle: laden in dieselbe Szene, laden in eine frische Szene.
  const art = (v) => v ? "gleich" : "ANDERS";
  const zeilen = [];
  for (const [nr, o] of ref.stellen.entries()) {
    const fall = {};
    for (const wie of VERGESSEN ? ["dieselbe"] : ["dieselbe", "frisch"]) {
      const e = await werten(`(async () => {
        const T = __treue;
        let s = T.hol();
        ${wie === "frisch" ? `s = await T.neustart(${STARTWERT + 1000 + nr});` : ""}
        ${VERGESSEN && wie === "dieselbe" ? `
        const pfad = ${JSON.stringify(VERGESSEN)};
        const teile = pfad.split(".");
        const ziel = () => teile.slice(0, -1).reduce((o, k) => o[k], s);
        const alt = ["koerperfolge", "suchbaum"].includes(pfad) ? null
          : structuredClone(ziel()[teile.at(-1)]);
        s.standLaden(${JSON.stringify(o.stand1)});
        const welt = s.physics.world;
        if (pfad === "koerperfolge") {
          const alle = [...welt.bodies];
          const wolf = alle.filter((b) => b === s.wolf.body);
          welt.bodies.clear();
          for (const b of [...wolf, ...alle.filter((b) => b !== s.wolf.body)]) welt.bodies.add(b);
        } else if (pfad === "suchbaum") {
          const fest = [...welt.staticBodies];
          welt.staticTree.clear();
          for (const b of fest) welt.staticTree.insert(b);
        } else ziel()[teile.at(-1)] = alt;` : `
        s.standLaden(${JSON.stringify(o.stand1)});`}
        const masken = ${JSON.stringify(masken.slice(o.t1, o.t2))};
        for (const m of masken) T.schritt(s, m);
        return { P: s.zustandsPruefsumme(), teile: s.zustandsTeile(),
                 stand2: s.standSichern(), buch: s.ereignisbuch() };
      })()`, 300_000);
      const teile = o.teile.map((t, i) => t === e.teile[i] ? null
        : `    ${t}\n    -> ${e.teile[i] ?? "(fehlt)"}`).filter(Boolean);
      if (e.teile.length > o.teile.length)
        teile.push(...e.teile.slice(o.teile.length).map((t) => `    (zusaetzlich) ${t}`));
      fall[wie] = {
        P: e.P === o.P, teile,
        stand: unterschiede(o.stand2, e.stand2, "stand"),
        buch: unterschiede(o.buch, e.buch, "buch"),
      };
    }
    const gruen = Object.values(fall).every((f) => f.P && !f.stand.length && !f.buch.length);
    if (!gruen) rot++;
    zeilen.push(`${gruen ? "GRUEN" : "ROT  "} #${String(nr + 1).padStart(2)} Bild ${String(o.t1).padStart(5)}`
      + ` Kachel ${String(o.x).padStart(6)}  ${o.grund.padEnd(12)} [${o.merk.join(",")}]`
      + `  dieselbe: P ${art(fall.dieselbe.P)}, Stand ${art(!fall.dieselbe.stand.length)},`
      + ` Buch ${art(!fall.dieselbe.buch.length)}`
      + (fall.frisch ? ` | frisch: P ${art(fall.frisch.P)}, Stand ${art(!fall.frisch.stand.length)},`
      + ` Buch ${art(!fall.frisch.buch.length)}` : ""));
    if (!gruen) for (const [wie, f] of Object.entries(fall)) {
      if (f.teile.length) zeilen.push(`  ${wie}: abweichende zustandsTeile:\n${f.teile.join("\n")}`);
      if (f.stand.length) zeilen.push(`  ${wie}: abweichender Stand:\n    ${f.stand.join("\n    ")}`);
      if (f.buch.length) zeilen.push(`  ${wie}: abweichendes Ereignisbuch:\n    ${f.buch.join("\n    ")}`);
    }
  }
  console.log(zeilen.join("\n"));
  const lagen = ["luft", "treffer", "kahn", "klappe", "fluegel", "walm", "sturz", "nah", "fern", "feindball", "schwindet"];
  const fehlt = lagen.filter((n) => !ref.stellen.some((o) => o.merk.includes(n)));
  console.log(`Abgedeckte Lagen: ${lagen.filter((n) => !fehlt.includes(n)).join(", ")}`
    + (fehlt.length ? `; NICHT abgedeckt: ${fehlt.join(", ")}` : ""));

  // --- 4. Zeit: Laden gegen Abspielen vom Levelanfang.
  if (MIT_ZEIT) {
    for (const ziel of [150, 250]) {
      const ort = await werten(`(async () => {
        const T = __treue; const s = await T.neustart(${STARTWERT});
        const masken = ${JSON.stringify(masken)};
        for (let f = 0; f < masken.length; f++) {
          T.schritt(s, masken[f]);
          if (s.wolf.x / ${KACHEL} >= ${ziel})
            return { t: f + 1, x: +(s.wolf.x / ${KACHEL}).toFixed(2), P: s.zustandsPruefsumme(),
                     stand: s.standSichern() };
        }
        return null;
      })()`, 900_000);
      if (!ort) { console.log(`Zeit bis Kachel ${ziel}: diese Tastenfolge kommt nicht hin - nicht gemessen.`); continue; }
      const json = JSON.stringify(ort.stand);
      const spielen = [], spielenGesamt = [], laden = [], ladenGesamt = [], frisch = [], frischGesamt = [];
      for (let w = 0; w < 5; w++) {
        let a = performance.now();
        const e1 = await werten(`(async () => {
          const T = __treue; const s = await T.neustart(${STARTWERT});
          const masken = ${JSON.stringify(masken.slice(0, ort.t))};
          const a = performance.now();
          for (const m of masken) T.schritt(s, m);
          return { ms: performance.now() - a, P: s.zustandsPruefsumme() };
        })()`, 900_000);
        spielenGesamt.push(performance.now() - a); spielen.push(e1.ms);
        if (e1.P !== ort.P) { console.log(`ROT  Abspielen bis ${ziel} landet woanders.`); rot++; }
        a = performance.now();
        const e2 = await werten(`(() => { const s = __treue.hol(); const a = performance.now();
          s.standLaden(${json}); return { ms: performance.now() - a, P: s.zustandsPruefsumme() }; })()`);
        ladenGesamt.push(performance.now() - a); laden.push(e2.ms);
        if (e2.P !== ort.P) { console.log(`ROT  Laden bei ${ziel} gibt eine andere Pruefsumme.`); rot++; }
        a = performance.now();
        const e3 = await werten(`(async () => { const s = await __treue.neustart(${STARTWERT + 77});
          const a = performance.now(); s.standLaden(${json});
          return { ms: performance.now() - a, P: s.zustandsPruefsumme() }; })()`);
        frischGesamt.push(performance.now() - a); frisch.push(e3.ms);
        if (e3.P !== ort.P) { console.log(`ROT  Laden (frisch) bei ${ziel} gibt eine andere Pruefsumme.`); rot++; }
      }
      // Wie die heutigen Botlaeufe: nach jedem Bild dem Browser Luft lassen.
      let a = performance.now();
      const e4 = await werten(`(async () => {
        const T = __treue; const s = await T.neustart(${STARTWERT});
        const masken = ${JSON.stringify(masken.slice(0, ort.t))};
        const a = performance.now();
        for (const m of masken) { T.schritt(s, m); await new Promise((r) => setTimeout(r, 0)); }
        return { ms: performance.now() - a };
      })()`, 900_000);
      const mitPause = performance.now() - a;
      const f = (x) => `${x.toFixed(1)} ms`;
      console.log(`Zeit bis Kachel ${ziel} (erreicht ${ort.x} in Bild ${ort.t}, Stand ${(json.length / 1024).toFixed(0)} KB JSON), Median aus 5:`);
      console.log(`  Abspielen vom Levelanfang, enge Schleife: ${f(median(spielen))} in der Seite, `
        + `${f(median(spielenGesamt))} mit Neustart und CDP`);
      console.log(`  Abspielen mit setTimeout(0) je Bild (wie botLauf): ${f(e4.ms)} in der Seite, ${f(mitPause)} gesamt (1 Lauf)`);
      console.log(`  Laden in dieselbe Szene: ${f(median(laden))} in der Seite, ${f(median(ladenGesamt))} mit CDP und JSON`);
      console.log(`  Laden in frisch gestartete Szene: ${f(median(frisch))} in der Seite, `
        + `${f(median(frischGesamt))} mit Neustart, CDP und JSON`);
    }
  }
} finally {
  try { await werten(`(() => { const s = __treue.hol(); s.bot?.anhalten(); s.schleifeWecken(); return 1; })()`); }
  catch { /* egal */ }
  await schliessen();
}
console.log(rot ? `ROT: ${rot} Befunde.` : "GRUEN: alle Stellen treu.");
process.exit(rot ? 1 : 0);
