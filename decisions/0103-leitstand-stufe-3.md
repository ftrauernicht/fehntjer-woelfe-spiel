# 0103 — Leitstand Stufe 3: anonyme Zähler auf eigenem Weg, Rückfragenummer im Elternbereich, signierte Namen im Spiel

- **Status:** Vorgeschlagen (Abnahme durch den Betreiber im Pull Request)
- **Datum:** 2027-01-01
- **Plan:** [Leitstand für den Betreiber](../plaene/2026-12-31-leitstand.md), Abschnitte „Stufe 3: neue anonyme Zähler“ und „Umgesetzt in Stufe 3“
- **Ergänzt:** [0096](0096-leitstand.md) Punkt 8 (Signatur), Punkt 10 (Statistik) und Antwort 11 (Rückfragenummer); [0066](0066-ein-schalter-online.md) (ein Schalter „Online“)
- **Betrifft:** neu `src/logik/statistik.ts`, `src/logik/rueckfrage.ts`, `src/spiel/statistik-ablage.ts`, `src/spiel/rueckfrage-ablage.ts`, `server/statistik.mjs`, `server/leitstand/zaehler.mjs`, `server/leitstand/namen.mjs`, `werkzeug/statistik-pruefen.mjs`, `werkzeug/rueckfrage-spiel-pruefen.mjs`; geändert `server/datenbank.mjs` (Migration `statistik-1`), `server/abgleich-dienst.mjs`, `server/leitstand/schema.mjs` (Migration `zaehler-1`), `server/leitstand/ansichten.mjs`, `server/leitstand/stand.mjs`, `server/leitstand/einrichten.mjs`, `server/leitstand-dienst.mjs`, `server/leitstand/seite/`, `treff/treff.mjs`, `src/logik/betreiber.ts`, `src/spiel/betreiber-ablage.ts`, `src/spiel/szene-menue.ts`, `src/spiel/szene-probe.ts`, `src/spiel/online.ts`, `src/haupt.ts`, `deploy/spiel.Dockerfile`, `.github/workflows/images.yml`, `src/datenschutz.html`

## Kontext

Der Plan zum Leitstand sah für Stufe 3 drei Dinge vor: neue anonyme Zähler (Wo scheitern Kinder? Wie viele
geben auf? Wird der Treff genutzt?), eine Nummer, mit der Eltern ein Profil beim Betreiber nennen können,
ohne einen Namen zu sagen, und die Prüfung der Signatur auf Namen vom Betreiber im Spiel. Stufe 2 signiert
Namen bereits, wenn der Leitstand einen Schlüssel hat; das Spiel kannte keinen öffentlichen Schlüssel und
zeigte jeden Namen ungeprüft.

Leitplanken aus ADR 0096: nur Tagessummen, kein Bezug zu einem Profil, keine IP, Gruppen unter 5 im
Leitstand verborgen, nur mit „Online“, Rohdaten höchstens 90 Tage, keine Ausfuhr.

## Entscheidung

1. **Ein eigener Weg ohne Profil: `POST /statistik` beim Abgleich-Dienst.** Das Spiel zählt auf dem Gerät
   (nicht im Profil, Schlüssel `fehntjer-woelfe:statistik`) je Tag (UTC), Level, Teil („allein“ oder
   „zusammen“) und Fassung des Levels (Prüfsumme der Leveldaten): Anläufe, geschafft, „Aus!“ je Abschnitt
   von zehn Kacheln. Nur Level des Spiels, kein Probieren, kein Markt, kein Bauplan, kein Bot, kein
   Direktstart mit `?level=`, nur mit „Online“. Ein abgeschlossener Tag geht als eine Meldung (Tag, Bau,
   Summen) als `text/plain` ohne Cookie und Referrer hinaus; angekommen oder abgelehnt ist er weg, sonst
   wartet er höchstens 14 Tage. „Online“ aus löscht den Vorrat sofort.
2. **Der Dienst prüft streng und vergisst die Meldung.** `meldungPruefen` (in `src/logik/statistik.ts`, vom
   Spiel und vom Dienst benutzt) nimmt nur die bekannten Felder an; ein unbekanntes Feld (etwa eine
   Profil-ID), ein unbekanntes Level, ein Koop-Level „allein“, ein Tag in der Zukunft oder älter als
   14 Tage, eine Zahl über 1000, mehr als 50 Level oder 200 Abschnitte, ein Abschnitt hinter dem Ende des
   Levels, doppelte Level: die ganze Meldung ist ungültig (400). Bremse je Verbindung über einen Hash mit
   Salz, das nur im Speicher liegt und täglich wechselt (30 je Stunde), dazu 600 je Minute insgesamt.
   Gespeichert wird nur in Tagessummen: `stat_level`, `stat_tod`, `stat_bau`, jede Zelle mit der Zahl der
   Meldungen (`meldungen`), die zu ihr beitrugen. Nach 90 Tagen gelöscht.
