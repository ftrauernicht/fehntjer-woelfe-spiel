# Koop in Plattformspielen und im Browser

Recherchiert am 23.12.2026 für den geplanten Koop-Modus
([Plan](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)). Hier stehen nur Fakten mit Quelle.
Was daraus folgt, steht im Plan.

## Wie bekannte Spiele es machen

- **New Super Mario Bros. Wii** hat Koop für bis zu 4 Spieler auf einem Bildschirm.
  - Laufen die Spieler auseinander, zoomt die Kamera heraus. Wer trotzdem zurückbleibt, wird vom Bildrand mitgezogen.
  - Wer stirbt, kommt in einer Blase zurück, die ein Mitspieler aufschlägt. Man kann sich auch freiwillig in die Blase setzen.
  - Spieler können sich auf den Kopf springen und sich gegenseitig tragen und werfen.
  - https://en.wikipedia.org/wiki/New_Super_Mario_Bros._Wii
- **Rayman Origins**
  - Man kann jederzeit einsteigen und aussteigen.
  - Wer getroffen wird, wird zum Ballon, den ein Mitspieler befreit. Sind alle Ballons, geht es zurück zum Checkpoint.
  - https://en.wikipedia.org/wiki/Rayman_Origins
- **Super Mario Bros. Wonder online**
  - Fremde „Live-Spieler“ sind halbtransparent und berühren nichts. Ihr Name erscheint, wenn man nahe ist.
  - Aufsteller (Standees) dienen anderen als Wiederbelebungspunkt.
  - https://www.mariowiki.com/Player_shadow, https://www.mariowiki.com/Standee
- **LittleBigPlanet** und **Sackboy** haben Rätsel bzw. eigene Abschnitte, die man nur mit mehreren Spielern schafft.
  - https://en.wikipedia.org/wiki/LittleBigPlanet_(2008_video_game)
  - https://en.wikipedia.org/wiki/Sackboy:_A_Big_Adventure
- **Kirby's Return to Dream Land**: Spieler stapeln sich zum Turm, der Unterste trägt.
  - https://en.wikipedia.org/wiki/Kirby%27s_Return_to_Dream_Land
- **Kamera bei mehreren Spielern**
  - Den Mittelpunkt aller Spieler zu verfolgen kann alle feststecken lassen (Gauntlet).
  - Smash Bros. zoomt heraus.
  - Fenster-Kameras ziehen den Zurückbleibenden am Rand mit.
  - https://www.gamedeveloper.com/design/scroll-back-the-theory-and-practice-of-cameras-in-side-scrollers

## Eingabe im Browser

- **Billige Tastaturen:** Schon bei 3 gleichzeitig gedrückten Tasten können Phantomtasten entstehen oder Tasten blockiert werden. Manche Tastaturen sind auf 6 gleichzeitige Tasten begrenzt.
  - https://en.wikipedia.org/wiki/Key_rollover
- **Gamepad API:** überall verfügbar (Baseline). Man fragt sie jedes Bild mit `navigator.getGamepads()` ab. Ein beim Laden schon verbundenes Pad meldet sich erst nach dem ersten Tastendruck.
  - https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API
- **Phaser 4:** `this.input.gamepad` stellt `pad1` bis `pad4` bereit.
  - https://docs.phaser.io/api-documentation/4.0.0/class/input-gamepad-gamepadplugin

## Netzwerk

- **Lockstep:**
  - Jeder schickt nur Eingaben, alle rechnen dasselbe. Das braucht wenig Bandbreite, kostet aber Eingabeverzögerung.
  - Fließkomma-Funktionen wie sin und cos können zwischen Plattformen abweichen.
  - https://www.snapnet.dev/blog/netcode-architectures-part-1-lockstep/
- **Rollback:**
  - Reagiert sofort, muss aber bei verspäteten Eingaben mehrere Takte in einem Bild nachrechnen.
  - https://www.snapnet.dev/blog/netcode-architectures-part-2-rollback/
- **JavaScript-Mathematik:**
  - Die Norm legt `sin`, `cos`, `atan2`, `pow`, `exp`, `log` u. a. nicht genau fest; Browser dürfen verschieden runden.
  - `+ - * /` und `Math.sqrt` sind exakt.
  - https://tc39.es/ecma262/#sec-function-properties-of-the-math-object
  - Im Spiel kommen solche Aufrufe heute in `src/logik/` und `szene-probe.ts` 18-mal vor (Stand 23.12.2026). Für ein Gerät allein ist das egal; über zwei verschiedene Browser hinweg nicht.
- **WebRTC:**
  - Braucht immer einen Signalisierungsserver.
  - Hinter symmetrischem NAT braucht es zusätzlich TURN, das alle Daten weiterleitet.
  - https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols
- **WebTransport:** Chrome und Edge ab 97, Firefox ab 114, Safari erst ab 26.4.
  - https://bcd.developer.mozilla.org/bcd/api/v0/current/api.WebTransport.json

Bibliotheken, Stand Dezember 2026, von der Recherche gemeldet und nicht selbst nachgeprüft:

| Bibliothek | Lizenz | Zustand | Art |
|---|---|---|---|
| NetplayJS | ISC | v0.4.1, letzter Commit Okt. 2024 | P2P, Rollback oder Lockstep. https://github.com/rameshvarun/netplayjs |
| PeerJS | MIT | v1.5.5, Juli 2025 | WebRTC-Hülle. https://github.com/peers/peerjs |
| geckos.io | BSD-3 | v3.1.0, März 2026 | Client-Server über WebRTC. https://github.com/geckosio/geckos.io |
| Colyseus | MIT | aktiv, 0.18.x | Server rechnet. https://github.com/colyseus/colyseus |
