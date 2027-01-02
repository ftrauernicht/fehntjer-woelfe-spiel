# 0109 — Einwilligung zu „Online“ und sicheres Löschen beim Dienst

- **Status:** Angenommen
- **Datum:** 2027-01-02
- **Ergänzt:** [0052](0052-weiterspielen-auf-anderen-geraeten.md) (Löschen beim Dienst), [0066](0066-ein-schalter-online.md) (der eine Schalter), [0096](0096-leitstand.md) und [0103](0103-leitstand-stufe-3.md) (Protokoll und Korrekturen), [0099](0099-levelmarkt.md) und [0101](0101-markt-moderation-im-leitstand.md) (Markt), [0106](0106-eltern-pin.md) (Eltern-PIN)
- **Betrifft:** `src/logik/einwilligung.ts` (neu), `src/logik/loeschauftraege.ts` (neu), `src/spiel/einwilligung.ts` (neu), `src/spiel/online.ts`, `src/spiel/abgleich-ablage.ts`, `src/spiel/levelmaker-ablage.ts`, `src/spiel/szene-menue.ts` (Seiten „Online einschalten?“, „Empfohlen: Eltern-PIN festlegen“, „Online ausschalten“, Frage an die Eltern beim Start), `src/logik/spenden.ts`, `src/logik/levelmarkt.ts`, `server/abgleich-dienst.mjs`, `server/datenbank.mjs` (Teil „grab-1“), `server/levelmarkt.mjs`, `server/bestenliste.mjs`, `server/leitstand/schema.mjs` (Teil „loeschen-1“), `server/leitstand/seite/leitstand.js`, die Prüfwerkzeuge dazu

## Kontext

Vor der ersten Runde mit Eltern wurde die Online-Seite des Spiels auf Datenschutz geprüft, einmal
juristisch, einmal aus Sicht von Eltern. Die wichtigsten Befunde:

- Der Schalter „Online“ ist die Stelle, an der Eltern entscheiden, ob Daten ihres Kindes an den
  Server gehen. Die Seite dazu erklärte das, war aber keine Einwilligung im Sinne von Art. 6
  Abs. 1 lit. a und Art. 8 DSGVO: Es fehlten Punkte (anonyme Zähler, Rückfragenummer, Einsicht des
  Betreibers, Quizdaten), der Knopf hieß nur „An“, und nachweisen (Art. 7 Abs. 1) ließ sich nichts.
- Löschen beim Dienst ging einmal hinaus und wurde vergessen. Ohne Netz im falschen Moment blieb die
  Kopie auf dem Server liegen, bis die Frist von 18 Monaten sie wegräumt.
- „Online“ ausschalten ließ die Kopie auf dem Server stehen, ohne das zu sagen, und ohne einen Weg,
  sie gleich mit zu löschen.
- Vom Betreiber entfernte Markt-Level blieben ohne Frist liegen. Die öffentliche Liste zeigte die
  Einreichzeit auf die Millisekunde und das Ergebnis des Erbauers.
- Korrekturen der Bestenliste und die Gründe dazu im Protokoll des Leitstands blieben stehen, wenn
  das Profil gelöscht wurde.
- Die Spendenkarte sagte nicht, dass PayPal aufgeht.

Vom Betreiber vorgegeben und nicht Teil dieser Entscheidung: Fehlerberichte bleiben zuerst an,
„Level im Markt teilen“ bleibt zuerst an, Sicherungen bleiben, wie sie sind.

## Entscheidung

### Die Seite „Online einschalten?“ ist die Einwilligung

1. **Vor dem Einschalten steht auf der Seite, was dann an den Server geht**, je ein Punkt mit Bild:
   Weiterspielen (Profil mit ausgewürfeltem Namen, Fortschritt, Fanshop, Klasse und Jugend fürs
   Quiz), Bestenliste, zu zweit online, Markt (Level sind für alle sichtbar, Teilen ist an und lässt
   sich auf derselben Seite mit „Level im Markt teilen“ ausschalten), anonyme Zähler, die
   Rückfragenummer und dass der Betreiber Profile ansehen und Einträge der Bestenliste berichtigen
   kann. Ein Punkt erscheint nur, wenn der Bau die Funktion hat. „Mehr dazu“ hat die genauen Sätze,
   auch zu Zählern, Quizdaten, Rückfragenummer und Einsicht.
