# 0106 — Eltern-PIN statt Zahl-Aufgabe, wo Eltern sie festlegen

- **Status:** Angenommen
- **Datum:** 2027-01-01
- **Ergänzt:** [0074](0074-elternschranke-zahl-als-wort.md) (die Zahl als Wort bleibt die Schranke ohne PIN und der Weg bei „PIN vergessen?“)
- **Betrifft:** `src/logik/eltern-pin.ts` (neu), `src/spiel/elternschranke.ts`, `src/spiel/szene-menue.ts` (Schranke, Seiten „Eltern-PIN“, „Neue Eltern-PIN“, „PIN vergessen“, Zeile unter „Für Erwachsene“, Schritt „Eltern-PIN festlegen?“ der Ersteinrichtung), `src/spiel/szene-quiz.ts` (Schranke vor der Klassenwahl), `src/datenschutz.html` (Gerätespeicher), `werkzeug/menue-pruefen.mjs`, `werkzeug/ersteinrichtung-pruefen.mjs`, `werkzeug/fehlerbericht-pruefen.mjs`, `docs/spielen.md`, `docs/dateien.md`, README

## Kontext

In der Testrunde vom 01.01.2027 hielt die Elternschranke (ADR 0074) die Persona „10 Jahre“ nicht
auf. Das war eine Einschätzung, nicht mit einem echten Kind gemessen, aber eine naheliegende:
Zahlwörter wie „zweitausendachthundertneunundsiebzig“ lesen und schreiben Kinder in der vierten
Klasse im Unterricht. Die Zahl als Wort hält Kinder auf, die noch nicht flüssig lesen. Ein Kind
von zehn bis zwölf Jahren, das gut liest, hält sie nicht zuverlässig auf, und mit Übung auch
jüngere nicht: Die Aufgabe ist jedes Mal dieselbe Art von Aufgabe.

Gefordert war eine Schranke, die Kinder bis etwa zwölf zuverlässig aufhält, Erwachsene in etwa
zehn Sekunden durchlässt, keine andere Lesefähigkeit voraussetzt als die Zahl-Aufgabe, und die
mit Finger, Maus, Tastatur und Controller geht.

Was die großen Stores verlangen (nachgelesen am 01.01.2027):

- **Apple**, App Store Review Guidelines 1.3 (Kids Category) und die Seite für Entwickler von
  Kinder-Apps: Vor Links nach außen, Käufen und Ähnlichem steht ein „parental gate“. Es soll eine
  Aufgabe für Erwachsene sein („adult-level task“), die ein Kind nicht ohne Weiteres löst. Eine
  bestimmte Art von Aufgabe schreibt Apple nicht vor.
- **Google Play**, Richtlinie für Apps für Familien: Eine „Aktion eines Erwachsenen“ ist ein
  Mechanismus, der prüft, dass kein Kind am Gerät ist. Als Beispiele nennt Google eine
  Eltern-PIN, ein Passwort, das Geburtsdatum, eine E-Mail-Bestätigung, einen Ausweis, eine
  Kreditkarte oder die Sozialversicherungsnummer.

Rechenaufgaben und Zahlwörter erfüllen Apples Wortlaut, solange sie schwer genug sind. Dass sie
ein älteres Kind löst, liegt in der Natur jeder Aufgabe, deren Lösung man ablesen oder ausrechnen
kann. Aufhalten kann ein Kind, das gut liest und rechnet, nur etwas, das es nicht weiß. Von
Googles Beispielen kommt ohne Konto, Server und persönliche Daten nur die PIN in Frage: Das Spiel
hat keine Anmeldung und speichert keine echten Namen, Geburtsdaten oder Adressen (ADR 0047, 0066).

## Entscheidung

1. **Eltern können eine PIN festlegen.** Vier Ziffern, unter „Für Erwachsene“ in einer eigenen
   Zeile „Eltern-PIN“ und gleich beim ersten Start in der Ersteinrichtung (ADR 0092). Festlegen
   heißt: zweimal dieselben vier Ziffern. Die PIN darf mit 0 anfangen. Ändern und Löschen gehen
   auf derselben Seite, die hinter der Schranke liegt.
