# Spielen

Menü, Profile, Steuerung, zu zweit, Koop-Stellen, Fanshop und Debug-Hilfen im Einzelnen. Die Kurzfassung steht in der [README](../README.md#spielen).

## Spielen

```bash
npm install
npm run spielen     # baut den Atlas und startet den Entwicklungsserver
```

Das Spiel beginnt mit dem **Hauptmenü** ([ADR 0045](../decisions/0045-hauptmenue-vor-der-levelauswahl.md)):
große Kacheln mit Bild und einem Wort.

**Beim allerersten Start** (auf dem Gerät ist noch kein Profil gespeichert) kommt vorher die
**Ersteinrichtung** ([ADR 0092](../decisions/0092-ersteinrichtung.md)):

1. Der Wolf winkt: **„Hallo! Wie heißt dein Wolf?“** mit der Namenswahl aus den Wortlisten (Farbe,
   „Neu würfeln“, „Das bin ich!“). Darunter, in einem Bau mit Dienst, **„Schon auf einem anderen
   Gerät gespielt?“**: Das führt zum Kopieren mit Bildercode (siehe unten); klappt es, ist die
   Einrichtung erledigt. „Das bin ich!“ legt das Profil an. Wer vorher neu lädt, fängt hier wieder an.
2. **„Gib das Gerät kurz deinen Eltern“** mit einem Satz, worum es geht. **„Später“** lässt alles bei
   den Grundeinstellungen (auch Esc), **„Weiter“** führt zur Elternschranke.
3. **„Für Erwachsene“**: je eine Zeile mit Satz und Schalter für **Online** (über den gewohnten
   Schalter mit Erklärung; ohne Netz steht dabei, dass es wirkt, sobald Internet da ist), die
   **Klasse** fürs Bonus-Quiz, **Fehlerberichte** (zuerst an) und **„Als App“**, wo das Gerät es kann.
   Alles bleibt unter dem Zahnrad, „Für Erwachsene“, änderbar.
4. **„Alles fertig!“** mit dem Wolf und seinem Namen; **„Los geht's!“** startet Level 1, Esc führt ins Menü.

Im Entwicklungsserver erscheint die Einrichtung nur mit `?einrichtung` an der Adresse, damit die
Prüfwerkzeuge wie bisher mit leerem Speicher im Menü starten; das gebaute Spiel zeigt sie immer.
Den Schritt nennt `data-einrichtung` am `<html>` (`name`, `hand`, `eltern`, `los`).

| Kachel | |
|---|---|
| **Weiter** | ins nächste offene Level. Ohne Fortschritt heißt sie **Los!** und startet Level 1 |
| **Level** | zur Levelauswahl |
| **Zu zweit** | in einem Bau mit Treff erst die Wahl aus zwei großen Kacheln: **„Hier am Gerät“** (zwei Wölfe an einem Gerät, siehe unten) und **„Online“** (zwei Geräte, siehe unten). Ist „Online“ aus, ist die zweite Kachel blass mit Schloss; Antippen sagt „Online spielst du mit einem Kind an einem anderen Gerät. Dafür muss ein Erwachsener „Online“ einschalten.“ und führt über „Für Erwachsene“ zur Elternschranke. Ohne Treff geht es gleich zum Spiel an diesem Gerät. Am Tablet ohne Controller kommt danach ein Hinweis. Dann wählt Spieler 2 sein Profil (**„Wer ist Spieler 2?“**, siehe unten), und es geht zur Levelauswahl zu zweit |
| **Fanshop** | Sachen für den eigenen Wolf, bezahlt mit Punkten aus dem Spiel, siehe unten. Oben links der Punktestand mit der goldenen Medaille. Kennt der Bau etwas, das online geht, und ist „Online“ aus, trägt die Kachel ein Schloss |
| **Levelmaker** | eigene Level bauen und probieren, siehe unten. Zuerst mit Schloss und „Noch N Level“ |
| **Markt** | Level aus dem Levelmaker teilen und die von anderen spielen, siehe unten. Nur im Bau mit `VITE_MARKT=an`. Mit sieben Kacheln stehen vier in einer Reihe |
| Schild oben links | wer gerade spielt: Wolf vor seiner Farbe, Name. Antippen führt zu „Wer spielt?“. Eine kleine Wolke daran: noch nicht abgeglichen (siehe unten) |
| **?**, oben rechts | Hilfe in fünf Reitern: Ziel (Bälle, Pokal, Platin, Stadion, Karten, Taste I oder ?-Knopf), Tastatur, Zu zweit, Finger, Controller. Wer mit dem Finger spielt, hat „Finger“ an zweiter Stelle, mit dem Controller „Controller“ |
| Zahnrad, oben rechts | Einstellungen: Hintergrund an/aus (nur hier, eine Taste dafür gibt es nicht), Knöpfe zum Antippen Von selbst/An/Aus (mit dem Finger ohne „Aus“, siehe unten), Geheimbilder des Profils an/aus. Was gilt, ist rot und trägt ein Häkchen. Darunter „Für Erwachsene“ |
| Vier Ecken, oben links | Vollbild an und aus; nur wo der Browser es kann |
| **i**, oben rechts | Über das Spiel: wer es macht, Dank, Stand (Tag des Baus). Für Eltern „Impressum“ und „Datenschutz“, darunter „Spenden“; jeder dieser Knöpfe nur, wo es ihn gibt (siehe unten). Solange keine Datenschutzerklärung ausgeliefert wird, steht dort ein Absatz für Eltern: kostenlos, ohne Werbung, kein Chat, ausgewürfelte Namen, und wo steht, was mit „Online“ ins Internet geht |

**Profile** ([ADR 0047](../decisions/0047-profile-auf-dem-geraet.md)): bis zu 8 je Gerät. Auf einem
frischen Gerät kommt der Name aus der Ersteinrichtung (siehe oben); ohne sie, etwa im
Entwicklungsserver, fragt das erste „Los!“ (oder „Level“) nach dem Namen: gewürfelt aus den
[Wortlisten](../plaene/2026-12-24-namen-wortlisten.md), etwa „Flinker Wolf 7“, mit „Neu würfeln“ und
einer von acht Farben; eine freie Eingabe gibt es nicht. Gibt es mehrere Profile oder hat eines
Geheimbilder, beginnt das Spiel mit **„Wer spielt?“**: je Profil eine Kachel, dazu „Neu“. Die
**Geheimbilder** (drei von neun Bildern, zuerst aus) schützen vor Verwechslung unter Geschwistern, nicht
vor Angriffen. Ein „Neues Spiel“ gibt es nicht: Wer von vorn will, legt ein neues Profil an.
Wer neben einem anderen Profil ein neues anlegt, wird kurz gefragt, ob er Geheimbilder möchte
(„Später“ oder „Aussuchen“). Hat ein Profil schon Geheimbilder, fragen „An“ (neue aussuchen) und
„Aus“ im Zahnrad zuerst nach den alten, oder ein Erwachsener geht über die Elternschranke: So
stellt kein Geschwister einem anderen die Bilder um. Wer seine Bilder falsch tippt, liest, dass ein
Erwachsener sie ausschalten kann, und hat den Knopf „Für Erwachsene“ gleich daneben; er führt über
die Elternschranke zu diesem Profil mit „Geheimbilder aus“.

**„Für Erwachsene“** steht unter dem Zahnrad und liegt hinter der **Elternschranke**: Eine
vierstellige Zahl steht als Wort da, etwa „dreitausendsiebenundvierzig“, und wird in Ziffern
getippt (3047). Die Zifferntasten stehen in zwei Reihen zu sechs (am Handy hochkant drei Spalten
zu vier). Falsch führt zurück, und beim nächsten Versuch kommt eine andere Zahl
([ADR 0065](../decisions/0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md), [ADR 0074](../decisions/0074-elternschranke-zahl-als-wort.md)).
Dort lassen sich unter „Profile“ vergessene Geheimbilder ausschalten und Profile löschen (mit
Rückfrage, „Nein“ vorgewählt); in einem Bau mit Dienst oder Treff steht dort auch der Schalter
„Online“ (siehe unten). Darunter steht, ob gerade etwas ins Internet geht. Solange das Spiel nicht
als App läuft, steht dort auch „Als App installieren“ (siehe unten bei Handy und Tablet). **„Spenden“** unter
„i“ führt über dieselbe Aufgabe zu den zwei getrennten Spendenwegen und dem Quellcode, jede Karte
mit „Öffnen“ zu ihrem Ziel ([ADR 0003](../decisions/0003-keine-werbung-sondern-spenden.md),
[ADR 0044](../decisions/0044-profile-koop-level-und-fell-im-fanshop.md)). Den Knopf gibt es nur,
wenn beim Bauen mindestens ein Spendenweg gesetzt ist (`VITE_SPENDE_ENTWICKLUNG`,
`VITE_SPENDE_VEREIN`, je eine `https`-Adresse; [ADR 0070](../decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md)).
Sonst gibt es nirgends einen Spendenhinweis.

**Eltern-PIN.** Unter „Für Erwachsene“ können Eltern eine PIN aus vier Ziffern festlegen (zweimal
getippt); die Ersteinrichtung fragt nach der Elternseite eigens „Eltern-PIN festlegen?“ mit
„Später“ und „Festlegen“. Dann fragt die Schranke überall die PIN statt der Zahl, die
Ziffern erscheinen als Punkte. Nach drei falschen Versuchen wartet die Schranke eine Minute, danach
jedes Mal doppelt so lange, höchstens 15 Minuten; sie zeigt, ab wann es wieder geht. **„PIN
vergessen?“** führt zur Zahl-Aufgabe; gelöst, wird die PIN nach 24 Stunden gelöscht, wenn sie bis
dahin niemand richtig eingibt, und unter „Für Erwachsene“ steht danach, wann. Die PIN gilt nur auf
diesem Gerät und geht nie ins Internet ([ADR 0106](../decisions/0106-eltern-pin.md)).

**Hochkant am Handy** stehen die Elternseiten (Gib das Gerät deinen Eltern, Schranke, Elternseite
der Einrichtung, Eltern-PIN festlegen?, Online, Mehr zu Online, Klasse, Eltern-PIN, alles unter „Für Erwachsene“:
Profile mit Rückfragenummer, Karte zum Weiterspielen und Löschen, Bonus-Quiz, Fehlerberichte, Levelmaker, dazu die
Spenden) in einer Spalte über die ganze Breite, ohne „Quer halten“. Solange der Kasten „Als App“ (mit Family Link)
offen ist, fehlt „Quer halten“ ebenfalls. Alle anderen Seiten bleiben quer ([ADR 0107](../decisions/0107-elternseiten-hochkant-und-testrunde.md)).

**Impressum und Datenschutz** ([ADR 0070](../decisions/0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md))
sind eigene Seiten neben dem Spiel, `/impressum.html` und `/datenschutz.html`, am Handy lesbar. Unter
„i“ öffnen die Knöpfe sie in einem eigenen Fenster, ohne Elternschranke; „Zum Spiel“ schließt dieses
Fenster dann wieder, statt ein zweites Spiel zu laden (`?vom=spiel`, `src/rechtliches.ts`). Name, Anschrift und E-Mail des
Betreibers stehen an einer Stelle: `deploy/betreiber.json` oder die Bauvariable `SPIEL_BETREIBER`
(dasselbe JSON, schlägt die Datei). Solange dort ein Platzhalter „[BITTE EINSETZEN: …]“ steht, lässt der
Bau beide Seiten weg und das Spiel zeigt keinen Knopf dafür. Die Datenschutzerklärung ist zusätzlich
ein Entwurf (Kommentar `<!-- ENTWURF` oben in `src/datenschutz.html`, offene Stellen als „[offen: …]“):
Sie geht erst hinaus, wenn beides nach der Prüfung entfernt ist. Im Entwicklungsserver sind beide
Seiten immer da, mit markierten Platzhaltern und einem Hinweis, was zum Ausliefern fehlt.
Das Impressum sagt in einem Satz, wo man nachliest, was das Spiel speichert: mit Datenschutzerklärung
dort, ohne im Spiel unter Zahnrad → Für Erwachsene → Online. `werkzeug/rechtliches-vite.mjs` lässt je
nach Fall den Block `<!--nur-mit-datenschutz-->` oder `<!--nur-ohne-datenschutz-->` stehen.

**Geteilte Links** (WhatsApp, Messenger) zeigen Titel, einen Satz und ein Bild aus `src/index.html`
(`og:*`, `twitter:card`). Das Bild `docs/link-vorschau.png` (1200 × 630) macht `werkzeug/link-vorschau.mjs`
aus der Menü-Landschaft des Spiels und dem Wolf aus dem Rig; ausgeliefert wird es unter festem Namen
als `/link-vorschau.png`. `rechtliches-pruefen.mjs --bau` prüft Angaben und Datei.

```bash
SPIEL_BETREIBER='{"name":"…","anschrift":["…","…"],"email":"…"}' npm run spiel:bauen   # mit Impressum
node werkzeug/rechtliches-pruefen.mjs --bau ausgabe/spiel                              # was ist ausgeliefert?
```

Der Platz für „Freunde“ ist in
`szene-menue.ts` vorgesehen und ausgeblendet (`KACHELN`, `da: false`).

**Im Fanshop** ([ADR 0048](../decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md)) kauft jedes
Profil mit Punkten, die es beim Spielen verdient hat: Ränge, Meilensteine und 2 je geschafftes
Level, allein oder zu zweit. Links steht der ganze Wolf mit allem, was er trägt und was gerade
zur Probe dran ist. Rechts liegen vier Reiter, darunter je Platz ein Unterreiter
([ADR 0081](../decisions/0081-fanshop-als-baukasten.md)).

| Reiter | Unterreiter | Artikel |
|---|---|---|
| **Trikot** | | Heim, Auswärts, Ausweich, Blau, Grün, Gelb, Schwarz, Weiß (je 40) ([ADR 0095](../decisions/0095-vereinsfarben-und-farbvarianten.md)) |
| **Schuhe** | | Rot, Gelb (20), Schwarz (20), Blau (20) |
| **Kopf** | Mützen | Ohne; Mütze (15) und Kappe (25), jede in Rot, Grau, Dunkelgrau, Blau, Grün, Gelb, Schwarz; zwei Seiten zum Blättern |
| | Augen | Blau, Braun (20), Grün (20), Gold (25), Lila (25) ([ADR 0071](../decisions/0071-augenfarben-im-fanshop.md)) |
| **Fell** | Farbe | Wolfsgrau, Braun (30), Schwarz (30), Blau (60) |
| | Muster | Ohne Muster, Flecken (50), Streifen (50), Helle Flecken (50) |

Jeder Platz lässt sich mit jedem anderen kombinieren. Muster nehmen ihren Ton aus der
Fellfarbe: Ein blauer Wolf bekommt dunkelblaue Streifen, und die Musterkarten zeigen das Muster
im Fell, das der Wolf gerade hat. Gratis von Anfang an ist, was der
ausgelieferte Wolf trägt: Heimtrikot, rote Schuhe, nichts auf dem Kopf, blaue Augen, wolfsgraues
Fell. **Antippen legt an, nur auf seinem Platz:** Was einem gehört, zieht der Wolf sofort an; was
man noch nicht hat, probiert er an, und die Probe bleibt, während man auf anderen Plätzen sucht.
Antippen kauft nie. Der große Knopf kauft das zuletzt Angetippte („Kaufen für 20“), zieht aus
oder sagt, wie viele Punkte noch fehlen. Was beim Verlassen nur zur Probe dran war, fällt ab.
Kopf-Artikel und Muster lassen sich ausziehen, Trikot, Schuhe, Augen und Fell nur wechseln.
Pfeile und Steuerkreuz bewegen nur den Rahmen, Enter oder A tippt an, Esc oder B geht zurück.
Ein roter Punkt auf Kachel, Reiter oder Unterreiter und „NEU“ an der Karte heißen: Das kannst du
dir jetzt leisten und hast es noch nicht gesehen. Wie ein neuer Artikel entsteht:
[Artikel anlegen](fanshop-artikel-anlegen.md). Im Level trägt jeder Wolf den Look seines Profils
([ADR 0086](../decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)): Spieler 1
immer, Spieler 2 am selben Gerät, wenn er ein Profil gewählt hat, und online jeder Wolf auf beiden
Geräten. Spieler 2 ohne Profil trägt den ausgelieferten.

**Der Levelmaker** ([ADR 0094](../decisions/0094-levelmaker-und-markt.md), Nachtrag Stufe 2): Kinder
bauen eigene Level. Die Kachel ist für alle da ([ADR 0104](../decisions/0104-levelmaker-fuer-alle.md)).
`?levelmaker=aus` an der Adresse blendet sie mit dem Markt auf diesem Gerät aus (das Gerät merkt es
sich), `?levelmaker` holt beide zurück.

- **Freischaltung:** Die Kachel trägt ein Schloss und „Noch N Level“, bis jedes Level der Saison einmal
  geschafft ist; danach bleibt sie frei, auch wenn neue Level dazukommen. Antippen sagt, was fehlt, und
  führt über „Für Erwachsene“ und die Elternschranke zum Schalter „Schon jetzt freischalten“ (für alle
  Profile auf dem Gerät; auch unter dem Zahnrad, „Für Erwachsene“, „Levelmaker“). Kennt der Bau etwas,
  das online geht, und ist „Online“ aus, ist die Kachel blass: Neue Level gibt es dann nicht, an
  vorhandenen baut man über „Meine Level“ weiter.
- **Liste:** die eigenen Level als Karten mit Name, Kulisse, Größe und einem kleinen Bild, dazu „Neues
  Level“. Ein kaputter Entwurf heißt „Kaputtes Level“ und lässt sich löschen. Höchstens 11 je Profil.
- **Neues Level:** wer spielt (allein, zu zweit), wie lang (klein 250, mittel 350, groß 450 Kacheln), wo
  (eine der acht Kulissen); dann der Name aus zwei Rädern (▲ ▼) oder „Würfeln“, dann „Bauen“.
- **Bauen:** Alles, was in den Leveln des Spiels vorkommt, gibt es auch als Baustein
  ([ADR 0097](../decisions/0097-alle-elemente-im-levelmaker.md)). Ganz unten die Reiter **Boden** (Boden,
  Wasser, Plattform, Steg, fester Steg, Glatteis, Mauer), **Am Wasser** (Klappbrücke, Kahn, Kutter,
  Tretboot, Segeljolle, Lore, Moorpolster), **Bewegt** (Heuwagen, Einkaufswagen, Riesenrad, Autoscooter,
  Stammbahn, Waage, Netzbaum, Kran), **Gefahr** (Fuchs, Keiler, Straße, Rollkugel, Boßler, Wind),
  **Sammeln** (Ball, Pokal, Ziel, Einkaufszettel, Dosenwerfen, Fischbude, Hungrig, Netz mit Winde),
  **Spezial** (Mühle, Gulfhof, Geisterbahn, Kutter an Land, Bootshaus, Bootsverleih), **Zier** (Dinge und
  Pflanzen der Kulisse, Bollerwagen, Haus, Fahne, Am Weg) und in Leveln zu zweit **Zu zweit**
  (Räuberleiter, Zwei Platten, Doppelpass, Schleusenkammer, Turm, Sackaufzug, Flügelbremse, Bretterboden,
  Tür mit Riegel); rechts daneben immer der Radierer. Darüber die Bausteine des gewählten Reiters.
  Tippen setzt, Ziehen mit Boden, Wasser, Plattform, Steg, festem Steg, Glatteis, Bretterboden und Wind
  zieht einen Streifen, Ziehen mit den anderen und Wischen mit zwei Fingern schiebt die Ansicht. Nochmal
  auf einen Baustein tippen nimmt seine nächste Stufe (etwa Kahn „Kurz“ oder „Weit“, Pokal, Revier);
  das Wort dazu steht kurz oben. Was ein Baustein braucht, bringt er mit: Der Kahn gräbt seinen Graben,
  die Flügelbremse stellt ihre Mühle dazu. Bilder, die nur eine Kulisse hat (Hafen, Meer, Moor, Dorf),
  lädt der Levelmaker erst, wenn ein Baustein sie braucht. Oben „← Fertig“, Rückgängig ↶,
  Wiederholen ↷, „▶ Von vorn“ und „▶ Ab hier“, darunter das ganze Level klein: Antippen springt
  dorthin. Mit der Tastatur: Esc zurück, Strg+Z, Strg+Y, Pfeile.
- **Was die Regeln sagen**, steht oben in der Sicht, rot, wenn etwas nicht geht; Antippen springt zur
  Stelle. Zwischen Kanten, die nur mit einem Sprung zu erreichen sind, steht ein Bogen: grün „Sprung
  passt“, rot „Zu weit“ oder „Zu hoch“. Was fährt (Kahn, Wagen, Lore …), zählt dabei als Boden;
  rot wird es nur an Wegen (Boden, Plattform, Steg, Dinge), nicht an Dach oder Galerie eines Bausteins.
  Fahnen und Pokalgrenzen setzt der Levelmaker selbst.
- **Probieren** (erst mit Ziel und mindestens drei Bällen): „▶ Von vorn“ beginnt immer am Start.
  „▶ Ab hier“ beginnt an der ersten Fahne in der linken Bildhälfte, sonst an der letzten davor; über
  ihr steht im Bau das Schild „Ab hier“, am Anfang des Levels ist es der Start. Zu zweit wählt vorher
  Spieler 2 sein Profil. Am Ende oder über die Pause geht es zurück zum Bauen, an dieselbe Stelle.
  Probieren bringt keine Medaille, keine Fanshop-Punkte und keinen Fortschritt.
- **Gespeichert** wird nach jeder Änderung, nur auf diesem Gerät. Wer ein Profil löscht, löscht seine
  Entwürfe mit.
- **Für den Markt** merkt sich ein Entwurf den Lauf, wenn das Kind es mit „Von vorn“ bis ins Ziel
  geschafft hat („Jetzt kannst du es im Markt zeigen.“). Ein Lauf „Ab hier“ zählt nicht; das sagt das
  Spiel beim Start und am Ziel („Für den Markt zählt nur „Von vorn“.“). Ändert das Kind danach etwas,
  passt der Lauf nicht mehr, und es muss wieder durchspielen.
- **Nur im Entwicklungsserver** steht auf der Liste „Eingebaut (DEV)“: Jedes eingebaute Level öffnet sich
  dort im Levelmaker, „Sichern“ lädt es als Bauplan herunter, unverändert mit derselben Prüfsumme.

**Der Markt** ([ADR 0099](../decisions/0099-levelmarkt.md)) zeigt Level, die Kinder im Levelmaker
gebaut haben. Oben die Reiter **Neu**, **Beliebt** (Favoriten doppelt, Fußbälle einfach, beides aus den
letzten 30 Tagen), **Beste** (Schnitt der Fußbälle, gerechnet, als hätten schon drei Profile drei
gegeben) und **Meine**, rechts der Filter **Alle Level / Nur allein / Nur zu zweit**; acht Karten je Seite. Eine
Karte zeigt Name, Kulisse, „von …“ mit dem Namen aus der Wortliste und die Fußbälle. Die Seite eines
Levels hat **Spielen**, **Favorit** (Herz), **Melden** (drei Gründe: „Nicht schaffbar“, „Gemein
gebaut“, „Unpassendes Bild“) und darunter fünf Fußbälle zum Antippen; das eigene Level kann man nicht
bewerten oder melden, dafür steht dort sein Status und „Aus dem Markt“. Zu zweit wählt vorher
Spieler 2 sein Profil. Am Ziel gibt es beim ersten Schaffen 10 Fanshop-Punkte, für eigene Level
keine; Bestenliste und Erfolge zählen Markt-Level nicht.

**Einreichen** („Meine“, „Level einreichen“) zeigt die Entwürfe des Profils mit „✓ Selbst
geschafft“, „Noch nicht geschafft“ oder „Schon im Markt“. Danach wählt das Kind bis zu drei
Merkmale aus der Wortliste und tippt „In den Markt!“. Der Dienst nimmt das Level an, der
Prüf-Arbeiter spielt den Lauf nach; bis dahin steht unter „Meine“ „Wird geprüft“. Höchstens drei
am Tag, 20 im Markt. Ist der Schalter **„Level im Markt teilen“** aus (unter „Für Erwachsene“ beim
Levelmaker, zuerst an), kann das Kind weiter Level aus dem Markt spielen, aber keine einreichen.
**Favoriten** liegen auf dem Gerät mitsamt dem Level und stehen in der Levelauswahl im Reiter
„Favoriten“, spielbar auch ohne Netz; beim Dienst liegt nur, welches Profil welches Level gemerkt
hat, damit sie auf anderen Geräten auch da sind. Ohne „Online“ trägt die Kachel ein Schloss, und
der Markt sagt „Der Markt ist noch nicht eingeschaltet.“ und „Dafür muss ein Erwachsener „Online“
einschalten.“ (den Hinweis auf die Favoriten nur, wenn es welche gibt), ohne Reiter und Filter, und
führt über „Für Erwachsene“ zur Elternschranke.

**Online** ([ADR 0066](../decisions/0066-ein-schalter-online.md)) ist ein Schalter je Gerät hinter der
Elternschranke, zuerst **aus**. Er schaltet alles an, was der Bau kennt: Weiterspielen auf anderen
Geräten, Online zu zweit, die Bestenliste, und er öffnet den Fanshop. Kennt der Bau nichts davon
(keine der Variablen `VITE_ABGLEICH_DIENST`, `VITE_TREFF_DIENST`), gibt es den Schalter nicht und der
Fanshop ist offen. Die Seite erklärt Eltern je Funktion in einem kurzen Satz, was sie bringt;
**„Mehr dazu“** zeigt die genauen Sätze, was dafür ins Internet geht, ohne Adressen. „Datenschutz“
führt zur Datenschutzerklärung, sobald der Bau sie ausliefert;
was gilt, steht als Satz da („Online ist aus.“), ist rot gefüllt mit Haken, und die Wahl steht beim
Öffnen darauf. Bei „Aus“ steht darunter, ob trotzdem etwas ins Internet geht: nur Fehlerberichte,
wenn die an sind. Den Levelmaker nennt die Seite mit („Eigene Level bauen geht nur mit „Online“.“),
und „Mehr dazu“ verteilt die Sätze auf Blätter („Nächste ▶“), statt sie kleiner zu setzen. Die
Elternseite des Levelmakers sagt bei „Aus“ in Rot, dass Bauen nur mit „Online“ geht, und hat dort
den Knopf „Online einschalten“. Wer vorher einen der drei früheren Schalter an hatte, hat Online an.

Ist Online aus, zeigt das Spiel Kindern, wo es etwas mit Online gibt, und schickt sie zu einem
Erwachsenen, überall mit demselben Satz „Dafür muss ein Erwachsener „Online“ einschalten.“: Die
Kacheln Fanshop, Markt, Bestenliste und Levelmaker tragen ein Schloss; Antippen des Fanshops zeigt
„Hier holst du dir Sachen für deinen Wolf.“ und den Satz; unter „Zu zweit“ trägt „Online“ ein
Schloss und sagt es für Online zu zweit; die Bestenliste sagt „Die
Bestenliste ist noch nicht eingeschaltet.“ und den Satz; „Ich hab schon einen Wolf“ sagt „Das muss hier erst ein
Erwachsener einschalten.“ Von sich aus erscheint einmal je
Sitzung unter „Wer spielt?“ eine Zeile dazu. Punkte sammelt jedes Kind auch offline, und was sein
Wolf trägt, behält er, auch im Level. Über „Für Erwachsene“ auf diesen Seiten geht es über die
Elternschranke zum Schalter; nach „An“ geht es gleich dorthin weiter, wohin das Kind wollte.

**Weiterspielen auf anderen Geräten** ([ADR 0052](../decisions/0052-weiterspielen-auf-anderen-geraeten.md))
gibt es nur, wenn das Spiel mit einer Dienstadresse gebaut ist; sonst fehlen alle Knöpfe dafür und
das Spiel fragt nie ein Netz. Ist „Online“ an, gleicht jedes Profil still mit dem Abgleich-Dienst ab (beim
Öffnen des Menüs, nach jedem Erfolg, beim Profilwechsel). Unter „Profile“ zeigt der Knopf **„Karte zum
Weiterspielen“** die Karte: Wolf, Name, acht Bildzeichen (10 Minuten gültig) und einen QR-Code
(gilt bis „Neue Karte“), druckbar über eine eigene Druckansicht. Auf dem anderen Gerät: bei „Wer spielt?“
oder auf der Namensseite **„Ich hab schon einen Wolf“** und die acht Bilder tippen, die Karte vor die
Kamera halten (nur wo der Browser QR-Codes kennt) oder den QR-Code mit der Handykamera scannen.
`?level=` gleicht nie ab.

```bash
(cd server && npm install)                # einmal: Abhängigkeiten des Dienstes, nur in server/
npm run abgleich-dienst                   # Dienst auf http://127.0.0.1:5290
VITE_ABGLEICH_DIENST=/api npx vite        # Spiel, das ihn kennt; Vite reicht /api/… an 5290 weiter
```

In Git Bash `MSYS_NO_PATHCONV=1` davor, sonst wird aus `/api` ein Windows-Pfad.

Der Dienst speichert in Postgres; ohne Datenbank-Variablen nimmt er PGlite in
`server/daten/pglite` (nicht eingecheckt): je Profil ID, Hash des Geheimnisses, den Stand und
den letzten Abgleich, keine IP. Das Schema legt er beim Start selbst an, auf die Datenbank wartet
er. Einstellungen nur über Umgebungsvariablen:

| Variable | |
|---|---|
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` | die Datenbank (oder `DATABASE_URL`) |
| `ABGLEICH_DB_PASSWORT_DATEI` | Datei mit dem Passwort (Docker-Secret) |
| `ABGLEICH_PORT`, `ABGLEICH_HOST` | 5290, 127.0.0.1 (im Container 0.0.0.0) |
| `ABGLEICH_PFAD` | Präfix vor allen Wegen, Vorgabe leer (`/profil/…`, `/gesund`) |
| `ABGLEICH_HERKUNFT` | wer per Browser fragen darf (CORS), kommagetrennt, genau verglichen; leer: niemand von woanders |
| `ABGLEICH_VERTRAUTER_PROXY` | wessen `X-Forwarded-For` zählt; leer: niemandes |
| `FEHLER_LESEN_TOKEN` | Token für `GET /fehler/uebersicht` (mindestens 24 Zeichen), oder `FEHLER_LESEN_TOKEN_DATEI` (Docker-Secret); fehlt beides, gibt es den Leseweg nicht. `POST /fehler` nimmt der Dienst immer an |

`GET /gesund` fragt die Datenbank (sonst 503); bei `SIGTERM` lässt der Dienst laufende Anfragen
zu Ende gehen. Fehlerberichte des Spiels nimmt er unter `POST /fehler` an (siehe unten,
„Fehlerberichte“).

**Im Betrieb** ([ADR 0054](../decisions/0054-spiel-und-abgleich-im-eigenen-betrieb.md)) laufen Spiel und Dienst
als zwei Images: das Spiel unter `https://games.fehntjer-woelfe.de` (Caddy, `deploy/Caddyfile`,
mit CSP; einbetten darf die Vereinsseite), der Dienst unter `https://api.fehntjer-woelfe.de` mit
eigenem Postgres. **Phase 1** ist das Spiel ohne Dienstadresse – ohne Abgleich, ohne Knöpfe
dafür, ohne Anfragen ins Netz; **Phase 2** baut es mit
`VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de`,
`VITE_TREFF_DIENST=wss://api.fehntjer-woelfe.de/treff` und `VITE_BESTENLISTE=an`. Phase 2 läuft
seit dem 25.12.2026 als Proof of Concept ([ADR 0064](../decisions/0064-online-funktionen-als-poc-im-betrieb.md)).
Die Werte kommen aus den Repository-Variablen `ABGLEICH_DIENST`, `TREFF_DIENST` und `BESTENLISTE`.
Die CI (`.github/workflows/images.yml`) baut Spiel, Abgleich, Treff und Prüfer nach
`ghcr.io/ftrauernicht/fehntjer-woelfe-spiel`, `…-abgleich`, `…-treff` und `…-pruefer`,
`:<commit>` bei jedem Push, `:betrieb` bei jedem Push auf `main`
([ADR 0062](../decisions/0062-betrieb-folgt-main.md)).

