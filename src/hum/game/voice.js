/* The voice as the game reads it, from the pitch engine or, without a microphone, from the stick.

   v.on       there is sound            v.midi    its pitch (kept after it stops)
   v.steady   0..1, eased               v.held    seconds of even sound in this breath
   v.source   'mic' | 'toy' | 'test' */

import { Analyser, DEFAULTS } from '../engine/analyser.js';
import { LiveInput } from '../engine/live.js';
import { Steadiness } from '../engine/steady.js';

const GAP_S = .18;      // a dropout shorter than this doesn't end the sound
const LEAK_ST = .6;     // a sound starting within this of a chime that just rang is taken for the chime itself

export class Voice {
  constructor() {
    this.live = new LiveInput(); this.an = null; this.cfg = { ...DEFAULTS, notes: null };
    this.source = null; this.listeners = new Set(); this.rung = [];
    this.st = new Steadiness(); this.toy = { on: false, midi: 57 };
    this.clear();
    this.live.onChunk((s, end) => {
      if (!this.an || this.source === 'toy') return;
      for (const r of this.an.push(s, end)) this.read(r);
    });
  }

  clear() { this.on = false; this.midi = null; this.steady = 0; this.held = 0; this.lastT = -1; this.st.reset(); }

  get ac() { return this.live.ac; }

  async open() {
    const ac = await this.live.open({ latencyHint: 'interactive' });
    if (!this.an || this.an.sr !== ac.sampleRate) this.an = new Analyser(ac.sampleRate, this.cfg);
    return ac;
  }

  /* headphones: nothing leaks from the speaker, so the browser's echo cancelling (which can eat a held hum) stays off */
  async mic({ headphones = false } = {}) {
    await this.live.useMic({ ec: !headphones, ns: false, agc: false });
    this.source = 'mic'; this.an.reset(); this.clear();
    const track = this.live.track;
    track.addEventListener('ended', () => { if (this.live.track === track) this.onLost?.(); });
  }

  hand() { this.live.stopSource(); this.source = 'toy'; this.clear(); }

  test(p) { this.live.useTest(p); this.source = 'test'; this.an.reset(); this.clear(); }

  /* the game is about to ring this note for about `s` seconds */
  expect(midi, s = .9) { const t = this.ac.currentTime; this.rung = this.rung.filter(r => r.until > t); this.rung.push({ midi, until: t + s }); }

  leak(t, m) {
    return this.rung.some(r => { const d = (((m - r.midi) % 12) + 18) % 12 - 6; return t < r.until && Math.abs(d) < LEAK_ST; });
  }

  read(r) {
    /* the room's floor: measured first (see Game), then it drifts slowly with whatever isn't a voice */
    if (r.clarity < .6 && r.db > -95) {
      const c = this.cfg; c.floorDb = Math.min(-38, Math.max(-78, c.floorDb + (r.db - c.floorDb) * (r.db > c.floorDb ? .0012 : .006)));
    }
    const pitched = r.smooth != null && !(!this.on && this.leak(r.tEnd, r.smooth));
    if (pitched) {
      if (!this.on) { this.st.reset(); this.held = 0; this.on = true; }
      else if (this.st.value > .35) this.held += Math.min(.05, r.tEnd - this.lastT);
      this.lastT = r.tEnd; this.midi = r.smooth;
      if (r.voiced) this.st.feed(r.tEnd, r.smooth);
    } else if (this.on && r.tEnd - this.lastT > GAP_S) { this.on = false; this.st.reset(); }
    for (const fn of this.listeners) fn(r);
  }

  /* once a frame */
  update(dt) {
    if (this.source === 'toy') {
      const was = this.on; this.on = this.toy.on;
      if (this.on) { if (!was) this.held = 0; this.held += dt; this.midi = this.toy.midi; }
    }
    const want = !this.on ? 0 : this.source === 'toy' ? 1 : this.st.value;
    this.steady += (want - this.steady) * Math.min(1, dt * (want > this.steady ? 5 : 3.5));
  }
}
