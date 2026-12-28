/* Arcane: the page. An endless row of songs, the circle and its locks, the vamp between phrases and Go, the dealt hand, scoring
   (chips × mult × echo) counted as the cards play, the progression strip, questions and chains, the Moon as a second home, wishes as
   bonuses, unlocks, Arcs and their names, what happens on the water (rings, lanterns), teaching and the book; between songs the rewards
   (Minor Arcana, deck changes, enhancements) while a bed plays, and Midnight's twist on every fourth song.
   Rules in rules.js, the band in music.js, the water in water.js, the sharp layer in overlay.js.
   Times: the music's clock (audio time); "heard" is that minus the output latency, and everything seen follows it.
   ?debug (or #debug) in the address: everything open from the first song, a bar of tools, window.__arcane; nothing is saved. */
(() => {
const $ = s => document.querySelector(s);
const R = Arcane.rules, M = Arcane.music, C = Arcane.water, O = Arcane.overlay;
const tr = Calmwell.i18n(Arcane.STRINGS);
const sayLine = Calmwell.line($('#line'), { html: true });
const say = (s, o) => sayLine(rich(s), o); say.clear = sayLine.clear; say.release = sayLine.release;
const DEBUG = /debug/.test(location.hash + location.search);
const save = Calmwell.load('arcane', { cards: null, rules: [], seen: [], landings: 0, minors: [], untold: [], howSeen: 0 });
save.minors ||= []; save.untold ||= []; save.arcs ||= save.landings ? ['landing'] : [];
if (!save.cards) save.cards = ['lovers'].concat(save.open >= 2 ? ['star'] : [], save.open >= 4 ? ['chariot'] : []);   // players of the tutorial nights keep their cards
delete save.open; delete save.done;
save.songs ??= (save.nights || 0) * 4;   // songs finished, ever: nights had four
delete save.nights; delete save.best;    // a night's best score; the record is now how far a game got: save.far {song, total}
if (DEBUG) { save.cards = ['lovers', 'star', 'chariot', 'moon', 'priestess', 'hanged', 'hermit']; save.rules = ['rewards', 'questions', 'enhancements', 'midnight']; save.songs = 40; save.landings = 9; save.howSeen = save.toldReady = save.toldTension = save.toldDeck = 1; save.untold = []; }
const store = () => { if (!DEBUG) Calmwell.save('arcane', save); };
if (save.seen.includes('bow') && !save.seen.includes('tension')) save.seen.push('tension');   // the bow's page is now Tension
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = x => x * x * (3 - 2 * x), TAU = Math.PI * 2;
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
const T0p = performance.now(), now = () => (performance.now() - T0p) / 1000;
const Hap = { on: true, lab: null, last: 0,
  ios: (() => { try { const i = document.createElement('input'); i.type = 'checkbox'; return !('vibrate' in navigator) && 'switch' in i; } catch (e) { return false; } })(),
  ok() { return matchMedia('(pointer:coarse)').matches && ('vibrate' in navigator || this.ios); },
  tap() { if (!this.lab) { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); l.appendChild(i); l.style.display = 'none'; document.body.appendChild(l); this.lab = l; } this.lab.click(); },
  go(p, soft) { if (!this.on) return; const t = performance.now(); if (soft && t - this.last < 80) return; this.last = t; try {
    if ('vibrate' in navigator) { navigator.vibrate(p); return; }
    if (this.ios) { const a = [].concat(p); let at = 0; for (let k = 0; k < a.length; k += 2) { k ? setTimeout(() => this.tap(), at) : this.tap(); at += a[k] + (a[k + 1] || 0); } }
  } catch (e) {} }
};
const cv = $('#gl'), ov = $('#ov'), g2 = ov.getContext('2d'), probe = $('#probe'), hud = $('#hud'), intro = $('#intro'), handEl = $('#hand'), endEl = $('#end');
const minorEl = $('#minors'), rewardEl = $('#reward');
const sheetEl = $('#songlog'), wishEl = $('#wishes'), nameEl = $('#arcName'), scoreEl = $('#score'), goEl = $('#cue'), stripEl = $('#strip');
Calmwell.menu($('#cog'), { app: 'arcane', hap: Hap, pixel: 'fine', onPixel: () => resize(), onToggle: v => v ? hold('menu') : release('menu') });
Calmwell.homeTitle($('#brand'));
const openBook = Calmwell.panel($('#bookB'), $('#book'), v => { if (v) { paintBook(); markSeen(); hold('book'); } else release('book'); });
if (!C.init(cv)) { $('#nogl').style.display = 'grid'; intro.remove(); cv.remove(); return; }

/* ---------- the game (an endless row of songs) and the song's state ---------- */
let game = null, N = null, playing = false, run = 0, waiting = false;   // waiting: a song's hand is dealt and the music waits for Ready
let slotEnh = [null, null, null, null], lastEff = null;
let slots, committed, phrase, chain, history, band, nextBand, lastTier, score, scoreShown, done, leftShown, wishes, hand, deck, discard, events;
let pops = [], lanterns = [], ripples = [], quarter = 0, famP = { home: 0, away: 0, pull: 0, colour: 0 }, nextAmb = 0, candN = 0, candPulse = 0, candFx = null, heldDisp = 0, finPending = null, finT = 0;
let flies = [], tally = null, scoreTo = 0, bump = 0, spent = 0, heldPow = 0, songLog = [], entry = null;   // points flying to the counter; an Arc being counted; the score counting up; songLog: the song phrase by phrase (and redraws), entry: the phrase being written
let said = {}, idle = 0, placedPhrase = false, flare = 0, lit = 0, litShown = 0, stripDirty = true, uid = 0;
/* where the music is: base, the bar of the current (or last) phrase's first slot; gold, the bar of the gold slot once it has locked, until
   the next phrase starts; phraseNo; cue: Go was pressed; quick: the power this phrase has for leaving the vamp early */
let base = 1, gold = 0, phraseNo = -1, cue = false, quick = 0, leadOut = 'fill';   // leadOut: how the drums lead into the next phrase
slots = [null, null, null, null]; committed = [null, null, null, null]; events = [];
const T = n => M.T0 + n * M.BAR;
const at = (t, fn) => events.push({ t, fn });

function reset() {
  slots = [null, null, null, null]; committed = [null, null, null, null]; base = 1; gold = 0; phraseNo = -1; cue = false; quick = 0;
  phrase = { eff: [], laid: [], tension: 0, chips: 0, bonus: {} }; chain = null; history = []; band = 0; nextBand = 0; lastTier = -1;
  slotEnh = [null, null, null, null]; lastEff = null;
  score = 0; scoreShown = 0; done = 0; leftShown = R.PHRASES;
  wishes = R.wishesFor(N.open, N.song, N.target);
  deck = shuffle(game.deck.filter(c => N.cards.includes(c.id)).map(c => ({ ...c }))); discard = []; hand = [];   // Midnight may leave the Lovers out
  for (let i = 0; i < N.hand; i++) draw(i);
  spent = 0; events = []; pops = []; lanterns = []; quarter = 0;
  candN = 0; candPulse = 0; candFx = null; heldDisp = 0; heldPow = 0; flies = []; tally = null; scoreTo = 0; bump = 0; finPending = null; finT = 0; idle = 0; placedPhrase = false; flare = 0; lit = 0; litShown = 0; stripDirty = true;
  songLog = []; entry = null; stripEl.innerHTML = '';
}

/* ---------- the deck and the hand: a played card is spent when its bar locks; after the gold bar (with a question, as
   the gold slot locks) the phrase's spent cards are replaced from the deck, so hand and circle together always hold the hand's size ---------- */
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
function draw(i = 0) {   // i: its place in a deal, for the cards to come in one after another
  if (!deck.length) { deck = shuffle(discard); discard = []; }
  if (deck.length) { const c = deck.pop(); hand.push({ id: c.id, enh: c.enh, k: ++uid, fresh: true, deal: i }); }
}
const back = (id, enh) => { if (id && id !== 'sun') hand.push({ id, enh, k: ++uid, fresh: true }); };
const holds = id => !!game?.held.includes(id);   // a Minor Arcanum held this game

/* ---------- the circle: which bar each slot plays next, and whether it can still take a card ---------- */
const vampMax = () => N?.twist === 'short' ? 2 : R.VAMP;
/* the bar the next phrase starts on, as things stand: at once after a question; with Go, the next bar it can (after no vamp, two bars,
   or the whole of it); without, when the vamp runs out. Bar 0 is the opening home bar, and the first phrase follows it */
function nextStart() {
  if (phraseNo < 0) return 1;
  const G = gold ?? base + 3, last = G + 1 + vampMax();
  if (gold == null ? slots[3] === 'lovers' && N.questions : chain) return G + 1;
  return cue ? [G + 1, G + 3, G + 5].find(c => c <= last && c >= M.bars().length) ?? last : last;
}
function nextOcc(s) { return gold == null && base + s >= M.bars().length ? base + s : nextStart() + s; }
const lockAt = s => T(nextOcc(s)) - 2 * M.SX;   // half a beat before its bar
const margin = () => .12 + (M.ac()?.outputLatency || 0);
const busy = s => { const c = committed[s]; return !!c && M.heard() < T(c.n + 1); };
/* the gold slot takes its next card even while the last one sounds, so a quick phrase or an answer can be laid whole */
const canPlace = s => s >= 0 && playing && !held() && (waiting || (s === 3 || !busy(s)) && lockAt(s) - M.heard() > margin());
/* where a tap lays any card, and where the arrow points: the next free slot in the order they play, the gold slot included; with every
   slot ahead taken, the next one to play (the card there goes back to the hand) */
function tapSlot() {
  const a = [0, 1, 2, 3].filter(canPlace).sort((x, y) => nextOcc(x) - nextOcc(y));
  return a.find(s => !slots[s]) ?? a[0] ?? -1;
}
/* a bar of the vamp: the band waits on the home that landed, or on the Sun; every other bar opens suspended, so it breathes */
function vampBar(n, voices) {
  const v = n - gold, landed = committed[3]?.eff, card = R.HOMES.includes(landed) && (landed !== 'moon' || N.moon) ? landed : 'sun';
  const leave = nextStart() === n + 1;
  if (v === 1) at(T(n), () => { if (!said.vamp) { said.vamp = 1; say(tr('say.vamp', { n: vampMax() })); } });
  at(T(n), () => { famP.home = .6; });
  return { card, h: Math.min(1, nextBand), tension: 0, end: leave ? leadOut : null, voices, s: -1, v, p: phraseNo, dark: card === 'moon', enh: v % 2 ? null : 'sus' };
}
/* the game's answer when a bar locks (music.js calls it half a beat before bar n) */
function commit(n) {
  const voices = voiceList();
  if (n === 0) return { card: 'sun', h: 0, tension: 0, voices, s: 3, p: -1 };
  if (finPending) { const k = finPending; finPending = null; at(T(n), () => songEnd(k)); return { card: 'sun', h: band, tension: 0, fin: true, voices, s: 3, p: phraseNo }; }
  let waited = null;   // bars of vamp before this phrase: none before the first, or after a question
  if (gold != null) {   // between phrases: wait, or start the next one
    if (n < nextStart()) return vampBar(n, voices);
    if (phraseNo >= 0 && !chain) waited = n - gold - 1;
    quick = cue && !chain && phraseNo >= 0 ? R.quickOf(n - gold - 1, vampMax()) : chain ? quick : 0;   // a chain keeps what its first phrase had
    base = n; gold = null; phraseNo++; cue = false;
  }
  const s = n - base, prev = M.bars()[n - 1].card, card = slots[s], enh = card ? slotEnh[s] : null, gh = !card, eff = card || prev;
  slots[s] = null; slotEnh[s] = null; committed[s] = { card, eff, n, ghost: gh, enh }; stripDirty = true;
  at(T(n), () => { famP[R.fam(eff)] = 1; const p = L.slots[s], y = p.y + L.mh / 2; if (card) { ripple(p.x, y, .8); ripple(p.x, y, .45, .22); } else ripple(p.x, y, .22); });   // the water answers the chord; a laid card rings it hard
  if (card && card !== 'sun') { discard.push({ id: card, enh }); spent++; }
  if (s === 0) {
    songLog.push(entry = { no: phraseNo + 1, cells: [], waited, quick: chain ? 0 : quick, resets: [], wishes: [], bonus: {}, res: null });
    if (phrase.eff.length === 4) lastEff = phrase.eff;
    band = nextBand; phrase = { eff: [], laid: [], tension: chain ? chain.tension : 0, chips: 0, bonus: {} };   // a question's tension carries on
    if (!placedPhrase && phraseNo > 0) { if (++idle >= 2) { idle = 0; at(T(n), () => sayOpening(true)); } } else idle = 0;
    placedPhrase = false;
    if (quick && !chain) { const q = quick; at(T(n), () => { const c = counterAt(); pops.push({ x: c.x, y: c.y, txt: tr('quick', { n: q }), col: POW, big: true, t0: now() }); if (!said.quick) { said.quick = 1; say(tr('say.quick', { n: q })); } }); }
    if (said.landed && !said.lock && !(quick && !said.quick)) { said.lock = 1; at(T(n), () => say(tr('say.lock'))); }
  }
  const out = { card: eff, h: gh ? 0 : band, tension: phrase.tension, end: null, voices, ghost: gh, enh, s, p: phraseNo };
  phrase.eff[s] = eff;
  const cell = entry.cells[s] = { card: eff, ghost: gh, enh, pts: 0 };
  if (card) {   // its points: its own, Gilded and the Wands
    const pts = R.cardPoints(card, enh, game.held, !!lastEff && !lastEff.includes(card)), c = pts.reduce((a, p) => a + p.v, 0);
    phrase.laid.push(card); phrase.chips += c; cell.pts = c;
    for (const p of pts) if (p.id) { phrase.bonus[p.id] = (phrase.bonus[p.id] || 0) + p.v; entry.bonus[p.id] = (entry.bonus[p.id] || 0) + p.v; }
    const to = phrase.chips + (chain ? chain.chips : 0);
    at(T(n), () => fly(s, c, enh === 'gild' ? '#eda85c' : O.famCol(card), to));
  } else if (s < 3 && said.lock && !said.ghost && phrase.laid.length + (slots[3] ? 1 : 0) > 0) { said.ghost = 1; at(T(n), () => say(tr('say.ghost'))); }
  let up = false;
  if (card) {   // tension: a step forward, a reset, and an enhancement's own candle (on the gold slot too)
    if (s < 3) {
      const st = R.step(s === 0 && (chain || !R.HOMES.includes(prev)) ? 'sun' : prev, eff);   // every phrase starts from home, the answer to a question too
      if (st.k === 'up' && phrase.tension < R.CANDLES) { phrase.tension++; up = true; }
      else if (st.k === 'reset') {
        const had = phrase.tension; phrase.tension = holds('swords4') ? had >> 1 : 0;   // the Four of Swords keeps half lit
        const key = st.why === 'early' ? 'early' : 'back';
        if (had > 0) entry.resets.push({ key, kept: phrase.tension > 0 });
        if (had > 0 && !said[key]) { said[key] = 1; at(T(n), () => say(tr('say.' + key))); }
      }
    }
    if (R.enhTension(enh) && phrase.tension < R.CANDLES) { phrase.tension++; up = true; }
  }
  if (s < 3) {
    out.tension = phrase.tension;
    const v = phrase.tension, w = v + quick + (chain ? chain.q * R.Q_MULT : 0);
    at(T(n), () => { setCand(v); heldPow = w; if (up) candPulse = 1; });
    return out;
  }
  out.tension = phrase.tension;
  if (up) { const v = phrase.tension; at(T(n), () => { setCand(v); candPulse = 1; }); }
  // the gold slot decides the phrase: an Arc on a home, a question on the Lovers, or unresolved
  done++; gold = n;
  const echo = N.echo ? R.echoOf(history, phrase.eff) : 1;   // a chain is as fresh as its stalest phrase
  history.push(phrase.eff.join()); if (history.length > 4) history.shift();
  let kind = R.goldOf(phrase.eff, !!card, N), tooLong = false;
  if (kind === 'question' && (chain ? chain.q : 0) + 1 >= chainMax()) { kind = null; tooLong = true; }
  if (kind === 'question') {
    const c = chain || (chain = { q: 0, laid: [], chips: 0, echo: 1, golds: [], bonus: {} });
    c.q++; c.laid.push(...phrase.laid); c.chips += phrase.chips; c.echo = Math.min(c.echo, echo); c.tension = phrase.tension; c.golds.push(n);
    for (const k in phrase.bonus) c.bonus[k] = (c.bonus[k] || 0) + phrase.bonus[k];
    entry.res = { k: 'q', q: c.q, chips: c.chips, tension: c.tension };
    out.q = true; out.end = 'drop';                                   // the band holds its breath
    const q = c.q, ch = c.chips, v = c.tension; at(T(n), () => { ask(q, ch, v); heldPow = v + quick + q * R.Q_MULT; });
  } else if (kind) {
    const c = chain; chain = null;
    let e = c ? Math.min(c.echo, echo) : echo, freed = false;
    if (e < 1 && holds('swordsP') && !N.freed) { e = 1; freed = N.freed = true; }   // the Page of Swords: the song's first echo is no echo
    const bonus0 = { ...(c ? c.bonus : {}) }; for (const k in phrase.bonus) bonus0[k] = (bonus0[k] || 0) + phrase.bonus[k];
    const A = R.score({ laid: (c ? c.laid : []).concat(phrase.laid), eff: phrase.eff, tension: phrase.tension, echo: e, q: c ? c.q : 0, quick,
      chips: phrase.chips + (c ? c.chips : 0), minors: game.held, x: N.twist === 'moon2' && phrase.eff[3] === 'moon' ? 2 : 1 });
    A.golds = c ? c.golds : []; A.bonus = bonus0; A.freed = freed;
    out.arc = A.tier; out.dark = A.dark; leadOut = A.tier > lastTier && A.tier > 0 ? 'build' : 'fill'; out.end = cue ? leadOut : null;   // the count has the gold bar to itself unless the next phrase follows at once
    nextBand = A.tier >= 2 ? 2 : A.tier; lastTier = A.tier;
    const got = wishes.filter(w => !w.got && R.grants(w, A));   // an Arc grants every wish it matches, once each
    for (const w of got) w.got = true;
    const bonus = got.reduce((a, w) => a + w.bonus, 0);
    score += A.total + bonus; out.score = A.total;
    entry.res = { k: 'arc', A }; entry.wishes = got;
    at(T(n), () => land(A)); at(T(n + 1), () => grant(got, bonus, A));   // the wishes once the Arc has been counted
  } else {
    const c = chain; chain = null; leadOut = 'fill';
    const lost = phrase.chips + (c ? c.chips : 0), why = tooLong ? 'long' : card ? (R.HOMES.includes(card) ? 'held' : 'open') : 'empty';
    out.lost = true; entry.res = { k: 'lost', lost, why };
    at(T(n), () => noArc(lost, why, c ? c.golds : []));
  }
  if (score >= N.target) finPending = 'win'; else if (done >= R.PHRASES) finPending = 'tide';
  // new cards: with a question at once, as its answer follows; else a beat after the gold bar, when the count is over
  const k = spent, fill = kind && kind !== 'question' && holds('pent9'); spent = 0;
  if (!finPending) at(kind === 'question' ? T(n) - 2 * M.SX : T(n + 1) + M.BAR / 4, () => {
    for (let i = 0; i < k; i++) draw(i);
    if (fill && hand.length + slots.filter(c => c && c !== 'sun').length < N.hand + 2) draw(k);   // the Nine of Pentacles
    paintHand();
  });
  const d = done, keep = !!kind; at(T(n), () => { if (!keep) { setCand(0); heldDisp = heldPow = 0; } leftShown = R.PHRASES - d; paintScore(); });   // an Arc's candles go out as it is counted
  return out;
}
const VOICES = ['crackle', 'shimmer', 'bell', 'glass', 'wood', 'hum'];
const voiceList = () => VOICES.slice(0, Math.floor(VOICES.length * Math.min(1, score / N.target)));

/* ---------- an Arc lands: its name, its power and the total, and one ring on the water. Nothing else happens on the gold bar ---------- */
function land(A) {
  ripple(L.ring.x, L.ring.y, 1);
  for (const g of A.golds) if (M.bars()[g]) M.bars()[g].answered = true;   // the chain's bracket closes
  showName(A);
  tally = { A, steps: tallyOf(A), t0: now() + .45, at: -1 };   // counted once the gold card's points have flown in
  tally.dt = clamp(1.2 / tally.steps.length, .12, .4);   // all of it within the bar the Arc lands on
  heldDisp = 0;
  // unlocks, kept for every later game
  if (A.figs.includes('landing')) save.landings++;
  for (const id of A.figs) if (!save.arcs.includes(id)) save.arcs.push(id);   // the Arcs ever played
  store();
  if (A.q && !said.answer) { said.answer = 1; say(tr('say.answer', { n: A.q * R.Q_MULT })); }
  else if (A.dark && !said.dark) { said.dark = 1; say(tr('say.dark')); }
  if (!said.landed) { said.landed = 1; if (N.teach) say(tr('say.land')); }
}
/* the bar after: granted wishes, lanterns set adrift for them and for each quarter of the way to the target, and unlocks */
function grant(got, bonus, A) {
  scoreTo += bonus; if (bonus) bump = 1;
  let set = got.length;
  while (quarter < 4 && scoreTo >= N.target * (quarter + 1) / 4) { quarter++; set++; }
  for (let i = 0; i < set; i++) setTimeout(spawnLantern, 200 + i * 450);
  if (got.length) {
    const t = now(); for (const w of got) w.gotAt = t;
    paintWishes();
    M.wake(M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .1); Hap.go([10, 50, 14]);
  }
  if (set) M.miracle('lanterns', M.bars()[M.bars().length - 1]?.card || 'sun', M.ac().currentTime + .3);
  checkUnlocks('arc', A); store();
  if (N.teach && said.landed && !said.wish && wishes.length && said.vamp) { said.wish = 1; say(tr('say.wish')); }
}
const arcLabel = A => (A.fig ? tr('fig.' + A.fig.id) : tr('tier.' + A.tier)) + (A.q ? ' · ' + tr.n('log.chain', A.q + 1) : '');
/* the count of an Arc: tension, questions and the quick start were counted as the phrase played; now the Arc's own power, the Minor
   Arcana, then repetition and Midnight multiply, and the total. Each step: label, m (power so far), e / x (the multipliers shown so
   far), mul (this step's) */
const heldOf = A => A.tension + A.quick + A.q * R.Q_MULT;
function tallyOf(A) {
  const S = []; let m = heldOf(A) + A.fmult, e = 1, x = 1;
  if (A.fmult) S.push({ label: (A.fig ? tr('fig.' + A.fig.id) : tr('fig.none')) + ' +' + A.fmult, m, e, x });
  for (const p of A.plus) { m += p.v; S.push({ label: tr('minor.' + p.id) + ' +' + p.v, m, e, x, minor: true }); }
  if (A.freed) S.push({ label: tr('log.freed', { m: tr('minor.swordsP') }), m, e, x, minor: true });
  if (A.echo < 1) { e = A.echo; S.push({ label: tr('log.echo'), m, e, x, mul: e }); }
  if (A.x !== 1) { x = A.x; S.push({ label: tr('midnight'), m, e, x, mul: x }); }
  S.push({ label: '', m, e, x, total: A.total });
  return S;
}
function tallyStep(T, i) {
  const st = T.steps[i]; T.at = i; T.bump = 1;
  if (st.total) { M.count(0, 'total'); flare = Math.max(flare, .2); candN = 0; return; }   // the candles are spent
  if (st.mul) M.count(st.mul, 'x'); else M.count(i, 'm');
}
/* the total arrives at the score */
function tallyDone(T) {
  const { A } = T;
  scoreTo += A.total; bump = 1; heldPow = 0;
  Hap.go(8);
  if (A.echo < 1 && !said.echo) { said.echo = 1; say(tr('say.echo')); }
}
const POW = '#ffb070';   // power: the candles' flames
/* a laid card's points fly from its slot into the counter in the middle of the circle */
function fly(s, v, col, to) {
  const p = L.slots[s]; flies.push({ x0: p.x, y0: p.y - L.mh / 2 - 6, t0: now(), v, col, to, k: s });
}
const counterAt = () => ({ x: L.ring.x, y: L.ring.y - Math.max(L.ring.ry * .3, Math.min(L.ring.ry - L.mh / 2 - 14, 46)) });
/* the candles: put out with a wisp of smoke when tension resets (not when an Arc has just spent them) */
function setCand(v) {
  if (v < candN) candFx = { t: now(), from: v, n: candN };
  candN = v;
}
/* a question: no Arc yet; the points and the candles wait for the answer */
function ask(q, chips, tension) {
  pop(3, '?', O.famCol('lovers'), true);
  setCand(tension); heldDisp = chips;
  if (!said.ask) { said.ask = 1; say(tr('say.ask')); }
}
const chainMax = () => R.CHAIN_MAX + (holds('swords8') ? 1 : 0);   // the Eight of Swords
function noArc(lost, why, golds) {
  for (const g of golds) if (M.bars()[g]) M.bars()[g].broken = true;
  if (lost) { const c = counterAt(); pops.push({ x: c.x, y: c.y, txt: '–' + lost, col: '#9a8f7a', big: true, t0: now() }); }
  if (why === 'long') { if (!said.long) { said.long = 1; say(tr('say.long', { n: chainMax() })); } }
  else if (golds.length && !said.broke) { said.broke = 1; say(tr('say.broke')); }
  else if (why === 'empty' && lost && !said.nogold) { said.nogold = 1; say(tr('say.nogold')); }
  else if (why === 'held' && !said.held) { said.held = 1; say(tr('say.held')); }
  else if (why === 'open' && !said.open) { said.open = 1; say(tr(N.questions ? 'say.openQ' : 'say.open')); }
}
/* unlocks, kept for every later game; cards join the deck and rules open from the next song */
const opened = id => save.cards.includes(id) || save.rules.includes(id);
function checkUnlocks(ev, A) { for (const u of R.UNLOCKS) if (!opened(u.id) && u.when(save, ev, A, N.open)) unlock(u); }
const nameOf = id => R.CARDS[id] ? tr('card.' + id) : tr('rule.' + id);
const nameRef = id => R.CARDS[id] ? `[[${id}]]` : tr('rule.' + id);   // a card's name as markup, drawn with its numeral (rich)
let news = null;   // the last unlock's line, for a song that ends on it
function unlock(u) {
  (u.card ? save.cards : save.rules).push(u.id); game.news.push(u.id); save.untold.push(u.id);   // told again as it joins (startSong)
  discover(u.id); news = { t: now(), s: tr(tr.has('say.unlock.' + u.id) ? 'say.unlock.' + u.id : u.card ? 'say.unlock' : 'say.unlockRule', { c: nameRef(u.id) }) }; say(news.s);
}

/* ---------- names in copy: [[id|text]] a card, [[@fig|text]] a named Arc, [[~fam|text]] a family's word (see i18n.js).
   rich() draws them in colour with their numerals; plain() leaves the bare words, for text-only places ---------- */
const NAMES = /\[\[([@~]?)(\w+)(?:\|(.*?))?\]\]/g;
function rich(s) {
  return String(s).replace(NAMES, (m, k, id, t) => {
    if (k === '~') return `<span class="nmc f-${id}">${t ?? id}</span>`;
    if (k === '@') return `<span class="nma">${t ?? tr('fig.' + id)}<i> (${R.FIGURES.find(f => f.id === id).num})</i></span>`;
    return `<span class="nmc f-${R.fam(id)}">${t ?? tr('card.' + id)}<i> (${R.CARDS[id].num})</i></span>`;
  });
}
function plain(s) { return String(s).replace(NAMES, (m, k, id, t) => (t ?? (k === '@' ? tr('fig.' + id) : k === '~' ? id : tr('card.' + id))).replace(/<[^>]+>/g, '')); }
function showName(A) {
  const tier = tr('tier.' + A.tier);
  nameEl.querySelector('b').textContent = A.fig ? tr('fig.' + A.fig.id) : tier;
  nameEl.querySelector('span').textContent = A.fig ? A.fig.num + ' · ' + tier : A.laid.slice(-4).map(c => R.CARDS[c].num).join('–');
  nameEl.className = ''; void nameEl.offsetWidth; nameEl.className = 'on t' + A.tier;
  clearTimeout(showName.h); showName.h = setTimeout(() => { nameEl.className = ''; }, Math.max(2600, M.BAR * 1000));
}

/* ---------- points: they pop up over the circle ---------- */
function pop(s, txt, col, big) {   // over a slot; beside the gold one, whose top is the Arc's name's
  const p = L.slots[s]; pops.push(s === 3 ? { x: p.x + L.mw / 2 + 24, y: p.y, txt, col, big, t0: now() } : { x: p.x, y: p.y - L.mh / 2 - 8, txt, col, big, t0: now() });
}
function paintScore() {
  if (!N) return;
  scoreEl.querySelector('b').textContent = fmt(scoreShown);
  scoreEl.querySelector('.t').textContent = '/ ' + fmt(N.target);
  scoreEl.querySelector('.bar i').style.width = Math.min(100, scoreShown / N.target * 100) + '%';
  scoreEl.querySelector('.left').innerHTML = [...Array(R.PHRASES)].map((_, i) => `<i class="${i < leftShown ? 'on' : ''}"></i>`).join('');
  scoreEl.querySelector('.left').title = tr.n('left', leftShown);
  scoreEl.classList.toggle('won', scoreShown >= N.target);
}

/* ---------- the progression strip: the last two phrases and this one (in the vamp, the last one and the next), four cells each.
   A cell is a slot in its card's colour: the one playing raised and lit, those still to come outlined, held ones dashed;
   a phrase that landed is underlined in gold with its score, an open question in dashed red ---------- */
let stripAt = -1;
const stripCell = (card, cls) => `<i class="f-${R.fam(card)} ${cls}"><b>${names ? R.CARDS[card].chord : R.CARDS[card].num}</b></i>`;
function paintStrip(cur) {
  const B = M.bars(), now_ = B[cur], out = [];
  const last = (now_?.p ?? -1) + (now_ && (now_.v || now_.p < 0) ? 1 : 0);   // the phrase at the right: the one playing, or the one to come
  for (let p = last - 2; p <= last; p++) {
    const at0 = B.findIndex(b => b.p === p && b.s === 0), E = at0 >= 0 && at0 + 3 <= cur ? B[at0 + 3] : null, cells = [];
    for (let s = 0; s < 4; s++) {
      const n = at0 < 0 ? -1 : at0 + s, b = n >= 0 ? B[n] : null, gd = s === 3 ? ' gold' : '';
      if (b) cells.push(stripCell(b.card, (n === cur ? 'cur' : n > cur ? 'next' : '') + (b.ghost ? ' g' : '') + gd + (gd && n <= cur && (b.lost || b.broken) ? ' lost' : '')));
      else if (p === last && slots[s]) cells.push(stripCell(slots[s], 'next' + gd));
      else cells.push(`<i class="none${gd}"></i>`);
    }
    const ph = ['ph', 'p' + (p - last + 2), E && (E.score != null || E.answered) ? 'arc' : E?.q && !E.broken ? 'q' : ''];
    const sc = E ? E.score != null ? `<em>${fmt(E.score)}</em>` : E.q ? '<em>?</em>' : '' : '';
    out.push(`<span class="${ph.join(' ')}">${cells.join('')}${sc}</span>`);
  }
  stripEl.innerHTML = out.join('');
}

/* ---------- the song's log: every phrase with its cards and their points, how it scored and why, the vamp before it, wishes and
   redraws. Shown as the song ends, and in the book while it plays ---------- */
function logList() {
  const ol = document.createElement('ol'); ol.className = 'log';
  for (const e of songLog) { const li = document.createElement('li'); li.innerHTML = e.note ? tr(e.note) : entryHTML(e); li.className = e.note ? 'note' : e.res?.k || ''; ol.append(li); }
  return ol;
}
function entryHTML(e) {
  const cells = e.cells.map((c, s) => `<span>${stripCell(c.card, (c.ghost ? 'g' : '') + (s === 3 ? ' gold' : ''))}<small>${c.pts ? '+' + c.pts : ''}${ENH_MARK[c.enh] ? ' ' + ENH_MARK[c.enh] : ''}</small></span>`).join('');
  const r = e.res, notes = [];
  if (e.waited != null) notes.push((e.waited ? tr.n('log.vamp', e.waited) : tr('log.novamp')) + (e.quick ? ' · ' + tr('quick', { n: e.quick }) : ''));
  for (const x of e.resets) notes.push(tr('log.' + x.key) + (x.kept ? ' · ' + tr('minor.swords4') : ''));
  for (const id in e.bonus) notes.push((id === 'gild' ? tr('enh.gild') : tr('minor.' + id)) + ' +' + e.bonus[id]);
  let total = '', what = '', why = '';
  if (r?.k === 'arc') {
    const A = r.A, parts = [];
    total = fmt(A.total);
    what = arcLabel(A) + ' · ' + fmt(A.chips) + ' × ' + A.mult + (A.echo < 1 ? ' × ' + A.echo : '') + (A.x !== 1 ? ' × ' + A.x : '');
    if (A.fmult) parts.push((A.fig ? tr('fig.' + A.fig.id) : tr('fig.none')) + ' ' + A.fmult);
    if (A.tension) parts.push(tr('tension', { n: A.tension }));
    if (A.q) parts.push(tr.n('log.q', A.q, { m: '+' + A.q * R.Q_MULT }));
    if (A.quick) parts.push(tr('quick', { n: A.quick }));
    for (const p of A.plus) parts.push(tr('minor.' + p.id) + ' +' + p.v);
    why = tr('how.l.power') + ': ' + (parts.join(', ') || A.mult);
    if (A.echo < 1) why += ' · ' + tr('log.echo') + ' × ' + A.echo;
    if (A.freed) why += ' · ' + tr('log.freed', { m: tr('minor.swordsP') });
    if (A.x !== 1) why += ' · ' + tr('midnight') + ' × ' + A.x;
  } else if (r?.k === 'q') { total = '?'; what = tr('log.ask', { q: r.q, n: fmt(r.chips) }); why = tr('tension', { n: r.tension }); }
  else if (r) { total = r.lost ? '–' + fmt(r.lost) : '0'; what = r.lost ? tr.n('log.lost', r.lost) : tr('log.none'); why = tr('why.' + r.why); }
  const wished = e.wishes.map(w => `<span class="wl">${tr('log.wish', { w: rich(wishName(w)), n: w.bonus })}</span>`).join('');
  return `<span class="ix">${e.no}</span><span class="strip">${cells}</span><b class="tot">${total}</b>`
    + `<span class="what">${what}</span>${why ? `<span class="why">${why}</span>` : ''}${notes.length ? `<span class="why">${notes.join(' · ')}</span>` : ''}${wished}`;
}
/* the sheet a song ends on; go: what follows it */
function paintSheet() {
  const wished = songLog.reduce((a, e) => a + (e.wishes || []).reduce((b, w) => b + w.bonus, 0), 0);
  sheetEl.querySelector('h2').textContent = tr('log.title', { n: game.song });
  sheetEl.querySelector('.list').replaceChildren(logList());
  sheetEl.querySelector('.sum').innerHTML = `<b>${fmt(score)}</b> / ${fmt(N.target)}<small>${[tr('log.arcs', { n: fmt(score - wished) }),
    wished ? tr('log.wishes', { n: fmt(wished) }) : '', game.song > 1 ? tr('log.game', { n: fmt(game.total) }) : ''].filter(Boolean).join(' · ')}</small>`;
}
function showSheet(go) {
  stripEl.classList.add('off'); nameEl.className = ''; paintSheet();
  sheetEl.querySelector('.fwd').onclick = () => { sheetEl.hidden = true; go(); };
  sheetEl.hidden = false; sheetEl.scrollTop = 0;
}

/* ---------- the water: rings, lanterns ---------- */
function ripple(x, y, a, delay = 0) { ripples.push({ x, y, a, t: now() + delay }); if (ripples.length > 48) ripples.shift(); }
/* a lantern is set on the water between two slots and drifts out, slowing, and stays for the song */
function spawnLantern() {
  if (!N || !playing || lanterns.length >= 12) return;
  const a = (Math.floor(Math.random() * 4) + .5) * Math.PI / 2 + (Math.random() - .5) * .7, c = Math.cos(a), s = Math.sin(a);
  const x = L.ring.x + c * L.ring.rx * .98, y = L.ring.y + s * L.ring.ry * .98;
  lanterns.push({ x, y, vx: c * (10 + 8 * Math.random()), vy: s * (6 + 5 * Math.random()), seed: Math.random(), up: 0, born: now() });
  ripple(x, y, .45);
}
function stepWater(t, dt) {
  for (const l of lanterns) {
    const k = Math.exp(-dt * .35); l.vx *= k; l.vy *= k;
    l.vx += Math.sin(t * .3 + l.seed * 20) * dt * .8; l.vy += Math.cos(t * .23 + l.seed * 13) * dt * .5;   // a slow current
    l.x += l.vx * dt; l.y += l.vy * dt;
    const x0 = 18, x1 = L.W - 18, y0 = L.top - 10, y1 = L.stripTop - 16;
    if (l.x < x0 || l.x > x1) { l.vx = -l.vx * .5; l.x = clamp(l.x, x0, x1); }
    if (l.y < y0 || l.y > y1) { l.vy = -l.vy * .5; l.y = clamp(l.y, y0, y1); }
  }
  lanterns = lanterns.filter(l => !l.up || t - l.up < 5);
  if (t > nextAmb) {   // now and then a drop or a rising fish somewhere on the water
    nextAmb = t + 1.6 + Math.random() * 3.4;
    ripple(L.W * (.05 + .9 * Math.random()), L.top - 20 + (L.stripTop - L.top) * Math.random(), .14 + .1 * Math.random());
  }
  for (const k in famP) famP[k] = Math.max(0, famP[k] - dt * .45);
}

/* ---------- teaching ---------- */
function sayOpening(again) {
  if (N.teach && !said.placed) return say(tr('say.lovers'), { keep: true });
  if (N.teach && said.sunAsk && !said.sunDone) return say(tr('say.sun'), { keep: true });
  if (N.teach && waiting) return say(tr('say.readyNow'), { keep: true });
  if (again) say(tr(said.lock ? 'say.idle' : 'say.lock'));
}
function discover(id) {
  const d = $('#disc');
  d.innerHTML = cardHTML(id); d.hidden = false; d.classList.remove('out'); void d.offsetWidth; d.classList.add('in');
  setTimeout(() => { d.classList.add('out'); setTimeout(() => { d.hidden = true; d.classList.remove('in', 'out'); }, 900); }, 5200);
}

/* ---------- wishes: a row of tokens under the top bar; hover or tap one for its name and bonus ---------- */
function wishName(w) {
  if (w.k === 'fig') return `[[@${w.f}]]`;
  if (w.k === 'tier') return tr('wish.t' + w.t);
  if (w.k === 'has') return tr('wish.has', { c: `[[${w.c}]]` });
  if (w.k === 'chain') return tr('wish.chain');
  return tr('wish.diff', { n: w.n });
}
function wishPic(w) {
  const card = id => `<i class="f-${R.fam(id)}">${O.svg(id)}</i>`;
  if (w.k === 'fig') return R.FIGURES.find(f => f.id === w.f).seq.map(card).join('<em>›</em>');
  if (w.k === 'has') return card(w.c);
  if (w.k === 'diff') return `<u class="n">${w.n}≠</u>`;
  if (w.k === 'chain') return `${card('lovers')}<u class="n">?</u><em>›</em>${card('sun')}`;
  return `<svg class="tier" viewBox="0 0 28 18" aria-hidden="true"><path d="M3 15Q14 ${3 - 2 * w.t} 25 15"/></svg><u>${'•'.repeat(w.t + 1)}</u>`;
}
function paintWishes() {
  wishEl.innerHTML = ''; if (!N) return placeMinors();
  wishes.forEach(w => {
    const b = document.createElement('button'); b.className = 'wish' + (w.got ? ' done' : '') + (w.gotAt && now() - w.gotAt < 2 ? ' got' : '');
    b.setAttribute('aria-label', plain(wishName(w)) + ', +' + w.bonus);
    b.innerHTML = `<span class="pic">${wishPic(w)}</span><span class="nm">${rich(wishName(w))}</span><span class="bonus">+${w.bonus}</span><span class="tip">${rich(wishName(w))} · +${w.bonus}</span>`;
    b.onclick = () => { const was = b.classList.contains('open'); wishEl.querySelectorAll('.open').forEach(x => x.classList.remove('open')); if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 2800); } };
    wishEl.append(b);
  });
  placeMinors();
}

