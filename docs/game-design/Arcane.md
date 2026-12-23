# Arcane

**Status: prototype, step 1.** The tutorial nights (1–4) are built in [`src/arcane/`](../../src/arcane/index.html), not in the launcher; later steps are design for review (see Prototype plan). It replaces the Arc walk design, whose prototype proved the music and is kept in git history. Numbers here are starting values to tune in play. Polish title: Arkana (the bow is *cięciwa*, an Arc *łuk*, a wonder *dziwo*). Id `arcane`, save key `calmwell:arcane`.

*Music.* You are a magician's apprentice in a drowned court at dusk. Your master's arcana are chords: you lay cards on a ritual circle while the music plays, drawing tension up like a bow, and on the circle's gold slot you let it go. The release becomes an **Arc**, a spell of light. The court's sleeping wonders each wish for a particular progression: play it, and the wonder wakes. Any other Arc still gathers light, and enough light wakes a wonder too. When every wonder is awake, the night is done.

## Why this game

Arcane has the music and the theory, and adds what [Neumes](Neumes.md) had: rules you learn and can predict, tasks that need them, and feedback on how well you did.

Functional harmony is a small rule system about tension and release (where a chord wants to go, what lands, what surprises), which is what a card game with tension and payoff needs. The progressions that win are real ones, so players learn them by playing.

## Pillars

1. **Nothing sounds bad.** Weak play sounds plain, never wrong.
2. **No failing.** No clock, no lives. Every Arc brings the end of the night closer.
3. **Tension is power.** Stepping away from home, in the direction music flows, draws the bow; the tighter the bow, the brighter the Arc.
4. **The music is the scoreboard.** How well you play is heard in the band and seen in the Arc and the court's glow.
5. **One thing at a time.** Each night adds one idea. The first is a single Arc, played again and again.
6. **Learn the real rules.** Cards show the real numeral with their arcana name; the book names each figure as musicians do.
7. **Watch it play out.** While a phrase plays, the court answers each chord, and the Arc's flight is the payoff, like conducting.
8. **The music never stops.** From the first second of a night, pad, bass and a soft groove keep time, whether you play or not.

## The three layers

| Layer | What it is | In Arcane |
| --- | --- | --- |
| **Puzzle** | symbols and rules | arcana as chords, the flow of tension, figures |
| **Strategy** | limits and goals | a small hand, the circle, wishes that compete for your cards, wonders' gifts |
| **Framing** | fantasy and hook | an apprentice's rite in a drowned neoclassical court; wonders and miracles as rewards |

## The arcana

Each card is a chord of the key (G major) and one of the Major Arcana. A card shows the chord's numeral large, the arcana name under it and a plain line picture. The tarot's own numbers are left off, so only one Roman numeral is ever on a card. Frames are coloured by family.

| Card | Chord | Family | Why this arcanum | From night |
| --- | --- | --- | --- | --- |
| **The Sun** | I (G) | Rest | home, warmth; where every Arc lands | 1 |
| **The Lovers** | V (D) | Lean | longing: pulls hardest toward the Sun | 1 |
| **The Star** | IV (C) | Lift | hope, an opening | 2 |
| **The Chariot** | ii (Am) | Lift | drives on toward the Lovers | 4 |
| **The Moon** | vi (Em) | Rest | the Sun's reflection: shares two notes with it, softer | 7 |
| **The High Priestess** | iii (Bm) | Colour | a mystery behind a veil, unsure where it leads (in the key, but rarely used) | 11 |
| **The Hanged Man** | iv (Cm) | Colour | letting go: wistful, falls home (borrowed from G minor) | 12 |
| **The Hermit** | ♭VII (F) | Colour | the old road, a lantern off the path (borrowed from G Mixolydian) | 13 |

The Fool is the apprentice (the card back). The World is the finale.

**Modifiers** (from night 9) sit on some Lovers and Chariot cards and change both sound and rules:

| Modifier | Sound | Effect |
| --- | --- | --- |
| **Seventh** | the chord gains its seventh (D7, Am7): more pull | +1 notch |
| **Suspended** | the bar opens on a sus4 and resolves halfway: a held breath | +1 notch |

## The circle

The **circle** has four slots, one for each bar of a phrase, lying on the water before the apprentice. A light sweeps round it clockwise once a phrase (about 12 seconds at 76 BPM) and plays each slot as it passes. Bars 1 to 3 run from three o'clock round to nine, and bar 4, the **gold slot**, is at the top.

- **Tap the Sun** and it goes to the next gold slot.
- **Tap any other card** and it goes to the next free bar before the gold slot (bar 1, then 2, then 3), so a phrase is laid in the order it plays. A small mark always shows where the next card will go.
- **Drag** a card to put it on a particular slot. **Tap** a placed card to take it back.
- A slot **locks half a beat before its bar**, when the bass starts walking into the chord, so what you hear coming is what plays. A locking slot visibly closes. Slots about to lock are skipped by the mark.
- **An empty slot holds:** the last chord plays again. Nothing is lost by waiting.
- When the light leaves a slot, its card is spent and the slot is free for the next phrase. You are always filling the bars ahead of the light.

This works like the ATB gauge in Final Fantasy XIII, but gently: the music sets the pace, and there's no penalty for being slow.

## The hand

- **Nights 1 to 4:** every card you have is always in hand and never runs out.
- **From night 5:** cards come from a small **deck**. The hand holds four, and each spent card draws a new one at once. When the deck runs out, spent cards are shuffled back in. A first deck: 3 Lovers, 3 Stars, 3 Chariots.
- **The Sun is always in hand**, as an extra card that is never used up. You can always come home. What is scarce is the other cards.
- **Shuffle** (from night 8): twice a night, put any cards back and draw again.

## The bow: tension is power

Tension flows one way: **Rest → Lift → Lean → Rest**. You see it as the **bow** drawn over the apprentice and hear it as the band leaning forward.

- **A notch:** each card that steps **forward** draws the bow one notch tighter:
  - away from the Sun or the Moon to any other card;
  - from a Lift to the Lovers;
  - from the Star to the Chariot.
- **No change:** the same chord again, an empty slot, or the Lovers to the Moon in mid-phrase (which turns the music aside without letting go).
- **Slack:** the bow loses all its notches when you
  - **turn back** (the Lovers to a Lift, or the Chariot to the Star). This is the classical rule; rock and blues do it all the time, and inside a Rock landing it doesn't count. The book says both;
  - play **the Sun before the gold slot**, which is coming home early.
- **Colour cards** add a notch when they're played toward their own figure.

When the Sun stands on the gold slot, the Arc **lands**, and the bow decides its brightness:

| Notches | Tier | Light | You see and hear |
| --- | --- | --- | --- |
| 0 to 1 | **Plain** | 1 | a low arc |
| 2 | **Good** | 2 | a high arc; light runs over the pools; the band steps up |
| 3 to 4 | **Great** | 3 to 4 | a soaring arc; the band at its fullest; a miracle |
| 5 or more | **Radiant** | 5+ | an answer or a refrain at full draw: the whole court flares |

Light = notches (at least 1). Three bars can give three notches, so Great is the best a single phrase can do. Radiant needs more: an answer, a Seventh or Suspended, or a refrain.

For example:
- I–I–V–I is Plain;
- I–IV–V–I is Good;
- IV–ii–V–I and vi–ii–V–I are Great;
- IV–ii–V then V–V–V–I, a question and its answer, is Radiant (3 carried + 2).

The better the approach, the brighter the Arc.

## Phrases

When the light passes the gold slot, **what stands there decides the phrase**:

| Gold slot | What happens | Musically |
| --- | --- | --- |
| **The Sun** | The Arc lands | a cadence |
| **The Lovers** (from night 6) | A **question**: no Arc yet. The bow keeps its notches into the next phrase, and if that phrase lands, it's an **answer**, +2 notches | a half cadence, then a period |
| **The Moon after the Lovers** (from night 7) | A **false door**: the music turns aside. A small Arc (1 light), and the bow stays drawn as with a question | a deceptive cadence |
| **Anything else** | The phrase stays open, and the bow goes slack | unresolved |

A bow carries over one phrase only. Before night 6 the Lovers on the gold slot is just an open phrase.

The Sun has to arrive on the gold slot: a phrase that never leaves home, or that comes home early and holds the Sun into the gold slot, rests without an Arc.

An Arc whose four cards repeat the previous phrase exactly is Plain, and a line says so the first time.

## Figures

Figures are the progressions the court knows: real ones, read backward from the gold slot. They're what wonders wish for, what the book collects, and how you learn the names. An Arc counts as the longest figure it ends with. The first time you play one, it goes into the book with its name, its numerals and the name musicians use.

| Figure | Cards | Numerals | Musicians call it | From night |
| --- | --- | --- | --- | --- |
| **Landing** | Lovers → Sun | V–I | authentic cadence | 1 |
| **Amen** | Star → Sun | IV–I | plagal cadence | 2 |
| **The long way** | Chariot → Lovers → Sun | ii–V–I | two-five-one | 4 |
| **Answer** | a question, then a landing | …V \| …I | half cadence, then a period | 6 |
| **False door** | Lovers → Moon | V–vi | deceptive cadence | 7 |
| **The Wheel** | Moon → Chariot → Lovers → Sun | vi–ii–V–I | circle progression | 7 |
| **Refrain** | the night's refrain again, after something else | | a chorus: A B A | 10 |
| **The veil** | High Priestess → Moon → Star → Sun | iii–vi–IV–I | | 11 |
| **The sigh** | Star → Hanged Man → Sun | IV–iv–I | minor plagal cadence | 12 |
| **Backdoor** | Hanged Man → Hermit → Sun | iv–♭VII–I | backdoor cadence | 13 |
| **Old road** | Hermit → Star → Sun | ♭VII–IV–I | Mixolydian cadence | 13 |
| **Rock landing** | Lovers → Star → Sun | V–IV–I | the blues ending | 13 |

The High Priestess and the Hermit can't follow each other: they're a tritone apart, the one move that would sound wrong. The slot refuses the card, which shakes.

**The refrain** (from night 10): the first Great Arc of a night becomes its refrain. Its cards are marked on the circle's rim, and its music is remembered: motif, rhythm and arrangement. Played again after something different, it returns as the same music with +2 notches. Played twice in a row, it's only a repeat. That is song form, contrast then return, as a rule you can play.

## The night: wonders, wishes and light

**Wonders are the night's goal.** Parts of the court are asleep: the braziers, the fountain, the statues, the moon pool. **When every wonder is awake, the night ends.** There are two ways to wake one:

- **Its wish (the fast way).** Each wonder shows a sigil: the figure it wishes for. Land an Arc that contains it (a ii–V–I contains a Landing), and the wonder wakes at once. A sigil with two marks needs granting twice, in any order.
- **Light (the sure way).** Every Arc's light pours into the court as a glow, climbing toward the next sleeping wonder. When the glow reaches it (about 8 light), that wonder wakes anyway. That way no night can stall, even when the hand won't make a wish.

The light from an Arc that grants a wish still goes into the glow. A woken wonder:

- calls a miracle;
- adds its own voice to the music for the rest of the night;
- from night 8, gives a **gift** for the rest of the night, such as "Amens draw a notch" from the fountain, or "one more card in hand" from the urns. This is the Balatro joker part: wake the right wonder early and play to its gift.

**Aiming:** one Arc grants one wish. If it matches more than one, tap a wonder before the landing to aim at it; otherwise it goes to the wonder that has waited longest. The Arc flies to the wonder it grants, or over the court into the glow.

