# 0078 — Zusammen geschaffte Level bringen Punkte: eigener Teil „zusammen“ je Profil, jede Medaille je Level einmal, Schild „2“ auf der Kachel

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/fanshop.ts`, `src/logik/erfolge.ts`, `src/logik/abgleich.ts`,
  `src/spiel/erfolge-ablage.ts`, `src/spiel/fanshop-ablage.ts`, `src/spiel/szene-probe.ts` (am Tor:
  wem es gutgeschrieben wird, und der Flug), `src/spiel/pokal-anzeige.ts`, `src/spiel/punkte-bild.ts`,
  `src/spiel/szene-auswahl.ts`, `werkzeug/fanshop-pruefen.mjs`, `werkzeug/dienst-pruefen.mjs`,
  `werkzeug/zuzweit-pruefen.mjs`, `werkzeug/fern-pruefen.mjs`, `werkzeug/auswahl-pruefen.mjs`,
  `werkzeug/fanshop-laden-pruefen.mjs`
- **Ändert:** „Zu zweit gibt es keine Punkte“ aus [0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md);
  „Eine eigene Koop-Ablage gibt es noch nicht“ aus [0049](0049-lokal-zu-zweit.md) Punkt 7;
  [0053](0053-koop-stellen-und-leveltyp.md) Punkt 9 („Ergebnisse zu zweit werden nicht gespeichert“);
  „Online Geschafftes zählt nicht für Erfolge und Fanshop“ aus [0058](0058-online-koop-eingabe-gleichlauf.md);
  [0067](0067-medaillen-am-pokal-und-ein-bild-fuer-punkte.md) Punkt 6 (kein Flug zu zweit) und Punkt 7
  (Koop-Kacheln ohne Ergebnis)
- **Hält fest an:** Platin allein bleibt Platin allein (0049 Punkt 7), der Kontostand wird gerechnet und
  nicht gespeichert (0048), keine Punkte nach einem Lauf des Bots (0067), die Bestenliste und ihre
  Kategorien (0060); was offen ist, rechnet weiter nur der Fortschritt allein (0034)

## Kontext

Nach einem Online-Level zu zweit gab es keine Punkte für den Fanshop. Das war so gebaut: Zu zweit
wurde am Tor nichts gemerkt, und es flog kein „+N“. Für Kinder fühlt sich das ungerecht an. Sie
haben das Level gemeinsam geschafft und gehen leer aus.

Wie Punkte heute entstehen (`src/logik/fanshop.ts`):

- `kontostand()` ist `verdient()` minus der Summe der bezahlten Preise, nie unter null.
- `verdient()` hat drei Teile. **Ränge:** je Level der Saison der beste Rang aus dem Teil „erfolge“,
  mit allen Stufen darunter (Bronze 10, Silber 20, Gold 35, Platin 60). **Meilensteine:** „Erstes
  Gold“, „Alles in Platin“ und so weiter, aus denselben Erfolgen. **Abschlüsse:** 2 für jedes Mal
  durchs Tor, gezählt im Teil „fanshop“ als `ziel:<level>:<anzahl>`.
- Nur Level aus der Saison (`LEVEL_LISTE`) zählen. Koop-Level (`KOOP_LEVEL`) brachten nichts.

Gespeichert wird je Profil in Teilen (`fehntjer-woelfe:profil:<id>:<teil>`). „erfolge“ hält je Level
den besten Rang, die meisten Bälle und die beste Zeit. Der Abgleich (0052) führt Teile nach
`TEIL_ART` in `src/logik/abgleich.ts` zusammen: „erfolge“ je Level zum Besten, „fanshop“ als
Vereinigung einer Menge, alles Unbekannte nach dem jüngeren Stand. Der Abgleich-Dienst benutzt
dieselbe Datei.

**Was der Dienst prüft:** nur Form und Größe (`standPruefen` in `src/logik/kopplung.ts`): das Profil
zur ID, Teilnamen in fester Form, nichts Lokales, höchstens 32 Teile und 64 KB. Der Inhalt der
Erfolge wird nicht nachgerechnet. Wer ein Paket von Hand baut, kann sich heute schon Platin in jedem
Level und einen beliebig großen Abschlusszähler eintragen. Das betrifft nur den eigenen Laden; in die
Bestenliste kommt nur, was ein Prüfer nachgespielt hat (0060).

## Entscheidung

1. **Ein eigener Teil „zusammen“ je Profil.** Er hat die Form der Erfolge (`logik/erfolge.ts`): je
   Level bester Rang, meiste Bälle, beste Zeit. `spiel/erfolge-ablage.ts` liest und schreibt ihn wie
   „erfolge“ (`zusammen()`, `zusammenMerken()`), mit derselben Vorsicht bei Speicher einer neueren
   Fassung. In `TEIL_ART` steht er als `zusammen: "erfolge"`: Er geht beim Abgleich je Level zum
   Besten zusammen.
2. **Wem es gutgeschrieben wird.** Am Tor, zu zweit und ohne Bot:
   - **Lokal zu zweit** bekommt es das aktive Profil, also Spieler 1.
   - **Online zu zweit** schreibt jedes Gerät seinem eigenen aktiven Profil gut. Beide rechnen
     dasselbe Bild (0058) und kommen beide am Tor an. Hier gilt statt „kein Bot“ dieselbe Bedingung
     wie für die Bestenliste online (`verwundbar`), weil die Tasten online über den Bot-Anschluss
     hereinkommen.
   - Der Abschluss zählt wie allein (`ziel:<level>`), auch in Koop-Leveln.
3. **Jede Medaille bringt je Level einmal Punkte, allein oder zusammen geholt.** In `verdient()` gilt
   je Level der Saison der bessere Rang aus „erfolge“ und „zusammen“. Koop-Level zählen mit ihrem Rang
   aus „zusammen“. **Meilensteine** rechnen weiter nur mit den Erfolgen allein. Ein Beispiel: Allein
   Silber und zu zweit Platin im ersten Level sind 60 Punkte für Ränge; holt man danach Gold allein,
   kommt nur der Abschluss dazu.
4. **Die Medaillen allein bleiben, wie sie sind.** Zu zweit Geschafftes ändert weder den Teil
   „erfolge“ noch die Bestenliste allein, und es öffnet kein weiteres Level.
5. **Am Ziel fliegt „+N“ auch zu zweit**, lokal bei Spieler 1, online beim eigenen Wolf. Online steht
   der Zähler 44 Pixel tiefer, unter der Zeile „Online mit …“. Zu zweit zeichnet die Weltkamera das
   Level (`spiel/koop-kamera.ts`); die Stelle, an der „+N“ aufsteigt, wird darum aus ihrer Sicht
   gerechnet.
6. **Levelauswahl.** Auf den Kacheln unter „Level“ ist eine Medaille farbig, sobald ihre Punkte geholt
   sind, allein oder zu zweit. Grau heißt weiter: Hier gibt es noch Punkte (0067). Eine nur zu zweit
   geholte Medaille trägt unten rechts ein schwarzes Schild mit einer weißen 2
   (`medailleZusammen()` in `spiel/punkte-bild.ts`). Unten auf der Kachel steht das Ergebnis allein;
   gibt es nur eins zu zweit, steht dort „Zu zweit: Gold · …“. Koop-Kacheln unter „Zusammen“ zeigen
   jetzt ihre vier Medaillenplätze und ihr Ergebnis, ohne Schild. Probebühnen merken sich weiter nichts.
7. **Spieler 2 lokal bekommt nichts.** Er hat auf dem Gerät kein Profil im Spiel; das Spiel weiß
   nicht, wer am zweiten Controller sitzt. Für ihn bleibt es beim gemeinsamen Erlebnis wie bisher. Wer
   als Spieler 2 auch Punkte will, spielt die nächste Runde mit seinem Profil als Spieler 1 oder online
   am eigenen Gerät.

## Begründung

- **Getrennt speichern, gemeinsam zahlen.** Ein eigener Teil hält auseinander, was ein Kind allein
  kann und was es mit Hilfe geschafft hat. Mit einem starken Partner gibt es so kein Platin allein,
  keinen Meilenstein „Alles in Platin“ und keinen freigeschalteten nächsten Level. Die Punkte kommen
  trotzdem, weil sich gemeinsames Schaffen lohnen soll.
- **Jede Medaille einmal** ist die einfachste faire Regel und lässt sich Kindern in einem Satz sagen.
  Zu zweit bringt nie mehr als allein. Die Rechnung aus 0048 bleibt für die Saison wahr: Alles Platin
  bringt dieselbe Summe, ob allein, zu zweit oder gemischt; dazu kommen nur die Koop-Level, die vorher
  gar nichts brachten. Der Laden wird nicht schneller leergekauft, als es die Preise vorsehen.
- **Farbig, sobald bezahlt.** Die Kachel sagt so weiter richtig, wo es noch Punkte gibt. Das Schild
  „2“ zeigt, dass diese Medaille nicht allein geholt ist. Die Zahl 2 kennen Kinder vom Menüpunkt
  „Zu zweit“; ein Bild zweier Wölfe wäre bei 14 Pixeln Halbmesser nicht zu erkennen.
- **Derselbe Weg wie die Erfolge.** Form, Leser und Zusammenführen sind dieselben. Der Dienst nimmt
  den neuen Teil ohne Änderung an, weil er Teile nur auf Form und Größe prüft und für das Zusammenführen
  `src/logik/abgleich.ts` einbindet.
- **Schummeln wird nicht leichter.** Ein von Hand gebautes Paket wird genauso behandelt wie heute die
  Erfolge: gleiche Formprüfung, gleicher nachsichtiger Leser, gleiches Zusammenführen. Mehr Punkte als
  heute holt es damit nicht: In der Saison zählt je Level nur der bessere Rang, also höchstens das, was
  „erfolge“ allein schon hergibt; der Abschlusszähler war schon vorher ohne Grenze. Neu sind höchstens
  60 Punkte je Koop-Level, und die gibt es ehrlich auch.
- **Keine neue Art von Daten.** „zusammen“ enthält Rang, Bälle und Zeit je Level, wie „erfolge“. Die
  Datenschutzseite nennt das schon („Pokale, Bälle und Zeiten je Level“). Über den Treff geht nichts
  Neues: Jedes Gerät rechnet sein Ergebnis selbst.

## Verworfene Alternativen

- **Ergebnisse zu zweit in „erfolge“ eintragen** (die Solo-Medaillen überschreiben). Dann brächte ein
  starker Partner Platin allein, Meilensteine und offene Level. Genau das soll nicht passieren.
- **Zu zweit und allein je volle Punkte.** Ein Level brächte bis zu 120 statt 60 Punkte, zu zweit wäre
  der schnellere Weg zu den Artikeln (Einwand aus 0048), und die Preise müssten neu gerechnet werden.
- **Zu zweit weniger Punkte, etwa die Hälfte.** Schwer zu erklären, und für ein Kind, das allein nicht
  weiterkommt, wieder ungerecht.
- **Ein eigenes Kürzel in „erfolge“** (etwa `zusammen:probe` als Levelname). Ältere Fassungen hätten es
  stehen lassen, aber jeder, der „erfolge“ liest, müsste es kennen und herausfiltern. Ein eigener Teil
  ist klarer.
- **Ein Profil für Spieler 2 wählen lassen.** Am selben Gerät könnten dann beide Kinder Punkte
  bekommen. Das braucht eine zweite Profilwahl mit Geheimbildern vor jedem Spiel zu zweit und ist ein
  eigener Schritt (siehe Konsequenzen).
- **Zu zweit Geschafftes öffnet das nächste Level.** Die Saison soll allein zu schaffen bleiben
  (0044, 0053); offen bleibt, ob das für lokal zu zweit gelockert wird.

## Konsequenzen

- Zu zweit, lokal wie online, steigt am Ziel „+N“ auf, und der Fanshop-Kontostand wächst. Spieler 2
  am selben Gerät bekommt nichts.
- Ältere Fassungen des Spiels kennen „zusammen“ nicht: Sie lesen den Teil nicht, rechnen ihn nicht in
  die Punkte und führen ihn beim Abgleich nach dem jüngeren Stand zusammen. Weil Spiel und Dienst
  zusammen ausgeliefert werden (0062), gilt das nur kurz für noch offene Tabs; verloren geht dabei
  höchstens ein Ergebnis, das zwei Geräte gleichzeitig zu zweit geschafft haben.
- Testbühnen schreiben, wie allein, ein Ergebnis in „zusammen“; es bringt keine Punkte, weil die
  Bühnen in keiner Reihe stehen.
- Neue Prüfungen: Rechnung zu zweit, Koop-Level, Meilensteine nur allein, Zusammenführen von
  „zusammen“ (`fanshop-pruefen.mjs`); der Dienst nimmt den Teil an und führt ihn zusammen
  (`dienst-pruefen.mjs`); lokal zu zweit Platin bringt Spieler 1 62 Punkte im Teil „zusammen“, „+62“
  steigt bei Spieler 1 auf, ein zweites Mal bringt nur 2 (`zuzweit-pruefen.mjs`); online hat jedes
  Gerät die Schleuse in seinem eigenen Profil, beide bekommen 22 Punkte, „+N“ steigt beim eigenen Wolf
  auf (`fern-pruefen.mjs`, Lauf „schleuse“); Kacheln mit Schild, Koop-Kachel mit Medaillen, zu zweit
  Geschafftes öffnet nichts (`auswahl-pruefen.mjs`); Kontostand im Laden und auf der Kachel
  (`fanshop-laden-pruefen.mjs`).
- Offen: ein Profil für Spieler 2 am selben Gerät; ob lokal zu zweit Geschafftes Level öffnen soll.