```bash
docker build -f server/Dockerfile -t fehntjer-woelfe-abgleich .        # aus dem Wurzelordner
docker build -f deploy/spiel.Dockerfile -t fehntjer-woelfe-spiel .     # Phase 1
docker build -f deploy/spiel.Dockerfile --build-arg VITE_ABGLEICH_DIENST=https://api.fehntjer-woelfe.de -t fehntjer-woelfe-spiel .
```

**Die weltweite Bestenliste** ([ADR 0060](../decisions/0060-weltweite-bestenliste.md)) gibt es nur
in einem Bau mit Dienstadresse **und** `VITE_BESTENLISTE=an`; sonst fehlen Kachel, Szene und das
Mitschreiben ganz. In diesem Bau schreibt das Spiel jeden Lauf mit (Tasten und Bildlänge je Bild) und
legt beim Tor den besten je Profil, Level und Kategorie in IndexedDB ab, auch ohne Netz. Eingereicht
wird erst, wenn hinter der Elternschranke „Online“ an ist. Die Kachel **„Bestenliste“** zeigt je Level und Kategorie (allein, zu zweit)
die ersten zehn, den eigenen Platz und den Status des eigenen Laufs („noch nicht eingereicht“,
„wird geprüft“, „eingetragen“, „nicht anerkannt“). Ein eingereichter Lauf steht sofort mit den
Werten des Geräts in der Liste, etwas blasser und mit einer kleinen Sanduhr („wird noch geprüft“),
bis die Prüfung ihn bestätigt oder verwirft; unten steht dann „Deine Zeit steht schon drin und wird
noch geprüft.“ Vorläufig kommen nur mögliche Werte hinein (nicht mehr Bälle, als das Level hat,
Platin nur mit allen, keine Zeit unter einer Untergrenze je Level) und höchstens zwei Läufe je
Profil zugleich ([ADR 0080](../decisions/0080-pruefer-heilt-und-bestenliste-vorlaeufig.md)). Das Level wechseln ◀ und ▶, die Kategorie zwei
Knöpfe darunter. Gibt es ein Level nur zu zweit (die Schleuse, das Wallheckenland), steht dort ein einziger Knopf
„Nur zu zweit“; beim Weiterblättern kehrt die gewählte Kategorie zurück. Pfeile wählen einen Knopf, Enter nimmt, Esc geht zurück, am Gamepad Steuerkreuz
oder Stick, A und B. Läufe online zu zweit kommen aus
der Aufzeichnung des Gleichlaufs in dieselbe Liste „zu zweit“.

