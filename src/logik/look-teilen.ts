/**
 * DER LOOK EINES ANDEREN WOLFS - aus Kennungen von Artikeln (ADR 0086). Ohne Phaser.
 *
 * Spieler 2 laeuft in seinem eigenen Look: am selben Geraet aus dem Stand
 * seines Profils, online aus dem, was das andere Geraet im "hallo" schickt.
 * Ueber die Leitung gehen dafuer nur die Kennungen der angelegten Artikel
 * ("trikot-blau", "kappe" ...), keine Farben und keine Bilder: Beide Geraete
 * haben denselben Bau und damit denselben Katalog, und jedes rechnet den Look
 * mit `look` aus logik/fanshop.ts selbst.
 *
 * Wer liest, traut dem Absender nicht: Eine Kennung, die der Katalog nicht
 * kennt, faellt weg, ebenso die zweite fuer denselben Platz. Gekauft haben
 * muss der andere sie nicht - das prueft sein eigenes Geraet, und mehr als
 * das Aussehen seines Wolfs auf diesem Bildschirm haengt nicht daran.
 */
import { getragen, leer, look, PLAETZE, type Artikel, type FanshopStand, type Look, type Platz, type Wahl } from "./fanshop.ts";
import { istLookKennung, LOOK_HOECHSTENS } from "./fern-protokoll.ts";

/** Was ein Wolf traegt, als Kennungen - ohne die Grundausstattung (die hat jeder). */
export function lookKennungen(s: FanshopStand, k: readonly Artikel[]): string[] {
  const ids: string[] = [];
  for (const p of PLAETZE) {
    const a = getragen(s, k, p);
    if (a && !a.grund) ids.push(a.id);
  }
  return ids.slice(0, LOOK_HOECHSTENS);
}

/**
 * Was von fremden Kennungen uebrig bleibt: nur bekannte, ohne Grundausstattung, je Platz
 * die erste, hoechstens LOOK_HOECHSTENS. Alles, was keine Liste ist, heisst "kein Look".
 * So liest das Spiel das "hallo" des anderen Geraets, und so nimmt der Dienst den Look
 * eines Laufs fuer die Bestenliste an (ADR 0100) - und das Spiel liest ihn dort wieder so.
 */
export function lookFiltern(ids: unknown, k: readonly Artikel[]): string[] {
  if (!Array.isArray(ids)) return [];
  const raus: string[] = [], plaetze = new Set<Platz>();
  for (const id of ids.slice(0, LOOK_HOECHSTENS)) {
    const a = istLookKennung(id) ? k.find((x) => x.id === id) : undefined;
    if (!a || a.grund || plaetze.has(a.platz)) continue;
    plaetze.add(a.platz);
    raus.push(a.id);
  }
  return raus;
}

/** Der Look zu diesen Kennungen; Unbekanntes faellt weg, je Platz zaehlt die erste. */
export function lookAusKennungen(ids: unknown, k: readonly Artikel[]): Look {
  const besitz: Record<string, number> = {};
  const angelegt: Partial<Record<Platz, Wahl>> = {};
  for (const id of lookFiltern(ids, k)) {
    const a = k.find((x) => x.id === id)!;
    besitz[a.id] = 0;
    angelegt[a.platz] = { id: a.id, zeit: 0 };
  }
  return look({ ...leer(), besitz, angelegt }, k);
}
