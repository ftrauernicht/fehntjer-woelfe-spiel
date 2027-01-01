/// <reference types="vite/client" />

/** Tag des Baus (JJJJ-MM-TT), eingesetzt von vite.config.ts - "Stand" unter "Über das Spiel" (ADR 0070). */
declare const __SPIEL_STAND__: string;
/**
 * Gibt es Impressum und Datenschutz als eigene Seiten (werkzeug/rechtliches-vite.mjs, ADR 0070)?
 * Im Bau nur mit vollstaendigen Angaben des Betreibers, die Datenschutzerklaerung erst nach der
 * Pruefung; im Entwicklungsserver immer.
 */
declare const __RECHTLICHES__: { readonly impressum: boolean; readonly datenschutz: boolean };
/** Version und Fingerabdruck der Quellen (vite.config.ts): nur gleiche Baue spielen online zusammen. */
declare const __SPIEL_BAU__: string;

interface ImportMetaEnv {
  /**
   * Adresse des Abgleich-Dienstes (ADR 0052, 0054): im Betrieb
   * "https://api.fehntjer-woelfe.de", lokal "/api" (Vite reicht weiter).
   * Fehlt sie (Phase 1), gibt es kein Weiterspielen auf anderen Geraeten,
   * nicht einmal die Knoepfe, und das Spiel fragt nie ein Netz.
   */
  readonly VITE_ABGLEICH_DIENST?: string;
  /**
   * "an": die weltweite Bestenliste (ADR 0060) - Laeufe mitschreiben, der
   * Menuepunkt und ihr Schalter hinter der Elternschranke. Wirkt nur mit
   * VITE_ABGLEICH_DIENST; fehlt es, gibt es nichts davon.
   */
  readonly VITE_BESTENLISTE?: string;
  /**
   * "an": der Markt fuer Level aus dem Levelmaker (ADR 0099) - die Kachel "Markt",
   * Einreichen, Favoriten und der Schalter "Level im Markt teilen" hinter der
   * Elternschranke. Wirkt nur mit VITE_ABGLEICH_DIENST.
   */
  readonly VITE_MARKT?: string;
  /**
   * Adresse des Treffs fuer Online zu zweit (ADR 0058), etwa "wss://…" im Betrieb
   * oder "ws://127.0.0.1:8797" lokal. Fehlt sie, gibt es Online zu zweit nicht,
   * auch keinen Schalter, und das Spiel oeffnet nie eine Verbindung.
   */
  readonly VITE_TREFF_DIENST?: string;
  /**
   * Spendenwege (ADR 0003, 0070): je eine https-Adresse, privat fuer die Entwicklung
   * und der Spendenweg des Vereins. Fehlen beide, gibt es unter "i" keinen Knopf "Spenden".
   */
  /**
   * Oeffentliche Schluessel des Leitstands fuer die Namen vom Betreiber (ADR 0103), JSON wie
   * {"1":{"x":"…","y":"…"}} (Repository-Variable BETREIBER_SCHLUESSEL). Dann zeigt das Spiel
   * einen Namen vom Betreiber nur mit gueltiger Signatur. Fehlt sie: wie bisher, ungeprueft.
   */
  readonly VITE_BETREIBER_SCHLUESSEL?: string;
  readonly VITE_SPENDE_ENTWICKLUNG?: string;
  readonly VITE_SPENDE_VEREIN?: string;
}

/**
 * Was ausgeliefert wird: logischer Name ("wolf.png") -> [Adresse, Bytes].
 * Gebaut von werkzeug/auslieferung-vite.mjs (ADR 0056), gelesen von spiel/dateien.ts.
 */
declare module "virtual:dateien" {
  const dateien: Record<string, readonly [string, number]>;
  export default dateien;
}
