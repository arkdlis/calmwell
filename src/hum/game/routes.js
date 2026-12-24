/* The routes: where the mills stand (h: height within the player's range, 0 their low and 1 their high; at: metres along
   the route; side: 1 left, -1 right), how long each asks to be held (s) and how close in height the balloon must be (band, metres).
   Heights snap to D major pentatonic in the player's range, so every mill sits exactly at the note it rings. */

import { scaleNotes, nearest } from '../engine/notes.js';

export const FIXED = 6;    // routes 1 to 6 are made by hand, later ones from their number
const LEAD = 150;          // metres before the first mill

const row = (hs, { gap = 135, hold = 3, band = 7, sides } = {}) => ({
  band, mills: hs.map((h, i) => ({ h, at: LEAD + i * gap, hold, side: sides ? sides[i % sides.length] : i % 2 ? -1 : 1 })), len: LEAD + hs.length * gap + 90
});

const HOME = .36;
const MADE = [
  { mills: [], band: 7, len: 900 },
  row([HOME, HOME, HOME, HOME], { hold: 2.5, band: 8.5 }),
  row([HOME, .62, HOME, .62, HOME], { hold: 3 }),
  row([.2, .36, .52, .68, .84, .5], { hold: 2.8, gap: 125, band: 6.5 }),
  row([.36, .55, .28, .5], { hold: 7, gap: 170 }),
  { band: 7, len: 1010, mills: [
    ...[.2, .32, .44, .56, .68, .8].map((h, i) => ({ h, at: LEAD + i * 46, hold: .9, side: 1 })),
    ...[.8, .68, .56, .44, .32, .2].map((h, i) => ({ h, at: LEAD + 420 + i * 46, hold: .9, side: -1 }))] }
];

export const mul32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function open(n) {
  const rng = mul32(n * 7919), count = Math.min(10, n - 1), hs = [];
  let h = HOME;
  for (let i = 0; i < count; i++) { hs.push(h); const step = (.12 + rng() * .28) * (rng() < .5 ? -1 : 1); h += step; if (h < .12 || h > .88) h -= 2 * step; h = Math.min(.88, Math.max(.12, h)); }
  const r = row(hs, { gap: 130, band: Math.max(4.5, 6.5 - (n - 7) * .25) });
  for (const m of r.mills) { m.hold = 2.5 + rng() * 2.5; m.side = rng() < .5 ? 1 : -1; m.at += (rng() - .5) * 30; }
  return r;
}

/* metres above the valley floor for a place h in the range */
export const Y = h => 15 + 50 * h;

export function makeRoute(n, { lo, hi }) {
  const r = n <= FIXED ? MADE[n - 1] : open(n), notes = scaleNotes(2, 'pentatonic', lo, hi);
  const mills = r.mills.map((m, i) => {
    const midi = nearest(lo + m.h * (hi - lo), notes), h = (midi - lo) / (hi - lo);
    const great = i === r.mills.length - 1 && n !== 6;
    return { ...m, h, midi, y: Y(h), great, fill: 0, awake: false, glow: 0, spin: 0, angle: i * 1.3, passes: 0, passed: false };
  });
  return { n, len: r.len, band: r.band, mills };
}
