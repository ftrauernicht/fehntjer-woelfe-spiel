# Fragen für das Bonus-Quiz

Nach einem Level kann ein Kind freiwillig fünf Fragen beantworten und bekommt dafür
Bonuspunkte für den Fanshop. Die Fragen zum Fußball sind handgeschrieben und liegen als
Daten in [`src/daten/quiz/fussball.json`](../src/daten/quiz/fussball.json). Neue Fragen
oder neue Fächer sind neue Einträge, kein neuer Code.

Stand 30.12.2026: erster Entwurf mit 229 Fragen, alle noch nicht freigegeben.

| Thema | Inhalt | Fragen |
|---|---|---|
| `jugend` | Meine Jugend: Spielformen und Regeln von G-, F-, E- und D-Jugend | 101 |
| `regeln` | Ecke, Einwurf, Elfmeter, Abseits, Karten, Positionen, Ausrüstung | 58 |
| `wm` | Deutschland und Weltmeisterschaften, Männer und Frauen | 47 |
| `heimat` | Großefehn, Aurich, Ostfriesland, Verein und Fußballkreis | 23 |

## Ein Eintrag

```json
{
  "id": "fb-jugend-003",
  "fach": "fussball",
  "thema": "jugend",
  "jugend": ["G"],
  "klassen": [0, 0],
  "frage": "Wie viele Tore stehen beim Bambini-Spiel?",
  "richtig": "Vier kleine Tore",
  "falsch": ["Zwei große Tore", "Ein Tor"],
  "erklaerung": "Es gibt vier Minitore. Jedes Team greift zwei Tore an.",
  "bild": "bild-vier-minitore",
  "quelle": "https://www.nfv.de/…/3_gegen_3_NFV-Rahmenrichtlinien_Kinderfu%C3%9Fball_26-27.pdf",
  "geprueft": "2026-12-30",
  "ablauf": "2027-07-31",
  "freigabe": "offen"
}
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `id` | ja | `fb-<thema>-NNN`. Nie wieder ändern, sie steht später in der Lernkartei der Profile |
| `fach` | ja | `fussball`. Weitere Fächer bekommen eigene Dateien |
| `thema` | ja | `jugend`, `regeln`, `wm` oder `heimat` |
| `jugend` | nur bei `jugend` | Liste aus `G`, `F`, `E`, `D`: für wen die Frage gilt |
| `klassen` | ja | `[kleinste, größte]`. Vorschule ist 0, Klasse 5 bis 6 ist 5. G passt zu 0, F zu 1–2, E zu 3–4, D zu 5 |
| `frage` | ja | eine Zeile, höchstens 100 Zeichen, endet mit `?` oder `…` |
| `richtig` | ja | genau eine richtige Antwort, höchstens 50 Zeichen |
| `falsch` | ja | genau zwei falsche Antworten, plausibel, keine Scherze |
| `erklaerung` | ja | ein kurzer Satz für „So geht's:“, höchstens 160 Zeichen |
| `bild` | nein | Vorschlag für ein Bild als Schlüssel, z. B. `bild-eckfahne`. Die Bilder gibt es noch nicht |
| `quelle` | ja | https-Adresse, die die Aussage trägt |
| `geprueft` | ja | Datum, an dem die Quelle gelesen wurde |
| `ablauf` | nein | ab diesem Datum muss die Frage neu gegen die Quelle geprüft werden |
| `freigabe` | ja | `offen` oder `frei`. Nur `frei` darf ins Spiel. Das Spiel nimmt auch `ja` (so hieß es im Plan) als freigegeben und `nein` als abgelehnt; geschrieben wird `frei` ([ADR 0087](../decisions/0087-bonus-quiz-nach-dem-level.md)) |

`node werkzeug/fussball-fragen-pruefen.mjs` prüft das alles, dazu eindeutige IDs, keine
doppelten Antworten, keine gleiche Frage zweimal und den Hausstil (keine Klammern,
keine Gedankenstriche). Die CI lässt die Prüfung bei jedem Push laufen.

## Woher eine Frage kommt

- **Jede Aussage hat eine Quelle, die selbst geöffnet und gelesen wurde.** Was sich nicht
  belegen lässt, kommt nicht in den Katalog. Aus dem Gedächtnis wird nichts eingetragen.
- **Kinderfußball nach dem NFV.** Wo DFB und NFV voneinander abweichen, gilt die
  NFV-Jugendordnung mit Anhang 1 und 2 und den NFV-Rahmenrichtlinien der Saison. Welche
  Abweichungen es gibt, steht in
  [`wissen/2026-12-30-kinderfussball-und-quizfragen.md`](../wissen/2026-12-30-kinderfussball-und-quizfragen.md).
- **Regeln nach dem DFB-Regelheft** der laufenden Saison.
- **Zeitgebundenes bekommt ein `ablauf`.** Die Spielformen der Jugend ändern sich von
  Saison zu Saison; diese Fragen laufen zum 31.07.2027 ab und werden dann gegen die neue
  Fassung geprüft. Historisches wie WM-Titel läuft nicht ab.
- **WM:** nur Feststehendes. Keine Kader, keine Transfers, Spielernamen nur, wo sie
  Geschichte sind (Kapitäne und Trainer der Weltmeister).
- **Heimat:** keine Firmennamen, keine Privatpersonen, nie Jugendspieler, keine echten
  Nachbarvereine. Fragen zum SV Großefehn brauchen zusätzlich die Freigabe des Vereins.

## Freigabe

1. Neue Fragen kommen mit `"freigabe": "offen"` in den Katalog.
2. Der Betreiber sieht sie auf einer Prüfseite, getrennt nach den vier Themen, mit
   Antworten, Erklärung, Klasse und Quelle, und wählt je Frage freigeben, ablehnen oder
   ändern, dazu eine Anmerkung. Die Entscheidungen liegen in der Sammlung
   `entscheidungen`, ein Eintrag je Frage-ID: `{ "wahl": "ja" | "nein" | "aendern", "text": "…" }`.
   Die Seite kann sie auch als JSON kopieren.
3. Freigegebene Fragen bekommen `"freigabe": "frei"`. Abgelehnte werden gelöscht, ihre ID
   wird nicht neu vergeben. Zu ändernde werden überarbeitet und kommen erneut zur Prüfung.
4. Fragen zum Verein bekommen `frei` erst, wenn auch der Verein zugestimmt hat.
