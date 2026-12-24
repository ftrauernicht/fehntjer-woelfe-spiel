/// <reference types="vite/client" />

/** Version aus package.json, eingesetzt von vite.config.ts. */
declare const __SPIEL_VERSION__: string;

interface ImportMetaEnv {
  /**
   * Adresse des Abgleich-Dienstes (ADR 0052, 0054): auf srv1
   * "https://api.fehntjer-woelfe.de", lokal "/api" (Vite reicht weiter).
   * Fehlt sie (Phase 1), gibt es kein Weiterspielen auf anderen Geraeten,
   * nicht einmal die Knoepfe, und das Spiel fragt nie ein Netz.
   */
  readonly VITE_ABGLEICH_DIENST?: string;
}
