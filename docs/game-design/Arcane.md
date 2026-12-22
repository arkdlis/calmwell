# Arcane

**Status: design for review.** It replaces the Arc walk design, whose prototype ([`src/arc/index.html`](../../src/arc/index.html)) proved the music and is kept in history. The first build is the tutorial nights (see Prototype plan). Polish title: Arkana. Id `arcane`, save key `calmwell:arcane`.

*Music.* You are a magician's apprentice in a drowned court at dusk. Your master's arcana are chords: you lay cards on a ritual circle while the music plays, drawing tension up like a bow, and on the circle's gold mark you land it. The release becomes an **Arc**, a spell of light that wakes part of the court. Each wonder in the court wishes for a particular progression. Find them, play them, and learn how chord progressions work along the way.

## Why this game

Arc's walk sounded right but had no game: no goal, nothing to prefer, rules the player could hear but not name. Arcane keeps the music and the theory, and adds what [Neumes](Neumes.md) had: rules you learn and can predict, tasks that need them, and feedback on how well you did.

Functional harmony is a small rule system about tension and release (where a chord wants to go, what lands, what surprises), which is what a card game with charge and payoff needs. The progressions that win are real ones, so players learn them by playing.

## Pillars

1. **Nothing sounds bad.** Every card can follow every other. Weak play sounds plain, never wrong.
2. **No failing.** No clock, no lives. A night ends when the court is awake.
3. **Wishes are the goal; the music is the scoreboard.** What you aim for is a progression a wonder asks for. How well you played is heard in the band and seen in the Arc, and numbers stay small.
4. **One thing at a time.** Each night adds one idea. The first is a single Arc, played again and again.
5. **Learn the real rules.** Cards show the real numeral with their arcana name; the book names each figure as musicians do.
6. **Watch it play out.** While a phrase plays, the court answers each chord, and the Arc's flight is the payoff, like conducting.
7. **The music never stops.** From the first second of a night, pad, bass and a soft groove keep time, whether you play or not.

## The three layers

| Layer | What it is | In Arcane |
| --- | --- | --- |
| **Puzzle** | symbols and rules | arcana as chords, the flow of tension, figures |
| **Strategy** | limits and goals | the hand, the circle, wishes that compete for your cards |
| **Framing** | fantasy and hook | an apprentice's rite in a drowned neoclassical court; wonders and miracles as rewards |

## The arcana

Each card is a chord of the key (G major) and one of the Major Arcana. A card shows the chord's numeral large, the arcana name under it and a plain line picture. The tarot's own numbers are left off, so only one Roman numeral is ever on a card. Frames are coloured by family.

| Card | Chord | Family | Charge | Why this arcanum | From night |
| --- | --- | --- | --- | --- | --- |
| **The Sun** | I (G) | Rest | 0 | home, warmth; where every Arc lands | 1 |
| **The Lovers** | V (D) | Lean | 3 | longing: pulls hardest toward the Sun | 1 |
| **The Star** | IV (C) | Lift | 1 | hope, an opening | 2 |
| **The Chariot** | ii (Am) | Lift | 2 | drives on toward the Lovers | 4 |
| **The Moon** | vi (Em) | Rest | 1 | the Sun's reflection: shares two notes with it, softer | 5 |
| **The Hanged Man** | iv (Cm) | Colour | 2 | letting go: wistful, falls home (borrowed from minor) | 9 |
| **The Hermit** | ♭VII (F) | Colour | 2 | the old road, a lantern off the path (borrowed from Mixolydian) | 10 |
| **The High Priestess** | iii (Bm) | Colour | 2 | a mystery, unsure where it leads | 10 |

The Fool is the apprentice (the card back). The World is the finale.

**Modifiers**, from night 7, sit on some cards and change both sound and rules:

| Modifier | Sound | Effect |
| --- | --- | --- |
| **Seventh** | the chord gains its seventh (D7, Am7) | +1 charge |
| **Suspended** | the bar opens on a sus4 and resolves halfway | the Arc's figure counts one step higher |

