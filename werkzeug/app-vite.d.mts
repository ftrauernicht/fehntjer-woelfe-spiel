import type { Plugin } from "vite";

/** Schreibt nach dem Bau sw.js mit Stand und Liste aller ausgelieferten Dateien (ADR 0079). */
export function app(): Plugin;
export const SW_DATEI: string;
export function NICHT_VORAB(datei: string): boolean;
export function swQuelle(stand: string, vorab: string[], vorlage: string): string;
export function swLesen(quelle: string): { stand: string; vorab: string[] } | null;