3. **Die Tabellen liegen beim Abgleich, nicht im Schema des Leitstands** (anders als im Entwurf des
   Plans). Der Abgleich schreibt sie, also besitzt er sie (benannte Migration `statistik-1`); der Leitstand
   liest sie wie alles vom Abgleich nur über Funktionen seines Lesers (Befund H1), schon zusammengezählt
   über den gewählten Zeitraum (`stat_level_summen`, `stat_tod_summen`, `stat_bau_tage`, Leitstand-Migration
   `zaehler-1`). So bekommt die Rolle des Abgleichs keine Rechte im Schema des Leitstands.
4. **Gruppen unter 5 heißen Meldungen unter 5.** Eine Meldung ist ein Gerät an einem Tag. Der Leitstand
   zeigt eine Zelle (Level, Abschnitt, Version, Tag im Treff) erst ab 5 Meldungen, ein Level ohne 5 Meldungen
   ganz ohne Abbruch und Wärmekarte. Ein Abschnitt ganz ohne „Aus!“ steht als 0.
5. **Treff-Räume je Tag.** Der Treff zählt im Speicher je Tag (UTC), wie viele Räume geöffnet wurden und in
   wie viele ein Zweiter kam, sieben Tage lang, und gibt die Zahlen auf einem eigenen Port heraus
   (`TREFF_ZAEHLUNG_PORT`, nur `GET /zaehlung`, nicht über den Proxy). Der Leitstand holt sie stündlich ab
   (`LEITSTAND_TREFF`) und schreibt je Tag und Start des Treffs den größten gesehenen Stand nach
   `leitstand.stat_treff`; so zählt mehrfaches Abholen nichts doppelt und ein Neustart des Treffs beginnt
   eine neue Zeile. Ohne diese Variablen bleibt die Karte leer.
6. **Ansicht im Leitstand:** unter „Statistik“ ein Bereich „Anonyme Zähler“ mit Zeitraum 7, 30 oder 90 Tage:
   je Level ein Streifen der Wärmekarte (Start links, Stadion rechts, ein Feld je 10 Kacheln, schraffiert
   unter 5), Abbruch je Level (1 − geschafft / angefangen), Räume im Treff je Tag, Spielversionen. Nur die
   aktuelle Fassung jedes Levels; ältere zählen getrennt. Keine Ausfuhr.
7. **Rückfragenummer.** Neun Ziffern, vorgelesen in drei Gruppen („482 917 305“): acht zufällige (Web
   Crypto), die neunte eine Prüfziffer nach Damm, die jede einzelne falsche Ziffer und jeden Dreher
   benachbarter Ziffern erkennt. Sie entsteht, wenn Eltern sie im Elternbereich beim Profil zum ersten Mal
   ansehen (Knopf „Rückfragenummer“, nur mit „Online“), liegt als Teil `rueckfrage` im Stand des Profils und
   kommt mit dem Abgleich zum Dienst (zusammengeführt nach `geaendert`). „Neue Nummer“ ersetzt sie; die alte
   findet nichts mehr. Im Leitstand sucht ein eigenes Feld unter „Profile“: eine falsche Prüfziffer kommt
   sofort zurück und zählt nicht; sonst zählt jede Suche gegen eine Bremse (10 je 10 Minuten) und steht im
   Protokoll (`rueckfrage-gesucht` mit dem gefundenen Profil, `rueckfrage-gebremst`), die Nummer selbst nie.
   `/gesund/zaehlung` meldet `rueckfragen1h` für die Überwachung. Bei 10^8 Nummern und dieser Bremse lohnt
   Raten nicht.
8. **Signierte Namen im Spiel.** Der öffentliche Schlüssel kommt beim Bauen als Repository-Variable
   `BETREIBER_SCHLUESSEL` (eine Zeile JSON, wie sie `einrichten.mjs schluessel` ausgibt) über das
   Build-Argument `VITE_BETREIBER_SCHLUESSEL` ins Spiel. Mit Schlüssel zeigt das Spiel einen Namen vom
   Betreiber nur, wenn die Signatur stimmt (Web Crypto, beim Start und nach jedem Abgleich geprüft, das
   Ergebnis im Speicher); sonst den gewürfelten. Ohne Schlüssel oder mit einem kaputten wie bisher.
