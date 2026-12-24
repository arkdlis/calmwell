/* The pitch engine without Web Audio: feed it blocks of samples with push() (from the microphone, a test signal,
   or an array in a test), and every `hop` samples it analyses the last `win` samples and returns a reading.

   const a = new Analyser(sampleRate, config);
   a.push(samples, endFrame)   -> readings made by this block (usually zero or one). endFrame: the sample clock
                                  index just after the block's last sample (an AudioWorklet's currentFrame + length).
   a.configure(patch)          changes config keys (or change a.cfg directly: it is the object passed in, filled
                               with defaults, so a page can share it); a new window size restarts the buffer.
   a.reset()                   forgets the signal and the tracker state.

   A reading: {t, tEnd, db, raw: {hz, midi, clarity} | null, procMs} plus the tracker's stages (see tracker.js).
   t is the middle of the window (when the sound was made, roughly), tEnd its end (when the reading exists).
   The analyser also marks sound onsets sample by sample (the first sample over the gate after a quiet gap),
   so the tracker can measure how long a note takes to lock after the sound starts. */

import { PitchDetector } from './pitch.js';
import { Tracker, TRACK_DEFAULTS, toMidi } from './tracker.js';

export const DEFAULTS = {
  method: 'mpm', win: 2048, hop: 256, minHz: 60, maxHz: 1500, mpmK: .9, yinThr: .15,
  ...TRACK_DEFAULTS
};

const QUIET_GAP_S = .12;

export class Analyser {
  constructor(sampleRate, cfg = {}) {
    this.sr = sampleRate;
    this.cfg = Object.assign(cfg, { ...DEFAULTS, ...cfg });
    this.det = new PitchDetector();
    this.tracker = new Tracker(this.cfg);
    this.setup();
  }

  setup() {
    const { win } = this.cfg;
    this.ring = new Float32Array(win); this.frame = new Float32Array(win);
    this.w = 0; this.filled = 0; this.since = 0;
    this.lastLoud = -1e9; this.onset = null;
  }

  configure(patch) { Object.assign(this.cfg, patch); }

  reset() { this.setup(); this.tracker.reset(); }

  push(chunk, endFrame) {
    const { win, hop, floorDb, gateDb } = this.cfg, out = [];
    if (win !== this.ring.length) this.setup();
    const amp = 10 ** ((floorDb + gateDb) / 20) * Math.SQRT2, gap = QUIET_GAP_S * this.sr;
    let f = endFrame - chunk.length;
    for (let i = 0; i < chunk.length; i++, f++) {
      const s = chunk[i];
      this.ring[this.w] = s; this.w = (this.w + 1) % win;
      if (this.filled < win) this.filled++;
      if (s > amp || s < -amp) { if (f - this.lastLoud > gap) this.onset = f / this.sr; this.lastLoud = f; }
      if (++this.since >= hop && this.filled === win) { this.since = 0; out.push(this.analyse(f + 1)); }
    }
    return out;
  }

  analyse(end) {
    const { ring, frame, w, sr, cfg } = this, win = cfg.win;
    frame.set(ring.subarray(w), 0); frame.set(ring.subarray(0, w), win - w);
    let ss = 0;
    for (let i = 0; i < win; i++) ss += frame[i] * frame[i];
    const rms = Math.sqrt(ss / win);
    const t0 = performance.now();
    const d = this.det.detect(frame, sr, cfg);
    const procMs = performance.now() - t0;
    const r = {
      t: (end - win / 2) / sr, tEnd: end / sr, rms, db: 20 * Math.log10(rms + 1e-9),
      raw: d.hz ? { hz: d.hz, midi: toMidi(d.hz), clarity: d.clarity } : null, clarity: d.clarity, lag: d.lag, procMs
    };
    return this.tracker.step(r, this.onset);
  }
}
