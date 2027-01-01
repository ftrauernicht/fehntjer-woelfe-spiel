# Plan: Levelmaker und Markt

*Entwurf vom 31.12.2026 mit den Entscheidungen des Betreibers. Stufe 1 (Grundlage) ist gebaut und für
Spieler unsichtbar. Stufe 2 (Levelmaker allein) ist gebaut und für alle sichtbar ([ADR 0104](../decisions/0104-levelmaker-fuer-alle.md)). Was dabei entschieden wurde, steht in [ADR 0094](../decisions/0094-levelmaker-und-markt.md);
Messungen und Befunde in [Levelmaker: die Grundlage](../wissen/2026-12-31-levelmaker-grundlage.md).*

## Worum es geht

Kinder bauen eigene Level und spielen die Level anderer Kinder. Gebaut wird im Spiel, im Menüpunkt
**Levelmaker**. Fertige Level kommen in den **Markt**, wo andere sie finden, spielen und bewerten.

## Entscheidungen des Betreibers

- **Namen im Menü:** „Levelmaker“ und „Markt“.
- **Nur mit Online.** Bauen und Einreichen gehen nur, wenn die Online-Funktion eingeschaltet ist
  ([ADR 0066](../decisions/0066-ein-schalter-online.md)). Entwürfe bleiben auf dem Gerät. Der Markt ist
  nur online erreichbar; geteilt wird nicht über Dateien.
- **Allein und zu zweit.** Beide Arten sind baubar. Bausteine, die nur zu zweit gehen, gibt es nur in
  Zu-zweit-Leveln.
- **Größen:** klein 250, mittel 350, groß 450 Kacheln. Mehr als 450 geht nicht.
- **Prüfen ohne Bot.** Vor dem Spielen laufen schnelle Regeln im Browser, kein Lerner. Einreichen geht
  erst, wenn man das Level seit der letzten Änderung selbst durchgespielt hat. Der Dienst spielt genau
  diesen Lauf mit dem Prüfer nach (`server/pruefer`, ADR 0060 und 0080).
- **Markt:** Reiter **Neu**, **Beliebt**, **Beste** und **Meine**, dazu der Filter allein oder zu zweit.
  Bewertet wird mit 1 bis 5 Fußbällen, je Profil einmal und änderbar; die eigenen Level bewertet man
  nicht. Ein Herz macht ein Level zum Favoriten. Favoriten stehen bei „Spielen“ in einem dritten Reiter
  **Favoriten** und bleiben offline spielbar. Markt-Level sind wie die Saison nicht freigeschaltet: Jedes
  ist sofort spielbar.
- **Punkte:** Fanshop-Punkte gibt es in Markt-Leveln nur beim ersten Schaffen je Level. Eine Bestenliste
  je Markt-Level kommt später.
- **Kein Freitext.** Der Name eines Levels setzt sich aus zwei Wortlisten zusammen (Eigenschaft und Ding,
  einige Paare gesperrt). Statt einer Beschreibung gibt es antippbare Merkmale.
- **Melden** mit festen Gründen: „Nicht schaffbar“, „Gemein gebaut“, „Unpassendes Bild“. Nach drei
  Meldungen von verschiedenen Profilen ist ein Level ausgeblendet, bis der Betreiber entscheidet. Er
  entscheidet im Leitstand (siehe unten), dazu kommt eine Nachricht an Icinga.
- **Leitstand für den Betreiber** (Stufe 3): eine eigene Webseite unter eigener Adresse, nicht in der App
  und ohne Knopf im Spiel, vom Handy erreichbar. Darin Moderation des Markts, lesbare Fehlerberichte und
  Statistiken, nur als Summen. Einzelheiten im Abschnitt „Leitstand“.
- **Grenzen:** drei Einreichungen am Tag, höchstens 20 Level im Markt je Profil.
- **Elternschalter** „Level im Markt teilen“, Standard an.
- **Freischaltung des Levelmakers.** Der Levelmaker ist frei, sobald alle Einzelspieler-Level der Saison
  (`LEVEL_LISTE`, heute 8) einmal geschafft sind: Stadion erreicht, egal mit welcher Medaille. Kommt
  später ein Saison-Level dazu, bleibt ein schon freigeschalteter Levelmaker frei. Eltern können ihn im
  Elternbereich hinter der Elternschranke vorher freischalten. Mit der Freischaltung sind alle Bausteine
  auf einmal da. Bis dahin zeigt die Kachel „Levelmaker“ ein Schloss mit dem Fortschritt, etwa „Noch 3
  Level“. Der Markt zum Spielen hängt nicht daran: Er ist offen, sobald „Online“ eingeschaltet ist.
- **Alle Elemente im Levelmaker** (31.12.2026): „Es sollten IMMER ALLE Elemente, die in jedem Level
  vorkommen, auch im Levelmaker zur Verfügung stehen.“ Umgesetzt mit [ADR 0097](../decisions/0097-alle-elemente-im-levelmaker.md),
  Inventur im Abschnitt „Alle Elemente im Levelmaker“.

## Stufen

| Stufe | Inhalt | Für Spieler sichtbar |
|---|---|---|
| 1 | **Grundlage:** Bauplan-Format, strenger Leser, Level aus einem Bauplan spielen, Gleichheitsbeweis, Regeln in `src/logik`, Sprung-Hülle | nein |
| 2 | **Levelmaker allein** mit den Grundbausteinen: bauen, testen, durchspielen, Entwurf speichern; Freischaltung nach der Saison (Schloss mit Fortschritt, Elternbereich) | ja (gebaut; für alle sichtbar seit ADR 0104) |
| 3 | **Markt:** einreichen, Prüfer, Reiter, Bewerten, Favoriten, Melden; **Leitstand** für den Betreiber mit Moderation, Fehlerberichten und Statistik | ja (Markt gebaut, [ADR 0099](../decisions/0099-levelmarkt.md); Moderation im Leitstand offen) |
| 4 | **Zu zweit bauen** und einen Entwurf über den Treff-Raum teilen | ja (gebaut, gleichzeitig im selben Raum, [ADR 0102](../decisions/0102-zu-zweit-bauen.md)) |
| 5 | **Weitere Bausteine:** Klappe, Kahn, Lore, Soden, Eis, Wind, Auto | ja |
| 6 | **Später:** Bestenliste je Markt-Level, Bot in der Nacht | ja |

