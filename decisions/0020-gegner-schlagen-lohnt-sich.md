# 0020 — Gegner schlagen lohnt sich, drei Treffer sind ein Platzverweis

Angenommen · 14.12.2026 · baut auf [0018](0018-baelle-sind-hindernisse.md)

## Kontext

Ein besiegter Fuchs brachte nichts außer seiner Abwesenheit. Ein Treffer
kostete nur Zahlen. Und wer durchs Tor war, konnte wieder zurückspazieren.

## Entscheidung

### Angreifen lohnt sich, ausweichen nicht

| | Bälle |
|---|---|
| Fuchs besiegt | **+4** |
| Treffer kassiert | **−5** |

Die Rechnung sagt damit klar, was sich lohnt. Drei Füchse sind zwölf
Bälle, also drei Viertel des Weges zu Gold — wer alle drei besiegt,
braucht nur noch eine Handvoll Bälle.

Besiegen geht auf **zwei** Wegen: auf den Kopf springen, oder **einen
Ball hineintreten**. Damit sind die eigenen Bälle zugleich die Munition,
und das Wegtreten lohnt sich doppelt.

### Ein getretener Ball ist ein Ball

Er springt, rollt aus, fällt ins Wasser und haut Füchse um. Vorher flog
er durch alles hindurch und blendete sofort aus. Jetzt bleibt er 2,6
Sekunden liegen, bevor er verschwindet — sonst sieht man das Springen
gar nicht, auf das es ankommt. Nur der Wolf selbst lässt ihn durch, sonst
tritt man sich den eigenen Ball vor die Füße.

### Drei Treffer sind ein Platzverweis

Zwei gelbe Karten, dann die rote — oben links unter dem Pokal. Das muss
niemandem erklärt werden, und man sieht von Anfang an, wie viele man noch
hat.

Die Karten gelten für **einen Anlauf**, nicht fürs ganze Spiel: Ein
Platzverweis schickt zurück an die letzte Eckfahne, und dort fängt man
mit drei Karten neu an. Bei nur einer Fahne im Level ([ADR 0019](0019-eckfahnen-als-rettungspunkte.md))
ist das weit genug.

### Beide machen ein Gesicht

Der Wolf kneift die Augen zusammen und wirft den Kopf zurück (`autsch`),
der Fuchs stellt sich hin und freut sich (`fuchs-freut`) — und bleibt
dafür kurz stehen, sonst sieht man es nicht.

Beim Wolf ist das alles, was geht: Das Rig hat `lid` für die Augen, aber
keinen zweiten Mund, und einen zu **erzeugen** ist ausgeschlossen — die
Figur wird nachgezeichnet, nicht gewürfelt ([ADR 0001](0001-vektorfigur-statt-generierter-sprites.md)).

### Durchs Tor ist Schluss

Der Wolf bleibt stehen, die Steuerung ist aus, und er tanzt (`jubel`,
Schleife). Ein Ziel, das man verlassen kann, ist kein Ziel.

## Konsequenzen

**Die Arme dürfen bis −100°.** Gemessen, nicht geraten:
`werkzeug/huefte-messen.mjs --gelenk arm-vorn --weit` zeigt, dass die
Schulter dort noch deckt. Weiter wäre möglich, aber darüber verschwindet
die Pfote hinter dem Kopf und der Jubel ist nicht mehr zu sehen.

**Das Werkzeug misst jetzt jedes Gelenk,** nicht nur die Hüfte. Es hieß
einmal `huefte-messen.mjs`, weil die Hüfte der Anlass war; der Name bleibt,
bis ein besserer sich aufdrängt.

**Was offen bleibt:** Wie sich mehrere Level aufsummieren. Erst muss eines
stimmen.