/* ---------- the hand ---------- */
let names = false;
const ENH_MARK = { sev: '7', sus: 'sus' };
const cardHTML = (id, enh) => { const c = R.CARDS[id] || { num: '' };
  return `${c.chips ? `<span class="pt">${c.chips + (enh === 'gild' ? R.GILD : 0)}</span>` : ''}<span class="num">${c.num}${ENH_MARK[enh] ? `<sup>${ENH_MARK[enh]}</sup>` : ''}</span>${O.svg(id)}<span class="nm">${nameOf(id)}</span>${names && c.chord ? `<span class="ch">${c.chord}</span>` : ''}`; };
function paintHand() {
  handEl.innerHTML = '';
  if (!N) return;
  hand.sort((a, b) => R.ORDER.indexOf(a.id) - R.ORDER.indexOf(b.id));
  for (const h of [...hand, { id: 'sun', k: 'sun' }]) {
    const b = document.createElement('button'); b.className = 'card f-' + R.fam(h.id) + (h.id === 'sun' ? ' sun' : '') + (h.fresh ? ' fresh' : '') + (h.enh ? ' e-' + h.enh : ''); b.dataset.k = h.k; b.dataset.id = h.id;
    b.innerHTML = cardHTML(h.id, h.enh); b.setAttribute('aria-label', tr('card.' + h.id) + (h.enh ? ', ' + tr('enh.' + h.enh) : '')); if (h.fresh && h.deal) b.style.animationDelay = h.deal * .09 + 's'; handEl.append(b); h.fresh = false; h.deal = 0;
  }
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function place(s, k, id) {
  if (!canPlace(s)) return false;
  if (clashes(s, id)) { say(tr('say.clash')); return false; }
  let enh = null;
  if (k !== 'sun') { const i = hand.findIndex(h => String(h.k) === String(k)); if (i < 0) return false; enh = hand[i].enh; hand.splice(i, 1); }
  if (slots[s]) back(slots[s], slotEnh[s]);
  slots[s] = id; slotEnh[s] = enh; placedPhrase = true; stripDirty = true; M.tick1(id); Hap.go(8, true); paintHand();
  ripple(L.slots[s].x, L.slots[s].y + L.mh / 2, .5);
  if (N.teach && !said.sunAsk && tapSlot() === 3 && !slots[3]) { said.sunAsk = 1; say.release(); say(tr('say.sun'), { keep: true }); }   // the first three slots are laid
  said.placed = 1;
  if (id === 'sun' && s === 3 && said.sunAsk && !said.sunDone) { said.sunDone = 1; say.release(); if (waiting) say(tr('say.readyNow'), { keep: true }); }
  return true;
}
/* would the card sit next to one it can't follow? Neighbours in the order the bars play; empty slots hold the chord before */
function clashes(s, id) {
  const at = nextOcc(s); let prev = null, pn = -1, next = null, nn = Infinity;
  for (let i = 0; i < 4; i++) if (i !== s && slots[i]) { const n = nextOcc(i); if (n < at && n > pn) { pn = n; prev = slots[i]; } else if (n > at && n < nn) { nn = n; next = slots[i]; } }
  prev ??= M.bars()[M.bars().length - 1]?.card;
  return R.clash(prev, id) || R.clash(id, next);
}
/* tap, or drag onto a chosen slot; a short drag that lands on no slot counts as a tap (a finger slips) */
let drag = null;
handEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('.card'); if (!el || !playing || held()) return;
  e.preventDefault(); drag = { el, id: el.dataset.id, k: el.dataset.k, x: e.clientX, y: e.clientY, on: false, pid: e.pointerId };
  el.setPointerCapture?.(e.pointerId);
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) { drag.on = true; const d = $('#drag'), h = hand.find(x => String(x.k) === drag.k);
    d.className = 'card ghost f-' + R.fam(drag.id) + (h?.enh ? ' e-' + h.enh : ''); d.innerHTML = cardHTML(drag.id, h?.enh); d.hidden = false; drag.el.classList.add('lifted'); }
  if (drag.on) { const d = $('#drag'); d.style.transform = `translate(${e.clientX - d.offsetWidth / 2}px,${e.clientY - d.offsetHeight / 2}px)`; }
});
const endDrag = e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const d = drag; drag = null; $('#drag').hidden = true; d.el.classList.remove('lifted');
  if (e.type !== 'pointerup' || !playing) return;
  const s = d.on ? hitSlot(e.clientX, e.clientY) : -1;
  if (s < 0 && d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 40) return;
  if (!place(s >= 0 ? s : tapSlot(), d.k, d.id)) shake(d.el);
};
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
function hitSlot(x, y) {
  let best = -1, bd = 1e9;
  L.slots.forEach((p, s) => { const d = Math.hypot((x - p.x) / L.mw, (y - p.y) / L.mh); if (d < bd) { bd = d; best = s; } });
  return bd < .9 ? best : -1;
}
/* tap a laid card to take it back into the hand; tap the water and it rings */
ov.addEventListener('pointerdown', e => {
  if (!N) return;
  const s = playing ? hitSlot(e.clientX, e.clientY) : -1;
  if (s >= 0 && slots[s] && canPlace(s)) { back(slots[s], slotEnh[s]); slots[s] = null; slotEnh[s] = null; stripDirty = true; Hap.go(6, true); paintHand(); ripple(L.slots[s].x, L.slots[s].y + L.mh / 2, .3); }
  else if (s < 0) { ripple(e.clientX, e.clientY, .55); Hap.go(4, true); }
});

