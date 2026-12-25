# Bildgenerierung: Anbindung und Kosten

**Nachgesehen am 13.12.2026.** Preise sind Drittquellen, nicht Googles Preisseite —
siehe Vorbehalt unten.

## Was angebunden ist

Zwei Skripte sprechen das Bildmodell an: `generate.py` im Website-Projekt (Figur, mit
Charakterblock und Referenzbildern) und `werkzeug/kulisse-erzeugen.mjs` in diesem Repo
(Dinge und Kulisse, ohne Figur).

| | |
|---|---|
| Schlüssel | `GEMINI_API_KEY`, oder eine Datei außerhalb des Repos, auf die `GEMINI_KEY_FILE` zeigt |
| Modell | `gemini-nano-banana-2.1` (Vorgabe), `gemini-3-pro-image` als teurere Option |
| Auflösung | `--size 1K\|2K\|4K`, Vorgabe 2K |
| Referenzbilder | `referenz/charakter/`, bis `--max-refs` Stück gehen **mit ans Modell** |
| Steckbrief | `prompts/woelfe-charakter.md`, geht wörtlich in jede Bildanweisung |
| Trockenlauf | `--dry-run` zeigt die fertige Bildanweisung, ohne zu senden |

**Kein Verbrauchsprotokoll im Skript.** Es zählt nicht mit, was es verbraucht.

## Preise (Stand Oktober/November 2026)

`gemini-nano-banana-2.1`, pro Bild:

| Auflösung | Preis |
|---|---|
| 1K | ca. 0,034 USD |
| 2K | ca. 0,050 USD |
| 4K | ca. 0,113 USD |

Zum Vergleich: Nano Banana 2 liegt bei etwa 0,067 (1K) bis 0,151 (4K), Nano Banana Pro
bei 0,134 (1K/2K) bis 0,24 (4K). Stapelverarbeitung kostet die Hälfte.

**Freikontingent für Bilderzeugung gibt es nach Mehrheit der Quellen nicht.** Eine
ältere Quelle behauptet das Gegenteil; sie ist veraltet.

> **Vorbehalt:** Alle Preise aus Drittquellen vom Oktober/November 2026. Googles
> offizielle Preisseite wurde **nicht** geprüft. Vor einem größeren Lauf dort nachsehen.

## Abrechnung: Vorkasse statt Rechnung

Die Schnittstelle läuft im **Vorkasse-Modell** (prepayment credits). Ist das Guthaben
aufgebraucht, lehnt sie jede Anfrage mit `HTTP 402` und `"code":"payment_required"` ab:
nichts erzeugt, nichts berechnet. Ein leeres Guthaben ist damit keine Bremse im Sinne
eines Budgets, sondern ein harter Stopp, und die verlässlichere Grenze als ein
Cloud-Budget (siehe unten). Ein monatliches Limit für die automatische Aufladung ist
ebenfalls eine echte Obergrenze.

### Beobachtung aus dem ersten Lauf

Die Verbindung bricht bei 2K-Bildern haeufig ab (`WinError 10054`, `getaddrinfo
failed`). Das Skript versucht es dreimal und gibt dann auf. **Einfach erneut starten** -
beim zweiten oder dritten Anlauf geht es durch. Fehlgeschlagene Versuche kosten nichts.

## Verbrauch abfragen — geht nicht mit dem API-Schlüssel

Der Schlüssel spricht die Generative Language API an. Die gibt **keine
Guthaben- oder Rechnungsauskunft**. Dafür braucht es die Cloud Billing API mit
OAuth-Zugangsdaten, nicht einen API-Schlüssel.

Nachsehen lässt sich das nur in der Cloud-Konsole (Abrechnung, Verbrauch je Dienst).

### Falle: „Budget" ist in Google Cloud eine Warnung, keine Bremse

Ein Budget in Google Cloud **stoppt nichts**. Es verschickt Benachrichtigungen bei
Schwellenwerten. Eine harte Obergrenze gibt es nur, wenn zusätzlich eine Automatik
gebaut wurde, die bei Erreichen die Abrechnung des Projekts abschaltet.

Wer glaubt, ein gesetztes Budget sei ein Deckel, irrt. Vor jedem größeren Lauf zu
klären.

## Was ein Lauf hier kostet

Drei Referenzposen, zwei Varianten je Pose, 2K: **6 Bilder × ca. 0,050 USD**. Die
Kostenfrage ist bei dieser Größenordnung keine. Relevant wird sie erst bei Level-Grafik
in Serie.
