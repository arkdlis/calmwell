/* Arcane rules: the arcana as chords of G major, tension (candles), named Arcs (FIGURES), the two homes, chains of questions,
   scoring (chips × mult × echo), songs, wishes, unlocks, and what comes between songs: Minor Arcana, deck changes, enhancements,
   and Midnight's twists. Pure logic: no DOM, no audio; runs in Node too (globalThis.Arcane.rules). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.rules = (() => {
/* tones: pitch classes in semitones above G, root first, voiced close by the music;
   sev: the chord with a Seventh enhancement (its seventh; a ninth where the chord already has one); sus: a Suspended one's first half */
const CARDS = {
  sun:     { num: 'I',  chord: 'G',  tones: [0, 4, 7, 2],  sev: [0, 4, 7, 11], sus: [0, 5, 7, 2],  fam: 'home', chips: 5 },
  lovers:  { num: 'V',  chord: 'D',  tones: [7, 11, 2, 9], sev: [7, 11, 2, 0], sus: [7, 0, 2, 9],  fam: 'pull', chips: 10 },
  star:    { num: 'IV', chord: 'C',  tones: [5, 9, 0, 4],  sev: [5, 9, 4, 7],  sus: [5, 7, 0, 4],  fam: 'away', chips: 10 },
  chariot: { num: 'ii', chord: 'Am', tones: [2, 5, 9, 0],  sev: [2, 5, 0, 11], sus: [2, 7, 9, 0],  fam: 'away', chips: 15 },
  moon:    { num: 'vi', chord: 'Em', tones: [9, 0, 4, 7],  sev: [9, 0, 7, 2],  sus: [9, 2, 4, 7],  fam: 'home', chips: 10 },
  // the colour cards: off the usual paths, rare in the deck
  priestess: { num: 'iii',  chord: 'Bm', tones: [4, 7, 11, 2], sev: [4, 7, 2, 9],  sus: [4, 9, 11, 2], fam: 'colour', chips: 15 },
  hanged:    { num: 'iv',   chord: 'Cm', tones: [5, 8, 0, 2],  sev: [5, 8, 0, 3],  sus: [5, 10, 0, 2], fam: 'colour', chips: 15 },
  hermit:    { num: '♭VII', chord: 'F',  tones: [10, 2, 5, 0], sev: [10, 2, 5, 9], sus: [10, 0, 5, 7], fam: 'colour', chips: 15 }
};
const fam = id => CARDS[id]?.fam;
const ORDER = ['moon', 'star', 'chariot', 'lovers', 'priestess', 'hanged', 'hermit'];   // the hand's order: Home, Away, Pull, Colour; the Sun sits at its end
/* the steps along a colour card's own Arc, which add tension though no family rule would */
const PATHS = ['priestess>moon', 'star>hanged', 'hanged>hermit', 'hermit>star'];
/* two cards that never follow each other (a tritone apart) */
const clash = (a, b) => (a === 'priestess' && b === 'hermit') || (a === 'hermit' && b === 'priestess');

/* one laid card's step, from the chord before it: 'up' (+1 tension), 'none', or 'reset' with a reason */
function step(prev, cur) {
  if (!prev || cur === prev) return { k: 'none' };
  if (cur === 'sun') return { k: 'reset', why: 'early' };                         // coming home early
  if (prev === 'lovers' && fam(cur) === 'away') return { k: 'reset', why: 'back' };  // turning back
  if (prev === 'lovers' && cur === 'moon') return { k: 'none' };                   // turns aside without letting go
  if (fam(prev) === 'home') return { k: 'up' };                                 // away from home
  if (PATHS.includes(prev + '>' + cur)) return { k: 'up' };                        // along a colour card's own Arc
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
  { id: 'rising', seq: ['star', 'lovers', 'moon'], num: 'IV–V–vi', mult: 3 },
  { id: 'veil', seq: ['priestess', 'moon', 'star', 'sun'], num: 'iii–vi–IV–I', mult: 4 },
  { id: 'deepsigh', seq: ['star', 'hanged', 'sun'], num: 'IV–iv–I', mult: 3 },
  { id: 'backdoor', seq: ['hanged', 'hermit', 'sun'], num: 'iv–♭VII–I', mult: 3 },
  { id: 'oldroad', seq: ['hermit', 'star', 'sun'], num: '♭VII–IV–I', mult: 3 }
];
/* the homes an Arc lands on; the Lovers on the gold slot asks a question instead */
const HOMES = ['sun', 'moon'];
const CADENCE = ['star', 'lovers', 'hanged', 'hermit'];   // chords that come home as a cadence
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