**Wishes, in turn:**

| Kind | Example | From night |
| --- | --- | --- |
| Figure | "An Amen." | 1 |
| Brightness | "A Great Arc." | 3 |
| Two phrases in a row | "A Landing, then an Amen." | 5 |
| Card | "An Arc with the Moon in it." | 7 |
| Shape | "The refrain after something new." | 10 |

Each wish fits its wonder's character:
- the fountain wants an **Amen**, a soft blessing;
- the statues want **the long way**, a slow procession;
- the moon pool wants a **false door**, a trick of reflection;
- the portico wants a **question and its answer**, like two voices across it.

**Stars:** in the finale, each wonder woken by its wish shines as a star over the rotunda. It's the night's soft rating and a reason to play a night again. Good play is always better: a bright Arc wakes wonders sooner either way.

### Miracles and the finale

Waking a wonder or landing a Great or Radiant Arc calls a **miracle**, one at a time and in turn:

| Miracle | What happens |
| --- | --- |
| Falling stars | they streak into the pools, and their light stays in the water |
| Lanterns | they lift off the water and drift up past the rotunda |
| Aurora | plum and violet curtains over the portico |
| Statues | the statues in the niches hum the chord for a phrase |

**The finale,** when the last wonder wakes:
1. The music lands on its own: the bass walks home and a long G swells.
2. The water draws back from the court's floor and shows a **mosaic**: every Arc of the night laid in light, as the song's shape.
3. The night's song plays back once, quickly, as the rotunda's oculus opens to the sky and the stars come out.
4. The World card turns over, and the next night opens.

## Nights: the progression

Each night is a short level that adds **one idea**, as Lull opens its mechanics one at a time. The rules of later nights are off until their night: before night 6 the Lovers on the gold slot is just an open phrase, for instance. Nights run two to three minutes.

| Night | Title | The new idea | Wonders: wishes |
| --- | --- | --- | --- |
| 1 | **First light** | the Sun, the Lovers; the circle, the gold slot, the lock | 3 braziers: Landing |
| 2 | **Two ways home** | the Star; Amen | fountain: Amen; obelisk: Landing |
| 3 | **The bow** | notches and brightness; light that wakes wonders; stars | urns: a Good Arc; lanterns: Amen; obelisk: Landing ×2 |
| 4 | **The long way** | the Chariot; turning back | statues: the long way; braziers: a Great Arc |
| 5 | **The hand** | the deck, a hand of four; repeats are Plain | gate: a Landing, then an Amen; statues: the long way; urns: Amen |
| 6 | **Question and answer** | questions, carried bows, Radiant | portico: an Answer |
| 7 | **The moon pool** | the Moon; false door; the Wheel | moon pool: false door; colonnade: the Wheel; fountain: an Arc with the Moon |
| 8 | **Gifts of the court** | gifts; Shuffle | wonders with gifts |
| 9 | **Colours of a chord** | Seventh, Suspended | statues: the long way with a Seventh |
| 10 | **The refrain** | the refrain; shape wishes | rotunda: the refrain after something new |
| 11–13 | **Far colours** | the High Priestess, the Hanged Man, the Hermit; their figures | |

After night 13 come **open nights**: all cards and rules, and a court with new wishes each time. Any finished night can be played again.

## Teaching

Each lesson is one line, shown when it matters and kept until done, as in Lull.

**Night 1**, about a minute at 66 BPM:
1. The music is playing, the circle holds the Sun, and the gold slot is lit with the Sun on it. "Tap the Lovers." They go on bar 1, and the bars after hold them.
2. The bass climbs, the Sun lands, an Arc flies to a brazier and it wakes. "The Lovers lean toward the Sun. On the gold slot, it lands."
3. Next phrase: "A slot closes just before its bar. Listen for the bass climbing, and play before it."
4. After the second brazier, the gold slot is left empty. "Tap the Sun: it goes to the gold slot."
5. The third brazier wakes, then the finale: "First light."