In der Liste **„zu zweit“** steht ein Lauf unter beiden Namen, etwa „Flinker Wolf 7 · 4821 &
Mutiger Otter 12 · 9310“, Spieler 1 vorn ([ADR 0086](../decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)).
Jedes Kind reicht den Lauf für sein eigenes Profil ein: am selben Gerät das Gerät für beide Profile,
online jedes Gerät für seins. Erst wenn beide eingereicht haben, stehen beide Namen da; bis dahin
steht der Eintrag unter dem einen. Je Paar gibt es einen Eintrag mit seinem besten Lauf; wer mit
verschiedenen Partnern spielt, kann mehrmals in der Liste stehen. Der Eintrag gilt für beide als
eigener: hervorgehoben, und unten steht „Dein Platz“. Spielt Spieler 2 ohne Profil, heißt der
Eintrag „Flinker Wolf 7 · 4821 & Gast“. Wird ein Profil gelöscht, verschwindet sein Name, der Lauf
bleibt unter dem anderen stehen. Lange Namen werden kleiner geschrieben, damit sie in die Zeile
passen.

Eingetragen wird nur, was ein **Prüf-Arbeiter** nachgespielt hat: Er holt Läufe aus der Datenbank
des Dienstes und spielt sie in kopflosem Chromium auf einer eigenen Prüfseite nach. Technische
Fehler verwerfen keinen Lauf ([ADR 0080](../decisions/0080-pruefer-heilt-und-bestenliste-vorlaeufig.md)):
Kommt der Browser nicht hoch, bleibt der Lauf in der Warteschlange, der Arbeiter meldet sich
ungesund und versucht es regelmäßig wieder. Abgelehnt wird nur, was beim Nachspielen nicht ins Ziel
kommt oder bei gesundem Browser dreimal die Frist sprengt.
Jeder Lauf trägt die Regelfassung, nach der er gespielt wurde (`regel`), und wird nach genau
dieser nachgespielt; ein Lauf ohne das Feld stammt von vor ADR 0082 und springt nach der alten
Regel bei gehaltener Taste weiter. So bleiben eingetragene Läufe nachspielbar, und ein Gerät mit
einem älteren Stand reicht weiter ein, was es gespielt hat
([ADR 0082](../decisions/0082-sprung-nur-bei-neuem-druck.md)).

