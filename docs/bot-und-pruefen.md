# Bot, Lerner und Prüfwerkzeuge

Wie das Spiel sich selbst prüft: der lernende Bot, der Entwurfsbericht, die Auflage-Regel und wiederholbares Messen.

## Der Bot, der selbst spielt

Das Spiel kann sich selbst spielen — über dieselben Tasten wie ein Mensch,
angeschlossen an der einzigen Stelle, an der das Spiel nach einer Taste fragt.
Er findet, was keine Standmessung findet: wo man hängenbleibt, wo der
naheliegende Sprung der tödliche ist, was ein Fehlschlag kostet.

Gesteuert wird er über den Messhaken auf der laufenden Seite:

```js
const s = messhaken.scene.getScene("probe");
s.botStarten();                 // zusehen, in Echtzeit
s.botBericht();                 // Tode, Treffer, zäheste Abschnitte

// Eine Stelle so oft anfahren, bis klar ist, wie eng sie ist:
await s.botKampagne({ name: "Kanal 36-41", startKachel: 33, zielKachel: 42,
  versuche: 4, schrauben: [{ haltedauer: 0.1, absprungVor: 0.5 },
                           { haltedauer: 0.2, absprungVor: 0.5 }] });
```

**Gemessen wird im Schnelllauf**, der die Szene selbst Schritt für Schritt
treibt — rund achtmal so schnell wie Echtzeit und unabhängig vom Bildtakt des
Fensters. Echtzeit ist zum Zusehen da. Eine Messung, bei der das Spiel
gedrosselt lief, meldet sich selbst als `MESSUNG UNGÜLTIG`
([ADR 0028](../decisions/0028-der-bot-spielt-selbst.md)).

Was dabei herauskommt, liegt **pro Level** in [`probe/`](../probe/README.md):

```bash
node werkzeug/bot-gedaechtnis.mjs probe lesen
```

**Für Entwurfsfragen taugt der Bot aber nicht.** Wer reagiert, misst sich
selbst: Dieselbe Stelle, an der er 0 % meldete, hat in Wahrheit unbegrenzten
Spielraum. Dafür gibt es den Entwurfsbericht.

## Der Entwurfsbericht — wie eng ist jede Lücke

Nicht „schafft der Bot das Level", sondern **je Lücke eine Zahl**: wie weit
darf man den entscheidenden Tastendruck verschieben, bevor es bricht. Abgespielt
wird eine feste Tastenfolge, der Bot entscheidet nichts.

```bash
node werkzeug/level-bericht.mjs probe              # messen, Fenster sichtbar
node werkzeug/level-bericht.mjs probe 0 320 --kopflos
node werkzeug/vorfuehren.mjs probe                 # in Echtzeit ansehen
```

Das Fenster läuft **sichtbar mit**, damit man sieht, wenn etwas hängt.
Zusätzlich meldet das Werkzeug einen Hänger selbst: eine **Startprobe** vor
jeder Lücke prüft, ob die Figur dort überhaupt vom Fleck kommt, ein
**Zeitwächter** bricht nach 180 s ab und schreibt „keine Aussage" statt stumm
weiterzumahlen, und jede Generation nennt ihre Versuchszahl, jede Lücke ihre
Dauer.

| Spielraum | Urteil |
|---|---|
| unter 60 ms | SEHR ENG — Glückssache, auch für Geübte |
| 60–120 ms | ENG — für Geübte, nicht für Gelegenheitsspieler |
| 120–400 ms | GUT — spürbar, aber fair |
| über 400 ms | LASCH — niemand merkt, dass da eine Hürde war |

Findet eine Generation keine Folge, kommt die nächste mit größerem Vorrat: nur
laufen · ein bis drei Sprünge · erst zurück für Anlauf · anstoßen und aus dem
Stand · und zuletzt **fragen** — ein Modell bekommt Gelände, Spielregeln und die
gescheiterten Versuche und schlägt einen anderen *Ansatz* vor, keinen anderen
Zeitpunkt. Mit `ANTHROPIC_API_KEY` fragt es selbst, sonst legt es die Frage
unter `ausgabe/fragen/` ab.

Ein zweiter Lauf liest die Folgen des ersten aus `probe/<szene>-abschnitte.json`
und probiert sie zuerst. Das spart das Suchen, nicht das Ausmessen — der
Spielraum wird weiterhin vollständig gerastert, sonst stünde dort „geht noch"
ohne Zahl. Der eigentliche Zweck ist ein anderer: Fällt eine Folge durch, die
vorher trug, meldet der Bericht **welche Lücke deine Leveländerung getroffen
hat** und misst sie neu. Mit `--ohne-gedaechtnis` bleibt es aus,
mit `--nicht-speichern` unverändert.

