/**
 * PROFILNAMEN AUS WORTLISTEN - wie bei LEGO: "Flinker Wolf 7" (ADR 0044).
 *
 * Eine freie Eingabe gibt es nicht. So entsteht kein Klarname eines Kindes,
 * und kein Kind kann einem anderen einen gemeinen Namen geben. Die Listen
 * hat der Eigentuemer vor dem Einbau durchgesehen; die lesbare Fassung mit
 * allem, was gestrichen wurde und warum, steht in
 * plaene/2026-12-24-namen-wortlisten.md (erzeugt von werkzeug/namen-uebersicht.mjs).
 *
 * Ein Wort kommt nur hinein, wenn es mit JEDEM Wort der anderen Liste
 * harmlos bleibt. Riskante Woerter werden gestrichen, nicht einzelne Paare -
 * die Sperrliste unten ist fuer die wenigen Faelle, in denen beide Woerter
 * allein gut sind und erst das Paar etwas anderes meint.
 *
 * Deutsche Beugung ohne Artikel (stark, Nominativ): der Wolf -> "Flinker
 * Wolf", die Moewe -> "Flinke Moewe", das Reh -> "Flinkes Reh". Darum traegt
 * jedes Nomen sein Geschlecht. Adjektive auf -e, -el oder "hoch" (muede,
 * dunkel, hoch) brauchen Sonderregeln und stehen bewusst nicht in der Liste.
 */

export type Geschlecht = "m" | "f" | "n";
export interface Nomen { readonly wort: string; readonly g: Geschlecht; readonly gruppe: Gruppe }
export type Gruppe = "tiere" | "fussball" | "kueste" | "natur";

/** Grundform, klein. Gebeugt wird in `gebeugt`. */
export const ADJEKTIVE: readonly string[] = [
  // Tempo und Sport
  "flink", "schnell", "blitzschnell", "pfeilschnell", "wendig", "geschickt", "sportlich",
  "sprungstark", "ballsicher", "torhungrig", "fair", "stark", "schwungvoll",
  // Mut und Kopf
  "mutig", "tapfer", "furchtlos", "schlau", "klug", "clever", "pfiffig", "gewitzt",
  "plietsch", "neugierig", "hellwach", "fleißig", "treu",
  // Laune
  "fröhlich", "lustig", "witzig", "munter", "heiter", "quirlig", "frech", "wild", "cool",
  "lässig", "gelassen", "gemütlich", "verträumt", "freundlich", "glücklich",
  // Glanz
  "golden", "silbern", "bunt", "kunterbunt", "strahlend", "leuchtend", "funkelnd", "sonnig",
  "magisch", "zauberhaft", "prächtig", "fabelhaft", "stürmisch",
];

const gruppe = (g: Gruppe, woerter: Readonly<Record<Geschlecht, readonly string[]>>): Nomen[] =>
  (["m", "f", "n"] as const).flatMap((ge) => woerter[ge].map((wort) => ({ wort, g: ge, gruppe: g })));

export const NOMEN: readonly Nomen[] = [
  ...gruppe("tiere", {
    m: ["Wolf", "Otter", "Igel", "Dachs", "Biber", "Luchs", "Adler", "Falke", "Delfin", "Pinguin",
        "Hamster", "Panda", "Koala", "Tiger", "Löwe", "Bär", "Eisbär", "Elch", "Storch", "Kiebitz",
        "Spatz", "Specht", "Rabe", "Frosch", "Gecko"],
    f: ["Eule", "Hummel", "Libelle", "Giraffe", "Ameise", "Amsel", "Lerche", "Elster", "Gazelle",
        "Raupe", "Forelle"],
    n: ["Reh", "Pony", "Küken", "Lama", "Alpaka", "Erdmännchen", "Eichhörnchen", "Känguru",
        "Nashorn", "Pferd", "Murmeltier", "Glühwürmchen"],
  }),
  ...gruppe("fussball", {
    m: ["Ball", "Fußball", "Elfmeter", "Kopfball", "Volley", "Pass", "Doppelpass", "Freistoß",
        "Eckball", "Pokal", "Wimpel", "Schal", "Pfiff", "Konter", "Tunnel", "Lupfer", "Treffer",
        "Torjubel", "Hattrick", "Stollen", "Rasen"],
    f: ["Flanke", "Eckfahne", "Torlinie", "Abwehr"],
    n: ["Tor", "Trikot", "Netz", "Stadion", "Flutlicht", "Dribbling", "Finale"],
  }),
  ...gruppe("kueste", {
    m: ["Seehund", "Deich", "Kanal", "Kutter", "Leuchtturm", "Torf", "Anker", "Kompass",
        "Strandkorb", "Seestern", "Hafen", "Kluntje"],
    f: ["Möwe", "Robbe", "Krabbe", "Wieke", "Klappbrücke", "Mühle", "Windmühle", "Welle", "Brise",
        "Ebbe", "Flut", "Fähre", "Sandburg", "Düne", "Boje"],
    n: ["Boot", "Segel", "Kanu", "Watt", "Leuchtfeuer", "Nordlicht"],
  }),
  ...gruppe("natur", {
    m: ["Blitz", "Sturm", "Wind", "Donner", "Stern", "Komet", "Mond", "Regenbogen", "Wirbelwind",
        "Funke", "Polarstern", "Meteor", "Planet", "Vulkan"],
    f: ["Sonne", "Wolke", "Pusteblume", "Sonnenblume", "Eiche", "Kastanie", "Birke", "Rakete",
        "Sternschnuppe"],
    n: ["Polarlicht"],
  }),
];

