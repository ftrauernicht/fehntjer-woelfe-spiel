/**
 * EIN LEVEL AUS EINEM BAUPLAN SPIELEN (ADR 0094, Stufe 1) - nur in der Entwicklung.
 *
 * `?bauplan=<name>` an der Adresse des Entwicklungsservers holt den Bauplan von
 * `/__debug/bauplan/<name>` (werkzeug/debug-schnittstelle.mjs: eine Datei aus
 * ausgabe/bauplaene/ oder, wenn es keine gibt, das eingebaute Level dieses Namens,
 * frisch umgewandelt), liest ihn streng (logik/bauplan.ts) und traegt ihn in die
 * Levelliste ein. Die Szene spielt dann den Bauplan statt des Moduls; wer
 * nachsehen will, fragt `levelHerkunft` der Szene.
 *
 * Synchron geholt, weil haupt.ts die erste Szene gleich beim Laden waehlt und das
 * Level dafuer schon kennen muss. Im gebauten Spiel gibt es diesen Weg nicht:
 * haupt.ts ruft ihn nur unter `import.meta.env.DEV`, und einen Menueeintrag gibt es
 * erst mit dem Levelmaker (Stufe 2).
 */
import { bauplanEintrag, bauplanLesen, type BauplanFehler, type Herkunft } from "../logik/bauplan.js";
import { ALLE_LEVEL, laufzeitLevelSetzen } from "../logik/level-liste.js";

/** Liest einen Bauplan und traegt ihn ein. Gibt den Levelnamen zurueck, unter dem er jetzt steht. */
export function bauplanEintragen(eingabe: unknown, herkunft: Herkunft):
  { ok: true; name: string; pruefsumme: string } | { ok: false; fehler: readonly BauplanFehler[] } {
  const r = bauplanLesen(eingabe, { herkunft });
  if (!r.ok) return r;
  const original = r.bauplan.kopf.eingebaut ? ALLE_LEVEL.find((l) => l.name === r.bauplan.kopf.eingebaut) : undefined;
  if (r.bauplan.kopf.eingebaut && !original) return { ok: false, fehler: [{ text: "Dieses Level gibt es nicht.", wo: `kopf.eingebaut "${r.bauplan.kopf.eingebaut}"` }] };
  const e = bauplanEintrag(r.bauplan, original);
  laufzeitLevelSetzen(e);
  return { ok: true, name: e.name, pruefsumme: r.pruefsumme };
}

/** Der Name eines eingebauten Levels im Kopf heisst: aus diesem Repo, also Herkunft "eingebaut". */
function herkunftVon(text: string): Herkunft {
  try {
    const k = (JSON.parse(text) as { kopf?: { eingebaut?: unknown } } | null)?.kopf;
    return k && typeof k === "object" && "eingebaut" in k ? "eingebaut" : "netz";
  } catch { return "netz"; }
}

/** `?bauplan=<name>`: holen, lesen, eintragen. Gibt den Levelnamen zurueck oder null (dann normal starten). */
export function bauplanAusAdresse(adresse: URLSearchParams): string | null {
  const name = adresse.get("bauplan");
  if (!name) return null;
  if (!/^[a-z0-9-]{1,40}$/.test(name)) { console.error(`?bauplan=${name}: nur a-z, 0-9 und -`); return null; }
  const x = new XMLHttpRequest();
  x.open("GET", `/__debug/bauplan/${name}`, false);
  try { x.send(); } catch (f) { console.error(`Bauplan ${name} nicht geholt:`, f); return null; }
  if (x.status !== 200) { console.error(`Bauplan ${name}: ${x.status} ${x.responseText}`); return null; }
  const r = bauplanEintragen(x.responseText, herkunftVon(x.responseText));
  if (!r.ok) { console.error(`Bauplan ${name} taugt nicht:`, r.fehler); return null; }
  console.info(`Bauplan ${name}: Level "${r.name}", Pruefsumme ${r.pruefsumme}`);
  return r.name;
}
