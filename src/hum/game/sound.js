/* The valley's sound: wind, a very quiet still chord in D, the river's slow pulse, the propellers' air, and the mills'
   hollow-wood chimes. All of it stays well under the player's voice, which is never played back. */

import { midiToHz } from '../engine/notes.js';

const WOOD = [[1, 1, 1.6], [2, .14, 1.1], [3.93, .28, .4], [9.2, .05, .12]];   // [ratio, level, seconds], as in Shore's Mills
const HUM = [[1, 1], [2, .4], [3, .16], [4, .07]];
const upTo = m => { while (m < 62) m += 12; return m; };                       // chimes ring at D4 or higher: small speakers lose the low ones

export class Sound {
  /* ac, out: the live input's context and master; onRing(midi): a chime is about to sound */
  constructor(ac, out, onRing) {
    this.ac = ac; this.onRing = onRing;
    const A = Calmwell.audio, verb = A.reverb(ac, 3.4, 2.4), wet = ac.createGain(); wet.gain.value = .5; verb.connect(wet).connect(out.effects);
    this.bus = ac.createGain(); this.bus.connect(out.effects); this.bus.connect(verb);
    A.ambience(ac, out.ambient, { wind: .75, hum: null });
    const t = ac.currentTime, pad = ac.createGain(); pad.gain.setValueAtTime(0, t); pad.gain.linearRampToValueAtTime(1, t + 3); pad.connect(out.ambient);
    for (const [f, l] of [[146.83, .011], [220, .008], [329.63, .0045]]) { const g = ac.createGain(); g.gain.value = l; g.connect(pad); A.partials(ac, f, [[1, 1], [2, .2], [3, .06]], g, t, t + 36000, 3); }
    const sr = ac.sampleRate, buf = ac.createBuffer(1, sr * 4, sr), d = buf.getChannelData(0); let l = 0;
    for (let i = 0; i < d.length; i++) { l += .25 * ((Math.random() * 2 - 1) - l); d[i] = l; }
    const air = (freq, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out.ambient); s.start(0, Math.random() * 3); return { b, g }; };
    const lfo = (f, depth, param) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = depth; A.krate(param); o.connect(g).connect(param); o.start(); return { o, g }; };
    const river = air(900, .6); river.g.gain.value = .02; lfo(.24, .014, river.g.gain);      // the watermill's pulse, on its own clock
    this.prop = air(210, .8); this.chop = lfo(1, 0, this.prop.g.gain);
  }

  props(turn, steady) {                       // turn: radians a second
    const t = this.ac.currentTime, v = .05 * steady;
    this.prop.g.gain.setTargetAtTime(v, t, .5); this.chop.g.gain.setTargetAtTime(v * .6, t, .5); this.chop.o.frequency.setTargetAtTime(Math.max(.2, turn * 3 / 6.283), t, .4);
  }

  chime(midi, level = .06, pan = 0, when = 0) {
    const ac = this.ac, t = ac.currentTime + .02 + when, f = midiToHz(upTo(midi)), p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); p.connect(this.bus);
    if (when) setTimeout(() => this.onRing(midi), when * 1000); else this.onRing(midi);
    for (const [r, a, s] of WOOD) {
      const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level * a, t + .004); g.gain.exponentialRampToValueAtTime(.00005, t + s); o.connect(g).connect(p); o.start(t); o.stop(t + s + .02);
    }
  }

  wake(midi, pan, great) { this.chime(midi, .07, pan); this.chime(midi, .035, -pan, .42); if (great) this.chime(midi + 7, .04, pan, .84); }

  finale(notes) {
    const ac = this.ac, set = [...new Set(notes.map(upTo))].sort((a, b) => a - b), t = ac.currentTime + .6, dur = 12, g = ac.createGain();
    set.forEach((m, i) => this.chime(m, .055, (i / Math.max(1, set.length - 1) - .5) * 1.2, .5 + i * .34));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 3.5); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(this.bus);
    for (const m of set.slice(0, 6)) this.voice(m, g, t, t + dur);
  }
  voice(m, dest, t, end) { const v = this.ac.createGain(); v.gain.value = .014; v.connect(dest); Calmwell.audio.partials(this.ac, midiToHz(m), HUM, v, t, end, 5); }

  /* without a microphone the game hums for you */
  hum(on, midi) {
    const ac = this.ac, t = ac.currentTime;
    if (!this.hv) { if (!on) return; const g = ac.createGain(); g.gain.value = 0; g.connect(this.bus); this.hv = { g, o: Calmwell.audio.partials(ac, midiToHz(midi), HUM, g, t, t + 36000, 0)[0] }; }
    this.hv.g.gain.setTargetAtTime(on ? .035 : 0, t, on ? .12 : .2); if (on) this.hv.o.frequency.setTargetAtTime(midiToHz(midi), t, .08);
  }
}
