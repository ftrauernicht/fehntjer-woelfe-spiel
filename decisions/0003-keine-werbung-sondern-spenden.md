# 0003 — Keine Werbung, stattdessen zwei getrennte Spendenwege

- **Status:** akzeptiert
- **Datum:** 2026-12-13
- **Betrifft:** Finanzierung, Store-Richtlinien, Datenschutz

## Kontext

Erwogen wurde, das Spiel mit Werbung zu finanzieren. Geprüft wurde dabei, ob es genügt,
die Konten formal Erwachsenen zuzuordnen, damit die Werbung nicht als an Kinder gerichtet
gilt.

**Dieser Hebel existiert nicht.** Google Play Families Policies, wörtlich:

> „Regardless of what you identify in the Google Play Console, if you choose to include
> imagery and terminology in your app that could be considered targeting children, this
> may impact Google Play's assessment of your declared target audience. […]
> Misrepresentation of any information about your app in the Play Console […] may result
> in removal or suspension of your app."

Maßgeblich ist, **wie die App aussieht**, nicht wer den Account hält. Ein Cartoon-Wolf
in Vereinsfarben für eine Jugendmannschaft ist kinderzugewandt.

Apple ist strenger, App Review Guidelines 1.3:

> „Apps in the Kids Category should not include third-party analytics or third-party
> advertising."

Dazu: keine Links nach draußen, keine Kaufmöglichkeiten außerhalb eines Eltern-Gatters.

### Die Rechnung

Benchmark-eCPM für Deutschland (Tier 2), Android, AdMob, Stand November 2026 — und zwar
für eine „etablierte, gut gemachte Casual-App, besser als der Median":

| Format | eCPM |
|---|---|
| Rewarded Video | 8,00 USD |
| Interstitial | 3,50 USD |
| Native | 1,20 USD |
| Banner | 0,28 USD |

Das sind Raten für **personalisierte** Werbung; bei Kindern ist nur
nicht-personalisierte erlaubt, die liegt darunter.

Gerechnet mit 50 regelmäßigen Spielern, dreimal wöchentlich acht Minuten:

- Banner, ~16 Einblendungen je Sitzung → ~10 000/Monat → **~3 USD**
- Interstitial, 2 je Sitzung → ~1 300/Monat → **~4,50 USD**

**Zusammen etwa sieben Dollar im Monat.** Für 100 EUR bräuchte es rund das
Fünfzehnfache — über tausend regelmäßige Spieler, weit jenseits einer Mannschaft.

## Entscheidung

**Keine Werbung.** Kein Werbe-SDK, kein Altersabfrage-Schirm, keine
Data-Safety-Erklärung für Werbepartner.

Stattdessen **zwei getrennte, deutlich beschriftete Spendenwege** auf der Website:

1. „Für die Entwicklung (privat)" → PayPal des Betreibers
2. „Für den SV Großefehn" → **der eigene Spendenweg des Vereins**, nicht über den
   Betreiber

**Nur im Web, nicht in der App.** Siehe Apple-Regel oben.

## Begründung

Dem Ertrag von einigen Dollar im Monat stünden gegenüber: Altersabfrage, zertifiziertes
SDK, erweiterte Datenschutzerklärung, Prüfrisiko im Store — und das Gespräch mit dem
ersten Elternteil, das fragt, warum im Wölfe-Spiel Werbung läuft und wer das Geld
bekommt.

Vereinsgeld läuft **nicht** über das Konto des Betreibers. Sonst entsteht Buchführung
über fremdes Geld und eine Frage, die sich sonst nie stellt.

Was tatsächlich tragen könnte, sind **Sponsoren direkt**: eine Bande im Sportplatz-Level
oder ein Logo auf dem Ladebildschirm ist dieselbe Geschäftsbeziehung, die es mit den
Trikots längst gibt — ohne SDK, ohne Tracking, ohne Families-Problematik. Das ist aber
eine eigene Entscheidung für ein eigenes ADR, und sie setzt das Gespräch mit Verein und
Sponsoren voraus. **Einnahmen gingen an den Verein.**

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Nicht-personalisierte Werbung, sauber nach Families-Regeln | Technisch möglich, aber einige Dollar im Monat gegen erheblichen Aufwand und Reputationsrisiko |
| Eine erwachsene Zielgruppe angeben | Widerspricht dem Erscheinungsbild der App; die Store-Regeln sehen dafür Entfernung oder Sperrung vor |
| Kostenpflichtige App | Vernichtet die Reichweite, die der eigentliche Zweck ist |
| Kosmetik-Käufe im Spiel | In einem Kinderspiel mit Vereinsbezug ausgeschlossen |
| Nur ein Spendenknopf | Wer nicht sieht, dass es getrennte Wege gibt, hält jede Spende für eine Vereinsspende |

## Konsequenzen

**Positiv**

- Keine Werbe-SDKs heißt: nichts zu deklarieren, nichts zu verfolgen, keine
  Einwilligungsverwaltung. Die Store-Einreichung wird um Größenordnungen einfacher
- Datensparsamkeit ist damit keine Anstrengung, sondern der Normalzustand

**Negativ**

- Das Spiel trägt sich nicht selbst. Es ist ein Zuschussprojekt, und das soll es sein

**Danach zu tun**

- Sponsorenflächen als eigenes Thema, nach dem Gespräch mit dem Verein
- Vereins-Spendenweg beim Verein erfragen, nicht erfinden

## Nachtrag 2027-01-02: beide Wege eingerichtet

- **Für die Entwicklung:** ein PayPal.me-Link des Betreibers. Die Karte sagt weiter, dass das Geld
  privat an den Macher geht und nicht an den Verein.
- **Für den SV Großefehn:** Der Verein hat auf seiner Website keinen eigenen Spendenweg (kein
  Konto, kein Zahlungsdienst). Die Karte führt deshalb zur Seite des Fördervereins des
  Fußballsports in Großefehn, der nach eigener Angabe auch den Jugendbereich unterstützt. Der Text
  der Karte lautet jetzt „Geht an den Förderverein des SV Großefehn, der auch die Jugend
  unterstützt.“ statt „direkt an den Verein“, weil der Förderverein ein eigener Verein ist.
- Beide Adressen sind Repo-Variablen (`SPENDE_ENTWICKLUNG`, `SPENDE_VEREIN`) und kommen beim Bauen
  des Images ins Spiel (ADR 0070). Nennt der Förderverein später eine Spendenseite oder einen
  Zahlungslink, wird nur die Variable geändert.