9. **Nachsignieren, damit kein Name verschwindet.** Startet der Leitstand mit Schlüssel, bekommt jeder
   geltende Name ohne Signatur oder mit einem anderen Schlüssel eine neue (beim Start und stündlich), über
   die Funktion `name_signieren` des Besitzers, die nur Nummer und Signatur ändert; das Profil zählt weiter,
   damit jedes Gerät den Teil beim nächsten Abgleich übernimmt; ein Eintrag `namen-signiert` im Protokoll.
   Die Übersicht zeigt, wie viele Namen gesetzt, signiert und signiert auf dem Gerät angekommen sind. Erst
   wenn alle angekommen sind, kommt der Schlüssel ins Spiel.
10. **Keine neue Rolle.** Die Funktionen der Zähler gehören dem Leser, `name_signieren` dem Besitzer; der
    Dienst bekommt nur `EXECUTE` und die Rechte an `stat_treff`.

## Verworfene Alternativen

- **Zähler im Abgleich mitschicken:** Der Abgleich ist mit Profil-ID und Geheimnis angemeldet; die Summen
  ließen sich dann einem Profil zuordnen.
- **Tabellen im Schema des Leitstands, geschrieben vom Abgleich:** Die Rolle des Abgleichs hätte Schreibrechte
  im Schema des Leitstands gebraucht, genau die Richtung, die Befund H1 schließt.
- **Schwelle je Profil statt je Meldung:** Ohne Profilbezug gibt es keine Profile zu zählen. Ein Gerät an
  einem Tag ist die kleinste Einheit, die der Dienst kennt; dass ein Gerät über mehrere Tage mehrfach zählt,
  macht die Schwelle etwas weicher als „5 Kinder“.
- **Treff-Zählung über den öffentlichen Port:** Jeder könnte die Nutzung ablesen; der eigene Port bleibt im
  internen Netz.
- **Rückfragenummer sofort für jedes Profil:** Sie entstünde auch für Profile, deren Eltern nie fragen, und
  ginge ungefragt zum Dienst. So entsteht sie erst im Elternbereich.
- **Kürzere Nummer (6 Stellen):** Mit der Bremse wäre Aufzählen zwar langsam, aber bei vielen Profilen
  träfe Raten zu oft. Neun Stellen in drei Gruppen lassen sich noch gut vorlesen.
- **Namen im Treff übertragen (mit Signatur):** gehört zu Stufe 3, steht aber aus, bis der parallele Umbau
  des Treffs für den Levelmaker zu zweit gemergt ist; die Prüfung (`nameGilt`) ist dafür bereit.

## Konsequenzen

- Der Betreiber sieht, wo Kinder scheitern und aufgeben, ob der Treff genutzt wird und welche Versionen
  laufen, ohne dass eine Zahl zu einem Profil führt.
- Eltern können eine Frage stellen, ohne Namen zu nennen; der Betreiber findet das Profil in Sekunden.
- Sobald `BETREIBER_SCHLUESSEL` gesetzt ist, lässt sich ein Name vom Betreiber nicht mehr durch einen
  veränderten Teil `betreiber` unterschieben.
- Zu tun: Umstellung im Betrieb (Plan, „Umgesetzt in Stufe 3“), Datenschutzerklärung abnehmen; später die
  Namen im Treff und das Verdichten der Tagessummen zu Wochensummen nach 90 Tagen (heute gelöscht).
- Online zu zweit zählt jedes der beiden Geräte seinen Lauf; Anläufe zu zweit stehen darum je Gerät da.

## Nachtrag: Namen im Treff

Offen war nach Punkt 8, dass das andere Gerät online zu zweit (ADR 0058, 0076) und beim Bauen zu zweit
(ADR 0102) nur den Namen aus der Wortliste sieht, auch wenn der Betreiber dem Profil einen Namen gegeben hat.

### Entscheidung

