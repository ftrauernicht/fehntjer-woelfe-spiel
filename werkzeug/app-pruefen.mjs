#!/usr/bin/env node
/**
 * DAS SPIEL ALS APP (ADR 0079) - gegen den GEBAUTEN Stand.
 *
 *   npm run spiel:bauen                    (oder npx vite build mit fertigem Atlas)
 *   node werkzeug/app-pruefen.mjs [--port 9341] [--fotos <ordner>]
 *
 *   1. Die Regel ohne Browser: welcher Weg zur App (logik/app.ts), wann das Spiel
 *      von sich aus fragt, ob es als App laeuft, ob es ein Android-Geraet ist (fuer den
 *      Hinweis zu Family Link, ADR 0105) und das neue Feld der Einstellungen.
 *      1b: der Tipp "anderer Browser" (logik/browser.ts, ADR 0084) mit echten Kennungen
 *      von Jelly, WebView, Chrome, Firefox, Samsung Internet, Edge, iPad und iPhone.
 *   2. Der Bau: sw.js ist da, seine Liste ist genau das, was ausgeliefert wird,
 *      jede Datei unter assets/ traegt einen Fingerabdruck.
 *   3. Im Browser ueber `vite preview` (kopfloses Chrome, je Geraet ein frischer
 *      Browser-Kontext, also leerer Speicher):
 *      Laptop   Service Worker angemeldet und aktiv, jede Datei der Liste im
 *               Zwischenspeicher, installierbar (Page.getInstallabilityErrors), kein
 *               Angebot ohne Finger. Ein fremder Host (wie der Abgleich-Dienst) und
 *               /api/ landen nie im Zwischenspeicher. Der zweite Aufruf OFFLINE - Netz
 *               aus und Server beendet - startet das Spiel bis ins Menue; der fremde
 *               Host antwortet dann nicht aus dem Speicher.
 *      Tablet   quer, 1180 x 820, Android: Angebot nach geschafftem Level,
 *               "Installieren" ruft die Installation des Browsers, danach "Fertig!".
 *               Frisch (1280 x 800): "Spaeter" wird gemerkt, nach dem Neuladen kommt
 *               nichts; mit drei geschafften Leveln kommt es einmal wieder, mit
 *               "Nein, danke", und danach nie mehr. Ohne geschafftes Level kommt nichts.
 *      iPhone   quer, Safari: Angebot, "Installieren" zeigt die Bildanleitung
 *               (Teilen unten) und den eigenen Speicher. iPad: Teilen oben rechts.
 *   4. Ein neuer Stand (eigener kleiner Server mit denselben Dateien, sw.js mit
 *      anderem STAND, index.html mit Marke): Die offene Seite behaelt den alten
 *      Service Worker, der neue wartet; ein Neuladen bekommt index.html trotzdem
 *      neu aus dem Netz. Erst wenn keine Seite mehr offen ist, wird der neue aktiv
 *      und der alte Zwischenspeicher ist weg.
 *
 * Die Kachel "Als App installieren" unter "Für Erwachsene" und den Tipp "anderer Browser" prueft
 * werkzeug/menue-pruefen.mjs im Entwicklungsserver: Hinter der Elternschranke
 * steht eine Zahl im Canvas, die der gebaute Stand nicht verraet.
 *
 * Mit --fotos legt es die Ansichten in voller Groesse ab. Exit 0 gruen, 1 rot.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createServer as netzServer } from "node:net";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { jsWert } from "./mess-chrome.mjs";
import { wegwerfProfil } from "./wegwerf-profil.mjs";
import { NICHT_VORAB, SW_DATEI, swLesen } from "./app-vite.mjs";
import { alsAppErkannt, androidErkannt, angebotZeigen, NOCHMAL_NACH, wegErkennen } from "../src/logik/app.ts";
import { browserEinschaetzen, browserTippPasst, browserTippZeigen } from "../src/logik/browser.ts";
import { Dauerrate } from "../src/logik/bildrate.ts";
import { aendern, lesen, VOR } from "../src/logik/einstellungen.ts";
import { anlegen, INDEX_SCHLUESSEL, leer, schluessel } from "../src/logik/profile.ts";
import { eintragen, keine } from "../src/logik/erfolge.ts";
import { alsText as fanshopText, kaufen, leer as fanshopLeer } from "../src/logik/fanshop.ts";
import { KATALOG } from "../src/logik/fanshop-katalog.ts";

const WURZEL = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SPIEL = join(WURZEL, "ausgabe", "spiel");
const arg = (n, v) => { const i = process.argv.indexOf(n); return i < 0 ? v : process.argv[i + 1]; };
const CDP_PORT = Number(arg("--port", 9341)), FOTOS = arg("--fotos", null);
const WINDOWS = process.platform === "win32";
const CHROME = process.env.CHROME_PFAD ?? (WINDOWS ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
  : ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) => existsSync(p)) ?? "google-chrome");
const CHROME_SCHALTER = (process.env.CHROME_SCHALTER ?? "").split(/\s+/).filter(Boolean);
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0;
const einzeilig = (t) => String(t).replace(/\r?\n\s*/g, " | ").replace(/\n|\r/g, "");
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${einzeilig(text)}`); return ok; };
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const freierPort = () => new Promise((r) => { const s = netzServer().listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
const bis = async (frage, frist = 15000) => { const ab = Date.now(); while (Date.now() - ab < frist) { if (await frage().catch(() => false)) return true; await schlaf(200); } return false; };

const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15",
};

// --- 1. Die Regel --------------------------------------------------------------------------
console.log("1. Die Regel");
{
  const g = (ua, o = {}) => wegErkennen({ ua, beruehrungen: 0, knopf: false, eingebettet: false, ...o });
  pruefe(g(UA.android, { knopf: true }) === "knopf" && g(UA.android) === "menue", "Chrome mit Meldung des Browsers: Knopf; ohne Meldung: Weg uebers Menue");
  pruefe(g(UA.iphone) === "iphone" && g(UA.ipad, { beruehrungen: 5 }) === "ipad" && g(UA.ipad) === "menue",
    "Safari auf iPhone: iphone; ein iPad meldet sich als Mac mit Touch: ipad; ein echter Mac nicht");
  pruefe(g(UA.iphone, { knopf: true }) === "iphone", "auf iPhone und iPad gilt die Anleitung, auch wenn ein Chrome nur so tut und eine Meldung schickt");
  pruefe(g(UA.iphone.replace("Version/18.2", "CriOS/131.0")) === "ios-anderer" && g("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0") === "ios-anderer",
    "Chrome oder eine App-Ansicht auf dem iPhone: Hinweis auf Safari");
  pruefe(g(UA.android, { knopf: true, eingebettet: true }) === "eingebettet", "als Rahmen in einer anderen Seite: nur ein Hinweis");
  const L = { touch: true, installiert: false, weg: "knopf", gefragt: false, spaeter: 0, geschafft: 1, offline: true };
  pruefe(angebotZeigen(L) && angebotZeigen({ ...L, weg: "iphone" }) && angebotZeigen({ ...L, weg: "ipad" }), "Tablet, Level geschafft, Service Worker da: Angebot (Knopf, iPhone, iPad)");
  pruefe(!angebotZeigen({ ...L, touch: false }) && !angebotZeigen({ ...L, installiert: true }) && !angebotZeigen({ ...L, gefragt: true })
    && !angebotZeigen({ ...L, geschafft: 0 }) && !angebotZeigen({ ...L, offline: false }),
    "kein Angebot ohne Finger, als App, nach einer Antwort, vor dem ersten geschafften Level, ohne Service Worker");
  pruefe(NOCHMAL_NACH === 2 && !angebotZeigen({ ...L, spaeter: 1, geschafft: 1 }) && !angebotZeigen({ ...L, spaeter: 1, geschafft: 2 })
    && angebotZeigen({ ...L, spaeter: 1, geschafft: 3 }) && !angebotZeigen({ ...L, spaeter: 5, geschafft: 6 }) && angebotZeigen({ ...L, spaeter: 5, geschafft: 7 })
    && !angebotZeigen({ ...L, spaeter: 1, geschafft: 3, gefragt: true }),
    "nach „Später“ noch einmal, zwei geschaffte Level danach (nach Level 1 also mit dem dritten); nach der zweiten Antwort nie mehr");
  pruefe(["menue", "ios-anderer", "eingebettet"].every((weg) => !angebotZeigen({ ...L, weg })), "kein Angebot, wo der Browser keinen Weg hat");
  pruefe(alsAppErkannt({ appModus: true, standalone: undefined, vollbild: false }) && alsAppErkannt({ appModus: false, standalone: true, vollbild: false })
    && !alsAppErkannt({ appModus: true, standalone: undefined, vollbild: true }) && !alsAppErkannt({ appModus: false, standalone: false, vollbild: false }),
    "als App: display-mode oder navigator.standalone; display-mode mit Vollbild-Element ist nur die Webseite im Vollbild");
  // Family Link (ADR 0105): Android, auch wenn Chrome am Tablet die Desktop-Ansicht zeigt; ein Linux-Rechner nicht.
  const DESKTOP_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  const an = (ua, o = {}) => androidErkannt({ ua, uaPlattform: null, plattform: "", beruehrungen: 0, ...o });
  pruefe(an(UA.android) && an("Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0") && an(DESKTOP_UA, { uaPlattform: "Android" })
    && an(DESKTOP_UA, { plattform: "Linux armv81", beruehrungen: 5 }) && an(DESKTOP_UA, { plattform: "Linux aarch64", beruehrungen: 10 }),
    "Android: an der Kennung, an den Marken-Angaben oder als Tablet in der Desktop-Ansicht (Linux auf ARM mit Touch)");
  pruefe(!an(DESKTOP_UA) && !an(DESKTOP_UA, { plattform: "Linux x86_64", beruehrungen: 10 }) && !an(DESKTOP_UA, { plattform: "Linux armv81" })
    && !an(UA.iphone, { beruehrungen: 5 }) && !an(UA.ipad, { beruehrungen: 5 }) && !an("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", { beruehrungen: 10 })
    && !an("Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", { plattform: "Linux aarch64", beruehrungen: 5 }),
    "kein Android: Linux-Rechner (auch mit Touch), ARM ohne Touch, iPhone, iPad, Windows mit Touch, Chromebook");
  pruefe(VOR.appGefragt === false && lesen(null).appGefragt === false && lesen('{"version":1,"landschaft":true}').appGefragt === false,
    "Einstellungen: zuerst nicht gefragt, auch ohne das Feld (aeltere Fassung)");
  const gefragt = aendern(VOR, { appGefragt: true });
  pruefe(lesen(JSON.stringify(gefragt)).appGefragt === true && gefragt.version === VOR.version && lesen(JSON.stringify({ ...gefragt, appGefragt: "ja" })).appGefragt === false,
    "Antwort gemerkt, ohne neue Version; Unsinn heisst nicht gefragt");
  pruefe(VOR.appSpaeter === 0 && lesen('{"version":1,"appGefragt":false}').appSpaeter === 0 && lesen(JSON.stringify(aendern(VOR, { appSpaeter: 3 }))).appSpaeter === 3
    && ["3", -1, 1.5, true, null].every((v) => lesen(JSON.stringify({ version: 1, appSpaeter: v })).appSpaeter === 0),
    "Einstellungen: „Später“ mit der Zahl geschaffter Level gemerkt, ohne neue Version; fehlt oder Unsinn heisst nie verschoben");
}

// --- 1b. Der Tipp "anderer Browser" (ADR 0084) ------------------------------------------------
console.log("1b. Der Tipp „anderer Browser“");
{
  const CHROME_MARKEN = ["Google Chrome", "Chromium", "Not_A Brand"];
  const art = (ua, o = {}) => browserEinschaetzen({ ua, beruehrungen: 0, marken: CHROME_MARKEN, sicher: true, ...o });
  const A11 = "Mozilla/5.0 (Linux; Android 11; SM-T580) AppleWebKit/537.36 (KHTML, like Gecko)";
  const B = {
    // LineageOS-Jelly streicht "; wv" und "Version/4.0" (WebViewExt.kt) - der UA ist dann der von Chrome.
    jelly: `${A11} Chrome/131.0.6778.200 Safari/537.36`,
    jellyDesktop: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.200 Safari/537.36",
    webview: "Mozilla/5.0 (Linux; Android 11; SM-T580 Build/RQ3A.211001.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.200 Safari/537.36",
    miui: "Mozilla/5.0 (Linux; U; Android 12; de-de; 2201117TG Build/SKQ1.211006.001) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/112.0.5615.136 Mobile Safari/537.36 XiaoMi/MiuiBrowser/14.4.0-g",
    altAndroid: "Mozilla/5.0 (Linux; U; Android 4.4.2; de-de; GT-P5210 Build/KOT49H) AppleWebKit/534.30 (KHTML, like Gecko) Version/4.0 Safari/534.30",
    chrome: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    chromeHandy: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    chromeAlt: "Mozilla/5.0 (Linux; Android 6.0.1; SM-T580) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/83.0.4103.106 Safari/537.36",
    firefox: "Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",
    samsung: "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Safari/537.36",
    edge: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 EdgA/131.0.0.0",
    ipadChrome: "Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
    iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
    desktopChrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    desktopFirefox: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
  };
  pruefe(art(B.jelly, { marken: null }) === "schwach" && art(B.jelly, { marken: [] }) === "schwach" && art(B.jellyDesktop, { marken: null }) === "schwach",
    "LineageOS-Jelly: UA wie Chrome, aber ohne Marken (userAgentData) auf sicherer Seite: schwach, auch in der Desktop-Ansicht");
  pruefe(art(B.jelly, { marken: ["Android WebView", "Chromium", "Not_A Brand"] }) === "schwach" && art(B.webview, { marken: null }) === "schwach" && art(B.webview) === "schwach",
    "Android System WebView: an der Marke oder an „; wv)“ und „Version/4.0 Chrome/“ erkannt");
  pruefe(art(B.miui, { marken: null }) === "schwach" && art(B.altAndroid, { marken: null, sicher: false }) === "schwach",
    "Hersteller-Browser auf WebView-Grundlage und der alte Android-Browser: schwach");
  pruefe(art(B.chrome) === "gut" && art(B.chromeHandy) === "gut" && art(B.desktopChrome) === "gut", "Chrome mit seinen Marken (Tablet, Handy, Rechner): gut");
  pruefe(art(B.firefox, { marken: null }) === "gut" && art(B.samsung, { marken: null }) === "gut" && art(B.edge, { marken: null }) === "gut" && art(B.desktopFirefox, { marken: null }) === "gut",
    "Firefox, Samsung Internet, Edge: gut, schon am UA");
  pruefe(art(B.chrome, { sicher: false, marken: null }) === "unklar" && art(B.chromeAlt, { marken: null }) === "unklar" && art(B.chrome, { marken: ["Chromium", "Not_A Brand"] }) === "unklar",
    "nicht sicher einzuordnen (unsichere Seite, sehr altes Chrome, nur „Chromium“ als Marke): unklar");
  pruefe(art(UA.ipad, { beruehrungen: 5, marken: null }) === "apple" && art(B.ipadChrome, { marken: null }) === "apple" && art(B.iphoneChrome, { marken: null }) === "apple" && art(UA.iphone, { marken: null }) === "apple",
    "iPad und iPhone, Safari wie Chrome: apple (dort ist jeder Browser WebKit)");
  pruefe(art(UA.ipad, { marken: null }) === "gut", "Safari am Mac: gut");

  const T = { art: "schwach", faehig: { webgl: true, serviceWorker: true }, bilderJeSekunde: null, weg: "menue", installiert: false,
    touch: true, gezeigt: false, geschafft: true, gewartet: true };
  pruefe(browserTippZeigen(T), "WebView am Tablet, Level geschafft, keine Meldung des Browsers: Tipp");
  pruefe(!browserTippZeigen({ ...T, touch: false }) && !browserTippZeigen({ ...T, gezeigt: true }) && !browserTippZeigen({ ...T, geschafft: false })
    && !browserTippZeigen({ ...T, gewartet: false }) && !browserTippZeigen({ ...T, installiert: true }),
    "kein Tipp ohne Finger, ein zweites Mal, vor dem ersten geschafften Level, vor Ende der Wartezeit, als App");
  pruefe(["knopf", "ipad", "iphone", "ios-anderer", "eingebettet"].every((weg) => !browserTippZeigen({ ...T, weg })),
    "kein Tipp, wo es einen Weg zur App gibt (dann kommt das Angebot), auf iPhone und iPad und im Rahmen");
  pruefe(["gut", "apple"].every((a) => !browserTippZeigen({ ...T, art: a, bilderJeSekunde: 20, faehig: { webgl: false, serviceWorker: false } })),
    "guter Browser oder iPad, auch langsam und ohne WebGL: kein Tipp (nichts, was man tun koennte)");
  pruefe(!browserTippZeigen({ ...T, art: "unklar" }) && !browserTippZeigen({ ...T, art: "unklar", bilderJeSekunde: 50 }) && !browserTippZeigen({ ...T, art: "unklar", bilderJeSekunde: 45 }),
    "unklarer Browser, fluessig oder noch nicht eine Minute gemessen: kein Tipp");
  pruefe(browserTippZeigen({ ...T, art: "unklar", bilderJeSekunde: 38 }) && browserTippZeigen({ ...T, art: "unklar", faehig: { webgl: false, serviceWorker: true } })
    && browserTippZeigen({ ...T, art: "unklar", faehig: { webgl: true, serviceWorker: false } }),
    "unklarer Browser mit Befund (eine Minute unter 45 Bildern/s, kein WebGL, kein Service Worker): Tipp");
  pruefe(browserTippPasst(T) && !browserTippPasst({ ...T, weg: "knopf" }) && !browserTippPasst({ ...T, art: "gut" }),
    "unter „Für Erwachsene“ steht der Tipp, solange er passt, auch nachdem er gezeigt wurde");
  const r = new Dauerrate(60000);
  for (let i = 0; i < 59 * 40; i++) r.bild(25);
  const vorher = r.bilderJeSekunde();
  for (let i = 0; i < 80; i++) r.bild(25);
  r.bild(5000);
  pruefe(vorher === null && Math.abs(r.bilderJeSekunde() - 40) < 0.01, `Dauerrate: erst nach einer Minute ein Wert, Pausen zaehlen nicht (${r.bilderJeSekunde()?.toFixed(2)} Bilder/s)`);
  for (let i = 0; i < 3600; i++) r.bild(1000 / 60);
  pruefe(Math.abs(r.bilderJeSekunde() - 60) < 0.1, "Dauerrate: zaehlt nur die letzte Minute (nach gesenkter Aufloesung wieder fluessig)");
  pruefe(VOR.browserTippGezeigt === false && lesen('{"version":1,"appGefragt":true}').browserTippGezeigt === false
    && lesen(JSON.stringify(aendern(VOR, { browserTippGezeigt: true }))).browserTippGezeigt === true,
    "Einstellungen: browserTippGezeigt zuerst aus, auch ohne das Feld; gemerkt ohne neue Version");
}

// --- 2. Der Bau ------------------------------------------------------------------------------
console.log("2. Der Bau (ausgabe/spiel)");
const alleDateien = (ordner, vor = "") => readdirSync(join(ordner, vor), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? alleDateien(ordner, join(vor, e.name)) : [join(vor, e.name).replace(/\\/g, "/")]));
if (!existsSync(join(SPIEL, SW_DATEI))) {
  pruefe(false, `${SW_DATEI} fehlt in ausgabe/spiel - erst bauen (npm run spiel:bauen)`);
  console.log(`\napp-pruefen: ROT (${rot})`);
  process.exit(1);
}
const sw = swLesen(readFileSync(join(SPIEL, SW_DATEI), "utf8"));
const aufPlatte = alleDateien(SPIEL).filter((d) => !NICHT_VORAB(d)).sort();
pruefe(!!sw && /^[0-9a-f]{16}$/.test(sw.stand), `sw.js mit Stand ${sw?.stand}`);
pruefe(!!sw && gleich(sw.vorab, aufPlatte), `die Liste ist genau, was ausgeliefert wird (${sw?.vorab.length} Dateien${sw && !gleich(sw.vorab, aufPlatte)
  ? `; fehlt: ${aufPlatte.filter((d) => !sw.vorab.includes(d)).join(" ")}; zu viel: ${sw.vorab.filter((d) => !aufPlatte.includes(d)).join(" ")}` : ""})`);
const ungehasht = (sw?.vorab ?? []).filter((d) => d.startsWith("assets/") && !/-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/.test(d));
pruefe(ungehasht.length === 0, `jede Datei unter assets/ traegt einen Fingerabdruck (${ungehasht.join(" ") || "alle"})`);
const fest = (sw?.vorab ?? []).filter((d) => !d.startsWith("assets/"));
pruefe(fest.includes("index.html") && fest.includes("manifest.webmanifest") && fest.includes("symbol-192.png") && !fest.includes("link-vorschau.png"),
  `ausserhalb von assets/: ${fest.join(", ")}`);
for (const s of ["impressum.html", "datenschutz.html"])
  pruefe(existsSync(join(SPIEL, s)) === fest.includes(s), `${s} ${existsSync(join(SPIEL, s)) ? "ausgeliefert und vorab geholt" : "nicht im Bau, nicht in der Liste"}`);
const bytes = (sw?.vorab ?? []).reduce((a, d) => a + statSync(join(SPIEL, d)).size, 0);
console.log(`         vorab: ${(bytes / 1048576).toFixed(1)} MB in ${sw?.vorab.length} Dateien`);

// --- 3./4. Im Browser ------------------------------------------------------------------------
const aufraeumen = [];
let vorschau = null, vorschauPort = 0;
async function vorschauStarten() {
  vorschauPort ||= await freierPort();
  vorschau = spawn(process.execPath, [join(WURZEL, "node_modules", "vite", "bin", "vite.js"), "preview", "--port", String(vorschauPort), "--strictPort", "--host", "127.0.0.1"],
    { cwd: WURZEL, stdio: "ignore" });
  if (!(await bis(() => fetch(`http://127.0.0.1:${vorschauPort}/`).then((r) => r.ok), 20000))) throw new Error("vite preview kam nicht hoch");
}
const vorschauBeenden = async () => {
  if (!vorschau) return;
  const p = vorschau; vorschau = null;
  p.kill();
  await bis(() => fetch(`http://127.0.0.1:${vorschauPort}/`).then(() => false, () => true), 10000);
};
aufraeumen.push(vorschauBeenden);

