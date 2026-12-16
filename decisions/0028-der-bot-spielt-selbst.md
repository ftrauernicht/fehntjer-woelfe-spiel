# 0028 — Der Bot spielt selbst, und was er lernt, bleibt

**Stand:** angenommen · 16.12.2026

## Lage

Bisher wurde das Spiel geprüft, indem gemessen wurde: schwebt etwas, ist
etwas erreichbar, stimmt die Blickrichtung. Das findet alles, was man an
einem stehenden Bild sehen kann — und nichts, was erst beim Spielen
auffällt. Ob eine Stelle zäh ist, ob man zehnmal dieselben vierzig
Kacheln wiederholt, ob der naheliegende Sprung der tödliche ist: davon
sagt keine Standmessung etwas.

Und es kommen weitere Level. Jedes von Hand durchzuspielen, bis es sitzt,
skaliert nicht — und enge Level, die das Können wirklich ausreizen, kann
man ohne Zahlen gar nicht entwerfen.

## Entscheidung

**Ein Bot spielt das Spiel über dieselben Tasten wie ein Mensch, und was
er herausfindet, wird pro Level abgelegt.**

Drei Teile, bewusst getrennt:

1. **`src/logik/bot.ts`** — die Entscheidung. Kennt kein Phaser und kein
   Level. Bekommt eine Lage, gibt Tastendrücke zurück. Absichtlich
   schlicht: Wo *er* sich schwertut, ist die Stelle schwer zu lesen.
2. **`src/spiel/bot-anschluss.ts`** — liest die Lage aus der Szene,
   füttert die Tasten, schreibt mit und fährt Kampagnen.
3. **`probe/<level>.json`** — was dabei herauskam. Pro Level eine Datei.

Angeschlossen wird er an **genau einer Naht**: `gedrueckt()` in der
Szene, die einzige Stelle, an der das Spiel nach einer Taste fragt. Das
Spiel merkt den Unterschied nicht — und nur deshalb gilt, was der Bot
findet, auch für einen Menschen.

## Was „lernen" hier heißt

Nicht ein Netz, das trainiert wird. Sondern: **dieselbe Stelle oft genug
mit verschiedenen Stellschrauben anfahren, bis man ein Fenster hat.**

| Ergebnis | Bedeutung |
|---|---|
| keine Stellung kommt durch | **Fehler.** Die Stelle ist nicht schwer, sie ist kaputt. |
| schmales Fenster | **Eng.** Eine Zahl, mit der man entwerfen kann. |
| breites Fenster | Bequem. |

„Fühlt sich schwer an" lässt sich nicht bauen. „Gelingt nur zwischen 0,18
und 0,26 Sekunden Haltedauer" schon. Das ist der ganze Punkt.

## Gemessen wird Spielzeit, nie Wanduhrzeit

Beim ersten Versuch kam „UNMÖGLICH — keine Stellung kam durch" heraus.
Das Urteil war falsch: Das Browserfenster wurde gerade nicht gemalt und
rechnete **ein Bild je Sekunde**. Gemessen wurde der Bildtakt, nicht das
Level — und das Ergebnis sah aus wie ein Befund.

Daraus folgt zweierlei, und beides ist bindend:

- **Der Schnelllauf treibt die Szene selbst**, Schritt für Schritt, statt
  auf Bilder zu warten. Er läuft dabei rund achtmal so schnell wie
  Echtzeit, was Kampagnen mit Dutzenden Versuchen erst praktikabel macht.
- **Jede Messung prüft sich selbst.** Lief das Spiel langsamer als halbes
  Tempo, lautet das Urteil `MESSUNG UNGÜLTIG` und nichts davon kommt ins
  Gedächtnis.

Echtzeit bleibt — aber nur zum **Zusehen**, nicht zum Messen.

## Was der Bot nicht kann

Er misst **Reibung**, nicht Spaß: wo es klemmt, wie eng es ist, was ein
Fehlschlag kostet. Ob eine Stelle sich gut anfühlt, obwohl sie lösbar
ist, findet weiter nur ein Mensch. Der Bot verkürzt den Weg dorthin, er
ersetzt ihn nicht.

## Folgen

- Ein neues Level bekommt eine eigene Datei unter `probe/`. Nichts ist
  global, nichts muss von Hand übertragen werden.
- Gegner lassen sich künftig gegen Zahlen entwerfen statt gegen Gefühl:
  wie viel Zeit zwischen Wurf und Treffer bleibt, wie oft eine Verfolgung
  in eine Sackgasse führt.
- Wer eine Stelle ändert, fährt die Kampagne erneut. Das Gedächtnis hält
  den Verlauf, also sieht man, ob es leichter oder schwerer geworden ist.
