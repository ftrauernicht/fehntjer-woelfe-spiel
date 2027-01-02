/**
 * LOESCHAUFTRAEGE FUER DEN DIENST (ADR 0109) - reine Rechnung, ohne Phaser und ohne Browser.
 *
 * Wird ein Profil geloescht oder "Online" mit "online loeschen" ausgeschaltet, soll die Kopie auf dem
 * Server sicher verschwinden - auch wenn gerade kein Netz ist. Darum geht der Auftrag nicht einmal
 * hinaus und wird vergessen, sondern liegt als Zeile (Profil-ID und Geheimnis) in einer eigenen
 * Warteschlange auf dem Geraet, unabhaengig vom Profil, das es dann schon nicht mehr gibt
 * (spiel/abgleich-ablage.ts). Wiederholt wird, bis der Dienst eine endgueltige Antwort gibt:
 *
 *   200  geloescht                     fertig
 *   404  unbekannt (nie angekommen)    fertig: dort liegt nichts
 *   410  schon geloescht               fertig: ein anderer Tab oder ein anderes Geraet war schneller
 *   403  das Geheimnis gilt nicht mehr fertig: Die Karte wurde anderswo erneuert - dieses Geraet
 *                                      darf das Profil nicht mehr loeschen, auch nicht beim zehnten Mal
 *   400  Anfrage unlesbar              fertig: wird beim Wiederholen nicht besser
 *
 * Alles andere bleibt stehen: kein Netz (0), der Dienst ueberlastet oder kaputt (5xx), gebremst (429).
 *
 * ZWEI TABS: Beide koennen denselben Auftrag schicken - der zweite bekommt 410 und ist damit auch
 * fertig. Weggenommen wird immer nur die erledigte Zeile aus dem FRISCH gelesenen Stand, nie die Liste
 * von vorhin zurueckgeschrieben: So geht ein Auftrag, den der andere Tab inzwischen dazugelegt hat,
 * nicht verloren.
 */
import { istGeheimnis, istId } from "./kopplung.ts";

export interface Loeschauftrag {
  readonly id: string;
  readonly geheimnis: string;
  /** Seit wann er ansteht (ms). Nur zur Anzeige und fuer Werkzeuge. */
  readonly seit: number;
}

/** Diese Antworten beenden einen Auftrag. */
export const LOESCHEN_ENDGUELTIG: readonly number[] = [200, 400, 403, 404, 410];
export const loeschenEndgueltig = (status: number): boolean => LOESCHEN_ENDGUELTIG.includes(status);

/** So viele Auftraege hoechstens - mehr Profile hat kein Geraet (logik/profile.ts), Reserve fuer Altes. */
export const LOESCHEN_HOECHSTENS = 32;

/** Aus dem Speicher; Kaputtes faellt weg (es liesse sich ohnehin nicht senden). */
export function auftraegeLesen(text: string | null): Loeschauftrag[] {
  if (!text) return [];
  let roh: unknown;
  try { roh = JSON.parse(text); } catch { return []; }
  if (!Array.isArray(roh)) return [];
  return roh.flatMap((a: unknown) => {
    if (!a || typeof a !== "object") return [];
    const { id, geheimnis, seit } = a as Record<string, unknown>;
    return istId(id) && istGeheimnis(geheimnis) ? [{ id, geheimnis, seit: typeof seit === "number" && Number.isFinite(seit) ? seit : 0 }] : [];
  }).slice(-LOESCHEN_HOECHSTENS);
}

/** Fuer den Speicher; eine leere Liste heisst: Schluessel weg. */
export const auftraegeText = (liste: readonly Loeschauftrag[]): string | null => (liste.length ? JSON.stringify(liste) : null);

/** Einen Auftrag dazulegen. Derselbe (ID und Geheimnis) steht nur einmal da. */
export function auftragDazu(liste: readonly Loeschauftrag[], a: Loeschauftrag): Loeschauftrag[] {
  return [...liste.filter((x) => !(x.id === a.id && x.geheimnis === a.geheimnis)), a].slice(-LOESCHEN_HOECHSTENS);
}

/** Einen erledigten Auftrag wegnehmen - nur genau diesen (ID und Geheimnis). */
export const auftragWeg = (liste: readonly Loeschauftrag[], a: Pick<Loeschauftrag, "id" | "geheimnis">): Loeschauftrag[] =>
  liste.filter((x) => !(x.id === a.id && x.geheimnis === a.geheimnis));

/** Wie die Warteschlange an Speicher und Netz kommt (im Spiel localStorage und fetch, in der Pruefung Attrappen). */
export interface LoeschWeg {
  lesen(): string | null;
  schreiben(text: string | null): void;
  /** DELETE /profil; gibt den HTTP-Status zurueck, 0 ohne Netz. */
  senden(a: Loeschauftrag): Promise<number>;
}

/**
 * Jeden anstehenden Auftrag einmal schicken. Erledigt ist, was eine endgueltige Antwort bekam;
 * der Rest wartet auf den naechsten Versuch. Gibt zurueck, was jetzt erledigt wurde und was noch offen ist.
 */
export async function auftraegeAbarbeiten(weg: LoeschWeg): Promise<{ erledigt: Loeschauftrag[]; offen: number }> {
  const erledigt: Loeschauftrag[] = [];
  for (const a of auftraegeLesen(weg.lesen())) {
    let status = 0;
    try { status = await weg.senden(a); } catch { status = 0; }
    if (!loeschenEndgueltig(status)) continue;
    erledigt.push(a);
    weg.schreiben(auftraegeText(auftragWeg(auftraegeLesen(weg.lesen()), a)));
  }
  return { erledigt, offen: auftraegeLesen(weg.lesen()).length };
}
