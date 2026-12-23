/* Arcane rules: the arcana as chords of G major, the bow (tension), figures, scoring (chips × mult × echo), songs,
   wishes and unlocks. Pure logic: no DOM, no audio; runs in Node too (globalThis.Arcane.rules). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.rules = (() => {
/* tones: pitch classes in semitones above G, root first, voiced close by the music */
const CARDS = {
  sun:     { num: 'I',  chord: 'G',  tones: [0, 4, 7, 2],  fam: 'rest', chips: 5 },
  lovers:  { num: 'V',  chord: 'D',  tones: [7, 11, 2, 9], fam: 'lean', chips: 10 },
  star:    { num: 'IV', chord: 'C',  tones: [5, 9, 0, 4],  fam: 'lift', chips: 10 },
  chariot: { num: 'ii', chord: 'Am', tones: [2, 5, 9, 0],  fam: 'lift', chips: 15 },
  moon:    { num: 'vi', chord: 'Em', tones: [9, 0, 4, 7],  fam: 'rest', chips: 15 }
};
const fam = id => CARDS[id]?.fam;
const ORDER = ['moon', 'star', 'chariot', 'lovers'];   // the hand's order along the bow; the Sun sits at its end

/* one laid card's step along the bow, from the chord before it: 'notch', 'none', or 'slack' with a reason */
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

/* figures, read backward from the gold slot, with their mult */
const FIGURES = [
  { id: 'landing', seq: ['lovers', 'sun'], num: 'V–I', mult: 2 },
  { id: 'amen', seq: ['star', 'sun'], num: 'IV–I', mult: 2 },
  { id: 'longway', seq: ['chariot', 'lovers', 'sun'], num: 'ii–V–I', mult: 3 }
];
/* eff: the four chords a phrase sounded (ghosts included). Repeats count once (ii–V–V–I is still the long way),
   but the Sun must arrive on the gold slot itself, not be held into it. */
function figures(eff) {
  if (eff[3] !== 'sun' || eff[2] === 'sun') return [];
  const seq = eff.filter((c, i) => i === 0 || c !== eff[i - 1]);
  return FIGURES.filter(f => f.seq.length <= seq.length && f.seq.every((c, i) => seq[seq.length - f.seq.length + i] === c));
}

/* brightness: 0 Plain, 1 Good, 2 Great, 3 Radiant */
const TIERS = ['plain', 'good', 'great', 'radiant'];
const tierOf = n => n >= 5 ? 3 : n >= 3 ? 2 : n >= 2 ? 1 : 0;

/* the echo: how often these four chords sounded in the last four phrases */
const ECHO = [1, .7, .4, .2];
const echoOf = (history, eff) => ECHO[Math.min(3, history.filter(h => h === eff.join()).length)];

/* an Arc's score: chips of the laid cards × (the best figure's mult + notches) × echo */
function score({ laid, eff, notches, echo }) {
  const chips = laid.reduce((a, c) => a + CARDS[c].chips, 0), figs = figures(eff);
  const fig = figs.slice().sort((a, b) => b.mult - a.mult || b.seq.length - a.seq.length)[0] || null;
  const fmult = fig ? fig.mult : 1, mult = fmult + notches;
  return { chips, fig, figs: figs.map(f => f.id), fmult, notches, mult, echo, tier: tierOf(notches), laid, total: Math.round(chips * mult * echo) };
}

/* a night is four songs of eight phrases; the score must reach each song's target */
const SONGS = [{ target: 300, bpm: 84 }, { target: 600, bpm: 86 }, { target: 900, bpm: 88 }, { target: 1200, bpm: 90 }];
const PHRASES = 8, HAND = 5;
/* the night's deck: about four of each unlocked card (more of each while there are few) */
const deckOf = cards => cards.flatMap(id => Array(Math.max(4, Math.ceil(10 / cards.length))).fill(id));

/* wishes: side goals with a bonus. {k:'fig', f} | {k:'tier', t} | {k:'has', c} | {k:'diff', n} */
function wishPool(cards) {
  const has = c => cards.includes(c), P = [{ k: 'fig', f: 'landing' }];
  if (has('star')) P.push({ k: 'fig', f: 'amen' }, { k: 'tier', t: 1 }, { k: 'has', c: 'star' }, { k: 'diff', n: 3 });
  if (has('chariot')) P.push({ k: 'fig', f: 'longway' }, { k: 'tier', t: 2 }, { k: 'has', c: 'chariot' });
  return P;
}
function wishesFor(cards, song, rnd = Math.random) {
  const P = wishPool(cards).sort(() => rnd() - .5), n = Math.min(P.length, song <= 2 ? 2 : 3);
  const bonus = Math.round(SONGS[song - 1].target * .15 / 10) * 10;
  return P.slice(0, n).map(w => ({ ...w, bonus, got: false, gotAt: 0 }));
}
function grants(w, A) {
  if (w.k === 'fig') return A.figs.includes(w.f);
  if (w.k === 'tier') return A.tier >= w.t;
  if (w.k === 'has') return A.laid.includes(w.c);
  if (w.k === 'diff') return new Set(A.laid).size >= w.n;
  return false;
}

/* unlocks, kept for every later night: what opens, and when (checked as each Arc lands; deck: this song's cards) */
const UNLOCKS = [
  { id: 'star', when: (s, A, deck) => s.landings >= 3 },
  { id: 'chariot', when: (s, A, deck) => deck.includes('star') && A.tier >= 1 }
];

/* the book's pages, and the card that opens each */
const PAGES = ['circle', 'score', 'bow', 'star', 'longway'];
const PAGE_CARD = { star: 'star', longway: 'chariot' };

return { CARDS, fam, ORDER, step, FIGURES, figures, TIERS, tierOf, ECHO, echoOf, score, SONGS, PHRASES, HAND, deckOf,
  wishPool, wishesFor, grants, UNLOCKS, PAGES, PAGE_CARD };
})();
