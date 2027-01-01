# 0102 — Zu zweit bauen über den Treff

- **Status:** Angenommen
- **Datum:** 2027-01-01
- **Plan:** [Levelmaker und Markt](../plaene/2026-12-31-levelmaker.md), Stufe 4
- **Ergänzt:** [0094](0094-levelmaker-und-markt.md), [0099](0099-levelmarkt.md) (zweiter Erbauer im Markt), [0101](0101-markt-moderation-im-leitstand.md) (Sperre beider Erbauer), [0058](0058-online-koop-eingabe-gleichlauf.md) und [0076](0076-raum-bleibt-und-zustimmung-zu-zweit.md) (ein Raum im Treff, jetzt auch zum Bauen)
- **Betrifft:** neu `src/logik/zusammen-bauen.ts`, `src/spiel/zusammen-bauen.ts`, `src/spiel/raum-bilder.ts`, `werkzeug/zuzweit-bauen-pruefen.mjs`, `werkzeug/zuzweit-bauen-spiel.mjs`; geändert `src/logik/fern-protokoll.ts` (FASSUNG 4), `fern-sitzung.ts`, `entwurf.ts`, `levelmarkt.ts`, `src/spiel/fern-spiel.ts`, `szene-levelmaker.ts`, `szene-levelmarkt.ts`, `szene-menue.ts`, `szene-probe.ts`, `levelmaker-tuer.ts`, `levelmaker-entwuerfe.ts`, `levelmarkt-ablage.ts`, `server/levelmarkt.mjs`, `levelmarkt-schema.mjs`, `datenbank.mjs` (Spalten des Moderators), `server/leitstand/schema.mjs` (Migration 5), `leitstand/markt.mjs`, `leitstand/seite/leitstand.js`, `werkzeug/levelmarkt-pruefen.mjs`, `leitstand-pruefen.mjs`, `leitstand-seite-pruefen.mjs`, CI, `src/datenschutz.html`

## Kontext

Stufe 4 des Plans: Zwei Kinder bauen zusammen an einem Level. Den Treff gibt es seit ADR 0058 für
„Online zu zweit“, mit Räumen aus drei Bildern und Wiederkommen nach einem Abriss (ADR 0075, 0076).
Die Aufzeichnung des Gleichlaufs ist schon heute ein Lauf, den der Prüfer nachspielen kann.

Der Betreiber hat am 01.01.2027 entschieden:

- Zwei Kinder bauen **gleichzeitig** im selben Treff-Raum am selben Level. Jedes sieht den Zeiger des
  anderen in dessen Farbe, mit Namen. Danach probieren sie es sofort zusammen (online zu zweit, ohne Bot).
- Im Markt stehen **beide Namen** als Erbauer (Wortlisten-Namen wie in der Bestenliste). Beide sehen
  das Level unter „Meine“.
- Zurückziehen und Löschen eines der beiden Profile: festlegen und begründen (datensparsam).
- Bauen und Einreichen nur mit „Online“. Der Schalter der Eltern „Level im Markt teilen“ muss am
  einreichenden Gerät an sein. Ist er am anderen aus, erscheint dessen Name nicht (oder es wird
  gefragt): kindgerecht festlegen.
- Allein- und Zu-zweit-Level lassen sich zusammen bauen. Probieren zu zweit online liefert den Lauf,
  den der Prüfer beim Einreichen bitgleich nachspielt. Ein Allein-Level probiert jeder allein; es wird
  mit dem Lauf des Einreichenden eingereicht.
- Konflikte: eine einfache, robuste Regel. Abriss: Der Halter behält den Entwurf, der andere kann
  wiederkommen, der Entwurf geht nie verloren.
- Kinderschutz: kein Freitext, nur Wortlisten. Beitreten wie bei „Online zu zweit“ (Bildcode).
- Der zweite Erbauer kommt als additive, idempotente, benannte Migration; Rechte nur DML für `abgleich`.
- Moderation (ADR 0101): Wird ein Erbauer gesperrt, verschwinden seine Level; bei einem zu zweit
  gebauten Level reicht es, wenn einer der beiden gesperrt ist.

## Entscheidung

### Wer hält den Entwurf