2. **Der Knopf trägt den bestätigenden Satz „Ich bin erwachsen und schalte Online ein“.** Vorgewählt
   ist „Zurück“; Enter oder Esc schalten nichts ein.
3. **Das Gerät merkt sich Zeitpunkt und Fassung** unter `fehntjer-woelfe:einwilligung`
   (`{ fassung, zeit }`). Das geht nie an den Server, auch nicht im Abgleich. Ist Online an, sagt die
   Seite „Seit <Datum> geht an den Server des Spiels:“.
4. **Fassung.** `EINWILLIGUNG_FASSUNG` in `src/logik/einwilligung.ts` steigt, wenn eine Funktion
   dazukommt oder mehr an den Server geht. Die Sätze der Seite und diese Zahl ändern sich gemeinsam.
5. **Ohne gültige Einwilligung ruht „Online“.** Der gespeicherte Schalter bleibt, aber das Spiel
   behandelt ihn wie aus: kein Abgleich, keine Zähler, kein Markt, kein Fanshop. Das betrifft Geräte,
   auf denen Online vor dieser Fassung eingeschaltet wurde, und jede spätere Erhöhung der Fassung.
   Beim Start fragt das Spiel dann einmal je Sitzung: „Gib das Gerät kurz deinen Eltern“, darunter
   für die Eltern „„Online“ ruht, bis ein Erwachsener zustimmt. Auf diesem Gerät bleibt alles.“ Mit
   „Später“ geht es ohne Online weiter; „Weiter“ führt über die Elternschranke zur Seite.

### Eltern-PIN empfohlen

6. **Ohne Eltern-PIN (ADR 0106) kommt vor der Seite „Online einschalten?“ die Empfehlung**
   „Empfohlen: Eltern-PIN festlegen“: Nur wer die PIN kennt, kommt dann an „Online“ und die anderen
   Schalter für Erwachsene; die Zahl-Aufgabe schaffen manche Kinder auch allein. „PIN festlegen“ ist
   vorgewählt, „Ohne PIN weiter“ führt direkt zur Seite. Ein Zwang ist es nicht. Ist Online schon
   an oder eine PIN gesetzt, entfällt die Empfehlung.

### Löschen beim Dienst kommt sicher an

7. **Eine Warteschlange auf dem Gerät**, unabhängig vom Profil: `fehntjer-woelfe:loeschen` hält je
   Auftrag Profil-ID, Geheimnis und seit wann. „Profil löschen“ und „Ausschalten und online löschen“
   legen Aufträge dort ab, statt einmal zu senden.
8. **Wiederholt wird beim Start, beim Einschalten von Online, wenn das Netz wiederkommt, und alle
   zehn Minuten, solange etwas ansteht.** Ein Auftrag ist erledigt bei 200, 404 (nie angekommen)
   und 410 (schon gelöscht), außerdem bei 403 (das Geheimnis gilt nicht mehr, die Karte wurde
   anderswo erneuert) und 400 (wird beim Wiederholen nicht besser). Kein Netz, 5xx und 429 lassen ihn
   stehen.
9. **Zwei Tabs.** Wo der Browser `navigator.locks` kennt, arbeitet nur ein Tab die Liste ab.
   Unabhängig davon nimmt jeder Tab nur den erledigten Auftrag aus dem frisch gelesenen Stand, nie die
   ganze Liste von vorhin: Was der andere Tab dazulegt, geht nicht verloren. Schicken beide denselben,
   bekommt der zweite 410 und ist ebenso fertig.
