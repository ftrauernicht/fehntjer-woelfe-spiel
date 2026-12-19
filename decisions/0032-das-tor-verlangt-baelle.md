# 0032 — Das Stadiontor verlangt auch getretene Bälle

- **Status:** Angenommen
- **Datum:** 2026-12-19
- **Ergänzt:** [0018](0018-baelle-sind-hindernisse.md) (Tor öffnet ab Bronze)

## Anlass

Der Lerner in der Rolle „Sammler“ kam ins Stadion, ohne einen einzigen Ball
wegzutreten: 47 Punkte aus besiegten Gegnern und einem versteckten Pokal, 43 Sekunden,
dreimal bitgleich nachgespielt. Das Tor verlangte nur Bronze (26 Punkte), und die
Punkte haben mehrere Quellen. Der Tritt — der Kern des Spiels — war damit freiwillig.

Entscheidung des Eigentümers am 19.12.2026: Eine Mindestzahl Bälle soll sein, **aber dem
Spieler muss klar sein, was erwartet wird.**

## Entscheidung

Das Tor öffnet mit Bronze **und** mindestens **fünf** weggetretenen Bällen
(`torBaelle` in `GRENZEN`, je Level seit [0033](0033-level-sind-austauschbar.md)). Es zählt der Tritt; ein angerempelter oder ertrunkener Ball zählt nicht.

Fünf von 26 ist bewusst wenig. Die Regel soll den Tritt verlangen, nicht das Absuchen —
Vollständigkeit belohnt schon Platin ([0026](0026-platin-ist-vollstaendigkeit.md)).

Gesagt wird es an drei Stellen:

1. **Am Anfang**, acht Sekunden lang in der Bildmitte: der Auftrag mit beiden Zahlen und
   der Taste. Erst am Tor davon zu erfahren wäre zu spät, die Bälle liegen dann hinter
   dem Spieler.
2. **Die ganze Zeit** oben links: „Fürs Stadion“, Bälle und Punkte mit Haken. Die Liste
   hängt nicht an der Messanzeige (Taste ^) und steht auch im gebauten Spiel.
3. **Am Tor**: Das Tuch über dem Durchgang, vorher leer, nennt den Rest; neun Kacheln
   davor steht er auch als Satz da, mit dem Weg heraus (zurück oder R). Geht das Tor auf,
   sagt es das Spiel sofort, egal wo der Wolf gerade ist.

Alles davon ist Anzeige. Regel und Texte stehen in `src/logik/fortschritt.ts`, ohne Phaser.

## Folgen

- `stadionOffen` braucht jetzt beide Zahlen. Die Zelle des Durchkommers hat die Stufe 5
  erst, wenn das Tor wirklich offen ist.
- Der Lerner merkt sich in jedem Archiv, mit welcher Torregel es entstand (`regeln`), und
  misst den Zielweg bei jedem Start daran neu. Der Sammler-Weg ohne Bälle gilt nicht mehr.
- Der Sammler wird nach dem **Anteil** dessen gelenkt, was es bis zu seiner Stelle zu holen
  gab. Vorher suchte er ungelenkt in die Breite und trat nie mehr als 11 von 26 Bällen.
