# Menü, Profile, Freunde, Fanshop, Koop und Touch: Gesamtplan

**Stand:** 23.12.2026. Entwurf, noch nichts davon gebaut.
**Wünsche:** Rückmeldung des Betreibers vom 23.12.2026. Vorgemerkt waren sie schon in
[ADR 0043](../decisions/0043-menue-editor-fanshop-teilen-vorgemerkt.md).
**Fakten:** [Koop](../wissen/2026-12-23-koop-in-plattformspielen.md) ·
[Menü, Profile, Datenschutz, Touch](../wissen/2026-12-23-menue-profile-datenschutz-touch.md)

## Leitlinien

1. **Offline bleibt Pflicht** (ADR 0004). Menü, Profile, Fanshop, Touch und lokaler Koop
   kommen ohne Server aus. Freunde und Online-Koop sind Zusätze, die nur da sind, wenn der
   Server erreichbar ist.
2. **Es dreht sich nur ums Spiel.** Kein Chat, keine freien Texte zwischen Kindern, keine
   Suche nach anderen Spielern. Freunde verbinden sich nur, indem beide einen Code eingeben.
3. **Kinder sehen Bilder und ein Wort, Eltern sehen den Rest.** Löschen, Spenden und Links
   nach draußen liegen hinter einer Elternschranke.
4. **Punkte gibt es nur fürs Spielen.** Kein Echtgeld, keine Zufallspakete, kein Zeitdruck,
   keine Belohnung fürs tägliche Einloggen.
5. **Aussehen ändert nie die Spielregeln** (ADR 0043). Bot-Archive und Platin-Zeiten bleiben
   gültig.
6. **Eine Eingabeschicht für alles.** Tastatur, Gamepad, Touch, Bot und später Netz liefern
   in jedem Takt dieselbe kleine Eingabe je Spieler. Sie ist die Voraussetzung für Touch, Koop
   und Online. Darum kommt sie zuerst.

## Stufe 1: Eingabe je Spieler (Grundlage)

Heute fragt das Spiel an genau einer Stelle nach Tasten (`gedrueckt()` in `szene-probe.ts`).
Daraus wird:

- eine Eingabe je Spieler und Takt: links, rechts, springen, hocken, treten. Das ist ein Byte.
- Quellen, die diese Eingabe liefern: `Tastatur(Belegung)`, `Gamepad(n)`, `Touch`,
  `Folge` (Bot, Wiederholung) und später `Netz`.
- Die Simulation bekommt in jedem Takt eine Liste: eine Eingabe je Spieler.
- Allein gespielt ist die Liste einen Eintrag lang. Alles verhält sich wie heute, und die
  Bestwege aller Level müssen weiter GLEICH nachspielen. Das ist die Abnahme dieser Stufe.

## Stufe 2: Touch-Steuerung

- **Knöpfe statt Joystick**, weil das bei Plattformern nachweislich besser funktioniert:
  - links unten ◀ ▶ und darunter ▼
  - rechts unten ein großer Knopf für Springen, daneben Treten
- **Maße:** sichtbar etwa 72 px, die Trefferfläche größer. Halbdurchsichtig, beim Drücken leuchtend.
- **Einblenden:** von selbst bei der ersten Berührung, weg bei Tastendruck.
  - In den Einstellungen: Touch „Auto / An / Aus“. Schul-Notebooks haben oft Touchscreens.
- **Browser bändigen:** `touch-action: none`, kein Markieren, `100dvh`. Vollbild nur per Knopf.
  Auf einem echten iPad prüfen.
- **Keine Bibliothek.** Phaser kann mehrere Finger gleichzeitig (`activePointers`).

## Stufe 3: Menü

**Stand 23.12.2026:** gebaut, festgehalten in [ADR 0045](../decisions/0045-hauptmenue-vor-der-levelauswahl.md).
Ton und Tastenbelegung fehlen noch, weil es beides im Spiel noch nicht gibt; Profile kommen mit Stufe 4.
Die Elternschranke rechnet zweistellig mal einstellig statt „7 × 8“.

**Startbildschirm:** große Kacheln, jede mit Bild und einem Wort.

