# 0099 — Der Markt für Level aus dem Levelmaker

- **Status:** Angenommen
- **Datum:** 2026-12-31
- **Plan:** [Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md), Stufe 3 („Auf dem Dienst“, „Offene Fragen für Stufe 3“)
- **Ergänzt:** [0094](0094-levelmaker-und-markt.md) (Stufe 3 ohne Leitstand-Moderation), [0060](0060-weltweite-bestenliste.md) (derselbe Prüf-Arbeiter), [0066](0066-ein-schalter-online.md) (ein Schalter „Online“)
- **Betrifft:** neu `server/levelmarkt.mjs`, `server/levelmarkt-schema.mjs`, `src/logik/levelmarkt.ts`, `levelmarkt-einreichen.ts`, `src/spiel/szene-levelmarkt.ts`, `levelmarkt-ablage.ts`, `levelmarkt-tuer.ts`, `markt-bild.ts`, `werkzeug/levelmarkt-pruefen.mjs`, `levelmarkt-spiel.mjs`; geändert `server/abgleich-dienst.mjs`, `datenbank.mjs`, `pruefer/arbeiter.mjs`, `src/pruefen.ts`, `src/logik/levelnamen.ts`, `fanshop.ts`, `einstellungen.ts`, `entwurf.ts`, `auswahl.ts`, `src/spiel/szene-menue.ts`, `szene-probe.ts`, `szene-auswahl.ts`, `szene-pause.ts`, `szene-levelmaker.ts` (eine Zeile), `laufbuch.ts`, `spielstand.ts`, `levelmaker-entwuerfe.ts`, `fanshop-ablage.ts`, `profil-ablage.ts`, die Dockerfiles, `images.yml`, CI, `src/datenschutz.html`

## Kontext

Stufe 2 brachte den Levelmaker allein: Kinder bauen Level, probieren sie und speichern Entwürfe auf
dem Gerät. Geteilt wird ein Level nach ADR 0094 nur über den Markt. ADR 0094 und der Plan skizzierten
dafür Tabellen, Wege und die Prüfung durch den Prüf-Arbeiter; offen waren die Regeln fürs Einreichen,
Melden, Bewerten, Favoriten und Punkte.

Der Betreiber hat am 31.12.2026 entschieden:

- Bauen und Einreichen nur mit „Online“; im Markt spielen braucht nur „Online“.
- **Einreichen nur, was der Erbauer selbst durchgespielt hat** (mindestens drei Bälle, `marktRegeln`).
  Der Server spielt den mitgeschickten Lauf mit dem Prüfer bitgleich nach, erst dann steht das Level
  im Markt. Kein Bot vor dem Spielen.
- Level sind sofort sichtbar, mit einem Knopf zum Melden; nach drei Meldungen verschiedener Profile
  ausgeblendet.
- Name und Beschreibung nur aus Wortlisten (`levelnamen.ts`), kein Freitext.
- Favoriten, unter „Spielen“ zu finden und ohne Netz spielbar (auf dem Gerät gespeichert).
- Bewertung mit 1 bis 5 Fußbällen, eine Stimme je Profil und Level, änderbar, nicht fürs eigene Level.
- Fanshop-Punkte je Markt-Level nur beim ersten Schaffen. Noch keine Bestenliste je Markt-Level.
- Schalter der Eltern „Level im Markt teilen“, zuerst an. Aus: Bauen und Spielen ja, Einreichen nein.
- Allein und zu zweit einreichbar.
- Menüname „Markt“, frei wie der Levelmaker.
- Datensparsam: Profil-IDs und Wortlisten-Namen. Ratenbegrenzung für Einreichen, Melden, Bewerten.
  Größe höchstens 450 Kacheln.
- Ein gelöschtes Profil nimmt seine Level, Stimmen, Meldungen und Favoriten mit. Neue Tabellen gehören
  der Besitzerrolle, die Laufzeitrolle bekommt nur Datenrechte. Status- und Meldefelder für die spätere
  Moderation im Leitstand.

## Entscheidung

### Einreichen und Prüfen

Ein Entwurf merkt sich den Lauf, wenn das Kind ihn beim Probieren **vom Start aus** (nicht ab einer
Fahne) bis ins Ziel schafft: Das Laufbuch der Szene schreibt dafür auch beim Probieren mit, sobald der
Bau den Markt kennt. Der Lauf hängt am Entwurf zusammen mit der Prüfsumme des Bauplans; ändert das
Kind danach etwas, passt er nicht mehr („Noch nicht geschafft“). Ein Lauf am Entwurf darf höchstens
400 KB groß sein.

