/* The valley's sound: slow chords in D with a little tune on top, wind, the propellers, calls, and what each thing answers.
   The tune starts as a few notes and is slowly replaced by the notes the player wakes things with.

   Two mixes. The full one is for flying by hand or with headphones. When the microphone may hear the speaker, everything
   goes through a steep high-pass at GAME_LOW and is played as high glass and air instead, while the microphone is only
   listened to below VOICE_TOP (voice.js). The gap between the two keeps the game from hearing itself, whatever it plays. */

import { midiToHz, nearest, scaleNotes } from '../engine/notes.js';
import { steep } from '../engine/live.js';

export const GAME_LOW = 1250;    // Hz
const WOOD = [[1, 1, 1.6], [2, .14, 1.1], [3.93, .28, .4], [9.2, .05, .12]];   // [ratio, level, seconds], as in Shore's Mills
const SOFTWOOD = [[1, 1, 1.1], [2, .1, .6]];      // the ship's own note, rounder than what answers it
const BELLS = [[1, 1, 3.4], [2, .5, 2.4], [2.4, .3, 1.9], [3, .16, 1.3], [4.5, .1, .7]];
const GRAND = [[.5, .4, 5], [1, 1, 4.2], [2, .3, 2.6], [3, .1, 1.5], [4.2, .05, .5]];      // a far, large bell: a low hum under it, and no minor third (2.4), which sours a chord
const GLASS = [[1, 1, 1.9], [2.76, .12, .5]];
const CHIME = [[1, 1, 2.6], [2.01, .18, 1.6], [2.76, .1, .7], [5.4, .04, .3]];
const HUM = [[1, 1], [2, .4], [3, .16], [4, .07]], PAD = [[1, 1], [2, .28], [3, .1], [4, .04]], SOFT = [[1, 1], [2, .22], [3, .05]];
const SCALE = scaleNotes(2, 'pentatonic', 36, 110), up = (m, n) => SCALE[Math.max(0, Math.min(SCALE.length - 1, SCALE.indexOf(nearest(m, SCALE)) + n))];      // n steps of the scale up
const CHORDS = [[50, 57, 64, 66], [59, 62, 66, 69], [55, 62, 66, 71], [57, 62, 64, 69]];      // D, Bm7, G, A sus
/* the cloud: long bowed notes over the same four chords, in pairs from low to high. Neighbouring chords share notes, so it moves slowly */
const BOWED = [[1, 1], [2, .5], [3, .34], [4, .18], [5, .11], [6, .07]];
const CLOUD = [[[50, 57], [62, 66], [69, 76], [81, 86]], [[47, 54], [62, 66], [71, 78], [81, 86]], [[43, 50], [62, 66], [71, 78], [83, 86]], [[45, 52], [64, 69], [69, 76], [83, 88]]];
const LAYERS = [[0, .45, .032], [.12, .6, .029], [.3, .75, .023], [.5, .9, .013]];      // [starts to sound, is full, level], by how far the swell has come
const ramp = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const BEAT = 60 / 66, TUNE = [74, null, 69, null, 71, null, null, null], SLOTS = [0, 4, 2, 6];      // the tune keeps to every other beat