1. **Der Name reist im `hallo`, mit Signatur.** `hallo` bekommt ein optionales Feld `bname` mit genau den
   Feldern des Teils `betreiber` (`text`, `seit`, `schluessel`, `signatur`). Ein Gerät schickt es nur, wenn
   der Bau einen öffentlichen Schlüssel hat, eine Signatur da ist und die eigene Prüfung schon ergeben hat,
   dass der Name gilt (`treffName` in `src/spiel/betreiber-ablage.ts`). Ein Name ohne Signatur geht nicht
   über die Leitung.
2. **Das andere Gerät prüft selbst.** Der Leser (`treffNameAus` in `src/logik/fern-protokoll.ts`) hält die
   Freitextregel aus ADR 0096 Punkt 8 ein (2 bis 24 Zeichen nach NFC, erlaubte Zeichen, `nameAus`), nimmt
   kein fremdes Feld an und verlangt eine Signatur. Dann prüft das Spiel die Signatur mit dem Schlüssel aus
   seinem eigenen Bau (Web Crypto, `fremderName`). Gezeigt wird der Name nur, wenn beides stimmt, und nur als
   Text. Sonst, auch während die Prüfung noch läuft, steht der Name aus der Wortliste da. Anders als beim
   eigenen Namen gilt ein fremder Name **nie ungeprüft**: Ohne Schlüssel im Bau zeigt das andere Gerät
   die Wortliste.
3. **Ein kaputter Name macht das `hallo` nicht ungültig.** Anders als ein kaputter Look fällt nur der Name
   weg; die Sitzung kommt zustande, und das Kind heißt wie in der Wortliste.
4. **Keine neue Fassung.** Ältere Geräte lesen im `hallo` nur die Felder, die sie kennen, und zeigen die
   Wortliste; ein neues Gerät ohne `bname` vom anderen ebenso. Der Treff reicht das `hallo` wie bisher
   unverändert weiter (`weiterreichbar` sieht nur Art und Größe). Das größte mögliche `hallo` mit Namen hat
   811 der 1024 Zeichen, die der Treff durchlässt. FASSUNG bleibt 4.
5. **Überall derselbe Name.** Der Partnername entsteht an einer Stelle (`FernZustand.partner` in
   `src/spiel/fern-spiel.ts`): im Raum, in der Verbindungsanzeige, bei Fragen, über dem Wolf im Level, am
   Ziel und beim Bauen zu zweit (Schild oben, Zeiger, Frage „… will das Level zu zweit probieren.“). Über
   dem eigenen Wolf steht jetzt der eigene Name wie überall auf dem Gerät (`profilName`), also auch der
   Name vom Betreiber. Ist eine Prüfung fertig, baut sich die Anzeige neu.
6. **Der Markt bleibt bei der Wortliste.** Die Erbauer im Markt liest der Dienst aus der Datenbank, ohne
   Namen vom Betreiber (`server/levelmarkt.mjs`). Die Sätze, die sagen, was im Markt stehen wird
   („Im Markt stehen dann beide Namen: deiner und …“, „Ihr steht beide dabei: du und …“), nennen darum
   weiter den Namen aus der Wortliste, der am Entwurf liegt. Auf dem Gerät des Halters wird kein
   fremder Freitextname gespeichert.
7. **Nichts in Protokollen.** Der Treff speichert und protokolliert nichts Neues. Namen, die ein anderes
   Gerät geschickt hat, nimmt der Fehlerbericht wie die eigenen aus dem Text (`fremdeNamenRoh`).

### Was „veraltet“ heißt

Die Signatur deckt Text, Zeit und Nummer des Schlüssels, aber kein Profil (der Treff kennt keine
Profil-ID). Einen Widerruf einzelner Namen gibt es nicht: Ein Gerät, dessen Teil `betreiber` noch nicht
abgeglichen ist, zeigt und schickt den alten Namen weiter, wie es ihn auch selbst zeigt. Veraltet ist eine
Signatur, wenn ihr Schlüssel nicht mehr im Bau steht; dann gilt die Wortliste, auf dem eigenen wie auf dem
anderen Gerät. Wer einen signierten Namen kennt, könnte ihn im Treff als seinen ausgeben. Das bleibt ein
Name, den der Betreiber vergeben hat, also kein fremder Text; dafür eine Bindung an das Profil über den
Treff zu bauen, lohnt nicht.

### Verworfene Alternativen

- **Eigene Nachricht `name` nach dem `hallo`:** Ältere Geräte hätten eine unbekannte Art bekommen. Das Feld
  im `hallo` kommt zur selben Zeit an und braucht keine neue Art.