```bash
npx vite build --mode pruefen                                  # Prüfseite nach ausgabe/pruefen/
ABGLEICH_BESTENLISTE=an npm run abgleich-dienst                # Dienst mit den Wegen /bestenliste/…
(cd server && PRUEFER_SEITE=../ausgabe/pruefen node pruefer/arbeiter.mjs)   # Arbeiter, gleiche Datenbank
MSYS_NO_PATHCONV=1 VITE_ABGLEICH_DIENST=/api VITE_BESTENLISTE=an npx vite
# Markt dazu: ABGLEICH_MARKT=an beim Dienst, VITE_MARKT=an beim Spiel
```

| Variable | |
|---|---|
| `ABGLEICH_BESTENLISTE` | `an`: der Dienst bietet `/bestenliste/lauf`, `/stand`, `/liste`; sonst gibt es sie nicht |
| `ABGLEICH_MARKT` | `an`: der Dienst bietet `/markt/einreichen`, `/liste`, `/level`, `/bewerten`, `/melden`, `/favorit`, `/favoriten`, `/zurueckziehen`; der Arbeiter prüft eingereichte Level mit (ADR 0099) |
| `ABGLEICH_ZIEL` | nur Vite: wohin `/api` geht, Vorgabe `http://127.0.0.1:5290` |
| `PRUEFER_SEITE` | Ordner der gebauten Prüfseite oder ihre Adresse |
| `PRUEFER_PARALLEL`, `PRUEFER_FRIST_MS` | Browser zugleich (1), Zeit je Lauf (120000) |
| `PRUEFER_PORT`, `CHROMIUM_PFAD`, `PRUEFER_CHROMIUM_SCHALTER` | erster DevTools-Port (9520), Chromium, zusätzliche Schalter |
| `PRUEFER_SELBSTTEST_MS`, `PRUEFER_WIEDERHOLEN_MS` | Selbsttest ohne Läufe (300000); kaputt: neuer Versuch (60000) |
| `PRUEFER_GESUND_DATEI` | Gesundheitsauskunft, Vorgabe `fehntjer-woelfe-pruefer/gesund.json` im Temp-Ordner (Ordner 0700, Datei 0600) |
| `PRUEFER_GESUND_HOECHSTENS_MS` | nur für die Abfrage: so alt darf der letzte Erfolg sein (900000) |

Die Datenbank-Variablen sind dieselben wie beim Dienst. Das Image des Arbeiters baut
`deploy/pruefer.Dockerfile`; im Betrieb läuft es seit dem 25.12.2026. Chromium bekommt vom Arbeiter
selbst ein beschreibbares HOME im Temp-Ordner; der Container braucht dafür nur ein beschreibbares
`/tmp`. Ob der Arbeiter arbeiten kann, sagt

```bash
node server/pruefer/gesund.mjs    # Exitcode 0 gesund, 1 nicht; eine Zeile, warum
```

Das Image nutzt es als `HEALTHCHECK`: gesund, wenn der letzte Selbsttest (Datenbank antwortet,
Browser mit Prüfseite kommt hoch) oder das letzte Nachspielen geklappt hat und höchstens
15 Minuten her ist. Ohne Läufe prüft sich der Arbeiter alle fünf Minuten selbst.

Im Menü: **Pfeile** oder WASD wählen, **Enter** oder Leertaste nimmt, **Esc** geht eine Ebene
zurück. Maus und Finger lösen beim Loslassen aus, je Finger für sich: Ein aufliegender
Handballen oder ein zweiter Finger schluckt keinen Tipp (vier Zeiger von Anfang an,
[Fingertipps in Phaser](../wissen/2026-12-24-fingertipps-in-phaser.md)). Gespeichert wird nur im Browser:

| Schlüssel | |
|---|---|
| `fehntjer-woelfe:einstellungen` | Hintergrund, Knöpfe zum Antippen, „Online“ und ob es das Bonus-Quiz gibt, für das ganze Gerät; dazu `abgleich` und `bestenliste` gleich `online`, für ältere Fassungen ([ADR 0066](../decisions/0066-ein-schalter-online.md)) |
| `fehntjer-woelfe:einwilligung` | wann und zu welcher Fassung der Seite „Online einschalten?“ ein Erwachsener eingewilligt hat; nur auf dem Gerät, nie gesendet. Ohne sie, oder zu einer älteren Fassung, ruht „Online“ ([ADR 0109](../decisions/0109-einwilligung-und-sicheres-loeschen.md)) |
| `fehntjer-woelfe:loeschen` | Löschaufträge an den Abgleich-Dienst (Profil-ID und Geheimnis), bis der Dienst sie bestätigt; danach ist der Schlüssel weg ([ADR 0109](../decisions/0109-einwilligung-und-sicheres-loeschen.md)) |
| `fehntjer-woelfe:profile` | die Profile (höchstens 8) und wer gerade spielt ([ADR 0047](../decisions/0047-profile-auf-dem-geraet.md)) |
| `fehntjer-woelfe:profil:<id>:erfolge` | der Fortschritt eines Profils; weitere Teile eines Kindes liegen daneben, etwa `…:fanshop` (mit dem Bonuskonto aus dem Quiz), `…:zusammen` (zu zweit geschafft, [ADR 0078](../decisions/0078-punkte-fuer-gemeinsam-geschaffte-level.md)) und `…:quiz` (Klasse und Lernkartei, [ADR 0087](../decisions/0087-bonus-quiz-nach-dem-level.md)) |
| `fehntjer-woelfe:profil:<id>:abgleich` | Geheimnis und letzter Abgleich des Profils; bleibt auf dem Gerät ([ADR 0052](../decisions/0052-weiterspielen-auf-anderen-geraeten.md)) |
| `fehntjer-woelfe:entwurf:<id>` | ein Entwurf des Levelmakers, mit dem Lauf fürs Einreichen und der Nummer im Markt ([ADR 0094](../decisions/0094-levelmaker-und-markt.md), [0099](../decisions/0099-levelmarkt.md)) |
| `fehntjer-woelfe:marktfavorit:<profil>:<level>` | ein Favorit aus dem Markt mit dem ganzen Level, damit er ohne Netz spielbar ist ([ADR 0099](../decisions/0099-levelmarkt.md)) |
| IndexedDB `fehntjer-woelfe-laeufe` | nur im Bau mit Bestenliste: je Profil, Level und Kategorie der beste Lauf und sein Status ([ADR 0060](../decisions/0060-weltweite-bestenliste.md)) |

Wer nur öffnet, hinterlässt nichts. Alles, was zu einem Profil gehört, trägt
einen Änderungszeitpunkt und lässt sich ohne Konflikt zusammenführen (`src/logik/abgleich.ts`);
dieselbe Funktion rechnet im Spiel und im Abgleich-Dienst.

In der **Levelauswahl** ist offen das erste Level und jedes, dessen Vorgänger geschafft ist, allein
oder zu zweit ([ADR 0083](../decisions/0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md)); dorthin führt auch „Weiter“. Je
Level merkt sich der Browser den besten Rang, die meisten Bälle und die beste Zeit. Oben stehen
zwei Reiter, **„Level“** und **„Zusammen“** (mit `?buehnen` dazu „Probebühnen“). Die Kacheln
stehen in einem Raster, das sich nach ihrer Zahl richtet: bis acht groß in zwei Reihen, bis zwölf
flacher in drei Reihen zu vier. Erst darüber wird geblättert, in gleich vollen Seiten, mit den
Rundpfeilen links und rechts ([ADR 0059](../decisions/0059-levelauswahl-raster-reiter-blaettern.md)).
Jede Kachel unter „Level“ zeigt die vier Medaillenplätze des Levels, Bronze bis Platin: erreicht farbig,
offen grau. So sieht man, wo noch Punkte zu holen sind. Eine Medaille, die nur zu zweit geholt ist,
ist ebenfalls farbig und trägt unten rechts ein Schild mit einer 2; unten auf der Kachel steht weiter
das Ergebnis allein. Koop-Kacheln unter „Zusammen“ zeigen ihre Medaillen ohne Schild. Zu zweit
Geschafftes öffnet kein weiteres Level ([ADR 0078](../decisions/0078-punkte-fuer-gemeinsam-geschaffte-level.md)).
Ein Band unten auf der Wiese nennt die Tasten oder sagt, warum ein Level zu ist; es überdeckt nie
eine Kachel. Pfeiltasten wählen, links und rechts auch über den Seitenrand; hoch aus der oberen
Reihe führt auf die Reiter. Bild auf/ab blättert, Tab wechselt den Reiter. Maus und Finger tippen
Kachel, Reiter und Pfeil direkt an. Esc oder der Pfeil oben links führen zurück ins Menü.
`?level=<name>` an der Adresse führt direkt ins Level, auch in ein gesperrtes; ohne Menü und ohne
Auswahl.

