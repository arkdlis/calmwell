/* The valley's sound: slow chords in D with a little tune on top, wind, the propellers, calls, and what each thing answers.
   The tune starts as a few notes and is slowly replaced by the notes the player wakes things with.

   Two mixes. The full one is for flying by hand or with headphones. When the microphone may hear the speaker, everything
   goes through a steep high-pass at GAME_LOW and is played as high glass and air instead, while the microphone is only
   listened to below VOICE_TOP (voice.js). The gap between the two keeps the game from hearing itself, whatever it plays. */

import { midiToHz } from '../engine/notes.js';
import { steep } from '../engine/live.js';

export const GAME_LOW = 1250;    // Hz
const WOOD = [[1, 1, 1.6], [2, .14, 1.1], [3.93, .28, .4], [9.2, .05, .12]];   // [ratio, level, seconds], as in Shore's Mills
const BELLS = [[1, 1, 3.4], [2, .5, 2.4], [2.4, .3, 1.9], [3, .16, 1.3], [4.5, .1, .7]];
const GLASS = [[1, 1, 1.9], [2.76, .12, .5]];
const HUM = [[1, 1], [2, .4], [3, .16], [4, .07]], PAD = [[1, 1], [2, .28], [3, .1], [4, .04]], REED = [[1, 1], [2, .55], [3, .5], [4, .22], [5, .1]];
const CHORDS = [[50, 57, 64, 66], [59, 62, 66, 69], [55, 62, 66, 71], [57, 62, 64, 69]];      // D, Bm7, G, A sus
const BEAT = 60 / 66, TUNE = [74, null, 69, null, 71, null, null, 66];