`POST /markt/einreichen` nimmt Bauplan, Lauf und bis zu drei Merkmale. Dieselbe Datei wie im Spiel
(`logik/levelmarkt-einreichen.ts`) prüft: strenger Leser des Bauplans (Herkunft Netz), mindestens drei
Bälle, der Lauf passt zum Bauplan (gleiche Prüfsumme, `laufPruefen` gegen genau diese Leveldaten),
Spielerzahl passt zum Typ (allein 1, zu zweit 2), Merkmale aus der Liste. Dann steht das Level mit
Status `wartet` in der Tabelle. Dasselbe Level noch einmal gibt denselben Eintrag zurück; ein
abgelehntes darf neu eingereicht werden.

Der Prüf-Arbeiter nimmt nach den Läufen der Bestenliste die wartenden Level. Er prüft die Einreichung
noch einmal und ruft auf der Prüfseite `__pruefseite.marktPruefen(lauf, bauplan)` auf: Nachspielen
im Bauplan wie bei der Bestenliste, dazu die Regeln des Markts aus `bauregeln.ts` mit den Maßen der
Teile aus dem Atlas (die der Dienst nicht hat). Angenommen wird nur, was bitgleich bis ins Ziel kommt
und keine rote Regel hat; dann `offen`. Technische Fehler verwerfen nichts (Rückstellen mit Rückoff
wie ADR 0080). Bei einer Ablehnung fällt der Lauf sofort weg, der Eintrag nach sieben Tagen.

Zu zweit geht genauso: Der Lauf hat zwei Spieler, der Prüfer spielt ihn nach. Das prüft die CI mit
einem Level zu zweit, von Hand mit zwei Wölfen gespielt, bis zum Urteil des echten Arbeiters.
Zu zweit einreichen muss darum nicht auf Stufe 4 warten.

### Liste, Seite, Bewerten, Favoriten, Melden

- **Reiter:** „Neu“ (zuletzt eingereicht), „Beliebt“ (Favoriten doppelt, Stimmen einfach, beides aus
  den letzten 30 Tagen), „Beste“ (bayesscher Schnitt: gerechnet, als hätten schon drei Profile drei
  Fußbälle gegeben, damit eine einzige Fünf nicht vor vielen Vieren steht), „Meine“ (mit Status). Filter
  „Alle / Allein / Zu zweit“. Acht Karten je Seite, höchstens 25 Seiten.
- **Kennung:** zehn Zeichen ohne verwechselbare (`l`, `o`, `0`, `1`).
- **Fußbälle:** `markt_bewertung` mit Primärschlüssel (Level, Profil), Wert 1 bis 5 (CHECK). Eigenes
  Level: 403.
- **Favoriten:** auf dem Gerät unter `fehntjer-woelfe:marktfavorit:<profil>:<level>` mit Karte und
  ganzem Bauplan, gespielt aus der Levelauswahl (Reiter „Favoriten“) über denselben Weg wie ein Level
  aus dem Levelmaker. Beim Dienst `markt_favorit`, damit sie auf anderen Geräten des Profils auch da
  sind. Höchstens 50. Ein ausgeblendetes Level bleibt als Favorit auf dem Gerät spielbar; der Dienst
  liefert es nicht mehr aus.
- **Melden:** drei feste Gründe („Nicht schaffbar“, „Gemein gebaut“, „Unpassendes Bild“), je Profil
  einmal je Level (`markt_meldung`). Die dritte Meldung eines anderen Profils setzt `ausgeblendet`; der
  Zähler `meldungen` steht am Level. Danach entscheidet der Betreiber (Leitstand, später).
- **Name und Merkmale:** zwei Nummern in den Wortlisten für den Namen (wie Stufe 2), dazu neu zwölf
  Merkmale (`MERKMALE` in `levelnamen.ts`, „Für Anfänger“ bis „Lang“), höchstens drei. Gespeichert als
  Nummern. Der Erbauer erscheint mit dem Namen, den die Bestenliste zeigt (`anzeigeName` aus dem Stand
  des Profils) und seiner Nummer.
- **Zurückziehen:** „Aus dem Markt“ löscht das eigene Level samt Stimmen, Meldungen und Favoriten.

### Punkte

Beim ersten Schaffen eines fremden Markt-Levels gibt es 10 Fanshop-Punkte (`markt:<level>` im
Fanshop-Stand, Vereinigung beim Abgleich wie die anderen Einträge). Eigene Level bringen keine.
Erfolge, Stadion, Quiz und Bestenliste zählen Markt-Level nicht.

### Grenzen

