# 0082 — Gesprungen wird nur bei einem neuen Druck; ein Lauf trägt seine Regelfassung

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Setzt um:** Entscheidung des Betreibers vom 29.12.2026: Wer Springen gedrückt hält, springt
  nach der Landung nicht mehr von selbst; gesprungen wird nur bei einem neuen Druck.
- **Ergänzt:** [0060](0060-weltweite-bestenliste.md) Punkt 4 (Feld `regel` im Lauf) und Punkt 7
  (Nachprüfung nach einer neuen Spielfassung)
- **Betrifft:** `src/spiel/szene-probe.ts` (`sprungtasteNeu`, `bewegen`, `schritt`, `mitRegel`,
  `laufAbspielen`, `botFolge`, `koerperNachziehen`), `src/spiel/woelfe.ts`, `src/spiel/spielstand.ts`, `src/logik/lauf.ts`
  (`REGEL`, `regel`, `regelVon`), `src/logik/bot.ts` (`neuerDruck`), `server/bestenliste.mjs`
  (Kennung), `werkzeug/sprung-pruefen.mjs` (neu), `werkzeug/sprung-umstellen.mjs` (neu),
  `werkzeug/auswahl-pruefen.mjs`, `werkzeug/bestenliste-einheit.mjs`, `werkzeug/bestenliste-pruefen.mjs`,
  `.github/workflows/ci.yml`, die Bestwege in `probe/*-archiv-*.json` und `probe/*-zuzweit.json`

## Kontext

Bis hierher hielt eine gedrückte Sprungtaste den Sprungpuffer in jedem Bild frisch
(`seitSprungtaste = 0`, solange gedrückt). Wer Springen festhielt, sprang nach jeder Landung sofort
wieder ab. Auf dem Tablet heißt das: Ein Kind lässt den Daumen auf dem Sprungknopf liegen und hüpft
ohne Ende, auch an Stellen, an denen es stehen bleiben wollte, etwa auf einem schmalen Tritt oder
vor einem Fuchs. Bei den Folgen zu zweit fiel es ebenso auf: Oben auf der Mauer hüpfte Spieler 2
200 Bilder lang an der Kante, statt weiterzugehen
([wissen](../wissen/2026-12-24-koop-level-bauen-und-nachweisen.md)).

Die Regel wirkt auf jeden gespeicherten Weg. Das Spiel rechnet aus Startwert und Tasten Bit für Bit
dasselbe ([0041](0041-sechzig-schritte-und-zwischenbilder.md), [0050](0050-gleich-rechnen-korrekt-gerundet.md)),
und darauf bauen die Bestwege der CI, die Folgen zu zweit und die Bestenliste
([0060](0060-weltweite-bestenliste.md)). Ein Weg, der Springen über eine Landung hinaus hält und
sich auf den nächsten Sprung beim Aufsetzen verlässt, kommt nach der neuen Regel nicht mehr an. Für
die Bestenliste heißt das nach 0060 Punkt 7: Der Arbeiter spielt jeden eingetragenen Lauf mit dem
neuen Bau noch einmal nach, und wer gehalten gesprungen ist, fiele als „nicht mehr nachspielbar“
heraus. Dazu kommen Läufe, die ein Gerät mit altem Stand gespielt und noch nicht eingereicht hat;
die Ablage hebt sie auf, bis „Online“ an ist, auch Tage lang, und seit
[0079](0079-als-app-auf-tablet-und-handy.md) läuft ein alter Stand als App bis zum nächsten Start
weiter.

## Entscheidung

1. **Gesprungen wird beim Wechsel von los zu gedrückt.** Der Sprungpuffer (0,12 s) startet nur bei
   einem neuen Druck, die Kojotenzeit (0,10 s) bleibt, ebenso die variable Sprunghöhe (loslassen im
   Steigen kürzt den Sprung). Wer hält, springt einmal. Wer kurz vor dem Aufsetzen neu drückt,
   springt beim Aufsetzen. Jeder Wolf hat dafür ein eigenes Feld `sprungGehalten` (hielt er im
   letzten Rechenschritt Springen?), im Spielstand wie die anderen Wolfsfelder.

