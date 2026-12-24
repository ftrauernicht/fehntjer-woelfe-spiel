/**
 * DER WIND - ohne Phaser, ohne Zeichnen (Level 6, ADR 0051).
 *
 * DER WIND KUENDIGT SICH AN, UND WER IHN LIEST, SPRINGT WEITER. Eine Runde
 * hat drei Teile: Ruhe, Ankuendigung (Fahnen heben sich, das Wasser kraeuselt
 * sich), Boee. Nur in der Boee schiebt er, und nur den Wolf in der Luft:
 * von hinten weiter, von vorn kuerzer. Wer wartet, springt wie immer.
 *
 * Alles folgt der Spieluhr, nichts wuerfelt und nichts merkt sich etwas: Wie
 * stark es gerade weht, ist eine Rechnung, kein Feld im Spielstand. So bleiben
 * geladene Staende und Bot-Wege bildgenau (wie die Fahrgeschaefte, ADR 0040).
 * Nur + - * / und Math.floor/min/max: gleich in jedem Browser (ADR 0050).
 */
import { k } from "./werte.ts";

/**
 * Eine Windstrecke, von-bis in Kacheln. `richtung` 1 weht nach rechts
 * (Rueckenwind), -1 nach links, 0 wechselt jede Runde, mit rechts zuerst.
 * `takt`: Ruhe, Ankuendigung, Boee in Sekunden.
 */
export interface WindEintrag {
  readonly von: number; readonly bis: number; readonly richtung: 1 | -1 | 0;
  readonly takt?: readonly [ruhe: number, an: number, boee: number]; readonly versatz?: number;
}
export interface WindDaten { readonly WINDE?: ReadonlyArray<WindEintrag> }

/** Ruhe, Ankuendigung, Boee (s). Eine Runde dauert 5,2 s; so lange wartet hoechstens, wer auf die naechste Boee wartet. */
export const WIND_TAKT = [2.4, 1.2, 1.6] as const;
/** So schnell schiebt die volle Boee, Kacheln je Sekunde: Ein voller Sprung (0,72 s) geht damit gut 1,7 Kacheln weiter oder kuerzer. */
export const WIND_TEMPO = 2.5;
/** In so vielen Sekunden steigt die Boee an und faellt wieder ab, geradlinig: kein Ruck. */
export const WIND_STEIGT = 0.25, WIND_FAELLT = 0.35;
/** So weit vor einer Strecke zeigen die Fahnen schon ihren Wind (Kacheln): Man sieht ihn, bevor man hineinlaeuft. */
export const WIND_VORLAUF = 8;

/** `kraft` schiebt (0 bis 1), `zeichen` zeigt (0 haengt, 1 weht voll). Das Zeichen kommt 1,2 s vor der Kraft. */
export interface WindLage { readonly richtung: 1 | -1; readonly kraft: number; readonly zeichen: number }
export const STILL: WindLage = { richtung: 1, kraft: 0, zeichen: 0 };

export function windLage(e: WindEintrag, uhr: number): WindLage {
  const [ruhe, an, boee] = e.takt ?? WIND_TAKT, runde = ruhe + an + boee;
  const u = uhr + (e.versatz ?? 0), n = Math.floor(u / runde), t = u - n * runde;
  const richtung = e.richtung !== 0 ? e.richtung : ((n % 2) + 2) % 2 === 0 ? 1 : -1;
  if (t < ruhe) return { richtung, kraft: 0, zeichen: 0 };
  if (t < ruhe + an) return { richtung, kraft: 0, zeichen: (t - ruhe) / an };
  const s = t - ruhe - an, ab = Math.max(0, Math.min(1, (boee - s) / WIND_FAELLT));
  return { richtung, kraft: Math.min(1, s / WIND_STEIGT, ab), zeichen: ab };
}

/** Die Strecke, in der dieser Ort liegt (Kacheln) - mit `vorlauf` auch kurz davor. */
export const windStrecke = (L: WindDaten, x: number, vorlauf = 0): WindEintrag | undefined =>
  (L.WINDE ?? []).find((e) => x >= e.von - vorlauf && x <= e.bis);

/** Der Wind an diesem Ort (Kacheln), wie er auf den Wolf wirkt. Ausserhalb jeder Strecke ist es still. */
export function windAn(L: WindDaten, x: number, uhr: number): WindLage {
  const e = windStrecke(L, x);
  return e ? windLage(e, uhr) : STILL;
}

/** So weit (Spielpixel) schiebt der Wind den Wolf in diesem Takt - nur in der Luft. */
export const windSchub = (w: WindLage, dt: number): number => w.richtung * w.kraft * k(WIND_TEMPO) * dt;