## Datenmodell

### Der Bauplan

Ein Level aus dem Levelmaker ist ein Bauplan: JSON, versioniert, mit denselben Tabellen wie ein
eingebautes Level (`src/logik/level.ts`, `LevelDaten` in `auflage.ts`) und einem Kopf.

```json
{
  "art": "fehntjer-woelfe-bauplan",
  "version": 1,
  "kopf":  { "typ": "allein", "kulisse": "spetzerfehn", "groesse": 250, "name": [3, 8] },
  "level": { "LEVEL_BREITE": 250, "BODEN_ZEILE": 13, "GELAENDE": [[0, 40, 13]], "…": "…" }
}
```

- **Kopf:** `typ` (allein, zuzweit), `kulisse` (eine der acht Landschaften aus `KULISSEN` in
  `level-liste.ts`), `groesse` (250, 350, 450), `name` als zwei Zahlen in die Wortlisten
  (`src/logik/levelnamen.ts`). Die Merkmale kommen in Stufe 3 als weiteres Feld dazu (neue Version).
- **Level:** genau die Tabellen eines eingebauten Levels. `LEVEL_BREITE` muss gleich `groesse` sein,
  `LEVELTYP` passt zu `typ`. Die Prüfsumme ist dieselbe wie für ein Levelmodul (`levelPruefsumme`):
  Ein eingebautes Level, als Bauplan geladen, hat seine alte Summe, und alte Läufe bleiben gültig.
- **Grenzen des Lesers:** höchstens 512 KiB Text; Listen höchstens 400, 120 oder 40 Einträge je Tabelle;
  x von −20 bis 620 Kacheln, Zeilen von −40 bis 20; nur bekannte Schlüssel, nur eigene Eigenschaften,
  keine Lücken in Listen. Das größte eingebaute Level hat als Bauplan 3,5 KB.
- **Eingebaut gegen Netz:** Der Leser kennt zwei Herkünfte. „Netz“ verlangt eine der drei Größen und einen
  erlaubten Namen und verbietet `AUSNAHMEN`. „Eingebaut“ erlaubt Breiten bis 600 und trägt den Namen des
  Levels (`kopf.eingebaut`); das nutzen nur die Werkzeuge und der Entwicklungsserver.

### Die Grundbausteine (Vorschlag für Stufe 2)

Allein: Gelände (`GELAENDE`), Kanal (`KANAL`), Stege (`NIEDRIG`), Dinge (`DINGE`: Kisten, Heuballen,
Torf und andere Teile mit der Rolle `plattform` oder `hindernis`), Schmuck (`SCHMUCK`), Pokale, Bälle,
Rettungsfahnen, Stadion, Füchse, Keiler, Grenzen der Pokale. Zu zweit zusätzlich Räuberleiter (`LEITERN`)
und Druckplatten (`PLATTEN`). So steht es vorläufig in `GRUNDBAUSTEINE` (`src/logik/bauregeln.ts`).

### Auf dem Gerät

- **Entwurf:** ein Bauplan im Spielstand, dazu der eigene Lauf und die Prüfsumme, zu der er gehört.
  Ändert sich das Level, passt die Prüfsumme nicht mehr, und „Einreichen“ ist gesperrt, bis wieder
  durchgespielt ist.
- **Favoriten:** der Bauplan wird mit gespeichert (wenige KB), damit er offline spielbar bleibt.
  Vorschlag: höchstens 50.
- **Erstes Schaffen:** je Markt-Level eine Marke im Spielstand, damit die Fanshop-Punkte nur einmal kommen.
- **Freigeschaltet:** eine Marke im Spielstand, gesetzt beim Schaffen des letzten Saison-Levels oder durch
  die Eltern. Sie wird gespeichert und nicht jedes Mal aus den geschafften Leveln neu gerechnet; sonst
  schlösse ein neues Saison-Level den Levelmaker wieder.

### Auf dem Dienst (Skizze für Stufe 3)

> Gebaut mit ADR 0099. Abweichungen von dieser Skizze: alle Wege sind POST mit JSON wie der Abgleich
> (`/markt/liste`, `/markt/level` statt GET), dazu `/markt/favoriten` und `/markt/zurueckziehen`;
> der Lauf des Erbauers kommt mit, die Regeln prüft die Prüfseite (Atlas); „Beliebt“ zählt
> Favoriten doppelt und Stimmen einfach aus 30 Tagen, Spiele werden nicht gezählt.

```sql
markt_level     (id, profil → abgleich_profil (id) ON DELETE CASCADE, bauplan jsonb, pruefsumme, typ, groesse,
                 name_eigenschaft, name_ding, merkmale, lauf jsonb, status, eingereicht, geprueft)
                 -- status: wartet | offen | abgelehnt | ausgeblendet | entfernt
markt_bewertung (level_id, profil, fussbaelle 1..5, geaendert,  PRIMARY KEY (level_id, profil))
markt_meldung   (level_id, profil, grund, zeit,                  PRIMARY KEY (level_id, profil))
                 -- grund: nicht-schaffbar | gemein | bild
markt_favorit   (level_id, profil, zeit,                         PRIMARY KEY (level_id, profil))
```

Wege, angelehnt an die Bestenliste: `POST /markt/einreichen` (Profil, Geheimnis, Bauplan, Lauf),
`GET /markt/liste?reiter=neu|beliebt|beste|meine&typ=…`, `GET /markt/level/<id>`, `POST /markt/bewerten`,
`POST /markt/melden`, `POST /markt/favorit`. Beim Einreichen liest der Dienst den Bauplan mit derselben
Datei wie das Spiel (`bauplan.ts`), prüft `marktRegeln` und gibt den Lauf in die Warteschlange des
Prüfers: `__pruefseite.nachspielen(lauf, bauplan)` muss „geschafft“ melden. „Beliebt“ zählt Favoriten
und Spiele der letzten Tage; die genaue Formel legt Stufe 3 fest.

