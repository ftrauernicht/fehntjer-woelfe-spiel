/// <reference types="vite/client" />

/** Version aus package.json, eingesetzt von vite.config.ts. */
declare const __SPIEL_VERSION__: string;

interface ImportMetaEnv {
  /**
   * Adresse des Abgleich-Dienstes (ADR 0052), z. B. http://127.0.0.1:5290.
   * Fehlt sie, gibt es kein Weiterspielen auf anderen Geraeten, und das Spiel
   * fragt nie ein Netz.
   */
  readonly VITE_ABGLEICH_DIENST?: string;
}