2. **Die Flanke entsteht in der Spiellogik, aus dem Tastenzustand je Bild.** `sprungtasteNeu()` in
   der Szene vergleicht den Zustand dieses Rechenschritts mit dem des letzten. Tastatur, Finger,
   Gamepad, Bot, feste Folgen und online die übertragenen Masken liefern alle nur den Zustand je
   Bild; die Flanke rechnet jedes Gerät daraus selbst. Zwei Geräte, die dieselben Masken rechnen,
   sehen dieselbe Flanke; Gleichlauf und Prüfseite brauchen kein neues Format. Wer im Aus oder in
   der Blase steht, merkt sich den Zustand trotzdem; nach dem Wiederkommen braucht es einen neuen
   Druck. Zu Beginn eines Levels gilt die Taste als gehalten: Wer vom Menü her noch drückt (etwa A
   am Gamepad), springt nicht gleich los.

3. **Ein Lauf trägt seine Regelfassung und wird nach ihr nachgespielt.** `src/logik/lauf.ts` zählt
   Regelfassungen: `REGEL = 2` ist diese Regel, Fassung 1 die alte. Ein neuer Lauf trägt
   `regel: 2`. Ein Lauf ohne das Feld ist vor dieser Entscheidung gespielt und gilt als Fassung 1.
   Die Prüfseite spielt jeden Lauf nach seiner eigenen Fassung nach (`laufAbspielen` →
   `mitRegel`); die Szene kennt beide, der Unterschied ist eine Zeile in `sprungtasteNeu`. Eine
   unbekannte Fassung ist kein Lauf (`form`). `LAUF_VERSION` bleibt 1: Das Feld ist optional, und ein
   Dienst mit altem Stand würde es übergehen.

   Damit bleibt **eine** Liste je Level, Kategorie und Leveldaten (0060 Punkt 7). Eingetragene Läufe
   bleiben nachspielbar, weil die Nachprüfung sie nach ihrer Fassung rechnet und dasselbe
   herauskommt. Läufe aus der Ablage eines alten Stands werden nach der alten Regel geprüft, so wie
   sie gespielt wurden. Neue Läufe prüft der Arbeiter nach der neuen.

   Die Kennung eines Laufs (derselbe Lauf zweimal ist einer) nimmt die Fassung ab 2 mit auf;
   Fassung 1 hängt nichts an, die Kennungen der Läufe von vorher bleiben, wie sie waren.

   Zur Fassung 2 gehört auch die Änderung an der Blase aus demselben Tag: Wer zu zweit aus der
   Blase kommt, steht dort, wo sein Bild steht (`koerperNachziehen`). Vorher kam der letzte
   Fallschritt vor dem Einfangen dazu, manchmal mit einem Sturz durch den Boden. Ein Lauf zu zweit
   von vorher, in dem das vorkam, rechnet beim Nachspielen weiter so, wie er gespielt wurde. Eine
   Lücke bleibt: Ein Bau, der die Blase schon richtig rechnete, aber noch keine Regelfassung
   kannte, schreibt Läufe ohne Feld. Fängt in so einem Lauf die Blase einen fallenden Wolf, rechnet
   die Prüfung ihn nach Fassung 1 und kann ihn ablehnen. Das betrifft nur Läufe zu zweit, die
   zwischen beiden Änderungen gespielt wurden.

   Die Szene führt Sprung und Blase als zwei Schalter (`regelSprung`, `regelBlase`); ein Lauf
   stellt beide auf seine Fassung. Einzeln stellt sie nur ein Werkzeug: `sprung-umstellen`
   vergleicht mit der alten Sprungregel und der Blase von heute, denn so sind die Folgen zu zweit
   im Repo aufgenommen.

4. **Bot und Lerner.** Der Bot (`src/logik/bot.ts`) hält Springen nach seiner Haltedauer, manchmal
   über die Landung hinaus. Steht er, hält die Taste noch, und ist sein Druck älter als der Puffer,
   lässt er ein Bild los und drückt im nächsten neu (`neuerDruck`). Im Flug lässt er nie los, das
   kürzte den Sprung. Die Bausteine des Lerners lassen nach jedem Sprung los; sie bleiben, wie sie
   sind, und lernen ab jetzt nach der neuen Regel.

