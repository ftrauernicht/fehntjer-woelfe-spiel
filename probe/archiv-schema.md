# Schnittstellen des Lerners

Festgelegt am 18.12.2026, damit mehrere Arbeitsstränge gleichzeitig dagegen
bauen können. Eine Änderung hier betrifft Szene, Lerner, Bericht und Lernkarte
zugleich — darum nur mit Absprache und mit Anpassung aller vier.

## 1. Eingabefolge (`Folge`)

Eingaben **Bild für Bild**, verdichtet zu Abschnitten. Ein Bild = 1/60 s.

```json
[{ "t": "R", "n": 40 }, { "t": "RJ", "n": 12 }, { "t": "", "n": 20 }]
```

| Zeichen | Taste |
|---|---|
| `R` | rechts |
| `L` | links |
| `J` | springen |
| `D` | ducken (hocken) |
| `S` | schießen |

`t` ist die Menge der gedrückten Tasten in beliebiger Reihenfolge, `""` heißt
keine Taste. `n ≥ 1`. In einer wiederholbaren Welt (Gleichlauf-Prüfung grün)
führt dieselbe Folge ab demselben Anfang immer zum selben Zustand.

**Zu zweit** (ADR 0053) stehen die Tasten von Spieler 2 hinter einem Strich:
`"RJ|LS"` heißt Spieler 1 rechts und springen, Spieler 2 links und schießen.
Ohne Strich drückt Spieler 2 nichts; geschrieben wird der Strich nur, wenn
Spieler 2 etwas drückt. Jede Folge für einen Spieler bleibt damit, wie sie war.
Abgespielt wird so eine Folge nur in einer Szene mit zwei Wölfen (`?spieler=2`
oder ein Koop-Level). Den Nachweis für ein Level zu zweit führt
`werkzeug/folge-zuzweit.mjs` (Datei `probe/<level>-zuzweit.json`).

**Sprungregel** (ADR 0082): Seit dem 29.12.2026 springt nur ein neuer Druck.
Eine Folge, die `J` über eine Landung hält, springt danach nicht wieder. Alle
Bestwege und Folgen zu zweit sind auf diese Regel umgestellt
(`werkzeug/sprung-umstellen.mjs`). Die übrigen Zellen eines Archivs sind nach
der alten Regel gelernt; der Lerner prüft sie beim nächsten Gebrauch nach und
vergisst, was nicht mehr trägt. `probe/regel1-probe-durchkommer.json` hebt den
alten Zielweg von probe/durchkommer auf: Er ist der Lauf nach Regelfassung 1,
mit dem `werkzeug/bestenliste-pruefen.mjs` zeigt, dass so ein Lauf eingetragen
bleibt.

**Anfang** eines Laufs ist immer: angekündigte Messung mit `startwert`,
Neustart der Szene, Wolf an `startKachel` eingesetzt, dann **9 Bilder ohne
Taste** (derselbe Vorlauf wie `botLauf`, damit der eingesetzte Wolf aufsetzt).
Bild 1 der Folge ist das erste Bild danach; das Ereignisbuch zählt ab dort.

`startKachel` darf `null` sein: **Levelanfang, wie `create()` ihn stellt** —
nicht eingesetzt, kein Vorlauf, Bild 1 ist das erste Bild nach `create()`.
So beginnt ein Mitschnitt (Taste M), und so beginnt die Folge, die
`mitschnittAlsFolge` daraus macht. Ein Weg mit `startKachel: null` und einer
mit `startKachel: 3` beginnen **nicht** im selben Zustand.

## 2. Ereignis (`Ereignis`)

Die Szene meldet, was passiert ist, mit dem Grund, den sie selbst kennt.

```json
{ "bild": 1834, "x": 154.6, "y": 12.9, "art": "tod", "grund": "gegner" }
```

| `art` | mögliche `grund` |
|---|---|
| `tod` | `wasser` · `loch` · `gegner` (dritte Karte) · `auto` (davorgelaufen, sofort Rot) · `unbekannt` |
| `treffer` | `fuchs` · `keiler` · `ball-flach` · `ball-flanke` · `kugel` · `unbekannt` |
| `steckt` | `wand` · `decke` · `kante` · `unbekannt` |
| `fortschritt` | `rettung` · `ball-getreten` · `ball-verloren` · `pokal` · `ziel` |

