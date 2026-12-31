/**
 * WO DIE PROFILE LIEGEN: im Browser (ADR 0004, ADR 0047) - und nur, wenn ein
 * Erwachsener "Weiterspielen" einschaltet, auch beim Abgleich-Dienst
 * (ADR 0052, spiel/abgleich-ablage.ts). Die Regel steht in logik/profile.ts.
 *
 *   fehntjer-woelfe:profile                  die Liste und wer gerade spielt
 *   fehntjer-woelfe:profil:<id>:erfolge      Fortschritt (spiel/erfolge-ablage.ts)
 *   fehntjer-woelfe:profil:<id>:<teil>       alles Weitere, das einem Kind gehoert
 *
 * EINEN TEIL ANHAENGEN (Punkte, Fanshop-Besitz ...): `teilLesen`,
 * `teilSchreiben`, `teilLoeschen` mit einem eigenen Teilnamen, und mit
 * `beiWechsel` den eigenen Zwischenspeicher leeren, wenn ein anderes Kind
 * uebernimmt. Mehr braucht es nicht: Loeschen raeumt den ganzen Namensraum,
 * ohne dass der Teil hier angemeldet sein muesste. Was dem GERAET gehoert
 * (Landschaft, Touch), bleibt in spiel/einstellungen.ts.
 *
 * Geschrieben wird erst, wenn es etwas zu merken gibt: Wer das Spiel nur
 * oeffnet, hinterlaesst nichts. Bis dahin ist das Profil vorlaeufig.
 */
import {
  aendern, aktivesProfil, anlegen, entfernen, finden, idAus, INDEX_SCHLUESSEL, lesen, leer, mitspielerGilt, mussWaehlen,
  neueId, praefix, schluessel, uebernehmen, umstellen, vorschlag, waehlen, wiederfinden,
  type Bildcode, type Profil, type Profile,
} from "../logik/profile.js";
import { lesen as erfolgeLesen } from "../logik/erfolge.js";
import type { ProfilStand } from "../logik/abgleich.js";
import { LOKALE_TEILE } from "../logik/kopplung.js";

/** Hier lag der Fortschritt, bevor es Profile gab (ADR 0034). Wird beim ersten Start umgestellt. */
const ALT_ERFOLGE = "fehntjer-woelfe:erfolge";

let stand: Profile | null = null;
/** Hat eine neuere Fassung des Spiels die Liste geschrieben, wird nichts ueberschrieben - auch kein Teil. */
let nurLesen = false;
/** Das Profil, das spielt, solange noch nichts gespeichert ist. */
let vorlaeufig: Profil | null = null;
const beobachter: Array<() => void> = [];
/**
 * Liess sich der alte Fortschritt nicht umstellen (Speicher nimmt nichts an),
 * gilt er fuer diese Sitzung trotzdem - und liegt beim naechsten Start noch da.
 */
let altNurGelesen: string | null = null;
/**
 * Hat sich in DIESER Sitzung jemand ein Profil ausgesucht (und seinen
 * Bildcode getippt)? Nur im Speicher der Seite: Nach dem Neuladen waehlt das
 * naechste Kind wieder selbst.
 */
let gewaehlt = false;
/**
 * Spieler 2 am selben Geraet (ADR 0083): das Profil, das er sich vor dem Spiel
 * zu zweit ausgesucht hat, oder null fuer "Ohne Profil". Wie `gewaehlt` nur im
 * Speicher der Seite - nach dem Neuladen waehlt er wieder.
 */
let zweiter: string | null = null;

const holen = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const setzen = (k: string, v: string): boolean => {
  try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; }
};
/**
 * Entwuerfe des Levelmakers (ADR 0094) liegen ausserhalb der Namensraeume, je einer unter diesem
 * Schluessel plus Kennung; wem einer gehoert, steht in seinem Feld `profil`. Mit dem Profil gehen
 * auch seine Entwuerfe (Entscheidung des Betreibers). Ein kaputter ohne lesbares Profil bleibt.
 */
