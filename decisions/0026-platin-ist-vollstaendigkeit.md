# ADR 0026 - Platin ist Vollständigkeit, nicht Menge

**Stand:** angenommen, 16.12.2026

## Lage

Der Spieler stellte eine Frage, die sich nachrechnen ließ:

> *„wieso kann ich eigentlich einen gold pokal erlangen, wenn ich weniger
> bälle wegtrete? Ich hinterfrage gerade also den nutzen der bälle, wenn
> ich doch auch ohne sie gold erreichen kann?"*

Nachgemessen im Level, ohne einen einzigen Ball zu treten:

| Quelle | Punkte |
|---|---|
| 8 Füchse à 4 | 32 |
| 2 Keiler à 12 | 24 |
| 3 gefundene Pokale | 28 |
| **ohne Bälle erreichbar** | **84** |
| Gold stand bei | 42 |

Gold war also **doppelt** erreichbar, ohne je einen Ball zu berühren.
Damit waren die Bälle für das Ergebnis bedeutungslos — und sie sind die
Hauptmechanik des Spiels.

Die Ursache ist nicht die Höhe einer Zahl, sondern die Bauart: **Ein
Zähler, mehrere Quellen.** Wenn alles in denselben Topf fließt, ist keine
Quelle notwendig.

## Entscheidung

**Erstens: Gold liegt über dem, was ohne Bälle erreichbar ist.**
Die Schwellen sind auf Bronze 26, Silber 58, Gold 90 gewachsen. Ohne
Bälle kommt man auf 84 — für Gold braucht man mindestens sechs. Das Tor
verlangt Bronze, also 26.

**Zweitens: Platin misst etwas anderes als die drei Metalle.**
Bronze, Silber und Gold sagen, *wie viel* man getan hat, und dafür gibt
es mehrere Wege — das soll so bleiben. Platin sagt, ob es **vollständig**
war: Es gibt es nur, wenn **jeder** Ball des Levels weggetreten wurde.
Damit haben die Bälle eine Aufgabe, die keine andere Quelle übernehmen
kann.

**Drittens: Platin ist nichts, das man sammelt — es ist etwas, das man
behält.** Die Platinmarke leuchtet von Beginn an und erlischt beim ersten
verlorenen Ball, sofort und endgültig für diesen Anlauf. Wer sie ausgehen
sieht, weiß, was es gekostet hat. Ein Neustart bringt sie zurück.

**Viertens: weniger Bälle.** 39 waren zu viele, um „alle" zu einem
sinnvollen Ziel zu machen. Es sind jetzt 26, und zwar die mit Risiko —
auf der Klappbrücke, auf dem fahrenden Kahn, auf den Seerosen, unter dem
Balken, oben zwischen den Füchsen. Die beiden ersten auf festem Boden
bleiben, damit man den Tritt lernt, bevor er etwas kostet.

## Folgen

* Die Rechnung oben steht als Tabelle in [`werte.ts`](../src/logik/werte.ts).
  **Wer eine Stelle ändert, rechnet sie neu** — sonst stimmt die Aussage
  „Gold geht nicht ohne Bälle" im nächsten Level nicht mehr.
* Platin braucht pro Level die Zahl seiner Bälle. Das ist eine
  Leveleigenschaft, keine globale Konstante.
* Ein verlorener Ball ist jetzt ein echter Verlust. Das gibt dem
  Anrempeln ([ADR 0027](0027-gegner-die-reagieren.md)) sein Gewicht.