`x`, `y` in Kacheln (zwei Nachkommastellen), `bild` ab Laufbeginn. `unbekannt`
ist erlaubt, wird aber im Bericht als Mangel gezählt (Ziel Z3).

## 3. Zelle

Schlüssel als Zeichenkette `"<kachel>|<hoehe>|<boden>"`:

- `kachel` = `floor(x)`
- `hoehe` = `round(y * 2)` (halbe Kacheln)
- `boden` = `b` am Boden, `l` in der Luft

Persona `durchkommer` hängt `|<fuellstufe>` an (seit 18.12.):
`0`–`4` je fünf Bälle im Pokal (`floor(gefuellt / 5)`, höchstens 4), `5` = Tor
offen (`gefuellt >= TOR_BRAUCHT` und `getreten >= TOR_BAELLE`, [ADR 0032](../decisions/0032-das-tor-verlangt-baelle.md)). Beispiel `151|26|b|3`. Grund: Das Stadiontor
geht erst bei `TOR_BRAUCHT` auf; eine Zelle nur nach Ort hielte je Ort den
kürzesten Weg, und der hat fast nichts im Pokal — vor dem Tor stünde ein
Archiv voller Wege, die nicht hindurchkommen. Fünf ist ein Treffer
(`GEGNER_KOSTET`). Gerechnet in `fuellStufe()` (`src/spiel/bot-folge.ts`).

Persona `sammler` hängt `|<baelleGeholt>|<pokaleGeholt>` an. Andere Personas:
nur die drei Teile.

Wer Zellen liest, nimmt die ersten drei Teile für den Ort
(`zelleLesen` in `werkzeug/lern-level.mjs`) und darf den Rest übergehen.

## 4. Archiv (`probe/<level>-archiv-<persona>.json`)

```json
{
  "level": "probe",
  "levelPruefsumme": "a1b2c3d4",
  "persona": "durchkommer",
  "startwert": 7,
  "startKachel": 2,
  "stand": "2026-12-18T14:03:00",
  "laeuft": true,
  "versuche": 1234,
  "zellen": {
    "151|26|b": {
      "folge": [{ "t": "R", "n": 40 }],
      "bilder": 1834,
      "gewaehlt": 7,
      "neuDaraus": 2,
      "gefunden": "2026-12-18T13:10:00",
      "geprueft": "2026-12-18T14:00:00"
    }
  },
  "ereignisse": [
    { "zelle": "154|26|b", "bild": 2010, "x": 154.6, "y": 12.9,
      "art": "tod", "grund": "gegner", "versuch": 811 }
  ],
  "bestwert": { "x": 234.6, "zelle": "234|26|b", "ende": "steckt", "grund": "wand" },
  "veraendert": [
    { "zelle": "17|26|b", "war": "erreicht", "ist": "nicht mehr", "erkannt": "2026-12-18" }
  ],
  "arbeiter": [
    { "port": 9410, "zelle": "151|26|b", "seit": "2026-12-18T14:02:55" }
  ]
}
```

- `startKachel`: Zahl oder `null` (Levelanfang wie `create()`, siehe Abschnitt 1).
  Der Lerner (`werkzeug/lerner.mjs`) beginnt mit `null`.
- `levelPruefsumme`: `levelPruefsumme()` aus `src/logik/level-pruefsumme.ts`
  über die Leveldaten (`src/logik/level-probe.ts`). Weicht
  sie ab, wird das Archiv beim Start **nachgeprüft**, nicht verworfen.
- `ereignisse`: höchstens die letzten 5000; ältere werden je Zelle und Grund
  zu Zählern verdichtet (`ereignisZaehler: { "154|26|b": { "tod:gegner": 31 } }`).
- Das Archiv wird **nach jedem Durchgang** geschrieben (atomar: erst
  `.tmp`, dann umbenennen), damit Lernkarte und Bestlauf-Anzeige jederzeit lesen
  können.

