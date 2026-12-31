#!/usr/bin/env node
/**
 * DER LERNER - Go-Explore fuer ein Level: Archiv, zurueckkehren, erkunden.
 *
 * Aufruf (Spielserver mit eigenem Port, siehe docs/bot-und-pruefen.md, "Wiederholbar messen"):
 *   SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs [probe] [durchkommer]
 *        [--arbeiter 3] [--port 9490] [--minuten 60] [--startwert 7]
 *        [--archiv <pfad>] [--ohne-archiv] [--bis-x 250] [--bis-geschafft]
 *        [--vergessen-ab 54] [--pruefen-alle] [--nur-pruefen] [--bestweg 3] [--sichtbar] [--saat 1]
 *
 *   --zeichnen      auch beim Ueben zeichnen (langsamer, dasselbe Spiel)
 *   --ohne-archiv   frisch anfangen; ein vorhandenes Archiv wird NICHT gelesen
 *                   (und ueberschrieben, wenn --archiv nicht woanders hinzeigt)
 *   --bis-x <x>     aufhoeren, sobald der Bestwert x erreicht - fuer die A/B-Messung
 *   --bis-geschafft aufhoeren, sobald der Lerner durchs Stadiontor ist
 *   --pruefen-alle  beim Start JEDE Zelle nachpruefen, nicht nur eine Stichprobe
 *   --nur-pruefen   nachpruefen, Archiv schreiben, fertig (Leveldaten geaendert?)
 *   --bestweg <n>   den besten Weg n-mal vom Levelanfang abspielen und vergleichen
 *   --bauplan       (mit --bestweg) das Level aus seinem Bauplan spielen (ADR 0094)
 *
 * ANHALTEN UND SPERRE (fuer das Debug-Menue, gilt aber fuer jeden Start):
 *   <archiv>.halt   anlegen = sanft anhalten. Geprueft zwischen zwei Runden
 *                   und beim Nachpruefen; der Lerner schreibt das Archiv mit
 *                   laeuft:false, schliesst seine Chromes und loescht die Datei.
 *   <archiv>.lauf   legt der Lerner beim Start an (pid, Ports, Spiel-URL) und
 *                   loescht sie am Ende. Lebt der Prozess darin noch, startet
 *                   kein zweiter Lerner auf dasselbe Archiv - zwei Schreiber
 *                   ueberschrieben sich alle zwei Sekunden gegenseitig.
 *
 * WARUM SO (Hintergrund: wissen/2026-12-18-selbstlernende-testbots.md,
 * Entscheidung: decisions/0029-der-lerner-kehrt-zurueck.md)
 *
 * Die alten Bots hatten EINEN Ankerpunkt - die weiteste Stelle. Fiel ihnen
 * dort nichts ein, wiederholten sie denselben Fehler. Hier gibt es ein
 * Archiv aus vielen Zellen, und jede ist ein Ort, von dem aus es weitergehen
 * kann:
 *
 *   1. AUSWAEHLEN   eine Zelle, gewichtet (siehe `gewicht`)
 *   2. ZURUECK      ihren Spielstand laden (ms) - oder, wenn keiner da ist,
 *                   ihre Folge vom Levelanfang abspielen; das ist zugleich
 *                   die Nachpruefung, dass sie noch dorthin fuehrt
 *   3. ERKUNDEN     30-120 Bilder aus Bausteinen, gewichtet nach dem Grund,
 *                   der an dieser Zelle zuletzt gemeldet wurde
 *   4. EINTRAGEN    jede neue (oder besser erreichte) Zelle mit Folge und Stand
 *
 * Das Archiv bleibt ueber Sitzungen (Z4) und wird beim Start nachgeprueft
 * (Z5). Schema: probe/archiv-schema.md.
 *
 * WAS NICHT GESPEICHERT WIRD: Spielstaende. Sie leben nur im Speicher dieses
 * Prozesses (gepackt, mit Obergrenze). Ein Stand ist ~165 KB JSON und an
 * genau diesen Bau gebunden; ein Archiv voller Staende waere riesig und nach
 * der naechsten Codeaenderung stumm falsch. Die FOLGE dagegen ist der
 * Beweis: Sie wird beim ersten Gebrauch in einer Sitzung vom Levelanfang
 * abgespielt, und erst wenn sie in ihrer Zelle landet, gilt die Zelle - und
 * dabei faellt der Stand gleich mit ab.
 */
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, constants as osStufen, setPriority } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { messChrome, OHNE_BILD } from "./mess-chrome.mjs";
import { NAME_OK, ORT } from "./lern-level.mjs";

// ------------------------------------------------------------ Schalter --

const ARG = process.argv.slice(2);
const schalter = (n, vor) => { const i = ARG.indexOf(n); return i < 0 ? vor : (ARG[i + 1] ?? vor); };
const hat = (n) => ARG.includes(n);
const MIT_WERT = new Set(["--arbeiter", "--port", "--minuten", "--startwert", "--archiv",
  "--bis-x", "--vergessen-ab", "--bestweg", "--saat", "--url"]);
const FREI = ARG.filter((a, i) => !a.startsWith("--") && !MIT_WERT.has(ARG[i - 1]));
const LEVEL = FREI[0] ?? "probe";
const PERSONA = FREI[1] ?? "durchkommer";
if (!NAME_OK.test(LEVEL) || !NAME_OK.test(PERSONA)) {
  console.error("Aufruf: lerner.mjs [level] [persona] [--schalter]"); process.exit(2);
}
/**
 * MEHR ARBEITER SIND NICHT SCHNELLER. Gemessen am 19.12. auf 8 Kernen (16 Threads),
 * gleiches Archiv, gleiche Saat: 3 schaffen 26 Versuche/s, 6 schaffen 36, 12 nur
 * noch 13 - bei 100 % Last, und nebenher ruckelte ein Stream. Die Grenze sind die echten
 * Kerne, zwei bleiben frei.
 */
const ARBEITER_HOECHSTENS = Math.max(1, Math.floor(availableParallelism() / 2) - 2);
const ARBEITER = Math.max(1, Math.min(ARBEITER_HOECHSTENS, Number(schalter("--arbeiter", 3))));
if (Number(schalter("--arbeiter", 3)) > ARBEITER)
  console.log(`Nur ${ARBEITER} Arbeiter: mehr macht diesen Rechner langsamer, nicht schneller.`);
// Wer am Rechner sitzt, geht vor. Die Chromes brauchen es einzeln (chromeZurueckstellen).
setPriority(osStufen.priority.PRIORITY_LOW);
const PORT = Number(schalter("--port", 9490));
const MINUTEN = Number(schalter("--minuten", 60));
const STARTWERT = Number(schalter("--startwert", 7));
const ARCHIV = schalter("--archiv", join(ORT, "probe", `${LEVEL}-archiv-${PERSONA}.json`));
const OHNE_ARCHIV = hat("--ohne-archiv");
/** Geuebt wird ohne Bild; wer zusieht oder den Zielweg prueft, bekommt eins. */
const OHNE_ZEICHNEN = !hat("--sichtbar") && !hat("--zeichnen") && !hat("--bestweg");
const BIS_X = schalter("--bis-x", null) === null ? null : Number(schalter("--bis-x"));
const BIS_GESCHAFFT = hat("--bis-geschafft");
const PRUEFEN_ALLE = hat("--pruefen-alle") || hat("--nur-pruefen");
/**
 * Auch die Prozesse EINES Chrome auf die niedrigste Stufe. Geerbt reicht nicht:
 * Chrome setzt gerade die Prozesse, die rechnen (renderer, gpu), beim Laden selbst
 * wieder hoch. Schlaegt es fehl, lernt der Arbeiter trotzdem.
 */
async function chromeZurueckstellen(port) {
  let ws;
  try {
    const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
    ws = new WebSocket(webSocketDebuggerUrl);
    const antwort = await new Promise((ja, nein) => {
      setTimeout(() => nein(new Error("keine Antwort")), 5000).unref();
      ws.onerror = () => nein(new Error("keine Verbindung"));
      ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: "SystemInfo.getProcessInfo" }));
      ws.onmessage = (e) => ja(JSON.parse(e.data));
    });
    for (const { id } of antwort.result.processInfo)
      try { setPriority(id, osStufen.priority.PRIORITY_LOW); } catch { /* schon beendet */ }
  } catch (f) { console.log(`[${port}] Prioritaet nicht gesenkt: ${f.message}`); }
  finally { ws?.close(); }
}

const NUR_PRUEFEN = hat("--nur-pruefen");
/**
 * WAS HINTER EINER GEAENDERTEN STELLE LIEGT, GLEICH VERGESSEN. Aendert sich
 * etwas, ueber das JEDER Weg fuehrt (eine Bruecke), ist dahinter fast alles
 * hinfaellig. Am 19.12. spielte --pruefen-alle dafuer 1388 Wege nach und
 * bestaetigte 20 Zellen, in elf Minuten, bei 26 000 noch offenen.
 */
const VERGESSEN_AB = schalter("--vergessen-ab", null) === null ? null : Number(schalter("--vergessen-ab"));
const BESTWEG = Number(schalter("--bestweg", 0));
const SICHTBAR = hat("--sichtbar");
/**
 * --bauplan (nur mit --bestweg): Das Spiel spielt das Level aus seinem Bauplan statt aus dem Modul
 * (`?bauplan=<level>`, ADR 0094). Gleiche Leveldaten heisst gleiche Pruefsumme; dass die Szene
 * wirklich den Bauplan spielt, fragt einrichten() nach. So beweist ein Bestweg den Laufzeit-Pfad.
 */
const BAUPLAN = hat("--bauplan");
if (BAUPLAN && !hat("--bestweg")) { console.error("--bauplan nur zusammen mit --bestweg"); process.exit(2); }
const URL_SPIEL = (() => {
  const u = schalter("--url", process.env.SPIEL_URL ?? "http://localhost:5180/");
  if (!BAUPLAN) return u;
  const x = new URL(u); x.searchParams.set("bauplan", LEVEL); return x.href;
})();

/**
 * WIE VIELE ERKUNDUNGEN JE AUFRUF IN DER SEITE. Ein Aufruf ueber CDP
 * kostet Zeit und einen Stand (165 KB) hin; vier Versuche von derselben
 * Zelle teilen sich das. Mehr waeren weniger Auswahl - Go-Explore lebt
 * davon, dass oft neu gewaehlt wird.
 */
const JE_AUFRUF = 4;
/** Zellen in den letzten so vielen Bildern vor einem Tod sind meist schon verloren. */
const VOR_TOD = 12;
/** Gepackte Staende im Speicher; aeltere fallen heraus und werden bei Bedarf nachgespielt. */
const STAENDE_HOECHSTENS = 6000;
/** Wie viele Zellen beim Nachpruefen ihren Stand gleich mitbringen. */
const STAENDE_JE_NACHSPIEL = 12;
const EREIGNISSE_HOECHSTENS = 5000;

// ------------------------------------------------------------ Zufall --

