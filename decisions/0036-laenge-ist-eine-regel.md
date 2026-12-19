# 0036 — Die Länge eines Levels ist eine gemessene Regel

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Baut auf:** [0032](0032-das-tor-verlangt-baelle.md), [0033](0033-level-sind-austauschbar.md), [0035](0035-schraegen-und-die-obere-ebene.md)
- **Betrifft:** `werkzeug/level-pruefen.mjs`, beide Level, `werkzeug/lerner.mjs`

## Anlass

Vorgabe des Eigentümers: Alle Level ungefähr gleich lang, „immer einige Minuten“, machbar,
aber nicht einfach zum Durchlaufen, „das hier ist kein Dark Souls“. Gemessen waren die
besten Platin-Wege 57 s („Durchs Fehn“) und 43 s („An der Wieke“).

## Entscheidung

1. **Gemessen wird der Platin-Weg des Sammlers:** alle Bälle, durchs Tor. Er soll **90 bis
   120 Sekunden** Spielzeit dauern. Wer das Level zum ersten Mal spielt, braucht ein
   Mehrfaches davon; wie viel genau, zeigen erst Mitschnitte echter Spieler.
2. **`level:pruefen` hält den Bau an, wenn die Zeit danebenliegt.** Es zählt nur ein Weg,
   dessen Prüfsumme zu den heutigen Leveldaten passt. Fehlt er, steht dort „nicht
   gemessen“ und der Bau läuft weiter: Ein Level im Entstehen hat noch keinen.
3. **Verlängert wird mit Neuem, nicht mit Strecke.** Jeder Abschnitt hat eine Aufgabe, die
   es davor so nicht gab: Torfhafen (warten können), Hochmoor (zwei Wege übereinander),
   Brückenkette (Takt), Zwillingsmühlen (von Flügel zu Flügel).
4. **Neues kommt vor das Stadion,** nicht in die Mitte. So bleibt gültig, was der Lerner
   über den vorderen Teil weiß.

## Nachweis

| Level | Vorher | Nach dem ersten Umbau | Jetzt |
|---|---|---|---|
| Durchs Fehn | 310 Kacheln, 57 s: **rot** | – | 504 Kacheln, 43 von 43 Bällen, 93 s: grün |
| An der Wieke | 206 Kacheln, 43 s: **rot** | 366 Kacheln, 33 von 33, 79,5 s: **zu kurz** | 434 Kacheln, 39 von 39, 92 s: grün |

Der mittlere Stand ist der eigentliche Beleg: Das Level war schon um drei Viertel länger
und sah fertig aus. Dass zehn Sekunden fehlten, zeigte erst die gemessene Zeit.

Beide Level liegen am unteren Rand. Findet der Lerner später einen kürzeren Platin-Weg,
kann die Regel ohne Änderung am Level rot werden.

**Der Lerner musste dafür mitwachsen.** Sein Gewicht rechnete im Verhältnis zur
Levellänge, die vordersten Zellen bekamen in einem langen Level fast keine Versuche mehr.
Seit die Hälfte der Ziehungen nach vorn geht, kam er in unter 1 000 Versuchen von Kachel
350 auf 377; davor waren es in rund 6 000 Versuchen vier Kacheln (346 auf 350).

## Verworfen

- **Länge in Kacheln.** Sechzehn Kacheln mit einem Kahn dauern länger als vierzig Kacheln
  Wiese. Kacheln messen Papier, nicht Spiel.
- **Die Zeit des Durchkommers.** Er lässt liegen, was abseits liegt. Ein Level mit
  Verstecken sähe genauso kurz aus wie eines ohne.

## Folgen

- Ein neues Level braucht vor dem Zusammenführen einen Lauf des Sammlers.
- Die Ballmaske des Lerners rechnet statt mit Bitoperationen und trägt 53 Bälle. Mit
  32 Bit wäre ein Level ab dem 32. Ball still falsch gelernt worden.
- Die Lernkarte richtet ihren Ausschnitt nach `OBEN` und zeichnet Mühlen und Dächer.
- Wird ein Level ab einer Stelle umgebaut, hilft `--vergessen-ab <kachel>`: Was davor
  gelernt ist, bleibt, der Rest wird neu gesucht. `--pruefen-alle` spielte dafür einmal
  1 388 Wege nach und bestätigte in elf Minuten nur 20 Zellen.
