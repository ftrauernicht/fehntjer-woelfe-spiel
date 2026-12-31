# Architecture Decision Records

Hier steht das **Warum**. Der Zustand des Codes lässt sich jederzeit lesen — die
Begründung dahinter nicht.

Das ist der Zweck dieses Verzeichnisses: Wer in sechs Monaten wieder einsteigt — Mensch
oder KI-Agent — sieht eine von Hand gebaute Vektorfigur und fragt sich, warum niemand
einfach Sprites generiert hat. Ohne ADR hält er es für Umständlichkeit und „verbessert"
es. Mit ADR weiß er, dass genau das schon durchgerechnet wurde.

## Index

| Nr | Titel | Status | Datum |
|---|---|---|---|
| [0001](0001-vektorfigur-statt-generierter-sprites.md) | Vektorfigur statt generierter Sprites | akzeptiert | 2026-12-13 |
| [0002](0002-eigenes-privates-repository.md) | Eigenes privates Repository statt Ausbau der Website | Teilweise ersetzt durch 0055 | 2026-12-13 |
| [0003](0003-keine-werbung-sondern-spenden.md) | Keine Werbung, stattdessen zwei getrennte Spendenwege | akzeptiert | 2026-12-13 |
| [0004](0004-offline-zuerst-backend-spaeter.md) | Offline zuerst, Backend später auf eigener Hardware | akzeptiert | 2026-12-13 |
| [0005](0005-level-als-daten.md) | Level sind Daten, der Editor ist Tiled | Abgelöst durch 0094 (Editor ist der Levelmaker im Spiel) | 2026-12-13 |
| [0006](0006-phaser-statt-eigenbau.md) | Phaser statt eigener Physik | akzeptiert, noch nicht umgesetzt | 2026-12-13 |
| [0007](0007-figur-vektorisieren-statt-nachbauen.md) | Die Figur wird aus der vorhandenen Grafik vektorisiert, nicht nachgebaut | akzeptiert | 2026-12-13 |
| [0008](0008-teile-je-koerperteil-aus-bester-quelle.md) | Körperteile werden je Teil aus der besten Quelle geerntet | akzeptiert | 2026-12-13 |
| [0009](0009-seitenansicht-statt-frontalem-gesicht.md) | Die Spielfigur läuft im Profil, nicht mit Gesicht zum Spieler | akzeptiert | 2026-12-13 |
| [0010](0010-mechanik-vor-grafik-grauklotz-zuerst.md) | Mechanik zuerst im Grauklotz, Grafik danach in Reihenfolge der Blickzeit | akzeptiert | 2026-12-13 |
| [0011](0011-animation-schau-als-verstaendigungswerkzeug.md) | Die Animations-Schau ist das Verständigungswerkzeug | akzeptiert | 2026-12-13 |
| [0012](0012-jede-animation-wird-einzeln-abgenommen.md) | Jede Animation wird einzeln abgenommen | akzeptiert | 2026-12-13 |
| [0013](0013-figurenhoehe-96-kachel-48.md) | Der Wolf ist 96 Spielpixel hoch, die Kachel misst 48 | akzeptiert | 2026-12-14 |
| [0014](0014-phaser-4-statt-phaser-3.md) | Phaser 4 statt Phaser 3 | akzeptiert | 2026-12-14 |
| [0015](0015-schauplatz-fehn.md) | Das Spiel spielt auf dem Fehn, und eine Plattform braucht einen Grund | Angenommen |
| [0016](0016-wasser-ist-aus.md) | Wasser ist aus, und die Rettung liegt am Abschnittsanfang | Angenommen |
| [0017](0017-baelle-pokale-stadion.md) | Bälle öffnen das Stadion, Pokale öffnen das Endspiel | Teils ersetzt |
| [0018](0018-baelle-sind-hindernisse.md) | Bälle sind Hindernisse, und der Pokal füllt sich | Angenommen; Rückstoß ins Wasser geändert durch 0073 |
| [0019](0019-eckfahnen-als-rettungspunkte.md) | Eckfahnen als Rettungspunkte, und davon wenige | Angenommen |
| [0020](0020-gegner-schlagen-lohnt-sich.md) | Gegner schlagen lohnt sich, drei Treffer sind ein Platzverweis | Angenommen |
| [0021](0021-schwerkraft-ducken-und-ein-langes-level.md) | Schwerkraft für alle, Ducken als Mechanik, und ein Level, das dauert | Angenommen |
| [0022](0022-ein-bohlenweg-ist-ein-weg.md) | Ein Bohlenweg ist ein Weg — oben begehbar, unten Decke | Angenommen |
| [0023](0023-der-volley.md) | Der Volley: treten geht auch in der Luft | Angenommen |
| [0024](0024-der-torwart.md) | Der Torwart: ein Gegner, den man nicht wegschießen kann | Angenommen |
| [0025](0025-bauregeln-statt-einzelfaelle.md) | Bauregeln statt Einzelfällen — das Wie gehört ins Modul, das Wo ins Level | Angenommen |
| [0026](0026-platin-ist-vollstaendigkeit.md) | Platin ist Vollständigkeit, nicht Menge | Angenommen |
| [0027](0027-gegner-die-reagieren.md) | Gegner, die reagieren — Verfolgung auf der eigenen Strecke | Angenommen |
| [0028](0028-der-bot-spielt-selbst.md) | Der Bot spielt selbst, und was er lernt, bleibt | Angenommen |
| [0029](0029-der-lerner-kehrt-zurueck.md) | Der Lerner kehrt zurück, statt von vorn zu spielen | Angenommen |
| [0030](0030-was-steht-steht-auf-etwas.md) | Was steht, steht auf etwas — die Höhe wird gerechnet, jeder Bau prüft sie | Angenommen | 2026-12-18 |
| [0031](0031-debug-menue-im-spiel.md) | Das Debug-Menü startet den Lerner aus dem Spiel | Angenommen | 2026-12-18 |
| [0032](0032-das-tor-verlangt-baelle.md) | Das Stadiontor verlangt auch getretene Bälle | Angenommen | 2026-12-19 |
| [0033](0033-level-sind-austauschbar.md) | Level sind austauschbar | Angenommen | 2026-12-19 |
| [0034](0034-levelauswahl-und-fortschritt.md) | Levelauswahl und gespeicherter Fortschritt | Angenommen | 2026-12-19 |
| [0035](0035-schraegen-und-die-obere-ebene.md) | Schrägen sind Linien, und ein Level darf nach oben wachsen | Angenommen | 2026-12-19 |
| [0036](0036-laenge-ist-eine-regel.md) | Die Länge eines Levels ist eine gemessene Regel | Angenommen | 2026-12-19 |
| [0037](0037-die-klappbruecke-ist-gezeichnet.md) | Die Klappbrücke ist gezeichnet und arbeitet wie eine echte | Angenommen | 2026-12-19 |
| [0038](0038-eine-landschaft-hinter-dem-level.md) | Hinter dem Level liegt eine blasse Landschaft | Angenommen | 2026-12-19 |
| [0039](0039-autos-halten-der-zettel-oeffnet-das-tor.md) | Im Dorf halten die Autos, und der Einkaufszettel öffnet das Tor | Angenommen | 2026-12-20 |
| [0040](0040-fahrgeschaefte-fahren-nach-der-uhr.md) | Fahrgeschäfte fahren nach der Uhr, und man steigt ein, wo man einsteigt | Angenommen | 2026-12-20 |
| [0041](0041-sechzig-schritte-und-zwischenbilder.md) | Sechzig Rechenschritte überall, Zwischenbilder für schnelle Schirme | Angenommen | 2026-12-20 |
| [0042](0042-die-moewe-kommt-wenn-man-wegschaut.md) | Die Möwe kommt, wenn man wegschaut, und das Brötchen bleibt freiwillig | Angenommen | 2026-12-23 |
| [0043](0043-menue-editor-fanshop-teilen-vorgemerkt.md) | Menü, Level-Editor, Fanshop und Level teilen: vorgemerkt, nicht gebaut | Angenommen; Regel 4 abgelöst durch 0094 | 2026-12-23 |
| [0044](0044-profile-koop-level-und-fell-im-fanshop.md) | Namen aus Wortlisten, Koop in eigenen Leveln, Fell im Fanshop frei | Angenommen | 2026-12-23 |
| [0045](0045-hauptmenue-vor-der-levelauswahl.md) | Ein Hauptmenü vor der Levelauswahl, Einstellungen an einer Stelle, Elternschranke | Angenommen | 2026-12-23 |
| [0046](0046-vollbild-und-breites-bild-auf-dem-handy.md) | Vollbild und breiteres Bild auf Handy und Tablet | Angenommen | 2026-12-23 |
| [0047](0047-profile-auf-dem-geraet.md) | Profile auf dem Gerät: eine Liste, ein Namensraum je Kind, Namen aus Wortlisten, kein „Neues Spiel“ | Angenommen; Namen und Fortschritt vom Betreiber ergänzt durch 0094 | 2026-12-24 |
| [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md) | Der Wolf wird im Spiel umgefärbt, Kopf-Artikel folgen einer Kopfmatrix | Angenommen; Augen nicht mehr immer blau (0071); Punkte zu zweit seit 0078; Laden und Muster geändert durch 0081; Kontostand mit Bonus aus dem Quiz seit 0087; weiße Trikotstreifen gehören seit 0095 zum Trikot | 2026-12-24 |
| [0049](0049-lokal-zu-zweit.md) | Lokal zu zweit: zweiter Wolf, Kamera für zwei, Blase statt Neustart | Angenommen; Punkt 10 ergänzt durch 0075; eigene Ablage zu zweit seit 0078 | 2026-12-24 |
| [0050](0050-gleich-rechnen-korrekt-gerundet.md) | Winkelfunktionen korrekt gerundet und selbst gerechnet, damit jeder Browser dasselbe Spiel rechnet | Angenommen | 2026-12-24 |
| [0051](0051-wind-am-timmeler-meer.md) | Wind am Timmeler Meer: angekündigt durch Fahnen, nach der Uhr, schiebt nur den Wolf und nur im Sprung | Angenommen | 2026-12-24 |
| [0052](0052-weiterspielen-auf-anderen-geraeten.md) | Weiterspielen auf anderen Geräten: Abgleich-Dienst mit Postgres als Container, Spielerkarte mit QR, Kurzcode aus Bildzeichen, Schalter zuerst aus | Angenommen; seit 25.12.2026 als PoC im Betrieb (0064); Schalter seit 0066 „Online“ | 2026-12-24 |
| [0053](0053-koop-stellen-und-leveltyp.md) | Koop-Stellen: Räuberleiter, zwei Platten, Doppelpass, Schleusenkammer; Leveltyp, Koop-Level nur zu zweit, eigene Reihe, Nachweis per fester Folge | Angenommen; Punkt 9 geändert durch 0078, Freischaltung durch 0091; Sackaufzug und Flügelbremse ergänzt durch 0089 | 2026-12-24 |
| [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) | Spiel und Abgleich im eigenen Betrieb statt Vercel: zwei Images, games- und api-Host, Phase 1 ohne Dienst, CSP mit Einbettung, CI nach GHCR | Angenommen; Freigabe von `:betrieb` ersetzt durch 0062; Phase 2 läuft seit 25.12.2026 als PoC (0064) | 2026-12-24 |
| [0055](0055-repo-oeffentlich-lizenz-ci-dependabot.md) | Das Repository wird öffentlich: Code unter MIT, Prüftore in der CI, Dependabot | Angenommen, umgesetzt 25.12.2026 | 2026-12-24 |
| [0056](0056-laden-in-paketen-webp-fingerabdruck.md) | Laden: Ladeanzeige in HTML, Kulisse in Paketen, Menü nur mit wolf-titel, WebP (Wolf verlustfrei, Kulisse q 90), Fingerabdruck im Namen, nächstes Level vorholen | Angenommen; Punkt „Service Worker“ geändert durch 0079; Nachtrag 30.12.: kein stummes Hängen nach 100 %, Fehlercode, Zeitgrenzen; Nachtrag 30.12.: Vorausholen schreibt jede Lade-Methode mit, Bedarf auch im Entwicklungsserver; Fehlercode geht seit 0088 auch als Bericht an den Dienst | 2026-12-24 |
| [0057](0057-zeichnen-in-geraeteaufloesung.md) | Zeichnen in Geräteauflösung: Canvas-Puffer × Faktor (höchstens 2, 4,2 MP), Spielpixel unverändert, Mipmaps für die Menü-Texturen | Angenommen | 2026-12-24 |
| [0058](0058-online-koop-eingabe-gleichlauf.md) | Online-Koop im Eingabe-Gleichlauf: Tasten je Bild über einen eigenen Vermittler (kein Peer-to-Peer), Verzögerung 4 Bilder, Prüfsumme alle 60 Bilder, Stand vom Gastgeber; Befund C1: alle Engines gleich. Umsetzung C2 bis C5: Treff in `treff/`, drei Emotes, Wiederkommen binnen 20 s, danach allein weiter, Raumcode aus drei Bildzeichen, Aufzeichnung `fern-lauf` | Angenommen; C6 am 25.12.2026 als PoC ausgeliefert, Treff unter `wss://api.fehntjer-woelfe.de/treff` (0064); Schalter seit 0066 „Online“; Zählung der 20 s geändert durch 0075; Raum zwei Stunden statt 30 Minuten, Fragen statt Wünschen und zwei Minuten statt 20 s seit 0076; online Geschafftes zählt seit 0078; Verzögerung und Takt geändert durch 0077; Look online geändert durch 0086 | 2026-12-25 |
| [0059](0059-levelauswahl-raster-reiter-blaettern.md) | Levelauswahl: Raster aus der Kachelzahl (höchstens 4 × 3), Reiter „Saison“ und „Nur zu zweit“, Blättern erst über zwölf und gleichmäßig, Band unten statt Hinweis über den Kacheln | Angenommen | 2026-12-25 |
| [0060](0060-weltweite-bestenliste.md) | Weltweite Bestenliste: eine Liste je Level und Kategorie (allein, zu zweit) und Leveldaten, Namen aus den Wortlisten mit Nummer, eingetragen nur, was ein Arbeiter in kopflosem Chromium nachgespielt hat; Bauschalter und Elternschranke | Angenommen; seit 25.12.2026 als PoC im Betrieb, Prüfer läuft (0064); Schalter seit 0066 „Online“; Punkt 5 und 8 geändert durch 0080; Punkt 6 (zu zweit) und 10 geändert durch 0086; Melden und Korrekturen durch den Betreiber ergänzt durch 0094 | 2026-12-25 |
| [0062](0062-betrieb-folgt-main.md) | `:betrieb` folgt main: jeder Push auf main setzt nach gebauten Images `:betrieb`, kein Pflicht-Prüfer mehr in der Umgebung `betrieb`, „Run workflow“ zum Zurücksetzen | Angenommen | 2026-12-25 |
| [0063](0063-zeichenstufe-nach-bildrate.md) | Zeichenstufe nach Bildrate: Messung in den Debugzeilen, unter 50 Bildern je Sekunde drei Sekunden lang eine Stufe tiefer (2 → 1,75 → 1,5 → 1,25 → 1), `?zeichnen=` zum Festsetzen | Angenommen; Senken ergänzt durch 0077 | 2026-12-25 |
| [0064](0064-online-funktionen-als-poc-im-betrieb.md) | Online-Funktionen als Proof of Concept im Betrieb, bevor Rechtsgrundlage und Texte stehen: Weiterspielen, Online zu zweit und Bestenliste unter `api`, Treff als WebSocket unter `/treff` ohne eigenen Host, Prüfer, Rückweg über die Repository-Variablen | Angenommen, umgesetzt 25.12.2026 | 2026-12-25 |
| [0065](0065-erwachsene-unter-dem-zahnrad-spenden-unter-i.md) | Schalter für Erwachsene (Profile, Weiterspielen, Online) unter dem Zahnrad, Spenden unter „i“, je hinter der Rechenaufgabe | Angenommen; Spendenseite geändert durch 0070; Punkt 1 geändert durch 0066; Rechenaufgabe ersetzt durch 0074 | 2026-12-28 |
| [0066](0066-ein-schalter-online.md) | Ein Schalter „Online“ statt drei (Weiterspielen, Online zu zweit, Bestenliste), Erklärung für Eltern ohne Fachwörter, Wahl auf dem geltenden Wert; Fanshop geht mit Online auf, Schloss und Hinweise für Kinder mit Verweis auf Erwachsene; Migration „irgendeiner an“ | Angenommen; Fehlerberichte mit eigenem Schalter, auch bei Online aus, seit 0088 | 2026-12-28 |
| [0067](0067-medaillen-am-pokal-und-ein-bild-fuer-punkte.md) | Medaillen an den Marken des Pokals statt Strichen, der Pokal füllt sich im Metall, „Gold!“ beim Erreichen, Platin funkelt und geht aus; eine goldene Medaille ist überall das Bild für Punkte, am Ziel fliegen die neuen Punkte in einen Zähler, die Levelauswahl zeigt die Medaillenplätze | Angenommen; Punkte und Flug zu zweit, Koop-Kacheln geändert durch 0078 | 2026-12-28 |
| [0068](0068-handy-drehen-knoepfe-auftrag.md) | Auf dem Handy: Dreh-Hinweis ohne Wort über dem Spielbild, deutlichere Touch-Knöpfe, Auftrag bis zum ersten Schritt | Angenommen | 2026-12-28 |
| [0069](0069-pause-im-level.md) | Pause im Level: Esc, ☰ und Start halten an (Weiterspielen, Nochmal, Levels), am Ziel direkt zur Auswahl, keine Pause online (kurze Nachfrage) und beim Selbsttakt; Karte, Punktverlust und Weg zur Fahne als reine Anzeige | Angenommen; Nachfrage online und R zu zweit geändert durch 0076 | 2026-12-28 |
| [0070](0070-impressum-datenschutz-und-feinschliff-fuer-eltern.md) | Impressum und Datenschutz als eigene HTML-Seiten, Angaben des Betreibers an einer Stelle, ausgeliefert erst ohne Platzhalter und ohne Entwurf; Spenden nur mit echtem Ziel, Stand statt Version, kein „Probelauf“, leere Konsole | Angenommen; Angaben und Prüfung der Datenschutzerklärung offen | 2026-12-28 |
| [0071](0071-augenfarben-im-fanshop.md) | Augenfarben im Fanshop: Blau bleibt Grundausstattung, Braun, Grün und Gold als zweite Reihe im Reiter „Kopf“, eigene Augenkarte aus dem Rig, der Iris-Anteil jedes Bildpunkts wird gegen die neue Farbe getauscht | Angenommen; zweite Reihe ersetzt durch Unterreiter (0081) | 2026-12-28 |
| [0072](0072-texte-fuer-kinder-und-eltern.md) | Texte für Kinder und Eltern: höchstens zwei kurze Zeilen, ein Name je Ding (Geheimbilder, Karte zum Weiterspielen, Aufgabe, Reiter „Level“/„Zusammen“), nur nennen, was das Gerät hat, Elterntexte mit denselben Fakten wie Code und Datenschutzseite | Angenommen | 2026-12-29 |
| [0073](0073-rueckstoss-endet-an-der-kante.md) | Der Rückstoß eines Treffers endet an der Kante: Solange der Wolf taumelt, trägt ihn der Stoß nicht von festem Grund ins Wasser oder in ein Loch; Punkte, Karte, Taumeln und Stoßstärke bleiben, Treffer im Sprung über dem Wasser wie vorher; ändert den Satz „wer getroffen wird, fliegt ins Wasser“ aus 0018 | Angenommen | 2026-12-29 |
| [0074](0074-elternschranke-zahl-als-wort.md) | Elternschranke mit ausgeschriebener Zahl in Ziffern (statt Rechenaufgabe), Ziffern in zwei Reihen; Geheimbilder ändern nur mit den alten oder über die Schranke; Kamera allein auf Touch-Geräten 200 Pixel über den linken Rand, damit die Knöpfe den Wolf nicht verdecken | Angenommen | 2026-12-29 |
| [0075](0075-blase-und-wiederkommen-online.md) | Online zu zweit: Der Spielstand trägt die Blase von Spieler 1, die Prüfsumme nennt sie, solange er in einer ist; an der Fahne und beim Aus für alle keine Blase mehr, zwei Blasen ohne Stehenden heißt Aus für alle; die 20 Sekunden zum Wiederkommen zählen ab der Meldung des Abrisses | Angenommen | 2026-12-29 |
| [0076](0076-raum-bleibt-und-zustimmung-zu-zweit.md) | Online zu zweit: Spielnamen über den Wölfen („Du“ über dem eigenen), der Raum bleibt nach dem Level bis „Raum verlassen“ (höchstens zwei Stunden), Lebenszeichen und Verbindungsanzeige grün/gelb/rot, Neustart und Levelwahl mitten im Level nur mit Zustimmung (online Frage-Tafel, an einem Gerät „Beide springen für Ja“), am Ziel ohne, zwei Minuten Warten auf einen schlafenden Tab („… ist kurz weg“), „Zu zweit“ fragt „Hier am Gerät“ oder „Online“, Wörter beim Eintippen, Protokoll Fassung 2 | Angenommen; Punkt 1 (Looks) geändert durch 0086 | 2026-12-29 |
| [0077](0077-online-zu-zweit-fluessig.md) | Online zu zweit flüssig: Zwischenbilder auch online, Eingabeverzögerung 3 bis 8 Bilder und im Lauf nach der Laufzeit, gleicher Takt beider Geräte, höchstens drei Spielbilder je Browserbild, echte Bildrate online; langsame Geräte senken die Zeichenstufe wirklich (lange Bilder zählen gekappt, unter 25 Bildern je Sekunde gleich auf 1, bis 2 GB Speicher von Anfang an 1, ungeglättete Bilddauer) | Angenommen | 2026-12-29 |
| [0078](0078-punkte-fuer-gemeinsam-geschaffte-level.md) | Zusammen geschaffte Level bringen Punkte: eigener Teil „zusammen“ je Profil (lokal Spieler 1, online jedes Gerät sein Profil), jede Medaille je Level einmal, Meilensteine und offene Level nur allein, „+N“ auch zu zweit, Schild „2“ auf der Kachel, Koop-Kacheln mit Medaillen | Angenommen; Punkt 4 (offene Level) und 7 (Spieler 2) geändert durch 0083 | 2026-12-29 |
| [0079](0079-als-app-auf-tablet-und-handy.md) | Als App auf Tablet und Handy: eigener Service Worker (Vorrat aus dem Bau, index.html zuerst aus dem Netz, ein neuer Stand erst beim nächsten Start), Angebot an Eltern auf Finger-Geräten nach dem ersten geschafften Level, je Browser ein Weg, Kachel unter „Für Erwachsene“, als App kein Vollbild-Knopf; ändert den Punkt „Service Worker“ in 0056; Nachtrag: „Später“ mit genau einem zweiten Angebot zwei Level danach, Zeile „Frag deine Eltern“, was für die Eltern gleich bleibt | Angenommen | 2026-12-29 |
| [0080](0080-pruefer-heilt-und-bestenliste-vorlaeufig.md) | Der Prüfer verwirft bei technischen Fehlern keinen Lauf: eigenes HOME für Chromium, stderr im Log, Selbsttest und Gesundheitsauskunft (HEALTHCHECK), Rückoff statt Ablehnung; bis zur Prüfung steht ein Lauf mit plausiblen Werten des Geräts vorläufig in der Bestenliste (Sanduhr), ein Profil einmal | Angenommen | 2026-12-29 |
| [0081](0081-fanshop-als-baukasten.md) | Der Fanshop als Baukasten: Reiter mit Unterreitern je Platz als Daten, jeder Platz frei kombinierbar, Antippen legt nur auf seinem Platz an, Probe für den ganzen Wolf, Muster als Maske mit Ton aus der Fellfarbe, Konflikte deklarativ im Katalog, jede Kombination geprüft; Musterkarten in der Fellfarbe des Wolfs; blaue Schuhe, lila Augen, helle Flecken | Angenommen; Karte „Mehr“ ersetzt durch Blättern mit Pfeilen (0095) | 2026-12-29 |
| [0082](0082-sprung-nur-bei-neuem-druck.md) | Gesprungen wird nur bei einem neuen Druck (Flanke aus dem Tastenzustand je Bild, je Spieler, auch online und im Nachspielen); Puffer und Kojotenzeit bleiben; ein Lauf der Bestenliste trägt seine Regelfassung (`regel`, ohne Feld Fassung 1) und wird nach ihr nachgespielt, eine Liste bleibt; Bestwege umgestellt statt neu gelernt | Angenommen | 2026-12-29 |
| [0083](0083-zu-zweit-oeffnet-level-und-profil-fuer-spieler-2.md) | Zu zweit Geschafftes öffnet das nächste Level, lokal und online (`vereint` aus „erfolge“ und „zusammen“, nichts Neues gespeichert); Medaillen, Meilensteine und Bestenliste allein bleiben getrennt; am selben Gerät wählt Spieler 2 nach „Hier am Gerät“ sein Profil („Ohne Profil“, „Neu“, Geheimbilder; mit Pfeilen und L, Gamepad 2, Finger), nur für die Sitzung; beide Profile bekommen Punkte, zwei „+N“, Namen über den Wölfen, Abgleich je Profil | Angenommen | 2026-12-29 |
| [0084](0084-tipp-anderer-browser.md) | Tipp „anderer Browser“: einmal an Eltern, wo der Browser eine WebView ist (Kennung, fehlende Marken wie bei Jelly) oder unklar und nachweislich langsam bzw. ohne WebGL oder Service Worker; an Stelle des App-Angebots, nie in Chrome, Firefox, Samsung Internet, Edge, Safari und nie auf iPhone und iPad; dauerhaft unter „Für Erwachsene“; nichts wird gesendet | Angenommen | 2026-12-29 |
| [0085](0085-fanshop-vorschau-in-scheiben.md) | Die Vorschau im Fanshop wird in Scheiben gebaut: Antippen markiert sofort, ohne die Seite neu zu bauen, Reiterseiten einmal gebaut; Bildpunkte je Ladenbesuch einmal gelesen, der Look Bild für Bild mit höchstens 6 ms je Bild, zuerst ein Standbild, dann die volle Ruhe; Karten nicht mehr als Textur; Zeitgrenze in der CI; ändert „jedes zweite Ruhebild“ aus 0048 | Angenommen; Seiten je Platz, Karten umgestellt statt neu gebaut seit 0081; Nachtrag 30.12.: was am Hintergrund stillsteht, einmal gezeichnet | 2026-12-29 |
| [0086](0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md) | Zu zweit trägt jeder Wolf seinen Look: am selben Gerät Spieler 2 mit Profil, online beide auf beiden Geräten (Artikelnamen im `hallo`, Fassung 3, nicht im Spielstand und nicht in den Prüfsummen), ohne Profil der ausgelieferte Wolf mit schwarzem Schild, Blasenring und Kartenstrich; ein Lauf zu zweit steht unter beiden Namen („A & B“, mit Gast „A & Gast“): jedes Profil reicht selbst ein, ein Eintrag je Paar mit seinem besten Lauf, eigen für beide, einmal nachgespielt, Umstellung 4 behält alle Zeilen | Angenommen | 2026-12-29 |
| [0087](0087-bonus-quiz-nach-dem-level.md) | Bonus-Quiz nach einem Level allein (zu zweit keins): Knopf „Bonus holen?“ am Ziel, fünf Fragen, je richtige +4 % auf die Punkte des Laufs, mindestens +1; zehn Bonusrunden am Tag je Profil, gezählt aus dem Bonuskonto im Fanshop-Stand (`bonus:`-Einträge, nach sieben Tagen `bonustag:`), gegen das Zurückstellen der Uhr der späteste Tag mit Bonus; Klasse je Profil (Teil `quiz`), Elternbereich mit allen Profilen; Mathe nach KC Niedersachsen aus Regeln, Lernkartei, Anpassung; Fußball nur freigegeben und vor `ablauf`; kein Rot, „Fast! So geht's:“; Vorlesen nur mit Gerätestimme | Angenommen; Nachtrag „Klasse“: die Klasse stellen nur Erwachsene ein, hinter der Elternschranke, ohne Klasse vorläufig Klasse 1 | 2026-12-30 |
| [0088](0088-fehlerberichte.md) | Fehlerberichte: die Startwache meldet jeden unbehandelten Fehler aus dem eigenen Code einmal an den Abgleich-Dienst (`POST /fehler`, text/plain, ohne Cookies und Referrer), nur Fehlertext gesäubert, Stelle, fünf Stapelstellen, Szene, Level, Spielart, Stand, Zeichenweg, Speicherstufe, Browser; keine Profil-ID, kein Name, kein Spielstand; einmal je Fehler und Seitenaufruf, höchstens fünf am Tag, offline nichts; eigener Schalter unter „Für Erwachsene“, zuerst an; der Dienst fasst je Fehler zusammen, bremst ohne IP, löscht nach 90 Tagen, Lesen nur mit `FEHLER_LESEN_TOKEN`; Quellkarten `hidden`, nicht ausgeliefert, als Artefakt, `werkzeug/fehler-aufloesen.mjs`; ändert 0056 (Nachtrag, verworfene Alternative) und 0066 („Online aus schickt nichts“) | Angenommen; Datenschutz-Teil vom Datenschutz-Prüfer noch zu bestätigen | 2026-12-30 |
| [0089](0089-sackaufzug-und-fluegelbremse.md) | Sackaufzug und Flügelbremse für „In der Mühle“: zwei Körbe an einem Seil, der schwerere sinkt, bei Gleichstand der zuletzt betretene, leer nach 1 s zurück, nie auf einen Wolf; oben Wand mit Tür, Riegel bei Korb B (`AUFZUEGE`, `TUEREN`, `WAENDE`, `BOEDEN`); die Platte löst die Bremse, die Flügel laufen bis zur Ruhestellung „+“ nach, Aufstieg vom Ast der Weide per Räuberleiter, Flügel tragen bis 5° (`traegtBis`), Mühlenzeit im Koop-Stand; Regeln in `level:pruefen`; Level `muehle` in `KOOP_LEVEL` | Angenommen | 2026-12-30 |
| [0090](0090-glatteis-und-kloots-beim-bosseln.md) | Glatteis und Boßelkugeln (Level 7): hellblaues Eis, auf dem Anfahren und Bremsen schwächer greifen, nie am Wasser; Kugeln rollen dem Wolf nach Ansage entgegen, werden übersprungen und stoßen nur (kein Punkt weg); beides nach der Spieluhr; Bauregeln in `bosseln-pruefen.mjs`. Nachtrag: Kugel statt Kloot, Warnwesten, Wurfpause fürs Auto an der Querstraße, grünes Geländer am Kanal | Angenommen | 2026-12-30 |
| [0091](0091-koop-level-in-einer-reihe.md) | Koop-Level in einer Reihe: das erste zu zweit offen, jedes weitere, wenn das davor zusammen geschafft ist; „weiter“ am Ziel bleibt in der Reihe; Bildarten (`art`) für Koop-Stellen; die feste Folge zu zweit läuft in der CI im Browser | Angenommen | 2026-12-30 |
| [0092](0092-ersteinrichtung.md) | Ersteinrichtung nur ohne gespeichertes Profil: „Hallo! Wie heißt dein Wolf?“ mit der Namenswahl aus den Wortlisten und „Schon auf einem anderen Gerät gespielt?“ (Kopieren mit Bildercode), Profil bei „Das bin ich!“; „Gib das Gerät kurz deinen Eltern“ mit „Später“ vor der Schranke; „Für Erwachsene“ mit Online (vorhandener Schalter), Klasse, Fehlerberichte, „Als App“ nur wo möglich; „Los geht's!“ startet Level 1; Controller 1 bedient das Menü; im Entwicklungsserver nur mit `?einrichtung`, `data-einrichtung` für Prüfungen | Angenommen; Nachtrag: der Wolf winkt (Animation `winken`, eigenes Blatt `wolf-winken`, nachgeladen) | 2026-12-30 |
| [0093](0093-soden-und-lore-im-moor.md) | Soden und Lore im Moor (Level 8): Torfmoos-Polster sinken unter Last mit 12 px/s und steigen ohne mit 24; nass bei 30 px wie jeder Sturz ins Wasser (2,5 s Frist), sichtbar an Wackeln, Blasen und Ring; die Lore fährt wie die Jolle von Ufer zu Ufer; beides im Spielstand, nach ADR 0050; Wasser als Baustein `moorwasser.ts`; keine Nebelebene, der Dunst ist ins Bild gemalt; Bauregeln in `moor-pruefen.mjs` | Angenommen | 2026-12-30 |
| [0094](0094-levelmaker-und-markt.md) | Levelmaker und Markt: Menüpunkte nur mit „Online“, geteilt nur über den Markt; Levelmaker frei nach allen Saison-Leveln oder durch die Eltern, Markt zum Spielen ab „Online“; Leitstand für den Betreiber in Stufe 3; ein Level ist ein Bauplan (JSON, Version 1, Kopf mit Typ, Kulisse, Größe 250/350/450 und Name aus Wortlisten, Tabellen wie ein Levelmodul, gleiche Prüfsumme); strenger Leser in `bauplan.ts`; Regeln in `bauregeln.ts` (für jedes Level, eingebaut, Markt); Sprung-Hülle nach der echten Simulation, als Tabelle; Prüfer-Schnittstelle `nachspielen(lauf, bauplan)`; Melden statt Moderation; Stufe 1 gebaut, für Spieler unsichtbar; Nachtrag Stufe 2: Levelmaker allein (Stege als Einweg-Bretter, Fahnen und Pokalgrenzen automatisch, Entwürfe je Schlüssel auf dem Gerät, Probieren ohne Punkte), sichtbar erst nach `?levelmaker` | Angenommen; löst 0005 und 0043 Regel 4 ab, ergänzt 0047 und 0060; alle Elemente im Levelmaker seit 0097, Markt in 0099 | 2026-12-31 |
| [0095](0095-vereinsfarben-und-farbvarianten.md) | Vereinsfarben und Farbvarianten: Trikots Heim (rot), Auswärts (grau #8A9099), Ausweich (dunkelgrau, Grundton #40444C), Blau (Kennung trikot-blau bleibt), Grün, Gelb, Schwarz, Weiß mit roten Streifen (`akzent`), je 40; die weißen Streifen gehören zum Trikot; Mütze und Kappe in sieben Farben durch Umfärben derselben Zeichnung (`verlauf` am Aufsatz, im Spiel zur Laufzeit, keine weitere Datei); alte Kennungen und Look-Schlüssel unverändert; Blättern mit zwei runden Pfeilen bei mehr als acht Artikeln, Seiten gleich voll; im Browser jedes Paar aus zwei Plätzen statt jeder Kombination | Angenommen; ergänzt 0048, ändert 0081 (Blättern statt „Mehr“) | 2026-12-31 |
| [0096](0096-leitstand.md) | Leitstand: eigener Dienst unter `leitstand.fehntjer-woelfe.de` mit eigenem Schema und zwei Rollen, Passkey als einziger Zugang (Einrichtungscode vom Server), kurze Sitzungen, nur POST, strenge CSP; Protokoll und Rückgängig für jede Aktion; Eingriffe als Teil `betreiber`, den nur der Abgleich schreibt; Freitextnamen mit fester Zeichenregel, Signatur P-256 für den Treff; Statistik zuerst aus vorhandenen Daten, Gruppen unter 5 unsichtbar; Korrekturen der Bestenliste nur über eine Rolle ohne Anmeldung | Angenommen; Stufe 1 und 2 gebaut | 2026-12-31 |
| [0097](0097-alle-elemente-im-levelmaker.md) | Alle Elemente der eingebauten Level im Levelmaker (Entscheidung des Betreibers): je Tabelle des Bauplan-Schemas ein Werkzeug (`TEIL_ARTEN`, 47 neue) oder vom Levelmaker gerechnet, nur `AUSNAHMEN` bleibt draußen; ein Baustein ist ein Teil mit Anker und fester Stufe, erneutes Antippen nimmt die nächste; acht Reiter in der Werkzeugleiste; Stellen zu zweit nur in Leveln zu zweit; Kulissenpakete nur nach Bedarf nachgeladen; gemalte Zier eingebauter Level durch gezeichnete Flächen ersetzt; fahrende Teile zählen in den Live-Regeln als Boden; Gegenprobe „Eingebaut (DEV)“ mit gleicher Prüfsumme; Regel „IMMER“ als CI-Tor (`levelmaker-alle-pruefen.mjs`) und Beispiel je Baustein, bitgleich nachgespielt; Nachtrag: jedes Beispiel muss ins Ziel, die Bausteine zu zweit mit fester Folge (`probe/levelmaker-zuzweit.json`), Tür mit Riegel mit Wand in Räuberleiter-Höhe | Angenommen; ergänzt 0094 | 2026-12-31 |
| [0098](0098-spielbild-im-levelmaker.md) | Bausteine im Levelmaker so, wie das Spiel sie malt: Die Bauansicht stellt dieselben Klassen auf wie die Probe-Szene (Dorf, Markt, Hafen, Meer, Bosseln, Moor, Stellen zu zweit), bei stehender Physik; `bilderVon` bleibt Fläche zum Radieren und Bild für den Rest; feste Stege mit `stegBauen`; Symbole der Bauleiste ohne eigenes Atlasbild als Foto der Spielzeichnung (`DynamicTexture`); der ganze Wolf nur in Leveln zu zweit nachgeladen; Reiter mit Bild über dem Wort, lesbar auf kleinen Handys | Angenommen; ergänzt 0097 | 2026-12-31 |
| [0099](0099-levelmarkt.md) | Der Markt für Level aus dem Levelmaker (Entscheidungen des Betreibers): einreichen nur, was der Erbauer selbst vom Start bis ins Ziel geschafft hat, der Prüf-Arbeiter spielt den Lauf bitgleich nach und prüft die Regeln auf der Prüfseite, erst dann sichtbar; allein und zu zweit; Reiter Neu, Beliebt, Beste (bayesscher Schnitt), Meine; 1–5 Fußbälle je Profil, Favoriten auf dem Gerät ohne Netz spielbar, Melden mit drei Gründen, nach drei Profilen ausgeblendet; Name und Merkmale nur aus Wortlisten; 10 Fanshop-Punkte beim ersten Schaffen; Grenzen je Profil und IP; eigene benannte Migration; Schalter der Eltern „Level im Markt teilen“ | Angenommen; ergänzt 0094, 0060; Moderation im Leitstand offen | 2026-12-31 |

## Status-Werte

| Status | Bedeutung |
|---|---|
| `vorgeschlagen` | zur Diskussion, noch nicht entschieden |
| `akzeptiert` | entschieden und umgesetzt |
| `akzeptiert, noch nicht umgesetzt` | entschieden, Umsetzung steht aus |
| `abgelehnt` | verworfen — bleibt dokumentiert, damit die Frage nicht erneut aufkommt |
| `ersetzt durch NNNN` | überholt, Nachfolger benannt |

Ein ADR wird **nicht rückwirkend geändert**. Ändert sich die Lage, entsteht ein neuer,
der den alten ersetzt.

## Vorlage

```markdown
# NNNN — Titel im Aussagesatz

- **Status:** vorgeschlagen
- **Datum:** JJJJ-MM-TT
- **Betrifft:** Komponente, Bereich

## Kontext

Was ist die Lage? Welche Zwänge gelten? Was wurde gemessen?

## Entscheidung

Was wird getan — im Aktiv, nicht im Konjunktiv.

## Begründung

Warum diese Option und nicht die anderen?

## Verworfene Alternativen

Was wurde erwogen und aus welchem Grund verworfen?

## Konsequenzen

Was wird dadurch besser, was schlechter, was ist danach zu tun?
```
