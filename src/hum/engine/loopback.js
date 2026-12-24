/* Round trip: plays short beeps from the speaker and times when the microphone hears them, on the context's
   sample clock. That is output latency + input latency (+ the air), the whole delay a game's own sound has.
   It also shows whether the game's sound leaks into the microphone: with echo cancellation on, the beep may
   not be heard at all.

   await loopback(live, {trials, hz}) -> {trials: [{ms, db} | null], median, output} with output the context's
   own claim (baseLatency + outputLatency, ms). Run in a quiet room, speaker on. */

export async function loopback(live, { trials = 5, hz = 1000, level = .3 } = {}) {
  const ac = live.ac, sr = ac.sampleRate, results = [];
  for (let k = 0; k < trials; k++) results.push(await once(live, ac, sr, hz, level));
  const ok = results.filter(Boolean).map(r => r.ms).sort((a, b) => a - b);
  return {
    trials: results,
    median: ok.length ? ok[ok.length >> 1] : NaN,
    output: ((ac.baseLatency || 0) + (ac.outputLatency || 0)) * 1000
  };
}

function once(live, ac, sr, hz, level) {
  return new Promise(resolve => {
    let noise = 0, t0 = 0, found = null, peak = 0;
    const off = live.onChunk((s, end) => {
      const startF = end - s.length;
      if (!t0) { for (const v of s) noise = Math.max(noise, Math.abs(v)); return; }
      const thr = Math.max(noise * 2.5, .004);
      for (let i = 0; i < s.length; i++) {
        const f = startF + i, a = Math.abs(s[i]);
        if (f < t0 * sr) continue;
        if (found == null && a > thr) found = f;
        if (found != null && f - found < sr * .1) peak = Math.max(peak, a);
      }
    });
    // 150 ms of the room first, then the beep, then up to 600 ms to hear it
    setTimeout(() => {
      t0 = ac.currentTime + .05;
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = hz;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(level, t0 + .002);
      g.gain.setValueAtTime(level, t0 + .1); g.gain.linearRampToValueAtTime(0, t0 + .11);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + .12);
      setTimeout(() => {
        off();
        resolve(found == null ? null : { ms: (found / sr - t0) * 1000, db: 20 * Math.log10(peak + 1e-9) });
      }, 700);
    }, 150);
  });
}