**Glatteis und Boßelkugeln** gibt es in Level 7, „Boßeln im Winter“
([ADR 0090](../decisions/0090-glatteis-und-kloots-beim-bosseln.md)). Auf den hellblauen Eisstellen
kommt der Wolf langsamer in Fahrt und rutscht knapp vier Kacheln weiter, wenn man loslässt; wer
hockend mit Schwung hineinkommt, schlittert unter dem niedrigen Steg durch. Ein Boßler am Straßenrand
ruft „Kugel kommt!“, holt aus und lässt die Kugel dem Wolf entgegenrollen. Wer drüberspringt oder
oben über die Dächer geht, merkt nichts; wen sie erwischt, den stößt sie ein Stück zurück, ohne
Karte und ohne Punktverlust. Hinter dem zweiten Werfer quert eine Nebenstraße: Kommt dort ein Auto,
ruft er „Auto!“, geht an den Rand und wirft nicht, bis es vorbei ist. Wer am Zebrastreifen wartet,
für den hält das Auto wie im Dorf. Einzeln ausprobieren: `?level=bosseln-probe` (nur im Entwicklungsbau,
in der Auswahl mit `?buehnen`).

**Soden und Loren** gibt es in Level 8, „Im Moor“
([ADR 0093](../decisions/0093-soden-und-lore-im-moor.md)). Die grünen Polster im Moorwasser tragen,
aber wer stehen bleibt, sinkt langsam mit ein: Die Sode wackelt, es blubbert. Nach zweieinhalb
Sekunden sind die Pfoten nass, und es geht zurück zum letzten Rettungspunkt wie nach jedem Sturz ins
Wasser. Wer weiterläuft, merkt kaum etwas; ist man herunter, taucht die Sode wieder auf. Über die
breiten Stellen fährt die Lore der Moorbahn: aufspringen, mitfahren, am anderen Ufer absteigen. Leer
kommt sie zurück.

Pfeiltasten oder WASD, Leertaste springt, X tritt, unten hockt. Ein Gamepad geht ebenso:
Steuerkreuz oder Stick, A springt, X oder B tritt. Auf Handy und Tablet sind von Anfang an
Knöpfe da, auf anderen Geräten ab der ersten Berührung: links ◀ ▶ ▼, rechts Springen (dicker
Pfeil nach oben) und Treten, oben rechts „?“ (Aufgabe nochmal), Neustart und ☰ (Pause), am
Ziel „weiter“. Nur ihre Fläche ist durchscheinend; Ring und Zeichen sind weiß mit dunklem Rand,
damit man sie auf Himmel und Erde findet ([ADR 0068](../decisions/0068-handy-drehen-knoepfe-auftrag.md)).
Eine Taste blendet sie wieder aus; das Zahnrad im Menü stellt sie unter „Knöpfe zum Antippen“ auf Von selbst, An oder Aus.
„Aus“ nimmt nur die Steuerknöpfe weg (◀ ▶ ▼, Springen, Treten). „?“, Neustart und ☰ bleiben, solange
mit dem Finger gespielt wird; sonst kommt ein Kind am Tablet nicht mehr aus dem Level. Mit dem
Finger bietet das Zahnrad „Aus“ darum nicht an, nur wenn es schon gespeichert ist. Auf Bildschirmen
mit 120 Hz rechnet das Level nur jedes zweite Bild; die Knöpfe „?“, Neustart, ☰ und „weiter“
gelten trotzdem in jedem Bild (`werkzeug/menue-pruefen.mjs`, Abschnitt 4). Ein Knopf zählt nur,
solange der Browser den Finger noch als aufliegend meldet. Geht die Seite in den Hintergrund
(Bildschirm aus, anderer Tab, Fenster ohne Fokus), sind alle Knöpfe und Tasten los, auch wenn das
Loslassen selbst nie ankam; nimmt der Browser einen Finger für eine Geste weg (pointercancel), ebenso.
Nach „Weiter“ in der Pause drückt darum nichts mehr, was vorher lag (`werkzeug/auswahl-pruefen.mjs`).
Gesprungen wird bei jedem neuen Druck auf die Sprungtaste oder den Sprungknopf. Wer sie
gedrückt hält, springt einmal und bleibt nach der Landung stehen; für den nächsten Sprung
lässt man kurz los und drückt neu. Wer kurz vor dem Aufsetzen neu drückt (bis 0,12 s
vorher), springt gleich beim Aufsetzen weiter. Das gilt für Tastatur, Finger und Gamepad
gleich, allein, zu zweit und online ([ADR 0082](../decisions/0082-sprung-nur-bei-neuem-druck.md),
`werkzeug/sprung-pruefen.mjs`). Allein und mit
Steuerknöpfen darf die Kamera 200 Spielpixel über den linken Levelrand hinaus: Am Start steht der
Wolf so rechts neben ◀ ▶ ▼ statt darunter. Die Welt bleibt dieselbe, der Wolf startet an derselben
Stelle, und die Bestwege rechnen damit Bild für Bild gleich ([ADR 0074](../decisions/0074-elternschranke-zahl-als-wort.md)).

Im Menü bedient der erste Gamepad jede Seite: Steuerkreuz oder Stick wählen, A nimmt, B geht
zurück ([ADR 0092](../decisions/0092-ersteinrichtung.md)).

Das Spiel merkt sich für die ganze Seite, womit gerade gespielt wird: Tastatur, Finger oder
Gamepad. Nur mit der Tastatur stehen die Tastenzeilen unter den Menüs, nur dann nennen Aufgabe,
Tor und Ziel Tasten. Mit dem Finger sprechen sie von Knöpfen, die Hilfe zeigt den ?-Knopf statt
der Taste I.

**Die Aufgabe** steht am Levelanfang in der Bildmitte, bis der Wolf sich zum ersten Mal bewegt
(laufen, springen, ducken, treten, mit Taste, Gamepad oder Finger). Taste I oder der ?-Knopf
holen sie zurück, bis zur nächsten Bewegung, höchstens 14 Sekunden. Ist schon etwas geschafft,
steht der Stand dabei: ein Haken hinter „Tritt 8 Bälle … weg.“, sonst etwa „Noch 3 Bälle.“ und
„Noch 12 Punkte.“ hinter „Füll den Pokal bis Bronze.“. Sind die Steuerknöpfe aus („Knöpfe: Aus“
mit dem Finger), nennt die Aufgabe keinen Ball-Knopf. Nach einem Neustart mit R,
↻ oder „Nochmal“ in der Pause kommt sie im selben Level nicht wieder groß; wer das Level neu wählt, sieht ihn wieder.

**Pause** ([ADR 0069](../decisions/0069-pause-im-level.md)): **Esc**, ☰ oben rechts oder **Start**
am Gamepad halten das Level an. Drei große Knöpfe: **▶ Weiter** (vorgewählt), **↻ Nochmal**
und **☰ Zu den Leveln**. Pfeile wählen, Enter nimmt, Esc spielt weiter; mit dem Finger tippt man den Knopf,
am Gamepad A nimmt, B oder Start spielt weiter. Verschwindet die Seite (anderer Tab, Anruf), geht
die Pause von selbst auf. Zu zweit hält die Pause beide an. Die Pause hält das ganze Level an:
Uhr, Physik und das Laufbuch stehen, ein Lauf mit Pause endet genau wie einer ohne. Am Ziel führen
Esc und ☰ direkt zur Levelauswahl. Wenn das Spiel sich selbst taktet (Bot, Messung, Nachspielen),
geht keine Pause auf. Allein startet R weiterhin sofort neu. ↻ mit dem Finger fragt allein erst:
Die Pause geht auf, „↻ Nochmal“ ist gewählt, ein zweiter Tipp fängt neu an. Am Ziel fängt ↻ sofort
neu an ([ADR 0107](../decisions/0107-elternseiten-hochkant-und-testrunde.md)).

**Zu zweit fragt die Pause beide** ([ADR 0076](../decisions/0076-raum-bleibt-und-zustimmung-zu-zweit.md)):
„↻ Nochmal“ und „☰ Zu den Leveln“ nehmen den Lauf auch dem anderen, darum steht dann groß die Frage
(„↻ Nochmal von vorn?“) mit zwei Wölfen und „Beide springen für Ja.“ Spieler 1 sagt ja mit W,
Leertaste, Enter, dem Finger auf seinem Wolf oder A am ersten Gamepad, Spieler 2 mit Pfeil hoch oder
A am zweiten. Unter jedem Wolf steht seine Taste, nur wenn mit der Tastatur gespielt wird. ✗, Esc oder B
heißt nein. R und ↻ öffnen vor dem Ziel gleich diese Frage; nein spielt dann sofort weiter. Am Ziel
gilt R ohne Frage, es ist nichts mehr zu verlieren.

**Was ein Treffer kostet:** fünf Punkte, eine Karte und eine halbe Sekunde Taumeln ohne Steuerung.
Der Stoß wirft den Wolf ein Stück zurück, aber nie über eine Kante: Am Ufer, am Rand eines Pfahls oder
einer Stufe über dem Wasser bleibt er stehen. Wer schon über dem Wasser getroffen wird, fliegt weiter,
wohin der Stoß ihn trägt ([ADR 0073](../decisions/0073-rueckstoss-endet-an-der-kante.md)).

**Karten und zurück zum Start:** Bei einem Treffer springt eine gelbe Karte groß über dem Wolf auf
und fliegt in ihr Feld oben links; die dritte ist rot, ebenso die Karte fürs Auto. Die Punkte, die
ein Treffer kostet, fallen als Tropfen mit „−5“ aus dem Pokal, in seinem Metall. Geht es zurück an die Fahne, zeigt
eine Punktspur den Weg vom Platz des Unglücks zur Eckfahne, die Kamera fährt mit, und um die Fahne
gehen zwei Ringe auf. Die Regeln selbst ändern sich dadurch nicht; alles davon ist reine Anzeige
(`spiel/schiri.ts`), getaktet von der Spieluhr.

**Handy und Tablet:** Das erste Tippen mit dem Finger schaltet einmal ins Vollbild und, wo der
Browser es kann (Android), ins Querformat; der Knopf oben links im Menü schaltet es wieder ein.
Das iPhone kennt kein Vollbild für Webseiten: Dort „Teilen → Zum Home-Bildschirm“, dann startet
das Spiel mit eigenem Symbol ohne Browserleiste. Das Bild ist immer 720 hoch; auf einem
längeren Bildschirm wird es breiter statt mit Streifen (bis 21:9), man sieht seitlich etwas
mehr. Die Spielregeln hängen nicht an der Bildgröße.