/* every full phrase the open cards can make without losing tension, coming from the Sun, for the book: landings on each home and
   questions, best first. open: {cards, moon, questions}. Basic scores: no quick start, question, Minor Arcanum, enhancement or repetition */
function phrasesFor(open) {
  const ids = ['sun', ...open.cards], out = { sun: [], moon: [], q: [] };
  const golds = ['sun', ...(open.moon ? ['moon'] : []), ...(open.questions ? ['lovers'] : [])];
  const walk = (p, t) => {
    const prev = p[p.length - 1] || 'sun';
    if (p.length < 3) {
      for (const c of ids) { const s = step(prev, c); if (s.k !== 'reset' && !(p.length && clash(prev, c))) walk([...p, c], t + (s.k === 'up' ? 1 : 0)); }
      return;
    }
    for (const g of golds) {
      if (clash(prev, g)) continue;
      const eff = [...p, g];
      if (g === 'lovers') out.q.push({ eff, tension: t, chips: eff.reduce((a, c) => a + CARDS[c].chips, 0) });
      else if (p[2] !== g) out[g].push(score({ laid: eff, eff, tension: t, echo: 1 }));
    }
  };
  walk([], 0);
  out.sun.sort((a, b) => b.total - a.total); out.moon.sort((a, b) => b.total - a.total); out.q.sort((a, b) => b.tension - a.tension || b.chips - a.chips);
  return out;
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
/* an Arc's score: points of the laid cards (chips; the whole chain's, bonuses included when given) × (the best named Arc's mult + tension
   + questions + quick (leaving the vamp early) + the Minor Arcana's mult) × echo × x (a Midnight twist). Returns the Minor Arcana that added mult as plus: [{id, v}] */
function score({ laid, eff, tension, echo, q = 0, quick = 0, chips, minors = [], x = 1 }) {
  if (chips == null) chips = laid.reduce((a, c) => a + CARDS[c].chips, 0);
  const figs = figures(eff), fig = figs.slice().sort((a, b) => b.mult - a.mult || b.seq.length - a.seq.length)[0] || null;
  const A = { laid, figs: figs.map(f => f.id), q, quick, dark: eff[3] === 'moon' };
  const plus = minors.map(id => ({ id, v: MINOR[id].mult ? MINOR[id].mult(A) : 0 })).filter(p => p.v);
  // unnamed: its own 1 only if IV, V, iv or ♭VII leads home (a cadence); the total power is never under 1
  const fmult = fig ? fig.mult : CADENCE.includes(eff[2]) || !(tension + q + quick) ? 1 : 0, mult = fmult + tension + Q_MULT * q + quick + plus.reduce((a, p) => a + p.v, 0);
  return { ...A, chips, fig, fmult, tension, mult, echo, x, plus, tier: tierOf(tension), home: eff[3], total: Math.round(chips * mult * echo * x) };
}
/* one laid card's points as its slot locks: its own, Gilded, and the Wands. fresh: not in the last phrase. Returns [{id, v}], id null for its own */
function cardPoints(c, enh, minors, fresh) {
  const out = [{ id: null, v: CARDS[c].chips }];
  if (enh === 'gild') out.push({ id: 'gild', v: GILD });
  for (const id of minors) { const v = MINOR[id].card ? MINOR[id].card(c, fresh) : 0; if (v) out.push({ id, v }); }
  return out;
}

/* a game is an endless row of songs of six phrases, each with a target to reach. The first target follows what was open when the
   game began (strong play, with a wish or two, reaches it in about four phrases); each song after it asks GROWTH times more */
const PHRASES = 6, HAND = 6, GROWTH = 1.25;
const BASE = { star: 200, chariot: 300, questions: 400, moon: 300, priestess: 40, hanged: 30, hermit: 30 };
const baseOf = open => open.reduce((a, id) => a + (BASE[id] || 0), 400);   // 400: more than two phrases can reach, so the three Landings that open the Star fit in the first song
const targetOf = (song, base, twist) => Math.round(base * Math.pow(GROWTH, song - 1) * (twist === 'nolovers' ? .4 : 1) / 10) * 10;   // without the Lovers phrases are worth half, and no question can be asked
const bpmOf = song => Math.min(92, 82 + 2 * song);
const MIDNIGHT = 4, isMidnight = song => song % MIDNIGHT === 0;   // every fourth song
/* the vamp: after a phrase the band waits on its chord, at most VAMP bars; it can be left at once or after two bars.
   quickOf: the power for leaving it early, by the bars waited */
const VAMP = 4, quickOf = (waited, max) => waited === 0 ? 2 : waited < max ? 1 : 0;
/* the game's deck: about four of each unlocked card (more of each while there are few) and two of each colour card; each card {id, enh} */
const COLOUR = 2, perCard = n => Math.max(4, Math.ceil(10 / n));
const copies = (id, cards) => fam(id) === 'colour' ? COLOUR : perCard(cards.filter(c => fam(c) !== 'colour').length);
const deckOf = cards => cards.flatMap(id => Array(copies(id, cards)).fill(0).map(() => ({ id, enh: null })));
/* new cards join a running game's deck: each comes with as many copies as a new game would give it, and the older cards are
   trimmed to that too, keeping what rewards added or took (added: {id: n}). Only plain copies go. Changes deck in place */
function joinDeck(deck, cards, added = {}) {
  const fresh = cards.filter(id => !deck.some(c => c.id === id));
  if (!fresh.length) return;
  for (const id of cards) {
    const per = copies(id, cards), want = per + (added[id] || 0);
    if (fresh.includes(id)) { for (let i = 0; i < per; i++) deck.push({ id, enh: null }); continue; }
    for (let n = deck.filter(c => c.id === id).length; n > want; n--) {
      const j = deck.findIndex(c => c.id === id && !c.enh);
      if (j < 0) break;
      deck.splice(j, 1);
    }
  }
}

/* enhancements: they sit on one card in the game's deck. Seventh and Suspended +1 tension when laid, Gilded +15 points */
const ENH = ['sev', 'sus', 'gild'], GILD = 15;
const enhTension = e => e === 'sev' || e === 'sus' ? 1 : 0;

/* the Minor Arcana: charms held for the rest of the game, up to five. Cups add mult (mult(A)), Wands add points to each laid card
   (card(c, fresh)), Swords bend a rule, Pentacles the hand and deck (the game reads those by id). need: what must be open */
const count = (A, c) => A.laid.filter(x => x === c).length;
const MINORS = [
  { id: 'cups2', suit: 'cups', need: [], mult: A => A.figs.includes('landing') ? 2 : 0 },
  { id: 'cups6', suit: 'cups', need: ['star'], mult: A => A.figs.includes('amen') ? 3 : 0 },
  { id: 'cupsQ', suit: 'cups', need: ['moon'], mult: A => count(A, 'moon') },
  { id: 'cups7', suit: 'cups', need: ['questions'], mult: A => A.q },
  { id: 'wands2', suit: 'wands', need: [], card: c => c === 'lovers' ? 5 : 0 },
  { id: 'wandsA', suit: 'wands', need: ['star'], card: c => c === 'star' ? 10 : 0 },
  { id: 'wandsN', suit: 'wands', need: ['chariot'], card: c => c === 'chariot' ? 10 : 0 },
  { id: 'wands3', suit: 'wands', need: ['star'], card: (c, fresh) => fresh ? 5 : 0 },
  { id: 'swordsP', suit: 'swords', need: ['star'] },        // the first echo of each song is no echo
  { id: 'swords8', suit: 'swords', need: ['questions'] },   // chains may run five phrases
  { id: 'swords4', suit: 'swords', need: ['star'] },                // a reset keeps half the candles lit
  { id: 'pentA', suit: 'pentacles', need: [] },             // +1 card in hand
  { id: 'pent2', suit: 'pentacles', need: [] },             // once a song, shuffle the hand back and draw again
  { id: 'pent9', suit: 'pentacles', need: [] }              // draw a card when an Arc lands (up to two more than the hand)
];
const MINOR = Object.fromEntries(MINORS.map(m => [m.id, m]));
const MINOR_MAX = 5;

/* the rewards between songs: one of three. A Minor Arcanum (two while enhancements are closed), a deck change (two of a card
   added, or two taken out while at least two stay), and an enhancement on a plain card. extra: more to choose from, for phrases
   left unused. deck: [{id, enh}]; held: Minor Arcana ids */
function rewardsFor(open, deck, held, extra = 0, rnd = Math.random) {
  const pick = a => a[rnd() * a.length | 0], has = c => open.includes(c);
  const pool = MINORS.filter(m => !held.includes(m.id) && m.need.every(has)).map(m => m.id).sort(() => rnd() - .5);
  const n = id => deck.filter(c => c.id === id).length, ids = [...new Set(deck.map(c => c.id))];
  const base = has('enhancements') ? 1 : 2, out = pool.slice(0, base + extra).map(id => ({ k: 'minor', id }));
  const outs = ids.filter(id => n(id) >= 4);
  out.push(outs.length && rnd() < .4 ? { k: 'out', id: pick(outs) } : { k: 'add', id: pick(ids) });
  if (has('enhancements')) { const plain = [...new Set(deck.filter(c => !c.enh).map(c => c.id))]; if (plain.length) out.push({ k: 'enh', id: pick(plain), e: pick(ENH) }); }
  return out;
}

/* Midnight: every fourth song carries one twist, drawn from those open */
function twistsFor(open) {
  const T = ['short', 'small'];
  if (open.includes('moon')) T.push('moon2');
  if (open.includes('moon') && open.includes('star')) T.push('nolovers');
  return T;
}

/* wishes: side goals with a bonus. {k:'fig', f} | {k:'tier', t} | {k:'has', c} | {k:'diff', n} | {k:'chain', q}
   open: the cards and rules of this song. Whole-phrase figures (the Wheel, the old song) are rare. */
function wishPool(open) {
  const has = c => open.includes(c), P = has('lovers') ? [{ k: 'fig', f: 'landing' }] : [];
  if (has('star')) P.push({ k: 'fig', f: 'amen' }, { k: 'tier', t: 1 }, { k: 'has', c: 'star' }, { k: 'diff', n: 3 });
  if (has('chariot')) P.push({ k: 'fig', f: 'longway' }, { k: 'tier', t: 2 }, { k: 'has', c: 'chariot' });
  if (has('questions')) P.push({ k: 'chain', q: 1 }, { k: 'tier', t: 3 });
  if (has('moon')) P.push({ k: 'fig', f: 'falsedoor' }, { k: 'has', c: 'moon' }, { k: 'diff', n: 4 },
    ...(has('chariot') ? [{ k: 'fig', f: 'moonamen' }] : []), ...(has('star') ? [{ k: 'fig', f: 'rising' }] : []));
  if (has('moon') && has('star') && has('chariot')) P.push(Math.random() < .5 ? { k: 'fig', f: 'wheel' } : { k: 'fig', f: 'oldsong' });
  if (has('priestess')) P.push({ k: 'fig', f: 'veil' }, { k: 'has', c: 'priestess' });
  if (has('hanged')) P.push({ k: 'fig', f: 'deepsigh' }, { k: 'fig', f: 'backdoor' }, { k: 'has', c: 'hanged' });
  if (has('hermit')) P.push({ k: 'fig', f: 'oldroad' }, { k: 'has', c: 'hermit' });
  return P.filter(w => w.k === 'fig' ? FIGURES.find(f => f.id === w.f).seq.every(c => c === 'sun' || has(c)) : w.k !== 'chain' || has('lovers'));   // Midnight may take the Lovers out
}
function wishesFor(open, song, target, rnd = Math.random) {
  const P = wishPool(open).sort(() => rnd() - .5), n = Math.min(P.length, song <= 2 ? 2 : 3);
  const bonus = Math.round(target * .15 / 10) * 10;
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

/* unlocks, kept for every later game: what opens (a card, or a rule), and when. The first songs teach the cards alone (the Star, the
   Chariot); rewards, questions, the Moon and Midnight follow, one at a time. Checked as each Arc lands (ev 'arc', A the Arc) and as a
   song is finished (ev 'song', after s.songs, every song ever finished, counts it); open: this song's cards and rules */
const UNLOCKS = [
  { id: 'star', card: true, when: (s, ev, A, open) => ev === 'arc' && s.landings >= 3 },
  { id: 'chariot', card: true, when: (s, ev, A, open) => ev === 'arc' && open.includes('star') && A.tier >= 1 },
  { id: 'rewards', when: (s, ev) => ev === 'song' && s.songs >= 2 },
  { id: 'questions', when: (s, ev, A, open) => ev === 'arc' && open.includes('rewards') && open.includes('chariot') && A.tier >= 2 },
  { id: 'enhancements', when: (s, ev, A, open) => ev === 'arc' && open.includes('rewards') && A.q >= 1 },
  { id: 'moon', card: true, when: (s, ev) => ev === 'song' && s.songs >= 6 },
  { id: 'midnight', when: (s, ev) => ev === 'song' && s.songs >= 10 },
  // the colour cards, one at a time: each needs the one before it in the song just finished, so a long record can't open all at once
  { id: 'priestess', card: true, when: (s, ev, A, open) => ev === 'song' && s.songs >= 12 && open.includes('moon') && open.includes('star') },
  { id: 'hanged', card: true, when: (s, ev, A, open) => ev === 'song' && s.songs >= 14 && open.includes('priestess') },
  { id: 'hermit', card: true, when: (s, ev, A, open) => ev === 'song' && s.songs >= 16 && open.includes('hanged') }
];

/* the book's pages, and what opens each */
const PAGES = ['circle', 'vamp', 'score', 'tension', 'star', 'longway', 'question', 'moon', 'minor', 'enh', 'midnight', 'colour'];
const PAGE_OPEN = { star: 'star', longway: 'chariot', question: 'questions', moon: 'moon', minor: 'rewards', enh: 'enhancements', midnight: 'midnight', colour: 'priestess' };

return { CARDS, fam, ORDER, clash, step, FIGURES, HOMES, goldOf, figures, phrasesFor, TIERS, tierOf, CANDLES, ECHO, echoOf, Q_MULT, CHAIN_MAX, score, cardPoints, baseOf, targetOf, bpmOf, isMidnight, VAMP, quickOf,
  PHRASES, HAND, perCard, deckOf, joinDeck, ENH, GILD, enhTension, MINORS, MINOR, MINOR_MAX, rewardsFor, twistsFor, wishPool, wishesFor, grants, UNLOCKS, PAGES, PAGE_OPEN };
})();
