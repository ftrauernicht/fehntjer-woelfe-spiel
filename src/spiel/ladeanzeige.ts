/**
 * DIE LADEANZEIGE (ADR 0056) - HTML in index.html, nicht Phaser.
 *
 * Sie steht im ersten Bild der Seite, bevor ein Byte Spielcode da ist: Titel,
 * Vereinsfarben, ein Balken. Vorher zeigte die Seite 17 MB lang nur Himmelblau,
 * auf einer langsamen Leitung eine halbe Minute - fuer ein Kind ist das kaputt.
 *
 * Der Balken laeuft nach BYTES, nicht nach Dateien: Phasers eigener Fortschritt
 * zaehlt Dateien, und dreissig kleine Bilder neben einem grossen liessen ihn
 * auf 95 % springen und dort stehen. Die Groesse jeder Datei steht im
 * Verzeichnis der Auslieferung (dateien.ts); wie weit eine ist, meldet Phaser.
 *
 * Jede Szene haengt sie in preload() an ihren Lader. Muss nichts geladen
 * werden, sieht man sie nicht; dauert es, erscheint sie nach einem Moment,
 * damit sie bei einem schnellen Wechsel nicht aufblitzt.
 *
 * Nebenbei sagt sie dem Messwerkzeug, wo das Spiel steht: `data-spiel` an
 * <html> (laedt, menue, auswahl, level, fanshop) - werkzeug/ladezeit-pruefen.mjs.
 */
import Phaser from "phaser";
import { dateiBytes } from "./dateien.js";

const VERZOEGERT_MS = 250;
const kasten = (): HTMLElement | null => document.getElementById("laden");

// Der Knopf "Noch mal versuchen" - hier, nicht als onclick im HTML: Die CSP erlaubt kein Skript in der Seite.
document.querySelector("#laden [data-neu]")?.addEventListener("click", () => location.reload());

export function zustandMelden(zustand: string): void { document.documentElement.dataset["spiel"] = zustand; }

function stand(anteil: number): void {
  const k = kasten();
  if (!k) return;
  const p = Math.round(Math.max(0, Math.min(1, anteil)) * 100);
  k.style.setProperty("--anteil-zahl", String(p / 100));
  k.querySelector("[data-prozent]")!.textContent = `${p} %`;
  k.classList.add("mit-stand");
}

function zeigen(an: boolean): void {
  const k = kasten();
  if (!k) return;
  k.classList.toggle("weg", !an);
  k.setAttribute("aria-hidden", String(!an));
}

/** Fehlgeschlagen: sagen, was los ist, und einen Knopf zum neu Laden anbieten. */
function fehler(): void {
  const k = kasten();
  if (!k) return;
  zeigen(true);
  k.classList.add("fehler");
}

/** Ein unbekanntes Stueck wiegt etwas, damit der Balken nicht steht. */
const gewicht = (f: Phaser.Loader.File): number => dateiBytes(String(f.url)) || 20_000;

export function ladeanzeigeAnhaengen(szene: Phaser.Scene, zustand: string): void {
  const lader = szene.load;
  let dateien: Phaser.Loader.File[] = [];
  let uhr: ReturnType<typeof setTimeout> | undefined;
  const rechnen = (): void => {
    let alles = 0, da = 0;
    for (const f of dateien) {
      const g = gewicht(f);
      alles += g;
      da += g * (f.state >= Phaser.Loader.FILE_COMPLETE ? 1 : f.percentComplete);
    }
    stand(alles ? da / alles : 1);
  };
  lader.once(Phaser.Loader.Events.START, () => {
    dateien = [...lader.list];
    if (!dateien.length) return;
    zustandMelden("laedt");
    rechnen();
    // Beim Start steht sie schon (index.html); spaeter erst, wenn es dauert.
    if (kasten()?.classList.contains("weg")) uhr = setTimeout(() => zeigen(true), VERZOEGERT_MS);
  });
  lader.on(Phaser.Loader.Events.FILE_PROGRESS, rechnen);
  lader.on(Phaser.Loader.Events.FILE_COMPLETE, rechnen);
  lader.on(Phaser.Loader.Events.FILE_LOAD_ERROR, fehler);
  szene.events.once(Phaser.Scenes.Events.CREATE, () => {
    clearTimeout(uhr);
    lader.off(Phaser.Loader.Events.FILE_PROGRESS, rechnen);
    lader.off(Phaser.Loader.Events.FILE_COMPLETE, rechnen);
    lader.off(Phaser.Loader.Events.FILE_LOAD_ERROR, fehler);
    if (!kasten()?.classList.contains("fehler")) zeigen(false);
    zustandMelden(zustand);
  });
}