export const ENTWURF_SCHLUESSEL = "fehntjer-woelfe:entwurf:";
function entwurfVon(k: string): string | null {
  try {
    const o: unknown = JSON.parse(holen(k) ?? "null");
    return o && typeof o === "object" && typeof (o as { profil?: unknown }).profil === "string" ? (o as { profil: string }).profil : null;
  } catch { return null; }
}
/**
 * Favoriten aus dem Markt (ADR 0099) liegen mit Bauplan unter diesem Schluessel plus Profil und Level
 * (spiel/levelmarkt-ablage.ts). Auch sie gehen mit dem Profil.
 */
const FAVORIT_SCHLUESSEL = "fehntjer-woelfe:marktfavorit:";
const weg = (k: string): void => { try { localStorage.removeItem(k); } catch { /* gesperrt */ } };
function alleSchluessel(): string[] {
  try { return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) ?? ""); } catch { return []; }
}

/** Zufall fuer IDs und Namen. Kein Teil der Simulation (logik/zufall.ts bleibt unberuehrt). */
function wuerfel(): number {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]! / 4294967296; } catch { return Math.random(); }
}

const listeMerken = (): boolean => !nurLesen && !!stand && setzen(INDEX_SCHLUESSEL, JSON.stringify(stand));

function laden(): Profile {
  if (stand) return stand;
  const text = holen(INDEX_SCHLUESSEL);
  const gelesen = lesen(text);
  if (!gelesen) { nurLesen = true; stand = leer(); return stand; }
  stand = gelesen;
  let geaendert = false;

  // Die Umstellung: nur, wenn es noch nie eine Liste gab, und nur Lesbares.
  const alt = text === null ? holen(ALT_ERFOLGE) : null;
  if (alt !== null && erfolgeLesen(alt) !== null) {
    const neu = umstellen(stand, neueId(stand, wuerfel), wuerfel, Date.now());
    const id = neu.aktiv!;
    // Erst die Daten, dann die Liste, dann der alte Schluessel: Bricht es
    // mittendrin ab, liegt der Fortschritt noch an einer der beiden Stellen.
    const vorher = stand;
    stand = neu;
    if (setzen(schluessel(id, "erfolge"), alt) && listeMerken()) weg(ALT_ERFOLGE);
    else { stand = vorher; weg(schluessel(id, "erfolge")); altNurGelesen = alt; }
  }

  // Daten ohne Eintrag in der Liste: wieder aufnehmen statt verwaisen lassen.
  const ids = alleSchluessel().map(idAus).filter((id): id is string => id !== null);
  const gefunden = wiederfinden(stand, ids, wuerfel);
  if (gefunden !== stand) { stand = gefunden; geaendert = true; }
  if (geaendert) listeMerken();
  return stand;
}

export function profile(): Profile { return laden(); }

/** Gibt es schon ein gespeichertes Profil? Ohne eins fragt "Los!" zuerst nach dem Namen. */
export const gespeichert = (): boolean => laden().liste.length > 0;

/**
 * Liegt auf diesem Geraet noch kein Profil, und koennte eins angelegt werden? Dann
 * beginnt das Menue mit der Ersteinrichtung (ADR 0092). Hat eine neuere Fassung die
 * Liste geschrieben, liess sich ohnehin nichts anlegen: dann keine Einrichtung.
 */
export const keinProfil = (): boolean => !nurLesen && laden().liste.length === 0;

/**
 * Darf gespielt werden, ohne dass erst jemand sein Profil waehlt? Ja, wenn
 * es nichts zu waehlen gibt (logik/profile.ts, `mussWaehlen`) oder in dieser
 * Sitzung schon gewaehlt wurde. Ein Profil mit Bildcode ist sonst nie offen.
 */
export const angemeldet = (): boolean => gewaehlt || nurLesen || !mussWaehlen(laden());

/**
 * Wer gerade spielt. Ist niemand gewaehlt, das erste Profil; gibt es keines,
 * ein vorlaeufiges mit gewuerfeltem Namen, das erst beim ersten Merken in die
 * Liste kommt. So laeuft `?level=` und jedes Messwerkzeug ohne Profilwahl.
 */
export function aktiv(): Profil {
  const s = laden();
  const p = aktivesProfil(s) ?? s.liste[0];
  if (p) return p;
  vorlaeufig ??= { id: neueId(s, wuerfel), ...vorschlag(s, wuerfel), farbe: 0, code: null };
  return vorlaeufig;
}

