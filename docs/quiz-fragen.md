# Fragen für das Bonus-Quiz

Nach einem Level kann ein Kind freiwillig fünf Fragen beantworten und bekommt dafür
Bonuspunkte für den Fanshop. Die Fragen zum Fußball sind handgeschrieben und liegen als
Daten in [`src/daten/quiz/fussball.json`](../src/daten/quiz/fussball.json). Neue Fragen
oder neue Fächer sind neue Einträge, kein neuer Code.

Stand 30.12.2026: 192 Fragen, überarbeitet nach einer Prüfung durch zwei Personas (siehe unten),
170 davon freigegeben (Meine Jugend, Regeln, Deutschland und WM). Die 22 Fragen zu
Großefehn und Ostfriesland bleiben offen, bis der Verein sie freigibt.

| Thema | Inhalt | Fragen |
|---|---|---|
| `jugend` | Meine Jugend: Spielformen und Regeln von F- und E-Jugend, dazu was in der D unabhängig von der Spielform gilt | 73 |
| `regeln` | Ecke, Einwurf, Elfmeter, Abseits, Karten, Positionen, Ausrüstung | 54 |
| `wm` | Deutschland und Weltmeisterschaften, Männer und Frauen | 43 |
| `heimat` | Großefehn, Aurich, Ostfriesland, Verein und Fußballkreis | 22 |

In „Meine Jugend“ gelten 59 Fragen für die F-Jugend, 38 für die E-Jugend und 8 für die D-Jugend
(eine Frage kann für mehrere gelten).

**Vorschule und G-Jugend bekommen nur Mathe** (Betreiber, 30.12.2026). Der Katalog hat darum keine
Frage mit `klassen` unter 1 und kein `G` in `jugend`, und das Spiel stellt Kindern in der Vorschule
oder mit festgelegter G-Jugend keine Fußballfrage ([ADR 0087](../decisions/0087-bonus-quiz-nach-dem-level.md),
Nachtrag).

## Ein Eintrag

