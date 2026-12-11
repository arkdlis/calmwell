


General notes
- toggle menus - when menu/popup/dropdown is opened, clicking the trigger button should close it. Settings button works exactly how I want it to work.
- how to better organise games on launch screen? What UI will give us room to grow library without constraints?
  - idea: few best on main, rest hidden/expanded
  - idea: expanded popup menu/modal with selection divided in categories. Each category has it's own row. Same icons as we have now
  - How left/right buttons/swipe should work with not all games visible in top bar?
  - Are the current categories ok?
- be judicious about text messages - short text sentences, usually shown at the bottom or top of screen. They usually prompt user to do something, or inform about event that just happened. Currently they linger for too long and seem out of context. Maybe we could just show it in three phases: fully visible (up to 4 sec), dimmed (up to 4 sec), hidden. We already dim it after some time in many instances. Requires review of how we use such text messages. Perhaps some might be dropped completely to declutter the screen, if they don't add significant value.
- content and translations review - review descriptions, how to's and UI labels. Check polish translations, in some instances they are too literally translated and so sound unnatural, vague.


--- 


Best so far - I'd pick them as the curated, distuinguished games at the top of selection
- Breath - guided meditation companion
- Loom - most complex app yet. As a simple fun tool to play with, it marks all checks. Simple idea kick off with Kindle and Grow. Intuitive steps edits and Keep. 
- Ripples - perfect in simplicity. Easy to pickup. Satisfying to play.
- Soar - simple, fun, infinite play. Minimal stylized graphics create interesting mood. Flying physics have enough depth. Feels good.
- Grove - a variation on memory of playing the Dyson/Eufloria years ago. Simple real time strategy/sim game. Simple economy. Room for planning and strategizing. Relaxing audiovisual garden.

Promising - needs more meat
- Umbra

Fun, but not original - adaptations of popular games
- Nonograms
- Sweeper
- Chain
- Threads
- Breakout
- Mandala

Experimental - interesting idea, but can be very confusing for user
- Resonance - pitch recognizing exercise, cool diegetic visual with sand alignign to resonance points
- Duets - simulator of playing ethnic percussions with a teacher, learn groves and calls, improvise

--- 


Breath
- needs more user testing with actually doing full practice along the app guidance
  - are the practice scenarios ok?
  - isn't the sound too distracting?
  - if user practices with eyes closed, is there enough audio cues? Won't he miss any important instructions?
- the visualization at the center is quite minimal, but it is the only thing on screen. Should we iterate on few other options until we find something more catchy?
- Do we need to save any state, aside from settings customizations? I'd keep it simple. I'd prefer no streaks or practice counters

Loom
- needs scenes - one click to switch patterns across all instruments - can be simple ABCD switch propagating to other instruments. Available in all modes. Question: how to handle patterns change? Finish the longest one, then change all? 
- "Create" mode needs "Copy pattern" option. On empty steps, next to "Grow new pattern" add "copy from" selector?
- When switching patterns or patterns length, always start 4 bar pattern at 1st bar timer, 2 bar at 1st and 3rd, so patterns are in sync, not overlapping.

Ripples
- Weave (polyrhythms) is second separate mode. Setting to play left/right/both/swapped. Add more polyrhythms. Creative beats built on polyrythms. Endless playalong to practice specific polyrythm.
- Phases - Third mode with Steve Reich style beats and exercises.
- Progression - keeps track of completed levels per mode, to know player advancements and skip to that last level on re-entry. On mode selection, put button to start over, or continue.
- Do not track longest run or phrases echoed. In game, do not show/track "in time". You can show number of the current level.

Soar
- consider removing points. It is weak idea to simply increase points counter.
- or introduce combos - fit better the infinite play. Game is then about seeking opportunity to score highest combo, and beat the record. Only highest combo record is stored.
- Combos are calculated based on chains of dives (be careful to not count any little nose down moves as dive, could be abused for maintaining the combo), thermals, drafts, and arches (arches get higher score for flying through the entire cluster). Figure out the formula. Goal is to do long streaks. You can also take into consideration the speed momentum when adding points to combo score. Maybe reset the combo after 2-3 seconds of none of the events above?
- put some targets in the air - think what would fit the mood - orbs, circles? Or drafts and thermals are enough?

