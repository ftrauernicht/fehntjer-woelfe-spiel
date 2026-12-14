# Kulisse — Prompt-Bausteine für Spielgrafik

Der Gegenstück zum Charakter-Steckbrief des Website-Projekts, aber für **Dinge statt
Figuren**: Boden, Plattformen, Hindernisse. Hier kommt **kein Wolf** ins Bild.

Zwei Dinge entscheiden darüber, ob das Ergebnis brauchbar ist, und beide sind leicht zu
übersehen:

1. **Strenge Seitenansicht.** Das Spiel läuft im Profil ([ADR 0009](../../decisions/0009-seitenansicht-statt-frontalem-gesicht.md)).
   Alles, was perspektivisch gezeichnet ist, lässt sich nicht als Kachel verwenden —
   eine Bank mit Fluchtpunkt steht schief im Level.
2. **Getrennte Gegenstände auf leerem Grund.** Was sich überlappt, lässt sich nicht
   ausschneiden. Das ist derselbe Grund, aus dem die Anstoß-Vorlage die
   Willkommensvorlage abgelöst hat ([ADR 0008](../../decisions/0008-teile-je-koerperteil-aus-bester-quelle.md)).

## BASIS

A flat two-dimensional asset sheet for a side-scrolling platform video game.
Everything is drawn in STRICT ORTHOGRAPHIC SIDE ELEVATION, as if looked at
straight from the side: no perspective, no vanishing point, no three-quarter
view, no top surfaces visible, no foreshortening. Each object is drawn
complete, standing upright, fully separated from every other object with clear
empty space around it, never overlapping and never touching. The objects are
arranged in simple rows on a single flat plain background of uniform light
grey. Light comes from the upper left, consistently on every object.

Each object floats free on the plain background. NOTHING is drawn underneath
an object: no patch of ground, no strip of grass or soil, no base, no plinth,
no pedestal and no cast shadow. Objects that would normally stand on the
ground are drawn as if lifted off it, so that their own lowest edge is their
lowest edge.

## STYLE

Digital cartoon illustration in the style of a modern sports-club sticker:
clean vector-like line art with a bold, even black outline around every shape,
flat bright saturated colours with smooth soft cel shading and a few crisp
white highlights, and a thin white keyline running around each object to lift
it off the background. Lively, warm and child-friendly, the look of a junior
football club's artwork. Colours are the club's: a strong warm red, cool
off-white, mid grey and deep near-black, with natural greens and browns for
ground and timber. Every object is fully visible and nothing is cropped at the
edges of the frame.

## NEGATIVE

Avoid: any wolf, any animal, any character, any person, any mascot, any face,
photorealism, 3D render, isometric view, perspective view, three-quarter view,
a visible horizon, a sky gradient, a detailed scenic background, a patch of
ground under an object, a strip of grass or soil under an object, a base,
plinth or pedestal under an object, objects
overlapping or touching each other, objects cropped at the frame edge, drop
shadows cast onto the background, muted washed-out colours, thin sketchy or
wobbly outlines, anime styling, a large stadium, grandstands, tiered seating,
floodlight pylons, a crowd, advertising boards, any text, any lettering, any
numbers, brand logos, sponsor logos, club crests.