2. **Mit PIN fragt die Schranke die PIN statt der Zahl-Aufgabe**, überall: Einstellungen, „Für
   Erwachsene“ aus Fanshop, Levelmaker, Markt, Bestenliste und zu zweit, Ersteinrichtung und die
   Klassenwahl im Bonus-Quiz. Die Ziffern erscheinen als Punkte. Bedienung wie bei der Zahl: die
   Ziffernfelder mit Finger oder Maus, Ziffern und Enter auf der Tastatur, Pfeile und A am
   Controller.
3. **Ohne PIN bleibt die Zahl als Wort** (ADR 0074). Wer keine PIN festlegt, merkt nichts von
   dieser Entscheidung.
4. **Wartezeit nach drei falschen Versuchen.** Danach eine Minute, jeder weitere falsche Versuch
   verdoppelt sie, höchstens 15 Minuten. Während der Wartezeit zählt auch die richtige PIN nicht.
   Die Schranke zeigt, ab wann es wieder geht („Zu oft falsch. Neuer Versuch ab 16:21 Uhr.“).
   Eine richtige PIN setzt die Fehler zurück. Höchstens 15 Minuten, weil ein Kind, das wild
   tippt, sonst die Eltern für Stunden aussperren würde.
5. **„PIN vergessen?“** steht an der Schranke. Es führt zur Zahl-Aufgabe; wer sie löst, sieht:
   Die PIN wird in 24 Stunden gelöscht, bis dahin gilt sie weiter, und wer sie vorher richtig
   eingibt, behält sie. Nach dem Löschen gilt wieder die Zahl-Aufgabe, und unter „Für
   Erwachsene“ steht, wann die PIN gelöscht wurde. Ein Kind, das die Zahl löst, kommt so nicht
   sofort hinein, und die Eltern sehen danach, dass jemand „vergessen“ gemeldet hat. Die
   Klassenwahl im Bonus-Quiz bietet „PIN vergessen?“ nicht an und verweist aufs Menü.
6. **Nur auf diesem Gerät.** Gespeichert unter `fehntjer-woelfe:eltern-pin`, nicht im Profil und
   nicht im Abgleich: Die PIN gehört zum Gerät, nicht zum Kind, und geht nie ins Internet. Sie
   liegt im Klartext im Speicher des Browsers. Wer dort hineinsehen kann, braucht die Schranke
   nicht, sondern kann den Speicher auch gleich löschen; ein Hash schützt hier vor nichts.
7. Die Regel (Prüfen, Wartezeit, Vergessen, strenges Lesen) liegt ohne Phaser in
   `src/logik/eltern-pin.ts` (ADR 0050); Verdoppeln ohne `**` (gleich-rechnen-pruefen).

## Verworfene Alternativen

- **Schwerere Rechenaufgaben** (zweistellig mal zweistellig, Brüche): halten Erwachsene länger auf
  als zehn Sekunden und ein rechenstarkes Kind trotzdem nicht. Bereits in 0074 verworfen.
- **Aufgaben, die Lesen in Sätzen verlangen** („Tippe die zweite Zahl von links …“): setzen mehr
  Lesen voraus als heute und sind für Eltern, die nicht gut Deutsch lesen, eine neue Hürde.
- **Gesten** (zwei Finger drei Sekunden halten, Wischen in einer Richtung): gehen nicht mit Maus,
  Tastatur und Controller, und Kinder lernen sie schnell voneinander.
- **Geburtsjahr eingeben:** Jedes Kind kennt ein Jahr, das passt, und das Spiel würde ein
  persönliches Datum abfragen.
- **PIN als Pflicht:** Die Schranke soll ohne Vorbereitung gehen, etwa bei Großeltern oder im
  Verein. Wer die PIN nicht braucht, lässt sie weg.
- **„PIN vergessen?“ sofort mit der Zahl-Aufgabe:** Dann wäre die PIN nicht sicherer als die Zahl.
- **Zurücksetzen über eine E-Mail:** braucht ein Konto und einen Server, das Spiel hat beides nicht.
- **Wartezeit ohne Obergrenze:** sperrt die Eltern aus, nachdem ein Kind eine Weile getippt hat.