/** mulberry32 - fest gesaet, damit die Entscheidungen des Lerners nachvollziehbar sind. */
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
const zufall = zufallMit(Number(schalter("--saat", Date.now() % 1e9)));
const ganz = (a, b) => a + Math.floor(zufall() * (b - a + 1));

// ------------------------------------------------------------- Level --

const L = await import(pathToFileURL(join(ORT, "src", "logik", `level-${LEVEL}.ts`)).href);
const { levelPruefsumme } = await import(
  pathToFileURL(join(ORT, "src", "logik", "level-pruefsumme.ts")).href);
const LEVEL_SUMME = levelPruefsumme(L);
/**
 * Hinter dem letzten Ball und Pokal gibt es nichts mehr, was den Pokal
 * fuellt. Wer dort mit zu wenig steht, kommt nicht durch das Tor - es sei
 * denn, er geht den ganzen Weg zurueck. Aus den Leveldaten, nicht getippt.
 */
const LETZTE_FUELLE = Math.max(...L.BAELLE.map((b) => b[0]), ...L.POKALE.map((p) => p[0]),
  ...(L.ZETTEL ?? []).map((z) => z[0]),
  ...L.FUECHSE.map((f) => f[3]), ...(L.KEILER ?? []).map((k) => k[3]));
const STADION_X = L.STADION.x;
const TOR_BRAUCHT = L.GRENZEN.bronze, TOR_BAELLE = L.GRENZEN.torBaelle;

/**
 * WAS LIEGT NOCH HINTER IHM? Daran misst sich der Sammler.
 *
 * WELCHE, NICHT WIE VIELE. Zuerst verglich er Zahlen: so viele getreten, so
 * viele lagen links. Im Lauf vom 19.12. galt er damit als "lueckenlos bis
 * 249", und in jedem nachgespielten Weg fehlte der Ball unter dem Steg bei
 * 157 - einer, den er schon VOR sich getreten hatte, glich ihn in der Zahl
 * aus. Darum traegt jede Zelle `baelle`: ein Bit je Zeile in BAELLE (die
 * `nr` des Balls). `null` heisst: aus einem aelteren Archiv, wird beim
 * naechsten Nachspielen ergaenzt; bis dahin gilt die Zahl.
 */
const BALL_X = L.BAELLE.map((b) => b[0]);
// Der Einkaufszettel zaehlt mit: Auch was auf ihm steht, soll der Sammler nicht liegen lassen.
const POKAL_X = [...L.POKALE, ...(L.ZETTEL ?? [])].map((p) => p[0]);
const liegtVor = (liste, x) => liste.reduce((n, p) => n + (p < x ? 1 : 0), 0);
const ballNamen = (nrn) => nrn.map((i) => `${L.BAELLE[i][0]}${L.BAELLE[i][1] ? " " + L.BAELLE[i][1] : ""}`);
/**
 * Ist Ball i in der Maske? Gerechnet, nicht mit `&`: Bitoperationen schneiden
 * auf 32 Bit ab, und ein langes Level hat mehr Baelle. Als Zahl traegt die
 * Maske 53.
 */
const getretenIst = (maske, i) => Math.floor(maske / 2 ** i) % 2 === 1;
if (L.BAELLE.length > 53) { console.error(`${L.BAELLE.length} Baelle - die Ballmaske traegt 53.`); process.exit(2); }
/** Nummern der Baelle links von x, die der Weg nicht getreten hat. */
const offenVor = (baelle, x) => BALL_X.flatMap((b, i) => (b < x && !getretenIst(baelle, i) ? [i] : []));
/**
 * ZURUECKGEHEN LOHNT SICH. Am Steg bei 157 liegt ein Ball oben und einer
 * darunter; wer beide will, muss umkehren. In 60.000 Versuchen tat er es nie:
 * Seine Bausteine gehen nach rechts, nach links treten konnte er gar nicht,
 * und wer zwei Kacheln weiter war, galt schon als gescheitert. Eine Suche mit
 * gespiegelten Bausteinen fand beide Baelle in unter 20 Sekunden.
 * Darum: Was hoechstens so viele Kacheln hinter ihm liegt, ist noch nicht
 * liegen gelassen, und die halbe Erkundung geht dorthin (`umkehren`).
 */
const SAMMEL_SPIELRAUM = 7;
/** Liegt knapp hinter ihm noch ein Ball, den er holen koennte? */
const umkehren = (z) => PERSONA === "sammler" && z.baelle != null
  && BALL_X.some((b, i) => !getretenIst(z.baelle, i) && b < z.x + 1 && b > z.x - SAMMEL_SPIELRAUM);
function zurueckgelassen(z) {
  const x = z.x - SAMMEL_SPIELRAUM;
  const baelle = z.baelle == null ? Math.max(0, liegtVor(BALL_X, x) - z.getreten)
    : offenVor(z.baelle, x).length;
  // Ein verlorener Ball (angerempelt, ertrunken) ist sofort vorbei, nicht erst nach dem Spielraum.
  return Math.max(baelle, z.platin === false ? 1 : 0) + Math.max(0, liegtVor(POKAL_X, x) - z.pokale);
}

// ------------------------------------------------------------- Folgen --

const laenge = (f) => f.reduce((s, a) => s + a.n, 0);
/** Die ersten n Bilder einer Folge. */
function anfang(f, n) {
  const aus = [];
  for (const a of f) {
    if (n <= 0) break;
    const k = Math.min(a.n, n);
    aus.push({ t: a.t, n: k });
    n -= k;
  }
  return aus;
}
/** a dann b, gleiche Abschnitte an der Naht zusammengelegt. */
function verketten(a, b) {
  const aus = a.map((x) => ({ ...x }));
  for (const x of b) {
    const l = aus.at(-1);
    if (l && l.t === x.t) l.n += x.n; else aus.push({ ...x });
  }
  return aus;
}
/** Ist a der Anfang von b (in Bildern)? Dann ging der Weg nach b durch a. */
function istAnfang(a, b) {
  if (a.length > b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].t !== b[i].t) return false;
    if (i < a.length - 1 ? a[i].n !== b[i].n : a[i].n > b[i].n) return false;
  }
  return true;
}

// --------------------------------------------------------- Bausteine --

/**
 * DER VORRAT, aus dem erkundet wird - Bewegungen, wie ein Mensch sie
 * macht, nicht Bild-fuer-Bild-Rauschen. Reiner Zufall je Bild wuerde fast
 * nie einen ganzen Sprung halten oder zwei Sekunden warten, bis die Klappe
 * liegt; ein Baustein tut es mit einem Griff. Die Spannen kommen aus dem
 * Spiel: ein voller Sprung haelt ~0,4 s, die Klappe braucht ~3 s, ein
 * Fuchs wirft alle 4,2 s.
 */
const BAUSTEINE = {
  laufen:       () => [["R", ganz(8, 40)]],
  warten:       () => [["", ganz(8, 60)]],
  kurzSprung:   () => [["RJ", ganz(3, 9)], ["R", ganz(6, 28)]],
  langSprung:   () => [["RJ", ganz(14, 26)], ["R", ganz(8, 32)]],
  // Den Absprung verschieben: dasselbe Hindernis, ein paar Bilder frueher/spaeter.
  zeitSprung:   () => [["R", ganz(1, 16)], ["RJ", ganz(6, 26)], ["R", ganz(4, 28)]],
  standSprung:  () => [["J", ganz(8, 24)], ["RJ", ganz(0, 10)], ["R", ganz(8, 26)]],
  ducken:       () => [["D", ganz(8, 30)]],
  duckGang:     () => [["RD", ganz(15, 70)]],
  // Zurueck und Anlauf nehmen - das, was der alte Bot nie konnte.
  anlauf:       () => [["L", ganz(8, 40)], ["R", ganz(4, 20)], ["RJ", ganz(14, 26)], ["R", ganz(8, 24)]],
  zurueck:      () => [["L", ganz(6, 30)]],
  schiessen:    () => [["S", ganz(4, 12)], ["", ganz(4, 18)]],
  laufSchuss:   () => [["RS", ganz(10, 40)]],
  sprungDucken: () => [["RJ", ganz(8, 20)], ["RD", ganz(10, 34)]],
  sprungSchuss: () => [["RJ", ganz(6, 20)], ["RS", ganz(6, 20)]],
  ueberSprung:  () => [["R", ganz(0, 10)], ["RJ", ganz(18, 26)], ["R", ganz(16, 40)]],
  rueckSprung:  () => [["LJ", ganz(10, 24)], ["L", ganz(6, 20)]],
};
const GRUNDGEWICHT = {
  laufen: 4, warten: 1, kurzSprung: 2, langSprung: 2, zeitSprung: 2, standSprung: 1,
  ducken: 0.5, duckGang: 0.7, anlauf: 1, zurueck: 0.5, schiessen: 1, laufSchuss: 2,
  sprungDucken: 0.5, sprungSchuss: 1, ueberSprung: 1, rueckSprung: 0.3,
};
/**
 * NACH DEM GRUND GEWICHTET - die Antwort, die der Grund nahelegt, kommt
 * oefter, die anderen bleiben moeglich. Decke heisst ducken, Wand heisst
 * hoeher oder mit Anlauf, Wasser heisst anderer Absprung, ein Gegner heisst
 * warten, schiessen, drueberspringen. Genau diese Unterscheidung macht die
 * Szene mit `steckGrund` - sonst kann ein Bot nur eine Sorte Fehler machen.
 */
const NACH_GRUND = {
  "steckt:wand": { langSprung: 3, anlauf: 3, standSprung: 2, zeitSprung: 2, laufen: 0.5 },
  "steckt:decke": { ducken: 4, duckGang: 6, sprungDucken: 3, langSprung: 0.3, ueberSprung: 0.3 },
  "steckt:kante": { zeitSprung: 3, langSprung: 2, kurzSprung: 2, anlauf: 2 },
  "tod:wasser": { zeitSprung: 4, kurzSprung: 2, langSprung: 2, anlauf: 2, warten: 1.5, laufen: 0.5 },
  "tod:loch": { zeitSprung: 4, kurzSprung: 2, langSprung: 2, anlauf: 2, laufen: 0.5 },
  gegner: { warten: 3, schiessen: 3, laufSchuss: 2, ueberSprung: 3, zurueck: 2,
            sprungSchuss: 2, ducken: 1.5, standSprung: 2 },
};
function grundGewichte(grund) {
  if (!grund || zufall() < 0.25) return GRUNDGEWICHT;   // ein Viertel ohne Vorurteil
  const g = grund.startsWith("treffer:") || grund === "tod:gegner" ? NACH_GRUND.gegner
    : NACH_GRUND[grund];
  if (!g) return GRUNDGEWICHT;
  const w = { ...GRUNDGEWICHT };
  for (const [k, f] of Object.entries(g)) w[k] *= f;
  return w;
}
function bausteinWaehlen(w) {
  const summe = Object.values(w).reduce((s, x) => s + x, 0);
  let r = zufall() * summe;
  for (const [k, x] of Object.entries(w)) { r -= x; if (r <= 0) return k; }
  return "laufen";
}
/**
 * Eine Erkundung: 30-120 Bilder, Bausteine aneinander - und jede siebte
 * 180-240 Bilder lang. Warum die Ausnahme: Die Szene meldet "steckt" erst
 * nach drei Sekunden ohne Fortschritt (STECKT_NACH, logik/ereignisse.ts),
 * und eine Zelle wird bei ihrer ERSTEN Ankunft gesichert, die Haltezeit
 * steht dann fast bei null. Mit hoechstens 120 Bildern sah der Lerner nie
 * eine Wand oder Decke - im ersten echten Archiv stand kein einziges
 * "steckt" -, und die Gewichte fuer Wand und Decke liefen ins Leere.
 */
