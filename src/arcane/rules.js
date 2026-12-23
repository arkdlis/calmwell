/* Arcane rules: the arcana as chords of G major, tension (candles), named Arcs (FIGURES), the two homes, chains of questions,
   scoring (chips × mult × echo), songs, wishes and unlocks. Pure logic: no DOM, no audio; runs in Node too (globalThis.Arcane.rules). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.rules = (() => {
/* tones: pitch classes in semitones above G, root first, voiced close by the music */
const CARDS = {
  sun:     { num: 'I',  chord: 'G',  tones: [0, 4, 7, 2],  fam: 'home', chips: 5 },
  lovers:  { num: 'V',  chord: 'D',  tones: [7, 11, 2, 9], fam: 'pull', chips: 10 },
  star:    { num: 'IV', chord: 'C',  tones: [5, 9, 0, 4],  fam: 'away', chips: 10 },
  chariot: { num: 'ii', chord: 'Am', tones: [2, 5, 9, 0],  fam: 'away', chips: 15 },
  moon:    { num: 'vi', chord: 'Em', tones: [9, 0, 4, 7],  fam: 'home', chips: 15 }
};
const fam = id => CARDS[id]?.fam;
const ORDER = ['moon', 'star', 'chariot', 'lovers'];   // the hand's order: Home, Away, Pull; the Sun sits at its end

/* one laid card's step, from the chord before it: 'up' (+1 tension), 'none', or 'reset' with a reason */
function step(prev, cur) {
  if (!prev || cur === prev) return { k: 'none' };
  if (cur === 'sun') return { k: 'reset', why: 'early' };                         // coming home early
  if (prev === 'lovers' && fam(cur) === 'away') return { k: 'reset', why: 'back' };  // turning back
  if (prev === 'chariot' && cur === 'star') return { k: 'reset', why: 'back' };
  if (prev === 'lovers' && cur === 'moon') return { k: 'none' };                   // turns aside without letting go
  if (fam(prev) === 'home') return { k: 'up' };                                 // away from home
  if (fam(prev) === 'away' && cur === 'lovers') return { k: 'up' };
  if (prev === 'star' && cur === 'chariot') return { k: 'up' };
  return { k: 'none' };
}

/* named Arcs, read backward from the gold slot, with their mult; Moon Arcs land on the Moon */
const FIGURES = [
  { id: 'landing', seq: ['lovers', 'sun'], num: 'V–I', mult: 2 },
  { id: 'amen', seq: ['star', 'sun'], num: 'IV–I', mult: 2 },
  { id: 'longway', seq: ['chariot', 'lovers', 'sun'], num: 'ii–V–I', mult: 3 },
  { id: 'wheel', seq: ['moon', 'chariot', 'lovers', 'sun'], num: 'vi–ii–V–I', mult: 4 },
  { id: 'oldsong', seq: ['moon', 'star', 'lovers', 'sun'], num: 'vi–IV–V–I', mult: 4 },
  { id: 'falsedoor', seq: ['lovers', 'moon'], num: 'V–vi', mult: 2 },
  { id: 'moonamen', seq: ['chariot', 'moon'], num: 'ii–vi', mult: 2 },
  { id: 'rising', seq: ['star', 'lovers', 'moon'], num: 'IV–V–vi', mult: 3 }
];
/* the homes an Arc lands on; the Lovers on the gold slot asks a question instead */
const HOMES = ['sun', 'moon'];
/* what the gold slot makes of a phrase: 'sun' | 'moon' (an Arc), 'question', or null (unresolved).
   The home must arrive on the gold slot itself, not be held into it. open: what is unlocked ({moon, questions}) */
function goldOf(eff, laid, open) {
  const g = eff[3]; if (!laid) return null;
  if (g === 'sun' || (g === 'moon' && open.moon)) return eff[2] === g ? null : g;
  if (g === 'lovers' && open.questions) return 'question';
  return null;
}
/* eff: the four chords a phrase sounded (ghosts included). Repeats count once (ii–V–V–I is still the long way). */
function figures(eff) {
  if (!HOMES.includes(eff[3]) || eff[2] === eff[3]) return [];
  const seq = eff.filter((c, i) => i === 0 || c !== eff[i - 1]);
  return FIGURES.filter(f => f.seq.length <= seq.length && f.seq.every((c, i) => seq[seq.length - f.seq.length + i] === c));
}

/* an Arc's grade: 0 Plain, 1 Good, 2 Great, 3 Radiant */
const TIERS = ['plain', 'good', 'great', 'radiant'];
const tierOf = n => n >= 5 ? 3 : n >= 3 ? 2 : n >= 2 ? 1 : 0;
const CANDLES = 5;   // tension stops at five candles: a long chain tops out at Radiant

/* the echo: how often these four chords sounded in the last four phrases */
const ECHO = [1, .7, .4, .2];
const echoOf = (history, eff) => ECHO[Math.min(3, history.filter(h => h === eff.join()).length)];