export class Sound {
  constructor(ac, out) {
    this.ac = ac; this.safe = false; this.tune = TUNE.slice(); this.song = []; this.onSong = null; this.next = 0; this.beat = 0; this.harmony = CHORDS[0]; this.quiet = 0; this.load = 0; this.loadAt = 0; this.k = 1; this.swelling = 0; this.boost = 0; this.bowed = 0;
    const A = Calmwell.audio, gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.cross = [out.effects, out.ambient].map(to => { const f = steep(ac, 'highpass', 10); f.output.connect(to); return f; });
    this.fx = this.cross[0].input; this.amb = this.cross[1].input;
    const verb = A.reverb(ac, 3.4, 2.4); verb.connect(gain(.42, this.fx));
    this.bus = gain(1, this.fx); this.send = gain(1, verb); this.bus.connect(this.send);
    /* the great bells: mostly the valley's answer, little of the stroke itself. Echoes cross from side to side, darker each time */
    this.grand = gain(1, gain(.5, this.fx)); this.grand.connect(gain(1.5, verb));
    const side = pan => { const d = ac.createDelay(2), f = ac.createBiquadFilter(), p = ac.createStereoPanner(); d.delayTime.value = BEAT * .75; f.type = 'lowpass'; f.frequency.value = 1700; f.Q.value = -3; p.pan.value = pan; d.connect(f).connect(p); p.connect(gain(.6, this.fx)); p.connect(gain(.7, verb)); return { d, f }; };
    const left = side(-.7), right = side(.7); this.grand.connect(gain(.5, left.d)); left.f.connect(gain(.6, right.d)); right.f.connect(gain(.6, left.d));
    const far = A.reverb(ac, 3.4, 2.4); far.connect(gain(.6, this.amb)); this.music = gain(1, this.amb); this.music.connect(far);
    this.haze = ac.createBiquadFilter(); this.haze.type = 'lowpass'; this.haze.frequency.value = 700; this.haze.Q.value = -3; this.haze.connect(gain(.55, this.amb)); this.haze.connect(gain(1.5, far));
    this.layers = LAYERS.map(() => gain(0, this.haze));
    A.ambience(ac, this.amb, { wind: .8, hum: null });
    const sr = ac.sampleRate, white = this.white = ac.createBuffer(1, sr * 3, sr), d = white.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const air = (type, freq, q, to) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = gain(0, to); s.buffer = white; s.loop = true; b.type = type; b.frequency.value = freq; b.Q.value = q; s.connect(b).connect(g); s.start(0, Math.random() * 2); return { b, g }; };
    this.prop = air('bandpass', 210, .8, this.amb); this.rush = air('bandpass', 700, .6, this.fx);
    this.chop = ac.createOscillator(); this.chopG = gain(0, this.prop.g.gain); this.chop.connect(this.chopG); this.chop.start();
    this.timer = setInterval(() => this.play(), 120);
  }

  /* safe: the microphone may hear the speaker */
  setSafe(on) { this.safe = on; for (const f of this.cross) f.set(on ? GAME_LOW : 10); this.hold(false); }

  /* seconds to the next quarter of a beat: answers fall in with the music */
  grid() { const q = BEAT / 4; return Math.max(0, ((this.next - this.ac.currentTime) % q + q) % q); }
  chordTone(m) { let best = m, d = 9; for (let k = m - 5; k <= m + 5; k++) if (Math.abs(k - m) < d && this.harmony.some(c => (c - k) % 12 === 0)) { d = Math.abs(k - m); best = k; } return best; }

  /* the n-th note over m that belongs to the chord now sounding, never right beside m; G stays in the bass, where it can't rub against F# */
  over(m, n) {
    const fits = k => k % 12 !== 7 && this.harmony.some(c => (c - k) % 12 === 0); let k = m;
    for (let i = 0; i < n; i++) { k += 3; while (!fits(k)) k++; }
    return k;
  }

  /* where a note is played: D4 or higher (small speakers lose the low ones), or as high glass */
  fit(m) { const low = this.safe ? 88 : 62; while (m < low) m += 12; while (this.safe && m >= low + 12) m -= 12; return m; }

  /* ---------- music ---------- */
  play() {
    const ac = this.ac, t = ac.currentTime; if (ac.state !== 'running') return;
    if (this.next < t - .5) this.next = t + .15;
    this.drift(t);
    while (this.next < t + .35) {
      const i = this.beat % 8, at = this.next - t, n = this.tune[i];
      if (i === 0) {
        const c = (this.beat / 8) % CHORDS.length; this.chord(this.harmony = CHORDS[c], this.next); this.bowed = 0; this.until = this.next + BEAT * 8;
        if (this.swelling > .03) this.bow(c, this.next);
      }
      if (n != null && !this.song.length) this.ring(this.chordTone(n), (this.safe ? .026 : .045) * (t < this.quiet ? .35 : 1), i % 4 ? .3 : -.3,      // steps back while something answers
        at, this.safe ? GLASS : WOOD, this.music);
      for (const half of [0, .5]) {                        // at night, the day's calls again, in order
        const m = this.song.shift(), s = at + half * BEAT; if (m == null) continue;
        this.ring(m, this.safe ? .07 : .15, half ? .5 : -.5, s, this.safe ? GLASS : WOOD, this.music); if (this.onSong) setTimeout(this.onSong, s * 1000);
      }
      this.beat++; this.next += BEAT;
    }
  }
  /* the swell: everything that answers feeds it, speed and the night's song too, and it sinks back over some twenty seconds.
     Low notes come first, then higher ones, and it brightens: it grows by width more than by level */
  drift(t) {
    const dt = Math.min(.5, t - (this.driftAt ?? t)); this.driftAt = t;
    this.swelling += ((this.song.length ? .06 : .025 * this.boost) * (1 - this.swelling) - this.swelling / 16) * dt;
    LAYERS.forEach(([a, b, l], i) => this.layers[i].gain.setTargetAtTime(l * ramp(a, b, this.swelling), t, .9));
    this.haze.frequency.setTargetAtTime(this.safe ? 6000 : 700 + 4300 * ramp(.2, 1, this.swelling), t, .9);
    if (this.swelling > .03 && !this.bowed && this.until - t > 2) this.bow(CHORDS.indexOf(this.harmony), t);      // it wakes in the middle of a chord
  }
  /* one chord of the cloud, from t to a little into the next one */
  bow(c, t) {
    const ac = this.ac, end = this.until; this.bowed = 1;
    CLOUD[c].forEach((pair, i) => { if (this.safe && i < 2) return; pair.forEach((m, j) => {
      const g = ac.createGain(), p = ac.createStereoPanner(), a = t + j * .35; p.pan.value = (j ? 1 : -1) * (.12 + .2 * i); g.connect(p).connect(this.layers[i]);
      g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(1, a + 1.8); g.gain.setValueAtTime(1, Math.max(a + 1.8, end)); g.gain.linearRampToValueAtTime(0, Math.max(a + 1.8, end) + 3);
      for (const d of i ? [-.06, .06] : [0]) Calmwell.audio.partials(ac, midiToHz((this.safe ? this.fit(m) : m) + d), this.safe ? [[1, 1]] : BOWED, g, a, Math.max(a + 1.8, end) + 3.1, 4);
    }); });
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
  /* room for one more answer: the more has just sounded, the softer and shorter the next one is, and it sinks into the swell -> its level, 0 to 1 */
  crowd(weight = 1) {
    const t = this.ac.currentTime; this.load *= Math.exp((this.loadAt - t) / 1.5); this.loadAt = t;
    this.k = (1 - .3 * this.swelling) / (1 + .16 * this.load); this.load += weight; this.swelling += .035 * weight * (1 - this.swelling); return this.k;
  }
  get busy() { return this.k < .72; }      // then an answer is its first note only
  ring(midi, level, pan, when = 0, kind = WOOD, to = this.bus) {
    const long = to === this.bus ? .4 + .6 * this.k : 1, rise = kind === GRAND ? .014 : .004, ac = this.ac, t = ac.currentTime + .01 + when, f = midiToHz(this.fit(midi)), p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); p.connect(to);
    for (const [r, a, full] of kind) {
      if (f * r > 14000) continue; const s = full * long;
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * a, t + rise); g.gain.exponentialRampToValueAtTime(.00005, t + s); o.connect(g).connect(p); o.start(t); o.stop(t + s + .02);
    }
  }
  puff(t, level, freq, dur, to = this.bus) {
    const ac = this.ac, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.white; b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + dur * .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 2, dur + .05);
  }

  /* a ring of sound leaves the ship */
  call(midi) { const k = this.crowd(.5); this.puff(this.ac.currentTime, .035 * k, this.safe ? 2600 : 800, .5); if (midi != null) this.ring(midi, .03 * k, 0, 0, this.safe ? GLASS : SOFTWOOD); }

  /* a lantern joins the ship: a small chime, a step higher with each one carried */
  chime(n, pan) { const m = up(74, n), l = (this.safe ? .03 : .04) * this.crowd(); this.hush(1.5); this.ring(m, l, pan, 0, CHIME); if (!this.busy) this.ring(this.over(m, 2), l * .4, -pan, .09, CHIME); }
  /* a call with a lantern's light: long glass notes opening upward over a warm swell */
  shine(midi) {
    const k = this.crowd(2), l = (this.safe ? .03 : .034) * k; this.hush(3); this.puff(this.ac.currentTime, .025 * k, this.safe ? 3000 : 1500, 1.4);
    (this.busy ? [0, 2] : [0, 1, 2, 3]).forEach((d, i) => this.ring(this.over(midi, d), l * (1 - i * .17), [0, -.35, .35, 0][i], i * .075, CHIME)); this.swell([midi - 12, midi, this.over(midi, 1)], .016 * k, .12, 2.6);
  }
  /* speed with a lantern's light: a wide, slow breath of the music's own chord, with a sparkle rising through it */
  glow(midi) {
    const near = this.chordTone(midi), at = this.grid(), k = this.crowd(); this.hush(3); this.swell(this.harmony.map(m => m + 12), .011 * k, .7, 3.4);
    [0, 1, 2, 3].forEach((d, i) => this.ring(this.over(near + 12, d), (this.safe ? .016 : .014) * k * (1 - i * .12), i % 2 ? .5 : -.5, at + i * BEAT / 2, GLASS));
  }
  swell(notes, level, rise, dur) {
    const ac = this.ac, t = ac.currentTime + .01;
    for (const m of this.safe ? notes.slice(-1) : notes) {
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.safe ? Math.min(.008, level) : level, t + rise); g.gain.setTargetAtTime(0, t + rise, (dur - rise) / 4); g.connect(this.bus);
      Calmwell.audio.partials(ac, midiToHz(this.safe ? this.fit(m) : m), this.safe ? [[1, 1]] : SOFT, g, t, t + dur + .3, 7);
    }
  }

  /* one short, plain note of a companion */
  echo(kind, midi, pan, when = 0, level = 1) {
    level *= this.crowd(.5); midi = this.over(midi - 3, 1);      // it joins the chord
    if (this.safe || kind === 'kite') return this.ring(midi + 12, (this.safe ? .02 : .028) * level, pan, when, GLASS);
    const ac = this.ac, goose = kind === 'geese', t = ac.currentTime + .01 + when, dur = goose ? .55 : .8, l = (goose ? .02 : .026) * level, g = ac.createGain(), p = ac.createStereoPanner();
    p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p).connect(this.bus);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(l, t + (goose ? .09 : .12)); g.gain.setValueAtTime(l, t + dur * .5); g.gain.linearRampToValueAtTime(0, t + dur);
    Calmwell.audio.partials(ac, midiToHz(this.fit(midi)), goose ? SOFT : HUM, g, t, t + dur + .02, 5);
  }

  /* what a thing answers; its note joins the tune, a beat or two later */
  wake(kind, midi, pan) {
    const l = (this.safe ? .035 : .06) * this.crowd(), one = this.busy, W = this.safe ? GLASS : WOOD, at = this.grid(), h = BEAT / 2, q = BEAT / 4; this.hush(2);
    if (kind === 'mill') { this.ring(midi, l, pan, at, W); if (!one) this.ring(this.over(midi, 1), l * .4, -pan, at + h, W); }
    else if (kind === 'bell') { this.ring(midi, l * .65, pan, at, BELLS); if (!one) this.ring(midi, l * .3, pan, at + BEAT * 2, BELLS); }
    else if (kind === 'lanterns') (one ? [0, 2] : [0, 1, 2, 3]).forEach((d, i) => this.ring(this.over(midi, d), l * .5, pan + (i - 1.5) * .15, at + i * q, GLASS));
    else if (kind !== 'flowers') (one ? [0] : [0, 1]).forEach((d, i) => this.echo(kind, this.over(midi, d), pan, at + i * h, 1.3));
    else { (one ? [0, 2] : [0, 2, 1, 3]).forEach((d, i) => this.ring(this.over(midi, d), l * .35, (i % 2 ? .4 : -.4) + pan * .5, at + i * q, W)); this.puff(this.ac.currentTime + at, .02, 2600, .9); }
    this.slot = ((this.slot ?? -1) + 1) % SLOTS.length; this.tune[SLOTS[this.slot]] = midi;
  }
  hush(s) { this.quiet = this.ac.currentTime + s; }

  /* the n-th link of a chain: each a step above the one before, so you hear how far along it is */
  link(kind, root, n, pan) {
    const at = this.grid(), l = (this.safe ? .035 : kind === 'beacon' ? .042 : .06) * Math.max(.7, this.crowd()), W = this.safe || kind === 'chimes' ? GLASS : kind === 'beacon' ? BELLS : WOOD, m = up(root, n); this.hush(3);
    this.ring(m, l * .8, pan, at, W); if (!this.busy) this.ring(this.over(m, 1), l * .35, -pan, at + BEAT / 2, W);
    if (kind === 'beacon') this.puff(this.ac.currentTime + at, .03, this.safe ? 2400 : 600, 1);
  }
  bounce(midi, pan) { this.ring(midi, .03 * this.crowd(), pan, 0, GLASS); }
  /* the whole chain is lit: a D chord climbs in great, far bells over a slow swell. It is large by its depth and its echoes, not
     by its level, and what else answers meanwhile steps back */
  finish() {
    const ac = this.ac, at = this.grid(), t = ac.currentTime + at; this.hush(6); this.crowd(8);
    [62, 69, 74, 78, 81].forEach((m, i) => this.ring(m, (this.safe ? .026 : .027) * (1 - i * .13), (i % 2 ? .4 : -.4), at + i * BEAT / 4, this.safe ? GLASS : GRAND, this.grand));
    for (const m of this.safe ? [90, 93] : [50, 57, 66, 74]) {
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.safe ? .008 : .014, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 6); g.connect(this.bus);
      Calmwell.audio.partials(ac, midiToHz(m), this.safe ? [[1, 1]] : PAD, g, t, t + 6.1, 6);
    }
    this.puff(t, .02, this.safe ? 3000 : 1100, 2.6);
  }

  /* turn: the propellers, radians a second; boost: 0 to 1 */
  engine(turn, boost) {
    const t = this.ac.currentTime, v = .03 + .02 * boost; this.boost = boost;
    this.prop.g.gain.setTargetAtTime(v, t, .3); this.chopG.gain.setTargetAtTime(v * (.4 - .3 * boost), t, .3); this.chop.frequency.setTargetAtTime(Math.max(.2, turn * 3 / 6.283), t, .3);
    this.send.gain.setTargetAtTime(1 - .5 * boost, t, .5);      // drier at speed, when answers come thick
    this.rush.g.gain.setTargetAtTime(.026 * boost, t, .6); this.rush.b.frequency.setTargetAtTime((this.safe ? 2000 : 500) * (1 + boost), t, .4);
  }

  /* by hand, a held call is a soft chord under the music: a low note, then two more join it, and it brightens slowly. It moves
     only when the music's chord does, so it can be held for as long as you like */
  hold(on, midi = 62) {
    const ac = this.ac, t = ac.currentTime, h = this.hv; on = on && !this.safe;
    if (h && (!on || h.chord !== this.harmony)) { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, on ? .5 : .35); for (const x of h.o) x.stop(t + 3); this.hv = null; }
    if (!on || this.hv) return;
    const low = 55 + ((midi - 55) % 12 + 12) % 12 - 3, tones = []; for (let m = low; tones.length < 3 && m < low + 30; m++) if (this.harmony.some(c => (c - m) % 12 === 0) && (!tones.length || m - tones.at(-1) > 3)) tones.push(m);
    const g = ac.createGain(), f = ac.createBiquadFilter(), long = !!h; g.gain.value = 1; f.type = 'lowpass'; f.Q.value = .3;
    f.frequency.setValueAtTime(long ? 1300 : 500, t); f.frequency.linearRampToValueAtTime(1300, t + 3); f.connect(g).connect(this.bus);
    this.hv = { chord: this.harmony, g, o: tones.flatMap((m, i) => { const v = ac.createGain(), a = t + (long ? 0 : i * .7); v.gain.setValueAtTime(0, t); v.gain.setTargetAtTime([.026, .017, .013][i], a, long ? .5 : .28); v.connect(f); return Calmwell.audio.partials(ac, midiToHz(m), PAD, v, t, t + 600, 5); }) };
  }
}