const spiegeln = (t) => t.replace(/[LR]/g, (c) => (c === "L" ? "R" : "L"));
function erkundungsFolge(grund, zurueck = false) {
  // Erst zurueck, dann in der Regel wieder vorwaerts: gespiegelt ist ein Stueck, nicht alles.
  const umkehrBis = zurueck && zufall() < 0.5 ? ganz(30, 120) : 0;
  const ziel = zufall() < 1 / 7 ? ganz(180, 240) : ganz(30, 120);
  const w = grundGewichte(grund);
  const namen = [];
  let f = [];
  while (laenge(f) < ziel) {
    const b = bausteinWaehlen(w);
    namen.push(b);
    const um = laenge(f) < umkehrBis;
    f = verketten(f, BAUSTEINE[b]().filter(([, n]) => n > 0).map(([t, n]) => ({ t: um ? spiegeln(t) : t, n })));
  }
  return { folge: anfang(f, ziel), namen };
}

// ------------------------------------------------------------- Archiv --

const jetztText = (ms = Date.now()) => {
  const d = new Date(ms), z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
    + `T${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`;
};
const zelleTeile = (k) => {
  // Viertes Feld: Durchkommer die Fuellstufe, Sammler die getretenen Baelle (fuenftes: Pokale).
  const [x, h, b, f, p] = k.split("|");
  return { kachel: Number(x), y: Number(h) / 2, boden: b === "b", stufe: Number(f ?? 0),
           ...(PERSONA === "sammler" ? { getreten: Number(f ?? 0), pokale: Number(p ?? 0) } : {}) };
};
/**
 * WANN IST EIN WEG ZU EINER ZELLE BESSER als der, der schon drinsteht?
 *
 * Das Schema sagte "der kuerzeste". Fuer den Durchkommer reicht das nicht:
 * In einer Fuellstufe (fuenf Baelle breit) ist der Weg mit mehr im Pokal
 * der bessere, auch wenn er laenger ist - er kommt eher durchs Tor. Eine
 * Karte zaehlt wie fuenf Baelle: Wer zwei Karten hat, ist einen Treffer vom
 * Platzverweis entfernt. Erst bei gleicher Guete entscheidet die Kuerze.
 *
 * Das Tor will auch TOR_BAELLE getretene Baelle (ADR 0032). Bis dahin zaehlt
 * jeder drei Punkte extra: Sonst verdraengte ein Weg mit vollem Pokal und
 * null Baellen den, der wirklich durchs Tor kommt.
 */
const guete = (gefuellt, karten, getreten) =>
  gefuellt - 5 * karten + 3 * Math.min(getreten ?? 0, TOR_BAELLE);
const besser = (g, bilder, alt) => !alt || g > alt.g || (g === alt.g && bilder < alt.bilder);

const A = {
  level: LEVEL, levelPruefsumme: LEVEL_SUMME, persona: PERSONA, startwert: STARTWERT,
  startKachel: null, stand: jetztText(), laeuft: true, versuche: 0,
  zellen: new Map(), ereignisse: [], ereignisZaehler: {},
  bestwert: null, ziel: null, veraendert: [], arbeiter: [], sitzungen: [],
  stichproben: { gut: 0, schlecht: 0, letzte: [] },
};
/** Spielstaende: Zelle -> gepacktes JSON. Map haelt die Einfuegefolge - die aelteste fliegt. */
const staende = new Map();
/** Fuer die Seiten: was sich am Archiv geaendert hat, damit sie wissen, was schon bekannt ist. */
const aenderungen = [];
/** In dieser Sitzung gefunden oder nachgeprueft - nur von solchen Zellen wird erkundet. */
const gueltig = new Set();

/**
 * WEGE STATT VOLLER FOLGEN IM ARCHIV.
 *
 * Jede Zelle hat ihre Folge vom Levelanfang. Ausgeschrieben je Zelle waren
 * das nach zwei Minuten 13 MB fuer 8000 Zellen - fast alles Wiederholung,
 * denn die Zellen einer Erkundung teilen sich ihren ganzen Weg bis auf die
 * letzten Bilder. Darum steht im Archiv ein Baum: Ein Weg ist "die ersten
 * `ab` Bilder von Weg `von`, dann `rest`", eine Zelle ist "die ersten
 * `bilder` Bilder von Weg `weg`". Ein Weg wird nie geaendert - wird eine
 * Zelle spaeter besser erreicht, zeigt sie auf einen neuen Weg, und der alte
 * bleibt fuer alle, die auf ihm aufbauen. Geschrieben werden nur Wege, die
 * noch jemand braucht. Im Speicher steht die Folge je Zelle ausgeschrieben.
 */
const wege = new Map();
let naechsterWeg = 1;
function wegAnlegen(von, ab, rest) {
  const id = naechsterWeg++;
  wege.set(id, { von, ab, rest });
  return id;
}
function wegFolge(id, n) {
  const w = wege.get(id);
  if (!w) throw new Error(`Weg ${id} fehlt im Archiv`);
  if (w.von === null || w.von === undefined) return anfang(w.rest, n);
  if (n <= w.ab) return wegFolge(w.von, n);
  return verketten(wegFolge(w.von, w.ab), anfang(w.rest, n - w.ab));
}

function standSetzen(k, json) {
  staende.delete(k);
  staende.set(k, deflateRawSync(Buffer.from(json), { level: 1 }));
  if (staende.size > STAENDE_HOECHSTENS) staende.delete(staende.keys().next().value);
}
function standHolen(k) {
  const b = staende.get(k);
  if (!b) return null;
  staende.delete(k); staende.set(k, b);   // zuletzt benutzt nach hinten
  return inflateRawSync(b).toString();
}

function zelleSetzen(k, z) {
  A.zellen.set(k, z);
  aenderungen.push([k, z.g, z.bilder]);
}
function zelleEntfernen(k) {
  A.zellen.delete(k);
  staende.delete(k);
  gueltig.delete(k);
  aenderungen.push([k, null, null]);
}

function archivLesen() {
  if (OHNE_ARCHIV || !existsSync(ARCHIV)) return false;
  const roh = JSON.parse(readFileSync(ARCHIV, "utf8"));
  if (roh.level !== LEVEL || roh.persona !== PERSONA)
    throw new Error(`${ARCHIV} gehoert zu ${roh.level}/${roh.persona}, nicht ${LEVEL}/${PERSONA}`);
  if (roh.beispiel) throw new Error(`${ARCHIV} ist ein Beispielarchiv - nicht zum Lernen.`);
  Object.assign(A, {
    startwert: roh.startwert, startKachel: roh.startKachel ?? null, versuche: roh.versuche ?? 0,
    ereignisse: roh.ereignisse ?? [], ereignisZaehler: roh.ereignisZaehler ?? {},
    ziel: roh.ziel ?? null, veraendert: roh.veraendert ?? [], sitzungen: roh.sitzungen ?? [],
    stichproben: roh.stichproben ?? A.stichproben, altePruefsumme: roh.levelPruefsumme,
    alteRegeln: roh.regeln ?? { torPunkte: TOR_BRAUCHT, torBaelle: 0 },
  });
  for (const [id, w] of Object.entries(roh.wege ?? {})) wege.set(Number(id), w);
  naechsterWeg = Math.max(0, ...wege.keys()) + 1;
  // Aeltere Archive (oder fremde) tragen die Folge je Zelle aus: dann wird sie ein eigener Weg.
  const wegVon = (o) => {
    if (o.weg != null) return { weg: o.weg, folge: wegFolge(o.weg, o.bilder) };
    return { weg: wegAnlegen(null, 0, o.folge), folge: o.folge };
  };
  if (A.ziel) Object.assign(A.ziel, wegVon(A.ziel));
  for (const [k, z] of Object.entries(roh.zellen ?? {})) {
    const t = zelleTeile(k);
    A.zellen.set(k, { ...z, ...wegVon(z), x: z.x ?? t.kachel + 0.5, y: z.y ?? t.y,
      gefuellt: z.gefuellt ?? 0, karten: z.karten ?? 0,
      stufe: t.stufe, getreten: t.getreten ?? z.getreten ?? null, pokale: t.pokale ?? null,
      g: guete(z.gefuellt ?? 0, z.karten ?? 0, t.getreten ?? z.getreten) });
  }
  return true;
}

/**
 * WAS DER SAMMLER KANN - sein eigentlicher Bestwert. "Weiteste Kachel" sagt
 * ueber ihn fast nichts: Ins Stadion kam er mit null getretenen Baellen.
 *
 * `ohneVerlustBis`: die weiteste Zelle, bis zu der JEDER Ball links davon
 * getreten ist - so weit traegt der Weg zu Platin. Nur Zellen, von denen
 * bekannt ist, WELCHE Baelle es waren; eine Zahl beweist es nicht.
 * `jeBall`: in wie vielen Zellen hinter ihm jeder Ball getreten ist. Steht
 * dort 0, hat ihn noch kein Weg geholt - da steht Platin in Frage.
 */
function sammelStand() {
  if (PERSONA !== "sammler") return null;
  let meiste = null, voll = null, bekannt = 0;
  const jeBall = L.BAELLE.map((b, i) => ({ ball: ballNamen([i])[0], x: b[0], getreten: 0, liegt: 0 }));
  for (const [k, z] of A.zellen) {
    if (z.baelle != null) {
      bekannt++;
      for (let i = 0; i < jeBall.length; i++) {
        if (getretenIst(z.baelle, i)) jeBall[i].getreten++;
        else if (BALL_X[i] < z.x - SAMMEL_SPIELRAUM) jeBall[i].liegt++;
      }
    }
    if (!meiste || z.getreten > meiste.getreten || (z.getreten === meiste.getreten && z.x > meiste.x))
      meiste = { getreten: z.getreten, pokale: z.pokale, x: z.x, zelle: k,
                 ...(z.baelle == null ? {} : { fehlt: ballNamen(offenVor(z.baelle, z.x)) }) };
    if (z.baelle != null && (!voll || z.x > voll.x) && !offenVor(z.baelle, z.x).length)
      voll = { x: z.x, getreten: z.getreten, zelle: k };
  }
  return { baelleGesamt: BALL_X.length, pokaleGesamt: POKAL_X.length, meiste, ohneVerlustBis: voll,
           zielFehlt: A.ziel?.baelle == null ? null : ballNamen(offenVor(A.ziel.baelle, Infinity)),
           zellenBekannt: bekannt, jeBall };
}