/* chains: a question carries the phrase's points and tension into the next one; the answer pays +2 mult a question.
   At most four phrases (three questions and the answer); a fourth question in a row is unresolved. */
const Q_MULT = 2, CHAIN_MAX = 4;
/* an Arc's score: points of the laid cards (chips; the whole chain's) × (the best named Arc's mult + tension + questions) × echo */
function score({ laid, eff, tension, echo, q = 0 }) {
  const chips = laid.reduce((a, c) => a + CARDS[c].chips, 0), figs = figures(eff);
  const fig = figs.slice().sort((a, b) => b.mult - a.mult || b.seq.length - a.seq.length)[0] || null;
  const fmult = fig ? fig.mult : 1, mult = fmult + tension + Q_MULT * q;
  return { chips, fig, figs: figs.map(f => f.id), fmult, tension, q, mult, echo, tier: tierOf(tension), home: eff[3], dark: eff[3] === 'moon',
    laid, total: Math.round(chips * mult * echo) };
}

/* a night is four songs of eight phrases; the score must reach each song's target */
const SONGS = [{ target: 300, bpm: 84 }, { target: 600, bpm: 86 }, { target: 900, bpm: 88 }, { target: 1200, bpm: 90 }];
const PHRASES = 8, HAND = 5;
/* the night's deck: about four of each unlocked card (more of each while there are few) */
const deckOf = cards => cards.flatMap(id => Array(Math.max(4, Math.ceil(10 / cards.length))).fill(id));

/* wishes: side goals with a bonus. {k:'fig', f} | {k:'tier', t} | {k:'has', c} | {k:'diff', n} | {k:'chain', q}
   open: the cards and rules of this song. Whole-phrase figures (the Wheel, the old song) are rare. */
function wishPool(open) {
  const has = c => open.includes(c), P = [{ k: 'fig', f: 'landing' }];
  if (has('star')) P.push({ k: 'fig', f: 'amen' }, { k: 'tier', t: 1 }, { k: 'has', c: 'star' }, { k: 'diff', n: 3 });
  if (has('chariot')) P.push({ k: 'fig', f: 'longway' }, { k: 'tier', t: 2 }, { k: 'has', c: 'chariot' });
  if (has('questions')) P.push({ k: 'chain', q: 1 }, { k: 'tier', t: 3 });
  if (has('moon')) P.push({ k: 'fig', f: 'falsedoor' }, { k: 'has', c: 'moon' }, { k: 'diff', n: 4 },
    ...(has('chariot') ? [{ k: 'fig', f: 'moonamen' }] : []), ...(has('star') ? [{ k: 'fig', f: 'rising' }] : []));
  if (has('moon') && has('star') && has('chariot')) P.push(Math.random() < .5 ? { k: 'fig', f: 'wheel' } : { k: 'fig', f: 'oldsong' });
  return P;
}
function wishesFor(open, song, rnd = Math.random) {
  const P = wishPool(open).sort(() => rnd() - .5), n = Math.min(P.length, song <= 2 ? 2 : 3);
  const bonus = Math.round(SONGS[song - 1].target * .15 / 10) * 10;
  return P.slice(0, n).map(w => ({ ...w, bonus, got: false, gotAt: 0 }));
}
function grants(w, A) {
  if (w.k === 'fig') return A.figs.includes(w.f);
  if (w.k === 'tier') return A.tier >= w.t;
  if (w.k === 'has') return A.laid.includes(w.c);
  if (w.k === 'diff') return new Set(A.laid).size >= w.n;
  if (w.k === 'chain') return A.q >= w.q;
  return false;
}

/* unlocks, kept for every later night: what opens (a card, or a rule), and when. Checked as each Arc lands
   (ev 'arc', A the Arc) and when a night is finished (ev 'night'); open: this song's cards and rules */
const UNLOCKS = [
  { id: 'star', card: true, when: (s, ev, A, open) => ev === 'arc' && s.landings >= 3 },
  { id: 'chariot', card: true, when: (s, ev, A, open) => ev === 'arc' && open.includes('star') && A.tier >= 1 },
  { id: 'questions', when: (s, ev, A, open) => ev === 'arc' && open.includes('chariot') && A.tier >= 2 },
  { id: 'moon', card: true, when: (s, ev) => ev === 'night' }
];

/* the book's pages, and what opens each */
const PAGES = ['circle', 'score', 'tension', 'star', 'longway', 'question', 'moon'];
const PAGE_OPEN = { star: 'star', longway: 'chariot', question: 'questions', moon: 'moon' };

return { CARDS, fam, ORDER, step, FIGURES, HOMES, goldOf, figures, TIERS, tierOf, CANDLES, ECHO, echoOf, Q_MULT, CHAIN_MAX, score, SONGS, PHRASES, HAND, deckOf,
  wishPool, wishesFor, grants, UNLOCKS, PAGES, PAGE_OPEN };
})();
