/**
 * DER TEIL "betreiber" IM ABGLEICH (ADR 0096, Stufe 2).
 *
 * Was der Betreiber im Leitstand an einem Profil aendert, steht dort in der Tabelle
 * aenderung (Schema des Leitstands). Der Abgleich liest diese Zeilen - nur die Spalten,
 * die er dafuer braucht, das Protokoll und die Gruende nie - und baut daraus bei jedem
 * Abgleich und jedem Koppeln den Teil frisch (src/logik/betreiber.ts). Was ein Geraet als
 * "betreiber" schickt, wird nie gespeichert: Es ist nur seine Kopie, und gefaelscht
 * bliebe es auf diesem einen Geraet.
 *
 * Fehlt das Schema des Leitstands oder hat der Abgleich keine Rechte darauf, geht alles
 * wie bisher: ohne Teil. Das Geraet behaelt dann seine Kopie (Zusammenfuehren nach `nr`).
 *
 * Auch die Namen der Bestenliste kommen von hier (betreiberNamen): Ein Name des Betreibers
 * gilt dort statt des Namens aus der Wortliste, ohne Hinweis auf die Aenderung.
 */
import { betreiberAlsTeil, betreiberBauen, betreiberLesen, TEIL_BETREIBER } from "../src/logik/betreiber.ts";

const NAME = /^[a-z_][a-z0-9_]{0,62}$/;

/**
 * Kann der Abgleich die Eingriffe lesen? Ohne Fehler gefragt: Ein Fehler wuerde die
 * laufende Transaktion abbrechen, und der Abgleich soll daran nie scheitern.
 */
async function lesbar(q, schema) {
  if (!NAME.test(schema)) return false;
  const z = (await q(`SELECT to_regclass($1) AS ae, to_regclass($2) AS ps`, [`${schema}.aenderung`, `${schema}.profil_stand`])).rows[0];
  if (!z.ae || !z.ps) return false;
  const r = (await q(`SELECT has_schema_privilege($1, 'USAGE') AND has_column_privilege($2::regclass, 'inhalt', 'SELECT')
      AND has_column_privilege($3::regclass, 'nr', 'SELECT') AS ja`, [schema, `${schema}.aenderung`, `${schema}.profil_stand`])).rows[0];
  return r.ja === true;
}

/** Innerhalb eines Sicherungspunkts: Scheitert es doch, bleibt die Transaktion heil. */
async function geschuetzt(q, tun) {
  await q("SAVEPOINT betreiber");
  try { const r = await tun(); await q("RELEASE SAVEPOINT betreiber"); return r; }
  catch (f) {
    await q("ROLLBACK TO SAVEPOINT betreiber");
    console.error("Teil betreiber:", f instanceof Error ? f.message : String(f));
    return null;
  }
}

/** Ohne den Teil "betreiber" (zum Speichern und vor dem Zusammenfuehren). */
export function ohneBetreiber(stand) {
  if (!stand?.teile || !(TEIL_BETREIBER in stand.teile)) return stand;
  const { [TEIL_BETREIBER]: _, ...teile } = stand.teile;
  return { ...stand, teile };
}

/** Welche nr hat das Geraet schon? -1: keine. */
export const geraetNr = (stand) => betreiberLesen(stand?.teile?.[TEIL_BETREIBER])?.nr ?? -1;

/**
 * Den Teil fuer ein Profil bauen und vermerken, welchen Stand das Geraet schon hat
 * (`hat`: die nr seiner Kopie). null: kein Eingriff, oder der Leitstand ist nicht da.
 */
export async function betreiberFuer(q, schema, id, { hat = -1, uhr = Date.now } = {}) {
  if (!(await lesbar(q, schema))) return null;
  return geschuetzt(q, async () => {
    const st = (await q(`SELECT nr, geaendert, zugestellt_nr FROM ${schema}.profil_stand WHERE profil = $1`, [id])).rows[0];
    if (!st) return null;
    const nr = Number(st.nr);
    if (hat >= 0 && hat <= nr && (st.zugestellt_nr === null || Number(st.zugestellt_nr) < hat)) {
      await q(`UPDATE ${schema}.profil_stand SET zugestellt_nr = $1, zugestellt_zeit = $2 WHERE profil = $3`, [hat, uhr(), id]);
    }
    const zeilen = (await q(`SELECT nr, art, inhalt, signatur FROM ${schema}.aenderung WHERE profil = $1 AND aktiv ORDER BY nr`, [id])).rows;
    return betreiberAlsTeil(betreiberBauen(zeilen.map((z) => ({ nr: Number(z.nr), art: z.art, inhalt: z.inhalt, signatur: z.signatur })),
      nr, Number(st.geaendert)));
  });
}

/** Den Stand fuer die Antwort: ohne die Kopie des Geraets, mit dem frischen Teil (wenn es einen gibt). */
export function mitBetreiber(stand, teil) {
  const ohne = ohneBetreiber(stand);
  return teil ? { ...ohne, teile: { ...ohne.teile, [TEIL_BETREIBER]: teil } } : ohne;
}

/** Die Namen des Betreibers fuer diese Profile: Map id -> Name. Leer, wenn der Leitstand nicht da ist. */
export async function betreiberNamen(q, schema, ids) {
  if (!ids.length || !(await lesbar(q, schema))) return new Map();
  const r = await geschuetzt(q, async () => (await q(`SELECT profil, inhalt FROM ${schema}.aenderung
      WHERE art = 'name' AND aktiv AND profil = ANY ($1::text[]) ORDER BY nr`, [[...new Set(ids)]])).rows);
  const namen = new Map();
  for (const z of r ?? []) {
    const b = betreiberBauen([{ nr: 1, art: "name", inhalt: z.inhalt }], 1, 0);
    if (b.name) namen.set(z.profil, b.name.text);
  }
  return namen;
}