| Kachel | Was sie tut |
|---|---|
| **Weiter** | dort weiter, wo dieses Profil aufgehört hat |
| **Neues Spiel** | von vorn; überschreibt erst nach einer Rückfrage mit Bild |
| **Zu zweit** | lokaler Koop, sobald es ihn gibt (Stufe 6) |
| **Fanshop** | mit einem ruhigen Punkt, wenn es Neues gibt |
| **Freunde** | erst, wenn es den Server gibt (Stufe 7); vorher nicht zu sehen |

Klein in der Ecke:
- **Zahnrad (Einstellungen):** Landschaft an oder aus (heute Taste H), Ton, Touch,
  Tastenbelegung für zwei Spieler mit Tastentest und Profile. Profile löschen geht nur hinter
  der Elternschranke.
- **„i“ (Über das Spiel):** wer es macht, Version und Dank.
  - Hinter der Elternschranke: GitHub-Link und **zwei getrennte Spendenwege**, wie ADR 0003 sie
    verlangt: „Für die Entwicklung (privat)“, etwa Buy Me a Coffee, und „Für den SV
    Großefehn“, über den eigenen Spendenweg des Vereins.
  - Spenden gibt es nur in der Web-Fassung, nie in einer App.
  - Kein Spendenhinweis im Spielablauf.
- **Elternschranke:** eine Rechenaufgabe für Erwachsene mit großen Zifferntasten, etwa „7 × 8 = ?“.

Das Debug-Menü (F2) bleibt, wie es ist, und nur im Entwicklungsbau.

## Stufe 4: Profile, lokal

**Stand 24.12.2026:** gebaut, festgehalten in [ADR 0047](../decisions/0047-profile-auf-dem-geraet.md).
[Wortlisten](2026-12-24-namen-wortlisten.md) vom Betreiber freigegeben. „Neues Spiel“ ist dabei
entfallen; von vorn heißt neues Profil. Zusammenführen für einen späteren Server ist vorbereitet.

- **Auswahl beim Start:** Jedes Kind wählt sein Profil an einem Wolfsbild in seinen Farben und
  am Namen. Etwa 8 Profile je Gerät.
- **Namen aus Wortlisten**, wie bei LEGO: „Flinker Wolf“, „Schneller Elfmeter“, dazu eine Zahl.
  Keine freie Eingabe, dann entstehen keine Klarnamen.
- **Intern** hat jedes Profil eine zufällige ID. Der Name muss nicht eindeutig sein.
- **Optionaler Bildcode** aus drei Symbolen (Ball, Wolf, Stern …). Er schützt vor
  Verwechslung unter Geschwistern, nicht vor Angriffen. Das wird auch so gesagt.
- **Je Profil:** Fortschritt, Erfolge, Punkte, Fanshop-Besitz und die Einstellungen, die ein
  Kind selbst wählt.
- **Umstellung:** Was heute schon im Browser gespeichert ist, wird das erste Profil. Nichts
  geht verloren.

## Stufe 5: Fanshop

- **Punkte** kommen aus dem, was schon gezählt wird (ADR 0043):
  - einmalig je Level und Rang (Bronze, Silber, Gold, Platin)
  - für Erfolge
  - ein wenig für jedes geschaffte Level, damit auch Wiederholen etwas bringt
  - Die Höhe wird so eingestellt, dass der erste Artikel nach ein, zwei Leveln erreichbar ist.
- **Katalog als Daten:** Kategorie → Artikel mit Name, Preis und Bildteilen. Für mehr Artikel
  braucht es nur neue Einträge und Bilder, nie neuen Code.
- **Kategorien zum Start:**

  | Kategorie | Beispiele |
  |---|---|
  | Trikot | Heim, Auswärts, Retro, Torwart |
  | Schuhe | Farben |
  | Kopf | Cap, Mütze, Stirnband, Schal |
  | Fell | Farbe, Muster (siehe Frage zur Marke unten) |
  | Ball | Muster und Farben des eigenen Balls |
  | Sticker | im Profil und auf dem Namensschild im Koop |

- **„Neu“:** ein ruhiger Punkt auf der Fanshop-Kachel und ein NEU-Etikett am Artikel. Beides
  verschwindet nach dem Ansehen. Kein Popup, kein Zähler, keine Uhr.
- **Fehlen Punkte**, steht „noch 40 Punkte“ da und nichts weiter.
- **Technik zuerst klären (Spike):**
  - Wie bekommt der Wolf andere Farben? Entweder Farbbereiche im Atlas umfärben oder je
    Variante einen eigenen Atlas.
  - Wo sitzen Mütze und Cap in jedem Animationsbild? Dafür braucht es einen Kopfpunkt je Bild.
  - Die Figur ist aus Teilen gebaut (ADR 0007/0008). Das hilft dabei.