Later nights open with the new card or rule shown as a small card, as Lull's discoveries are, and one line. If the player does nothing, the circle holds and the music keeps playing. After a while, the line comes back.

## The book

One book, in the top bar from the first night, glowing while something in it is new.

- **Rules:** one short page per mechanic, unlocked as it opens. Night 1 has a single page: the circle, the gold slot and the lock. Locked pages show only their title, dimmed. It can be read at any time, even mid-night while the music plays.
- **Figures:** the progressions found, each with its cards, numerals and musicians' name, and a button to hear it. Figures not found yet show their name and a numeral hint ("…–V–I") once their night has opened. Finding a figure before any wish asks for it is a small discovery of its own, with a chime.
- **Names** in the top bar adds the chord letters (D, G) to the cards and the circle.

## Sound

The engine from the Arc prototype stays:
- Loom's instruments and generators, in G major, voiced close.
- A bass that roots each chord and walks into the next on the last half-beat, which is why slots lock then.
- A lead motif made bar by bar to fit the chords.
- Builds, fills and drops between phrases.

Nights 1 to 4 are at 66 BPM, then 76.

**The music never stops.** From the first second of a night a bed plays: a warm pad, the bass and a soft hand-drum groove. Empty slots hold, so silence never happens. On top, the band follows your Arcs (pillar 4):

| After | Band |
| --- | --- |
| No Arc yet, or a Plain one | the bed |
| a Good Arc | + felt keys, the arp, the reed lead |
| a Great or Radiant Arc | + fuller drums and arp, the lead lifted |

The band reacts to how this Arc compares with the last:
- **Stronger:** a build into the next phrase.
- **The same strength:** a fill.
- **Weaker:** a drop.
- **An open phrase:** the band stays as it is.

The bow is heard while it draws: each notch adds a little to the arp's density and the pad's brightness, and going slack drops them back.

Each woken wonder adds a voice to the bed for the rest of the night:
- the braziers, a low crackle;
- the fountain, a water shimmer;
- the statues, a hum;
- the obelisk, a low bell each phrase; the urns, a wooden tick; the lanterns, a glass note.

Modifiers sound as themselves. An Arc has its own swell and bell, and each miracle has its own voice.

## Look

Calmwell's dither and fog. The court at **dusk**: deep plum, violet shade, a last line of rose on the horizon only, not over the whole sky. One fixed view from a raised causeway across the pools to the rotunda, the court mirrored in the water.

The court, after Shore's Drowned court but **neoclassical** rather than Greek:

- still pools at one height, paved courts and causeways between them;
- colonnades standing in the water, with statues in niches;
- a domed **rotunda** with an oculus on a raised terrace, and a **portico** with a pediment;
- **balustraded** causeways, urns, an **obelisk**;
- the tall **arched windows** of a ruined orangery;
- violet braziers.

As wonders wake, the dusk deepens toward night and stars come out over the rotunda. The finale opens the sky.

**The court plays the chords.** Each bar, the court answers its card's family:

| Family | The court's answer |
| --- | --- |
| Rest | the braziers and pools glow warm |
| Lift | wind on the water, rising motes |
| Lean | light gathers into the **bow** over the apprentice |
| Colour | mist, moonlight, old stone lit violet |

On a landing the bow releases, and the Arc flies over the water: to the wonder it grants, or into the glow climbing toward the next wonder. Its height and brightness are its tier.

**Layout:**
- The scene fills the screen.
- The circle lies low in the scene, on the water before the apprentice.
- The hand is a row of cards at the bottom, with the Sun at its end.
- Wonders show in the scene with their sigils. The glow climbing toward the next wonder is the only gauge, and it's drawn in the scene, not as a bar.
- The book and Names sit in the top bar, and the line at the bottom.
- Cards and the circle are drawn sharp over the dither.

## Prototype plan

