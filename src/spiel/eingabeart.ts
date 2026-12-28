/**
 * WOMIT GERADE GESPIELT WIRD: Tastatur, Finger oder Gamepad.
 *
 * Danach richten sich die Hinweise. Wer auf dem Handy spielt, soll nicht
 * "Taste X" oder "Enter: los" lesen. Bis zum 28.12.2026 merkte das erst das
 * Level beim ersten Antippen. Der Auftrag stand da schon und nannte Tasten,
 * und die Menues zeigten ihre Tastenzeilen immer.
 *
 * Gemerkt wird es fuer die ganze Seite, nicht je Szene: Wer sich durchs Menue
 * getippt hat, bekommt im Level gleich die Knoepfe. Startwert ist das Geraet
 * selbst (`pointer: coarse` heisst: der Hauptzeiger ist ein Finger). Danach
 * zaehlt, was zuletzt benutzt wurde. Die Maus aendert nichts: Wer eine Maus
 * hat, hat meist auch eine Tastatur.
 */
export type Eingabeart = "tasten" | "touch" | "pad";

const startwert = (): Eingabeart =>
  typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? "touch" : "tasten";

let art: Eingabeart = startwert();
const hoerer = new Set<(a: Eingabeart) => void>();

export const eingabeart = (): Eingabeart => art;

/** Zeigt die Seite Tastenhinweise? Nur, wenn gerade mit der Tastatur gespielt wird. */
export const tastenHinweise = (): boolean => art === "tasten";

/** Eine Eingabe dieser Art kam an. Aendert sich die Art, hoeren es alle. */
export function eingabeGemeldet(neu: Eingabeart): void {
  if (neu === art) return;
  art = neu;
  for (const h of hoerer) h(art);
}

/** Bei jedem Wechsel benachrichtigen. Gibt die Abmeldung zurueck. */
export function beiWechsel(h: (a: Eingabeart) => void): () => void {
  hoerer.add(h);
  return () => { hoerer.delete(h); };
}

/**
 * Einmal beim Start: auf der ganzen Seite mithoeren, vor Phaser (capture).
 * Das Gamepad meldet sich selbst, wenn es gelesen wird (eingabe-quellen.ts).
 */
export function eingabeartBeobachten(): void {
  if (typeof window === "undefined") return;
  window.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") eingabeGemeldet("touch"); }, { capture: true, passive: true });
  window.addEventListener("keydown", () => eingabeGemeldet("tasten"), { capture: true, passive: true });
}
