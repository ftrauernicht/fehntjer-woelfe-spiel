/**
 * IMPRESSUM UND DATENSCHUTZ ALS EIGENE SEITEN (ADR 0070) - ein Vite-Plugin.
 *
 * Eltern pruefen am Handy. Im Canvas des Spiels laesst sich Text dort weder
 * vergroessern noch markieren, darum sind Impressum und Datenschutzerklaerung
 * gewoehnliche HTML-Seiten neben dem Spiel: src/impressum.html und
 * src/datenschutz.html, ausgeliefert als /impressum.html und /datenschutz.html.
 *
 * Name, Anschrift und E-Mail des Betreibers stehen an EINER Stelle:
 *   1. die Bauvariable SPIEL_BETREIBER (JSON wie unten), wenn gesetzt;
 *   2. sonst deploy/betreiber.json.
 * Im Repository stehen dort Platzhalter ("[BITTE EINSETZEN: ...]").
 *
 * WAS PASSIERT, SOLANGE EIN PLATZHALTER DRIN IST:
 *   - Im Bau (`vite build`) werden die Seiten NICHT ausgeliefert, und das
 *     Spiel zeigt keinen Knopf dafuer (__RECHTLICHES__). Der Bau bricht nicht
 *     ab: Sonst stuende jeder andere Stand auf main still, bis die Angaben da
 *     sind (ADR 0062). Er sagt aber laut, was fehlt.
 *   - Die Datenschutzerklaerung ist ein ENTWURF, solange oben in
 *     src/datenschutz.html der Kommentar "<!-- ENTWURF" steht. Dann wird sie
 *     auch mit vollstaendigen Angaben nicht ausgeliefert. Erst nach der
 *     Pruefung loescht jemand diese Zeile - bewusst, von Hand. Dasselbe gilt,
 *     solange irgendwo darin noch "[offen" steht.
 *   - Im Entwicklungsserver erscheinen beide Seiten immer, mit gelb markierten
 *     Platzhaltern und einem Entwurfsbanner: Dort werden sie gelesen und
 *     geprueft, gespielt wird dort von keinem Kind.
 *   - Rutscht trotzdem ein Platzhalter in eine ausgelieferte Datei, bricht der
 *     Bau ab (writeBundle). Das ist die letzte Sicherung, nicht der Weg.
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const PLATZHALTER = "BITTE EINSETZEN";
export const BETREIBER_DATEI = "deploy/betreiber.json";
const SEITEN = ["impressum", "datenschutz"];
const ENTWURF = /<!--\s*ENTWURF\b/;
const LUECKE = /\{\{\s*(name|anschrift|email)\s*\}\}/g;
/** Ein Block, der nur stehen bleibt, wenn auch die Datenschutzerklaerung ausgeliefert wird. */
const NUR_MIT_DATENSCHUTZ = /<!--\s*nur-mit-datenschutz\s*-->([\s\S]*?)<!--\s*\/nur-mit-datenschutz\s*-->/g;
/** Und sein Gegenstueck: was nur dasteht, solange es keine Datenschutzerklaerung gibt (Verweis ins Spiel). */
const NUR_OHNE_DATENSCHUTZ = /<!--\s*nur-ohne-datenschutz\s*-->([\s\S]*?)<!--\s*\/nur-ohne-datenschutz\s*-->/g;

/** Woher die Angaben kommen: SPIEL_BETREIBER schlaegt die Datei. */
export function betreiberLesen(wurzel, umgebung = process.env) {
  const roh = umgebung.SPIEL_BETREIBER?.trim();
  if (roh) {
    try { return { angaben: JSON.parse(roh), quelle: "SPIEL_BETREIBER" }; }
    catch { return { angaben: null, quelle: "SPIEL_BETREIBER (kein gueltiges JSON)" }; }
  }
  const datei = resolve(wurzel, BETREIBER_DATEI);
  if (!existsSync(datei)) return { angaben: null, quelle: `${BETREIBER_DATEI} (fehlt)` };
  try { return { angaben: JSON.parse(readFileSync(datei, "utf8")), quelle: BETREIBER_DATEI }; }
  catch { return { angaben: null, quelle: `${BETREIBER_DATEI} (kein gueltiges JSON)` }; }
}

const text = (w) => typeof w === "string" && w.trim() !== "" && !w.includes(PLATZHALTER);

/** Was fehlt noch? Leer heisst: vollstaendig, ohne Platzhalter. */
export function betreiberMaengel(a) {
  if (!a || typeof a !== "object") return ["keine Angaben"];
  const m = [];
  if (!text(a.name)) m.push("name");
  if (!Array.isArray(a.anschrift) || a.anschrift.length < 2 || !a.anschrift.every(text)) m.push("anschrift");
  if (!text(a.email) || !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(a.email)) m.push("email");
  return m;
}

export const entwurf = (html) => ENTWURF.test(html);

const maskieren = (s) => String(s).replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);
/** Im Entwicklungsserver: Platzhalter gelb, damit niemand sie uebersieht. */
const zeigen = (s, markieren) => (markieren && String(s).includes(PLATZHALTER) ? `<mark>${maskieren(s)}</mark>` : maskieren(s));

/**
 * Setzt die Angaben ein. `datenschutz`: wird die Datenschutzerklaerung mit
 * ausgeliefert? Sonst fallen die Verweise darauf weg - kein Link ins Leere -,
 * und an ihrer Stelle steht, wo im Spiel nachzulesen ist, was es sendet.
 */