/* ---------- layout ----------
   Top bar; under it the score and the ledger (left) and the wishes (right): beside the circle on wide screens, above it on narrow ones.
   The Arc's name over the circle; the circle on the water, the candles in its middle; the strip; the hand; the line. */
let L = { W: 0, H: 0 };
function safe() { const s = getComputedStyle(probe); return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 }; }
function resize() {
  const W = innerWidth, H = innerHeight, sf = safe(), D = Calmwell.grid('fine').D;
  C.resize(W, H, D);
  const dc = Math.min(devicePixelRatio || 1, 2); ov.width = Math.round(W * dc); ov.height = Math.round(H * dc); g2.setTransform(ov.width / W, 0, 0, ov.height / H, 0, 0);
  // the hand: as large as fits, overlapping like a held fan when the row is too wide
  const n = (N ? N.hand + (holds('pent9') ? 2 : 0) : R.HAND) + 1, avail = W - sf.l - sf.r - 24, sunGap = 14, gap = 8, show = .55;
  let cw = clamp(H * .16, 72, 132) * .7, ovl = gap;
  if (n * cw + (n - 2) * gap + sunGap > avail) {
    ovl = (avail - n * cw - sunGap) / (n - 2);
    if (ovl < -cw * (1 - show)) { cw = (avail - sunGap) / (n - (n - 2) * (1 - show)); ovl = -cw * (1 - show); }
  }
  const ch = cw / .7, rs = document.documentElement.style;
  rs.setProperty('--ch', Math.round(ch) + 'px'); rs.setProperty('--cw', Math.round(cw) + 'px'); rs.setProperty('--ovl', Math.round(ovl) + 'px');
  const wide = W >= 700, bar = sf.t + 56;
  const handTop = H - sf.b - (W < 600 ? 84 : 66) - ch - 14, stripTop = handTop - 60;   // room for the line under the hand, and the strip's scores
  const nameTop = wide ? bar + 4 : bar + 104, top = nameTop + (wide ? 76 : 58), bottom = stripTop - 12;
  let mh = clamp(Math.min(W, H) * .11, 58, 92), mw = Math.round(mh * .7);
  const rx = Math.min(W / 2 - mw / 2 - 14, 300), room = bottom - top - 12;
  if (room - mh < rx * .6) { mh = clamp(room * .3, 46, mh); mw = Math.round(mh * .7); }   // a short screen: smaller cards, a flatter circle
  const ry = Math.max(30, Math.min((room - mh) / 2, rx * .72));
  const ring = { x: W / 2, y: (top + bottom) / 2, rx, ry };
  const slotsP = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => ({ x: ring.x + a * rx, y: ring.y + b * ry }));
  const cand = { x: W / 2, y: ring.y + ry * .42, w: Math.min(rx * .62, 170), h: clamp(ry * .26, 16, 36) };   // under the count
  // the water's camera, tilted so that the circle's squash is what it would be lying on the water
  const tanV = .55, ndy = (H / 2 - ring.y) / (H / 2), pitch = clamp(Math.asin(clamp(ry / rx, .2, .95)) + Math.atan(ndy * tanV), Math.atan(tanV) + .1, 1.3);
  L = { W, H, bar, top, wide, ring, mw, mh, slots: slotsP, cand, handTop, stripTop, pitch, tanV };
  stripEl.style.top = Math.round(stripTop) + 'px';
  nameEl.style.top = Math.round(nameTop) + 'px';
  $('#ready').style.top = Math.round(ring.y) + 'px';
  const low = ry < 84;   // a flat circle has no room for Go in its middle: it goes beside it
  goEl.style.top = Math.round(low ? ring.y + ry * .55 : ring.y - 2) + 'px'; goEl.style.left = Math.round(low ? Math.min(W - sf.r - 66, W / 2 + rx + mw / 2 + 70) : W / 2) + 'px';
  stripDirty = true; placeMinors();
}