```json
{
  "id": "fb-jugend-003",
  "fach": "fussball",
  "thema": "jugend",
  "jugend": ["F"],
  "klassen": [1, 2],
  "frage": "Wie viele Tore stehen beim 3 gegen 3?",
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
| `jugend` | nur bei `jugend` | Liste aus `F`, `E`, `D`: für wen die Frage gilt. `G` kennt das Schema noch, die Prüfung lehnt es ab |
| `klassen` | ja | `[kleinste, größte]`, im Fußball von 1 bis 5. Klasse 5 bis 6 ist 5. F passt zu 1–2, E zu 3–4, D zu 5 |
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
keine Gedankenstriche) und dass keine Frage für Vorschule oder G-Jugend gedacht ist. Die CI lässt
die Prüfung bei jedem Push laufen.

## Woher eine Frage kommt

- **Jede Aussage hat eine Quelle, die selbst geöffnet und gelesen wurde.** Was sich nicht
  belegen lässt, kommt nicht in den Katalog. Aus dem Gedächtnis wird nichts eingetragen.
- **Kinderfußball nach dem NFV.** Wo DFB und NFV voneinander abweichen, gilt die
  NFV-Jugendordnung mit Anhang 1 und 2 und den NFV-Rahmenrichtlinien der Saison. Welche
  Abweichungen es gibt, steht in
  [`wissen/2026-12-30-kinderfussball-und-quizfragen.md`](../wissen/2026-12-30-kinderfussball-und-quizfragen.md).
- **Regeln nach dem DFB-Regelheft** der laufenden Saison.
- **Jugend wie im Kreis Ostfriesland.** Die F-Jugend spielt hier 3+1 und Funino, also 3 gegen 3 auf
  vier Minitore ohne Torwart. Das 4+1 der F war eine Ausnahme und kommt nicht mehr vor. Wie die
  D-Jugend hier spielt, steht noch nicht fest: Fragen, die von ihrer Spielform abhängen (Spielerzahl,
  Feld, Abseits, Pilot 6+1, Modus), gibt es nicht, nur solche, die in jeder Form gelten.
- **Kinderwissen, kein Trainerwissen.** Gefragt wird, was ein Kind auf dem Platz erlebt und braucht.
  Feldmaße, Teamgrößen, Ballgewichte und Turnierorganisation gehören den Trainern.
- **Sprache wie auf dem Platz.** Elfmeter, Sechzehner, Mittelkreis, Eindribbeln, Spielfest. Steht in
  der Quelle ein anderes Wort, nennt die Erklärung beide. Ein Fachwort, das Kinder nicht kennen, wird
  in der Frage oder Erklärung eingeführt, etwa der Penalty beim 3 gegen 3.
- **Keine Meter, Gramm oder Zentimeter als Antwort.** Kinder können Maße nicht einschätzen. Die Zahl
  darf in der Erklärung stehen. Einzige Ausnahme ist der Elfmeterpunkt, dessen Name die Zahl schon sagt.
- **Kurz und ohne Falle.** Kurze Sätze, eine richtige und zwei plausible falsche Antworten, keine
  Frage, die die Antwort einer anderen verrät.
- **Zeitgebundenes bekommt ein `ablauf`.** Die Spielformen der Jugend ändern sich von
  Saison zu Saison; diese Fragen laufen zum 31.07.2027 ab und werden dann gegen die neue
  Fassung geprüft. Historisches wie WM-Titel läuft nicht ab.
- **WM:** nur Feststehendes. Keine Kader, keine Transfers, Spielernamen nur, wo sie
  Geschichte sind (Kapitäne und Trainer der Weltmeister).
- **Heimat:** keine Firmennamen, keine Privatpersonen, nie Jugendspieler, keine echten
  Nachbarvereine. Fragen zum SV Großefehn brauchen zusätzlich die Freigabe des Vereins.

## Prüfung mit Personas

Bevor der Betreiber prüft, gehen die Fragen durch zwei Personas. Das sind gespielte Rollen, keine
echten Menschen; sie finden Schwachstellen, sie entscheiden nichts.

- **Ein F-Jugend-Trainer** bewertet jede Frage: fachlich richtig, für das Kind beantwortbar, nützlich
  auf dem Platz, und behalten, ändern oder streichen mit Begründung und Vorschlag.
- **Ein Kind von acht Jahren aus der F-Jugend** beantwortet die Fragen für seine Altersklasse blind,
  sagt, wie sicher es ist, was es nicht verstanden hat und was Spaß macht.

Beide ersetzen keine Quelle und keine Freigabe. Ein Vorschlag der Personas kommt nur in den
Katalog, wenn eine selbst gelesene Quelle ihn trägt; so blieb etwa heimat-021 beim Wortlaut der
Vereinsseite. Was die erste Prüfung gezeigt hat, steht in
[`wissen/2026-12-30-persona-pruefung-fussballfragen.md`](../wissen/2026-12-30-persona-pruefung-fussballfragen.md).

## Freigabe

1. Neue Fragen kommen mit `"freigabe": "offen"` in den Katalog.
2. Der Betreiber sieht sie auf einer Prüfseite, getrennt nach den vier Themen, mit
   Antworten, Erklärung, Klasse und Quelle, und wählt je Frage freigeben, ablehnen oder
   ändern, dazu eine Anmerkung. Die Entscheidungen liegen in der Sammlung
   `entscheidungen`, ein Eintrag je Frage-ID: `{ "wahl": "ja" | "nein" | "aendern", "text": "…" }`.
   Die Seite kann sie auch als JSON kopieren.
3. Freigegebene Fragen bekommen `"freigabe": "frei"`. Abgelehnte werden gelöscht, ihre ID
   wird nicht neu vergeben. Zu ändernde werden überarbeitet und kommen erneut zur Prüfung.
   Eine überarbeitete Frage behält ihre ID, damit Entscheidungen und Lernkartei zu ihr passen;
   die Prüfseite markiert sie mit „geändert nach Prüfung“ und neue mit „neu“.
4. Fragen zum Verein bekommen `frei` erst, wenn auch der Verein zugestimmt hat.