### Erweiterungen durch den Lerner (18.12.)

Was der Lerner zusätzlich schreibt und warum. Leser, die ein Feld nicht
kennen, übergehen es.

**Wege statt Folgen.** Eine Zelle trägt `weg` und `bilder` statt `folge`:
Ihre Folge sind die ersten `bilder` Bilder von Weg `weg`. Die Wege stehen
in `wege`:

```json
"wege": {
  "1":  { "von": null, "ab": 0,   "rest": [{ "t": "", "n": 6 }] },
  "17": { "von": 1,    "ab": 6,   "rest": [{ "t": "R", "n": 40 }, { "t": "RJ", "n": 12 }] }
}
```

Weg = erste `ab` Bilder von Weg `von`, dann `rest`. Ein Weg wird nie
geändert; wird eine Zelle besser erreicht, zeigt sie auf einen neuen.
Geschrieben werden nur Wege, die eine Zelle oder `ziel` (mittelbar) braucht.
Grund: Ausgeschrieben je Zelle waren es nach zwei Minuten 13 MB für 8000
Zellen, als Baum 1,5 MB für 5000. Auflösen: `folgenAufloesen(archiv)` in
`werkzeug/lern-level.mjs` setzt danach `z.folge` wie vorher. Ein Archiv mit
`folge` je Zelle (Beispielarchiv, ältere Stände) bleibt gültig.

**Welcher Weg in der Zelle steht.** Nicht mehr der kürzeste, sondern der
beste: höhere Güte `gefuellt - 5 * karten`, bei gleicher Güte der kürzere.
Für den Durchkommer ist innerhalb einer Füllstufe der Weg mit mehr im Pokal
der bessere; eine Karte wiegt einen Treffer.

**Felder je Zelle** zusätzlich: `x`, `y` (Kacheln, als die Zelle zuletzt
gesetzt wurde), `gefuellt`, `karten` (Gelbe/Rote bis dahin), `versuch`
(Nummer des Versuchs, der sie fand — Suchaufwand in Versuchen statt nur in
Zeit), `grund` (der zuletzt an ihr gemeldete Grund als `art:grund`; danach
gewichtet der Lerner seine Bausteine), `zuletztNeu` (Versuch, in dem aus ihr
zuletzt eine neue Zelle kam), `verbessert` (wann ein besserer Weg kam),
`zufall` (Zustand des Szenen-Zufalls beim Erreichen; fehlt bei Zellen von
vor dem 18.12. mittags und wird beim ersten Nachprüfen nachgetragen).
`geprueft` ist `null`, bis die Folge in einer Sitzung vom Levelanfang
nachgespielt wurde und dort landete.

**`ziel`**: der kürzeste bekannte Weg durchs Stadiontor (`ende` geschafft):
`{ weg, bilder, x, y, zelle, gefuellt, gefunden, versuch, geprueft }`.
`bestwert.ende` ist dann `"ziel"`.

**Ereignisse.** `bild` zählt ab Bild 1 der Folge der Zelle, von der aus
erkundet wurde (der Lerner setzt das Ereignisbuch eines geladenen Standes
fort, `botFolge(..., { buchWeiter: true })`). `zelle` ist die Zelle, in der
der Wolf zuletzt gemeldet wurde. `fortschritt:ball-getreten` und
`fortschritt:ball-verloren` gehen gleich in `ereignisZaehler` — sie kommen in
fast jedem Versuch vor und verdrängten sonst die Tode aus der Liste.

