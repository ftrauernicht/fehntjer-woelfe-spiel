# 0055 — Das Repository wird öffentlich: Code unter MIT, Prüftore in der CI, Renovate

- **Status:** vorgeschlagen
- **Datum:** 2026-12-24
- **Betrifft:** Sichtbarkeit, Lizenz, CI, Abhängigkeiten, Gemeinschaftsdateien
- **Löst ab, sobald angenommen:** den Teil „zunächst privat“ aus [ADR 0002](0002-eigenes-privates-repository.md)

## Kontext

ADR 0002 hielt das Spiel privat, bis klar ist, ob es etwas wird. Das ist es geworden: fünf
Level, Menü, Profile, Fanshop, zu zweit. Der Eigentümer will es zeigen – als Aushängeschild,
im selben Stil wie seine übrigen öffentlichen Repos, mit Prüftoren, CI und automatischen
Abhängigkeits-Updates.

Was die anderen Repos tun, steht in
[wissen/2026-12-24-stil-der-oeffentlichen-repos.md](../wissen/2026-12-24-stil-der-oeffentlichen-repos.md);
was in der Historie dieses Repos steht, in
[wissen/2026-12-24-veroeffentlichungs-pruefung.md](../wissen/2026-12-24-veroeffentlichungs-pruefung.md).

Gemessen am 24.12.2026:

| | |
|---|---|
| Bau in der CI (`npm ci`, `tsc`, `spiel:bauen`) | 86 s auf `ubuntu-24.04` – kein Atlas-Zwischenspeicher nötig |
| Bestweg-Prüfung in kopflosem Linux-Chrome | eine Persona mit zwei Läufen 16 bis 20 s, beide Personas eines Levels unter 1 min |
| Endprüfsummen Linux-CI gegen Windows-Rechner | identisch für jeden geprüften Weg (z. B. Durchs Fehn, Durchkommer: `d943395d` hier wie dort) |
| Bildrate im Runner (2 vCPU, privat) | WebGL über SwiftShader 3 Bilder/s, Canvas-Renderer (`--disable-gpu --disable-software-rasterizer`) 55 Bilder/s |
| `npm audit --omit=dev` | 0 Funde, ebenso in `server/` |
| `npm audit` gesamt | 1 hoher Fund in `sharp` 0.34 (libvips, libheif, librsvg); behoben erst in 0.35 |

## Entscheidung

1. **Lizenz zweigeteilt, wie im Website-Repo:** Der Quellcode steht unter MIT. Ein
   vorangestellter „Geltungsbereich / Scope“ nimmt die Maskottchen in jeder Form, die
   Kulissen- und Figurenbilder sowie Name und Wappen von Mannschaft und Verein aus; für sie
   sind alle Rechte vorbehalten. **Offene Frage an den Eigentümer**, siehe unten.
2. **CI als Prüftor** (Container-Images baut weiterhin `images.yml`, [ADR 0054](0054-spiel-und-abgleich-auf-srv1.md); es bekommt nur Jobnamen, Zeitgrenzen und `ubuntu-24.04`) (`.github/workflows/ci.yml`, Name „CI“ wie im Website-Repo), bei jedem
   Push auf `main` und `strang/**` und bei jedem Pull Request:
   - *Typen, Level, Atlas, Build*: `tsc --noEmit`, `npm run spiel:bauen` (enthält
     `level:pruefen` und `atlas`)
   - *Bestweg* je Level: die Bestwege von Durchkommer und Sammler je **zweimal** vom
     Levelanfang. Prüftor ist die Ausgabe, nicht der Exit-Code: beide Läufe „GLEICH“, beim
     Durchkommer zusätzlich beide „Ende geschafft“. Der Sammler meldet, wo er endet, hält aber
     nicht auf
   - *Menü, Auswahl, Profile, Fanshop, zu zweit*: die fünf Prüfwerkzeuge im Browser, in der
     CI mit Phasers Canvas-Renderer (siehe Begründung)
   - *Abhängigkeiten auf Schwachstellen prüfen*: ausgeliefert ab `moderate` als Tor, die
     Werkzeugkette nur als Hinweis