- **Neue FASSUNG 5:** Hätte Spiel und Treff wieder zusammen ausrollen lassen, für ein Feld, das alte Geräte
  ohne Schaden überlesen.
- **Das `hallo` nach einer späten eigenen Prüfung noch einmal schicken:** Das zweite `hallo` misst beim
  Gastgeber die Laufzeit neu. Die eigene Prüfung läuft beim Start und ist lange fertig, bevor ein Raum
  aufgeht.
- **Den Namen vom Betreiber auch im Markt:** Wäre eine Änderung am Dienst (`levelmarktWege` bekäme
  `betreiberNamen` wie die Bestenliste) und gehört nicht zum Treff. Bleibt offen.

### Konsequenzen

- Ausrollen: nur das Spiel. Der Treff braucht kein neues Image (sein Verhalten ist gleich, `treff/` ist
  unverändert; ein neu gebautes Image aus `main` schadet nicht). Dienst und Leitstand sind nicht betroffen.
- Alte und neue Geräte spielen weiter zusammen; ein altes Gerät zeigt den Namen vom Betreiber des anderen
  nicht.
- Geprüft in `fern-logik-pruefen.mjs` (Abschnitt 11: gültig, gefälscht, Text oder Zeit geändert, unbekannte
  Nummer, ohne Schlüssel im Bau, ohne Signatur, Freitextregel beim Empfänger, größtes `hallo`, zwei
  Sitzungen), `zuzweit-bauen-pruefen.mjs` (Name beim Bauen, FASSUNG 4) und `levelmarkt-pruefen.mjs --browser`
  (zwei Geräte: A gültig signiert, B gefälscht; B zeigt den Namen von A im Schild, am Zeiger, in der Frage
  und über dem Wolf, A für B die Wortliste; im Markt beide aus der Wortliste).
- Offen: Namen vom Betreiber im Markt (siehe oben).

## Nachtrag: Wochensummen

- **Datum:** 2027-01-01
- **Betrifft:** `server/statistik.mjs`, `server/datenbank.mjs` (Migration `statistik-2`), `server/leitstand/schema.mjs`
  (Migration `zaehler-2`), `server/leitstand/zaehler.mjs`, `server/leitstand-dienst.mjs`, `server/leitstand/seite/`,
  `src/logik/statistik.ts`, `src/datenschutz.html`, `werkzeug/statistik-pruefen.mjs`, `werkzeug/leitstand-pruefen.mjs`,
  `werkzeug/leitstand-seite-pruefen.mjs`

Entscheidung des Betreibers: Die Tagessummen werden nach 90 Tagen nicht mehr gelöscht, sondern zu
Wochensummen verdichtet; Wochensummen werden nach zwei Jahren gelöscht. Die Leitplanken bleiben: kein
Profilbezug, keine IP, Gruppen unter 5 Meldungen verborgen, keine Ausfuhr.

1. **Eigene Wochentabellen beim Abgleich** (benannte Migration `statistik-2`): `stat_level_woche`,
   `stat_tod_woche`, `stat_bau_woche` mit denselben Zellen wie die Tagessummen, nur `woche` statt `tag`.
   Eine Woche ist die ISO-Woche in UTC, benannt nach ihrem Montag (`JJJJ-MM-TT`, sortierbar wie `tag`);
   `meldungen` summiert die Geräte-Tage. Die Räume im Treff bekommen im Schema des Leitstands
   `stat_treff_woche` (benannte Migration `zaehler-2`), die Summe über alle Starts des Treffs.
2. **Tag für Tag, nicht erst ganze Wochen.** Der Löschlauf (`aufraeumen` in `server/statistik.mjs`: beim
   Start, stündlich und höchstens einmal je Stunde beim Schreiben) verdichtet jetzt: Jeder Tag älter als
   90 Tage geht in die Summe seiner Woche. So bleibt kein Tag länger als 90 Tage einzeln stehen (wie in der
   Datenschutzerklärung). Eine Woche an der Grenze liegt dafür eine Zeit lang halb in den Tagen, halb in
   ihrer Wochensumme; jeder Tag steht genau an einer der beiden Stellen, und der Leitstand zählt beide
   zusammen. Die Räume im Treff verdichtet der Leitstand im stündlichen Aufräumen (`treffVerdichten`),
   auch ohne `LEITSTAND_TREFF`.
