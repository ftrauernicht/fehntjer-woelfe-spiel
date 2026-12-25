/// <reference types="vite/client" />

/** Version aus package.json, eingesetzt von vite.config.ts. */
declare const __SPIEL_VERSION__: string;

interface ImportMetaEnv {
  /**
   * Adresse des Abgleich-Dienstes (ADR 0052, 0054): im Betrieb
   * "https://api.fehntjer-woelfe.de", lokal "/api" (Vite reicht weiter).
   * Fehlt sie (Phase 1), gibt es kein Weiterspielen auf anderen Geraeten,
   * nicht einmal die Knoepfe, und das Spiel fragt nie ein Netz.
   */
  readonly VITE_ABGLEICH_DIENST?: string;
}

/**
 * Was ausgeliefert wird: logischer Name ("wolf.png") -> [Adresse, Bytes].
 * Gebaut von werkzeug/auslieferung-vite.mjs (ADR 0056), gelesen von spiel/dateien.ts.
 */
declare module "virtual:dateien" {
  const dateien: Record<string, readonly [string, number]>;
  export default dateien;
}