Hilfswerkzeuge: `gelaende-lesen.mjs` (Tritte, Lücken, Höhen), `stand-pruefen.mjs`
(trägt dieser Startpunkt?), `mess-fenster-zu.mjs` (Notbremse für
stehengebliebene Messfenster; mit `--ports 9410-9419` nur die eines Strangs).
Jedes Werkzeug legt sein Browserprofil über `wegwerf-profil.mjs` an
(`wolf-*` im Temp-Ordner) und löscht es, sobald der Browser beendet ist.
Was ein hart beendeter Lauf liegen lässt, räumt der nächste Start weg:
Ordner älter als zwei Stunden, deren Browser nicht mehr läuft. Von Hand:
`node werkzeug/wegwerf-profil.mjs [--minuten 120] [--nur wolf-probe-941] [--zeigen]`.
Wie die Zahlen zustande kommen und welche fünf
Fehler ein Messwerkzeug unglaubwürdig machen, steht in
[wissen/2026-12-16-ein-level-vermessen.md](../wissen/2026-12-16-ein-level-vermessen.md).

## Nichts schwebt — die Auflage-Regel

**Was steht, steht auf etwas** ([ADR 0030](../decisions/0030-was-steht-steht-auf-etwas.md)).
In den Leveldaten (`src/logik/level-probe.ts`) trägt ein Teil, das aufliegt,
keine Höhe — nur sein x (linke Bildkante, in Kacheln) und, wo unter ihm zwei
Ebenen liegen, `"oben"`, `"mitte"` (die zweite von oben) oder `"unten"`. Die Höhe rechnet `levelPlatzieren()` in
`src/logik/auflage.ts`, dieselbe Funktion für Szene und Prüfung.

Jedes Teil hat eine Auflage-Art (`AUFLAGE` in `kunst/vorlage/regeln-kulisse.mjs`,
ohne Eintrag `steht`):

| Auflage | Regel |
|---|---|
| `steht` | mindestens **80 %** der gemessenen Fußspanne liegen auf, höchstens **2 px** Luft — auf Gelände gemessen an der gemalten Narbe, Spalte für Spalte |
| `schwimmt` | Fuß zu mindestens 80 % über Wasser, auf dem Spiegel |
| `steckt` | um `eintauchen.wasser` bzw. `eintauchen.land` eingetaucht (Pfähle, Bülten, Eckfahnen) |
| `frei` | darf schweben — heute nur die Pokale |

Auf Klappe, Kahn und Schranke darf nichts stehen; nur Bälle liegen dort und
fahren mit. Das gilt auch für einen Ball, der angestoßen wurde und auf einem
fahrenden Deck liegen bleibt: Er wird wieder Teil des Decks, wie einer, der dort
von Anfang an lag. Was einen ruhenden Ball hält, muss gerade tragen; eine offene
Klappe hält keinen.

**Prüfen:**

```bash
npm run schweben                            # Bauprobe, ohne Browser, unter 1 s
node werkzeug/auflage-vorab.mjs --alle      # jedes Teil mit Höhe und Unterlage
node werkzeug/auflage-faelle.mjs            # die festen Fälle der Regel, ausführlich
```

Im Entwicklungsbau zeigt die Szene jeden Verstoß als roten Rahmen am Teil und in
der Konsole; `npm run spielen` startet trotzdem, damit man die Stelle sieht.

**Was den Bau anhält:** `npm run spiel:bauen` läuft `kulisse` → `schweben` →
`atlas` → `vite build`. Rot und damit kein Bau bei

- einem Verstoß im Level (Meldung mit Tabelle, Eintrag, x und Grund),
- einer Ausnahme, zu der es keinen Verstoß gibt,
- einem roten festen Fall — dann rechnet die Regel selbst anders als festgelegt,
- fehlendem `ausgabe/atlas/kulisse-teile.json` (Exit 2).

Bekannte Ausnahmen und mitfahrende Bälle stehen in jeder Ausgabe, halten aber
nicht an.

**Ausnahme erklären** — nur, wenn Verschieben im Level nicht geht: in
`AUSNAHMEN` in `src/logik/level-probe.ts` ein Eintrag mit der Tabelle, dem x
**genau** wie in der Tabelle, und dem Grund:

```ts
{ tabelle: "SCHMUCK", x: 14.7, grund: "warum dieser Halm so stehen muss" },
```

**Nach einer Änderung an Kulissenbildern**, `regeln-kulisse.mjs` oder
`kulisse-bauen.mjs` zusätzlich im laufenden Spiel messen — die Bauprobe kennt
nur die Zahlen aus `kulisse-teile.json`, nicht das gerenderte Bild:

```bash
# Spielserver muss laufen; SPIEL_URL zeigt auf ihn (hier der von npm run spielen)
SPIEL_URL=http://localhost:5173/ node werkzeug/schweben-messen.mjs      # jedes gezeichnete Teil gegen die sichtbare Oberfläche
SPIEL_URL=http://localhost:5173/ node werkzeug/mitfahren-pruefen.mjs   # Bälle auf Klappe und Kahn, Wolf auf den Bohlen (CI: Bestweg probe)
SPIEL_URL=http://localhost:5173/ node werkzeug/auflage-abgleich.mjs    # Flächenmodell gegen die Körper der Szene
```

## Wiederholbar messen

Jede Messung beruht darauf, dass dieselben Tasten ab demselben Anfang denselben
Lauf ergeben. Dafür gilt:

- **Messung ankündigen** vor dem Neustart: `szene.messungAnkuendigen(startwert)`.
  Das legt den Zufall fest (ob ein Fuchs flach schießt oder flankt, wohin Bälle
  fliegen) und hält die Browserschleife ab dem Aufbau an — sonst laufen zwischen
  Neustart und Messung Bilder unbestimmter Zahl und Länge.