/**
 * Paare, die es nicht gibt, obwohl beide Woerter allein harmlos sind.
 * Grund je Zeile; die Uebersicht fuer den Eigentuemer listet sie mit.
 */
export const GESPERRTE_PAARE: ReadonlyArray<readonly [adjektiv: string, nomen: string, grund: string]> = [
  ["golden", "Bär", "Preis der Berlinale und nah an einer Süßigkeiten-Marke"],
  ["silbern", "Bär", "Preis der Berlinale"],
  ["golden", "Kompass", "Titel eines Romans und Films"],
];

/**
 * Zahlen, die als Code fuer Rechtsextremes oder Anzuegliches bekannt sind
 * (18 = A.H., 88 = H.H., 28 = B.H. "Blood & Honour", 14 = "14 words",
 * 74 = G.D., 84 = H.D., 69). Ein Kind soll nicht "Treuer Wolf 88" heissen.
 */
export const GESPERRTE_ZAHLEN: readonly number[] = [14, 18, 28, 69, 74, 84, 88];
export const ZAHL_BIS = 99;

const ENDUNG: Record<Geschlecht, string> = { m: "er", f: "e", n: "es" };

/** "flink" + der -> "Flinker". Gross, weil es vorn im Namen steht. */
export function gebeugt(adjektiv: string, g: Geschlecht): string {
  return adjektiv.charAt(0).toUpperCase() + adjektiv.slice(1) + ENDUNG[g];
}

export const nameAus = (adjektiv: string, nomen: Nomen): string => `${gebeugt(adjektiv, nomen.g)} ${nomen.wort}`;

const gesperrt = (a: string, n: string): boolean => GESPERRTE_PAARE.some(([ga, gn]) => ga === a && gn === n);

let alle: readonly string[] | null = null;
/** Jeder Name, den es geben kann, ohne Zahl - einmal gerechnet. */
export function alleNamen(): readonly string[] {
  alle ??= ADJEKTIVE.flatMap((a) => NOMEN.filter((n) => !gesperrt(a, n.wort)).map((n) => nameAus(a, n)));
  return alle;
}

/** `zahl` liefert [0, 1): Die Szene gibt Math.random, die Pruefung eine feste Folge. */
const ziehen = <T>(liste: readonly T[], zahl: () => number): T =>
  liste[Math.min(liste.length - 1, Math.floor(zahl() * liste.length))]!;

/** Ein Name, jeder gleich wahrscheinlich. "Neu würfeln" ruft das einfach wieder auf. */
export const nameWuerfeln = (zahl: () => number): string => ziehen(alleNamen(), zahl);

/**
 * Die Zahl hinter dem Namen. Doppelte Namen sind erlaubt (ADR 0044); stehen
 * zwei gleiche auf einem Geraet, unterscheidet sie die Zahl. `vergeben` sind
 * die Zahlen der Profile, die schon so heissen.
 */
export function zahlWuerfeln(vergeben: readonly number[], zahl: () => number): number {
  const frei = Array.from({ length: ZAHL_BIS }, (_, i) => i + 1)
    .filter((z) => !GESPERRTE_ZAHLEN.includes(z) && !vergeben.includes(z));
  return frei.length ? ziehen(frei, zahl) : 1;
}
