# 0092 — Ersteinrichtung: Name für den Wolf, dann eine Seite für die Eltern, dann Level 1

- **Status:** Angenommen
- **Datum:** 2026-12-30
- **Betrifft:** `src/spiel/szene-menue.ts` (Seiten `einrichtung`, `einrichtunghand`,
  `einrichtungeltern`, `einrichtunglos`, Controller 1 im Menü), `src/spiel/profil-ablage.ts`
  (`keinProfil`), `src/spiel/elternschranke.ts` (neu), `werkzeug/ersteinrichtung-pruefen.mjs` (neu),
  `.github/workflows/ci.yml`, `docs/spielen.md`
- **Hält fest an:** dem vorläufigen Profil aus [0052](0052-weiterspielen-auf-anderen-geraeten.md)
  (gespeichert wird erst beim ersten Schreiben), dem Schalter „Online“ und dem Kopieren eines Wolfs
  von einem anderen Gerät aus [0066](0066-ein-schalter-online.md), der Elternschranke aus
  [0074](0074-elternschranke-zahl-als-wort.md), „Als App“ aus [0079](0079-als-app-auf-tablet-und-handy.md),
  den Fehlerberichten aus [0088](0088-fehlerberichte.md) (zuerst an), dem Menü als Startseite aus
  [0045](0045-hauptmenue-vor-der-levelauswahl.md)

## Kontext

Beim ersten Start gab es bisher einfach ein Profil, zum Beispiel „Flinker Wolf 7“. Wer das Spiel
zum ersten Mal öffnete, Kind oder Eltern, erfuhr nichts davon, dass es „Online“ gibt, dass man auf
einem anderen Gerät weiterspielen kann, dass das Bonus-Quiz eine Klasse braucht, dass Fehlerberichte
an sind und dass sich das Spiel als App installieren lässt. All das stand unter dem Zahnrad, und
dorthin schaut beim ersten Mal niemand. Der Betreiber hat am 30.12.2026 eine Ersteinrichtung
freigegeben, die nur erscheint, solange auf dem Gerät noch kein Profil gespeichert ist.

## Entscheidung

1. **Nur ohne Profil.** Die Einrichtung erscheint, wenn das Menü starten würde und auf dem Gerät noch
   kein Profil gespeichert ist (`keinProfil()` in `profil-ablage.ts`). Wer schon ein Profil hat,
   sieht sie nie. Zu zweit, die Levelauswahl und alle anderen Wege bleiben unberührt.
2. **Der Name.** Der Wolf grüßt, darüber steht „Hallo! Wie heißt dein Wolf?“. Darunter steht die
   vorhandene Namenswahl aus den Wortlisten mit Farbe und „Neu würfeln“, freien Text gibt es nicht.
   Statt „Zurück“ steht dort, nur wenn ein Abgleich-Dienst gebaut ist, „Schon auf einem anderen
   Gerät gespielt?“. Das führt in das vorhandene Kopieren mit Bildercode (0052, 0066). Klappt es,
   ist die Einrichtung erledigt, denn das Gerät hat dann ein Profil. Mit Esc geht es von dort zurück
   zum Namen.
3. **Das Profil entsteht bei „Das bin ich!“.** Wer vorher neu lädt oder das Spiel schließt, sieht die
   Einrichtung wieder, ohne Reste. Danach erscheint sie nie mehr, auch wenn die Eltern-Schritte
   abgebrochen werden: Alles Weitere sind Einstellungen mit Grundwerten, die ohnehin gelten.
4. **„Gib das Gerät kurz deinen Eltern“.** Ein Satz für die Eltern nennt, worum es geht, gebaut aus
   dem, was dieses Gerät anbietet (zum Beispiel „Es geht um Online, die Klasse fürs Bonus-Quiz und
   Fehlerberichte.“). „Später“ steht schon hier, vor der Schranke: Ein Kind, das allein spielt, kommt
   so weiter, ohne die Zahl raten zu müssen. „Weiter“ führt zur vorhandenen Elternschranke.
   Esc heißt „Später“. Bietet das Gerät nichts davon an, entfällt die Seite.
