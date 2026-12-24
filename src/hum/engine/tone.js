/* Reference tones: a soft, round note the player matches. tone() returns {stop(), end} (end: context time the
   sound is over, Infinity while it holds); dur Infinity holds it until stop(), as a drone. */

import { midiToHz } from './notes.js';

const HARM = [[1, 1], [2, .3], [3, .12], [4, .05]];

export function tone(ac, dest, midi, { dur = 1.2, level = .07, attack = .04, release = .35 } = {}) {
  const t = ac.currentTime + .02, g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + attack);
  g.connect(dest);
  const forever = !Number.isFinite(dur), until = forever ? t + 3600 : t + dur + release;
  const oscs = Calmwell.audio.partials(ac, midiToHz(midi), HARM, g, t, until, 0);
  const v = { end: forever ? Infinity : until };
  if (!forever) g.gain.setTargetAtTime(0, t + dur, release / 4);
  v.stop = () => {
    const n = ac.currentTime;
    g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .05);
    for (const o of oscs) try { o.stop(n + .4); } catch (e) {}
    v.end = Math.min(v.end, n + .3);
  };
  return v;
}
