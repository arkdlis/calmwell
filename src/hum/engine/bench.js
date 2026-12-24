/* Offline benchmarks: run the whole engine (detector and tracker, with a given config) on synthetic voices,
   with no microphone or audio device involved, so the numbers are the engine's own.

   precision(cfg, opts) -> one row per voice: errors in cents against the true pitch, gross (octave) error rates
                           before and after the tracker, frames gated out, and CPU time per frame.
   latency(cfg, opts)   -> ms from a sound's onset to a locked note, and from a jump between notes to the lock on
                           the new one. Device latency (microphone, OS) comes on top of these. */

import { Analyser } from './analyser.js';
import { synth, VOICES } from './synth.js';

const CHUNK = 128;

/* the noise floor is set from the added noise, as the live room measurement would */
function run(cfg, x, sr, noise = 0) {
  const floorDb = noise ? 20 * Math.log10(noise / Math.sqrt(3)) : -90;
  const a = new Analyser(sr, { ...cfg, notes: null, floorDb }), out = [];
  for (let i = 0; i < x.length; i += CHUNK) {
    const c = x.subarray(i, Math.min(x.length, i + CHUNK));
    out.push(...a.push(c, i + c.length));
  }
  return out;
}

const pct = (a, q) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
const noiseAmp = (snr, amp) => snr == null ? 0 : amp * 10 ** (-snr / 20);

/* opts: voices (ids), from, to, step (MIDI), snr (dB, null for none), vibCents, sr */
export function precision(cfg, { voices = Object.keys(VOICES), from = 40, to = 84, step = 1, snr = null, vibCents = 0, sr = 48000 } = {}) {
  const amp = .3, rows = [];
  for (const voice of voices) {
    const rawErr = [], outErr = [];
    let frames = 0, gross = 0, grossOut = 0, gated = 0, proc = 0, seed = 7;
    for (let p = from; p <= to; p += step) {
      const x = synth({ sr, dur: .5, pitch: p, voice, amp, vibCents, noise: noiseAmp(snr, amp), seed: seed++ });
      for (const r of run(cfg, x, sr, noiseAmp(snr, amp))) {
        if (r.tEnd < .2) continue;
        frames++; proc += r.procMs;
        if (r.gate !== 'voiced') gated++;
        if (r.raw) { const e = (r.raw.midi - p) * 100; if (Math.abs(e) > 300) gross++; else if (!vibCents) rawErr.push(Math.abs(e)); }
        if (r.smooth != null) { const e = (r.smooth - p) * 100; if (Math.abs(e) > 300) grossOut++; else if (!vibCents) outErr.push(Math.abs(e)); }
      }
    }
    rows.push({ voice, label: VOICES[voice].label, frames,
      rawMedian: pct(rawErr, .5), rawP95: pct(rawErr, .95), outMedian: pct(outErr, .5),
      grossRaw: gross / frames, grossOut: grossOut / frames, gated: gated / frames, msPerFrame: proc / frames });
  }
  return rows;
}

/* opts: voice, pitch (MIDI), snr, sr. -> rows {name, voiced, match, lock, measured} in ms:
   voiced: the gate opens; match: first frame in tolerance of the right note; lock: held for lockMs;
   measured: the onset-to-lock time as the live engine measures it from its own onset mark.
   Steps jump +2, +5 and +12 semitones from pitch. */
export function latency(cfg, { voice = 'hum', pitch = 57, snr = 40, sr = 48000, vibCents = 0 } = {}) {
  const amp = .3, noise = noiseAmp(snr, amp), rows = [];
  const ms = (r, at) => r ? (r.tEnd - at) * 1000 : NaN;
  const start = .4, rs = run(cfg, synth({ sr, dur: .8, start, pitch, voice, amp, noise, vibCents }), sr, noise);
  const lock = rs.find(r => r.lockLatency != null);
  rows.push({ name: 'Onset', voiced: ms(rs.find(r => r.voiced), start), match: ms(rs.find(r => r.inTol && r.note === pitch), start),
    lock: ms(lock, start), measured: lock ? lock.lockLatency * 1000 : NaN });
  for (const d of [2, 5, 12]) {
    const at = .6, n = pitch + d, x = synth({ sr, dur: 1.3, pitch: t => t < at ? pitch : n, voice, amp, noise, vibCents });
    const rs = run(cfg, x, sr, noise).filter(r => r.tEnd >= at);
    rows.push({ name: 'Step +' + d, voiced: NaN, match: ms(rs.find(r => r.inTol && r.note === n), at), lock: ms(rs.find(r => r.locked && r.note === n), at), measured: NaN });
  }
  return rows;
}
