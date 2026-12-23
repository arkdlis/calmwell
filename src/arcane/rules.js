/* Arcane rules: the arcana as chords of G major, the bow (tension), figures, tiers, wishes and the nights.
   Pure logic: no DOM, no audio; runs in Node too (globalThis.Arcane.rules). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.rules = (() => {
/* tones: pitch classes in semitones above G, root first, voiced close by the music */
const CARDS = {
  sun:     { num: 'I',  chord: 'G',  tones: [0, 4, 7, 2],  fam: 'rest' },
  lovers:  { num: 'V',  chord: 'D',  tones: [7, 11, 2, 9], fam: 'lean' },
  star:    { num: 'IV', chord: 'C',  tones: [5, 9, 0, 4],  fam: 'lift' },
  chariot: { num: 'ii', chord: 'Am', tones: [2, 5, 9, 0],  fam: 'lift' },
  moon:    { num: 'vi', chord: 'Em', tones: [9, 0, 4, 7],  fam: 'rest' }
};
const fam = id => CARDS[id]?.fam;

/* one bar's step along the bow, from prev to cur, before the gold slot: 'notch', 'none', or 'slack' with a reason */
function step(prev, cur) {
  if (!prev || cur === prev) return { k: 'none' };
  if (cur === 'sun') return { k: 'slack', why: 'early' };                         // coming home early
  if (prev === 'lovers' && fam(cur) === 'lift') return { k: 'slack', why: 'back' };  // turning back
  if (prev === 'chariot' && cur === 'star') return { k: 'slack', why: 'back' };
  if (prev === 'lovers' && cur === 'moon') return { k: 'none' };                   // turns aside without letting go
  if (fam(prev) === 'rest') return { k: 'notch' };                                 // away from home
  if (fam(prev) === 'lift' && cur === 'lovers') return { k: 'notch' };
  if (prev === 'star' && cur === 'chariot') return { k: 'notch' };
  return { k: 'none' };
}

/* figures, read backward from the gold slot; `from` is the night they open */
const FIGURES = [
  { id: 'landing', seq: ['lovers', 'sun'], num: 'V–I', from: 1 },
  { id: 'amen', seq: ['star', 'sun'], num: 'IV–I', from: 2 },
  { id: 'longway', seq: ['chariot', 'lovers', 'sun'], num: 'ii–V–I', from: 4 }
];
/* eff: the four chords a phrase played (empty slots already resolved to the held chord). Repeats count once
   (ii–V–V–I is still the long way), but the Sun must arrive on the gold slot itself, not be held into it. */
function figures(eff) {
  if (eff[3] !== 'sun' || eff[2] === 'sun') return [];
  const seq = eff.filter((c, i) => i === 0 || c !== eff[i - 1]);
  return FIGURES.filter(f => f.seq.length <= seq.length && f.seq.every((c, i) => seq[seq.length - f.seq.length + i] === c)).map(f => f.id);
}

/* tiers: 0 Plain, 1 Good, 2 Great, 3 Radiant */
const TIERS = ['plain', 'good', 'great', 'radiant'];
const tierOf = n => n >= 5 ? 3 : n >= 3 ? 2 : n >= 2 ? 1 : 0;

/* a wish: {k:'fig', f} or {k:'tier', t}; n: how many times it must be granted */
function grants(wish, arc) {
  if (wish.k === 'fig') return arc.figs.includes(wish.f);
  if (wish.k === 'tier') return arc.tier >= wish.t;
  return false;
}

/* where the wonders stand in the court: scene objects they light (court.js indices) */
const WONDERS = {
  brazierL: { sc: [0] }, brazierC: { sc: [1] }, brazierR: { sc: [2] }, braziers: { sc: [0, 1, 2] },
  fountain: { sc: [3] }, obelisk: { sc: [4] }, urns: { sc: [5] }, lanterns: { sc: [6] }, statues: { sc: [7] }
};
const LIGHT = 8;   // light that wakes the next sleeping wonder
const NIGHTS = [
  { n: 1, id: 'first', bpm: 66, cards: ['lovers'], autoSun: 2,
    wonders: [{ w: 'brazierL', wish: { k: 'fig', f: 'landing' } }, { w: 'brazierC', wish: { k: 'fig', f: 'landing' } }, { w: 'brazierR', wish: { k: 'fig', f: 'landing' } }],
    pages: ['circle'] },
  { n: 2, id: 'two', bpm: 66, cards: ['lovers', 'star'],
    wonders: [{ w: 'fountain', wish: { k: 'fig', f: 'amen' } }, { w: 'obelisk', wish: { k: 'fig', f: 'landing' } }],
    pages: ['star'] },
  { n: 3, id: 'bow', bpm: 66, cards: ['lovers', 'star'], bow: true, light: true, stars: true,
    wonders: [{ w: 'urns', wish: { k: 'tier', t: 1 } }, { w: 'lanterns', wish: { k: 'fig', f: 'amen' } }, { w: 'obelisk', wish: { k: 'fig', f: 'landing' }, times: 2 }],
    pages: ['bow', 'light'] },
  { n: 4, id: 'long', bpm: 66, cards: ['lovers', 'star', 'chariot'], bow: true, light: true, stars: true,
    wonders: [{ w: 'statues', wish: { k: 'fig', f: 'longway' } }, { w: 'braziers', wish: { k: 'tier', t: 2 } }],
    pages: ['longway'] }
];
const PAGES = ['circle', 'star', 'bow', 'light', 'longway'];
const pageNight = p => NIGHTS.find(n => n.pages.includes(p)).n;

return { CARDS, fam, step, FIGURES, figures, TIERS, tierOf, grants, WONDERS, LIGHT, NIGHTS, PAGES, pageNight };
})();