**`veraendert`** je Eintrag zusätzlich: `x`, `y` (die STELLE: wo der Weg
zuerst von der Lage abwich, die beim Finden galt — Ort, Pokal, Karten,
Zufallszustand), `sollX`, `grund` (erstes Ereignis zwischen der letzten
genau gleichen Zelle und der Abweichung, sonst `anderer Weg`), `grundBei`
(`x`, `y`, `bild` dieses Ereignisses), `abweichung` (`zelle`, `bild`,
`letzteGleiche`, `war` und `ist` je mit `x`, `y`, `gefuellt`, `karten`,
`zufall`; `geerbt: true`, wenn der Weg seinen Anfang mit einem Weg teilt,
dessen Abweichung in dieser Sitzung schon erkannt war - dann ist es dieselbe
Stelle, auch wenn die Zellen dazwischen schon aus dem Archiv sind),
`folgend` (wie viele Zellen dieses Weges ungültig wurden und aus
dem Archiv flogen), `sitzung`, `anlass` (`start` = Nachprüfung beim Start,
`rueckkehr` = beim ersten Gebrauch, `zielweg`). `zelle` ist die erste Zelle,
die nicht mehr erreicht wird — oft weit hinter der Stelle, denn ein Ball
mehr im Pokal zeigt sich am Schlüssel erst an der nächsten Füllstufe.
Einträge von vor dem 18.12. mittags haben kein `abweichung`; dort ist `x`
der Ort der ersten ungültigen Zelle.

**`sitzungen`**: je Sitzung `nr`, `beginn`, `ende`, `sekunden`, `arbeiter`,
`ohneArchiv`, `versuche`, `bestBeiBeginn`, `bestBeiEnde`, `verlauf` (jede
Verbesserung des Bestwerts mit Sekunde und Versuch — daraus die A/B-Messung
Z4), `bisX`, `abweichungen` (Kachel → Zahl der nachgespielten Wege, die
dort zuerst von ihrer alten Lage abwichen — auch solche, die trotzdem noch in
ihrer Zelle landen; nur in Sitzungen mit Nachprüfung).

**`stichproben`**: `gut`, `schlecht`, `letzte` — in dieser Sitzung aus einem
geladenen Stand gefundene Zellen, vom Levelanfang am Stück nachgespielt.
Ist eine schlecht, sind Laden und Durchspielen nicht dasselbe, und die
Folgen im Archiv beweisen nichts.

**`arbeiter[].versuche`**: wie viele Versuche dieser Arbeiter schon gemacht hat.

### `botFolge`-Optionen für den Lerner

- `beiZelle(bild, zelle, lage)`: bei jeder gemeldeten Zelle, mitten im Lauf
  (die Schleife schläft noch — nach dem Lauf rechnet das Wecken sofort ein
  Bild nach Browseruhr). Dort sichert der Lerner den Stand.
- `buchWeiter: true`: Ereignisbuch und Steckwächter nicht leeren (sie gehören
  zum geladenen Stand).
- `FolgeLage` trägt `gefuellt` und `torOffen`.

### Seit der Ballpflicht am Tor (19.12.)

- `regeln`: `{torPunkte, torBaelle}`, unter denen das Archiv zuletzt geschrieben wurde.
  Weicht das Spiel davon ab, sagt es der Lerner beim Start. Fehlt das Feld, galt nur Bronze.
- Zellen des Durchkommers tragen `getreten`; beim Sammler steht es im Schlüssel. `null`
  heißt: vor der Ballpflicht gefunden, wird beim nächsten Nachspielen ergänzt.
- `ziel.getreten`: getretene Bälle auf dem Zielweg. Der Durchkommer behält den kürzesten
  Zielweg, der Sammler den mit den meisten Bällen.
- Zellen des Sammlers und `ziel` tragen `baelle`: ein Bit je Zeile in `BAELLE` — WELCHE
  getreten sind, nicht nur wie viele. `null` heißt: älteres Archiv, wird beim nächsten
  Nachspielen ergänzt.
- Dazu `platin` je Zelle: `false`, sobald auf dem Weg ein Ball verloren ging.
- `sammeln` (nur Sammler): `meiste` (Zelle mit den meisten Bällen), `ohneVerlustBis`
  (weiteste Zelle, vor der kein Ball ungetreten liegt; nur aus Zellen mit bekanntem
  `baelle`), `zielFehlt` (auf dem Zielweg liegen geblieben), `jeBall` (je Ball: in wie vielen
  Zellen getreten, in wie vielen liegen gelassen), `zellenBekannt`, `baelleGesamt`, `pokaleGesamt`.

