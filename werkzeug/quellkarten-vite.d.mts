import type { Plugin } from "vite";

/** Vite schreibt Quellkarten `hidden`; das Plugin legt sie neben den Bau, nicht hinein (ADR 0088). */
export function quellkarten(): Plugin;
export function quellkartenOrdner(ausgabeOrdner: string): string;
