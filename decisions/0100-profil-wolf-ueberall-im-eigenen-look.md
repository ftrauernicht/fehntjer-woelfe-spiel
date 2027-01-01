# 0100 — Jeder Profil-Wolf im eigenen Look, auch im Menü und in der Bestenliste

- **Status:** Angenommen
- **Datum:** 2026-12-31
- **Ergänzt:** [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) (der Wolf wird im Spiel umgefärbt),
  [0056](0056-laden-in-paketen-webp-fingerabdruck.md) (kleiner Titel-Atlas im Menü),
  [0086](0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md) (eigener Look zu zweit, Paare in der Bestenliste)
- **Betrifft:** neu `src/spiel/profil-wolf.ts`, `werkzeug/titel-karten.mjs`, `werkzeug/eigener-wolf-pruefen.mjs`,
  `werkzeug/look-profile.mjs`, `werkzeug/menue-start-messen.mjs`; geändert `src/spiel/wolf-look.ts`,
  `szene-menue.ts`, `szene-auswahl.ts`, `szene-pause.ts`, `szene-probe.ts`, `szene-fanshop.ts`,
  `szene-bestenliste.ts`, `lauf-ablage.ts`, `fanshop-ablage.ts`, `src/logik/look-teilen.ts`,
  `server/bestenliste.mjs`, `server/datenbank.mjs` (Migration 6), `src/datenschutz.html`

## Kontext

Seit 0048 trägt der Wolf im Level, was im Fanshop angelegt ist, seit 0086 auch Spieler 2 und der
Partner online. Außerhalb der Level stand überall der ausgelieferte Wolf: unten links im Menü, auf
dem Profilschild, auf den Karten „Wer spielt?“, auf den Kacheln „Los!“ und „Zu zweit“, auf der Bühne
der Levelauswahl und in der Frage der Pause zu zweit. Ein Kind, das im Fanshop gerade ein grünes
Trikot und eine Kappe gekauft hat, sah seinen Wolf erst im nächsten Level wieder so. In der
Bestenliste standen nur Namen.

Der Betreiber hat entschieden: Jeder Wolf, der für ein Profil steht, trägt dessen Look, überall.
In der Bestenliste stehen die Wölfe der anderen im jeweiligen Look neben den Namen. Die
Fanshop-Kachel bleibt Werbung mit Kappe. Ohne Profil oder ohne Artikel bleibt es beim
ausgelieferten Wolf. Der Start darf nicht spürbar langsamer werden.

`CLAUDE.md` sagt, auf jedem Bild außerhalb des Spiels bleibe der Wolf, wie er ausgeliefert ist.
Gemeint sind Bilder für draußen (Vorschaubilder, Seiten, Marketing). Diese bleiben unverändert;
das Menü gehört zum Spiel.

## Entscheidung

1. **Die Looks im Menü kommen aus dem kleinen Titel-Atlas.** Das Menü lädt nur `wolf-titel`
   (drei Standbilder, 0056). Für ihn schneidet `werkzeug/titel-karten.mjs` beim Atlasbau aus den
   Karten des großen Atlas (Bereiche, Augen, Muster) dieselben drei Bilder heraus:
   `wolf-titel-bereiche.png` mit 16,5 KB statt 478 KB für die große Karte, zusammen mit Augen und
   beiden Mustern knapp 30 KB. `lookTextur` und `lookLaden` nehmen dafür einen Atlas als Parameter;
   die Textur heißt `wolf~<Look>~<Bilder>~wolf-titel`. Gleiche Looks teilen sich eine Textur
   (`lookSchluessel`, 0048).
2. **Erst das Bild, dann der Look.** `ProfilWoelfe` (in `profil-wolf.ts`) gibt jedem Bild zuerst,
   was schon da ist: die fertige Textur oder den ausgelieferten Wolf. Karten und Artikelbilder lädt
   sie erst nach dem ersten gezeichneten Bild und nur, wenn der Lader nichts anderes holt. Gerechnet
   wird je Bild höchstens 6 ms lang. Fertig, wird getauscht: Die neue Textur liegt sofort darunter,
   die alte blendet darüber in 220 ms aus. Kein Flackern, kein leeres Bild. Was die Seite nicht mehr
   zeigt, gibt `aufraeumen` frei, und zwar nur Texturen des Titel-Atlas. Die großen eines Levels, das
   noch laufen kann, bleiben stehen.