## 5. Lauf online (`fern-lauf`)

Ein Lauf bei „Online zu zweit“ ([ADR 0058](../decisions/0058-online-koop-eingabe-gleichlauf.md))
wird auf beiden Geräten aufgezeichnet, mit den Tasten beider Wölfe und allem, was es braucht,
um ihn nachzuspielen (`aufzeichnung` in `src/logik/fern.ts`, im Entwicklungsbau über
`fernhaken.aufzeichnung()`). Gedacht ist er für die Online-Bestenliste: Sie spielt den Lauf nach,
statt einer gemeldeten Zahl zu glauben.

```json
{
  "art": "fern-lauf", "version": 1,
  "level": "probe", "levelPruefsumme": "…", "spieler": 2,
  "startwert": 1234567, "bau": "0.9.0-3f2a…", "verzoegerung": 4, "platz": 0,
  "ergebnis": {
    "ende": "geschafft", "bilder": 4423, "endPruefsumme": "2dc56de5",
    "pruefsummen": ["…", "…"], "allein": null, "neuSynchronisiert": 0
  },
  "folge": [{ "t": "|R", "n": 9 }, { "t": "R|R", "n": 40 }]
}
```

| Feld | Bedeutung |
|---|---|
| `level`, `levelPruefsumme` | welches Level, und dass beide Geräte dieselben Leveldaten hatten (`levelPruefsumme` aus `src/logik/level-pruefsumme.ts`) |
| `startwert` | der Startwert der angekündigten Messung, vom Gastgeber gewürfelt |
| `bau` | `__SPIEL_BAU__`: Version und SHA-256 über `src/`. Nachspielen nur mit genau diesem Bau |
| `verzoegerung` | D beim Start, die Verzögerung in Bildern; im Lauf folgt jedes Gerät damit der Laufzeit (ADR 0077). Für das Nachspielen ohne Bedeutung |
| `platz` | wer aufgezeichnet hat: 0 Gastgeber (Spieler 1), 1 Gast (Spieler 2) |
| `ergebnis.ende` | `geschafft` (Ziel erreicht) oder `abgebrochen` (neu begonnen, verlassen, Verbindung zu) |
| `ergebnis.bilder`, `endPruefsumme` | so viele Bilder lang, und die Prüfsumme nach dem letzten |
| `ergebnis.pruefsummen` | die Summen alle 60 Bilder wie im Ereignisbuch eines Lerner-Laufs |
| `ergebnis.allein` | `{ ab, platz }`: ab Bild `ab` hat Spieler `platz + 1` nichts mehr gedrückt (Verbindung weg, allein weiter); sonst `null` |
| `ergebnis.neuSynchronisiert` | wie oft der Gast den Stand des Gastgebers geladen hat |
| `folge` | die Tasten beider je Bild als Folge zu zweit (Abschnitt 1, `"RJ\|LS"`) |

**Anfang** ist der Levelanfang wie bei `startKachel: null` (Abschnitt 1): angekündigte Messung
mit `startwert`, Neustart der Szene mit zwei Wölfen, kein Vorlauf. Nachgespielt wird mit
`botFolge(null, folge, { startwert })` in einer Szene mit `?level=<level>&spieler=2`; dann stimmen
Bildzahl, Prüfsummen und Endsumme überein (`werkzeug/fern-pruefen.mjs`, Lauf `probe`).

**Welche gilt:** die des Gastgebers. Beide Aufzeichnungen haben dieselbe `folge`; nur beim Gast
stehen vor einer Neu-Synchronisation die abgewichenen eigenen Summen. Ein Lauf, der allein
weiterging, zählt wie jeder andere: Die Tasten des Gegangenen sind ab `allein.ab` leer.

**In die Bestenliste** kommt die Aufzeichnung als gewöhnlicher Lauf zu zweit: `laufAusFern` in
`src/logik/lauf.ts` macht aus `folge`, `startwert` und `ergebnis.bilder` einen Lauf im festen Takt
([ADR 0060](../decisions/0060-weltweite-bestenliste.md) Punkt 10).