Drei Einreichungen je Profil in 24 Stunden, 20 Level je Profil im Markt, Einreichen 12 je IP und
Stunde; Melden 10 je Profil und Tag und 30 je IP und Stunde; Bewerten 60 je Profil und 300 je IP
und Stunde. Die IP-Zähler liegen wie beim Abgleich nur im Speicher. Der Körper einer Einreichung darf
einen Bauplan (512 KiB) und einen Lauf (2 MiB) tragen; alle anderen Wege die Grenze des Abgleichs.

### Datenbank

Eine eigene, benannte Migration `markt-1-tabellen`, verbucht in der eigenen Tabelle
`levelmarkt_migration` und unter einer eigenen Sperre. So zählt sie nicht in die Migrationen des
Abgleichs, und eine Migration eines anderen Teils (etwa `betreiber`) kommt ihr nicht in die Quere.
Tabellen `markt_level`, `markt_bewertung`, `markt_meldung`, `markt_favorit`, alle mit
`ON DELETE CASCADE` auf `abgleich_profil` und (außer `markt_level`) auf `markt_level`. Status:
`wartet`, `pruefen`, `offen`, `abgelehnt`, `ausgeblendet`, `entfernt`; dazu `grund`, `meldungen`,
`geprueft`, `pruefbau`. Die Rechte der Laufzeitrolle stehen in `LEVELMARKT_RECHTE` und gehen in
`ABGLEICH_RECHTE` ein (nur Datenrechte; auf `levelmarkt_migration` nur Lesen).

### Im Spiel

- Kachel „Markt“ (Marktstand mit Ball und Herz) neben dem Levelmaker, sichtbar wie dieser und nur im
  Bau mit `VITE_MARKT=an`. Mit sieben Kacheln stehen vier in einer Reihe.
- Ohne „Online“: „Der Markt ist noch nicht eingeschaltet.“ mit „Für Erwachsene“ zur Elternschranke,
  ohne eine Frage ans Netz.
- Der Schalter „Online“ nennt den Markt in einem eigenen Satz; der Schalter „Level im Markt teilen“
  steht unter „Für Erwachsene“ beim Levelmaker.
- Am Ziel eines Markt-Levels und aus der Pause geht es zurück zum Markt (oder zu den Favoriten).

## Begründung

- **Selbst durchgespielt statt Bot:** Ein Level im Markt ist schaffbar, weil ein Kind es geschafft hat,
  und der Server glaubt das nur, weil er denselben Lauf bitgleich nachspielt. Der vorhandene
  Prüf-Arbeiter der Bestenliste macht genau das; es braucht keine zweite Prüfung.
- **Regeln auf der Prüfseite:** `bauregeln.ts` braucht die Maße der Teile aus dem Atlas. Der Dienst hat
  den Atlas nicht, die Prüfseite schon.
- **Favoriten auf dem Gerät mit ganzem Bauplan:** sonst wären sie ohne Netz nicht spielbar. Sie liegen
  außerhalb der abgeglichenen Profilteile, weil Baupläne zu groß für den Stand sind; beim Dienst liegt
  nur die Zuordnung.
- **Eigene Migrationstabelle:** Mehrere Teile des Dienstes wachsen gleichzeitig. Eine benannte,
  getrennt verbuchte Migration lässt sich unabhängig einspielen und wiederholen.
- **Bayesscher Schnitt für „Beste“:** einfach, stabil bei wenigen Stimmen, ohne Zeitabhängigkeit.

## Verworfene Alternativen

- **Ein Bot prüft vor dem Einreichen**, ob das Level schaffbar ist: vom Betreiber ausgeschlossen.
- **Lauf nicht mitschicken, nur den Bauplan:** dann wäre „schaffbar“ eine Behauptung des Geräts.
- **Freitext für Beschreibungen mit Filter:** vom Betreiber ausgeschlossen.
- **Favoriten nur beim Dienst:** ohne Netz nicht spielbar.
- **Regeln im Dienst nachbauen** (ohne Atlas, mit festen Maßen): zwei Wahrheiten für dieselbe Regel.
- **Zu zweit auf Stufe 4 verschieben:** nicht nötig; Laufbuch und Prüfer können zwei Spieler.

## Konsequenzen

- Der Dienst braucht `ABGLEICH_MARKT=an`, das Spiel `VITE_MARKT=an` (Repository-Variable `MARKT`).
  Die Migration läuft mit der Besitzerrolle (`node server/abgleich-einrichten.mjs migrieren`), danach
  hat die Laufzeitrolle ihre Datenrechte. Der Arbeiter prüft mit, sobald es wartende Level gibt.
