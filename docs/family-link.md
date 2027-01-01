# Fehntjer Wölfe mit Google Family Link spielen

Für Eltern, deren Kind ein Android-Gerät mit Family Link nutzt.

## Warum das Spiel ohne Chrome nicht startet

Fehntjer Wölfe ist eine Website, die sich wie eine App auf das Gerät legen lässt. Auf Android läuft
diese App immer in Chrome. Ist Chrome in Family Link gesperrt, startet deshalb auch das Spiel nicht,
obwohl es in der Liste der Apps steht.

Chrome muss dafür nicht das ganze Internet öffnen. Family Link kann Chrome auf die Seiten
beschränken, die Sie freigeben. Dann öffnet Chrome nur das Spiel. Suchen, Videos und alle anderen
Seiten bleiben gesperrt, bis Sie sie selbst freigeben.

## So geben Sie nur das Spiel frei

In der Family Link App auf Ihrem Handy:

1. Ihr Kind auswählen.
2. **Einstellungen** → **Google Chrome und Web** → **Nur genehmigte Websites erlauben**.
3. Unter **Websites verwalten** → **Genehmigte Websites** → **Website hinzufügen** eintragen:
   `games.fehntjer-woelfe.de`
4. Unter **Bildschirmzeit** → **App-Limits** darf **Chrome** nicht auf „Blockiert“ stehen. Ein
   Tageslimit für Chrome können Sie setzen; es gilt dann auch für das Spiel.

Die Namen der Menüpunkte können je nach Fassung von Family Link etwas anders lauten.

Lädt danach ein Teil des Spiels nicht, tragen Sie in Schritt 3 statt der Adresse die Domain
`fehntjer-woelfe` ein. Sie schließt alle Adressen des Spiels ein.

Dieselben Schritte stehen kurz im Spiel: Zahnrad → **Für Erwachsene** → **Als App installieren** →
**Family Link**. Den Knopf zeigt das Spiel nur auf Android-Geräten.

## Das Spiel als App aufs Gerät legen

Auf dem Gerät Ihres Kindes:

1. Chrome öffnen und `games.fehntjer-woelfe.de` aufrufen.
2. Ein Level spielen. Danach fragt das Spiel: „Als App auf diesem Gerät?“ → **Installieren**.
   Alternativ im Chrome-Menü (⋮) **App installieren** oder **Zum Startbildschirm hinzufügen**.
3. Ab jetzt startet das Spiel über sein Symbol, ohne Browserleiste und auch ohne Internet.

Ruft Ihr Kind eine andere Seite auf, kann es Sie um Erlaubnis bitten. Sie bekommen die Anfrage in
Family Link und entscheiden dort.

## Wenn Chrome ganz gesperrt bleiben soll

Dann gibt es für das Spiel auf Android zurzeit keinen Weg. Eine einzelne Seite lässt sich in Family
Link nur über Chrome freigeben. Eine eigene App im Play Store gibt es nicht.

## iPhone und iPad

In den Einstellungen des Geräts: **Bildschirmzeit** → Ihr Kind → **Beschränkungen** →
**Inhaltsbeschränkungen** → **Webinhalte** → **Nur erlaubte Websites** → **Website hinzufügen** →
`https://games.fehntjer-woelfe.de`. Safari darf nicht gesperrt sein. Die App legen Sie in Safari über
„Teilen“ → „Zum Home-Bildschirm“ an.

## Amazon Fire mit Amazon Kids

Im Eltern-Dashboard von Amazon Kids beim Browser Ihres Kindes die Einstellung wählen, bei der nur
genehmigte und selbst hinzugefügte Seiten gehen, und `games.fehntjer-woelfe.de` hinzufügen.

## Was das Spiel dabei sendet

Als App sendet das Spiel nichts zusätzlich. Es ist kostenlos, ohne Werbung und ohne Käufe. Was mit
„Online“ ins Internet geht, steht im Spiel unter Zahnrad → Für Erwachsene.

Hintergrund: [ADR 0105](../decisions/0105-spielen-unter-family-link.md).