function bestwertRechnen() {
  let best = null;
  for (const [k, z] of A.zellen) {
    if (!best || z.x > best.z.x || (z.x === best.z.x && z.g > best.z.g)) best = { k, z };
  }
  if (A.ziel) {
    A.bestwert = { x: A.ziel.x, zelle: A.ziel.zelle, ende: "ziel", grund: "ziel",
                   gefuellt: A.ziel.gefuellt };
    return;
  }
  if (!best) { A.bestwert = null; return; }
  const [art, grund] = (best.z.grund ?? "offen:").split(":");
  A.bestwert = { x: best.z.x, zelle: best.k, ende: art, grund: grund || null,
                 gefuellt: best.z.gefuellt };
}

/**
 * Eine Zelle je Zeile: Ein voll eingeruecktes Archiv waere ein Vielfaches
 * groesser (jeder Abschnitt vier Zeilen), und die Lernkarte liest es alle
 * zwei Sekunden.
 */
function archivText(laeuft) {
  const zellen = {};
  for (const [k, z] of [...A.zellen].sort((a, b) => a[1].bilder - b[1].bilder)) {
    zellen[k] = { weg: z.weg, bilder: z.bilder, gewaehlt: z.gewaehlt, neuDaraus: z.neuDaraus,
      gefunden: z.gefunden, geprueft: z.geprueft ?? null, versuch: z.versuch,
      x: z.x, y: z.y, gefuellt: z.gefuellt, karten: z.karten,
      ...(PERSONA === "sammler" ? { baelle: z.baelle ?? null, platin: z.platin ?? null } : { getreten: z.getreten ?? null }), zufall: z.zufall ?? null,
      grund: z.grund ?? null,
      zuletztNeu: z.zuletztNeu ?? null };
  }
  // Nur die Wege, die eine Zelle oder das Ziel noch braucht - samt ihren Vorgaengern.
  const noetig = new Set();
  const merken = (id) => { while (id != null && !noetig.has(id)) { noetig.add(id); id = wege.get(id)?.von; } };
  for (const z of A.zellen.values()) merken(z.weg);
  if (A.ziel) merken(A.ziel.weg);
  const wegeAus = {};
  for (const id of [...noetig].sort((a, b) => a - b)) wegeAus[id] = wege.get(id);
  const ziel = A.ziel ? { ...A.ziel, folge: undefined } : null;
  const o = {
    level: A.level, levelPruefsumme: LEVEL_SUMME, persona: A.persona, startwert: A.startwert,
    startKachel: A.startKachel, stand: jetztText(), laeuft, versuche: A.versuche,
    zellen, wege: wegeAus, ereignisse: A.ereignisse, ereignisZaehler: A.ereignisZaehler,
    bestwert: A.bestwert, sammeln: sammelStand(), ziel, veraendert: A.veraendert,
    regeln: { torPunkte: TOR_BRAUCHT, torBaelle: TOR_BAELLE },
    arbeiter: laeuft ? A.arbeiter : [], sitzungen: A.sitzungen, stichproben: A.stichproben,
  };
  const teile = Object.entries(o).map(([k, v]) => {
    if (k === "zellen" || k === "wege") return `${JSON.stringify(k)}: {\n` + Object.entries(v)
      .map(([zk, z]) => `  ${JSON.stringify(zk)}: ${JSON.stringify(z)}`).join(",\n") + "\n }";
    if (Array.isArray(v) && v.length && typeof v[0] === "object")
      return `${JSON.stringify(k)}: [\n` + v.map((e) => "  " + JSON.stringify(e)).join(",\n") + "\n ]";
    return `${JSON.stringify(k)}: ${JSON.stringify(v)}`;
  });
  return "{\n " + teile.join(",\n ") + "\n}\n";
}
function archivSchreiben(laeuft = true) {
  A.stand = jetztText();
  mkdirSync(dirname(ARCHIV), { recursive: true });
  const tmp = ARCHIV + ".tmp";
  writeFileSync(tmp, archivText(laeuft));
  // Unter Windows scheitert das Umbenennen, solange die Lernkarte gerade liest.
  for (let i = 0; ; i++) {
    try { renameSync(tmp, ARCHIV); return; }
    catch (f) { if (i > 40) throw f; const t = Date.now(); while (Date.now() - t < 25); }
  }
}

// ---------------------------------------------------------- Ereignisse --

/** Fortschritt, der in jedem Versuch vorkommt, gleich als Zaehler - sonst verdraengt er die Tode. */
const NUR_ZAEHLEN = new Set(["fortschritt:ball-getreten", "fortschritt:ball-verloren"]);
function zaehlen(zelle, ag, n = 1) {
  const z = A.ereignisZaehler[zelle] ??= {};
  z[ag] = (z[ag] ?? 0) + n;
}
function ereignisEintragen(e) {
  const ag = `${e.art}:${e.grund}`;
  if (NUR_ZAEHLEN.has(ag)) { zaehlen(e.zelle, ag); return; }
  A.ereignisse.push(e);
  if (A.ereignisse.length > EREIGNISSE_HOECHSTENS) {
    const alt = A.ereignisse.shift();
    zaehlen(alt.zelle, `${alt.art}:${alt.grund}`);
  }
}

// ------------------------------------------------------------- Auswahl --

/**
 * DAS GEWICHT EINER ZELLE - Go-Explore mit dem, was der Durchkommer will.
 *
 *   1/sqrt(gewaehlt+1)   selten Gewaehltes zuerst - so bleibt keine Zelle liegen
 *   Neu-Bonus            bis x3 fuer Zellen, aus denen zuletzt Neues kam;
 *                        klingt ueber ~2000 Versuche ab
 *   Persona              Durchkommer: weit rechts IN SEINER FUELLSTUFE
 *                        (sonst zoege eine leere Zelle vor dem Tor alles an
 *                        sich), mehr im Pokal hoeher, und eine Zelle hinter
 *                        dem letzten Ball mit geschlossenem Tor fast gar nicht
 *                        - von dort fuehrt nichts mehr durchs Tor
 *                        Sammler: zuerst, WIE WENIG er liegen gelassen hat
 *                        (1/(1+n)^2: ein Ball kostet drei Viertel), und
 *                        unter denen mit gleich viel die weiteste. Der
 *                        Anteil, der hier vorher stand, war hinten zu mild:
 *                        Ein fehlender Ball von zwanzig kostete ein Fuenftel,
 *                        und die Suche lief an der Luecke vorbei.
 *   Veraendert           x3 in der Naehe einer Stelle, die sich geaendert hat
 *                        (Z5: dort wird neu erschlossen)
 *
 * UND DIE HAELFTE DER ZIEHUNGEN GEHT NACH VORN: nur Zellen, die hoechstens
 * VORN_KACHELN hinter ihrer Front liegen. Das Gewicht oben rechnet im
 * Verhaeltnis zur Levellaenge; je laenger das Level, desto mehr Zellen liegen
 * hinten und desto duenner wird der Anteil der Front. Am 19.12. bekamen von
 * 24.000 Zellen die vordersten 43 in zwanzig Minuten vier Versuche, und der
 * Lerner stand, ohne dass das Level ihn aufhielt.
 */
const VORN_ANTEIL = 0.5, VORN_KACHELN = 40;
function gewichtRechner() {
  const front = [0, 0, 0, 0, 0, 0];
  for (const z of A.zellen.values())
    for (let s = 0; s <= Math.min(5, z.stufe); s++) front[s] = Math.max(front[s], z.x);
  const neuOrte = A.veraendert.filter((v) => v.sitzung === sitzungNr).map((v) => v.x);
  // Sammler: die weiteste Zelle, die hoechstens n liegen gelassen hat.
  const frontOhne = [];
  if (PERSONA === "sammler") {
    for (const z of A.zellen.values()) {
      const n = zurueckgelassen(z);
      frontOhne[n] = Math.max(frontOhne[n] ?? 0, z.x);
    }
    for (let n = 0, m = 0; n < frontOhne.length; n++) frontOhne[n] = m = Math.max(m, frontOhne[n] ?? 0);
  }
  const frontVon = (z) => (PERSONA === "sammler" ? frontOhne[zurueckgelassen(z)] : front[Math.min(5, z.stufe)]) ?? 0;
  const gewicht = (z) => {
    let w = 1 / Math.sqrt((z.gewaehlt ?? 0) + 1);
    if (z.zuletztNeu != null) w *= 1 + 2 * Math.exp(-(A.versuche - z.zuletztNeu) / 2000);
    if (PERSONA === "durchkommer") {
      const rx = front[z.stufe] > 0 ? Math.min(1, z.x / front[z.stufe]) : 0;
      w *= (0.15 + 3 * rx * rx * rx) * (1 + 0.5 * z.stufe);
      if (z.stufe < 5 && z.x > LETZTE_FUELLE + 1) w *= 0.03;
    }
    if (PERSONA === "sammler") {
      const n = zurueckgelassen(z), f = frontOhne[n];
      const rx = f > 0 ? Math.min(1, z.x / f) : 0;
      w *= (0.15 + 3 * rx * rx * rx) / (1 + n) ** 2;
    }
    if (neuOrte.some((x) => Math.abs(x - z.x) < 6)) w *= 3;
    return w;
  };
  return { gewicht, vorn: (z) => z.x >= frontVon(z) - VORN_KACHELN };
}
function auswaehlen() {
  const { gewicht, vorn } = gewichtRechner();
  const nurVorn = zufall() < VORN_ANTEIL;
  let summe = 0;
  const liste = [];
  for (const [k, z] of A.zellen) {
    if (nurVorn && !vorn(z)) continue;
    const w = gewicht(z);
    summe += w; liste.push([k, w]);
  }
  let r = zufall() * summe;
  for (const [k, w] of liste) { r -= w; if (r <= 0) return k; }
  return liste.at(-1)?.[0];
}

// ---------------------------------------------------------- In der Seite --

/**
 * Was in der Seite laeuft. Nur oeffentliche Wege der Szene (`standLaden`,
 * `standSichern`, `botFolge`) - plus `buch.bild`, der Bildzaehler des
 * Ereignisbuchs, um neue Eintraege von alten zu trennen.
 */
