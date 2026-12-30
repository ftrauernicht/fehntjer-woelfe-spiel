# 0093 — Soden und Lore im Moor: Boden, der nachgibt, und eine Bahn darüber

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Setzt um:** Level 8 „Im Moor“ aus dem [Entwurf](../plaene/2026-12-30-moor.md), Idee „Boden, der nachgibt“ freigegeben am 30.12.2026
- **Betrifft:** `src/logik/moor.ts`, `src/logik/moor-zier.ts`, `src/logik/level-moor.ts`, `src/logik/auflage.ts`, `src/spiel/moor.ts`, `src/spiel/moorwasser.ts`, `src/spiel/meer.ts`, `src/spiel/szene-probe.ts`, Spielstand, `level-liste.ts` (`tipp`, Kulisse `eversmeer`), `kunst/moor.mjs`, `kunst/moor-kulisse.mjs`, `kunst/hintergrund.mjs`, `werkzeug/moor-pruefen.mjs`

## Kontext

Level 8 spielt am Ewigen Meer bei Eversmeer, auf dem Bohlenweg durchs Hochmoor. Neu soll dort Boden sein,
der nachgibt: Polster aus Torfmoos, die einsinken, solange man darauf steht, und eine Lore der Moorbahn,
die über die weichen Stellen fährt. Beides muss für Kinder von 6 bis 10 Jahren lesbar und nicht gemein
sein und so wiederholbar, dass Lerner, Bestenliste und Prüfdienst denselben Lauf zweimal gleich rechnen
(ADR 0050). Kein Tier kommt zu Schaden. Dazu war offen, ob Nebelbänke über dem Moor auf dem alten Tablet
(2 GB, Mali-T830, WebGL1) bezahlbar sind.

## Entscheidung

1. **Eine Sode ist ein Träger, der unter Last sinkt.** `SODEN` (linke Kante in Kacheln) sind zwei Kacheln
   breite Polster auf der Bodenzeile mitten im Moorwasser. Steht ein Wolf darauf, sinkt sie mit 12 Pixeln
   je Sekunde (`SODE_SINKT`), sonst steigt sie mit 24 wieder bis zur alten Höhe (`SODE_STEIGT`). Der Wolf
   fährt mit nach unten wie auf jedem Träger (`nehmen`, wie das Tretboot am Timmeler Meer).
2. **Einsinken ist ein Sturz ins Wasser, ohne eigene Regel.** Die Wassergrenze des Spiels liegt bei
   `WASSER_UNTER_KANTE + WASSER_TIEFE` (30 Pixel) unter der Lauflinie. Sinkt eine Sode so tief, steht der
   Wolf im Wasser, und `imWasser` tut, was es überall tut: zurück zum Rettungspunkt, kein Extra-Strafpunkt.
   Auf einer frischen Sode dauert das 2,5 Sekunden (`sodeFrist`), genug, um es zu sehen und weiterzugehen.
   Ganz unten (ab 34 Pixeln) trägt die Sode nichts mehr. Ist man herunter, ist sie nach 1,7 Sekunden
   wieder ganz oben.
3. **Man sieht es, bevor es passiert.** Unter Last wackelt das Polster, je tiefer, desto stärker; Blasen
   steigen, ab der Hälfte zieht ein Ring übers Wasser. An beiden Enden steht ein Grasbüschel hoch, damit
   die Sode auch halb untergetaucht noch zu erkennen ist. Vor der ersten Sodenstelle steht das Schild
   „Weich!“, der Auftrag sagt „Lauf einfach weiter“. Das Wackeln dreht nur ein Zierbild; der Körper, auf
   dem Bälle und Wölfe liegen, dreht sich nie (sonst rollten Bälle nach einem geladenen Stand anders).
4. **Die Lore ist die Jolle auf Schienen.** `LOREN` (`von`, `bis`) fahren mit `schiffSchritt` aus dem
   Hafen (ADR 0050): besetzt hinüber, leer nach 0,8 s zurück zum Nächsten, vier Kacheln je Sekunde. Mit
   drei dauerte die lange Fahrt fast fünf Sekunden; so lange stillzustehen hielt der Lerner nicht aus, er
   lief los und vorn hinunter, und ein Kind täte es auch. Mit vier sind es knapp vier Sekunden. Wer
   darauf steht, fährt mit; wer abspringt, behält ihren Schwung bis zur Landung (wie vom Tretboot). Ein
   Gleis mit Prellböcken liegt auf der Wasserlinie, davor steht das Schild „Moorbahn“. Die Lore ist eine
   grüne Kastenlore wie in den Torfwerken, ohne Lok.