## The circle

The **circle** has four slots, one for each bar of a phrase, lying on the water before the apprentice. A light sweeps round it once a phrase (about 12 seconds at 76 BPM), playing each slot as it passes. The top slot is the **landing**, marked gold.

- **Tap a card** in your hand and it goes to the next free slot ahead of the light. Tap a placed card to take it back. Cards can also be dragged to a slot.
- A slot **locks half a beat before its bar**, when the bass starts to walk into the chord, so what you hear coming is what plays.
- When the light leaves a slot, the card there is spent and the slot is free again, for the next time round. You are always filling the bars ahead of the light, up to a whole phrase ahead.
- **An empty slot holds:** the last chord plays again, and it costs nothing. At the start of a night the last chord is the Sun.

This is the real-time part, like the ATB gauge in Final Fantasy XIII. Cards can go down a bar at a time, just before their bar, or a whole phrase can be planned ahead and then watched.

## The hand

- **Nights 1 and 2:** every card you have is always in hand and never runs out.
- **From night 3:** cards come from a **deck**. The hand holds four, and each spent card draws a new one at once. Spent cards go back into the deck when it runs out.
- **The Sun is always in hand**, as an extra card that is never used up. You can always come home. What is scarce is the other cards.
- **Shuffle** (from night 7): twice a night, put any cards back and draw again.

## The flow: the core rule

Tension flows one way: **Rest → Lift → Lean → Rest**. Each bar, the card that plays adds charge to the bow, or doesn't:

| Move (from the last chord) | Example | Charge |
| --- | --- | --- |
| From Rest to anything | I → IV, I → V, vi → ii | the card's charge |
| Lift to another Lift | IV → ii | the card's charge |
| Lift to Lean | ii → V, IV → V | the card's charge |
| Anything to the Sun | V → I, IV → I | none: the Sun has none |
| **Turning back:** Lean to Lift, or Lift to the Moon | V → IV, IV → vi | none |
| The same card again, or an empty slot | V → V | none |
| A Colour card | IV → iv | its charge only inside its own figure |

Turning back is the classical rule. It sounds fine, and rock and blues do it all the time, which a later figure celebrates (see Figures). The book says so.

The Sun in the middle of a phrase adds nothing and resets nothing; the bow stays drawn.

## Phrases and Arcs

When the light passes the landing, the phrase ends, and **what stands in the landing decides it**:

| Landing | What happens | Musically |
| --- | --- | --- |
| **The Sun** | The Arc **lands**: the charge is released as an Arc of light, with the best figure that ends there | a cadence: authentic, plagal |
| **The Lovers** | The phrase is a **question**. The bow stays drawn into the next phrase, and if that one lands, it's an **answer** | a half cadence, then a period |
| **The Moon, after the Lovers** | A **false door**: the music turns aside instead of landing. The bow stays drawn | a deceptive cadence |
| **Anything else** | The phrase stays open. The bow stays drawn, with no bonus | unresolved |

**Carrying the bow:** charge carries over only one phrase. If a carried phrase ends open again, the older charge lets go quietly, and only the newer phrase's charge carries.

**Power** = charge × the figure's step. One figure per Arc, the best that fits; nothing stacks.

| Power | Tier | You see and hear |
| --- | --- | --- |
| under 8 | **Plain** | a low arc; the wonder glows |
| 8 to 14 | **Good** | a high arc; light runs over the pools; the band steps up |
| 15 and more | **Great** | a soaring arc; the band at its fullest; it calls a **miracle** |

These are starting values, to be checked before building with a short script that plays many nights at random and greedily, looking for a single best route.

## Figures

Figures are the hands, as in Balatro: real progressions read backward from the landing. The first time you play one, it goes into the book with its name, its numerals and the name musicians use.