Grove
- mostly needs playtesting and adjusting the balance
- are the trees types functions useful for strategizing and performing tactics?
- think about trees types synergies - how enemy AI will create interesting scenarios? what tactics player can use against? It should feel like puzzle
- game design issue: we have three rows visible. Taking entire middle row progresses game further. But player can take the third row first, and only then take second row. This puts player on early advantage - 6 planets against 3 on back row. Maybe the goal for the progress should be taking third row and getting rid of all enemies wherever they would be. Second row is optional, works like a buffer. This changes the game loop into sequence of matches with straightforward, clean starting conditions.
- progression - onboarding levels to learn basics and unlock tree types, then keep levels at more or less steady level of challenge, mix it up by randomness.
- self balancing game loop
  - aim for challenge sweet spot on next stage entry - when progressing to further stage, player should not have overwhelming advantage over enemies. Game can't be too easy
  - if player loses, and game system recognizes it is in unfair situation, give him little advantage. Heart warms up. Emites single "Sun tree explode"-like wave wiping out some moderate percent of enemy seeds, to bring it down to managable levels. Heart keep glowing for some duration of time producing extra seeds. Make that "Heart warm up" mechanic optional. Player gets option he needs to approve.
  - if enemy loses, do nothing. Let player win and proceed
- Do we need to handle situation where we leave game running for long time on single level? In theory number of seeds will keep growing, unless we have some limits already.
- progression tracking - just internal info how far player went, to skip onboarding levels on a replay. No rowcounter in UI. 

Umbra
- stars design is boring compared to illustration on launch screen - I guess we can just make them bigger
- make no camera movement up and down
- Camera movement with touch control is weird. It jaws left/right depending where on screen we'll tap. Makes stars selection inprecise, because view moves on the moment of touching screen. Instead maybe move on drag based on movement delta? Bring to center on release. Can we even distuinguish between mouse and touch? Or alternatively, keep stars static on screen. Camera movement only moves background and 3D desert
- game is boring - you connect dots and it plays random notes, one pattern after another
  - add some puzzle - ie figure out how to connect based on some rules, stars of different types and you clear them? Fantavision inspiration? 
  - add some means of creative expression (generative system, mandala style) - again, fantavision?
  - clear gameplay rhythm, we have good bones in form of special effects, but it feels random
- idea: inspired by fantavision
  - Player can only connect stars of the same shape/color/type. 
  - Player needs to be careful. Connecting star of incompatible type fails the chain. Quick effect (current one is slow). Player can 
- 3D is not adding anything aside of being cool backdrop. Idea: add more lighting effects. Let player interactions of selecting stars faintly light up the desert at the corresponding angle. Completed selection triggers stronger light flash effect.
- sound is too dark and slow. Try another scale. Maintain jazzy mood of the night. Lighter magical feel, less melancholic. Increase bpm a bit.

Mandala
- only thing that frustrates me is that, in order to hold or swipe, to make other kind of sound, I need to also tap, which plays the single bell sound. Any ideas how to overcome
- make the instrument playing on swipe quieter. It's high frequency sound breaks through the mix too much, dominating the song.
- A "hold" option that prevents pattern from fading out. You can't add new notes when this is on.


Nonograms
- remove solved counter
- only remember last game mode selection and resume last play as we have it now


Sweeper
- don't store any game state in storage
- no counter of the level in the UI

Chain
- rename to Chains (plural)
- no game state storage

Threads
- some orbs colors are too close to each other (I had three pairs of orange-ish orbs at once), and different patterns do not help, because the shifting reflection makes it harder to recognize, everything blends

Breakout
- no row or streak count, no storage
- give some gratification special effect, when player manages to wipe out entire row with a ball. Don't count blocks that vanish at the threshold line. If at least one vanishes, it's not possible to score the row anymore
- increase gap between rows by two bricks

Resonance
- no storage, it's pitch hearing training, player always starts from beginning

Duets
- partner percussion beats should be less muffled, especially in practice mode its hard to hear
- partner's melodic notes should be quieter, consider not playing them in practice mode at all
- consider some changes to grooves
  - grooves should feel like parts of same composition
  - groove C is like B but with flipped pads, and second note falling on even beat, instead of off beat
  - remember that basic grooves should not be too hard, in order to encourage to add new notes and improvise
- maybe add more tone/resonance to drum sounds, or reverb. It sounds bit dry 
