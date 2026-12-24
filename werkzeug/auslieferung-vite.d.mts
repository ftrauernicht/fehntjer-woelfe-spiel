import type { Plugin } from "vite";

/** Bilder und JSON mit Fingerabdruck unter assets/, Verzeichnis als `virtual:dateien` (ADR 0056). */
export function auslieferung(): Plugin;
