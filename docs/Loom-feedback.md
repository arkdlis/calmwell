Music generation with Kindle works very well. The engine has the right bones. We need some improvements to UI/UX to make it more intuitive and cleaner, before moving on to next features.

Song settings - the button right under the clock
- move to upper right corner - the order: Song, Undo, Play, Settings. Mind the layout on mobile. If it's too tight, maybe move Undo and Play to next row
- The song menu should have Clear all button: the order: Clear all, Rekindle (use that exact name), Close
- Close menu on click away

Make chords effect easier to understand
- Chords affect other instruments and are key part of composition.
- Chords should be emphasized throughout the UI - currently it's only small text in center of clock, near the flame graphic
  - Change notes signs on melodic pads when chord is active - it should show exactly what note will be played
- Show chords progression on clock, so it's clear what is curently played and what is next

Hearth
- flame animation needs correction 
  - the line of sparks striking to the top is like a straight line, when music plays fire gets more lively and that line is bent at an angle. And all particles are on that line, even when the angle abruptly changes. It doesn't look like real physics  would work. sparks should gravitate towards the top, always. Their movement can be affected like a particles on a moving air. They don't need to be on straight line. Make it more physics based. Emit sparks as particles affected by forces + some randomness..
  - sparks are too fast and too many. It should be calming view, not burst of flamethrower.

Clock
- No info about current bar. Clock circle always represents single tact. When music is playing it's not clear on which bar are we currently. It makes recording with Keep feature less intuitive.
- there is no point of showing all tracks on circle around flame. What is important: 
  - current bar
  - current chords, and chord changes shown on timeline
  - marks of notes played by user on current instrument, so user understands what will be saved when he click Keep

Instruments row
- Remove illustrations for instruments. Put name on top, then four patterns selectors (ABCD) stacked, volume slider on the right
- Chords come second after Drums
- pattern selector time progress line should be 2x thicker

Current  instrument area
- move Pads/Steps selector far on right. The order: Clear, then Pads/Steps. Keep goes relocated, see below.
- "Keep" make sense only when in Pads view, "Grow" in Steps view. Make right side of Tone dial home for either Grow or Keep, whichever pads or steps are shown.
- Separate visually Tone dial and Grow/Keep UI
- Add option to configure number of bars. Clear button also resets this config.

Keep
- When user sets number of bars, Keep should only save that number of Bars.
- If track is empty. Keep tracks in memory last four bars and on save snaps to 1,2 or 4 bars. Tracking only notes since last instrument change. Full empty bar resets Keep tracking memory. This logic applies only if number of bars is unset
- add a button next to Keep to clean up the memory and start fresh
- make Keep larger and on right side so it's easy to hit right after playing pads

Grow
- Grow looks like another sound parameter at the first glance
- density does nothing when we have custom pattern, let's hide it, show only when using Grow created pattern
- Maybe show grow only when pattern is empty? Put a button "Grow the pattern" that reveals the Grow dial and density slider. 

Pads - melodic instruments
- Current chord should affect the notes visible on pads or steps pattern lanes
- show some effect when pad is played due to recorded steps, lighter and distinct from player input feedback

Other
- prevent screen lock using web API, just like in Breath game, pause when user locks the device
- observed on ipad chrome - when device is locked/sleep, after unlocking page has no sound. It actually happens on all Calmwell pages
- If Loom has saved songs, when entering the page go directly to the last viewed one, skipping intro screen




