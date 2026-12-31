# 0047 — Profile auf dem Gerät: eine Liste, ein Namensraum je Kind, Namen aus Wortlisten

- **Status:** Angenommen. Die [Wortlisten](../plaene/2026-12-24-namen-wortlisten.md) hat der Betreiber
  am 24.12.2026 freigegeben, alle Grenzfälle bleiben drin.
- **Datum:** 2026-12-24
- **Setzt um:** Stufe 4 des [Plans](../plaene/2026-12-23-menue-profile-koop-shop-touch.md),
  [0044](0044-profile-koop-level-und-fell-im-fanshop.md) Punkt 1
- **Ändert:** wo der Fortschritt aus [0034](0034-levelauswahl-und-fortschritt.md) liegt
- **Ersetzt:** Punkt 3 von [0045](0045-hauptmenue-vor-der-levelauswahl.md) („Neues Spiel“ fragt nur, wenn etwas verloren ginge)
- **Betrifft:** Speicher im Browser, Messwerkzeuge, künftig Fanshop und Punkte
- **Ergänzt durch:** [0052](0052-weiterspielen-auf-anderen-geraeten.md) (der Abgleich-Dienst aus Punkt 13, lokal gebaut)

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
5. **„Wer spielt?“ beim Start nur, wenn es etwas zu wählen gibt:** bei mehr als einem Profil oder
   wenn eines einen Bildcode hat (`mussWaehlen`). Dann gibt es dort kein Zurück, bis ein Kind sich
   gewählt und gegebenenfalls seinen Code getippt hat; das gilt bis zum Neuladen der Seite. Ein
   einziges Profil ohne Code spielt sofort. `?level=` führt weiter direkt ins Level.
6. **Auf einem frischen Gerät fragt das erste „Los!“ (oder „Level“) nach dem Namen:** gewürfelt,
   „Neu würfeln“ so oft man will, dazu eine von acht Farben, dann „Das bin ich!“. Wer das Spiel
   nur öffnet, hinterlässt nichts im Speicher. Nur wer über `?level=` direkt ins Level geht (die
   Messwerkzeuge), bekommt beim ersten Sieg still ein Profil mit gewürfeltem Namen.
7. **„Neues Spiel“ gibt es nicht mehr** (Betreiber, 24.12.2026: Wer die Level durch hat,
   hat sie durch). Wer von vorn will, legt ein neues Profil an. Fortschritt wird nie
   gelöscht, nur mit dem ganzen Profil hinter der Elternschranke.
8. **Die Umstellung:** Gibt es noch keine Profilliste, aber den alten Schlüssel
   `fehntjer-woelfe:erfolge`, wird er unverändert das erste Profil. Reihenfolge: erst die Daten,
   dann die Liste, dann wird der alte Schlüssel gelöscht – und nur, wenn beides zurückgelesen
   stimmt. Nimmt der Speicher nichts an, gilt der alte Fortschritt für die Sitzung und bleibt liegen.
9. **Schutz gegen kaputten Speicher:** Kaputte Einträge fallen weg, Unbekanntes bleibt stehen.
   Liegen Daten eines Profils im Speicher, das in der Liste fehlt, kommt es mit neuem Namen
   wieder (`wiederfinden`). Hat eine neuere Fassung die Liste geschrieben, schreibt diese
   Fassung gar nichts – auch keinen Fortschritt.
10. **Hinter der Elternschranke** („Für Erwachsene“ → „Profile“): Bildcode ausschalten, wenn ein
    Kind ihn vergessen hat, und Löschen mit Rückfrage („Nein“ vorgewählt). Löschen räumt zuerst
    alles mit dem Präfix des Profils, dann den Eintrag.
11. **Den Bildcode schaltet ein Kind selbst ein**, in den Einstellungen unter seinem Namen; zweimal
    getippt zur Probe.
12. **Landschaft und Touch bleiben Geräte-Einstellungen** (`fehntjer-woelfe:einstellungen`).
13. **Ein Server-Abgleich ist vorgesehen, aber nicht gebaut:** Später soll ein Server je Profil-ID den
    Stand halten, damit ein Kind an jedem Gerät weiterspielt. Darum ist alles, was zu einem Profil
    gehört, ohne Konflikt zusammenführbar (`src/logik/abgleich.ts`, `profilZusammen`): Fortschritt
    je Level als Bestes (Rang und Bälle Maximum, Zeit Minimum), Besitz als Vereinigung, Name,
    Farbe und Code sowie unbekannte Teile nach dem jüngeren Zeitpunkt. Jeder Teil und jeder
    Profileintrag trägt dafür `geaendert` (ms). Die Funktionen sind vertauschbar und wiederholbar.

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
- **Kein Löschen von Fortschritt, Punkte kein Zähler:** Eine Löschung lässt sich mit einem zweiten
  Gerät nicht vereinigen, das andere brächte alles zurück. Ein Punktezähler auf zwei Geräten lässt
  sich nicht zusammenzählen, ohne doppelt zu zählen. Punkte sollen sich darum aus dem Fortschritt
  ergeben, abzüglich der Preise dessen, was man besitzt; beides ist zusammenführbar.
- **Der Wolf bleibt, wie er ist; die Farbe steht dahinter.** Ein eingefärbter Wolf widerspräche der
  Marke (CLAUDE.md); Fell im Fanshop ist die einzige Ausnahme (ADR 0044).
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

- `werkzeug/profile-pruefen.mjs` prüft Namen, Regel, Zusammenführen, Speicher (Umstellung, nichts
  geschrieben ohne Anlass, kaputte Liste, neuere Fassung, Wechsel, Löschen samt Namensraum) und die
  Oberfläche mit Tasten und Mausklicks.
- `menue-pruefen.mjs` und `auswahl-pruefen.mjs` gehen durch die Namenswahl beim ersten „Los!“ und
  lesen den Fortschritt aus dem Namensraum des aktiven Profils.
- Wer einen neuen Teil baut, der nur wächst (Fanshop-Besitz), legt ihn als Menge
  `{ version, dinge, geaendert }` an und trägt ihn in `TEIL_ART` in `abgleich.ts` ein.

## Nachtrag 31.12.2026: Namen und Fortschritt vom Betreiber (0094)

Mit dem Leitstand (Stufe 3 von [0094](0094-levelmaker-und-markt.md)) kann der Betreiber einem
Online-Profil einen Freitextnamen geben und Punkte und Fortschritt ändern. Das geht nur als Ereignis,
das der Abgleich wie eine Menge zusammenführt; der Grundsatz von oben (alles lässt sich ohne Konflikt
vereinigen) bleibt. Kinder wählen ihren Namen weiter aus den Wortlisten.
