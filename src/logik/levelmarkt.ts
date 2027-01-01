/**
 * DER MARKT FUER LEVEL AUS DEM LEVELMAKER (ADR 0094, Stufe 3; ADR 0099) - was Spiel und
 * Dienst gleich wissen muessen, ohne Phaser und ohne schwere Abhaengigkeiten: Das
 * Hauptmenue, die Levelauswahl (Favoriten) und die Levelszene lesen hier mit.
 *
 * Was genau beim Einreichen geprueft wird, steht in logik/levelmarkt-einreichen.ts
 * (mit Leser und Regeln, nur fuer Dienst und Levelmaker).
 */

/** Die Kennung eines Levels im Markt: zehn Zeichen ohne verwechselbare (0/o, 1/l). */
export const MARKT_ID = /^[a-km-np-z2-9]{10}$/;
export const MARKT_ID_ZEICHEN = "abcdefghijkmnpqrstuvwxyz23456789";
export const istMarktId = (v: unknown): v is string => typeof v === "string" && MARKT_ID.test(v);

/** Die Reiter des Markts (Plan): neu, beliebt, beste, meine. */
export const REITER = ["neu", "beliebt", "beste", "meine"] as const;
export type Reiter = typeof REITER[number];
export const REITER_WORT: Readonly<Record<Reiter, string>> = { neu: "Neu", beliebt: "Beliebt", beste: "Beste", meine: "Meine" };

/** Der Filter: alle, nur allein oder nur zu zweit. */
export const TYPEN = ["alle", "allein", "zuzweit"] as const;
export type TypFilter = typeof TYPEN[number];

/**
 * DER LEBENSLAUF EINES LEVELS IM MARKT. `wartet` und `pruefen`: der Pruefer spielt den Lauf
 * des Erbauers nach. `offen`: im Markt. `abgelehnt`: das Nachspielen oder die Regeln haben
 * nein gesagt (Grund in `grund`). `ausgeblendet`: drei Meldungen verschiedener Profile, bis der
 * Betreiber entscheidet. `entfernt`: der Betreiber hat die Freigabe entzogen (Leitstand, spaeter).
 */
export const STATUS = ["wartet", "pruefen", "offen", "abgelehnt", "ausgeblendet", "entfernt"] as const;
export type MarktStatus = typeof STATUS[number];

/** Feste Gruende zum Melden (ADR 0094, Punkt 4). Schluessel wie in der Datenbank. */
export const MELDEGRUENDE = ["nicht-schaffbar", "gemein", "bild"] as const;
export type Meldegrund = typeof MELDEGRUENDE[number];
export const MELDEGRUND_WORT: Readonly<Record<Meldegrund, string>> =
  { "nicht-schaffbar": "Nicht schaffbar", gemein: "Gemein gebaut", bild: "Unpassendes Bild" };

/** Grenzen, die Spiel und Dienst kennen (Entscheidungen des Betreibers, Plan "Grenzen"). */
export const MARKT = {
  /** Einreichungen je Profil in 24 Stunden. */
  einreichenJeTag: 3,
  /** So viele Level eines Profils stehen hoechstens im Markt (wartend, offen oder ausgeblendet). */
  imMarktJeProfil: 20,
  /** Ab so vielen Meldungen verschiedener Profile ist ein Level ausgeblendet. */
  ausblendenAb: 3,
  /** So viele Favoriten hat ein Profil hoechstens (sie liegen mit Bauplan auf dem Geraet). */
  favoritenHoechstens: 50,
  /** So viele Level zeigt eine Seite der Liste. */
  jeSeite: 8,
  /** So weit laesst sich blaettern. */
  seitenHoechstens: 25,
} as const;

/**
 * Was ein Kind liest, wenn der Betreiber sein Profil im Markt gesperrt hat und es etwas einreichen will
 * (ADR 0101). Freundlich und neutral: kein Wort von Sperre, Meldung oder Betreiber.
 */
export const MARKT_RUHT = "Gerade kannst du keine Level in den Markt schicken. Bauen und Spielen geht weiter!";

