# Grove

**Kind: Puzzles.** A calm, endless mix of tower defence and light incremental play, inspired by Eufloria but its own game. Swarms of glowing seeds fly between drifting islands, you grow trees on the ones you win, and the grove moves north row by row against a rival swarm. The land you hold plays its own music. There is no way to lose. (Polish name: Zagajnik.)

## How to play

- **Send:** drag from one of your islands to any other island. Holding first sends more, one seed per 0.1 s, up to all that orbit it (Brambles also give up their stored berries, after the orbiting seeds). A ring and counter show the amount; dragging off the island locks it. Seeds can only leave islands you own, so seeds sent to free land are committed there.
- **Fight:** opposing seeds clash one for one. Once a rival island has no defending seeds, yours dive into it until it falls and becomes free land.
- **Plant:** gather enough seeds around a free island (it ripples and its counter shows progress), then tap it and choose a tree. Planting spends seeds and makes the island yours. Tap your own island to plant something else.
- **Advance:** take every island in the far row and clear every rival island, wherever it is. The grove then moves north.
- **Warm the Heart:** when the grove is struggling, a button beside the Heart offers help. It is never automatic.
- **Hint:** a HUD button; while it is on, tapping any island explains it and shows its range. The game keeps running.

## Mechanics

### The map

The whole map fits on one screen, with no scrolling or zoom, and every match has the same shape: the Heart's row, a free buffer row, and the rival row. Usually three islands per row (sometimes four on wide screens). Islands drift on slow loops and come in three sizes. Size sets how many seeds an island supports, how hard it is to take and how fast it pulses. Each island holds one thing.

A journey starts with the Heart, a small swarm and free land around it. The buffer row is optional ground: holding it helps, but the goal is the far row. Taking the far row while ignoring the middle no longer gives a lead, since rivals that settle the buffer must be cleared too.

### The Heart and moving north

The Heart is your home island. It grows seeds, cannot be taken, wears down rival seeds that circle it, and is never targeted by the rival swarm's big attacks.

A match is won when every island of the far row is yours and no rival island is left. The remaining rival seeds fade, the Heart hops to the far row's island nearest the centre (replacing what grew there), and the far row becomes the new home row: its other islands stay yours with their trees. The home and buffer rows fall away, and a new buffer row and rival row fade in ahead. Only 24 of your seeds make the crossing, so each match is a fresh, modest puzzle and nothing snowballs. Rivals hold off briefly at the start of a match, and their garrisons are sized to the swarm you bring.

### Trees

| Tree | Cost | What it does | Lifetime | Taught in match |
|---|---|---|---|---|
| Seeder | 6 | Grows seeds. | Permanent | 1 |
| Lure | 4 | Enemy islands in its wide ring send most of their seeds at it, shown by a dotted scent line. It takes 5 enemy seeds to bring down; then the island lies fallow with the lured seeds circling it, easy prey for your Brambles or a ripe Bloom. | Withers after 70 s | 2 |
| Bloom | 8 | Ripens, then bursts shortly after enemies come near (or on its own after about a minute) into 16 spores. Each spore can take two enemy seeds, lives about 5 s and passes through Bramble waves. | One burst | 3 |
| Sun | 12 | Nearby growers (Seeders, Heart) of its side work 60% faster, and Brambles in its ring wave every 2 pulses instead of 3. Then it goes nova: a wave across most of the map that takes every tenth seed in sight, on both sides. | 75 s | 4 |
| Brambles | 8 | Stores orbiting seeds as berries, which come out one by one to defend, or when you send them. Periodically sends a wave that strikes enemy seeds in range, harder the more it has stored. | Permanent | 5 |

When a short-lived tree ends, the island stays with its owner, empty. Rivals replant theirs after a few seconds.

Planets block line of sight: they cast gaps in Bramble waves and novas, so position matters.