Built step by step, each step playable:

1. **The tutorial nights (1–4).**
   - The court at dusk, the circle and the always-full hand.
   - The Sun, Lovers, Star and Chariot.
   - The bow and its tiers.
   - Wonders, figure and brightness wishes, light, stars.
   - Miracles (falling stars and lanterns) and the finale.
   - The Rules part of the book.
   - The music bed and the band.
   - English and Polish.
   - Not in the launcher. Code is split by concern under `src/arcane/`: the page, strings, rules, music (Arc's band on Loom's sounds), the court (WebGL), the sharp overlay and the game.
   - **Built.** As played now: the bow is drawn from night 3, though Arcs vary in brightness (and the band follows) from night 1; light wakes wonders from night 3; night 1 keeps the Sun on the gold slot until two braziers wake. Night 3 adds one line on aiming. The finale lays the mosaic over the water rather than draining it.
2. **The core loop (5–7):** the deck, questions and answers, the Moon, false door, the Wheel, and the Figures part of the book.
3. **Depth (8–10):** gifts, Shuffle, modifiers, the refrain.
4. **Far colours (11–13), then open nights.**

Things to watch in play rather than settle on paper:
- the light needed per wonder;
- whether early phrases feel slow (fewer bars, or a faster tempo, if so);
- whether wishes beat plain light clearly enough to be worth chasing;
- the sizes of decks and hands.

## Relation to other games

- **[Loom](Loom.md)** shares the sound and generators. Loom composes loops; Arcane plays progressions.
- **[Neumes](Neumes.md)** is a rule-cracking puzzle about notation. Arcane's rules are harmony, learned through what wins.
- **[Lull](Lull.md):** mechanics locked at first and taught in play, and a book that grows.
- **[Umbra](Umbra.md):** light gathering toward a finale, and events as rewards.
- **[Shore](Shore.md):** the Drowned court, the source of the setting.

## Risks

- **Wishes may turn into lookup.** "I need a long way: do I have the Chariot?" Small decks and two or three wishes at once should make it a choice rather than a check.
- **The early nights may be too thin.** Night 1 is almost a demo. It has to be short and the Arc a delight to watch.
- **Phone space:** the scene, circle and hand together. The circle must be compact, and tapping must stay reliable near a lock.
- **Tarot may read as occult** for some players. Plain symbols (a sun, two figures, a chariot), and nothing about telling fortunes.

## Open questions

- **Framing.** Default: a rite that wakes a court, with no adversary, because composing is making. Alternatives:
  - an academy trial before the master;
  - a duel with a rival apprentice, trading phrases as question and answer;
  - quiet practice alone.
- **The Lovers or the Magician for V?** Default: the Lovers, for the pull toward the Sun. The Magician reads more powerful, and it is the apprentice's own card.
- **The Sun always in hand.** Default: yes. Alternative: a card like the rest, which makes landings scarce and the hand tenser.
- **Numbers.** Default: none on screen; brightness shows by the Arc, the band and the glow. Alternative: a small notch count on the bow.
- **Should the Figures book open things?** Default: no, the nights open mechanics, and the book is a record. Alternative, as in Lull: a full page of figures opens a card or modifier.

## Next step ideas (for review)

- **Wishes heard, not read** (later nights): a wonder hums its wish under the music, and its sigil shows only once granted.
- **Growing wishes:** a wonder asks again with one more rule each time ("an Amen", "an Amen with the Moon", "an Amen after a question").
- **Between nights:** choose one of three cards or modifiers for the deck, as in Balatro's shop.
- **Other courts:** other keys and moods, such as a canyon observatory in D, or an island archive in minor.
- **The high pass:** a secondary dominant (the Lovers of the Lovers, V/V) as a rare card that changes key for a night's last Arcs.
- **Saved nights:** each night's song kept with its mosaic, to play back; export as audio or into Loom.
- **An answering duel** as a side mode: the master plays a question, you answer it.
