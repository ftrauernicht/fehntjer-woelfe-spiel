# Was wo liegt

Der Dateibaum des Repositorys mit einer Zeile je Datei.

## Was hier liegt

```
kunst/vorlage/   Referenzbild, freigestellt und nachgezeichnet
kunst/teile/     die zerschnittenen Koerperteile + teile.json
kunst/           wolf.mjs, laufzyklus.mjs - handgebaute Figur (stillgelegt)
kunst/           atlas-raster.mjs  Ausschnitt und Bildzahlen des Wolf-Atlas, fuer Atlas und Karten
                 ausstattung.mjs   welcher Pfad Fell, Trikot, Schuh oder Iris ist; Muster, Kopfmatrix
kunst/muster/    Fellmuster je Koerperteil (Fanshop)
kunst/artikel/   Aufsaetze (Kopf-Artikel) in Kopfkoordinaten (Fanshop)
werkzeug/        freistellen.mjs    Figur aus dem Szenenbild loesen
                 vektorisieren.mjs  Pixelbild zu Kurven, auf Markenpalette,
                                    mit Mehrheitsfilter gegen Dithering
                 zerschneiden.mjs   Kurven auf Koerperteile verteilen
                 teile-mischen.mjs  Teile aus mehreren Vorlagen zusammensetzen
                 loecher-fuellen.mjs verdeckte Flaechen rekonstruieren
                 strichwerk.mjs     das Schwarz der Vorlage auf die Teile
                                    auftragen
                 abgleich.mjs       Figur gegen Vorlage messen (npm run
                                    abgleich)
                 loecher-zaehlen.mjs wo fehlt Flaeche, die die Vorlage hat
                                    (npm run loecher)
                 scheiben-messen.mjs wie gross eine Gelenkscheibe sein darf,
                                    ohne beim Drehen hervorzustehen
                 figur-bauen.mjs    die ganze Kette (npm run figur)
                 film.mjs           eine Animation als FOLGE ansehen: GIF
                                    und nummerierter Streifen (npm run film)
                 lupe.mjs           Ausschnitte gross, auf hellem UND
                                    farbigem Grund
                 vergleich.mjs      Figur neben und ueber der Vorlage
                 wolf-vorschau.mjs  Einzelbilder, Streifen, Bewegtbild
                 atlas.mjs          Animationen aus dem Rig zu einem
                                    Sprite-Atlas fuer Phaser (npm run atlas),
                                    dazu die kleinen Blaetter wolf-titel
                                    (Standbilder) und wolf-winken (eigene
                                    Animation, nicht im Atlas) fuers Menue
                 titel-karten.mjs   Bereichs-, Augen- und Musterkarten nur fuer
                                    wolf-titel, damit das Menue Looks rechnen
                                    kann (laeuft mit npm run atlas, ADR 0100)
                 symbol.mjs         App-Symbol und Manifest fuer den
                                    Home-Bildschirm (laeuft mit npm run atlas);
                                    legt docs/link-vorschau.png mit dazu
                 vorschau-bild.mjs  Vorschaubild fuer GitHub (Social Preview) aus
                                    dem Rig nach docs/social-preview.png
                 link-vorschau.mjs  Bild fuer geteilte Links (og:image, 1200x630):
                                    Menue-Landschaft aus dem Spiel, Wolf aus dem
                                    Rig, Schriftzug; nach docs/link-vorschau.png
                 fanshop-atlas.mjs  Bereichs-, Augen- und Musterkarten, Kopfmatrizen und
                                    Kopf-Artikel fuer den Fanshop (ADR 0048, 0071; laeuft
                                    mit npm run atlas, neu nur bei Aenderung)
                 fanshop-pruefen.mjs Punkte, Kauf, Speicher, Umfaerben ohne Browser
                 fanshop-messen.mjs was das Umfaerben im Browser kostet
                 fanshop-tempo.mjs  wie schnell der Laden antwortet: Tablet-Masse, gebremste
                                    CPU, Tipp bis Markierung und Vorschau, lange Aufgaben,
                                    mit --fotos eine Bildfolge (ADR 0085)
                 fanshop-laden-pruefen.mjs der Laden mit Tasten, Maus, Finger und Gamepad
                 eigener-wolf-pruefen.mjs jeder Profil-Wolf im eigenen Look: Menue,
                                    Zu zweit, Pause, Bestenliste (ADR 0100)
                 menue-start-messen.mjs Zeit bis zum ersten Menuebild und bis zum Look
                 fanshop-kombinationen.mjs jede Kombination im Browser gerechnet und geprueft (ADR 0081)
                 fanshop-film.mjs   Looks in Bewegung: laufende Bilder und Streifen
                 webp-bauen.mjs     ausgelieferte WebP neben jedes PNG (ADR 0056;
                                    laeuft mit npm run atlas und kulisse)
                 auslieferung-vite.mjs Vite-Plugin: Dateien mit Fingerabdruck
                                    unter assets/, virtual:dateien
                 ladezeit-pruefen.mjs Ladezeit mit gedrosseltem Netz messen
                 pakete-pruefen.mjs fehlt einem Level ein Kulissenteil?
                 bilder-vergleichen.mjs WebP gegen PNG: verlustfrei bitgleich,
                                    Kulisse je Teil mit Vergleichsbild
                 schaerfe-fotos.mjs Fotos in Geraeteaufloesung (ADR 0057)
                 bau-kennung.mjs    Kennung des Baus fuer Online zu zweit
                                    (__SPIEL_BAU__, ADR 0058)
                 fern-logik-pruefen.mjs Online zu zweit ohne Browser: zwei
                                    Sitzungen ueber eine nachgebaute Leitung (CI)
                 treff-pruefen.mjs  der Treff: Raeume, Fristen, Grenzen (CI)
                 fern-pruefen.mjs   zwei Browser, ein Treff, gestoerte Leitung;
                                    Fragen mit Zustimmung, Raum bleibt, Namen, Anzeige
                 fern-fluessig-messen.mjs wie fluessig laeuft online zu zweit:
                                    Bildzeit, Standbilder, Ruck je Bild (ADR 0077)
                 bildrate-pruefen.mjs senkt das Spiel die Zeichenstufe zur richtigen Zeit? (ADR 0063)
                 rueckstoss-pruefen.mjs feste Tastenfolgen am ersten Ufer von
                                    Level 1: ein Treffer stoesst nicht mehr ins
                                    Wasser, drei sind weiter Rot (CI, ADR 0073)
                 sprung-pruefen.mjs feste Tastenfolgen und Leertaste: gesprungen
                                    wird nur bei einem neuen Druck (CI, ADR 0082)
                 sprung-umstellen.mjs Bestwege und Folgen zu zweit auf die neue
                                    Sprungregel umschreiben, ohne neu zu lernen (ADR 0082)
                 bestenliste-einheit.mjs Bestenliste ohne Browser: Format, Urteil,
                                    Rangfolge, Namen (CI, ADR 0060)
                 loeschauftraege-pruefen.mjs Loeschauftraege und Einwilligung ohne
                                    Browser: Antworten, zwei Tabs, Fassung (CI, ADR 0109)
                 bestenliste-laeufe.mjs echte Laeufe aus Archiv und Folgen zu zweit,
                                    dazu Faelschungen - fuer die Pruefungen
                 bauplan-einheit.mjs strenger Leser mit boesen Eingaben, Gleichheit aller
                                    Level, Regeln des Levelmakers, Sprung-Huelle (CI, ADR 0094)
                 bauplan-pruefen.mjs jedes Level als Bauplan gleich dem Modul; --browser:
                                    Bestwege ueber die Pruefseite mit Bauplan (CI, ADR 0094)
                 bauplan-beispiele.mjs ein kleines und ein dichtes Markt-Level (450 Kacheln)
                 levelmaker-pruefen.mjs der Levelmaker: Rechnung, im Browser mit dem Finger
                                    Freischaltung, Bauen, Sprunganzeige, Probieren ohne Punkte,
                                    Entwuerfe; ein Beispiellevel bitgleich ueber die Pruefseite (CI, ADR 0094)
                 levelmarkt-pruefen.mjs der Markt: Rechnung, Dienst ueber HTTP (Grenzen, Melden, Loeschen,
                                    Migration, gesperrte Erbauer, erledigte Meldungen); mit --browser im Spiel mit echtem Pruef-Arbeiter (CI, ADR 0099)
                 levelmarkt-spiel.mjs  Teil 3 davon: einreichen nach Probieren von Hand, allein und zu zweit,
                                    Favorit ohne Netz, Punkte einmal, Schalter der Eltern, Fotos
                 sprung-huelle-pruefen.mjs Grenzfaelle der Sprung-Huelle im echten Spiel (CI)
                 sprung-tabelle.mjs Sprung-Tabelle schreiben oder gegen die Rechnung pruefen (CI)
                 regeln-zeit.mjs  Leser und Regeln im Browser bei gebremster CPU messen
                 bestenliste-pruefen.mjs Dienst und Pruef-Arbeiter von Ende zu Ende:
                                    echte Laeufe rein, gefaelschte nicht
                 bestenliste-spiel-pruefen.mjs im Spiel: Mitschreiben bitgenau, Lauf
                                    bis in die Liste, Menue mit Tasten
                 bestenliste-fern-pruefen.mjs online zu zweit: Lauf in beiden
                                    Ablagen, von der Pruefseite anerkannt
                 rechtliches-vite.mjs Vite-Plugin: Impressum und Datenschutz mit
                                    den Angaben des Betreibers, nur vollstaendig
                                    und ohne Entwurf ausgeliefert (ADR 0070)
                 rechtliches-pruefen.mjs die Regel dazu und der gebaute Ordner:
                                    kein Platzhalter, kein Entwurf, keine
                                    Debug-Meldung, Link-Vorschau im Kopf und
                                    ihr Bild im Bau (CI, ADR 0070)
                 app-vite.mjs       Vite-Plugin: schreibt beim Bauen sw.js aus
                                    src/sw-vorlage.js, mit Stand und der Liste
                                    aller ausgelieferten Dateien (ADR 0079)
                 app-pruefen.mjs    als App: Liste gegen den Bau, offline bis ins
                                    Menue, das Angebot auf Tablet, iPhone und
                                    iPad, ein neuer Stand wartet; die Erkennung
                                    des Browsers für den Tipp; Startfehler mit
                                    Code; ein Profil mit eigenem Look startet und
                                    das Vorausholen holt seine Farbkarten (CI,
                                    ADR 0056, 0079, 0084)
                 wegwerf-profil.mjs Wegwerf-Ordner fuer Browserprofile: anlegen
                                    (wolf-*), nach dem Lauf sicher loeschen, alte
                                    Reste beim naechsten Start wegraeumen
                 wegwerf-profil-pruefen.mjs die Regeln dazu ohne Browser (CI)
                 fussball-fragen-pruefen.mjs der Fussball-Fragenkatalog: Schema,
                                    eindeutige IDs, keine doppelten Antworten,
                                    Laengen, Quelle und Pruefdatum, und ob das Spiel jede liest (CI, docs/quiz-fragen.md)
                 quiz-pruefen.mjs  das Bonus-Quiz ohne Browser: 5000 Matheaufgaben je Klasse nachgerechnet,
                                    Bonus, Tagesgrenze, Bonuskonto, Lernkartei (CI, spiel:bauen, ADR 0087)
                 quiz-ablauf-pruefen.mjs  das Bonus-Quiz im Browser: Knopf am Ziel, fuenf Fragen, Bonus,
                                    Tagesgrenze, Ueben, zu zweit ohne, Klasse nur durch die Schranke,
                                    Elternbereich; --fotos (CI, ADR 0087)
                 quellkarten-vite.mjs Vite-Plugin: Quellkarten "hidden", nach dem Bau neben
                                    ihn (ausgabe/quellkarten), nie ausgeliefert (ADR 0088)
                 fehler-aufloesen.mjs Fehlercode oder Datei:Zeile:Spalte -> Quelldatei, Zeile,
                                    Funktion, mit den Quellkarten des Baus (ADR 0088)
                 fehlerbericht-pruefen.mjs Fehlerberichte: Regel, Bau ohne Quellkarten, ein
                                    Absturz meldet genau einmal ohne verbotene Felder,
                                    Schalter aus, Tagesgrenze, ?level=, der Schalter im
                                    Elternbereich ohne Ueberlauf; --fotos (CI, ADR 0088)
                 ersteinrichtung-pruefen.mjs die Ersteinrichtung: im Bau beim ersten Start, Neuladen,
                                    "Später", Grundwerte, Neustart, Geraet mit Profil; im
                                    Entwicklungsserver mit Dienst Elternseite, Online, Klasse,
                                    ohne Netz, Kopieren von einem anderen Geraet; --fotos (CI, ADR 0092)
                 leitstand-pruefen.mjs der Leitstand ueber HTTP mit echten Datenbankrollen: Rechte, Kopfzeilen,
                                    Herkunft, Einrichtungscode, Passkey-Faelschungen, Bremsen, Sitzungsfristen,
                                    frische Bestaetigung, Ansichten mit "unter 5", Protokoll; Nachweise
                                    der Sicherheitspruefung (Aussperren, Zeilenrichtlinie, Besitzerrolle
                                    des Abgleichs); Eingriffe, Rueckgaengig, Rechte des Korrektors,
                                    Bestenliste korrigieren, Signatur, Markt-Moderation mit Rechten des
                                    Moderators; PGlite, --pg-draht oder Postgres (CI, ADR 0096, 0101)
                 leitstand-seite-pruefen.mjs die Seite des Leitstands in Chrome mit virtuellem Authenticator:
                                    einrichten, alle Bereiche, Eingriffe mit Grund und Rueckgaengig,
                                    Markt (zurueckholen, sperren, loeschen), abmelden, wieder anmelden; CSP, Konsole,
                                    Ueberlauf auf 390 x 844 und 1280 x 800; --fotos (CI, ADR 0096)
                 betreiber-pruefen.mjs der Teil "betreiber" ohne Browser: Namensregel, strenges Lesen, Bauen,
                                    Overlay, Kontostand, Zusammenfuehren, Signatur Node -> Web Crypto,
                                    Skizze eines Marktlevels (CI, ADR 0096, 0101)
                 markt-beispiel.mjs erfundene Marktlevel fuer die Pruefungen des Leitstands (ADR 0101)
                 passkey-attrappe.mjs ein Passkey in Software (ES256, CBOR) fuer die Pruefungen, mit
                                    Faelschungen auf Wunsch (ADR 0096)
decisions/       Architecture Decision Records - das Warum
wissen/          Recherchiertes - damit nichts zweimal gesucht wird
server/          abgleich-dienst.mjs  der Abgleich-Dienst: Node + Postgres, teilt src/logik/ (ADR 0052)
                 datenbank.mjs  Postgres (pg) oder PGlite, Schema als Migration; Datenrechte der Laufzeitrolle, Leserechte fuer den Leitstand
                 abgleich-einrichten.mjs  Migration des Abgleichs mit eigener Besitzerrolle (optional, ADR 0096)
                 netz.mjs       Bremse je IP (IPv6 je /64) und vertrauter Proxy (auch IPv6-CIDR), fuer Abgleich und Leitstand
                 leitstand-dienst.mjs  der Leitstand des Betreibers: eigene Herkunft, Passkey, nur POST /api/* (ADR 0096)
                 leitstand/schema.mjs  sein Schema mit Besitzerrolle, Protokoll nur fortschreiben, 400 Tage; Lesen ueber Funktionen einer Rolle ohne Rechte
                 leitstand/anmeldung.mjs  WebAuthn, Einrichtungscode, Sitzungen, Schutz-Token, Bremsen (gueltige Anmeldung kommt immer durch)
                 leitstand/ansichten.mjs  Statistik (Gruppen unter 5 verborgen), Profile, Bestenliste, Fehler, Protokoll
                 leitstand/aktionen.mjs  Eingriffe an Profilen und an der Bestenliste, je mit Grund, Protokoll und Rueckgaengig; Register fuer weitere Teile
                 leitstand/markt.mjs  Moderation des Markts: Liste, Detail, entziehen, zurueckholen, loeschen, Erbauer sperren (ADR 0101)
                 leitstand/markt-bild.mjs  Skizze eines Marktlevels aus dem Bauplan (Flaechen und Punkte fuer ein SVG)
                 leitstand/signatur.mjs  Namen signieren (ECDSA P-256), Schluessel erzeugen
                 leitstand/stand.mjs  gespeicherten Stand eines Profils lesen
                 betreiber-teil.mjs  der Abgleich baut den Teil "betreiber" aus den Eingriffen, vermerkt die Zustellung
                 quellkarten.mjs  Stellen eines Fehlerberichts ueber die Quellkarten aufloesen (Leitstand, Werkzeug)
                 leitstand/gemeinsam.mjs  Fehler, Hashes, Protokolleintrag mit festen Gruenden, Bremse, abgeschirmte Abfragen
                 leitstand/einrichten.mjs  Kommandozeile: migrieren, code, entsperren, sperren --alle, status, schluessel
                 leitstand/seite/  die Seite: HTML, ein Modul ohne innerHTML, CSS fuers Handy, Manifest
                 bestenliste.mjs  Wege der Bestenliste, Warteschlange, Urteil eintragen (ADR 0060)
                 levelmarkt.mjs  Wege des Markts (/markt/...), Grenzen, Melden, Favoriten; Warteschlange fuer den Pruefer (ADR 0099)
                 levelmarkt-schema.mjs  Tabellen des Markts als eigene, benannte Migration; Rechte der Laufzeitrolle (ADR 0099)
                 fehlerberichte.mjs  POST /fehler, zusammengefasst je Fehler, 90 Tage; GET /fehler/uebersicht mit Token (ADR 0088)
                 pruefer/arbeiter.mjs  der Pruef-Arbeiter: spielt Laeufe in kopflosem Chromium nach
                 pruefer/chromium.mjs  Chromium starten und ueber DevTools steuern, ohne Puppeteer;
                                       eigenes HOME im Wegwerf-Ordner, stderr bei Startabbruch (ADR 0080)
                 pruefer/gesund.mjs    Gesundheitsauskunft des Arbeiters, als Programm der HEALTHCHECK (ADR 0080)
                 Dockerfile     der Dienst als Container, gebaut aus dem Wurzelordner
                 package.json   eigene Abhängigkeiten des Dienstes (npm install in server/)
treff/           treff.mjs      der Treff fuer Online zu zweit: Raeume, Weiterreichen, nichts gespeichert (ADR 0058)
                 Dockerfile     der Treff als Container, gebaut aus dem Wurzelordner
                 package.json   eigene Abhängigkeit (ws; npm install in treff/)
deploy/          spiel.Dockerfile, Caddyfile  das Spiel als Image: Caddy, CSP, Zwischenspeicher (ADR 0054)
                 betreiber.json  Name, Anschrift, E-Mail fuer Impressum und Datenschutz; im Repo Platzhalter (ADR 0070)
                 pruefer.Dockerfile  der Pruef-Arbeiter als Image mit Chromium (ADR 0060)
                 leitstand.Dockerfile  der Leitstand als Image: Dienst und Migration (ADR 0096)
.github/workflows/images.yml  baut die Images für den Betrieb: Spiel, Abgleich, Treff, Prüfer, Leitstand; die Quellkarten des Spiels als eigenes Image und als Artefakt (ADR 0054, 0058, 0060, 0088, 0108)
src/index.html   das Spiel
src/impressum.html, datenschutz.html, rechtliches.css  Impressum und Datenschutzerklaerung (Entwurf) als eigene Seiten fuers Handy (ADR 0070)
src/rechtliches.ts  "Zum Spiel" schliesst das Fenster, wenn das Spiel es geoeffnet hat (?vom=spiel, ADR 0107)
src/pruefen.html, pruefen.ts  die Pruefseite der Bestenliste: spielt einen Lauf ohne Menue nach (vite build --mode pruefen), auf Wunsch in einem Bauplan (ADR 0094)
src/haupt.ts     Phaser-Start; fängt vorher die Meldung des Browsers zum Installieren ab (ADR 0079)
src/sw-vorlage.js  der Service Worker: Vorrat für assets/, index.html zuerst aus dem Netz, ein neuer Stand erst beim nächsten Start (ADR 0079)
src/daten/quiz/fussball.json  Fussball-Fragen fuers Bonus-Quiz ab Klasse 1, Entwurf: alle noch nicht freigegeben (docs/quiz-fragen.md, ADR 0087)
src/logik/       werte.ts     alle Spielwerte, hergeleitet und nachgemessen
                 bewegung.ts  welche Animation zu welchem Zustand
                 level-liste.ts, level-<name>.ts  die Level (ADR 0033); KULISSEN, Laufzeit-Register fuer Bauplaene
                 bauplan.ts   ein Level als Bauplan: Format, strenger Leser, Pruefsumme, Umwandeln (ADR 0094)
                 bauregeln.ts Regeln fuer jedes Level, nur eingebaute, nur Levelmaker; Erreichbarkeit (ADR 0094)
                 levelnamen.ts Namen der Markt-Level aus zwei Wortlisten und die Merkmale, Entwurf (ADR 0094, 0099)
                 levelmarkt.ts Markt: Kennung, Reiter, Status, Meldegruende, Grenzen, "Beste" und "Beliebt", Saetze fuer Kinder (ADR 0099)
                 levelmarkt-einreichen.ts was eingereicht werden darf und wie der Pruefer urteilt; dieselbe Datei im Spiel, im Dienst und im Arbeiter (ADR 0099)
                 levelmaker.ts was ein Baustein mit dem Level macht; Bau-Zustand zu Bauplan, Fahnen, Pokalgrenzen, Sprungmarken, Saetze fuer Kinder (ADR 0094, Stufe 2)
                 levelmaker-frei.ts wann der Levelmaker frei ist, "Noch N Level" (ADR 0094)
                 entwurf.ts   ein Entwurf des Levelmakers: Version, Profil, Bauplan; liest kaputte, ohne zu werfen (ADR 0094)
                 sprung-huelle.ts wie weit und hoch ein Wolf springt, Schritt fuer Schritt nachgerechnet (ADR 0094)
                 sprung-tabelle.ts dieselben Weiten als Tabelle, erzeugt von werkzeug/sprung-tabelle.mjs
                 erfolge.ts   was geschafft ist und was offen steht, allein und zu zweit vereint (ADR 0034, 0083)
                 fanshop.ts   Punkte, Plaetze, Katalog-Schema, Probe, Konflikte, Kauf, Anlegen, "Neu", Bonuskonto (ADR 0048, 0081, 0087)
                 quiz.ts      das Bonus-Quiz: Bonus, Tagesgrenze, Teil "quiz" mit Klasse und Lernkartei, Anpassung, Runde bauen, Vorschule und G nur Mathe (ADR 0087)
                 quiz-frage.ts  was eine Quizfrage ist, Klassen (Stufen), Bilder, Zahlen als Text (ADR 0087)
                 quiz-mathe.ts  Matheaufgaben aus Regeln nach dem KC Niedersachsen, typische Fehler als Antworten (ADR 0087)
                 quiz-fussball.ts  Fussball-Katalog: Typ, Lesefunktion, was gestellt werden darf (ADR 0087)
                 fanshop-katalog.ts  Reiter, Unterreiter und Artikel als Daten
                 umfaerben.ts den Atlas umfaerben, Augenfarbe, Kopf-Artikel platzieren (ADR 0048, 0071)
                 spenden.ts   welche Spendenwege eine Karte bekommen: nur mit https-Adresse (ADR 0070)
                 metallfarbe.ts den goldenen Pokal in Bronze oder Silber umfaerben (ADR 0067)
                 menue.ts     was "Weiter" startet, die Elternschranke mit Zahlwort (ADR 0074), Pfeile zwischen Knöpfen (ADR 0045)
                 eltern-pin.ts die Eltern-PIN: strenges Lesen, Pruefen, Wartezeit nach drei falschen, "vergessen" nach 24 Stunden weg (ADR 0106)
                 auswahl.ts   Raster, Seiten, Reiter und Pfeiltasten der Levelauswahl (ADR 0059)
                 profile.ts   Profile auf dem Gerät: Liste, Namensraum, Umstellung, Geheimbilder, wer Spieler 2 sein kann (ADR 0047, 0083)
                 namen.ts     die Wortlisten für Profilnamen, gebeugt nach Geschlecht (ADR 0047)
                 abgleich.ts  zwei Stände eines Profils ohne Konflikt zusammenführen (ADR 0047, 0052)
                 betreiber.ts der Teil „betreiber“: Namensregel, strenges Lesen, Bauen, gesetzte Werte über dem Gespielten (ADR 0096)
                 kopplung.ts  was Spiel und Abgleich-Dienst teilen: Kurzcode, Geheimnis, Kartenlink, Prüfung (ADR 0052)
                 loeschauftraege.ts die Warteschlange der Löschaufträge: lesen, dazu, weg, abarbeiten bis 200/404/410 (ADR 0109)
                 einwilligung.ts die Einwilligung zu „Online“: Fassung und Zeitpunkt, gilt sie für diesen Bau? (ADR 0109)
                 qr.ts        QR-Code für die Karte zum Weiterspielen, selbst gebaut: Byte-Modus, Stufe M, Version 1-6 (ADR 0052)
                 einstellungen.ts  Hintergrund, Knöpfe zum Antippen, Online, Bonus-Quiz an, Fehlerberichte an, ob das App-Angebot beantwortet und der Browser-Tipp gezeigt ist: lesen, ändern, alte Merker und Schalter übernehmen (ADR 0045, 0066, 0079, 0084, 0087, 0088)
                 fehlerbericht.ts  der Fehlerbericht als Regel: Text säubern, Stellen, Browser, im Dienst prüfen, Schlüssel, Tageszähler (ADR 0088)
                 app.ts       welcher Weg zur App (Knopf, Anleitung für iPhone oder iPad, Hinweis), wann das Angebot kommt und ob es ein Android-Gerät ist (ADR 0079, 0105)
                 browser.ts   WebView oder guter Browser? Wann der Tipp „anderer Browser“ kommt (ADR 0084)
                 schraegen.ts Mühlenflügel und Dächer als Linien (ADR 0035)
                 bruecke.ts   Maße und Gelenke der Klappbrücke (ADR 0037)
                 dorf.ts      Autos, Boßelkugeln, Heuwagen, Einkaufswagen (ADR 0039)
                 markt.ts     Riesenrad, Autoscooter, Wildwasserbahn, Waage (ADR 0040)
                 hafen.ts     Möwe, Netzbäume, Kräne, Schiff, Laderaum (ADR 0042)
                 wind.ts, meer.ts  Böen nach der Uhr, Tretboote, Jollen, Bootshaus (ADR 0051)
                 bosseln.ts   Glatteis und Boßelkugeln nach der Uhr, Wurfpause fürs Auto (ADR 0090); bosseln-zier.ts die Lagen der gemalten Kulisse
                 moor.ts      Soden, die unter Last sinken, und Loren der Moorbahn (ADR 0093); moor-zier.ts die Lagen der gemalten Kulisse
                 eingabe.ts   was ein Spieler je Takt will: fünf Schalter, ein Byte
                 bildformat.ts wie breit das Bild für ein Fenster wird (16:9 bis 21:9)
                 gleich-rechnen.ts sin, cos, atan2, acos, hypot: in jedem Browser dieselben Bits (ADR 0050)
                 fern-protokoll.ts Online zu zweit: Nachrichten, Grenzen, Raumcode; teilt der Treff (ADR 0058)
                 fern.ts      der Gleichlauf: Tasten beider je Bild, Prüfsummen, Neu-Synchronisation, Aufzeichnung
                 fern-sitzung.ts eine Sitzung online vom Raum bis zum Abschied: Start, Fragen mit Zustimmung, Lebenszeichen, Ampel, Emotes, Abriss mit zwei Minuten Warten (ADR 0076)
                 look-teilen.ts der Look als Liste von Artikelnamen und zurück, für den anderen Wolf online (ADR 0086)
                 bildrate.ts  Bilder je Sekunde messen, zu langsam? dann Zeichenstufe senken (ADR 0063); Mittel über eine Minute (ADR 0084)
                 lauf.ts      ein Lauf der Bestenliste: Format, Grenzen, Pruefung, Urteil; fern-lauf umwandeln (ADR 0060)
                 bestenliste.ts Listen, Rangfolge, Namen mit Nummer, Paarnamen „A & B“, Zeit, Status-Texte (ADR 0060, 0086)
                 - keine davon kennt Phaser (ADR 0006)
src/spiel/       szene-menue.ts    das Hauptmenü mit Profilwahl, Einstellungen mit „Für Erwachsene“, „Über“ mit „Spenden“, Elternschranke, Ersteinrichtung (ADR 0092)
                 fuer-eltern.ts    Impressum, Datenschutz und Spendenwege: was dieser Bau hat, Seite oeffnen (ADR 0070)
                 szene-auswahl.ts  die Levelauswahl: Reiter, Raster, Blätterpfeile, Band (ADR 0059)
                 szene-fanshop.ts  der Fanshop: Reiter, Unterreiter, Artikel, ganzer Wolf zur Probe (ADR 0048, 0081)
                 wolf-look.ts      der Wolf in seinem Look: eine Textur je Aussehen
                 look-probe.ts     der Wolf zur Probe im Laden, Bild fuer Bild in Scheiben gebaut (ADR 0085)
                 einstellungen.ts  der eine Speicherplatz für alle Einstellungen (ADR 0043, Regel 2)
                 profil-ablage.ts  die Profile im Browser; jeder Teil eines Kindes liegt in seinem Namensraum; wer am Gerät Spieler 2 ist (ADR 0083)
                 erfolge-ablage.ts der Speicherplatz für den Fortschritt des aktiven Profils, allein und zusammen (Teile „erfolge“, „zusammen“, ADR 0078); „zusammen“ auch für das Profil von Spieler 2 (ADR 0083)
                 fanshop-ablage.ts Fanshop-Besitz und Abschlüsse im Profil (Teil „fanshop“)
                 betreiber-ablage.ts was der Betreiber geändert hat (Teil „betreiber“, nur vom Dienst) und was danach gespielt wurde (Teil „nachgespielt“, ADR 0096)
                 abgleich-ablage.ts Weiterspielen auf anderen Geräten: Abgleich, Karte, Kurzcode (ADR 0052); Löschaufträge
                                   unter fehntjer-woelfe:loeschen, wiederholt beim Start, mit „Online“ und alle 10 Minuten (ADR 0109)
                 karte-druck.ts    die Druckansicht der Karte zum Weiterspielen
                 qr-kamera.ts      die Karte mit der Kamera lesen, wo der Browser QR-Codes kennt
                 fern-verbindung.ts Online zu zweit: der WebSocket zum Treff, mit Wiederkommen (ADR 0058)
                 fern-spiel.ts     Online zu zweit: Sitzung, Szenenwechsel, Raum, die eigene Bildschleife, Tasten, Namen
                 fern-anzeige.ts   Online zu zweit im Level: Verbindungsanzeige, Emotes, Warte-Tafel, Frage-Tafel ✓/✗
                 verbindung-zeichen.ts die Verbindungsanzeige: beide Wölfe, Punkt grün/gelb/rot, Name des anderen (ADR 0076)
                 szene-bestenliste.ts die Bestenliste: Level, Kategorie, Top 10, eigener Platz (ADR 0060)
                 online.ts         der eine Schalter „Online“: was der Bau kennt, Fanshop offen oder zu, Hinweise einmal je Sitzung (ADR 0066);
                                   ohne gültige Einwilligung ruht er (ADR 0109)
                 einwilligung.ts   die Einwilligung unter fehntjer-woelfe:einwilligung, nur auf dem Geraet, nie gesendet (ADR 0109)
                 laufbuch.ts       schreibt jeden Lauf mit: Tasten und Bildlaenge je Bild
                 lauf-ablage.ts    Laeufe in IndexedDB, Einreichen, Status, Liste holen
                 szene-probe.ts    das Spiel, dieselbe Szene fuer jedes Level
                 bauplan-laden.ts  einen Bauplan lesen und als Level eintragen; ?bauplan= nur im Entwicklungsserver (ADR 0094)
                 szene-levelmaker.ts der Levelmaker: Liste, Anlegen, Name, Bauen mit Finger und Maus, Probieren; erst beim Oeffnen geladen (ADR 0094, Stufe 2)
                 levelmaker-tuer.ts  oeffnet den Levelmaker (laedt ihn nach) und traegt, was ein Probelauf braucht
                 levelmaker-ablage.ts sichtbar (Notausschalter ?levelmaker=aus), frei (Profil, Eltern), Online; klein, fuers Menue
                 levelmaker-entwuerfe.ts die Entwuerfe im Browser, einer je Schluessel, nur fuer das aktive Profil; der Lauf fuers Einreichen
                 szene-levelmarkt.ts der Markt: Reiter, Karten, Seite eines Levels, Fussbaelle, Melden, Einreichen; erst beim Oeffnen geladen (ADR 0099)
                 levelmarkt-tuer.ts  oeffnet den Markt (laedt ihn nach)
                 levelmarkt-ablage.ts Markt da und an, Wege zum Dienst, Favoriten im Browser (ohne Netz spielbar)
                 markt-bild.ts     Herz und Fussbaelle zum Zeichnen
                 szene-pause.ts    die Pause im Level: Weiter, Nochmal, Zu den Leveln (ADR 0069)
                 szene-quiz.ts     das Bonus-Quiz ueber dem Ziel: Start, Fragen, "Fast! So geht's:", Ergebnis; die Klasse nur durch die Elternschranke (ADR 0087)
                 elternschranke.ts die Aufgabe der Elternschranke und ihre Texte, fuer Menue und Quiz (ADR 0074, 0087); die Eltern-PIN
                                   unter fehntjer-woelfe:eltern-pin, nur auf dem Geraet, nicht im Abgleich (ADR 0106)
                 bonus-knopf.ts    "Bonus holen?" am Ziel, Taste B, Gamepad Y (ADR 0087)
                 quiz-ablage.ts    Teil "quiz" des Profils, Katalog, Tagesgrenze und Bonus buchen (ADR 0087)
                 schiri.ts         Karte fliegt ins Feld, Punkte fallen aus dem Pokal, Weg zur Fahne; reine Anzeige (ADR 0069)
                 pokal-anzeige.ts  Pokal, Medaillen, Platin-Funkeln oben links, „Platin weg!“, Punkte am Levelende, zu zweit mit zwei Profilen zwei Zähler (ADR 0067, 0083)
                 punkte-bild.ts    Medaille mit Band in Code, mit Schild „2“ für zu zweit geholt; das Punkte-Bild mit Zahl (ADR 0067, 0078)
                 dorf.ts           stellt Strasse, Wagen und Zettel ins Bild
                 markt.ts          stellt Fahrgeschaefte, Buden und Lampen ins Bild
                 hafen.ts          stellt Möwe, Kutter, Kräne und die gemalte Kaje ins Bild
                 meer.ts           Boote, Fahnen, Kräuseln, Verleiherin und Vögel am Timmeler Meer
                 bosseln.ts        Eis, Randeis, Raureif, Werfer und Kugeln beim Boßeln im Winter
                 moor.ts           Soden mit Wackeln und Blasen, Loren und Gleis im Moor
                 moorwasser.ts     dunkles Wasser mit Spiegelung, Wellen und Glanz; am Timmeler Meer und im Moor
                 koop-bauten.ts    Haus, Laternen, Museum und Kiebitze an der Schleuse; Glockenhaus, Gulfhof, Kühe und Weidezaun im Wallheckenland; Müllerhaus und Mühle innen; die Kiebitze fliegen auf (ADR 0053, 0089, 0091)
                 muehle-bild.ts    die gezeichnete Mühle von Ostgroßefehn mit Galerie und Flügelkreuz, dazu das Innere der Mühle; nur Bild (ADR 0089)
                 eingabe-quellen.ts Tastatur, Gamepad, Touch je Spieler; allein steuern alle drei. Lässt alles los, wenn die Seite verschwindet oder ein Finger verloren geht
                 touch-knoepfe.ts  die Knöpfe für Tablets; liest jedes Bild, was unter den Fingern liegt
                 eingabeart.ts     womit gerade gespielt wird (Tasten, Finger, Gamepad); danach richten sich die Hinweise
                 vollbild.ts       Vollbild beim ersten Tippen und über den Knopf im Menü; als App nicht
                 ladeanzeige.ts    der Balken nach Bytes je Szene; Zeitgrenzen nach 100 % und ohne Daten (ADR 0056)
                 start-wache.ts    kein stummes Haengen: Fehler beim Start zeigen, mit kurzem Fehlercode; „Noch mal versuchen“ verwirft die Dateien des Service Workers; jeden unbehandelten Fehler einmal melden (ADR 0056, Nachtrag, 0088)
                 fehlerbericht.ts  baut und schickt den Fehlerbericht: Riegel, einmal je Fehler, Tageszähler, fetch keepalive (ADR 0088)
                 app.ts            meldet den Service Worker an, merkt sich die Meldung des Browsers, läuft das Spiel als App? Welcher Browser? Android? (ADR 0079, 0084, 0105)
                 app-dialog.ts     der Kasten „Als App auf diesem Gerät?“ für Eltern, mit Bildanleitung für iPhone und iPad, dem Tipp „anderer Browser“ und auf Android dem Hinweis „Family Link“ (ADR 0079, 0084, 0105)
                 dreh-hinweis.ts   das Handy, das sich quer dreht (hochkant, mit dem Finger): wegtippen, wiederkommen
                 aufloesung.ts     zeichnet in Geräteauflösung, senkt sie auf langsamen Geräten (ADR 0057, 0063)
                 hochkant-lupe.ts  Elternseiten am Handy hochkant: Spalte von 560 Spielpixeln, Canvas per CSS vergroessert (ADR 0107)
                 buehne.ts         hält Menü und Auswahl auf breitem Bild mittig
                 sprechblase.ts    weisse Blase mit Spitze fuer alles, was Figuren sagen
                 hintergrund.ts    die Landschaft dahinter, reine Zierde (ADR 0038)
                 hintergrund-backen.ts  im Fanshop: was am Hintergrund stillsteht, einmal als Bild statt in jedem Bild (ADR 0085)
                 tageslauf.ts      vom Morgen bis zum Feuerwerk, reine Zierde (ADR 0040)
                 fluessig.ts       Zwischenbilder für Schirme über 60 Hz, reine Anzeige (ADR 0041)
                 gleich-physik.ts  Phasers Kreis-Trennung mit gleich-rechnen (ADR 0050)
kunst/bruecke.mjs, kunst/dorf.mjs, kunst/hintergrund.mjs  zeichnen Klappbruecke, Dorfteile und Landschaft
kunst/warnweste.mjs  faerbt den Rumpf des Boesslers zur gelben Warnweste um (bosseler-weste-*)
kunst/dorf-kulisse.mjs, kunst/markt-kulisse.mjs, kunst/hafen-kulisse.mjs, kunst/meer-kulisse.mjs, kunst/bosseln-kulisse.mjs, kunst/moor-kulisse.mjs  zeichnen Haeuser, Buden und Pflaster aus den Leveltabellen
ausgabe/         Renderergebnisse und Atlas, nicht eingecheckt
```