/* ---------- the count: points flying in beside the power so far, an Arc counted step by step, its total flying to the score ---------- */
function stepCount(tn, dt) {
  for (const f of flies) if (!f.done && tn - f.t0 >= .42) { f.done = true; if (f.k < 3) heldDisp = f.to; M.count(f.k, 'pt'); bump = Math.max(bump, .5); }   // the gold card's points join the Arc's count (or a question's, held)
  flies = flies.filter(f => tn - f.t0 < .5);
  const T = tally;
  if (T) {
    const last = T.steps.length - 1, when = i => T.t0 + i * T.dt + (i === last ? .12 : 0);
    while (T.at < last && tn >= when(T.at + 1)) tallyStep(T, T.at + 1);
    T.bump = Math.max(0, (T.bump || 0) - dt * 4);
    if (!T.flying && tn >= when(last) + .4) { T.flying = tn; const r = scoreEl.querySelector('b').getBoundingClientRect(); T.to = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    if (T.flying && tn >= T.flying + .45) { tally = null; tallyDone(T); }
  }
  if (N && scoreShown < scoreTo) { scoreShown = Math.min(scoreTo, scoreShown + Math.max(1, (scoreTo - scoreShown) * dt * 5)); lit = Math.min(1, scoreShown / N.target); paintScore(); }
  bump = Math.max(0, bump - dt * 3);
  scoreEl.style.setProperty('--bump', bump.toFixed(3));
}
function drawCount(g, tn) {
  const c = counterAt(), T = tally;
  for (const f of flies) {   // +points on their way in
    const u = ease(Math.min(1, (tn - f.t0) / .42)), x = f.x0 + (c.x - f.x0) * u, y = f.y0 + (c.y - f.y0) * u - Math.sin(u * Math.PI) * 26;
    g.save(); g.globalAlpha = 1 - u * .3; O.text(g, '+' + f.v, x, y, 15, f.col, 400, 1); g.restore();
  }
  if (!T || T.at < 0) {   // the points held so far in this phrase (and a chain's), or an Arc's about to be counted
    const v = T ? T.A.chips : heldDisp, w = T ? heldOf(T.A) : heldPow;
    if (v > 0) countLine(g, c, w > 0 ? [[fmt(v), '#ffedc7'], [' × ', '#9a8f7a'], [String(w), POW]] : [[fmt(v), '#ffedc7']], 0, bump);
    return;
  }
  const st = T.steps[T.at], b = T.bump || 0;
  if (T.flying) {   // the total, on its way to the score
    const u = ease(Math.min(1, (tn - T.flying) / .45)), x = c.x + (T.to.x - c.x) * u, y = c.y + (T.to.y - c.y) * u;
    g.save(); g.globalAlpha = 1 - u * u * .6; O.text(g, fmt(T.A.total), x, y, 32 - 12 * u, '#eda85c', 300, 1); g.restore(); return;
  }
  if (st.total) { O.text(g, '= ' + fmt(st.total), c.x, c.y, 30 + 10 * b, '#eda85c', 300, 1); return; }
  // points × power (× repetition × Midnight), and the step's reason under it
  const parts = [[fmt(T.A.chips), '#ffedc7'], [' × ', '#9a8f7a'], [String(st.m), POW]];
  if (st.e < 1) parts.push([' × ' + st.e, '#c98f7f']);
  if (st.x > 1) parts.push([' × ' + st.x, '#c9b6e4']);
  countLine(g, c, parts, st.mul ? parts.length - 1 : 2, b);
  if (st.label) O.text(g, st.label, c.x, c.y - 24, 11, st.minor ? '#c9b6e4' : '#a89a84', 400, 1);
}

/* one line of coloured parts, centred; the hot one swells by b */
function countLine(g, c, parts, hot, b) {
  const size = 22;
  g.save(); g.font = `300 ${size}px "IBM Plex Sans",sans-serif`; if ('letterSpacing' in g) g.letterSpacing = '1px';
  const ws = parts.map(([t]) => g.measureText(t).width);
  g.restore();
  let x = c.x - ws.reduce((a, w) => a + w, 0) / 2;
  parts.forEach(([t, col], i) => { O.text(g, t, x + ws[i] / 2, c.y, size * (i === hot ? 1 + .35 * b : 1), col, 300, 1); x += ws[i]; });
}

/* ---------- Go: leaves the vamp. It can be pressed ahead, once a card of the next phrase lies on the circle; pressed again, it waits ---------- */
const barNow = () => M.bars()[Math.max(0, Math.floor((M.heard() - M.T0) / M.BAR))];
const vamping = () => gold != null && !chain && phraseNo >= 0;
const laidAhead = () => slots.some((c, s) => c && !(gold == null && base + s >= M.bars().length));
function canGo() {
  if (!playing || waiting || finPending || phraseNo < 0 || M.bars().at(-1)?.fin) return false;
  if (gold == null && done >= R.PHRASES - 1) return false;   // no phrase after this one
  if (gold == null && slots[3] === 'lovers' && N.questions) return false;   // a question goes on by itself
  return vamping() || gold == null && (cue || laidAhead());
}
function pressGo() {
  if (!canGo() || held()) return;
  if (!cue && !laidAhead()) { shake(goEl); return say(tr('say.goEmpty')); }
  cue = !cue; Hap.go(10); M.tick1('sun');
  const B = M.bars(), b = B.at(-1); if (cue && b?.v && !b.end && nextStart() === B.length) b.end = leadOut;
  paintGo();
}
let goWas = '';
function paintGo() {
  const on = canGo(), G = gold ?? base + 3;
  let q = 0; if (on) { const was = cue; cue = true; q = R.quickOf(nextStart() - G - 1, vampMax()); cue = was; }   // what Go would give now
  const key = on ? (cue ? 'c' : '') + q + Calmwell.settings.lang : '';
  if (key === goWas) return; goWas = key;
  goEl.hidden = !on; if (!on) return;
  goEl.innerHTML = tr('go') + (q ? `<b>+${q}</b>` : ''); goEl.title = q ? tr('goTitle', { n: q }) : tr('go'); goEl.setAttribute('aria-pressed', String(cue));
}
goEl.onclick = pressGo;

/* ---------- frame ---------- */
const U = { ring: new Float32Array(4), RP: new Float32Array(C.NR * 4), LP: new Float32Array(C.NL * 4), LC: new Float32Array(C.NL * 4),
  SL: new Float32Array(16), SS: new Float32Array(16), CD: new Float32Array(20), bands: new Float32Array(2) };
let shown = 0, last = now();
function frame() {
  M.tick();
  const tn = now(), dt = Math.min(.1, tn - last); last = tn;
  const th = M.heard(), active = !!N && intro.classList.contains('gone');
  if (active) {
    events.sort((a, b) => a.t - b.t); while (events.length && events[0].t <= th) events.shift().fn();
    candPulse = Math.max(0, candPulse - dt * 1.6);
  }
  if (active) stepCount(tn, dt);
  if (count && tn - count.t0 >= 3 * count.beat) { count = null; M.ac()?.resume(); paintPause(); }   // the count after a pause is over
  if (L.W) stepWater(tn, dt);
  litShown += (lit - litShown) * Math.min(1, dt * .8);
  flare = Math.max(0, flare - dt * .3);
  shown += ((active ? 1 : .55) - shown) * Math.min(1, dt * 1.2);
  const fin = finT && game?.won ? clamp((tn - finT) / 3, 0, 1) : 0, glow = 1 + .5 * flare + .4 * fin;
  const bf = active && M.T0 && !waiting ? (th - M.T0) / M.BAR : 0, sweep = sweepTo(bf, active, dt);
  if (active) paintGo();
  const V = active ? circleState(th, tn, sweep) : null;
  // lights on the water
  U.LP.fill(0); U.LC.fill(0); let li = 0;
  const light = (x, y, h, r, i, warm, cool, direct) => { if (li >= C.NL || i <= 0) return; U.LP.set([x, y, h, r], li * 4); U.LC.set([i, warm, cool, direct], li * 4); li++; };
  if (active) {
    light(L.ring.x + Math.cos(sweep) * L.ring.rx, L.ring.y + Math.sin(sweep) * L.ring.ry, 3, 6, .85, .25, 0, 1);   // the light going round
    V.slots.forEach((o, s) => {
      const p = L.slots[s];
      if (o.lit) light(p.x, p.y + L.mh / 2, 4, L.mw * .34, .5 * glow, .7, 0, .6);
      if (s === 3 && o.home) light(p.x, p.y + L.mh / 2, 2, L.mw * .35, .2, .9, 0, 0);
    });
    for (const l of lanterns) { const up = l.up ? Math.max(0, tn - l.up) : 0; light(l.x, l.y, 9 + Math.min(40, 26 * up * up), 12, .5 * lanternA(l, tn) * glow * Math.max(0, 1 - up / 1.6), .95, 0, 1); }   // a rising lantern's picture fades as it leaves the water
    if (tally || heldDisp) { const c = counterAt(); light(c.x, c.y + 14, 3, 16, (.25 + .35 * (tally?.bump || 0)) * glow, .8, 0, .6); }   // the counter's light on the water
  }
  // rings on the water
  U.RP.fill(0); ripples = ripples.filter(r => tn - r.t < 7);
  ripples.slice(-C.NR).forEach((r, i) => U.RP.set([r.x, r.y, r.t, r.a], i * 4));
  // the cards' pictures in the water
  U.SL.fill(0); U.SS.fill(0);
  if (V) V.slots.forEach((o, s) => { if (!o.card) return; U.SL.set([o.x, o.y, L.mw, L.mh], s * 4); U.SS.set([1, o.lit ? 1 : 0, 0, 0], s * 4); });
  U.CD.fill(0);   // the candles: lit ones burn brighter on the Pull chords, the newest as it lights
  if (active) for (let i = 0; i < R.CANDLES; i++) { const [x, y] = O.candlePos(L.cand.x, L.cand.y, L.cand.w, i);
    U.CD.set([x, y + O.bob(tn, i), L.cand.h, i < candN ? (1 + .35 * famP.pull + (i === candN - 1 ? .5 * candPulse : 0)) * (1 + .3 * flare) : 0], i * 4); }
  U.ring.set([L.ring.x, L.ring.y, L.ring.rx, L.ring.ry]); U.bands.set([L.bar + (L.wide ? 90 : 60), L.handTop]);
  const song = game ? (game.song - 1) % 4 : 0;   // the dusk deepens toward Midnight, then begins again
  C.draw({ time: tn, shown, pitch: L.pitch, tanV: L.tanV, dusk: active ? clamp(song / 3 * .8 + litShown * .08 + fin * .1, 0, 1) : 0,
    wind: Math.min(1, famP.away * .9), warm: Math.min(1, famP.home * .8 + (V?.slots[3].home ? .25 : 0) + flare * .5 + fin * .5),
    ring: U.ring, RP: U.RP, LP: U.LP, LC: U.LC, SL: U.SL, SS: U.SS, CD: U.CD, bands: U.bands });
  g2.clearRect(0, 0, L.W, L.H);
  if (active) {
    drawOverlay(tn, V);
    const cur = Math.max(0, Math.floor(bf)); if (playing && !waiting && (cur !== stripAt || stripDirty)) { stripAt = cur; stripDirty = false; paintStrip(cur); }
  }
  requestAnimationFrame(frame);
}
const lanternA = (l, t) => Math.min(1, (t - l.born) * 1.5) * (l.up ? 1 - clamp((t - l.up - 2.5) / 2.5, 0, 1) : 1);
/* the light: over slot s as its bar begins, moving on to the next. At the gold slot it rests through the vamp, and sets off in the
   last bar before the next phrase. It glides when Go changes that */
let sweepA = -Math.PI / 2;
function sweepTo(bf, active, dt) {
  const n = Math.floor(bf), fr = bf - n, B = M.bars()[Math.max(0, n)]; let k = 3;
  if (active && !waiting && B) {
    if (bf < 0) k = 2 + clamp(bf + 1, 0, 1);   // the count-in runs up to the gold slot
    else if (B.s >= 0 && B.s < 3) k = B.s + fr;
    else if (!playing) k = B.fin ? 3 : 3 + fr;
    else { const to = M.bars().findIndex((b, i) => i > n && b.s === 0); k = 3 + clamp(1 - ((to > 0 ? to : nextStart()) - bf), 0, 1); }
  }
  const d = k * Math.PI / 2 - sweepA, w = ((d + Math.PI) % TAU + TAU) % TAU - Math.PI;
  return sweepA += w * Math.min(1, dt * 16);
}
/* what each slot shows: the card laid or playing, or the chord an empty one holds as it plays */
function circleState(th, tn, sweep) {
  const mark = playing && !held() ? tapSlot() : -1, B = barNow();
  const V = { ring: L.ring, mw: L.mw, mh: L.mh, sweep, names, t: tn, slots: [], vamp: playing && !waiting && B?.v ? clamp((T(nextStart()) - th) / (vampMax() * M.BAR), 0, 1) : 0 };
  for (let s = 0; s < 4; s++) {
    const c = committed[s], held = busy(s), on = held && th >= T(c.n);
    const o = { x: L.slots[s].x, y: L.slots[s].y, card: held ? c.card : slots[s], enh: held ? c.enh : slotEnh[s], lit: on && !!c.card };
    if (held && slots[s]) o.queued = slots[s];
    if (!o.card && on) o.ghost = c.eff;
    if (!held && playing && !waiting) o.closing = clamp(1 - (lockAt(s) - th - margin()) / .7, 0, 1);
    if (s === mark) o.mark = true;
    if (s === 3) o.home = R.HOMES.includes(slots[3]) || (R.HOMES.includes(c?.card) && held);
    V.slots.push(o);
  }
  return V;
}
function drawOverlay(tn, V) {
  const g = g2;
  for (const l of lanterns) { const up = l.up ? Math.max(0, tn - l.up) : 0; O.lantern(g, l.x, l.y, 26 * up * up, lanternA(l, tn), tn, l.seed); }
  O.circle(g, V);
  O.candles(g, L.cand.x, L.cand.y, L.cand.w, L.cand.h, candN, candPulse, tn, candFx ? [candFx] : []);
  drawCount(g, tn);
  // points popping up over the slots
  for (const p of pops) { const u = (tn - p.t0) / 1.4; if (u < 1) { g.save(); g.globalAlpha = 1 - u * u; O.text(g, p.txt, p.x, p.y - 26 * ease(u), p.big ? 17 : 13, p.col, 400, 1); g.restore(); } }
  pops = pops.filter(p => tn - p.t0 < 1.4);
  // the counts: four beats before a song, three after a pause
  const th = M.heard(), into = (th - (M.T0 - M.BAR)) / (M.BAR / 4);
  const k = count ? 3 - Math.floor((tn - count.t0) / count.beat) : playing && !waiting && M.T0 && th < M.T0 && into >= 0 ? 4 - Math.floor(into) : 0;
  if (k > 0) { const f = count ? ((tn - count.t0) / count.beat) % 1 : into % 1; g.save(); g.globalAlpha = 1 - f * f * .8;
    O.text(g, String(k), L.ring.x, L.ring.y - L.ring.ry * .35, 56 + 14 * (1 - f), '#ffedc7', 300, 2); g.restore(); }
}

/* ---------- the game and its songs ---------- */
/* the game's deck ({id, enh} cards), changed between songs; the Minor Arcana held; base: the first target, by what is open as it begins;
   redraw: the hand can still be drawn again, once a game */
function startGame() {
  game = { song: 1, total: 0, news: [], won: false, deck: R.deckOf(save.cards), held: [], added: {}, base: R.baseOf(save.cards.concat(save.rules)), redraw: true };
  startSong();
}
function startSong(force) {   // force: a twist asked for by the debug bar
  const k = game.song, rules = save.rules.slice();
  R.joinDeck(game.deck, save.cards, game.added);   // new cards join from the next song
  const twist = force || (R.isMidnight(k) && rules.includes('midnight') ? pick(R.twistsFor(save.cards)) : null);   // Midnight
  const cards = save.cards.filter(c => twist !== 'nolovers' || c !== 'lovers');
  N = { song: k, target: R.targetOf(k, game.base, twist), bpm: R.bpmOf(k), cards, open: cards.concat(rules), echo: cards.includes('star'),
    moon: cards.includes('moon'), questions: rules.includes('questions'), teach: save.songs === 0 && k === 1 && cards.length === 1,
    twist, hand: R.HAND + (holds('pentA') ? 1 : 0) - (twist === 'small' ? 1 : 0) };
  reset(); const r = ++run; unhold();
  M.stop(); playing = true; waiting = true; readyEl.hidden = false; paintPause();   // the music waits for Ready; cards can be laid meanwhile
  intro.classList.add('gone'); hud.classList.add('on'); endEl.hidden = true; rewardEl.hidden = true; sheetEl.hidden = true; nameEl.className = '';
  for (const el of [handEl, wishEl, scoreEl, stripEl, minorEl]) el.classList.remove('off');
  paintCount(); resize(); paintHand(); paintWishes(); paintMinors(); paintScore(); game.won = false;
  M.init().then(() => {
    if (r !== run) return;
    const joined = save.untold.filter(id => tr.has('say.join.' + id)); save.untold = []; store();
    setTimeout(() => {
      if (r !== run || !playing) return;
      if (N.teach) { save.toldReady = 1; return sayOpening(); }   // its own lines teach Ready
      const q = [twist ? tr('say.midnight', { t: fmt(N.target), w: tr('twist.' + twist) }) : tr('say.song', { n: k, t: fmt(N.target) })];
      if (!save.toldReady) { save.toldReady = 1; q.push(tr('say.ready')); }
      for (const id of joined) q.push(tr('say.join.' + id));
      if (joined.includes('star')) save.toldTension = 1;
      else if (cards.includes('star') && !save.toldTension) { save.toldTension = 1; q.push(tr('say.tension')); }
      q.forEach((s, i) => setTimeout(() => { if (r === run && playing) say(s); }, i * 5500));
    }, 900);
  });
}
/* a song ends: on the Arc that reaches its target, or when its phrases run out (the tide comes in) */
function songEnd(kind) {
  playing = false; finT = now(); slots = [null, null, null, null]; unhold();
  if (kind === 'win') { for (const l of lanterns) l.up = finT + Math.random() * 1.2; ripple(L.ring.x, L.ring.y, 1.4); }   // the lanterns lift off the water
  for (const el of [handEl, wishEl]) el.classList.add('off');
  for (const el of [minorEl]) el.classList.add('off');
  if (tally) { const T = tally; tally = null; tallyDone(T); }   // the winning Arc's count is cut short
  game.total += score; scoreShown = scoreTo = score; paintScore(); game.won = kind === 'win'; goEl.hidden = true; goWas = '';
  if (kind !== 'win') lit = 0;
  const r = run, after = fn => setTimeout(() => { if (r === run) fn(); }, 4200);
  if (kind === 'win') {
    save.songs++; checkUnlocks('song'); store();
    say(tr('say.songDone', { n: game.song }) + (news && finT - news.t < 1 ? ' ' + news.s : ''));   // what its last Arc or its end opened
    after(() => { bed(); showSheet(() => opened('rewards') ? showRewards(true) : nextSong()); });   // the bed plays while the log is read
  } else { const best = record(); after(() => showSheet(() => showEnd(best))); }   // recorded now: the page may be closed on the log
}
function nextSong() { rewardEl.hidden = true; game.song++; startSong(); }

/* ---------- between songs: choose one of three rewards, or more for phrases left unused, while the bed plays ---------- */
const pick = a => a[Math.random() * a.length | 0];
function bed() {   // the bed alone, round a plain I–IV–V–I (I–I–V–I before the Star)
  const seq = ['sun', save.cards.includes('star') ? 'star' : 'sun', 'lovers', 'sun'];
  committed = [null, null, null, null]; 
  M.start({ bpm: N.bpm, commit: n => ({ card: seq[n & 3], h: 0, tension: 0, voices: [], s: (n + 3) & 3, p: -1 }) });
}
function showRewards(bedOn) {
  if (!bedOn) bed(); stripEl.classList.add('off');
  const left = R.PHRASES - done, more = Math.min(2, left >> 1), open = save.cards.concat(save.rules);   // every two phrases left: one more to choose from
  const opts = R.rewardsFor(open, game.deck, game.held, more), extra = Math.min(more, Math.max(0, opts.length - 3));   // fewer when the pool runs dry
  save.untold = save.untold.filter(id => id !== 'rewards' && id !== 'enhancements');   // this screen shows them
  for (const o of opts) if (o.k === 'minor' && !save.minors.includes(o.id)) save.minors.push(o.id);   // the book keeps the Minor Arcana seen
  store(); paintBookB();
  rewardEl.querySelector('h2').textContent = tr('reward.title', { n: game.song + 1 });
  rewardEl.querySelector('.sub').textContent = (extra ? tr.n('reward.extra', left, { m: extra }) + ' ' : '') + tr('reward.sub') + (save.toldDeck ? '' : ' ' + tr('reward.deckNote')); save.toldDeck = 1;
  const box = rewardEl.querySelector('.opts'); box.innerHTML = ''; rewardEl.querySelector('.keep')?.remove();
  for (const o of opts) {
    const b = document.createElement('button'); b.className = 'opt';
    b.innerHTML = rewardHTML(o); b.onclick = () => choose(o); box.append(b);
  }
  rewardEl.hidden = false;
}
function rewardHTML(o) {
  if (o.k === 'minor') return minorHTML(o.id, true);
  const card = `<span class="card mini f-${R.fam(o.id)}${o.k === 'enh' ? ' e-' + o.e : ''}">${cardHTML(o.id, o.k === 'enh' ? o.e : null)}</span>`;
  const n = game.deck.filter(c => c.id === o.id).length;
  if (o.k === 'enh') return `${card}<span class="tx"><b>${tr('enh.' + o.e)}</b><span>${rich(tr('reward.enh', { c: `[[${o.id}]]`, e: tr('enh.' + o.e + '.d') }))}</span></span>`;
  return `${card}<span class="tx"><b>${rich(tr('reward.' + o.k, { c: `[[${o.id}]]` }))}</b>${tr('reward.deck', { n: n + (o.k === 'add' ? 2 : -2) })}</span>`;
}
function choose(o) {
  if (o.k === 'minor' && game.held.length >= R.MINOR_MAX) return letGo(o);
  if (o.k === 'minor') game.held.push(o.id);
  if (o.k === 'add' || o.k === 'out') game.added[o.id] = (game.added[o.id] || 0) + (o.k === 'add' ? 2 : -2);
  if (o.k === 'add') game.deck.push({ id: o.id, enh: null }, { id: o.id, enh: null });
  else if (o.k === 'out') for (let i = 0; i < 2; i++) {   // plain ones first
    const j = game.deck.findIndex(c => c.id === o.id && !c.enh), k = j >= 0 ? j : game.deck.findIndex(c => c.id === o.id);
    game.deck.splice(k, 1);
  }
  else if (o.k === 'enh') pick(game.deck.filter(c => c.id === o.id && !c.enh)).enh = o.e;
  M.tick1('sun'); Hap.go(10); nextSong();
}
/* five held: let one go to make room, or keep them all */
function letGo(o) {
  const box = rewardEl.querySelector('.opts'); box.innerHTML = '';
  rewardEl.querySelector('.sub').textContent = tr('reward.full', { m: tr('minor.' + o.id) });
  for (const id of game.held) {
    const b = document.createElement('button'); b.className = 'opt'; b.innerHTML = minorHTML(id, true);
    b.onclick = () => { game.held[game.held.indexOf(id)] = o.id; nextSong(); }; box.append(b);
  }
  const k = document.createElement('button'); k.className = 'keep'; k.textContent = tr('reward.keep');
  k.onclick = () => { nextSong(); }; box.after(k);   // outside the list, or it would be as tall as a choice
}

/* ---------- the Minor Arcana held: tokens under the wishes; hover or tap one for its name and what it does ---------- */
const minorHTML = (id, full) => { const m = R.MINOR[id];
  return `<span class="suit s-${m.suit}">${O.svg(m.suit)}<u>${tr('minor.' + id + '.r')}</u></span>`
    + (full ? `<span class="tx"><b>${tr('minor.' + id)}</b><span>${rich(tr('minor.' + id + '.d'))}</span></span>` : `<span class="nm">${tr('minor.' + id)}</span><span class="tip">${tr('minor.' + id)} · ${rich(tr('minor.' + id + '.d'))}</span>`); };
function paintMinors() {
  minorEl.innerHTML = ''; if (!N) return;
  const tap = (b, use) => {   // the first tap shows what it does, the second uses it
    if (use && playing && !held() && b.classList.contains('open')) return use();
    const was = b.classList.contains('open'); minorEl.querySelectorAll('.open').forEach(x => x.classList.remove('open'));
    if (!was) { b.classList.add('open'); clearTimeout(b.h); b.h = setTimeout(() => b.classList.remove('open'), 3200); }
  };
  if (game.redraw) {   // the game's one redraw
    const b = document.createElement('button'); b.className = 'minor redraw'; b.setAttribute('aria-label', tr('redraw') + ': ' + tr('redraw.d'));
    b.innerHTML = `<span class="suit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.5 3.5v4.2h-4.2"/></svg></span><span class="nm">${tr('redraw')}</span><span class="tip">${tr('redraw')} · ${tr('redraw.d')}</span>`;
    b.onclick = () => tap(b, () => { game.redraw = false; redraw('redraw'); }); minorEl.append(b);
  }
  for (const id of game.held) {
    const b = document.createElement('button'), use = id === 'pent2' && !N.shuffled;
    b.className = 'minor' + (use ? ' use' : ''); b.innerHTML = minorHTML(id); b.setAttribute('aria-label', tr('minor.' + id) + ': ' + plain(tr('minor.' + id + '.d')));
    b.onclick = () => tap(b, use && (() => { N.shuffled = true; redraw('minor.pent2'); }));
    minorEl.append(b);
  }
  placeMinors();
}
/* the hand goes back into the deck and a new one is drawn: once a game, and once a song with the Two of Pentacles */
function redraw(note) {
  songLog.push({ note });
  const k = hand.length;
  deck.push(...hand.map(h => ({ id: h.id, enh: h.enh }))); hand = []; shuffle(deck);
  for (let i = 0; i < k; i++) draw(i);
  M.tick1('star'); Hap.go([6, 30, 6]); paintHand(); paintMinors();
}
function placeMinors() { if (!wishEl.isConnected) return; const r = wishEl.getBoundingClientRect(); minorEl.style.top = Math.round((r.height ? r.bottom : r.top) + 8) + 'px'; }
/* the record: the furthest song reached, then the points of the whole game */
function record() {
  if (DEBUG) return false;
  const a = { song: game.song, total: game.total }, b = save.far, best = !b || a.song > b.song || a.song === b.song && a.total > b.total;
  if (best) save.far = a; store(); paintBest(); return best;
}
function showEnd(best) {
  paintBookB();
  for (const el of [scoreEl, stripEl, minorEl]) el.classList.add('off');
  $('#endTitle').textContent = tr('end.tide');
  $('#endTxt').innerHTML = rich([tr('end.reached', { n: game.song }) + (best ? ' · ' + tr('end.best') : ''), tr('end.score', { s: fmt(game.total) }),
    game.news.length ? tr('end.new', { c: game.news.map(nameRef).join(', ') }) : ''].filter(Boolean).join('\n'));
  endEl.hidden = false;
}
function toIntro() {
  M.stop(); run++; playing = false; unhold(); finT = 0; N = null; game = null; goEl.hidden = true; goWas = ''; endEl.hidden = true; rewardEl.hidden = true; sheetEl.hidden = true; say.clear();
  intro.classList.remove('gone'); hud.classList.remove('on'); paintHand(); paintWishes(); paintMinors(); paintBest();
}
const paintCount = () => { if (N) scoreEl.querySelector('.song').textContent = N.twist ? tr('midnight') + ' · ' + plain(tr('twist.' + N.twist)) : tr('song', { n: N.song }); };
const paintBest = () => { const el = $('#best'); el.hidden = !save.far; if (save.far) el.textContent = tr('best', { n: save.far.song, s: fmt(save.far.total) }); };
$('#again').onclick = () => { M.stop(); startGame(); };
$('#toMenu').onclick = toIntro;
$('#go').onclick = () => save.howSeen ? startGame() : openHow(true);   // the first game starts after How to play
$('#names').onclick = () => { names = !names; $('#names').setAttribute('aria-pressed', String(names)); paintHand(); stripDirty = true; };

/* ---------- Ready, and pausing. Pause, the book, settings and How to play hold the game: the audio clock stops, and with it the
   circle, the locks and the band. When the last hold lets go, a count of three, then the music goes on where it stopped ---------- */
const readyEl = $('#ready'), pauseEl = $('#pause'), pauseB = $('#pauseB'), holdBy = new Set();
let count = null;
const held = () => holdBy.size > 0 || !!count;
function hold(by) {
  if (!playing || waiting) return;
  if (!held()) M.ac()?.suspend();
  holdBy.add(by); count = null; paintPause();
}
function release(by) {
  if (!holdBy.delete(by) || holdBy.size) return;
  count = { t0: now(), beat: 60 / N.bpm }; paintPause();
}
function unhold() {   // a song or game ends: nothing holds, and the audio runs again
  holdBy.clear(); count = null; waiting = false; readyEl.hidden = true;
  if (M.ac()?.state === 'suspended') M.ac().resume();
  if (!pauseEl.hidden) pauseEl.hidden = true;
  paintPause();
}
function paintPause() { pauseB.hidden = !playing || waiting; document.body.classList.toggle('held', held()); }
function ready() {
  if (!waiting || held()) return;
  waiting = false; readyEl.hidden = true; say.release(); paintPause();
  const r = run; M.init().then(() => { if (r === run && playing) M.start({ bpm: N.bpm, commit, countIn: true }); });
}
readyEl.onclick = ready;
const openPause = Calmwell.panel(pauseB, pauseEl, v => v ? hold('pause') : release('pause'));
pauseEl.querySelector('.p-resume').onclick = () => openPause(false);
pauseEl.querySelector('.p-book').onclick = () => { openBook(true); openPause(false); };
pauseEl.querySelector('.p-how').onclick = () => { openHow(false); openPause(false); };
pauseEl.querySelector('.p-leave').onclick = () => { holdBy.clear(); pauseEl.hidden = true; game.total += score; record(); toIntro(); };
const anyOpen = () => [...document.querySelectorAll('.panel,.cw-menu')].some(el => !el.hidden);
addEventListener('keydown', e => {   // P or Space pauses; Enter or G is Go; Space or Enter is Ready
  if (!playing || anyOpen() || e.repeat) return;
  if (waiting && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); return ready(); }
  if (!waiting && (e.key === 'Enter' || e.key === 'g' || e.key === 'G') && canGo()) { e.preventDefault(); return pressGo(); }
  if (!waiting && (e.key === ' ' || e.key === 'p' || e.key === 'P')) { e.preventDefault(); openPause(true); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !waiting && !holdBy.size) openPause(true); });