5. **Die Seite „Für Erwachsene“.** Je Punkt eine Zeile mit Satz und Schalter:
   - *Online:* „An“ führt auf den vorhandenen Schalter mit Erklärung und Einwilligung (0066), danach
     zurück. Ohne Netz steht statt der Erklärung „Gerade gibt es kein Internet. Eingeschaltet wirkt
     es, sobald es wieder da ist.“ Der Schalter bleibt.
   - *Klasse:* die vorhandene Klassenwahl, mit der Regel „Vorschule nur Mathe“ aus 0087. Ohne Wahl
     gilt Klasse 1 (0087, Nachtrag „Klasse“).
   - *Fehlerberichte:* An oder Aus, zuerst an (0088).
   - *Als App:* nur, wo das Gerät es kann, also mit Chromes Installieren-Meldung oder auf iPad und
     iPhone (`ANGEBOT_WEGE`). Der Knopf öffnet den vorhandenen Dialog.

   Darunter steht „Alles lässt sich später beim Zahnrad unter „Für Erwachsene“ ändern.“ und „Fertig“.
   Esc heißt „Fertig“. Die Zeilen ordnen sich nach der Höhe ihres Satzes; reicht der Platz nicht,
   wird die Schrift der Sätze bis 17 px kleiner.
6. **„Los geht's!“ startet Level 1** (genauer: das Level, das „Los!“ im Menü starten würde; auf einem
   neuen Gerät ist das das erste). Das Kind hat gerade einen Namen gewählt und will spielen. Der Knopf
   verspricht genau das, und nach dem Level landet es ohnehin im Menü. Ein Umweg über das Menü wäre
   ein Bildschirm mehr, auf dem es dieselbe große Kachel antippen müsste. Esc führt ins Menü.
7. **Bedienung.** Finger, Maus, Tastatur und Controller. Für den Controller gab es im Menü bisher nur
   Spieler 2; jetzt bedient der erste Controller jede Seite des Menüs (Steuerkreuz oder Stick, A, B),
   weil die Einrichtung der erste Bildschirm ist, den ein neues Gerät zeigt.
8. **Prüfwerkzeuge.** Im Entwicklungsserver erscheint die Einrichtung nur mit `?einrichtung` in der
   Adresse. Die vorhandenen Prüfungen starten mit leerem Speicher und erwarten das Menü; sie laufen
   so unverändert weiter. Das gebaute Spiel zeigt sie immer. Für Prüfungen ohne Messhaken steht der
   Schritt in `data-einrichtung` am `<html>` (`name`, `hand`, `eltern`, `los`).
9. **Keine neuen Daten.** Die Einrichtung schreibt nur, was die vorhandenen Seiten auch schreiben
   (Profil, Einstellungen, Klasse). Die Datenschutzseite bleibt unverändert.

## Verworfene Alternativen

- **Ein freies Namensfeld.** Kinder würden echte Namen eintragen. Die Wortlisten gibt es genau dafür.
- **„Später“ erst hinter der Schranke.** Dann käme ein Kind allein nicht weiter.
- **Nach „Los geht's!“ ins Menü.** Ein zusätzlicher Bildschirm vor dem ersten Spiel, ohne neue
  Information.
- **Die Einrichtung auch für vorhandene Profile.** Wer schon spielt, kennt das Zahnrad oder braucht es
  nicht. Ein unerwarteter Bildschirm nach einem Update stört mehr, als er hilft.
- **Im Entwicklungsserver immer.** Dann müssten alle vorhandenen Prüfungen erst ein Profil anlegen.
  Der Zweck ist das gebaute Spiel, und das prüft `ersteinrichtung-pruefen.mjs` direkt.

## Konsequenzen

- Ein neues Gerät zeigt einmal vier kurze Seiten statt sofort das Menü. Ein Kind allein braucht dafür
  drei Tipps: „Das bin ich!“, „Später“, „Los geht's!“.
- Eltern sehen beim ersten Start, was es unter „Für Erwachsene“ gibt, und können es gleich einstellen.
- `werkzeug/ersteinrichtung-pruefen.mjs` läuft in der CI im Job „bauen“ gegen das gebaute Spiel und
  einen Entwicklungsserver mit Abgleich-Dienst (PGlite). Es prüft den ersten Start, Neuladen mitten
  in der Einrichtung, „Später“ mit den Grundwerten, den Neustart, Online und Klasse, ohne Netz, das
  Kopieren von einem anderen Gerät und dass ein vorhandenes Profil nichts davon sieht, beides bei
  1280 × 800 und 844 × 390 ohne Überlauf.

