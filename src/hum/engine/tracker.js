/* Turns a stream of raw detections into a steady pitch and a matched note. One reading per analysis frame
   goes through these stages, and each stage writes its result into the reading, so the debug views can show them all:

   gate      level above the room's noise floor + gateDb, and clarity at least clarityMin -> r.gate: quiet | unclear | voiced
   median    median of the last `median` voiced pitches -> r.median
   octave    a jump of one or two octaves is taken only once it has lasted octaveMs -> r.guarded (r.octaveHeld while waiting)
   hold      when the sound drops out the last pitch is kept for holdMs -> r.held
   smooth    none | ema (time constant emaMs) | euro (One Euro filter: smooth when steady, quick when moving);
             a jump bigger than snapSt semitones skips the filter -> r.smooth
   note      nearest note of the allowed set (cfg.notes, all semitones if empty), kept while the pitch is within
             `hysteresis` cents of being closer to it -> r.note, r.cents, r.inTol (|cents| <= tolerance)
   lock      in tolerance on the same note for lockMs -> r.locked; r.lockAt on the frame it locks, and r.lockLatency
             (seconds from the sound's onset) on the first lock of a phrase
   sigma     standard deviation of the guarded pitch over the last 300 ms on this note, in cents -> r.sigma

   Times are in seconds on the sample clock; r.tEnd is when the frame's last sample arrived, the moment its
   reading could be known. All pitches are MIDI numbers. */

import { hzToMidi, nearest } from './notes.js';

export const TRACK_DEFAULTS = {
  clarityMin: .85, gateDb: 12, floorDb: -70,
  median: 5, octaveMs: 60, holdMs: 120,
  smooth: 'euro', emaMs: 50, euroMin: 1.5, euroBeta: .4, snapSt: 2.5,
  tolerance: 50, hysteresis: 15, lockMs: 80,
  notes: null
};

const SIGMA_S = .3;

export class Tracker {
  constructor(cfg) { this.cfg = cfg; this.reset(); }

  reset() {
    this.meds = []; this.acc = null; this.pendSince = 0;
    this.sm = null; this.dxs = 0; this.lastT = 0;
    this.lastVoiced = -1; this.note = null; this.tolSince = -1; this.locked = false;
    this.hist = []; this.phrase = null;
  }

  step(r, onset) {
    const c = this.cfg, t = r.tEnd;
    const loud = r.db >= c.floorDb + c.gateDb, clear = r.raw && r.raw.clarity >= c.clarityMin;
    r.gate = !loud ? 'quiet' : !clear ? 'unclear' : 'voiced';
    r.voiced = r.gate === 'voiced';
    if (!r.voiced) {
      if (this.lastVoiced < 0 || t - this.lastVoiced > c.holdMs / 1000) { this.reset(); return this.empty(r); }
      r.held = true;
      return this.out(r, t);
    }
    if (this.lastVoiced < 0) this.phrase = { onset: onset != null && t - onset < .6 && t >= onset ? onset : null, locked: false };
    this.lastVoiced = t;

    // median
    const m = r.raw.midi;
    this.meds.push(m);
    while (this.meds.length > Math.max(1, c.median)) this.meds.shift();
    r.median = median(this.meds);

    // octave guard
    const v = r.median;
    if (this.acc == null) this.acc = v;
    else {
      const d = Math.abs(v - this.acc), oct = Math.abs(d - 12) < 1 || Math.abs(d - 24) < 1;
      if (oct && c.octaveMs > 0) {
        if (!this.pendSince) this.pendSince = t;
        if (t - this.pendSince >= c.octaveMs / 1000) { this.acc = v; this.pendSince = 0; } else r.octaveHeld = true;
      } else { this.acc = v; this.pendSince = 0; }
    }
    r.guarded = this.acc;

    // smoothing
    const x = this.acc, dt = this.sm == null ? 0 : Math.max(1e-4, t - this.lastT);
    if (this.sm == null || c.smooth === 'none' || (c.snapSt > 0 && Math.abs(x - this.sm) > c.snapSt)) { this.sm = x; this.dxs = 0; }
    else if (c.smooth === 'ema') this.sm += (x - this.sm) * (1 - Math.exp(-dt / (c.emaMs / 1000)));
    else {
      const a = cut => 1 / (1 + 1 / (2 * Math.PI * cut * dt));
      this.dxs += a(1) * ((x - this.sm) / dt - this.dxs);
      this.sm += a(c.euroMin + c.euroBeta * Math.abs(this.dxs)) * (x - this.sm);
    }
    this.lastT = t;

    // steadiness on the current note
    this.hist.push([t, x]);
    while (this.hist.length && this.hist[0][0] < t - SIGMA_S) this.hist.shift();
    return this.out(r, t);
  }

  out(r, t) {
    const c = this.cfg, s = this.sm;
    r.smooth = s;
    const notes = c.notes && c.notes.length ? c.notes : null;
    let n = nearest(s, notes);
    if (this.note != null && n !== this.note && Math.abs(s - this.note) - Math.abs(s - n) < c.hysteresis / 100) n = this.note;
    if (n !== this.note) { this.note = n; this.tolSince = -1; this.hist = this.hist.slice(-1); this.locked = false; }
    r.note = n;
    r.cents = (s - n) * 100;
    r.inTol = Math.abs(r.cents) <= c.tolerance;
    if (!r.inTol) { this.tolSince = -1; this.locked = false; }
    else if (this.tolSince < 0) this.tolSince = t;
    const locked = r.inTol && t - this.tolSince >= c.lockMs / 1000 - 1e-6;
    if (locked && !this.locked) {
      r.lockAt = t;
      if (this.phrase && !this.phrase.locked) { this.phrase.locked = true; if (this.phrase.onset != null) r.lockLatency = t - this.phrase.onset; }
    }
    this.locked = r.locked = locked;
    r.noteMs = this.tolSince < 0 ? 0 : (t - this.tolSince) * 1000;
    r.onset = this.phrase?.onset ?? null;
    if (this.hist.length > 2) {
      let a = 0, b = 0;
      for (const [, y] of this.hist) { a += y; b += y * y; }
      const k = this.hist.length, mean = a / k;
      r.sigma = Math.sqrt(Math.max(0, b / k - mean * mean)) * 100;
    }
    return r;
  }

  empty(r) { r.smooth = r.note = null; r.locked = r.inTol = false; return r; }
}

/* raw midi from a detection (used by the analyser) */
export const toMidi = hz => hz > 0 ? hzToMidi(hz) : null;

function median(a) {
  const s = a.slice().sort((x, y) => x - y), k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}