**Die Figur bewegt sich.** Achtzehn Animationen nach dem
[Kanon](../wissen/2026-12-13-animations-kanon.md), jede einzeln abgenommen
([ADR 0012](../decisions/0012-jede-animation-wird-einzeln-abgenommen.md)): `idle` und fünf
Leerlaufgesten, `gehen`, `rennen`, `ducken`, die fünf Sprungphasen einzeln, `schuss`, `autsch`,
`jubel` und `winken` (Ersteinrichtung, wartet noch auf die Abnahme). Das Winken steht nicht im
Atlas `wolf`, sondern nur im eigenen Blatt `wolf-winken` im Standard-Look, das allein die
Ersteinrichtung nachlädt. Dazu Blinzeln und eine Blickrichtung, die der Bewegung folgt statt dem Spieler.

Vier der zwölf Grundsätze der Animation sind umgesetzt:

| Grundsatz | wie |
|---|---|
| Slow In / Slow Out | Smoothstep beim Zwischenrechnen |
| Follow Through | je Teil ein Versatz beim Ablesen — der Schwanz hinkt 0,14 Zyklen nach |
| Anticipation | eigene Phase vor Sprung und Strecken |
| Squash and Stretch | Drehpunkt am **Boden**, sonst heben sich die Füße beim Landen |

Neue Mechanik kommt vor neuer Grafik, getestet wird aber am echten Modell statt am Grauklotz
([ADR 0010](../decisions/0010-mechanik-vor-grafik-grauklotz-zuerst.md)).