10. **Solange ein Auftrag für ein Profil ansteht, gleicht es nicht ab.** Die Seite „Online“ sagt in
    Rot: „Löschen auf dem Server steht noch aus. Das Spiel versucht es wieder, sobald es Internet
    hat.“ Die Frage „… löschen?“ sagt bei einem verbundenen Profil: „Alle Pokale dieses Profils sind
    dann weg, auch auf dem Server. Ohne Internet holt das Spiel das dort nach.“

### „Online ausschalten“ fragt, was mit der Kopie geschieht

11. Gibt es auf dem Gerät Profile mit einer Kopie auf dem Server, führt „Online ausschalten“ (auf
    der Seite „Online“ und in der Ersteinrichtung) zu einer Wahl:
    - „Nur ausschalten“: Die Kopie auf dem Server bleibt. Nach 18 Monaten ohne Spielen löscht der
      Server sie von selbst.
    - „Ausschalten und online löschen“: Löscht die Profile dieses Geräts auf dem Server, mit
      Bestenliste und Markt-Leveln, über die Warteschlange. Auf dem Gerät bleibt alles; die Profile
      sind danach nicht mehr verbunden.

    „Zurück“ ist vorgewählt. Ohne Kopie auf dem Server schaltet „Online ausschalten“ direkt aus.

### Das Grab merkt sich das Geheimnis

12. **`abgleich_geloescht` bekommt eine Spalte `hash`** (Teil „grab-1“): der Hash des Geheimnisses,
    mit dem gelöscht wurde. Wer dieses Geheimnis noch hat (ein zweites Gerät, ein alter Tab), bekommt
    410 und legt das Profil nicht wieder an, wie bisher. Neu: Der erste Abgleich mit einem anderen
    Geheimnis darf unter derselben ID neu anfangen; dann verschwindet das Grab. So geht „Ausschalten
    und online löschen“, später wieder einschalten. Ein Grab ohne Hash (von vorher) sperrt weiter.

### Markt und Bestenliste

13. **Vom Betreiber entfernte Level werden 90 Tage nach dem Entfernen endgültig gelöscht**, ebenso
    die Level eines Erbauers oder Miterbauers, der seit mehr als 90 Tagen gesperrt ist; mit ihnen
    gehen Stimmen, Favoriten und Meldungen. Bis dahin kann der Betreiber im Leitstand zurückholen oder
    entsperren. Ausgeblendete Level (der Betreiber hat noch nicht entschieden) bleiben.
14. **Die öffentliche Einreichzeit nur auf den Tag genau** (Beginn des Tages in UTC), in Markt und
    Bestenliste. Intern bleibt die genaue Zeit; sie ordnet Gleichstände.
15. **Was der Erbauer beim Einreichen geschafft hat, geht nicht mehr hinaus** (`erbauerSchaffte`).
    Das Spiel zeigte es nirgends, und eine Zeit je Level und Kind ist mehr, als der Markt braucht. Der
    Leitstand sieht es weiter.
16. **Aufgeräumt wird auch, wenn Bestenliste oder Markt im Dienst aus sind.** Was vorher eingereicht
    wurde, hält sich an dieselben Fristen.

### Leitstand

17. **Mit einem Profil gehen auch die Korrekturen seiner Bestenlisten-Einträge und die Gründe im
    Protokoll** (Teil „loeschen-1“). `protokoll_geloeschte()` leert wie bisher Einträge zu
    gelöschten Profilen, jetzt samt Grund, macht Einträge zu Läufen, die es nicht mehr gibt, zu
    „lauf-geloescht“ ohne Ziel, Werte und Grund, und löscht Korrekturen, deren Kennung es nicht mehr
    gibt. Dass es einen Eingriff gab, bleibt stehen. Der Löscher bekommt dafür nur: `grund` leeren,
    die Kennung der Korrekturen lesen, Korrekturen löschen, und zwei Funktionen des Lesers
    (`laeufe_vorhanden`, `kennungen_vorhanden`), die nur Nummern und Kennungen zurückgeben. Die Seite
    zeigt solche Einträge mit „Eintrag inzwischen gelöscht“.