5. **Bestwege umgestellt statt neu gelernt.** `werkzeug/sprung-umstellen.mjs` spielt einen alten Weg
   nach Fassung 1 und merkt sich jedes Bild, in dem ein Sprung losgeht. Kam der Puffer dieses
   Sprungs nicht aus einem neuen Druck, setzt es einen: Das Bild vor dem letzten gedrückten wird
   losgelassen, oder, wenn die Taste schon vorher los war, wird das Bild vor dem Sprung kurz
   gedrückt. Geändert wird so ein Bild, in dem der Wolf fällt, denn nur im Steigen wirkt ein
   losgelassenes Bild. Danach wird der neue Weg nach Fassung 2 gespielt und gegen den alten nach
   Fassung 1 verglichen: Zwischensummen alle 60 Bilder, Endsumme, Ereignisbuch, Ende, Bildzahl. Wo
   ein Sprung im Steigen losgeht (der Wolf streift im Steigen eine Kante), kostet jedes
   losgelassene Bild davor ein, zwei Pixel; dort gilt auch ein Weg, der im selben Bild mit
   denselben Punkten, Bällen, Platin und Stürzen ans Ziel kommt (`--gleichwertig`). Das Ergebnis
   je Weg steht unten unter „Konsequenzen“.

## Begründung

- Die Flanke aus dem Zustand je Bild ist die einzige Stelle, an der alle Eingabewege schon gleich
  sind. In der Eingabequelle je Gerät gebaut, müsste jede Quelle (Tastatur, Finger, Gamepad, Bot,
  Folge, Netz) dieselbe Flanke liefern, und online rechnete jedes Gerät die Flanke des anderen aus
  dessen Masken trotzdem neu.
- Fassung im Lauf ist fair und klein: Kein eingetragener Lauf verschwindet, kein Kind muss einen
  alten Lauf neu spielen, und es bleibt eine Liste. Ein Vorteil entsteht dadurch nicht: Was ein
  gehaltener Sprung nach der alten Regel kann, kann ein neuer Druck kurz vor der Landung nach der
  neuen auch (der Puffer gilt 0,12 s), und `sprung-umstellen` zeigt, dass sich die alten Bestwege so
  Bild für Bild nachbauen lassen. Ein Lauf mit gefälschtem `regel: 1` gewinnt also nichts, was ein
  gefälschter Lauf nach Fassung 2 nicht auch hätte.
- Umstellen statt neu lernen hält die Bestwege, ihre Zeiten und ihre Pokale fest und kostet
  Sekunden statt Stunden Rechenzeit auf einem geteilten Rechner. Der Beweis mit Zwischensummen ist
  derselbe, mit dem die CI ohnehin jeden Bestweg prüft.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| Neue Liste je Regelfassung | Zwei Listen für dasselbe Level verstehen Kinder nicht (wie 0080); die alte Liste wäre eingefroren, obwohl nichts an ihren Läufen falsch ist. |
| Alte Läufe bei der Nachprüfung herausfallen lassen (0060 Punkt 7 wie bisher) | Unfair: Ein Kind verliert einen echten Platz, weil sich eine Regel geändert hat, nicht weil sein Lauf falsch war. Läufe aus der Ablage alter Stände würden abgelehnt und gelöscht. |
| Alte Läufe mit dem alten Bau prüfen (zweite Prüfseite) | Ein zweites Image, ein zweiter Browser, und jede spätere Änderung bräuchte noch eins. Die Szene kennt die alte Regel mit einer Zeile. |
| Fassung aus `bau` ablesen | `bau` ist nur zur Auskunft und lässt sich nicht ordnen; ein Bau sagt nicht, welche Regel er hatte. |
| Fassung 1 nur bis zu einem Stichtag annehmen | Ein Gerät mit altem Stand reicht Tage später ein; ein Stichtag verwürfe echte Läufe, und Fassung 1 bringt keinen Vorteil (siehe Begründung). |
| Flanke in den Eingabequellen (Tastatur, Touch, Gamepad) | Sechs Stellen statt einer; online und im Nachspielen gäbe es den Zustand „neu gedrückt“ nicht, ohne das Format zu ändern. |
| Alle Bestwege neu lernen | Stunden Rechenzeit je Weg, andere Zeiten und Pokale, und die Maschine ist geteilt. Neu gelernt wird nur, was sich nicht umstellen lässt. |
| Sprung mit „neuem Druck“ auch für Ducken und Treten | Nicht verlangt. Treten hat seine eigene Sperre, Ducken soll man halten können. |