/* ---------- the book ---------- */
const unlocked = p => !R.PAGE_OPEN[p] || opened(R.PAGE_OPEN[p]);
const arcOpen = f => f.seq.every(c => c === 'sun' || save.cards.includes(c));   // the player has its cards
const seenKeys = () => R.PAGES.filter(unlocked).concat(R.FIGURES.filter(arcOpen).map(f => 'arc:' + f.id));   // pages and Arcs open
function paintBookB() { $('#bookB').classList.toggle('new', seenKeys().some(p => !save.seen.includes(p))); }
function markSeen() { for (const p of seenKeys()) if (!save.seen.includes(p)) save.seen.push(p); store(); paintBookB(); }
let tab = 'pages';
for (const b of document.querySelectorAll('#book .tabs button')) b.onclick = () => { tab = b.dataset.tab; paintBook(); };
function paintBook() {
  const el = $('#pages'); el.innerHTML = '';
  for (const b of document.querySelectorAll('#book .tabs button')) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  if (tab === 'phrases') return phrasesTab(el);
  if (N && songLog.length) {   // how this song's Arcs scored
    const s = document.createElement('section'); s.innerHTML = `<h3>${tr('book.log')}</h3>`; s.append(logList());
    el.append(s);
  }
  el.append(arcsSection(), flowSection());
  const rules = document.createElement('h3'); rules.className = 'part'; rules.textContent = tr('book.rules'); el.append(rules);
  for (const p of R.PAGES) {
    const s = document.createElement('section'), on = unlocked(p);
    s.className = on ? (save.seen.includes(p) ? '' : 'fresh') : 'locked';
    s.innerHTML = `<h3>${tr('page.' + p)}</h3>` + (on ? `<p>${rich(tr('page.' + p + '.b'))}</p>` : `<p class="small">${rich(tr(tr.has('lock.' + p) ? 'lock.' + p : 'locked'))}</p>`);
    if (on && p === 'minor' && save.minors.length) s.innerHTML += `<ul class="minors">${R.MINORS.filter(m => save.minors.includes(m.id)).map(m => `<li>${minorHTML(m.id, true)}</li>`).join('')}</ul>`;   // the Minor Arcana seen
    el.append(s);
  }
}
/* every phrase the player's cards can make, worked out from the rules; a section builds when first opened, forty rows at a time */
function phrasesTab(el) {
  const P = R.phrasesFor({ cards: save.cards, moon: save.cards.includes('moon'), questions: save.rules.includes('questions') });
  el.innerHTML = `<p class="small">${rich(tr('list.intro'))}${P.q.length ? ' ' + rich(tr('list.chains')) : ''}</p>`;
  const cells = eff => `<span class="strip">${eff.map((c, i) => stripCell(c, i === 3 ? 'gold' : '')).join('')}</span>`;
  const arcRow = A => `<li>${cells(A.laid)}<b>${A.total}</b><small>${A.figs.length ? A.figs.map(f => tr('fig.' + f)).join(', ') : tr('list.none')}</small><small>${A.chips} × (${A.fmult} + ${A.tension})</small></li>`;
  const qRow = q => `<li>${cells(q.eff)}<b>?</b><small>${tr('list.pts', { n: q.chips })}</small><small>${tr('tension', { n: q.tension })}</small></li>`;
  for (const [k, list, row] of [['sun', P.sun, arcRow], ['moon', P.moon, arcRow], ['q', P.q, qRow]]) {
    if (!list.length) continue;
    const d = document.createElement('details'), ol = document.createElement('ol'), more = document.createElement('button');
    d.innerHTML = `<summary>${tr('list.' + k, { n: list.length })}</summary>`; d.append(ol, more); more.textContent = tr('list.more');
    let shown = 0;
    const add = () => { ol.insertAdjacentHTML('beforeend', list.slice(shown, shown + 40).map(row).join('')); shown += 40; more.hidden = shown >= list.length; };
    more.onclick = add; d.ontoggle = () => { if (d.open && !shown) add(); };
    el.append(d);
    if (k === 'sun') d.open = true;
  }
}
/* the catalog of Arcs, as symbols: each Arc the player has the cards for, as its cards in the strip's colours toward the gold slot,
   with its name, numerals, what musicians call it, and its power */
