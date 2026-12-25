# Der feste Kanon der Figurenanimation

Recherchiert am 13.12.2026. Frage war: Gibt es Ablaeufe, die jeder erarbeiten sollte,
damit Bewegungen fluessig wirken? **Ja, in drei Schichten** — Grundsaetze, Zyklen,
Zustandssatz.

---

## Schicht 1 — Die zwoelf Grundsaetze

Von Ollie Johnston und Frank Thomas, veroeffentlicht 1981 in *The Illusion of Life:
Disney Animation*. Sie sind kein Stilmittel, sondern die Werkzeugliste.

| Grundsatz | Worum es geht |
|---|---|
| Squash and Stretch | Masse bleibt gleich, Form gibt nach. Der wichtigste Einzelgriff |
| **Anticipation** | Vor jeder Aktion die Gegenbewegung. Vor dem Sprung in die Knie |
| Staging | Eine Aussage je Einstellung, lesbar in der Silhouette |
| Straight Ahead / Pose to Pose | Bild fuer Bild vorwaerts, oder erst Schluesselposen, dann dazwischen |
| **Follow Through / Overlapping Action** | Lose Teile kommen spaeter zur Ruhe. Schwanz, Ohren, Kleidung |
| Slow In / Slow Out | Bewegung beginnt und endet langsam. Nie lineare Zwischenschritte |
| Arcs | Koerperteile laufen auf Boegen, nie auf Geraden |
| Secondary Action | Nebenbewegung, die die Hauptaussage stuetzt |
| Timing | Anzahl der Bilder bestimmt Gewicht und Charakter |
| Exaggeration | Ueberhoehen, nicht verzerren |
| Solid Drawing | Volumen und Gewicht, auch in 2D |
| Appeal | Die Figur muss anziehen. Lesbare Silhouette, klare Formen |

**Nicht alle sind sich einig, dass es zwoelf sind.** Walt Stanchfield, ebenfalls
Disney-Veteran, kam auf 28. Die Zwoelf sind die verbreitete Fassung, nicht die einzige.

### Die vier, die bei unserem Rig am meisten tragen

Ein Ausschneide-Rig kann nicht alles. Was es kann, zaehlt doppelt:

1. **Anticipation** — kostet nur Schluesselposen, wirkt sofort. Vor dem Sprung ein
   Einknicken, vor dem Loslaufen ein Zurueckwiegen
2. **Follow Through** — der Schwanz ist dafuer gemacht. Er hinkt der Rumpfbewegung
   ein paar Bilder nach, statt sie mitzumachen
3. **Slow In / Slow Out** — reine Rechensache beim Zwischenrechnen. Linear wirkt
   mechanisch, und das ist der haeufigste Grund, warum Rig-Animation billig aussieht
4. **Arcs** — ergibt sich beim Drehen um Gelenke von selbst. Ein Vorteil des Rigs

---

## Schicht 2 — Die Zyklen

### Laufzyklus: vier Schluesselposen

Der Standard, auf den sich alle Quellen einigen:

| Pose | Was passiert |
|---|---|
| **Contact** | Vorderfuss setzt auf (meist Ferse), Hinterfuss hebt gleich ab |
| **Down** | Tiefster Punkt. Das aufgesetzte Bein beugt sich, der Koerper sackt |
| **Passing** | Ein Bein schwingt am anderen vorbei. Gewicht auf einem Fuss |
| **Up** | Hoechster Punkt. Das hintere Bein druckt sich ueber die Zehen ab |

Dann dasselbe spiegelverkehrt fuer die andere Seite — **acht Posen je voller Zyklus**.
Arme, Rumpf und Kopf brauchen eigene Schluessel, nicht nur die Beine.

**Der Koerper hebt und senkt sich zweimal je Schritt.** Dieses Auf und Ab ist das, was
Gewicht erzeugt. Eine Figur, die waagerecht dahingleitet, wirkt schwerelos.

### Rennzyklus

Unterschiede zum Gehen, die sich *nicht* belegen liessen und die deshalb als Annahme
gelten, bis sie gepruefts sind:

- **Flugphase**: Beim Rennen ist zeitweise *kein* Fuss am Boden. Beim Gehen immer einer
- Rumpf deutlich weiter nach vorn geneigt
- Groesserer Ausschlag der Gliedmassen, Arme staerker angewinkelt
- Weniger Bilder je Zyklus — schneller, nicht nur weiter

### Sprung: kein Zustand, sondern eine Folge

Ein Sprung ist **nie eine Animation**. Die Quellen nennen uebereinstimmend:

1. **Vorbereitung** — in die Knie (das ist Anticipation)
2. **Abdruck** — Streckung, Koerper verlaesst den Boden
3. **Scheitel** — kurzer Moment ohne vertikale Bewegung
4. **Fall** — Beine ziehen an, Arme nach oben
5. **Landung** — Einknicken, Squash
6. **Aufrichten** — zurueck in Idle oder Lauf

---

## Schicht 3 — Der Zustandssatz

Was ein 2D-Plattformer mindestens braucht:

```text
idle · walk · run · jump · fall · land · hurt · death · win
```

Haeufig dazu: `crouch`, `crouch_walk`, `dash`, `attack`, `block`, `turn`.

**Die Uebergaenge sind das, was ein Spiel gut oder hakelig wirken laesst** — nicht die
Zustaende selbst. Eine Quelle sagt es deutlich: *„All these are states, and their
transitions are usually what make games feel awkward."*

### Idle ist kein Stillstand

Eine Figur, die regungslos steht, wirkt tot. Ueblich ist:

- **Grundatmung**: leichtes Heben und Senken, 2-4 Sekunden je Zyklus
- **Schwanz/lose Teile**: eigener, langsamerer Takt — nie synchron zur Atmung
- **Blinzeln**: unregelmaessig, alle 3-6 Sekunden
- **Leerlaufgesten** (*idle fidgets*): nach 8-15 Sekunden Untaetigkeit eine kleine
  Einlage — auf die Uhr sehen, sich strecken, mit dem Fuss wippen. Danach zurueck in
  die Grundschleife

Die Leerlaufgeste ist der Griff, der eine Figur am staerksten lebendig macht, und er
kostet am wenigsten: Sie laeuft selten und darf ruhig aufwendig sein.

---

## Was das fuer unseren Rig heisst

| Braucht | Wie |
|---|---|
| Slow In / Slow Out | Zwischenrechnen mit Glaettung, nicht linear |
| Follow Through | Schwanz und Ohren mit Verzoegerung gegenueber dem Rumpf |
| Anticipation | Eigene Schluesselpose vor Sprung und Losrennen |
| Blinzeln | Augen als eigene Teile |
| Blickrichtung | **Pupillen als eigene Teile**, die dem Ziel folgen statt dem Spieler |
| Squash beim Landen | Senkrechte Stauchung der ganzen Figur, kurz |

## Quellen

- Johnston & Thomas, *The Illusion of Life: Disney Animation*, 1981 — ueber
  <https://www.adobe.com/creativecloud/animation/discover/principles-of-animation.html>
- Laufzyklus-Posen: <https://en.wikipedia.org/wiki/Walk_cycle>,
  <https://www.pluralsight.com/blog/tutorials/12-steps-walk-cycle-animation>
- Zustandssatz: <https://www.oreilly.com/library/view/learning-2d-game/9780133523416/ch06lev1sec03.html>,
  <https://a-r-t.github.io/SER-225-Game-Platformer/GameCodeDetails/Player/PlayerStates>
- Sprungphasen: <https://docs.toonboom.com/help/game-studio-24/game-studio/GameStudio/templates/adventure-platformer.html>
- 28 statt 12: <https://www.tvtropes.org/pmwiki/pmwiki.php/Main/TheTwelvePrinciplesOfAnimation>

## Was sich NICHT belegen liess

- Konkrete Posen und Bildzahlen des **Rennzyklus**. Die Unterschiede oben sind
  Fachwissen, aber nicht aus diesen Quellen belegt
- Uebliche Bildzahlen je Zyklus fuer 2D-Spiele (8, 12, 24?)
- Ob „Solid Drawing" in der Urfassung so heisst — eine Quelle fuehrte es nicht