3. **Kein Doppelzählen.** Je Tabelle verschiebt eine Anweisung (`WITH weg AS (DELETE … RETURNING *)
   INSERT … ON CONFLICT DO UPDATE` addiert), alle drei in einer Transaktion. Bricht der Lauf ab, ist
   nichts verschoben; eine Wiederholung findet die Tage nicht mehr; laufen zwei Dienste zugleich, wartet
   das zweite `DELETE` auf die Zeilen des ersten und findet danach nichts. In Tage hinter der Grenze schreibt
   niemand, eine Meldung ist höchstens 14 Tage alt.
4. **Zwei Jahre sind 104 Wochen**, die laufende mitgezählt. Ältere Wochen löscht derselbe Lauf. Die Daten
   einer Woche sind damit höchstens 104 Wochen alt.
5. **Lesen nur über den Leser**, wie bisher: vier neue Funktionen (`stat_level_wochen_summen`,
   `stat_tod_wochen_summen`, `stat_bau_wochen`, `stat_verlauf_wochen`) zählen ab einem Montag Wochensummen und
   die jüngeren Tage (nach ihrer Woche gruppiert) zusammen. Sie gehören dem Leser; der Dienst darf sie
   aufrufen und `stat_treff_woche` schreiben. Der Abgleich gibt der Laufzeitrolle Datenrechte an den drei
   Tabellen (`ABGLEICH_RECHTE`) und dem Leser ihre Spalten (`LEITSTAND_SPALTEN`). Keine neue Rolle.
6. **Ansicht:** Unter „Anonyme Zähler“ kommt zu 7, 30 und 90 Tagen der Zeitraum „2 Jahre“: Wärmekarte,
   Abbruch je Level und Spielversionen über die zwei Jahre, dazu ein Verlauf je Woche (Anläufe aller Level
   und davon im Ziel) und die Räume im Treff je Woche. Die Schwelle gilt auch für Wochen: Eine Woche mit
   weniger als 5 Meldungen zeigt im Verlauf keine Zahl, eine Woche im Treff mit weniger als 5 Räumen
   ebenso. Die Meldungen einer Woche kommen aus den Spielversionen, in denen jede Meldung genau einmal zählt.

Verworfen:

- **Erst ganze Wochen verdichten:** einfacher zu lesen, aber die Tage einer Woche stünden bis zu sechs
  Tage länger als 90 Tage einzeln da.
- **Eine Spalte „Art“ (Tag oder Woche) in den bestehenden Tabellen:** Der Schlüssel `tag` trüge zwei
  Bedeutungen, und die Abfragen für 7, 30 und 90 Tage müssten Wochen ausschließen.
- **Verdichten im Leitstand:** Dafür bräuchte der Leitstand Schreibrechte an den Tabellen des Abgleichs,
  genau die Richtung, die Befund H1 schließt.

## Nachtrag: Zwischenstände, fast live

- **Datum:** 2027-01-02
- **Ergänzt:** Punkt 1, 2 und 4 oben; [0096](0096-leitstand.md) Punkt 10
- **Betrifft:** `src/logik/statistik.ts`, `src/spiel/statistik-ablage.ts`, `src/haupt.ts`, `server/statistik.mjs`,
  `server/leitstand/seite/leitstand.js`, `src/datenschutz.html`, `werkzeug/statistik-pruefen.mjs`,
  `werkzeug/leitstand-pruefen.mjs`, `werkzeug/leitstand-seite-pruefen.mjs`

Bisher ging ein Tag erst als Ganzes hinaus, wenn er vorbei war: Was ein Kind heute spielt, stand frühestens
morgen im Leitstand, oft erst beim nächsten Start des Spiels. Beim Ausrollen, wenn die ersten Familien
spielen, will der Betreiber im Lauf des Tages sehen, ob Zahlen ankommen und wo Kinder hängen bleiben. Die
Leitplanken bleiben: kein Profilbezug, keine IP, keine Zeit, Gruppen unter 5 Geräte-Tagen verborgen.

### Entscheidung

1. **Zwischenstände als Delta.** Das Gerät schickt, was seit der letzten angekommenen Meldung dazukam:
   beim Start, danach alle fünf Minuten, wenn es etwas Neues gibt, 20 Sekunden nach einem geschafften Level
   (nie früher als zwei Minuten nach dem letzten Senden, mehrere Level in der Zeit gehen zusammen) und
   beim Verlassen der Seite (`visibilitychange` nach `hidden`, `pagehide`). Abgeschlossene Tage gehen
   zuerst, als letztes Delta des Tages; danach ist der Tag auf dem Gerät weg.