const SEITE = `
globalThis.__lerner = (() => {
  const hol = () => globalThis.messhaken.scene.getScene("probe");
  const bekannt = new Map();
  let bekanntBis = 0;
  const guete = (l) => l.gefuellt - 5 * l.treffer + 3 * Math.min(l.getreten, ${TOR_BAELLE});
  /*
   * WELCHE Baelle getreten sind. Ein getretener Ball verschwindet nach ein
   * paar Sekunden, darum wird gesammelt (basis = was der Anker schon hatte).
   * Solange keiner verloren ist, gilt einfacher: Wer fehlt, ist getreten.
   * Ohne Nummer sind die Baelle, die ein Treffer aus dem Pokal schlaegt -
   * reine Zierde, sie gehoeren keinem Platz im Level.
   */
  const ALLE = ${2 ** L.BAELLE.length - 1}n;   // BigInt: mehr als 32 Baelle
  function baelleVon(s, basis) {
    let m = BigInt(basis), liegt = 0n;
    for (const b of s.beute.getChildren()) {
      const nr = b.getData("nr");
      if (!b.active || nr === undefined) continue;
      const bit = 1n << BigInt(nr);
      if (b.getData("weg")) m |= bit; else liegt |= bit;
    }
    m = s.platinMoeglich ? ALLE & ~liegt : m;
    // SELBSTPRUEFUNG: So viele Bits, wie das Spiel Baelle zaehlt - sonst lieber
    // "unbekannt" als eine falsche Luecke (oder ein falsches Lueckenlos).
    if (bits(m) !== s.getreten) maskeFalsch++;
    return Number(m);
  }
  const bits = (n) => { let c = 0; while (n) { if (n & 1n) c++; n >>= 1n; } return c; };
  let maskeFalsch = 0;
  const maskeWarnung = () => { const n = maskeFalsch; maskeFalsch = 0;
    return n ? ["Ballmaske passt " + n + "x nicht zur Ballzahl"] : []; };
  const besser = (z, g, b) => { const k = bekannt.get(z); return !k || g > k[0] || (g === k[0] && b < k[1]); };
  function abgleich(neu, bis) {
    for (const [z, g, b] of neu) { if (g === null) bekannt.delete(z); else bekannt.set(z, [g, b]); }
    bekanntBis = bis;
  }
  async function erkunden(auftrag, stand) {
    const s = hol();
    abgleich(auftrag.neu, auftrag.bis);
    const aus = [];
    for (const folge of auftrag.folgen) {
      s.standLaden(stand);
      const vorher = s.buch.bild;
      const zellen = [], kandidaten = [];
      let baelle = auftrag.baelle ?? 0;
      const e = await s.botFolge(null, folge, { persona: auftrag.persona, verwundbar: true,
        abbrechenBeiTod: true, buchWeiter: true, vorlauf: 0,
        beiZelle: (bild, zelle, l) => {
          if (!l.lebt) return;
          baelle = baelleVon(s, baelle);
          zellen.push([bild, zelle, +l.x.toFixed(2), +l.y.toFixed(2), l.gefuellt, l.treffer,
                       s.zufall.zustand(), l.getreten, l.pokale, baelle, s.platinMoeglich]);
          const g = guete(l), b = auftrag.basis + bild;
          // Fuesse unter der Wasserlinie: schon verloren, nicht ins Archiv.
          if (l.y > ${L.BODEN_ZEILE} + 0.3) return;
          if (besser(zelle, g, b) && !kandidaten.some((k) => k.zelle === zelle))
            kandidaten.push({ zelle, bild, g, b, stand: s.standSichern() });
        } });
      // Was kurz vor einem Tod lag, war meist schon verloren - nicht als Anker.
      const behalten = e.ende === "gestorben"
        ? kandidaten.filter((k) => k.bild <= e.bilder - ${VOR_TOD}) : kandidaten;
      const staende = {};
      for (const k of behalten) {
        if (!besser(k.zelle, k.g, k.b)) continue;
        bekannt.set(k.zelle, [k.g, k.b]);
        staende[k.zelle] = { bild: k.bild, stand: JSON.stringify(k.stand) };
      }
      aus.push({ ende: e.ende, bilder: e.bilder, x: e.x, y: e.y, zellen, staende,
                 ereignisse: e.ereignisse.filter((x) => x.bild > vorher),
                 warnungen: [...(e.warnungen ?? []), ...(auftrag.baelle == null ? (maskeWarnung(), []) : maskeWarnung())] });
    }
    return aus;
  }
  /** Eine Folge vom Levelanfang: pruefen, ob sie dort landet, wo sie soll. */
  async function nachspielen(auftrag) {
    const s = hol();
    const erwartet = new Map(auftrag.pruefen);
    const sichern = new Set(auftrag.sichern);
    const ergebnis = [], staende = {};
    let baelle = 0;
    const e = await s.botFolge(auftrag.startKachel, auftrag.folge, {
      startwert: auftrag.startwert, persona: auftrag.persona, verwundbar: true,
      abbrechenBeiTod: true, pruefAlle: auftrag.pruefAlle ?? 0,
      beiZelle: (bild, zelle, l) => {
        baelle = baelleVon(s, baelle);
        if (!erwartet.has(bild)) return;
        const ok = erwartet.get(bild) === zelle && l.lebt;
        ergebnis.push([bild, zelle, ok, +l.x.toFixed(2), +l.y.toFixed(2), l.gefuellt, l.treffer,
                       s.zufall.zustand(), l.getreten, l.pokale, baelle, s.platinMoeglich]);
        if (ok && sichern.has(bild)) staende[bild] = JSON.stringify(s.standSichern());
      } });
    return { ende: e.ende, bilder: e.bilder, x: e.x, y: e.y, zelle: e.zelle, ergebnis, staende, baelle,
             ereignisse: e.ereignisse, endPruefsumme: e.endPruefsumme,
             pruefsummen: e.pruefsummen ?? null, warnungen: [...(e.warnungen ?? []), ...maskeWarnung()] };
  }
  function levelSumme() {
    const s = hol();
    return s.mitschnittAnschluss().levelPruefsumme;
  }
  return { erkunden, nachspielen, levelSumme };
})();
"ok";
`;

// ------------------------------------------------------------ Arbeiter --

let schluss = false;
let sitzungNr = 0;
const beginn = Date.now();
const sekunden = () => (Date.now() - beginn) / 1000;

class Arbeiter {
  constructor(nr) { this.nr = nr; this.port = PORT + nr; this.gesehen = 0; this.chrome = null; }
  async starten() {
    this.chrome = await messChrome({ url: URL_SPIEL, level: LEVEL, port: this.port, sichtbar: SICHTBAR });
    await this.einrichten();
    await chromeZurueckstellen(this.port);
  }
  async einrichten() {
    if (OHNE_ZEICHNEN) await this.chrome.werten(OHNE_BILD);
    await this.chrome.werten(SEITE);
    this.gesehen = 0;
    const summe = await this.chrome.werten("__lerner.levelSumme()");
    if (summe !== LEVEL_SUMME) throw new Error(
      `Das Spiel auf ${URL_SPIEL} hat Leveldaten ${summe}, die Datei hier ${LEVEL_SUMME}. `
      + `Laeuft der Server aus einem anderen Stand?`);
    if (BAUPLAN) {
      const herkunft = await this.chrome.werten(`globalThis.messhaken.scene.getScene("probe").levelHerkunft`);
      if (herkunft !== "bauplan") throw new Error(`--bauplan: Die Szene spielt Leveldaten aus "${herkunft}", nicht aus dem Bauplan.`);
      console.log(`  Leveldaten aus dem Bauplan (Laufzeit-Pfad), Pruefsumme ${summe} wie das Modul`);
    }
  }
  /** Ein Aufruf in die Seite. Ist die Seite neu geladen (HMR), richtet er sie wieder ein. */
  async werten(ausdruck, frist) {
    const da = await this.chrome.werten("typeof globalThis.__lerner === 'object'");
    if (!da) {
      console.log(`[${this.port}] Die Seite wurde neu geladen - richte neu ein und pruefe die Leveldaten.`);
      await this.einrichten();
    }
    return this.chrome.werten(ausdruck, frist);
  }
  setzeStand(zelle) {
    this.status = { port: this.port, zelle, seit: jetztText(), versuche: this.versuche ?? 0 };
  }
}

/**
 * NACHSPIELEN = NACHPRUEFEN. Die Folge vom Levelanfang; jede Archivzelle,
 * deren Folge ein Anfang davon ist, wird im passenden Bild verglichen.
 *
 * Zwei Fragen, zwei Massstaebe:
 *
 *   GUELTIG ist eine Zelle, wenn ihre Folge noch in ihr landet (Schluessel
 *   gleich). Ist sie es nicht, fliegt sie mit allem, was auf diesem Weg
 *   hinter ihr liegt, aus dem Archiv, und die Gegend wird neu erschlossen.
 *
 *   WO SICH DIE WELT GEAENDERT HAT, sagt der Schluessel aber zu spaet. Er
 *   ist grob: Ein Ball mehr im Pokal faellt erst auf, wenn er eine
 *   Fuellstufe ueberschreitet - beim ersten echten Fall (Baelle fahren auf
 *   Klappe und Kahn mit, Kachel 55-68) meldete der Schluessel die Stellen
 *   bei 145 und 193. Darum wird zusaetzlich die genaue Lage verglichen, die
 *   jede Zelle beim Finden mitschrieb (x, y, Pokal, Karten): Die erste
 *   Abweichung davon ist die Stelle. Der Grund ist das erste Ereignis
 *   zwischen der letzten genau gleichen Zelle und dieser.
 */
