#!/usr/bin/env node
/**
 * GENERATION 6 - FRAGEN, WENN DAS RASTERN NICHTS FINDET.
 *
 * Die Generationen 1 bis 5 probieren Zeitpunkte durch. Das findet alles,
 * was mit "rechts halten und zur rechten Zeit springen" zu schaffen ist -
 * und sonst nichts. Fuer alles andere (einen Ball als Stufe benutzen, von
 * oben kommen, erst ducken, an einer Wand anstossen und warten) braucht es
 * einen ANDEREN ANSATZ, nicht einen anderen Zeitpunkt.
 *
 * Genau dort lohnt ein Modell: Es bekommt das Gelaende, die Spielregeln und
 * die gescheiterten Versuche und schlaegt Tastenfolgen vor. Gerastert wird
 * weiter billig im Skript; gefragt wird nur, wo es noetig ist.
 *
 * ZWEI WEGE, und beide brauchen keinen Schluessel im Repo:
 *
 *   1. Mit ANTHROPIC_API_KEY in der Umgebung fragt dieses Modul selbst.
 *      Der Schluessel wird nur gelesen, nie ausgegeben oder gespeichert.
 *   2. Ohne Schluessel schreibt es die Frage nach ausgabe/fragen/ und
 *      nimmt die Antwort aus einer Datei entgegen. Dann beantwortet sie,
 *      wer gerade zur Hand ist - auch die Sitzung, in der wir arbeiten.
 *
 * Was hinausgeht, ist Gelaende und Spielmechanik. Nichts Persoenliches.
 */
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";

const MODELL = process.env.LUECKE_MODELL ?? "claude-sonnet-5-5";

/** Die Frage - vollstaendig, damit sie auch ohne Kontext beantwortbar ist. */
export function frageBauen({ luecke, gelaende, regeln, versuche, start, ziel }) {
  const tritte = gelaende.map((b) =>
    `  ${b.von} bis ${b.bis} auf Zeile ${b.zeile} (${(b.bis - b.von).toFixed(2)} breit)`
  ).join("\n");
  const probiert = versuche.slice(0, 12).map((v) =>
    `  ${JSON.stringify(v.drucke ?? v.schritte)} -> ${v.ende}, `
    + `weitestens ${v.weit}, Landungen ${JSON.stringify(v.landungen)}`
  ).join("\n");

  return `Ein Jump'n'Run, zweidimensional, Blick von der Seite. Alle Masse in
KACHELN (1 Kachel = 48 Pixel). Zeile 0 ist OBEN, groessere Zeile heisst
WEITER UNTEN. Die Figur laeuft nach rechts.

AUFGABE: Von Kachel ${start} aus Kachel ${ziel} erreichen. Dazwischen liegt
eine Luecke von ${luecke.von} bis ${luecke.bis} (${luecke.breite} Kacheln breit).
Faellt die Figur in eine Luecke, ist der Versuch verloren.

GELAENDE in diesem Abschnitt (feste Tritte, alles andere ist Luecke):
${tritte}

SPIELREGELN, die hier zaehlen:
- Laufgeschwindigkeit ${regeln.tempo} Kacheln je Sekunde.
- Ein Sprung traegt bis ${regeln.sprungHoehe} Kacheln hoch; voll gehalten
  dauert er rund ${regeln.sprungZeit} s aufwaerts. Laenger gedrueckt heisst
  hoeher, frueher losgelassen heisst niedriger.
- Sprungpuffer ${regeln.puffer} s: Wer die Sprungtaste bis zu ${regeln.puffer} s
  VOR dem Aufsetzen drueckt, springt im Moment des Aufsetzens weiter.
- Kojotenzeit ${regeln.kojote} s: Nach dem Verlassen einer Kante kann man
  noch ${regeln.kojote} s lang springen.
- Ein Tritt, der HOEHER liegt als der Boden, auf dem man steht, hat eine
  feste Seitenwand: Man laeuft dagegen und BLEIBT STEHEN. Man kann dort
  beliebig lange warten und dann aus dem Stand springen.
- Baelle liegen herum, sind unverrueckbar und man kann auf ihnen stehen.
${regeln.baelle?.length ? `  Baelle hier bei: ${regeln.baelle.join(", ")}` : "  Keine Baelle in diesem Abschnitt."}

SCHON PROBIERT (jeweils: rechts gehalten, Sprungtaste zu diesen Zeiten
${regeln.halten} s lang gedrueckt):
${probiert || "  nichts"}

Diese Versuche sind alle gescheitert. Ein anderer ZEITPUNKT hilft also
vermutlich nicht - gesucht ist ein anderer ANSATZ. Denkbar waere: an einer
hoeheren Stufe anstossen und aus dem Stand springen; erst nach links
zurueck fuer mehr Anlauf; einen Ball als Zwischenstufe; den Sprungpuffer
nutzen, also schon im Flug druecken; oder den Sprung kuerzer halten, um
unter etwas durchzukommen.

ANTWORTE NUR MIT JSON, ohne Fliesstext, in genau dieser Form:

{"ueberlegung": "ein Satz, woran es bisher lag",
 "folgen": [
   {"warum": "kurz, was dieser Versuch anders macht",
    "schritte": [{"ab": 0, "tasten": ["rechts"]},
                 {"ab": 0.4, "tasten": ["rechts","springen"]},
                 {"ab": 0.62, "tasten": ["rechts"]}]}
 ]}

"ab" ist die Sekunde, ab der diese Tasten gelten, bis der naechste Schritt
sie ersetzt. Erlaubte Tasten: "links", "rechts", "springen", "hocken".
Gib hoechstens 8 Folgen, die VERSCHIEDENE Ansaetze verfolgen - nicht
achtmal denselben mit anderen Zahlen.`;
}

/** Fragen, wenn ein Schluessel da ist. Sonst null. */
export async function fragenPerApi(frage) {
  const schluessel = process.env.ANTHROPIC_API_KEY;
  if (!schluessel) return null;
  const a = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json",
               "x-api-key": schluessel,
               "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODELL, max_tokens: 2000,
                           messages: [{ role: "user", content: frage }] }),
  });
  if (!a.ok) throw new Error(`API ${a.status}: ${(await a.text()).slice(0, 200)}`);
  const d = await a.json();
  const text = (d.content ?? []).filter((c) => c.type === "text")
    .map((c) => c.text).join("");
  return auslesen(text);
}

/** Das JSON aus einer Antwort holen, auch wenn Fliesstext drumherum steht. */
export function auslesen(text) {
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("Keine JSON-Antwort gefunden.");
  const d = JSON.parse(text.slice(a, b + 1));
  const folgen = (d.folgen ?? []).filter((f) => Array.isArray(f.schritte)
    && f.schritte.every((s) => typeof s.ab === "number" && Array.isArray(s.tasten)));
  return { ueberlegung: d.ueberlegung ?? "", folgen };
}

/** Die Frage ablegen, damit sie jemand anders beantworten kann. */
export function frageAblegen(szene, luecke, frage) {
  if (!existsSync("ausgabe/fragen")) mkdirSync("ausgabe/fragen", { recursive: true });
  const pfad = `ausgabe/fragen/${szene}-${luecke.von}-${luecke.bis}.txt`;
  writeFileSync(pfad, frage);
  return pfad;
}

/** Eine abgelegte Antwort einlesen. */
export function antwortLesen(szene, luecke) {
  const pfad = `ausgabe/fragen/${szene}-${luecke.von}-${luecke.bis}.antwort.json`;
  if (!existsSync(pfad)) return null;
  return auslesen(readFileSync(pfad, "utf8"));
}