## Konsequenzen

- Mit PIN hält die Schranke auch ältere Kinder auf, solange sie die PIN nicht kennen. Eltern
  brauchen dann etwa drei Sekunden statt zehn.
- Die Elternseite der Ersteinrichtung hat eine Zeile mehr (seit dem Nachtrag unten nicht mehr: dort
  ein eigener Schritt). Mit allen fünf Zeilen (Online, Klasse,
  Fehlerberichte, Als App, Eltern-PIN) wird ihre Tafel höher, ebenso „Für Erwachsene“ mit sieben
  Zeilen; beide enden über der Tastenzeile. Die Werkzeuge prüfen gegen die Tafel, die die Seite
  gerade zeigt (`tafelMass` der Menüszene).
- Wer den Speicher des Browsers löscht, löscht die PIN mit, wie alle anderen Einstellungen.
- Eine PIN, die das Kind kennt (etwa die des Handys), schützt nicht. Die Seite sagt deshalb:
  „Vier Ziffern, die Ihr Kind nicht kennt.“
- In der nächsten Testrunde beobachten: Legen Eltern die PIN an? Wie oft wird „vergessen“ gemeldet?

## Nachtrag 01.01.2027: Die Ersteinrichtung bietet die PIN aktiv an

Entscheidung des Betreibers nach der ersten Fassung:

1. **Ein eigener kurzer Schritt statt einer Zeile.** Nach „Fertig“ auf der Elternseite der
   Ersteinrichtung (und nach Esc dort) fragt eine Seite „Eltern-PIN festlegen?“: „Dann kommt in den
   Bereich für Erwachsene nur, wer die PIN kennt. Das ist sicherer als die Zahl-Aufgabe.“ Darunter
   klein: „Sie gilt nur für dieses Gerät und verlässt es nie.“ Zwei Knöpfe: „Später“ und
   „Festlegen“, vorgewählt „Festlegen“. Die Zeile „Eltern-PIN“ auf der Elternseite der Einrichtung
   entfällt; die Seite hat wieder höchstens vier Zeilen (Online, Klasse, Fehlerberichte, Als App).
2. **„Später“ geht ohne PIN weiter** zu „Alles fertig!“, Esc ebenso. Es gilt die Zahl-Aufgabe;
   festlegen lässt sich die PIN jederzeit unter „Für Erwachsene“.
3. **„Festlegen“** führt auf die Ziffern („Neue Eltern-PIN“, zweimal). Gespeichert, steht derselbe
   Schritt als „Eltern-PIN festgelegt“ da: „Ab jetzt fragt die Schranke diese PIN. Ändern lässt sie
   sich beim Zahnrad unter „Für Erwachsene“.“ mit „Weiter“. Esc bei den Ziffern führt zurück zur Frage.
4. **Nur ohne PIN.** Gibt es auf dem Gerät schon eine PIN, führt „Fertig“ gleich zu „Alles fertig!“.
5. Die Seite steht hochkant in der Spalte mit Lupe (ADR 0107), `data-einrichtung="pin"`.
6. **Datenschutzerklärung:** Der Abschnitt zum Gerätespeicher nennt die PIN
   (`fehntjer-woelfe:eltern-pin`): vier Ziffern, Fehlversuche, Wartezeit, Löschzeitpunkt nach
   „vergessen“; nur auf dem Gerät, nie übertragen.

Warum: Eine freiwillige Zeile zwischen drei Schaltern übersieht man leicht, und gerade beim ersten
Start sitzt ein Erwachsener am Gerät. Eine eigene Frage mit „Später“ bleibt freiwillig und kostet
eine Sekunde. `werkzeug/ersteinrichtung-pruefen.mjs` geht beide Wege: „Später“ (und Esc) ohne PIN,
„Festlegen“ mit Rückkehr in den Schritt und „Weiter“, auf 1280 × 800, 844 × 390 und hochkant 390 × 844.
