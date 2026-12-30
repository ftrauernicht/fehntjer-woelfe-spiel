/**
 * WO DAS QUIZ SICH ERINNERT (ADR 0087): Klasse, Jugend, Mischung, Lernkartei
 * und Wochenuebersicht im Teil "quiz" des Profils; der Bonus im Teil "fanshop"
 * (spiel/fanshop-ablage.ts). Gerechnet wird in logik/quiz.ts.
 *
 * Wie bei den anderen Teilen (fanshop-ablage.ts): Im privaten Fenster gilt
 * der Stand bis zum Neuladen, und was eine neuere Fassung geschrieben hat,
 * wird nicht ueberschrieben. Mit "Online" reist beides beim Abgleich mit.
 */
import katalogRoh from "../daten/quiz/fussball.json";
import { katalogLesen } from "../logik/quiz-fussball.js";
import { bonusGutschreiben, bonusVerdichten } from "../logik/fanshop.js";
import { alsText, bonusFuer, geltenderTag, lage, leer, lesen, tagAus, tagPlus, type Lage, type QuizStand } from "../logik/quiz.js";
import type { Stufe } from "../logik/quiz-frage.js";
import { aktiv, beiWechsel, profilTeilLesen, profilTeilSchreiben, teilLesen, teilSchreiben } from "./profil-ablage.js";
import { fanshopMerken, fanshopStand } from "./fanshop-ablage.js";
import { abgleichBald } from "./abgleich-ablage.js";
import { einstellungen } from "./einstellungen.js";

const TEIL = "quiz";
/** So lange bleiben Bonusrunden einzeln stehen, danach wird der Tag verdichtet (logik/fanshop.ts). */
const EINZELN_TAGE = 7;

/** Die Fussballfragen, die dem Schema genuegen. Kaputte meldet werkzeug/quiz-pruefen.mjs beim Bauen. */
export const KATALOG = katalogLesen(katalogRoh).fragen;

let stand: QuizStand | null = null;
let nurLesen = false;
beiWechsel(() => { stand = null; nurLesen = false; });

/** Ist das Quiz auf diesem Geraet an? Schalten nur Erwachsene (Elternbereich). */
export const quizAn = (): boolean => einstellungen().quiz;

export function quizStand(): QuizStand {
  if (!stand) {
    const gelesen = lesen(teilLesen(TEIL));
    nurLesen = gelesen === null;
    stand = gelesen ?? leer();
  }
  return stand;
}

export function quizMerken(neu: QuizStand): void {
  if (neu === stand) return;
  stand = neu;
  if (!nurLesen) teilSchreiben(TEIL, alsText(neu, Date.now()));
  abgleichBald();
}

// --- FUER DEN ELTERNBEREICH: JEDES PROFIL DES GERAETS ----------------------------------

/** Der Stand eines bestimmten Profils. null: eine neuere Fassung hat geschrieben. */
export function quizStandVon(id: string): QuizStand | null {
  if (id !== aktiv().id) return lesen(profilTeilLesen(id, TEIL));
  const s = quizStand();
  return nurLesen ? null : s;
}

/** Klasse, Jugend oder Mischung eines Profils aendern. false: nicht gemerkt. */
export function quizAendernFuer(id: string, neu: Partial<Pick<QuizStand, "klasse" | "jugend" | "mischung">>): boolean {
  const s = quizStandVon(id);
  if (!s) return false;
  if (id === aktiv().id) { quizMerken({ ...s, ...neu }); return true; }
  const ok = profilTeilSchreiben(id, TEIL, alsText({ ...s, ...neu }, Date.now()));
  if (ok) void abgleichBald(id);
  return ok;
}

/** Die Klasse des aktiven Profils setzen (das Kind selbst, im Quiz oder in den Einstellungen). */
export const klasseSetzen = (k: Stufe): void => quizMerken({ ...quizStand(), klasse: k });

// --- TAG UND BONUS ------------------------------------------------------------------------------

/** Heute nach der Uhr des Geraets: JJJJMMTT und JJJJ-MM-TT (fuer das Ablaufdatum im Katalog). */
export const heute = (): { tag: string; iso: string } => {
  const t = tagAus(new Date());
  return { tag: t, iso: `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6)}` };
};

/** Der Tag, der fuer die Grenze gilt - robust gegen eine zurueckgestellte Uhr (logik/quiz.ts). */
export const geltenderTagJetzt = (): string => geltenderTag(heute().tag, fanshopStand());

/** Was vor der Runde gilt: Bonus (wie viele noch), Lauf ohne Punkte oder Grenze erreicht. */
export const quizLage = (laufPunkte: number): Lage => lage(laufPunkte, fanshopStand(), geltenderTagJetzt());

/**
 * Eine Bonusrunde ins Bonuskonto. Nur, wenn es wirklich eine war (Lauf mit
 * Punkten, Grenze nicht erreicht) - sonst ist es Ueben und kostet keine
 * der zehn Runden. Gibt den Bonus zurueck.
 */
export function bonusBuchen(laufPunkte: number, richtig: number): number {
  const tag = geltenderTagJetzt();
  if (lage(laufPunkte, fanshopStand(), tag).art !== "bonus") return 0;
  const bonus = bonusFuer(laufPunkte, richtig);
  fanshopMerken(bonusVerdichten(bonusGutschreiben(fanshopStand(), tag, Date.now(), bonus), tagPlus(tag, -EINZELN_TAGE)));
  return bonus;
}
