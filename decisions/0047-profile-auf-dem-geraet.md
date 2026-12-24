# 0047 — Profile auf dem Gerät: eine Liste, ein Namensraum je Kind, Namen aus Wortlisten

- **Status:** Angenommen. Speicher und Namen sind gebaut; die Profilwahl auf dem Bildschirm folgt,
  sobald der Eigentümer die [Wortlisten](../plaene/2026-12-24-namen-wortlisten.md) durchgesehen hat.
- **Datum:** 2026-12-24
- **Setzt um:** Stufe 4 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md),
  [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 1
- **Ändert:** wo der Fortschritt aus [0034](0034-levelauswahl-und-fortschritt.md) liegt
- **Betrifft:** Speicher im Browser, Messwerkzeuge, künftig Fanshop und Punkte

## Entscheidung

1. **Eine Liste, ein Namensraum je Profil.** Unter `fehntjer-woelfe:profile` stehen nur die
   Profile und wer gerade spielt. Alles, was ein Kind erspielt, liegt unter
   `fehntjer-woelfe:profil:<id>:<teil>` – heute `erfolge`, später `punkte`, `fanshop`. Regel in
   `src/logik/profile.ts`, Speicher in `src/spiel/profil-ablage.ts`.
2. **Ein Profil ist nur, was man zum Wiedererkennen braucht:** zufällige ID, Name aus den
   Wortlisten mit Zahl, eine Farbe, auf Wunsch ein Bildcode. Höchstens 8 je Gerät.
3. **Namen nur aus Wortlisten** (`src/logik/namen.ts`): Adjektiv, nach dem Geschlecht des
   Nomens gebeugt, Nomen, Zahl – „Flinker Wolf 7“, „Flinke Möwe 12“, „Flinkes Reh 3“.
   54 Adjektive, 137 Nomen, 7.395 Namen ohne Zahl. Gleiche Namen sind erlaubt; auf einem Gerät
   bekommen sie verschiedene Zahlen. Die Zahl läuft bis 99 ohne 14, 18, 28, 69, 74, 84, 88.
4. **Der Bildcode** besteht aus drei von neun Bildzeichen (Ball, Wolf, Stern, Pokal, Möwe,
   Mühle, Sonne, Schuh, Boot). Er ist zuerst aus. Er schützt vor Verwechslung unter
   Geschwistern, nicht vor Angriffen: 729 Möglichkeiten, offen im Browser. So steht es auch im Spiel.
5. **Profilwahl beim Start nur, wenn es etwas zu wählen gibt:** bei mehr als einem Profil oder
   wenn eines einen Bildcode hat (`mussWaehlen`). Ein einziges Profil ohne Code spielt sofort,
   wie vorher. `?level=` führt weiter direkt ins Level.
6. **Geschrieben wird erst, wenn es etwas zu merken gibt.** Wer das Spiel nur öffnet, hinterlässt
   nichts im Speicher. Bis zum ersten Sieg ist das Profil vorläufig.
7. **Die Umstellung:** Gibt es noch keine Profilliste, aber den alten Schlüssel
   `fehntjer-woelfe:erfolge`, wird er unverändert das erste Profil. Reihenfolge: erst die Daten,
   dann die Liste, dann wird der alte Schlüssel gelöscht – und nur, wenn beides zurückgelesen
   stimmt. Nimmt der Speicher nichts an, gilt der alte Fortschritt für die Sitzung und bleibt liegen.
8. **Schutz gegen kaputten Speicher:** Kaputte Einträge fallen weg, Unbekanntes bleibt stehen.
   Liegen Daten eines Profils im Speicher, das in der Liste fehlt, kommt es mit neuem Namen
   wieder (`wiederfinden`). Hat eine neuere Fassung die Liste geschrieben, schreibt diese
   Fassung gar nichts – auch keinen Fortschritt.
9. **Löschen** räumt zuerst alles mit dem Präfix des Profils, dann den Eintrag. Es steht nur
   hinter der Elternschranke.
10. **Landschaft und Touch bleiben Geräte-Einstellungen** (`fehntjer-woelfe:einstellungen`).

## Begründung

- **Namensraum statt eines großen Spielstands:** Ein Teil hängt sich an, ohne dass die Liste
  oder ein anderer Teil davon weiß. Der Fanshop schreibt `teilSchreiben("fanshop", …)` und
  leert mit `beiWechsel` seinen Zwischenspeicher. Löschen findet ihn trotzdem, über das Präfix.
- **Der alte Schlüssel wird gelöscht, nicht als Sicherung behalten.** Eine liegen gebliebene
  Kopie würde beim „Neues Spiel“ nicht mitgelöscht und tauchte nach einer kaputten Liste wieder
  auf. Verloren geht trotzdem nichts: Gelöscht wird erst, wenn die neue Stelle zurückgelesen ist.
- **Ganze Wörter streichen statt Paare sperren.** 7.395 Paare liest niemand verlässlich durch.
  Ein Wort, das in auch nur einem Paar kippt („flott“, „Schnecke“, „Moor“), fliegt ganz. Gesperrt
  sind nur drei Paare, deren Wörter allein gut sind („Goldener Bär“). Gestrichenes steht mit
  Grund in `werkzeug/namen-uebersicht.mjs`, und `werkzeug/profile-pruefen.mjs` wird rot, wenn
  es zurückkommt.
- **Keine Personen unter den Nomen** (Torwart, Stürmer): Sie tragen ein Geschlecht, Tiere und
  Dinge nicht. **Keine Farben außer Gold, Silber und bunt:** Rot, Schwarz, Braun, Grün, Grau und
  Blau sind politisch, rassistisch oder anders belegt; „Grauer Wolf“ ist das Zeichen einer
  rechtsextremen Bewegung.
- **Nach dem Geschlecht gebeugt, ohne Artikel:** So klingt ein Name wie ein Name. Adjektive mit
  Sonderbeugung (dunkel, müde, hoch) stehen nicht in der Liste, damit eine einzige Regel reicht.
- **Zufall für IDs und Namen aus `crypto`,** nicht aus `logik/zufall.ts`: Der Simulationszufall
  bleibt unberührt, die Bot-Bestwege spielen gleich nach.

## Verworfen

- **Eingabe des Namens mit Filter.** Ein Filter findet nicht jeden Klarnamen und nicht jede
  Gemeinheit; die Wortliste schließt beides aus.
- **Fortschritt in die Profilliste schreiben.** Dann müsste jeder neue Teil die Liste kennen,
  und ein kaputter Fanshop-Eintrag risse die Profile mit.
- **Bildcode als Schutz bezeichnen.** Wer die Entwicklerwerkzeuge öffnet, liest ihn. Das ehrlich
  zu sagen ist besser als falsche Sicherheit.

## Folgen

- `werkzeug/profile-pruefen.mjs` prüft Namen, Regel und Speicher (Umstellung, nichts geschrieben
  ohne Anlass, kaputte Liste, neuere Fassung, Wechsel, Löschen samt Namensraum).
- `menue-pruefen.mjs` und `auswahl-pruefen.mjs` lesen den Fortschritt aus dem Namensraum des
  aktiven Profils; `menue-pruefen` setzt ihn über den alten Schlüssel und prüft so die Umstellung mit.
- „Neues Spiel“ löscht den Fortschritt des aktiven Profils. Ob es Punkte und Fanshop-Besitz
  mitnimmt, entscheidet, wer sie baut.
