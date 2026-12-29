# 0042 — Die Möwe kommt, wenn man wegschaut, und das Brötchen bleibt freiwillig

- **Status:** Angenommen
- **Datum:** 2026-12-23
- **Baut auf:** [0033](0033-level-sind-austauschbar.md), [0036](0036-laenge-ist-eine-regel.md), [0038](0038-eine-landschaft-hinter-dem-level.md), [0040](0040-fahrgeschaefte-fahren-nach-der-uhr.md)
- **Betrifft:** `src/logik/hafen.ts`, `src/spiel/hafen.ts`, `src/logik/hafen-zier.ts`, `kunst/hafen-kulisse.mjs`, Level „Im Hafen“

## Anlass

Der Betreiber hat den [Entwurf](../plaene/2026-12-20-im-hafen.md) freigegeben: Der Ablauf
bleibt so, das Brötchen bleibt freiwillig. Fakten: [Der Kutterhafen](../wissen/2026-12-20-der-kutterhafen.md).

## Entscheidung

1. **Die Möwe folgt festen Regeln, ohne Zufall** (`MOEWE` in `logik/hafen.ts`). Wer ein
   Brötchen trägt, hat sie hinter sich. Schaut man zu ihr, weicht sie auf neun Kacheln zurück.
   Dreht man ihr den Rücken zu, kommt sie mit 2,5 Kacheln je Sekunde näher. Unter einer Markise
   bleibt sie fünf Kacheln weg. Nach einem Klau hat man 2,5 Sekunden Ruhe.
2. **Ein Klau kostet keinen Treffer.** An der Bude gibt es ein neues Brötchen. Wer nur
   durchläuft, nimmt keins: Man muss an der Theke hochspringen.
3. **Ein Ball, der in ihre Richtung getreten wird, verscheucht sie** auf 14 Kacheln. Treffen
   musste er sie zuerst, aber das gelang nie: Der Ball rollt flach und langsam, die Möwe fliegt
   hoch und weicht zurück, sobald man sich umdreht. Kein Tier kommt zu Schaden.
4. **Drei Hungrige.** Die Hafenkatze gibt einen Bronzepokal. Sie kam gegenüber dem Entwurf
   dazu, damit man die Regel gleich am Anfang einmal erfolgreich anwendet. Der Fischer lässt
   danach seinen Kran laufen, der Seehund gibt den Goldpokal. Was noch bewacht wird, ist blass
   und lässt sich nicht nehmen.
5. **Das Netz gibt nur einen Pokal frei, keine Bälle.** Bälle aus dem Netz hätten die Zahl
   für Platin vom Treffen der Winde abhängig gemacht.
6. **Was fährt, fährt nach der Uhr** (wie in ADR 0040): Netzbäume und der zweite Kran nach der
   Spieluhr, der Kran des Fischers erst, wenn er satt ist. Das Schiff fährt, solange jemand an
   Bord ist. Steht man auf dem Steg, kommt es nach 0,8 Sekunden zurück, damit niemand strandet.
7. **Auch die Diebin fliegt nach der Spieluhr davon, nicht mit einem Tween.** Einen laufenden
   Tween kann der Spielstand nicht sichern, und der Lerner hielt deshalb an.
8. **Die Kulisse ist gemalt** wie beim Gallimarkt: Lagen aus `hafen-zier.ts`, Bauten in
   `kunst/hafen-kulisse.mjs`. Strich und Saum gibt es nur, wo das Level einen Boden hat. Die
   Landschaft dahinter heißt `greetsiel`: Deich, eine grüne und eine rote Mühle, Giebelhäuser,
   ein Kirchturm, der schief steht. Kein Schiffsname, keine Kennung, kein echter Stand.

## Konsequenzen

- Gezeiten, Schafe zum Anfassen, Deichkrone, Siel als Durchgang, Schleuse und Leuchtturm sind hier bewusst
  nicht verbaut. Sie bleiben für spätere Level an der Küste.
- Ein Brötchen zu tragen ist nie Pflicht, das Tor verlangt nur Bronze und zehn Bälle.
- Der Platin-Weg dauert 130 s, länger als die 120 s aus ADR 0036. Der Betreiber hat das am 23.12.2026
  freigegeben, wie zuvor beim Gallimarkt: `laengstens: 150` in `level-liste.ts`. Die Länge kommt aus den
  Umwegen, die zum Hafen gehören: das Brötchen zum Fischer tragen und danach den Kran hinauf, und unten
  durch den Laderaum.
- Ein angerempelter Ball rollt weg und ist nach der Gnadenfrist verloren. Vor Bällen auf ebenem Boden
  braucht der Wegweiser darum eine Etappe zum Stehenbleiben (`probe/hafen-etappen.json`), sonst schiebt
  er sie bis ins Hafenbecken.

## Nachtrag: die Möwe am Körper verankert (29.12.2026)

Die beiden Bilder `moewe-auf` und `moewe-ab` zeigen denselben Körper, sind aber verschieden hoch
(54 und 72), weil der Flügel einmal nach oben und einmal nach unten heraussteht. Mit dem Ursprung
in der Bildmitte sprang der Körper bei jedem Bildwechsel um 9 Spielpixel, die Möwe hopste.
`src/spiel/hafen.ts` setzt den Ursprung jetzt auf die Körpermitte (y = 38 in `kunst/hafen.mjs`).
Es bewegt sich nur noch der Flügel und das sanfte Auf und Ab. Reine Anzeige.
