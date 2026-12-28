# 0065 — Schalter für Erwachsene unter dem Zahnrad, Spenden unter „i“

- **Status:** Angenommen
- **Datum:** 2026-12-28
- **Punkt 1 geändert durch:** [0066](0066-ein-schalter-online.md) (die Zeilen „Weiterspielen“ und „Online“ sind ein Schalter „Online“)
- **Ändert:** Punkt 7 von [0045](0045-hauptmenue-vor-der-levelauswahl.md) (was hinter der
  Elternschranke steht und wo sie liegt)
- **Hält fest an:** der Rechenaufgabe aus 0045 Punkt 6, den Schaltern „zuerst aus“ aus
  [0052](0052-weiterspielen-auf-anderen-geraeten.md) und [0058](0058-online-koop-eingabe-gleichlauf.md),
  den getrennten Spendenwegen aus [0003](0003-keine-werbung-sondern-spenden.md)
- **Betrifft:** `src/spiel/szene-menue.ts` (Seiten `einstellungen`, `ueber`, `erwachsene`,
  `spenden`), `werkzeug/menue-pruefen.mjs`, `werkzeug/profile-pruefen.mjs`,
  `werkzeug/weiterspielen-pruefen.mjs`

## Kontext

Die Elternschranke kam mit 0045 unter „i“ („Über das Spiel“), weil sie damals nur die Spendenwege
und den Link zum Quellcode schützte. Danach kamen dort nacheinander „Profile“ (0047),
„Weiterspielen“ (0052) und „Online“ (0058) dazu, ohne dass jemand den Ort neu entschieden hätte.
Am Ende lagen Schalter, die das Spiel verändern, unter einem Knopf, der „Information“ bedeutet.
Gesucht hat man sie beim Zahnrad: Die Frage „Wie schalte ich Online frei?“ führte beim Betreiber
dorthin, und selbst die Anleitung beschrieb den Weg zuerst falsch.

## Entscheidung

1. **Unter dem Zahnrad** stehen die Einstellungen wie bisher, darunter der Knopf **„Für
   Erwachsene“**. Er führt zur Rechenaufgabe und dann zu einer Seite mit je einer Zeile für
   „Profile“, „Weiterspielen“ und „Online“ – Knopf links, ein Satz rechts, was er tut. Darunter
   steht, was gerade über das Netz geht; ist alles aus, steht dort, dass das Spiel kein Internet
   braucht. Den Knopf gibt es nur, wenn dahinter etwas steht (ein Profil, ein Dienst oder ein
   Treff im Bau).
2. **Unter „i“** stehen Infos, Version, Dank und der Knopf **„Spenden“**. Er führt ebenfalls über
   die Rechenaufgabe zu den zwei Spendenwegen und dem Quellcode, weiter als „kommt bald“. Kinder
   landen nicht ohne Erwachsene auf einem Zahlweg.
3. **Falsch gerechnet** führt dorthin zurück, wo der Knopf war, mit dem Hinweis „Das war leider
   nicht richtig.“ und der Wahl auf dem Knopf. Esc und „Zurück“ gehen denselben Weg.
4. Die übrigen Zugänge zur Schranke bleiben, wo sie sind: „Ich spiele schon“, die gescannte
   Spielerkarte und der Schalter in der Bestenliste führen direkt zu ihrem Schalter.

## Begründung

- **Schalter gehören zu den Einstellungen.** Wer etwas ein- oder ausschalten will, sucht beim
  Zahnrad. Unter „i“ erwartet man Text, keine Schalter.
- **Eine Schranke je Zweck.** Die Spenden brauchen die Schranke aus einem anderen Grund
  (kein Zahlweg für Kinder) als die Schalter (keine Datenflüsse, die ein Kind einschaltet). Zwei
  Knöpfe mit klarem Wort sind leichter zu finden als eine Sammelseite.
- **Der Satz „sammelt keine Daten und braucht kein Internet“ stimmte nicht mehr,** sobald
  Weiterspielen oder Online an sind. Er steht jetzt auf der Seite mit den Schaltern und sagt,
  was gerade an ist.

## Verworfene Alternativen

- **Alles unter „i“ lassen und nur die Anleitung verbessern.** Behebt die Ursache nicht: Der
  Ort passt nicht zum Inhalt.
- **Spenden mit unter das Zahnrad.** Dann läge dort neben den Schaltern ein Spendenhinweis; 0045
  will Spendenhinweise an genau einer, ruhigen Stelle.
- **Eine Schranke für beides, mit einer Auswahlseite danach.** Ein Schritt mehr für jeden
  Erwachsenen, und die Seite wäre wieder eine Sammelstelle.

## Konsequenzen

- Erwachsene finden die Schalter beim Zahnrad, die Spendenwege bei den Infos.
- Wer den alten Weg kennt (i → Für Erwachsene), findet dort jetzt „Spenden“ und muss einmal
  umlernen.
- Die Prüfungen gehen den neuen Weg: `menue-pruefen.mjs` prüft beide Schranken (falsch und
  richtig, Esc zurück), `profile-pruefen.mjs` und `weiterspielen-pruefen.mjs` gehen über das
  Zahnrad.