Das Gerät, das den Raum öffnet, ist der **Halter**. Nur dort liegt der Entwurf gespeichert, nur von
dort wird eingereicht, mit der Prüfsumme und dem Lauf am Entwurf wie in ADR 0099. Das andere Gerät
(der **Gast**) hält nichts auf Dauer: Es zeigt den Bau des Halters und legt seine eigenen, noch nicht
bestätigten Tipps darüber. Einen Raum öffnet „Zu zweit bauen“ oben auf der Bauseite eines eigenen Entwurfs;
der Gast tippt unter „Mitbauen“ in der Liste des Levelmakers die drei Bilder ein, wie bei „Online zu
zweit“. Kommt ein Kind über „Online zu zweit“ im Menü in einen Raum, in dem gebaut wird, öffnet sich
bei ihm der Levelmaker.

### Eine Regel für Konflikte

- Jede Änderung ist ein **Befehl**: Werkzeug, Stelle in Kacheln, beim Ziehen das Ende, bei Dingen,
  Pflanzen und Bauten am Weg die Wahl (`logik/zusammen-bauen.ts`). Ein Befehl ist dieselbe Funktion
  aus `logik/levelmaker.ts`, die ein Kind allein auslöst; der Levelmaker allein rechnet seit diesem
  ADR auch über `befehlAnwenden` (eine Rechnung statt zwei, geprüft für alle 58 Werkzeuge).
- Die **Reihenfolge bestimmt der Halter**: Er führt eigene und fremde Befehle in der Reihenfolge ihrer
  Ankunft aus (`BauRunde`). Weil jeder Baustein überschreibt, was an seiner Stelle stand, **gewinnt je
  Stelle der spätere**.
- Nach jeder Änderung schickt der Halter **den ganzen Bau** (Bauplan, Ziel, Teile, JSON; ein volles
  Level mit 450 Kacheln sind etwa 11 KB). Keine Differenzen: Ein verlorener oder doppelter Stand schadet
  nicht, der nächste gilt.
- **Rückgängig nimmt nur den eigenen letzten Befehl**: Er fällt aus der Liste, die späteren Befehle des
  anderen laufen auf dem Stand davor neu; was danach nicht mehr geht, fällt weg. Wiederholen hängt ihn
  hinten wieder an. Jedes Kind hat sein eigenes Wiederholen; 100 Befehle bleiben zurücknehmbar.

### Abriss und Wiederkommen

Der Gast nummeriert seine Befehle. Der Halter sagt mit jedem Stand, bis zu welcher Nummer er alles
eingerechnet hat; was danach kommt, schickt der Gast nach dem Wiederverbinden noch einmal, und der
Halter nimmt keinen Befehl zweimal. Innerhalb der zwei Minuten aus ADR 0076 kommt der Gast von selbst
wieder. Danach, oder wenn einer „← Fertig“ tippt, ist der Raum zu: Der Halter baut allein weiter (sein
Entwurf ist nach jeder Änderung gespeichert, auch nach denen des Gasts), der Gast kommt zurück in
seine Liste und erfährt es mit einem Satz. Mit „Zu zweit bauen“ öffnet der Halter jederzeit einen neuen Raum.

### Zeiger

Beide schicken höchstens zehnmal je Sekunde, wo Finger oder Maus im Level sind, welches Werkzeug
gewählt ist und wo die Ansicht steht. Der andere sieht einen Ring mit Namen und Werkzeug in der Farbe
des Platzes (Halter rot, Gast blau) und seine Ansicht als Rahmen in der Übersicht.

### Probieren

- **Level zu zweit:** „Probieren“ fragt das andere Kind („… will das Level zu zweit probieren.“,
  ✓ Ja / ✗ Nein, nach 15 Sekunden ohne Antwort vorbei; tippen beide, gilt es). Nach dem Ja startet der
  Halter einen Lauf zu zweit wie bei „Online zu zweit“, mit dem Bau als Level. Der Lauf zählt für keine
  Bestenliste und gibt keine Punkte. Im Ziel legt der Halter die Aufzeichnung des Gleichlaufs als
  `durchgespielt` an den Entwurf (`laufAusFern`, fester Takt) – der Prüfer spielt genau diesen Lauf
  später nach. Danach geht es für beide zurück in den gemeinsamen Bau. Befehle, die der Gast in dem
  Moment des Starts noch geschickt hat, rechnet der Halter erst nach dem Lauf ein.
