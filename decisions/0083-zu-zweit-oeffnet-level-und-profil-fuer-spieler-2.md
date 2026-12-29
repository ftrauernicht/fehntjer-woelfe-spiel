# 0083 — Zu zweit Geschafftes öffnet das nächste Level; Spieler 2 am selben Gerät wählt sein Profil

- **Status:** Angenommen
- **Datum:** 2026-12-29
- **Betrifft:** `src/logik/erfolge.ts` (`vereint`), `src/logik/profile.ts` (`mitspielerWahl`, `mitspielerGilt`),
  `src/spiel/profil-ablage.ts`, `src/spiel/erfolge-ablage.ts`, `src/spiel/fanshop-ablage.ts`,
  `src/spiel/abgleich-ablage.ts`, `src/spiel/szene-menue.ts` (Seite „Wer ist Spieler 2?“),
  `src/spiel/szene-auswahl.ts`, `src/spiel/szene-probe.ts` (am Tor, Schilder), `src/spiel/pokal-anzeige.ts`,
  `src/spiel/spielstand.ts`, `werkzeug/zuzweit-pruefen.mjs`, `werkzeug/profile-pruefen.mjs`,
  `werkzeug/auswahl-pruefen.mjs`, `werkzeug/menue-pruefen.mjs`, `werkzeug/weiterspielen-pruefen.mjs`
- **Ändert:** aus [0078](0078-punkte-fuer-gemeinsam-geschaffte-level.md) Punkt 4 („öffnet kein weiteres
  Level“) und Punkt 7 („Spieler 2 lokal bekommt nichts“)
- **Hält fest an:** dem eigenen Teil „zusammen“ je Profil, „jede Medaille je Level einmal“, Meilensteinen
  und Bestenliste allein nur aus „erfolge“, dem Schild „2“ auf der Kachel (alles 0078); den Profilen aus
  [0047](0047-profile-auf-dem-geraet.md) mit Geheimbildern; dem Abgleich je Profil aus
  [0052](0052-weiterspielen-auf-anderen-geraeten.md)

## Kontext

Seit 0078 bringen zu zweit geschaffte Level Punkte, aber zwei Dinge blieben offen und wurden vom
Betreiber entschieden:

- Zu zweit Geschafftes öffnete kein Level. Ein Kind, das mit einem älteren Geschwister durch ein
  Level kam, fand danach allein trotzdem das nächste Level verschlossen. Das fühlt sich falsch an:
  Geschafft ist geschafft.
- Am selben Gerät bekam nur Spieler 1 etwas. Das Spiel wusste nicht, wer am zweiten Controller
  sitzt. Auf vielen Familiengeräten haben aber beide Kinder ein Profil.

## Entscheidung

1. **Zu zweit Geschafftes öffnet das nächste Level, lokal und online.** Welche Level offen sind und
   wo „Weiter“ beginnt, rechnet das Spiel aus beiden Teilen eines Profils zusammen
   (`vereint(erfolge, zusammen)` in `logik/erfolge.ts`, in der Ablage `geschafft()`). Online gilt
   dasselbe, denn dort schreibt ohnehin jedes Gerät seinem eigenen Profil gut (0078 Punkt 2).
   Gespeichert wird dafür nichts Neues; auch was vor dieser Änderung zu zweit geschafft wurde, öffnet
   jetzt.
2. **Medaillen, Meilensteine und Bestenliste allein bleiben getrennt.** „erfolge“ ändert sich durch
   ein Spiel zu zweit nicht. Unten auf der Kachel steht weiter das Ergebnis allein oder
   „Zu zweit: …“, die Medaillen tragen weiter das Schild „2“.
3. **Spieler 2 wählt sein Profil.** Nach „Hier am Gerät“ (und nach dem Hinweis am Tablet ohne
   Controller) kommt die Seite **„Wer ist Spieler 2?“**: je Profil auf diesem Gerät eine Kachel,
   außer dem von Spieler 1, dazu **„Ohne Profil“** und, solange Platz ist, **„Neu“**. Oben steht,
   wer Spieler 1 ist. Vorgewählt ist, wen Spieler 2 in dieser Sitzung zuletzt gewählt hat, sonst
   „Ohne Profil“.
   - Bedienung mit seinen Tasten (Pfeile wählen, Enter oder L), mit seinem Controller (Gamepad 2:
     Steuerkreuz oder Stick, A wählt, B zurück) oder mit dem Finger.
   - Hat das Profil Geheimbilder, tippt Spieler 2 sie, wie bei „Wer spielt?“.
   - „Neu“ ist der vorhandene Weg „Dein Name im Spiel“. Das neue Profil spielt dann als Spieler 2,
     Spieler 1 bleibt, wer er ist; die Frage nach Geheimbildern kommt erst, wenn das neue Profil
     selbst einmal Spieler 1 ist. „Ich hab schon einen Wolf“ gibt es von hier aus nicht.
   - Die Wahl gilt nur bis zum Neuladen der Seite (wie „gewählt“ in 0047) und erlischt, sobald das
     Profil selbst Spieler 1 wird oder gelöscht ist (`mitspielerGilt`). Ein Profil bekommt so nie
     zweimal Punkte für denselben Lauf.
