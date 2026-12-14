# Bildgenerierung: Anbindung und Kosten

**Nachgesehen am 13.12.2026.** Preise sind Drittquellen, nicht Googles Preisseite —
siehe Vorbehalt unten.

## Was angebunden ist

Im Website-Projekt, **nicht** in diesem Repo: `C:\_claude\fehntjer-woelfe\generate.py`

| | |
|---|---|
| Schlüssel | `.gemini-key` im selben Verzeichnis, alternativ `GEMINI_API_KEY` |
| Modell | `gemini-nano-banana-2.1` (Vorgabe), `gemini-3-pro-image` als teurere Option |
| Auflösung | `--size 1K\|2K\|4K`, Vorgabe 2K |
| Referenzbilder | `referenz/charakter/`, bis `--max-refs` Stück gehen **mit ans Modell** |
| Steckbrief | `prompts/woelfe-charakter.md`, geht wörtlich in jeden Prompt |
| Trockenlauf | `--dry-run` zeigt den fertigen Prompt, ohne zu senden |

**Kein Kostenprotokoll im Skript.** Es zählt nicht mit, was es verbraucht.

## Bisheriger Verbrauch

25 Bilder, alle am **24.10.2026** erzeugt (`ausgabe/` 12, `ausgabe2/` 10, `stiltest/` 3).
Seitdem nichts.

Bei 2K und den unten genannten Preisen sind das **grob 1 USD** — gezählt, nicht
abgefragt.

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
ältere Quelle behauptet das Gegenteil; ihr würde ich nicht trauen.

> **Vorbehalt:** Alle Preise aus Drittquellen vom Oktober/November 2026. Googles
> offizielle Preisseite wurde **nicht** geprüft. Vor einem größeren Lauf dort nachsehen.

## Stand des Guthabens: **wieder gedeckt** (14.12.2026)

Der Betreiber hat nachgelegt; am 14.12.2026 standen **über 8 €** zur Verfügung. Ein Lauf
über sechs Kulissenbilder in 2K ging ohne Abbruch durch — **sechs von sechs beim ersten
Versuch**, rund 0,30 USD. Die unten beschriebenen Verbindungsabbrüche traten dabei nicht
auf.

### Was am 13.12.2026 geschah (bleibt als Beleg stehen)

Ein Lauf über sechs Bilder wurde vollständig abgelehnt:

```
HTTP 402: {"error":{"message":"Your prepayment credits are depleted.
Please go to AI Studio at https://ai.studio/projects to manage your
project and billing.","code":"payment_required"}}
```

Nichts erzeugt, nichts berechnet. Aufgeladen wird unter
<https://ai.studio/projects> — das Konto läuft im **Vorkasse-Modell**
(prepayment credits), nicht auf Rechnung.

**Praktische Folge:** Ein leeres Guthaben ist keine Bremse im Sinne eines
Budgets, sondern ein harter Stopp. Das ist die verlässlichere Grenze als
ein Cloud-Budget (siehe unten) — es kann nichts durchrutschen.

## Eingerichtet am 13.12.2026: automatische Nachbuchung

Der Betreiber hat Cloud Prepay mit automatischer Nachbuchung eingerichtet:

| | |
|---|---|
| Aufladebetrag | 10,00 € |
| Nachbuchung, wenn Guthaben unterschreitet | 2,00 € |
| **Monatliches Limit** | **12,00 €** |

**Das monatliche Limit ist eine echte Obergrenze**, anders als ein Cloud-Budget (siehe
unten). Mehr als 12 € im Monat kann nicht abfließen.

Praktisch heißt das: Erzeugen ist frei verfügbar, aber nicht unbegrenzt. Bei rund
0,05 € je Bild in 2K sind das etwa **240 Bilder im Monat**. Für Referenzposen reichlich,
für Level-Grafik in Serie zu bedenken.

### Beobachtung aus dem ersten Lauf

Die Verbindung bricht bei 2K-Bildern haeufig ab (`WinError 10054`, `getaddrinfo
failed`). Das Skript versucht es dreimal und gibt dann auf. **Einfach erneut starten** -
beim zweiten oder dritten Anlauf geht es durch. Fehlgeschlagene Versuche kosten nichts.

## Guthaben abfragen — geht nicht mit dem API-Schlüssel

Der Schlüssel spricht die Generative Language API an. Die gibt **keine
Guthaben- oder Rechnungsauskunft**. Dafür braucht es die Cloud Billing API mit
OAuth-Zugangsdaten, nicht einen API-Schlüssel.

Nachsehen lässt sich das nur im Browser:

- Guthaben und Gutschriften: <https://console.cloud.google.com/billing>
- Verbrauch je Dienst: <https://console.cloud.google.com/apis/dashboard>

### Falle: „Budget" ist in Google Cloud eine Warnung, keine Bremse

Ein Budget in Google Cloud **stoppt nichts**. Es verschickt Benachrichtigungen bei
Schwellenwerten. Eine harte Obergrenze gibt es nur, wenn zusätzlich eine Automatik
gebaut wurde, die bei Erreichen die Abrechnung des Projekts abschaltet.

Wer glaubt, ein gesetztes Budget sei ein Deckel, irrt — **ungeprüft für dieses
Projekt**, aber vor jedem größeren Lauf zu klären.

## Was ein Lauf hier kostet

Drei Referenzposen, zwei Varianten je Pose, 2K:

**6 Bilder × ca. 0,050 USD = rund 0,30 USD.**

Die Kostenfrage ist bei dieser Größenordnung keine. Relevant wird sie erst bei
Level-Grafik in Serie.