### Leitstand für den Betreiber (Stufe 3)

Eine eigene Webseite für den Betreiber, getrennt vom Spiel: eigene Adresse, nicht in der App, kein
Knopf im Spiel. Sie muss auf dem Handy gut zu bedienen sein, denn gemeldete Level sollen nicht bis zum
Abend warten.

**Anmelden.** Der Leitstand darf in jedes Online-Profil schreiben (Punkte, Namen) und ist damit ein
lohnendes Ziel. Darum gilt als Pflicht:

- **Passkey (WebAuthn)** als einziger Weg hinein, geprüft nur auf dem Server. Den ersten Passkey richtet
  ein einmaliger Einrichtungsschlüssel ein, der auf dem Server erzeugt wird, in einem Formular per POST
  eingegeben wird und nach dem Gebrauch oder nach einer Stunde verfällt. Weitere Passkeys (etwa ein
  zweites Handy) legt nur ein angemeldeter Betreiber an.
- **Kein Schlüssel in der Adresse.** Weder Zugang noch Sitzung stehen je in einer URL; sie landen sonst
  in Verläufen, Protokollen und Lesezeichen.
- **Sperre gegen Durchprobieren:** nach wenigen Fehlversuchen ruht die Anmeldung für eine Weile, je
  Zugang und für alle zusammen; der Einrichtungsschlüssel ebenso.
- **Kurze Sitzungen:** ein Cookie mit `HttpOnly`, `Secure`, `SameSite=Strict` und eigenem Pfad, ungültig
  nach 15 Minuten ohne Aktion und spätestens nach 2 Stunden. Jede Änderung braucht zusätzlich ein Token
  gegen fremde Formulare.
- **Protokoll jeder Aktion,** auch jeder Anmeldung und jedes Fehlversuchs: wer, wann, was, bei wem, wie
  viel. Das Protokoll lässt sich im Leitstand lesen, aber nicht ändern; eine Nachricht an Icinga meldet
  Anmeldungen und gehäufte Fehlversuche.

**(a) Markt-Moderation.** Gemeldete Level ansehen und spielen, zurückholen (Meldungen verworfen, wieder
offen) oder löschen. Jedem Level die Freigabe entziehen, auch ohne Meldung. Einen Erbauer sperren: Seine
Level verschwinden aus dem Markt, neue Einreichungen werden abgelehnt. Jede Entscheidung steht mit Zeit
im Protokoll.

**(b) Fehlerberichte lesbar.** Die Berichte aus `fehler_bericht` (ADR 0088) als Liste mit Anzahl, erstem
und letztem Auftreten, Browsern und Zeichnern; der Stapel mit den Quellkarten des Baus aufgelöst, statt
nur als JSON.

**(c) Statistik, nur Summen.** Aus dem, was der Dienst schon hat: aktive Online-Profile je Tag und Woche,
je Level geschafft, Medaillen, Bälle und Zeiten (Bestenliste), Spielversionen im Umlauf (Bau beim
Abgleich). Neu, anonym und nur bei eingeschaltetem „Online“ erfasst: Tode je Levelabschnitt als
Wärmekarte, Abbruchrate (angefangen gegen geschafft) und Treff-Räume je Tag als Zähler.

**(d) Punkte je Profil ansehen.** Nur Online-Profile, deren Stand für den Abgleich ohnehin auf dem
Server liegt (`abgleich_profil.stand`, ADR 0047). Angezeigt wird der Spielername aus der Wortliste, die
Punkte rechnet der Leitstand mit denselben Dateien wie das Spiel (`fanshop.ts`, `erfolge.ts`).

**(e) Punkte ändern,** bei jedem Online-Profil. Den Stand einfach zu überschreiben geht nicht: Der Abgleich führt
zusammen, und das Gerät brächte beim nächsten Mal den alten Stand zurück. So führt er heute zusammen
(`src/logik/abgleich.ts`, `profilZusammen`, auf dem Server in `abgleich-dienst.mjs`):

| Teil | Zusammenführen |
|---|---|
| `erfolge`, `zusammen` | je Level der bessere Wert (Rang, Bälle, Zeit) |
| `fanshop` | Vereinigung der Einträge (Menge, wächst nur) |
| Profil (Name, Farbe), unbekannte Teile | der jüngere Stand nach `geaendert` |

Punkte sind kein Zähler, der gespeichert wird: Sie ergeben sich aus dem Fortschritt plus den
Bonusrunden des Quiz minus den Preisen des Gekauften (`fanshop.ts`, nie unter 0). Ein Zähler ließe sich
nicht vereinigen, ohne doppelt zu zählen. Darum wird eine Änderung durch den Betreiber ein eigener
Eintrag in der Menge des Fanshops, mit eigener Kennung:

```text
gutschrift:<kennung>:<punkte>     zum Beispiel gutschrift:lt-1767225600000-3:500
abzug:<kennung>:<punkte>
```

Der Server legt den Eintrag an, indem er seinen gespeicherten Stand mit einem Stand aus nur diesem
Eintrag zusammenführt, in derselben Sperre wie ein Abgleich. Beim nächsten Abgleich bekommt jedes Gerät
den zusammengeführten Stand zurück und hat den Eintrag; die Vereinigung zählt ihn genau einmal, wie eine
Bonusrunde. Rückgängig macht ein Gegeneintrag `storno:<kennung>`, nach dem das Lesen die Gutschrift oder
den Abzug mit dieser Kennung nicht mehr zählt; ein gelöschter Eintrag käme dagegen vom Gerät zurück.
Ein Bau, der `gutschrift` noch nicht kennt, legt den Eintrag unter `fremd` ab und schreibt ihn
unverändert zurück (wie `bonus`, ADR 0087); er zeigt nur bis zum Neuladen die alten Punkte. Die
Tagesgrenze des Quiz gilt für diese Einträge nicht. Jede Änderung und jedes Storno steht im Protokoll
(wer, wann, welches Profil, wie viel).

