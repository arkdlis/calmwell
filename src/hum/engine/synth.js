/* Test signals: the same voices for the offline bench (arrays) and the live test source (Web Audio, live.js).
   A voice is a list of harmonic amplitudes (the first is the fundamental) and an amount of breath noise. */

export const VOICES = {
  sine: { label: 'Sine', harm: [1] },
  whistle: { label: 'Whistle', harm: [1, .03, .01], breath: .06 },
  hum: { label: 'Hum', harm: [1, .5, .25, .12, .06, .03] },
  ah: { label: 'Sung "ah" (strong 2nd)', harm: [.55, 1, .7, .5, .4, .3, .2, .15, .1], breath: .02 },
  thin: { label: 'Weak fundamental', harm: [.12, 1, .85, .6, .35, .25, .15] }
};

/* a seeded random, so bench runs repeat */
export function rng(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* pitch: a MIDI number or a function of time (seconds from the start of the tone) giving one.
   start: seconds of silence first. noise: white noise amplitude over everything (the room). */
export function synth({ sr = 48000, dur = 1, start = 0, pitch = 57, voice = 'hum', amp = .3, vibCents = 0, vibHz = 5.5,
  noise = 0, attack = .015, seed = 1 } = {}) {
  const v = VOICES[voice] || VOICES.sine, n = Math.round((start + dur) * sr), out = new Float32Array(n), rand = rng(seed);
  const norm = v.harm.reduce((a, b) => a + b, 0), phases = v.harm.map(() => rand() * 2 * Math.PI);
  const pf = typeof pitch === 'function' ? pitch : () => pitch;
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    let s = noise * (rand() * 2 - 1);
    const t = i / sr - start;
    if (t >= 0) {
      const m = pf(t) + (vibCents / 100) * Math.sin(2 * Math.PI * vibHz * t), f = 440 * 2 ** ((m - 69) / 12);
      ph += 2 * Math.PI * f / sr;
      let y = 0;
      for (let h = 0; h < v.harm.length; h++) if ((h + 1) * f < sr / 2) y += v.harm[h] * Math.sin((h + 1) * ph + phases[h]);
      lp += .3 * ((rand() * 2 - 1) - lp);
      y = y / norm + (v.breath || 0) * lp * 3;
      s += amp * Math.min(1, t / attack) * y;
    }
    out[i] = s;
  }
  return out;
}