| Figure | Cards ending in the landing | Numerals | Musicians call it | Step | From night |
| --- | --- | --- | --- | --- | --- |
| **Homecoming** | anything → Sun | …–I | a cadence | ×1 | 1 |
| **Landing** | Lovers → Sun | V–I | authentic cadence | ×2 | 1 |
| **Amen** | Star → Sun | IV–I | plagal cadence | ×2 | 2 |
| **The long way** | Chariot → Lovers → Sun | ii–V–I | two-five-one | ×3 | 4 |
| **The circle** | Moon → Chariot → Lovers → Sun | vi–ii–V–I | circle progression | ×4 | 5 |
| **False door** | Lovers → Moon | V–vi | deceptive cadence | no release | 5 |
| **Answer** | a question (ends on Lovers), then any landing | …V \| …I | half cadence, period | ×3 | 6 |
| **Refrain** | the night's refrain again, after something else | | a chorus, A B A | the refrain's own, one step higher | 8 |
| **The sigh** | Star → Hanged Man → Sun | IV–iv–I | minor plagal cadence | ×3 | 9 |
| **Old road** | Sun → Hermit → Star → Sun | I–♭VII–IV–I | Mixolydian cadence | ×3 | 10 |
| **Rock landing** | Lovers → Star → Sun | V–IV–I | the blues turnaround | ×2 | 11 |

An Arc that repeats the previous phrase's four cards exactly counts as Homecoming.

**The refrain** (from night 8): the first Great Arc of a night becomes its refrain. Its four cards are marked on the circle's rim, and its music is remembered: motif, rhythm and arrangement. Played again after at least one different phrase, it returns as the same music and counts one step higher than its own figure. Played twice in a row, it's only a repeat. That is song form (contrast, then return) as a rule you can play.

## Wonders and wishes

Parts of the court are asleep. Each is a **wonder**, and each has a **wish**: a figure, shown as its sigil above it, and a ring of two or three lights.

- A landing (or a false door) whose figure matches a wish lights one light. A Great one lights two.
- When several wonders wish at once, the Arc goes to the one whose wish it matches; if it matches none, it flies over the court and only shows off.
- Some wishes ask for a tier instead of a figure ("a Great Arc"). Most ask for a figure.
- A wonder with all its lights wakes, and wakes the court's music a little with it (see Sound). Woken wonders stay woken.
- **The night ends when every wonder is awake.** No clock.

Two or three wishes open at a time are the strategy: which can you make with this hand, which do you hold cards back for, and which do you aim at first?

## Miracles and the finale

Like Umbra's sky events, a Great Arc calls a **miracle**, in turn, one at a time:

| Miracle | What happens |
| --- | --- |
| Falling stars | they streak into the pools, and their light stays in the water |
| Lanterns | they lift off the water and drift up past the rotunda |
| Aurora | plum and violet curtains over the portico |
| Statues | the statues in the niches hum the chord for a phrase |

**The finale,** when the last wonder wakes: the water draws back from the court's floor and shows a mosaic, every Arc of the night laid in light as the song's shape. The night's song plays back once, quickly, as the rotunda's oculus opens to the stars, and the World card turns over. The next night opens.

## Nights: the progression

Each night is a short level, two to four minutes, that adds **one idea**. The first is a single Arc played again and again. Inspired by [Lull](Lull.md): mechanics are locked at first, each is taught in play when it opens, and the book grows with it.

| Night | Title | New | Wonders and wishes | Lesson |
| --- | --- | --- | --- | --- |
| 1 | **First light** | Sun, Lovers; the circle, the landing | 3 braziers: Landing | V → I lands. Two slots are given; you place the Lovers, then later the Sun too |
| 2 | **Two ways home** | Star; Amen; the bow and tiers | fountain: Amen; obelisk: a Good Arc | a soft landing and a strong one; charge makes it bigger (Star → Lovers → Sun) |
| 3 | **The hand** | the deck: a hand of four, drawing | 2 lanterns: Landing; urns: Amen | plan with what you hold |
| 4 | **The long way** | Chariot; the flow; turning back | statues: the long way; braziers: a Good Arc | Lift → Lean → Rest, and a turn back adds nothing |
| 5 | **The moon pool** | Moon; false door; carrying the bow | moon pool: false door; colonnade: the circle | the surprise, and a bigger bow after it |
| 6 | **Question and answer** | open phrases; Answer | portico: Answer; others | phrases in pairs |
| 7 | **Colours of a chord** | Seventh, Suspended; Shuffle | wishes using them | the same chord, more pull |
| 8 | **The refrain** | the refrain | rotunda: Refrain | form: contrast and return |
| 9–11 | **Borrowed light** | Hanged Man, Hermit, High Priestess; the sigh, old road, rock landing | | chords from outside the key |

