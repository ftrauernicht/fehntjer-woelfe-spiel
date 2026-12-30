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
 *
 * Sie haengt nie stumm (Nachtrag 30.12.2026, start-wache.ts): Steht der Balken
 * auf 99 % oder mehr (eine kleine Datei, die nicht kommt, laesst ihn dort
 * stehen) und die Szene ist NACH_100_MS spaeter nicht da, oder kommt
 * OHNE_FORTSCHRITT_MS lang kein Byte, zeigt sie den Fehlerzustand mit Code.
 * Kommt die Szene doch noch, geht der Hinweis wieder - ein langsames Geraet
 * soll nicht mit einem Fehler ueber einem laufenden Spiel stehen bleiben.
 * Den Knopf "Noch mal versuchen" bedient start-wache.ts.
 */
import Phaser from "phaser";
import { dateiBytes } from "./dateien.js";
import { letzteMeldung, melden, startFehler, szeneDa, szeneLaedt } from "./start-wache.js";

const VERZOEGERT_MS = 250;
/** So lange darf eine Szene ab 99 % zum Laden des Rests und zum Aufbauen brauchen. Ein Level auf einem alten Tablet braucht wenige Sekunden. */
export const NACH_100_MS = 15_000;
/** So lange ohne ein einziges neues Byte: Dann haengt eine Anfrage. */
export const OHNE_FORTSCHRITT_MS = 60_000;
const kasten = (): HTMLElement | null => document.getElementById("laden");

export function zustandMelden(zustand: string): void { document.documentElement.dataset["spiel"] = zustand; }

/** Gibt die angezeigte Zahl zurueck: Bei "100 %" kann noch eine kleine Datei fehlen (gerundet). */
function stand(anteil: number): number {
  const k = kasten();
  const p = Math.round(Math.max(0, Math.min(1, anteil)) * 100);
  if (!k) return p;
  k.style.setProperty("--anteil-zahl", String(p / 100));
  k.querySelector("[data-prozent]")!.textContent = `${p} %`;
  k.classList.add("mit-stand");
  return p;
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
  let nach100: ReturnType<typeof setTimeout> | undefined;
  let stillstand: ReturnType<typeof setTimeout> | undefined;
  const zeitFehler = (was: string): void => {
    const vorher = letzteMeldung();
    // Auch die Zeitgrenze geht als Bericht raus (ADR 0088): Ein Start, der still haengt, wirft oft nichts.
    melden("zeit", vorher ? `${was}; zuletzt ${vorher.replace(/ @\S+$/, "")}` : was, vorher?.match(/ @(\S+)$/)?.[1] ?? "");
    startFehler("zeit", vorher ? `${was}; zuletzt ${vorher}` : was);
  };
  const bei100 = (): void => {
    nach100 ??= setTimeout(() => zeitFehler(`Zeit: Szene fehlt ${NACH_100_MS / 1000} s nach dem Laden`), NACH_100_MS);
  };
  const lebt = (): void => {
    clearTimeout(stillstand);
    stillstand = setTimeout(() => zeitFehler(`Zeit: ${OHNE_FORTSCHRITT_MS / 1000} s ohne Daten`), OHNE_FORTSCHRITT_MS);
  };
  const rechnen = (): void => {
    let alles = 0, da = 0;
    for (const f of dateien) {
      const g = gewicht(f);
      alles += g;
      da += g * (f.state >= Phaser.Loader.FILE_COMPLETE ? 1 : f.percentComplete);
    }
    if (stand(alles ? da / alles : 1) >= 99) bei100();
    lebt();
  };
  lader.once(Phaser.Loader.Events.START, () => {
    dateien = [...lader.list];
    if (!dateien.length) return;
    szeneLaedt(zustand);
    zustandMelden("laedt");
    rechnen();
    // Beim Start steht sie schon (index.html); spaeter erst, wenn es dauert.
    if (kasten()?.classList.contains("weg")) uhr = setTimeout(() => zeigen(true), VERZOEGERT_MS);
  });
  lader.on(Phaser.Loader.Events.FILE_PROGRESS, rechnen);
  lader.on(Phaser.Loader.Events.FILE_COMPLETE, rechnen);
  lader.on(Phaser.Loader.Events.FILE_LOAD_ERROR, fehler);
  // Alles geladen: Jetzt baut die Szene auf. Danach kommt CREATE - oder die Zeitgrenze.
  lader.once(Phaser.Loader.Events.COMPLETE, () => { clearTimeout(stillstand); if (dateien.length) bei100(); });
  szene.events.once(Phaser.Scenes.Events.CREATE, () => {
    clearTimeout(uhr); clearTimeout(nach100); clearTimeout(stillstand);
    szeneDa();
    lader.off(Phaser.Loader.Events.FILE_PROGRESS, rechnen);
    lader.off(Phaser.Loader.Events.FILE_COMPLETE, rechnen);
    lader.off(Phaser.Loader.Events.FILE_LOAD_ERROR, fehler);
    if (!kasten()?.classList.contains("fehler")) zeigen(false);
    zustandMelden(zustand);
  });
}