/** Fanshop-Punkte fuer das erste Schaffen eines Markt-Levels (Entscheidung des Betreibers: nur einmal je Level). */
export const MARKT_PUNKTE = 10;

/**
 * "BESTE": der Schnitt der Fussbaelle, vorsichtig gerechnet. Ein Level mit einer einzigen
 * Fuenf soll nicht vor einem mit zwanzig Vieren stehen: Gerechnet wird, als haetten schon
 * VORAB_STIMMEN Profile die Mitte VORAB_SCHNITT gegeben (bayesscher Mittelwert).
 */
export const BESTE = { vorabStimmen: 3, vorabSchnitt: 3 } as const;
/** "BELIEBT": Favoriten zaehlen doppelt, Stimmen einfach, beides nur aus den letzten Tagen. */
export const BELIEBT = { tage: 30, favorit: 2, stimme: 1 } as const;

export const besterWert = (summe: number, stimmen: number): number =>
  (summe + BESTE.vorabStimmen * BESTE.vorabSchnitt) / (stimmen + BESTE.vorabStimmen);

/** Der Schnitt zum Anzeigen, auf halbe Fussbaelle gerundet; null ohne Stimme. */
export const schnittAnzeige = (summe: number, stimmen: number): number | null =>
  stimmen > 0 ? Math.round((summe / stimmen) * 2) / 2 : null;

/** Was ein Level in der Liste und auf seiner Seite zeigt. */
export interface MarktKarte {
  readonly id: string;
  readonly name: readonly [number, number];
  readonly typ: "allein" | "zuzweit";
  readonly groesse: number;
  readonly kulisse: string;
  readonly merkmale: readonly number[];
  /** Der Erbauer, wie die Bestenliste ihn nennt (Name aus der Wortliste und Nummer). */
  readonly erbauer: string;
  /** Zu zweit gebaut (ADR 0102): der zweite Erbauer, genauso genannt. */
  readonly miterbauer?: string;
  /** Nur mit Anmeldung: Ich bin der zweite Erbauer (eigen ist es dann auch). */
  readonly ichMit?: true;
  readonly summe: number;
  readonly stimmen: number;
  readonly eingereicht: number;
  /** Nur mit Anmeldung: das eigene Level, als Favorit markiert, die eigene Stimme. */
  readonly eigen?: true;
  readonly favorit?: true;
  readonly meineStimme?: number;
  /** Nur bei eigenen Leveln: wie weit es ist. */
  readonly status?: MarktStatus;
  readonly grund?: string;
  /** Was der Erbauer beim Einreichen geschafft hat (aus dem Nachspielen). */
  readonly erbauerSchaffte?: { readonly rang: string | null; readonly baelle: number; readonly zeitMs: number };
}

/** Wer es gebaut hat, fuer die Karte: "von dir", "von A", "von A und B", "von dir und B". */
export function erbauerZeile(k: Pick<MarktKarte, "erbauer" | "miterbauer" | "eigen" | "ichMit">): string {
  if (!k.miterbauer) return k.eigen ? "von dir" : `von ${k.erbauer}`;
  if (!k.eigen) return `von ${k.erbauer} und ${k.miterbauer}`;
  return k.ichMit ? `von ${k.erbauer} und dir` : `von dir und ${k.miterbauer}`;
}

/** Was das Kind ueber ein eigenes Level liest, je nach Status. */
export function statusSatz(s: MarktStatus, grund?: string | null): string {
  switch (s) {
    case "wartet": case "pruefen": return "Wird geprüft";
    case "offen": return "Im Markt";
    case "ausgeblendet": return "Gemeldet, wird angesehen";
    case "entfernt": return "Nicht mehr im Markt";
    case "abgelehnt": return grund === "nicht-geschafft" || grund === "laenge" ? "Nicht angenommen: Das Ziel kam nicht."
      : grund === "regeln" ? "Nicht angenommen: Etwas am Level passt nicht."
      : "Nicht angenommen";
  }
}
