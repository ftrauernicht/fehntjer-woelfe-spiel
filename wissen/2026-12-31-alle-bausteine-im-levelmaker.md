# Alle Bausteine im Levelmaker: was beim Bauen und Prüfen auffiel

Erhoben am 31.12.2026 beim Bau von [ADR 0097](../decisions/0097-alle-elemente-im-levelmaker.md) mit
Chrome 159, Phaser 4.3, Vite 8 und Node 25. Plan mit Inventur:
[Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md#alle-elemente-im-levelmaker).

## Die Paketzuordnung sucht Text

`kunst/kulisse-pakete.mjs` ordnet ein Sprite einem Kulissenpaket zu, indem es in den Quellen nach
seinem Namen sucht: Kommt `tretboot` nur in Dateien des Meeres vor, liegt es im Paket `meer`. Sobald
der Levelmaker ein Sprite als Kartenbild nannte, kam der Name auch in einer gemeinsamen Datei vor, und
fünf Sprites (Tretboot, Jolle, Verleiher, Moorpolster, Lore) wanderten nach `gemein`. Das hätte jedes
Level schwerer gemacht. Die vier Dateien des Levelmakers zählen darum für die Zuordnung nicht mehr
(`LEVELMAKER` in `kulisse-pakete.mjs`); welches Paket ein Baustein braucht, sagt `PAKET_JE_TABELLE`.

## Vite lädt die Seite auch nach einer Kommentarzeile neu

Eine Änderung an einer Datei, die das Spiel importiert, lädt im Entwicklungsserver die Seite neu, auch
wenn sich nur ein Kommentar geändert hat. Eine Browser-Prüfung, die gerade läuft, verliert dabei ihre
Szene (`messhaken is not defined`, `Cannot read properties of null`). Während langer Läufe also nichts
unter `src/` anfassen, oder einen eigenen Server auf einem anderen Port nehmen.

## Ein Lauf ist immer so lang wie seine Masken

`laufBauen` nimmt ein Feld von Masken; die Folge endet, aber der Lauf spielt alle Bilder. Wer nach
`laufAbspielen` den Stand liest, liest ihn am Ende der 3000 Bilder, nicht am Ende der Folge. Für eine
Spur (Wolf und Boot alle 15 Bilder) braucht es kürzere Masken.

## Wer mitfährt, braucht drei Dinge

Das Beispiel mit dem Tretboot kam lange nicht ins Ziel. Es fehlten nacheinander:

1. **Warten auf das Boot.** Das Tretboot pendelt nach der Uhr, eine Runde dauert bei „Weit“ gut 10 s.
   Die einfache Folge (laufen, treten, springen) kommt an, wenn das Boot gerade drüben ist.
2. **Bündig anlegen.** Mit einer Kachel Wasser zwischen Boot und Ufer musste man aufspringen und drüben
   wieder abspringen; aus dem Stand reicht der Sprung nicht. Jetzt gräbt der Baustein sein Wasser genau
   so lang, dass das Boot an beiden Enden anlegt, wie an der Badeinsel im Timmeler Meer.
3. **Einen getretenen Ball.** Wer nur läuft, sammelt die Bälle ein, tritt aber keinen. Das Stadion bleibt
   dann zu („Tritt 1 Ball weg“), und der Wolf steht drüben vor dem Tor. Die Suche tritt darum beim
   Anlaufen alle 20 Bilder.

Die Prüfung sucht jetzt der Reihe nach: einfache Folge; aus verschiedenen Stellen anlaufen (dann springt
die Folge an anderen Orten); weiter hinten anlaufen und warten; geduckt hinein; aufsteigen (der Wolf
steht auf einem Fahrzeug über dem Wasser), mitfahren, weiter. Die gefundene Folge steht im
Bericht.

## Die feste Folge springt nicht ganz hoch

`RJ16` hält den Sprung 16 Bilder; das ist nicht der volle Sprung. Von einer Stufe aus kam der Wolf so
nur 2,6 Kacheln hoch und nicht über die 3 Kacheln zur Bordwand des Kutters an Land, obwohl die
Sprunganzeige „Sprung passt“ sagte (die Sprung-Tabelle rechnet mit gehaltenem Sprung, 3,08). Der
Baustein bringt darum Treppen mit Stufen von höchstens 2 Kacheln mit. Den Eingang der Geisterbahn
schafft die Folge nur geduckt (`RD`); die Suche probiert auch das.

## Höchstens elf Entwürfe

Das Beispiel je Baustein legt jedes Mal einen Entwurf an. Nach elf ist die Liste voll, und „Neues Level“
geht nicht mehr. Die Prüfung löscht darum vor jedem Beispiel das vorige, mit dem Finger über das Kreuz.

## Rot nur für Wege

Der feste Steg (`NIEDRIG`) in der Stufe „Mittel“ hängt bei 10,3; seine Oberkante liegt gut drei Kacheln
über dem Boden. Die Sprunganzeige meldete rot „Zu hoch“, ebenso für die Galerie der Mühle, das Dach des
Gulfhofs, die Decks im Sackaufzug. Gebaut sind sie aber nicht als Weg: Unter dem Steg läuft man durch,
auf die Galerie kommt man im eingebauten Level über die Flügel. Rot gibt es darum nur für Flächen aus
Boden, Plattform, Steg und Dingen (Kennung `gelaende:`, `einweg:`, `ding:` in `auflage.ts`, `weg` an der
Standfläche). Liegt auf einem Dach ein Ball, sagt die Regel „Kommt man hin?“, dass er unerreichbar ist.

## Wer Hunger hat, braucht eine Fischbude

Ein Hungriger (Katze, Fischer, Seehund) gibt seinen Pokal erst frei, wenn er satt ist, und satt macht nur
ein Brötchen von einer Fischbude. Ohne Bude war das Beispiel grün und trotzdem nicht zu schaffen; jetzt
meldet die Regel „Wer Hunger hat, findet eine Fischbude“ das rot. Mit Bude sprang die einfache Folge über
den Pokal am Boden hinweg. Die Suche probiert darum nach dem Warten auf Phasen auch „einmal springen,
dann laufen“.

## Am Weg malen sonst die Koop-Stellen

Laterne, Kuh, Kiebitz und die Häuser aus `BAUTEN` malt im eingebauten Spiel nur `koop-stellen.ts`, und
die gibt es nur in Leveln mit Koop-Stellen. Im Levelmaker kann man sie allein setzen; ohne eigenen Aufruf
in `szene-probe.ts` war beim Probieren nichts zu sehen. Das Prüftor blieb trotzdem grün, weil die Bilder
nicht in die Prüfsumme gehen. Erst das Foto zeigte es. Die Kiebitze sind ein neues Feld der Szene, darum
musste `spielstand.ts` es einordnen (nur Anzeige); `zuzweit-pruefen` hatte das sofort rot gemeldet.

## Messfenster schließen, nur die eigenen

`werkzeug/mess-fenster-zu.mjs` ohne `--ports` schließt alle Messfenster auf dem Rechner, auch die eines
anderen Arbeitszweigs mitten in dessen Messung. Mit `--ports 9311-9314` nur die eigenen. Die Prüfseite
startet ihr Chromium über `server/pruefer/chromium.mjs` mit einem Profil `wolf-pruefer-<port>-…`; das
trifft `mess-fenster-zu.mjs` nicht, ein hängengebliebenes muss man über seinen Debug-Port finden.

## Eine Tür in einer breiten Mauer, von der Seite gesehen

Die Tür mit Riegel sollte in einer Mauer stehen wie die Räuberleiter (3 Kacheln breit). Naheliegend wären
Mauerstücke links und rechts der Tür bis zum Boden. Von der Seite gesehen versperren die aber den Weg: Wer
durch die Tür geht, geht unter der ganzen Mauer hindurch. Die Räuberleiter löst das mit einer Pforte über
die volle Breite; eine Tür (`TUEREN`) ist immer 0,7 Kacheln breit. Darum steht die Tür vorn, die Wand liegt
als Sturz darüber, und dahinter ist der Durchgang frei. Die Fuge vorn (Wand 0,05 Kacheln rechts der Tür)
bleibt, sonst bleibt hängen, wer vom Kopf des anderen an der Tür hochspringt. Damit es nach Mauer aussieht,
ist die Tür nur so hoch gemalt wie die Pforte (2,4 statt 3,6 Kacheln); hindurch geht ein Wolf trotzdem.