3. **CodeQL** wöchentlich und bei jedem Pull Request; übersprungen, solange das Repo privat ist.
4. **Actions auf Commit-SHA gepinnt**, mit Versionskommentar; `permissions: contents: read`,
   `concurrency` je Ref, `timeout-minutes`, `persist-credentials: false`.
5. **Renovate statt Dependabot** (`renovate.json`): wöchentlich montags vor 6 Uhr, Werkzeuge
   (Minor/Patch) gesammelt und automatisch nach grüner CI, Phaser nur Patch automatisch,
   Actions monatlich gesammelt, Majors einzeln und offen, Sicherheitsmeldungen sofort,
   `minimumReleaseAge` drei Tage.
6. **Gemeinschaftsdateien im Stil der anderen:** SECURITY.md (deutsch, festes Gerüst),
   CODE_OF_CONDUCT.md (Contributor Covenant 2.1, deutsch, aus dem Website-Repo),
   CONTRIBUTING.md, CODEOWNERS, eine PR-Vorlage mit den Regeln dieses Repos, `.gitattributes`
   (LF). Keine Issue-Vorlagen – die hat keines der anderen Repos.
7. **Social Preview** aus dem Rig gerechnet (`werkzeug/vorschau-bild.mjs` → `docs/social-preview.png`),
   im Kartenlayout der anderen Repos, mit Vereinsrot als Akzent und dem Wolf rechts.
8. **Ab jetzt Conventional Commits** ohne Ausnahme (CLAUDE.md verlangt es schon); die älteren,
   nicht konventionellen Commits bleiben, wie sie sind.

## Begründung

**Lizenz.** Der Code ist das, was andere wiederverwenden können und sollen – ein Phaser-Spiel
mit lernendem Testbot und bitgleicher Physik ist als Vorlage interessant. Die Figur dagegen ist
das Gesicht einer Kindermannschaft; sie freizugeben hieße, dass jeder sie in jedes Umfeld
stellen darf. Das Website-Repo trennt genau so, und GitHub zeigt die Lizenz dann als „Other“ –
dort ebenso.

**Bestwege mit zwei Läufen.** Mit einem Lauf ist „GLEICH“ trivial wahr. Der zweite Lauf kostet in der
CI wenige Sekunden je Persona und prüft, dass derselbe Browser dasselbe Spiel zweimal gleich rechnet.
Dass die Wege auf Windows gelernt und auf Linux mit denselben Prüfsummen nachgespielt werden,
prüft zusätzlich, was ADR 0050 verspricht.

**Sammler nicht als Tor.** Drei der fünf Sammlerwege enden heute im Wasser (An der Wieke bei
Kachel 215, Auf dem Gallimarkt bei 234, Im Hafen bei 106) – bitgleich, aber nach Leveländerungen
nicht neu gelernt. Das ist eine Aufgabe für den Lerner, kein Fehler im Code. Als Tor würde es
jede Änderung blockieren, bis jemand stundenlang lernen lässt.

**Werkzeug-Audit nur als Hinweis.** `sharp` liest nur Bilder aus diesem Repo und läuft nie im
Browser der Kinder. Den Sprung auf 0.35 bringt Renovate als eigenen Pull Request; ihn hier
nebenbei zu machen, hieße die gemeinsame `node_modules` aller Stränge zu ändern.

**Renovate statt Dependabot.** Die anderen Repos nutzen Dependabot plus zwei eigene
Workflows zum automatischen Zusammenführen. Renovate kann das Zusammenführen nach grüner CI
selbst, gruppiert feiner (Phaser getrennt von den Werkzeugen) und hält gepinnte Action-SHAs
samt Kommentar aktuell – ohne zusätzliche Workflows mit Schreibrechten. Der Eigentümer hat
Renovate ausdrücklich verlangt.

