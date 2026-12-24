/* One attempt at a target note: no timing, only "did you find it, and how well". The pitch has to stay within
   tolerance for holdMs; short slips (under graceMs) don't restart the hold. fold: any octave counts.

   const a = new TargetTrial({note, tolerance, holdMs, fold}); a.start(t);   // t on the sample clock
   a.feed(reading) -> {cents (or null), inTol, progress (0-1), result (once, when hit)}
   result: {note, sung (the note actually sung, with its octave), findMs (from start), fromSoundMs (from the
   first voiced frame), mean and sigma (cents over the hold)} */

import { centsOff } from './notes.js';

export class TargetTrial {
  constructor({ note, tolerance = 50, holdMs = 600, fold = false, graceMs = 120 }) {
    Object.assign(this, { note, tolerance, holdMs, fold, graceMs });
    this.t0 = null; this.firstSound = null; this.holdStart = null; this.lastIn = 0; this.samples = []; this.result = null;
  }

  start(t) { this.t0 = t; this.firstSound = null; this.holdStart = null; this.samples = []; this.result = null; }

  feed(r) {
    if (this.result || this.t0 == null) return { cents: null, inTol: false, progress: this.result ? 1 : 0 };
    const t = r.tEnd;
    if (r.voiced && this.firstSound == null && t >= this.t0) this.firstSound = t;
    const cents = r.smooth == null ? null : centsOff(r.smooth, this.note, this.fold);
    const inTol = cents != null && Math.abs(cents) <= this.tolerance;
    if (inTol && t >= this.t0) {
      if (this.holdStart == null) this.holdStart = t;
      this.lastIn = t; this.samples.push(cents);
    } else if (this.holdStart != null && t - this.lastIn > this.graceMs / 1000) { this.holdStart = null; this.samples = []; }
    const progress = this.holdStart == null ? 0 : Math.min(1, (t - this.holdStart) * 1000 / this.holdMs);
    let result;
    if (progress >= 1) {
      const k = this.samples.length, mean = this.samples.reduce((a, b) => a + b, 0) / k;
      const sigma = Math.sqrt(this.samples.reduce((a, b) => a + (b - mean) ** 2, 0) / k);
      result = this.result = {
        note: this.note, sung: r.note, findMs: (this.holdStart - this.t0) * 1000,
        fromSoundMs: this.firstSound == null ? NaN : (this.holdStart - this.firstSound) * 1000, mean, sigma
      };
    }
    return { cents, inTol, progress, result };
  }
}