4. **Am Ziel bekommen beide Profile, was ihnen zusteht**, nach denselben Regeln wie 0078: jedes in
   seinem Teil „zusammen“, mit Abschluss im Teil „fanshop“, jede Medaille je Level einmal. Spielt
   Spieler 2 ohne Profil, bekommt nur Spieler 1 etwas, wie bisher.
5. **Schilder und Zähler.** Hat Spieler 2 ein Profil, stehen über den Wölfen die Spielnamen beider
   Profile, sonst „Spieler 1“ und „Spieler 2“. Die Farben bleiben je Platz (rot, schwarz). Am Ziel
   steigt bei jedem Wolf sein „+N“ auf und fliegt in seinen eigenen Zähler: Spieler 1 links, Spieler 2
   rechts, der Rand in der Farbe seines Schilds, darunter sein Name.
6. **Abgleich je Profil.** Was Spieler 2 bekommt, wird mit dem Zugang seines Profils abgeglichen
   (`abgleichBald(id)`), sofern „Online“ an ist und sein Profil schon verbunden ist oder sich jetzt
   verbindet. Die Ablage führt dafür eine Warteschlange von Profilen; jedes hat sein eigenes Geheimnis
   im Teil „abgleich“.
7. **Bestenliste zu zweit lokal** reicht den Lauf weiter unter dem Profil von Spieler 1 ein.

## Begründung

- **Ein Satz für Kinder.** „Geschafft ist geschafft, allein oder zu zweit“ lässt sich erklären. Die
  Saison bleibt allein zu schaffen; geöffnet wird nur der Zugang. Wer etwas allein können will,
  sieht es weiter an den Medaillen ohne Schild und an der Bestenliste.
- **Online gleich wie lokal.** Eine Regel für beide Wege ist leichter zu verstehen als zwei. Online
  hat jedes Kind sein eigenes Gerät und sein eigenes Profil; dort war das Ergebnis immer schon
  seines. Ein starker Partner öffnet so höchstens ein Level, das das Kind mit ihm geschafft hat.
- **Gerechnet, nicht gespeichert.** `vereint` entsteht beim Lesen. Damit braucht es weder einen
  neuen Teil noch eine Umstellung, und der Abgleich bleibt, wie er ist.
- **Profil wählen statt anlegen müssen.** Die Seite zeigt nur, was auf dem Gerät schon da ist.
  „Ohne Profil“ steht gleichrangig daneben, damit Gäste, Eltern und Freunde ohne Umweg mitspielen.
- **Nur für die Sitzung.** Wer als Spieler 2 sitzt, wechselt oft. Ein gespeicherter Mitspieler
  bekäme sonst Punkte für Runden, die ein anderes Kind gespielt hat.
- **Ohne Zwischenspeicher für Spieler 2.** Seine Teile werden nur am Tor gelesen und gleich
  geschrieben (`profilTeilLesen`, `profilTeilSchreiben`). Was eine neuere Fassung geschrieben hat,
  bleibt wie bei Spieler 1 unangetastet.

## Verworfene Alternativen

- **Zu zweit öffnet nur lokal.** Dann hinge es vom Weg ab, ob ein geschafftes Level zählt, und das
  ist Kindern nicht zu erklären.
- **Zu zweit Geschafftes in „erfolge“ schreiben.** Dann kämen auch Platin allein und Meilensteine
  dazu; das bleibt verworfen wie in 0078.
- **Spieler 2 dauerhaft merken.** Siehe Begründung: falsche Gutschriften, sobald jemand anders sitzt.
- **Geheimbilder für Spieler 2 überspringen.** Dann könnte ein Geschwister sich als Spieler 2 mit
  fremdem Profil Punkte holen. Die Bilder schützen gerade vor dieser Verwechslung (0047).
- **Spieler 2 trägt den Look seines Profils.** Wäre stimmig, verlangt aber eine zweite umgefärbte
  Textur im Level und bleibt ein eigener Schritt.

## Konsequenzen

- „Zu zweit“ am selben Gerät hat eine Seite mehr. Sie lässt sich mit einem Tipp auf „Ohne Profil“
  oder dem eigenen Profil schließen.
- Die Levelauswahl beider Profile öffnet nach einem Spiel zu zweit das nächste Level.
- Ältere Fassungen, die noch kurz in offenen Tabs laufen, öffnen zu zweit Geschafftes nicht; sie
  lesen „zusammen“ für die Offenheit nicht. Verloren geht nichts.
- Prüfungen: `vereint` und `offen` (`auswahl-pruefen.mjs`, dort auch im Spiel: zu zweit Geschafftes
  öffnet das nächste Level); Mitspielerregel und Ablage (`profile-pruefen.mjs`); Spieler 2 mit Profil
  bekommt Punkte, zwei „+N“, Namen über den Wölfen, nächstes Level für beide offen, Gast ohne Profil
  nur Spieler 1 (`zuzweit-pruefen.mjs`); die Seite „Wer ist Spieler 2?“ mit Pfeilen, L, einem
  nachgebauten Gamepad 2, Geheimbildern und „Neu“ (`profile-pruefen.mjs`), mit Maus und Finger
  (`menue-pruefen.mjs`); beide Profile eines Geräts beim Dienst
  (`weiterspielen-pruefen.mjs`).
- Offen: der Look von Spieler 2 im Level; ob die Bestenliste zu zweit lokal beide Namen zeigen soll.
