# 0074 — Elternschranke mit ausgeschriebener Zahl, Geheimbilder ändern nur mit den alten, Kamera neben den Touch-Knöpfen

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/menue.ts`, `src/spiel/szene-menue.ts`, `src/logik/fortschritt.ts`,
  `src/spiel/szene-probe.ts` (nur Anzeige: Kamera und Text der Aufgabe), `src/spiel/pokal-anzeige.ts`,
  `src/spiel/spielstand.ts`, `src/datenschutz.html` (Entwurf), `werkzeug/menue-pruefen.mjs`,
  `werkzeug/profile-pruefen.mjs`
- **Ersetzt:** die Rechenaufgabe aus [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md)
  (zweistellig mal einstellig). Der Ort der Schranke und was hinter ihr liegt, bleiben.
- **Ergänzt:** [0047](0047-profile-auf-dem-geraet.md) (Geheimbilder), [0066](0066-ein-schalter-online.md)
  (Online-Seite), [0072](0072-texte-fuer-kinder-und-eltern.md) (Aufgabe mit Stand)

## Kontext

In der zweiten Testrunde mit einem Vater am Laptop und zwei Kindern an Handy und Tablet fiel auf:

- Die Rechenaufgabe der Elternschranke (13 × 3, 14 × 8, 17 × 5) löste ein Zehnjähriger in
  Sekunden. Kopfrechnen dieser Art üben Kinder ab der dritten Klasse täglich. Hinter der Schranke
  liegen „Online“ und „Profil löschen“.
- Am Handy hochkant waren die Zifferntasten etwa 30 Bildpunkte groß. Das Spielbild hat 16:9 und
  nimmt hochkant nur ein Drittel der Höhe ein.
- Unter dem Zahnrad konnte ein Geschwister, das am Gerät saß, dem angemeldeten Profil neue
  Geheimbilder einstellen oder sie ausschalten. Wer seine Bilder vergessen hatte, las nur „Das
  waren nicht deine Bilder.“; von „Wer spielt?“ aus gibt es kein Zahnrad.
- Am Levelanfang lagen die Touch-Knöpfe links unten auf dem Wolf: Er startet ganz links, und die
  Kamera ging nicht weiter nach links als bis zum Levelrand.

## Entscheidung

1. **Die Elternschranke zeigt eine vierstellige Zahl als Wort**, etwa
   „dreitausendsiebenundvierzig“, und verlangt sie in Ziffern (3047). Jede Zahl hat in den
   letzten beiden Stellen ein „und“ (21 bis 99, keine glatte Zehnerzahl), in etwa jeder vierten
   fehlen die Hunderter. Tausend und Hundert stehen mit „ein“ („eintausend“, „einhundert“).
   Falsch führt zurück, beim nächsten Versuch kommt eine andere Zahl (wie bisher).
2. **Die Ziffern stehen in zwei Reihen zu sechs** (1–6, dann 7 8 9 0 ⌫ OK), jede Taste 148 × 120
   Spielpixel. Am iPhone hochkant (390 × 844) sind das etwa 45 × 37 Bildpunkte statt 32 × 24.
3. **Geheimbilder ändern nur mit den alten.** Hat das aktive Profil Geheimbilder, fragen „An“
   (neue aussuchen) und „Aus“ unter dem Zahnrad zuerst nach den alten Bildern. Nach einem falschen
   Versuch gibt es dort „Für Erwachsene“: über die Elternschranke geht es ohne die alten weiter.
   Ohne Geheimbilder bleibt Einschalten frei.
4. **Vergessene Geheimbilder.** Nach falschen Bildern bei der Anmeldung steht „Vergessen? Ein
   Erwachsener kann sie unter „Für Erwachsene“ ausschalten.“, und der Knopf „Für Erwachsene“ steht
   gleich daneben. Er führt über die Schranke zu diesem Profil mit „Geheimbilder aus“. Über das
   Zahnrad (Für Erwachsene → Profile) geht es weiterhin auch, aber nur, wenn schon jemand
   angemeldet ist.
5. **Neues Profil neben einem anderen:** kurz „Geheimbilder?“ mit „Später“ und „Aussuchen“.
   Wer allein auf dem Gerät spielt, wird nicht gefragt.
6. **Kamera neben den Touch-Knöpfen.** Allein und mit sichtbaren Steuerknöpfen darf die Kamera
   200 Spielpixel über den linken Levelrand hinaus. Am Start steht der Wolf dann rechts neben
   ◀ ▶ ▼. Nur die Grenzen der Kamera ändern sich; die Grenzen der Welt, der Start des Wolfs und
   alle Regeln bleiben. Zu zweit führt weiter die Kamera für zwei (koop-kamera.ts).
7. **Online-Seite in zwei Stufen.** Auf dem Schalter steht je Funktion ein kurzer Satz in
   Alltagssprache. Die bisherigen genauen Sätze stehen unverändert unter „Mehr dazu“; nur der
   Fanshop-Satz nennt jetzt „Sachen für den Wolf, vom Trikot bis zur Fellfarbe“, weil es im Laden
   auch Augen, Fellfarbe und Fellmuster gibt. Die Kachel im Menü heißt „Zu zweit online“.
8. **Die Aufgabe mit Stand** (Taste I oder ?-Knopf): Ist schon etwas geschafft, steht hinter jeder
   Zeile ein Haken oder was fehlt („Noch 3 Bälle.“, „Noch 12 Punkte.“). Am Levelanfang bleibt die
   Aufgabe, wie [0072](0072-texte-fuer-kinder-und-eltern.md) sie festlegt: Dort sagt der Stand
   nichts, was die Zeile nicht schon sagt. Sind die Steuerknöpfe aus, nennt sie keinen Ball-Knopf.
9. **„Platin weg!“** steht beim ersten verlorenen Ball kurz neben dem Pokal, mit der
   Platin-Medaille, gezeichnet nach der Spieluhr wie die Medaillen (ohne Tweens).

## Begründung

**Warum ein Zahlwort.** Lange Zahlwörter lesen Kinder zuletzt sicher, und gerade an zwei Stellen
stolpern sie: an der vertauschten Reihenfolge von Einern und Zehnern („siebenundvierzig“ ist 47,
nicht 74) und an der Null, die im Wort nicht vorkommt („dreitausendsiebenundvierzig“ ist 3047).
Ein Erwachsener liest das Wort und tippt vier Ziffern, ohne zu rechnen; das geht auch am Handy in
wenigen Sekunden, und es gibt keinen Rechenfehler unter Zeitdruck.

**Warum keine Addition mit Übertrag dazu.** Sie kostet Erwachsene Rechenzeit und Kinder fast
nichts: Schriftliches und halbschriftliches Addieren üben sie ab der zweiten Klasse. Die
Kombination aus Wort und Addition hätte den Erwachsenen mehr belastet als das Kind.

**Gängige Muster.** Apple verlangt für Kinder-Apps eine Elternschranke als „Aufgabe auf
Erwachsenenniveau“ und zeigt als Beispiele eine Rechenaufgabe und eine Frage; über die
Schwierigkeit sagt es nichts. Verbreitet sind Rechenaufgaben, Geburtsjahr, Halten mehrerer Finger
und ausgeschriebene Zahlen. Rechenaufgaben scheiterten hier am Test, das Geburtsjahr kann jedes
Kind ausrechnen, Gesten erklären sich schlecht. Eine öffentliche Messung, welche Schranke Kinder
wie oft überwinden, fand sich nicht.

**Was die Schranke nicht kann.** Ein entschlossenes elf- oder zwölfjähriges Kind, das gut liest,
kommt auch an einem Zahlwort vorbei; jede Aufgabe, die ein Erwachsener am Handy in Sekunden löst,
kann es auch. Die Schranke hält jüngere Kinder und versehentliches Tippen auf. Dahinter liegt
nichts, was ein Kind gefährdet: Online ist ohne Chat, und Löschen fragt nach.

**Warum die alten Bilder.** Geheimbilder schützen vor Verwechslung unter Geschwistern
([0047](0047-profile-auf-dem-geraet.md)). Das gilt nur, wenn nicht jeder, der gerade am Gerät
sitzt, sie umstellen kann. Wer sie kennt, darf sie ändern; wer sie vergessen hat, braucht einen
Erwachsenen.

**Warum die Kamera und nicht der Start.** Der Start des Wolfs ist Teil der Welt und jedes
Bestwegs. Die Kamera ist Anzeige: Nichts im Spiel liest sie. Geprüft mit erzwungenem Rand (auch
ohne Touch): Die Bestwege von „probe“ und „wieke“ (Durchkommer) enden Bild für Bild gleich wie
ohne Rand, mit denselben Endsummen. Der Spielstand führt den Rand unter „nur Anzeige“.

## Verworfene Alternativen

- **Zweistellig mal zweistellig** (23 × 14): auch für viele Erwachsene im Kopf zu langsam.
- **Zahlwort plus Addition mit Übertrag:** siehe oben.
- **Ziffern als Wörter einzeln** („drei – null – vier – sieben“): liest ein Erstklässler.
- **Das Telefonraster 3 × 4 behalten:** hochkant bleiben die Tasten zu klein, weil die Höhe fehlt.
- **Eine Eingabe des Browsers mit Zifferntastatur des Handys:** große Tasten, aber ein Feld über
  dem Spielbild, das sich mit Tastatur, Gamepad und den Prüfungen anders verhält als alle anderen
  Seiten. Möglich, wenn die zwei Reihen in der nächsten Runde noch zu klein sind.
- **Startposition des Wolfs nach rechts:** ändert alle Bestwege und Level-Regeln.
- **Touch-Knöpfe am Start durchsichtiger:** der Wolf bleibt darunter, nur blasser verdeckt.

## Konsequenzen

- Die Prüfungen lesen die Aufgabe als `aufgabe.zahl` statt `a × b` (menue-, profile-,
  fanshop-laden-, bestenliste-spiel- und weiterspielen-pruefen).
- Links vom Levelrand ist am Start auf Touch-Geräten ein Streifen Landschaft ohne Boden zu sehen,
  großteils unter den Knöpfen.
- Hochkant bleibt das Zahlwort klein (etwa 15 Bildpunkte). Wer es nicht lesen kann, dreht das
  Handy; das legt der Dreh-Hinweis ohnehin nahe ([0068](0068-handy-drehen-knoepfe-auftrag.md)).
- In der nächsten Testrunde beobachten: Kommen Kinder bis zehn durch? Wie lange brauchen Eltern?
