/* Single-pitch detectors on one window of samples. Both find the period (lag) at which the signal best matches
   a shifted copy of itself, using an FFT for the correlation, and give a clarity: how periodic the sound is (0-1).

   mpm  McLeod pitch method: the normalized square difference function (NSDF) over the whole window; the first
        peak that reaches k × the highest peak. The usual pick for live tuners.
   yin  YIN: the cumulative mean normalized difference over a fixed integration window (the window minus the
        longest lag); the first dip under the threshold.

   detect(x, sampleRate, opts) -> {hz, clarity, lag}; hz is 0 when nothing periodic was found.
   After a call, .curve holds the detector's similarity curve by lag (MPM's NSDF, or 1 − YIN's difference),
   with .minLag, .maxLag and .line (the threshold drawn on it), for the debug view. */

import { fft, nextPow2 } from './fft.js';

export class PitchDetector {
  constructor() { this.n = 0; this.curve = new Float32Array(0); this.minLag = this.maxLag = 0; this.line = 0; }

  alloc(N) {
    if (N === this.n) return;
    this.n = N;
    const size = nextPow2(2 * N);
    this.re = new Float64Array(size); this.im = new Float64Array(size);
    this.re2 = new Float64Array(size); this.im2 = new Float64Array(size);
    this.x = new Float64Array(N); this.f = new Float64Array(N);
    this.curve = new Float32Array(N);
  }

  detect(input, sr, { method = 'mpm', minHz = 60, maxHz = 1500, mpmK = .9, yinThr = .15 } = {}) {
    const N = input.length;
    this.alloc(N);
    const x = this.x;
    let mean = 0;
    for (let i = 0; i < N; i++) mean += input[i];
    mean /= N;
    for (let i = 0; i < N; i++) x[i] = input[i] - mean;   // a microphone's DC offset would read as a very long period
    this.minLag = Math.max(2, Math.floor(sr / maxHz));
    this.maxLag = Math.min(Math.ceil(sr / minHz), N >> 1);
    this.curve.fill(0);
    return method === 'yin' ? this.yin(N, sr, yinThr) : this.mpm(N, sr, mpmK);
  }

  mpm(N, sr, k) {
    const { x, re, im, f: nsdf, curve, minLag, maxLag } = this, size = re.length;
    re.fill(0); im.fill(0);
    for (let i = 0; i < N; i++) re[i] = x[i];
    fft(re, im);
    for (let i = 0; i < size; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; }
    fft(re, im, true);                                    // re[τ] · size = Σ x[j] x[j+τ]
    let m = 0;
    for (let i = 0; i < N; i++) m += 2 * x[i] * x[i];
    for (let t = 0; t <= maxLag; t++) {
      if (t > 0) m -= x[t - 1] * x[t - 1] + x[N - t] * x[N - t];
      nsdf[t] = m > 1e-12 ? 2 * (re[t] / size) / m : 0;
      curve[t] = nsdf[t];
    }
    // key maxima: the highest point of each positive region after the first negative dip
    const keys = [];
    let t = 1;
    while (t < maxLag && nsdf[t] > 0) t++;
    let best = -1;
    for (; t < maxLag; t++) {
      if (nsdf[t] > 0) { if (t >= minLag && (best < 0 || nsdf[t] > nsdf[best])) best = t; }
      else if (best > 0) { keys.push(best); best = -1; }
    }
    if (best > 0 && best < maxLag - 1) keys.push(best);
    if (!keys.length) { this.line = 0; return { hz: 0, clarity: 0, lag: 0 }; }
    let top = 0;
    for (const i of keys) top = Math.max(top, nsdf[i]);
    this.line = k * top;
    const p = keys.find(i => nsdf[i] >= this.line);
    const [lag, val] = parabola(nsdf, p);
    return { hz: sr / lag, clarity: Math.min(1, val), lag };
  }

  yin(N, sr, thr) {
    const { x, re, im, re2, im2, f: cmnd, curve, minLag, maxLag } = this, size = re.length, W = N - maxLag;
    re.fill(0); im.fill(0); re2.fill(0); im2.fill(0);
    for (let i = 0; i < W; i++) re[i] = x[i];
    for (let i = 0; i < N; i++) re2[i] = x[i];
    fft(re, im); fft(re2, im2);
    for (let i = 0; i < size; i++) {                      // conj(A) · B
      const a = re[i], b = im[i], c = re2[i], d = im2[i];
      re[i] = a * c + b * d; im[i] = a * d - b * c;
    }
    fft(re, im, true);                                    // re[τ] · size = Σ_{j<W} x[j] x[j+τ]
    let e0 = 0;
    for (let i = 0; i < W; i++) e0 += x[i] * x[i];
    let et = e0, sum = 0;
    cmnd[0] = 1; curve[0] = 0;
    for (let t = 1; t <= maxLag; t++) {
      et += x[t + W - 1] * x[t + W - 1] - x[t - 1] * x[t - 1];
      const d = Math.max(0, e0 + et - 2 * re[t] / size);
      sum += d;
      cmnd[t] = sum > 1e-12 ? d * t / sum : 1;
      curve[t] = 1 - cmnd[t];
    }
    this.line = 1 - thr;
    if (e0 < 1e-10) return { hz: 0, clarity: 0, lag: 0 };
    let p = -1;
    for (let t = minLag; t < maxLag; t++) if (cmnd[t] < thr) { p = t; while (p + 1 < maxLag && cmnd[p + 1] < cmnd[p]) p++; break; }
    if (p < 0) { p = minLag; for (let t = minLag; t < maxLag; t++) if (cmnd[t] < cmnd[p]) p = t; }
    if (p <= minLag && cmnd[p] >= thr) return { hz: 0, clarity: 0, lag: 0 };
    const [lag, val] = parabola(cmnd, p);
    return { hz: sr / lag, clarity: Math.max(0, Math.min(1, 1 - val)), lag };
  }
}

/* the vertex of the parabola through a[i-1], a[i], a[i+1]: [position, value] */
function parabola(a, i) {
  const l = a[i - 1], c = a[i], r = a[i + 1];
  if (l === undefined || r === undefined) return [i, c];
  const den = l - 2 * c + r;
  if (Math.abs(den) < 1e-12) return [i, c];
  const d = Math.max(-1, Math.min(1, (l - r) / (2 * den)));
  return [i + d, c - (l - r) * d / 4];
}
