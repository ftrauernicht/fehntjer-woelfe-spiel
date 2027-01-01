/**
 * DIE SIGNATUR DER BETREIBERNAMEN IM BETRIEB (ADR 0096 Punkt 8, Stufe 3; ADR 0103).
 *
 * Seit Stufe 3 prueft das Spiel die Signatur eines Namens vom Betreiber, sobald der Bau einen
 * oeffentlichen Schluessel hat (BETREIBER_SCHLUESSEL), und zeigt den Namen sonst nicht. Damit dabei
 * kein Name verschwindet, signiert der Leitstand ZUERST alle geltenden Namen (nach), und erst danach
 * bekommt das Spiel den Schluessel:
 *
 *   namenNachsignieren  beim Start und stuendlich, wenn LEITSTAND_SIGNATUR_DATEI gesetzt ist: jede
 *                       geltende Namenszeile ohne Signatur oder mit einem anderen Schluessel bekommt
 *                       eine mit dem jetzigen. Text und Zeit bleiben, die Zeile bleibt dieselbe (eine
 *                       Ruecknahme wirkt wie bisher). Das Profil zaehlt weiter (profil_stand.nr), damit
 *                       jedes Geraet den neuen Teil "betreiber" beim naechsten Abgleich uebernimmt.
 *                       Ein Eintrag "namen-signiert" im Protokoll.
 *   namenStand          fuer die Uebersicht: wie viele Namen gelten, wie viele mit dem jetzigen
 *                       Schluessel signiert sind und wie viele davon schon auf dem Geraet angekommen
 *                       sind. Erst wenn alle angekommen sind, ist der Schluessel im Spiel ohne Luecke.
 */
import { protokollieren } from "./gemeinsam.mjs";

export async function namenNachsignieren({ db, S, uhr, signierer }) {
  if (!signierer) return { signiert: 0 };
  return db.transaktion(async (q) => {
    const zeilen = (await q(`SELECT nr, profil, inhalt, signatur FROM ${S}.aenderung WHERE art = 'name' AND aktiv ORDER BY nr`)).rows;
    const alt = zeilen.filter((z) => !z.signatur || Number(z.inhalt?.schluessel) !== signierer.nummer);
    if (!alt.length) return { signiert: 0 };
    const profile = new Set();
    for (const z of alt) {
      const text = z.inhalt?.text, seit = z.inhalt?.seit;
      if (typeof text !== "string" || typeof seit !== "number") continue;
      // Ueber die Funktion des Besitzers: Sie aendert nur Nummer und Signatur, nie Text oder Zeit.
      const r = await q(`SELECT ${S}.name_signieren($1, $2, $3) AS n`, [z.nr, signierer.nummer, signierer.signieren({ text, seit })]);
      if (Number(r.rows[0].n) === 1) profile.add(z.profil);
    }
    if (!profile.size) return { signiert: 0 };
    await q(`UPDATE ${S}.profil_stand SET nr = nr + 1, geaendert = $2 WHERE profil = ANY ($1::text[])`, [[...profile], uhr()]);
    await protokollieren(q, S, uhr, { aktion: "namen-signiert", nachher: { schluessel: signierer.nummer, namen: profile.size } });
    return { signiert: profile.size };
  });
}

export async function namenStand({ db, S, signierer }) {
  const z = (await db.abfrage(`SELECT count(*)::int AS gesamt,
      count(*) FILTER (WHERE a.signatur IS NOT NULL AND (a.inhalt->>'schluessel')::int = $1)::int AS signiert,
      count(*) FILTER (WHERE a.signatur IS NOT NULL AND (a.inhalt->>'schluessel')::int = $1
        AND s.zugestellt_nr IS NOT NULL AND s.zugestellt_nr >= s.nr)::int AS angekommen
    FROM ${S}.aenderung a LEFT JOIN ${S}.profil_stand s ON s.profil = a.profil WHERE a.art = 'name' AND a.aktiv`, [signierer?.nummer ?? -1])).rows[0];
  return { schluessel: signierer?.nummer ?? null, gesamt: z.gesamt, signiert: z.signiert, angekommen: z.angekommen };
}