## Stufe 6: Lokaler Koop

**Stand 24.12.2026:** Teil 1 gebaut ([ADR 0049](../decisions/0049-lokal-zu-zweit.md)). Teil 2:
die drei Koop-Mechaniken und der Leveltyp sind gebaut ([ADR 0053](../decisions/0053-koop-stellen-und-leveltyp.md)),
zum Ausprobieren auf der Bühne `?level=koop-probe&spieler=2`. Das erste Koop-Level
„An der Schleuse“ ist [gebaut](2026-12-24-koop-level.md), mit der Schleusenkammer als vierter
Mechanik: `?level=schleuse&spieler=2`. Den Nachweis zu zweit liefert eine feste Folge.

- **Spieler:** zwei an einem Gerät, später bis zu vier.
  - Tastatur geteilt: Spieler 1 WASD + F, Spieler 2 Pfeile + L.
  - Dazu Gamepads.
  - **Einstiegsbildschirm:** Wer auf seinem Gerät „Springen“ drückt, ist dabei.
  - **Tastentest im Menü:** Einfache Tastaturen verschlucken gleichzeitige Tasten.
- **Kamera:**
  - Sie folgt der Mitte beider Spieler und zoomt bis zu einer Grenze heraus.
  - Danach zieht der Bildrand den Zurückgebliebenen mit.
- **Wer fällt oder getroffen wird,** kommt in einer **Blase** zurück, aus der ihn der andere
  befreit. Erst wenn beide in der Blase sind, geht es zum Rettungspunkt.
- **Anzeige:** jeder in seiner Trikotfarbe mit Namensschild; online später halbdurchsichtig.
- **Sammeln und Wertung:**
  - Bälle und Pokale zählen für beide gemeinsam.
  - Koop-Zeiten stehen in einer eigenen Wertung. Platin allein bleibt Platin allein.
- **Koop-Mechaniken:** erst drei bauen und an Kindern ausprobieren.
  1. **Räuberleiter:** Ein Wolf hockt und hält die Pfoten hin, der andere springt darauf und
     fliegt hoch.
  2. **Zwei Platten gleichzeitig:** Ein Tor oder eine Klappe geht nur auf, solange auf beiden
     Platten jemand steht oder ein Ball liegt. Das passt zur Gallimarkt-Waage.
  3. **Doppelpass:** Ein Ziel zählt nur, wenn der Ball binnen zwei Sekunden von einem Wolf zum
     anderen und dann hinein geht.
- **Weitere Ideen:** Wolfsturm, Flanke und Kopfball, Medizinball, den nur zwei bewegen,
  Fanschal als Seil, Farbblöcke nur für Rot bzw. Blau. Mehr dazu im Wissensblatt.
- **Bots:** Der Lerner spielt vorerst nur allein. Koop-Stellen prüft eine feste Tastenfolge für
  zwei Spieler, wie heute bei den Wegweisern.

## Stufe 7: Server (später, auf dem eigenen Server)

Erst wenn Stufe 1 bis 6 sitzen, und nur mit der Freigabe des Betreibers für Änderungen am
Server. Die offenen Rechtsfragen aus dem Wissensblatt gehören vorher geklärt.

- **Freunde:**
  - Jedes Profil bekommt einen Freundescode, Freundschaft entsteht nur, wenn beide den Code
    des anderen eingeben.
  - Verglichen werden Ränge und Zeiten je Level, sonst nichts.
  - Kein Chat, keine Liste aller Spieler.
- **Umzug auf ein anderes Gerät:** über einen QR- oder Wiederherstellungscode, den Eltern
  oder Trainer ausdrucken. Kein Passwort, keine E-Mail des Kindes.
- **Eltern:** Die E-Mail eines Elternteils bleibt laut ADR 0004 die einzige Kontaktangabe und
  wird nur fürs Wiederherstellen gebraucht.
- **Gespeichert werden** nur Pseudonym, Freundescode, Ränge und Fanshop-Besitz. Kein Alter,
  keine Schule, kein Klarname. Lange unbenutzte Profile werden gelöscht.