After night 11, **open nights**: all cards and rules, a court with new wishes each time. Any finished night can be played again.

## Teaching

Each lesson is one line, at the moment it matters, and it stays until done, as in Lull. Nothing opens before the player has used the last thing. A night 1 example:

1. "Tap the Lovers." The circle has the Sun on its first two slots and the landing; the Lovers go on the third.
2. The phrase lands, the Arc flies to a brazier, and the line says: "The Lovers lean toward the Sun. On the gold slot it lands."
3. After the second landing, the gold slot is left empty: "Put the Sun on the gold slot."
4. After the third brazier: the finale, and the line: "First light."

If the player does nothing, the circle holds and the music keeps playing; after a while the line comes back. New cards and rules come with a small card, the way Lull's discoveries do.

## The book

One book, in the top bar from the first night, glowing while something in it is new.

- **Rules:** one short page per mechanic, unlocked as it opens. Night 1 has a single page: the circle and the landing. Locked pages show only their title, dimmed. Always readable, mid-night too, while the music plays.
- **Figures:** the progressions found, each with its cards, numerals, musicians' name and step, and a button to hear it. Figures not yet found show their name and the hint of a numeral ("…–V–I") once their night has opened. Finding a figure before any wish asks for it is a small discovery of its own, with its chime.
- **Names** in the top bar adds the chord letters (D, G) to the cards and the circle.

## Sound

The engine from the Arc prototype stays: Loom's instruments and generators, in G major, voiced close. A bass roots each chord and walks into the next on the last half-beat (which is why slots lock then). The lead's motif is made bar by bar to fit the chords. There are builds, fills and drops between phrases. Night 1 to 3 at 66 BPM, then 76.

**The music never stops.** From the first second of a night a bed plays: a warm pad, the bass, and a soft hand-drum groove. Empty slots hold, so silence never happens. On top, the band follows your Arcs (pillar 3):

| After | Band |
| --- | --- |
| No landing yet, or a Plain one | the bed: pad, bass, soft groove |
| a Good Arc | + felt keys, the arp, the reed lead |
| a Great Arc | + fuller drums and arp, the lead lifted |

A stronger Arc than the last brings a build into the next phrase. One the same strength brings a fill, and a weaker one a drop. An open phrase keeps the band as it is.

Each woken wonder adds a voice to the court's bed for the rest of the night: the braziers a low crackle, the fountain a water shimmer, the statues a hum. Modifiers sound as themselves. An Arc has its own swell and bell; each miracle has its own voice.

## Look

Calmwell's dither and fog. The court at **dusk**: deep plum, violet shade, a last line of rose on the horizon only, not over the whole sky. One fixed view from a raised causeway across the pools to the rotunda, the court mirrored in the water.

The court, after Shore's Drowned court but **neoclassical** rather than Greek:

- still pools at one height, paved courts and causeways between them;
- colonnades standing in the water, with statues in niches;
- a domed **rotunda** with an oculus on a raised terrace, and a **portico** with a pediment;
- **balustraded** causeways, urns, an **obelisk**;
- the tall **arched windows** of a ruined orangery;
- violet braziers.

As wonders wake, the court lights up and the dusk deepens toward night: stars come out over the rotunda, more with each wonder. The finale opens the night sky.

**The court plays the chords.** Each bar, the court answers its card's family:

| Family | The court's answer |
| --- | --- |
| Rest | the braziers and pools glow warm |
| Lift | wind on the water, rising motes |
| Lean | light gathers into the **bow** over the apprentice, brighter with every point of charge |
| Colour | mist, moonlight, old stone lit violet |

