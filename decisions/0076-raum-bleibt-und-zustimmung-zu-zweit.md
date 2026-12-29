# 0076 — Der Raum bleibt, Namen über den Wölfen, Zustimmung zu zweit

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Ändert:** aus [0058](0058-online-koop-eingabe-gleichlauf.md) die Lebensdauer eines Raums
  (bisher 30 Minuten) und den Wunsch-Weg (bisher führte der Gastgeber jeden Wunsch des Gasts
  ohne Rückfrage aus); aus [0069](0069-pause-im-level.md) Punkt 6 (die kurze Nachfrage
  „☰ Zu den Leveln?“ online) und für zu zweit an einem Gerät „R startet sofort neu“; aus
  [0045](0045-hauptmenue-vor-der-levelauswahl.md) die eigene Menükachel „Zu zweit online“; aus
  [0058](0058-online-koop-eingabe-gleichlauf.md) und [0075](0075-blase-und-wiederkommen-online.md)
  die Frist für eine Rückkehr (bisher 20 Sekunden, jetzt zwei Minuten)
- **Hält fest an:** dem Eingabe-Gleichlauf, dem Neustart über ein neues `start` des Gastgebers
  (beide beginnen bei Bild 1), dem Wiederkommen mit dem Schlüssel und dem Zählen der Frist ab
  dem gemeldeten Abriss (0075), den Spielnamen aus den
  Wortlisten, dem Schalter „Online“ aus [0066](0066-ein-schalter-online.md)
- **Betrifft:** `src/logik/fern-protokoll.ts`, `src/logik/fern-sitzung.ts`,
  `src/spiel/fern-spiel.ts`, `src/spiel/fern-anzeige.ts`, `src/spiel/verbindung-zeichen.ts` (neu),
  `src/spiel/szene-menue.ts`, `src/spiel/szene-auswahl.ts`, `src/spiel/szene-probe.ts`,
  `src/spiel/szene-pause.ts`, `src/spiel/koop-kamera.ts`, `src/spiel/fern-verbindung.ts`,
  `treff/treff.mjs`, `src/datenschutz.html`, `SECURITY.md`,
  `werkzeug/fern-logik-pruefen.mjs`, `werkzeug/treff-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`,
  `werkzeug/menue-pruefen.mjs`, `werkzeug/zuzweit-pruefen.mjs`, `werkzeug/weiterspielen-pruefen.mjs`

## Kontext

Nach den ersten Runden online kamen vier Rückmeldungen, später zwei weitere.

Über den Wölfen stand „Spieler 1“ und „Spieler 2“. An zwei Geräten wusste kein Kind, welcher
Wolf seiner ist, und ob es „Spieler 1“ ist, hing davon ab, wer den Raum geöffnet hatte.

Nach dem Ziel oder nach „Zu den Leveln“ war der Raum oft weg, und beide mussten die drei Bilder
neu sagen und tippen. Drei Ursachen: Der Zurück-Knopf der Levelwahl verließ beim Gastgeber den
Raum. Der Treff schloss jeden Raum 30 Minuten nach dem Öffnen, mitten im zweiten oder dritten
Level. Und zwischen den Leveln ging nichts über die Leitung, sodass die Anzeige nicht wusste, ob
der andere noch da ist.

Ob die Verbindung steht, sah man nur an einer Textzeile im Level. Beim Warten und in der Levelwahl
stand nichts.

Und wer R drückte, nahm dem anderen den Lauf weg, online wie an einem Gerät. Gewünscht ist, dass
der andere zustimmen muss.

Am Handy legte der Browser den Tab schlafen, sobald ein Kind kurz in eine andere App schaute
oder der Bildschirm ausging. Nach 20 Sekunden spielte der andere allein weiter, und der Raum war
weg. Und am Ziel musste der andere zustimmen, bevor es weiterging, obwohl beide fertig waren.