/** Das vorlaeufige Profil in die Liste schreiben, sobald es etwas zu merken gibt. */
function festmachen(): Profil | null {
  if (nurLesen) return null;
  const p = aktiv(), s = laden();
  if (p === vorlaeufig) {
    const neu = anlegen(s, p, wuerfel, Date.now());
    if (!neu) return null;
    stand = neu; vorlaeufig = null;
    listeMerken();
    return aktivesProfil(stand);
  }
  if (s.aktiv !== p.id) { stand = waehlen(s, p.id); listeMerken(); }
  return p;
}

// --- TEILE IM NAMENSRAUM DES AKTIVEN PROFILS ---------------------------------

export function teilLesen(teil: string): string | null {
  const p = aktiv();
  if (p !== vorlaeufig) return holen(schluessel(p.id, teil));
  return teil === "erfolge" ? altNurGelesen : null;
}

/** false: nicht gemerkt (privates Fenster, voller Speicher, neuere Fassung). Das Spiel laeuft weiter. */
export function teilSchreiben(teil: string, text: string): boolean {
  const p = festmachen();
  return !!p && setzen(schluessel(p.id, teil), text);
}

export function teilLoeschen(teil: string): void {
  const p = aktiv();
  if (nurLesen || p === vorlaeufig) return;
  weg(schluessel(p.id, teil));
}

/** Wird gerufen, wenn ein anderes Profil uebernimmt: Zwischenspeicher leeren. */
export function beiWechsel(tun: () => void): void { beobachter.push(tun); }
const gewechselt = (): void => { for (const tun of beobachter) tun(); };

// --- DIE PROFILE SELBST -------------------------------------------------------

/** Der Vorschlag fuer "Neues Profil". "Neu würfeln" ruft es noch einmal. */
export const namensVorschlag = (): { name: string; zahl: number } => vorschlag(laden(), wuerfel);

/**
 * Legt an und waehlt es. null: Das Geraet ist voll, oder eine neuere Fassung hat die Liste.
 * `fuerSpieler2`: Spieler 2 legt sich an (ADR 0083). Dann bleibt Spieler 1, wer er ist,
 * und das neue Profil spielt als Spieler 2.
 */
export function profilAnlegen(neu: { name: string; zahl: number; farbe?: number; code?: Bildcode | null },
                              fuerSpieler2 = false): Profil | null {
  if (nurLesen) return null;
  const s = laden();
  const angelegt = anlegen(s, { id: neueId(s, wuerfel), ...neu }, wuerfel, Date.now());
  if (!angelegt) return null;
  if (fuerSpieler2) {
    const p = finden(angelegt, angelegt.aktiv);
    stand = { ...angelegt, aktiv: s.aktiv };
    listeMerken();
    zweiter = p?.id ?? null;
    return p;
  }
  stand = angelegt; vorlaeufig = null; gewaehlt = true;
  listeMerken(); gewechselt();
  return aktivesProfil(stand);
}

// --- SPIELER 2 AM SELBEN GERAET (ADR 0083) -------------------------------------

/**
 * Wer als Spieler 2 spielt, oder null: ohne Profil. Spielt sein Profil
 * inzwischen als Spieler 1 oder ist es geloescht, gilt die Wahl nicht mehr.
 */
export function mitspieler(): Profil | null {
  const s = laden();
  zweiter = mitspielerGilt(s, aktiv().id, zweiter);
  return finden(s, zweiter);
}

/** Erst rufen, wenn der Bildcode stimmt. null: Spieler 2 spielt ohne Profil. */
export function mitspielerSetzen(id: string | null): void {
  zweiter = mitspielerGilt(laden(), aktiv().id, id);
}

/** Erst rufen, wenn der Bildcode stimmt (logik/profile.ts, `codeStimmt`). */
export function profilWaehlen(id: string): void {
  const s = laden();
  if (!s.liste.some((p) => p.id === id)) return;
  gewaehlt = true;
  if (s.aktiv === id) return;
  stand = waehlen(s, id);
  vorlaeufig = null;
  listeMerken(); gewechselt();
}