## Konsequenzen

- Ein gehaltener Knopf springt einmal. Für zwei Sprünge hintereinander braucht es dazwischen ein
  Bild ohne Sprung; der Puffer verzeiht, wenn der neue Druck kurz vor der Landung kommt.
- Die Szene kennt beide Regelfassungen, solange Läufe nach Fassung 1 in einer Liste stehen. Eine
  weitere Regeländerung zählt `REGEL` hoch und hängt in `sprungtasteNeu` (oder wo sie wirkt) eine
  Bedingung an.
- Im Archiv von dorf/sammler blieben vor dem Neulernen nur die Zellen, die nach der neuen Regel
  bestätigt waren oder am umgestellten Weg hingen; die anderen starben fast alle schon an derselben
  frühen Stelle, und sie einzeln nachzuprüfen hätte Stunden gekostet.
- Die übrigen Zellen der Lernarchive sind nach der alten Regel gelernt. Der Lerner prüft bei seiner
  nächsten Sitzung nach, was davon noch trägt, und vergisst den Rest (0029); umgestellt sind nur die
  Wege, die die CI spielt.
- Bestwege: siehe Tabelle unten.
- Prüfungen: `werkzeug/sprung-pruefen.mjs` (CI, Level probe): gehalten genau ein Sprung, losgelassen
  und neu gedrückt ein zweiter, vier Bilder vor der Landung gedrückt greift der Puffer, zwölf Bilder
  vorher nicht, Fassung 1 hüpft weiter, die echte Leertaste springt einmal.
  `werkzeug/auswahl-pruefen.mjs`: Ein Finger 1,6 s auf dem Sprungknopf springt einmal.
  `werkzeug/bestenliste-einheit.mjs`: Fassung im Lauf, ohne Feld Fassung 1, unbekannte abgelehnt.
  `werkzeug/bestenliste-pruefen.mjs`, Abschnitt 5b: Der alte Zielweg von probe/durchkommer
  (`probe/regel1-probe-durchkommer.json`, hält Springen über Landungen) wird ohne Feld eingetragen
  und bleibt es nach der Nachprüfung; dieselben Tasten mit `regel: 2` kommen nicht ans Ziel.

### Die Bestwege nach der Umstellung

„Gleich“ heißt: nach Fassung 2 Bild für Bild derselbe Lauf wie vorher nach Fassung 1 (alle
Zwischensummen, Endsumme, Ereignisbuch). „Gleichwertig“ heißt: im selben Bild am Ziel, mit denselben
Punkten, Bällen, Platin und ohne Sturz, aber ab einer Stelle ein, zwei Pixel anders, weil dort ein
Sprung im Steigen losging.

| Weg | Ergebnis |
|---|---|
| probe/durchkommer, wieke/durchkommer, dorf/durchkommer, gallimarkt/durchkommer, hafen/durchkommer, meer/durchkommer | gleich |
| gallimarkt/sammler, meer/sammler | gleich |
| hafen/sammler (ohne Zielweg, Weg zum Bestwert) | gleich, endet wie vorher „fertig“ |
| koop-probe zu zweit | gleich |
| schleuse zu zweit | gleich (verglichen mit der alten Sprungregel und der Blase von heute, so wie die Folge aufgenommen wurde) |
| probe/sammler | gleichwertig: geschafft in 5501 Bildern, 43 Bälle, Platin |
| wieke/sammler | gleichwertig: geschafft in 5541 Bildern, 39 Bälle, Platin |
| dorf/sammler | neu gelernt: Der alte Zielweg kam schon vor dieser Änderung nicht mehr an (seit ein Ball auf einer Klappe nicht mehr über dem Wasser schwebt); umgestellt bis Bild 2700, von dort neu gelernt: geschafft in 5717 Bildern (vorher 6552), 43 Bälle, gefüllt 101 |
