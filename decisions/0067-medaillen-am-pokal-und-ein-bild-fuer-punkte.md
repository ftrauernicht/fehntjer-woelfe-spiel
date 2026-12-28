# 0067 — Medaillen am Pokal, der Pokal im Metall, Platin funkelt; eine goldene Medaille ist das Bild für Punkte

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Ändert:** die Pokalanzeige oben links aus [0026](0026-platin-ist-vollstaendigkeit.md) und
  [0032](0032-das-tor-verlangt-baelle.md) (drei Striche und der weiße Platinpunkt), den Pokal mit
  Platinpunkt auf den Kacheln der Levelauswahl ([0034](0034-levelauswahl-und-fortschritt.md)) und
  den Ball am Kontostand des Fanshops ([0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md))
- **Hält fest an:** den Marken auf den Dritteln (`fuellstand()`), Platin erst am Tor entschieden
  (0026), Punkten nur allein gespielt (0048), den Debugzeilen (F3)
- **Betrifft:** `src/spiel/pokal-anzeige.ts`, `src/spiel/punkte-bild.ts`,
  `src/logik/metallfarbe.ts`, `src/spiel/szene-probe.ts`, `src/spiel/szene-auswahl.ts`,
  `src/spiel/szene-fanshop.ts`, `src/spiel/spielstand.ts`, `werkzeug/auswahl-pruefen.mjs`,
  `werkzeug/fanshop-laden-pruefen.mjs`, `werkzeug/zuzweit-pruefen.mjs`

## Kontext

Oben links füllte sich ein grauer Pokal golden von unten. Links daneben standen drei kurze
Striche in Bronze, Silber und Gold auf den Dritteln, darüber ein weißer Punkt für Platin, der
leuchtete, solange kein Ball verloren war. Testspieler verstanden weder die Striche noch den
Punkt. Eine Beschriftung wollte der Betreiber nicht: Kinder ab sieben lesen im Spiel nicht, und
ein weiterer Hilfetext löst es nicht.

Die Punkte für den Fanshop waren nur im Laden zu sehen, als „N Punkte“ neben einem **Ball**. Im
Spiel steht neben Punkten ein **Pokal** („Fürs Stadion“). Zwei Bilder für scheinbar dasselbe
verwirrten; woher die Punkte kommen, war nirgends zu sehen. Verdient werden sie für Medaillen
eines Levels, für jedes Mal durchs Tor und für Meilensteine (`logik/fanshop.ts`).

Töne hat das Spiel nicht: Es gibt keine Tonausgabe, keine Tondateien und keinen Schalter dafür.

## Entscheidung

1. **Medaillen statt Striche.** An jeder Marke links am Pokal hängt eine kleine Medaille mit
   Band, in Code gezeichnet (Phaser-Graphics, `spiel/punkte-bild.ts`): zuerst grau und hohl,
   beim Erreichen in ihrem Metall, mit einem kurzen Hüpfer.
2. **Der Pokal füllt sich im Metall.** Bronzefarben bis Silber, silbern bis Gold, dann golden.
   Es bleibt die Zeichnung `pokal-gold`; Bronze und Silber werden beim Start einmal aus ihr
   gerechnet (`logik/metallfarbe.ts`): Nur goldene Bildpunkte bekommen über ihre Helligkeit einen
   Ton aus dem Verlauf des Metalls, Kontur, Sockel und Schild bleiben.
3. **„Bronze!“, „Silber!“, „Gold!“** stehen beim Erreichen 1,6 Sekunden groß im oberen Drittel,
   mit der Medaille davor, über dem Kasten mit dem Auftrag. Einen Ton gibt es dazu nicht.
4. **Platin funkelt.** Solange kein Ball verloren ist, blitzen vier Funken nacheinander am Pokal
   auf. Beim ersten verlorenen Ball blitzen sie noch einmal auf, werden grau, fallen und gehen aus.
5. **Eine goldene Medaille ist das Bild für Punkte**, überall: im Fanshop am Kontostand, an
   jedem Preis (halb durchsichtig, wenn er zu hoch ist) und auf „Kaufen“. Der Ball ist dort weg.
6. **Punkte am Levelende.** Allein gespielt steigt am Ziel „+N“ mit der Medaille am Wolf auf,
   fliegt im Bogen in einen Zähler oben in der Mitte, und der zählt vom alten zum neuen Stand.
   Zu zweit und nach einem Lauf des Bots gibt es keine Punkte und keinen Flug.
   Bei einem Treffer fallen die verlorenen Punkte (ADR 0069) aus dem Umriss des Pokals, in der
   Farbe der Füllung: aus einem silbernen Pokal silberne Tropfen. Das Kartenfach liegt darunter.