export function seiteFuellen(html, a, { datenschutz = true, markieren = false } = {}) {
  const werte = {
    name: zeigen(a?.name ?? `[${PLATZHALTER}: Vor- und Nachname]`, markieren),
    anschrift: (Array.isArray(a?.anschrift) ? a.anschrift : [`[${PLATZHALTER}: Anschrift]`]).map((z) => zeigen(z, markieren)).join("<br>"),
    email: zeigen(a?.email ?? `[${PLATZHALTER}: E-Mail-Adresse]`, markieren),
  };
  // mailto nur mit einer echten Adresse; mit Platzhalter steht nur der Text da.
  const mail = text(a?.email) ? `<a href="mailto:${maskieren(a.email)}">${werte.email}</a>` : werte.email;
  return html
    .replace(NUR_MIT_DATENSCHUTZ, (_g, innen) => (datenschutz ? innen : ""))
    .replace(NUR_OHNE_DATENSCHUTZ, (_g, innen) => (datenschutz ? "" : innen))
    .replace(/\{\{\s*email-link\s*\}\}/g, mail)
    .replace(LUECKE, (_g, n) => werte[n]);
}

/** Wie es um beide Seiten steht. `wurzel`: der Repo-Ordner. */
export function rechtlichesStand(wurzel, umgebung = process.env) {
  const { angaben, quelle } = betreiberLesen(wurzel, umgebung);
  const maengel = betreiberMaengel(angaben);
  const ds = readFileSync(resolve(wurzel, "src/datenschutz.html"), "utf8");
  const impressum = maengel.length === 0;
  // Ein Entwurf - oder eine Stelle, die noch "[offen" ist - geht nie hinaus.
  const unfertig = entwurf(ds) || ds.includes("[offen");
  return { angaben, quelle, maengel, impressum, datenschutz: impressum && !unfertig, entwurf: unfertig };
}

export function rechtliches() {
  const wurzel = process.cwd();
  let stand = null, bau = false, aus = false;
  return {
    name: "fehntjer-rechtliches",
    config(c, { command, mode }) {
      aus = mode === "pruefen";
      bau = command === "build";
      stand = rechtlichesStand(wurzel);
      // Im Entwicklungsserver immer zeigen (zum Lesen und Pruefen), im Bau nur, was fertig ist.
      const zeigen = aus ? { impressum: false, datenschutz: false }
        : bau ? { impressum: stand.impressum, datenschutz: stand.datenschutz }
        : { impressum: true, datenschutz: true };
      const extra = { define: { __RECHTLICHES__: JSON.stringify(zeigen) } };
      if (!bau || aus) return extra;
      const root = resolve(wurzel, c.root ?? ".");
      const input = { index: resolve(root, "index.html") };
      for (const s of SEITEN) if (zeigen[s]) input[s] = resolve(root, `${s}.html`);
      return { ...extra, build: { rollupOptions: { input } } };
    },
    buildStart() {
      if (!bau || aus) return;
      if (!stand.impressum)
        this.warn(`Impressum und Datenschutz werden NICHT ausgeliefert: In ${stand.quelle} fehlt noch ${stand.maengel.join(", ")} (ADR 0070).`);
      else if (!stand.datenschutz)
        this.warn("Datenschutzerklaerung wird NICHT ausgeliefert: src/datenschutz.html ist noch als ENTWURF markiert (ADR 0070).");
    },
    transformIndexHtml(html, ctx) {
      const seite = SEITEN.find((s) => ctx.filename.replace(/\\/g, "/").endsWith(`/${s}.html`));
      if (!seite) return html;
      let fertig = seiteFuellen(html, stand.angaben, { datenschutz: bau ? stand.datenschutz : true, markieren: !bau });
      // Im Entwicklungsserver sagt ein Banner, was der Seite zum Ausliefern noch fehlt.
      if (!bau) {
        const fehlt = [
          stand.maengel.length ? `Angaben des Betreibers fehlen (${stand.maengel.join(", ")}) in ${stand.quelle}` : "",
          seite === "datenschutz" && stand.entwurf ? "Entwurf mit offenen Stellen, noch nicht rechtlich geprüft" : "",
        ].filter(Boolean);
        if (fehlt.length)
          fertig = fertig.replace(/<body([^>]*)>/, `<body$1><p class="nicht-ausgeliefert">Nur im Entwicklungsserver sichtbar. `
            + `Ausgeliefert wird diese Seite erst, wenn das hier erledigt ist: ${fehlt.map(maskieren).join("; ")}.</p>`);
      }
      return fertig;
    },
    // writeBundle, nicht generateBundle: Erst hier hat Vite auch die HTML-Seiten fertig im Bundle.
    writeBundle(_o, bundle) {
      if (!bau || aus) return;
      for (const [name, teil] of Object.entries(bundle)) {
        const inhalt = teil.type === "chunk" ? teil.code
          : typeof teil.source === "string" ? teil.source
          : /\.(html|css|js|json|webmanifest)$/.test(name) ? Buffer.from(teil.source).toString("utf8") : "";
        if (inhalt.includes(PLATZHALTER) || /\{\{\s*(name|anschrift|email|email-link)\s*\}\}/.test(inhalt))
          this.error(`${name} enthaelt einen Platzhalter fuer die Angaben des Betreibers - so darf nichts ausgeliefert werden (ADR 0070).`);
        if (name.endsWith(".html") && (entwurf(inhalt) || inhalt.includes("[offen")))
          this.error(`${name} ist ein Entwurf oder hat offene Stellen - so darf nichts ausgeliefert werden (ADR 0070).`);
      }
    },
  };
}