2. **Abgezogen wird erst, was angekommen ist.** Vor dem Senden vermerkt das Gerät die Meldung als
   `unterwegs`; nach der Antwort liest es den Vorrat neu und zieht genau dieses Delta ab. Was während des
   Sendens gezählt wurde, bleibt und geht mit der nächsten Meldung. Kein Netz, 429 oder 5xx: nichts
   abgezogen, das nächste Delta trägt alles mit (nach 429 wartet das Gerät 15 Minuten). 400 oder 413:
   abgezogen, wie bisher nie annehmbar. Bis zum Abschicken läuft alles ohne Warten, und die Meldung geht
   mit `keepalive`, damit sie auch beim Schließen der Seite hinausgeht. Kommt auf eine Meldung nach einer
   Minute keine Antwort mehr (Seite zu, Gerät schläft), gilt sie als angekommen: `keepalive` hat sie
   abgeschickt, und eine Zählung zu wenig ist besser als eine doppelte. Solange eine Meldung frisch
   unterwegs ist, sendet kein zweiter Lauf, auch nicht aus einem anderen Tab.
3. **Das Kennzeichen `erste` hält die Schwelle bei Geräte-Tagen.** Jede Zelle einer Meldung trägt, ob
   dieses Gerät sie an diesem Tag zum ersten Mal meldet: jedes Level (Tag, Level, Teil, Fassung), jeder
   Abschnitt mit „Aus!“ und die Meldung selbst (für die Spielversion). Der Dienst erhöht `meldungen` nur
   dann; ohne Kennzeichen addiert er nur die Zahlen. Fünf Zwischenstände eines Kinds bleiben so ein
   Geräte-Tag und knacken die Schwelle nicht. Welche Zellen heute schon gemeldet sind, merkt sich nur das
   Gerät, bis der Tag vorbei ist; auf dem Dienst entsteht kein Bezug zwischen zwei Meldungen. Als
   gemeldet gilt eine Zelle erst nach 200, nicht nach 400.
4. **Meldung in Fassung 2, Fassung 1 weiter angenommen.** Fassung 2 hat gegenüber Fassung 1 genau das
   Kennzeichen an drei Stellen (`erste` an der Meldung und am Level, dritter Wert am Abschnitt), sonst
   nichts: keine Zeit, keine Kennung, keine Nummer. Ein Delta darf geschafft ohne Anlauf tragen (der kam mit
   einer früheren Meldung); das Gerät hält geschafft über den ganzen Tag unter angefangen. Die Kennzeichen
   müssen zueinander passen: Die erste Meldung eines Tages ist für jede Zelle die erste, und ein Abschnitt
   kann nicht vor seinem Level gemeldet sein. Fassung 1 (ein ganzer Tag, ältere Baue, die der Service
   Worker noch eine Weile ausliefert) prüft der Dienst wie bisher und zählt sie mit `erste` überall. Der
   Vorrat auf dem Gerät hat ebenfalls Fassung 2; ein älterer Bau liest ihn nicht und zählt dann nicht mehr,
   statt Gemeldetes ein zweites Mal als ganzen Tag zu schicken.
5. **Bremse je Verbindung 60 statt 30 je Stunde.** Ein Gerät, das eine Stunde spielt, schickt um 15,
   höchstens gut 30 Zwischenstände (12 im Takt, nach Leveln nie zwei innerhalb von zwei Minuten, Start
   und Verlassen); nach Wochen ohne Netz kommen einmal bis zu 14 Tage dazu. 60 reichen für das Äußerste
   eines Geräts oder drei bis vier zugleich spielende hinter einer Adresse. Wer darüber liegt, verliert
   nichts, sondern wartet. 600 je Minute insgesamt bleibt.
6. **„Online“ aus am selben Tag.** War heute schon etwas angekommen, bleibt nach dem Ausschalten nur das
   Datum stehen, und das Gerät zählt bis Mitternacht (UTC) nicht mehr. Sonst zählte es nach erneutem
   Einschalten für heute als zweites Gerät.
7. **Leitstand.** „7 Tage“ zählte den laufenden Tag schon immer mit, „2 Jahre“ die laufende Woche; er war
   nur leer. Dazu kommen der Stand mit Uhrzeit, „Neu laden“ und ein Satz, dass Geräte etwa alle fünf
   Minuten melden und ein Gerät je Tag einmal zählt. Keine eigene Ansicht „Heute“ (siehe unten).