7. **Medaillenplätze auf den Kacheln.** Jede Saison-Kachel der Levelauswahl zeigt vier Plätze,
   Bronze bis Platin: erreicht farbig, offen grau. Die Platin-Medaille trägt einen Funken wie der
   Pokal im Spiel. Koop-Kacheln und Probebühnen behalten den grauen Pokal; sie merken sich kein
   Ergebnis und bringen keine Punkte.
8. **Für weitere Stellen** zeichnet `punkteBild()` in `spiel/punkte-bild.ts` Medaille und Zahl,
   zum Hochzählen mit `zahl.setText()` und `neuMitte()`. Die Fanshop-Kachel im Hauptmenü bleibt
   in diesem Schritt, wie sie ist.

## Begründung

- **Medaillen kennt jedes Kind,** Striche auf einer Skala nicht. Die Medaille an der Marke
  verbindet „so hoch muss es“ mit „das bekommst du“, und das Aufleuchten im Moment des Erreichens
  sagt es ohne Wort.
- **Der Pokal im Metall** zeigt den Stand auch dann, wenn man nicht auf die Medaillen schaut.
  Eine eigene Zeichnung je Metall ginge nicht: `pokal-bronze` und `pokal-silber` haben andere
  Formen und Höhen, die Anzeige spränge an jeder Marke in eine andere Gestalt. Tönen mit `setTint`
  multipliziert, und aus Gelb wird durch Multiplizieren kein Silber.
- **Funkeln statt Punkt:** Platin hat man von Anfang an und behält es, solange kein Ball verloren
  geht (0026). Ein Funkeln, das ausgeht, zeigt genau das.
- **Medaille für Punkte, weil Punkte für Medaillen kommen.** Die Levelauswahl zeigt dieselben
  Medaillen als Plätze; wer graue sieht, weiß, wo es noch Punkte gibt. Der Ball ist im Spiel ein
  Hindernis, das man wegtritt (0018), kein Zahlungsmittel.
- **Nach der Spieluhr, ohne Tweens.** Alles bewegt sich nach `uhr` in `update()`, nach dem
  Rechenschritt, und liest nur den Stand. Phaser-Tweens laufen nach Wanduhr; die
  Bestweg-Prüfung warnt bei jedem laufenden Tween (`spiel/bot-folge.ts`).

## Verworfene Alternativen

- **Beschriftung („Bronze“, „Silber“, „Gold“, „Platin“ an den Marken).** Vom Betreiber
  ausgeschlossen, und die Wörter lesen Kinder im Spiel nicht.
- **Die drei Pokale aus dem Atlas als Füllung.** Andere Umrisse, siehe Begründung.
- **Ein Ton beim Erreichen.** Das Spiel hat keine Tonausgabe; eine einzuführen ist eine eigene
  Entscheidung (Lautstärke, Schalter, Laden der Dateien) und gehört nicht in diesen Schritt.
- **Der Pokal als Bild für Punkte.** Im Spiel heißt „Pokal“ der Füllstand aus getretenen Bällen
  („Fürs Stadion“); dieselben Pokale als Währung hätten zwei Bedeutungen für ein Bild.
- **Ein Hinweistext im Laden, woher Punkte kommen.** Ausdrücklich nicht gewünscht; der Flug am
  Ziel zeigt es.

## Konsequenzen

- Die Anzeige oben links ist etwas größer (Pokal 1,4 statt 1,1 der Kulisse); Karten und „Fürs
  Stadion“ rücken entsprechend tiefer. Zu zweit ist es ein Pokal für beide, wie vorher.
- Die Szene hat zwei neue Felder (`pokalSchau`, `punkteFlug`), im Spielstand als reine Anzeige
  geführt; `platinMarke` und `pokalVoll` sind weg. Spiellogik, Physik und Bestwege sind
  unverändert (probe, wieke und meer je zweimal GLEICH und geschafft).
- Neue Prüfungen: Medaillen nach dem Ziel und „+22“ im Zähler (`auswahl-pruefen.mjs`),
  Medaillenplätze auf den Kacheln (ebenda), Medaille statt Ball im Laden
  (`fanshop-laden-pruefen.mjs`), kein Flug und alle Medaillen zu zweit (`zuzweit-pruefen.mjs`).
- Offen: Die Fanshop-Kachel im Hauptmenü zeigt weiter einen Ball; sie kann `punkteBild()`
  übernehmen. „Fürs Stadion“ zeigt für den Füllstand weiter den kleinen Bronzepokal.
