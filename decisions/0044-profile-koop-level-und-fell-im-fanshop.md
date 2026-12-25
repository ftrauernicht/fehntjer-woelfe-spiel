# 0044 — Namen aus Wortlisten, Koop in eigenen Leveln, Fell im Fanshop frei

- **Status:** Angenommen
- **Datum:** 2026-12-23
- **Baut auf:** [0003](0003-keine-werbung-sondern-spenden.md), [0004](0004-offline-zuerst-backend-spaeter.md), [0043](0043-menue-editor-fanshop-teilen-vorgemerkt.md)
- **Betrifft:** Profile, Koop-Level, Level-Editor, Fanshop, Markenregeln in `CLAUDE.md`
- **Plan:** [Menü, Profile, Freunde, Fanshop, Koop und Touch](../plaene/2026-12-23-menue-profile-koop-shop-touch.md)

## Anlass

Der Betreiber hat die offenen Fragen des Plans am 23.12.2026 beantwortet.

## Entscheidung

1. **Profilnamen entstehen nur aus Wortlisten**, etwa „Flinker Wolf 7“. Eine freie Eingabe gibt
   es nicht, damit keine Klarnamen von Kindern entstehen. Die Listen müssen viele
   kindgerechte Kombinationen hergeben.
   - Doppelte Namen sind erlaubt. Eindeutig ist ein Profil durch seine zufällige interne ID,
     nicht durch den Namen. Wo zwei gleiche Namen nebeneinanderstehen, unterscheidet sie die
     Zahl.
2. **Was nur zu zweit geht, steht nur in eigenen Koop-Leveln.** Ein Einzellevel lässt sich
   immer allein schaffen.
   - Jedes Level trägt, ob es für einen oder für mehrere Spieler gebaut ist. Der künftige
     Editor fragt das beim Anlegen und bietet danach an, was dazu passt, z. B. Koop-Platten
     nur in Koop-Leveln.
   - `level:pruefen` prüft das: Ein Einzellevel darf keine Koop-Bausteine enthalten.
3. **Im Fanshop dürfen sich Fellfarbe und Fellmuster ändern.** Das ist eine bewusste
   Ausnahme von den Markenregeln in `CLAUDE.md`, und sie gilt nur für das, was ein Kind im
   Fanshop selbst wählt.
   - Der Wolf, wie er ausgeliefert wird und wie er auf allen Bildern außerhalb des Spiels
     erscheint, bleibt wolfsgrau mit blauen Augen in Vereinsrot.
   - Die übrigen Regeln gelten weiter, auch für jeden Fanshop-Artikel: keine Reißzähne,
     Pfoten statt Handschuhe, keine Sponsorenlogos, keine echten Vereine.
4. **Ein GitHub-Link ist vorgesehen, aber nicht da.** Das Repository bleibt privat. Im
   Über-Bereich steht ein Platz dafür, der erst gefüllt wird, wenn das entschieden ist.
   *Nachtrag 24.12.2026:* Das Repository wird öffentlich, siehe
   [ADR 0055](0055-repo-oeffentlich-lizenz-ci-dependabot.md).
5. **Der Spendenweg des Vereins ist ein Platzhalter**, bis der Verein seinen eigenen Weg
   nennt (ADR 0003). Die beiden Wege bleiben getrennt beschriftet.

## Folgen

- Die Markenregeln in `CLAUDE.md` bekommen einen Satz, der auf diese Ausnahme zeigt.
  Sonst hält der nächste, der dort liest, einen pinken Wolf im Fanshop für einen Fehler.
- Der Level-Typ (allein oder zu zweit) wird ein Feld der Leveldaten, sobald es das erste
  Koop-Level gibt.