async function nachspielenUndPruefen(arb, zielK, grund) {
  const ziel = A.zellen.get(zielK);
  if (!ziel) return null;
  const pruef = [];
  for (const [k, z] of A.zellen)
    if (z.bilder <= ziel.bilder && (k === zielK || istAnfang(z.folge, ziel.folge)))
      pruef.push([z.bilder, k]);
  pruef.sort((a, b) => a[0] - b[0]);
  /*
   * WAS NACHGESPIELT WIRD, WIRD HIER FESTGEHALTEN - wie in runde(). Waehrend
   * die Seite rechnet, kann ein anderer Arbeiter eine dieser Zellen durch
   * einen besseren Weg ersetzen, mit eigenem Stand. Wer danach blind den
   * Stand DIESES Laufs unter den Schluessel legt, paart den neuen Weg mit dem
   * alten Stand; was von dort gefunden wird, steht dann mit einer Folge im
   * Archiv, die woanders hinfuehrt. So geschehen in Sitzung 4: 171|19|l|5,
   * nachgespielt bei 170,85 statt 171,22. Darum gilt ein Ergebnis nur fuer
   * die Zelle, die beim Losschicken unter dem Schluessel stand.
   */
  const damals = new Map(pruef.map(([, k]) => [k, A.zellen.get(k)]));
  const nochDieselbe = (k) => A.zellen.get(k) === damals.get(k);
  const sichern = [ziel.bilder, ...pruef.filter(([, k]) => !gueltig.has(k))
    .slice(-STAENDE_JE_NACHSPIEL).map((p) => p[0])];
  const r = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
    folge: ziel.folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
    pruefen: pruef, sichern })})`, 900_000);
  const ist = new Map(r.ergebnis.map((e) => [e[0], e]));
  const zeit = jetztText();

  // 1. Wo weicht der Weg zum ersten Mal von dem ab, was beim Finden galt?
  let genau = null, letzteGleiche = null;
  for (const [b, k] of pruef) {
    const z = damals.get(k), e = ist.get(b);
    // Der Zufall gehoert dazu: Ein Tritt mehr verbraucht ihn (Streuung des
    // Schusses), und ein Fuchs entscheidet hundert Kacheln spaeter anders.
    // Ohne ihn zeigte sich der Ball auf der Klappe (55) erst am Fuchs bei 160.
    const gleich = z && e && e[2] && e[3] === z.x && e[4] === z.y
      && e[5] === z.gefuellt && e[6] === z.karten && (z.zufall == null || e[7] === z.zufall);
    if (gleich) { letzteGleiche = [b, k]; continue; }
    genau = { b, k, war: z ? { x: z.x, y: z.y, gefuellt: z.gefuellt, karten: z.karten, zufall: z.zufall } : null,
              ist: e ? { zelle: e[1], x: e[3], y: e[4], gefuellt: e[5], karten: e[6], zufall: e[7] }
                     : { ende: r.ende, x: r.x, y: r.y } };
    break;
  }
  let abweichung = null;
  /*
   * GEERBTE ABWEICHUNG. Wege teilen Anfaenge. Ist der gemeinsame Anfang
   * schon an einem anderen Weg als abweichend erkannt, sind seine Zellen
   * aus dem Archiv - dieser Weg hat dort nichts mehr zum Vergleichen, und
   * seine erste Abweichung erschiene erst an seiner ersten eigenen Zelle,
   * oft hundert Kacheln spaeter (beim Rebase auf S8: 888 "Stellen" bei 135).
   * Derselbe Anfang laeuft aber gleich, also ist es dieselbe Stelle.
   */
  const geerbt = bekannteAbweichungen
    .filter((w) => w.bild <= (genau?.b ?? Infinity) && istAnfang(w.folge, ziel.folge))
    .reduce((m, w) => (!m || w.bild < m.bild ? w : m), null);
  if (geerbt && (!letzteGleiche || letzteGleiche[0] < geerbt.bild)) {
    abweichung = { ...geerbt.abweichung, geerbt: true };
    delete abweichung.folge;
    const ort = String(Math.floor(abweichung.x));
    const h = sitzungAbweichungen();
    h[ort] = (h[ort] ?? 0) + 1;
  } else if (genau) {
    const ab = letzteGleiche ? letzteGleiche[0] : 0;
    const nahe = r.ereignisse.filter((e) => e.bild > ab && e.bild <= genau.b);
    const ereignis = nahe.find((e) => e.art !== "fortschritt") ?? nahe[0]
      ?? r.ereignisse.find((e) => e.bild > ab);
    abweichung = {
      zelle: genau.k, bild: genau.b, war: genau.war, ist: genau.ist,
      x: genau.ist.x, y: genau.ist.y,
      grund: ereignis ? `${ereignis.art}:${ereignis.grund}` : "anderer Weg",
      grundBei: ereignis ? { x: ereignis.x, y: ereignis.y, bild: ereignis.bild } : null,
      letzteGleiche: letzteGleiche ? letzteGleiche[1] : null,
    };
    const ort = String(Math.floor(abweichung.x));
    const h = sitzungAbweichungen();
    h[ort] = (h[ort] ?? 0) + 1;
    bekannteAbweichungen.push({ bild: genau.b, folge: anfang(ziel.folge, genau.b), abweichung });
  }

  // 2. Welche Zellen gelten noch?
  let erste = null;
  for (const [b, k] of pruef) {
    const e = ist.get(b), z = A.zellen.get(k);
    if (e && e[2]) {
      if (!nochDieselbe(k)) continue;
      if (z) {
        z.geprueft = zeit; gueltig.add(k);
        // Die genaue Lage gilt ab jetzt so, wie sie in dieser Welt ist.
        z.x = e[3]; z.y = e[4]; z.gefuellt = e[5]; z.karten = e[6]; z.g = guete(e[5], e[6], e[8]);
        z.zufall = e[7]; z.getreten = e[8]; z.pokale = e[9]; z.baelle = e[10]; z.platin = e[11];
      }
      if (r.staende[b]) standSetzen(k, r.staende[b]);
      continue;
    }
    if (!erste) erste = { b, k, e };
  }
  if (!erste) return standHolen(zielK);

  const ungueltig = pruef.filter(([b, k]) => b >= erste.b && nochDieselbe(k)).map(([, k]) => k);
  const v = {
    zelle: erste.k, war: "erreicht",
    ist: erste.e ? `landet in ${erste.e[1]}` : `nicht erreicht (Lauf endet ${r.ende} bei ${r.x})`,
    sollX: A.zellen.get(erste.k)?.x ?? zelleTeile(erste.k).kachel + 0.5,
    // Die STELLE ist die erste genaue Abweichung, nicht die erste ungueltige Zelle.
    x: abweichung?.x ?? r.x, y: abweichung?.y ?? r.y,
    grund: abweichung?.grund ?? "anderer Weg", grundBei: abweichung?.grundBei ?? null,
    abweichung, folgend: ungueltig.length, erkannt: zeit, sitzung: sitzungNr, anlass: grund,
  };
  const gleich = A.veraendert.find((w) => w.zelle === v.zelle && w.sitzung === sitzungNr);
  if (gleich) gleich.folgend += v.folgend; else A.veraendert.push(v);
  console.log(`VERAENDERT: Weg weicht ab bei x ${v.x} (${abweichung ? `Zelle ${abweichung.zelle}, `
    + `war ${JSON.stringify(abweichung.war)}, ist ${JSON.stringify(abweichung.ist)}` : "?"}); `
    + `Grund ${v.grund}${v.grundBei ? ` bei x ${v.grundBei.x}` : ""}. Erste ungueltige Zelle ${v.zelle} `
    + `(soll x ${v.sollX}) ${v.ist}; ${ungueltig.length} Zellen auf diesem Weg ungueltig.`);
  for (const k of ungueltig) zelleEntfernen(k);
  bestwertRechnen();
  return null;
}

/** Abweichungen dieser Sitzung mit dem Anfang, der zu ihnen fuehrt - zum Erben, s. o. */
const bekannteAbweichungen = [];

/** Wo die Wege dieser Sitzung zuerst von ihrer alten Lage abwichen - je Kachel gezaehlt. */
function sitzungAbweichungen() {
  const s = A.sitzungen.find((x) => x.nr === sitzungNr);
  if (!s) return {};
  return s.abweichungen ??= {};
}

/** Den Zielweg nachpruefen - der Bestwert der Persona haengt an ihm. */
async function zielPruefen(arb) {
  if (!A.ziel) return;
  const r = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
    folge: A.ziel.folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
    pruefen: [], sichern: [] })})`, 900_000);
  if (r.ende === "geschafft") { A.ziel.geprueft = jetztText(); A.ziel.baelle = r.baelle; return; }
  const ereignis = r.ereignisse.filter((e) => e.art !== "fortschritt").at(-1);
  A.veraendert.push({ zelle: A.ziel.zelle, war: "geschafft", ist: `endet ${r.ende} bei ${r.x}`,
    x: r.x, y: r.y, grund: ereignis ? `${ereignis.art}:${ereignis.grund}` : "anderer Weg",
    grundBei: ereignis ? { x: ereignis.x, y: ereignis.y, bild: ereignis.bild } : null,
    folgend: 0, erkannt: jetztText(), sitzung: sitzungNr, anlass: "zielweg" });
  console.log(`VERAENDERT: der Zielweg endet jetzt ${r.ende} bei ${r.x}.`);
  A.ziel = null;
  bestwertRechnen();
}

/** Der erste Anker: sechs Bilder ohne Taste vom Levelanfang. */
async function wurzelAnlegen(arb) {
  const folge = [{ t: "", n: 6 }];
  const r = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
    folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
    pruefen: [], sichern: [] })})`);
  // Die Zelle erfaehrt man erst aus dem Lauf - darum ein zweites Mal mit Pruefung.
  const k = r.zelle;
  const r2 = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
    folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
    pruefen: [[6, k]], sichern: [6] })})`);
  const e = r2.ergebnis[0];
  if (!e?.[2]) throw new Error(`Die Wurzel landet nicht reproduzierbar in ${k}: ${JSON.stringify(e)}`);
  zelleSetzen(k, { folge, weg: wegAnlegen(null, 0, folge), bilder: 6, gewaehlt: 0, neuDaraus: 0, gefunden: jetztText(),
    geprueft: jetztText(), versuch: A.versuche, x: e[3], y: e[4], gefuellt: e[5], karten: e[6],
    zufall: e[7], getreten: e[8], pokale: e[9], baelle: e[10], platin: e[11],
    g: guete(e[5], e[6], e[8]), stufe: zelleTeile(k).stufe, grund: null, zuletztNeu: null });
  gueltig.add(k);
  standSetzen(k, r2.staende[6]);
  bestwertRechnen();
}

/**
 * NACHPRUEFEN BEIM START (Z5). Nicht jede Zelle - das waeren Tausende
 * Laeufe -, sondern: der Weg zum Bestwert (er prueft alle Zellen, durch
 * die er fuehrt, mit) und je zehn Kacheln der laengste Weg. Was dabei
 * nicht drankommt, wird geprueft, sobald es zum ersten Mal gewaehlt wird:
 * Ohne Stand im Speicher heisst Zurueckkehren ohnehin Nachspielen.
 * Mit --pruefen-alle jede Zelle, die noch kein anderer Weg mitgeprueft hat.
 */
async function nachpruefen(arbeiter) {
  if (!A.zellen.size) return;
  const geaendert = A.altePruefsumme && A.altePruefsumme !== LEVEL_SUMME;
  console.log(`Nachpruefen: ${A.zellen.size} Zellen, Leveldaten `
    + (geaendert ? `GEAENDERT (${A.altePruefsumme} -> ${LEVEL_SUMME})` : `unveraendert (${LEVEL_SUMME})`)
    + (PRUEFEN_ALLE ? ", alle Zellen" : ", Stichprobe"));
  // Die Leveldaten kennen die Torregel nicht. Der Zielweg wird immer nachgespielt;
  // Zellen des Durchkommers mit Stufe 5 fallen beim Zurueckkehren auf.
  const r = A.alteRegeln;
  if (r && (r.torPunkte !== TOR_BRAUCHT || r.torBaelle !== TOR_BAELLE))
    console.log(`TORREGEL GEAENDERT: ${r.torPunkte} Punkte / ${r.torBaelle} Baelle -> `
      + `${TOR_BRAUCHT} / ${TOR_BAELLE}. Der Zielweg wird daran neu gemessen.`);
  const t0 = Date.now();
  let ziele;
  if (PRUEFEN_ALLE) {
    ziele = () => [...A.zellen].filter(([k]) => !gueltig.has(k))
      .sort((a, b) => b[1].bilder - a[1].bilder).map(([k]) => k);
  } else {
    const fach = new Map();
    for (const [k, z] of A.zellen) {
      const f = Math.floor(z.x / 10);
      if (!fach.has(f) || fach.get(f)[1].bilder < z.bilder) fach.set(f, [k, z]);
    }
    const liste = [A.bestwert?.zelle, ...[...fach.values()].map(([k]) => k)].filter(Boolean);
    ziele = () => liste.filter((k) => A.zellen.has(k) && !gueltig.has(k));
  }
  let laeufe = 0;
  await Promise.all(arbeiter.map(async (arb) => {
    if (arb.nr === 0) await zielPruefen(arb);
    for (;;) {
      // Mit vielen Zellen dauert das Minuten - anhalten muss auch hier gehen.
      if (schluss || existsSync(HALT)) break;
      const k = ziele().find((x) => !inArbeit.has(x));
      if (!k) break;
      inArbeit.add(k);
      try { await nachspielenUndPruefen(arb, k, "start"); laeufe++; }
      finally { inArbeit.delete(k); }
    }
  }));
  const orte = Object.entries(sitzungAbweichungen()).sort((a, b) => Number(a[0]) - Number(b[0]));
  if (orte.length) console.log(`Erste genaue Abweichung je Weg, nach Kachel: `
    + orte.map(([x, n]) => `${x}: ${n}`).join(", "));
  const neu = A.veraendert.filter((v) => v.sitzung === sitzungNr);
  console.log(`Nachgeprueft in ${((Date.now() - t0) / 1000).toFixed(1)} s: ${laeufe} Laeufe, `
    + `${gueltig.size} Zellen bestaetigt, ${neu.length} Stellen veraendert, `
    + `${A.zellen.size} Zellen bleiben.`);
}
const inArbeit = new Set();

