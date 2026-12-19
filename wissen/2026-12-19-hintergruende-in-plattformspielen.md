# Hintergründe in Plattformspielen

**Recherche vom 19.12.2026**, Frage des Eigentümers: Was tun gegen den einfarbigen Himmel,
„ohne dass es zu sehr ablenkt, aber auch irgendwie eine Tiefe hat und man sich wohlfühlt“?

## Was belegt ist

| Aussage | Quelle |
|---|---|
| Ebenen, die langsamer laufen als das Spielfeld, geben Tiefe. Beispielwerte: 0,1 und 0,4, Vordergrund 1,2 | Cinevva |
| Hintergrund in gedämpften, entsättigten Farben; Detail zurücknehmen, wo er mit Wichtigem konkurriert | Wayline, Cinevva |
| Wo das Spiel schwierig wird, wird der Hintergrund einfacher: „as simple as possible“ | Entwickler von Rayman Legends Retold, TechRadar |
| Kleine Bewegungen im Hintergrund beleben ihn (Kaninchen, die in ihre Hütten laufen) | dito |
| Läuft der Hintergrund stark anders als die Plattformen, verschätzt man sich beim Springen | Wayline (Erfahrungsbericht, keine Messung) |
| Zu viel oder ruckelige Bewegung kann Übelkeit auslösen; abschaltbar machen | Wayline |
| Phaser 4: `TileSprite` nicht größer als die Leinwand | Phaser-Dokumentation |

Nicht belegt: genaue Werte für Sättigung und Helligkeit. Eine Analyse zu Mario oder Sonic
mit Zahlen war nicht zu finden, die Seite zu Hollow Knight war gesperrt.

## Am eigenen Bild ausprobiert

Drei Skizzen über demselben Spielbild (Mühle in Level 2):

- **Nur Himmel mit Verlauf und Wolken:** freundlicher, aber man ist nirgendwo.
- **Blasse Landschaft in drei Ebenen:** Bälle, Säcke und Kanten bleiben so gut lesbar wie
  vor leerem Himmel.
- **Kräftige Landschaft:** Säcke und Bälle versinken im Grün, das Ziegeldach hinten sieht
  aus wie eines zum Draufspringen.

Der Grund ist der Stickerrand: Alles Bespielbare hat eine schwarze Linie und einen weißen
Saum. Solange der Hintergrund beides **nicht** hat und heller bleibt, verwechselt man nichts.

## Quellen

- <https://app.cinevva.com/guides/sprites/backgrounds>
- <https://www.wayline.io/blog/parallax-scrolling-game-development-pitfalls>
- <https://www.techradar.com/gaming/we-dont-use-ai-in-the-project-everything-is-handcrafted-rayman-legends-retold-artists-on-the-platforming-classics-makeover>
- <https://phaser.io/oss/docs/phaser/concepts/gameobjects/tile-sprite>