**Synergies:** a Lure planted in the buffer row thins the rival garrisons and draws their seeds into your Brambles' waves or a ripe Bloom's ring; a Sun next to Brambles makes them strike more often; Bloom spores pass through Bramble waves, so they can break a thicket. A rival Lure works on you too: it pulls 60% of the seeds orbiting your islands in reach (never the Heart's), and a message says so the first time.

### Onboarding and learning trees

The first five matches are lessons. Match 1 has only Seeders and a small, slow rival row. Each of matches 2–5 introduces one tree (Lure, Bloom, Sun, Brambles): rivals grow it on exactly one island, and taking that island and planting on it teaches it to you (winning the lesson teaches it too). Rivals never grow a tree you haven't learned. Locked trees show in the plant menu with how to get them.

Learned trees are saved, so a new journey starts at the first lesson not yet done; once every tree is known, it starts straight at the steady matches. **Restart** on the intro forgets them and plays the lessons again. There is no row or match counter anywhere.

### Rivals

- **Setups:** after onboarding, each rival row is one of four setups, announced on the message line, each a small puzzle with a counter:
  - *Thicket:* Brambles in front, Seeders behind. Spores pass the waves, planets give cover, and a Lure thins the Seeders.
  - *Nursery:* a Sun among Seeders. Strike before the nova, or after it has thinned them (and you).
  - *Snare:* a Lure in front, Blooms behind. Take the Lure with a few seeds and keep the swarm out of the ripe Blooms' rings.
  - *Mixed:* random trees.
  Rivals replant the same tree on an island of the setup when a short-lived one ends.
- They settle nearby free land and plant with intent: a Lure facing your largest swarm, Brambles where you are close, a Sun beside their Seeders, otherwise mostly Seeders.
- **Raids:** frequent small groups probe your weaker islands and free land.
- **The tide:** every minute or so they visibly gather on one island (low rumble, "Rivals are gathering"), then launch the mass at one of your islands. The warning is the window to reinforce, or to strike while their other islands are thin.
- **Difficulty** rises through the lessons (rivals keep one island of their row free), then stays steady: after onboarding each match draws a random difficulty within a fixed band, which sets garrisons, growth and how often they attack, and rivals hold their whole row.

### Self-balancing

Domination is checked by game rules rather than by handing the player more seeds, and growth is never exponential:

- Each island a side holds beyond three slows all of that side's growth. The same applies to rivals.
- Seeds orbiting a grower speed it up a little, so massing and spending is a real choice.
- Each island caps how many seeds it supports; a swarm larger than your land can feed slowly fades. This keeps a level left running bounded: in a simulated 10 minutes an idle player held about 30 seeds against about 80 rival seeds (rivals settle every free island, including the home row's), and a strong player given 200 extra seeds settled back to about 65.
- When rivals hold twice your land, they raid less and put off expanding and the tide.
- A fallen island lies fallow for a while: rivals can't resettle it, and a tree planted there stays dormant until it recovers.
- **Heart warm-up:** when you are badly outnumbered (rivals have more seeds and you are nearly out, or you just lost an island while holding little), a "Warm the Heart" button appears beside it for a while. Pressing it sends three warm waves across the map, 1.4 s apart, taking 20%, 20% and then 35% of the rival seeds they reach; your own seeds are untouched and planets cast gaps in the waves, as with novas. Then for 30 s the Heart grows three times faster and wears rivals down harder. It can be offered again 80 s after it ends. When the rivals are the ones losing, nothing helps them.
- **A fair start:** rival garrisons at the start of a match follow the size of the swarm you bring (within a band), and rivals hold off their first raid and tide for a while.

### Saving

Only the learned trees are kept (and that the first lesson is done), to skip the onboarding on a replay. A journey is not saved: leaving, or tapping the title, starts over from the first match not yet learned.

## Look and sound

- **Planets** are dithered, lit spheres reflecting a slow warm fog. Yours are golden with glowing veins, rival ones plum, free ones dull rock. The Heart is brightest, with roots hugging it and a light in its crown.
- **Trees** are drawn on the same pixel-dither grid as the planets so they belong to them; only their glow is soft. Each has a distinct silhouette.
- **Seeds** are kept sharp and easy to tell apart: yours filled glowing squares, rivals' hollow rose ones, spores larger spinning stars.
- **Warnings are readable on purpose**, since timing is the strategy: an arc fills before each Bramble wave, a ripe Bloom shows its trigger ring and swells before bursting, an old Sun flickers, and while aiming you see rival danger zones.
- **Events are dramatic:** the Bramble wave is a dark thorned band with a burning edge, the nova a blinding dither wave with a screen flash; captures bloom outward and losses drain the colour from a planet.
- **Music** is a slow cycle of four warm chords. Every owned island plays its part on its own loop (yours bright and chiming, rivals low and wooden), so the soundscape follows the map. Captures arpeggiate upward, losses fall, clashes tick like glass, flying swarms sound like wind.
- **Feel:** a quiet message line at the bottom, haptics on phones, reduced-motion support, English and Polish. Wording says "seeds", chosen as an easy word for non-native speakers.