function arcsSection() {
  const sec = document.createElement('section'), fresh = id => !save.seen.includes('arc:' + id);
  const shown = R.FIGURES.filter(arcOpen), more = R.FIGURES.length - shown.length;
  sec.className = 'cat';
  sec.innerHTML = `<h3>${tr('book.arcs')}</h3><p class="small">${tr('book.arcsSub')}</p>`
    + shown.map(f => {
      const cells = f.seq.map((c, i) => stripCell(c, i === f.seq.length - 1 ? 'gold' : '')).join('');
      return `<div class="arc${fresh(f.id) ? ' fresh' : ''}"><span class="strip">${cells}</span><span class="an"><b>${tr('fig.' + f.id)}</b><small>${f.num} · ${tr('fignote.' + f.id)}</small></span><em>${tr('powerN', { n: f.mult })}</em></div>`;
    }).join('')
    + (more ? `<p class="small">${tr.n('book.more', more)}</p>` : '');
  return sec;
}
/* the families and the way tension flows round them; the grades */
function flowSection() {
  const sec = document.createElement('section'), bow = t => `<svg viewBox="0 0 28 18" aria-hidden="true"><path d="M3 15Q14 ${13 - 5 * t} 25 15"/></svg>`;
  sec.className = 'flow';
  sec.innerHTML = `<h3>${tr('book.flow')}</h3>${flowPic()}<h3>${tr('book.grades')}</h3><div class="grades">`
    + ['0–1', '2', '3–4', '5'].map((n, t) => `<span>${bow(t)}<b>${tr('tier.' + t)}</b><small>${tr('tension', { n })}</small></span>`).join('') + '</div>';
  return sec;
}
/* Home → Away → Pull (+1 each), Pull → Home lands; Home → Pull is one step too */
function flowPic() {
  const P = { home: [150, 34], away: [244, 128], pull: [56, 128] }, r = 28, c = [150, 98], L_ = k => tr('how.l.' + k);
  const arrow = (a, b, lb, bendOut, cls = '') => {
    const [ax, ay] = P[a], [bx, by] = P[b], mx = (ax + bx) / 2, my = (ay + by) / 2, ox = mx - c[0], oy = my - c[1], ol = Math.hypot(ox, oy) || 1;
    const qx = mx + ox / ol * bendOut, qy = my + oy / ol * bendOut;
    const u = (x, y, X, Y) => { const d = Math.hypot(X - x, Y - y); return [x + (X - x) / d * (r + 4), y + (Y - y) / d * (r + 4)]; };
    const [sx, sy] = u(ax, ay, qx, qy), [ex, ey] = u(bx, by, qx, qy), lx = .25 * sx + .5 * qx + .25 * ex, ly = .25 * sy + .5 * qy + .25 * ey;
    const tx = lx + (lx - c[0]) * (bendOut < 0 ? -.05 : .14), ty = ly + (ly - c[1]) * (bendOut < 0 ? -.05 : .14);
    return `<path class="${cls}" d="M${sx} ${sy}Q${qx} ${qy} ${ex} ${ey}" marker-end="url(#ah)"/><text x="${tx}" y="${ty + 4}" class="st ${cls}">${lb}</text>`;
  };
  let g = `<svg viewBox="0 0 300 176" class="hf" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1L7 4L1 7"/></marker></defs>`;
  g += arrow('home', 'away', '+1', 22) + arrow('away', 'pull', '+1', 26) + arrow('pull', 'home', L_('lands'), 22, 'land') + arrow('home', 'pull', '+1', -18, 'short');
  for (const [f, cards] of [['home', 'I · vi'], ['away', 'IV · ii'], ['pull', 'V']]) {
    const [x, y] = P[f];
    g += `<circle cx="${x}" cy="${y}" r="${r}" style="stroke:${O.FAM[f]}"/><text x="${x}" y="${y - 2}" class="fn" style="fill:${O.FAM[f]}">${L_(f)}</text><text x="${x}" y="${y + 13}" class="fc">${cards}</text>`;
  }
  return g + '</svg>';
}
tr.on(() => { paintHand(); paintWishes(); paintMinors(); paintBook(); paintCount(); paintScore(); paintBest(); if (!howEl.hidden) paintHow(); if (!sheetEl.hidden) paintSheet(); stripDirty = true; });