18. **Die Schwelle der Zähler heißt im Leitstand „weniger als 5 Meldungen (Gerät und Tag)“.** Der
    Code sagt das schon; von „5 Geräten“ war nur in Texten außerhalb des Codes die Rede.

### Kleineres

19. Die Spendenkarte „Für die Entwicklung“ sagt: „Geht privat an den Macher dieses Spiels, nicht an
    den Verein. Öffnet PayPal.“ Seiten nach außen öffnen mit `noopener,noreferrer`.

## Begründung

- **Einwilligung auf der Seite selbst statt eines eigenen Formulars:** Eltern sehen die Punkte genau
  dort, wo sie einschalten, in der Länge, die am Handy lesbar ist. Die genauen Sätze stehen eine
  Seite weiter, die Datenschutzerklärung daneben.
- **Fassung statt Textvergleich:** Eine Zahl lässt sich prüfen und ändert sich bewusst. Ein
  Prüfsummenvergleich der Sätze würde bei jedem Komma neu fragen.
- **Ruhen statt Ausschalten:** Der Schalter bleibt, wie die Eltern ihn gestellt haben. Mit einer
  Bestätigung ist alles wieder da, ohne dass ein Profil neu verbunden werden muss.
- **Nur auf dem Gerät gemerkt:** Ein Nachweis beim Server bräuchte eine Kennung der Eltern. Das Spiel
  hat keine und soll keine bekommen (ADR 0047, 0066).
- **403 und 400 beenden einen Löschauftrag:** Sie werden beim Wiederholen nicht besser. Bei 403 darf
  dieses Gerät das Profil nicht mehr löschen, weil die Karte anderswo erneuert wurde; die Kopie
  gehört dann dem Gerät mit der neuen Karte.
- **Grab mit Hash:** Ohne ihn hätte „online löschen, später wieder einschalten“ ein Profil für immer
  gesperrt, weil die ID auf dem Gerät bleibt.
- **90 Tage für Entferntes:** So lange bleibt Zeit für Rückfragen und Zurückholen, danach gibt es
  keinen Grund, ein Level aufzuheben, das niemand sieht.

## Verworfene Alternativen

- **Einwilligung beim Server speichern:** braucht eine Kennung der Eltern, siehe oben.
- **Online ohne Einwilligung hart ausschalten:** Eltern, die schon eingeschaltet hatten, müssten
  Profile neu verbinden; ruhen reicht.
- **Eltern-PIN verpflichtend:** Für eine Familie mit einem Gerät und kleinen Kindern ist die
  Zahl-Aufgabe genug. Empfohlen, nicht erzwungen.
- **Löschen bei jedem Fehler verwerfen, wie bisher:** genau der Befund.
- **Ausgeblendete Level nach 90 Tagen löschen:** Der Betreiber hat über sie noch nicht entschieden.
  Löschen ohne Entscheidung träfe auch Level, die nur jemand zu Unrecht gemeldet hat.

## Konsequenzen

- Reihenfolge beim Ausrollen: erst der Dienst (Migration „grab-1“ läuft beim Start oder mit
  `server/abgleich-einrichten.mjs migrieren`), dann der Leitstand (`server/leitstand/einrichten.mjs
  migrieren` durch den Eigentümer, Teil „loeschen-1“), dann das Spiel. Ein neues Spiel gegen einen
  alten Dienst liefe auch, nur ohne die Regel zum Neuanfang nach dem Grab.
- Geräte mit Online an sehen einmal die Frage an die Eltern. Bis jemand bestätigt, ruht Online.
- Die Datenschutzerklärung beschreibt den Stand nach dieser Entscheidung; sie wird getrennt
  überarbeitet.
- Offen:
  - Ein Gerät mit einem noch älteren Geheimnis (Karte dazwischen erneuert) könnte nach einem Grab
    neu anlegen, weil das Grab nur das letzte Geheimnis kennt.
  - Eingereichte, noch nicht nachgespielte Läufe und Entwurfsmarken des Markts auf dem Gerät nach
    „online löschen“: Der Dienst antwortet mit 410, das Spiel räumt sie nicht eigens weg.