/** Eine Runde: auswaehlen, zurueck, erkunden, eintragen. */
async function runde(arb) {
  const k = auswaehlen();
  if (!k) return;
  let z = A.zellen.get(k);
  arb.setzeStand(k);
  let stand = gueltig.has(k) ? standHolen(k) : null;
  if (!stand) {
    stand = await nachspielenUndPruefen(arb, k, "rueckkehr");
    z = A.zellen.get(k);
    if (!stand || !z) return;
  }
  const versuche = Array.from({ length: JE_AUFRUF }, () => erkundungsFolge(z.grund, umkehren(z)));
  const neu = aenderungen.slice(arb.gesehen);
  const auftrag = { folgen: versuche.map((v) => v.folge), persona: PERSONA,
                    basis: z.bilder, baelle: z.baelle ?? null, neu, bis: aenderungen.length };
  /*
   * DER WEG, VON DEM AUS ERKUNDET WIRD, WIRD HIER FESTGEHALTEN. Waehrend die
   * Seite rechnet, kann ein anderer Arbeiter - oder schon die erste
   * Erkundung dieses Aufrufs, die in derselben Zelle einen Ball tritt -
   * die Zelle mit einem BESSEREN Weg ersetzen. Die Folgen der Funde
   * gehoeren aber an den Weg, dessen Stand geladen wurde. So stand es
   * zuerst nicht da: Der Zielweg kam geladen ans Tor und am Stueck nur bis
   * Kachel 131 (gefunden mit --bestweg).
   */
  const basis = { folge: z.folge, bilder: z.bilder, weg: z.weg };
  const r = await arb.werten(`__lerner.erkunden(${JSON.stringify(auftrag)}, ${stand})`, 300_000);
  arb.gesehen = auftrag.bis;
  for (let i = 0; i < r.length; i++) einarbeiten(k, basis, versuche[i], r[i], arb);
}

function einarbeiten(k, basis, versuch, r, arb) {
  const V = ++A.versuche;
  arb.versuche = (arb.versuche ?? 0) + 1;
  const quelle = A.zellen.get(k);
  if (!quelle) return;
  quelle.gewaehlt = (quelle.gewaehlt ?? 0) + 1;
  const zeit = jetztText();
  let neu = 0;
  let weg = null;
  const meinWeg = () => weg ??= wegAnlegen(basis.weg, basis.bilder, anfang(versuch.folge, r.bilder));
  const info = new Map(r.zellen.map((e) => [e[1] + "@" + e[0], e]));
  for (const [zk, { bild, stand }] of Object.entries(r.staende)) {
    const e = info.get(zk + "@" + bild);
    if (!e) continue;
    const bilder = basis.bilder + bild;
    const g = guete(e[4], e[5], e[7]);
    const alt = A.zellen.get(zk);
    if (!besser(g, bilder, alt)) continue;
    const z = {
      folge: verketten(basis.folge, anfang(versuch.folge, bild)), weg: meinWeg(), bilder,
      gewaehlt: alt?.gewaehlt ?? 0, neuDaraus: alt?.neuDaraus ?? 0,
      gefunden: alt?.gefunden ?? zeit, geprueft: null, versuch: alt?.versuch ?? V,
      x: e[2], y: e[3], gefuellt: e[4], karten: e[5], zufall: e[6], getreten: e[7], pokale: e[8], baelle: e[9], platin: e[10],
      g, stufe: zelleTeile(zk).stufe,
      grund: alt?.grund ?? null, zuletztNeu: alt?.zuletztNeu ?? null,
      // Wer zuerst kam und wann es besser wurde, bleibt getrennt sichtbar.
      ...(alt ? { verbessert: zeit } : {}),
    };
    zelleSetzen(zk, z);
    gueltig.add(zk);
    standSetzen(zk, stand);
    if (!alt) neu++;
  }
  if (neu) { quelle.neuDaraus = (quelle.neuDaraus ?? 0) + 1; quelle.zuletztNeu = V; }

  // Ereignisse: der Zelle zugeordnet, in der der Wolf zuletzt gemeldet wurde.
  let ende = null;
  for (const e of r.ereignisse) {
    let zelle = k;
    for (const c of r.zellen) { if (c[0] <= e.bild - basis.bilder) zelle = c[1]; else break; }
    ereignisEintragen({ zelle, bild: e.bild, x: e.x, y: e.y, art: e.art, grund: e.grund, versuch: V });
    if (e.art !== "fortschritt") {
      const ag = `${e.art}:${e.grund}`;
      const z = A.zellen.get(zelle);
      if (z) z.grund = ag;
      // Der Grund, der diesen Versuch beendet oder geplagt hat: Tod vor Stecken vor Treffer.
      const rang = { tod: 3, steckt: 2, treffer: 1 }[e.art] ?? 0;
      if (!ende || rang > ende.rang) ende = { ag, rang };
    }
  }
  if (ende) quelle.grund = ende.ag;

  if (r.ende === "geschafft") {
    const bilder = basis.bilder + r.bilder;
    const getreten = r.zellen.at(-1)?.[7] ?? quelle.getreten ?? 0;
    // Der Durchkommer will den kuerzesten Zielweg, der Sammler den vollsten.
    const mehr = PERSONA === "sammler" ? getreten - (A.ziel?.getreten ?? 0) : 0;
    if (!A.ziel || mehr > 0 || (mehr === 0 && bilder < A.ziel.bilder)) {
      A.ziel = { folge: verketten(basis.folge, anfang(versuch.folge, r.bilder)), weg: meinWeg(), bilder,
                 x: r.x, y: r.y, zelle: k, gefuellt: r.zellen.at(-1)?.[4] ?? quelle.gefuellt, getreten,
                 baelle: r.zellen.at(-1)?.[9] ?? quelle.baelle ?? null,
                 gefunden: zeit, versuch: V, geprueft: null };
      console.log(`GESCHAFFT in Versuch ${V} nach ${sekunden().toFixed(0)} s: ${bilder} Bilder, `
        + `${getreten} Baelle getreten, ueber Zelle ${k}.`);
    }
  }
  if (r.warnungen?.length) console.log(`Warnung aus der Seite: ${r.warnungen.join(" / ")}`);
}

// ------------------------------------------------------------ Stichprobe --

/**
 * GILT, WAS GELADEN ERKUNDET WURDE, AUCH AM STUECK? Die Folge einer Zelle
 * ist die ihres Ankers plus die Erkundung - aber gefunden wurde sie aus
 * einem GELADENEN Stand. Nur wenn Laden und Weiterspielen dasselbe ist wie
 * Durchspielen, ist die Folge ein Beweis. Darum regelmaessig: eine in
 * dieser Sitzung gefundene Zelle vom Levelanfang nachspielen.
 */