Dazu der Weg ins Spiel zu zweit. „Zu zweit“ und „Zu zweit online“ standen als zwei Kacheln im
Menü, die zweite nur mit „Online“ an. Dass es online zu zweit gibt, sah ein Kind nur, wenn ein
Erwachsener es schon eingeschaltet hatte.

## Entscheidung

1. **Namen über den Wölfen.** Online steht über jedem Wolf sein Spielname aus den Wortlisten,
   über dem eigenen „Du · Name“. Die Farbe bleibt je Platz (Gastgeber rot, Gast schwarz), auf
   beiden Geräten gleich. Es geht nichts Neues über die Leitung: Der Spielname reist schon im
   `hallo` mit (als Nummer in den Wortlisten), und die Datenschutzseite nennt ihn. Profilfarben
   oder Looks werden nicht geschickt. An einem Gerät bleibt es bei „Spieler 1“ und „Spieler 2“,
   so heißen die beiden auch bei den Tasten und in der Hilfe.
2. **Der Raum bleibt.** Nach dem Ziel und nach „Zu den Leveln“ geht der Gastgeber in die
   Levelwahl und der Gast in **Euer Raum**: beide Wölfe mit Namen, „… wählt das Level.“ und
   „Raum verlassen“. Zurück aus der Levelwahl kommt auch der Gastgeber dorthin, mit „Level wählen“
   und „Raum verlassen“. Hinaus geht es nur mit diesem Knopf oder
   wenn die Verbindung abbricht. Esc wählt im Raum nur „Raum verlassen“ aus.
3. **Ein Raum lebt zwei Stunden** (`RAUM_LEBT_MS`) statt 30 Minuten. Zwei Stunden reichen für
   jeden Nachmittag am Stück; ein vergessener Raum hält den Treff trotzdem nicht lange. Die
   anderen Fristen bleiben: zehn Minuten auf den Gast warten. Auf eine Rückkehr wird so lange
   gewartet, wie Punkt 11 sagt.
4. **Lebenszeichen.** Solange beide verbunden sind, schickt jedes Gerät jede Sekunde ein `ping`
   über den Treff, auch zwischen den Leveln. Die Sitzung merkt sich, wann zuletzt etwas vom
   anderen kam.
5. **Die Verbindungsanzeige** steht oben im Level, in der Levelwahl, im Raum und beim Warten:
   beide Wölfe, ein Punkt, der Name des anderen. Grün heißt verbunden. Gelb blinkt, wenn
   2,5 Sekunden nichts kam oder die Verbindung weg ist („Warte auf …“). Rot heißt vorbei; der Grund
   steht groß darunter, mit dem Namen („… hat den Raum verlassen.“). Grau: Der zweite Wolf ist noch
   nicht da. Die Ampel rechnet `ampel()` in `logik/fern-sitzung.ts`, ohne Phaser.
6. **Fragen statt Wünschen (online).** Mitten im Level schicken ↻, R und „Nochmal“ und Esc oder ☰
   eine `frage` (nochmal, auswahl) mit Lauf und Nummer. Der andere sieht oben eine Tafel,
   Bild vor Wort, mit großem ✓ und ✗ (Finger, Enter/Esc, Gamepad A/B). Wer fragt, sieht
   „Warte auf …“ mit ✗ zum Zurücknehmen (`frage-weg`). Erst die `antwort` ja führt es aus; der
   Gastgeber schickt dann wie bisher ein neues `start`, und beide beginnen im selben Bild.
   Nein oder zehn Sekunden ohne Antwort ändern nichts, kurz steht „… sagt nein.“ oder „… hat nicht
   geantwortet.“ Das Spiel läuft während der Frage weiter, online gibt es weiter keine Pause.
   Fragen beide dasselbe, gilt es gleich. Eine Frage aus einem früheren Lauf zählt nicht.
   Am Ziel fragt nichts mehr (Betreiber, 29.12.2026): Beide sind fertig, und abgebrochen wird
   nichts. Enter (nächstes Level), R, Esc und ☰ gelten dort gleich. Der Gastgeber führt es aus; eine
   Frage des Gasts nimmt er ohne Rückfrage an, auch wenn er selbst ein paar Bilder später ankommt.
   Der Gastgeber geht in die Levelwahl, der Gast in „Euer Raum“. An einem Gerät gilt R am Ziel
   ebenso ohne Frage (Punkt 7).
