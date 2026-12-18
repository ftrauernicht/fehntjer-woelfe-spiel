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
| `tod` | `wasser` · `loch` · `gegner` (dritte Karte) · `unbekannt` |
| `treffer` | `fuchs` · `keiler` · `ball-flach` · `ball-flanke` · `unbekannt` |
| `steckt` | `wand` · `decke` · `kante` · `unbekannt` |
| `fortschritt` | `rettung` · `ball-getreten` · `ball-verloren` · `pokal` · `ziel` |

`x`, `y` in Kacheln (zwei Nachkommastellen), `bild` ab Laufbeginn. `unbekannt`
ist erlaubt, wird aber im Bericht als Mangel gezählt (Ziel Z3).

## 3. Zelle

Schlüssel als Zeichenkette `"<kachel>|<hoehe>|<boden>"`:

- `kachel` = `floor(x)`
- `hoehe` = `round(y * 2)` (halbe Kacheln)
- `boden` = `b` am Boden, `l` in der Luft

Persona `sammler` hängt `|<baelleGeholt>|<pokaleGeholt>` an.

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
- `levelPruefsumme`: `levelPruefsumme()` aus `src/logik/level-pruefsumme.ts`
  über die Leveldaten (`src/logik/level-probe.ts`). Weicht
  sie ab, wird das Archiv beim Start **nachgeprüft**, nicht verworfen.
- `ereignisse`: höchstens die letzten 5000; ältere werden je Zelle und Grund
  zu Zählern verdichtet (`ereignisZaehler: { "154|26|b": { "tod:gegner": 31 } }`).
- Das Archiv wird **nach jedem Durchgang** geschrieben (atomar: erst
  `.tmp`, dann umbenennen), damit Lernkarte und Bestlauf-Anzeige jederzeit lesen
  können.