**(f) Fanshop-Statistik.** Über alle Online-Profile gezählt, aus den gespeicherten Ständen: eine
Rangliste der beliebtesten Artikel, getrennt nach gekauft (`hat:`) und getragen (die jüngste
`trage:`-Wahl je Platz). Nur Summen.

**(g) Namen ändern.** Der Betreiber kann jedem Online-Profil per Freitext einen Namen geben. Spieler selbst
wählen weiter nur aus den Wortlisten. Der Name des Profils geht heute nach `juengerer` (Zeitstempel
`geaendert`); ein Gerät mit vorgehender Uhr schriebe so den alten Namen zurück. Darum kommt auch der
Name als Ereignis, in einem eigenen Teil `betreiber`, der als Menge zusammengeht:

```text
name:<kennung>:<zeit>:<name in Base64>:<signatur>
name-zurueck:<kennung>:<zeit>:<signatur>
```

Es gilt der jüngste Eintrag nach der Serverzeit; `name-zurueck` gibt dem Kind seinen Namen aus der
Wortliste zurück. Solange ein Betreibername gilt, zeigt das Spiel ihn statt des eigenen, und die
Namenswahl im Profil ist gesperrt (Vorschlag; sonst überschriebe die nächste Wahl ihn stillschweigend).

Der Name muss als vom Betreiber gesetzt erkennbar und **unfälschbar** sein, denn heute nimmt die
Bestenliste nur Namen aus `alleNamen()` an (`listenName` in `bestenliste.ts`), und der Treff schickt den
Namen sogar nur als Nummer in dieser Liste (`fern-sitzung.ts`). Ein Gerät könnte sonst jeden Text als
„vom Betreiber“ ausgeben. Darum signiert der Server jeden Eintrag (Ed25519 über Profil-ID, Kennung,
Zeit und Namen); der öffentliche Schlüssel steht im Spiel und in den Diensten. Damit gilt der Name überall:

| Wo | heute | mit Betreibername |
|---|---|---|
| Bestenliste | `listenName` nur aus `alleNamen()` | zusätzlich ein gültig signierter Eintrag für dieses Profil |
| Markt | Erbauer ist das Profil | angezeigt wird der Betreibername |
| Treff | Name als Nummer in `alleNamen()` | eine neue Nachricht mit dem signierten Eintrag; der Treff und das andere Gerät prüfen die Signatur |

Freitextnamen sind öffentlich sichtbar und liegen in der Verantwortung des Betreibers. Länge und Zeichen
werden trotzdem begrenzt (wie `NAME_FORM` in `profile.ts`, höchstens 40 Buchstaben und Leerzeichen).

**(h) Levelfortschritt ansehen und bearbeiten,** bei jedem Online-Profil: je Level geschafft ja/nein,
Pokalstufe, Bälle und Bestzeit, allein (`erfolge`) und zusammen (`zusammen`); dazu Level freischalten
(Saison, Zusammen) und die Freischaltung des Levelmakers. Auch das geht als Ereignis im Teil `betreiber`:

```text
setze:<kennung>:<zeit>:<teil>:<level>:<rang|->:<baelle>:<zeit_s>   Wert setzen, "-" = nicht geschafft
frei:<kennung>:<zeit>:<saison|zusammen|levelmaker>[:<level>]
storno:<kennung>
```

Hochsetzen allein ginge auch über die heutige Zusammenführung, denn `bester` in `erfolge.ts` nimmt je
Level den besseren Wert. Herabsetzen und „nicht geschafft“ gehen so nicht: Das Gerät brächte den besseren
Wert zurück. Darum liegt die Bearbeitung als eigene Schicht über dem zusammengeführten Fortschritt; das
Lesen wendet die gültigen `setze`-Einträge nach der Serverzeit an. Damit ein später wirklich besser
gespieltes Level wieder zählt, braucht jeder Eintrag in `erfolge` eine Zeit (heute hat nur der ganze Teil
`geaendert`); das kommt mit Stufe 3 in eine neue Fassung von `erfolge`. Jede Änderung steht im
Protokoll und lässt sich mit `storno` zurücknehmen. Freischalten ist dasselbe wie die Marke der
Levelmaker-Freischaltung (siehe „Auf dem Gerät“), nur vom Betreiber gesetzt.

Bearbeiteter Fortschritt fließt **nicht** automatisch in die Bestenliste. Dort greift nur der Betreiber
direkt ein (i).

**(i) Bestenliste korrigieren.** Wirkt ein Eintrag auffällig oder ist eine Korrektur nötig, kann der
Betreiber ihn für ungültig erklären, löschen oder ändern (Zeit, Bälle, Rang). Jeder Eingriff bekommt in
der Datenbank die Kennzeichnung „vom Betreiber korrigiert“ mit Grund und steht im Protokoll. Der
ursprüngliche Wert bleibt gespeichert und lässt sich wiederherstellen; „gelöscht“ ist darum ein Status,
kein `DELETE`. Der Lauf selbst bleibt dabei, wie er nachgespielt wurde.

**Leitplanken.** Gruppen mit weniger als 5 werden nicht angezeigt (eine Zelle der Wärmekarte, ein Level,
eine Version). Keine IP-Adressen, keine Gerätekennungen, keine Profil-ID in den neuen Tabellen. Rohdaten
bleiben 90 Tage, danach nur Tagessummen. Die Datenschutzerklärung wird vor dem Einschalten ergänzt:
um die neuen Zähler und darum, dass der Betreiber den Spielstand von Online-Profilen einsehen kann.