8. **Wochensummen und Aufbewahrung unverändert.** Die Tagessummen sehen aus wie vorher, `meldungen`
   zählt weiter Geräte-Tage; das Verdichten nach 90 Tagen und das Löschen nach zwei Jahren rechnen
   dieselben Zeilen.
9. **Ausrollen: erst der Abgleich-Dienst, dann das Spiel.** Ein alter Dienst lehnt Fassung 2 mit 400 ab,
   und das Gerät verwirft, was mit 400 zurückkommt.

### Was gleich bleibt und was nicht

- Gespeichert wird wie bisher nur in Tagessummen, ohne Zeitpunkt, ohne IP, ohne Bezug zwischen Meldungen.
  Neu auf dem Draht ist nur das Kennzeichen; es sagt „zum ersten Mal heute für diese Zelle“, nicht, von
  welchem Gerät.
- **Differenz über die Zeit.** Wer den Leitstand im Lauf des Tages mehrmals lädt und weiß, wer gerade
  spielt, kann sehen, wie eine schon sichtbare Zelle (mindestens 5 Geräte-Tage) um das Delta eines Kinds
  wächst. Das ging vorher auch: Jede verspätete Tagesmeldung änderte einen vergangenen Tag, und 7, 30 und
  90 Tage lassen sich voneinander abziehen. Aber nur je ganzen Geräte-Tag und zeitlich vom Spielen gelöst;
  jetzt im Raster von Minuten. Der Leitstand ist nur dem Betreiber zugänglich. Eine Milderung (den
  laufenden Tag nur zu vollen Stunden oder erst ab mehr Geräten zeigen) ist eine Entscheidung des
  Betreibers und hier nicht gebaut.
- **Gegen ein manipuliertes Gerät** schützt die Schwelle so wenig wie vorher: Es kann `erste` immer setzen,
  wie es vorher fünf Tagesmeldungen schicken konnte. Die Schwelle verhindert Zufallsbefunde ehrlicher
  Geräte; die Bremse begrenzt den Rest.
- **Grenzfälle.** Bricht die Verbindung genau nach der Annahme und vor der Antwort ab, zählt das nächste
  Delta dieses Stück noch einmal (wie bisher ein ganzer Tag). Wer mitten am Tag die Browserdaten löscht,
  zählt für den Rest des Tages als neues Gerät; vorher war der Tag dann verloren.

### Verworfene Alternativen

- **Eine zufällige Kennung je Meldung zum Entdoppeln:** wäre eine Kennung, und der Dienst müsste sie
  speichern.
- **Ein Pseudonym je Gerät und Tag für die Schwelle:** Der Dienst könnte die Deltas eines Geräts verketten
  und den Tagesverlauf eines Kinds nachzeichnen. Das Kennzeichen trägt dafür zu wenig.
- **`meldungen` je Anfrage zählen:** Ein Kind mit fünf Deltas hätte die Schwelle allein geknackt.
- **Den Stand bis jetzt schicken, der Dienst ersetzt:** Ersetzen geht nur, wenn der Dienst weiß, welches
  Gerät welchen Stand geschickt hat.
- **Nach jedem Level sofort senden:** Mehr Meldungen und ein feineres Zeitraster ohne Gewinn; der
  Mindestabstand von zwei Minuten hält beides klein.
- **Eine eigene Ansicht „Heute“:** Der laufende Tag steckt schon in „7 Tage“; eine eigene Ansicht gäbe mit
  „7 Tage“ ein weiteres Paar zum Abziehen, das einzelne Tage der letzten Woche freilegt.

### Konsequenzen

- Der Betreiber sieht Zwischenstände nach wenigen Minuten, sobald mindestens fünf Geräte an dem Tag
  beigetragen haben.
- Geprüft in `statistik-pruefen.mjs` (Abschnitte 1b, 2, 6, 7: Delta ohne Doppelzählung, Kennzeichen und
  Schwelle mit fünf Deltas eines Geräts, Senden während Zählen, nicht angekommen, Seite zu, zweiter Tab,
  Tageswechsel, Fassung 1 weiter angenommen, ungültige Fassung 2 verworfen, die Ablage des Spiels gegen
  den Dienst), `leitstand-pruefen.mjs` (26a: fünf Deltas eines Geräts bleiben im Leitstand verborgen,
  fünf Geräte nicht) und `leitstand-seite-pruefen.mjs` (Stand mit Uhrzeit, „Neu laden“).