async function stichprobe(arb) {
  const neu = [...A.zellen].filter(([, z]) => !z.geprueft && z.bilder > 60);
  if (!neu.length) return;
  const [k, z] = neu[Math.floor(zufall() * neu.length)];
  const r = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
    folge: z.folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
    pruefen: [[z.bilder, k]], sichern: [] })})`, 900_000);
  // Genau, nicht nur im Schluessel: Ein vertauschter Stand faellt oft erst
  // an Ort oder Zufall auf, und die Zelle stimmt noch zufaellig.
  const e = r.ergebnis[0];
  const ok = !!e?.[2] && e[3] === z.x && e[4] === z.y && e[5] === z.gefuellt && e[6] === z.karten
    && (z.zufall == null || e[7] === z.zufall);
  A.stichproben[ok ? "gut" : "schlecht"]++;
  A.stichproben.letzte = [...A.stichproben.letzte.slice(-9),
    { zelle: k, bilder: z.bilder, ok, ist: e ? `${e[1]} x ${e[3]}` : `${r.ende} bei ${r.x}`,
      soll: `x ${z.x}`, zeit: jetztText() }];
  if (ok) z.geprueft = jetztText();
  else console.log(`STICHPROBE ROT: ${k} (${z.bilder} Bilder, x ${z.x}) landet am Stueck in `
    + `${e ? `${e[1]} x ${e[3]}` : r.ende + " bei " + r.x} - Laden und Weiterspielen ist NICHT dasselbe.`);
}

// ------------------------------------------------------------ Bestweg --

async function bestwegPruefen(arb, n) {
  const weg = A.ziel ? { folge: A.ziel.folge, was: `Zielweg (geschafft, ${A.ziel.bilder} Bilder)` }
    : A.bestwert ? { folge: A.zellen.get(A.bestwert.zelle).folge,
                     was: `Weg zum Bestwert ${A.bestwert.zelle} (${A.zellen.get(A.bestwert.zelle).bilder} Bilder)` }
    : null;
  if (!weg) { console.log("Kein Weg im Archiv."); return false; }
  console.log(`Bestweg: ${weg.was}, ${weg.folge.length} Abschnitte, ${n}x vom Levelanfang `
    + `(startKachel ${A.startKachel}, Startwert ${A.startwert}), Pruefsumme alle 60 Bilder`);
  const laeufe = [];
  for (let i = 1; i <= n; i++) {
    const r = await arb.werten(`__lerner.nachspielen(${JSON.stringify({
      folge: weg.folge, startwert: A.startwert, startKachel: A.startKachel, persona: PERSONA,
      pruefen: [], sichern: [], pruefAlle: 60 })})`, 900_000);
    laeufe.push(r);
    const tote = r.ereignisse.filter((e) => e.art === "tod").length;
    const treffer = r.ereignisse.filter((e) => e.art === "treffer").length;
    console.log(`  Lauf ${i}: Ende ${r.ende}, ${r.bilder} Bilder, x ${r.x}, Zelle ${r.zelle}, `
      + `${r.pruefsummen.length} Zwischensummen, Ende ${r.endPruefsumme}, `
      + `${r.ereignisse.length} Ereignisse (${treffer} Treffer, ${tote} Tode)`);
  }
  const sig = laeufe.map((r) => r.pruefsummen.join(",") + "|" + r.endPruefsumme + "|"
    + JSON.stringify(r.ereignisse));
  const gleich = sig.every((s) => s === sig[0]);
  console.log(`  ${gleich ? "GLEICH" : "VERSCHIEDEN"}: ${n} von ${n} Laeufen `
    + (gleich ? "identisch (Zwischensummen, Endsumme, Ereignisbuch)" : "weichen ab"));
  // Hat das Level ein Kulissenteil gezeigt, das in keinem seiner Pakete steckt (ADR 0056)?
  const fehlt = await arb.werten("globalThis.kulisseFehlt ?? []");
  if (fehlt.length) console.log(`  FEHLT IM PAKET: ${fehlt.join(", ")} - kunst/kulisse-pakete.mjs`);
  return gleich && !fehlt.length && (!A.ziel || laeufe.every((r) => r.ende === "geschafft"));
}

// ------------------------------------------------------------- Ablauf --

function sammelZeile() {
  const s = sammelStand();
  return s?.meiste ? `  Baelle ${s.meiste.getreten}/${s.baelleGesamt} (bei ${s.meiste.x}), `
    + `lueckenlos bis ${s.ohneVerlustBis?.x ?? 0}`
    + (s.zielFehlt ? `, Zielweg ohne ${s.zielFehlt.join(" / ") || "nichts - PLATIN"}` : "") : "";
}
function zeile() {
  const b = A.bestwert;
  // Das vierte Feld der Zelle ist beim Durchkommer die Fuellstufe (0-5), beim
  // Sammler die Zahl der getretenen Baelle - die geht weiter als fuenf.
  const stufen = [0, 0, 0, 0, 0, 0];
  for (const z of A.zellen.values()) stufen[z.stufe] = (stufen[z.stufe] ?? 0) + 1;
  for (let i = 0; i < stufen.length; i++) stufen[i] ??= 0;
  const was = PERSONA === "sammler" ? "Baelle getreten ab 0" : "Stufen";
  return `${sekunden().toFixed(0).padStart(5)} s  Versuch ${A.versuche}  ${A.zellen.size} Zellen `
    + `(${was} ${stufen.join("/")})  Staende ${staende.size}  Bestwert `
    + (b ? `${b.x} [${b.zelle}] ${b.ende}${b.grund ? ":" + b.grund : ""}` : "-")
    + (A.ziel ? "  GESCHAFFT" : "") + sammelZeile();
}

const sitzung = { beginn: jetztText(), versucheBeiBeginn: 0, bestBeiBeginn: null,
                  arbeiter: ARBEITER, verlauf: [], ohneArchiv: OHNE_ARCHIV };
let letzterBest = -1;
function verlaufMerken() {
  const b = A.bestwert;
  if (!b) return;
  const wert = b.ende === "ziel" ? 1e6 : b.x;
  if (wert > letzterBest) {
    letzterBest = wert;
    sitzung.verlauf.push({ s: +sekunden().toFixed(1), versuche: A.versuche, x: b.x,
                           gefuellt: b.gefuellt ?? null, ziel: b.ende === "ziel" });
  }
}

const HALT = ARCHIV + ".halt";
const SPERRE = ARCHIV + ".lauf";
/** Lebt der Prozess noch? kill(pid, 0) prueft nur, es beendet nichts. */
const lebt = (pid) => { try { process.kill(pid, 0); return true; } catch (f) { return f.code === "EPERM"; } };
if (!BESTWEG) {
  if (existsSync(SPERRE)) {
    let alt = null;
    try { alt = JSON.parse(readFileSync(SPERRE, "utf8")); } catch { /* halb geschrieben: wie keine */ }
    if (alt?.pid && alt.pid !== process.pid && lebt(alt.pid)) {
      console.error(`Auf ${ARCHIV} lernt schon ein Lerner (pid ${alt.pid}, seit ${alt.beginn}). `
        + `Anhalten: Datei ${HALT} anlegen.`);
      process.exit(4);
    }
  }
  mkdirSync(dirname(SPERRE), { recursive: true });
  writeFileSync(SPERRE, JSON.stringify({ pid: process.pid, beginn: jetztText(), port: PORT,
    arbeiter: ARBEITER, url: URL_SPIEL, archiv: ARCHIV }) + "\n");
}
const sperreLoesen = () => {
  if (BESTWEG) return;
  try {
    const s = JSON.parse(readFileSync(SPERRE, "utf8"));
    if (s.pid === process.pid) rmSync(SPERRE, { force: true });
  } catch { /* schon weg */ }
};
// Auch bei Strg+C: mess-chrome beendet dann mit process.exit, und "exit" laeuft noch.
process.on("exit", sperreLoesen);

const gelesen = archivLesen();
sitzungNr = (A.sitzungen.at(-1)?.nr ?? 0) + 1;
sitzung.nr = sitzungNr;
sitzung.ohneArchiv = !gelesen;
if (VERGESSEN_AB !== null) {
  const weg = [...A.zellen].filter(([, z]) => z.x >= VERGESSEN_AB).map(([k]) => k);
  for (const k of weg) zelleEntfernen(k);
  A.ziel = null; A.bestwert = null;
  console.log(`Vergessen ab Kachel ${VERGESSEN_AB}: ${weg.length} Zellen und der Zielweg, ${A.zellen.size} bleiben.`);
}
bestwertRechnen();
sitzung.versucheBeiBeginn = A.versuche;
sitzung.bestBeiBeginn = A.bestwert ? { x: A.bestwert.x, zelle: A.bestwert.zelle, ende: A.bestwert.ende } : null;
console.log(`Lerner ${LEVEL}/${PERSONA}, Sitzung ${sitzungNr}, ${ARBEITER} Arbeiter ab Port ${PORT}, `
  + `${URL_SPIEL}, Archiv ${gelesen ? `gelesen (${A.zellen.size} Zellen, ${A.versuche} Versuche)` : "neu"}`
  + `, Budget ${MINUTEN} min${BIS_X !== null ? `, bis x ${BIS_X}` : ""}${BIS_GESCHAFFT ? ", bis geschafft" : ""}`);

const arbeiter = [];
for (let i = 0; i < (BESTWEG ? 1 : ARBEITER); i++) arbeiter.push(new Arbeiter(i));
const aufraeumen = async () => {
  for (const a of arbeiter) { try { await a.chrome?.schliessen(); } catch { /* egal */ } }
};
process.on("SIGINT", () => { schluss = true; console.log("Abbruch angefordert - schreibe Archiv."); });

let ergebnisCode = 0;
try {
  await Promise.all(arbeiter.map((a) => a.starten()));
  if (BESTWEG) {
    ergebnisCode = (await bestwegPruefen(arbeiter[0], BESTWEG)) ? 0 : 1;
  } else {
    A.sitzungen.push(sitzung);
    await nachpruefen(arbeiter);
    if (!A.zellen.size) await wurzelAnlegen(arbeiter[0]);
    bestwertRechnen();
    verlaufMerken();
    archivSchreiben(true);
    if (!NUR_PRUEFEN) {
      const schreibTakt = setInterval(() => {
        A.arbeiter = arbeiter.map((a) => a.status).filter(Boolean);
        bestwertRechnen(); verlaufMerken();
        sitzung.ende = jetztText(); sitzung.versuche = A.versuche - sitzung.versucheBeiBeginn;
        try { archivSchreiben(true); } catch (f) { console.log(`Schreiben: ${f.message}`); }
      }, 2000);
      const logTakt = setInterval(() => console.log(zeile()), 20_000);
      let letzteStichprobe = Date.now();
      await Promise.all(arbeiter.map(async (arb) => {
        let fehler = 0;
        while (!schluss) {
          if (MINUTEN > 0 && sekunden() > MINUTEN * 60) { schluss = true; break; }
          // Sanft anhalten von aussen (Strg+C beendet sofort, weil mess-chrome
          // dann die Fenster schliesst): eine Datei <archiv>.halt anlegen.
          if (existsSync(HALT)) { console.log("Halt-Datei gefunden."); schluss = true; break; }
          try {
            if (arb.nr === 0 && Date.now() - letzteStichprobe > 60_000) {
              letzteStichprobe = Date.now();
              await stichprobe(arb);
            }
            await runde(arb);
            fehler = 0;
          } catch (f) {
            console.log(`[${arb.port}] Fehler: ${String(f.message ?? f).slice(0, 300)}`);
            if (/Leveldaten/.test(String(f.message))) { schluss = true; ergebnisCode = 3; break; }
            if (++fehler > 5) { console.log(`[${arb.port}] gibt auf.`); break; }
            try { await arb.chrome.schliessen(); } catch { /* egal */ }
            await new Promise((r) => setTimeout(r, 2000));
            try { await arb.starten(); } catch (g) { console.log(`[${arb.port}] Neustart: ${g.message}`); }
          }
          bestwertRechnen();
          if (BIS_X !== null && A.bestwert && A.bestwert.x >= BIS_X) {
            if (!schluss) console.log(`BIS-X ${BIS_X} erreicht nach ${sekunden().toFixed(1)} s, `
              + `${A.versuche - sitzung.versucheBeiBeginn} Versuchen dieser Sitzung (Bestwert ${A.bestwert.x}).`);
            sitzung.bisX = sitzung.bisX ?? { x: BIS_X, s: +sekunden().toFixed(1),
              versuche: A.versuche - sitzung.versucheBeiBeginn };
            schluss = true;
          }
          if (BIS_GESCHAFFT && A.ziel && !schluss) {
            console.log(`BIS-GESCHAFFT: Zielweg liegt vor nach ${sekunden().toFixed(1)} s, `
              + `${A.versuche - sitzung.versucheBeiBeginn} Versuchen dieser Sitzung`
              + `${A.ziel.geprueft ? ` (nachgespielt ${A.ziel.geprueft})` : " (in dieser Sitzung gefunden)"}.`);
            sitzung.bisGeschafft = { s: +sekunden().toFixed(1), versuche: A.versuche - sitzung.versucheBeiBeginn };
            schluss = true;
          }
        }
      }));
      clearInterval(schreibTakt); clearInterval(logTakt);
    }
    bestwertRechnen(); verlaufMerken();
    sitzung.ende = jetztText(); sitzung.versuche = A.versuche - sitzung.versucheBeiBeginn;
    sitzung.sekunden = +sekunden().toFixed(1);
    sitzung.bestBeiEnde = A.bestwert;
    archivSchreiben(false);
    console.log(zeile());
    console.log(`Archiv: ${ARCHIV}`);
  }
} finally {
  await aufraeumen();
  // Die Halt-Datei ist verbraucht - liegen gelassen, hielte sie den naechsten Start sofort an.
  if (!BESTWEG) rmSync(HALT, { force: true });
  sperreLoesen();
}
process.exit(ergebnisCode);