- **Messläufe takten die Szene selbst** und wecken die Schleife erst am Ende
  wieder (`messlauf`, auch bei einem Fehler).
- **Durchläufe sind verwundbar.** `botLauf` zählt Gegnertreffer wie im Spiel;
  nur Stellenmessungen (`botDrehbuch`, `botSpur`, `botKampagne`) schalten
  Gegner ab, damit die Stelle gemessen wird und nicht der Zufall.

```bash
node werkzeug/gleichlauf-pruefen.mjs probe                 # der gelernte Weg, 3 Läufe, Prüfsumme über die ganze Welt
node werkzeug/gleichlauf-pruefen.mjs probe --start 114     # ab einer Eckfahne, nach Marken
node werkzeug/zeichnen-pruefen.mjs probe                   # dasselbe Spiel mit und ohne Bild? (Der Lerner übt ohne)
node werkzeug/gleichlauf-pruefen.mjs probe --ohne-ankuendigung   # zum Vergleich: ohne Ankündigung
```

Die Prüfung vergleicht alle 60 Bilder eine Prüfsumme über Wolf, Gegner, Bälle,
Kahn, Klappe, Uhr und Zufall und meldet die erste Abweichung. Mehrere Messungen
gleichzeitig brauchen getrennte Debug-Ports (`--port`) und, wenn am Code
gearbeitet wird, einen eigenen Spielserver (`SPIEL_URL=http://localhost:5190/`),
damit kein Neuladen per HMR in eine laufende Messung fährt.

### Gleich in jedem Browser

Für Online-Koop muss auch ein anderer Browser aus denselben Tasten dasselbe Spiel rechnen
([ADR 0050](../decisions/0050-gleich-rechnen-korrekt-gerundet.md)):

```bash
SPIEL_URL=http://localhost:5190/ node werkzeug/gleichlauf-browser.mjs alle --browser chrome,firefox
SPIEL_URL=http://localhost:5190/ node werkzeug/gleich-rechnen-pruefen.mjs --chrome   # oder --firefox, ohne: Node
node werkzeug/gleich-rechnen-pruefen.mjs --regel     # kein Math.sin & Co. im Ablauf (in npm run level:pruefen)
```

`node werkzeug/bildrate-pruefen.mjs` (in `npm run level:pruefen`) rechnet ohne Browser nach, wann
das Spiel die Zeichenstufe senkt: 60 und 120 Hz nie, 40 Bilder je Sekunde nach drei Sekunden,
Pausen und einzelne Ruckler nie ([ADR 0063](../decisions/0063-zeichenstufe-nach-bildrate.md)).

