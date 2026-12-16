# probe — was der Bot über die Level weiß

Hier liegt, was das Spielen selbst herausgefunden hat. **Pro Level eine
Datei**, benannt wie das Level (`probe.json` für das erste). Neue Level
bekommen eine eigene — nichts hier ist global.

## Warum das hier liegt und nicht im Bot

Der Bot ist ein Werkzeug und austauschbar. Was er **herausgefunden** hat,
ist es nicht: Dass ein Sprung nur in einem Fenster von vier Hundertstel
gelingt, bleibt wahr, auch wenn der Bot morgen anders entscheidet. Darum
gehört es in die Ablage und ins Repo, nicht in den Code.

Und es wächst: Jede Kampagne schreibt ihr Ergebnis dazu, mit Datum. Ob
eine Stelle nach einer Änderung leichter oder schwerer geworden ist,
steht damit in derselben Datei wie die Stelle selbst.

## Was drinsteht

| Feld | Bedeutung |
|---|---|
| `stellen` | Einzelne geprüfte Stellen, mit Erfolgsquote und **Fenster** |
| `fenster` | Der Bereich der Haltedauer, in dem der Sprung gelingt. **Das ist die eigentliche Zahl.** |
| `urteil` | `UNMÖGLICH` (ein Fehler), `SEHR ENG`, `ENG`, `BEQUEM` |
| `kostenBeiFehler` | Wie viele Kacheln ein Fehlschlag kostet — die Strecke zurück zum letzten Rettungspunkt |
| `durchlaeufe` | Ganze Läufe: wie weit, wie lange, wo gestorben, wo getroffen |

## Wie man es liest

**`UNMÖGLICH` ist ein Fehler, keine Schwierigkeit.** Keine einzige
Stellung kam durch — dann ist die Stelle nicht hart, sondern kaputt.

**Ein schmales Fenster ist eine Entwurfsentscheidung, keine Panne.** Vier
Hundertstel Spielraum heißt: Hier muss man es können. Das darf es geben —
aber man muss wissen, wo, und was ein Fehlschlag kostet. Eine enge Stelle
achtunddreißig Kacheln hinter dem letzten Rettungspunkt ist etwas anderes
als dieselbe Stelle drei Kacheln dahinter.

**Die zähesten Abschnitte eines Durchlaufs** zeigen, wo das Tempo
einbricht. Ein Abschnitt, der zehnmal so lange dauert wie seine Nachbarn,
ist entweder der Höhepunkt — oder eine Stelle, die man nicht liest.

## Was hier NICHT steht

Ob etwas Spaß macht. Das kann der Bot nicht messen, und er tut auch nicht
so. Er misst **Reibung**: wo es klemmt, wie eng es ist, was es kostet.
Was sich zäh anfühlt, obwohl es lösbar ist, findet weiter nur ein Mensch.

## Wie man es füttert

```bash
# Ergebnis einer Kampagne dazuschreiben
node werkzeug/bot-gedaechtnis.mjs probe stelle < ergebnis.json
# Ergebnis eines ganzen Durchlaufs dazuschreiben
node werkzeug/bot-gedaechtnis.mjs probe durchlauf < bericht.json
# Was wissen wir?
node werkzeug/bot-gedaechtnis.mjs probe lesen
```