export function codeSetzen(id: string, code: Bildcode | null): void {
  stand = aendern(laden(), id, { code }, Date.now());
  listeMerken();
}

/**
 * Nur hinter der Elternschranke. Zuerst der ganze Namensraum, dann der
 * Eintrag: Bricht es mittendrin ab, findet `wiederfinden` die Reste beim
 * naechsten Start - lieber ein Profil zu viel als Daten ohne Besitzer.
 */
export function profilLoeschen(id: string): void {
  if (nurLesen) return;
  const vorn = praefix(id);
  for (const k of alleSchluessel())
    if (k.startsWith(vorn) || (k.startsWith(ENTWURF_SCHLUESSEL) && entwurfVon(k) === id) || k.startsWith(`${FAVORIT_SCHLUESSEL}${id}:`)) weg(k);
  const war = laden().aktiv === id;
  stand = entfernen(laden(), id);
  listeMerken();
  if (war) { gewaehlt = false; gewechselt(); }
}

// --- GANZE STAENDE, FUER DEN ABGLEICH (ADR 0052, spiel/abgleich-ablage.ts) ------

/** Ein Teil eines BESTIMMTEN Profils (nicht unbedingt des aktiven). Nur fuer gespeicherte Profile. */
export function profilTeilLesen(id: string, teil: string): string | null {
  return laden().liste.some((p) => p.id === id) ? holen(schluessel(id, teil)) : null;
}
export function profilTeilSchreiben(id: string, teil: string, text: string): boolean {
  return !nurLesen && laden().liste.some((p) => p.id === id) && setzen(schluessel(id, teil), text);
}

/**
 * Alles, was zu einem Profil gehoert und mit ihm reist: der Eintrag und jeder
 * Teil, der sich als Objekt lesen laesst - ausser dem, was auf dem Geraet
 * bleibt (das Geheimnis). null: kein gespeichertes Profil mit dieser ID.
 */
export function standLesen(id: string): ProfilStand | null {
  const profil = laden().liste.find((p) => p.id === id);
  if (!profil) return null;
  const vorn = praefix(id), teile: Record<string, unknown> = {};
  for (const k of alleSchluessel().sort()) {
    const teil = k.startsWith(vorn) ? k.slice(vorn.length) : null;
    if (!teil || LOKALE_TEILE.includes(teil)) continue;
    try {
      const wert: unknown = JSON.parse(holen(k) ?? "");
      if (wert && typeof wert === "object" && !Array.isArray(wert)) teile[teil] = wert;
    } catch { /* kein JSON: bleibt hier */ }
  }
  return { profil, teile };
}

/**
 * Einen Stand von anderswo hineinschreiben - schon zusammengefuehrt, siehe
 * logik/abgleich.ts. Erst die Teile, dann der Eintrag (wie beim Umstellen).
 * `waehlen`: danach spielt dieses Profil ("Ich spiele schon"). Wer Teile
 * zwischenspeichert, hoert es ueber `beiWechsel`. false: nicht gemerkt
 * (Geraet voll, Speicher gesperrt, neuere Fassung).
 */
export function standSchreiben(neu: ProfilStand, waehlenDanach: boolean): boolean {
  if (nurLesen) return false;
  const s = laden(), war = s.liste.some((p) => p.id === neu.profil.id);
  const mitEintrag = uebernehmen(s, neu.profil);
  if (!mitEintrag) return false;
  let ok = true;
  for (const [teil, wert] of Object.entries(neu.teile)) {
    if (LOKALE_TEILE.includes(teil)) continue;
    const text = JSON.stringify(wert), k = schluessel(neu.profil.id, teil);
    if (holen(k) !== text) ok = setzen(k, text) && ok;
  }
  if (!ok && !war) { for (const k of alleSchluessel()) if (k.startsWith(praefix(neu.profil.id))) weg(k); return false; }
  stand = waehlenDanach ? waehlen(mitEintrag, neu.profil.id) : mitEintrag;
  if (waehlenDanach) { vorlaeufig = null; gewaehlt = true; }
  listeMerken();
  gewechselt();
  return ok;
}