- **Level allein:** Jedes Kind probiert auf seinem Gerät allein; der Raum bleibt. Eingereicht wird mit
  dem Lauf des Halters.

Damit der Gast beim Start sicher denselben Bau hat, geht der Stand des Baus ungepackt über die
Leitung: Der Gast liest ihn sofort, die Leitung hält die Reihenfolge, und der Start kommt nach dem
Stand.

### Der zweite Name im Markt

Hat der Halter den Entwurf geschafft, bittet sein Gerät das andere um eine **Zusage** für genau diese
Prüfsumme. Das andere Gerät holt sie beim Dienst (`POST /markt/zusage`) nur, wenn dort „Online“ an ist,
ein gespeichertes Profil da ist und die Eltern das Teilen im Markt erlauben. Die Zusage ist eine
zufällige Kennung (32 Hex-Zeichen), die der Dienst zum Profil des Gasts und zur Prüfsumme ablegt; sie
reist über den Treff zum Halter und liegt am Entwurf. Beim Einreichen schickt der Halter sie mit; der
Dienst trägt dann das Profil des Gasts als `miterbauer` ein und löscht die Zusage. Sie gilt einmal,
30 Tage, nur für ein anderes Profil als das des Halters und nur für diese Prüfsumme. Eine ungültige
Zusage verhindert das Einreichen nicht; das Level steht dann mit einem Namen im Markt.

**Schalter der Eltern am anderen Gerät aus:** Es wird nicht gefragt. Ein Kind kann die Entscheidung
seiner Eltern nicht umgehen und soll sie nicht erklären müssen. Der Halter liest „Im Markt steht dann
nur dein Name.“, der Gast „Geschafft! Dein Name steht nicht dabei. Das können deine Eltern
einschalten.“ Am Halter gilt der Schalter wie bisher (ADR 0099): aus, kein Einreichen.

### Beide sehen es, beide dürfen es zurückziehen

Der Dienst liefert das Level unter „Meine“ für beide; beide sehen den Status, keiner von beiden
bewertet oder meldet es. **Zurückziehen darf jeder der beiden**, und dann ist es für beide weg:
Die Kinder haben es zusammen gebaut, und wer seinen Namen nicht mehr daran sehen will, muss nicht auf
das andere Kind warten. Im Levelmaker des Halters bleibt der Entwurf.

### Ein Profil wird gelöscht

- **Der zweite Erbauer:** Das Level bleibt beim Halter, ohne den zweiten Namen (`ON DELETE SET NULL`),
  seine offenen Zusagen gehen mit dem Profil.
- **Der Halter:** Das Level geht, wie jedes Level eines gelöschten Profils (ADR 0099, `CASCADE`).

Begründung: Einreichung, Entwurf und Lauf gehören dem Halter. Vom gelöschten zweiten Profil bleibt so
nichts zurück, und das andere Kind verliert nicht sein Level, nur weil jemand anderes sein Profil
löscht. Ein Level, das nach dem Löschen des Halters dem zweiten Kind zufiele, wäre eine stille
Umschreibung, die keiner der beiden so eingereicht hat.

### Moderation

Die Moderation im Leitstand ([ADR 0101](0101-markt-moderation-im-leitstand.md)) sperrt Erbauer über
`markt_sperre`. Ein zu zweit gebautes Level ist für andere nicht zu sehen, sobald **einer** der beiden
gesperrt ist, der Halter oder der `miterbauer`. Der Filter `SICHTBAR` in `server/levelmarkt.mjs` prüft
dafür beide Spalten. Die beiden Kinder selbst sehen es weiter unter „Meine“, wie jedes Kind bei einer
Sperre seine eigenen Level sieht. Ein gesperrtes Profil bekommt keine Zusage (403). Das Spiel sagt
dann nur, dass der Name nicht dabeisteht.

Im Leitstand stehen in der Liste und auf der Seite eines Levels beide Erbauer. „Gesperrt“ zählt ein
Level, wenn einer der beiden gesperrt ist. Den zweiten Erbauer sperrt ein eigener Knopf, und bei
einem Erbauer zählen auch die Level mit, die er mitgebaut hat. Leitstand-Migration 5 legt dafür
`markt_levels` und `markt_level_lesen` mit der Spalte `miterbauer` neu an. Der Moderator darf die
Spalte lesen (`MODERATOR_SPALTEN`).

