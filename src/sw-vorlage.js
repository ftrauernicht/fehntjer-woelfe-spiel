/**
 * DER SERVICE WORKER DES SPIELS (ADR 0079) - Vorlage.
 *
 * Ausgeliefert wird nicht diese Datei, sondern /sw.js: Beim Bauen setzt
 * werkzeug/app-vite.mjs davor, welcher Stand das ist (STAND) und welche Dateien
 * er vorab holt (VORAB, jede ausgelieferte Datei ausser sw.js selbst und dem
 * Bild fuer geteilte Links). Im Entwicklungsserver meldet das Spiel keinen an.
 *
 * Drei Regeln, mehr nicht:
 *
 *   assets/...     tragen einen Fingerabdruck im Namen (ADR 0056) und aendern sich
 *                  nie: aus dem Zwischenspeicher, sonst aus dem Netz und dann gemerkt.
 *   Seiten und     index.html, Impressum, Datenschutz, Manifest, Symbole: zuerst aus
 *   feste Namen    dem Netz, damit online jeder Start den neuesten Stand bekommt (und
 *                  mit ihm die neuen Fingerabdruecke). Kommt nichts oder dauert es
 *                  laenger als NETZ_FRIST_MS, gilt der gemerkte Stand.
 *   alles andere   geht ihn nichts an: der Abgleich-Dienst und die Bestenliste auf
 *                  ihrem eigenen Host, der Treff (WebSocket, sieht ein Service Worker
 *                  nie), /api/ und alles, was nicht GET ist. Das wird nie gemerkt.
 *
 * Kein skipWaiting: Ein neuer Stand wartet, bis keine Seite mit dem alten mehr
 * offen ist. Sonst raeumte er mitten im Spiel die Dateien des alten weg, die das
 * laufende Spiel noch nachlaedt (das naechste Level), und auf dem Server liegen
 * nach dem naechtlichen Update nur noch die neuen (ADR 0062). Wer startet, hat
 * online trotzdem gleich den neuen Stand: index.html kommt zuerst aus dem Netz.
 */
/* global STAND, VORAB */

const CACHE = `fw-${STAND}`;
const BASIS = new URL("./", self.location.href);
const NETZ_FRIST_MS = 3000;
const SEITEN = new Set(VORAB.filter((d) => !d.startsWith("assets/")));
const gehasht = (pfad) => pfad.startsWith("assets/");
const adresse = (pfad) => new URL(pfad, BASIS).href;
/**
 * Ohne Vary: Ein Server, der "Vary: Origin" schickt (vite preview, manche Proxys), liesse
 * sonst das Modul-Skript (crossorigin, mit Origin) nicht zum gemerkten Eintrag (ohne)
 * passen - und offline startete nichts. Gleiche Adresse heisst hier gleicher Inhalt.
 */
const OHNE_VARY = { ignoreVary: true };

self.addEventListener("install", (e) => e.waitUntil(vorab()));

/**
 * Alles holen, was das Spiel braucht - oder gar nichts: Fehlt eine Datei, wird
 * dieser Stand nicht aktiv, und der alte bleibt. Was ein frueherer Stand schon
 * hat und einen Fingerabdruck traegt, ist dieselbe Datei: Sie wird umgelegt,
 * nicht neu geladen. Ein Update laedt so nur, was sich geaendert hat.
 */
async function vorab() {
  const cache = await caches.open(CACHE);
  const alte = await Promise.all((await caches.keys()).filter((n) => n.startsWith("fw-") && n !== CACHE).map((n) => caches.open(n)));
  await Promise.all(VORAB.map(async (pfad) => {
    const url = adresse(pfad);
    if (gehasht(pfad)) for (const c of alte) {
      const da = await c.match(url, OHNE_VARY);
      if (da) { await cache.put(url, da); return; }
    }
    const antwort = await fetch(url, { cache: gehasht(pfad) ? "default" : "no-cache" });
    if (!antwort.ok) throw new Error(`${pfad}: ${antwort.status}`);
    await cache.put(url, antwort);
  }));
}

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  // Hier laeuft keine Seite mit dem alten Stand mehr (kein skipWaiting): Seine Dateien duerfen weg.
  for (const n of await caches.keys()) if (n.startsWith("fw-") && n !== CACHE) await caches.delete(n);
  // Die Seite, die ihn eben angemeldet hat, gleich mitnehmen: Laedt sie das naechste Level nach, kommt es schon von hier.
  await self.clients.claim();
})()));

self.addEventListener("fetch", (e) => {
  const anfrage = e.request;
  if (anfrage.method !== "GET") return;
  const url = new URL(anfrage.url);
  if (url.origin !== BASIS.origin || !url.pathname.startsWith(BASIS.pathname)) return;
  const pfad = url.pathname.slice(BASIS.pathname.length);
  if (pfad.startsWith("api/") || pfad === "sw.js") return;
  if (gehasht(pfad)) { e.respondWith(cacheZuerst(e, anfrage)); return; }
  // Jede Adresse des Spiels ist index.html, auch mit ?level=...; nur die Seiten fuer Eltern sind eigene.
  if (anfrage.mode === "navigate") { e.respondWith(netzZuerst(e, anfrage, adresse(SEITEN.has(pfad) && pfad.endsWith(".html") ? pfad : "index.html"))); return; }
  if (SEITEN.has(pfad)) e.respondWith(netzZuerst(e, anfrage, adresse(pfad)));
});

async function cacheZuerst(e, anfrage) {
  const da = await caches.match(anfrage, OHNE_VARY);
  if (da) return da;
  const antwort = await fetch(anfrage);
  if (antwort.ok && antwort.type === "basic") {
    const kopie = antwort.clone();
    e.waitUntil(caches.open(CACHE).then((c) => c.put(anfrage, kopie)));
  }
  return antwort;
}

async function netzZuerst(e, anfrage, schluessel) {
  const netz = fetch(anfrage).then((antwort) => {
    if (antwort.ok && antwort.type === "basic") {
      const kopie = antwort.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(schluessel, kopie)));
    }
    return antwort;
  });
  const gemerkt = await caches.match(schluessel, OHNE_VARY);
  if (!gemerkt) return netz;
  // Langsames Netz: nach der Frist der gemerkte Stand; die Antwort aus dem Netz wird trotzdem noch gemerkt.
  e.waitUntil(netz.catch(() => null));
  const frist = new Promise((ok) => setTimeout(() => ok(null), NETZ_FRIST_MS));
  try {
    const antwort = await Promise.race([netz, frist]);
    return antwort && antwort.ok ? antwort : gemerkt;
  } catch {
    return gemerkt;
  }
}