3. **Nach dem Fanshop und nach einem Profilwechsel steht der neue Look sofort.** Der Fanshop lädt die
   kleinen Karten gleich mit. Ist ein Look fertig geladen, rechnet `ProfilWoelfe` ihn im selben Bild,
   in dem er gebraucht wird.
4. **Welche Wölfe ein Profil zeigen, und welche nicht:**

   | Stelle | Wolf |
   |---|---|
   | Menü: stehender Wolf unten links, Profilschild, Kachel „Los!“ | eigener Look |
   | „Wer spielt?“, „Wer ist Spieler 2?“, „Profile“, Einrichtung | jede Karte im Look ihres Profils |
   | Kachel „Zu zweit“, „Hier am Gerät“, Frage „Zu zweit?“ | Spieler 1 und Spieler 2 (ohne Profil: ausgeliefert) |
   | „Online“ auf „Zu zweit“, Raum online | links der eigene; im Raum beide aus dem „hallo“ (0086) |
   | Einrichtung, Hand der Eltern | eigener Look |
   | Levelauswahl, Bühne | Spieler 1 und 2, online aus dem „hallo“ |
   | Pause, Frage zu zweit | die Texturen aus dem Level |
   | Bestenliste | Look des Laufs, zu zweit je Name |
   | Fanshop-Kachel, Schalter „Online“ für Eltern | ausgelieferter Wolf mit Kappe (Werbung für den Laden) |
   | „Ohne Profil“, Über-Seite, App-Dialog, Erklärbilder zu zweit, Reiter „Zusammen“ | ausgelieferter Wolf: Maskottchen oder Zeichen, kein Profil |
   | Quiz | kein Profil-Wolf; die Wölfe zum Zählen bleiben Zählwölfe |
   | Bildcode „wolf“ bei der Karte | Zeichen, unverändert |

5. **Jeder Lauf schickt seinen Look mit.** `laufMerken` legt neben dem Lauf die Kennungen der
   getragenen Artikel ab (`lookKennungen`, wie im „hallo“ von 0086), `einreichenBald` schickt sie als
   Feld `look` neben `lauf`. Der Lauf selbst, seine Kennung und das Nachspielen kennen den Look nicht;
   ein Lauf mit anderem Look ist für den Prüfer derselbe.
6. **Der Dienst nimmt nur, was der Katalog kennt.** `lookFiltern` (in `look-teilen.ts`, auch im Spiel
   benutzt) behält bekannte Kennungen ohne Grundausstattung, je Platz die erste, höchstens
   `LOOK_HOECHSTENS`. Alles andere fällt weg, auch ein Feld, das keine Liste ist. Abgelehnt wird
   deswegen kein Lauf, und ein Lauf ohne `look` (ältere Spiele) steht wie bisher. Gespeichert wird das
   Ergebnis als JSON-Text in der neuen Spalte `bestenliste_lauf.look`, leer als NULL. Beim Lesen
   filtert der Dienst noch einmal, damit ein Artikel, den ein neuer Bau nicht mehr kennt, nicht in die
   Liste kommt. Die Liste gibt je Eintrag `look` aus, zu zweit `looks` in der Reihenfolge der Namen;
   der Gast hat keinen. Das Spiel filtert ebenso (`lookAusKennungen`).
7. **Migration 6 ist additiv und wiederholbar.** `ALTER TABLE bestenliste_lauf ADD COLUMN IF NOT EXISTS
   look text`. Rechte ändern sich nicht: `abgleich` hat DML auf der Tabelle, die Spalte gehört dazu.
   Die Migration läuft beim Start des Dienstes oder mit `abgleich-einrichten.mjs migrieren` unter der
   Besitzerrolle (0096).
8. **Auch der eigene Eintrag zeigt den Look des Laufs, nicht den von heute.** Die Zeile erzählt, wie
   dieser Lauf war. So sehen alle Geräte dieselbe Liste, und die Liste muss das eigene Profil nicht
   anders behandeln als die fremden.
9. **Die Bestenliste zeigt Kopf und Trikot.** Ein ganzer Wolf wäre in einer Zeile von 29 px kaum zu
   erkennen. Gezeigt wird ein Ausschnitt aus „idle-00“ (Kopf bis Hose), 30 px hoch, vor dem Namen, zu
   zweit zwei. Gerechnet wird nur dieses eine Bild je Look, höchstens 20 verschiedene Looks je Seite;
   was darüber hinausgeht, bleibt ausgeliefert.
