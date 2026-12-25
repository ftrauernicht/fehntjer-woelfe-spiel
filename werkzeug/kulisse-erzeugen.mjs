/**
 * KULISSE ERZEUGEN - Referenzbilder fuer Spielgrafik.
 *
 * Das Gegenstueck zu generate.py im Website-Projekt, aber fuer DINGE statt
 * Figuren: Es schickt keinen Charakterblock mit, denn auf diesen Bildern soll
 * kein Wolf sein.
 *
 * Erzeugt wird NICHT die fertige Kachel, sondern eine Vorlage. Daraus wird
 * nachgezeichnet und geschnitten - derselbe Weg wie bei der Figur
 * (ADR 0007, ADR 0008). Ein Bildmodell liefert keine kachelbaren Kanten und
 * keine pixelgenauen Masse; es liefert Material.
 *
 *   node werkzeug/kulisse-erzeugen.mjs --trocken        Prompts zeigen
 *   node werkzeug/kulisse-erzeugen.mjs                  alle Szenen, je 1 Bild
 *   node werkzeug/kulisse-erzeugen.mjs --nur boden --n 2
 *
 * Der Schluessel kommt aus GEMINI_API_KEY oder aus der Datei, auf die
 * GEMINI_KEY_FILE zeigt. Er wird gelesen und gesendet, nie ausgegeben.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { argv } from "node:process";

const ENDPUNKT = "https://generativelanguage.googleapis.com/v1beta/interactions";
const ORT = new URL("..", import.meta.url);
const BLOECKE = new URL("kunst/vorlage/kulisse.md", ORT);
const SZENEN = new URL("kunst/vorlage/kulisse-szenen.txt", ORT);
const ZIEL = new URL("kunst/vorlage/kulisse/", ORT);
/** Der Schluessel liegt ausserhalb des Repos - Geheimnisse gehoeren in
 *  kein Repository. GEMINI_KEY_FILE nennt die Datei, in der er steht. */
const SCHLUESSEL_DATEI = process.env.GEMINI_KEY_FILE;

function wert(name, vorgabe) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : vorgabe;
}
const trocken = argv.includes("--trocken");
const modell = wert("modell", "gemini-nano-banana-2.1");
const groesse = wert("groesse", "2K");
const seiten = wert("seiten", "16:9");
const anzahl = Number(wert("n", "1"));
const nur = argv.filter((a, i) => argv[i - 1] === "--nur");

/**
 * Die mit `## NAME` ueberschriebenen Abschnitte aus kulisse.md.
 *
 * Geteilt statt mit einem Ausdruck gesucht: Ein `$` trifft mit dem
 * Mehrzeilen-Schalter schon das erste Zeilenende, und der Block waere leer.
 * Das sah beim Lesen richtig aus und war es nicht.
 */
function bloeckeLesen(text) {
  const raus = {};
  for (const stueck of text.split(/^## /m).slice(1)) {
    const umbruch = stueck.indexOf("\n");
    const kopf = stueck.slice(0, umbruch).trim();
    const name = kopf.split(/\s/)[0];
    if (!/^[A-Z]+$/.test(name)) continue;
    raus[name] = stueck.slice(umbruch + 1).replace(/\n{3,}/g, "\n\n").trim();
  }
  return raus;
}

async function schluessel() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  if (!SCHLUESSEL_DATEI) throw new Error(
    "Kein Schluessel. Entweder GEMINI_API_KEY setzen oder GEMINI_KEY_FILE " +
    "auf eine Datei zeigen lassen, die nur den Schluessel enthaelt.");
  try { return (await readFile(SCHLUESSEL_DATEI, "utf8")).trim(); }
  catch { throw new Error(
    "GEMINI_KEY_FILE zeigt auf eine Datei, die sich nicht lesen laesst: " +
    SCHLUESSEL_DATEI); }
}

/** Mehr als das ist kein Vorlagenbild, sondern eine kaputte Antwort (2K-PNG: wenige MB). */
const BILD_HOECHSTENS = 40 * 1024 * 1024;

/**
 * WAS DA ANKOMMT, IST EIN BILD? An der Kennung am Anfang erkannt, nicht am
 * Versprechen der Antwort. Gibt die Dateiendung zurueck oder null.
 */
function bildArt(bytes) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 12 && bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

/** Ein Szenenname wird zum Dateinamen in ZIEL: nur Kleinbuchstaben, Ziffern und Strich. */
const NAME_OK = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Die Antwort schachtelt die Bilddaten unterschiedlich tief. */
function bildFinden(knoten) {
  if (!knoten || typeof knoten !== "object") return null;
  if (typeof knoten.data === "string" && knoten.data.length > 256) return knoten.data;
  for (const wert of Object.values(knoten)) {
    const t = bildFinden(wert);
    if (t) return t;
  }
  return null;
}

