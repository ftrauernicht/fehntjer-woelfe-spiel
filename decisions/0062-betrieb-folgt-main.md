# 0062 — `:betrieb` folgt main: jeder Stand auf main geht ohne zweite Freigabe in den Betrieb

- **Status:** Angenommen
- **Datum:** 2026-12-25
- **Ersetzt:** in [0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md) Punkt 9 („`:betrieb` nur von
  Hand oder montags“) und die dort verworfene Alternative „`:betrieb` bei jedem Push auf main“;
  in [0055](0055-repo-oeffentlich-lizenz-ci-dependabot.md) den Pflicht-Prüfer der Umgebung `betrieb`
- **Betrifft:** `.github/workflows/images.yml`, Umgebung `betrieb` in den Einstellungen des Repos

## Kontext

Bisher entstand bei jedem Push auf main nur ein Image `:<commit>`. Zu `:betrieb`, dem Tag, den der
Server nachts holt, wurde es erst durch einen Lauf von Hand oder montags, und seit dem
Öffentlichschalten wartete jeder dieser Läufe zusätzlich auf die Bestätigung des Betreibers in der
Umgebung `betrieb`. Folge: Fertige Änderungen lagen tagelang in main, ohne online zu sein, und jede
Veröffentlichung brauchte zwei Schritte in GitHub.

Seit [0055](0055-repo-oeffentlich-lizenz-ci-dependabot.md) ändert sich main nur noch über einen
Pull Request, auch für Administratoren. Er muss alle Pflichtprüfungen bestehen (Typen und Build,
Oberfläche, Abhängigkeiten, Bestweg je Level, statische Analyse) und auf dem neuesten Stand von main
sein; CodeQL läuft zusätzlich mit. Schreibrechte hat nur der Betreiber. Damit sind der Blick eines
Menschen und der Prüfstand schon vor main verlangt; eine zweite Bestätigung danach prüft nichts
Neues.

## Entscheidung

1. **Jeder Push auf main setzt `:betrieb`,** sobald beide Images gebaut sind und der Dienst gegen
   Postgres 18 bestanden hat. Schlägt eines fehl, bleibt `:betrieb` beim vorigen Stand.
2. **Die Umgebung `betrieb` hat keinen Pflicht-Prüfer mehr.** Sie nimmt weiterhin nur geschützte
   Zweige; von Arbeitszweigen gibt es nur `:<commit>`.
3. **Montags** wird der Stand von `:betrieb` wie bisher mit frischen Basis-Images neu gebaut und
   ohne Rückfrage gesetzt.
4. **„Run workflow“ bleibt zum Zurücksetzen:** Ein älterer Commit von main lässt sich so wieder zu
   `:betrieb` machen.
5. Der Server holt `:betrieb` weiter nachts, prüft von außen und fällt bei einem Fehler auf den
   vorigen Stand zurück ([0054](0054-spiel-und-abgleich-im-eigenen-betrieb.md)). Was in main ist,
   ist also am nächsten Morgen online.

## Verworfene Alternativen

- **Pflicht-Prüfer behalten:** doppelte Freigabe ohne zusätzliche Prüfung; in der Praxis blieben
  Stände liegen.
- **Sofort ausrollen per Webhook auf den Server:** bräuchte einen von außen erreichbaren Auslöser auf
  dem Server. Der nächtliche Abruf mit Rückfall reicht.

## Konsequenzen

- Was gemergt wird, geht in den Betrieb. Arbeiten, die noch nicht für Kinder sichtbar sein sollen,
  brauchen einen Bau-Schalter, der im Standardbau aus ist (wie `VITE_ABGLEICH_DIENST`).
- Automatisch gemergte Dependabot-Updates gehen ebenso in den Betrieb; sie bestehen dieselben
  Pflichtprüfungen.
- Zurück zu einem älteren Stand: „Run workflow“ auf main mit dem Commit als `stand`.