10. **Datenschutz.** Die Datenschutzerklärung nennt den Look beim Einreichen und in der öffentlichen
    Liste; der Satz unter „Mehr zu Online“ für die Eltern ebenso.

## Messungen

Zeit bis zum ersten Menübild (Performance-Marke `menue-erstes-bild`, Bau mit `vite build`, eigenes
Chrome, sechs Runden, `werkzeug/menue-start-messen.mjs`):

| Fall | vorher kalt / warm | nachher kalt / warm | Look da (warm) |
|---|---|---|---|
| Rechner 1280 × 800, ein Profil mit Look | 443 / 268 ms | 445 / 279 ms | 370 ms |
| Handy 844 × 390, CPU / 4, ein Profil | 1132 / 882 ms | 1210 / 927 ms | 1152 ms |
| Handy, zwei Profile („Wer spielt?“) | 1219 / 943 ms | 1047 / 865 ms | 1146 ms |
| Handy, Profil ohne Artikel | – | 1183 / 915 ms | – |

Die Unterschiede liegen in der Streuung der Messung (auch ohne Look 915 ms). Der Look folgt auf dem
Rechner etwa 90 ms, auf dem gebremsten Handy etwa 230 ms nach dem ersten Bild.

Bestenliste auf Handy-Format (844 × 390, Pixeldichte 2, CPU / 4, Entwicklungsserver), jeder Wolf
in einem anderen Look, keiner vorher gerechnet:

| Liste | Looks | alle getauscht nach | längstes Bild |
|---|---|---|---|
| allein, 10 Zeilen | 10 | 1068 ms (16 Bilder) | 210 ms, das Bild mit dem Aufbau der Seite |
| zu zweit, 10 Zeilen | 20 | 1023 ms (20 Bilder) | 116 ms, ebenso |

Die Looks selbst bleiben im Budget von 6 ms je Bild; das längste Bild ist jeweils das, in dem die
Seite entsteht.

## Erwogene Alternativen

- **Looks aus dem großen Atlas rechnen und herunterskalieren.** Das Menü müsste den großen Wolf und
  seine Karten laden (rund 30 MB je Textur im Speicher, 478 KB Bereichskarte). Genau das vermeidet
  0056.
- **Looks schon vor dem ersten Bild rechnen.** Kein Tausch, aber jedes Profil mit Look verzögert den
  Start. Verworfen: Lieber kurz den ausgelieferten Wolf.
- **Den Look in den Lauf schreiben.** Dann hinge die Kennung des Laufs und damit das Paar zu zweit
  vom Look ab, und ein alter Prüfer läse ein unbekanntes Feld. Der Look steht darum neben dem Lauf.
- **Eigene Einträge im heutigen Look.** Das Gerät kennt ihn, aber die Liste sähe auf jedem Gerät
  anders aus, und alte Einträge hätten Kleidung, die es beim Lauf noch nicht gab.
- **Eine eigene, benannte Migration statt Nummer 6.** Die Spalte gehört zur Bestenliste, die mit
  den nummerierten Migrationen angelegt wurde; `IF NOT EXISTS` macht sie auch gegen eine Datenbank
  wiederholbar, die eine andere Zählung schon weitergeführt hat.

## Konsequenzen

- Ein Kind sieht seinen Wolf überall so, wie es ihn angezogen hat, und die anderen in der
  Bestenliste so, wie sie bei ihrem Lauf aussahen.
- Neue Artikel brauchen nichts weiter: Der Katalog entscheidet, was der Dienst annimmt und was die
  Liste zeigt.
- Für Wölfe, die ein Profil zeigen, gilt: `ProfilWoelfe.bild(bild, look)` statt eines festen
  `"wolf-titel"`. Eine Textur außerhalb des Titel-Atlas räumt sie nicht auf.
- Geprüft wird es in `werkzeug/eigener-wolf-pruefen.mjs` (Menü, Karten, Zu zweit, Pause, Profilwechsel,
  Fanshop, ohne Artikel, Bestenliste; Texturnamen und Bildpunkte), in `dienst-pruefen.mjs` Abschnitt 9
  (Look hin und zurück, Unbekanntes fällt weg, Läufe ohne Look) und in `bestenliste-spiel-pruefen.mjs`
  Abschnitt 3 (mit Look eingereicht, vom Prüfer eingetragen, in der Liste vor dem Namen).
- Aus 0086 erledigt: Der Raum online zeigt die Looks. Die Verbindungsanzeige bleibt ohne.