try {
  await vorschauStarten();
  const URL_SPIEL = `http://127.0.0.1:${vorschauPort}/`;

  // Ein Host wie der Abgleich-Dienst: fremd, mit CORS.
  const apiPort = await freierPort();
  const api = createServer((_q, a) => { a.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" }); a.end('{"ok":true}'); });
  await new Promise((r) => api.listen(apiPort, "127.0.0.1", r));
  aufraeumen.push(() => new Promise((r) => { api.closeAllConnections(); api.close(r); }));
  const API = `http://127.0.0.1:${apiPort}/gesund`;

  // Chrome, kopflos, mit eigenem Profil.
  const profil = wegwerfProfil("app-pruefen");
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profil.pfad}`, "--no-first-run",
    "--no-default-browser-check", ...CHROME_SCHALTER, "about:blank"], { stdio: "ignore", detached: !WINDOWS });
  profil.mitBrowser(chrome);
  aufraeumen.push(() => {
    try { chrome.kill(); } catch { /* weg */ }
    if (WINDOWS) spawn("taskkill", ["/PID", String(chrome.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
    else try { process.kill(-chrome.pid, "SIGKILL"); } catch { /* weg */ }
    return profil.wegraeumen();
  });
  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {
    await schlaf(250);
    try { wsUrl = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json()).webSocketDebuggerUrl; } catch { /* noch nicht */ }
  }
  if (!wsUrl) throw new Error(`Chrome kam nicht hoch (${CHROME})`);
  const ws = new WebSocket(wsUrl);
  await new Promise((r, f) => { ws.onopen = r; ws.onerror = f; });
  let nr = 0;
  const offen = new Map(), fehler = new Map();
  ws.onmessage = (e) => {
    const n = JSON.parse(e.data);
    if (n.id && offen.has(n.id)) { offen.get(n.id)(n); offen.delete(n.id); }
    if (n.method === "Runtime.exceptionThrown" && n.sessionId) fehler.get(n.sessionId)?.push(n.params.exceptionDetails.exception?.description ?? n.params.exceptionDetails.text);
  };
  const cdp = (method, params = {}, sessionId) => new Promise((r, f) => {
    const i = ++nr;
    offen.set(i, (n) => (n.error ? f(new Error(`${method}: ${n.error.message}`)) : r(n.result)));
    ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  aufraeumen.unshift(() => ws.close());

  /** Ein frischer Browser-Kontext (leerer Speicher, kein Service Worker) mit einer Seite, wie ein Geraet. */
  async function geraet({ breite, hoehe, dpr = 1, mobil = false, touch = false, ua = null, profil = false, geschafft = false, aufforderung = false, standard = false, absturz = false, look = null }) {
    // Der Standard-Kontext ist ein echtes (leeres) Profil; nur dort haelt Chrome das Spiel fuer installierbar,
    // ein eigener Kontext gilt als Inkognito-Fenster. Er wird nur einmal benutzt, als erstes Geraet.
    const browserContextId = standard ? undefined : (await cdp("Target.createBrowserContext", {})).browserContextId;
    const { targetId } = await cdp("Target.createTarget", { url: "about:blank", ...(browserContextId ? { browserContextId } : {}) });
    const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
    fehler.set(sessionId, []);
    const s = (m, p) => cdp(m, p, sessionId);
    await s("Page.enable"); await s("Runtime.enable"); await s("Network.enable");
    await s("Emulation.setDeviceMetricsOverride", { width: breite, height: hoehe, deviceScaleFactor: dpr, mobile: mobil,
      screenOrientation: { type: "landscapePrimary", angle: mobil ? 90 : 0 } });
    if (touch) await s("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    if (ua) await s("Emulation.setUserAgentOverride", { userAgent: ua });
    // Ein Profil und, wenn gewuenscht, ein geschafftes Level - wie nach dem ersten Spielen.
    const profile = anlegen(leer(), { id: "pruefung01", name: "Flinker Wolf", zahl: 7 }, () => 0.5);
    const erfolge = eintragen(keine(), "probe", { rang: "bronze", baelle: 5, zeit: 40 });
    await s("Page.addScriptToEvaluateOnNewDocument", { source: `(() => {
      if (!location.origin.startsWith("http://127.0.0.1:")) return;
      if (${profil} && !localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)})) {
        localStorage.setItem(${jsWert(INDEX_SCHLUESSEL)}, ${jsWert(JSON.stringify(profile))});
        if (${geschafft}) localStorage.setItem(${jsWert(schluessel("pruefung01", "erfolge"))}, ${jsWert(JSON.stringify(erfolge))});
        if (${look !== null}) localStorage.setItem(${jsWert(schluessel("pruefung01", "fanshop"))}, ${jsWert(look ?? "")});
      }
      // Ein Absturz in create(), wie auf dem Tablet am 30.12.2026: Die erste Schrift der Szene wirft,
      // sobald der Balken auf 100 % steht. window.name = "heil" schaltet ihn ab (ueberlebt das Neuladen).
      if (${absturz}) {
        const messen = CanvasRenderingContext2D.prototype.measureText;
        CanvasRenderingContext2D.prototype.measureText = function (...a) {
          if (window.name !== "heil" && document.documentElement.dataset.spiel === "laedt"
            && document.querySelector("#laden [data-prozent]")?.textContent === "100 %") throw new TypeError("Probe: Absturz in create");
          return messen.apply(this, a);
        };
      }
      // Chromes Meldung "installierbar", nachgestellt: Kopflos kommt sie nicht verlaesslich.
      window.__aufforderung = { gerufen: 0, antwort: "accepted" };
      if (${aufforderung}) addEventListener("load", () => setTimeout(() => {
        const e = new Event("beforeinstallprompt", { cancelable: true });
        e.prompt = () => { window.__aufforderung.gerufen++; return Promise.resolve(); };
        Object.defineProperty(e, "userChoice", { get: () => Promise.resolve({ outcome: window.__aufforderung.antwort }) });
        dispatchEvent(e);
      }, 300));
    })();` });
    const werten = async (ausdruck) => {
      const a = await s("Runtime.evaluate", { expression: ausdruck, awaitPromise: true, returnByValue: true });
      if (a.exceptionDetails) throw new Error(a.exceptionDetails.exception?.description ?? "Fehler in der Seite");
      return a.result?.value;
    };
    const imMenue = () => bis(() => werten(`document.documentElement.dataset.spiel === "menue" && !document.getElementById("laden").classList.contains("fehler")`), 40000);
    const foto = async (name) => {
      if (!FOTOS) return;
      mkdirSync(FOTOS, { recursive: true });
      const { data } = await s("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(FOTOS, `${name}.png`), Buffer.from(data, "base64"));
    };
    /** Ein Finger auf einen Knopf im Kasten (data-app=name). */
    const tippen = async (name) => {
      // Ein Mensch liest erst: Gleich nach dem Oeffnen zaehlt kein Tipp (Sperre gegen den Tipp, der ihn oeffnete).
      await schlaf(500);
      const p = await werten(`(() => { const r = document.querySelector('#app-dialog [data-app="${name}"]')?.getBoundingClientRect(); return r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null; })()`);
      if (!p) throw new Error(`kein Knopf ${name}`);
      await s("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: p.x, y: p.y }] });
      await schlaf(60);
      await s("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await schlaf(300);
    };
    const kasten = () => werten(`(() => { const k = document.getElementById("app-dialog"); if (!k) return null;
      const t = k.querySelector(".tafel"), r = t.getBoundingClientRect();
      return { ansicht: k.dataset.ansicht, art: k.dataset.art, text: t.innerText, knoepfe: [...k.querySelectorAll("button")].map((b) => b.dataset.app),
        passt: t.scrollHeight <= t.clientHeight + 1 && r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5,
        kind: (() => { const z = k.querySelector(".knoepfe p.kind"); if (!z) return false; const zr = z.getBoundingClientRect();
          return zr.width > 0 && zr.height > 0 && zr.top >= r.top && zr.bottom <= r.bottom + 0.5 && parseFloat(getComputedStyle(z).fontSize) >= 18; })(),
        bild: !!k.querySelector(".bild svg"), wolf: !!k.querySelector('.bild image[href^="data:image/png"]'), symbol: !!k.querySelector('.bild image[href="symbol-192.png"]') }; })()`);
    const einstellungen = () => werten(`JSON.parse(localStorage.getItem("fehntjer-woelfe:einstellungen") || "{}")`);
    const swBereit = () => bis(() => werten(`navigator.serviceWorker.ready.then((r) => !!r.active && !!navigator.serviceWorker.controller)`), 40000);
    return { s, werten, imMenue, foto, tippen, kasten, einstellungen, swBereit, fehler: () => fehler.get(sessionId),
      zu: () => (browserContextId ? cdp("Target.disposeBrowserContext", { browserContextId }) : cdp("Target.closeTarget", { targetId })), targetId, browserContextId };
  }
  const gehe = (g, url = URL_SPIEL) => g.s("Page.navigate", { url });

  // --- Laptop: Service Worker, Zwischenspeicher, API, offline --------------------------------
  console.log("3. Laptop (ohne Finger): Service Worker, Zwischenspeicher, offline");
  {
    const g = await geraet({ breite: 1280, hoehe: 800, profil: true, geschafft: true, aufforderung: true, standard: true });
    await gehe(g);
    pruefe(await g.imMenue(), "das gebaute Spiel startet bis ins Menue");
    pruefe(await g.swBereit(), "Service Worker angemeldet, aktiv und Herr der Seite (clients.claim)");
    const gemerkt = await g.werten(`(async () => { const n = (await caches.keys()).filter((k) => k.startsWith("fw-"));
      const alle = []; for (const k of n) for (const r of await (await caches.open(k)).keys()) alle.push(new URL(r.url).pathname.slice(1)); return { n, alle }; })()`);
    pruefe(gemerkt.n.length === 1 && gemerkt.n[0] === `fw-${sw.stand}`, `ein Zwischenspeicher, benannt nach dem Stand (${gemerkt.n.join(", ")})`);
    const fehlt = sw.vorab.filter((d) => !gemerkt.alle.includes(d));
    pruefe(fehlt.length === 0, `jede Datei der Liste liegt darin (${sw.vorab.length}; fehlt: ${fehlt.join(" ") || "nichts"})`);
    const inst = await g.s("Page.getInstallabilityErrors").catch((f) => ({ installabilityErrors: [{ errorId: f.message }] }));
    pruefe((inst.installabilityErrors ?? []).length === 0, `installierbar: Manifest, Symbole, Service Worker (${(inst.installabilityErrors ?? []).map((e) => e.errorId).join(", ") || "keine Einwaende"})`);
    pruefe(!(await g.werten(`matchMedia("(pointer: coarse)").matches`)), "Laptop: Hauptzeiger ist die Maus");
    await schlaf(2500);
    pruefe((await g.kasten()) === null, "Laptop ohne Finger: kein Angebot, obwohl ein Level geschafft ist und der Browser installieren koennte");

    // API: der fremde Host und /api/ gehen durchs Netz, gemerkt wird davon nichts.
    const antwort = await g.werten(`fetch(${jsWert(API)}).then((r) => r.json()).then((j) => j.ok, (f) => String(f))`);
    await g.werten(`fetch("api/gesund").then((r) => r.status, () => 0)`);
    await schlaf(500);
    const apiGemerkt = await g.werten(`(async () => { const t = []; for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) t.push(r.url); return t.filter((u) => u.includes(":${apiPort}/") || /\\/api\\//.test(u)); })()`);
    pruefe(antwort === true && apiGemerkt.length === 0, `fremder Host antwortet online und landet nicht im Zwischenspeicher, /api/ auch nicht (${apiGemerkt.join(" ") || "nichts gemerkt"})`);
    await g.foto("app-laptop-menue");

    // Offline: Netz aus UND Server beendet. Jetzt kann nur noch der Service Worker liefern.
    await g.s("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await vorschauBeenden();
    // Ein gewoehnlicher Aufruf: Neuladen ohne Zwischenspeicher (Umschalt+F5) ginge am Service Worker vorbei.
    await gehe(g);
    const offlineDa = await g.imMenue();
    pruefe(offlineDa, `zweiter Aufruf OFFLINE (Netz aus, Server weg): das Spiel startet bis ins Menue${offlineDa ? "" : ` (${JSON.stringify(await g.werten(`({ adresse: location.href, spiel: document.documentElement.dataset.spiel,
      laden: document.getElementById("laden")?.className, sw: !!navigator.serviceWorker?.controller, titel: document.title,
      canvas: !!document.querySelector("canvas"), prozent: document.querySelector("#laden [data-prozent]")?.textContent,
      res: performance.getEntriesByType("resource").map((e) => e.name.split("/").pop() + ":" + e.responseStatus + ":" + Math.round(e.duration)).slice(0, 60) })`).catch((f) => f.message))})`}`);
    await schlaf(800);   // die Ladeanzeige blendet aus
    await g.foto("app-laptop-offline");
    pruefe(await g.werten(`fetch(${jsWert(API)}).then(() => "da", () => "weg")`) === "weg", "offline antwortet der fremde Host nicht aus dem Zwischenspeicher");
    pruefe(g.fehler().length === 0, `kein Fehler im Spiel (${g.fehler().join(" | ") || "keiner"})`);
    await g.s("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await g.zu();
    await vorschauStarten();
  }

  // --- Tablet: Angebot, Installieren, Später ------------------------------------------------------
  console.log("3. Tablet quer (1180 x 820, Android, Finger)");
  const TABLET = { breite: 1180, hoehe: 820, mobil: true, touch: true, ua: UA.android, profil: true, aufforderung: true };
  {
    const g = await geraet({ ...TABLET, geschafft: true });
    await gehe(g);
    pruefe(await g.imMenue() && await g.werten(`matchMedia("(pointer: coarse)").matches`), "Tablet: im Menue, Hauptzeiger ist der Finger");
    const da = await bis(async () => (await g.kasten()) !== null, 40000);
    const k = await g.kasten();
    pruefe(da && k?.art === "angebot" && k.ansicht === "frage", "nach dem ersten geschafften Level kommt das Angebot von selbst");
    pruefe(!!k && /Für Eltern/i.test(k.text) && k.text.includes("Als App auf diesem Gerät?") && k.text.includes("Startet schneller, auch ohne Internet, ohne Browser.")
      && k.text.includes("Dasselbe Spiel mit demselben Spielstand, kostenlos und ohne Werbung. Als App sendet es nichts zusätzlich.")
      && gleich(k.knoepfe, ["nein", "ja"]) && k.text.includes("Später") && k.text.includes("Installieren"),
      `Text an Eltern, kurz, mit dem, was gleich bleibt; Knoepfe „Später“ und „Installieren“ (${einzeilig(k?.text ?? "")})`);
    pruefe(!!k && k.text.includes("Nicht sicher? Frag deine Eltern.") && k.kind, "fuer das Kind eine eigene Zeile neben den Knoepfen: „Nicht sicher? Frag deine Eltern.“");
    pruefe(!!k && k.bild && k.wolf && k.symbol, "Bild vor Wort: Tablet mit dem Symbol des Spiels und der Wolf aus dem Atlas");
    pruefe(!!k && k.passt, "der Kasten passt ganz auf den Schirm");
    await g.foto("app-tablet-angebot");
    await g.tippen("ja");
    pruefe(await bis(async () => (await g.kasten())?.ansicht === "fertig", 5000) && (await g.werten("window.__aufforderung.gerufen")) === 1,
      "„Installieren“ ruft die Installation des Browsers einmal auf; angenommen: „Fertig!“");
    await g.foto("app-tablet-fertig");
    pruefe((await g.einstellungen()).appGefragt === true, "die Antwort ist gemerkt (Einstellungen: appGefragt)");
    await g.tippen("ok");
    pruefe((await g.kasten()) === null && !(await g.werten("!!document.fullscreenElement")), "„OK“ schliesst; der Tipp in den Kasten schaltet kein Vollbild");
    pruefe(g.fehler().length === 0, `kein Fehler im Spiel (${g.fehler().join(" | ") || "keiner"})`);
    await g.zu();
  }
  {
    const g = await geraet({ ...TABLET, breite: 1280, hoehe: 800, geschafft: true });
    await gehe(g);
    await g.imMenue();
    pruefe(await bis(async () => (await g.kasten()) !== null, 40000), "frisches Tablet (1280 x 800): das Angebot kommt");
    let k = await g.kasten();
    pruefe(!!k && k.passt && k.kind && k.text.includes("Später"), "der Kasten passt ganz auf den Schirm, mit der Zeile fuer das Kind und „Später“");
    await g.foto("app-tablet-1280-angebot");
    await g.tippen("nein");
    let e = await g.einstellungen();
    pruefe((await g.kasten()) === null && e.appSpaeter === 1 && e.appGefragt !== true, `„Später“ schliesst und merkt sich die Zahl geschaffter Level (appSpaeter ${e.appSpaeter})`);
    await g.s("Page.reload", {});
    await g.imMenue();
    await g.swBereit();
    await schlaf(4000);
    pruefe((await g.kasten()) === null, "nach „Später“ und Neuladen, ohne weiteres Level: kein Angebot");
    await g.foto("app-tablet-nach-spaeter");
    // Zwei Level weiter, wie nach dem Spielen von Level 2 und 3.
    await g.werten(`localStorage.setItem(${jsWert(schluessel("pruefung01", "erfolge"))}, ${jsWert(JSON.stringify(
      ["probe", "wieke", "hafen"].reduce((st, n) => eintragen(st, n, { rang: "bronze", baelle: 5, zeit: 40 }), keine())))})`);
    await g.s("Page.reload", {});
    await g.imMenue();
    pruefe(await bis(async () => (await g.kasten()) !== null, 40000), "mit dem dritten geschafften Level kommt das Angebot noch einmal");
    k = await g.kasten();
    pruefe(!!k && k.art === "angebot" && gleich(k.knoepfe, ["nein", "ja"]) && k.text.includes("Nein, danke") && !k.text.includes("Später") && k.kind && k.passt,
      `beim zweiten Mal „Nein, danke“ statt „Später“, die Zeile fuer das Kind bleibt (${einzeilig(k?.text ?? "")})`);
    await g.foto("app-tablet-1280-zweites-mal");
    await g.tippen("nein");
    e = await g.einstellungen();
    pruefe((await g.kasten()) === null && e.appGefragt === true, "„Nein, danke“ schliesst und ist endgueltig (appGefragt)");
    await g.werten(`localStorage.setItem(${jsWert(schluessel("pruefung01", "erfolge"))}, ${jsWert(JSON.stringify(
      ["probe", "wieke", "hafen", "a", "b", "c"].reduce((st, n) => eintragen(st, n, { rang: "bronze", baelle: 5, zeit: 40 }), keine())))})`);
    await g.s("Page.reload", {});
    await g.imMenue();
    await g.swBereit();
    await schlaf(4000);
    pruefe((await g.kasten()) === null, "danach nie mehr von selbst, auch mit vielen weiteren Leveln");
    pruefe(g.fehler().length === 0, `kein Fehler im Spiel (${g.fehler().join(" | ") || "keiner"})`);
    await g.zu();
  }
  {
    const g = await geraet({ ...TABLET, geschafft: false });
    await gehe(g);
    await g.imMenue();
    await g.swBereit();
    await schlaf(4000);
    pruefe((await g.kasten()) === null, "vor dem ersten geschafften Level: kein Angebot");
    await g.zu();
  }

  // --- iPhone und iPad: Bildanleitung ------------------------------------------------------------
  for (const [name, geraetWerte, ort] of [
    ["iPhone quer (844 x 390, Safari)", { breite: 844, hoehe: 390, dpr: 3, mobil: true, touch: true, ua: UA.iphone }, "unten"],
    ["iPad quer (1180 x 820, Safari)", { breite: 1180, hoehe: 820, dpr: 2, mobil: true, touch: true, ua: UA.ipad }, "oben rechts"],
  ]) {
    console.log(`3. ${name}`);
    const kurz = name.startsWith("iPhone") ? "iphone" : "ipad";
    const g = await geraet({ ...geraetWerte, profil: true, geschafft: true });
    await gehe(g);
    await g.imMenue();
    pruefe(await bis(async () => (await g.kasten()) !== null, 40000), `${kurz}: das Angebot kommt (ohne Meldung des Browsers, Safari hat keine)`);
    let k = await g.kasten();
    pruefe(!!k && k.passt && k.kind && gleich(k.knoepfe, ["nein", "ja"]) && k.text.includes("Später"),
      "der Kasten passt ganz auf den Schirm, die Zeile fuer das Kind, „Später“ und „Installieren“");
    pruefe(!!k && k.text.includes("Dasselbe Spiel, kostenlos und ohne Werbung.") && !k.text.includes("demselben Spielstand")
      && k.text.includes("Die App hat einen eigenen Speicher und beginnt mit einem neuen Spielstand. Der Spielstand in Safari bleibt."),
      "auf iPad und iPhone ehrlich: kein „demselben Spielstand“, dafuer der eigene Speicher der App schon in der Frage");
    await g.foto(`app-${kurz}-angebot`);
    await g.tippen("ja");
    k = await g.kasten();
    pruefe(k?.ansicht === "anleitung" && k.text.includes("„Teilen“") && k.text.includes(ort) && k.text.includes("„Zum Home-Bildschirm“"),
      `„Installieren“ zeigt die Bildanleitung: Teilen (${ort}), dann Zum Home-Bildschirm`);
    pruefe(!!k && k.text.includes("eigenen Speicher") && k.passt, "mit dem Hinweis auf den eigenen Speicher der App; passt auf den Schirm");
    await g.foto(`app-${kurz}-anleitung`);
    await g.tippen("fertig");
    pruefe((await g.kasten()) === null && (await g.einstellungen()).appGefragt === true, "„Fertig“ schliesst, die Antwort ist gemerkt");
    await g.zu();
  }

  // --- 4. Ein neuer Stand ------------------------------------------------------------------------
  console.log("4. Ein neuer Stand: wartet, bis keine Seite mit dem alten offen ist");
  await vorschauBeenden();
  {
    // Derselbe Bau, aber sw.js und index.html lassen sich zur Laufzeit austauschen - wie nach dem naechtlichen Update.
    let stand = 1;
    const ART = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".webmanifest": "application/manifest+json", ".css": "text/css" };
    const port = await freierPort();
    const server = createServer((q, a) => {
      let pfad = decodeURIComponent(new URL(q.url, "http://x").pathname).slice(1) || "index.html";
      if (pfad.includes("..") || !existsSync(join(SPIEL, pfad)) || statSync(join(SPIEL, pfad)).isDirectory()) { a.writeHead(404); a.end(); return; }
      let inhalt = readFileSync(join(SPIEL, pfad));
      if (stand === 2 && pfad === SW_DATEI) inhalt = Buffer.from(String(inhalt).replace(/^const STAND = ".*";$/m, `const STAND = "${sw.stand}-zwei";`));
      if (stand === 2 && pfad === "index.html") inhalt = Buffer.from(String(inhalt).replace("<head>", '<head><meta name="stand" content="zwei">'));
      a.writeHead(200, { "content-type": ART[extname(pfad)] ?? "application/octet-stream", "cache-control": pfad.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache" });
      a.end(inhalt);
    });
    await new Promise((r) => server.listen(port, "127.0.0.1", r));
    aufraeumen.push(() => new Promise((r) => { server.closeAllConnections(); server.close(r); }));
    const ADRESSE = `http://127.0.0.1:${port}/`;
    const g = await geraet({ breite: 1280, hoehe: 800, profil: true });
    await gehe(g, ADRESSE);
    await g.imMenue();
    pruefe(await g.swBereit(), "Stand 1: Service Worker aktiv");
    stand = 2;
    const neu = await g.werten(`navigator.serviceWorker.getRegistration().then((r) => r.update().then(() => new Promise((ok) => {
      const fertig = () => r.waiting ? ok("wartet") : r.active && !r.installing ? ok(r.active.scriptURL) : null;
      if (r.installing) r.installing.addEventListener("statechange", fertig); fertig(); setTimeout(() => ok("zeit"), 20000); })))`);
    const lage = await g.werten(`navigator.serviceWorker.getRegistration().then(async (r) => ({ wartet: !!r.waiting, caches: (await caches.keys()).sort() }))`);
    pruefe(neu === "wartet" && lage.wartet && lage.caches.length === 2, `Stand 2 ist geholt und WARTET, solange die Seite offen ist; der alte Zwischenspeicher bleibt (${lage.caches.join(", ")})`);
    await g.s("Page.reload", {});
    await g.imMenue();
    pruefe(await g.werten(`document.querySelector('meta[name="stand"]')?.content === "zwei"`), "Neuladen: index.html kommt trotzdem neu aus dem Netz (Stand 2), obwohl noch der alte Service Worker liefert");
    // Alle Seiten zu, dann ein neuer Start: Jetzt gilt Stand 2, und der alte Zwischenspeicher ist weg.
    await cdp("Target.closeTarget", { targetId: g.targetId });
    await schlaf(1500);
    const { targetId: t2 } = await cdp("Target.createTarget", { url: ADRESSE, browserContextId: g.browserContextId });
    const { sessionId: s2 } = await cdp("Target.attachToTarget", { targetId: t2, flatten: true });
    await cdp("Runtime.enable", {}, s2);
    const w2 = async (a) => (await cdp("Runtime.evaluate", { expression: a, awaitPromise: true, returnByValue: true }, s2)).result?.value;
    const neuAktiv = await bis(async () => (await w2(`caches.keys().then((k) => k.filter((n) => n.startsWith("fw-")).join(","))`)) === `fw-${sw.stand}-zwei`, 20000);
    pruefe(neuAktiv, `nach dem Schliessen aller Seiten: beim naechsten Start gilt Stand 2, der alte Zwischenspeicher ist weg (${await w2(`caches.keys().then((k) => k.join(","))`)})`);
    await cdp("Target.disposeBrowserContext", { browserContextId: g.browserContextId });
  }

  // --- 5. Kein stummes Haengen nach 100 % (ADR 0056, Nachtrag 30.12.2026) ---------------------------
  console.log("5. Startfehler: sichtbar mit Code statt stumm bei 100 %");
  await vorschauStarten();
  const startfehler = (g) => g.werten(`(() => { const k = document.getElementById("laden"), c = k.querySelector("[data-fehlercode]"), b = k.querySelector("[data-neu]");
    const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== "none"; };
    return { klasse: k.className, text: k.querySelector("[data-fehlertext]").textContent, code: c.textContent, codeDa: sichtbar(c), knopf: sichtbar(b),
      prozentWeg: !sichtbar(k.querySelector("[data-prozent]")), marke: document.documentElement.dataset.startfehler ?? null, spiel: document.documentElement.dataset.spiel }; })()`);
  {
    const g = await geraet({ ...TABLET, geschafft: true, absturz: true });
    await gehe(g);
    const da = await bis(async () => (await startfehler(g)).klasse.includes("startfehler"), 40000);
    const f = await startfehler(g);
    pruefe(da && f.klasse.includes("fehler") && f.knopf && f.prozentWeg && f.text === "Das Spiel ist hängen geblieben.",
      `Absturz in create() nach 100 %: sofort der Fehlerzustand mit „Noch mal versuchen“ statt „100 %“ (${f.klasse}; ${f.text})`);
    pruefe(f.codeDa && f.code.startsWith("TypeError: Probe: Absturz in create @index-") && / · menue · /.test(f.code) && / · (WebGL[12] \d+|Canvas) · /.test(f.code)
      && / · Chrome \d+ · /.test(f.code) && f.code.includes(" · Stand 20") && f.marke === f.code,
      `darunter klein der Fehlercode: Meldung, Stelle im Code, Szene, Zeichenweg, Browser, Stand (${f.code})`);
    pruefe(!/https?:|127\.0\.0\.1|Flinker|[A-Za-z]:\\/.test(f.code), "im Code keine Adresse, kein Pfad, kein Name");
    await g.foto("app-startfehler");
    // "Noch mal versuchen": Dateien des Service Workers weg, neu laden - der Spielstand bleibt.
    await g.swBereit();
    await g.werten(`window.name = "heil"`);
    const p = await g.werten(`(() => { const r = document.querySelector("#laden [data-neu]").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await g.s("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] });
    await schlaf(60);
    await g.s("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    pruefe(await g.imMenue(), "„Noch mal versuchen“ laedt neu, und das Spiel kommt bis ins Menue");
    pruefe(await g.werten(`!!localStorage.getItem(${jsWert(INDEX_SCHLUESSEL)}) && !!localStorage.getItem(${jsWert(schluessel("pruefung01", "erfolge"))})`),
      "Profil und Spielstand sind danach noch da (localStorage nie angefasst)");
    await g.zu();
  }
  {
    // Eine kleine Datei des Menues kommt nicht: Der Balken zeigt (gerundet) 100 %, die Szene startet nie.
    const g = await geraet({ ...TABLET, geschafft: true });
    await g.s("Fetch.enable", { patterns: [{ urlPattern: "*wolf-titel-*.json", requestStage: "Request" }] });
    const gehalten = [];
    const hoeren = ws.onmessage;
    ws.onmessage = (e) => { const n = JSON.parse(e.data); if (n.method === "Fetch.requestPaused") gehalten.push(n.params.requestId); hoeren(e); };
    const ab = Date.now();
    await gehe(g);
    const da = await bis(async () => (await startfehler(g)).klasse.includes("startfehler"), 40000);
    const f = await startfehler(g), dauer = Math.round((Date.now() - ab) / 1000);
    pruefe(da && f.knopf && /^Zeit: Szene fehlt 15 s nach dem Laden/.test(f.code) && / · menue · /.test(f.code),
      `eine kleine Datei haengt, der Balken steht bei 99-100 %: nach der Zeitgrenze der Fehlerzustand mit Code (${dauer} s; ${f.code})`);
    await g.foto("app-startfehler-zeit");
    for (const requestId of gehalten) await g.s("Fetch.continueRequest", { requestId }).catch(() => {});
    pruefe(await g.imMenue() && !(await startfehler(g)).klasse.includes("fehler") && (await startfehler(g)).marke === null,
      "kommt die Datei doch noch, startet das Spiel und der Hinweis verschwindet wieder");
    ws.onmessage = hoeren;
    // Der WebGL-Kontext geht verloren (wenig Grafikspeicher): Das Bild steht stumm, nichts wirft.
    const webgl = await g.werten(`(() => { const c = document.querySelector("#spiel canvas"); const gl = c.getContext("webgl2") || c.getContext("webgl");
      const x = gl && gl.getExtension("WEBGL_lose_context"); if (!x) return false; window.__kontext = x; x.loseContext(); return true; })()`);
    if (!webgl) console.log("         (ohne WebGL gezeichnet, etwa in der CI mit --disable-gpu: Kontextverlust nicht pruefbar)");
    else {
      const weg = await bis(async () => (await startfehler(g)).klasse.includes("startfehler"), 8000);
      const k = await startfehler(g);
      pruefe(weg && k.knopf && /^WebGL-Kontext verloren · menue · WebGL[12] verloren · /.test(k.code),
        `WebGL-Kontext verloren und nach 3 s nicht zurueck: Fehlerzustand mit Code, auch ueber dem Menue (${k.code})`);
      await g.foto("app-kontext-verloren");
      await g.werten(`window.__kontext.restoreContext()`);
      pruefe(await bis(async () => !(await startfehler(g)).klasse.includes("fehler"), 8000), "kommt der Kontext zurueck, geht der Hinweis wieder");
    }
    await g.zu();
  }

  // --- 6. Ein Profil mit eigenem Look: Vorausholen im gebauten Spiel ------------------------------
  // Am 30.12.2026 warf das Menue im gebauten Spiel bei jedem Profil mit eigenem Fell: Das
  // Vorausholen (laden.ts) gibt den Ladern der naechsten Szene einen Mitschreiber, und der kannte
  // addFile nicht, das wolf-look.ts fuer die Farbkarten braucht. Im Entwicklungsserver lief das
  // Vorausholen nie, darum sah es keine Pruefung.
  console.log("6. Profil mit eigenem Look (Fell, Augen, Muster): Menue und Vorausholen im gebauten Spiel");
  {
    const artikel = (id) => KATALOG.find((a) => a.id === id);
    let stand = fanshopLeer(), jetzt = Date.UTC(2026, 11, 29, 17);
    for (const id of ["fell-blau", "augen-gruen", "muster-flecken"]) {
      const k = kaufen(stand, artikel(id), 9999, jetzt += 1000);
      if (!k.ok) throw new Error(`Fanshop: ${id} nicht gekauft (${k.grund})`);
      stand = k.stand;
    }
    const g = await geraet({ ...TABLET, geschafft: true, look: fanshopText(stand, jetzt) });
    await g.s("Page.addScriptToEvaluateOnNewDocument", { source: `window.__warnungen = []; { const w = console.warn; console.warn = (...a) => { window.__warnungen.push(a.map(String).join(" ")); w.apply(console, a); }; }` });
    await gehe(g);
    const menue = await g.imMenue();
    const f = await startfehler(g);
    pruefe(menue && f.marke === null && !f.klasse.includes("fehler"), `das Menue kommt, kein Startfehler (${f.marke ?? f.spiel})`);
    const KARTEN = ["wolf-bereiche-", "wolf-augen-", "wolf-muster-flecken-"];
    const geholt = async () => g.werten(`performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname.split("/").pop())`);
    const alle = await bis(async () => { const n = await geholt(); return KARTEN.every((k) => n.some((d) => d.startsWith(k))); }, 30000);
    const namen = await geholt();
    pruefe(alle, `das Vorausholen hat die Farbkarten des Looks angefragt (${KARTEN.map((k) => `${k}…: ${namen.some((d) => d.startsWith(k)) ? "ja" : "nein"}`).join(", ")})`);
    const warn = await g.werten("window.__warnungen");
    pruefe(!warn.some((w) => w.includes("Vorausholen")) && g.fehler().length === 0,
      `nichts uebersprungen, kein Fehler im Spiel (${[...warn.filter((w) => w.includes("Vorausholen")), ...g.fehler()].join(" | ") || "keiner"})`);
    await schlaf(800);   // die Ladeanzeige blendet aus
    await g.foto("app-look-menue");
    await g.zu();
  }
} catch (f) {
  rot++;
  console.log(`  ROT    ${f.stack ?? f}`);
} finally {
  for (const a of aufraeumen.reverse()) { try { await a(); } catch { /* weiter */ } }
}
console.log(`\napp-pruefen: ${rot ? `ROT (${rot})` : "GRUEN"}`);
process.exit(rot ? 1 : 0);
