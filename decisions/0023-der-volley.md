# 0023 — Der Volley: treten geht auch in der Luft

Angenommen · 16.12.2026 · ergänzt
[0018](0018-baelle-sind-hindernisse.md) und
[0021](0021-schwerkraft-ducken-und-ein-langes-level.md)

## Kontext

Der Tritt verlangte Bodenkontakt. Das war nie entschieden worden — es
stand einfach so im Code (`&& amBoden`) und ist nie aufgefallen, solange
alle Bälle auf dem Weg lagen.

Seit [ADR 0022](0022-ein-bohlenweg-ist-ein-weg.md) liegen sie das nicht
mehr: auf Heuballen, auf Stegen, auf Pfählen über Wasser. Einen Ball dort
zu holen hieß: danebenspringen, landen, treten. Das ist umständlich, und
bei einer Figur, deren ganzer Zweck das Treten ist, fühlt es sich falsch
an. Eine Flanke auf Kopfhöhe konnte man im Sprung nur erdulden.

## Entscheidung

**Getreten wird auch in der Luft.** Die Bedingung `amBoden` fällt weg;
`taumel` und `geschafft` sperren weiterhin.

`SCHUSS_DAUER` (0,4 s) bleibt die einzige Bremse — ein Tritt je 0,4 s,
am Boden wie in der Luft. Gemessen am echten Ablauf: `seitSchuss` startet
bei 0,02 s, während `onFloor()` noch `false` meldet, und bei 0,22 s ist
der Ball weg. Der Tritt löst also wirklich in der Luft aus, nicht erst
bei der Landung.

Mitgemessen, weil es die Regel aus [ADR 0018](0018-baelle-sind-hindernisse.md)
betrifft: **Durch einen Ball zu springen holt ihn nicht.** Nur der Tritt
sammelt ein, am Boden wie in der Luft. Die Regel gilt unverändert.

## Konsequenzen

**Das Ducken verliert nichts.** Wer springt, um eine Flanke zu volleyen,
ist währenddessen in der Luft und kann nicht mehr ausweichen — und der
Tritt trifft erst 0,16 s nach dem Druck. Es gibt jetzt zwei Antworten auf
eine Flanke statt einer, und beide kosten etwas. Das macht die
Entscheidung interessanter, nicht leichter.

**Die hohen Routen werden spielbarer.** Ein Ball auf einem Heuballen oder
auf dem Steg lässt sich im Vorbeispringen nehmen, statt erst
danebenzulanden. Gemessen: aus dem Sprung auf Zeile 10,2, nachweislich in
der Luft, den Ball vom Stapel geholt.

**Was offen bleibt:** Es gibt keine eigene Volley-Animation. Im Sprung
läuft `schuss`, der Bodentritt. Das liest sich als Volley — Bein
vorgestreckt, Ball fliegt ab — aber es ist dieselbe Bewegung wie am
Boden, mit dem Standbein im Nichts.