- **Schule:** eine Vorlage für den Vertrag zur Auftragsverarbeitung und ein Elternbrief.
  Vielleicht später ein Klassencode, unter dem sich eine Klasse findet, ohne Namen.
- **Online-Koop:**
  - Verfahren: Lockstep. Jeder schickt nur seine Eingaben, alle rechnen dasselbe, mit zwei bis
    vier Takten Verzögerung. Das Spiel rechnet schon heute exakt gleich, dazu gibt es
    Prüfsummen.
  - Transport: ein kleines WebSocket-Relay auf dem eigenen Server, das nur Eingaben weiterreicht und keine
    Spiellogik kennt.
  - Vorher muss die Rechnung über Browsergrenzen hinweg gleich sein. Dafür werden `Math.sin`,
    `cos`, `atan2` und `pow` in der Simulation durch eigene feste Rechnungen ersetzt (heute
    18 Stellen), und es braucht einen Test, der dasselbe Level in Chrome, Firefox und Safari
    vergleicht.
  - Rollback, also sofortige Reaktion mit späterer Korrektur, ist eine spätere Ausbaustufe.
    Das Speichern des Zustands je Takt gibt es dafür schon.

## Reihenfolge und Zuschnitt

| Stufe | Braucht | Ergebnis |
|---|---|---|
| 1 Eingabe je Spieler | – | nichts Sichtbares; Bestwege GLEICH |
| 2 Touch | 1 | auf dem Tablet spielbar |
| 3 Menü | – | Startbildschirm, Einstellungen, Über, Elternschranke |
| 4 Profile | 3 | mehrere Kinder an einem Gerät |
| 5 Fanshop | 4 | Punkte, Katalog, erste Artikel |
| 6 Lokaler Koop | 1, 3 | zu zweit an einem Gerät, drei Mechaniken |
| 7 Server | 4, 6 | Freunde, Online-Koop |

Stufe 1 und 3 können parallel laufen, ebenso Stufe 2 und 4.

## Entschieden am 23.12.2026

Festgehalten in [ADR 0044](../decisions/0044-profile-koop-level-und-fell-im-fanshop.md).

1. **Namen nur aus Wortlisten**, mit vielen kindgerechten Kombinationen. Doppelte Namen sind
   erlaubt und werden durch die Zahl oder die interne ID unterschieden.
2. **Koop-Pflichtstellen nur in eigenen Koop-Leveln.** Wer später im Editor baut, wählt beim
   Anlegen „allein“ oder „zu zweit“. Danach richtet sich, was der Editor anbietet.
3. **Fellfarbe und Fellmuster dürfen sich im Fanshop ändern.**
4. **GitHub-Link:** noch nicht, nur vorgesehen. Das Repository bleibt privat.
   *Nachtrag 24.12.2026:* Das Repository wird öffentlich, siehe
   [ADR 0055](../decisions/0055-repo-oeffentlich-lizenz-ci-dependabot.md).
5. **Spendenweg des Vereins:** Der Betreiber fragt nach. Bis dahin gibt es einen Platzhalter.

Stufe 1 und Stufe 3 beginnen parallel.

## Entschieden am 23.12.2026, nach Stufe 1 bis 3

1. **Elternschranke:** zweistellig mal einstellig (12–19 × 3–9) statt „7 × 8“, siehe
   [ADR 0045](../decisions/0045-hauptmenue-vor-der-levelauswahl.md).
2. **Profil löschen** nur hinter der Elternschranke, damit Geschwister sich nicht gegenseitig
   löschen.
3. **Bildcode** ist zuerst aus; jedes Kind kann ihn für sein Profil einschalten.
4. **Landschaft und Touch gelten für das Gerät.** Zum Profil gehören Fortschritt, Erfolge,
   Punkte und Fanshop-Besitz.
5. **Die Wortlisten für die Namen** sieht der Betreiber vor dem Einbau durch.

## Entschieden am 24.12.2026

1. **Fanshop:** Umfärben über eine Bereichskarte (ADR 0048), Punkte und Preise wie vom
   Fanshop-Entwurf vorgeschlagen (Mütze 15 als erster Artikel). Der Laden wird gebaut.
2. **Ergebnisse zu zweit** bekommen später eine eigene Bestenliste; bis dahin werden sie nicht
   gespeichert. „Platin allein bleibt Platin allein.“
3. **Kleinere Touch-Knöpfe**, in Ruhe nur ein Ring (in main).