### Protokoll und Dienst

- Treff-Protokoll **FASSUNG 4**. Neu: `bauen`, `befehl`, `zeiger`, `zeiger-weg`, `bau-frage`,
  `bau-antwort`, `zusage-bitte`, `zusage` (alle streng gelesen, kein Text außer Werkzeug- und
  Teilnamen in fester Form) und der binäre Stand des Baus `0x03` (höchstens 256 KB, nur vom Halter).
  Der Treff reicht weiter und kennt den Inhalt nicht. Alte Geräte und ein alter Treff lassen sich
  wegen der Fassung nicht mischen: Spiel und Treff müssen zusammen ausgerollt werden.
  *Seit dem Nachtrag 16 zu [ADR 0094](0094-levelmaker-und-markt.md) tragen `bau-frage` und `start` ein
  optionales Feld `ab` für „Ab hier“; ohne es bleibt alles wie in FASSUNG 4.*
- Migration **`markt-2-miterbauer`** (benannt, in `levelmarkt_migration`, wiederholbar):
  `markt_level.miterbauer` (Fremdschlüssel, `ON DELETE SET NULL`) und die Tabelle `markt_zusage`
  (Kennung, Profil mit `CASCADE`, Prüfsumme, Ablauf). Die Laufzeitrolle bekommt nur Datenrechte.
  Abgelaufene Zusagen räumt der Dienst stündlich ab. Höchstens 20 Zusagen je Profil und Stunde.

## Verworfene Alternativen

- **Abwechselnd bauen (ein Kind am Zug):** einfacher, aber nicht, was der Betreiber will.
- **Konfliktfreie Datentypen (CRDT) oder Sperren je Stelle:** viel Rechnung für ein Problem, das die
  Reihenfolge beim Halter einfacher löst; Sperren bremsen Kinder, die nebeneinander tippen.
- **Jeder hält einen eigenen Entwurf:** zwei Stände, die auseinanderlaufen; unklar, wer einreicht.
- **Differenzen statt des ganzen Baus:** kleiner, aber jeder Verlust braucht Nachholen; der ganze Bau
  passt bequem.
- **Den Gast beim Einreichen fragen, ob sein Name dabeistehen soll:** Ein Kind könnte so die
  Entscheidung seiner Eltern übergehen wollen oder müsste sie erklären. Die Zusage kommt still vom
  Gerät, auf dem die Eltern entschieden haben.
- **Den zweiten Namen vom Gerät des Halters einfach mitschicken:** Dann könnte jeder beliebige Namen
  eintragen. Die Zusage beweist, dass das Profil selbst zugestimmt hat, und trägt keinen Namen.
- **Nur der Halter zieht zurück:** Das zweite Kind hinge dann mit seinem Namen an einem Level, das es
  nicht mehr zeigen will.

## Konsequenzen

- Spiel und Treff müssen zusammen neu ausgerollt werden (FASSUNG 4); der Dienst braucht die Migration
  `markt-2-miterbauer` (als Besitzerrolle, `node server/abgleich-einrichten.mjs migrieren`).
- Der Levelmaker ist im Bau ohne Treff-Adresse unverändert; „Zu zweit bauen“ und „Mitbauen“ erscheinen nur
  mit Treff und „Online“.
- Geprüft in `zuzweit-bauen-pruefen.mjs` (Nachrichten, Befehle gleich allein, Reihenfolge und
  Rückgängig, zwei Sitzungen mit Verlust und Nachholen, Zusage am Entwurf) und in `levelmarkt-pruefen.mjs`
  (Dienst: Zusage, zweiter Erbauer, Zurückziehen, Löschen, Migration; mit `--browser` zwei Geräte über
  einen Treff: zusammen bauen, zu zweit probieren, einreichen, Prüfer, beide Namen).
- Der Leitstand braucht seine Migration 5, nach der des Abgleichs, als Besitzerrolle (`node server/leitstand/einrichten.mjs migrieren`); bis dahin wartet der Leitstand-Dienst.
- Offen: ein Safari-Gerät in echt messen (wie ADR 0058, Frage 8).