async function senden(key, prompt) {
  const koerper = JSON.stringify({
    model: modell,
    input: [{ type: "text", text: prompt }],
    response_format: { type: "image", aspect_ratio: seiten, image_size: groesse },
  });
  let letzter = null;
  // Die Verbindung bricht bei 2K haeufig ab; dreimal versuchen, dann aufgeben.
  // Fehlgeschlagene Versuche kosten nichts. @see wissen/...bildgenerierung-kosten.md
  for (let versuch = 1; versuch <= 3; versuch++) {
    try {
      const antwort = await fetch(ENDPUNKT, { method: "POST", body: koerper,
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" } });
      if (!antwort.ok) {
        const text = (await antwort.text()).slice(0, 600);
        letzter = `HTTP ${antwort.status}: ${text}`;
        if (![429, 500, 502, 503, 504].includes(antwort.status)) throw new Error(letzter);
      } else if (!(antwort.headers.get("content-type") ?? "").includes("application/json")) {
        throw new Error(`HTTP ${antwort.status}: Antwort ist kein JSON (${antwort.headers.get("content-type")})`);
      } else {
        const daten = bildFinden(await antwort.json());
        const bytes = daten ? Buffer.from(daten, "base64") : null;
        if (bytes && bytes.length > BILD_HOECHSTENS)
          throw new Error(`HTTP ${antwort.status}: Bild zu gross (${bytes.length} Bytes)`);
        const art = bytes && bildArt(bytes);
        if (art) return { bytes, art };
        letzter = bytes ? "Bilddaten ohne PNG-, JPEG- oder WebP-Kennung" : "Keine Bilddaten in der Antwort";
      }
    } catch (fehler) {
      if (String(fehler.message).startsWith("HTTP ")) throw fehler;
      letzter = fehler.message;
    }
    const warten = 4000 * versuch;
    console.log(`      Versuch ${versuch} fehlgeschlagen (${letzter}), warte ${warten / 1000}s`);
    await new Promise(f => setTimeout(f, warten));
  }
  throw new Error(letzter ?? "unbekannter Fehler");
}

const b = bloeckeLesen(await readFile(BLOECKE, "utf8"));
for (const noetig of ["BASIS", "STYLE", "NEGATIVE"])
  if (!b[noetig]) throw new Error(`Block ## ${noetig} fehlt in kulisse.md`);

const szenen = (await readFile(SZENEN, "utf8")).split(/\r?\n/)
  .map(z => z.trim()).filter(z => z && !z.startsWith("#"))
  .map(z => { const i = z.indexOf("|");
    if (i < 0) throw new Error(`Zeile ohne Trenner: ${z}`);
    const name = z.slice(0, i).trim();
    if (!NAME_OK.test(name)) throw new Error(`Szenenname "${name}": nur a-z, 0-9 und -`);
    return { name, szene: z.slice(i + 1).trim() }; })
  .filter(s => nur.length === 0 || nur.includes(s.name));

if (!szenen.length) throw new Error("Keine Szene gewaehlt");
await mkdir(ZIEL, { recursive: true });
const key = trocken ? null : await schluessel();

console.log(`\n  ${szenen.length} Szene(n), je ${anzahl} Bild, ${modell} ${groesse} ${seiten}`);
console.log(`  rund ${(szenen.length * anzahl * 0.05).toFixed(2)} USD\n`);

for (const s of szenen) {
  const prompt = [b.BASIS, `SUBJECT: ${s.szene}`, b.STYLE, b.NEGATIVE].join("\n\n");
  if (trocken) { console.log(`--- ${s.name}\n${prompt}\n`); continue; }
  for (let i = 1; i <= anzahl; i++) {
    process.stdout.write(`  ${s.name}${anzahl > 1 ? ` (${i})` : ""} ... `);
    try {
      const { bytes, art } = await senden(key, prompt);
      // Die Endung nach dem, was wirklich ankam; der Name ist geprueft, die Datei bleibt in ZIEL.
      const datei = new URL(`${s.name}${anzahl > 1 ? `-${i}` : ""}.${art}`, ZIEL);
      if (!datei.href.startsWith(ZIEL.href)) throw new Error(`Ziel ausserhalb von ${ZIEL.pathname}`);
      await writeFile(datei, bytes);
      console.log(`${datei.pathname.split("/").pop()}`);
    } catch (fehler) { console.log(`FEHLGESCHLAGEN: ${fehler.message}`); }
  }
}
console.log(`\n  kunst/vorlage/kulisse/\n`);