/* ---------- How to play: still screens of the game, one idea each. Read before the first game (the last button plays);
   later it opens from the intro and closes like any panel ---------- */
const howEl = $('#how'), HOWS = [1, 2, 't', 3, 'v', 4, 5, 6], HOW = HOWS.length;   // 't': tension, between the gold slot and scoring; 'v': the vamp
let howAt = 0, howFirst = false;
function openHow(first) { howFirst = first; howAt = 0; paintHow(); howEl.hidden = false; hold('how'); howEl.querySelector('.fwd').focus({ preventScroll: true }); }
function closeHow() { howEl.hidden = true; release('how'); }
$('#howB').onclick = () => openHow(false);
$('#introBook').onclick = () => openBook(true);
howEl.querySelector('.close').onclick = closeHow;
addEventListener('keydown', e => { if (howEl.hidden) return;
  if (e.key === 'Escape' && !howFirst) closeHow();
  if (e.key === 'ArrowRight' && howAt < HOW - 1) { howAt++; paintHow(); } if (e.key === 'ArrowLeft' && howAt > 0) { howAt--; paintHow(); } });
howEl.querySelector('.back').onclick = () => { if (howAt > 0) { howAt--; paintHow(); } };
howEl.querySelector('.fwd').onclick = () => {
  if (howAt < HOW - 1) { howAt++; return paintHow(); }
  closeHow(); if (howFirst) { save.howSeen = 1; store(); startGame(); }
};
function paintHow() {
  const i = HOWS[howAt], last = howAt === HOW - 1;
  howEl.querySelector('.hs').innerHTML = `<div class="pic">${howPic(i)}</div><h3>${tr('how.' + i + '.t')}</h3><p>${rich(tr('how.' + i + '.b'))}</p>`;
  howEl.querySelector('.dots').innerHTML = [...Array(HOW)].map((_, k) => `<i class="${k === howAt ? 'on' : ''}"></i>`).join('');
  howEl.querySelector('.back').textContent = tr('how.prev'); howEl.querySelector('.back').style.visibility = howAt ? '' : 'hidden';
  howEl.querySelector('.fwd').textContent = last ? tr(howFirst ? 'how.play' : 'close') : tr('how.next');
  howEl.querySelector('.close').hidden = howFirst;
}
const mini = id => `<span class="card mini f-${R.fam(id)}">${cardHTML(id)}</span>`;
function howPic(i) {
  const L_ = k => tr('how.l.' + k);
  if (i === 1 || i === 2) {   // the circle: slots 1 to 3 from the right round to the left, the gold slot at the top, the light on its way
    const P = [[240, 86], [150, 136], [60, 86], [150, 36]], on = i === 1 ? ['lovers', 'lovers', null, 'sun'] : ['lovers', null, 'ghost', 'sun'];
    let g = '<svg viewBox="0 0 300 176" class="hc" aria-hidden="true"><ellipse cx="150" cy="86" rx="90" ry="50"/>';
    P.forEach(([x, y], k) => {
      const c = on[k], id = c === 'ghost' ? 'lovers' : c, col = id ? O.famCol(id) : '#6a5f55', w = 30, h = 42;
      g += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" class="${k === 3 ? 'gold' : ''} ${!c || c === 'ghost' ? 'empty' : ''}" style="stroke:${col}"/>`;
      if (id) g += `<text x="${x}" y="${y + 6}" class="num${c === 'ghost' ? ' gh' : ''}" style="fill:${c === 'ghost' ? col : '#e6d8bb'}">${R.CARDS[id].num}</text>`;
      g += `<text x="${x + [24, 26, -24, -26][k]}" y="${y - 16}" class="n">${k + 1}</text>`;
    });
    const a = .6, lx = 150 + 90 * Math.cos(a), ly = 86 + 50 * Math.sin(a);
    g += `<circle cx="${lx}" cy="${ly}" r="9" class="glow"/><circle cx="${lx}" cy="${ly}" r="3.5" class="light"/>`;
    g += `<text x="${lx + 14}" y="${ly + 20}" class="lb st">${L_('light')}</text>`;
    g += `<text x="${174}" y="${30}" class="lb gold st">${L_('gold')}</text>`;
    if (i === 2) g += `<text x="${60}" y="${128}" class="lb">${L_('ghost')}</text>`;
    return g + '</svg>';
  }
  if (i === 't') {   // the families, and a phrase's steps: the Sun before it, three Lovers, the Sun again
    const st = [['sun', 'g', ''], ['lovers', '', '+1 · ' + L_('step')], ['lovers', '', '0 · ' + L_('same')], ['lovers', '', '0 · ' + L_('same')], ['sun', 'gold', L_('lands')]];
    return `<div class="ht">${flowPic()}<div class="hrow strip">${st.map(([c, k, lb]) => `<span>${stripCell(c, k)}<small>${lb}</small></span>`).join('')}</div></div>`;
  }
  if (i === 'v') {   // the gold bar, then up to four bars of waiting, and what Go gives in each
    const cell = (c, k, lb) => `<span>${c ? stripCell(c, k) : '<i class="none"></i>'}<small>${lb}</small></span>`;
    return `<div class="ht"><div class="hrow strip">${cell('sun', 'gold', L_('lands'))}${[1, 2, 3, 4].map(k => cell('sun', 'g', k)).join('')}${cell(null, '', L_('next'))}</div>
      <div class="hgo"><button class="cue" tabindex="-1">${tr('go')}<b>+2</b></button><span>${L_('go2')}</span><button class="cue" tabindex="-1">${tr('go')}<b>+1</b></button><span>${L_('go1')}</span></div></div>`;
  }
  if (i === 3) return `<div class="hx"><div class="row">${mini('lovers')}${mini('lovers')}${mini('lovers')}<span class="gap"></span>${mini('sun')}</div>
    <div class="an">${rich('[[@landing]]')}</div>
    <div class="calc"><span>${L_('pts')}</span><span>${tr('how.x.pts')}</span><span>${L_('power')}</span><span>${tr('how.x.power')}</span><span></span><b>${tr('how.x.total')}</b></div></div>`;
  if (i === 4) return `<div class="hm"><span class="song">${tr('song', { n: 1 })}</span><span></span>
    <span class="row"><b>105</b><span class="t">/ ${R.targetOf(1, R.baseOf([]))}</span></span><span class="lb">← ${L_('score')} / ${L_('target')}</span>
    <span class="bar"><i></i></span><span></span>
    <span class="left">${[...Array(R.PHRASES)].map((_, k) => `<i class="${k < R.PHRASES - 1 ? 'on' : ''}"></i>`).join('')}</span><span class="lb">← ${L_('left')}</span></div>`;
  if (i === 5) return `<div class="hw">${[{ k: 'fig', f: 'landing' }, { k: 'tier', t: 1 }].map(w => `<span class="wish"><span class="pic">${wishPic(w)}</span><span class="nm">${rich(wishName(w))}</span><span class="bonus">+${R.wishesFor(['lovers'], 1, R.baseOf([]))[0].bonus}</span></span>`).join('')}</div>`;
  const ph = (cards, cls, lb, extra = '') => `<span class="ph ${cls}">${cards.map(([c, k]) => stripCell(c, k || '')).join('')}${extra}<span class="lb">${lb}</span></span>`;
  return `<div class="strip demo">${ph([['lovers'], ['lovers'], ['lovers'], ['sun', 'gold']], 'p0 arc', L_('past'), '<em>105</em>')}${ph([['star'], ['star'], ['lovers'], ['sun', 'gold']], 'p1 arc', L_('past'), '<em>140</em>')}${ph([['star'], ['chariot', 'cur'], ['lovers', 'next'], ['sun', 'next gold']], 'p2', L_('now') + ' · ' + L_('next'))}</div>`;
}
/* the debug bar (?debug): everything is open; these reach the rest at once */
if (DEBUG) {
  const box = document.createElement('div'); box.id = 'dbg'; document.body.append(box); let tw = 0;
  const btn = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { if (N) fn(); b.blur(); }; box.append(b); };
  btn('Win song', () => { if (playing && !waiting && !finPending) { score = Math.max(score, N.target); finPending = 'win'; } });
  btn('Lose song', () => { if (playing && !waiting && !finPending) finPending = 'tide'; });
  btn('Midnight', () => { const all = R.twistsFor(save.cards); if (rewardEl.hidden && endEl.hidden && sheetEl.hidden) startSong(all[tw++ % all.length]); });   // this song again, with the next twist
  btn('Rewards', () => { if (!playing || !rewardEl.hidden) return; sheetEl.hidden = true; playing = false; run++; unhold(); goEl.hidden = true; goWas = ''; handEl.classList.add('off'); say.clear(); showRewards(); });
  btn('Enhance hand', () => { if (!playing) return; const e = ['sev', 'sus', 'gild']; hand.forEach((h, i) => { h.enh = e[i % 3]; }); paintHand(); });
  btn('Redraw back', () => { game.redraw = true; N.shuffled = false; paintMinors(); });
  const sel = document.createElement('select'); sel.innerHTML = '<option value="">+ Minor Arcanum</option>' + R.MINORS.map(m => `<option value="${m.id}">${tr('minor.' + m.id)}</option>`).join('');
  sel.onchange = () => { if (N && sel.value && !game.held.includes(sel.value)) { if (game.held.length >= R.MINOR_MAX) game.held.shift(); game.held.push(sel.value); paintMinors(); resize(); } sel.value = ''; sel.blur(); };
  box.append(sel);
  window.__arcane = { R, M, save, startSong, place, pressGo, ready, nextStart, tapSlot, get game() { return game; }, get N() { return N; },
    get s() { return { slots, hand, deck, discard, wishes, score, scoreTo, done, chain, phrase, base, gold, phraseNo, cue, quick, candN, playing, waiting, bar: Math.floor((M.heard() - M.T0) / M.BAR), songLog }; } };
}
paintBookB(); paintBest();
resize(); addEventListener('resize', resize);
requestAnimationFrame(frame);
})();