5. **Alles ist Zustand im Spielstand.** `MoorStand` (Tiefe jeder Sode, Lage und Tempo jeder Lore, Schwung
   je Wolf) steht im Spielstand wie `MeerStand`. `src/logik/moor.ts` rechnet nur mit `+ − × ÷`,
   `Math.min` und `max`; `src/spiel/moor.ts` steht in der Liste von `gleich-rechnen-pruefen.mjs`. Andere
   Level sind unberührt: Ohne `SODEN` und `LOREN` gibt es kein `Moor`-Objekt.
6. **Das Wasser des Timmeler Meers ist jetzt ein eigener Baustein** (`src/spiel/moorwasser.ts`): Bänder,
   Spiegelung, Wellen und Glanz. Meer und Moor benutzen ihn beide; am Meer ändert sich nichts.
7. **Bauregeln, die `werkzeug/moor-pruefen.mjs` nachrechnet** (läuft in `npm run level:pruefen`): Frist bis
   nasse Pfoten mindestens 2 s, in 1/60-s-Schritten nachgerechnet; jede Sode ganz in einer weichen Stelle;
   von Stand zu Stand höchstens 2,5 Kacheln, neben einer Sode mindestens eine halbe; vor jeder Stelle ein
   Rettungspunkt an Land; kein Gegner darüber, in den zwei Kacheln Ufer davor oder in den drei Kacheln
   an der Landung dahinter; jede Lore fährt bündig
   von Ufer zu Ufer und nur über eine Stelle, die breiter ist als der weiteste Sprung; kein Ball auf einer
   Sode.
8. **Keine Nebelbänke.** Eine halbdurchsichtige Nebelebene über dem Bild hieße auf dem Mali-T830 eine
   zusätzliche volle Bildfläche Überzeichnen in jedem Bild, und bewegter Nebel dazu ein Shader oder viele
   Sprites. Das alte Tablet ist an der Füllrate begrenzt; genau dort würde es eng. Der Dunst über dem Moor
   ist stattdessen in die Landschaft `eversmeer` gemalt (heller Verlauf über dem Horizont und über der
   mittleren Ebene): Er kostet im Spiel nichts, weil er in Bildern steckt, die ohnehin gezeichnet werden.
   Nachgemessen ohne Grafikkarte (Software-Zeichnen, Prozessor sechsfach gebremst, 1280×800): an den
   Stellen mit viel Wasser im Moor 23 bis 28 Bilder je Sekunde, am Timmeler Meer 24 bis 25.
9. **Am Ort gesehen, neu gezeichnet:** Bohlen ohne Geländer, Lattenbrüstung, Tafel ohne Schrift und
   türkises Fernglas an der Plattform, Pfahlreihen und Torfschollen im See, Torfhaufen zum Trocknen,
   Moorfrösche (einige blau wie im April), Wollgras, Heide, Sonnentau. Die Plattform steht im Spiel auf
   Pfählen und hat ein Dach, damit es eine zweite Ebene und ein Versteck gibt; am See liegt sie auf
   Steghöhe. Kraniche ziehen nur hoch oben vorbei; am See selbst sind sie nicht belegt.

## Verworfene Alternativen

- **Eine eigene Regel „eingesunken“** mit eigenem Zurücksetzen. Zwei Arten, nass zu werden, die gleich
  aussehen, aber anders zählen, kann ein Kind nicht auseinanderhalten. Das Wasser bleibt eine Regel.
- **Soden, die nach einer festen Zeit wegbrechen** (wie bröckelnde Plattformen in anderen Spielen). Eine
  Uhr, die man nicht sieht, ist gemein. Hier sieht man die Tiefe, und wer heruntergeht, bekommt sie zurück.
- **Soden, die nicht wieder auftauchen.** Wer zurück muss oder vom Rettungspunkt neu anläuft, stünde vor
  offenem Wasser.
- **Eine Lore, die man anschieben muss.** Eine zweite Bedienung für Sechsjährige; die Jolle zeigt, dass
  Aufspringen und Mitfahren reicht.
- **Nebel als eigene Ebene** (siehe Punkt 8).

## Konsequenzen

- Ein neues Level-Merkmal mit Prüfwerkzeug; neue Level mit Soden oder Loren bekommen die Regeln von selbst.
- Der Lerner braucht keine neuen Zustände: Eine sinkende Sode senkt den Wolf, und seine Zelle (`x`, `y`)
  unterscheidet sich damit schon. Gleichheit mit und ohne Bild zeigt `zeichnen-pruefen`.
- Ein Bestweg muss die Soden mitnehmen: Wer zu lange wartet, wird nass. Das lernt der Lerner wie jede
  andere Stelle.
- Eine kleine Lok vor der Lore und ein Ausblick aufs Fehn am Levelende sind mögliche spätere Ergänzungen.
