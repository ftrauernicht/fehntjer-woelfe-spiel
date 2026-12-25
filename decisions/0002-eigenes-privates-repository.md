# 0002 — Eigenes privates Repository statt Ausbau der Website

- **Status:** Teilweise ersetzt durch [0055](0055-repo-oeffentlich-lizenz-ci-dependabot.md)
  (das Repository wird öffentlich; die Trennung von der Website bleibt)
- **Datum:** 2026-12-13
- **Betrifft:** Repository-Aufteilung, CI, Veröffentlichungszeitpunkt

## Kontext

Die Website liegt in [`ftrauernicht/fehntjer-woelfe`](https://github.com/ftrauernicht/fehntjer-woelfe).
Drei gemessene Eigenschaften dieses Repositorys sprachen gegen einen Ausbau dort:

1. **Es ist öffentlich** (`"isPrivate": false`). Das Spiel soll zunächst nur für den
   Betreiber entstehen, bevor überhaupt klar ist, ob es etwas wird.
2. **Seine CI läuft in 36 bis 45 Sekunden.** Die automatische Zusammenführung von
   Dependabot-Aktualisierungen benutzt sie als einziges Prüftor. Ein Spiel-Build mit
   Atlas-Erzeugung vervielfacht diese Zeit — und eine zähe CI ist die Vorstufe zu einer
   aufgeweichten.
3. **Das Spiel trägt das Vereinswappen.** Halbfertige Arbeit unter dem Namen der Mannschaft
   sollte nicht öffentlich stehen, bevor sie vorzeigbar ist.

## Entscheidung

Das Spiel bekommt ein **eigenes, zunächst privates** Repository.

Die Aufteilung ist dreigeteilt, nicht zweigeteilt:

| Teil | Wohin |
|---|---|
| Website, öffentlich | `fehntjer-woelfe`, unverändert |
| Login, Profil, Kabine, API | `fehntjer-woelfe`, wenn es soweit ist |
| Spiel-Engine, Level, Grafik, Ton | **dieses Repository** |

Das Backend gehört zur Kabine, nicht zum Spiel. Das Spiel ist der Teil, der sich
trennen lässt.

## Begründung

Zum jetzigen Zeitpunkt teilen Website und Spiel fast nichts — ein paar Farbwerte und die
Figur. Das ist eine Handvoll Konstanten, keine gemeinsame Plattform. Ein Monorepo-Umbau
eines laufenden, grünen Repositorys würde ein Problem lösen, das es noch nicht gibt.

Wie das Spiel später in die Seite kommt — als Paket, als Build-Artefakt, oder durch
Zusammenführung — bleibt **bewusst offen**. Diese Entscheidung hängt an einer Zahl, die
noch nicht existiert: der Größe des Bündels. Bei 400 KB zieht man es hinein, bei 8 MB
nicht.

## Verworfene Alternativen

| Alternative | Warum verworfen |
|---|---|
| Alles ins Website-Repository | öffentlich, und verlangsamt eine CI, an der eine Automatik hängt |
| Monorepo mit Workspaces | Umbau eines funktionierenden Repositorys für einen Nutzen, der heute nicht existiert |
| Öffentliches Spiel-Repository von Anfang an | Halbfertige Arbeit unter dem Namen und Wappen der Mannschaft, bevor sie vorzeigbar ist |

## Konsequenzen

**Positiv**

- Die Website bleibt unberührt, ihre CI schnell, ihre Automatik intakt
- Experimentieren ohne Publikum

**Negativ**

- Zwei Repositories für ein Vorhaben. Die Zusammenführung bleibt eine offene Aufgabe
- Private Repositories verbrauchen GitHub-Actions-Kontingent, öffentliche nicht.
  Bei der Größe dieser CI ist das rechnerisch unerheblich — gerechnet, nicht vermutet

**Hinweis zum Wappen**

Das Vereinswappen gehört zum Auftritt der Mannschaft und wird im Spiel gezeigt; die Rechte
daran bleiben beim Verein (siehe [LICENSE](../LICENSE)). **Sponsorenlogos nicht** — sie
unterliegen den Verträgen der Sponsoren und gehören nicht in dieses Repository.