### Offen

- ~~Ein eigenes Winken in der Figur.~~ Erledigt, siehe Nachtrag „Der Wolf winkt“. Die Abnahme der
  Animation durch den Betreiber steht noch aus ([0012](0012-jede-animation-wird-einzeln-abgenommen.md)).
- Auf echten Tablets ansehen, wie Eltern mit der Seite zurechtkommen.

## Nachtrag 30.12.2026: Der Wolf winkt

Der Betreiber hat eine Wink-Animation freigegeben. Sie heißt `winken` und ist wie jede andere aus dem
Rig gebaut, nichts daran ist erzeugt ([0001](0001-vektorfigur-statt-generierter-sprites.md)).

1. **Die Bewegung.** Der Wolf schaut zum Spieler, hebt die nahe Pfote neben das Kinn und winkt zweimal
   hin und her, der Kopf geht dabei leicht in den Nacken, der Schwanz wedelt. Danach steht er wieder
   wie vorher. 27 Bilder in 1,6 s, Anfang und Ende sind das Standbild `idle-00`.
2. **Die Pfote bleibt unter dem Kopf.** Über dem Kopf zu winken geht mit diesem Rig nicht: Der nahe
   Arm wird hinter dem Kopf gezeichnet und reicht nicht so hoch, der ferne Arm liegt vor der hellen
   Schwanzspitze und ist dort kaum zu sehen. Die Messungen stehen bei der Animation in
   `kunst/animationen.mjs`.
3. **Wo er winkt.** Auf „Hallo! Wie heißt dein Wolf?“ und auf „Alles fertig!“: einmal winken, knapp zwei
   Sekunden stehen, wieder winken. Die Hüpfer mit dem Jubelbild entfallen. Sonst winkt er nirgends.
4. **Woher die Bilder kommen.** `werkzeug/atlas.mjs` zeichnet `winken` aus dem Rig in ein eigenes Blatt
   `wolf-winken` (2048 × 1024, rund 250 KB), im selben Raster wie der Atlas, aber nicht im Atlas `wolf`.
   Der Atlas bleibt bei 4025 × 1888 Punkten. Eine Zeile mehr (4025 × 2124, `wolf.webp` 1,92 statt
   1,70 MB) hätte jede Level-Ladung und jede Look-Textur um gut 12 % vergrößert, auf schwachen Tablets
   spürbar, ohne dass ein Level das Winken zeigt. Die Einrichtung holt das Blatt erst, wenn ihre Seite
   schon steht: Der erste Start wartet nicht darauf, der Wolf steht so lange im Standbild. Ein Gerät
   mit Profil lädt es nie.

   Das Blatt gibt es nur im Standard-Look. Fanshop-Karten und Kopfmatrizen entstehen nur für den Atlas
   ([0048](0048-der-wolf-wird-im-spiel-umgefaerbt.md)). Für die Einrichtung genügt das: Dort hat das
   Kind immer ein frisches Profil ohne Look. Wer einen Wolf per Bildercode oder Spielerkarte von einem
   anderen Gerät holt, kommt danach direkt ins Menü, ohne Winken. Trägt das aktive Profil trotzdem einen
   Look, bleibt der Wolf im Standbild stehen, statt im falschen Look zu winken.

   **Für spätere Stellen mit Look** (Menü-Leerlauf, Ziel) müsste `winken` in den Atlas (`IM_SPIEL` in
   `kunst/atlas-raster.mjs`) und bekäme dort Karten und Kopfmatrizen. Die zusätzliche Zeile ist dann
   nach [0056](0056-laden-in-paketen-webp-fingerabdruck.md) gegen die Ladezeit abzuwägen.

5. **Prüfung.** `werkzeug/ersteinrichtung-pruefen.mjs` prüft, dass das gebaute Spiel das Blatt beim
   ersten Start nachlädt und mit Profil nicht, dass der Wolf auf beiden Seiten winkt, dass kein
   Jubelbild mehr erscheint und dass er mit einem Look stehen bleibt.