```sql
leitstand_zugang   (id, credential_id, oeffentlicher_schluessel, zaehler, geraet, angelegt, zuletzt)
leitstand_einrichtung(schluessel_hash, ablauf)   -- einmalig, verfällt nach Gebrauch oder einer Stunde
leitstand_sperre   (wer text,                   -- Zugang oder "alle"
                    fehlversuche, gesperrt_bis,  PRIMARY KEY (wer))
leitstand_sitzung  (token_hash, zugang, csrf_hash, letzte_aktion, ablauf,  PRIMARY KEY (token_hash))
leitstand_protokoll(nr bigserial, zeit, zugang, aktion, ziel, wert)
                    -- aktion: zurueckholen | loeschen | freigabe-entziehen | sperren | entsperren
                    --         | gutschrift | abzug | storno | name | name-zurueck | setze | frei
                    --         | lauf-ungueltig | lauf-geloescht | lauf-geaendert | lauf-wiederhergestellt
                    --         | anmeldung | fehlversuch | passkey-neu    (wert: Punkte oder Name)
markt_sperre       (profil → abgleich_profil (id) ON DELETE CASCADE, seit, PRIMARY KEY (profil))

-- Bestenliste: Korrekturen des Betreibers (zu bestenliste_lauf)
ALTER TABLE bestenliste_lauf ADD COLUMN korrigiert boolean NOT NULL DEFAULT false;
bestenliste_korrektur(nr bigserial, lauf_nr → bestenliste_lauf (nr) ON DELETE CASCADE, zeit, zugang,
                      art ungueltig|geloescht|geaendert|wiederhergestellt, grund text NOT NULL,
                      vorher jsonb,          -- status, rang, baelle, zeit_ms vor dem Eingriff
                      nachher jsonb)
                      -- die Liste zeigt die Werte aus bestenliste_lauf; vorher erlaubt das Wiederherstellen

-- Statistik: nur Zähler je Tag, ohne Profil. Rohdaten 90 Tage.
stat_aktiv         (tag date, profil_hash, PRIMARY KEY (tag, profil_hash))
                    -- profil_hash = HMAC(Wochensalz, Profil-ID); das Salz wird nach der Woche verworfen,
                    -- so zählt die Woche jedes Profil einmal, ohne dass sich Wochen verbinden lassen
stat_level_tag     (tag, level, level_summe, kategorie, angefangen, geschafft,
                    PRIMARY KEY (tag, level, level_summe, kategorie))
stat_tod           (tag, level, level_summe, abschnitt smallint,   -- abschnitt = Kachel / 10
                    anzahl,  PRIMARY KEY (tag, level, level_summe, abschnitt))
stat_bau_tag       (tag, bau, abgleiche,  PRIMARY KEY (tag, bau))
stat_treff_tag     (tag, raeume,  PRIMARY KEY (tag))
stat_summe_tag     (tag, art, schluessel, wert)  -- verdichtet aus den Tabellen oben, bleibt länger
```

Medaillen, Bälle und Zeiten je Level liest der Leitstand aus `bestenliste_lauf`; dort steht nur, was
eingereicht wurde. Die neuen Zähler schickt das Spiel gebündelt beim Abgleich, nie einzeln je Tod.
Das Spiel schickt sie nur, wenn „Online“ an ist; ohne „Online“ entsteht kein Eintrag.

## Stufe 1: die Grundlage

Alles hier ist gebaut. Für Spieler ändert sich nichts.

1. **Bauplan-Format und strenger Leser** (`src/logik/bauplan.ts`). Kein `eval`, Typ- und Bereichsprüfung
   jeder Zahl, Höchstzahlen, nur bekannte Schlüssel, Schutz gegen `__proto__` und `constructor`,
   kindgerechte Gründe (höchstens 20). Das Ergebnis ist tief gefroren und von der Eingabe gelöst.
2. **Level aus einem Bauplan spielen.** Im Entwicklungsserver lädt `?bauplan=<level>` ein eingebautes
   Level als Bauplan (`src/spiel/bauplan-laden.ts`, Weg `/__debug/bauplan/<name>`). Die Szene sagt in
   `levelHerkunft`, woher ihre Daten kommen. Im gebauten Spiel fehlt der Code ganz.
3. **Gleichheitsbeweis** (`werkzeug/bauplan-pruefen.mjs`). Alle 13 Level als Bauplan: Wert für Wert und
   in der Prüfsumme gleich dem Modul. Über die Prüfseite (`src/pruefen.html`) spielen 18 Bestwege mit
   Modul und Bauplan bitgleich, jeder mit „geschafft“ (15 allein, 3 zu zweit; dem Sammler im Hafen fehlt
   ein Zielweg). Die Prüfer-Schnittstelle nimmt einen Bauplan an, auch für ein Level, das in keiner Liste
   steht; der öffentliche Dienst bleibt zu.
4. **Regeln in `src/logik`** (`bauregeln.ts`): `levelRegeln` für jedes Level, `eingebautRegeln` für
   Saison, Koop und Länge, `marktRegeln` für den Levelmaker (Größe, Grundbausteine, Teile im Atlas,
   Start auf festem Boden, Auflage, Erreichbarkeit). `werkzeug/level-pruefen.mjs` ruft sie auf; seine
   Ausgabe hat dieselben 262 Zeilen wie vorher.
5. **Sprung-Hülle** (`sprung-huelle.ts`, Tabelle `sprung-tabelle.ts`), gegen das echte Spiel geprüft
   (`werkzeug/sprung-huelle-pruefen.mjs`): knapp innerhalb gelingt, einen Spielpixel darüber nicht.
6. **Laufzeit:** Leser und Regeln brauchen für ein dichtes Level mit 450 Kacheln im Browser bei 6-fach
   gebremster CPU im Median 36 ms, beim allerersten Aufruf 170 ms (`werkzeug/regeln-zeit.mjs`).
7. **CI:** Leser und Regeln, Gleichheit, Sprung-Tabelle; im Level probe der Bestweg über den Bauplan, die
   Prüfseite mit Bauplan und die Sprung-Hülle.

Gemessene Werte der Sprung-Hülle (größte Lücke in Kacheln, die in jeder Anlauf-Phase gelingt):

| Höhenunterschied | −3 | −2 | −1 | 0 | +1 | +2 | +2,5 | +3 |
|---|---|---|---|---|---|---|---|---|
| mit Anlauf | 9,15 | 8,71 | 8,25 | 7,81 | 7,35 | 6,46 | 5,88 | 4,83 |
| aus dem Stand | 6,88 | 6,58 | 6,13 | 5,69 | 5,23 | 4,50 | 4,04 | 3,29 |

