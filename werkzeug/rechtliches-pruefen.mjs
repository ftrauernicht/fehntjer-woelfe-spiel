#!/usr/bin/env node
/**
 * IMPRESSUM UND DATENSCHUTZ (ADR 0070) - die Regel und, mit --bau, der gebaute Ordner.
 *
 *   node werkzeug/rechtliches-pruefen.mjs                  # nur die Regel, ohne Browser
 *   node werkzeug/rechtliches-pruefen.mjs --bau ausgabe/spiel   # dazu: was ist wirklich ausgeliefert?
 *
 * Die Regel: Mit einem Platzhalter in den Angaben des Betreibers wird nichts davon
 * ausgeliefert; die Datenschutzerklaerung erst ohne ENTWURF und ohne "[offen".
 * Der Bau: keine ausgelieferte Datei mit Platzhalter, Entwurf oder offener Stelle;
 * impressum.html und datenschutz.html genau dann, wenn die Regel es erlaubt;
 * keine Debug-Meldung der Entwicklung im Code; der Tab-Titel ohne "Probelauf".
 * Exit 0 gruen, 1 rot.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { betreiberMaengel, entwurf, PLATZHALTER, rechtlichesStand, seiteFuellen } from "./rechtliches-vite.mjs";

const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
let rot = 0;
const pruefe = (ok, text) => { if (!ok) rot++; console.log(`  ${ok ? "GRUEN" : "ROT  "}  ${text}`); };

console.log("1. Die Regel");
const voll = { name: "Erika Muster", anschrift: ["Musterweg 1", "26629 Musterort"], email: "post@example.org" };
pruefe(betreiberMaengel(voll).length === 0, "vollstaendige Angaben: nichts fehlt");
pruefe(betreiberMaengel(JSON.parse(readFileSync("deploy/betreiber.json", "utf8"))).length === 3,
  "deploy/betreiber.json im Repository: Name, Anschrift und E-Mail sind noch Platzhalter");
pruefe(betreiberMaengel({ ...voll, name: `[${PLATZHALTER}: Name]` }).join() === "name", "ein einziger Platzhalter genuegt, um nichts auszuliefern");
pruefe(betreiberMaengel({ ...voll, anschrift: ["Musterweg 1"] }).join() === "anschrift" && betreiberMaengel({ ...voll, email: "keine" }).join() === "email"
  && betreiberMaengel(null).length > 0, "Anschrift mit einer Zeile, E-Mail ohne @ und gar keine Angaben gelten als unvollstaendig");
const leer = rechtlichesStand(process.cwd(), {});
pruefe(!leer.impressum && !leer.datenschutz, "mit den Platzhaltern: weder Impressum noch Datenschutz");
const mitAngaben = rechtlichesStand(process.cwd(), { SPIEL_BETREIBER: JSON.stringify(voll) });
pruefe(mitAngaben.impressum && mitAngaben.quelle === "SPIEL_BETREIBER", "SPIEL_BETREIBER schlaegt die Datei: Impressum ja");
pruefe(mitAngaben.datenschutz === !mitAngaben.entwurf && (entwurf(readFileSync("src/datenschutz.html", "utf8")) ? !mitAngaben.datenschutz : true),
  `Datenschutz nur ohne ENTWURF und ohne „[offen“ (jetzt: ${mitAngaben.datenschutz ? "freigegeben" : "Entwurf, wird nicht ausgeliefert"})`);
pruefe(!rechtlichesStand(process.cwd(), { SPIEL_BETREIBER: "{kaputt" }).impressum, "kaputtes JSON in SPIEL_BETREIBER: nichts ausliefern");
const gefuellt = seiteFuellen("<p>{{name}}</p><p>{{anschrift}}</p><p>{{email-link}}</p><!--nur-mit-datenschutz-->DS<!--/nur-mit-datenschutz-->",
  { ...voll, name: "<b>Erika</b>" }, { datenschutz: false });
pruefe(gefuellt.includes("&lt;b&gt;Erika&lt;/b&gt;") && gefuellt.includes("Musterweg 1<br>26629 Musterort")
  && gefuellt.includes('<a href="mailto:post@example.org">') && !gefuellt.includes("DS"),
  "eingesetzt wird maskiert, die Anschrift zeilenweise, die E-Mail als Link; ohne Datenschutz kein Verweis darauf");
{
  // Was gespeichert ist, steht im Impressum: mit Datenschutzerklaerung als Link, ohne als Verweis ins Spiel.
  const impressum = readFileSync("src/impressum.html", "utf8");
  const ohne = seiteFuellen(impressum, voll, { datenschutz: false }), mit = seiteFuellen(impressum, voll, { datenschutz: true });
  pruefe(!ohne.includes("datenschutz.html") && ohne.includes("Zahnrad → Für Erwachsene → Online") && !/nur-(mit|ohne)-datenschutz/.test(ohne),
    "Impressum ohne Datenschutzerklaerung: kein Link darauf, dafuer wo es im Spiel steht (Zahnrad → Für Erwachsene → Online)");
  pruefe(mit.includes('<a href="./datenschutz.html">Datenschutzerklärung</a>') && !mit.includes("Zahnrad →"),
    "Impressum mit Datenschutzerklaerung: der Link darauf statt des Verweises ins Spiel");
}

const bau = arg("--bau");
if (bau) {
  console.log(`2. Der Bau in ${bau}`);
  const alle = [];
  const gehen = (o) => { for (const d of readdirSync(o)) { const p = join(o, d); if (statSync(p).isDirectory()) gehen(p); else alle.push(p); } };
  gehen(bau);
  const texte = alle.filter((p) => /\.(html|js|css|json|webmanifest)$/.test(p)).map((p) => [p, readFileSync(p, "utf8")]);
  const mit = (fn) => texte.filter(([, t]) => fn(t)).map(([p]) => p);
  pruefe(mit((t) => t.includes(PLATZHALTER) || /\{\{\s*(name|anschrift|email|email-link)\s*\}\}/.test(t)).length === 0, "keine Datei mit Platzhalter");
  pruefe(mit((t) => entwurf(t) || t.includes("[offen")).length === 0, "keine Datei mit ENTWURF oder offener Stelle");
  // Mit derselben Umgebung wie der Bau (SPIEL_BETREIBER oder die Datei).
  const jetzt = rechtlichesStand(process.cwd());
  pruefe(existsSync(join(bau, "impressum.html")) === jetzt.impressum && existsSync(join(bau, "datenschutz.html")) === jetzt.datenschutz,
    `impressum.html ${existsSync(join(bau, "impressum.html")) ? "da" : "fehlt"}, datenschutz.html ${existsSync(join(bau, "datenschutz.html")) ? "da" : "fehlt"} - so, wie die Angaben es erlauben`);
  pruefe(mit((t) => /Auflage-Regel|\[Mitschnitt\]|aufloesung: /.test(t)).length === 0, "keine Debug-Meldung der Entwicklung im ausgelieferten Code");
  const index = readFileSync(join(bau, "index.html"), "utf8");
  pruefe(/<title>Fehntjer Wölfe<\/title>/.test(index) && !index.includes("Probelauf"), "Tab-Titel „Fehntjer Wölfe“, ohne „Probelauf“");
  // Vorschau fuer geteilte Links: Messenger lesen nur absolute Adressen, und das Bild muss mit ausgeliefert sein.
  const meta = (schluessel) => index.match(new RegExp(`<meta (?:property|name)="${schluessel}" content="([^"]*)"`))?.[1];
  const fehlt = ["description", "og:title", "og:description", "og:image", "og:url", "og:type", "twitter:card"].filter((k) => !meta(k));
  pruefe(fehlt.length === 0, `Link-Vorschau: alle Angaben im Kopf${fehlt.length ? ` (fehlt: ${fehlt.join(", ")})` : ""}`);
  const bild = meta("og:image") ?? "";
  const datei = join(bau, new URL(bild || "https://x/").pathname.slice(1));
  const kopf = bild.startsWith("https://") && existsSync(datei) ? readFileSync(datei).subarray(16, 24) : null;
  pruefe(kopf !== null && kopf.readUInt32BE(0) === 1200 && kopf.readUInt32BE(4) === 630,
    `Link-Vorschau: ${bild || "og:image"} ist absolut, liegt im Bau und misst 1200x630`);
}
console.log(rot ? `ROT: ${rot}` : "GRUEN: Impressum und Datenschutz werden nur fertig ausgeliefert.");
process.exit(rot ? 1 : 0);