**Als App** ([ADR 0079](../decisions/0079-als-app-auf-tablet-und-handy.md)): Nach dem ersten
Besuch legt ein Service Worker alle Dateien des Spiels auf dem Gerät ab, gut 7 MB. Danach startet es
auch ohne Internet. Online holt jeder Start den neuesten Stand; ein Update wird beim nächsten Start
aktiv, nie mitten im Spiel. Hat ein Kind am Tablet oder Handy sein erstes Level geschafft, fragt das
Spiel auf der Startseite des Menüs die Eltern: „Als App auf diesem Gerät? Startet schneller,
auch ohne Internet, ohne Browser.“ Dazu, was gleich bleibt: „Dasselbe Spiel mit demselben Spielstand,
kostenlos und ohne Werbung. Als App sendet es nichts zusätzlich.“ Neben den Knöpfen „Später“ und
„Installieren“ steht für das Kind: „Nicht sicher? Frag deine Eltern.“ Unter Chrome und Edge öffnet
„Installieren“ die Installation des Browsers. In Safari auf iPhone und iPad zeigt es eine Anleitung in
Bildern: „Teilen“ (iPhone unten, iPad oben rechts), dann „Zum Home-Bildschirm“. Die App hat dort einen
eigenen Speicher; das sagt schon die Frage („Dasselbe Spiel, kostenlos und ohne Werbung …“, dazu „Die
App hat einen eigenen Speicher und beginnt mit einem neuen Spielstand. Der Spielstand in Safari
bleibt.“). Profile kommen nur über Online und die Karte zum Weiterspielen mit. Nach „Später“ kommt das
Angebot genau einmal wieder, sobald zwei weitere Level geschafft sind, nach dem ersten Level also mit
dem dritten. Dort heißt der Knopf „Nein, danke“, und danach fragt das Spiel nicht wieder, ebenso nach
„Installieren“. Unter Zahnrad → Für Erwachsene steht „Als App installieren“, dort auch ein Satz, wie das Tablet
beim Spiel bleibt (am iPad „Geführter Zugriff“, auf Android „App anheften“). Auf Android steht dort
zusätzlich der Knopf **„Family Link“** ([ADR 0105](../decisions/0105-spielen-unter-family-link.md)):
Die App läuft in Chrome und startet nicht, wenn Chrome für das Kind gesperrt ist. Die Ansicht
„Mit Google Family Link“ nennt drei Schritte: „In Family Link bei Ihrem Kind Chrome erlauben.“,
„Unter „Google Chrome und Web“ „Nur genehmigte Websites erlauben“ wählen.“ und
„games.fehntjer-woelfe.de als genehmigte Website hinzufügen.“ Klein darunter: „Andere Seiten bleiben
gesperrt. Geht danach ein Teil des Spiels nicht, statt der Adresse nur fehntjer-woelfe eintragen.“
„Zurück“ oder Esc führen zur Frage zurück. Android erkennt das Spiel an der Kennung des Browsers, auch
wenn Chrome am Tablet die Desktop-Ansicht zeigt (Linux auf ARM mit Touchschirm). Im Angebot, das von
selbst kommt, und neben dem Tipp „anderer Browser“ fehlt der Knopf. Die ausführliche Anleitung für
Eltern: [`family-link.md`](family-link.md). In anderen Browsern
zeigt die Kachel nur einen Hinweis. Als App fehlt der Vollbild-Knopf, das Spiel hat ohnehin keine
Browserleiste.

**Wenn der Start hängt** ([ADR 0056](../decisions/0056-laden-in-paketen-webp-fingerabdruck.md), Nachtrag):
Scheitert das Spiel beim Start, bleibt die Ladeanzeige nicht stumm stehen. Sie sagt „Das Spiel ist
hängen geblieben.“ und zeigt „Noch mal versuchen“, sofort bei einem Fehler im Spiel, sonst 15 Sekunden
nach „100 %“, nach einer Minute ohne neue Daten oder wenn der Grafikspeicher ausgeht (der
WebGL-Kontext geht verloren und kommt nicht binnen 3 Sekunden zurück, dann auch mitten im Spiel). Darunter steht klein ein Fehlercode zum
Abschreiben: die erste Zeile der Meldung, die Stelle im Code, welcher Teil gerade lud, ob mit WebGL
(und größter Texturkante) oder Canvas gezeichnet wird, der Arbeitsspeicher, Browser und
Hauptversion, der Stand des Baus. Er enthält keine Adressen, Pfade oder Namen. Kommt das Spiel
doch noch, verschwindet der Hinweis wieder. „Noch mal versuchen“ wirft online die
Dateien weg, die der Service Worker gemerkt hat, und lädt neu; Profile und Spielstand bleiben.

**Fehlerberichte** ([ADR 0088](../decisions/0088-fehlerberichte.md)): Jeden unbehandelten Fehler aus
dem eigenen Code meldet das Spiel einmal an den Abgleich-Dienst, auch mitten im Spiel, dazu einen
verlorenen WebGL-Kontext und die Zeitgrenzen beim Start. Der Bericht enthält den gesäuberten
Fehlertext, die Stelle im gebauten Code mit den obersten fünf Stellen des Stapels, Szene, Level,
Spielart, Stand, Zeichenweg, Speicherstufe und Browser mit Hauptversion; nie Profil, Name,
Spielstand, eine Geräte-ID oder die Adresse der Seite. Gesendet wird nur in einem Bau mit
`VITE_ABGLEICH_DIENST`, nicht im Entwicklungsserver, nicht mit `?level=` (beides hebt
`?fehlerberichte=senden` für Prüfungen auf), nur online, je Fehler und Seitenaufruf einmal und
höchstens fünfmal am Tag je Gerät (Zähler `fehntjer-woelfe:fehlerberichte`, nur Tag und Zahl).
Der Schalter steht unter Zahnrad → Für Erwachsene → **Fehlerberichte**, zuerst auf „An“.

Der Dienst fasst je Fehler zusammen (Fehlertext, Stelle, Stand) und löscht einen Eintrag 90 Tage
nach dem letzten Auftreten. Lesen geht nur mit dem Token aus `FEHLER_LESEN_TOKEN` als Kopfzeile, nie
in der Adresse:

```bash
curl -s -H "Authorization: Bearer $FEHLER_LESEN_TOKEN" https://api.fehntjer-woelfe.de/fehler/uebersicht
curl -s -H "Authorization: Bearer $FEHLER_LESEN_TOKEN" "https://api.fehntjer-woelfe.de/fehler/uebersicht?nur=zaehlung&seit=2026-12-30"
```

Die Antwort: `zaehlung` (`eintraege`, `neu` seit `?seit=`, Vorgabe 24 Stunden, `letzte24h`,
`neu24h`, `meldungen`) und `liste`, das zuletzt Aufgetretene zuerst, je Eintrag `neu`, `anzahl`,
`erstes`, `letztes` (Millisekunden), `text`, `stelle`, `stapel`, `stand`, `szene`, `level`,
`browser` und `zeichner` mit Zählern. `?stand=JJJJ-MM-TT` zeigt nur Baue ab diesem Stand.

Eine Stelle lesbar machen: Im Leitstand sind die Stellen eines Berichts schon aufgelöst
([ADR 0108](../decisions/0108-quellkarten-fuer-den-leitstand.md)). Zum Spiel-Image veröffentlicht
der Image-Lauf (`images.yml`) die Quellkarten desselben Baus als eigenes Image
`ghcr.io/ftrauernicht/fehntjer-woelfe-quellkarten:<tag>` und als Artefakt `quellkarten-<tag>`
(90 Tage); lokal legt jeder Bau sie nach `ausgabe/quellkarten`. Ausgeliefert werden sie nie.

```bash
c=$(docker create ghcr.io/ftrauernicht/fehntjer-woelfe-quellkarten:<tag> nichts)
docker cp "$c:/assets" karten/assets && docker rm "$c"       # oder das Artefakt entpacken
node werkzeug/fehler-aufloesen.mjs "index-DQ5-Rz_Q.js:4001:7854" --karten karten
#   -> src/spiel/wolf-look.ts:78:14  in karteLaden
node werkzeug/fehler-aufloesen.mjs "<ganzer Fehlercode unter „Noch mal versuchen“>"   # lokaler Bau
```

**Tipp zum Browser** ([ADR 0084](../decisions/0084-tipp-anderer-browser.md)): Manche Tablets haben
als Standardbrowser nur eine einfache Hülle um die Android System WebView, etwa Jelly unter LineageOS.
Dort ruckelt das Spiel eher, und als App installieren lässt es sich nicht. Erkennt das Spiel so einen
Browser, sagt es den Eltern einmal, an Stelle des App-Angebots und ebenfalls erst nach dem ersten
geschafften Level: „In Chrome oder Firefox läuft das Spiel auf diesem Gerät oft flüssiger und lässt
sich als App installieren.“ Dazu der Hinweis, dass der Spielstand in diesem Browser bleibt und mit der Karte zum
Weiterspielen mitkommt (Zahnrad → Für Erwachsene → Profile, dafür muss „Online“ an sein). Ein Knopf
„Verstanden“, keine Links. Unter Zahnrad → Für Erwachsene → „Als App installieren“ steht derselbe
Tipp danach dauerhaft als Abschnitt „Anderer Browser“. Läuft das Spiel in einem unbekannten Browser
eine Minute lang im Level deutlich langsam (im Mittel unter 45 Bildern je Sekunde), kommt der Tipp
auch. In Chrome, Firefox, Samsung Internet, Edge und Safari kommt er nie, auf iPhone und iPad auch
nicht: Dort nutzt jeder Browser dieselbe Technik. Für die Erkennung liest das Spiel nur, was der
Browser über sich sagt, und misst die Bildrate. Nichts davon verlässt das Gerät.

Hochkant ist das Bild nur ein Streifen in der Mitte. Dann steht darüber ein gezeichnetes
Handy, das sich quer dreht, darunter „Quer halten“, schon während des Ladens
([ADR 0068](../decisions/0068-handy-drehen-knoepfe-auftrag.md)). Es verdeckt nichts; das
Spiel bleibt hochkant bedienbar. Antippen schiebt es weg, beim nächsten Levelstart und beim
nächsten Drehen ins Hochformat kommt es wieder. Mit Maus und Tastatur erscheint es nie, auch
nicht in einem schmalen Fenster.

**Anzeige im Level:** oben links in der Ecke, oben und links 20 Spielpixel vom Rand, der
Pokal, der sich füllt, die Karten (zu zweit je Spieler eine Reihe mit seiner Farbe darunter) und
„Fürs Stadion“ ([ADR 0067](../decisions/0067-medaillen-am-pokal-und-ein-bild-fuer-punkte.md)).
Links am Pokal hängen drei Medaillen auf den Dritteln, unten Bronze, dann Silber, oben Gold. Sie
sind grau und hohl, bis die Füllung ihre Marke erreicht; dann leuchten sie in ihrem Metall und
hüpfen, und kurz steht groß „Bronze!“, „Silber!“ oder „Gold!“ im Bild. Der Pokal füllt sich
bronzefarben, ab Silber silbern, ab Gold golden. Solange kein Ball verloren ist, funkelt er; das
ist Platin. Beim ersten verlorenen Ball fallen die Funken grau herunter und gehen aus, und neben
dem Pokal steht kurz „Platin weg!“ mit der Platin-Medaille. Töne gibt
es keine. Zu zweit ist es ein Pokal für beide. **Debugzeilen** (Animation, Tempo, Brücken, Stürze, Tor,
Platin, Tasten, Bildrate) sind zum Einstellen da, nicht fürs fertige Spiel, und darum zuerst aus:
**F3** im Spiel schaltet sie ein und aus, `?debug` an der Adresse schaltet sie gleich ein, auch
auf Handy und Tablet. Sie liegen halb durchsichtig über der Anzeige und verschieben nichts.

Die letzte Zeile misst die Bildrate: Bilder in der letzten Sekunde, mittlere und längste
Bilddauer, Aussetzer (Bilder über 25 ms, in denen das Spiel einen Rechenschritt nachholt, sichtbar
als Ruck) und die Zeichenstufe (Bildpunkte je Spielpixel). Schafft ein Gerät drei Sekunden lang im
Mittel keine 50 Bilder je Sekunde, senkt das Spiel die Stufe schrittweise von 2× bis 1× und hebt
sie bis zum Neuladen nicht wieder an ([ADR 0063](../decisions/0063-zeichenstufe-nach-bildrate.md)).
`?zeichnen=1` (oder `1.5`, `2`) setzt die Stufe fest, zum Vergleichen: `?debug&zeichnen=1`. Im Entwicklungsbau geht es
auch mit **^** (siehe „Das Debug-Menü“), und dort merkt der Browser sich die Wahl; im gebauten
Spiel gilt sie bis zum Neuladen. Kein Werkzeug und kein Bot liest diese Zeilen; verborgen schreibt
das Spiel sie nicht neu. **F2** öffnet das Debug-Menü (nur im Entwicklungsbau).

