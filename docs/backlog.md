# Backlog

Feedback from playing on Android (Chrome). Items are roughly in suggested order.

## 1. Choppy audio
- [ ] **Find the cause.** With several sounds at once, audio turns choppy, almost like a bit crusher.
  - Mandala: all the time (worst).
  - Breath: almost all the time.
  - Ripples: when several notes reverberate.
  - Also Resonance, Chain, Nonogram, Threads, Breakout.
  - Sweeper: rarely, bearable because its sounds are sparse.
  - To check: is it the number of voices, or the cost of shared processing (reverb, compressor) or drawing starving the audio thread?
  - Found (offline renders in headless Chrome, ms of CPU per 20 s of audio): the audio thread runs out of time. Biggest costs: the chant in Mandala and Ripples, 42 sines always running with vibrato on every detune (1721, even when silent); about 28 overlapping `tone()` notes with a sine per partial (2774); Mandala's tongue drum, 8 nodes a note (2359); the reverb (1168 at 3.4 s); Resonance's 44 always-on plate sines; Breath's drone (30 oscillators, 30 gains, 30 panners: 508). The wind's audio-rate filter sweep and the compressor are small (~80). Overruns are more likely with the smallest buffer (`latencyHint: 'interactive'`, the default).
- [x] **Fix it** (no change to the sound):
  - Chant: one wavetable per vowel, crossfaded (137 instead of 1721). Breath drone and Resonance's voices: one wavetable oscillator each (185 instead of 508).
  - Every game's `tone()` uses `Calmwell.audio.partials()`: whole-number harmonics share one wavetable oscillator (821 instead of 2774).
  - Mandala and Ripples bake each tongue and chime pitch once (OfflineAudioContext) and play it from a buffer (665 instead of 2359).
  - Reverb impulse stops at -40 dB (about 17% shorter, and cheaper). Slow LFOs (wind, pads, vibrato) drive their params at k-rate.
  - At 0 the master (muted), ambient or effects bus disconnects after its fade, so nothing behind it is rendered: muting, or turning the background to 0, frees that load.
  - Touch devices ask for a `'balanced'` buffer instead of the smallest. Ripples judges taps on the heard time, so it compensates.
  - Leaving a page closes its AudioContext (`pagehide`); a page restored from the back/forward cache reloads. This should stop the old room's echoes on iPad after going back to the launcher.
- [x] **Verify on the phone**: confirmed on Android, the choppiness is gone.

## 2. Settings menu (all pages)
- [x] **One shared settings menu** on every page, including the launcher.
- [x] **Icon button:** replace the "Settings" text with a single icon.
- [x] **Move sound/mute into the menu.**
- [x] **Remove the top-bar sound and haptics toggles** in Mandala and the other games.
- [x] **Icons** on the sound and haptics toggles inside the menu.
- [x] **Order:** haptics, sound/mute, volume sliders, language, reset.
  - In a game, reset clears that game's progress (it replaces the intro's reset button); on the launcher it clears everything.
  - Breath's own per-plan button is now "Customise", and its vibration option follows the shared haptics toggle.
- [ ] **Check on the phone.**

## 3. Ripples
- [x] **How to play** opens scrolled to the bottom; it should open at the top.
- [x] **Top buttons** are cramped and don't fit the screen. Recheck after section 2.

## 4. Nonogram
- [x] **Remove text messages** such as "Picture complete". It overlaps the buttons and stays visible after the next puzzle starts. The game doesn't need this kind of message at all.
- [x] **Rename "Another" to "Next"** (and update the Polish label).
- [x] **Even spacing** between the button rows after solving.