Sprunghöhe allein 3,08 Kacheln, Räuberleiter zu zweit 5,41 (Kopf des Hockenden 1,35) bis 5,50 (1,44).

## Stufe 2: Levelmaker allein

Gebaut; Entscheidungen im [Nachtrag zu ADR 0094](../decisions/0094-levelmaker-und-markt.md#nachtrag-31122026-stufe-2-levelmaker-allein).

- [x] **Bausteine:** Boden, Wasser, Plattform, Steg (Einweg, von unten durchspringbar), Dinge (vier je
  Kulisse), Ball, Pokal, Fuchs und Keiler mit Revier, Ziel, Radierer. Start fest, Rettungsfahnen automatisch.
- [x] **Anlegen:** allein oder zu zweit, Kulisse (eine der acht), klein, mittel oder groß, Name aus zwei Rädern.
- [x] **Bedienung mit Finger und Maus:** Raster auf Kacheln, Streifen ziehen, Wischen schiebt die Ansicht,
  Übersicht zum Springen, Pfeile, Rückgängig und Wiederholen; Tastatur: Esc, Strg+Z, Strg+Y, Pfeile.
- [x] **Live-Prüfung:** `marktRegeln` und Sprungmarken („Sprung passt“, „Zu weit“, „Zu hoch“) mit Sätzen
  für Kinder; Pokalgrenzen aus den Bällen; ohne Ziel und mit weniger als drei Bällen kein Probieren.
- [x] **Probieren** an der Fahne vor der sichtbaren Stelle, zurück an dieselbe Stelle; zu zweit über die
  Wahl von Spieler 2. Keine Punkte, kein Fortschritt, keine Bestenliste.
- [x] **Entwürfe** auf dem Gerät, je einer unter eigenem Schlüssel, mit Version und Profil, kaputte einzeln.
  Neu nur mit „Online“ (in einem Bau, der online kann), weiterbauen auch ohne. Wer ein Profil löscht,
  löscht seine Entwürfe mit.
- [x] **Freischaltung:** Kachel mit Schloss und „Noch N Level“, frei nach allen Saison-Leveln (gemerkt),
  Eltern hinter der Schranke; grau ohne „Online“.
- [x] **Prüfung** `werkzeug/levelmaker-pruefen.mjs` in der CI, mit einem Beispiellevel, das die Prüfseite
  bitgleich nachspielt.
- [x] **Für alle sichtbar machen:** die Bedingung `?levelmaker` ist weg; `?levelmaker=aus` bleibt als
  Notausschalter je Gerät ([ADR 0104](../decisions/0104-levelmaker-fuer-alle.md)).
- [ ] **Controller:** Bauen mit dem Gamepad fehlt; die Tastatur reicht für Rückgängig und Ansicht.

## Alle Elemente im Levelmaker

Entscheidung des Betreibers vom 31.12.2026, gebaut nach [ADR 0097](../decisions/0097-alle-elemente-im-levelmaker.md).
Prüftor `werkzeug/levelmaker-alle-pruefen.mjs` (CI, Schritt „Bauplan“), Beispiele im Browser im CI-Job
„Levelmaker, alle Bausteine“.

### Inventur

Je Tabelle des Bauplan-Schemas: in welchen eingebauten Leveln sie vorkommt, ob es sie in Stufe 2 schon
gab, und mit welchem Werkzeug (Reiter) man sie jetzt baut. Erzeugt aus `BAUPLAN_TABELLEN`, den
eingebauten Leveln und `TEIL_ARTEN`; dieselbe Liste druckt die Prüfung bei jedem Lauf.

| Tabelle | eingebaute Level | Stand vorher | im Levelmaker |
|---|---|---|---|
| ANHAENGER | Im Dorf, Gallimarkt | neu | Heuwagen (Bewegt) |
| AUFZUEGE | Mühle, Koop-Probe | neu | Sackaufzug (Zu zweit, nur zu zweit) |
| AUSNAHMEN | nur im Schema | bewusst nicht | Freitext nur für eingebaute Level |
| BAELLE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | Ball |
| BAHNEN | Gallimarkt | neu | Stammbahn (Bewegt) |
| BAUTEN | Schleuse, Wallhecken, Mühle | neu | Am Weg (Zier) |
| BODEN_ZEILE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | fest |
| BOEDEN | Mühle, Koop-Probe | neu | Sackaufzug (Zu zweit, nur zu zweit), Bretterboden (Zu zweit, nur zu zweit) |
| BOLLERWAGEN | Boßeln, Boßel-Probe | neu | Bollerwagen (Zier) |
| BOOTSHAEUSER | Timmeler Meer | neu | Bootshaus (Spezial) |
| BREMSEN | Mühle, Koop-Probe | neu | Flügelbremse (Zu zweit, nur zu zweit) |
| BUDEN | Hafen | neu | Fischbude (Sammeln) |
| DAECHER | An der Wieke | neu | Gulfhof (Spezial) |
| DINGE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Moor, Schleuse, Wallhecken, Mühle | schon (Stufe 2) | Dinge (vier je Kulisse) |
| DOSEN | Gallimarkt | neu | Dosenwerfen (Sammeln) |
| DUNKEL | Gallimarkt | neu | Geisterbahn (Spezial) |
| EINWEG | Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor | schon (Stufe 2) | Steg (nur Bohlensteg) |
| EIS | Boßeln, Boßel-Probe | neu | Glatteis (Boden) |
| FAHNEN | Timmeler Meer | neu | Wind (Gefahr), Fahne (Zier) |
| FUECHSE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle | schon (Stufe 2) | Fuchs |
| GELAENDE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | Boden, Plattform |
| GRENZEN | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | rechnet der Levelmaker |
| HAEUSER | Im Dorf | neu | Haus (Zier) |
| HUNGRIGE | Hafen | neu | Hungrig (Sammeln) |
| JOLLEN | Timmeler Meer | neu | Segeljolle (Am Wasser) |
| KAEHNE | Durchs Fehn, Gallimarkt | neu | Kahn (Am Wasser) |
| KAMMERN | Schleuse | neu | Schleusenkammer (Zu zweit, nur zu zweit) |
| KANAL | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle | schon (Stufe 2) | Wasser |
| KEILER | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor | schon (Stufe 2) | Keiler |
| KLAPPEN | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Boßeln, Schleuse, Mühle | neu | Klappbrücke (Am Wasser) |
| KRAENE | Hafen | neu | Kran (Bewegt) |
| KUGELN | Im Dorf | neu | Rollkugel (Gefahr) |
| KURREN | Hafen | neu | Netzbaum (Bewegt) |
| LEITERN | Schleuse, Wallhecken, Koop-Probe | neu | Räuberleiter (Zu zweit, nur zu zweit) |
| LEVELTYP | Schleuse, Wallhecken, Mühle, Koop-Probe | schon (Stufe 2) | allein/zu zweit beim Anlegen |
| LEVEL_BREITE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | Größe beim Anlegen |
| LOREN | Moor | neu | Lore (Am Wasser) |
| MAUERN | Gallimarkt | neu | Mauer (Boden), Geisterbahn (Spezial) |
| MUEHLEN | An der Wieke, Mühle, Koop-Probe | neu | Mühle (Spezial), Flügelbremse (Zu zweit, nur zu zweit) |
| NETZE | Hafen | neu | Netz mit Winde (Sammeln) |
| NIEDRIG | Durchs Fehn, An der Wieke, Boßeln, Boßel-Probe | neu | Fester Steg (Boden) |
| OBEN | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | fest |
| PAESSE | Schleuse, Wallhecken, Mühle, Koop-Probe | neu | Doppelpass (Zu zweit, nur zu zweit) |
| PLATTEN | Schleuse, Wallhecken, Koop-Probe | neu | Zwei Platten (Zu zweit, nur zu zweit) |
| POKALE | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle | schon (Stufe 2) | Pokal; dazu Dosenwerfen (Sammeln), Hungrig (Sammeln), Netz mit Winde (Sammeln) |
| QUERUNGEN | Im Dorf, Boßeln | neu | Straße (Gefahr) |
| RAEDER | Gallimarkt | neu | Riesenrad (Bewegt) |
| RETTUNG | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | setzt der Levelmaker |
| RUEMPFE | Hafen | neu | Kutter an Land (Spezial) |
| SCHIFFE | Hafen | neu | Kutter (Am Wasser) |
| SCHMUCK | Durchs Fehn, An der Wieke, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe | neu | Pflanzen (Zier) |
| SCOOTER | Gallimarkt | neu | Autoscooter (Bewegt) |
| SODEN | Moor | neu | Moorpolster (Am Wasser) |
| STADION | Durchs Fehn, An der Wieke, Im Dorf, Gallimarkt, Hafen, Timmeler Meer, Boßeln, Moor, Schleuse, Wallhecken, Mühle, Koop-Probe, Boßel-Probe | schon (Stufe 2) | Ziel |
| TRETBOOTE | Timmeler Meer | neu | Tretboot (Am Wasser) |
| TUEREN | Mühle, Koop-Probe | neu | Sackaufzug (Zu zweit, nur zu zweit), Tür mit Riegel (Zu zweit, nur zu zweit) |
| TUERME | Schleuse, Wallhecken | neu | Turm (Zu zweit, nur zu zweit) |
| VERLEIH | Timmeler Meer | neu | Bootsverleih (Spezial) |
| WAAGEN | Gallimarkt | neu | Waage (Bewegt) |
| WAENDE | Mühle, Koop-Probe | neu | Sackaufzug (Zu zweit, nur zu zweit), Tür mit Riegel (Zu zweit, nur zu zweit) |
| WAGEN | Im Dorf | neu | Einkaufswagen (Bewegt) |
| WINDE | Timmeler Meer | neu | Wind (Gefahr) |
| WUERFE | Boßeln, Boßel-Probe | neu | Boßler (Gefahr) |
| ZETTEL | Im Dorf | neu | Einkaufszettel (Sammeln) |

Zusammen: 64 Tabellen; 15 gab es in Stufe 2 schon (als Werkzeug oder vom Levelmaker gerechnet), 48 sind
neu, eine (`AUSNAHMEN`) bleibt mit Absicht draußen. Die neuen Tabellen bedienen 47 neue Werkzeuge; dazu
kommen bei den Dingen alle Teile der gewählten Kulisse und die gemeinsamen statt vier je Kulisse.

### Erledigt

- [x] **Werkzeuge** für jede Tabelle (`src/logik/levelmaker-teile.ts`), mit festen Stufen statt Zahlen,
  Raster auf Kacheln, Rückgängig und Radierer für jeden Baustein.
- [x] **Reiter** in der Werkzeugleiste: Boden, Am Wasser, Bewegt, Gefahr, Sammeln, Spezial, Zier, Zu zweit
  (nur in Leveln zu zweit); Kartenbilder aus den vorhandenen Sprites.
- [x] **Pakete:** nur die der gewählten Kulisse und der gesetzten Bausteine, nachgeladen.
- [x] **Live-Regeln** ohne falsches Rot für eingebaute Konstellationen; fahrende Teile zählen als Boden.
- [x] **Gegenprobe:** jedes eingebaute Level im Levelmaker öffnen und mit derselben Prüfsumme sichern
  (nur Entwicklungsbau).
- [x] **Regel „IMMER“** als CI-Tor und in `docs/level-bauen.md`.
- [x] **Beispiel je Baustein** im Browser, angetippt, probiert und bitgleich nachgespielt.
- [x] **Bausteine zu zweit mit fester Folge** (Räuberleiter, Doppelpass, Schleusenkammer, Sackaufzug,
  Tür mit Riegel): Regie in `werkzeug/regie/levelmaker.mjs`, Folge in `probe/levelmaker-zuzweit.json`,
  jedes Beispiel kommt ins Ziel; Tür mit Riegel mit Wand in Räuberleiter-Höhe (ADR 0097, Nachtrag).

### Gemessen (gebautes Spiel, 31.12.2026)

| | vorher (`main`) | nachher |
|---|---|---|
| Hauptchunk `index` | 2.324,02 kB, gzip 653,59 kB | 2.323,83 kB, gzip 653,51 kB |
| Levelmaker-Chunk (nachgeladen) | 57,00 kB, gzip 18,24 kB | 92,51 kB, gzip 29,30 kB |
| Menü bedienbar (fast4g, 3 Läufe) | 1,80 s, 0,87 MB | 1,85 s, 0,87 MB |
| Level 1 über das Menü | 4,70 s, 3,50 MB | 4,76 s, 3,50 MB |
| Level 1 direkt | 4,50 s | 4,47 s |
| zweiter Besuch | 0,43 s | 0,47 s |

Der Start lädt dieselben Bytes; die Unterschiede in den Zeiten liegen im Rauschen zweier Messreihen
hintereinander. Was dazukommt, steht im Levelmaker-Chunk und kommt erst, wenn der Levelmaker aufgeht;
die Bilder einer Kulisse erst, wenn sie gewählt ist.

### Noch offen

- Bollerwagen, Bretterboden und Wand ohne weitere Stelle zu zweit zeigt der Levelmaker mit seiner eigenen
  Zeichnung (ADR 0098, Konsequenzen). Fischbude und Tür mit Riegel zeichnet das Spiel (ADR 0098, Nachtrag).

## Risiken

- **Böse Baupläne.** Ein Bauplan kommt aus dem Netz und läuft im Browser anderer Kinder und im Prüfer.
  Der Leser ist streng und durch Tests mit bösen Eingaben abgesichert; die Grenzen halten Speicher und
  Rechenzeit klein. Der Prüfer liest denselben Bauplan noch einmal selbst.
- **Physik ändert sich.** Ein Markt-Level ist an Regeln gebunden, die sich ändern können. Der Lauf trägt
  seine Regelfassung (ADR 0082); die Sprung-Tabelle und ihre Prüfung zeigen sofort, wenn sich Weiten
  ändern. Ein Level, das nach einer Änderung nicht mehr schaffbar ist, muss der Dienst erkennen
  (Nachprüfung wie bei der Bestenliste).
- **Formatversionen.** Neue Bausteine brauchen eine neue Version des Bauplans. Alte Baupläne müssen
  lesbar bleiben; der Leser bekommt dann je Version ein Schema.
- **Gemeine oder unpassende Level.** Kein Freitext, keine eigenen Bilder, nur Teile aus dem Atlas. Bleibt
  das Legen von Teilen zu Bildern; dafür gibt es „Unpassendes Bild“ und das Ausblenden nach drei Meldungen.
- **Erreichbarkeit ist eine Näherung.** Sie rechnet großzügig (voller Anlauf, keine Decken), damit sie
  nie zu Unrecht „unerreichbar“ meldet. Bewegliche Teile, Dächer und Räuberleiter kennt sie nicht; in
  Zu-zweit-Leveln ist sie darum nur ein Hinweis. Den Beweis liefert das eigene Durchspielen.
- **Altes Tablet.** Der erste Aufruf der Regeln braucht bei gebremster CPU 170 ms. Der Levelmaker sollte
  sie darum nach einer Pause im Bauen rechnen, nicht bei jedem Ziehen.
- **Speicher auf dem Gerät.** Favoriten mit Bauplan brauchen Platz im Spielstand; eine Obergrenze gehört
  dazu.
- **Last auf dem Prüfer.** Jede Einreichung ist ein Nachspielen von bis zu zwei Minuten Spielzeit. Drei am
  Tag je Profil halten das klein.

## Offene Fragen für Stufe 2

*Beantwortet mit Stufe 2 (Nachtrag zu ADR 0094): Stege ja, als Einweg-Bretter; Keiler ja; Dinge vier je
Kulisse; Grenzen rechnet der Levelmaker; Raster sind Kacheln, Teile rutschen auf tragende Stellen; keine
Mindestlänge. Die Wortlisten (2) sind abgenommen. Dazu entschieden: mindestens drei Bälle, und Entwürfe
gehen mit dem Profil. Offen bleiben die Zier (5) und der Controller (6).*

1. **Grundbausteine:** Gehören Stege (`NIEDRIG`) und Keiler schon in Stufe 2? Welche Dinge aus dem Atlas
   sollen wählbar sein (alle mit Rolle `plattform` und `hindernis` sind über 50)?
2. **Namen:** Die Wortlisten (`levelnamen.ts`, 24 Eigenschaften und 24 Dinge) sind ein Entwurf und
   warten auf die Durchsicht des Betreibers, ebenso die gesperrten Paare.
3. **Grenzen der Pokale:** Rechnet der Levelmaker Bronze, Silber, Gold und die Bälle fürs Tor selbst aus
   den gelegten Bällen aus, oder stellt das Kind sie ein?
4. **Raster:** Auf welches Raster rasten Teile ein? Die Grasnarbe trägt nicht an jeder Stelle (Auflage);
   der Levelmaker muss Teile auf tragende Stellen schieben.
5. **Bilder und Pakete:** Zierbilder und Kulissenpakete hängen heute am Namen eines eingebauten Levels.
   Ein Markt-Level hat nur seine Kulisse; welche Zier es bekommt, ist offen.
6. **Bedienung:** Maus, Finger und Controller, auf dem Tablet quer. Wie sieht Bauen mit dem Controller aus?
7. **Länge:** Für Markt-Level gilt keine Mindestlänge. Soll es eine geben (etwa 30 Sekunden)?

## Offene Fragen für Stufe 3

1. **Betreibername und eigene Wahl:** Solange ein Betreibername gilt, ist die Namenswahl im Profil
   gesperrt (Vorschlag). Oder soll das Kind ihn durch eine neue Wahl aus den Wortlisten ablösen können?
2. **Herabgesetzter Fortschritt:** Ein gesetzter Wert gilt, bis das Kind das Level danach wirklich besser
   schafft. Oder soll er gelten, bis der Betreiber ihn zurücknimmt?
