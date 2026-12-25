/// <reference types="vite/client" />

/** Version aus package.json, eingesetzt von vite.config.ts. */
declare const __SPIEL_VERSION__: string;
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
   * Adresse des Treffs fuer Online zu zweit (ADR 0058), etwa "wss://…" im Betrieb
   * oder "ws://127.0.0.1:8797" lokal. Fehlt sie, gibt es Online zu zweit nicht,
   * auch keinen Schalter, und das Spiel oeffnet nie eine Verbindung.
   */
  readonly VITE_TREFF_DIENST?: string;
}

/**
 * Was ausgeliefert wird: logischer Name ("wolf.png") -> [Adresse, Bytes].
 * Gebaut von werkzeug/auslieferung-vite.mjs (ADR 0056), gelesen von spiel/dateien.ts.
 */
declare module "virtual:dateien" {
  const dateien: Record<string, readonly [string, number]>;
  export default dateien;
}