On a landing the bow releases, and the Arc flies over the water to its wonder. Its height is its power.

**Layout:** the scene fills the screen. The circle lies low in the scene, on the water before the apprentice. The hand is a row of cards at the bottom, with the Sun at its end. Wonders show in the scene with their sigil and ring of lights. The book and Names sit in the top bar, and the line at the bottom. Cards and the circle are drawn sharp over the dither.

## Prototype plan

Built step by step, each step playable:

1. **The tutorial nights (1–3).**
   - The court at dusk and the circle.
   - The Sun, Lovers and Star, and the deck from night 3.
   - Landing, Homecoming and Amen; the bow and tiers.
   - Wishes, miracles (falling stars and lanterns) and the finale.
   - The Rules part of the book.
   - The music bed and the band.
   - English and Polish.
   - Not in the launcher. Code is split by concern under `src/arcane/` (page, rules, music from Arc, scene), and the Arc page goes once this runs.
2. **The core loop (4–6):** the Chariot and Moon, the flow table, carrying the bow, false door, the circle, Answer, and the Figures part of the book. Before this step, a short script plays many nights to check the multipliers and tiers.
3. **Depth (7–8):** modifiers, Shuffle and the refrain.
4. **Borrowed light (9–11), then open nights.**

## Relation to other games

- **[Loom](Loom.md)** shares the sound and generators. Loom composes loops; Arcane plays progressions.
- **[Neumes](Neumes.md)** is a rule-cracking puzzle about notation. Arcane's rules are harmony, learned through what wins.
- **[Lull](Lull.md):** mechanics locked at first and taught in play, and a book that grows.
- **[Umbra](Umbra.md):** power tiers that call sky events.
- **[Shore](Shore.md):** the Drowned court, the source of the setting.

## Risks

- **The early nights may be too thin.** Night 1 is almost a demo. It has to be short (under two minutes) and the Arc has to be a delight to watch.
- **Wishes may turn into lookup.** "I need a long way: do I have the Chariot?" Two or three wishes open at once, and a hand of four, should make it a choice rather than a check.
- **Phone space:** the scene, circle and hand together. The circle must be compact, and tapping to place has to stay easy.
- **Tarot may read as occult** for some players. Plain symbols (a sun, two figures, a chariot), and nothing about telling fortunes.

## Open questions

- **Framing.** Default: a rite that wakes a court, with no adversary, because composing is making. Alternatives:
  - an academy trial before the master;
  - a duel with a rival apprentice, trading phrases as question and answer;
  - quiet practice alone.
- **The Lovers or the Magician for V?** Default: the Lovers, for the pull toward the Sun. The Magician reads more powerful, and it is the apprentice's own card.
- **The Sun always in hand.** Default: yes. Alternative: a card like the rest, which makes landings scarce and the hand tenser.
- **Placing.** Default: tap to place in the next free slot, drag for a particular slot. Alternative: drag only.
- **Arcs that match no wish.** Default: they light nothing and only show off. Alternative: a small glow toward the next wonder, so no Arc is wasted.
- **Numbers.** Default: a small tally at each landing (charge × step). Alternative: none, with power shown only by the Arc and the band.
- **Should the Figures book open things?** Default: no, the nights open mechanics, and the book is a record. Alternative, as in Lull: a full page of figures opens a card or modifier.
- **Sizes:** the hand, the charges, the steps and the tiers, to be checked by the script and by play.

## Next step ideas (for review)

- **Between nights,** from night 7: choose one of three cards or modifiers for the deck, as in Balatro's shop.
- **Other courts:** other keys and moods, such as a canyon observatory in D, or an island archive in minor.
- **The high pass:** a secondary dominant (the Lovers of the Lovers, V/V) as a rare card that changes key for a night's last Arcs.
- **Saved nights:** each night's song kept with its mosaic, to play back; export as audio or into Loom.
- **An answering duel** as a side mode: the master plays a question, you answer it.