7. **Zustimmung an einem Gerät.** „Nochmal“ und „Zu den Leveln“ in der Pause, R und ↻ vor dem Ziel
   öffnen eine Frage über der Pause: zwei Wölfe, „Beide springen für Ja.“ Spieler 1 sagt ja mit
   seinem Sprung (W, Leertaste, Enter, Finger, A am ersten Gamepad), Spieler 2 mit seinem (Pfeil
   hoch, A am zweiten). ✗, Esc oder B heißt nein. Das ist einfacher als eine eigene Frage im Level:
   Die Pause hält beide an, verändert den Lauf nicht (0069), und beide haben ihre Sprungtaste
   ohnehin unter dem Finger. Am Ziel gilt R ohne Frage.
8. **„Zu zweit“ fragt erst, wo.** Die Menükachel „Zu zweit“ öffnet in einem Bau mit Treff zwei
   große Kacheln: „Hier am Gerät“ (zwei Wölfe an einem Tablet) und „Online“ (je ein Wolf an zwei
   Geräten, Funkbögen dazwischen). Ist „Online“ aus, ist die zweite Kachel blass mit Schloss wie der
   Fanshop und sagt beim Antippen „Online zu zweit braucht eine Internetverbindung. Das kann ein
   Erwachsener einschalten.“, mit „Für Erwachsene“ zur Elternschranke. Ohne Treff im Bau geht
   „Zu zweit“ gleich zur Levelauswahl zu zweit. Die eigene Kachel „Zu zweit online“ fällt weg.
9. **Beim Eintippen** steht unter jedem der sechzehn Bilder sein Wort, wie beim anderen Kind auf
   „Dein Raum“. Sind die Bilder falsch, bleibt die Seite stehen, leer, mit „Diesen Raum gibt es
   nicht. Stimmen die drei Bilder?“ Vorher führte ein Fehler über „OK“ zurück, und alles war neu
   zu wählen.
10. **Protokoll Fassung 2.** `wunsch` fällt weg, `frage`, `antwort` und `frage-weg` kommen dazu.
    Der Treff nimmt nur Geräte derselben Fassung in einen Raum; ein altes Spiel bekommt „Lade das
    Spiel neu“.
11. **Zwei Minuten auf den anderen warten** (`WIEDERKOMMEN_MS` in `logik/fern-protokoll.ts`, vorher
    20 Sekunden). Schläft der Tab des anderen oder reißt seine Leitung ab, steht die Rechnung. Oben
    blinkt die Anzeige gelb, und mitten im Bild steht „… ist kurz weg. Wir warten noch 2 Minuten.“
    mit der Restzeit (ab einer Minute in Minuten, darunter in Sekunden) und dem Knopf
    **Allein weiter**. Die Tafel erscheint, sobald der Abriss gemeldet ist oder vier Sekunden nichts
    vom anderen kam; ein Ruckler ist kürzer. Kommt er zurück, holt sein Gerät die verpassten
    Eingaben nach, und es geht gemeinsam weiter, wo es stand. Zwei Minuten decken einen Anruf, eine
    Nachricht, einen ausgegangenen Bildschirm. Länger wartet kein Kind vor einem stehenden Bild,
    und wer nicht warten will, tippt „Allein weiter“. Dieselbe Zahl gilt an allen drei Stellen: Der
    Treff hält den Platz so lange frei, das Gerät versucht so lange, wieder hineinzukommen, und die
    Sitzung wartet so lange, gezählt wie in 0075 ab der Meldung des Abrisses, bei offener Leitung
    ab dem Stillstand. So hält der Treff den Platz nie kürzer, als das Spiel wartet.