export class Sound {
  constructor(ac, out) {
    this.ac = ac; this.safe = false; this.tune = TUNE.slice(); this.song = []; this.onSong = null; this.next = 0; this.beat = 0;
    const A = Calmwell.audio, gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.cross = [out.effects, out.ambient].map(to => { const f = steep(ac, 'highpass', 10); f.output.connect(to); return f; });
    this.fx = this.cross[0].input; this.amb = this.cross[1].input;
    const verb = A.reverb(ac, 3.4, 2.4); verb.connect(gain(.5, this.fx));
    this.bus = gain(1, this.fx); this.bus.connect(verb);
    const far = A.reverb(ac, 3.4, 2.4); far.connect(gain(.6, this.amb)); this.music = gain(1, this.amb); this.music.connect(far);
    A.ambience(ac, this.amb, { wind: .8, hum: null });
    const sr = ac.sampleRate, white = this.white = ac.createBuffer(1, sr * 3, sr), d = white.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const air = (type, freq, q, to) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = gain(0, to); s.buffer = white; s.loop = true; b.type = type; b.frequency.value = freq; b.Q.value = q; s.connect(b).connect(g); s.start(0, Math.random() * 2); return { b, g }; };
    this.prop = air('bandpass', 210, .8, this.amb); this.rush = air('bandpass', 700, .6, this.fx);
    this.chop = ac.createOscillator(); this.chopG = gain(0, this.prop.g.gain); this.chop.connect(this.chopG); this.chop.start();
    this.timer = setInterval(() => this.play(), 120);
  }

  /* safe: the microphone may hear the speaker */
  setSafe(on) { this.safe = on; for (const f of this.cross) f.set(on ? GAME_LOW : 10); this.hum(false); }

  /* where a note is played: D4 or higher (small speakers lose the low ones), or as high glass */
  fit(m) { const low = this.safe ? 88 : 62; while (m < low) m += 12; while (this.safe && m >= low + 12) m -= 12; return m; }

  /* ---------- music ---------- */
  play() {
    const ac = this.ac, t = ac.currentTime; if (ac.state !== 'running') return;
    if (this.next < t - .5) this.next = t + .15;
    while (this.next < t + .35) {
      const i = this.beat % 8, at = this.next - t, n = this.tune[i];
      if (i === 0) this.chord(CHORDS[(this.beat / 8) % CHORDS.length], this.next);
      if (n != null) this.ring(n + (this.beat % 32 >= 24 && i > 4 ? 12 : 0), this.safe ? .03 : .06, i % 2 ? .35 : -.35, at, this.safe ? GLASS : WOOD, this.music);
      for (const half of [0, .5]) {                        // at night, the day's calls again, in order
        const m = this.song.shift(), s = at + half * BEAT; if (m == null) continue;
        this.ring(m, this.safe ? .07 : .15, half ? .5 : -.5, s, this.safe ? GLASS : WOOD, this.music); if (this.onSong) setTimeout(this.onSong, s * 1000);
      }
      this.puff(this.next + (i % 2 ? .03 : 0), i % 4 === 2 ? .02 : .009, 5200, .09, this.music);
      this.beat++; this.next += BEAT;
    }
  }
  chord(notes, t) {
    const dur = BEAT * 8;
    (this.safe ? [notes[1], notes[3]] : notes).forEach((m, i) => {
      const g = this.ac.createGain(), l = this.safe ? .007 : i ? .017 : .024;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + dur * .4); g.gain.linearRampToValueAtTime(0, t + dur * 1.25); g.connect(this.music);
      Calmwell.audio.partials(this.ac, midiToHz(this.safe ? this.fit(m) : m), this.safe ? [[1, 1]] : PAD, g, t, t + dur * 1.27, 7);
    });
  }

  /* the aurora opens: a slow chord of the day's notes, then all of them in the order they were called, twice */
  night(notes) {
    const ac = this.ac, t = ac.currentTime + .1, set = [...new Set(notes.map(m => this.fit(m)))].sort((a, b) => a - b).filter((m, i, a) => !i || m - a[i - 1] > 2).slice(0, 5);
    set.forEach((m, i) => {
      const g = ac.createGain(), a = t + i * .5; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(this.safe ? .008 : .016, a + 4); g.gain.linearRampToValueAtTime(0, a + 14); g.connect(this.bus);
      Calmwell.audio.partials(ac, midiToHz(m), this.safe ? [[1, 1]] : PAD, g, a, a + 14.1, 5);
    });
    this.song = [...notes, ...Array(4).fill(null), ...notes];
  }
  dawn() { this.song = []; this.tune = TUNE.slice(); this.slot = undefined; }

  /* ---------- effects ---------- */
  ring(midi, level, pan, when = 0, kind = WOOD, to = this.bus) {
    const ac = this.ac, t = ac.currentTime + .01 + when, f = midiToHz(this.fit(midi)), p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); p.connect(to);
    for (const [r, a, s] of kind) {
      if (f * r > 14000) continue;
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * a, t + .004); g.gain.exponentialRampToValueAtTime(.00005, t + s); o.connect(g).connect(p); o.start(t); o.stop(t + s + .02);
    }
  }
  puff(t, level, freq, dur, to = this.bus) {
    const ac = this.ac, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.white; b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 2, dur + .05);
  }

  /* a ring of sound leaves the ship */
  call() { this.puff(this.ac.currentTime, .05, this.safe ? 2600 : 1100, .4); }

  /* one short, plain note of a companion */
  echo(kind, midi, pan, when = 0, level = 1) {
    if (this.safe || kind === 'kite') return this.ring(midi + 12, (this.safe ? .02 : .028) * level, pan, when, GLASS);
    const ac = this.ac, goose = kind === 'geese', t = ac.currentTime + .01 + when, dur = goose ? .3 : .75, l = (goose ? .022 : .032) * level, g = ac.createGain(), p = ac.createStereoPanner();
    p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p).connect(this.bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + (goose ? .025 : .08)); g.gain.setValueAtTime(l, t + dur * .5); g.gain.linearRampToValueAtTime(0, t + dur);
    Calmwell.audio.partials(ac, midiToHz(this.fit(midi)), goose ? REED : HUM, g, t, t + dur + .02, 5);
  }

  /* what a thing answers; its note joins the tune, a beat or two later */
  wake(kind, midi, pan) {
    const l = this.safe ? .035 : .07, W = this.safe ? GLASS : WOOD;
    if (kind === 'mill') { this.ring(midi, l, pan, 0, W); this.ring(midi, l * .5, -pan, .42, W); this.ring(midi + 7, l * .4, pan, .84, W); }
    else if (kind === 'bell') { this.ring(midi, l * .8, pan, 0, BELLS); this.ring(midi, l * .4, pan, 1.3, BELLS); this.ring(midi, l * .2, pan, 2.6, BELLS); }
    else if (kind === 'lanterns') [0, 4, 7, 12, 16].forEach((d, i) => this.ring(midi + d, l * .55, pan + (i - 2) * .15, i * .13, GLASS));
    else if (kind !== 'flowers') [0, 7, 12].forEach((d, i) => this.echo(kind, midi + d, pan, i * .2, 1.3));
    else { [0, 7, 4, 12, 9, 14].forEach((d, i) => this.ring(midi + d, l * .35, (i % 2 ? .4 : -.4) + pan * .5, i * .085, W)); this.puff(this.ac.currentTime, .03, 3200, .9); }
    this.tune[this.slot = ((this.slot ?? -3) + 3) % 8] = midi;
  }

  /* turn: the propellers, radians a second; boost: 0 to 1 */
  engine(turn, boost) {
    const t = this.ac.currentTime, v = .035 + .06 * boost;
    this.prop.g.gain.setTargetAtTime(v, t, .3); this.chopG.gain.setTargetAtTime(v * .6, t, .3); this.chop.frequency.setTargetAtTime(Math.max(.2, turn * 3 / 6.283), t, .3);
    this.rush.g.gain.setTargetAtTime(.035 * boost, t, .3); this.rush.b.frequency.setTargetAtTime((this.safe ? 2000 : 500) * (1 + boost), t, .4);
  }

  /* by hand, the ship hums the call for you: one plain note after another, never a slide between them */
  hum(on, midi = 62) {
    const ac = this.ac, t = ac.currentTime; on = on && !this.safe;
    if (this.hv && (!on || this.hv.midi !== midi)) { const { g, o } = this.hv; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .05); for (const x of o) x.stop(t + .4); this.hv = null; }
    if (!on || this.hv) return;
    const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.035, t, .03); g.connect(this.bus);
    this.hv = { midi, g, o: Calmwell.audio.partials(ac, midiToHz(midi), HUM, g, t, t + 600, 0) };
  }
}