Das erste spielt je Level den Weg aus dem Lerner-Archiv in jedem Browser und vergleicht die
Prüfsummen alle 60 Bilder. Firefox läuft kopflos mit frischem Profil
(`werkzeug/mess-firefox.mjs`). Safari geht von Hand, siehe
[Wissensblatt](../wissen/2026-12-24-gleiches-rechnen.md#wie-man-es-misst).

Mit WebKit und mit Spielständen über Engines hinweg, Playwright außerhalb des Repos
([ADR 0058](../decisions/0058-online-koop-eingabe-gleichlauf.md), Befund C1):

```bash
SPIEL_URL=http://localhost:5194/ PLAYWRIGHT_PFAD=<ordner> node werkzeug/browser-gleich.mjs alle \
  --engines chromium,firefox,webkit,chrome
```

### Online zu zweit: zwei Geräte, ein Spiel

Online rechnet jedes Gerät das ganze Spiel selbst; über den Treff gehen nur die Tasten je Bild
([ADR 0058](../decisions/0058-online-koop-eingabe-gleichlauf.md)). Drei Werkzeuge prüfen das:

```bash
node werkzeug/fern-logik-pruefen.mjs          # ohne Browser, in der CI: zwei Sitzungen, nachgebaute Leitung
(cd treff && npm install) && node werkzeug/treff-pruefen.mjs    # der Treff selbst, ohne Browser, in der CI

# zwei kopflose Chrome gegen einen lokalen Treff; der Spielserver muss eine Treff-Adresse kennen
VITE_TREFF_DIENST=ws://127.0.0.1:8797 npx vite --port 5197 --strictPort
SPIEL_URL=http://localhost:5197/ node werkzeug/fern-pruefen.mjs [--nur schleuse,abriss] [--port 9400]
```

`fern-logik-pruefen.mjs` lässt zwei `Sitzung`en (`src/logik/fern-sitzung.ts`) über eine Leitung
mit Laufzeit, Schwankung, Stau und Abriss reden, nach einer nachgebauten Uhr; statt des Spiels
rechnet ein Spielzeug, das jede vertauschte oder fehlende Taste merkt. Geprüft wird bei 0, 80
und 200 ms, mit erzwungener Abweichung, kurzem und langem Abriss, einem Abriss, den Gerät und
Treff erst nach Sekunden merken, und einem schlafenden Tab; jede Aufzeichnung wird nachgespielt. `treff-pruefen.mjs` startet den Treff im selben Prozess mit vorstellbarer Uhr:
Räume, Plätze, Fristen, Grenzen, Herkunft, keine IP in der Ausgabe.

`fern-pruefen.mjs` startet den Treff (`TREFF_PORT`, 8797) und vor ihm je Browser einen Störer,
der die Leitung verzögert, staut oder abreißt. Die Browser spielen über die Prüfhaken des
Entwicklungsbaus (`globalThis.fernhaken`) feste Folgen, je Gerät die Tasten seines Wolfs:

| Lauf | gestört | grün, wenn |
|---|---|---|
| `freilassen` | 60 ms; Gastgeber als Handy hochkant (390 × 844), Gast als Tablet quer (1180 × 820) | Spieler 2 springt in den ersten Kanal von „probe“, die Blase bringt ihn zu Spieler 1; bei Bild 300 steht er auf beiden Geräten frei neben ihm auf dem Boden, beide Summen gleich |
| `schleuse` | nein, vierfaches Tempo | wie `probe/schleuse-zuzweit.json`: geschafft in Bild 5532, `67de883f`, die Aufzeichnung ist die Folge |
| `langsam` | 200 ms, Schwankung 60, Stau 300 ms alle 2 s | D = 8, wie `probe/koop-probe-zuzweit.json` (Bild 949, `87ea5657`) |
| `abweichung` | 80 ms; beim Gast wird die Uhr um 1e-9 verstellt | der Gastgeber merkt es, schickt den Stand, danach gleich bis zum Ende |
| `abriss` | 80 ms; die Leitung des Gasts reißt 3 s ab | beide warten, der Gast kommt wieder, gleich bis zum Ende |
| `probe` | 60 ms | Spieler 1 spielt den Bestweg aus dem Archiv, Spieler 2 drückt nichts: geschafft in Bild 4423 wie allein; ein frisches Spiel spielt die Aufzeichnung nach und endet gleich |
| `allein` | 40 ms | der Gast geht, der Gastgeber spielt allein weiter |
| `blase`, `blasegast` | 80 ms; 3 s Abriss, dabei kommt beim Gastgeber (beim Gast) Spieler 1 in die Blase | nach dem Wiederverbinden genügt ein Stand, bei Bild 900 sind Summe und Spieler 1 (Blase, Lage) auf beiden Geräten gleich ([ADR 0075](../decisions/0075-blase-und-wiederkommen-online.md)) |

In jedem Lauf haben beide Geräte dieselben Prüfsummen alle 60 Bilder, dieselbe Endsumme und
dieselbe Aufzeichnung. Ohne Treff im Bau gibt es die Prüfhaken nicht.

Wie flüssig es dabei aussieht, misst `fern-fluessig-messen.mjs` (ADR 0077; keine Prüfung, nicht
in der CI). Gleicher Aufbau mit Treff und Störern, die Schleuse zu zweit in echtem Tempo, der
Gast als „Handy“ (844 × 390, dreifache Dichte, vierfach gedrosselt). Jedes gezeichnete Bild wird
mitgeschrieben: Bildzeit, Rechenschritte seit dem letzten Bild, Kamera und beide Wölfe, wie sie
gezeichnet wurden. Daraus Bilder je Sekunde, Streuung der Bildzeit, der Anteil der Bilder ohne
Schritt und mit Doppelschritt, Spielbilder je Sekunde und für Wölfe und Kamera der Ruck
(Abweichung jeder Bewegung von der gleichmäßigen) und der größte Sprung in Bildschirmpixeln.
Läufe `ideal`, `handy`, `wlan`, `mobil`, dazu zum Vergleich `allein` (Wieke) und `lokal`
(Schleuse zu zweit an einem Gerät). `--bilder <ordner>` legt je Lauf 90 Bilder in Folge ab.

### Bestenliste: nachspielen statt glauben

Die weltweite Bestenliste trägt nur ein, was ein Prüf-Arbeiter in kopflosem Chromium nachgespielt
hat ([ADR 0060](../decisions/0060-weltweite-bestenliste.md),
[Messungen](../wissen/2026-12-25-bestenliste-nachspielen.md)). Vier Werkzeuge prüfen das:

```bash
node werkzeug/bestenliste-einheit.mjs        # ohne Browser, in der CI: Format, Urteil, Rangfolge, Namen, Vorab-Werte

# Spielserver mit Prüfseite (Entwicklungsbau genügt) oder --gebaut für ausgabe/pruefen/
SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-pruefen.mjs [--gebaut] [--port 9520]

# Spielserver mit Bestenliste; der Dienst kommt vom Werkzeug selbst (--dienst 8798)
MSYS_NO_PATHCONV=1 ABGLEICH_ZIEL=http://127.0.0.1:8798 VITE_ABGLEICH_DIENST=/api VITE_BESTENLISTE=an \
  npx vite --port 5198 --strictPort
SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-spiel-pruefen.mjs [--port 9540] [--fotos]

# dazu mit Treff (VITE_TREFF_DIENST=ws://127.0.0.1:9560 beim Spielserver, npm ci in treff/)
SPIEL_URL=http://localhost:5198/ node werkzeug/bestenliste-fern-pruefen.mjs [--port 9545] [--treff 9560]
```

`bestenliste-einheit.mjs` prüft Form und Grenzen eines Laufs, das Urteil mit gemessenen
Ergebnissen des Nachspielens, die Rangfolge, die Namen und die Schalter; `fern-lauf` und
`laufAusFern` für alle 32 × 32 Tastenpaare. `bestenliste-pruefen.mjs` startet Dienst
(PGlite im Speicher) und Arbeiter im selben Prozess:

| Abschnitt | grün, wenn |
|---|---|
| echte Läufe | Bestwege (probe allein, Sammler, schleuse zu zweit, ein Lauf online zu zweit, meer im Takt eines Menschen) eingetragen, Pokal, Bälle und Zeit aus dem Nachspielen, nicht vom Gerät |
| Liste | Reihenfolge, Name aus der Wortliste mit Nummer, eigener Platz, keine Profil-ID; der Lauf online zu zweit, von beiden Profilen eingereicht, ist ein Eintrag „A & B“ |
| ein Platz je Profil | der bessere Lauf zählt, der andere „überholt“; derselbe Lauf zweimal ist einer |
| Fälschungen | halbierte Zeit (eingetragen mit der echten), geleerte oder veränderte Tasten, abgeschnitten, verlängert, falsche Leveldaten, verkürzte Bildlängen: nicht eingetragen; kaputte Form gar nicht angenommen |
| Identität, Grenzen | 403, 404, Name nicht aus der Liste, 2 MiB, offene Läufe je Profil, ohne Schalter keine Wege |
| neue Spielfassung | eingetragene Läufe werden nachgeprüft |
| Profil gelöscht, Speicher | Läufe gehen mit; keine Eingaben bei abgelehnten, Aufräumen nach sieben Tagen |
| zu zweit ([ADR 0086](../decisions/0086-zu-zweit-eigener-look-und-paar-in-der-bestenliste.md)) | beide Profile reichen denselben Lauf ein: sofort vorläufig, nur einmal nachgespielt, eigener Eintrag für beide; ein drittes Profil, derselbe Platz zweimal, Gast mit zweitem Profil und falsche Angaben: 400; derselbe Lauf noch einmal ändert nichts; ein schlechterer Lauf desselben Paars wird „überholt“; dasselbe Profil mit anderem Partner steht ein zweites Mal da; „… & Gast“; Profil gelöscht: der Lauf steht nur noch unter dem anderen; Aufräumen |
| Browser kaputt, vorläufig ([ADR 0080](../decisions/0080-pruefer-heilt-und-bestenliste-vorlaeufig.md)) | „Chromium“ bricht beim Start ab (hier Node mit falschen Schaltern, HOME zeigt ins Leere): kein Lauf abgelehnt, Versuche zählen nicht, Selbsttest und `gesund.mjs` melden ungesund samt stderr; die Läufe stehen sofort vorläufig in der Liste (unmögliche Werte nicht, höchstens zwei je Profil, ein Profil einmal); ein hängen gebliebener Lauf kommt mit Rückoff zurück, nie abgelehnt; nach der Heilung eingetragen mit den nachgespielten Werten, die Fälschung verschwindet; eine Frist, die ein gesunder Browser sprengt, bleibt eine Ablehnung |

`bestenliste-spiel-pruefen.mjs` spielt im echten Spiel: Kachel, Zustand „aus“ ohne Netz,
Elternschranke, Schalter; 1500 Bilder mit unregelmäßigen Bildlängen werden mitgeschrieben und auf
der Prüfseite bitgleich nachgespielt; ein ganzer Lauf geht durchs Tor, in die Ablage, an den Dienst,
durch den Arbeiter und in die Liste, vorher (Arbeiter kurz aus) vorläufig mit Sanduhr und dem Satz
„Deine Zeit steht schon drin und wird noch geprüft.“, danach bestätigt ohne Sanduhr; eine gemischte
Liste ordnet bestätigte und vorläufige Einträge ein; die Liste „zu zweit“ zeigt Paare mit beiden
Namen, „… & Gast“ und den eigenen Paar-Eintrag hervorgehoben; Liste mit Tasten bedienen; über ein Level nur zu zweit
blättern und zurück, danach wieder „Allein“ mit dem eigenen Platz. `bestenliste-fern-pruefen.mjs`
spielt den Bestweg von probe online zu zweit: Beide Geräte legen denselben Lauf ab, jedes mit
seinem Platz (Spieler 1 oder 2), die Prüfseite erkennt ihn an.

### Spielstand: zurückkehren statt nachspielen

`szene.standSichern()` liefert die ganze Welt als reines JSON (Wolf, Gegner,
Bälle samt der zur Laufzeit erzeugten, feste Körper, Zähler, Zufall,
Ereignisbuch, Zeitgeber, Kamera), `szene.standLaden(stand)` setzt sie wieder
ein — in dieselbe oder in eine frisch gestartete Szene. Was dazugehört und
warum, steht in `src/spiel/spielstand.ts`. Bekommt die Szene ein neues Feld,
das dort nicht eingeordnet ist, **verweigert `standSichern` den Dienst** und
nennt es: Ein vergessenes Feld soll auffallen, nicht still einen anderen Lauf
ergeben.

```bash
node werkzeug/stand-treue.mjs --bilder 24000         # sichern, laden, gleiche Tasten: gleiche Welt?
node werkzeug/stand-treue.mjs --vergessen letzteRettung --ohne-zeit   # Gegenprobe: muss ROT werden
node werkzeug/stand-treue.mjs --folge probe/probe-archiv-durchkommer.json --ohne-zeit
#   Tasten = Zielweg des Lerners statt der Fahrregel: deckt das ganze Level ab,
#   auch wenn die Regel nach einer Levelaenderung irgendwo ertrinkt.
```

Geprüft wird nicht nur die Prüfsumme, sondern auch das Ereignisbuch und der
volle Stand 120 Bilder nach dem Laden — die Gegenprobe zeigt, dass ein
vergessener Haltezeit- oder Bildzähler **nur** dort auffällt. Laden kostet
rund 3 ms, Abspielen bis Kachel 250 rund 1 s in enger Schleife und über 40 s
so, wie `botLauf` taktet (`setTimeout` je Bild).

Gegnerbälle eines besiegten Gegners schrumpfen im Spieltakt, nicht mit einem
Phaser-Tween: Tweens rechnen mit der Wanduhr (`Date.now`) und sind im
Schnelllauf weder wiederholbar noch sicherbar.

### Eingabefolgen und Mitschnitt

- **`szene.botFolge(startKachel, folge, optionen)`** spielt eine Folge nach
  [`probe/archiv-schema.md`](../probe/archiv-schema.md) (`[{t:"RJ", n:12}, …]`) Bild für
  Bild mit festen 1/60 s, nach demselben Vorlauf wie `botLauf` (9 Bilder ohne Taste
  nach dem Einsetzen), meldet alle 6 Bilder die Zelle und gibt das Ereignisbuch ab
  Bild 1 zurück. Mit `startwert` in den Optionen kündigt es selbst an und startet
  neu; `startKachel: null` heißt: nicht einsetzen, kein Vorlauf (Levelanfang, wie
  `create()` ihn stellt). Weitere Optionen: `pruefAlle`, `nachEnde`,
  `echtzeit`/`tempo` (auch als Funktion, unter 1 Zeitlupe), `echtzeitAb` (bis dahin
  ungezeichnet vorspulen), `halt` (Abbruch, Ende `abgebrochen`), `verwundbar`,
  `abbrechenBeiTod`, `spur`, `vorlauf`.
  Logik in `src/spiel/bot-folge.ts`, ohne Phaser — der Lerner kann `zelleVon` &
  Co. direkt aus Node laden.
- **Der Mitschnitt** (Taste M) schreibt je Bild die Tasten **und die tatsächliche
  Bildlänge** mit, dazu Startwert, Physikrest und `levelPruefsumme`
  (`src/logik/level-pruefsumme.ts`). Ein Mensch spielt mit ungleich langen Bildern;
  dieselben Tasten mit festen 1/60 s wären ein anderer Lauf.
  Das Ereignisbuch am Ende kommt mit (wo du gestorben bist, getroffen wurdest).
  `mitschnittAbspielen(daten)` spielt bitgenau nach, samt Ereignisbuch, `mitschnittAlsFolge(daten)` macht
  daraus eine Folge mit festen Bildern als Startgerüst für den Lerner — und misst, ab
  wann sie dem Original davonläuft (gemessen nach 1–6 s, Toleranz 0,25 Kacheln).
- **Zu zweit** steht in einer Folge vor den Tasten von Spieler 2 ein Strich (`"RJ|LS"`); ohne
  Strich drückt Spieler 2 nichts. Der Mitschnitt schreibt zu zweit beide mit (`start.spieler: 2`).
  `szene.botRegie(waehle, bilder)` fragt je Bild eine Funktion nach den Tasten und gibt die
  gespielte Folge zurück. Darauf baut `werkzeug/folge-zuzweit.mjs` (siehe „Was nur zu zweit geht“).

```bash
node werkzeug/folge-pruefen.mjs        # jede Taste wirkt; 4x dieselbe Folge, 3x mit Füchsen
node werkzeug/rueckstoss-pruefen.mjs   # Level 1, erstes Ufer: Treffer stößt nicht ins Wasser (CI, ADR 0073)
node werkzeug/sprung-pruefen.mjs       # gehalten ein Sprung, neu gedrückt der nächste, Puffer (CI, ADR 0082)
node werkzeug/mitschnitt-pruefen.mjs   # echte Tastendrücke, freie Schleife, Wiedergabe = Aufnahme
node werkzeug/mitschnitt-pruefen.mjs --zuzweit   # dasselbe mit zwei Spielern an einer Tastatur
```

**Wache gegen Tweens.** Phasers `TweenManager` rechnet mit der Wanduhr (`Date.now()`),
nicht mit der Bildlänge (siehe oben). Folge und Mitschnitt melden in `warnungen`, wenn
während eines Laufs ein Tween lief — heute läuft im Spiel keiner, ein neuer fiele so auf.

### Der Lerner: zurückkehren, erkunden, merken

`werkzeug/lerner.mjs` sucht wie Go-Explore: ein **Archiv aus Zellen** (Ort, Höhe,
Boden — beim Durchkommer dazu die **Füllstufe** des Pokals, sonst stünde er vor dem
geschlossenen Stadiontor), aus dem er eine Zelle wählt, ihren **Spielstand lädt**
und von dort 30–120 Bilder aus **Bausteinen** probiert (laufen, warten, kurz/lang
springen, Absprung verschieben, ducken, Anlauf nehmen, schießen …) — gewichtet nach
dem Grund, den die Szene dort zuletzt gemeldet hat. Der Wolf ist dabei verwundbar.
Gesprungen wird nur bei einem neuen Druck ([ADR 0082](../decisions/0082-sprung-nur-bei-neuem-druck.md)):
Eine Folge, die Springen über eine Landung hinaus hält, springt danach nicht wieder. Jeder
Sprung-Baustein lässt am Ende los. Wege aus der Zeit davor stellt `werkzeug/sprung-umstellen.mjs`
um (ein Bild los oder neu gedrückt vor jedem Sprung, der aus gehaltener Taste kam), und beweist
mit Zwischensummen, dass es dasselbe Spiel bleibt.

```bash
# Spielserver eines Strangs: npx vite --port 5191 --strictPort
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --minuten 10   # lernt, 3 Arbeiter (--arbeiter: höchstens halbe Threads minus 2)
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --bestweg 3    # Zielweg 3x vom Levelanfang
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --nur-pruefen  # jede Zelle nachspielen
SPIEL_URL=http://localhost:5191/ node werkzeug/lerner.mjs --vergessen-ab 325   # Level ab dort umgebaut
node werkzeug/lernkarte.mjs        # zusehen: http://localhost:5199/
node werkzeug/lern-bericht.mjs probe   # probe/probe-erkenntnisse.md
```

- **Das Archiv** `probe/probe-archiv-durchkommer.json` bleibt über Sitzungen und
  wird alle zwei Sekunden geschrieben (`laeuft`, Arbeiter, Versuche — die Lernkarte
  zeigt, wenn es steht). Es enthält **Folgen, keine Spielstände**: Ein Stand ist an
  den Bau gebunden; die Folge ist der Beweis. Beim Start und beim ersten Gebrauch
  einer Zelle wird ihre Folge vom Levelanfang nachgespielt — landet sie woanders,
  steht die **erste Abweichung** in `veraendert`, und alles dahinter auf diesem Weg
  fliegt aus dem Archiv und wird neu erschlossen.
- **Stichprobe** jede Minute: eine geladen gefundene Zelle am Stück nachspielen.
  Nur wenn das stimmt, beweisen die Folgen etwas.
- Sanft anhalten: Datei `probe/probe-archiv-durchkommer.json.halt` anlegen
  (Strg+C beendet sofort; geschrieben ist dann der Stand von vor höchstens 2 s).
  Der Lerner verbraucht die Datei und löscht sie. Solange er läuft, liegt daneben
  `….json.lauf` mit seiner pid — ein zweiter Lerner auf dasselbe Archiv startet
  dann nicht (Code 4).
- Schema und alle Erweiterungen: [`probe/archiv-schema.md`](../probe/archiv-schema.md).

### Das Debug-Menü

Den Lerner aus dem laufenden Spiel starten, ihm zusehen und seine Wege im Spiel
abspielen — **nur im Entwicklungsbau** (`npm run spielen` oder `npx vite`); im
gebauten Spiel gibt es weder Menü noch Schnittstelle
([ADR 0031](../decisions/0031-debug-menue-im-spiel.md)).

| Taste | |
|---|---|
| **F2** | Menü auf / zu. Solange es offen ist, gehen keine Tasten ins Spiel |
| **F3** oder **^** | Debugzeilen oben links an / aus, zuerst aus (^ ist die Taste links der 1; gemerkt über den Neustart, nicht im Spielstand) |
| **Esc** | einen Bot-Lauf im Spiel anhalten |

Das Menü gilt dem Level, das im Spiel läuft. Für ein anderes erst dorthin wechseln.

Oben die **Lernkarte** (dieselbe wie `lernkarte.mjs`, eingebettet): Level als Streifen,
Zellen, Ereignisse, Bestwert, Arbeiter. Ein Klick ohne Ziehen wählt die Stelle für
„Lauf ab hier". Darunter vier Spalten:

- **Lerner starten** — Persona, *Aus Archiv weiterlernen* oder *Frisch anfangen*,
  Arbeiter 1–3, Minuten (0 = ohne Grenze), Startwert (gilt nur frisch — ein Archiv
  bringt seinen mit), *bis geschafft*, *Arbeiter sichtbar* (Chrome-Fenster),
  *nur nachprüfen* (nach einer Leveländerung), erster Debug-Port (Standard 9490).
  **Frisch schreibt in eine eigene Datei** `probe/<level>-archiv-<persona>-frisch.json`
  (in `.gitignore`) und überschreibt nur einen früheren Frisch-Lauf, nie das
  gewachsene Archiv. *Anhalten* legt die Halt-Datei an; der Lerner beendet seine
  Runde, schreibt das Archiv mit `laeuft: false` und schließt seine Chromes. Wirkt
  das nach 90 s nicht, wird der Prozessbaum beendet und das Archiv auf
  `laeuft: false` gesetzt (Stand des letzten Zwei-Sekunden-Schreibens).
  Es läuft immer nur ein Lerner; einer aus dem Terminal wird erkannt
  (Sperrdatei oder frisch geschriebenes `laeuft: true`) und kann von hier
  angehalten werden.
- **Stand** — Bestwert, durchs Stadiontor ja/nein, Pokal des Bestwegs gegen die
  Torgrenze, Versuche, Zellen, „Stand vor N s", Arbeiter mit Zelle und Dauer. Eine
  rote Warnung erscheint, wenn der Lerner läuft, das Archiv sich aber über 60 s
  nicht geändert hat (dann mit seiner letzten Ausgabezeile), oder wenn ein Archiv
  „läuft" sagt, aber niemand mehr schreibt.
- **Letzte Ereignisse** (mit Grund) und die **Ausgabe des Lerners**.
- **Im Spiel ansehen** — Tempo 0,5× / 1× / 2× / 4× (auch während des Laufs),
  *Bestlauf ansehen* (Zielweg, sonst der Weg zum Bestwert, vom Levelanfang),
  *Neueste Entdeckung ansehen* (Weg zur zuletzt gefundenen Zelle), *Lauf ab hier*
  (Weg zur gewählten Zelle; bis 3 s davor vorgespult, danach gehört die Tastatur
  dir — dort weiterspielen). Das Menü geht dabei zu, oben rechts zeigt eine
  Plakette „Bot spielt" mit Tempo und Stopp. Dazu der **Mitschnitt** (wie Taste M)
  starten/beenden und den letzten abspielen.

Die Schnittstelle (`werkzeug/debug-schnittstelle.mjs`, nur von diesem Rechner,
Starten/Anhalten nur als JSON ohne fremden Origin):

```text
GET  /__debug/lerner/stand?level=&persona=&quelle=archiv|frisch
POST /__debug/lerner/start   {level, persona, quelle, arbeiter, minuten, startwert, bisGeschafft, sichtbar, nurPruefen, port}
POST /__debug/lerner/stop    {level, persona, quelle}
GET  /__debug/lerner/weg?level=&persona=&quelle=&art=best|neueste|zelle[&zelle=|&x=]
GET  /__debug/lernkarte/?level=&persona=&quelle=&eingebettet=1
```

Zum Ausprobieren ohne das echte Archiv: `DEBUG_ARCHIV_ORDNER=<ordner mit einer Kopie>`
und `DEBUG_LERNER_PORT=<erster Port>` beim Start von Vite setzen.

### Wie eng ist es für einen Menschen?

Der Lerner drückt aufs Bild genau. `werkzeug/spielraum.mjs` fragt an jeder Stelle
des Berichts (Kanal, Steg, Kante, Gegnerhäufung) und an mehreren Lösungen des
Archivs (Zielweg plus die drei häufigsten), wie viel Ungenauigkeit sie verträgt:

- **Fenster:** Jedes Ereignis der Passage (Druck und Loslassen von Springen,
  Ducken, Schießen; jeder Richtungswechsel) wird allein um ±1…±12 Bilder
  verschoben. Das zusammenhängende Stück um 0 in ms, mit den Schwellen des
  Lückenberichts; das engste Ereignis ist das Fenster der Lösung. LASCH heißt
  „mindestens 400 ms".
- **Ungenauigkeit:** alle Ereignisse zugleich, normalverteilt, 200-mal je Persona
  mit fester Saat. σ = 2 Bilder (Erwachsener) und 4 Bilder (Kind) sind
  **Annahmen**, nicht gemessen (`--personen erwachsen:2,kind:4`).
- **Geglättet:** jede Lösung zusätzlich ohne die Tasten, die sie nicht braucht
  (Anhalten, kurzes Links, Schüsse ins Leere …) — der Lerner drückt sie, ein
  Mensch nicht, und im Modell wiegen sie schwer.
- **Methodenprobe:** die feste Folge des Lückenberichts, mit derselben Messung,
  dazu ein Nachbau seiner eigenen Rechnung. Sie muss dieselbe Kategorie ergeben,
  sonst misst A6 etwas anderes (`--nur-probe` rechnet nur sie neu, ~1 min).

```bash
# Spielserver eines Strangs: npx vite --port 5193 --strictPort
node werkzeug/spielraum.mjs --url http://localhost:5193/          # alles, 3 Chromes, ~25 min
node werkzeug/spielraum.mjs --url http://localhost:5193/ --nur-ziel --stellen kanal-214-232
node werkzeug/lern-bericht.mjs probe   # Spalte "Spielraum: Mensch (Lückenbericht)"
```

Gespielt wird aus Spielständen: Jeder Weg einmal vom Levelanfang, dann ein Stand
kurz vor der Stelle, und jede Variante lädt ihn. Vorher muss die unveränderte
Passage aus dem Stand im selben Bild ankommen wie am Stück. Ergebnis:
`probe/probe-spielraum.json`.

**Was das Modell nicht kann:** Der Mensch darin drückt blind nach der Uhr. Wer
einen Sprung verpatzt, gleicht beim nächsten nicht aus; solange er „rechts" hält,
ist das gleichgültig, bei Anhalten und Wenden unterschätzt es ihn. Die σ prüft erst
ein Mitschnitt (Taste M). Und gemessen werden Lösungen des Lerners — gibt es einen
bequemeren Weg, den er nicht kennt, kennt ihn auch diese Messung nicht.