- Die Merkmale sind ein Entwurf wie die Namenslisten und brauchen die Freigabe des Betreibers.
- Die Datenschutzerklärung (Entwurf) beschreibt den Markt; die Rechtsgrundlage dafür ist eine neue
  offene Frage.
- **Moderation im Leitstand:** gebaut, siehe [ADR 0101](0101-markt-moderation-im-leitstand.md). Dazu kamen die
  Migration `moderation-1` (Tabelle `markt_sperre`, Spalte `markt_meldung.erledigt`) und diese Änderungen am
  Dienst: Nur offene Meldungen zählen und blenden aus; meldet ein Profil nach dem Zurückholen erneut, zählt
  es wieder. Level gesperrter Erbauer sind für andere nicht zu sehen; ein gesperrtes Profil bekommt beim
  Einreichen 403 `Einreichen ruht`, Bewerten und Melden antworten wie sonst und speichern nichts.
- **Stufe 4 (zu zweit bauen über den Treff):** Der Treff überträgt dann einen Entwurf (Bauplan) in den
  Raum; eingereicht wird wie heute vom Gerät des Profils, das den Entwurf hält, mit dem Lauf zu zweit
  aus einem gemeinsamen Probieren. Die Aufzeichnung des Gleichlaufs (online zu zweit) liefert diesen
  Lauf schon für die Bestenliste. Für den Markt reicht es, wenn ein Gerät ihn als `durchgespielt` am
  Entwurf ablegt; Prüfer und Dienst bleiben unverändert. Wer als Erbauer erscheint (eins oder beide
  Profile), entscheidet Stufe 4.
- **Später:** Bestenliste je Markt-Level (die Felder `rang`, `baelle`, `zeit_ms` des Erbauers sind
  schon da), „Beliebt“ auch nach Spielen.

## Nachtrag: Namen vom Betreiber im Markt

- **Datum:** 2027-01-01
- **Entscheidung des Betreibers:** Namen, die der Betreiber im Leitstand vergeben hat ([ADR 0096](0096-leitstand.md)
  Punkt 8), gelten auch im Markt, für den Erbauer und den Miterbauer ([ADR 0102](0102-zu-zweit-bauen.md)).
- **Dienst:** `levelmarktWege` bekommt `betreiberNamen` wie die Bestenliste (`server/betreiber-teil.mjs`):
  Listen, die Seite eines Levels, „Meine“ und Favoriten holen die Namen aller Erbauer und Miterbauer einer
  Antwort mit einer Abfrage. Es gilt dieselbe Namensregel; ein zurückgenommener Name oder einer, der die Regel
  nicht besteht, zählt nicht. Die vierstellige Nummer bleibt. Kann der Abgleich den Leitstand nicht lesen,
  steht der Name aus der Wortliste da, und der Markt läuft weiter. Eine Signatur braucht es hier nicht: Der
  Dienst liest seine eigenen Daten. Keine Migration, keine neuen Rechte (dieselben wie für die Bestenliste).
- **Moderation im Leitstand:** zeigte die Namen vom Betreiber schon (`namenVon` in `server/leitstand/ansichten.mjs`);
  unverändert.
- **Im Spiel:** Die Sätze, die sagen, was im Markt stehen wird, nennen jetzt denselben Namen wie der Markt.
  Beim Bauen zu zweit („Im Markt stehen dann beide Namen: deiner und …“) ist das der Partnername aus dem Treff
  ([ADR 0103](0103-leitstand-stufe-3.md), Nachtrag „Namen im Treff“). Am Entwurf liegt zur Zusage neben dem
  Namen aus der Wortliste auch der Name vom Betreiber samt Signatur, wie er im Treff kam (`mit.bname`). Die Sätze
  beim Einreichen („Ihr steht beide dabei: du und …“, „… mit dir und …“) zeigen ihn nur, wenn die Signatur mit
  dem Schlüssel im Bau stimmt, sonst die Wortliste. Ältere Entwürfe ohne das Feld bleiben gültig.
  Nebenbei behoben: Kam die Zusage während des Laufs zu zweit (dann ist kein Levelmaker offen), ging der Satz
  dazu verloren. Jetzt erscheint er, sobald der Levelmaker wieder da ist.
- **Folge:** Der Abgleich-Dienst und das Spiel müssen neu ausgerollt werden; Treff und Leitstand nicht.
- **Geprüft** in `levelmarkt-pruefen.mjs` (Teil 2: mit Namen vom Betreiber in Liste, Levelseite und „Meine“,
  zurückgenommen, Regel nicht bestanden, ohne Leitstand; mit `--browser`: beide Namen vom Betreiber im Markt und
  in den Sätzen zum Markt beim Bauen und Einreichen).