**Canvas-Renderer für die Oberflächenprüfung.** Die Werkzeuge halten Tasten nach der Uhr
(80 ms und mehr). Bei drei Bildern je Sekunde fallen Drücken und Loslassen ins selbe Bild, und
Phaser sieht die Taste nie. Ohne Software-Rasterizer bietet Chrome kein WebGL an, Phaser fällt auf
Canvas zurück und läuft flüssig. Die Werkzeuge selbst bleiben unverändert (bis auf
`menue-pruefen`, das eine Taste jetzt wenigstens zwei Bilder lang hält). Die Bestwege takten selbst
und laufen in der CI mit WebGL.

**Push auf `strang/**`.** Stränge werden bisher lokal zusammengeführt, nicht per Pull Request.
Ohne diesen Auslöser sähe ein Strang die CI erst, wenn er schon auf `main` ist.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Alles unter MIT | gibt die Figur der Kindermannschaft frei |
| Inhalte unter CC BY-NC-ND | erlaubt das unveränderte Weiterverbreiten der Figur in fremdem Umfeld; für Wappen und Namen ohnehin nicht Sache des Betreibers |
| Keine LICENSE (alles vorbehalten) | dann ist auch der Code nicht wiederverwendbar – für ein Aushängeschild das falsche Signal |
| Dependabot wie in den anderen Repos | braucht zwei zusätzliche Workflows mit Schreibrechten fürs Zusammenführen; Renovate war verlangt |
| Atlas in der CI zwischenspeichern | 86 s für den ganzen Bau; ein Cache wäre eine Fehlerquelle ohne Nutzen |
| Ein Job für alles | 10 Bestwege und 5 Oberflächenprüfungen nacheinander dauerten mehrere Minuten länger; getrennte Jobs zeigen außerdem einzeln, *was* rot ist |
| Bestwege mit einem Lauf | „GLEICH“ wäre ohne Aussage |

## Konsequenzen

**Positiv**

- Kein Stand kommt mehr nach `main`, den nur ein Rechner für gut hielt; die Prüfwerkzeuge laufen
  jetzt auch unter Linux und macOS (`werkzeug/mess-chrome.mjs`, Pfade in den Bauwerkzeugen)
- Jede CI belegt nebenbei, dass Linux-Chrome dasselbe Spiel rechnet wie Windows-Chrome

**Negativ**

- Die Oberfläche wird in der CI im Canvas-Renderer geprüft, nicht in WebGL wie auf echten
  Geräten; WebGL-eigene Fehler (Shader, Texturgrößen) fallen dort nicht auf, nur lokal
- Vier Jobs (acht mit der Matrix): ein Push kostet rund viereinhalb Minuten bis grün (gemessen 4:34 im privaten Repo mit 2 vCPU; öffentlich stellt GitHub 4 vCPU)
- Die CI hängt an den Lerner-Archiven unter `probe/`; wer ein Level ändert, muss den
  Durchkommer neu lernen lassen, sonst wird es rot – gewollt, aber spürbar

**Offen – entscheidet der Eigentümer**

1. **Lizenz:** MIT für den Code mit Ausnahmen wie oben (Vorschlag, liegt als `LICENSE` bereit)?
   Oder die Inhalte zusätzlich unter eine CC-Lizenz?
2. **Historie:** unverändert, gezielt bereinigt oder neu (Empfehlung: gezielt bereinigen, siehe
   Veröffentlichungs-Prüfung)
3. **Branch-Schutz** auf `main` wie in den anderen Repos – erst *nach* dem Umschalten, und erst,
   wenn Stränge per Pull Request statt lokal zusammengeführt werden; sonst sperrt er die
   bisherige Arbeitsweise aus
4. **Renovate-App** für dieses Repo freischalten
5. **Sichtbarkeit** umschalten und das Vorschaubild von Hand hochladen