**Punkte für den Fanshop** gibt es für jede neue Medaille eines Levels (Bronze 10, Silber 10, Gold 15,
Platin 25), für jedes Mal durchs Tor (2) und für Meilensteine wie „Erstes Gold“
([ADR 0048](../decisions/0048-der-wolf-wird-im-spiel-umgefaerbt.md), `src/logik/fanshop.ts`). Ihr
Bild ist überall dieselbe goldene Medaille ([ADR 0067](../decisions/0067-medaillen-am-pokal-und-ein-bild-fuer-punkte.md)):
im Fanshop am Kontostand, an jedem Preis und auf „Kaufen“. Am Ziel steigt „+20“ mit der Medaille am
Wolf auf, fliegt in einen Zähler oben in der Mitte, und der zählt hoch. Wenn der Bot gespielt hat,
gibt es keine Punkte, und es fliegt nichts.
**Zu zweit** zählt ein geschafftes Level auch, aber jede Medaille bringt je Level nur einmal Punkte,
allein oder zusammen geholt ([ADR 0078](../decisions/0078-punkte-fuer-gemeinsam-geschaffte-level.md)).
Wer „Durchs Fehn“ zu zweit auf Gold schafft, hat die 35 Punkte; Gold allein bringt danach nur noch
die 2 fürs Tor. Koop-Level bringen ihre Medaillen wie ein Level der Saison. Meilensteine gibt es nur
allein. Lokal zu zweit bekommt das Profil, das spielt (Spieler 1), die Punkte, und „+N“ steigt bei
Spieler 1 auf. Hat Spieler 2 ein eigenes Profil gewählt, bekommt sein Profil nach denselben Regeln seine
Punkte, und bei ihm steigt ein zweites „+N“ auf: Spieler 1 zählt links, Spieler 2 rechts, jeder Zähler mit
dem Rand in der Farbe seines Schilds und dem Namen darunter
([ADR 0083](../decisions/0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md)). Online schreibt jedes
Gerät seinem eigenen Profil gut, „+N“ steigt beim eigenen Wolf auf.
`punkteBild()` in `src/spiel/punkte-bild.ts` zeichnet Medaille und Zahl für weitere Stellen.

**Das Bonus-Quiz** ([ADR 0087](../decisions/0087-bonus-quiz-nach-dem-level.md)): Nach einem Level, das
ein Kind allein geschafft hat, steht unter der Tafel „Geschafft!“ der Knopf **„★ Bonus holen?“**
(antippen, **B**, am Gamepad **Y**). Er ist freiwillig; Weiter, Nochmal und Levelauswahl gehen wie
immer. Ohne eingestellte Klasse steht auf dem Start „Frag deine Eltern, in welche Klasse du gehst. Bis
dahin gilt Klasse 1.“; gespielt wird dann mit Klasse 1, gemerkt wird nichts. Fünf Fragen ohne Uhr, drei große
Antworten (**1**, **2**, **3** oder wählen und Enter), **V** liest in Vorschule und Klasse 1 vor, wenn das
Gerät eine deutsche Stimme hat. Richtig wird grün; daneben zeigt „Fast! So geht's:“ die Lösung. Jede
richtige Antwort bringt 4 % der Punkte dieses Laufs, mindestens 1, nur für den Fanshop; die Bestenliste
bleibt, wie sie ist. Höchstens zehn Bonusrunden am Tag je Profil, die Sterne zeigen, wie viele noch
gehen; danach heißt der Knopf „Quiz üben?“, und es gibt keine Punkte. Ein Lauf ohne Punkte bringt
keinen Bonus, Üben geht trotzdem. **✕** oder **Esc** hört auf, ohne Bonus. Zu zweit gibt es kein Quiz.
Nach dem Quiz steht „+N Bonus“ unter dem Zähler. Mathe kommt aus Regeln nach dem Kerncurriculum
Niedersachsen und passt sich an; Fußballfragen kommen nur, wenn sie freigegeben sind, und erst ab
Klasse 1 ([Fragen für das Bonus-Quiz](quiz-fragen.md)). Vorschule und G-Jugend bekommen nur Mathe. **Die Klasse stellen Erwachsene
ein** ([ADR 0087](../decisions/0087-bonus-quiz-nach-dem-level.md), Nachtrag „Klasse“): „Klasse ändern“ im
Quiz und „Klasse“ unter Einstellungen zeigen zuerst „Die Klasse stellen deine Eltern ein. Frag sie
kurz.“ (vorgewählt „Zurück“), daneben führt „Für Erwachsene“ über die Elternschranke zur Klassenwahl.
Unter „Für Erwachsene“, „Bonus-Quiz“ gibt es das Quiz an oder aus und je Profil Klasse, Jugend,
Fragen und die Woche.

**Zu zweit** ([ADR 0049](../decisions/0049-lokal-zu-zweit.md)) spielen zwei Kinder an einem Gerät
dasselbe Level, in jedem Level: Spieler 1 mit **WASD** und **F** (tritt), Spieler 2 mit den
**Pfeilen** und **L**, oder jeder mit seinem Gamepad. Touch bleibt bei Spieler 1; am Tablet ohne
Controller sagt darum ein Hinweis vor der Levelauswahl, dass Spieler 2 eine Tastatur oder einen
Controller braucht. Weiter geht es trotzdem. Die Hilfe sagt dasselbe unter „Zu zweit“. R, Enter und
Esc gelten für beide, die Pause hält beide an; neu starten und zu den Leveln geht nur, wenn beide ja sagen (siehe Pause). Direkt: `?level=<name>&spieler=2`.

Vor der Levelauswahl fragt das Spiel **„Wer ist Spieler 2?“**
([ADR 0083](../decisions/0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md)). Oben steht, wer
Spieler 1 ist; darunter je Profil auf diesem Gerät eine Kachel (außer Spieler 1), **„Ohne Profil“** und,
solange Platz ist, **„Neu“**. Vorgewählt ist, wen Spieler 2 in dieser Sitzung zuletzt gewählt hat, sonst
„Ohne Profil“. Spieler 2 wählt mit den Pfeilen und Enter oder L, mit dem zweiten Gamepad (Steuerkreuz
oder Stick, A, zurück mit B) oder mit dem Finger. Hat das Profil Geheimbilder, tippt er sie. „Neu“ führt
zu „Dein Name im Spiel“; das neue Profil spielt gleich als Spieler 2, Spieler 1 bleibt. Die Wahl gilt
bis zum Neuladen der Seite.

Über jedem Wolf steht sein Schild: mit Profil für Spieler 2 die Spielnamen beider Profile, sonst
„Spieler 1“ und „Spieler 2“ (rot und schwarz). Mit Profil trägt Spieler 2 auch seinen Look aus dem
Fanshop ([ADR 0086](../decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)). Ohne
Profil trägt er den ausgelieferten Wolf; auseinanderhalten lassen sich die beiden dann am schwarzen
Schild „Spieler 2“, am schwarzen Ring seiner Blase und am schwarzen Strich unter seiner Kartenreihe. Oben links hat jeder seine Karten. Die Kamera schaut auf
die Mitte und zoomt bis 0,8 heraus; wer weiter zurückbleibt, wird vom Bildrand mitgenommen.
Wer ins Wasser fällt, die dritte Karte bekommt oder vors Auto läuft, schwebt in einer **Blase**
zum anderen und steht dann neben ihm auf demselben Boden – erst wenn beide draußen sind, geht es zurück an die Fahne.
Bälle, Punkte, Zettel und Tor zählen für beide; einer durchs Tor reicht. Zu zweit Geschafftes
geht nicht in die eigene Bestenliste und bringt keine Medaille allein, aber Punkte für den Fanshop
(siehe oben), und es öffnet das nächste Level, bei Spieler 1 und, wenn er eins hat, im Profil von
Spieler 2. Die Regeln dahinter prüft `node werkzeug/koop-pruefen.mjs`
ohne Browser, das Spiel zu zweit `werkzeug/zuzweit-pruefen.mjs` mit echten Tastendrücken.

**Was nur zu zweit geht** ([ADR 0053](../decisions/0053-koop-stellen-und-leveltyp.md)) steht nur in
Leveln mit `LEVELTYP: "zuzweit"`. Ein solches Level startet nur zu zweit. In der Auswahl steht es
unter dem Reiter „Zusammen“, allein grau („Geht nur zu zweit“). Die Koop-Level stehen in einer
Reihe: Das erste ist zu zweit offen, jedes weitere, sobald das davor zusammen geschafft ist; bis
dahin steht auf der Kachel etwa „Erst „An der Schleuse“ zusammen schaffen“. Am Ziel führt „weiter“
zum nächsten Koop-Level ([ADR 0091](../decisions/0091-koop-level-in-einer-reihe.md)).
`npm run level:pruefen` wacht darüber. Sechs Stellen gibt es, jede mit Schild:

| Stelle | was man tut |
|---|---|
| **Räuberleiter** | einer duckt sich (S oder ↓), der andere springt ihm auf den Kopf und kommt über die Mauer; drüben schiebt er den Riegel der Pforte auf |
| **Zwei Platten** | auf jeder Platte steht einer, dann senkt sich das Schleusentor; es bleibt kurz offen, schließt nie auf einem Wolf und bleibt offen, wenn beide durch sind |
| **Doppelpass** | den gelb umrandeten Ball dem anderen zuspielen, der schießt ihn ins Tor, jedes Stück binnen 3 s; dann geht das Tor dahinter auf |
| **Schleuse** | beide Platten auf dem oberen Ufer öffnen das obere Tor; stehen beide im Kahn und ist das Tor zu, fährt die Kammer hinunter („Alle an Bord!“), unten geht das untere Tor auf |
| **Bremse** | steht einer auf der Platte, drehen sich die Mühlenflügel; der andere steigt per Räuberleiter auf den Ast der Weide, der Flügel holt ihn ab, oben läuft er zur Nabe und springt auf die Galerie. Geht der Plattensteher herunter, laufen die Flügel noch bis zum „+“ nach |
| **Sackaufzug** | zwei Körbe an einem Seil: einer wartet unten in Korb B, der andere steigt über die Treppe oben in Korb A. A sinkt, B steigt („Einer runter, einer rauf!“). Oben schiebt der Angekommene den Riegel der Tür auf, und der andere kommt über die Treppe nach. Leer fahren die Körbe zurück, kein Korb sinkt auf einen Wolf ([ADR 0089](../decisions/0089-sackaufzug-und-fluegelbremse.md)) |

Dazu gibt es **Türme**, auf deren Plattform man nur mit Räuberleiter kommt.

Das erste Koop-Level ist **„An der Schleuse“** (`?level=schleuse&spieler=2`), in Westgroßefehn.
Man läuft am Kanal entlang und kommt am Haus des Schleusenwärters über die Gartenmauer. Dann
geht es durch die Schleuse und zum Doppelpass vor dem Scheunentor des Museums. Hinten liegen
die Wiesen am Fehntjer Tief mit Aussichtsturm, Siel und einem letzten Doppelpass. Es laufen
nur fünf Füchse, keiner an einer Koop-Stelle.

Das zweite ist **„Im Wallheckenland“** (`?level=wallhecken&spieler=2`), auf der Geest bei
Strackholt ([was dort steht](../wissen/2026-12-30-wallhecken-strackholt.md)). Neue Stellen gibt es
nicht, die bekannten sehen anders aus und kommen öfter:

| Abschnitt | was dort ist |
|---|---|
| Am Glockenhaus | Start am Glockenhaus der Barbara-Kirche. Über die erste Wallhecke mit Räuberleiter, drüben das Hecktor aufschieben; auf dem Wall der Bronze-Pokal. Auf der Kuhweide eine Strohmiete, oben Bälle |
| Auf dem Esch | hinauf aufs alte Ackerland, wieder hinunter, das Weidegatter mit zwei Platten; Trecker und Heuwagen |
| Am Hof | Doppelpass auf der Weide öffnet die große Tür des Gulfhofs; drinnen der Heuboden mit dem Silber-Pokal. Dann die zweite Wallhecke und eine Strohmiete am Weg |
| Zum Sportplatz | die hohe Wallhecke mit wenig Anlauf, das Baumhaus in der alten Eiche mit dem Gold-Pokal, das zweite Gatter mit weit getrennten Platten, der lange Doppelpass vor dem Stadion |

Pokale und die Bälle oben auf Wällen und Türmen gibt es nur zu zweit. Sechs Füchse laufen, keiner
an einer Stelle. Den Kühen auf der Weide geschieht nichts.

Das dritte ist **„In der Mühle“** (`?level=muehle&spieler=2`), an der Galerieholländer-Mühle in
Ostgroßefehn. Am Kanal liegen Mehlsäcke am Kai und eine Tjalk. An der Mühle löst einer die
Flügelbremse, der andere fährt auf einem Flügel zur Galerie und öffnet von dort die Tür. Innen
geht es mit zwei Sackaufzügen vom Erdboden bis zum Kappenboden, dann über das Dach des
Müllerhauses hinaus, mit einem Doppelpass vor dem Stadion. Die drei Pokale gibt es nur
gemeinsam: Bronze über den Mehlsäcken (Räuberleiter), Silber auf der Galerie, Gold über dem
Balken auf dem Kappenboden (Räuberleiter).

Ausprobieren lassen sich die Stellen einzeln auf der Bühne: `?level=koop-probe&spieler=2`, in
der Auswahl mit `?buehnen`. Prüfen:

- `node werkzeug/koop-stellen-pruefen.mjs`: ohne Browser.
- `node werkzeug/koop-buehne-pruefen.mjs`: im Browser, `--fotos <ordner>` für Bilder.

Dass ein Koop-Level **zu zweit zu schaffen** ist, beweist eine feste Tastenfolge für beide.
Eine Regie (`werkzeug/regie/<name>.mjs`) schreibt sie:
`node werkzeug/folge-zuzweit.mjs --regie werkzeug/regie/schleuse.mjs` (oder `regie/wallhecken.mjs`, `regie/muehle.mjs`).
Nachprüfen geht mit `--pruefen probe/schleuse-zuzweit.json`, Bilder gibt es mit
`--fotos <ordner> [--bei 1850,3180]`. `level:pruefen` misst daran die Länge, und die CI spielt
jede Folge im Bestweg-Job im Browser nach.

**Online zu zweit** ([ADR 0058](../decisions/0058-online-koop-eingabe-gleichlauf.md)) spielen zwei
Kinder dasselbe Level an zwei Geräten. Das gibt es nur, wenn das Spiel mit einer Treff-Adresse
gebaut ist (`VITE_TREFF_DIENST`); sonst fehlen Kachel und Schalter, und das Spiel öffnet nie eine
Verbindung. Der Weg ist **Zu zweit → Online**; ist der Schalter „Online“ aus (siehe oben), trägt die
Kachel ein Schloss ([ADR 0076](../decisions/0076-raum-bleibt-und-zustimmung-zu-zweit.md)):

| Schritt | |
|---|---|
| **Raum öffnen** | zeigt drei Bilder mit ihrem Wort, etwa „Ball – Mühle – Tee“. Das Kind sagt sie dem anderen und wartet |
| **Bilder eintippen** | die drei Bilder aus den sechzehn antippen, jedes mit seinem Wort darunter (oder mit Pfeilen und Enter wählen, ⌫ nimmt eines zurück). Gibt es den Raum nicht, bleibt die Seite stehen, leer, mit „Diesen Raum gibt es nicht. Stimmen die drei Bilder?“ |
| **Euer Raum** | beide Wölfe mit ihren Spielnamen, über dem eigenen „Du · …“. Wer den Raum geöffnet hat, hat **„Level wählen“** und wählt in der Levelauswahl „Online zu zweit“ für beide; das andere Kind sieht „… wählt das Level.“ Hinaus geht es nur mit **„Raum verlassen“**; Esc wählt diesen Knopf nur aus. Zurück aus der Levelwahl führt hierher |
| im Level | jedes Kind steuert seinen Wolf mit allem, was sein Gerät hat (Tastatur wie allein, Gamepad, Touch). Der Gastgeber ist Spieler 1. Über jedem Wolf steht sein Spielname, über dem eigenen „Du · …“, in der Farbe seines Platzes (Gastgeber rot, Gast schwarz) |
| fragen | mitten im Level fragen ↻, R und „Nochmal“ (neu starten), Esc und ☰ (zu den Leveln) den anderen. Er sieht oben eine Tafel, Bild vor Wort, etwa „↻ Lustige Robbe 71 will nochmal von vorn.“, mit großem ✓ und ✗ (Enter/Esc, Gamepad A/B, oder antippen). Wer fragt, sieht „Warte auf …“ mit ✗ zum Zurücknehmen. Erst nach dem Ja beginnen beide neu, im selben Bild. Nein oder zehn Sekunden ohne Antwort: Es geht weiter, kurz steht „… sagt nein.“ oder „… hat nicht geantwortet.“ Das Spiel läuft währenddessen weiter; eine Pause gibt es online nicht. Fragen beide dasselbe, gilt es gleich. Am Ziel fragt nichts mehr, beide sind fertig: Enter (nächstes Level), R, Esc und ☰ gelten dort gleich für beide |
| nach dem Level | „Zu den Leveln“ am Ziel, ein Ja dazu mitten im Level oder ein letztes Level führt den Gastgeber in die Levelwahl und den Gast in **Euer Raum**. Der Raum bleibt offen, bis jemand „Raum verlassen“ wählt oder die Verbindung abbricht, höchstens zwei Stunden |
| Emotes | **1**, **2**, **3** (Gamepad Y, LB, RB, oder die Knöpfe rechts): „Hierher!“, „Super!“, „Warte!“ als Sprechblase über dem eigenen Wolf, bei beiden. Einen Chat und freien Text gibt es nicht |
| kurz weg | die Rechnung steht, oben blinkt die Anzeige gelb, und eine Tafel sagt etwa „Lustige Robbe 71 ist kurz weg. Wir warten noch 2 Minuten.“ Das gilt, wenn die Verbindung abreißt, und auch, wenn der Tab des anderen schläft (andere App, Anruf, Bildschirm aus) und vier Sekunden nichts von ihm kommt. Kommt er binnen zwei Minuten zurück, gezählt ab dem Abriss, holt sein Gerät nach, und es geht gemeinsam weiter, wo es stand ([ADR 0075](../decisions/0075-blase-und-wiederkommen-online.md), [ADR 0076](../decisions/0076-raum-bleibt-und-zustimmung-zu-zweit.md)). Danach, oder mit **Allein weiter** (Enter, Gamepad Start), spielt der Verbliebene allein weiter; der andere Wolf drückt dann nichts mehr. Das Treff hält den Platz genauso lange frei |

**Die Verbindungsanzeige** steht immer oben, im Level, in der Levelwahl, im Raum und beim Warten:
beide Wölfe, dazwischen ein Punkt, daneben der Name des anderen. Grün heißt verbunden. Gelb blinkt,
wenn seit gut zwei Sekunden nichts vom anderen kam oder die Verbindung weg ist („Warte auf …“).
Rot heißt vorbei („Nicht mehr verbunden“, allein weiter); der Grund steht dann groß darunter, etwa
„Lustige Robbe 71 hat den Raum verlassen.“ Grau heißt: Der zweite Wolf ist noch nicht da. Damit die
Anzeige auch zwischen den Leveln weiß, ob der andere noch da ist, schicken beide Geräte jede Sekunde
ein Lebenszeichen über den Treff. Online trägt jeder Wolf auf beiden Geräten seinen eigenen Look:
Beim Beitreten schickt jedes Gerät, was sein Wolf trägt, als Liste von Artikelnamen (etwa
„trikot-blau“, „kappe“), keine Bilder. Das andere Gerät färbt daraus den Wolf selbst um; was es
nicht kennt, lässt es weg. Mit dem Gleichlauf und den Prüfsummen hat der Look nichts zu tun
([ADR 0086](../decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)). Im Raum und in
der Verbindungsanzeige stehen weiter die ausgelieferten Wölfe.
Online Geschafftes zählt wie lokal zu zweit: Jedes Gerät merkt es sich im eigenen Profil als
„zusammen geschafft“, mit Punkten für den Fanshop ([ADR 0078](../decisions/0078-punkte-fuer-gemeinsam-geschaffte-level.md)).

```bash
(cd treff && npm install)                                      # einmal: Abhängigkeiten des Treffs, nur in treff/
npm run treff                                                  # Treff auf ws://127.0.0.1:8797
VITE_TREFF_DIENST=ws://127.0.0.1:8797 npm run spielen          # Spiel, das ihn kennt; zwei Fenster zum Ausprobieren
```

Der Treff speichert nichts. Einstellungen nur über Umgebungsvariablen:

| Variable | |
|---|---|
| `TREFF_PORT`, `TREFF_HOST` | 8797, 127.0.0.1 (im Container 0.0.0.0) |
| `TREFF_PFAD` | Pfad, unter dem er Verbindungen annimmt, etwa `/treff`; leer: jeder |
| `TREFF_HERKUNFT` | von welchen Seiten Browser sich verbinden dürfen (`Origin`), kommagetrennt, genau verglichen; leer: jede (nur lokal) |
| `TREFF_VERTRAUTER_PROXY` | wessen `X-Forwarded-For` zählt; leer: niemandes |
| `TREFF_ZAEHLUNG_PORT`, `TREFF_ZAEHLUNG_HOST` | eigener Port nur für `GET /zaehlung` (Räume je Tag, geöffnet und zu zweit, sieben Tage im Speicher), den der Leitstand abholt; nur im internen Netz, nicht über den Proxy. Host wie `TREFF_HOST`; leer: kein solcher Port ([ADR 0103](../decisions/0103-leitstand-stufe-3.md)) |

`GET /gesund` antwortet mit der Zahl offener Räume. Bei `SIGTERM` sagt er allen Räumen „zu“ und
endet. Das Image baut `docker build -f treff/Dockerfile -t fehntjer-woelfe-treff .` aus dem
Wurzelordner. Im Betrieb läuft er seit dem 25.12.2026 unter `wss://api.fehntjer-woelfe.de/treff`
([ADR 0064](../decisions/0064-online-funktionen-als-poc-im-betrieb.md)).

**M nimmt deinen Lauf auf** (nur im Entwicklungsbau): Das Spiel startet neu, ab dem
ersten Bild wird mitgeschrieben; nochmal M beendet und lädt eine JSON-Datei herunter.
Nichts geht ins Netz. Wozu: siehe „Eingabefolgen und Mitschnitt".

Der Atlas wird bei jedem Start neu gebaut (`npm run atlas`, mit den Fanshop-Karten) und liegt in `ausgabe/` —
erzeugte Binärdateien gehören nicht in die Versionsgeschichte. **Quelle der Animationen
bleibt das Rig**, nicht der Atlas: Geändert wird in `kunst/animationen.mjs`, abgenommen
wird in der Animations-Schau ([ADR 0011](../decisions/0011-animation-schau-als-verstaendigungswerkzeug.md)).