## Erwogen und verworfen

- **Profilfarbe oder Look über die Leitung**, damit der eigene Wolf anders aussieht: wäre neu
  übertragene Information, die die Datenschutzseite nicht nennt. „Du“ über dem eigenen Wolf
  reicht und braucht nichts Neues.
- **Den Raum offen halten, bis der Treff neu startet:** Ein vergessener Tab hielte dann einen Raum
  tagelang. Zwei Stunden decken jeden Spielnachmittag.
- **Online eine gemeinsame Pause:** Einer könnte den anderen beliebig lange anhalten, und der
  Gleichlauf müsste stehen bleiben. Die Frage-Tafel lässt das Spiel laufen.
- **An einem Gerät eine eigene Frage-Tafel im Level** wie online: Das Level liefe weiter, während
  beide auf die Tafel schauen. Die Pause ist schon da und hält an.
- **Die Frist ohne Lebenszeichen auch im Raum als Abbruch werten:** Ein Tab, den der Browser
  schlafen legt, wäre dann aus dem Raum, obwohl nichts läuft. Das bleibt wie bisher: Erst wenn der
  Treff die Leitung verliert, beginnt die Frist.
- **Länger als zwei Minuten warten, etwa so lange, wie der Raum lebt:** Ein Kind stünde vor einem
  stehenden Bild, ohne zu wissen, ob der andere wiederkommt. Der Knopf „Allein weiter“ hilft nur
  dem, der ihn findet.
- **Am Ziel weiter fragen:** Der Grund war, dass einer plötzlich in der Levelwahl steht, während
  der andere noch die Punkte zählt. Beide sehen dieselbe Wertung, und das Warten auf ein Ja hielt
  mehr auf, als es schützte.

## Konsequenzen

- Beide können nacheinander mehrere Level spielen, ohne die Bilder neu zu sagen.
- Ein Kind sieht jederzeit, ob der andere noch da ist, und wie er heißt.
- Neu starten und zur Levelwahl dauert mitten im Level online einen Tipp länger. Am Ziel braucht
  es keine Frage, ebenso wenig für den, der allein weiterspielt (der andere ist weg).
- Ein schlafender Tab kostet bis zu zwei Minuten Warten statt den Raum. Der Treff hält einen
  verlassenen Platz entsprechend länger; ein Raum ist trotzdem nach zwei Stunden zu.
- Am Handy liegen die Steuerknöpfe nicht mehr über den Namensschildern: Zu zweit gilt derselbe
  Kamerarand links wie allein mit Fingersteuerung (0074).
- Die Lebenszeichen sind eine kleine Nachricht je Sekunde und Gerät über den Treff; Inhalt hat sie
  keinen.
- Ein Spiel der alten Fassung und eines der neuen kommen nicht mehr in einen Raum. Nach dem
  nächtlichen Ausrollen laden beide neu.
- Die Datenschutzseite sagt jetzt „höchstens zwei Stunden“ statt „höchstens 30 Minuten“ und nennt
  das Lebenszeichen.
- Geprüft wird das in `werkzeug/fern-logik-pruefen.mjs` (Fragen, Ablehnen, Ablaufen, Zurücknehmen,
  gleichzeitig fragen, veraltete Fragen, am Ziel ohne Ja, Ampel, zweiter Lauf im selben Raum,
  schlafender Tab 90 Sekunden mit gemeinsamem Weiterspielen, länger als zwei Minuten allein),
  `treff-pruefen.mjs` (nach 30 Minuten noch offen, nach zwei Stunden zu; ein verlassener Platz nach
  90 Sekunden noch frei, nach zwei Minuten zu), `fern-pruefen.mjs` (Läufe „fragen“, „raum“ und
  „schlaeft“ in zwei Browsern), `menue-pruefen.mjs` (Untermenü, Schloss) und `zuzweit-pruefen.mjs`
  (R fragt beide, kein Knopf über Schild oder Wolf).
