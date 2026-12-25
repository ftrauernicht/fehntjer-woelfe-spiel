# Mitarbeit

Ein privates Fanprojekt mit einer Person als Betreuer. Hinweise und Fehlerberichte
sind willkommen; für größere Änderungen bitte vorher ein Issue, denn vieles hier ist
bewusst so, wie es ist.

## Vor der ersten Änderung

1. [README.md](README.md): was das Spiel ist und was fertig ist
2. [`decisions/`](decisions/): **warum** es so ist. Wer eine Entscheidung ändern will,
   schreibt ein neues ADR, das das alte ersetzt
3. [CLAUDE.md](CLAUDE.md): die verbindlichen Regeln, für Menschen genauso wie für
   KI-Agenten. Vor allem: die Figur wird gebaut, nicht generiert; keine Werbung;
   offline zuerst; keine echten Vereine, Läden, Schiffe oder Logos

## Commits

[Conventional Commits](https://www.conventionalcommits.org/de/), Betreff auf Deutsch:

```
feat(hafen): Möwe kommt, wenn man wegschaut
fix(touch): kein Tipp geht mehr an den Handballen verloren
docs: Wissensblatt zum Kutterhafen
ci: Bestwege im Browser prüfen
```

Ältere Commits folgen dem noch nicht durchgehend; sie bleiben, wie sie sind.

## Vor jedem Push

```bash
npx tsc --noEmit
npm run spiel:bauen          # Kulisse, Level-Regeln, Atlas, Build
```

Wer an Spielablauf oder Physik arbeitet, spielt zusätzlich die Bestwege nach
(eigener Spielserver, siehe docs/bot-und-pruefen.md, „Wiederholbar messen“):

```bash
npx vite --port 5216 --strictPort
SPIEL_URL=http://localhost:5216/ node werkzeug/lerner.mjs probe durchkommer --bestweg 2 --port 9860
```

Die CI (`.github/workflows/ci.yml`) prüft dasselbe für alle Level, dazu Menü,
Levelauswahl, Profile, Fanshop und das Spiel zu zweit im kopflosen Chrome.

## Nach main

`main` nimmt Änderungen nur per Pull Request an, auch vom Betreuer. Pflicht sind alle Jobs
der CI und die statische Analyse (CodeQL); der Zweig muss auf dem Stand von `main` sein.
Zusammengeführt wird per Squash, der Titel folgt den Conventional Commits.

## Abhängigkeiten

Updates kommen von Dependabot ([`.github/dependabot.yml`](.github/dependabot.yml)) mit
den Präfixen `deps:` und `ci:`. Nach grüner CI führt
[`dependabot-zusammenfuehren.yml`](.github/workflows/dependabot-zusammenfuehren.yml) selbst
zusammen, aber nur Patch-Updates sowie Minor-Updates von Werkzeugen und Actions. Liegen
bleiben und von Hand geprüft werden:

- **Phaser-Minor:** kann die Physik verschieben. Lokal alle Bestwege nachspielen; wird
  einer UNGLEICH, ist das eine eigene Entscheidung (neu lernen oder beim alten Stand bleiben)
- **`pg`-Minor** im Abgleich-Dienst und **Basis-Images** in den Dockerfiles
- **Majors**, Vorabfassungen und unter 1.0 ein Sprung der zweiten Stelle (z. B. `sharp`
  0.34 → 0.35)

## Bilder

Jedes Bild wird **einzeln und vergrößert** angesehen, Animationen zusätzlich in
Bewegung. Sponsorenlogos, Fotos und Bilder aus Street View gehören nicht ins
Repository.
