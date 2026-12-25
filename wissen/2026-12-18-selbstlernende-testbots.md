# Selbstlernende Testbots — was es gibt und was davon zu uns passt

*Stand: 18.12.2026. Recherche über Websuche; die Aussagen stammen aus Abstracts,
Blogposts und Suchauszügen. Die vollen Papiere wurden **nicht** gelesen, Zahlen
daraus sind darum ungeprüft.*

## Die Frage

Unser Bot soll ein Level nicht gewinnen, sondern **Erkenntnisse liefern**: Wo hält
es auf, warum, wie eng ist es, und hat sich das nach einer Änderung verschoben?
Gesucht waren kostenfreie Verfahren, Richtlinien, Frameworks und Vorbilder für
genau diesen Zweck.

## Das wichtigste Ergebnis vorweg

**Für Testzwecke gewinnt Suche mit einem Simulator gegen gelerntes Verhalten.**
Fast alles, was für Level-Tests tatsächlich eingesetzt wird, spielt das Spiel als
*Vorwärtsmodell* durch und sucht darin — A*, MCTS, evolvierte Tastenfolgen,
Go-Explore. Deep Reinforcement Learning wird in der Industrie eingesetzt (EA SEED),
braucht aber Training, ist undurchsichtig und *ergänzt* nach eigener Aussage
geskriptete Bots, statt sie zu ersetzen. Für uns — ein Level, ein Browser,
Erkenntnisse statt Highscore — ist RL der falsche Weg.

Unsere Voraussetzung dafür ist seit dem 17.12. erfüllt: Seit die Phaser-Schleife
während einer Messung schläft, ist ein Lauf **wiederholbar** (5/5 und 6/6
identische Läufe). Das ist genau die Eigenschaft, auf der die Verfahren unten
aufbauen. **Einschränkung:** Das galt nur, solange der Wolf unverwundbar war —
siehe unten „Zufall im Spiel".

## Verfahren, die passen

### Go-Explore — „erst zurück, dann erkunden"

Ecoffet, Huizinga, Lehman, Stanley, Clune (Uber AI), *Nature* 590 (2021). Hat
Montezuma's Revenge und Pitfall gelöst, zwei Spiele, an denen RL jahrelang
scheiterte — aus demselben Grund, aus dem unser Bot hängenbleibt: **Er vergisst,
wo er schon einmal gut war, und fängt jedes Mal von vorn an.**

Das Verfahren:

1. Ein **Archiv** von Zuständen („Zellen"), die schon erreicht wurden — grob
   gerastert, z. B. Position + ein paar Merkmale. Zu jeder Zelle der beste Weg
   dorthin.
2. Eine Zelle **auswählen** (bevorzugt solche, die selten gewählt wurden oder
   neulich Neues hervorgebracht haben).
3. **Zurückkehren**, ohne zu erkunden: Spielstand laden — oder, in einer
   deterministischen Welt, die Tastenfolge dorthin wiederholen.
4. Von dort **erkunden** und jede neue Zelle ins Archiv.

Laut Uber-Blog ist Zurückkehren per Spielstand **45-mal schneller** als
Wiederholen der Tastenfolge (Montezuma, erstes Level).

Was das für uns heißt: Unser `durchlauf.mjs` ist ein Go-Explore mit nur *einer*
Zelle — „die weiteste Stelle". Fällt dort nichts ein, ist Schluss. Go-Explore hat
viele Zellen und darum immer einen anderen Ort, von dem aus es weitergehen kann.
Das ist das „zurückgehen und neu ansetzen", das der Bot bisher nicht kann.

Code: github.com/uber-research/go-explore — archiviert seit 12/2022, eigene
Lizenz (nicht geprüft). **Wir brauchen den Code nicht**, nur das Verfahren; es
ist einfach genug.

### Vom Ende her lernen, ausgehend von einem menschlichen Lauf

Salimans & Chen (OpenAI, 2018), *Learning Montezuma's Revenge from a Single
Demonstration*; verwandt: *Backplay*. Eine einzige aufgezeichnete Partie eines
Menschen reicht als Gerüst: Gestartet wird an Punkten **entlang dieser
Aufzeichnung**, erst nahe dem Ende, dann immer früher. Code:
github.com/openai/atari-reset (MIT).

Für uns: **Ein aufgezeichneter Durchlauf eines Menschen ist der beste Startpunkt** —
und zugleich der Maßstab. Er beantwortet die Frage, die die Arbeitsregel
„Botbefund ist keine Levelaussage" offenlässt: Schafft ein Mensch eine Stelle und
der Bot nicht, liegt es am Bot.

### A* mit Vorwärtsmodell — der Standard für „ist das Level spielbar?"

Robin Baumgartens A*-Agent hat 2009 den Mario-AI-Wettbewerb gewonnen und ist
seither **die** Spielbarkeitsprüfung in der Mario-Levelforschung (u. a.
MarioGPT). Mario AI Framework: github.com/amidos2006/Mario-AI-Framework (Java);
Baumgartens Agent liegt dort bei, als Klon unter WTFPL veröffentlicht.

Zwei Gedanken daraus sind für uns wertvoll:

- **Schwierigkeit = Suchaufwand.** Eine Arbeit misst Schwierigkeit daran, wie
  viel der A*-Suchbaum aufgespannt werden muss, bevor eine Stelle gelöst ist —
  ohne spielspezifisches Wissen. Übertragen: *Wie viele Versuche brauchte der
  Lerner für diese Stelle?* ist eine Kennzahl, die wir gratis bekommen.
- **Fähigkeiten weglassen.** Varianten des Agenten ohne bestimmte Fähigkeit
  zeigen, welche Stelle welche Mechanik *erzwingt*. Übertragen: „Geht es hier
  auch ohne Ducken?" — wenn ja, ist das Ducken an dieser Stelle Zierde.

### Evolvierte Tastenfolgen (RHEA)

Rolling Horizon Evolutionary Algorithm (Perez et al. 2013; GVGAI). Eine Folge von
Aktionen wird mit dem Vorwärtsmodell bewertet und evolviert; die erste Aktion wird
gespielt, dann neu geplant. Unsere Markenfolge ist eine grobe Form davon.
Brauchbar als **Erkundungsschritt** innerhalb von Go-Explore.

### TAS-Bruteforcer

Die Tool-Assisted-Speedrun-Gemeinde macht seit Jahren genau das, was wir bauen:
Spielstand speichern, Eingaben Bild für Bild, Zeitpunkte durchprobieren, nach
einem Zielwert bewerten (TASVideos-Forum: „Brute-force script for short,
well-defined goals"; sm64_bruteforcers auf GitHub; libTAS). Zwei Lehren:

- **Eingaben gehören Bild für Bild aufgezeichnet**, nicht als „bei Kachel x
  springen". Positionsmarken waren bei uns eine Notlösung gegen das Rauschen; in
  einer wiederholbaren Welt sind sie unnötig ungenau.
- **libTAS lädt einen Spielstand nur, wenn die Eingaben davor dazu passen.** Das
  ist dieselbe Sorge wie unser Gedächtnis-Änderungsmelder.

### Personas statt eines Bots (Holmgård et al.)

*Automated Playtesting with Procedural Personas through MCTS with Evolved
Heuristics*, IEEE Transactions on Games 11(4), 2019. Mehrere Spielfiguren-Typen,
die sich nur in dem unterscheiden, was sie *wollen* (Gewichte ihrer Bewertung),
dienen als Kritiker eines Levels.

Für uns: **Durchkommer**, **Sammler** (Platin: alle Bälle, alle Pokale),
**Vorsichtiger** (wartet lieber, als zu riskieren). Unser `Modus` im
reagierenden Bot ist schon dieser Gedanke — nur ohne Suche dahinter.

### Vielfalt statt eines besten Weges (MAP-Elites)

Mouret & Clune (2015) und Anwendungen auf Spiele (GVGAI, Splendor, Hearthstone):
Statt *eines* besten Ergebnisses eine Karte der **verschiedenen** guten Lösungen,
geordnet nach Verhaltensmerkmalen. Eine Studie sagt ausdrücklich, dass die Karte
der gefundenen Agenten etwas über das **Level** verrät. Auch EA berichtet: RL
neigt dazu, sich auf eine Lösung festzulegen; eine Population fand sechs
verschiedene Exploits.

Für uns: Das ist die Antwort auf „ein Bot macht immer denselben Fehler". Eine
Stelle, die nur auf **eine** Weise zu schaffen ist, ist eine andere Aussage als
eine, die fünf Wege hat.

### Wie eng ist eine Stelle für einen Menschen?

arXiv 1804.09153 (*An Integrated Framework for AI Assisted Level Design in 2D
Platformers*): Die Erfolgsquote eines Sprungs wird geschätzt, indem man den
Absprungpunkt um den besten Punkt herum mit Rauschen (gleichverteilt oder
normalverteilt) streut und zählt, wie viele Flugbahnen ankommen. Weitere Arbeiten
(Lescieux, UQAC; Isaksen et al., CIG 2017) trennen **Geschicklichkeit** von
**Strategie**.

Für uns: Unser „Spielraum in ms" aus dem Lückenbericht ist die eine Hälfte. Die
andere ist eine **Erfolgswahrscheinlichkeit bei menschlicher Ungenauigkeit** —
für ein Kind anders als für einen Erwachsenen.

### Clear Check (Super Mario Maker)

Ein Level darf erst hochgeladen werden, wenn sein Erbauer es selbst geschafft
hat. Einfachste denkbare Richtlinie: **Kein Level gilt als fertig ohne einen
aufgezeichneten Durchlauf** — von einem Menschen oder vom Lerner, mit Gegnern.

## Was nicht passt, und warum

| Kandidat | Warum nicht |
|---|---|
| Deep RL (Stable-Baselines, Unity ML-Agents, Gymnasium) | Python bzw. Unity, Training statt Messung, Ergebnis ist ein Netz statt einer Aussage |
| Mario AI Framework direkt | Java, Mario-Physik; wir übernehmen die Ideen, nicht den Code |
| Phaser `HEADLESS` / `phaser-on-nodejs` / `arcade-physics` in Node | Schneller, aber dann prüft der Bot ein *nachgebautes* Spiel. Wahr ist nur, was im echten Spiel im Browser passiert. Laut Suchergebnissen ist auch nicht dokumentiert, dass Arcade-Physik dort deterministisch läuft |
| Go-Explore-Code von Uber | Archiviert, auf Atari zugeschnitten; das Verfahren ist in ein paar hundert Zeilen nachgebaut |

## Zufall im Spiel — ein Befund aus dem Code, nicht aus der Recherche

Die Wiederholbarkeit, auf der alles hier aufbaut, gilt **nur ohne Gegnerkontakt**.
`Math.random()` steht an vier Stellen im Spiel und an einer im Bot:

| Stelle | was dort zufällig ist |
|---|---|
| `szene-probe.ts` ~1188 | wohin die verlorenen Bälle bei einem Treffer fliegen |
| `szene-probe.ts` ~1334 | Streuung des eigenen Schusses |
| `szene-probe.ts` ~2318 | **ob ein Fuchs flach schießt oder flankt** |
| `bot.ts` ~418 | das „Zittern" des reagierenden Bots |

Solange der Wolf unverwundbar war (`schonfrist = 99`), änderte das nichts an
seinem Weg. Sobald er getroffen werden kann, schon. Darum braucht das Spiel
einen **Zufall mit Startwert**, den die Messung festlegt und das Spiel sonst frei
wählt — sonst ist jede Aussage des Lerners über Gegnerstellen Rauschen.

## Quellen

- Go-Explore, Nature 2021: https://www.nature.com/articles/s41586-020-03157-9
- Go-Explore, Preprint: https://arxiv.org/abs/1901.10995
- Uber-Blog Go-Explore: https://www.uber.com/blog/go-explore/
- Go-Explore-Code: https://github.com/uber-research/go-explore
- Salimans & Chen 2018: https://arxiv.org/abs/1812.03381 · Code https://github.com/openai/atari-reset
- Backplay: https://arxiv.org/abs/1807.06919
- Mario AI Framework: https://github.com/amidos2006/Mario-AI-Framework
- Baumgartens A*-Agent (Klon, WTFPL): https://github.com/jumoel/mario-astar-robinbaumgarten
- MarioGPT (A* als Spielbarkeitsprüfung): https://arxiv.org/abs/2302.05981
- Exploring Gameplay With AI Agents: https://arxiv.org/abs/1811.06962
- RHEA-Parameter (Gaina et al.): https://arxiv.org/abs/2003.12331
- Procedural Personas: https://arxiv.org/abs/1802.06881
- EA SEED, RL für Spieltests: https://arxiv.org/abs/2103.15819 · https://www.ea.com/seed/news/automated-game-testing-deep-reinforcement-learning
- EA, RL in AAA-Spieltests: https://arxiv.org/abs/2307.11105
- MAP-Elites-Agenten für Spieltests: https://core.ac.uk/download/492541442.pdf
- Rinascimento (Splendor): https://arxiv.org/abs/2106.08371
- KI-gestützter Plattformer-Entwurf, Sprungquote unter Rauschen: https://arxiv.org/abs/1804.09153
- Tanagra: https://ojs.aaai.org/index.php/AIIDE/article/view/12379
- Path-First Platformer Generation: https://dmgregory.github.io/path-first.html
- Lescieux, motorische Schwierigkeit: https://constellation.uqac.ca/9274/1/Lescieux_uqac_0862N_11002.pdf
- Isaksen et al., Strategie vs. Geschicklichkeit: https://gfx.cs.princeton.edu/pubs/Isaksen_2017_SSA/isaksen-cig17.pdf
- TAS-Bruteforce: https://tasvideos.org/Forum/Posts/415817 · https://github.com/FramePerfection/sm64_bruteforcers · https://clementgallet.github.io/libTAS/guides/how
- Phaser ohne Browser: https://github.com/geckosio/phaser-on-nodejs
